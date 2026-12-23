// Türkiye turunda bir ilin hikâyesi: haritadaki resme dokununca tam ekran açılır; ilin ana yeri, sonra gezi yerleri sırayla geçer.
// Dokun: sağ ileri, sol geri; yana kaydır; basılı tut: bekler; aşağı çek: kapanır. Son resimden sonra yoldaki sıradaki il gelir.
// Yalnız gösterir: damga burada vurulmaz (turkiyeRota.js, varınca). Gezi yerlerinin listesi ve çizimleri turkiyeGezi*.js'ten okunur.
import { store, anahtar } from './store.js';
import { esc, sayi, ondalik, ikon, azHareket, titret } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { YOLLAR, turDurumu, durak, durakAdi, yolBul, yonelme } from './turkiyeRota.js';
import { sahne, altRenk } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { geziYukle } from './turkiyeGezi.js';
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
/** @param {string|number} k il plakası ya da 'tuz' @param {{ kutu?: {left:number,top:number,width:number,height:number}|null, onKapat?: () => void }} o kutu: dokunulan resmin yeri (oradan büyür) */
export async function hikayeAc(k, { kutu = null, onKapat } = {}) {
  await stilEkle('turkiyeGezinti');
  const s = store.get(), t = turDurumu(s, anahtar()), yol = t ? yolBul(t.yol.id) : null, sira = yol?.d.some((q) => String(q) === String(k)) ? yol.d.map(String) : [String(k)];
  let il = String(k), l = [], n = 0, gecen = 0, son = 0, tutuyor = false, durdu = false, cerceve = 0, bitti = false;
  const kt = kat({ ad: durakAdi(durak(k).plaka ?? k, yol), baslik: ' ', sinif: 'tt-hk', ic: '<div class="tt-hk-serit" aria-hidden="true"></div><div class="tt-hk-alan" tabindex="0" role="group" aria-roledescription="hikâye"></div><p class="sr-only" aria-live="polite" data-duyuru></p>', onKapat: () => { bitti = true; cancelAnimationFrame(cerceve); onKapat?.(); } });
  const el = kt.el, alan = el.querySelector('.tt-hk-alan'), serit = el.querySelector('.tt-hk-serit'), baslik = el.querySelector('.tt-bas h2');
  if (kutu) { el.style.setProperty('--ox', `${kutu.left + kutu.width / 2}px`); el.style.setProperty('--oy', `${kutu.top + kutu.height / 2}px`); }
  const sayfaHtml = (p) => `${sahne(p.d, 'hikaye')}<div class="tt-hk-yazi"><h1 class="karsilama">${esc(p.ad)}</h1><p class="bir">${p.geldin ? `<i>${ikon('tamam')}</i>` : ''}${esc(p.durum)}</p>${p.cumle ? `<p class="iki">${esc(p.cumle)}</p>` : ''}</div>`;
  // Sayfalar sırası gelince çizilir (bir ileri, bir geri hazır bekler)
  const hazirla = (m) => { const e = alan.children[m]; if (!e || e.firstChild) return; e.innerHTML = sayfaHtml(l[m]); e.style.setProperty('--tt-alt-renk', altRenk(l[m].d)); };
  function kur(yeni, m = 0) {
    il = yeni; const ad = durakAdi(durak(il).plaka ?? il, yol);
    l = hikayeSayfalari(store.get(), il); baslik.textContent = ad;
    alan.innerHTML = l.map(() => '<article class="tt-hk-s" inert></article>').join(''); serit.innerHTML = l.length > 1 ? l.map(() => '<i><b></b></i>').join('') : ''; serit.classList.toggle('cok', l.length > 14);
    git(m < 0 ? l.length - 1 : m);
    if (GEZI_IL[il]) { const bu = il; geziYukle([bu]).then(() => { if (bitti || il !== bu) return; [...alan.children].forEach((e, i) => { if (i && e.firstChild) { e.innerHTML = ''; hazirla(i); } }); }); }
  }
  function git(m) {
    if (m < 0 || m >= l.length) { // ilin başı ya da sonu: yolda önceki ya da sıradaki il
      const j = sira.indexOf(il) + (m < 0 ? -1 : 1);
      if (sira[j] != null) kur(sira[j], m < 0 ? -1 : 0); else if (m >= l.length) kt.kapat();
      return;
    }
    n = m; gecen = 0; hazirla(n);
    [...alan.children].forEach((e, i) => { e.classList.toggle('acik', i === n); e.toggleAttribute('inert', i !== n); });
    [...serit.children].forEach((e, i) => e.style.setProperty('--d', i < n ? 1 : 0));
    el.style.setProperty('--tt-alt-renk', altRenk(l[n].d));
    el.querySelector('[data-duyuru]').textContent = `${baslik.textContent}. ${l[n].ad}. ${l[n].durum}. ${l[n].cumle}${l.length > 1 ? ` ${n + 1}/${l.length}` : ''}`;
    setTimeout(() => { if (!bitti) { hazirla(m + 1); hazirla(m - 1); } }, 180);
  }
  // Kendiliğinden ilerler: yalnız ilin içinde. Basılı tutunca, arkada kalınca ve hareket azaltılınca durur
  const akis = (z) => {
    if (bitti) return; cerceve = requestAnimationFrame(akis);
    const f = Math.min(64, z - (son || z)); son = z;
    if (tutuyor || durdu || azHareket() || document.hidden || !ustteMi(kt) || n >= l.length - 1) { if (n >= l.length - 1) serit.children[n]?.style.setProperty('--d', 1); return; }
    gecen += f; serit.children[n]?.style.setProperty('--d', Math.min(1, gecen / SURE).toFixed(3));
    if (gecen >= SURE) git(n + 1);
  };
  cerceve = requestAnimationFrame(akis);
  let bas = null;
  alan.addEventListener('pointerdown', (e) => { if (bas || (e.pointerType === 'mouse' && e.button)) return; bas = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; tutuyor = true; try { alan.setPointerCapture(e.pointerId); } catch { /* parmak kalkmış */ } });
  alan.addEventListener('pointermove', (e) => { if (bas?.id !== e.pointerId) return; const dy = e.clientY - bas.y; if (dy > 12 && dy > Math.abs(e.clientX - bas.x) * 1.3) { bas.cek = true; el.classList.add('cekiliyor'); el.style.setProperty('--cek', `${Math.round(dy * 0.8)}px`); } });
  const birak = (e) => {
    if (bas?.id !== e.pointerId) return;
    const dx = e.clientX - bas.x, dy = e.clientY - bas.y, sure = performance.now() - bas.t, cek = bas.cek; bas = null; tutuyor = false;
    el.classList.remove('cekiliyor');
    if (cek) { if (dy > 110 && e.type !== 'pointercancel') { kt.kapat(); return; } el.style.removeProperty('--cek'); return; }
    if (e.type === 'pointercancel') return;
    if (Math.abs(dx) > 44) git(n + (dx < 0 ? 1 : -1)); else if (sure < 420) { titret(5); git(n + (e.clientX - alan.getBoundingClientRect().left < alan.clientWidth * 0.32 ? -1 : 1)); }
  };
  alan.addEventListener('pointerup', birak); alan.addEventListener('pointercancel', birak);
  el.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') git(n + 1); else if (e.key === 'ArrowLeft') git(n - 1); else if (e.key === ' ' && e.target === alan) { e.preventDefault(); durdu = !durdu; } });
  kur(il); alan.focus({ preventScroll: true });
  return { ...kt, git, sayfa: () => n, il: () => il, sayfalar: () => l };
}
