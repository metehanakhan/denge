// Türkiye turu, illerin gezi yerleri: ilin sayfası (bütün yerler, açılan ve sırada bekleyen), yerin manzarası ve yol ekranındaki kutu.
// Hesap turkiyeGeziHesap.js, veri turkiyeGeziYer.js; çizimler il il iner (turkiyeGezi.js).
import { store } from './store.js';
import { esc, sayi, ondalik, ikon } from './ui.js';
import { kat } from './katman.js';
import { IL } from './turkiyeIller.js';
import { durak, bulunma } from './turkiyeRota.js';
import { sahne, altRenk } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { geziYukle, cizimYok, YOK_YAZI } from './turkiyeGezi.js';
import { sehirDurumu } from './turkiyeGeziHesap.js';

const kmYaz = (x) => (x >= 10 ? sayi(Math.ceil(x)) : ondalik(Math.max(0.1, Math.ceil(x * 10) / 10)));
const tarihYaz = (t) => t.split('-').reverse().join('.');
/** Yer çizimleri inene kadar en çok `ms` bekler; döner: hepsi hazır mı */
export const cizimBekle = (iller, ms = 1800) => Promise.race([geziYukle(iller), new Promise((ok) => setTimeout(() => ok(false), ms))]);

/** Yol ekranındaki kutu: bulunduğun ilde sıradaki yer. İlin gezi yeri yoksa boş döner. */
export function geziKutusu(il) {
  const d = sehirDurumu(store.get(), il);
  if (!d) return '';
  const s = d.sonraki, y = GEZI_YER[s ? s.id : d.yerler.at(-1).id];
  return `<button type="button" class="tt-davet tt-gezi-kutu" data-sehir="${il}">${sahne(y, 'kart')}<span><b>${esc(s ? y.ad : `${bulunma(IL[il].ad)} her yeri gezdin`)}${s?.kalan ? `<i>${kmYaz(s.kalan)} km</i>` : ''}</b><small>${esc(`${bulunma(IL[il].ad)} ${d.acik}/${d.toplam} yer`)}</small></span></button>`;
}

// Resimler <img> olarak konur: 27 çizimin binlerce parçası sayfaya girmez; görünür olunca çizilir
const resim = (d) => `data:image/svg+xml,${encodeURIComponent(sahne(d, 'dikey').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="380" '))}`;
export function sehirAc(il) {
  let inmedi = false; // internet yok: çizim dosyası gelmedi
  const g = GEZI_IL[il], ic = () => {
    const d = sehirDurumu(store.get(), il), kayit = Object.fromEntries(d.yerler.map((y) => [y.id, y])), T = store.get().turkiye || {};
    const kart = (k) => {
      const ana = k === String(il), y = ana ? { id: k, tarih: T.damga?.[il] || '' } : kayit[k], ad = ana ? g.ana : GEZI_YER[k].ad;
      const durum = y.tarih ? '' : y.kalan ? `${kmYaz(y.kalan)} km sonra` : 'Sırada';
      return `<button type="button" class="tt-yer${y.tarih ? '' : ' kapali'}" data-yer="${k}" aria-label="${esc(`${ad}, ${y.tarih ? 'gezdin' : durum}`)}"><img alt="" data-ciz="${k}"><span>${esc(ad)}${durum ? `<small>${durum}</small>` : ''}</span>${y.tarih ? `<i class="bitti" aria-hidden="true">${ikon('tamam')}</i>` : ''}</button>`;
    };
    return `<div class="tt-alt tt-sehir"><p class="tt-buyuk"><b>${d.acik}</b>/${d.toplam} yer gezdin</p>${inmedi ? '<p class="tt-yok" role="status">Bu ilin resimleri internete bağlanınca gelecek</p>' : ''}${g.sayfa.map((s) => `${g.sayfa.length > 1 ? `<h3 class="tt-ara">${esc(s.ad)}</h3>` : ''}<div class="tt-yerler">${s.d.map(kart).join('')}</div>`).join('')}</div>`;
  };
  const k = kat({ ad: IL[il].ad, sinif: 'tt-sehir-kat', ic: `<div class="tt-kaydir" data-ic>${ic()}</div>`, onKapat: () => { goz.disconnect(); birak(); } });
  const goz = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { goz.unobserve(e.target); const y = e.target.dataset.ciz; e.target.src = resim(GEZI_YER[y] || durak(y)); } }, { root: k.el.querySelector('[data-ic]'), rootMargin: '300px 0px' });
  const bagla = () => { for (const i of k.el.querySelectorAll('[data-ciz]')) goz.observe(i); };
  const yenile = () => { const y = k.el.querySelector('[data-ic]'), t = y.scrollTop; goz.disconnect(); y.innerHTML = ic(); y.scrollTop = t; bagla(); };
  const birak = store.dinle(yenile);
  geziYukle([il]).then((tamam) => { if (!k.el.isConnected) return; inmedi = !tamam; if (inmedi) yenile(); else bagla(); });
  k.el.addEventListener('click', (e) => { const b = e.target.closest('[data-yer]'); if (b) yerAc(b.dataset.yer, il); });
  return k;
}
/** Bir yerin tam ekran manzarası (gezildiyse tarihiyle, gezilmediyse kaç km kaldığıyla) */
export function yerAc(id, il) {
  const ana = !GEZI_YER[id], y = GEZI_YER[id] || durak(id), ad = ana ? GEZI_IL[il].ana : y.ad, T = store.get().turkiye || {};
  const tarih = ana ? T.damga?.[il] : T.gezi?.[id], kalan = ana ? 0 : sehirDurumu(store.get(), il).yerler.find((x) => x.id === id).kalan;
  const kt = kat({ ad, baslik: '', sinif: 'tt-varis', ic: `${sahne(y)}<div class="tt-varis-yazi"><h1 class="karsilama">${esc(ad)}</h1><p class="bir">${tarih ? `${tarihYaz(tarih)} tarihinde gezdin` : kalan ? `${kmYaz(kalan)} km sonra burada olacaksın` : 'Sıradaki yerlerden biri'}</p>${y.cumle ? `<p class="iki">${esc(y.cumle)}</p>` : ''}${cizimYok(y) ? `<p class="tt-yok">${YOK_YAZI}</p>` : ''}</div>` });
  kt.el.style.setProperty('--tt-alt-renk', altRenk(y));
}
