// 118/hareket: topun hareket havuzu, ağırlıklı rastgele seçim, saat/gün → ruh hâli, uygulama olayları, dokunuş ve
// sürükleyip bırakınca köşeye yaylı dönüş. Saf işlevler js/mebraHareket.js'te; mebraTop.js DOM taklidiyle denenir.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.innerHeight = 915;
globalThis.innerWidth = 412;
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.getComputedStyle = () => ({ display: 'block' });

// En küçük DOM taklidi: her öğe animate çağrılarını sayar
const sayac = { animate: 0 };
function oge() {
  const o = {
    style: { setProperty() {} }, dataset: {}, hidden: false, children: [], textContent: '',
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, v) { (v ?? !this._s.has(c)) ? this._s.add(c) : this._s.delete(c); }, contains(c) { return this._s.has(c); } },
    setAttribute() {}, addEventListener() {}, append(...l) { o.children.push(...l); }, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 56, bottom: 56, width: 56, height: 56 }),
    animate() { sayac.animate++; return { finished: Promise.resolve(), cancel() {} }; },
    getAnimations: () => [],
  };
  let ic = null;
  Object.defineProperty(o, 'firstElementChild', { get: () => (ic ||= oge()) });
  o.querySelector = () => oge();
  o.querySelectorAll = () => [oge(), oge()];
  Object.defineProperty(o, 'innerHTML', { set() {}, get: () => '' });
  return o;
}
globalThis.document = {
  hidden: false, documentElement: { clientWidth: 412 }, body: oge(),
  querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => oge(),
};
let azalt = false;
globalThis.matchMedia = (q) => ({ matches: q.includes('reduced-motion') ? azalt : false });

const H = await import('../js/mebraHareket.js');
const { store, anahtar, gunEkle } = await import('../js/store.js');

test('hareket havuzu: en az 24 hareket (1.17\'deki 12\'nin iki katı), her birinin çizimi var', async () => {
  assert.ok(H.HAREKET_ADLARI.length >= 24, `havuz ${H.HAREKET_ADLARI.length}`);
  const ESKI = ['don', 'zipla', 'takla', 'yuvarlan', 'salla', 'bak', 'sekiz', 'zipzip', 'kucul', 'selam', 'gozKirp', 'gezin'];
  for (const a of ESKI) assert.ok(H.HAREKETLER[a], `eski hareket korunur: ${a}`);
  assert.ok(H.HAREKET_ADLARI.length >= ESKI.length * 2);
  const T = await import('../js/mebraTop.js');
  assert.deepEqual([...T.ANTIKLER].sort(), [...H.HAREKET_ADLARI].sort(), 'havuz ile çizimler birebir');
});

test('seçim: tohumlu rastgelede aynı hareket art arda gelmez; köşe dışında yer değiştiren hareket yok', () => {
  const rnd = H.tohumlu(118);
  for (const baglam of [{}, { zaman: 'gece', ruh: 'uykulu' }, { zaman: 'sabah', ruh: 'neseli' }, { kose: false }]) {
    const a = H.agirliklar(baglam);
    let son = '';
    for (let i = 0; i < 2000; i++) {
      const y = H.hareketSec(a, son, rnd);
      assert.notEqual(y, son, `${i}. seçim bir öncekinin aynısı`);
      if (baglam.kose === false) assert.ok(!H.HAREKETLER[y].e.includes('kose'), `${y} köşe dışında seçildi`);
      son = y;
    }
  }
});

test('ağırlık: sürpriz hareketler seyrek, uyuklama yalnız gece; sabah enerjik, gece sakin hareket artar', () => {
  const rnd = H.tohumlu(7);
  const say = (baglam, n = 6000) => { const a = H.agirliklar(baglam), c = {}; let son = ''; for (let i = 0; i < n; i++) { son = H.hareketSec(a, son, rnd); c[son] = (c[son] || 0) + 1; } return c; };
  const g = say({ zaman: 'oglen' });
  for (const s of ['hapsir', 'dans', 'isinlan']) assert.ok((g[s] || 0) < (g.zipla || 0) / 3, `${s} seyrek olmalı`);
  assert.ok(!g.uyukla, 'öğlen uyuklama yok');
  const gece = say({ zaman: 'gece', ruh: 'uykulu' });
  assert.ok(gece.uyukla > gece.zipla * 3, 'gece uyuklama zıplamadan çok');
  const sabah = say({ zaman: 'sabah' });
  assert.ok(sabah.zipla > g.zipla, 'sabah daha sık zıplar');
  const merak = say({ ruh: 'merakli' });
  assert.ok(merak.merak > g.merak * 1.8, 'kayıt yokken meraklı bakış artar');
});

test('saat → ifade: sabah enerjik, öğlen normal, akşam, gece uykulu; aralık hep 2–5 sn, sabah daha sık', () => {
  const beklenen = { 0: 'gece', 3: 'gece', 5: 'gece', 6: 'sabah', 10: 'sabah', 11: 'oglen', 17: 'oglen', 18: 'aksam', 22: 'aksam', 23: 'gece' };
  for (const [s, z] of Object.entries(beklenen)) assert.equal(H.zamanDilimi(Number(s)), z, `saat ${s}`);
  for (let s = 0; s < 24; s++) {
    const [a, b] = H.aralik(H.zamanDilimi(s));
    assert.ok(a >= 2000 && b <= 5000 && a < b, `saat ${s}: ${a}–${b}`);
  }
  assert.ok(H.aralik('sabah')[1] < H.aralik('oglen')[1], 'sabah daha sık');
  assert.equal(H.ruhHali(2, { suTamam: true, kayitVar: true }).ruh, 'uykulu', 'gece neşeden önce uykulu');
  assert.equal(H.ruhHali(9, {}).zaman, 'sabah');
});

test('gün → ruh: su hedefi tamam ve kayıt varsa neşeli, günlerdir öğün yoksa meraklı; veri yazılmaz', () => {
  store.sifirla();
  const b = anahtar(), dun = gunEkle(b, -1), once = gunEkle(b, -3);
  const kalem = { ad: 'Yumurta', kcal: 78 };
  const gunVer = (ogle, su = 0) => ({ ogun: { kahvalti: [], ogle, aksam: [], ara: [] }, su, hareket: [], adim: 0 });
  store.guncelle((s) => { s.gunler[once] = gunVer([kalem]); });
  let g = H.gunDurumu(store.get(), b, 2500);
  assert.equal(g.kayitsizGun, 3); assert.equal(g.kayitVar, false);
  assert.equal(H.ruhHali(14, g).ruh, 'merakli');
  store.guncelle((x) => { x.gunler[dun] = gunVer([kalem]); });
  assert.equal(H.ruhHali(14, H.gunDurumu(store.get(), b, 2500)).ruh, 'normal', 'dün yazıldıysa merak yok');
  store.guncelle((x) => { x.gunler[b] = gunVer([kalem], 2500); });
  g = H.gunDurumu(store.get(), b, 2500);
  assert.ok(g.suTamam && g.kayitVar && g.kayitsizGun === 0);
  assert.equal(H.ruhHali(14, g).ruh, 'neseli');
  assert.equal(H.ruhHali(14, H.gunDurumu(store.get(), b, 3000)).ruh, 'normal', 'su hedefi tamam değilse neşeli değil');
  const once2 = JSON.stringify(store.get());
  H.gunDurumu(store.get(), b, 2500); H.anlik(store.get(), b, 2500);
  assert.equal(JSON.stringify(store.get()), once2, 'veri yalnız okunur');
});
