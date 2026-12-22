// Birleştirmeden kalan çakışma işareti (<<<<<<<, =======, >>>>>>>) yayına girmesin: CSS'te hata vermeden sonraki kuralı bozar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const KOK = new URL('../', import.meta.url);
const UZANTI = /\.(js|mjs|css|html|json|webmanifest|xml|java|kt|py|yml|md)$/;
function gez(yol, l = []) {
  for (const d of readdirSync(new URL(yol, KOK), { withFileTypes: true })) {
    if (d.name === 'node_modules' || d.name === '.git') continue;
    if (d.isDirectory()) gez(`${yol}${d.name}/`, l); else if (UZANTI.test(d.name)) l.push(yol + d.name);
  }
  return l;
}
test('hiçbir dosyada çakışma işareti kalmadı', () => {
  const l = [...['js/', 'css/', 'tests/', 'tools/', 'native/', 'docs/', '.github/'].flatMap((k) => gez(k)), 'sw.js', 'index.html', 'package.json'];
  assert.ok(l.length > 300, `${l.length} dosya`);
  // Markdown'da yalnız "=======" bir başlık çizgisi olabilir; açılış ve kapanış işareti her dosyada aranır
  const kotu = l.flatMap((y) => readFileSync(new URL(y, KOK), 'utf8').split(/\r?\n/).flatMap((s, i) => (/^(<{7}|>{7}) /.test(s) || (/^={7}$/.test(s) && !y.endsWith('.md')) ? [`${y}:${i + 1}`] : [])));
  assert.deepEqual(kotu, []);
});
