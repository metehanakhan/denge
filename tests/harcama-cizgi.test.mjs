// Y-04: "Gerçek harcaman" kartının haftalık çizgisi. Yapay veri, sabit gün.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.location ??= { hash: '#/ilerleme', search: '', href: 'http://yerel/#/ilerleme' };
globalThis.navigator ??= {};
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const G = await import('../js/ilerlemeGrafik.js');
const B = anahtar();
function kur(gunSay, { her = 1, saglik = {} } = {}) {
  store.guncelle((s) => {
    Object.assign(s.profil, { cinsiyet: 'e', yas: 35, boy: 181, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, kurulum: true, saglik, sonTdee: null });
    s.gunler = {}; s.tarti = []; s.kontroller = [];
    for (let i = gunSay; i >= 1; i--) {
      const a = gunEkle(B, -i);
      if (i % her === 0) { gun(a).ogun.kahvalti = [{ id: 'x' + i, ad: 'Örnek', k: 2200, p: 120, c: 200, f: 60, l: 20, s: 1500 }]; gun(a).tamam = true; }
      s.tarti.push({ t: a, kg: Math.round((114 - 0.1 * (gunSay - i)) * 100) / 100 });
    }
    s.profil.kilo = s.tarti.at(-1).kg;
  });
}

test('haftalık noktalar 7 gün arayla; son nokta kartın sayısıyla aynı', () => {
  kur(90);
  const l = calc.harcamaHaftalari(B), u = calc.uyarlanabilirHam(B);
  assert.ok(l.length >= 5 && l.length <= calc.HARCAMA_CIZGI.hafta, String(l.length));
  assert.equal(l.at(-1).t, gunEkle(B, -1));
  assert.equal(l.at(-1).y, u.tdee);
  assert.equal(l.at(-1).sd, u.tdee_sd);
  l.slice(1).forEach((p, i) => assert.equal(p.t, gunEkle(l[i].t, 7)));
  assert.ok(l.every((p) => p.sd < 220), 'güveni düşük hafta yok');
  assert.ok(l[0].t >= gunEkle(B, -90 + 14), 'ilk 14 gün (su dalgası) yok');
});

test('yeterli veri yoksa boş: kısa geçmiş, seyrek kayıt, kayıt modu, tartısız', () => {
  kur(20); assert.deepEqual(calc.harcamaHaftalari(B), []);
  kur(60, { her: 12 }); assert.deepEqual(calc.harcamaHaftalari(B), []);
  kur(90, { saglik: { hamile: true } }); assert.deepEqual(calc.harcamaHaftalari(B), []);
  store.guncelle((s) => { s.tarti = []; s.profil.saglik = {}; }); assert.deepEqual(calc.harcamaHaftalari(B), []);
});

test('çizim: nokta sayısı, yuvarlak eksen, en az 200 kcal aralık, dokunma ve ekran okuyucu özeti', () => {
  const noktalar = [2840, 2850, 2835, 2820].map((y, i) => ({ t: `2026-11-${String(2 + i * 7).padStart(2, '0')}`, y, sd: 90 }));
  const svg = G.harcamaCizgisi({ noktalar, genislik: 296 });
  assert.ok(!/NaN|undefined/.test(svg));
  assert.equal((svg.match(/class="hrc-nokta/g) || []).length, 4);
  assert.equal((svg.match(/class="g-isabet"/g) || []).length, 4);
  const y = [...svg.matchAll(/<text class="ilg-y"[^>]*>([^<]+)</g)].map((m) => Number(m[1].replace('.', '')));
  assert.ok(y.length === 3 && y.every((v) => v % 100 === 0) && Math.max(...y) - Math.min(...y) >= 200, `${y}`);
  assert.match(svg, /aria-label="Haftalık harcama, son 4 hafta: ilk 2\.840 kcal, şimdi 2\.820 kcal"/);
  assert.match(svg, /data-deger="2\.850 kcal" data-durum="± 90 kcal"/);
  assert.equal(G.harcamaCizgisi({ noktalar: noktalar.slice(0, 1) }), '');
});

test('kart: grafik yalnız Kilo sekmesinde ve öğrenilmiş harcamada', async () => {
  const V = await import('../js/views/ilerleme.js');
  const ciz = () => { store.sessiz((s) => { s.ilerlemeSekme = 'kilo'; }); const kok = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] }; try { V.render(kok); } catch (e) { if (!kok.innerHTML) throw e; } return kok.innerHTML; };
  store.sessiz((s) => { s.profil.kurulum = false; });
  kur(90); store.sessiz((s) => { s.profil.kurulum = false; });
  assert.match(ciz(), /data-harcama-grafik/);
  kur(12); store.sessiz((s) => { s.profil.kurulum = false; });
  assert.doesNotMatch(ciz(), /data-harcama-grafik/);
});
