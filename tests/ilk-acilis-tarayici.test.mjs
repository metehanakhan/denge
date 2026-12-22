// İlk açılış turu, gerçek tarayıcıda: sınır dışı elle giriş, telefonun geri tuşu, yarıda dönüş ve baştan başlama, ilk günden
// ilk öğüne geçiş, ilk günden ana ekrana geçiş. Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { kurulumuGec } from '../tools/kurulum-gec.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const ayar = { skip: chromeVar ? false : 'Chrome/Edge yok', timeout: 90000 };
let t, js, git, n = 0;
before(async () => { if (!chromeVar) return; t = await tarayiciAc({ genislik: 360, yukseklik: 640, olcek: 1 }); ({ js, git } = t); });
after(async () => { await t?.kapat(); });

const ekran = () => js(`return [...(document.querySelector('.kurulum')?.classList || [])].find((c) => c.startsWith('k-') && !c.startsWith('k-gir'))?.slice(2) || null`);
const olana = async (f, beklenen, sure = 5000) => { let v; for (let i = 0; i < sure / 100; i++) { v = await f(); if (v === beklenen) return v; await bekle(100); } return v; };
const gec = (d) => kurulumuGec({ js, bekle }, d);
const tikla = (s) => js(`document.querySelector(${JSON.stringify(s)}).click()`);
const taslak = () => js("return JSON.parse(localStorage.getItem('denge.kurulum') || '{}').t || null");
async function basla() {
  await git(`/?s=${++n}`);
  await js("const { store } = await import('/js/store.js'); store.sifirla(); localStorage.clear(); await new Promise((r) => setTimeout(r, 200));");
  await git(`/?k=${++n}#/`);
  assert.equal(await olana(ekran, 'hosgeldin'), 'hosgeldin');
}
const elleYaz = (id, v) => js(`const g = document.querySelector('#${id}'); if (g.closest('.ct-girdi').hidden) document.querySelector('[data-ct-elle]').click(); g.value = '${v}'; g.dispatchEvent(new Event('input', { bubbles: true }));`);

test('17 yazan 35 yaşla geçmez; neden alanın altında yazar, 18 yazınca geçer', ayar, async () => {
  await basla(); await gec({ dur: 'cinsiyet' }); await olana(ekran, 'yas');
  await elleYaz('k-yas', 17); await tikla('[data-ileri]'); await bekle(700);
  assert.equal(await ekran(), 'yas');
  assert.match(await js("return document.querySelector('.alan-hata')?.textContent || ''"), /18 yaş ve üstü/);
  await elleYaz('k-yas', 18); await tikla('[data-ileri]');
  assert.equal(await olana(ekran, 'boy'), 'boy');
  assert.equal((await taslak()).yas, 18);
});

test('sağlık: cevap verilmeden geçilmez; küçük telefonda düğme önce listenin sonunu gösterir; hamilelik satırı ekranda', ayar, async () => {
  await basla(); await gec({ dur: 'kilo', cins: 'k', kilo: 72, boy: 165 }); await olana(ekran, 'saglik'); await bekle(500);
  const dugme = () => js("const d = document.querySelector('.kurulum [data-ileri]'); return d.textContent + (d.disabled ? ' kapalı' : '')");
  const gorunur = (s) => js(`const r = document.querySelector('${s}').getBoundingClientRect(), d = document.querySelector('.kurulum [data-ileri]').getBoundingClientRect(); return r.top > 0 && r.bottom <= d.top`);
  assert.equal(await gorunur('[data-saglik="hamile"]'), true, 'kaydırmadan görünür');
  assert.equal(await dugme(), 'Listenin devamı');
  await tikla('[data-ileri]');
  assert.equal(await olana(dugme, 'Devam kapalı'), 'Devam kapalı');
  assert.equal(await gorunur('[data-saglik-yok]'), true);
  assert.equal(await ekran(), 'saglik');
  await tikla('[data-saglik="tansiyon"]'); assert.equal(await dugme(), 'Devam');
  await tikla('[data-saglik="tansiyon"]'); assert.equal(await dugme(), 'Devam kapalı');
  await tikla('[data-saglik-yok]'); assert.equal(await dugme(), 'Devam');
  await tikla('[data-ileri]'); assert.equal(await olana(ekran, 'hedef'), 'hedef');
});

test('telefonun geri tuşu bir önceki soruya döner, cevap durur; karşılamada kurulumdan atmaz', ayar, async () => {
  await basla(); await gec({ dur: 'boy' }); await olana(ekran, 'kilo');
  await js('history.back()'); assert.equal(await olana(ekran, 'boy'), 'boy'); await bekle(300);
  await js('history.back()'); assert.equal(await olana(ekran, 'yas'), 'yas'); await bekle(300);
  assert.equal((await taslak()).boy, 181);
  for (const e of ['cinsiyet', 'ad', 'hosgeldin']) { await js('history.back()'); assert.equal(await olana(ekran, e), e); await bekle(300); }
  await js('history.back()'); await bekle(500);
  assert.equal(await ekran(), 'hosgeldin', 'ilk basış yalnız çıkışı sorar');
});

test('yarıda bırakılan kurulum kaldığı yerden sürer; "Baştan başla" karşılamaya döner', ayar, async () => {
  await basla(); await gec({ dur: 'yas' }); await olana(ekran, 'boy');
  await git(`/?y=${++n}#/`); assert.equal(await olana(ekran, 'boy'), 'boy');
  assert.equal(await js("return !!document.querySelector('.k-donus')"), true);
  await tikla('[data-ileri]'); assert.equal(await olana(ekran, 'kilo'), 'kilo');
  assert.equal(await js("return !!document.querySelector('.k-donus')"), false, 'ilerleyince not kalkar');
  await git(`/?y=${++n}#/`); await olana(ekran, 'kilo'); await tikla('[data-bastan]');
  assert.equal(await olana(ekran, 'hosgeldin'), 'hosgeldin');
  assert.equal(await taslak(), null);
});

test('kurulum bitince ikinci karşılama yok: ilk gün ekranı; "İlk öğünümü yaz" öğün eklemeyi açar', ayar, async () => {
  await basla(); await gec({ hedef: 88 });
  const acik = () => js("return !!document.querySelector('.sayfa-arka:not(.kapaniyor) .ilkgun-sayfa')");
  assert.equal(await olana(acik, true), true);
  assert.equal(await js("return !!document.querySelector('.hikaye')"), false);
  const tabani = await js("const b = document.querySelector('.ig-eylem').getBoundingClientRect(); return b.bottom <= innerHeight + 1");
  assert.ok(tabani, 'düğmeler 360×640 ekranda görünür');
  await tikla('[data-ilkgun-yaz]');
  assert.equal(await olana(() => js("return location.hash.startsWith('#/ogunler') && !!document.querySelector('.sayfa-arka:not(.kapaniyor) [data-ara]')"), true), true);
  assert.equal(await acik(), false);
});

test('"Önce ana ekrana bakayım": Bugün açılır, iki balonluk tanıtım gelir; ekran bir daha çıkmaz', ayar, async () => {
  await basla(); await gec({});
  assert.equal(await olana(() => js("return !!document.querySelector('[data-ilkgun-sonra]')"), true), true);
  await tikla('[data-ilkgun-sonra]');
  assert.equal(await olana(() => js("return !!document.querySelector('.tur-kok:not(.kapaniyor)')"), true), true);
  await git(`/?z=${++n}#/bugun`); await bekle(1500);
  assert.equal(await js("return !!document.querySelector('.ilkgun-sayfa')"), false);
});

test('ad: klavye açıkken soru, kart ve Devam birlikte görünür; kart selam verir; uzun ad taşmaz; "ileri" tuşu geçirir', ayar, async () => {
  await basla(); await tikla('[data-ileri]'); await olana(ekran, 'ad'); await bekle(500);
  assert.equal(await js("return document.activeElement?.id === 'k-ad'"), false, 'klavye kendiliğinden açılmaz');
  const yaz = (v) => js(`const g = document.querySelector('#k-ad'); g.focus(); g.value = ${JSON.stringify(v)}; g.dispatchEvent(new Event('input', { bubbles: true }));`);
  try {
    await yaz('Deniz');
    for (const [g, y] of [[360, 340], [390, 510]]) {
      await t.boyut(g, y, 1, true); await bekle(500);
      const r = await js(`const q = (s) => document.querySelector(s).getBoundingClientRect(), s = q('.k-soru'), k = q('.k-adkart'), d = q('.kurulum [data-ileri]');
        return { ust: s.top, kart: k.bottom, devam: d.top, dip: d.bottom, boy: innerHeight, yatay: document.documentElement.scrollWidth - innerWidth, selam: getComputedStyle(document.querySelector('.k-adkart-selam')).opacity };`);
      assert.ok(r.ust >= 0 && r.kart <= r.devam && r.dip <= r.boy && r.yatay <= 0, `${g}×${y}: ${JSON.stringify(r)}`);
      assert.equal(r.selam, '1');
    }
    await yaz('Abdurrahmancan Alp'); await bekle(200);
    assert.equal(await js("const g = document.querySelector('#k-ad'); return g.scrollWidth <= g.clientWidth + 1"), true, '18 harf tek satıra sığar');
  } finally { await t.boyut(360, 640, 1, true); }
  await js("document.querySelector('#k-ad').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))");
  assert.equal(await olana(ekran, 'cinsiyet'), 'cinsiyet');
  assert.equal((await taslak()).ad, 'Abdurrahmancan Alp');
});
