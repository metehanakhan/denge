// Mebra tarif anı ve tarif kuralları: her tarifin kartı, süre çıkarımı, ad anlama (≥ 60 örnek), kalori sorusunun
// tarife gitmemesi, tür listesi (salata), tam adla doğrudan açılış, tarif yoksa benzerler → ret → nazik "yok"
// (asla uydurmaz) ve önerilen kartların fotoğraf yollarının diskte olması.
// Profil yalnız tools/profiller.mjs'teki yapay "demo"dan kurulur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const T = await import('../js/mebraTarif.js');
const KOK = fileURLToPath(new URL('../', import.meta.url));
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = store.get();
function konus(sorular) {
  let b = {};
  return sorular.map((q) => { const c = M.cevapla(q, s, b, SAAT); b = c.baglam; return c; });
}
const sade = (x) => String(x).toLocaleLowerCase('tr');

test('her tarifin kartı çıkar: malzeme, adım, porsiyon; süreli adımlar dakikalı', () => {
  const l = T.tarifListesi();
  assert.ok(l.length >= 200, `tarif sayısı ${l.length}`);
  let sureli = 0;
  for (const { k } of l) {
    const d = T.tarifDetayi(k);
    assert.ok(d, `${k} kartı yok`);
    assert.ok(d.ad && d.malzemeler.length && d.adimlar.length, `${k} eksik`);
    assert.ok(d.porsiyon >= 1, `${k} porsiyon`);
    sureli += d.adimlar.filter((a) => a.dk > 0).length;
    assert.ok(T.tarifBilgi(k), `${k} bilgi`);
  }
  assert.ok(sureli >= 100, `süreli adım ${sureli}`);
});

test('dakika çıkarımı: aralık, saat, yarım saat, ondalık', () => {
  assert.equal(T.dkCikar('3–4 dakika kavurun'), 4);
  assert.equal(T.dkCikar('2 saat bekletin'), 120);
  assert.equal(T.dkCikar('yarım saat demlendirin'), 30);
  assert.equal(T.dkCikar('1,5 saat pişirin'), 90);
  assert.equal(T.dkCikar('10 dakika haşlayın'), 10);
  assert.equal(T.dkCikar('tuzunu ekleyin'), null);
});

test('ad anlama: ≥ 60 örnek (tam ad, ekli, "nasıl yapılır", yazım farkı) doğru tarifi açar', () => {
  const l = T.tarifListesi().filter((x) => x.k.startsWith('y:'));
  const ornek = [];
  const adlar = new Set();
  for (const x of l) {
    const d = T.tarifDetayi(x.k);
    const ad = d.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    if (adlar.has(sade(ad)) || ad.split(' ').length > 4) continue;
    adlar.add(sade(ad));
    ornek.push([`${ad} tarifi`, ad], [`${ad} nasıl yapılır`, ad]);
    if (ornek.length >= 70) break;
  }
  ornek.push(['mercimek çorbasının tarifi', 'Mercimek çorbası'], ['kisir nasil yapilir', 'Kısır'], ['menemenin yapılışı', 'Menemen'], ['kuru fasulye tarifini verir misin', 'Kuru fasulye']);
  let dogru = 0;
  const yanlis = [];
  for (const [q, ad] of ornek) {
    const [c] = konus([q]);
    const d = c.w?.k && T.tarifDetayi(c.w.k);
    if (c.niyet === 'tarifDetay' && d && sade(d.ad).startsWith(sade(ad).split(' ')[0])) dogru++;
    else yanlis.push(`${q} → ${c.niyet} ${d?.ad || ''}`);
  }
  assert.ok(ornek.length >= 60);
  const oran = dogru / ornek.length;
  console.log(`  tarif adı anlama: ${dogru}/${ornek.length} (%${(oran * 100).toFixed(1)})`);
  assert.ok(oran >= 0.9, yanlis.slice(0, 10).join('\n'));
});

test('kalori sorusu tarife gitmez: "mercimek kaç kalori" → kalori', () => {
  for (const q of ['mercimek kaç kalori', 'menemen kaç kalori', 'pilav kalorisi']) assert.equal(konus([q])[0].niyet, 'kacKalori', q);
});

test('tür: "Salata öner", "salata tarifleri", "akşama salata" → salata kartları; her seferinde farklı', () => {
  const salata = new Set(T.kategoriTarifleri('salata'));
  assert.ok(salata.size >= 6, `salata sayısı ${salata.size}`);
  const [a, b] = konus(['Salata öner', 'Başka salata öner']);
  for (const c of [a, b]) {
    assert.equal(c.niyet, 'tarifTur');
    assert.equal(c.w.tip, 'tarif');
    assert.equal(c.w.kler.length, 4);
    for (const k of c.w.kler) assert.ok(salata.has(k), k);
  }
  assert.ok(a.w.kler.some((k) => !b.w.kler.includes(k)), 'ikinci liste aynı');
  for (const q of ['salata tarifleri', 'akşama salata', 'çorba tarifleri', 'tavuk öner']) assert.equal(konus([q])[0].niyet, 'tarifTur', q);
});

test('tam ad doğrudan açılır: "menemen", "kuru fasulye tarifi"', () => {
  for (const q of ['menemen', 'kuru fasulye tarifi', 'Kısır nasıl yapılır?']) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'tarifDetay', q);
    assert.equal(c.w?.tip, 'tarifDetay', q);
  }
});

test('tarif yoksa uydurmaz: lazanya → benzerler → ret (3 farklı cümle) → başka → nazik "yok"', () => {
  const [a, r1, r2, r3, b1, b2] = konus(['Lazanya tarifi', 'Bunları beğenmedim', 'olmaz', 'istemem', 'başka', 'başka']);
  assert.equal(a.niyet, 'tarifDetay');
  assert.match(a.metin, /Lazanya tarifim yok ama çok yakını var/);
  assert.equal(a.w.kler.length, 3);
  assert.ok(a.ciplar.includes('Bunları beğenmedim') && a.ciplar.includes('Başka tür öner'));
  assert.notEqual(a.w.tip, 'tarifDetay', 'uydurma tarif kartı açıldı');
  for (const r of [r1, r2, r3]) { assert.equal(r.niyet, 'tarifRed'); assert.match(r.metin, /yok/); assert.match(r.metin, /uydur|kafadan/); }
  assert.equal(new Set([r1.metin, r2.metin, r3.metin]).size, 3, 'ret cümlesi tekrarladı');
  assert.equal(b1.niyet, 'tarifBaska');
  assert.ok(b1.w?.kler?.length, 'bir tur daha gelmedi');
  assert.ok(b1.w.kler.every((k) => !a.w.kler.includes(k)), 'aynı öneri tekrarlandı');
  assert.equal(b2.niyet, 'tarifBaska');
  assert.ok(!b2.w, 'tükenince kart yok');
  assert.match(b2.metin, /yok|kalmadı/);
  const [e1, e2] = konus(['Lazanya tarifi', 'evet']);
  assert.equal(e2.w?.tip, 'tarifDetay');
  assert.equal(e2.w.k, e1.w.kler[0]);
  const [h] = konus(['sushi tarifi']);
  assert.ok(!h.w || h.w.tip !== 'tarifDetay');
  assert.ok(h.ciplar.includes('Salata öner'));
});

test('öneri ve tür kartlarının fotoğraf yolları diskte var (k/ küçük, kapak)', () => {
  const kler = new Set();
  for (let i = 0; i < 40; i++) for (const ogun of ['aksam', 'ogle', 'kahvalti', 'ara']) for (const k of T.oneriSec({ ogun, kalan: 900 }).kler) kler.add(k);
  for (const kat of Object.keys(T.KATEGORI)) for (const k of T.kategoriTarifleri(kat)) kler.add(k);
  let fotolu = 0;
  for (const k of kler) {
    const g = T.tarifGorsel(k);
    if (!g) continue;
    fotolu++;
    for (const yol of [g.kucuk, g.kapak]) assert.ok(existsSync(KOK + yol.replace(/^\.?\//, '')), `${k}: ${yol} yok`);
  }
  assert.ok(fotolu / kler.size >= 0.6, `fotoğraflı oranı ${fotolu}/${kler.size}`);
});

test('yazarak kayıt: ≥ 150 cümle onay kartına gider (kendiliğinden yazılmaz); soru kayıt sayılmaz', () => {
  const YEMEK = [['yumurta', 'yedim'], ['simit', 'yedim'], ['elma', 'yedim'], ['muz', 'yedim'], ['mercimek çorbası', 'içtim'], ['pilav', 'yedim'], ['tavuk göğsü', 'yedim'], ['yoğurt', 'yedim'], ['ekmek', 'yedim'], ['beyaz peynir', 'yedim'], ['çay', 'içtim'], ['ayran', 'içtim'], ['menemen', 'yedim'], ['kuru fasulye', 'yedim'], ['makarna', 'yedim'], ['portakal', 'yedim']];
  const KALIP = ['{n} {f} {v}', 'bugün {n} {f} {v}', 'kahvaltıda {n} {f} {v}', '{f} {v}', '{n} {f} ekler misin', '{n} {f} yaz', 'akşam {f} {v}', 'öğlen {n} {f} {v}', '{n} {f} kaydet', 'az önce {f} {v}'];
  const once = JSON.stringify(store.get().gunler);
  let dogru = 0, n = 0;
  const yanlis = [];
  YEMEK.forEach(([f, v], i) => KALIP.forEach((k) => {
    const q = k.replace('{n}', String((i % 3) + 1)).replace('{f}', f).replace('{v}', v);
    n++;
    const [c] = konus([q]);
    if (c.niyet === 'yazKayit' && c.w?.tip === 'yazKayit' && c.w.kalemler.length >= 1 && c.w.kalemler.every((a) => a.k >= 0 && a.fid)) dogru++;
    else yanlis.push(`${q} → ${c.niyet}`);
  }));
  assert.ok(n >= 150, `cümle ${n}`);
  console.log(`  yazarak kayıt anlama: ${dogru}/${n} (%${((dogru / n) * 100).toFixed(1)})`);
  assert.ok(dogru / n >= 0.95, yanlis.slice(0, 12).join('\n'));
  assert.equal(JSON.stringify(store.get().gunler), once, 'cevap kendiliğinden kayıt yazdı');
  const SORU = ['yumurta kaç kalori', 'simit yesem olur mu', '2 yumurta yedim, çok mu?', 'dün ne yedim', 'pilav yedim mi', 'bugün ne yedim', 'elma yemeli miyim', 'muz yedim kilo alır mıyım', 'yumurta yedim sağlıklı mı', 'ekmek yesem mi', 'akşama ne yesem', 'mercimek çorbası tarifi', 'menemen nasıl yapılır', 'simit kaç kalori', 'çay içsem olur mu', 'kaç yumurta yedim', 'yarın ne yiyeyim', 'tavuk yedim mi', 'pilav zararlı mı', 'yoğurt yemeli miyim', 'hangi meyveyi yesem', 'makarna yesem olur mu', 'nasıl kayıt yaparım', 'ekmek yedim neden kilo aldım', 'peynir yedim mi hatırlamıyorum'];
  for (const q of SORU) assert.notEqual(konus([q])[0].niyet, 'yazKayit', q);
});

test('özet: "bugün nasıldı" günün, "haftam nasıl geçti" son 7 günün kartı; suçlayıcı dil yok', () => {
  const [g, h] = konus(['bugün nasıldı', 'haftam nasıl geçti']);
  assert.equal(g.niyet, 'ozet'); assert.equal(g.w.tip, 'ozet'); assert.equal(g.w.baslik, 'Bugünün özeti');
  assert.equal(h.niyet, 'ozet'); assert.equal(h.w.baslik, 'Haftanın özeti');
  assert.ok(h.w.satirlar.some(([a]) => a === 'Kayıtlı gün'));
  for (const c of [g, h]) assert.ok(!/aştın|başarısız|kötü/.test(c.metin));
});
