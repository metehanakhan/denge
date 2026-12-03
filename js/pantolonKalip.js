// Pantolon kalıp kartları (Z6-F7): 7 kalıp, "Sana uygun" rozeti, kumaş türü etkisi, genel jean W/L/TR tablosu.
// Saf işlevler (store'a ve DOM'a dokunmaz). Kaynak: docs/tasarim/yeni/PANTOLON_REHBERI.md §2–§5.
// Ölçüler cm: uyluk, kalca, karin, pantolonBel, icBacak, boy.

// §4: 7 kalıp. paca: yarım paça genişliği (düz, cm). Profil 4 sütun: Bel, Uyluk, Diz, Paça.
export const PANTOLON_KALIPLARI = [
  { id: 'skinny', no: 1, ad: 'Skinny', profil: { bel: 'Dar', uyluk: 'Çok dar', diz: 'Çok dar', paca: 'Çok dar' },
    paca: [14, 15], kime: 'İnce bacak; en az %2 elastanlı kumaş', dikkat: 'Kalın uylukta yatay kırışıklık yapar' },
  { id: 'slim', no: 2, ad: 'Slim', profil: { bel: 'Orta', uyluk: 'Dar', diz: 'Dar', paca: 'Dar' },
    paca: [16, 17], kime: 'İnce ve orta yapı', dikkat: 'Uyluk genişse oturunca cep ağzı açılır' },
  { id: 'slim-tapered', no: 3, ad: 'Slim Tapered', profil: { bel: 'Orta', uyluk: 'Orta', diz: 'Dar', paca: 'Dar' },
    paca: [15.5, 16.5], kime: 'Üstü rahat, paçası toplu isteyen; spor ayakkabıyla', dikkat: null },
  { id: 'regular', no: 4, ad: 'Regular / Straight', profil: { bel: 'Normal', uyluk: 'Rahat', diz: 'Düz', paca: 'Düz' },
    paca: [18, 20], kime: 'Her yapı; bacağı düz ve uzun gösterir', dikkat: null },
  { id: 'athletic', no: 5, ad: 'Athletic / Relaxed Tapered', profil: { bel: 'Orta ya da yüksek', uyluk: 'Geniş', diz: 'Orta', paca: 'Orta' },
    paca: [17, 18], kime: 'Kalın uyluk, spor yapan, kilo veren', dikkat: null },
  { id: 'relaxed', no: 6, ad: 'Relaxed / Loose', profil: { bel: 'Rahat', uyluk: 'Geniş', diz: 'Geniş', paca: 'Geniş' },
    paca: [20, 22], kime: 'Konfor isteyen; yaz kumaşları', dikkat: 'Kısa boyda paçayı kısalt' },
  { id: 'baggy', no: 7, ad: 'Baggy / Wide Leg', profil: { bel: 'Rahat', uyluk: 'Çok geniş', diz: 'Çok geniş', paca: 'Çok geniş' },
    paca: [23, 26], kime: 'Sokak stili, oversize', dikkat: 'Boyu kısa gösterebilir' },
];
export const kalipBul = (id) => PANTOLON_KALIPLARI.find((k) => k.id === id);

// §3 eşikleri
export const UYLUK_ORAN = 0.6;      // uyluk ≥ kalça × 0,60
export const BEL_FARK = 8;          // karın ≥ pantolon beli + 8 cm
const DAR = ['skinny', 'slim'];     // uyluk kuralında "şuna dikkat" vurgulu

// §5: kumaş türleri. oneri: rozet alabilecek kalıplar (null: vücut kuralı aynen). yasak: rozet almaz.
// esnemez: "esnek kumaşla olur" seçeneği bu türde yok.
export const KUMAS_TURLERI = [
  { id: 'jean', ad: 'Jean', not: 'Giydikçe yaklaşık yarım beden açılır; ilk denemede bel tam otursun.', oneri: null, yasak: [] },
  { id: 'chino', ad: 'Chino', not: 'Tişört ve gömlekle gider; paça ayakkabı üstünde tek kırılma yapsın.', oneri: ['slim', 'regular'], yasak: [] },
  { id: 'kumas', ad: 'Kumaş', not: 'Ütü çizgisi bozulmasın diye dar alınmaz.', oneri: ['regular', 'slim'], yasak: ['skinny'] },
  { id: 'kargo', ad: 'Kargo', not: 'Yan cepler bacağı kalın gösterir.', oneri: ['regular', 'athletic'], yasak: ['skinny', 'slim'] },
  { id: 'jogger', ad: 'Jogger', not: 'Lastikli paça bacak boyunu net gösterir; üst bacak rahat olsun.', oneri: ['slim-tapered', 'athletic'], yasak: [] },
  { id: 'keten', ad: 'Keten', not: 'Esnemez, çabuk kırışır; dar alınmaz, oturunca dikiş açabilir.', oneri: ['regular', 'relaxed'], yasak: [], esnemez: true },
];
export const kumasBul = (id) => KUMAS_TURLERI.find((t) => t.id === id);

export const METIN = {
  uygun: 'Sana uygun',
  esnekle: 'Esnek kumaşla olur',
  belSatiri: 'Orta ya da yüksek bel seç',
  olcuYok: 'Uyluk ve kalçanı ölç, sana uygun kalıbı gösterelim',
  uylukNot: 'Slim ve skinny uylukta sıkar, cep ağzı açılır.',
  belNot: 'Pantolon karnının altına oturur; orta ya da yüksek bel ve rahat ön ağlı kalıp seç, düşük bel oturunca açılır.',
  boyNot: 'L34 ya da L36 ara; çoğu mağazada standart boy L32.',
  oturmaTesti: 'Ayakta iyi ama oturunca belde kesiyor ya da dizde geriliyorsa daha rahat kalıba geç, bedeni büyütme.',
};

const sayi = (x) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : null);

// §3.2 Uyluk kuralı: ölçü eksikse null.
export function uylukKurali(o = {}) {
  const u = sayi(o.uyluk), k = sayi(o.kalca);
  if (u == null || k == null) return null;
  return u >= k * UYLUK_ORAN - 1e-9;
}

// §3.1 Bel yüksekliği kuralı (göbek kuralının pantolon karşılığı): ölçü eksikse null.
export function belYuksekligiKurali(o = {}) {
  const k = sayi(o.karin), b = sayi(o.pantolonBel);
  if (k == null || b == null) return null;
  return k - b >= BEL_FARK - 1e-9;
}

// §4 Boy notu
export function boyNotu(o = {}) {
  return sayi(o.boy) >= 185 && sayi(o.icBacak) >= 86 ? METIN.boyNot : null;
}

// §4 + §5: her kalıp için rozet. Döner:
// { olcuYok, uyluk, bel, eylem, kartlar: [{ id, rozet: 'uygun' | 'esnekle' | null, vurgu, ekSatir }], sira, notlar }
// Birleştirme kuralı (koordinatöre açık karar):
//   1. Uyluk ya da kalça yoksa rozet yok, "ölç" düğmesi (eylem).
//   2. Tür önerisi yoksa (jean): uyluk kuralında Athletic ve Regular "uygun", Slim Tapered "esnekle";
//      tetiklenmezse Slim, Slim Tapered, Regular "uygun".
//   3. Tür önerisi varsa rozet yalnız o kalıplara; uyluk kuralında dar kalıplar (Skinny, Slim) düşer,
//      Slim Tapered "esnekle" olur (esnemez türde düşer). Türün yasakladığı kalıp rozet almaz.
//   4. Bel kuralında rozetli her karta "Orta ya da yüksek bel seç"; sırada Regular ve Athletic öne gelir.
export function kalipRozetleri(o = {}, turId = 'jean') {
  const tur = kumasBul(turId) || kumasBul('jean');
  const uy = uylukKurali(o);
  const bel = belYuksekligiKurali(o);
  const bos = (ek = {}) => PANTOLON_KALIPLARI.map((k) => ({ id: k.id, rozet: null, vurgu: false, ekSatir: null, ...ek }));
  const notlar = [tur.not];
  const bn = boyNotu(o);
  if (uy == null) {
    if (bn) notlar.push(bn);
    return { olcuYok: true, uyluk: null, bel, eylem: METIN.olcuYok, kartlar: bos(), sira: PANTOLON_KALIPLARI.map((k) => k.id), notlar };
  }
  const rozet = {};
  if (!tur.oneri) {
    if (uy) Object.assign(rozet, { athletic: 'uygun', regular: 'uygun', 'slim-tapered': 'esnekle' });
    else Object.assign(rozet, { slim: 'uygun', 'slim-tapered': 'uygun', regular: 'uygun' });
  } else {
    for (const id of tur.oneri) {
      if (uy && DAR.includes(id)) continue;
      if (uy && id === 'slim-tapered') { if (!tur.esnemez) rozet[id] = 'esnekle'; continue; }
      rozet[id] = 'uygun';
    }
  }
  for (const id of tur.yasak) delete rozet[id];
  const kartlar = PANTOLON_KALIPLARI.map((k) => ({
    id: k.id,
    rozet: rozet[k.id] || null,
    vurgu: !!uy && DAR.includes(k.id),
    ekSatir: bel && rozet[k.id] ? METIN.belSatiri : null,
  }));
  if (uy) notlar.push(METIN.uylukNot);
  if (bel) notlar.push(METIN.belNot);
  if (bn) notlar.push(bn);
  const one = bel ? ['regular', 'athletic'] : [];
  const sira = [...one, ...PANTOLON_KALIPLARI.map((k) => k.id).filter((id) => !one.includes(id))];
  return { olcuYok: false, uyluk: uy, bel, eylem: null, kartlar, sira, notlar };
}

// F4 bağlantısı: ürünün yarım paça genişliğinden kalıp tahmini (~15 dar, ~18 dengeli, ~21 geniş).
// Aralığın içindeki kalıplardan (yoksa hepsinden) aralık orta noktası en yakın olan; eşitlikte listede önce gelen.
export function pacadanKalip(yarimCm) {
  const p = sayi(yarimCm);
  if (p == null) return null;
  const icinde = PANTOLON_KALIPLARI.filter((k) => p >= k.paca[0] && p <= k.paca[1]);
  const orta = (k) => (k.paca[0] + k.paca[1]) / 2;
  return (icinde.length ? icinde : PANTOLON_KALIPLARI)
    .reduce((e, k) => (Math.abs(orta(k) - p) < Math.abs(orta(e) - p) ? k : e)).id;
}

// §2 Türkiye genel jean tablosu (yalnız marka tablosu yoksa; "yaklaşık", dogrulandi: false).
// Aralıklar arası 2 cm boşluk orta noktadan bölünür; ilk ve son aralık dışa doğru yarım boşluk kadar uzar.
export const GENEL_JEAN_W = [
  [30, 78, 81], [32, 83, 86], [34, 88, 91], [36, 93, 96], [38, 98, 101], [40, 103, 106], [42, 108, 111],
  [44, 113, 116], [46, 118, 121],
];
export function genelJeanW(pantolonBel) {
  const b = sayi(pantolonBel);
  if (b == null) return null;
  const T = GENEL_JEAN_W;
  const alt = T[0][1] - 1, ust = T[T.length - 1][2] + 1;
  const ortak = { yaklasik: true, dogrulandi: false, kaynak: 'Türkiye genel jean (yaklaşık)' };
  if (b < alt) return { w: T[0][0], disari: 'kucuk', ...ortak };
  if (b >= ust) return { w: T[T.length - 1][0], disari: 'buyuk', ...ortak };
  for (let i = 0; i < T.length; i++) {
    const sinir = i < T.length - 1 ? (T[i][2] + T[i + 1][1]) / 2 : ust;
    if (b < sinir) return { w: T[i][0], disari: null, ...ortak };
  }
  return null;
}

// §2 Jean L: iç bacak ÷ 2,54, en yakın çift (L30 ≈ 76, L32 ≈ 81, L34 ≈ 86, L36 ≈ 91 cm).
export function jeanL(icBacak) {
  const b = sayi(icBacak);
  if (b == null) return null;
  return Math.round(b / 2.54 / 2) * 2;
}

// §2 Kumaş ve chino TR/EU numarası ≈ W + 16 (yaklaşık).
export const trNumara = (w) => (sayi(w) == null ? null : w + 16);
