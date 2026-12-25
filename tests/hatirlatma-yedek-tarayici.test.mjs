// 1.20.2 gerçek tarayıcıda: Hatırlatmalar satırları (tek satır açıklama, anahtar, öğrenilen saat) ve parolalı yedeğin
// arayüzden gidiş dönüşü (yanlış parolada veri aynı kalır). Chrome ya da Edge yoksa atlanır. Yapay profiller.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git, boyut, n = 0;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); ({ js, git, boyut } = t); });
after(async () => { await t?.kapat(); });
const ac = async (e, hazirla = '') => {
  await git(`/?h=${++n}#/daha`); await profilYukle(js, 'yeni', 'koyu');
  if (hazirla) await js(hazirla);
  await git(`/?c=${++n}#/daha`); await js(`document.querySelector('[data-e="${e}"]').click();`); await bekle(700);
};
// Son 10 günde öğle 14'te, akşam 19'da yazılmış kayıtlar
const KAYIT = `const { store, anahtar, gunEkle } = await import('/js/store.js'); const k = (saat) => [{ id: 'h' + saat + Math.random(), ad: 'Örnek öğün', k: 500, p: 20, c: 50, f: 15, saat }];
  store.guncelle((s) => { for (let i = 1; i <= 10; i++) s.gunler[gunEkle(anahtar(), -i)] = { ogun: { kahvalti: [], ogle: k(14), aksam: k(19), ara: [] }, su: 0, hareket: [], adim: 0 }; });`;

test('Y-15: 360 ve 412 px, her açıklama tek satır ve kırpılmadan; saat ve anahtar aynı satırda; yatay taşma yok', { skip: atla, timeout: 60000 }, async () => {
  for (const g of [360, 412]) {
    await boyut(g, 800, 1, true); await ac('hatirlatma');
    const r = await js(`return [...document.querySelectorAll('.sayfa .ht-satir')].map((s) => { const a = s.querySelector('.ht-alt'), b = s.querySelector('b').getBoundingClientRect(), d = s.querySelector('.anahtar-dugme').getBoundingClientRect();
      return { ad: s.querySelector('b').textContent, sigar: a.scrollWidth <= a.clientWidth && a.getBoundingClientRect().height < 24, ayni: Math.abs((b.top + b.bottom) / 2 - (d.top + d.bottom) / 2) < 4, tekAd: b.height < 30, tasma: d.right > innerWidth - 8 }; })`);
    assert.equal(r.length, 8); // sekizinci: "Kapalıyken de gelsin"
    for (const x of r) assert.deepEqual([x.sigar, x.ayni, x.tekAd, x.tasma], [true, true, true, false], `${g} ${x.ad}`);
  }
});

test('akıllı hatırlatma: varsayılan kapalı; açınca öğrenilen saat görünür ama ayara yazılmaz; elle değişen saat kalır', { skip: atla, timeout: 60000 }, async () => {
  await ac('hatirlatma', KAYIT);
  const saat = (id) => js(`return document.querySelector('.sayfa [data-saat="${id}"]').value`);
  assert.equal(await js(`return document.querySelector('.sayfa [data-ht-akilli]').checked`), false);
  assert.equal(await saat('ogle'), '12:30');
  await js(`document.querySelector('.sayfa [data-ht-akilli]').click();`);
  assert.deepEqual([await saat('ogle'), await saat('aksam')], ['15:00', '20:00']);
  // Geçersiz yazı öğrenilen saate sessizce dönmez, işaretli kalır
  await js(`const g = document.querySelector('.sayfa [data-saat="aksam"]'); g.focus(); g.value = '21:5'; g.dispatchEvent(new Event('change', { bubbles: true })); g.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));`);
  assert.deepEqual(await js(`const g = document.querySelector('.sayfa [data-saat="aksam"]'); return [g.value, g.getAttribute('aria-invalid')]`), ['21:5', 'true']);
  await js(`const g = document.querySelector('.sayfa [data-saat="aksam"]'); g.focus(); g.value = '21:15'; g.dispatchEvent(new Event('change', { bubbles: true })); g.blur(); document.querySelector('.sayfa [data-kaydet]').click();`);
  await bekle(400);
  const r = await js(`const { store } = await import('/js/store.js'); const s = store.get(); const e = (await import('/js/bildirim.js')).etkinAyarlar(s); return { h: s.hatirlatma, a: s.hatirlatmaAkilli, o: e.ogle.saat, k: e.aksam.saat };`);
  assert.deepEqual([r.a, r.h.ogle.saat, r.h.aksam.saat, r.h.aksam.elle, r.o, r.k], [true, '12:30', '21:15', true, '15:00', '21:15']);
});

test('parolalı yedek: arayüzden al, yanlış parolada veri aynı, doğru parolada geri yüklenir', { skip: atla, timeout: 90000 }, async () => {
  await git(`/?h=${++n}#/daha`); await profilYukle(js, 'demo', 'koyu'); await git(`/?c=${++n}#/daha`);
  await js(`navigator.canShare = undefined; const e = URL.createObjectURL; URL.createObjectURL = (b) => { b.text().then((m) => { window.__yedek = m; window.__ad = b.name; }); return e(b); };
    (await import('/js/sayfalar.js')).yedekAl();`);
  await bekle(700);
  const yaz = (id, m) => js(`document.querySelector('.sayfa ${id}').value = ${JSON.stringify(m)};`);
  await yaz('#ps-1', 'ornek parola 1'); await yaz('#ps-2', 'ornek parola 2');
  await js(`document.querySelector('.sayfa [data-al]').click();`); await bekle(300);
  assert.equal(await js(`return document.querySelector('.sayfa #ps-hata').textContent`), 'İki parola aynı değil.');
  await yaz('#ps-2', 'ornek parola 1');
  await js(`document.querySelector('.sayfa [data-al]').click();`);
  for (let i = 0; i < 60 && !(await js('return !!window.__yedek')); i++) await bekle(150);
  const metin = await js('return window.__yedek');
  assert.equal(JSON.parse(metin).uygulama, 'kiloa-sifreli');
  assert.match(await js('return window.__ad'), /-parolali\.json$/);
  const veri = () => js(`const { store } = await import('/js/store.js'); const s = store.get(); return { ad: s.profil.ad, n: s.tarti.length };`);
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.ad = 'Simdiki'; s.tarti = []; });`);
  await js(`const g = document.querySelector('[data-dosya]'); const d = new DataTransfer(); d.items.add(new File([window.__yedek], 'y.json')); g.files = d.files; g.dispatchEvent(new Event('change', { bubbles: true }));`);
  await bekle(800);
  const dene = async (p) => { await yaz('#ps-ac', p); await js(`document.querySelector('.sayfa [data-ps-form] [type="submit"]').click();`); await bekle(1800); };
  await dene('baska parola 9');
  assert.match(await js(`return document.querySelector('.sayfa #ps-hata').textContent`), /^Parola uymadı/);
  assert.deepEqual(await veri(), { ad: 'Simdiki', n: 0 });
  await dene('ornek parola 1');
  await js(`document.querySelector('.onay-sayfa [data-onay="1"]').click()`); await bekle(800);
  assert.ok((await veri()).n > 0);
  assert.ok(!(await js(`return JSON.stringify(localStorage)`)).includes('ornek parola'));
  assert.deepEqual(t.hatalar, []);
});
