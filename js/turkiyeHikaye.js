// Türkiye turunda bir ilin hikâyesi: haritadaki resme dokununca tam ekran açılır; ilin ana yeri, sonra gezi yerleri sırayla geçer.
// Dokun: sağ ileri, sol geri; yana kaydır; basılı tut: bekler; aşağı çek: kapanır. Son resimden sonra yoldaki sıradaki il gelir.
// Yalnız gösterir: damga burada vurulmaz (turkiyeRota.js, varınca). Gezi yerlerinin listesi ve çizimleri turkiyeGezi*.js'ten okunur.
import { store, anahtar } from './store.js';
import { esc, sayi, ondalik, ikon, azHareket, titret } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { YOLLAR, turDurumu, durak, durakAdi, yolBul, yonelme } from './turkiyeRota.js';
import { sahneAdresi, altRenk } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { geziYukle, cizimYok, YOK_YAZI } from './turkiyeGezi.js';
import { sehirDurumu } from './turkiyeGeziHesap.js';

const SURE = 6500;
const tarihYaz = (t) => t.split('-').reverse().join('.');
const kmYaz = (x) => (x >= 10 ? sayi(Math.ceil(x)) : ondalik(Math.max(0.1, Math.ceil(x * 10) / 10)));

/** Bir ilin sayfaları: [{ d: çizilecek yer, ad, durum, cumle, geldin }]; ilki ilin haritadaki resmi */
export function hikayeSayfalari(s, k, bugun = anahtar()) {
  const T = s.turkiye || {}, x = durak(k), g = GEZI_IL[k], t = turDurumu(s, bugun), dr = t?.yol.duraklar.find((q) => String(q.k) === String(k)), damga = T.damga?.[k];
  const yol = YOLLAR.find((y) => y.id !== t?.yol.id && y.d.some((q) => String(q) === String(k)));
  const durum = damga ? `${tarihYaz(damga)} tarihinde geldin` : dr && t.km < dr.km ? `${yonelme(durakAdi(dr.k, t.yol))} ~${sayi(Math.max(1, Math.ceil(dr.km - t.km)))} km kaldı` : yol ? `${yol.ad} yolunda seni bekliyor`.replace('yolu yolunda', 'yolunda') : 'Yolda seni bekliyor';
  const l = [{ d: x, ad: g?.ana || x.yer, durum, cumle: x.cumle || '', geldin: !!damga }];
  if (g) for (const y of sehirDurumu(s, +k).yerler) l.push({ d: GEZI_YER[y.id], ad: GEZI_YER[y.id].ad, durum: y.tarih ? `${tarihYaz(y.tarih)} tarihinde gezdin` : damga && y.kalan ? `${kmYaz(y.kalan)} km sonra burada olacaksın` : damga ? 'Sıradaki yerlerden biri' : `${yonelme(x.ad)} varınca açılır`, cumle: GEZI_YER[y.id].cumle || '', geldin: !!y.tarih });
  return l;
}
// Sahne resmi: tek <img>; çözülünce hazırdır. Parmak haritadaki resme değince (hikayeIsit) önceden başlar
const isinan = new Map();
const resim = (d) => { const img = new Image(); img.className = 'tt-sahne'; img.alt = ''; img.draggable = false; img.src = sahneAdresi(d, 'hikaye'); return { img, hazir: img.decode().catch(() => {}) }; };
export function hikayeIsit(k) { const a = String(k); if (isinan.has(a) || !durak(k)) return; isinan.clear(); isinan.set(a, resim(durak(k))); }

/**
 * @param {string|number} k il plakası ya da 'tuz'
 * @param {{ kutu?: {left:number,top:number,width:number,height:number}|null, nereye?: (il: string) => DOMRect|null, onKapat?: () => void }} o
 *   kutu: dokunulan resmin yeri (oradan büyür); nereye: kapanırken o ilin resmi ekrandaysa yeri (oraya küçülür)
 */
export async function hikayeAc(k, { kutu = null, nereye, onKapat } = {}) {
  hikayeIsit(k); await Promise.all([stilEkle('turkiyeGezinti'), Promise.race([isinan.get(String(k))?.hazir, new Promise((ok) => { setTimeout(ok, 400); })])]);
  const s = store.get(), t = turDurumu(s, anahtar()), yol = t ? yolBul(t.yol.id) : null, sira = yol?.d.some((q) => String(q) === String(k)) ? yol.d.map(String) : [String(k)];
  let il = String(k), n = 0, on = null, cubuk = null, gecis = null, istek = 0, tutuyor = false, durdu = false, bitti = false, isler = [];
  const kucuk = (q) => { if (q) el.style.setProperty('--kucuk', `translate(${(q.left + q.width / 2 - innerWidth / 2).toFixed(1)}px,${(q.top + q.height / 2 - innerHeight / 2).toFixed(1)}px) scale(${Math.max(0.06, q.width / innerWidth).toFixed(4)})`); };
  const kt = kat({ ad: durakAdi(durak(k).plaka ?? k, yol), baslik: ' ', sinif: 'tt-hk', sonme: 280, sakin: 480, ic: '<div class="tt-hk-serit" aria-hidden="true"></div><div class="tt-hk-alan" tabindex="0" role="group" aria-roledescription="hikâye"></div><p class="sr-only" aria-live="polite" data-duyuru></p>',
    onKapat: () => { bitti = true; cubuk?.cancel(); isler.forEach(clearTimeout); document.removeEventListener('visibilitychange', cubukDurumu); kucuk(nereye?.(il) || kutu); el.style.transform = ''; onKapat?.(); } });
  const el = kt.el, alan = el.querySelector('.tt-hk-alan'), serit = el.querySelector('.tt-hk-serit'), baslik = el.querySelector('.tt-bas h2');
  kucuk(kutu);

  // ---------- Sayfalar: öndeki, altında çizilmiş bekleyen önceki ve sonraki. Böylece geçişte ne çizim beklenir ne boşluk görünür
  const listeler = new Map(), sayfa = new Map(), hazirIl = new Set();
  const liste = (i) => { if (!listeler.has(i)) listeler.set(i, hikayeSayfalari(store.get(), i)); return listeler.get(i); };
  const komsu = (i, m, y) => { if (m + y >= 0 && m + y < liste(i).length) return [i, m + y]; const j = sira[sira.indexOf(i) + y]; return j == null ? null : [j, y < 0 ? liste(j).length - 1 : 0]; };
  const sayfaHtml = (p) => `<div class="tt-hk-yazi"><h1 class="karsilama">${esc(p.ad)}</h1><p class="bir">${p.geldin ? `<i>${ikon('tamam')}</i>` : ''}${esc(p.durum)}</p>${p.cumle ? `<p class="iki">${esc(p.cumle)}</p>` : ''}${cizimYok(p.d) ? `<p class="tt-yok">${YOK_YAZI}</p>` : ''}</div>`;
  function hazirla(q) { // gezi yerlerinin çizim dosyası önce iner; sayfa ancak resmiyle birlikte görünür
    if (!q) return null; const [i, m] = q, a = `${i}:${m}`; let p = sayfa.get(a); if (p) return p;
    const e = document.createElement('article'); e.className = 'tt-hk-s'; e.setAttribute('aria-hidden', 'true');
    p = { e, il: i, n: m, dolu: false }; sayfa.set(a, p); alan.append(e);
    const ciz = () => { // resim çözülmeden sayfa hazır sayılmaz: boş sayfa görünmez
      if (bitti) return null; const x = liste(i)[m], r = (!m && isinan.get(i)) || resim(x.d); if (!m) isinan.delete(i);
      e.style.setProperty('--tt-alt-renk', altRenk(x.d)); e.innerHTML = sayfaHtml(x); e.prepend(r.img); return r.hazir.then(() => { p.dolu = true; });
    };
    p.bekle = !m || hazirIl.has(i) ? ciz() : geziYukle([i]).then((tamam) => { if (tamam) hazirIl.add(i); return ciz(); });
    return p;
  }
  const sonra = (f, ms) => { const no = setTimeout(() => { isler = isler.filter((x) => x !== no); if (bitti) return; if (globalThis.requestIdleCallback) requestIdleCallback(() => { if (!bitti) f(); }, { timeout: 300 }); else f(); }, ms); isler.push(no); };
  function komsulariKur(ms) {
    sonra(() => { hazirla(komsu(il, n, 1)); sonra(() => {
      hazirla(komsu(il, n, -1)); if (gecis || bas) return;
      const kal = [on, ...[1, -1].map((y) => sayfa.get(String(komsu(il, n, y)?.join(':'))))];
      for (const [a, p] of sayfa) if (!kal.includes(p)) { p.e.remove(); sayfa.delete(a); }
    }, 60); }, ms);
  }
  const arkaya = (p) => { for (const q of sayfa.values()) q.e.classList.toggle('arka', q === p); };

  // ---------- Çubuklar: canlandırma ekran kartında yürür; bitince ilin içindeki sıradaki yere geçer
  const cubukDurumu = () => { if (!cubuk || cubuk.playState === 'finished') return; if (tutuyor || durdu || document.hidden) cubuk.pause(); else cubuk.play(); };
  document.addEventListener('visibilitychange', cubukDurumu);
  function cubukKur() {
    cubuk?.cancel(); cubuk = null; const l = [...serit.children].map((e) => e.firstChild), son = n >= l.length - 1;
    l.forEach((e, i) => { e.style.transform = `scaleX(${i < n || (i === n && (son || azHareket())) ? 1 : 0})`; });
    if (!l[n] || son || azHareket()) return;
    const bu = l[n].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: SURE, fill: 'forwards' }); cubuk = bu;
    bu.onfinish = () => { if (!bitti && cubuk === bu && ustteMi(kt)) git(n + 1); }; cubukDurumu();
  }

  // ---------- Geçiş
  function yaz(p) {
    const yeniIl = p.il !== il || !serit.dataset.il; il = p.il; n = p.n; const l = liste(il), x = l[n];
    if (yeniIl) { serit.dataset.il = il; baslik.textContent = durakAdi(durak(il).plaka ?? il, yol); serit.innerHTML = l.length > 1 ? l.map(() => '<i><b></b></i>').join('') : ''; serit.classList.toggle('cok', l.length > 14); }
    for (const q of sayfa.values()) { q.e.classList.toggle('acik', q === p); q.e.setAttribute('aria-hidden', String(q !== p)); }
    el.style.backgroundColor = altRenk(x.d);
    el.querySelector('[data-duyuru]').textContent = `${baslik.textContent}. ${x.ad}. ${x.durum}. ${x.cumle}${l.length > 1 ? ` ${n + 1}/${l.length}` : ''}`;
    cubukKur();
  }
  const bitir = () => { const g = gecis; if (!g) return; gecis = null; g.anim.cancel(); g.eski.e.classList.remove('on'); g.eski.e.style.transform = ''; g.yeni.e.classList.add('on'); g.yeni.e.classList.remove('arka'); };
  /** Öndeki sayfa kalkar, alttaki görünür. kay: parmakla çekildiyse gittiği yöne kayar (-1 sol, 1 sağ), yoksa söner */
  async function gec(q, { kay = 0, x = 0, hiz = 0 } = {}) {
    bitir(); const no = ++istek, y = hazirla(q); if (!y || y === on) return;
    if (!y.dolu && on) { await y.bekle; if (bitti || no !== istek) return; } // ilk sayfanın resmi açılıştan önce beklendi
    const eski = on; on = y; yaz(y);
    if (!eski || azHareket()) { eski?.e.classList.remove('on'); if (eski) eski.e.style.transform = ''; y.e.classList.add('on'); y.e.classList.remove('arka'); komsulariKur(eski ? 60 : 460); return; }
    arkaya(y); const w = alan.clientWidth;
    const anim = kay ? eski.e.animate([{ transform: `translate3d(${x}px,0,0)` }, { transform: `translate3d(${kay * w}px,0,0)` }], { duration: Math.max(130, Math.min(280, (w - Math.abs(x)) / Math.max(1.1, Math.abs(hiz)))), easing: 'cubic-bezier(.25, .7, .4, 1)', fill: 'forwards' })
      : eski.e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-in-out', fill: 'forwards' });
    const g = gecis = { eski, yeni: y, anim }; anim.onfinish = () => { if (gecis === g) bitir(); }; komsulariKur(330);
  }
  const ileri = (y, o) => { const q = komsu(il, n, y); if (q) gec(q, o); else if (y > 0) kt.kapat(); return !!q; };
  const git = (m) => (m < 0 || m >= liste(il).length ? ileri(m < 0 ? -1 : 1) : gec([il, m]));

  // ---------- Parmak: yana çekince sayfa parmakla gelir, aşağı çekince hikâye küçülür
  let bas = null;
  el.addEventListener('contextmenu', (e) => e.preventDefault()); // basılı tutmak hikâyeyi bekletir, tarayıcı menüsü açmaz
  alan.addEventListener('pointerdown', (e) => { if (bas || (e.pointerType === 'mouse' && e.button)) return; bas = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, iz: [], w: alan.clientWidth }; tutuyor = true; cubukDurumu(); try { alan.setPointerCapture(e.pointerId); } catch { /* parmak kalkmış */ } });
  alan.addEventListener('pointermove', (e) => {
    if (bas?.id !== e.pointerId) return; const dx = e.clientX - bas.x, dy = e.clientY - bas.y;
    if (!bas.yon) {
      if (Math.hypot(dx, dy) < 10) return;
      bas.yon = Math.abs(dx) > Math.abs(dy) ? 'yan' : dy > 0 ? 'cek' : 'bos'; bas.x0 = e.clientX; bas.y0 = e.clientY;
      if (bas.yon === 'yan') bitir(); if (bas.yon === 'cek') el.classList.add('cekiliyor');
    }
    bas.iz.push([e.timeStamp, e.clientX, e.clientY]); if (bas.iz.length > 6) bas.iz.shift();
    bas.dx = e.clientX - bas.x0; bas.dy = Math.max(0, e.clientY - bas.y0);
    if (!bas.kare) { const b = bas; b.kare = requestAnimationFrame(() => {
      b.kare = 0; if (bas !== b || bitti) return;
      if (b.yon === 'cek') el.style.transform = `translate3d(0,${(b.dy * 0.82).toFixed(1)}px,0) scale(${Math.max(0.84, 1 - b.dy / 2400).toFixed(4)})`;
      else if (b.yon === 'yan' && on) { const y = b.dx < 0 ? 1 : -1, q = komsu(il, n, y), p = q && hazirla(q); if (b.yan !== y) { b.yan = y; arkaya(p?.dolu ? p : null); } b.kayan = p?.dolu ? b.dx : b.dx * 0.22; on.e.style.transform = `translate3d(${b.kayan.toFixed(1)}px,0,0)`; }
    }); }
  });
  const geri = () => { const e = on?.e, x = bas0?.kayan || 0; if (!e) return; e.style.transform = ''; if (x && !azHareket()) e.animate([{ transform: `translate3d(${x}px,0,0)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' }); };
  let bas0 = null;
  const birak = (e) => {
    if (bas?.id !== e.pointerId) return;
    const b = bas0 = bas, sure = e.timeStamp - b.t, iptal = e.type === 'pointercancel', i0 = b.iz.find((q) => e.timeStamp - q[0] < 90), i1 = b.iz.at(-1), dt = i0 ? i1[0] - i0[0] : 0, hx = dt > 8 ? (i1[1] - i0[1]) / dt : 0, hy = dt > 8 ? (i1[2] - i0[2]) / dt : 0;
    bas = null; tutuyor = false; cancelAnimationFrame(b.kare);
    if (b.yon === 'cek') { el.classList.remove('cekiliyor'); if (!iptal && (b.dy > 110 || (b.dy > 30 && hy > 0.6))) { kt.kapat(); return; } el.style.transform = ''; }
    else if (b.yon === 'yan') { const y = b.dx < 0 ? 1 : -1; if (iptal || !(Math.abs(b.dx) > b.w * 0.2 || (Math.abs(b.dx) > 14 && hx * b.dx > 0 && Math.abs(hx) > 0.3)) || !komsu(il, n, y)) geri(); else { ileri(y, { kay: -y, x: b.kayan || 0, hiz: hx }); return; } }
    else if (!b.yon && !iptal && sure < 420) { titret(5); git(n + (e.clientX < b.w * 0.32 ? -1 : 1)); return; }
    cubukDurumu();
  };
  alan.addEventListener('pointerup', birak); alan.addEventListener('pointercancel', birak);
  el.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') git(n + 1); else if (e.key === 'ArrowLeft') git(n - 1); else if (e.key === ' ' && e.target === alan) { e.preventDefault(); durdu = !durdu; cubukDurumu(); } });
  gec([il, 0]); if (GEZI_IL[il]) geziYukle([il]).then((x) => { if (x) hazirIl.add(String(k)); });
  alan.focus({ preventScroll: true });
  return { ...kt, git, sayfa: () => n, il: () => il, sayfalar: () => liste(il) };
}
