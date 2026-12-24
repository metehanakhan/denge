// Aynı sınıf iki stil dosyasında ayrı ayrı tanımlanmaz: sonra yüklenen dosya ötekinin ekranını bozar (24 Aralık: Beden takvimi
// başlığı ile tarih seçicinin başlığı aynı adı taşıyordu, tarih seçicide oklar alt alta düşmüştü).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Bilerek iki yerde: ikinci dosya aynı öğeye ek kural yazar
const BILEREK = new Set(['hy-sahne', 'bb-adim', 'bb-baslik', 'bb-bilmiyorum', 'bb-eylem', 'bb-secenek', 'bb-secenekler', 'giyim-kutu', 'mg-etiket', 'hz-kcal', 'eg-gunler', 'eg-kutu', 'ilerleme-sekmeler', 'olcum-bolumler', 'vk-alt']);

test('css: bir sınıfın kök tanımı tek dosyada', () => {
  const yer = new Map();
  for (const f of readdirSync('css').filter((x) => x.endsWith('.css'))) {
    const metin = readFileSync(`css/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, secici] of metin.matchAll(/(?:^|[}\n])\s*([^{}@]+)\{/g)) for (const s of secici.split(',')) {
      const m = /^\.([a-z0-9-]+)$/.exec(s.trim());
      if (m) yer.set(m[1], (yer.get(m[1]) || new Set()).add(f));
    }
  }
  const kotu = [...yer].filter(([s, d]) => d.size > 1 && !BILEREK.has(s)).map(([s, d]) => `.${s}: ${[...d].join(', ')}`);
  assert.deepEqual(kotu, []);
});
