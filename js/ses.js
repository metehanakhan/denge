// Sesle yazma köprüsü (Z1a). Ekranlar yalnız sesleYaz() çağırır (yemekSec.js tek satır kutusundaki mikrofon); düğme ve
// görünüm aynı kalır. Bu modül tembel yüklenir (ilk yükleme sınırı), eklenti yoksa ağır bir şey getirmez.
//  - APK: @capgo/capacitor-speech-recognition (Capacitor.Plugins.SpeechRecognition). İzin mikrofona ilk dokunuşta
//    istenir; önce kart penceresiyle anlatılır (hikayeler.js "rehber-mikrofon", son kartta [Sonra] [İzin ver]).
//    Çevrimdışı tercih açık: cihaz üstü tanıma varsa (Android 13+, Türkçe paket) useOnDeviceRecognition, Android
//    EXTRA_PREFER_OFFLINE ile tanır; yoksa telefonun tanıma hizmeti kullanılır ve tek satır "İnternet gerekebilir"
//    görünür. İzin reddedilirse düğme sessizce gizlenir.
//  - Web: Web Speech API (Android Chrome), eskisi gibi.
//  - İkisi de yoksa düğme hiç çizilmez (yemekSec.js SES).
// Sonuç metni tek satır alanına eklenir ve ayrıştırıcı (ayir → ayristir.js) çalışır.
import { eklenti } from './surum.js';

export const DIL = 'tr-TR';
export const INTERNET_NOTU = 'İnternet gerekebilir';
export const IZIN_KONUSU = 'rehber-mikrofon';
const ANLASILMADI = 'Ses anlaşılamadı; yazarak dene';

export const webSesi = (w = globalThis) => w.SpeechRecognition || w.webkitSpeechRecognition || null;

// 'apk' | 'web' | null
export function sesKaynagi({ w = globalThis, eklentiAl = eklenti } = {}) {
  if (eklentiAl('SpeechRecognition')) return 'apk';
  return webSesi(w) ? 'web' : null;
}

let aktif = null; // dinlerken { durdur }
export const dinliyorMu = () => !!aktif;

const varsayilan = {
  eklentiAl: eklenti,
  w: globalThis,
  bildir: (m) => import('./ui.js').then((u) => u.bildir(m)).catch(() => {}),
  anlatildi: () => import('./hikaye.js').then((h) => h.okundu(IZIN_KONUSU)).catch(() => true),
  // Kart penceresi: son kartın "İzin ver"i devam() ile Android'in izin penceresini açar
  anlat: (devam) => import('./hikaye.js').then((h) => { h.hikayeAcId(IZIN_KONUSU, { sonEylem: { ad: 'İzin ver', calistir: devam } }); }),
  not: internetNotu,
};

/**
 * Mikrofon düğmesine dokunuş: dinliyorsa durdurur, değilse dinler.
 * @returns {Promise<'tamam'|'bos'|'hata'|'durdu'|'izinYok'|'tanimaYok'|'anlatiliyor'|'yok'>}
 */
export async function sesleYaz(dugme, girdi, ayir, secenek = {}) {
  const o = { ...varsayilan, ...secenek };
  if (aktif) { aktif.durdur(); return 'durdu'; }
  const se = o.eklentiAl('SpeechRecognition');
  if (se) return apkYolu(se, dugme, girdi, ayir, o);
  const Ses = webSesi(o.w);
  return Ses ? webYolu(Ses, dugme, girdi, ayir, o) : 'yok';
}

function metniEkle(girdi, metin, ayir) {
  girdi.value = `${girdi.value || ''} ${metin}`.trim();
  ayir();
}

// ---------- Web Speech API (tarayıcı; önceki yemekSec.js kodu)
function webYolu(Ses, dugme, girdi, ayir, o) {
  const t = new Ses();
  t.lang = DIL;
  t.interimResults = false;
  t.maxAlternatives = 1;
  dugme.classList.add('dinliyor');
  aktif = { durdur: () => t.stop() };
  return new Promise((coz) => {
    let sonuc = 'bos';
    t.onresult = (e) => { metniEkle(girdi, e.results[0][0].transcript, ayir); sonuc = 'tamam'; };
    t.onerror = () => { o.bildir(ANLASILMADI); sonuc = 'hata'; };
    t.onend = () => { dugme.classList.remove('dinliyor'); aktif = null; coz(sonuc); };
    try { t.start(); } catch { o.bildir(ANLASILMADI); sonuc = 'hata'; t.onend(); }
  });
}

// ---------- APK eklentisi
async function apkYolu(se, dugme, girdi, ayir, o) {
  const izin = (await se.checkPermissions().catch(() => null))?.speechRecognition;
  if (izin === 'granted') return apkDinle(se, dugme, girdi, ayir, o);
  const iste = async () => {
    const r = (await se.requestPermissions().catch(() => null))?.speechRecognition;
    if (r !== 'granted') { dugme.hidden = true; return 'izinYok'; }
    return apkDinle(se, dugme, girdi, ayir, o);
  };
  if (await o.anlatildi()) return iste();
  return (await o.anlat(iste)) ?? 'anlatiliyor';
}

const baslat = (se, cihazda) => se.start({ language: DIL, maxResults: 1, partialResults: false, popup: false, useOnDeviceRecognition: cihazda });
// Cihaz üstü dil paketi eksik ya da indiriliyor: telefonun tanıma hizmetiyle bir kez daha dene
const cihazHatasi = (e) => /on-?device|language/i.test(String(e?.message || e || ''));

async function apkDinle(se, dugme, girdi, ayir, o) {
  if ((await se.available().catch(() => null))?.available === false) {
    dugme.hidden = true;
    o.bildir('Bu telefonda ses tanıma yok; yazarak devam et');
    return 'tanimaYok';
  }
  let cihazda = false;
  try { cihazda = (await se.isOnDeviceRecognitionAvailable({ language: DIL }))?.available === true; } catch { /* Android 12 ve altı */ }
  if (!cihazda) o.not(girdi);
  let durduruldu = false;
  aktif = { durdur: () => { durduruldu = true; se.stop().catch(() => {}); } };
  dugme.classList.add('dinliyor');
  try {
    let r;
    try { r = await baslat(se, cihazda); } catch (e) {
      if (!cihazda || durduruldu || !cihazHatasi(e)) throw e;
      o.not(girdi);
      r = await baslat(se, false);
    }
    const metin = String(r?.matches?.[0] || '').trim();
    if (!metin) { if (!durduruldu) o.bildir(ANLASILMADI); return durduruldu ? 'durdu' : 'bos'; }
    metniEkle(girdi, metin, ayir);
    return 'tamam';
  } catch {
    if (durduruldu) return 'durdu';
    o.bildir(ANLASILMADI);
    return 'hata';
  } finally {
    dugme.classList.remove('dinliyor');
    aktif = null;
  }
}

// Tek satır kutusunda, giriş satırının altında bir kez (K8: tek ikincil satır)
function internetNotu(girdi) {
  const satir = girdi?.closest?.('.satir');
  if (!satir || satir.parentElement?.querySelector('[data-ses-not]')) return;
  const p = document.createElement('p');
  p.className = 'ikincil kucuk ses-not';
  p.setAttribute('data-ses-not', '');
  p.textContent = INTERNET_NOTU;
  satir.after(p);
}
