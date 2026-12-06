#!/usr/bin/env node
// Sıra 6 (Koç paketi 2: Planım) önce/sonra görüntüleri: Bugün (plan satırı), Araçlar (Planım satırı), 30 gün, gün sayfası.
// Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok).
//   node tools/sira6-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo|hamile|tarti-30] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira6/<ekran>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü için: git archive 8cec856 çıktısı)
// Önce ağacında Planım yok: "30gun" ve "gun" sahneleri yalnız "sonra"da çekilir; "bugun" ve "araclar" iki evrede.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira6-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira6');
await mkdir(CIKTI, { recursive: true });

// Bugün: görev kartı (ve altındaki plan satırı) ekranın üstüne yakın
const BUGUN_KAYDIR = `const g = document.querySelector('.gorev-satir'); if (g) { const y = g.getBoundingClientRect().top + scrollY - 140; scrollTo(0, Math.max(0, y)); }`;
const ARACLAR_KAYDIR = `const g = [...document.querySelectorAll('.ds-baslik')].find((x) => x.textContent.trim() === 'Araçlar'); if (g) scrollTo(0, Math.max(0, g.getBoundingClientRect().top + scrollY - 90));`;
export const SAHNELER = [
  { id: 'bugun', rota: 'bugun', kaydir: BUGUN_KAYDIR },
  { id: 'araclar', rota: 'daha', kaydir: ARACLAR_KAYDIR },
  { id: '30gun', rota: 'daha', hazirla: `(await import('/js/planEkran.js')).planAc();`, yalniz: 'sonra' },
  { id: 'gun', rota: 'daha', hazirla: `await (await import('/js/planEkran.js')).gunSayfasiAc();`, yalniz: 'sonra' },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'demo', 'hamile', 'tarti-30'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => (!e.yalniz || e.yalniz === evre) && (!secili.length || secili.includes(e.id)));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of sahneler) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/${e.rota}`); await bekle(900);
    await js(`document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`); await bekle(300);
    if (e.hazirla) { await js(e.hazirla); await bekle(900); }
    if (e.kaydir) { await js(e.kaydir); await bekle(400); }
    // Yatay taşma denetimi (açık sayfa ya da ekran). Yatay kaydırılan şeritlerin içi sayılmaz; üç nokta ile kırpılan yazı taşma sayılır
    const tasma = await js(`const s = document.querySelector('.sayfa-arka:last-of-type .sayfa') || document.querySelector('#icerik') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x)).length;
      const kirpik = [...s.querySelectorAll('.ps-g b, .p30-cip small')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent);
      return (l ? l + ' öğe yatay taşıyor ' + [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x)).map((x) => x.className.baseVal ?? x.className).slice(0, 3).join(' | ') : '') + (kirpik.length ? ' kırpık: ' + kirpik.join(', ') : '')`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira6/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
