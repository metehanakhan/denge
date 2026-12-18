// 120/hareket: ortak, küçük hareket yardımcıları (tembel yüklenir; ui.js alt sayfada çağırır).
// Kural: yalnız transform ve opacity; will-change yalnız hareket anında; hareket azaltılmışsa sonuç anında.
const azalt = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const YAY = 'cubic-bezier(.32, 1.28, .52, 1)';
export const KAPA_ESIK = 90; // px: bu kadar aşağı çekilen sayfa kapanır
export const FIRLAT_HIZ = 0.55; // px/ms: kısa ama hızlı aşağı fırlatma da kapatır

// Kapanma kararı (saf işlev; tests/hareket.test.mjs): yeterince çekildi ya da hızla aşağı fırlatıldı
export function kapansinMi(dy, hiz) { return dy > KAPA_ESIK || (dy > 24 && hiz > FIRLAT_HIZ); }
// Yukarı çekişte lastik direnci: sayfa en çok ~40 px yukarı esner
export const lastik = (dy) => (dy >= 0 ? dy : -40 * (1 - Math.exp(dy / 80)));

// Alt sayfa: tutamaktan ya da başlıktan sürükleyerek kapanır. Parmağı birebir izler (sürüklerken geçiş yok), bırakınca
// ya yaylı yerine döner ya da bulunduğu yerden aşağı kayıp kapanır. 119'a kadar sürüklerken CSS geçişi (320 ms) açık
// kaldığından sayfa parmağın gerisinden geliyordu; bırakınca da önce yerine sıçrayıp sonra kapanıyordu.
export function sayfaSurukle(kok, sayfa, kapat) {
  if (!sayfa || sayfa.dataset.surukle) return;
  sayfa.dataset.surukle = '1';
  const tutamaklar = [sayfa.querySelector('.sayfa-tutamak'), sayfa.querySelector('.sayfa-bas')].filter(Boolean);
  let d = null;
  const basla = (e) => {
    if (e.touches?.length > 1 || kok.classList.contains('kapaniyor')) return;
    if (e.target.closest?.('button, a, input, select, textarea')) return;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    d = { y0: y, dy: 0, iz: [{ y, t: performance.now() }], basladi: false };
  };
  const kay = (e) => {
    if (!d) return;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const dy = y - d.y0;
    if (!d.basladi) {
      if (Math.abs(dy) < 4) return;
      d.basladi = true;
      sayfa.style.transition = 'none'; sayfa.style.willChange = 'transform';
    }
    d.dy = dy;
    d.iz.push({ y, t: performance.now() }); if (d.iz.length > 6) d.iz.shift();
    sayfa.style.transform = `translateY(${lastik(dy).toFixed(1)}px)`;
  };
  const bit = () => {
    if (!d) return;
    const { dy, iz, basladi } = d; d = null;
    if (!basladi) return;
    const a = iz[0], b = iz.at(-1);
    const hiz = b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0;
    sayfa.style.willChange = '';
    if (kapansinMi(dy, hiz)) {
      // Bulunduğu yerden aşağı: satır içi dönüşüm kalkar, sınıfın translateY(100%)'ü geçişle gelir (aynı karede)
      const kalan = Math.max(120, Math.min(200, ((sayfa.offsetHeight - dy) / Math.max(0.8, hiz)) | 0));
      sayfa.style.transition = azalt() ? 'none' : `transform ${kalan}ms cubic-bezier(.2, .7, .3, 1)`;
      sayfa.style.transform = '';
      kapat();
      return;
    }
    sayfa.style.transition = azalt() ? 'none' : `transform 420ms ${YAY}`;
    sayfa.style.transform = '';
    const temizle = () => { if (!kok.classList.contains('kapaniyor')) sayfa.style.transition = ''; };
    sayfa.addEventListener('transitionend', temizle, { once: true });
    setTimeout(temizle, 480);
  };
  for (const t of tutamaklar) {
    t.addEventListener('touchstart', basla, { passive: true });
    t.addEventListener('touchmove', kay, { passive: true });
    t.addEventListener('touchend', bit);
    t.addEventListener('touchcancel', bit);
  }
}

// cubic-bezier(x1, y1, x2, y2) eğrisini JS işlevine çevirir (rAF ile sürülen hareketler CSS eğrileriyle aynı yolu izlesin)
export function egri(css) {
  const m = /cubic-bezier\(([^)]+)\)/.exec(css || '');
  const [x1, y1, x2, y2] = m ? m[1].split(',').map(Number) : [0.2, 0.8, 0.2, 1];
  const b = (t, a, c) => 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (b(t, x1, x2) < x) lo = t; else hi = t; }
    return b(t, y1, y2);
  };
}
// Sohbet perdesi (120/hareket): daire, her karede TOPUN o anki merkezinde büyür ya da küçülür. 119'a kadar daire hep
// köşede açılıp kapanıyordu; top köşede değilken (şeritten açılış) ya da kapanışta başlıktan köşeye uçarken ekranda
// topun yanında ikinci bir daire görünüyordu (kare denetimi: 7 kare, 135 px uzak). Arka planda kare gelmezse süre
// dolunca biter. Bitince satır içi clip-path kalkar (açık panelde kırpma yok).
export function perdeSur(el, { r0, r1, ms, egriCss, merkez, birak = true }) {
  if (azalt() || !el) { if (el && birak) el.style.clipPath = ''; return Promise.resolve(); }
  const e = egri(egriCss);
  return new Promise((coz) => {
    let t0 = 0, bitti = false;
    const son = () => { if (bitti) return; bitti = true; if (birak) el.style.clipPath = ''; coz(); };
    const yaz = (x) => { const m = merkez(); el.style.clipPath = `circle(${Math.max(0, r0 + (r1 - r0) * e(x)).toFixed(1)}px at ${m.x.toFixed(1)}px ${m.y.toFixed(1)}px)`; };
    const adim = (t) => {
      if (bitti) return;
      if (!t0) t0 = t;
      const x = Math.min(1, (t - t0) / ms);
      yaz(x);
      if (x < 1 && el.isConnected) requestAnimationFrame(adim); else son();
    };
    yaz(0);
    requestAnimationFrame(adim);
    setTimeout(() => { if (!bitti) { yaz(1); son(); } }, ms + 1500);
  });
}
