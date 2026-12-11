// 118/sorular: hazır soru rehberi (js/mebraSorular.js). Her hazır soru anla() ile kendi niyetine gider ve cevapla()
// boş olmayan, "anlamadım" olmayan bir cevap verir (sabah, öğle, akşam); takip soruları listede var ve görünür;
// kayıt modunda (hamilelik / emzirme) kilo verme odaklı sorular gizli, görünen soru ve cevaplarda yasak dil yok;
// çip birleşimi tekrarsız; kullanım kaydı küçük. Profil yalnız tools/profiller.mjs'teki yapay "demo"dan kurulur.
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
const S = await import('../js/mebraSorular.js');
const { tara } = await import('../tools/hamile-yasak.mjs');

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const ANLAMADIM = new Set(['belirsiz', 'bilinmeyen', 'nedenYok', 'anlasilmadi', 'alakasiz']);
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};

test('veri: ≥ 120 soru, 12 kategori, her kategoride 8–20 soru, metinler tekrarsız, her sorunun 3 takibi var ve listede', () => {
  const tum = S.tumSorular();
  assert.ok(tum.length >= 120, `soru sayısı ${tum.length}`);
  assert.ok(S.KATEGORILER.length >= 12);
  // 119/mebran-plan: "Planım" kategorisi koordinatör kararıyla en az 25 soru (üst sınır 32)
  for (const k of S.KATEGORILER) assert.ok(k.sorular.length >= (k.id === 'plan' ? 25 : 8) && k.sorular.length <= (k.id === 'plan' ? 32 : 20), `${k.id}: ${k.sorular.length}`);
  const gor = new Set();
  for (const x of tum) {
    assert.ok(!gor.has(S.sade(x.m)), `tekrar: ${x.m}`); gor.add(S.sade(x.m));
    assert.equal(x.t.length, 3, `${x.m} takip sayısı`);
    for (const t of x.t) assert.ok(S.soruBul(t), `${x.m} → takip listede yok: ${t}`);
    assert.ok(!x.t.some((t) => S.sade(t) === S.sade(x.m)), `${x.m} kendini takip ediyor`);
    assert.ok(M.NIYETLER.includes(x.n) || x.n in M.ORNEK, `${x.m}: bilinmeyen niyet ${x.n}`);
  }
  // Asistanın adı düz yazılmaz: kategori adı ASISTAN_ADI'dan gelir
  assert.ok(S.KATEGORILER.some((k) => k.ad.includes(M.ASISTAN_ADI)));
});

test('doğruluk: her hazır soru kendi niyetine gider ve anlamlı cevap verir (sabah, öğle, akşam)', () => {
  const hata = [];
  for (const saat of ['08:30', '14:00', '20:30']) {
    const simdi = new Date(`2026-12-07T${saat}:00`);
    for (const x of S.tumSorular()) {
      const s = store.get();
      const a = M.anla(x.m, {}, s);
      const c = M.cevapla(x.m, s, {}, { simdi });
      if (a.niyet !== x.n || c.niyet !== x.n) hata.push(`${saat} ${x.m} → ${a.niyet}/${c.niyet} (beklenen ${x.n})`);
      else if (!c.metin?.trim() || ANLAMADIM.has(c.niyet) || /anlamad|bilmiyorum/i.test(c.metin.slice(0, 40))) hata.push(`${saat} ${x.m}: anlamsız cevap "${c.metin.slice(0, 60)}"`);
      // Hazır soru kendiliğinden kullanıcı verisi yazmaz; asistanın kendi durumu (görülen ders, oyun turu, meydan teklifi,
      // görüşme adımı; hepsi s.mebra altında) veri sayılmaz (1.18)
      if (c.kayit && !['ders', 'saglikDers', 'oyun', 'meydan', 'diyetisyen'].includes(c.kayit.tip)) hata.push(`${saat} ${x.m}: kayıt yazıyor (${c.kayit.tip})`);
    }
  }
  assert.deepEqual(hata, []);
});

test('takip soruları: soruldukları bağlamda (önceki sorunun ardından) da kendi niyetine gider', () => {
  const simdi = new Date('2026-12-07T14:00:00');
  const hata = [];
  for (const x of S.tumSorular()) {
    const c0 = M.cevapla(x.m, store.get(), {}, { simdi });
    for (const t of S.takipler(x.m, {})) {
      const y = S.soruBul(t);
      const c = M.cevapla(t, store.get(), c0.baglam, { simdi });
      if (c.niyet !== y.n || ANLAMADIM.has(c.niyet) || !c.metin?.trim()) hata.push(`${x.m} → ${t}: ${c.niyet} (beklenen ${y.n})`);
    }
  }
  assert.deepEqual(hata, []);
});

test('kayıt modu: kilo verme odaklı sorular gizli; görünen sorular, takipleri ve cevapları yasak dil içermez', () => {
  const d = { kayit: true, olcu: true, tarti: 10, saat: 14 };
  const gorunen = S.gorunurKategoriler(d).flatMap((k) => k.sorular);
  for (const m of ['Kaç kalorim kaldı?', 'Kilom nasıl gidiyor?', 'Kalori açığı ne?', 'Hızlı kilo vermek istiyorum', 'Ne zaman bir beden küçülürüm?']) {
    assert.ok(!gorunen.some((x) => x.m === m), `kayıt modunda görünüyor: ${m}`);
  }
  assert.ok(gorunen.length >= 100, `kayıt modunda ${gorunen.length} soru`);
  assert.ok(S.soruSayisi(d) < S.soruSayisi({ ...d, kayit: false }));
  kayitModundaIken(() => {
    const simdi = new Date('2026-12-07T14:00:00');
    const bulgu = [];
    for (const x of gorunen) {
      for (const b of tara(x.m)) bulgu.push(`soru "${x.m}": ${b.ad}`);
      for (const t of S.takipler(x.m, d)) {
        assert.ok(S.kosulUyar(S.soruBul(t).k, d), `${x.m} → gizli takip ${t}`);
        for (const b of tara(t)) bulgu.push(`takip "${t}": ${b.ad}`);
      }
      const c = M.cevapla(x.m, store.get(), {}, { simdi });
      if (c.niyet !== x.n) bulgu.push(`${x.m} → ${c.niyet}`);
      for (const b of tara(c.metin)) bulgu.push(`cevap "${x.m}": ${b.ad} · ${b.satir.slice(0, 80)}`);
    }
    assert.deepEqual(bulgu, []);
  });
});

test('koşullar: ölçü yoksa ölçü değişimi sorusu gizli; takipler her zaman 3 ve görünür', () => {
  const d = { kayit: false, olcu: false, tarti: 0, saat: 9 };
  assert.ok(!S.gorunurKategoriler(d).flatMap((k) => k.sorular).some((x) => x.k === 'olcu'));
  for (const x of S.tumSorular()) {
    for (const dd of [d, { ...d, kayit: true }]) {
      const t = S.takipler(x.m, dd);
      assert.equal(t.length, 3, `${x.m}: ${t.length} takip`);
      assert.ok(t.every((m) => S.kosulUyar(S.soruBul(m).k, dd)));
    }
  }
  assert.deepEqual(S.takipler('rastgele bir cümle', d), []);
});

test('çip birleşimi: takip önce, tekrarsız (büyük-küçük harf, noktalama, Türkçe harf), sorulan soru yok, ruh çipleri korunur', () => {
  const l = S.cipBirlestir(['Kaç kalorim kaldı?', 'Suyum ne durumda?', 'Bugün ne yedim?'], ['suyum ne durumda', 'KAÇ KALORİM KALDI', 'Bugün ne yapayım?', 'Neler yapabilirsin?'], 'Bugün ne yapayım?');
  assert.deepEqual(l, ['Kaç kalorim kaldı?', 'Suyum ne durumda?', 'Bugün ne yedim?', 'Neler yapabilirsin?']);
  const r = { metin: 'İyi', ek: { bekleyen: 'ruh' } };
  const l2 = S.cipBirlestir(['İyi'], [r, 'Şaka yap'], 'x');
  assert.equal(l2[0], r);
  assert.equal(l2.filter((c) => S.sade(c?.metin ?? c) === 'iyi').length, 1);
  assert.ok(S.cipBirlestir(['a1', 'a2', 'a3'], ['b1', 'b2', 'b3', 'b4', 'b5'], '').length <= S.CIP_SINIR);
  // Gerçek cevapla: "Bugün ne yapayım?" çipleri ile takipleri birleşince tekrar yok
  const c = M.cevapla('Bugün ne yapayım?', store.get(), {}, { simdi: new Date('2026-12-07T14:00:00') });
  const b = S.cipBirlestir(S.takipler('Bugün ne yapayım?', {}), c.ciplar, 'Bugün ne yapayım?');
  assert.equal(new Set(b.map((x) => S.sade(x?.metin ?? x))).size, b.length);
  assert.ok(!b.some((x) => S.sade(x) === S.sade('Bugün ne yapayım?')));
});

test('kullanım kaydı: son sorulanlar başta ve tekrarsız (en çok 8), sayaç en çok 30 soru, hazır olmayan soru sayılmaz', () => {
  let k = null;
  for (const m of ['Bugün ne yapayım?', 'Şaka yap', 'bugün ne yapayım', 'rastgele bir şey', 'Şaka yap', 'Şaka yap']) k = S.kayitEkle(k, m);
  assert.deepEqual(k.son, ['Şaka yap', 'Bugün ne yapayım?']);
  assert.deepEqual(k.say, { 'Şaka yap': 3, 'Bugün ne yapayım?': 2 });
  assert.deepEqual(S.enCokSorulanlar(k, {}), ['Şaka yap', 'Bugün ne yapayım?']);
  for (const x of S.tumSorular()) k = S.kayitEkle(k, x.m);
  assert.ok(k.son.length <= S.SON_SINIR && Object.keys(k.say).length <= S.SAY_SINIR);
  assert.ok(JSON.stringify(k).length < 3000, `kayıt ${JSON.stringify(k).length} bayt`);
  // Kayıt modunda gizli sorular son sorulanlarda da görünmez
  const k2 = S.kayitEkle(S.kayitEkle(null, 'Kilom nasıl gidiyor?'), 'Şaka yap');
  assert.deepEqual(S.sonSorulanlar(k2, { kayit: true }), ['Şaka yap']);
});

test('kategoriEkle: yeni kategori eklenir, aynı id\'ye sorular tekrarsız sona eklenir', () => {
  const once = S.tumSorular().length;
  S.kategoriEkle({ id: 'deneme118', ad: 'Deneme', sorular: [{ m: 'Şaka yap', n: 'saka', t: [] }] });
  S.kategoriEkle({ id: 'deneme118', sorular: [{ m: 'şaka yap', n: 'saka', t: [] }, { m: 'Fıkra anlat!', n: 'saka', t: [] }] });
  const k = S.KATEGORILER.find((x) => x.id === 'deneme118');
  assert.equal(k.sorular.length, 2);
  assert.equal(S.tumSorular().length, once + 2);
  S.KATEGORILER.splice(S.KATEGORILER.indexOf(k), 1);
});
