// Öğün seçimi (17 Aralık, kullanıcı isteği: "akşam mı sabah mı seçince o günün o kısmına yazılsın"), gerçek tarayıcıda.
// Hata: tarifli yemeğin ayrıntı sayfasında öğün seçici sayfanın en altındaydı (390×844'te y≈1800 px) ve yapışkan düğme
// yalnız "Öğüne ekle" diyordu; kullanıcı seçiciyi görmeden saatin tahmin ettiği öğüne yazıyordu. Akşam 18'de başlıyordu
// (17.30'daki akşam yemeği ara öğüne). Düzeltme: seçici yapışkan altta, düğme "Akşam yemeğine ekle"; saat aralığı tek yerde.
// Yapay profil (tools/profiller.mjs 'demo'). Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git, cdp;
let n = 0;
// Saat sabit: her testte yeniden yüklenen sayfaya (Page.addScriptToEvaluateOnNewDocument) window.__saat ile verilir
const SAAT_BETIGI = `(() => { const G = Date; const h = +(sessionStorage.getItem('test-saat') || 9), d = new G();
  const fark = new G(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round((h % 1) * 60), 0).getTime() - G.now();
  class S extends G { constructor(...a) { if (a.length) super(...a); else super(G.now() + fark); } static now() { return G.now() + fark; } }
  globalThis.Date = S; })();`;
before(async () => {
  if (atla) return;
  t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1 });
  ({ js, git, cdp } = t);
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: SAAT_BETIGI });
});
after(async () => { await t?.kapat(); });

async function hazirla(saat) {
  await git(`/?h=${++n}#/daha`);
  await js(`sessionStorage.setItem('test-saat', '${saat}'); return 1;`);
  await git(`/?h=${++n}#/daha`);
  await profilYukle(js, 'demo', 'koyu');
  await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { const g = s.gunler[anahtar()]; if (g) g.ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; }); return 1;`);
  await git(`/?c=${++n}#/bugun`);
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector('.kalori-gosterge')`)); i++) await bekle(100);
}
const sonSayfa = `[...document.querySelectorAll('.sayfa')].pop()`;
const tikla = (sec) => js(`const e = ${sonSayfa}.querySelector(${JSON.stringify(sec)}); if (!e) return false; e.click(); return true;`);
const kayitlar = () => js(`const { store, anahtar } = await import('/js/store.js'); const g = store.get().gunler[anahtar()]; return Object.fromEntries(Object.entries(g.ogun).map(([k, v]) => [k, v.map((x) => x.fid)]));`);
const seciliOgun = () => js(`return [...${sonSayfa}.querySelectorAll('[data-ogun][aria-pressed="true"]')].map((x) => x.dataset.ogun)`);
async function yemekAc(ogun) {
  await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar()${ogun ? `, ogun: '${ogun}'` : ''} }); return 1;`);
  await bekle(400);
}
async function araVeSec(sorgu, id) {
  await js(`const i = ${sonSayfa}.querySelector('[data-ara]'); i.value = ${JSON.stringify(sorgu)}; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;`);
  await bekle(350);
  let var1 = false; for (let i = 0; i < 50 && !(var1 = await tikla(`[data-liste] [data-besin="${id}"]`)); i++) await bekle(100); // yavaş makinede liste geç gelebilir
  assert.ok(var1, `${sorgu}: ${id} listede`);
  for (let i = 0; i < 30 && !(await js(`return !!${sonSayfa}.querySelector('[data-kaydet]')`)); i++) await bekle(100);
  // Alttan kayan açılış animasyonu bitsin (ölçüm ondan sonra)
  // Açılış bir sonraki karede başlar: yavaş makinede kare gecikirse animasyon listesi boş gelir, ölçüm sayfa kayarken yapılırdı
  for (let i = 0; i < 30 && !(await js(`return !!${sonSayfa}.closest('.sayfa-arka.acik')`)); i++) await bekle(50);
  await js(`await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return 1;`);
  await js(`await Promise.all(${sonSayfa}.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))); return 1;`);
  await bekle(150);
}

test('saate göre varsayılan öğün: 09.15 kahvaltı, 13.00 öğle, 16.30 ara, 17.30 akşam, 23.30 ara', { skip: atla, timeout: 90000 }, async () => {
  for (const [saat, beklenen] of [[9.25, 'kahvalti'], [13, 'ogle'], [16.5, 'ara'], [17.5, 'aksam'], [23.5, 'ara']]) {
    await hazirla(saat);
    await yemekAc();
    assert.deepEqual(await seciliOgun(), [beklenen], `saat ${saat}`);
  }
});

test('ayrıntı sayfası: seçilen öğün yapışkan altta görünür, düğme öğünü söyler ve kayıt o öğüne yazılır', { skip: atla, timeout: 90000 }, async () => {
  await hazirla(9.25);
  await yemekAc();
  assert.ok(await tikla('.ye-ust [data-ogun="aksam"]'));
  await araVeSec('mercimek çorbası', 'mercimek-corbasi');
  const d = await js(`const s = ${sonSayfa}; const og = s.querySelector('.ogun-secici'), k = s.querySelector('[data-kaydet]'), r = og.getBoundingClientRect();
    return { ayrinti: s.classList.contains('besin-ayrinti'), ust: r.top, alt: r.bottom, pencere: innerHeight, yazi: k.textContent.trim(), secili: og.querySelector('[aria-pressed="true"]').dataset.ogun };`);
  assert.ok(d.ayrinti, 'tarifli yemek ayrıntı sayfasıyla açılır');
  assert.equal(d.secili, 'aksam', 'yemek seçicide seçilen öğün taşınır');
  assert.ok(d.ust >= 0 && d.alt <= d.pencere, `öğün seçici ekranda (${d.ust}–${d.alt} / ${d.pencere})`);
  assert.match(d.yazi, /^Akşam yemeğine ekle \(\d+ kcal\)$/);
  assert.ok(await tikla('.ogun-secici [data-ogun="ogle"]'));
  assert.match(await js(`return ${sonSayfa}.querySelector('[data-kaydet]').textContent.trim()`), /^Öğle yemeğine ekle/);
  assert.ok(await tikla('[data-kaydet]')); await bekle(400);
  assert.deepEqual(await kayitlar(), { kahvalti: [], ogle: ['mercimek-corbasi'], aksam: [], ara: [] });
});

test('porsiyon sayfası, tek satır ve listedeki +: seçilen öğüne yazılır, düğme öğünü söyler', { skip: atla, timeout: 90000 }, async () => {
  await hazirla(13);
  // Bugün'deki "Akşam ekle" (+) düğmesi
  assert.ok(await js(`const b = document.querySelector('[data-yemek-ekle][data-ogun="aksam"]'); b.click(); return !!b;`));
  await bekle(400);
  assert.deepEqual(await seciliOgun(), ['aksam']);
  await araVeSec('çay', 'cay-sekersiz');
  const sayfaTur = await js(`return ${sonSayfa}.classList.contains('besin-ayrinti') ? 'ayrinti' : 'porsiyon'`);
  assert.match(await js(`return ${sonSayfa}.querySelector('[data-kaydet]').textContent.trim()`), /^Akşam yemeğine ekle/, sayfaTur);
  assert.ok(await tikla('[data-ogun="ara"]'));
  assert.match(await js(`return ${sonSayfa}.querySelector('[data-kaydet]').textContent.trim()`), /^Ara öğüne ekle/);
  assert.ok(await tikla('[data-kaydet]')); await bekle(400);
  // Tek satır: seçicide Kahvaltı seçilip "2 yumurta, 1 simit"
  await js(`[...document.querySelectorAll('.sayfa')].forEach((s) => s.querySelector('[data-kapat], .sayfa-kapat')?.click()); return 1;`); await bekle(300);
  await yemekAc('aksam');
  assert.ok(await tikla('.ye-ust [data-ogun="kahvalti"]'));
  assert.ok(await tikla('[data-tek-ac]'));
  await js(`${sonSayfa}.querySelector('[data-tek]').value = '2 yumurta, 1 simit'; return 1;`);
  assert.ok(await tikla('[data-ayir]')); await bekle(200);
  assert.match(await js(`return ${sonSayfa}.querySelector('[data-onay-ekle]').textContent.trim()`), /^Kahvaltıya ekle, \d+ kcal$/);
  assert.ok(await tikla('[data-onay-ekle]')); await bekle(300);
  // Listedeki "+" (varsayılan porsiyon, tek dokunuş): seçicide Öğle seçiliyken öğleye yazılır
  await js(`[...document.querySelectorAll('.sayfa')].forEach((s) => s.querySelector('[data-kapat], .sayfa-kapat')?.click()); return 1;`); await bekle(300);
  await yemekAc('aksam');
  assert.ok(await tikla('.ye-ust [data-ogun="ogle"]'));
  await js(`const i = ${sonSayfa}.querySelector('[data-ara]'); i.value = 'elma'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;`); await bekle(350);
  assert.ok(await tikla('[data-tek-dokun="elma"]'), 'elma satırında + var'); await bekle(300);
  const k = await kayitlar();
  assert.deepEqual(k.ara, ['cay-sekersiz']);
  assert.deepEqual(k.kahvalti, ['haslanmis-yumurta', 'simit']);
  assert.deepEqual([k.ogle, k.aksam], [['elma'], []]);
});
