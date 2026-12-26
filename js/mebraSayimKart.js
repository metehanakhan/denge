// Sayım kartı (js/mebraSayim.js): bütün raflar, tek raf ya da sayılan adlar. Sayılar o an listeden okunur; rafa dokununca katalogdaki raf açılır.
import { anahtar } from './store.js';
import { sayi } from './ui.js';
import { UST_BY } from './katalogAgac.js';
import { el, say, belirt } from './mebraKart.js';
import { dugme, foto, yalin } from './mebraKutu.js';
import { sayimlar, raflar, altRaflar, rafAl, rafAdi, rafOrnek, adListesi, PARCA } from './mebraSayim.js';

const rafAc = (ust, alt, tur) => import('./yemekSec.js').then((m) => m.yemekEkleAc({ tarih: anahtar(), raf: { ust, alt, tur } })).catch(() => {});
const kapak = (ust, sinif) => { const s = el('span', sinif); s.setAttribute('aria-hidden', 'true'); const im = el('img'); im.alt = ''; im.decoding = 'async'; im.width = 320; im.height = 320; im.onerror = () => im.remove(); im.src = `img/kategori/${ust}.webp`; s.append(im); return s; };
const soz = (n, birim, alt) => { const p = el('p', 'mbk-soz'); const b = el('b'); say(b, 0, n, 700, (x) => sayi(Math.round(x))); p.append(b, el('span', '', birim), ...(alt ? [el('small', '', alt)] : [])); return p; };

export function wSayim(w, x) {
  const k = el('div', 'mb-w mbk mb-w-sy'); if (w.liste) return liste(k, w, x); if (w.ust) return raf(k, w); const S = sayimlar(); const t = w.tur || null;
  k.append(soz(t === 'yemek' ? S.yemek : t === 'urun' ? S.market : S.toplam, t === 'urun' ? 'market ürünü' : t === 'yemek' ? 'yemek ve içecek' : 'kayıt'));
  if (!t) { // iki parça: yemek ve market; dokununca o yarısını anlatır
    const ik = el('div', 'mb-sy-iki'); for (const [ad, n, q, c] of [['Yemek, içecek, malzeme', S.yemek, 'Market ürünleri hariç', 'y'], ['Market ürünü', S.market, 'Kaç market ürünü var?', 'm']]) { const b = dugme(`mb-sy-${c}`, '', () => x.sor?.(q)); b.style.flexGrow = String(Math.max(0.55, n / S.toplam)); b.append(el('b', '', sayi(n)), el('small', '', ad)); ik.append(b); } k.append(ik);
  }
  if (t === 'urun') { const iki = el('p', 'mbk-alt', `${sayi(S.etiket)} değer etiketinden, ${sayi(S.tahmini)} değer tahmini`); k.append(iki); }
  const iz = el('div', 'mb-sy-izgara'); for (const r of raflar(t)) { const b = dugme('mb-sy-raf', '', () => rafAc(r.id, null, t)); b.setAttribute('aria-label', `${UST_BY.get(r.id).ad}, ${sayi(r.n)}. Rafı aç`); b.append(kapak(r.id, 'mb-sy-kapak'), el('b', '', r.ad), el('small', '', sayi(r.n))); iz.append(b); }
  k.append(iz); belirt(iz.children, 28); return k;
}
function raf(k, w) {
  const { ust, alt = null, tur = null } = w; if (!UST_BY.get(ust)) return null; const l = rafAl(ust, alt, tur); if (!l.length) return null;
  const ust1 = el('div', 'mbk-ust'); const ad = el('div', 'mbk-ad'); ad.append(el('b', '', rafAdi(ust, alt)), soz(l.length, 'çeşit', tur === 'yemek' ? 'market hariç' : tur === 'urun' ? 'yalnız market' : null)); ust1.append(kapak(ust, 'mb-sy-buyuk'), ad); k.append(ust1);
  if (!alt) { const al = altRaflar(ust, tur); if (al.length > 1) { const c = el('div', 'mb-sy-altlar'); for (const a of al) { const b = dugme('', '', () => rafAc(ust, a.id, tur)); b.append(el('span', '', a.ad), el('b', '', sayi(a.n))); c.append(b); } k.append(c); } }
  const o = el('div', 'mb-sy-ornek'); for (const b of rafOrnek(ust, alt, tur, 6)) { const s = el('div'); s.append(foto(b), el('span', '', yalin(b.ad))); o.append(s); } k.append(o, dugme('mb-w-ana', 'Rafı aç', () => rafAc(ust, alt, tur))); belirt(o.children, 45); return k;
}
function liste(k, w, x) {
  const { l } = adListesi(w.ust, w.alt || null, w.tur || null); const p = l.slice(w.i, w.i + PARCA); if (!p.length) return null; const son = w.i + p.length;
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', rafAdi(w.ust, w.alt || null)), el('span', 'mb-w-deger', `${sayi(son)} / ${sayi(l.length)}`)); const cz = el('div', 'mb-sy-yol'); const i = el('i'); i.style.width = `${(son / l.length) * 100}%`; cz.append(i);
  const ol = el('ol', 'mb-sy-adlar'); ol.start = w.i + 1; p.forEach((b, j) => { const li = el('li'); li.append(el('small', '', sayi(w.i + j + 1)), el('span', '', yalin(b.ad))); ol.append(li); }); k.append(bas, cz, ol);
  if (son < l.length) k.append(dugme('mb-w-ana', `Sonraki ${sayi(Math.min(PARCA, l.length - son))}`, (e) => { if (x.sor?.('devam') !== false) e.currentTarget.remove(); }));
  belirt(ol.children, 35); return k;
}
