// Üyelik: Google ya da e-posta ve şifreyle giriş, oturum, açık onay, hesap silme ve eşitlemenin zamanlaması. Dış kitaplık yok;
// Supabase'in giriş ve veri adresleri düz fetch ile çağrılır. Ayarlar js/uyelikAyar.js; boşken hiçbir istek atılmaz.
// Tablolar ve yetkiler sunucu/supabase/uyelik.sql, birleştirme js/esitle.js, ekranlar js/uyelikCizim.js.
//
// Google (web): tarayıcı Google'a gider, imzalı kimlikle (id_token) geri döner; Supabase imzayı ve nonce'u denetler. Gizli
// istemci anahtarı gerekmez, bu dosyadaki değerlerin hepsi herkese açık olabilir. Android'de Google, WebView içinden girişe
// izin vermez; orada telefonun kendi hesap seçicisi açılır (eklenti SocialLogin).
//
// E-posta (24 Aralık, kullanıcı): şifre kaydolurken belirlenir, kod yalnız ilk kayıtta gelir. Şifre yalnız Supabase'in kendi
// kimlik sistemindedir; bu dosya onu saklamaz, günlüğe yazmaz, tablolarımıza göndermez.
import { SUNUCU, SORUMLU, ONAY_METNI } from './uyelikAyar.js';
import { store, SURUM_VERI } from './store.js';
import { esitle, BOS } from './esitle.js';
import { bolmeSahibi, sahipYap, bolmeBul, bolmeyeGec, yeniBolme, sahipsizBolme, etkinBolme, bolmeli, bolmeDegisti } from './bolme.js';

export { ONAY_METNI };
const OTURUM = 'kiloa.oturum', GIRIS = 'kiloa.giris', UYE = 'kiloa.uye', BEKLEYEN = 'kiloa.bekleyen', SORULDU = 'kiloa.onaySoruldu', BILGI = 'kiloa.uyBilgi';
export const KOD_OMRU = 10 * 60000, KOD_ARASI = 60000; // Supabase > Auth: e-posta kodu 600 sn, iki ileti arası 60 sn

let S = SUNUCU && SORUMLU.ad && SORUMLU.eposta ? SUNUCU : null, al = (...a) => fetch(...a);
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
/** Google'dan dönüş. Kimlik adres çubuğundan açılışta silinir (js/app.js), buraya elden verilir. */
export async function girisDonusu(hash = location.hash) {
  const p = new URLSearchParams(hash.slice(1)), g = oku(GIRIS);
  if (donusMu()) history.replaceState(history.state, '', location.pathname + '#/bugun');
  yaz(GIRIS, null);
  if (!S || !g || p.get('state') !== g.state || Date.now() - g.z > 15 * 60000) throw new UyelikHatasi('eslesmedi');
  if (p.get('error')) throw new UyelikHatasi(p.get('error') === 'access_denied' ? 'vazgecti' : 'google');
  return kimlikle(p.get('id_token'), g.nonce);
}
const adresTemiz = (e) => String(e || '').trim().toLowerCase();
export const epostaGecerli = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(adresTemiz(e));
const sinir = (e) => e.durum === 429 || /rate_limit/.test(e.kod);
/** Ekranda gösterilecek hata adı (js/uyelikCizim.js UY_HATA) */
export function hataAdi(e) {
  const k = String(e?.kod || '');
  if (k === 'ag') return 'ag';
  if (sinir(e || {})) return 'cok';
  if (/invalid_credentials|invalid_grant|user_not_found/.test(k)) return 'giris';
  if (/weak_password/.test(k)) return 'kolay';
  if (/email_address_invalid|validation_failed/.test(k)) return 'adres';
  if (/otp_expired|token.*(expired|invalid)|otp_disabled/i.test(k)) return Date.now() - (oku(BEKLEYEN)?.z || 0) > KOD_OMRU ? 'bitti' : 'kod';
  return 'baska';
}
// Kod bekleyen iş: uygulama kapanıp açılsa da kod ekranından sürer. Şifre burada durmaz; kapanırsa koddan sonra yeniden istenir.
export function bekleyenKod() { const b = oku(BEKLEYEN); return b && Date.now() - b.z < 864e5 ? b : null; }
export const bekleyeniBirak = () => yaz(BEKLEYEN, null);
const kodBekle = (eposta, tur, kip) => { const b = { eposta: adresTemiz(eposta), tur, kip, z: Date.now() }; yaz(BEKLEYEN, b); return b; };
/** Yeni kod istemeye kalan saniye */
export const kodaKalan = () => { const b = oku(BEKLEYEN); return b ? Math.max(0, Math.ceil((b.z + KOD_ARASI - Date.now()) / 1000)) : 0; };

/**
 * E-postayla kayıt. Adres zaten kayıtlıysa (Google ile de olsa) Supabase bunu söylemez, yalnız kimliği boş döner. Dışarıya belli
 * edilmez: adresin sahibine şifre yenileme kodu gider; kodu girerse kendi hesabına döner, ikinci hesap açılmaz.
 */
export async function kaydol(eposta, sifre) {
  const e = adresTemiz(eposta), j = await istek('/auth/v1/signup', { email: e, password: sifre }), k = j?.user || j;
  if (j?.access_token) { oturumYaz(j); return { tamam: true, ...(await girisSonu(true)) }; }
  if (Array.isArray(k?.identities) && !k.identities.length) { await istek('/auth/v1/recover', { email: e }); return kodBekle(e, 'recovery', 'kayit'); }
  return kodBekle(e, 'signup', 'kayit');
}
/** Şifremi unuttum: adres kayıtlı olsa da olmasa da aynı cevap */
export async function sifreIste(eposta) { await istek('/auth/v1/recover', { email: adresTemiz(eposta) }); return kodBekle(eposta, 'recovery', 'sifir'); }
export async function yenidenYolla() {
  const b = oku(BEKLEYEN); if (!b) throw new UyelikHatasi('eslesmedi');
  await istek(b.tur === 'signup' ? '/auth/v1/resend' : '/auth/v1/recover', b.tur === 'signup' ? { type: 'signup', email: b.eposta } : { email: b.eposta });
  return kodBekle(b.eposta, b.tur, b.kip);
}
const otekilerdenCik = async () => { await istek('/auth/v1/logout?scope=others', undefined, await jeton()).catch(() => {}); };
/** Girişli hesabın şifresini yaz; öteki cihazlardan çıkılır */
export async function sifreYaz(sifre) {
  try { await istek('/auth/v1/user', { password: sifre }, await jeton(), 'PUT'); } catch (e) { if (!/same_password/.test(e.kod)) throw e; }
  yaz(BEKLEYEN, null);
  await otekilerdenCik();
}
/**
 * E-postadaki kodu doğrula. Kod doğruysa şifre HER ZAMAN yeniden yazılır: adresi başkası daha önce kaydetmeye kalktıysa onun
 * belirlediği şifre geçersiz olur, yalnız kodu gören kişininki kalır. Şifre bilinmiyorsa (uygulama kapandı ya da yenileme) sorulur.
 */
export async function kodGir(kod, sifre = '') {
  const b = oku(BEKLEYEN); if (!b) throw new UyelikHatasi('eslesmedi');
  if (b.dogru !== true) {
    oturumYaz(await istek('/auth/v1/verify', { type: b.tur, email: b.eposta, token: String(kod).replace(/\D/g, '') }));
    yaz(BEKLEYEN, { ...b, dogru: true }); // kod tek kullanımlık: buradan sonra kesilirse yalnız şifre adımı sürer
  }
  if (b.kip === 'sifir' || !sifre) return { sifreGerek: true, kip: b.kip };
  await sifreYaz(sifre);
  return girisSonu(b.tur === 'signup');
}
/** Kod doğrulanmıştı, şifre şimdi belirlendi */
export async function sifreyiBitir(sifre) { const b = oku(BEKLEYEN); await sifreYaz(sifre); return girisSonu(b?.tur === 'signup'); }
/** Girişin ortasında kalındıysa (internet kesildi, uygulama kapandı) yerleştirme sürdürülür */
export const yerlesmeli = () => !!oturum() && !sifreBekliyor() && bolmeSahibi() !== oturum().id;
/** Kod doğrulandı, şifre bekleniyor */
export const sifreBekliyor = () => (oku(BEKLEYEN)?.dogru === true && !!oturum() ? oku(BEKLEYEN).kip : null);
export async function epostaGir(eposta, sifre) {
  try { oturumYaz(await istek('/auth/v1/token?grant_type=password', { email: adresTemiz(eposta), password: sifre })); } catch (e) {
    if (!/email_not_confirmed/.test(e.kod)) throw e;
    kodBekle(eposta, 'signup', 'kayit'); await istek('/auth/v1/resend', { type: 'signup', email: adresTemiz(eposta) }).catch((h) => { if (!sinir(h)) throw h; });
    return { kodGerek: true };
  }
  yaz(BEKLEYEN, null);
  return girisSonu(false);
}
// Şifre yenileme bağlantısı: https://…/denge/#sifre=<tek kullanımlık>. E-posta tarayıcıları bağlantıyı açıp harcamasın diye
// anahtar ancak kişi yeni şifresini yazıp kaydedince kullanılır.
export const baglantiAnahtari = (hash = location.hash) => /^#sifre=([\w-]{16,200})$/.exec(hash)?.[1] || null;
export async function baglantiylaSifreYaz(anahtar, sifre) {
  if (sifreBekliyor() !== 'baglanti') {
    try { oturumYaz(await istek('/auth/v1/verify', { type: 'recovery', token_hash: anahtar })); } catch (e) { throw /otp_expired|invalid|expired/i.test(e.kod) ? new UyelikHatasi('baglanti', e.durum) : e; }
    yaz(BEKLEYEN, { eposta: oturum().eposta, tur: 'recovery', kip: 'baglanti', z: Date.now(), dogru: true });
  }
  await sifreYaz(sifre);
  return girisSonu(false);
}

/**
 * Girişten sonra bu telefondaki kayıtların yeri (js/bolme.js). Sağlık bilgisi hesaptan hesaba geçmez:
 * - kayıtlar bu hesabınsa ya da telefon boşsa sürülür
 * - bu hesabın telefonda ayrı bölmesi varsa ona geçilir
 * - başka bir hesabınsa SORULMADAN kenarda kalır, bu hesap boş bölmeyle başlar; yalnız sahibi girince açılır
 * - hiçbir hesaba bağlı değilse ve bu yeni bir kayıt değilse sorulur ('sahipsiz')
 * yenile: true ise bölme değişti, sayfa yeniden açılmalı.
 */
export async function girisSonu(yeni = false) {
  const u = await uyeligim(), id = oturum().id;
  yeni ||= !u.var && Date.now() - Date.parse(u.kayit) < 3 * 60000; // Google ile ilk giriş
  const sahip = bolmeSahibi(), dolu = !!store.get().profil.kurulum, bagliydi = sahip === id;
  let yer = 'ayni', yenile = false;
  if (sahip !== id) {
    const kendi = bolmeBul(id);
    if (kendi !== null) { bolmeyeGec(kendi); yenile = true; } else if (sahip) { bolmeyeGec(yeniBolme(id)); yaz(BILGI, 'baskasinin'); yenile = true; yer = 'baskasinin'; } else if (dolu && !yeni) yer = 'sahipsiz'; else sahipYap(id);
  }
  return { ...u, yer, yenile, dolu: dolu && !yenile, yeni, bagliydi, onayGerek: onayGerek() };
}
/** "Bu kayıtlar senin mi?": evet → bu hesaba bağlanır; hayır → silinmez, bu hesap ayrı bölmeyle başlar (sayfa yenilenmeli) */
export const sahiplen = () => sahipYap(oturum().id);
export const sahiplenme = () => bolmeyeGec(yeniBolme(oturum().id));
export const sahipsizMi = () => !!oturum() && !bolmeSahibi() && !!store.get().profil.kurulum;
/** Bir kez gösterilecek bilgi: 'baskasinin' */
export const bilgiAl = () => { const b = oku(BILGI); yaz(BILGI, null); return b; };
/** Onay bu metin için hiç sorulmadı mı? "Telefonumda kalsın" da bir cevaptır, yeniden sorulmaz. */
export const onayGerek = () => { const u = uye(); return !!u && !(u.saklama && u.metin === ONAY_METNI) && oku(SORULDU) !== `${oturum().id}|${ONAY_METNI}`; };
export const telefondaKalsin = () => yaz(SORULDU, `${oturum().id}|${ONAY_METNI}`);
export async function uyeligim() { const u = await rpc('uyeligim'); yaz(UYE, { ...(oku(UYE)?.no === u.no ? { sonEsit: oku(UYE).sonEsit, bekler: oku(UYE).bekler } : {}), ...u }); haber(); return u; }

// ---------- Onay, çıkış, silme ----------
export async function onayVer() { await depo.sil(); await rpc('onay_yaz', { p_verildi: true, p_metin: ONAY_METNI }); await uyeligim(); return simdiEsitle(); }
/** Saklamayı kapat: sunucudaki kopya hemen silinir, telefondaki kalır */
export async function onayGeriAl() { await rpc('onay_yaz', { p_verildi: false, p_metin: ONAY_METNI }); await depo.sil(); telefondaKalsin(); return uyeligim(); }
function yerelCik() { for (const k of [OTURUM, UYE, BEKLEYEN, BILGI, GIRIS]) yaz(k, null); haber(); }
/** Hesaba henüz gitmemiş kayıt var mı? Varsa çıkarken telefondan kaldırma sunulmaz. Onay yoksa hepsi yalnız telefondadır. */
export async function bekleyenVar() {
  if (!uye()?.saklama) return true;
  try { await simdiEsitle(); return durum.is !== 'tamam'; } catch { return true; }
}
/**
 * Çıkış. kaldir: bu hesabın kayıtları telefondan kalkar (hesapta durur; fotoğraflar kenarda kalır, girince görünür).
 * Telefonda hesapsız kullanan birinin kaydı varsa ona dönülür. true dönerse bölme değişti, sayfa yeniden açılmalı.
 */
export async function cikis({ kaldir = false, esitle: once_ = true } = {}) {
  if (once_ && uye()?.saklama) await simdiEsitle().catch(() => {});
  if (kaldir && (!uye()?.saklama || durum.is !== 'tamam')) throw new UyelikHatasi('esitlenmedi');
  const j = await jeton().catch(() => null), once = etkinBolme();
  clearTimeout(zaman); yerelCik();
  if (kaldir) { store.sifirla(); await depo.sil().catch(() => {}); }
  const oteki = sahipsizBolme();
  if (oteki !== null) bolmeyeGec(oteki); else if (kaldir) bolmeyeGec(yeniBolme(null));
  if (j) await istek('/auth/v1/logout?scope=local', undefined, j).catch(() => {});
  return etkinBolme() !== once;
}
/** Hesap ve sunucudaki her şey silinir; telefondaki kayıtlar hiçbir hesaba bağlı olmadan kalır */
export async function hesabiSil() { await rpc('hesabimi_sil'); clearTimeout(zaman); sahipYap(null); await depo.sil().catch(() => {}); yaz(SORULDU, null); yerelCik(); }
/** "Tüm verileri sil"den önce: hesaptan çıkılır (yoksa silinenler hesaptan geri gelirdi) ve telefon hiçbir hesaba bağlı kalmaz */
export async function telefonuBirak() {
  if (!S) return false;
  sahipYap(null);
  const uyeydi = !!oturum();
  if (uyeydi) await cikis({ esitle: false });
  await depo.sil().catch(() => {});
  return uyeydi;
}
export const yoneticiOzet = () => rpc('yonetici_ozet');
/** Süzülmüş, sıralı, sayfa sayfa üye listesi: { uyeler, eslesen } */
export const yoneticiUyeler = ({ ara = '', cins = 'hepsi', durum: d = null, sira = 'yeni', bas = 0, kac = 25 } = {}) => rpc('yonetici_uyeler', { p_ara: ara, p_cins: cins, p_durum: d, p_sira: sira, p_bas: bas, p_kac: kac });
export const yoneticiUye = (no) => rpc('yonetici_uye', { p_no: no });

// ---------- Eşitleme ----------
// Taban (en son eşitlenen hâl) kendi IndexedDB'sinde; "Tüm verileri sil" ve çıkış siler
function idb() {
  let soz = null;
  const islem = async (mod, f) => {
    const d = await (soz ??= new Promise((coz, red) => { const r = indexedDB.open(bolmeli('kiloa-esit'), 1); r.onupgradeneeded = () => r.result.createObjectStore('taban'); r.onsuccess = () => coz(r.result); r.onerror = () => { soz = null; red(r.error); }; }));
    return new Promise((coz, red) => { const t = d.transaction('taban', mod), r = f(t.objectStore('taban')); t.oncomplete = () => coz(r?.result); t.onerror = t.onabort = () => red(t.error); });
  };
  return { oku: () => islem('readonly', (d) => d.get('son')), yaz: (v) => islem('readwrite', (d) => d.put(v, 'son')), sil: () => islem('readwrite', (d) => d.delete('son')) };
}
let depo = idb();
export function depoAyarla(d) { depo = d; }

let durum = { is: 'bos', son: 0, hata: null }, calisan = null, zaman = null, bekleme = 0;
/** { is: 'bos'|'calisiyor'|'tamam'|'bekliyor'|'dolu'|'surum', son: ms, hata } */
export const esitDurumu = () => ({ ...durum, ...(oku(UYE)?.bekler && durum.is === 'bos' ? { is: 'bekliyor' } : {}), son: durum.son || oku(UYE)?.sonEsit || 0 });
export function simdiEsitle() {
  if (!S || !oturum() || !uye()?.saklama || bolmeSahibi() !== oturum().id) return Promise.resolve(null); // yalnız bu hesaba bağlı kayıt gider
  return (calisan ??= kilit('kiloa-esit', async () => {
    durum = { ...durum, is: 'calisiyor' }; haber();
    const id = oturum()?.id;
    try {
      const r = await esitle({ store, veriSurumu: SURUM_VERI, cagir: (g) => rpc('esitle', g), depo: { yaz: (t) => depo.yaz({ ...t, uid: id }), oku: async () => { const t = await depo.oku(); return t && t.uid === id ? t : BOS(); } } });
      if (r.durdu) durum = { ...durum, is: r.durdu === 'surum' ? 'surum' : 'bos', hata: null };
      else { durum = { is: 'tamam', son: Date.now(), hata: null }; yaz(UYE, { ...oku(UYE), sonEsit: durum.son, bekler: undefined }); }
      bekleme = 0;
      if (document.visibilityState !== 'hidden') planla(TAZE); // uygulama açık dururken öteki telefonda yazılan da gelsin
      return r;
    } catch (e) {
      if (/onay-yok/.test(e.kod)) { yaz(UYE, { ...oku(UYE), saklama: false }); durum = { ...durum, is: 'bos', hata: null }; return null; } // öteki telefonda kapatılmış
      durum = { ...durum, is: /dolu|buyuk/.test(e.kod) ? 'dolu' : 'bekliyor', hata: e.kod || String(e.message) };
      yaz(UYE, { ...oku(UYE), bekler: true }); // uygulama kapanıp açılsa da "güncel" demesin
      bekleme = Math.min(bekleme ? bekleme * 2 : 15000, 15 * 60000); planla(bekleme);
      throw e;
    }
  }).finally(() => { calisan = null; haber(); }));
}
const TAZE = 10 * 60000;
function planla(ms) { clearTimeout(zaman); zaman = setTimeout(() => simdiEsitle().catch(() => {}), ms); }
/** app.js açılışta bir kez çağırır; üye değilse hiçbir şey yapmaz */
export function uyelikBaslat() {
  if (!S) return;
  window.addEventListener('storage', (e) => { if (bolmeDegisti()) location.reload(); else if (e.key === OTURUM) haber(); }); // öteki sekmede hesap değişti
  store.dinle(() => { if (!calisan && uye()?.saklama) planla(Math.max(4000, bekleme)); });
  document.addEventListener('visibilitychange', () => { if (uye()?.saklama && !calisan) planla(document.visibilityState === 'hidden' ? 0 : 800); });
  window.addEventListener('online', () => { if (uye()?.saklama) { bekleme = 0; planla(500); } });
  if (oturum()) uyeligim().then((u) => { if (u.saklama) planla(500); }).catch(() => { if (uye()?.saklama) planla(5000); });
}
