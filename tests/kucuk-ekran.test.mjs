// Telefonun yazı boyutu ayarı Android'de vw ve kap birimiyle yazılan yazıyı da büyütür (js/ui.js yaziBoyuUygula): ekran enine göre
// sınırlanan her yazıda sınır --yb'ye bölünür. Bölünmezse %100'de sığan sayı büyük yazıda kutusundan taşar (23 Aralık 2026, S22).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const KOK = new URL('../', import.meta.url);
// Baştan tasarlanan ekranların kuralları: o işler birleşince bu liste boşalır
const BEKLEYEN = ['.bmd b', ':root .sg-hero .g-deger'];
test('css: ekran ya da kap enine göre yazılan yazı boyu --yb ile bölünür', () => {
  const kotu = []; let n = 0;
  for (const d of readdirSync(new URL('css/', KOK)).filter((x) => x.endsWith('.css'))) {
    const css = readFileSync(new URL('css/' + d, KOK), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const b of m[2].matchAll(/(?:^|;)\s*font(?:-size)?\s*:\s*([^;]*(?:vw|vh|vmin|cq[iwhb])[^;]*)/g)) {
      n++; if (!/var\(--yb\)/.test(b[1]) && !BEKLEYEN.includes(m[1].trim())) kotu.push(`${d}: ${m[1].trim().slice(0, 80)} { ${b[1].trim()} }`);
    }
  }
  assert.ok(n > 60, `${n} bildirim`);
  assert.deepEqual(kotu, [], 'sınırı "/ var(--yb)" ile yaz: min(1rem, 4vw / var(--yb))');
});
test('açılışta yazı boyutu ilk çizimden önce ölçülür, öne gelince yenilenir', () => {
  const app = readFileSync(new URL('js/app.js', KOK), 'utf8');
  assert.ok(app.indexOf('\nyaziBoyuUygula();') > 0 && app.indexOf('\nyaziBoyuUygula();') < app.indexOf('\nciz();'));
  assert.match(app, /visibilitychange[^\n]*yaziBoyuUygula\(\)/);
});
