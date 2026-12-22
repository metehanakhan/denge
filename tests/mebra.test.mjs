// Mebra tarif anı ve tarif kuralları: her tarifin kartı, süre çıkarımı, ad anlama (≥ 60 örnek), kalori sorusunun
// tarife gitmemesi, tür listesi (salata), tam adla doğrudan açılış, tarif yoksa benzerler → ret → nazik "yok"
// (asla uydurmaz) ve önerilen kartların fotoğraf yollarının diskte olması.
// Profil yalnız tools/profiller.mjs'teki yapay "demo"dan kurulur.
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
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

const St = await import('../js/store.js');
const { store } = St;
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
  for (const r of [r1, r2, r3]) { assert.equal(r.niyet, 'tarifRed'); assert.match(r.metin, /lazanya tarifi (bizde|bende) yok/); assert.match(r.metin, /uydur|kafadan/); }
  assert.equal(new Set([r1.metin, r2.metin, r3.metin]).size, 3, 'ret cümlesi tekrarladı');
  assert.equal(b1.niyet, 'tarifBaska');
  assert.ok(b1.w?.kler?.length, 'bir tur daha gelmedi');
  assert.ok(b1.w.kler.every((k) => !a.w.kler.includes(k)), 'aynı öneri tekrarlandı');
  assert.equal(b2.niyet, 'tarifBaska');
  assert.ok(!b2.w, 'tükenince kart yok');
  assert.match(b2.metin, /Lazanya/);
  assert.match(b2.metin, /yok|kalmadı/);
  const [, sr] = konus(['Salata öner', 'Bunları beğenmedim']);
  assert.equal(sr.niyet, 'tarifRed');
  assert.ok(!/undefined|null/.test(sr.metin), sr.metin);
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
  // Karşılamada sabah dünün, akşam bugünün kısa özeti; öğlen yok; "özetleri kapat" susturur
  const st = store.get();
  assert.match(M.karsilamaVerisi(st, { simdi: new Date('2026-12-07T08:00:00') }).ozet || '', /^Dün /);
  assert.match(M.karsilamaVerisi(st, { simdi: new Date('2026-12-07T20:00:00') }).ozet || '', /^Bugün /);
  assert.equal(M.karsilamaVerisi(st, { simdi: new Date('2026-12-07T14:00:00') }).ozet, null);
  const [k] = konus(['özetleri kapat']);
  assert.equal(k.niyet, 'ozetKapat');
  const kopya = structuredClone(st); M.kayitUygula(kopya, k.kayit);
  assert.equal(M.karsilamaVerisi(kopya, { simdi: new Date('2026-12-07T20:00:00') }).ozet, null);
});

// Yapay üreteç: N gün; hafta sonu +ek kcal, suOran kadar günde su az, gecOran kadar günde 22.00'de ara öğün
function yapayGunler(N, { haftaSonuEk = 0, suAz = 0, gec = 0, kahvaltisiz = 0 } = {}) {
  const { gun, gunEkle, anahtar } = St;
  const bugun = anahtar();
  store.sifirla();
  store.guncelle((x) => {
    Object.assign(x.profil, { kurulum: true, cinsiyet: 'k', yas: 40, boy: 165, kilo: 80, hedefKilo: 70, aktivite: 1.375, hiz: 0.5 });
    for (let i = 0; i < N; i++) {
      const a = gunEkle(bugun, -i);
      const g = gun(a);
      const hs = [0, 6].includes(new Date(`${a}T12:00:00`).getDay());
      const kal = (k, saat) => ({ id: `y${i}${k}${saat}`, fid: 'elma', ad: 'Yapay', g: 100, por: 'gram', mik: 100, k, p: 10, c: 10, f: 5, l: 0, s: 0, saat });
      if (!(i < N * kahvaltisiz)) g.ogun.kahvalti.push(kal(400, 8));
      g.ogun.ogle.push(kal(600, 13));
      g.ogun.aksam.push(kal(600 + (hs ? haftaSonuEk : 0), 19));
      if (i < N * gec) g.ogun.ara.push(kal(150, 22));
      g.su = i < N * suAz ? 500 : 2500;
    }
  });
  return store.get();
}

test('alışkanlık keşfi: 14 günden az veride sessiz; yapay örüntüler (hafta sonu, su, geç yemek, kahvaltı) bulunur', () => {
  let s2 = yapayGunler(10, { haftaSonuEk: 500 });
  assert.equal(M.aliskanliklar(s2).yeterli, false);
  s2 = yapayGunler(28, {});
  const duz = M.aliskanliklar(s2);
  assert.equal(duz.yeterli, true); assert.equal(duz.bulgular.length, 0, JSON.stringify(duz.bulgular));
  s2 = yapayGunler(28, { haftaSonuEk: 500, suAz: 0.5, gec: 0.4, kahvaltisiz: 0.5 });
  const r = M.aliskanliklar(s2);
  const id = r.bulgular.map((b) => b.id).sort();
  assert.deepEqual(id, ['gec', 'haftaSonu', 'kahvalti', 'su']);
  assert.ok(Math.abs(r.bulgular.find((b) => b.id === 'haftaSonu').deger - 500) <= 40);
  const c = M.cevapla('alışkanlıklarım neler', s, {}, { simdi: new Date() }); // yapay günler bugünden geriye kurulur; sabit SAAT ile geçen günler kapsam dışına düşüyordu
  assert.equal(c.niyet, 'aliskanlik');
  assert.equal(c.w?.tip, 'ozet');
  store.sifirla(); store.guncelle((x) => { Object.assign(x, D.demoVeri()); });
});

test('tercih hafızası: "bunu sevmem" önerilerden dışlar, "beğendim" öne alır, liste kartı, hepsini unut', () => {
  T.tercihUnut();
  const [a, b] = konus(['menemen', 'bunu sevmem']);
  assert.equal(b.niyet, 'tercih');
  assert.ok(T.tercihOku().sevme.includes(a.w.k));
  for (let i = 0; i < 30; i++) assert.ok(!T.oneriSec({ ogun: 'kahvalti' }).kler.includes(a.w.k), 'sevilmeyen önerildi');
  const [c, d] = konus(['Fırında tavuk ve sebze tarifi', 'bunu beğendim']);
  assert.equal(d.niyet, 'tercih');
  const sevK = c.w.k;
  let one = 0;
  for (let i = 0; i < 30; i++) if (T.oneriSec({ ogun: 'aksam', kalan: 900 }).kler.includes(sevK)) one++;
  assert.ok(one >= 20, `sevilen ${one}/30 öneride`);
  const [l] = konus(['tercihlerim']);
  assert.equal(l.w?.tip, 'ozet');
  assert.ok(JSON.stringify(store.get().mebra.tercih).length < 2000, 'küçük JSON');
  // 1.16.3: tercih uygulama verisinde → yedeğe girer, yedekten geri gelir
  const yedek = store.disaAktar();
  assert.ok(JSON.parse(yedek).veri.mebra.tercih.sev.includes(sevK), 'tercih yedekte yok');
  T.tercihUnut();
  store.iceAktar(yedek);
  assert.ok(T.tercihOku().sev.includes(sevK), 'yedekten dönen tercih okunmadı');
  assert.equal(localStorage.getItem(T.TERCIH_ANAHTAR), null, 'eski ayrı anahtar kullanılmamalı');
  const [u] = konus(['tercihlerimi unut']);
  assert.equal(u.niyet, 'tercihUnut');
  assert.deepEqual(T.tercihOku(), { sev: [], sevme: [] });
  assert.equal(konus(['seni seviyorum'])[0].niyet, 'sevgi');
});

test('tercih (1.16.3): 1.16.2 sürümünün ayrı anahtarındaki tercih veriye bir kez taşınır, anahtar silinir', () => {
  T.tercihUnut();
  localStorage.setItem(T.TERCIH_ANAHTAR, JSON.stringify({ sev: ['y:menemen'], sevme: ['y:kisir', 5] }));
  assert.deepEqual(T.tercihOku(), { sev: ['y:menemen'], sevme: ['y:kisir'] });
  assert.equal(localStorage.getItem(T.TERCIH_ANAHTAR), null);
  assert.deepEqual(store.get().mebra.tercih, { sev: ['y:menemen'], sevme: ['y:kisir'] });
  localStorage.setItem(T.TERCIH_ANAHTAR, '{bozuk');
  assert.deepEqual(T.tercihOku().sev, ['y:menemen'], 'bozuk eski anahtar veriyi bozmaz');
  T.tercihUnut();
  assert.deepEqual(T.tercihOku(), { sev: [], sevme: [] });
});

test('menü: elimdeki malzemeler → tarifler; yarının menüsü (≥ 1200) → alışveriş listesi bağlamdaki menüden', () => {
  const [m, a] = konus(['Elimde tavuk, brokoli ve yoğurt var', 'alışveriş listesi']);
  assert.equal(m.niyet, 'malzemeTarif'); assert.equal(m.w.tip, 'tarif'); assert.ok(m.w.kler.length >= 1);
  assert.equal(a.niyet, 'alisveris'); assert.equal(a.w.tip, 'alisveris'); assert.ok(a.w.gruplar.length >= 1);
  const [y, l] = konus(['yarının menüsü', 'alışveriş listesi']);
  assert.equal(y.niyet, 'yarinMenu');
  assert.equal(l.baglam.menuK.join(), y.w.kler.join(), 'liste menünün tariflerinden');
  const top = y.w.kler.map((k) => T.tarifBilgi(k).kcal).reduce((t, x) => t + x, 0);
  assert.ok(top >= 1200, `menü ${top}`);
  assert.equal(konus(['alışveriş listesi'])[0].w, null, 'menü yokken liste uydurulmaz');
  assert.equal(konus(['mercimek kaç kalori'])[0].niyet, 'kacKalori');
});
