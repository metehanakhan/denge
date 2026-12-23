// Gezi yerlerinin pasaport damgaları: il damgalarından ayrı çerçeveler (taç kapı, sekiz köşeli yıldız, dilimli yuvarlak, pul)
import { BOS_RENK } from './turkiyeCizim.js';
const n1 = (x) => Math.round(x * 10) / 10;
let sira = 0;
const cevre = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i / n) * Math.PI * 2 - Math.PI / 2));
const yonca = (r, n, k) => `M${cevre(n, (i, a) => `${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`).map((p, i, l) => (i ? '' : `${p}`) + `A${k} ${k} 0 0 1 ${l[(i + 1) % n]}`).join('')}Z`;
const yildiz = (r) => `M${cevre(16, (i, a) => `${n1(Math.cos(a) * (i % 2 ? r * 0.82 : r))} ${n1(Math.sin(a) * (i % 2 ? r * 0.82 : r))}`).join('L')}Z`;
const cift = (d1, d2) => `<path d="${d1}" stroke-width="3" stroke-linejoin="round"/><path d="${d2}" stroke-width="1.1" stroke-linejoin="round"/>`;
// çerçeve, simgenin y'si ve ölçeği, adın y'si, ada kalan en, yazı yay üstünde mi (yarıçap)
const BICIM = {
  c: ['<circle r="53" stroke-width="3"/><circle r="36" stroke-width="1.1"/>', 12, 0.76, 0, 0, 40.5],
  yonca: [cift(yonca(53, 16, 11), 'M0-38A38 38 0 1 1-.01-38Z'), 13, 0.88, 0, 0, 41.8],
  yildiz: [cift(yildiz(60), yildiz(54)), 4, 0.92, 24, 82],
  kemer: [cift('M-47 48V-14Q-47-38-24-48Q-9-54 0-62Q9-54 24-48Q47-38 47-14V48Z', 'M-42 43V-13Q-42-34-21-43.500Q-7-49 0-55.500Q7-49 21-43.500Q42-34 42-13V43Z'), 6, 0.98, 25, 79],
  pul: ['<rect x="-59" y="-47" width="118" height="94" stroke-width="4.200" stroke-dasharray=".1 7.050" stroke-linecap="round"/><rect x="-52" y="-40" width="104" height="80" stroke-width="1.300"/>', 5, 0.96, 24, 97],
  h: ['<path d="M0-58L50-29V29L0 58L-50 29V-29Z" stroke-width="3" stroke-linejoin="round"/><path d="M0-52L45-26V26L0 52L-45 26V-26Z" stroke-width="1.1"/>', 6, 0.98, 25, 83],
  r: ['<rect x="-60" y="-44" width="120" height="90" rx="9" stroke-width="3"/><rect x="-55" y="-39" width="110" height="80" rx="5" stroke-width="1.1"/>', 6, 0.98, 25, 102],
  o: ['<ellipse rx="64" ry="47" stroke-width="3"/><ellipse rx="59" ry="42" stroke-width="1.1"/>', 3, 0.88, 20, 92],
};
/** Merkez 0,0; yaklaşık 124 × 116 birim. tarih yoksa kesik çizgili bekleyen damga. simge: çizim kaydındaki 'simge' yolu */
export function geziDamga(yer, simge, renkler, { tarih = '' } = {}) {
  const [b, r, aci] = yer.damga, [cerceve, sy, so, yy, en, yay] = BICIM[b], bos = !tarih, renk = bos ? BOS_RENK.cizgi : renkler[r], ad = yer.kisa.toLocaleUpperCase('tr'), id = `gd${++sira}`;
  const cer = bos ? cerceve.replace(/<\w+[^>]*stroke-width="1\.[13]0*"[^>]*\/>/, '').replace(/stroke-width="3"/, 'stroke-width="1.6"') : cerceve;
  const punto = yay ? Math.min(10.4, 106 / (ad.length * 0.76)) : Math.min(12.500, en / (ad.length * 0.74));
  const yazi = yay ? `<path id="${id}" d="M${-yay} 0A${yay} ${yay} 0 0 1 ${yay} 0" fill="none"/><text font-weight="800" font-size="${n1(punto)}" letter-spacing=".8" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${ad}</textPath></text>` + (bos ? '' : `<text y="30.500" text-anchor="middle" font-weight="700" font-size="7.600">${tarih}</text><path d="M-46 8l2.600 0M43.400 8l2.600 0" stroke="${renk}" stroke-width="2.600" stroke-linecap="round"/>`)
    : `<text y="${yy}" text-anchor="middle" font-weight="800" font-size="${n1(punto)}" letter-spacing=".3">${ad}</text>${bos ? '' : `<text y="${yy + 9.500}" text-anchor="middle" font-weight="700" font-size="7.800">${tarih}</text>`}`;
  return `<g class="tt-damga${bos ? ' bos' : ''}" transform="rotate(${bos ? 0 : aci})"><g fill="none" stroke="${renk}"${bos && b !== 'pul' ? ' stroke-dasharray="5 4"' : ''}>${cer}</g><g fill="${renk}"><path transform="translate(0 ${sy}) scale(${so})" d="${simge}"/><g${bos ? ` fill="${BOS_RENK.yazi}"` : ''}>${yazi}</g></g></g>`;
}
