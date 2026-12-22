#!/usr/bin/env node
// js/fotoKaynak.js: Creative Commons (CC BY, CC BY-SA) fotoğrafların Wikimedia Commons sayfası. Ad ve lisans js/yemekGorsel.js'te;
// adres burada, yalnız "Fotoğraf kaynakları" sayfası açılınca yüklenir. Kaynak: docs/gorsel/KAYNAKLAR.md. Kullanım: node tools/foto-kaynak-uret.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';

const kok = new URL('..', import.meta.url);
export function uret() {
  const satir = [];
  for (const s of readFileSync(new URL('docs/gorsel/KAYNAKLAR.md', kok), 'utf8').split('\n')) {
    const h = s.split('|').map((x) => x.trim());
    const id = h[1]?.match(/^`img\/yemek\/([a-z0-9-]+)\.webp`$/)?.[1];
    const d = h[3]?.match(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:(\S+)$/)?.[1];
    if (id && d && /^CC BY/.test(h[5])) satir.push([id, d]);
  }
  const m = new Map(satir);
  return `// tools/foto-kaynak-uret.mjs üretir, elle değiştirme. Yemek → Wikimedia Commons dosyası (CC BY ve CC BY-SA fotoğraflar).
export const COMMONS = {
${[...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `  '${k}': '${v.replace(/'/g, '%27')}',`).join('\n')}
};
`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(fileURLToPath(new URL('js/fotoKaynak.js', kok)), uret());
}
