// Sıra 16: "Yaptım" fotoğrafları (IndexedDB kiloa-yaptim) yedeğe ve "Tüm verileri sil"e dahil. Döngü: yedek → sıfırla →
// geri yükle; fotoğraflar localStorage'a hiç yazılmaz. Bellek içi küçük bir IndexedDB taklidiyle (bağımlılık yok).
// Profil yalnız tools/profiller.mjs'ten (yapay veri). Çalıştır: node --test tests/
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
globalThis.location = { hash: '#/daha', search: '', href: 'http://yerel/#/daha' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

// ---------- Bellek içi IndexedDB taklidi (yalnız uygulamanın kullandığı kadar) ----------
const VT = new Map(); // ad → Map(depo adı → { keyPath, kayit: Map })
function istekYap(fn) {
  const r = { result: undefined, error: null, onsuccess: null, onerror: null };
  queueMicrotask(() => { try { r.result = fn(); r.onsuccess?.({ target: r }); } catch (e) { r.error = e; r.onerror?.({ target: r }); } });
  return r;
}
function vtNesnesi(depolar) {
  return {
    objectStoreNames: { contains: (a) => depolar.has(a) },
    createObjectStore(ad, { keyPath } = {}) { depolar.set(ad, { keyPath, kayit: new Map() }); return {}; },
    transaction(adlar, kip) {
      const tx = { oncomplete: null, onerror: null, onabort: null, error: null };
      tx.objectStore = (ad) => {
        const d = depolar.get(ad);
        if (!d) throw new Error('depo yok: ' + ad);
        return {
          get: (k) => istekYap(() => d.kayit.get(k)),
          getAll: () => istekYap(() => [...d.kayit.values()]),
          getAllKeys: () => istekYap(() => [...d.kayit.keys()]),
          put: (v, k) => istekYap(() => { if (kip !== 'readwrite') throw new Error('salt okunur'); const a = d.keyPath ? v[d.keyPath] : k; d.kayit.set(a, v); return a; }),
          delete: (k) => istekYap(() => { d.kayit.delete(k); }),
          clear: () => istekYap(() => { d.kayit.clear(); }),
        };
      };
      setTimeout(() => tx.oncomplete?.(), 0);
      return tx;
    },
  };
}
globalThis.indexedDB = {
  open(ad) {
    const r = { result: null, onupgradeneeded: null, onsuccess: null, onerror: null };
    setTimeout(() => {
      const yeni = !VT.has(ad);
      if (yeni) VT.set(ad, new Map());
      r.result = vtNesnesi(VT.get(ad));
      if (yeni) r.onupgradeneeded?.();
      r.onsuccess?.();
    }, 0);
    return r;
  },
};
const ham = (vt, d) => VT.get(vt)?.get(d)?.kayit;

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store } = await import('../js/store.js');
const sayfalar = await import('../js/sayfalar.js');
const yaptim = await import('../js/yaptim.js');
const foto = await import('../js/foto.js');
const P = await import('../tools/profiller.mjs');
async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const jpeg = (n) => new Blob([new Uint8Array(Array.from({ length: n }, (_, i) => (i * 37 + n) % 256))], { type: 'image/jpeg' });
const baytlar = async (b) => [...new Uint8Array(await b.arrayBuffer())];
const yerelMetin = () => Object.values(depo).join('');

test('blobDataUrl ↔ dataUrlBlob: bayt ve tür korunur', async () => {
  const b = jpeg(70000);
  const u = await foto.blobDataUrl(b);
  assert.match(u, /^data:image\/jpeg;base64,/);
  const geri = foto.dataUrlBlob(u);
  assert.equal(geri.type, 'image/jpeg');
  assert.deepEqual(await baytlar(geri), await baytlar(b));
});

test('Yaptım fotoğrafı: yedek → sıfırla → geri yükle döngüsünde geri gelir; sıfırlamada silinir', async () => {
  await profil('demo');
  await yaptim.yaptimAnahtarlari(); // depo açılır
  const kapak = jpeg(5000), kucuk = jpeg(900);
  ham('kiloa-yaptim', 'foto').set('t:mercimek-corbasi', { id: 't:mercimek-corbasi', kapak, kucuk, zaman: 1765000000000 });
  ham('kiloa-yaptim', 'foto').set('y:menemen', { id: 'y:menemen', kapak: jpeg(4000), kucuk: jpeg(800), zaman: 1765000000001 });
  await foto.fotoKaydet({ t: '2026-12-01', aci: 'on', buyuk: jpeg(3000), kucuk: jpeg(600), w: 300, h: 400 });
  assert.deepEqual(await yaptim.yaptimYedekBoyutu(), { adet: 2, bayt: 5000 + 900 + 4000 + 800 });

  // Fotoğrafsız yedek: yaptim alanı yok
  assert.equal(JSON.parse(await sayfalar.yedekMetni(false)).yaptim, undefined);
  const metin = await sayfalar.yedekMetni(true);
  const obj = JSON.parse(metin);
  assert.equal(obj.yaptim.length, 2);
  assert.equal(obj.fotolar.length, 1);
  assert.ok(obj.yaptim.every((f) => /^data:image\/jpeg;base64,/.test(f.kapak) && /^data:image\/jpeg;base64,/.test(f.kucuk)));
  assert.ok(!yerelMetin().includes('data:image'), 'localStorage\'a fotoğraf yazılmaz');

  // Tüm verileri sil: Yaptım deposu da boşalır
  await sayfalar.tumVerileriSil();
  assert.deepEqual(await yaptim.yaptimAnahtarlari(), []);
  assert.deepEqual(await foto.metaListe(), []);
  assert.equal(store.get().tarti.length, 0, 'veriler de sıfırlandı');

  // Geri yükle: iki Yaptım + bir ilerleme fotoğrafı, aynı kimlik ve aynı baytlar
  assert.equal(await sayfalar.yedektenGeriYukle(metin), 3);
  assert.deepEqual((await yaptim.yaptimAnahtarlari()).sort(), ['t:mercimek-corbasi', 'y:menemen']);
  const v = await yaptim.yaptimOku('t:mercimek-corbasi');
  assert.equal(v.zaman, 1765000000000);
  assert.equal(v.kapak.type, 'image/jpeg');
  assert.deepEqual(await baytlar(v.kapak), await baytlar(kapak));
  assert.deepEqual(await baytlar(v.kucuk), await baytlar(kucuk));
  assert.equal((await foto.metaListe()).length, 1);
  assert.ok(store.get().tarti.length > 0, 'veriler geri geldi');
  assert.ok(!yerelMetin().includes('data:image'), 'geri yüklemeden sonra da localStorage\'da fotoğraf yok');
});

test('Yaptım geri yükleme: bozuk ya da resim olmayan kayıtlar atlanır', async () => {
  await yaptim.yaptimTumunuSil();
  const iyi = await foto.blobDataUrl(jpeg(100));
  const n = await yaptim.yaptimYedektenYukle([
    { id: 'y:iyi', kapak: iyi, kucuk: iyi, zaman: 1 },
    { id: 'y:metin', kapak: 'data:text/html;base64,PGI+', kucuk: iyi },
    { kapak: iyi, kucuk: iyi },
    null,
  ]);
  assert.equal(n, 1);
  assert.deepEqual(await yaptim.yaptimAnahtarlari(), ['y:iyi']);
  assert.equal(await yaptim.yaptimYedektenYukle('yok'), 0);
});
