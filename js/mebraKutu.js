// Mebran'ın etkileşimli cevap kutuları (22 Aralık, kullanıcı: "önceki kutucuk daha iyi … ona benzer daha iyi çıktılar öğretelim,
// verelim"): besin, besin listesi, hazır menü, menü listesi, hafta ve günün öğünleri. Hangi soruda hangi kutunun çıkacağını
// js/mebraKutuSec.js seçer; burada yalnız çizim vardır. Dil docs/tasarim/UFUK.md: tek büyük söz, kutunun kendisi veri olur,
// ipucu cümlesi ve üçlü gri kutucuk yok. Sayılar foods.js, menuler.js, store ve calc.js'ten; öğüne yazma iki dokunuştur
// (Öğüne ekle → öğün ve Kaydet) ve geri alınır.
import { store, anahtar, gun, gunOku, uid, gunEkle, saatEk, OGUNLER } from './store.js';
import { sayi, ondalik, azHareket } from './ui.js';
import { besinDeger, gunHedefi, gunToplam, plan, adimHedefi, suHedefi } from './calc.js';
import { kayitBul } from './foods.js';
import { MENULER, menuOlcekle } from './menuler.js';
import { tarifGorsel } from './mebraTarif.js';
import { el, say, pop, belirt, kaydirilabilir } from './mebraKart.js';
import * as M from './mebra.js';

export const yalin = (x) => String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
export const bul = (id) => (store.get().ozel || []).find((b) => b.id === id) || kayitBul(id);
export const g1 = (x) => ondalik(Math.round((x || 0) * 10) / 10);
export const OGUN_AD = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
export const YONELME = { kahvalti: 'Kahvaltıya', ogle: 'Öğleye', aksam: 'Akşama', ara: 'Ara öğüne' };
const saatOgunu = (h = new Date().getHours()) => (h >= 5 && h < 11 ? 'kahvalti' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 22 ? 'aksam' : 'ara');
export const dugme = (sinif, metin, f) => { const b = el('button', sinif, metin); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
export const durum = () => M.gunOzeti(store.get());

// ---------- Görseli ortala: dosyaların kenar boşluğu birbirini tutmaz (tabak tuvalin yarısını da kaplayabilir, tepside aşağı da
// kayabilir). Dolu alan (saydam olmayan) görselin kendisinden ölçülür; merkezi kabın merkezine gelir, yuvarlak kapta en uzak
// noktası daireye, köşelide uzun kenarı kaba oturur. Hiçbir yeri kesilmez. Test: tests/mebra-kutu-tarayici.test.mjs ----------
const OLCUM = new Map(); let tuval = null; const BOY = 160;
export function doluAlan(im) {
  const k = im.currentSrc || im.src; if (OLCUM.has(k)) return OLCUM.get(k); let s = null;
  try {
    tuval ||= Object.assign(document.createElement('canvas'), { width: BOY, height: BOY }).getContext('2d', { willReadFrequently: true }); const m = Math.max(im.naturalWidth, im.naturalHeight) || 1, w = (im.naturalWidth / m) * BOY, h = (im.naturalHeight / m) * BOY;
    tuval.imageSmoothingQuality = 'high'; tuval.clearRect(0, 0, BOY, BOY); tuval.drawImage(im, (BOY - w) / 2, (BOY - h) / 2, w, h); const d = tuval.getImageData(0, 0, BOY, BOY).data; const dolu = (x, y) => d[(y * BOY + x) * 4 + 3] > 100; let x0 = BOY, x1 = -1, y0 = BOY, y1 = -1;
    for (let y = 0; y < BOY; y++) for (let x = 0; x < BOY; x++) if (dolu(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 >= 0) { const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2; let r = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (dolu(x, y)) r = Math.max(r, Math.hypot(x + 0.5 - cx, y + 0.5 - cy)); s = { x: cx / BOY - 0.5, y: cy / BOY - 0.5, r: (r + 0.5) / BOY, en: (x1 - x0 + 1) / BOY, boy: (y1 - y0 + 1) / BOY }; }
  } catch { s = null; }
  if (s) OLCUM.set(k, s); return s; // okunamayan görsel saklanmaz: geçici bir çözme hatası görseli bütün oturum boyunca kaymış bırakmasın
}
export function ortala(im, { yuvarlak = false, pay = yuvarlak ? 0.98 : 0.9 } = {}) {
  const yap = () => {
    const a = im.naturalWidth && im.clientWidth && doluAlan(im); if (!a) return; const W = im.clientWidth, H = im.clientHeight || W, S = Math.min(W, H); // kap kare değilse görsel kısa kenara oturur
    const k = Math.min(2.4, yuvarlak ? (0.5 * pay) / a.r : Math.min((pay * W) / S / a.en, (pay * H) / S / a.boy));
    im.style.transformOrigin = '50% 50%'; im.style.transform = `scale(${k.toFixed(4)}) translate(${(-a.x * 100 * (S / W)).toFixed(2)}%, ${(-a.y * 100 * (S / H)).toFixed(2)}%)`;
  };
  im.addEventListener('load', yap); yap(); if (typeof ResizeObserver === 'function') new ResizeObserver(yap).observe(im); // ekrana girince ve kap boyu değişince (döndürme) yeniden
}
const DAIRE = /mini-d/;
// Besinin görseli: Öğünler ekranındakiyle aynı (türünün ortak görseli, yemek fotoğrafı ya da simge)
export function foto(b, sinif = '') {
  const k = el('span', `mbk-foto ${sinif}`); k.setAttribute('aria-hidden', 'true'); if (!b) return k;
  import('./yemekSec.js').then(async (Y) => { await Y.gorselYukle(); k.innerHTML = Y.besinKucuk(b, { nokta: false }); const im = k.querySelector('img'); if (im) ortala(im, { yuvarlak: DAIRE.test(sinif) }); }).catch(() => {});
  return k;
}
export function tarifFoto(k, b, sinif = '') {
  const u = k && tarifGorsel(k)?.kucuk; if (!u) return foto(b, sinif);
  const s = el('span', `mbk-foto ${sinif}`); s.setAttribute('aria-hidden', 'true'); const kf = el('span', 'kf'); const im = el('img'); im.alt = ''; im.decoding = 'async'; im.onerror = () => { const y = foto(b, sinif); s.replaceWith(y); }; im.src = u; ortala(im, { yuvarlak: DAIRE.test(sinif) }); kf.append(im); s.append(kf); return s;
}

// ---------- Öğüne ekleme: iki dokunuş, sonra geri al. kalemler(): o an yazılacak satırlar ----------
export function ekleAlani(kok, w, x, kalemler) {
  const alan = el('div', 'mbk-ekle'); let ogun = w.ogun || saatOgunu(); let yazilan = [];
  const kcal = () => kalemler().reduce((t, a) => t + a.k, 0);
  const kapali = () => {
    alan.replaceChildren(dugme('mb-w-ana mbk-ana', 'Öğüne ekle', acik)); kok.classList.remove('secim', 'yazildi');
  };
  const acik = () => {
    const sec = el('div', 'mbk-ogunler'); sec.setAttribute('role', 'group'); sec.setAttribute('aria-label', 'Öğün');
    const kaydet = dugme('mb-w-ana mbk-ana', '', yaz); const yazi = () => { kaydet.textContent = `${YONELME[ogun]} kaydet (${sayi(kcal())} kcal)`; };
    for (const [id, ad] of Object.entries(OGUN_AD)) { const b = dugme('', ad, () => { ogun = id; sec.querySelectorAll('button').forEach((d) => d.setAttribute('aria-pressed', String(d === b))); yazi(); }); b.setAttribute('aria-pressed', String(id === ogun)); sec.append(b); }
    yazi(); kok._ekleYenile = yazi; alan.replaceChildren(sec, kaydet); kok.classList.add('secim'); belirt([sec, kaydet], 40);
  };
  const bitti = () => {
    const d = el('p', 'mbk-tamam', `✓ ${OGUN_AD[ogun]} yazıldı`); alan.replaceChildren(d); kok.classList.remove('secim'); kok.classList.add('yazildi');
    if (yazilan.length) alan.append(dugme('mb-w-ikinci', 'Geri al', geri)); return d;
  };
  function yaz() {
    if (yazilan.length) return; const t = anahtar(); const l = kalemler().filter((a) => a.k >= 0 && a.fid); if (!l.length) return;
    store.guncelle((s) => { const g = gun(t); for (const a of l) { const id = uid(); yazilan.push(id); g.ogun[ogun].push({ id, ...a, ...saatEk(t) }); s.son = [a.fid, ...(s.son || []).filter((y) => y !== a.fid)].slice(0, 40); } });
    pop(bitti()); x.antik?.('zipla'); x.kaydet?.({ yazildi: true, ogun }); kok._gunYenile?.();
    x.cipler?.(['Kaç kalorim kaldı?', 'Bugün ne yedim?', 'Ne pişireyim?']);
  }
  function geri() {
    const t = anahtar(); store.guncelle(() => { for (const o of OGUNLER) { const l = gun(t).ogun[o.id]; if (l) gun(t).ogun[o.id] = l.filter((a) => !yazilan.includes(a.id)); } });
    yazilan = []; x.kaydet?.({ yazildi: false }); kapali(); kok._gunYenile?.();
  }
  if (w.yazildi) bitti(); else kapali();
  return alan;
}

// Su bardağı (açılıştaki su kutusu ve gün kartı): doluluk kaptaki --dolu ile (0..1)
let bardakNo = 0;
export function bardakSvg() { const no = `mbb${++bardakNo}`; return `<svg viewBox="0 0 50 74"><clipPath id="${no}"><path d="M4 4H46L41 64Q40.4 70 34.500 70H15.500Q9.600 70 9 64Z"/></clipPath><path class="cam" d="M4 4H46L41 64Q40.4 70 34.500 70H15.500Q9.600 70 9 64Z"/><g clip-path="url(#${no})"><g class="mb-ac-dalga"><path class="arka" d="M-14 6Q-5 -1 4 6T22 6T40 6T58 6V84H-14Z"/><path d="M-4 9Q5 3 14 9T32 9T50 9T68 9V84H-4Z"/></g></g><path class="isik" d="M12 14L14.800 52"/><path class="agiz" d="M3 4H47"/></svg>`; }

// ---------- Günün kabı: yenen dolu, bu besin çizgili ışıkla eklenmiş, kalanı boş ----------
export function gunKabi(kcal, yazildi) {
  const d0 = durum(); if (d0.kayit || d0.ogrenme || !(d0.hedef > 0)) return null;
  const k = el('div', 'mbk-gun'); const ic = el('div', 'mbk-kap'); ic.setAttribute('aria-hidden', 'true'); const y = el('i', 'mbk-yenen'), b = el('i', 'mbk-bu'); ic.append(y, b); const yazi = el('p'); k.append(ic, yazi);
  k._yenile = (kc = kcal(), eklendi = yazildi()) => {
    const d = durum(); const once = Math.max(0, eklendi ? d.t.k - kc : d.t.k); const top = Math.max(d.hedef, once + kc); const kalan = Math.round(d.hedef - once - kc);
    y.style.width = `${(once / top) * 100}%`; b.style.width = `${(kc / top) * 100}%`;
    yazi.replaceChildren(document.createTextNode(kalan >= 0 ? `${eklendi ? 'Bugün' : 'Eklersen bugün'} ` : `${eklendi ? 'Bugünün hedefini' : 'Eklersen bugünün hedefini'} `), el('b', '', `${sayi(Math.abs(kalan))} kcal`), document.createTextNode(kalan >= 0 ? ' kalır' : ' geçer'));
    if (eklendi && kalan >= 0) yazi.lastChild.textContent = ' kaldı'; if (eklendi && kalan < 0) yazi.lastChild.textContent = ' geçti';
  };
  k._yenile(); return k;
}

// ---------- 1. Besin ----------
const OGE = [['p', 'Protein', 'var(--protein)', 4], ['c', 'Karbonhidrat', 'var(--karb)', 4], ['f', 'Yağ', 'var(--yag)', 9], ['sk', 'Şeker', null], ['l', 'Lif', null], ['s', 'Tuz', null]];
export function wBesin(w, x) {
  const b = bul(w.id); if (!b) return null; const sivi = /ml/.test(b.por?.[0]?.[0] || '') || ['İçecekler', 'Kahve & Çay'].includes(b.kat); const br = sivi ? 'ml' : 'g';
  let g = Math.max(1, w.g || b.por?.[0]?.[1] || 100), ada = w.ada && w.ada !== 'k' ? w.ada : null;
  const k = el('div', 'mb-w mbk'); if (w.yazildi) k.classList.add('yazildi');
  const deger = () => ({ ...besinDeger(b, g), sk: b.sk == null ? null : (b.sk * g) / 100 });
  const kalem = () => { const p = (b.por || []).find(([, pg]) => pg === g); const d = besinDeger(b, g); return { fid: b.id, ad: b.ad, g: Math.round(g), por: p ? p[0] : 'gram', mik: p ? 1 : Math.round(g), ...d }; };
  const tuz = (na) => { const x = na * 0.0025; return x > 0 && x < 0.095 ? x.toFixed(2).replace('.', ',') : g1(x); }; const degerYaz = (id, d) => `${id === 's' ? tuz(d.s) : g1(d[id])} g`;
  // Üst: görsel, ad, kaynak
  const ust = el('div', 'mbk-ust'); const yaz = el('div', 'mbk-ad'); yaz.append(el('b', '', yalin(b.ad)));
  const alt = el('span', w.tahmini ? 'mbk-hap' : 'mbk-kaynak', w.tahmini ? 'Tahmini' : w.kaynak || ''); ust.append(foto(b, 'buyuk'), yaz);
  // Tek büyük söz: kalori ya da sorulan besin öğesi
  const soz = el('p', 'mbk-soz'); const buyuk = el('b'), birimE = el('span'), porE = el('small'); soz.append(buyuk, birimE, porE);
  const serit = el('div', 'mbk-serit'); serit.setAttribute('aria-hidden', 'true'); const par = OGE.slice(0, 3).map(([id, , renk]) => { const i = el('i'); i.style.background = renk; i.dataset.o = id; serit.append(i); return i; });
  const ogeler = el('div', 'mbk-ogeler'); ogeler.setAttribute('role', 'group'); ogeler.setAttribute('aria-label', 'Besin değerleri');
  const od = OGE.filter(([id]) => id !== 'sk' || b.sk != null).map(([id, ad, renk]) => { const d = dugme('mbk-oge', '', () => { ada = ada === id ? null : id; x.kaydet?.({ ada }); ciz(true); }); if (renk) { const n = el('i'); n.style.background = renk; d.append(n); } else d.classList.add('ikincil'); d.append(el('span', '', ad), el('b')); d.dataset.o = id; ogeler.append(d); return d; });
  // Porsiyon: kaydın kendi ölçüleri, 100 g ve elle
  const por = el('div', 'mbk-por'); const secim = el('div', 'mbk-porlar'); secim.setAttribute('role', 'group'); secim.setAttribute('aria-label', 'Porsiyon');
  const olculer = [...(b.por || []).slice(0, 2), ...((b.por || []).slice(0, 2).some(([, pg]) => pg === 100) ? [] : [[`100 ${br}`, 100]])];
  const pd = olculer.map(([ad, pg]) => { const d = dugme('', ad.replace(/\s*\(\d[^)]*\)$/, ''), () => ayarla(pg)); d.dataset.g = pg; secim.append(d); return d; });
  const el_ = el('div', 'mbk-elle'); const gir = el('input'); gir.type = 'text'; gir.inputMode = 'numeric'; gir.maxLength = 4; gir.setAttribute('aria-label', `Miktar, ${sivi ? 'mililitre' : 'gram'}`);
  const adim = () => (g < 50 ? 5 : g < 200 ? 10 : 25); const eksi = dugme('', '−', () => ayarla(Math.max(1, g - adim()))); eksi.setAttribute('aria-label', 'Azalt'); const arti = dugme('', '+', () => ayarla(g + adim())); arti.setAttribute('aria-label', 'Artır');
  gir.addEventListener('input', () => { const v = parseInt(gir.value.replace(/\D/g, ''), 10); if (v >= 1) ayarla(v, true); }); gir.addEventListener('blur', () => { gir.value = Math.round(g); }); gir.addEventListener('focus', () => gir.select()); gir.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); gir.blur(); } });
  const gk = el('label', 'mbk-gram'); gk.append(gir, el('span', '', br)); el_.append(eksi, gk, arti); por.append(secim, el_);
  const kap = gunKabi(() => besinDeger(b, g).k, () => k.classList.contains('yazildi'));
  let once = 0;
  function ayarla(v, yazarken) { if (k.classList.contains('yazildi')) return; g = Math.min(2000, Math.max(1, Math.round(v))); x.kaydet?.({ g }); ciz(false, yazarken); }
  function ciz(degisti, yazarken) {
    const d = deger(); const o = OGE.find(([id]) => id === ada); const v = !o ? d.k : ada === 's' ? d.s * 0.0025 : d[ada]; const bicim = (n) => (!o ? sayi(Math.round(n)) : ada === 's' ? tuz(n / 0.0025) : g1(n));
    if (degisti) buyuk.textContent = bicim(v); else say(buyuk, once, v, 320, bicim); once = v;
    birimE.textContent = o ? `g ${o[1].toLocaleLowerCase('tr')}` : 'kcal'; const p = olculer.find(([, pg]) => pg === g); porE.textContent = `${p ? p[0].replace(/\s*\(\d[^)]*\)$/, '') : `${sayi(g)} ${br}`}${o ? `, ${sayi(d.k)} kcal` : ''}`;
    soz.style.setProperty('--oge', o?.[2] || (o ? 'var(--metin-2)' : 'var(--mercan)')); k.dataset.ada = ada || '';
    const top = d.p * 4 + d.c * 4 + d.f * 9 || 1; OGE.slice(0, 3).forEach(([id, , , kat], i) => { par[i].style.flexGrow = Math.max(0.001, (d[id] * kat) / top); par[i].classList.toggle('soluk', !!o && o[2] != null && id !== ada); });
    od.forEach((e) => { e.lastChild.textContent = degerYaz(e.dataset.o, d); e.setAttribute('aria-pressed', String(e.dataset.o === ada)); });
    pd.forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.g === g))); if (!yazarken) gir.value = Math.round(g);
    kap?._yenile(); k._ekleYenile?.();
  }
  yaz.append(soz); if (alt.textContent) yaz.append(alt); k.append(ust, serit, ogeler, por); if (kap) k.append(kap);
  k._gunYenile = () => kap?._yenile(); k.append(ekleAlani(k, w, x, () => [kalem()])); ciz(true);
  // Daha hafif benzerleri: aynı tür, porsiyonu belirgin daha az kalorili
  const hf = (w.hafif || []).map(bul).filter(Boolean);
  if (hf.length) { const s = el('div', 'mbk-hafif'); s.append(el('span', 'mbk-alt', 'Daha hafif benzerleri')); const sr = el('div', 'mbk-kaydir'); kaydirilabilir(sr); for (const h of hf) { const p = h.por?.[0] || ['100 g', 100]; const d = dugme('mbk-mini', '', () => x.sor?.(`${h.ad} kaç kalori?`)); d.append(foto(h), el('span', '', h.ad), el('b', '', `${sayi((h.k * p[1]) / 100)} kcal`)); sr.append(d); } s.append(sr); k.append(s); }
  belirt([ust, serit, ogeler, por, ...(kap ? [kap] : [])], 35);
  return k;
}

// ---------- 2. Besin listesi: toplam, sıralama ya da "hangisini soruyorsun" ----------
export function wBesinler(w, x) {
  const l = (w.satirlar || []).map((s) => ({ ...s, b: bul(s.id) })).filter((s) => s.b); if (!l.length) return null; const k = el('div', 'mb-w mbk mbk-liste');
  if (w.toplam) { const soz = el('p', 'mbk-soz'); const b = el('b'); say(b, 0, w.toplam, 600, (n) => sayi(Math.round(n))); soz.append(b, el('span', '', w.birim || 'kcal'), el('small', '', 'toplam')); soz.style.setProperty('--oge', 'var(--mercan)'); k.append(soz); }
  else if (w.baslik) k.append(el('b', 'mbk-baslik', w.baslik));
  const en = Math.max(...l.map((s) => s.v || 0), 0.001); const ul = el('div', 'mbk-satirlar');
  for (const s of l) { const d = dugme('mbk-satir', '', () => x.sor?.(`${s.b.ad} kaç kalori?`)); const o = el('i', 'mbk-dolu'); o.style.width = `${Math.round(((s.v || 0) / en) * 100)}%`; if (w.renk) o.style.background = w.renk; const t = el('span', 'mbk-metin'); t.append(el('b', '', yalin(s.b.ad)), el('small', '', s.alt || '')); d.append(o, foto(s.b), t, el('span', 'mbk-deger', s.yazi)); ul.append(d); }
  k.append(ul);
  if (w.kalemler?.length) { const kc = () => w.kalemler.reduce((t, a) => t + a.k, 0); const kap = gunKabi(kc, () => k.classList.contains('yazildi')); if (w.yazildi) k.classList.add('yazildi'); if (kap) { kap._yenile(); k.append(kap); k._gunYenile = () => kap._yenile(); } k.append(ekleAlani(k, w, x, () => w.kalemler)); }
  belirt(ul.children, 45); return k;
}

// ---------- 3. Hazır menü: günün kabı öğünlere bölünmüş; öğüne dokununca yemekleri açılır ----------
const menuGun = (m) => { const s = store.get(); return menuOlcekle(m, gunHedefi(anahtar(), plan(s.profil)), s.profil); };
export function wMenu(w, x) {
  const m = MENULER.find((z) => z.id === w.id); if (!m) return null; const kayit = durum().kayit;
  const og = Object.entries(menuGun(m).ogunler).filter(([, v]) => v.liste.length).map(([id, v]) => ({ id, l: v.liste, k: v.liste.reduce((t, a) => t + a.k, 0) })).sort((a, b) => ['kahvalti', 'ogle', 'ara', 'aksam'].indexOf(a.id) - ['kahvalti', 'ogle', 'ara', 'aksam'].indexOf(b.id));
  const k = el('div', 'mb-w mbk mbk-menu'); k.append(el('b', 'mbk-baslik', m.ad)); const top = og.reduce((t, o) => t + o.k, 0);
  if (!kayit) { const soz = el('p', 'mbk-soz'); const b = el('b'); say(b, 0, top, 600, (n) => sayi(Math.round(n))); soz.append(b, el('span', '', 'kcal'), el('small', '', 'bütün gün')); soz.style.setProperty('--oge', 'var(--mercan)'); k.append(soz); }
  const ul = el('div', 'mbk-ogunler-liste');
  og.forEach((o, i) => {
    const d = el('details', 'mbk-ogun'); if (i === (w.acik ?? 0)) d.open = true; const s = el('summary'); s.style.setProperty('--pay', `${Math.round((o.k / Math.max(...og.map((z) => z.k))) * 100)}%`);
    const fs = el('span', 'mbk-fotolar'); o.l.slice(0, 3).forEach((a) => fs.append(tarifFoto(a.tarif || a.besin?.tarif ? `h:${a.tarif || a.besin.tarif}` : null, a.besin || bul(a.fid), 'mini-d'))); s.append(fs, el('b', '', OGUN_AD[o.id]), el('span', 'mbk-deger', kayit ? '' : `${sayi(o.k)} kcal`)); d.append(s);
    const ic = el('ul'); for (const a of o.l) { const li = el('li'); const p = String(a.porAd || '').replace(/^1 /, '').replace(/\s*\(.*\)/, ''); li.append(el('span', '', yalin(a.ad)), el('small', '', `${a.mik === 0.5 ? 'yarım' : ondalik(Math.round(a.mik * 100) / 100)} ${p}`)); ic.append(li); } d.append(ic); ul.append(d);
    d.addEventListener('toggle', () => { if (d.open) ul.querySelectorAll('details').forEach((z) => { if (z !== d) z.open = false; }); });
  });
  k.append(ul, dugme('mb-w-ana mbk-ana', 'Bugüne ekle', () => x.sor?.('Bu menüyü bugüne ekle'))); belirt(ul.children, 45); return k;
}
export function wMenuler(w, x) {
  const l = (w.idler || []).map((id) => MENULER.find((m) => m.id === id)).filter(Boolean); if (!l.length) return null; const k = el('div', 'mb-w-tarif'); const sr = el('div', 'mb-tarifler'); kaydirilabilir(sr);
  for (const m of l) { const o = menuGun(m).ogunler; const hepsi = Object.values(o).flatMap((v) => v.liste); const top = hepsi.reduce((t, a) => t + a.k, 0); const ana = [...(o.aksam?.liste || []), ...(o.ogle?.liste || []), ...hepsi].slice(0, 3);
    const d = dugme('mb-tarif mbk-menu-k', '', () => x.sor?.(`${m.ad} menüsünde ne var?`)); const f = el('span', 'mbk-uclu'); ana.forEach((a) => f.append(tarifFoto(a.tarif || a.besin?.tarif ? `h:${a.tarif || a.besin.tarif}` : null, a.besin || bul(a.fid), 'mini-d'))); const t = el('span', 'mb-tarif-g'); t.append(el('b', '', m.ad), el('span', 'mb-w-alt', yalin(m.aciklama || ''))); if (!durum().kayit) t.append(el('span', 'mbk-deger', `${sayi(top)} kcal`)); d.append(f, t); sr.append(d); }
  k.append(sr); return k;
}

// ---------- 4. Hafta: yedi sütun; hedefe varan gün dolu renk, dokununca o gün büyük yazılır ----------
const HAFTA = {
  k: { ad: 'Kalori', renk: 'var(--mercan)', birim: 'kcal', v: (t) => gunToplam(t).k, h: (t) => gunHedefi(t), tamam: (v, h) => v > 0 && v <= h * 1.05 },
  p: { ad: 'Protein', renk: 'var(--protein)', birim: 'g', v: (t) => gunToplam(t).p, h: () => plan(store.get().profil).protein || 0, tamam: (v, h) => v >= h * 0.95 },
  adim: { ad: 'Adım', renk: 'var(--nane)', birim: 'adım', v: (t) => gunOku(t)?.adim || 0, h: () => adimHedefi().hedef, tamam: (v, h) => v >= h },
  su: { ad: 'Su', renk: 'var(--su)', birim: 'L', v: (t) => (gunOku(t)?.su || 0) / 1000, h: (t) => suHedefi(store.get().profil, gunOku(t) || {}) / 1000, tamam: (v, h) => v >= h * 0.98 },
};
export const GUN_K = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
export function wHafta(w, x) {
  const bugun = anahtar(); const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)); const kayit = durum().kayit; let ne = w.ne || 'k', sec = w.gun ?? null; if (kayit && ne === 'k') ne = 'adim';
  const k = el('div', 'mb-w mbk mbk-hafta'); const soz = el('p', 'mbk-soz'); const b = el('b'), br = el('span'), alt = el('small'); soz.append(b, br, alt);
  const kol = el('div', 'mbk-kollar'); const kd = gunler.map((t, i) => { const d = dugme('mbk-kol', '', () => { sec = sec === i ? null : i; x.kaydet?.({ gun: sec }); ciz(); }); const kp = el('span', 'mbk-kol-kap'); kp.append(el('i')); d.append(kp, el('small', '', i === 6 ? 'Bugün' : GUN_K[new Date(`${t}T12:00:00`).getDay()])); kol.append(d); return d; });
  const tur = el('div', 'mbk-porlar'); tur.setAttribute('role', 'group'); tur.setAttribute('aria-label', 'Ne gösterilsin'); const td = Object.entries(HAFTA).filter(([id]) => !(kayit && id === 'k')).map(([id, h]) => { const d = dugme('', h.ad, () => { ne = id; x.kaydet?.({ ne }); ciz(); }); d.dataset.n = id; tur.append(d); return d; });
  let once = 0;
  function ciz() {
    const H = HAFTA[ne]; const v = gunler.map((t) => H.v(t)), h = gunler.map((t) => H.h(t)); const ust = Math.max(...v, ...h, 0.001); const dolu = v.filter((z) => z > 0); /* yazıdaki ortalamayla aynı: bugün de sayılır */ const ort = dolu.length ? dolu.reduce((a, c) => a + c, 0) / dolu.length : 0; const son = sec == null ? ort : v[sec]; const bicim = (n) => (ne === 'su' ? g1(n) : sayi(Math.round(n)));
    say(b, once, son, 380, bicim); once = son; br.textContent = H.birim; alt.textContent = sec == null ? `günlük ortalama${h[6] ? `, hedef ${bicim(h[6])}` : ''}` : `${sec === 6 ? 'bugün' : new Date(`${gunler[sec]}T12:00:00`).toLocaleDateString('tr', { weekday: 'long' }).toLocaleLowerCase('tr')}, hedef ${bicim(h[sec])}`;
    k.style.setProperty('--oge', H.renk); const uy = () => kd.forEach((d, i) => { d.querySelector('i').style.height = `${Math.max(v[i] > 0 ? 6 : 0, (v[i] / ust) * 100)}%`; }); if (azHareket()) uy(); else requestAnimationFrame(() => requestAnimationFrame(uy));
    kd.forEach((d, i) => { d.classList.toggle('tamam', v[i] > 0 && H.tamam(v[i], h[i])); d.classList.toggle('secili', sec === i); d.setAttribute('aria-pressed', String(sec === i)); d.setAttribute('aria-label', `${GUN_K[new Date(`${gunler[i]}T12:00:00`).getDay()]}: ${bicim(v[i])} ${H.birim}`); }); td.forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.n === ne)));
  }
  k.append(soz, kol, tur); ciz();
  const ek = (w.satirlar || []).filter(([ad]) => /^(Hedefin içinde|Su tamam|Tartı|Kayıtlı gün)$/.test(ad)); if (ek.length) { const dl = el('dl', 'mb-ozet-liste'); for (const [ad, v] of ek) { const r = el('div', 'mb-ozet-satir'); r.append(el('dt', '', ad), el('dd', '', v)); dl.append(r); } k.append(dl); }
  return k;
}

// ---------- 5. Günün öğünleri: ne yedim ----------
export function wGunOgun(w, x) {
  const t = w.t || anahtar(); const g = gunOku(t); if (!g) return null; const kayit = durum().kayit; const og = OGUNLER.map((o) => ({ id: o.id, l: g.ogun?.[o.id] || [] })).map((o) => ({ ...o, k: o.l.reduce((a, e) => a + (e.k || 0), 0) })); const top = gunToplam(t).k; if (!(top > 0)) return null;
  const k = el('div', 'mb-w mbk mbk-menu'); if (!kayit) { const soz = el('p', 'mbk-soz'); const b = el('b'); say(b, 0, top, 600, (n) => sayi(Math.round(n))); soz.append(b, el('span', '', 'kcal'), el('small', '', `${t === anahtar() ? 'bugün, ' : ''}${g1(gunToplam(t).p)} g protein`)); soz.style.setProperty('--oge', 'var(--mercan)'); k.append(soz); }
  const en = Math.max(...og.map((o) => o.k)); const ul = el('div', 'mbk-ogunler-liste');
  og.filter((o) => o.l.length).forEach((o, i) => { const d = el('details', 'mbk-ogun'); if (!i) d.open = true; const s = el('summary'); s.style.setProperty('--pay', `${Math.round((o.k / en) * 100)}%`); const fs = el('span', 'mbk-fotolar'); o.l.slice(0, 3).forEach((a) => fs.append(tarifFoto(a.tarif || a.besin?.tarif ? `h:${a.tarif || a.besin.tarif}` : null, a.besin || bul(a.fid), 'mini-d'))); s.append(fs, el('b', '', OGUN_AD[o.id]), el('span', 'mbk-deger', kayit ? '' : `${sayi(o.k)} kcal`)); const ic = el('ul'); for (const a of o.l) { const li = el('li'); li.append(el('span', '', yalin(a.ad)), el('small', '', kayit ? '' : `${sayi(a.k)} kcal`)); ic.append(li); } d.append(s, ic); ul.append(d); });
  k.append(ul); const bos = og.filter((o) => !o.l.length && o.id !== 'ara'); if (t === anahtar() && bos.length) { const s = el('div', 'mbk-porlar'); bos.forEach((o) => s.append(dugme('', `${YONELME[o.id]} ekle`, () => x.sor?.(`${{ kahvalti: 'Kahvaltıya', ogle: 'Öğleye', aksam: 'Akşama' }[o.id]} ne yesem?`)))); s.querySelectorAll('button').forEach((d, i) => { d.textContent = `${{ kahvalti: 'Kahvaltıya', ogle: 'Öğleye', aksam: 'Akşama' }[bos[i].id]} ne yesem?`; }); k.append(s); }
  belirt(ul.children, 45); return k;
}
/** Karşılaştırma kartının başlığı için: besinin görseli (js/mebraKart.js wKarsilastir). */
export const besinFoto = (id) => foto(bul(id), 'orta');
/** Uygulama bilgisinin kartı: ekrana giden yol, altında adım adım nasıl yapılır (js/mebraUygulama.js). */
export function wUyg(w) {
  const yol = w.yol || []; const adim = String(w.nasil || '').replace(/([.;])\s+(?=[A-ZÇĞİÖŞÜ“])/g, '$1\u0000').split('\u0000').map((x) => x.replace(/;$/, '.').trim()).filter(Boolean); if (!yol.length && !adim.length) return null;
  const k = el('div', 'mb-w mbk mbk-uyg'); k.append(el('b', 'mbk-baslik', w.ad));
  if (yol.length) { const o = el('ol', 'mbk-yol'); o.setAttribute('aria-label', 'Ekrana giden yol'); yol.forEach((x) => o.append(el('li', '', x))); k.append(o); }
  if (adim.length) { const o = el(adim.length > 1 ? 'ol' : 'p', 'mbk-adimlar'); if (adim.length > 1) adim.forEach((x) => o.append(el('li', '', x))); else o.textContent = adim[0]; k.append(o); }
  return k;
}
/** Başkası için bulunan beden (js/mebraHediye.js) */
export function wHediye(w) {
  const k = el('div', 'mb-w mbk mbk-hediye'); const u = el('div', 'mbk-soz'); u.append(el('b', '', w.beden), el('small', '', 'beden')); k.append(u);
  const dl = el('dl', 'mb-ozet-liste'); for (const [ad, v] of w.satirlar || []) { const r = el('div', 'mb-ozet-satir'); r.append(el('dt', '', ad), el('dd', '', v)); dl.append(r); } k.append(dl); return k;
}
export const KUTULAR = { uyg: wUyg, hediye: wHediye, besin: wBesin, besinler: wBesinler, menuKart: wMenu, menuler: wMenuler, hafta: wHafta, gunOgun: wGunOgun };
