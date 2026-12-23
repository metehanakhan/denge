// Giyim görselleri (img/giyim, tools/giyim ile üretilir): giyinik manken, vücut şekli, ölçüm ve eşya. Hepsi aynı kameradan
// çekildi; biri ötekinin üstüne geçerken kaymaz. Kişinin cinsiyetine ve BKİ'sine en yakın gövde seçilir.
export const EN = 360, BOY = 720;
const yol = (ad) => `img/giyim/${ad}.webp`;
// Üretilen gövdeler BKİ 24, 30 ve 36
export function seviye(boy, kilo) {
  const b = boy > 0 && kilo > 0 ? kilo / (boy / 100) ** 2 : 27;
  return b < 27 ? 3 : b < 33 ? 7 : 11;
}
export const govdeSev = (s) => seviye(s.profil?.boy, s.profil?.kilo);
const c_ = (s) => (s.profil?.cinsiyet === 'k' ? 'k' : 'e');
export const kalipYolu = (s, kalip = 'normal') => yol(`kalip-${c_(s)}${govdeSev(s)}-${kalip}`);
export const sekilYolu = (s, soru, id) => yol(`${soru}-${c_(s)}${govdeSev(s)}-${id}`);
export const olcumYolu = (s, id) => yol(`${id === 'icBacak' ? 'icbacak' : 'pbel'}-${c_(s)}${govdeSev(s)}`);
export const esyaYolu = (tur) => yol(['pantolon', 'jean'].includes(tur) ? 'esya-pantolon' : 'esya-ust');
// Tür → giyinik manken
export function turYolu(s, tur, kalip = 'normal') {
  if (tur === 'ust' || tur === 'jean') return kalipYolu(s, kalip);
  return yol(`tur-${c_(s)}-${tur}`);
}
export const resim = (src, sinif = '', yukle = 'eager') => `<img class="${sinif}" src="${src}" alt="" width="${EN}" height="${BOY}" loading="${yukle}" decoding="async">`;
