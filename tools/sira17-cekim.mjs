#!/usr/bin/env node
// Sıra 17 (Z6-F2 kalan gövde klipleri) önce/sonra görüntüleri: ölçüm modunda birkaç bölge ve adım. Profiller yalnız
// tools/profiller.mjs'ten (yeni, beden-yapay; yapay veri, gerçek ölçü yok).
//   node tools/sira17-cekim.mjs <once|sonra> [sahne...] [--profil yeni|beden-yapay] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira17/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü: on/1.16.0'ın git archive çıktısı)
// Klip adımında video 2,2 sn'de durdurulur (şerit arkadan dolanırken); oynatılamazsa poster görünür.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira17-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira17');
await mkdir(CIKTI, { recursive: true });

// adim: öğren adımı (0 Bul, 1 Sar, 2 Oku) ya da 'olc' (daha önce ölçülmüş bölgenin cetvel ekranı; ölçülmemişse öğren 1. adım)
export const SAHNELER = [
  { id: 'gogus-bul', bolge: 'gogus', adim: 0 },
  { id: 'pazu-sar', bolge: 'kol', adim: 1 },
  { id: 'bilek-oku', bolge: 'bilek', adim: 2 },
  { id: 'uyluk-bul', bolge: 'uyluk', adim: 0 },
  { id: 'boyun-olc', bolge: 'boyun', adim: 'olc' },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'beden-yapay'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, adet = 0;
const raporlar = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of sahneler) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/vucut`); await bekle(800);
    await js(`for (const s of document.querySelectorAll('.hikaye [data-kapat], .tur-balon [data-kapat]')) s.click();`);
    await js(`(await import('/js/views/vucut.js')).bolgeAc(${JSON.stringify(e.bolge)});`);
    for (let i = 0; i < 40 && !(await js(`return !!document.querySelector('.olcum-modu .om-bas')`)); i++) await bekle(100);
    const olc = await js(`return !!document.querySelector('.olcum-modu .om-olc')`);
    if (e.adim !== 'olc') {
      if (olc) { await js(`document.querySelector('[data-om-nasil]').click()`); await bekle(400); }
      await js(`document.querySelector('[data-om-adim="${e.adim}"]')?.click()`); await bekle(500);
      if (e.adim === 1) {
        // Başsız tarayıcıda duraklatılmış videonun karesi her zaman boyanmıyor (ilk kare kalıyordu): görüntüde poster
        // (klibin son karesi) görünür; videonun gerçekten yüklenip oynadığı rapora yazılır.
        const v = await js(`const v = document.querySelector('.olcum-modu video'); if (!v) return 'video yok'; await new Promise((r) => { if (v.readyState >= 2) r(); else { v.onloadeddata = r; setTimeout(r, 2500); } }); const d = v.currentTime; await new Promise((r) => setTimeout(r, 600)); const s = v.currentSrc.split('/').pop() + ' hazır ' + v.readyState + ' süre ' + (v.duration || 0).toFixed(2) + ' ilerledi ' + (v.currentTime !== d); v.pause(); document.querySelector('[data-om-medya]').classList.remove('oynuyor'); return s;`);
        raporlar.push(`${e.id} ${profil} ${g} ${tema} video: ${v}`);
      }
    }
    // Görseller yüklensin (poster ya da yedek yakın çekim)
    for (let i = 0; i < 40 && !(await js(`return [...document.querySelectorAll('.olcum-modu img')].every((i) => i.complete)`)); i++) await bekle(100);
    await bekle(400);
    const durum = await js(`const m = document.querySelector('[data-om-medya]'); const k = document.querySelector('.om-kucuk-gorsel img'); return (m ? m.dataset.adim + ' ' + m.querySelector('.om-poster')?.getAttribute('src') : 'olc ' + k?.getAttribute('src')) + ' | ' + (document.querySelector('[data-om-cumle], .om-soru')?.textContent || '')`);
    raporlar.push(`${e.id} ${profil} ${g} ${tema}: ${durum}`);
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); adet++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${adet} görüntü → docs/tasarim/onay/sira17/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
console.log('Denetim:\n  ' + raporlar.filter((r) => / 390 gece/.test(r)).join('\n  '));
await kapat();
