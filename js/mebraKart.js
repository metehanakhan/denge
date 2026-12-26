// Mebra etkileşimli cevap kartları (docs/tasarim/MEBRA.md §Kartlar): su bardakları, kalori halkası, tarif kaydırması,
// tartı grafiği, ölçü adımlayıcı, kalori açığı denklemi, seri haftası, bugünün 3 adımı. Ölçüler, eğriler ve süreler
// prototipten (.claude/taslak/kiloa-top/top.html). Kartlar her dokunuşta store'a yazar (ana sayfa ve öbür ekranlar
// hemen güncellenir) ve sayıları yeniden store ile calc.js'ten okur; burada hesap uydurulmaz. Metinler textContent.
import { store, anahtar, gun, uid, gunEkle, gunFarki, saatEk } from './store.js';
import { sayi, ondalik, azHareket, AYLAR_K } from './ui.js';
import { HAREKETLER, hareketKcal } from './calc.js';
import { OLCU_AD, yonelmeEki } from './beden.js';
import * as M from './mebra.js';
import { tarifDetayi, sureYaz, hafifAnahtar, porsiyonKalemi, tarifBilgi, tarifGorsel } from './mebraTarif.js';
import { olcekliTarif } from './mebraMutfak.js';
import { wGunKart } from './mebraGunKart.js'; // bütün gün tek kart
import { wSayim } from './mebraSayimKart.js'; // kaç ürün var, rafta ne var, tek tek say
import { KUTULAR, besinFoto, ortala } from './mebraKutu.js'; // besin, menü, hafta, günün öğünleri
import './mebraKutuGorsel.js'; // öğüt, seçilen yiyecekler, günün planı, uyku ve nabız, kilo, program
import * as SG from './mebraSaglik.js'; // ==== 118/saglik ====
import * as Oy from './mebraOyun.js'; // 118/oyun

const OLCU_DE = { gogus: 'göğsünde', karin: 'karnında', bel: 'belinde', pantolonBel: 'pantolon belinde', kalca: 'kalçanda' };
const YONELME = { kahvalti: 'Kahvaltıya', ogle: 'Öğleye', aksam: 'Akşama', ara: 'Ara öğüne' };
const YAZILDI = { kahvalti: 'Kahvaltı yazıldı.', ogle: 'Öğle yemeği yazıldı.', aksam: 'Akşam yemeği yazıldı.', ara: 'Ara öğün yazıldı.' };
const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const azalt = () => azHareket();
const sure = (ms) => (azalt() ? 1 : ms);
let kimlik = 0; // SVG degrade kimlikleri: geçmişte birden çok kart olabilir

export const el = (etiket, sinif, metin) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
// Parçaları aralarında boşlukla yan yana (.mb-yanyana); işaret konmaz
function parcali(kok, parcalar) {
  kok.replaceChildren(); kok.classList.add('mb-yanyana');
  parcalar.forEach((p, i) => {
    if (i) kok.append(' ');
    kok.append(el('span', '', p));
  });
  return kok;
}
// Sayı sayarak değişir (prototip: 1 − (1 − p)³)
export function say(hedef, bas, son, ms, bicim) {
  if (azalt() || bas === son) { hedef.textContent = bicim(son); return; }
  const t0 = performance.now();
  const adim = (t) => { const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; hedef.textContent = bicim(bas + (son - bas) * e); if (p < 1) requestAnimationFrame(adim); };
  requestAnimationFrame(adim);
}
export const pop = (x) => !azalt() && x.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.4 }, { transform: 'scale(.96)', offset: 0.75 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
// Giriş: bulanıktan netleşir ve hafif yayla oturur (118/ekran); filtre yalnız geçişte, bitince kalkar (fill: backwards)
export function belirt(els, ara = 55) {
  if (azalt()) return;
  [...els].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(10px) scale(.98)', filter: 'blur(6px)' },
    { opacity: 1, transform: 'translateY(-1.5px) scale(1.004)', filter: 'blur(0)', offset: 0.62 }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
  { duration: 480, delay: i * ara, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
// Farede sürükleyerek yatay kaydırma (parmakla zaten kayar); sürüklemeden sonraki tıklama yutulur
export function kaydirilabilir(k) {
  let s = null;
  k.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') s = { x: e.clientX, l: k.scrollLeft, o: false }; });
  addEventListener('pointermove', (e) => { if (!s) return; const dx = e.clientX - s.x; if (Math.abs(dx) > 5) { s.o = true; k.classList.add('suruk'); } if (s.o) k.scrollLeft = s.l - dx; });
  addEventListener('pointerup', () => { k.classList.remove('suruk'); setTimeout(() => (s = null), 0); });
  k.addEventListener('click', (e) => { if (s?.o) { e.stopPropagation(); e.preventDefault(); } }, true);
  k.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && k.scrollWidth > k.clientWidth) { k.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
}
const durum = () => M.gunOzeti(store.get());

// ---------- Su: hedef kadar bardak (8 sütun), dokun doldur, dolu bardağa dokun geri al ----------
function wSu(w, x) {
  const k = el('div', 'mb-w mb-w-su');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', 'Su'), el('span', 'mb-w-deger'));
  const sira = el('div', 'mb-bardaklar');
  const alt = el('span', 'mb-w-alt', 'İçtiğin bardağa dokun, ben sayarım');
  k.append(bas, sira, alt);
  const hedefB = (d) => Math.min(16, Math.max(1, Math.ceil(d.suH / d.bardak)));
  const doluB = (d) => Math.floor(d.su / d.bardak + 1e-6);
  const yaz = () => {
    const d = durum();
    const n = hedefB(d);
    while (sira.children.length < n) {
      const i = sira.children.length;
      const b = el('button', 'mb-bardak'); b.type = 'button'; b.setAttribute('aria-label', `${i + 1}. bardak`); b.append(el('i'));
      b.addEventListener('click', () => dokun(i, b));
      sira.append(b);
    }
    while (sira.children.length > n) sira.lastChild.remove();
    const dolu = doluB(d);
    bas.lastChild.textContent = `${Math.min(dolu, n)} / ${n} bardak`;
    [...sira.children].forEach((b, i) => { b.classList.toggle('dolu', i < dolu); b.setAttribute('aria-pressed', String(i < dolu)); });
  };
  async function dokun(i, b) {
    const { suEkle } = await import('./sayfalar.js');
    const d = durum();
    const once = doluB(d), n = hedefB(d);
    const yeni = i < once ? i : i + 1;
    if (yeni === once) return;
    suEkle(anahtar(), Math.max(-d.su, (yeni - once) * d.bardak));
    yaz();
    if (yeni > once) {
      pop(b);
      if (yeni >= n) { alt.textContent = 'Bugünkü su hedefin tamam. Çok güzel gidiyorsun.'; x.antik('takla'); }
      else alt.textContent = `${n - yeni} bardak kaldı`;
    } else alt.textContent = 'Geri aldım; yanlış dokunduysan sorun değil';
  }
  k._yenile = yaz;
  yaz();
  return k;
}

// ---------- Kalori halkası: sıfırdan dolar, kalan sayarak iner; öğün satırları ve günlük hedef ----------
function wKalori(w, x) {
  const d = durum();
  const k = el('div', 'mb-w mb-w-kal');
  const r = 27, C = 2 * Math.PI * r, id = `mbKal${++kimlik}`;
  k.innerHTML = `<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB08F"/><stop offset="1" stop-color="#FF6B4A"/></linearGradient></defs><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--cizgi)" stroke-width="8"/><circle class="mb-yay" cx="38" cy="38" r="${r}" fill="none" stroke="url(#${id})" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 38 38)"/></svg><div class="mb-w-yigin"><span class="mb-w-alt"></span><b class="mb-w-buyuk"></b><div class="mb-satirlar"></div></div>`;
  const yay = k.querySelector('.mb-yay'), buyuk = k.querySelector('.mb-w-buyuk'), etiket = k.querySelector('.mb-w-alt'), sat = k.querySelector('.mb-satirlar');
  let onceKalan = d.hedef;
  const yaz = (ilk = false) => {
    const g = durum();
    const son = C * (1 - Math.min(1, g.t.k / Math.max(1, g.hedef)));
    if (ilk && !azalt()) yay.animate([{ strokeDashoffset: C }, { strokeDashoffset: son }], { duration: 900, delay: 150, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished.then(() => yay.setAttribute('stroke-dashoffset', String(son))).catch(() => {});
    else yay.setAttribute('stroke-dashoffset', String(son));
    etiket.textContent = g.kalan >= 0 ? 'Bugün kalan' : 'Hedefin üstünde';
    say(buyuk, onceKalan, Math.abs(g.kalan), ilk ? 900 : 600, (n) => `${sayi(n)} kcal`);
    onceKalan = Math.abs(g.kalan);
    sat.replaceChildren();
    for (const o of g.ogunler.filter((z) => z.n)) { const s2 = el('span'); s2.append(el('span', '', o.ad), el('b', '', `${sayi(o.k)} kcal`)); sat.append(s2); }
    const h = el('span', 'mb-hedef'); h.append(el('span', '', 'Günlük hedef'), el('b', '', `${sayi(g.hedef)} kcal`)); sat.append(h);
  };
  k._yenile = () => yaz(false);
  yaz(true);
  return k;
}

// ---------- Tarifler: fotoğraflı kartlar, yatay kaydırma; seçince öğüne yazılır, öbürleri solar, kalan sayar ----------
function wTarif(w, x) {
  const k = el('div', 'mb-w-tarif');
  const sira = el('div', 'mb-tarifler');
  const not = el('p', 'mb-w-not');
  k.append(sira, not);
  kaydirilabilir(sira);
  const tarih = anahtar();
  // Anahtarlar: "y:<yemek>" ya da "h:<hafif tarif>"; eski kayıtlarda yalnız hafif tarif kimlikleri (idler)
  const kler = w.kler || (w.idler || []).map(hafifAnahtar);
  const ekle_ = w.ekle !== false && w.ogun;
  for (const tk of kler) {
    const t = tarifBilgi(tk);
    if (!t) continue;
    const kart = el('div', 'mb-tarif');
    kart.dataset.k = tk;
    const foto = tarifGorsel(tk)?.kucuk;
    if (foto) {
      const kap = el('div', 'mb-tarif-foto');
      const im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false;
      im.onload = () => im.classList.add('yuklendi'); im.onerror = () => kap.replaceWith(harfKutusu(t.ad, 'mb-harf mb-tarif-harf'));
      im.src = foto; ortala(im, { pay: 0.94 }); kap.append(im); kart.append(kap);
    } else kart.append(harfKutusu(t.ad, 'mb-harf mb-tarif-harf'));
    const govde = el('div', 'mb-tarif-g');
    const ad = el('button', 'mb-tarif-ad', t.ad); ad.type = 'button';
    ad.addEventListener('click', () => x.sor?.(`${t.ad} tarifi`, { tarifZorla: tk }));
    if (w.sirali) ad.prepend(el('span', 'mb-tarif-no', String(sira.children.length + 1)));
    govde.append(ad, parcali(el('span', 'mb-w-alt'), [`${sayi(t.kcal)} kcal`, `${sayi(Math.round(t.p))} g protein`, ...(t.sure ? [sureYaz(t.sure)] : [])]));
    if (w.eksik?.[tk]) govde.append(el('span', `mb-tarif-eksik${/^Eksik/.test(w.eksik[tk]) ? '' : ' tamam'}`, w.eksik[tk]));
    const bak = el('button', ekle_ ? 'mb-w-ikinci mb-tarif-bak' : 'mb-w-ana mb-tarif-bak', 'Tarifi'); bak.type = 'button';
    bak.addEventListener('click', () => x.sor?.(`${t.ad} tarifi`, { tarifZorla: tk }));
    const dd = el('div', 'mb-tarif-dugmeler'); dd.append(bak);
    if (ekle_) {
      const d = el('button', 'mb-tarif-ekle', `${YONELME[w.ogun] || 'Öğüne'} ekle`); d.type = 'button';
      const secili = w.secilen && (w.secilen === tk || hafifAnahtar(w.secilen) === tk);
      if (w.secilen) { if (secili) { d.textContent = '✓ Eklendi'; d.classList.add('tamam'); } else kart.classList.add('soluk'); d.disabled = true; }
      d.addEventListener('click', () => {
        if (k.dataset.secildi || w.secilen) return;
        const kalem = porsiyonKalemi(tk);
        if (!kalem) return;
        k.dataset.secildi = '1';
        const once = durum().kalan;
        store.guncelle(() => { gun(tarih).ogun[w.ogun].push({ id: uid(), ...kalem }); });
        d.textContent = '✓ Eklendi'; d.classList.add('tamam'); pop(d);
        sira.querySelectorAll('.mb-tarif').forEach((z) => { if (z !== kart) z.classList.add('soluk'); const e = z.querySelector('.mb-tarif-ekle'); if (e) e.disabled = true; });
        const sonra = durum();
        if (w.kayit || sonra.kayit || sonra.ogrenme) not.textContent = YAZILDI[w.ogun];
        else { const b = el('b'); not.replaceChildren(`${YAZILDI[w.ogun]} Bugün kalan: `, b); say(b, Math.max(0, once), Math.max(0, sonra.kalan), 800, (n) => `${sayi(n)} kcal`); }
        belirt([not]);
        x.antik('zipla');
        x.cipler([`${t.ad} tarifi`, 'Kaç kalorim kaldı?', 'Suyum ne durumda?']);
        x.kaydet({ secilen: tk });
        x.tarifSec?.(tk);
      });
      dd.append(d);
    }
    govde.append(dd);
    kart.append(govde);
    sira.append(kart);
  }
  return sira.children.length ? k : null;
}

// ---------- Tartı: 14 gün; günlük tartı kesikli çizgi ve noktalar, 7 günlük ortalama soldan çizilen kalın degrade ----------
function wTarti() {
  const bugun = anahtar();
  const { l, ort } = M.tarti14(store.get(), bugun);
  const k = el('div', 'mb-w mb-w-tarti');
  if (l.length < 2) return null;
  const v = l.map((z) => z.kg), W = 300, H = 132, P = 12;
  const bas = gunEkle(bugun, -13);
  const min = Math.min(...v, ...ort) - 0.25, max = Math.max(...v, ...ort) + 0.25;
  const xg = (i) => P + (gunFarki(bas, l[i].t) * (W - 2 * P)) / 13;
  const y = (kg) => P + ((max - kg) * (H - 2 * P)) / (max - min);
  const yol = (d) => d.map((kg, i) => `${i ? 'L' : 'M'}${xg(i).toFixed(1)} ${y(kg).toFixed(1)}`).join(' ');
  const gunAd = (t) => { const [, a, g] = t.split('-').map(Number); return `${g} ${AYLAR_K[a - 1]}`; };
  const n = ++kimlik;
  k.innerHTML = `<div class="mb-w-bas"><b>Son 14 gün</b><span class="mb-w-deger">${ondalik(ort.at(-1))} kg ortalama</span></div>
  <svg class="mb-grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="14 günlük tartı grafiği">
    <defs><linearGradient id="mbTrG${n}" x1="0" x2="1"><stop offset="0" stop-color="#FFB08F"/><stop offset="1" stop-color="#9C7BFF"/></linearGradient>
    <linearGradient id="mbTrA${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98BFF" stop-opacity=".28"/><stop offset="1" stop-color="#B98BFF" stop-opacity="0"/></linearGradient></defs>
    <path class="mb-alan" d="${yol(ort)} L${xg(v.length - 1).toFixed(1)} ${H} L${xg(0).toFixed(1)} ${H}Z" fill="url(#mbTrA${n})"/>
    <path d="${yol(v)}" fill="none" stroke="var(--metin-2)" stroke-opacity=".5" stroke-width="1.3" stroke-dasharray="2 4"/>
    ${v.map((kg, i) => `<circle cx="${xg(i).toFixed(1)}" cy="${y(kg).toFixed(1)}" r="2.4" fill="var(--metin-2)" opacity=".65"/>`).join('')}
    <path class="mb-ort" d="${yol(ort)}" fill="none" stroke="url(#mbTrG${n})" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${azalt() ? 0 : 1}"/>
    <circle class="mb-son" cx="${xg(v.length - 1).toFixed(1)}" cy="${y(ort.at(-1)).toFixed(1)}" r="5" fill="#9C7BFF" stroke="var(--zemin)" stroke-width="2.5"/>
    <g class="mb-ip" opacity="0"><line y1="${P - 4}" y2="${H}" stroke="var(--metin-2)" stroke-opacity=".5"/><circle class="mb-ip-g" r="4" fill="var(--metin)"/><circle class="mb-ip-o" r="4.5" fill="#B98BFF" stroke="var(--zemin)" stroke-width="2"/></g>
  </svg>
  <span class="mb-w-alt mb-w-oku" aria-live="polite"></span>
  <div class="mb-efsane"><span><i></i>Günlük tartı</span><span><i class="mb-e-o"></i>7 günlük ortalama</span></div>`;
  const svg = k.querySelector('svg'), ip = k.querySelector('.mb-ip'), oku = k.querySelector('.mb-w-oku');
  const ipucuYaz = () => { oku.textContent = 'Grafiğe dokun: o günün tartısı ve ortalaması'; };
  ipucuYaz();
  if (!azalt()) {
    k.querySelector('.mb-ort').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, delay: 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    k.querySelector('.mb-alan').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 900, fill: 'backwards' });
    const son = k.querySelector('.mb-son');
    son.style.transformBox = 'fill-box'; son.style.transformOrigin = 'center';
    son.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.4)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 500, delay: 1400, fill: 'backwards', easing: 'ease-out' });
  }
  const goster = (e) => {
    const r = svg.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W;
    let i = 0;
    for (let j = 1; j < v.length; j++) if (Math.abs(xg(j) - px) < Math.abs(xg(i) - px)) i = j;
    ip.setAttribute('opacity', '1');
    const cizgi = ip.querySelector('line'); cizgi.setAttribute('x1', xg(i)); cizgi.setAttribute('x2', xg(i));
    ip.querySelector('.mb-ip-g').setAttribute('cx', xg(i)); ip.querySelector('.mb-ip-g').setAttribute('cy', y(v[i]));
    ip.querySelector('.mb-ip-o').setAttribute('cx', xg(i)); ip.querySelector('.mb-ip-o').setAttribute('cy', y(ort[i]));
    parcali(oku, [gunAd(l[i].t), `tartı ${ondalik(v[i])} kg`, `ortalama ${ondalik(ort[i])} kg`]);
  };
  svg.addEventListener('pointermove', goster);
  svg.addEventListener('pointerdown', goster);
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { ip.setAttribute('opacity', '0'); ipucuYaz(); } });
  k._goster = (i) => { const r = svg.getBoundingClientRect(); goster({ clientX: r.left + (xg(i) / W) * r.width }); };
  return k;
}

// ---------- Ölçü: yarım santim adımlayıcı ve Kaydet; bir alt bedene kalan sayarak değişir ----------
function wOlcu(w, x) {
  const k = el('div', 'mb-w mb-w-olcu');
  let deger = w.son ?? { bel: 90, karin: 95, gogus: 100 }[w.bolge] ?? 90;
  const bas = el('div', 'mb-w-bas');
  bas.append(el('b', '', `${buyukBas(OLCU_AD[w.bolge] || w.bolge)} ölçün`), el('span', 'mb-w-deger', w.son != null ? `son: ${ondalik(w.son)} cm` : 'ilk ölçü'));
  const adim = el('div', 'mb-adimla');
  const eksi = el('button', 'mb-ad-b', '−'); eksi.type = 'button'; eksi.setAttribute('aria-label', 'Yarım santim azalt');
  const cikti = el('output', 'mb-ad-d');
  const arti = el('button', 'mb-ad-b', '+'); arti.type = 'button'; arti.setAttribute('aria-label', 'Yarım santim artır');
  adim.append(eksi, cikti, arti);
  const kaydet = el('button', 'mb-w-ana', 'Kaydet'); kaydet.type = 'button';
  const not = el('p', 'mb-w-not');
  k.append(bas, adim, kaydet, not);
  const yaz = () => { cikti.textContent = `${ondalik(deger)} cm`; };
  [[eksi, -1], [arti, 1]].forEach(([b, yon]) => b.addEventListener('click', () => { deger = Math.max(30, Math.min(250, Math.round((deger + yon * 0.5) * 2) / 2)); yaz(); pop(cikti); kaydet.textContent = 'Kaydet'; kaydet.classList.remove('tamam'); }));
  kaydet.addEventListener('click', async () => {
    if (kaydet.classList.contains('tamam')) return;
    const once = M.olcuHedefi(store.get());
    const { olcuKaydet } = await import('./views/vucut.js');
    olcuKaydet(anahtar(), w.bolge, deger);
    const sonra = M.olcuHedefi(store.get());
    kaydet.textContent = '✓ Kaydedildi'; kaydet.classList.add('tamam');
    const son = w.son;
    if (once && sonra && sonra.simdiki === once.beden && sonra.marka === once.marka) { not.textContent = `Artık ${once.beden} bedene girdin. Bunu kutlamamız lazım.`; x.antik('takla'); }
    else if (once && sonra && sonra.marka === once.marka) {
      const b = el('b');
      not.replaceChildren(`${son != null && deger < son ? `Geçen ölçüden ${ondalik(son - deger)} cm incelmişsin. ` : ''}${yonelmeEki(sonra.beden)} ${OLCU_DE[sonra.bolge] || ''} `, b, ' kaldı.');
      say(b, once.kalan, sonra.kalan, 700, (n) => `${ondalik(Math.round(n * 10) / 10)} cm`);
      if (son != null && deger < son) x.antik('zipla');
    } else not.textContent = 'Kaydedildi. Bir sonraki ölçünü birkaç hafta sonra al; değişim yavaş görünür.';
    belirt([not]);
    x.kaydet({ son: deger });
  });
  yaz();
  return k;
}

// ---------- Kalori açığı: "Yaktığın − Hedefin = Açık" hapları sırayla; "Daha basit anlat" kumbara benzetmesi ----------
function wAcik(w, x) {
  const k = el('div', 'mb-w mb-w-acik');
  const den = el('div', 'mb-denklem');
  const hap = (ust, deger, vurgu = false) => { const s = el('span', vurgu ? 'mb-vurgu' : ''); s.append(el('small', '', ust), el('b', '', sayi(deger))); return s; };
  den.append(hap('Günde yaktığın', w.yakilan), el('i', '', '−'), hap('Hedefin', w.hedef), el('i', '', '='), hap('Açık', w.acik, true));
  const b = el('button', 'mb-w-ikinci', 'Daha basit anlat'); b.type = 'button';
  k.append(den, b);
  belirt(den.children, 90);
  b.addEventListener('click', async () => { b.remove(); const p = el('p', 'mb-w-not'); k.append(p); await x.akit(p, w.basit); });
  return k;
}

// ---------- Seri: son 7 gün; kayıt günleri degrade top, bugün kesikli nabız halkası ----------
function wZafer(w) {
  const k = el('div', `mb-w mb-w-zafer${w.kutlama ? ' kutlama' : ''}`);
  const bas = el('div', 'mb-w-bas');
  // 1.17 kutlama anı: başlık anın adı ("−5 kg", "30 günlük seri"), altında yıldız parıltısı
  if (w.kutlama) { const y = el('span', 'mb-kutlama-isik'); y.setAttribute('aria-hidden', 'true'); k.append(y); }
  // Yedi günün hepsi boşsa (ör. saatten gelen adım rozeti) boş daireler çizilmez; anın madalyası varsa o görünür
  const hafta = w.gunler.some((g) => g.dolu);
  bas.append(el('b', '', w.baslik || (w.seri >= 2 ? `${w.seri} gündür kayıttasın` : 'Bu hafta')));
  if (hafta) bas.append(el('span', 'mb-w-deger', w.etiket || 'son 7 gün'));
  if (w.rozet) { const im = el('img', 'mb-w-madalya'); im.alt = ''; im.decoding = 'async'; im.onerror = () => im.remove(); im.src = `./img/rozet/${w.rozet}.webp`; bas.prepend(im); }
  const h = el('div', 'mb-hafta');
  for (const g of w.gunler) {
    const d = el('span', `mb-gun${g.dolu ? ' dolu' : ''}${g.bugun ? ' bugun' : ''}`);
    d.setAttribute('aria-label', `${g.ad}: ${g.dolu ? 'kayıt var' : 'kayıt yok'}`);
    d.append(el('i'), el('small', '', g.ad));
    h.append(d);
  }
  k.append(bas); if (hafta) k.append(h);
  if (w.alt) k.append(el('span', 'mb-w-alt', w.alt));
  if (!azalt()) h.querySelectorAll('.mb-gun.dolu i').forEach((z, i) => z.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 380, delay: 120 + i * 70, fill: 'backwards', easing: 'ease-out' }));
  return k;
}

// ---------- Bugünün 3 adımı: işaretlenen üstü çizilir; yapılmış olanlar işaretli gelir; üçü bitince kutlama ----------
function wBugun(w, x) {
  const k = el('div', 'mb-w mb-w-bugun');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', 'Bugünün 3 adımı'), el('span', 'mb-w-deger'));
  const ilerle = el('div', 'mb-ilerle'); ilerle.append(el('i'));
  k.append(bas, ilerle);
  const tarih = anahtar();
  const eklenen = {}; // bu kartın yazdığı su (ml) ve yürüyüş (kayıt kimliği): geri alınabilir
  let kutlandi = false;
  const maddeler = (w.adimlar || []).map((a) => {
    const m = el('button', `mb-madde${a.tamam ? ' tamam' : ''}`); m.type = 'button'; m.dataset.id = a.id; m.setAttribute('aria-pressed', String(!!a.tamam));
    m.innerHTML = `<span class="mb-kutu">${TIK}</span><span class="mb-m-yazi"></span>`;
    m.lastChild.textContent = a.metin;
    m.addEventListener('click', () => tikla(a, m));
    k.append(m);
    return m;
  });
  const say_ = () => {
    const n = maddeler.filter((m) => m.classList.contains('tamam')).length;
    bas.lastChild.textContent = `${n} / ${maddeler.length}`;
    ilerle.firstChild.style.width = `${(n / Math.max(1, maddeler.length)) * 100}%`;
    if (n === maddeler.length && n && !kutlandi && k.isConnected && k.dataset.canli) {
      kutlandi = true; x.antik('takla');
      const p = el('p', 'mb-w-not', 'Günü tamamladın. Bugün kendinle gurur duyabilirsin.'); k.append(p); belirt([p]);
    }
    return n;
  };
  const isaretle = (m, t) => { m.classList.toggle('tamam', t); m.setAttribute('aria-pressed', String(t)); if (t) pop(m.firstChild); say_(); };
  async function tikla(a, m) {
    const t = !m.classList.contains('tamam');
    if (a.id === 'su') {
      const { suEkle } = await import('./sayfalar.js');
      const d = durum();
      if (t) { const ml = Math.max(0, d.suH - d.su); if (ml) { suEkle(tarih, ml); eklenen.su = ml; } isaretle(m, true); }
      else if (eklenen.su) { suEkle(tarih, -eklenen.su); eklenen.su = 0; isaretle(m, false); }
    } else if (a.id === 'ogun') {
      if (t) import('./yemekSec.js').then((y) => y.yemekEkleAc({ tarih, ogun: a.ogun })); // kayıt yazılınca kendiliğinden işaretlenir
    } else if (a.id === 'yuru') {
      if (t) {
        const h = HAREKETLER.find((z) => z.id === 'yuruyus');
        const kayit = { id: uid(), tip: h.id, ad: h.ad, dk: 10, kcal: hareketKcal(h.met, 10) };
        store.guncelle(() => { gun(tarih).hareket.push(kayit); });
        eklenen.yuru = kayit.id; isaretle(m, true);
      } else if (eklenen.yuru) {
        const id = eklenen.yuru; eklenen.yuru = null;
        store.guncelle(() => { const g = gun(tarih); g.hareket = g.hareket.filter((z) => z.id !== id); });
        isaretle(m, false);
      }
    }
  }
  // Başka ekrandan yazılınca (öğün eklendi, su arttı) işaretler güncellenir
  k._yenile = () => {
    const yeni = M.bugunAdimlari(durum());
    for (const a of yeni) { const m = maddeler.find((z) => z.dataset.id === a.id); if (m && a.tamam && !m.classList.contains('tamam')) isaretle(m, true); }
  };
  say_();
  setTimeout(() => { k.dataset.canli = '1'; }, 0);
  return k;
}

// ---------- Tarif anı: zamanlayıcı hapı (gerçek süre; ekran kapanırsa bildirim) ----------
const bicim = (sn) => `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}`;
export function zamanlayici(dk, x, { ad = '', no = 0 } = {}) {
  const b = el('button', 'mb-zaman'); b.type = 'button';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="var(--cizgi)" stroke-width="2.5"/><circle class="mb-z-yay" cx="12" cy="12" r="9" fill="none" stroke="var(--vurgu)" stroke-width="2.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" transform="rotate(-90 12 12)"/></svg><span></span>';
  const yazi = b.lastChild, yay = b.querySelector('.mb-z-yay');
  const toplam = dk * 60;
  let kalan = toplam, bitis = 0, saat = 0, iptal = null;
  const calisiyor = () => !!bitis;
  const yaz = () => {
    if (calisiyor()) yazi.textContent = bicim(Math.ceil(kalan));
    else if (kalan >= toplam) yazi.textContent = `${sureYaz(dk)} başlat`;
    else if (kalan <= 0) yazi.textContent = 'Süre doldu';
    else parcali(yazi, [bicim(Math.ceil(kalan)), 'devam']);
    yay.setAttribute('stroke-dashoffset', String(1 - kalan / toplam));
    b.setAttribute('aria-label', calisiyor() ? `Zamanlayıcı çalışıyor, ${bicim(Math.ceil(kalan))} kaldı. Duraklatmak için dokun` : yazi.textContent);
  };
  const dur = () => { clearInterval(saat); saat = 0; bitis = 0; b.classList.remove('calisiyor'); };
  const tik = () => {
    kalan = Math.max(0, (bitis - Date.now()) / 1000);
    if (kalan <= 0) {
      dur(); kalan = 0; b.classList.add('bitti'); yaz();
      if (!document.hidden) { iptal?.(); navigator.vibrate?.([200, 100, 200]); x.antik?.('zipla'); }
      iptal = null;
      return;
    }
    yaz();
  };
  b.addEventListener('click', () => {
    if (kalan <= 0) { kalan = toplam; b.classList.remove('bitti'); }
    if (calisiyor()) { kalan = Math.max(0, (bitis - Date.now()) / 1000); dur(); iptal?.(); iptal = null; }
    else {
      bitis = Date.now() + kalan * 1000; b.classList.add('calisiyor');
      clearInterval(saat); saat = setInterval(tik, 250);
      const metin = `${ad ? `${ad}: ` : ''}${no ? `${no}. adımın` : 'Adımın'} süresi doldu.`;
      import('./bildirim.js').then((m) => m.zamanlayiciBildirimi(Math.round(kalan), metin)).then((f) => { if (calisiyor()) iptal = f; else f?.(); }).catch(() => {});
    }
    yaz(); pop(b);
  });
  document.addEventListener('visibilitychange', () => { if (calisiyor() && !document.hidden) tik(); });
  b._baslat = (gecenSn = 0) => { b.click(); bitis -= gecenSn * 1000; tik(); };
  yaz();
  return b;
}
const tarifFotoK = (d) => tarifGorsel(d.k)?.kapak || null; // detayda kapak (img/yemek/<id>.webp)
// Fotoğrafı olmayan tarifte renkli harf kutusu (adın ilk harfi; renk addan)
const RENKLER = [['#FFB08F', '#FF6B4A'], ['#9AD9FF', '#3E8BFF'], ['#C9B6FF', '#8C4BFF'], ['#A7F0C9', '#1FA866'], ['#FFE08A', '#E8890C'], ['#FFB3D9', '#E0457B']];
export function harfKutusu(ad, sinif = 'mb-harf') {
  const h = el('span', sinif, String(ad || '?').trim().charAt(0).toLocaleUpperCase('tr'));
  const r = RENKLER[[...String(ad)].reduce((a, c) => a + c.charCodeAt(0), 0) % RENKLER.length];
  h.style.background = `linear-gradient(135deg, ${r[0]}, ${r[1]})`;
  h.setAttribute('aria-hidden', 'true');
  return h;
}
const malzemeSatiri = (ad, olcu) => {
  const r = el('button', 'mb-madde mb-td-m'); r.type = 'button'; r.setAttribute('aria-pressed', 'false');
  r.innerHTML = `<span class="mb-kutu">${TIK}</span><span class="mb-m-yazi"></span><small></small>`;
  r.querySelector('.mb-m-yazi').textContent = ad; r.querySelector('small').textContent = olcu;
  return r;
};
// ---------- Tarif kartı: fotoğraf, ad, porsiyon ve süre; Malzemeler / Hazırlanış sekmesi (yaylı ışık); adım adım pişirme ----------
function wTarifDetay(w, x) {
  const d = olcekliTarif(w.k, w.kisi); // kişi sayısı yazıldıysa malzeme ona göre (js/mebraMutfak.js)
  if (!d) return null;
  const k = el('div', 'mb-w mb-w-td');
  const ust = el('div', 'mb-td-ust');
  const foto = tarifFotoK(d);
  if (foto) { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.onload = () => im.classList.add('yuklendi'); const kap = el('span', 'mb-td-foto'); im.onerror = () => kap.replaceWith(harfKutusu(d.ad, 'mb-harf mb-td-harf')); im.src = foto; kap.append(im); ortala(im, { pay: 0.94 }); ust.append(kap); } else ust.append(harfKutusu(d.ad, 'mb-harf mb-td-harf'));
  const bs = el('div', 'mb-td-baslik'); bs.append(el('b', '', d.ad), parcali(el('span', 'mb-w-alt'), [`${d.porsiyon} porsiyon`, ...(d.sure ? [sureYaz(d.sure)] : []), ...(d.kcal != null ? [`porsiyonu ~${sayi(d.kcal)} kcal`] : [])]));
  ust.append(bs);
  const sek = el('div', 'mb-td-sek'); sek.setAttribute('role', 'tablist'); sek.setAttribute('aria-label', 'Tarif');
  const isik = el('i', 'mb-td-isik'); isik.setAttribute('aria-hidden', 'true');
  const b1 = el('button', '', 'Malzemeler'), b2 = el('button', '', 'Hazırlanış');
  const n = ++kimlik;
  [b1, b2].forEach((b, i) => { b.type = 'button'; b.setAttribute('role', 'tab'); b.id = `mbTdS${n}${i}`; b.setAttribute('aria-controls', `mbTdP${n}${i}`); });
  sek.append(isik, b1, b2);
  const mp = el('div', 'mb-td-panel mb-td-mal'), ap = el('div', 'mb-td-panel mb-td-adim');
  [mp, ap].forEach((p, i) => { p.id = `mbTdP${n}${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', `mbTdS${n}${i}`); });
  // Malzemeler: dokununca "elimde var"; hepsi hazır olunca top zıplar
  const elde = new Set(w.elde || []);
  const say_ = el('span', 'mb-w-alt mb-td-say');
  const satirlar = d.malzemeler.map((m, i) => {
    const r = malzemeSatiri(m.ad, m.olcu);
    if (elde.has(i)) { r.classList.add('tamam'); r.setAttribute('aria-pressed', 'true'); }
    r.addEventListener('click', () => {
      const a = r.classList.toggle('tamam'); r.setAttribute('aria-pressed', String(a));
      if (a) { elde.add(i); pop(r.firstChild); } else elde.delete(i);
      guncelle(true); x.kaydet?.({ elde: [...elde] });
    });
    mp.append(r);
    return r;
  });
  const guncelle = (dokunus = false) => {
    const t = elde.size, hepsi = t === satirlar.length;
    if (hepsi) say_.textContent = 'Hepsi hazır; başlayabiliriz!';
    else parcali(say_, [`${t} / ${satirlar.length} malzeme hazır`, 'elindekilere dokun']);
    if (hepsi && dokunus) x.antik?.('zipla');
  };
  mp.append(say_); guncelle();
  // Hazırlanış: numaralı adımlar, süreli olanlarda zamanlayıcı
  const ol = el('ol');
  d.adimlar.forEach((a, i) => { const li = el('li'); li.append(el('span', '', a.m)); if (a.dk) li.append(zamanlayici(a.dk, x, { ad: d.ad, no: i + 1 })); ol.append(li); });
  ap.append(ol);
  const pisir = el('button', 'mb-w-ana mb-td-pisir', 'Adım adım birlikte pişirelim'); pisir.type = 'button';
  if (w.pisirildi) pisir.hidden = true;
  pisir.addEventListener('click', async () => { pisir.disabled = true; if ((await x.pisir?.(w.k, 0, w.kisi)) === false) { pisir.disabled = false; return; } pisir.hidden = true; x.kaydet?.({ pisirildi: true }); });
  k.append(ust, sek, mp, ap, pisir);
  let secili = -1;
  const sekme = (i, anim = true) => {
    if (i === secili) return;
    secili = i;
    [b1, b2].forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    [mp, ap].forEach((p, j) => { p.hidden = i !== j; });
    const son = `translateX(${i * 100}%)`;
    if (!anim || azalt()) { isik.style.transform = son; return; }
    isik.animate([{ transform: isik.style.transform || 'translateX(0)' }, { transform: `translateX(${i * 100}%) scaleX(1.12)`, offset: 0.6 }, { transform: son }], { duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    isik.style.transform = son;
    [mp, ap][i].animate([{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 320, easing: 'ease-out' });
  };
  b1.addEventListener('click', () => sekme(0)); b2.addEventListener('click', () => sekme(1));
  sek.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = secili ? 0 : 1; sekme(i); [b1, b2][i].focus(); e.preventDefault(); } });
  sekme(0, false);
  k._sekme = sekme;
  return k;
}
// ---------- Pişirme modu adımı: o adımın malzemeleri, zamanlayıcı, "Sonraki adım"; son adımda bir porsiyonu öğüne yaz ----------
const OGUN_YON = { kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' };
const saatOgunu = (h) => (h >= 5 && h < 11 ? 'kahvalti' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 22 ? 'aksam' : 'ara');
function wPisir(w, x) {
  const d = olcekliTarif(w.k, w.kisi);
  const a = d?.adimlar[w.i];
  if (!a) return null;
  const son = w.i === d.adimlar.length - 1;
  const k = el('div', 'mb-w mb-td-k');
  if (a.mal?.length) { const m = el('div', 'mb-td-ciplar'); for (const ad of a.mal) m.append(el('span', 'mb-td-cip', ad)); k.append(m); }
  if (a.dk) k.append(zamanlayici(a.dk, x, { ad: d.ad, no: w.i + 1 }));
  const dugmeler = el('div', 'mb-td-dugmeler');
  if (!son && !w.gecti) {
    const s = el('button', 'mb-w-ana', 'Sonraki adım'); s.type = 'button';
    s.addEventListener('click', async () => { s.disabled = true; if ((await x.pisir?.(w.k, w.i + 1, w.kisi)) === false) { s.disabled = false; return; } dugmeler.remove(); x.kaydet?.({ gecti: true }); });
    dugmeler.append(s);
  }
  if (son) {
    const ogun = w.ogun || saatOgunu(new Date().getHours());
    const kalem = porsiyonKalemi(w.k);
    const s = el('button', 'mb-w-ana', w.yazildi ? `✓ ${buyukBas(OGUN_YON[ogun])} yazıldı` : `Afiyet olsun! Bir porsiyonu ${OGUN_YON[ogun]} yaz (${sayi(kalem?.k || 0)} kcal)`); s.type = 'button';
    if (w.yazildi) s.classList.add('tamam');
    const not = el('p', 'mb-w-not');
    s.addEventListener('click', () => {
      if (s.classList.contains('tamam') || !kalem) return;
      const tarih = anahtar();
      const once = durum().kalan;
      store.guncelle(() => { gun(tarih).ogun[ogun].push({ id: uid(), ...kalem }); });
      s.textContent = `✓ ${buyukBas(OGUN_YON[ogun])} yazıldı`; s.classList.add('tamam'); pop(s);
      const sonra = durum();
      if (sonra.kayit || sonra.ogrenme) not.textContent = YAZILDI[ogun];
      else { const b = el('b'); not.replaceChildren('Bugün kalan: ', b); say(b, Math.max(0, once), Math.max(0, sonra.kalan), 700, (z) => `${sayi(z)} kcal`); }
      k.append(not); belirt([not]);
      x.antik?.('takla');
      x.kaydet?.({ yazildi: true, ogun });
      x.pisirBitti?.();
      x.cipler?.(['Kaç kalorim kaldı?', 'Başka tarif öner', 'Suyum ne durumda?']);
    });
    dugmeler.append(s);
  }
  if (dugmeler.children.length) k.append(dugmeler);
  return k.children.length ? k : null;
}

// ---------- Yazarak kayıt onayı: anlaşılan satırlar, toplam, öğün seçimi, "Kaydet"; kaydedince kalan kalori sayarak iner ----------
const OGUN_KISA = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
function wYazKayit(w, x) {
  const kalemler = w.kalemler || [];
  if (!kalemler.length) return null;
  const k = el('div', 'mb-w mb-w-yk');
  const bas = el('div', 'mb-w-bas'); const top = kalemler.reduce((t, a) => t + a.k, 0);
  bas.append(el('b', '', 'Kayda hazır'), el('span', 'mb-w-deger', `${sayi(top)} kcal`));
  const liste = el('ul', 'mb-yk-liste');
  for (const a of kalemler) {
    const li = el('li', 'mb-yk-satir');
    const ad = el('span', 'mb-yk-ad', a.ad);
    const alt = el('small', '', `${sayi(a.mik)} × ${a.por === 'gram' ? 'g' : a.por}`);
    li.append(ad, alt, el('b', '', `${sayi(a.k)} kcal`));
    liste.append(li);
  }
  if (w.su) { const li = el('li', 'mb-yk-satir'); li.append(el('span', 'mb-yk-ad', 'Su'), el('small', '', `${sayi(w.su)} ml`), el('b', '', '')); liste.append(li); }
  let ogun = w.ogun || 'aksam'; const yazilan = [];
  const sec = el('div', 'mb-yk-ogun'); sec.setAttribute('role', 'group'); sec.setAttribute('aria-label', 'Öğün');
  const dugme = {};
  for (const [id, ad] of Object.entries(OGUN_KISA)) {
    const b = el('button', '', ad); b.type = 'button'; b.setAttribute('aria-pressed', String(id === ogun)); dugme[id] = b;
    b.addEventListener('click', () => { if (w.yazildi || k.dataset.yazildi) return; ogun = id; for (const [i, d] of Object.entries(dugme)) d.setAttribute('aria-pressed', String(i === ogun)); });
    sec.append(b);
  }
  const not = el('p', 'mb-w-not');
  const kaydet = el('button', 'mb-w-ana mb-yk-kaydet', w.yazildi ? `✓ ${OGUN_KISA[w.ogun]} yazıldı` : `Kaydet (${sayi(top)} kcal)`); kaydet.type = 'button';
  if (w.yazildi) { kaydet.classList.add('tamam'); kaydet.disabled = true; sec.querySelectorAll('button').forEach((b) => (b.disabled = true)); }
  kaydet.addEventListener('click', () => {
    if (k.dataset.yazildi || w.yazildi) return;
    k.dataset.yazildi = '1';
    const tarih = anahtar();
    const once = durum().kalan;
    store.guncelle((s) => {
      const g = gun(tarih);
      for (const a of kalemler) { const id = uid(); yazilan.push(id); g.ogun[ogun].push({ id, ...a, ...saatEk(tarih) }); s.son = [a.fid, ...(s.son || []).filter((y) => y !== a.fid)].slice(0, 40); }
      if (w.su) g.su = (g.su || 0) + w.su;
    });
    kaydet.textContent = `✓ ${OGUN_KISA[ogun]} yazıldı`; kaydet.classList.add('tamam'); kaydet.disabled = true; pop(kaydet);
    sec.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const sonra = durum();
    if (sonra.kayit || sonra.ogrenme) not.textContent = YAZILDI[ogun];
    else { const b = el('b'); not.replaceChildren(`${YAZILDI[ogun]} Bugün kalan: `, b); say(b, Math.max(0, once), Math.max(0, sonra.kalan), 800, (n) => `${sayi(n)} kcal`); }
    k.append(not); belirt([not]);
    x.antik?.('zipla');
    x.kaydet?.({ yazildi: true, ogun });
    x.cipler?.(['Kaç kalorim kaldı?', 'Suyum ne durumda?', 'Akşama ne yesem?']);
  });
  k.append(bas, liste, sec, kaydet);
  if (w.eid) k.dataset.eid = w.eid;
  if (w.durum === 'vazgecildi') { kaydet.disabled = true; kaydet.textContent = 'Vazgeçildi'; }
  k._komut = { // yazarak "kaydet", "vazgeç", "geri al"
    onayla() { if (k.dataset.yazildi || w.yazildi || kaydet.disabled) return false; kaydet.click(); return true; },
    vazgec() { if (k.dataset.yazildi || w.yazildi || kaydet.disabled) return false; kaydet.disabled = true; kaydet.textContent = 'Vazgeçildi'; x.kaydet?.({ durum: 'vazgecildi' }); return true; },
    geri() {
      if (!yazilan.length) return false; const t = anahtar();
      store.guncelle(() => { const g = gun(t); g.ogun[ogun] = g.ogun[ogun].filter((a) => !yazilan.includes(a.id)); if (w.su) g.su = Math.max(0, (g.su || 0) - w.su); });
      yazilan.length = 0; kaydet.textContent = 'Geri alındı'; not.remove(); x.kaydet?.({ yazildi: false, durum: 'geriAlindi' }); return true;
    },
  };
  return k;
}

// ---------- Dışarıda yemek: mekânın en hafiften 3–4 seçimi; kalori, protein, porsiyon ipucu ve "sığar / biraz aşar".
// Dokununca kendiliğinden yazmaz: seçim sohbete gider, Mebra onay kartını (yazKayit) getirir. Sayılar foods.js'ten. ----------
const DURUM_AD = { sigar: 'Sığar', biraz: 'Biraz aşar', fazla: 'Fazla gelir' };
function wDisarida(w, x) {
  if (!w.secimler?.length) return null;
  const k = el('div', 'mb-w mb-w-dis');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.ad || 'Dışarıda'));
  if (w.kalan != null && w.kalan > 0) bas.append(el('span', 'mb-w-deger', `Bugün kalan ${sayi(w.kalan)} kcal`));
  k.append(bas);
  const satirlar = w.secimler.map((s) => {
    const b = el('button', 'mb-dis-secim'); b.type = 'button';
    const ust = el('span', 'mb-dis-ust'); ust.append(el('b', 'mb-dis-ad', s.ad));
    if (s.durum) ust.append(el('span', `mb-dis-rozet ${s.durum}`, DURUM_AD[s.durum]));
    b.append(ust, parcali(el('span', 'mb-w-alt'), [`${sayi(s.k)} kcal`, `${sayi(s.p)} g protein`]), el('span', 'mb-dis-ipucu', s.ipucu));
    b.setAttribute('aria-pressed', String(w.secilen === s.i));
    if (w.secilen != null) { b.disabled = true; if (w.secilen === s.i) b.classList.add('secili'); else b.classList.add('soluk'); }
    b.addEventListener('click', () => {
      if (k.dataset.secildi || w.secilen != null) return;
      if (x.sor?.(s.ad, { disaridaSec: { m: w.mekan, i: s.i } }) === false) return; // asistan meşgul: seçim yapılmadı
      k.dataset.secildi = '1';
      satirlar.forEach((z) => { z.disabled = true; z.classList.toggle('secili', z === b); z.classList.toggle('soluk', z !== b); z.setAttribute('aria-pressed', String(z === b)); });
      pop(b);
      x.kaydet?.({ secilen: s.i });
    });
    k.append(b);
    return b;
  });
  k.append(el('span', 'mb-w-alt', w.secilen != null ? 'Seçimin kayda hazırlandı.' : 'Birine dokun; kayda hazırlarım, sen onaylarsın.'));
  belirt(satirlar, 70);
  return k;
}

// ---------- Mini ders (1.17): başlık, "Ders n / 15"; "Devamı" kalan cümleleri ve "Bugün dene"yi açar (bir kez, kalıcı) ----------
function wDers(w, x) {
  if (!w.baslik) return null;
  const k = el('div', 'mb-w mb-w-ders');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik), el('span', 'mb-w-deger', `Ders ${w.no} / ${w.toplam}`));
  k.append(bas);
  const dene = () => { const d = el('p', 'mb-ders-dene'); d.append(el('span', '', 'Bugün dene:'), document.createTextNode(` ${w.dene}`)); return d; };
  if (w.acik) {
    if (w.devam) k.append(el('p', 'mb-w-not', w.devam));
    k.append(dene());
    return k;
  }
  const b = el('button', 'mb-w-ikinci', 'Devamı'); b.type = 'button';
  k.append(b);
  b.addEventListener('click', async () => {
    b.remove();
    x.kaydet?.({ acik: true });
    if (w.devam) { const p = el('p', 'mb-w-not'); k.append(p); await x.akit(p, w.devam); }
    const d = dene(); k.append(d); belirt([d]);
  });
  return k;
}

// ---------- Özet: başlık ve satır satır değerler ----------
function wOzet(w) {
  if (!w.satirlar?.length) return null;
  const k = el('div', 'mb-w mb-w-ozet');
  k.append(el('b', 'mb-ozet-bas', w.baslik || 'Özet'));
  const l = el('dl', 'mb-ozet-liste');
  for (const [ad, deger] of w.satirlar) { const r = el('div', 'mb-ozet-satir'); r.append(el('dt', '', ad), el('dd', '', deger)); l.append(r); }
  k.append(l);
  return k;
}

// ---------- Alışveriş listesi: reyon grupları, dokununca alındı; Paylaş (Web Share, yoksa panoya kopyala) ----------
function wAlisveris(w, x) {
  if (!w.gruplar?.length) return null;
  const k = el('div', 'mb-w mb-w-alis');
  const alindi = new Set(w.alindi || []);
  for (const g of w.gruplar) {
    k.append(el('b', 'mb-alis-grup', g.grup));
    for (const m of g.kalemler) {
      const r = malzemeSatiri(m.ad, m.miktar);
      const id = `${g.grup}|${m.ad}`;
      if (alindi.has(id)) { r.classList.add('tamam'); r.setAttribute('aria-pressed', 'true'); }
      r.addEventListener('click', () => { const a = r.classList.toggle('tamam'); r.setAttribute('aria-pressed', String(a)); if (a) { alindi.add(id); pop(r.firstChild); } else alindi.delete(id); x.kaydet?.({ alindi: [...alindi] }); });
      k.append(r);
    }
  }
  const metin = () => w.gruplar.map((g) => `${g.grup}\n${g.kalemler.map((m) => `- ${m.ad}${m.miktar ? `: ${m.miktar}` : ''}`).join('\n')}`).join('\n\n');
  const p = el('button', 'mb-w-ana mb-alis-paylas', 'Paylaş'); p.type = 'button';
  p.addEventListener('click', async () => {
    const yazi = `Alışveriş listesi\n\n${metin()}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Alışveriş listesi', text: yazi });
      else { await navigator.clipboard.writeText(yazi); p.textContent = '✓ Kopyalandı'; }
    } catch { /* paylaşım iptal edildi */ }
  });
  k.append(p);
  return k;
}

// ---------- Hedef kıyafet (1.17, 117/beden): ölçü başına şimdiki → hedef aralık, ilerleme çubuğu ve kalan cm ----------
// Metinler ve oran js/mebraAnlar.js hedefKarti'nda biçimlenir (motorun aralıkları); kart yalnız basar.
function wHedefKiyafet(w) {
  const k = el('div', `mb-w mb-w-hedef${w.ulasti ? ' ulasti' : ''}`);
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik), el('span', 'mb-w-deger', w.alt || ''));
  k.append(bas);
  const cubuklar = [];
  for (const r of w.satirlar || []) {
    const sat = el('div', 'mb-hk-satir');
    const ust = el('div', 'mb-hk-ust'); ust.append(el('span', '', r.ad), el('b', '', r.kalan));
    const il = el('div', 'mb-ilerle'); const i = el('i'); il.append(i);
    il.setAttribute('role', 'img'); il.setAttribute('aria-label', `${r.ad}: şimdi ${r.simdi}, hedef ${r.hedef}`);
    sat.append(ust, il, parcali(el('span', 'mb-w-alt'), [`Şimdi ${r.simdi}`, `Hedef ${r.hedef}`]));
    k.append(sat);
    cubuklar.push([i, r.oran]);
  }
  if (w.eksik?.length) k.append(el('span', 'mb-w-alt', `${w.eksik.join(' ve ')} ölçün yok; ölçünce burada görünür.`));
  const doldur = () => cubuklar.forEach(([i, o]) => { i.style.width = `${Math.round(Math.max(0.03, o) * 100)}%`; });
  if (azalt()) doldur(); else requestAnimationFrame(() => requestAnimationFrame(doldur));
  return k;
}

// ==== 118/diyetisyen ====
// Görüşme kartları (js/mebraDiyetisyen.js): soru (ilerleme noktaları, seçenek düğmeleri, "Geç"), tanışma özeti ("Seni
// şöyle anladım" + üç küçük adım + sınır cümlesi) ve haftalık değerlendirme (sayılar, önce olumlu, tek odak, zorluk sorusu).
// Seçime dokununca sohbete o seçenek gider (gorusmeSec ile; cevap motorda yazılır), kart kilitlenir ve seçim saklanır.
function gorusmeSecenekleri(w, x, k, { gec = true } = {}) {
  const kutu = el('div', 'mb-gr-secenekler');
  kutu.setAttribute('role', 'group'); kutu.setAttribute('aria-label', 'Cevaplar');
  const dugmeler = (w.secenekler || []).map((ad, i) => {
    const b = el('button', 'mb-gr-secenek', ad); b.type = 'button';
    b.setAttribute('aria-pressed', String(w.secilen === i));
    b.addEventListener('click', () => kilitle(i, b, () => x.sor?.(ad, { gorusmeSec: { id: w.id, i } })));
    kutu.append(b);
    return b;
  });
  let gecB = null;
  if (gec) { gecB = el('button', 'mb-gr-gec', 'Geç'); gecB.type = 'button'; gecB.addEventListener('click', () => kilitle(-1, gecB, () => x.sor?.('Geç'))); kutu.append(gecB); }
  const hepsi = [...dugmeler, ...(gecB ? [gecB] : [])];
  function kilitle(i, b, gonder) {
    if (k.dataset.secildi || w.secilen != null) return;
    if (gonder() === false) return; // asistan meşgul: seçim yapılmadı
    k.dataset.secildi = '1';
    hepsi.forEach((z) => { z.disabled = true; z.classList.toggle('secili', z === b); z.classList.toggle('soluk', z !== b); z.setAttribute('aria-pressed', String(z === b)); });
    pop(b);
    x.kaydet?.({ secilen: i });
  }
  if (w.secilen != null) hepsi.forEach((z, j) => { z.disabled = true; const sec = (w.secilen === -1 ? hepsi.length - 1 : w.secilen) === j; z.classList.add(sec ? 'secili' : 'soluk'); });
  belirt(hepsi, 45);
  return kutu;
}
function wGorusmeSoru(w, x) {
  if (!w.secenekler?.length) return null;
  const k = el('div', 'mb-w mb-w-gorusme');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik || 'Görüşme'));
  if (w.no) bas.append(el('span', 'mb-w-deger', `${w.no} / ${w.toplam}`));
  k.append(bas);
  if (w.no) {
    const il = el('div', 'mb-gr-ilerle'); il.setAttribute('role', 'img'); il.setAttribute('aria-label', `${w.toplam} sorudan ${w.no}. soru`);
    for (let i = 0; i < w.toplam; i++) il.append(el('i', i < w.no - 1 ? 'dolu' : i === w.no - 1 ? 'simdi' : ''));
    k.append(il);
  }
  if (w.hedef) k.append(el('p', 'mb-gr-hedef', w.hedef));
  k.append(gorusmeSecenekleri(w, x, k, { gec: w.id !== 'h-hedef' }));
  return k;
}
function wTanismaOzet(w) {
  const k = el('div', 'mb-w mb-w-tanisma');
  k.append(el('b', 'mb-ozet-bas', w.baslik || 'Seni şöyle anladım'));
  if (w.satirlar?.length) {
    const l = el('dl', 'mb-ozet-liste');
    for (const [ad, deger] of w.satirlar) { const r = el('div', 'mb-ozet-satir'); r.append(el('dt', '', ad), el('dd', '', deger)); l.append(r); }
    k.append(l);
  }
  k.append(el('b', 'mb-tn-bas', 'Üç küçük adım'));
  const ol = el('ol', 'mb-tn-adimlar');
  (w.adimlar || []).forEach((a, i) => {
    const li = el('li');
    const t = el('div'); t.append(el('b', '', a.metin), el('span', 'mb-w-alt', a.neden));
    li.append(el('span', 'mb-tn-no', String(i + 1)), t);
    ol.append(li);
  });
  k.append(ol);
  if (w.not) k.append(el('p', 'mb-tn-not', w.not));
  if (w.sinir) k.append(el('p', 'mb-tn-sinir', w.sinir));
  belirt(ol.children, 90);
  return k;
}
function wHaftalikDegerlendirme(w, x) {
  const k = el('div', 'mb-w mb-w-hafta');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik || 'Geçen 7 gün'), el('span', 'mb-w-deger', 'Kontrol görüşmesi'));
  k.append(bas);
  if (w.olumlu?.length) {
    const ul = el('ul', 'mb-hd-olumlu');
    for (const m of w.olumlu) { const li = el('li'); const t = el('span', 'mb-hd-tik'); t.innerHTML = TIK; li.append(t, el('span', '', m)); ul.append(li); }
    k.append(ul);
  }
  if (w.satirlar?.length) {
    const l = el('dl', 'mb-ozet-liste');
    for (const [ad, deger] of w.satirlar) { const r = el('div', 'mb-ozet-satir'); r.append(el('dt', '', ad), el('dd', '', deger)); l.append(r); }
    k.append(l);
  }
  if (w.odak) { const o = el('p', 'mb-hd-odak'); o.append(el('span', '', 'Odak'), el('span', '', w.odak)); k.append(o); }
  if (w.soru) k.append(el('p', 'mb-hd-soru', w.soru));
  if (w.secenekler?.length) k.append(gorusmeSecenekleri(w, x, k));
  return k;
}

// ==== 118/saglik ====
// Sağlık bilgisi (js/mebraSaglik.js): başlık ve tür rozeti; acil işaretlerde "112'yi ara"; "Ne ölçer / Kimler, ne sıklıkla /
// Genel aralık" satırları; "Neden önemli?" (bir kez açılır, kalıcı); sağlık dersinde "Devamı"; kontrol konularında "Tarih yaz"
// (Kontrollerim'e yalnız tarih ve kısa not); altta kaynak (kurum ve yıl) ve "tıbbi tavsiye değildir" notu. Metinler textContent.
function sgAlt(k, w) {
  const a = el('div', 'mb-sg-alt');
  a.append(el('p', 'mb-sg-kaynak', `Kaynak: ${w.kaynak}`), el('p', 'mb-sg-uyari', w.uyari));
  k.append(a);
}
// Kontrollerim tarih formu: tarih (bugünden ileri olamaz) ve isteğe bağlı kısa not; "Kaydet" store'a yazar, sonuç yorumlanmaz
function sgTarihFormu(id, bitti) {
  const f = el('form', 'mb-sg-form');
  const bugun = anahtar();
  const son = SG.kontrolGunlugu(store.get())[id];
  const t = el('input'); t.type = 'date'; t.max = bugun; t.value = son?.t || bugun; t.required = true; t.setAttribute('aria-label', 'Kontrol tarihi');
  const n = el('input'); n.type = 'text'; n.maxLength = 40; n.placeholder = 'Not (isteğe bağlı)'; n.value = son?.not || ''; n.setAttribute('aria-label', 'Kısa not, isteğe bağlı');
  const kay = el('button', 'mb-w-ana', 'Kaydet'); kay.type = 'submit';
  const sat = el('div', 'mb-sg-form-sat'); sat.append(t, kay);
  f.append(sat, n, el('span', 'mb-w-alt', 'Sonucu yorumlamam; yalnız saklarım.'));
  if (son) {
    const sil = el('button', 'mb-sg-sil', 'Kaydı sil'); sil.type = 'button';
    sil.addEventListener('click', () => { store.guncelle((s) => SG.kontrolSil(s, id)); bitti?.(null); });
    f.append(sil);
  }
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!t.value || t.value > bugun) { t.focus(); return; }
    let ok = false;
    store.guncelle((s) => { ok = SG.kontrolYaz(s, id, t.value, n.value); });
    if (ok) bitti?.(SG.kontrolGunlugu(store.get())[id]);
  });
  return f;
}
function wSaglikBilgi(w, x) {
  if (!w.baslik) return null;
  const k = el('div', `mb-w mb-w-sg${w.acil ? ' acil guvenlik' : ''}`);
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik), el('span', `mb-sg-etiket${w.acil ? ' acil guvenlik' : ''}`, w.etiket));
  k.append(bas);
  if (w.ara) { const a = el('a', `mb-sg-ara guvenlik${w.acil ? '' : ' ikincil'}`, '112\'yi ara'); a.href = 'tel:112'; k.append(a); }
  if (w.satirlar?.length) {
    const l = el('dl', 'mb-sg-liste');
    for (const [ad, deger] of w.satirlar) { const r = el('div', 'mb-sg-satir'); r.append(el('dt', '', ad), el('dd', '', deger)); l.append(r); }
    k.append(l);
  }
  const nedenP = () => { const p = el('div', 'mb-sg-neden'); p.append(el('b', '', 'Neden önemli?'), el('p', 'mb-w-not', w.neden)); return p; };
  const dene = () => { const d = el('p', 'mb-ders-dene'); d.append(el('span', '', 'Bugün dene:'), document.createTextNode(` ${w.dene}`)); return d; };
  const dugmeler = el('div', 'mb-sg-dugmeler');
  if (w.ders) {
    if (w.acik) k.append(el('p', 'mb-w-not', w.devam), dene());
    else {
      const b = el('button', 'mb-w-ikinci', 'Devamı'); b.type = 'button';
      b.addEventListener('click', async () => { b.remove(); x.kaydet?.({ acik: true }); const p = el('p', 'mb-w-not'); dugmeler.before(p); await x.akit(p, w.devam); const d = dene(); p.after(d); belirt([d]); });
      dugmeler.append(b);
    }
  } else if (w.neden) {
    if (w.acik) k.append(nedenP());
    else {
      const b = el('button', 'mb-w-ikinci', 'Neden önemli?'); b.type = 'button';
      b.addEventListener('click', () => { b.remove(); x.kaydet?.({ acik: true }); const p = nedenP(); dugmeler.before(p); belirt([p]); });
      dugmeler.append(b);
    }
  }
  if (w.kontrol && !w.ders) {
    const son = () => SG.kontrolGunlugu(store.get())[w.kontrol];
    const b = el('button', 'mb-w-ikinci', son() ? `Son: ${SG.tarihMetni(son().t)}` : 'Tarih yaz'); b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    let form = null;
    b.addEventListener('click', () => {
      if (form) { form.remove(); form = null; b.setAttribute('aria-expanded', 'false'); return; }
      form = sgTarihFormu(w.kontrol, (g) => { form?.remove(); form = null; b.setAttribute('aria-expanded', 'false'); b.textContent = g ? `Son: ${SG.tarihMetni(g.t)}` : 'Tarih yaz'; pop(b); });
      dugmeler.after(form); b.setAttribute('aria-expanded', 'true'); belirt([form]);
    });
    dugmeler.append(b);
  }
  if (dugmeler.childElementCount) k.append(dugmeler);
  sgAlt(k, w);
  return k;
}
// Kişiye göre kontroller ve Kontrollerim: satırlar her çizimde store'dan (Sağlık bölümü, Ölçüm ve Kontrollerim tarihleri)
function wKontrolListesi(w) {
  const r = SG.kontrolSatirlari(store.get());
  const k = el('div', 'mb-w mb-w-kl');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik));
  if (w.alt) bas.append(el('span', 'mb-w-deger', w.alt));
  k.append(bas);
  if (!r.satirlar.length) k.append(el('p', 'mb-w-alt', 'Kaydettiğin kontrol yok.'));
  const liste = el('ul', 'mb-kl-liste');
  const satirlar = r.satirlar.map((x) => {
    const li = el('li', `mb-kl-satir${x.gecti ? ' gecti' : ''}`);
    const ust = el('button', 'mb-kl-ust'); ust.type = 'button'; ust.setAttribute('aria-expanded', 'false');
    const sonYaz = (g) => (g ? `Son: ${g.metin || SG.tarihMetni(g.t)}${g.not ? `, ${g.not}` : ''}` : 'Tarih yok');
    const son = el('span', 'mb-kl-son', sonYaz(x.son));
    const adK = el('span', 'mb-kl-ad'); adK.append(el('b', '', x.ad));
    if (x.gecti) adK.append(el('span', 'mb-kl-rozet', 'Zamanı geldi'));
    ust.append(adK, son);
    li.append(ust, el('p', 'mb-w-alt', x.neden));
    let form = null;
    const ac = () => {
      if (form) { form.remove(); form = null; ust.setAttribute('aria-expanded', 'false'); return; }
      form = sgTarihFormu(x.id, (g) => { form?.remove(); form = null; ust.setAttribute('aria-expanded', 'false'); son.textContent = sonYaz(g ? { ...g, metin: SG.tarihMetni(g.t) } : SG.kontrolSatirlari(store.get()).satirlar.find((y) => y.id === x.id)?.son); li.classList.remove('gecti'); li.querySelector('.mb-kl-rozet')?.remove(); pop(son); });
      li.append(form); ust.setAttribute('aria-expanded', 'true'); belirt([form]);
    };
    ust.addEventListener('click', ac);
    liste.append(li);
    if (w.vurgu === x.id) ac();
    return li;
  });
  k.append(liste);
  if (w.yaz && !w.vurgu && satirlar.length) k.append(el('span', 'mb-w-alt', 'Bir satıra dokun, tarihini yaz.'));
  sgAlt(k, w);
  belirt(satirlar, 50);
  return k;
}
// ==== /118/saglik ====

const KARTLAR = { gorusmeSoru: wGorusmeSoru, tanismaOzet: wTanismaOzet, haftalikDegerlendirme: wHaftalikDegerlendirme, hedefKiyafet: wHedefKiyafet, ders: wDers, disarida: wDisarida, alisveris: wAlisveris, ozet: wOzet, yazKayit: wYazKayit, tarifDetay: wTarifDetay, pisir: wPisir, su: wSu, kalori: wKalori, tarif: wTarif, tarti: wTarti, olcu: wOlcu, acik: wAcik, zafer: wZafer, bugun: wBugun };

// ==== 118/oyun ==== Oyun, meydan okuma ve nefes kartları (motor: js/mebra.js "118/oyun" bloğu, mantık js/mebraOyun.js).
// Seçenek düğmesi cevabı sohbete gönderir (x.sor, dışarıda kartındaki kalıp); kart kendiliğinden bir şey yazmaz.
// Animasyonlar yalnız transform ve opacity (Web Animations); hareket azaltılmışsa animasyonsuz.
const OY_GERI = (g) => (g.maks > 1 ? (g.puan >= g.maks ? 'Tam isabet' : g.puan > 0 ? `${g.puan} puan` : 'Bu sefer uzak') : g.dogru ? 'Doğru' : 'Bu sefer değil');
function wOyun(w, x) {
  if (!w.bitti && !w.secenekler?.length) return null;
  const k = el('div', `mb-w mb-w-oyun${w.bitti ? ' bitti' : ''}`);
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik), el('span', 'mb-w-deger', w.bitti ? (w.toplam > 1 ? 'Tur bitti' : 'Yarın yeni soru') : `Soru ${w.no} / ${w.toplam}`));
  k.append(bas);
  // İlerleme noktaları: doğru, yarım (porsiyonda kısmi puan), yanlış, sıradaki
  if (w.toplam > 1) {
    const nk = el('div', 'mb-oy-noktalar'); nk.setAttribute('role', 'img');
    const l = w.noktalar || [];
    nk.setAttribute('aria-label', `${w.toplam} sorudan ${l.filter((n) => n != null).length} cevaplandı, ${l.filter((n) => n === 1).length} tam doğru`);
    l.forEach((n, i) => nk.append(el('i', n === 1 ? 'dogru' : n === 'y' ? 'yarim' : n === 0 ? 'yanlis' : i === w.i && !w.bitti ? 'simdi' : '')));
    k.append(nk);
  }
  if (w.geri) {
    const g = el('div', `mb-oy-geri ${w.geri.dogru ? 'dogru' : 'yanlis'}`);
    g.append(el('b', '', OY_GERI(w.geri)));
    if (!w.geri.dogru && w.geri.dogruCevap) g.append(el('span', '', `Doğrusu: ${w.geri.dogruCevap}`));
    k.append(g);
    if (!azalt()) g.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1.03)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
  }
  if (w.bitti) {
    if (w.toplam > 1) {
      const sk = el('div', 'mb-oy-skor');
      const b = el('b'); sk.append(b, el('span', '', `/ ${w.maks}`));
      k.append(sk);
      say(b, 0, w.skor, 700, (n) => sayi(Math.round(n)));
      if (!azalt()) sk.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120, easing: 'ease-out', fill: 'backwards' });
      k.append(el('span', 'mb-w-alt', w.yeniRekor ? `${w.ozet} Yeni rekor!` : w.enIyi != null && w.enIyi > w.skor ? `${w.ozet} En iyi skorun ${w.enIyi}.` : w.ozet || ''));
    }
    return k;
  }
  k.append(el('p', 'mb-oy-soru', w.soru));
  const kutu = el('div', `mb-oy-secenekler${w.secenekler.length > 2 ? ' dort' : ''}`); kutu.setAttribute('role', 'group'); kutu.setAttribute('aria-label', 'Seçenekler');
  const dugmeler = w.secenekler.map((s) => {
    const b = el('button', 'mb-oy-secenek'); b.type = 'button';
    b.append(el('b', '', s.m)); if (s.alt) b.append(el('small', '', s.alt));
    b.setAttribute('aria-pressed', String(w.secilen === s.d));
    if (w.secilen !== undefined) { b.disabled = true; b.classList.add(w.secilen === s.d ? 'secili' : 'soluk'); }
    b.addEventListener('click', () => {
      if (k.dataset.secildi || w.secilen !== undefined) return;
      if (x.sor?.(s.m, { oyunCevap: { k: w.k, i: w.i, d: s.d } }) === false) return; // asistan meşgul: seçim yapılmadı
      k.dataset.secildi = '1';
      dugmeler.forEach((z) => { z.disabled = true; z.classList.toggle('secili', z === b); z.classList.toggle('soluk', z !== b); z.setAttribute('aria-pressed', String(z === b)); });
      pop(b);
      x.kaydet?.({ secilen: s.d });
    });
    kutu.append(b);
    return b;
  });
  k.append(kutu);
  belirt(dugmeler, 70);
  return k;
}

// Meydan okuma: 7 gün (tamam günler dolu top, bugün kesikli halka), bugünkü ölçü; teklifte "Kabul et"
function meydanCiz(k, w) {
  k.querySelectorAll(':scope > :not(.mb-w-ana)').forEach((z) => z.remove());
  const ilk = k.firstChild;
  const parca = [];
  if (w.kutlama) { const y = el('span', 'mb-kutlama-isik'); y.setAttribute('aria-hidden', 'true'); parca.push(y); }
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik), el('span', 'mb-w-deger', w.teklif ? '7 günlük meydan okuma' : w.bitti ? `${w.tamamSayi} / 7 gün` : `Gün ${w.gun} / 7`));
  const h = el('div', 'mb-hafta');
  for (const g of w.gunler || []) {
    const d = el('span', `mb-gun${g.tamam ? ' dolu' : ''}${g.bugun && !w.bitti && !g.tamam ? ' bugun' : ''}${g.gelecek ? ' gelecek' : ''}`);
    d.setAttribute('aria-label', `${g.no}. gün: ${g.gelecek ? 'henüz gelmedi' : g.tamam ? 'tamam' : g.bugun ? 'bugün, sürüyor' : 'bu gün olmadı'}`);
    d.append(el('i'), el('small', '', String(g.no)));
    h.append(d);
  }
  parca.push(bas, h);
  if (w.bugunMetin) parca.push(parcali(el('span', `mb-w-alt mb-my-bugun${w.bugunTamam ? ' tamam' : ''}`), ['Bugün', w.bugunMetin]));
  if (w.teklif || w.kutlama) parca.push(el('span', 'mb-w-alt', w.neden));
  for (const p of parca) k.insertBefore(p, ilk && ilk.isConnected && ilk.parentNode === k ? ilk : null);
  return h;
}
function wMeydan(w, x) {
  if (!w.baslik) return null;
  const k = el('div', `mb-w mb-w-meydan${w.kutlama ? ' kutlama' : ''}`);
  const h = meydanCiz(k, w);
  if (!azalt()) h.querySelectorAll('.mb-gun.dolu i').forEach((z, i) => z.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 380, delay: 120 + i * 70, fill: 'backwards', easing: 'ease-out' }));
  if (w.teklif) {
    const b = el('button', 'mb-w-ana', w.kabul ? '✓ Kabul edildi' : 'Kabul et'); b.type = 'button';
    if (w.kabul) { b.disabled = true; b.classList.add('tamam'); }
    b.addEventListener('click', () => {
      if (w.kabul || k.dataset.kabul) return;
      if (x.sor?.('Kabul ediyorum', { meydanKabul: w.id }) === false) return;
      k.dataset.kabul = '1'; b.disabled = true; b.textContent = '✓ Kabul edildi'; b.classList.add('tamam'); pop(b);
      x.kaydet?.({ kabul: true });
    });
    k.append(b);
  }
  // Etkin meydan okumanın kartı, başka ekranda yazılınca (su, öğün, adım) kayıtlardan yeniden okunur
  if (w.canli) k._yenile = () => { const y = Oy.meydanKarti(store.get(), anahtar()); if (y && y.id === w.id && y.gun === w.gun) meydanCiz(k, y); };
  return k;
}

// Nefes: kutu nefesi (büyüyüp küçülen daire, faz adı ve geri sayım, Başlat / Durdur) ya da yürüyüş molası (zamanlayıcı)
const wNefes = (w, x) => (w.mod === 'mola' ? wMola(w, x) : wKutu(w, x));
function wKutu(w, x) {
  const fazlar = w.fazlar || Oy.KUTU_NEFES.fazlar, turSay = w.tur || Oy.KUTU_NEFES.tur;
  const k = el('div', 'mb-w mb-w-nefes');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', 'Kutu nefesi'), el('span', 'mb-w-deger', `${turSay} tur, ${fazlar.map((f) => f[2]).join('-')} sn`));
  const sahne = el('div', 'mb-nf-sahne');
  const daire = el('div', 'mb-nf-daire'); daire.setAttribute('aria-hidden', 'true');
  const ic = el('div', 'mb-nf-ic'); const faz = el('b', 'mb-nf-faz', 'Hazır'); const sayac = el('span', 'mb-nf-say', `${fazlar[0][2]}`);
  ic.append(faz, sayac); ic.setAttribute('aria-live', 'polite');
  sahne.append(daire, ic);
  const alt = el('span', 'mb-w-alt', 'Rahat otur, omuzlarını gevşet.');
  const dugme = el('button', 'mb-w-ana', w.yapildi ? 'Bir tur daha' : 'Başlat'); dugme.type = 'button';
  k.append(bas, sahne, alt, dugme);
  const KUCUK = 0.62;
  let saat = 0, adim = 0, kalan = 0, anim = null;
  const olcek = (o) => { daire.style.transform = `scale(${o})`; };
  olcek(KUCUK);
  const fazBaslat = () => {
    const [id, ad, sn] = fazlar[adim % fazlar.length];
    kalan = sn; faz.textContent = ad; sayac.textContent = String(kalan);
    parcali(alt, [`Tur ${Math.floor(adim / fazlar.length) + 1} / ${turSay}`, ad]);
    daire.classList.toggle('dolu', id === 'al' || id === 'tut');
    if (azalt()) return; // hareket azaltılmış: daire durur, yalnız metin sayaç
    const hedef = id === 'al' ? 1 : id === 'ver' ? KUCUK : null;
    if (hedef == null) return;
    anim?.cancel();
    anim = daire.animate([{ transform: `scale(${id === 'al' ? KUCUK : 1})` }, { transform: `scale(${hedef})` }], { duration: sn * 1000, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
    olcek(hedef);
  };
  const dur = (bitti = false) => {
    clearInterval(saat); saat = 0; anim?.cancel(); anim = null;
    olcek(KUCUK); daire.classList.remove('dolu'); k.classList.remove('calisiyor');
    dugme.textContent = bitti ? 'Bir tur daha' : 'Başlat';
    faz.textContent = bitti ? 'Bitti' : 'Hazır'; sayac.textContent = bitti ? '' : String(fazlar[0][2]);
    alt.textContent = bitti ? 'Güzel. Bir dakikayı yalnız kendine ayırdın.' : 'Rahat otur, omuzlarını gevşet.';
    if (bitti) { x.kaydet?.({ yapildi: true }); x.cipler?.(['5 dakikalık yürüyüş molası', 'Bugün ne yapayım?']); }
  };
  const tik = () => {
    if (!k.isConnected) { dur(); return; }
    kalan--;
    if (kalan > 0) { sayac.textContent = String(kalan); return; }
    adim++;
    if (adim >= fazlar.length * turSay) { dur(true); return; }
    fazBaslat();
  };
  dugme.addEventListener('click', () => {
    if (saat) { dur(); return; }
    adim = 0; k.classList.add('calisiyor'); dugme.textContent = 'Durdur';
    fazBaslat(); saat = setInterval(tik, 1000); pop(dugme);
  });
  k._baslat = (n = 0) => { dugme.click(); for (let i = 0; i < n; i++) tik(); }; // çekim aracı: n saniye ileri
  return k;
}
const MOLA_ADIM = ['Kalk, omuzlarını iki kez geriye çevir.', 'Rahat adımlarla yürü; kollarını salla.', 'Son dakikada yavaşla, derin bir nefes al.'];
function wMola(w, x) {
  const dk = w.dk || Oy.MOLA_DK;
  const k = el('div', 'mb-w mb-w-mola');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', 'Yürüyüş molası'), el('span', 'mb-w-deger', `${dk} dk`));
  const ol = el('ol', 'mb-mola-adim'); for (const m of MOLA_ADIM) ol.append(el('li', '', m));
  const z = zamanlayici(dk, x, { ad: 'Yürüyüş molası' });
  const kaydet = el('button', 'mb-w-ikinci', w.yazildi ? '✓ Hareketine yazıldı' : `Yürüyüşü kaydet (${dk} dk)`); kaydet.type = 'button';
  if (w.yazildi) { kaydet.disabled = true; kaydet.classList.add('tamam'); }
  const not = el('p', 'mb-w-not');
  kaydet.addEventListener('click', () => {
    if (w.yazildi || k.dataset.yazildi) return;
    k.dataset.yazildi = '1';
    const h = HAREKETLER.find((y) => y.id === 'yuruyus');
    store.guncelle(() => { gun(anahtar()).hareket.push({ id: uid(), tip: h.id, ad: h.ad, dk, kcal: hareketKcal(h.met, dk) }); });
    kaydet.disabled = true; kaydet.textContent = '✓ Hareketine yazıldı'; pop(kaydet);
    not.textContent = 'Her hareket sayılır. Güzel bir mola oldu.'; k.append(not); belirt([not]);
    x.antik?.('zipla');
    x.kaydet?.({ yazildi: true });
  });
  k.append(bas, ol, z, kaydet);
  return k;
}
// ==== 118/oyun sonu ====

Object.assign(KARTLAR, { oyun: wOyun, meydan: wMeydan, nefes: wNefes }); // 118/oyun
Object.assign(KARTLAR, { saglikBilgi: wSaglikBilgi, kontrolListesi: wKontrolListesi }); // ==== 118/saglik ====
// ==== 118/bilgi: bilgi cevabı (alan, isteğe bağlı hesap satırları, kaynak) ve karşılaştırma kartları (js/mebraBilgi.js) ====
// Bilgi: konunun alanı ve kaynağı küçük satırda; formül konularında yöntem → sonuç satırları (sayılar calc.js'ten hazır gelir).
function wBilgiKonu(w) {
  if (!w.kaynak) return null;
  const k = el('div', 'mb-w mb-w-bilgi');
  if (w.satirlar?.length) {
    const l = el('dl', 'mb-ozet-liste');
    for (const [ad, deger] of w.satirlar) { const r = el('div', 'mb-ozet-satir'); r.append(el('dt', '', ad), el('dd', '', deger)); l.append(r); }
    k.append(l);
    belirt(l.children, 60);
  }
  const alt = el('p', 'mb-bilgi-kaynak');
  alt.append(el('b', '', w.alan || 'Bilgi'), el('span', '', `Kaynak: ${w.kaynak}`));
  k.append(alt);
  return k;
}
// Karşılaştırma: iki besin yan yana; "100 g" ve "Porsiyon" arasında geçiş; her satırda iki çubuk (büyük olan dolu).
// Sayılar foods.js'ten (mebraBilgi.karsilastirma); yargı yok, yalnız değerler (sade yorum mesaj metninde).
const KARS_SATIR = [['k', 'Kalori', 'kcal'], ['p', 'Protein', 'g'], ['l', 'Lif', 'g'], ['s', 'Sodyum', 'mg']];
const kSayi = (x) => (typeof x === 'number' ? sayi(x) : String(x));
const kDeger = (x) => (typeof x === 'number' ? x : Number(String(x).replace(/\./g, '').replace(',', '.')) || 0);
function wKarsilastir(w, x) {
  if (!w.a || !w.b) return null;
  const k = el('div', 'mb-w mb-w-kars');
  const ayni = w.a.birim === w.b.birim;
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', 'Yan yana'));
  const sec = el('div', 'mb-kars-sec'); sec.setAttribute('role', 'group'); sec.setAttribute('aria-label', 'Ölçü');
  const d100 = el('button', '', ayni ? w.a.birim : '100 g / ml'), dPor = el('button', '', 'Porsiyon');
  for (const d of [d100, dPor]) { d.type = 'button'; sec.append(d); }
  bas.append(sec);
  const ust = el('div', 'mb-kars-ust');
  const ad = (z, i) => { const s = el('button', `mb-kars-ad mb-kars-${i}`); s.type = 'button'; s.addEventListener('click', () => x?.sor?.(`${z.ad} kaç kalori?`)); if (z.id) s.append(besinFoto(z.id)); s.append(el('i'), el('b', '', z.ad), el('span', 'mb-w-alt', '')); return s; };
  const adA = ad(w.a, 'a'), adB = ad(w.b, 'b');
  ust.append(adA, adB);
  const govde = el('div', 'mb-kars-govde');
  const satirlar = KARS_SATIR.map(([anah, etiket, birim]) => {
    const r = el('div', 'mb-kars-satir');
    const hucre = (i) => { const h = el('div', `mb-kars-h mb-kars-${i}`); const c = el('span', 'mb-kars-cubuk'); c.append(el('i')); h.append(el('b'), c); return h; };
    const ha = hucre('a'), hb = hucre('b');
    r.append(el('span', 'mb-kars-et', `${etiket} (${birim})`), ha, hb);
    govde.append(r);
    return { anah, ha, hb };
  });
  const goster = (mod) => {
    d100.setAttribute('aria-pressed', String(mod === 'yuz')); dPor.setAttribute('aria-pressed', String(mod === 'por'));
    adA.lastChild.textContent = mod === 'por' ? w.a.por.ad : w.a.birim;
    adB.lastChild.textContent = mod === 'por' ? w.b.por.ad : w.b.birim;
    for (const { anah, ha, hb } of satirlar) {
      const va = w.a[mod][anah], vb = w.b[mod][anah];
      const na = kDeger(va), nb = kDeger(vb), en = Math.max(na, nb) || 1;
      ha.firstChild.textContent = kSayi(va); hb.firstChild.textContent = kSayi(vb);
      const doldur = () => { ha.lastChild.firstChild.style.width = `${Math.round((na / en) * 100)}%`; hb.lastChild.firstChild.style.width = `${Math.round((nb / en) * 100)}%`; };
      if (azalt()) doldur(); else requestAnimationFrame(() => requestAnimationFrame(doldur));
    }
  };
  d100.addEventListener('click', () => goster('yuz'));
  dPor.addEventListener('click', () => goster('por'));
  goster('yuz');
  k.append(bas, ust, govde, el('span', 'mb-w-alt', w.kaynak || ''));
  belirt(govde.children, 70);
  return k;
}
Object.assign(KARTLAR, { bilgiKonu: wBilgiKonu, karsilastir: wKarsilastir });
// ==== /118/bilgi ====
// x: { antik(ad), cipler(liste), akit(p, metin), kaydet(ek), sor(metin, baglamEk), pisir(k, i), tarifSec(k) } — sohbet ekranından
export function kartCiz(w, x) {
  const f = w && (w.hafta ? KUTULAR.hafta : KARTLAR[w.tip] || KUTULAR[w.tip]);
  if (!f) return null;
  try { const k = f(w, x); if (k) k.classList.add('mb-kart'); return k; } catch { return null; }
}

// ==== 118/eylem ====
// Eylem onayı (js/mebraEylem.js): ne yapılacak, önce → sonra, Onayla / Vazgeç. Kendiliğinden yazmaz; "Onayla" ile
// uygulanır, ardından "Geri al" (yalnız son eylem, sohbet kapanana dek) önceki hâli birebir geri koyar. Silmede ayrıca uyarı.
import * as EY from './mebraEylem.js';
import { onayla as uyariOnay, bildir as eyBildir } from './ui.js';
const EY_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const EY_DURUM = { vazgecildi: 'Vazgeçildi', geriAlindi: 'Geri alındı', olmadi: 'Uygulanmadı' };
function wEylemOnay(w, x) {
  if (!w.eylem || !w.satirlar?.length) return null;
  const k = el('div', `mb-w mb-w-ey${w.tehlike ? ' tehlike' : ''}`);
  const bas = el('div', 'mb-w-bas'); const durumYazi = el('span', 'mb-w-deger');
  bas.append(el('b', '', w.baslik), durumYazi);
  const liste = el('ul', 'mb-ey-liste');
  for (const r of w.satirlar) {
    const li = el('li', 'mb-ey-satir');
    const deg = el('span', 'mb-ey-deg');
    if (r.once) { const ok = el('span', 'mb-ey-ok'); ok.setAttribute('aria-hidden', 'true'); ok.innerHTML = EY_OK; deg.append(el('span', 'mb-ey-once', r.once), el('span', 'gizli-metin', 'yerine'), ok); }
    deg.append(el('b', 'mb-ey-sonra', r.sonra));
    li.append(el('span', 'mb-ey-ad', r.ad), deg);
    liste.append(li);
  }
  k.append(bas, liste);
  if (w.not) k.append(el('p', 'mb-ey-not', w.not));
  const alt = el('div', 'mb-ey-dugmeler');
  k.append(alt);
  let id = null; // bu açılışta uygulanan eylemin kimliği (Geri al yalnız bununla)
  const durum = (d, kaydet = true) => {
    k.dataset.durum = d;
    durumYazi.textContent = EY_DURUM[d] || '';
    alt.replaceChildren();
    if (d === 'bekliyor') {
      const vaz = el('button', 'mb-w-ikinci', 'Vazgeç'); vaz.type = 'button';
      const evet = el('button', 'mb-w-ana', w.tehlike ? 'Sil' : 'Onayla'); evet.type = 'button';
      vaz.addEventListener('click', () => durum('vazgecildi'));
      evet.addEventListener('click', async () => {
        if (k.dataset.durum !== 'bekliyor') return;
        if (w.tehlike && !k._yazili && !(await uyariOnay(w.not || 'Bu kayıt silinecek.', { baslik: `${w.baslik}?`, evet: 'Sil', tehlike: true }))) return;
        const r = EY.eylemUygula(w.eylem, { id: w.eid });
        if (!r.tamam) { durum('olmadi'); k.append(el('p', 'mb-ey-not', EY.RED_METNI[r.neden] || EY.RED_METNI.bilinmeyen)); return; }
        id = r.id; durum('uygulandi'); x.antik?.('zipla');
      });
      alt.append(vaz, evet);
    } else if (d === 'uygulandi') {
      const tik = el('span', 'mb-ey-tamam'); tik.innerHTML = TIK; tik.append(el('span', '', 'Yapıldı'));
      alt.append(tik);
      if (id && EY.geriVar(id)) {
        const geri = el('button', 'mb-w-ikinci', 'Geri al'); geri.type = 'button';
        geri.addEventListener('click', () => { if (EY.geriAl(id)) { durum('geriAlindi'); eyBildir('Geri alındı'); } else { geri.disabled = true; geri.textContent = 'Geri alınamaz'; } });
        alt.append(geri);
      }
      pop(tik);
    }
    if (kaydet) x.kaydet?.({ durum: d });
  };
  durum(w.durum || 'bekliyor', false);
  // Yazarak onay ("evet", "vazgeç", "geri al"): aynı düğmelere basar. Yazılı "evet sil" açık onaydır, ikinci uyarı sorulmaz
  if (w.eid) k.dataset.eid = w.eid;
  k._komut = {
    onayla() { if (k.dataset.durum !== 'bekliyor') return false; k._yazili = true; alt.querySelector('.mb-w-ana')?.click(); return k.dataset.durum === 'uygulandi'; },
    vazgec() { if (k.dataset.durum !== 'bekliyor') return false; durum('vazgecildi'); return true; },
    geri() { if (!id || !EY.geriVar(id) || !EY.geriAl(id)) return false; durum('geriAlindi'); return true; },
  };
  return k;
}
Object.assign(KARTLAR, { eylemOnay: wEylemOnay });
Object.assign(KARTLAR, { gunKart: wGunKart, sayim: wSayim });
// ==== 118/eylem sonu ====

// ==== 119/mebran-plan ====
// Plan koçu kartları (js/mebraPlan.js): rutin dilimi (saat, adım, durum; "Yaptım" sohbette onay kartı ister), öğün
// seçenekleri (makrolar; "Bunu yedim" onay kartı ister), antrenman haftası, aşama ilerlemesi, alışveriş listesi
// (dokununca alındı; planın listesine yazılır, yeniden dokununca geri), rutin sorusu (ilerleme çubuğu) ve rutin özeti.
// Metinler textContent; kırmızı yok (yalnız .guvenlik).
const PA_DURUM = { tamam: 'Yapıldı', simdi: 'Şimdi', gecti: '', sirada: '' };
function paIlerle(oran, etiket) {
  const il = el('div', 'mb-ilerle'); const i = el('i'); il.append(i);
  il.setAttribute('role', 'img'); il.setAttribute('aria-label', etiket);
  const doldur = () => { i.style.width = `${Math.round(Math.max(0.02, Math.min(1, oran)) * 100)}%`; };
  if (azalt()) doldur(); else requestAnimationFrame(() => requestAnimationFrame(doldur));
  return il;
}
function paSatir(a, ek = null) {
  const li = el('li', `mb-pa-satir ${a.durum || 'sirada'} tur-${a.tur || 'diger'}`);
  const nok = el('span', 'mb-pa-nokta'); nok.setAttribute('aria-hidden', 'true');
  if (a.durum === 'tamam') nok.innerHTML = TIK;
  const govde = el('div', 'mb-pa-govde');
  const ust = el('div', 'mb-pa-ust'); ust.append(el('span', 'mb-pa-saat', a.bitis ? `${a.saat}–${a.bitis}` : a.saat), el('b', '', a.baslik));
  govde.append(ust);
  if (ek) govde.append(el('span', 'mb-w-alt', ek));
  li.append(nok, govde);
  return li;
}
function wPlanAkis(w, x) {
  if (!w.adimlar?.length) return null;
  const k = el('div', 'mb-w mb-w-pa');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik || 'Rutinin'), el('span', 'mb-w-deger', `${w.tamam} / ${w.toplam} yapıldı`));
  k.append(bas, paIlerle(w.toplam ? w.tamam / w.toplam : 0, `${w.toplam} adımın ${w.tamam} tanesi yapıldı`));
  const ol = el('ol', 'mb-pa-liste');
  for (const a of w.adimlar) {
    const li = paSatir(a, a.durum === 'simdi' && a.aciklama ? a.aciklama : null);
    if (PA_DURUM[a.durum]) li.append(el('span', 'mb-pa-rozet', PA_DURUM[a.durum]));
    if (a.durum === 'simdi' || a.durum === 'gecti') {
      const b = el('button', 'mb-pa-yap', 'Yaptım'); b.type = 'button';
      b.setAttribute('aria-label', `${a.baslik}: yaptım`);
      b.addEventListener('click', () => { if (x.sor?.('Yaptım', { planAdim: a.id }) !== false) { b.disabled = true; pop(b); } });
      li.append(b);
    }
    ol.append(li);
  }
  k.append(ol);
  belirt(ol.children, 55);
  return k;
}
function wPlanOgun(w, x) {
  if (!w.secenekler?.length) return null;
  const k = el('div', 'mb-w mb-w-po');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik));
  if (w.kalan != null) bas.append(el('span', 'mb-w-deger', w.kalan > 0 ? `Günün kalanı ${sayi(w.kalan)} kcal` : 'Aralığın üst ucundasın'));
  k.append(bas);
  const ul = el('ul', 'mb-po-liste');
  w.secenekler.forEach((o, i) => {
    const li = el('li', `mb-po-secenek${i === 0 ? ' ilk' : ''}`);
    const ust = el('div', 'mb-po-ust'); ust.append(el('b', '', o.ad));
    if (o.uyar === true && i === 0) ust.append(el('span', 'mb-po-rozet', 'Güne uyar'));
    const mk = el('div', 'mb-po-makro');
    for (const [d, s, c] of [[sayi(o.makro.kcal), 'kcal', 'k'], [o.makro.p, 'g protein', 'p'], [o.makro.k, 'g karb', 'c'], [o.makro.y, 'g yağ', 'y']]) { const z = el('span', `mb-po-m m-${c}`); z.append(el('b', '', String(d)), el('span', '', s)); mk.append(z); }
    li.append(ust, mk);
    if (o.malzemeler?.length) li.append(el('span', 'mb-w-alt', o.malzemeler.join(', ')));
    const b = el('button', 'mb-w-ikinci mb-po-yedim', 'Bunu yedim'); b.type = 'button';
    b.setAttribute('aria-label', `${o.ad}: bunu yedim`);
    b.addEventListener('click', () => { if (x.sor?.('Bunu yedim', { planYedim: { grup: w.grup, id: o.id } }) !== false) { b.disabled = true; pop(b); } });
    li.append(b);
    ul.append(li);
  });
  k.append(ul);
  belirt(ul.children, 70);
  return k;
}
function wPlanHafta(w) {
  if (!w.gunler?.length) return null;
  const k = el('div', 'mb-w mb-w-ph');
  k.append(el('b', 'mb-ozet-bas', w.baslik || 'Antrenman haftan'));
  const ul = el('ul', 'mb-ph-liste');
  for (const g of w.gunler) {
    const li = el('li', `mb-ph-gun${g.secili ? ' secili' : ''}${/dinlen/i.test(g.baslik) ? ' dinlenme' : ''}`);
    li.append(el('span', 'mb-ph-ad', g.kisa || g.ad.slice(0, 3)), el('span', 'mb-ph-baslik', g.baslik), el('span', 'mb-ph-dk', g.dakika ? `${g.dakika} dk` : ''));
    if (g.secili) li.setAttribute('aria-current', 'date');
    ul.append(li);
  }
  k.append(ul);
  return k;
}
function wPlanAsama(w) {
  if (!w.asamalar?.length) return null;
  const k = el('div', 'mb-w mb-w-pas');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik || 'Aşamaların'), el('span', 'mb-w-deger', `Trend ${ondalik(w.kg)} kg`));
  k.append(bas, paIlerle(w.oran, `Yolun yüzde ${Math.round(w.oran * 100)} kadarı geride`));
  const ol = el('ol', 'mb-pa-liste');
  w.asamalar.forEach((a, i) => {
    const d = w.sonraki < 0 || i < w.sonraki ? (i <= w.mevcut ? 'tamam' : 'sirada') : i === w.sonraki ? 'simdi' : 'sirada';
    const li = paSatir({ saat: `${ondalik(a.hedefKg)} kg`, baslik: buyukBas(a.ad), durum: d, tur: 'asama' }, !a.hafta?.length || !a.hafta[1] ? null : a.hafta[0] === a.hafta[1] ? `${a.hafta[0]}. hafta` : `${a.hafta[0]}–${a.hafta[1]}. hafta`);
    if (d === 'simdi') li.append(el('span', 'mb-pa-rozet', 'Sıradaki'));
    ol.append(li);
  });
  k.append(ol);
  if (w.tahminiHafta) k.append(el('span', 'mb-w-alt', `Sıradaki durağa trendinle yaklaşık ${w.tahminiHafta} hafta.`));
  belirt(ol.children, 60);
  return k;
}
function wPlanAlisveris(w, x) {
  if (!w.gruplar?.length) return null;
  const k = el('div', 'mb-w mb-w-alis mb-w-pal');
  const durumY = el('span', 'mb-w-deger');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik || 'Alışveriş listen'), durumY);
  k.append(bas);
  const say = () => { const n = k.querySelectorAll('.mb-madde:not(.tamam)').length; durumY.textContent = n ? `${n} eksik` : 'Hepsi alındı'; };
  for (const g of w.gruplar) {
    k.append(el('b', 'mb-alis-grup', g.grup));
    for (const o of g.ogeler) {
      const r = malzemeSatiri(o.metin, '');
      if (o.alindi) { r.classList.add('tamam'); r.setAttribute('aria-pressed', 'true'); }
      r.addEventListener('click', () => {
        const a = r.classList.toggle('tamam'); r.setAttribute('aria-pressed', String(a)); if (a) pop(r.firstChild);
        store.guncelle((d) => { for (const gg of d.plan?.alisveris || []) for (const z of gg.ogeler || []) if (z.id === o.id) z.alindi = a; });
        o.alindi = a; x.kaydet?.({ gruplar: w.gruplar }); say();
      });
      k.append(r);
    }
  }
  say();
  return k;
}
function wRutinSoru(w, x) {
  if (!w.secenekler?.length) return null;
  const k = el('div', 'mb-w mb-w-gorusme mb-w-rutin');
  const bas = el('div', 'mb-w-bas'); bas.append(el('b', '', w.baslik || 'Rutin kurma'));
  if (w.no) bas.append(el('span', 'mb-w-deger', `${w.no} / ${w.toplam}`));
  k.append(bas);
  if (w.no) k.append(paIlerle((w.no - 1) / w.toplam, `${w.toplam} sorudan ${w.no}. soru`));
  k.append(gorusmeSecenekleri(w, x, k, { gec: !!w.no }));
  return k;
}
function wRutinOzet(w) {
  if (!w.satirlar?.length) return null;
  const k = el('div', 'mb-w mb-w-pa mb-w-ro');
  k.append(el('b', 'mb-ozet-bas', w.baslik || 'Günün böyle kurulacak'));
  const ol = el('ol', 'mb-pa-liste');
  for (const a of w.satirlar) ol.append(paSatir({ ...a, durum: 'sirada' }));
  k.append(ol);
  if (w.not) k.append(el('p', 'mb-tn-sinir', w.not));
  belirt(ol.children, 70);
  return k;
}
Object.assign(KARTLAR, { planAkis: wPlanAkis, planOgun: wPlanOgun, planHafta: wPlanHafta, planAsama: wPlanAsama, planAlisveris: wPlanAlisveris, rutinSoru: wRutinSoru, rutinOzet: wRutinOzet });
// ==== /119/mebran-plan ====
