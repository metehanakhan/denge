#!/usr/bin/env node
// Ölçüm modu taşma denetimi (Koordinatör İncelemesi 3, madde 1 ve 2; K7 kapısı).
//   node tools/olcum-tasma.mjs [bölge...] [--genislik 360|390|412] [--tema koyu|acik] [--ayrinti]
// Her bölge × öğren adımı (Bul, Sar, Oku ve "Sık yapılan hata") × genişlik (360×780, 390×844, 412×915) için:
//   - sayfa kaymaz: document.scrollingElement.scrollHeight <= innerHeight
//   - ölçüm sayfası ve kayan kapsayıcıları kendi içinde kaymaz: scrollHeight <= clientHeight
//   - ölçüm sayfası ekranın içinde biter (güvenli alan payları dahil)
//   - düğme ve başlık metinleri kesilmez (scrollWidth <= clientWidth)
//   - her görünür etiket ve nirengi noktası medya kutusunun içinde kalır
//   - medya en az 120 px kare (küçülür ama kaybolmaz)
// Sorun varsa listelenir ve çıkış kodu 1 olur. Duman testine bağlanabilsin diye denetle() dışa açıktır.
import { fileURLToPath } from 'node:url';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

export const GENISLIKLER = [[360, 780], [390, 844], [412, 915]];
export const ADIMLAR = ['bul', 'sar', 'oku', 'hata'];
const PAY = 0.75; // alt piksel yuvarlama payı

// Sayfada çalışır: açık ölçüm modunu ölçer, sorun listesi döndürür
export const OLCUM_KODU = `
  const sorun = [];
  const s = document.querySelector('.sayfa.olcum-modu');
  if (!s) return ['ölçüm modu açık değil'];
  const kok = s.querySelector('[data-om]');
  if (!kok.classList.contains('om-ogren')) sorun.push('öğren aşamasında değil: ' + kok.className);
  const d = document.scrollingElement;
  if (d.scrollHeight > innerHeight + ${PAY}) sorun.push('sayfa kayıyor: ' + d.scrollHeight + ' > ' + innerHeight);
  for (const [ad, el] of [['sayfa', s], ['gövde', s.querySelector('.sayfa-govde')], ['om', kok]]) {
    if (el && el.scrollHeight > el.clientHeight + ${PAY}) sorun.push(ad + ' kendi içinde kayıyor: ' + el.scrollHeight + ' > ' + el.clientHeight);
  }
  const sr = s.getBoundingClientRect();
  if (sr.bottom > innerHeight + ${PAY} || sr.top < -${PAY}) sorun.push('ölçüm sayfası ekran dışında: ' + Math.round(sr.top) + '–' + Math.round(sr.bottom));
  const govde = s.querySelector('.sayfa-govde');
  const gr = govde.getBoundingClientRect();
  for (const el of kok.querySelectorAll('.om-bas, .om-adimlar, .om-metin, .om-alt, .om-medya')) {
    const r = el.getBoundingClientRect();
    if (r.bottom > gr.bottom + ${PAY}) sorun.push(el.className.split(' ')[0] + ' gövdenin altına taşıyor: ' + Math.round(r.bottom) + ' > ' + Math.round(gr.bottom));
  }
  for (const el of kok.querySelectorAll('.om-adim, .om-alt .dugme, .om-cumle, [data-om-kucuk]')) {
    if (el.scrollWidth > el.clientWidth + 1) sorun.push('metin yatay kesik: "' + el.textContent.trim().slice(0, 30) + '"');
  }
  const m = kok.querySelector('.om-medya');
  const mr = m.getBoundingClientRect();
  if (mr.width < 120 || mr.height < 120) sorun.push('medya çok küçük: ' + Math.round(mr.width) + '×' + Math.round(mr.height));
  for (const el of m.querySelectorAll('.om-nokta > i, .om-nokta > span, .om-etiket, .om-not, .yakin-rozet')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const dis = [r.left < mr.left - ${PAY} && 'sol ' + Math.round(mr.left - r.left), r.right > mr.right + ${PAY} && 'sağ ' + Math.round(r.right - mr.right),
      r.top < mr.top - ${PAY} && 'üst ' + Math.round(mr.top - r.top), r.bottom > mr.bottom + ${PAY} && 'alt ' + Math.round(r.bottom - mr.bottom)].filter(Boolean);
    if (dis.length) sorun.push('etiket medyadan taşıyor (' + dis.join(', ') + ' px): "' + el.textContent.trim() + '"');
  }
  return sorun;
`;

// Ölçüm modunu bölgede açar, öğren aşamasına getirir
export const KAPAT_KODU = `
  window.__omKapat?.(true); window.__omKapat = null;
  document.querySelectorAll('.sayfa-arka').forEach((x) => x.remove());
  document.body.classList.remove('kilitli');
  return true;
`;
export const acKodu = (id) => `
  ${KAPAT_KODU.replace('return true;', '')}
  const { store } = await import('/js/store.js');
  store.guncelle((s) => { s.olcum = s.olcum.map((o) => { const k = { ...o }; delete k[${JSON.stringify(id)}]; return k; }); });
  const m = await import('/js/olcumModu.js');
  window.__omKapat = m.olcumAc(${JSON.stringify(id)}).kapat;
  return true;
`;
export const adimKodu = (adim) => adim === 'hata'
  ? `document.querySelector('[data-om-adim="2"]').click(); await new Promise((r) => setTimeout(r, 60)); document.querySelector('[data-om-hata]').click(); return true;`
  : `document.querySelector('[data-om-adim="${['bul', 'sar', 'oku'].indexOf(adim)}"]').click(); return true;`;

/**
 * Tarayıcı açıkken (tarayici.mjs) bütün bölge × adım × genişlik birleşimlerini denetler.
 * Dönen: { sorunlar: [{ bolge, adim, genislik, sorun }], sayi }
 */
export async function denetle(t, { bolgeler = null, genislikler = GENISLIKLER, temalar = ['koyu'], ayrinti = false } = {}) {
  const { js, git, boyut } = t;
  const sorunlar = [];
  let sayi = 0;
  for (const tema of temalar) {
    await boyut(412, 915, 1, true);
    await git('/?olcum-tasma#/daha'); await bekle(400);
    await profilYukle(js, 'yeni', tema);
    await git('/?olcum-tasma=2#/vucut'); await bekle(600);
    const tum = await js(`return (await import('/js/content.js')).BOLGELER.map((b) => b.id)`);
    const liste = bolgeler?.length ? tum.filter((b) => bolgeler.includes(b)) : tum;
    for (const [g, y] of genislikler) {
      await boyut(g, y, 1, true); await bekle(250);
      for (const b of liste) {
        await js(acKodu(b)); await bekle(450);
        for (const adim of ADIMLAR) {
          await js(adimKodu(adim)); await bekle(adim === 'bul' ? 650 : 450);
          const s = await js(OLCUM_KODU);
          sayi++;
          for (const x of s) sorunlar.push({ bolge: b, adim, genislik: `${g}×${y}`, tema, sorun: x });
          if (ayrinti) console.log(`  ${b} ${adim} ${g}×${y} ${tema}: ${s.length ? s.join('; ') : 'tamam'}`);
        }
      }
    }
  }
  await js(KAPAT_KODU);
  // Kapanınca belge kilidi kalkmalı (alttaki sayfa yeniden kayabilsin)
  if (await js(`return document.documentElement.classList.contains('olcum-acik')`)) sorunlar.push({ bolge: '-', adim: '-', genislik: '-', tema: '-', sorun: 'kapanınca belge kilidi kalkmadı' });
  return { sorunlar, sayi };
}

// Komut satırı
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  const ayrinti = argv.includes('--ayrinti'); if (ayrinti) argv.splice(argv.indexOf('--ayrinti'), 1);
  const sG = bayrak('genislik'), sT = bayrak('tema');
  const genislikler = GENISLIKLER.filter(([g]) => !sG || g === Number(sG));
  const temalar = sT ? [sT] : ['koyu', 'acik'];
  const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 });
  let kod = 0;
  try {
    const { sorunlar, sayi } = await denetle(t, { bolgeler: argv, genislikler, temalar, ayrinti });
    if (sorunlar.length) {
      kod = 1;
      console.log(`Ölçüm modu taşma: ${sorunlar.length} sorun (${sayi} durum)`);
      for (const s of sorunlar) console.log(`  ✗ ${s.bolge} ${s.adim} ${s.genislik} ${s.tema}: ${s.sorun}`);
    } else console.log(`Ölçüm modu taşma: sorun yok (${sayi} durum)`);
    if (t.hatalar.length) { kod = 1; console.log('Konsol hataları:\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ')); }
  } finally { await t.kapat(); }
  process.exit(kod);
}
