// Beden tabloları — VÜCUT ölçüsü (giysi ölçüsü değil), santimetre.
// Yapı: { id, marka, cins: 'e'|'k', tur: ust|gomlek|dis|pantolon|jean|takim, kaynak, tarih, dogrulandi, not, bedenler: [{ ad, gogus: [alt, üst], ... }] }
// Aralık tek değerse ([92, 92]) tablo nominaldir; motor komşu bedenlerin orta noktasını sınır alır.
// İnç → cm dönüşümü burada, veride yapılır (1 in = 2,54 cm); orijinal inç değerleri `inc` alanında.
// Kaynaklar docs/beden/KAYNAK_TABLOLAR.md; "dogrulandi: false" olanlar ekranda "yaklaşık" etiketiyle gösterilir.
// Markalar tablolarını değiştirir: her tabloda kontrol tarihi var, ürün sayfasındaki tabloya da bakılmalı.

export const KONTROL_TARIHI = '2026-11-30';
const r = (alt, ust = alt) => [alt, ust];
// Jean boyu (L) formülü: iç bacak ÷ 2,54, en yakın çift (PANTOLON_REHBERI §2). Tablo sınırları bu formülden üretilir:
// L, (L − 1) ile (L + 1) inç arası (ör. L30/L32 sınırı 31 inç = 78,74 cm). beden.js ve pantolonKalip.js de bunu kullanır.
export const INC = 2.54;
export const jeanLBoylari = (liste = [30, 32, 34, 36]) => liste.map((l) => ({ ad: `L${l}`, icBacak: r(Math.round((l - 1) * INC * 100) / 100, Math.round((l + 1) * INC * 100) / 100) }));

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
  // ---------- H&M ----------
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
  // ---------- Adidas (yaklaşık; adidas.com.tr otomatik erişime kapalı) ----------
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
    id: 'hm-e-jean', marka: 'H&M', cins: 'e', tur: 'jean', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://size-charts.com/brands/hm-size-charts/hm-mens-sizes-chart-and-fitting-guide/',
    not: 'Üçüncü taraf derlemesinin cm sütunu (inç sütunu tutarsız). İç boy verilmemiş.',
    bedenler: [
      ['W28', 73, 75], ['W29', 75, 78], ['W30', 78, 81], ['W31', 81, 84], ['W32', 84, 87], ['W33', 87, 89], ['W34', 89, 92],
      ['W36', 94, 98], ['W38', 100, 104], ['W40', 106, 110], ['W42', 112, 116], ['W44', 118, 122],
    ].map(([ad, a, b]) => ({ ad, bel: r(a, b) })),
  },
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
    kaynak: 'https://www.asos.com/discover/size-charts/men/', not: 'Gömlekte yaka (boyun çevresi) belirleyicidir.',
    bedenler: [
      { ad: 'S', boyun: r(38), gogus: r(91, 96) }, { ad: 'M', boyun: r(41), gogus: r(96, 101) }, { ad: 'L', boyun: r(43), gogus: r(101, 106) },
      { ad: 'XL', boyun: r(44), gogus: r(106, 111) }, { ad: 'XXL', boyun: r(46), gogus: r(111, 116) },
    ],
  },
  // ---------- Mango (yaklaşık) ----------
  {
    id: 'mango-e-ust', marka: 'Mango', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://shop.mango.com/tr/tr/yardim/beden-rehberi', not: 'Arama özetinden; mango.com beden rehberiyle doğrulanmalı. En büyük beden XXL.',
    bedenler: [
      { ad: 'S', gogus: r(95), bel: r(80) }, { ad: 'M', gogus: r(101), bel: r(84) }, { ad: 'L', gogus: r(107), bel: r(90) },
      { ad: 'XL', gogus: r(113), bel: r(97) }, { ad: 'XXL', gogus: r(117), bel: r(101) },
    ],
  },
  // ---------- LC Waikiki (yaklaşık) ----------
  {
    id: 'lcw-e-ust', marka: 'LC Waikiki', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/lc-waikiki',
    not: 'Nominal göğüs ölçüleri (TR 28–42). Aynı sitenin güncel sürümü aralıklı ve biraz farklı değerler veriyor (ör. 2XL 120–122, 3XL 128–130); lcw.com beden tablosuyla doğrulanmalı.',
    bedenler: [
      { ad: 'XS', no: 28, gogus: r(92) }, { ad: 'S', no: 30, gogus: r(96) }, { ad: 'M', no: 32, gogus: r(100) }, { ad: 'L', no: 34, gogus: r(104) },
      { ad: 'XL', no: 36, gogus: r(110) }, { ad: '2XL', no: 38, gogus: r(118) }, { ad: '3XL', no: 40, gogus: r(126) }, { ad: '4XL', no: 42, gogus: r(134) },
    ],
  },
  {
    id: 'lcw-e-pantolon', marka: 'LC Waikiki', cins: 'e', tur: 'pantolon', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/lc-waikiki', not: 'Pantolon, jean ve şort için aynı tablo; iç boy verilmemiş.',
    bedenler: [
      { ad: 'XS (46)', bel: r(78, 80), kalca: r(94) }, { ad: 'S (48)', bel: r(82, 84), kalca: r(98) }, { ad: 'M (50)', bel: r(88, 90), kalca: r(102) },
      { ad: 'L (52)', bel: r(92, 94), kalca: r(106) }, { ad: 'XL (54)', bel: r(98, 100), kalca: r(112) }, { ad: '2XL (56)', bel: r(104, 106), kalca: r(117) },
      { ad: '3XL (58)', bel: r(110, 112), kalca: r(121) }, { ad: '4XL (60)', bel: r(116, 118), kalca: r(125) }, { ad: '5XL (62)', bel: r(122, 124), kalca: r(129) },
    ],
  },
  // ---------- Koton (yaklaşık) ----------
  {
    id: 'koton-e-ust', marka: 'Koton', cins: 'e', tur: 'ust', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/koton', not: 'Koton aynı harfte LCW\'den küçük kalıp (4 cm adım). koton.com ile doğrulanmalı.',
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
    kaynak: 'https://www.looksize.com/brand-size-chart/koton', not: 'Pantolon numarası bele göre (36–52).',
    bedenler: [
      { ad: '36', bel: r(76), kalca: r(90) }, { ad: '38', bel: r(80), kalca: r(94) }, { ad: '40', bel: r(84), kalca: r(98) },
      { ad: '42', bel: r(88), kalca: r(102) }, { ad: '44', bel: r(92), kalca: r(106) }, { ad: '46', bel: r(96), kalca: r(110) },
      { ad: '48', bel: r(100), kalca: r(114) }, { ad: '50', bel: r(104), kalca: r(118) }, { ad: '52', bel: r(108), kalca: r(122) },
    ],
  },
  // ---------- Mavi (jean, yaklaşık; W inç → cm) ----------
  {
    id: 'mavi-e-jean', marka: 'Mavi', cins: 'e', tur: 'jean', dogrulandi: false, tarih: KONTROL_TARIHI,
    kaynak: 'https://www.looksize.com/brand-size-chart/mavi',
    not: 'W bel (inç). L iç boy: L30 ≈ 76 cm, L32 ≈ 81 cm, L34 ≈ 86 cm (inç çevirisi, Mavi\'nin yayımladığı değer değil).',
    boylar: [{ ad: 'L30', inc: 30, icBacak: r(74, 79) }, { ad: 'L32', inc: 32, icBacak: r(79, 84) }, { ad: 'L34', inc: 34, icBacak: r(84, 89) }, { ad: 'L36', inc: 36, icBacak: r(89, 94) }],
    bedenler: [
      { ad: 'W28', inc: { bel: 28 }, bel: r(71) }, { ad: 'W29', inc: { bel: 29 }, bel: r(74) }, { ad: 'W30', inc: { bel: 30 }, bel: r(76) },
      { ad: 'W31', inc: { bel: 31 }, bel: r(79) }, { ad: 'W32', inc: { bel: 32 }, bel: r(81) }, { ad: 'W33', inc: { bel: 33 }, bel: r(84) },
      { ad: 'W34', inc: { bel: 34 }, bel: r(86) }, { ad: 'W36', inc: { bel: 36 }, bel: r(91) }, { ad: 'W38', inc: { bel: 38 }, bel: r(96) },
      { ad: 'W40', inc: { bel: 40 }, bel: r(101) }, { ad: 'W42', inc: { bel: 42 }, bel: r(106) }, { ad: 'W44', inc: { bel: 44 }, bel: r(111) },
    ],
  },
  // ---------- EN 13402-3 (Avrupa standardı, erkek, drop −12) ----------
  {
    id: 'en13402-e-ust', marka: 'EN 13402 (Avrupa standardı)', cins: 'e', tur: 'ust', dogrulandi: true, tarih: KONTROL_TARIHI, standart: true,
    kaynak: 'https://en.wikipedia.org/wiki/EN_13402',
    not: 'Etikette göğüs ölçüsü yazan ürünler için. Nominal göğüs; büyüklerde adım 6 cm.',
    bedenler: [84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 126, 132, 138, 144].map((g) => ({ ad: String(g), gogus: r(g), bel: r(g - 12) })),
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
    not: 'Türkiye genel jean W (yaklaşık). W44 ve W46 koordinatör eklentisi (aynı 5 cm adım). Marka tablosu her zaman önce gelir.',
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
];
