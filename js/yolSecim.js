// Verinin geliş yolunu seçme (24 Aralık, kullanıcı: "Onuda güzel ekranla gösterlim düz yazı olmasında"): her yol çizimli bir
// kart; üstünde kısa adı ve etiketleri (ücreti, ne kadar sürdüğü). İlk kart büyük, ücretli yol her zaman sonda.
// Karta basınca o yolun resimli adımları açılır (js/saatEkran.js yolBas → js/nasilYap.js). Saf HTML.
import { esc } from './ui.js';

// Çizimler 160×96. Sınıflar css/saglik.css'te: yc-1 açık ton, yc-2 koyu ton, yc-k kart yüzü, yc-y yazı rengi
const telefon = (x, y = 14, ic = '') => `<g transform="translate(${x} ${y})"><rect class="yc-g" width="42" height="72" rx="10"/><rect class="yc-k" x="3.5" y="3.5" width="35" height="65" rx="7"/>${ic}</g>`;
const saat = (x, y = 22) => `<g transform="translate(${x} ${y})"><path class="yc-g" d="M9 0h18l2 14H7zM7 42h22l-2 14H9z"/><circle class="yc-g" cx="18" cy="28" r="18"/><circle class="yc-k" cx="18" cy="28" r="13.5"/><path class="yc-c" d="M10 29h4l2.5-6 4 11 2.5-5h4"/></g>`;
const parmak = (x, y) => `<circle class="yc-h" cx="${x}" cy="${y}" r="13"/><circle class="yc-p" cx="${x}" cy="${y}" r="8"/>`;
const ayak = '<path d="M0 5.5C0 2 1.8 0 4 0s3.6 2.2 3.2 5.6C7 8 6.2 9.8 3.8 9.8S0 8 0 5.5zM1 11.6h5.2c.4 3-.6 4.8-2.5 4.8S.8 14.6 1 11.6z"/>';
const CIZIM = {
  dosya: `${telefon(8, 14, '<rect class="yc-s" x="9" y="13" width="24" height="6" rx="3"/><rect class="yc-s" x="9" y="24" width="24" height="6" rx="3"/><rect class="yc-s" x="9" y="35" width="15" height="6" rx="3"/>')}
    <path class="yc-n" d="M56 30C70 12 90 12 104 30"/><path class="yc-o" d="M97 27.5l7.5 3 1.5-8"/>
    <g transform="translate(61 36)"><path class="yc-1" d="M6 0h20l12 12v30a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V6a6 6 0 0 1 6-6z"/><path class="yc-2" d="M26 0l12 12H30a4 4 0 0 1-4-4z"/><text class="yc-t" x="19" y="33" text-anchor="middle">ZIP</text></g>
    ${telefon(110, 14, '<rect class="yc-2" x="8" y="40" width="6" height="20" rx="3"/><rect class="yc-2" x="18" y="30" width="6" height="30" rx="3"/><rect class="yc-1" x="28" y="20" width="6" height="40" rx="3"/>')}`,
  elle: `<rect class="yc-k" x="14" y="12" width="132" height="33" rx="12"/><path class="yc-2" d="M35.5 34.5a8.6 8.6 0 0 1-9.7-12.7 8.9 8.9 0 1 0 9.7 12.7z"/><rect class="yc-s" x="48" y="25" width="86" height="7" rx="3.5"/><rect class="yc-1" x="58" y="25" width="58" height="7" rx="3.5"/><circle class="yc-2" cx="58" cy="28.5" r="7"/><circle class="yc-2" cx="116" cy="28.5" r="7"/>
    <rect class="yc-k" x="14" y="52" width="132" height="33" rx="12"/><g class="yc-2" transform="translate(22 60)">${ayak}<g transform="translate(10 -3)">${ayak}</g></g><rect class="yc-s" x="48" y="65" width="86" height="7" rx="3.5"/><rect class="yc-1" x="48" y="65" width="44" height="7" rx="3.5"/>${parmak(92, 68.5)}`,
  telefon: `${telefon(59, 10, `<circle class="yc-b" cx="21" cy="30" r="12.5"/><path class="yc-a" d="M21 17.5a12.5 12.5 0 1 1-11.9 8.6"/><rect class="yc-s" x="10" y="51" width="22" height="6" rx="3"/>`)}
    <g class="yc-1" transform="translate(16 56) rotate(-14) scale(1.25)">${ayak}</g><g class="yc-2" transform="translate(34 36) rotate(-14) scale(1.25)">${ayak}</g><g class="yc-2" transform="translate(116 52) rotate(14) scale(1.25)">${ayak}</g><g class="yc-1" transform="translate(134 30) rotate(14) scale(1.25)">${ayak}</g>`,
  healthsync: `${saat(6, 20)}<path class="yc-kopru" d="M46 66C58 34 98 34 110 66"/><path class="yc-ayak" d="M62 66V50M78 66V43M94 66V50"/><rect class="yc-2" x="42" y="64" width="72" height="8" rx="4"/><circle class="yc-p" cx="62" cy="58" r="4"/><circle class="yc-p" cx="78" cy="58" r="4"/><circle class="yc-p" cx="94" cy="58" r="4"/>${telefon(112, 14, '<rect class="yc-2" x="8" y="38" width="6" height="22" rx="3"/><rect class="yc-1" x="18" y="26" width="6" height="34" rx="3"/><rect class="yc-2" x="28" y="32" width="6" height="28" rx="3"/>')}`,
  kestirme: `${telefon(24, 14, '<rect class="yc-1" x="7" y="10" width="28" height="20" rx="7"/><rect class="yc-s" x="7" y="36" width="12" height="12" rx="4"/><rect class="yc-s" x="23" y="36" width="12" height="12" rx="4"/>')}${parmak(58, 40)}
    <path class="yc-n" d="M76 50h18"/><path class="yc-o" d="M89 44l6.5 6-6.5 6"/>${telefon(102, 14, '<rect class="yc-2" x="8" y="40" width="6" height="20" rx="3"/><rect class="yc-2" x="18" y="30" width="6" height="30" rx="3"/><rect class="yc-1" x="28" y="20" width="6" height="40" rx="3"/>')}`,
};
/** yollar: [{ id, ad, etiket: ['Ücretsiz', 'Hemen'], ucretli? }] */
export const yolKartlari = (yollar) => `<div class="yc">${yollar.map((y, i) => `<button type="button" class="yc-kart yc-${y.id}${i === 0 ? ' ilk' : ''}" data-yol="${y.id}">
  <svg viewBox="0 0 160 96" aria-hidden="true">${CIZIM[y.id]}</svg><b>${esc(y.ad)}</b><span class="yc-etiketler">${y.etiket.map((x, j) => `<em${j === 0 ? ` class="${y.ucretli ? 'ucretli' : 'ucretsiz'}"` : ''}>${esc(x)}</em>`).join('')}</span></button>`).join('')}</div>`;
