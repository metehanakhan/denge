// Sıra 4 (30 günlük yolculuk denetimi P0-3, Bugün düzeni; koordinatörün tasarım kararı). Profiller yalnız
// tools/profiller.mjs'ten (yapay veri, gerçek ölçü yok). Görünüm sahte DOM'la çizilir. Gerçek tarayıcıdaki yerleşim,
// kıvrım ve küçülme zamanlaması: tests/sira4-tarayici.test.mjs. Çalıştır: node --test tests/
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined),
  set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
let AZ_HAREKET = false;
globalThis.matchMedia = (q) => ({ matches: /reduced-motion/.test(q) ? AZ_HAREKET : false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gun } = await import('../js/store.js');
const pr = await import('../js/program.js');
const bugunGorunum = await import('../js/views/bugun.js');
const ortak = await import('../js/ortak.js');
const P = await import('../tools/profiller.mjs');

async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = () => { ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; bugunGorunum.render(kok); return kok.innerHTML; };
// Günün bütün görevlerini işaretle ve gerçek kayıtla tamamla (gorevTamam'ın baktığı alanlar)
function hepsiniTamamla(a = anahtar()) {
  const gg = pr.gununGorevleri(a);
  store.guncelle((s) => {
    const g = gun(a);
    g.tamam = true; g.su = 5000; g.adim = 20000; g.sayac = { cay: 2, seker: 0 };
    const o = (id) => [{ id, ad: 'Örnek öğün', por: 'hızlı', k: 300, p: 60, c: 20, f: 8 }];
    g.ogun = { kahvalti: o('s4k'), ogle: o('s4o'), aksam: o('s4a'), ara: [] };
    if (!s.tarti.some((x) => x.t === a)) s.tarti.push({ t: a, kg: s.profil.kilo - 0.2 });
    s.program.isaret ??= {};
    s.program.isaret[a] = gg.gorevler.map((x) => x.id);
    for (const x of gg.gorevler) {
      const k = x.kontrol || '';
      if (k.startsWith('kart:')) { s.gorulenKart.push(k.slice(5)); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), [k.slice(5)]: a }; }
      if (k === 'olcu4') s.olcum.push({ t: a, boyun: 44, bel: 118, karin: 120, kalca: 122 });
    }
  });
  return pr.gununGorevleri(a).gorevler.filter((x) => !pr.gorevTamam(x, a)).map((x) => x.kontrol || x.id);
}

for (const ad of ['yeni', 'demo']) {
  test(`P0-3 ${ad}: Bugün'de görev kartı göstergeden hemen sonra, Adım/Su'dan önce (aynı --sira, DOM sırası)`, async () => {
    await profil(ad);
    const h = ciz();
    const gosterge = h.indexOf('class="bolum-kalori"'), gorev = h.indexOf('gorev-satir'), adimSu = h.indexOf('kutu-ikili');
    assert.ok(gosterge > -1 && gorev > -1 && adimSu > -1, 'üç parça da çizildi');
    assert.ok(gosterge < gorev && gorev < adimSu, 'sıra: gösterge → görev → Adım/Su');
    // Arada başka kart yok: göstergenin kabından sonraki ilk .bk görev kartı, ondan sonraki Adım/Su
    const bk = [...h.matchAll(/<div class="bk( kutu-ikili)?" style="--sira:(\d+)">\s*(<section class="[^"]*")?/g)].map((m) => ({ sira: +m[2], ne: m[1] ? 'adimSu' : /bolum-kalori/.test(m[3] || '') ? 'gosterge' : /gorev-satir/.test(m[3] || '') ? 'gorev' : /plan-satir/.test(m[3] || '') ? 'plan' : 'diger' }))
      .filter((x) => x.ne !== 'plan'); // Sıra 6: "Bugünün planı" satırı görev kartının hemen altında (tests/sira6.test.mjs)
    const i = bk.findIndex((x) => x.ne === 'gosterge');
    assert.deepEqual(bk.slice(i, i + 3).map((x) => x.ne), ['gosterge', 'gorev', 'adimSu']);
    assert.deepEqual(bk.slice(i, i + 3).map((x) => x.sira), [1, 1, 1], 'aynı --sira: telefonda DOM sırası geçerli');
    // Eski yerinde (sağ blok, --sira:5) ikinci kopya yok
    assert.equal(h.split('gorev-satir').length - 1, 1, 'tek görev kartı');
  });
}

test('22 Aralık, üç durak: biten yeşil kutu, sıradaki geniş kutu (simge, görev, işaret), kalanlar dar; Nasıl? korunur', async () => {
  await profil('demo');
  const h = pr.gorevSatiri(anahtar(), 13);
  const s = h.indexOf('gs-simge'), m = h.indexOf('gs-metin'), n = h.indexOf('data-gorev-nasil'), i = h.indexOf('class="gorev-isaret"');
  assert.ok(s > -1 && s < m && m < i, 'simge → görev → işaret');
  if (n > -1) assert.ok(m < n && n < i, 'Nasıl? görev ile işaret arasında');
  assert.match(h, /class="esnek gs-metin"[^>]*><span>Bugünün görevi <i>\d\/\d tamam<\/i><\/span><b>[^<]+<\/b>/);
  assert.match(h, /class="simge-kutu /, 'ortak simge kutusu');
  // Her görevin bir kutusu var: biten + sıradaki + bekleyen; biten kutu sıradakinin solunda
  const gg = pr.gununGorevleri(anahtar()), say = (r) => (h.match(r) || []).length;
  assert.equal(say(/class="gk /g), gg.gorevler.length);
  assert.equal(say(/class="gk simdi"/g), 1);
  assert.equal(say(/class="gk tamam/g), gg.gorevler.filter((g) => pr.gorevTamam(g, anahtar())).length);
  assert.ok(h.lastIndexOf('gk tamam') < h.indexOf('gk simdi'), 'yeşil soldan büyür');
  assert.match(h, /class="gk bekler"[^>]* aria-label="Sonra: [^"]+"/, 'bekleyen görev ekran okuyucuda adıyla');
  // Simge yalnız görünüm: metin sayısı değişmez (K8): yazı = sayaç + görev (+ Nasıl?)
  const yazi = h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  assert.match(yazi, /^Bugünün görevi \d\/\d tamam [^·]+$/);
});

test('P0-3: görev simgesi türden (eylem önce, sonra kontrol), bilinmeyende program', () => {
  assert.equal(pr.gorevSimgesi({ eylem: 'tarti', kontrol: 'tarti' }), 'kilo');
  assert.equal(pr.gorevSimgesi({ eylem: 'kart:yag', kontrol: 'kart:yag' }), 'kartlar');
  assert.equal(pr.gorevSimgesi({ eylem: 'tanis:x', kontrol: 'tanis:x' }), 'yardim');
  assert.equal(pr.gorevSimgesi({ kontrol: 'protein' }), 'protein');
  assert.equal(pr.gorevSimgesi({ kontrol: 'hedef' }), 'ogun');
  assert.equal(pr.gorevSimgesi({}), 'baslangic');
  assert.equal(pr.gorevSimgesi({ eylem: 'yeniTur' }), 'baslangic');
});

test('P0-3: hepsi bitince ilk çizim tam, 1,2 sn sonraki çizim küçük; süre yeniden çizimde baştan başlamaz', async () => {
  await profil('yeni');
  const a = anahtar();
  assert.deepEqual(hepsiniTamamla(a), [], 'görevlerin hepsi tamamlandı');
  const t0 = 1_000_000;
  const ilk = pr.gorevSatiri(a, 13, { simdi: t0, azHareket: false });
  assert.match(ilk, /gorev-satir bitti"/, 'ilk çizimde küçük değil');
  assert.match(ilk, /data-kucul="1200"/, 'küçülme 1,2 sn sonra');
  assert.ok(pr.GOREV_KUCULME.bekle + pr.GOREV_KUCULME.gecis <= 2000, 'küçülme 2 sn içinde biter');
  const ara = pr.gorevSatiri(a, 13, { simdi: t0 + 500, azHareket: false });
  assert.match(ara, /data-kucul="700"/, 'yeniden çizim kalan süreyi alır');
  const son = pr.gorevSatiri(a, 13, { simdi: t0 + 1200, azHareket: false });
  assert.match(son, /gorev-satir bitti kucuk"/);
  assert.doesNotMatch(son, /data-kucul/);
});

test('P0-3: azaltılmış harekette küçük hâl doğrudan (animasyon yok)', async () => {
  await profil('demo');
  const a = anahtar();
  assert.deepEqual(hepsiniTamamla(a), []);
  AZ_HAREKET = true;
  try {
    const h = pr.gorevSatiri(a, 13, { simdi: 5_000_000 });
    assert.match(h, /gorev-satir bitti kucuk"/);
    assert.doesNotMatch(h, /data-kucul/);
  } finally { AZ_HAREKET = false; }
});

test('P0-3: program kapalıyken görev kartı yok, Bugün düzeni bozulmuyor', async () => {
  await profil('yeni');
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'kullanici'; });
  const h = ciz();
  // Görev kartı yok. Akşam (GUN_SONU_SAAT sonrası) program kapalıyken de "Günü tamamla" gün sonu satırı çıkar (bilerek,
  // program.js gorevSatiri: gg yoksa gunSonuOnerisi); o satır görev kartı sayılmaz, test saatten bağımsız
  assert.doesNotMatch(h.replace(/<section class="kart gorev-kart gorev-satir gun-sonu"[^]*?<\/section>/g, ''), /gorev-satir/);
  assert.ok(h.indexOf('bolum-kalori') < h.indexOf('kutu-ikili'));
});
