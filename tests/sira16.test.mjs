// Sıra 16 (K8 tarti-30, 6b raporu): Bugün'de aynı gün birden çok "bir kez" koç kartı çıkınca yalnız biri, kısa hâlde.
// Diğerleri sonraki günlere kalır (bilgi kaybolmaz); sağlık ve ilaç uyarıları sıraya girmez. Profiller yalnız
// tools/profiller.mjs'ten (yapay veri, gerçek ölçü yok). Görünümler sahte DOM'la çizilir. Çalıştır: node --test tests/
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

// Sahte tarih: argümansız new Date() ve Date.now() verilen gün ve saati döndürür (dakika 15)
let SAHTE = null;
const Gercek = Date;
class SahteDate extends Gercek {
  constructor(...a) {
    if (a.length || !SAHTE) { super(...a); return; }
    const [y, m, d] = SAHTE.tarih.split('-').map(Number);
    super(y, m - 1, d, SAHTE.saat, 15, 0);
  }
  static now() { return SAHTE ? new SahteDate().getTime() : Gercek.now(); }
}
globalThis.Date = SahteDate;

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gunEkle } = await import('../js/store.js');
const koc = await import('../js/koc.js');
const ortak = await import('../js/ortak.js');
const P = await import('../tools/profiller.mjs');
const bugunV = await import('../js/views/bugun.js');
const { BUTCE_PROFILLERI } = await import('../tools/kelime-butcesi.mjs');

async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = () => { ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; bugunV.render(kok); return kok.innerHTML; };
const metin = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const GUN = '2026-12-09';
const kur = async (ad, saat = 13) => { SAHTE = { tarih: GUN, saat }; await profil(ad); };
// Bugün'deki sıra kartları (data-koc-ac) ve tam hâldeki sıra kartları
const kisaKartlar = (h) => [...h.matchAll(/data-koc-ac="([a-zA-Z]+)"/g)].map((m) => m[1]);
const ISARET = { kontrol: 'data-kontrol-kart', programBitis: 'data-program-bitis', erken: 'data-kural="erken"', yedek: 'data-yedek-kapat', uyku: 'data-kural="uyku"' };
const gorunenler = (h) => Object.keys(ISARET).filter((id) => h.includes(ISARET[id]));

// ---------- 1. Saf seçim ----------
test('kocSirasiSec: önce önemli kart; gün içinde sabit; kapatılınca o gün başka kart yok; ertesi gün sıradaki', () => {
  const { kocSirasiSec, KOC_SIRASI } = koc;
  assert.deepEqual(KOC_SIRASI.slice(0, 3), ['kontrol', 'programBitis', 'erken'], 'süreli kartlar önce');
  const g1 = '2026-12-01', g2 = '2026-12-02', g3 = '2026-12-03';
  let r = kocSirasiSec(['yedek', 'erken', 'kontrol'], undefined, g1);
  assert.equal(r.id, 'kontrol');
  assert.deepEqual(r.kayit, { t: g1, id: 'kontrol', son: { kontrol: g1 } });
  // Aynı gün: seçim değişmez, kayıt aynı nesne (yeniden yazılmaz)
  const ayni = kocSirasiSec(['yedek', 'erken', 'kontrol'], r.kayit, g1);
  assert.equal(ayni.id, 'kontrol');
  assert.equal(ayni.kayit, r.kayit);
  // Seçilen kart kapatıldı: o gün başka koç kartı çıkmaz
  assert.equal(kocSirasiSec(['yedek', 'erken'], r.kayit, g1).id, null);
  // Ertesi gün: hiç gösterilmemişler önce (önem sırasıyla), sonra en eski gösterilen
  r = kocSirasiSec(['yedek', 'erken', 'kontrol'], r.kayit, g2);
  assert.equal(r.id, 'erken');
  r = kocSirasiSec(['yedek', 'erken', 'kontrol'], r.kayit, g3);
  assert.equal(r.id, 'yedek');
  r = kocSirasiSec(['yedek', 'erken', 'kontrol'], r.kayit, '2026-12-04');
  assert.equal(r.id, 'kontrol', 'hepsi gösterildi: en eski gösterilen yeniden');
  assert.deepEqual(kocSirasiSec([], undefined, g1), { id: null, kayit: undefined });
  assert.equal(kocSirasiSec(['bilinmeyen'], undefined, g1).id, null, 'sırada olmayan kimlik seçilmez');
});

// ---------- 2. tarti-30: dört kart aynı gün ----------
test('tarti-30: Bugün yalnız bir koç kartı, kısa hâlde; dokununca tam hâli; sıradakiler günler içinde tek tek gelir', async () => {
  await kur('tarti-30');
  store.guncelle((s) => { s.sonYedek = null; s.sonOtoYedek = null; s.yedekErtele = null; });
  // Bütün adaylar (sıra olmasaydı aynı gün çıkacak kartlar)
  const a = anahtar();
  let h = ciz();
  const ilk = kisaKartlar(h);
  assert.equal(ilk.length, 1, `tek kısa koç kartı: ${ilk}`);
  assert.equal(ilk[0], 'kontrol', 'en önemli: haftalık kontrol');
  assert.deepEqual(gorunenler(h), ['kontrol']);
  const kart = /<section class="koc-kart[^"]*koc-kisa[\s\S]*?<\/section>/.exec(h)?.[0] || '';
  assert.ok(!/kk-metin|kk-alt/.test(kart), 'kısa hâlde metin ve düğme yok');
  assert.match(kart, /kk-x/, 'kısa hâlde de kapatılabilir');
  assert.match(kart, /role="button"/);
  // Dokununca (kocSira.acik) tam hâl: metin ve "Haftanı gör"
  store.guncelle((s) => { s.kocSira.acik = true; });
  h = ciz();
  assert.match(metin(h), /harcama ~ ?[\d.]+ kcal ?, hedefin [\d.]+ kcal/i);
  assert.match(h, /data-hikaye="kontrol"/);
  assert.equal(kisaKartlar(h).length, 0);
  // Sonraki günler: kontrol görülmeden de diğer kartlar sırayla gelir (bilgi kaybolmaz)
  const goruldu = ['kontrol'];
  for (let i = 1; i <= 3; i++) {
    store.guncelle((s) => { s.kocSira = { ...s.kocSira, t: gunEkle(a, -1), acik: false }; for (const k of Object.keys(s.kocSira.son)) s.kocSira.son[k] = gunEkle(a, -10 + goruldu.indexOf(k)); });
    const g = kisaKartlar(ciz());
    assert.equal(g.length, 1);
    assert.ok(!goruldu.includes(g[0]), `${i}. gün yeni kart: ${g[0]}`);
    goruldu.push(g[0]);
  }
  assert.deepEqual([...goruldu].sort(), ['erken', 'kontrol', 'programBitis', 'yedek'], 'dört kartın her biri bir gün');
});

test('tarti-30: kısa kart kapatılınca o gün başka koç kartı çıkmaz; ertesi gün sıradaki gelir', async () => {
  await kur('tarti-30');
  ciz();
  assert.equal(store.get().kocSira.id, 'kontrol');
  store.guncelle((s) => { s.kontroller.at(-1).goruldu = true; });
  assert.deepEqual(kisaKartlar(ciz()), [], 'aynı gün yeni kart yok');
  store.guncelle((s) => { s.kocSira.t = gunEkle(anahtar(), -1); });
  assert.deepEqual(kisaKartlar(ciz()), ['programBitis']);
});

// ---------- 3. Güvenlik ----------
test('sağlık ve ilaç uyarıları sıraya girmez, tam hâlde görünür', async () => {
  await kur('y9-saglik-25', 9);
  const h = ciz();
  const ilac = /<section[^>]*data-kural="ilac"[\s\S]*?<\/section>/.exec(h)?.[0] || '';
  assert.ok(ilac, 'ilaç kartı Bugün\'de');
  assert.match(ilac, /kk-metin/, 'tam hâl');
  assert.ok(!/data-koc-ac/.test(ilac), 'sıraya girmez');
});

test('geçmiş günde sıra uygulanmaz ve kayıt yazılmaz', async () => {
  await kur('tarti-30');
  store.guncelle((s) => { delete s.kocSira; });
  ortak.ortak.gun = gunEkle(anahtar(), -1);
  const kok = { innerHTML: '', querySelector: () => null };
  bugunV.render(kok);
  assert.equal(store.get().kocSira, undefined);
  assert.ok(!/data-koc-ac/.test(kok.innerHTML));
});

test('K8 kapısı tarti-30 Bugün\'ü de ölçer', () => {
  assert.deepEqual(BUTCE_PROFILLERI['tarti-30'], ['bugun']);
  assert.deepEqual(BUTCE_PROFILLERI['yolculuk-15'], ['bugun']);
});
