// Y4 (1.15.0): kurulum 10 ekran, ilk günlerin soruları, kademeli protein, eski profil göç etmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = {
  getItem: (k) => (k in depo ? depo[k] : null),
  setItem: (k, v) => { depo[k] = String(v); },
  removeItem: (k) => { delete depo[k]; },
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle, goc } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const k = await import('../js/views/kurulum.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// §4 referans kişi; yeni: bu sürümle kurulmuş (tanis + proteinKademe), gun: kurulumdan bu yana geçen gün
function profil({ yeni = true, gun = 0, ...ek } = {}) {
  const bas = gunEkle(anahtar(), -gun);
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, uyarlanabilir: false, baslangicTarih: bas, saglik: {}, ...ek });
    if (yeni) { s.profil.tanis = {}; s.profil.proteinKademe = true; }
    s.program = { aktif: true, baslangic: bas, isaret: {}, kutlanan: {} };
  });
}
const cevapla = (id, tarih = anahtar(), ek = {}) => store.guncelle((s) => { s.profil.tanis = { ...s.profil.tanis, [id]: tarih }; Object.assign(s.profil, ek); });

// 22 Aralık ilk açılış turu: karşılama soru değil, numara almaz (10 → 9)
test('kurulum: 9 numaralı soru, ilerleme "n / 9", karşılamada numara yok', () => {
  assert.equal(k.NUMARALI.length, 9);
  assert.equal(k.EKRANLAR[0], 'hosgeldin');
  // Sıra 0b (H5): sağlık sorusu hedef kilodan önce
  assert.deepEqual(k.NUMARALI, ['ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'saglik', 'hedef', 'gun', 'hiz']);
  k.NUMARALI.forEach((e, i) => {
    const il = k.ilerleme(k.EKRANLAR.indexOf(e));
    assert.equal(`${il.no} / ${il.toplam}`, `${i + 1} / 9`, e);
  });
  // Hesaplama anı ve "Planın hazır" 9. sorunun devamı: numara yok, çubuk dolu
  for (const e of ['hesap', 'plan']) assert.deepEqual(k.ilerleme(k.EKRANLAR.indexOf(e)), { no: null, toplam: 9, oran: 1 });
  assert.equal(k.EKRANLAR.at(-1), 'plan', 'son ekran Planın hazır; izin ekranı yok');
  for (const e of ['neden', 'saat', 'deneyim', 'izin']) assert.ok(!k.EKRANLAR.includes(e), `${e} kurulumdan çıktı`);
  // Kalkan sorular silinmedi: ilk günlere taşındı
  assert.deepEqual(pr.TANIS_SORULARI.map((q) => q.id).sort(), ['bildirim', 'deneyim', 'neden', 'saat']);
  const src = oku('js/views/kurulum.js');
  assert.match(src, /s\.profil\.tanis = tanisBaslangici\(t\);/);
  assert.match(src, /s\.profil\.proteinKademe = true;/);
  assert.match(src, /EKRANLAR\[adim\] === 'plan'\) \{ bitir\(\)/, '"Hedefime söz veriyorum" kurulumu bitirir');
});

test('ilk günlerin soruları: günde en çok bir, cevaplanan bir daha sorulmaz, cevap alana yazılır', () => {
  profil();
  const s = () => store.get();
  // 1. gün: deneyim (web: bildirim sorusu yok)
  assert.deepEqual(pr.tanisSorusu(anahtar(), s(), { bildirim: false }), { id: 'deneyim', metin: 'Daha önce kalori saydın mı?', tamam: false });
  const gg = pr.gununGorevleri(anahtar());
  assert.equal(gg.gorevler[0].id, 'tanis-deneyim', 'günün görevlerinin başında');
  assert.equal(pr.gorevTamam(gg.gorevler[0], anahtar()), false);
  // Cevaplandı: aynı gün ikinci soru gelmez, görev tamam görünür
  cevapla('deneyim', anahtar(), { deneyim: 'yok' });
  const q1 = pr.tanisSorusu(anahtar(), s(), { bildirim: true });
  assert.deepEqual([q1.id, q1.tamam], ['deneyim', true]);
  assert.equal(pr.gorevTamam(pr.gununGorevleri(anahtar()).gorevler[0], anahtar()), true);
  assert.equal(pr.gununGorevleri(anahtar()).gorevler.filter((g) => g.tanis).length, 1, 'günde en çok bir soru');
  // Ertesi güne kaydır: dünkü cevap durur, bugün sıradaki
  profil({ gun: 1 });
  cevapla('deneyim', gunEkle(anahtar(), -1), { deneyim: 'yok' });
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: true }).id, 'bildirim', 'APK: bildirim izni');
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: false }).id, 'neden', 'web: bildirim yok, neden');
  // Dün cevaplanan soru dünün görev listesinde tamam; dün için bekleyen soru yazılmaz
  assert.equal(pr.tanisSorusu(gunEkle(anahtar(), -1), s()).id, 'deneyim');
  cevapla('neden', anahtar(), { neden: 'sağlık' });
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: false }).id, 'neden');
  assert.equal(pr.tanisSorusu(gunEkle(anahtar(), 1), s(), { bildirim: false }), null, 'gelecek güne soru yazılmaz');
  // 3. gün: saat; hepsi cevaplanınca soru yok
  profil({ gun: 2 });
  cevapla('deneyim', gunEkle(anahtar(), -2)); cevapla('neden', gunEkle(anahtar(), -1));
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: false }).id, 'saat');
  cevapla('saat', gunEkle(anahtar(), -1), { saat: 'yok' });
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: false }), null, 'cevaplanan bir daha sorulmaz');
  // 7. günden sonra sorulmaz
  profil({ gun: 7 });
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: false }), null);
  profil({ gun: 6 });
  assert.equal(pr.tanisSorusu(anahtar(), s(), { bildirim: false }).id, 'deneyim', 'cevapsız soru ilk hafta içinde yine gelir');
});

test('ilk günlerin soruları: "Evet, saydım" programı kapatır, sorular sürer; görev kartını gizleyene soru yok', () => {
  profil({ gun: 1 });
  cevapla('deneyim', gunEkle(anahtar(), -1), { deneyim: 'var' });
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'deneyim'; });
  const gg = pr.gununGorevleri(anahtar());
  assert.deepEqual(gg.gorevler.map((g) => g.id), [pr.tanisSorusu(anahtar()).id === 'bildirim' ? 'tanis-bildirim' : 'tanis-neden']);
  assert.equal(pr.ogrenmeHaftasi(anahtar()), false, 'program kapalı: öğrenme haftası yok');
  cevapla('neden'); cevapla('bildirim');
  assert.equal(pr.gununGorevleri(anahtar()), null, 'cevaplanınca kart yok');
  // Kullanıcı "Görev kartını gizle" dedi: tercihe saygı, soru da yok
  profil({ gun: 0 });
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'kullanici'; });
  assert.equal(pr.tanisSorusu(anahtar(), store.get(), { bildirim: false }).id, 'deneyim');
  assert.equal(pr.gununGorevleri(anahtar()), null, 'gizlenmiş görev kartında soru yok');
  assert.match(oku('js/program.js'), /d\.program\.kapatan = d\.program\.aktif \? null : 'kullanici'/);
  const t = oku('js/tanis.js');
  assert.match(t, /s\.profil\.deneyim = v; if \(v === 'var' && s\.program\?\.aktif\) \{ s\.program\.aktif = false; s\.program\.kapatan = 'deneyim'; \}/, '"Hayır" kapalı programı açmaz');
  assert.match(t, /if \(metin \|\| l\.length\) \{ s\.profil\.nedenler = l; s\.profil\.neden = metin \|\| l\.join/, 'boş Kaydet nedeni silmez');
  assert.match(t, /s\.profil\.saat = v/);
  assert.match(t, /import\('\.\/saatEkran\.js'\)\.then\(\(m\) => m\.saatBaglaAc\(\)\)/, 'saat için bağlama ekranı');
});

test('kademeli protein: 1., 3., 5. hafta; böbrek; tam hedefle başla; deneyimli', () => {
  const ref = 88.45; // §4 referans kilo (bkiKilo 27, 181 cm; Sıra 20 yapay örnek)
  // Yeni kurulumda varsayılan kademe: deneyim cevabı gelmeden de (null) ve "Hayır, ilk kez" (yok) aynı
  const pro = (ek) => { profil({ deneyim: null, ...ek }); return calc.plan(); };
  let pl = pro({ gun: 0 });
  assert.equal(pl.protein, Math.round(calc.referansKilo(store.get().profil) * 1.2));
  assert.equal(pl.protein, 106, '1. hafta 1,2 × 88,5 kg');
  assert.deepEqual([pl.proteinGKg, pl.proteinArtacak], [1.2, 2]);
  assert.equal(pro({ gun: 13 }).protein, 106, '2. haftanın son günü hâlâ 1,2');
  pl = pro({ gun: 14 });
  assert.deepEqual([pl.protein, pl.proteinGKg, pl.proteinArtacak], [Math.round(ref * 1.4), 1.4, 4], '3. hafta 1,4');
  assert.equal(pro({ gun: 27 }).protein, 124);
  pl = pro({ gun: 28 });
  assert.deepEqual([pl.protein, pl.proteinGKg, pl.proteinArtacak], [142, 1.6, null], '5. hafta 1,6 (§4: 142 g)');
  // Böbrek her zaman önce: 0,8 g/kg hedef kilo, kademe aşamaz
  pl = pro({ gun: 0, saglik: { bobrek: true } });
  assert.equal(pl.protein, Math.round(88 * 0.8));
  assert.equal(pl.proteinArtacak, null);
  assert.equal(pro({ gun: 28, saglik: { bobrek: true } }).protein, 70);
  assert.equal(pro({ gun: 0, saglik: { bobrek: true }, proteinElle: 60 }).protein, 60, 'doktorun değeri');
  // "Tam hedefle başla"
  assert.equal(pro({ gun: 0, proteinTam: true }).protein, 142);
  // "Hayır, ilk kez" bir şey değiştirmez; "Evet, saydım" tam hedefe çıkarır (hedef düşmez, yalnız artar)
  assert.equal(pro({ gun: 0, deneyim: 'yok' }).protein, 106);
  assert.equal(pro({ gun: 0, deneyim: 'var' }).protein, 142);
  assert.equal(pro({ gun: 14, deneyim: 'var' }).protein, 142);
  // Satır metni ≤ 60 karakter; Ayarlar seçeneği var
  const b = oku('js/views/bugun.js');
  const m = b.match(/>(Hedef \$\{pl\.proteinArtacak\}\. haftadan sonra artacak)</);
  assert.ok(m, 'protein çubuğunun altında satır');
  assert.ok(m[1].replace('${pl.proteinArtacak}', '4').length <= 60);
  assert.match(oku('js/views/daha.js'), /data-protein-tam[^>]*>.*Tam hedefle başla/);
  assert.match(b, /class="ikincil kucuk pk-kademe">/, 'satır içi style yok, CSS sınıfı');
  // "Planın hazır" kademeli değeri ve satırı gösterir
  const k = oku('js/views/kurulum.js');
  assert.match(k, /const pl = kurulumPlani\(t\);/);
  assert.match(k, /proteinSonrakiKademeler\(1\)/, 'plan ekranı sonraki kademeleri küçük yazıyla gösterir');
  assert.deepEqual(calc.proteinSonrakiKademeler(1), [{ hafta: 3, gKg: 1.4 }, { hafta: 5, gKg: 1.6 }]);
  assert.ok('3. haftada 1,4 g/kg, 5. haftada 1,6 g/kg'.length <= 60);
  assert.match(k, /plan\(\{ \.\.\.t, uyarlanabilir: false, proteinKademe: true, baslangicTarih: anahtar\(\) \}\)/);
});

test('1.14 taslağı: eski adım 0–15 doğru ekrana döner, sağlık ekranı hiç atlanmaz', () => {
  const S = k.EKRANLAR.indexOf('saglik');
  // eski ekran → yeni ekran (sağlık görülmemiş / görülmüş)
  const beklenen = {
    hosgeldin: ['hosgeldin', 'hosgeldin'], ad: ['ad', 'ad'], cinsiyet: ['cinsiyet', 'cinsiyet'], yas: ['yas', 'yas'], boy: ['boy', 'boy'],
    // Sıra 0b (H5): sağlık hedef kilodan önce; görülmediyse hedef ve gün de sağlığa yönlenir
    kilo: ['kilo', 'kilo'], hedef: ['saglik', 'hedef'], neden: ['saglik', 'gun'], gun: ['saglik', 'gun'], saat: ['saglik', 'saglik'],
    deneyim: ['saglik', 'saglik'], saglik: ['saglik', 'saglik'], hiz: ['saglik', 'hiz'], hesap: ['saglik', 'hiz'], plan: ['saglik', 'hiz'], izin: ['saglik', 'hiz'],
  };
  assert.equal(k.ESKI_EKRANLAR.length, 16);
  k.ESKI_EKRANLAR.forEach((eski, adim) => {
    const yok = k.EKRANLAR[k.taslakAdimi({ adim, t: { kilo: 114 } })];
    const var_ = k.EKRANLAR[k.taslakAdimi({ adim, t: { kilo: 114, saglikSoruldu: true } })];
    assert.deepEqual([yok, var_], beklenen[eski], `eski adım ${adim} (${eski})`);
    assert.ok(k.EKRANLAR.indexOf(yok) <= S, `eski adım ${adim}: sağlık atlanmadı`);
  });
  // Yeni taslak ekran adıyla döner; sağlık görülmediyse hız ve sonrası sağlığa yönlenir
  assert.equal(k.EKRANLAR[k.taslakAdimi({ adim: 3, ekran: 'boy', t: {} })], 'boy');
  assert.equal(k.EKRANLAR[k.taslakAdimi({ adim: 9, ekran: 'hiz', t: {} })], 'saglik');
  assert.equal(k.EKRANLAR[k.taslakAdimi({ adim: 9, ekran: 'hiz', t: { saglikSoruldu: true } })], 'hiz');
  assert.equal(k.EKRANLAR[k.taslakAdimi({ adim: 99, t: {} })], 'saglik', 'bozuk numara');
  for (let i = 0; i < k.EKRANLAR.length; i++) assert.ok(k.saglikKapisi(i, {}) <= S);
  // topla da denetler: sağlık "Devam" ile görülmüş sayılır, sonrası sağlıksız geçmez
  const src = oku('js/views/kurulum.js');
  assert.match(src, /if \(e === 'saglik'\) t\.saglikSoruldu = true;/);
  assert.match(src, /EKRANLAR\.indexOf\(e\) > EKRANLAR\.indexOf\('saglik'\) && !t\.saglikSoruldu\) return/);
});

test('1.14 taslak kalıntısı: cevabı olan soru yeniden sorulmaz', () => {
  assert.deepEqual(k.tanisBaslangici({ deneyim: 'var', neden: '', nedenler: [], saat: null }), { deneyim: 'kurulum' });
  assert.deepEqual(k.tanisBaslangici({ deneyim: 'yok', nedenler: ['sağlık'], saat: 'yok' }), { deneyim: 'kurulum', neden: 'kurulum', saat: 'kurulum' });
  assert.deepEqual(k.tanisBaslangici({ nedenler: [] }), {});
  profil({ gun: 0 });
  cevapla('deneyim', 'kurulum', { deneyim: 'var' });
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'deneyim'; });
  assert.equal(pr.tanisSorusu(anahtar(), store.get(), { bildirim: false }).id, 'neden', 'deneyim sorulmaz; kurulumdaki cevap bugünün sorusu sayılmaz');
  assert.equal(calc.plan().protein, 142, 'taslakta "Evet" diyen tam hedefle başlar');
});

test('eski profil göç etmez: 1.14 yedeği tam protein, soru yok', () => {
  profil({ yeni: false, gun: 2, deneyim: 'yok', saat: 'yok', neden: 'sağlık' });
  assert.equal(calc.plan().protein, 142, 'deneyim yok ama proteinKademe alanı yok: tam hedef');
  assert.equal(pr.tanisSorusu(anahtar(), store.get(), { bildirim: true }), null, 'eski profile soru sorulmaz');
  assert.ok(!pr.gununGorevleri(anahtar()).gorevler.some((g) => g.tanis));
  // Yedekten içe aktarma (göç) da alan eklemez
  const { veri: v } = JSON.parse(store.disaAktar());
  v.v = 2;
  const g = goc(structuredClone(v));
  assert.equal(g.profil.proteinKademe, undefined);
  assert.equal(g.profil.tanis, undefined);
  store.iceAktar(JSON.stringify(v));
  assert.equal(calc.plan().protein, 142);
  // §4 referans değerleri korunur
  const pl = calc.plan();
  assert.deepEqual([pl.bmr, pl.tdee, pl.hedef, pl.protein], [2101, 2889, 2020, 142]);
});

test('kademeli protein sınırları (koordinatör kararları 9): geçiş günleri, kilo düşerken hedef inmez, Ramazan ve insülin', () => {
  const pro = (ek) => { profil({ deneyim: null, ...ek }); return calc.plan(); };
  // Geçiş günlerinin bir gün öncesi ve sonrası
  assert.deepEqual([13, 14, 15].map((g) => pro({ gun: g }).proteinGKg), [1.2, 1.4, 1.4]);
  assert.deepEqual([27, 28, 29].map((g) => pro({ gun: g }).proteinGKg), [1.4, 1.6, 1.6]);
  // "Evet, saydım" sonrası tam hedef, her hafta
  for (const g of [0, 6, 13, 20, 27]) assert.equal(pro({ gun: g, deneyim: 'var' }).proteinGKg, 1.6, `gün ${g}`);
  // Kilo düşerken (günde 0,12 kg, 60 gün) gram hedefi önceki günden aşağı inmez
  let once = 0;
  for (let g = 0; g <= 60; g++) {
    const p = pro({ gun: g, kilo: 114 - 0.12 * g });
    assert.ok(p.protein >= once, `gün ${g}: ${p.protein} g < önceki ${once} g`);
    once = p.protein;
  }
  // Ramazan: protein değişmez (yalnız öğün dağılımı)
  const r0 = pro({ gun: 0 }).protein;
  const rp = pro({ gun: 0, ramazan: { acik: true, bas: gunEkle(anahtar(), -1), bit: gunEkle(anahtar(), 20) } });
  assert.equal(rp.protein, r0);
  // İnsülin: kademe varken de kalori sınırları aynı (açık ≤ TDEE %20 ve ≤ 500 kcal), protein kademeli
  const ins = pro({ gun: 0, saglik: { insulin: true } });
  assert.ok(ins.acik <= Math.min(ins.tdee * 0.2, 500) + 10, `insülinde açık ${ins.acik}`);
  assert.equal(ins.proteinGKg, 1.2);
});
