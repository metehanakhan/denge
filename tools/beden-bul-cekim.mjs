#!/usr/bin/env node
// Mezurasız "Bedenimi bul" (docs/tasarim/BEDEN_BUL.md) onay görüntüleri: giriş (asistan, Bedenim kartı), 3 adımlı akış
// (kalıp, şekil, sonuç), kayıttan sonra asistan ve "Bu ürüne bak". Profiller yalnız tools/profiller.mjs'tekiler ("yeni"
// ve yapay "beden-yapay"); kadın şekil adımı aynı yapay profilin cinsiyeti değiştirilerek çekilir. Kimsenin ölçüsü değil.
//   node tools/beden-bul-cekim.mjs [ekran...] [--genislik 360|390|412] [--tema gece|gun] [--profil yeni|beden-yapay] [--kok <klasör>]
//   → docs/tasarim/onay/beden-bul/<ekran>-<genişlik>-<gece|gun>-<profil>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sGenislik, sTema, sProfil, sKok] = ['genislik', 'tema', 'profil', 'kok'].map(bayrak);
const secili = argv;
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden-bul');
await mkdir(CIKTI, { recursive: true });

const BUL = `s.beden = { ...(s.beden || {}), kalip: 'normal', bul: { karin: 'orta', gogus: 'bilmiyorum', tarih: '2026-12-07' } };`;
const KADIN = `s.profil.cinsiyet = 'k';`;
const bekleMs = (ms) => `await new Promise((r) => setTimeout(r, ${ms}));`;
const asistan = (tur = 'ust', marka = '') => `const m = await import('/js/bedenEkran.js'); m.bedenAsistaniAc({ tur: '${tur}', marka: '${marka}' }); ${bekleMs(500)}`;
// Akış: asistanın üstünde alt sayfa; n. adıma "Devam" ile gelinir
const akis = (adim, ek = '') => `const m = await import('/js/bedenEkran.js'); m.bedenAsistaniAc(); ${bekleMs(400)} await m.bedenimiBulAc(); ${bekleMs(500)}
  ${ek}
  for (let i = 1; i < ${adim}; i++) { document.querySelector('.sayfa-arka:last-of-type [data-bb-ileri]').click(); ${bekleMs(250)} }`;
const tikla = (sec) => `document.querySelector('.sayfa-arka:last-of-type ${sec}')?.click(); ${bekleMs(200)}`;
const kaydir = (sec, blok = 'start') => `document.querySelector('.sayfa-arka:last-of-type ${sec}')?.scrollIntoView({ block: '${blok}' });`;
const tepe = `document.querySelector('.sayfa-arka:last-of-type .sayfa-govde')?.scrollTo(0, 0);`;
const sona = `{ const g = document.querySelector('.sayfa-arka:last-of-type .sayfa-govde'); g?.scrollTo(0, g.scrollHeight); }`;
const yaz = (sec, v) => `{ const e = document.querySelector('${sec}'); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); }`;
const ubAc = `${asistan()} document.querySelector('[data-urune-bak]').click(); for (let i = 0; i < 40 && !document.querySelector('[data-ub-ince]'); i++) ${bekleMs(100)} document.querySelector('[data-ub-ince]').click(); for (let i = 0; i < 40 && !document.querySelector('[data-ub-a]'); i++) ${bekleMs(100)} ${bekleMs(300)}`;
const bedenim = `location.hash = '#/vucut'; ${bekleMs(700)} document.querySelector('[data-olcum-bolum="beden"]')?.click(); for (let i = 0; i < 30 && document.querySelector('[data-beden-ozet] .iskelet-satir'); i++) ${bekleMs(100)} ${bekleMs(300)}`;

export const EKRANLAR = [
  { id: 'asistan-giris', hazirla: asistan(), kaydir: tepe },
  { id: 'bedenim-karti', hazirla: bedenim, kaydir: `document.querySelector('[data-beden-ozet]')?.closest('.kart')?.scrollIntoView({ block: 'center' });` },
  { id: 'akis-1-kalip', hazirla: akis(1), kaydir: tepe },
  { id: 'akis-2-sekil', hazirla: akis(2, `document.querySelector('.sayfa-arka:last-of-type [data-bb-ileri]').click(); ${bekleMs(250)} ${tikla('[data-bb-sekil="karin"][data-deger="siskin"]')} document.querySelector('.sayfa-arka:last-of-type [data-bb-geri]').click(); ${bekleMs(200)}`), kaydir: tepe },
  { id: 'akis-2-sekil-kadin', ek: KADIN, hazirla: akis(2), kaydir: tepe },
  { id: 'akis-3-sonuc', hazirla: akis(3), kaydir: tepe },
  { id: 'akis-3-sonuc-alt', hazirla: akis(3), kaydir: sona },
  { id: 'asistan-tahmini', ek: BUL, hazirla: asistan(), kaydir: kaydir('.beden-k', 'start') },
  { id: 'asistan-tahmini-ust', ek: BUL, hazirla: asistan(), kaydir: tepe },
  { id: 'asistan-tahmini-tum', ek: BUL, hazirla: asistan('pantolon'), kaydir: kaydir('[data-tum-markalar]') },
  { id: 'urune-bak-tahmini', ek: BUL, hazirla: `${ubAc} ${yaz('[data-ub-a]', '58')} ${yaz('[data-ub-b]', '72')} ${bekleMs(250)}`, kaydir: kaydir('[data-ub-sonuc]', 'end') },
  // Standart (boy ve kilodan) ile mezurayla beden farkı (bedenEkran.olcuFarki); yalnız ölçüyle beden küçükse görünür
  { id: 'fark-sonuc', hazirla: akis(3), kaydir: tepe },
  { id: 'fark-asistan', hazirla: asistan(), kaydir: kaydir('.beden-k', 'start') },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'beden-yapay'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of ekranlar) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    if (e.ek) await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { ${e.ek} });`);
    await git(`/?c=${++n}#/vucut`); await bekle(900);
    await js(`document.querySelector('.hk-kapat')?.click(); return true;`); await bekle(200);
    try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${profil} ${tema} ${g}: hazırlık ${x.message}`); }
    await bekle(500);
    if (e.kaydir) { await js(e.kaydir); await bekle(400); }
    const tasma = await js(`const s = document.querySelector('.sayfa-arka:last-of-type .sayfa') || document.querySelector('#icerik') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.className.baseVal ?? x.className).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/beden-bul/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
