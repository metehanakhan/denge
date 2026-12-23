// Türkiye turu, illerin içindeki gezi yerleri: ne zaman açılır (ekran yok; tests/turkiyeGezi.test.mjs). Mesafe ve adım hesabı değişmez:
// ile varınca, yürümeye devam ettikçe o ilin yerleri sırayla açılır. Aralık en çok 2 km; hepsi bir sonraki ile varmadan sığar (yolun %90'ı).
//
// Kayıt (s.turkiye içinde, eskilerin yanında): gezi: { [yer]: 'YYYY-MM-DD' }, bekleyenGezi: [yer]. damga ve bekleyen yalnız illerindir.
import { yolBul, sayac, bulunma } from './turkiyeRota.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
const ARALIK = 2, PAY = 0.9, EN_COK_BEKLEYEN = 3, E = 1e-6;

/** Varılan illerin yerleri: [{ id, il, km }]; km = bütün adımların sayacında açıldığı nokta */
export function geziYerleri(s, sy = sayac(s)) {
  const T = s.turkiye, l = [], ilk = new Set();
  if (!T?.yollar?.length) return l;
  const ekle = (k, km, aralik) => { ilk.add(String(k)); GEZI_IL[k].yerler.forEach((id, i) => l.push({ id, il: +k, km: km + aralik * (i + 1) })); };
  T.yollar.forEach((y, n) => {
    const son = T.yollar[n + 1]?.km ?? sy.km, dl = yolBul(y.id).duraklar;
    dl.forEach((d, i) => {
      if (y.km + d.km > son + E || !GEZI_IL[d.k] || ilk.has(String(d.k))) return;
      ekle(d.k, y.km + d.km, dl[i + 1] ? Math.min(ARALIK, (PAY * (dl[i + 1].km - d.km)) / GEZI_IL[d.k].yerler.length) : ARALIK);
    });
  });
  // Damgası var ama sayaç geri düşmüş (adım silinmiş) iller: son yolun başından sayılır
  for (const k of Object.keys(T.damga || {})) if (GEZI_IL[k] && !ilk.has(k)) ekle(k, T.yollar.at(-1).km, ARALIK);
  return l;
}
const acilacak = (s, sy) => geziYerleri(s, sy).filter((y) => y.km <= sy.km + E && !s.turkiye.gezi?.[y.id]);
export const geziDegisti = (s) => !!s.turkiye?.yollar?.length && (!!s.turkiye.bekleyenGezi?.length || acilacak(s, sayac(s)).length > 0);
/** Açılan yerleri yazar (store.sessiz içinde). Çok yer birden açıldıysa yalnız son üçü gösterilir, öbürleri sessizce damgalanır. */
export function geziIsle(s, bugun) {
  const T = s.turkiye;
  if (!T?.yollar?.length) return [];
  const sy = sayac(s), yeni = acilacak(s, sy);
  if (!yeni.length) return [];
  T.gezi ??= {};
  for (const y of yeni) T.gezi[y.id] = sy.gunler.find((g) => g.km + E >= y.km)?.t || bugun;
  T.bekleyenGezi = [...(T.bekleyenGezi || []), ...yeni.map((y) => y.id)].slice(-EN_COK_BEKLEYEN);
  return yeni.map((y) => y.id);
}
/** Bir ilin durumu: { ana, toplam, acik, yerler: [{ id, tarih, kalan }], sonraki }; sayılara ilin ana yeri de girer */
export function sehirDurumu(s, il) {
  const g = GEZI_IL[il], T = s.turkiye || {};
  if (!g) return null;
  const sy = sayac(s), km = Object.fromEntries(geziYerleri(s, sy).map((y) => [y.id, y.km]));
  const yerler = g.yerler.map((id) => ({ id, tarih: T.gezi?.[id] || '', kalan: T.gezi?.[id] || km[id] == null ? 0 : Math.max(0.1, km[id] - sy.km) }));
  const acik = yerler.filter((y) => y.tarih).length + (T.damga?.[il] ? 1 : 0);
  return { ana: g.ana, toplam: yerler.length + 1, acik, yerler, sonraki: yerler.find((y) => !y.tarih) || null };
}
// "Ayasofya'dasın", "Topkapı Sarayı'ndasın": iyelik ekli tamlamada araya n girer (Cami bir ek değildir)
export const yerdesin = (ad) => { const b = /\s/.test(ad) && /[ıiuü]$/.test(ad) && !/ (Cami|Peri|Su|Köprülü)$/.test(ad) ? bulunma(ad).replace(/'d/, "'nd") : bulunma(ad); return b + (b.endsWith('a') ? 'sın' : 'sin'); };
export const gezilenYer = (s) => Object.keys(s.turkiye?.gezi || {}).filter((k) => GEZI_YER[k]).length;
