// Adımlarınla Türkiye turu: yollar ve hesap (ekran yok; tests/turkiye.test.mjs). Tur, kullanıcının zaten yürüdüğü adımların
// kilometresiyle ilerler: g.adim → calc.js adimKm (elle girilen, saatten ya da telefondan gelen ayrımı yok, internet yok).
// Mesafe: il merkezleri arasında kuş uçuşu (haversine). Karayolu uzunluğu değildir; ekranda da "kuş uçuşu" diye yazılır.
//
// Kayıt: s.turkiye = { bas: 'YYYY-MM-DD', yollar: [{ id, km, t }], damga: { [durak]: 'YYYY-MM-DD' }, bekleyen: [durak] }
//  - km: yola çıkarken sayacın (bas gününden beri bütün adımların km'si) gösterdiği yer. Biten yolun fazlası yeni yola yazılır.
//  - damga bir kez vurulur, adım sonradan düzeltilse de geri alınmaz. bekleyen: varıldı ama henüz gösterilmedi.
import { IL } from './turkiyeIller.js';
import { adimKm } from './calc.js';

// İl olmayan durak: Tuz Gölü (Şereflikoçhisar kıyısı)
export const EK = { tuz: { ad: 'Tuz Gölü', b: 'ic', tur: 'tuz', isik: 'safak', yer: 'Tuz Gölü', diger: [], cumle: '', boylam: 33.54, enlem: 38.94, da: "Tuz Gölü'nde", ya: "Tuz Gölü'ne" } };
export const durak = (k) => EK[k] || IL[k] || null;

export const YOLLAR = [
  { id: 'kapadokya', ad: 'Kapadokya yolu', son: 'Kapadokya', d: [34, 41, 54, 81, 14, 6, 'tuz', 68, 50] },
  { id: 'karadeniz', ad: 'Karadeniz', kapak: 61, d: [67, 74, 37, 57, 55, 52, 28, 61, 53, 8] },
  { id: 'ege', ad: 'Ege kıyısı', kapak: 35, d: [17, 10, 45, 35, 9, 48] },
  { id: 'akdeniz', ad: 'Likya ve Akdeniz', kapak: 33, d: [48, 7, 33, 1, 80, 31] },
  { id: 'marmara', ad: 'Trakya ve Marmara', kapak: 22, d: [22, 39, 59, 34, 41, 77, 16, 11] },
  { id: 'goller', ad: 'Göller yolu', kapak: 32, d: [26, 43, 64, 20, 15, 32, 3, 42, 70] },
  { id: 'hitit', ad: 'Hitit yolu', kapak: 5, d: [78, 18, 71, 40, 66, 19, 5, 60, 58, 38, 51] },
  { id: 'mezopotamya', ad: 'Mezopotamya', kapak: 63, d: [46, 27, 79, 63, 2, 21, 47, 72, 56, 73] },
  { id: 'van', ad: 'Van Gölü yolu', kapak: 65, d: [44, 23, 62, 12, 49, 13, 65, 30] },
  { id: 'agri', ad: 'Ağrı Dağı yolu', kapak: 76, d: [24, 29, 69, 25, 75, 36, 76, 4] },
];
const R = 6371, rad = (x) => (x * Math.PI) / 180;
export function kusUcusu(a, b) {
  const f1 = rad(a.enlem), f2 = rad(b.enlem), df = f2 - f1, dl = rad(b.boylam - a.boylam);
  const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// Her durağın yolun başından uzaklığı (tam km)
for (const y of YOLLAR) {
  let km = 0;
  y.duraklar = y.d.map((k, i) => { if (i) km += Math.round(kusUcusu(durak(y.d[i - 1]), durak(k))); return { k, km }; });
  y.km = km;
}
export const yolBul = (id) => YOLLAR.find((y) => y.id === id) || YOLLAR[0];
// Kapadokya yolunun sonunda il adı yerine bilinen adı söylenir
export const durakAdi = (k, yol = null) => (yol?.son && yol.d.at(-1) === k ? yol.son : durak(k)?.ad || '');

// ---------- Türkçe ekler (kesme işaretiyle): bulunma (İstanbul'da), yönelme (Ankara'ya)
const SERT = /[fstkçşhp]$/i, UNLU = /[aeıioöuü]/gi;
const sonUnlu = (ad) => (ad.toLocaleLowerCase('tr').match(UNLU) || ['a']).at(-1);
const kalin = (ad) => 'aıou'.includes(sonUnlu(ad));
const ozel = (ad) => Object.values(EK).find((x) => x.ad === ad);
export const bulunma = (ad) => ozel(ad)?.da || `${ad}'${SERT.test(ad) ? 't' : 'd'}${kalin(ad) ? 'a' : 'e'}`;
export const yonelme = (ad) => ozel(ad)?.ya || `${ad}'${/[aeıioöuüâ]$/i.test(ad) ? 'y' : ''}${kalin(ad) ? 'a' : 'e'}`;
export const varisSozu = (ad) => { const b = bulunma(ad); return b + (b.endsWith('a') ? 's\u0131n' : 'sin'); };

// ---------- Sayaç
export function sayac(s, bas = s.turkiye?.bas) {
  if (!bas) return { km: 0, adim: 0, gunler: [] };
  let km = 0, adim = 0;
  const gunler = [];
  for (const t of Object.keys(s.gunler || {}).filter((x) => x >= bas).sort()) {
    const a = Math.max(0, +s.gunler[t]?.adim || 0);
    if (!a) continue;
    adim += a; km += adimKm(a, s.profil);
    gunler.push({ t, km, adim });
  }
  return { km, adim, gunler };
}
// Son 14 günün yürünen günlerinden günlük ortalama km (tahmin için); veri yoksa 0
function gunlukKm(s, bugun) {
  const l = Object.keys(s.gunler || {}).filter((t) => t < bugun).sort().slice(-14).map((t) => adimKm(Math.max(0, +s.gunler[t]?.adim || 0), s.profil)).filter((x) => x > 0.2);
  return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
}
export function turDurumu(s, bugun) {
  const T = s.turkiye;
  if (!T?.yollar?.length) return null;
  const akt = T.yollar.at(-1), yol = yolBul(akt.id), sy = sayac(s);
  const ham = Math.max(0, sy.km - akt.km), km = Math.min(yol.km, ham), bitti = ham >= yol.km;
  const sira = yol.duraklar.filter((d) => d.km <= km + 1e-6).length; // geçilen durak sayısı (en az 1: başlangıç)
  const onceki = yol.duraklar[Math.max(0, sira - 1)], sonraki = bitti ? null : yol.duraklar[sira];
  const kalan = sonraki ? Math.max(1, Math.ceil(sonraki.km - km)) : 0, hiz = gunlukKm(s, bugun);
  const bugunAdim = Math.max(0, +s.gunler?.[bugun]?.adim || 0);
  return { yol, km, bitti, onceki, sonraki, kalan, gun: sonraki && hiz ? Math.max(1, Math.ceil(kalan / hiz)) : null,
    oran: sonraki ? (km - onceki.km) / Math.max(1, sonraki.km - onceki.km) : 1,
    toplamKm: sy.km, toplamAdim: sy.adim, bugunAdim, bugunKm: adimKm(bugunAdim, s.profil), gecilen: Object.keys(T.damga || {}), bekleyen: T.bekleyen || [] };
}
// Yeni varışları yazar (store.sessiz içinde çağrılır). Döner: bu çağrıda varılan duraklar.
export function varislariIsle(s, bugun) {
  const T = s.turkiye;
  if (!T?.yollar?.length) return [];
  T.damga ??= {}; T.bekleyen ??= [];
  const akt = T.yollar.at(-1), yol = yolBul(akt.id), sy = sayac(s), yeni = [];
  for (const d of yol.duraklar) {
    if (sy.km - akt.km + 1e-6 < d.km) break;
    if (T.damga[d.k]) continue;
    const gun = sy.gunler.find((g) => g.km - akt.km + 1e-6 >= d.km)?.t;
    T.damga[d.k] = gun && gun > akt.t ? gun : d.km ? gun || bugun : akt.t;
    T.bekleyen.push(String(d.k)); yeni.push(String(d.k));
  }
  return yeni;
}
export const degisti = (s) => { // yazmadan bakar: bekleyen ya da yeni varış var mı
  const T = s.turkiye;
  if (!T?.yollar?.length) return false;
  if (T.bekleyen?.length) return true;
  const akt = T.yollar.at(-1), sy = sayac(s);
  return yolBul(akt.id).duraklar.some((d) => !T.damga?.[d.k] && sy.km - akt.km + 1e-6 >= d.km);
};
// Yeni yola çık: ilk yolda sayaç bugünün adımlarıyla başlar; biten yolun fazlası yeni yola yazılır. Yarıda bırakılan yoldan geçilirse
// bugünün adımları yeni yola sayılır: yoksa ekranda "0 km" ile "bugün 1,1 km" yan yana durur.
export function yolaCik(s, id, bugun) {
  const T = (s.turkiye ??= { bas: bugun, yollar: [], damga: {}, bekleyen: [] });
  const once = T.yollar.at(-1), sy = sayac(s);
  let km = 0;
  if (once) { const b = once.km + yolBul(once.id).km; km = sy.km >= b ? b : Math.max(once.km, sy.km - adimKm(Math.max(0, +s.gunler?.[bugun]?.adim || 0), s.profil)); }
  T.yollar.push({ id: yolBul(id).id, km, t: bugun });
  return varislariIsle(s, bugun);
}
export const gecilenIller = (s) => new Set(Object.keys(s.turkiye?.damga || {}).filter((k) => IL[k]).map(Number));
export const bitenYollar = (s) => { const T = s.turkiye; if (!T) return new Set(); const sy = sayac(s); return new Set((T.yollar || []).filter((y, i) => (T.yollar[i + 1]?.km ?? sy.km) - y.km + 1e-6 >= yolBul(y.id).km).map((y) => y.id)); };
