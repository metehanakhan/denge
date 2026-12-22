// Karşılama ekranının ana görseli (js/views/kurulum.js "hosgeldin"). Süstür: ekran okuyucu atlar.
const kutup = (r, a) => [500 + r * Math.cos((a * Math.PI) / 180), 500 + r * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1));
const yay = (r, a, b) => { const [x1, y1] = kutup(r, a), [x2, y2] = kutup(r, b); return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };

// Gerçek bir tabak, çevresinde mezura. Fotoğraf: Lisa Fotios, Pexels License (docs/gorsel/KAYNAKLAR.md).
export function karsilamaGorseli() {
  const A = -205, B = 95; // mezuranın başı ve sonu (derece)
  let centik = '', rakam = '';
  for (let i = 1; i < (B - A) / 2; i++) {
    const a = A + i * 2, uzun = i % 10 === 0, orta = i % 5 === 0;
    const [x1, y1] = kutup(474, a), [x2, y2] = kutup(uzun ? 440 : orta ? 450 : 458, a);
    centik += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${uzun ? 3.4 : 2.2}"/>`;
    if (uzun) { const [x, y] = kutup(421, a); rakam += `<text x="${x}" y="${y}" transform="rotate(${(a + 90).toFixed(1)} ${x} ${y})">${i}</text>`; }
  }
  const [ux, uy] = kutup(441, B);
  return `<div class="krs" aria-hidden="true"><div class="krs-daire">
      <svg viewBox="0 0 1000 1000"><defs><linearGradient id="krs-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient></defs>
        <g class="krs-serit"><path d="${yay(441, A, B)}" pathLength="100" fill="none" stroke="url(#krs-m)" stroke-width="76"/></g>
        <g class="krs-centik" stroke="#FFF4EE" stroke-linecap="round">${centik}</g><g class="krs-rakam">${rakam}</g>
        <rect class="krs-uc" x="${ux - 41}" y="${uy - 9}" width="82" height="20" rx="4" transform="rotate(${B} ${ux} ${uy})"/></svg>
      <img src="./img/yemek/avokadolu-salata.webp" alt="" width="1200" height="1200"></div></div>`;
}
