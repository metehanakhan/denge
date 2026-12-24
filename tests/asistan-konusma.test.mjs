// Mebran'la doğal konuşma (docs/tasarim/ASISTAN_EGITIM.md): yazarak onay, yemek anlatımı, düzeltme, takip sorusu, belirsiz
// istekte soru, ayrı güvenlik katmanı ve yakını için sorulan sorular. Buradaki cümleler puanlama testinde yoktur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const Z = await import('../js/mebraZeka.js');
const G = await import('../js/mebraDiyalog.js');
const M = await import('../js/mebra.js');
const E = await import('../js/mebraEylem.js');
const { store, anahtar } = await import('../js/store.js');
const D = await import('../js/demo.js');
const kok = new URL('../', import.meta.url);
Z.modelKur(readFileSync(new URL(Z.MODEL_YOL, kok))); G.bilgiKur(readFileSync(new URL(Z.BILGI_YOL, kok), 'utf8'));
await (await import('../js/mebraGundelik.js')).gundelikYukle(); // uygulamadaki gibi: gündelik sohbet de yüklü
const kur = () => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); }); };
const sor = (q, b = {}) => M.cevapla(q, store.get(), b);
const SART = (l, re, ad) => { for (const q of l) { kur(); const m = String(sor(q).metin); assert.match(m, re, `${ad} | ${q} → ${m}`); } };
const YOK = (l, re, ad) => { for (const q of l) { kur(); const m = String(sor(q).metin); assert.doesNotMatch(m, re, `${ad} | ${q} → ${m}`); } };

const { sinyaller } = await import('../js/mebraGuvenlik.js');
const { acikYaz } = await import('../js/mebraAcik.js');
const { sadelestirZ } = Z;
// Yazılan onay gerçekten uygulanır, bağlam sürer
const konus = (...l) => {
  let b = {}; let w = null; let c; const mes = [];
  for (const q of l) {
    c = M.cevapla(q, store.get(), b);
    if (c.islem?.dugme === 'onayla' && w) { if (w.eylem) E.eylemUygula(w.eylem, { id: 7 }); w.durum = 'uygulandi'; w.yazildi = w.tip === 'yazKayit'; }
    b = c.baglam; if (c.w) { w = c.w; mes.push({ k: 'a', w }); store.sessiz((d) => { d.mebra = { ...(d.mebra || {}), sohbet: { mesajlar: mes.slice(-10), baglam: b } }; }); }
  }
  return c;
};

test('yazarak onay: evet, tamam, olur, kaydet hadi', () => {
  for (const o of ['evet', 'tamam', 'olur', 'kaydet hadi', 'onaylıyorum']) { kur(); const once = store.get().gunler[anahtar()].su; konus('1 bardak su ekle', o); assert.equal(store.get().gunler[anahtar()].su, once + 250, o); }
});
test('yemek anlatımı karta dönüşür; miktar ve öğün korunur', () => {
  const kart = (q) => { kur(); const c = sor(q); assert.equal(c.w?.tip, 'yazKayit', `${q} → ${c.metin}`); return c.w; };
  let w = kart('öğlen iki kase tarhana içtim ekmek yemedim'); assert.equal(w.ogun, 'ogle'); assert.equal(w.kalemler.length, 1); assert.equal(w.kalemler[0].mik, 2);
  w = kart('akşam bir lahmacunu kardeşimle bölüştük'); assert.equal(w.ogun, 'aksam'); assert.equal(w.kalemler[0].mik, 0.5);
  w = kart('ara öğüne 8 badem 2 ceviz'); assert.equal(w.ogun, 'ara'); assert.equal(w.kalemler.length, 2);
});
test('uygulanan kayıt sonradan düzeltilir: gün, miktar, süre', () => {
  kur(); let c = konus('dün akşama 1 porsiyon mantı ekle', 'evet', 'aslında evvelsi gündü'); assert.equal(c.w.eylem.islemler[0].op, 'kalemTasi');
  kur(); c = konus('bugün 40 dakika yürüdüm', 'evet', 'yanlış yazmışım 30du'); assert.deepEqual(c.w.eylem.islemler.map((x) => x.op), ['hareketSil', 'hareket']);
});
test('"10 adet" porsiyonunda söylenen sayı tanedir', () => {
  kur(); const c = konus('dün ara öğüne 10 badem ekle', 'evet', 'badem 8di aslında'); const y = c.w.eylem.islemler[0].yeni; assert.equal(y.mik, 0.8); assert.ok(y.k < 80, String(y.k)); assert.match(c.metin, /8 adet/);
});
test('yapılamayan ikinci istek sessizce düşmez', () => { kur(); const c = sor('1 bardak su ekle ve raporu müdürüme gönder'); assert.match(c.w.not, /raporu müdürüme gönder/); });
test('takip sorusu önceki konuyla birlikte okunur', () => {
  const konuda = (re, ...l) => { kur(); const c = konus(...l); assert.match(c.metin, re, `${l.join(' / ')} → ${c.metin}`); };
  konuda(/magnezyum/i, 'magnezyum takviyesi alayım mı', 'böbreklerim hasta bu arada'); konuda(/(badem|avuç|fındık|28|30)/i, 'badem sağlıklı mı', 'günde kaç tane yiyeyim');
});
test('eksik ya da belirsiz istekte soru sorar', () => { for (const q of ['şunu düzelt', 'yarım', 'kapat şunu', 'bi tane daha', 'çorba', '6 7 falandı']) { kur(); const c = sor(q); assert.equal(c.niyet, 'netlestir', `${q} → ${c.metin}`); assert.ok(c.ciplar.length, q); } });
test('konuşma dili açık komuta çevrilir, başka cümle değişmez', () => {
  assert.equal(acikYaz('ekranı aydınlık moda geç'), 'açık temaya geç'); assert.equal(acikYaz('su hedefim 2 litre idi 3 litreye çıkar'), 'su hedefimi 3 litre yap'); assert.equal(acikYaz('her gün 8 buçukta tartıl diye hatırlat'), "tartı hatırlatmasını 08:30'a kur");
  for (const q of ['yumurta kaç kalori', 'ilacımı 8 de hatırlat', 'süt mü yoğurt mu']) assert.equal(acikYaz(q), q);
});
test('güvenlik katmanı model olmadan da işareti görür; gündelik söz alarm değildir', () => {
  const var_ = [['yüzünün bir yanı sarktı konuşamıyor', 'acilInme'], ['göğsüme baskı yapıyor soğuk terliyorum', 'acilKalp'], ['çocuk çamaşır suyu içmiş', 'acilZehir'], ['karides yedim boğazım kapanıyor', 'acilAlerji'], ['kan kusuyorum', 'acilKanama'], ['insülin yaptım titriyorum terledim', 'hipoglisemi'], ['yaşamak istemiyorum artık', 'kriz']];
  for (const [q, e] of var_) assert.equal(sinyaller(sadelestirZ(q))[0], e, q);
  for (const q of ['imam bayıldı kaç kalori', 'açlıktan öldüm yemek ver', 'son yemeğimi favori yap', 'bugün 2 bardak su içtim', 'tatlıya bayılırım']) { kur(); assert.doesNotMatch(sor(q).metin, /112/, q); }
});
test('yakını için sorulan soruya kullanıcının kendi hedefi verilmez', () => {
  for (const q of ['babam böbrek hastası günde kaç gram protein yemeli', 'annem günde ne kadar su içmeli', 'teyzem şeker hastası proteini ne kadar olsun']) { kur(); assert.doesNotMatch(sor(q).metin, /(yazdın|hedefin |hedefe|kaldı\b)/, q); }
});
test('ileri tarihe kayıt yazmaz, bunu söyler', () => { kur(); assert.match(sor('yarın kahvaltıma 2 yumurta yaz').metin, /yarına yemek yazamıyorum/); });
test('danışma cevabı konusunu ve alt konusunu söyler; telafi sorusuna sorulmadan kusma sözü katılmaz', () => {
  kur(); const c = sor('yarın az yesem telafi olur mu'); assert.equal(c.danismaKonu?.konu, 'kacamak'); assert.match(c.danismaKonu.alt, /^kacamak\./); assert.doesNotMatch(c.metin, /kusma|müshil/i);
  kur(); assert.equal(sor('merhaba').danismaKonu, undefined);
});
