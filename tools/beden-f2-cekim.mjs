#!/usr/bin/env node
// Z6-F2 onay görüntüleri: pantolon beli anlatım kartları (5 kart), 390×844, Gece ve Gün.
//   node tools/beden-f2-cekim.mjs  → docs/tasarim/onay/beden/f2-pantolon-beli-<n>-<gece|gun>.png
// 2. kartta video oynar; görüntü klibin 2,9 sn'sinde (uçlar buluşmuş, değer balonu) alınır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git } = t;
let n = 0;
for (const tema of ['koyu', 'acik']) {
  const temaAd = tema === 'koyu' ? 'gece' : 'gun';
  await git(`/?hazirla=${++n}#/daha`);
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.profil.tema = '${tema}';
    v.olcum.at(-1).pantolonBel = 98; store.iceAktar(JSON.stringify(v));
    store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
  await git(`/?c=${++n}#/vucut`);
  await bekle(900);
  await js(`(await import('/js/hikaye.js')).hikayeAcId('olcu-pantolonBel', { eylemsiz: true })`);
  await bekle(900);
  for (let k = 1; k <= 5; k++) {
    if (k > 1) { await js(`document.querySelector('.sr-only[data-hk-ileri]').click()`); await bekle(700); }
    // Kendiliğinden ilerlemeyi durdur (bilgi kartları birkaç saniyede geçer)
    await js(`document.querySelector('.hikaye')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`).catch(() => {});
    if (k === 2) {
      await js(`const v = document.querySelector('.hk-kart[aria-hidden="false"] video'); if (v) { v.pause(); for (let i = 0; i < 40 && v.readyState < 2; i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => { v.addEventListener('seeked', r, { once: true }); v.currentTime = 2.95; setTimeout(r, 3000); }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }`);
    }
    await bekle(400);
    await writeFile(join(CIKTI, `f2-pantolon-beli-${k}-${temaAd}.png`), await t.goruntu());
    console.log(`  ✓ f2-pantolon-beli-${k}-${temaAd}`);
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
