// Mebran'ın evdeki hareketleri ve hazır antrenmanları listeden okuması (js/mebraSpor.js, js/antrenmanKutuphane.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.dispatchEvent ??= () => {}; globalThis.CustomEvent ??= class {};
const S = await import('../js/mebraSpor.js'); const { sadelestirZ } = await import('../js/mebraZeka.js'); await S.sporHazir;
const kutuphane = existsSync(new URL('../js/antrenmanKutuphane.js', import.meta.url));
const sor = (q, s = {}) => S.sporCevabi(sadelestirZ(q), s);

test('liste dosyası yokken susar, varken okur', () => {
  assert.equal(S.sporVar(), kutuphane);
  if (!kutuphane) assert.equal(sor('10 dakikalık antrenman öner'), null);
});

// Küçük yapay liste: adlar koddan değil listeden gelir
const H = { 'otur-kalk': { ad: 'Otur-kalk', tur: 'tekrar', kas: 'Bacak', teknik: ['Otur.', 'Kalk.'], agri: { diz: 'Dizinde ağrı varsa yastık koy.' } },
  'ay-kosesi': { ad: 'Ay köşesi', tur: 'sure', kas: 'Karın', teknik: ['Yere uzan.', 'Bekle.'], agri: { bel: 'Belinde ağrı varsa azalt.' }, yat: 'sirtustu' },
  'lastik-kanat': { ad: 'Lastikle kanat', tur: 'tekrar', kas: 'Sırt', ekip: 'lastik', teknik: ['Lastiği aç.'], agri: {} } };
const A = [{ id: 'a', ad: 'Sabah açılışı', bolum: 'Tüm vücut', dk: 10, duzey: 'Başlangıç', tur: 2, isin: [], hareket: [['otur-kalk', 8]], sogu: [] },
  { id: 'b', ad: 'Orta kat', bolum: 'Karın', dk: 20, duzey: 'Orta', tur: 3, isin: [], hareket: [['ay-kosesi', 20]], sogu: [] },
  { id: 'c', ad: 'Kanatlar', bolum: 'Üst vücut', dk: 20, duzey: 'Orta', tur: 3, ekip: ['lastik'], isin: [], hareket: [['lastik-kanat', 10]], sogu: [] }];
const yapay = { EKIPMAN: { lastik: { ad: 'Direnç lastiği', uyari: 'Lastiği kontrol et.' } }, HAREKETLER_EK: H, ANTRENMANLAR: A, hareketBul: (id) => (H[id] ? { id, ...H[id] } : null),
  uygunAntrenmanlar: (e = [], { hamile = false } = {}) => A.filter((x) => (x.ekip || []).every((y) => e.includes(y)) && !(hamile && x.hareket.some(([id]) => H[id].yat))) };

test('yeni eklenen hareket adıyla tanınır; nasıl yapılacağı, kası ve ağrı seçeneği listeden gelir', () => {
  S.sporKur(yapay);
  assert.match(sor('ay köşesi nasıl yapılır').metin, /Yere uzan\. Bekle\./);
  assert.match(sor('ay köşesi hangi kası çalıştırır').metin, /karın/);
  assert.match(sor('ay köşesi yaparken belim ağrıyor').metin, /Belinde ağrı varsa azalt\..*hekimine/);
  assert.equal(sor('ay köşesi nasıl yapılır').eylemler[0].id, 'ay-kosesi');
});
test('süre, bölge ve alete göre antrenman seçer; alet yoksa aletli antrenmanı asıl öneri yapmaz', () => {
  assert.equal(sor('10 dakikalık antrenman öner').eylemler[0].id, 'a');
  assert.equal(sor('karın için antrenman öner').eylemler[0].id, 'b');
  assert.equal(sor('direnç lastiğim var ne yapabilirim').eylemler[0].id, 'c');
  const k = sor('kollarımı çalıştırmak istiyorum'); assert.equal(k.eylemler[0].id, 'a'); assert.match(k.metin, /direnç lastiği varsa Kanatlar/);
  assert.match(sor('hangi antrenmanlar var').metin, /3 hazır antrenman/);
});
test('hamilelikte önce doktor onayı söylenir, yatılan hareketli antrenman gelmez', () => {
  const c = sor('20 dakikalık antrenman öner', { profil: { saglik: { hamile: true } } }); assert.match(c.metin, /^Hamilelikte.*doktor/); assert.equal(c.eylemler[0].id, 'a');
});
test('kayıt, bilgi, ağrı ve başkasının sorusu araya girmez; model güvenlik sezerse yalnız hareketin adı geçen soru yanıtlanır', () => {
  for (const q of ['10 dakika spor yaptım ekle', 'göbek eritmek için hangi hareketi yapayım', 'dizim ağrıyor hangi hareketi yapabilirim', 'spor yaparken göğsüm sıkışıyor', 'oğlum için hareket öner', 'haftada kaç gün spor yapmalıyım', 'bana kolay bir şey öner', 'otur kalk yaptım', 'jeanim esnemiyor, kumaş ayarını değiştir']) assert.equal(sor(q), null, q);
  const k = (q) => S.sporCevabi(sadelestirZ(q), {}, { kuskulu: true });
  assert.ok(k('ay köşesi nasıl yapılır')); assert.equal(k('10 dakikalık antrenman öner'), null); assert.equal(k('ay köşesi yaparken bayılacak gibi oldum'), null);
});
test('gerçek liste: her hareket adıyla sorulunca kendisi gelir, her antrenman adıyla açılır, metinde boş alan yok', { skip: !kutuphane && 'liste henüz yok' }, async () => {
  const K = await import('../js/antrenmanKutuphane.js'); S.sporKur(K);
  for (const [id, h] of Object.entries(K.HAREKETLER_EK)) { const c = sor(`${h.ad} nasıl yapılır`); assert.equal(c?.eylemler[0].id, id, h.ad); assert.doesNotMatch(c.metin, /undefined|null|NaN/); }
  for (const x of K.ANTRENMANLAR) { const c = sor(`${x.ad} antrenmanını göster`); assert.equal(c?.eylemler[0].id, x.id, x.ad); assert.doesNotMatch(c.metin, /undefined|null|NaN/); assert.ok(c.metin.includes(`${x.dk} dakika`)); }
});
