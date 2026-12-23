// Adım detayı (Prompt R3, alt sayfa): bugün saat saat, son 7/30 gün, ortalama, en iyi gün, uyarlanan hedef.
// Bugün'deki adım kutusu js/views/bugun.js'te (ilk yük modül sayısı artmasın); bu dosya dokununca yüklenir.
import { store, anahtar } from './store.js';
import { adimHedefi, adimOzeti, adimKaynagi } from './calc.js';
import { sayi, sayfaAc, esc, gunKisa, tarihYaz, ayrinti, renkStili, veriKutu } from './ui.js';
import { simgeGlif } from './simgeler.js';
import { inceCubuklar, hedefKutulari, grafikYerlestir, grafikBagla, lejant, degerlerBag, gunEtiketi } from './charts.js';

const SAAT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 10v2l1 1"/></svg>';

// Sıra 9 / P1-5: hedefin nereden geldiği (calc.js adimHedefi, tek kaynak) ve yaşa göre üst sınır
export function adimHedefMetni(h) {
  const ust = `en çok ${sayi(h.ust || 10000)} adım`;
  // Sıra 6b: hedef üst sınıra dayandıysa artış sözü yerine "koru" (60 yaş ve üstünde nedeniyle)
  if (h.hedef >= (h.ust || 10000)) return `Hedefin ${sayi(h.hedef)} adım, ${ust}.${(h.ust || 10000) < 10000 ? ' 60 yaş ve üstünde fayda bu sayıda dengelenir.' : ''} Bu tempoyu koru.`;
  if (h.kaynak === 'program') return `${h.hafta}. program haftası: hedefin ${sayi(h.hedef)} adım. ${h.tabanOlculdu ? `İlk haftanın ortalaması ${sayi(h.taban)} adımdı;` : 'İlk hafta ölçülene kadar 5.000 adım;'} her hafta 1.000 artar, ${ust}.`;
  return `${h.uyarlandi ? `Son 7 gün ortalaman ${sayi(h.ortalama)} adım; bu hafta hedefin ${sayi(h.hedef)} adım.` : `İlk hafta hedefin ${sayi(h.hedef)} adım.`} Her hafta ortalamanın 500 adım üstünü hedefleriz, ${ust}.`;
}

export function adimDetayAc(tarih = anahtar()) {
  const s = store.get();
  const g = s.gunler?.[tarih];
  const h = adimHedefi(tarih);
  let donem = 7;
  const gunAdi = (t) => gunKisa(String(t).slice(0, 10));
  const ciz = (kok) => {
    const oz = adimOzeti(tarih, donem);
    const simdi = tarih === anahtar() ? new Date().getHours() : null;
    kok.innerHTML = `
      <section class="adim-detay-ust rk" style="${renkStili('adim')}" data-adim-saatlik><i class="ad-yol" style="--o:${Math.min(100, ((g?.adim || 0) / h.hedef) * 100).toFixed(1)}%" aria-hidden="true">${simgeGlif('adim', 30)}</i>
        <p><b style="--n:${Math.max(6, sayi(g?.adim || 0).length)}">${sayi(g?.adim || 0)}</b> adım</p>
        <span>Hedefin ${sayi(h.hedef)} adım. ${esc(adimKaynagi(tarih) || '')}</span>
        <strong role="img" aria-label="Hedefin yüzde ${sayi(Math.min(100, ((g?.adim || 0) / h.hedef) * 100))}'i">${(g?.adim || 0) >= h.hedef ? 'Bugünkü hedefi geçtin.' : `Hedefe ${sayi(h.hedef - (g?.adim || 0))} adım kaldı.`}</strong></section>
      ${g?.adimSaatlik ? `<div class="g-kart"><div class="g-bas"><h3 class="g-ad">Bugün saat saat</h3><span class="g-donem">${simdi != null ? `şimdi ${String(simdi).padStart(2, '0')}:00` : ''}</span></div>
        <div class="g-cizim" data-saatlik-g></div></div>` : ''}
      <div class="g-kart" data-adim-donem-kart>
        <div class="g-bas"><h3 class="g-ad">Son günler</h3><div class="cip-sira"><button class="cip" data-adim-donem="7" aria-pressed="${donem === 7}">7 gün</button><button class="cip" data-adim-donem="30" aria-pressed="${donem === 30}">30 gün</button></div></div>
        <div class="g-cizim" data-adim-donem-g></div>
        ${donem === 7 ? lejant([{ tur: 'kutu', ad: `Hedef ${sayi(h.hedef)} adım` }]) : lejant([{ tur: 'cizgi', renk: 'var(--g-etiket-guclu)', ad: `Hedef ${sayi(h.hedef)} adım` }, { tur: 'cizgi', renk: 'var(--metin)', ad: '7 günlük ortalama' }])}
        ${degerlerBag()}
      </div>
      <div class="pl-kutular">${veriKutu({ simge: 'grafik', ad: 'Ortalama', deger: sayi(oz.ortalama), alt: 'adım' })}${veriKutu({ simge: 'yildiz', ad: 'En iyi gün', deger: oz.enIyi ? sayi(oz.enIyi.adim) : '0', alt: oz.enIyi ? new Date(oz.enIyi.t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : 'adım' })}</div>
      ${ayrinti(`<p>${adimHedefMetni(h)}</p>`, 'Hedef nasıl belirleniyor?')}`;
    const yer = (sec, fn) => grafikYerlestir(kok.querySelector(sec), fn);
    if (g?.adimSaatlik) yer('[data-saatlik-g]', (w) => inceCubuklar({ degerler: g.adimSaatlik.map((v, i) => (simdi != null && i > simdi ? NaN : v)), simdi, etiketler: ['00', '12', '23'], birim: 'adım', genislik: w, yukseklik: 130, etiket: `Bugün saat saat adım, toplam ${sayi(g?.adim || 0)}`, noktaEtiket: (i) => `${String(i).padStart(2, '0')}:00–${String(i + 1).padStart(2, '0')}:00` }));
    const gl = oz.gunler;
    if (donem === 7) yer('[data-adim-donem-g]', (w) => hedefKutulari({ degerler: gl.map((x) => x.adim ?? NaN), hedef: h.hedef, etiketler: gl.map((x, i) => (i === gl.length - 1 && x.t === anahtar() ? 'Bugün' : gunKisa(x.t))), bugun: gl.at(-1)?.t === anahtar() ? gl.length - 1 : null, tarihler: gl.map((x) => x.t), birim: 'adım', genislik: w, yukseklik: 170, etiket: `Son 7 günün adımı, hedef ${sayi(h.hedef)} adım` }));
    else yer('[data-adim-donem-g]', (w) => inceCubuklar({ degerler: gl.map((x) => x.adim ?? NaN), hedef: h.hedef, ortalama7: true, etiketler: [tarihYaz(gl[0].t, true), tarihYaz(gl[Math.floor(gl.length / 2)].t, true), gl.at(-1).t === anahtar() ? 'Bugün' : tarihYaz(gl.at(-1).t, true)], birim: 'adım', genislik: w, yukseklik: 160, etiket: `Son 30 günün adımı, ortalama ${sayi(oz.ortalama)} adım`, noktaEtiket: (i) => gunEtiketi(gl[i].t) }));
    grafikBagla(kok);
  };
  const { sayfa } = sayfaAc({ baslik: 'Adım', sinif: 'as as-adim', icerik: '<div class="yigin" data-adim-ic></div>' });
  const kok = sayfa.querySelector('[data-adim-ic]'), oneri = document.createElement('div');
  kok.before(oneri);
  Promise.all([import('./telefonOner.js'), import('./saatEkran.js')]).then(([m, e]) => { if (m.telOnerilir()) e.stil(); m.telKartiKoy(oneri); }).catch(() => {});
  ciz(kok);
  kok.addEventListener('click', (e) => { const d = e.target.closest('[data-adim-donem]'); if (d) { donem = +d.dataset.adimDonem; ciz(kok); } });
  // Türkiye turu: adımların gittiği yol, sayfanın başında (js/turkiyeEkran.js, tembel)
  import('./turkiyeEkran.js').then(async (m) => { const ic = await m.davetHtml(); if (!kok.isConnected) return; kok.insertAdjacentHTML('beforebegin', ic); kok.previousElementSibling.addEventListener('click', () => m.turkiyeAc()); }).catch(() => {});
}
