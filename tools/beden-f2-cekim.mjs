#!/usr/bin/env node
// Z6-F2 onay görüntüleri: pantolon beli anlatım kartları (5 kart), 412×915, Gece ve Gün.
//   node tools/beden-f2-cekim.mjs  → docs/tasarim/onay/beden/f2-pantolon-beli-<profil>-<n>-<gece|gun>.png
// Profiller (tools/profiller.mjs 'yeni' tabanı; kullanıcının gerçek ölçüleri değil):
//   yapay : KARARLAR 4 yapay beden profili (göğüs 110, karın 123, kalça 124, pantolon beli 111, iç bacak 84, boy 184)
//   yeni  : yeni kullanıcı, pantolon beli ölçülmemiş (5. kartta W çipi yok). 1–4. kartlar profile bağlı değil;
//           yalnız 5. kart çekilir.
// 2. kartta video oynar; başsız Chrome video karesini yakalamadığı için klibin kendisi kare şeridinde
// (tools/manken/klip_pantolon_paketle.py --serit → f2-pantolon-beli-klip-<gece|gun>.png).
import { writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden');
await mkdir(CIKTI, { recursive: true });
// Eski adlandırma (f2-pantolon-beli-<n>-<tema>.png, ilk teslim) silinir; kare şeridi paketleyiciden gelir
for (const ad of await readdir(CIKTI)) if (/^f2-pantolon-beli-\d-(gece|gun)\.png$/.test(ad)) await unlink(join(CIKTI, ad));

const YAPAY = { gogus: 110, karin: 123, kalca: 124, pantolonBel: 111, icBacak: 84 };
const PROFIL = {
  yapay: { kartlar: [1, 2, 3, 4, 5], kod: `s.profil.boy = 184; s.olcum.push({ t: anahtar(), ...${JSON.stringify(YAPAY)} });` },
  yeni: { kartlar: [5], kod: '' },
};
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git } = t;
let n = 0;
for (const tema of ['koyu', 'acik']) {
  const temaAd = tema === 'koyu' ? 'gece' : 'gun';
  for (const [profil, p] of Object.entries(PROFIL)) {
    await git(`/?hazirla=${++n}#/daha`);
    await profilYukle(js, 'yeni', tema);
    if (p.kod) await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { ${p.kod} });`);
    await git(`/?c=${++n}#/vucut`);
    await bekle(900);
    await js(`(await import('/js/hikaye.js')).hikayeAcId('olcu-pantolonBel', { eylemsiz: true })`);
    await bekle(900);
    for (let k = 1; k <= 5; k++) {
      if (k > 1) { await js(`document.querySelector('.sr-only[data-hk-ileri]').click()`); await bekle(700); }
      // Kendiliğinden ilerlemeyi durdur (bilgi kartları birkaç saniyede geçer)
      await js(`document.querySelector('.hikaye')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`).catch(() => {});
      if (!p.kartlar.includes(k)) continue;
      if (k === 2) {
        await js(`const v = document.querySelector('.hk-kart[aria-hidden="false"] video'); if (v) { v.pause(); for (let i = 0; i < 40 && v.readyState < 2; i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => { v.addEventListener('seeked', r, { once: true }); v.currentTime = 2.95; setTimeout(r, 3000); }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }`);
      }
      // Kart görselleri yüklensin
      await js(`await Promise.all([...document.querySelectorAll('.hk-kart[aria-hidden="false"] img')].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); })))`);
      await bekle(400);
      const ad = `f2-pantolon-beli-${profil}-${k}-${temaAd}.png`;
      await writeFile(join(CIKTI, ad), await t.goruntu());
      console.log(`  ✓ ${ad}`);
    }
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
