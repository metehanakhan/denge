#!/usr/bin/env node
// 119/ogunler onay görüntüleri (CLAUDE.md "Tasarım onayı"): Öğünler sekmesi ve ondan açılan alt sayfalar; ÖNCE ve SONRA,
// iki temada (gece = koyu, gün = açık), 412 ve 360 px. Profiller yalnız tools/profiller.mjs'teki yapay olanlar.
// Tarih ve saat sahte Date ile sabitlenir (bugünden sonraki ilk Çarşamba 13:15; yolculuk-8 programın 8. günü olur).
//   node tools/ogunler119-cekim.mjs <once|sonra> [ekran...] [--tema gece|gun] [--genislik 412|360]
//   → docs/tasarim/onay/119-ogunler/<ekran>-<once|sonra>-<genişlik>-<gece|gun>.png ("-tam": sayfanın tamamı)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGenislik] = ['tema', 'genislik'].map(bayrak);
const [evre, ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/ogunler119-cekim.mjs <once|sonra> [ekran...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '119-ogunler');
await mkdir(CIKTI, { recursive: true });

const iki = (n) => String(n).padStart(2, '0');
const carsamba = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); do d.setDate(d.getDate() + 1); while (d.getDay() !== 3); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; })();
const tarihBetigi = (tarih, saat) => `(() => {
  const Gercek = Date, [y, m, d] = ${JSON.stringify(tarih)}.split('-').map(Number);
  const fark = new Gercek(y, m - 1, d, ${Number(saat)}, 15, 0).getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const EKLE = `const { anahtar } = await import('/js/store.js'); const m = await import('/js/yemekSec.js'); m.yemekEkleAc({ tarih: anahtar(), ogun: 'ogle' }); ${ms(700)}`;
const ARA = (q) => `${EKLE} { const g = document.querySelector('.sayfa [data-ara]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); } ${ms(600)}`;
const PORSIYON = (id) => `const { anahtar } = await import('/js/store.js'); const m = await import('/js/yemekSec.js'); m.porsiyonAc(m.besinBul(${JSON.stringify(id)}), { tarih: anahtar(), ogun: 'ogle' }); ${ms(900)}`;
const MENULER = `const { anahtar } = await import('/js/store.js'); const m = await import('/js/views/ogunler.js'); m.menuListesiAc(anahtar()); ${ms(900)}`;
const MENU_DETAY = `${MENULER} document.querySelector('.sayfa [data-menu-ac]')?.click(); ${ms(900)}`;
const KAYDIR = (sec) => `document.querySelector(${JSON.stringify(sec)})?.scrollIntoView({ block: 'start' }); scrollBy(0, -80); ${ms(400)}`;
export const EKRANLAR = [
  { id: 'ogunler', profil: 'demo', tam: true },
  { id: 'ogunler-alt', profil: 'demo', hazirla: KAYDIR('.menu-tanitim') },
  { id: 'ogunler-bos', profil: 'yeni' },
  { id: 'ogunler-tarti7', profil: 'tarti-7' },
  { id: 'ogunler-yolculuk8', profil: 'yolculuk-8', tam: true },
  { id: 'ogunler-hamile', profil: 'hamile' },
  { id: 'ekle', profil: 'demo', hazirla: EKLE },
  { id: 'ekle-ara', profil: 'demo', hazirla: ARA('mercimek') },
  { id: 'ekle-yok', profil: 'demo', hazirla: ARA('zzqx') },
  { id: 'porsiyon', profil: 'demo', hazirla: PORSIYON('mercimek-corbasi') },
  { id: 'porsiyon-fotosuz', profil: 'demo', hazirla: PORSIYON('urfa-kebap'), yalniz: 'sonra' },
  { id: 'ekle-eklendi', profil: 'demo', yalniz: 'sonra', hazirla: `${ARA('mercimek')} document.querySelector('.sayfa [data-tek-dokun="mercimek-corbasi"]').click(); ${ms(400)} document.querySelector('.sayfa [data-tek-dokun="mercimek-koftesi"]').click(); ${ms(1500)}` },
  { id: 'menuler', profil: 'demo', hazirla: MENULER },
  { id: 'menu-detay', profil: 'demo', hazirla: MENU_DETAY },
];
const GENISLIK = (sGenislik ? [Number(sGenislik)] : [412]);
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => (!secili.length || secili.includes(e.id)) && (!e.yalniz || e.yalniz === evre));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(carsamba, 13) });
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
    await git(`/?c=${++n}#/ogunler`); await bekle(1200);
    try { await js(SAKIN); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: sakin ${x.message}`); }
    if (e.hazirla) { try { await js(e.hazirla + ' return true;'); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: hazırlık ${x.message}`); } }
    await bekle(500);
    await js(`document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return true;`).catch(() => {});
    const tasma = await js(`const s = [...document.querySelectorAll('.sayfa')].pop() || document.querySelector('#icerik');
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
  process.stdout.write(`  ${tema} ${g} tamam\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/119-ogunler/ (tarih ${carsamba} 13:15), konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length ? 1 : 0);
