// Türkiye turunun seçimleri: başlangıç ili (tura başlarken, başka ilden devam ederken, yeni turda) ve yol ayrımı. Hesap turkiyeTur.js'te;
// buradaki ekranlar yalnız seçtirir, seçilen ili çağırana verir. Kapatılırsa hiçbir şey değişmez.
import { store } from './store.js';
import { esc, titret } from './ui.js';
import { kat } from './katman.js';
import { IL } from './turkiyeIller.js';
import { yonelme, ayrilma } from './turkiyeRota.js';
import { sahneAdresi, sahneKesit } from './turkiyeCizim.js';
import { haritaSvg, butunTurkiye, SEN } from './turkiyeHarita.js';
import { ilBul } from './turkiyeGezinti.js';
import { gezginKur, gezginCinsi } from './turkiyeGezgin.js';
import { gezilenler, tur, yolKm, kmAdim, adimYaz } from './turkiyeTur.js';

const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const ARA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/></svg>';
const TANINAN = [34, 6, 35, 50, 61, 7, 63, 65]; // öneri kartları: ülkenin dört yanından bilinen iller
export const sade = (x) => x.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[c]).trim();
const SIRALI = Object.values(IL).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
/** Aranan ada uyan iller: önce adı öyle başlayanlar */
export const ilAra = (q) => { q = sade(q); return q ? SIRALI.filter((i) => sade(i.ad).includes(q)).sort((a, b) => sade(b.ad).startsWith(q) - sade(a.ad).startsWith(q)) : []; };

const ilKart = (p, { alt = '', secili = false, rol = 'il' } = {}) => `<button type="button" class="yk-il" data-${rol}="${p}" aria-pressed="${secili}"><img alt="" decoding="async" src="${sahneAdresi(IL[p], 'kart')}"><span><b>${esc(IL[p].ad)}</b><small>${esc(IL[p].yer)}</small>${alt ? `<em>${esc(alt)}</em>` : ''}</span><i class="tik">${TIK}</i></button>`;
// Haritadaki yuvarlak il resmi; (x, y) harita birimi, u: bir pikselin birimi
const yuvar = (p, x, y, r, u, { sec = false, yazi = 1 } = {}) => `<g class="yk-yuvar${sec ? ' sec' : ''}" data-yuvar="${p}"><clipPath id="yk${p}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * u).toFixed(1)}"/></clipPath><circle class="cerceve" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${((r + 4) * u).toFixed(1)}"/><g clip-path="url(#yk${p})">${sahneKesit(IL[p], x - r * u, y - r * u, 2 * r * u, 2 * r * u)}</g><text class="tt-durak-ad" x="${x.toFixed(1)}" y="${(y + (r + 6 + 13 * yazi) * u).toFixed(1)}" font-size="${(13 * yazi * u).toFixed(1)}" stroke-width="${(3.6 * u).toFixed(1)}">${esc(IL[p].ad)}</text></g>`;
const yaziBoyu = () => Math.min(1.5, Math.max(1, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1));

const SOZ = {
  basla: { ad: 'Türkiye turu', bas: 'Nereden başlayalım?', alt: 'Memleketin, yaşadığın yer ya da görmek istediğin bir il.', dugme: (a) => `${a} başla`, bos: 'İlini seç' },
  gec: { ad: 'Başka ilden devam et', bas: 'Hangi ilden devam edelim?', alt: 'Damgaların ve yarım kalan yolun durur.', dugme: (a) => `${a} devam et`, bos: 'İlini seç' },
  yeniden: { ad: 'Yeni tur', bas: 'Bu kez nereden başlayalım?', alt: 'Eski damgaların pasaportunda kalır.', dugme: (a) => `${a} başla`, bos: 'İlini seç' },
};
/**
 * İl seçimi. mod: 'basla' | 'gec' | 'yeniden'. onSec(il): düğmeye basılınca, ekran kapanmadan önce çağrılır.
 * Hiçbir il önceden seçili gelmez; haritaya dokunarak, arayarak ya da kartlardan seçilir.
 */
export function ilSecAc({ mod, onSec }) {
  const soz = SOZ[mod], T = tur(store.get()), gez = mod === 'yeniden' ? new Set() : gezilenler(T), burada = mod === 'gec' ? T.yol.il : 0; let secili = 0, bitti = false;
  const yarim = mod === 'gec' ? Object.values(T.yarim).filter((y) => y.il !== burada && y.hedef).sort((a, b) => (a.t < b.t ? 1 : -1)).map((y) => y.il) : [];
  const oneri = [...new Set([...yarim, ...TANINAN.filter((p) => p !== burada && !gez.has(p)), ...TANINAN.filter((p) => p !== burada)])].slice(0, 4);
  const alt = (p) => { const y = mod === 'gec' && T.yarim[p]; return y?.hedef ? `Yarım yolun: ${yonelme(IL[y.hedef].ad)} ~${adimYaz(kmAdim(store.get(), y.uz - y.km))} adım` : ''; };
  const k = kat({ ad: soz.ad, sinif: 'yk', ic: `<div class="tt-kaydir"><div class="tt-harita tt-turkiye yk-turkiye" data-harita>${haritaSvg({ pencere: butunTurkiye, en: Math.min(innerWidth, 560) - 12, gecilen: gez, adlar: '', kal: 4, etiket: 'Türkiye haritası. Bir ile dokunarak seçebilirsin; aramadan da seçilir.' })}</div>
    <div class="yk-govde"><div><h1 class="karsilama">${soz.bas}</h1><p class="yk-alt-yazi">${soz.alt}</p></div>
    <label class="tt-sehir-ara">${ARA}<input type="search" tabindex="0" autocomplete="off" enterkeyhint="search" maxlength="30" placeholder="81 ilde ara" aria-label="81 ilde ara" data-ara></label>
    <div class="yk-sec" data-liste></div></div>
    <div class="yk-ayak"><button type="button" class="tt-dugme" data-basla disabled>${soz.bos}</button></div></div>` });
  const $ = (s) => k.el.querySelector(s), ara = $('[data-ara]'), svg = $('[data-harita] svg'), u = butunTurkiye[2] / (Math.min(innerWidth, 560) - 12), dugme = $('[data-basla]');
  function ciz() {
    const q = ara.value.trim(), l = q ? ilAra(q).filter((i) => i.plaka !== burada).slice(0, 12) : null;
    $('[data-liste]').innerHTML = l ? (l.length ? `<div class="yk-bulunan">${l.map((i) => `<button type="button" data-il="${i.plaka}" aria-pressed="${i.plaka === secili}"><b>${esc(i.ad)}</b><small>${esc(i.yer)}</small></button>`).join('')}</div>` : '<p class="tt-bulunamadi" role="status">Böyle bir il bulamadım.</p>')
      : `${secili ? ilKart(secili, { secili: true, alt: alt(secili) }) : ''}<div class="yk-kucuk">${oneri.filter((p) => p !== secili).slice(0, secili ? 2 : 4).map((p) => ilKart(p, { alt: alt(p) })).join('')}</div>`;
    svg.querySelector('[data-yuvar]')?.remove(); for (const y of svg.querySelectorAll('.yk-secili')) y.classList.remove('yk-secili');
    if (!secili) return;
    svg.querySelector(`[data-il="${secili}"]`)?.classList.add('yk-secili'); const i = IL[secili], r = 21, ust = i.y - butunTurkiye[1] > 60 * u;
    svg.insertAdjacentHTML('beforeend', yuvar(secili, Math.min(butunTurkiye[0] + butunTurkiye[2] - 34 * u, Math.max(butunTurkiye[0] + 34 * u, i.x)), i.y + (ust ? -34 : 32) * u, r, u, { sec: true }));
    dugme.disabled = false; dugme.textContent = soz.dugme(ayrilma(i.ad));
  }
  const sec = (p) => { if (!IL[p] || +p === burada) return; titret(6); secili = +p; ara.value = ''; ara.blur(); ciz(); };
  ciz();
  ara.addEventListener('input', ciz);
  ara.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const i = ilAra(ara.value).find((x) => x.plaka !== burada); if (i) sec(i.plaka); });
  k.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-il]');
    if (b?.matches('button')) { sec(b.dataset.il); if (secili) $('[data-liste] [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' }); return; }
    if (e.target.closest('[data-harita]')) { const m = svg.getScreenCTM(); if (!m) return; const t = m.inverse(), il = ilBul(t.a * e.clientX + t.c * e.clientY + t.e, t.b * e.clientX + t.d * e.clientY + t.f); if (il) sec(il); return; }
    if (e.target.closest('[data-basla]') && secili && !bitti) { bitti = true; onSec(secili); k.kapat(); }
  });
  return k;
}

/** Yol ayrımı. d: turDurumu; onSec(il): seçilince. Kapatılırsa yol kendiliğinden gittiği yönde sürer */
export function ayrimAc({ d, onSec }) {
  const s = store.get(), m0 = IL[d.il], l = [...d.ayrim].sort((a, b) => (b === d.hedef) - (a === d.hedef)), adim = (p) => `~${adimYaz(kmAdim(s, p === d.hedef ? d.kalan : Math.max(1, yolKm(d.il, p) - d.yolKm)))} adım`;
  let secili = d.hedef, bitti = false; const en = Math.min(innerWidth, 560), boy = Math.round(Math.min(384, innerHeight * 0.42)), yz = yaziBoyu();
  // Pencere: bütün seçenekler sığsın; kenarda resim ve ad payı kalsın
  const px = 58, py = 62, u = Math.max(1.5, ...l.map((p) => Math.max(Math.abs(IL[p].x - m0.x) / (en / 2 - px), Math.abs(IL[p].y - m0.y) / (boy / 2 - py)))), x0 = l.reduce((a, p) => a + IL[p].x - m0.x, 0) / (l.length + 1) * 0.5, y0 = l.reduce((a, p) => a + IL[p].y - m0.y, 0) / (l.length + 1) * 0.5;
  const pen = [m0.x + x0 - (en * u) / 2, m0.y + y0 - (boy * u) / 2 - 22 * u, en * u, boy * u], R = 27;
  // Resimler birbirinden ve bulunulan yerden uzaklaştırılır
  const y = l.map((p) => { const a = Math.atan2(IL[p].y - m0.y, IL[p].x - m0.x), m = Math.max(92 * u, Math.hypot(IL[p].x - m0.x, IL[p].y - m0.y)); return { p, x: m0.x + Math.cos(a) * m, y: m0.y + Math.sin(a) * m }; });
  const sigdir = (q) => { q.x = Math.min(pen[0] + pen[2] - 46 * u, Math.max(pen[0] + 46 * u, q.x)); q.y = Math.min(pen[1] + pen[3] - 66 * u, Math.max(pen[1] + 44 * u, q.y)); };
  for (let t = 0; t < 60; t++) {
    for (let i = 0; i < y.length; i++) for (let j = -1; j < i; j++) { const a = y[i], b = j < 0 ? { x: m0.x, y: m0.y - 34 * u } : y[j], dx = a.x - b.x, dy = (a.y - b.y) * 0.86, m = Math.hypot(dx, dy) || 1, g = (j < 0 ? 84 : 88) * u - m; if (g > 0) { const kx = (dx / m) * g * 0.5, ky = (dy / m) * g * 0.5; a.x += j < 0 ? kx * 2 : kx; a.y += j < 0 ? ky * 2 : ky; if (j >= 0) { b.x -= kx; b.y -= ky; } } }
    for (const q of y) { // gezginin boyu ve ayak yeri açıkta kalsın: üstte ya yeterince yukarı ya da yana
      const dx = q.x - m0.x, dy = q.y - m0.y; if (Math.abs(dx) > 62 * u) continue;
      if (dy > -(R + 20 + 98) * u && dy < 0) { if (Math.abs(dx) > 24 * u) q.x += Math.sign(dx) * 7 * u; else q.y -= 7 * u; } else if (dy >= 0 && dy < (R + 26) * u) q.y += 7 * u;
    }
    y.forEach(sigdir);
    for (const q of y) { const dx = q.x - m0.x, dy = q.y - m0.y; if (t > 30 && Math.abs(dx) < 62 * u && dy > -(R + 16 + 98) * u && dy < 0) q.x += (dx < 0 ? -9 : 9) * u; } // yukarı yer yoksa yana
  }
  // Bulunulan ilin adı yolların olmadığı yana yazılır
  const yon = y.map((q) => Math.atan2(q.y - m0.y, q.x - m0.x)), yan = [[0, 1, 30], [0, -1, 98], [1, 0, 0], [-1, 0, 0]].map(([a, b, h]) => ({ a, b, h, f: Math.min(...yon.map((t) => Math.abs(Math.atan2(Math.sin(t - Math.atan2(b, a)), Math.cos(t - Math.atan2(b, a)))))) - (a ? 0.35 : 0) })).sort((a, b) => b.f - a.f)[0];
  const ad = `<text class="tt-durak-ad" x="${m0.x + yan.a * 30 * u}" y="${m0.y + (yan.a ? 5 : yan.b * yan.h) * u}" font-size="${14 * yz * u}" stroke-width="${3.6 * u}"${yan.a ? ` style="text-anchor:${yan.a > 0 ? 'start' : 'end'}"` : ''}>${esc(m0.ad)}</text>`;
  const ciz = () => {
    let m = haritaSvg({ pencere: pen, en, gecilen: gezilenler(tur(s)), adlar: '', kal: 5, etiket: `${m0.ad} çevresi: ${l.map((p) => IL[p].ad).join(', ')}` });
    const yol = (q) => { const o = [(m0.x + q.x) / 2 - (q.y - m0.y) * 0.13, (m0.y + q.y) / 2 + (q.x - m0.x) * 0.13], sc = q.p === secili; return `<path class="yk-yol${sc ? ' sec' : ''}" d="M${m0.x} ${m0.y}Q${o[0].toFixed(1)} ${o[1].toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}" stroke-width="${(sc ? 5 : 3.4) * u}" stroke-dasharray="${0.1 * u} ${9 * u}"/>`; };
    const sirali = [...y].sort((a, b) => (a.p === secili) - (b.p === secili)), son = m.lastIndexOf('</svg>');
    return `${m.slice(0, son)}${sirali.map(yol).join('')}${ad}${sirali.map((q) => yuvar(q.p, q.x, q.y, R, u, { sec: q.p === secili, yazi: yz })).join('')}</svg>`;
  };

  const k = kat({ ad: 'Yol ayrımı', sinif: 'yk', ic: `<div class="tt-kaydir"><div class="yk-harita" style="height:${boy}px" ><div class="yk-harita-ic" data-harita>${ciz()}</div><i class="yk-gezgin" style="left:${(((m0.x - pen[0]) / pen[2]) * 100).toFixed(2)}%;top:${(((m0.y - pen[1]) / pen[3]) * 100).toFixed(2)}%"></i></div><div class="yk-govde"><h1 class="karsilama">Yolun nereye düşsün?</h1><div class="yk-sec yk-ayrim" data-liste></div><p class="yk-not">${esc(`Seçmezsen yolun kendiliğinden ${yonelme(IL[d.hedef].ad)} gider`)}</p></div>
    <div class="yk-ayak"><button type="button" class="tt-dugme" data-git>${esc(`${yonelme(IL[secili].ad)} yürü`)}</button></div></div>` });
  const gezgin = gezginKur(gezginCinsi(s), { sakin: true }), bak = () => { const q = y.find((x) => x.p === secili); gezgin.bak(q.x >= m0.x); };
  gezgin.hazir.then(() => { k.el.querySelector('.yk-gezgin').append(gezgin.el); bak(); }).catch(() => { k.el.querySelector('.yk-gezgin').innerHTML = `<svg class="tt-h" viewBox="-24 -24 48 48" aria-hidden="true"><g class="tt-sen">${SEN}</g></svg>`; }); // resim inmediyse eski işaret
  const sec = (p) => { p = +p; if (p === secili) return; titret(6); secili = p; bak(); k.el.querySelector('[data-harita]').innerHTML = ciz(); for (const b of k.el.querySelectorAll('[data-yon]')) b.setAttribute('aria-pressed', String(+b.dataset.yon === p)); k.el.querySelector('[data-git]').textContent = `${yonelme(IL[p].ad)} yürü`; };
  k.el.querySelector('[data-liste]').innerHTML = l.map((p) => ilKart(p, { alt: adim(p), secili: p === secili, rol: 'yon' })).join('');
  k.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-yon]') || e.target.closest('[data-yuvar]'); if (b) { sec(b.dataset.yon || b.dataset.yuvar); return; }
    if (e.target.closest('[data-git]') && !bitti) { bitti = true; onSec(secili); k.kapat(); }
  });
  return k;
}
