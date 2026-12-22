// Elle giriş ekranlarının çizimleri (js/elleGiris.js): hareket türlerinin simgeleri ve su bardakları.
// 24×24, yuvarlak uçlu çizgi (d: dolu parça). Hepsi kendi çizimimiz; hazır kütüphaneden kopya yok.
const C = {
  'yuruyus-yavas': '<circle class="d" cx="12.6" cy="4.4" r="2.1"/><path d="M12.2 8.2v6.2M12.2 14.4l-2.4 6M12.2 14.4l2.3 2.4.5 3.7M12.2 9.4l-2.6 3.4M12.2 9.4l2.7 2.8"/>',
  yuruyus: '<circle class="d" cx="13.4" cy="4.2" r="2.1"/><path d="M12.4 8l-1.3 6.2M11.1 14.2l-3.4 6M11.1 14.2l3.6 2.2.6 4.2M12.2 8.8l-3.7 1.6-.8 3M12.6 9l2.4 2.8 3 .4"/>',
  'yuruyus-yokus': '<circle class="d" cx="12.6" cy="3.6" r="2"/><path d="M11.6 7.2l-1.5 5.4M10.1 12.6l-2.7 4.6M10.1 12.6l3.4 1.4.4 2.4M11.4 8l-3.4 1.4M11.8 8.2l2.4 2.4 2.6.2M3 21l18-6.6"/>',
  kosu: '<circle class="d" cx="15" cy="4.1" r="2.1"/><path d="M13.6 8l-2.9 5.4M10.7 13.4l3.6 2-1.1 5.1M10.7 13.4l-1.9 2.9-4.6.4M13.6 8l-4.2-.4-2 3M13.6 8l2.2 3.2 3.6-.5"/>',
  bisiklet: '<circle cx="5.8" cy="16" r="3.9"/><circle cx="18.2" cy="16" r="3.9"/><path d="M5.8 16l3.6-7h5.4l3.4 7M9.4 9l3 7h-6.6M12.4 16l3-6.4M14.8 9l-.9-2.6h2.6M7.8 6.6h3"/>',
  'kondisyon-bisiklet': '<circle cx="8" cy="15" r="4.4"/><path d="M8 15l4.4-3.6h3L14 20M10 20.6h9M15.4 11.4l-1.2-6.6h3.6M4.6 20.6h4M6 8.2h4.6M8.6 8.2l1.8 4.6"/>',
  eliptik: '<path d="M4 20.6h16M6 17.4h12.4M9 17.4L7.4 4.6M15 17.4l3-12.8"/><circle class="d" cx="12.4" cy="4.6" r="2"/><path d="M12.2 8.2v4.4M12.2 12.6l-2.6 4.6M12.2 12.6l2.8 4.6M12.2 9l-4.2 1M12.2 9l4.6.6"/>',
  yuzme: '<circle class="d" cx="17.6" cy="9.4" r="2.2"/><path d="M4 12.6l6.4-5.4 3.6 5M10.4 7.2L15 5M2.6 16.4c1.6 0 1.6 1.2 3.2 1.2s1.6-1.2 3.1-1.2 1.6 1.2 3.1 1.2 1.6-1.2 3.1-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.1-1.2M5.8 20.8c1.5 0 1.6-1 3.1-1s1.6 1 3.1 1 1.6-1 3.1-1 1.6 1 3.1 1"/>',
  agirlik: '<path d="M8.6 12h6.8M3 10.4v3.2M21 10.4v3.2"/><rect class="d" x="4.6" y="6.6" width="3.8" height="10.8" rx="1.7"/><rect class="d" x="15.6" y="6.6" width="3.8" height="10.8" rx="1.7"/>',
  merdiven: '<path d="M3 20.4h4.6v-4.2h4.6V12h4.6V7.8h4.4M4.6 11.6l6.6-6.4M7 5h4.4v4.4"/>',
  futbol: '<circle cx="12" cy="12" r="8.9"/><path class="d" d="M12 8.2l3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/><path d="M12 8.2V3.4M15.6 10.8l4.8-1.4M14.2 15l2.8 4M9.8 15L7 19M8.4 10.8L3.6 9.4"/>',
  basketbol: '<circle cx="12" cy="12" r="8.9"/><path d="M12 3.1v17.8M3.1 12h17.8M5.9 5.6c3.2 3.4 3.2 9.4 0 12.8M18.1 5.6c-3.2 3.4-3.2 9.4 0 12.8"/>',
  tenis: '<ellipse cx="9.6" cy="8.8" rx="5" ry="6.2" transform="rotate(-38 9.6 8.8)"/><path d="M13.3 13.8l5.6 6.6M6.2 7.4l6 4.6M8.6 4.4l4.6 5.4"/><circle class="d" cx="18.4" cy="6" r="2"/>',
  yoga: '<circle class="d" cx="12" cy="4.6" r="2.2"/><path d="M12 8.4v5.8M12 9.4l-4.4 3.4-3.4 3.6M12 9.4l4.4 3.4 3.4 3.6M12 14.2c-3.6.4-6.6 2-7.4 4.6 3 1.6 6 1.4 9.4-.6M12 14.2c3.6.4 6.6 2 7.4 4.6-1.6.9-3.2 1.2-4.8 1"/>',
  pilates: '<circle class="d" cx="5" cy="10.4" r="2.1"/><path d="M7 13.4l4.4 4.2 8.8-8M8.4 12.2l6-1.4M3 20.6h18"/>',
  dans: '<circle class="d" cx="11" cy="4.2" r="2.1"/><path d="M11 7.8l1.4 6M12.4 13.8l-4 2.6-.4 4.2M12.4 13.8l4 3.2 1.2 3.4M11 8.6L6.6 7l-2-3.4M11.2 8.6l4.6-.4L18.6 5"/>',
  ev: '<path d="M14.8 3.2l-3.6 8.6M8.6 11.2l5.4 2.2M8.4 11.2c-.4 3-2 5.6-5 7.4l9.4 2.6c1.6-2.2 2-5 1.4-7.6M7.6 19.6l1.6-3.2M18.8 9.8v3M17.3 11.3h3M19 17v2M18 18h2"/>',
  bahce: '<path d="M12 21v-9.6M12 13c-4.6.2-7-2.2-7.2-6.8 4.6-.2 7.2 2.2 7.2 6.8zM12 10.6c-.2-4 2-6.6 6.6-7 .4 4.4-2 7-6.6 7zM5.4 21h13.2"/>',
};
export const hareketCizimi = (id) => `<svg class="eg-tur-cizim" viewBox="0 0 24 24" aria-hidden="true">${C[id] || C.yuruyus}</svg>`;
export const hareketRenk = (id) => ({ 'yuruyus-yavas': 0, yuruyus: 0, 'yuruyus-yokus': 0, kosu: 1, bisiklet: 2, 'kondisyon-bisiklet': 2, eliptik: 2, yuzme: 3, agirlik: 4, merdiven: 1, futbol: 5, basketbol: 1, tenis: 5, yoga: 4, pilates: 4, dans: 6, ev: 3, bahce: 5 })[id] ?? 0;
// Bardak, boyuyla orantılı; içi suyla dolu (ml: 200–500)
export const bardakCizimi = (ml) => {
  const y = 24 + ((Math.max(150, Math.min(500, ml)) - 150) / 350) * 24, u = 50 - y, e = 11 + ((Math.min(500, ml) - 150) / 350) * 6;
  return `<svg class="eg-bardak" viewBox="0 0 44 52" aria-hidden="true"><path class="cam" d="M${(22 - e).toFixed(1)} ${u.toFixed(1)}h${(2 * e).toFixed(1)}l-3 ${(y - 4).toFixed(1)}a4 4 0 0 1-4 4h${(-2 * e + 14).toFixed(1)}a4 4 0 0 1-4-4z"/><path class="su" d="M${(22 - e + 1.6).toFixed(1)} ${(u + y * 0.24).toFixed(1)}h${(2 * e - 3.2).toFixed(1)}l-2.4 ${(y * 0.76 - 5.6).toFixed(1)}a3 3 0 0 1-3 2.8h${(-2 * e + 14).toFixed(1)}a3 3 0 0 1-3-2.8z"/></svg>`;
};
