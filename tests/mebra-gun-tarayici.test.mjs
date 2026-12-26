// Bütün gün tek cümlede, gerçek tarayıcıda (26 Aralık): resimli kart, onaysız yazma yok, Kaydet yazar, Geri al hepsini döndürür. Chrome yoksa atlanır.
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
const ONUN = 'bugün kahvaltıda 2 yumurta yedim 2 dşlim kepek ekmeği öğlen 1 fincan filtre kahve içtim gün içinde 3 litre su içtim öğlen yemeği Tavuk pilav yedim 1.5 porsiyon akşam yemeği domates çorbası Beğendili tavuk sote yedim yaprak sarması yedim 3 adet 1 dilim pasta yedim';
const KART = "[...document.querySelectorAll('.mb-w-gk')].at(-1)";
const olana = async (kosul, ad) => { for (let i = 0; i < 100; i++) { if (await js(`return !!(${kosul})`)) return; await bekle(100); } assert.fail(ad); };
const gunu = () => js("const { store, anahtar } = await import('/js/store.js'); const g = store.get().gunler[anahtar()] || {}; return { su: g.su || 0, ogun: JSON.stringify(g.ogun || {}), sayi: Object.values(g.ogun || {}).flat().length };");
const bas = (metin) => js(`const d = [...${KART}.querySelectorAll('.mb-gk-alt button')].find((x) => x.textContent.trim() === ${JSON.stringify(metin)}); d.click(); return true;`);
test('uzun gün cümlesi: resimli kart taşmaz, Kaydet olmadan yazılmaz, Geri al günü aynen döndürür', { skip: atla, timeout: 120000 }, async () => {
  const once = await gunu();
  await js(`const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(ONUN)}; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); return 1;`);
  await olana(KART, 'gün kartı gelmedi'); await olana(`${KART}.querySelectorAll('.mb-gk-foto').length >= 8`, 'sekiz yemeğin resmi');
  await js(`for (const g of ${KART}.querySelectorAll('img')) g.loading = 'eager'; return 1;`); await olana(`[...${KART}.querySelectorAll('img')].length >= 8 && [...${KART}.querySelectorAll('img')].every((g) => g.complete && g.naturalWidth > 0)`, 'resimler yüklendi');
  assert.deepEqual(await js(`return [...${KART}.querySelectorAll('.mb-gk-ogun b')].map((x) => x.textContent)`), ['Kahvaltı', 'Öğle', 'Akşam']); assert.match(await js(`return ${KART}.textContent`), /Su.*3 L/s);
  assert.equal(await js(`const k = ${KART}; const r = k.getBoundingClientRect(); return r.right <= innerWidth && [...k.querySelectorAll('.mb-gk-satir *, .mb-gk-alt *')].every((e) => e.getBoundingClientRect().right <= r.right + 1);`), true, 'kart 360 px içinde');
  assert.deepEqual(await gunu(), once, 'Kaydet olmadan yazılmaz');
  await bas('Kaydet'); await olana(`${KART}.dataset.durum === 'uygulandi'`, 'kaydedildi'); const yeni = await gunu(); assert.equal(yeni.sayi, once.sayi + 8); assert.ok(yeni.su >= 3000);
  await bas('Geri al'); await olana(`${KART}.dataset.durum === 'geriAlindi'`, 'geri alındı'); assert.deepEqual(await gunu(), once, 'gün aynen döndü'); assert.deepEqual(t.hatalar, []);
});
