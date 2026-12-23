// Adım detayı (Prompt R3, alt sayfa): hedefe dolan yol, bugün saat saat, son 7/30 gün, ortalama, en iyi gün, uyarlanan hedef.
// Bugün'deki adım kutusu js/views/bugun.js'te (ilk yük modül sayısı artmasın); bu dosya dokununca yüklenir.
import { store, anahtar } from './store.js';
import { adimHedefi, adimOzeti, adimKaynagi, adimKm, adimKcal } from './calc.js';
import { sayi, ondalik, sayfaAc, esc, gunKisa, tarihYaz, ayrinti } from './ui.js';
import { adimYolu, adimCubuklari, grafikYerlestir, grafikBagla, degerlerBag, gunEtiketi } from './charts.js';

const SAAT_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3M12 10v2l1 1"/></svg>';

// Sıra 9 / P1-5: hedefin nereden geldiği (calc.js adimHedefi, tek kaynak) ve yaşa göre üst sınır
export function adimHedefMetni(h) {
  const ust = `en çok ${sayi(h.ust || 10000)} adım`;
  // Sıra 6b: hedef üst sınıra dayandıysa artış sözü yerine "koru" (60 yaş ve üstünde nedeniyle)
  if (h.hedef >= (h.ust || 10000)) return `Hedefin ${sayi(h.hedef)} adım, ${ust}.${(h.ust || 10000) < 10000 ? ' 60 yaş ve üstünde fayda bu sayıda dengelenir.' : ''} Bu tempoyu koru.`;
  if (h.kaynak === 'program') return `${h.hafta}. program haftası: hedefin ${sayi(h.hedef)} adım. ${h.tabanOlculdu ? `İlk haftanın ortalaması ${sayi(h.taban)} adımdı;` : 'İlk hafta ölçülene kadar 5.000 adım;'} her hafta 1.000 artar, ${ust}.`;
  return `${h.uyarlandi ? `Son 7 gün ortalaman ${sayi(h.ortalama)} adım; bu hafta hedefin ${sayi(h.hedef)} adım.` : `İlk hafta hedefin ${sayi(h.hedef)} adım.`} Her hafta ortalamanın 500 adım üstünü hedefleriz, ${ust}.`;
}

// Yürüyüş süresi tahmini: orta tempo dakikada yaklaşık 100 adım; 5 dakikaya yuvarlanır
export const yuruyusSuresi = (adim) => {
  const dk = adim > 0 ? Math.max(5, Math.round(adim / 100 / 5) * 5) : 0, sa = Math.floor(dk / 60);
  return dk ? `~${[sa ? `${sa} sa` : '', dk % 60 || !sa ? `${dk % 60} dk` : ''].filter(Boolean).join(' ')}` : '0 dk';
};
const saatAraligi = (i) => `${String(i).padStart(2, '0')}:00–${String(i + 1).padStart(2, '0')}:00`;
const buyukDeger = (n) => `${sayi(n)}<small>adım</small>`;

// 24 Aralık 2026: karaktersiz, sade düzen. Üstte sayı ve hedefe dolan ince yol (charts.js adimYolu), altında saatler ve günler aynı dilde
// (adimCubuklari): başlıktaki değer çubuğa dokununca o saatin ya da günün değeri olur.
export function adimDetayAc(tarih = anahtar()) {
  const g = store.get().gunler?.[tarih], h = adimHedefi(tarih), adim = g?.adim || 0, bugunMu = tarih === anahtar();
  let donem = 7;
  const kaynak = adimKaynagi(tarih);
  const saatler = g?.adimSaatlik?.length ? g.adimSaatlik : null, simdi = bugunMu ? new Date().getHours() : null;
  const enSaat = saatler ? saatler.reduce((m, v, i) => (v > (saatler[m] || 0) ? i : m), 0) : -1;
  const saatVar = saatler && saatler[enSaat] > 0;
  const fark = adim - h.hedef;
  const durum = !adim ? 'Bugün henüz adım yok.' : fark >= 0 ? (fark ? `Hedefini <b>${sayi(fark)} adım</b> geçtin.` : 'Hedefine ulaştın.') : `Hedefe <b>${sayi(-fark)} adım</b> kaldı.`;
  const yer = (kok, sec, fn) => grafikYerlestir(kok.querySelector(sec), fn);
  const { sayfa } = sayfaAc({ baslik: 'Adım', sinif: 'as as-adim', icerik: `<div class="yigin ae" data-adim-ic>
      <section class="ae-ust" data-adim-saatlik>
        <p class="ae-sayi"><b style="--n:${Math.max(6, sayi(adim).length)}">${sayi(adim)}</b><span class="gizli-metin"> adım</span></p>
        <p class="ae-durum">${bugunMu || adim ? durum : 'Bu gün adım yok.'}</p>${kaynak ? `<p class="ae-kaynak">${SAAT_SVG}${esc(kaynak)}</p>` : ''}
        <div class="ae-yol" data-ae-yol role="img" aria-label="Hedef ${sayi(h.hedef)} adım, yüzde ${sayi((adim / h.hedef) * 100)} tamam"></div>
        ${adim ? `<dl class="ae-olcu"><div><dd>${ondalik(adimKm(adim))} km</dd><dt>Mesafe</dt></div><div><dd>${yuruyusSuresi(adim)}</dd><dt>Yürüyüş</dt></div><div><dd>${sayi(adimKcal(adim))} kcal</dd><dt>Yaktığın</dt></div></dl>` : ''}
        <div data-adim-kaynak-yer></div>
      </section>
      ${saatVar ? `<section class="g-kart ae-kart"><div class="g-bas"><h3 class="g-ad">${bugunMu ? 'Bugün saat saat' : 'Saat saat'}</h3></div>
        <div class="g-deger" data-g-deger>${buyukDeger(saatler[enSaat])}</div><div class="g-aciklama" data-g-alt>En hareketli saat, ${saatAraligi(enSaat)}</div>
        <div class="g-cizim" data-saatlik-g></div></section>` : ''}
      <section class="g-kart ae-kart" data-adim-donem-kart></section>
      <div data-ae-tur></div>
      ${ayrinti(`<p>${adimHedefMetni(h)}</p>`, 'Hedef nasıl belirleniyor?')}</div>` });
  const kok = sayfa.querySelector('[data-adim-ic]'), kart = kok.querySelector('[data-adim-donem-kart]');
  yer(kok, '[data-ae-yol]', (w) => adimYolu({ oran: adim / h.hedef, genislik: w, yukseklik: 172, hedefYazi: `hedef ${sayi(h.hedef)}` }));
  if (saatVar) yer(kok, '[data-saatlik-g]', (w) => adimCubuklari({ degerler: saatler.map((v, i) => (simdi != null && i > simdi ? NaN : v)), one: enSaat, etiketler: [0, 6, 12, 18, 23].map((i) => [i, String(i).padStart(2, '0')]), genislik: w, yukseklik: 150, etiket: `Saat saat adım, toplam ${sayi(adim)}; en hareketli saat ${saatAraligi(enSaat)}`, noktaEtiket: saatAraligi }));
  const ciz = () => {
    const oz = adimOzeti(tarih, donem), gl = oz.gunler, sonBugun = gl.at(-1).t === anahtar(), tutan = gl.filter((x) => x.adim >= h.hedef).length;
    kart.innerHTML = `<div class="g-bas"><h3 class="g-ad">Son günler</h3><div class="cip-sira"><button class="cip" data-adim-donem="7" aria-pressed="${donem === 7}">7 gün</button><button class="cip" data-adim-donem="30" aria-pressed="${donem === 30}">30 gün</button></div></div>
      <div class="g-deger" data-g-deger>${buyukDeger(oz.ortalama)}</div><div class="g-aciklama" data-g-alt>Günlük ortalama</div>
      <div class="g-cizim" data-adim-donem-g></div>
      <p class="ae-hedef-not"><i aria-hidden="true"></i>Hedef ${sayi(h.hedef)} adım</p>
      <dl class="ae-olcu"><div><dd>${sayi(oz.enIyi?.adim || 0)}</dd><dt>En iyi gün${oz.enIyi ? `, ${tarihYaz(oz.enIyi.t, true)}` : ''}</dt></div><div><dd>${tutan} gün</dd><dt>Hedefte</dt></div></dl>${degerlerBag()}`;
    const etiketler = donem === 7 ? gl.map((x, i) => (i === 6 && sonBugun ? [i, 'Bugün', true] : [i, gunKisa(x.t)])) : [0, 10, 20, 29].map((i) => (i === 29 && sonBugun ? [i, 'Bugün', true] : [i, tarihYaz(gl[i].t, true)]));
    yer(kart, '[data-adim-donem-g]', (w) => adimCubuklari({ degerler: gl.map((x) => x.adim ?? NaN), hedef: h.hedef, one: donem === 7 && sonBugun ? 6 : -1, kalin: donem === 7 ? 16 : 6, etiketler, genislik: w, yukseklik: 160, etiket: `Son ${donem} günün adımı, günlük ortalama ${sayi(oz.ortalama)}, hedef ${sayi(h.hedef)} adım`, noktaEtiket: (i) => gunEtiketi(gl[i].t) }));
    grafikBagla(kart);
  };
  ciz();
  kart.addEventListener('click', (e) => { const d = e.target.closest('[data-adim-donem]'); if (d) { donem = +d.dataset.adimDonem; ciz(); } });
  const oneri = kok.querySelector('[data-adim-kaynak-yer]'); // adımını telefonun saysın önerisi (js/telefonOner.js, tembel)
  Promise.all([import('./telefonOner.js'), import('./saatEkran.js')]).then(([m, e]) => { if (m.telOnerilir()) e.stil(); m.telKartiKoy(oneri); }).catch(() => {});
  // Türkiye turu: adımların gittiği yol (js/turkiyeEkran.js, tembel)
  import('./turkiyeEkran.js').then(async (m) => { const ic = await m.davetHtml(), y = kok.querySelector('[data-ae-tur]'); if (!y?.isConnected) return; y.innerHTML = ic; y.addEventListener('click', () => m.turkiyeAc()); }).catch(() => {});
}
