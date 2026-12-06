// Sıra 15 (ANA_PLAN §3.3, Y7): bakımda +2 kg erken uyarı ve "2 haftalık mini toparlanma".
// Eşik (1,9 kg kart yok, 2,0 kg kart var), kabul → 14 gün −300 kcal → 15. gün bakım ve dönüş satırı, red → 30 gün sessiz,
// 31. gün yeniden değerlendirme, güvenlik sınırları (taban, açık ≤ 1000 ve ≤ %30), kayıt modu, mod değişimi.
// Sahte tarihli senaryolar: argümansız new Date() verilen günü döndürür. Yapay kişiler tools/profiller.mjs'ten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined),
  set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

// Sahte tarih
let SAHTE = null;
const Gercek = Date;
class SahteDate extends Gercek {
  constructor(...a) {
    if (a.length || !SAHTE) { super(...a); return; }
    const [y, m, d] = SAHTE.split('-').map(Number);
    super(y, m - 1, d, 9, 15, 0);
  }
  static now() { return SAHTE ? new SahteDate().getTime() : Gercek.now(); }
}
globalThis.Date = SahteDate;
const gunAyarla = (t) => { SAHTE = t; };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const m = await import('../js/mod.js');
const me = await import('../js/modEkran.js');
const bugunV = await import('../js/views/bugun.js');
const ortak = await import('../js/ortak.js');
const { sayi } = await import('../js/ui.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const P = await import('../tools/profiller.mjs');

async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = () => { ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; bugunV.render(kok); return kok.innerHTML; };
const metin = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const KART = '2 haftalık mini toparlanma ister misin?';
const YASAKLI = /(?<!\p{L})(aştın|aştı|başarısız|kötü(?!mser)|ceza|yasak|suç|fazla kilo|disiplin|tembel)/iu;
// Tıklama taklidi (modTiklama yalnız closest('[data-mod-eylem]') okur)
const tikla = (eylem) => me.modTiklama({ target: { closest: (s) => (s === '[data-mod-eylem]' ? { dataset: { modEylem: eylem } } : null) } });

// Sabit başlangıç günü; bakım 60 gün önce başladı (geçiş çoktan bitti)
const GUN = '2026-12-09';
// Bakımda yapay kişi (BAKIM_KISI); tartı her gün aynı değer (trend tam o değer). koruma: bakım kilosu
function bakimKur({ kg, bitis = GUN, gun = 30, koruma = P.BAKIM_KISI.hedefKilo, ek = {} } = {}) {
  gunAyarla(GUN);
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, ...P.BAKIM_KISI, kilo: kg, uyarlanabilir: false, saglik: {}, ...ek });
    s.tarti = Array.from({ length: gun }, (_, i) => ({ t: gunEkle(bitis, i - gun + 1), kg }));
  });
  m.bakimaGec(gunEkle(GUN, -60), { hafta: 3, kilo: koruma });
}
const tabanH = () => calc.plan().tdee; // geçiş bitmiş bakımda hedef ≈ harcama (10'a yuvarlı, taban)
const bakimHedefi = () => Math.round(Math.max(store.get().profil.cinsiyet === 'k' ? 1200 : 1500, tabanH()) / 10) * 10;

// ---------- Eşik ----------
test('eşik: trend koruduğun kilonun +1,9 kg üstünde kart yok, +2,0 kg kart var (kocKarti dikkat)', () => {
  const h = P.BAKIM_KISI.hedefKilo;
  bakimKur({ kg: h + 1.9 });
  assert.equal(m.geriKazanim(store.get(), null, GUN), null, '1,9 kg');
  assert.ok(!metin(me.modKarti(GUN)).includes(KART));
  bakimKur({ kg: h + 2.0 });
  const g = m.geriKazanim(store.get(), null, GUN);
  assert.ok(g && Math.abs(g.fark - 2) < 1e-9, '2,0 kg');
  assert.equal(g.referans, h);
  const k = me.modKarti(GUN);
  assert.ok(metin(k).includes(KART), 'kart başlığı');
  assert.match(k, /class="koc-kart kk-dikkat[^"]*toparlanma-kart/, 'dikkat seviyesi');
  assert.match(k, /data-mod-eylem="toparlanma"/);
  assert.match(k, /data-mod-eylem="toparlanmaRed"/);
  // Kartta söylenen yeni hedef, kabulden sonraki plan hedefiyle aynı
  const yazilan = metin(k).match(/hedefin ([\d.]+) kcal olur/)[1];
  m.toparlanmaBaslat(GUN);
  assert.equal(yazilan, sayi(calc.plan().hedef));
  // Ölçek: trend 1,9999… da 2,0 sayılır; bakım dışında (kilo verme) kart yok
  bakimKur({ kg: h + 2.0 });
  assert.ok(m.geriKazanim(store.get(), h + 1.99999999, GUN));
  m.kayibaDon(GUN);
  assert.equal(m.geriKazanim(store.get(), null, GUN), null, 'kilo vermede uyarı yok');
});

test('eşik: koruduğun kilo = bakım kilosu ile hedef kilonun büyüğü (hedefin altındayken uyarı yok)', () => {
  const h = P.BAKIM_KISI.hedefKilo;
  // Hedefin 3 kg altında bakıma geçmiş: +2 kg (hedefin 1 kg altı) uyarı değil
  bakimKur({ kg: h - 1, koruma: h - 3 });
  assert.equal(m.bakimReferansi(store.get().profil), h);
  assert.equal(m.geriKazanim(store.get(), null, GUN), null);
  // Hedefe ulaşmadan bakıma geçmiş (bakım kilosu hedefin 4 kg üstü): eşik bakım kilosundan; geçer geçmez uyarı yok
  bakimKur({ kg: h + 4, koruma: h + 4 });
  assert.equal(m.geriKazanim(store.get(), null, GUN), null);
  bakimKur({ kg: h + 6, koruma: h + 4 });
  assert.ok(m.geriKazanim(store.get(), null, GUN));
  // Tartı yoksa uyarı yok; gelecekteki tartılar sayılmaz (sahte tarih)
  bakimKur({ kg: h + 3, gun: 0 });
  assert.equal(m.geriKazanim(store.get(), null, GUN), null, 'tartı yok');
  bakimKur({ kg: h + 3, bitis: gunEkle(GUN, 40), gun: 20 });
  assert.equal(m.geriKazanim(store.get(), null, GUN), null, 'tartılar henüz gelmedi');
  assert.ok(m.geriKazanim(store.get(), null, gunEkle(GUN, 40)));
});

// ---------- Kabul ----------
test('kabul: 14 gün hedef bakım kalorisinin 300 kcal altı, 15. gün kendiliğinden bakım ve kısa dönüş satırı', () => {
  const h = P.BAKIM_KISI.hedefKilo;
  bakimKur({ kg: h + 2.2, bitis: gunEkle(GUN, 60), gun: 90 });
  const bakim = calc.plan().hedef;
  assert.equal(bakim, bakimHedefi(), 'geçiş bitmiş bakım: hedef ≈ harcama');
  assert.ok(metin(ciz()).includes(KART), 'Bugün: kart');
  tikla('toparlanma');
  const tp = store.get().profil.toparlanma;
  assert.deepEqual(tp, { bas: GUN, bit: gunEkle(GUN, 13) });
  for (let i = 0; i < 14; i++) {
    gunAyarla(gunEkle(GUN, i));
    const pl = calc.plan();
    assert.equal(pl.hedef, bakim - 300, `${i + 1}. gün −300 kcal`);
    assert.equal(pl.mod.mod, 'bakim');
    assert.equal(pl.mod.toparlanma.kalanGun, 14 - i);
    const b = metin(ciz());
    assert.ok(!b.includes(KART), `${i + 1}. gün kart yok`);
    assert.ok(b.includes(i === 13 ? 'Mini toparlanmanın son günü' : `Mini toparlanma, ${14 - i} gün kaldı`), `${i + 1}. gün satır`);
    assert.match(ciz(), /class="kg-disarida kg-toparlanma"/);
  }
  // 15. gün: bakım hedefi, dönüş satırı (3 gün), kart hâlâ yok (toparlanmadan sonra 14 gün sessiz)
  for (let i = 14; i < 17; i++) {
    gunAyarla(gunEkle(GUN, i));
    assert.equal(calc.plan().hedef, bakim, `${i + 1}. gün bakım`);
    assert.ok(!calc.plan().mod.toparlanma);
    const b = metin(ciz());
    assert.ok(b.includes(`Mini toparlanma bitti, hedefin yine ${sayi(bakim)} kcal`), `${i + 1}. gün dönüş satırı`);
    assert.ok(!b.includes(KART));
  }
  gunAyarla(gunEkle(GUN, 17));
  assert.ok(!/kg-toparlanma/.test(ciz()), '18. gün satır yok');
  // Toparlanmadan sonraki 14 gün sessiz (bitiş + 14), sonra trend hâlâ yüksekse yeniden değerlendirilir
  assert.equal(m.geriKazanim(store.get(), null, gunEkle(tp.bit, 14)), null);
  assert.ok(m.geriKazanim(store.get(), null, gunEkle(tp.bit, 15)), 'yeniden değerlendirme');
  // Profil yalnız toparlanma kaydını taşır; tartı ve öğün kayıtlarına dokunulmaz
  assert.equal(store.get().tarti.length, 90);
});

// ---------- Red ----------
test('red: 30 gün kart çıkmaz, 31. gün yeniden değerlendirilir', () => {
  bakimKur({ kg: P.BAKIM_KISI.hedefKilo + 2.5, bitis: gunEkle(GUN, 60), gun: 90 });
  const bakim = calc.plan().hedef;
  tikla('toparlanmaRed');
  assert.equal(store.get().profil.toparlanma, undefined);
  assert.equal(calc.plan().hedef, bakim, 'hedef değişmez');
  for (let i = 0; i < 30; i++) {
    assert.equal(m.geriKazanim(store.get(), null, gunEkle(GUN, i)), null, `${i + 1}. gün sessiz`);
  }
  gunAyarla(gunEkle(GUN, 29));
  assert.ok(!metin(ciz()).includes(KART), '30. gün Bugün\'de kart yok');
  gunAyarla(gunEkle(GUN, 30));
  assert.ok(m.geriKazanim(store.get(), null, gunEkle(GUN, 30)), '31. gün');
  assert.ok(metin(ciz()).includes(KART), '31. gün Bugün\'de kart');
  // 31. gün trend eşiğin altına indiyse kart yok
  bakimKur({ kg: P.BAKIM_KISI.hedefKilo + 2.5 });
  m.toparlanmaReddet(GUN);
  store.guncelle((s) => { for (let i = 1; i <= 60; i++) s.tarti.push({ t: gunEkle(GUN, i), kg: P.BAKIM_KISI.hedefKilo + 1 }); });
  assert.equal(m.geriKazanim(store.get(), null, gunEkle(GUN, 30)), null);
});

// ---------- Güvenlik ----------
test('güvenlik: toparlanmada taban (E 1500 / K 1200), açık ≤ 1000 kcal ve ≤ TDEE %30 korunur', () => {
  // Küçük, hareketsiz, yaşlı kadın: harcama tabana yakın → hedef 1200'ün altına inmez
  bakimKur({ kg: 57, koruma: 55, ek: { cinsiyet: 'k', boy: 152, yas: 68, aktivite: 1.2, hedefKilo: 55 } });
  assert.ok(m.geriKazanim(store.get(), null, GUN));
  m.toparlanmaBaslat(GUN);
  let pl = calc.plan();
  assert.equal(pl.hedef, 1200, `kadın tabanı (harcama ${pl.tdee})`);
  assert.ok(pl.tabanaTakildi);
  // Erkek: taban 1500
  bakimKur({ kg: 64, koruma: 62, ek: { cinsiyet: 'e', boy: 158, yas: 75, aktivite: 1.2, hedefKilo: 62 } });
  m.toparlanmaBaslat(GUN);
  pl = calc.plan();
  assert.ok(pl.hedef >= 1500, `erkek tabanı ${pl.hedef}`);
  // Geçişin 1. haftasında (4 haftalık geçiş) toparlanma: kalan açık + 300, TDEE %30 ile sınırlı
  const h = P.BAKIM_KISI.hedefKilo;
  bakimKur({ kg: h + 2.5, ek: { hiz: 1 } });
  m.bakimaGec(GUN, { hafta: 4, kilo: h });
  let once = calc.plan().acik;
  store.guncelle((s) => { s.profil.toparlanma = { bas: GUN, bit: gunEkle(GUN, 13) }; });
  pl = calc.plan();
  assert.ok(once + 300 > pl.tdee * 0.3 + 10, 'senaryo: sınırsız açık %30 sınırını geçerdi');
  assert.ok(pl.acik <= pl.tdee * 0.3 + 5, `açık ${pl.acik} ≤ %30 (${pl.tdee})`);
  // Çok yüksek harcama: açık 1000 kcal'i aşmaz
  bakimKur({ kg: 182, koruma: 180, ek: { boy: 200, yas: 25, aktivite: 1.725, hedefKilo: 180, hiz: 1 } });
  m.bakimaGec(GUN, { hafta: 4, kilo: 180 });
  once = calc.plan().acik;
  store.guncelle((s) => { s.profil.toparlanma = { bas: GUN, bit: gunEkle(GUN, 13) }; });
  pl = calc.plan();
  assert.ok(pl.tdee * 0.3 > 1000 && once + 300 > 1010, 'senaryo: %30 > 1000 ve sınırsız açık 1000 kcal sınırını geçerdi');
  assert.ok(pl.acik <= 1000 + 5, `açık ${pl.acik} ≤ 1000`);
  // İnsülinde açık yine en çok %20 ve 500 kcal
  bakimKur({ kg: h + 2.5, ek: { saglik: { insulin: true } } });
  m.toparlanmaBaslat(GUN);
  pl = calc.plan();
  assert.ok(pl.acik <= Math.min(500, pl.tdee * 0.2) + 1, `insülin açığı ${pl.acik}`);
});

// ---------- Kayıt modu ----------
test('kayıt modu (hamilelik, emzirme): kart hiç çıkmaz, toparlanma hedefi değiştirmez, satır yok', () => {
  const h = P.BAKIM_KISI.hedefKilo;
  bakimKur({ kg: h + 3, ek: { cinsiyet: 'k', saglik: { hamile: true } } });
  assert.equal(m.geriKazanim(store.get(), null, GUN), null);
  assert.ok(!metin(me.modKarti(GUN)).includes(KART));
  assert.ok(!metin(ciz()).includes(KART));
  // Kayıt modu sonradan açıldıysa (toparlanma sürerken): hedef harcama, satır ve kart yok
  bakimKur({ kg: h + 3, ek: { cinsiyet: 'k' } });
  m.toparlanmaBaslat(GUN);
  store.guncelle((s) => { s.profil.saglik = { hamile: true }; });
  const pl = calc.plan();
  assert.equal(pl.kayit, true);
  assert.equal(pl.acik, 0);
  assert.equal(me.toparlanmaSatiri(GUN), '');
  assert.ok(!/kg-toparlanma|toparlanma-kart/.test(ciz()));
  // Kart ve satır metinleri hamile taramasından geçer (kayıt modunda zaten görünmez)
  bakimKur({ kg: h + 3 });
  assert.deepEqual(tara(metin(me.modKarti(GUN))), []);
});

// ---------- Mod değişimi ----------
test('mod değişimi: toparlanma sürerken diyet molası, kilo verme ya da yeni bakım toparlanmayı bitirir', () => {
  const h = P.BAKIM_KISI.hedefKilo;
  const kur = () => { bakimKur({ kg: h + 2.4 }); m.toparlanmaBaslat(GUN); gunAyarla(gunEkle(GUN, 3)); assert.ok(calc.plan().mod.toparlanma); };
  // Diyet molası: açık yok (harcama kadar), toparlanma kaydı silinir, mola bitince kilo vermeye döner
  kur();
  m.molaBaslat(gunEkle(GUN, 3), 1);
  assert.equal(store.get().profil.toparlanma, undefined);
  assert.equal(calc.plan().mod.mod, 'mola');
  assert.equal(calc.plan().hedef, bakimHedefi(), 'molada hedef harcama kadar (toparlanma −300 yok)');
  assert.equal(me.toparlanmaSatiri(anahtar()), '');
  assert.equal(m.geriKazanim(store.get(), null, anahtar()), null, 'molada kart yok');
  // Kilo verme
  kur();
  m.kayibaDon(gunEkle(GUN, 3));
  assert.equal(store.get().profil.toparlanma, undefined);
  assert.equal(calc.plan().mod.mod, 'kayip');
  assert.ok(!/kg-toparlanma/.test(ciz()));
  // Kilo vermeden yeniden bakıma: yeni bakım dönemi, toparlanma yok (dönüş satırı da yok)
  m.bakimaGec(gunEkle(GUN, 4), { kilo: h + 2.4 });
  gunAyarla(gunEkle(GUN, 20));
  assert.equal(calc.plan().mod.toparlanma, null);
  assert.equal(calc.plan().mod.toparlanmaBitti, false);
  assert.ok(!/kg-toparlanma/.test(ciz()));
  // Toparlanma başka modda başlatılamaz
  m.kayibaDon(anahtar());
  m.toparlanmaBaslat(anahtar());
  assert.equal(store.get().profil.toparlanma, undefined);
});

// ---------- Dil ve yapay profiller ----------
test('dil: kart ve satırlarda suçlayıcı sözcük yok; yargısız koç dili', () => {
  const h = P.BAKIM_KISI.hedefKilo;
  bakimKur({ kg: h + 2.3 });
  const metinler = [metin(me.modKarti(GUN))];
  m.toparlanmaBaslat(GUN);
  metinler.push(me.toparlanmaSatiri(GUN));
  gunAyarla(gunEkle(GUN, 13)); metinler.push(me.toparlanmaSatiri(anahtar()));
  gunAyarla(gunEkle(GUN, 14)); metinler.push(me.toparlanmaSatiri(anahtar()));
  for (const x of metinler) {
    assert.ok(x, 'boş değil');
    assert.ok(!YASAKLI.test(x), x);
  }
  assert.ok(/ister misin\?/.test(metinler[0]) && /sık olur/.test(metinler[0]) && /kendiliğinden/.test(metinler[0]));
});

test('yapay profiller: bakim-uyari kart, bakim-toparlanma 10 gün kaldı, bakim-donus dönüş satırı', async () => {
  SAHTE = null;
  await profil('bakim-uyari');
  const a = anahtar();
  const g = m.geriKazanim(store.get(), null, a);
  assert.ok(g && g.fark >= 2 && g.fark < 2.6, `uyarı ${g?.fark}`);
  assert.ok(metin(ciz()).includes(KART));
  await profil('bakim-toparlanma');
  assert.equal(calc.plan().mod.toparlanma.kalanGun, 10);
  assert.ok(metin(ciz()).includes('Mini toparlanma, 10 gün kaldı'));
  assert.ok(!metin(ciz()).includes(KART));
  await profil('bakim-donus');
  assert.equal(calc.plan().mod.toparlanmaBitti, true);
  assert.ok(metin(ciz()).includes('Mini toparlanma bitti'));
  assert.ok(!metin(ciz()).includes(KART));
});
