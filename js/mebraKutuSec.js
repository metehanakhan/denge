// Hangi cevapta hangi etkileşimli kutu çıkar (22 Aralık; çizim: js/mebraKutu.js, belge: docs/tasarim/MEBRA.md §23). DOM yok.
// Cevabın kendi kartı varsa ona dokunulmaz; acil, kriz, yeme sinyali ve sağlık cevabına kutu eklenmez.
import { FOODS, kayitBul } from './foods.js';
import { store, anahtar, gunEkle, gunOku } from './store.js';
import { kayitModu } from './calc.js';
import { sadelestirZ } from './mebraZeka.js';
import { kaynakBilgisi } from './mebraMutfak.js';

const YASAK = new Set(['kriz', 'yemeSinyali', 'hipoglisemi', 'acilBelirti', 'acilSoru', 'saglik', 'saglikBilgi']);
const porKcal = (b) => (b.k * (b.por?.[0]?.[1] || 100)) / 100;
/** Aynı türde, porsiyonu en az beşte bir daha az kalorili en çok üç ürün. Kalori yargısı istenmeyen durumda (gebelik) boş döner. */
export function hafifBenzer(b, adet = 3) {
  if (kayitModu(store.get().profil)) return []; const k0 = porKcal(b); if (!(k0 > 40)) return [];
  const pg = b.por?.[0]?.[1] || 100; const ayni = b.gt ? (x) => x.gt === b.gt : (x) => !x.marka && x.kat === b.kat && x.ad.split(' ').at(0) === b.ad.split(' ').at(0);
  const l = FOODS.filter((x) => x.id !== b.id && ayni(x) && x.k > 5 && !x.th && porKcal(x) <= k0 * 0.8 && (x.por?.[0]?.[1] || 100) >= pg * 0.4 && x.k <= b.k * 1.02);
  const marka = new Set(), sec = []; for (const x of l.sort((p, q) => q.k * 0 + porKcal(p) - porKcal(q))) { const m = x.marka || x.id; if (marka.has(m)) continue; marka.add(m); sec.push(x.id); if (sec.length === adet) break; } return sec;
}
/** Besin kutusunun verisi. ada: öne çıkacak değer (p, c, f, sk, l, s); g: miktar. */
export function besinKutusu(b, { g = null, ada = null } = {}) {
  const k = kaynakBilgisi(b); const m = k.metin.replace(/^Kaynak: /, '').replace(/\..*$/, '').replace(/^Türkiye'de satılan (\d+) ürünün etiketinden$/, '$1 ürünün etiketi'); return { tip: 'besin', id: b.id, g: Math.round(g || b.por?.[0]?.[1] || 100), ...(ada && ada !== 'k' ? { ada } : {}), ...(k.tahmini ? { tahmini: true } : { kaynak: m.length > 46 ? '' : m.replace(/^./, (h) => h.toLocaleUpperCase('tr')) }), hafif: hafifBenzer(b) };
}
const ADIM = /(^| )adim/, SU = /(^| )(su|suyu|suyum)( |$)/, PROTEIN = /protein/;
/** Hazır cevaba uygun kutuyu takar; yoksa cevabı olduğu gibi döner. */
export function kutuTak(sonuc, metin, s) {
  if (!sonuc || YASAK.has(sonuc.niyet) || sonuc.acil || sonuc.w?.acil || sonuc.gorusme || sonuc.rutin || sonuc.akis) return sonuc; const n = sadelestirZ(metin); const w = sonuc.w;
  if (w?.tip === 'ozet' && w.baslik === 'Haftanın özeti') return { ...sonuc, w: { ...w, hafta: true, ne: 'k' } }; // satırlar durur, üstüne yedi sütun gelir
  if (w?.tip === 'karsilastir') { const bul = (z) => z.id || FOODS.find((f) => f.ad === z.ad)?.id || FOODS.find((f) => f.ad.replace(/\s*\(.*?\)/g, '') === z.ad)?.id || null; return { ...sonuc, w: { ...w, a: { ...w.a, id: bul(w.a) }, b: { ...w.b, id: bul(w.b) } } }; }
  if (w) return sonuc;
  // Eski yolun küçük bilgi kartı ("Öğün ekle" düğmeli) yeni kutuya döner
  const id = sonuc.baglam?.besin; const bk = (sonuc.kartlar || []).some((k) => k.tip === 'bilgi');
  if (id && bk && ['kacKalori', 'urun'].includes(sonuc.niyet)) { const b = (s.ozel || []).find((x) => x.id === id) || kayitBul(id); if (b) return { ...sonuc, kartlar: [], eylemler: [], w: besinKutusu(b) }; }
  if (sonuc.niyet === 'sorgu' && ADIM.test(n)) return { ...sonuc, w: { tip: 'hafta', ne: 'adim', ...(/bugun/.test(n) ? { gun: 6 } : {}) } };
  if (sonuc.niyet === 'sorgu' && SU.test(n) && /(hafta|son|ortalama)/.test(n)) return { ...sonuc, w: { tip: 'hafta', ne: 'su' } };
  if (s.profil?.saglik?.bobrek && PROTEIN.test(n)) return sonuc;
  if (sonuc.niyet === 'protein') return { ...sonuc, w: { tip: 'hafta', ne: 'p', gun: 6 } };
  if (sonuc.niyet === 'eksikler') return { ...sonuc, w: { tip: 'hafta', ne: /protein/.test(sonuc.metin) && !s.profil?.saglik?.bobrek ? 'p' : 'k' } };
  if (sonuc.niyet === 'ogunDurum') { const t = /(^| )dun( |$)/.test(n) ? gunEkle(anahtar(), -1) : /(bugun|ne yedim)/.test(n) ? anahtar() : null; if (t && Object.values(gunOku(t)?.ogun || {}).some((l) => l?.length)) return { ...sonuc, w: { tip: 'gunOgun', t } }; }
  return sonuc;
}
