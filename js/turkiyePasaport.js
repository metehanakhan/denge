// Türkiye gezi pasaportu: bordo kapak (yalnız ay yıldız), krem sayfalar, 81 il ile Tuz Gölü'nün damga yerleri. Sayfa telefonda
// kitap okur gibi sağdan sola çevrilir: yaprak parmağı izleyerek kıvrılır, yarıda bırakılırsa yerine döner. Kıvrım yalnız
// transform ile yapılır (iki kesme kutusu ve yansıtılmış arka yüz), sayfa her karede yeniden boyanmaz: yavaş telefonda da akar.
import { IL, BOLGELER } from './turkiyeIller.js';
import { EK, durak } from './turkiyeRota.js';
import { damga, damgaBicimi, MUREKKEP } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { GEZI_SIMGE } from './turkiyeGeziSimge.js';
import { geziDamga } from './turkiyeGeziDamga.js';
import { esc, ikon, azHareket, titret } from './ui.js';

const PW = 340, PH = 460; // sayfa birimi
const EN_COK = 6;
export const tarihYazisi = (t) => (t ? t.split('-').reverse().join('.') : '');

// Sayfalar: 0 kapak, 1 kimlik, sonra bölge bölge (sayfada en çok 6 damga yeri)
export const SAYFALAR = [{ tur: 'kapak', ad: 'Kapak' }, { tur: 'kimlik', ad: 'Pasaportun' }];
for (const b of BOLGELER) {
  const l = b.iller.map(String);
  if (b.id === 'ic') l.splice(l.indexOf('68'), 0, 'tuz');
  if (b.id === 'ic') l.sort((x, y) => (['6', 'tuz', '68', '50'].includes(x) ? 0 : 1) - (['6', 'tuz', '68', '50'].includes(y) ? 0 : 1));
  if (b.id === 'mar') l.sort((x, y) => (['34', '41', '54'].includes(x) ? 0 : 1) - (['34', '41', '54'].includes(y) ? 0 : 1));
  const n = Math.ceil(l.length / EN_COK); let i = 0;
  for (let s = 0; s < n; s++) { const c = Math.ceil((l.length - i) / (n - s)); SAYFALAR.push({ tur: 'bolge', b: b.id, ad: b.ad, d: l.slice(i, i + c), no: s + 1, n }); i += c; }
}
export const damgaSayfasi = (k, l = SAYFALAR) => l.findIndex((s) => s.d?.includes(String(k)));
/** Defterin sayfaları: varılan ilin gezi yerleri için o ilin kendi sayfaları, bölgesinin sayfalarından sonra araya girer */
export function sayfalar(damgalar = {}) {
  const l = [];
  SAYFALAR.forEach((s, i) => {
    l.push(s);
    if (s.tur !== 'bolge' || SAYFALAR[i + 1]?.b === s.b) return;
    const iller = SAYFALAR.filter((x) => x.b === s.b).flatMap((x) => x.d).filter((k) => damgalar[k] && GEZI_IL[k]).sort((a, b) => (damgalar[a] < damgalar[b] ? -1 : damgalar[a] > damgalar[b] ? 1 : 0));
    for (const k of iller) GEZI_IL[k].sayfa.forEach((x, no, t) => l.push({ tur: 'sehir', il: k, b: s.b, ad: IL[k].ad, tema: x.ad, fon: x.fon, d: x.d, no: no + 1, n: t.length }));
  });
  return l;
}
const YER = {
  6: [[90, 88, 1], [250, 98, 1], [92, 214, 1], [252, 222, 1], [88, 338, 1], [250, 346, 1]],
  5: [[92, 92, 1.08], [250, 104, 1.06], [94, 222, 1.06], [250, 232, 1.04], [170, 350, 1.24]],
  4: [[96, 116, 1.18], [246, 132, 1.18], [98, 294, 1.18], [246, 308, 1.18]],
  3: [[170, 92, 1.2], [104, 226, 1.2], [230, 346, 1.2]],
};
const SEHIR_YER = { // il sayfası: üstte ilin adı ve sayfanın konusu
  5: [[90, 134, 1.02], [252, 146, 1.02], [92, 264, 1.02], [252, 274, 1.02], [170, 376, 1.02]],
  4: [[95, 152, 1.16], [246, 166, 1.16], [97, 330, 1.16], [246, 346, 1.16]],
  3: [[100, 146, 1.24], [238, 254, 1.24], [104, 358, 1.24]],
  2: [[170, 166, 1.4], [170, 340, 1.4]],
};
const damgaYeri = (s, k) => { const y = ((s.tur === 'sehir' ? SEHIR_YER : YER)[s.d.length] || YER[6])[s.d.indexOf(String(k))]; return s.tur === 'sehir' && IL[k] ? [y[0], y[1], y[2] * 1.06] : y; };
const yerAdi = (k, s) => GEZI_YER[k]?.ad ?? (s?.tur === 'sehir' ? GEZI_IL[k].ana : durak(k).ad);
const damgaCiz = (k, s, tarih) => (GEZI_YER[k] ? geziDamga(GEZI_YER[k], GEZI_SIMGE[k] || '', MUREKKEP, { tarih }) : damga(k, durak(k), { tarih, ad: s.tur === 'sehir' ? GEZI_IL[k].kisa : k === '50' ? 'Kapadokya' : undefined }));
const damgaRengi = (k) => MUREKKEP[GEZI_YER[k] ? GEZI_YER[k].damga[1] : damgaBicimi(k, durak(k))[1]];

const ayYildiz = (x, y, r, f) => { const yl = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI + (i * Math.PI) / 5, q = i % 2 ? r * 0.18 : r * 0.47; return `${(x + r * 1.02 + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L'); const a = r, b = r * 0.8, d = r * 0.25; const cx = (a * a - b * b + d * d) / (2 * d), cy = Math.sqrt(a * a - cx * cx); return `<path d="M${(x + cx).toFixed(1)} ${(y - cy).toFixed(1)}A${a} ${a} 0 1 0 ${(x + cx).toFixed(1)} ${(y + cy).toFixed(1)}A${b} ${b} 0 1 1 ${(x + cx).toFixed(1)} ${(y - cy).toFixed(1)}Z" fill="${f}"/><path d="M${yl}Z" fill="${f}"/>`; };
export function kapakSvg(k = '') {
  return `<svg viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pk1${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E2136"/><stop offset=".5" stop-color="#701628"/><stop offset="1" stop-color="#560E1C"/></linearGradient><linearGradient id="pk2${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0BC"/><stop offset=".3" stop-color="#E3B453"/><stop offset=".55" stop-color="#FFE9A6"/><stop offset=".8" stop-color="#C08A2E"/><stop offset="1" stop-color="#F3D27C"/></linearGradient>
    <filter id="pk3${k}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.33"/></filter></defs>
    <rect width="${PW}" height="${PH}" fill="url(#pk1${k})"/><rect width="${PW}" height="${PH}" filter="url(#pk3${k})" opacity=".5"/>
    <rect x="0" width="17" height="${PH}" fill="#000" opacity=".2"/><rect x="17" width="1.500" height="${PH}" fill="#fff" opacity=".12"/><rect x="26" y="9" width="${PW - 35}" height="${PH - 18}" rx="11" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.200"/>
    <g transform="translate(2.200 2.800)" opacity=".4">${ayYildiz(158, 214, 60, '#2A040C')}</g>${ayYildiz(158, 214, 60, `url(#pk2${k})`)}</svg>`;
}
const dalgalar = (t) => { let o = ''; for (let j = 0; j < 23; j++) { let d = ''; for (let i = 0; i <= PW; i += 17) d += `${d ? 'L' : 'M'}${i} ${(PH / 2 + Math.sin(i / 54 + j * 0.05 + t) * 46 * Math.cos((i / PW) * Math.PI + t * 0.3) + (j - 11) * 21).toFixed(1)}`; o += d; } return `<path d="${o}" fill="none" stroke="#C97F6A" stroke-opacity=".2" stroke-width=".9"/>`; };
const kagit = (no) => `<defs><linearGradient id="kg${no}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCF5E6"/><stop offset="1" stop-color="#F2E5CB"/></linearGradient><linearGradient id="kc${no}"><stop offset="0" stop-color="#5A3A1E" stop-opacity=".34"/><stop offset=".07" stop-color="#5A3A1E" stop-opacity=".1"/><stop offset=".2" stop-color="#5A3A1E" stop-opacity="0"/></linearGradient></defs><rect width="${PW}" height="${PH}" fill="url(#kg${no})"/>${dalgalar(no * 0.7)}`;
const kagitUst = (no) => `<rect width="${PW}" height="${PH}" fill="url(#kc${no})"/>`;
/** gizli: henüz vurulmamış (birazdan vurulacak) damgalar; yeri boş görünür */
export function sayfaSvg(n, { damgalar = {}, gizli = new Set(), ad = '', toplamKm = 0, liste = SAYFALAR } = {}) {
  const s = liste[n];
  if (!s) return '';
  if (s.tur === 'kapak') return kapakSvg();
  const alt = (t) => `<text x="${PW / 2}" y="${PH - 15}" text-anchor="middle" font-size="11.500" font-weight="650" fill="#8A6B4C">${esc(t)}</text><text x="${PW - 24}" y="${PH - 15}" text-anchor="end" font-size="11.500" font-weight="700" fill="#8A6B4C">${n}</text>`;
  if (s.tur === 'kimlik') {
    const il = Object.keys(damgalar).filter((k) => IL[k]).length, yer = Object.keys(damgalar).filter((k) => GEZI_YER[k]).length, satir = (y, a, b) => `<text x="36" y="${y}" font-size="12" font-weight="600" fill="#8A6B4C">${a}</text><text x="36" y="${y + 24}" font-size="21" font-weight="700" fill="#3A2118">${esc(b)}</text><path d="M36 ${y + 36}H${PW - 36}" stroke="#C9A77E" stroke-width="1" stroke-dasharray="1.500 3"/>`;
    const kisa = ad.length > 20 ? `${ad.slice(0, 19)}…` : ad;
    return `<svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${esc(`Türkiye Gezi Pasaportu. ${ad ? ad + '. ' : ''}${il} il damgalandı.`)}">${kagit(n)}<text x="36" y="66" class="karsilama" font-size="19" fill="#701628">Türkiye</text><text x="36" y="94" class="karsilama" font-size="19" fill="#701628">Gezi Pasaportu</text>${satir(152, 'Gezgin', kisa || 'Sen')}${satir(228, yer ? 'Damgalanan il ve gezilen yer' : 'Damgalanan il', yer ? `${il} / 81 il, ${yer} yer` : `${il} / 81`)}${satir(304, 'Yürünen yol', `${Math.floor(toplamKm).toLocaleString('tr-TR')} km`)}<g opacity=".14">${ayYildiz(248, 392, 34, '#701628')}</g>${alt('')}${kagitUst(n)}</svg>`;
  }
  const vurulan = s.d.filter((k) => damgalar[k] && !gizli.has(k)), yaz = (k, t) => { const [x, y, o] = damgaYeri(s, k); return `<g transform="translate(${x} ${y}) scale(${o})">${damgaCiz(k, s, t)}</g>`; }, sehir = s.tur === 'sehir';
  const fon = sehir ? `<path transform="translate(170 262) scale(4.300)" d="${GEZI_SIMGE[s.fon] || ''}" fill="#701628" opacity=".055"/><text x="170" y="44" text-anchor="middle" class="karsilama" style="font-size:17px" fill="#701628">${esc(s.ad)}</text><text x="170" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#8A6B4C">${esc(s.n > 1 ? s.tema : 'Gezi yerleri')}</text>` : '';
  return `<svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${esc(`${sehir ? `${s.ad}, ${s.tema}` : s.ad}. Damgalı: ${vurulan.map((k) => yerAdi(k, s)).join(', ') || 'yok'}. Bekleyen: ${s.d.filter((k) => !vurulan.includes(k)).map((k) => yerAdi(k, s)).join(', ') || 'yok'}.`)}">${kagit(n)}${fon}<g opacity=".42">${s.d.filter((k) => !vurulan.includes(k)).map((k) => yaz(k, '')).join('')}</g><g class="tt-damgali">${vurulan.map((k) => yaz(k, tarihYazisi(damgalar[k]))).join('')}</g>${alt(sehir ? '' : s.ad)}${kagitUst(n)}</svg>`;
}
// Sürgü: her bölümün kendi rengi, haritadaki bölge renkleriyle aynı
const BOLGE_RENK = { mar: '#FF6B4C', kar: '#22B877', ic: '#F5A623', ege: '#3E9DEB', akd: '#E85BA6', dog: '#8A74F5', gun: '#1FB0B4' };
function seritRengi(l) {
  const d = []; let i = 0;
  while (i < l.length) { let j = i; while (j < l.length && l[j].b === l[i].b) j++; const y = (x) => `${((x / l.length) * 100).toFixed(2)}%`; d.push(`${BOLGE_RENK[l[i].b] || '#A5324A'} ${y(i)} ${y(j)}`); i = j; }
  return `linear-gradient(90deg,${d.join(',')})`;
}
const DOKU = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.9"/></filter><rect width="180" height="180" filter="url(#n)"/></svg>')}")`;

/**
 * Defteri yere kurar. bekleyen: sırayla kendiliğinden vurulacak duraklar; vuruldu(k) her damgadan sonra, bitti() hepsinden sonra.
 * Döner: { git(n), sayfa(), kapat() }
 */
export function defterKur(yer, { damgalar = {}, bekleyen = [], ad = '', toplamKm = 0, baslangic = null, vuruldu = () => {}, bitti = () => {}, degisti = () => {}, icindekiler = null } = {}) {
  const sakin = azHareket(), gizli = new Set(bekleyen.map(String)), liste = sayfalar(damgalar), son = liste.length - 1;
  let n = baslangic ?? (bekleyen.length ? Math.max(1, damgaSayfasi(bekleyen[0], liste)) : 0), hareket = null, kapandi = false;
  yer.style.setProperty('--tt-doku', DOKU);
  yer.innerHTML = `<div class="tt-defter" tabindex="0" role="group" aria-roledescription="defter" aria-label="Türkiye Gezi Pasaportu"><div class="tt-defter-arka"></div><div class="tt-defter-yapraklar"></div><div class="tt-sf" data-alt></div><div class="tt-golge-yer"><div class="tt-golge-serit" data-golge hidden></div></div><div class="tt-kes" data-kes hidden><div class="tt-sf" data-ust></div></div><div class="tt-kiv" data-kiv hidden><div class="tt-sf tt-arka-yuz" data-arka><div class="tt-kiv-isik" data-isik></div></div></div><div class="tt-sf tt-kapak" data-kapak hidden></div></div>
    <div class="tt-pager"><button type="button" class="tt-dg" data-geri aria-label="Önceki sayfa">${ikon('sol')}</button><button type="button" class="tt-sayfa-adi" data-icindekiler><b data-ad></b><small data-bolum></small></button><button type="button" class="tt-dg" data-ileri aria-label="Sonraki sayfa">${ikon('sag')}</button></div>
    <div class="tt-surgu"><button type="button" data-ilk>İlk</button><input type="range" min="0" max="${son}" step="1" aria-label="Sayfa" data-surgu style="--renk:${seritRengi(liste)}"><button type="button" data-son>Son</button></div><span class="gizli-metin" aria-live="polite" data-oku></span>`;
  const $ = (s) => yer.querySelector(s), kutu = $('.tt-defter'), alt = $('[data-alt]'), ust = $('[data-ust]'), kes = $('[data-kes]'), kiv = $('[data-kiv]'), arka = $('[data-arka]'), isik = $('[data-isik]'), golge = $('[data-golge]'), kapak = $('[data-kapak]');
  const svg = (i) => sayfaSvg(i, { damgalar, gizli, ad, toplamKm, liste });
  const olcu = () => { const r = kutu.getBoundingClientRect(); return { W: kutu.offsetWidth, H: kutu.offsetHeight, r }; };
  const B = 1600;
  // Kapak sayılmaz: "7 / 24" kitabın kendi sayfa numarasıdır. Bölüm adı sayfada yazar; altta yalnız sürgü çekilirken görünür.
  const bolumAdi = (i) => (liste[i].tema && liste[i].n > 1 ? `${liste[i].ad}, ${liste[i].tema}` : liste[i].ad);
  const adYaz = () => {
    $('[data-ad]').innerHTML = n ? `${n}<i> / ${son}</i>` : `Kapak<i>, ${son} sayfa</i>`; $('[data-bolum]').textContent = bolumAdi(n);
    $('[data-icindekiler]').setAttribute('aria-label', `${n ? `Sayfa ${n} / ${son}, ${bolumAdi(n)}` : `Kapak, ${son} sayfa`}. Sayfa seç`); $('[data-oku]').textContent = n ? `Sayfa ${n} / ${son}, ${bolumAdi(n)}` : 'Kapak';
    const g = $('[data-surgu]'); g.value = n; g.setAttribute('aria-valuetext', n ? `Sayfa ${n}, ${bolumAdi(n)}` : 'Kapak');
    $('[data-geri]').disabled = $('[data-ilk]').disabled = n === 0; $('[data-ileri]').disabled = $('[data-son]').disabled = n === son; degisti(n);
  };
  function dur() { // kıvrım yok: tek sayfa
    alt.innerHTML = svg(n); alt.classList.toggle('tt-kapak', n === 0);
    for (const e of [kes, kiv, golge, kapak]) e.hidden = true;
    ust.innerHTML = kapak.innerHTML = '';
    adYaz();
  }
  // Kıvrım: köşe C = (W, y0) parmakla P'ye taşınır; kat çizgisi CP'nin orta dikmesi. Cilt (x = 0) yerinden kopmasın diye eğim sınırlı.
  function kivir(px, py, y0, W, H) {
    px = Math.min(W - 0.5, px);
    const mx = (px + W) / 2, sinir = Math.max(0, ((W - px) * Math.max(0, mx)) / Math.max(y0, H - y0, 1)) * 0.92;
    const dy = Math.max(-sinir, Math.min(sinir, py - y0)), dx = W - px, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = -dy / L, my = y0 + dy / 2;
    const aci = Math.atan2(ny, nx), A = new DOMMatrix().translateSelf(mx, my).rotateSelf((aci * 180) / Math.PI).translateSelf(-B, -B / 2), ters = A.inverse(), md = mx * nx + my * ny;
    const yansi = new DOMMatrix([1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * md * nx, 2 * md * ny]);
    kes.style.transform = kiv.style.transform = A.toString();
    ust.style.transform = ters.toString();
    arka.style.transform = ters.multiply(yansi).toString();
    const serit = `translate(${mx}px, ${my}px) rotate(${aci}rad)`;
    isik.style.transform = serit; golge.style.transform = serit;
    golge.style.opacity = Math.min(1, dx / 60) * Math.max(0.15, Math.min(1, (px + W) / (W * 0.9)));
  }
  function kapakCevir(o) { const a = -178 * o; kapak.style.transform = `rotateY(${a}deg)`; kapak.style.opacity = o > 0.49 ? 0 : 1; golge.style.opacity = 0; }
  // yon: +1 ileri (sayfa n kalkar, altında hedef), -1 geri (hedef sayfa soldan gelir, altında n)
  function hazirla(yon, hedef = n + yon) {
    const ustNo = yon > 0 ? n : hedef, altNo = yon > 0 ? hedef : n, kapakMi = ustNo === 0;
    alt.innerHTML = svg(altNo); alt.classList.toggle('tt-kapak', altNo === 0);
    if (kapakMi) { kapak.innerHTML = svg(0); kapak.hidden = false; kapakCevir(yon > 0 ? 0 : 1); }
    else { ust.innerHTML = svg(ustNo); kes.hidden = kiv.hidden = golge.hidden = false; }
    return kapakMi;
  }
  const egri = (t) => 1 - (1 - t) ** 3;
  function akit(bas, hedef, sure, ciz) {
    return new Promise((ok) => {
      const t0 = performance.now(); clearTimeout(hareket?.id);
      const adim = (t) => { if (kapandi) return ok(); const o = atla ? 1 : Math.min(1, (t - t0) / sure), e = egri(o); ciz(bas + (hedef - bas) * e, e); if (o < 1) requestAnimationFrame(adim); else ok(); };
      requestAnimationFrame(adim);
    });
  }
  let mesgul = false, atla = false; // atla: yaprak dönerken yeni dokunuş gelirse dönüş hemen biter, hızlı çeviren beklemez
  async function cevir(yon, hedef = n + yon, sure = 620) {
    if (mesgul || kapandi || hedef < 0 || hedef > son || hedef === n) return;
    mesgul = true; atla = false;
    if (sakin) { n = hedef; dur(); mesgul = false; return; }
    const { W, H } = olcu(), kp = hazirla(yon, hedef), y0 = H * 0.86;
    if (kp) await akit(yon > 0 ? 0 : 1, yon > 0 ? 1 : 0, sure, kapakCevir);
    else { const f = (px, e) => kivir(px, y0 - Math.sin(Math.min(1, (W - px) / (2 * W)) * Math.PI) * H * 0.16, y0, W, H); f(yon > 0 ? W - 1 : -W); await akit(yon > 0 ? W : -W, yon > 0 ? -W : W, sure, f); }
    if (kapandi) return;
    n = hedef; dur(); titret(8); mesgul = false;
  }
  // Uzak sayfaya: yapraklar arka arkaya döner (en çok üç yaprak), son yaprak istenen sayfada durur
  async function git(i) {
    const hedef = Math.max(0, Math.min(son, i)), fark = hedef - n, yon = Math.sign(fark);
    if (!fark || mesgul || vuruyor || kapandi) return;
    if (Math.abs(fark) > 2 && !sakin) { const bas = n; for (const o of [0.34, 0.67]) { await cevir(yon, bas + yon * Math.max(1, Math.round(Math.abs(fark) * o)), 230); if (n === hedef || kapandi) return; } }
    await cevir(yon, hedef, Math.abs(fark) > 2 ? 420 : 620);
  }
  // Parmakla: sağdan sola ileri, soldan sağa geri
  let sur = null;
  const ekranYeri = (e) => { const { r, W, H } = olcu(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, W, H }; };
  let sirada = null;
  kutu.addEventListener('pointerdown', (e) => { if (e.button > 0 || vuruyor) return; const q = ekranYeri(e), d = { ...q, x0: q.x, y0: q.y, yon: 0, t: performance.now(), id: e.pointerId }; if (mesgul) { atla = true; sirada = d; } else sur = d; });
  kutu.addEventListener('pointermove', (e) => {
    if (!sur && sirada && !mesgul) { sur = sirada; sirada = null; }
    if (!sur || e.pointerId !== sur.id) return;
    const q = ekranYeri(e), dx = q.x - sur.x0, dy = q.y - sur.y0;
    if (!sur.yon) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
      const yon = dx < 0 ? 1 : -1;
      if (yon > 0 ? n >= son : n <= 0) { sur = null; return; }
      sur.yon = yon; try { kutu.setPointerCapture(e.pointerId); } catch { /* bırakılmış */ }
      if (!sakin) sur.kapak = hazirla(yon);
    }
    sur.x = q.x; sur.dx = dx;
    if (sakin) return;
    const { W, H, yon } = sur, yol = yon > 0 ? Math.max(sur.x0, W * 0.55) : Math.max(W - sur.x0, W * 0.55);
    sur.o = Math.max(0, Math.min(1, (Math.abs(dx) * (Math.sign(dx) === -yon ? 1 : 0)) / yol));
    if (sur.kapak) kapakCevir(yon > 0 ? sur.o * 0.9 : 1 - sur.o * 0.9);
    else { sur.px = yon > 0 ? W - 1 - sur.o * W * 1.72 : -W + sur.o * W * 1.86; sur.py = sur.y0 + dy * 0.9; kivir(sur.px, sur.py, Math.max(H * 0.12, Math.min(H * 0.9, sur.y0)), W, H); }
  });
  const birak = async (e) => {
    if (sirada?.id === e.pointerId) { if (!sur && !mesgul) sur = sirada; sirada = null; }
    if (!sur || e.pointerId !== sur.id) return;
    const s = sur; sur = null;
    if (!s.yon) { if (e.type === 'pointerup' && performance.now() - s.t < 350) { if (s.x > s.W * 0.66) cevir(1); else if (s.x < s.W * 0.34) cevir(-1); } return; }
    if (sakin) { n += s.yon; dur(); return; }
    const hizli = performance.now() - s.t < 260 && Math.abs(s.dx) > 34, tamam = e.type === 'pointerup' && (hizli || s.o > 0.36);
    mesgul = true; atla = false;
    if (s.kapak) { const b = s.yon > 0 ? s.o * 0.9 : 1 - s.o * 0.9, h = (s.yon > 0) === tamam ? 1 : 0; await akit(b, h, 380, kapakCevir); }
    else { const { W, H } = s, y0 = Math.max(H * 0.12, Math.min(H * 0.9, s.y0)), h = (s.yon > 0) === tamam ? -W : W; await akit(s.px, h, tamam ? 420 : 360, (px, e2) => kivir(px, s.py + (y0 - s.py) * e2, y0, W, H)); }
    if (kapandi) return;
    if (tamam) { n += s.yon; titret(8); }
    dur(); mesgul = false;
  };
  kutu.addEventListener('pointerup', birak); kutu.addEventListener('pointercancel', birak);
  kutu.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); cevir(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); cevir(-1); } });
  $('[data-geri]').addEventListener('click', () => { if (!vuruyor) cevir(-1); });
  $('[data-ileri]').addEventListener('click', () => { if (!vuruyor) cevir(1); });
  $('[data-icindekiler]').addEventListener('click', () => { if (!vuruyor && !mesgul) icindekiler?.(liste, n); });
  $('[data-ilk]').addEventListener('click', () => git(0)); $('[data-son]').addEventListener('click', () => git(son));
  // Sürgü: parmak kaydıkça sayfalar hemen değişir (kare başına en çok bir çizim)
  const surgu = $('[data-surgu]'); let kare = 0;
  surgu.addEventListener('input', () => { if (vuruyor || mesgul) { surgu.value = n; return; } yer.classList.add('tt-suruluyor'); if (!kare) kare = requestAnimationFrame(() => { kare = 0; if (kapandi || mesgul || +surgu.value === n) return; n = +surgu.value; dur(); titret(4); }); });
  for (const o of ['change', 'pointerup', 'blur']) surgu.addEventListener(o, () => setTimeout(() => yer.classList.remove('tt-suruluyor'), 700));

  // Damgalar kendiliğinden vurulur: sayfa açılır, damga iner, mürekkep halkası, hafif sarsıntı ve titreşim
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  let vuruyor = false;
  async function vur() {
    if (!bekleyen.length) return;
    vuruyor = true;
    await bekle(sakin ? 60 : 700);
    for (const k0 of bekleyen) {
      const k = String(k0), hedef = damgaSayfasi(k, liste);
      if (kapandi) return;
      if (hedef < 0) { gizli.delete(k); vuruldu(k); continue; }
      while (n !== hedef && !kapandi) { if (Math.abs(hedef - n) > 1) { n = hedef - Math.sign(hedef - n); dur(); } await cevir(Math.sign(hedef - n)); await bekle(sakin ? 0 : 260); }
      if (kapandi) return;
      if (!sakin) {
        const { W } = olcu(), s = liste[n], [x, y, o] = damgaYeri(s, k), b = W / PW, c = 150 * o * b;
        const el = document.createElement('div');
        el.className = 'tt-vur'; el.style.cssText = `left:${x * b - c / 2}px;top:${y * b - c / 2}px;width:${c}px;height:${c}px`;
        el.innerHTML = `<svg viewBox="-75 -75 150 150" width="100%" height="100%" class="tt-damgali" style="font-family:Onest,sans-serif">${damgaCiz(k, s, tarihYazisi(damgalar[k]))}</svg>`;
        kutu.append(el);
        await bekle(400);
        if (kapandi) return;
        titret(38); kutu.classList.add('tt-sars');
        const h = document.createElement('i'); h.className = 'tt-vur-halka'; h.style.cssText = `${el.style.cssText};--mur:${damgaRengi(k)}`; kutu.append(h);
        await bekle(120);
        gizli.delete(k); alt.innerHTML = svg(n); el.remove();
        await bekle(520); h.remove(); kutu.classList.remove('tt-sars');
      } else { gizli.delete(k); alt.innerHTML = svg(n); titret(30); }
      vuruldu(k);
      await bekle(sakin ? 200 : 420);
    }
    vuruyor = false;
    if (!kapandi) bitti();
  }
  dur(); vur();
  return { cevir, git, sayfa: () => n, mesgul: () => mesgul || vuruyor, kapat: () => { kapandi = true; } };
}
export const ekDurak = EK;
