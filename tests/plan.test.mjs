// 119/plan: "Planım" çekirdeği (js/plan.js). Ayrıştırıcı yapay örnek planda (tests/veri/ornek-plan.md, "Deniz") her
// bölümü çıkarır, bozuk girdide çökmez; güvenlik sınırı, hamilelik, yeme bozukluğu, yoğun mod; plan oluşturma (cevaplı ve
// cevapsız), günlük işaretleme, aşama, alışveriş, hatırlatma ve Bugün kartı. Profiller yalnız tools/profiller.mjs'ten
// (yapay veri). Çalıştır: node --test tests/plan.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} } }, documentElement: { dataset: {} } };

const KOK = join(import.meta.dirname, '..');
const ORNEK = readFileSync(join(KOK, 'tests', 'veri', 'ornek-plan.md'), 'utf8');
const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const P = await import('../js/plan.js');
const PR = await import('../tools/profiller.mjs');

const DENIZ = { cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, kurulum: true, uyarlanabilir: false, saglik: {} };
function kur(profil = DENIZ, ek = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, profil, { saglik: { ...(profil.saglik || {}) } }); s.tarti = [{ t: anahtar(), kg: profil.kilo }]; Object.assign(s, ek); });
}
const ornekKaydet = () => P.planKaydet(P.planCoz(ORNEK));

// ---------- Ayrıştırıcı ----------
test('ayrıştırıcı: örnek planda her bölüm', () => {
  kur();
  const r = P.planCoz(ORNEK);
  assert.match(r.ad, /Yaşam Planı/);
  assert.deepEqual(r.hedefler.kcal, [1700, 1850]);
  assert.deepEqual(r.hedefler.protein, [150, 165]);
  assert.deepEqual(r.hedefler.yag, [55, 65]);
  assert.deepEqual(r.hedefler.karb, [140, 170]);
  assert.deepEqual(r.hedefler.lif, [28, 35]);
  assert.deepEqual(r.hedefler.suL, [3, 3.5]);
  assert.deepEqual(r.hedefler.pencere, { bas: '10:00', bit: '18:00' });
  // Akış: 13 adım, saat sırasında, türler
  assert.equal(r.akis.length, 13);
  assert.deepEqual(r.akis.map((a) => a.saat), ['06:45', '07:00', '08:30', '10:00', '10:45', '12:30', '14:00', '16:00', '17:30', '18:00', '19:30', '22:00', '22:30']);
  const tur = Object.fromEntries(r.akis.map((a) => [a.saat, a.tur]));
  assert.equal(tur['06:45'], 'su'); assert.equal(tur['07:00'], 'hareket'); assert.equal(tur['08:30'], 'icecek');
  assert.equal(tur['10:00'], 'ogun'); assert.equal(tur['18:00'], 'oruc'); assert.equal(tur['22:30'], 'uyku');
  assert.equal(r.akis.find((a) => a.saat === '07:00').bitis, '07:30');
  assert.deepEqual(r.akis.filter((a) => a.tur === 'ogun').map((a) => a.ogunGrubu), ['ana1', 'ara', 'ana2']);
  assert.equal(new Set(r.akis.map((a) => a.id)).size, r.akis.length, 'kimlikler benzersiz');
  for (const a of r.akis) assert.ok(P.TURLER.includes(a.tur), a.tur);
  // Antrenman alt maddelerden, yedi gün
  assert.deepEqual(Object.keys(r.antrenman).sort(), [...P.GUNLER].sort());
  assert.equal(r.antrenman.pzt.tur, 'kuvvet'); assert.equal(r.antrenman.pzt.dakika, 40);
  assert.equal(r.antrenman.sal.tur, 'yuruyus'); assert.equal(r.antrenman.car.tur, 'dinlenme'); assert.equal(r.antrenman.car.adim, 7000);
  assert.ok(r.akis.find((a) => a.saat === '16:00').antrenman);
  // Takviyeler (tablo)
  assert.deepEqual(r.takviyeler.map((t) => t.ad), ['D Vitamini (D3)', 'Omega-3 (EPA+DHA)', 'Magnezyum']);
  assert.deepEqual(r.takviyeler.map((t) => t.saatler), [['10:00'], ['17:30'], ['22:00']]);
  assert.ok(r.takviyeler[2].oneri, '"Ek Öneri" işaretli');
  // Öğün havuzu ve makrolar
  assert.equal(r.ogunHavuzu.ana1.length, 3); assert.equal(r.ogunHavuzu.ara.length, 3); assert.equal(r.ogunHavuzu.ana2.length, 4);
  assert.deepEqual(r.ogunHavuzu.ana1[0].makro, { kcal: 590, p: 44, k: 30, y: 31 });
  assert.equal(r.ogunHavuzu.ana1[0].ad, 'Peynirli Yumurta Tabağı');
  assert.equal(r.ogunHavuzu.ana1[0].malzemeler.length, 4);
  assert.equal(r.ogunHavuzu.ana1[0].malzemeler[1].gram, 60);
  // Ara öğün satır içi: ad malzemelerden, makro grubun hedefinden (tahmini)
  assert.match(r.ogunHavuzu.ara[0].ad, /^Yağsız süzme yoğurt ve badem$/i);
  assert.equal(r.ogunHavuzu.ara[0].makro.tahmini, true);
  assert.equal(r.ogunHavuzu.ara[0].makro.kcal, 250);
  assert.deepEqual(r.ogunHedefleri.ana2.kcal, [750, 850]);
  // Kurallar ve uzak durulacaklar ("Yasaklı Liste" yumuşar)
  assert.equal(r.kurallar.length, 2);
  assert.deepEqual(r.uzakDur, ['Şekerli içecekler', 'Beyaz ekmek', 'Hamur işleri', 'Paketli atıştırmalıklar', 'Alkol']);
  assert.ok(!/yasak/i.test(JSON.stringify(r.kurallar)));
  // Alışveriş
  assert.deepEqual(r.alisveris.map((g) => g.grup), ['Protein Kaynakları', 'Tahıl & Baklagil', 'Sebze, Meyve & Yağ']);
  assert.deepEqual(r.alisveris.map((g) => g.ogeler.length), [5, 3, 3]);
  assert.ok(r.alisveris.every((g) => g.ogeler.every((o) => o.alindi === false && o.metin && !o.metin.includes('['))));
  // Aşamalar
  assert.deepEqual(r.asamalar.map((a) => a.hedefKg), [114, 108, 101, 94, 88]);
  assert.deepEqual(r.asamalar[1].hafta, [6, 8]);
  assert.match(r.asamalar[2].eylem, /kan tahlili/);
  // Takip
  assert.deepEqual({ ...r.takip, sapma: !!r.takip.sapma }, { tartiGun: 'pazartesi', tartiSaat: '07:00', mezuraHaftada: 2, mezuraGun: 'pazartesi', mezuraBolgeler: ['karin', 'bel', 'kalca', 'boyun'], sapma: true });
  // Klinik: 9 değer (D vitamini / B12 ikiye ayrılır), tarih başlıktan
  assert.equal(r.klinik.length, 9);
  const hba = r.klinik.find((k) => k.ad === 'HbA1c');
  assert.deepEqual([hba.deger, hba.birim, hba.tarih], [5.9, '%', '2026-11-28']);
  assert.deepEqual(r.klinik.filter((k) => /Vitamini|B12/.test(k.ad)).map((k) => [k.deger, k.birim]), [[18, 'ng/mL'], [410, 'ng/L']]);
  assert.equal(r.klinik.at(-1).deger, null);
  // Profil ve ölçü önerisi
  assert.deepEqual(r.oneri.profil, { ad: 'Deniz', yas: 35, cinsiyet: 'e', boy: 181, kilo: 114, hedefKilo: 88 });
  assert.equal(r.oneri.olcu.kol, 37, 'Sol / Sağ: sağ');
  assert.equal(r.oneri.olcu.pantolonBel, 110);
  assert.equal(r.oneri.tarih, '2026-12-01');
  assert.equal(P.onizlemeCumlesi(r), '13 rutin adımı, 10 öğün seçeneği, 3 takviye, 11 alışveriş maddesi ve 5 aşama bulundu.');
  // Kayıt hâli: öneri ve uyarılar kaydedilmez
  const k = P.kayitHali(r);
  assert.ok(!('oneri' in k) && !('uyarilar' in k));
  assert.deepEqual(k.gunluk, {});
});

test('ayrıştırıcı: bozuk ve tuhaf girdide çökmez, boş plan döner', () => {
  kur();
  const tuhaf = [null, undefined, '', '   ', 42, {}, '# Yalnız başlık', '|||\n|---|\n|', '* \n* **:**\n- [ ]', '```\nkod\n```', '\u0000\u0001\uFFFF'.repeat(50),
    '## 4. Akış\n* **`99:99` — Olmaz:** x\n* **`7:5` — Kısa:** y', '## Takviye\n| a |\n| b | c | d | e | f |', '## 7. Kilometre\n| Aşama | Hedef Kilo |\n|---|---|\n| X | `abc` |',
    ORNEK.slice(0, 777), ORNEK.split('\n').reverse().join('\n'), ORNEK.replace(/\|/g, ''), '#'.repeat(5000), '* '.repeat(3000) + '\n'.repeat(3000)];
  for (const g of tuhaf) {
    const r = P.planCoz(g);
    assert.ok(r && Array.isArray(r.akis) && r.ogunHavuzu && Array.isArray(r.ogunHavuzu.ana1), String(g).slice(0, 30));
    assert.doesNotThrow(() => P.planSayilari(r));
    assert.doesNotThrow(() => P.onizlemeCumlesi(r));
  }
  assert.equal(P.onizlemeCumlesi(P.planCoz('merhaba')), 'Planda tanıdığım bir bölüm bulamadım.');
  // Geçersiz saat akışa girmez
  assert.equal(P.planCoz('## Akış\n* **`99:99` — Olmaz:** x').akis.length, 0);
});

test('ayrıştırıcı: biraz farklı biçimdeki planda da parçaları kurtarır', () => {
  const md = `# Benim Planım
Giriş yazısı.
## Günlük rutin
- 07:00 - Kalk ve su iç
- 08:00 – Kahvaltı: yulaf ve yoğurt
- 12:30 Öğle yemeği
1. 19:00 - Akşam yemeği: ızgara
## Hedefler
- Kalori: 1600-1800 kcal
- Su: 2500 ml
## Kahvaltı seçenekleri
- **Yulaf kasesi**
  - 40 g yulaf
  - Makro: 400 kcal, Protein 20 g
- **Seçenek 2:** 2 yumurta + 1 dilim ekmek (~300 kcal)
## Market listesi
- [x] Yumurta
- [ ] Yulaf
## Kaçınılacaklar
- Kola
- Cips`;
  const r = P.planCoz(md);
  assert.equal(r.ad, 'Benim Planım');
  assert.deepEqual(r.akis.map((a) => [a.saat, a.tur]), [['07:00', 'su'], ['08:00', 'ogun'], ['12:30', 'ogun'], ['19:00', 'ogun']]);
  assert.deepEqual(r.akis.filter((a) => a.tur === 'ogun').map((a) => a.ogunGrubu), ['ana1', 'ogle', 'ana2']);
  assert.deepEqual(r.hedefler.kcal, [1600, 1800]);
  assert.deepEqual(r.hedefler.suL, [2.5, 2.5]);
  assert.equal(r.ogunHavuzu.ana1.length, 2);
  assert.equal(r.ogunHavuzu.ana1[0].makro.kcal, 400);
  assert.equal(r.ogunHavuzu.ana1[0].makro.p, 20);
  assert.equal(r.ogunHavuzu.ana1[1].makro.kcal, 300);
  assert.deepEqual(r.alisveris[0].ogeler.map((o) => o.metin), ['Yumurta', 'Yulaf']);
  assert.deepEqual(r.kurallar, ['Kola', 'Cips']);
});

test('yardımcılar: sayılar, saat ve gün adları', () => {
  assert.deepEqual(P.sayilar('1.850 – 2.000 kcal'), [1850, 2000]);
  assert.deepEqual(P.sayilar('3.5 – 4.0 Litre'), [3.5, 4]);
  assert.deepEqual(P.sayilar('3,5 L ve 101.8 µg ve 7.000 adım'), [3.5, 101.8, 7000]);
  assert.deepEqual(P.gunBul('Pazartesi / Çarşamba / Cuma'), ['pzt', 'car', 'cum']);
  assert.deepEqual(P.gunBul('Salı / Perşembe / Cumartesi'), ['sal', 'per', 'cmt']);
  assert.deepEqual(P.gunBul('Pazartesi – Cuma'), ['pzt', 'sal', 'car', 'per', 'cum']);
  assert.deepEqual(P.gunBul('Hafta sonu'), ['cmt', 'paz']);
  assert.equal(P.gunAnahtari('cuma'), 'cum');
  assert.equal(P.yumusat('Yasaklı Liste: şeker'), 'Uzak durulacaklar: şeker');
});

// ---------- Güvenlik ----------
test('güvenlik: içe aktarılan kalori güvenli sınırın altındaysa uygulama kendi sınırıyla ilerler', () => {
  kur();
  ornekKaydet();
  const g = P.guvenlikDurumu();
  const pl = calc.plan(store.get().profil);
  const beklenen = Math.round(Math.max(1500, pl.tdee - Math.min(1000, pl.tdee * 0.3)) / 10) * 10;
  assert.ok(pl.hedef >= beklenen, 'uygulamanın kendi hedefi sınırda ya da üstünde');
  assert.equal(g.enAz, beklenen);
  assert.ok(g.kcal[0] >= beklenen && g.kcal[0] >= 1500);
  assert.equal(g.uyarilar[0].tur, 'kalori');
  assert.equal(g.uyarilar[0].metin, `Planındaki hedef güvenli sınırın altında; uygulama en az ${beklenen.toLocaleString('tr-TR')} kcal ile ilerler.`);
  // Kadında taban 1200; şeker ilacında açık ≤ %20 ve 500
  kur({ ...PR.ERKEN_KISI, kurulum: true, uyarlanabilir: false, saglik: { insulin: true } });
  ornekKaydet();
  const k = P.guvenlikDurumu();
  const tdee = calc.plan(store.get().profil).tdee;
  assert.equal(k.enAz, Math.ceil(Math.max(1200, tdee - Math.min(1000, tdee * 0.3, tdee * 0.2, 500)) / 10) * 10);
  // Plan hedefi sınırın üstündeyse uyarı yok
  kur();
  const r = P.planCoz(ORNEK.replace('`1.700 – 1.850 kcal`', '`2.400 – 2.500 kcal`'));
  P.planKaydet(r);
  assert.deepEqual(P.guvenlikDurumu().uyarilar, []);
  assert.deepEqual(P.guvenlikDurumu().kcal, [2400, 2500]);
});

test('hamilelik: oruç adımı ve yeme penceresi yok, kalori aralığı yok, aşama yok', () => {
  kur({ ...PR.HAMILE_PROFIL, kilo: 72, kurulum: true, uyarlanabilir: false });
  ornekKaydet();
  const g = P.guvenlikDurumu();
  assert.equal(g.kayit, true); assert.equal(g.pencereGizli, true); assert.equal(g.kcal, null);
  assert.match(g.uyarilar[0].metin, /önerilmez/);
  const adimlar = P.gunAdimlari(anahtar());
  assert.ok(adimlar.length >= 10);
  assert.ok(!adimlar.some((a) => a.tur === 'oruc' || /oruç|16:8/i.test(a.baslik + a.aciklama)), 'oruç adımı yok');
  assert.equal(P.asamaDurumu(), null);
  // Oluşturulan plan: 16:8 istense de pencere yok, kalori açığı yok (hedef = harcama), aşama ve mezura yok
  const o = P.planOlustur(store.get().profil, { pencere: '16:8', ogunSayisi: 2 });
  assert.equal(o.hedefler.pencere, null);
  assert.ok(!o.akis.some((a) => a.tur === 'oruc'));
  assert.equal(o.hedefler.kcal[0], calc.plan(store.get().profil).hedef);
  assert.equal(calc.plan(store.get().profil).acik, 0);
  assert.deepEqual(o.asamalar, []);
  assert.equal(o.takip.mezuraHaftada, null);
  for (const a of Object.values(o.antrenman).filter((x) => x.tur !== 'dinlenme')) assert.match(a.baslik, /doktorunla/i);
  // Yoğun mod açılamaz
  assert.equal(P.yogunUygunluk().uygun, false);
});

test('yeme bozukluğu işareti: 16:8 yok sayılır, içe aktarılan planda oruç adımı gizli', () => {
  kur();
  const o = P.planOlustur(store.get().profil, { pencere: '16:8', yemeBozuklugu: true });
  assert.equal(o.hedefler.pencere, null);
  assert.ok(!o.akis.some((a) => a.tur === 'oruc'));
  store.guncelle((s) => { s.mebra = { rutin: { yemeBozuklugu: true } }; });
  ornekKaydet();
  assert.equal(P.guvenlikDurumu().pencereGizli, true);
  assert.ok(!P.gunAdimlari(anahtar()).some((a) => a.tur === 'oruc'));
});

// ---------- Plan oluşturma ----------
const profilleri = {
  deniz: DENIZ,
  kadin: { ...PR.ERKEN_KISI, kurulum: true, uyarlanabilir: false, saglik: {} },
  hamile: { ...PR.HAMILE_PROFIL, kilo: 72, kurulum: true, uyarlanabilir: false },
  bakim: { ...PR.BAKIM_KISI, kilo: PR.BAKIM_KISI.hedefKilo, kurulum: true, uyarlanabilir: false, saglik: {} },
  yasli: { ...DENIZ, yas: 66, saglik: { tansiyon: true } },
};
function gecerliPlan(o, p, ad) {
  assert.equal(o.surum, 1, ad); assert.equal(o.kaynak, 'olusturulan', ad);
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  assert.ok(o.hedefler.kcal[0] >= taban, `${ad}: taban`);
  if (!p.saglik?.hamile) assert.ok(o.hedefler.kcal[0] >= P.guvenliEnAz(p).enAz, `${ad}: güvenli en az`);
  const dk = o.akis.map((a) => a.saat);
  assert.equal(new Set(o.akis.map((a) => a.id)).size, o.akis.length, `${ad}: benzersiz kimlik`);
  for (const a of o.akis) { assert.ok(P.TURLER.includes(a.tur), `${ad}: ${a.tur}`); assert.match(a.saat, /^\d\d:\d\d$/); }
  assert.ok(dk.length >= 8, `${ad}: en az 8 adım`);
  const gruplar = [...new Set(o.akis.filter((a) => a.tur === 'ogun').map((a) => a.ogunGrubu))];
  for (const g of gruplar) {
    assert.ok(o.ogunHavuzu[g].length >= 3, `${ad}: ${g} havuzu`);
    for (const s of o.ogunHavuzu[g]) { assert.ok(s.makro.kcal > 50 && s.malzemeler.every((m) => m.gram > 0 && m.fid), `${ad}: ${s.ad}`); }
  }
  assert.ok(o.alisveris.length >= 3 && o.alisveris.every((g) => g.ogeler.length && g.ogeler.every((x) => !x.alindi)), `${ad}: alışveriş`);
  assert.equal(Object.keys(o.antrenman).length, 7, `${ad}: haftanın her günü`);
  assert.ok(o.kurallar.length >= 5 && o.uzakDur.length >= 2);
  assert.ok(o.takip.tartiGun && o.takip.sapma);
  const json = JSON.stringify(o);
  assert.ok(!/yasak|başarısız|ceza|·|→/i.test(json), `${ad}: dil`);
}

test('planOlustur: dört profilde (ve yaşlı riskli) cevapsız geçerli plan', () => {
  for (const [ad, p] of Object.entries(profilleri)) {
    kur(p);
    const o = P.planOlustur(store.get().profil);
    gecerliPlan(o, store.get().profil, ad);
    assert.equal(o.hedefler.pencere, null, `${ad}: varsayılan pencere yok`);
    if (ad === 'bakim' || ad === 'hamile') assert.deepEqual(o.asamalar, [], `${ad}: aşama yok`);
    if (ad === 'deniz') { assert.equal(o.asamalar[0].hedefKg, 114); assert.equal(o.asamalar.at(-1).hedefKg, 88); assert.ok(o.asamalar.length >= 3); }
    if (ad === 'yasli') for (const a of Object.values(o.antrenman).filter((x) => x.tur !== 'dinlenme')) assert.ok(a.doktor, 'riskli: doktorunla');
    // Varsayılan: kahvaltı, öğle, akşam
    if (ad === 'deniz') assert.deepEqual(o.akis.filter((a) => a.tur === 'ogun').map((a) => [a.saat, a.ogunGrubu]), [['08:00', 'ana1'], ['13:00', 'ogle'], ['19:30', 'ana2']]);
  }
});

test('planOlustur: cevaplı senaryolar (saatler, 16:8, sevmedikleri, bütçe, mutfak, kafein, takviye, tartı günü)', () => {
  kur();
  const p = store.get().profil;
  const o = P.planOlustur(p, { kalkis: '06:30', yatis: '23:30', ogunSayisi: 3, pencere: '16:8', sevmedikleri: ['balık', 'g:patlican'], butce: 'dusuk', mutfakDk: 15, pisiren: 'ben', hareket: { gunSayisi: 3, turler: ['agirlik'], saat: '07:00' }, kafein: '3+', takviyeler: [{ ad: 'D vitamini', saat: '09:00' }], tartiGun: 'cuma', disaridaSiklik: 'hic' });
  gecerliPlan(o, p, 'cevaplı');
  assert.deepEqual(o.hedefler.pencere, { bas: '10:00', bit: '18:00' });
  assert.ok(o.akis.some((a) => a.tur === 'oruc'));
  assert.equal(o.akis[0].saat, '06:30');
  assert.equal(o.akis.at(-1).saat, '23:30');
  const tum = JSON.stringify(o.ogunHavuzu);
  assert.ok(!/somon|levrek|ton-bal/.test(tum), 'balık yok');
  for (const g of ['ana1', 'ara', 'ana2']) for (const s of o.ogunHavuzu[g]) assert.ok(!s.disarida, 'dışarıda seçeneği yok');
  assert.ok(o.ogunHavuzu.ana1.every((s) => s.dk <= 15), 'mutfak süresi');
  assert.ok(o.akis.some((a) => a.baslik === 'Son kahve'));
  assert.ok(o.akis.some((a) => a.tur === 'takviye' && a.saat === '09:00'));
  assert.equal(o.takviyeler[0].ad, 'D vitamini');
  assert.equal(o.takip.tartiGun, 'cuma');
  assert.deepEqual(o.akis.find((a) => a.baslik === 'Haftalık tartı').gunler, ['cum']);
  assert.deepEqual(Object.entries(o.antrenman).filter(([, x]) => x.tur !== 'dinlenme').map(([g]) => g), ['pzt', 'car', 'cum']);
  assert.equal(o.antrenman.pzt.tur, 'kuvvet');
  // Verilen öğün saatleri aynen
  const o2 = P.planOlustur(p, { ogunSaatleri: ['12:00', '08:15', '19:00', '16:00'] });
  assert.deepEqual(o2.akis.filter((a) => a.tur === 'ogun').map((a) => [a.saat, a.ogunGrubu]), [['08:15', 'ana1'], ['12:00', 'ogle'], ['16:00', 'ara'], ['19:00', 'ana2']]);
  // Kahvaltı yapmayan, iki öğün
  const o3 = P.planOlustur(p, { kahvalti: false, ogunSayisi: 2 });
  assert.equal(o3.akis.filter((a) => a.tur === 'ogun').length, 2);
  assert.ok(P.saatDk(o3.akis.find((a) => a.tur === 'ogun').saat) >= 11 * 60);
  // Şeker ilacında 16:8 yok sayılır
  kur({ ...DENIZ, saglik: { insulin: true } });
  assert.equal(P.planOlustur(store.get().profil, { pencere: '16:8' }).hedefler.pencere, null);
  // Bozuk cevaplar çökertmez
  assert.doesNotThrow(() => P.planOlustur(store.get().profil, { kalkis: 'sabah', ogunSaatleri: 'x', hareket: null, takviyeler: [null, { ad: '' }], sevmedikleri: 'balık' }));
});

test('rutin cevapları: asistanın gerçek biçimi çevrilir ve planOlustur ondan geçer', () => {
  kur();
  const p = store.get().profil;
  // s.mebra.rutin.cevaplar gerçek biçimi (geçilen sorular yok)
  const gercek = { kalkis: '06:00', yatis: '23:00', is: 'gunduz', ogunSayi: '2+1', aclik: 'aksamustu', kahvalti: 'her', pencere: '16-8', mutfak: 'ben-az', disarida: 'nadiren', kacin: ['g:balik', 'patlican'], butce: 'dikkatli', hareketGun: '3-4', hareketTur: 'salon', hareketSaat: 'aksam', su: 'az', kafein: '5+', uykuKalite: 'dinlendirmiyor', takviye: 'var', tartiGun: 'car', salon: true, mezuraGun: 'car', mezuraHaftada: 2, uykuSure: 7, hareketDuzey: 'orta', guvenlik: { kayitModu: false, sekerIlaci: false, pencereOnerilmez: false }, notlar: ['Akşamları tatlı isteği oluyor.'] };
  const c = P.rutinCevaplariniCevir(gercek);
  assert.equal(c.ogunSayisi, 3); assert.equal(c.araOgun, true); assert.equal(c.kahvalti, true); assert.equal(c.pencere, '16:8');
  assert.deepEqual([c.pisiren, c.mutfakDk, c.disaridaSiklik, c.butce, c.suBardak, c.kafein, c.uyku], ['ben', 15, 'hic', 'dusuk', 4, '3+', 'kotu']);
  assert.deepEqual(c.hareket, { gunSayisi: 3, turler: ['agirlik'], salon: true, saat: '18:30' });
  assert.deepEqual(c.sevmedikleri, ['g:balik', 'patlican']);
  assert.equal(c.isSaatleri.bit, '18:00');
  assert.equal(c.takviyeler[0].ad, P.TAKVIYE_YERI);
  assert.deepEqual(P.rutinCevaplariniCevir(c), c, 'iki kez çevirmek aynı sonucu verir');
  const o = P.planOlustur(p, gercek);
  gecerliPlan(o, p, 'gerçek biçim');
  assert.equal(o.akis[0].saat, '06:00');
  assert.deepEqual(o.akis.filter((a) => a.tur === 'ogun').map((a) => a.ogunGrubu), ['ana1', 'ara', 'ana2'], '2+1: iki ana, bir ara');
  assert.ok(o.akis.some((a) => a.tur === 'oruc'), '16-8 yeme penceresi');
  assert.ok(!/somon|levrek|patlican/.test(JSON.stringify(o.ogunHavuzu)), 'kaçındıkları yok');
  assert.ok(o.ogunHavuzu.ana1.every((x) => !x.disarida));
  assert.equal(o.antrenman.pzt.baslik, 'Salonda tüm vücut kuvvet');
  assert.deepEqual(o.akis.find((a) => a.baslik === 'Haftalık tartı').gunler, ['car']);
  assert.ok(o.akis.some((a) => a.baslik === 'Son kahve'));
  assert.ok(o.takviyeler[0].yer && /doktorunun önerdiği/i.test(o.takviyeler[0].not));
  assert.deepEqual(o.notlar, ['Akşamları tatlı isteği oluyor.']);
  // Pencere: güvenlik işareti, "uygunDegil" ve 12-12 cevabında oruç adımı yok
  for (const ek of [{ guvenlik: { pencereOnerilmez: true } }, { guvenlik: { sekerIlaci: true } }, { guvenlik: { kayitModu: true } }, { pencere: 'uygunDegil' }, { pencere: '12-12' }]) {
    const x = P.planOlustur(p, { ...gercek, ...ek });
    assert.ok(!x.akis.some((a) => a.tur === 'oruc') && !x.hedefler.pencere, JSON.stringify(ek));
  }
  // Yeme bozukluğu öyküsü (s.mebra.rutin.yemeBozuklugu) 16-8'i yok sayar
  store.guncelle((s) => { s.mebra = { rutin: { yemeBozuklugu: true, cevaplar: gercek } }; });
  assert.ok(!P.planOlustur(p, gercek).akis.some((a) => a.tur === 'oruc'));
  // Eski biçim olduğu gibi geçer; boş ve bozuk girdi çökmez
  assert.deepEqual(P.rutinCevaplariniCevir({ ogunSayisi: 4, pencere: '16:8' }), { ogunSayisi: 4, pencere: '16:8' });
  for (const x of [null, undefined, 'x', 42, { ogunSayi: 'çok', hareketGun: 'bazen', su: 3, kacin: 'balık' }]) assert.doesNotThrow(() => P.planOlustur(p, P.rutinCevaplariniCevir(x)));
});

// ---------- Günlük kullanım ----------
test('günlük: işaretleme, ilerleme ve şu anki adım', () => {
  kur();
  ornekKaydet();
  const t = anahtar();
  const l = P.gunAdimlari(t);
  assert.deepEqual(P.gunlukIlerleme(t), { biten: 0, toplam: l.length, oran: 0 });
  const sa = P.simdikiAdim(t, 11 * 60);
  assert.equal(sa.adim.saat, '10:45'); assert.equal(sa.durum, 'simdi'); assert.equal(sa.sonraki.saat, '12:30');
  assert.equal(P.simdikiAdim(t, 5 * 60).durum, 'sirada');
  assert.equal(P.simdikiAdim(t, 5 * 60).adim.saat, '06:45');
  P.adimIsaretle(t, sa.adim.id, true);
  assert.equal(P.gunlukIlerleme(t).biten, 1);
  assert.equal(P.simdikiAdim(t, 11 * 60).adim.saat, '10:00', 'işaretlenen geçilir, bekleyen önceki adım öne çıkar');
  P.adimIsaretle(t, sa.adim.id, false);
  assert.deepEqual(store.get().plan.gunluk, {});
  for (const a of l) P.adimIsaretle(t, a.id, true);
  assert.equal(P.simdikiAdim(t, 11 * 60).durum, 'bitti');
  assert.equal(P.gunlukIlerleme(t).oran, 1);
  // 60 günden eski işaret atılır
  P.adimIsaretle(gunEkle(t, -70), l[0].id, true);
  assert.ok(!store.get().plan.gunluk[gunEkle(t, -70)]);
});

test('günlük: "Bunu yedim" seçeneği uygulamanın öğününe yazar (öğle saatindeki ana öğün öğleye)', () => {
  kur();
  ornekKaydet();
  const s = P.ogunSecenekleri('ana1')[0];
  assert.equal(P.uygulamaOgunu('ana1'), 'kahvalti');
  assert.equal(P.uygulamaOgunu('ana2'), 'aksam');
  assert.equal(P.uygulamaOgunu('ara'), 'ara');
  const { ogun, id } = P.secenekYaz(s, 'ana1');
  const k = store.get().gunler[anahtar()].ogun[ogun].find((x) => x.id === id);
  assert.equal(k.k, 590); assert.equal(k.p, 44); assert.equal(k.ad, s.ad); assert.equal(k.planSecenek, s.id);
  P.kalemSil(anahtar(), ogun, id);
  assert.equal(store.get().gunler[anahtar()].ogun[ogun].length, 0);
});

test('aşama: kilo trendine göre hangi aşamadasın', () => {
  kur();
  ornekKaydet();
  let d = P.asamaDurumu(114);
  assert.equal(d.index, 0); assert.equal(d.sonraki.hedefKg, 108); assert.equal(d.oran, 0); assert.equal(d.toplamOran, 0);
  d = P.asamaDurumu(111);
  assert.equal(d.index, 0); assert.equal(d.oran, 0.5);
  d = P.asamaDurumu(105);
  assert.equal(d.asama.hedefKg, 108); assert.equal(d.sonraki.hedefKg, 101);
  d = P.asamaDurumu(87);
  assert.equal(d.index, 4); assert.equal(d.sonraki, null); assert.equal(d.toplamOran, 1);
  // Varsayılan: son tartının trendi
  assert.equal(P.asamaDurumu().kg, 114);
});

test('alışveriş: işaretlenir, elle ve haftalık sıfırlanır', () => {
  kur();
  ornekKaydet();
  const id = store.get().plan.alisveris[0].ogeler[0].id;
  P.alisverisIsaretle(id, true);
  assert.equal(store.get().plan.alisveris[0].ogeler[0].alindi, true);
  assert.equal(P.alisverisHaftaKontrol(anahtar()), false, 'aynı hafta');
  assert.equal(P.alisverisHaftaKontrol(gunEkle(anahtar(), 7)), true, 'yeni hafta sıfırlar');
  assert.equal(store.get().plan.alisveris[0].ogeler[0].alindi, false);
  P.alisverisIsaretle(id, true);
  P.alisverisSifirla();
  assert.equal(store.get().plan.alisveris[0].ogeler[0].alindi, false);
});

test('profil ve tahlil: öneri ayrı uygulanır; tahlil Kan tahliline eşlenir', () => {
  kur({ ...DENIZ, yas: 40, boy: 175, kilo: 100 });
  const r = P.planCoz(ORNEK);
  const f = P.profilFarki(r.oneri);
  assert.deepEqual(f.profil.map((x) => x.alan).sort(), ['ad', 'boy', 'kilo', 'yas']);
  P.profilUygula(r.oneri);
  const s = store.get();
  assert.deepEqual([s.profil.ad, s.profil.yas, s.profil.boy], ['Deniz', 35, 181]);
  assert.equal(s.tarti.find((x) => x.t === '2026-12-01').kg, 114, 'plandaki kilo referans tarihine tartı olarak');
  assert.equal(s.profil.kilo, 100, 'profil kilosu en son tartı (bugünkü) olarak kalır');
  assert.equal(s.olcum.find((o) => o.t === '2026-12-01').karin, 121);
  assert.deepEqual(P.tahlilEsle(r.klinik), { hba1c: 5.9, aclikSeker: 104, hdl: 38, ldl: 142, trigliserit: 188, alt: 46 });
  assert.equal(P.tahlilAktar(r.klinik), 6);
  assert.equal(store.get().saglikVeri.tahlil.find((x) => x.t === '2026-11-28').ldl, 142);
});

test('hatırlatma: yalnız açılan adımlar, gün başına en çok 10, kimlik 900–969', async () => {
  kur();
  ornekKaydet();
  assert.deepEqual(P.planHatirlatmalari(), []);
  for (const a of store.get().plan.akis) P.hatirlatmaAyarla(a.id, true);
  const sabah = new Date(); sabah.setHours(5, 0, 0, 0);
  const l = P.planHatirlatmalari(sabah, 7);
  assert.ok(l.length > 0);
  for (const x of l) { assert.ok(x.id >= 900 && x.id <= 969, x.id); assert.ok(x.zaman > sabah); assert.ok(x.baslik && x.metin); }
  assert.equal(new Set(l.map((x) => x.id)).size, l.length);
  const bugun = l.filter((x) => x.id < 910);
  assert.ok(bugun.length <= 10);
  assert.ok(l.some((x) => x.metin === 'Doktorunla konuştuğun gibi.') || !store.get().plan.akis.some((a) => a.tur === 'takviye'));
  // bildirim.js planına katılır (kod 9; öteki hatırlatmalarla kimlik çakışmaz)
  const B = await import('../js/bildirim.js');
  const bp = B.bildirimPlani(sabah, 7);
  assert.ok(bp.some((x) => x.id >= 900 && x.id < 970 && x.rota === 'bugun?plan=1'));
  assert.equal(new Set(bp.map((x) => x.id)).size, bp.length);
});

test('ekranlar: js/views/plan.js beklenen işlevleri verir; Ayarlar satırı yeni Planım’ı açar', () => {
  const v = readFileSync(join(KOK, 'js', 'views', 'plan.js'), 'utf8');
  for (const f of ['planimAc', 'isaretBildir', 'olusturOnizle', 'iceAktarAc']) assert.match(v, new RegExp(`export function ${f}\\(`));
  assert.match(v, /export const planBugunKarti = P\.planBugunKarti, planBugunTiklama = P\.planBugunTiklama;/); // tools/tanimsiz.mjs "export … from" biçimini başvuru sanıyordu
  for (const b of ['bugun', 'ogunler', 'takviye', 'alisveris', 'asamalar', 'kurallar', 'tahlil', 'yogun-mod']) assert.ok(v.includes(`'${b}'`), b);
  assert.match(v, /Anladım, yoğun modu aç/);
  assert.match(v, /doktorunla bir kontrol önerilir/i);
  const d = readFileSync(join(KOK, 'js', 'views', 'daha.js'), 'utf8');
  assert.match(d, /x === 'planim'\) import\('\.\.\/views\/plan\.js'\)\.then\(\(m\) => m\.planimAc\(\)\)/);
  assert.match(d, /x === 'yogun-kapat'\) \{ yogunKapat\(\)/);
  // Plan küçük JSON: örnek plan kaydedilmiş hâliyle 64 KB altında (localStorage)
  kur();
  ornekKaydet();
  assert.ok(JSON.stringify(store.get().plan).length < 64 * 1024);
});

test('Bugün kartı: plan yoksa boş, varsa en çok 6 kelime; bugun.js görev kartının hemen ardında', () => {
  kur();
  assert.equal(P.planBugunKarti(anahtar()), '');
  ornekKaydet();
  const h = P.planBugunKarti(anahtar());
  assert.match(h, /data-planim-bugun/);
  const gorunur = h.replace(/aria-label="[^"]*"/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
  const kelime = gorunur.match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu) || [];
  assert.ok(kelime.length <= P.BUGUN_KARTI_KELIME, `${kelime.length} kelime: ${kelime.join(' ')}`);
  assert.equal(P.planBugunKarti(gunEkle(anahtar(), -1)), '', 'yalnız bugün');
  const bugun = readFileSync(join(KOK, 'js', 'views', 'bugun.js'), 'utf8');
  assert.match(bugun, /\$\{k\(1, gorevSatiri\(tarih\)\)\}\s*\$\{k\(1, planBugunKarti\(tarih\)\)\}/);
});

// ---------- Yoğun mod ----------
const BUYUK = { ...DENIZ, kilo: 130, boy: 178 }; // BKİ ≈ 41 (yapay)
test('yoğun mod: koşul dışı her durumda kapalı', () => {
  const durumlar = [
    ['yaş 17', { ...BUYUK, yas: 17 }], ['yaş 66', { ...BUYUK, yas: 66 }], ['BKİ < 30', { ...DENIZ, kilo: 95 }],
    ['hamile', { ...PR.HAMILE_PROFIL, kilo: 100, boy: 165, kurulum: true }], ['şeker ilacı', { ...BUYUK, saglik: { insulin: true } }],
  ];
  for (const [ad, p] of durumlar) {
    kur(p);
    ornekKaydet();
    assert.equal(P.yogunUygunluk().uygun, false, ad);
    assert.ok(P.yogunUygunluk().nedenler.length, ad);
    assert.equal(P.yogunAc(), false, ad);
    assert.equal(P.yogunDurumu().acik, false, ad);
  }
  // Son 30 günde yeme bozukluğu ya da kriz işareti
  for (const sinyal of [{ tur: 'yemeSinyali', t: anahtar() }, { tur: 'kriz', t: gunEkle(anahtar(), -10) }]) {
    kur(BUYUK, { mebra: { sinyaller: [sinyal] } });
    ornekKaydet();
    assert.equal(P.yogunAc(), false, sinyal.tur);
  }
  kur(BUYUK, { mebra: { sohbet: { mesajlar: [{ k: 's', m: '...', niyet: 'kriz' }] } } });
  assert.equal(P.yogunUygunluk().uygun, false, 'sohbette kriz niyeti');
  // 30 günden eski işaret engellemez
  kur(BUYUK, { mebra: { sinyaller: [{ tur: 'kriz', t: gunEkle(anahtar(), -40) }] } });
  assert.equal(P.yogunUygunluk().uygun, true);
});

test('yoğun mod: açıkken taban ve 1250 kcal / %40 sınırı, protein ≥ 1,2 g/kg; varsayılan değişmez', () => {
  kur(BUYUK);
  const r = P.planCoz(ORNEK.replace('`1.700 – 1.850 kcal`', '`1.200 – 1.300 kcal`'));
  P.planKaydet(r);
  const once = calc.plan(store.get().profil);
  const normal = P.guvenlikDurumu();
  const o = P.yogunOneri();
  assert.equal(o.gerekli, true); assert.equal(o.uygun, true);
  const tdee = once.tdee;
  const yEnAz = Math.ceil(Math.max(1500, tdee - Math.min(1250, tdee * 0.4)) / 10) * 10;
  assert.equal(o.hedef, yEnAz);
  assert.ok(o.hedef >= 1500);
  assert.ok(tdee - o.hedef <= 1250 && tdee - o.hedef <= tdee * 0.4 + 10);
  assert.equal(o.protein, Math.max(Math.round(1.2 * 130), 150));
  assert.equal(P.yogunAc(), true);
  const y = store.get().plan.yogunMod;
  assert.equal(y.acik, true); assert.equal(y.bitis, gunEkle(anahtar(), 84)); assert.equal(y.sinirKcal, yEnAz);
  const g = P.guvenlikDurumu();
  assert.equal(g.yogun, true);
  assert.equal(g.kcal[0], yEnAz);
  assert.ok(g.kcal[0] < normal.kcal[0], 'yoğun hedef normal sınırın altında');
  // Varsayılan hesap (calc.js plan) yoğun moddan etkilenmez
  assert.deepEqual(calc.plan(store.get().profil), once);
  // Taban: küçük TDEE'de 1500 altına inmez
  assert.equal(calc.yogunHedef(900, { ...BUYUK }, 2000), 1500);
  assert.equal(calc.yogunHedef(900, { ...BUYUK, cinsiyet: 'k' }, 1700), 1200);
  // Tek dokunuşla kapanır
  P.yogunKapat();
  assert.equal(P.yogunDurumu().acik, false);
  assert.equal(P.guvenlikDurumu().kcal[0], normal.kcal[0]);
});

test('yoğun mod: 4. ve 8. hafta kontrolü, 12 hafta bitişi, hızlı kayıp ve şikâyet uyarısı', () => {
  kur(BUYUK);
  P.planKaydet(P.planCoz(ORNEK.replace('`1.700 – 1.850 kcal`', '`1.200 – 1.300 kcal`')));
  const bas = gunEkle(anahtar(), -90);
  P.yogunAc(bas);
  const t = (n) => gunEkle(bas, n);
  assert.equal(P.yogunDurumu(t(1)).kontrol, null);
  assert.equal(P.yogunDurumu(t(23)).kontrol, 4);
  P.yogunKontrolGoruldu(4, t(23));
  assert.equal(P.yogunDurumu(t(25)).kontrol, null);
  assert.equal(P.yogunDurumu(t(52)).kontrol, 8);
  assert.equal(P.yogunDurumu(t(83)).acik, true);
  const son = P.yogunDurumu(t(84));
  assert.equal(son.acik, false); assert.equal(son.bitti, true);
  // Hızlı kayıp: iki hafta üst üste haftada %1,5'ten fazla
  kur(BUYUK);
  const bugun = anahtar();
  store.guncelle((s) => { s.tarti = Array.from({ length: 29 }, (_, i) => ({ t: gunEkle(bugun, i - 28), kg: Math.round((130 - i * 0.45) * 10) / 10 })); s.profil.kilo = s.tarti.at(-1).kg; });
  P.planKaydet(P.planCoz(ORNEK));
  store.guncelle((s) => { s.plan.yogunMod = { acik: true, onayTarihi: gunEkle(bugun, -28), bitis: gunEkle(bugun, 56), sinirKcal: 1800, kontrol: { 4: bugun } }; });
  assert.equal(P.hizliKayipVar(bugun), true);
  assert.equal(P.yogunDurumu(bugun).uyari, 'hizli');
  // Yavaş kayıpta uyarı yok
  store.guncelle((s) => { s.tarti = Array.from({ length: 29 }, (_, i) => ({ t: gunEkle(bugun, i - 28), kg: Math.round((130 - i * 0.15) * 10) / 10 })); });
  assert.equal(P.yogunDurumu(bugun).uyari, null);
  P.yogunSikayet(bugun);
  assert.equal(P.yogunDurumu(bugun).uyari, 'sikayet');
  assert.ok(!/başarısız|ceza|kötü|yasak/i.test(Object.values(P.YOGUN_UYARI).join(' ')));
});

// ---------- Kimlik ----------
test('kimlik: örnek plan yapay (Deniz, demo profil), gerçek kişi verisi yok', () => {
  const r = P.planCoz(ORNEK);
  const v = store.get();
  assert.equal(r.oneri.profil.ad, 'Deniz');
  // tools/profiller.mjs ve store.js varsayılan demo kişisi: erkek, 35, 181 cm, 114 kg, hedef 88 kg
  store.sifirla();
  const d = store.get().profil;
  assert.deepEqual([r.oneri.profil.cinsiyet, r.oneri.profil.yas, r.oneri.profil.boy, r.oneri.profil.kilo, r.oneri.profil.hedefKilo], [d.cinsiyet, d.yas, d.boy, d.kilo, d.hedefKilo]);
  assert.ok(v);
  // Soyadı yok, doğum tarihi yok; dosya yapay olduğunu söylüyor
  assert.match(ORNEK, /\*\*Ad Soyad:\*\* Deniz\s*$/m);
  assert.ok(!/doğum/i.test(ORNEK));
  assert.match(ORNEK, /YAPAY/);
  assert.match(ORNEK, /uydurmadır/);
});
