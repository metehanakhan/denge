#!/usr/bin/env node
// Bedenim yenilemesinin (24 Aralık 2026) onay görüntüleri: Ölçüm > Beden, Bedenimi bul'un bütün adımları, ürüne bak,
// Mağazadayım, marka ayrıntısı, giyim ölçüsü sayfaları ve artı menüsü. Kişiler yapaydır (kimsenin ölçüsü değil).
//   node tools/bedenim-cekim.mjs [ekran...] [--kisi erkek|kadin] [--genislik 360|390] [--tema gece|gun] [--yazi 130] [--kok <klasör>]
//   → docs/tasarim/onay/bedenim/<ekran>-<kişi>-<genişlik>-<gece|gun>[-y130].png
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKisi, sGenislik, sTema, sYazi, sKok] = ['kisi', 'genislik', 'tema', 'yazi', 'kok'].map(bayrak);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'bedenim');
await mkdir(CIKTI, { recursive: true });
const KISI = {
  erkek: `Object.assign(s.profil, { cinsiyet: 'e', boy: 180, kilo: 96, yas: 35, hedefKilo: 82 }); s.tarti = [{ t: s.tarti.at(-1)?.t || new Date().toISOString().slice(0, 10), kg: 96 }]; s.olcum = [];`,
  kadin: `Object.assign(s.profil, { cinsiyet: 'k', boy: 164, kilo: 68, yas: 32, hedefKilo: 60 }); s.tarti = [{ t: s.tarti.at(-1)?.t || new Date().toISOString().slice(0, 10), kg: 68 }]; s.olcum = [];`,
};
const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const E = `const m = await import('/js/bedenEkran.js');`;
const son = '.sayfa-arka:last-of-type';
const tik = (sec) => `document.querySelector(\`${son} ${sec}\`)?.click(); ${ms(250)}`;
const sekme = `location.hash = '#/vucut'; ${ms(700)} document.querySelector('[data-olcum-bolum="beden"]')?.click(); for (let i = 0; i < 40 && !document.querySelector('.bdn-sahne'); i++) ${ms(100)} ${ms(500)}`;
const bul = (adim, ek = '') => `${E} await m.bedenimiBulAc(); ${ms(400)} ${ek} for (let i = 0; i < 9 && document.querySelector('${son} [data-bb-adim]')?.dataset.bbAdim !== '${adim}'; i++) { ${tik('[data-bb-ileri]')} } ${ms(300)}`;
const giydi = (marka, beden) => `${tik(`[data-bb-marka="${marka}"]`)} ${tik(`[data-bb-beden="${beden}"]`)}`;
const EKRANLAR = [
  { id: 'sekme', ac: sekme },
  { id: 'sekme-alt', ac: `${sekme} window.scrollTo(0, 620);` },
  { id: 'sekme-son', ac: `${sekme} window.scrollTo(0, 9999);` },
  { id: 'sayfa-pantolon', ac: `${E} await m.bedenimAc({ tur: 'pantolon' });` },
  { id: 'sayfa-elbise', kisi: 'kadin', ac: `${E} await m.bedenimAc({ tur: 'elbise' });` },
  { id: 'bul-giyilen', ac: (k) => bul('giyilen-ust', giydi('Zara', k === 'kadin' ? 'L' : 'XL')) },
  { id: 'bul-kalip', ac: bul('kalip') },
  { id: 'bul-karin', ac: `${bul('karin')} ${tik('[data-deger="siskin"]')}` },
  { id: 'bul-sekil', ac: (k) => `${bul(k === 'kadin' ? 'kalca' : 'gogus')} ${tik('[data-deger="genis"]')}` },
  { id: 'bul-sonuc', ac: (k) => bul('sonuc', giydi('Zara', k === 'kadin' ? 'L' : 'XL')) },
  { id: 'urun', ac: `${E} await m.urunBakAc('ust', 'Zara');` },
  { id: 'urun-ince', ac: `${E} await m.urunBakAc('pantolon', 'Koton'); ${ms(300)} document.querySelector('[data-ub-ince]').open = true; ${ms(200)} document.querySelector('[data-ub-ince]').scrollIntoView({ block: 'start' });` },
  { id: 'magaza', ac: `${E} m.magazaAc();` },
  { id: 'marka', ac: `${E} m.bedenAsistaniAc({ tur: 'ust', marka: 'Zara' });` },
  { id: 'pantolon-beli', ac: `const v = await import('/js/views/vucut.js'); v.bolgeAc('pantolonBel');` },
  { id: 'ic-bacak', ac: `const v = await import('/js/views/vucut.js'); v.bolgeAc('icBacak');` },
  { id: 'arti', ac: `const h = await import('/js/hizliEkle.js'); h.hizliEkleAc(); ${ms(900)}` },
].filter((e) => !argv.length || argv.includes(e.id));
const YUKSEKLIK = { 360: 780, 390: 844 };

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2, kok: sKok ? resolve(sKok) : null });
let n = 0, sayi = 0;
const denetim = [];
for (const g of [390, 360].filter((x) => !sGenislik || x === +sGenislik)) for (const tema of ['gece', 'gun'].filter((x) => !sTema || x === sTema)) for (const k of Object.keys(KISI).filter((x) => !sKisi || x === sKisi)) {
  await t.boyut(g, YUKSEKLIK[g], 2, true);
  await t.git(`/?hazirla=${++n}#/daha`); await bekle(300);
  await profilYukle(t.js, 'yeni', tema === 'gece' ? 'koyu' : 'acik');
  await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { ${KISI[k]} });`);
  for (const e of EKRANLAR.filter((x) => !x.kisi || x.kisi === k)) {
    await t.git(`/?c=${++n}#/vucut`); await bekle(800);
    if (sYazi) await t.js(`document.documentElement.style.fontSize = '${sYazi}%';`);
    await t.js(`document.querySelector('.hk-kapat')?.click(); return true;`);
    const ad = `${e.id}-${k}-${g}-${tema}${sYazi ? `-y${sYazi}` : ''}`;
    try { await t.js(typeof e.ac === 'function' ? e.ac(k) : e.ac); } catch (x) { denetim.push(`${ad}: ${x.message}`); }
    await bekle(700);
    const tasma = await t.js(`const s = document.querySelector('${son} .sayfa') || document.querySelector('#icerik') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x));
      const kesik = [...s.querySelectorAll('b, span, p, small, button')].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth + 2 && getComputedStyle(x).overflowX !== 'visible' && x.clientWidth && !x.querySelector('img'));
      const kirik = [...s.querySelectorAll('img')].filter((x) => x.complete && !x.naturalWidth).map((x) => x.getAttribute('src'));
      return [l.length ? l.length + ' taşan: ' + l.map((x) => x.className.baseVal ?? x.className).slice(0, 3).join(' | ') : '', kesik.length ? 'kesik: ' + kesik.map((x) => x.className + ':' + x.textContent.slice(0, 20)).slice(0, 3).join(' | ') : '', kirik.length ? 'eksik görsel: ' + [...new Set(kirik)].slice(0, 4).join(' ') : ''].filter(Boolean).join('; ')`);
    if (tasma) denetim.push(`${ad}: ${tasma}`);
    await writeFile(join(CIKTI, `${ad}.png`), await t.goruntu()); sayi++;
  }
}
console.log(`${sayi} görüntü → docs/tasarim/onay/bedenim/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await writeFile(join(CIKTI, `denetim${sYazi || ''}.txt`), `${denetim.join('\n')}\n${[...new Set(t.hatalar)].join('\n')}\n`);
await t.kapat();
