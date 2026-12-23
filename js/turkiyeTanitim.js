// Türkiye turunu ilk kez açana amacını anlatan dört ekran. Yazılar YAZI'da. Sonuncusu neyin beklediğini söylemez: ne yazıda ne ekran okuyucuda.
import { store } from './store.js';
import { kat } from './katman.js';
import { IL, HARITA } from './turkiyeIller.js';
import { haritaSvg } from './turkiyeHarita.js';
import { rastgele, sahneAdresi } from './turkiyeCizim.js';
import { sayfaSvg, damgaSayfasi, SAYFALAR } from './turkiyePasaport.js';
import { gezginCinsi } from './turkiyeGezgin.js';

export const YAZI = [
  ["Türkiye'yi adım adım keşfet", 'Her gün attığın adımlar seni yeni bir şehre götürür.'],
  ['Rotayı sen çiz', 'Nereden başlayacağın da nereye gideceğin de sana kalmış.'],
  ['Her şehirden bir iz', 'Damgaların birikir, yolculuğun pasaportunda yaşar.'],
  ['Yolun sonunda seni bekleyen bir şey var', 'Ne olduğunu yalnız 81 ili yürüyenler biliyor.'],
];
const kisi = (c, poz, x, alt, h, ek = '') => `<image href="img/tanitim/${c}-${poz}.webp" x="${x - h * 0.2874}" y="${alt - h * 0.955}" width="${h * 0.5747}" height="${h}" ${ek}/>`;
const golge = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.3}" fill="#0B1020" opacity=".28"/>`;
const pin = (p, x, y, r, dip) => `<ellipse cx="${x + 3}" cy="${dip + 1}" rx="12" ry="3.600" fill="#0B1020" opacity=".25"/><path d="M${x} ${y + r}V${dip}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><clipPath id="tn${p}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y + 3}" r="${r + 5}" fill="#0B1020" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r + 4}" fill="#fff"/><image href="${sahneAdresi(IL[p], 'kutu')}" x="${x - r * 1.35}" y="${y - r}" width="${r * 2.7}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#tn${p})"/>`;
const zemin = (x, y, en, ek = '') => `<div class="tn-zemin${ek}">${haritaSvg({ pencere: [x - en / 2, y - en * 0.5, en, en], en: 620, adlar: '', sus: false, kal: 9, etiket: '' })}</div>`;
const ust = (ic) => `<svg class="tn-ust" viewBox="0 0 412 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ic}</svg>`;

const kart = (p, x, y, aci) => `<g transform="translate(${x} ${y}) rotate(${aci})"><rect x="-71" y="-85" width="142" height="180" rx="16" fill="#0B1020" opacity=".2"/><rect x="-71" y="-91" width="142" height="180" rx="16" fill="#fff"/><clipPath id="tk${p}"><rect x="-63" y="-83" width="126" height="126" rx="10"/></clipPath><image href="${sahneAdresi(IL[p], 'kutu')}" x="-85" y="-83" width="170" height="126" preserveAspectRatio="xMidYMid slice" clip-path="url(#tk${p})"/><text y="71" text-anchor="middle" style="font:600 16px Unbounded,sans-serif" fill="#14211C">${IL[p].ad}</text></g>`;

// 81 ilin resmi tek haritada; dar bölgelerde birbirini iterek yer açar. Üstte ve altta yedi ilin büyük resmi, ince çizgiyle yerine bağlı
const UNLU = [[61, 332, 84, 35], [34, 74, 92, 41], [50, 204, 70, 47], [35, 52, 446, 35], [20, 148, 478, 33], [63, 262, 474, 37], [49, 356, 436, 35]];
function butun() {
  const E = 404, u = (HARITA.w + 20) / E, X = (x) => 4 + (x + 10) / u, Y = (y) => 262 - (HARITA.h / 2 - y) / u, l = Object.values(IL).map((i) => ({ p: i.plaka, x: X(i.ax), y: Y(i.ay), x0: X(i.ax), y0: Y(i.ay), r: Math.min(9.4, Math.max(7, i.en / u * 0.36)) }));
  for (let k = 0; k < 160; k++) { for (const a of l) { for (const b of l) { if (a === b) continue; const dx = a.x - b.x, dy = a.y - b.y, m = Math.hypot(dx, dy) || 0.1, e = a.r + b.r + 1.6 - m; if (e > 0) { a.x += (dx / m) * e * 0.25; a.y += (dy / m) * e * 0.25; } } a.x += (a.x0 - a.x) * 0.04; a.y += (a.y0 - a.y) * 0.04; } }
  const yer = Object.fromEntries(l.map((q) => [q.p, q])), resim = (p, x, y, r, k, id) => `<clipPath id="${id}${p}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/></clipPath><circle cx="${x.toFixed(1)}" cy="${(y + k).toFixed(1)}" r="${(r + k).toFixed(1)}" fill="#0B1020" opacity=".25"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + k).toFixed(1)}" fill="#fff"/><image href="${sahneAdresi(IL[p], 'yuvarlak')}" x="${(x - r).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}${p})"/>`;
  return ust(`<defs><radialGradient id="tn-isik"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse class="tn-hale" cx="206" cy="262" rx="300" ry="220" fill="url(#tn-isik)"/>
    <svg x="4" y="${(262 - 120).toFixed(1)}" width="${E}" height="240" overflow="visible">${haritaSvg({ pencere: [-10, HARITA.h / 2 - 120 * u, E * u, 240 * u], en: E, adlar: '', sus: false, kal: 7 })}</svg>
    ${UNLU.map(([p, x, y, r]) => { const q = yer[p]; return `<path class="tn-ip" d="M${x} ${y + (y < 262 ? r + 4 : -r - 4)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}"/>`; }).join('')}
    ${l.sort((a, b) => a.y - b.y).map((q) => resim(q.p, q.x, q.y, q.r, 1.3, 'ta')).join('')}
    ${UNLU.map(([p, x, y, r]) => `${resim(p, x, y, r, 3.4, 'tb')}<text class="tn-ad" x="${x}" y="${y + r + 19}">${IL[p].ad}</text>`).join('')}`);
}

function gece(c) {
  const r = rastgele(81); let y = ''; for (let i = 0; i < 74; i++) { const a = r() * 412, b = r() * 300, s = 0.5 + r() * 1.1; y += `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${s.toFixed(2)}" fill="#fff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`; }
  return `<defs><linearGradient id="tg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070A20"/><stop offset=".45" stop-color="#161B49"/><stop offset=".66" stop-color="#34316F"/></linearGradient><radialGradient id="tg2"><stop offset="0" stop-color="#FFE9B8" stop-opacity=".95"/><stop offset=".16" stop-color="#FFCF7D" stop-opacity=".62"/><stop offset=".5" stop-color="#F59E54" stop-opacity=".2"/><stop offset="1" stop-color="#F59E54" stop-opacity="0"/></radialGradient>
    <linearGradient id="tg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD48A" stop-opacity=".95"/><stop offset=".35" stop-color="#C98BA0" stop-opacity=".5"/><stop offset="1" stop-color="#5A5FA8" stop-opacity=".34"/></linearGradient><linearGradient id="tg4" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A2358"/><stop offset=".5" stop-color="#4B3A7C"/><stop offset="1" stop-color="#241E4E"/></linearGradient>
    <linearGradient id="tt1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C2F6B"/><stop offset="1" stop-color="#1B2050"/></linearGradient><linearGradient id="tt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D2257"/><stop offset="1" stop-color="#121640"/></linearGradient><linearGradient id="tt3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141945"/><stop offset="1" stop-color="#0B0F2B"/></linearGradient></defs>
    <rect x="-300" y="-400" width="1012" height="401" fill="#070A20"/><rect x="-300" width="1012" height="560" fill="url(#tg1)"/>${y}
    <path d="M-300 316L0 300C40 280 70 292 104 270S170 262 206 282 300 300 340 268 396 276 412 262L712 300V560H-300Z" fill="#2A2C66"/>
    <circle cx="246" cy="214" r="160" fill="url(#tg2)"/>
    <path d="M-300 372L0 336C50 318 92 330 140 306 178 286 206 250 246 248 288 250 310 292 352 306 380 316 398 312 412 308L712 350V560H-300Z" fill="url(#tt1)"/><path d="M140 306C178 286 206 250 246 248 288 250 310 292 352 306" fill="none" stroke="#FFD79A" stroke-opacity=".5" stroke-width="1.500"/>
    <ellipse cx="246" cy="252" rx="42" ry="6" fill="#0B0F2B" opacity=".5"/><image href="img/tanitim/ortu.webp" x="211" y="185" width="70" height="70"/>
    <path d="M241 252C262 270 300 276 286 298 268 326 168 322 150 356 132 392 236 404 238 446 240 494 176 520 168 560H300C312 520 330 492 318 446 304 398 208 392 214 362 220 336 306 330 312 298 314 276 272 268 252 251Z" fill="url(#tg3)"/>
    <path d="M-300 420L0 396C44 372 92 380 128 402 92 430 60 436 40 476 24 508 20 536 20 560H-300Z" fill="url(#tt2)"/><path d="M712 400L412 372C372 366 346 384 322 408 348 436 366 452 374 492 380 520 380 540 380 560H712Z" fill="url(#tt2)"/>
    <path d="M-300 500L0 486C40 470 84 486 118 512 134 526 140 544 142 560H-300Z" fill="url(#tt3)"/><path d="M712 490L412 470C380 470 352 492 338 520 332 534 330 548 330 560H712Z" fill="url(#tt3)"/>
    ${golge(206, 536, 44)}${kisi(c, 'dur', 206, 541, 230, 'style="filter:brightness(.5) saturate(.8) contrast(1.05)"')}`;
}
const SAHNE = [
  () => butun(),
  (c) => zemin(1500, 760, 900, ' yuksek') + ust(`<path d="M196 470C180 410 112 390 92 316" fill="none" stroke="#14211C" stroke-opacity=".62" stroke-width="7" stroke-dasharray=".1 17" stroke-linecap="round"/><path d="M216 470C236 410 300 390 320 316" fill="none" stroke="#14211C" stroke-opacity=".62" stroke-width="7" stroke-dasharray=".1 17" stroke-linecap="round"/>
    ${kart(50, 103, 186, -6)}${kart(61, 309, 186, 6)}<image href="img/tanitim/ayrim.webp" x="163" y="226" width="86" height="136"/>${golge(206, 520, 48)}${kisi(c, 'dur', 206, 528, 268)}`),
  (c) => { const sayfa = (k, gun) => { const n = damgaSayfasi(k); return sayfaSvg(n, { damgalar: Object.fromEntries(SAYFALAR[n].d.map((x, i) => [x, `2026-12-${String(gun + i * 3).padStart(2, '0')}`])) }); };
    return zemin(900, 420, 1500) + `<div class="tn-pas"><div class="arka">${sayfa('kizkulesi', 14)}</div><div class="on">${sayfa('ayasofya', 1)}</div></div>` + ust(`${golge(222, 520, 46)}${kisi(c, 'selam', 216, 528, 250)}${golge(314, 521, 26)}<image href="img/tanitim/istanbul.webp" x="252" y="360" width="140" height="166"/>`); },
  (c) => ust(gece(c)),
];
/** sayfa: açılacak ekran; bagla(): adım sayımı kapalıysa ilk ekrandaki düğme, var olan bağlama ekranına götürür; tekrar: "nasıl çalışır"dan açıldı; bitince(): son düğme */
export function tanitimAc({ sayfa = 0, tekrar = false, bagla = null, bitince = () => {}, gecildi = () => {} } = {}) {
  const c = gezginCinsi(store.get()); let n = -1;
  const k = kat({ ad: 'Türkiye turu', sinif: 'tn', sag: '<button type="button" class="tn-gec" data-gec>Geç</button>', ic: `<div class="tn-resim"></div><div class="tn-alt"><div class="tn-yazi" aria-live="polite"><h1 class="karsilama"></h1><p></p></div>${bagla ? '<button type="button" class="tn-bagla" data-bagla>Adım sayımını aç</button>' : ''}<div class="tn-nokta" aria-hidden="true">${YAZI.map(() => '<i></i>').join('')}</div><button type="button" class="tt-dugme" data-ileri></button></div>` });
  const $ = (s) => k.el.querySelector(s);
  function git(i) { n = i; k.el.dataset.n = i; $('.tn-resim').innerHTML = SAHNE[i](c); $('h1').textContent = YAZI[i][0]; $('.tn-yazi p').textContent = YAZI[i][1]; [...k.el.querySelectorAll('.tn-nokta i')].forEach((x, j) => x.classList.toggle('sec', j === i)); $('[data-gec]').hidden = i === 3; if (bagla) $('[data-bagla]').hidden = i !== 0; $('[data-ileri]').textContent = i < 3 ? 'Devam' : tekrar ? 'Tamam' : 'Başlangıcımı seç'; }
  $('[data-ileri]').addEventListener('click', () => { if (n < 3) git(n + 1); else { k.kapat(); bitince(); } }); $('[data-gec]').addEventListener('click', () => { gecildi(); k.kapat(); bitince(); });
  $('[data-bagla]')?.addEventListener('click', bagla); git(sayfa); return k;
}
