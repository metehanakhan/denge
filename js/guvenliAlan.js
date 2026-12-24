// Güvenli alan ve sistem çubukları (Prompt R0, KOORDINATOR_NOTLARI "Tam ekran bozuk").
// Android 15+ / Capacitor 8 kenardan kenara çizer: içerik saat, pil ve jest çizgisinin altına girmesin.
// 1) CSS (css/app.css :root) env() ve SystemBars'ın enjekte ettiği --safe-area-inset-* değerlerinin en büyüğünü kullanır.
// 2) APK'da ikisi de 0 kalırsa (eski WebView) güvenli bir yedek boşluk konur.
//    Eski WebView'da Capacitor sayfayı zaten çubukların arasına alır (AyarAc.zemin `ust` döner): yedek boşluk konmaz, arkada
//    kalan şerit uygulamanın zemin rengine boyanır (telefon açık temadayken beyaz şeritte açık renkli saat ve pil okunmuyordu).
// 3) Durum çubuğu simgeleri temaya göre: koyu temada açık, açık temada koyu. Arka plan şeffaf; zemin rengi görünür.
const yerel = () => !!window.Capacitor?.isNativePlatform?.();
const android = () => window.Capacitor?.getPlatform?.() === 'android';
export const YEDEK = { ust: 32, alt: 24 }; // px; Android durum çubuğu ~24–32 dp, jest çizgisi ~16–24 dp

function olc(ad) {
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;height:var(${ad})`;
  document.body.appendChild(el);
  const h = el.getBoundingClientRect().height;
  el.remove();
  return h;
}

export function guvenliAlanKur() {
  if (!yerel() || !android()) return;
  // Sayfa yakınlaştırması kapalı (css/app.css html touch-action ve MainActivity ile birlikte); telefonun yazı boyutu çalışır
  const gorus = document.querySelector('meta[name="viewport"]');
  if (gorus && !/user-scalable/.test(gorus.content)) gorus.content += ', maximum-scale=1, user-scalable=no';
  // SystemBars değişkenleri sayfa yüklendikten kısa süre sonra gelebilir: biraz bekleyip ölç
  setTimeout(async () => {
    const kok = document.documentElement.style;
    if ((await cubukZemini()) > 0) return;
    if (olc('--ust-guvenli') < 1) kok.setProperty('--yedek-ust', YEDEK.ust + 'px');
    if (olc('--alt-guvenli') < 1) kok.setProperty('--yedek-alt', YEDEK.alt + 'px');
  }, 400);
}

export const ZEMIN = { koyu: '#0E1322', acik: '#EFF3F1' };
// Çubukların arkasındaki şeridin rengi; döner: Capacitor'ın üstte bıraktığı boşluk (dp), yoksa 0
export async function cubukZemini(tema = document.documentElement.dataset.tema) {
  return (await window.Capacitor?.Plugins?.AyarAc?.zemin?.({ renk: ZEMIN[tema === 'acik' ? 'acik' : 'koyu'] })?.catch?.(() => null))?.ust || 0;
}
export function sistemCubuklari(tema) {
  if (!yerel()) return;
  if (android()) cubukZemini(tema);
  const sb = window.Capacitor?.Plugins?.SystemBars;
  // SystemBars stili: 'DARK' = koyu zemin için açık simgeler; 'LIGHT' = açık zemin için koyu simgeler
  sb?.setStyle?.({ style: tema === 'acik' ? 'LIGHT' : 'DARK' })?.catch?.(() => {});
  const st = window.Capacitor?.Plugins?.StatusBar; // varsa eski eklenti
  st?.setStyle?.({ style: tema === 'acik' ? 'LIGHT' : 'DARK' })?.catch?.(() => {});
}
