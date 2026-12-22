// Antrenman oturumu (program ve hazır antrenmanlar ortak): 3-2-1, antrenörle birlikte sayan tekrar sayacı, süreli
// harekette ve dinlenmede geri sayım, iki yanlı harekette yan değişimi (görüntü aynalanır), duraklatma.
// Ekran açık kalsın diye Wake Lock API (varsa) kullanılır.
import { sayfaAc, ikon, esc, titret } from './ui.js';
import { sahne, sahneBagla } from './hareketOynat.js';

export const miktar = (h) => (h.tur === 'sure' ? `${h.hedef} saniye${h.ciftTaraf ? ', her taraf' : ''}` : `${h.hedef} tekrar${h.ciftTaraf ? ', her taraf' : ''}`);
const halka = (ic, sinif = '') => `<div class="an-halka ${sinif}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="91"/><circle class="on" cx="100" cy="100" r="91" pathLength="1" data-halka/></svg><div class="an-sayi">${ic}</div></div>`;

// adimlar: [{ h, set, setler, ara, bolum }]; nasil(h): hareket sayfasını açar; bitti({ sonuc, dk, setler }): kapanış ekranı
// { html, bagla(kok, kapat) }. sonuc: { id: [yapılan, …] } (eski kayıtlarla aynı biçim: tek yanın tekrarı ya da saniyesi).
export function oturumAc({ baslik, adimlar, nasil, bitti }) {
  const sonuc = {};
  let i = 0, durum = 'hazir', yan = 0, sayi = 0, zaman = null, kilit = null, sahneNes = null, sonAdim = null, bitis = 0, kalan = 0;
  const baslangic = Date.now();
  const kilitAl = async () => { try { kilit = await navigator.wakeLock?.request('screen'); } catch { /* desteklenmiyor */ } };
  const gorunur = () => { if (document.visibilityState === 'visible') { if (durum !== 'bitti') kilitAl(); } else if (durum === 'say') duraklat(); else if (durum === 'geri3') vazgec(); };
  kilitAl();
  document.addEventListener('visibilitychange', gorunur);
  const { sayfa, kapat } = sayfaAc({ baslik, sinif: 'tam-boy antrenman-sayfa', icerik: '<div class="antrenman an" data-a></div>',
    onKapat: () => { clearInterval(zaman); sahneNes?.birak(); document.removeEventListener('visibilitychange', gorunur); kilit?.release?.().catch(() => {}); } });
  const kok = sayfa.querySelector('[data-a]'), h2 = sayfa.querySelector('.sayfa-bas h2');
  const baslikYaz = (ad = baslik, alt = '') => { if (h2) h2.innerHTML = `${esc(ad)}${alt ? `<small>${esc(alt)}</small>` : ''}`; };
  const q = (s) => kok.querySelector(s);
  const yanlar = (h) => (h.ciftTaraf ? 2 : 1);
  const yol = () => `<div class="an-yol" role="img" aria-label="${i + 1}. adım, toplam ${adimlar.length}">${adimlar.map((x, k) => `<i class="${k < i ? 'bitti' : k === i ? 'suan' : ''}${k && adimlar[k - 1].h.id !== x.h.id ? ' ara' : ''}"></i>`).join('')}</div>`;
  const oranYaz = (o) => q('[data-halka]')?.style.setProperty('--o', Math.max(0, Math.min(1, o)).toFixed(4));

  // Saniye sayacı: bitiş saatine göre (arka planda gecikse de doğru kalır); halka her adımda akıcı ilerler
  function geriSay(sn, toplam, bitince) {
    clearInterval(zaman);
    bitis = performance.now() + sn * 1000;
    let once = null;
    const adim = () => {
      const k = Math.max(0, (bitis - performance.now()) / 1000), t = Math.ceil(k - .02);
      oranYaz(durum === 'dinlen' ? k / toplam : 1 - k / toplam);
      if (t !== once) { once = t; const e = q('[data-sayac]'); if (e) e.textContent = t; if (t <= 3 && t > 0) titret(30); }
      if (k <= 0) { clearInterval(zaman); zaman = null; titret([80, 60, 80]); bitince(); }
    };
    adim();
    zaman = setInterval(adim, 100);
  }

  function hareketCiz() {
    const { h, set, setler, bolum } = adimlar[i];
    baslikYaz(h.ad, `${bolum || `Set ${set}/${setler}`}, ${miktar(h)}`);
    kok.innerHTML = `${yol()}${sahne(h.id, { ayna: yan === 1, yan: h.ciftTaraf ? (yan ? 'Şimdi öbür taraf' : 'Önce bir taraf') : '' })}<div class="an-eylem" data-eylem></div>
      <div class="an-alt"><button class="metin-dugme" data-nasil>Doğru yapılışı</button><button class="metin-dugme soluk-d" data-atla>Hareketi atla</button></div>`;
    sahneNes?.birak();
    sahneNes = sahneBagla(kok, { onTur: tekrarSay });
    eylemCiz();
  }
  function eylemCiz() {
    const { h } = adimlar[i], e = q('[data-eylem]'), sure = h.tur === 'sure';
    if (durum === 'hazir') { e.innerHTML = `<button class="dugme tam buyuk-dugme" data-basla>${ikon('oynat', 'k')} Başla</button>`; return; }
    const say = sure ? `<b data-sayac>${Math.ceil(kalan || h.hedef)}</b><span>saniye</span>` : `<b data-sayac>${sayi}</b><span>/ ${h.hedef}</span>`;
    e.innerHTML = `<div class="an-sayac"><button class="ikon-dugme dev" data-duraklat aria-label="${durum === 'dur' ? 'Sürdür' : 'Duraklat'}">${ikon(durum === 'dur' ? 'oynat' : 'duraklat', 'b')}</button>
      ${halka(say, durum === 'dur' ? 'dur' : '')}<button class="ikon-dugme dev" data-bitir aria-label="Seti bitir">${ikon('tamam', 'b')}</button></div>`;
    oranYaz(sure ? 1 - (kalan || h.hedef) / h.hedef : sayi / h.hedef);
  }
  // 3-2-1: görüntünün üstünde; bitince klip başa sarar, sayaç klibin turlarıyla ilerler
  function basla() {
    durum = 'geri3'; sayi = 0; kalan = 0;
    const s = q('[data-oynat]'); let n = 3;
    const el = document.createElement('div'); el.className = 'an-uc'; s.append(el);
    q('[data-eylem]').innerHTML = '<p class="an-yan">Hazırlan</p>';
    sahneNes.basaSar(true);
    const vur = () => { if (!n) { clearInterval(zaman); el.remove(); durum = 'say'; sahneNes.basaSar(); eylemCiz(); if (adimlar[i].h.tur === 'sure') { const h = adimlar[i].h; geriSay(h.hedef, h.hedef, yanBitti); } return; } el.innerHTML = `<b>${n}</b>`; titret(20); n--; };
    vur(); clearInterval(zaman); zaman = setInterval(vur, 1000);
  }
  // Hazırlan sayarken başka yere bakıldı: set kendi başına başlamasın
  function vazgec() { clearInterval(zaman); zaman = null; durum = 'hazir'; q('.an-uc')?.remove(); sahneNes.basaSar(); eylemCiz(); }
  function tekrarSay() {
    const { h } = adimlar[i];
    if (durum !== 'say' || h.tur === 'sure') return;
    sayi++;
    const e = q('[data-sayac]'); if (e) { e.textContent = sayi; e.animate?.([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    oranYaz(sayi / h.hedef); titret(15);
    if (sayi >= h.hedef) { titret([80, 60, 80]); yanBitti(); }
  }
  function duraklat() {
    if (durum === 'say') { durum = 'dur'; if (adimlar[i].h.tur === 'sure') { kalan = Math.max(.1, (bitis - performance.now()) / 1000); clearInterval(zaman); } sahneNes.dur(true); eylemCiz(); }
    else if (durum === 'dur') { durum = 'say'; sahneNes.dur(false); eylemCiz(); if (adimlar[i].h.tur === 'sure') geriSay(kalan, adimlar[i].h.hedef, yanBitti); }
  }
  const yapilan = () => { const { h } = adimlar[i]; return h.tur === 'sure' ? Math.round(h.hedef - (durum === 'dur' ? kalan : Math.max(0, (bitis - performance.now()) / 1000))) : sayi; };
  let ilkYan = 0;
  function yanBitti(deger = adimlar[i].h.hedef) {
    clearInterval(zaman); zaman = null;
    const { h } = adimlar[i];
    if (yan + 1 < yanlar(h)) { ilkYan = deger; yan++; devam(); return; }
    setBitti(yanlar(h) === 2 ? Math.min(ilkYan, deger) : deger);
  }
  function setBitti(deger) {
    const { h, ara } = adimlar[i];
    (sonuc[h.id] ??= []).push(deger);
    sonAdim = { id: h.id, k: sonuc[h.id].length - 1, h };
    yan = 0; sayi = 0; kalan = 0;
    if (i >= adimlar.length - 1) return bitir();
    i++; durum = 'dinlen'; dinlenCiz(ara);
  }
  function dinlenCiz(sn) {
    const n = adimlar[i];
    sahneNes?.birak(); sahneNes = null;
    baslikYaz(baslik);
    kok.innerHTML = `${yol()}<div class="an-dinlen"><p>Dinlen</p>${halka(`<b data-sayac>${sn}</b>`, 'buyuk')}
        ${sonAdim.h.tur === 'tekrar' ? `<div class="an-duzelt"><button class="ikon-dugme" data-duzelt="-1" aria-label="Bir eksik">${ikon('eksi', 'k')}</button><span><b data-son>${sonuc[sonAdim.id][sonAdim.k]}</b> tekrar yaptın</span><button class="ikon-dugme" data-duzelt="1" aria-label="Bir fazla">${ikon('arti', 'k')}</button></div>` : ''}</div>
      <div class="an-sirada">${sahne(n.h.id, { kucuk: true })}<div><span>Sıradaki</span><b>${esc(n.h.ad)}</b><span>${n.bolum || `Set ${n.set}/${n.setler}`}, ${miktar(n.h)}</span></div></div>
      <button class="dugme tam buyuk-dugme ikincil-d" data-gec>Dinlenmeyi geç</button>`;
    geriSay(sn, sn, devam);
  }
  // Ekran kapalıyken yeni set başlamaz; dönünce "Başla" bekler
  function devam() { clearInterval(zaman); zaman = null; durum = 'hazir'; hareketCiz(); if (!document.hidden) basla(); }
  function bitir() {
    durum = 'bitti'; clearInterval(zaman); sahneNes?.birak(); sahneNes = null; baslikYaz(baslik);
    const b = bitti({ sonuc, dk: Math.max(1, Math.round((Date.now() - baslangic) / 60000)), setler: Object.values(sonuc).reduce((x, l) => x + l.length, 0) });
    kok.innerHTML = b.html; b.bagla(kok, kapat);
  }
  kok.addEventListener('click', (e) => {
    const k = (s) => e.target.closest(s);
    if (k('[data-basla]')) return basla();
    if (k('[data-duraklat]')) return duraklat();
    if (k('[data-bitir]')) return yanBitti(yapilan());
    if (k('[data-gec]')) return devam();
    if (k('[data-nasil]')) { if (durum === 'say') duraklat(); else if (durum === 'geri3') vazgec(); return nasil(adimlar[i].h); }
    const d = k('[data-duzelt]');
    if (d) { const l = sonuc[sonAdim.id]; l[sonAdim.k] = Math.max(0, l[sonAdim.k] + +d.dataset.duzelt); q('[data-son]').textContent = l[sonAdim.k]; return titret(8); }
    if (k('[data-atla]')) {
      clearInterval(zaman); zaman = null; const id = adimlar[i].h.id; yan = 0;
      // Programda aynı hareketin kalan setleri de atlanır; turlu antrenmanda yalnız bu adım
      do i++; while (i < adimlar.length && adimlar[i].h.id === id);
      if (i >= adimlar.length) return bitir();
      durum = 'hazir'; hareketCiz();
    }
  });
  hareketCiz();
  return { sayfa, kapat };
}
