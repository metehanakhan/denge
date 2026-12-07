// Beden tabloları — VÜCUT ölçüsü (giysi ölçüsü değil), santimetre.
// Yapı: { id, marka, cins: 'e'|'k', tur: ust|gomlek|dis|pantolon|jean|takim, kaynak, tarih, dogrulandi, not, bedenler: [{ ad, gogus: [alt, üst], ... }] }
// Aralık tek değerse ([92, 92]) tablo nominaldir; motor komşu bedenlerin orta noktasını sınır alır.
// İnç → cm dönüşümü burada, veride yapılır (1 in = 2,54 cm); orijinal inç değerleri `inc` alanında.
// Kaynaklar docs/beden/KAYNAK_TABLOLAR.md; "dogrulandi: false" olanlar ekranda "yaklaşık" etiketiyle gösterilir.
// Markalar tablolarını değiştirir: her tabloda kontrol tarihi var, ürün sayfasındaki tabloya da bakılmalı.
// Sütunlar türe göre seçilir: üst, dış giyim ve takımda göğüs + bel; gömlekte yaka + göğüs; pantolon ve jean'de bel + kalça
// (alt giyimde "bel" sütunu pantolon belidir). Böylece "bir alt bedene kalan" tişörtte kalça, pantolonda göğüs yazmaz.

export const KONTROL_TARIHI = '2026-11-30';
export const KONTROL_TARIHI_7A = '2026-12-07'; // kadın tabloları, yeni markalar, resmî kaynakla yenilenen tablolar
const r = (alt, ust = alt) => [alt, ust];
// Jean boyu (L) formülü: iç bacak ÷ 2,54, en yakın çift (PANTOLON_REHBERI §2). Tablo sınırları bu formülden üretilir:
// L, (L − 1) ile (L + 1) inç arası (ör. L30/L32 sınırı 31 inç = 78,74 cm). beden.js ve pantolonKalip.js de bunu kullanır.
export const INC = 2.54;
export const jeanLBoylari = (liste = [30, 32, 34, 36]) => liste.map((l) => ({ ad: `L${l}`, icBacak: r(Math.round((l - 1) * INC * 100) / 100, Math.round((l + 1) * INC * 100) / 100) }));

// ---------- Tablo kurucuları ----------
// Sütun düzeni: kaynaktaki tablo gibi bir ad listesi ve her ölçü için aynı sırada değerler
// (sayı = tek değer, [a, b] = aralık, null = kaynakta yok).
const d = (x) => (Array.isArray(x) ? r(x[0], x[1]) : r(x));
const sutunlu = (adlar, sutunlar) => adlar.map((ad, i) => {
  const b = { ad };
  for (const [m, l] of Object.entries(sutunlar)) if (l[i] != null) b[m] = d(l[i]);
  return b;
});
// İnç sütunları: cm'ye çevrilir (0,1 cm'ye yuvarlanır), kaynaktaki inç `inc` alanında kalır
const cm = (x) => Math.round(x * INC * 10) / 10;
const incSutunlu = (adlar, sutunlar) => adlar.map((ad, i) => {
  const b = { ad, inc: {} };
  for (const [m, l] of Object.entries(sutunlar)) {
    if (l[i] == null) continue;
    const a = Array.isArray(l[i]) ? l[i] : [l[i], l[i]];
    b.inc[m] = a;
    b[m] = [cm(a[0]), cm(a[1])];
  }
  return b;
});
// Türün sütunları (yukarıdaki not)
const TUR_OLCU = { ust: ['gogus', 'bel'], dis: ['gogus', 'bel'], takim: ['gogus', 'bel'], gomlek: ['boyun', 'gogus'], pantolon: ['bel', 'kalca'], jean: ['bel', 'kalca'] };
const sec = (bedenler, olculer) => bedenler.map(({ inc, ...b }) => {
  const y = Object.fromEntries(Object.entries(b).filter(([k]) => k === 'ad' || olculer.includes(k)));
  if (inc) y.inc = Object.fromEntries(Object.entries(inc).filter(([k]) => olculer.includes(k)));
  return y;
});
// Aynı kaynak tablosu birden çok türde geçerliyse her tür için ayrı kayıt: kimlik `${onek}-${tur}`.
// ek: türe özel alanlar (ör. { pantolon: { birincil: ['kalca'] } } ya da jean için boylar).
const turlere = (onek, turler, ortak, bedenler, ek = {}) => turler.map((tur) => ({
  id: `${onek}-${tur}`, ...ortak, tur, ...(ek[tur] || {}), bedenler: sec(bedenler, TUR_OLCU[tur]),
}));
const harfNo = (harfler, nolar) => harfler.map((h, i) => `${h} (${nolar[i]})`);

// ---------- Kaynak satırları (cm) ----------
// LC Waikiki resmî (lcw.com/statik/beden-tablosu; erkek sizetable-1002, kadın sizetable-1001)
const LCW_E = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], {
  boyun: [[35, 36], [37, 38], [39, 40], [41, 42], [43, 44], [45, 46], [47, 48], [49, 50], [50, 51]],
  gogus: [86, 92, 98, 104, 110, 118, 126, 134, 142],
  bel: [83, 88, 93, 98, 104, 112, 120, 128, 136],
  kalca: [93, 98, 103, 108, 114, 120, 126, 132, 138],
});
const LCW_E_NO = [46, 48, 50, 52, 54, 56, 58, 60, 62];
const LCW_K = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54]), {
  gogus: [74, 78, 84, 90, 95, 100, 106, 112, 118, 124, 130, 136],
  bel: [63, 66, 70, 74, 79, 84, 90, 96, 102, 109, 116, 123],
  kalca: [82, 86, 92, 98, 103, 108, 114, 120, 126, 132, 138, 144],
});
// Koton resmî (koton.com ürün sayfası "Beden Tablosu" görselleri)
const KOTON_E_UST = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'], [44, 46, 48, 50, 52, 54, 56, 58, 60]), {
  boyun: [34.5, 36, 37.5, 39, 40.5, 42, 43.5, 45, 46.5],
  gogus: [88, 92, 96, 100, 104, 108, 112, 116, 120],
  bel: [73, 77, 81, 85, 89, 93, 97, 101, 105],
});
const KOTON_E_ALT = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'], [36, 38, 40, 42, 44, 46, 48, 50, 52]), {
  bel: [73, 77, 81, 85, 89, 93, 97, 101, 105],
  kalca: [90, 94, 98, 102, 106, 110, 114, 118, 122],
});
const KOTON_K_ADLAR = harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48]);
const KOTON_K_UST = sutunlu(KOTON_K_ADLAR, {
  boyun: [31, 32, 33, 34, 35, 36, 37, 38, 39],
  gogus: [78, 82, 86, 90, 96, 102, 108, 114, 120],
  bel: [60, 64, 68, 72, 78, 84, 90, 96, 102],
});
const KOTON_K_ALT = sutunlu(KOTON_K_ADLAR, {
  bel: [60, 64, 68, 72, 78, 84, 90, 96, 102],
  kalca: [86, 90, 94, 98, 104, 110, 116, 122, 128],
});
const KOTON_BOYLAR = [{ ad: 'L30', icBacak: r(76) }, { ad: 'L32', icBacak: r(81) }, { ad: 'L34', icBacak: r(86) }];
// Mavi resmî (mavi.com/beden-tablosu görselleri)
const MAVI_E = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'], {
  gogus: [90, 94, 98, 104, 110, 118, 126], bel: [80, 84, 88, 94, 100, 108, 116], kalca: [92, 96, 100, 106, 112, 120, 128],
});
const MAVI_K = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], {
  gogus: [76, 80, 86, 90, 96, 102, 108], bel: [58, 62, 68, 72, 78, 84, 90], kalca: [84, 88, 94, 98, 104, 110, 116],
});
// H&M resmî (www2.hm.com en_us beden rehberi, 2023 arşiv kopyası); iki numaralı satırlar harf bedende birleştirildi
const HM_E = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  boyun: [[34, 35], [36, 37], [38, 39], [40, 41], [42, 43], [44, 45], [46, 47]],
  gogus: [[78, 86], [86, 94], [94, 102], [102, 110], [110, 118], [118, 126], [126, 134]],
  bel: [[66, 74], [74, 82], [82, 90], [90, 98.5], [98.5, 107.5], [107.5, 116.5], [116.5, 125.5]],
});
const HM_E_ALT = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  bel: [[66, 74], [74, 82], [82, 90], [90, 98.5], [98.5, 107.5], [107.5, 116.5], [116.5, 125.5]],
  kalca: [[85.5, 91.5], [91.5, 97.5], [97.5, 103.5], [103.5, 109.5], [109.5, 115.5], [115.5, 121.5], [121.5, 127.5]],
});
const HM_K = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'], {
  gogus: [[74, 78], [78, 82], [82, 90], [90, 98], [98, 107], [107, 119], [119, 131], [131, 143], [143, 155]],
  bel: [[58, 62], [62, 66], [66, 74], [74, 82.5], [82.5, 93], [93, 105], [105, 117.5], [117.5, 131.5], [131.5, 145.5]],
  kalca: [[82, 86], [86, 90], [90, 97.5], [97.5, 103.5], [103.5, 110.5], [110.5, 120.5], [120.5, 131], [131, 143], [143, 155]],
});
// Nike kadın resmî (inç)
const NIKE_K = incSutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '1X', '2X', '3X', '4X'], {
  gogus: [[27.5, 29.5], [29.5, 32.5], [32.5, 35.5], [35.5, 38], [38, 41], [41, 44.5], [44.5, 48.5], [47, 49.5], [49.5, 52], [52, 55], [55, 58]],
  bel: [[21.25, 23.5], [23.5, 26], [26, 29], [29, 31.5], [31.5, 34.5], [34.5, 38.5], [38.5, 42.5], [43, 45.5], [45.5, 49], [49, 53], [53, 57]],
  kalca: [[30.5, 33], [33, 35.5], [35.5, 38.5], [38.5, 41], [41, 44], [44, 47], [47, 50], [51, 54], [54, 57], [57, 61], [61, 65]],
});
// Adidas (bayi kopyaları)
const ADIDAS_K = sutunlu(['2XS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], {
  gogus: [[73, 76], [77, 82], [83, 88], [89, 94], [95, 101], [102, 109], [110, 118]],
  bel: [[57, 60], [61, 66], [67, 72], [73, 78], [79, 85], [86, 94], [95, 104]],
  kalca: [[82, 85], [86, 91], [92, 97], [98, 103], [104, 110], [111, 117], [118, 125]],
});
// Puma resmî (au.puma.com; "body measurements", alçak kalça)
const PUMA_E = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'], {
  gogus: [[73, 80], [81, 88], [89, 96], [97, 104], [105, 113], [114, 123], [124, 133], [134, 143], [144, 153]],
  bel: [[60, 67], [68, 75], [76, 83], [84, 91], [92, 100], [101, 110], [111, 121], [122, 132], [133, 143]],
  kalca: [[72, 79], [80, 87], [88, 95], [96, 103], [104, 112], [113, 122], [123, 132], [133, 142], [143, 152]],
});
const PUMA_K = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], {
  gogus: [[75, 79], [80, 84], [85, 90], [91, 98], [99, 106], [107, 114], [115, 122], [123, 130]],
  bel: [[59, 63], [64, 68], [69, 74], [75, 82], [83, 90], [91, 99], [100, 108], [109, 117]],
  kalca: [[83, 87], [88, 92], [93, 98], [99, 106], [107, 114], [115, 122], [123, 130], [131, 138]],
});
// Decathlon resmî (decathlon.com/pages/size-guide, inç). Üstte bel = üst tablosunun beli; altta bel = alt tablosunun beli.
const DEC_E_ADLAR = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
const DEC_E_UST = incSutunlu(DEC_E_ADLAR, {
  gogus: [[33.1, 34.3], [34.6, 35.8], [36.2, 37.4], [37.8, 40.6], [40.9, 44.5], [44.9, 48.4], [48.8, 53.1]],
  bel: [[27.6, 28.7], [29.1, 30.3], [30.7, 31.9], [32.3, 35.0], [35.4, 39.4], [39.8, 43.7], [44.1, 48.4]],
});
const DEC_E_ALT = incSutunlu(DEC_E_ADLAR, {
  bel: [[26.0, 28.0], [28.3, 30.3], [30.7, 32.7], [33.1, 35.0], [35.4, 38.2], [38.6, 41.3], [41.7, 44.5]],
  kalca: [[31.5, 33.5], [33.9, 35.8], [36.2, 38.2], [38.6, 40.9], [41.3, 43.7], [44.1, 46.5], [46.9, 49.6]],
});
const DEC_K_ADLAR = ['2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL'];
const DEC_K_UST = incSutunlu(DEC_K_ADLAR, {
  gogus: [[31.5, 32.7], [33.1, 34.3], [34.6, 35.8], [36.2, 37.4], [37.8, 40.6], [40.9, 44.5], [44.9, 48.4]],
  bel: [[22.8, 24.4], [24.4, 25.6], [26.0, 27.2], [27.6, 28.7], [29.1, 33.1], [33.5, 37.8], [38.2, 42.5]],
});
const DEC_K_ALT = incSutunlu(DEC_K_ADLAR, {
  bel: [[23.6, 24.8], [25.2, 26.8], [27.2, 28.7], [29.1, 31.1], [31.5, 33.9], [34.3, 36.6], [37.0, 39.4]],
  kalca: [[31.1, 33.5], [33.5, 35.4], [35.4, 37.8], [37.8, 40.2], [40.2, 42.5], [42.5, 44.9], [44.9, 47.2]],
});
// Uniqlo resmî ("Nude Dimensions"; Uniqlo'nun aralıkları bilerek birbirine biner)
const UNIQLO_E = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  gogus: [[78, 84], [80, 88], [88, 96], [96, 104], [104, 112], [112, 120], [120, 128], [128, 136]],
  bel: [null, [66, 72], [68, 76], [76, 84], [84, 92], [92, 100], [100, 108], [108, 116]],
});
const UNIQLO_K = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  gogus: [[75, 81], [79, 85], [83, 89], [87, 93], [93, 99], [99, 105], [105, 111], [111, 117]],
  bel: [[57, 63], [61, 67], [65, 71], [69, 75], [75, 81], [81, 87], [87, 93], [93, 99]],
  kalca: [[83, 89], [87, 93], [91, 97], [95, 101], [101, 107], [107, 113], [113, 119], [119, 125]],
});
// ASOS resmî (asos.com/discover/size-charts, 2026 arşiv kopyaları)
const ASOS_E = sutunlu(['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'], {
  gogus: [[76, 81], [81, 86], [86, 91], [91, 96], [96, 101], [101, 106], [106, 111], [111, 116], [116, 121]],
});
const ASOS_K_UK = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
const ASOS_K = sutunlu(ASOS_K_UK.map((uk) => `${uk + 28} (UK ${uk})`), {
  gogus: [78, 80.5, 83, 88, 93, 98, 103, 110.5, 116, 123, 130, 137, 144, 151],
  bel: [60, 62.5, 65, 70, 75, 80, 85, 92.5, 98, 105, 112, 119, 126, 133],
});
const ASOS_K_ALT = sutunlu(ASOS_K_UK.slice(0, 8).map((uk) => `${uk + 28} (UK ${uk})`), {
  bel: [60, 62.5, 65, 70, 75, 80, 85, 92.5], kalca: [84, 86.5, 89, 94, 99, 104, 109, 116.5],
});
const ASOS_E_W = [[26, 66], [28, 71], [29, 73.5], [30, 76], [31, 78.5], [32, 81], [33, 83.5], [34, 86], [36, 91], [38, 96], [40, 101]];
const ASOS_BOYLAR = [{ ad: 'L30', icBacak: r(76) }, { ad: 'L32', icBacak: r(81) }, { ad: 'L34', icBacak: r(86) }];
// Levi's resmî (levis.com.tr/online/beden-tablosu; büyük erkek bedenler levi.pt)
const LEVIS_E_UST = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'], {
  boyun: [[37.4, 37.7], [38.1, 38.7], [39, 40], [40.9, 41.9], [42.8, 43.8], [44.7, 45.7], [46.6, 47.6], [48.5, 49.5], [51.1, 52], [53.6, 54.6]],
  gogus: [[81.3, 86.4], [88.9, 94], [96.5, 101.6], [104.1, 109.2], [111.8, 116.8], [119.4, 124.5], [127, 132.1], [137.2, 142.2], [147.3, 152.4], [157.5, 162.6]],
  bel: [[66, 71.1], [73.7, 78.7], [81.3, 86.4], [88.9, 94], [96.5, 101.6], [104.1, 109.2], [111.8, 116.8], [122, 127], [132.1, 137.2], [142.2, 147.3]],
});
const LEVIS_E_JEAN = [
  [26, 67.3, 68.5, 81.2, 82.5], [27, 69.8, 71.1, 83.7, 85], [28, 72.3, 73.6, 86.2, 87.5], [29, 74.9, 76.2, 88.7, 90], [30, 77.4, 78.7, 91.2, 92.5],
  [31, 80, 81.2, 93.7, 95], [32, 82.5, 83.8, 96.2, 97.5], [33, 85, 86.3, 98.7, 100], [34, 87.6, 88.9, 101, 102.5], [35, 90.1, 91.4, 103, 105],
  [36, 92.7, 95.2, 106, 108.7], [38, 97.7, 100, 111, 113.7], [40, 102, 105, 116, 118.7], [42, 107, 110, 121, 123.7], [44, 113, 115, 126, 128.7],
  [46, 118, 120, 131, 133.7], [48, 123, 125, 136, 138.7], [50, 128, 130, 141, 143.7], [52, 133, 135, 146, 148.7], [54, 138, 140, 151, 153.7],
  [56, 143, 146, 156, 158.7], [58, 148, 151, 161, 163.7], [60, 153, 156, 166, 168.7],
].map(([w, b1, b2, k1, k2]) => ({ ad: `W${w}`, bel: r(b1, b2), kalca: r(k1, k2) }));
const LEVIS_K_JEAN = sutunlu([23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35].map((w) => `W${w}`), {
  bel: [61.6, 64.1, 66.7, 69.2, 71.8, 74.3, 76.8, 79.4, 83.2, 87, 90.8, 96, 101],
  kalca: [83.8, 86.4, 88.9, 91.4, 94, 96.5, 99.1, 101.6, 105.4, 109.2, 113, 118.1, 123.2],
});
const LEVIS_K_UST = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], {
  gogus: [79, 84, 89, 94, 100, 108, 115], bel: [62, 66, 71, 76, 83, 90, 99],
});
// DeFacto (markanın Trendyol mağazasındaki tablo görseli)
const DEFACTO_E = sutunlu(harfNo(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], [28, 30, 32, 34, 36, 38, 40, 42, 44]), {
  gogus: [[87, 89], [93, 95], [99, 101], [105, 107], [112, 114], [120, 122], [128, 130], [136, 138], [144, 147]],
  bel: [[78, 80], [82, 84], [88, 90], [92, 94], [98, 100], [104, 106], [110, 112], [116, 118], [122, 124]],
  kalca: [94, 98, 102, 106, 112, 117, 121, 125, 129],
});
const DEFACTO_K = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48, 50]), {
  gogus: [[76, 78], [80, 82], [84, 86], [88, 90], [93, 95], [99, 101], [106, 108], [113, 115], [120, 122], [127, 129]],
  bel: [[58, 60], [62, 64], [66, 68], [70, 72], [75, 77], [81, 83], [88, 90], [95, 97], [102, 104], [109, 111]],
  kalca: [86, 90, 94, 98, 103, 109, 116, 123, 130, 137],
});
// Trendyol Collection resmî (trendyol-milla.com ürün sayfalarındaki tablo görselleri; "çıplak beden ölçüsü")
const TY_E_UST = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], {
  boyun: [[33, 34], [35, 36], [37, 38], [39, 40], [41, 42], [43, 44], [45, 46], [47, 48]],
  gogus: [[88, 92], [92, 96], [96, 100], [100, 104], [104, 108], [108, 114], [114, 122], [122, 130]],
  bel: [[72, 76], [76, 80], [80, 84], [84, 88], [88, 92], [92, 96], [96, 100], [100, 104]],
});
const TY_E_ALT = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  bel: [[72, 76], [76, 80], [80, 84], [84, 88], [88, 92], [92, 96], [96, 100], [100, 104]],
  kalca: [[90, 94], [94, 98], [98, 102], [102, 106], [106, 110], [110, 114], [114, 118], [118, 122]],
});
const TY_E_JEAN = sutunlu([26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 38].map((w) => `W${w}`), {
  bel: [[72, 74], [74, 76], [76, 78], [78, 80], [80, 82], [82, 84], [84, 86], [86, 88], [92, 96], [96, 100], [100, 104]],
  kalca: [[90, 92], [92, 94], [96, 98], [96, 98], [98, 100], [100, 102], [102, 104], [104, 106], [106, 110], [110, 114], [114, 118]],
});
const TY_K = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], [32, 34, 36, 38, 40, 42, 44, 46]), {
  gogus: [[75, 79], [79, 83], [83, 87], [87, 91], [91, 96], [97, 102], [102, 108], [108, 114]],
  bel: [[58, 62], [62, 66], [66, 70], [70, 74], [74, 79], [80, 85], [85, 91], [91, 97]],
});
const TY_K_ALT = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48]), {
  bel: [[58, 62], [62, 66], [66, 70], [70, 74], [74, 79], [80, 85], [85, 91], [91, 97], [98, 106]],
  kalca: [[84, 88], [88, 92], [92, 96], [96, 100], [100, 105], [106, 111], [111, 117], [117, 123], [124, 132]],
});
// U.S. Polo Assn. resmî (tr.uspoloassn.com ürün sayfası beden rehberi; "ölçüm iç giyim üzerinden")
const USPA_E_ADLAR = harfNo(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'], [46, 48, 50, 52, 54, 56, 58, 60, 62]);
const USPA_E_UST = sutunlu(USPA_E_ADLAR, {
  boyun: [36, 38, 40, 42, 44, 46, 48, 50, 52], gogus: [92, 96, 100, 104, 109, 115, 119, 122.5, 126],
});
const USPA_E_ALT = sutunlu(USPA_E_ADLAR, {
  bel: [81, 85, 89, 93, 98, 103, 106, 111, 116], kalca: [94, 98, 102, 106, 111, 116, 119, 124, 129],
});
const USPA_K_ADLAR = harfNo(['2XS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48, 50]);
const USPA_K_UST = sutunlu(USPA_K_ADLAR, {
  boyun: [34, 35.5, 37, 38, 40, 41.5, 43, 44.5, 46, 47.5], gogus: [80, 83, 86, 90, 94, 99, 104, 107, 113, 119], bel: [62, 65, 68, 70, 74, 78, 83, 86, 92, 98],
});
const USPA_K_ALT = sutunlu(USPA_K_ADLAR, {
  bel: [62, 64, 68, 72, 78, 83, 88, 93, 98, 103], kalca: [84, 90, 94, 98, 102, 107, 112, 117, 122, 127],
});
// Jack & Jones resmî (jackjones.com/en-gb "body measurements"; büyük bedenler jackjones.com.tr tablo görseli)
const JJ_E_UST = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL'], {
  gogus: [92, 96, 100, 104, 112, 120, 128, 136, 144, 152, 160, 168],
});
const JJ_E_ALT = sutunlu([28, 29, 30, 31, 32, 33, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56].map((w) => `W${w}`), {
  bel: [76, 78.5, 81, 83.5, 86, 88.5, 91, 96, 101, 106, 111, 116, 121, 126, 131, 136, 141, 146],
  kalca: [87, 89.5, 92, 94.5, 97, 99.5, 102, 107, 112, 117, 122, 127, 132, 137, 142, 147, 152, 157],
});
// Zara (looksize.com derlemesi)
const ZARA_K = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], {
  gogus: [80, 82, 86, 90, 96, 102, 108], bel: [58, 62, 66, 70, 76, 82, 88], kalca: [86, 90, 94, 98, 104, 110, 116],
});
// Bershka, Massimo Dutti, Pull&Bear (looksize.com derlemesi)
const BERSHKA_E = sutunlu(['XS', 'S', 'M', 'L', 'XL'], { gogus: [87, 93, 99, 105, 111], bel: [70, 76, 82, 88, 94], kalca: [87, 93, 99, 105, 111] });
const BERSHKA_K = sutunlu(['XS', 'S', 'M', 'L', 'XL'], { gogus: [82, 88, 94, 102, 108], bel: [60, 66, 72, 79, 85] });
const MD_K = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], [34, 36, 38, 40, 42, 44, 46]), {
  gogus: [82, 84, 88, 92, 96, 100, 104], bel: [62, 66, 70, 74, 78, 82, 86], kalca: [88, 92, 96, 100, 104, 108, 112],
});
const PB_E = sutunlu(['34', '36', '38', '40', '42', '44', '46', '48', '50'], { bel: [68, 72, 76, 80, 84, 88, 92, 96, 100] });
const PB_K = sutunlu(['32', '34', '36', '38', '40', '42', '44', '46', '48'], {
  bel: [60, 64, 68, 72, 76, 80, 84, 88, 92], kalca: [90, 94, 98, 102, 106, 110, 114, 118, 122],
});
// EN 13402-3 kadın (drop −16): standart değerler ve aralıklar
const EN_K_GOGUS = [76, 80, 84, 88, 92, 96, 100, 104, 110, 116, 122, 128, 134, 140, 146, 152];
const EN_K_KALCA = [84, 88, 92, 96, 100, 104, 108, 112, 117, 122, 127, 132, 137, 142, 147, 152]; // pantolonda ad = standart kalça
const EN_K = sutunlu(EN_K_GOGUS.map(String), {
  gogus: [[74, 78], [78, 82], [82, 86], [86, 90], [90, 94], [94, 98], [98, 102], [102, 107], [107, 113], [113, 119], [119, 125], [125, 131], [131, 137], [137, 143], [143, 149], [149, 155]],
  bel: [[58, 62], [62, 66], [66, 70], [70, 74], [74, 78], [78, 82], [82, 86], [86, 91], [91, 97], [97, 103], [103, 109], [109, 115], [115, 121], [121, 127], [127, 133], [133, 139]],
  kalca: [[82, 86], [86, 90], [90, 94], [94, 98], [98, 102], [102, 106], [106, 110], [110, 115], [115, 120], [120, 125], [125, 130], [130, 135], [135, 140], [140, 145], [145, 150], [150, 155]],
});
// Türkiye genel kadın (derleme; harf ↔ TR numara 32–48)
const TR_K = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48]), {
  gogus: [76, 80, 84, 88, 92, 96, 102, 108, 114], bel: [60, 64, 68, 72, 76, 80, 86, 92, 98], kalca: [86, 90, 94, 98, 102, 106, 112, 118, 124],
});

const Y = KONTROL_TARIHI_7A;
const KALCAYA_GORE = { pantolon: { birincil: ['kalca'] } };

export const TABLOLAR = [
  // ---------- Zara ----------
  {
    id: 'zara-e-ust', marka: 'Zara', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.size.ly/size-chart/zara',
    not: 'Zara erkek üst ve dış giyim; en büyük beden XXL. Üçüncü taraf derlemesi, zara.com/tr beden rehberiyle doğrulanmalı.',
    bedenler: [
      { ad: 'S', no: 46, gogus: r(89, 93) }, { ad: 'M', no: 48, gogus: r(94, 98) }, { ad: 'L', no: 50, gogus: r(99, 103) },
      { ad: 'XL', no: 52, gogus: r(104, 108) }, { ad: 'XXL', no: 54, gogus: r(109, 114) },
    ],
  },
  {
    id: 'zara-e-dis', marka: 'Zara', cins: 'e', tur: 'dis', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.size.ly/size-chart/zara', not: 'Zara dış giyim üst tablo ile aynı göğüs aralıklarını kullanır.',
    bedenler: [
      { ad: 'S', gogus: r(89, 93) }, { ad: 'M', gogus: r(94, 98) }, { ad: 'L', gogus: r(99, 103) },
      { ad: 'XL', gogus: r(104, 108) }, { ad: 'XXL', gogus: r(109, 114) },
    ],
  },
  {
    id: 'zara-e-gomlek', marka: 'Zara', cins: 'e', tur: 'gomlek', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/zara',
    not: 'Üçüncü taraf derlemesi (erkek gömlek). Zara resmî tabloyu yalnız ürün sayfasında gösteriyor.',
    bedenler: sutunlu(['S', 'M', 'L', 'XL', 'XXL'], {
      boyun: [[38, 39], [40, 41], [42, 43], [44, 45], [45, 46]], gogus: [[91, 96], [96, 101], [101, 107], [107, 112], [112, 117]],
    }),
  },
  {
    id: 'zara-e-pantolon', marka: 'Zara', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/zara', not: 'Üçüncü taraf derlemesi; kalça verilmemiş, yalnız bel.',
    bedenler: sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL'], { bel: [[66, 72], [72, 78], [78, 84], [84, 90], [90, 96], [96, 102]] }),
  },
  {
    id: 'zara-e-jean', marka: 'Zara', cins: 'e', tur: 'jean', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/zara', not: 'Üçüncü taraf derlemesi; Zara erkek jean AB numarasıyla (36–48). İç boy verilmemiş.',
    bedenler: sutunlu(['36', '38', '40', '42', '44', '46', '48'], {
      bel: [[72, 73], [76, 77], [80, 81], [84, 85], [88, 89], [92, 93], [96, 97]],
      kalca: [[91, 92], [95, 96], [99, 100], [103, 104], [107, 108], [111, 112], [115, 116]],
    }),
  },
  {
    id: 'zara-e-takim', marka: 'Zara', cins: 'e', tur: 'takim', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/zara', not: 'Üçüncü taraf derlemesi; takım ceketi AB numarası (44–56), yalnız göğüs.',
    bedenler: sutunlu(['44', '46', '48', '50', '52', '54', '56'], { gogus: [[88, 90], [92, 94], [96, 98], [100, 102], [104, 106], [108, 110], [112, 114]] }),
  },
  ...turlere('zara-k', ['ust', 'gomlek', 'dis', 'takim', 'pantolon', 'jean'], {
    marka: 'Zara', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/zara',
    not: 'Üçüncü taraf derlemesi (kadın); üst, gömlek, dış giyim, takım ve alt giyimde aynı tablo. Zara resmî tabloyu yalnız ürün sayfasında gösteriyor.',
  }, ZARA_K),
  // ---------- H&M (resmî sayfanın 2023 arşiv kopyası; güncel sayfa otomatik erişime kapalı) ----------
  // DİKKAT (7 Aralık): bu tablonun değerleri H&M KADIN tablosunun harf birleşimi (looksize "female"; AB 32–62); aynı
  // değerler aşağıda hm-k-ust. Resmî erkek değerleri HM_E'de; takvim ve ekran sınamaları bu sayılara bağlı olduğu için
  // ayrı adımda değiştirilecek (docs/beden/KAYNAK_TABLOLAR.md, 7 Aralık notları).
  {
    id: 'hm-e-ust', marka: 'H&M', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/handm',
    not: 'H&M erkek; 4XL\'e kadar. Üçüncü taraf derlemesi, hm.com beden rehberiyle doğrulanmalı.',
    bedenler: [
      { ad: 'XXS', gogus: r(74, 78), bel: r(58, 62) }, { ad: 'XS', gogus: r(78, 82), bel: r(62, 66) },
      { ad: 'S', gogus: r(82, 90), bel: r(66, 74) }, { ad: 'M', gogus: r(90, 98), bel: r(74, 82.5) },
      { ad: 'L', gogus: r(98, 107), bel: r(82.5, 93) }, { ad: 'XL', gogus: r(107, 119), bel: r(93, 105) },
      { ad: '2XL', gogus: r(119, 131), bel: r(105, 117.5) }, { ad: '3XL', gogus: r(131, 143), bel: r(117.5, 131.5) },
      { ad: '4XL', gogus: r(143, 155), bel: r(131.5, 145.5) },
    ],
  },
  ...turlere('hm-e', ['gomlek', 'dis', 'takim'], {
    marka: 'H&M', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www2.hm.com/en_us/customer-service/sizeguide/men.html',
    not: 'H&M erkek resmî tablosu (üst, gömlek, ceket, blazer), 2023 arşiv kopyası; iki numaralı satırlar harf bedende birleştirildi. 4XL tabloda yok. Ürün sayfasındaki tabloya da bak.',
  }, HM_E),
  ...turlere('hm-e', ['pantolon'], {
    marka: 'H&M', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www2.hm.com/en_us/customer-service/sizeguide/men.html',
    not: 'H&M erkek pantolon (resmî, 2023 arşiv kopyası); kalça = alçak kalça. İç boy ≈ 81–85 cm.',
  }, HM_E_ALT),
  {
    id: 'hm-e-jean', marka: 'H&M', cins: 'e', tur: 'jean', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://size-charts.com/brands/hm-size-charts/hm-mens-sizes-chart-and-fitting-guide/',
    not: 'Üçüncü taraf derlemesinin cm sütunu (inç sütunu tutarsız). İç boy verilmemiş. Bel aralıkları resmî tabloyla aynı (7 Aralık).',
    bedenler: [
      ['W28', 73, 75], ['W29', 75, 78], ['W30', 78, 81], ['W31', 81, 84], ['W32', 84, 87], ['W33', 87, 89], ['W34', 89, 92],
      ['W36', 94, 98], ['W38', 100, 104], ['W40', 106, 110], ['W42', 112, 116], ['W44', 118, 122],
    ].map(([ad, a, b]) => ({ ad, bel: r(a, b) })),
  },
  ...turlere('hm-k', ['ust', 'gomlek', 'dis', 'takim', 'pantolon'], {
    marka: 'H&M', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'https://www2.hm.com/en_us/customer-service/sizeguide/ladies.html',
    not: 'H&M kadın resmî tablosu (üst, bluz, ceket, elbise, alt giyim), 2023 arşiv kopyası; iki numaralı satırlar harf bedende birleştirildi. Alt giyimde iç boy 78 cm.',
  }, HM_K),
  // ---------- Nike (resmî, inç) ----------
  {
    id: 'nike-e-ust', marka: 'Nike', cins: 'e', tur: 'ust', dogrulandi: true, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.nike.com/size-fit/mens-tops-alpha',
    not: 'Nike kuralı: göğüs ve bel farklı beden gösterirse göğse göre seç. 183–196 cm boy için "Tall" sürümleri var.',
    bedenler: [
      { ad: 'XXS', inc: { gogus: [28.1, 31.5] }, gogus: r(71.4, 80) },
      { ad: 'XS', inc: { gogus: [31.5, 35] }, gogus: r(80, 88.9) },
      { ad: 'S', inc: { gogus: [35, 37.5] }, gogus: r(88.9, 95.3) },
      { ad: 'M', inc: { gogus: [37.5, 41] }, gogus: r(95.3, 104.1) },
      { ad: 'L', inc: { gogus: [41, 44] }, gogus: r(104.1, 111.8) },
      { ad: 'XL', inc: { gogus: [44, 48.5] }, gogus: r(111.8, 123.2) },
      { ad: 'XXL', inc: { gogus: [48.5, 53.5] }, gogus: r(123.2, 135.9) },
      { ad: '3XL', inc: { gogus: [53.5, 58] }, gogus: r(135.9, 147.3) },
      { ad: '4XL', inc: { gogus: [58, 63] }, gogus: r(147.3, 160) },
    ],
  },
  {
    id: 'nike-e-pantolon', marka: 'Nike', cins: 'e', tur: 'pantolon', dogrulandi: true, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.nike.com/size-fit/mens_bottoms_alpha', birincil: ['kalca'],
    not: 'Nike kuralı: bel ve kalça farklı beden gösterirse kalçaya göre seç. Tall (183–196 cm): iç boy +5 cm.',
    bedenler: [
      { ad: 'XXS', inc: { bel: [22.5, 25.5], kalca: [28.5, 31.5] }, bel: r(57.2, 64.8), kalca: r(72.4, 80) },
      { ad: 'XS', inc: { bel: [25.5, 29], kalca: [31.5, 35] }, bel: r(64.8, 73.7), kalca: r(80, 88.9) },
      { ad: 'S', inc: { bel: [29, 32], kalca: [35, 37.5] }, bel: r(73.7, 81.3), kalca: r(88.9, 95.3) },
      { ad: 'M', inc: { bel: [32, 35], kalca: [37.5, 41] }, bel: r(81.3, 88.9), kalca: r(95.3, 104.1) },
      { ad: 'L', inc: { bel: [35, 38], kalca: [41, 44] }, bel: r(88.9, 96.5), kalca: r(104.1, 111.8) },
      { ad: 'XL', inc: { bel: [38, 43], kalca: [44, 47] }, bel: r(96.5, 109.2), kalca: r(111.8, 119.4) },
      { ad: 'XXL', inc: { bel: [43, 47.5], kalca: [47, 50.5] }, bel: r(109.2, 120.7), kalca: r(119.4, 128.3) },
      { ad: '3XL', inc: { bel: [47.5, 52.5], kalca: [50.5, 53.5] }, bel: r(120.7, 133.4), kalca: r(128.3, 135.9) },
      { ad: '4XL', inc: { bel: [52.5, 57], kalca: [53.5, 58.5] }, bel: r(133.4, 144.8), kalca: r(135.9, 148.6) },
    ],
  },
  ...turlere('nike-k', ['ust', 'pantolon'], {
    marka: 'Nike', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.nike.com/size-fit/womens-tops-alpha',
    not: 'Nike kadın (üst ve alt aynı bel/kalça). Üstte göğse, altta kalçaya göre seç. Büyük beden 1X–4X aynı sayfada; 0X XL/XXL ile çakıştığı için alınmadı.',
  }, NIKE_K, KALCAYA_GORE),
  // ---------- Adidas (yaklaşık; adidas resmî siteleri otomatik erişime kapalı) ----------
  {
    id: 'adidas-e-ust', marka: 'Adidas', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'http://www.sport-conrad.com/en/brands/adidas/size-chart/',
    not: 'Adidas AB tablosunun bayi kopyası. Adidas kuralı: göğüs ve bel farklı beden gösterirse üstte göğse göre seç.',
    bedenler: [
      { ad: 'XS', gogus: r(83, 86), bel: r(71, 74) }, { ad: 'S', gogus: r(87, 92), bel: r(75, 80) }, { ad: 'M', gogus: r(93, 100), bel: r(81, 88) },
      { ad: 'L', gogus: r(101, 108), bel: r(89, 96) }, { ad: 'XL', gogus: r(109, 118), bel: r(97, 106) }, { ad: '2XL', gogus: r(119, 130), bel: r(107, 119) },
      { ad: '3XL', gogus: r(131, 142), bel: r(120, 132) },
    ],
  },
  {
    id: 'adidas-e-pantolon', marka: 'Adidas', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'http://www.sport-conrad.com/en/brands/adidas/size-chart/', birincil: ['kalca'],
    not: 'Adidas kuralı: bel ve kalça farklı beden gösterirse altta kalçaya göre seç. İç boy ≈ 81–83 cm.',
    bedenler: [
      { ad: 'XS', bel: r(71, 74), kalca: r(82, 85) }, { ad: 'S', bel: r(75, 80), kalca: r(86, 91) }, { ad: 'M', bel: r(81, 88), kalca: r(92, 99) },
      { ad: 'L', bel: r(89, 96), kalca: r(100, 107) }, { ad: 'XL', bel: r(97, 106), kalca: r(108, 116) }, { ad: '2XL', bel: r(107, 119), kalca: r(117, 125) },
      { ad: '3XL', bel: r(120, 132), kalca: r(126, 135) },
    ],
  },
  {
    id: 'adidas-e-dis', marka: 'Adidas', cins: 'e', tur: 'dis', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.bergfreunde.eu/adidas-size-chart/',
    not: 'Bayi kopyası ("Outerwear – Men"; tişörtten monta tüm üst giyim). Göğüs aralıkları sport-conrad üst tablosundan biraz farklı.',
    bedenler: sutunlu(['3XS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'], {
      gogus: [[74, 78], [78, 83], [83, 86], [88, 94], [95, 102], [103, 111], [112, 121], [122, 132], [133, 144], [143, 154]],
      bel: [[64, 67], [68, 70], [71, 74], [75, 80], [81, 88], [89, 96], [97, 106], [107, 119], [120, 132], [133, 140]],
    }),
  },
  ...turlere('adidas-k', ['ust', 'dis', 'pantolon'], {
    marka: 'Adidas', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'http://www.sport-conrad.com/en/brands/adidas/size-chart/',
    not: 'Adidas AB kadın tablosunun bayi kopyası (bergfreunde.eu ile aynı); üst, mont ve tayt/pantolon. Altta kalçaya göre seç. İç boy ≈ 78–80 cm.',
  }, ADIDAS_K, KALCAYA_GORE),
  // ---------- ASOS (resmî) ----------
  {
    id: 'asos-e-ust', marka: 'ASOS', cins: 'e', tur: 'ust', dogrulandi: true, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.asos.com/discover/size-charts/men/', not: 'ASOS DESIGN erkek; büyük bedenler "Plus" serisinde ayrı.',
    bedenler: [
      { ad: 'XXS', gogus: r(81, 86) }, { ad: 'XS', gogus: r(86, 91) }, { ad: 'S', gogus: r(91, 96) }, { ad: 'M', gogus: r(96, 101) },
      { ad: 'L', gogus: r(101, 106) }, { ad: 'XL', gogus: r(106, 111) }, { ad: 'XXL', gogus: r(111, 116) },
    ],
  },
  {
    id: 'asos-e-gomlek', marka: 'ASOS', cins: 'e', tur: 'gomlek', dogrulandi: true, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.asos.com/discover/size-charts/men/', not: 'Gömlekte yaka (boyun çevresi) belirleyicidir. ASOS\'un gömlek sayfası daha geniş yaka değerleri veriyor (S 39,5, M 41,5 cm); ürün sayfasına da bak.',
    bedenler: [
      { ad: 'S', boyun: r(38), gogus: r(91, 96) }, { ad: 'M', boyun: r(41), gogus: r(96, 101) }, { ad: 'L', boyun: r(43), gogus: r(101, 106) },
      { ad: 'XL', boyun: r(44), gogus: r(106, 111) }, { ad: 'XXL', boyun: r(46), gogus: r(111, 116) },
    ],
  },
  {
    id: 'asos-e-dis', marka: 'ASOS', cins: 'e', tur: 'dis', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.asos.com/discover/size-charts/men/jackets-coats/', not: 'ASOS erkek mont ve ceket (2026 arşiv kopyası); üst tablosuyla aynı.',
    bedenler: ASOS_E,
  },
  {
    id: 'asos-e-takim', marka: 'ASOS', cins: 'e', tur: 'takim', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.asos.com/discover/size-charts/men/suits-tailoring/',
    not: 'ASOS takım ceketi: beden = göğüs (inç); 38 ≈ AB 48. Kısa, normal ve uzun boy seçenekli. Pantolonu jean/pantolon tablosundan seç.',
    bedenler: sutunlu(['32', '34', '36', '38', '40', '42', '44', '46'], { gogus: [81, 86, 91, 96, 101, 106, 111, 116] }),
  },
  ...turlere('asos-e', ['pantolon', 'jean'], {
    marka: 'ASOS', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.asos.com/discover/size-charts/men/jeans-trousers/',
    not: 'ASOS erkek jean ve pantolon: bel tek değer (W inç), kalça verilmemiş. İç boy: kısa 76, normal 81, uzun 86 cm.',
  }, ASOS_E_W.map(([w, b]) => ({ ad: `W${w}`, bel: r(b) })), { jean: { boylar: ASOS_BOYLAR } }),
  ...turlere('asos-k', ['ust', 'dis', 'takim'], {
    marka: 'ASOS', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.asos.com/discover/size-charts/women/tshirts-tops/',
    not: 'ASOS kadın (2026 arşiv kopyası); UK 20–30 "Curve" serisinden. AB = UK + 28. Üst, mont ve takım sayfalarında aynı tablo.',
  }, ASOS_K),
  ...turlere('asos-k', ['pantolon'], {
    marka: 'ASOS', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.asos.com/discover/size-charts/women/suits-tailoring/',
    not: 'ASOS kadın alt giyim (2026 arşiv kopyası); kalça bel çizgisinin 20 cm altından. İç boy: kısa 76, normal 81, uzun 86 cm.',
  }, ASOS_K_ALT),
  // ---------- Mango (yaklaşık) ----------
  {
    id: 'mango-e-ust', marka: 'Mango', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://shop.mango.com/tr/tr/yardim/beden-rehberi', not: 'Arama özetinden; mango.com beden rehberiyle doğrulanmalı. En büyük beden XXL.',
    bedenler: [
      { ad: 'S', gogus: r(95), bel: r(80) }, { ad: 'M', gogus: r(101), bel: r(84) }, { ad: 'L', gogus: r(107), bel: r(90) },
      { ad: 'XL', gogus: r(113), bel: r(97) }, { ad: 'XXL', gogus: r(117), bel: r(101) },
    ],
  },
  // ---------- LC Waikiki (resmî) ----------
  // lcw-e-ust ve lcw-e-pantolon 30 Kasım derlemesi; resmî tablo (LCW_E) sınamalar güncellenince bunların yerine geçmeli
  {
    id: 'lcw-e-ust', marka: 'LC Waikiki', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/lc-waikiki',
    not: 'Nominal göğüs ölçüleri (TR 28–42). Resmî lcw.com tablosu XS–L\'de daha küçük göğüs veriyor (XS 86, S 92, M 98), XL ve üstü aynı; ürün sayfasına da bak.',
    bedenler: [
      { ad: 'XS', no: 28, gogus: r(92) }, { ad: 'S', no: 30, gogus: r(96) }, { ad: 'M', no: 32, gogus: r(100) }, { ad: 'L', no: 34, gogus: r(104) },
      { ad: 'XL', no: 36, gogus: r(110) }, { ad: '2XL', no: 38, gogus: r(118) }, { ad: '3XL', no: 40, gogus: r(126) }, { ad: '4XL', no: 42, gogus: r(134) },
    ],
  },
  {
    id: 'lcw-e-pantolon', marka: 'LC Waikiki', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/lc-waikiki', not: 'Pantolon, jean ve şort için aynı tablo; iç boy verilmemiş. Resmî lcw.com tablosunda bel 83–136, basen 93–138 (XS–5XL).',
    bedenler: [
      { ad: 'XS (46)', bel: r(78, 80), kalca: r(94) }, { ad: 'S (48)', bel: r(82, 84), kalca: r(98) }, { ad: 'M (50)', bel: r(88, 90), kalca: r(102) },
      { ad: 'L (52)', bel: r(92, 94), kalca: r(106) }, { ad: 'XL (54)', bel: r(98, 100), kalca: r(112) }, { ad: '2XL (56)', bel: r(104, 106), kalca: r(117) },
      { ad: '3XL (58)', bel: r(110, 112), kalca: r(121) }, { ad: '4XL (60)', bel: r(116, 118), kalca: r(125) }, { ad: '5XL (62)', bel: r(122, 124), kalca: r(129) },
    ],
  },
  ...turlere('lcw-e', ['gomlek', 'dis', 'takim'], {
    marka: 'LC Waikiki', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.lcw.com/statik/beden-tablosu',
    not: 'LCW resmî erkek beden tablosu (TR 46–62); gömlek, ceket, mont ve takım ürünleri aynı tabloyu açıyor. Nominal ölçüler; sınır komşu bedenlerin ortası.',
  }, LCW_E),
  ...turlere('lcw-k', ['ust', 'gomlek', 'dis', 'pantolon', 'jean'], {
    marka: 'LC Waikiki', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.lcw.com/statik/beden-tablosu',
    not: 'LCW kadın beden tablosu (TR 32–54); gömlek ve jean ürünleri de bu tabloyu açıyor (jean W numarası için ayrı cm yok). İç boy 73–76 cm.',
  }, LCW_K),
  // ---------- Koton ----------
  // koton-e-ust/gomlek/pantolon 30 Kasım derlemesi; resmî tablo (KOTON_E_UST/ALT) sınamalar güncellenince yerlerine geçmeli
  {
    id: 'koton-e-ust', marka: 'Koton', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/koton', not: 'Koton aynı harfte LCW\'den küçük kalıp (4 cm adım). Resmî koton.com tablosu: göğüs aynı, bel 73–105 (3 cm geniş), yaka 34,5–46,5.',
    bedenler: [
      { ad: 'XXS', gogus: r(88), bel: r(70) }, { ad: 'XS', gogus: r(92), bel: r(74) }, { ad: 'S', gogus: r(96), bel: r(78) },
      { ad: 'M', gogus: r(100), bel: r(82) }, { ad: 'L', gogus: r(104), bel: r(86) }, { ad: 'XL', gogus: r(108), bel: r(90) },
      { ad: '2XL', gogus: r(112), bel: r(94) }, { ad: '3XL', gogus: r(116), bel: r(98) }, { ad: '4XL', gogus: r(120), bel: r(102) },
    ],
  },
  {
    id: 'koton-e-gomlek', marka: 'Koton', cins: 'e', tur: 'gomlek', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/koton', not: 'Yaka (boyun) sütunu üst tablodan.',
    bedenler: [
      { ad: 'XXS', boyun: r(33, 34), gogus: r(88) }, { ad: 'XS', boyun: r(35, 36), gogus: r(92) }, { ad: 'S', boyun: r(37, 38), gogus: r(96) },
      { ad: 'M', boyun: r(39, 40), gogus: r(100) }, { ad: 'L', boyun: r(41, 42), gogus: r(104) }, { ad: 'XL', boyun: r(43, 44), gogus: r(108) },
      { ad: '2XL', boyun: r(45, 46), gogus: r(112) }, { ad: '3XL', boyun: r(47, 48), gogus: r(116) }, { ad: '4XL', boyun: r(49, 50), gogus: r(120) },
    ],
  },
  {
    id: 'koton-e-pantolon', marka: 'Koton', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/koton', not: 'Pantolon numarası bele göre (36–52). Resmî koton.com tablosunda bel 73–105, kalça aynı.',
    bedenler: [
      { ad: '36', bel: r(76), kalca: r(90) }, { ad: '38', bel: r(80), kalca: r(94) }, { ad: '40', bel: r(84), kalca: r(98) },
      { ad: '42', bel: r(88), kalca: r(102) }, { ad: '44', bel: r(92), kalca: r(106) }, { ad: '46', bel: r(96), kalca: r(110) },
      { ad: '48', bel: r(100), kalca: r(114) }, { ad: '50', bel: r(104), kalca: r(118) }, { ad: '52', bel: r(108), kalca: r(122) },
    ],
  },
  ...turlere('koton-e', ['dis'], {
    marka: 'Koton', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton erkek üst giyim (ürün sayfasındaki "Beden Tablosu" görseli; ±2 cm). Ceket ve mont aynı tabloyu kullanıyor.',
  }, KOTON_E_UST),
  {
    id: 'koton-e-jean', marka: 'Koton', cins: 'e', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton erkek denim alt (ürün sayfasındaki görsel). Bacak boyu: L30 76, L32 81, L34 86 cm.',
    boylar: KOTON_BOYLAR,
    bedenler: sutunlu([29, 30, 31, 32, 33, 34, 36, 38, 40].map((w) => `W${w}`), {
      bel: [79, 81, 83, 85, 87, 89, 93, 97, 101], kalca: [96, 98, 100, 102, 104, 106, 110, 114, 118],
    }),
  },
  ...turlere('koton-k', ['ust', 'gomlek', 'dis'], {
    marka: 'Koton', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton kadın üst giyim (ürün sayfasındaki görsel; ±2 cm). Denim üst tablosu biraz farklı.',
  }, KOTON_K_UST),
  ...turlere('koton-k', ['pantolon'], {
    marka: 'Koton', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton kadın alt giyim (TR 32–48); iç boy 75 cm.',
  }, KOTON_K_ALT),
  {
    id: 'koton-k-jean', marka: 'Koton', cins: 'k', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton kadın denim alt (ürün sayfasındaki görsel). Bacak boyu: L30 76, L32 81, L34 86 cm.',
    boylar: KOTON_BOYLAR,
    bedenler: sutunlu([25, 26, 27, 28, 29, 30, 31, 32, 33].map((w) => `W${w}`), {
      bel: [60, 64, 68, 72, 76, 82, 88, 94, 100], kalca: [87, 91, 95, 99, 103, 107, 113, 119, 125],
    }),
  },
  // ---------- Mavi ----------
  // mavi-e-jean 30 Kasım derlemesi; resmî mavi.com tablosu sınamalar güncellenince yerine geçmeli
  {
    id: 'mavi-e-jean', marka: 'Mavi', cins: 'e', tur: 'jean', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/mavi',
    not: 'W bel (inç). L iç boy: L30 ≈ 76 cm, L32 ≈ 81 cm, L34 ≈ 86 cm (inç çevirisi). Resmî mavi.com tablosu W28–W50, bel 72–126 cm, kalça ve L30–L40 boy veriyor.',
    boylar: [{ ad: 'L30', inc: 30, icBacak: r(74, 79) }, { ad: 'L32', inc: 32, icBacak: r(79, 84) }, { ad: 'L34', inc: 34, icBacak: r(84, 89) }, { ad: 'L36', inc: 36, icBacak: r(89, 94) }],
    bedenler: [
      { ad: 'W28', inc: { bel: 28 }, bel: r(71) }, { ad: 'W29', inc: { bel: 29 }, bel: r(74) }, { ad: 'W30', inc: { bel: 30 }, bel: r(76) },
      { ad: 'W31', inc: { bel: 31 }, bel: r(79) }, { ad: 'W32', inc: { bel: 32 }, bel: r(81) }, { ad: 'W33', inc: { bel: 33 }, bel: r(84) },
      { ad: 'W34', inc: { bel: 34 }, bel: r(86) }, { ad: 'W36', inc: { bel: 36 }, bel: r(91) }, { ad: 'W38', inc: { bel: 38 }, bel: r(96) },
      { ad: 'W40', inc: { bel: 40 }, bel: r(101) }, { ad: 'W42', inc: { bel: 42 }, bel: r(106) }, { ad: 'W44', inc: { bel: 44 }, bel: r(111) },
    ],
  },
  ...turlere('mavi-e', ['ust', 'pantolon'], {
    marka: 'Mavi', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.mavi.com/beden-tablosu',
    not: 'Mavi "Erkek Üstler ve Pantolonlar" tablosu (nominal).',
  }, MAVI_E),
  ...turlere('mavi-k', ['ust', 'pantolon'], {
    marka: 'Mavi', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.mavi.com/beden-tablosu',
    not: 'Mavi "Kadın Üstler ve Pantolonlar" tablosu (nominal).',
  }, MAVI_K),
  {
    id: 'mavi-k-jean', marka: 'Mavi', cins: 'k', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.mavi.com/beden-tablosu',
    not: 'Mavi kadın jean (W22–W42; TR 32–52). Boy (iç bacak): L26 66, L28 71, L30 76, L32 81, L34 86, L36 91, L38 96,5 cm.',
    boylar: [[26, 66], [28, 71], [30, 76], [32, 81], [34, 86], [36, 91], [38, 96.5]].map(([l, c]) => ({ ad: `L${l}`, icBacak: r(c) })),
    bedenler: sutunlu([22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38, 40, 42].map((w) => `W${w}`), {
      bel: [[52, 54], [54, 56], [57, 59], [60, 62], [62, 64], [65, 67], [67, 69], [70, 72], [72, 74], [75, 77], [77, 79], [80, 82], [83, 85], [86, 88], 88, 93, 97, 102],
      kalca: [[81, 83], [83, 85], [85, 87], [88, 90], [90, 92], [92, 95], [96, 98], [98, 100], [101, 103], [103, 105], [106, 108], [108, 110], [111, 113], [113, 115], 117, 122, 127, 132],
    }),
  },
  // ---------- DeFacto (markanın Trendyol mağazası; defacto.com.tr otomatik erişime kapalı) ----------
  ...turlere('defacto-e', ['ust', 'dis', 'pantolon'], {
    marka: 'DeFacto', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www.trendyol.com/defacto/100-pamuk-regular-fit-flanel-gomlek-f9043ax26sp-p-1089066075',
    not: 'DeFacto\'nun kendi Trendyol mağazasındaki genel erkek tablosu (looksize ile aynı); numara TR alt giyim numarası. Yaka ve iç boy yok. defacto.com.tr ile doğrulanmalı.',
  }, DEFACTO_E),
  ...turlere('defacto-k', ['ust', 'dis', 'pantolon'], {
    marka: 'DeFacto', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'https://www.trendyol.com/defacto/100-pamuk-regular-fit-flanel-gomlek-f9043ax26sp-p-1089066075',
    not: 'DeFacto\'nun kendi Trendyol mağazasındaki genel kadın tablosu (TR 32–50; looksize ile aynı). defacto.com.tr ile doğrulanmalı.',
  }, DEFACTO_K),
  // ---------- Trendyol Collection (resmî) ----------
  ...turlere('trendyol-e', ['ust', 'gomlek', 'dis'], {
    marka: 'Trendyol Collection', cins: 'e', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.trendyol-milla.com/trendyolmilla-man/acik-mavi-normal-kalip-regular-fit-gabardin-dokulu-kolay-utulenir-erkek-dokuma-gomlek-tmnss26go00006-p-1077433857',
    not: 'Trendyol erkek üst giyim ve dış giyim (ürün sayfasındaki tablo görseli; "çıplak beden ölçüsü").',
  }, TY_E_UST),
  ...turlere('trendyol-e', ['pantolon'], {
    marka: 'Trendyol Collection', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.trendyol-milla.com/trendyolmilla-man/',
    not: 'Trendyol erkek alt giyim (pantolon, şort, eşofman); iç boy 81 cm (L32).',
  }, TY_E_ALT),
  {
    id: 'trendyol-e-jean', marka: 'Trendyol Collection', cins: 'e', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.trendyol-milla.com/trendyolmilla-man/',
    not: 'Trendyol erkek jean (tablo görseli). Kaynakta W28 ve W29 kalçası aynı, W33 ile W34 arasında belde sıçrama var.',
    boylar: [[28, 68, 72], [30, 72, 76], [32, 77, 81], [34, 82, 86], [36, 87, 91]].map(([l, a, b]) => ({ ad: `L${l}`, icBacak: r(a, b) })),
    bedenler: TY_E_JEAN,
  },
  ...turlere('trendyol-k', ['ust', 'gomlek', 'dis', 'takim'], {
    marka: 'Trendyol Collection', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.trendyol-milla.com/trendyolmilla/',
    not: 'Trendyol kadın üst giyim (bluz, gömlek, kaban ve blazer ürünlerinde aynı görsel).',
  }, TY_K),
  ...turlere('trendyol-k', ['pantolon', 'jean'], {
    marka: 'Trendyol Collection', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.trendyol-milla.com/trendyolmilla/',
    not: 'Trendyol kadın alt giyim (pantolon ve jean aynı görsel; "çıplak beden ölçüsü"). Jean TR numarasıyla; iç boy verilmemiş.',
  }, TY_K_ALT),
  // ---------- U.S. Polo Assn. (resmî) ----------
  ...turlere('uspa-e', ['ust', 'gomlek', 'dis'], {
    marka: 'U.S. Polo Assn.', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://tr.uspoloassn.com/erkek-acik-mavi-uzun-kollu-basic-gomlek-50332397-vr003-1/',
    not: 'U.S. Polo Assn. erkek "üst grup" tablosu (gömlek ve dış giyim için de); ölçüm iç giyim üzerinden, nominal.',
  }, USPA_E_UST),
  ...turlere('uspa-e', ['pantolon'], {
    marka: 'U.S. Polo Assn.', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://tr.uspoloassn.com/erkek-acik-mavi-uzun-kollu-basic-gomlek-50332397-vr003-1/',
    not: 'U.S. Polo Assn. erkek örme alt (eşofman); iç boy 81–84,5 cm. Kumaş pantolon W numarasıyla: jean tablosuna bak.',
  }, USPA_E_ALT),
  {
    id: 'uspa-e-jean', marka: 'U.S. Polo Assn.', cins: 'e', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://tr.uspoloassn.com/erkek-acik-mavi-uzun-kollu-basic-gomlek-50332397-vr003-1/',
    not: 'U.S. Polo Assn. "Pantolon" sekmesi (W/L; jean ve kumaş pantolon); kalça verilmemiş. L = iç boy inç.',
    boylar: jeanLBoylari([28, 29, 30, 31, 32, 33, 34, 35, 36]),
    bedenler: sutunlu([28, 29, 30, 31, 32, 33, 34, 36, 38, 40, 42].map((w) => `W${w}`), { bel: [79, 81.5, 84, 86.5, 89, 91.5, 94, 99, 104, 109, 114.5] }),
  },
  ...turlere('uspa-k', ['ust', 'gomlek', 'dis'], {
    marka: 'U.S. Polo Assn.', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://tr.uspoloassn.com/erkek-acik-mavi-uzun-kollu-basic-gomlek-50332397-vr003-1/',
    not: 'U.S. Polo Assn. kadın "üst grup" tablosu (nominal).',
  }, USPA_K_UST),
  ...turlere('uspa-k', ['pantolon', 'jean'], {
    marka: 'U.S. Polo Assn.', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://tr.uspoloassn.com/erkek-acik-mavi-uzun-kollu-basic-gomlek-50332397-vr003-1/',
    not: 'U.S. Polo Assn. kadın "alt grup" tablosu (pantolon ve jean); iç boy 76,5–81 cm.',
  }, USPA_K_ALT),
  // ---------- Jack & Jones (resmî; yalnız erkek) ----------
  ...turlere('jj-e', ['ust', 'dis'], {
    marka: 'Jack & Jones', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.jackjones.com/en-gb/content/size-guide',
    not: 'Jack & Jones "body measurements" (üst ve mont aynı); 3XL–8XL Plus serisi jackjones.com.tr tablosundan.',
  }, JJ_E_UST),
  {
    id: 'jj-e-gomlek', marka: 'Jack & Jones', cins: 'e', tur: 'gomlek', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.jackjones.com/en-gb/content/size-guide',
    not: 'Yaka, sayfadaki gömlek dönüşüm tablosundan (AB yaka numarası, cm); göğüs üst tablosundan.',
    bedenler: sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL'], { boyun: [39, 40, 41, 42, 44, 46], gogus: [92, 96, 100, 104, 112, 120] }),
  },
  ...turlere('jj-e', ['pantolon', 'jean'], {
    marka: 'Jack & Jones', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.jackjones.com/en-gb/content/size-guide',
    not: 'Jack & Jones alt giyim (W28–W38; W40–W56 Plus serisi jackjones.com.tr tablosundan). İç bacak L32 = 81 cm.',
  }, JJ_E_ALT),
  {
    id: 'jj-e-takim', marka: 'Jack & Jones', cins: 'e', tur: 'takim', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.jackjones.com/en-gb/content/size-guide',
    not: 'Jack & Jones takım (normal boy, AB 44–60); uzun boy 86–118 numaralı, ölçüleri aynı, iç bacak 4 cm uzun.',
    bedenler: sutunlu(['44', '46', '48', '50', '52', '54', '56', '58', '60'], {
      gogus: [88, 92, 96, 100, 104, 108, 112, 116, 120], bel: [75, 79, 83, 87, 91, 95, 99, 103, 107],
    }),
  },
  // ---------- Puma (resmî, au.puma.com) ----------
  ...turlere('puma-e', ['ust', 'dis', 'pantolon'], {
    marka: 'Puma', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://au.puma.com/au/en/help/size-guide',
    not: 'Puma erkek vücut ölçüleri (172–185 cm boy için); üst, mont ve alt giyimde tek tablo. Kalça = alçak kalça. İç boy yok.',
  }, PUMA_E),
  ...turlere('puma-k', ['ust', 'dis', 'pantolon'], {
    marka: 'Puma', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://au.puma.com/au/en/help/size-guide',
    not: 'Puma kadın vücut ölçüleri; üst, mont ve alt giyimde tek tablo. Kalça = alçak kalça.',
  }, PUMA_K),
  // ---------- Decathlon (resmî ABD sitesi, inç) ----------
  ...turlere('decathlon-e', ['ust', 'dis'], {
    marka: 'Decathlon', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.decathlon.com/pages/size-guide',
    not: 'Decathlon genel erkek tablosu (iç markalar: Kiprun, Domyos, Quechua…); ürüne göre değişebilir, ürün sayfasına bak.',
  }, DEC_E_UST),
  ...turlere('decathlon-e', ['pantolon'], {
    marka: 'Decathlon', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.decathlon.com/pages/size-guide',
    not: 'Decathlon genel erkek alt giyim tablosu; kalça = alçak kalça.',
  }, DEC_E_ALT),
  ...turlere('decathlon-k', ['ust', 'dis'], {
    marka: 'Decathlon', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.decathlon.com/pages/size-guide',
    not: 'Decathlon genel kadın tablosu; ürüne göre değişebilir, ürün sayfasına bak.',
  }, DEC_K_UST),
  ...turlere('decathlon-k', ['pantolon'], {
    marka: 'Decathlon', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.decathlon.com/pages/size-guide',
    not: 'Decathlon genel kadın alt giyim tablosu; kalça = alçak kalça.',
  }, DEC_K_ALT),
  // ---------- Uniqlo (resmî) ----------
  ...turlere('uniqlo-e', ['ust', 'dis'], {
    marka: 'Uniqlo', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.uniqlo.com/uk/en/size/dimension_men.html',
    not: 'Uniqlo "Nude Dimensions" genel tablo; aralıklar bilerek biner (ikisi de olur). 4XL\'in göğüs değeri yok.',
  }, UNIQLO_E),
  {
    id: 'uniqlo-e-jean', marka: 'Uniqlo', cins: 'e', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.uniqlo.com/uk/en/size/dimension_men.html',
    not: 'Uniqlo bel numaralı pantolon ve jean (sayfadaki inç değerinin cm karşılığı). Kalça ve iç boy ürüne göre.',
    bedenler: sutunlu([27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 40, 42, 44, 46, 48].map((w) => `W${w}`), {
      bel: [68.5, 71, 73.5, 76, 78.5, 81.5, 84, 86.5, 89, 91.5, 94, 96.5, 101.5, 106.5, 112, 117, 122],
    }),
  },
  ...turlere('uniqlo-k', ['ust', 'dis', 'pantolon'], {
    marka: 'Uniqlo', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.uniqlo.com/uk/en/size/dimension_women.html',
    not: 'Uniqlo kadın "Nude Dimensions" (Sonbahar/Kış 2025 tablosu); aralıklar bilerek biner.',
  }, UNIQLO_K),
  {
    id: 'uniqlo-k-jean', marka: 'Uniqlo', cins: 'k', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.uniqlo.com/uk/en/size/dimension_women.html',
    not: 'Uniqlo kadın bel numaralı pantolon ve jean (sayfadaki inç değerinin cm karşılığı).',
    bedenler: sutunlu([21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37].map((w) => `W${w}`), {
      bel: [53.5, 56, 58.5, 61, 63.5, 66, 68.5, 71, 73.5, 76, 78.5, 81.5, 84, 86.5, 89, 91.5, 94],
    }),
  },
  // ---------- Levi's (resmî Türkiye sitesi) ----------
  {
    id: 'levis-e-jean', marka: "Levi's", cins: 'e', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.levis.com.tr/online/beden-tablosu',
    not: 'Levi\'s erkek alt giyim (W26–W60). Kalça, sitede "arka" sütunu (levi.pt "hip"). L numarası iç bacak değil, boya göre: L30 ≈ 168–173, L32 ≈ 173–183, L34 ≈ 183–193 cm boy.',
    bedenler: LEVIS_E_JEAN,
  },
  ...turlere('levis-e', ['ust', 'gomlek'], {
    marka: "Levi's", cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.levis.com.tr/online/beden-tablosu',
    not: 'Levi\'s erkek üst giyim (XS–XL Türkiye sitesi; XXL–6XL büyük beden tablosu levi.pt/en/sizes, TR sitesinde o tablo bozuk).',
  }, LEVIS_E_UST),
  {
    id: 'levis-k-jean', marka: "Levi's", cins: 'k', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.levis.com.tr/online/beden-tablosu',
    not: 'Levi\'s kadın alt giyim (W23–W35, nominal; levis.co.nz ile aynı). Boy: 1,64–1,74 m boyda skinny için L30–32, düz kesim için L32–34.',
    bedenler: LEVIS_K_JEAN,
  },
  {
    id: 'levis-k-ust', marka: "Levi's", cins: 'k', tur: 'ust', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.levis.com.tr/online/beden-tablosu',
    not: 'Levi\'s kadın üst giyim (nominal). Artı beden 14–24 ayrı tabloda.',
    bedenler: LEVIS_K_UST,
  },
  // ---------- Bershka, Massimo Dutti, Pull&Bear (yaklaşık; Inditex tabloları yalnız ürün sayfasında) ----------
  ...turlere('bershka-e', ['ust', 'gomlek', 'dis', 'pantolon'], {
    marka: 'Bershka', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/bershka',
    not: 'Üçüncü taraf derlemesi (nominal; en büyük XL). Erkek jean tablosu kaynakta hatalı (iki W aynı bel), alınmadı.',
  }, BERSHKA_E),
  ...turlere('bershka-k', ['ust', 'gomlek', 'dis'], {
    marka: 'Bershka', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/bershka',
    not: 'Üçüncü taraf derlemesi (nominal; en büyük XL).',
  }, BERSHKA_K),
  {
    id: 'bershka-k-pantolon', marka: 'Bershka', cins: 'k', tur: 'pantolon', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/bershka', not: 'Üçüncü taraf derlemesi (AB 32–44).',
    bedenler: sutunlu(['32', '34', '36', '38', '40', '42', '44'], { bel: [58, 62, 66, 71, 76, 81, 86], kalca: [86, 90, 94, 99, 104, 110, 115] }),
  },
  {
    id: 'bershka-k-jean', marka: 'Bershka', cins: 'k', tur: 'jean', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/bershka', not: 'Üçüncü taraf derlemesi (AB 32–48).',
    bedenler: sutunlu(['32', '34', '36', '38', '40', '42', '44', '46', '48'], {
      bel: [58, 62, 66, 71, 76, 81, 86, 91, 96], kalca: [86, 90, 94, 99, 104, 110, 116, 122, 128],
    }),
  },
  ...turlere('md-e', ['ust', 'dis'], {
    marka: 'Massimo Dutti', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/massimo-dutti',
    not: 'Üçüncü taraf derlemesi (AB 44–58, nominal göğüs).',
  }, sutunlu(['44', '46', '48', '50', '52', '54', '56', '58'], { gogus: [90, 94, 98, 102, 106, 110, 114, 118] })),
  {
    id: 'md-e-gomlek', marka: 'Massimo Dutti', cins: 'e', tur: 'gomlek', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/massimo-dutti', not: 'Üçüncü taraf derlemesi; gömlek beden = yaka (cm).',
    bedenler: sutunlu(['37', '38', '39', '40', '41', '42', '43', '44', '45'], { boyun: [37, 38, 39, 40, 41, 42, 43, 44, 45] }),
  },
  {
    id: 'md-e-pantolon', marka: 'Massimo Dutti', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/massimo-dutti', not: 'Üçüncü taraf derlemesi (AB 38–50 = W30–W40); kalça verilmemiş.',
    bedenler: sutunlu(['38', '40', '42', '44', '46', '48', '50'], { bel: [80, 84, 88, 92, 96, 100, 104] }),
  },
  {
    id: 'md-e-jean', marka: 'Massimo Dutti', cins: 'e', tur: 'jean', dogrulandi: false, tarih: Y,
    kaynak: 'https://www.looksize.com/brand-size-chart/massimo-dutti', not: 'Üçüncü taraf derlemesi; kalça ve iç boy verilmemiş.',
    bedenler: sutunlu([30, 31, 32, 34, 36, 38, 40].map((w) => `W${w}`), { bel: [76, 80, 84, 88, 92, 96, 100] }),
  },
  ...turlere('md-k', ['ust', 'gomlek', 'dis', 'takim', 'pantolon', 'jean'], {
    marka: 'Massimo Dutti', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/massimo-dutti',
    not: 'Üçüncü taraf derlemesi (AB 34–46, nominal); üst, takım ve alt giyimde aynı tablo.',
  }, MD_K),
  ...turlere('pb-e', ['pantolon', 'jean'], {
    marka: 'Pull&Bear', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/pull-and-bear',
    not: 'Üçüncü taraf derlemesi (AB 34–50, yalnız bel). Üst giyim tabloları kaynakta tutarsız olduğu için alınmadı.',
  }, PB_E),
  ...turlere('pb-k', ['pantolon', 'jean'], {
    marka: 'Pull&Bear', cins: 'k', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/pull-and-bear',
    not: 'Üçüncü taraf derlemesi (AB 32–48). Üst giyim tabloları kaynakta tutarsız olduğu için alınmadı.',
  }, PB_K),
  // ---------- EN 13402-3 (Avrupa standardı) ----------
  {
    id: 'en13402-e-ust', marka: 'EN 13402 (Avrupa standardı)', cins: 'e', tur: 'ust', dogrulandi: true, tarih: KONTROL_TARIHI, standart: true,
    kaynak: 'https://en.wikipedia.org/wiki/EN_13402',
    not: 'Etikette göğüs ölçüsü yazan ürünler için. Nominal göğüs; büyüklerde adım 6 cm.',
    bedenler: [84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 126, 132, 138, 144].map((g) => ({ ad: String(g), gogus: r(g), bel: r(g - 12) })),
  },
  {
    id: 'en13402-k-ust', marka: 'EN 13402 (Avrupa standardı)', cins: 'k', tur: 'ust', dogrulandi: true, tarih: Y, standart: true,
    kaynak: 'https://en.wikipedia.org/wiki/EN_13402',
    not: 'Kadın standart bedenleri (drop −16): etikette göğüs ölçüsü yazan ürünler için. Adım 4 cm, büyüklerde 6 cm.',
    bedenler: sec(EN_K, ['gogus', 'bel']),
  },
  {
    id: 'en13402-k-pantolon', marka: 'EN 13402 (Avrupa standardı)', cins: 'k', tur: 'pantolon', dogrulandi: true, tarih: Y, standart: true,
    kaynak: 'https://en.wikipedia.org/wiki/EN_13402',
    not: 'Kadın standart bedenleri (drop −16); etikette kalça ölçüsü yazan ürünler için. Kalçada adım 4 cm, büyüklerde 5 cm.',
    bedenler: sec(EN_K, ['bel', 'kalca']).map((b, i) => ({ ...b, ad: String(EN_K_KALCA[i]) })),
  },
  // ---------- Türkiye genel (harf ↔ numara) ----------
  {
    id: 'tr-e-ust', marka: 'Türkiye genel', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI, standart: true,
    kaynak: 'https://www.sorubak.com/blog/kac-kilo-kac-beden-giyer-kac-beden-oldugunu-ogren.html',
    not: 'Yerli markaların çoğunun kullandığı genel tablo (yaklaşık). Takım elbise numarası ≈ göğsün yarısı.',
    bedenler: [
      { ad: 'XS (46)', gogus: r(92), bel: r(82) }, { ad: 'S (48)', gogus: r(96), bel: r(86) }, { ad: 'M (50)', gogus: r(100), bel: r(90) },
      { ad: 'L (52)', gogus: r(104), bel: r(94) }, { ad: 'XL (54)', gogus: r(110), bel: r(100) }, { ad: 'XXL (56)', gogus: r(118), bel: r(108) },
      { ad: '3XL (58)', gogus: r(126), bel: r(116) }, { ad: '4XL (60)', gogus: r(134), bel: r(124) },
    ],
  },
  // F0.9 (PLAN_BEDEN2 s4, PANTOLON_REHBERI §2): marka tablosu yoksa "Türkiye genel (yaklaşık)". Boşluklar orta noktadan bölünür.
  {
    id: 'tr-e-jean', marka: 'Türkiye genel', cins: 'e', tur: 'jean', dogrulandi: false, tarih: '2026-12-03', standart: true, ortaNokta: true,
    kaynak: 'docs/tasarim/yeni/PANTOLON_REHBERI.md §2',
    not: 'Türkiye genel jean W (yaklaşık). W44 ve W46 aynı 5 cm adımla eklendi. Marka tablosu her zaman önce gelir.',
    boylar: jeanLBoylari(),
    bedenler: [[30, 78], [32, 83], [34, 88], [36, 93], [38, 98], [40, 103], [42, 108], [44, 113], [46, 118]].map(([w, alt]) => ({ ad: `W${w}`, bel: r(alt, alt + 3) })),
  },
  {
    id: 'tr-e-kumas', marka: 'Türkiye genel', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: '2026-12-03', standart: true, ortaNokta: true,
    kaynak: 'docs/tasarim/yeni/PANTOLON_REHBERI.md §2',
    not: 'Kumaş ve chino pantolon, TR numara ≈ W + 16 (yaklaşık). Bel aralıkları genel jean tablosuyla aynı.',
    bedenler: [[30, 78], [32, 83], [34, 88], [36, 93], [38, 98], [40, 103], [42, 108], [44, 113], [46, 118]].map(([w, alt]) => ({ ad: `${w + 16} (W${w})`, bel: r(alt, alt + 3) })),
  },
  {
    id: 'tr-e-takim', marka: 'Türkiye genel', cins: 'e', tur: 'takim', dogrulandi: false, tarih: KONTROL_TARIHI, standart: true,
    kaynak: 'https://en.wikipedia.org/wiki/EN_13402',
    not: 'Ceket numarası ≈ göğüs ÷ 2; pantolon beli ≈ göğüs − 12 cm (drop 6). Büyük beden ve "drop 4/N" kalıplarında bel daha geniştir; mağazada pantolonu ayrıca dene.',
    bedenler: [44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66].map((n) => ({ ad: String(n), gogus: r(n * 2 - 2, n * 2 + 2), bel: r(n * 2 - 14, n * 2 - 10) })),
  },
  ...turlere('tr-k', ['ust', 'pantolon'], {
    marka: 'Türkiye genel', cins: 'k', dogrulandi: false, tarih: Y, standart: true, kaynak: 'https://www.sorubak.com/blog/?p=82115',
    not: 'Yerli markaların çoğunun kullandığı genel kadın tablosu (yaklaşık; harf ↔ TR numara 32–48). Marka tablosu her zaman önce gelir.',
  }, TR_K),
];
