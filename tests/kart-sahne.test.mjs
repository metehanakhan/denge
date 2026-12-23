// Bilgi kartlarının sahneleri (img/kart): kartların istediği her resim var, tam boy, listeler (js/kartSahne.js, sw.js) klasörle aynı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { NOKTA, ZEMIN, KISILI } from '../js/kartSahne.js';

const oku = (d) => readFileSync(new URL('../' + d, import.meta.url), 'utf8');
const dosya = readdirSync(new URL('../img/kart/', import.meta.url)).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort();

test('kart sahneleri: klasör, js/kartSahne.js ve sw.js listesi aynı (python3 tools/kart/dizin.py)', () => {
  assert.deepEqual(Object.keys(ZEMIN).sort(), dosya);
  const sw = /\/\*kart\*\/([\s\S]*?)\/\*kart-son\*\//.exec(oku('sw.js'))[1];
  assert.deepEqual([...sw.matchAll(/'([\w-]+)'/g)].map((m) => m[1]).sort(), dosya);
  for (const k of KISILI) for (const c of 'ke') assert.ok(dosya.includes(`${k}-${c}`), `${k}-${c}`);
  for (const a of Object.keys(NOKTA)) assert.ok(dosya.includes(a), 'resmi olmayan nokta: ' + a);
});

test('kart sahneleri: hepsi 800 × 728 gerçek çekim (yer tutucu yok), toplam 3 MB altında', () => {
  let toplam = 0;
  for (const a of dosya) {
    const y = new URL(`../img/kart/${a}.webp`, import.meta.url), b = readFileSync(y); toplam += statSync(y).size;
    assert.equal(b.toString('latin1', 12, 16), 'VP8 ', a);
    assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], [800, 728], a);
    assert.ok(b.length > 4000, `${a}: ${b.length} bayt, yer tutucu olabilir`);
  }
  assert.ok(toplam < 3e6, `toplam ${toplam}`);
});

test('kart sahneleri: kodda adı geçen her sahne var, kullanılmayan sahne yok', () => {
  const kod = ['hikayeCizim', 'hikayeler', 'yemekSec', 'kocEkran', 'bedenEkran'].map((d) => oku(`js/${d}.js`)).join('\n');
  for (const a of dosya) { const s = KISILI.includes(a.slice(0, -2)) ? a.slice(0, -2) : a; assert.ok(kod.includes(`'${s}'`), 'kullanılmıyor: ' + a); }
  const var_ = new Set([...dosya, ...KISILI]);
  for (const m of kod.matchAll(/sahne(?: = |: )'([\w-]+)'/g)) assert.ok(var_.has(m[1]), 'resmi yok: ' + m[1]);
  for (const m of oku('js/hikayeCizim.js').matchAll(/\bT\('([\w-]+)'/g)) assert.ok(var_.has(m[1]), 'resmi yok: ' + m[1]);
  assert.ok(existsSync(new URL('../tools/kart/dizin.py', import.meta.url)));
});
