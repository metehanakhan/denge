// İzinlerin tek akışı (24 Aralık 2026, kullanıcı: "gerekli izinleri kullanıcıya hatırlat iste, kullanıcı vermezse karşısına
// çıkarma tekrar tekrar düşmesin önüne"). Kurallar:
//  1. İzin, işe yaradığı anda ve nedeni bir cümleyle söylenerek istenir; o işe hiç yaramayacaksa istenmez.
//  2. "Şimdi değil", kapatma ya da sistemin penceresinde ret: s.izin[id] = 'hayir'. Aynı istek kendiliğinden bir daha çıkmaz.
//     Kayıt veriyle birlikte durur, sürüm güncellemesi silmez.
//  3. Kişi isterse Ayarlar > İzinler'den (js/izinEkran.js) açar; sistem artık sormuyorsa telefonun ayarı açılır.
// Tembel yüklenir (ilk yükleme sınırı). İlk yükteki modüller yalnız store'daki s.izin'e bakar (js/program.js).
import { store, anahtar } from './store.js';
import { eklenti, yerel, iphoneWeb } from './surum.js';
import { sayfaAc, esc } from './ui.js';
import { simgeKutusu } from './simgeler.js';
import { pushOlur } from './webPush.js';

// ---------- Kişinin cevabı ----------
export const cevap = (id, s = store.get()) => s.izin?.[id]?.cevap || null; // 'evet' | 'hayir' | null (hiç sorulmadı)
export function cevapYaz(id, evet) {
  const yeni = evet ? 'evet' : 'hayir';
  if (cevap(id) === yeni) return;
  store.sessiz((s) => { s.izin = { ...(s.izin || {}), [id]: { cevap: yeni, t: anahtar() } }; });
}

// ---------- Sistem ne diyor: 'acik' | 'sor' (penceresi açılabilir) | 'ayar' (artık yalnız ayardan) | 'yok' (burada böyle bir izin yok)
const COZ = { granted: 'acik', denied: 'ayar', limited: 'acik' };
const coz = (x) => (x ? COZ[x] || 'sor' : 'yok');
const kurulu = () => navigator.standalone === true || !!globalThis.matchMedia?.('(display-mode: standalone)').matches;
// Safari ve Firefox bazı adları tanımaz: o zaman sistem bilinmez, kişinin son cevabı geçerlidir
async function tarayiciIzni(ad, id) {
  try { const d = (await navigator.permissions.query({ name: ad })).state; if (d !== 'prompt') return coz(d); } catch { /* bilinmiyor */ }
  return cevap(id) === 'evet' && !iphoneWeb() ? 'acik' : 'sor';
}
const ln = () => eklenti('LocalNotifications');
const se = () => eklenti('SpeechRecognition');

export const IZINLER = {
  bildirim: {
    ad: 'Bildirim', simge: 'zil', neden: 'Tartı, öğün ve zamanlayıcı saatinde haber verir.', ayar: 'bildirim',
    // iPhone'da yalnız ana ekrandaki uygulamada var; Safari sekmesinde Notification hiç tanımlı değil
    async durum() { return ln() ? coz((await ln().checkPermissions().catch(() => null))?.display || 'prompt') : yerel() || typeof Notification === 'undefined' ? 'yok' : coz(Notification.permission === 'default' ? 'prompt' : Notification.permission); },
    // Safari dokunuşun içinde ister: burada istekten önce hiçbir şey beklenmez
    iste: () => (ln() ? ln().requestPermissions().then((r) => r.display === 'granted') : Notification.requestPermission().then((r) => r === 'granted')),
  },
  // Web'de uygulama kapalıyken bildirim: telefonun adresi ve saatler sunucuya gider, bu yüzden ayrı onay (js/webPush.js)
  sunucu: {
    ad: 'Kiloa kapalıyken de haber versin mi?', simge: 'zil', neden: 'Bunun için telefonunun bildirim adresi ve hatırlatma saatlerin Supabase’in Avrupa’daki sunucusunda durur. Adın, kilon ve öğünlerin gitmez.', ayar: 'bildirim',
    async durum() { if (!pushOlur()) return 'yok'; const d = await IZINLER.bildirim.durum(); return d === 'acik' && cevap('sunucu') !== 'evet' ? 'sor' : d; },
    iste: () => IZINLER.bildirim.iste().then((v) => { cevapYaz('bildirim', v); return v; }),
  },
  kamera: {
    ad: 'Kamera', simge: 'kamera', neden: 'Barkod okur, ilerleme fotoğrafı çeker.', ayar: 'kamera',
    durum: async () => (navigator.mediaDevices?.getUserMedia ? tarayiciIzni('camera', 'kamera') : 'yok'),
    iste: () => navigator.mediaDevices.getUserMedia({ video: true }).then((a) => { a.getTracks().forEach((t) => t.stop()); return true; }),
  },
  mikrofon: {
    ad: 'Mikrofon', simge: 'mikrofon', neden: 'Söylediğini yazıya çevirir. Sesin kaydedilmez.', ayar: 'mikrofon',
    async durum() { return se() ? coz((await se().checkPermissions().catch(() => null))?.speechRecognition || 'prompt') : yerel() || !(globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition) ? 'yok' : tarayiciIzni('microphone', 'mikrofon'); },
    iste: () => (se() ? se().requestPermissions().then((r) => r?.speechRecognition === 'granted') : navigator.mediaDevices.getUserMedia({ audio: true }).then((a) => { a.getTracks().forEach((t) => t.stop()); return true; })),
  },
  // Android 10 ve altında Belgeler klasörüne yedek yazmak için; yenisinde bu izin yoktur
  dosya: {
    ad: 'Dosyalar', simge: 'yedekOnay', neden: 'Haftalık yedeğini Belgeler klasörüne yazar.', ayar: 'uygulama',
    async durum() { const f = eklenti('Filesystem'); return f?.checkPermissions ? coz((await f.checkPermissions().catch(() => null))?.publicStorage || 'prompt') : 'yok'; },
    iste: () => eklenti('Filesystem').requestPermissions().then((r) => r?.publicStorage === 'granted'),
  },
};
export const izinDurumu = (id) => IZINLER[id].durum().catch(() => 'sor');

/** Sistemin penceresini açar ve cevabı yazar. Dokunuşun içinden, beklemeden çağrılır. */
export function izinIste(id) {
  let soz;
  try { soz = Promise.resolve(IZINLER[id].iste()); } catch { soz = Promise.resolve(false); }
  // Kamera yok, başka uygulamada gibi hatalar kişinin "hayır"ı değildir: kaydedilmez
  let ret = true;
  return soz.catch((e) => { ret = !e?.name || /NotAllowed|Security/.test(e.name); return false; }).then((evet) => { if (evet || ret) cevapYaz(id, evet); globalThis.dispatchEvent?.(new CustomEvent('kiloa:izin', { detail: { id, evet } })); return evet; });
}

/** Hatırlatmanın izni: kapalıyken de gelebiliyorsa sunucu onayıyla birlikte, değilse yalnız bildirim */
export const hatirlatmaIzinAdi = () => (pushOlur() ? 'sunucu' : 'bildirim');
/** Kişi kendisi "Aç"a dokundu: sunucuya giden varsa önce ne gittiği yazar, yoksa doğrudan sistemin penceresi */
export const izinAc = (id) => (id === 'sunucu' ? izinSor(id) : izinIste(id));

export function stil() {
  if (document.querySelector('link[data-izin]')) return Promise.resolve();
  return new Promise((r) => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/izin.css', onload: r, onerror: r }); l.dataset.izin = ''; document.head.append(l); });
}

/** Tek küçük pencere: ne için gerektiği ve iki düğme. Döner: verildi mi. Kapatmak da "şimdi değil"dir. */
export async function izinSor(id, { baslik, neden, evet = 'İzin ver', iste = () => izinIste(id) } = {}) {
  await stil();
  const x = IZINLER[id];
  return new Promise((bitir) => {
    let soz = null;
    const { sayfa, kapat } = sayfaAc({
      baslik: baslik || x.ad, sinif: 'izin-sayfa',
      icerik: `<div class="iz-sor">${simgeKutusu(x.simge, 72)}<p>${esc(neden || x.neden)}</p>
        <button class="dugme tam" data-iz-evet>${esc(evet)}</button><button class="metin-dugme" data-kapat>Şimdi değil</button></div>`,
      onKapat: () => { if (!soz) { cevapYaz(id, false); bitir(false); } },
    });
    sayfa.querySelector('[data-iz-evet]').onclick = () => { soz = iste(); kapat(); bitir(soz); };
  });
}

/** Bir iş için izin gerekiyor. Açıksa true; daha önce hayır dendiyse ya da sistem artık sormuyorsa pencere AÇILMADAN false. */
export async function izinAl(id, secenek) {
  const d = await izinDurumu(id);
  if (d === 'acik') return true;
  if (d !== 'sor' || cevap(id) === 'hayir') return false;
  return izinSor(id, secenek);
}

/** Tarayıcıda kapatılmış izin nereden açılır (sayfa tarayıcının ayarını açamaz) */
export function tarayiciYolu(id, ua = navigator.userAgent) {
  const ad = IZINLER[id]?.ad || 'İzin';
  if (/iPhone|iPad|iPod/.test(ua)) return id === 'bildirim' && kurulu() ? 'iPhone Ayarlar › Bildirimler › Kiloa' : id === 'bildirim' ? 'Önce Kiloa’yı ana ekranına ekle' : `iPhone Ayarlar › Uygulamalar › Safari › ${ad}`;
  return `Adres çubuğunun solundaki simge › ${ad}`;
}
