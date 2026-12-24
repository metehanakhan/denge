// Uygulama kapalıyken web bildirimi (iPhone'da ana ekrandaki uygulama, Android Chrome, bilgisayar): uygulama tarafı HAZIR,
// SUNUCU null iken bütünüyle kapalıdır; hiçbir şey istenmez, hiçbir yere gönderilmez. Açmak kullanıcı kararıdır (docs/IPHONE.md).
// Gizlilik: sunucuya yalnız telefonun bildirim adresi ve saatler gider. Bildirim BOŞ gelir; yazısını servis çalışanı (sw.js 'push')
// telefondaki plandan kurar. Kayıt girilince o saat listeden çıkar. Kilo, öğün, ad hiçbir zaman gitmez.
export const SUNUCU = null; // { adres: 'https://…', anahtar: 'VAPID açık anahtarı (base64url)' }
export const PLAN_DEPO = 'kiloa-plan', PLAN_YOL = './_kiloa-plan'; // sw.js ile aynı
const kurulu = () => navigator.standalone === true || !!globalThis.matchMedia?.('(display-mode: standalone)').matches;
export const pushVar = (sunucu = SUNUCU) => !!sunucu && 'PushManager' in globalThis && typeof Notification !== 'undefined' && Notification.permission === 'granted' && (kurulu() || !/iPhone|iPad|iPod/.test(navigator.userAgent));

/** Servis çalışanının okuyacağı plan (telefonda kalır): saat, başlık, yazı, açılacak ekran */
export const planOzeti = (plan) => plan.map((b) => ({ z: +b.zaman, b: b.baslik, m: b.metin, r: b.rota }));
export async function planSakla(plan) {
  const c = await caches.open(PLAN_DEPO);
  await c.put(PLAN_YOL, new Response(JSON.stringify(planOzeti(plan)), { headers: { 'Content-Type': 'application/json' } }));
}
/** Sunucuya giden her şey: adres ve dakikaya yuvarlanmış saatler */
export const gonderilecek = (adres, plan) => ({ adres, saatler: [...new Set(plan.map((b) => Math.round(+b.zaman / 60000) * 60))].sort((a, b) => a - b) });

const bayt = (m) => Uint8Array.from(atob(m.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
let son = ''; // saatler değişmediyse ağa çıkılmaz
export async function pushGonder(plan, sunucu = SUNUCU) {
  if (!pushVar(sunucu)) return false;
  const r = await navigator.serviceWorker.ready;
  const a = (await r.pushManager.getSubscription()) || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bayt(sunucu.anahtar) });
  await planSakla(plan);
  const govde = JSON.stringify(gonderilecek(a.endpoint, plan));
  if (govde === son) return true;
  const ok = (await fetch(`${sunucu.adres}/saatler`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: govde })).ok;
  if (ok) son = govde;
  return ok;
}
export async function pushKapat(sunucu = SUNUCU) {
  const a = await (await navigator.serviceWorker?.getRegistration?.())?.pushManager?.getSubscription?.();
  if (!a) return;
  if (sunucu) await fetch(`${sunucu.adres}/saatler`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adres: a.endpoint }) }).catch(() => {});
  await a.unsubscribe().catch(() => {});
  await caches.delete(PLAN_DEPO);
}
