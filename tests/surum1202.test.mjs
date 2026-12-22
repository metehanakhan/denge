// 1.20.2 küçük işleri: katkı adları Türkçe, grafik dönemi hatırlanır, öneri süzgeci ad belleğiyle aynı sonucu verir.
// Çalıştır: node --test tests/surum1202.test.mjs
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.history = { state: null, replaceState() {}, pushState() {} };
const oge = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => oge() : undefined), set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/ilerleme?sekme=kilo', search: '', href: 'http://yerel/#/ilerleme?sekme=kilo' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: oge(), createElement: () => oge(), documentElement: oge() };

const KOK = join(import.meta.dirname, '..');
const { store } = await import('../js/store.js');
const ilerleme = await import('../js/views/ilerleme.js');
const { sekmeYaz } = await import('../js/ilerlemeSekme.js');
const { ogunUygun } = await import('../js/oneri.js');
const { profilKodu } = await import('../tools/profiller.mjs');
const { KATKI } = await import('../js/katkiSozlugu.js');

async function profil(ad) {
  const kod = profilKodu(ad).replaceAll("'/js/", `'${pathToFileURL(join(KOK, 'js')).href}/`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}

test('katkı sözlüğü: hiçbir ad İngilizce kaynaktan kalmadı, ad açıklamanın başında', () => {
  const s = JSON.parse(readFileSync(join(KOK, 'tools', 'veri', 'katki-sozlugu.json'), 'utf8')).katkilar;
  assert.deepEqual(Object.entries(s).filter(([, v]) => v.adKaynak === 'off-en').map(([k]) => k), []);
  for (const [k, v] of Object.entries(KATKI)) {
    assert.ok(v.aciklama.startsWith(`${v.ad}, `), `${k}: ${v.aciklama}`);
    assert.doesNotMatch(v.ad, /\b(acid|sodium|potassium|calcium|phosphate|starch|esters? of|cellulose|syrup)\b/i, k);
  }
});

test('Ö-10: kilo ve ölçü grafiğinin dönemi seçilince profile yazılır ve çizimde okunur; bozuk değer varsayılana döner', async () => {
  await profil('demo');
  sekmeYaz('kilo');
  const kok = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
  const secili = () => /data-g-donem="([^"]+)"[^>]*aria-(?:pressed|checked|selected)="true"/.exec(kok.innerHTML)?.[1]
    ?? /aria-(?:pressed|checked|selected)="true"[^>]*data-g-donem="([^"]+)"/.exec(kok.innerHTML)?.[1];
  ilerleme.render(kok);
  assert.equal(secili(), '3A', 'varsayılan 3 ay');
  const bas = { dataset: { gDonem: '1A' } };
  kok.onclick({ target: { closest: (q) => (q === '[data-g-donem]' ? bas : null) } });
  assert.equal(store.get().profil.grafikDonem.kilo, '1A');
  assert.equal(secili(), '1A');
  await new Promise((r) => { setTimeout(r, 220); }); // store 150 ms gecikmeyle yazar
  assert.match(depo[Object.keys(depo).find((k) => depo[k].includes('grafikDonem'))], /"grafikDonem":\{"kilo":"1A"\}/, 'cihaza yazıldı');
  store.sessiz((s) => { s.profil.grafikDonem = { kilo: 'constructor' }; });
  ilerleme.render(kok);
  assert.equal(secili(), '3A');
});

test('öneri süzgeci: ad belleği eski addan kalan sonucu vermez', () => {
  const b = { ad: 'Dana sucuk', kat: 'Et, Tavuk & Balık' };
  assert.equal(ogunUygun(b, 'kahvalti'), true);
  assert.equal(ogunUygun(b, 'aksam'), false);
  b.ad = 'Izgara köfte';
  assert.equal(ogunUygun(b, 'kahvalti'), false);
  assert.equal(ogunUygun(b, 'aksam'), true);
});
