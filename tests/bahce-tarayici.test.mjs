// Bahçem gerçek tarayıcıda: açılırken gelen kayıt kaybolmaz, her bitki kendi evresinde çizilir, evre sayfası (js/bahceEkran.js, js/bahceKatman.js). Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 740, olcek: 1 }); js = t.js; }); after(async () => { await t?.kapat(); });
const bas = (s) => js(`document.querySelector(${JSON.stringify(s)}).click(); return 1;`);
const kur = async (enCok, gorulen) => { await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'acik');
  await js(`const { store, gunEkle, anahtar } = await import('/js/store.js'); const b = anahtar(); store.guncelle((s) => { s.gunler = {}; (s.saglikVeri ??= {}).uyku = []; for (let i = 0; i < 20; i++) s.gunler[gunEkle(b, -i)] = { ogun: { kahvalti: [], ogle: i ? [{ id: 'mercimek-corbasi', p: 0, m: 1 }] : [], aksam: [], ara: [] }, su: i ? 1250 : 0, adim: 0, hareket: [] }; s.bahce = { enCok: ${enCok}, gorulen: ${gorulen} }; }); return 1;`);
  await t.git(`/?k=${Math.random()}#/daha`); await bekle(600); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return 1;"); };
// Sahnedeki her çizim, bitkinin o anki bakımının çizimiyle aynı mı (geçici kimlikler dışında)
const YANLIS = `const { store, anahtar } = await import('/js/store.js'), { bahceDurumu } = await import('/js/bahce.js'), { bitkiCiz } = await import('/js/bahceTur.js'), { isikSaati } = await import('/js/bahceCizim.js');
  const sil = (x) => x.replace(/(id="|url\\((?:&quot;)?#|href="#)[^")&]*/g, '$1'), d = bahceDurumu(store.get(), anahtar()), isik = isikSaati(new Date().getHours()), e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  return [d.toplam, d.bitkiler.filter((b) => { e.innerHTML = bitkiCiz(b.tur, b.bakim, isik, 'on'); return sil(document.querySelector('[data-bitki="' + b.i + '"] .bh-bitki')?.innerHTML ?? '') !== sil(e.innerHTML); }).map((b) => b.tur)];`;

test('Bahçem açılırken yazılan su kaybolmaz: bütün bitkiler son bakımıyla çizilir', { skip: atla, timeout: 90000 }, async () => {
  await kur(10, 999); const once = await js("const { store, anahtar } = await import('/js/store.js'); return (await import('/js/bahce.js')).bahceDurumu(store.get(), anahtar()).toplam;");
  assert.ok(once > 10, `${once}`);
  await js("await (await import('/js/bahceEkran.js')).bahceAc(); const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.gunler[anahtar()].su = 1500; }); return 1;"); await bekle(4500);
  const [toplam, yanlis] = await js(YANLIS); assert.equal(toplam, once + 1); assert.deepEqual(yanlis, []);
  assert.equal(await js("return document.querySelectorAll('.bh-kat .bh-yer').length"), 12);
  assert.equal(await js("return document.querySelectorAll('.bh-damla .dolu').length"), toplam % 8);
});
test('evre sayfası bugünkü evreye kadar açılır; ulaşılmayan evre gölge, eski evreye dönülür', { skip: atla, timeout: 90000 }, async () => {
  await bas('.bh-sirada'); await bekle(4600);
  const [ad, acik, golge, bos] = await js("const k = document.querySelector('.bh-evre-kat'); return [k.querySelector('[data-evre-adi]').textContent, k.querySelectorAll('.bh-evreler button:not([disabled])').length, k.querySelectorAll('.bh-evreler .golge[disabled]').length, k.querySelectorAll('.bh-evreler img:not([src])').length];");
  const bakim = await js("return document.querySelectorAll('.bh-damla .dolu').length"); assert.equal(acik, bakim + 1); assert.equal(golge, 8 - bakim); assert.equal(bos, 0);
  assert.equal(ad, await js("return document.querySelector('.bh-adlar em').textContent"));
  await bas('.bh-evreler [data-b="0"]'); await bekle(3900); assert.equal(await js("return document.querySelector('.bh-evreler [aria-pressed=\"true\"]').dataset.b"), '0');
  assert.equal(await js("const e = document.querySelector('.bh-evre-kat'); return e.scrollWidth <= e.clientWidth"), true); assert.equal(t.hatalar.length, 0, t.hatalar[0]);
});
test('ayın sahnesi resim olarak da çizilir: on iki ay', { skip: atla, timeout: 90000 }, async () => {
  assert.deepEqual(await js("const { resimAdresi } = await import('/js/bahceKatman.js'), { aySahnesi } = await import('/js/hikayemCizim.js'), kotu = []; for (let ay = 0; ay < 12; ay++) { const i = new Image(); i.src = resimAdresi('deneme|' + ay, () => aySahnesi(ay, { kesit: '60 260 300 380' })); await i.decode().catch(() => kotu.push(ay)); if (!i.naturalWidth && !kotu.includes(ay)) kotu.push(ay); } return kotu;"), []);
});
test('Bitkilerim: bütün tür, konuk ve biten bahçe resimleri boş kalmadan dolar, sahne açıkken de rafta da', { skip: atla, timeout: 90000 }, async () => {
  await kur(100, 999); await js("await (await import('/js/bahceEkran.js')).bahceAc(); return 1;"); await bekle(1200); await bas('.bh-kat [data-bitkiler]');
  const BOS = "return [...document.querySelectorAll('.bh-bitkiler canvas')].map((c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v));";
  let l = []; for (let i = 0; i < 40 && (l.length < 20 || l.includes(false)); i++) { await bekle(300); l = await js(BOS); }
  assert.equal(l.length, 14 + 5 + 1); assert.equal(l.includes(false), false, `${l}`);
  assert.equal(await js("const e = document.querySelector('.bh-bitkiler .tt-kaydir'); return e.scrollWidth <= e.clientWidth"), true); assert.equal(t.hatalar.length, 0, t.hatalar[0]);
});
