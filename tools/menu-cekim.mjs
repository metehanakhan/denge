#!/usr/bin/env node
// G: Hazır menüler fotoğraflı tasarımı (7 Aralık) onay görüntüleri. Profil yalnız tools/profiller.mjs'ten (yapay veri).
//   node tools/menu-cekim.mjs [sahne...] [--tema gece|gun]
//   → docs/tasarim/onay/gorsel/menu-<sahne>-390-<gece|gun>.png
// Sahneler:
//   tanitim   Öğünler: "Ne yiyeceğini bilmiyor musun?" kartı, örnek menünün üç tabağıyla.
//   liste     Hazır menüler listesi: her kartta kahvaltı / öğle / akşam tabakları, tür ve toplam kcal.
//   detay     Menü ayrıntısı: üç öğün tabağı ve kcal, altında küçük fotoğraflı kalemler.
//   kalemler  Menü ayrıntısı, kalem listesine kaydırılmış.
//   oneri     Öğünler: "Kalan … kcal için öneriler" açık, küçük fotoğraflı liste.
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const sTema = bayrak('tema');
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'gorsel');
await mkdir(CIKTI, { recursive: true });

const liste = `(await import('/js/views/ogunler.js')).menuListesiAc((await import('/js/store.js')).anahtar()); return 'liste';`;
const detay = `document.querySelector('[data-menu-ac]').click(); return 'detay';`;
const kaydir = (sec) => `const el = [...document.querySelectorAll(${JSON.stringify(sec)})].at(-1); if (!el) return 'yok'; el.scrollIntoView({ block: 'start' }); return 'kaydı';`;
const SAHNELER = {
  tanitim: [kaydir('.menu-tanitim')],
  liste: [liste],
  detay: [liste, detay],
  kalemler: [liste, detay, kaydir('.sayfa .kf')],
  oneri: [`const d = document.querySelector('[data-oneri-kart]'); d.open = true; d.scrollIntoView({ block: 'start' }); return 'öneri';`],
};
const secili = argv.length ? argv : Object.keys(SAHNELER);
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0;
const rapor = [];
for (const tema of TEMA) {
  await boyut(390, 844, 2, true);
  for (const s of secili.filter((x) => SAHNELER[x])) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, 'demo', tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/ogunler`); await bekle(900);
    const iz = [];
    for (const a of SAHNELER[s]) { iz.push(await js(a)); await bekle(500); }
    await bekle(900);
    // Ölçüm: yatay taşma ve fotoğrafların yüklenmesi (görünen sayfa ya da öğünler görünümü)
    const o = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1) || document.querySelector('#icerik');
      const imgs = [...s.querySelectorAll('.mk-tabaklar img, .gun-sahne img, .kf img')];
      const tasan = [...s.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5 && getComputedStyle(e).position !== 'fixed').map((e) => e.className || e.tagName).slice(0, 4);
      return { foto: imgs.length, kirik: imgs.filter((i) => i.complete && !i.naturalWidth).length, tasan };`);
    rapor.push(`${s}-${tema}: ${iz.join(' → ')} · foto ${o.foto} (kırık ${o.kirik})${o.tasan.length ? ' · taşan ' + o.tasan.join(', ') : ''}`);
    await writeFile(join(CIKTI, `menu-${s}-390-${tema}.png`), await t.goruntu());
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
console.log(rapor.join('\n'));
await kapat();
