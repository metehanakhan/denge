// Beden tabloları — VÜCUT ölçüsü (giysi ölçüsü değil), santimetre.
// Yapı: { id, marka, cins: 'e'|'k', tur: ust|gomlek|dis|pantolon|jean|takim|elbise, kaynak, tarih, dogrulandi, not, bedenler: [{ ad, gogus: [alt, üst], ... }] }
// Aralık tek değerse ([92, 92]) tablo nominaldir; motor komşu bedenlerin orta noktasını sınır alır.
// İnç → cm dönüşümü burada, veride yapılır (1 in = 2,54 cm); orijinal inç değerleri `inc` alanında.
// Kaynaklar docs/beden/KAYNAK_TABLOLAR.md; "dogrulandi: false" olanlar ekranda "yaklaşık" etiketiyle gösterilir.
// Markalar tablolarını değiştirir: her tabloda kontrol tarihi var, ürün sayfasındaki tabloya da bakılmalı.
// Sütunlar türe göre seçilir: üst, dış giyim ve takımda göğüs + bel; gömlekte yaka + göğüs; pantolon ve jean'de bel + kalça
// (alt giyimde "bel" sütunu pantolon belidir). Böylece "bir alt bedene kalan" tişörtte kalça, pantolonda göğüs yazmaz.

export const KONTROL_TARIHI = '2026-11-30';
export const KONTROL_TARIHI_24A = '2026-12-23'; // resmî sayfadan yeniden okunan H&M, Adidas, DeFacto, Jack & Jones; yeni Tommy Hilfiger, Mango ve 14 yeni marka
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
// H&M resmî (hm.com beden rehberi, 23 Aralık 2026); sayfa her harfe iki numaranın tek değerini yazar (M: 92 ve 96), sınır komşu
// değerlerin ortasıdır. Erkek 3XL bugünkü sayfada yok, 2023 arşivinden
const HM_E = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  boyun: [[34, 35], [36, 37], [38, 39], [40, 41], [42, 43], [44, 45], [46, 47]],
  gogus: [[78, 86], [86, 94], [94, 102], [102, 110], [110, 118], [118, 126], [126, 134]],
  bel: [[66, 74], [74, 82], [82, 90], [90, 98], [98, 106], [106, 114], [114, 123]],
});
const HM_E_ALT = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  bel: [[66, 74], [74, 82], [82, 90], [90, 98], [98, 106], [106, 114], [114, 123]],
  kalca: [[85.5, 91.5], [91.5, 97.5], [97.5, 103.5], [103.5, 109.5], [109.5, 115.5], [115.5, 121.5], [121.5, 127.5]],
});
const HM_K = sutunlu(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'], {
  gogus: [[74, 82], [82, 90], [90, 98], [98, 107], [107, 119], [119, 131], [131, 143], [143, 155]],
  bel: [[58, 66], [66, 74], [74, 82], [82, 91], [91, 103], [103, 115], [115, 127], [127, 139]],
  kalca: [[82, 90], [90, 98], [98, 106], [106, 114.5], [114.5, 124.5], [124.5, 134.5], [134.5, 144.5], [144.5, 154.5]],
});
// Nike kadın resmî (inç)
const NIKE_K = incSutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '1X', '2X', '3X', '4X'], {
  gogus: [[27.5, 29.5], [29.5, 32.5], [32.5, 35.5], [35.5, 38], [38, 41], [41, 44.5], [44.5, 48.5], [47, 49.5], [49.5, 52], [52, 55], [55, 58]],
  bel: [[21.25, 23.5], [23.5, 26], [26, 29], [29, 31.5], [31.5, 34.5], [34.5, 38.5], [38.5, 42.5], [43, 45.5], [45.5, 49], [49, 53], [53, 57]],
  kalca: [[30.5, 33], [33, 35.5], [35.5, 38.5], [38.5, 41], [41, 44], [44, 47], [47, 50], [51, 54], [54, 57], [57, 61], [61, 65]],
});
// Adidas resmî (adidas.co.uk)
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
// DeFacto: erkek üst markanın Trendyol mağazasındaki görselden; kadın ve erkek alt resmî (defacto.com.tr/statik/beden-rehberi)
const DEFACTO_E = sutunlu(harfNo(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], [28, 30, 32, 34, 36, 38, 40, 42, 44]), {
  gogus: [[87, 89], [93, 95], [99, 101], [105, 107], [112, 114], [120, 122], [128, 130], [136, 138], [144, 147]],
  bel: [[78, 80], [82, 84], [88, 90], [92, 94], [98, 100], [104, 106], [110, 112], [116, 118], [122, 124]],
  kalca: [94, 98, 102, 106, 112, 117, 121, 125, 129],
});
const DEFACTO_K = sutunlu(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], [32, 34, 36, 38, 40, 42, 44, 46, 48, 50]), {
  gogus: [[76, 78], [80, 82], [84, 86], [88, 90], [92, 94], [97, 99], [105, 107], [113, 115], [121, 123], [129, 131]],
  bel: [[58, 60], [62, 64], [66, 68], [70, 72], [74, 76], [79, 81], [87, 89], [95, 97], [103, 105], [111, 113]],
  kalca: [86, 90, 94, 98, 102, 106, 112, 118, 124, 130],
});
// Erkek alt giyim: rehber yalnız bel veriyor, numara başına tek değer
const DEFACTO_E_ALT = sutunlu(harfNo(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], [28, 30, 32, 34, 36, 38, 40, 42, 44]), {
  bel: [82, 86, 90, 94, 98, 102, 106, 110, 114],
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

// Tommy Hilfiger resmî (tr.tommy.com/tommy-hilfiger-erkek-beden-tablosu)
const TH_E = sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
  boyun: [[37, 38], [38, 39], [40, 41], [42, 43], [44, 45], [45, 46], [46, 47]],
  gogus: [[88, 92], [93, 97], [98, 102], [103, 108], [109, 114], [115, 120], [121, 126]],
});
const TH_E_ALT = [[74, 76, 84, 86], [77, 81, 87, 91], [82, 86, 92, 97], [86, 90, 97, 102], [91, 96, 103, 108], [97, 101, 109, 113], [102, 106, 114, 118]];
const thAlt = (adlar) => sutunlu(adlar, { bel: TH_E_ALT.map(([a, b]) => [a, b]), kalca: TH_E_ALT.map(([, , a, b]) => [a, b]) });
// Mango (mangooutlet.com beden rehberi: markanın kendi outlet sayfası, asıl sitesi otomatik erişime kapalı)
const MANGO_K = sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], {
  gogus: [78, 82, 86, 92, 98, 104, 110], bel: [59, 62, 66, 72, 78, 85, 92], kalca: [86, 90, 94, 100, 106, 112, 118],
});

const Y = KONTROL_TARIHI_7A, YA = KONTROL_TARIHI_24A;
const KALCAYA_GORE = { pantolon: { birincil: ['kalca'] } };

const TEMEL = [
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
  ...turlere('hm-e', ['ust', 'gomlek', 'dis', 'takim'], {
    marka: 'H&M', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.hm.com/xk/customer-service/sizeguide/men/',
    not: 'H&M erkek resmî tablosu (üst, gömlek, ceket, blazer); iki numaralı satırlar harf bedende birleştirildi. 3XL bugünkü sayfada yok, 2023 kopyasından. Ürün sayfasındaki tabloya da bak.',
  }, HM_E),
  ...turlere('hm-e', ['pantolon'], {
    marka: 'H&M', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.hm.com/xk/customer-service/sizeguide/men/',
    not: 'H&M erkek pantolon (resmî); kalça = alçak kalça. 3XL 2023 kopyasından. İç boy ≈ 81–85 cm.',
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
    marka: 'H&M', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.hm.com/xk/customer-service/sizeguide/ladies/',
    not: 'H&M kadın resmî tablosu (üst, bluz, ceket, elbise, alt giyim); iki numaralı satırlar harf bedende birleştirildi. Alt giyimde iç boy 78 cm.',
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
  // ---------- Adidas (resmî; adidas.co.uk ve adidas.com/us beden sayfaları) ----------
  {
    id: 'adidas-e-ust', marka: 'Adidas', cins: 'e', tur: 'ust', dogrulandi: true, tarih: YA,
    kaynak: 'https://www.adidas.co.uk/help/size_charts/men-shirts_tops',
    not: 'Adidas kuralı: göğüs ve bel farklı beden gösterirse üstte göğse göre seç.',
    bedenler: [
      { ad: 'XS', gogus: r(83, 86), bel: r(71, 74) }, { ad: 'S', gogus: r(87, 92), bel: r(75, 80) }, { ad: 'M', gogus: r(93, 100), bel: r(81, 88) },
      { ad: 'L', gogus: r(101, 108), bel: r(89, 96) }, { ad: 'XL', gogus: r(109, 118), bel: r(97, 106) }, { ad: '2XL', gogus: r(119, 130), bel: r(107, 119) },
      { ad: '3XL', gogus: r(131, 142), bel: r(120, 132) },
    ],
  },
  {
    id: 'adidas-e-pantolon', marka: 'Adidas', cins: 'e', tur: 'pantolon', dogrulandi: true, tarih: YA,
    kaynak: 'https://www.adidas.com/us/help/size_charts/men-pants_shorts', birincil: ['kalca'],
    not: 'Adidas kuralı: bel ve kalça farklı beden gösterirse altta kalçaya göre seç. İç boy ≈ 81–83 cm.',
    bedenler: [
      { ad: 'XS', bel: r(71, 74), kalca: r(82, 85) }, { ad: 'S', bel: r(75, 80), kalca: r(86, 91) }, { ad: 'M', bel: r(81, 88), kalca: r(92, 99) },
      { ad: 'L', bel: r(89, 96), kalca: r(100, 107) }, { ad: 'XL', bel: r(97, 106), kalca: r(108, 116) }, { ad: '2XL', bel: r(107, 119), kalca: r(117, 125) },
      { ad: '3XL', bel: r(120, 132), kalca: r(126, 135) },
    ],
  },
  {
    id: 'adidas-e-dis', marka: 'Adidas', cins: 'e', tur: 'dis', dogrulandi: true, tarih: YA,
    kaynak: 'https://www.adidas.co.uk/help/size_charts/men-shirts_tops',
    not: 'Adidas üst ve mont için tek tablo kullanıyor. Uzun boylular için "Tall" serisi var.',
    bedenler: sutunlu(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], {
      gogus: [[83, 86], [87, 92], [93, 100], [101, 108], [109, 118], [119, 130], [131, 142]],
      bel: [[71, 74], [75, 80], [81, 88], [89, 96], [97, 106], [107, 119], [120, 132]],
    }),
  },
  ...turlere('adidas-k', ['ust', 'dis', 'pantolon'], {
    marka: 'Adidas', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.adidas.co.uk/help/size_charts/women-shirts_tops',
    not: 'Adidas kadın; 1X–4X büyük beden serisi ayrı. Üst, mont ve tayt/pantolon. Altta kalçaya göre seç. İç boy ≈ 78–80 cm.',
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
  ...turlere('lcw-e', ['ust', 'gomlek', 'dis', 'takim'], {
    marka: 'LC Waikiki', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.lcw.com/statik/beden-tablosu',
    not: 'LCW resmî erkek beden tablosu (TR 46–62); tişört, gömlek, ceket, mont ve takım ürünleri aynı tabloyu açıyor. Nominal ölçüler; sınır komşu bedenlerin ortası.',
  }, LCW_E),
  ...turlere('lcw-e', ['pantolon'], {
    marka: 'LC Waikiki', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.lcw.com/statik/beden-tablosu',
    not: 'LCW resmî erkek tablosunun bel ve basen sütunları (pantolon, jean, şort); iç boy 80–82 cm. Jean W numarası için ayrı cm tablosu yok.',
  }, LCW_E.map((b, i) => ({ ...b, ad: `${b.ad} (${LCW_E_NO[i]})` }))),
  ...turlere('lcw-k', ['ust', 'gomlek', 'dis', 'pantolon', 'jean'], {
    marka: 'LC Waikiki', cins: 'k', dogrulandi: true, tarih: Y, kaynak: 'https://www.lcw.com/statik/beden-tablosu',
    not: 'LCW kadın beden tablosu (TR 32–54); gömlek ve jean ürünleri de bu tabloyu açıyor (jean W numarası için ayrı cm yok). İç boy 73–76 cm.',
  }, LCW_K),
  // ---------- Koton ----------
  ...turlere('koton-e', ['ust', 'gomlek', 'dis'], {
    marka: 'Koton', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton erkek üst giyim (ürün sayfasındaki "Beden Tablosu" görseli; ±2 cm). Gömlek, ceket ve mont aynı tablo; yaka tek değer. Denim üstte bel 4 cm düşük.',
  }, KOTON_E_UST),
  ...turlere('koton-e', ['pantolon'], {
    marka: 'Koton', cins: 'e', dogrulandi: true, tarih: Y, kaynak: 'https://www.koton.com/pamuklu-uzun-kollu-klasik-yaka-slim-fit-gomlek-siyah-4140461-1/',
    not: 'Koton erkek alt giyim (TR 36–52); iç boy 80 cm.',
  }, KOTON_E_ALT),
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
  {
    id: 'mavi-e-jean', marka: 'Mavi', cins: 'e', tur: 'jean', dogrulandi: true, tarih: Y,
    kaynak: 'https://www.mavi.com/beden-tablosu',
    not: 'Mavi erkek jean (W28–W50; TR 38–60). Bel: doğal bel, nominal. Boy (iç bacak): L30 76, L32 81, L34 86, L36 91, L38 96,5, L40 101,5 cm.',
    boylar: [[30, 76], [32, 81], [34, 86], [36, 91], [38, 96.5], [40, 101.5]].map(([l, c]) => ({ ad: `L${l}`, icBacak: r(c) })),
    bedenler: sutunlu([28, 29, 30, 31, 32, 33, 34, 36, 38, 40, 42, 44, 46, 48, 50].map((w) => `W${w}`), {
      bel: [72, 74, 77, 79, 82, 84, 87, 91, 96, 101, 106, 111, 116, 121, 126],
      kalca: [93, 95, 98, 100, 104, 106, 109, 113, 118, 123, 128, 133, 138, 143, 148],
    }),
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
  ...turlere('defacto-e', ['ust', 'dis'], {
    marka: 'DeFacto', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www.trendyol.com/defacto/100-pamuk-regular-fit-flanel-gomlek-f9043ax26sp-p-1089066075',
    not: 'DeFacto\'nun kendi Trendyol mağazasındaki genel erkek tablosu (looksize ile aynı); numara TR alt giyim numarası. Yaka ve iç boy yok. defacto.com.tr ile doğrulanmalı.',
  }, DEFACTO_E),
  ...turlere('defacto-e', ['pantolon'], {
    marka: 'DeFacto', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.defacto.com.tr/statik/beden-rehberi',
    not: 'DeFacto erkek alt giyim (resmî rehber): yalnız bel; numara TR alt giyim numarası.',
  }, DEFACTO_E_ALT),
  ...turlere('defacto-e', ['jean'], {
    marka: 'DeFacto', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.defacto.com.tr/statik/beden-rehberi',
    not: 'DeFacto erkek jean (resmî rehber): yalnız bel. İç boy verilmemiş.',
  }, sutunlu([27, 28, 29, 30, 32, 34, 36, 38, 40, 42, 44, 46].map((w) => `W${w}`), { bel: [80, 82, 84, 86, 90, 94, 98, 102, 106, 110, 114, 118] })),
  ...turlere('defacto-k', ['ust', 'dis', 'pantolon'], {
    marka: 'DeFacto', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.defacto.com.tr/statik/beden-rehberi',
    not: 'DeFacto kadın (resmî rehber, TR 32–50).',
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
    id: 'jj-e-gomlek', marka: 'Jack & Jones', cins: 'e', tur: 'gomlek', dogrulandi: true, tarih: YA,
    kaynak: 'https://www.jackjones.com/en-gr/content/size-guide',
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
  ...turlere('bershka-e', ['ust', 'gomlek', 'dis'], {
    marka: 'Bershka', cins: 'e', dogrulandi: false, tarih: Y, kaynak: 'https://www.looksize.com/brand-size-chart/bershka',
    not: 'Üçüncü taraf derlemesi (nominal; en büyük XL). Erkek jean tablosu kaynakta hatalı (iki W aynı bel), alınmadı.',
  }, BERSHKA_E),
  ...turlere('bershka-e', ['pantolon'], {
    marka: 'Bershka', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.bershka.com/tr/',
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
  // ---------- Tommy Hilfiger (resmî, Türkiye) ----------
  ...turlere('tommy-e', ['ust', 'dis', 'gomlek'], {
    marka: 'Tommy Hilfiger', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://tr.tommy.com/tommy-hilfiger-erkek-beden-tablosu',
    not: 'Tommy Hilfiger Türkiye erkek tablosu; XLT–5XLT büyük beden serisi ayrı.',
  }, TH_E),
  ...turlere('tommy-e', ['pantolon'], {
    marka: 'Tommy Hilfiger', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://tr.tommy.com/tommy-hilfiger-erkek-beden-tablosu',
    not: 'Tommy Hilfiger Türkiye erkek alt giyim (parantezde W numarası).',
  }, thAlt(harfNo(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], ['W28', 'W29-30', 'W31-32', 'W33-34', 'W35-36', 'W38', 'W40']))),
  ...turlere('tommy-e', ['takim'], {
    marka: 'Tommy Hilfiger', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://tr.tommy.com/tommy-hilfiger-erkek-beden-tablosu',
    not: 'Tommy Hilfiger Türkiye erkek takım ceketi.',
  }, sutunlu(['44', '46', '48', '50', '52', '54', '56', '58'], { gogus: [[88, 92], [93, 95], [96, 98], [99, 102], [103, 106], [107, 111], [112, 116], [117, 121]], bel: [[76, 78], [79, 81], [82, 84], [85, 88], [89, 92], [93, 97], [98, 102], [103, 107]] })),
  // ---------- Mango kadın (outlet sayfası) ----------
  ...turlere('mango-k', ['ust', 'gomlek', 'dis', 'pantolon'], {
    marka: 'Mango', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://www.mangooutlet.com/lt/en/size-guide',
    not: 'Mango kadın tablosu markanın outlet sayfasından; asıl sitede ürün sayfasındaki tabloya da bak.',
  }, MANGO_K),
  // ---------- Yeni markalar (24 Aralık 2026): markanın kendi sayfasındaki vücut ölçüsü tablosu ----------
  ...turlere('ipekyol-k', ['ust', 'gomlek', 'dis', 'pantolon'], {
    marka: 'İpekyol', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.ipekyol.com.tr/beden-kilavuzu',
    not: 'İpekyol kadın resmî beden tablosu.',
  }, sutunlu(['XS (34)', 'S (36)', 'M (38)', 'L (40)', 'XL (42)', 'XXL (44)'], {
    gogus: [82, 86, 90, 94, 98, 102],
    bel: [62, 66, 70, 74, 78, 82],
    kalca: [90, 94, 98, 102, 106, 110],
  })),
  ...turlere('pcardin-e', ['ust', 'dis'], {
    marka: 'Pierre Cardin', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.pierrecardin.com.tr/beden-olcum-tablosu/',
    not: 'Pierre Cardin erkek resmî beden tablosu.',
  }, sutunlu(['2XS (34)', 'XS (36)', 'S (38)', 'M (40)', 'L (42)', 'XL (44)', '2XL (46)', '3XL (48)', '4XL (50)', '5XL (52)'], {
    gogus: [89, 92, 96, 100, 104, 109, 115, 119, 122.5, 126],
  })),
  ...turlere('pcardin-e', ['gomlek'], {
    marka: 'Pierre Cardin', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.pierrecardin.com.tr/beden-olcum-tablosu/',
    not: 'Pierre Cardin erkek resmî beden tablosu.',
  }, sutunlu(['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48'], {
    boyun: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48],
    gogus: [92, 94, 96, 98, 100, 102, 104, 106.5, 109, 112, 115, 117, 119],
  })),
  ...turlere('pcardin-e', ['pantolon'], {
    marka: 'Pierre Cardin', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.pierrecardin.com.tr/beden-olcum-tablosu/',
    not: 'Pierre Cardin erkek resmî beden tablosu.',
  }, sutunlu(['XS (46)', 'S (48)', 'M (50)', 'L (52)', 'XL (54)', '2XL (56)', '3XL (58)', '4XL (60)', '5XL (62)'], {
    bel: [81, 85, 89, 93, 98, 103, 106, 111, 116],
    kalca: [94, 98, 102, 106, 111, 116, 119, 124, 129],
  })),
  ...turlere('pcardin-e', ['jean'], {
    marka: 'Pierre Cardin', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.pierrecardin.com.tr/beden-olcum-tablosu/',
    not: 'Pierre Cardin erkek resmî beden tablosu.',
  }, sutunlu(['W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36', 'W38', 'W40', 'W42'], {
    bel: [79, 81.5, 84, 86.5, 89, 91.5, 94, 99, 104, 109, 114.5],
  })),
  ...turlere('cacharel-e', ['ust', 'dis'], {
    marka: 'Cacharel', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.cacharel.com.tr/beden-olcum-tablosu/',
    not: 'Cacharel erkek resmî beden tablosu.',
  }, sutunlu(['2XS (34)', 'XS (36)', 'S (38)', 'M (40)', 'L (42)', 'XL (44)', '2XL (46)', '3XL (48)', '4XL (50)', '5XL (52)'], {
    gogus: [89, 92, 96, 100, 104, 109, 115, 119, 122.5, 126],
  })),
  ...turlere('cacharel-e', ['gomlek'], {
    marka: 'Cacharel', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.cacharel.com.tr/beden-olcum-tablosu/',
    not: 'Cacharel erkek resmî beden tablosu.',
  }, sutunlu(['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48'], {
    boyun: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48],
    gogus: [92, 94, 96, 98, 100, 102, 104, 106.5, 109, 112, 115, 117, 119],
  })),
  ...turlere('cacharel-e', ['pantolon'], {
    marka: 'Cacharel', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.cacharel.com.tr/beden-olcum-tablosu/',
    not: 'Cacharel erkek resmî beden tablosu.',
  }, sutunlu(['XS (46)', 'S (48)', 'M (50)', 'L (52)', 'XL (54)', '2XL (56)', '3XL (58)', '4XL (60)', '5XL (62)'], {
    bel: [81, 85, 89, 93, 98, 103, 106, 111, 116],
    kalca: [94, 98, 102, 106, 111, 116, 119, 124, 129],
  })),
  ...turlere('cacharel-e', ['jean'], {
    marka: 'Cacharel', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.cacharel.com.tr/beden-olcum-tablosu/',
    not: 'Cacharel erkek resmî beden tablosu.',
  }, sutunlu(['W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36', 'W38', 'W40', 'W42'], {
    bel: [79, 81.5, 84, 86.5, 89, 91.5, 94, 99, 104, 109, 114.5],
  })),
  ...turlere('pcardin-k', ['ust', 'gomlek', 'dis'], {
    marka: 'Pierre Cardin', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.pierrecardin.com.tr/beden-olcum-tablosu/',
    not: 'Pierre Cardin kadın resmî beden tablosu.',
  }, sutunlu(['2XS (32)', 'XS (34)', 'S (36)', 'M (38)', 'L (40)', 'XL (42)', '2XL (44)', '3XL (46)', '4XL (48)', '5XL (50)'], {
    boyun: [34, 35.5, 37, 38.5, 40, 41.5, 43, 44.5, 46, 47.5],
    gogus: [80, 83, 86, 90, 94, 99, 104, 107, 113, 119],
    bel: [62, 65, 68, 70, 74, 78, 83, 86, 92, 98],
  })),
  ...turlere('pcardin-k', ['pantolon'], {
    marka: 'Pierre Cardin', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.pierrecardin.com.tr/beden-olcum-tablosu/',
    not: 'Pierre Cardin kadın resmî beden tablosu.',
  }, sutunlu(['2XS (32)', 'XS (34)', 'S (36)', 'M (38)', 'L (40)', 'XL (42)', '2XL (44)', '3XL (46)', '4XL (48)', '5XL (50)'], {
    bel: [62, 64, 68, 72, 78, 83, 88, 93, 98, 103],
    kalca: [84, 90, 94, 98, 102, 107, 112, 117, 122, 127],
  })),
  ...turlere('tommy-k', ['ust', 'dis'], {
    marka: 'Tommy Hilfiger', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://cy.tommy.com/size-guide/women/',
    not: 'Tommy Hilfiger kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'], {
    gogus: [[76.5, 80.5], [80.5, 84.5], [84.5, 88.5], [88.5, 92.5], [92.5, 96.5], [96.5, 101.5], [101.5, 106.5], [106.5, 112], [113, 118], [118, 123], [123, 128]],
    bel: [[60, 64], [64, 68], [68, 72], [72, 76], [76, 81], [81, 86], [86, 91], [91, 96], [97, 102], [102, 107], [107, 112]],
  })),
  ...turlere('tommy-k', ['gomlek'], {
    marka: 'Tommy Hilfiger', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://cy.tommy.com/size-guide/women/',
    not: 'Tommy Hilfiger kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'], {
    gogus: [[76.5, 80.5], [80.5, 84.5], [84.5, 88.5], [88.5, 92.5], [92.5, 96.5], [96.5, 101.5], [101.5, 106.5], [106.5, 112], [113, 118], [118, 123], [123, 128]],
    bel: [[60, 64], [64, 68], [68, 72], [72, 76], [76, 81], [81, 86], [86, 91], [91, 96], [97, 102], [102, 107], [107, 112]],
  })),
  ...turlere('tommy-k', ['pantolon'], {
    marka: 'Tommy Hilfiger', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://cy.tommy.com/size-guide/women/',
    not: 'Tommy Hilfiger kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL'], {
    bel: [[60, 62], [63, 68], [69, 72], [73, 78], [79, 85], [86, 92]],
    kalca: [[83, 86], [87, 91], [92, 96], [97, 101], [102, 108], [109, 115]],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('tommy-k', ['jean'], {
    marka: 'Tommy Hilfiger', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://cy.tommy.com/size-guide/women/',
    not: 'Tommy Hilfiger kadın resmî beden tablosu.',
  }, sutunlu(['W24', 'W25', 'W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34'], {
    bel: [[60, 64], [64, 66], [66, 68], [68, 70], [70, 72], [72, 74], [74, 76], [76, 78], [78, 81], [82, 86], [87, 91]],
    kalca: [[85, 89], [89, 91], [91, 93], [93, 95], [95, 97], [97, 99], [99, 101], [101, 103], [103, 105], [106, 110], [111, 115]],
  })),
  // Tommy Hilfiger elbisede kendi üç ölçülü tablosunu veriyor
  { id: 'tommy-k-elbise', marka: 'Tommy Hilfiger', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://cy.tommy.com/size-guide/women/', not: 'Tommy Hilfiger kadın elbise tablosu.', tur: 'elbise', bedenler: sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'], {
    gogus: [[76.5, 80.5], [80.5, 84.5], [84.5, 88.5], [88.5, 92.5], [92.5, 96.5], [96.5, 101.5], [101.5, 106.5], [106.5, 112], [113, 118], [118, 123], [123, 128]],
    bel: [[60, 64], [64, 68], [68, 72], [72, 76], [76, 81], [81, 86], [86, 91], [91, 96], [97, 102], [102, 107], [107, 112]],
    kalca: [[85, 89], [89, 93], [93, 97], [97, 101], [101, 105], [105, 110], [110, 115], [115, 120], [121, 126], [126, 131], [131, 136]],
  }) },
  ...turlere('lacoste-e', ['ust', 'dis'], {
    marka: 'Lacoste', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.lacoste.com/us/sizeguide',
    not: 'Lacoste erkek resmî beden tablosu.',
  }, sutunlu(['XS (2)', 'S (3)', 'M (4)', 'L (5)', 'XL (6)', '2XL (7)', '3XL (8)'], {
    gogus: [87, [90, 93], [97, 101], [105, 109], [113, 117], [121, 125], 129],
  })),
  ...turlere('lacoste-e', ['gomlek'], {
    marka: 'Lacoste', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.lacoste.com/us/sizeguide',
    not: 'Lacoste erkek resmî beden tablosu.',
  }, sutunlu(['37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '48', '50'], {
    boyun: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 47, 49],
    gogus: [90, 93, 97, 101, 105, 109, 113, 117, 121, 125, 134, 144],
    bel: [77, 81, 85, 89, 93, 97, 101, 106, 111, 116, 126, 136],
  })),
  ...turlere('lacoste-k', ['ust', 'gomlek', 'dis', 'pantolon'], {
    marka: 'Lacoste', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.lacoste.com/us/sizeguide',
    not: 'Lacoste kadın resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL'], {
    gogus: [78, [82, 86], [90, 94], [98, 102], [107, 112]],
    bel: [60, [64, 68], [72, 76], [80, 84], [89, 94]],
    kalca: [86, [90, 94], [98, 102], [106, 110], [115, 120]],
  })),
  ...turlere('ck-e', ['ust', 'dis'], {
    marka: 'Calvin Klein', cins: 'e', dogrulandi: false, tarih: YA, kaynak: 'https://www.calvinklein.us/en/men-size-guide',
    not: "Calvin Klein erkek tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL'], {
    gogus: [[35, 36], [37, 38], [39, 41], [42, 44], [45, 47], [48, 50]],
    bel: [[27, 28], [29, 30], [31, 33], [34, 36], [37, 39], [40, 42]],
  })),
  ...turlere('ck-e', ['gomlek'], {
    marka: 'Calvin Klein', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.calvinklein.co.uk/mens-size-guide',
    not: 'Calvin Klein erkek resmî beden tablosu.',
  }, sutunlu(['37', '38', '39', '40', '41', '42', '43', '44', '45', '46'], {
    boyun: [37, 38, 39, 40, 41, 42, 43, 44, 45, 46],
    gogus: [97, 100, 103, 107, 111, 116, 121, 127, 132, 137],
    bel: [87, 90, 93, 97, 101, 106, 111, 117, 121, 125],
  })),
  ...turlere('ck-e', ['pantolon'], {
    marka: 'Calvin Klein', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.calvinklein.co.uk/mens-size-guide',
    not: 'Calvin Klein erkek resmî beden tablosu.',
  }, sutunlu(['44', '46', '48', '50', '52', '54', '56', '58', '60'], {
    bel: [80, 84, 88, 92, 96, 101, 106, 111, 116],
    kalca: [97, 100.5, 103.5, 107, 110.5, 115, 119.5, 124, 129],
  })),
  ...turlere('ck-e', ['jean'], {
    marka: 'Calvin Klein', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.calvinklein.co.uk/mens-size-guide',
    not: 'Calvin Klein erkek resmî beden tablosu.',
  }, sutunlu(['W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36', 'W37', 'W38'], {
    bel: [[72.5, 75], [75, 77.5], [77.5, 80], [80, 82.5], [82.5, 85], [85, 87.5], [87.5, 90], [91, 95], [95, 98], [98, 100]],
    kalca: [[89, 91.5], [91.5, 94], [94, 96.5], [96.5, 99], [99, 101.5], [101.5, 104], [104, 106.5], [109, 112], [112, 114], [114, 116.5]],
  })),
  ...turlere('ck-k', ['ust', 'gomlek', 'dis'], {
    marka: 'Calvin Klein', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://www.calvinklein.us/en/women-size-guide.html',
    not: "Calvin Klein kadın tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['XS', 'S', 'M', 'L', 'XL'], {
    gogus: [[33, 34], [35, 36], [37, 38], [39, 40], 43],
    bel: [[25.5, 26.5], [27.5, 28.5], [29.5, 30.5], [31.5, 32.5], 35.5],
    kalca: [[35.5, 36.5], [37.5, 38.5], [39.5, 40.5], [41.5, 42.5], 45.5],
  })),
  ...turlere('ck-k', ['pantolon'], {
    marka: 'Calvin Klein', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.calvinklein.co.uk/womens-size-guide',
    not: 'Calvin Klein kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL'], {
    bel: [[59.7, 62.23], [64.77, 67.31], [69.85, 72.39], [74.93, 77.47], [80, 85.09], [87.63, 92.71]],
    kalca: [[83.82, 86.36], [89, 91.44], [94, 96.52], [99, 101.6], [104.14, 109.22], [111.76, 119.38]],
  })),
  ...turlere('ck-k', ['jean'], {
    marka: 'Calvin Klein', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://www.calvinklein.us/en/women-size-guide.html',
    not: 'Calvin Klein kadın resmî beden tablosu.',
  }, incSutunlu(['W24', 'W25', 'W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33'], {
    bel: [24, 25, 26, 27, 28, 29, 30, 31.5, 33, 34.5],
    kalca: [34, 35, 36, 37, 38, 39, 40, 41.5, 43, 44],
  })),
  ...turlere('gap-e', ['ust', 'gomlek', 'dis'], {
    marka: 'GAP', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.gap.co.uk/size-guide',
    not: 'GAP erkek resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    boyun: [[34, 36], [36, 37], [38, 39], [41, 42], [43, 44], [46, 47], 48],
    gogus: [[89, 91], [94, 97], [99, 104], [107, 112], [114, 122], [124, 132], 140],
  })),
  ...turlere('gap-e', ['pantolon'], {
    marka: 'GAP', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.gap.co.uk/size-guide',
    not: 'GAP erkek resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL'], {
    bel: [[71, 74], [76, 79], [81, 86], [89, 94], [97, 104], [107, 114]],
  })),
  ...turlere('gap-e', ['jean'], {
    marka: 'GAP', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.gap.co.uk/size-guide',
    not: 'GAP erkek resmî beden tablosu.',
  }, sutunlu(['W28', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36', 'W38', 'W40', 'W42'], {
    bel: [71, 76, 79, 82, 84, 87, 92, 97, 101, 107],
  })),
  ...turlere('gap-k', ['ust', 'gomlek', 'dis', 'pantolon'], {
    marka: 'GAP', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.gap.co.uk/size-guide',
    not: 'GAP kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], {
    gogus: [79, [81, 84], [86, 89], [91, 94], [96.5, 102], [107, 109], [114, 119]],
    bel: [62, [65, 67], [70, 72], [75, 77.5], [81, 85], [90, 95], [100, 105]],
    kalca: [86, [89, 91], [94, 96.5], [99, 102], [105, 109], [114, 119], [124, 129.5]],
  })),
  ...turlere('gap-k', ['jean'], {
    marka: 'GAP', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.gap.co.uk/size-guide',
    not: 'GAP kadın resmî beden tablosu.',
  }, sutunlu(['W24', 'W25', 'W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34'], {
    bel: [62, 65, 67, 69, 72, 75, 77, 81, 85, 90, 95],
    kalca: [87, 89.5, 92, 94.5, 97, 100, 102, 106, 110, 115, 120],
  })),
  ...turlere('ms-e', ['ust', 'dis'], {
    marka: 'Marks & Spencer', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.marksandspencer.com/us/sizeguides/sizeguidemens/sizeguidemens-general.html',
    not: 'Marks & Spencer erkek resmî beden tablosu.',
  }, sutunlu(['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'], {
    gogus: [[86, 91], [96, 102], [107, 112], 117, [122, 127], [132, 137], [142, 147], [152, 157]],
    bel: [[76, 82], [84, 89], [92, 97], [99, 104], [107, 112], [114, 119], [122, 127], [130, 135]],
  })),
  ...turlere('ms-e', ['gomlek'], {
    marka: 'Marks & Spencer', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.marksandspencer.com/us/sizeguides/sizeguidemens/sizeguidemens-general.html',
    not: 'Marks & Spencer erkek resmî beden tablosu.',
  }, sutunlu(['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], {
    boyun: [[36, 37], [38, 40], [41, 42], 43, [44, 46], [47, 48], [49, 50], [52, 53]],
    gogus: [[86, 91], [96, 102], [107, 112], 117, [122, 127], [132, 137], [142, 147], [152, 157]],
  })),
  ...turlere('ms-k', ['ust', 'gomlek', 'dis', 'pantolon'], {
    marka: 'Marks & Spencer', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.marksandspencer.com/mv/sizeguides/?cid=sizeguidewomens-general',
    not: 'Marks & Spencer kadın resmî beden tablosu.',
  }, sutunlu(['S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    gogus: [[82, 87], [92, 97], [102.5, 108], [114, 120], [126, 132], [138, 144]],
    bel: [[65, 70], [75, 80.5], [86, 92], [98, 104], [110, 116], [122, 128]],
    kalca: [[90, 95], [100, 105], [110, 115], [121, 127], [133, 139], [145, 151]],
  })),
  ...turlere('ua-e', ['ust', 'dis'], {
    marka: 'Under Armour', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.underarmour.com.tr/beden-tablosu',
    not: 'Under Armour erkek resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], {
    gogus: [[79, 86], [86, 94], [94, 104], [104, 112], [112, 122], [122, 132], [132, 142], [142, 152], [152, 163]],
    bel: [[71, 74], [74, 79], [79, 86], [86, 94], [94, 104], [104, 116], [116, 127], [127, 138], [138, 150]],
  })),
  ...turlere('ua-e', ['pantolon'], {
    marka: 'Under Armour', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.underarmour.com.tr/beden-tablosu',
    not: 'Under Armour erkek resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], {
    bel: [[71, 74], [74, 79], [79, 86], [86, 94], [94, 104], [104, 116], [116, 127], [127, 138], [138, 150]],
    kalca: [[84, 86], [86, 91], [91, 99], [99, 107], [107, 117], [117, 127], [127, 137], [137, 147], [147, 157]],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('hummel-e', ['ust', 'dis', 'pantolon'], {
    marka: 'Hummel', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://www.hummel.net/size-guide',
    not: 'Hummel erkek resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'], {
    gogus: [86, 90, 94, 99, 104, 110, 116, 122, 130, 138],
    bel: [74, 78, 82, 87, 92, 98, 104, 110, 118, 126],
    kalca: [89, 93, 97, 102, 107, 113, 119, 125, 131, 137],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('nb-e', ['ust', 'dis', 'pantolon'], {
    marka: 'New Balance', cins: 'e', dogrulandi: false, tarih: YA, kaynak: 'https://www.newbalance.com/customercare-sizeguide-apparel.html',
    not: "New Balance erkek tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], {
    gogus: [[84, 89], [89, 97], [97, 104], [104, 112], [112, 122], [122, 135], [135, 145]],
    bel: [[69, 74], [74, 79], [79, 86], [86, 94], [94, 104], [104, 117], [117, 127]],
    kalca: [[81, 86], [86, 94], [94, 102], [102, 109], [109, 117], [117, 127], [127, 137]],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('tnf-e', ['ust', 'dis'], {
    marka: 'The North Face', cins: 'e', dogrulandi: false, tarih: YA, kaynak: 'https://thenorthface.com.au/content/size-chart-all-footer.html',
    not: "The North Face erkek tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    boyun: [37, 39, 41, 43, 45, 48, 50],
    gogus: [[84, 89], [91, 97], [99, 104], [107, 112], [114, 122], [125, 135], [137, 147]],
    bel: [[66, 71], [74, 79], [81, 86], [89, 94], [97, 102], [104, 109], [112, 117]],
    kalca: [[81, 86], [89, 94], [97, 104], [109, 114], [117, 122], [119, 125], [127, 132]],
  })),
  ...turlere('lee-e', ['ust', 'dis'], {
    marka: 'Lee', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://eu.lee.com/se-en/size-chart.html',
    not: 'Lee erkek resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL'], {
    gogus: [88, 93.5, 99.5, 105, 111.5, 117],
    bel: [70, 76, 81.5, 88, 93.5, 100],
  })),
  ...turlere('lee-e', ['jean'], {
    marka: 'Lee', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://eu.lee.com/se-en/size-chart.html',
    not: 'Lee erkek resmî beden tablosu.',
  }, sutunlu(['W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36', 'W38', 'W40', 'W42', 'W44'], {
    bel: [66, 69, 71.5, 74, 76.5, 79, 81.5, 84, 86.5, 91.5, 96.5, 102, 107, 112],
    kalca: [81.5, 84, 86.5, 89, 91.5, 94, 96.5, 99.5, 102, 107, 110.5, 114, 117.5, 121],
  })),
  ...turlere('wrangler-e', ['ust', 'dis'], {
    marka: 'Wrangler', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://eu.wrangler.com/uk-en/size-charts.html',
    not: 'Wrangler erkek resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'], {
    boyun: [40, 41, 42, 44, 46.5, 48.5, 51, 53, 55, 57.5],
    gogus: [90, 95.5, 100.5, 108, 115.5, 123, 132, 142, 152.5, 162.5],
    bel: [72.5, 77.5, 82.5, 91.5, 101.5, 112, 122, 133.5, 145, 156],
    kalca: [86.5, 91.5, 96.5, 103, 110, 117, 124.5, 132.5, 141, 150],
  })),
  ...turlere('wrangler-e', ['jean'], {
    marka: 'Wrangler', cins: 'e', dogrulandi: true, tarih: YA, kaynak: 'https://eu.wrangler.com/uk-en/size-charts.html',
    not: 'Wrangler erkek resmî beden tablosu.',
  }, sutunlu(['W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W35', 'W36', 'W37', 'W38', 'W40', 'W42', 'W44', 'W46'], {
    bel: [67.5, 70, 72.5, 75, 77.5, 80, 82.5, 85, 87.5, 91, 94, 97, 100.5, 105.5, 111, 116.5, 122],
    kalca: [80, 83, 86.5, 89, 91.5, 94, 96.5, 99, 101.5, 103.5, 105.5, 107.5, 109, 113, 117, 120.5, 124.5],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('guess-e', ['ust', 'dis'], {
    marka: 'Guess', cins: 'e', dogrulandi: false, tarih: YA, kaynak: 'https://www.guess.com/en-us/size-charts.html',
    not: "Guess erkek tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    boyun: [[13, 13.5], [14, 14.5], [15, 15.5], [16, 16.5], [17, 17.5], 18, 19],
    gogus: [[34, 36], 38, [40, 42], 44, 46, [47, 49], [50, 51]],
  })),
  ...turlere('guess-e', ['jean'], {
    marka: 'Guess', cins: 'e', dogrulandi: false, tarih: YA, kaynak: 'https://www.guess.com/en-us/size-charts.html',
    not: "Guess erkek tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36', 'W38', 'W40', 'W42'], {
    bel: [[28, 28.5], [29, 29.5], [30, 30.5], [31, 31.5], [32, 32.5], [33, 33.5], [34, 35.5], [36, 37.5], [38, 39.5], [40, 41.5], 42],
    kalca: [[35, 35.5], [36, 36.5], [37, 37.5], [38, 38.5], [39, 39.5], [40, 40.5], [41, 42.5], [43, 44.5], [45, 46.5], [47, 48.5], 49.5],
  })),
  ...turlere('ua-k', ['ust', 'dis'], {
    marka: 'Under Armour', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.underarmour.com.tr/beden-tablosu',
    not: 'Under Armour kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    gogus: [[79, 83], [83, 85], [85, 91], [91, 96], [96, 104], [104, 112], [112, 119], [119, 127]],
    bel: [[62, 65], [65, 68], [68, 74], [74, 79], [79, 86], [86, 94], [94, 102], [102, 109]],
  })),
  ...turlere('ua-k', ['pantolon'], {
    marka: 'Under Armour', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.underarmour.com.tr/beden-tablosu',
    not: 'Under Armour kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    bel: [[62, 65], [65, 68], [68, 74], [74, 79], [79, 86], [86, 94], [94, 102], [102, 109]],
    kalca: [[84, 87], [87, 91], [91, 96], [96, 101], [101, 109], [109, 117], [117, 124], [124, 132]],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('hummel-k', ['ust', 'dis', 'pantolon'], {
    marka: 'Hummel', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://www.hummel.net/size-guide',
    not: 'Hummel kadın resmî beden tablosu.',
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], {
    gogus: [80, 84, 88, 92, 96, 101, 107, 113],
    bel: [64, 68, 72, 76, 80, 85, 91, 97],
    kalca: [88, 92, 96, 100, 104, 109, 115, 121],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('nb-k', ['ust', 'dis', 'pantolon'], {
    marka: 'New Balance', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://www.newbalance.com/customercare-sizeguide-apparel.html',
    not: "New Balance kadın tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, sutunlu(['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL'], {
    gogus: [[71, 76], [76, 81], [81, 89], [89, 94], [94, 102], [102, 112], [112, 119]],
    bel: [[56, 61], [61, 66], [66, 71], [71, 79], [79, 86], [86, 97], [97, 107]],
    kalca: [[79, 84], [84, 89], [89, 97], [97, 102], [102, 109], [109, 119], [119, 127]],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('tnf-k', ['ust', 'dis'], {
    marka: 'The North Face', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://thenorthface.com.au/content/size-chart-all-footer.html',
    not: "The North Face kadın tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', '2XL'], {
    gogus: [[79, 81], [84, 89], [91, 94], [99, 102], [107, 112], [117, 119]],
    bel: [[61, 64], [66, 71], [74, 76], [81, 84], [89, 94], [99, 102]],
    kalca: [[81, 86], [89, 91], [94, 99], [102, 109], [109, 119], [119, 127]],
  })),
  ...turlere('lee-k', ['ust', 'dis'], {
    marka: 'Lee', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://eu.lee.com/uk-en/size-chart-women.html',
    not: 'Lee kadın resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL'], {
    gogus: [85.5, 89, 94, 99.5, 104.5],
    bel: [67.5, 71.5, 76.5, 81.5, 86.5],
  })),
  ...turlere('lee-k', ['jean'], {
    marka: 'Lee', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://eu.lee.com/uk-en/size-chart-women.html',
    not: 'Lee kadın resmî beden tablosu.',
  }, sutunlu(['W23', 'W24', 'W25', 'W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W36'], {
    bel: [58.5, 61, 63.5, 66, 69, 71.5, 74, 76.5, 79, 81.5, 84, 86.5, 91.5],
    kalca: [84, 86.5, 89, 91.5, 94, 96.5, 99.5, 102, 104.5, 107, 109.5, 112, 117],
  })),
  ...turlere('wrangler-k', ['ust', 'dis'], {
    marka: 'Wrangler', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://eu.wrangler.com/uk-en/size-charts.html',
    not: 'Wrangler kadın resmî beden tablosu.',
  }, sutunlu(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'], {
    boyun: [36, 37, 38, 38.5, 40.5, 42, 44, 46.5, 48.5, 51],
    gogus: [85, 90, 93.5, 100.5, 108, 115.5, 125.5, 136, 146, 156],
    bel: [68.5, 73.5, 78.5, 85, 94, 103, 114.5, 125.5, 137, 148.5],
    kalca: [91.5, 96.5, 101.5, 106.5, 114.5, 122, 132, 142, 152.5, 162.5],
  })),
  ...turlere('wrangler-k', ['jean'], {
    marka: 'Wrangler', cins: 'k', dogrulandi: true, tarih: YA, kaynak: 'https://eu.wrangler.com/uk-en/size-charts.html',
    not: 'Wrangler kadın resmî beden tablosu.',
  }, sutunlu(['W22', 'W23', 'W24', 'W25', 'W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32', 'W33', 'W34', 'W35', 'W36', 'W37', 'W38', 'W40', 'W42', 'W44', 'W46'], {
    bel: [58.5, 61, 63.5, 66, 68.5, 71, 73.5, 76, 78.5, 81.5, 84, 87, 90, 93.5, 96.5, 99.5, 103, 108.5, 114.5, 120, 125.5],
    kalca: [81.5, 84, 86.5, 89, 91.5, 94, 96.5, 99, 101.5, 104, 106.5, 109, 112, 114.5, 117, 119.5, 122, 127, 132, 137, 142],
  }), { pantolon: { birincil: ['kalca'] }, jean: { birincil: ['kalca'] } }),
  ...turlere('guess-k', ['ust', 'gomlek', 'dis'], {
    marka: 'Guess', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://www.guess.com/en-us/size-charts.html',
    not: "Guess kadın tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['XS', 'S', 'M', 'L', 'XL', 'XXL'], {
    gogus: [[33.5, 35], [35.5, 37], [37.5, 39], [39.5, 42], [42.5, 44.5], 45],
    bel: [[25, 26.5], [27, 28.5], [29, 30.5], [31, 33.5], [34, 35.5], 36],
    kalca: [[35.5, 37], [37.5, 39], [39.5, 42], [42.5, 44], [44.5, 46.5], 47],
  })),
  ...turlere('guess-k', ['jean'], {
    marka: 'Guess', cins: 'k', dogrulandi: false, tarih: YA, kaynak: 'https://www.guess.com/en-us/size-charts.html',
    not: "Guess kadın tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['W23', 'W24', 'W25', 'W26', 'W27', 'W28', 'W29', 'W30', 'W31', 'W32'], {
    bel: [[23, 23.5], [24, 24.5], [25, 25.5], [26, 26.5], [27, 27.5], [28, 28.5], [29, 29.5], [30, 31], [31.5, 32.5], [33, 33.5]],
    kalca: [[33.5, 34], [34.5, 35], [35.5, 36], [36.5, 37], [37.5, 38], [38.5, 39], [39.5, 40], [40.5, 41.5], [42, 43], [43.5, 44]],
  })),
  ...turlere('tnf-e', ['pantolon'], {
    marka: 'The North Face', cins: 'e', dogrulandi: false, tarih: YA, kaynak: 'https://thenorthface.com/en-ca/help/size-charts',
    not: "The North Face erkek tablosu markanın yurt dışı sayfasından; Türkiye'deki etikette harf bir beden oynayabilir.",
  }, incSutunlu(['XS (W28)', 'S (W30)', 'M (W32)', 'M (W34)', 'L (W36)', 'L (W38)', 'XL (W40)', 'XL (W42)', '2XL (W44)'], {
    bel: [[28, 30], [30.5, 32], [32.5, 33.5], [33.5, 35], [35, 36], [36.5, 38.5], [39, 40], [40.5, 42.5], [43, 45]],
    kalca: [[33.5, 35.5], [36, 38], [38, 39.5], [39.5, 41], [41, 42.5], [42.5, 44], [44, 45.5], [45.5, 47], [47, 48.5]],
  })),
];
// Kadın elbisesi: markanın vücut tablosunun üç ölçüsü birden (göğüs, bel, kalça). LC Waikiki, H&M ve Mango elbisede aynı tabloyu
// kullandığını yazıyor; öbür markalarda üst ve alt tabloları birleştirilir ve "yaklaşık" sayılır.
const ELBISE_AYNI = ['LC Waikiki', 'H&M', 'İpekyol', 'GAP', 'Lacoste', 'Marks & Spencer', 'Hummel'];
const ELBISE = TEMEL.filter((t) => t.cins === 'k' && t.tur === 'ust' && !t.standart && !TEMEL.some((x) => x.tur === 'elbise' && x.marka === t.marka)).map((ust) => {
  const alt = TEMEL.find((t) => t.cins === 'k' && t.tur === 'pantolon' && t.marka === ust.marka);
  const bedenler = !alt ? [] : ust.bedenler.map((b) => ({ ad: b.ad, gogus: b.gogus, bel: b.bel, kalca: alt.bedenler.find((x) => x.ad.replace(/^2XL/, 'XXL') === b.ad.replace(/^2XL/, 'XXL'))?.kalca })).filter((b) => b.gogus && b.bel && b.kalca);
  return bedenler.length < 4 ? null : { ...ust, id: ust.id.replace(/-ust$/, '-elbise'), tur: 'elbise', birincil: undefined, bedenler, dogrulandi: ust.dogrulandi && ELBISE_AYNI.includes(ust.marka), not: ELBISE_AYNI.includes(ust.marka) ? ust.not : 'Markanın üst ve alt giyim tabloları birleştirildi; elbise sayfasındaki tabloya da bak.' };
}).filter(Boolean);
export const TABLOLAR = [...TEMEL, ...ELBISE];
