// Sayım kartı, gerçek tarayıcıda (26 Aralık): sayılar listeyle aynı, kart 360 px içinde, rafa dokununca o raf açılır. Chrome yoksa atlanır.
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
import { writeFileSync } from 'node:fs';
const KART = "[...document.querySelectorAll('.mb-w-sy')].at(-1)";
const olana = async (kosul, ad) => { for (let i = 0; i < 120; i++) { if (await js(`return !!(${kosul})`)) return; await bekle(100); } assert.fail(ad); };
const sor = async (m) => { const n = await js("return document.querySelectorAll('.mb-w-sy').length"); await js(`const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(m)}; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); return 1;`); await olana(`document.querySelectorAll('.mb-w-sy').length > ${n}`, `${m}: kart gelmedi`); await bekle(1500); await js(`for (const g of ${KART}.querySelectorAll('img')) g.loading = 'eager'; return 1;`); await olana(`[...${KART}.querySelectorAll('img')].every((g) => g.complete && g.naturalWidth > 0)`, `${m}: resimler`); };
const icinde = () => js(`const k = ${KART}; const r = k.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && [...k.querySelectorAll('*')].every((e) => e.getBoundingClientRect().right <= r.right + 1);`);
const cek = async (ad) => { if (process.env.C) writeFileSync(`${process.env.C}/${ad}.png`, await t.goruntu()); };
test('kaç ürün var: sayılar listeyle aynı, kart sığar, raf açılır', { skip: atla, timeout: 150000 }, async () => {
  await sor('kaç ürün var'); assert.equal(await icinde(), true, 'kart 360 px içinde'); await cek('genel');
  const S = await js("const m = await import('/js/mebraSayim.js'); const F = await import('/js/foods.js'); const s = m.sayimlar(); return { ...s, liste: F.FOODS.length };");
  const n = (x) => Number(String(x).replace(/\D/g, '')); const yazi = await js(`return ${KART}.querySelector('.mbk-soz b').textContent`); assert.equal(n(yazi), S.toplam); assert.equal(S.yemek + S.market, S.toplam); assert.ok(S.toplam > 6000, `${S.toplam} / ${S.liste}`);
  await sor('kaç tatlı var?'); assert.equal(await icinde(), true, 'raf kartı 360 px içinde'); await cek('tatli');
  await js(`[...${KART}.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Rafı aç').click(); return 1;`); await bekle(1500); await cek('raf'); assert.match(await js('return document.body.innerText'), /Yemek ekle/); assert.deepEqual(t.hatalar, []);
});
