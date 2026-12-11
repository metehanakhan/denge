#!/usr/bin/env node
// 119/bugun onay görüntüleri (CLAUDE.md "Tasarım onayı"): Bugün sekmesi, ÖNCE ve SONRA, iki temada (gece = koyu,
// gün = açık), 412 ve 360 px, birkaç profilde. Profiller yalnız tools/profiller.mjs'teki yapay olanlar. Saat sahte Date
// ile 13:15'e sabitlenir (görev sırası çekimden çekime değişmez). Mebran'ın topu köşeye oturduktan sonra çekilir.
//   node tools/bugun119-cekim.mjs <once|sonra> [--profil ad] [--tema gece|gun] [--genislik 412|360] [--tam] [--cikti klasör]
//   → docs/tasarim/onay/119-bugun/<profil>-<evre>-<genişlik>-<gece|gun>[-tam].png
// Her çekimde yatay taşma ve görev kartının kıvrım konumu (360×640) denetlenir.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const anahtarVar = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return false; argv.splice(i, 1); return true; };
const [sProfil, sTema, sGenislik, sCikti] = ['profil', 'tema', 'genislik', 'cikti'].map(bayrak);
const tamCek = anahtarVar('tam');
const [evre] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/bugun119-cekim.mjs <once|sonra> [--profil ad]'); process.exit(2); }
const CIKTI = sCikti ? resolve(sCikti) : join(KOK, 'docs', 'tasarim', 'onay', '119-bugun');
await mkdir(CIKTI, { recursive: true });

const iki = (n) => String(n).padStart(2, '0');
const bugun = (() => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; })();
const SAAT = 13;
const tarihBetigi = (tarih, saat) => `(() => {
  const Gercek = Date, [y, m, d] = ${JSON.stringify(tarih)}.split('-').map(Number);
  const fark = new Gercek(y, m - 1, d, ${Number(saat)}, 15, 0).getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;

const PROFILLER = ['yeni', 'tarti-7', 'demo', 'yolculuk-15', 'hamile'].filter((x) => !sProfil || x === sProfil);
const GENISLIK = [412, 360].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 640, 412: 915 };
const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const SAKIN = `document.querySelector('.hk-kapat')?.click();
  { const T = await import('/js/mebraTop.js'); for (let i = 0; i < 80 && T.T.durum !== 'kose' && T.T.durum !== 'gizli'; i++) ${ms(100)} T.ipucuGizle?.(); }
  ${ms(500)} document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return true;`;

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(bugun, SAAT) });
let n = 0, sayi = 0;
const denetim = [], kivrim = [];
for (const profil of PROFILLER) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(300);
  await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
  await js(`const { store, anahtar } = await import('/js/store.js'); const a = anahtar(); store.sessiz((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: false, ipucu: { gun: a, n: 99, son: Date.now() } }; }); return true;`);
  await git(`/?c=${++n}#/bugun`); await bekle(1400);
  try { await js(SAKIN); } catch (x) { denetim.push(`${profil} ${tema} ${g}: sakin ${x.message}`); }
  await js('window.scrollTo(0, 0)'); await bekle(300);
  const tasma = await js(`const s = document.querySelector('.sayfa') || document.querySelector('#icerik');
    const kayan = (x) => { for (let e = x.parentElement; e && e !== s.parentElement; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; return false; };
    const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.getClientRects().length && !kayan(x));
    return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className)).slice(0, 3).join(' | ') : ''`);
  if (tasma) denetim.push(`${profil} ${tema} ${g}: ${tasma}`);
  const o = await js(`const q = (s) => document.querySelector(s), gk = q('.gorev-satir'), mn = q('.alt-menu');
    return { gorevAlt: gk ? Math.round(gk.getBoundingClientRect().bottom) : null, menu: mn ? Math.round(mn.getBoundingClientRect().top) : innerHeight,
      kelime: (q('.bugun-izgara')?.innerText || '').split(/\\s+/).filter((w) => /\\p{L}/u.test(w)).length };`);
  kivrim.push(`${profil} ${tema} ${g}×${YUKSEKLIK[g]}: görev altı ${o.gorevAlt ?? '-'}, menü ${o.menu}, görünen sözcük ${o.kelime}`);
  await writeFile(join(CIKTI, `${profil}-${evre}-${g}-${tema}.png`), await t.goruntu()); sayi++;
  if (tamCek && g === 412) {
    const h = Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 7000);
    await boyut(g, h, 1, true); await bekle(500);
    await writeFile(join(CIKTI, `${profil}-${evre}-${g}-${tema}-tam.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} ${tema} ${g} tamam\n`);
}
console.log(`${sayi} görüntü: ${CIKTI}; konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
console.log('Kıvrım:\n  ' + kivrim.join('\n  '));
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length ? 1 : 0);
