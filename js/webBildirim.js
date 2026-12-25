// Web sürümünün hatırlatmaları (24 Aralık 2026). Tarayıcıda saatli bildirim yok; Kiloa AÇIKKEN saat gelince haber verilir:
// ekrandaysa altta küçük bir satırla, arka plandaki sekmedeyse (bilgisayar, Android Chrome) sistem bildirimiyle. Uygulama
// kapalıyken: sunucu ayarlıysa js/webPush.js; değilse ya da izin yoksa iPhone'da Takvim (js/takvimHatirlat.js).
// Yalnız Hatırlatmalar'ı (ya da Planım'da bir adımı) açmış kişide çalışır. Aynı plan: js/bildirim.js bildirimPlani.
import { store, anahtar } from './store.js';
import { bildirimPlani } from './bildirim.js';
import { gununGorevleri, gorevTamam } from './program.js';
import { bildir } from './ui.js';
import { pushVar, pushGonder, pushKapat, pushKuruldu } from './webPush.js';

export const GEC = 5 * 60000; // telefon uyuduysa geçmiş hatırlatma sonradan yağmaz
const izinli = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';
export const kurulu = () => navigator.standalone === true || !!globalThis.matchMedia?.('(display-mode: standalone)').matches;
export const istedi = (s = store.get()) => !!s.profil?.kurulum && (!!s.hatirlatma || Object.values(s.plan?.hatirlatma || {}).some(Boolean));

/** Saf: sıradaki hatırlatma (aynı planın en erkeni) ya da null */
export const siradaki = (plan) => plan.reduce((a, b) => (!a || b.zaman < a.zaman ? b : a), null);
const git = (rota) => { location.hash = `#/${rota || 'bugun'}`; };

export async function goster(b) {
  if (document.visibilityState === 'visible') { bildir(b.baslik, { eylem: { ad: 'Aç', calistir: () => git(b.rota) } }); return 'ekran'; }
  if (!izinli()) return null;
  const o = { body: b.metin, tag: `kiloa-${b.id}`, icon: 'icons/f6/icon-192.png', data: { rota: b.rota } };
  const r = await navigator.serviceWorker?.getRegistration?.().catch(() => null);
  if (r?.active) await r.showNotification(b.baslik, o);
  else new Notification(b.baslik, o).onclick = () => { globalThis.focus?.(); git(b.rota); };
  return 'sistem';
}

// Kapalıyken bildirimin listesi. Bildirim hizmeti ya da internet o an yanıt vermezse dakikada bir, beş kez yeniden denenir
let pushIs = Promise.resolve(true), yeniden = 0, deneme = 0;
export const pushSonucu = () => pushIs; // son gönderim ulaştı mı
function pushYolla(plan) {
  clearTimeout(yeniden);
  pushIs = pushGonder(plan).catch((e) => { console.warn('Bildirim kurulamadı', e?.name || '', e?.message || e); return false; });
  pushIs.then((ok) => { if (ok) deneme = 0; else if (deneme++ < 5) yeniden = setTimeout(webPlanla, 60000); });
}

let saat = 0;
export function webPlanla(simdi = new Date()) {
  clearTimeout(saat); saat = 0;
  if (!istedi()) { pushKapat().catch(() => {}); return null; }
  const plan = bildirimPlani(simdi, pushVar() ? 7 : 2), b = siradaki(plan);
  if (pushVar() && plan.length) pushYolla(plan); else { pushIs = Promise.resolve(true); pushKapat().catch(() => {}); }
  if (!b) return null;
  saat = setTimeout(() => {
    // Kayıt bu arada girildiyse plan zaten yenilendi; uykudan geç dönen saatli iş hiç göstermez
    if (Date.now() - b.zaman <= GEC && !(pushVar() && pushKuruldu())) goster(b).catch(() => {});
    webPlanla();
  }, Math.max(0, b.zaman - Date.now()));
  return b;
}

// ---------- Simgede sayı: bugün kalan iş. Yalnız ana ekrandaki uygulamada; iPhone'da bildirim izniyle gelir ----------
export const sayiVar = () => !!navigator.setAppBadge && kurulu();
export function kalanIs(a = anahtar()) {
  const gg = gununGorevleri(a);
  return gg ? gg.gorevler.filter((g) => !gorevTamam(g, a)).length : 0;
}
export function sayiYaz() {
  if (!sayiVar()) return;
  const n = store.get().simgeSayi ? kalanIs() : 0;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge())?.catch?.(() => {});
}
export function sayiAyarla(acik) { store.sessiz((s) => { s.simgeSayi = acik; }); sayiYaz(); }

let basladi = false, bekler = 0;
export function webBildirimBaslat() {
  if (basladi) return;
  basladi = true;
  const yap = () => { clearTimeout(bekler); bekler = 0; webPlanla(); sayiYaz(); };
  const tazele = () => { clearTimeout(bekler); bekler = setTimeout(yap, 800); };
  store.dinle(tazele);
  // Arka plana geçerken hemen yazılır: iPhone sayfayı donduracağı için bekleyen iş kaybolur
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tazele(); else if (bekler) yap(); else sayiYaz(); });
  navigator.serviceWorker?.addEventListener?.('message', (e) => { if (e.data?.kiloaRota) git(e.data.kiloaRota); });
  addEventListener('online', tazele);
  tazele();
}
