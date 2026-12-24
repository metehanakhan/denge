// İlerleme fotoğrafları: yalnızca bu cihazdaki IndexedDB'de durur, hiçbir zaman ağa gönderilmez.
// Açılış hızı için: veritabanına yalnızca fotoğraf ekranları açılınca dokunulur; liste için küçük
// önizlemeler (≈240 px) ayrı tutulur, büyük görüntü yalnızca gösterilirken okunur.
import { anahtar, gunFarki } from './store.js';
import { bolmeli } from './bolme.js';

export const ACILAR = [
  { id: 'on', ad: 'Ön' },
  { id: 'yan', ad: 'Yan' },
  { id: 'arka', ad: 'Arka' },
];
export const FOTO = { enUzun: 1280, kalite: 0.8, kucuk: 240, kucukKalite: 0.7, aralikGun: 14 };

// ---------- Saf yardımcılar (test edilir) ----------
export function olcekle(w, h, enUzun = FOTO.enUzun) {
  const o = Math.min(1, enUzun / Math.max(w, h));
  return { w: Math.round(w * o), h: Math.round(h * o) };
}
// Son set üzerinden 14 gün geçtiyse (ya da hiç yoksa) ölçü gününde fotoğraf öner.
export function fotoZamani(meta, bugun = anahtar()) {
  if (!meta.length) return true;
  const son = meta.map((x) => x.t).sort().pop();
  return gunFarki(son, bugun) >= FOTO.aralikGun;
}
// Tarih → açı → kayıt (aynı gün aynı açıda son çekilen geçerli)
export function setler(meta) {
  const g = {};
  for (const m of [...meta].sort((a, b) => a.zaman - b.zaman)) (g[m.t] ??= {})[m.aci] = m;
  return Object.entries(g).sort(([a], [b]) => a.localeCompare(b)).map(([t, acilar]) => ({ t, acilar }));
}
export const boyutYaz = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

// ---------- IndexedDB ----------
const DB_AD = bolmeli('denge-foto');
let dbSoz = null;
function db() {
  if (dbSoz) return dbSoz;
  dbSoz = new Promise((coz, red) => {
    const r = indexedDB.open(DB_AD, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('meta', { keyPath: 'id' });
      d.createObjectStore('veri', { keyPath: 'id' });
    };
    r.onsuccess = () => coz(r.result);
    r.onerror = () => red(r.error);
  });
  return dbSoz;
}
async function islem(depolar, mod, fn) {
  const d = await db();
  return new Promise((coz, red) => {
    const tx = d.transaction(depolar, mod);
    let sonuc;
    Promise.resolve(fn(tx)).then((x) => { sonuc = x; });
    tx.oncomplete = () => coz(sonuc);
    tx.onerror = () => red(tx.error);
    tx.onabort = () => red(tx.error);
  });
}
const istek = (r) => new Promise((coz, red) => { r.onsuccess = () => coz(r.result); r.onerror = () => red(r.error); });

export async function metaListe() {
  return islem(['meta'], 'readonly', (tx) => istek(tx.objectStore('meta').getAll())).then((l) => l || []);
}
export async function fotoKaydet({ t = anahtar(), aci, buyuk, kucuk, w, h }) {
  const id = `${t}-${aci}-${Date.now().toString(36)}`;
  const meta = { id, t, aci, w, h, boyut: buyuk.size + kucuk.size, zaman: Date.now() };
  await islem(['meta', 'veri'], 'readwrite', (tx) => {
    tx.objectStore('meta').put(meta);
    tx.objectStore('veri').put({ id, buyuk, kucuk });
  });
  return meta;
}
export async function fotoOku(id, ne = 'buyuk') {
  const v = await islem(['veri'], 'readonly', (tx) => istek(tx.objectStore('veri').get(id)));
  return v?.[ne] || null;
}
export async function fotoSil(id) {
  await islem(['meta', 'veri'], 'readwrite', (tx) => { tx.objectStore('meta').delete(id); tx.objectStore('veri').delete(id); });
}
export async function tumunuSil() {
  await islem(['meta', 'veri'], 'readwrite', (tx) => { tx.objectStore('meta').clear(); tx.objectStore('veri').clear(); });
}

// Görüntüden (video karesi, dosya) büyük + küçük JPEG üret.
export async function isle(kaynak, kaynakW, kaynakH, ayna = false) {
  const yap = (enUzun, kalite) => {
    const { w, h } = olcekle(kaynakW, kaynakH, enUzun);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    if (ayna) { x.translate(w, 0); x.scale(-1, 1); }
    x.drawImage(kaynak, 0, 0, w, h);
    return new Promise((coz) => c.toBlob((b) => coz({ blob: b, w, h }), 'image/jpeg', kalite));
  };
  const buyuk = await yap(FOTO.enUzun, FOTO.kalite);
  const kucuk = await yap(FOTO.kucuk, FOTO.kucukKalite);
  return { buyuk: buyuk.blob, kucuk: kucuk.blob, w: buyuk.w, h: buyuk.h };
}

// ---------- Yedek ----------
// Blob → data: URL (Sıra 16: FileReader yerine arrayBuffer; aynı çıktı, Node testlerinde de çalışır). Yaptım fotoğrafları da kullanır.
export async function blobDataUrl(b) {
  const d = new Uint8Array(await b.arrayBuffer());
  let s = '';
  for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode.apply(null, d.subarray(i, i + 0x8000));
  return `data:${b.type || 'application/octet-stream'};base64,${btoa(s)}`;
}
// data: URL → Blob (elle çözülür; bu modül hiçbir ağ API'si kullanmaz)
export function dataUrlBlob(u) {
  const [bas, b64] = u.split(',');
  const tur = /data:([^;]+)/.exec(bas)?.[1] || 'image/jpeg';
  const ikili = atob(b64);
  const d = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) d[i] = ikili.charCodeAt(i);
  return new Blob([d], { type: tur });
}

export async function yedekBoyutu() {
  const l = await metaListe();
  return { adet: l.length, bayt: l.reduce((a, x) => a + (x.boyut || 0), 0) };
}
export async function yedekIcin() {
  const l = await metaListe();
  const out = [];
  for (const m of l) {
    const v = await islem(['veri'], 'readonly', (tx) => istek(tx.objectStore('veri').get(m.id)));
    if (v) out.push({ ...m, buyuk: await blobDataUrl(v.buyuk), kucuk: await blobDataUrl(v.kucuk) });
  }
  return out;
}
export async function yedektenYukle(liste = []) {
  let n = 0;
  for (const f of liste) {
    if (!f?.buyuk || !f?.kucuk || !/^data:image\//.test(f.buyuk)) continue;
    const buyuk = dataUrlBlob(f.buyuk), kucuk = dataUrlBlob(f.kucuk);
    await islem(['meta', 'veri'], 'readwrite', (tx) => {
      tx.objectStore('meta').put({ id: f.id, t: f.t, aci: f.aci, w: f.w, h: f.h, boyut: f.boyut, zaman: f.zaman });
      tx.objectStore('veri').put({ id: f.id, buyuk, kucuk });
    });
    n++;
  }
  return n;
}
