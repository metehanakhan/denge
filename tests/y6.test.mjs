// Y6 (ANA_PLAN §3.2, IS_SIRASI Sıra 14): dışarıda ya da misafirlikte yemek. Bütçe paylaşımı (akşam %45–50, toplam sabit),
// öğrenme haftasında ve kayıt modunda ayırma yok, rehberin sayıları foods.js'ten, dil (suçlama sözcüğü yok, kayıt modunda
// hamile taraması temiz), Bugün'de çip yok (her saatte), ertesi gün telafi yok. Profiller yalnız tools/profiller.mjs'ten.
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

// Sahte tarih: argümansız new Date() verilen gün ve saati döndürür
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
const saatAyarla = (tarih, saat) => { SAHTE = { tarih, saat }; };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const oku = (f) => readFileSync(join(KOK, f), 'utf8');
const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const { FOODS } = await import('../js/foods.js');
const { disaridaVerisi } = await import('../js/disarida.js');
const { konuBul } = await import('../js/hikayeler.js');
const { dersHesapla } = await import('../js/dersler.js');
const { yemekOnerileri } = await import('../js/oneri.js');
const bugunV = await import('../js/views/bugun.js');
const ogunlerV = await import('../js/views/ogunler.js');
const hizli = await import('../js/hizliEkle.js');
const ortak = await import('../js/ortak.js');
const { sayi } = await import('../js/ui.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const P = await import('../tools/profiller.mjs');

async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = (gorunum) => { ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; gorunum.render(kok); return kok.innerHTML; };
const nb = (s) => s.replace(/ /g, ' ');
const metin = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const sec = (a = anahtar()) => store.guncelle(() => { gun(a).disarida = true; });
const toplam = (b) => Object.values(b).reduce((t, v) => t + v, 0);
// Sabit gün: 2026-12-09 Çarşamba (yolculuk-8 profilinde program 8. gün; öğrenme haftası bitti)
const GUN = '2026-12-09';

// ---------- Bütçe paylaşımı ----------
test('bütçe paylaşımı: akşam günlük bütçenin %45–50\'si, öğün bütçeleri toplamı günlük hedefe eşit', () => {
  const dagilimlar = [undefined, { kahvalti: 20, ogle: 35, aksam: 30, ara: 15 }, { kahvalti: 25, ogle: 25, aksam: 46, ara: 4 }, { kahvalti: 15, ogle: 15, aksam: 60, ara: 10 }, { kahvalti: 30, ogle: 30, aksam: 40, ara: 0 }];
  for (const ogunDagilim of dagilimlar) for (const hedef of [1200, 1500, 1733, 1970, 2000, 2357, 2843, 3100]) {
    const b = calc.ogunButceleri(hedef, { ogunDagilim }, { disarida: true });
    const yer = `${hedef} kcal, ${JSON.stringify(ogunDagilim || 'varsayılan')}`;
    assert.equal(toplam(b), hedef, `${yer}: toplam`);
    assert.ok(b.aksam / hedef >= 0.45 - 1e-9 && b.aksam / hedef <= 0.5 + 1e-9, `${yer}: akşam ${b.aksam}`);
    for (const [k, v] of Object.entries(b)) assert.ok(v >= 0 && Number.isInteger(v), `${yer}: ${k} ${v}`);
    // Diğer öğünler kendi paylarıyla küçülür (oran korunur, ±1 yuvarlama)
    const d = calc.ogunDagilimi({ ogunDagilim });
    if (d.kahvalti && d.ogle) assert.ok(Math.abs(b.kahvalti / b.ogle - d.kahvalti / d.ogle) < 0.02, `${yer}: kahvaltı/öğle oranı`);
  }
  // Tasarımdaki örnek: 2.000 kcal → "Akşama 950 kcal ayrıldı"
  assert.equal(calc.ogunButceleri(2000, {}, { disarida: true }).aksam, 950);
  // Kendi akşam payı aralıktaysa korunur, üstündeyse %50'ye iner
  assert.equal(calc.ogunButceleri(2000, { ogunDagilim: { kahvalti: 25, ogle: 25, aksam: 46, ara: 4 } }, { disarida: true }).aksam, 920);
  assert.equal(calc.ogunButceleri(2000, { ogunDagilim: { kahvalti: 15, ogle: 15, aksam: 60, ara: 10 } }, { disarida: true }).aksam, 1000);
  // Seçim yokken eski davranış
  assert.deepEqual(calc.ogunButceleri(2000, {}), { kahvalti: 500, ogle: 600, aksam: 600, ara: 300 });
});

test('akşam ayırması gunHedefi\'nden; günlük hedef ve güvenlik sınırları değişmez', async () => {
  saatAyarla(GUN, 9);
  await profil('yolculuk-8');
  const a = anahtar();
  const pl = calc.plan();
  const hedef0 = calc.gunHedefi(a, pl);
  assert.equal(calc.aksamAyrilan(a, pl), 0, 'seçim yokken ayırma yok');
  sec(a);
  assert.equal(calc.disaridaGunu(a), true);
  assert.equal(calc.plan().hedef, pl.hedef, 'plan hedefi aynı');
  assert.equal(calc.gunHedefi(a, calc.plan()), hedef0, 'günün hedefi aynı');
  const b = calc.ogunButceleri(hedef0, store.get().profil, { disarida: true });
  assert.equal(calc.aksamAyrilan(a, calc.plan()), b.aksam);
  assert.equal(toplam(b), hedef0);
  // Hareket eklenince N yeni gunHedefi'nden
  store.guncelle(() => { gun(a).hareket.push({ id: 'y6h', ad: 'Yürüyüş', dk: 60, kcal: 300 }); });
  const hedef1 = calc.gunHedefi(a, calc.plan());
  assert.ok(hedef1 > hedef0, 'hareket payı eklendi');
  assert.equal(calc.aksamAyrilan(a, calc.plan()), calc.ogunButceleri(hedef1, store.get().profil, { disarida: true }).aksam);
  // Güvenlik sınırları plan()'da; seçim plan()'ın hiçbir alanını değiştirmez (taban, açık, protein aynı)
  const p2 = calc.plan();
  for (const k of ['hedef', 'acik', 'tdee', 'protein', 'karb', 'yag']) assert.equal(p2[k], pl[k], k);
  assert.ok(pl.hedef >= (store.get().profil.cinsiyet === 'k' ? 1200 : 1500), 'kalori tabanı');
});

test('Bugün: seçilince göstergenin altında "Akşama N kcal ayrıldı"; Öğünler akşam bütçesi aynı N', async () => {
  saatAyarla(GUN, 9);
  await profil('yolculuk-8');
  const a = anahtar();
  assert.ok(!/kg-disarida/.test(ciz(bugunV)), 'seçim yokken satır yok');
  sec(a);
  const n = calc.aksamAyrilan(a);
  assert.ok(n > 0);
  const h = ciz(bugunV);
  assert.match(metin(h), new RegExp(`Akşama ${sayi(n).replace('.', '\\.')} kcal ayrıldı`));
  assert.match(h, /class="kg-disarida" data-hikaye="disarida-aksam"/, 'satıra dokununca rehber');
  const o = metin(ciz(ogunlerV));
  assert.ok(o.includes(`Akşam ${sayi(n)}`) || o.includes(`Akşam ${sayi(n)} kcal bütçe`), 'Öğünler akşam kartında aynı bütçe');
});

// ---------- Öğrenme haftası ve kayıt modu ----------
test('öğrenme haftası (A4): ayırma yok, satır yok, çip yalnız rehberi açar', async () => {
  saatAyarla(GUN, 9);
  await profil('yeni');
  const a = anahtar();
  assert.equal(calc.ogrenmeHaftasi(a), true, 'yeni profil 1. haftada');
  assert.equal(hizli.yalnizRehber(a), true);
  sec(a); // eski bir kayıtta bayrak kalsa bile
  assert.equal(calc.disaridaGunu(a), false);
  assert.equal(calc.aksamAyrilan(a), 0);
  assert.ok(!/kg-disarida|ayrıldı/.test(ciz(bugunV)));
  // Çip bayrağı yazmaz (yalnız rehber)
  store.guncelle(() => { delete gun(a).disarida; });
  await hizli.disaridaSec(a).catch(() => {});
  assert.equal(calc.disaridaSecili(a), false, 'öğrenme haftasında seçim kaydedilmez');
  const k = konuBul('disarida-aksam');
  assert.equal(k.kartlar.length, 3);
  assert.ok(!/bütçe|telafi|planın/i.test(k.kartlar.map((c) => `${c.baslik} ${c.metin} ${c.kucuk || ''}`).join(' ')), '1. haftada bütçe dili yok');
});

test('kayıt modu (hamilelik / emzirme): ayırma yok; rehber nötr ve hamile taraması temiz', async () => {
  saatAyarla(GUN, 9);
  await profil('hamile');
  const a = anahtar();
  assert.equal(calc.kayitModu(), true);
  assert.equal(hizli.yalnizRehber(a), true);
  sec(a);
  assert.equal(calc.disaridaGunu(a), false);
  assert.equal(calc.aksamAyrilan(a), 0);
  assert.ok(!/kg-disarida|ayrıldı/.test(ciz(bugunV)));
  store.guncelle(() => { delete gun(a).disarida; });
  await hizli.disaridaSec(a).catch(() => {});
  assert.equal(calc.disaridaSecili(a), false, 'kayıt modunda seçim kaydedilmez');
  const k = konuBul('disarida-aksam');
  const yazi = k.kartlar.map((c) => [c.baslik, c.metin, c.kucuk].filter(Boolean).join('\n')).join('\n');
  assert.deepEqual(tara(yazi), [], 'hamile-yasak kalıpları');
  assert.deepEqual(tara(hizli.DISARIDA_CIP), []);
  assert.equal(k.kartlar[1].baslik, 'Tatlının da yeri var', 'tatlı kartı nötr');
  assert.ok(!/tadım|küçük/i.test(k.kartlar[1].metin), 'tatlıda azaltma dili yok');
  assert.match(k.kartlar[2].metin, /doktorun izler/, 'tartı kartı nötr');
  assert.ok(!/telafi|plan/i.test(yazi));
});

// ---------- Rehber ----------
test('rehber: 3 kart, sayılar disarida.js (foods.js) verisinden; ders 8 ile aynı veri', async () => {
  saatAyarla(GUN, 9);
  await profil('yolculuk-8');
  const v = disaridaVerisi();
  const k = konuBul('disarida-aksam');
  assert.equal(k.ad, 'Dışarıda yemek');
  assert.equal(k.kartlar.length, 3);
  const [tabak, tatli, tarti] = k.kartlar.map((c) => ({ ...c, metin: nb(c.metin) }));
  assert.match(tabak.baslik, /yarısı salata/);
  assert.match(tatli.baslik, /tadım/);
  assert.match(tarti.baslik, /tartı/);
  // Belgedeki ders 8 değeri (KOC_PAKETI §3): pilav üstü döner 665 kcal'di; besin denetiminden (22 Aralık) beri döner Türk çalışmasından, 770
  assert.equal(Math.round(v.doner), 770);
  assert.equal(Math.round(v.etSalata), Math.round(v.et + v.salata));
  assert.ok(tabak.metin.includes(sayi(v.doner)) && tabak.metin.includes(sayi(v.etSalata)));
  assert.ok(tatli.metin.includes(sayi(v.baklavaPorsiyon)) && tatli.metin.includes(sayi(v.baklavaDilim)) && tatli.metin.includes(`${v.baklavaAdet} dilim`));
  assert.ok(tarti.metin.includes(sayi(v.donerNa)));
  assert.match(tarti.metin, /0,1 kg/, 'çizgi tepkisi trend()\'den');
  // Dar ekranda sayı ile birimi ayrılmaz (bölünmez boşluk)
  for (const c of k.kartlar) assert.ok(!/\d (kcal|mg|kg)\b/.test(c.metin), `bölünmez boşluk: ${c.metin}`);
  assert.match(tarti.kucuk, /telafi yok, haftanın toplamı/, 'ertesi gün haftalık dil');
  // Ders 8 aynı veriyi kullanır
  const d8 = dersHesapla(8, { kayit: false });
  for (const a of ['doner', 'iskender', 'cigDurum', 'cigPorsiyon']) assert.equal(d8.veri[a], v[a], a);
  // Besin verisi değişince metin değişir (elle yazılmadı)
  const f = FOODS.find((x) => x.id === 'pilav-ustu-doner');
  const eski = f.k;
  f.k = eski + 20;
  try {
    const yeni = nb(konuBul('disarida-aksam').kartlar[0].metin);
    assert.ok(yeni.includes(sayi(((eski + 20) * 350) / 100)), yeni);
  } finally { f.k = eski; }
});

// ---------- Dil ----------
const YASAKLI = /(?<!\p{L})(aştın|aştı|başarısız|kötü(?!mser)|ceza|yasak)/iu; // tests/dil.test.mjs ile aynı liste
test('dil: rehber, çip, satır ve ertesi gün metninde suçlama sözcüğü yok', async () => {
  saatAyarla(GUN, 9);
  const metinler = [hizli.DISARIDA_CIP, ogunlerV.ERTESI_GUN, 'Akşama 950 kcal ayrıldı', 'Akşam ayırması kaldırıldı'];
  for (const ad of ['yolculuk-8', 'yeni', 'hamile']) {
    await profil(ad);
    for (const c of konuBul('disarida-aksam').kartlar) metinler.push(c.baslik, c.metin, c.kucuk || '');
  }
  for (const m of metinler) assert.ok(!YASAKLI.test(m), m);
  assert.ok(YASAKLI.test('Dün hedefi aştın'), 'liste yakalıyor');
  // Kaynakta da: Y6'nın eklediği dizgeler (dil.test.mjs bütün js/ dizgelerini zaten tarar)
  for (const f of ['js/disarida.js', 'js/hizliEkle.js']) assert.ok(!YASAKLI.test(oku(f)), f);
});

// ---------- Bugün'de çip yok ----------
test('Bugün\'de "Bugün dışarıda yiyeceğim" çipi yok: sabah da öğleden sonra da; çip "+" menüsünde, yalnız bugün için', async () => {
  for (const saat of [8, 11, 13, 16, 20]) {
    saatAyarla(GUN, saat);
    await profil('yolculuk-8');
    const h = ciz(bugunV);
    assert.ok(!h.includes(hizli.DISARIDA_CIP) && !/data-disarida(?!-)/.test(h), `${saat}:00 Bugün'de çip yok`);
  }
  assert.ok(!/dışarıda yiyeceğim/i.test(oku('js/views/bugun.js')));
  // "+" menüsü: çip bugün için var (saat sınırı yok), başka gün yok
  const h = oku('js/hizliEkle.js');
  assert.match(h, /tarih === anahtar\(\) \? `<div class="cip-sira hizli-plan">/);
  assert.match(h, /data-disarida aria-pressed=/);
});

// ---------- Öneriler ----------
test('öneriler: dışarıda yemek günü kahvaltı ve öğle protein ağırlıklı; böbrekte protein ağırlığı yok', async () => {
  saatAyarla(GUN, 9);
  await profil('yolculuk-8');
  const proteinOrani = (l) => l.reduce((t, x) => t + (x.protein * 4) / Math.max(1, x.kcal), 0) / Math.max(1, l.length);
  for (const ogun of ['kahvalti', 'ogle']) {
    const n = yemekOnerileri({ kalan: 900, proteinAcik: false, ogun, tarih: GUN });
    const d = yemekOnerileri({ kalan: 900, proteinAcik: false, ogun, tarih: GUN, disarida: true });
    assert.ok(proteinOrani(d) >= proteinOrani(n), `${ogun}: ${proteinOrani(d).toFixed(2)} ≥ ${proteinOrani(n).toFixed(2)}`);
    assert.deepEqual(d, yemekOnerileri({ kalan: 900, proteinAcik: true, ogun, tarih: GUN }), `${ogun}: protein açığıyla aynı ağırlık`);
  }
  // Akşam ve ara öğün değişmez
  for (const ogun of ['aksam', 'ara']) assert.deepEqual(yemekOnerileri({ kalan: 900, proteinAcik: false, ogun, tarih: GUN, disarida: true }), yemekOnerileri({ kalan: 900, proteinAcik: false, ogun, tarih: GUN }));
  // Böbrek: protein önerisi kapalı, dışarıda yemek de ağırlık eklemez
  store.guncelle((s) => { s.profil.saglik = { ...(s.profil.saglik || {}), bobrek: true }; });
  assert.deepEqual(yemekOnerileri({ kalan: 900, proteinAcik: false, ogun: 'kahvalti', tarih: GUN, disarida: true }), yemekOnerileri({ kalan: 900, proteinAcik: false, ogun: 'kahvalti', tarih: GUN }));
});

// ---------- Ertesi gün ----------
test('ertesi gün: telafi kısıtlaması yok (hedef ve öğün bütçeleri olağan), Öğünler\'de haftalık bütçe dili', async () => {
  saatAyarla(GUN, 9);
  await profil('yolculuk-8');
  // Program 10. gün: dün (9. gün) ve bugün aynı bütçe haftasında (2. hafta), öğrenme haftası bitti
  store.guncelle((s) => { s.program.baslangic = gunEkle(GUN, -9); });
  const dun = gunEkle(GUN, -1);
  assert.equal(calc.ogrenmeHaftasi(dun), false);
  const pl = calc.plan();
  const once = { hedef: calc.gunHedefi(GUN, pl), butce: calc.ogunButceleri(calc.gunHedefi(GUN, pl)) };
  // Dün dışarıda yendi ve günün hedefi epey geçildi
  store.guncelle(() => { gun(dun).disarida = true; gun(dun).ogun.aksam.push({ id: 'y6d', ad: 'Örnek akşam', por: 'hızlı', k: calc.gunHedefi(dun, pl) + 600, p: 40, c: 150, f: 60 }); });
  assert.equal(calc.gunHedefi(GUN, calc.plan()), once.hedef, 'bugünün hedefi düşmedi');
  assert.deepEqual(calc.ogunButceleri(calc.gunHedefi(GUN, calc.plan())), once.butce, 'bugünün öğün bütçeleri olağan');
  assert.equal(calc.disaridaGunu(GUN), false, 'seçim yalnız o gün için');
  assert.equal(calc.aksamAyrilan(GUN), 0);
  // Hafta toplamı bütçenin üstünde: mevcut haftalık dil ("normal planına dön, aç kalma"), kısıtlama yok
  assert.ok(calc.haftalikButce(GUN).fark < 0);
  assert.match(metin(ciz(ogunlerV)), /normal planına dön, aç kalma/);
  // Hafta içinde kalınca: haftalık bütçe satırının altında ertesi gün cümlesi
  store.guncelle(() => {
    for (let i = 0; i <= 2; i++) gun(gunEkle(GUN, -i)).ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; // 2. haftanın kayıtları (profilin örnek fazlası dahil)
    gun(dun).ogun.aksam = [{ id: 'y6d', ad: 'Örnek akşam', por: 'hızlı', k: Math.round(calc.gunHedefi(dun, pl) * 0.8), p: 40, c: 100, f: 30 }];
  });
  assert.ok(calc.haftalikButce(GUN).fark >= 0);
  assert.ok(ciz(ogunlerV).includes(ogunlerV.ERTESI_GUN));
  // Seçimsiz günün ertesinde cümle yok
  store.guncelle(() => { delete gun(dun).disarida; });
  assert.ok(!ciz(ogunlerV).includes(ogunlerV.ERTESI_GUN));
  assert.match(ogunlerV.ERTESI_GUN, /hafta/);
  assert.match(ogunlerV.ERTESI_GUN, /telafi yok/);
});
