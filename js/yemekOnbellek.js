// Yemek fotoğrafları için kalıcı önbellek (1.16.3). sw.js img/yemek/ isteklerini bu önbellekten verir; sürüm
// güncellenince silinmez (önceden denge-vX önbelleğindeydi ve her güncellemede yeniden inerdi). Mebra ilk açıldığında
// tarif kartlarının küçük fotoğrafları (img/yemek/k/, ~300 dosya, ~6 MB) boşta, dörder dörder indirilir; böylece
// internetsiz sohbette de fotoğraflar gri kalmaz. Veri tasarrufu açıksa ya da bağlantı yavaşsa indirilmez.
export const YEMEK_ONBELLEK = 'kiloa-yemek-1';

export function indirilsinMi(nav = globalThis.navigator) {
  const b = nav?.connection;
  if (!b) return true;
  if (b.saveData) return false;
  return !/(^|-)2g$|^3g$/.test(String(b.effectiveType || ''));
}

let calisiyor = false;
// liste: göreli yollar ('img/yemek/k/kisir.webp'). Zaten önbellekte olanlar atlanır. Dönüş: indirilen sayısı.
export async function onbellegeAl(liste, { esZaman = 4, bekle = (fn) => (globalThis.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200)) } = {}) {
  if (calisiyor || !globalThis.caches || !indirilsinMi()) return 0;
  calisiyor = true;
  let n = 0;
  try {
    const c = await caches.open(YEMEK_ONBELLEK);
    const eksik = [];
    for (const yol of [...new Set(liste)]) if (!(await c.match(yol))) eksik.push(yol);
    for (let i = 0; i < eksik.length; i += esZaman) {
      await new Promise((r) => bekle(r));
      if (!indirilsinMi()) break;
      const sonuc = await Promise.allSettled(eksik.slice(i, i + esZaman).map((yol) => c.add(yol)));
      n += sonuc.filter((x) => x.status === 'fulfilled').length;
    }
  } catch { /* önbellek kapalı ya da dolu: fotoğraflar ilk görüntülemede iner */ }
  calisiyor = false;
  return n;
}
