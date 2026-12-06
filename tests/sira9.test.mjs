// Sıra 9 (30 günlük yolculuk denetimi P1). Sahte tarih ve saatle senaryolar; profiller yalnız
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

// Sahte tarih: argümansız new Date() ve Date.now() verilen gün ve saati döndürür (dakika 15). SAHTE null ise gerçek saat.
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
const saatAyarla = (tarih, saat) => { SAHTE = { tarih, saat }; };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gunEkle, gun, tarihten } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const content = await import('../js/content.js');
const koc = await import('../js/koc.js');
const kocEkran = await import('../js/kocEkran.js');
const ogunler = await import('../js/views/ogunler.js');
const ortak = await import('../js/ortak.js');
const P = await import('../tools/profiller.mjs');

async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = (gorunum) => { ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; gorunum.render(kok); return kok.innerHTML; };
const metin = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const gorevAdi = (h) => /class="esnek gs-metin"[^>]*><span>[^<]*<\/span><b>([^<]*)<\/b>/.exec(h)?.[1];

const bugunV = await import('../js/views/bugun.js');
const an = await import('../js/antrenman.js');
const bildirim = await import('../js/bildirim.js');
// Sahte gün: 2026-12-09 Çarşamba; profiller bu güne göre geriye kurulur
const GUN = '2026-12-09';
const kur = async (ad, saat = 13) => { saatAyarla(GUN, saat); await profil(ad); };
const gunNo = (n) => gunEkle(store.get().program.baslangic, n - 1);

// ---------- 1. P1-5: adım hedefi tek kaynak ----------
test('P1-5: program sürerken kutu, görev ve ayrıntı aynı adım hedefini gösterir', async () => {
  await kur('y9-17');
  const a = anahtar();
  assert.equal(pr.programGunu(a), 17);
  const h = calc.adimHedefi(a);
  assert.equal(h.kaynak, 'program');
  assert.equal(h.hedef, calc.programAdimHedefi(a).hedef, 'tek kaynak: program hedefi');
  assert.equal(h.hedef, an.yuruyusHedefi(a).hedef, 'eski ad aynı sayıyı verir');
  const gg = pr.gununGorevleri(a);
  const g = gg.gorevler.find((x) => x.kontrol === 'adimHedef');
  assert.ok(g, '17. günde adım görevi var');
  assert.ok(pr.gorevMetni(g, a).startsWith(h.hedef.toLocaleString('tr-TR')), pr.gorevMetni(g, a));
  const html = ciz(bugunV);
  const kutu = /kutu-adim-deger">[^<]*<wbr><span class="birim">\/ ([\d.]+)</.exec(html)?.[1];
  assert.equal(kutu, h.hedef.toLocaleString('tr-TR'), 'Bugün kutusu görevle aynı');
  assert.equal(calc.hareketGorunumu(a).hedef, h.hedef, 'İlerleme Hareket kartı aynı');
  // Program bitince (29. gün) son 7 günün ortalaması + 500
  assert.equal(calc.adimHedefi(gunEkle(a, 12)).kaynak, 'ortalama');
});

test('P1-5: 60 yaş ve üstünde üst sınır her yerde 8.000', async () => {
  await kur('y9-17-yasli');
  const a = anahtar();
  assert.equal(calc.adimUstSiniri(store.get().profil), 8000);
  assert.equal(calc.programAdimHedefi(a).hedef, 8000, 'program 9.500 yerine 8.000');
  assert.equal(calc.ortalamaAdimHedefi(a).hedef, 8000);
  assert.equal(calc.adimHedefi(a).hedef, 8000);
  store.guncelle((s) => { s.profil.yas = 59; });
  assert.equal(calc.adimHedefi(a).hedef, 9500, '60 yaş altında program basamağı');
  assert.equal(calc.ortalamaAdimHedefi(a).hedef, 8000, 'ortalama 7.500 + 500');
});
