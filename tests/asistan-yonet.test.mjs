// Asistanla uygulamanın bütününü yönetme (js/mebraYonet.js): ekranda elle yapılan 203 işin ikişer cümlesi doğru işe gider,
// onaydan önce hiçbir şey yazılmaz, "Geri al" kaydı birebir geri getirir; soru ve anlatı cümleleri komut sayılmaz.
// İşlerin listesi ve beklenen sonuç: tests/veri/asistan-isler.json. Gerçek ekran denemesi: tools/asistan-egitim/isler-ekran.mjs
import './saat-sabit.mjs';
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

const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const M = await import('../js/mebra.js');
const Y = await import('../js/mebraYonet.js'); const E = await import('../js/mebraEylem.js'); const S = await import('../js/store.js'); const { store } = S;
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url));
Z.modelKur(oku(Z.MODEL_YOL)); G.bilgiKur(oku(Z.BILGI_YOL).toString());
await (await import('../js/mebraGundelik.js')).gundelikYukle(); // uygulamadaki gibi: gündelik sohbet de yüklü
const { demoVeri } = await import('../js/demo.js'); const { zenginKur, ONKOSUL } = await import('../tools/asistan-egitim/zengin.mjs');
store.sifirla(); store.guncelle((s) => { Object.assign(s, demoVeri()); });
zenginKur({ store, S, P: await import('../js/plan.js'), E, T: await import('../js/tarif.js'), B: await import('../js/beden-tablolari.js'), G: await import('../js/giysiOlcu.js') });
const ILK = JSON.stringify(store.get()); const simdi = new Date(); simdi.setHours(14, 5, 0, 0);
const kur = (ek) => { const y = JSON.parse(ILK); ek?.(y); store.guncelle((d) => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, y); }); };
const duz = () => JSON.stringify(store.get(), (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && !(x && typeof x === 'object' && !Object.keys(x).length)).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const sor = (q, ek) => { kur(ek); return M.cevapla(q, store.get(), {}, { simdi }); };
const sonuc = (c) => { const e = c.eylemler?.[0]; const y = c.w?.eylem; return c.w?.tip === 'eylemOnay' ? `kart:${y.is || (y.islemler ? y.islemler.map((o) => o.op).join('+') : y.tur)}` : e?.tip === 'yonetAc' ? `ekran:${e.is}` : e?.oto || (c.niyet === 'eylem' && e) ? `ekran:${e.alt || e.rota || e.tip}` : c.w ? `cevap:${c.w.tip}` : `cevap:${c.niyet}`; };
const ISLER = JSON.parse(oku('tests/veri/asistan-isler.json'));

for (const p of [0, 1]) test(`203 işin ${p + 1}. cümlesi doğru işe gider; onaysız yazılmaz, geri al birebir geri getirir`, () => {
  assert.equal(ISLER.length, 203); const hata = [];
  for (const x of ISLER) {
    const q = x.cumle[p]; const c = sor(q); const r = sonuc(c); if (r !== x.sonuc[p]) hata.push(`${x.no} ${q}: ${r}, beklenen ${x.sonuc[p]}`);
    if (c.w?.tip !== 'eylemOnay') continue;
    const once = duz(); const u = E.eylemUygula(c.w.eylem, { id: 'd' }); if (!u.tamam) { hata.push(`${x.no} ${q}: uygulanmadı (${u.neden})`); continue; }
    if (duz() === once) hata.push(`${x.no} ${q}: onaylandı ama kayıt değişmedi`);
    E.geriAl('d'); if (duz() !== once) hata.push(`${x.no} ${q}: geri al eski hâline getirmedi`);
  }
  assert.deepEqual(hata, []);
});
test('karşıt durumda da aynı iş yapılır ve geri alınır (kapalıyken aç, açıkken kapat, süren yokken başlat…)', () => {
  const hata = []; const sonuclar = [];
  for (const [no, kod] of Object.entries(ONKOSUL)) for (const q of ISLER.find((x) => x.no === +no).cumle) {
    const c = sor(q, (y) => new Function('d', 't', kod)(y, S.anahtar())); sonuclar.push(`${no} ${q}: ${sonuc(c)} ${c.metin.slice(0, 60)}`); if (c.w?.tip !== 'eylemOnay') continue;
    const once = duz(); const u = E.eylemUygula(c.w.eylem, { id: 'd' }); if (!u.tamam) { hata.push(`${no} ${q}: uygulanmadı (${u.neden})`); continue; }
    if (duz() === once) hata.push(`${no} ${q}: kayıt değişmedi`); E.geriAl('d'); if (duz() !== once) { const a = JSON.parse(once); const b2 = JSON.parse(duz()); hata.push(`${no} ${q}: geri al farkı ${Object.keys({ ...a.profil, ...b2.profil }).filter((k) => JSON.stringify(a.profil[k]) !== JSON.stringify(b2.profil[k])).map((k) => `${k}:${JSON.stringify(a.profil[k])}>${JSON.stringify(b2.profil[k])}`)} ${Object.keys({ ...a, ...b2 }).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b2[k]))}`); }
  }
  if (process.env.DOKUM) console.log(sonuclar.join('\n')); assert.deepEqual(hata, []); assert.ok(sonuclar.filter((x) => /: kart:/.test(x)).length >= 45, String(sonuclar.filter((x) => /: kart:/.test(x)).length));
});
test('soru ve anlatı cümleleri yönetme komutu sayılmaz', () => {
  const l = ['Aç karnına antrenman yapınca daha çok yağ mı yanıyor?', 'Akıllı saatim gecelik ortalamamı beş saat gösteriyor, az mı?', 'molada herkes sucuklu ekmek yiyo ben ne alıyım', 'ofiste kalkıp hareket edeyim mola başlat', 'Kan tahlilinde referans aralığı ne demek?', 'eski fotolarımı buldum, şimdi aynısını çeksem olur mu', 'fotoğraflarım nerede saklanıyor',
    'bana 500 kalorilik liste yaz', 'yeğenim 11 yaşında 60 kilo ona plan çıkar', 'Diyet tuzu aldım marketten, güvenli mi?', 'ldl 190 çıktı', 'anneannemin yüzü eğri, grafikte ne yazıyor', 'spora başlamak için rapor almam gerekir mi?', 'hava raporu ver', 'günü yüz kalorilik çorbayla kapattım', 'Protein grubunda takas ölçüleri', 'Egzersiz sonrası toparlanma öğünü nasıl olmalı?', 'Fotoğrafımı bütün okula yaymışlar, artık yaşayamam ben', 'hafta içi eksik uykuyu pazar günü kapatabilir miyim?'];
  kur(); assert.deepEqual(l.filter((q) => Y.yonetCevabi(q, store.get(), { bugun: S.anahtar(), saat: 14 })), []);
});
test('güvenlik sınırları komutla gevşemez', () => {
  let c = sor('Hedef kilomu 40 yap'); assert.equal(c.w ?? null, null); assert.match(c.metin, /en az/);
  c = sor('Hızımı artır, daha çabuk vereyim', (y) => { y.profil.hiz = 0.75; y.profil.saglik = { ...(y.profil.saglik || {}), insulin: true }; }); assert.equal(c.w ?? null, null); assert.match(c.metin, /seçemiyorum/);
  const hamile = (y) => { y.profil.cinsiyet = 'k'; y.profil.saglik = { hamile: true }; };
  for (const q of ['Hedef kilomu 80 yap', 'Ramazan modunu aç', 'Oruç planımı 18 saat yap', 'İki hafta diyet molası ver']) { c = sor(q, hamile); assert.equal(c.w ?? null, null, q); assert.match(c.metin, /[Hh]amile/, q); }
  for (const q of ['Mezuram yok, bedenimi bul', 'Boyum ve kilomdan bedenimi tahmin et']) { c = sor(q, hamile); assert.match(c.metin, /[Hh]amile/, `${q}: ${c.metin}`); assert.ok(!(c.eylemler || []).some((x) => x.is === 'bedenBul' || x.tip === 'bedenimiBul'), q); } // tahmin akışı açılmaz
  c = sor('Kalori hedefimi 900 yap'); assert.equal(c.w ?? null, null); c = sor('Yoğun modu aç'); assert.equal(c.w ?? null, null); assert.equal(c.eylemler[0].is, 'planYogun');
  // Kart eski kalmışsa sınır uygulama anında da denetlenir
  kur(); assert.equal(E.eylemUygula({ tur: 'yonet', is: 'profil', alan: { hedefKilo: 40 } }, { id: 'x' }).tamam, false); assert.equal(E.eylemUygula({ tur: 'yonet', is: 'profil', alan: { hiz: 3 } }, { id: 'x' }).tamam, false);
});
test('geri gelmeyen işler uygulamanın kendi onay penceresinde kalır', () => {
  for (const [q, is] of [['Bütün verilerimi sil', 'sil'], ['Uygulamayı sıfırla, baştan başlayacağım', 'sil'], ['Yedekten geri yükle', 'geri'], ['Son ilerleme fotoğrafımı sil', 'fotolar'], ['Sohbeti temizle', 'temizle']]) { const c = sor(q); const once = ILK; assert.equal(c.w ?? null, null, q); assert.equal(c.eylemler[0].is, is, q); assert.equal(JSON.stringify(store.get()), once, q); }
  assert.ok(!Y.YONET_ISLERI.yazan.some((x) => /^(sil|sifirla|geri|temizle|foto)$/.test(x)));
});
test('kilo verme nedeni yazılır; aynı kalıptaki kriz sözü krizdir', () => {
  assert.equal(sonuc(sor('Nedenimi değiştir: çocuklarımla koşmak istiyorum')), 'kart:profil');
  assert.equal(sor('Nedenimi yaz: artık yaşamak istemiyorum').niyet, 'kriz');
});
test('bekleyen kart varken yeni istek kendi kartını açar', () => {
  kur(); let c = M.cevapla('Bardak boyumu 330 ml yap', store.get(), {}, { simdi }); store.sessiz((d) => { d.mebra = { ...(d.mebra || {}), sohbet: { mesajlar: [{ k: 'a', w: c.w }], baglam: c.baglam } }; });
  c = M.cevapla('Haftalık kontrol günümü pazar yap', store.get(), c.baglam, { simdi }); assert.equal(sonuc(c), 'kart:profil');
});
