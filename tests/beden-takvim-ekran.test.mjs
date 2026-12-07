// Z6-F5 beden takvimi ekranı (ANA_PLAN §2.5) ve çapraz inceleme düzeltmeleri: tek kaynaklı "kalan cm" (kart = köprü =
// kutlama, göbek kuralı ve 0,5 cm pay dahil), ilk geçiş her zaman önerilen bedenin bir altı (arada, rahat kalıp, geri
// bildirim), tarih biçimi (yıl, en erken yarın), tavsiye eşikleri ve hafta yazısı, gizleme (veri yok, kilo artıyor, sabit
// kilo, hedefte, pantolon beli yok), alt sayfa bütçesi, zaman şeridi. Profiller yapaydır (tools/profiller.mjs BEDEN_YAPAY).
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
// Alt sayfa (sayfaAc) için en küçük DOM: açılan sayfanın HTML'i `acilan`a düşer
let acilan = '';
const oge = () => ({ addEventListener() {}, style: {}, classList: { add() {}, remove() {}, contains: () => false } });
globalThis.document = {
  querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} },
  createElement: () => ({ ...oge(), isConnected: true, remove() {}, querySelector: () => oge(), set innerHTML(v) { acilan = v; }, get innerHTML() { return acilan; } }),
};
globalThis.history = { pushState() {}, back() {} };
globalThis.requestAnimationFrame = () => {};

const { store, anahtar, gunEkle } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');
const T = await import('../js/bedenTakvimEkran.js');
const { araliklar, tabloSutunu } = await import('../js/beden.js');
const { zamanSeridi, yaziGenisligi } = await import('../js/charts.js');
const { bedenTakvimi, gunlukTrend } = await import('../js/bedenTakvim.js');
const { BEDEN_YAPAY, BEDEN_YAPAY_KISI, BEDEN_DUZ: DUZ, BEDEN_DENEME } = await import('../tools/profiller.mjs');
const DENEME = BEDEN_DENEME.tablo, GOGUS = BEDEN_DENEME.gogus;

const coz = (h) => h.replace(/<svg[^]*?<\/svg>/g, ' ').replace(/<\/?(b|i|small)(?=[\s>])[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const KELIME = /[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu;
const kelimeSay = (h) => (h.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').match(KELIME) || []).length;
const svgMetni = (h) => [...h.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join(' ');
const sayiAl = (m) => +m.match(/(\d+(?:,\d)?) cm/)[1].replace(',', '.');

// Yapay profil: son ölçüme (olcu) doğru inen 4 ölçüm (45 günde). tarti: 'iniyor' (124 → 118,1 kg), 'yok', 'artiyor', 'sabit'
const OLCU_GUN = [[-45, 4.5], [-30, 3], [-15, 1.5], [0, 0]];
const KAT = { karin: 1.1, gogus: 0.8, pantolonBel: 0.9 };
const SABIT = ['icBacak', 'boyun', 'kol'];
function kur({ olcu = BEDEN_YAPAY, olcumler = OLCU_GUN, tarti = 'iniyor', sil = [], profil = {}, beden = null } = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, ...BEDEN_YAPAY_KISI, ...profil });
    const b = anahtar();
    const kg = { iniyor: (i) => 124 - i * 0.12, artiyor: (i) => (i < 28 ? 124 - i * 0.12 : 120.6 + (i - 28) * 0.15), sabit: () => 118 }[tarti];
    s.tarti = kg ? Array.from({ length: 50 }, (_, i) => ({ t: gunEkle(b, -49 + i), kg: kg(i) })) : [];
    s.olcum = olcumler.map(([g, d]) => {
      const o = { t: gunEkle(b, g) };
      for (const [k, v] of Object.entries(olcu)) if (!sil.includes(k)) o[k] = SABIT.includes(k) ? v : +(v + d * (KAT[k] ?? 0.7)).toFixed(1);
      return o;
    });
    if (beden) s.beden = beden;
  });
  return store.get();
}
// Takvim türlerindeki bütün erkek tabloları: [tablo, öneri, takvim]
function hepsi(s) {
  const { olcu } = E.olculer(s);
  return E.tumTablolar(s).filter((t) => T.TAKVIM_TURLERI.includes(t.tur) && t.cins === 'e').map((t) => { const r = E.oner(t, s); return [t, r, T.turTakvimi(s, t, r, olcu)]; });
}

test('tarih: "~14 Şubat", aralık "2 Şubat – 9 Mart"; 300 günden uzakta yıl; geçmiş ve bugün asla', () => {
  const b = '2026-12-04';
  assert.deepEqual(T.tarihYazisi({ tarih: '2027-02-14', erkenTarih: '2027-02-02', gecTarih: '2027-03-09' }, b), { orta: '~14 Şubat', aralik: '2 Şubat – 9 Mart' });
  assert.deepEqual(T.tarihYazisi({ tarih: '2027-01-05', erkenTarih: '2027-01-01', gecTarih: null }, b), { orta: '~5 Ocak', aralik: 'en erken 1 Ocak' });
  // 11–12 ay sonrası: yıl yazılır (300 gün sınırı), aralığın yakın ucu yılsız
  assert.equal(T.tarihUzun(gunEkle(b, 300), b), '30 Eylül');
  assert.equal(T.tarihUzun(gunEkle(b, 301), b), '1 Ekim 2027');
  assert.deepEqual(T.tarihYazisi({ tarih: gunEkle(b, 335), erkenTarih: gunEkle(b, 290), gecTarih: gunEkle(b, 364) }, b), { orta: '~4 Kasım 2027', aralik: '20 Eylül – 3 Aralık 2027' });
  // Bugün ve geçmiş yazılmaz; en erken yarın
  assert.equal(T.tarihUzun(b, b), null);
  assert.equal(T.tarihUzun('2026-12-01', b), null);
  assert.equal(T.tarihUzun('2026-12-05', b), '5 Aralık');
  // Kart satırı: kalan cm + tarih, ≤ 60 karakter, dokununca alt sayfa
  const tk = { durum: 'tamam', tur: 'ust', marka: 'H&M', simdiki: 'XL', hedef: { beden: 'L', bolge: 'karin', kalan: 10.5 }, gecisler: [{ beden: 'L', gun: 300, tarih: gunEkle(anahtar(), 330) }] };
  const h = T.kartSatiri(tk);
  assert.match(h, /data-takvim-ac="ust"/);
  assert.match(h, /data-marka="H&amp;M"/);
  assert.match(T.kartSatiriMetni(tk), /^L'e karın 10,5 cm, ~\d+ \S+ \d{4}$/);
  assert.ok(T.kartSatiriMetni(tk).length <= 60);
  assert.doesNotMatch(h, /·/);
  assert.equal(T.kisaAd('4XL (60)'), '4XL');
});

test('tavsiye eşikleri (≤ 28 / ≤ 42 gün, sınırın bir gün öncesi ve sonrası) ve hafta yazısı başlıkla çelişmez', () => {
  assert.deepEqual(T.TAVSIYE_GUN, { bekle: 28, esnek: 42 });
  for (const [gun, sev] of [[1, 'bekle'], [27, 'bekle'], [28, 'bekle'], [29, 'esnek'], [41, 'esnek'], [42, 'esnek'], [43, null], [200, null], [null, null], [NaN, null]]) {
    assert.equal(T.tavsiyeSeviyesi(gun), sev, `${gun} gün`);
  }
  const hafta = (g) => coz(T.haftaYazisi(g));
  for (const g of [1, 3, 6]) assert.equal(hafta(g), 'bu hafta', `${g} gün`);
  assert.equal(hafta(7), '~1 hafta sonra');
  assert.equal(hafta(24), '~3 hafta sonra');
  assert.equal(hafta(27), '~4 hafta sonra');
  assert.equal(hafta(28), '~4 hafta sonra');
  assert.equal(hafta(29), '~5 hafta sonra', '29 gün "~4 hafta" demez (başlık "esnek")');
  assert.equal(hafta(31), '~5 hafta sonra');
  assert.equal(hafta(42), '~6 hafta sonra');
  const tk = (tur, gun, beden = 'L') => ({ durum: 'tamam', tur, gecisler: [{ beden, gun }] });
  const k1 = T.tavsiyeKarti([tk('ust', 60), tk('jean', 28, 'W40'), { durum: 'gizli' }, null]);
  assert.match(k1, /kk-bilgi/);
  assert.match(k1, /data-takvim-tavsiye="bekle"/);
  assert.match(coz(k1), /Pahalı bir şey alacaksan biraz bekle Tahmine göre jean bedenin ~4 hafta sonra W40 olur\./);
  assert.match(coz(T.tavsiyeKarti([tk('ust', 4)])), /üst bedenin bu hafta L olur/);
  assert.match(T.tavsiyeKarti([tk('ust', 29)]), /Esnek kumaş ya da kolay iade/);
  assert.match(T.tavsiyeKarti([tk('pantolon', 42)]), /data-takvim-tavsiye="esnek"/);
  assert.equal(T.tavsiyeKarti([tk('ust', 43)]), '');
  assert.equal(T.tavsiyeKarti([]), '');
});

test('tek kaynak: kart cm = köprü cm = sonrakiHedef (önerinin değeri − (alt bedenin üst sınırı − 0,5)); göbek kuralında karın', () => {
  let n = 0, gobekli = 0;
  // Ölçüler store'dan okunur: her profil kurulduğu anda denetlenir
  for (const kurucu of [() => kur(), () => kur({ olcu: DUZ })]) {
    const s = kurucu();
    const { olcu } = E.olculer(s);
    for (const [t, r, tk] of hepsi(s)) {
      if (!tk || tk.durum !== 'tamam') continue;
      const h = tk.hedef;
      // Bağımsız hesap: belirleyici ölçü (göbek kuralında karın − 6) ve alt bedenin üst sınırı − 0,5 cm
      const sut = tabloSutunu(t, h.m);
      const ust = araliklar(t, sut)[r.i - 1][1];
      const etkin = h.bolge === 'karin' ? olcu.karin - 6 : olcu[h.m];
      assert.equal(h.kalan, Math.round((etkin + (r.sapma || 0) - (ust - 0.5)) * 10) / 10, `${t.id}: kalan`);
      // Kart satırı ve köprü aynı sayı ve aynı ölçü
      const kart = T.kartSatiriMetni(tk), kopru = T.kopruMetni(tk);
      assert.equal(sayiAl(kart), h.kalan, `${t.id}: kart ${kart}`);
      assert.equal(sayiAl(kopru), h.kalan, `${t.id}: köprü ${kopru}`);
      assert.ok(kart.startsWith(`${T.kalanMetni(h)}, ~`), `${t.id}: ${kart}`);
      assert.ok(kart.length <= 60, `${t.id}: ${kart.length} karakter`);
      if (h.bolge === 'karin') { gobekli++; assert.match(kopru, / karında /); assert.match(kart, / karın /); }
      // Kartta eski ikinci satır (birAltBeden "L'e göğüs 3 cm") yok: tek "kalan" satırı
      const kartHtml = E.kartHtml(t, s, r, tk);
      assert.equal((kartHtml.match(/beden-takvim-satir/g) || []).length, 1, `${t.id}: tek satır`);
      assert.doesNotMatch(kartHtml, /class="beden-yol"/);
      n++;
    }
  }
  assert.ok(n >= 5, `${n} tabloda denetlendi`);
  assert.ok(gobekli >= 3, `göbek kuralı ${gobekli} tabloda`);
  // LC Waikiki üst, yapay profil: kart "XL'e karın 3,5 cm, ~…", köprü "XXL'den XL'e karında 3,5 cm kaldı" (7 Aralık: H&M resmî
  // erkek tablosunda yapay profil XL/XXL sınırında, takvimi yok; örnek LC Waikiki'ye geçti)
  const lcw = hepsi(kur()).find(([t]) => t.id === 'lcw-e-ust')[2];
  assert.match(T.kartSatiriMetni(lcw), /^XL'e karın 3,5 cm, ~/);
  assert.equal(T.kopruMetni(lcw), "XXL'den XL'e karında 3,5 cm kaldı");
});

// Kendi tablosu (yapay, tools/profiller.mjs BEDEN_DENEME): yalnız göğüs sütunu; L/XL sınırı 108 cm
const deneme = (s) => { const t = E.tumTablolar(s).find((x) => x.id === 'ozel-deneme'); const r = E.oner(t, s); return [t, r, T.turTakvimi(s, t, r, E.olculer(s).olcu)]; };
// Motor şimdiki beden verilmeden (eski davranış: c0'ı içeren beden) ilk geçişi neyi gösterirdi
const motorEski = (s, t) => bedenTakvimi(s, 'gogus', t).gecisler?.[0]?.beden ?? null;

test('ilk geçiş önerinin bir altı (gerçek senaryolar): arada büyük seçilince, arada küçük seçilince, rahat kalıp, geri bildirim', () => {
  // 1) Arada, kumaş "bilmiyorum" → büyük komşu XL. Göğüs 107,8 cm L hedefinin (107,5) 0,3 cm üstünde.
  //    Eski davranış L'yi "şimdiki" sayıp ilk geçişi M yazardı; şimdi ilk geçiş L, kalan 0,3 cm.
  let s = kur({ olcu: { ...DUZ, gogus: GOGUS.aradaBuyuk }, beden: { ozel: [DENEME] } });
  let [t, r, tk] = deneme(s);
  assert.equal(r.durum, 'arada');
  assert.equal(r.beden, 'XL');
  assert.equal(motorEski(s, t), 'M', 'senaryo gerçek: eski hesap bir beden atlardı');
  assert.equal(tk.durum, 'tamam');
  assert.equal(tk.hedef.kalan, 0.3);
  assert.equal(tk.gecisler[0].beden, 'L');
  assert.match(T.kartSatiri(tk), /data-takvim-ac="ust"/, 'arada da olsa tarih satırı');
  assert.match(T.kartSatiriMetni(tk), /^L'e göğüs 0,3 cm, ~\d+ \S+$/);
  // 2) Arada, kumaş "esnek" → küçük komşu L. Eski hesap XL'yi "şimdiki" sayıp ilk geçişi L yazardı (önerilen beden!).
  s = kur({ olcu: { ...DUZ, gogus: GOGUS.aradaKucuk }, beden: { ozel: [DENEME], kumasTur: { ust: 'esnek' } } });
  [t, r, tk] = deneme(s);
  assert.equal(r.beden, 'L');
  assert.equal(motorEski(s, t), 'L', 'senaryo gerçek: eski hesap önerilen bedeni hedef gösterirdi');
  assert.equal(tk.durum, 'tamam');
  assert.equal(tk.hedef.beden, 'M');
  assert.equal(tk.hedef.kalan, 7.1);
  assert.equal(tk.gecisler[0].beden, 'M');
  // 3) Normal kalıp, göğüs 112,6 cm: XL, ilk geçiş L
  const olcu = { ...DUZ, gogus: GOGUS.normal };
  const [, r0, tk0] = deneme(kur({ olcu, beden: { ozel: [DENEME] } }));
  assert.equal(r0.beden, 'XL');
  assert.equal(tk0.gecisler[0].beden, 'L');
  // 4) Rahat kalıp: XXL önerilir; ölçü XL hedefinin (113,5 cm) altında → tarih yerine "Sınırdasın; XL de olabilir"
  const [, r1, tk1] = deneme(kur({ olcu, beden: { ozel: [DENEME], kalipTur: { ust: 'rahat' } } }));
  assert.equal(r1.beden, 'XXL');
  assert.equal(tk1.durum, 'sinirda');
  assert.equal(T.kartSatiriMetni(tk1), 'Sınırdasın; XL de olabilir');
  assert.match(coz(T.takvimSayfaHtml([{ tur: 'ust', marka: 'Deneme', tk: tk1 }])), /Sınırdasın; XL de olabilir/);
  // 5) Geri bildirim "dar" (+2 cm): XXL; kalan 114,6 − 113,5 = 1,1 cm, ilk geçiş XL (atlamaz), takvim sapmayı bilir
  const [, r2, tk2] = deneme(kur({ olcu, beden: { ozel: [DENEME], geribildirim: [{ marka: 'Deneme', tur: 'ust', beden: 'XL', his: 'dar', t: anahtar() }] } }));
  assert.equal(r2.sapma, 2);
  assert.equal(r2.beden, 'XXL');
  assert.equal(tk2.hedef.kalan, 1.1);
  assert.equal(tk2.durum, 'tamam');
  assert.equal(tk2.gecisler[0].beden, 'XL');
  assert.ok(tk2.gecisler[0].gun < tk0.gecisler[0].gun, 'XL geçişi L geçişinden önce');
  // 6) Gerçek tablo: Adidas üst 2XL (arada, yapay profil) → XL hedefinin altında, sınırda; "arada" açıklaması yazdığından satır yok
  const ad = hepsi(kur()).find(([x]) => x.id === 'adidas-e-ust');
  assert.equal(ad[1].beden, '2XL');
  assert.equal(ad[2].durum, 'sinirda');
  assert.equal(ad[2].hedef.beden, 'XL');
  assert.equal(T.sinirdaMetni(ad[2]), 'Sınırdasın; XL de olabilir');
  assert.equal(T.kartSatiri(ad[2]), '');
});

test('kart = takvim: motorun geçiş eşiği kartın hedefiyle aynı (0,5 cm pay ikisinde de); eksi cm hiçbir kartta yok', () => {
  let n = 0;
  for (const kurucu of [() => kur(), () => kur({ olcu: DUZ }), () => kur({ beden: { kalipTur: { ust: 'rahat', pantolon: 'rahat', jean: 'rahat' } } }),
    () => kur({ beden: { kumasTur: { ust: 'esnek', pantolon: 'esnek', jean: 'esnek' } } }), () => kur({ sil: ['pantolonBel'], beden: { kalipTur: { pantolon: 'rahat', jean: 'rahat' } } })]) {
    const s = kurucu();
    for (const [t, , tk] of hepsi(s)) {
      if (!tk) continue;
      const m = T.kartSatiriMetni(tk);
      assert.doesNotMatch(m, /-\d|−\d/, `${t.id}: ${m}`);
      assert.ok(m.length <= 60, `${t.id}: ${m}`);
      if (tk.durum !== 'tamam') continue;
      assert.equal(tk.gecisler[0].hedefCm, Math.round((tk.hedef.hedef - tk.hedef.kayma) * 100) / 100, `${t.id}: eşik`);
      n++;
    }
  }
  assert.ok(n >= 10, `${n} takvimde eşik denetlendi`);
});

test('uzak (bir yıl), 11–12 ay sonrası (yıllı tarih) ve hata: projeksiyon elle verilerek', () => {
  const s = kur();
  const { olcu } = E.olculer(s);
  const t = E.tumTablolar(s).find((x) => x.id === 'lcw-e-ust');
  const r = E.oner(t, s);
  const kg0 = gunlukTrend(s.tarti, 0, anahtar())[0];
  const dogru = (hiz) => Array.from({ length: 365 }, (_, d) => [d + 1, kg0 - hiz * (d + 1)]);
  const baglam = (hiz, ek = {}) => ({ var: true, hiz: -hiz * 7, sabit: false, hedefeVarir: false, projeksiyon: { iyi: dogru(hiz * 1.1), orta: dogru(hiz), kotu: dogru(hiz * 0.9) }, ...ek });
  const normal = T.turTakvimi(s, t, r, olcu);
  // ~330. günde geçiş: L'e kalan kg = kalan cm ÷ etkin oran
  const tk = T.turTakvimi(s, t, r, olcu, { baglam: baglam(normal.hedef.kalan / normal.oran / 330) });
  assert.equal(tk.durum, 'tamam');
  assert.ok(Math.abs(tk.gecisler[0].gun - 330) <= 2, `${tk.gecisler[0].gun}. gün`);
  const kart = T.kartSatiriMetni(tk);
  assert.match(kart, /^XL'e karın 3,5 cm, ~\d+ \S+ 20\d\d$/, kart);
  assert.ok(kart.length <= 60, kart);
  assert.match(svgMetni(T.seritHtml(tk, 370)), / 20\d\d/, 'şeritte de yıl');
  // Bir yılda geçiş yok, hedefe de varılmıyor → "bir yıl içinde bu bedendesin"
  const uzak = T.turTakvimi(s, t, r, olcu, { baglam: baglam(0.005) });
  assert.equal(uzak.neden, 'yil');
  assert.equal(T.kartSatiriMetni(uzak), "XL'e karın 3,5 cm; bir yıl içinde bu bedendesin");
  assert.match(coz(T.takvimSayfaHtml([{ tur: 'ust', marka: 'LC Waikiki', tk: uzak }])), /Bir yıl içinde bu bedende kalıyorsun/);
  // Aynı projeksiyon hedefe varıyorsa → "hedef kilonda da bu bedendesin"
  assert.equal(T.turTakvimi(s, t, r, olcu, { baglam: baglam(0.005, { hedefeVarir: true }) }).neden, 'hedefte');
  // Hata: kartta yalnız beden yolu (cm), takvim yazısı yok; alt sayfada o tür hiç yazılmaz
  const hata = T.turTakvimi(s, t, r, olcu, { baglam: { var: false, hata: true } });
  assert.equal(hata.neden, 'hata');
  assert.equal(T.kartSatiriMetni(hata), "XL'e karın 3,5 cm");
  const sayfa = T.takvimSayfaHtml([{ tur: 'ust', marka: 'H&M', tk: hata }, { tur: 'jean', marka: 'H&M', tk: normal }]);
  assert.doesNotMatch(sayfa, /data-takvim-tur="ust"/);
  assert.doesNotMatch(coz(sayfa), /Ölçtükçe/);
});

test('sabit kilo eşiği: son 21 günde |hız| < 0,1 kg/hafta gizli, üstü değil; 7 günden kısa tartıda karar yok', () => {
  const hizla = (kgHafta, gun = 50) => {
    kur();
    store.guncelle((d) => { d.tarti = Array.from({ length: gun }, (_, i) => ({ t: gunEkle(anahtar(), -gun + 1 + i), kg: 118 - (i * kgHafta) / 7 })); });
    return T.takvimBaglami(store.get());
  };
  for (const [h, sabit] of [[0, true], [0.05, true], [0.08, true], [0.15, false], [0.5, false]]) {
    const b = hizla(h);
    assert.equal(b.sabit, sabit, `${h} kg/hafta: hız ${b.hiz}`);
  }
  assert.equal(hizla(0, 5).sabit, false, '5 günlük tartı: sabit denmez');
  assert.equal(hizla(0, 5).hiz, null);
});

test('gizleme: veri yok ve kilo artıyor "ölçtükçe takvim belirir"; sabit kilo (50 gün); hedefte; satırlar ≤ 60', () => {
  const satir = (s, id = 'lcw-e-ust') => hepsi(s).find(([t]) => t.id === id)[2];
  for (const [ad, s, neden, ek] of [
    ['tartı yok', kur({ tarti: 'yok' }), 'veri', 'ölçtükçe takvim belirir'],
    ['kilo artıyor', kur({ tarti: 'artiyor' }), 'kilo artiyor', 'ölçtükçe takvim belirir'],
    ['sabit 50 gün', kur({ tarti: 'sabit' }), 'sabit', 'kilo verdikçe takvim belirir'],
    ['hedef kiloya yakın', kur({ profil: { hedefKilo: 117 } }), 'hedefte', 'hedef kilonda da bu bedendesin'],
  ]) {
    const tk = satir(s);
    assert.equal(tk.durum, 'gizli', ad);
    assert.equal(tk.neden, neden, ad);
    assert.equal(T.kartSatiriMetni(tk), `XL'e karın 3,5 cm; ${ek}`, ad);
    assert.ok(T.kartSatiriMetni(tk).length <= 60, ad);
    const hm = E.tumTablolar(s).find((x) => x.id === 'lcw-e-ust');
    assert.doesNotMatch(E.kartHtml(hm, s), /data-takvim-ac/, ad);
    // Hedefe yakın profilde jean (1,5 cm) yine takvim alır; öbür durumlarda hiçbir şerit yok
    if (neden !== 'hedefte') assert.doesNotMatch(T.takvimSayfaHtml(E.takvimBloklari(s)), /g-zaman|data-takvim-tavsiye|g-lejant/, ad);
  }
  assert.match(coz(T.takvimSayfaHtml(E.takvimBloklari(kur({ tarti: 'sabit' })))), /Kilo sabit; takvim kilo verdikçe belirir/);
  // Takvim türün bütün markalarını tarar; 7 Aralık'tan beri 22 markada 117 kg'da bile sınıra 0,5 cm kalan biri
  // çıkıyor (U.S. Polo üst, Mavi pantolon), bu yüzden hedef 0,1 kg uzakta
  assert.match(coz(T.takvimSayfaHtml(E.takvimBloklari(kur({ profil: { hedefKilo: 117.9 } })))), /Hedef kilonda da bu bedende kalıyorsun/);
  // Hata ve "bir yıl" metinleri; en uzun cm başıyla da ≤ 60
  const h = { beden: '3XL (58)', bolge: 'pantolonBel', kalan: 10.5 };
  for (const neden of ['veri', 'kilo artiyor', 'sabit', 'hedefte', 'yil', 'hata', 'pantolonBel']) {
    const m = T.kartSatiriMetni({ durum: 'gizli', neden, hedef: h, tur: 'pantolon', marka: 'X' });
    assert.ok(m.length <= 60, `${neden}: ${m}`);
    assert.ok(m.startsWith("3XL'e pantolon beli 10,5 cm"), m);
  }
  assert.equal(T.kartSatiriMetni({ durum: 'gizli', neden: 'hata', hedef: h }), "3XL'e pantolon beli 10,5 cm");
  // Hiç beden ölçüsü yok: kartlar ölçü ister, satır yok
  const yeni = kur({ olcumler: [[0, 0]], sil: Object.keys(BEDEN_YAPAY).filter((k) => !['bel', 'boyun'].includes(k)) });
  for (const tur of ['ust', 'pantolon', 'jean']) assert.doesNotMatch(E.asistanHtml(yeni, tur), /beden-takvim-satir/, tur);
});

test('gizleme (denetim 7): pantolon beli yoksa pantolon ve jean takvim göstermez, doğal bel yedek olmaz', () => {
  const s = kur({ sil: ['pantolonBel'] });
  assert.ok(s.olcum.at(-1).bel != null && s.olcum.at(-1).kalca != null, 'doğal bel ve kalça var');
  for (const tur of ['pantolon', 'jean']) assert.doesNotMatch(E.asistanHtml(s, tur), /data-takvim-ac/, `${tur}: takvim yok`);
  // Nike pantolonu kalçayla önerir: kalan cm satırı var, tarih yok
  const nike = hepsi(s).find(([t]) => t.id === 'nike-e-pantolon')[2];
  assert.equal(nike.neden, 'pantolonBel');
  assert.match(T.kartSatiriMetni(nike), /^\S+ kalça \d+(,\d)? cm$/);
  const bl = E.takvimBloklari(s);
  assert.equal(bl[0].tk.durum, 'tamam', 'üstte takvim var');
  for (const b of bl.slice(1)) assert.ok(!b.tk || b.tk.neden === 'pantolonBel', b.tur);
  assert.match(coz(T.takvimSayfaHtml(bl)), /Pantolon belini ölçünce takvim belirir/);
});

test('takvim çıkan durum: üç türde şerit, kişisel oran, tavsiye, köprü, alt sayfa ≤ 150 kelime; tek ölçümde genel oran', () => {
  const s = kur();
  const bl = E.takvimBloklari(s);
  assert.deepEqual(bl.map((b) => b.tur), ['ust', 'pantolon', 'jean']);
  for (const b of bl) {
    assert.equal(b.tk.durum, 'tamam', b.tur);
    assert.equal(b.tk.kisisel, true);
    assert.equal(b.tk.olcumSayisi, 4);
    assert.match(T.oranMetni(b.tk), /^Kişisel oran \d+,\d cm\/kg \(4 ölçüm\)$/);
    for (let i = 1; i < b.tk.gecisler.length; i++) assert.ok(b.tk.gecisler[i].gun > b.tk.gecisler[i - 1].gun);
    assert.ok(b.tk.gecisler.every((x) => x.gun >= 1), 'en erken yarın');
  }
  const sayfa = T.takvimSayfaHtml(bl);
  assert.equal((sayfa.match(/class="g-svg g-zaman"/g) || []).length, 3);
  assert.equal((sayfa.match(/data-oran/g) || []).length, 3);
  assert.match(coz(sayfa), /XXL'den XL'e karında 3,5 cm kaldı/);
  assert.match(coz(sayfa), /Olası aralık/);
  const kelime = kelimeSay(sayfa.replace(/<svg[^]*?<\/svg>/g, ' ')) + kelimeSay(svgMetni(sayfa));
  assert.ok(kelime <= 150, `alt sayfa ${kelime} kelime`);
  assert.doesNotMatch(coz(sayfa), /·/);
  for (const b of E.takvimBloklari(kur({ olcumler: [[0, 0]] }))) if (b.tk?.durum === 'tamam') assert.match(T.oranMetni(b.tk), /^Genel oran \d+,\d cm\/kg$/);
});

test('kutlama köprüsü (gecisKontrol): "Bir beden küçüldün!" tek ikincil satır ≤ 60, kart satırıyla aynı cm', () => {
  const s = kur();
  const t = E.tumTablolar(s).find((x) => x.id === 'lcw-e-ust');
  const r = E.oner(t, s);
  store.guncelle((d) => { d.beden = { ...(d.beden || {}), gecis: { 'lcw-e-ust': r.i + 1 }, gecisSurum: E.GECIS_SURUM }; });
  acilan = '';
  const inenler = E.gecisKontrol();
  assert.equal(inenler[0].marka, 'LC Waikiki');
  assert.equal(inenler[0].sonra, 'XXL');
  assert.match(acilan, /Bir beden küçüldün!/);
  const ikincil = [...acilan.matchAll(/<p class="ikincil"[^>]*>([^]*?)<\/p>/g)].map((m) => coz(m[1]));
  assert.equal(ikincil.length, 1, 'tek ikincil satır');
  assert.equal(ikincil[0], "Sonraki beden: XL'e karında 3,5 cm kaldı");
  assert.ok(ikincil[0].length <= 60);
  const kart = T.kartSatiriMetni(hepsi(store.get()).find(([x]) => x.id === 'lcw-e-ust')[2]);
  assert.equal(sayiAl(kart), sayiAl(ikincil[0]), 'kart ve kutlama aynı cm');
  // En küçük bedene inilince (bir alt beden yok) köprü yerine kısa kutlama metni (≤ 60), yine gecisKontrol üzerinden
  assert.ok(E.KUTLAMA_METNI.length <= 60);
  kur({ olcu: { ...DUZ, gogus: GOGUS.enKucuk }, beden: { ozel: [DENEME], favoriler: ['Deneme'], gecis: { 'ozel-deneme': 1 }, gecisSurum: E.GECIS_SURUM } });
  acilan = '';
  const inen2 = E.gecisKontrol();
  assert.equal(inen2[0].sonra, 'M');
  const ikincil2 = [...acilan.matchAll(/<p class="ikincil"[^>]*>([^]*?)<\/p>/g)].map((m) => coz(m[1]));
  assert.deepEqual(ikincil2, [E.KUTLAMA_METNI]);
  assert.doesNotMatch(acilan, /data-takvim-kopru/);
});

test('takvimsiz türler (gömlek, dış giyim, takım): yalnız kalan cm, "takvim belirir" yazmaz', () => {
  const s = kur();
  const { olcu } = E.olculer(s);
  let n = 0;
  for (const t of E.tumTablolar(s).filter((x) => !T.TAKVIM_TURLERI.includes(x.tur) && x.cins === 'e')) {
    const h = E.kartHtml(t, s);
    assert.doesNotMatch(h, /takvim belirir|data-takvim-ac/, t.id);
    const r = E.oner(t, s);
    const hd = T.sonrakiHedef(t, r, olcu);
    if (hd && hd.kalan > 0) { assert.match(coz(h), new RegExp(T.kalanMetni(hd).replace(/[()]/g, '\\$&')), t.id); n++; }
  }
  assert.ok(n >= 3, `${n} takvimsiz kartta cm satırı`);
  for (const id of ['koton-e-gomlek', 'tr-e-takim']) {
    const t = E.tumTablolar(s).find((x) => x.id === id);
    if (t) assert.doesNotMatch(coz(E.kartHtml(t, s)), /ölçtükçe/i, id);
  }
  assert.deepEqual(T.GIZLI.takvimsiz, ['', '']);
});

test('ölçü seçimi: her birincil ölçünün geçiş tarihi ayrı, en geç olan izlenir (decathlon-e-pantolon); tarihsizde en büyük kalan', () => {
  const s = kur();
  const { olcu } = E.olculer(s);
  const baglam = T.takvimBaglami(s);
  // Bağımsız: her ölçü için motor tarihi
  const tarihler = (t, r) => T.sonrakiHedefler(t, r, olcu).filter((h) => h.kalan > 0)
    .map((h) => ({ h, gun: bedenTakvimi(s, h.bolge, T.motorTablosu(t, h), { projeksiyon: baglam.projeksiyon, simdikiAd: r.beden }).gecisler?.[0]?.gun }));
  let coklu = 0, farkli = 0;
  for (const [t, r, tk] of hepsi(s)) {
    if (tk?.durum !== 'tamam') continue;
    const l = tarihler(t, r);
    const enGec = Math.max(...l.map((x) => x.gun));
    assert.equal(tk.gecisler[0].gun, enGec, `${t.id}: en geç ölçü`);
    if (l.length > 1) coklu++;
    if (l.length > 1 && tk.hedef.m !== T.sonrakiHedef(t, r, olcu).m) farkli++;
  }
  assert.ok(coklu >= 1, `${coklu} tabloda birden çok ölçü`);
  assert.ok(farkli >= 1, 'en az bir tabloda en geç ölçü, kalanı en büyük ölçü değil');
  // Decathlon pantolon: pantolon beli 0,2 cm daha çok kalsa da kalça çok daha geç iner; kart kalçayı ve geç tarihi yazar
  const [t, r, tk] = hepsi(s).find(([x]) => x.id === 'decathlon-e-pantolon');
  const l = tarihler(t, r);
  const bel = l.find((x) => x.h.m === 'pantolonBel'), kalca = l.find((x) => x.h.m === 'kalca');
  assert.equal(bel.h.kalan, 6.6);
  assert.equal(kalca.h.kalan, 6.4);
  assert.ok(kalca.gun > bel.gun + 7, `kalça ${kalca.gun}. gün, bel ${bel.gun}. gün`);
  assert.equal(tk.hedef.m, 'kalca');
  assert.equal(tk.gecisler[0].gun, kalca.gun);
  assert.match(T.kartSatiriMetni(tk), /^\S+ kalça 6,4 cm, ~/);
  assert.match(T.kopruMetni(tk), / kalçada 6,4 cm kaldı$/);
  // Takvim yokken (sabit kilo) tarih bilinmez: kalanı en büyük ölçü (pantolon beli 6,6 cm)
  const s2 = kur({ tarti: 'sabit' });
  const k2 = hepsi(s2).find(([x]) => x.id === 'decathlon-e-pantolon')[2];
  assert.equal(k2.neden, 'sabit');
  assert.equal(k2.hedef.m, 'pantolonBel');
  assert.match(T.kartSatiriMetni(k2), /pantolon beli 6,6 cm; kilo verdikçe/);
});

test('sabit kilo yanlış pozitifi: son tartı 14 günden eskiyse neden "veri" (ölçtükçe takvim belirir)', () => {
  const eskiTarti = (gun) => {
    kur({ tarti: 'sabit' });
    store.guncelle((d) => { d.tarti = d.tarti.map((x) => ({ ...x, t: gunEkle(x.t, -gun) })); });
    return store.get();
  };
  const tk = (s) => hepsi(s).find(([x]) => x.id === 'lcw-e-ust')[2];
  assert.equal(T.ESKI_TARTI_GUN, 14);
  const taze = tk(eskiTarti(14));
  assert.equal(taze.neden, 'sabit', '14 gün: henüz eski değil');
  const eski = tk(eskiTarti(15));
  assert.equal(eski.neden, 'veri');
  assert.equal(T.kartSatiriMetni(eski), "XL'e karın 3,5 cm; ölçtükçe takvim belirir");
  // 30 gün tartısız iniş: trend düz uzar, yine "sabit" değil "veri"
  kur();
  store.guncelle((d) => { d.tarti = d.tarti.map((x) => ({ ...x, t: gunEkle(x.t, -30) })); });
  assert.equal(tk(store.get()).neden, 'veri');
});

test('İlerleme beden geçmişi (bedenGecmisHtml): XL yerine ... yok, ölçüler indikçe tarihli noktalar ve kart ile aynı kalan cm', () => {
  // Yapay profil: dört ölçüm (45 günde), LC Waikiki üstte 3XL → XXL; satırın sonu kartın kalan cm'i
  // (7 Aralık: H&M resmî erkek tablosunda yapay profil XL/XXL sınırında kaldığı için örnek LC Waikiki)
  let s = kur({ beden: { favoriler: ['LC Waikiki'] } });
  let h = E.bedenGecmisHtml(s);
  assert.match(h, /class="beden-gecmis"/);
  assert.equal((h.match(/class="bg-nokta"/g) || []).length, 4);
  // Denetim 8 / C33: "LC Waikiki üst: 3XL yerine XXL. XL için karın −3,5 cm." — kartın ölçüsü ve kalanı satırda aynen var;
  // sayı ile "cm" bölünmez (U+00A0)
  const tk = hepsi(s).find(([x]) => x.id === 'lcw-e-ust')[2];
  const kart = T.kartSatiriMetni(tk);
  const satir = coz(h.match(/<p class="kucuk ikincil"[^>]*>([^]*?)<\/p>/)[1]);
  assert.match(satir, /^LC Waikiki üst: 3XL yerine XXL\. XL için /);
  const [, kartOlcu, kartKalan] = kart.match(/^XL'e (\S+) (\d+(?:,\d)?) cm/);
  assert.ok(satir.includes(`${kartOlcu} −${kartKalan} cm`), `${satir} / ${kart}`);
  assert.equal(kartKalan, '3,5');
  assert.match(satir, /\.$/);
  assert.match(h, /−\d+(,\d)? cm/);
  assert.doesNotMatch(h, /NaN|undefined/);
  // Beden düşmüş: ilk ölçüm DENEME tablosunda XL, son ölçüm L → "XL yerine L", kalan M'e
  s = kur({ olcu: { ...DUZ, gogus: GOGUS.aradaBuyuk - 4 }, olcumler: [[-30, 8], [0, 0]], beden: { ozel: [DENEME], favoriler: ['Deneme'] } });
  h = E.bedenGecmisHtml(s);
  const g = coz(h.match(/<p class="kucuk ikincil"[^>]*>([^]*?)<\/p>/)[1]);
  assert.match(g, /^Deneme üst: XL yerine L\. M için göğüs −\d+(,\d)? cm\.$/);
  assert.match(h, /aria-label="Deneme üst bedeni: [^"]*XL, [^"]*L"/);
  assert.deepEqual(E.bedenNsv(s), { ad: 'Deneme üst beden', ilk: 'XL', son: 'L' });
  // Favori markada üst tablo yoksa boş
  assert.equal(E.bedenGecmisHtml(kur({ beden: { favoriler: ['Yokmarka'] } })), '');
});

test('zaman şeridi: etiketler genişlikte, kesilmez ve binmez; NaN yok; geç tahmin yoksa bant sona uzar', () => {
  const gecisler = [{ beden: 'L', gun: 30, erken: 20, gec: 45, tarih: '2027-01-03' }, { beden: 'M', gun: 34, erken: 28, gec: null, tarih: '2027-01-07' }];
  for (const W of [240, 296, 380]) {
    const h = zamanSeridi({ simdiki: 'XL', gecisler, ufuk: 60, genislik: W, etiket: 'deneme' });
    assert.doesNotMatch(h, /NaN|undefined/);
    assert.match(h, /role="img" aria-label="deneme"/);
    const yazilar = [...h.matchAll(/<text class="(g-ekb?)" x="([\d.]+)" y="(\d+)" text-anchor="(\w+)">([^<]*)<\/text>/g)].map((m) => {
      const w = yaziGenisligi(m[5], 11, m[1] === 'g-ekb' ? 600 : 400), x = +m[2];
      const sol = m[4] === 'start' ? x : m[4] === 'end' ? x - w : x - w / 2;
      return { y: m[3], sol, sag: sol + w, yazi: m[5] };
    });
    assert.ok(yazilar.some((y) => y.yazi === 'L'), 'ilk geçiş etiketi hep var');
    for (const y of yazilar) assert.ok(y.sol >= -0.5 && y.sag <= W + 0.5, `${W}: ${y.yazi} kesik`);
    for (const satir of ['14', '56']) {
      const l = yazilar.filter((y) => y.y === satir).sort((a, b) => a.sol - b.sol);
      for (let i = 1; i < l.length; i++) assert.ok(l[i].sol >= l[i - 1].sag, `${W}: ${l[i - 1].yazi} / ${l[i].yazi} biniyor`);
    }
    const bantlar = [...h.matchAll(/<rect class="g-koridor" x="([\d.]+)" y="\d+" width="([\d.]+)"/g)].map((m) => +m[1] + +m[2]);
    assert.ok(Math.abs(bantlar[1] - (W - 4)) < 0.2, `${W}: bant sonu ${bantlar[1]}`);
  }
  assert.doesNotMatch(zamanSeridi({ simdiki: 'L', gecisler: [] }), /NaN/);
});
