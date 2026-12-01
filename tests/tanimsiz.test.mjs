// Tanımsız tanımlayıcı taraması (tools/tanimsiz.mjs): uygulama dosyalarında içe aktarılmayı unutulan ad kalmasın.
// Koordinatör denetimi (30 Kasım): haftalikEkran.js gunlukSodyumSiniri'ni içe aktarmıyordu; birim testleri arayüz yolunu
// kapsamadığı için yakalanmamıştı. Bu test o sınıf hatayı bütün js/ ve sw.js'te yakalar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tara, projeyiTara } from '../tools/tanimsiz.mjs';

const adlar = (k) => tara(k).map((x) => x.ad);

test('tarama: içe aktarılmayan işlev yakalanır; bildirilen, içe aktarılan ve yerleşik adlar geçer', () => {
  assert.deepEqual(adlar(`import { plan } from './calc.js';\nexport function f(s) { return plan(s) + gunlukSodyumSiniri(s.profil); }`), ['gunlukSodyumSiniri']);
  assert.deepEqual(adlar(`import { plan, gunlukSodyumSiniri } from './calc.js';\nexport const f = (s) => plan(s) + gunlukSodyumSiniri(s.profil) + Math.max(1, 2);`), []);
  assert.deepEqual(adlar(`import * as m from './a.js'; import b, { c as d } from './b.js'; m.x(b, d);`), []);
});

test('tarama: özellik, nesne anahtarı, dize, şablon metni, yorum ve düzenli ifade başvuru sayılmaz', () => {
  const k = `
    const o = { anahtar: 1, ic: { derin: 2 } }; o.yok.daha?.olmayan;
    // yorumdaki tanimsizAd
    /* blok yorum tanimsizIki */
    const d = 'dizedeki tanimsizUc', r = /tanimsizDort\\/x/g, sb = \`metin tanimsizBes \${o.anahtar}\`;
    const b = 10 / 2 / 5;
    export { o, d, r, sb, b };`;
  assert.deepEqual(adlar(k), []);
  // Şablon dizesinin ${…} içi başvurudur
  assert.deepEqual(adlar('export const h = (x) => `<b>${x} ${tanimsizIfade}</b>`;'), ['tanimsizIfade']);
  // Üçlü işleçte iki noktadan önceki ad başvurudur
  assert.deepEqual(adlar('export const f = (a) => a ? tanimsizUclu : 0;'), ['tanimsizUclu']);
});

test('tarama: yapı bozma, çoklu bildirim, parametre, catch, sınıf ve yöntem tanımları bildirim sayılır', () => {
  const k = `
    const { a, b: c, ...d } = x0(), [e, , f = 1] = [1, 2], g = 1, h = (i, { j }) => i + j;
    let ilk, ikinci; ilk = ikinci = 1;
    function k(l, m = l) { try { return l + m; } catch (hata) { return hata; } }
    class N { yontem(p) { return p; } static s() {} }
    const nesne = { metot(q) { return q; }, kisa };
    for (const [r, t] of Object.entries({})) console.log(r, t);
    export { a, c, d, e, f, g, h, k, N, nesne, ilk };`;
  assert.deepEqual(adlar(k), ['x0', 'kisa']);
});

test('proje: js/ ve sw.js içinde tanımsız başvuru yok', async () => {
  const sonuc = await projeyiTara();
  assert.deepEqual(sonuc, {}, Object.entries(sonuc).map(([d, b]) => `${d}: ${b.map((x) => `${x.ad} (${x.satir})`).join(', ')}`).join('\n'));
});
