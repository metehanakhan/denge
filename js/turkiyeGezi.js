// Türkiye turu, gezi yerleri: çizimleri il il yükler. Çizim dosyaları büyük olduğundan yalnız gezilen ilin dosyası iner (sonra internetsiz de
// açılır). js/turkiyeCizim.js açılışta fırçalarını buraya verir; yüklenen çizimler GEZI_CIZIM'e yazılır, sahne() oradan okur.
import { gezifirca } from './turkiyeGeziArac.js';
import { GEZI_IL } from './turkiyeGeziYer.js';
export const GEZI_CIZIM = {};
let F = null;
export const fircaVer = (f) => { F = { ...f, ...gezifirca(f) }; };
/** Bir çizim dosyasını kaydeder (yükleyici ve geliştirme önizlemesi kullanır) */
export const cizimKur = (m) => Object.assign(GEZI_CIZIM, m.yerler(F));
/** Yerin çizimi bu telefonda yok mu (internetsizken henüz inmemiş il): sahne yalnız gök ve tepeleri çizer, ekran bunu söyler */
export const cizimYok = (d) => !!d?.gezi && !GEZI_CIZIM[d.gezi];
export const YOK_YAZI = 'Resmi internete bağlanınca gelecek';
const DOSYA = {
  1: () => import('./turkiyeGezi1.js'), 2: () => import('./turkiyeGezi2.js'), 3: () => import('./turkiyeGezi3.js'),
  4: () => import('./turkiyeGezi4.js'), 5: () => import('./turkiyeGezi5.js'), 6: () => import('./turkiyeGezi6.js'),
  '6b': () => import('./turkiyeGezi6b.js'), 7: () => import('./turkiyeGezi7.js'), '7b': () => import('./turkiyeGezi7b.js'),
  8: () => import('./turkiyeGezi8.js'), 9: () => import('./turkiyeGezi9.js'), 10: () => import('./turkiyeGezi10.js'),
  11: () => import('./turkiyeGezi11.js'), 12: () => import('./turkiyeGezi12.js'), 13: () => import('./turkiyeGezi13.js'),
  14: () => import('./turkiyeGezi14.js'), 15: () => import('./turkiyeGezi15.js'), 16: () => import('./turkiyeGezi16.js'),
  17: () => import('./turkiyeGezi17.js'), '17b': () => import('./turkiyeGezi17b.js'), 18: () => import('./turkiyeGezi18.js'),
  19: () => import('./turkiyeGezi19.js'), 20: () => import('./turkiyeGezi20.js'), '20b': () => import('./turkiyeGezi20b.js'),
  21: () => import('./turkiyeGezi21.js'), 22: () => import('./turkiyeGezi22.js'), 23: () => import('./turkiyeGezi23.js'),
  24: () => import('./turkiyeGezi24.js'), 25: () => import('./turkiyeGezi25.js'), 26: () => import('./turkiyeGezi26.js'),
  27: () => import('./turkiyeGezi27.js'), 28: () => import('./turkiyeGezi28.js'), 29: () => import('./turkiyeGezi29.js'),
  30: () => import('./turkiyeGezi30.js'), 31: () => import('./turkiyeGezi31.js'), 32: () => import('./turkiyeGezi32.js'),
  33: () => import('./turkiyeGezi33.js'), 34: () => import('./turkiyeGezi34.js'), '34b': () => import('./turkiyeGezi34b.js'),
  '34c': () => import('./turkiyeGezi34c.js'), '34d': () => import('./turkiyeGezi34d.js'), '34e': () => import('./turkiyeGezi34e.js'),
  '34f': () => import('./turkiyeGezi34f.js'), '34g': () => import('./turkiyeGezi34g.js'), 35: () => import('./turkiyeGezi35.js'),
  '35b': () => import('./turkiyeGezi35b.js'), 36: () => import('./turkiyeGezi36.js'), 37: () => import('./turkiyeGezi37.js'),
  38: () => import('./turkiyeGezi38.js'), 39: () => import('./turkiyeGezi39.js'), 40: () => import('./turkiyeGezi40.js'),
  41: () => import('./turkiyeGezi41.js'), 42: () => import('./turkiyeGezi42.js'), '42b': () => import('./turkiyeGezi42b.js'),
  43: () => import('./turkiyeGezi43.js'), 44: () => import('./turkiyeGezi44.js'), 45: () => import('./turkiyeGezi45.js'),
  46: () => import('./turkiyeGezi46.js'), 47: () => import('./turkiyeGezi47.js'), 48: () => import('./turkiyeGezi48.js'),
  '48b': () => import('./turkiyeGezi48b.js'), 49: () => import('./turkiyeGezi49.js'), 50: () => import('./turkiyeGezi50.js'),
  '50b': () => import('./turkiyeGezi50b.js'), 51: () => import('./turkiyeGezi51.js'), 52: () => import('./turkiyeGezi52.js'),
  53: () => import('./turkiyeGezi53.js'), 54: () => import('./turkiyeGezi54.js'), 55: () => import('./turkiyeGezi55.js'),
  56: () => import('./turkiyeGezi56.js'), 57: () => import('./turkiyeGezi57.js'), 58: () => import('./turkiyeGezi58.js'),
  59: () => import('./turkiyeGezi59.js'), 60: () => import('./turkiyeGezi60.js'), 61: () => import('./turkiyeGezi61.js'),
  62: () => import('./turkiyeGezi62.js'), 63: () => import('./turkiyeGezi63.js'), 64: () => import('./turkiyeGezi64.js'),
  65: () => import('./turkiyeGezi65.js'), 66: () => import('./turkiyeGezi66.js'), 67: () => import('./turkiyeGezi67.js'),
  '67b': () => import('./turkiyeGezi67b.js'), 68: () => import('./turkiyeGezi68.js'), 69: () => import('./turkiyeGezi69.js'),
  70: () => import('./turkiyeGezi70.js'), 71: () => import('./turkiyeGezi71.js'), 72: () => import('./turkiyeGezi72.js'),
  73: () => import('./turkiyeGezi73.js'), 74: () => import('./turkiyeGezi74.js'), 75: () => import('./turkiyeGezi75.js'),
  76: () => import('./turkiyeGezi76.js'), 77: () => import('./turkiyeGezi77.js'), 78: () => import('./turkiyeGezi78.js'),
  79: () => import('./turkiyeGezi79.js'), 80: () => import('./turkiyeGezi80.js'), 81: () => import('./turkiyeGezi81.js'),
};
const yuklenen = {};
/** İllerin gezi çizimlerini yükler. Biri inemezse (internet yok) öbürleri yine gelir; döner: hepsi yüklendi mi */
export async function geziYukle(plakalar) {
  const l = [...new Set([...plakalar].flatMap((p) => GEZI_IL[p]?.dosya || []))];
  const s = await Promise.all(l.map((d) => (yuklenen[d] ??= DOSYA[d]().then((m) => { cizimKur(m); return true; }).catch(() => { delete yuklenen[d]; return false; }))));
  return s.every(Boolean);
}
