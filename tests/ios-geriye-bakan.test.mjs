// iOS 16.4 öncesi Safari geriye bakan düzenli ifadeyi ((?<=…), (?<!…)) söz dizimi hatası sayar: tek bir tanesi bütün modülü düşürür.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

test('js/ altında geriye bakan düzenli ifade yok', () => {
  const kok = new URL('../js/', import.meta.url); const kotu = [];
  for (const f of readdirSync(kok, { recursive: true })) {
    if (!/\.m?js$/.test(f)) continue;
    readFileSync(new URL(f, kok), 'utf8').split('\n').forEach((s, i) => { if (/\(\?<[=!]/.test(s.replace(/\/\/ .*$/, ''))) kotu.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(kotu, []);
});
