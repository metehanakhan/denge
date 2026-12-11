// Mebran bilgi bankası (1.18, 118/bilgi; js/mebraBilgi.js): kapsam, kaynak, güvenlik ve karşılaştırma.
// Uçtan uca konuşma (M.cevapla): her konu için en az iki doğal soru o konuya gider (toplam ≥ 400); mevcut kavram niyetleri
// yerinde kalır; her cevapta kaynak var; tıbbi konularda doktora yönlendirme var; yasaklı ifade yok; kayıt modunda
// (hamilelik / emzirme) kilo verme dili yok. Sayılar: besinler foods.js'ten, kılavuzlar KILAVUZ'dan (kaynaklı), kişisel
// değerler calc.js'ten. Profil yalnız tools/profiller.mjs'teki yapay "demo".
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const BL = await import('../js/mebraBilgi.js');
const { FOODS } = await import('../js/foods.js');
const C = await import('../js/calc.js');
const { ASISTAN_ADI } = await import('../js/asistanAd.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const { SORULAR } = await import('./mebra-bilgi-sorular.mjs');
const { readFileSync } = await import('node:fs');
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = () => store.get();
const sor = (q, b = {}) => M.cevapla(q, s(), b, SAAT);
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};
const KONULAR = BL.konular();
const tumMetinler = (id, st) => { const x = BL.konu(id); const h = BL.bilgiCevabi(id, st, { sec: null }); return Array.from({ length: h.kalipSayisi }, (_, i) => BL.bilgiCevabi(id, st, { i }).metin); };
// Yasaklı ifadeler (hiçbir bilgi cevabında): aç bırakan, çok düşük kalori ya da detoks öneren kalıplar
const YASAK = [/aç kal/i, /1\.?000 kcal'?(’)?in altı/i, /detoks yap/i, /detoks kür/i, /öğün atla(yın|malısın|abilirsin)/i, /günde \d{3} kcal (ye|yiyerek)/i, /sadece su iç/i, /kalori(yi)? çok düşür/i, /sağlıksız/i];

test('kapsam: en az 200 konu; her konuya en az iki soru (toplam ≥ 400) ve her soru o konuya gider', () => {
  assert.ok(KONULAR.length >= 200, `konu sayısı ${KONULAR.length}`);
  const ids = new Set(KONULAR.map((x) => x.id));
  assert.equal(ids.size, KONULAR.length, 'konu kimlikleri tekil');
  for (const x of KONULAR) assert.ok((SORULAR[x.id] || []).length >= 2, `${x.id}: en az iki soru`);
  for (const id of Object.keys(SORULAR)) assert.ok(ids.has(id), `derlemde bilinmeyen konu: ${id}`);
  const toplam = Object.values(SORULAR).reduce((t, l) => t + l.length, 0);
  assert.ok(toplam >= 400, `soru sayısı ${toplam}`);
  const hata = [];
  const ORTAK = new Set(['d-vitamini', 'b12', 'multivitamin', 'detoks', 'zayiflama-hapi', 'yesil-cay', 'bel-onemi', 'insulin-direnci', 'tiroid', 'ilac-kilo', 'tansiyon', 'kolesterol', 'formul-belboy']);
  for (const [id, l] of Object.entries(SORULAR)) for (const q of l) {
    const c = sor(q);
    // 1.18 birleşim kuralı: vitamin, bel, tiroid, takviye, detoks gibi ortak konularda sağlık modülü (kaynaklı kılavuz kartı,
    // hekim yönlendirmesi) sahibidir; bilgi bankası bu konularda beslenme ve formül sorularını alır
    if (c.niyet === 'saglikBilgi' && ORTAK.has(id)) continue;
    if (c.niyet !== 'bilgi' || c.baglam.bilgi !== id) hata.push(`${q} → ${c.niyet}${c.niyet === 'bilgi' ? `:${c.baglam.bilgi}` : ''} (beklenen ${id})`);
  }
  assert.deepEqual(hata, [], `${hata.length} soru yanlış konuya gitti`);
});

test('mevcut niyetler bozulmaz: kavramlar, güvenlik, kayıt, tarif, beden ve gündelik sorular kendi cevabını verir', () => {
  const ornek = [
    ['Kalori nedir?', 'kavramKalori'], ['Kalori açığı ne?', 'kaloriAcigi'], ['TDEE nedir?', 'tdee'], ['BMR nedir?', 'bmr'], ['Makro nedir?', 'makro'],
    ['Neden 1500\'ün altına inmiyoruz?', 'taban'], ['Kilom neden durdu?', 'durgunluk'], ['Tartı neden arttı?', 'suTutma'], ['Tuz neden önemli?', 'sodyum'],
    ['Protein nereden alırım?', 'protein'], ['Suyum ne durumda?', 'su'], ['Kaç kalorim kaldı?', 'kalanKalori'], ['Bugün ne yapayım?', 'bugunNe'],
    ['Mercimek çorbası kaç kalori?', 'kacKalori'], ['Akşama ne yesem?', 'tarifOner'], ['Tatlı krizi geldi', 'tatliCekti'], ['Moralim bozuk', 'moral'],
    ['Kendimi kusturuyorum', 'yemeSinyali'], ['İlaç kullanıyorum', 'saglik'], ['Hamileyim', 'hamile'], ['Şaka yap', 'saka'], ['Yedek nasıl alınır?', 'rehberYedek'],
    ['Alışveriş listesi', 'alisveris'], ['2 yumurta 1 simit yedim', 'yazKayit'], ['Bana bir şey öğret', 'ders'],
  ];
  for (const [q, n] of ornek) assert.equal(sor(q).niyet, n, q);
  assert.equal(sor('İntihar etmek istiyorum').niyet, 'kriz');
});

test('her konu: kaynaklı (tanınan kurum), çipli; düz metin cevapta rakam yok (sayılar foods.js, KILAVUZ ya da calc.js\'ten)', () => {
  for (const x of KONULAR) {
    assert.ok(x.kaynak && BL.KURUMLAR.some((k) => x.kaynak.includes(k)), `${x.id}: kaynak (${x.kaynak})`);
    assert.ok(Array.isArray(x.cip) && x.cip.length >= 1, `${x.id}: çip`);
    assert.ok(BL.ALANLAR[x.alan], `${x.id}: alan`);
    for (const m of [x.c, x.ky].flat()) if (typeof m === 'string') assert.ok(!/(?<![\p{L}\d-])\d/u.test(m.replace(/100 (g|ml)/g, '')), `${x.id}: düz metinde rakam: ${m.slice(0, 80)}`);
  }
  for (const [ad, k] of Object.entries(BL.KILAVUZ)) {
    assert.ok(Number.isFinite(k.deger), `${ad}: sayı`);
    assert.ok(k.kaynak && BL.KURUMLAR.some((z) => k.kaynak.includes(z)), `${ad}: kılavuz kaynağı`);
  }
  // Adı düz yazılmaz (asistanAd.js tek yer)
  assert.ok(!/Mebra/.test(readFileSync(new URL('../js/mebraBilgi.js', import.meta.url), 'utf8').replace(/Mebran'ın|Mebran bilgi/g, '')), 'mebraBilgi.js adı düz yazmamalı');
});

test('her cevap: kaynak kartı, 2–4 cümle, yasaklı ifade yok; tıbbi konularda doktora yönlendirme ve Sağlık eylemi', () => {
  const hata = [];
  for (const x of KONULAR) {
    const q = SORULAR[x.id][0];
    const c = sor(q);
    if (c.niyet !== 'bilgi') continue; // yönlendirme ilk testte
    if (c.w?.tip !== 'bilgiKonu' || !c.w.kaynak) hata.push(`${x.id}: kaynak kartı yok`);
    for (const m of tumMetinler(x.id, s())) {
      const cumle = (m.match(/[.!?](?=\s|$)/g) || []).length || 1;
      if (cumle < 2 || cumle > (x.alan === 'formul' ? 6 : 4)) hata.push(`${x.id}: ${cumle} cümle`);
      for (const re of YASAK) if (re.test(m)) hata.push(`${x.id}: yasaklı ifade ${re}`);
      if (new RegExp(ASISTAN_ADI).test(m)) hata.push(`${x.id}: ad düz yazılmış`);
    }
    if (x.tibbi) {
      if (!/doktor|hekim/i.test(c.metin)) hata.push(`${x.id}: doktora yönlendirme yok`);
      if (!c.eylemler.length) hata.push(`${x.id}: eylem yok`);
    }
  }
  assert.deepEqual(hata, []);
});

test('kayıt modu (hamilelik / emzirme): bilgi cevaplarında kilo verme dili yok, taramadan geçer', () => {
  kayitModundaIken(() => {
    const hata = [];
    for (const x of KONULAR) {
      for (const m of tumMetinler(x.id, s())) {
        const b = tara(m);
        if (b.length) hata.push(`${x.id}: ${b.map((z) => z.ad).join(', ')}`);
        if (/kilo ver(?!meye çalışılmaz)|zayıfla(?!ttığına| ?tmaz)|kalori açığı|yağ yak/i.test(m.replace(/Hamilelikte ve emzirirken kilo vermeye çalışılmaz/g, ''))) hata.push(`${x.id}: kilo dili: ${m.slice(0, 90)}`);
      }
      const c = sor(SORULAR[x.id][0]);
      if (c.niyet === 'bilgi' && c.w?.satirlar) for (const [a, d] of c.w.satirlar) if (tara(`${a} ${d}`).length) hata.push(`${x.id}: satır ${a}`);
    }
    assert.deepEqual(hata, []);
  });
});

test('formüller: "uygulama şöyle hesaplıyor → başka yöntemler" sırası; sayılar calc.js\'ten ve kişinin kendi değerleri', () => {
  const p = s().profil;
  const pl = C.plan(p);
  const sayiVar = (m, x) => m.replace(/ /g, ' ').includes(new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(Math.round(x)));
  const c = sor('BMR nasıl hesaplanıyor?');
  assert.equal(c.baglam.bilgi, 'formul-bmr');
  assert.ok(c.metin.indexOf('Uygulama bunu şöyle hesaplıyor') === 0 && c.metin.indexOf('Başka yöntemler') > 0);
  assert.ok(sayiVar(c.metin, C.bmr(p)), 'Mifflin');
  assert.ok(sayiVar(c.metin, C.bmrHarrisBenedict(p)), 'Harris-Benedict');
  const ys = p.kilo - C.yagDurumu(p).F;
  assert.ok(sayiVar(c.metin, C.bmrKatchMcArdle(ys)) && sayiVar(c.metin, C.bmrCunningham(ys)), 'yağsız kütle formülleri');
  assert.equal(c.w.satirlar.length, 4);
  // Bağımsız kontrol: Harris-Benedict (Roza-Shizgal 1984) erkek
  assert.equal(Math.round(C.bmrHarrisBenedict({ cinsiyet: 'e', kilo: 100, boy: 180, yas: 40 })), Math.round(88.362 + 1339.7 + 863.82 - 227.08));
  assert.equal(C.bmrKatchMcArdle(60), 370 + 21.6 * 60);
  const t = sor('TDEE nasıl hesaplanıyor?');
  assert.ok(sayiVar(t.metin, C.bmr(p) * p.aktivite), 'TDEE formülü');
  const a = sor('Kalori açığı nasıl hesaplanıyor?');
  assert.ok(sayiVar(a.metin, pl.hedef) && sayiVar(a.metin, pl.acik), 'hedef ve açık');
  assert.ok(/1\.000 kcal/.test(a.metin.replace(/ /g, ' ')) && /%30/.test(a.metin), 'güvenlik sınırları');
  for (const q of ['Formülü göster', 'Başka hesap yöntemi var mı?', 'Protein hedefi nasıl hesaplanıyor?', 'BKİ nasıl hesaplanıyor?']) {
    const x = sor(q);
    assert.equal(x.niyet, 'bilgi', q);
    assert.ok(/Uygulama (bunu şöyle hesaplıyor|dinlenme harcamanı)/.test(x.metin) && /Başka yöntemler/.test(x.metin), q);
  }
  kayitModundaIken(() => {
    const k = sor('Kalori açığı nasıl hesaplanıyor?');
    assert.ok(!/açık|hedef/i.test(k.metin.replace(/Hamilelikte ve emzirirken kilo vermeye çalışılmaz/, '')), k.metin);
  });
});

test('karşılaştırma: iki besin foods.js\'ten yan yana (100 g ve porsiyon); sade yorum, "sağlıksız" yok', () => {
  const bul = (id) => FOODS.find((f) => f.id === id);
  const ornek = [
    ['Muz mu elma mı?', 'muz', 'elma'], ['Bulgur mu pirinç mi daha sağlıklı?', 'bulgur-pilavi', 'pirinc-pilavi'], ['Ayran mı kola mı?', 'ayran', 'kola'],
    ['Tam buğday ekmeği mi beyaz ekmek mi?', 'tam-bugday-ekmek', 'beyaz-ekmek'], ['Simit ile poğaça arasındaki fark ne?', 'simit', 'pogaca-peynirli'],
    ['Yoğurt mu kefir mi?', 'yogurt-tam-yagli', 'kefir'], ['Ceviz mi badem mi daha iyi?', 'ceviz', 'badem'],
  ];
  for (const [q, a, b] of ornek) {
    const c = sor(q);
    assert.equal(c.niyet, 'karsilastir', q);
    assert.equal(c.w.tip, 'karsilastir', q);
    const [A, B] = [bul(a), bul(b)];
    assert.equal(c.w.a.yuz.k, Math.round(A.k), `${q} A kcal`);
    assert.equal(c.w.b.yuz.k, Math.round(B.k), `${q} B kcal`);
    assert.equal(c.w.a.por.k, Math.round((A.k * A.por[0][1]) / 100), `${q} A porsiyon`);
    assert.equal(c.w.b.yuz.s, Math.round(B.s), `${q} B sodyum`);
    assert.ok(c.w.kaynak, q);
    assert.ok(!/sağlıksız|zararlı/i.test(c.metin), q);
    assert.ok(/tok tut/i.test(c.metin), q);
  }
  assert.equal(sor('Ayran mı kola mı?').w.a.birim, '100 ml');
  // Karşılaştırma olmayanlar
  for (const q of ['S mi M mi?', 'Muz kaç kalori?', 'Kebapçıdayım, ne yesem?', 'Bunu mu demek istedin?']) assert.notEqual(sor(q).niyet, 'karsilastir', q);
  kayitModundaIken(() => { const c = sor('Muz mu elma mı?'); assert.equal(c.niyet, 'karsilastir'); assert.deepEqual(tara(c.metin), []); });
});

test('besin sayıları foods.js\'ten hesaplanır (elle yazılmaz)', () => {
  const b = FOODS.find((f) => f.id === 'zeytinyagi');
  const m = BL.bilgiCevabi('zeytinyagi', s()).metin;
  assert.ok(m.includes(`${Math.round((b.k * b.por[1][1]) / 100)}`), m);
  const kz = FOODS.find((f) => f.id === 'patates-kizartmasi');
  assert.ok(BL.bilgiCevabi('kizartma-firin', s()).metin.includes(String(Math.round((kz.k * kz.por[0][1]) / 100))));
});

test('bağlam: bilgiden sonra "başka" aynı alandan başka bir konu getirir; çipler cevapsız kalmaz', () => {
  const c1 = sor('Trans yağ nedir?');
  const c2 = sor('başka', c1.baglam);
  assert.equal(c2.niyet, 'bilgi');
  assert.notEqual(c2.baglam.bilgi, c1.baglam.bilgi);
  assert.equal(BL.konu(c2.baglam.bilgi).alan, BL.konu(c1.baglam.bilgi).alan);
  const hata = [];
  for (const x of KONULAR) for (const q of x.cip) { const c = sor(q); if (['belirsiz', 'bilinmeyen'].includes(c.niyet)) hata.push(`${x.id}: "${q}" → ${c.niyet}`); }
  assert.deepEqual(hata, []);
});
