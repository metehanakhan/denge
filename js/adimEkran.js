// Adım detayı (Prompt R3, alt sayfa): bugün saat saat, son 7/30 gün, ortalama, en iyi gün, uyarlanan hedef.
// Bugün'deki adım kutusu js/views/bugun.js'te (ilk yük modül sayısı artmasın); bu dosya dokununca yüklenir.
import { store, anahtar } from './store.js';
import { adimHedefi, adimOzeti, adimKaynagi } from './calc.js';
import { ikon, sayi, sayfaAc, esc, halkaSvg } from './ui.js';

const SAAT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 10v2l1 1"/></svg>';

// Basit çubuk grafik (SVG): değerler, hedef çizgisi, alt etiketler
function cubukGrafik(degerler, { hedef = null, etiket = () => '', birim = 'adım', yukseklik = 120 } = {}) {
  const W = 320, H = yukseklik, ust = Math.max(hedef || 0, ...degerler, 1) * 1.1;
  const n = degerler.length, bos = n > 20 ? 2 : 5, gen = (W - bos * (n - 1)) / n;
  const y = (v) => H - 18 - (v / ust) * (H - 26);
  const cub = degerler.map((v, i) => `<rect class="${hedef && v >= hedef ? 'cg-tam' : 'cg-cubuk'}" x="${(i * (gen + bos)).toFixed(1)}" y="${y(v).toFixed(1)}" width="${gen.toFixed(1)}" height="${Math.max(0, H - 18 - y(v)).toFixed(1)}" rx="${Math.min(4, gen / 2).toFixed(1)}"><title>${etiket(i)}: ${sayi(v)} ${birim}</title></rect>`).join('');
  const et = degerler.map((_, i) => (n <= 8 || i % Math.ceil(n / 6) === 0 ? `<text x="${(i * (gen + bos) + gen / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">${etiket(i)}</text>` : '')).join('');
  const hc = hedef ? `<line class="cg-hedef-cizgi" x1="0" x2="${W}" y1="${y(hedef).toFixed(1)}" y2="${y(hedef).toFixed(1)}"/>` : '';
  return `<svg class="adim-grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="${degerler.length} çubuk, hedef ${hedef ? sayi(hedef) + ' ' + birim : 'yok'}">${hc}${cub}${et}</svg>`;
}

export function adimDetayAc(tarih = anahtar()) {
  const s = store.get();
  const g = s.gunler?.[tarih];
  const h = adimHedefi(tarih);
  let donem = 7;
  const gunAdi = (t) => new Date(t).toLocaleDateString('tr-TR', { weekday: 'short' });
  const ciz = (kok) => {
    const oz = adimOzeti(tarih, donem);
    kok.innerHTML = `
      <div class="adim-detay-ust"><div class="kutu-deger">${sayi(g?.adim || 0)}<span class="birim">adım</span></div>${halkaSvg((g?.adim || 0) / h.hedef, { r: 34, k: 8 })}</div>
      <p class="ikincil">Hedefin ${sayi(h.hedef)} adım. ${esc(adimKaynagi(tarih) || '')}</p>
      <h3 class="adim-alt-baslik">Bugün saat saat</h3>
      ${g?.adimSaatlik ? cubukGrafik(g.adimSaatlik, { etiket: (i) => String(i).padStart(2, '0'), yukseklik: 100 }) : '<p class="ikincil kucuk">Saatlik dağılım saatinden ya da telefonundan (Health Connect) gelir; şimdilik yalnız günlük toplam var.</p>'}
      <div class="adim-alt-baslik satir arasi"><h3>Son günler</h3><div class="cip-sira"><button class="cip" data-adim-donem="7" aria-pressed="${donem === 7}">7 gün</button><button class="cip" data-adim-donem="30" aria-pressed="${donem === 30}">30 gün</button></div></div>
      ${cubukGrafik(oz.gunler.map((x) => x.adim), { hedef: h.hedef, etiket: (i) => (donem === 7 ? gunAdi(oz.gunler[i].t) : String(new Date(oz.gunler[i].t).getDate())) })}
      <div class="ikili-rakam" style="margin-top:var(--b-3)"><div><b>${sayi(oz.ortalama)}<span class="birim">adım</span></b>ortalama</div><div><b>${oz.enIyi ? sayi(oz.enIyi.adim) : '0'}<span class="birim">adım</span></b>${oz.enIyi ? 'en iyi gün, ' + new Date(oz.enIyi.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : 'en iyi gün'}</div></div>
      <div class="oneri" style="margin-top:var(--b-4)">${ikon('ampul')}<div><b>Hedefin kademeli artar</b><p>${h.uyarlandi ? `Son 7 gün ortalaman ${sayi(h.ortalama)} adım; bu hafta hedefin ${sayi(h.hedef)} adım.` : `İlk hafta hedefin ${sayi(h.hedef)} adım.`} Her hafta ortalamanın 500 adım üstünü hedefleriz, en çok 10.000 adım.</p></div></div>`;
  };
  const { sayfa } = sayfaAc({ baslik: 'Adım', icerik: '<div class="yigin" data-adim-ic></div>' });
  const kok = sayfa.querySelector('[data-adim-ic]');
  ciz(kok);
  kok.addEventListener('click', (e) => { const d = e.target.closest('[data-adim-donem]'); if (d) { donem = +d.dataset.adimDonem; ciz(kok); } });
}
