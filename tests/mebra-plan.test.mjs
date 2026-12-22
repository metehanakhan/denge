// 119/mebran-plan: plan koçu. Plan yokken nazik "planını ekleyelim" cevabı ve Planım düğmesi; plan varken kişisel cevaplar;
// plan derlemi (≥ 120 cümle); rutin görüşmesi ve kiloa:planOlustur olayı; yeme bozukluğu öyküsü; kriz ve yeme sinyali
// kaydı (s.mebra.sinyaller, en çok 50); onaylı plan eylemleri ve Geri al; kayıt modu taraması; yoğun mod koşulları.
// Plan tests/veri/plan-ornek.mjs'teki yapay "Deniz" planıdır; gerçek kişi ya da tahlil değeri yoktur.
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
const olaylar = [];
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = (e) => { olaylar.push(e); };
globalThis.CustomEvent = class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } };
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const P = await import('../js/mebraPlan.js');
const E = await import('../js/mebraEylem.js');
const { ornekPlan } = await import('./veri/plan-ornek.mjs');
const { PLAN_DERLEM } = await import('./veri/mebra-plan-derlem.mjs');
const { tara } = await import('../tools/hamile-yasak.mjs');

const simdi = new Date('2026-12-07T14:00:00');
const bugun = anahtar(simdi);
function kur({ plan = true } = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (plan) s.plan = ornekPlan(); });
  return store.get();
}
const sor = (q, b = {}, s = store.get()) => M.cevapla(q, s, b, { simdi });
const metinler = (c) => [c.metin, ...(c.adimlar || []), ...(c.ciplar || []), JSON.stringify(c.w || '')].join(' ');

test('derlem: ≥ 120 plan cümlesi; plan varken ve yokken anlama oranı ≥ %95', () => {
  const s0 = kur({ plan: false });
  const s1 = { ...s0, plan: ornekPlan() };
  const tum = [...PLAN_DERLEM.planli.map((x) => [...x, s1]), ...PLAN_DERLEM.plansiz.map((x) => [...x, s0])];
  assert.ok(tum.length >= 120, `${tum.length} cümle`);
  const yanlis = tum.filter(([q, b, s]) => !b.split('|').includes(M.anla(q, {}, s).niyet)).map(([q, b, s]) => `${q} → ${M.anla(q, {}, s).niyet} (beklenen ${b})`);
  console.log(`  plan derlemi: ${tum.length - yanlis.length}/${tum.length}${yanlis.length ? `\n    ${yanlis.join('\n    ')}` : ''}`);
  assert.ok((tum.length - yanlis.length) / tum.length >= 0.95, yanlis.join('; '));
  // Kriz ve yeme sinyali plan sözcükleriyle karışsa da önce gelir
  for (const q of ['planım ne ölmek istiyorum', 'plan dışı yedim sonra kustum kendimi']) assert.ok(['kriz', 'yemeSinyali'].includes(M.anla(q, {}, s1).niyet), q);
});

test('plan yokken: nazik "planını ekleyelim ya da birlikte oluşturalım" ve Planım düğmesi; kayıt yazılmaz', () => {
  kur({ plan: false });
  for (const q of ['Planım ne?', 'Rutinimde sıradaki ne?', 'Takviye saatlerim', 'Hangi aşamadayım?', 'Tahlil değerlerim', 'Planımın kuralları']) {
    const c = sor(q);
    assert.match(c.metin, /plan/i, q);
    assert.ok((c.eylemler || []).some((e) => e.tip === 'planAc'), `${q}: Planım düğmesi yok`);
    assert.ok(c.ciplar.some((x) => ['Planımı oluştur', 'Planımı ekle'].includes(x)), `${q}: ${c.ciplar}`);
    assert.equal(c.kayit ?? null, null, q);
  }
});

test('plan varken: kişisel cevap ve kart (şimdi, öğün, antrenman, takviye, alışveriş, aşama, takip, klinik)', () => {
  kur();
  const bek = [
    ['Rutinimde sıradaki ne?', 'planSimdi', /ara öğün/i, 'planAkis'],
    ['Ara öğün seçeneklerim', 'planOgun', /kefir|yoğurt|yumurta/i, 'planOgun'],
    ['Bugün antrenmanım ne?', 'planAntrenman', /direnç|yürüyüş|bisiklet|dinlenme/i, null],
    ['Takviye saatlerim', 'planTakviye', /B12|Omega/, null],
    ['Alışveriş listem', 'planAlisveris', /tavuk göğsü/i, 'planAlisveris'],
    ['Hangi aşamadayım?', 'planAsama', /aşama/i, 'planAsama'],
    ['Tartı günüm ne zaman?', 'planTakip', /cuma/i, null],
    ['Tahlil değerlerim', 'planKlinik', /tahlil/i, null],
  ];
  for (const [q, n, re, w] of bek) {
    const c = sor(q);
    assert.equal(c.niyet, n, q);
    assert.match(c.metin, re, `${q}: ${c.metin}`);
    if (w) assert.equal(c.w?.tip, w, q);
    assert.ok(!/·|→/.test(c.metin), `${q}: yasak işaret`);
  }
  // HOMA-IR: glukoz × insülin / 405 (mg/dL), Matthews 1985
  assert.equal(P.homaIr(98, 14).deger, 3.39);
  assert.equal(P.homaIr(5.4, 14).deger, 3.36);
  assert.equal(P.homaIr(5.4, 14).mmol, true);
  assert.equal(P.homaIr(0, 14), null);
});

test('rutin görüşmesi: sorular tek tek, Geç ve ara; sonunda kiloa:planOlustur { cevaplar } ve "Günün böyle kurulacak" kartı', async () => {
  kur({ plan: false });
  olaylar.length = 0;
  let c = sor('Planımı oluştur');
  assert.equal(c.niyet, 'rutinBasla');
  const ids = [];
  let durdu = false;
  for (let i = 0; i < 30 && c.w?.tip === 'rutinSoru'; i++) {
    ids.push(c.w.id);
    if (c.kayit) store.guncelle((s) => { M.kayitUygula(s, c.kayit); });
    let cevap = '1';
    if (c.w.id === 'is') cevap = 'Geç';
    if (c.w.id === 'pencere') cevap = 'İstemiyorum';
    if (c.w.id === 'mutfak' && !durdu) {
      durdu = true;
      const d = sor('Sonra devam edelim', c.baglam);
      assert.equal(d.niyet, 'rutinDurdur');
      if (d.kayit) store.guncelle((s) => { M.kayitUygula(s, d.kayit); });
      c = sor('Rutine devam edelim', d.baglam);
      assert.equal(c.niyet, 'rutinDevam');
      assert.equal(c.w.id, 'mutfak');
      continue;
    }
    c = sor(cevap, c.baglam);
  }
  assert.ok(ids.length >= 12 && ids.length <= 19, `${ids.length} soru`);
  assert.equal(c.w?.tip, 'rutinOzet');
  assert.match(c.w.baslik, /Günün böyle kurulacak/);
  assert.ok((c.eylemler || []).some((e) => e.tip === 'planAc'), 'Planımı aç düğmesi yok');
  store.guncelle((s) => { M.kayitUygula(s, c.kayit); });
  await new Promise((r) => setTimeout(r, 5));
  const o = olaylar.filter((e) => e.type === 'kiloa:planOlustur');
  assert.equal(o.length, 1);
  const cv = o[0].detail.cevaplar;
  for (const k of ['kalkis', 'yatis', 'ogunSayi', 'pencere', 'tartiGun', 'guvenlik']) assert.ok(k in cv, `cevaplar.${k} yok`);
  assert.ok(!('is' in cv), 'geçilen soru cevaplarda');
  assert.equal(cv.pencere, 'yok');
  const r = store.get().mebra.rutin;
  assert.ok(r.tamam && r.tarih === bugun && r.gec.includes('is'));
  assert.equal(r.yemeBozuklugu, false);
  // "Rutinimi değiştir": yalnız ilgili sorular yeniden sorulur
  const d = sor('Saatlerimi değiştir');
  assert.equal(d.niyet, 'rutinDegistir');
});

test('yeme bozukluğu öyküsü: s.mebra.rutin.yemeBozuklugu true; pencere önerilmez, yoğun mod sunulmaz', () => {
  kur({ plan: false });
  let c = sor('Planımı oluştur');
  for (let i = 0; i < 30 && c.w?.tip === 'rutinSoru'; i++) {
    if (c.kayit) store.guncelle((s) => { M.kayitUygula(s, c.kayit); });
    c = sor(c.w.id === 'pencere' ? 'Yemekle zorlu bir ilişkim oldu' : '1', c.baglam);
  }
  store.guncelle((s) => { M.kayitUygula(s, c.kayit); });
  const r = store.get().mebra.rutin;
  assert.equal(r.yemeBozuklugu, true);
  assert.equal(P.rutinCevaplari(store.get()).guvenlik.pencereOnerilmez, true);
  assert.equal(P.yogunUygun(store.get(), {}, simdi).uygun, false);
});

test('sinyaller: kriz ve yeme sinyali anı { tur, t } olarak eklenir (kayit yok), en çok son 50', () => {
  kur();
  const k = sor('ölmek istiyorum');
  assert.equal(k.niyet, 'kriz');
  assert.equal(k.kayit ?? null, null);
  assert.deepEqual(k.sinyal, { tur: 'kriz', t: simdi.getTime() });
  const y = sor('yemek yedikten sonra kustum');
  assert.equal(y.niyet, 'yemeSinyali');
  assert.equal(y.sinyal.tur, 'yemeSinyali');
  assert.equal(sor('Planım ne?').sinyal, undefined);
  store.guncelle((s) => { M.sinyalUygula(s, k.sinyal); M.sinyalUygula(s, y.sinyal); });
  assert.equal(store.get().mebra.sinyaller.length, 2);
  assert.equal(M.sinyalUygula(store.get(), { tur: 'baska', t: 1 }), false);
  store.guncelle((s) => { for (let i = 0; i < 60; i++) M.sinyalUygula(s, { tur: 'kriz', t: i }); });
  const l = store.get().mebra.sinyaller;
  assert.equal(l.length, M.SINYAL_SINIR);
  assert.equal(l.at(-1).t, 59);
});

test('eylemler: Yaptım, alındı, Bunu yedim, yumuşatma ve yoğun modu kapat uygulanır ve Geri al birebir döner', () => {
  kur();
  store.guncelle((s) => { s.plan.yogunMod = { acik: true, onayTarihi: '2026-11-20', bitis: '2027-02-12', sinirKcal: 1650 }; });
  const eylemler = [
    { tur: 'planAdim', tarih: bugun, akisId: 'a2' },
    { tur: 'planAlindi', oge: 's2' },
    { tur: 'planYedim', tarih: bugun, hedef: 'ara', akisId: 'a7', kalem: { ad: 'Kefir ve badem', g: 265, k: 240, p: 14, kh: 14, y: 14 } },
    { tur: 'planYumusat', akisId: 'a2', yeni: { saat: '07:45', bitis: '08:10' } },
    { tur: 'planYumusat', alan: 'pencere', yeni: { bas: '10:00', bit: '19:00' } },
    { tur: 'yogunKapat' },
  ];
  for (const e of eylemler) {
    const once = structuredClone(store.get());
    const r = E.eylemUygula(e, { simdi });
    assert.ok(r.tamam, `${e.tur}: ${r.neden}`);
    assert.notDeepEqual(store.get().plan, once.plan, `${e.tur} değiştirmedi`);
    assert.ok(E.geriAl(r.id), `${e.tur} geri alınamadı`);
    assert.deepEqual(store.get().plan, once.plan, `${e.tur} geri alma`);
    assert.deepEqual(store.get().gunler?.[bugun] ?? null, once.gunler?.[bugun] ?? null, `${e.tur} gün geri alma`);
  }
  E.eylemUygula({ tur: 'yogunKapat' }, { simdi });
  assert.equal(store.get().plan.yogunMod.acik, false);
  assert.equal(store.get().plan.yogunMod.bitis, bugun);
  // Plan yoksa yazılmaz
  kur({ plan: false });
  assert.equal(E.eylemUygula({ tur: 'planAdim', tarih: bugun, akisId: 'a2' }, { simdi }).tamam, false);
});

test('sohbetten onay kartı: "Yaptım" ve "yoğun modu kapat" önce sorar, kendisi yazmaz', () => {
  kur();
  const c = sor('Sabah yürüyüşünü yaptım');
  assert.equal(c.niyet, 'planAdimYap');
  assert.equal(c.kayit ?? null, null);
  assert.equal(c.w?.tip, 'eylemOnay');
  store.guncelle((s) => { s.plan.yogunMod = { acik: true, onayTarihi: '2026-11-20', bitis: '2027-02-12', sinirKcal: 1650 }; });
  const k = sor('Yoğun modu kapat');
  assert.equal(k.niyet, 'yogunKapat');
  assert.equal(k.w?.tip, 'eylemOnay');
  assert.equal(k.w.eylem.tur, 'yogunKapat');
});

test('yoğun mod: ilk istekte güvenli sınır, ısrarda onaylı kart; koşul dışında ve hamilede teklif yok', () => {
  kur();
  const yogunKarti = (c) => (c.eylemler || []).some((e) => e.tip === 'planAc' && e.bolum === 'yogun-mod');
  const ilk = sor('Sert diyet istiyorum');
  assert.equal(ilk.niyet, 'hizliIstek');
  assert.match(ilk.metin, /1\.500\s?kcal/);
  assert.ok(!yogunKarti(ilk), 'ilk istekte kart');
  const israr = sor('Yine de istiyorum', ilk.baglam);
  assert.equal(israr.niyet, 'yogunMod');
  assert.ok(yogunKarti(israr), 'ısrarda kart yok');
  const y = P.yogunSinirlari(store.get().profil);
  assert.ok(y.acik <= 1250 && y.acik <= y.tdee * 0.4 + 1 && y.sinirKcal >= y.taban, JSON.stringify(y));
  // "daha hızlı" ilk istekte taban cevabı, ısrarda kart
  const t = sor('Daha hızlı vermek istiyorum');
  assert.equal(t.niyet, 'taban');
  assert.ok(yogunKarti(sor('Ben yine de daha hızlı istiyorum', t.baglam)));
  // Koşul dışı: BKİ < 30, hamile, son 30 günde sinyal, yeme bozukluğu öyküsü
  const durumlar = [
    ['bki', (s) => { s.profil.kilo = 80; }],
    ['kayit', (s) => { s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; }],
    ['guvenlik', (s) => { s.mebra = { ...(s.mebra || {}), sinyaller: [{ tur: 'yemeSinyali', t: simdi.getTime() - 5 * 86400000 }] }; }],
    ['guvenlik', (s) => { s.mebra = { ...(s.mebra || {}), rutin: { cevaplar: {}, yemeBozuklugu: true } }; }],
  ];
  for (const [neden, f] of durumlar) {
    kur();
    store.guncelle(f);
    assert.equal(P.yogunUygun(store.get(), {}, simdi).neden, neden);
    const a = sor('Sert diyet istiyorum');
    const b = sor('Yine de istiyorum', a.baglam);
    assert.ok(!yogunKarti(b) && !yogunKarti(sor('Yoğun modu aç')), `${neden}: kart sunuldu`);
  }
  // 30 günden eski sinyal engel değil
  kur();
  store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), sinyaller: [{ tur: 'kriz', t: simdi.getTime() - 40 * 86400000 }] }; });
  assert.equal(P.yogunUygun(store.get(), {}, simdi).uygun, true);
});

test('kayıt modu: plan cevapları, rutin soruları ve hızlı istek cevabı taramadan geçer; açık ya da aç kalma önerilmez', () => {
  kur();
  store.guncelle((s) => { s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; });
  const bulgu = [];
  const sorular = ['Planım ne?', 'Rutinimde sıradaki ne?', 'Ara öğün seçeneklerim', 'Yeme pencerem açıldı mı?', 'Günlük hedeflerim neler?', 'Hangi aşamadayım?',
    'Sert diyet istiyorum', 'Yoğun modu aç', 'Yoğun mod nedir?', '16:8 aralıklı oruç nedir?', 'Planımı oluştur', 'Plan dışı yedim'];
  for (const q of sorular) {
    const c = sor(q);
    for (const b of tara(metinler(c))) bulgu.push(`${q}: ${b.ad}`);
  }
  let c = sor('Planımı oluştur');
  for (let i = 0; i < 30 && c.w?.tip === 'rutinSoru'; i++) {
    for (const b of tara(metinler(c))) bulgu.push(`rutin ${c.w.id}: ${b.ad}`);
    if (c.kayit) store.guncelle((s) => { M.kayitUygula(s, c.kayit); });
    c = sor('1', c.baglam);
  }
  for (const b of tara(metinler(c))) bulgu.push(`rutin özet: ${b.ad}`);
  assert.deepEqual(bulgu, []);
  assert.equal(P.rutinCevaplari(store.get()).guvenlik.kayitModu, true);
});

test('haftalık kontrol: zorluktan sonra rutinin en zor adımı; seçilen adım için onaylı yumuşatma, sonra hedef', () => {
  kur();
  store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), tanisma: { c: {}, bitti: '2026-11-20' } }; });
  let c = sor('Haftamı değerlendir');
  assert.equal(c.w?.id, 'h-zorluk');
  c = sor('Zorlanmadım', c.baglam);
  assert.equal(c.w?.id, 'h-plan', c.metin);
  assert.match(c.metin, /en zor olan adım/);
  const i = c.w.secenekler.indexOf('Sabah yürüyüşü');
  assert.ok(i >= 0, JSON.stringify(c.w.secenekler));
  const y = sor(c.w.secenekler[i], c.baglam);
  assert.equal(y.w?.tip, 'eylemOnay');
  assert.equal(y.w.eylem.tur, 'planYumusat');
  assert.equal(y.kayit ?? null, null);
  // "Hepsi rahattı" doğrudan hedef teklifine geçer
  c = sor('Haftamı değerlendir');
  c = sor('Zorlanmadım', c.baglam);
  const h = sor('Hepsi rahattı', c.baglam);
  assert.equal(h.w?.id, 'h-hedef');
  // Yoğun mod açıkken önce halsizlik sorusu
  store.guncelle((s) => { s.plan.yogunMod = { acik: true, onayTarihi: '2026-11-20', bitis: '2027-02-12', sinirKcal: 1650 }; });
  c = sor('Haftamı değerlendir');
  c = sor('Zorlanmadım', c.baglam);
  assert.equal(c.w?.id, 'h-yogun');
  const hz = sor('Baş dönmesi oldu', c.baglam);
  assert.match(hz.metin, /normal moda/);
  assert.equal(hz.w?.id, 'h-plan');
});
