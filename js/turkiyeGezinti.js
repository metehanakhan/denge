// Türkiye turunun gezilen haritası: parmakla her yöne kayar, iki parmakla (ya da çift dokunuşla, düğmeyle, klavyeyle) yakınlaşır.
// Harita SVG'si ekrandan geniş çizilir; hareket sırasında yalnız kaydırılıp büyütülür, parmak kalkınca o yakınlıkta yeniden çizilir.
// Durak resimleri düğmedir: boyları sabit kalır, dokununca onResim(plaka, kutu) çağrılır. Renkler css/turkiyeGezinti.css ve css/turkiye.css.
import { esc, ikon, azHareket, titret } from './ui.js';
import { durak } from './turkiyeRota.js';
import { sahne } from './turkiyeCizim.js';
import { haritaSvg, yolPenceresi, kmYeri } from './turkiyeHarita.js';
import { HARITA, IL } from './turkiyeIller.js';

const iller = Object.values(IL);
const PAY = 0.5, U_EN_YAKIN = 1.25, ESIK = 7, CIFT = 260;
// Küçük yuvarlak resimler <img> olarak konur ve bir kez üretilir: her kaymada sahnenin parçaları yeniden çizilmez
const adres = new Map();
export const kucukResim = (k) => { if (!adres.has(k)) adres.set(k, `data:image/svg+xml,${encodeURIComponent(sahne(durak(k), 'yuvarlak').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" '))}`); return adres.get(k); };
const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
const YERIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.500"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/></svg>';

/**
 * @param {HTMLElement} kutu haritanın kabı (boyu css'te)
 * @param {{ durum: () => { yol: object, km: number, sonraki: object|null, gecilen: Set<number>, etiket: string }, onResim: (k: number|string, kutu: {left:number,top:number,width:number,height:number}|null) => void }} o
 */
export function gezintiKur(kutu, { durum, onResim }) {
  kutu.classList.add('tt-gezinti');
  kutu.innerHTML = `<div class="tt-g-alan" tabindex="0" role="group" data-alan><div class="tt-g-zemin" data-zemin></div><div class="tt-g-pinler" data-pinler></div></div>
    <div class="tt-g-dugmeler"><button type="button" data-yerim aria-label="Bulunduğun yere dön" disabled>${YERIM}</button><span><button type="button" data-yakin aria-label="Yakınlaştır">${ikon('arti')}</button><button type="button" data-uzak aria-label="Uzaklaştır">${ikon('eksi')}</button></span></div>`;
  const alan = kutu.querySelector('[data-alan]'), zemin = kutu.querySelector('[data-zemin]'), pinler = kutu.querySelector('[data-pinler]'), yerim = kutu.querySelector('[data-yerim]');
  let W = 0, H = 0, v = null, cizili = null, d = null, kare = 0, bekci = 0, anim = 0, bitti = false;
  const pin = new Map();
  // Baştaki görünüm: yakınlık yolun boyuna göre, ortada bulunulan yer (alt kenar karta karıştığı için biraz yukarıda)
  const yolYeri = () => { const u = yolPenceresi(d.yol, W, H)[2] / W, [x, y] = kmYeri(d.yol, d.km); return { x, y: y + 34 * u, u }; };
  const uEnUzak = () => Math.max((HARITA.w + 120) / W, (HARITA.h + 60) / H, yolYeri().u); // bütün Türkiye
  // Ekranda her zaman bir il kalsın: denize ya da sınırın dışına kaçan görünüm en yakın ilin çevresine çekilir
  const karada = (q) => {
    let en = q, m = Infinity;
    for (const i of iller) { const a = Math.max(W * q.u * 0.3, i.en * 0.5), b = Math.max(H * q.u * 0.24, i.en * 0.4), x = sinirla(q.x, i.ax - a, i.ax + a), y = sinirla(q.y, i.ay - b, i.ay + b), t = Math.hypot(x - q.x, y - q.y); if (t < m) { m = t; en = { u: q.u, x, y }; if (!t) break; } }
    return en;
  };
  // Ülke ekrandan taşmasın: yakınken kıyıların biraz dışına çıkılır, bütün Türkiye görününce harita ortada durur
  const duzelt = (q) => { const son = uEnUzak(), u = sinirla(q.u, U_EN_YAKIN, son), k = 1 - u / son, y = yolYeri(), m = sinirla((son - u) / Math.max(1e-6, son - y.u), 0, 1); // m: yolun görünümü (kıyı yolu) her zaman sınırın içinde
    const px = Math.max(0, HARITA.w / 2 + 60 - W * u * (0.5 - 0.44 * k), Math.abs(y.x - HARITA.w / 2) * m), py = Math.max(0, HARITA.h / 2 + 40 - H * u * (0.5 - 0.62 * k), Math.abs(y.y - HARITA.h / 2) * m);
    return karada({ u, x: sinirla(q.x, HARITA.w / 2 - px, HARITA.w / 2 + px), y: sinirla(q.y, HARITA.h / 2 - py, HARITA.h / 2 + py) }); };

  const ev = () => duzelt(yolYeri()); // açılış görünümü ve "yerine dön"

  // ---------- Çizim
  function ciz() {
    clearTimeout(bekci); bekci = 0;
    const en = W * (1 + 2 * PAY), boy = H * (1 + 2 * PAY), l = [], u = v.u;
    const gorunen = [v.x - (W * u) / 2, v.y - (H * u) / 2, W * u, H * u];
    zemin.innerHTML = haritaSvg({ pencere: [v.x - (en * u) / 2, v.y - (boy * u) / 2, en * u, boy * u], en, gecilen: d.gecilen, yol: d.yol, km: d.km, sonraki: d.sonraki?.k, gorunen, yerlesim: l,
      engel: [[gorunen[0] + gorunen[2] - 60 * u, gorunen[1] + gorunen[3] - 182 * u, 60 * u, 182 * u]] });
    cizili = { ...v };
    zemin.style.cssText = `width:${en}px;height:${boy}px;left:${(W - en) / 2}px;top:${(H - boy) / 2}px`;
    // Resimler: aynı durağın düğmesi durur, yalnız yeri değişir
    const kalan = new Set(pin.keys());
    for (const q of l) {
      const id = String(q.k); kalan.delete(id);
      let p = pin.get(id);
      if (!p) {
        const el = document.createElement('button'); el.type = 'button'; el.className = 'tt-pin'; el.dataset.durak = id;
        el.innerHTML = `<i class="bag"></i><span><img alt="" decoding="async" draggable="false" src="${kucukResim(q.k)}"></span><em></em><b>${ikon('tamam')}</b>`;
        pinler.append(el); p = { el }; pin.set(id, p);
      }
      p.q = q; p.el.className = `tt-pin${q.gecti ? ' gecti' : ''}${q.diger ? ' diger' : ''}${q.ustte ? ' ustte' : ''}`;
      p.el.querySelector('em').textContent = q.ad; p.el.setAttribute('aria-label', `${q.ad}, ${q.gecti ? 'geldin' : 'henüz gelmedin'}, resmi aç`);
      p.el.style.setProperty('--r', `${q.r.toFixed(1)}px`); p.el.style.setProperty('--dx', `${q.dx.toFixed(1)}px`); p.el.style.setProperty('--dy', `${q.dy.toFixed(1)}px`);
      p.el.style.setProperty('--bu', `${Math.hypot(q.dx, q.dy).toFixed(1)}px`); p.el.style.setProperty('--ba', `${Math.atan2(q.dy, q.dx).toFixed(3)}rad`);
    }
    for (const id of kalan) { const p = pin.get(id); p.el.remove(); pin.delete(id); }
    // Klavye sırası: yolun durakları sırasıyla, sonra ötekiler
    const sira = [...d.yol.d.map(String), ...l.filter((q) => q.diger).map((q) => String(q.k))].filter((k) => pin.has(k));
    if ([...pinler.children].some((e, i) => e.dataset.durak !== sira[i])) { const o = document.activeElement; for (const k of sira) pinler.append(pin.get(k).el); if (pinler.contains(o)) o.focus({ preventScroll: true }); }
    uygula();
  }
  function uygula() {
    kare = 0;
    if (bitti || !cizili) return;
    const s = cizili.u / v.u;
    zemin.style.transform = `translate3d(${((cizili.x - v.x) / v.u).toFixed(2)}px,${((cizili.y - v.y) / v.u).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
    for (const { el, q } of pin.values()) el.style.transform = `translate3d(${((q.x - v.x) / v.u + W / 2).toFixed(2)}px,${((q.y - v.y) / v.u + H / 2).toFixed(2)}px,0)`;
    const e = ev(), uzakta = Math.hypot(e.x - v.x, e.y - v.y) / v.u > 26 || Math.abs(Math.log(e.u / v.u)) > 0.12;
    if (yerim.disabled === uzakta) yerim.disabled = !uzakta;
    kutu.querySelector('[data-yakin]').disabled = v.u <= U_EN_YAKIN * 1.01; kutu.querySelector('[data-uzak]').disabled = v.u >= uEnUzak() * 0.99;
  }
  // Çizilen pay bitmek üzereyse ya da hareket durduysa yeniden çiz
  const disarida = () => { const s = cizili.u / v.u, k = 0.04; return Math.abs((cizili.x - v.x) / v.u) + W / 2 > (W * (1 + 2 * PAY) * s) / 2 - W * k || Math.abs((cizili.y - v.y) / v.u) + H / 2 > (H * (1 + 2 * PAY) * s) / 2 - H * k; };
  function git(q, { hemen = false } = {}) {
    v = duzelt(q);
    if (!cizili || hemen) { ciz(); return; }
    if (!kare) kare = requestAnimationFrame(() => { if (!bitti && disarida() && Math.abs(Math.log(cizili.u / v.u)) < 0.7) ciz(); else uygula(); });
    clearTimeout(bekci); bekci = setTimeout(() => { if (!bitti && !parmak.size && !anim && (cizili.x !== v.x || cizili.y !== v.y || cizili.u !== v.u)) ciz(); }, 140);
  }
  const dur = () => { cancelAnimationFrame(anim); anim = 0; };
  function uc(hedef, sure = 420) { // yumuşak geçiş; hareket azaltıldıysa doğrudan
    dur(); const a = { ...v }, b = duzelt(hedef);
    if (azHareket()) { git(b, { hemen: true }); return; }
    const t0 = performance.now(), adim = (t) => {
      const k = Math.min(1, (t - t0) / sure), e = 1 - (1 - k) ** 3, u = a.u * (b.u / a.u) ** e, m = Math.abs(b.u - a.u) < 1e-6 ? e : (u - a.u) / (b.u - a.u);
      anim = k < 1 ? requestAnimationFrame(adim) : 0; git({ u, x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m }); if (k >= 1) ciz();
    };
    anim = requestAnimationFrame(adim);
  }
  // Ekrandaki (sx, sy) noktasının altındaki yer yerinde kalsın
  const yakinlas = (q, u, sx = W / 2, sy = H / 2, ex = sx, ey = sy) => { const uu = sinirla(u, U_EN_YAKIN, uEnUzak()), mx = q.x + (sx - W / 2) * q.u, my = q.y + (sy - H / 2) * q.u; return { u: uu, x: mx - (ex - W / 2) * uu, y: my - (ey - H / 2) * uu }; };

  // ---------- Parmak
  const parmak = new Map();
  let bas = null, surukle = false, iz = [], yut = false, sonDokunus = 0, dokunus = 0;
  const yer = (e) => { const r = alan.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const orta = () => { const l = [...parmak.values()]; return l.length > 1 ? { x: (l[0].x + l[1].x) / 2, y: (l[0].y + l[1].y) / 2, m: Math.max(24, Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y)) } : { ...l[0], m: 0 }; };
  const yenidenBas = () => { bas = { ...orta(), v: { ...v } }; iz = []; };
  alan.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button) return;
    if (parmak.size >= 2) return;
    const oynuyordu = !!anim; dur(); parmak.set(e.pointerId, yer(e));
    if (parmak.size === 1) { surukle = oynuyordu; yut = oynuyordu; }
    else { surukle = true; for (const id of parmak.keys()) try { alan.setPointerCapture(id); } catch { /* parmak kalkmış */ } }
    yenidenBas();
  });
  alan.addEventListener('pointermove', (e) => {
    if (!parmak.has(e.pointerId)) return;
    parmak.set(e.pointerId, yer(e)); const o = orta();
    if (!surukle) { if (Math.hypot(o.x - bas.x, o.y - bas.y) < ESIK) return; surukle = true; bas.x = o.x; bas.y = o.y; try { alan.setPointerCapture(e.pointerId); } catch { /* parmak kalkmış */ } }
    yut = true; alan.classList.add('suruluyor');
    git(yakinlas(bas.v, o.m && bas.m ? (bas.v.u * bas.m) / o.m : bas.v.u, bas.x, bas.y, o.x, o.y));
    iz.push({ t: performance.now(), x: o.x, y: o.y }); if (iz.length > 8) iz.shift();
  });
  const birak = (e) => {
    if (!parmak.delete(e.pointerId)) return;
    if (parmak.size) { yenidenBas(); return; }
    alan.classList.remove('suruluyor');
    if (!surukle) return;
    setTimeout(() => { if (!parmak.size) yut = false; }, 80); // yalnız bu kaydırmanın ardından gelen dokunuş yutulur
    const t = performance.now(), l = iz.filter((q) => t - q.t < 90), a = l[0], b = l.at(-1);
    let hx = 0, hy = 0; if (a && b && b.t - a.t > 12) { hx = (b.x - a.x) / (b.t - a.t); hy = (b.y - a.y) / (b.t - a.t); }
    if (Math.hypot(hx, hy) < 0.18 || azHareket()) { ciz(); return; }
    // Savrulma: hız yaklaşık yarım saniyede söner
    let son = t; const kay = (z) => { const dt = Math.min(40, z - son); son = z; const f = Math.exp(-dt / 210); git({ u: v.u, x: v.x - hx * dt * v.u, y: v.y - hy * dt * v.u }); hx *= f; hy *= f; anim = Math.hypot(hx, hy) > 0.025 ? requestAnimationFrame(kay) : 0; if (!anim) ciz(); };
    anim = requestAnimationFrame(kay);
  };
  alan.addEventListener('pointerup', birak); alan.addEventListener('pointercancel', birak);
  // Dokunma: resim hemen açılır; ilin üstüne dokununca çift dokunuş (yakınlaşma) beklenir
  alan.addEventListener('click', (e) => {
    if (yut) { yut = false; e.preventDefault(); e.stopPropagation(); return; }
    const p = e.target.closest('[data-durak]');
    if (p) { titret(6); onResim(p.dataset.durak, p.querySelector('span').getBoundingClientRect()); return; }
    if (!e.detail) return;
    const q = yer(e), t = performance.now();
    if (t - sonDokunus < CIFT + 40) { clearTimeout(dokunus); sonDokunus = 0; uc(yakinlas(v, v.u / 1.9, q.x, q.y), 300); return; }
    sonDokunus = t; const il = e.target.closest('[data-il]')?.dataset.il;
    if (il) dokunus = setTimeout(() => { if (!bitti) onResim(il, { left: e.clientX - 18, top: e.clientY - 18, width: 36, height: 36 }); }, CIFT);
  });
  alan.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); dur(); const q = yer(e); git(yakinlas(v, v.u * Math.exp(sinirla(e.deltaY, -60, 60) * 0.009), q.x, q.y)); }, { passive: false });
  alan.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (k) { e.preventDefault(); uc({ u: v.u, x: v.x + k[0] * W * 0.3 * v.u, y: v.y + k[1] * H * 0.3 * v.u }, 220); }
    else if (e.key === '+' || e.key === '=') uc(yakinlas(v, v.u / 1.6), 240); else if (e.key === '-') uc(yakinlas(v, v.u * 1.6), 240); else if (e.key === '0') uc(ev());
  });
  // Klavyeyle ekran dışındaki resme gelince harita oraya kayar
  pinler.addEventListener('focusin', (e) => { const p = pin.get(e.target.closest('[data-durak]')?.dataset.durak); if (!p || parmak.size || !e.target.matches(':focus-visible')) return; const x = (p.q.x - v.x) / v.u + W / 2 + p.q.dx, y = (p.q.y - v.y) / v.u + H / 2 + p.q.dy; if (x < 24 || y < 24 || x > W - 24 || y > H - 60) uc({ u: v.u, x: p.q.x, y: p.q.y }, 260); });
  kutu.addEventListener('click', (e) => {
    if (e.target.closest('[data-yerim]')) { titret(6); uc(ev()); alan.focus({ preventScroll: true }); }
    else if (e.target.closest('[data-yakin]')) uc(yakinlas(v, v.u / 1.7), 260); else if (e.target.closest('[data-uzak]')) uc(yakinlas(v, v.u * 1.7), 260);
  });

  function olc() { const r = alan.getBoundingClientRect(); if (!r.width || !r.height) return false; const degisti = Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1; W = r.width; H = r.height; return degisti; }
  /** Yeni adım, yeni yol ya da yeni boy: yol değiştiyse baştaki görünüme döner, yoksa bakılan yer korunur */
  function guncelle() {
    const once = d?.yol.id, basta = !v || yerim.disabled; d = durum(); alan.setAttribute('aria-label', `${d.etiket} Oklarla gez, artı ve eksiyle yakınlaş.`);
    olc(); if (!W) return;
    dur(); if (basta || once !== d.yol.id) v = ev(); v = duzelt(v); ciz();
  }
  const goz = new ResizeObserver(() => { if (olc() && d) { v = !v || yerim.disabled ? ev() : v; v = duzelt(v); ciz(); } });
  goz.observe(alan); guncelle();
  return { guncelle, yerineDon: () => uc(ev()), gorunum: () => ({ ...v, W, H }), kapat: () => { bitti = true; goz.disconnect(); dur(); cancelAnimationFrame(kare); clearTimeout(bekci); clearTimeout(dokunus); } };
}
