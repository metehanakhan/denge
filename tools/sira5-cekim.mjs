#!/usr/bin/env node
// Sıra 5 (Koç paketi 1: 19 hafif tarif) önce/sonra görüntüleri: tarif listesi ve tarif kartı.
// Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok). Sahneler yalnız tarif ekranını açar.
//   node tools/sira5-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira5/<ekran>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü için: git archive 97f9e4b çıktısı)
// Önce ağacında yeni tarifler yok; "kart" sahnesi her iki evrede de var olan bir tarifin kartıdır (karnıyarık),
// yeni kart sahneleri (kart-lahmacun, kart-cigkofte, kart-borek, kart-durum) yalnız "sonra"da çekilir.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira5-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira5');
await mkdir(CIKTI, { recursive: true });

const kutuphane = (ek = '') => `window.__m = await import('/js/haftalikEkran.js'); window.__m.kutuphaneAc(${ek});`;
const kart = (id) => `window.__m = await import('/js/haftalikEkran.js'); window.__m.tarifDetayAc('${id}');`;
const SON_OGE = `const l = [...document.querySelectorAll('.sayfa [data-tarif]')]; l[l.length - 1]?.scrollIntoView({ block: 'end' });`;
export const SAHNELER = [
  { id: 'liste', hazirla: kutuphane() },
  // Ana yemekler listesinin sonu: yeni ana yemekler buraya eklendi
  { id: 'liste-ana', hazirla: kutuphane(`{ tur: 'ana' }`), kaydir: SON_OGE },
  { id: 'kart', hazirla: kart('firin-karniyarik') },
  { id: 'kart-lahmacun', hazirla: kart('lavas-lahmacun'), yalniz: 'sonra' },
  { id: 'kart-cigkofte', hazirla: kart('cig-kofte-ev'), yalniz: 'sonra' },
  { id: 'kart-borek', hazirla: kart('firin-borek-ispanak'), yalniz: 'sonra' },
  { id: 'kart-durum', hazirla: kart('ev-tavuk-durum'), yalniz: 'sonra' },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'demo'].filter((x) => !sProfil || x === sProfil);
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
    await git(`/?c=${++n}#/daha`); await bekle(800);
    await js(e.hazirla); await bekle(900);
    if (e.kaydir) { await js(e.kaydir); await bekle(400); }
    // Yatay taşma denetimi (sayfa içinde). Yatay kaydırılan şeritlerin (çip sıraları) içi sayılmaz.
    const tasma = await js(`const s = document.querySelector('.sayfa:last-of-type') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      return [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x)).length`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma} öğe yatay taşıyor`);
    if (e.id.startsWith('kart-') && g === 360 && tema === 'gece' && profil === 'yeni') {
      denetim.push(`${e.id}: ${await js(`return document.querySelector('[data-hafif]')?.innerText.replace(/\\s+/g, ' ')`)}`);
    }
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira5/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
