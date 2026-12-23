// Düz yazı kalan cevapların resimli kutuları (23 Aralık, kullanıcı: "Çıktılarında görsellikte olsun düz yazı yerine").
// Öğüt (ye / azalt / geç), seçilebilir yiyecekler, günün ve haftanın planı, uyku ve nabız, kilo, haftalık program.
// Hangi cevapta hangisinin çıkacağını js/mebraKutuSec.js, öğüt sıralarını js/mebraOgut.js seçer. Sayılar kayıttan ve foods.js'ten gelir;
// kayıt azsa kutu çizilmez. Dil docs/tasarim/UFUK.md: tek büyük söz, kutunun kendisi veri.
import { store, anahtar } from './store.js';
import { sayi, ondalik } from './ui.js';
import { besinDeger, kayitModu } from './calc.js';
import { el, say, belirt } from './mebraKart.js';
import { KUTULAR, OGUN_AD, GUN_K, bul, dugme, durum, foto, tarifFoto, ekleAlani, gunKabi } from './mebraKutu.js';
import { adlaBul } from './mebraOgut.js';
import { icecekVeri, kupSay } from './mebraIcecek.js';
import { haftaKilo, geceler } from './mebraKutuSec.js';

const svgEl = (ad, oz) => { const e = document.createElementNS('http://www.w3.org/2000/svg', ad); for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v); return e; };
const ISARET = { ye: 'M5 12.5l4.5 4.5L19 7.5', az: 'M12 5v13M6.5 12.5L12 18l5.5-5.5', gec: 'M6.5 6.5l11 11M17.5 6.5l-11 11' };
const isaret = (tur) => { const s = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); s.append(svgEl('path', { d: ISARET[tur] })); return s; };
const por = (b) => b.por?.[0] || ['100 g', 100]; const porAd = (b) => por(b)[0].replace(/\s*\(.*\)$/, '');

const ayrinti = (m) => { const d = el('details', 'mbk-ayrinti'); d.append(el('summary', '', 'Ayrıntısı'), el('p', '', m)); return d; };

// ---------- 6. Öğüt: ye, azalt, geç. Yiyeceğe dokununca kendi kutusu açılır ----------
const SIRA_AD = { ye: 'Ye', az: 'Azalt', gec: 'Geç' };
export function wOgut(w, x) {
  const k = el('div', 'mb-w mbk mbk-ogut'); let icecek = false;
  for (const g of w.gruplar || []) {
    const l = g.l.map((y) => ({ ...y, b: bul(y.id) })).filter((y) => y.b); if (!l.length) continue; icecek = g.tur === 'ye' && l.every((y) => /ml|bardak|fincan|kupa|şişe|kutu/.test(por(y.b)[0]));
    const s = el('section', `mbk-sira ${g.tur || 'duz'}`); const b = g.tur ? el('h4', '') : null; b?.append(isaret(g.tur), el('span', '', icecek ? 'İç' : SIRA_AD[g.tur])); const u = el('div', 'mbk-yiyecekler');
    for (const y of l) { const d = dugme('mbk-yiyecek', '', () => x.sor?.(`${y.b.ad} kaç kalori?`)); d.append(foto(y.b, 'mini-d'), el('span', '', y.ad)); u.append(d); } if (b) s.append(b); s.append(u); k.append(s);
  }
  if (!k.children.length) return null; if (w.ayrinti) k.append(ayrinti(w.ayrinti)); belirt(k.children, 60); return k;
}

// ---------- 7. Seçilebilir yiyecekler: dokun, seç, toplamı gör, öğüne ekle ----------
export function wYiyecek(w, x) {
  const kayit = durum().kayit; const l = (w.l || []).map((y) => { const b = bul(y.id); return b && { ...y, b, g: y.g || por(b)[1], ol: y.ol || porAd(b) }; }).filter(Boolean); if (l.length < 2) return null;
  const k = el('div', 'mb-w mbk mbk-sec-k'); const sec = new Set(w.sec || []); if (w.yazildi) k.classList.add('yazildi'); const kc = (y) => Math.round((y.b.k * y.g) / 100);
  const u = el('div', 'mbk-izgara'); const alt = el('div', 'mbk-sec-alt'); alt.hidden = true;
  const kalemler = () => l.filter((y) => sec.has(y.id)).map((y) => ({ fid: y.b.id, ad: y.b.ad, g: Math.round(y.g), por: y.ol.replace(/^1 /, ''), mik: 1, ...besinDeger(y.b, y.g) }));
  const kap = gunKabi(() => kalemler().reduce((t, a) => t + a.k, 0), () => k.classList.contains('yazildi')); let ekle = null;
  const ciz = () => { u.querySelectorAll('button').forEach((d) => d.setAttribute('aria-pressed', String(sec.has(d.dataset.id)))); alt.hidden = !sec.size; if (sec.size) { kap?._yenile(); k._ekleYenile?.(); } };
  for (const y of l) { const d = dugme('mbk-secenek', '', () => { if (k.classList.contains('yazildi')) return; if (sec.has(y.id)) sec.delete(y.id); else sec.add(y.id); x.kaydet?.({ sec: [...sec] }); ciz(); }); d.dataset.id = y.id; d.append(foto(y.b), el('b', '', y.ad), el('small', '', y.ol)); if (!kayit) d.append(el('span', 'mbk-deger', `${sayi(kc(y))} kcal`)); u.append(d); }
  k._gunYenile = () => kap?._yenile(); ekle = ekleAlani(k, w, x, kalemler); if (kap) alt.append(kap); alt.append(ekle); k.append(u, alt); if (w.ayrinti) k.append(ayrinti(w.ayrinti)); ciz(); belirt(u.children, 35); return k;
}

// ---------- 8. Plan: günün öğünleri tabak resimleriyle; öğünü değiştir, yemeğin tarifini aç ----------
const PLAN_ID = { 'Kahvaltı': 'kahvalti', 'Öğle': 'ogle', 'Ara öğün': 'ara', 'Akşam': 'aksam' };
const DEGISTIR = { kahvalti: 'Kahvaltıyı değiştir', ogle: 'Öğleyi değiştir', ara: 'Ara öğünü değiştir', aksam: 'Akşamı değiştir' };
const GUN_AK = { Pazartesi: 'Pazartesiyi', 'Salı': 'Salıyı', 'Çarşamba': 'Çarşambayı', 'Perşembe': 'Perşembeyi', Cuma: 'Cumayı', Cumartesi: 'Cumartesiyi', Pazar: 'Pazarı' };
export function wPlan(w, x) {
  const kayit = durum().kayit; const gunler = (w.gunler || []).filter((z) => z.o?.some((o) => o.p?.length)); if (!gunler.length) return null; let i = Math.min(w.gun || 0, gunler.length - 1); const cok = gunler.length > 1; let once = 0;
  const k = el('div', 'mb-w mbk mbk-menu mbk-plan'); const soz = el('p', 'mbk-soz'); soz.style.setProperty('--oge', 'var(--mercan)'); const b = el('b'); const alt = el('small'); soz.append(b, el('span', '', 'kcal'), alt); if (!kayit) k.append(soz);
  const td = cok ? gunler.map((g, n) => { const d = dugme('', g.ad, () => { i = n; x.kaydet?.({ gun: n }); ciz(); }); d.setAttribute('aria-label', g.ad); return d; }) : [];
  if (cok) { td.forEach((d, n) => { d.textContent = { Pazartesi: 'Pzt', 'Salı': 'Sal', 'Çarşamba': 'Çar', 'Perşembe': 'Per', Cuma: 'Cum', Cumartesi: 'Cmt', Pazar: 'Paz' }[gunler[n].ad] || gunler[n].ad; }); const t = el('div', 'mbk-porlar mbk-gunler'); t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Gün'); t.append(...td); k.append(t); }
  const ul = el('div', 'mbk-ogunler-liste'); k.append(ul);
  function ciz() {
    const g = gunler[i]; const T = (p) => p.reduce((t, a) => t + (a.kcal || 0), 0); const top = g.o.reduce((t, o) => t + T(o.p), 0); const en = Math.max(...g.o.map((o) => T(o.p)), 1); if (!kayit) say(b, once, top, 500, (n) => sayi(Math.round(n))); once = top; alt.textContent = cok ? g.ad.toLocaleLowerCase('tr') : g.o.length > 1 ? 'bütün gün' : g.ad.toLocaleLowerCase('tr'); td.forEach((d, n) => d.setAttribute('aria-pressed', String(n === i)));
    ul.replaceChildren(...g.o.filter((o) => o.p.length).map((o, n) => {
      const id = PLAN_ID[o.ogun] || 'aksam'; const d = el('details', 'mbk-ogun'); if (n === 0) d.open = true; const s = el('summary'); s.style.setProperty('--pay', `${Math.round((T(o.p) / en) * 100)}%`);
      const fs = el('span', 'mbk-fotolar'); o.p.slice(0, 3).forEach((a) => fs.append(tarifFoto(a.k, bul(a.k?.startsWith('y:') ? a.k.slice(2) : adlaBul(a.ad)?.id), 'mini-d'))); s.append(fs, el('b', '', OGUN_AD[id]), el('span', 'mbk-deger', kayit ? '' : `${sayi(T(o.p))} kcal`)); const ic = el('ul');
      for (const a of o.p) { const li = el('li'); if (a.k) { const t = dugme('mbk-tarif-ac', a.ad, () => x.sor?.(`${a.ad} tarifi`)); li.append(t); } else li.append(el('span', '', a.ad)); li.append(el('small', '', kayit ? '' : `${sayi(a.kcal)} kcal`)); ic.append(li); }
      const dg = dugme('mb-w-ikinci mbk-degis', cok ? `${GUN_AK[g.ad] || 'Bunu'} değiştir` : DEGISTIR[id], () => x.sor?.(cok ? `${GUN_AK[g.ad] || 'Bunu'} değiştir` : DEGISTIR[id])); d.append(s, ic); if (!cok || n === 0) d.append(dg); d.addEventListener('toggle', () => { if (d.open) ul.querySelectorAll('details').forEach((z) => { if (z !== d) z.open = false; }); }); return d;
    }));
  }
  ciz(); belirt(ul.children, 45); return k;
}

// ---------- 9. Uyku ve nabız: son yedi kayıt sütun, kişinin kendi ortalaması kesik çizgi ----------
const saatD = (h) => { const dk = Math.round(h * 60); return `${Math.floor(dk / 60)}:${String(dk % 60).padStart(2, '0')}`; };
const SERI = { uyku: { renk: '#8B7CF6', birim: 'saat', bicim: saatD, son: 'bu gece' }, nabiz: { renk: 'var(--mercan)', birim: 'atım', bicim: (n) => sayi(Math.round(n)), son: 'dinlenme nabzı' } };
export function wSeri(w, x) {
  const S = SERI[w.ne]; const v = geceler(store.get(), w.ne, anahtar()); if (!S || !v) return null; const { l, ort } = v; let sec = w.gun ?? l.length - 1; if (!l[sec]?.v) sec = l.findLastIndex((z) => z.v);
  const k = el('div', 'mb-w mbk mbk-hafta mbk-seri'); k.style.setProperty('--oge', S.renk); const soz = el('p', 'mbk-soz'); const b = el('b'), alt = el('small'); soz.append(b, el('span', '', S.birim), alt);
  const ust = Math.max(...l.map((z) => z.v || 0), ort) * 1.04; const kol = el('div', 'mbk-kollar'); const c = el('i', 'mbk-ort'); c.style.setProperty('--y', (ort / ust).toFixed(4)); c.setAttribute('aria-hidden', 'true');
  const gunAd = (t) => (t === anahtar() ? (w.ne === 'uyku' ? 'Bu gece' : 'Bugün') : GUN_K[new Date(`${t}T12:00:00`).getDay()]);
  const kd = l.map((z, i) => { const d = dugme('mbk-kol', '', () => { if (!z.v) return; sec = i; x.kaydet?.({ gun: i }); ciz(); }); const kp = el('span', 'mbk-kol-kap'); const ic = el('i'); ic.style.height = `${z.v ? Math.max(6, (z.v / ust) * 100) : 0}%`; kp.append(ic); d.append(kp, el('small', '', gunAd(z.t))); d.setAttribute('aria-label', z.v ? `${gunAd(z.t)}: ${S.bicim(z.v)} ${S.birim}` : `${gunAd(z.t)}: kayıt yok`); d.disabled = !z.v; kol.append(d); return d; }); kol.append(c); let once = 0;
  function ciz() { const z = l[sec]; if (w.ne === 'uyku') b.textContent = S.bicim(z.v); else say(b, once, z.v, 380, S.bicim); once = z.v; const g = z.t === anahtar() ? S.son : new Date(`${z.t}T12:00:00`).toLocaleDateString('tr', { weekday: 'long' }); alt.textContent = `${g.toLocaleLowerCase('tr')}, ortalaman ${S.bicim(ort)}`; kd.forEach((d, i) => { d.classList.toggle('tamam', i === sec); d.setAttribute('aria-pressed', String(i === sec)); }); }
  k.append(soz, kol); ciz(); return k;
}

// ---------- 10. Kilo: son dört haftanın ortalamaları ----------
export function wKilo() {
  const h = haftaKilo(store.get(), anahtar()); if (!h) return null; const v = h.map((z) => z.v); const fark = v.at(-1) - v[0]; const k = el('div', 'mb-w mbk mbk-kilo'); const soz = el('p', 'mbk-soz'); soz.style.setProperty('--oge', 'var(--mercan)'); const b = el('b'); const f1 = (n) => ondalik(Math.round(Math.abs(n) * 10) / 10); const isr = Math.abs(fark) < 0.05 ? '' : fark < 0 ? '−' : '+'; say(b, 0, Math.abs(fark), 600, (n) => isr + f1(n)); soz.append(b, el('span', '', 'kg'), el('small', '', 'son 4 hafta')); k.append(soz);
  const W = 300, H = 118, P = 26, U = 30; const mn = Math.min(...v), mx = Math.max(...v), ar = Math.max(0.8, mx - mn); const X = (i) => P + (i * (W - 2 * P)) / (v.length - 1), Y = (n) => U + ((mx - n) * (H - U - 24)) / ar; const s = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'mbk-cizgi', role: 'img', 'aria-label': `Haftalık ortalamalar: ${v.map((n) => `${ondalik(Math.round(n * 10) / 10)} kg`).join(', ')}` });
  const yol = v.map((n, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(n).toFixed(1)}`).join(' '); s.append(svgEl('path', { d: `${yol} L${X(v.length - 1)} ${H} L${X(0)} ${H}Z`, class: 'alan' }), svgEl('path', { d: yol, class: 'yol' }));
  v.forEach((n, i) => { s.append(svgEl('circle', { cx: X(i).toFixed(1), cy: Y(n).toFixed(1), r: i === v.length - 1 ? 5.5 : 4, class: i === v.length - 1 ? 'son' : '' })); const t = svgEl('text', { x: X(i).toFixed(1), y: (Y(n) - 11).toFixed(1), class: i === v.length - 1 ? 'son' : '' }); t.textContent = ondalik(Math.round(n * 10) / 10); s.append(t); }); k.append(s);
  const d = el('div', 'mbk-kilo-gun'); h.forEach((z) => d.append(el('small', '', z.ad))); k.append(d); return k;
}

// ---------- 11. Haftalık program: yedi gün, güne dokununca hareketleri ----------
// Yalnız hareketin kendi görseli varsa gösterilir (benzeri konmaz)
const HRK = [[/kalk otur/, 'otur-kalk'], [/duvarda şınav/, 'duvar-sinav'], [/^köprü/, 'kalca-kopru']];
const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
export function wProgram(w) {
  const l = w.gunler || []; if (!l.length) return null; const c = store.get().profil?.cinsiyet === 'k' ? 'k' : 'e'; const k = el('div', 'mb-w mbk mbk-program'); const soz = el('p', 'mbk-soz'); soz.style.setProperty('--oge', 'var(--nane)'); soz.append(el('b', '', String(l.length)), el('span', '', 'gün'), el('small', '', 'haftada')); const kol = el('div', 'mbk-hgun'); const ic = el('div', 'mbk-hareketler'); let sec = Math.min(w.sec || 0, l.length - 1);
  const kd = GUNLER.map((g, i) => { const n = l.findIndex((z) => z.g === g); const d = dugme(n < 0 ? 'bos' : '', '', () => { sec = n; ciz(); }); d.append(el('i'), el('small', '', ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i])); d.disabled = n < 0; d.setAttribute('aria-label', n < 0 ? `${g}: dinlenme` : g); d.dataset.n = n; kol.append(d); return d; });
  function ciz() { const z = l[sec]; kd.forEach((d) => d.setAttribute('aria-pressed', String(+d.dataset.n === sec))); const u = z.h.map((h) => { const r = el('div', 'mbk-hrk'); const im0 = HRK.find(([re]) => re.test(h)); if (im0) { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.src = `img/hareket/${c}-${im0[1]}-a.webp`; r.append(im); } const m = h.match(/^(.*?)((?: her bacak| her yan)? \d+(?: saniye)?)$/); r.append(el('b', '', (m ? m[1] : h).replace(/^./, (x0) => x0.toLocaleUpperCase('tr')))); if (m) r.append(el('span', 'mbk-deger', m[2].trim())); return r; }); ic.replaceChildren(el('p', 'mbk-hrk-bas', z.bas), ...u); belirt(u, 40); }
  k.append(soz, kol, ic); ciz(); return k;
}

// ---------- 12. Şekerli ve şekersiz içecek yan yana: bir kutudaki şeker küp küp, kalori, tatlandırıcı, kafein ----------
const KUTU_AD = { 330: '1 kutu, 330 ml', 250: '1 küçük kutu, 250 ml', 200: '1 bardak, 200 ml' };
export function wIcecek(w, x) {
  let b = w.sec || w.b; if (!icecekVeri({ ...w, b })) return null; const kayit = kayitModu(store.get().profil); const k = el('div', 'mb-w mbk mbk-cift');
  const govde = el('div', 'mbk-cift-g'); const ucuncu = w.a === 's' && icecekVeri({ ...w, b: 'l' });
  if (ucuncu) { const s = el('div', 'mbk-cift-sec'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Hangi şekersiz kola'); for (const [id, ad] of [['z', 'Zero'], ['l', 'Light']]) { const d = dugme('', ad, () => { b = id; x.kaydet?.({ sec: id }); s.querySelectorAll('button').forEach((q) => q.setAttribute('aria-pressed', String(q === d))); ciz(); }); d.setAttribute('aria-pressed', String(id === b)); s.append(d); } k.append(s); }
  function yan(z, ml) {
    const s = el('div', 'mbk-cift-y'); const g = (z.sk * ml) / 100, n = kupSay(g); s.append(foto(bul(z.foto), 'orta'), el('b', '', z.ad));
    if (!kayit) { const r = el('p', 'mbk-cift-n'); r.append(el('strong', '', sayi(Math.round((z.k * ml) / 100))), el('span', '', ' kcal')); s.append(r); }
    const kp = el('div', `mbk-kup${n ? '' : ' yok'}`); kp.setAttribute('aria-hidden', 'true'); for (let i = 0; i < Math.max(1, n); i++) kp.append(el('i')); s.append(kp, el('small', '', n ? `${n} küp şeker` : g >= 1 ? `${sayi(Math.round(g))} g şeker` : 'Şeker yok')); if (n) s.lastChild.append(el('span', '', `${sayi(Math.round(g))} g`)); return s;
  }
  function ciz() {
    const v = icecekVeri({ ...w, b }); const ust = el('div', 'mbk-cift-ust'); if (kayit) ust.classList.add('kisa'); ust.append(yan(v.a, v.ml), yan(v.b, v.ml)); const l = [el('p', 'mbk-cift-boy', KUTU_AD[v.ml]), ust]; const satir = (ad, a, c) => { const r = el('div', 'mbk-cift-s'); r.append(el('h4', '', ad), el('span', '', a), el('span', '', c)); l.push(r); };
    if (v.a.tat && v.b.tat) satir('Tatlandırıcı', v.a.tat, v.b.tat); if (v.a.kaf && v.b.kaf) satir('Kafein', `${sayi(Math.round((v.a.kaf * v.ml) / 100))} mg`, `${sayi(Math.round((v.b.kaf * v.ml) / 100))} mg`);
    if (!v.b.tat) l.push(el('p', 'mbk-cift-not', 'Tatlandırıcısı ve kafeini kaydımda yok, kutunun üstünde yazar.'));
    const f = [v.a, v.b].filter((z) => z.fen).map((z) => z.ad); if (f.length) l.push(el('p', 'mbk-cift-uyari', `${f.join(' ve ')} fenilalanin kaynağı içerir. Fenilketonürisi olan içmesin.`));
    govde.replaceChildren(...l);
  }
  ciz(); k.append(govde); if (w.ayrinti) k.append(ayrinti(w.ayrinti)); return k;
}

// ---------- 13. Spor: hareket nasıl yapılır (görsel, numaralı adımlar) ya da hazır antrenmanın hareketleri ----------
// Liste ve görseller js/antrenmanKutuphane.js ile js/hareketOynat.js'ten; okunamazsa kutu çıkmaz, yazı ve düğme kalır.
let SP = null; const sporYukle = async () => (SP ||= await Promise.all([import('./antrenmanKutuphane.js'), import('./hareketOynat.js')]).then(([K, O]) => ({ K, yol: O.klipYolu })));
export function wSpor(w) {
  const k = el('div', 'mb-w mbk mbk-spor'); k.hidden = true; const im = (id) => { const i = el('img'); i.alt = ''; i.decoding = 'async'; i.onerror = () => i.remove(); i.src = SP.yol(`${id}-b`, 'webp'); return i; };
  const ciz = () => {
    if (w.hareket) { const h = SP.K.hareketBul(w.hareket); if (!h) return; const ust = el('div', 'mbk-spor-ust'); ust.append(im(h.id)); const bas = el('div', 'mbk-spor-bas'); bas.append(el('b', '', h.ad), el('small', '', h.kas)); const l = el('ol', 'mbk-spor-adim'); h.teknik.forEach((x) => l.append(el('li', '', x))); k.append(ust, bas, l); }
    else { const a = SP.K.ANTRENMANLAR.find((x) => x.id === w.antrenman); if (!a) return; const soz = el('p', 'mbk-soz'); soz.style.setProperty('--oge', 'var(--nane)'); soz.append(el('b', '', String(a.dk)), el('span', '', 'dakika'), el('small', '', `${a.ad}, ${a.tur} tur`)); const l = el('div', 'mbk-hareketler'); for (const [id, hedef] of a.hareket) { const h = SP.K.hareketBul(id); const r = el('div', 'mbk-hrk'); r.append(im(id), el('b', '', h.ad), el('span', 'mbk-deger', h.tur === 'sure' ? `${hedef} sn` : `${hedef} kez`)); l.append(r); } k.append(soz, l); belirt(l.children, 40); }
    k.hidden = false;
  };
  if (SP) ciz(); else sporYukle().then(ciz).catch(() => k.remove()); return k;
}
Object.assign(KUTULAR, { spor: wSpor, icecek: wIcecek, ogut: wOgut, yiyecek: wYiyecek, plan: wPlan, seri: wSeri, kiloHafta: wKilo, program: wProgram });
