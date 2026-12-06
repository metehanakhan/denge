// Besin ayrıntı sayfası (KOC_PAKETI §5.1, §5.5): tarifli ya da fotoğraflı bir yemeğe dokununca ilk açılan sayfa.
// Sıra: fotoğraf → ad ve 4 kutu → porsiyon ölçekleyici → malzemeler → hazırlanış ("Adım adım pişir") → hafif hâli →
// altta sabit "Öğüne ekle". Kalori ve makrolar kaydın kendi 100 g değerinden (öğüne eklenen de odur); malzeme gramları
// tarifin tamamından porsiyona oranlanır.
import { FOODS } from './foods.js';
import { store, gun, uid, OGUNLER, saatEk } from './store.js';
import { besinDeger } from './calc.js';
import { sayfaAc, ikon, esc, sayi, ondalik, bildir, titret } from './ui.js';
import { yemekTarifi, yemekGorseli, yemekTarifHesabi, HAFIF_BAG } from './yemekTarifleri.js';
import { tarifBul } from './tarifler.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const malzemeAdi = (fid) => (besinBy.get(fid)?.ad || fid).replace(/\s*\(.*\)$/, '');

export const ayrintiVar = (besin) => !!besin && besinBy.get(besin.id) === besin && !!(yemekTarifi(besin.id) || yemekGorseli(besin.id));

// "3 orta kabak" × 0,5 → "1½ orta kabak". Sayılar ve "yarım" ölçeklenir; oran 1 ise metin aynen kalır.
const KESIR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
function guzelSayi(x) {
  if (x >= 10) return sayi(Math.round(x));
  const r = Math.round(x * 4) / 4;
  if (r === 0) return '¼';
  const tam = Math.floor(r), kalan = +(r - tam).toFixed(2);
  return kalan ? `${tam || ''}${KESIR[kalan]}` : String(tam);
}
export function olcuOlcekle(metin, oran) {
  if (!metin || Math.abs(oran - 1) < 1e-6) return metin || '';
  return metin
    .replace(/(^|\s)yarım(?=\s)/gi, (_, b) => `${b}${guzelSayi(0.5 * oran)}`)
    .replace(/\d+(?:,\d+)?/g, (s) => guzelSayi(parseFloat(s.replace(',', '.')) * oran));
}

const monogram = (fid) => esc(malzemeAdi(fid).charAt(0).toLocaleUpperCase('tr'));

export function besinAyrintiAc(besin, { tarih, ogun, onBitti, porsiyonAc } = {}) {
  const t = yemekTarifi(besin.id);
  const g = yemekGorseli(besin.id);
  const h = t ? yemekTarifHesabi(besin.id) : null;
  const porsiyonG = h ? Math.round(h.porsiyonG / 5) * 5 : (besin.por?.[0]?.[1] || 100);
  const hafifId = HAFIF_BAG[besin.id];
  const hafif = hafifId ? tarifBul(hafifId) : null;
  let n = 1; // porsiyon sayısı (yarım da olur)

  const kutular = () => {
    const d = besinDeger(besin, n * porsiyonG);
    return `
      <div class="ba-kutu ana"><span class="deger">${sayi(d.k)}</span><span class="etiket">kcal</span></div>
      <div class="ba-kutu"><span class="deger">${ondalik(d.p)} g</span><span class="etiket"><i style="background:var(--protein)"></i>protein</span></div>
      <div class="ba-kutu"><span class="deger">${ondalik(d.c)} g</span><span class="etiket" title="karbonhidrat"><i style="background:var(--karb)"></i>karb.</span></div>
      <div class="ba-kutu"><span class="deger">${ondalik(d.f)} g</span><span class="etiket"><i style="background:var(--yag)"></i>yağ</span></div>`;
  };
  const malzemeler = () => {
    const oran = n / t.porsiyon;
    return t.malzemeler.map((x) => `
      <li><span class="ba-mf" aria-hidden="true">${monogram(x.fid)}</span>
        <span class="ba-mm"><b>${esc(malzemeAdi(x.fid))}</b><span>${esc(olcuOlcekle(x.o, oran))}</span></span>
        <small>${sayi(Math.max(1, Math.round(x.g * oran)))} g</small></li>`).join('');
  };
  const porYazi = () => `${guzelSayi(n)} porsiyon`;
  const hafifKutu = () => {
    if (!hafif) return '';
    const bu = besinDeger(besin, porsiyonG).k;
    const fark = Math.round(hafif.deger.k - bu);
    const yazi = fark < 0 ? `−${sayi(-fark)} kcal` : fark > 0 ? `+${sayi(fark)} kcal` : 'aynı kalori';
    return `
      <button class="ba-hafif" data-hafif>
        <span class="ba-hafif-ust">Hafif hâli: <b>${yazi}</b> <span class="ikincil">/ porsiyon</span></span>
        <span class="ba-hafif-ad">Hafif tarif: ${esc(hafif.ad)}, porsiyonu ${sayi(hafif.deger.k)} kcal</span>
        ${ikon('sag', 'k')}
      </button>`;
  };

  const { sayfa, kapat } = sayfaAc({
    baslik: besin.ad,
    sinif: 'tam-boy besin-ayrinti',
    icerik: `
      ${g ? `<figure class="ba-kapak">
        <img src="${g.kapak}" alt="${esc(g.alt)}" width="1200" height="1200" decoding="async" fetchpriority="high">
        ${g.temsili ? '<span class="ba-temsili">temsilî</span>' : ''}
        ${g.foto ? `<figcaption>Fotoğraf: ${esc(g.foto)}, Pexels</figcaption>` : ''}
      </figure>` : ''}
      <div class="ba-baslik">
        <p class="ikincil">${esc(besin.kat || '')}${t ? `, ${t.sure} dakika` : ''}. 1 porsiyon ≈ ${sayi(porsiyonG)} g</p>
      </div>
      <div class="ba-kutular" data-kutular aria-live="polite">${kutular()}</div>
      <div class="ba-olcek">
        <span class="etiket">Porsiyon</span>
        <div class="adimlayici">
          <button class="ikon-dugme" data-n="-0.5" aria-label="Yarım porsiyon azalt">${ikon('eksi')}</button>
          <b data-n-yaz>${porYazi()}</b>
          <button class="ikon-dugme" data-n="0.5" aria-label="Yarım porsiyon artır">${ikon('arti')}</button>
        </div>
      </div>
      ${t ? `
      <section aria-labelledby="ba-malz">
        <p class="bolum-baslik" id="ba-malz">Malzemeler</p>
        <div class="satir arasi ba-malz-ust"><span class="ikincil" data-malz-n>${porYazi()} için</span>
          <button class="metin-dugme kucuk" data-tencere>Tarifin tamamı (${t.porsiyon} porsiyon)</button></div>
        <ul class="ba-malzeme" data-malzemeler>${malzemeler()}</ul>
      </section>
      <section aria-labelledby="ba-haz">
        <p class="bolum-baslik" id="ba-haz">Hazırlanışı</p>
        <ol class="ba-adimlar">${t.adimlar.map((a) => `<li><p>${esc(a.m)}</p>${a.dk ? `<span class="rozet">${ikon('saat', 'k')} ${a.dk} dk</span>` : ''}</li>`).join('')}</ol>
        <p class="ikincil kucuk">Adımlardaki su ve süreler ${t.porsiyon} porsiyonluk tarif içindir.</p>
        <button class="dugme ikincil-d tam" data-adim-adim>${ikon('kitap', 'k')} Adım adım pişir</button>
      </section>` : ''}
      ${hafifKutu()}
      <div class="ba-ogun bolumlu ogun-secici" role="group" aria-label="Öğün">${OGUNLER.map((o) => `<button class="cip" data-ogun="${o.id}" aria-pressed="${o.id === ogun}">${o.ad}</button>`).join('')}</div>
      ${porsiyonAc ? '<button class="metin-dugme kucuk ba-baska" data-baska>Gramla ya da elle ölçerek ekle</button>' : ''}
      <div class="yapiskan-alt"><button class="dugme tam" data-kaydet>${ikon('arti', 'k')} <span data-ekle-yaz>Öğüne ekle (${sayi(besinDeger(besin, porsiyonG).k)} kcal)</span></button></div>`,
  });

  function guncelle() {
    sayfa.querySelector('[data-kutular]').innerHTML = kutular();
    sayfa.querySelector('[data-n-yaz]').textContent = porYazi();
    if (t) {
      sayfa.querySelector('[data-malzemeler]').innerHTML = malzemeler();
      sayfa.querySelector('[data-malz-n]').textContent = `${porYazi()} için`;
    }
    sayfa.querySelector('[data-ekle-yaz]').textContent = `Öğüne ekle (${sayi(besinDeger(besin, n * porsiyonG).k)} kcal)`;
  }

  sayfa.addEventListener('click', async (e) => {
    const k = (s) => e.target.closest(s);
    const dn = k('[data-n]');
    if (dn) { n = Math.min(t ? Math.max(8, t.porsiyon) : 8, Math.max(0.5, n + +dn.dataset.n)); titret(); guncelle(); return; }
    if (k('[data-tencere]')) { n = t.porsiyon; guncelle(); sayfa.querySelector('[data-malzemeler]').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const o = k('[data-ogun]');
    if (o) { ogun = o.dataset.ogun; sayfa.querySelectorAll('[data-ogun]').forEach((x) => x.setAttribute('aria-pressed', x === o)); return; }
    if (k('[data-adim-adim]')) { adimAdimAc(besin, t, n); return; }
    if (k('[data-hafif]')) { const { tarifDetayAc } = await import('./haftalikEkran.js'); tarifDetayAc(hafif.id, { tarih, ogun }); return; }
    if (k('[data-baska]')) { kapat(); setTimeout(() => porsiyonAc(besin, { tarih, ogun, onBitti }), 240); return; }
    if (k('[data-kaydet]')) {
      const gr = Math.round(n * porsiyonG);
      const d = besinDeger(besin, gr);
      store.guncelle((s) => {
        gun(tarih).ogun[ogun].push({ id: uid(), fid: besin.id, ad: besin.ad, g: gr, por: 'gram', mik: gr, ...d, ...saatEk(tarih) });
        s.son = [besin.id, ...s.son.filter((x) => x !== besin.id)].slice(0, 40);
      });
      titret(15);
      bildir(`${besin.ad} eklendi, ${sayi(d.k)} kcal`);
      kapat(); onBitti?.();
    }
  });
  return { kapat };
}

// ---------- Adım adım pişir (§5.1) ----------
// Tam ekran, adım başına bir sayfa, büyük yazı; o adımın malzemeleri ölçekli; süre varsa zamanlayıcı; ekran kararmaz.
export function adimAdimAc(besin, t, n = 1) {
  const oran = n / t.porsiyon;
  let i = 0;
  let sayac = null, kalan = 0;
  let kilit = null;
  const ekranAcik = async () => {
    try {
      if ('wakeLock' in navigator) kilit = await navigator.wakeLock.request('screen');
      else await window.Capacitor?.Plugins?.KeepAwake?.keepAwake?.();
    } catch { /* izin yoksa sessizce geç */ }
  };
  const gorunurluk = () => { if (document.visibilityState === 'visible' && kilit?.released !== false) ekranAcik(); };
  const malz = new Map(t.malzemeler.map((x) => [x.fid, x]));

  const { sayfa, kapat } = sayfaAc({
    baslik: besin.ad,
    sinif: 'tam-boy adim-modu',
    icerik: '<div class="am-ilerleme" aria-hidden="true"><i data-cubuk></i></div><div class="am-govde" data-govde aria-live="polite"></div>',
    onKapat: () => {
      clearInterval(sayac);
      document.removeEventListener('visibilitychange', gorunurluk);
      try { kilit?.release(); window.Capacitor?.Plugins?.KeepAwake?.allowSleep?.(); } catch { /* yok */ }
    },
  });
  ekranAcik();
  document.addEventListener('visibilitychange', gorunurluk);
  const govde = sayfa.querySelector('[data-govde]');
  const dk = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function ciz() {
    const a = t.adimlar[i];
    sayfa.querySelector('[data-cubuk]').style.width = `${((i + 1) / t.adimlar.length) * 100}%`;
    govde.innerHTML = `
      <p class="am-no">Adım ${i + 1} / ${t.adimlar.length}</p>
      <p class="am-metin">${esc(a.m)}</p>
      ${(a.mal || []).length ? `<ul class="ba-malzeme am-malz">${a.mal.map((f) => { const x = malz.get(f); return `<li><span class="ba-mf" aria-hidden="true">${monogram(f)}</span><span class="ba-mm"><b>${esc(malzemeAdi(f))}</b><span>${esc(olcuOlcekle(x.o, oran))}</span></span><small>${sayi(Math.max(1, Math.round(x.g * oran)))} g</small></li>`; }).join('')}</ul>` : ''}
      ${a.dk ? `<button class="dugme ikincil-d tam" data-sayac>${ikon('saat', 'k')} <span data-sayac-yaz>${sayac ? dk(kalan) : `${a.dk} dakikalık zamanlayıcı`}</span></button>` : ''}
      <div class="ikili-eylem am-eylem">
        <button class="dugme ikincil-d" data-onceki ${i === 0 ? 'disabled' : ''}>${ikon('sol', 'k')} Önceki</button>
        <button class="dugme" data-sonraki>${i === t.adimlar.length - 1 ? `${ikon('tamam', 'k')} Bitti` : `Sonraki ${ikon('sag', 'k')}`}</button>
      </div>`;
  }
  const git = (y) => {
    if (y < 0) return;
    if (y >= t.adimlar.length) { kapat(); bildir('Afiyet olsun'); return; }
    if (y !== i) { clearInterval(sayac); sayac = null; }
    i = y; titret(); ciz();
  };
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-onceki]')) { git(i - 1); return; }
    if (e.target.closest('[data-sonraki]')) { git(i + 1); return; }
    if (e.target.closest('[data-sayac]')) {
      if (sayac) { clearInterval(sayac); sayac = null; ciz(); return; }
      kalan = t.adimlar[i].dk * 60;
      sayac = setInterval(() => {
        kalan--;
        const y = sayfa.querySelector('[data-sayac-yaz]');
        if (y) y.textContent = dk(Math.max(0, kalan));
        if (kalan <= 0) { clearInterval(sayac); sayac = null; titret(400); bildir('Süre doldu'); ciz(); }
      }, 1000);
      ciz();
    }
  });
  // Kaydırarak geç
  let x0 = null;
  govde.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  govde.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) git(i + (dx < 0 ? 1 : -1));
  }, { passive: true });
  ciz();
  return { kapat };
}

// Hafif tarif (tarifler.js) için adım adım: adımlar düz metin; süre metinden okunur ("15 dakika", "8–9 dakika" → üst sınır).
// Adımın malzemesi tarifte yazılı değil; adı metinde geçen malzemeler gösterilir.
export function tarifAdimAdimAc(t, n = 1) {
  const dakika = (m) => { const x = m.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*dakika/); const d = x ? +(x[2] || x[1]) : null; return d && d <= 60 ? d : null; };
  const kok = (fid) => malzemeAdi(fid).toLocaleLowerCase('tr').split(/\s+/)[0].slice(0, 5);
  const adimlar = t.adimlar.map((m) => ({ m, dk: dakika(m), mal: t.malzemeler.filter((x) => m.toLocaleLowerCase('tr').includes(kok(x.fid))).map((x) => x.fid) }));
  return adimAdimAc({ ad: t.ad }, { ...t, adimlar }, n);
}
