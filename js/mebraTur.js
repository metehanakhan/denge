// 120/hareket: Mebran rehberli tur. Tetik: window'da CustomEvent('kiloa:mebranTur', { detail: { ekran, adim } })
// (mebraTop.js dinler, bu modül tembel gelir). Top köşesinden kalkar, her adımda hedef öğenin yanındaki balona yaylı
// bir yayla uçar; hedef yumuşak spot ışığıyla vurgulanır, arka plan hafifçe kararır. Altta Geri, İleri, Bitir ve adım
// noktaları. Hedef ekranda değilse sayfa önce yumuşakça kayar, sonra top uçar. Tur bitince top köşesine döner.
// Adımlar js/mebraTurAdim.js'te; bulunamayan hedefin adımı atlanır. Hareket azaltılmışsa uçuş ve kayma anındadır.
// Erişilebilirlik: odak balona taşınır, Tab balonda döner, Esc kapatır, metin ekran okuyucuya duyurulur.
import * as T from './mebraTop.js';
import { azHareket, katmanEkle } from './ui.js';
import { ASISTAN_ADI } from './asistanAd.js';
import { ADIMLAR, ROTA } from './mebraTurAdim.js';

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
// Bir kare (arka planda kare gelmez: en çok 60 ms beklenir, tur takılmaz)
const kare = () => new Promise((r) => { requestAnimationFrame(() => r()); setTimeout(r, 60); });
const BALON_BOY = 360, KENAR = 16, ISIK_PAY = 8;
let tur = null; // { kok, isik, balon, adimlar, i, sira, bitir }

export const turAcik = () => !!tur;

// Sayfa durana dek bekler (yumuşak kaydırma): 4 kare aynı yerde ya da en çok ms
async function kaymaBitsin(ms = 1200) {
  const t0 = performance.now();
  let son = scrollY, ayni = 0;
  while (performance.now() - t0 < ms && ayni < 4) { await kare(); if (Math.abs(scrollY - son) < 0.5) ayni++; else { ayni = 0; son = scrollY; } }
}
async function bekleKadar(kosul, ms = 3000) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) { if (kosul()) return true; await bekle(50); }
  return kosul();
}
function hedefBul(adim) {
  for (const s of adim.secici.split(',')) {
    const el = document.querySelector('#icerik ' + s.trim()) || document.querySelector(s.trim());
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden') return el;
  }
  return null;
}
async function sekmeyeGec(sekme) {
  if (!sekme) return;
  const d = document.querySelector(`[data-ilerleme-sekme="${sekme}"], [data-olcum-bolum="${sekme}"]`);
  if (!d || d.getAttribute('aria-pressed') === 'true' || d.getAttribute('aria-selected') === 'true' || d.classList.contains('secili')) return;
  d.click();
  await kare(); await kare(); await bekle(120);
}
// Görünür alan: üstte yapışkan başlıklar, altta menü (balon ve top için yer)
function alan() {
  const H = innerHeight, W = document.documentElement.clientWidth;
  const menu = document.querySelector('.alt-menu');
  const mr = menu && getComputedStyle(menu).display !== 'none' ? menu.getBoundingClientRect() : null;
  // Üstte yapışkan başlık ve iç sekme şeritleri (İlerleme, Ölçüm): ışık ve balon onların altında kalır
  let ust = 16;
  for (const e of document.querySelectorAll('.ust-bar, .ilerleme-sekmeler, .olcum-bolumler')) {
    const r = e.getBoundingClientRect();
    if (r.height && r.top < 140 && getComputedStyle(e).position === 'sticky') ust = Math.max(ust, r.bottom + 8);
  }
  return { W, H, ust, alt: mr && mr.height ? mr.top - 8 : H - 8 };
}
// Hedef ekranın rahat bir yerinde değilse kaydırır (balona yer kalsın)
async function gorunurYap(el) {
  const { H, ust, alt } = alan();
  const r = el.getBoundingClientRect();
  const yer = alt - ust - 200; // balona en az 200 px
  const rahat = r.top >= ust && r.bottom <= alt - 200;
  if (rahat) return;
  const hedefUst = r.height > yer ? ust + 8 : ust + Math.max(8, (yer - r.height) / 2);
  const y = Math.max(0, Math.min(document.documentElement.scrollHeight - H, scrollY + r.top - hedefUst));
  if (Math.abs(y - scrollY) < 2) return;
  scrollTo({ top: y, behavior: azHareket() ? 'auto' : 'smooth' });
  await kaymaBitsin();
}
function yerlesim(el, balonH) {
  const { W, H, ust, alt } = alan();
  const r = el.getBoundingClientRect();
  const isik = { x: Math.max(4, r.left - ISIK_PAY), y: Math.max(ust - 8, r.top - ISIK_PAY) };
  isik.w = Math.min(W - 4, r.right + ISIK_PAY) - isik.x;
  isik.h = Math.max(24, Math.min(alt, r.bottom + ISIK_PAY) - isik.y);
  const bw = Math.min(BALON_BOY, W - KENAR * 2), bx = Math.round((W - bw) / 2);
  const alttaYer = alt - (isik.y + isik.h) - 12, ustteYer = isik.y - ust - 12;
  let by, yon;
  if (alttaYer >= balonH) { by = isik.y + isik.h + 12; yon = 'alt'; }
  else if (ustteYer >= balonH) { by = isik.y - 12 - balonH; yon = 'ust'; }
  else { by = Math.max(ust, alt - balonH - 4); yon = 'ust'; } // yer yok: balon ekranın altında, ışığın üstünde
  by = Math.max(8, Math.min(by, H - balonH - 8)); // hiçbir koşulda ekran dışına taşmaz
  return { isik, balon: { x: bx, y: Math.round(by), w: bw, yon }, top: { x: bx + 10, y: Math.round(by) + 10, s: 0.8 }, hedef: r };
}

function kur(adimlar) {
  const kok = document.createElement('div');
  kok.className = 'mbt-kok';
  kok.setAttribute('role', 'dialog');
  kok.setAttribute('aria-modal', 'true');
  kok.setAttribute('aria-label', `${ASISTAN_ADI} turu`);
  kok.innerHTML = `<div class="mbt-isik" aria-hidden="true"></div>
    <div class="mbt-balon" tabindex="-1">
      <p class="mbt-metin" aria-live="polite"></p>
      <div class="mbt-alt">
        <span class="mbt-noktalar" aria-hidden="true">${adimlar.map(() => '<i></i>').join('')}</span>
        <span class="gizli-metin mbt-sayac"></span>
        <button type="button" class="metin-dugme mbt-geri" data-mbt-geri>Geri</button>
        <button type="button" class="metin-dugme mbt-bitir" data-mbt-bitir>Bitir</button>
        <button type="button" class="dugme kucuk-d mbt-ileri" data-mbt-ileri>İleri</button>
      </div>
    </div>`;
  return kok;
}

export async function turBaslat({ ekran = '', adim = 0 } = {}) {
  if (tur) return false;
  const rotaSimdi = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'bugun';
  ekran = ekran || Object.keys(ROTA).find((k) => ROTA[k] === rotaSimdi) || 'bugun';
  const tum = ADIMLAR[ekran];
  if (!tum?.length) return false;
  const O = T.ogeler();
  if (!O.top || !T.T.gorunur && !document.querySelector('.mb-sohbet')) return false;
  tur = { sira: 0 }; // yer tutucu: ikinci çağrı beklerken başlamasın
  try {
    // Sohbet açıksa kapanır (çip "Bana göster"), açık alt sayfalar kapanır
    const kapat = document.querySelector('.mb-sohbet [data-kapat]');
    if (kapat) { await bekleKadar(() => !T.T.mesgul, 3000); kapat.click(); await bekleKadar(() => !document.querySelector('.mb-sohbet') && T.T.durum === 'kose', 4000); }
    for (const s of document.querySelectorAll('.sayfa-arka:not(.kapaniyor) [data-kapat]')) s.click();
    // Top artık turun: ekran değişirken ve sayfa kayarken köşede durur (kaydırmada sönükleşmez), boşta hareket yapmaz
    await bekleKadar(() => !T.T.mesgul || T.T.durum === 'tur', 1500);
    if (T.T.durum !== 'kose') T.kurtar();
    T.kes(); T.T.durum = 'rehber'; T.T.mesgul = true; T.T.bakisKilit = true; O.top.classList.remove('kayiyor'); T.dugmeGuncelle();
    // Ekran
    if (rotaSimdi !== ROTA[ekran]) { location.hash = '#/' + ROTA[ekran]; await bekleKadar(() => document.querySelector('#icerik')?.children.length && !document.querySelector('#icerik > .yukleniyor, #icerik > .iskelet'), 3000); await kare(); await bekle(150); }
  } catch { /* devam */ }
  if (!T.T.gorunur || document.querySelector('.mb-sohbet') || T.T.durum !== 'rehber') { tur = null; if (T.T.durum === 'rehber') T.kurtar(); return false; }
  const adimlar = tum;
  const kok = kur(adimlar);
  const isik = kok.querySelector('.mbt-isik'), balon = kok.querySelector('.mbt-balon'), metin = kok.querySelector('.mbt-metin');
  const odakOnce = document.activeElement;
  const top = O.top;
  T.suzmeDur(); T.dugmeGuncelle();
  top.classList.add('rehberde');
  // Işık önce topun olduğu yerde, küçük: tur topun içinden açılır
  const k0 = T.konumu();
  isik.style.transform = `translate(${k0.x}px, ${k0.y}px)`; isik.style.width = isik.style.height = `${T.BOY}px`;
  document.body.append(kok);
  document.documentElement.classList.add('mbt-turda');
  requestAnimationFrame(() => kok.classList.add('acik'));
  tur = { kok, i: -1, sira: 0, bitti: false };

  const noktalar = [...kok.querySelectorAll('.mbt-noktalar i')];
  const sayac = kok.querySelector('.mbt-sayac');
  const geri = kok.querySelector('[data-mbt-geri]'), ileri = kok.querySelector('[data-mbt-ileri]'), bitirD = kok.querySelector('[data-mbt-bitir]');
  let son = null; // son yerleşim (ekran boyu değişince yeniden)

  async function goster(i, yon = 1) {
    const s = ++tur.sira;
    delete kok.dataset.hazir;
    // Hedefi bulunamayan adımlar atlanır (noktası da gizlenir)
    let el = null;
    for (; i >= 0 && i < adimlar.length; i += yon) {
      await sekmeyeGec(adimlar[i].sekme);
      if (s !== tur.sira) return;
      el = hedefBul(adimlar[i]);
      if (el) break;
      if (noktalar[i]) noktalar[i].hidden = true;
    }
    if (!el) { if (tur.i < 0) bitir(); return; }
    tur.i = i;
    balon.classList.add('degisiyor');
    await gorunurYap(el);
    if (s !== tur.sira) return;
    metin.textContent = adimlar[i].metin;
    sayac.textContent = `Adım ${i + 1} / ${adimlar.length}`;
    noktalar.forEach((n, j) => n.classList.toggle('su-an', j === i));
    const sonraki = adimlar.slice(i + 1).some((a) => !a.sekme ? !!hedefBul(a) : true);
    geri.disabled = i === 0;
    ileri.hidden = !sonraki; bitirD.classList.toggle('birincil', !sonraki);
    // Yükseklik son genişlikle ölçülür (genişlik verilmeden ölçülen balon tek satır sanılıp ekran dışına taşıyordu)
    balon.style.width = `${Math.min(BALON_BOY, alan().W - KENAR * 2)}px`;
    const y = yerlesim(el, balon.offsetHeight || 120);
    son = { el, y };
    isik.style.width = `${y.isik.w}px`; isik.style.height = `${y.isik.h}px`;
    isik.style.transform = `translate(${y.isik.x}px, ${y.isik.y}px)`;
    balon.style.width = `${y.balon.w}px`;
    balon.style.transform = `translate(${y.balon.x}px, ${y.balon.y}px)`;
    balon.dataset.yon = y.balon.yon;
    balon.classList.remove('degisiyor');
    // Top yayla uçar: ara durak iki noktanın ortasında, üstte; varışta yay eğrisi
    const k = T.konumu();
    const hx = y.hedef.left + y.hedef.width / 2, hy = y.hedef.top + y.hedef.height / 2;
    T.bak(Math.sign(y.top.x - k.x) * 6, Math.sign(y.top.y - k.y) * 4);
    const uzak = Math.hypot(y.top.x - k.x, y.top.y - k.y);
    if (uzak > 2) await T.git([{ x: (k.x + y.top.x) / 2, y: Math.min(k.y, y.top.y) - Math.min(90, 30 + uzak * 0.15), s: 0.9, o: 0.5 }, { ...y.top, e: T.EGRI.yay }], Math.round(Math.min(760, 420 + uzak * 0.5)));
    if (s !== tur.sira) return;
    T.bak(Math.max(-7, Math.min(7, (hx - y.top.x) / 30)), Math.max(-6, Math.min(6, (hy - y.top.y) / 30)));
    T.kirp();
    balon.focus({ preventScroll: true });
    kok.dataset.adim = String(i); kok.dataset.hazir = '1'; // denetim aracı adımın yerleştiğini buradan anlar
  }

  async function bitir(geriTusu = false) {
    if (!tur || tur.bitti) return;
    tur.bitti = true; tur.sira++;
    katman?.(geriTusu);
    document.removeEventListener('keydown', tus, true);
    document.removeEventListener('focusin', odakTut);
    removeEventListener('resize', yeniden);
    kok.classList.remove('acik'); kok.classList.add('kapaniyor');
    const k = T.kose();
    T.bak(3, 4);
    // Bekçi top'u başka bir yere almadıysa köşeye yayla dön
    if (T.T.durum === 'rehber') await T.git([{ x: k.x, y: k.y - 20, s: 0.92, o: 0.8 }, { ...k, e: T.EGRI.yay }], azHareket() ? 1 : 640);
    kok.remove();
    document.documentElement.classList.remove('mbt-turda');
    top.classList.remove('rehberde');
    if (T.T.durum === 'rehber') {
      const kk = T.kose(); T.yerlestir(kk.x, kk.y, 1);
      T.T.durum = 'kose'; T.T.mesgul = false; T.T.bakisKilit = false; T.bak(0, 0); T.kirp(); T.suzul();
    }
    T.dugmeGuncelle();
    tur = null;
    try { (odakOnce?.isConnected ? odakOnce : document.querySelector('.mb-top-dugme'))?.focus?.({ preventScroll: true }); } catch { /* yok */ }
  }
  tur.bitir = () => bitir();
  const katman = katmanEkle(() => bitir(true)); // telefonun geri tuşu ekranı değil turu kapatır
  function tus(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bitir(); return; }
    if (e.key === 'ArrowRight' && !ileri.hidden) { e.preventDefault(); goster(tur.i + 1, 1); return; }
    if (e.key === 'ArrowLeft' && !geri.disabled) { e.preventDefault(); goster(tur.i - 1, -1); return; }
    if (e.key === 'Tab') { // odak balonda döner
      const l = [...balon.querySelectorAll('button')].filter((b) => !b.hidden && !b.disabled);
      if (!l.length) return;
      const n = l.indexOf(document.activeElement);
      e.preventDefault();
      l[(n + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
    }
  }
  function yeniden() {
    if (!son?.el?.isConnected) return;
    const y = yerlesim(son.el, balon.offsetHeight || 120);
    isik.style.width = `${y.isik.w}px`; isik.style.height = `${y.isik.h}px`; isik.style.transform = `translate(${y.isik.x}px, ${y.isik.y}px)`;
    balon.style.width = `${y.balon.w}px`; balon.style.transform = `translate(${y.balon.x}px, ${y.balon.y}px)`;
    if (T.T.durum === 'rehber') { T.kes(); T.yerlestir(y.top.x, y.top.y, y.top.s); }
  }
  document.addEventListener('keydown', tus, true);
  addEventListener('resize', yeniden);
  // Odak turun içinde kalır (ekran çizimi odağı içeriğe alsa da balona döner)
  const odakTut = (e) => { if (tur && !tur.bitti && !kok.contains(e.target)) balon.focus({ preventScroll: true }); };
  document.addEventListener('focusin', odakTut);
  ileri.addEventListener('click', () => goster(tur.i + 1, 1));
  geri.addEventListener('click', () => goster(tur.i - 1, -1));
  bitirD.addEventListener('click', () => bitir());
  // Kararan alan kaydırmaz (ışık hedeften kaymasın)
  kok.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  kok.addEventListener('touchmove', (e) => { if (!e.target.closest('.mbt-balon')) e.preventDefault(); }, { passive: false });
  let ilk = 0;
  if (typeof adim === 'number') ilk = Math.max(0, Math.min(adimlar.length - 1, adim));
  else if (adim) ilk = Math.max(0, adimlar.findIndex((a) => a.secici.includes(adim)));
  await goster(ilk, 1);
  return true;
}
export function turBitir() { return tur?.bitir?.(); }
