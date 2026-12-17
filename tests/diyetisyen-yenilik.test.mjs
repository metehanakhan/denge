// Diyetisyen denetimi, yenilikler (17 Aralık, docs/DIYETISYEN_DENETIMI.md): tabak modeli, öğün başına protein, besin
// çeşitliliği, uyku ve tartı, doktor raporunda beslenme kalitesi. Yalnız yapay veri.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const { FOODS } = await import('../js/foods.js');
const B = await import('../js/beslenmeKalite.js');
const U = await import('../js/uykuTarti.js');
const R = await import('../js/rapor.js');

const besin = new Map(FOODS.map((f) => [f.id, f]));
// 100 g değerlerinden gram başına kalem (yapay)
function kalem(fid, g) {
  const f = besin.get(fid);
  assert.ok(f, `besin yok: ${fid}`);
  const o = g / 100;
  return { id: fid + g, fid, ad: f.ad, g, k: f.k * o, p: f.p * o, c: (f.c || 0) * o, f: (f.f || 0) * o, l: (f.l || 0) * o, s: (f.s || 0) * o };
}
function kur(ek = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet: 'k', yas: 34, boy: 166, kilo: 82, hedefKilo: 68, aktivite: 1.375, hiz: 0.5, uyarlanabilir: false, ...ek }); });
}
const DENGELI_AKSAM = () => [kalem('roka-salatasi', 160), kalem('tavuk-kofte', 150), kalem('pirinc-pilavi', 80)];
const SEBZESIZ_AKSAM = () => [kalem('tavuk-kofte', 150), kalem('pirinc-pilavi', 200), kalem('beyaz-ekmek', 50)];
function gunYaz(a, ogun, tamam = true) { store.guncelle((s) => { s.gunler[a] = { ogun, tamam }; }); }
const dilTemiz = (h) => { assert.ok(!/undefined|NaN|·|→|←/.test(h), `dil kuralı ya da boş değer: ${h.slice(0, 200)}`); };

test('tabak: ana öğünde sebze yarım, protein yeterli, tahıl dörtte bir ise dengeli; eksik olan tek öneriyle söylenir', () => {
  kur();
  const d = B.tabakDurumu(DENGELI_AKSAM(), 'aksam', 40);
  assert.equal(d.oneri.kod, 'dengeli');
  assert.equal(B.tabakDurumu(SEBZESIZ_AKSAM(), 'aksam', 40).oneri.kod, 'sebze');
  // Sebze var, protein az: protein önerisi; kahvaltıda kahvaltı dili
  const az = B.tabakDurumu([kalem('roka-salatasi', 160), kalem('beyaz-ekmek', 40)], 'kahvalti', 30);
  assert.equal(az.oneri.kod, 'protein');
  assert.match(az.oneri.metin, /Yumurta/);
  // Ara öğün ve tek çay tabak değildir
  assert.equal(B.tabakDurumu(DENGELI_AKSAM(), 'ara', 20), null);
  assert.equal(B.tabakDurumu([kalem('elma', 120)], 'ogle', 40), null);
});

test('besin grupları: balık et sayılmaz, baklagil ve meyve ayrı', () => {
  assert.deepEqual([...B.kalemGruplari(kalem('somon-izgara', 150))], ['balik']);
  assert.ok(B.kalemGruplari(kalem('yesil-mercimek-yemegi', 200)).has('baklagil'));
  assert.ok(B.kalemGruplari(kalem('elma', 150)).has('meyve'));
  assert.ok(B.kalemGruplari(kalem('tavuk-kofte', 150)).has('et'));
});

test('beslenme kalitesi: 3 günden az kayıtta kart boş durumda, 4 günde tabak, protein dağılımı ve çeşitlilik', () => {
  kur();
  const bugun = anahtar();
  gunYaz(gunEkle(bugun, -1), { kahvalti: [kalem('haslanmis-yumurta', 100), kalem('beyaz-ekmek', 50)], aksam: DENGELI_AKSAM() });
  gunYaz(gunEkle(bugun, -2), { aksam: SEBZESIZ_AKSAM() });
  let q = B.beslenmeKalitesi(store.get(), bugun);
  assert.equal(q.yeterli, false);
  assert.match(B.tabakKarti(q), /tabak-kart bos/);
  assert.equal(B.cesitlilikKarti(q), '');
  assert.equal(B.proteinDagilimi(q), '');
  gunYaz(gunEkle(bugun, -3), { ogle: [kalem('yesil-mercimek-yemegi', 250), kalem('roka-salatasi', 160)], aksam: [kalem('somon-izgara', 150), kalem('roka-salatasi', 160)] });
  gunYaz(gunEkle(bugun, -4), { kahvalti: [kalem('omlet-peynirli', 150)], aksam: DENGELI_AKSAM(), ara: [kalem('elma', 150)] });
  // Bugün tamamlanmadıysa sayılmaz
  gunYaz(bugun, { aksam: SEBZESIZ_AKSAM() }, false);
  q = B.beslenmeKalitesi(store.get(), bugun);
  assert.equal(q.yeterli, true);
  assert.equal(q.gun, 4);
  assert.equal(q.grupGun.balik, 1);
  assert.equal(q.grupGun.baklagil, 1);
  assert.ok(q.tabakSay >= 5 && q.dengeli >= 2 && q.dengeli < q.tabakSay);
  assert.ok(q.ogunP.aksam.ort > q.ogunP.ara.ort);
  // Öneriler: balık haftada 2 kez; tabak önerisi sayıyla
  assert.match(B.cesitlilikOnerisi(q), /balık/);
  const tk = B.tabakKarti(q), ck = B.cesitlilikKarti(q), pd = B.proteinDagilimi(q);
  for (const h of [tk, ck, pd]) dilTemiz(h);
  // Tek gerçek fotoğraf: tembel yüklenen webp, dış halkada üç bölüm, üç etiket; başlık Mebran'a sorar
  assert.match(tk, /<img class="tbk-img tbk-taban" src="img\/tabak-modeli\.webp"[^>]*loading="lazy"/);
  assert.equal((tk.match(/class="tbk-b /g) || []).length, 3);
  assert.equal((tk.match(/class="tbk-etiket /g) || []).length, 3);
  assert.match(tk, /data-mebran-sor="Tabak dengesi ne\?"/);
  assert.doesNotMatch(tk, /dasharray/);
  // Eksik bölüm: aynı fotoğrafın soluk kopyası, yalnız eksik yemeğin maskesiyle; yeterli bölümde soluk yok
  const yapay = { ...q, tabak: { sebze: 0.3, protein: 0.9, tahil: 1, tahilPay: 0.62, sebzeG: 40, p: 30, tahilG: 200 } };
  const ek = B.tabakKarti(yapay);
  assert.match(ek, /tbk-b tbk-sebze eksik/);
  assert.doesNotMatch(ek, /tbk-b tbk-protein eksik/);
  assert.equal((ek.match(/class="tbk-img tbk-soluk"/g) || []).length, 1);
  assert.match(ek, /mask-image:url\(&quot;data:image\/svg\+xml,/);
  assert.equal(B.tabakMaskesi(['sebze']).match(/%3Cpath/g).length, 1);
  assert.doesNotMatch(B.tabakKarti({ ...q, tabak: { sebze: 0.8, protein: 0.9, tahil: 0.7, tahilPay: 0.3 } }), /tbk-soluk/);
  assert.match(ek, /tbk-fazla">fazla/);
  assert.match(ek, /%30/);
  assert.equal((ck.match(/class="ces-grup/g) || []).length, 9);
  assert.match(pd, /Kahvaltı/);
  // gunListesi: yalnız verilen günler
  const q2 = B.beslenmeKalitesi(store.get(), bugun, calc.plan(), [gunEkle(bugun, -3)]);
  assert.equal(q2.gun, 1);
  assert.equal(q2.grupGun.balik, 1);
});

test('beslenme kalitesi kayıt modunda (hamilelik) "hedef" demez', () => {
  kur({ saglik: { hamile: true } });
  assert.equal(calc.kayitModu(), true);
  const bugun = anahtar();
  for (let i = 1; i <= 4; i++) gunYaz(gunEkle(bugun, -i), { kahvalti: [kalem('beyaz-ekmek', 60)], aksam: SEBZESIZ_AKSAM() });
  const q = B.beslenmeKalitesi(store.get(), bugun);
  const h = B.tabakKarti(q) + B.cesitlilikKarti(q) + B.proteinDagilimi(q);
  assert.ok(!/hedef/i.test(h.replace(/<[^>]+>/g, ' ')), h);
});

test('uyku ve tartı: 3 geceden azında kart yok; kısa geceler ve fark doğru, dil neden-sonuç kurmaz', () => {
  kur();
  const bugun = anahtar();
  store.guncelle((s) => { s.saglikVeri = { uyku: [{ t: gunEkle(bugun, -1), saat: 6 }, { t: bugun, saat: 7.5 }] }; });
  assert.equal(U.uykuTartiVerisi(store.get(), bugun), null);
  assert.equal(U.uykuTartiKarti(null), '');
  // 8 gece: 4 kısa (5,8 saat), 4 yeterli (7,6 saat); sabit kiloda kısa geceden sonra tartı 0,6 kg yüksek
  const uyku = [], tarti = [];
  for (let i = 15; i >= 8; i--) tarti.push({ t: gunEkle(bugun, -i), kg: 80 }); // trend 80'e otursun
  for (let i = 7; i >= 0; i--) {
    const kisa = i % 2 === 0;
    uyku.push({ t: gunEkle(bugun, -i), saat: kisa ? 5.8 : 7.6 });
    tarti.push({ t: gunEkle(bugun, -i), kg: kisa ? 80.6 : 80 });
  }
  store.guncelle((s) => { s.saglikVeri = { uyku }; s.tarti = tarti; });
  const v = U.uykuTartiVerisi(store.get(), bugun);
  assert.equal(v.geceler.length, 8);
  assert.equal(v.kisaGece, 4);
  assert.ok(v.fark > 0.4 && v.fark < 0.7, `fark ${v.fark}`);
  const k = U.uykuTartiKarti(v);
  dilTemiz(k);
  assert.match(k, /Uyku ve tartı/);
  assert.match(U.uykuTartiOnerisi(v), /çoğu su, yağ değil/);
  assert.ok(U.uykuTartiOnerisi(v).split(/\s+/).length <= 12, 'tek kısa cümle');
  assert.match(k, /data-mebran-sor="Uyku kiloyu nasıl etkiler\?"/);
  // Tartısız uyku: karşılaştırma yok, gece sayısıyla öneri
  store.guncelle((s) => { s.tarti = []; });
  const v2 = U.uykuTartiVerisi(store.get(), bugun);
  assert.equal(v2.fark, null);
  assert.match(U.uykuTartiOnerisi(v2), /^4 gece 7 saatin altında/);
  dilTemiz(U.uykuTartiKarti(v2));
});

test('doktor raporu: beslenme kalitesi bölümü (protein dağılımı, sebze-meyve, balık, baklagil, çeşitlilik)', () => {
  kur();
  const bugun = anahtar();
  assert.equal(R.raporVerisi(1, bugun).kalite, null, 'kayıt yokken bölüm yok');
  for (let i = 1; i <= 6; i++) gunYaz(gunEkle(bugun, -i), i % 3 === 0
    ? { ogle: [kalem('yesil-mercimek-yemegi', 250), kalem('roka-salatasi', 160)], aksam: [kalem('somon-izgara', 150), kalem('roka-salatasi', 160)] }
    : { kahvalti: [kalem('haslanmis-yumurta', 100), kalem('beyaz-ekmek', 50)], aksam: DENGELI_AKSAM() });
  const r = R.raporVerisi(1, bugun);
  assert.equal(r.kalite.gun, 6);
  assert.equal(Math.round(r.kalite.balik * 10) / 10, Math.round((2 / 6) * 7 * 10) / 10, 'balık haftalık ortalama');
  assert.ok(r.kalite.ogunP.aksam.ort > 0 && r.kalite.ogunP.aksam.pay > 0);
  const h = R.raporHtml(r);
  dilTemiz(h);
  assert.match(h, /Protein, öğün başına/);
  assert.match(h, /Beslenme kalitesi/);
  assert.match(h, /haftada/);
});
