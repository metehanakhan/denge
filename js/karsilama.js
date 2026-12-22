// İlk açılışın görselleri (js/views/kurulum.js): karşılamada tabağı saran mezura, cinsiyet ekranında mezuradan simgeler.
// Süstür: ekran okuyucu atlar.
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

// Mezuradan simge: kapanan halka ve şeridin ucu; içi boş. Beden ya da renk ayrımı yok.
export function mezuraSimge(tur) {
  const E = 11, R = 57, erkek = tur === 'e'; // şeridin yarı eni, halkanın yarıçapı
  const [cx, cy] = erkek ? [70, 130] : [100, 69];
  const f = (v) => +v.toFixed(1);
  const centik = (x1, y1, x2, y2) => { // çizgiler şeridin sol kenarında
    const L = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / L, (y2 - y1) / L], n = [u[1], -u[0]];
    let c = '';
    for (let i = 1; i * 5 < L; i++) { const b = i % 5 ? 5 : 0, x = x1 + u[0] * i * 5, y = y1 + u[1] * i * 5; c += `M${f(x + n[0] * E)} ${f(y + n[1] * E)}L${f(x + n[0] * b)} ${f(y + n[1] * b)}`; }
    return c;
  };
  const serit = (d, c, uc = '') => `<g class="ms-serit"><path class="ms-yol" pathLength="100" d="${d}"/><path class="ms-centik" d="${c}"/>${uc}</g>`;
  const uc = (x, y) => `<rect class="ms-uc" x="${x - E - 1}" y="${y - 5}" width="${2 * E + 2}" height="6" rx="2"/>`;
  const kol = erkek
    ? serit('M108 92L172 28', centik(108, 92, 172, 28)) + serit('M124 19H181V76', centik(124, 19, 170, 19) + centik(181, 30, 181, 72), uc(181, 78))
    : serit('M100 120V196', centik(100, 176, 100, 192), uc(100, 198)) + serit('M60 157H140', centik(60, 157, 140, 157));
  let halka = '';
  for (let a = 0; a < 360; a += 5) { const r = R + (a % 25 ? 5 : 0), k = (q) => `${f(cx + q * Math.cos((a * Math.PI) / 180))} ${f(cy + q * Math.sin((a * Math.PI) / 180))}`; halka += `M${k(R + E)}L${k(r)}`; }
  return `<svg class="ms ms-${tur}" viewBox="0 0 200 200" aria-hidden="true" style="--ms-renk:url(#ms-r-${tur})"><defs>
    <linearGradient id="ms-r-${tur}" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="180" y2="190"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient></defs>
    ${kol}${serit(`M${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx} ${cy + R}A${R} ${R} 0 0 1 ${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx + 12} ${f(cy - Math.sqrt(R * R - 144))}`, halka)}</svg>`;
}

// Hesaplama anı: kapanan mezura halkası (şerit, çizgileriyle birlikte maskeyle açılır)
export function mezuraHalka() {
  let c = '';
  for (let a = 0; a < 360; a += 3) {
    const u = (a * Math.PI) / 180, r = a % 30 === 0 ? 166 : a % 15 === 0 ? 172 : 178, k = (q) => `${(200 + q * Math.cos(u)).toFixed(1)} ${(200 + q * Math.sin(u)).toFixed(1)}`;
    c += `M${k(190)}L${k(r)}`;
  }
  const yol = 'M200 30A170 170 0 0 1 200 370A170 170 0 0 1 200 30';
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="kh-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient>
    <mask id="kh-m" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><path class="kh-ac" pathLength="100" d="${yol}" fill="none" stroke="#fff" stroke-width="48"/></mask></defs>
    <circle class="kh-ray" cx="200" cy="200" r="170"/><g mask="url(#kh-m)"><path d="${yol}" fill="none" stroke="url(#kh-r)" stroke-width="44"/><path d="${c}" stroke="#FFF4EE" stroke-width="2" stroke-linecap="round"/></g></svg>`;
}
