// 120/widget: ana ekran widget köprüsü (js/widgetKopru.js). Özet içeriği, su kuyruğunda çift sayım yok,
// geri alma, kilo gizliliği, widget eylemleri → rota, web'de görünmezlik (ilk yüklemede yok, satır yalnız APK'da), yerli kaynakların tutarlılığı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve, dirname, relative, sep } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} } }, documentElement: { dataset: {} } };

const KOK = join(import.meta.dirname, '..');
const oku = (f) => readFileSync(join(KOK, f), 'utf8');
const { store, anahtar, gunEkle } = await import('../js/store.js');
const W = await import('../js/widgetKopru.js');

const bugun = anahtar();
function kur({ tarti = [], su = 0, ogun = {} } = {}) {
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, kurulumTarihi: gunEkle(bugun, -30), cinsiyet: 'e', yas: 35, boy: 181, kilo: 100, hedefKilo: 88 });
    s.tarti = tarti;
    s.gunler = { [bugun]: { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [], ...ogun }, su, hareket: [], adim: 6240 } };
    s.widget = {};
  });
}

test('özet: kalori, protein, su, adım, öğünler ve asistan; kilo varsayılan gizli', () => {
  kur({ su: 750, ogun: { kahvalti: [{ id: 'x', ad: 'Simit', k: 320, p: 10, c: 50, f: 9 }] }, tarti: [{ t: gunEkle(bugun, -10), kg: 101 }, { t: gunEkle(bugun, -3), kg: 100.2 }, { t: bugun, kg: 99.8 }] });
  const o = W.widgetOzeti(store.get(), { koc: () => ({ cumle: 'Gün yolunda gidiyor.', soru: 'Bugün ne yapayım?' }) });
  assert.equal(o.tarih, bugun);
  assert.equal(o.kurulum, true);
  assert.equal(o.kcal.yenen, 320);
  assert.ok(o.kcal.hedef >= 1500, 'taban korunur');
  assert.equal(o.protein.g, 10);
  assert.ok(o.protein.hedef > 0);
  assert.deepEqual(o.su, { ml: 750, hedef: o.su.hedef, bardak: 250 });
  assert.equal(o.adim.sayi, 6240);
  assert.equal(o.ogunler.kahvalti, 320);
  assert.equal(o.ogunAd.kahvalti, 'Kahvaltı');
  assert.equal(o.ogunSay, 1);
  assert.equal(o.koc.cumle, 'Gün yolunda gidiyor.');
  assert.equal(o.asistanYonelme, "Mebran'a");
  // Kilo: son 14 gün, g −13…0; hedefe kalan; kilo yazılmaz
  assert.deepEqual(o.kilo.noktalar.map((x) => x.g), [-10, -3, 0]);
  assert.equal(o.kilo.yon, 'ver');
  assert.ok(o.kilo.kalan > 10 && o.kilo.kalan < 14, String(o.kilo.kalan));
  assert.equal(o.kilo.son, undefined, 'kilo varsayılan gizli');
  store.guncelle((s) => { s.widget.kiloGoster = true; });
  assert.equal(W.widgetOzeti(store.get()).kilo.son, 99.8);
});

test('kilo gizliliği: "yalnız yüzde"de kilo, hedef ve kalan widget dosyasına hiç yazılmaz; yol Araçlar çubuğuyla aynı hesap', () => {
  kur({ tarti: [{ t: gunEkle(bugun, -20), kg: 104 }, { t: gunEkle(bugun, -3), kg: 100.2 }, { t: bugun, kg: 99.8 }] });
  store.guncelle((s) => { s.profil.baslangicKilo = 104; });
  const acik = W.widgetOzeti(store.get()).kilo;
  assert.equal(acik.gizlilik, 'kalan');
  assert.ok(acik.yol > 0 && acik.yol < 1);
  assert.equal(acik.sonGun, 0);
  store.guncelle((s) => { s.widget.kiloSade = true; });
  const k = W.widgetOzeti(store.get()).kilo;
  assert.equal(k.gizlilik, 'sade');
  assert.equal(k.yol, acik.yol);
  for (const a of ['hedef', 'kalan', 'son']) assert.equal(k[a], undefined, a);
  assert.ok(k.noktalar.every((n) => Math.abs(n.tr) < 10 && Math.abs(n.kg ?? 0) < 10), 'noktalar yalnız fark');
  assert.ok(k.haftalik == null || Math.abs(k.haftalik) <= 0.1, 'haftalık yalnız yön');
  // Kayıt modunda (hamilelik, emzirme) hedef ve yüzde yok
  const kayit = W.kiloVerisi(store.get(), bugun, { kayit: true });
  assert.equal(kayit.yol, undefined);
  assert.equal(kayit.hedefte, undefined);
});

test('son 7 gün: bugün sonda, yazılmamış gün 0; Ramazan saatleri yalnız Ramazan modunda', () => {
  kur({ ogun: { ogle: [{ id: 'x', ad: 'Pilav', k: 400, p: 8, c: 70, f: 9 }] } });
  const o = W.widgetOzeti(store.get());
  assert.equal(o.hafta.length, 7);
  assert.equal(o.hafta.at(-1).k, 400);
  assert.equal(o.hafta[0].k, 0);
  assert.ok(o.hafta.every((g) => g.h >= 1500 && g.g.length === 3));
  assert.equal(o.ramazan, undefined);
});

test('su kuyruğu: widget\'taki "geri al" (eksi kayıt) sudan düşer, sıfırın altına inmez, Health Connect\'e yazılmaz', async () => {
  kur({ su: 250 });
  const hc = [];
  const P = sahteEklenti([{ id: 'e1', t: 1, tarih: bugun, ml: 250 }, { id: 'e2', t: 2, tarih: bugun, ml: -250 }, { id: 'e3', t: 3, tarih: bugun, ml: -500 }]);
  assert.equal(await W.kuyruguIsle(P, { hcYaz: (ml) => hc.push(ml), sil: () => {} }), 3);
  assert.equal(store.get().gunler[bugun].su, 0);
  assert.deepEqual(hc, [250]);
});

test('özet: kurulum bitmemişse yalnız kurulum bayrağı; tartı yoksa boş nokta listesi; 14 günden eski tartı "eski"', () => {
  kur();
  store.guncelle((s) => { s.profil.kurulum = false; });
  const o = W.widgetOzeti(store.get());
  assert.equal(o.kurulum, false);
  assert.equal(o.kcal, undefined);
  kur();
  assert.deepEqual(W.widgetOzeti(store.get()).kilo, { noktalar: [] });
  kur({ tarti: [{ t: gunEkle(bugun, -30), kg: 100 }] });
  const k = W.widgetOzeti(store.get()).kilo;
  assert.equal(k.eski, true);
  assert.equal(k.noktalar.length, 0);
});

function sahteEklenti(ogeler) {
  const k = { ogeler: [...ogeler], silinen: [] };
  return { kayit: k, kuyruk: async () => ({ ogeler: k.ogeler }), kuyrukSil: async ({ idler }) => { k.silinen.push(...idler); k.ogeler = k.ogeler.filter((o) => !idler.includes(o.id)); } };
}

test('su kuyruğu: işlenir, kimlikler veride tutulur; aynı kayıt ikinci kez sayılmaz (silme yarıda kalsa bile)', async () => {
  kur({ su: 500 });
  const dun = gunEkle(bugun, -1);
  const P = sahteEklenti([{ id: 'w1', t: 1, tarih: bugun, ml: 250 }, { id: 'w2', t: 2, tarih: bugun, ml: 250 }, { id: 'w3', t: 3, tarih: dun, ml: 250 }]);
  const hc = [];
  const silmeler = [];
  assert.equal(await W.kuyruguIsle(P, { hcYaz: (ml) => hc.push(ml), sil: (f) => silmeler.push(f) }), 3);
  assert.equal(store.get().gunler[bugun].su, 1000);
  assert.equal(store.get().gunler[dun].su, 250, 'dünkü dokunuş dünün suyuna');
  assert.deepEqual(hc, [250, 250], 'Health Connect yalnız bugünkü');
  assert.deepEqual(store.get().widget.islenen, ['w1', 'w2', 'w3']);
  // Silme gerçekleşmeden uygulama kapandı: kuyruk hâlâ dolu, ikinci işlemede sayılmaz
  assert.equal(await W.kuyruguIsle(P, { sil: (f) => f() }), 0);
  assert.equal(store.get().gunler[bugun].su, 1000);
  assert.deepEqual(P.kayit.ogeler, [], 'kuyruk temizlendi');
  // Özet işlenen kimlikleri taşır (widget onları iki kez saymaz)
  assert.deepEqual(W.widgetOzeti(store.get()).islenen, ['w1', 'w2', 'w3']);
});

test('su kuyruğu: bozuk kayıtlar veriye girmez; eklenti hatasında sessiz', async () => {
  kur({ su: 0 });
  const P = sahteEklenti([{ id: 'a', tarih: 'dün', ml: 250 }, { id: 'b', tarih: bugun, ml: 99999 }, { tarih: bugun, ml: 250 }]);
  assert.equal(await W.kuyruguIsle(P, { sil: () => {} }), 0);
  assert.equal(store.get().gunler[bugun].su, 0);
  assert.equal(await W.kuyruguIsle({ kuyruk: async () => { throw new Error('yok'); } }), 0);
});

test('widget eylemleri: öğün o öğünün ekleme ekranı, Mebran sohbeti, tartı, kilo, Bugün; bilinmeyen yok sayılır', () => {
  for (const o of ['kahvalti', 'ogle', 'aksam', 'ara']) assert.deepEqual(W.eylemRotasi({ eylem: 'ogun', deger: o }), { tur: 'ogun', ogun: o });
  assert.deepEqual(W.eylemRotasi({ eylem: 'ogun', deger: 'gece' }), { tur: 'git', rota: '#/ogunler' });
  assert.deepEqual(W.eylemRotasi({ eylem: 'mebran', deger: 'Akşama ne yesem?' }), { tur: 'mebran', soru: 'Akşama ne yesem?' });
  assert.deepEqual(W.eylemRotasi({ eylem: 'mebran', deger: '' }), { tur: 'mebran', soru: '' });
  assert.deepEqual(W.eylemRotasi({ eylem: 'barkod' }), { tur: 'barkod' });
  assert.equal(W.eylemRotasi({ eylem: 'tarti' }).rota, '#/bugun?tarti=1');
  assert.equal(W.eylemRotasi({ eylem: 'kilo' }).rota, '#/ilerleme?sekme=kilo');
  assert.equal(W.eylemRotasi({ eylem: 'bugun' }).rota, '#/bugun');
  assert.equal(W.eylemRotasi({ eylem: 'sil' }).tur, 'yok');
  assert.equal(W.eylemRotasi(null).tur, 'yok');
});

test('web: eklenti yoksa widgetBaslat hiçbir şey yapmaz', async () => {
  assert.equal(await W.widgetBaslat({ eklentiAl: () => null }), false);
});

test('web görünmezliği: köprü ilk yüklemede yok, tembel ve yalnız APK; Ayarlar satırı platform denetimli', () => {
  const app = oku('js/app.js');
  assert.ok(!/^import .*widgetKopru/m.test(app), 'statik içe aktarma yok');
  assert.match(app, /^if \(yerel\(\)\) import\('\.\/widgetKopru\.js'\)\.then\(\(m\) => m\.widgetBaslat\(\)\)/m);
  const agac = new Set();
  const gez = (f) => {
    if (agac.has(f)) return;
    agac.add(f);
    for (const m of readFileSync(f, 'utf8').matchAll(/^import [^'"]*from '([^']+)'|^import '([^']+)'/gm)) gez(resolve(dirname(f), m[1] || m[2]));
  };
  gez(resolve(KOK, 'js/app.js'));
  assert.ok(![...agac].map((f) => relative(KOK, f).split(sep).join('/')).includes('js/widgetKopru.js'));
  const daha = oku('js/views/daha.js');
  assert.match(daha, /\$\{yerel\(\) \? satir\('widget', [^}]*\) : ''\}/, 'satır yalnız APK');
  const widgetSatirlari = daha.split('\n').filter((l) => /widget/i.test(l));
  assert.equal(widgetSatirlari.length, 2, 'daha.js içinde yalnız satır ve tıklama');
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest']) assert.ok(!/widget/i.test(oku(f).replace('interactive-widget', '')), `${f} widget'tan söz etmez`);
});

test('yerli kaynaklar: Java kimlikleri ve metinler yerleşimlerde ve metin dosyasında tanımlı', () => {
  const res = join(KOK, 'native', 'android', 'widget', 'res');
  const java = join(KOK, 'native', 'android', 'widget', 'java');
  const yerlesim = readdirSync(join(res, 'layout')).map((f) => readFileSync(join(res, 'layout', f), 'utf8')).join('\n');
  const metin = readFileSync(join(res, 'values', 'wg_metinler.xml'), 'utf8');
  const kod = readdirSync(java).map((f) => readFileSync(join(java, f), 'utf8')).join('\n');
  for (const [, id] of kod.matchAll(/(?<!android\.)R\.id\.(\w+)/g)) assert.ok(yerlesim.includes(`@+id/${id}"`), `R.id.${id} yerleşimde yok`);
  for (const [, ad] of kod.matchAll(/R\.string\.(\w+)/g)) assert.ok(metin.includes(`name="${ad}"`), `R.string.${ad} yok`);
  for (const [, ad] of kod.matchAll(/R\.layout\.(\w+)/g)) assert.ok(readdirSync(join(res, 'layout')).includes(`${ad}.xml`), `R.layout.${ad} yok`);
  // Çizim, renk ve yazı tipi adları da tanımlı; hiçbir kaynak boşta kalmaz
  const cizim = readdirSync(join(res, 'drawable')).map((f) => f.replace('.xml', ''));
  const renk = readFileSync(join(res, 'values', 'wg_renkler.xml'), 'utf8');
  const xmller = [yerlesim, ...['drawable', 'xml'].flatMap((d) => readdirSync(join(res, d)).map((f) => readFileSync(join(res, d, f), 'utf8')))].join('\n');
  const png = readdirSync(join(res, 'drawable-nodpi')).map((f) => f.replace('.png', ''));
  for (const [, ad] of (kod + xmller).matchAll(/(?:R\.drawable\.|@drawable\/)(\w+)/g)) assert.ok(cizim.includes(ad) || png.includes(ad), `drawable ${ad} yok`);
  for (const [, ad] of (kod + xmller).matchAll(/(?:R\.color\.|@color\/)(\w+)/g)) assert.ok(renk.includes(`name="${ad}"`), `renk ${ad} yok`);
  for (const [, ad] of kod.matchAll(/R\.font\.(\w+)/g)) assert.ok(readdirSync(join(res, 'font')).includes(`${ad}.ttf`), `yazı tipi ${ad} yok`);
  for (const ad of cizim) assert.ok(new RegExp(`(R\\.drawable\\.|@drawable/)${ad}\\b`).test(kod + xmller), `drawable ${ad} kullanılmıyor`);
  // Gece ve gündüz renkleri aynı adları taşır
  const adlar = (f) => [...readFileSync(join(res, f, 'wg_renkler.xml'), 'utf8').matchAll(/name="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(adlar('values'), adlar('values-night'));
  // Ana ekrana eklenmiş widget'lar sınıf adıyla tanınır: bu beş ad değişmez
  for (const ad of ['OzetWidget', 'HizliEkleWidget', 'SuWidget', 'KiloWidget', 'MebranWidget']) assert.ok(readdirSync(java).includes(`${ad}.java`), ad);
  for (const f of readdirSync(java)) assert.match(readFileSync(join(java, f), 'utf8'), /^package io\.github\.denge\.saglik;/, f);
  // Hızlı ekle saatleri uygulamanınkiyle aynı: js/yemekSec.js ogunTahmin, js/store.js OGUNLER saatlerini kullanır (1.20: akşam 17–23)
  const st = oku('js/store.js');
  for (const [o, a, b] of [['kahvalti', 5, 11], ['ogle', 11, 16], ['aksam', 17, 23]]) {
    assert.match(st, new RegExp(`id: '${o}'.*saat: \\[${a}, ${b}\\]`), `store.js OGUNLER ${o}`);
    assert.ok(kod.includes(`saat >= ${a} && saat < ${b}) return "${o}"`), `widget ${o}`);
  }
});
