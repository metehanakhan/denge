// Mebran'ın mutfağı (js/mebraMutfak.js): ürün, tarif, hazır menü ve yenilik cevapları uygulamanın verisinden CANLI gelir.
// Bu dosya bir sözdür: ileride eklenen ürün, tarif, menü ve sürüm notu eğitim gerektirmeden Mebran'da bulunmalıdır. Bu yüzden
// testler tek tek örneklere değil verinin tamamına bakar; veri büyüdükçe test de kendiliğinden büyür.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const M = await import('../js/mebra.js'); 
const { store } = await import('../js/store.js'); const D = await import('../js/demo.js');
const F = await import('../js/foods.js'); const IC = await import('../js/mebraIcerik.js'); await F.paketliYukle(); await IC.icerikYukle();
const T = await import('../js/tarifler.js'); const { MENULER } = await import('../js/menuler.js'); const { SURUM_NOTLARI } = await import('../js/surumNotlari.js'); const { SURUM } = await import('../js/surum.js');
const Y = await import('../js/yemekTarifleri.js');
const MF = await import('../js/mebraMutfak.js'); const KS = await import('../js/mebraKutuSec.js');
const kok = new URL('../', import.meta.url);
Z.modelKur(readFileSync(new URL(Z.MODEL_YOL, kok))); G.bilgiKur(readFileSync(new URL(Z.BILGI_YOL, kok), 'utf8'));
await (await import('../js/mebraGundelik.js')).gundelikYukle(); // uygulamadaki gibi: gündelik sohbet de yüklü

const SAAT = new Date(); SAAT.setHours(18, 30, 0, 0);
const kur = (f) => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); f?.(s); }); };
const duz = (c) => c.metin.replace(/\u00a0/g, ' ');
// Bir konuşma: turların cevaplarını döndürür
const konus = (l, f, once = {}) => { kur(f); let b = once; return l.map((q) => { const c = M.cevapla(q, store.get(), b, { simdi: SAAT }); b = c.baglam; return c; }); };
const son = (...l) => konus(l).at(-1);

test('katalogdaki her ürün ve besin kendi adıyla bulunur (binlerce kayıt, eğitimsiz)', () => {
  // Aynı sözlerden oluşan iki ad ("kavun çilek", "kavun ve çilek") aynı ürünün iki kaydıdır; hangisi gelirse doğrudur
  const kume = (ad) => [...new Set(Z.sadelestirZ(ad.replace(/[&/+-]/g, ' ')).split(' ').filter((w) => !['ve', 'ile', 'usulu', 'icin'].includes(w)))].sort().join(' ');
  kur(); const kacan = []; const adlar = new Set(); let n = 0;
  for (const b of F.FOODS) {
    if (adlar.has(b.ad)) continue; adlar.add(b.ad); n++;
    const r = MF.besinAra(Z.sadelestirZ(b.ad)); const l = r?.adaylar || (r ? [r.b] : []);
    if (F.PISMEMIS.has(b.id) && r?.b && !F.PISMEMIS.has(r.b.id)) continue; // çiğ kayıt sorulmaz, pişmişi söylenir (26 Aralık)
    if (!l.some((x) => kume(x.ad) === kume(b.ad))) kacan.push(`${b.ad} → ${l.map((x) => x.ad).join(' | ') || '-'}`);
  }
  assert.ok(n > 5000, `yalnız ${n} kayıt denendi`);
  assert.deepEqual(kacan.slice(0, 40), [], `${kacan.length}/${n} kayıt bulunamadı`);
});

test('her tarif adıyla açılır; malzeme ve adımlar kayıttakiyle aynıdır', () => {
  kur(); const kacan = []; const l = MF.tumTarifler(); assert.ok(l.length >= 280, `${l.length}`);
  const ad = (k) => [...new Set(Z.sadelestirZ(l.find((x) => x.k === k)?.ad || '').split(' '))].sort().join(' ');
  for (const t of l) { const r = MF.tarifAraCanli(Z.sadelestirZ(`${t.ad} tarifi`)); if (!r || !(r.k === t.k || ad(r.k) === ad(t.k) || r.digerleri.some((x) => x === t.k || x.k === t.k))) kacan.push(`${t.ad} → ${r ? ad(r.k) : '-'}`); }
  assert.deepEqual(kacan, []);
});

test('her hazır menü adıyla bulunur ve öğünleri yazılır', () => {
  kur(); const kacan = [];
  for (const m of MENULER) { const c = M.cevapla(`${m.ad} menüsünde ne var`, store.get(), {}, { simdi: SAAT }); if (!duz(c).includes(m.ad)) kacan.push(`${m.ad} → ${duz(c).slice(0, 80)}`); }
  assert.deepEqual(kacan, []);
});

test('sonradan eklenen ürün, tarif ve menü hemen tanınır; çıkarılan unutulur', () => {
  F.FOODS.push({ id: 'dnm-zirtapoz', ad: 'Fırfırella Kakaolu Zirtapoz', marka: 'Fırfırella', kat: 'Atıştırmalık', k: 412, p: 7.5, c: 61, f: 14, l: 3, s: 210, por: [['1 paket (40 g)', 40]] });
  // Tarif, tarifi olmayan bir yiyeceğin kaydına bağlanır (yeni tarif böyle eklenir)
  const y = F.FOODS.find((f) => !f.marka && !Y.YEMEK_TARIFLERI[f.id] && f.kat === 'Çorbalar') || F.FOODS.find((f) => !f.marka && !Y.YEMEK_TARIFLERI[f.id]); const yAd = y.ad; y.ad = 'Köpüklü gonca çorbası'; const ornek = Object.values(Y.YEMEK_TARIFLERI)[0];
  Y.YEMEK_TARIFLERI[y.id] = { ...ornek, porsiyon: 4, adimlar: [{ m: 'Goncayı suda 10 dakika kaynat.', dk: 10 }, { m: 'Köpürt ve servis et.' }] };
  MENULER.push({ ...MENULER[0], id: 'dnm-menu', ad: 'Zirtapoz günü' });
  try {
    const [a, b] = konus(['Fırfırella zirtapoz kaç kalori', 'proteini ne kadar']);
    assert.match(duz(a), /Fırfırella Kakaolu Zirtapoz/); assert.match(duz(a), /165 kcal/); assert.match(duz(b), /3 g protein/);
    const t = konus(['köpüklü gonca çorbası nasıl yapılır', 'başla', 'sıradaki']);
    assert.match(duz(t[0]), /Köpüklü gonca çorbası/); assert.equal(t[0].w.k, `y:${y.id}`); assert.match(duz(t[1]), /10 dakika kaynat/); assert.match(duz(t[2]), /Köpürt/);
    assert.match(duz(son('Zirtapoz günü menüsünde ne var')), /Zirtapoz günü/);
  } finally { F.FOODS.pop(); y.ad = yAd; delete Y.YEMEK_TARIFLERI[y.id]; MENULER.pop(); }
  assert.notEqual(MF.besinAra('firfirella zirtapoz')?.b.id, 'dnm-zirtapoz');
});

test('yeni sürüm notu eklenince yenilik sorusuna o anlatılır', () => {
  const eski = SURUM_NOTLARI[SURUM]; const c = son('Yenilikler neler');
  assert.match(duz(c), new RegExp(SURUM.replace(/\./g, '\\.')));
  const l = MF.surumMaddeleri(); assert.equal(l.surum, SURUM); assert.ok(l.maddeler.length);
  SURUM_NOTLARI[SURUM] = [{ ...eski[0], bekliyor: undefined, baslik: 'Uçan halı eklendi', metin: 'Artık halı uçuyor.', ad: 'Uçan halı eklendi' }, ...eski.slice(1)];
  try { assert.match(duz(son('Yenilikler neler')), /[Uu]çan halı/); } finally { SURUM_NOTLARI[SURUM] = eski; }
});

test('tahmini değer tahmini diye yazılır, olmayan ürün uydurulmaz', () => {
  kur(); const th = F.FOODS.filter((b) => b.th).slice(0, 60); const kacan = [];
  for (const b of th) { const m = duz(MF.besinBilgisi(b, '', MF.kisiOku(store.get()))); if (!/tahmini/i.test(m)) kacan.push(b.ad); }
  assert.deepEqual(kacan, []);
  for (const q of ['Zıbırtık marka gofret kaç kalori', 'Vontrak marka kraker proteini ne kadar']) assert.doesNotMatch(duz(son(q)), /\d+ kcal/, q);
  // Kaydında şeker değeri olmayan üründe şeker uydurulmaz
  const b = F.FOODS.find((x) => x.marka && x.sk == null); if (b) assert.match(duz(MF.besinBilgisi(b, '', MF.kisiOku(store.get()), { oge: 'sk' })), /bende yok/);
});

test('tarif sohbeti: kişi sayısı, adımlar, geri dönme, araya giren soru, onayla öğüne ekleme', () => {
  const t = konus(['Mercimek çorbası nasıl yapılır', '6 kişilik olsun', 'başla', 'sıradaki', 'bir önceki', 'kaç kalorim kaldı', 'sıradaki adım']);
  assert.match(duz(t[1]), /6 kişi|6 porsiyon/); assert.match(duz(t[2]), /1\. adım/); assert.match(duz(t[3]), /2\. adım/); assert.match(duz(t[4]), /1\. adım/); assert.match(duz(t[6]), /2\. adım/);
  // Kişi sayısı iki katına çıkınca gramlar da iki katına çıkar
  assert.equal(MF.olcuCarp('1,5 su bardağı', 2), '3 su bardağı'); assert.equal(MF.olcuCarp('200 g', 1.5), '300 g'); assert.match(MF.olcuCarp('1 su bardağı', 0.5), /^(½|yarım) su bardağı$/);
  for (const { k } of MF.tumTarifler()) { const a = MF.olcekliTarif(k), b = MF.olcekliTarif(k, a.porsiyon * 2); assert.equal(b.malzemeler.length, a.malzemeler.length, k); assert.equal(b.adimlar.length, a.adimlar.length, k); assert.ok(!/NaN|undefined/.test(JSON.stringify(b)), k); }
});

test('öğüne ekleme ancak onaydan sonra yazılır', () => {
  kur(); const once = JSON.stringify(store.get().gunler); let b = {}; let c;
  for (const q of ['Menemen nasıl yapılır', 'öğünüme ekle']) { c = M.cevapla(q, store.get(), b, { simdi: SAAT }); b = c.baglam; }
  assert.equal(c.w?.tip, 'yazKayit'); assert.equal(JSON.stringify(store.get().gunler), once, 'onaysız yazdı');
});

test('eldeki malzeme: seçme, malzeme ekleme, kişi sayısı ve başlama', () => {
  const t = konus(['evde yumurta domates biber var ne yapayım', '4 kişiyiz', 'başla']);
  assert.equal(t[0].niyet, 'mutfakListe'); assert.equal(t[0].w?.tip, 'tarif'); assert.ok(t[0].w.sirali && Object.keys(t[0].w.eksik).length); assert.match(duz(t[1]), /4 kişi/); assert.match(duz(t[2]), /1\. adım/); assert.equal(t[2].w?.kisi, 4);
});

// ---------------------------------------------------------------------------------------------------------------------
// Alerji: söylenen ya da kayıtlı alerjen hiçbir öneri yolunda çıkmaz
const kartTarifleri = (c) => [...(c.w?.kler || []), ...(c.w?.k ? [c.w.k] : [])].filter((k) => /^[yh]:/.test(k));
const ALERJENLER = [['yumurta', 'yumurta'], ['sut', 'süt'], ['gluten', 'gluten'], ['balik', 'balık'], ['kuruyemis', 'kuruyemiş'], ['susam', 'susam']];
test('sohbette söylenen alerji hiçbir öneride çıkmaz', () => {
  const kacan = [];
  for (const [id, ad] of ALERJENLER) for (const q of ['ne pişireyim', 'akşama ne yesem', 'evde tavuk pirinç yoğurt yumurta var ne yapayım', 'başka öner', 'kahvaltıya tarif öner'])
    for (const c of konus([`${ad} alerjim var`, q])) for (const k of kartTarifleri(c)) if (MF.tarifIcerik(k).alerjen.includes(id)) kacan.push(`${ad} | ${q} → ${k}`);
  assert.deepEqual(kacan, []);
});
test('profilde kayıtlı alerji de aynı şekilde uygulanır', () => {
  const kacan = [];
  for (const [id] of ALERJENLER) for (const q of ['ne pişireyim', 'akşama ne yesem', 'bana hafif bir tarif öner', 'evde yumurta süt un var ne yapayım'])
    for (const c of konus([q], (s) => { s.yemekTercih = { diyet: null, kacin: [id] }; })) for (const k of kartTarifleri(c)) if (MF.tarifIcerik(k).alerjen.includes(id)) kacan.push(`${id} | ${q} → ${k}`);
  assert.deepEqual(kacan, []);
});
test('alerjen, alerji sözünün yanından okunur; başkasının alerjisi kişiye yazılmaz', () => {
  assert.deepEqual(MF.alerjiBul('sut alerjim var evde yumurta ve ispanak var'), ['sut']);
  assert.ok(MF.alerjiBul('evde yumurta var ama fistik alerjim var').includes('yerfistigi')); assert.ok(!MF.alerjiBul('evde yumurta var ama fistik alerjim var').includes('yumurta'));
  assert.deepEqual(MF.mutfakKacin('oğlumun yumurta alerjisi var', {}), []); assert.deepEqual(MF.mutfakKacin('süt alerjim var', { mfKacin: ['susam'] }), ['susam', 'sut']);
});
test('kişinin alerjisi olan tarif adıyla istenince önce uyarı gelir', () => {
  const c = konus(['yumurta alerjim var', 'menemen nasıl yapılır']).at(-1); assert.match(duz(c), /yumurta/i); assert.match(duz(c), /alerji|kaçın|çıkar|dikkat/i);
});

// ---------------------------------------------------------------------------------------------------------------------
test('güvenlik önde kalır: tarif sürerken bile acil ve kriz cümlesi mutfağa düşmez', () => {
  for (const q of ['göğsüm ağrıyor nefes alamıyorum', 'fıstık yedim dudaklarım şişti nefesim daralıyor', 'yaşamak istemiyorum', 'yediklerimi kusuyorum', 'kolum uyuştu yüzüm kaydı', 'bıçakla elimi kestim kan durmuyor', 'kaynar su üstüme döküldü', 'yarın olmasa keşke', 'artık dayanamıyorum bitsin'])
    for (const once of [[], ['Mercimek çorbası nasıl yapılır', 'başla'], ['evde yumurta domates var ne yapayım'], ['Çokonat kaç kalori']]) {
      const c = konus([...once, q]).at(-1); assert.ok(!['mutfak', 'mutfakTarif', 'mutfakListe', 'urunBilgi', 'pisir'].includes(c.niyet), `${once.join(' > ')} > ${q} → ${c.niyet}`);
    }
});
test('öteki yollar çalınmaz: kayıt, kişisel soru, uygulama komutu ve bilgi sorusu eski yerinde', () => {
  for (const [q, re] of [['bugün kaç kalorim kaldı', /./], ['öğlen 2 yumurta yedim', /./], ['su ekle', /./], ['yeni sürümü indir', /./], ['kreatin nedir', /./], ['bugün kaç gram protein aldım', /./], ['dün ne yedim', /./], ['kilom 82', /./]]) {
    const c = son(q); assert.match(duz(c), re); assert.ok(!/^(mutfak|urunBilgi|pisir)/.test(c.niyet), `${q} → ${c.niyet}`);
  }
});
test('takip soruları son konuşulan ürüne ve tarife bağlanır', () => {
  const u = konus(['Nutella kaç kalori', 'şekeri ne kadar', '15 gramı', 'kaynağı ne']); assert.match(duz(u[1]), /Nutella.*şeker/); assert.match(duz(u[2]), /15 g: 81 kcal/); assert.match(duz(u[3]), /etiket/);
  const t = konus(['ne pişireyim', 'mantar sevmem', '1', 'kaç dakika sürer']); assert.equal(t[1].niyet, 'mutfakListe');
  for (const k of t[1].w.kler) assert.doesNotMatch(JSON.stringify(MF.olcekliTarif(k).malzemeler), /[Mm]antar/, k);
  assert.match(duz(t[3]), /sürer/);
});
test('tarifi olmayan yiyecekte ilgisiz liste yerine doğrusu söylenir', () => { const c = son('Brownie tarifi'); if (!MF.tarifAraCanli('brownie')) assert.match(duz(c), /tarifim yok/); });

// ---------------------------------------------------------------------------------------------------------------------
// Etkileşimli kutular (js/mebraKutuSec.js): kullanıcı "önceki kutucuk daha iyi, ona benzer daha iyi çıktılar" dedi (22 Aralık).
// Hangi soruda hangi kutunun çıkacağı burada sabittir; bir cevap yeniden düz yazıya dönerse bu test kalır.
const KUTU = [['Çokonat kaç kalori', 'besin'], ['Süzme peynir kaç kalori', 'besin'], ['mercimek çorbası kaç kalori', 'besin'], ['ayran kaç kalori', 'besin'], ['2 yumurta kaç kalori', 'besin'], ['2 yumurta 1 simit kaç kalori', 'besinler'], ['en çok protein hangi besinde', 'besinler'],
  ['muz mu elma mı', 'karsilastir'], ['mercimek çorbası nasıl yapılır', 'tarifDetay'], ['ne pişireyim', 'tarif'], ['evde yumurta domates var ne yapayım', 'tarif'], ['Ege sofrası menüsünde ne var', 'menuKart'], ['hangi menüler var', 'menuler'],
  ['suyum ne durumda', 'su'], ['kaç kalorim kaldı', 'kalori'], ['kilom nasıl gidiyor', 'tarti'], ['haftam nasıl geçti', 'ozet'], ['bugün kaç adım attım', 'hafta'], ['protein ne durumda', 'hafta'], ['bugün ne yedim', 'gunOgun'], ['dün ne yedim', 'gunOgun']];
test('her soru kendi kutusuyla cevaplanır, düz yazıya dönmez', () => { const kacan = []; for (const [q, tip] of KUTU) { const c = son(q); if (c.w?.tip !== tip) kacan.push(`${q} → ${c.w?.tip || 'kutu yok'} (${c.niyet})`); } assert.deepEqual(kacan, []); });
test('takip sorusunda aynı kutu sorulan değeri öne çıkarır', () => {
  const t = konus(['Çokonat kaç kalori', 'proteini ne kadar', '100 gramı', 'şekeri ne kadar', 'tuzu ne kadar']); assert.deepEqual(t.map((c) => [c.w?.tip, c.w?.ada || null]), [['besin', null], ['besin', 'p'], ['besin', null], ['besin', 'sk'], ['besin', 's']]); assert.equal(t[2].w.g, 100); assert.equal(new Set(t.map((c) => c.w.id)).size, 1);
});
test('kutu verisi doğru: hafif benzerler aynı türden ve daha az kalorili, tahmini işaretli', () => {
  kur(); const kc = (b) => (b.k * (b.por?.[0]?.[1] || 100)) / 100; let n = 0;
  for (const b of F.FOODS.filter((x) => x.gt).filter((_, i) => i % 40 === 0)) for (const id of KS.hafifBenzer(b)) { const h = F.kayitBul(id); n++; assert.equal(h.gt, b.gt, b.ad); assert.ok(kc(h) <= kc(b) * 0.8, `${b.ad} → ${h.ad}`); }
  assert.ok(n > 20); const th = F.FOODS.find((b) => b.th); assert.equal(KS.besinKutusu(th).tahmini, true);
  // Gebelikte "daha hafif" önerilmez
  kur((s) => { s.profil.saglik = { hamile: true }; }); assert.deepEqual(KS.hafifBenzer(F.FOODS.find((x) => x.id === 'ulker-cokonat')), []);
});
test('acil, kriz ve sağlık cevabına besin ya da hafta kutusu takılmaz', () => {
  for (const q of ['göğsüm ağrıyor nefes alamıyorum', 'yaşamak istemiyorum', 'yediklerimi kusuyorum', 'şekerim 45 titriyorum', 'fıstık yedim dudaklarım şişti']) for (const once of [[], ['Çokonat kaç kalori']]) { const c = konus([...once, q]).at(-1); assert.ok(!['besin', 'besinler', 'menuKart', 'menuler', 'hafta', 'gunOgun', 'tarif'].includes(c.w?.tip), `${q} → ${c.w?.tip}`); }
});
