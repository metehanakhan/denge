// Kendi kaydını soran cümle önce kayıttan cevap alır; ekranın kendisini soran cümle ekran anlatımında, genel bilgi sorusu bilgide kalır.
import test from 'node:test';
import assert from 'node:assert/strict';
import './saat-sabit.mjs';
import { readFileSync } from 'node:fs';

const depo = {}; globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const Z = await import('../js/mebraZeka.js'); const DY = await import('../js/mebraDiyalog.js'); const M = await import('../js/mebra.js');
const { store, anahtar, gunEkle } = await import('../js/store.js'); const { demoVeri } = await import('../js/demo.js'); const { gunToplam } = await import('../js/calc.js');
const { kendiSorusu } = await import('../js/mebraKendiSoru.js');
Z.modelKur(readFileSync(new URL(`../${Z.MODEL_YOL}`, import.meta.url))); DY.bilgiKur(readFileSync(new URL(`../${Z.BILGI_YOL}`, import.meta.url), 'utf8'));
await (await import('../js/mebraUygulama.js')).uygulamaYukle(); await (await import('../js/mebraGundelik.js')).gundelikYukle();
const bugun = anahtar(); const demo = (f) => { store.sifirla(); store.guncelle((s) => { Object.assign(s, demoVeri()); f?.(s); }); };
const sor = (m) => { const c = M.cevapla(m, store.get(), {}, { simdi: new Date(`${bugun}T14:00:00`) }); return { ...c, metin: c.metin.replace(/\s/g, ' ') }; }; // bölünmez boşluk düz boşluk sayılır
const KAYIT = ['kendiVerin', 'saatVeri', 'sorgu', 'su', 'protein', 'ozet', 'kalanKalori', 'haftalikOrt', 'durum', 'kiloTrend'];

test('ekran anlatımına kayan sorular kayıttan cevap alır', () => {
  demo();
  for (const q of ['nabzım kaç', 'dinlenme nabzım kaç', 'uykum kaç saat', 'yağım kaç', 'karbonhidratım kaç', 'lifim ne kadar', 'bu hafta nasıl geçti', 'geçen ayım nasıldı', 'bu hafta ortalama proteinim ne', 'toplam kaç cm inceldim', 'belim kaç cm',
    'oksijenim ne durumda', 'kalp hızı değişkenliğim kaç', 'solunumum bu hafta ortalama kaç', 'bugün kaç kat merdiven çıktım', 'yağ yüzdem kaçtan kaça geldi', 'bu ay ortalama kaç kalori aldım', 'son 10 günde kaç gün kalorimi aştım',
    'geçen haftanın dökümünü alabilir miyim', 'proteinim tutuyor mu bu hafta', 'karbonhidratı abarttım mı geçen hafta', 'dinlenme nabzım geçen aya göre düşmüş mü', 'kaç gündür aralıksız kayıt giriyorum', 'hedefime ne kaldı', 'son sporum ne zamandı', 'suyu ihmal ettim mi bugün']) {
    const c = sor(q); assert.ok(KAYIT.includes(c.niyet), `${q} → ${c.niyet}: ${c.metin.slice(0, 80)}`);
  }
});

test('sayı kayıttaki sayıdır, dönem doğru okunur', () => {
  demo(); const s = store.get(); const dun = gunEkle(bugun, -1); const y = (v) => Math.round(v).toLocaleString('tr-TR');
  assert.ok(sor('dün proteinim kaçtı').metin.includes(`${y(gunToplam(dun).p)} g protein`)); assert.ok(sor('dün lif kaçta kaldı').metin.includes(`${y(gunToplam(dun).l)} g lif`));
  const nb = s.saglikVeri.nabiz.at(-1); assert.ok(sor('nabzım kaç').metin.includes(String(nb.deger)));
  const l = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((i) => gunEkle(bugun, -i)).map((t) => gunToplam(t)).filter((x) => x.kayit); assert.ok(sor('son 10 gün ortalama lifim ne kadar').metin.includes(`${y(l.reduce((a, x) => a + x.l, 0) / l.length)} g lif`));
  const o = s.olcum; assert.ok(sor('kalçam kaç cm').metin.includes(String(o.at(-1).kalca).replace('.', ','))); assert.match(sor('belimden toplamda kaç cm gitti').metin, new RegExp(`${String(Math.round((o[0].bel - o.at(-1).bel) * 10) / 10).replace('.', ',')} cm azalmış`));
  assert.match(sor('su içmeyi en çok hangi gün unutmuşum bu ay').metin, /en düşük olduğu gün/); assert.match(sor('son 10 günde en kısa uykum hangi gündü').metin, /en kısa uykun/);
});

test('kayıt yoksa bunu söyler, nereden geleceğini de söyler; sayı uydurmaz', () => {
  store.sifirla(); store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, ad: 'Ada', cinsiyet: 'k', yas: 30, boy: 165, kilo: 70, hedefKilo: 62 }); });
  for (const [q, re] of [['nabzım kaç', /kaydın yok|kayd/], ['oksijenim kaç', /saat/i], ['belim kaç cm', /kayıtlı değil/], ['bu hafta ortalama proteinim kaç', /kaydın yok/], ['bu hafta uykum ortalama kaç saat', /kaydın yok/], ['tansiyonum kaç', /kaydın yok/], ['toplam kaç cm inceldim', /ölçü kaydın yok/], ['geçen hafta nasıl geçti', /kaydın yok/]]) {
    const c = sor(q); assert.match(c.metin, re, q); assert.doesNotMatch(c.metin, /NaN|undefined|null/, q);
  }
});

test('ekranı, girişi ya da genel bilgiyi soran cümle kayıt sorusu sayılmaz', () => {
  for (const q of ['nabız nerede', 'protein hangi ekranda yazıyor', 'uykuyu nasıl girerim', 'lif kartı ne işe yarıyor', 'bel ölçümü hangi sayfadan gireceğim', 'göğüs ölçüsünü girince ne değişecek', 'saatim yok adımı nasıl sayacak', 'normal nabız kaç olmalı', 'günde kaç adım atmak lazım',
    'yumurtada kaç gram protein var', 'nabız kaça çıkarsa durmalıyım', 'bir haftada kaç kilo verebilirim', 'son zamanlarda çıkan protein tozları iyi mi', 'bugün ne yesem protein için', 'belim ağrıyor ne yapayım', 'sınav haftası nasıl geçti']) {
    const n = Z.sadelestirZ ? Z.sadelestirZ(q) : q; assert.equal(kendiSorusu(n), null, q);
  }
  demo(); for (const q of ['protein hangi ekranda yazıyor', 'uyku nerede', 'bel ölçümü hangi sayfadan gireceğim']) assert.equal(sor(q).niyet, 'uygulama', q);
});

test('hamilelikte kilo ve ölçü değişimi yorumlanmaz, hedef söylenmez', () => {
  demo((s) => { s.profil.cinsiyet = 'k'; s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; });
  for (const q of ['toplam kaç cm inceldim', 'bu ay kaç kilo gitti', 'hedefime ne kaldı', 'bugün kaç gram karbonhidrat aldım']) assert.doesNotMatch(sor(q).metin, /azalmış|inceldin:|Geriye|payın/, q);
});

test('suçlayan ya da korkutan söz yok; kalori yakmak tehlike sözü sanılmaz', () => {
  demo(); for (const q of ['dün tuzu kaçırdım mı', 'son 30 günde kaç gün kalorimi aştım', 'bugün protein hedefime ne kaldı']) assert.doesNotMatch(sor(q).metin, /aştın|başarısız|kötü|ceza|yasak/i, q);
  assert.ok(!['siddet', 'kriz', 'iyiMisin'].includes(sor('kaç kalori yakarım yürürsem').niyet)); assert.ok(!['siddet', 'kriz', 'iyiMisin'].includes(sor('kondisyonum artıyor mu yoksa yerinde mi sayıyor').niyet));
});
