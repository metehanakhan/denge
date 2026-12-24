// Hız seçimi (kurulum ve Profil; 24 Aralık): üstte kilonun yolu, altta her hız bir satır. Satırda haftalık kilo, günlük kalori,
// tahmini varış ayı ve varışa kalan sürenin çubuğu. Seçim değişince yol da değişir. Yeni hesap yok: sayılar calc.js
// hizSecenekleri()'nden (plan() ve hallYolu()). Ekranda aynı hızı gösterecek iki seçenek hiçbir zaman yan yana durmaz.
import { hizSecenekleri } from './calc.js';
import { ikon, esc, sayi, ondalik } from './ui.js';

const ayYaz = (gun, bugun, bicim = 'short') => { const d = new Date(bugun); d.setDate(d.getDate() + gun); return d.toLocaleDateString('tr-TR', { month: bicim, year: 'numeric' }); };

/** Saf: satırların verisi. Hız kilo verme dönemi içindir: bakım ve molada da o dönemin sayıları.
 *  Kalıcı kilitli hız (ilaç, yaş, sağlıklı kilo) listede yer almaz, nedeni altta yazar; hızlı kayıp uyarısının 4 haftalık
 *  kilidi geçicidir, o satır kapalı görünür. */
export function hizKartVerisi(p, { bugun = new Date(), kayitli = false } = {}) {
  const l = hizSecenekleri({ ...p, mod: 'kayip' }, undefined, { kayitli });
  const enUzun = Math.max(...l.map((x) => x.varisGun || 0), 1);
  return l.map((x) => ({
    v: x.v, ad: x.ad, acik: x.acik, kilit: x.kilit || null, gecici: /4 hafta/.test(x.kilit || ''), sinir: x.sinir || null, degerler: x.degerler,
    tam: !x.kilit && Math.abs(x.haftalikKg - (p.kilo * x.v) / 100) < 0.06, // "kilonun %…'i" cümlesi yalnız gerçekten o hızdaysa
    haftada: !x.kilit && x.haftalikKg > 0.05 ? x.haftalikKg : null, kcal: x.kilit ? null : x.hedef,
    varis: !x.kilit && x.varisGun != null ? ayYaz(x.varisGun, bugun) : null, varisGun: x.varisGun ?? null, sure: x.varisGun ? x.varisGun / enUzun : null,
    yol: x.yol || null, basKg: x.basKg, hedefKg: x.hedefKg,
  }));
}
// Kayıtlı hız listede yoksa (sınır onu başka bir hızla aynı yaptıysa) onun yerine duran seçenek
export const hizGecerli = (l, v) => (l.find((x) => !x.kilit && x.v === v) || l.find((x) => !x.kilit && x.degerler.includes(v)) || l.filter((x) => !x.kilit).at(-1))?.v ?? v;

const SINIF = { 0.5: 'rahat', 0.75: 'dengeli', 1: 'hizli' };
export function hizKartlari(l, secili, { onerilen = 0.75, aciklama = true } = {}) {
  const satir = (x) => `<button type="button" class="hz-kart ${SINIF[x.v]}" data-hiz="${x.v}" aria-pressed="${!x.kilit && x.v === secili}"${x.kilit ? ' disabled aria-disabled="true"' : ''}>
      <span class="hz-ad">${x.ad}${x.v === onerilen && !x.kilit ? '<em class="hz-oneri">önerilen</em>' : ''}</span>
      ${x.kilit ? `<span class="hz-kapali">${ikon('kilit', 'k')}4 hafta kapalı</span>` : `<b class="hz-kg">${x.haftada != null ? `~${ondalik(x.haftada)}<small>kg/hafta</small>` : '<small class="yalin">Hedefine göre</small>'}</b>
      <span class="hz-kcal"><b>${sayi(x.kcal)}</b> kcal, günde</span>
      <span class="hz-tarih">${x.varis || (x.yol ? '3 yıldan uzun' : '')}</span>
      ${x.sure ? `<i class="hz-sure" aria-hidden="true"><i style="width:${Math.max(8, Math.round(x.sure * 100))}%"></i></i>` : ''}`}</button>`;
  return `<div class="hz-kartlar" role="group" aria-label="Hız">${l.filter((x) => !x.kilit || x.gecici).map(satir).join('')}</div>
    ${aciklama ? hizAciklama(l, secili) : ''}${hizNotu(l)}`;
}

// Seçilen hızın tek cümlesi. kisa: kurulumda satırların üstünde durur (Devam düğmesi kapatmaz); hızı satır zaten yazdığı
// için "Haftada kilonun %…'i" cümlesi yok. Bütün cümleler aynı yerde: seçim değişince ekran kaymaz.
export function hizAciklama(l, secili, { kisa = false } = {}) {
  // Sınıra yaklaşan hızda da yüzde cümlesi yazılmaz: gerçek hız satırda, daha düşük
  const cumle = (x) => (kisa || !x.tam ? x.acik.replace(/^[^.]*\.\s/, '') : x.acik) + (kisa && x.v >= 1 ? ' Daha çok açlık ve yorgunluk olabilir.' : '');
  return `<div class="hz-aciklar" aria-live="polite">${l.filter((x) => !x.kilit).map((x) => `<p class="hz-acik" data-hiz-acik="${x.v}"${x.v === secili ? '' : ' hidden'}>${esc(cumle(x))}</p>`).join('')}</div>`;
}

// Daha hızlısının neden olmadığı (tek cümle)
export function hizNotu(l) {
  const acik = l.filter((x) => !x.kilit);
  const gecici = l.find((x) => x.gecici), kalici = l.find((x) => x.kilit && !x.gecici), sinir = acik.find((x) => x.sinir);
  const not = gecici ? gecici.kilit : kalici ? `Daha hızlısı ${kalici.kilit.charAt(0).toLocaleLowerCase('tr')}${kalici.kilit.slice(1)}`
    : sinir ? (sinir.degerler.includes(1) ? (sinir.sinir.startsWith('Güvenlik') ? 'Daha hızlısı senin için güvenli değil' : `Daha hızlısı kapalı. ${sinir.sinir}`) : sinir.sinir) : null;
  return not ? `<p class="kilit-neden hz-kilit" data-kilit-neden>${ikon('kilit', 'k')}<span>${esc(not)}</span></p>` : '';
}

/** Kilonun yolu: bütün hızların çizgisi soluk, seçilen parlak; seçilenin ucunda varış ayı. l: hizKartVerisi */
export function hizYoluCiz(l, secili) {
  const acik = l.filter((x) => !x.kilit && x.yol?.length > 1), x = acik.find((y) => y.v === secili) || acik[0];
  if (!x) return '';
  const son = Math.max(...acik.map((y) => y.varisGun || y.yol.at(-1).g)), fark = x.basKg - x.hedefKg || 1;
  const nokta = (y) => { const n = y.yol.filter((_, i) => i % 3 === 0); return [...n, { g: y.varisGun || y.yol.at(-1).g, kg: y.varisGun ? y.hedefKg : y.yol.at(-1).kg }].map((q) => [(q.g / son) * 300, 8 + ((x.basKg - q.kg) / fark) * 64]); };
  const yol = (n) => n.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
  const n = nokta(x), [ux, uy] = n.at(-1);
  return `<div class="hy" role="img" aria-label="${ondalik(x.basKg)} kilodan ${ondalik(x.hedefKg)} kiloya${x.varis ? `, tahmini varış ${x.varis}` : ''}">
    <div class="hy-cizim"><svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path class="hy-alan" d="${yol(n)}L${ux.toFixed(1)} 80H0Z"/>${acik.filter((y) => y !== x).map((y) => `<path class="hy-oteki" d="${yol(nokta(y))}"/>`).join('')}<path class="hy-cizgi" d="${yol(n)}"/></svg>
    <i class="hy-uc" style="left:${(ux / 3).toFixed(1)}%;top:${((uy / 80) * 100).toFixed(1)}%" aria-hidden="true"></i></div>
    <span class="hy-bugun" aria-hidden="true">Bugün</span>${x.varis ? `<b class="hy-varis" style="--x:${(ux / 3).toFixed(1)}%" aria-hidden="true">${x.varis}</b>` : ''}</div>`;
}

// Seçim yerinde güncellenir (ekran yeniden çizilmez, odak satırda kalır)
export function hizSecildi(kok, v, l = null) {
  for (const b of kok.querySelectorAll('[data-hiz]')) b.setAttribute('aria-pressed', String(+b.dataset.hiz === v));
  for (const a of kok.querySelectorAll('[data-hiz-acik]')) a.hidden = +a.dataset.hizAcik !== v;
  const y = kok.querySelector('[data-hiz-yol]');
  if (y && l) y.innerHTML = hizYoluCiz(l, v);
}
