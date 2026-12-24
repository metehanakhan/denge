// Sesle yazma köprüsü (Z1a). Ekranlar yalnız sesleYaz() çağırır (yemekSec.js tek satır kutusundaki mikrofon); düğme ve
// görünüm aynı kalır. Bu modül tembel yüklenir (ilk yükleme sınırı), eklenti yoksa ağır bir şey getirmez.
//  - APK: @capgo/capacitor-speech-recognition (Capacitor.Plugins.SpeechRecognition). İzin mikrofona ilk dokunuşta
//    istenir; önce tek pencereyle anlatılır (js/izin.js izinSor).
//    Çevrimdışı tercih: Türkçe çevrimdışı ses paketi telefonda KURULUYSA (AyarAc.sesPaketi, Android 13+)
//    useOnDeviceRecognition açılır; eklenti yalnız bu durumda EXTRA_PREFER_OFFLINE gönderir ve ses cihazda kalır.
//    Paket "desteklenen / indirilebilir" durumdaysa kullanılmaz (izinsiz model indirmesi başlamasın). Paket yoksa
//    telefonun tanıma hizmeti (çoğunlukla Google) kullanılır, ses ona gönderilir; tek satır "İnternet gerekebilir".
//    İzin verilmezse düğme kalır, altında tek satır "Mikrofon izni kapalı" ve "Uygulama ayarlarını aç".
//  - Web: Web Speech API (Android Chrome), eskisi gibi.
//  - İkisi de yoksa düğme hiç çizilmez (yemekSec.js SES).
// Sonuç metni tek satır alanına eklenir ve ayrıştırıcı (ayir → ayristir.js) çalışır.
import { eklenti, yerel } from './surum.js';

export const DIL = 'tr-TR';
export const INTERNET_NOTU = 'İnternet gerekebilir';
export const IZIN_NOTU = 'Mikrofon izni kapalı';
export const AYAR_DUGMESI = globalThis.window && !yerel() ? 'Nasıl açılır?' : 'Uygulama ayarlarını aç'; // sayfa tarayıcının ayarını açamaz, yerini söyler
export const IZIN_KONUSU = 'rehber-mikrofon';
const ANLASILMADI = 'Ses anlaşılamadı; yazarak dene';

export const webSesi = (w = globalThis) => w.SpeechRecognition || w.webkitSpeechRecognition || null;

// 'apk' | 'web' | null
export function sesKaynagi({ w = globalThis, eklentiAl = eklenti } = {}) {
  if (eklentiAl('SpeechRecognition')) return 'apk';
  return webSesi(w) ? 'web' : null;
}

// Süren oturum: ilk dokunuşta, ilk await'ten ÖNCE eşzamanlı atanır; ikinci dokunuş her an durdurma sayılır.
let aktif = null;
export const dinliyorMu = () => !!aktif;

const varsayilan = {
  eklentiAl: eklenti,
  w: globalThis,
  bildir: (m) => import('./ui.js').then((u) => u.bildir(m)).catch(() => {}),
  // Daha önce soruldu mu (js/izin.js) ya da eski kart okundu mu: soruldu ise anlatmadan doğrudan telefonun penceresi
  anlatildi: () => Promise.all([import('./izin.js'), import('./hikaye.js')]).then(([i, h]) => !!i.cevap('mikrofon') || h.okundu(IZIN_KONUSU)).catch(() => true),
  // Tek küçük pencere: "İzin ver" devam() ile telefonun izin penceresini açar
  anlat: (devam) => import('./izin.js').then((m) => { m.izinSor('mikrofon', { baslik: 'Sesle yaz', neden: 'Kiloa sesini kaydetmez. Çevrimdışı ses paketi yoksa ses, telefonun tanıma hizmetine (çoğunlukla Google) gider.', iste: devam }); }),
  izinYaz: (evet) => import('./izin.js').then((m) => m.cevapYaz('mikrofon', evet)).catch(() => {}),
  satir: notSatiri,
};

/**
 * Mikrofon düğmesine dokunuş: dinliyorsa (ya da hazırlanıyorsa) durdurur, değilse dinler.
 * @returns {Promise<'tamam'|'bos'|'hata'|'durdu'|'izinYok'|'tanimaYok'|'anlatiliyor'|'yok'>}
 */
export async function sesleYaz(dugme, girdi, ayir, secenek = {}) {
  const o = { ...varsayilan, ...secenek };
  if (aktif) { aktif.durdur(); return 'durdu'; }
  const se = o.eklentiAl('SpeechRecognition');
  if (se) return oturumla(se, (ot) => apkYolu(se, ot, dugme, girdi, ayir, o));
  const Ses = webSesi(o.w);
  return Ses ? webYolu(Ses, dugme, girdi, ayir, o) : 'yok';
}

function oturumla(se, is) {
  const ot = { durduruldu: false, dinliyor: false, durdur() { ot.durduruldu = true; if (ot.dinliyor) se.stop().catch(() => {}); } };
  aktif = ot;
  return Promise.resolve().then(() => is(ot)).finally(() => { if (aktif === ot) aktif = null; });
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
    t.onerror = (e) => {
      if (/not-allowed|service-not-allowed/.test(e?.error || '')) { o.izinYaz?.(false); o.satir(girdi, 'izin'); sonuc = 'izinYok'; return; } // "anlaşılamadı" değil: izin kapalı
      o.bildir(ANLASILMADI); sonuc = 'hata';
    };
    t.onend = () => { dugme.classList.remove('dinliyor'); aktif = null; coz(sonuc); };
    try { t.start(); } catch { o.bildir(ANLASILMADI); sonuc = 'hata'; t.onend(); }
  });
}

// ---------- APK eklentisi
async function apkYolu(se, ot, dugme, girdi, ayir, o) {
  const izin = (await se.checkPermissions().catch(() => null))?.speechRecognition;
  if (ot.durduruldu) return 'durdu';
  if (izin === 'granted') return apkDinle(se, ot, dugme, girdi, ayir, o);
  const iste = async (ot2) => {
    const r = (await se.requestPermissions().catch(() => null))?.speechRecognition;
    o.izinYaz?.(r === 'granted');
    if (r !== 'granted') { o.satir(girdi, 'izin'); return 'izinYok'; }
    o.satir(girdi, null);
    return apkDinle(se, ot2, dugme, girdi, ayir, o);
  };
  if (await o.anlatildi()) return iste(ot);
  if (ot.durduruldu) return 'durdu';
  // Kart açıkken oturum biter; "İzin ver" yeni bir oturumla sürer
  return (await o.anlat(() => oturumla(se, iste))) ?? 'anlatiliyor';
}

const baslat = (se, cihazda) => se.start({ language: DIL, maxResults: 1, partialResults: false, popup: false, useOnDeviceRecognition: cihazda });
// Cihaz üstü tanıma başlayamadı: telefonun tanıma hizmetiyle bir kez daha dene
const cihazHatasi = (e) => /on-?device|language/i.test(String(e?.message || e || ''));
// Yalnız KURULU paket (AyarAc.sesPaketi); eski APK'da ya da hata olursa false (sunucu tanıması, indirme yok)
async function paketKurulu(o) {
  try { return (await o.eklentiAl('AyarAc')?.sesPaketi?.({ dil: DIL }))?.kurulu === true; } catch { return false; }
}

async function apkDinle(se, ot, dugme, girdi, ayir, o) {
  if ((await se.available().catch(() => null))?.available === false) {
    dugme.hidden = true;
    o.bildir('Bu telefonda ses tanıma yok; yazarak devam et');
    return 'tanimaYok';
  }
  let cihazda = await paketKurulu(o);
  if (ot.durduruldu) return 'durdu';
  o.satir(girdi, cihazda ? null : 'internet');
  ot.dinliyor = true;
  dugme.classList.add('dinliyor');
  try {
    let r;
    try { r = await baslat(se, cihazda); } catch (e) {
      if (!cihazda || ot.durduruldu || !cihazHatasi(e)) throw e;
      cihazda = false;
      o.satir(girdi, 'internet');
      r = await baslat(se, false);
    }
    const metin = String(r?.matches?.[0] || '').trim();
    if (!metin) { if (!ot.durduruldu) o.bildir(ANLASILMADI); return ot.durduruldu ? 'durdu' : 'bos'; }
    metniEkle(girdi, metin, ayir);
    return 'tamam';
  } catch {
    if (ot.durduruldu) return 'durdu';
    o.bildir(ANLASILMADI);
    return 'hata';
  } finally {
    ot.dinliyor = false;
    dugme.classList.remove('dinliyor');
  }
}

// Tek satır kutusunda, giriş satırının altında tek ikincil satır (K8). tur: 'internet' | 'izin' | null (kaldır)
function notSatiri(girdi, tur) {
  const satir = girdi?.closest?.('.satir');
  if (!satir) return;
  let p = satir.parentElement?.querySelector('[data-ses-not]');
  if (!tur) { p?.remove(); return; }
  if (!p) {
    p = document.createElement('p');
    p.className = 'ikincil kucuk ses-not';
    p.setAttribute('data-ses-not', '');
    satir.after(p);
  }
  if (tur === 'internet') { p.textContent = INTERNET_NOTU; return; }
  p.textContent = `${IZIN_NOTU}. `;
  const b = document.createElement('button');
  b.className = 'metin-dugme';
  b.type = 'button';
  b.textContent = AYAR_DUGMESI;
  b.onclick = () => import('./yonlendir.js').then((m) => m.yonlendir('mikrofon')).catch(() => {});
  p.append(b);
}
