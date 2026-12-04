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
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, uyarlanabilir: false, baslangicTarih: bas, saglik: {}, ...ek });
    if (yeni) { s.profil.tanis = {}; s.profil.proteinKademe = true; }
    s.program = { aktif: true, baslangic: bas, isaret: {}, kutlanan: {} };
  });
}
const cevapla = (id, tarih = anahtar(), ek = {}) => store.guncelle((s) => { s.profil.tanis = { ...s.profil.tanis, [id]: tarih }; Object.assign(s.profil, ek); });

test('kurulum: 10 numaralı ekran, ilerleme "n / 10", her ekranda tek soru', () => {
  assert.equal(k.NUMARALI.length, 10);
  assert.deepEqual(k.NUMARALI, ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'saglik', 'hiz']);
  k.NUMARALI.forEach((e, i) => {
    const il = k.ilerleme(k.EKRANLAR.indexOf(e));
    assert.equal(`${il.no} / ${il.toplam}`, `${i + 1} / 10`, e);
  });
  // Hesaplama anı ve "Planın hazır" 10. ekranın devamı: numara yok, çubuk dolu
  for (const e of ['hesap', 'plan']) assert.deepEqual(k.ilerleme(k.EKRANLAR.indexOf(e)), { no: null, toplam: 10, oran: 1 });
  assert.equal(k.EKRANLAR.at(-1), 'plan', 'son ekran Planın hazır; izin ekranı yok');
  for (const e of ['neden', 'saat', 'deneyim', 'izin']) assert.ok(!k.EKRANLAR.includes(e), `${e} kurulumdan çıktı`);
  // Kalkan sorular silinmedi: ilk günlere taşındı
  assert.deepEqual(pr.TANIS_SORULARI.map((q) => q.id).sort(), ['bildirim', 'deneyim', 'neden', 'saat']);
  const src = oku('js/views/kurulum.js');
  assert.match(src, /s\.profil\.tanis = \{\};/);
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

test('ilk günlerin soruları: program kapalıysa (deneyimli) bekleyen soru tek görev; tanış dosyası cevapları alana yazar', () => {
  profil({ gun: 1 });
  cevapla('deneyim', gunEkle(anahtar(), -1), { deneyim: 'var' });
  store.guncelle((s) => { s.program.aktif = false; });
  const gg = pr.gununGorevleri(anahtar());
  assert.deepEqual(gg.gorevler.map((g) => g.id), [pr.tanisSorusu(anahtar()).id === 'bildirim' ? 'tanis-bildirim' : 'tanis-neden']);
  assert.equal(pr.ogrenmeHaftasi(anahtar()), false, 'program kapalı: öğrenme haftası yok');
  cevapla('neden'); cevapla('bildirim');
  assert.equal(pr.gununGorevleri(anahtar()), null, 'cevaplanınca kart yok');
  const t = oku('js/tanis.js');
  assert.match(t, /s\.profil\.deneyim = v/);
  assert.match(t, /s\.profil\.neden = metin \|\| l\.join/);
  assert.match(t, /s\.profil\.saat = v/);
  assert.match(t, /hikayeAcId\('rehber-saat'\)/, 'saat için bağlama rehberi');
});

test('kademeli protein: 1., 3., 5. hafta; böbrek; tam hedefle başla; deneyimli', () => {
  const ref = 95.44; // §4 referans kilo (bkiKilo 27, 188 cm)
  const pro = (ek) => { profil({ deneyim: 'yok', ...ek }); return calc.plan(); };
  let pl = pro({ gun: 0 });
  assert.equal(pl.protein, Math.round(calc.referansKilo(store.get().profil) * 1.2));
  assert.equal(pl.protein, 115, '1. hafta 1,2 × 95,4 kg');
  assert.deepEqual([pl.proteinGKg, pl.proteinArtacak], [1.2, 2]);
  assert.equal(pro({ gun: 13 }).protein, 115, '2. haftanın son günü hâlâ 1,2');
  pl = pro({ gun: 14 });
  assert.deepEqual([pl.protein, pl.proteinGKg, pl.proteinArtacak], [Math.round(ref * 1.4), 1.4, 4], '3. hafta 1,4');
  assert.equal(pro({ gun: 27 }).protein, 134);
  pl = pro({ gun: 28 });
  assert.deepEqual([pl.protein, pl.proteinGKg, pl.proteinArtacak], [153, 1.6, null], '5. hafta 1,6 (§4: 153 g)');
  // Böbrek her zaman önce: 0,8 g/kg hedef kilo, kademe aşamaz
  pl = pro({ gun: 0, saglik: { bobrek: true } });
  assert.equal(pl.protein, Math.round(95 * 0.8));
  assert.equal(pl.proteinArtacak, null);
  assert.equal(pro({ gun: 28, saglik: { bobrek: true } }).protein, 76);
  assert.equal(pro({ gun: 0, saglik: { bobrek: true }, proteinElle: 60 }).protein, 60, 'doktorun değeri');
  // "Tam hedefle başla"
  assert.equal(pro({ gun: 0, proteinTam: true }).protein, 153);
  // Daha önce sayan ve henüz cevap vermeyen: tam hedef
  assert.equal(pro({ gun: 0, deneyim: 'var' }).protein, 153);
  assert.equal(pro({ gun: 0, deneyim: null }).protein, 153);
  // Satır metni ≤ 60 karakter; Ayarlar seçeneği var
  const b = oku('js/views/bugun.js');
  const m = b.match(/>(Hedef \$\{pl\.proteinArtacak\}\. haftadan sonra artacak)</);
  assert.ok(m, 'protein çubuğunun altında satır');
  assert.ok(m[1].replace('${pl.proteinArtacak}', '4').length <= 60);
  assert.match(oku('js/views/daha.js'), /data-protein-tam[^>]*>.*Tam hedefle başla/);
});

test('eski profil göç etmez: 1.14 yedeği tam protein, soru yok', () => {
  profil({ yeni: false, gun: 2, deneyim: 'yok', saat: 'yok', neden: 'sağlık' });
  assert.equal(calc.plan().protein, 153, 'deneyim yok ama proteinKademe alanı yok: tam hedef');
  assert.equal(pr.tanisSorusu(anahtar(), store.get(), { bildirim: true }), null, 'eski profile soru sorulmaz');
  assert.ok(!pr.gununGorevleri(anahtar()).gorevler.some((g) => g.tanis));
  // Yedekten içe aktarma (göç) da alan eklemez
  const { veri: v } = JSON.parse(store.disaAktar());
  v.v = 2;
  const g = goc(structuredClone(v));
  assert.equal(g.profil.proteinKademe, undefined);
  assert.equal(g.profil.tanis, undefined);
  store.iceAktar(JSON.stringify(v));
  assert.equal(calc.plan().protein, 153);
  // §4 referans değerleri korunur
  const pl = calc.plan();
  assert.deepEqual([pl.bmr, pl.tdee, pl.hedef, pl.protein], [2205, 3032, 2120, 153]);
});
