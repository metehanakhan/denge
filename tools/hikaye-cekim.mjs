// Hikâye kartı önce/sonra görüntüleri (İş sırası maddeleri için). Profiller yalnız tools/profiller.mjs'ten.
//   node tools/hikaye-cekim.mjs <once|sonra> <klasör> <konu:kart> [<konu:kart> …] [--kok <kod ağacı>]
//   → docs/tasarim/onay/<klasör>/<konu>-<kart>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   kart 1'den başlar. --kok: başka bir kod ağacını sun (ör. eski commit'in git archive çıktısı, önce görüntüsü için).
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const arg = process.argv.slice(2);
const kokI = arg.indexOf('--kok');
const kok = kokI >= 0 ? arg.splice(kokI, 2)[1] : null;
const [evre, klasor, ...hedefler] = arg;
if (!['once', 'sonra'].includes(evre) || !klasor || !hedefler.length) {
  console.error('kullanım: node tools/hikaye-cekim.mjs <once|sonra> <klasör> <konu:kart> … [--kok <ağaç>]');
  process.exit(2);
}
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', klasor);
await mkdir(CIKTI, { recursive: true });

let adet = 0;
for (const [g, y] of [[360, 640], [390, 844], [412, 915]]) {
  const t = await tarayiciAc({ genislik: g, yukseklik: y, ...(kok ? { kok } : {}) });
  try {
    for (const profil of ['yeni', 'demo']) {
      for (const tema of ['gece', 'gun']) {
        await t.git('/#/bugun'); await bekle(500);
        await profilYukle(t.js, profil, tema === 'gun' ? 'acik' : 'koyu');
        await t.git('/#/bugun'); await bekle(700);
        for (const h of hedefler) {
          const [konu, kart] = h.split(':');
          const n = Math.max(1, +kart || 1);
          await t.js(`document.documentElement.classList.add('hareketsiz'); for (const s of document.querySelectorAll('.hikaye [data-kapat]')) s.click();`);
          await bekle(200);
          let kutu = null;
          for (let deneme = 0; deneme < 2 && !kutu; deneme++) {
            try {
              await t.js(`(await import('/js/hikaye.js')).hikayeAcId(${JSON.stringify(konu)}, { baslangic: ${n - 1} })`);
            } catch (e) { console.log(`  ✗ ${konu} #${n}: ${String(e.message || e).slice(0, 120)}`); }
            await bekle(1200);
            kutu = await t.js(`const p = document.querySelector('.hikaye .hk-pencere'); if (!p) return null; const r = p.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }`);
          }
          if (!kutu) { console.log(`  ✗ ${konu} #${n} açılmadı (${profil} ${tema} ${g})`); continue; }
          const ad = `${konu}-${n}-${evre}-${g}-${tema}-${profil}.png`;
          const { data } = await t.cdp('Page.captureScreenshot', { format: 'png', clip: { ...kutu, scale: 1 } });
          await writeFile(join(CIKTI, ad), Buffer.from(data, 'base64'));
          adet++;
        }
      }
    }
  } finally { await t.kapat(); }
}
console.log(`${adet} görüntü → docs/tasarim/onay/${klasor}/`);
