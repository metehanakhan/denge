// Türkiye turunu ilk kez açana amacını anlatan dört ekran. Yazılar YAZI'da. Sonuncusu neyin beklediğini söylemez: ne yazıda ne ekran okuyucuda.
import { store } from './store.js';
import { azHareket, titret } from './ui.js';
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

// 81 ilin resmi tek haritada; üstte ve altta yedi ilin büyük resmi. Resimler hazır tek dosyadadır (tools/tanitim-iller.mjs), harita temaya göre çizilir
export const UNLU = [[34, 76, 122, 45], [67, 206, 88, 53], [61, 336, 122, 42], [35, 50, 424, 37], [20, 146, 450, 40], [50, 254, 450, 40], [49, 356, 424, 41]];
function butun() {
  const E = 404, u = (HARITA.w + 20) / E;
  return ust(`<defs><radialGradient id="tn-isik"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse class="tn-hale" cx="206" cy="280" rx="300" ry="220" fill="url(#tn-isik)"/>
    <svg x="4" y="160" width="${E}" height="240" overflow="visible">${haritaSvg({ pencere: [-10, HARITA.h / 2 - 120 * u, E * u, 240 * u], en: E, adlar: '', sus: false, kal: 7 })}</svg>
    <image href="img/tanitim/iller.webp" x="0" y="20" width="412" height="480"/>${UNLU.map(([p, x, y, r]) => `<text class="tn-ad" x="${x}" y="${y + r + 19}">${IL[p].ad}</text>`).join('')}`);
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
/** Kartlar il hikâyesi gibi gezilir (js/turkiyeHikaye.js ile aynı ölçüler): sağa dokun ileri, sola dokun geri, parmakla kaydır; kendiliğinden ilerlemez.
    sayfa: açılacak ekran; kaldi(n): yarıda kapatılınca hangi ekranda kaldığı; bagla(): adım sayımı kapalıysa ilk ekrandaki düğme, var olan bağlama ekranına götürür; tekrar: "nasıl çalışır"dan açıldı; bitince(): son düğme */
export function tanitimAc({ sayfa = 0, tekrar = false, bagla = null, bitince = () => {}, kaldi = () => {} } = {}) {
  const c = gezginCinsi(store.get()), SON = YAZI.length - 1; let n = -1, bitti = false, isit = 0;
  const dip = (i) => (i === SON ? `<button type="button" class="tt-dugme" data-bitir>${tekrar ? 'Tamam' : 'Başlangıcımı seç'}</button>` : bagla && !i ? '<button type="button" class="tn-bagla" data-bagla>Adım sayımını aç</button>' : '<span class="tn-ipucu" aria-hidden="true">Dokun ya da kaydır</span>');
  const kartIc = ([b, y], i) => `<article class="tn-kart" data-kart="${i}"><div class="tn-resim"></div><div class="tn-yazi"><h1 class="karsilama">${b}</h1><p>${y}</p></div><div class="tn-dip">${dip(i)}</div></article>`;
  const k = kat({ ad: 'Türkiye turu', baslik: ' ', sinif: 'tn', onKapat: () => { clearTimeout(isit); kaydir.dur(); goz.disconnect(); if (!bitti) kaldi(n); }, sag: '<button type="button" class="tn-gec" data-gec>Geç</button>',
    ic: `<div class="tn-cubuk" aria-hidden="true">${YAZI.map(() => '<i><b></b></i>').join('')}</div><div class="tn-serit">${YAZI.map(kartIc).join('')}</div><div class="tn-gezin"><button type="button" data-geriye>Önceki kart</button><button type="button" data-ileri>Sonraki kart</button></div><p class="sr-only" aria-live="polite" data-duyur></p>` });
  const $ = (s) => k.el.querySelector(s), serit = $('.tn-serit'), kartlar = [...k.el.querySelectorAll('.tn-kart')], cubuk = [...k.el.querySelectorAll('.tn-cubuk b')];
  const doldur = (i) => { const r = kartlar[i]?.firstElementChild; if (r && !r.firstChild) r.innerHTML = SAHNE[i](c); };
  // p: şeridin yeri (0–3, kesirli); üstteki çubuklar da onunla ilerler. sol: dokununca kart kaymaz, [önceki, yeni] birbirine söner. Yalnız transform ve opacity değişir
  const yerles = (p, sol = null) => {
    kartlar.forEach((x, i) => { const d = i - p, g = sol ? sol.includes(i) : Math.abs(d) < 1; x.style.visibility = g ? 'visible' : 'hidden'; x.style.opacity = sol && g ? Math.max(0, 1 - Math.abs(d)).toFixed(3) : ''; x.style.transform = sol ? 'none' : `translate3d(${(d * 100).toFixed(3)}%,0,0)`;
      const q = sol && g ? Math.abs(i - sol[0] ? 1 - (p - sol[0]) / (sol[1] - sol[0]) : (p - sol[0]) / (sol[1] - sol[0])) : 0, yz = q ? Math.max(0, 1 - q / 0.42).toFixed(3) : ''; for (const e of [x.children[1], x.children[2]]) e.style.opacity = yz; }); // eski yazı söner, yenisi ondan sonra belirir: başlıklar üst üste binmez
    const q = Math.min(SON, Math.max(0, p)); cubuk.forEach((b, i) => { b.style.transform = `scaleX(${Math.min(1, Math.max(0, q - i + 1)).toFixed(3)})`; }); k.el.dataset.gece = q > SON - 0.5 ? '1' : '';
  };
  function sec(i) { // gidilecek kart belli oldu: düğmeler ve ekran okuyucu ona geçer
    if (i === n) return; const ilk = n < 0; n = i; k.el.dataset.n = i; kartlar.forEach((x, j) => { x.inert = j !== i; });
    $('[data-gec]').hidden = i === SON; $('[data-geriye]').disabled = !i; $('[data-ileri]').disabled = i === SON; if (!ilk) $('[data-duyur]').textContent = `${i + 1}/${SON + 1}. ${YAZI[i][0]}. ${YAZI[i][1]}`;
    clearTimeout(isit); isit = setTimeout(() => { doldur(i + 1); doldur(i - 1); }, ilk ? 260 : 60); // komşular hazır dursun ki kaydırırken boş görünmesin
  }
  const kaydir = kaydirici(serit, { son: SON, yerles, basla: () => { doldur(n - 1); doldur(n + 1); }, sec: (i) => { doldur(i); sec(i); } });
  const goz = new ResizeObserver(() => kaydir.olc()); goz.observe(serit);
  const son = () => { if (bitti) return; bitti = true; k.kapat(); bitince(); };
  $('[data-ileri]').addEventListener('click', () => kaydir.gec(n + 1)); $('[data-geriye]').addEventListener('click', () => kaydir.gec(n - 1)); $('[data-bitir]').addEventListener('click', son); $('[data-gec]').addEventListener('click', son);
  k.el.addEventListener('keydown', (e) => { const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (y) { e.preventDefault(); kaydir.gec(n + y); } });
  $('[data-bagla]')?.addEventListener('click', bagla); kaydir.koy(sayfa); return k;
}

const KENAR = 22, KILIT = 10, HIZLI = 0.3, PAY = 0.2, SOL = 0.32, SOLMA = 220; // px, px, px/ms, enin payı, soldaki geri bölgesi, ms
/** Dokun ve kaydır: kart parmağı birebir izler, bırakınca yay gibi oturur. Kenardan başlayan kaydırma telefonun geri hareketine, dikey hareket
    sayfaya bırakılır. Düğmeye dokunmak kart çevirmez. yerles(p, sol): kartların yeri; sec(i): gidilecek kart */
export function kaydirici(el, { son, yerles, sec, basla = () => {} }) {
  let p = 0, hedef = 0, W = 1, kare = 0, soluyor = false, el1 = null, yut = false;
  const olc = () => { W = el.clientWidth || 1; }, dur = () => { cancelAnimationFrame(kare); kare = 0; soluyor = false; }, ciz = (q) => { p = q; yerles(q); }, koy = (i) => { dur(); hedef = i; sec(i); ciz(i); };
  // Kritik sönümlü yay: parmağın hızıyla başlar, hedefi aşmaz
  function otur(i, hiz = 0) {
    hedef = i; dur(); sec(i); if (azHareket() || Math.abs(p - i) < 1e-4) { ciz(i); return; }
    let x = p - i, v = hiz, once = 0; const w = 0.0155; // 1/ms
    const adim = (t) => { const dt = once ? Math.min(34, t - once) : 16; once = t; const b = v + w * x, e = Math.exp(-w * dt), y = (x + b * dt) * e; v = (b - w * (x + b * dt)) * e; if (Math.sign(y) !== Math.sign(x) || (Math.abs(y) * W < 0.4 && Math.abs(v) * W < 0.02)) { kare = 0; ciz(i); return; } x = y; ciz(i + x); kare = requestAnimationFrame(adim); };
    kare = requestAnimationFrame(adim);
  }
  /** Dokunma, düğme ve ok tuşu: iki kart birbirine söner */
  function gec(i) {
    if (i < 0 || i > son || (i === hedef && !kare)) return; const a = hedef; koy(a); if (azHareket()) { koy(i); return; }
    hedef = i; sec(i); soluyor = true; let bas = 0; const adim = (t) => { bas ||= t - 16; const k = Math.min(1, (t - bas) / SOLMA); if (k === 1) { dur(); ciz(i); return; } p = a + (i - a) * (k * k * (3 - 2 * k)); yerles(p, [a, i]); kare = requestAnimationFrame(adim); }; kare = requestAnimationFrame(adim);
  }
  const uc = (q) => (q < 0 ? q * 0.26 : q > son ? son + (q - son) * 0.26 : q), ucTers = (q) => (q < 0 ? q / 0.26 : q > son ? son + (q - son) / 0.26 : q); // ilk ve son kartta hafif direnç
  const tut = (id) => { try { el.setPointerCapture(id); } catch { /* parmak kalkmış */ } };
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => {
    yut = false; if (el1 || !e.isPrimary || (e.pointerType === 'mouse' && e.button)) return; olc();
    el1 = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, kenar: e.pointerType !== 'mouse' && (e.clientX < KENAR || e.clientX > innerWidth - KENAR), dugme: !!e.target.closest('button'), kilit: false, iz: [], n: hedef };
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== el1?.id) return; const dx = e.clientX - el1.x, dy = e.clientY - el1.y;
    if (!el1.kilit) { if (Math.hypot(dx, dy) < KILIT) return; if (el1.kenar || Math.abs(dx) < Math.abs(dy)) { el1 = null; return; } if (kare) { if (soluyor) koy(hedef); else dur(); } basla(); Object.assign(el1, { kilit: true, x: e.clientX, p: ucTers(p) }); yut = true; tut(e.pointerId); }
    el1.iz.push([e.timeStamp, e.clientX]); if (el1.iz.length > 12) el1.iz.shift(); ciz(uc(el1.p - (e.clientX - el1.x) / W));
  });
  const birak = (e) => {
    if (e.pointerId !== el1?.id) return; const q = el1, tamam = e.type === 'pointerup'; el1 = null;
    if (!q.kilit) { if (tamam && !q.dugme && e.timeStamp - q.t < 420) { const i = hedef + (e.clientX < W * SOL ? -1 : 1); if (i >= 0 && i <= son) { titret(5); gec(i); } } return; }
    setTimeout(() => { yut = false; }, 60);
    const l = q.iz.filter(([t]) => e.timeStamp - t < 90), a = l[0], b = l.at(-1), h = tamam && a && b[0] - a[0] > 8 ? -(b[1] - a[1]) / (b[0] - a[0]) : 0, d = p - q.n; // h: px/ms, sola kaydırma artı
    let i = q.n; if (tamam && (Math.abs(d) > PAY || (Math.abs(d) * W > 14 && h * d > 0 && Math.abs(h) > HIZLI)) && !(h * d < 0 && Math.abs(h) > HIZLI)) i = q.n + Math.sign(d); // geri savurursa vazgeçmiştir
    otur(Math.min(son, Math.max(0, i)), h / W);
  };
  el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak); // hareketi telefon alırsa kart yerine döner
  el.addEventListener('click', (e) => { if (yut) { yut = false; e.preventDefault(); e.stopPropagation(); } }, true); el.addEventListener('dragstart', (e) => e.preventDefault());
  olc(); return { olc, dur, koy, gec };
}
