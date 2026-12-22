// Karşılama ekranının ana görseli (js/views/kurulum.js "hosgeldin"). Süstür: ekran okuyucu atlar.
const kutup = (r, a, m = 500) => [m + r * Math.cos((a * Math.PI) / 180), m + r * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1));
const yay = (r, a, b) => { const [x1, y1] = kutup(r, a), [x2, y2] = kutup(r, b); return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };

// 1) Tabak: gerçek bir tabak, çevresinde mezura
function tabak() {
  const A = -205, B = 95; // mezuranın başı ve sonu (derece)
  let centik = '', rakam = '';
  for (let i = 1; i < (B - A) / 2; i++) {
    const a = A + i * 2, uzun = i % 10 === 0, orta = i % 5 === 0;
    const [x1, y1] = kutup(474, a), [x2, y2] = kutup(uzun ? 440 : orta ? 450 : 458, a);
    centik += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${uzun ? 3.4 : 2.2}"/>`;
    if (uzun) { const [x, y] = kutup(421, a); rakam += `<text x="${x}" y="${y}" transform="rotate(${(a + 90).toFixed(1)} ${x} ${y})">${i}</text>`; }
  }
  const [ux, uy] = kutup(441, B);
  return `<div class="krs krs-tabak" aria-hidden="true"><div class="krs-daire">
      <svg viewBox="0 0 1000 1000"><defs><linearGradient id="krs-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A72"/><stop offset="1" stop-color="#F4573A"/></linearGradient></defs>
        <g class="krs-serit"><path d="${yay(441, A, B)}" pathLength="100" fill="none" stroke="url(#krs-m)" stroke-width="76"/></g>
        <g class="krs-centik" stroke="#FFF4EE" stroke-linecap="round">${centik}</g><g class="krs-rakam">${rakam}</g>
        <rect class="krs-uc" x="${ux - 41}" y="${uy - 9}" width="82" height="20" rx="4" transform="rotate(${B} ${ux} ${uy})"/></svg>
      <img src="./img/yemek/avokadolu-salata.webp" alt="" width="1200" height="1200"></div></div>`;
}

// 2) Afiş: tek renk, dev yazı, sağ kenarda cetvel
function afis() {
  let c = '';
  for (let i = 0; i <= 50; i++) c += `<i class="${i === 22 ? 'm' : i % 10 === 0 ? 'u' : i % 5 === 0 ? 'o' : ''}" style="--i:${i}">${i % 10 === 0 ? `<b>${90 - i / 10}</b>` : ''}</i>`;
  return `<div class="krs krs-afis" aria-hidden="true"><div class="krs-cetvel">${c}</div></div>`;
}

// 3) Gün doğumu: ışınları cetvel çizgisi olan güneş, ufuk
function gundogumu() {
  let isin = '';
  for (let a = -176; a <= -4; a += 4) {
    const n = (a + 180) / 4, uzun = n % 5 === 0;
    const [x1, y1] = kutup(150, a, 0), [x2, y2] = kutup(uzun ? 196 : 170, a, 0);
    isin += `<path style="--i:${Math.abs(n - 22.5).toFixed(1)}" d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${uzun ? 4 : 2.4}"/>`;
  }
  return `<div class="krs krs-gun" aria-hidden="true"><svg viewBox="0 0 390 560" preserveAspectRatio="xMidYMax slice"><defs>
      <radialGradient id="kg-g" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#FFE2A8"/><stop offset=".55" stop-color="#FFA66B"/><stop offset="1" stop-color="#FF6A4D"/></radialGradient>
      <radialGradient id="kg-h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFB07A" stop-opacity=".75"/><stop offset=".45" stop-color="#FF7A5C" stop-opacity=".3"/><stop offset="1" stop-color="#FF7A5C" stop-opacity="0"/></radialGradient>
      <linearGradient id="kg-t1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="kg-t1a"/><stop offset="1" class="kg-t1b"/></linearGradient>
      <linearGradient id="kg-t2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="kg-t2a"/><stop offset="1" class="kg-t2b"/></linearGradient></defs>
      <circle class="kg-hale" cx="195" cy="396" r="330" fill="url(#kg-h)"/>
      <g class="kg-gunes"><g transform="translate(195 396) scale(.93)"><g class="kg-isin" stroke-linecap="round">${isin}</g><circle r="118" fill="url(#kg-g)"/></g></g>
      <path fill="url(#kg-t1)" d="M0 418C70 384 128 392 196 412s128 10 194-22v170H0Z"/>
      <path fill="url(#kg-t2)" d="M0 470C80 436 150 462 226 470s112-22 164-34v124H0Z"/></svg></div>`;
}

export const TASARIMLAR = { 1: tabak, 2: afis, 3: gundogumu };
