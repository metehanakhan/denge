// Türkiye turu, gezi yerleri: çizimleri il il yükler. Çizim dosyaları büyük olduğundan yalnız gezilen ilin dosyası iner (sonra internetsiz de
// açılır). js/turkiyeCizim.js açılışta fırçalarını buraya verir; yüklenen çizimler GEZI_CIZIM'e yazılır, sahne() oradan okur.
import { gezifirca } from './turkiyeGeziArac.js';
import { GEZI_IL } from './turkiyeGeziYer.js';
export const GEZI_CIZIM = {};
let F = null;
export const fircaVer = (f) => { F = { ...f, ...gezifirca(f) }; };
/** Bir çizim dosyasını kaydeder (yükleyici ve geliştirme önizlemesi kullanır) */
export const cizimKur = (m) => Object.assign(GEZI_CIZIM, m.yerler(F));
const DOSYA = {
  34: () => import('./turkiyeGezi34.js'), '34b': () => import('./turkiyeGezi34b.js'), '34c': () => import('./turkiyeGezi34c.js'),
  '34d': () => import('./turkiyeGezi34d.js'), '34e': () => import('./turkiyeGezi34e.js'), '34f': () => import('./turkiyeGezi34f.js'),
};
const yuklenen = {};
/** İllerin gezi çizimlerini yükler. Biri inemezse (internet yok) öbürleri yine gelir; döner: hepsi yüklendi mi */
export async function geziYukle(plakalar) {
  const l = [...new Set([...plakalar].flatMap((p) => GEZI_IL[p]?.dosya || []))];
  const s = await Promise.all(l.map((d) => (yuklenen[d] ??= DOSYA[d]().then((m) => { cizimKur(m); return true; }).catch(() => { delete yuklenen[d]; return false; }))));
  return s.every(Boolean);
}
