// Denetim 8 Paket 2b (C1–C20): Bugün ve Öğünler sekmeleri. Görünümler sahte DOM'la, profiller tools/profiller.mjs'ten
// (gerçek ölçü yok) çizilir; çıkan HTML ve yardımcıların davranışı denetlenir. Çalıştır: node --test tests/
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gunEkle, gun, OGUNLER } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const ui = await import('../js/ui.js');
const charts = await import('../js/charts.js');
const pr = await import('../js/program.js');
const rozet = await import('../js/rozet.js');
const koc = await import('../js/kocEkran.js');
const bugun = await import('../js/views/bugun.js');
const ogunler = await import('../js/views/ogunler.js');
const { profilKodu } = await import('../tools/profiller.mjs');
const CSS = readFileSync(join(KOK, 'css', 'app.css'), 'utf8');

// Profil tarayıcıdaki gibi yüklenir: profiller.mjs'in sayfa kodu, /js/ içe aktarımları dosya yoluna çevrilerek çalışır
async function profil(ad) {
  const kod = profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = (gorunum) => { const kok = { innerHTML: '', querySelector: () => null }; gorunum.render(kok); return kok.innerHTML; };
// Bir öğenin (açılış etiketinden) kapanışına kadar olan parça: section/div iç içeliği sayılır
function parca(html, bas) {
  const i = html.indexOf(bas);
  if (i < 0) return '';
  const etiket = /^<(\w+)/.exec(html.slice(html.lastIndexOf('<', i)))[1];
  let d = 0;
  const re = new RegExp(`<${etiket}\\b|</${etiket}>`, 'g');
  re.lastIndex = html.lastIndexOf('<', i);
  for (let m; (m = re.exec(html));) { d += m[0].startsWith('</') ? -1 : 1; if (!d) return html.slice(html.lastIndexOf('<', i), m.index + m[0].length); }
  return html.slice(i);
}
const kaloriBolumu = (h) => parca(h, 'class="bolum-kalori"');

test('C1: kalori göstergesi iki temada aynı yay bileşeni; Gün temasında gizlenmez, beyaz kart', async () => {
  for (const ad of ['yeni', 'demo']) {
    await profil(ad);
    const k = kaloriBolumu(ciz(bugun));
    assert.match(k, /class="kalori-gosterge"/, ad);
    assert.match(k, /<svg class="yay/, ad + ': yay');
    assert.ok(!/kalori-gun|kalori-gece|class="mezura/.test(k), ad + ': temaya özel ikinci bileşen yok');
  }
  assert.ok(!/\[data-tema="acik"\][^{]*\.kalori-(gosterge|gece)[^{]*\{[^}]*display:\s*none/.test(CSS), 'Gün temasında yay gizlenmez');
  assert.match(CSS, /:root\[data-tema="acik"\] \.kalori-gosterge \{[^}]*background: var\(--kart-zemin\)/, 'Gün: beyaz kart');
});

test('C2 (K3): Gün temasında Adım ve Su beyaz kart; başlık simgesi Protein ve Kilo ile aynı ortak simge kutusu', async () => {
  assert.ok(!/:root\[data-tema="acik"\] \.kutu-(adim|su) \{[^}]*background: var\(--kutu-/.test(CSS), 'renkli blok zemini yok');
  assert.ok(!/:root\[data-tema="acik"\] \.kutu \{[^}]*color: var\(--kutu-yazi\)/.test(CSS), 'beyaz yazı yok');
  assert.ok(!/kb-simge|--sk-murekkep: var\(--kutu-/.test(CSS), 'ayrı dolu çip kalıbı yok (C36 ile tek kalıp)');
  await profil('demo');
  const h = ciz(bugun);
  for (const k of ['class="kutu kutu-adim"', 'class="kutu kutu-su', 'class="kart protein-kart"']) {
    const bas = /class="(?:kutu-bas|pk-bas)">([\s\S]*?)<\/(?:div|h2)>/.exec(parca(h, k))[1];
    assert.match(bas, /<svg class="simge-kutu /, k);
    assert.ok(!/simge-glif/.test(bas), k + ': ikinci glif yok');
  }
});

test('C3 + A4: 1. haftada sayı bir kez (merkezde), sol altta öğün sayısı; sonra merkezde kalan, solda yenen; "kaldı" yok', async () => {
  await profil('yeni');
  const t = calc.gunToplam(anahtar());
  let k = kaloriBolumu(ciz(bugun));
  assert.equal(k.split(`>${ui.sayi(t.k)}<`).length - 1, 1, '1.227 bir kez');
  // Öğün sayısı günün yazılan öğünlerinden gelir (yapay profilde bugünün kahvaltısı tarihe bağlı olarak atlanabilir; sabit 3 saate/güne bağlıydı)
  const n = pr.yazilanOgunSayisi(gun(anahtar()));
  assert.ok(n >= 1, 'yeni profilde bugün en az bir öğün yazılı');
  assert.match(k, new RegExp(`<b>${n} öğün</b>`));
  assert.ok(!/kald[ıi]/.test(ciz(bugun)) && !/kald[ıi]/.test(ciz(ogunler)), '1. haftada "kaldı" dili yok');
  await profil('demo');
  k = kaloriBolumu(ciz(bugun));
  const merkez = /class="kg-orta"><b>([^<]+)<\/b>/.exec(k)[1];
  const sol = /class="kg-ikili"><div><b>([^<]+)</.exec(k)[1];
  assert.notEqual(merkez, sol, 'merkez ve sol alt aynı sayı değil');
  assert.equal(sol, ui.sayi(calc.gunToplam(anahtar()).k));
});

test('C4: kalori kartında tek söz "yedin" ("yediğin", "yendi" yok)', async () => {
  for (const ad of ['yeni', 'demo']) {
    await profil(ad);
    const k = kaloriBolumu(ciz(bugun));
    assert.match(k, /yedin/, ad);
    assert.ok(!/yediğin|yendi/.test(k), ad);
  }
});

test('C5: tarih satırı "‹ Cumartesi, 5 Aralık ›"; bugünse › devre dışı, geçmiş günde etkin', () => {
  const b = '2026-12-05';
  const h = ui.tarihSatiri(b, b);
  const i = (x) => h.indexOf(x);
  assert.ok(i('data-gun="-1"') < i('data-gun-sec') && i('data-gun-sec') < i('data-gun="1"'), 'sıra: ‹ tarih ›');
  assert.match(h, /class="tarih-uzun">Cumartesi, 5 Aralık</);
  assert.match(h, /class="tarih-kisa" aria-hidden="true">Cmt, 5 Ara</);
  assert.match(h, /data-gun="1" aria-label="Sonraki gün" disabled/);
  assert.ok(!/disabled/.test(ui.tarihSatiri('2026-12-04', b)), 'dün: › etkin');
  assert.match(CSS, /\.bb-ok\[disabled\] \{ opacity: \.3; \}/);
  assert.match(CSS, /\.bb-ok \{ width: 44px; height: 44px;/, 'K3: dokunma alanı 44 px');
});

test('C6: hareket halkası adım yüzdesini gösterir ("%88"); kcal ikincil satırda', async () => {
  assert.equal(bugun.adimYuzdesi(4380, 5000), '%88');
  assert.equal(bugun.adimYuzdesi(9200, 8500), '%108');
  assert.equal(bugun.adimYuzdesi(0, 5000), '%0');
  await profil('yeni');
  const h = ciz(bugun);
  const kutu = parca(h, 'class="kutu kutu-adim"');
  const g = store.get().gunler[anahtar()];
  assert.match(kutu, new RegExp(`class="kh-yazi"[^>]*>${bugun.adimYuzdesi(g.adim, calc.adimHedefi(anahtar()).hedef)}<`));
  assert.match(kutu, /yürüyüşten [\d.]+ kcal/); assert.doesNotMatch(kutu, /hedefin/, 'hedefe eklenen pay yalnız göstergede');
  // K3: değer Su gibi tek satır "4.380 / 5.000" (birim başlıkta; ekran okuyucuya "adım")
  assert.match(kutu, new RegExp(`class="kutu-deger kutu-adim-deger">${ui.sayi(g.adim).replace('.', '\\.')}<wbr><span class="birim">/ [\\d.]+</span><span class="gizli-metin"> adım</span>`));
});

// 119/bugun (kullanıcı isteği: kalabalık yok): "Ayarla" yazısı yerine alt satırda kalem ("düzenle") simgesi. C7'nin
// itirazı ☼ simgesinin belirsizliğiydi; ☼ ('ayar') kullanılmaz, erişilebilir ad aynı kalır.
test('C7: su ayar düğmesinin erişilebilir adı var; simge ☼ değil, kalem', async () => {
  await profil('demo');
  const su = parca(ciz(bugun), 'class="kutu kutu-su');
  const d = /<button class="kutu-ayar" data-su-ayar aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/button>/.exec(su);
  assert.ok(d, 'düğme');
  assert.match(d[1], /^Su ayarları/);
  assert.equal(d[2], ui.ikon('kalem', 'k'));
});

test('C8: 7 tartıdan azsa noktalar ince çizgiyle bağlı, kesikli taban; yalnız son değer sağda; üç ekranda aynı bileşen', async () => {
  await profil('tarti-3');
  const o = calc.kiloOzeti(store.get());
  assert.equal(o.ilkHafta, true);
  const svg = charts.tartiNoktalari(o.noktalar, { yAralik: o.yAralik, genislik: 300, yukseklik: 44 });
  assert.match(svg, /<polyline class="g-tarti-cizgi"/);
  const taban = /<line class="g-taban" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/.exec(svg);
  assert.ok(taban && taban[1] === taban[2], 'yatay taban');
  const ilk = /<circle class="g-nokta" cx="[\d.]+" cy="([\d.]+)"/.exec(svg)[1];
  assert.equal(taban[1], ilk, 'taban ilk tartının hizasında');
  assert.equal((svg.match(/<text/g) || []).length, 1);
  assert.match(svg, />11\d,\d kg<\/text>/); // demo eğrisi bugünün tarihine göre üretilir (113,x ya da 112,x); biçim ve yer sınanır
  // Kalıp: Bugün, İlerleme ve haftanın özeti aynı çizimi kullanır, eski yükseklikler (64/120/52) küçüldü
  for (const [f, y] of [['js/views/bugun.js', 44], ['js/views/ilerleme.js', 72], ['js/program.js', 40]]) {
    assert.match(readFileSync(join(KOK, f), 'utf8'), new RegExp(`tartiNoktalari\\(kOz\\.noktalar, \\{ yAralik: kOz\\.yAralik, genislik: w, yukseklik: ${y},`), f);
  }
});

test('C9: makro adları renkli nokta ve düz yazı; (?) ayrı düğme; noktalı alt çizgili terim yok (Bugün ve Öğünler)', async () => {
  await profil('demo');
  const pk = parca(ciz(bugun), 'class="kart protein-kart"');
  const oz = parca(ciz(ogunler), 'class="kart ogun-ozet"');
  for (const [ad, h, n] of [['Bugün', pk, 2], ['Öğünler', oz, 3]]) {
    assert.equal((h.match(/class="makro-nokta"/g) || []).length, n, ad);
    assert.ok(!/class="terim"/.test(h), ad + ': terim yok');
    // Sıra 10 (Paket 2 teftişi P2): makrolar için tek (?) ('makro'); karbonhidrat ve yağ adı (?)'sız
    // 119/ogunler (kullanıcı isteği: ipuçlarından arınmış Öğünler): Öğünler özetinde (?) yok; Bugün'de tek (?) sürer
    assert.match(h, /class="makro-ad"><i class="makro-nokta"[^>]*><\/i>Karbonhidrat<\/span>/, ad);
    // 119/bugun + 119/ogunler: iki ekranda da makro (?) yok; Bugün'de açıklama başlığa dokununca asistanda
    assert.equal((h.match(/data-soru="(protein|karbonhidrat|yag|makro)"/g) || []).length, 0, ad + ': makrolar için (?) yok');
    if (ad === 'Bugün') assert.match(h, /data-mebran-sor="Protein nereden alırım\?"/, ad);
  }
  assert.ok(!/\.makro-ad[^{]*\{[^}]*underline/.test(CSS));
});

test('C10: görev kartının üst satırı her profilde "Bugünün görevi · 1/3 tamam" (Sıra 3 / P0-2 sayacı)', async () => {
  let n = 0;
  for (const ad of ['yeni', 'demo']) {
    await profil(ad);
    const h = pr.gorevSatiri(anahtar());
    if (!h || /bitti/.test(h)) continue;
    assert.match(h, /class="esnek gs-metin"[^>]*><span>Bugünün görevi <i>\d\/\d tamam<\/i><\/span>/, ad);
    n++;
  }
  assert.equal(n, 2, 'iki profilde de açık görev var (program haftası ve rutin)');
  assert.equal(pr.gorevUstSatiri(1, 3), 'Bugünün görevi <i>1/3 tamam</i>');
});

test('C11: "Tebrikler" yanında neden: o gün kazanılan rozet ("İlk tam gün rozeti")', async () => {
  await profil('yeni');
  const ids = rozet.bugunkuRozetler(store.get(), anahtar());
  assert.ok(ids.includes('ilk-tam-gun'), 'yeni profil bugün ilk tam gün rozetini kazandı');
  assert.equal(rozet.tebrikNedeni(['ilk-tam-gun']), 'İlk tam gün rozeti');
  assert.equal(rozet.tebrikNedeni(['ilk-tam-gun', 'seri-7']), 'İlk tam gün rozeti, +1 rozet');
  assert.equal(rozet.tebrikNedeni([]), '');
  const app = readFileSync(join(KOK, 'js', 'app.js'), 'utf8');
  assert.match(app, /class="bb-neden" data-bugun-rozet=/);
  assert.match(app, /rozetAc\(rz\.dataset\.bugunRozet\)/);
});

test('C12: öğün kartında çubuk yok; "408 / 490 kcal" yazısı, bütçe aşılınca turuncu (1. haftada değil)', async () => {
  await profil('demo');
  let h = ciz(ogunler);
  for (const o of OGUNLER) assert.ok(!/class="mezura/.test(parca(h, `data-ogun-kart="${o.id}"`)), o.id + ': öğün çubuğu yok');
  // Bütçeyi aşan öğün
  store.guncelle(() => { gun(anahtar()).ogun.ara = [{ id: 'z', fid: null, ad: 'Tatlı', g: 0, por: 'hızlı', mik: 1, k: 900, p: 5, c: 120, f: 40, l: 0, s: 0 }]; });
  h = ciz(ogunler);
  assert.match(parca(h, 'data-ogun-kart="ara"'), /class="ok-top asim"[^>]*aria-label="[^"]*bütçenin üstünde"/);
  assert.match(parca(h, 'data-ogun-kart="kahvalti"'), /class="ok-top"/);
  await profil('yeni');
  store.guncelle(() => { gun(anahtar()).ogun.ara = [{ id: 'z', fid: null, ad: 'Tatlı', g: 0, por: 'hızlı', mik: 1, k: 900, p: 5, c: 120, f: 40, l: 0, s: 0 }]; });
  assert.ok(!/ok-top asim/.test(ciz(ogunler)), '1. haftada aşım rengi yok');
});

test('C13: hiçbir çubukta lejantsız çentik yok (kahraman, makro, hafta, protein)', async () => {
  await profil('demo');
  assert.ok(!/cg-hedef/.test(ciz(ogunler)));
  assert.ok(!/cg-hedef/.test(ciz(bugun)));
  assert.ok(!/\.cg-hedef/.test(CSS), 'çentik stili de kalktı');
  // K3: aşım ekran okuyucuya da söylenir; aşım dolgusu mercandan desenle ayrılır
  assert.match(ui.mezura({ deger: 2300, hedef: 2000, asim: true }), /aria-label="2\.300 \/ 2\.000 kcal, hedefin üstünde"/);
  assert.match(CSS, /\.mezura\.asim \.cg-dolu \{ background: repeating-linear-gradient/);
  assert.ok(!/\.terim\b/.test(CSS), 'kullanılmayan .terim stilleri temizlendi');
});

test('C14: öğün satırında kcal tek satır, birim küçük (alt satıra düşen <small> yok)', async () => {
  await profil('demo');
  const h = ciz(ogunler);
  const liste = parca(h, 'class="liste ok-liste"');
  assert.match(liste, /class="sag-deger">\d[\d.]*<span class="birim">kcal<\/span><\/span>/);
  assert.ok(!/<small>kcal<\/small>/.test(h));
});

test('C15: "Kahvaltıya ekle" tonlu ikincil düğme; her öğünün yönelme biçimi', async () => {
  await profil('demo');
  const h = ciz(ogunler);
  assert.match(parca(h, 'data-ogun-kart="kahvalti"'), /<button class="dugme tonlu tam ok-ekle" data-ekle="kahvalti">.*Kahvaltıya ekle<\/button>/);
  assert.deepEqual(['Kahvaltı', 'Öğle', 'Akşam', 'Ara öğün', 'Sahur', 'İftar'].map(ogunler.ekleYazisi),
    ['Kahvaltıya ekle', 'Öğle yemeğine ekle', 'Akşam yemeğine ekle', 'Ara öğüne ekle', 'Sahura ekle', 'İftara ekle']);
  assert.ok(!/>ekle<\/button>/.test(h), 'tek başına küçük harf "ekle" yok');
  assert.match(CSS, /\.dugme\.tonlu \{/);
  assert.ok(!/class="dugme ikincil-d[^"]*ok-ekle/.test(h), 'C28 ile çakışmaz: ikincil-d değil');
});

// Sıra 10 (30 günlük yolculuk denetimi P2): öğrenme haftasında öğün bütçesi gösterilmez (A4); "bütçe" sözü 2. haftadan
test('C16: boş öğünde bütçe için tek söz "bütçe" (2. haftadan; 1. haftada bütçe yok)', async () => {
  await profil('demo');
  store.guncelle(() => { gun(anahtar()).ogun.ara = []; });
  let h = ciz(ogunler);
  assert.match(parca(h, 'data-ogun-kart="ara"'), /<small>bütçe<\/small>/);
  assert.ok(!/önerilen/.test(h));
  await profil('yeni');
  store.guncelle(() => { gun(anahtar()).ogun.ara = []; });
  h = ciz(ogunler);
  assert.ok(!/<small>bütçe<\/small>/.test(h), '1. haftada öğün bütçesi yok');
  assert.ok(!/ \/ \d[\d.]*<span class="birim">kcal/.test(parca(h, 'data-ogun-kart="kahvalti"')), '1. haftada "408 / 528" yok');
  assert.ok(!/önerilen/.test(h));
});

test('C17: açlık kaydırıcısında yetim "–" yok; dokununca adla yazılır ("Orta")', async () => {
  await profil('yeni');
  store.guncelle(() => { gun(anahtar()).ogun.ara.push({ id: 'n1', fid: null, ad: 'Elma', g: 150, por: 'hızlı', mik: 1, k: 78, p: 0, c: 21, f: 0, l: 4, s: 2 }); });
  const b = koc.nedenBlok(anahtar());
  assert.match(b, /<b data-aclik-yaz><\/b>/, 'seçilene kadar boş');
  assert.match(b, /aria-valuetext="seçilmedi" data-secilmedi>/, 'K3: başparmak soluk, ekran okuyucuya "seçilmedi"');
  assert.ok(!/–<\/b>/.test(b));
  assert.deepEqual([1, 3, 5, 7, 8, 10].map(koc.aclikAdi), ['Tok', 'Az aç', 'Orta', 'Aç', 'Çok aç', 'Çok aç']);
  // "Çok aç" koçun "çok acıktın" eşiğiyle aynı yerden başlar
  const { ACLIK_YUKSEK } = await import('../js/koc.js');
  assert.equal(koc.aclikAdi(ACLIK_YUKSEK), 'Çok aç');
  assert.equal(koc.aclikAdi(ACLIK_YUKSEK - 1), 'Aç');
  // Kaydırıcıya dokunma (input olayı): değer adı yazılır, "dokunuldu" işaretlenir
  const yaz = { textContent: '', a: {}, setAttribute(k, v) { this.a[k] = v; } };
  const kaydirici = { value: '5', a: { 'data-secilmedi': '' }, setAttribute(k, v) { this.a[k] = v; }, removeAttribute(k) { delete this.a[k]; }, closest: (s) => (s === '[data-neden-kalem]' ? { querySelector: () => yaz } : kaydirici) };
  assert.equal(koc.kocGirdi({ target: { closest: () => kaydirici } }, anahtar()), true);
  assert.equal(yaz.textContent, 'Orta');
  assert.ok('data-dokunuldu' in yaz.a);
  assert.equal(kaydirici.a['aria-valuetext'], '5, Orta');
  assert.ok(!('data-secilmedi' in kaydirici.a), 'dokununca soluk hâl kalkar');
  // Kayıtlı açlık değeri varsa adı baştan yazılı
  store.guncelle(() => { gun(anahtar()).ogun.ara.at(-1).aclik = 7; });
  assert.match(koc.nedenBlok(anahtar()), /aria-valuetext="7, Aç"><b data-aclik-yaz data-dokunuldu>Aç<\/b>/);
});

// 119/ogunler (kullanıcı isteği: ipuçlarından arınmış Öğünler): öneri kartta yazılı satır değil, ilgili öğünün "⋯"
// düğmesinde işaret; menüde "<Öğün> menünü şablon yap" en üstte (ogunler.js ogunMenu, sablonYazisi)
test('C18: şablon önerisi ilgili öğün kartının "⋯" düğmesinde işaret, öğün adıyla ("Öğle menünü şablon yap")', async () => {
  await profil('demo');
  const a = (await import('../js/store.js')).sablonAdayi(anahtar());
  assert.ok(a, 'demo profilinde aday öğün var');
  store.guncelle((s) => { s.ipucu = {}; });
  const h = ciz(ogunler);
  const kart = parca(h, `data-ogun-kart="${a.ogun}"`);
  const ad = OGUNLER.find((o) => o.id === a.ogun).ad;
  assert.match(kart, new RegExp(`data-menu="${a.ogun}" data-sablon-isaret aria-label="${ad} seçenekleri, şablon önerisi var"`));
  assert.equal(h.split('data-sablon-isaret').length - 1, 1, 'tek öneri');
  assert.ok(!/data-ipucu=/.test(h), 'Öğünler\'de ipucu satırı yok');
  assert.equal(ogunler.sablonYazisi(ad), `${ad} menünü şablon yap`);
  assert.match(readFileSync(join(KOK, 'js', 'views', 'ogunler.js'), 'utf8'), /\$\{sablonOner \? sablonYazisi\(o\.ad\) : 'Şablon olarak kaydet'\}/);
  assert.ok(!/Bunu şablon yapalım mı/.test(h), 'öğünler arasında bağımsız kart yok');
});

test('C19: "Haftalık menü" ve "Hafif tarifler" tek satır (nowrap)', async () => {
  await profil('demo');
  assert.match(ciz(ogunler), /class="satir menu-ikili"[^>]*>\s*<button class="dugme ikincil-d esnek" data-haftalik>/);
  assert.match(CSS, /\.menu-ikili \.dugme \{ white-space: nowrap;/);
});

test('C20 (K3): sağ blok "992 yenen" ve "1.960 hedef", arada nokta yok; dar ekranda alta iner (taşmaz)', async () => {
  assert.match(CSS, /\.ogun-ozet \.oo-ust \{ display: flex; flex-wrap: wrap;/);
  assert.match(CSS, /\.oo-sag\.oo-ikili \{[^}]*margin-left: auto/);
  assert.match(readFileSync(join(KOK, 'tools', 'tasma-denetimi.mjs'), 'utf8'), /4-haneli-kalan/, 'taşma denetiminde 4 haneli kalan senaryosu');
  await profil('demo');
  const h = ciz(ogunler);
  const pl = calc.plan();
  const t = calc.gunToplam(anahtar());
  assert.match(h, new RegExp(`class="oo-sag oo-ikili"><span><b>${ui.sayi(t.k).replace('.', '\\.')}</b> yenen</span> <span><b>${ui.sayi(calc.gunHedefi(anahtar(), pl)).replace('.', '\\.')}</b> hedef</span>`));
  assert.ok(!/yenen, hedef/.test(h) && !h.includes('oo-ayrac'));
  assert.match(CSS, /\.oo-sag\.oo-ikili \{[^}]*white-space: nowrap/);
});
