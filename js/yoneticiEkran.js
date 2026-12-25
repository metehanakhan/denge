// Yönetici ekranı (yalnız yetkili hesapta, Hesabım'dan açılır): kimler kaydolmuş, ne zaman, en son ne zaman kullanmış.
// Çizim js/uyelikCizim.js yoneticiCiz. Yetkiyi sunucu denetler (sunucu/supabase/uyelik.sql); burada gizlemek yalnız kolaylıktır.
// Liste sunucuda süzülür, sıralanır ve sayfa sayfa gelir.
import * as U from './uyelik.js';
import * as C from './uyelikCizim.js';
import { bildir, katmanEkle, sayfaAc, ikon } from './ui.js';

const SAYFA = 25, genis = () => matchMedia('(min-width: 900px)').matches;
let Y = null;

export async function yoneticiAc() {
  if (Y) return;
  const el = document.createElement('div');
  el.className = 'uy-kat uy-yonetici'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Yönetici');
  document.body.append(el); document.body.classList.add('uy-katta'); document.querySelector('.uygulama')?.setAttribute('inert', '');
  const once = document.activeElement;
  Y = { el, once, ara: '', cins: 'hepsi', durum: null, sira: 'yeni', bas: 0, secili: null, sekme: 'kisiler', o: null, uyeler: [], eslesen: 0, sira_: 0 };
  Y.birak = katmanEkle(() => { Y.birak = null; if (Y.secili && genis()) { Y.secili = null; ciz(); Y.birak = katmanEkle(geri); } else kapat(true); });
  const geri = () => { Y.birak = null; kapat(true); };
  el.addEventListener('click', tikla);
  el.addEventListener('input', (e) => { if (!('uyAra' in e.target.dataset)) return; Y.ara = e.target.value; clearTimeout(Y.zaman); Y.zaman = setTimeout(() => { Y.bas = 0; liste(); }, 280); });
  el.addEventListener('change', (e) => { if ('uySira' in e.target.dataset) sirala(e.target.value); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (Y.secili) { Y.secili = null; ciz(); } else kapat(); } });
  await yukle();
}
function kapat(tarayicidan = false) {
  if (!Y) return;
  clearTimeout(Y.zaman); Y.birak?.(tarayicidan); Y.el.remove();
  document.body.classList.remove('uy-katta'); document.querySelector('.uygulama')?.removeAttribute('inert');
  const o = Y.once; Y = null; o?.focus?.({ preventScroll: true });
}
const kafa = `<header><button class="k-geri" data-uy="kapat" aria-label="Kapat">${ikon('sol')}</button><h2 class="karsilama">Yönetici</h2></header>`;
async function yukle() {
  const y = Y;
  if (!y.o) y.el.innerHTML = `<div class="uy-yon">${kafa}<div class="iskelet uy-yon-isk" role="status" aria-label="Yükleniyor"><div class="kart"><span class="isk baslik"></span><span class="isk blok"></span></div>${'<div class="kart"><span class="isk satir"></span><span class="isk satir kisa"></span></div>'.repeat(3)}</div></div>`;
  try {
    const [o, l] = await Promise.all([U.yoneticiOzet(), sayfa()]);
    if (Y !== y) return;
    Object.assign(y, { o, ...l }); ciz();
  } catch (e) { if (Y === y) olmadi(e); }
}
const sayfa = () => U.yoneticiUyeler({ ara: Y.ara, cins: Y.cins, durum: Y.durum, sira: Y.sira, bas: Y.bas, kac: SAYFA });
function olmadi(e) {
  const yetki = /yetki-yok/.test(e?.kod), m = yetki ? 'Bu ekran yalnız yöneticiye açık.' : C.UY_HATA[U.hataAdi(e)];
  if (Y.o) { bildir(m); return; }
  Y.el.innerHTML = `<div class="uy-yon">${kafa}<div class="uy-bulunmadi"><b>${m}</b>${yetki ? '' : '<button type="button" class="dugme ikincil-d" data-uy="tazele">Yeniden dene</button>'}</div></div>`;
}
// Süzgeç hızlı değişirse yalnız son istenen liste çizilir
async function liste() {
  const y = Y, n = ++y.sira_;
  ciz(true);
  try { const l = await sayfa(); if (Y !== y || n !== y.sira_) return; Object.assign(y, l); ciz(); } catch (e) { if (Y === y && n === y.sira_) { y.el.querySelector('.uy-govde')?.classList.remove('bekler'); olmadi(e); } }
}
function ciz(bekler = false) {
  const { el } = Y, a = document.activeElement, ara = a && 'uyAra' in a.dataset ? [a.selectionStart, a.selectionEnd] : null, ust = el.scrollTop, yan = [...el.querySelectorAll('.uy-suz')].map((x) => x.scrollLeft);
  el.innerHTML = C.yoneticiCiz({ ...Y, simdi: Date.now(), secili: genis() ? Y.secili : null });
  el.querySelectorAll('.uy-suz').forEach((x, i) => { x.scrollLeft = yan[i] || 0; });
  el.scrollTop = ust;
  if (ara) { const g = el.querySelector('[data-uy-ara]'); g?.focus({ preventScroll: true }); try { g?.setSelectionRange(...ara); } catch { /* arama kutusu */ } }
  if (bekler) el.querySelector('.uy-govde')?.classList.add('bekler');
}
const sirala = (s) => { Y.sira = s; Y.bas = 0; liste(); };
async function uyeAc(no) {
  const y = Y, u = y.uyeler.find((x) => x.no === no); if (!u) return;
  u.olaylar ||= [];
  let s = null;
  if (genis()) { y.secili = y.secili === no ? null : no; ciz(); if (!y.secili) return; } else s = sayfaAc({ baslik: 'Kişi', icerik: C.uyeAyrinti(u, Date.now()), onAc: (p) => p.addEventListener('click', kopyala) }).sayfa;
  try { u.olaylar = await U.yoneticiUye(no); } catch { return; }
  if (s?.isConnected) s.querySelector('.sayfa-govde').innerHTML = C.uyeAyrinti(u, Date.now()); else if (Y === y && y.secili === no) ciz();
}
function kopyala(e) {
  const k = e.target.closest('[data-uy="kopyala"]'); if (!k) return;
  navigator.clipboard?.writeText(k.dataset.eposta).then(() => bildir('E-posta kopyalandı')).catch(() => bildir('Kopyalanamadı'));
}
function tikla(e) {
  kopyala(e);
  const k = (s) => e.target.closest(s);
  const x = k('[data-uy]')?.dataset.uy, uye = k('[data-uye]');
  if (x === 'kapat') kapat();
  else if (x === 'tazele') yukle();
  else if (x === 'uye-kapat') { Y.secili = null; ciz(); }
  else if (x === 'temizle') { Object.assign(Y, { ara: '', cins: 'hepsi', durum: null, bas: 0 }); liste(); }
  else if (x === 'onceki' || x === 'sonraki') { Y.bas = Math.max(0, Y.bas + (x === 'sonraki' ? SAYFA : -SAYFA)); Y.secili = null; liste().then(() => Y?.el.querySelector('.uy-say')?.scrollIntoView({ block: 'start' })); }
  else if (uye) uyeAc(+uye.dataset.uye);
  else if (k('[data-uy-cins]')) { Y.cins = k('[data-uy-cins]').dataset.uyCins; Y.bas = 0; liste(); }
  else if (k('[data-uy-esit]')) { const d = k('[data-uy-esit]').dataset.uyDurum; Y.durum = Y.durum === d ? null : d; Y.bas = 0; liste(); }
  else if (k('[data-uy-sirala]')) sirala(k('[data-uy-sirala]').dataset.uySirala);
  else if (k('[data-uy-sekme]')) { Y.sekme = k('[data-uy-sekme]').dataset.uySekme; ciz(); Y.el.scrollTop = 0; }
  else { const s = k('.uy-sutun button'); Y.el.querySelectorAll('.uy-sutun .acik').forEach((b) => b !== s && b.classList.remove('acik')); s?.classList.toggle('acik'); }
}
