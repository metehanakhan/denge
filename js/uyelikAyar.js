// Üyeliğin ayarları. SUNUCU ya da SORUMLU boşken üyelik bütünüyle kapalıdır: hiçbir ekran çıkmaz, hiçbir istek atılmaz.
// Buradaki değerlerin hepsi herkese açık olabilir; gizli anahtar buraya YAZILMAZ (depo herkese açık).
export const SUNUCU = null; // { adres: 'https://….supabase.co', anahtar: 'sb_publishable_…', google: '….apps.googleusercontent.com' }
export const SORUMLU = { ad: null, eposta: 'resmikiloa@gmail.com' }; // veri sorumlusu ve iletişim adresi: yalnız uygulama sahibi doldurur
export const ONAY_METNI = '2026-12'; // aydınlatma metninin sürümü; metnin anlamı değişirse artar, onay yeniden istenir
export const YEDEK_GUN = 7; // gece yedeğinin ömrü; yedek işi ve sunucu/supabase/uyelik.sql silinen tablosu buna uyar
