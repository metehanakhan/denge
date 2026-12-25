// Üyelik ekranlarının bağlanması: kayıt, giriş, kod, açık onay, kayıtların gelişi, Hesabım, çıkış ve hesap silme.
// Çizim js/uyelikCizim.js, sunucu js/uyelik.js. Akış ekranları uygulamanın üstünde tam ekran bir katmandır (.uy-kat); hem ilk
// açılışta hem Araçlar'dan açılınca aynı katman çalışır. Üyelik kapalıyken (js/uyelikAyar.js) hiçbiri çıkmaz.
//
// Sırada ne var, her seferinde telefondaki duruma bakılarak bulunur (surdur): uygulama yarıda kapansa da kaldığı adımdan sürer.
import * as U from './uyelik.js';
import * as C from './uyelikCizim.js';
import { EPOSTA_ACIK, GIRIS_ACIK } from './uyelikAyar.js';
import { store } from './store.js';
import { bolmeli } from './bolme.js';
import { ortak } from './ortak.js';
import { sayfaAc, bildir, katmanEkle, gecmisOtursun, onayla } from './ui.js';
import { kayitModu, trend } from './calc.js';

export const uyelikAcik = (acik = GIRIS_ACIK) => U.uyelikVar() && (acik || !!U.oturum()); // yeni giriş kapalıysa yalnız girmiş üye görür
/** Karşılamanın alt kısmı: 'ust' giriş sağ üstte, 'alt' giriş düğmelerin altında */
export const DUZEN = 'ust';
const DEVAM = 'kiloa.uyDevam'; // bölme değişip sayfa yenilenince akışın kalanı
const azHareket = () => matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const al = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } };
const koy = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* depo yok */ } };

// ---------- Katman ----------
let K = null; // { el, birak, ekran, geri, f (form), sayac }
const FORM = () => ({ asama: 'kayit', eposta: '', sifre: '', acik: false, kod: '', durum: null, mesgul: false, anahtar: null });
function katman() {
  if (K) return K;
  const el = document.createElement('div');
  el.className = 'uy-kat'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Hesap');
  document.body.append(el);
  document.body.classList.add('uy-katta');
  document.querySelector('.uygulama')?.setAttribute('inert', '');
  K = { el, birak: katmanEkle(geriTusu), ekran: null, geri: null, f: FORM(), sayac: 0 };
  el.addEventListener('click', tikla);
  el.addEventListener('input', yazildi);
  el.addEventListener('change', yazildi);
  el.addEventListener('submit', (e) => { e.preventDefault(); const d = K?.el.querySelector('.k-alt-dugmeler .dugme[data-uy]'); if (d && !d.disabled) d.click(); else if (K) eksik(); });
  return K;
}
function kapat(tarayicidan = false) {
  if (!K) return;
  clearInterval(K.sayac);
  K.birak?.(tarayicidan);
  K.el.remove(); K = null;
  document.body.classList.remove('uy-katta');
  document.querySelector('.uygulama')?.removeAttribute('inert');
  ortak.yenile();
}
// Android geri tuşu: önceki ekran varsa ona; geri gidilmeyen ekranda (onay, kart) katman yerinde kalır
function geriTusu() {
  if (!K) return;
  K.birak?.(true); K.birak = null;
  const k = K;
  if (k.geri) k.geri(true); 
  if (K === k) k.birak = katmanEkle(geriTusu);
}
function goster(ekran, html, { geri = null, yon = 1, odak = null, sessiz = false } = {}) {
  const k = katman(), ayni = k.ekran === ekran;
  k.ekran = ekran; k.geri = geri;
  k.el.innerHTML = html;
  if (!ayni && !sessiz && !azHareket()) k.el.firstElementChild.classList.add(yon > 0 ? 'k-gir-sag' : 'k-gir-sol');
  if (!ayni) k.el.scrollTop = 0;
  const o = odak && k.el.querySelector(odak);
  if (o) { o.focus({ preventScroll: true }); if (o.setSelectionRange && o.type !== 'email') o.setSelectionRange(o.value.length, o.value.length); } else if (!ayni) { const b = k.el.querySelector('h1'); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); } }
}

// ---------- E-posta formu ----------
const ALAN = { kayit: '[data-uy-adres]', giris: '[data-uy-adres]', unut: '[data-uy-adres]', yeni: '[data-uy-sifre]', kod: '[data-uy-kod]', sifir: '[data-uy-kod]' };
const kodda = () => ['kod', 'sifir'].includes(K?.f.asama);
function form(yeni = {}, { odakla = false, yon = 1 } = {}) {
  const k = katman(), once = k.f.asama;
  Object.assign(k.f, yeni);
  if (!EPOSTA_ACIK) { goster('ggiris', C.googleGirisCiz({ durum: k.f.durum }), { geri: () => kapat() }); return; }
  const f = k.f, geri = { kayit: () => kapat(), giris: () => kapat(), unut: () => form({ asama: 'giris', durum: null }, { yon: -1 }), kod: () => { U.bekleyeniBirak(); form({ asama: 'kayit', durum: null, kod: '' }, { yon: -1 }); }, sifir: () => { U.bekleyeniBirak(); form({ asama: 'unut', durum: null, kod: '' }, { yon: -1 }); }, yeni: null }[f.asama];
  const etkin = document.activeElement, odak = odakla || kodda() ? ALAN[f.asama] : k.el.contains(etkin) && once === f.asama ? ['uyAdres', 'uySifre', 'uyKod'].filter((x) => x in etkin.dataset).map((x) => ({ uyAdres: '[data-uy-adres]', uySifre: '[data-uy-sifre]', uyKod: '[data-uy-kod]' })[x])[0] : null;
  goster(`eposta-${f.asama}`, C.epostaCiz({ ...f, kalan: kodda() ? U.kodaKalan() : 0 }), { geri, odak, yon });
  if (f.asama === 'yeni') k.el.querySelector('.k-geri')?.remove();
  clearInterval(k.sayac);
  if (kodda()) k.sayac = setInterval(() => {
    const n = U.kodaKalan(), s = K?.el.querySelector('[data-uy-sayac]');
    if (!s) return;
    if (n > 0) s.textContent = C.sureYaz(n); else form();
  }, 1000);
}
const hata = (e) => { const ad = U.hataAdi(e); if (ad === 'baska') console.warn('Üyelik:', e?.kod || e?.message); return ad; };
// Bir düğmenin işi: sürerken kapalı durur, hata yerinde yazılır
async function calis(f) {
  const k = K; if (!k || k.f.mesgul) return;
  form({ mesgul: true, durum: null });
  try { await f(); if (K === k) k.f.mesgul = false; } catch (e) {
    if (K !== k) return;
    const d = hata(e);
    form({ mesgul: false, durum: d, ...(d === 'kod' ? {} : {}) }, { odakla: d === 'kod' });
  }
}
function eksik() {
  const f = K.f;
  if (f.mesgul) return;
  if (['kayit', 'giris', 'unut'].includes(f.asama) && !U.epostaGecerli(f.eposta)) form({ durum: 'adres' }, { odakla: true });
  else if (['kayit', 'yeni'].includes(f.asama) && f.sifre.length < C.SIFRE_EN_AZ) { form({ durum: 'kisa' }); K.el.querySelector('[data-uy-sifre]')?.focus(); }
}
function yazildi(e) {
  const t = e.target, f = K?.f; if (!f) return;
  if ('uyRiza' in t.dataset) { K.kutu?.(); return; }
  if ('uyAdres' in t.dataset) f.eposta = t.value.trim(); else if ('uySifre' in t.dataset) f.sifre = t.value; else if ('uyKod' in t.dataset) {
    const h = t.value.replace(/\D/g, '').slice(0, 6);
    if (h !== t.value) t.value = h;
    if (h === f.kod && !f.durum) return;
    f.kod = h;
    if (f.durum) { form({ durum: null }); return; } // hata, yeni rakam yazılınca kalkar
    K.el.querySelectorAll('.uy-kod span').forEach((s, i) => { s.textContent = h[i] || ''; s.classList.toggle('sira', i === Math.min(h.length, 5)); });
    dugmeAyarla();
    if (h.length === 6) kodGonder();
    return;
  } else return;
  const kr = K.el.querySelector('[data-uy-kural]'); if (kr) kr.classList.toggle('oldu', f.sifre.length >= C.SIFRE_EN_AZ);
  if (f.durum) { f.durum = null; K.el.querySelector('.uy-hata')?.setAttribute('hidden', ''); K.el.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); K.el.querySelector('.uy-eposta')?.classList.remove('hatali'); }
  dugmeAyarla();
}
function dugmeAyarla() {
  const f = K.f, d = K.el.querySelector('.k-alt-dugmeler .dugme[data-uy]'); if (!d) return;
  const a = U.epostaGecerli(f.eposta), s = f.sifre.length >= C.SIFRE_EN_AZ;
  d.disabled = f.mesgul || !{ kayit: a && s, giris: a && f.sifre, unut: a, yeni: s, kod: f.kod.length === 6, sifir: f.kod.length === 6 }[f.asama];
}
const kodGonder = () => calis(async () => {
  const f = K.f, r = await U.kodGir(f.kod, f.asama === 'kod' ? f.sifre : '');
  if (r.sifreGerek) { f.mesgul = false; form({ asama: 'yeni', sifre: '', kod: '' }, { odakla: true }); return; }
  await yerles(r, 'kayit');
});

// ---------- Akış ----------
const gunSay = () => Object.keys(store.get().gunler || {}).length;
/** Karttaki beden bilgisi telefondaki profilden; kayıt modunda (hamilelik) hedef yoktur */
export function kartBilgisi() {
  const o = U.oturum(), u = U.uye() || {}, s = store.get(), p = s.profil;
  return { ad: o?.ad || p.ad || '', eposta: o?.eposta || '', tarih: Date.parse(u.kayit) || Date.now(), no: u.no,
    beden: p.kurulum ? { cinsiyet: p.cinsiyet, boy: p.boy, kilo: trendYoksaSon(s), hedef: kayitModu(p) ? null : p.hedefKilo } : null };
}
const trendYoksaSon = (s) => s.tarti.at(-1)?.kg ?? trend(s.tarti).at(-1)?.trend ?? s.profil.kilo;

/** Giriş yapıldı: kayıtlar bu hesabın bölmesine yerleşti; gerekiyorsa sayfa yenilenir ve akış oradan sürer */
async function yerles(r, kip = null) {
  const d = { kayitli: kip === 'kayit' && !r.yeni, yenilendi: kip === 'sifir' || kip === 'baglanti' ? kip : null, yeni: r.yeni, bagliydi: r.bagliydi };
  if (r.yenile) { koy(DEVAM, d); location.reload(); await new Promise(() => {}); }
  surdur(d);
}
let D = {}; // akışın taşıdıkları
function surdur(d = D) {
  D = d;
  if (D.yenilendi) { goster('yenilendi', C.yenilendiCiz({ baglanti: D.yenilendi === 'baglanti' })); return; }
  if (U.bilgiAl() === 'baskasinin') { goster('baskasi', C.baskasininCiz()); return; }
  if (U.sahipsizMi()) { goster('sahipsiz', C.sahipsizCiz({ eposta: U.oturum().eposta, gun: gunSay() })); return; }
  if (U.uye()?.saklama && !U.onayGerek()) { getir(() => U.simdiEsitle()); return; }
  if (U.onayGerek()) { onaySor(); return; }
  bitti('telefonda');
}
function onaySor(ek = {}) {
  goster('onay', C.onayCiz({ geri: !!D.hesabim, ...ek }), { geri: D.hesabim ? () => kapat() : null });
  // Küçük ekran ya da büyük yazı: onay kutusu düğmenin altında kaldıysa önce ona kaydırılır; görülmeden onay verilmez
  const k = K, d = k.el.querySelector('[data-uy="onayla"]'), r = [...k.el.querySelectorAll('.uy-riza')].at(-1), hepsi = () => [...k.el.querySelectorAll('[data-uy-riza]')].every((x) => x.checked), hata_ = k.el.querySelector('.uy-hata');
  if (ek.durum && hata_) k.el.scrollTop = k.el.scrollHeight;
  if (ek.mesgul) { k.el.scrollTop = k.el.scrollHeight; return; }
  const bak = () => {
    if (!d.isConnected) { k.el.removeEventListener('scroll', bak); window.removeEventListener('resize', bak); return; }
    const altta = !hepsi() && r.getBoundingClientRect().bottom > d.getBoundingClientRect().top + 2;
    d.toggleAttribute('data-kaydir', altta); d.textContent = altta ? 'Devamını oku' : 'Onayla ve devam et'; d.disabled = !altta && !hepsi();
  };
  k.kutu = bak; bak(); k.el.addEventListener('scroll', bak, { passive: true }); window.addEventListener('resize', bak); document.fonts?.ready.then(bak);
}
// Hesaptakini indir, telefondakini yolla, ne olduğunu göster
async function getir(is) {
  const once = gunSay(), dolu = !!store.get().profil.kurulum;
  if (K?.ekran !== 'onay') goster('bekle', C.bekleCiz({ baslik: D.yeni || (dolu && D.bagliydi) ? 'Hesabın hazırlanıyor' : 'Kayıtların geliyor' }));
  let r;
  try { r = await is(); } catch (e) {
    if (K?.ekran === 'onay' && !U.uye()?.saklama) { onaySor({ onayli: true, durum: hata(e) }); return; }
    goster('bekle-hata', C.bekleCiz({ hata: hata(e) })); return;
  }
  if (r?.durdu === 'surum') { goster('bekle-hata', C.bekleCiz({ hata: 'eski' })); return; }
  const s = store.get(), simdi = !!s.profil.kurulum;
  if (D.hesabim) { kapat(); bildir('Kayıtların artık hesabında da duruyor'); return; }
  if (dolu && r?.gelenGun && !D.bagliydi) { goster('birlesti', C.birlestiCiz({ bu: once, hesap: r.gelenGun, son: gunSay() })); return; }
  if (dolu && D.bagliydi) { kapat(); bildir('Tekrar hoş geldin, kayıtların güncel'); return; }
  if (!dolu && simdi) {
    try { localStorage.removeItem(bolmeli('denge.kurulum')); } catch { /* depo yok */ } // yarım kalan sorulara gerek kalmadı
    const sehir = Object.keys(s.turkiye?.damga || {}).length; bitti(D.kayitli ? 'kayitli' : 'geldi', [[gunSay(), 'gün'], [s.tarti.length, 'tartı'], [sehir, 'şehir']].filter((x) => x[0])); return; }
  bitti(dolu ? 'eklendi' : 'yeni');
}
function bitti(hal, gelen = null) {
  if (hal === 'telefonda' && store.get().profil.kurulum) { kapat(); bildir('Kayıtların yalnız bu telefonda duruyor'); return; }
  goster('hazir', C.hazirCiz(kartBilgisi(), hal, gelen?.length ? gelen : null));
}

/** Google ile tek dokunuş. nerede: hatanın yazılacağı yer */
async function google(hataYeri) {
  if (navigator.onLine === false) { hataYeri('ag'); return; }
  try { const r = await U.googleIleGir(); if (r) { goster('bekle', C.bekleCiz({ baslik: 'Hesabın açılıyor' })); await yerles(r, 'google'); } } catch (e) {
    if (e?.kod === 'vazgecti') { if (K?.ekran === 'bekle') kapat(); return; }
    if (K?.ekran === 'bekle') kapat();
    hataYeri(e?.kod === 'google' ? 'google' : hata(e));
  }
}
let karsilamaHata = null;
/** Karşılamanın üstünde gösterilecek hata (js/views/kurulum.js) */
export const karsilamaDurumu = () => karsilamaHata;
const karsilamayaYaz = (d) => { karsilamaHata = d; if (K) form({ durum: d, mesgul: false }); else if (!store.get().profil.kurulum) ortak.yenile(); else bildir(C.UY_HATA[d]); };

/** Karşılama ve "Hesap aç" sayfasındaki düğmeler ve yazı bağlantısı: google | eposta | girise | aydinlatma */
export function uyelikIslemi(ad) {
  if (ad === 'aydinlatma') { aydinlatmaAc(); return; } // karşılamadaki yazı da buradan geçer: onaydan önce okunabilmeli
  karsilamaHata = null;
  if (ad === 'google') google(karsilamayaYaz);
  else if (ad === 'eposta') form({ ...FORM(), asama: 'kayit' });
  else if (ad === 'girise') form({ ...FORM(), asama: 'giris' });
}

async function tikla(e) {
  const d = e.target.closest('[data-uy]'); if (!d || d.disabled || !K) return;
  const x = d.dataset.uy, f = K.f;
  if ('kaydir' in d.dataset) { K.el.scrollTo({ top: K.el.scrollHeight, behavior: azHareket() ? 'auto' : 'smooth' }); return; }
  if (d.type !== 'submit') e.preventDefault();
  if (x === 'geri') { K.geri?.(); return; }
  if (x === 'aydinlatma') { aydinlatmaAc(); return; }
  if (x === 'google') { google(karsilamayaYaz); return; }
  if (x === 'girise') { form({ asama: 'giris', durum: null, sifre: '' }); return; }
  if (x === 'kayda') { form({ asama: 'kayit', durum: null, sifre: '' }, { yon: -1 }); return; }
  if (x === 'unuttum') { form({ asama: 'unut', durum: null, sifre: '' }); return; }
  if (x === 'goz') { f.acik = !f.acik; const g = K.el.querySelector('[data-uy-sifre]'), i = g.selectionStart; g.type = f.acik ? 'text' : 'password'; d.classList.toggle('acik', f.acik); d.setAttribute('aria-pressed', f.acik); d.setAttribute('aria-label', `Şifreyi ${f.acik ? 'gizle' : 'göster'}`); g.focus(); try { g.setSelectionRange(i, i); } catch { /* olmaz */ } return; }
  if (x === 'yedek') { kapat(); await gecmisOtursun(); document.querySelector('[data-yedek]')?.click() ?? document.querySelector('[data-yedek-dosya], [data-dosya]')?.click(); return; }
  if (x === 'adres-degis') { U.bekleyeniBirak(); form({ asama: 'kayit', kod: '', durum: null }, { yon: -1, odakla: true }); return; }
  if (x === 'kaydol') { if (!U.epostaGecerli(f.eposta)) { eksik(); return; } calis(async () => { const r = await U.kaydol(f.eposta, f.sifre); if (r.tamam) { await yerles(r, 'kayit'); return; } f.mesgul = false; form({ asama: 'kod', kod: '', eposta: r.eposta }); }); return; }
  if (x === 'gir') { if (!U.epostaGecerli(f.eposta)) { eksik(); return; } calis(async () => { const r = await U.epostaGir(f.eposta, f.sifre); if (r.kodGerek) { f.mesgul = false; form({ asama: 'kod', kod: '' }); return; } f.sifre = ''; await yerles(r, 'giris'); }); return; }
  if (x === 'sifre-iste') { if (!U.epostaGecerli(f.eposta)) { eksik(); return; } calis(async () => { const r = await U.sifreIste(f.eposta); f.mesgul = false; form({ asama: 'sifir', kod: '', eposta: r.eposta }); }); return; }
  if (x === 'yeniden') { calis(async () => { await U.yenidenYolla(); f.mesgul = false; form({ kod: '', durum: null }); bildir('Yeni kod yolda'); }); return; }
  if (x === 'kod-gir') { kodGonder(); return; }
  if (x === 'sifre-yaz') {
    const anahtar = f.anahtar, kip = anahtar ? 'baglanti' : U.sifreBekliyor();
    calis(async () => {
      let r;
      try { r = anahtar ? await U.baglantiylaSifreYaz(anahtar, f.sifre) : await U.sifreyiBitir(f.sifre); } catch (h) { if (h?.kod !== 'baglanti') throw h; f.mesgul = false; form({ asama: 'unut', durum: 'baglanti', anahtar: null, sifre: '' }); return; }
      f.sifre = ''; f.anahtar = null;
      await yerles(r, kip);
    });
    return;
  }
  if (x === 'onayla') { if (![...K.el.querySelectorAll('[data-uy-riza]')].every((c) => c.checked)) return; onaySor({ onayli: true, mesgul: true }); getir(() => U.onayVer()); return; }
  if (x === 'telefonda') { U.telefondaKalsin(); if (D.hesabim) kapat(); else bitti('telefonda'); return; }
  if (x === 'benim') { U.sahiplen(); surdur(); return; }
  if (x === 'degil') { koy(DEVAM, { ...D, bagliydi: false }); U.sahiplenme(); location.reload(); return; }
  if (x === 'oteki') { d.disabled = true; const yenile = await U.cikis().catch(() => false); if (yenile) { koy(DEVAM, { girise: true }); location.reload(); return; } form({ ...FORM(), asama: 'giris' }); return; }
  if (x === 'tekrar') { getir(() => U.simdiEsitle()); return; }
  if (x === 'sonra') { kapat(); return; }
  if (x === 'basla') {
    if (K.ekran === 'yenilendi') { D.yenilendi = null; surdur(); return; }
    if (K.ekran === 'baskasi') { surdur(); return; }
    kapat(); window.scrollTo(0, 0);
  }
}

// ---------- Açılış ----------
/** js/app.js açılışta bir kez çağırır. donus: Google'dan ya da e-postadaki bağlantıdan gelen adres parçası (adresten silinmiş) */
export async function baslat(donus = '') {
  try { await ilkAdim(donus); } finally { if (!K) document.body.classList.remove('uy-katta'); }
}
async function ilkAdim(donus) {
  if (!U.uyelikVar()) return;
  U.uyelikBaslat();
  U.uyelikDinle(tazele);
  const kaldi = al(DEVAM); koy(DEVAM, null);
  try {
    if (U.donusMu(donus)) {
      goster('bekle', C.bekleCiz({ baslik: 'Hesabın açılıyor' }), { sessiz: true });
      await yerles(await U.girisDonusu(donus), 'google');
      return;
    }
    const anahtar = EPOSTA_ACIK && U.baglantiAnahtari(donus);
    if (anahtar) { form({ ...FORM(), asama: 'yeni', anahtar }); return; }
    if (kaldi?.girise) { form({ ...FORM(), asama: 'giris' }); return; }
    if (kaldi && U.oturum()) { surdur(kaldi); return; }
    if (EPOSTA_ACIK && U.sifreBekliyor()) { form({ ...FORM(), asama: 'yeni', eposta: U.bekleyenKod()?.eposta || '' }); return; }
    if (U.yerlesmeli()) { await yerles(await U.girisSonu()); return; }
    const b = U.oturum() || !EPOSTA_ACIK ? null : U.bekleyenKod();
    if (b && Date.now() - b.z < 36e5) { form({ ...FORM(), asama: b.kip === 'sifir' ? 'sifir' : 'kod', eposta: b.eposta }); return; }
    if (U.onayGerek()) surdur({});
  } catch (e) {
    if (K) kapat();
    if (e?.kod === 'vazgecti') return;
    if (U.yerlesmeli() && !U.donusMu(donus)) return; // internet yok: bir dahaki açılışta sürer
    karsilamayaYaz(e?.kod === 'google' || e?.kod === 'eslesmedi' ? 'google' : hata(e));
  }
}

// ---------- Araçlar > Hesap ----------
const esitAdi = () => { const d = U.esitDurumu(); return d.is === 'dolu' ? 'dolu' : d.is === 'surum' ? 'eski' : d.is === 'bekliyor' ? 'bekliyor' : 'guncel'; };
const sonYazi = () => { const d = U.esitDurumu(); return d.son ? `Son eşitleme ${C.neZaman(new Date(d.son).toISOString())}` : 'İlk eşitleme bekleniyor'; };
/** Araçlar'ın başındaki şerit; üyelik kapalıyken boş */
export const serit = () => { if (!uyelikAcik()) return ''; const u = U.uye(); return C.hesapSeridi(u, !!u?.saklama, C.ESIT[esitAdi()]); };
export const uyeMi = () => !!U.uye();
let S = null; // açık Hesabım sayfası
const hesabimIci = () => C.hesabimCiz({ u: kartBilgisi(), saklama: !!U.uye()?.saklama, son: sonYazi(), durum: esitAdi(), yonetici: !!U.uye()?.yonetici });
function tazele() {
  if (S?.isConnected && U.uye()) S.querySelector('.sayfa-govde').innerHTML = hesabimIci();
  const e = document.querySelector('.uy-serit'); if (e) e.outerHTML = serit();
}
export function hesapAc() {
  if (!U.uye()) { hesapAcAc(); return; }
  const { sayfa, kapat: kapa } = sayfaAc({ baslik: 'Hesabım', icerik: hesabimIci(), sinif: 'tam-boy', onKapat: () => { S = null; } });
  S = sayfa;
  U.uyeligim().catch(() => {});
  sayfa.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-uy]')?.dataset.uy;
    if (x === 'indir') { kapa(); await gecmisOtursun(); (await import('./sayfalar.js')).yedekAl(); } else if (x === 'aydinlatma') aydinlatmaAc(); else if (x === 'yonetici') { kapa(); await gecmisOtursun(); (await import('./yoneticiEkran.js')).yoneticiAc(); } else if (x === 'cik') cikAc(kapa); else if (x === 'sil') silAc(kapa);
  });
  sayfa.addEventListener('change', async (e) => {
    if (!('uySakla' in e.target.dataset)) return;
    if (e.target.checked) { e.target.checked = false; kapa(); await gecmisOtursun(); D = { hesabim: true }; onaySor(); return; }
    e.target.checked = true;
    if (!(await onayla('Sunucudaki kopya hemen silinir. Bu telefondaki kayıtların kalır.', { baslik: 'Hesabında saklama kapansın mı?', evet: 'Kapat' }))) return;
    try { await U.onayGeriAl(); bildir('Hesabındaki kopya silindi'); } catch (h) { bildir(C.UY_HATA[hata(h)]); }
  });
}
function hesapAcAc() {
  const { sayfa, kapat: kapa } = sayfaAc({ baslik: 'Hesap aç', icerik: C.hesapAcCiz({ gun: gunSay() }) });
  sayfa.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-uy]')?.dataset.uy; if (!x) return;
    if (x === 'aydinlatma') { aydinlatmaAc(); return; } // sayfa açık kalır, metin üstünde açılır
    if (x === 'google' && !globalThis.window?.Capacitor?.isNativePlatform?.()) { uyelikIslemi(x); return; }
    kapa(); await gecmisOtursun(); uyelikIslemi(x);
  });
}
const aydinlatmaAc = () => sayfaAc({ baslik: 'Aydınlatma metni', icerik: C.aydinlatmaCiz(), sinif: 'tam-boy uy-metin-sayfa' });
async function cikAc(ustKapat) {
  const { sayfa, kapat: kapa } = sayfaAc({ baslik: 'Çıkış yapılsın mı?', icerik: C.cikCiz({ bekleyen: null }) });
  sayfa.addEventListener('click', async (e) => {
    const d = e.target.closest('[data-uy^="cik-"]'); if (!d) return;
    sayfa.querySelectorAll('.dugme').forEach((b) => { b.disabled = true; });
    try { if (await U.cikis({ kaldir: d.dataset.uy === 'cik-kaldir' })) { location.hash = '#/bugun'; location.reload(); return; } } catch (h) { bildir(h?.kod === 'esitlenmedi' ? 'Hesabına gitmemiş kayıtların var, internet gelince yeniden dene' : C.UY_HATA[hata(h)]); sayfa.querySelectorAll('.dugme').forEach((b) => { b.disabled = false; }); return; }
    kapa(); await gecmisOtursun(); ustKapat(); bildir('Çıkış yapıldı'); ortak.yenile();
  });
  const b = await U.bekleyenVar();
  if (sayfa.isConnected && !sayfa.querySelector('.dugme:disabled')) sayfa.querySelector('.sayfa-govde').innerHTML = C.cikCiz({ bekleyen: b });
}
function silAc(ustKapat) {
  const { sayfa, kapat: kapa } = sayfaAc({ baslik: 'Hesabını sil', icerik: C.silCiz() });
  sayfa.addEventListener('click', async (e) => {
    const d = e.target.closest('[data-uy="sil-kesin"]'); if (!d) return;
    d.disabled = true; d.textContent = 'Siliniyor…';
    try { await U.hesabiSil(); } catch (h) { d.disabled = false; d.textContent = 'Hesabımı kalıcı olarak sil'; bildir(C.UY_HATA[hata(h)]); return; }
    kapa(); await gecmisOtursun(); ustKapat(); await gecmisOtursun();
    goster('silindi', C.silindiCiz());
  });
}
