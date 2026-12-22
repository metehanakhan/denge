// Y-03: rozet biçimi türünü anlatır; adlar ve kazanım kuralları değişmez. Saf kaynak ve işaretleme denetimi.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
const R = await import('../js/rozet.js');
const CSS = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');

test('her rozetin türü var; sıra ve adlar aynı', () => {
  assert.deepEqual(R.ROZETLER.map((r) => `${r.id} ${r.tur}`), ['ilk-tam-gun kayit', 'seri-7 seri', 'ilk-kg olcu', 'kg-5 olcu', 'kg-10 olcu', 'kg-15 olcu', 'kg-20 olcu', 'kg-25 olcu',
    'yuzde-5 olcu', 'yuzde-10 olcu', 'bel-5 olcu', 'antrenman-1 kayit', 'antrenman-12 kayit', 'beden-1 olcu', 'gun-30 kayit']);
  assert.deepEqual(R.ROZETLER.slice(0, 3).map((r) => r.ad), ['İlk tam gün', '7 gün kesintisiz', 'İlk kilo']);
});

test('rafta biçim sınıfı ve ekran okuyucu adı; altıgen ve şeridin stili var', () => {
  const h = R.rozetRafi({ son: 3 });
  assert.equal((h.match(/class="rozet-daire rz-(kayit|seri|olcu)" role="img" aria-label="(Kayıt|Seri|Kilo ve ölçü) rozeti"/g) || []).length, 3);
  for (const t of ['seri', 'olcu']) assert.match(CSS, new RegExp(`\\.rz-${t}, [^{]*\\{[^}]*clip-path: polygon`));
});
