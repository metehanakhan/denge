#!/usr/bin/env node
// 118/tema onay görüntüleri (CLAUDE.md "Tasarım onayı"): Ayarlar (Daha), Bugün ve diğer sekmeler; ÖNCE ve SONRA,
// iki temada (gece = koyu, gün = açık), 412 ve 360 px. Profiller yalnız tools/profiller.mjs'teki yapay olanlar
// (demo: dolu, yeni: boş durumlar). Mebran'ın topu köşeye oturduktan sonra çekilir; ipucu balonu gizlenir.
//   node tools/tema118-cekim.mjs <once|sonra> [ekran...] [--tema gece|gun] [--genislik 412|360]
//   → docs/tasarim/onay/118-tema/<ekran>-<once|sonra>-<genişlik>-<gece|gun>.png
// "-tam" ekleri sayfanın tamamıdır (1x ölçek; sabit alt menü sonda kalır).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGenislik] = ['tema', 'genislik'].map(bayrak);
const [evre, ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/tema118-cekim.mjs <once|sonra> [ekran...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '118-tema');
await mkdir(CIKTI, { recursive: true });

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const tikla = (sec) => `document.querySelector(${JSON.stringify(sec)})?.click(); ${ms(600)}`;
// Ekran: rota, profil, tam (sayfanın tamamı da), hazirla (ek adım), yalniz (yalnız bu evrede)
export const EKRANLAR = [
  { id: 'daha', rota: 'daha', profil: 'demo', tam: true },
  { id: 'daha-asistan', rota: 'daha', profil: 'demo', yalniz: 'sonra', hazirla: `document.querySelector('[data-ds-grup="asistan"]')?.scrollIntoView({ block: 'start' }); scrollBy(0, -70); ${ms(300)}` },
  { id: 'daha-ara', rota: 'daha', profil: 'demo', yalniz: 'sonra', hazirla: `{ const g = document.querySelector('[data-ds-ara]'); if (g) { g.value = 'yedek'; g.dispatchEvent(new Event('input', { bubbles: true })); } } ${ms(300)}` },
  { id: 'daha-tercih', rota: 'daha', profil: 'demo', yalniz: 'sonra', hazirla: tikla('[data-e="tercih"]') },
  { id: 'daha-gorunum', rota: 'daha', profil: 'demo', hazirla: tikla('[data-e="gorunum"]') },
  { id: 'bugun', rota: 'bugun', profil: 'demo', tam: true },
  { id: 'bugun-bos', rota: 'bugun', profil: 'yeni' },
  { id: 'ogunler', rota: 'ogunler', profil: 'demo', tam: true, istekle: true },
  { id: 'ogunler-bos', rota: 'ogunler', profil: 'yeni', istekle: true },
  { id: 'vucut', rota: 'vucut', profil: 'demo', tam: true, istekle: true },
  { id: 'vucut-bos', rota: 'vucut', profil: 'yeni', istekle: true },
  { id: 'ilerleme', rota: 'ilerleme', profil: 'demo', tam: true, istekle: true },
  { id: 'ilerleme-bos', rota: 'ilerleme', profil: 'yeni', istekle: true },
];
const GENISLIK = (sGenislik ? [Number(sGenislik)] : [412]); // koordinatör (11 Aralık): varsayılan yalnız 412 px
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => (secili.length ? secili.includes(e.id) : !e.istekle) && (!e.yalniz || e.yalniz === evre));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
const SAKIN = `document.querySelector('.hk-kapat')?.click();
  { const T = await import('/js/mebraTop.js'); for (let i = 0; i < 80 && T.T.durum !== 'kose' && T.T.durum !== 'gizli'; i++) ${ms(100)} T.ipucuGizle?.(); }
  ${ms(500)} document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return true;`;
for (const tema of TEMA) for (const g of GENISLIK) {
  for (const e of ekranlar) {
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, e.profil, tema === 'gece' ? 'koyu' : 'acik');
    await js(`const { store, anahtar } = await import('/js/store.js'); const a = anahtar(); store.sessiz((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: false, ipucu: { gun: a, n: 99, son: Date.now() } }; }); return true;`);
    await git(`/?c=${++n}#/${e.rota}`); await bekle(1200);
    try { await js(SAKIN); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: sakin ${x.message}`); }
    if (e.hazirla) { try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: hazırlık ${x.message}`); } }
    await bekle(400);
    const tasma = await js(`const s = document.querySelector('.sayfa') || document.querySelector('#icerik');
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s.parentElement; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.getClientRects().length && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className)).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${e.id} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}.png`), await t.goruntu()); sayi++;
    if (e.tam) {
      const h = Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 7000);
      await boyut(g, h, 1, true); await bekle(500);
      await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-tam.png`), await t.goruntu()); sayi++;
    }
  }
  process.stdout.write(`  ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/118-tema/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length ? 1 : 0);
