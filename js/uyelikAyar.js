// Üyeliğin ayarları. SUNUCU ya da SORUMLU.eposta boşken üyelik bütünüyle kapalıdır: hiçbir ekran çıkmaz, hiçbir istek atılmaz.
// Buradaki değerlerin hepsi herkese açık olabilir; gizli anahtar buraya YAZILMAZ (depo herkese açık).
// anahtar "publishable" türündedir, herkese açık olabilir: satır güvenliği yüzünden tek başına hiçbir kayda ulaşamaz. null yapılırsa üyelik kapanır.
export const SUNUCU = {
  adres: 'https://ivhsectqcfkzxtoyhsrp.supabase.co',
  anahtar: 'sb_publishable_p9UF8Ik1FFbgRqrweEp2ew_L49m_F25',
  google: '373786919168-m424rak7sl22ukobv7s0oln6j5qdbu1f.apps.googleusercontent.com'
};
export const SORUMLU = { ad: null, eposta: 'Kiloaresmi@gmail.com' }; // ad: uygulama sahibi istemedi, yazılırsa metne kendiliğinden girer
// Acil kapatma: Google girişi canlıda bozulursa yalnız bunu false yap. Kayıt ve giriş düğmeleri kalkar, karşılama hesapsız eski hâline
// döner; girmiş üyeler, kayıtları ve eşitleme aynen sürer (SUNUCU'yu null yapmak ise üyelerin eşitlemesini de durdurur).
export const GIRIS_ACIK = true;
// E-posta ve şifreyle kayıt (25 Aralık 2026): kod maili kurulana kadar kapalı, yalnız Google görünür. Kod maili hazır olunca true yapılır:
// ekranlar ve aydınlatma metni kendiliğinden döner. Aynı gün privacypolicy.html'e şifre ve kod e-postası satırları eklenir.
export const EPOSTA_ACIK = false;
export const EPOSTA_HIZMETI = 'Google (Gmail)'; // kod e-postaları Kiloaresmi@gmail.com'dan gider (25 Aralık, kullanıcı)
export const ONAY_METNI = '2026-12-25'; // aydınlatma metninin sürümü; metnin anlamı değişirse artar, onay yeniden istenir
export const YEDEK_GUN = 7; // sunucudaki yedeğin ömrü (sunucu/supabase/uyelik.sql yedek.kayit)
