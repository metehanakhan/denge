// Sohbet ekranının küçük etkileşim parçaları (118/ekran; docs/tasarim/MEBRA.md §3): uzun basma, açılır menü (uzun basma,
// "Diğer" ve başlık menüsü aynı bileşen), beğeni teşekkürü (küçük parçacıklar), sohbette arama vurgusu ve sesli okuma
// (speechSynthesis, yalnız cihazdaki Türkçe ses). Yalnız transform / opacity (geçişte filter, bitince kalkar); hareket
// azaltılmışsa sonuç hemen görünür. Metinler textContent; satır içi stil yok (konum CSSOM ile).
import { azHareket, titret } from './ui.js';
import { el } from './mebraKart.js';
import { eslesmeAraliklari, trSesi } from './mebraCanli.js';

const azalt = () => azHareket();

// ---------- Uzun basma: dokunmatikte 450 ms (10 px'ten çok kayarsa iptal); farede sağ tık ----------
export function uzunBas(hedef, fn, { ms = 450 } = {}) {
  let z = null, x0 = 0, y0 = 0, son = 0;
  const ac = (x, y) => { if (performance.now() - son < 700) return; son = performance.now(); fn({ x, y }); };
  const iptal = () => { clearTimeout(z); z = null; hedef.classList.remove('basili'); };
  hedef.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    x0 = e.clientX; y0 = e.clientY;
    hedef.classList.add('basili');
    z = setTimeout(() => { z = null; hedef.classList.remove('basili'); titret(8); ac(x0, y0); }, ms);
  });
  hedef.addEventListener('pointermove', (e) => { if (z && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) iptal(); }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) hedef.addEventListener(t, iptal);
  // Android Chrome uzun basmada da contextmenu gönderir: aynı açılış iki kez sayılmaz
  hedef.addEventListener('contextmenu', (e) => { e.preventDefault(); iptal(); ac(e.clientX, e.clientY); });
}

// ---------- Açılır menü: role="menu", oklarla gezilir, Esc ve dışarı dokunuş kapatır; odak açana döner ----------
let acikMenu = null;
export const menuKapat = () => acikMenu?.kapat();
/**
 * @param {{ kok: Element, nokta?: {x:number,y:number}, dayanak?: Element, ogeler: Array<{ad:string, ikon?:string, fn:Function, secili?:boolean}>, etiket: string, acan?: Element }} o
 */
export function menuAc({ kok, nokta = null, dayanak = null, ogeler, etiket, acan = null }) {
  menuKapat();
  const perde = el('div', 'mb-menu-perde');
  const m = el('div', 'mb-menu');
  m.setAttribute('role', 'menu');
  m.setAttribute('aria-label', etiket);
  const dugmeler = ogeler.map((o) => {
    const b = el('button', 'mb-menu-oge'); b.type = 'button';
    b.setAttribute('role', o.secili == null ? 'menuitem' : 'menuitemcheckbox');
    if (o.secili != null) b.setAttribute('aria-checked', String(!!o.secili));
    if (o.ikon) b.insertAdjacentHTML('beforeend', o.ikon);
    b.append(el('span', '', o.ad));
    if (o.secili != null) b.append(el('span', `mb-menu-anahtar${o.secili ? ' acik' : ''}`));
    b.tabIndex = -1;
    b.addEventListener('click', () => { kapat(false); o.fn(); });
    m.append(b);
    return b;
  });
  kok.append(perde, m);
  acan?.setAttribute('aria-expanded', 'true');
  // Konum: dokunulan noktanın yanında (ya da dayanağın altında), ekranın içinde kalır
  const r = m.getBoundingClientRect();
  const d = dayanak?.getBoundingClientRect();
  let x = d ? d.right - r.width : (nokta?.x ?? innerWidth / 2) - r.width / 2;
  let y = d ? d.bottom + 6 : (nokta?.y ?? innerHeight / 2) + 12;
  if (y + r.height > innerHeight - 12) y = Math.max(12, (d ? d.top - 6 : nokta?.y ?? innerHeight / 2) - r.height - 12);
  x = Math.min(Math.max(12, x), innerWidth - r.width - 12);
  m.style.left = `${Math.round(x)}px`; m.style.top = `${Math.round(y)}px`;
  const ox = Math.min(r.width, Math.max(0, (d ? d.right - 22 : nokta?.x ?? x) - x)), oy = d || (nokta && nokta.y < y) ? 0 : r.height;
  m.style.transformOrigin = `${Math.round(ox)}px ${oy}px`;
  if (!azalt()) {
    m.animate([{ opacity: 0, transform: 'scale(.9)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1.15)' });
    dugmeler.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: 40 + i * 30, easing: 'ease-out', fill: 'backwards' }));
  }
  const odak = (i) => dugmeler[(i + dugmeler.length) % dugmeler.length]?.focus();
  m.addEventListener('keydown', (e) => {
    const i = dugmeler.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); odak(i + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); odak(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); odak(0); } else if (e.key === 'End') { e.preventDefault(); odak(-1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(true); } else if (e.key === 'Tab') { e.preventDefault(); kapat(true); }
  });
  perde.addEventListener('pointerdown', (e) => { e.preventDefault(); kapat(false); });
  odak(0);
  let kapandi = false;
  function kapat(odakGeri = true) {
    if (kapandi) return;
    kapandi = true; acikMenu = null;
    acan?.setAttribute('aria-expanded', 'false');
    perde.remove();
    if (odakGeri) acan?.focus?.({ preventScroll: true });
    if (azalt()) { m.remove(); return; }
    m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).finished.then(() => m.remove(), () => m.remove());
  }
  acikMenu = { kapat, m };
  return acikMenu;
}

// ---------- Beğeni teşekkürü: düğmeden altı küçük renkli nokta saçılır (yalnız transform / opacity) ----------
const RENK = ['#FF8D6A', '#D07BFF', '#7FB8FF', '#FFC66B', '#3DD68C', '#FF6B4A'];
export function tesekkur(dugme) {
  if (azalt() || !dugme?.isConnected) return;
  const kap = el('span', 'mb-parca-kap'); kap.setAttribute('aria-hidden', 'true');
  dugme.append(kap);
  const n = 7;
  const l = [];
  for (let i = 0; i < n; i++) {
    const p = el('i', 'mb-parca');
    p.style.setProperty('--r', RENK[i % RENK.length]);
    kap.append(p);
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.5;
    const r = 16 + Math.random() * 8;
    l.push(p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${(Math.cos(a) * r).toFixed(1)}px, ${(Math.sin(a) * r).toFixed(1)}px) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${(Math.cos(a) * r * 1.25).toFixed(1)}px, ${(Math.sin(a) * r * 1.25 + 4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished);
  }
  Promise.all(l).then(() => kap.remove(), () => kap.remove());
}

// ---------- Arama vurgusu: metin düğümleri + <mark>; geri almada özgün metin aynen yazılır ----------
export function vurgula(hedef, metin, sorgu) {
  const ar = eslesmeAraliklari(metin, sorgu);
  hedef.replaceChildren();
  let i = 0;
  for (const [b, s] of ar) {
    if (b > i) hedef.append(document.createTextNode(metin.slice(i, b)));
    hedef.append(el('mark', 'mb-bul', metin.slice(b, s)));
    i = s;
  }
  if (i < metin.length) hedef.append(document.createTextNode(metin.slice(i)));
  return ar.length;
}

// ---------- Sesli okuma: yalnız cihazdaki Türkçe ses (localService); yoksa ses null, düğmeler gizli ----------
export function okuyucu(w = globalThis) {
  const ss = w.speechSynthesis;
  if (!ss || !w.SpeechSynthesisUtterance) return null;
  let ses = null;
  try { ses = trSesi(ss.getVoices()); } catch { ses = null; }
  const izleyen = new Set();
  const yenile = () => { let y = null; try { y = trSesi(ss.getVoices()); } catch { y = null; } if (y !== ses) { ses = y; izleyen.forEach((f) => f(ses)); } };
  ss.addEventListener?.('voiceschanged', yenile);
  let simdiki = null;
  return {
    get ses() { return ses; },
    degisince(f) { izleyen.add(f); return () => izleyen.delete(f); },
    oku(metin, { bitti } = {}) {
      try { ss.cancel(); } catch { /* yok */ }
      if (!ses || !metin) return false;
      const u = new w.SpeechSynthesisUtterance(String(metin).replace(/ /g, ' '));
      u.voice = ses; u.lang = ses.lang; u.rate = 1;
      simdiki = u;
      u.onend = u.onerror = () => { if (simdiki === u) simdiki = null; bitti?.(); };
      ss.speak(u);
      return true;
    },
    dur() { simdiki = null; try { ss.cancel(); } catch { /* yok */ } },
    birak() { this.dur(); izleyen.clear(); ss.removeEventListener?.('voiceschanged', yenile); },
  };
}
