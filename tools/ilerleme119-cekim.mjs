#!/usr/bin/env node
// 119/ilerleme onay görüntüleri (CLAUDE.md "Tasarım onayı"): İlerleme'nin dört alt sekmesi (Özet, Kilo, Beslenme, Vücut),
// yapay profillerle (tools/profiller.mjs), iki temada (gece = koyu, gün = açık), 412 ve 360 px. Mebran'ın topu köşeye
// oturduktan sonra çekilir; ipucu balonu gizlenir. Görüntü sayfanın tamamıdır (1x ölçek, en çok 5000 px).
//   node tools/ilerleme119-cekim.mjs <once|sonra> [--profil demo,yeni] [--sekme ozet,kilo] [--tema gece|gun]
//        [--genislik 412|360] [--cikti klasör] [--olcek 1|2]
//   → <cikti>/<profil>-<sekme>-<once|sonra>-<genişlik>-<gece|gun>.png (varsayılan docs/tasarim/onay/119-ilerleme)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
// --kok: başka bir kopyadan çek (ÖNCE görüntüleri için: git archive on/1.19 ile açılmış klasör)
const [sTema, sGenislik, sProfil, sSekme, sCikti, sOlcek, sKok] = ['tema', 'genislik', 'profil', 'sekme', 'cikti', 'olcek', 'kok'].map(bayrak);
const [evre] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/ilerleme119-cekim.mjs <once|sonra> [--profil a,b] [--sekme ozet,kilo]'); process.exit(2); }
const CIKTI = sCikti ? resolve(sCikti) : join(KOK, 'docs', 'tasarim', 'onay', '119-ilerleme');
await mkdir(CIKTI, { recursive: true });
const PROFIL = (sProfil || 'demo,yeni').split(',');
const SEKME = (sSekme || 'ozet,kilo,beslenme,vucut').split(',');
const GENISLIK = sGenislik ? sGenislik.split(',').map(Number) : [412];
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const OLCEK = Number(sOlcek || 1);
const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1, ...(sKok ? { kok: resolve(sKok) } : {}) });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
const SAKIN = `document.querySelector('.hk-kapat')?.click();
  { const T = await import('/js/mebraTop.js'); for (let i = 0; i < 60 && T.T.durum !== 'kose' && T.T.durum !== 'gizli'; i++) ${ms(100)} T.ipucuGizle?.(); }
  ${ms(400)} document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return true;`;
for (const tema of TEMA) for (const g of GENISLIK) for (const pr of PROFIL) {
  await boyut(g, 900, OLCEK, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(250);
  await profilYukle(js, pr, tema === 'gece' ? 'koyu' : 'acik');
  await js(`const { store, anahtar } = await import('/js/store.js'); const a = anahtar(); store.sessiz((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: false, ipucu: { gun: a, n: 99, son: Date.now() } }; }); return true;`);
  for (const sk of SEKME) {
    await boyut(g, 900, OLCEK, true);
    await git(`/?c=${++n}#/ilerleme?sekme=${sk}`); await bekle(900);
    try { await js(SAKIN); } catch (x) { denetim.push(`${pr} ${sk} ${tema} ${g}: sakin ${x.message}`); }
    await bekle(300);
    const tasma = await js(`const s = document.querySelector('#icerik');
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s.parentElement; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.getClientRects().length && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className)).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${pr} ${sk} ${tema} ${g}: ${tasma}`);
    const h = Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 5000);
    await boyut(g, h, OLCEK, true); await bekle(450);
    await js(`document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return true;`).catch(() => {});
    await writeFile(join(CIKTI, `${pr}-${sk}-${evre}-${g}-${tema}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${tema} ${g} ${pr} ✓\n`);
}
console.log(`${sayi} görüntü → ${CIKTI} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(0);
