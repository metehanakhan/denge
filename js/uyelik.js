// Üyelik: Google ya da e-posta koduyla giriş, oturum, açık onay, hesap silme ve eşitlemenin zamanlaması. Dış kitaplık yok;
// Supabase'in giriş ve veri adresleri düz fetch ile çağrılır. SUNUCU null iken bütünüyle kapalıdır: hiçbir istek atılmaz.
// Tablolar ve yetkiler sunucu/supabase/uyelik.sql, birleştirme js/esitle.js, ekranlar js/uyelikCizim.js.
//
// Google (web): tarayıcı Google'a gider, imzalı kimlikle (id_token) geri döner; Supabase imzayı ve nonce'u denetler. Gizli
// istemci anahtarı gerekmez, bu dosyadaki değerlerin hepsi herkese açık olabilir. Android'de Google, WebView içinden girişe
// izin vermez; orada telefonun kendi hesap seçicisi açılır (eklenti SocialLogin).
import { store, SURUM_VERI } from './store.js';
import { esitle, BOS } from './esitle.js';

export const SUNUCU = null; // { adres: 'https://….supabase.co', anahtar: 'sb_publishable_…', google: '….apps.googleusercontent.com' }
export const ONAY_METNI = '2026-12'; // aydınlatma metninin sürümü; metin değişirse onay yeniden istenir
const OTURUM = 'kiloa.oturum', GIRIS = 'kiloa.giris', SAHIP = 'kiloa.sahip', UYE = 'kiloa.uye';

let S = SUNUCU, al = (...a) => fetch(...a);
/** Testler ve deneme sunucusu için */
export function sunucuAyarla(s, f) { S = s; if (f) al = f; }
export const uyelikVar = () => !!S;

const oku = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const yaz = (k, v) => { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); };
export class UyelikHatasi extends Error { constructor(kod, durum = 0) { super(kod); this.kod = kod; this.durum = durum; } }

async function istek(yol, govde, jeton = null, yontem = 'POST') {
  let r;
  try {
    r = await al(S.adres + yol, { method: yontem, headers: { apikey: S.anahtar, 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) },
      ...(govde === undefined ? {} : { body: JSON.stringify(govde) }), ...(globalThis.AbortSignal?.timeout ? { signal: AbortSignal.timeout(20000) } : {}) });
  } catch { throw new UyelikHatasi('ag'); }
  const m = await r.text(); let j = null;
  try { j = m ? JSON.parse(m) : null; } catch { /* düz yazı */ }
  if (!r.ok) throw new UyelikHatasi(j?.error_code || j?.message || j?.error || `http-${r.status}`, r.status);
  return j;
}

// ---------- Oturum ----------
const dinleyen = new Set();
export const uyelikDinle = (f) => { dinleyen.add(f); return () => dinleyen.delete(f); };
const haber = () => dinleyen.forEach((f) => { try { f(); } catch { /* ekran kapanmış */ } });
export const oturum = () => (S ? oku(OTURUM) : null);
export const uye = () => (oturum() ? oku(UYE) : null); // son bilinen üyelik: { no, kayit, saklama, metin, yonetici }
function oturumYaz(j) {
  const k = j.user || {}, m = k.user_metadata || {};
  yaz(OTURUM, { a: j.access_token, r: j.refresh_token, bitis: Date.now() + (j.expires_in || 3600) * 1000, id: k.id, eposta: k.email || '', ad: m.full_name || m.name || '', ilkAd: m.given_name || '' });
}
const kilit = (ad, f) => (navigator.locks?.request ? navigator.locks.request(ad, f) : f());
/** Geçerli giriş anahtarı; bitmek üzereyse yenilenir (iki sekme aynı anda yenilemesin diye kilitli) */
export async function jeton() {
  if (!oturum()) throw new UyelikHatasi('giris-yok');
  if (oturum().bitis - Date.now() > 60000) return oturum().a;
  return kilit('kiloa-oturum', async () => {
    const o = oturum();
    if (!o) throw new UyelikHatasi('giris-yok');
    if (o.bitis - Date.now() > 60000) return o.a;
    try { oturumYaz(await istek('/auth/v1/token?grant_type=refresh_token', { refresh_token: o.r })); } catch (e) {
      // Yalnız sunucu "bu oturum bitti" derse çıkılır; internet yoksa oturum da kayıtlar da kalır
      if (e.durum >= 400 && e.durum < 500 && e.durum !== 429 && e.durum !== 408) { yaz(OTURUM, null); haber(); throw new UyelikHatasi('giris-yok'); }
      throw e;
    }
    return oturum().a;
  });
}
const rpc = async (ad, govde = {}) => istek(`/rest/v1/rpc/${ad}`, govde, await jeton());

// ---------- Giriş ----------
const b64u = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rastgele = () => b64u(crypto.getRandomValues(new Uint8Array(24)));
const ozetle = async (m) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m))), (x) => x.toString(16).padStart(2, '0')).join('');
export const donusAdresi = () => new URL('./', location.href.split('#')[0].split('?')[0]).href;
const yerliGiris = () => (globalThis.window?.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.SocialLogin || null : null);
const kimlikle = async (id_token, nonce) => { oturumYaz(await istek('/auth/v1/token?grant_type=id_token', { provider: 'google', id_token, nonce })); return girisSonu(); };

/** Tek dokunuş. Android'de hesap seçici açılır ve üyelik döner; web'de sayfa Google'a gider (dönüş: girisDonusu). */
export async function googleIleGir() {
  const nonce = rastgele(), h = await ozetle(nonce), y = yerliGiris();
  if (y) {
    await y.initialize({ google: { webClientId: S.google } });
    let r;
    try { r = await y.login({ provider: 'google', options: { nonce: h } }); } catch (e) { throw new UyelikHatasi(/cancel|iptal|16/i.test(String(e?.message)) ? 'vazgecti' : 'google'); }
    if (!r?.result?.idToken) throw new UyelikHatasi('google');
    return kimlikle(r.result.idToken, nonce);
  }
  const state = rastgele();
  yaz(GIRIS, { nonce, state, z: Date.now() });
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: S.google, redirect_uri: donusAdresi(), response_type: 'id_token', scope: 'openid email profile', nonce: h, state, prompt: 'select_account', hl: 'tr' }));
  return null;
}
export const donusMu = (hash = location.hash) => /^#(?!\/).*\b(id_token|error)=/.test(hash);
/** Google'dan dönüş (app.js açılışta donusMu ise çağırır). Adres çubuğundaki kimlik hemen silinir. */
export async function girisDonusu() {
  const p = new URLSearchParams(location.hash.slice(1)), g = oku(GIRIS);
  history.replaceState(history.state, '', location.pathname + '#/bugun');
  yaz(GIRIS, null);
  if (!S || !g || p.get('state') !== g.state || Date.now() - g.z > 15 * 60000) throw new UyelikHatasi('eslesmedi');
  if (p.get('error')) throw new UyelikHatasi(p.get('error') === 'access_denied' ? 'vazgecti' : 'google');
  return kimlikle(p.get('id_token'), g.nonce);
}
const adresTemiz = (e) => String(e || '').trim().toLowerCase();
export const epostaGecerli = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(adresTemiz(e));
export const kodYolla = (e) => istek('/auth/v1/otp', { email: adresTemiz(e), create_user: true });
export async function kodGir(e, kod) { oturumYaz(await istek('/auth/v1/verify', { type: 'email', email: adresTemiz(e), token: String(kod).replace(/\D/g, '') })); return girisSonu(); }

/** Girişten sonra: üyelik ve bu telefondaki kayıtların durumu. baska: telefondaki kayıtlar başka bir hesabındı, sorulmadan katılmaz. */
const baskasinin = () => { const s = oku(SAHIP); return !!s && s !== oturum()?.id && !!store.get().profil.kurulum; };
/** "Bu kayıtlar başka bir hesabındı" sorusunun cevabı: telefondakiler bu hesaba katılır ya da (ekran sildikten sonra) boş başlanır */
export const sahiplen = () => yaz(SAHIP, oturum().id);
async function girisSonu() {
  const u = await uyeligim(), kayitli = !!store.get().profil.kurulum;
  return { ...u, baska: baskasinin(), kayitli, onayGerek: !u.saklama || u.metin !== ONAY_METNI };
}
export async function uyeligim() { const u = await rpc('uyeligim'); yaz(UYE, u); haber(); return u; }

// ---------- Onay, çıkış, silme ----------
export async function onayVer() { await depo.sil(); await rpc('onay_yaz', { p_verildi: true, p_metin: ONAY_METNI }); await uyeligim(); return simdiEsitle(); }
/** Saklamayı kapat: sunucudaki kopya hemen silinir, telefondaki kalır */
export async function onayGeriAl() { await rpc('onay_yaz', { p_verildi: false, p_metin: ONAY_METNI }); await depo.sil(); yaz(SAHIP, null); return uyeligim(); }
async function yerelCik() { yaz(OTURUM, null); yaz(UYE, null); await depo.sil().catch(() => {}); haber(); }
/** Çıkış: önce bekleyenler yollanır (olursa), sonra oturum kapanır. Telefondaki kayıtlar kalır; kimin olduğu unutulmaz. */
export async function cikis() {
  if (uye()?.saklama) await simdiEsitle().catch(() => {});
  const j = await jeton().catch(() => null);
  await yerelCik();
  if (j) await istek('/auth/v1/logout?scope=local', undefined, j).catch(() => {});
}
export async function hesabiSil() { await rpc('hesabimi_sil'); yaz(SAHIP, null); await yerelCik(); }
export const yoneticiOzet = () => rpc('yonetici_ozet');

// ---------- Eşitleme ----------
// Taban (en son eşitlenen hâl) kendi IndexedDB'sinde; "Tüm verileri sil" ve çıkış siler
function idb() {
  let soz = null;
  const islem = async (mod, f) => {
    const d = await (soz ??= new Promise((coz, red) => { const r = indexedDB.open('kiloa-esit', 1); r.onupgradeneeded = () => r.result.createObjectStore('taban'); r.onsuccess = () => coz(r.result); r.onerror = () => { soz = null; red(r.error); }; }));
    return new Promise((coz, red) => { const t = d.transaction('taban', mod), r = f(t.objectStore('taban')); t.oncomplete = () => coz(r?.result); t.onerror = t.onabort = () => red(t.error); });
  };
  return { oku: () => islem('readonly', (d) => d.get('son')), yaz: (v) => islem('readwrite', (d) => d.put(v, 'son')), sil: () => islem('readwrite', (d) => d.delete('son')) };
}
let depo = idb();
export function depoAyarla(d) { depo = d; }

let durum = { is: 'bos', son: 0, hata: null }, calisan = null, zaman = null, bekleme = 0;
/** { is: 'bos'|'calisiyor'|'tamam'|'bekliyor'|'dolu'|'surum', son: ms, hata } */
export const esitDurumu = () => ({ ...durum, son: durum.son || oku(UYE)?.sonEsit || 0 });
export function simdiEsitle() {
  if (!S || !oturum() || !uye()?.saklama || baskasinin()) return Promise.resolve(null);
  return (calisan ??= kilit('kiloa-esit', async () => {
    durum = { ...durum, is: 'calisiyor' }; haber();
    const id = oturum()?.id;
    try {
      const r = await esitle({ store, veriSurumu: SURUM_VERI, cagir: (g) => rpc('esitle', g), depo: { yaz: (t) => depo.yaz({ ...t, uid: id }), oku: async () => { const t = await depo.oku(); return t && t.uid === id ? t : BOS(); } } });
      if (r.durdu) durum = { ...durum, is: r.durdu === 'surum' ? 'surum' : 'bos', hata: null };
      else { yaz(SAHIP, id); durum = { is: 'tamam', son: Date.now(), hata: null }; yaz(UYE, { ...oku(UYE), sonEsit: durum.son }); }
      bekleme = 0;
      return r;
    } catch (e) {
      if (/onay-yok/.test(e.kod)) { yaz(UYE, { ...oku(UYE), saklama: false }); durum = { ...durum, is: 'bos', hata: null }; return null; } // öteki telefonda kapatılmış
      durum = { ...durum, is: /dolu|buyuk/.test(e.kod) ? 'dolu' : 'bekliyor', hata: e.kod || String(e.message) };
      bekleme = Math.min(bekleme ? bekleme * 2 : 15000, 15 * 60000); planla(bekleme);
      throw e;
    }
  }).finally(() => { calisan = null; haber(); }));
}
function planla(ms) { clearTimeout(zaman); zaman = setTimeout(() => simdiEsitle().catch(() => {}), ms); }
/** app.js açılışta bir kez çağırır; üye değilse hiçbir şey yapmaz */
export function uyelikBaslat() {
  if (!S) return;
  store.dinle(() => { if (!calisan && uye()?.saklama) planla(Math.max(4000, bekleme)); });
  document.addEventListener('visibilitychange', () => { if (uye()?.saklama && !calisan) planla(document.visibilityState === 'hidden' ? 0 : 800); });
  window.addEventListener('online', () => { if (uye()?.saklama) { bekleme = 0; planla(500); } });
  if (oturum()) uyeligim().then((u) => { if (u.saklama) planla(500); }).catch(() => { if (uye()?.saklama) planla(5000); });
}
