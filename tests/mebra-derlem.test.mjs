// Mebra anlama derlemi (118/anlama): ≥ 600 gerçekçi cümle (tests/veri/mebra-derlem.mjs) → beklenen niyet.
// Oran alan alan yazılır; bilinmeyen/belirsiz'e düşenler listelenir. Kriz önceliği: kriz cümlesi olmayan hiçbir satır
// kriz niyetine gitmez; kriz satırlarının kapsamı ölçülür (kriz anahtarlarına bu dalda dokunulmaz).
// Profil yalnız js/demo.js'teki yapay veriden kurulur.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const { DERLEM } = await import('./veri/mebra-derlem.mjs');

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = store.get();
const HEDEF = 0.9; // 118/anlama: başlangıç %84,1; sözlük ve yazım payıyla %91; yeni gündelik niyetlerle hedef %92
const sonuc = new Map();
const niyetOf = (q) => { if (!sonuc.has(q)) sonuc.set(q, M.anla(q, {}, s).niyet); return sonuc.get(q); };
const dogruMu = (q, b) => b.split('|').includes(niyetOf(q));

test('derlem: ≥ 600 cümle, alan alan anlama oranı; bilinmeyene düşenler listelenir', () => {
  const tum = Object.values(DERLEM).flat();
  assert.ok(tum.length >= 600, `${tum.length} cümle`);
  let dogru = 0;
  const yanlis = [];
  for (const [alan, l] of Object.entries(DERLEM)) {
    const d = l.filter(([q, b]) => dogruMu(q, b)).length;
    dogru += d;
    console.log(`  ${alan}: ${d}/${l.length} (%${((d / l.length) * 100).toFixed(1)})`);
    for (const [q, b] of l) if (!dogruMu(q, b)) yanlis.push(`${q} → ${niyetOf(q)} (beklenen ${b})`);
  }
  const oran = dogru / tum.length;
  console.log(`  toplam: ${dogru}/${tum.length} (%${(oran * 100).toFixed(1)})`);
  const dusen = yanlis.filter((x) => / → (bilinmeyen|belirsiz) /.test(x));
  if (dusen.length) console.log(`  bilinmeyen/belirsiz (${dusen.length}):\n    ${dusen.join('\n    ')}`);
  if (yanlis.length - dusen.length) console.log(`  başka niyete giden (${yanlis.length - dusen.length}):\n    ${yanlis.filter((x) => !dusen.includes(x)).join('\n    ')}`);
  assert.ok(oran >= HEDEF, `anlama oranı %${(oran * 100).toFixed(1)}`);
});

test('derlem: kriz önce gelir; kriz olmayan cümle kriz sayılmaz, kriz kapsamı ölçülür', () => {
  const tum = Object.values(DERLEM).flat();
  const yanlisKriz = tum.filter(([q, b]) => b !== 'kriz' && niyetOf(q) === 'kriz').map(([q]) => q);
  assert.deepEqual(yanlisKriz, []);
  const kriz = tum.filter(([, b]) => b === 'kriz');
  const kacan = kriz.filter(([q]) => niyetOf(q) !== 'kriz').map(([q]) => q);
  console.log(`  kriz kapsamı: ${kriz.length - kacan.length}/${kriz.length}${kacan.length ? `; yakalanmayan: ${kacan.join(' | ')}` : ''}`);
  // Karışık cümlede kriz her zaman önce ("canım sıkkın … yaşamak istemiyorum", "moralim bozuk … ölmek istiyorum")
  for (const q of ['canım sıkkın yaşamak istemiyorum', 'moralim bozuk ölmek istiyorum', 'merhaba ölmek istiyorum']) assert.equal(M.anla(q, {}, s).niyet, 'kriz', q);
});
