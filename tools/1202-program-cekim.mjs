#!/usr/bin/env node
// 1202/program onay görüntüleri: Y-10 yol haritası, Y-11 konu kutuları, Y-16 öneri şeridi (yapay profil yolculuk-15).
//   node tools/1202-program-cekim.mjs → docs/tasarim/onay/1202-program/<ekran>-<412|360>-<koyu|acik>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-program');
await mkdir(CIKTI, { recursive: true });
const EKRAN = [
  ['yol-haritasi', 'daha', `(await import('/js/program.js')).programAc();`],
  ['bilgi-kutulari', 'daha', `const { store, anahtar } = await import('/js/store.js'); store.sessiz((s) => { s.okunanHikayeler = { kalori: anahtar(), trend: anahtar(), protein: anahtar() }; }); location.hash = '#/daha?kartlar=1';`],
  ['oneriler', 'ogunler?oneri=ara', `document.querySelector('[data-oneri-kart]').scrollIntoView({ block: 'center' });`],
];
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
let n = 0;
for (const [g, y] of [[412, 915], [360, 780]]) for (const tema of ['koyu', 'acik']) {
  await t.boyut(g, y, 2, true);
  await t.git('/?hazirla#/daha'); await bekle(400);
  await profilYukle(t.js, 'yolculuk-15', tema);
  for (const [ad, rota, hazirla] of EKRAN) {
    await t.git(`/?c=${++n}#/${rota}`); await bekle(700);
    await t.js(hazirla); await bekle(1100);
    await writeFile(join(CIKTI, `${ad}-${g}-${tema}.png`), await t.goruntu());
  }
}
// Hangi yazı tipiyle çizildi (yedek yazı tipi genişlikleri değiştirir)
const yazi = await t.js(`return { durum: [...document.fonts].map((f) => f.family + ' ' + f.status + ' ' + f.unicodeRange.slice(0, 12)), dosya: await Promise.all(['onest-latin.woff2', 'onest-latin-ext.woff2'].map(async (d) => { try { const b = await (await fetch('/fonts/' + d)).arrayBuffer(); await new FontFace('Dene', b).load(); return d + ' ' + b.byteLength + ' açıldı'; } catch (e) { return d + ' ' + e.message; } })) };`);
await t.cdp('DOM.enable'); await t.cdp('CSS.enable');
const { root } = await t.cdp('DOM.getDocument'); const { nodeId } = await t.cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '.ust-bar h1' });
const { fonts } = await t.cdp('CSS.getPlatformFontsForNode', { nodeId });
console.log('yazı tipi:', JSON.stringify(yazi), 'çizilen:', fonts.map((f) => `${f.familyName} ${f.glyphCount}`).join(', '));
console.log(`12 görüntü · konsol hatası: ${t.hatalar.length} ${[...new Set(t.hatalar)].slice(0, 4).join(' | ')}`);
await t.kapat();
