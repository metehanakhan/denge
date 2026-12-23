// Mebra sohbeti — arayüz (docs/tasarim/MEBRA.md). Tembel yüklenir (mebraTop.sohbetiAc). Cevapların hepsi js/mebra.js
// motorundan (kural tabanlı; ağ yok). Burada: topun içinden dairesel açılış (clip-path), topun karşılamaya ve
// başlığa uçuşu, karşılama, düşünme bloğu (işaret, adım izi, "x sn düşündü"), kelime kelime bulanıktan netleşen akış,
// etkileşimli kartlar (mebraKart.js), eylemler, cevap altı simgeler, çipler, yazarken öneriler ve geçmiş
// (s.mebra.sohbet, en çok 40 mesaj, küçük JSON). Metinler textContent ile basılır.
import { store, anahtar, uid } from './store.js';
import { onayla, bildir, katmanEkle, azHareket, titret, sayi } from './ui.js';
import { turBul } from './beden.js';
import { simgeKutusu } from './simgeler.js';
import * as M from './mebra.js';
import * as T from './mebraTop.js';
import { kartCiz, el, belirt, pop, kaydirilabilir } from './mebraKart.js';
import { tarifDetayi, kucukGorseller } from './mebraTarif.js';
import { olcekliTarif } from './mebraMutfak.js';
import { onbellegeAl } from './yemekOnbellek.js';
import * as C from './mebraCanli.js';
import { isaretSec, sesDurumu, sesDugmeleri, sesliAcik, tercihYaz } from './mebraCanli.js';
import { menuAc, menuKapat, okuyucu, uzunBas, tesekkur, vurgula } from './mebraEtkilesim.js';
import { sesKaynagi, sesleYaz, dinliyorMu, IZIN_NOTU, AYAR_DUGMESI } from './ses.js';
import { rehberKur } from './mebraRehber.js'; // 118/sorular: hazır soru rehberi
import { zekaYukle } from './mebraDiyalog.js'; // eğitilmiş anlama modeli ve kaynaklı bilgi bankası
import { icerikYukle } from './mebraIcerik.js'; // 1.20 birleşimi: ürün içeriği (DETAY) ilk sorudan önce hazır
import { ekranKimligi } from './mebraSohbet.js'; // 120/mebran gece: "Bu ekran ne işe yarar?" için bulunulan ekran
import { perdeSur } from './hareket.js'; // 120/hareket: perde topun merkezinde

const DURUM_HTML = `<span>Cihazda çalışır</span> <span>İnternetsiz</span>`;
const azalt = () => azHareket();
const sure = (ms) => (azalt() ? 1 : ms);
const bekle = (ms) => new Promise((r) => setTimeout(r, sure(ms)));
// Topun cevaptan sonraki tepkisi (ruhu): şaka ve tatlı göz kırpar, sevgi ve seri takla, beden ve sevinç zıplar,
// selam el sallar; moral, sağlık ve ciddi konularda ('yumusak') hareket yok
export const RUH = { goz: 'gozKirp', kutlama: 'takla', mutlu: 'zipla', selam: 'selam' };
const IKON = {
  kopya: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  tik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  iyi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v10H4V10zM7 10l4-7a2.5 2.5 0 0 1 2.5 2.8L13 9h5.5a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.1 20H7"/></svg>',
  kotu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V4h3v10zM17 14l-4 7a2.5 2.5 0 0 1-2.5-2.8L11 15H5.5a2 2 0 0 1-2-2.4l1.4-7A2 2 0 0 1 6.9 4H17"/></svg>',
  yeni: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
  ara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
  ok: '<svg class="mb-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  sil: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  kapat: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  gonder: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  // 118/ekran
  mik: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  hoparlor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  diger: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>',
  paylas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/></svg>',
  asagi: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>',
  yukari: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  asagiOk: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
};
// ---------- Düşünme işaretleri: her cevapta rastgele biri (art arda aynısı yok); bitince yıldıza oturur ----------
let yildizNo = 0;
const yildiz = () => { const n = ++yildizNo; return `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="mbYg${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB08F"/><stop offset=".5" stop-color="#FF6B4A"/><stop offset="1" stop-color="#9C7BFF"/></linearGradient></defs><path d="M12 1.5 C12.9 7.6 16.4 11.1 22.5 12 C16.4 12.9 12.9 16.4 12 22.5 C11.1 16.4 7.6 12.9 1.5 12 C7.6 11.1 11.1 7.6 12 1.5Z" fill="url(#mbYg${n})"/></svg>`; };
// 118/ekran: yörünge noktaları, nabız halkası, mini top zıplaması, parıltı ve ızgara dalgası eklendi (9 işaret)
export const ISARETLER = ['dortlu', 'kivilcim', 'dalga', 'sonsuz', 'yorunge', 'nabiz', 'top', 'parilti', 'izgara'];
const ii = (n) => '<i></i>'.repeat(n);
const ISARET_IC = {
  dortlu: () => ii(4), kivilcim: () => `${yildiz()}<i></i>`, dalga: () => ii(3), sonsuz: () => ii(3),
  yorunge: () => ii(4), nabiz: () => ii(3), top: () => ii(2), parilti: () => `${yildiz()}${yildiz()}${yildiz()}`, izgara: () => ii(9),
};
let sonIsaret = '';
export function sonrakiIsaret() { sonIsaret = isaretSec(ISARETLER, sonIsaret); return sonIsaret; }
// "Düşünüyor" yazısı: ışıltı ya da harf harf parıltı (rastgele); ekran okuyucu tek kelimeyi okur
function harfHarf(yazi) {
  const t = yazi.textContent;
  yazi.classList.add('harf');
  yazi.replaceChildren(el('span', 'gizli-metin', t));
  [...t].forEach((h, i) => { const s = el('span', 'mb-h', h); s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); yazi.append(s); });
}
export function isaret(tur) { const d = el('div', `mb-is mb-is-${tur}`); d.setAttribute('aria-hidden', 'true'); d.innerHTML = tur === 'bitti' ? yildiz() : ISARET_IC[tur](); return d; }
function isaretBitir(e) {
  const yerles = () => { e.className = 'mb-is mb-is-bitti'; e.innerHTML = yildiz(); if (!azalt()) e.animate([{ opacity: 0, transform: 'scale(.3) rotate(-90deg)' }, { opacity: 1, transform: 'scale(1.15) rotate(10deg)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
  if (azalt()) { yerles(); return; }
  e.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.4)' }], { duration: 180, easing: 'ease-in' }).finished.then(yerles, yerles);
}

let ekran = null; // açık sohbet (tek)
// Yazarken öneri havuzu: bütün niyetlerin örnek soruları (bir kez kurulur)
let havuz = null;
const ornekHavuzu = () => (havuz ??= C.ornekHavuzu(M.ORNEKLER, C.EK_ORNEK, Object.values(M.ORNEK)));
export const acikMi = () => !!ekran;

export async function mebraAc({ soru = '' } = {}) {
  if (ekran) { if (soru) ekran.sor(soru); return ekran; }
  // Açılış turu sürerken dokunulan düğme boşa gitmez: dokunuş turu keser (mebraTop), top köşesine oturunca sohbet açılır
  for (let i = 0; T.T.mesgul && T.T.durum === 'tur' && i < 80; i++) await bekle(50);
  if (ekran) { if (soru) ekran.sor(soru); return ekran; }
  if (T.T.mesgul) return null;
  ekran = kur(); zekaYukle();
  await ekran.ac();
  if (soru) ekran.sor(soru);
  setTimeout(() => onbellegeAl(kucukGorseller()), 3000); // tarif fotoğrafları internetsiz de görünsün (yemekOnbellek.js)
  // 118/ekran: motorun ilk cevabı soğukken ~80 ms sürer (dizinler); açılış hareketi bitince boşta bir kez ısıtılır, ilk
  // sorudaki düşünme işareti takılmaz. cevapla saftır (durum ve bağlam değişmez).
  setTimeout(() => (globalThis.requestIdleCallback || setTimeout)(() => { try { if (ekran) M.cevapla('merhaba', store.get(), {}); } catch { /* yok */ } }), 1400);
  return ekran;
}

function kur() {
  const kok = el('section', 'mb-sohbet');
  kok.setAttribute('role', 'dialog');
  kok.setAttribute('aria-modal', 'true');
  kok.setAttribute('aria-label', M.ASISTAN_ADI);
  kok.innerHTML = `
    <header class="mb-bas">
      <span class="mb-bas-yer" aria-hidden="true"></span>
      <div class="mb-bas-ad"><b></b><span class="mb-durum"><span class="mb-nokta" aria-hidden="true"></span><span class="mb-durum-yazi">${DURUM_HTML}</span></span></div>
      <button type="button" class="mb-ikon-d" data-diger aria-haspopup="menu" aria-expanded="false" aria-label="Sohbet seçenekleri" title="Sohbet seçenekleri">${IKON.diger}</button>
      <button type="button" class="mb-ikon-d mb-kapat" data-kapat aria-label="Kapat" title="Kapat">${IKON.kapat}</button>
    </header>
    <div class="mb-ara" role="search" data-ara hidden>
      <span class="mb-ara-ikon" aria-hidden="true">${IKON.ara}</span>
      <input type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Sohbette ara" aria-label="Sohbette ara" data-ara-girdi>
      <span class="mb-ara-say" role="status" aria-live="polite" data-ara-say></span>
      <button type="button" class="mb-ikon-d" aria-label="Önceki sonuç" title="Önceki sonuç" data-ara-onceki>${IKON.yukari}</button>
      <button type="button" class="mb-ikon-d" aria-label="Sonraki sonuç" title="Sonraki sonuç" data-ara-sonraki>${IKON.asagiOk}</button>
      <button type="button" class="mb-ikon-d" aria-label="Aramayı kapat" title="Aramayı kapat" data-ara-kapat>${IKON.kapat}</button>
    </div>
    <div class="mb-akis" data-akis><div class="mb-akis-ic" role="log" aria-live="polite" aria-relevant="additions" aria-label="Sohbet" data-akis-ic></div></div>
    <div class="mb-alt">
      <button type="button" class="mb-asagi" aria-label="En alta in" title="En alta in" tabindex="-1" aria-hidden="true" data-asagi>${IKON.asagi}<span class="mb-asagi-yeni" aria-hidden="true"></span></button>
      <div class="mb-cipler bas" aria-label="Önerilen sorular" data-cipler></div>
      <form class="mb-giris" data-form>
        <label class="gizli-metin" for="mb-soru">Soru</label>
        <input id="mb-soru" autocomplete="off" enterkeyhint="send" maxlength="400" placeholder="Bir soru yaz…" data-mb-soru>
        <button type="button" class="mb-mik" aria-label="Sesle sor" aria-pressed="false" title="Sesle sor" data-mb-mik hidden>${IKON.mik}</button>
        <button type="submit" class="mb-gonder" aria-label="Gönder" data-mb-gonder>${IKON.gonder}</button>
      </form>
    </div>`;
  kok.querySelector('.mb-bas-ad b').textContent = M.ASISTAN_ADI;
  const akis = kok.querySelector('[data-akis]');
  const akisIc = kok.querySelector('[data-akis-ic]');
  const cp = kok.querySelector('[data-cipler]');
  const form = kok.querySelector('[data-form]');
  const girdi = kok.querySelector('[data-mb-soru]');
  const gonder = kok.querySelector('[data-mb-gonder]');
  const durumYazi = kok.querySelector('.mb-durum-yazi');
  const mik = kok.querySelector('[data-mb-mik]');
  const diger = kok.querySelector('[data-diger]');
  let mesgul = false, kapaniyor = false, katmanKapat = null, sonCipler = [], hedef = 'kahraman';
  const rehber = rehberKur({ kok, form, sor: (m) => sor(m), mesgulMu: () => mesgul || kapaniyor }); // 118/sorular
  const oturum = new Map(); // mesaj kimliği → { soru, baglamOnce } (bu açılışta sorulanlar; "başka türlü söyle")

  // Durum satırı: düz metin, parça listesi (arada boşluk) ya da varsayılan rozet; pişirmede "Pişirme 2/5" kalır
  let pisirDurum = null;
  const parcaYaz = (k, l) => { k.replaceChildren(); l.forEach((x, i) => { if (i) k.append(' '); k.append(el('span', '', x)); }); return k; };
  const durumYaz = (t) => { if (Array.isArray(t)) parcaYaz(durumYazi, t); else if (t) durumYazi.textContent = t; else if (pisirDurum) parcaYaz(durumYazi, pisirDurum); else durumYazi.innerHTML = DURUM_HTML; };
  // Pişirme modunda ekran açık kalır (Wake Lock varsa); bitince ya da sohbet kapanınca bırakılır
  let kilit = null;
  const kilitAl = async () => { if (kilit || !navigator.wakeLock || document.hidden) return; try { kilit = await navigator.wakeLock.request('screen'); kilit.addEventListener?.('release', () => { kilit = null; }); } catch { kilit = null; } };
  const kilitBirak = () => { kilit?.release?.().catch(() => {}); kilit = null; };
  const gorunurluk = () => { if (!document.hidden && pisirDurum && kok.isConnected) kilitAl(); };
  document.addEventListener('visibilitychange', gorunurluk);
  const asagi = kok.querySelector('[data-asagi]');
  let takip = true, elle = -1e9, kaydirKare = 0;
  const uzaklik = () => akis.scrollHeight - akis.scrollTop - akis.clientHeight;
  const kaydir = (zorla = false) => {
    if (!zorla && !takip) { asagi.classList.add('yeni'); return; }
    takip = true;
    akis.scrollTo({ top: akis.scrollHeight, behavior: azalt() ? 'auto' : 'smooth' });
  };
  const asagiGoster = (g) => {
    if (asagi.classList.contains('gor') === g) return;
    asagi.classList.toggle('gor', g); asagi.tabIndex = g ? 0 : -1; asagi.setAttribute('aria-hidden', String(!g));
    if (!g) asagi.classList.remove('yeni');
  };
  for (const t of ['wheel', 'touchmove']) akis.addEventListener(t, () => { elle = performance.now(); }, { passive: true });
  akis.addEventListener('keydown', () => { elle = performance.now(); });
  akis.addEventListener('scroll', () => {
    if (kaydirKare) return;
    kaydirKare = requestAnimationFrame(() => {
      kaydirKare = 0;
      const u = uzaklik();
      if (u > 240 && performance.now() - elle < 900) takip = false;
      if (u < 60) takip = true;
      asagiGoster(u > 240);
      // Karşılama kaydırılırsa büyük top yerinde kalmasın (kartlar uzayınca karşılama kayabiliyor)
      if (hedef === 'kahraman' && akisIc.querySelector('.mb-karsilama')) yerineKoy();
    });
  }, { passive: true });
  asagi.addEventListener('click', () => { kaydir(true); girdi.focus({ preventScroll: true }); });
  const sohbet = () => M.sohbetGetir(store.get());
  // Yalnız sohbet geçmişi değişir: sessiz kayıt (arkadaki sayfa yeniden çizilmez; 118 ölçümü: soru başına ~100 ms uzun görev)
  const sohbetYaz = (f) => store.sessiz((s) => { const so = M.sohbetGetir(s); const yeni = f(so) || so; s.mebra = { ...(s.mebra || {}), sohbet: { mesajlar: yeni.mesajlar, baglam: yeni.baglam } }; });
  const mesajGuncelle = (id, ek) => sohbetYaz((so) => ({ ...so, mesajlar: so.mesajlar.map((m) => (m.id === id ? { ...m, ...ek } : m)) }));

  // ---------- Topun yeri: açılışta büyük (.mb-yer kadar), sohbette başlıkta adın solunda (×0,6) ----------
  const yer = (h = hedef) => {
    let ref = h === 'kahraman' ? akisIc.querySelector('.mb-yer') : kok.querySelector('.mb-bas-yer');
    if (!ref) return null;
    // Açılış ekranında top sahnedeyken başlıkta ona yer ayrılmaz (ad sola yaslı); başlığa geçince yer açılır
    const basta = (v) => kok.classList.toggle('top-basta', v);
    basta(h !== 'kahraman');
    let r = ref.getBoundingClientRect();
    // Büyük top yalnız konuşma alanına bütünüyle sığarken durur; kaydırınca, klavye açılınca ya da büyük yazıda
    // başlığın ve öneri çiplerinin üstüne binmesin diye başlıktaki küçük yerine geçer
    if (h === 'kahraman') { const a = akis.getBoundingClientRect(); if (r.top < a.top - 2 || r.bottom + 4 > a.bottom) { h = 'baslik'; basta(true); r = kok.querySelector('.mb-bas-yer').getBoundingClientRect(); } }
    return { x: r.left + r.width / 2 - T.BOY / 2, y: r.top + r.height / 2 - T.BOY / 2, s: h === 'kahraman' ? Math.round((r.width / T.BOY) * 100) / 100 : 0.6 }; // büyük topun boyu .mb-yer'den (css)
  };
  let gecis = false;
  const yerineKoy = async () => {
    const y = yer(); if (!y || T.T.mesgul || gecis) return;
    if (Math.abs(T.konumu().s - y.s) < 0.01) return T.yerlestir(y.x, y.y, y.s);
    gecis = true; if (y.s < 1) T.suzmeDur(); try { await T.git([{ ...y, e: T.EGRI.ucus }], 260); } finally { gecis = false; } // büyük yer ↔ başlık
    if (!kok.isConnected || kapaniyor) return;
    if (y.s > 1) T.suzul();
    yerineKoy();
  };
  const ucur = async (h, ms, easing) => { hedef = h; const y = yer(h); if (!y) return; T.T.bakisKilit = true; await T.git([{ ...y, e: easing }], ms); T.T.durum = h; T.T.bakisKilit = false; };

  // ---------- Çipler: kaydırma çubuğu yok, sürükle, kenarlar solar ----------
  const cipMaske = () => { cp.classList.toggle('bas', cp.scrollLeft < 4); cp.classList.toggle('son', cp.scrollLeft + cp.clientWidth >= cp.scrollWidth - 4); };
  cp.addEventListener('scroll', cipMaske, { passive: true });
  kaydirilabilir(cp);
  function cipler(l, yaz = false) {
    if (!yaz) sonCipler = l;
    cp.replaceChildren();
    for (const t of l || []) {
      const d = el('button', `mb-cip${yaz ? ' yaz' : ''}`); d.type = 'button';
      if (yaz) d.insertAdjacentHTML('beforeend', IKON.ara);
      d.append(t?.metin ?? t); // 1.17: çip { metin, ek } da olabilir (akşam ruh hâli sorusu: bekleyen 'ruh')
      d.addEventListener('click', () => { if (!yaz) cipSay({ tikla: t?.metin ?? t }); sor(t?.metin ?? t, t?.ek || null); });
      cp.append(d);
    }
    cp.scrollLeft = 0; cipMaske(); belirt(cp.querySelectorAll('.mb-cip'), 50);
  }

  // 118/ekran akıllı çipler: saate, günün eksiklerine (su az, kayıt yok) ve son konuya göre sıralanır; kullanılmayan
  // çipler zamanla geri düşer (s.mebra.cip sayacı, en çok 40 anahtar). Cevap bekleyen seçenekler sırasını korur.
  const cipSay = (o) => store.sessiz((x) => tercihYaz(x, 'cip', C.cipSayacGuncelle(x.mebra?.cip, { ...o, bugun: anahtar() })));
  function akilliCipler(l) {
    const s = store.get();
    const so = M.sohbetGetir(s);
    let d = null;
    try { d = M.gunOzeti(s); } catch { d = null; }
    const sirali = C.cipSirala(l, { saat: new Date().getHours(), d, sonKonu: C.sonKonusu(so.baglam?.niyet, so.baglam?.alan), sayac: s.mebra?.cip || {} });
    cipler(sirali);
    if (sirali.length) cipSay({ goster: sirali.slice(0, 4) });
  }
  // 1.17 akşam ruh hâli sorusunun çipleri: dokununca bekleyen 'ruh' ile gönderilir ("İyi" onay sayılmaz, kayda gider)
  const ruhCipleri = (k) => (k?.ruhSoru?.secenekler || []).map((metin) => ({ metin, ek: { bekleyen: 'ruh' } }));
  // 1.17: kutlamayı işaretle (bir kez) ve topu kutlama hareketiyle oynat (hareket azaltılmışsa antik hiç oynamaz)
  function kutlamaYap(ku) {
    store.sessiz((d) => M.kayitUygula(d, ku.kayit));
    setTimeout(() => { if (kok.isConnected && !T.T.mesgul) T.antik('takla', kok.classList.contains('mb-acilis') ? 0.25 : 1); }, 1900);
  }

  // ---------- Açılış ekranı (23 Aralık 2026, baştan) ----------
  // Sahne: saate göre renkli ışık, büyük top, tek büyük söz (kutlama varsa madalyasıyla). Altında geniş kutu, içinde su
  // yükselen kutu, iki küçük kutu ve konu şeridi. kok.mb-acilis: başlık sahneye karışır; ilk soruyla kalkar.
  const acilisBitir = () => { kok.classList.remove('mb-acilis', 'top-basta'); delete kok.dataset.vakit; };
  const girenler = () => akisIc.querySelectorAll('[data-gir]');
  const gir = (e) => { e.dataset.gir = ''; return e; };
  function karsilamaCiz() {
    const s = store.get();
    const ilk = !s.mebra?.ilk;
    if (ilk) store.sessiz((d) => { d.mebra = { ...(d.mebra || {}), ilk: anahtar() }; });
    const k = M.karsilamaVerisi(s, { ilk });
    let d = null;
    try { d = M.gunOzeti(s); } catch { d = null; }
    const z = C.acilisSozu(k, d, { ilk, bicim: sayi });
    akisIc.replaceChildren();
    kok.classList.add('mb-acilis'); kok.dataset.vakit = C.vakit(d?.saat ?? new Date().getHours());
    const kar = el('div', 'mb-karsilama');
    const sahne = el('div', 'mb-ac-sahne');
    const ust = el('div', 'mb-ac-ust');
    if (z.rozet) { const im = gir(el('img', 'mb-ac-madalya')); im.alt = ''; im.decoding = 'async'; im.onerror = () => im.remove(); im.src = `./img/rozet/${z.rozet}.webp`; ust.append(im); }
    ust.append(el('div', 'mb-yer')); // madalya solda: top takla atarken başlığın durum yazısını örtmesin
    sahne.append(ust);
    if (z.ust) sahne.append(gir(el('p', 'mb-ac-selam', z.ust)));
    sahne.append(gir(el('h2', '', M.birimBag(z.soz))));
    if (z.alt) sahne.append(gir(el('p', 'mb-ac-alt', M.birimBag(z.alt))));
    kar.append(sahne);
    // 1.17 kutlama anı bir kez (s.mebra.kutlanan); madalyası olmayan anda (haftalık ortalama, kıyafet) kartı da görünür
    if (k.kutlama) { kutlamaYap(k.kutlama); if (!z.rozet) { const w = kartCiz({ ...k.kutlama.w, baslik: '', alt: '' }, kartBaglam(null)); if (w && k.kutlama.w.gunler?.some((g) => g.dolu)) kar.append(gir(w)); } }
    const y = C.acilisKutulari(d, { oneriler: k.oneriler, gununSorusu: k.gununSorusu, kalanSoylendi: z.kalanSoylendi, bicim: sayi });
    const on = el('div', 'mb-ac-kutular'); on.setAttribute('role', 'group'); on.setAttribute('aria-label', 'Öneriler');
    on.append(gir(genisKutu(y.genis)));
    if (y.su) on.append(gir(suKutusu(y.su)));
    const kucukler = gir(el('div', `mb-ac-kucukler${y.su ? '' : ' yan'}`)); kucukler.append(...y.kucuk.map(kucukKutu));
    on.append(kucukler);
    kar.append(on, gir(rehber.giris()));
    akisIc.append(kar);
    cipler(ruhCipleri(k)); // 1.17 akşam sorusunun cevapları; günün sorusu artık kutuda
  }
  const kutuDugme = (sinif, o) => { const b = el('button', sinif); b.type = 'button'; b.dataset.kutu = o.id; b.addEventListener('click', () => sor(o.soru)); return b; };
  function genisKutu(o) {
    const b = kutuDugme(`mb-ac-genis${o.foto ? ' foto' : ''}`, o);
    const t = el('span', 'mb-ac-yazi'); t.append(el('b', '', o.baslik), el('span', '', M.birimBag(o.alt || '')));
    b.append(t);
    if (o.foto) { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.onerror = () => im.remove(); im.src = `./img/kategori/${o.foto}.webp`; b.append(im); }
    else b.insertAdjacentHTML('beforeend', simgeKutusu(o.simge, 64));
    return b;
  }
  function kucukKutu(o) {
    const b = kutuDugme('mb-ac-kucuk', o);
    b.innerHTML = simgeKutusu(o.simge, 34);
    b.append(el('b', '', M.birimBag(o.baslik)));
    return b;
  }
  // Su kutusu: solda kalan bardak, sağda içilen kadar dolan bardak (su yazının üstüne hiç gelmez). Kutuya dokununca soru sorulur; + ve − günün suyunu hemen yazar
  let bardakNo = 0;
  function suKutusu(o) {
    const k = el('div', 'mb-ac-su'); k.dataset.kutu = 'su';
    const bardak = el('span', 'mb-ac-bardak'); bardak.setAttribute('aria-hidden', 'true');
    const no = `mbb${++bardakNo}`;
    bardak.innerHTML = `<svg viewBox="0 0 50 74"><clipPath id="${no}"><path d="M4 4H46L41 64Q40.4 70 34.500 70H15.500Q9.600 70 9 64Z"/></clipPath><path class="cam" d="M4 4H46L41 64Q40.4 70 34.500 70H15.500Q9.600 70 9 64Z"/><g clip-path="url(#${no})"><g class="mb-ac-dalga"><path class="arka" d="M-14 6Q-5 -1 4 6T22 6T40 6T58 6V84H-14Z"/><path d="M-4 9Q5 3 14 9T32 9T50 9T68 9V84H-4Z"/></g></g><path class="isik" d="M12 14L14.800 52"/><path class="agiz" d="M3 4H47"/></svg>`;
    const ana = el('button', 'mb-ac-su-ana'); ana.type = 'button'; ana.addEventListener('click', () => sor(o.soru));
    const ad = el('span', 'mb-ac-su-ad', 'Su'), n = el('b'), birim = el('span', 'mb-ac-su-birim');
    const yazi = el('span', 'mb-ac-su-yazi'); yazi.append(ad, n, birim); ana.append(yazi, bardak);
    const dd = el('div', 'mb-ac-su-d');
    const dugme = (isaret, etiket, yon) => { const b = el('button', '', isaret); b.type = 'button'; b.setAttribute('aria-label', etiket); b.addEventListener('click', () => degis(yon, b)); return b; };
    const az = dugme('−', 'Bir bardak su çıkar', -1), cok = dugme('+', 'Bir bardak su ekle', 1);
    dd.append(az, cok);
    k.append(ana, dd);
    const yaz = () => {
      const g = M.gunOzeti(store.get());
      const oran = Math.min(1, Math.max(0, g.su / g.suH));
      k.style.setProperty('--dolu', oran.toFixed(3)); k.classList.toggle('bos', g.su <= 0); k.classList.toggle('tamam', oran >= 1);
      n.textContent = oran >= 1 ? 'Tamam' : String(g.suKalanBardak); birim.textContent = oran >= 1 ? 'bugünkü suyun' : 'bardak kaldı';
      az.hidden = g.su <= 0;
    };
    async function degis(yon, b) {
      const { suEkle } = await import('./sayfalar.js');
      const g = M.gunOzeti(store.get());
      suEkle(anahtar(), yon > 0 ? g.bardak : -Math.min(g.su, g.bardak));
      yaz(); pop(b);
      if (yon > 0 && !T.T.mesgul && k.classList.contains('tamam') && g.su < g.suH) T.antik('takla', 0.25);
    }
    k._yenile = yaz;
    yaz();
    return k;
  }

  // ---------- Mesajlar ----------
  const kullaniciCiz = (m, yeni = false) => {
    const b = el('div', 'mb-ben', m.m);
    b._metin = m.m;
    uzunBas(b, (n) => mesajMenusu(null, b, { textContent: m.m }, n));
    akisIc.append(b);
    if (!yeni || azalt()) return null;
    akis.scrollTop = akis.scrollHeight; takip = true;
    const g = girdi.getBoundingClientRect(), r = b.getBoundingClientRect();
    if (!g.width || !r.width) return null;
    const hayalet = b.cloneNode(true);
    hayalet.classList.add('mb-hayalet'); hayalet.setAttribute('aria-hidden', 'true');
    hayalet.style.left = `${r.left}px`; hayalet.style.top = `${r.top}px`; hayalet.style.width = `${r.width}px`;
    kok.append(hayalet);
    const dx = g.left - r.left, dy = g.top + g.height / 2 - (r.top + r.height / 2);
    b.animate([{ opacity: 0 }, { opacity: 0, offset: 0.96 }, { opacity: 1 }], { duration: 400 });
    return hayalet.animate([{ opacity: 0.35, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.94)` }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'none' }],
      { duration: 400, easing: 'cubic-bezier(.2,.9,.25,1.06)' }).finished.catch(() => {}).then(() => hayalet.remove());
  };
  const dusunHtml = `<button class="mb-d-bas" type="button" aria-expanded="true" tabindex="-1"><span class="mb-dusunce">Düşünüyor</span>${IKON.ok}</button><div class="mb-d-govde"><div><ol class="mb-adimlar"></ol></div></div>`;
  const adimLi = (metin, tamam) => { const li = el('li'); li.innerHTML = `<span class="mb-tik${tamam ? ' tamam' : ''}">${IKON.tik}</span><span></span>`; li.lastChild.textContent = metin; return li; };
  function dusunKatla(dus, saniye) {
    dus.classList.add('bitti', 'kapali');
    const db = dus.querySelector('.mb-d-bas'); db.tabIndex = 0; db.setAttribute('aria-expanded', 'false');
    const dy = dus.querySelector('.mb-dusunce'); dy.className = 'mb-dusundu'; dy.textContent = `${saniye.toLocaleString('tr', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} sn düşündü`;
    db.onclick = () => { const kp = dus.classList.toggle('kapali'); db.setAttribute('aria-expanded', String(!kp)); if (!kp) adimBelirt(dus.querySelectorAll('.mb-adimlar li'), 60); };
  }
  // Adım izi satırları bulanıktan netleşir, soldan hafifçe kayar (açılınca sırayla)
  function adimBelirt(l, ara = 0) {
    if (azalt()) return;
    [...l].forEach((li, i) => li.animate([{ opacity: 0, filter: 'blur(5px)', transform: 'translateX(-6px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      { duration: 380, delay: i * ara, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  }
  // Ekran okuyucu tam metni bir kez okur; akan kelimeler gizli
  const metinYeri = (govde, metin) => { const sr = el('p', 'gizli-metin', metin); const p = el('div', 'mb-metin'); p.setAttribute('aria-hidden', 'true'); govde.append(sr, p); return { sr, p }; };
  const gorunen = (m, metin) => m.w?.yazi || metin; // liste kutudaysa ekranda kısa yazı durur; tam metin gizli-metin'de (ekran okuyucu, kopyala)
  async function akit(p, metin) {
    if (azalt()) { p.textContent = metin; return; }
    const imlec = el('span', 'mb-imlec'); imlec.setAttribute('aria-hidden', 'true');
    const kel = metin.split(' ');
    for (let i = 0; i < kel.length; i++) {
      if (!kok.isConnected) return;
      const s = el('span', 'mb-k', kel[i] + (i < kel.length - 1 ? ' ' : ''));
      p.append(s, imlec);
      s.animate([{ opacity: 0, filter: 'blur(5px)', transform: 'translateY(3px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 320, easing: 'ease-out', fill: 'backwards' });
      if (i % 6 === 0) kaydir();
      await bekle(/[.,;!?:]$/.test(kel[i]) ? 150 : 44);
    }
    await bekle(200);
    imlec.remove();
  }
  const kartBaglam = (id) => ({
    antik: (a) => T.antik(a), cipler: (l) => cipler(l), kaydet: (ek) => id && mesajGuncelle(id, { w: { ...(sohbet().mesajlar.find((m) => m.id === id)?.w || {}), ...ek } }),
    akit: async (p, metin) => { T.yuz('yaziyor'); await akit(p, metin); T.yuz('bos'); kaydir(); },
    // Asistan meşgulken soru kabul edilmez: false döner (kart seçimi işaretlemez)
    sor: (metin, ek) => { if (mesgul || kapaniyor) return false; sor(metin, ek); return true; }, pisir: (k, i, kisi) => pisir(k, i, kisi),
    tarifSec: (k) => sohbetYaz((so) => ({ ...so, baglam: { ...(so.baglam || {}), tarif: k } })),
    pisirBitti: () => { pisirDurum = null; kilitBirak(); durumYaz(null); },
  });
  function bedenKart(k) {
    const b = el('button', 'mb-b-kart'); b.type = 'button';
    const m = el('span', 'mb-b-m', k.tip === 'beden' ? String(k.marka || '').slice(0, 2).toLocaleUpperCase('tr') : (k.mono || '').slice(0, 4));
    const t = el('span', 'mb-b-t'); t.append(el('b', '', k.tip === 'beden' ? k.marka : k.baslik), el('span', '', k.tip === 'beden' ? `${turBul(k.tur)?.kisa || ''}${k.tahmini ? ', tahmini' : ''}${k.neden ? `: ${k.neden}` : ''}` : k.alt || ''));
    const d = el('span', 'mb-b-d', k.tip === 'beden' ? k.beden : `${k.deger}${k.birim ? ` ${k.birim}` : ''}`);
    b.append(m, t, d);
    if (k.tip === 'beden') b.addEventListener('click', () => import('./bedenEkran.js').then((x) => x.bedenAsistaniAc({ tur: k.tur, marka: k.marka })));
    else b.tabIndex = -1;
    if (!azalt()) d.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)' }], { duration: 480, delay: 160, easing: 'ease-out', fill: 'backwards' });
    return b;
  }
  function eylemDugmeleri(l) {
    const kutu = el('div', 'mb-eylemler');
    for (const e of (l || []).slice(0, 2)) { const b = el('button', 'mb-w-ikinci', e.ad); b.type = 'button'; b.addEventListener('click', () => eylemYap(e, b)); kutu.append(b); }
    return kutu;
  }
  // Cevap altı simgeler: kopyala, beğen, beğenme, başka türlü söyle, diğer (118: kopyala, paylaş, sesli oku menüsü).
  // Uzun basma (dokunmatik) ve sağ tık da aynı menüyü açar. Beğenince teşekkür parçacıkları ve tek cümlelik tepki;
  // beğenmeyince "Nasıl daha iyi olurdu?" seçenekleri (daha kısa, başka türlü, yanlış anladın).
  const sorusu = (id) => {
    const so = sohbet();
    const i = so.mesajlar.findIndex((x) => x.id === id);
    return oturum.get(id)?.soru || [...so.mesajlar.slice(0, Math.max(0, i))].reverse().find((x) => x.k === 's')?.m || '';
  };
  const panoya = (metin) => navigator.clipboard?.writeText(metin).catch(() => {});
  const paylasilir = () => !!navigator.share;
  const paylas = (metin) => navigator.share?.({ text: metin }).catch(() => {});
  let sonTepki = '';
  // Metni değiştir: eski kelimeler bulanıklaşıp kaybolur, yenisi kelime kelime akar (yeniden üret, daha kısa)
  async function metniDegistir(p, sr, yeniMetin, durum) {
    T.yuz('dusunuyor'); durumYaz(durum);
    if (!azalt()) {
      const l = p.children.length ? [...p.children] : [p];
      await Promise.all(l.map((s, i) => s.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(6px)' }], { duration: 220, delay: i * 6, fill: 'forwards' }).finished.catch(() => {})));
      l.forEach((s) => s.getAnimations().forEach((x) => x.cancel()));
    }
    p.replaceChildren();
    await bekle(380);
    sr.textContent = yeniMetin; p._metin = yeniMetin;
    T.yuz('yaziyor'); durumYaz('Yazıyor…');
    await akit(p, yeniMetin);
    T.yuz('bos'); durumYaz(null); T.kirp();
    if (sesliAcik(store.get()) && okur?.ses) okur.oku(yeniMetin);
  }
  // "Başka türlü söyle": aynı soru, oturumda görülmemiş kalıp (en çok üç deneme)
  async function yenidenUret(m, p, sr, dugme) {
    if (mesgul) return;
    mesgul = true; T.T.mesgul = true;
    if (!azalt() && dugme) dugme.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: 'cubic-bezier(.5,0,.2,1)' });
    const so = sohbet();
    const o = oturum.get(m.id) || {};
    const gorulen = o.gorulen || new Set();
    gorulen.add(sr.textContent);
    let baglam = { ...(o.baglamOnce || so.baglam || {}), kul: so.baglam?.kul, son: so.baglam?.son };
    let c = null;
    for (let i = 0; i < 3; i++) {
      c = M.yenidenSoyle(sorusu(m.id), store.get(), baglam, { onceki: sr.textContent });
      if (!gorulen.has(c.metin)) break;
      baglam = { ...baglam, kul: c.baglam.kul, son: c.baglam.son };
    }
    gorulen.add(c.metin);
    oturum.set(m.id, { ...o, gorulen });
    sohbetYaz((x) => ({ mesajlar: x.mesajlar.map((y) => (y.id === m.id ? { ...y, m: c.metin } : y)), baglam: { ...x.baglam, kul: c.baglam.kul, son: c.baglam.son } }));
    await metniDegistir(p, sr, c.metin, 'Yeniden yazıyor…');
    mesgul = false; T.T.mesgul = false;
  }
  function mesajMenusu(m, p, sr, nokta, acan = null) {
    if (kapaniyor) return;
    const metin = sr.textContent;
    menuAc({
      kok, nokta, dayanak: nokta ? null : acan, acan, etiket: 'Mesaj seçenekleri',
      ogeler: [
        { ad: 'Kopyala', ikon: IKON.kopya, fn: () => { panoya(metin); bildir('Kopyalandı'); } },
        ...(paylasilir() ? [{ ad: 'Paylaş', ikon: IKON.paylas, fn: () => paylas(metin) }] : []),
        ...(okur?.ses ? [{ ad: 'Sesli oku', ikon: IKON.hoparlor, fn: () => okur.oku(metin) }] : []),
        ...(m && M.yenidenSoylenir(m.niyet) ? [{ ad: 'Başka türlü söyle', ikon: IKON.yeni, fn: () => yenidenUret(m, p, sr, null) }] : []),
      ],
    });
  }
  function iyilestirCipleri(m, p, sr, satir, bilgi) {
    satir.parentElement?.querySelector('.mb-iyilestir')?.remove();
    const g = el('div', 'mb-iyilestir'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', C.BEGENMEDI_TEPKI);
    const kisa = C.kisalt(sr.textContent);
    for (const o of C.IYILESTIR) {
      if (o.id === 'kisa' && !kisa) continue;
      if (o.id === 'baska' && !M.yenidenSoylenir(m.niyet)) continue;
      const b = el('button', 'mb-cip', o.metin); b.type = 'button';
      b.addEventListener('click', async () => {
        if (mesgul) return;
        mesajGuncelle(m.id, { gn: o.id });
        g.remove();
        if (o.id === 'kisa') {
          mesgul = true; T.T.mesgul = true;
          mesajGuncelle(m.id, { m: kisa });
          await metniDegistir(p, sr, kisa, 'Kısaltıyor…');
          bilgi.textContent = 'Kısalttım';
          mesgul = false; T.T.mesgul = false;
        } else if (o.id === 'baska') yenidenUret(m, p, sr, null);
        else {
          girdi.value = sorusu(m.id); gonder.classList.toggle('hazir', !!girdi.value.trim());
          girdi.focus({ preventScroll: true }); girdi.select?.();
          bilgi.textContent = 'Soruyu düzeltip yeniden gönderebilirsin';
        }
      });
      g.append(b);
    }
    satir.after(g);
    belirt(g.children, 30);
  }
  function simgeler(m, p, sr) {
    const e = el('div', 'mb-eylem');
    const dugme = (ad, etiket) => { const b = el('button', `mb-ey-${ad}`); b.type = 'button'; b.innerHTML = IKON[ad]; b.setAttribute('aria-label', etiket); b.title = etiket; e.append(b); return b; };
    const kop = dugme('kopya', 'Kopyala'), iyi = dugme('iyi', 'İyi cevap'), kotu = dugme('kotu', 'Beğenmedim');
    const bilgi = el('span', 'mb-ey-bilgi'); bilgi.setAttribute('role', 'status');
    const tepki = (t) => { bilgi.textContent = t; if (t && !azalt()) bilgi.animate([{ opacity: 0, filter: 'blur(4px)', transform: 'translateX(-4px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 320, easing: 'ease-out' }); };
    if (m.g === 1) iyi.classList.add('secili'); if (m.g === -1) kotu.classList.add('secili');
    iyi.setAttribute('aria-pressed', String(m.g === 1)); kotu.setAttribute('aria-pressed', String(m.g === -1));
    kop.addEventListener('click', () => {
      panoya(sr.textContent);
      kop.innerHTML = IKON.tik; kop.classList.add('tamam'); bilgi.textContent = 'Kopyalandı';
      setTimeout(() => { kop.innerHTML = IKON.kopya; kop.classList.remove('tamam'); bilgi.textContent = ''; }, 1400);
    });
    iyi.addEventListener('click', () => {
      const a = iyi.classList.toggle('secili'); kotu.classList.remove('secili'); pop(iyi);
      iyi.setAttribute('aria-pressed', String(a)); kotu.setAttribute('aria-pressed', 'false');
      e.parentElement?.querySelector('.mb-iyilestir')?.remove();
      if (a) { sonTepki = C.tepkiSec(sonTepki); tepki(sonTepki); tesekkur(iyi); T.antik('zipla'); } else tepki('');
      mesajGuncelle(m.id, { g: a ? 1 : 0 });
    });
    kotu.addEventListener('click', () => {
      const a = kotu.classList.toggle('secili'); iyi.classList.remove('secili'); pop(kotu);
      kotu.setAttribute('aria-pressed', String(a)); iyi.setAttribute('aria-pressed', 'false');
      if (a) { tepki(C.BEGENMEDI_TEPKI); iyilestirCipleri(m, p, sr, e, bilgi); } else { tepki(''); e.parentElement?.querySelector('.mb-iyilestir')?.remove(); }
      mesajGuncelle(m.id, { g: a ? -1 : 0 });
    });
    if (M.yenidenSoylenir(m.niyet)) { const yeni = dugme('yeni', 'Başka türlü söyle'); yeni.addEventListener('click', () => yenidenUret(m, p, sr, yeni)); }
    const dg = dugme('diger', 'Diğer'); dg.setAttribute('aria-haspopup', 'menu'); dg.setAttribute('aria-expanded', 'false');
    dg.addEventListener('click', () => mesajMenusu(m, p, sr, null, dg));
    uzunBas(p, (n) => mesajMenusu(m, p, sr, n));
    e.append(bilgi);
    return e;
  }
  // Geçmişten (durağan): yıldız işareti, katlı düşünme, metin, kartlar, eylemler, simgeler
  function asistanCiz(m) {
    const satir = el('div', 'mb-o');
    const govde = el('div', 'mb-o-govde');
    satir.append(isaret('bitti'), govde);
    if (m.adimlar?.length) {
      const dus = el('div', 'mb-dusun'); dus.innerHTML = dusunHtml;
      const ol = dus.querySelector('.mb-adimlar'); m.adimlar.forEach((a) => ol.append(adimLi(a, true)));
      govde.append(dus); dusunKatla(dus, m.sure || 1.2);
    }
    if (m.etiket) govde.append(parcaYaz(el('span', 'mb-td-no mb-yanyana'), m.etiket));
    const { sr, p } = metinYeri(govde, m.m); p.textContent = p._metin = gorunen(m, m.m);
    ekler(govde, m);
    govde.append(simgeler(m, p, sr));
    akisIc.append(satir);
  }
  function ekler(govde, m) {
    for (const k of m.kartlar || []) govde.append(bedenKart(k));
    if (m.w) { const w = kartCiz(m.w, kartBaglam(m.id)); if (w) govde.append(w); }
    if (m.eylemler?.length) govde.append(eylemDugmeleri(m.eylemler));
    // "Neden?" (1.17): yalnız cevabı üreten fonksiyon gerekçe bıraktıysa; bir kez açılır
    if (m.neden && !m.nedenAcik) {
      const b = el('button', 'mb-neden', 'Neden?'); b.type = 'button';
      b.setAttribute('aria-label', 'Bu öneriyi neden yaptığını söyle');
      b.addEventListener('click', () => {
        if (mesgul) return;
        b.remove(); mesajGuncelle(m.id, { nedenAcik: true });
        sor('Neden?', { nedenZorla: m.neden });
      });
      govde.append(b);
    }
  }
  function gecmisCiz() {
    const so = sohbet();
    if (!so.mesajlar.length) { karsilamaCiz(); hedef = 'kahraman'; return; }
    hedef = 'baslik'; acilisBitir();
    akisIc.replaceChildren();
    // 1.17 kutlama anı: geçmiş varsa yeni bir asistan mesajı olarak (geçmişe yazılır), bir kez
    const ku = M.kutlamaCevabi(store.get());
    if (ku) {
      const mesaj = { k: 'a', m: ku.metin, niyet: 'zafer', w: { ...ku.w, alt: '' }, id: uid() };
      sohbetYaz((x) => M.mesajEkle(x, mesaj));
      so.mesajlar = [...so.mesajlar, mesaj];
      kutlamaYap(ku);
    }
    for (const m of so.mesajlar) (m.k === 's' ? kullaniciCiz(m) : asistanCiz(m));
    const sorulan = new Set(so.mesajlar.filter((m) => m.k === 's').map((m) => M.sadelestir(m.m)));
    const c = M.karsilamaVerisi(store.get()).oneriler.map((o) => o.soru).filter((q) => !sorulan.has(M.sadelestir(q)));
    const kv = M.karsilamaVerisi(store.get());
    akilliCipler([...ruhCipleri(kv), ...(kv.gununSorusu ? [kv.gununSorusu] : []), ...c]); // 118/oyun: günün sorusu çipi
    requestAnimationFrame(() => { akis.scrollTop = akis.scrollHeight; });
  }

  // ---------- Soru → cevap ----------
  async function sor(metin, ek = null) {
    metin = String(metin || '').trim().slice(0, 400);
    if (!metin || mesgul || kapaniyor) return;
    mesgul = true; T.T.mesgul = true;
    girdi.value = ''; gonder.classList.remove('hazir'); cp.replaceChildren();
    const kar = akisIc.querySelector('.mb-karsilama');
    if (kar) {
      if (!azalt()) kar.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(8px)', transform: 'translateY(-12px)' }], { duration: 260, fill: 'forwards' });
      await ucur('baslik', 560, T.EGRI.ucus);
      kar.remove(); acilisBitir();
    }
    const kullanici = { ...M.kullaniciMesaji(metin), id: uid() };
    const ucus = kullaniciCiz(kullanici, true);
    kaydir(true);
    await Promise.all([ucus, bekle(180)]);
    await Promise.race([Promise.all([icerikYukle(), zekaYukle()]), bekle(2500)]); // içerik verisi gelmediyse cevap "henüz yok" der, sohbet takılmaz
    const s0 = store.get();
    const so0 = M.sohbetGetir(s0);
    // 120/mebran gece: bulunulan ekran (rota ve İlerleme sekmesi) "Bu ekran ne işe yarar?" sorusuna gider; saklanmaz
    const c = M.cevapla(metin, s0, { ...(so0.baglam || {}), ekran: ekranKimligi(globalThis.location?.hash?.slice(2), s0.ilerlemeSekme), ...(ek || {}) });
    // Yazarak onay, vazgeç ve geri al: ilgili karttaki düğmenin işi yapılır; kart ekranda yoksa hiçbir şey değişmez ve söylenir
    if (c.islem) {
      const kartEl = [...akis.querySelectorAll('[data-eid]')].reverse().find((e) => e.dataset.eid === c.islem.eid);
      const oldu = kartEl?._komut?.[c.islem.dugme]?.();
      if (!oldu && c.islem.dugme !== 'vazgec') { c.metin = c.islem.dugme === 'geri' ? 'Bunu artık geri alamıyorum; sohbet kapandıktan sonra geri alma silinir. Neyi düzelteyim, yazar mısın?' : 'Bunu yapamadım, kayıt değişmedi. Karttaki düğmeye dokunur ya da isteğini yeniden yazar mısın?'; c.ciplar = ['Bugün ne yedim?']; c.w = null; c.baglam = { ...c.baglam, kart: null }; }
    }
    // Düşünme adımlarının süreleri önceden (380–640 ms): "x sn düşündü" gerçek beklemeyle aynı
    const adimlar = c.adimlar.length ? c.adimlar : ['Sorunu okudum'];
    const adimMs = adimlar.map(() => 380 + Math.random() * 260);
    const saniye = azalt() ? 0.1 : Math.round((adimMs.reduce((a, b) => a + b, 0) + 240) / 100) / 10;
    const cevap = { ...M.asistanMesaji({ ...c, adimlar }, saniye), id: uid() };
    oturum.set(cevap.id, { soru: metin, baglamOnce: so0.baglam || {} });
    // Önce kaydet (ekran erken kapansa da konuşma ve kayıt kaybolmaz). Kayıt yoksa yalnız sohbet değişir: sessiz kayıt,
    // arkadaki sayfa yeniden çizilmez (118 ölçümü: düşünme başlarken ~100 ms uzun görev)
    (c.kayit || c.sinyal ? store.guncelle : store.sessiz).call(store, (s) => {
      if (c.kayit) M.kayitUygula(s, c.kayit);
      if (c.sinyal) M.sinyalUygula(s, c.sinyal); // ==== 119/mebran-plan ==== kriz ve yeme sinyali anı (Planım yoğun mod koşulu)
      const so = M.mesajEkle(M.mesajEkle(M.sohbetGetir(s), kullanici), cevap);
      s.mebra = { ...(s.mebra || {}), sohbet: { mesajlar: so.mesajlar, baglam: c.baglam } };
    });
    if (c.w?.tip === 'pisir') { pisirDurum = ['Pişirme', `${c.w.i + 1}/${tarifDetayi(c.w.k).adimlar.length}`]; kilitAl(); } else if (pisirDurum && !c.baglam?.mf) { pisirDurum = null; kilitBirak(); } // "sıradaki" yazınca da başlık ve ekran kilidi
    const ciddi = c.tepki === 'yumusak' || ['kriz', 'yemeSinyali'].includes(c.niyet);
    const satir = el('div', 'mb-o');
    const mini = isaret(sonrakiIsaret());
    const govde = el('div', 'mb-o-govde');
    const dus = el('div', 'mb-dusun'); dus.innerHTML = dusunHtml;
    if (!azalt() && Math.random() < 0.5) harfHarf(dus.querySelector('.mb-dusunce'));
    govde.append(dus); satir.append(mini, govde); akisIc.append(satir); belirt([satir]); kaydir();
    T.yuz('dusunuyor'); durumYaz('Düşünüyor…');
    if (!ciddi) T.antik('don');
    const ol = dus.querySelector('.mb-adimlar');
    for (let i = 0; i < adimlar.length; i++) {
      const li = adimLi(adimlar[i], false); ol.append(li); adimBelirt([li]); kaydir();
      await bekle(adimMs[i]);
      li.firstChild.classList.add('tamam');
    }
    await bekle(240);
    dusunKatla(dus, saniye);
    T.yuz('yaziyor'); durumYaz('Yazıyor…'); T.bak(-4, 5);
    const { sr, p } = metinYeri(govde, c.metin);
    p._metin = gorunen(c, c.metin); await akit(p, p._metin);
    if (sesliAcik(store.get()) && okur?.ses && !ciddi) okur.oku(c.metin);
    const once = govde.children.length;
    ekler(govde, cevap);
    belirt([...govde.children].slice(once), 30);
    govde.append(simgeler(cevap, p, sr));
    kaydir();
    T.yuz(ciddi ? 'bos' : 'mutlu'); durumYaz(null); T.bak(0, 0);
    isaretBitir(mini);
    // 120/mebran gece: "Bana göster" turu; dinleyen yoksa (tur motoru js/mebraTur.js) olay zararsızdır
    if (c.tur) window.dispatchEvent(new CustomEvent('kiloa:mebranTur', { detail: { ekran: c.tur } }));
    // Komutla istenen ekran kendiliğinden açılır; cevap okunacak kadar beklenir (düğme sohbette kalır)
    { const o = c.eylemler?.[0]; if (o && (o.oto || (c.niyet === 'eylem' && ['git', 'altSayfa', 'hatirlatma', 'tarti', 'foto', 'yedek'].includes(o.tip) && c.adimlar?.some((x) => / yerini buldum$/.test(x))))) setTimeout(() => { if (ekran && kok.isConnected && !kapaniyor) eylemYap(o, el('button')); }, azalt() ? 500 : 1100); }
    if (c.kayit && !['ders', 'anlasilmayan', 'uzunluk'].includes(c.kayit.tip)) titret(12); // görülen ders, anlaşılmayan not ve uzunluk tercihi veri değil; titreşmez
    T.tepkiGoster(c.tepki, { ciddi, niyet: c.niyet, hareket: RUH[c.tepki] }); // 118/hareket: ifade + hareket
    await bekle(650);
    T.yuz('bos'); T.kirp();
    // 118/sorular takip soruları cevabın çipleriyle birleşir; hazır soru değilse aynı dizi döner ve akıllı sıralanır (118/ekran)
    const cl = c.ciplar || [];
    const tk = rehber.cevapSonrasi(metin, cl);
    if (c.baglam?.bekleyen || tk !== cl) cipler(tk); else akilliCipler(tk);
    kaydir();
    mesgul = false; T.T.mesgul = false;
  }

  // ---------- Adım adım pişirme: her adım ayrı mesaj; başlıkta "Pişirme 2/5"; ekran açık kalır ----------
  const ARA_SOZ = ['Güzel, devam ediyoruz.', 'Harika gidiyorsun.', 'Şimdi şu var:', 'Az kaldı.', 'Sıradaki adım şu:'];
  async function pisir(k, i, kisi = null) {
    const d = olcekliTarif(k, kisi);
    const a = d?.adimlar[i];
    if (!a || kapaniyor) return false;
    for (let t = 0; mesgul && t < 80; t++) await bekle(100); // önceki cevap bitsin; düğme boşa gitmesin
    if (mesgul || kapaniyor) return false;
    mesgul = true; T.T.mesgul = true;
    cp.replaceChildren();
    const n = d.adimlar.length, son = i === n - 1;
    pisirDurum = ['Pişirme', `${i + 1}/${n}`];
    durumYaz(null);
    kilitAl();
    const ara = i === 0 ? 'Hazırsan başlıyoruz.' : son ? 'Ve son adım.' : ARA_SOZ[(i - 1) % ARA_SOZ.length];
    const metin = `${ara} ${a.m}`;
    const mesaj = { k: 'a', m: metin, niyet: 'pisir', etiket: [`${i + 1}. adım`, `${n} adımdan`], w: { tip: 'pisir', k, i, ...(kisi ? { kisi } : {}) }, id: uid() };
    sohbetYaz((so) => ({ ...M.mesajEkle(so, mesaj), baglam: { ...(so.baglam || {}), tarif: k, mf: { tip: 'tarif', k, kisi, i } } })); // düğmeyle açılan adım yazarak da sürer ("sıradaki")
    const satir = el('div', 'mb-o');
    const govde = el('div', 'mb-o-govde');
    satir.append(isaret('bitti'), govde);
    govde.append(parcaYaz(el('span', 'mb-td-no mb-yanyana'), mesaj.etiket));
    akisIc.append(satir); belirt([satir]); kaydir();
    T.yuz('yaziyor');
    const { sr, p } = metinYeri(govde, metin);
    await akit(p, metin);
    p._metin = metin;
    const once = govde.children.length;
    ekler(govde, mesaj);
    belirt([...govde.children].slice(once), 30);
    govde.append(simgeler(mesaj, p, sr));
    kaydir();
    T.yuz(son ? 'mutlu' : 'bos');
    if (son) T.antik('selam');
    await bekle(400);
    T.yuz('bos');
    mesgul = false; T.T.mesgul = false;
  }

  // ---------- Eylemler (uygulamanın doğru ekranı) ----------
  async function eylemYap(e, b) {
    const tarih = anahtar();
    const tur = e.tur || M.sohbetGetir(store.get()).baglam?.b?.tur || 'ust';
    const B = () => import('./bedenEkran.js');
    switch (e.tip) {
      case 'ogunEkle': import('./yemekSec.js').then((m) => m.yemekEkleAc({ tarih })); break;
      case 'suEkle': { const m = await import('./sayfalar.js'); m.suEkle(tarih, e.ml || 250); b.textContent = '✓ Eklendi'; b.disabled = true; break; }
      case 'tarti': import('./sayfalar.js').then((m) => m.tartiAc(tarih)); break;
      case 'hareket': import('./sayfalar.js').then((m) => m.hareketAc(tarih)); break;
      case 'adim': import('./sayfalar.js').then((m) => m.adimAc(tarih)); break;
      case 'yedek': import('./sayfalar.js').then((m) => m.yedekAl()); break;
      case 'foto': import('./fotoEkran.js').then((m) => m.kameraAc({ sirali: true })); break;
      case 'hatirlatma': import('./views/daha.js').then((m) => m.hatirlatmaAc()); break;
      case 'git': await kapat(); import('./ortak.js').then((m) => m.ortak.git(e.rota)); break;
      // ==== 119/mebran-plan ==== Planım'ı istenen bölümde açar (plan yoksa Planım "ekle ya da oluştur" ekranını gösterir)
      case 'tur': window.dispatchEvent(new CustomEvent('kiloa:mebranTur', { detail: { ekran: e.ekran || 'bugun' } })); break; // 120/mebran gece
      case 'planAc': await kapat(); window.dispatchEvent(new CustomEvent('kiloa:planAc', { detail: { bolum: e.bolum || 'bugun' } })); break;
      case 'altSayfa': await kapat(); import('./mebraEylem.js').then((m) => m.altSayfaAc(e.alt)); break; // 118/eylem: Araçlar ve ayarlar altındaki sayfa
      case 'saglik': case 'tarifler': await kapat(); import('./ortak.js').then((m) => m.ortak.git(e.tip === 'saglik' ? 'vucut?bolum=saglik' : 'ogunler')); break;
      case 'yonetAc': { // js/mebraYonet.js: komutla istenen ekran
        const Y = await import('./mebraYonet.js');
        if (Y.sohbetIci(e.is)) { if (e.is === 'sohbetAra') aramaAc(); else if (e.is === 'temizle') await temizle(); else if (sesliAcik(store.get()) !== (e.is === 'sesli')) { if (okur?.ses) sesliDegistir(); else bildir('Bu telefonda Türkçe ses yok'); } break; }
        await kapat(); await Y.yonetAc(e); break;
      }
      case 'bedenKartlari': B().then((m) => m.bedenAsistaniAc({ tur })); break;
      case 'temizle': temizle(); break;
      case 'olcuAl': import('./views/vucut.js').then((m) => m.bolgeAc(e.bolge)); break;
      case 'olcuKaydet': {
        const m = await import('./views/vucut.js');
        for (const [ad, v] of Object.entries(e.olcu || {})) m.olcuKaydet(tarih, ad, v);
        b.disabled = true; b.textContent = 'Kaydedildi'; bildir('Ölçülerine kaydedildi');
        break;
      }
      case 'bedenimiBul': B().then((m) => m.bedenimiBulAc({ tur })); break;
      case 'urunBak': B().then((m) => m.urunBakAc(tur)); break;
      case 'takvim': B().then((m) => m.bedenTakvimiAc({ tur, marka: e.marka || '' })); break;
      case 'tabloEkle': B().then((m) => m.tabloEkleAc({ tur, marka: e.marka || '' })); break;
      case 'magaza': B().then((m) => m.magazaAc()); break;
      case 'tahminKaldir':
        if (await onayla('Boy ve kilodan bulunan tahmin silinir; yalnız mezurayla girdiğin ölçüler kullanılır.', { baslik: 'Tahmini kaldır?', evet: 'Kaldır' })) { (await B()).bulKaldir(); b.disabled = true; bildir('Tahmin kaldırıldı'); }
        break;
      default: break;
    }
  }
  async function temizle() {
    if (mesgul) return;
    if (!(await onayla(`${M.ASISTAN_ADI} ile sohbetin bu telefondan silinir. Kayıtların ve ayarların kalır.`, { baslik: 'Sohbeti temizle?', evet: 'Temizle', tehlike: true }))) return;
    store.guncelle((s) => { if (s.mebra) delete s.mebra.sohbet; });
    aramaKapat(); oturum.clear(); pisirDurum = null; kilitBirak(); durumYaz(null);
    karsilamaCiz();
    mesgul = true;
    belirt(girenler(), 60);
    await ucur('kahraman', 560, T.EGRI.kahraman);
    mesgul = false;
    T.kirp();
    bildir('Sohbet temizlendi');
  }

  // ---------- Açılış: top basılır, ekran topun içinden daire olarak açılır, top karşılamaya (ya da başlığa) uçar ----------
  // 120/hareket: perdenin merkezi topun ekrandaki o anki merkezi (top uçarken daire onunla gider; aynı öğe dönüşür)
  const merkez = () => {
    const r = T.ogeler().top?.querySelector('.mb-kure')?.getBoundingClientRect();
    if (r?.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const k = T.kose(); return { x: k.x + T.BOY / 2, y: k.y + T.BOY / 2 };
  };
  const yaricap = () => Math.ceil(Math.hypot(innerWidth, innerHeight));
  async function ac() {
    T.T.mesgul = true; T.T.bakisKilit = true;
    T.sohbetKatmani(true); T.suzmeDur();
    document.body.append(kok);
    document.body.classList.add('mebra-acik');
    gecmisCiz();
    T.bas();
    // 120/hareket: panel topun içinde 1 px'lik daireyle görünür olur; geçmişin ilk boyaması (uzun sohbette ~1 sn'lik kare)
    // basılma beklemesinde biter, uçuş ve perde ondan sonra başlar (önce: uçuşun ilk karesi 320 px sıçrıyordu)
    if (!azalt()) { const m = merkez(); kok.style.clipPath = `circle(1px at ${m.x}px ${m.y}px)`; }
    kok.classList.add('acik');
    await bekle(160);
    // iki kare (arka planda kare gelmez: en çok 120 ms; açılış hiçbir koşulda takılmaz)
    await Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise((r) => setTimeout(r, 120))]);
    const perde = perdeSur(kok, { r0: 26, r1: yaricap(), ms: 620, egriCss: T.EGRI.perde, merkez });
    T.bak(0, 2);
    if (hedef === 'kahraman') belirt(girenler(), 60); // perdeyle birlikte belirir; önce görünüp sonra yeniden canlanmaz
    katmanKapat = katmanEkle((tarayicidan) => kapat(tarayicidan, true));
    await ucur(hedef, hedef === 'kahraman' ? 640 : 560, hedef === 'kahraman' ? T.EGRI.kahraman : T.EGRI.ucus);
    await perde;
    T.bak(0, 0); T.kirp();
    T.T.mesgul = false;
    (globalThis.requestIdleCallback || ((f) => setTimeout(f, 800)))(() => icerikYukle(), { timeout: 4000 }); // 1.20: açılış bittikten sonra, boşta
    if (hedef === 'kahraman') T.suzul();
    if (matchMedia('(pointer: fine)').matches) girdi.focus({ preventScroll: true });
  }
  async function kapat(tarayicidan = false, katmandan = false) {
    if (kapaniyor) return;
    kapaniyor = true;
    if (!katmandan) katmanKapat?.(false);
    T.T.mesgul = true; T.T.bakisKilit = true; T.yuz('bos'); T.suzmeDur();
    const k = T.kose();
    // 120/hareket: daire topla birlikte köşeye küçülür ve topun içinde (yarıçap 20 px) biter
    const perde = perdeSur(kok, { r0: yaricap(), r1: 20, ms: 560, egriCss: T.EGRI.perdeKapa, merkez, birak: false });
    await T.git([{ x: k.x, y: k.y - 10, s: 0.95, o: 0.82 }, { ...k, e: T.EGRI.yay }], 600);
    await perde;
    kok.remove();
    kilitBirak(); pisirDurum = null; document.removeEventListener('visibilitychange', gorunurluk);
    menuKapat(); okur?.birak(); if (dinliyorMu()) sesleYaz(mik, girdi, () => {});
    import('./mebraEylem.js').then((m) => m.geriBellegiBosalt()).catch(() => {}); // 118/eylem: "Geri al" sohbet kapanınca biter
    document.body.classList.remove('mebra-acik');
    dinle();
    ekran = null;
    T.T.durum = 'kose'; T.T.bakisKilit = false; T.T.mesgul = false; T.bak(0, 0);
    T.sohbetKatmani(false);
    T.suzul();
    setTimeout(() => T.kutlamaHareketi(), sure(500));
  }

  // ---------- Olaylar ----------
  kok.querySelector('[data-kapat]').addEventListener('click', () => kapat());
  // ---------- 118/ekran: sesle sor (js/ses.js; yoksa düğme görünmez) ve sesli okuma (cihazdaki Türkçe ses) ----------
  const okur = okuyucu();
  sesDugmeleri({ mik }, { dinle: sesDurumu({ kaynak: sesKaynagi() }).dinle });
  mik.addEventListener('click', async () => {
    const durdur = dinliyorMu();
    if (!durdur && (mesgul || kapaniyor)) return;
    okur?.dur();
    const onceBos = !girdi.value.trim();
    if (!durdur) { durumYaz('Dinliyor…'); mik.setAttribute('aria-pressed', 'true'); mik.setAttribute('aria-label', 'Dinlemeyi durdur'); }
    const r = await sesleYaz(mik, girdi, () => gonder.classList.toggle('hazir', !!girdi.value.trim()), {
      // APK'da çevrimdışı paket yoksa telefonun tanıma hizmeti kullanılır: başlıkta söylenir; izin kapalıysa ayar düğmesi
      satir: (_, tur) => {
        if (tur === 'internet') durumYaz(['Dinliyor', 'İnternet gerekebilir']);
        else if (tur === 'izin') bildir(IZIN_NOTU, { eylem: { ad: AYAR_DUGMESI, calistir: () => import('./yonlendir.js').then((m) => m.yonlendir('mikrofon')).catch(() => {}) } });
      },
    });
    if (durdur) return;
    mik.setAttribute('aria-pressed', 'false'); mik.setAttribute('aria-label', 'Sesle sor');
    if (!mesgul) durumYaz(null);
    if (r === 'tamam' && onceBos && girdi.value.trim()) sor(girdi.value);
    else if (matchMedia('(pointer: fine)').matches) girdi.focus({ preventScroll: true });
  });
  function sesliDegistir() {
    const acik = !sesliAcik(store.get());
    store.sessiz((s) => tercihYaz(s, 'sesli', acik));
    if (!acik) okur?.dur();
    bildir(acik ? 'Cevaplar sesli okunacak' : 'Sesli okuma kapandı');
  }
  // ---------- 118/ekran: sohbette ara (eşleşen kelimeler işaretlenir, öbür mesajlar solar; oklarla gezilir) ----------
  const araKutu = kok.querySelector('[data-ara]');
  const araGirdi = kok.querySelector('[data-ara-girdi]');
  const araSay = kok.querySelector('[data-ara-say]');
  let bulunan = [], araNo = -1, araZaman = 0;
  const araHedefleri = () => [...akisIc.querySelectorAll('.mb-ben, .mb-o-govde > .mb-metin')].filter((h) => typeof h._metin === 'string');
  const satirOf = (h) => (h.classList.contains('mb-ben') ? h : h.closest('.mb-o'));
  function vurguTemizle() {
    for (const h of araHedefleri()) if (h.querySelector('mark')) h.textContent = h._metin;
    akisIc.querySelectorAll('.mb-soluk').forEach((x) => x.classList.remove('mb-soluk'));
    akisIc.classList.remove('aramada');
    bulunan = []; araNo = -1;
  }
  function araGit(i) {
    if (!bulunan.length) return;
    araNo = (i + bulunan.length) % bulunan.length;
    akisIc.querySelectorAll('mark.su-an').forEach((x) => x.classList.remove('su-an'));
    const mk = bulunan[araNo].querySelector('mark');
    if (!mk) return;
    mk.classList.add('su-an');
    mk.scrollIntoView({ block: 'center', behavior: azalt() ? 'auto' : 'smooth' });
    if (!azalt()) mk.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
    araSay.textContent = `${araNo + 1}/${bulunan.length}`;
  }
  function aramaYap() {
    vurguTemizle();
    const q = araGirdi.value.trim();
    if (C.katla(q).length < 2) { araSay.textContent = ''; return; }
    const l = araHedefleri();
    bulunan = l.filter((h) => C.eslesmeAraliklari(h._metin, q).length && vurgula(h, h._metin, q));
    akisIc.classList.add('aramada');
    for (const h of l) if (!bulunan.includes(h)) satirOf(h)?.classList.add('mb-soluk');
    if (!bulunan.length) { araSay.textContent = 'Bulunamadı'; return; }
    araGit(bulunan.length - 1); // en yeniden başlar; "Önceki" eskiye gider
  }
  function aramaAc() {
    araKutu.hidden = false;
    kok.classList.add('aramada');
    if (!azalt()) araKutu.animate([{ opacity: 0, transform: 'translateY(-10px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
    araGirdi.focus({ preventScroll: true });
  }
  function aramaKapat() {
    if (araKutu.hidden) return;
    vurguTemizle(); araGirdi.value = ''; araSay.textContent = '';
    araKutu.hidden = true; kok.classList.remove('aramada');
    diger.focus({ preventScroll: true });
  }
  araGirdi.addEventListener('input', () => { clearTimeout(araZaman); araZaman = setTimeout(aramaYap, 140); });
  araGirdi.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); araGit(araNo + (e.shiftKey ? 1 : -1)); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); aramaKapat(); }
  });
  kok.querySelector('[data-ara-onceki]').addEventListener('click', () => araGit(araNo - 1));
  kok.querySelector('[data-ara-sonraki]').addEventListener('click', () => araGit(araNo + 1));
  kok.querySelector('[data-ara-kapat]').addEventListener('click', aramaKapat);

  // Başlıktaki "Sohbet seçenekleri": sohbette ara (geçmiş varsa), sesli okuma (cihazda Türkçe ses varsa), sohbeti temizle
  diger.addEventListener('click', () => menuAc({
    kok, dayanak: diger, acan: diger, etiket: 'Sohbet seçenekleri',
    ogeler: [
      ...(sohbet().mesajlar.length ? [{ ad: 'Sohbette ara', ikon: IKON.ara, fn: aramaAc }] : []),
      ...(okur?.ses ? [{ ad: 'Cevapları sesli oku', ikon: IKON.hoparlor, secili: sesliAcik(store.get()), fn: sesliDegistir }] : []),
      { ad: 'Sohbeti temizle', ikon: IKON.sil, fn: temizle },
    ],
  }));
  kok.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!araKutu.hidden) aramaKapat(); else kapat(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); sor(girdi.value); });
  girdi.addEventListener('input', () => {
    const v = girdi.value;
    gonder.classList.toggle('hazir', !!v.trim());
    if (mesgul) return;
    if (M.sadelestir(v).length < 2) { cipler(sonCipler); return; }
    cipler(C.yazarkenOneri(v, ornekHavuzu(), { sade: M.sadelestir }), true);
  });
  addEventListener('resize', () => { if (kok.isConnected) yerineKoy(); });
  // Başka ekranda yazılınca (öğün, su, tartı) kartlar güncellenir
  const dinle = store.dinle(() => { if (!kok.isConnected) return; akisIc.querySelectorAll('.mb-kart, .mb-ac-su').forEach((k) => k._yenile?.()); });

  return { kok, ac, kapat, sor, cipler, pisir };
}
