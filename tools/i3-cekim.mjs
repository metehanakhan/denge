#!/usr/bin/env node
// İnceleme 3 ve K6 onay görüntüleri: iki profil (yeni, demo) × iki genişlik (360, 412) × iki tema (koyu, acik).
//   node tools/i3-cekim.mjs <once|sonra> [ekran...] [--profil yeni|demo] [--genislik 360|412] [--tema koyu|acik] [--tam]
//   → docs/tasarim/onay/i3/<ekran>-<evre>-<profil>-<genislik>-<tema>[-tam].png
// --tam: sayfanın tamamı (metin diyeti için); yoksa yalnız ilk ekran (ya da ekranın "hedef" öğesine kaydırılmış görünüm).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const TAM = argv.includes('--tam'); if (TAM) argv.splice(argv.indexOf('--tam'), 1);
const [sProfil, sGenislik, sTema] = ['profil', 'genislik', 'tema'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/i3-cekim.mjs <once|sonra> [ekran...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'i3');
await mkdir(CIKTI, { recursive: true });

const ac = (modul, ifade) => `const m = await import('${modul}'); const st = await import('/js/store.js'); const a = st.anahtar(); ${ifade};`;
// hedef: ilk ekranda görünmesi gereken öğe (kaydırılır)
export const EKRANLAR = [
  { id: 'bugun', rota: 'bugun' },
  { id: 'bugun-kilo', rota: 'bugun', hedef: '.kilo-kart' },
  { id: 'ogunler', rota: 'ogunler' },
  { id: 'ilerleme', rota: 'ilerleme' },
  { id: 'ilerleme-kilo', rota: 'ilerleme', hedef: '[data-kilo-grafik]' },
  { id: 'vucut', rota: 'vucut' },
  { id: 'daha', rota: 'daha' },
  { id: 'haftalik-ozet', rota: 'bugun', hazirla: ac('/js/program.js', 'm.haftaOzetiAc(a, { isaretle: false })') },
  ...['bel', 'kol', 'gogus', 'omuz', 'uyluk'].map((b) => ({ id: 'olcum-' + b, rota: 'vucut', hazirla: ac('/js/olcumModu.js', `m.olcumAc('${b}')`) })),
];
const PROFIL = ['yeni', 'demo'].filter((x) => !sProfil || x === sProfil);
const GENISLIK = [360, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['koyu', 'acik'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git('/?hazirla#/daha'); await bekle(500);
  await profilYukle(js, profil, tema);
  for (const e of ekranlar) {
    await git(`/?c=${++n}#/${e.rota}`); await bekle(800);
    if (e.hazirla) { await js(e.hazirla); await bekle(900); }
    if (e.hedef) { await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -12);`); await bekle(400); }
    let goruntu;
    if (TAM && !e.hedef) {
      const h = Math.min(await js('return Math.ceil(Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll(".sayfa")].map((s) => s.scrollHeight)))'), 6000);
      await boyut(g, h, 2, true); await bekle(400);
      goruntu = await t.goruntu();
      await boyut(g, YUKSEKLIK[g], 2, true);
    } else goruntu = await t.goruntu();
    await writeFile(join(CIKTI, `${e.id}-${evre}-${profil}-${g}-${tema}${TAM && !e.hedef ? '-tam' : ''}.png`), goruntu); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/i3/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
