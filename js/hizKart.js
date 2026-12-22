// Hız seçimi, yatay kartlar (İyileştirme Y-14; kurulum ve Profil). Her kartta büyük "~0,8 kg/hafta", altında küçük tahmini
// varış ayı; açıklama yalnız seçilince, kartların altında. Yeni hesap yok: sayılar calc.js hizSecenekleri()'nden (plan() ve
// hallYolu()). Kilit ve sınır nedenleri seçimden bağımsız hep görünür. Tembel: yalnız kurulum ve Daha yükler.
import { HIZLAR, hizSecenekleri } from './calc.js';
import { ikon, esc, sayi, ondalik } from './ui.js';

const ayYaz = (gun, bugun) => { const d = new Date(bugun); d.setDate(d.getDate() + gun); return d.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' }); };

/** Saf: kartların verisi. hepsi: Profil'de üç hız da kalır (aynı güvenlik sınırına takılanlar aynı sayıları gösterir);
 *  kurulumda aynı kcal'e düşenler tek karttır. Hız kilo verme dönemi içindir: bakım ve molada da o dönemin sayıları. */
export function hizKartVerisi(p, { hepsi = false, bugun = new Date() } = {}) {
  const l = hizSecenekleri({ ...p, mod: 'kayip' });
  const ver = (h, x) => ({
    v: h.v, ad: h.ad, acik: h.acik, kilit: x.kilit || null,
    // Profil'de aynı sınıra takılan hızlar ayrı kart kalır: neden aynı sayıyı gösterdikleri yazılır
    sinir: !x.sinir ? null : hepsi ? `${x.degerler.map((v) => HIZLAR.find((y) => y.v === v).ad).join(' ve ')} aynı sonucu verir. ${x.sinir}` : x.sinir,
    haftada: !x.kilit && x.haftalikKg > 0.05 ? x.haftalikKg : null, kcal: x.kilit ? null : x.hedef,
    varis: !x.kilit && x.varisGun != null ? ayYaz(x.varisGun, bugun) : null,
  });
  if (hepsi) return HIZLAR.map((h) => ver(h, l.find((x) => x.degerler.includes(h.v))));
  // Kurulumda ekranda aynı sayıyı gösterecek iki hız da tek karttır (ör. güvenlik sınırı Hızlı'yı Dengeli'nin 10 kcal altında
  // tutar): Dengeli kalır, nedeni altta yazar. Hesap ve sınır değişmez.
  const k = [];
  for (const x of l.map((y) => ver(y, y))) {
    const once = k.at(-1);
    const ayni = once && !once.kilit && !x.kilit && x.haftada != null && once.haftada != null && ondalik(once.haftada) === ondalik(x.haftada) && once.varis === x.varis;
    if (!ayni) { k.push(x); continue; }
    const [kalan, giden] = once.v === 0.75 ? [once, x] : [x, once];
    k[k.length - 1] = { ...kalan, sinir: once.sinir || x.sinir || `${giden.ad}, güvenlik sınırı nedeniyle ${kalan.ad} ile aynı sonucu verir` };
  }
  return k;
}

export function hizKartlari(l, secili, { onerilen = null } = {}) {
  const kart = (x) => `<button type="button" class="hz-kart" data-hiz="${x.v}" aria-pressed="${!x.kilit && x.v === secili}"${x.kilit ? ' disabled aria-disabled="true"' : ''}>
      <span class="hz-ad">${x.ad}</span>
      ${x.kilit ? `<span class="hz-kapali">${ikon('kilit', 'k')}Kapalı</span>` : `${x.haftada != null ? `<b class="hz-kg">~${ondalik(x.haftada)}<small>kg/hafta</small></b>` : ''}<span class="hz-tarih">${x.varis ? `~${x.varis}` : 'Hedefine göre'}</span>`}
      ${x.v === onerilen && !x.kilit ? '<em class="hz-oneri">önerilen</em>' : ''}</button>`;
  return `<div class="hz-kartlar" role="group" aria-label="Hız">${l.map(kart).join('')}</div>
    ${hizNotlari(l, secili, true)}`;
}

// Seçilen hızın açıklaması ve kilit / sınır nedenleri. Kurulumda kalori göstergede yazdığı için cümlede tekrar etmez.
export function hizNotlari(l, secili, kalori = false) {
  // Sınıra takılan hızda "Haftada kilonun %…'i" cümlesi yazılmaz: gerçek hız kartta, daha düşük
  // Aynı neden bir kez: "Dengeli, Hızlı: …" (kilit) ya da yalnız cümle (sınır)
  const kilitler = new Map();
  for (const x of l) if (x.kilit) kilitler.set(x.kilit, [...(kilitler.get(x.kilit) || []), x.ad]);
  const notlar = [...[...kilitler].map(([n, ad]) => `${ad.join(', ')}: ${n}`), ...new Set(l.map((x) => x.sinir).filter(Boolean))];
  return `<div aria-live="polite">${l.filter((x) => !x.kilit).map((x) => `<p class="hz-acik" data-hiz-acik="${x.v}"${x.v === secili ? '' : ' hidden'}>${kalori ? `Günde ${sayi(x.kcal)} kcal. ` : ''}${esc(x.sinir ? x.acik.replace(/^[^.]*\.\s/, '') : x.acik)}</p>`).join('')}</div>
    ${notlar.map((n) => `<p class="kilit-neden hz-kilit" data-kilit-neden>${ikon('kilit', 'k')}<span>${esc(n)}</span></p>`).join('')}`;
}

// Seçim yerinde güncellenir (ekran yeniden çizilmez, odak kartta kalır)
export function hizSecildi(kok, v) {
  for (const b of kok.querySelectorAll('[data-hiz]')) b.setAttribute('aria-pressed', String(+b.dataset.hiz === v));
  for (const a of kok.querySelectorAll('[data-hiz-acik]')) a.hidden = +a.dataset.hizAcik !== v;
}
