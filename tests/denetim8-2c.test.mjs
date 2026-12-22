// Denetim 8 Paket 2c (C30–C47): İlerleme, Araçlar ve ayarlar, Alt sayfalar. Her madde için davranış testi.
// Profiller yapaydır; gerçek ölçü yok. Çalıştır: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
globalThis.history = { pushState() {}, back() {} };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const ui = await import('../js/ui.js');
const charts = await import('../js/charts.js');
const { simgeKutusu, harfKutusu, simgeTonu, SIMGELER } = await import('../js/simgeler.js');
const { soruYapistir, SORU_SAR } = await import('../js/tur.js');
const { icgoruKocKarti } = await import('../js/kocEkran.js');
const { kayitNoktalari } = await import('../js/program.js');
const E = await import('../js/bedenEkran.js');
const { YENI_TARTI } = await import('../tools/profiller.mjs');

const KOK = join(import.meta.dirname, '..');
const oku = (y) => readFileSync(join(KOK, y), 'utf8');
const css = oku('css/app.css').replace(/\/\*[\s\S]*?\*\//g, '');
const kurallar = css.split('}').map((k) => { const [s, g = ''] = k.split('{'); return { secici: s.trim(), govde: g }; });
const kural = (secici) => kurallar.filter((k) => k.secici.split(',').map((x) => x.trim()).includes(secici)).map((k) => k.govde).join(';');
const JS = join(KOK, 'js');
const kaynaklar = [...readdirSync(JS).map((f) => join('js', f)), ...readdirSync(join(JS, 'views')).map((f) => join('js', 'views', f))]
  .filter((f) => f.endsWith('.js')).map((f) => ({ f: f.replace(/\\/g, '/'), k: oku(f) }));
const islev = (dosya, ad) => { const k = oku(dosya); const i = k.indexOf(`function ${ad}(`); return k.slice(i, k.indexOf('\n}\n', i)); };

// ---------- İlerleme ----------
test('C30: ilk haftada Hareket kartı 7 günlük çubuk + kesikli hedef ve "Hedef 5.000"; iki haftalık veride haftalık kutular', () => {
  const bugun = anahtar();
  const kur = (adimGunleri) => {
    store.sifirla();
    store.guncelle((s) => {
      s.profil.baslangicTarih = gunEkle(bugun, -Math.max(...adimGunleri, 0));
      for (const n of adimGunleri) (s.gunler[gunEkle(bugun, -n)] ??= {}).adim = 4200 + n * 100;
    });
  };
  kur([]);
  assert.equal(calc.hareketGorunumu(bugun).tur, 'bos');
  kur([0, 1, 2, 3]);
  const g = calc.hareketGorunumu(bugun);
  assert.equal(g.tur, 'gunluk', 'yalnız bu hafta adım: günlük çubuklar');
  assert.equal(g.gunler.length, 7);
  assert.equal(g.gunler.at(-1).t, bugun);
  assert.equal(g.gunler.filter((x) => x.adim > 0).length, 4);
  assert.equal(g.hedef, 5000, 'varsayılan hedef (3 günden az geçmiş)');
  kur([0, 1, 2, 9, 10]);
  assert.equal(calc.hareketGorunumu(bugun).tur, 'haftalik', 'iki haftada adım: haftalık kutular');
  // K3: tek dolu hafta geçmişteyse (adım yalnız 9–11 gün önce) günlük çubuk yok; başlık ve grafik aynı haftayı gösterir
  kur([9, 10, 11]);
  const gecmis = calc.hareketGorunumu(bugun);
  assert.equal(gecmis.tur, 'haftalik', 'yalnız geçmiş haftada adım: haftalık kutular');
  assert.equal(gecmis.haftalar.at(-1).gun, 0);
  assert.ok(gecmis.haftalar.some((h) => h.gun === 3));
  // Çizim: 7 çubuk (16 px), kesikli hedef çizgisi
  const svg = charts.inceCubuklar({ degerler: g.gunler.map((x) => x.adim), hedef: g.hedef, etiketler: ['a', 'b', 'Bugün'], enGenis: 16, genislik: 320 });
  assert.equal((svg.match(/class="g-cubuk/g) || []).length, 4);
  assert.match(svg, /class="g-hedef-cizgi"/);
  const [, en, yari] = svg.match(/<rect class="g-cubuk[^>]* width="([\d.]+)"[^>]* rx="([\d.]+)"/).map(Number);
  assert.equal(Math.round(en), 16, 'çubuk 16 px');
  assert.equal(yari, en / 2, 'kapsül: iki ucu tam yuvarlak');
  const il = oku('js/views/ilerleme.js');
  assert.match(il, /gunluk \? lejant\(\[\{ tur: 'kesikli', ad: `Hedef \$\{sayi\(ah\.hedef\)\}` \}\]\)/);
  assert.match(il, /if \(gunluk\) y\('\[data-hareket-grafik\]', \(w\) => inceCubuklar\(\{ degerler: hg\.gunler\.map/);
  assert.ok(kural('.g-lejant .g-lj-kesikli').includes('dashed'), 'lejantta kesikli çizgi');
  assert.equal(ui.sayi(5000), '5.000');
});

// C31 senaryoları: tartılar "yeni" profilinin ilk tartısından (YENI_TARTI) günde 0,1 kg iner; öğün kaydı yapay
function senaryoC31({ gun = 28, tamam = true, tartiYok = 0 } = {}) {
  const bugun = anahtar();
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { cinsiyet: 'e', yas: 35, boy: 181, kilo: YENI_TARTI[0], hedefKilo: 88, aktivite: 1.375, hiz: 0.75, saglik: {}, uyarlanabilir: true, kurulum: true });
    for (let i = gun; i >= 1; i--) {
      const t = gunEkle(bugun, -i);
      if (i > tartiYok) s.tarti.push({ t, kg: Math.round((YENI_TARTI[0] - (gun - i) * 0.1) * 10) / 10 });
      if (tamam) s.gunler[t] = { tamam: true, ogun: { kahvalti: [{ id: 'c31-' + i, ad: 'Örnek öğün', k: 2100, p: 110, c: 230, f: 70 }], ogle: [], aksam: [], ara: [] } };
    }
  });
  return calc.uyarlanabilirHam(bugun);
}
test('C31: "Tamamlanan gün n/7" güvenin gerçek koşuluna bağlı; çubuk etiketle aynı ölçü; cümle gerçek koşulu söyler', () => {
  assert.equal(calc.OGRENME_GUN, calc.TDEE_AYAR.enAzKayitli);
  // 1) Tartı var, hiç gün tamamlanmamış: 0/7, çubuk boş, takvim günü sayılmaz (28 gün geçse de)
  let u = senaryoC31({ tamam: false });
  let og = calc.ogrenmeIlerleme(u);
  assert.equal(u.guven, 'dusuk');
  assert.deepEqual([og.gun, og.toplam, og.tamam, og.eksik, og.oran], [0, 7, false, 'gun', 0]);
  assert.equal(calc.ogrenmeCumlesi(og), '7 gün daha tamamla; hedefin tartıldıkça ayarlanır.');
  // 2) Tam kayıt (28 gün tamam, her gün tartı): güven düşükten çıkar, çubuk tam
  u = senaryoC31();
  og = calc.ogrenmeIlerleme(u);
  assert.notEqual(u.guven, 'dusuk', `güven ${u.guven}, sd ${u.tdee_sd}`);
  assert.deepEqual([og.gun, og.tamam, og.eksik, og.oran], [7, true, null, 1]);
  assert.equal(calc.ogrenmeCumlesi(og), 'Hedefin bu harcamaya göre ayarlanıyor.');
  // 3) Eski tartı (son 20 günde tartı yok): gün yeterli ama güven düşük; eksik koşul yazılır
  u = senaryoC31({ tartiYok: 20 });
  og = calc.ogrenmeIlerleme(u);
  assert.equal(u.guven, 'dusuk');
  assert.equal(u.sonTartiYeni, false);
  assert.deepEqual([og.gun, og.tamam, og.eksik, og.oran], [7, false, 'tarti', 1]);
  assert.equal(calc.OGRENME_EKSIK.tarti, 'Son tartı 14 günden eski');
  assert.equal(calc.ogrenmeCumlesi(og), 'Yeniden tartıl; hedefin tartıldıkça ayarlanır.');
  // 4) Gün ve tartı tamam, belirsizlik yüksek: "Tartılar henüz az"; 7/7 yazan çubuk tam dolu (etiket = dolum)
  og = calc.ogrenmeIlerleme({ tdee: 2800, guven: 'dusuk', kayitliToplam: 9, sonTartiYeni: true });
  assert.deepEqual([og.gun, og.eksik, og.oran], [7, 'belirsiz', 1]);
  // Kart: mezura yok, takvim tarihi yok, etiket ve cümle calc.js'ten
  const il = oku('js/views/ilerleme.js');
  const dal = il.slice(il.indexOf("u.guven === 'dusuk'"), il.indexOf('} else {', il.indexOf("u.guven === 'dusuk'")));
  assert.ok(!/mezura\(/.test(dal), 'öğrenme dalında mezura yok');
  assert.ok(!/hazirTarih/.test(dal), 'öğrenme dalında takvim tarihi yok');
  assert.match(dal, /role="progressbar"/);
  assert.match(dal, /<span>Tamamlanan gün<\/span><b>\$\{og\.gun\}\/\$\{og\.toplam\}<\/b>/);
  assert.match(dal, /width:\$\{\(og\.oran \* 100\)\.toFixed\(1\)\}%/);
  assert.match(dal, /\$\{ogrenmeCumlesi\(og\)\}/);
});

// Sıra 2 / E2: "1 gün daha tamamlayınca hedefin ayarlanır" sözü tutmuyordu (7/7'den sonra güven ~20 gün daha bekler).
// Senaryolar gerçek Kalman hesabıyla (uyarlanabilirHam): 6. gün, 7. gün güven düşük, güven yüksek.
test('E2 (C31): öğrenme cümlesi gerçek koşulu söyler; 6. gün, 7. gün güven düşük, güven yüksek', () => {
  const soz = /\d+ gün (daha )?(tamamlayınca|sonra)|yarın|tarih/i;
  // 6. gün: 6 tamamlanmış gün, her gün tartı → "1 gün daha tamamla"; hedefin o gün değişeceği sözü yok
  let u = senaryoC31({ gun: 6 });
  let og = calc.ogrenmeIlerleme(u);
  assert.equal(u.guven, 'dusuk');
  assert.deepEqual([og.gun, og.tamam, og.eksik], [6, false, 'gun']);
  assert.equal(og.oran, 6 / 7, 'çubuk 6/7');
  let c = calc.ogrenmeCumlesi(og);
  assert.equal(c, '1 gün daha tamamla; hedefin tartıldıkça ayarlanır.');
  assert.ok(!/tamamlayınca hedefin/.test(c), 'gün dolunca hedef ayarlanır sözü yok');
  // 7. gün: 7/7 tamam ama belirsizlik ≥ 220 kcal (güven düşük) → gün ya da tarih sözü yok
  u = senaryoC31({ gun: 7 });
  og = calc.ogrenmeIlerleme(u);
  assert.equal(u.guven, 'dusuk', `7. günde güven ${u.guven}, sd ${u.tdee_sd}`);
  assert.ok(u.tdee_sd >= 220, `sd ${u.tdee_sd}`);
  assert.deepEqual([og.gun, og.tamam, og.eksik, og.oran], [7, false, 'belirsiz', 1]);
  c = calc.ogrenmeCumlesi(og);
  assert.equal(c, 'Harcaman netleşiyor; hedefin tartıldıkça ayarlanır.');
  assert.ok(!soz.test(c), `gün/tarih sözü: ${c}`);
  // Güven yüksek (28 gün): hedef harcamaya göre
  u = senaryoC31({ gun: 28 });
  og = calc.ogrenmeIlerleme(u);
  assert.notEqual(u.guven, 'dusuk');
  assert.deepEqual([og.tamam, og.oran], [true, 1]);
  assert.equal(calc.ogrenmeCumlesi(og), 'Hedefin bu harcamaya göre ayarlanıyor.');
  // Hiçbir durumda gün ya da tarih sözü verilmez (yalnız eksik gün sayısı "N gün daha tamamla")
  for (const x of [{ eksik: 'tarti' }, { eksik: 'belirsiz' }, { tamam: true }]) assert.ok(!soz.test(calc.ogrenmeCumlesi({ toplam: 7, gun: 7, ...x })));
});

test('C32: koçun notunda ipucu yok (22 Aralık: "hint istemiyorum"), haftanın özeti var; tırnak eke yapışmaz', () => {
  const h = icgoruKocKarti({ adet: 3, kcal: 300, etiketli: 0, enSik: null, enDilim: null, aclikYuksek: 0, cumleler: ['a'] }, anahtar());
  assert.ok(h.includes('7 günde 3 ara öğün yazdın.'), 'özet cümlesi');
  assert.ok(!/sorusuna dokun/.test(h), 'ipucu cümlesi kalktı');
  for (const { f, k } of kaynaklar) assert.ok(!/[”"]e dokun/.test(k), `${f}: tırnağa yapışık ek`);
});

test('C33: beden geçmişi ekseni benzersiz tarihli, bugünü geçmez, etiketler binmez; metin "H&M üst: 2XL. XL için …"', () => {
  const bugun = '2026-12-05';
  const g = E.bedenGecmisNoktalari([{ t: '2026-12-01', i: 4, beden: '2XL' }, { t: '2026-12-05', i: 4, beden: '2XL' }, { t: '2026-12-05', i: 3, beden: 'XL' }, { t: '2026-12-26', i: 3, beden: 'XL' }], bugun);
  assert.deepEqual(g.map((x) => x.t), ['2026-12-01', '2026-12-05'], 'aynı gün bir kez, gelecek yok');
  assert.equal(g.at(-1).beden, 'XL', 'aynı günün son ölçümü');
  // 12 nokta 288 birimde: etiketler arası en az 44 birim, ilk ve son her zaman var
  const xler = Array.from({ length: 12 }, (_, i) => 16 + (i * 288) / 11);
  const et = [...E.bedenTarihEtiketleri(xler)].sort((a, b) => a - b);
  assert.equal(et[0], 0);
  assert.equal(et.at(-1), 11);
  for (let i = 1; i < et.length; i++) assert.ok(xler[et[i]] - xler[et[i - 1]] >= 44, `etiket ${et[i - 1]}–${et[i]} binişiyor`);
  assert.equal(E.bedenGecmisMetni('H&M', [{ i: 4, beden: '2XL' }], [{ beden: 'XL', bolge: 'gogus', kalan: 5.5 }, { beden: 'XL', bolge: 'bel', kalan: 13.5 }]),
    'H&M üst: 2XL. XL için göğüs −5,5 cm, bel −13,5 cm.');
  assert.equal(E.bedenGecmisMetni('H&M', [{ i: 4, beden: '2XL' }, { i: 3, beden: 'XL' }], [{ beden: 'L', bolge: 'gogus', kalan: 0 }]), 'H&M üst: 2XL yerine XL.');
});

test('C34: kalori hedef bandı çizim alanının tamamı; son noktadan önce bitmez', () => {
  const bugun = anahtar();
  const noktalar = Array.from({ length: 14 }, (_, i) => ({ t: gunEkle(bugun, i - 14), y: 1800 + (i % 3) * 120 }));
  const W = 328;
  const svg = charts.bolgeCizgi({ noktalar, bant: { alt: 1823, ust: 2097 }, tur: 'egri', genislik: W, yukseklik: 190, bitis: gunEkle(bugun, -1) });
  const bant = svg.match(/<rect class="g-hedef-bant" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/);
  const son = svg.match(/<circle class="g-son" cx="([\d.]+)"[^>]* r="(\d+)"/);
  const etX = +svg.match(/<text class="g-ek" x="([\d.]+)" y="[\d.]+">[\d.]+</)[1]; // y yazılarının solu (yazı genişliğine göre)
  assert.ok(etX - (+bant[1] + +bant[2]) <= 8 && etX > W - 50, 'bant y etiketlerine kadar');
  assert.ok(+bant[1] + +bant[2] >= +son[1] + +son[2], 'bant son noktanın ötesine uzanır');
});

test('C35: kilo lejantı iki sütunlu ızgara; son değer balonu noktaları örtmez', () => {
  assert.match(charts.lejant([{ ad: 'a' }, { ad: 'b' }, { ad: 'c' }, { ad: 'd' }], { izgara: true }), /class="g-lejant g-lejant-izgara"/);
  assert.match(kural('.g-lejant.g-lejant-izgara'), /grid-template-columns:\s*repeat\(2/);
  // 119/ilerleme (bilinçli tasarım değişikliği): İlerleme kilo grafiğinde noktalar durum rengi almaz, lejant üç öğe
  // (Tartı, Trend, Beklenen yol) ve tek satır; son değer eksendeki hapta, noktaları örtmez (tests/ilerleme119.test.mjs)
  assert.match(oku('js/views/ilerleme.js'), /lejant\(\[\{ renk: 'var\(--metin\)', ad: 'Tartı' \}, \{ tur: 'cizgi', renk: 'var\(--mezura-kenar\)', ad: 'Trend' \}, \.\.\.\(kor \? \[\{ tur: 'bant', renk: RENK\.bant, ad: 'Beklenen yol' \}\] : \[\]\)\]\)/);
  // Saf yerleşim: üstü dolu → altta; ikisi de doluysa daha yukarıda
  const w = 70;
  const alt = charts.balonYeri(200, 100, w, { ust: 0, alt: 200, engel: [{ x: 190, y: 64 }] });
  assert.equal(alt.by, 114);
  const yukari = charts.balonYeri(200, 100, w, { ust: 0, alt: 200, engel: [{ x: 190, y: 64 }, { x: 210, y: 120 }] });
  assert.equal(yukari.by, 30);
  // Kilo grafiği: trend ve noktalar inen, son nokta en altta (demo biçimi); balon dikdörtgeninde nokta yok
  const bugun = anahtar();
  // Eğri tools/profiller.mjs'ten: "yeni" profilinin üç tartısı (YENI_TARTI) aynı eğimle 40 güne uzatılır, her 4. gün su
  const egim = (YENI_TARTI[2] - YENI_TARTI[0]) / 3;
  const noktalar = Array.from({ length: 40 }, (_, i) => ({ t: gunEkle(bugun, i - 39), y: YENI_TARTI[0] + i * egim + (i % 4 ? 0 : 0.6) }));
  const trend = noktalar.map((p, i) => ({ t: p.t, y: YENI_TARTI[0] + i * egim * 0.9 }));
  const yAralik = [Math.floor(Math.min(...noktalar.map((p) => p.y))) - 1, Math.ceil(YENI_TARTI[0]) + 1];
  const svg = charts.bolgeCizgi({ noktalar, trend, yAralik, birim: 'kg', genislik: 296, yukseklik: 200, bitis: bugun });
  const [, bx, by] = svg.match(/<g class="g-balon" transform="translate\(([\d.]+) ([\d.-]+)\)"><rect width="(\d+)"/).map(Number);
  const bw = +svg.match(/<g class="g-balon"[^>]*><rect width="(\d+)"/)[1];
  const daireler = [...svg.matchAll(/<circle class="g-nokta[^"]*" data-i="\d+" cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => [+m[1], +m[2]]);
  const ortulen = daireler.filter(([cx, cy]) => cx >= bx - 3 && cx <= bx + bw + 3 && cy >= by - 3 && cy <= by + 25);
  assert.deepEqual(ortulen, [], 'balon tartı noktalarını örtüyor');
});

// ---------- Araçlar ve ayarlar ----------
test('C36: Gün temasında simge kutusu zemini simge renginin %12 tonu; ışıltı yok; Gece aynı', () => {
  assert.deepEqual(simgeTonu('#2F7FEA'), { zemin: '#E6F0FC', g1: '#2F7FEA', g2: '#2563B7' });
  for (const ad of Object.keys(SIMGELER)) {
    const k = simgeKutusu(ad, 42);
    const t = simgeTonu(SIMGELER[ad].r2);
    assert.ok(k.includes(`--sk-ton:${t.zemin}`), `${ad}: ton`);
    assert.match(k, /class="sk-isilti"/);
    assert.match(k, /<stop class="sk-d1"[^>]*\/><stop class="sk-d2"/);
  }
  assert.ok(harfKutusu('D').includes(`--sk-ton:${simgeTonu('#F2553A').zemin}`));
  assert.match(kural(':root[data-tema="acik"] .simge-kutu'), /--sk-murekkep:\s*var\(--sk-ton/);
  assert.match(kural(':root[data-tema="acik"] .simge-kutu .sk-isilti'), /display:\s*none/);
  assert.match(kural(':root[data-tema="acik"]'), /--sk-murekkep:\s*#14201B/, 'kutu dışı mürekkep (oyuk) değişmedi');
});

// 118/tema (kullanıcı isteği, 11 Aralık): Ayarlar yedi konuya ayrıldı; C37'nin "tek öğeli bölüm olmasın" kuralı sürer:
// Hatırlatmalar (+ hesap verme ortağı), Görünüm (tema + simge). 22 Aralık: saat bağlantısı en üstte kendi kartında, adım
// hedefi, su, kalori ve mod "Günlük hedeflerin" kutularında.
test('C37 / 118: Ayarlar konuları sırayla; hiçbir bölüm tek öğeli değil', () => {
  const d = oku('js/views/daha.js');
  const sira = ["grup('Profil ve hedef'", "grup('Hatırlatmalar'", 'data-ds-grup="gorunum"', "grup('Veri ve yedek'", "grup('Hakkında'"];
  const yer = sira.map((x) => d.indexOf(x));
  assert.ok(yer.every((x) => x > 0), 'bölüm eksik');
  assert.ok(d.indexOf('data-ds-grup="asistan"') < yer[0], 'Asistan bölümü profilin hemen altında');
  const u = (bas, son) => d.slice(d.indexOf(bas), d.indexOf(son, d.indexOf(bas)));
  assert.ok(u("grup('Hatırlatmalar'", "data-ds-grup=\"gorunum\"").includes("karo('hatirlatma'"));
  assert.ok(d.indexOf('data-ds-grup="saat"') < d.indexOf('data-ds-grup="araclar"'), 'saat kartı araçlardan önce');
  assert.ok(u('data-ds-grup="saat"', '</section>').includes('data-e="hc"'));
  for (const e of ['hesap', 'su', 'adim', 'modlar']) assert.ok(u('data-ds-grup="gunluk"', '</section>').includes(`karo('${e}'`), e);
  assert.ok(u('data-ds-grup="gorunum"', '</section>').includes('data-e="gorunum"'));
  const asistan = u('data-ds-grup="asistan"', '</section>');
  assert.equal((asistan.match(/anahtarSatir\(|satir\(|ds-satir/g) || []).length >= 3, true, 'Asistan bölümü en az üç satır');
  // Bütün grup çağrılarında en az iki satır
  for (const m of d.matchAll(/\$\{grup\('([^']+)', `([\s\S]*?)\n      (?:\$\{|<)/g)) assert.ok((m[2].match(/satir\(|ds-satir|karo\(/g) || []).length >= 2, `${m[1]} tek öğeli`);
});

test('C38: "Tüm verileri sil" ve bütün yıkıcı düğmeler kırmızı yazı ve çizgi', () => {
  const g = kurallar.filter((k) => k.secici === '.dugme.tehlike').at(-1).govde;
  assert.match(g, /color:\s*var\(--tehlike-metin\)/);
  assert.match(g, /border:\s*1px solid currentColor/);
  assert.match(oku('js/views/daha.js'), /class="dugme tehlike tam"[^>]*data-e="sil">\$\{ikon\('sil', 'k'\)\} Tüm verileri sil/);
});

test('C39: yüzdeye iyelik eki okunuşa göre: "yolun %1\'i"', () => {
  const b = { 0: "%0'ı", 1: "%1'i", 2: "%2'si", 3: "%3'ü", 4: "%4'ü", 5: "%5'i", 6: "%6'sı", 7: "%7'si", 8: "%8'i", 9: "%9'u", 10: "%10'u", 20: "%20'si", 24: "%24'ü", 30: "%30'u", 40: "%40'ı", 50: "%50'si", 60: "%60'ı", 70: "%70'i", 80: "%80'i", 90: "%90'ı", 100: "%100'ü" };
  for (const [n, y] of Object.entries(b)) assert.equal(ui.yuzdeIyelik(+n), y, n);
  assert.equal(ui.yuzdeIyelik(0.6), "%1'i", 'yuvarlanır');
  const d = oku('js/views/daha.js');
  assert.match(d, /<span class="dp-yuzde"><small>yolun<\/small>\$\{yuzdeIyelik\(yol \* 100\)\}<\/span>/);
  assert.ok(!/%\$\{sayi\(yol \* 100\)\}<small>yolun/.test(d));
  // Ekran okuyucu "yolun yüzde 24'ü" der ("%24'ü" yüzde işaretini okumayabilir)
  assert.match(d, /aria-label="Hedefe giden yolun yüzde \$\{sayi\(yol \* 100\)\}'\$\{iyelikEki\(yol \* 100\)\} tamamlandı"/);
  assert.equal(`yüzde ${ui.sayi(24)}'${ui.iyelikEki(24)}`, "yüzde 24'ü");
  assert.ok(!oku('js/views/ilerleme.js').includes('</b><span>yolun tamamlandı'), 'İlerleme: "%24 yolun tamamlandı" yok');
});

test('C40: (?) düğmesi son kelimeyle kırılmayan sarmalayıcıda; esnek kapsayıcıya dokunulmaz; gözlemci bütün sayfada', () => {
  // En küçük DOM: düğüm ağacı, previousSibling, insertBefore/appendChild, querySelectorAll('.soru')
  class D {
    constructor(tip, x = '') { this.nodeType = tip; this.childNodes = []; this.parentNode = null; if (tip === 3) this.data = x; else this.className = x; }
    get previousSibling() { const l = this.parentNode?.childNodes; const i = l ? l.indexOf(this) : -1; return i > 0 ? l[i - 1] : null; }
    get classList() { return { contains: (c) => this.className.split(' ').includes(c) }; }
    get ownerDocument() { return belge; }
    matches(s) { return this.nodeType === 1 && s === '.soru' && this.classList.contains('soru'); }
    querySelectorAll(s) { return this.childNodes.flatMap((c) => (c.nodeType === 1 ? [...(c.matches(s) ? [c] : []), ...c.querySelectorAll(s)] : [])); }
    cikar() { if (this.parentNode) this.parentNode.childNodes.splice(this.parentNode.childNodes.indexOf(this), 1); this.parentNode = null; }
    appendChild(n) { n.cikar(); n.parentNode = this; this.childNodes.push(n); return n; }
    insertBefore(n, ref) { n.cikar(); n.parentNode = this; this.childNodes.splice(this.childNodes.indexOf(ref), 0, n); return n; }
    get yazi() { return this.nodeType === 3 ? this.data : this.className === 'soru' ? '(?)' : this.className === 'soru-sar' ? `[${this.childNodes.map((c) => c.yazi).join('')}]` : this.childNodes.map((c) => c.yazi).join(''); }
  }
  const belge = { createElement: () => new D(1, ''), createTextNode: (x) => new D(3, x) };
  const kur = (metin, display = 'block') => { const p = new D(1, display); p.appendChild(new D(3, metin)); p.appendChild(new D(1, 'soru')); return p; };
  const esnek = (el) => /flex|grid/.test(el.className);
  let p = kur('Böbrek ya da kalp hastalığında hedefi doktorunla belirle. ');
  soruYapistir(p, esnek);
  assert.equal(p.yazi, 'Böbrek ya da kalp hastalığında hedefi doktorunla [belirle. (?)]');
  soruYapistir(p, esnek);
  assert.equal(p.yazi, 'Böbrek ya da kalp hastalığında hedefi doktorunla [belirle. (?)]', 'ikinci kez sarmaz');
  p = kur('Kilo'); soruYapistir(p, esnek);
  assert.equal(p.yazi, '[Kilo(?)]', 'boşluksuz kelime de');
  p = kur('Protein ', 'flex'); soruYapistir(p, esnek);
  assert.equal(p.yazi, 'Protein (?)', 'esnek kapsayıcı değişmez');
  p = kur('Kişiselleştirilmişhedeflerimizden '); soruYapistir(p, esnek);
  assert.equal(p.yazi, 'Kişiselleştirilmişhedeflerimizden (?)', 'çok uzun son kelime sarılmaz (dar başlıkta taşmasın)');
  p = kur('\n   '); soruYapistir(p, esnek);
  assert.equal(p.yazi, '\n   (?)', 'önünde kelime yoksa dokunmaz');
  assert.equal(SORU_SAR, 'soru-sar');
  assert.match(kural('.soru-sar'), /white-space:\s*nowrap/);
  // Gözlemci bütün sayfaya bağlı (soru(), ayrintiSoru() ve elle yazılan class="soru" düğmeleri)
  assert.match(oku('js/tur.js'), /new MutationObserver\([^]*soruYapistir\(d\)[^]*\.observe\(document\.body, \{ childList: true, subtree: true \}\)/);
});

test('C41: Hakkında sürümü tek kaynaktan (js/surum.js SURUM); kodda başka sürüm yazısı yok', async () => {
  const { SURUM } = await import('../js/surum.js');
  assert.equal(SURUM, '1.20.2');
  assert.equal(oku('sw.js').match(/denge-v(\d+\.\d+\.\d+)/)[1], SURUM);
  assert.equal(JSON.parse(oku('package.json')).version, SURUM);
  const d = oku('js/views/daha.js');
  assert.match(islev('js/views/daha.js', 'hakkindaAc'), /Sürüm \$\{SURUM\}/);
  assert.match(d, /'Hakkında ve gizlilik', `Sürüm \$\{SURUM\}/);
  for (const { f, k } of kaynaklar) {
    if (f === 'js/surum.js') continue;
    assert.ok(!/(Sürüm|sürüm|versiyon)\s*v?\d+\.\d+\.\d+/.test(k), `${f}: sabit sürüm yazısı`);
  }
});

// ---------- Alt sayfalar ----------
// Ö TUR 1: Hareketler sayfası açılır kartlar; görsel gerçekçi manken (iki poz üst üste), adımlar ve ağrı alternatifi
test('C42 (Ö TUR 1): Hareketler açılır kartlar; özette küçük görsel, ad ve tekrar; içinde iki pozlu görsel üstte', () => {
  const h = islev('js/antrenmanEkran.js', 'hareketKartlariAc');
  assert.match(h, /<details class="hr-kart" data-hareket-karti\$\{i === 0 \? ' open' : ''\}>\s*<summary><img class="hr-kucuk"/);
  assert.match(h, /<div class="hr-ic">\s*\$\{cizim\(h\.id, 'hr-buyuk'\)\}/);
  assert.match(kural('.hr-kart > summary::-webkit-details-marker'), /display:\s*none/);
  assert.match(kural('.hr-kart[open] .hr-ok'), /rotate\(-90deg\)/);
  // Kullanıcı (7 Aralık): iki poz soldurulunca "iç içe geçmiş" görünüyordu; ilk kare + 7 karelik film şeridi (steps)
  assert.match(oku('js/antrenmanEkran.js'), /<img class="hr-a" src="\$\{hareketYolu\(id, 'a'\)\}"[^>]*>\s*<span class="hr-film" style="background-image:url\('\$\{hareketYolu\(id\)\}'\)"/);
  assert.match(kural('.hr-film'), /animation:\s*hr-film [\d.]+s step-end infinite/);
  assert.match(kural('.hr-film'), /background-size:\s*700% 100%/);
  assert.match(kural('.hr-foto .hr-a'), /visibility:\s*hidden/, 'ilk kare şeridin altından sızmaz');
});

test('C43: "Nasıl yapılır?" satırında tarayıcının ▶ işareti yok, uygulamanın ok simgesi var', () => {
  assert.match(oku('js/antrenmanEkran.js'), /<summary><span>Nasıl yapılır\? Ağrı varsa<\/span>\$\{ikon\('sag', 'k tk-ok'\)\}<\/summary>/);
  assert.match(kural('.teknik-kutu summary'), /list-style:\s*none/);
  assert.match(kural('.teknik-kutu summary::-webkit-details-marker'), /display:\s*none/);
  assert.match(kural('.teknik-kutu[open] .tk-ok'), /rotate\(-90deg\)/);
});

test('C44: haftanın özetinde "Kayıt 7/7 gün" altında 7 nokta', () => {
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle('2026-12-05', i - 6));
  const h = kayitNoktalari({ gunler, kayitGunleri: [true, true, false, true, true, true, false] });
  assert.equal((h.match(/<i/g) || []).length, 7);
  assert.equal((h.match(/class="dolu"/g) || []).length, 5);
  assert.match(h, /role="img" aria-label="[^"]*kayıt yok/);
  assert.match(oku('js/program.js'), /<div class="deger">\$\{o\.kayit\}\/7 gün<\/div>\$\{kayitNoktalari\(o\)\}/);
});

test('C45: haftalık menünün boş durumu net: "Henüz menü yok" ve "Otomatik doldur"; renkli iskelet bloklar yok', () => {
  const h = islev('js/haftalikEkran.js', 'haftalikMenuAc');
  const bos = h.slice(h.indexOf('if (!p) {'), h.indexOf('return;', h.indexOf('if (!p) {')));
  assert.match(bos, /<h3>Henüz menü yok<\/h3>/);
  assert.match(bos, /data-doldur>\$\{ikon\('yildiz', 'k'\)\} Otomatik doldur<\/button>/);
  assert.ok(!bos.includes('plan-onizleme') && !bos.includes('po-gun'), 'iskelet önizleme yok');
});

test('C46: tansiyonda Nabız alanı da örnek değer gösterir ("ör. 72"); büyük ve küçükte önceki ölçüm soluk durur', () => {
  const k = oku('js/elleSaglik.js');
  const form = k.slice(k.indexOf('export function tansiyonAc'), k.indexOf('// ---------- Vücut yağı'));
  assert.match(form, /data-n [^>]*placeholder="ör\. 72"/);
  assert.ok(!/placeholder="[—–-]"/.test(form));
  assert.match(form, /\.placeholder = sol\[a\]/, 'büyük ve küçük');
});

test('C47: saat girişleri 24 saatlik ("08:00"); yarım saat ve AM/PM geçersiz; imleç ortada kalır; ipucu; type="time" yok', () => {
  const d = { '8': '08:00', '830': '08:30', '0830': '08:30', '8:30': '08:30', '8.30': '08:30', '23:59': '23:59', '0000': '00:00', '': '' };
  for (const [g, c] of Object.entries(d)) assert.equal(ui.saatDuzelt(g), c, g);
  // K3: ":" varsa iki yanı tam; yarım saat gece 02:15 / 01:23 olmaz; AM/PM ve harf reddedilir
  for (const g of ['24:00', '2460', '12:75', '12345', 'abc', '12:3', '21:5', '83:0', '8:30 PM', '8:30PM', '08:30 am', '7 öö', ':30', '8:']) assert.equal(ui.saatDuzelt(g), null, g);
  // Yazarken: imleç sondaysa ":" kendiliğinden; ortadan düzeltmede dokunulmaz (imleç sona atlamaz)
  // Sıra 2 / E1: üç rakam yazarken bölünmez ("830" → "83:0" değil); karar alandan çıkınca (saatDuzelt)
  assert.equal(ui.saatYaziyor('083', 3), null);
  assert.equal(ui.saatYaziyor('830', 3), null);
  assert.equal(ui.saatYaziyor('0830', 4), '08:30');
  assert.equal(ui.saatYaziyor('2130', 4), '21:30');
  assert.equal(ui.saatYaziyor('08:530', 3), null, 'ortada düzeltme: değer yeniden yazılmaz');
  const h = ui.saatGirdi({ deger: '7:05', attr: 'data-saat="kahvalti"', etiket: 'Kahvaltı saati', sinif: 'saat-girdi' });
  assert.match(h, /type="text" inputmode="numeric"/);
  assert.match(h, /value="07:05"/);
  const ip = h.match(/aria-describedby="([^"]+)"/)[1];
  assert.match(h, new RegExp(`<span class="sr-only saat-ipucu" id="${ip}">24 saat, ör\\. 08:30</span>`));
  assert.match(h, /data-saat-24 aria-describedby="[^"]+" data-saat="kahvalti" aria-label="Kahvaltı saati"/);
  assert.notEqual(ui.saatGirdi().match(/aria-describedby="([^"]+)"/)[1], ip, 'her girişin ipucu kimliği ayrı');
  assert.equal(ui.saatOku({ value: '930' }), '09:30');
  assert.equal(ui.saatOku({ value: '12:3' }, '08:00'), '08:00');
  // Yapıştırma dinleyicisi aynı kuraldan (saatDuzelt) geçer; Sıra 2 / E1: geçersiz yazı işaretlenir (davranış: sira2-tarayici)
  assert.match(oku('js/ui.js'), /addEventListener\('paste', [^]*?e\.preventDefault\(\);[^]*?saatDuzelt\(ham\)/);
  // Bütün saat girişleri kendi seçicide (modEkran sahur/iftar dahil); type="time" hiçbir yerde yok
  assert.deepEqual(kaynaklar.filter(({ k }) => /type="time"/.test(k)).map(({ f }) => f), []);
  assert.match(oku('js/modEkran.js'), /saatGirdi\(\{ deger: r\.sahur[^]*saatGirdi\(\{ deger: r\.iftar/);
  assert.match(oku('js/modEkran.js'), /rz\.matches\('\[data-saat-24\]'\)\) \{ const v = saatDuzelt\(rz\.value\)/);
  assert.match(oku('js/views/daha.js'), /saatGirdi\(\{ deger: ay\[h\.id\]\.saat/);
  assert.match(oku('js/kocEkran.js'), /saatGirdi\(\{ deger: d\.saat/);
  assert.match(oku('js/views/daha.js'), /hourCycle: 'h23'/);
});
