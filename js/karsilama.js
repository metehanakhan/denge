// İlk açılışın ortak görsel dili: mercan mezura. Karşılamada ve ad ekranında tabağı sarar, cinsiyet ekranında simge olur
// (js/views/kurulum.js). Hepsi süstür: ekran okuyucu atlar.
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

// Mezuradan simge: halka karşılamadaki gibi bir tabağı sarar, şeridin ucu simgeyi tamamlar. Beden ya da renk ayrımı yok.
export function mezuraSimge(tur) {
  const E = 14, R = 48; // şeridin yarı eni, halkanın yarıçapı
  const [cx, cy] = tur === 'e' ? [80, 122] : [100, 70];
  const cizgiler = tur === 'e' ? [[108, 94, 164, 38], [164, 84, 164, 24, 1], [118, 38, 178, 38]] : [[100, 108, 100, 192, 1], [62, 156, 138, 156]];
  const serit = ([x1, y1, x2, y2, uc]) => {
    const L = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / L, (y2 - y1) / L], n = [-u[1], u[0]];
    let c = '';
    for (let i = 1; i * 5 < L - 1; i++) {
      const b = i % 5 === 0 ? E - 14 : E - 8, x = x1 + u[0] * i * 5, y = y1 + u[1] * i * 5;
      c += `M${(x + n[0] * E).toFixed(1)} ${(y + n[1] * E).toFixed(1)}L${(x + n[0] * b).toFixed(1)} ${(y + n[1] * b).toFixed(1)}`;
    }
    const [tx, ty] = tur === 'e' ? [x1, y1] : [x2, y2];
    return `<g class="ms-serit"><path class="ms-yol" pathLength="100" d="M${x1} ${y1}L${x2} ${y2}"/><path class="ms-centik" d="${c}"/>${uc ? `<rect class="ms-uc" x="${tx - E - 1}" y="${ty - 3}" width="${2 * E + 2}" height="7" rx="2"/>` : ''}</g>`;
  };
  let halka = '';
  for (let a = 0; a < 360; a += 6) { const r = a % 30 === 0 ? R : R + 6, k = (q) => [cx + q * Math.cos((a * Math.PI) / 180), cy + q * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' '); halka += `M${k(R + E)}L${k(r)}`; }
  return `<svg class="ms ms-${tur}" viewBox="0 0 200 200" aria-hidden="true" style="--ms-renk:url(#ms-r-${tur})"><defs>
    <linearGradient id="ms-r-${tur}" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="180" y2="190"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient>
    <radialGradient id="ms-t-${tur}" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8D6D3"/></radialGradient></defs>
    ${cizgiler.map(serit).join('')}<circle cx="${cx}" cy="${cy}" r="${R - 6}" fill="url(#ms-t-${tur})"/><circle cx="${cx}" cy="${cy}" r="${R - 24}" fill="none" stroke="#000" stroke-opacity=".09" stroke-width="2"/>
    <g class="ms-serit"><path class="ms-yol" pathLength="100" d="M${cx} ${cy - R}a${R} ${R} 0 1 1 -.01 0Z"/><path class="ms-centik" d="${halka}"/></g></svg>`;
}
