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
  // Çizim: 7 çubuk (16 px), kesikli hedef çizgisi
  const svg = charts.inceCubuklar({ degerler: g.gunler.map((x) => x.adim), hedef: g.hedef, etiketler: ['a', 'b', 'Bugün'], enGenis: 16, genislik: 320 });
  assert.equal((svg.match(/class="g-cubuk/g) || []).length, 4);
  assert.match(svg, /class="g-hedef-cizgi"/);
  const [, x1, x2] = svg.match(/class="g-cubuk[^"]*"[^>]* d="M([\d.]+) [\d.]+V[\d.]+Q[\d. ]+H[\d.]+Q([\d.]+) /).map(Number);
  assert.equal(Math.round(x2 - x1), 16, 'çubuk 16 px');
  const il = oku('js/views/ilerleme.js');
  assert.match(il, /gunluk \? lejant\(\[\{ tur: 'kesikli', ad: `Hedef \$\{sayi\(ah\.hedef\)\}` \}\]\)/);
  assert.match(il, /if \(gunluk\) y\('\[data-hareket-grafik\]', \(w\) => inceCubuklar\(\{ degerler: hg\.gunler\.map/);
  assert.ok(kural('.g-lejant .g-lj-kesikli').includes('dashed'), 'lejantta kesikli çizgi');
  assert.equal(ui.sayi(5000), '5.000');
});

test('C31: öğrenirken boş mezura yok; "Öğrenme 3/14 gün" ilerleme çubuğu', () => {
  assert.equal(calc.OGRENME_GUN, 14);
  assert.deepEqual(calc.ogrenmeIlerleme({ sure: 3 }), { gun: 3, toplam: 14 });
  assert.deepEqual(calc.ogrenmeIlerleme({ sure: 40 }), { gun: 14, toplam: 14 });
  assert.deepEqual(calc.ogrenmeIlerleme(null), { gun: 0, toplam: 14 });
  const il = oku('js/views/ilerleme.js');
  const dal = il.slice(il.indexOf("u.guven === 'dusuk'"), il.indexOf('} else {', il.indexOf("u.guven === 'dusuk'")));
  assert.ok(!/mezura\(/.test(dal), 'öğrenme dalında mezura yok');
  assert.match(dal, /role="progressbar"/);
  assert.match(dal, /<span>Öğrenme<\/span><b>\$\{og\.gun\}\/\$\{og\.toplam\} gün<\/b>/);
});

test('C32: koçun notunda tırnak eke yapışmaz: "Ara öğün eklerken “Neden yedin?” sorusuna dokun."', () => {
  const h = icgoruKocKarti({ adet: 3, kcal: 300, etiketli: 0, enSik: null, enDilim: null, aclikYuksek: 0, cumleler: ['a'] }, anahtar());
  assert.ok(h.includes('Ara öğün eklerken “Neden yedin?” sorusuna dokun.'), 'yeni cümle');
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
  assert.equal(+bant[1] + +bant[2], W - 34, 'bant y etiketlerine kadar');
  assert.ok(+bant[1] + +bant[2] >= +son[1] + +son[2], 'bant son noktanın ötesine uzanır');
});

test('C35: kilo lejantı iki sütunlu ızgara; son değer balonu noktaları örtmez', () => {
  assert.match(charts.lejant([{ ad: 'a' }, { ad: 'b' }, { ad: 'c' }, { ad: 'd' }], { izgara: true }), /class="g-lejant g-lejant-izgara"/);
  assert.match(kural('.g-lejant.g-lejant-izgara'), /grid-template-columns:\s*repeat\(2/);
  assert.match(oku('js/views/ilerleme.js'), /ad: 'Altında' \}\] : \[\]\)\], \{ izgara: true \}\)/);
  // Saf yerleşim: üstü dolu → altta; ikisi de doluysa daha yukarıda
  const w = 70;
  const alt = charts.balonYeri(200, 100, w, { ust: 0, alt: 200, engel: [{ x: 190, y: 64 }] });
  assert.equal(alt.by, 114);
  const yukari = charts.balonYeri(200, 100, w, { ust: 0, alt: 200, engel: [{ x: 190, y: 64 }, { x: 210, y: 120 }] });
  assert.equal(yukari.by, 30);
  // Kilo grafiği: trend ve noktalar inen, son nokta en altta (demo biçimi); balon dikdörtgeninde nokta yok
  const bugun = anahtar();
  const noktalar = Array.from({ length: 40 }, (_, i) => ({ t: gunEkle(bugun, i - 39), y: 120 - i * 0.18 + (i % 4 ? 0 : 0.6) }));
  const trend = noktalar.map((p, i) => ({ t: p.t, y: 120 - i * 0.16 }));
  const svg = charts.bolgeCizgi({ noktalar, trend, yAralik: [112, 121], birim: 'kg', genislik: 296, yukseklik: 200, bitis: bugun });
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

test('C37: tek öğeli Hatırlatıcılar, Health Connect ve Görünüm "Uygulama" altında', () => {
  const d = oku('js/views/daha.js');
  for (const ad of ['Hatırlatıcılar', 'Health Connect', 'Görünüm']) assert.ok(!d.includes(`grup('${ad}'`), `${ad} ayrı bölüm`);
  const u = d.slice(d.indexOf("grup('Uygulama'"), d.indexOf("data-grup=\"uygulama\""));
  for (const e of ['hatirlatma', 'hc', 'gorunum']) assert.ok(u.includes(`satir('${e}'`), `${e} Uygulama'da`);
  // Bütün grup çağrılarında en az iki satır
  for (const m of d.matchAll(/grup\('([^']+)', `([\s\S]*?)`\)\}/g)) assert.ok((m[2].match(/satir\(|ds-satir/g) || []).length >= 2, `${m[1]} tek öğeli`);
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
  p = kur('\n   '); soruYapistir(p, esnek);
  assert.equal(p.yazi, '\n   (?)', 'önünde kelime yoksa dokunmaz');
  assert.equal(SORU_SAR, 'soru-sar');
  assert.match(kural('.soru-sar'), /white-space:\s*nowrap/);
  // Gözlemci bütün sayfaya bağlı (soru(), ayrintiSoru() ve elle yazılan class="soru" düğmeleri)
  assert.match(oku('js/tur.js'), /new MutationObserver\([^]*soruYapistir\(d\)[^]*\.observe\(document\.body, \{ childList: true, subtree: true \}\)/);
});

test('C41: Hakkında sürümü tek kaynaktan (js/surum.js SURUM); kodda başka sürüm yazısı yok', async () => {
  const { SURUM } = await import('../js/surum.js');
  assert.equal(SURUM, '1.15.0');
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
test('C42: Hareketler kartında çizim üstte, başlık ve alt yazı altında tam genişlik', () => {
  const h = islev('js/antrenmanEkran.js', 'hareketKartlariAc');
  assert.match(h, /<div class="kart duz hareket-kart hk-tam" data-hareket-karti>\s*\$\{cizim\(h\.id, 'hk-cizim'\)\}\s*<div class="hk-baslik"><b>/);
  assert.ok(!/class="satir"[^>]*>\$\{cizim/.test(h), 'çizim ile başlık yan yana değil');
  assert.match(kural('.hk-tam .hk-cizim'), /margin:\s*0 auto/);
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

test('C46: tansiyonda Nabız alanı da örnek değer gösterir ("ör. 72")', () => {
  const k = oku('js/saglikEkran.js');
  const form = k.slice(k.indexOf("baslik: 'Tansiyon ekle'"), k.indexOf('kaydet:', k.indexOf("baslik: 'Tansiyon ekle'")));
  assert.match(form, /data-n placeholder="ör\. 72"/);
  assert.ok(!/placeholder="[—-]"/.test(form));
  assert.equal((form.match(/placeholder="ör\. \d+"/g) || []).length, 3, 'büyük, küçük, nabız');
});

test('C47: saat girişleri 24 saatlik ("08:00"), tarayıcının yerel biçimi (ör. "08:00 AM") yok', () => {
  const d = { '8': '08:00', '830': '08:30', '0830': '08:30', '8:30': '08:30', '8.30': '08:30', '23:59': '23:59', '0000': '00:00', '83:0': '08:30', '': '' };
  for (const [g, c] of Object.entries(d)) assert.equal(ui.saatDuzelt(g), c, g);
  for (const g of ['24:00', '2460', '12:75', '12345', 'abc']) assert.equal(ui.saatDuzelt(g), null, g);
  const h = ui.saatGirdi({ deger: '7:05', attr: 'data-saat="kahvalti"', etiket: 'Kahvaltı saati', sinif: 'saat-girdi' });
  assert.match(h, /type="text" inputmode="numeric"/);
  assert.match(h, /value="07:05"/);
  assert.match(h, /data-saat-24 data-saat="kahvalti" aria-label="Kahvaltı saati"/);
  assert.equal(ui.saatOku({ value: '930' }), '09:30');
  assert.equal(ui.saatOku({ value: '99:99' }, '08:00'), '08:00');
  // Hatırlatma, Eğer–o ve uyku girişleri kendi seçicide; type="time" yalnız henüz birleşmemiş modEkran.js'te (d8/paket2a)
  const zaman = kaynaklar.filter(({ k }) => /type="time"/.test(k)).map(({ f }) => f);
  assert.deepEqual(zaman, ['js/modEkran.js']);
  assert.match(oku('js/views/daha.js'), /saatGirdi\(\{ deger: ay\[h\.id\]\.saat/);
  assert.match(oku('js/kocEkran.js'), /saatGirdi\(\{ deger: d\.saat/);
  // Saat yazıları da 24 saat (Health Connect son eşitleme)
  assert.match(oku('js/views/daha.js'), /hourCycle: 'h23'/);
});
