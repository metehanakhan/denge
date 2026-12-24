// "Sorun bildir" (1.15.0 §2.8): Ayarlar > Hakkında satırı hazır bir e-posta taslağı (mailto:) açar; gönderen kullanıcıdır,
// uygulama hiçbir şey göndermez. Taslakta yalnız: sürüm, platform, sistem ve tarayıcı sürümü, ekran boyutu, son 20 yerel
// hata kaydı (js/surum.js hata günlüğü, kişisel veri içermemesi için yazılırken kırpılmış; tırnaksız düz metin
// kırpılamadığı için taslak "göndermeden önce göz at" der). store hiç okunmaz (kilo, ölçü, ad, yemek ve sağlık verisi
// buradan gelmez); cihaz modeli de yazılmaz (tarayıcı kimliğinden yalnız sistem ve tarayıcı adı ile sürümü).
// Boy: bütün mailto bağlantısı ≤ MAILTO_SINIR karakter; sığmazsa en eski kayıtlar düşer (en yeni kayıtlar üstte),
// metin hiçbir yerde ortadan kesilmez (yüzde kodu bölünmez). Satır sonu CRLF (%0D%0A).
// Alıcı: uygulamayı yapanın kendi verdiği adres (24 Aralık); yalnız bu dosyada durur.
import { SURUM, platform, hataKayitlari, hataKirp } from './surum.js';

export const SORUN_ADRESI = 'metehan.akhan.07@gmail.com';
export const SORUN_HATA_SAYISI = 20;
export const MAILTO_SINIR = 1800;
export const BILGI_NOTU = 'kişisel veri içermemesi için kısaltıldı; göndermeden önce göz at';

// "Android 14, Chrome 131" gibi; model ve yapı numarası atılır
export function sistemBilgisi(ua = globalThis.navigator?.userAgent || '') {
  const android = /Android (\d+(?:\.\d+)?)/.exec(ua), ios = /(?:iPhone|iPad|CPU) OS (\d+)/.exec(ua);
  const sistem = android ? `Android ${android[1]}` : ios ? `iOS ${ios[1]}`
    : /Windows NT/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'bilinmiyor';
  const ADLAR = [['Edg', 'Edge'], ['SamsungBrowser', 'Samsung Internet'], ['OPR', 'Opera'], ['Firefox', 'Firefox'], ['Chrome', 'Chrome'], ['Version', 'Safari']];
  for (const [iz, ad] of ADLAR) {
    const t = new RegExp(`${iz}/(\\d+)`).exec(ua);
    if (t) return `${sistem}, ${ad} ${t[1]}`;
  }
  return sistem;
}

export function ekranBilgisi(w = globalThis) {
  const e = w.screen || {};
  const g = Math.round(w.innerWidth || 0), y = Math.round(w.innerHeight || 0);
  return `${e.width || g} x ${e.height || y} px ekran, ${g} x ${y} px pencere, ölçek ${String(Math.round((w.devicePixelRatio || 1) * 100) / 100).replace('.', ',')}`;
}

// kayitSayisi: taslağa girecek en yeni kayıt sayısı (sorunAdresi boy sınırına göre azaltır)
export function sorunGovdesi({ surum = SURUM, platformAd = platform().ad, sistem = sistemBilgisi(), ekran = ekranBilgisi(), hatalar = hataKayitlari(), kayitSayisi = SORUN_HATA_SAYISI } = {}) {
  const son = kayitSayisi > 0 ? hatalar.slice(-Math.min(kayitSayisi, SORUN_HATA_SAYISI)).reverse() : [];
  const satirlar = son.length
    // Kayıtlar yazılırken kırpıldı; eski ya da elle değişmiş kayda karşı yeniden kırpılır, tarih ve sürüm biçimle süzülür
    ? son.map((h) => `${/^\d{4}-\d\d-\d\d$/.test(h.t) ? h.t : '?'} ${/^\d+\.\d+\.\d+$/.test(h.v) ? h.v : '?'}${h.n > 1 ? ` (${Math.round(h.n)} kez)` : ''}: ${hataKirp(h.m)}`)
    : [hatalar.length ? 'Kayıtlar e-postaya sığmadı.' : 'Kayıtlı hata yok.'];
  return [
    'Ne oldu? Kısaca yaz:', '', '',
    `---- Teknik bilgi (${BILGI_NOTU}) ----`,
    `Sürüm: ${surum}`,
    `Platform: ${platformAd}`,
    `Sistem: ${sistem}`,
    `Ekran: ${ekran}`,
    `Son hatalar (${son.length} kayıt, en yeni üstte):`,
    ...satirlar,
  ].join('\n');
}

export function sorunKonusu(surum = SURUM) {
  return `Kiloa ${surum} sorun bildirimi`;
}

export function sorunAdresi({ surum = SURUM, platformAd = platform().ad, sistem = sistemBilgisi(), ekran = ekranBilgisi(), hatalar = hataKayitlari() } = {}) {
  const bas = `mailto:${SORUN_ADRESI}?subject=${encodeURIComponent(sorunKonusu(surum))}&body=`;
  let adres = '';
  for (let k = Math.min(hatalar.length, SORUN_HATA_SAYISI); k >= 0; k--) {
    adres = bas + encodeURIComponent(sorunGovdesi({ surum, platformAd, sistem, ekran, hatalar, kayitSayisi: k }).replace(/\n/g, '\r\n'));
    if (adres.length <= MAILTO_SINIR) break;
  }
  return adres;
}

// Satıra dokununca: e-posta uygulaması taslakla açılır (APK'da Capacitor mailto'yu sisteme verir)
export function sorunBildir() {
  location.href = sorunAdresi();
}
