// 1202/ayar: eşitleme uyarısı (Y8a), hız kartları (Y-14), Health Connect satırları (Y-12), Ramazan (Y-13), esnek hafta sonu (Y8b).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// ---------- Y8a ----------
const SIMDI = new Date(2026, 11, 16, 15, 0);
const once = (saat) => new Date(SIMDI.getTime() - saat * 3600000).toISOString();
const durum = (hc, gunler = {}) => ({ profil: {}, gunler, hc: hc && { bagli: true, ...hc } });
const G = (n) => gunEkle(anahtar(SIMDI), -n);

test('Y8a: eşitleme 24 saatten eskiyse uyarı; tam 24 saatte ve yenide yok', () => {
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(1) }), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(24) }), SIMDI), null);
  assert.deepEqual(calc.eskiEsitleme(durum({ sonSenk: once(30) }), SIMDI), { zaman: once(30), saat: 30 });
});

test('Y8a: bağlı değilse, hiç eşitlenmediyse, adım okuma kapalıysa ya da adım elle giriliyorsa uyarı yok', () => {
  assert.equal(calc.eskiEsitleme(durum(null), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ bagli: false, sonSenk: once(90) }), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({}), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(90), oku: { adim: false } }), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(90) }, { [G(0)]: { adim: 4000 } }), SIMDI), null, 'bugün elle');
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(90) }, { [G(1)]: { adim: 4000 }, [G(3)]: { adim: 5000, adimKaynak: 'hc' } }), SIMDI), null, 'dün elle');
  assert.ok(calc.eskiEsitleme(durum({ sonSenk: once(90) }, { [G(3)]: { adim: 5000, adimKaynak: 'hc' }, [G(5)]: { adim: 4000 } }), SIMDI), 'son adım Health Connect\'ten');
});

test('Y8a: işaretin erişilebilir adı var ve sorun giderme kartlarını açar', async () => {
  const b = oku('js/views/bugun.js');
  assert.match(b, /class="esit-uyari" data-hikaye="rehber-esitleme" aria-label=/);
  const { konular } = await import('../js/hikayeler.js');
  const k = konular()['rehber-esitleme'];
  assert.equal(k.tur, 'rehber');
  assert.deepEqual(k.kartlar.map((x) => x.eylem?.yonlendir || typeof x.eylem?.calistir), ['function', 'healthSync', 'pil']);
});
