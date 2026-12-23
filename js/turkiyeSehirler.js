// Pasaportun şehirleri: defterin altındaki şerit ve arama, bölge süzgeciyle seçim ekranı. Kutular hep eşit; resimler görünür olunca,
// defter dururken birer birer iner (sayfa çevirirken çizim yapılmaz).
import { esc, ikon, azHareket } from './ui.js';
import { kat } from './katman.js';
import { IL, BOLGELER } from './turkiyeIller.js';
import { durak } from './turkiyeRota.js';
import { sahneAdresi, gokZemini } from './turkiyeCizim.js';
import { GEZI_IL, GEZI_YER } from './turkiyeGeziYer.js';
import { SAYFALAR, ilSayfasi, damgaSayfasi } from './turkiyePasaport.js';

const YERLER = {}, SAYFA = {};
for (const s of SAYFALAR) if (s.il) { (YERLER[s.il] ??= []).push(...s.d); SAYFA[s.il] = s.n; }
export const SIRA = [...new Set(SAYFALAR.filter((s) => s.il).map((s) => s.il))]; // defterdeki sırayla 81 il
/** Bir ilin damga durumu: { damga, yer, sayfa } */
export const ilDurumu = (il, damgalar) => ({ damga: YERLER[il].filter((k) => damgalar[k]).length, yer: YERLER[il].length, sayfa: SAYFA[il] });
export const sade = (x) => x.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[c]).trim();

// Aramada bulunan başka adlar: yerlerin eski yazımları ve halk arasındaki adları (Muş'taki köprü kaynaklarda Murat Köprüsü diye de geçer)
const BASKA_AD = {
  49: ['Murat Köprüsü'], phaselis: ['Phaselis'], olympos: ['Olympos'], miletos: ['Miletos'], laodikeia: ['Laodikeia'], smyrna: ['Smyrna Agorası'], ayasuluk: ['St. Jean ve Ayasuluk', 'St Jean', 'Saint Jean', 'Selçuk Kalesi'],
  pierreloti: ['Pierre Loti Tepesi', 'Piyerloti'], saintpierre: ['St. Pierre', 'St Pierre', 'Sen Piyer', 'Senpiyer', 'Aziz Petrus'], kaunos: ['Kral Mezarları', 'Dalyan'],
};
const uyar = (ad, q) => { const a = sade(ad); return a.startsWith(q) || (q.length > 1 && a.includes(q)); };
/** Aranan söz bir ilin adında ya da oradaki bir yerde geçiyor mu? Döner: { sayfa, yer } ya da null (yer: adı eşleşen yer, il adı eşleştiyse boş) */
export function bul(il, q) {
  if (uyar(IL[il].ad, q)) return { sayfa: ilSayfasi(il), yer: '' };
  if (q.length < 2) return null;
  const k = YERLER[il].find((x) => ((GEZI_YER[x] || x === il) && [GEZI_YER[x]?.ad || GEZI_IL[il].ana, ...(BASKA_AD[x] || [])].some((ad) => uyar(ad, q))) || (x === 'tuz' && uyar('Tuz Gölü', q)));
  return k ? { sayfa: damgaSayfasi(k), yer: GEZI_YER[k]?.ad ?? (k === 'tuz' ? 'Tuz Gölü' : GEZI_IL[il].ana) } : null;
}

const kart = (il, damgalar, sayfaDa) => {
  const d = ilDurumu(il, damgalar), y = d.damga ? `${d.damga}/${d.yer} damga` : `${d.yer} yer`;
  return `<button type="button" class="tt-il${d.damga ? '' : ' kapali'}" data-il="${il}" aria-label="${esc(`${IL[il].ad}, ${y}, ${d.sayfa} sayfa`)}"><i class="tt-il-resim" style="background:${gokZemini(durak(il))}"></i>${d.damga ? `<i class="tt-il-damga" aria-hidden="true">${ikon('tamam')}</i>` : ''}<span><b>${esc(IL[il].ad)}</b><small><em data-alt="${y}">${y}</em>${sayfaDa ? `<em>${d.sayfa} sayfa</em>` : ''}</small></span></button>`;
};
// Kutuya resmini koyar. Resim çözülmeden eklenmez: o ana kadar ilin gökyüzü durur, sonra resim yumuşakça belirir
export const resimYap = (il, kesit) => { const i = new Image(); i.alt = ''; i.draggable = false; i.src = sahneAdresi(durak(il), kesit); i.hazir = i.decode().catch(() => {}).then(() => { i.oldu = true; }); return i; };
// Şehirler ekranının ilk görünen kutuları: resimleri defter açıkken boş anlarda hazırlanır ve saklanır, ekran resimleriyle açılır
const ILK = SIRA.slice(0, 14), hazirlar = new Map();
const hazirKoy = (b) => { const c = hazirlar.get(b.dataset.il); if (c?.oldu) b.firstChild.append(c); };
// Çizim ekran boyunda bir tuvale dökülür: ekran açılırken 14 çizim birden boyanmaz, hazır görüntü konur
const tuvaleDok = (il) => {
  const i = resimYap(il, 'kutu'), c = document.createElement('canvas'); c.className = 'geldi hazir'; hazirlar.set(il, c);
  return i.hazir.then(() => {
    if (!i.naturalWidth) return;
    c.width = Math.round((Math.min(innerWidth, 560) / 2) * Math.min(devicePixelRatio || 1, 3)); c.height = Math.round((c.width * i.naturalHeight) / i.naturalWidth);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.oldu = true;
  }).catch(() => {});
};
/** Defter bir süre durduktan sonra, tarayıcının boş anlarında birer resim hazırlar; bekle() doğruyken (defter hareket ediyor) durur. Döner: durduran işlev */
export function ilkleriHazirla(bekle) {
  let no = 0, bitti = false, sakin = performance.now();
  const bosta = globalThis.requestIdleCallback ? (f) => requestIdleCallback(f) : (f) => setTimeout(f, 60);
  const bir = () => {
    if (bitti) return;
    const il = ILK.find((p) => !hazirlar.has(p)); if (il == null) return;
    if (bekle()) sakin = performance.now();
    if (performance.now() - sakin < 900) { no = setTimeout(bir, 150); return; }
    tuvaleDok(il).then(() => { no = setTimeout(() => bosta(bir), 60); });
  };
  no = setTimeout(bir, 300);
  return () => { bitti = true; clearTimeout(no); };
}
// Görünen kutuların (data-il ya da data-resim) resmi sırayla, boş anlarda konur; ilk çocukları resmin yeridir. bekle(): defter hareket ediyorsa sıra durur
export function resimci(kok, kesit, bekle = () => false, ilk = 24) {
  const sira = []; let no = 0, bitti = false;
  const koy = (b) => { const i = resimYap(b.dataset.il || b.dataset.resim, kesit); i.hazir.then(() => { if (bitti) return; b.firstChild.append(i); requestAnimationFrame(() => requestAnimationFrame(() => i.classList.add('geldi'))); }); };
  const bir = () => { no = 0; if (!sira.length) return; const dur = bekle(); if (!dur) koy(sira.shift()); no = setTimeout(bir, dur ? 150 : 24); };
  const goz = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { goz.unobserve(e.target); if (!e.target.firstChild.firstChild) sira.push(e.target); } if (sira.length) { no ||= setTimeout(bir, ilk); ilk = 24; } }, { root: kok, rootMargin: '160px' });
  return { izle: (l) => { for (const b of l) goz.observe(b); }, kapat: () => { bitti = true; goz.disconnect(); clearTimeout(no); sira.length = 0; } };
}
/** Defterin altındaki şerit. yer: boş kutu; sec(il): kutuya dokununca. Döner: { goster(il), kapat() } */
export function seritKur(yer, { damgalar, sec, mesgul }) {
  yer.innerHTML = SIRA.map((il) => kart(il, damgalar, false)).join('');
  const r = resimci(yer, 'dikey', mesgul); let son = null, ilk = true;
  r.izle(yer.children);
  yer.addEventListener('click', (e) => { const b = e.target.closest('[data-il]'); if (b) sec(b.dataset.il); });
  return {
    goster(il) {
      if (il === son) return;
      yer.querySelector('[aria-current]')?.removeAttribute('aria-current'); son = il;
      const b = il && yer.querySelector(`[data-il="${il}"]`); b?.setAttribute('aria-current', 'page');
      const x = b ? b.offsetLeft - 16 : 0; yer.scrollTo({ left: x, behavior: ilk || azHareket() || Math.abs(x - yer.scrollLeft) > 900 ? 'auto' : 'smooth' }); ilk = false;
    },
    kapat: r.kapat,
  };
}
/** Bütün şehirler: arama (il ya da yer adı), "Gezdiklerim" ve bölgeler. sec(il, sayfa): seçilince (pencere kapanır) */
export function sehirlerAc({ damgalar, simdi = null, sec }) {
  let suz = 'hepsi';
  const k = kat({ ad: 'Şehirler', sinif: 'tt-sehirler', ic: `<div class="tt-kaydir" data-kay><div class="tt-alt" style="margin-top:0"><label class="tt-sehir-ara">${ikon('ara')}<input type="search" tabindex="0" autocomplete="off" enterkeyhint="search" maxlength="30" placeholder="Şehir ya da yer ara" aria-label="Şehir ya da yer ara" data-ara></label>
    <div class="tt-secenekler">${[['hepsi', 'Tümü'], ['gezdim', 'Gezdiklerim'], ...BOLGELER.map((b) => [b.id, b.ad])].map(([id, ad]) => `<button type="button" data-suz="${id}" aria-pressed="${id === suz}">${esc(ad)}</button>`).join('')}</div>
    ${BOLGELER.map((b) => `<section class="tt-il-bolum" data-b="${b.id}" aria-label="${esc(b.ad)}"><div class="tt-bolum-bas"><h3 class="tt-ara">${esc(b.ad)}</h3><small></small></div><div class="tt-il-izgara">${SIRA.filter((p) => b.iller.includes(+p)).map((p) => kart(p, damgalar, true)).join('')}</div></section>`).join('')}
    <p class="tt-bulunamadi" role="status" data-yok hidden></p></div></div>`, onKapat: () => r.kapat() });
  const $ = (s) => k.el.querySelector(s), kay = $('[data-kay]'), ara = $('[data-ara]'), r = resimci(kay, 'kutu', undefined, 300);
  for (const il of ILK) hazirKoy($(`[data-il="${il}"]`));
  r.izle(k.el.querySelectorAll('.tt-il')); if (simdi) $(`[data-il="${simdi}"]`)?.setAttribute('aria-current', 'page');
  const yenile = () => {
    const q = sade(ara.value); let toplam = 0;
    for (const b of k.el.querySelectorAll('.tt-il-bolum')) {
      let c = 0;
      for (const x of b.querySelectorAll('.tt-il')) {
        const u = q ? bul(x.dataset.il, q) : null, var_ = q ? !!u : suz === 'gezdim' ? !x.classList.contains('kapali') : suz === 'hepsi' || suz === b.dataset.b, a = x.querySelector('[data-alt]');
        x.hidden = !var_; c += var_; x.dataset.sayfa = u?.sayfa ?? ''; a.textContent = u?.yer || a.dataset.alt;
      }
      b.hidden = !c; b.querySelector('small').textContent = `${c} il`; toplam += c;
    }
    const y = $('[data-yok]'); y.hidden = !!toplam; y.textContent = toplam ? '' : q ? 'Böyle bir şehir ya da yer bulamadım.' : 'Henüz gezdiğin şehir yok.';
  };
  yenile();
  ara.addEventListener('input', () => { kay.scrollTop = 0; yenile(); });
  k.el.addEventListener('click', (e) => {
    const s = e.target.closest('[data-suz]'), b = e.target.closest('[data-il]');
    if (s) { suz = s.dataset.suz; ara.value = ''; for (const x of k.el.querySelectorAll('[data-suz]')) x.setAttribute('aria-pressed', String(x === s)); s.scrollIntoView({ inline: 'center', block: 'nearest', behavior: azHareket() ? 'auto' : 'smooth' }); kay.scrollTop = 0; yenile(); }
    if (b) { k.kapat(); sec(b.dataset.il, +b.dataset.sayfa || undefined); }
  });
  return k;
}
