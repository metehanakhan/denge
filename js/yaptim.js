// "Yaptım" fotoğrafı (KOC_PAKETI §5.1, §5.2): kullanıcı yaptığı yemeğin fotoğrafını ekler; fotoğraf yalnız bu cihazda,
// IndexedDB'de kalır (büyük veri localStorage'a girmez). Fotoğrafı olmayan yemeklerde (EKSIK.md) tabak çiziminin yerini alır.
// Anahtar: yemek kaydı 'y:<foods id>', hafif tarif 't:<tarif id>'. Ortadan kare kırpılır: kapak 1200 px, küçük 400 px (JPEG).
import { ikon, bildir, onayla } from './ui.js';
import { bolmeli } from './bolme.js';

const DB_AD = bolmeli('kiloa-yaptim');
let dbVaat = null;
function db() {
  if (!dbVaat) {
    dbVaat = new Promise((coz, red) => {
      const r = indexedDB.open(DB_AD, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'id' });
      r.onsuccess = () => coz(r.result);
      r.onerror = () => red(r.error);
    });
  }
  return dbVaat;
}
async function islem(kip, fn) {
  const d = await db();
  return new Promise((coz, red) => {
    const tx = d.transaction('foto', kip);
    const istek = fn(tx.objectStore('foto'));
    tx.oncomplete = () => coz(istek?.result);
    tx.onerror = () => red(tx.error);
  });
}

export async function yaptimOku(id) {
  try { return (await islem('readonly', (s) => s.get(id))) || null; } catch { return null; }
}
export async function yaptimAnahtarlari() {
  try { return (await islem('readonly', (s) => s.getAllKeys())) || []; } catch { return []; }
}
export const yaptimSil = (id) => islem('readwrite', (s) => s.delete(id));

// ---------- Yedek ve sıfırlama (Sıra 16) ----------
// İlerleme fotoğraflarıyla (foto.js) aynı yöntem: "Fotoğrafları yedeğe dahil et" seçilirse yedek dosyasına data: URL
// olarak girer (alan: yaptim), geri yüklemede aynı kimlikle IndexedDB'ye yazılır. localStorage'a fotoğraf yazılmaz.
// "Tüm verileri sil" bu depoyu da boşaltır.
export async function yaptimYedekBoyutu() {
  try {
    const l = (await islem('readonly', (s) => s.getAll())) || [];
    return { adet: l.length, bayt: l.reduce((a, x) => a + (x.kapak?.size || 0) + (x.kucuk?.size || 0), 0) };
  } catch { return { adet: 0, bayt: 0 }; }
}
export async function yaptimYedekIcin() {
  const { blobDataUrl } = await import('./foto.js');
  const l = (await islem('readonly', (s) => s.getAll())) || [];
  const out = [];
  for (const v of l) {
    if (v?.kapak && v?.kucuk) out.push({ id: v.id, zaman: v.zaman, kapak: await blobDataUrl(v.kapak), kucuk: await blobDataUrl(v.kucuk) });
  }
  return out;
}
export async function yaptimYedektenYukle(liste = []) {
  const { dataUrlBlob } = await import('./foto.js');
  let n = 0;
  for (const f of Array.isArray(liste) ? liste : []) {
    if (typeof f?.id !== 'string' || !/^data:image\//.test(f.kapak || '') || !/^data:image\//.test(f.kucuk || '')) continue;
    await islem('readwrite', (s) => s.put({ id: f.id, kapak: dataUrlBlob(f.kapak), kucuk: dataUrlBlob(f.kucuk), zaman: Number(f.zaman) || Date.now() }));
    n++;
  }
  return n;
}
export const yaptimTumunuSil = () => islem('readwrite', (s) => s.clear());

async function kare(dosya, boyut, kalite) {
  const bmp = await createImageBitmap(dosya, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(dosya));
  const k = Math.min(bmp.width, bmp.height);
  const c = document.createElement('canvas');
  c.width = c.height = boyut;
  c.getContext('2d').drawImage(bmp, (bmp.width - k) / 2, (bmp.height - k) / 2, k, k, 0, 0, boyut, boyut);
  bmp.close?.();
  return new Promise((coz, red) => c.toBlob((b) => (b ? coz(b) : red(new Error('kodlanamadı'))), 'image/jpeg', kalite));
}
export async function yaptimKaydet(id, dosya) {
  const [kapak, kucuk] = await Promise.all([kare(dosya, 1200, 0.82), kare(dosya, 400, 0.78)]);
  await islem('readwrite', (s) => s.put({ id, kapak, kucuk, zaman: Date.now() }));
}

// Sayfa başındaki fotoğraf alanına (figure.ba-kapak) "Yaptım" düğmesini ve kullanıcının fotoğrafını bağlar.
// Dönen işlev sayfa kapanınca çağrılır (nesne adreslerini bırakır).
export function yaptimBagla(kapak, anahtar) {
  const satir = document.createElement('div');
  satir.className = 'ba-yaptim';
  const girdi = document.createElement('input');
  Object.assign(girdi, { type: 'file', accept: 'image/*', hidden: true });
  girdi.setAttribute('capture', 'environment');
  girdi.setAttribute('aria-hidden', 'true');
  let url = null;
  const ciz = async () => {
    const v = await yaptimOku(anahtar);
    if (url) { URL.revokeObjectURL(url); url = null; }
    kapak.querySelector('img.yaptim')?.remove();
    kapak.classList.toggle('kullanici', !!v);
    if (v) {
      url = URL.createObjectURL(v.kapak);
      kapak.insertAdjacentHTML('afterbegin', `<img class="yaptim" src="${url}" alt="Senin yaptığın yemeğin fotoğrafı">`);
    }
    satir.innerHTML = v
      ? `<span class="ikincil kucuk">Senin fotoğrafın, yalnız bu cihazda</span><span><button class="metin-dugme kucuk" data-y="degistir">Değiştir</button><button class="metin-dugme kucuk" data-y="sil">Kaldır</button></span>`
      : `<button class="metin-dugme kucuk" data-y="ekle">${ikon('kamera', 'k')} Yaptım: fotoğrafını ekle</button>`;
  };
  satir.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-y]');
    if (!b) return;
    if (b.dataset.y === 'sil') {
      if (await onayla('Senin fotoğrafın kaldırılsın mı?', { evet: 'Kaldır' })) { await yaptimSil(anahtar); ciz(); }
      return;
    }
    girdi.click();
  });
  girdi.addEventListener('change', async () => {
    const f = girdi.files?.[0];
    girdi.value = '';
    if (!f) return;
    const once = await yaptimOku(anahtar);
    try { await yaptimKaydet(anahtar, f); } catch { bildir('Fotoğraf kaydedilemedi'); return; }
    await ciz();
    // Koç bir kez söyler (o yemeğe ilk fotoğrafta)
    if (!once) bildir('Ellerine sağlık! Fotoğrafın yalnız bu cihazda kalır.');
  });
  kapak.after(satir);
  satir.after(girdi);
  ciz();
  return () => { if (url) URL.revokeObjectURL(url); };
}

// Tarif ızgarasında kullanıcının fotoğrafı stok fotoğrafın (ya da tabak çiziminin) yerine geçer.
export async function yaptimKartlari(kok, onEk = 't:') {
  const anahtar = new Set(await yaptimAnahtarlari());
  if (!anahtar.size) return () => {};
  const urller = [];
  for (const kart of kok.querySelectorAll('[data-tarif]')) {
    const id = onEk + kart.dataset.tarif;
    if (!anahtar.has(id)) continue;
    const v = await yaptimOku(id);
    if (!v) continue;
    const u = URL.createObjectURL(v.kucuk);
    urller.push(u);
    const foto = kart.querySelector('.tk-foto');
    foto.classList.remove('bos');
    foto.querySelector('img, svg')?.remove();
    foto.querySelector('.ba-temsili')?.remove();
    foto.insertAdjacentHTML('afterbegin', `<img src="${u}" alt="Senin fotoğrafın" width="400" height="400">`);
  }
  return () => urller.forEach((u) => URL.revokeObjectURL(u));
}
