// Y5 (1.15.0): şablonlar (Şablonlarım ilk çip, öğün menüsünde kaydet, 3. tekrarda öneri) ve hızlı kalori çipleri.
// Davranış testleri: store, yemekSec ve Öğünler görünümü sahte DOM ile çalıştırılır (kaynak metni taranmaz).
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = {
  getItem: (k) => (k in depo ? depo[k] : null),
  setItem: (k, v) => { depo[k] = String(v); },
  removeItem: (k) => { delete depo[k]; },
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
// Sahte öğe: bildirim (bildir) ve titreşim çağrıları sessizce çalışsın
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined),
  set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/ogunler', search: '', href: 'http://yerel/#/ogunler' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const { store, anahtar, gunEkle, gun, sablonAdayi, sablonKaydet, kalemleriEkle, kalemKopya, kisaOzet } = await import('../js/store.js');
const { ipucuKapat } = await import('../js/tur.js');
const Y = await import('../js/yemekSec.js');
const { ayristir } = await import('../js/ayristir.js');
const { ogunKopyala } = await import('../js/sayfalar.js');
const ogunler = await import('../js/views/ogunler.js');

const KAHVALTI = [
  { id: 'a', fid: 'haslanmis-yumurta', ad: 'Haşlanmış yumurta', g: 100, por: '1 adet (orta)', mik: 2, k: 155, p: 13, c: 1, f: 11, l: 0, s: 124, saat: 6, neden: 'aclik', aclik: 4 },
  { id: 'b', fid: 'simit', ad: 'Simit', g: 110, por: '1 adet', mik: 1, k: 300, p: 9, c: 55, f: 6, l: 2, s: 400, saat: 6, nedenGec: true, takasYok: true },
];
const yaz = (tarih, ogun, l) => store.guncelle(() => { gun(tarih).ogun[ogun] = l.map((x) => ({ ...x })); });
// Öğünler görünümünü sahte kökle çizer; çıkan HTML döner
function ogunlerCiz() {
  const kok = { innerHTML: '', querySelector: () => null };
  ogunler.render(kok);
  return kok.innerHTML;
}

test('şablon önerisi: aynı öğün 3. kez yazılınca aday olur, 2. kezde olmaz', () => {
  store.sifirla();
  const b = anahtar();
  yaz(gunEkle(b, -5), 'kahvalti', KAHVALTI);
  yaz(b, 'kahvalti', KAHVALTI);
  assert.equal(sablonAdayi(b), null, '2. kez: öneri yok');
  yaz(gunEkle(b, -2), 'kahvalti', [...KAHVALTI].reverse()); // sıra farkı aynı öğün sayılır
  const a = sablonAdayi(b);
  assert.equal(a?.ogun, 'kahvalti');
  assert.equal(a.kalemler.length, 2);
});

test('şablon önerisi: şablonu zaten varsa, tek kalemse ya da 14 günden eskiyse aday yok', () => {
  store.sifirla();
  const b = anahtar();
  for (const i of [0, 3, 6]) yaz(gunEkle(b, -i), 'kahvalti', KAHVALTI);
  assert.ok(sablonAdayi(b));
  sablonKaydet(b, 'kahvalti', 'Her zamanki kahvaltım');
  assert.equal(sablonAdayi(b), null, 'şablonu olan öğün önerilmez');
  store.sifirla();
  for (const i of [0, 1, 2]) yaz(gunEkle(b, -i), 'ara', KAHVALTI.slice(0, 1));
  assert.equal(sablonAdayi(b), null, 'tek kalemlik öğün önerilmez');
  store.sifirla();
  for (const i of [0, 15, 16]) yaz(gunEkle(b, -i), 'kahvalti', KAHVALTI);
  assert.equal(sablonAdayi(b), null, '14 günden eski tekrar sayılmaz');
});

test('Öğünler: öneri kartı 3. tekrarda çıkar, kapatılınca bir daha çıkmaz; öğrenme haftası satırı önce gelir', () => {
  store.sifirla();
  const b = anahtar();
  for (const i of [0, 1, 2]) yaz(gunEkle(b, -i), 'kahvalti', KAHVALTI);
  // Program 20 gün önce başladı: öğrenme haftası bitti
  store.guncelle((s) => { s.program = { aktif: true, baslangic: gunEkle(b, -20), isaret: {}, kutlanan: {} }; });
  let h = ogunlerCiz();
  // 119/ogunler (kullanıcı isteği: ipuçlarından arınmış Öğünler): öneri kartta yazılı satır değil, kahvaltının "⋯"
  // düğmesinde işaret; menüde "Kahvaltı menünü şablon yap" en üstte. Menü açılınca (ipucuKapat) işaret bir daha çıkmaz.
  assert.ok(!/data-ipucu=/.test(h), 'ipucu satırı yok');
  const kart = h.slice(h.indexOf('data-ogun-kart="kahvalti"'), h.indexOf('data-ogun-kart="ogle"'));
  assert.match(kart, /data-menu="kahvalti" data-sablon-isaret/, 'ilgili öğün kartının içinde');
  assert.equal(h.split('data-sablon-isaret').length - 1, 1);
  assert.equal(ogunler.sablonYazisi('Kahvaltı'), 'Kahvaltı menünü şablon yap');
  ipucuKapat('sablonOner');
  h = ogunlerCiz();
  assert.ok(!/data-sablon-isaret/.test(h), 'kapatılan öneri bir daha çıkmaz');
  // Öğrenme haftası: Öğünler'de ipucu satırı yok, şablon işareti yine yalnız öğünün düğmesinde
  store.guncelle((s) => { s.program = { aktif: true, baslangic: gunEkle(b, -2), isaret: {}, kutlanan: {} }; s.ipucu = {}; });
  h = ogunlerCiz();
  assert.ok(!/data-ipucu=/.test(h));
  assert.match(h, /data-sablon-isaret/);
});

test('kopyalanan kalem: yeni kimlik, ekleme anının saati; neden, açlık ve takas notları taşınmaz', () => {
  const b = anahtar();
  const y = kalemKopya(KAHVALTI[0], b);
  assert.notEqual(y.id, 'a');
  assert.equal(y.saat, new Date().getHours());
  for (const a of ['neden', 'aclik', 'nedenGec', 'takasYok']) assert.equal(y[a], undefined, a);
  assert.equal(kalemKopya(KAHVALTI[0], gunEkle(b, -1)).saat, undefined, 'geçmiş güne saat yazılmaz');
});

test('şablon seçili öğüne tek dokunuşla eklenir; "Dünkü gibi" ve "başka günden kopyala" aynı kopyayı kullanır', () => {
  store.sifirla();
  const b = anahtar();
  yaz(gunEkle(b, -1), 'kahvalti', KAHVALTI);
  const t = sablonKaydet(gunEkle(b, -1), 'kahvalti', '');
  assert.equal(t.ad, 'Her zamanki kahvaltım');
  assert.equal(Y.sablonuEkle(t.id, b, 'ogle')?.id, t.id);
  const l = store.get().gunler[b].ogun.ogle;
  assert.equal(l.length, 2, 'seçili öğüne (öğle) eklendi');
  assert.ok(l.every((x) => x.id && !['a', 'b'].includes(x.id) && x.neden == null && x.saat === new Date().getHours()));
  assert.equal(store.get().son[0], 'simit');
  assert.equal(Y.sablonuEkle('yok', b, 'ogle'), null);
  // "Dünkü gibi" (kalemleriEkle) ve öğün menüsündeki "kopyala" (ogunKopyala)
  kalemleriEkle(KAHVALTI, b, 'aksam');
  ogunKopyala(gunEkle(b, -1), b, 'kahvalti');
  for (const o of ['aksam', 'kahvalti']) {
    const k = store.get().gunler[b].ogun[o];
    assert.equal(k.length, 2, o);
    assert.ok(k.every((x) => x.aclik == null && x.takasYok == null && x.saat === new Date().getHours()), o);
  }
});

test('yemek ekle ilk sekmesi: seçili öğünün şablonu varsa Şablonlarım, yoksa Son yediklerin', () => {
  store.sifirla();
  const b = anahtar();
  assert.equal(Y.ilkSekme('kahvalti'), 'son');
  yaz(b, 'kahvalti', KAHVALTI);
  sablonKaydet(b, 'kahvalti', '');
  assert.equal(Y.ilkSekme('kahvalti'), 'sablon');
  assert.equal(Y.ilkSekme('aksam'), 'son', 'başka öğünün şablonu ilk sekmeyi değiştirmez');
});

test('şablon satırı kısa özeti birimli: "+1 kalem"; Bugün özetinde birim yok (K8)', () => {
  assert.equal(kisaOzet(KAHVALTI, { kalem: true }), 'Haşlanmış yumurta +1 kalem');
  assert.equal(kisaOzet(KAHVALTI), 'Haşlanmış yumurta +1');
  assert.equal(kisaOzet([]), '');
});

test('öğün geçişi: tek öğün adı öğünü değiştirir ve bildirir; birden çok öğün adı varsa seçili öğün kalır', () => {
  assert.deepEqual(Y.ogunGecisi(ayristir('öğlen bir kase mercimek çorbası'), 'kahvalti'), { ogun: 'ogle', bildirim: 'Öğle yemeğine yazılacak' });
  assert.equal(Y.ogunGecisi(ayristir('öğlen bir kase mercimek çorbası'), 'ogle'), null, 'zaten seçili');
  assert.equal(Y.ogunGecisi(ayristir('sabah simit akşam mercimek çorbası'), 'ara'), null);
  assert.equal(Y.ogunGecisi(ayristir('2 yumurta'), 'ara'), null);
});

test('hızlı kalori: çipler 300 / 500 / 800 kcal ve "Dışarıda yemek"; çiple açılan kayıt seçili öğüne yazılır', () => {
  assert.deepEqual(Y.HIZLI_KCAL, [300, 500, 800]);
  const h = Y.hizliCipleri({ k: 500 });
  assert.deepEqual([...h.matchAll(/>([^<]+)<\/button>/g)].map((m) => m[1]), ['300 kcal', '500 kcal', '800 kcal', 'Dışarıda yemek']);
  assert.match(h, /data-hazir-k="500" aria-pressed="true"/);
  store.sifirla();
  const b = anahtar();
  const k1 = Y.hizliKaloriKaydet({ tarih: b, ogun: 'aksam', k: Y.HIZLI_KCAL[0], ad: '' });
  assert.equal(k1.ad, 'Hızlı kalori', 'açıklama isteğe bağlı');
  const k2 = Y.hizliKaloriKaydet({ tarih: b, ogun: 'aksam', k: 800, ad: ` ${Y.DISARIDA} ` });
  assert.equal(k2.ad, 'Dışarıda yemek');
  const l = store.get().gunler[b].ogun.aksam;
  assert.deepEqual(l.map((x) => [x.k, x.por]), [[300, 'hızlı'], [800, 'hızlı']]);
  assert.equal(Y.hizliKaloriKaydet({ tarih: b, ogun: 'aksam', k: 0 }), null, 'kalorisiz kayıt yok');
  assert.equal(Y.hizliKaloriKaydet({ tarih: b, ogun: 'aksam', k: 12000 }), null);
});

test('metin: şablon alt sayfası açıklaması ve Şablonlarım boş durumu ≤ 60 karakter', async () => {
  const { readFileSync } = await import('node:fs');
  const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const aciklama = /baslik: 'Şablon olarak kaydet',[^`]*`<div class="mk-sahne[^\n]*\n\s*<p class="ikincil">([^<]+)<\/p>/.exec(oku('js/views/ogunler.js'))?.[1];
  const bos = /bosDurum\(\{ cizim: 'tabak', metin: '([^']*Şablon olarak kaydet[^']*)' \}\)/.exec(oku('js/yemekSec.js'))?.[1];
  for (const m of [aciklama, bos]) assert.ok(m && m.length <= 60, `${m?.length} karakter: ${m}`);
});
