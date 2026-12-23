// Birleştirmeden kalan çakışma işareti depoya girmesin (22 Aralık: css/app.css'te kalan tek satır altındaki kuralı bozmuştu).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const ATLA = new Set(['.git', 'node_modules', 'img', 'build', 'dist']);
const METIN = /\.(m?js|css|html|json|webmanifest|md|txt|py|ya?ml|xml|java|kt|gradle|sh)$/;
const YEDI = (c) => c.repeat(7);
// Satırın tamamı yedi eşittir ya da satır başında yedi küçüktür / büyüktür / dik çizgi ve boşluk (dal adı)
const ISARET = new RegExp(`^(?:${YEDI('<')}|${YEDI('>')}|${YEDI('\\|')})(?: |$)|^${YEDI('=')}$`, 'm');

function* dosyalar(yol = '') {
  for (const d of readdirSync(join(KOK, yol), { withFileTypes: true })) {
    const p = yol ? `${yol}/${d.name}` : d.name;
    if (d.isDirectory()) { if (!ATLA.has(d.name)) yield* dosyalar(p); } else if (METIN.test(d.name)) yield p;
  }
}

test('depoda çakışma işareti yok', () => {
  assert.ok(ISARET.test(`a\n${YEDI('=')}\nb`) && ISARET.test(`${YEDI('<')} HEAD\n`) && !ISARET.test('/* ======= */\n'), 'denetimin kendisi çalışıyor');
  const l = [...dosyalar()];
  assert.ok(l.length > 200, 'dosyalar bulundu');
  assert.deepEqual(l.filter((p) => ISARET.test(readFileSync(join(KOK, p), 'utf8').replace(/\r\n/g, '\n'))), []);
});

test('app.css: süslü ayraçlar dengeli', () => {
  const c = readFileSync(join(KOK, 'css/app.css'), 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/"[^"\n]*"/g, '""');
  let d = 0;
  for (const x of c) { if (x === '{') d++; else if (x === '}') { d--; assert.ok(d >= 0, 'fazla kapanan ayraç'); } }
  assert.equal(d, 0);
});
