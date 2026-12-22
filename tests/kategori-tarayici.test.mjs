// Kategori gezinmesi (17 Aralık), gerçek tarayıcıda: yemek ekle ekranında 16 kutucuklu ızgara ve ağaçla aynı sayılar;
// kategori sayfasında alt kategori çipi süzer, kartlar 24'erli gelir ve aşağı kaydırınca çoğalır; "+" varsayılan porsiyonu
// seçili öğüne yazar (öğün ana ekranda değişince kategori sayfası da onu kullanır); 360 px'te yatay taşma yok.
// Yapay profil (tools/profiller.mjs 'demo'). Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git;
let n = 0;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 800, olcek: 1 }); ({ js, git } = t); });
after(async () => { await t?.kapat(); });

const sonSayfa = `[...document.querySelectorAll('.sayfa')].pop()`;
async function ac(ogun) {
  await git(`/?h=${++n}#/daha`);
  await profilYukle(js, 'demo', 'koyu');
  await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { const g = s.gunler[anahtar()]; if (g) g.ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; }); return 1;`);
  await git(`/?c=${++n}#/bugun`);
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector('.kalori-gosterge')`)); i++) await bekle(100);
  await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: '${ogun}' }); return 1;`);
  for (let i = 0; i < 60 && !(await js(`return !!${sonSayfa}.querySelector('.kt-kutu[data-kat-ac] .kt-sayi')?.textContent.trim()`)); i++) await bekle(100);
}
const ogunSay = () => js(`const { store, anahtar } = await import('/js/store.js'); const g = store.get().gunler[anahtar()].ogun; return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.map((x) => x.fid)]))`);
const tasma = () => js(`const w = document.documentElement.clientWidth; return [...${sonSayfa}.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.cip-sira, .fav-serit, .mn-serit, .sz-sira'); }).map((e) => e.className).slice(0, 3)`);

test('ızgara: iki sekme (Yemekler / Market ürünleri) 12\'şer kutucuk, sekmeye göre sayılar, seçim hatırlanır, arama yazınca gizlenir', { skip: atla }, async () => {
  await ac('aksam');
  const oku = () => js(`const s = ${sonSayfa}; const K = await import('/js/katalogEkran.js'); const A = await import('/js/katalogAgac.js'); const ag = K.agacAl(); const tur = K.turAl();
    return { tur, kutu: [...s.querySelectorAll('.kt-kutu[data-kat-ac]')].map((x) => [x.dataset.katAc, +x.querySelector('.kt-sayi').textContent.replace(/\\D/g, ''), A.turSayi(ag, x.dataset.katAc, tur)]), oneri: s.querySelectorAll('[data-menu-set]').length, kol: s.querySelectorAll('.kt-bolum [data-suzgec]').length, barkod: !!s.querySelector('.kt-barkod') }`);
  await js(`${sonSayfa}.querySelector('[data-tur="yemek"]').click(); return 1;`);
  let r = await oku();
  assert.equal(r.tur, 'yemek'); assert.equal(r.kutu.length, 12); assert.equal(r.barkod, false);
  for (const [id, sayi, bek] of r.kutu) assert.equal(sayi, bek, id);
  assert.ok(r.oneri >= 3, `hazır menü ${r.oneri}`);
  await js(`${sonSayfa}.querySelector('[data-tur="urun"]').click(); return 1;`);
  const u = await oku();
  assert.equal(u.tur, 'urun'); assert.equal(u.kutu.length, 12); assert.ok(u.barkod); assert.equal(u.oneri, 0);
  for (const [id, sayi, bek] of u.kutu) assert.equal(sayi, bek, id);
  assert.ok(u.kutu.find(([id]) => id === 'atistirmalik')[1] > 1000);
  assert.equal(await js(`return localStorage.getItem('kiloa-katalog-tur')`), 'urun');
  await js(`${sonSayfa}.querySelector('[data-tur="yemek"]').click(); return 1;`);
  r = await oku();
  assert.ok(r.oneri >= 3, `hazır menü ${r.oneri}`);
  assert.equal(r.kol, 7, `süzgeç ${r.kol}`);
  assert.deepEqual(await tasma(), []);
  await js(`const i = ${sonSayfa}.querySelector('[data-ara]'); i.value = 'çokonat'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;`);
  await bekle(400);
  assert.equal(await js(`return ${sonSayfa}.querySelector('[data-katalog]').hidden`), true);
});

test('kategori sayfası: alt kategori süzer, kaydırınca kart gelir, "+" seçili öğüne yazar', { skip: atla }, async () => {
  await ac('aksam');
  // Ana ekranda öğün Kahvaltı seçilir; kategori sayfası onu kullanır
  await js(`${sonSayfa}.querySelector('.ye-ust [data-ogun="kahvalti"]').click(); return 1;`);
  await js(`${sonSayfa}.querySelector('[data-kat-ac="atistirmalik"]').click(); return 1;`);
  for (let i = 0; i < 30 && !(await js(`return !!${sonSayfa}.querySelector('.kt-kart')`)); i++) await bekle(100);
  assert.equal(await js(`return ${sonSayfa}.querySelectorAll('.kt-kart').length`), 24);
  assert.match(await js(`return ${sonSayfa}.querySelector('[data-ogun-not]').textContent`), /kahvaltıya/);
  assert.deepEqual(await tasma(), []);
  // Kaydırınca 24 daha
  await js(`const s = ${sonSayfa}; s.querySelector('[data-daha]').scrollIntoView(); s.querySelector('.sayfa-govde')?.scrollBy?.(0, 99999); return 1;`);
  // Yüklü CI makinesinde gözcü (IntersectionObserver) 2 saniyede haber vermeyebiliyor; kart yine kendiliğinden gelmeli, yalnız bekleme uzun
  for (let i = 0; i < 100 && (await js(`return ${sonSayfa}.querySelectorAll('.kt-kart').length`)) <= 24; i++) await bekle(100);
  assert.ok((await js(`return ${sonSayfa}.querySelectorAll('.kt-kart').length`)) >= 48);
  // Alt kategori: Bisküvi
  await js(`${sonSayfa}.querySelector('[data-alt="biskuvi"]').click(); return 1;`);
  await bekle(200);
  const alt = await js(`const s = ${sonSayfa}; const K = await import('/js/katalogEkran.js'); const ag = K.agacAl(); return [...s.querySelectorAll('.kt-kart [data-besin]')].map((x) => ag.yer.get(x.dataset.besin).alt)`);
  assert.ok(alt.length && alt.every((a) => a === 'biskuvi'), alt.join());
  // "+": ilk kart kahvaltıya, sepet ve bildirim
  const id = await js(`const b = ${sonSayfa}.querySelector('.kt-kart [data-hizli-ekle]'); b.click(); return b.dataset.hizliEkle`);
  await bekle(200);
  const g = await ogunSay();
  assert.deepEqual(g.kahvalti, [id]);
  assert.deepEqual(g.aksam, []);
  assert.match(await js(`return document.body.textContent`), /Kahvaltıya eklendi/);
  // Karta dokununca ayrıntı ya da porsiyon sayfası açılır (öğün yine kahvaltı)
  const once = await js(`return document.querySelectorAll('.sayfa').length`);
  await js(`${sonSayfa}.querySelector('.kt-kart .kt-kart-ana').click(); return 1;`);
  for (let i = 0; i < 30 && (await js(`return document.querySelectorAll('.sayfa').length`)) === once; i++) await bekle(100);
  assert.equal(await js(`return document.querySelectorAll('.sayfa').length`), once + 1);
  assert.match(await js(`return ${sonSayfa}.textContent`), /Kahvaltıya ekle/);
});

// 22 Aralık: yavaş makinede kaydırma, kartlar ilk kez çizilmeden gelirse liste iki katına uzuyor, kaydıran ortada kalıyordu;
// yeni kartlar da ancak en dipte geliyordu (tools/kategori-kaydirma.mjs ile eski hâlde 30 denemenin 29'unda çıktı).
test('kategori sayfası: ilk kareden önce dibe inince de, dibe varmadan da devamı gelir', { skip: atla }, async () => {
  await ac('aksam');
  const say = () => js(`return ${sonSayfa}.querySelectorAll('.kt-kart').length`);
  const yeniAc = (sonra = '') => js(`const K = await import('/js/katalogEkran.js'); await K.agacYukle();
    window.__k = K.kategoriAc({ ust: 'atistirmalik', tur: 'urun', ogunAl: () => 'ara', besinAc() {}, hizliEkle() {} });
    const g = window.__k.sayfa.querySelector('.sayfa-govde'); ${sonra} return g.scrollHeight;`);
  const once = await yeniAc('g.scrollTop = g.scrollHeight;'); // aynı adımda: tarayıcı henüz kare çizmedi
  for (let i = 0; i < 100 && (await say()) <= 24; i++) await bekle(100);
  assert.ok((await say()) >= 48, `ilk kareden önce: ${await say()} kart, ilk boy ${once}`);
  await js('window.__k.kapat(); return 1;');
  await bekle(500);
  await yeniAc();
  await bekle(600);
  assert.equal(await say(), 24, 'açılışta 24 kart');
  await js(`const g = window.__k.sayfa.querySelector('.sayfa-govde'); g.scrollTop = g.scrollHeight - g.clientHeight - 400; return 1;`);
  for (let i = 0; i < 100 && (await say()) <= 24; i++) await bekle(100);
  assert.ok((await say()) >= 48, 'dibe 400 px kala yeni kartlar gelir');
  await js('window.__k.kapat(); return 1;');
});

test('hazır menü ve süzgeçler (1.20.1): menü ayrıntısından hepsi eklenir; iki süzgeç birlikte, sayı canlı, × ile kaldırılır', { skip: atla }, async () => {
  await ac('aksam');
  await js(`${sonSayfa}.querySelector('[data-tur="yemek"]').click(); return 1;`);
  for (let i = 0; i < 30 && !(await js(`return !!${sonSayfa}.querySelector('[data-menu-set]')`)); i++) await bekle(100);
  await js(`${sonSayfa}.querySelector('[data-menu-set]').click(); return 1;`);
  await bekle(500);
  const m = await js(`const s = ${sonSayfa}; return { kalem: s.querySelectorAll('.mn-liste .liste-ogesi').length, dugme: s.querySelector('[data-mn-ekle]')?.textContent || '' }`);
  assert.ok(m.kalem >= 2, `kalem ${m.kalem}`);
  assert.match(m.dugme, /Hepsini akşam yemeğine ekle/);
  const once = await js(`const { store, anahtar } = await import('/js/store.js'); return (store.get().gunler[anahtar()]?.ogun?.aksam || []).length`);
  await js(`${sonSayfa}.querySelector('[data-mn-ekle]').click(); return 1;`);
  await bekle(600);
  const sonra = await js(`const { store, anahtar } = await import('/js/store.js'); return (store.get().gunler[anahtar()]?.ogun?.aksam || []).length`);
  assert.equal(sonra - once, m.kalem);
  // Süzgeç: protein ile açılır, şekersiz eklenince sayı azalır, × ile geri gelir
  await ac('ara');
  for (let i = 0; i < 60 && !(await js(`return !!${sonSayfa}.querySelector('.kt-bolum [data-suzgec]')`)); i++) await bekle(100);
  await js(`${sonSayfa}.querySelector('[data-tur="urun"]').click(); return 1;`);
  for (let i = 0; i < 30 && !(await js(`return !!${sonSayfa}.querySelector('.kt-barkod')`)); i++) await bekle(100);
  await js(`${sonSayfa}.querySelector('.kt-bolum [data-suzgec="protein"]').click(); return 1;`);
  for (let i = 0; i < 30 && !(await js(`return !!${sonSayfa}.querySelector('[data-sz-secici]')`)); i++) await bekle(100);
  for (let i = 0; i < 40 && !(await js(`return !!${sonSayfa}.querySelector('.kt-kart')`)); i++) await bekle(100);
  const say = () => js(`return +(${sonSayfa}.querySelector('[data-ogun-not]').textContent.match(/^[\\d.]+/)?.[0] || '0').replace(/\\./g, '')`);
  const n1 = await say();
  await js(`${sonSayfa}.querySelector('[data-sz-secici] [data-suzgec="sekersiz"]').click(); return 1;`);
  await bekle(300);
  const n2 = await say();
  assert.ok(n1 > n2 && n2 > 0, `${n1} → ${n2}`);
  assert.equal(await js(`return ${sonSayfa}.querySelectorAll('[data-sz-secici] [aria-pressed="true"]').length`), 2);
  await js(`${sonSayfa}.querySelector('[data-sz-secici] [data-suzgec="sekersiz"]').click(); return 1;`);
  await bekle(300);
  assert.equal(await say(), n1);
  assert.equal(t.hatalar.length, 0, t.hatalar.join('\n'));
});
