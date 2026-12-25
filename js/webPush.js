// Uygulama kapalıyken web bildirimi (iPhone'da ana ekrandaki uygulama iOS 16.4+, Android Chrome, bilgisayar). Hesap gerekmez.
// Üyelikle aynı ücretsiz sunucu (js/uyelikAyar.js SUNUCU) ve aşağıdaki anahtar dolu değilse bütünüyle kapalıdır: hiçbir şey
// istenmez, hiçbir yere gönderilmez. Tablo ve zamanlayıcı sunucu/supabase/kurulum.sql, gönderen saatler.ts.
// Gizlilik: sunucuya yalnız telefonun bildirim adresi ve saatler gider, giriş yapılmış olsa da hesaba bağlanmaz. Bildirim BOŞ
// gelir; yazısını servis çalışanı (sw.js 'push') telefondaki plandan kurar. Kilo, öğün, ad hiçbir zaman gitmez.
import { SUNUCU as UYELIK } from './uyelikAyar.js';
import { store } from './store.js';
import { webPushOlur, yerel } from './surum.js';
const ANAHTAR = 'BOmmGisbA4OMcwP2zuXgX8Slh-8rdrCSgBZ3KvdxxhiDdDyRUcQUY7FnP04bpyZmTNiqxipylij18l861IQuC5M'; // bildirim imzasının açık yarısı (base64url, gizli değil): public.ayar.acik
export let SUNUCU = UYELIK && ANAHTAR ? { adres: UYELIK.adres, anahtar: UYELIK.anahtar, imza: ANAHTAR } : null;
/** Testler ve deneme sunucusu için */
export const pushSunucusu = (s) => { SUNUCU = s; son = ''; };
export const PLAN_DEPO = 'kiloa-plan', PLAN_YOL = './_kiloa-plan'; // sw.js ile aynı
const kurulu = () => navigator.standalone === true || !!globalThis.matchMedia?.('(display-mode: standalone)').matches;
/** Bu tarayıcıda kapalıyken bildirim gelebilir mi (izin verilmiş olması gerekmez). iPhone'da yalnız ana ekrandaki uygulamada */
export const pushOlur = (sunucu = SUNUCU) => !!sunucu && !yerel() && 'PushManager' in globalThis && typeof Notification !== 'undefined' && 'serviceWorker' in navigator && (kurulu() || !/iPhone|iPad|iPod/.test(navigator.userAgent));
webPushOlur.sor = () => pushOlur();
const izinli = (sunucu) => pushOlur(sunucu) && Notification.permission === 'granted';
/** Kişi sunucuya adres ve saat gitmesini de onayladı mı (js/izin.js 'sunucu'). Eski bildirim izni bunun yerine geçmez */
export const pushVar = (sunucu = SUNUCU) => izinli(sunucu) && store.get().izin?.sunucu?.cevap === 'evet';

/** Servis çalışanının okuyacağı plan (telefonda kalır): saat, başlık, yazı, açılacak ekran */
export const planOzeti = (plan) => plan.map((b) => ({ z: +b.zaman, b: b.baslik, m: b.metin, r: b.rota }));
export async function planSakla(plan) {
  const c = await caches.open(PLAN_DEPO);
  await c.put(PLAN_YOL, new Response(JSON.stringify(planOzeti(plan)), { headers: { 'Content-Type': 'application/json' } }));
}
/** Sunucuya giden her şey: adres ve dakikaya yuvarlanmış saatler */
export const gonderilecek = (adres, plan) => ({ adres, saatler: [...new Set(plan.map((b) => Math.round(+b.zaman / 60000) * 60))].sort((a, b) => a - b) });

const bayt = (m) => Uint8Array.from(atob(m.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
const cagir = (sunucu, ad, govde) => fetch(`${sunucu.adres}/rest/v1/rpc/${ad}`, { method: 'POST', keepalive: true, headers: { apikey: sunucu.anahtar, 'Content-Type': 'application/json' }, body: JSON.stringify(govde) });
const ayniMi = (a, imza) => { const k = a.options?.applicationServerKey; return !k || String(new Uint8Array(k)) === String(bayt(imza)); };
const zamani = (g) => JSON.stringify([g.adres, g.saatler]);
let son = '', sira = Promise.resolve(); // saatler değişmediyse ağa çıkılmaz; yazmalar sırayla gider, eski liste yeniyi ezmez
export const pushKuruldu = () => !!son; // sunucu listeyi aldı: aynı haber sayfadan bir daha verilmez
export function pushGonder(plan, sunucu = SUNUCU) {
  if (!pushVar(sunucu)) return Promise.resolve(false);
  return (sira = sira.catch(() => {}).then(async () => {
    const r = await navigator.serviceWorker.ready;
    await planSakla(plan); // önce telefondaki yazı: internet yoksa da kaydı girilen iş "yazmadın" demez
    let a = await r.pushManager.getSubscription();
    if (a && !ayniMi(a, sunucu.imza)) { await a.unsubscribe(); a = null; }
    a ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bayt(sunucu.imza) });
    const g = gonderilecek(a.endpoint, plan), iz = zamani(g);
    if (iz === son) return true;
    const y = await cagir(sunucu, 'bildirim_yaz', { p_adres: g.adres, p_saatler: g.saatler }).catch(() => null);
    son = y?.ok ? iz : '';
    return !!y?.ok;
  }));
}
/** Hatırlatmaların hepsi kapandı ya da kayıtlar silindi: sunucudaki adres ve saatler de silinir */
export function pushKapat(sunucu = SUNUCU) {
  if (!izinli(sunucu)) return Promise.resolve();
  return (sira = sira.catch(() => {}).then(async () => {
    const a = await (await navigator.serviceWorker.getRegistration())?.pushManager?.getSubscription();
    son = '';
    if (!a) return;
    // Sunucu silemediyse abonelik durur, sonraki açılışta yeniden denenir
    if (!(await cagir(sunucu, 'bildirim_sil', { p_adres: a.endpoint }).catch(() => null))?.ok) return;
    await a.unsubscribe().catch(() => {});
    await caches.delete(PLAN_DEPO);
  }));
}
