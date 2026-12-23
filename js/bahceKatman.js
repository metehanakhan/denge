// Bahçe sahnesi katman katman: durağan zemin tek resim, her bitki ve konuk kendi katmanında. Salınma yalnız transform ile olur, sahne
// yeniden boyanmaz; büyüyen bitki yalnız kendi katmanında yeniden çizilir. Yerler sahnenin yüzdesidir: ekran boyu değişince çizim değişmez.
import { bitkiCiz, bitkiSvg } from './bahceTur.js';
import { zemin, bulutSvg, konukSvg, YERLER, KONUK_YERI, KONUK_KESIT, BULUTLAR, ATESLER, isiktakiler, gokRengi } from './bahceCizim.js';
import { azHareket } from './ui.js';

const EN = 380, BOY = 600, yz = (v, t) => `${Math.round((v / t) * 1e4) / 100}%`;
const yer = (x, y, w, h) => `left:${yz(x, EN)};top:${yz(y, BOY)};width:${yz(w, EN)};height:${yz(h, BOY)}`;
const CEVRE = [-66, -152, 132, 168]; // bir bitkinin çizildiği alan
const bitkiYeri = (i) => { const [x, y, s] = YERLER[i]; return yer(x + CEVRE[0] * s, y + CEVRE[1] * s, CEVRE[2] * s, CEVRE[3] * s); };

/* ---------- Resim olarak çizimler: bir kez üretilir, her yerde aynı adres kullanılır ---------- */
const adresler = new Map();
/** Tek başına resim olabilen SVG: ad alanı (yoksa tarayıcı çizmez) ve boy eklenir */
export const resimSvg = (svg) => svg.replace('<svg ', (m) => { if (!/^<svg[^>]* xmlns=/.test(svg)) m += 'xmlns="http://www.w3.org/2000/svg" '; const [, , w, h] = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number); return `${m}width="${Math.round(w * 3)}" height="${Math.round(h * 3)}" `; });
export function resimAdresi(anahtar, uret) { let u = adresler.get(anahtar); if (!u) adresler.set(anahtar, (u = URL.createObjectURL(new Blob([resimSvg(uret())], { type: 'image/svg+xml' })))); return u; }
const URET = {
  bitki: (tur, b, isik = 'gunduz', yatak = '') => bitkiSvg(tur, +b, { isik, yatak: !!yatak }),
  yerde: (tur, b, isik) => bitkiSvg(tur, +b, { isik, yatak: 'on', cevre: CEVRE.join(' ') }),
  zemin: (isik) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${EN} ${BOY}">${zemin(isik, { yatak: true })}</svg>`,
  konuk: (id, isik) => konukSvg(id, isik),
};
/** Boş img: resmi `resimleriDoldur` sırayla koyar, açılış beklemez */
export const resim = (...a) => `<img alt="" decoding="async" data-bh-r="${a.join('|')}"${adresler.has(a.join('|')) ? ` src="${adresler.get(a.join('|'))}"` : ''}>`;
export const hazirResim = (...a) => { const k = a.join('|'); return `<img alt="" decoding="async" src="${resimAdresi(k, () => URET[a[0]](...a.slice(1)))}">`; };
/** Küçük işleri karelere böler: karede en çok 6 ms; önceki kare uzadıysa bir kare nefes alır, işler üst üste binmez */
function sirayla(isler, surer, bitti) {
  let son = 0, ara = false;
  const kare = (t) => {
    if (!surer()) return; const uzadi = son && t - son > 22 && !ara; son = t; ara = uzadi;
    if (!uzadi) { const t0 = performance.now(); while (isler.length) { isler.shift()(); if (performance.now() - t0 > 6) break; } }
    if (isler.length) requestAnimationFrame(kare); else bitti?.();
  };
  requestAnimationFrame(kare);
}
/** Sırası gelen resim üretilir: kaydırma ve açılış hareketi takılmaz */
export function resimleriDoldur(kok, bekle = 0) {
  const l = [...kok.querySelectorAll('img[data-bh-r]:not([src])')].map((e) => () => { const a = e.dataset.bhR.split('|'); e.src = resimAdresi(e.dataset.bhR, () => URET[a[0]](...a.slice(1))); });
  if (l.length) setTimeout(() => sirayla(l, () => kok.isConnected), bekle);
}
/** Durağan küçük bahçe (hikâye, biten bahçeler): zemin ve bitkiler ortak resimlerden */
export const kucukBahce = ({ bitkiler, konuklar = [], isik = 'gunduz' }) => `<div class="bh-tuval" style="background:${gokRengi(isik)}">${resim('zemin', isik)}${sirali(bitkiler).map((b) => `<span class="bh-yer" style="${bitkiYeri(b.i)};--b:${b.i * 0.09}s">${resim('yerde', b.tur, b.bakim ?? 8, isik)}</span>`).join('')}${isiktakiler(konuklar, isik).map((q) => `<span class="bh-konuk-y" style="${konukYeri(q)}">${resim('konuk', q, isik)}</span>`).join('')}</div>`;
const sirali = (l) => [...l].sort((a, b) => YERLER[a.i][1] - YERLER[b.i][1]);
const konukYeri = (q) => { const [x, y, s] = KONUK_YERI[q], [a, b, w, h] = KONUK_KESIT[q]; return yer(x + a * s, y + b * s, w * s, h * s); };

/* ---------- Canlı sahne ---------- */
const svgKabuk = (sinif, kesit) => `<svg class="${sinif}" viewBox="${kesit}" aria-hidden="true" focusable="false"></svg>`;
export function canliBahce(kutu, isik) {
  kutu.innerHTML = `<div class="bh-tuval"><svg class="bh-zemin" viewBox="0 0 ${EN} ${BOY}" aria-hidden="true" focusable="false">${zemin(isik, { bulutlu: false, yatak: true })}</svg>${BULUTLAR.map(([x, y, s], i) => `<span class="bh-bulut" style="${yer(x - 38 * s, y - 36 * s, 78 * s, 44 * s)};--g:${-i * 7}s">${bulutSvg(isik)}</span>`).join('')}<div class="bh-bitkiler-k"></div><div class="bh-konuklar-k"></div>${isik === 'gece' ? ATESLER.map(([x, y], i) => `<i class="bh-ates" style="left:${yz(x, EN)};top:${yz(y, BOY)};--g:${-i * 0.7}s"></i>`).join('') : ''}</div>`;
  const tuval = kutu.firstElementChild, bk = tuval.querySelector('.bh-bitkiler-k'), kk = tuval.querySelector('.bh-konuklar-k'), el = new Map(), hal = new Map(), suren = new Map(), sonra = new Map(); // sonra: henüz belirmeyen bitkinin yeni bakımı
  let konukAn = '', kurulus = 0;
  const sigdir = () => { const r = kutu.getBoundingClientRect(); if (!r.width) return; const dar = r.height > r.width * (BOY / EN), o = dar ? r.width / EN : Math.max(r.width / EN, r.height / BOY); tuval.style.width = `${EN * o}px`; tuval.style.height = `${BOY * o}px`; };
  const koyma = (i, b, m) => { hal.get(i).b = b; el.get(i).firstElementChild.innerHTML = m; }, ciz = (i, b) => koyma(i, b, bitkiCiz(hal.get(i).tur, b, isik, 'on'));
  const yerAc = (b) => {
    const d = document.createElement('div'); d.className = 'bh-yer'; d.dataset.bitki = b.i; d.style.cssText = `${bitkiYeri(b.i)};--g:${(b.i % 5) * -0.9}s`;
    d.innerHTML = `${svgKabuk('bh-bitki', CEVRE.join(' '))}<span class="bh-dokun"></span>`; bk.append(d); el.set(b.i, d); hal.set(b.i, { tur: b.tur, b: -1 });
  };
  /** Bitkiler arkadan öne, karede bir bölümü; açılış hareketi beklemez */
  function kur(bitkiler, bitti) {
    for (const x of suren.values()) x(); el.clear(); hal.clear(); bk.textContent = '';
    sonra.clear(); const no = ++kurulus; let m = '', v = 0;
    sirayla(sirali(bitkiler).flatMap((b) => [() => { v = sonra.get(b.i) ?? b.bakim; m = bitkiCiz(b.tur, v, isik, 'on'); }, () => { yerAc(b); const y = sonra.get(b.i) ?? v; if (y === v) koyma(b.i, v, m); else ciz(b.i, y); }]), () => kutu.isConnected && no === kurulus, bitti);
  }
  /** Bitki yerinde büyür: ara değerler çizilir. Yavaş telefonda kare azaltılır, çok yavaşsa son hâline geçilir. */
  function buyut(i, b, ms = 1500) {
    const h = hal.get(i); if (!h) sonra.set(i, b); if (!h || h.b === b) return Promise.resolve();
    suren.get(i)?.(); if (azHareket()) { ciz(i, b); return Promise.resolve(); }
    return new Promise((ok) => {
      const b0 = h.b; let t0 = 0, son = 0, pay = 0, dur = false; suren.set(i, () => { dur = true; ok(); });
      const kare = (t) => {
        if (dur || !kutu.isConnected) return ok(); t0 ||= t; const u = Math.min(1, (t - t0) / ms);
        if (u === 1 || t - son >= pay) { const a = performance.now(); ciz(i, b0 + (b - b0) * (u * u * (3 - 2 * u))); const g = performance.now() - a; pay = Math.max(24, g * 4); son = t; }
        if (u < 1) requestAnimationFrame(kare); else { suren.delete(i); ok(); }
      };
      requestAnimationFrame(kare);
    });
  }
  function konukla(konuklar) { const l = isiktakiler(konuklar, isik), an = l.join(); if (an === konukAn) return; konukAn = an; kk.innerHTML = l.map((q) => `<span class="bh-konuk-y bh-k-${q}" style="${konukYeri(q)}">${konukSvg(q, isik)}</span>`).join(''); }
  sigdir();
  const koy = (i, b) => { suren.get(i)?.(); suren.delete(i); if (!hal.has(i)) sonra.set(i, b); else if (hal.get(i).b !== b) ciz(i, b); };
  return { kur, koy, buyut, konukla, sigdir, bitki: (i) => el.get(i), bakim: (i) => hal.get(i)?.b };
}
/** Tek bitkinin büyük resmi: evreler arasında yerinde büyür ya da geri gider */
export function buyukBitki(svg, tur, isik, her) {
  let b = -1, no = 0;
  const ciz = (v) => { b = v; svg.innerHTML = bitkiCiz(tur, v, isik, true); her?.(v); };
  return { get b() { return b; }, ciz, git(hedef, ms) {
    const n = ++no; if (azHareket() || b < 0) { ciz(hedef); return; }
    const b0 = b, sure = ms ?? Math.min(3400, 700 + Math.abs(hedef - b0) * 420); let t0 = 0, son = 0, pay = 0;
    const kare = (t) => { if (n !== no || !svg.isConnected) return; t0 ||= t; const u = Math.min(1, (t - t0) / sure); if (u === 1 || t - son >= pay) { const a = performance.now(); ciz(b0 + (hedef - b0) * (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2)); pay = Math.max(24, (performance.now() - a) * 4); son = t; } if (u < 1) requestAnimationFrame(kare); };
    requestAnimationFrame(kare);
  } };
}
