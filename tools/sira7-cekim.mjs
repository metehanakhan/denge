#!/usr/bin/env node
// Sıra 7 (Koç paketi 3: 15 mutfak dersi) önce/sonra görüntüleri: tarif kartlarının ders kutusu ve içecek kaydı alt sayfası.
// Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok).
//   node tools/sira7-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira7/<ekran>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü için: git archive 8cec856 çıktısı)
// Kutu kartın altında (yapılıştan sonra); sahne kutuyu (yoksa aynı yeri: "Öğüne ekle" kartını) görünür alana kaydırır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira7-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira7');
await mkdir(CIKTI, { recursive: true });

const kart = (id) => `window.__m = await import('/js/haftalikEkran.js'); window.__m.tarifDetayAc('${id}');`;
const porsiyon = (id) => `const m = await import('/js/yemekSec.js'); const st = await import('/js/store.js'); m.porsiyonAc(m.besinBul('${id}'), { tarih: st.anahtar(), ogun: 'kahvalti' });`;
const KUTUYA = `const s = [...document.querySelectorAll('.sayfa')].at(-1);
  const x = s?.querySelector('[data-ders]') || s?.querySelector('[data-ekle]')?.closest('.kart') || s?.querySelector('[data-kaydet]');
  x?.scrollIntoView({ block: 'center' });`;
export const SAHNELER = [
  { id: 'kart-lahmacun', hazirla: kart('lavas-lahmacun'), kaydir: KUTUYA },
  { id: 'kart-borek', hazirla: kart('firin-borek-ispanak'), kaydir: KUTUYA },
  { id: 'kart-imambayildi', hazirla: kart('imam-bayildi-firin'), kaydir: KUTUYA },
  { id: 'kart-tatli', hazirla: kart('firin-sutlac-az-sekerli'), kaydir: KUTUYA },
  { id: 'kart-durum', hazirla: kart('ev-tavuk-durum'), kaydir: KUTUYA },
  { id: 'icecek-cay', hazirla: porsiyon('cay-sekerli'), kaydir: KUTUYA },
  { id: 'icecek-kola', hazirla: porsiyon('kola'), kaydir: KUTUYA },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'demo'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));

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
    if (e.kaydir) { await js(e.kaydir); await bekle(500); }
    // Yatay taşma denetimi (sayfa içinde). Yatay kaydırılan şeritlerin (çip sıraları) içi sayılmaz.
    const tasma = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1) || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      return [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x)).length`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma} öğe yatay taşıyor`);
    const kutu = await js(`return [...document.querySelectorAll('.sayfa')].at(-1)?.querySelectorAll('[data-ders]').length || 0`);
    if (evre === 'sonra' && kutu !== 1) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${kutu} ders kutusu (beklenen 1)`);
    if (evre === 'sonra' && g === 360 && tema === 'gece' && profil === 'yeni') {
      denetim.push(`${e.id}: ${await js(`return [...document.querySelectorAll('.sayfa')].at(-1)?.querySelector('[data-ders]')?.innerText.replace(/\\s+/g, ' ')`)}`);
    }
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira7/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
