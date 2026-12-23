// Türkiye gezi pasaportu: bordo kapak (yalnız ay yıldız), krem sayfalar; 81 ilin her birinin kendi sayfaları (yer sayısı kadar).
// Sayfa telefonda kitap okur gibi sağdan sola çevrilir: yaprak parmağı izleyerek kıvrılır, yarıda bırakılırsa yerine döner.
// Akıcılık: komşu sayfalar önceden çizilmiş bekler, çevirirken hiçbir şey yeniden çizilmez; hareket yalnız transform ve opacity.
import { IL, BOLGELER } from './turkiyeIller.js';
import { durak } from './turkiyeRota.js';
import { damga, damgaBicimi, MUREKKEP } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { GEZI_SIMGE } from './turkiyeGeziSimge.js';
import { geziDamga } from './turkiyeGeziDamga.js';
import { esc, ikon, azHareket, titret } from './ui.js';

const PW = 340, PH = 460, B = 1600; // sayfa birimi; B: kıvrımı kesen kutunun kenarı
export const tarihYazisi = (t) => (t ? t.split('-').reverse().join('.') : '');

// Sayfalar: 0 kapak, 1 kimlik, sonra bölge bölge ve abece sırasıyla iller. Tuz Gölü damgası Aksaray'ın sayfasında durur
export const SAYFALAR = [{ tur: 'kapak', ad: 'Kapak' }, { tur: 'kimlik', ad: 'Kimlik' }];
for (const b of BOLGELER) for (const p of [...b.iller].sort((x, y) => IL[x].ad.localeCompare(IL[y].ad, 'tr'))) GEZI_IL[p].sayfa.forEach((x, i, t) => SAYFALAR.push({ tur: 'sehir', il: String(p), b: b.id, ad: IL[p].ad, tema: t.length > 1 ? x.ad : b.ad, fon: x.fon, d: +p === 68 && i === t.length - 1 ? [...x.d, 'tuz'] : x.d, no: i + 1, n: t.length }));
export const damgaSayfasi = (k) => SAYFALAR.findIndex((s) => s.d?.includes(String(k)));
export const ilSayfasi = (il) => SAYFALAR.findIndex((s) => s.il === String(il));
const YER = { // damga yerleri; üstte ilin adı ve sayfanın konusu
  5: [[90, 134, 1.02], [252, 146, 1.02], [92, 264, 1.02], [252, 274, 1.02], [170, 376, 1.02]],
  4: [[95, 152, 1.16], [246, 166, 1.16], [97, 330, 1.16], [246, 346, 1.16]],
  3: [[100, 146, 1.24], [238, 254, 1.24], [104, 358, 1.24]],
  2: [[170, 166, 1.4], [170, 340, 1.4]],
};
const damgaYeri = (s, k) => { const y = YER[s.d.length][s.d.indexOf(String(k))]; return GEZI_YER[k] ? y : [y[0], y[1], y[2] * 1.06]; };
const yerAdi = (k) => GEZI_YER[k]?.ad ?? GEZI_IL[k]?.ana ?? durak(k).ad;
const damgaCiz = (k, tarih) => (GEZI_YER[k] ? geziDamga(GEZI_YER[k], GEZI_SIMGE[k] || '', MUREKKEP, { tarih }) : damga(k, durak(k), { tarih, ad: GEZI_IL[k]?.kisa }));
const damgaRengi = (k) => MUREKKEP[GEZI_YER[k] ? GEZI_YER[k].damga[1] : damgaBicimi(k, durak(k))[1]];

// Mürekkep dokusu ve kapak dokusu bir kez resme çevrilir: her sayfada yeniden hesaplanan süzgeç çevirmeyi takıltır
const suzgec = (en, ic) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${en}" height="${en}"><filter id="n" x="0" y="0" width="1" height="1">${ic}</filter><rect width="${en}" height="${en}" filter="url(#n)"/></svg>`)}`;
const MUREKKEP_DOKU = suzgec(180, '<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.9"/>');
const KAPAK_DOKU = suzgec(200, '<feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.33"/>');
let dokular = null, kapakDoku = KAPAK_DOKU;
const resme = async (adres, en) => { const i = new Image(); i.src = adres; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = en * 2; c.getContext('2d').drawImage(i, 0, 0, en * 2, en * 2); return c.toDataURL('image/png'); };
/** Pasaport açılmadan çağrılır; çevrilemezse süzgecin kendisi kullanılır */
export const dokuHazirla = () => (dokular ??= Promise.all([resme(MUREKKEP_DOKU, 180), resme(KAPAK_DOKU, 200)]).then(([m, k]) => { kapakDoku = k; return m; }).catch(() => MUREKKEP_DOKU));

const ayYildiz = (x, y, r, f) => { const yl = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI + (i * Math.PI) / 5, q = i % 2 ? r * 0.18 : r * 0.47; return `${(x + r * 1.02 + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L'); const a = r, b = r * 0.8, d = r * 0.25; const cx = (a * a - b * b + d * d) / (2 * d), cy = Math.sqrt(a * a - cx * cx); return `<path d="M${(x + cx).toFixed(1)} ${(y - cy).toFixed(1)}A${a} ${a} 0 1 0 ${(x + cx).toFixed(1)} ${(y + cy).toFixed(1)}A${b} ${b} 0 1 1 ${(x + cx).toFixed(1)} ${(y - cy).toFixed(1)}Z" fill="${f}"/><path d="M${yl}Z" fill="${f}"/>`; };
export function kapakSvg(k = '') {
  return `<svg viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pk1${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E2136"/><stop offset=".5" stop-color="#701628"/><stop offset="1" stop-color="#560E1C"/></linearGradient><linearGradient id="pk2${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0BC"/><stop offset=".3" stop-color="#E3B453"/><stop offset=".55" stop-color="#FFE9A6"/><stop offset=".8" stop-color="#C08A2E"/><stop offset="1" stop-color="#F3D27C"/></linearGradient><pattern id="pk3${k}" width="200" height="200" patternUnits="userSpaceOnUse"><image href="${kapakDoku}" width="200" height="200"/></pattern></defs>
    <rect width="${PW}" height="${PH}" fill="url(#pk1${k})"/><rect width="${PW}" height="${PH}" fill="url(#pk3${k})" opacity=".5"/>
    <rect x="0" width="17" height="${PH}" fill="#000" opacity=".2"/><rect x="17" width="1.500" height="${PH}" fill="#fff" opacity=".12"/><rect x="26" y="9" width="${PW - 35}" height="${PH - 18}" rx="11" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.200"/>
    <g transform="translate(2.200 2.800)" opacity=".4">${ayYildiz(158, 214, 60, '#2A040C')}</g>${ayYildiz(158, 214, 60, `url(#pk2${k})`)}</svg>`;
}
const dalgalar = (t) => { let o = ''; for (let j = 0; j < 23; j++) { let d = ''; for (let i = 0; i <= PW; i += 17) d += `${d ? 'L' : 'M'}${i} ${(PH / 2 + Math.sin(i / 54 + j * 0.05 + t) * 46 * Math.cos((i / PW) * Math.PI + t * 0.3) + (j - 11) * 21).toFixed(1)}`; o += d; } return `<path d="${o}" fill="none" stroke="#C97F6A" stroke-opacity=".2" stroke-width=".9"/>`; };
const kagit = (no) => `<defs><linearGradient id="kg${no}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCF5E6"/><stop offset="1" stop-color="#F2E5CB"/></linearGradient><linearGradient id="kc${no}"><stop offset="0" stop-color="#5A3A1E" stop-opacity=".34"/><stop offset=".07" stop-color="#5A3A1E" stop-opacity=".1"/><stop offset=".2" stop-color="#5A3A1E" stop-opacity="0"/></linearGradient></defs><rect width="${PW}" height="${PH}" fill="url(#kg${no})"/>${dalgalar(no * 0.7)}`;
const kagitUst = (no) => `<rect width="${PW}" height="${PH}" fill="url(#kc${no})"/>`;
/** gizli: henüz vurulmamış (birazdan vurulacak) damgalar; yeri boş görünür */
export function sayfaSvg(n, { damgalar = {}, gizli = new Set(), ad = '', toplamKm = 0 } = {}) {
  const s = SAYFALAR[n];
  if (!s) return '';
  if (s.tur === 'kapak') return kapakSvg();
  const no = `<text x="${PW - 24}" y="${PH - 15}" text-anchor="end" font-size="11.500" font-weight="700" fill="#8A6B4C">${n}</text>`;
  if (s.tur === 'kimlik') {
    const il = Object.keys(damgalar).filter((k) => IL[k]).length, yer = Object.keys(damgalar).filter((k) => GEZI_YER[k]).length, satir = (y, a, b) => `<text x="36" y="${y}" font-size="12" font-weight="600" fill="#8A6B4C">${a}</text><text x="36" y="${y + 24}" font-size="21" font-weight="700" fill="#3A2118">${esc(b)}</text><path d="M36 ${y + 36}H${PW - 36}" stroke="#C9A77E" stroke-width="1" stroke-dasharray="1.500 3"/>`;
    const kisa = ad.length > 20 ? `${ad.slice(0, 19)}…` : ad;
    return `<svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${esc(`Türkiye Gezi Pasaportu. ${ad ? ad + '. ' : ''}${il} il damgalandı.`)}">${kagit(n)}<text x="36" y="66" class="karsilama" font-size="19" fill="#701628">Türkiye</text><text x="36" y="94" class="karsilama" font-size="19" fill="#701628">Gezi Pasaportu</text>${satir(152, 'Gezgin', kisa || 'Sen')}${satir(228, yer ? 'Damgalanan il ve gezilen yer' : 'Damgalanan il', yer ? `${il} / 81 il, ${yer} yer` : `${il} / 81`)}${satir(304, 'Yürünen yol', `${Math.floor(toplamKm).toLocaleString('tr-TR')} km`)}<g opacity=".14">${ayYildiz(248, 392, 34, '#701628')}</g>${no}${kagitUst(n)}</svg>`;
  }
  const vurulan = s.d.filter((k) => damgalar[k] && !gizli.has(k)), bos = s.d.filter((k) => !vurulan.includes(k)), yaz = (k, t) => { const [x, y, o] = damgaYeri(s, k); return `<g transform="translate(${x} ${y}) scale(${o})">${damgaCiz(k, t)}</g>`; };
  const fon = `<path transform="translate(170 262) scale(4.300)" d="${GEZI_SIMGE[s.fon] || ''}" fill="#701628" opacity=".055"/><text x="170" y="44" text-anchor="middle" class="karsilama" style="font-size:17px" fill="#701628">${esc(s.ad)}</text><text x="170" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#8A6B4C">${esc(s.tema)}</text>`;
  return `<svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="${esc(`${s.ad}, ${s.tema}. Damgalı: ${vurulan.map(yerAdi).join(', ') || 'yok'}. Bekleyen: ${bos.map(yerAdi).join(', ') || 'yok'}.`)}">${kagit(n)}${fon}<g opacity=".42">${bos.map((k) => yaz(k, '')).join('')}</g><g class="tt-damgali">${vurulan.map((k) => yaz(k, tarihYazisi(damgalar[k]))).join('')}</g>${no}${kagitUst(n)}</svg>`;
}
// Sayfaların biçimi. Sayfalar gölge ağacında (shadow root) durur: uygulamanın :has() kuralları yüzünden belgeye eklenen her parça
// bütün ekranın biçimini yeniden hesaplatıyordu (yavaş telefonda sayfa başına 60 ms). Burada yalnız sayfanın kendisi hesaplanır.
const BICIM = `
.tt-sf { position: absolute; inset: 0; border-radius: 4px 14px 14px 4px; overflow: hidden; background: #F7EDD9; }
.tt-sf > svg { display: block; width: 100%; height: 100%; font-family: Onest, system-ui, sans-serif; }
text.karsilama { font-family: Unbounded, Onest, system-ui, sans-serif; font-weight: 600; font-size: 19px; letter-spacing: -.01em; }
.tt-kes, .tt-kiv { position: absolute; left: 0; top: 0; width: ${B}px; height: ${B}px; overflow: hidden; transform-origin: 0 0; will-change: transform; }
.tt-kes > .tt-sf, .tt-kiv > .tt-sf { inset: auto; left: 0; top: 0; width: var(--dw); height: calc(var(--dw) / .74); transform-origin: 0 0; will-change: transform; }
.tt-yaprak { position: absolute; inset: 0; visibility: hidden; } .tt-yaprak.acik { visibility: visible; }
.tt-kes > .tt-bos-sayfa { background: linear-gradient(90deg, rgb(90 58 30 / .3), rgb(90 58 30 / .08) 7%, transparent 20%), linear-gradient(180deg, #FCF5E6, #F2E5CB); }
.tt-arka-yuz { background: linear-gradient(180deg, #F5EAD4, #EBDCC0); }
.tt-kiv-isik { position: absolute; left: 0; top: -800px; width: 150px; height: 2400px; transform-origin: 0 800px; background: linear-gradient(90deg, rgb(70 40 20 / .5) 0, rgb(120 80 40 / .22) 9%, rgb(255 255 255 / .8) 24%, rgb(255 255 255 / .15) 46%, rgb(110 70 40 / .16) 74%, transparent); }
.tt-golge-yer { position: absolute; inset: 0; border-radius: 4px 14px 14px 4px; overflow: hidden; }
.tt-golge-serit { position: absolute; left: 0; top: -800px; width: 74px; height: 2400px; transform-origin: 0 800px; background: linear-gradient(90deg, rgb(40 20 10 / .46), rgb(40 20 10 / .14) 42%, transparent); }
.tt-kapak { background: #6E1526; transform-origin: 0 50%; backface-visibility: hidden; will-change: transform, opacity; }
.tt-damga:not(.bos) { opacity: .93; }
.tt-damgali { -webkit-mask-image: var(--tt-doku); mask-image: var(--tt-doku); -webkit-mask-size: 180px 180px; mask-size: 180px 180px; }
.tt-vur { position: absolute; z-index: 32; opacity: .01; will-change: transform, opacity; } .tt-vur > svg { display: block; }
.tt-vur.indi { animation: ttVur .46s cubic-bezier(.5, 0, .9, .5) both; }
@keyframes ttVur { 0% { opacity: 0; transform: translateY(-46px) scale(2.5) rotate(-11deg); } 55% { opacity: 1; } 100% { opacity: 1; transform: none; } }
.tt-vur-halka { position: absolute; z-index: 31; border-radius: 50%; border: 3px solid var(--mur, #C8402B); box-sizing: border-box; opacity: 0; will-change: transform, opacity; } .tt-vur-halka.indi { animation: ttHalka .6s ease-out both; }
@keyframes ttHalka { from { opacity: .55; transform: scale(.72); } to { opacity: 0; transform: scale(1.36); } }`;
const UC = (yon) => `<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${yon < 0 ? 'M17 6l-6 6 6 6M7 6v12' : 'M7 6l6 6-6 6M17 6v12'}"/></svg>`;
const YAPRAK = '<div class="tt-golge-yer"><div class="tt-golge-serit"></div></div><div class="tt-kiv"><div class="tt-sf tt-arka-yuz"><div class="tt-kiv-isik"></div></div></div>';

/**
 * Defteri yere kurar. bekleyen: sırayla kendiliğinden vurulacak duraklar; vuruldu(k) her damgadan sonra, bitti() hepsinden sonra,
 * degisti(n) sayfa yerine oturunca. Döner: { cevir(yön), git(n), hazirla(n), sayfa(), mesgul(), hareketli() (parmak da basılı olabilir), kapat() }
 */
export function defterKur(yer, { damgalar = {}, bekleyen = [], ad = '', toplamKm = 0, doku = MUREKKEP_DOKU, vuruldu = () => {}, bitti = () => {}, degisti = () => {} } = {}) {
  const sakin = azHareket(), gizli = new Set(bekleyen.map(String)), son = SAYFALAR.length - 1;
  let n = bekleyen.length ? Math.max(1, damgaSayfasi(bekleyen[0])) : 0, kapandi = false, mesgul = false, atla = false, vuruyor = false, sur = null, sirada = null;
  yer.style.setProperty('--tt-doku', `url("${doku}")`);
  yer.innerHTML = `<div class="tt-defter" tabindex="0" role="group" aria-roledescription="defter" aria-label="Türkiye Gezi Pasaportu"><div class="tt-defter-arka"></div><div class="tt-defter-yapraklar"></div><div class="tt-sahanlik"><div class="tt-yapraklar"></div></div></div>
    <div class="tt-pager"><button type="button" class="tt-dg" data-ilk aria-label="İlk sayfa">${UC(-1)}</button><button type="button" class="tt-dg" data-geri aria-label="Önceki sayfa">${ikon('sol')}</button><button type="button" class="tt-sayfa-adi" data-tumu><b data-ad>&nbsp;</b><i data-toplam></i></button><button type="button" class="tt-dg" data-ileri aria-label="Sonraki sayfa">${ikon('sag')}</button><button type="button" class="tt-dg" data-son aria-label="Son sayfa">${UC(1)}</button></div>
    <input class="tt-surgu" type="range" tabindex="0" min="0" max="${son}" step="1" aria-label="Sayfa" data-surgu><span class="gizli-metin" aria-live="polite" data-oku>&nbsp;</span>`;
  const $ = (s) => yer.querySelector(s), kutu = $('.tt-defter'), alan = $('.tt-yapraklar').attachShadow({ mode: 'open' }), surgu = $('[data-surgu]'), adi = $('[data-ad]').firstChild, toplam = $('[data-toplam]'), sayiKutu = $('.tt-sayfa-adi'), oku = $('[data-oku]').firstChild;
  alan.innerHTML = `<style>${BICIM}</style>`; toplam.textContent = `/ ${son}`;
  const svg = (i) => sayfaSvg(i, { damgalar, gizli, ad, toplamKm });

  // ---------- Sayfalar: öndeki ve komşuları çizilmiş durur (üst üste, öndeki kapatır)
  const sayfa = new Map();
  function sayfaKur(i) {
    let p = sayfa.get(i);
    if (p) return p;
    const e = document.createElement('div');
    if (i) { e.className = 'tt-kes'; e.innerHTML = `<div class="tt-sf">${svg(i)}</div>`; } else { e.className = 'tt-sf tt-kapak'; e.innerHTML = svg(0); }
    e.style.zIndex = 1; if (i !== n) e.setAttribute('aria-hidden', 'true');
    p = { e, ic: i ? e.firstChild : e }; sayfa.set(i, p); alan.append(e);
    return p;
  }
  // Yaprağın arka yüzü, ışığı ve alttaki sayfaya düşen gölgesi; boş yapraklar uzak sayfaya giderken araya girer
  const yaprakYap = (bos) => {
    const e = document.createElement('div'); e.className = 'tt-yaprak'; e.innerHTML = (bos ? '<div class="tt-kes"><div class="tt-sf tt-bos-sayfa"></div></div>' : '') + YAPRAK; alan.append(e);
    const q = (s) => e.querySelector(s), y = { e, kiv: q('.tt-kiv'), arka: q('.tt-arka-yuz'), isik: q('.tt-kiv-isik'), golge: q('.tt-golge-serit') };
    if (bos) { y.kes = q('.tt-kes'); y.ust = q('.tt-bos-sayfa'); }
    return y;
  };
  const yaprak = yaprakYap(false); let boslar = null;
  const BOSLAR = () => (boslar ??= [yaprakYap(true), yaprakYap(true)]);

  const ne = (i) => (i ? `Sayfa ${i} / ${son}, ${SAYFALAR[i].ad}${SAYFALAR[i].n > 1 ? `, ${SAYFALAR[i].tema}` : ''}` : `Kapak, ${son} sayfa`);
  const sayiYaz = (i) => { sayiKutu.classList.remove('sehir'); sayiKutu.classList.toggle('kapakta', !i); adi.data = i ? String(i) : 'Kapak'; }; // yazı değişir, parça eklenmez
  const adGoster = (i) => { sayiKutu.classList.add('sehir'); adi.data = SAYFALAR[i].ad; };
  const surguYaz = (i) => { surgu.value = i; surgu.style.setProperty('--o', i / son); surgu.setAttribute('aria-valuetext', ne(i)); };
  function adYaz() {
    sayiYaz(n); surguYaz(n); sayiKutu.setAttribute('aria-label', `${ne(n)}. Şehir seç`); oku.data = ne(n);
    $('[data-geri]').disabled = $('[data-ilk]').disabled = n === 0; $('[data-ileri]').disabled = $('[data-son]').disabled = n === son; degisti(n);
  }
  // Sayfa yerine oturdu: öndeki n, kıvrım yok. Komşular sonra, boş anlarda birer birer çizilir
  function otur() {
    const o = sayfaKur(n);
    for (const [i, p] of sayfa) { p.e.style.transform = p.ic.style.transform = ''; p.e.style.opacity = ''; p.e.style.zIndex = p === o ? 4 : 1; if (i === n) p.e.removeAttribute('aria-hidden'); else p.e.setAttribute('aria-hidden', 'true'); }
    for (const y of [yaprak, ...(boslar || [])]) y.e.classList.remove('acik');
    adYaz(); komsular();
  }
  let komsuNo = 0;
  function komsular() {
    clearTimeout(komsuNo);
    const l = [n + 1, n - 1, n + 2].filter((i) => i >= 0 && i <= son);
    const adim = () => {
      if (kapandi) return;
      if (mesgul || sur?.yon) { komsuNo = setTimeout(adim, 120); return; }
      const i = l.find((x) => !sayfa.has(x));
      if (i != null) { sayfaKur(i); komsuNo = setTimeout(adim, 50); return; }
      for (const [x, p] of sayfa) if (Math.abs(x - n) > 2) { p.e.remove(); sayfa.delete(x); }
    };
    komsuNo = setTimeout(adim, 60);
  }
  const kare = () => new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); });

  // ---------- Kıvrım: köşe C = (W, y0) parmakla P'ye taşınır; kat çizgisi CP'nin orta dikmesi. Cilt (x = 0) yerinden kopmasın diye eğim sınırlı.
  function kivir(y, px, py, y0, W, H) {
    px = Math.min(W - 0.5, px);
    const mx = (px + W) / 2, sinir = Math.max(0, ((W - px) * Math.max(0, mx)) / Math.max(y0, H - y0, 1)) * 0.92;
    const dy = Math.max(-sinir, Math.min(sinir, py - y0)), dx = W - px, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = -dy / L, my = y0 + dy / 2;
    const aci = Math.atan2(ny, nx), A = new DOMMatrix().translateSelf(mx, my).rotateSelf((aci * 180) / Math.PI).translateSelf(-B, -B / 2), ters = A.inverse(), md = mx * nx + my * ny;
    const yansi = new DOMMatrix([1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * md * nx, 2 * md * ny]), acik = Math.max(0, Math.min(1, (px + W) / (W * 0.4)));
    y.kes.style.transform = y.kiv.style.transform = A.toString();
    y.ust.style.transform = ters.toString();
    y.arka.style.transform = ters.multiply(yansi).toString();
    y.isik.style.transform = y.golge.style.transform = `translate(${mx}px, ${my}px) rotate(${aci}rad)`;
    y.kiv.style.opacity = acik; y.golge.style.opacity = Math.min(1, dx / 60) * acik; // cilde yatarken söner: bitince ne arka yüz ne gölge birden kaybolur
  }
  const kapakCevir = (o) => { const e = sayfa.get(0).e; e.style.transform = `rotateY(${-178 * o}deg)`; e.style.opacity = o > 0.49 ? 0 : 1; };
  // yon: +1 ileri (sayfa n kalkar, altında hedef), -1 geri (hedef sayfa soldan gelir, altında n). Döner: kapak mı
  function hazirla(yon, hedef = n + yon) {
    const o = sayfaKur(yon > 0 ? n : hedef), a = sayfaKur(yon > 0 ? hedef : n), kapakMi = o === sayfa.get(0);
    for (const p of sayfa.values()) p.e.style.zIndex = p === a ? 4 : 1;
    if (kapakMi) { kapakCevir(yon > 0 ? 0 : 1); o.e.style.zIndex = 9; } else { yaprak.kes = o.e; yaprak.ust = o.ic; kivir(yaprak, yon > 0 ? olcu.W - 1 : -olcu.W, olcu.H * 0.86, olcu.H * 0.86, olcu.W, olcu.H); o.e.style.zIndex = 9; yaprak.e.style.zIndex = 10; yaprak.e.classList.add('acik'); }
    return kapakMi;
  }
  const olcu = { W: 1, H: 1, r: null, al() { this.W = kutu.offsetWidth; this.H = kutu.offsetHeight; this.r = kutu.getBoundingClientRect(); return this; } };
  const egri = (t) => 1 - (1 - t) ** 3;
  // ciz(geçen süre); yeni dokunuş gelirse (atla) hareket hemen biter, hızlı çeviren beklemez
  const akit = (sure, ciz) => new Promise((ok) => {
    let t0 = 0;
    const adim = (t) => { if (kapandi) return ok(); t0 ||= t; const g = atla ? sure : Math.min(sure, t - t0); ciz(g); if (g < sure) requestAnimationFrame(adim); else ok(); };
    requestAnimationFrame(adim);
  });
  async function cevir(yon, hedef = n + yon) {
    if (mesgul || kapandi || hedef < 0 || hedef > son || hedef === n) return;
    mesgul = true; atla = false;
    if (sakin) { n = hedef; otur(); mesgul = false; return; }
    olcu.al(); const { W, H } = olcu, uzak = Math.abs(hedef - n) > 2 && hedef && n, SURE = uzak ? 520 : 600, y0 = H * 0.86;
    if (!sayfa.has(hedef)) { sayfaKur(hedef); if (uzak) BOSLAR(); await kare(); if (kapandi) return; } // yeni çizilen sayfa hareketten önce ekrana hazırlanır
    sayiYaz(hedef); surguYaz(hedef); // sayı dönüş başlarken değişir, geç kalmış durmaz
    const bir = (y, g) => { const o = egri(Math.max(0, Math.min(1, g / SURE))), px = yon > 0 ? W - 1 - (2 * W - 1) * o : -W + 2 * W * o; kivir(y, px, y0 - Math.sin(Math.min(1, (W - px) / (2 * W)) * Math.PI) * H * 0.16, y0, W, H); };
    if (hazirla(yon, hedef)) await akit(SURE, (g) => kapakCevir(yon > 0 ? egri(g / SURE) : 1 - egri(g / SURE)));
    else if (!uzak) await akit(SURE, (g) => bir(yaprak, g));
    else { // uzak sayfa: araya iki boş yaprak girer, arka arkaya döner
      const l = yon > 0 ? [yaprak, ...BOSLAR()] : [...BOSLAR(), yaprak], ARA = 95;
      l.forEach((y, i) => { const z = 6 + 2 * (yon > 0 ? l.length - 1 - i : i); if (y === yaprak) y.kes.style.zIndex = z; y.e.style.zIndex = z + (y === yaprak); bir(y, 0); y.e.classList.add('acik'); });
      await akit(SURE + ARA * 2, (g) => l.forEach((y, i) => bir(y, g - i * ARA)));
    }
    if (kapandi) return;
    n = hedef; mesgul = false; otur(); titret(8);
  }
  const git = (i) => { const h = Math.max(0, Math.min(son, i)); return vuruyor ? Promise.resolve() : cevir(Math.sign(h - n), h); };

  // ---------- Parmakla: sağdan sola ileri, soldan sağa geri
  const ekranYeri = (e) => ({ x: ((e.clientX - olcu.r.left) / olcu.r.width) * olcu.W, y: ((e.clientY - olcu.r.top) / olcu.r.height) * olcu.H });
  const kose = (s) => Math.max(olcu.H * 0.12, Math.min(olcu.H * 0.9, s.y0));
  kutu.addEventListener('pointerdown', (e) => { if (e.button > 0 || vuruyor) return; if (!mesgul) olcu.al(); const q = ekranYeri(e), d = { ...q, x0: q.x, y0: q.y, dx: 0, yon: 0, t: performance.now(), id: e.pointerId }; if (mesgul) { atla = true; sirada = d; } else sur = d; });
  kutu.addEventListener('pointermove', (e) => {
    if (!sur && sirada && !mesgul) { sur = sirada; sirada = null; }
    if (!sur || e.pointerId !== sur.id) return;
    const q = ekranYeri(e), dx = q.x - sur.x0, dy = q.y - sur.y0;
    if (!sur.yon) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
      const yon = dx < 0 ? 1 : -1;
      if (yon > 0 ? n >= son : n <= 0) { sur = null; return; }
      sur.yon = yon; sur.bas = dx; try { kutu.setPointerCapture(e.pointerId); } catch { /* bırakılmış */ }
      if (!sakin) sur.kapak = hazirla(yon);
    }
    sur.x = q.x; sur.dx = dx;
    if (sakin) return;
    const { W, H } = olcu, { yon } = sur, yol = yon > 0 ? Math.max(sur.x0, W * 0.55) : Math.max(W - sur.x0, W * 0.55), g = dx - sur.bas;
    sur.o = Math.max(0, Math.min(1, (Math.abs(g) * (Math.sign(g) === -yon ? 1 : 0)) / yol));
    if (sur.kapak) kapakCevir(yon > 0 ? sur.o * 0.9 : 1 - sur.o * 0.9);
    else { sur.px = yon > 0 ? W - 1 - sur.o * W * 1.72 : -W + sur.o * W * 1.86; sur.py = sur.y0 + dy * 0.9; kivir(yaprak, sur.px, sur.py, kose(sur), W, H); }
  });
  const birak = async (e) => {
    if (sirada?.id === e.pointerId) { if (!sur && !mesgul) sur = sirada; sirada = null; }
    if (!sur || e.pointerId !== sur.id) return;
    const s = sur, { W, H } = olcu; sur = null;
    if (!s.yon) { if (e.type === 'pointerup' && performance.now() - s.t < 350) { if (s.x > W * 0.66) cevir(1); else if (s.x < W * 0.34) cevir(-1); } return; }
    if (sakin) { n += s.yon; otur(); return; }
    const hizli = performance.now() - s.t < 260 && Math.abs(s.dx) > 34, tamam = e.type === 'pointerup' && (hizli || s.o > 0.36), ileri = (s.yon > 0) === tamam, o = s.o || 0;
    mesgul = true; atla = false; if (tamam) { sayiYaz(n + s.yon); surguYaz(n + s.yon); }
    if (s.kapak) { const b = s.yon > 0 ? o * 0.9 : 1 - o * 0.9; await akit(380, (g) => kapakCevir(b + ((ileri ? 1 : 0) - b) * egri(g / 380))); }
    else { const y0 = kose(s), px = s.px ?? (s.yon > 0 ? W - 1 : -W), py = s.py ?? y0, sure = tamam ? 420 : 340; await akit(sure, (g) => { const k = egri(g / sure); kivir(yaprak, px + ((ileri ? -W : W) - px) * k, py + (y0 - py) * k, y0, W, H); }); }
    if (kapandi) return;
    if (tamam) { n += s.yon; titret(8); }
    mesgul = false; otur();
  };
  kutu.addEventListener('pointerup', birak); kutu.addEventListener('pointercancel', birak);
  kutu.addEventListener('keydown', (e) => { if (vuruyor) return; if (e.key === 'ArrowRight') { e.preventDefault(); cevir(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); cevir(-1); } });
  $('[data-geri]').addEventListener('click', () => { if (!vuruyor) cevir(-1); }); $('[data-ileri]').addEventListener('click', () => { if (!vuruyor) cevir(1); });
  $('[data-ilk]').addEventListener('click', () => git(0)); $('[data-son]').addEventListener('click', () => git(son));

  // ---------- Sürgü: çekerken sayının yerinde şehrin adı yazar ve çizgi parmağı izler; sayfa arkadan yetişir (saniyede en çok yedi çizim)
  let surNo = 0, surZaman = 0, adNo = 0;
  const yetis = () => { surNo = 0; if (kapandi || mesgul || vuruyor) return; const i = +surgu.value; if (i === n) return; surZaman = performance.now(); n = i; const o = sayfaKur(i); for (const p of sayfa.values()) p.e.style.zIndex = p === o ? 4 : 1; for (const [x, p] of sayfa) if (x !== i && sayfa.size > 5) { p.e.remove(); sayfa.delete(x); } };
  surgu.addEventListener('input', () => { if (vuruyor || mesgul) { surguYaz(n); return; } const i = +surgu.value; surguYaz(i); adGoster(i); clearTimeout(komsuNo); clearTimeout(adNo); surNo ||= setTimeout(yetis, Math.max(0, 140 - (performance.now() - surZaman))); });
  surgu.addEventListener('change', () => { clearTimeout(surNo); yetis(); if (!mesgul) { otur(); titret(6); } adGoster(n); adNo = setTimeout(() => { if (!kapandi) sayiYaz(n); }, 900); });

  // ---------- Damgalar kendiliğinden vurulur: sayfa açılır, damga iner, mürekkep halkası, hafif sarsıntı ve titreşim
  const bekle = (ms) => new Promise((r) => { setTimeout(r, ms); });
  async function vur() {
    if (!bekleyen.length) return;
    vuruyor = true;
    await bekle(sakin ? 60 : 700);
    for (const k0 of bekleyen) {
      const k = String(k0), hedef = damgaSayfasi(k);
      if (kapandi) return;
      if (hedef < 0) { gizli.delete(k); vuruldu(k); continue; }
      if (n !== hedef) { await cevir(Math.sign(hedef - n), hedef); await bekle(sakin ? 0 : 260); }
      if (kapandi) return;
      const p = sayfa.get(n);
      if (!sakin) {
        const b = olcu.al().W / PW, [x, y, o] = damgaYeri(SAYFALAR[n], k), c = 150 * o * b, yeri = `left:${x * b - c / 2}px;top:${y * b - c / 2}px;width:${c}px;height:${c}px`;
        const el = document.createElement('div'), h = document.createElement('i');
        el.className = 'tt-vur'; el.style.cssText = yeri; el.innerHTML = `<svg viewBox="-75 -75 150 150" width="100%" height="100%" class="tt-damgali" style="font-family:Onest,sans-serif">${damgaCiz(k, tarihYazisi(damgalar[k]))}</svg>`;
        h.className = 'tt-vur-halka'; h.style.cssText = `${yeri};--mur:${damgaRengi(k)}`; alan.append(h, el);
        await kare(); el.classList.add('indi'); await bekle(400); // önce görünmeden çizilir, sonra iner
        if (kapandi) return;
        titret(38); kutu.classList.add('tt-sars'); h.classList.add('indi');
        await bekle(640);
        gizli.delete(k); p.ic.innerHTML = svg(n); await kare(); el.remove(); h.remove(); kutu.classList.remove('tt-sars');
      } else { gizli.delete(k); p.ic.innerHTML = svg(n); titret(30); }
      vuruldu(k);
      await bekle(sakin ? 200 : 360);
    }
    vuruyor = false;
    if (!kapandi) bitti();
  }
  otur(); vur();
  return { cevir, git, hazirla: async (i) => { if (!mesgul && !kapandi && !sayfa.has(i)) { clearTimeout(komsuNo); sayfaKur(i); await kare(); } }, sayfa: () => n, mesgul: () => mesgul || vuruyor, hareketli: () => mesgul || vuruyor || !!sur || !!surNo, kapat: () => { kapandi = true; clearTimeout(komsuNo); clearTimeout(surNo); clearTimeout(adNo); } };
}
