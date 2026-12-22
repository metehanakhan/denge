// Sıra 13 (Z2, ANA_PLAN §3.1 ve §3.1a): İlerleme sekmeleri. Sekme seçiminin hatırlanması, her sekmenin doğru kartları
// içermesi, kayıt modunda (hamilelik / emzirme) gizlenenler ve yeni kartların hesapları. Görünüm sahte DOM'la çizilir;
// profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok). Çalıştır: node --test tests/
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
globalThis.location = { hash: '#/ilerleme', search: '', href: 'http://yerel/#/ilerleme' };
globalThis.history = { state: null, replaceState: (_s, _t, url) => { location.hash = url; }, pushState() {}, back() {} };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gunEkle } = await import('../js/store.js');
const { KAYIT } = await import('../js/content.js');
const { gunToplam } = await import('../js/calc.js');
const S = await import('../js/ilerlemeSekme.js');
const ilerleme = await import('../js/views/ilerleme.js');
const { profilKodu } = await import('../tools/profiller.mjs');
const { tara } = await import('../tools/hamile-yasak.mjs');
const { BUTCE, sekmeRotasi } = await import('../tools/kelime-butcesi.mjs');

async function profil(ad) {
  const kod = profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const kokYap = () => ({ innerHTML: '', style: { setProperty() {} }, querySelector: () => null, querySelectorAll: () => [] });
function ciz(sekme = null) {
  if (sekme) location.hash = `#/ilerleme?sekme=${sekme}`;
  const kok = kokYap();
  ilerleme.render(kok);
  location.hash = '#/ilerleme';
  return kok.innerHTML;
}
const metin = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '\n').replace(/&[a-z]+;/g, ' ');
const panel = (h) => h.slice(h.indexOf('data-ilerleme-panel'));

test('Sekme seçimi: varsayılan Özet, seçilen sekme store\'da (küçük JSON) hatırlanır, geçersiz değer Özet\'e döner', async () => {
  await profil('demo');
  assert.equal(S.sekmeOku(), 'ozet');
  assert.equal(S.sekmeYaz('kilo'), true);
  assert.equal(store.get().ilerlemeSekme, 'kilo');
  await new Promise((r) => setTimeout(r, 250)); // store.kaydet 150 ms gecikmeli yazar
  const anahtarAd = Object.keys(depo).find((k) => depo[k].includes('"ilerlemeSekme"'));
  assert.ok(anahtarAd, 'localStorage\'da ilerlemeSekme yok');
  assert.equal(JSON.parse(depo[anahtarAd]).ilerlemeSekme, 'kilo', 'localStorage\'a yazıldı');
  // Yeniden çizimde (parametresiz) son seçim açılır
  assert.match(ciz(), /data-ilerleme-panel="kilo"/);
  assert.match(ciz(), /id="il-sekme-kilo"[^>]*aria-selected="true"/);
  assert.equal(S.sekmeYaz('yok'), false);
  assert.equal(S.sekmeOku(), 'kilo');
  store.sessiz((s) => { s.ilerlemeSekme = 'eski-sekme'; });
  assert.equal(S.sekmeOku(), 'ozet', 'bozuk değer');
  // Rota parametresi (#/ilerleme?sekme=beslenme) seçer, hatırlar ve adres çubuğundan silinir
  assert.match(ciz('beslenme'), /data-ilerleme-panel="beslenme"/);
  assert.equal(store.get().ilerlemeSekme, 'beslenme');
  assert.match(ciz(), /data-ilerleme-panel="beslenme"/);
  // Sekme çubuğu: dört sekme, tablist, tek seçili
  const h = ciz('ozet');
  assert.match(h, /class="ilerleme-sekmeler"[\s\S]*role="tablist"/);
  assert.deepEqual([...h.matchAll(/data-ilerleme-sekme="(\w+)" aria-selected/g)].map((m) => m[1]), ['ozet', 'kilo', 'beslenme', 'vucut']);
  assert.equal((h.match(/role="tab"[^>]*aria-selected="true"/g) || []).length, 1);
});

test('Her sekme doğru kartları içerir; başka sekmenin kartı görünmez (demo)', async () => {
  await profil('demo');
  const v = Object.fromEntries(S.SEKMELER.map((x) => [x.id, panel(ciz(x.id))]));
  const var_ = (sekme, l) => { for (const r of l) assert.match(v[sekme], r, `${sekme}: ${r}`); };
  const yok = (sekme, l) => { for (const r of l) assert.doesNotMatch(v[sekme], r, `${sekme}: ${r} olmamalı`); };
  const KILO = /data-kilo-grafik/, HARCAMA = /data-harcama/, TARTI = /data-ayrinti="tarti"/, KALORI = /data-tur="kalori"/, DENGE = /data-tur="denge"/,
    PROTEIN = /data-tur="protein-ort"/, CAY = /data-tur="cay"/, OLCU = /data-tur="olcu"/, OLCU_ROZET = /data-tur="olcu-rozet"/, NSV = /data-tur="nsv"/,
    KAS = /<h2>Kas koruma<\/h2>/, BEDEN = /data-beden-gecmis/, HAREKET = /data-tur="hareket"/, KILO_OZET = /data-tur="kilo-ozet"/, YOL = /data-tur="yolculuk"/,
    BU_HAFTA = /data-tur="bu-hafta"/, ROZET = /data-tur="rozet"/;
  var_('ozet', [KILO_OZET, YOL, BU_HAFTA, ROZET, /class="yol-serit"/]);
  yok('ozet', [KILO, HARCAMA, TARTI, KALORI, DENGE, PROTEIN, CAY, OLCU, NSV, HAREKET]);
  var_('kilo', [KILO, /g-cizim/, HARCAMA, /data-mebran-anlat="harcama"/, TARTI]);
  yok('kilo', [KILO_OZET, YOL, BU_HAFTA, ROZET, KALORI, DENGE, PROTEIN, OLCU, NSV, HAREKET]);
  var_('beslenme', [KALORI, /data-kalori-grafik/, DENGE, PROTEIN, CAY]);
  yok('beslenme', [KILO, KILO_OZET, HARCAMA, OLCU, NSV, HAREKET, ROZET]);
  var_('vucut', [OLCU_ROZET, OLCU, NSV, KAS, BEDEN, HAREKET]);
  yok('vucut', [KILO, KILO_OZET, YOL, KALORI, DENGE, PROTEIN, ROZET]);
  // Sıra: ANA_PLAN §3.1
  const sira = (h, l) => { const i = l.map((r) => h.search(r)); assert.ok(i.every((x, j) => x >= 0 && (!j || x > i[j - 1])), `sıra: ${i}`); };
  sira(v.ozet, [KILO_OZET, YOL, BU_HAFTA, ROZET]);
  sira(v.kilo, [KILO, HARCAMA, TARTI]);
  sira(v.beslenme, [KALORI, DENGE, PROTEIN, CAY]);
  sira(v.vucut, [OLCU_ROZET, OLCU, NSV, KAS, BEDEN, HAREKET]);
  // Özet: son kazanılan 3 rozet + "Tümü"; koçun notu en çok bir tane
  const rozet = v.ozet.slice(v.ozet.search(ROZET));
  assert.match(rozet, /data-rozet-tum>Tümü/);
  assert.equal((rozet.match(/class="rozet-oge kazanildi"/g) || []).length, 3, 'demo 3+ rozet kazanmış: üçü de kazanılan');
  assert.ok((v.ozet.match(/class="kart[^"]*koc-kart|plato-kart/g) || []).length <= 1, 'Özet\'te en çok bir koç notu');
});

test('Koçun notu: plato varsa Özet\'te plato, içgörü Beslenme\'ye iner; yoksa içgörü Özet\'te', () => {
  assert.deepEqual(S.kocNotlari('<P>', '<I>'), { kocNotu: '<P>', icgoruBeslenme: '<I>' });
  assert.deepEqual(S.kocNotlari('', '<I>'), { kocNotu: '<I>', icgoruBeslenme: '' });
  assert.deepEqual(S.kocNotlari('', ''), { kocNotu: '', icgoruBeslenme: '' });
  assert.equal(S.sekmeIcerigi('ozet', { kocNotu: '<P>', icgoruBeslenme: '<I>' }), '<P>');
  assert.equal(S.sekmeIcerigi('beslenme', { kocNotu: '<P>', icgoruBeslenme: '<I>' }), '<I>');
  // Bilinmeyen sekme Özet'i çizer
  assert.equal(S.sekmeIcerigi('yok', { kiloOzet: 'K' }), 'K');
});

test('Özet kilo kartı Bugün kuralıyla: ilk hafta tartı noktaları, sonra büyük sayı + haftalık çip + iniş çizgisi; "Grafik" Kilo sekmesine', async () => {
  await profil('yeni');
  let h = S.kiloOzetKarti();
  assert.match(h, /kilo-kart ozet-kilo gok genis ilk-hafta/);
  assert.match(h, /data-ozet-noktalar/);
  assert.doesNotMatch(h, /data-ozet-inis/);
  assert.match(h, /data-ilerleme-sekme="kilo">Grafik/);
  await profil('demo');
  h = S.kiloOzetKarti();
  assert.doesNotMatch(h, /ilk-hafta|data-ozet-noktalar/);
  assert.match(h, /class="kilo-sag"><span class="rozet kilo-hafta/);
  assert.match(h, /data-ozet-inis/, 'trend çizgisi sahnenin ufku');
  assert.match(h, /data-tarti/);
});

test('Hedefe yolculuk (Y-01): başlangıç → şimdi → hedef şeridi ve tek satır tarih; şelale çubuk yok', () => {
  const h = S.yolculukKarti({ bas: 114, simdi: 108, hedef: 88, tarihMetni: 'Tahmini varış <b>~28 Tem 2027</b>' });
  assert.match(h, /Başlangıç<b>114,0 kg<\/b>/);
  assert.match(h, /Şimdi<b>108,0 kg<\/b>/);
  assert.match(h, /Hedef<b>88,0 kg<\/b>/);
  assert.match(h, /class="ys-dolu" style="width:23\.1%"/);
  assert.match(h, /class="ys-simdi" style="left:23\.1%"/);
  assert.match(h, /<b>%23<\/b>/);
  assert.equal((h.match(/class="yol-varis"/g) || []).length, 1);
  assert.doesNotMatch(h, /selale|g-cubuk|<svg/);
  // Hedef başlangıcın üstündeyse şerit yok, yalnız satır
  assert.doesNotMatch(S.yolculukKarti({ bas: 80, simdi: 80, hedef: 85, tarihMetni: 'x' }), /yol-serit/);
});

test('"Bu hafta" tek hikâye, üç ölçü: kayıt günü 7 günden, ortalamalar biten günlerden (yarım bugün ortalamaya girmez)', async () => {
  await profil('ozet-sinir');
  const bugun = anahtar();
  const v = S.buHaftaVerisi(store.get(), bugun);
  assert.equal(v.kayitGun, 7);
  assert.equal(v.kaloriGun, 6, 'bugün (900 kcal, tamamlanmadı) yok');
  const biten = Array.from({ length: 6 }, (_, i) => gunToplam(gunEkle(bugun, i - 6)).k);
  assert.equal(Math.round(v.kalori), Math.round(biten.reduce((a, b) => a + b) / 6));
  assert.equal(v.adimGun, 6);
  const h = S.buHaftaKarti(v);
  // Üç ölçü de kartta: biri açık, ötekiler tek dokunuşta; değerleri seçim düğmelerinde hep yazılı
  assert.match(h, /data-bh="kalori" aria-pressed="true">Kalori<b>[\d.]+<[\s\S]*data-bh="adim" aria-pressed="false">Adım<b>[\d.]+<[\s\S]*data-bh="kayit" aria-pressed="false">Kayıt<b>7\/7</);
  assert.equal((h.match(/data-bh-panel="[a-z]+" hidden/g) || []).length, 2);
  // Hedef verilirse çizgi ve tek cümle; verilmezse ikisi de yok
  assert.doesNotMatch(h, /--hedef|Hedefin/);
  const hd = S.buHaftaKarti(v, { hedef: { kalori: Math.round(v.kalori) + 400, adim: 1 } });
  assert.match(hd, /<small>Hedefin 400 altında<\/small>/);
  assert.match(hd, /--hedef:\d+%/);
  assert.match(h, /data-hafta-paylas/);
  assert.doesNotMatch(S.buHaftaKarti(v, { paylas: false }), /data-hafta-paylas/);
  // Bugün tamamlanınca ortalamaya girer
  store.sessiz((s) => { s.gunler[bugun].tamam = true; });
  assert.equal(S.buHaftaVerisi(store.get(), bugun).kaloriGun, 7);
});

test('Protein ortalaması: son 7 günün kayıtlı günleri, hedef plan proteini; kayıt yoksa yönlendirme', async () => {
  await profil('ozet-sinir');
  const o = S.proteinOrtalamasi();
  assert.equal(o.gun, 6);
  const p = Array.from({ length: 6 }, (_, i) => gunToplam(gunEkle(anahtar(), i - 6)).p);
  assert.equal(Math.round(o.ort), Math.round(p.reduce((a, b) => a + b) / 6));
  assert.match(S.proteinKarti(o, 150), /<b>\d+<\/b> \/ 150 g/);
  assert.match(S.proteinKarti({ ort: null, gun: 0 }, 150), /Öğün yazdıkça/);
});

test('Ö-07 ölçü değişim rozeti: ilk ölçümden fark, son 4 ölçünün çizgisi; önce en çok değişen 4 bölge, "Tümü" ile hepsi', async () => {
  await profil('demo');
  const l = S.olcuDegisimleri();
  assert.ok(l.length > S.OLCU_ROZET_KISA, `demo ${l.length} bölge`);
  const bel = l.find((x) => x.id === 'bel');
  const olc = store.get().olcum.filter((o) => o.bel != null);
  assert.equal(bel.fark, Math.round((olc.at(-1).bel - olc[0].bel) * 10) / 10);
  assert.ok(bel.son4.length <= 4);
  const kisa = S.olcuRozetKarti(l), tum = S.olcuRozetKarti(l, { tum: true });
  assert.equal((kisa.match(/data-olcu-sec=/g) || []).length, 4);
  assert.equal((tum.match(/data-olcu-sec=/g) || []).length, l.length);
  assert.match(kisa, new RegExp(`Tümü \\(${l.length}\\)`));
  const enCok = [...l].sort((a, b) => Math.abs(b.fark) - Math.abs(a.fark))[0];
  assert.match(kisa, new RegExp(`data-olcu-sec="${enCok.id}"`));
  // Tek ölçüde kart yok
  await profil('yeni');
  assert.equal(S.olcuRozetKarti(S.olcuDegisimleri()), '');
});

test('Kayıt modu (hamile): Özet\'te "Doktorunla belirlediğin plan"; yolculuk, enerji dengesi, kas koruma ve bel ölçütleri yok; metin taraması temiz', async () => {
  await profil('hamile');
  // Bel ve göğüs ölçüsü ekle (bel ölçütü ve ölçü rozeti gizli kalmalı)
  store.guncelle((s) => { s.olcum = [{ t: gunEkle(anahtar(), -8), bel: 80, gogus: 92 }, { t: anahtar(), bel: 84, gogus: 94 }]; });
  const v = Object.fromEntries(S.SEKMELER.map((x) => [x.id, panel(ciz(x.id))]));
  assert.match(v.ozet, new RegExp(KAYIT.baslik));
  assert.doesNotMatch(v.ozet, /yol-serit|Hedefe yolculuk|Tahmini varış/);
  assert.doesNotMatch(v.ozet, /data-hafta-paylas/, 'paylaşım görselinde günlük hedef kcal olur; kayıt modunda yok');
  assert.match(v.ozet, /data-tur="bu-hafta"/);
  assert.doesNotMatch(v.beslenme, /data-tur="denge"/);
  assert.doesNotMatch(v.vucut, /Kas koruma/);
  assert.doesNotMatch(v.vucut, /data-tur="olcu-rozet"/);
  assert.doesNotMatch(v.vucut, /<b>Bel<\/b><span>/, 'kilo dışı ilerlemede bel satırı yok');
  for (const [id, h] of Object.entries(v)) assert.deepEqual(tara(metin(h)), [], `${id} sekmesi`);
});

test('Araçlar: metin standardı bütçesi (18 Aralık) eski sınırların altında, İlerleme sekmeleri ayrı rotayla ölçülür', () => {
  // Eski K8 sınırları; yeni sınırlar hiçbir ekranda bunları geçmez, İlerleme ve Ölçüm'de en az %25 aşağıda
  const ESKI = { bugun: 120, ogunler: 200, 'ilerleme-ozet': 220, 'ilerleme-kilo': 220, 'ilerleme-beslenme': 220, 'ilerleme-vucut': 220, vucut: 220, daha: 220 };
  for (const [k, v] of Object.entries(ESKI)) assert.ok(BUTCE[k] < v, `${k}: ${BUTCE[k]} < ${v}`);
  for (const k of ['ilerleme-ozet', 'ilerleme-kilo', 'ilerleme-beslenme', 'ilerleme-vucut', 'vucut']) assert.ok(BUTCE[k] <= ESKI[k] * 0.75, k);
  assert.deepEqual(BUTCE, { bugun: 118, ogunler: 182, 'ilerleme-ozet': 90, 'ilerleme-kilo': 94, 'ilerleme-beslenme': 146, 'ilerleme-vucut': 118, vucut: 88, daha: 178 });
  for (const x of ['ozet', 'kilo', 'beslenme', 'vucut']) {
    assert.equal(sekmeRotasi(`ilerleme-${x}`), `ilerleme?sekme=${x}`);
  }
  assert.equal(BUTCE.ilerleme, undefined, 'tek uzun İlerleme bütçesi kalktı');
  assert.equal(sekmeRotasi('bugun'), 'bugun');
});
