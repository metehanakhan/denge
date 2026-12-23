#!/usr/bin/env node
// Hikâye kartı denetimi (Denetim 8, A1 ve A2; duman testine bağlı).
//   node tools/hikaye-tasma.mjs                 → yeni ve demo profili, 360×640 / 390×844 / 412×915, koyu ve açık tema
//   node tools/hikaye-tasma.mjs --hizli         → yalnız yeni profil (duman testi için)
//   node tools/hikaye-tasma.mjs --buyuk         → yazı %130
//   node tools/hikaye-tasma.mjs --konu kalori --konu sozluk-bki --ayrinti --a1
// Bütün (?) konularını ve kartlarını açar ("Animasyonları azalt" açık, son hâl) ve şunları denetler:
//   (a) her <text> kutusu SVG viewBox'ının ve kendi şeklinin (yazının altındaki rect, circle, path) içinde;
//       üstüne başka şekil binmez, bir çizgiyle (stroke) kesişmez
//   (b) iki <text> kesişmez
//   (c) yazı ile zemini arasındaki kontrast ≥ 4,5 (18 px ve üstü yazıda ≥ 3). Zemin sahne resmidir: yazı kendi plakasında
//       durmalı; plaka yarı saydamsa arkası bembeyaz ve simsiyah sayılıp kötü olanı ölçülür
//   (g) yazı üst şeride (ilerleme çizgileri, konu adı, kapat) binmez, resmin kırpılan üst payında kalmaz
//   (d) A1: bir konunun bütün kartlarında görselin (svg, resim, video) ve başlığın (h2) pencere içindeki konumu aynı
//       (fark 0 px); resimler önbelleksiz yüklenir, ilk kart yüklenmeden önce ve sonra ölçülür (resim zıplaması)
//   (e) kartın metni ve düğmesi pencerenin içinde biter
//   (f) görünmez yazı (saydamlık ≈ 0) ve 11 px'ten küçük yazı yok
// Kayıtlı konulara ek olarak başka modüllerin hikayeAc ile açtıkları da taranır (EK_KONULAR: beden asistanı).
// Yazı kutusu: satır satır (karakter konumlarından), dikeyde mürekkep payı (taban çizgisinin 0,74 em üstü, 0,2 em altı).
// Sorun varsa listelenir, çıkış kodu 1. --a1 konum tablosunu da yazar.
import { fileURLToPath } from 'node:url';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

export const BOYUTLAR = [[360, 640], [390, 844], [412, 915]];
const PAY = 0.75;
// Koordinatör T1: yazı tipi farkına karşı viewBox kenarına 4 px iç pay (yazı kenara bu kadar yaklaşamaz)
const KENAR = 4;

// Sayfada çalışır: açık hikâyenin görünen kartını ölçer
export const OLC_KODU = `
  const PAY = ${PAY};
  const KENAR = ${KENAR};
  const sorun = [];
  const pen = document.querySelector('.hikaye .hk-pencere');
  if (!pen) return { sorun: ['hikâye açık değil'] };
  const kart = pen.querySelector('.hk-kart:not(.once):not(.sonra)');
  const pr = pen.getBoundingClientRect();
  const svg = kart.querySelector('.hk-gorsel svg.hk-svg');
  const medyaEl = kart.querySelector('.hk-gorsel > *');
  const h2 = kart.querySelector('.hk-metin h2');
  const mr0 = medyaEl ? medyaEl.getBoundingClientRect() : null;
  const sonuc = { svgTop: mr0 ? +(mr0.top - pr.top).toFixed(2) : null, medyaH: mr0 ? +mr0.height.toFixed(2) : null, h2Top: +(h2.getBoundingClientRect().top - pr.top).toFixed(2), sorun };
  // (e) metin ve düğme pencerenin içinde
  const altSinir = pr.bottom - 4;
  for (const el of kart.querySelectorAll('.hk-metin > *')) {
    const r = el.getBoundingClientRect();
    if (r.height && r.bottom > altSinir + PAY) sorun.push('metin pencereden taşıyor: ' + el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : '') + ' ' + Math.round(r.bottom - altSinir) + ' px');
  }
  const gr = kart.querySelector('.hk-gorsel').getBoundingClientRect();
  const mr = kart.querySelector('.hk-metin').getBoundingClientRect();
  if (gr.bottom > mr.top + PAY) sorun.push('görsel metnin üstüne biniyor: ' + Math.round(gr.bottom - mr.top) + ' px');
  if (!svg) return sonuc;

  // ---------- Renk ve kontrast
  const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const ust = (a, b) => { const al = a[3]; return [a[0] * al + b[0] * (1 - al), a[1] * al + b[1] * (1 - al), a[2] * al + b[2] * (1 - al), 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const opak = (el) => { let o = 1; for (let e = el; e && e !== svg.parentElement; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const gorunur = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && opak(el) > 0.05; };
  const dolgu = (el) => { const s = getComputedStyle(el); const c = rgb(s.fill); if (!c || s.fill === 'none') return null; c[3] *= +s.fillOpacity * opak(el); return c[3] > 0.05 ? c : null; };
  const cizgi = (el) => { const s = getComputedStyle(el); const c = rgb(s.stroke); return !!c && s.stroke !== 'none' && parseFloat(s.strokeWidth) > 0 && +s.strokeOpacity * opak(el) > 0.05; };

  // ---------- Geometri (ekran koordinatı)
  const ctm = svg.getScreenCTM(), vb = svg.viewBox.baseVal, olcek = ctm.a;
  const vbA = new DOMPoint(vb.x, vb.y).matrixTransform(ctm), vbB = new DOMPoint(vb.x + vb.width, vb.y + vb.height).matrixTransform(ctm);
  const sekiller = [...svg.querySelectorAll('rect, circle, ellipse, path, polygon, polyline, line')].filter((e) => !e.closest('defs') && gorunur(e));
  const yerel = (el, p) => new DOMPoint(p.x, p.y).matrixTransform(el.getScreenCTM().inverse());
  const icinde = (el, p) => el.isPointInFill(yerel(el, p));
  const cizgide = (el, p) => el.isPointInStroke(yerel(el, p));
  const once = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  const kutular = [];
  const ustParca = [...pen.querySelectorAll('.hk-serit, .hk-ust > *, .hk-kapat')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  for (const t of svg.querySelectorAll('text')) {
    const yazi = t.textContent.trim();
    if (!yazi || getComputedStyle(t).display === 'none') continue;
    if (!gorunur(t)) { sorun.push('görünmez yazı: "' + yazi.slice(0, 24) + '"'); continue; }
    const fs = parseFloat(getComputedStyle(t).fontSize);
    const tm = t.getScreenCTM();
    const ek = (x, yy) => new DOMPoint(x, yy).matrixTransform(tm);
    // Satırlar: her karakterin taban noktası ve genişliği (x ya da dy'li tspan alt satıra geçer); satır başına mürekkep kutusu
    const boylar = [];
    const yuru = (el) => { for (const c of el.childNodes) { if (c.nodeType === 3) { const f = parseFloat(getComputedStyle(el).fontSize); for (const _ of c.textContent) boylar.push(f); } else if (c.nodeType === 1) yuru(c); } };
    yuru(t);
    const n = t.getNumberOfChars();
    const satir = new Map();
    for (let i = 0; i < n; i++) {
      const sp = t.getStartPositionOfChar(i), ex = t.getExtentOfChar(i);
      if (!ex.width) continue;
      const k = Math.round(sp.y);
      const o = satir.get(k) || { x0: Infinity, x1: -Infinity, y: sp.y, fs: 0 };
      o.x0 = Math.min(o.x0, ex.x); o.x1 = Math.max(o.x1, ex.x + ex.width); o.fs = Math.max(o.fs, boylar.length === n ? boylar[i] : fs);
      satir.set(k, o);
    }
    const noktalar = [], satirKutu = [];
    for (const o of satir.values()) {
      const x0 = o.x0 + 0.5, x1 = o.x1 - 0.5, y0 = o.y - o.fs * 0.74, y1 = o.y + o.fs * 0.2;
      if (x1 <= x0) continue;
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 2; j++) noktalar.push(ek(x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * j / 2));
      const a = ek(x0, y0), b = ek(x1, y1);
      satirKutu.push({ l: Math.min(a.x, b.x), r: Math.max(a.x, b.x), t: Math.min(a.y, b.y), b: Math.max(a.y, b.y), orta: ek((x0 + x1) / 2, (y0 + y1) / 2) });
    }
    if (!satirKutu.length) continue;
    const ad = '"' + yazi.slice(0, 24) + '"';
    const kimlik = kutular.length;
    for (const kutu of satirKutu) {
      kutular.push({ ad, kutu, kimlik });
      if (kutu.l < vbA.x + KENAR || kutu.r > vbB.x - KENAR || kutu.t < vbA.y + KENAR || kutu.b > vbB.y - KENAR) sorun.push('viewBox dışında (4 px pay): ' + ad);
      if (kutu.t < gr.top + KENAR) sorun.push('resmin kırpılan üstünde: ' + ad);
      if (ustParca.some((u) => Math.min(u.right, kutu.r) - Math.max(u.left, kutu.l) > 0 && Math.min(u.bottom, kutu.b) - Math.max(u.top, kutu.t) > 0)) sorun.push('üst şeride biniyor: ' + ad);
    }
    const orta = satirKutu[0].orta;
    // Kendi şekli: yazıdan önce çizilen, yazının (ilk satırının) ortasını içeren en üstteki dolu şekil
    const oncekiler = sekiller.filter((e) => once(e, t));
    const zemin = oncekiler.filter((e) => dolgu(e) && icinde(e, orta)).at(-1) || null;
    if (zemin && noktalar.some((p) => !icinde(zemin, p))) sorun.push('kendi şeklinden taşıyor: ' + ad);
    // Üstüne binen dolu şekil (zeminden sonra çizilen ya da yazının üstündeki)
    const binen = sekiller.find((e) => e !== zemin && dolgu(e) && (!once(e, t) || !zemin || once(zemin, e)) && noktalar.some((p) => icinde(e, p)));
    if (binen) sorun.push('başka şekle biniyor: ' + ad + ' / ' + binen.tagName + '.' + (binen.getAttribute('class') || '').split(' ')[0]);
    const kesen = sekiller.find((e) => cizgi(e) && noktalar.some((p) => cizgide(e, p)));
    if (kesen) sorun.push('çizgiyle kesişiyor: ' + ad + ' / ' + kesen.tagName + '.' + (kesen.getAttribute('class') || '').split(' ')[0]);
    // (c) kontrast: yazı ve her tspan, zeminin üstünde
    const altlar = oncekiler.filter((e) => dolgu(e) && icinde(e, orta));
    if (!altlar.length) sorun.push('plakasız yazı, doğrudan resmin üstünde: ' + ad);
    const zeminler = [[255, 255, 255, 1], [0, 0, 0, 1]].map((z0) => altlar.reduce((z, e) => ust(dolgu(e), z), z0));
    const px = fs * olcek;
    const esik = px >= 18 ? 3 : 4.5;
    for (const el of [t, ...t.querySelectorAll('tspan')]) {
      const epx = parseFloat(getComputedStyle(el).fontSize) * olcek;
      if (epx < 11 - 0.05) { sorun.push('yazı çok küçük ' + epx.toFixed(1) + ' px: "' + el.textContent.trim().slice(0, 24) + '"'); break; }
    }
    for (const el of [t, ...t.querySelectorAll('tspan')]) {
      const c = dolgu(el);
      if (!c) continue;
      const k = Math.min(...zeminler.map((z) => kontrast(ust(c, z), z)));
      const esikEl = el === t ? esik : (parseFloat(getComputedStyle(el).fontSize) * olcek >= 18 ? 3 : 4.5);
      if (k < esikEl) sorun.push('kontrast ' + k.toFixed(2) + ' < ' + esikEl + ': ' + (el === t ? ad : '"' + el.textContent.trim() + '"'));
    }
  }
  // (b) iki yazı kesişmez
  for (let i = 0; i < kutular.length; i++) for (let j = i + 1; j < kutular.length; j++) {
    if (kutular[i].kimlik === kutular[j].kimlik) continue;
    const a = kutular[i].kutu, b = kutular[j].kutu;
    const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (w > PAY && h > PAY) sorun.push('yazılar çakışıyor: ' + kutular[i].ad + ' / ' + kutular[j].ad);
  }
  return sonuc;
`;

// Kayıtlı olmayan, başka modüllerin hikayeAc ile açtığı hikâyeler: [ad, açan kod (window.__hk'yi kurar)]
export const EK_KONULAR = [
  ['beden-kaynak', `const E = await import('/js/bedenEkran.js'); const C = await import('/js/hikayeCizim.js');
    const t = E.tumTablolar().find((x) => x.marka === 'H&M') || E.tumTablolar()[0];
    window.__hk = (await import('/js/hikaye.js')).hikayeAc({ konu: t.marka + ' tablosu', kartlar: E.kaynakKartlari(t, E.oner(t), 3, () => {}, C) });`],
  ...['omuzGenisligi', 'kolBoyu', 'disBacak'].map((g) => [`beden-giysi-${g}`, `const E = await import('/js/bedenEkran.js'); E.giysiOlcuAc('${g}');
    await new Promise((r) => setTimeout(r, 120));
    // Önceki konunun kapanan sayfası DOM'da kalabilir: son açılan sayfanın düğmesi
    [...document.querySelectorAll('[data-giysi-nasil]')].at(-1).click();
    const H = await import('/js/hikaye.js'); for (let i = 0; i < 40 && !H.acikHikaye(); i++) await new Promise((r) => setTimeout(r, 50));
    window.__hk = H.acikHikaye();`]),
];
const KAPAT = `window.__hk?.kapat(); window.__hk = null; (await import('/js/ui.js')).tumSayfalariKapat?.(); return true;`;

const medya = (koyu) => [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: koyu ? 'dark' : 'light' }];

/**
 * Tarayıcı açıkken bütün konu × kart × boyut × tema birleşimlerini denetler.
 * Dönen: { sorunlar: [{ profil, tema, boyut, konu, kart, sorun }], a1: [{ profil, tema, boyut, konu, svg, h2 }], sayi }
 */
export async function denetle(t, { profiller = ['yeni', 'demo'], boyutlar = BOYUTLAR, temalar = ['koyu', 'acik'], konular = null, ayrinti = false, buyuk = false } = {}) {
  const { js, git, boyut, cdp } = t;
  await cdp('Network.enable').catch(() => {});
  await cdp('Network.setCacheDisabled', { cacheDisabled: true }).catch(() => {});
  const sorunlar = [], a1 = [];
  let sayi = 0;
  for (const profil of profiller) {
    for (const tema of temalar) {
      await cdp('Emulation.setEmulatedMedia', { features: medya(tema === 'koyu') });
      await boyut(412, 915, 1, true);
      await git('/?hikaye-tasma#/daha'); await bekle(300);
      await profilYukle(js, profil, tema);
      await git('/?hikaye-tasma=2#/bugun'); await bekle(500);
      if (buyuk) await js(`document.documentElement.style.fontSize = '130%'; return true;`); // yazı %130
      const kayitli = await js(`return Object.keys((await import('/js/hikayeler.js')).konular())`);
      const tum = [...kayitli.map((id) => [id, `window.__hk = await (await import('/js/hikaye.js')).hikayeAcId(${JSON.stringify(id)});`]), ...EK_KONULAR];
      const liste = konular?.length ? tum.filter(([id]) => konular.includes(id)) : tum;
      for (const [g, y] of boyutlar) {
        await boyut(g, y, 1, true); await bekle(200);
        for (const [id, acKod] of liste) {
          await js(`${acKod} return true;`);
          await bekle(60);
          const n = await js(`return document.querySelectorAll('.hikaye .hk-kart').length`);
          // Resim zıplaması: ilk kart, resimler yüklenmeden (önbelleksiz) ve yüklendikten sonra
          const ilk = await js(OLC_KODU);
          await js(`await Promise.all([...document.querySelectorAll('.hikaye img')].map((i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]))); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return true;`);
          const konum = [];
          for (let i = 0; i < n; i++) {
            await js(`window.__hk.goster(${i}); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return true;`);
            const r = await js(OLC_KODU);
            sayi++;
            konum.push(r);
            if (i === 0 && ilk.svgTop != null && (Math.abs(ilk.svgTop - r.svgTop) > 0.5 || Math.abs(ilk.medyaH - r.medyaH) > 0.5 || Math.abs(ilk.h2Top - r.h2Top) > 0.5)) {
              sorunlar.push({ profil, tema, boyut: `${g}×${y}`, konu: id, kart: 1, sorun: `A1: resim yüklenince kayıyor (görsel ${ilk.svgTop}→${r.svgTop}, yükseklik ${ilk.medyaH}→${r.medyaH}, başlık ${ilk.h2Top}→${r.h2Top})` });
            }
            for (const s of r.sorun) sorunlar.push({ profil, tema, boyut: `${g}×${y}`, konu: id, kart: i + 1, sorun: s });
            if (ayrinti) console.log(`  ${profil} ${tema} ${g}×${y} ${id} #${i + 1}: svg ${r.svgTop ?? '-'} h2 ${r.h2Top}${r.sorun.length ? ' · ' + r.sorun.join('; ') : ''}`);
          }
          // (d) A1: konum farkı
          const svgler = konum.map((k) => k.svgTop).filter((v) => v != null), h2ler = konum.map((k) => k.h2Top);
          const fark = (l) => (l.length ? Math.max(...l) - Math.min(...l) : 0);
          const fs = fark(svgler), fh = fark(h2ler);
          a1.push({ profil, tema, boyut: `${g}×${y}`, konu: id, svg: +fs.toFixed(2), h2: +fh.toFixed(2) });
          if (fs > 0.5) sorunlar.push({ profil, tema, boyut: `${g}×${y}`, konu: id, kart: '-', sorun: `A1: görsel konumu kartlar arasında ${fs.toFixed(1)} px oynuyor` });
          if (fh > 0.5) sorunlar.push({ profil, tema, boyut: `${g}×${y}`, konu: id, kart: '-', sorun: `A1: başlık konumu kartlar arasında ${fh.toFixed(1)} px oynuyor` });
          await js(KAPAT);
          await bekle(80);
        }
      }
    }
  }
  return { sorunlar, a1, sayi };
}

// Komut satırı
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const coklu = (ad) => { const l = []; let i; while ((i = argv.indexOf('--' + ad)) >= 0) { l.push(argv[i + 1]); argv.splice(i, 2); } return l; };
  const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return false; argv.splice(i, 1); return true; };
  const hizli = bayrak('hizli'), ayrinti = bayrak('ayrinti'), a1Tablo = bayrak('a1'), buyuk = bayrak('buyuk');
  const konular = coklu('konu'), sP = coklu('profil'), sT = coklu('tema'), sG = coklu('genislik').map(Number);
  const profiller = sP.length ? sP : hizli ? ['yeni'] : ['yeni', 'demo'];
  const temalar = sT.length ? sT : ['koyu', 'acik'];
  const boyutlar = BOYUTLAR.filter(([g]) => !sG.length || sG.includes(g));
  const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 });
  let kod = 0;
  try {
    const { sorunlar, a1, sayi } = await denetle(t, { profiller, boyutlar, temalar, konular, ayrinti, buyuk });
    if (a1Tablo) {
      const enCok = {};
      for (const x of a1) { const k = `${x.boyut}`; enCok[k] ??= { svg: 0, h2: 0, svgKonu: '', h2Konu: '' }; if (x.svg > enCok[k].svg) Object.assign(enCok[k], { svg: x.svg, svgKonu: x.konu }); if (x.h2 > enCok[k].h2) Object.assign(enCok[k], { h2: x.h2, h2Konu: x.konu }); }
      console.log('A1 en büyük konum farkı (bütün konular, profiller, temalar):');
      for (const [b, v] of Object.entries(enCok)) console.log(`  ${b}: svg ${v.svg} px${v.svgKonu ? ' (' + v.svgKonu + ')' : ''}, h2 ${v.h2} px${v.h2Konu ? ' (' + v.h2Konu + ')' : ''}`);
    }
    if (sorunlar.length) {
      kod = 1;
      console.log(`Hikâye denetimi: ${sorunlar.length} sorun (${sayi} kart)`);
      for (const s of sorunlar) console.log(`  ✗ ${s.profil} ${s.tema} ${s.boyut} ${s.konu} #${s.kart}: ${s.sorun}`);
    } else console.log(`Hikâye denetimi: sorun yok (${sayi} kart)`);
    if (t.hatalar.length) { kod = 1; console.log('Konsol hataları:\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ')); }
  } finally { await t.kapat(); }
  process.exit(kod);
}
