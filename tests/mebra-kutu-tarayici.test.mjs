// Mebran'ın ürün kutusu gerçek tarayıcıda (22 Aralık): porsiyon değişince sayılar değişir, öğüne ekleme iki dokunuştur
// (Öğüne ekle → Kaydet), geri alınır; 360 px'te kutu dışarı taşmaz. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); js = t.js; await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'acik'); await js("const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; }); return 1;"); await t.git('/?k=2#/bugun'); await bekle(600);
  await js("const T = await import('/js/mebraTop.js'); for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) await new Promise((r) => setTimeout(r, 100)); await T.sohbetiAc(); return 1;"); await bekle(700); });
after(async () => { await t?.kapat(); });
const sor = async (q) => { await js(`const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); return 1;`); for (let i = 0; i < 120; i++) { await bekle(100); if (await js("const T = await import('/js/mebraTop.js'); return !T.T.mesgul && !!document.querySelector('.bk')")) break; } await bekle(600); };
const K = "[...document.querySelectorAll('.bk')].at(-1)";
const bas = async (metin) => { const v = await js(`const d = [...${K}.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(metin)})); if (!d) return false; d.click(); return true;`); assert.ok(v, `${metin} düğmesi`); await bekle(500); };
const buyuk = () => js(`return ${K}.querySelector('.bk-soz b').textContent`);
const kayit = () => js("const { store, anahtar } = await import('/js/store.js'); return Object.values(store.get().gunler[anahtar()]?.ogun || {}).flat().filter((x) => x.fid === 'ulker-cokonat').map((x) => x.k);");
test('ürün kutusu: porsiyon, sorulan değer, iki dokunuşla ekleme ve geri alma', { skip: atla, timeout: 120000 }, async () => {
  await sor('Çokonat kaç kalori'); assert.equal(await buyuk(), '185');
  assert.equal(await js(`const k = ${K}; return k.getBoundingClientRect().right <= innerWidth && [...k.querySelectorAll('.bk-ogeler *, .bk-por *, .bk-soz *')].every((e) => e.getBoundingClientRect().right <= k.getBoundingClientRect().right);`), true, 'kutu 360 px içinde');
  assert.equal(await js(`return [...${K}.querySelectorAll('button')].every((d) => d.offsetHeight >= 44)`), true, 'dokunma alanı 44 px');
  await bas('100 g'); assert.equal(await buyuk(), '560'); await bas('Protein'); assert.equal(await buyuk(), '6,8'); await bas('Protein'); await bas('1 paket'); assert.equal(await buyuk(), '185');
  await bas('Öğüne ekle'); assert.deepEqual(await kayit(), [], 'tek dokunuşta yazılmaz'); await bas('Ara öğün'); await bas('Ara öğüne kaydet'); assert.deepEqual(await kayit(), [185]); await bas('Geri al'); assert.deepEqual(await kayit(), []);
  assert.deepEqual(t.hatalar, []);
});
test('hafta kutusu: kalori, protein, adım ve su arasında geçer', { skip: atla, timeout: 60000 }, async () => {
  await sor('haftam nasıl geçti'); const k = await buyuk(); await bas('Adım'); assert.notEqual(await buyuk(), k); assert.equal(await js(`return ${K}.querySelectorAll('.bk-kol').length`), 7);
});
