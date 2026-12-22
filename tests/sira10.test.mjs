// Sıra 10 (Denetim 8 Paket 3, P2 cila). Sahte tarih ve saatle davranış testleri; profiller yalnız tools/profiller.mjs'ten
// (yapay veri, gerçek ölçü yok). Görünümler sahte DOM'la çizilir. Çalıştır: node --test tests/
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

// Sahte tarih: argümansız new Date() ve Date.now() verilen gün ve saati döndürür (dakika 15)
let SAHTE = null;
const Gercek = Date;
class SahteDate extends Gercek {
  constructor(...a) {
    if (a.length || !SAHTE) { super(...a); return; }
    const [y, m, d] = SAHTE.tarih.split('-').map(Number);
    super(y, m - 1, d, SAHTE.saat, 15, 0);
  }
  static now() { return SAHTE ? new SahteDate().getTime() : Gercek.now(); }
}
globalThis.Date = SahteDate;

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const CSS = readFileSync(join(KOK, 'css', 'app.css'), 'utf8');
const oku = (y) => readFileSync(join(KOK, y), 'utf8');
const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const ortak = await import('../js/ortak.js');
const C = await import('../js/hikayeCizim.js');
const hikaye = await import('../js/hikaye.js');
const { konuBul } = await import('../js/hikayeler.js');
const charts = await import('../js/charts.js');
const bugunV = await import('../js/views/bugun.js');
const ogunlerV = await import('../js/views/ogunler.js');
const ilerlemeV = await import('../js/views/ilerleme.js');
const kurulum = await import('../js/views/kurulum.js');
const tanis = await import('../js/tanis.js');
const sayfalar = await import('../js/sayfalar.js');
const { oran } = await import('../tools/kimlik-kontrast.mjs');
const { profilKodu } = await import('../tools/profiller.mjs');

async function profil(ad) {
  const kod = profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const GUN = '2026-12-09';
const kur = async (ad, saat = 13) => { SAHTE = { tarih: GUN, saat }; await profil(ad); };
// Sıra 13: İlerleme dört sekme; kalori kartı Beslenme sekmesinde (js/ilerlemeSekme.js SEKME_KARTLARI). Seçim store'da.
const ciz = (gorunum, sekme) => { if (sekme) store.sessiz((s) => { s.ilerlemeSekme = sekme; }); ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] }; gorunum.render(kok); return kok.innerHTML; };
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
const sorular = (h) => [...h.matchAll(/data-soru="([^"]+)"/g)].map((m) => m[1]);

// ---------- Paket 1 teftişi P2 ----------
test('P1-3: renk noktalı liste satırında değer nötr renk; noktasız listede vurgu rengi kalır', () => {
  const r = C.liste([['Yeşil', '≤ 100 kcal', 'yy'], ['Sarı', '101–240 kcal', 'ys']]);
  assert.ok(!/class="hk-v-t"/.test(r), 'noktalı satırda sarı değer yok');
  assert.match(r, /<text class="hk-yazi"[^>]*>≤ 100 kcal<\/text>/);
  assert.match(C.liste([['1 dilim ekmek', '~70 kcal']]), /<text class="hk-v-t"[^>]*>~70 kcal<\/text>/, 'noktasız liste değişmedi');
});

test('P1-4: hikâye metninde sayı ve ölçü birimi bölünmez boşlukla bağlı ("kcal." tek kalmaz)', () => {
  assert.equal(hikaye.birimBagla('İçeceklerde eşik daha düşük: 20 ve 60 kcal.'), 'İçeceklerde eşik daha düşük: 20 ve 60 kcal.');
  assert.equal(hikaye.birimBagla('bakım kalorin ≈ 2.345 kcal.'), 'bakım kalorin ≈ 2.345 kcal.');
  assert.equal(hikaye.birimBagla('5 kg, 100 g’da 2 L ve 35 ml'), '5 kg, 100 g’da 2 L ve 35 ml');
  assert.equal(hikaye.birimBagla('3 gün 2 öğün 1 gram'), '3 gün 2 öğün 1 gram', 'ölçü birimi olmayan söz dokunulmaz');
  assert.match(oku('js/hikaye.js'), /<p>\$\{esc\(birimBagla\(k\.metin\)\)\}<\/p>\$\{k\.kucuk \? `<p class="hk-kucuk">\$\{esc\(birimBagla\(k\.kucuk\)\)\}/);
});

test('P1-6: öğrenme haftası notu tek satır ve "Neden?" bağlantılı (Öğünler), 3. karttan açılır; Bugün\'de göstergeden asistana', async () => {
  await kur('yeni');
  assert.ok(calc.ogrenmeHaftasi(anahtar()), 'yeni profil 1. haftada');
  // 119/bugun + 119/ogunler (kullanıcı isteği: ipuçlarından arınma): iki ekranda da öğrenme ipucu satırı yok.
  // Bugün'de açıklama göstergenin ortasına dokununca asistanda; Öğünler özeti "Bugün yedin" ve soluk hedef yazısıyla söyler
  const b = ciz(bugunV);
  assert.ok(!/data-ipucu="ogrenme"/.test(b), 'Bugün: ipucu satırı yok');
  assert.match(b, /data-mebran-sor="Öğrenme haftası ne\?"[^>]*class="kg-orta"/);
  const og = ciz(ogunlerV);
  assert.ok(!/data-ipucu=/.test(og), 'Öğünler\'de ipucu satırı yok');
  assert.match(og, /Bugün yedin/);
  assert.match(og, /class="oo-soluk">Hedef\s2\.\shaftada/, 'soluk hedef yazısı');
  const k = konuBul('sozluk-kcal');
  assert.equal(k.kartlar[2].baslik, '1. hafta: sadece yaz', 'Neden? açıklayan kart');
  assert.match(oku('js/hikaye.js'), /hikayeAcId\(d\.dataset\.hikaye, n > 1 \? \{ baslangic: n - 1 \} : \{\}\)/);
});

test('P1-7: İlerleme kalori kartı 1. haftada bant soluk, noktalar tek renk, dağılım yok; 2. haftadan eski hâli', async () => {
  await kur('yeni');
  let k = parca(ciz(ilerlemeV, 'beslenme'), 'data-tur="kalori"');
  assert.match(k, /data-ilk-hafta/);
  assert.match(k, /Hedef 2\. haftada \(≈[\d.]+\)/);
  assert.ok(!/g-dagilim|Altında/.test(k), 'dağılım ("Altında 3 gün") yok');
  const svg = charts.bolgeCizgi({ noktalar: [{ t: '2026-12-06', y: 1900 }, { t: '2026-12-07', y: 2300 }, { t: '2026-12-08', y: 2000 }], bant: { alt: 1900, ust: 2200 }, renk: 'var(--g-bant)', soluBant: true });
  assert.match(svg, /class="g-hedef-bant g-soluk-bant"/);
  assert.ok(!/var\(--g-ust\)|var\(--g-aralik\)/.test(svg.replace(/class="g-hedef-bant[^"]*"/g, '')), 'noktalar bölge rengi almaz');
  assert.match(CSS, /\.g-hedef-bant\.g-soluk-bant \{ opacity: calc\(var\(--g-hedef-op\) \* \.5\); \}/);
  await kur('demo');
  k = parca(ciz(ilerlemeV, 'beslenme'), 'data-tur="kalori"');
  assert.ok(!/data-ilk-hafta/.test(k));
  assert.match(k, /g-dagilim/, '2. haftadan dağılım yerinde');
});

// ---------- Paket 2 teftişi P2 ----------
test('P2-1: bütün kaydırıcılarda ray ince ve çizgi renginde (Gün açık gri), başparmak kendi rengi', () => {
  assert.match(CSS, /input\[type="range"\] \{ -webkit-appearance: none; appearance: none; background: transparent; --bas: var\(--mezura\); --ray: var\(--cizgi\); \}/);
  assert.match(CSS, /input\[type="range"\]::-webkit-slider-runnable-track \{ height: 4px;[^}]*background: var\(--ray\); \}/);
  assert.match(CSS, /\.aclik-olcek input \{[^}]*--bas: var\(--karb\);/, 'açlık kaydırıcısı kendi rengi');
});

test('P2-2: Öğünler\'de makrolar için tek (?), Bugün\'de (?) yok (başlık asistana sorar); hikâye üç terimin ilk kartı', async () => {
  for (const ad of ['yeni', 'demo']) {
    await kur(ad);
    // 119/bugun + 119/ogunler: Bugün protein kartında ve Öğünler özetinde (?) yok; Bugün'de başlığa dokununca asistan
    const pk = parca(ciz(bugunV), 'class="kart protein-kart"');
    assert.deepEqual(sorular(pk), [], ad + ' Bugün');
    assert.match(pk, /class="kart-bas-dugme" data-mebran-sor="Protein nereden alırım\?"/, ad + ' Bugün');
    assert.deepEqual(sorular(parca(ciz(ogunlerV), 'class="oo-makro"')), [], ad + ' Öğünler');
  }
  const k = konuBul('sozluk-makro');
  assert.equal(k.kartlar.length, 3);
  assert.deepEqual(k.kartlar.map((x) => x.baslik), [konuBul('sozluk-protein').kartlar[0].baslik, konuBul('sozluk-karbonhidrat').kartlar[0].baslik, konuBul('sozluk-yag').kartlar[0].baslik]);
  assert.equal(k.ad, 'Protein, karbonhidrat ve yağ');
});

test('P2-3: kurulumun numarasız ekranlarında (hesaplama, Planın hazır) sayaç "9 / 9"', () => {
  for (const e of ['hesap', 'plan']) {
    const { no, toplam } = kurulum.ilerleme(kurulum.EKRANLAR.indexOf(e));
    assert.equal(no, null);
    assert.equal(kurulum.sayacYazisi(no, toplam), '9 / 9', e);
  }
  assert.equal(kurulum.sayacYazisi(3, 10), '3 / 10');
  const { toplam } = kurulum.ilerleme(kurulum.EKRANLAR.indexOf('plan'), { saglik: { hamile: true } });
  assert.equal(kurulum.sayacYazisi(null, toplam), '7 / 7', 'kayıt modunda 7 soru');
});

test('P2-4: saat seçilince markanın adı ekranda ("Huawei saatinden")', () => {
  assert.equal(tanis.saatCumlesi('huawei'), 'Adımlarını ve uykunu <b>Huawei</b> saatinden alırız.');
  assert.equal(tanis.saatCumlesi('samsung'), 'Adımlarını ve uykunu <b>Samsung / Galaxy</b> saatinden alırız.');
  assert.equal(tanis.saatCumlesi('diger'), 'Adımlarını ve uykunu saatinden alırız.');
});

test('P2-5: su bardak boyu 4 eşit parça, eski seçim (300) dokunulmadıkça korunur', () => {
  assert.deepEqual(sayfalar.BARDAKLAR, [200, 250, 330, 500]);
  assert.match(CSS, /\.bardak-segment \{ display: grid; grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);/);
  assert.match(oku('js/sayfalar.js'), /let bardak = p\.bardak \|\| 250;/);
});

// ---------- 30 günlük yolculuk denetimi P2 ----------
test('Y-2: kötü günde (aşım) selam "Tebrikler" değil; rozet satırı yine görünür', async () => {
  await kur('y9-9-asim', 21);
  const a = anahtar();
  assert.equal(pr.kotuGunMu(a), true, '2.600 kcal, bandın üstü');
  await kur('demo', 21);
  assert.equal(pr.kotuGunMu(anahtar()), false);
  await kur('yeni', 21);
  store.guncelle(() => { gun(anahtar()).ogun.ara.push({ id: 'k', ad: 'Tatlı', por: 'hızlı', k: 4000, p: 0, c: 0, f: 0 }); });
  assert.equal(pr.kotuGunMu(anahtar()), false, '1. haftada kötü gün yok');
  const app = oku('js/app.js');
  assert.match(app, /const kotu = rozetler\.length && kotuGunMu\(bugunA\);\n  if \(rozetler\.length && !kotu\) soz = 'Tebrikler';/);
  assert.match(app, /rozetler: soz === 'Tebrikler' \|\| kotu \? rozetler : \[\]/);
});

test('Y-3: "Tahmini gir" Hafif kalori tabanının altına inmez; düğme ve kayıt aynı sayı', () => {
  assert.equal(bugunV.hafifOrani({ hedef: 2000 }, { cinsiyet: 'e' }), 0.8);
  const o = bugunV.hafifOrani({ hedef: 1400 }, { cinsiyet: 'k' });
  assert.ok(bugunV.tahminiKcal({ hedef: 1400 }, o) >= 1200, 'kadında 1.200 altı yok');
  assert.equal(bugunV.hafifOrani({ hedef: 1200 }, { cinsiyet: 'k' }), 1, 'hedef tabandaysa Hafif yok');
  assert.ok(bugunV.tahminiKcal({ hedef: 1600 }, bugunV.hafifOrani({ hedef: 1600 }, { cinsiyet: 'e' })) >= 1500, 'erkekte 1.500 altı yok');
  assert.equal(bugunV.tahminiKcal({ hedef: 1937 }, 1), 1940);
});

test('Y-3 ekran: kadın, hedef tabana yakın: Hafif 1.200, Normal hedef', async () => {
  await kur('demo', 9);
  store.guncelle((s) => { delete s.gunler[gunEkle(anahtar(), -1)]; Object.assign(s.profil, { cinsiyet: 'k', kilo: 70, boy: 160, yas: 40, hedefKilo: 62, aktivite: 1.2, uyarlanabilir: false }); });
  (await import('../js/rozet.js')).rozetKontrol(); // yeni kilo ve hedefle kazanılan rozet işaretlensin; Node'da kutlama penceresi açılmaz
  const pl = calc.plan();
  const h = parca(ciz(bugunV), 'class="kart genis unutulan-kart"');
  assert.ok(h, 'dünü hatırlıyor musun kartı');
  const sayilar = [...h.matchAll(/data-dun="[\d.]+">[^<]+<small>([\d.]+)<\/small>/g)].map((m) => Number(m[1].replace('.', '')));
  assert.ok(sayilar.every((n) => n >= 1200), 'hiçbir tahmin 1.200 altında değil: ' + sayilar.join(', ') + ' (hedef ' + pl.hedef + ')');
});

test('Y-6: tartısız haftada koç notu "Güzel bir hafta, trend …" değil, "Bu hafta tartı yok"', async () => {
  await kur('demo', 21);
  const a = anahtar(), pl = calc.plan();
  store.guncelle((s) => {
    s.tarti = s.tarti.filter((x) => x.t < gunEkle(a, -6));
    for (let i = 0; i < 7; i++) {
      const t = gunEkle(a, -i);
      s.gunler[t] = { ...(s.gunler[t] || {}), tamam: true, ogun: { kahvalti: [{ id: 't' + i, ad: 'Örnek', por: 'hızlı', k: pl.hedef, p: pl.protein, c: 0, f: 0 }], ogle: [], aksam: [], ara: [] } };
    }
  });
  const o = pr.haftaOzeti(a);
  assert.equal(o.tarti, 0);
  const kart = pr.kocNotuKarti(o, null, a);
  assert.match(kart, /Bu hafta tartı yok/);
  assert.match(kart, /data-hikaye="gorev-tarti"/);
  store.guncelle((s) => { s.tarti.push({ t: a, kg: 112 }); });
  assert.ok(!/Bu hafta tartı yok/.test(pr.kocNotuKarti(pr.haftaOzeti(a), null, a)), 'bir tartı yeter');
});

test('Y-7: yedek kartı kapatılabilir; kapatılınca 7 gün çıkmaz', async () => {
  await kur('y9-17', 9);
  store.guncelle((s) => { s.sonYedek = null; s.sonOtoYedek = null; });
  let h = ciz(bugunV);
  assert.match(parca(h, 'data-yedek'), /data-yedek-kapat/);
  store.guncelle((s) => { s.yedekErtele = gunEkle(anahtar(), -6); });
  assert.ok(!/data-yedek-kapat/.test(ciz(bugunV)), '6 gün önce kapatıldı: yok');
  store.guncelle((s) => { s.yedekErtele = gunEkle(anahtar(), -7); });
  assert.match(ciz(bugunV), /data-yedek-kapat/, '7. gün yeniden');
  assert.equal(sayfalar.YEDEK_ERTELE, 7);
});

test('Y-8: öğrenme haftasında öğün bütçesi yok, 2. haftadan var', async () => {
  await kur('yeni');
  let h = ciz(ogunlerV);
  for (const o of ['kahvalti', 'ogle', 'aksam', 'ara']) assert.ok(!/ \/ [\d.]+<span class="birim">kcal|<small>bütçe<\/small>/.test(parca(h, `data-ogun-kart="${o}"`)), o);
  await kur('demo');
  h = ciz(ogunlerV);
  assert.match(parca(h, 'data-ogun-kart="kahvalti"'), / \/ [\d.]+<span class="birim">kcal/);
});

test('Y-9: gün şeridinde başlangıçtan önceki (kaydı olmayan) günler yok', async () => {
  await kur('yeni');
  const bas = store.get().profil.baslangicTarih;
  const gunler = [...ogunlerV.gunSeridi(anahtar()).matchAll(/data-gun-git="([\d-]+)"/g)].map((m) => m[1]);
  assert.ok(gunler.length >= 1 && gunler.every((t) => t >= bas), gunler.join(', '));
  assert.equal(gunler[0], bas);
  await kur('demo');
  assert.equal([...ogunlerV.gunSeridi(anahtar()).matchAll(/data-gun-git=/g)].length, 14, 'uzun kullanımda 14 gün');
});

// ---------- Paket 2 birleşik son K3 önerileri ----------
test('K3-3: tehlike kırmızısı tonlu düğmenin mercanından ayrışır (eflatun kırmızı), kontrast ≥ 4,5', () => {
  const t = (blok) => /--tehlike-metin: (#[0-9A-F]{6})/.exec(CSS.slice(CSS.indexOf(blok)))[1];
  const gece = t('\n:root {'), gun_ = t(':root[data-tema="acik"] {');
  assert.equal(gece, '#FF96B4');
  assert.equal(gun_, '#B0153F');
  assert.ok(oran(gece, '#161C2D') >= 4.5 && oran(gun_, '#FFFFFF') >= 4.5);
});

test('K3-4: haftanın özeti kutuları Gün\'de doygun blok değil (C2 kalıbı)', () => {
  assert.ok(!/:root\[data-tema="acik"\] \.ozet-kutular > div(:first-child|:last-child)? \{[^}]*background/.test(CSS));
  assert.ok(!/:root\[data-tema="acik"\] \.ozet-kutular \.(etiket|deger)/.test(CSS), 'beyaz yazı zorlaması yok');
});

test('K3-5: Hatırlatmalar › Su: iki saat yan yana, aralık seçici altta tam genişlik', () => {
  assert.match(oku('js/views/daha.js'), /<div class="satir su-araligi" style="gap:var\(--b-2\)">\$\{saatGirdi\(\{ deger: ay\.su\.bas/);
  assert.match(CSS, /\.satir\.su-araligi \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}\n\.satir\.su-araligi select \{ grid-column: 1 \/ -1; \}/);
});

test('K3-2: haftalık menü 1. haftada hedefi "2. haftadaki hedefine (≈N)" diye anlatır', () => {
  const h = oku('js/haftalikEkran.js');
  assert.match(h, /const ilkHafta = !kayitModu\(\) && ogrenmeHaftasi\(bugun\);/);
  assert.match(h, /ilkHafta \? `≈\$\{sayi\(hedef\)\} kcal, 2\. haftadaki hedefine`/);
  assert.match(h, /ilkHafta \? `2\. haftadan hedef ≈\$\{sayi\(p\.hedef\)\}`/);
});
