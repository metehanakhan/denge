// Mezurasız "Bedenimi bul": boy, kilo, yaş ve cinsiyetten vücut çevrelerinin tahmini (saf işlevler; store'a dokunmaz).
// Model: ölçü_cm = a + kg·kilo + boy·boy_cm + bki·BKİ + yas·yaş; sd: artıkların standart sapması (cm).
// Tahmin yalnız eksik ölçüyü doldurur (bedenEkran.olculerTahminli); gerçek mezura ölçüsü her zaman önce gelir.
//
// Kaynaklar (24 Aralık 2026 yenilemesi; ölçüm ve gerekçe docs/beden/DOGRULUK.md, betik tools/beden-dogruluk/):
//  - Erkek göğüs, kalça, boyun: 250 SİVİL erkek, 22–81 yaş, BKİ 18–39 (Penrose, Nelson ve Fisher 1985; Johnson 1996;
//    CRAN "faraway" paketi, fat). Eski katsayılar ABD ordusu personelindendi (ANSUR II) ve sivillerde göğsü ortalama
//    3,2 cm, boynu 1,3 cm büyük, kalçayı 1,4 cm küçük söylüyordu.
//  - Erkek karın: NHANES 2001–2002 ulusal örneklemi (Bozeman ve ark. 2012, BMC Med Res Methodol 12:115) + aynı 250 erkekten
//    boy terimi. Eski model BKİ 30 ve üstünde karnı ortalama 2,2 cm küçük söylüyordu.
//  - Kadın karın ve kalça: NHANES 2017–2023, 7417 SİVİL kadın, 17–80 yaş (örneklem ağırlıklı; hata 5 katlı çapraz
//    doğrulamayla). Eski doğrusal model BKİ 38 üstünde karnı 4 cm büyük, kalçayı 2 cm küçük söylüyordu.
//  - Kadın doğal bel: ANSUR I (1988, 2208 kadın); 260 sivil kadında (Heinz ve ark. 2003) ortalama hata 2,9 cm. Kadın beden
//    tablolarındaki "bel" doğal beldir (en ince yer), göbek hizası değil: ikisi ortalama 6,6 cm ayrılır.
//  - Erkek iç bacak; kadın göğüs, boyun, iç bacak: ANSUR II (Gordon CC ve ark. 2014, NATICK/TR-15/007; Penn State Open
//    Design Lab), tools/ansur-katsayi.py. Sivil kadında açık göğüs verisi bulunamadı, değiştirilmedi.

export const KATSAYI = {
  e: {
    n: 250,
    gogus: { a: 101.513, kg: 0.6877, boy: -0.3371, yas: 0.0843, sd: 2.82 },
    // Göbek hizası; doğal bel değil. −67,012 + 1,063·(22,613 + 2,5207·BKİ + 0,1584·yaş) + 0,336·boy
    karin: { a: -42.974, bki: 2.6795, boy: 0.336, yas: 0.1684, sd: 3.35 },
    kalca: { a: 82.284, kg: 0.5259, boy: -0.131, yas: -0.0383, sd: 2.23 },
    boyun: { a: 29.499, kg: 0.16, boy: -0.0301, yas: 0.0201, sd: 1.32 },
    icBacak: { a: -20.636, kg: -0.0377, boy: 0.6187, yas: -0.0065, sd: 2.34, r2: 0.748 },
  },
  k: {
    n: 1986,
    gogus: { a: 93.455, kg: 0.6985, boy: -0.3054, yas: 0.1255, sd: 4.14, r2: 0.749 },
    karin: { a: 27.202, kg: 0.467, boy: -0.1, bki: 1.9812, bki2: -0.01706, yas: 0.1584, sd: 5 },
    bel: { a: 77.31, kg: 0.7309, boy: -0.325, yas: 0.1093, sd: 3.1, dolgun: 0.65 },
    kalca: { a: -23.814, kg: -0.0519, boy: 0.4682, bki: 2.0073, yas: 0.0423, sd: 3.4 },
    boyun: { a: 29.687, kg: 0.1434, boy: -0.043, yas: 0.0201, sd: 1.21, r2: 0.606 },
    icBacak: { a: -19.516, kg: -0.0272, boy: 0.6156, yas: -0.0228, sd: 2.33, r2: 0.727 },
  },
};
// Doğal bel verisi BKİ 35'te biter; NHANES'te aynı hizadaki eğri BKİ 35'ten sonra her birimde doğrunun bu kadar altına iner
const DOLGUN_BKI = 35;
const hesapla = (c, { boy, kilo, yas }) => {
  const b = kilo / (boy / 100) ** 2;
  return c.a + (c.kg || 0) * kilo + (c.bki || 0) * b + (c.bki2 || 0) * b * b + c.boy * boy + c.yas * yas - (c.dolgun || 0) * Math.max(0, b - DOLGUN_BKI);
};
// Kilo 1 kg değişince ölçünün yaklaşık değişimi (cm; modelin kendi eğimi): eski mezura ölçüsü ya da giyilen beden
// bugünkü kiloya bununla taşınır. kilo verilmezse BKİ 26'daki eğim
export function kiloEgimi(cins, olcu, boy, kilo = null) {
  const K = KATSAYI[cins === 'k' ? 'k' : 'e'];
  const c = K[olcu === 'pantolonBel' || (olcu === 'bel' && !K.bel) ? 'karin' : olcu];
  if (!c || !(boy > 0)) return c?.kg || 0;
  const kg = kilo > 0 ? kilo : 26 * (boy / 100) ** 2;
  return hesapla(c, { boy, kilo: kg + 0.5, yas: 35 }) - hesapla(c, { boy, kilo: kg - 0.5, yas: 35 });
}
// Verinin kapsadığı aralık: dışında doğrusal hesap sürer ama güven düşük olur (kırpılmaz)
export const ARALIK = {
  e: { kilo: [39.3, 144.2], boy: [149.1, 199.3], yas: [17, 81] },
  k: { kilo: [35.8, 130], boy: [140.9, 182.9], yas: [17, 80] },
};
// Şekil seçenekleri: aynı boy ve kilodaki insanların alt, orta ve üst üçte biri. Kaydırma, normal dağılımda üçte birlik
// dilimlerin ortalaması: ±1,09·sd (φ(0,431) / (1/3) ≈ 1,09).
export const UCTE_BIR = 1.09;
export const SEKILLER = {
  karin: [{ id: 'duz', ad: 'Düz' }, { id: 'orta', ad: 'Orta' }, { id: 'siskin', ad: 'Şişkin' }],
  gogus: [{ id: 'dar', ad: 'Dar' }, { id: 'orta', ad: 'Orta' }, { id: 'genis', ad: 'Geniş' }],
  kalca: [{ id: 'dar', ad: 'Dar' }, { id: 'orta', ad: 'Orta' }, { id: 'genis', ad: 'Geniş' }],
};
export const BILMIYORUM = 'bilmiyorum';
const YON = { duz: -1, dar: -1, orta: 0, siskin: 1, genis: 1, [BILMIYORUM]: 0 };
// Sorulan şekiller: erkekte karın ve göğüs, kadında karın ve kalça
export const sekilSorulari = (cins) => (cins === 'k' ? ['karin', 'kalca'] : ['karin', 'gogus']);
// Hangi şekil hangi tahmini kaydırır (karın pantolon belini de kaydırır: ikisi aynı hizada sayılır; kadında doğal beli de)
const KAYAN = { karin: ['karin', 'pantolonBel', 'bel'], gogus: ['gogus'], kalca: ['kalca'] };
// Ekranda listelenen sıra (kadında ayrıca doğal bel tahmin edilir)
export const TAHMIN_OLCULERI = ['gogus', 'karin', 'pantolonBel', 'kalca', 'boyun', 'icBacak'];

export const yarimCm = (x) => Math.round(x * 2) / 2;
export const kaydirma = (secim, sd) => (YON[secim] ?? 0) * UCTE_BIR * sd;

// Girdiler veri aralığının dışında mı? (sınırlar dahil içeride sayılır)
export function aralikDisi(cins, { boy, kilo, yas }) {
  const r = ARALIK[cins === 'k' ? 'k' : 'e'];
  const dis = (v, [lo, hi]) => v < lo || v > hi;
  return dis(kilo, r.kilo) || dis(boy, r.boy) || dis(yas, r.yas);
}

// kisi: { cinsiyet, boy, kilo, yas, hamile }; sekil: { karin, gogus, kalca } ('bilmiyorum' ya da yok = orta)
// giyilen: [{ olcu, orta, sd }] — üzerine giydiği kıyafetin tablodaki aralığı (js/bedenEmin.js giyilenGozlem), bugünkü kiloya
// taşınmış; tahminle belirsizlikleri oranında birleşir (iki ölçümün ters varyans ağırlıklı ortalaması).
// Döner: { durum: 'hamile' } | { durum: 'eksik', eksik } | { durum: 'tamam', olcu, sd, aralikDisi, guven, dayanak }
export function vucutTahmin(kisi = {}, sekil = {}, giyilen = [], ekSd = {}) {
  if (kisi.hamile) return { durum: 'hamile' };
  const eksik = ['boy', 'kilo', 'yas'].filter((k) => !(Number(kisi[k]) > 0));
  if (eksik.length) return { durum: 'eksik', eksik };
  const cins = kisi.cinsiyet === 'k' ? 'k' : 'e';

  const g = { boy: +kisi.boy, kilo: +kisi.kilo, yas: +kisi.yas };
  const K = KATSAYI[cins];
  const ham = {}, sd = {};
  for (const m of ['gogus', 'karin', 'bel', 'kalca', 'boyun', 'icBacak']) {
    if (!K[m]) continue; // erkekte doğal bel tahmin edilmez: tablolar pantolon belini kullanır
    ham[m] = hesapla(K[m], g);
    sd[m] = K[m].sd;
  }
  // Pantolon beli ANSUR'da yok: göbek hizasındaki karınla aynı alınır (pantolon göbeğe yakın oturur varsayımı, yaklaşık)
  ham.pantolonBel = ham.karin;
  sd.pantolonBel = sd.karin;
  for (const [soru, olculer] of Object.entries(KAYAN)) {
    if (!sekilSorulari(cins).includes(soru)) continue;
    for (const m of olculer) if (ham[m] != null) ham[m] += kaydirma(sekil[soru], sd[m]);
  }
  for (const m of Object.keys(sd)) if (ekSd[m] > 0) sd[m] = Math.hypot(sd[m], ekSd[m]);
  const dayanak = [];
  for (const x of giyilen) {
    if (ham[x.olcu] == null || !(x.sd > 0)) continue;
    const w = sd[x.olcu] ** 2 / (sd[x.olcu] ** 2 + x.sd ** 2);
    ham[x.olcu] += w * (x.orta - ham[x.olcu]);
    sd[x.olcu] *= Math.sqrt(1 - w);
    if (!x.ilinti) dayanak.push(x.olcu);
  }
  const olcu = Object.fromEntries(Object.keys(ham).map((m) => [m, yarimCm(ham[m])]));
  const disari = aralikDisi(cins, g);
  return { durum: 'tamam', olcu, sd, aralikDisi: disari, guven: disari ? 'dusuk' : 'orta', dayanak };
}
