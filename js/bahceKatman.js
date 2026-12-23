// Bahçe sahnesi katman katman: durağan zemin tek resim, her bitki ve konuk kendi katmanında. Salınma yalnız transform ile olur, sahne
// yeniden boyanmaz; büyüyen bitki yalnız kendi katmanında yeniden çizilir. Yerler sahnenin yüzdesidir: ekran boyu değişince çizim değişmez.
import { bitkiCiz, bitkiSvg, kesit } from './bahceTur.js';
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
/* ---------- Raf resimleri: bahçe dururken boş anlarda birer birer tuvale dökülür; Bitkilerim açılırken yalnız hazır görüntüler konur ---------- */
const tuvaller = new Map(), kuyruk = []; let calisiyor = false, sakin = 0, acik = 0;
const sure = (ms) => new Promise((ok) => setTimeout(ok, ms)), bosta = () => new Promise((ok) => (globalThis.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 600 }) : setTimeout(ok, 30)));
/** Ekranda hareket var: kuyruk bu kadar ms durur */
export const mesgul = (ms) => { sakin = Math.max(sakin, performance.now() + ms); };
/** Bahçe açıkken çalışır; kapanınca kalan resimler bir sonraki açılışı bekler */
export const rafCalis = (a) => { acik += a ? 1 : -1; yuru(); };
async function yuru() {
  if (calisiyor || !acik) return; calisiyor = true;
  while (kuyruk.length && acik) {
    const kalan = sakin - performance.now(); if (kalan > 0) { await sure(kalan); continue; }
    await bosta(); const { c, k, x, y, w, h } = kuyruk.shift(), a = k.split('|'), i = new Image(); let t0 = performance.now(), g = 0;
    i.src = resimAdresi(k, () => URET[a[0]](...a.slice(1))); g = performance.now() - t0; await i.decode().catch(() => {}); await bosta();
    t0 = performance.now(); if (i.naturalWidth) c.getContext('2d').drawImage(i, x * c.width, y * c.height, w * c.width, h * c.height);
    await sure(Math.min(90, Math.max(12, (g + performance.now() - t0) * 2)));
  }
  calisiyor = false;
}
function tuval(ad, en, boy, parcalar) {
  let c = tuvaller.get(ad); if (c) return c;
  const o = Math.min(devicePixelRatio || 1, 3); c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.width = Math.round(en * o); c.height = Math.round(boy * o);
  tuvaller.set(ad, c); kuyruk.push(...parcalar.map((q) => ({ c, ...q }))); yuru(); return c;
}
const TAM = { x: 0, y: 0, w: 1, h: 1 };
export const bitkiTuvali = (tur) => { const [, , w, h] = kesit(tur, 8).split(' ').map(Number); return tuval(`bitki|${tur}`, (104 * w) / h, 104, [{ k: `bitki|${tur}|8`, ...TAM }]); };
export const konukTuvali = (id) => { const [, , w, h] = KONUK_KESIT[id]; return tuval(`konuk|${id}`, (62 * w) / h, 62, [{ k: `konuk|${id}|gunduz`, ...TAM }]); };
/** Biten bahçe: sahnenin 176 × 218 kutuda görünen parçası */
export function bahceTuvali(ad, turler, isik) {
  const E = 176, B = 218, o = 197 / EN, x0 = (197 - E) / 2 / o, y0 = BOY - (B + 21) / o, p = (k, x, y, w, h) => ({ k, x: ((x - x0) * o) / E, y: ((y - y0) * o) / B, w: (w * o) / E, h: (h * o) / B });
  return tuval(`bahce|${ad}|${isik}`, E, B, [p(`zemin|${isik}`, 0, 0, EN, BOY), ...sirali(turler.map((tur, i) => ({ tur, i }))).map(({ tur, i }) => { const [x, y, s] = YERLER[i], [a, b, w, h] = CEVRE; return p(`yerde|${tur}|8|${isik}`, x + a * s, y + b * s, w * s, h * s); }),
    ...isiktakiler(['kelebek', 'kus', 'kedi'], isik).map((q) => { const [x, y, s] = KONUK_YERI[q], [a, b, w, h] = KONUK_KESIT[q]; return p(`konuk|${q}|${isik}`, x + a * s, y + b * s, w * s, h * s); })]);
}
const sirali = (l) => [...l].sort((a, b) => YERLER[a.i][1] - YERLER[b.i][1]);
const konukYeri = (q) => { const [x, y, s] = KONUK_YERI[q], [a, b, w, h] = KONUK_KESIT[q]; return yer(x + a * s, y + b * s, w * s, h * s); };

/* ---------- Canlı sahne ---------- */
const svgKabuk = (sinif, kesit) => `<svg class="${sinif}" viewBox="${kesit}" aria-hidden="true" focusable="false"></svg>`;
export function canliBahce(kutu, isik) {
  kutu.innerHTML = `<div class="bh-tuval"><svg class="bh-zemin" viewBox="0 0 ${EN} ${BOY}" aria-hidden="true" focusable="false">${zemin(isik, { bulutlu: false, yatak: true })}</svg>${BULUTLAR.map(([x, y, s], i) => `<span class="bh-bulut" style="${yer(x - 38 * s, y - 36 * s, 78 * s, 44 * s)};--g:${-i * 7}s">${bulutSvg(isik)}</span>`).join('')}<div class="bh-bitkiler-k"></div><div class="bh-konuklar-k"></div>${isik === 'gece' ? ATESLER.map(([x, y], i) => `<i class="bh-ates" style="left:${yz(x, EN)};top:${yz(y, BOY)};--g:${-i * 0.7}s"></i>`).join('') : ''}</div>`;
  const tuval = kutu.firstElementChild, bk = tuval.querySelector('.bh-bitkiler-k'), kk = tuval.querySelector('.bh-konuklar-k'), el = new Map(), hal = new Map(), suren = new Map(), sonra = new Map(); // sonra: henüz belirmeyen bitkinin yeni bakımı
  let konukAn = '', kurulus = 0;
  const sigdir = () => { const r = kutu.getBoundingClientRect(); if (!r.width) return; const dar = r.height > r.width * (BOY / EN), o = dar ? r.width / EN : Math.max(r.width / EN, r.height / BOY); tuval.style.width = `${EN * o}px`; tuval.style.height = `${BOY * o}px`; };
  const ciz = (i, b) => { const h = hal.get(i); h.b = b; el.get(i).firstElementChild.innerHTML = bitkiCiz(h.tur, b, isik, 'on'); };
  const yerAc = (b) => {
    const d = document.createElement('div'); d.className = 'bh-yer'; d.dataset.bitki = b.i; d.style.cssText = `${bitkiYeri(b.i)};--g:${(b.i % 5) * -0.9}s;--s:${(YERLER.length - b.i) * 0.035}s`;
    d.innerHTML = `${svgKabuk('bh-bitki', CEVRE.join(' '))}<span class="bh-dokun"></span>`; return d;
  };
  /** Bitkiler karelere bölünerek kurulur, sahneye tek karede konur, arkadan öne belirir; açılış hareketi beklemez */
  function kur(bitkiler, bitti) {
    for (const x of suren.values()) x(); el.clear(); hal.clear(); bk.textContent = '';
    sonra.clear(); const no = ++kurulus; let m = '', v = 0, d; const top = document.createDocumentFragment(); mesgul(1400);
    sirayla(sirali(bitkiler).flatMap((b) => [() => { v = sonra.get(b.i) ?? b.bakim; m = bitkiCiz(b.tur, v, isik, 'on'); }, () => { d = yerAc(b); d.firstElementChild.innerHTML = m; }, () => { top.append(d); el.set(b.i, d); hal.set(b.i, { tur: b.tur, b: v }); }]), () => kutu.isConnected && no === kurulus, () => { bk.append(top); for (const [i, y] of sonra) koy(i, y); bitti?.(); });
  }
  /** Bitki yerinde büyür: ara değerler çizilir. Yavaş telefonda kare azaltılır, çok yavaşsa son hâline geçilir. */
  function buyut(i, b, ms = 1500) {
    const h = hal.get(i); if (!h) sonra.set(i, b); if (!h || h.b === b) return Promise.resolve();
    suren.get(i)?.(); if (azHareket()) { ciz(i, b); return Promise.resolve(); } mesgul(ms + 400);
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
    const b0 = b, sure = ms ?? Math.min(3400, 700 + Math.abs(hedef - b0) * 420); mesgul(sure + 300); let t0 = 0, son = 0, pay = 0;
    const kare = (t) => { if (n !== no || !svg.isConnected) return; t0 ||= t; const u = Math.min(1, (t - t0) / sure); if (u === 1 || t - son >= pay) { const a = performance.now(); ciz(b0 + (hedef - b0) * (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2)); pay = Math.max(24, (performance.now() - a) * 4); son = t; } if (u < 1) requestAnimationFrame(kare); };
    requestAnimationFrame(kare);
  } };
}
