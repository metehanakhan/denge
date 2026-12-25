// Formül testleri. Çalıştır: node --test tests/
// Tarayıcı ortamını taklit eder (localStorage, window) ve gerçek modülleri yükler.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = {
  getItem: (k) => (k in depo ? depo[k] : null),
  setItem: (k, v) => { depo[k] = String(v); },
  removeItem: (k) => { delete depo[k]; },
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');

// §4 referans kişi (Sıra 20, yapay örnek): erkek, 35, 181 cm, 114 kg, az hareketli, %0,75/hafta, hedef 88 kg.
function sifirla(ek = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, ...ek });
  });
}
const yakin = (a, b, tol, mesaj) => assert.ok(Math.abs(a - b) <= tol, `${mesaj}: ${a} ≠ ${b} ± ${tol}`);

test('§4 referans değerler', () => {
  sifirla();
  const p = store.get().profil;
  yakin(calc.bki(p.kilo, p.boy), 34.80, 0.01, 'BKİ');
  assert.equal(calc.bkiSinif(calc.bki(p.kilo, p.boy)).ad, 'Obezite 1. derece');
  const pl = calc.plan();
  assert.equal(pl.bmr, 2101);
  assert.equal(pl.tdee, 2889);
  assert.equal(pl.hedef, 2020);
  yakin(pl.acik, 867, 5, 'Açık');
  yakin(calc.referansKilo(p), 88.5, 0.1, 'Referans kilo');
  assert.deepEqual([pl.protein, pl.yag, pl.karb], [142, 63, 221]);
  yakin(calc.vucutYagi(p, { boyun: 44, karin: 125 }), 36.6, 0.3, 'Navy yağ %');
});

test('güvenlik sınırları: taban 1500/1200, açık ≤ 1000 ve ≤ %30', () => {
  sifirla({ kilo: 70, boy: 160, hedefKilo: 55, aktivite: 1.2, cinsiyet: 'k', hiz: 1 });
  assert.ok(calc.plan().hedef >= 1200);
  sifirla({ kilo: 200, boy: 190, hedefKilo: 110, hiz: 1 });
  const pl = calc.plan();
  assert.ok(pl.acik <= 1000 + 10 && pl.acik <= pl.tdee * 0.3 + 10, `açık ${pl.acik}`);
});

// Senaryo: gerçek harcama 2890, her gün 2020 kcal, ilk 10 günde 2 kg su kaybı, her gün tartı.
function senaryo({ gunSay, tamam = () => true, kcal = 2020, gercek = 2890, tartiAraligi = 1 }) {
  const bugun = anahtar();
  store.guncelle((s) => {
    s.tarti = [];
    s.gunler = {};
    let yag = 0;
    for (let i = 0; i < gunSay; i++) {
      const a = gunEkle(bugun, -(gunSay - i));
      yag += (gercek - kcal) / 7700;
      const su = Math.min(2, i * 0.2);
      if (i % tartiAraligi === 0) s.tarti.push({ t: a, kg: +(114 - yag - su).toFixed(2) });
      if (tamam(i)) {
        const g = gun(a);
        g.ogun.kahvalti = [{ id: 'k' + i, k: kcal * 0.3, p: 40, c: 60, f: 20 }];
        g.ogun.ogle = [{ id: 'o' + i, k: kcal * 0.35, p: 50, c: 80, f: 25 }];
        g.ogun.aksam = [{ id: 'a' + i, k: kcal * 0.35, p: 60, c: 80, f: 25 }];
      }
    }
    s.profil.kilo = s.tarti[s.tarti.length - 1].kg;
    s.profil.kilo = 114; // formül bandı başlangıç kilosuyla aynı kalsın
    delete s.profil.sonTdee;
  });
  return calc.uyarlanabilirHam(bugun);
}

// Enerji 2.0 (Kalman, BILIM_PLANI §2.3): ilk 2 haftanın tartıları su/glikojen gürültüsüyle girer; güven T_sd'den
test('uyarlanabilir TDEE (Kalman): ilk 2 haftada güven düşük, plan formülde', () => {
  sifirla();
  const u = senaryo({ gunSay: 14 });
  assert.equal(u.guven, 'dusuk');
  assert.ok(u.tdee_sd > 220);
  assert.equal(calc.plan().tdeeKaynak, 'formul');
});

test('uyarlanabilir TDEE (Kalman): su kaybına rağmen gerçek harcamaya yaklaşır; 28. gün orta, 42. gün yüksek güven', () => {
  sifirla();
  const u28 = senaryo({ gunSay: 28 });
  assert.equal(u28.guven, 'orta');
  yakin(u28.tdee, 2890, 250, '28. gün');
  for (const gunSay of [42, 60]) {
    const u = senaryo({ gunSay });
    yakin(u.tdee, 2890, 80, `${gunSay}. gün TDEE`);
    assert.equal(u.guven, 'yuksek');
  }
});

test('uyarlanabilir TDEE (Kalman): yalnızca 4 günde bir kayıtta bile yakınsar ama güven daha geç gelir', () => {
  sifirla();
  const u = senaryo({ gunSay: 45, tamam: (i) => i % 4 === 0 });
  yakin(u.tdee, 2890, 150, 'seyrek kayıt');
  assert.notEqual(u.guven, 'yuksek');
});

test('uyarlanabilir TDEE: bekçi — harcama formülün 0,6–1,5 katı dışındaysa hedef değişmez (kayıtlar sorulur)', () => {
  sifirla();
  // Yediğinin yalnızca %30'unu yazan kullanıcı: yazılana denk harcama formülün 0,6 katının altında
  const u = (() => {
    const bugun = anahtar();
    store.guncelle((s) => {
      s.tarti = []; s.gunler = {}; let yag = 0;
      for (let i = 0; i < 45; i++) {
        const a = gunEkle(bugun, -(45 - i));
        yag += (2890 - 2020) / 7700;
        s.tarti.push({ t: a, kg: +(114 - yag).toFixed(2) });
        const g = gun(a); const k = 2020 * 0.3;
        g.ogun.kahvalti = [{ id: 'k' + i, k: k * 0.3, p: 10, c: 20, f: 5 }]; g.ogun.ogle = [{ id: 'o' + i, k: k * 0.35, p: 10, c: 20, f: 5 }]; g.ogun.aksam = [{ id: 'a' + i, k: k * 0.35, p: 10, c: 20, f: 5 }];
      }
      s.profil.kilo = 114; delete s.profil.sonTdee;
    });
    return calc.uyarlanabilirHam(bugun);
  })();
  assert.ok(u.bekci, `T ${u.tdee}`);
  assert.equal(calc.plan().tdeeKaynak, 'formul');
  assert.equal(calc.plan().hedef, 2020);
});

test('uyarlanabilir TDEE: günlük önbellek, veri değişince yeniden hesap', () => {
  sifirla();
  senaryo({ gunSay: 45 });
  const bugun = anahtar();
  const a = calc.uyarlanabilirTdee(bugun);
  assert.equal(store.get().profil.sonTdee.v, calc.TDEE_AYAR.surum);
  assert.equal(calc.uyarlanabilirTdee(bugun), a, 'aynı gün önbellekten');
  store.guncelle((s) => { s.tarti.push({ t: gunEkle(bugun, -1), kg: s.tarti.at(-1).kg - 0.1 }); s.tarti.sort((x, y) => x.t.localeCompare(y.t)); });
  assert.notEqual(calc.uyarlanabilirTdee(bugun), a, 'yeni tartı → yeniden');
});

test('enerji 2.0: kg başına enerji yağ kütlesinden; §4 referansında açık yine 867 (TDEE %30 sınırı)', () => {
  sifirla();
  const pl = calc.plan();
  assert.ok(pl.kgEnerji > 7700 && pl.kgEnerji < 7950, String(pl.kgEnerji));
  assert.equal(pl.hedef, 2020);
  sifirla({ kilo: 75, boy: 175, hedefKilo: 70, hiz: 0.5 });
  assert.ok(calc.plan().kgEnerji < 7500, 'daha az yağda kg başına enerji düşer');
});

test('projeksiyon (Hall): hedef tarihi, iyimser ≤ orta ≤ kötümser, bakım kalorisi; sabit 7.700 kuralından yavaş', () => {
  sifirla();
  senaryo({ gunSay: 30 });
  const t = calc.tahmin();
  assert.equal(t.model, 'hall');
  assert.ok(t.iyimser <= t.tarih && t.tarih <= t.kotumser);
  assert.ok(t.bakim > 2300 && t.bakim < 3000, String(t.bakim));
  assert.ok(t.hafta > 20 && t.hafta < 60, String(t.hafta));
  assert.ok(t.yol.length > 10 && t.yol[0].kg > t.yol.at(-1).kg);
});

test('haftalık kontrol: veri modunda hedef kontrol gününde hesaplanır, en fazla ±150, hafta içinde sabit, güvenlik sınırları', () => {
  sifirla();
  senaryo({ gunSay: 60 });
  const kg = calc.kontrolGunuTarihi();
  store.guncelle((s) => { s.kontroller = [{ t: gunEkle(kg, -7), hedef: 2400, tdee: 3100 }]; });
  const pl = calc.plan();
  assert.equal(pl.tdeeKaynak, 'veri');
  assert.equal(pl.hedef, 2250, 'önceki 2400 → en fazla −150');
  assert.equal(store.get().kontroller.length, 2);
  assert.equal(store.get().kontroller.at(-1).t, kg);
  assert.equal(calc.plan().hedef, 2250, 'aynı hafta: sabit, yeni kontrol yok');
  assert.equal(store.get().kontroller.length, 2);
  // Önceki çok düşükse sınır kaydırması açığı 1.000 / %30'un üstüne taşıyamaz
  store.guncelle((s) => { s.kontroller = [{ t: gunEkle(kg, -7), hedef: 1500, tdee: 3100 }]; });
  const h = calc.plan();
  assert.ok(h.hedef >= h.tdee - Math.min(1000, h.tdee * 0.3) - 10, `hedef ${h.hedef}, tdee ${h.tdee}`);
  // Formül modunda kontrol yok: profil değişikliği hemen yansır
  sifirla({ uyarlanabilir: false });
  assert.equal(calc.plan().kontrol, null);
});

test('göç: eski motorun (v2) harcamasından ilk kontrol en fazla 150 kcal uzaklaşır', () => {
  sifirla();
  senaryo({ gunSay: 60 });
  const bugun = anahtar();
  store.guncelle((s) => { s.kontroller = []; s.profil.sonTdee = { t: gunEkle(bugun, -1), v: 2, sonuc: { tdee: 3300, guven: 'yuksek' } }; });
  const pl = calc.plan();
  assert.deepEqual(store.get().profil.eskiTdee, { tdee: 3300, guven: 'yuksek' });
  const k = store.get().kontroller.at(-1);
  assert.ok(k.onceki != null && Math.abs(pl.hedef - k.onceki) <= 150, `önceki ${k.onceki} → ${pl.hedef}`);
});

test('hareket: uyarlanabilir modda eklenmez, formülde taban üstü adım ve egzersizin yarısı', () => {
  sifirla();
  const bugun = anahtar();
  store.guncelle(() => {
    const g = gun(bugun);
    g.adim = 10000;
    g.hareket = [{ id: 'h', kcal: 200, dk: 30 }];
  });
  const pl = calc.plan();
  assert.equal(pl.tdeeKaynak, 'formul');
  const ek = calc.hareketEki(bugun, pl);
  const beklenen = Math.round((200 + calc.adimKcal(4000)) * 0.5);
  assert.equal(ek.kcal, beklenen);
  store.guncelle(() => { gun(bugun).hareket = []; gun(bugun).adim = 5000; });
  assert.equal(calc.hareketEki(bugun, pl).kcal, 0, 'taban altındaki adım eklenmez');
  assert.equal(calc.hareketEki(bugun, { ...pl, tdeeKaynak: 'veri' }).kcal, 0, 'veri modunda eklenmez');
});

test('su: referans kilo × 35 ml, 2–3,5 L, 114 kg için ≈ 3,1 L', () => {
  sifirla();
  assert.equal(calc.suHedefi(store.get().profil), 3100);
  sifirla({ kilo: 55, boy: 160, hedefKilo: 52, cinsiyet: 'k' });
  assert.equal(calc.suHedefi(store.get().profil), 2000);
  sifirla({ kilo: 200, boy: 200, hedefKilo: 110 });
  assert.equal(calc.suHedefi(store.get().profil), 3500);
  sifirla();
  assert.equal(calc.suHedefi(store.get().profil, { hareket: [{ dk: 60 }] }), 3800, '60 dk hareket +700 ml');
});

test('program: 28 gün, her gün 1–3 görev, sonra rutin; görevler veriden işaretlenir', async () => {

  const pr = await import('../js/program.js');
  const icerik = await import('../js/content.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: bugun, isaret: {}, kutlanan: {} }; s.tarti = []; s.gunler = {}; s.olcum = []; });
  assert.equal(icerik.PROGRAM.length, 28);
  for (const g of icerik.PROGRAM) assert.ok(g.gorevler.length >= 1 && g.gorevler.length <= 3);
  const g1 = pr.gununGorevleri(bugun);
  assert.equal(g1.gunNo, 1);
  assert.equal(g1.hafta.no, 1);
  assert.deepEqual(g1.gorevler.map((x) => x.id), ['tarti', 'olcu', 'yaz']);
  assert.equal(pr.gunTamamMi(bugun), false);
  store.guncelle((s) => {
    s.tarti.push({ t: bugun, kg: 114 });
    s.olcum.push({ t: bugun, boyun: 44, bel: 120, karin: 125, kalca: 117 });
    for (const o of ['kahvalti', 'ogle', 'aksam']) gun(bugun).ogun[o] = [{ id: o, k: 500, p: 30, c: 50, f: 15 }];
  });
  assert.equal(pr.gunTamamMi(bugun), true, '1. gün görevleri veriden tamamlanmalı');
  // 29. gün ve sonrası rutin
  store.guncelle((s) => { s.program.baslangic = gunEkle(bugun, -30); });
  const r = pr.gununGorevleri(bugun);
  assert.ok(r.rutin);
  assert.ok(r.gorevler.length === 3);
  // Program başlamadan önceki gün için görev yok
  store.guncelle((s) => { s.program.baslangic = gunEkle(bugun, 1); });
  assert.equal(pr.gununGorevleri(bugun), null);
});

test('program: hedef görevi yalnızca gün tamamlanınca ve bütçe içindeyse işaretlenir', async () => {
  const pr = await import('../js/program.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: gunEkle(bugun, -7), isaret: {}, kutlanan: {} }; s.gunler = {}; });
  const g = pr.gununGorevleri(bugun);
  const hedef = g.gorevler.find((x) => x.id === 'hedef');
  assert.ok(hedef, '8. gün hedef görevi içerir');
  store.guncelle(() => { for (const o of ['kahvalti', 'ogle', 'aksam']) gun(bugun).ogun[o] = [{ id: o, k: 600, p: 40, c: 60, f: 20 }]; });
  assert.equal(pr.gorevTamam(hedef, bugun), false, 'Günü tamamla denmeden işaretlenmez');
  store.guncelle(() => { gun(bugun).tamam = true; });
  assert.equal(pr.gorevTamam(hedef, bugun), true);
  store.guncelle(() => { gun(bugun).ogun.ara = [{ id: 'x', k: 900, p: 0, c: 0, f: 0 }]; });
  assert.equal(pr.gorevTamam(hedef, bugun), false, 'hedef aşılınca işaretlenmez');
});

// ---------- Prompt 0: öğün bütçesi, menüler, el ölçüsü, rozetler ----------
test('öğün bütçesi: %25/30/30/15, toplam hedefe eşit; geçersiz dağılımda varsayılana döner', () => {
  sifirla();
  const b = calc.ogunButceleri(2020);
  assert.deepEqual(b, { kahvalti: 505, ogle: 606, aksam: 606, ara: 303 });
  assert.equal(Object.values(b).reduce((x, y) => x + y, 0), 2020);
  sifirla({ ogunDagilim: { kahvalti: 20, ogle: 40, aksam: 30, ara: 10 } });
  assert.equal(calc.ogunButceleri(2000).ogle, 800);
  sifirla({ ogunDagilim: { kahvalti: 50, ogle: 50, aksam: 50, ara: 0 } });
  assert.equal(calc.ogunButceleri(2000).kahvalti, 500, 'toplamı 100 olmayan dağılım yok sayılır');
});

test('haftalık bütçe: pazartesiden bugüne kayıtlı günlerin toplamı', () => {
  sifirla({ uyarlanabilir: false });
  store.guncelle((s) => { s.gunler = {}; s.tarti = [{ t: anahtar(), kg: 114 }]; });
  const bugun = anahtar();
  const hb0 = calc.haftalikButce(bugun);
  const gunSayisi = hb0.gunSayisi;
  store.guncelle(() => {
    for (let i = 0; i < gunSayisi; i++) gun(gunEkle(hb0.pazartesi, i)).ogun.ogle = [{ id: 'x' + i, k: 2000, p: 0, c: 0, f: 0 }];
  });
  const hb = calc.haftalikButce(bugun);
  assert.equal(hb.gunSay, gunSayisi);
  assert.equal(hb.yenen, 2000 * gunSayisi);
  assert.equal(hb.butce, 2020 * gunSayisi);
  assert.equal(hb.fark, 20 * gunSayisi);
});

test('tansiyon işaretliyse sodyum hedefi 1.500 mg', () => {
  sifirla();
  assert.equal(calc.plan().sodyum, 2000);
  sifirla({ saglik: { tansiyon: true } });
  assert.equal(calc.plan().sodyum, 1500);
});

test('hazır menüler: en az 14 gün, her öğün bütçesinin ±%12, toplam hedefin ±%6 içinde', async () => {
  const m = await import('../js/menuler.js');
  sifirla();
  assert.ok(m.MENULER.length >= 14);
  assert.deepEqual(new Set(m.MENULER.map((x) => x.tur)), new Set(['sef', 'ev', 'is', 'disarida', 'misafir', 'hafta-sonu', 'mutfak', 'ramazan']));
  for (const hedef of [1500, 2020, 2600]) {
    for (const menu of m.MENULER) {
      const o = m.menuOlcekle(menu, hedef, store.get().profil);
      for (const [og, v] of Object.entries(o.ogunler)) {
        assert.ok(Math.abs(v.k - v.butce) / v.butce <= 0.12, `${menu.id} ${og} @${hedef}: ${Math.round(v.k)} / ${v.butce}`);
        for (const x of v.liste) assert.ok(x.mik > 0 && x.gram > 0);
      }
      assert.ok(Math.abs(o.toplam - hedef) / hedef <= 0.06, `${menu.id} toplam @${hedef}: ${Math.round(o.toplam)}`);
    }
  }
});

test('hazır menü bugüne eklenince öğün toplamları bütçeleri dolduruyor', async () => {
  const { menuyuEkle } = await import('../js/menuler.js');
  const { MENULER } = await import('../js/menuler.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.gunler = {}; });
  menuyuEkle(MENULER[0], bugun, 2020, store.get().profil);
  const b = calc.ogunButceleri(2020);
  const g = store.get().gunler[bugun];
  for (const og of ['kahvalti', 'ogle', 'aksam', 'ara']) {
    const k = calc.ogunToplam(g.ogun[og]).k;
    assert.ok(Math.abs(k - b[og]) / b[og] <= 0.12, `${og}: ${k} / ${b[og]}`);
  }
  assert.ok(calc.tamamlanmis(bugun));
});

test('el ölçüsü: türüne göre doğru ölçü ve gram', async () => {
  const { elOlculeri } = await import('../js/ayristir.js');
  const { FOODS } = await import('../js/foods.js');
  const f = (id) => FOODS.find((x) => x.id === id);
  assert.deepEqual(elOlculeri(f('tavuk-gogsu-izgara')).map((x) => [x.tur, x.g]), [['avucici', 110]]);
  assert.deepEqual(elOlculeri(f('levrek-izgara')).map((x) => [x.tur, x.g]), [['avucici', 120]]);
  assert.deepEqual(elOlculeri(f('bulgur-pilavi')).map((x) => x.tur), ['yumruk']);
  assert.deepEqual(elOlculeri(f('badem')).map((x) => [x.tur, x.g]), [['avuc', 30]]);
  assert.deepEqual(elOlculeri(f('zeytinyagi')).map((x) => x.tur), ['basparmak']);
  assert.deepEqual(elOlculeri(f('beyaz-ekmek')), [], 'ekmeğin dilimi var, el ölçüsü yok');
  assert.deepEqual(elOlculeri(f('sucuk')), []);
  assert.deepEqual(elOlculeri(f('salatalik')), [], 'salatalık salata değildir');
  assert.deepEqual(elOlculeri(f('kuru-fasulye-cig')), [], 'çiğ malzeme tartıyla');
  const sayi = FOODS.filter((x) => elOlculeri(x).length).length;
  assert.ok(sayi > 100, `${sayi} besinde el ölçüsü`);
});

test('öneriler: kahvaltıda balık ya da et yemeği yok, akşamda gevrek yok', async () => {
  const { yemekOnerileri, ogunUygun } = await import('../js/oneri.js');
  const { FOODS } = await import('../js/foods.js');
  sifirla();
  for (const og of ['kahvalti', 'ogle', 'aksam', 'ara']) {
    const l = yemekOnerileri({ kalan: 900, proteinAcik: true, ogun: og });
    assert.ok(l.length > 0, og);
    for (const a of l) assert.ok(ogunUygun(a.b, og), `${og}: ${a.b.ad}`);
  }
  const f = (id) => FOODS.find((x) => x.id === id);
  for (const id of ['karides', 'ton-baligi-suda', 'levrek-izgara', 'kuru-fasulye', 'tavuk-sote', 'pirinc-pilavi']) assert.equal(ogunUygun(f(id), 'kahvalti'), false, id);
  for (const id of ['haslanmis-yumurta', 'beyaz-peynir', 'tam-bugday-ekmek', 'sucuk']) assert.equal(ogunUygun(f(id), 'kahvalti'), true, id);
  for (const id of ['misir-gevregi', 'granola', 'bal']) assert.equal(ogunUygun(f(id), 'aksam'), false, id);
});

test('öğrenme haftası ve öneri tekrarı: görevde olan konu önerilerde yok', async () => {
  const pr = await import('../js/program.js');
  const { gunOnerileri } = await import('../js/oneri.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: bugun, isaret: {}, kutlanan: {} }; s.gunler = {}; s.tarti = []; s.olcum = []; });
  assert.equal(pr.ogrenmeHaftasi(bugun), true);
  assert.ok(pr.gorevKonulari(bugun).has('olcu'));
  const l = gunOnerileri(bugun);
  assert.ok(!l.some((o) => o.konu === 'olcu' || o.konu === 'tarti'), 'ölçü ve tartı görevde var, öneride olmamalı');
  // 1. haftada hedef aşımı uyarısı yok
  store.guncelle(() => { gun(bugun).ogun.aksam = [{ id: 'z', k: 4000, p: 0, c: 0, f: 0 }]; });
  assert.ok(!gunOnerileri(bugun).some((o) => o.konu === 'kalori'));
  store.guncelle((s) => { s.program.baslangic = gunEkle(bugun, -7); });
  assert.equal(pr.ogrenmeHaftasi(bugun), false);
  assert.ok(!gunOnerileri(bugun).some((o) => o.konu === 'kalori'), '8. gün hedef görevi var: aşım Kalori kartında, öneride tekrar yok');
  store.guncelle((s) => { s.program.aktif = false; });
  const k = gunOnerileri(bugun).find((o) => o.konu === 'kalori');
  assert.ok(k && /aç kalma/.test(k.metin) && /g yağ/.test(k.metin), 'kötü gün mesajı yargısız ve telafi için aç kalma der');
});

test('rozetler: ilk tam gün, 7 gün seri, ilk kg, %5, bel −5 cm', async () => {
  const r = await import('../js/rozet.js');
  sifirla({ baslangicKilo: 114 });
  const bugun = anahtar();
  store.guncelle((s) => { s.gunler = {}; s.tarti = []; s.olcum = []; s.rozetler = {}; });
  assert.equal(r.rozetDurumu().filter((x) => x.kazanildi).length, 0);
  store.guncelle((s) => {
    for (let i = 0; i < 8; i++) {
      const a = gunEkle(bugun, -i);
      for (const o of ['kahvalti', 'ogle', 'aksam']) gun(a).ogun[o] = [{ id: o + i, k: 600, p: 30, c: 60, f: 20 }];
    }
    for (let i = 0; i < 60; i++) s.tarti.push({ t: gunEkle(bugun, i - 59), kg: 114 - i * 0.12 });
    s.olcum = [{ t: gunEkle(bugun, -40), bel: 120 }, { t: bugun, bel: 114.5 }];
  });
  const d = Object.fromEntries(r.rozetDurumu().map((x) => [x.id, x.kazanildi]));
  assert.equal(d['ilk-tam-gun'], true);
  assert.equal(d['seri-7'], true);
  assert.equal(d['ilk-kg'], true);
  assert.equal(d['yuzde-5'], true);
  assert.equal(d['yuzde-10'], false);
  assert.equal(d['bel-5'], true);
  assert.equal(d['gun-30'], false);
  assert.equal(d['kg-5'], true, '~7 kg: iki paket un');
  assert.equal(d['kg-10'], false);
  assert.match(r.rozetDurumu().find((x) => x.id === 'kg-5').aciklama, /2,5 kg’lık un/);
  const yeni = r.rozetKontrol();
  assert.equal(yeni.length, 6);
  assert.equal(r.rozetKontrol().length, 0, 'her rozet bir kez');
});

test('kurulum: sağlık notları', async () => {
  const k = await import('../js/views/kurulum.js');
  const p = { kilo: 114, boy: 181, saglik: {} };
  assert.equal(k.doktorNotlari(p).length, 0, 'BKİ 34,8, sağlık sorunu yok');
  assert.equal(k.doktorNotlari({ ...p, saglik: { diyabet: true, tansiyon: true } }).length, 2);
  assert.equal(k.doktorNotlari({ kilo: 130, boy: 181, saglik: {} }).length, 1, 'BKİ 35 ve üstü notu');
});

test('sürüm: sw.js, js/surum.js ve package.json aynı; karşılaştırma doğru', async () => {
  const fs = await import('node:fs');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/denge-v(\d+\.\d+\.\d+)/)[1];
  const s = await import('../js/surum.js');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  assert.equal(s.SURUM, sw);
  assert.equal(pkg, sw);
  assert.equal(s.surumKarsilastir('1.10.0', '1.9.3'), 1);
  assert.equal(s.surumKarsilastir('v1.3.0', '1.3.0'), 0);
  assert.equal(s.surumKarsilastir('1.2.9', '1.3.0'), -1);
  assert.equal(s.yerel(), false);
});

test('hatırlatmalar: 7 günlük plan, akıllı susturma, pazartesi ve ölçü günü', async () => {
  const b = await import('../js/bildirim.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.gunler = {}; s.tarti = []; s.olcum = []; s.hatirlatma = {}; s.program = { aktif: true, baslangic: gunEkle(bugun, -10), isaret: {}, kutlanan: {} }; });
  const simdi = new Date(); simdi.setHours(6, 0, 0, 0);
  let plan = b.bildirimPlani(simdi);
  const tur = (kod) => plan.filter((x) => Math.floor(x.id / 100) === kod);
  assert.equal(tur(1).length, 7, 'her gün tartı');
  assert.equal(tur(2).length, 7);
  // Sıra 9 / P1-12: program sürerken haftalık değerlendirme programın özet gününde (11. gün → 14. gün)
  assert.equal(tur(4).length, 1, 'haftada bir');
  assert.equal(anahtar(new Date(tur(4)[0].zaman)), gunEkle(bugun, 3), 'programın 14. günü (özet)');
  assert.equal(tur(5).length, 1, 'tek ölçü günü');
  assert.equal(anahtar(new Date(tur(5)[0].zaman)), gunEkle(bugun, 3), 'programın 14. günü (Sıra 9 / P1-2: ölçü günü programdan, calc.js sonrakiOlcuGunu)');
  assert.equal(tur(6).length, 0, 'su varsayılan kapalı');
  assert.equal(new Set(plan.map((x) => x.id)).size, plan.length, 'kimlikler benzersiz');
  assert.ok(plan.every((x) => x.zaman > simdi && x.rota));
  // Bugün tartıldıysa ve öğle yazıldıysa bugünün bildirimi kurulmaz
  store.guncelle((s) => { s.tarti.push({ t: bugun, kg: 119 }); gun(bugun).ogun.ogle = [{ id: 'x', k: 500, p: 1, c: 1, f: 1 }]; gun(bugun).tamam = true; });
  plan = b.bildirimPlani(simdi);
  assert.equal(tur(1).length, 6);
  assert.equal(tur(2).length, 6);
  // Sıra 9 / P1-12: son kayıt bugün; 3. ve 7. gün akşam bildirimi yerine bir kez dönüş hatırlatması
  assert.equal(tur(3).length, 5);
  assert.deepEqual(tur(8).map((x) => anahtar(new Date(x.zaman))), [gunEkle(bugun, 3), gunEkle(bugun, 7)]);
  // Geçmiş saatler planlanmaz
  const aksam = new Date(); aksam.setHours(23, 30, 0, 0);
  assert.ok(b.bildirimPlani(aksam).every((x) => x.zaman > aksam));
  // Su açıkken saat aralığı
  store.guncelle((s) => { s.hatirlatma = { su: { acik: true, bas: '10:00', bit: '20:00', aralik: 2 } }; });
  plan = b.bildirimPlani(simdi);
  assert.equal(tur(6).filter((x) => new Date(x.zaman).getDate() === new Date(gunEkle(bugun, 1) + 'T00:00').getDate()).length, 6, '10,12,14,16,18,20');
});

test('Health Connect birleştirme: elle girilen öncelikli, HC işaretli', async () => {
  const { hcBirlestir } = await import('../js/saglikbag.js');
  sifirla();
  const bugun = anahtar();
  const dun = gunEkle(bugun, -1);
  const once = gunEkle(bugun, -2);
  store.guncelle((s) => {
    s.gunler = {}; s.tarti = [{ t: once, kg: 114 }];
    gun(dun).adim = 4000; // elle
  });
  let n;
  store.guncelle((s) => {
    n = hcBirlestir(s, [{ t: bugun, deger: 8123.4 }, { t: dun, deger: 9000 }], [
      { t: once, kg: 115.3, zaman: 1 }, { t: dun, kg: 113.84, zaman: 1 }, { t: dun, kg: 113.5, zaman: 2 },
    ]);
  });
  const s = store.get();
  assert.equal(s.gunler[bugun].adim, 8123);
  assert.equal(s.gunler[bugun].adimKaynak, 'hc');
  assert.equal(s.gunler[dun].adim, 4000, 'elle girilen adım ezilmez');
  assert.equal(s.tarti.find((x) => x.t === once).kg, 114, 'elle girilen tartı ezilmez');
  assert.deepEqual(s.tarti.find((x) => x.t === dun), { t: dun, kg: 113.5, kaynak: 'hc' }, 'günün son ölçümü');
  assert.equal(s.profil.kilo, 113.5);
  assert.ok(n >= 2);
  // Elle tartı HC kaydını ezer ve kaynağı kaldırır
  const { tartiKaydet } = await import('../js/store.js');
  tartiKaydet(dun, 113.2);
  assert.deepEqual(store.get().tarti.find((x) => x.t === dun), { t: dun, kg: 113.2 });
});

test('şablon: kaydet, tek dokunuşla ekle; son günlerde aynı öğün', async () => {
  const sb = await import('../js/store.js');
  sifirla();
  const bugun = anahtar();
  const dun = gunEkle(bugun, -1);
  store.guncelle((s) => {
    s.gunler = {}; s.sablonlar = [];
    gun(dun).ogun.kahvalti = [{ id: 'a', fid: 'menemen', ad: 'Menemen', k: 262, p: 12, c: 15, f: 17 }, { id: 'b', fid: 'simit', ad: 'Simit', k: 330, p: 11, c: 60, f: 5 }];
  });
  const son = sb.sonOgunler(bugun, 'kahvalti');
  assert.equal(son.length, 1);
  assert.equal(son[0].ozet, 'Menemen, Simit');
  assert.equal(son[0].k, 592);
  const t = sb.sablonKaydet(dun, 'kahvalti');
  assert.equal(t.ad, 'Her zamanki kahvaltım');
  assert.equal(sb.sonOgunler(bugun, 'kahvalti').length, 0, 'şablonla aynı kombinasyon tekrar önerilmez');
  sb.kalemleriEkle(t.kalemler, bugun, 'kahvalti');
  const g = store.get().gunler[bugun];
  assert.equal(g.ogun.kahvalti.length, 2);
  assert.notEqual(g.ogun.kahvalti[0].id, 'a', 'yeni kimlik');
  assert.equal(calc.ogunToplam(g.ogun.kahvalti).k, 592);
});

test('tahmini gün tamamlanmış sayılmaz (gerçek harcama hesabına girmez)', () => {
  sifirla();
  const dun = gunEkle(anahtar(), -1);
  store.guncelle((s) => {
    s.gunler = {};
    const g = gun(dun);
    for (const o of ['kahvalti', 'ogle', 'aksam']) g.ogun[o] = [{ id: o, k: 700, p: 1, c: 1, f: 1 }];
  });
  assert.equal(calc.tamamlanmis(dun), true);
  store.guncelle(() => { gun(dun).tahmini = true; });
  assert.equal(calc.tamamlanmis(dun), false);
});

test('sayaçlar: çay, şeker ve ekmek gün toplamına doğru girer', () => {
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.gunler = {}; });
  const once = calc.gunToplam(bugun);
  assert.equal(once.k, 0);
  store.guncelle(() => { gun(bugun).sayac = { cay: 6, seker: 4, ekmek: { 'beyaz-ekmek': 2, 'tam-bugday-ekmek': 1 } }; });
  const t = calc.gunToplam(bugun);
  // 6 çay × 100 ml × 1 kcal/100 g = 6; 4 küp × 2,8 g × 387/100 = 43,3; 2 × 25 g × 283/100 = 141,5; 1 × 30 g × 275/100 = 82,5
  yakin(t.k, 6 + 43.34 + 141.5 + 82.5, 0.5, 'kcal');
  assert.equal(t.kayit, 1, 'sayaç kayıt sayılır');
  const sy = calc.sayacDegeri(store.get().gunler[bugun]);
  assert.equal(sy.ekmek, 3);
  yakin(sy.ekSeker, 11.2, 0.01, 'eklenen şeker: 4 küp × 2,8 g');
  store.guncelle(() => { gun(bugun).ogun.kahvalti = [{ id: 'c', fid: 'cay-sekerli', mik: 2, g: 200, k: 26, p: 0, c: 6, f: 0 }]; });
  yakin(calc.eklenenSeker(bugun), 11.2 + 5.6, 0.01, 'şekerli çay kaydı da eklenen şekere girer');
});

test('sebze-meyve porsiyonu kayıtlardan sayılır, elle eklenebilir', () => {
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => {
    s.gunler = {};
    const g = gun(bugun);
    g.ogun.ogle = [{ id: 'a', fid: 'coban-salata', g: 150, k: 105 }, { id: 'b', fid: 'patates-haslanmis', g: 150, k: 130 }];
    g.ogun.ara = [{ id: 'c', fid: 'elma', g: 180, k: 94 }, { id: 'd', fid: 'kuru-kayisi', g: 40, k: 96 }];
    g.ogun.aksam = [{ id: 'e', fid: 'zeytinyagli-taze-fasulye', g: 200, k: 190 }];
  });
  const sm = calc.sebzeMeyve(bugun);
  // salata 150/80 = 1,875; elma 2 (üst sınır); taze fasulye 2,5 → 2; patates ve kuru kayısı sayılmaz → 5,875 → 5,5
  assert.equal(sm.otomatik, 5.5);
  store.guncelle(() => { gun(bugun).sayac = { sebze: 1 }; });
  assert.equal(calc.sebzeMeyve(bugun).toplam, 6.5);
});

test('sodyum hedefi 2.000 mg (TÜBER), tuzlu rozeti', async () => {
  const { FOODS } = await import('../js/foods.js');
  sifirla();
  assert.equal(calc.plan().sodyum, 2000);
  const f = (id) => FOODS.find((x) => x.id === id);
  for (const id of ['beyaz-peynir', 'siyah-zeytin', 'tursu', 'sucuk', 'ayran', 'pastirma']) assert.ok(calc.tuzlu(f(id)), id);
  for (const id of ['elma', 'tavuk-gogsu-izgara', 'lor-peyniri', 'mercimek-corbasi']) assert.ok(!calc.tuzlu(f(id)), id);
});

test('çay şekerini yarıya indir görevi: geçen hafta ortalamasının yarısı', async () => {
  const pr = await import('../js/program.js');
  sifirla();
  const bugun = anahtar();
  const gorev = { id: 'cayseker', kontrol: 'cayseker' };
  store.guncelle((s) => {
    s.gunler = {};
    for (let i = 1; i <= 7; i++) gun(gunEkle(bugun, -i)).sayac = { cay: 6, seker: 6 };
    gun(bugun).sayac = { cay: 6, seker: 3 };
  });
  assert.equal(pr.gorevTamam(gorev, bugun), false, 'gün tamamlanmadan işaretlenmez');
  store.guncelle(() => { gun(bugun).tamam = true; });
  assert.equal(pr.gorevTamam(gorev, bugun), true, '6 → 3 küp');
  store.guncelle(() => { gun(bugun).sayac.seker = 4; });
  assert.equal(pr.gorevTamam(gorev, bugun), false);
  const icerik = await import('../js/content.js');
  assert.ok(icerik.PROGRAM.slice(7, 14).some((g) => g.gorevler.some((x) => x.id === 'cayseker')), '2. haftada');
});

test('tarif: 500 g kuru fasulye + 2 yk zeytinyağı + 1 yk salça + 1 soğan, 6 porsiyon (elle hesapla tutarlı)', async () => {
  const tr = await import('../js/tarif.js');
  const { FOODS } = await import('../js/foods.js');
  sifirla();
  const f = (id) => FOODS.find((x) => x.id === id);
  // Elle hesap: veritabanındaki 100 g değerleri × gram
  const fasulye = f('kuru-fasulye-cig'), zyt = f('zeytinyagi'), salca = f('domates-salcasi'), sogan = f('sogan');
  const ykZ = zyt.por.find(([a]) => /yemek kaşığı/.test(a))[1];
  const ykS = salca.por.find(([a]) => /yemek kaşığı/.test(a))[1];
  const soganG = sogan.por[0][1];
  const elle = (fasulye.k * 500 + zyt.k * 2 * ykZ + salca.k * ykS + sogan.k * soganG) / 100;
  const elleP = (fasulye.p * 500 + zyt.p * 2 * ykZ + salca.p * ykS + sogan.p * soganG) / 100;
  const t = { ad: 'Annemin kuru fasulyesi', porsiyon: 6, pismisG: 1800,
    malzemeler: [{ fid: 'kuru-fasulye-cig', g: 500 }, { fid: 'domates-salcasi', g: ykS }, { fid: 'sogan', g: soganG }],
    yag: { zeytinyagi: 2 } };
  const h = tr.tarifHesapla(t);
  yakin(h.toplam.k, elle, 1, 'toplam kcal');
  yakin(h.porsiyonDeger.k, elle / 6, 1, 'porsiyon kcal');
  yakin(h.porsiyonDeger.p, elleP / 6, 0.1, 'porsiyon protein');
  assert.equal(h.porsiyonG, 300);
  yakin(h.yuzGram.k, elle / 18, 1, '100 g kcal');
  assert.equal(h.yaklasik, false);
  yakin(h.yagKcal, (zyt.k * 2 * ykZ) / 100, 1, 'yağın katkısı');
  // Kaydet: kendi yemeği olarak saklanır, porsiyonu 300 g
  const { yemek } = tr.tarifKaydet(t);
  const y = store.get().ozel.find((x) => x.id === yemek.id);
  assert.equal(y.por[0][1], 300);
  yakin((y.k * 300) / 100, elle / 6, 2, 'kayıtlı yemeğin porsiyonu');
  // Pişmiş ağırlık yoksa çiğ ağırlıkla yaklaşık
  const y2 = tr.tarifHesapla({ ...t, pismisG: null });
  assert.equal(y2.yaklasik, true);
  // Malzeme değeri değişirse yeniden hesaplanır
  store.guncelle((s) => { s.ozel = s.ozel.map((x) => (x.id === yemek.id ? { ...x, k: 1 } : x)); });
  assert.equal(tr.tarifleriYenile(), 1);
  assert.equal(store.get().ozel.find((x) => x.id === yemek.id).k, y.k);
});

test('tarif: çiğ/pişmiş grupları doğru satırlara yönlendirir', async () => {
  const tr = await import('../js/tarif.js');
  const { FOODS } = await import('../js/foods.js');
  for (const g of tr.CIG_PISMIS) {
    assert.ok(FOODS.find((x) => x.id === g.cig), g.cig);
    assert.ok(FOODS.find((x) => x.id === g.pismis), g.pismis);
    const c = FOODS.find((x) => x.id === g.cig), p = FOODS.find((x) => x.id === g.pismis);
    if (!/kiyma|kusbasi|tavuk/.test(g.cig)) assert.ok(c.k > p.k * 1.8, `${g.ad}: çiğ (${c.k}) pişmişten belirgin yoğun olmalı (${p.k})`);
  }
  assert.equal(tr.cigPismisGrubu('pirinc-pilavi'), null);
  assert.equal(tr.cigPismisGrubu('pirinc-cig').ad, 'pirinç');
});

test('ev kuvvet programı: rehberli programın 3. haftasında başlar, haftalara göre ilerler', async () => {
  const an = await import('../js/antrenman.js');
  const { existsSync } = await import('node:fs');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: gunEkle(bugun, -10), isaret: {}, kutlanan: {} }; s.antrenman = { baslangic: null, gecmis: [] }; });
  assert.equal(an.antrenmanHaftasi(bugun), 0, '11. gün: henüz başlamadı');
  assert.equal(an.antrenmanHaftasi(gunEkle(bugun, 4)), 1, '15. gün: 1. hafta');
  assert.equal(an.antrenmanHaftasi(gunEkle(bugun, 4 + 7 * 9)), 8, '8. haftadan sonra 8’de kalır');
  // İlerleme: gün sayısı, set ve tekrarlar artar; 5. haftada duvar → tezgâh şınavı
  const h1 = an.haftaPlani(1), h3 = an.haftaPlani(3), h5 = an.haftaPlani(5), h8 = an.haftaPlani(8);
  assert.deepEqual([h1.gun, h1.set], [2, 2]);
  assert.deepEqual([h3.gun, h3.set], [3, 3]);
  assert.equal(h1.hareketler.length, 7);
  assert.ok(h1.hareketler.some((x) => x.id === 'duvar-sinav') && h5.hareketler.some((x) => x.id === 'tezgah-sinav'));
  for (const id of ['otur-kalk', 'kalca-kopru', 'duvar-plank']) {
    const f = (p) => p.hareketler.find((x) => x.id === id).hedef;
    assert.ok(f(h8) > f(h1), id + ' artmalı');
  }
  for (const h of h8.hareketler) { assert.equal(h.teknik.length, 3, h.id); assert.ok(Object.keys(h.agri).length, h.id + ' ağrı alternatifi'); for (const c of ['e', 'k']) for (const p of ['.webm', '.webp', '-b.webp', '-harita.webp']) assert.ok(existsSync(new URL(`../medya/hareket/${c}-${h.id}${p}`, import.meta.url)), `${h.id} ${c}${p} görseli`); }
  // Kayıt ve görev
  store.guncelle((s) => { s.antrenman.baslangic = bugun; });
  an.antrenmanKaydet({ t: bugun, hafta: 1, sure: 21, hareketler: [{ id: 'otur-kalk', setler: [8, 8] }] });
  assert.equal(an.haftaninAntrenmani(bugun), 1);
  const pr = await import('../js/program.js');
  assert.equal(pr.gorevTamam({ id: 'antrenman', kontrol: 'antrenman' }, bugun), true);
  assert.equal(pr.gorevTamam({ id: 'antrenman', kontrol: 'antrenman' }, gunEkle(bugun, -1)), false);
});

test('yürüyüş hedefi: ilk 7 günün ortalaması taban, her hafta +1.000, en fazla 10.000', async () => {
  const an = await import('../js/antrenman.js');
  sifirla();
  const bugun = anahtar();
  const bas = gunEkle(bugun, -21);
  store.guncelle((s) => {
    s.gunler = {};
    s.program = { aktif: true, baslangic: bas, isaret: {}, kutlanan: {} };
    [5800, 6200, 6000, 0, 6100, 5900, 6000].forEach((n, i) => { gun(gunEkle(bas, i)).adim = n; });
  });
  const y = an.yuruyusHedefi(bugun);
  assert.equal(y.taban, 6000);
  assert.equal(y.hafta, 4);
  assert.equal(y.hedef, 9000);
  assert.equal(an.yuruyusHedefi(gunEkle(bugun, 14)).hedef, 10000, 'üst sınır');
  assert.equal(an.yuruyusHedefi(bas).hedef, 6000, '1. hafta taban');
  const pr = await import('../js/program.js');
  store.guncelle(() => { gun(bugun).adim = 9100; });
  assert.equal(pr.gorevTamam({ id: 'adim', kontrol: 'adimHedef' }, bugun), true);
  assert.match(pr.gorevMetni({ kontrol: 'adimHedef', metin: 'x' }, bugun), /9\.000 adım/);
});

test('sağlık: tansiyon sınıfları ve iki ölçümde 140/90 uyarısı', async () => {
  const sg = await import('../js/saglik.js');
  assert.equal(sg.tansiyonSinif(115, 75).ad, 'Optimal');
  assert.equal(sg.tansiyonSinif(125, 82).ad, 'Normal');
  assert.equal(sg.tansiyonSinif(134, 80).ad, 'Yüksek normal');
  assert.equal(sg.tansiyonSinif(128, 92).ad, 'Yüksek (1. evre)', 'küçük değer tek başına yeter');
  assert.equal(sg.tansiyonSinif(165, 95).ad, 'Yüksek (2. evre)');
  assert.equal(sg.tansiyonSinif(185, 100).seviye, 5);
  sifirla();
  store.guncelle((s) => { s.saglikVeri = { tansiyon: [{ t: '2026-11-01', buyuk: 145, kucuk: 88 }] }; });
  assert.equal(sg.tansiyonUyari(), null, 'tek ölçüm yetmez');
  sg.kaydet('tansiyon', { t: '2026-11-08', buyuk: 132, kucuk: 91 });
  assert.equal(sg.tansiyonUyari().acil, false, 'iki ölçümde de ≥140 ya da ≥90');
  sg.kaydet('tansiyon', { t: '2026-11-15', buyuk: 128, kucuk: 82 });
  assert.equal(sg.tansiyonUyari(), null);
  sg.kaydet('tansiyon', { t: '2026-11-20', buyuk: 182, kucuk: 104 });
  assert.equal(sg.tansiyonUyari().acil, true, '≥180 tek ölçümde acil');
});

test('sağlık: kan tahlili referans aralıkları', async () => {
  const { tahlilDegerlendir: d } = await import('../js/saglik.js');
  assert.equal(d('aclikSeker', 92).ad, 'Normal');
  assert.equal(d('aclikSeker', 110).ad, 'Prediyabet');
  assert.equal(d('aclikSeker', 126).ad, 'Diyabet düzeyi');
  assert.equal(d('hba1c', 5.6).ad, 'Normal');
  assert.equal(d('hba1c', 5.7).ad, 'Prediyabet');
  assert.equal(d('hba1c', 6.5).ad, 'Diyabet düzeyi');
  assert.equal(d('ldl', 95).ad, 'Optimal');
  assert.equal(d('ldl', 145).ad, 'Sınırda yüksek');
  assert.equal(d('ldl', 195).ad, 'Çok yüksek');
  assert.equal(d('hdl', 38, 'e').ad, 'Düşük');
  assert.equal(d('hdl', 45, 'e').ad, 'Normal');
  assert.equal(d('hdl', 45, 'k').ad, 'Düşük', 'kadında sınır 50');
  assert.equal(d('hdl', 62, 'e').ad, 'Koruyucu');
  assert.equal(d('trigliserit', 140).ad, 'Normal');
  assert.equal(d('trigliserit', 180).ad, 'Sınırda yüksek');
  assert.equal(d('trigliserit', 250).ad, 'Yüksek');
  assert.equal(d('alt', 35, 'e').ad, 'Normal');
  assert.equal(d('alt', 35, 'k').ad, 'Hafif yüksek');
  assert.equal(d('alt', 90, 'e').ad, 'Yüksek');
  assert.equal(d('ldl', ''), null);
});

test('sağlık: uyku süresi gece yarısını geçer, 3 gece < 6 saat uyarısı', async () => {
  const sg = await import('../js/saglik.js');
  assert.equal(sg.uykuSaati('23:30', '07:00'), 7.5);
  assert.equal(sg.uykuSaati('01:15', '06:45'), 5.5);
  assert.equal(sg.uykuSaati('22:00', '22:00'), 24);
  sifirla();
  store.guncelle((s) => { s.saglikVeri = { uyku: [{ t: 'a', saat: 7 }, { t: 'b', saat: 5.5 }, { t: 'c', saat: 5 }, { t: 'd', saat: 5.8 }] }; });
  assert.equal(sg.kisaUyku().length, 3);
  store.guncelle((s) => { s.saglikVeri.uyku.push({ t: 'e', saat: 6.5 }); });
  assert.equal(sg.kisaUyku(), null);
});

test('sağlık: form testi farkı ilk teste göre; kas koruma %35 uyarısı', async () => {
  const sg = await import('../js/saglik.js');
  sifirla();
  store.guncelle((s) => { s.saglikVeri = { form: [{ t: '2026-10-01', oturKalk: 9, yuruyusDk: 14, beden: 48 }, { t: '2026-11-01', oturKalk: 12, yuruyusDk: 12.5, beden: 46 }] }; });
  const ff = Object.fromEntries(sg.formFarki().map((f) => [f.id, f]));
  assert.equal(ff.oturKalk.fark, 3); assert.equal(ff.oturKalk.iyi, true);
  assert.equal(ff.yuruyusDk.fark, -1.5); assert.equal(ff.yuruyusDk.iyi, true, 'süre kısalması iyi');
  assert.equal(ff.beden.iyi, true);
  // Kas koruma: 4 hafta, 4 kg kayıp; Navy ile yağsız kütle değişimi
  const bugun = anahtar();
  const once = gunEkle(bugun, -28);
  store.guncelle((s) => {
    s.tarti = []; for (let i = 0; i <= 28; i++) s.tarti.push({ t: gunEkle(once, i), kg: 114 - (4 * i) / 28 });
    s.olcum = [{ t: once, boyun: 44, karin: 125 }, { t: bugun, boyun: 44, karin: 121 }];
  });
  const k = sg.kasKoruma();
  assert.ok(k.yeterli);
  assert.ok(k.kayip > 0);
  assert.equal(typeof k.uyari, 'boolean');
  assert.ok(Math.abs(k.kayip - (k.bas.yag - k.son.yag) - (k.bas.yagsiz - k.son.yagsiz)) < 1e-9, 'yağ + yağsız = toplam');
  // Bel hiç küçülmeyip kilo düşerse kaybın büyük kısmı yağsız kütleden görünür → uyarı
  store.guncelle((s) => { s.olcum = [{ t: once, boyun: 44, karin: 125 }, { t: bugun, boyun: 44, karin: 125.5 }]; });
  assert.equal(sg.kasKoruma().uyari, true);
});

test('sağlık verileri yedeğe girer ve geri yüklenir', async () => {
  const sg = await import('../js/saglik.js');
  sifirla();
  sg.kaydet('tahlil', { t: '2026-11-30', ldl: 120, hba1c: 5.9 });
  sg.kaydet('uyku', { t: '2026-11-30', yatis: '23:00', kalkis: '06:30', saat: 7.5, kalite: 4 });
  const yedek = store.disaAktar();
  sifirla();
  assert.equal(store.get().saglikVeri, undefined);
  store.iceAktar(yedek);
  assert.equal(store.get().saglikVeri.tahlil[0].ldl, 120);
  assert.equal(store.get().saglikVeri.uyku[0].kalite, 4);
});

test('fotoğraf: ölçekleme, iki haftalık zaman, setler; modül ağa dokunmaz', async () => {
  const f = await import('../js/foto.js');
  assert.deepEqual(f.olcekle(3000, 4000), { w: 960, h: 1280 });
  assert.deepEqual(f.olcekle(4000, 3000), { w: 1280, h: 960 });
  assert.deepEqual(f.olcekle(800, 600), { w: 800, h: 600 }, 'küçük görüntü büyütülmez');
  assert.deepEqual(f.olcekle(1080, 1920, 240), { w: 135, h: 240 });
  assert.equal(f.fotoZamani([], '2026-11-30'), true, 'hiç fotoğraf yoksa ilk set zamanı');
  assert.equal(f.fotoZamani([{ t: '2026-11-20' }], '2026-11-30'), false);
  assert.equal(f.fotoZamani([{ t: '2026-11-01' }, { t: '2026-11-16' }], '2026-11-30'), true, 'son setten 14 gün');
  const s = f.setler([
    { id: 'b', t: '2026-11-16', aci: 'on', zaman: 3 },
    { id: 'a', t: '2026-11-02', aci: 'on', zaman: 1 },
    { id: 'c', t: '2026-11-02', aci: 'yan', zaman: 2 },
    { id: 'd', t: '2026-11-16', aci: 'on', zaman: 4 },
  ]);
  assert.deepEqual(s.map((x) => x.t), ['2026-11-02', '2026-11-16']);
  assert.equal(s[1].acilar.on.id, 'd', 'aynı gün aynı açıda son çekilen geçerli');
  assert.equal(s[0].acilar.yan.id, 'c');
  assert.equal(f.boyutYaz(2.5 * 1048576), '2,5 MB');
  const { readFileSync } = await import('node:fs');
  for (const d of ['js/foto.js', 'js/fotoEkran.js']) {
    const k = readFileSync(new URL('../' + d, import.meta.url), 'utf8');
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(k), `${d} ağ API'si kullanmamalı`);
  }
});

test('tarif kütüphanesi: en az 120 tarif, tüm malzemeler veritabanında, değerler hesaplayıcıdan', async () => {
  const T = await import('../js/tarifler.js');
  const { FOODS } = await import('../js/foods.js');
  const { tarifHesapla } = await import('../js/tarif.js');
  const ids = new Set(FOODS.map((f) => f.id));
  const tarifSay = T.anaTarifler().length;
  assert.ok(tarifSay >= 120, `tarif sayısı ${tarifSay}`);
  for (const t of T.tarifler()) {
    for (const x of t.malzemeler) assert.ok(ids.has(x.fid), `${t.id}: ${x.fid} yok`);
    assert.deepEqual(t.deger, tarifHesapla({ malzemeler: t.malzemeler, porsiyon: t.porsiyon }).porsiyonDeger);
    assert.ok(t.deger.k > 0 && t.ogun.length, t.id);
  }
  for (const e of ['hizli', 'protein', 'tencere', 'ise', 'misafir']) assert.ok(T.tarifler().filter((t) => t.etiket.includes(e)).length >= 5, e);
  const k = T.tarifKalemi('menemen', 1.5);
  assert.equal(k.k, Math.round(T.tarifBul('menemen').deger.k * 1.5));
  assert.equal(k.por, '1 porsiyon');
});

test('haftalık menü: otomatik plan 7 günün hepsinde hedefe ±%5 uyar', async () => {
  const T = await import('../js/tarifler.js');
  assert.equal(T.haftaBasi('2026-12-03'), '2026-11-30', 'perşembe → pazartesi');
  assert.equal(T.haftaBasi('2026-12-06'), '2026-11-30', 'pazar → pazartesi');
  assert.equal(T.haftaBasi('2026-11-30'), '2026-11-30');
  for (const hedef of [1200, 1500, 1800, 2318, 2700, 3200]) for (const tohum of [0, 1, 2, 3]) {
    const g = T.otomatikDoldur('2026-11-30', hedef, tohum);
    assert.equal(Object.keys(g).length, 7);
    for (const [a, gun] of Object.entries(g)) {
      const k = T.gunKcal(gun);
      assert.ok(Math.abs(k - hedef) <= hedef * 0.05, `${hedef} kcal, tohum ${tohum}, ${a}: ${Math.round(k)}`);
      for (const o of T.PLAN_OGUNLER) assert.ok(gun[o].length >= 1, `${a} ${o} boş`);
    }
    const anaYemekler = Object.values(g).flatMap((x) => [x.ogle[0].t, x.aksam[0].t]);
    assert.equal(new Set(anaYemekler).size, 14, 'hafta içinde ana yemek tekrar etmez');
  }
  assert.deepEqual(T.otomatikDoldur('2026-11-30', 2000, 5), T.otomatikDoldur('2026-11-30', 2000, 5), 'aynı tohum aynı plan');
});

test('alışveriş listesi: miktarlar porsiyona göre toplanır, reyonlara ayrılır', async () => {
  const T = await import('../js/tarifler.js');
  const gunler = {
    '2026-11-30': { kahvalti: [{ t: 'menemen', m: 1 }] },
    '2026-12-01': { kahvalti: [{ t: 'menemen', m: 2 }], ogle: [{ t: 'coban-salata', m: 1 }, { t: 'yan-ekmek', m: 2 }] },
  };
  const top = T.malzemeToplami(gunler);
  // menemen 2 porsiyonluk: 360 g domates → porsiyon başı 180; çoban salata 2 porsiyonluk: 240 g → 120
  assert.equal(top.domates, 180 + 360 + 120);
  assert.equal(top['haslanmis-yumurta'], 100 + 200);
  assert.equal(top['tam-bugday-ekmek'], 60);
  assert.equal(T.malzemeToplami(gunler, ['2026-11-30']).domates, 180, 'yalnızca seçilen günler');
  const liste = T.alisverisListesi(gunler);
  const manav = liste.find((r) => r.id === 'manav');
  const dom = manav.kalemler.find((k) => k.fid === 'domates');
  assert.equal(dom.g, 660);
  assert.equal(dom.metin, '6 adet (~660 g)');
  assert.equal(liste.find((r) => r.id === 'sut').kalemler[0].metin, '6 adet (~300 g)', 'yumurta adetle');
  assert.ok(liste.find((r) => r.id === 'diger').kalemler.some((k) => k.fid === 'zeytinyagi' && /tatlı kaşığı|yemek kaşığı/.test(k.metin)));
  assert.equal(T.miktarYaz('bulgur-cig', 1234), '1,25 kg');
  assert.equal(T.miktarYaz('lor-yagsiz', 83), '90 g');
  const metin = T.alisverisMetni(liste, { domates: true });
  assert.ok(metin.includes('Manav') && !metin.includes('Domates'), 'işaretlenen paylaşılan metne girmez');
});

test('takas: yüksek kalorili kayda hafif seçenek, haftalık kazanç', async () => {
  const tk = await import('../js/takas.js');
  const { besinDeger } = calc;
  const { FOODS } = await import('../js/foods.js');
  const b = (id) => FOODS.find((f) => f.id === id);
  const kalem = (id, g) => ({ id: 'x' + id, fid: id, ad: b(id).ad, g, ...besinDeger(b(id), g) });
  const kola = tk.takasBul(kalem('kola', 330));
  assert.equal(kola.yerine.id, 'soda');
  assert.equal(kola.kazanc, 139);
  assert.equal(tk.takasBul(kalem('baklava', 35)), null, 'tek dilim baklava sütlaçtan hafif: öneri yok');
  assert.equal(tk.takasBul(kalem('baklava', 105)).yerine.id, 'sutlac');
  assert.equal(tk.takasBul(kalem('cay-sekerli', 100)), null, 'küçük kazanç gösterilmez');
  assert.ok(tk.takasBul(kalem('beyaz-ekmek', 75)).kural.lif, 'beyaz ekmek: lif gerekçesi');
  assert.equal(tk.takasBul({ ...kalem('kola', 330), takasYok: true }), null);
  sifirla();
  const bugun = anahtar();
  store.guncelle(() => { gun(bugun).ogun.ogle.push(kalem('patates-kizartmasi', 120), kalem('kola', 330)); });
  const en = tk.ogunTakasi(gun(bugun).ogun.ogle);
  assert.equal(en.kalem.fid, 'patates-kizartmasi', 'en kazançlı takas gösterilir (kızartma ~218 kcal > kola 139)');
  tk.takasUygula(bugun, 'ogle', 'xkola');
  tk.takasUygula(bugun, 'ogle', 'xpatates-kizartmasi');
  const ogle = store.get().gunler[bugun].ogun.ogle;
  assert.deepEqual(ogle.map((x) => x.fid), ['firin-patates', 'soda']);
  assert.equal(tk.haftalikTakas(bugun).kcal, 139 + (Math.round(b('patates-kizartmasi').k * 1.2) - Math.round(b('firin-patates').k * 1.2)));
  assert.equal(tk.haftalikTakas(gunEkle(bugun, 7)).kcal, 0, 'gelecek hafta sıfırdan');
});

test('pazar günü hazırlık görevi', async () => {
  const { rutinGorevleri } = await import('../js/content.js');
  assert.ok(rutinGorevleri(20, 0).gorevler.some((g) => g.id === 'hazirlik'));
  assert.ok(!rutinGorevleri(20, 3).gorevler.some((g) => g.id === 'hazirlik'));
  assert.equal(rutinGorevleri(15, 0, { olcuGunu: true }).baslik, 'Ölçü günü', 'ölçü günü öncelikli (Sıra 9: gün calc.js olcuGunuMu)');
});

test('koç: ara öğün içgörüsü 7 günlük veriden önce gizli, sonra en sık neden ve saat dilimi', async () => {
  const k = await import('../js/koc.js');
  sifirla();
  const bugun = anahtar();
  const ara = (t, kcal, neden, saat) => store.guncelle(() => { gun(t).ogun.ara.push({ id: 'a' + t + kcal + saat, fid: null, ad: 'Atıştırmalık', g: 0, por: 'hızlı', mik: 1, k: kcal, p: 0, c: 0, f: 0, l: 0, s: 0, neden, saat }); });
  for (let i = 0; i < 5; i++) ara(gunEkle(bugun, -i), 300, i < 3 ? 'sikilma' : 'stres', 22);
  assert.equal(k.veriGunu(bugun), 5);
  assert.equal(k.haftalikIcgoru(bugun), null, '7 günden az veri: içgörü yok');
  ara(gunEkle(bugun, -6), 200, 'aclik', 10);
  assert.equal(k.veriGunu(bugun), 7);
  const ic = k.haftalikIcgoru(bugun);
  assert.ok(ic);
  assert.equal(ic.kcal, 1700);
  assert.equal(ic.enSik.id, 'sikilma');
  assert.equal(ic.enDilim.id, 'gece');
  assert.match(ic.cumleler[0], /1\.700 kcal.*sıkılma.*21:00 sonrası/);
  // Neden bekleyen: bugünün etiketsiz son ara öğünü
  store.guncelle(() => { gun(bugun).ogun.ara.push({ id: 'yeni', ad: 'Bisküvi', k: 120 }); });
  assert.equal(k.nedenBekleyen(bugun).id, 'yeni');
  k.nedenKaydet(bugun, 'ara', 'yeni', { neden: 'stres', aclik: 9 });
  assert.equal(k.nedenBekleyen(bugun), null);
  assert.equal(k.aclikUyarisi(bugun), true, 'açlık 8+');
});

test('koç: eğer–o zaman planları güne, saate ve duyguya göre', async () => {
  const k = await import('../js/koc.js');
  sifirla();
  const a = '2026-12-02'; // çarşamba
  k.egerKaydet({ eger: 'ofiste pasta olursa', o: 'yarım dilim alırım', gunler: [3], saat: '15:00' });
  k.egerKaydet({ eger: 'akşam canım tatlı çekerse', o: 'meyve yerim', gunler: [], saat: '' });
  k.egerKaydet({ eger: 'stres olursam', o: '5 dakika yürürüm', gunler: [], saat: '', neden: 'stres' });
  const saat = (h, m = 0) => new Date(2026, 11, 2, h, m);
  assert.deepEqual(k.bugunkuPlanlar(a, saat(10)).map((p) => p.o), ['meyve yerim'], 'saatten 1 saat öncesine kadar görünmez');
  assert.equal(k.bugunkuPlanlar(a, saat(14, 30)).length, 2);
  assert.equal(k.bugunkuPlanlar('2026-12-03', saat(15)).length, 1, 'perşembe: yalnızca her günkü');
  assert.equal(k.nedenPlanlari('stres')[0].o, '5 dakika yürürüm');
  k.egerGizle(a, k.egerPlanlari()[1].id);
  assert.equal(k.bugunkuPlanlar(a, saat(14, 30)).length, 1, 'bugün tamam denilen gizlenir');
  const { bildirimPlani } = await import('../js/bildirim.js');
  const pl = bildirimPlani(new Date(2026, 11, 2, 8), 7);
  const ilgili = pl.filter((x) => Math.floor(x.id / 100) === 7);
  assert.equal(ilgili.length, 1, 'yalnızca saatli plan bildirimi (çarşamba 15:00)');
  assert.equal(ilgili[0].zaman.getHours(), 15);
});

test('koç: gerçekçi beklenti aralığı ve plato', async () => {
  const k = await import('../js/koc.js');
  sifirla();
  const bugun = anahtar();
  // 5 hafta: haftalık kayıp 1,2 / 0,4 / 0,8 / 0,6 / 0,9 kg (yeniden eskiye son 4 hafta değişken)
  const kayip = [0.9, 0.6, 0.8, 0.4, 1.2];
  const tarti = [];
  let kg = 114;
  for (let d = 35; d >= 0; d--) {
    const hafta = Math.floor(d / 7);
    kg -= (kayip[Math.min(4, hafta)] || 0.8) / 7;
    tarti.push({ t: gunEkle(bugun, -d), kg: Math.round(kg * 10) / 10 });
  }
  store.guncelle((s) => { s.tarti = tarti; s.profil.hedefKilo = 88; });
  const b = k.beklentiAraligi(bugun);
  assert.ok(!b.yetersiz && b.hafta === 4);
  assert.ok(b.iyimser.hiz > b.kotumser.hiz, 'aralık var');
  assert.ok(b.iyimser.tarih < b.kotumser.tarih, 'iyimser tarih önce');
  assert.ok(b.iyimser.hiz <= b.ortHiz * 1.5 + 1e-9);
  assert.equal(k.plato(bugun), null, 'kilo düşüyor: plato yok');
  assert.equal(k.suAciklamasi(bugun), null, 'ilk 2 hafta geçti');
  // Ardından 30 gün düz (EMA trendi gecikmeyle düzleşir)
  store.guncelle((s) => { const son = s.tarti[s.tarti.length - 1].kg; const t0 = s.tarti.length; s.tarti = s.tarti.map((x) => ({ ...x, t: gunEkle(x.t, -30) })); for (let i = 1; i <= 30; i++) s.tarti.push({ t: gunEkle(bugun, i - 30), kg: son + (i % 2 ? 0.3 : -0.3) }); assert.equal(s.tarti.length, t0 + 30); });
  const p = k.plato(bugun);
  assert.ok(p, 'trend 14 gün düz: plato');
  assert.ok(Math.abs(p.degisim) < 0.25);
  store.guncelle((s) => { s.profil.mod = 'bakim'; });
  assert.equal(k.plato(bugun), null, 'bakım modunda plato uyarısı yok');
  // Kısa veri: yetersiz ve su açıklaması
  store.guncelle((s) => { s.profil.mod = undefined; s.tarti = [{ t: gunEkle(bugun, -5), kg: 114 }, { t: bugun, kg: 111.6 }]; });
  assert.equal(k.beklentiAraligi(bugun).yetersiz, true);
  assert.match(k.suAciklamasi(bugun).metin, /su ve glikojen/);
  assert.equal(k.plato(bugun), null);
});

test('modlar: bakıma kademeli geçiş, diyet molası ve dönüş; hedef kalori geçişi', async () => {
  const m = await import('../js/mod.js');
  sifirla({ uyarlanabilir: false });
  const bugun = anahtar();
  const kayip = calc.plan();
  assert.equal(kayip.mod.mod, 'kayip');
  const tdee = kayip.tdee;
  const acikK = Math.min((114 * 0.75 * 7700) / 100 / 7, 1000, tdee * 0.3);
  yakin(kayip.hedef, Math.round((tdee - acikK) / 10) * 10, 0, 'kilo verme hedefi');
  // Bakım: 3 haftada açık kapanır (1/3, 2/3, tamamı)
  m.bakimaGec(bugun, { hafta: 3, kilo: 96 });
  const h1 = calc.plan().hedef;
  yakin(h1, Math.round((tdee - acikK * (2 / 3)) / 10) * 10, 0, '1. hafta');
  store.guncelle((s) => { s.profil.modBaslangic = gunEkle(bugun, -7); });
  const h2 = calc.plan().hedef;
  yakin(h2, Math.round((tdee - acikK / 3) / 10) * 10, 0, '2. hafta');
  store.guncelle((s) => { s.profil.modBaslangic = gunEkle(bugun, -14); });
  const h3 = calc.plan().hedef;
  yakin(h3, Math.round(tdee / 10) * 10, 0, '3. hafta: harcama');
  assert.ok(kayip.hedef < h1 && h1 < h2 && h2 < h3, 'kademeli artış');
  store.guncelle((s) => { s.profil.modBaslangic = gunEkle(bugun, -60); });
  assert.equal(calc.plan().hedef, h3, 'geçiş sonrası harcamada kalır');
  // Diyet molası: harcama kadar; bitince kilo vermeye döner
  m.kayibaDon(bugun);
  assert.equal(calc.plan().hedef, kayip.hedef);
  const bit = m.molaBaslat(bugun, 2);
  assert.equal(bit, gunEkle(bugun, 13));
  assert.equal(calc.plan().hedef, Math.round(tdee / 10) * 10, 'molada açık yok');
  assert.equal(m.modDurumu(store.get().profil, gunEkle(bugun, 14)).mod, 'kayip', 'mola bitince kendiliğinden kilo verme');
  store.guncelle((s) => { s.profil.modBaslangic = gunEkle(bugun, -14); s.profil.modBitis = gunEkle(bugun, -1); });
  assert.equal(calc.plan().hedef, kayip.hedef);
  // Güvenlik tabanı modlarda da korunur
  sifirla({ uyarlanabilir: false, cinsiyet: 'k', kilo: 55, boy: 155, yas: 60, hedefKilo: 50, aktivite: 1.2 });
  m.bakimaGec(anahtar());
  assert.ok(calc.plan().hedef >= 1200);
});

test('modlar: geçişler geçmiş kayıtları değiştirmez; öneriler', async () => {
  const m = await import('../js/mod.js');
  sifirla({ uyarlanabilir: false });
  const bugun = anahtar();
  store.guncelle((s) => {
    for (let i = 0; i < 90; i++) s.tarti.push({ t: gunEkle(bugun, -90 + i), kg: 110 - i * 0.05 });
    gun(gunEkle(bugun, -3)).ogun.ogle.push({ id: 'x', ad: 'Pilav', k: 300, p: 5, c: 60, f: 4 });
    s.olcum = [{ t: gunEkle(bugun, -30), bel: 110 }];
    s.program.baslangic = gunEkle(bugun, -90);
  });
  const once = JSON.stringify({ g: store.get().gunler, t: store.get().tarti, o: store.get().olcum });
  assert.ok(m.molaOnerisi(store.get(), bugun), '12 hafta sonra mola önerisi');
  m.molaBaslat(bugun, 1);
  assert.equal(m.molaOnerisi(store.get(), bugun), false);
  m.kayibaDon(bugun);
  assert.equal(m.molaOnerisi(store.get(), bugun), false, 'yeni dönem başladı');
  store.guncelle((s) => { s.profil.hedefKilo = 106; });
  assert.ok(m.bakimOnerisi(store.get()), 'trend hedefin altında: bakım önerisi');
  m.bakimaGec(bugun);
  assert.equal(m.bakimOnerisi(store.get()), false);
  assert.equal(m.geriKazanim(store.get()), null);
  store.guncelle((s) => { for (let i = 1; i <= 40; i++) s.tarti.push({ t: gunEkle(bugun, i), kg: 108.5 }); });
  assert.ok(m.geriKazanim(store.get(), null, gunEkle(bugun, 40)).fark >= 2, '+2 kg erken uyarı');
  store.guncelle((s) => { s.tarti = s.tarti.slice(0, 90); });
  assert.equal(JSON.stringify({ g: store.get().gunler, t: store.get().tarti, o: store.get().olcum }), once, 'kayıtlar aynı');
  // Bakım rutini: tartı haftada bir, ölçü ayda bir
  const { rutinGorevleri } = await import('../js/content.js');
  const id = (r) => r.gorevler.map((g) => g.id);
  assert.ok(id(rutinGorevleri(100, 1, { bakim: true, ayinGunu: 9 })).includes('tarti'));
  assert.ok(!id(rutinGorevleri(100, 3, { bakim: true, ayinGunu: 9 })).includes('tarti'));
  assert.ok(id(rutinGorevleri(100, 3, { bakim: true, ayinGunu: 1 })).includes('olcu'));
});

test('Ramazan modu: öğün adları, dağılım, su ve bildirim saatleri', async () => {
  const m = await import('../js/mod.js');
  const { OGUNLER, ramazanMi } = await import('../js/store.js');
  const { bildirimPlani } = await import('../js/bildirim.js');
  sifirla();
  const bugun = anahtar();
  assert.equal(ramazanMi(bugun), false);
  assert.equal(OGUNLER[0].ad, 'Kahvaltı');
  store.guncelle((s) => { s.profil.ramazan = { acik: true, bas: gunEkle(bugun, -2), bit: gunEkle(bugun, 27), sahur: '05:45', iftar: '18:30' }; });
  assert.equal(ramazanMi(bugun), true);
  assert.equal(ramazanMi(gunEkle(bugun, 28)), false);
  assert.deepEqual(OGUNLER.map((o) => o.ad), ['Sahur', 'Öğle', 'İftar', 'Ara öğün']);
  assert.deepEqual(calc.ogunDagilimi(), m.RAMAZAN_DAGILIM);
  assert.equal(Object.values(m.RAMAZAN_DAGILIM).reduce((a, b) => a + b, 0), 100);
  assert.equal(m.ramazanSuOrani(14), null, 'oruçta su uyarısı yok');
  assert.equal(m.ramazanSuOrani(18.5), 0);
  assert.ok(m.ramazanSuOrani(23) > 0.5 && m.ramazanSuOrani(23) <= 0.7);
  assert.equal(m.ramazanOgunu(4.5), 'kahvalti');
  assert.equal(m.ramazanOgunu(19), 'aksam');
  assert.equal(m.ramazanOgunu(22), 'ara');
  const sa = m.ramazanSaatleri();
  assert.equal(sa.tarti, '18:00');
  assert.ok(sa.su.every((h) => h >= '19:00' || h <= '05:45'), 'su hatırlatmaları iftar–sahur arasında');
  const pl = bildirimPlani(new Date(`${gunEkle(bugun, 1)}T00:30`), 1);
  assert.ok(!pl.some((x) => Math.floor(x.id / 100) === 2), 'öğle hatırlatması yok');
  const tarti = pl.find((x) => Math.floor(x.id / 100) === 1);
  assert.equal(`${tarti.zaman.getHours()}:${tarti.zaman.getMinutes()}`, '18:0', 'tartı iftardan önce');
  assert.ok(pl.filter((x) => Math.floor(x.id / 100) === 6).every((x) => x.zaman.getHours() >= 19 || x.zaman.getHours() <= 5));
  store.guncelle((s) => { s.profil.ramazan.acik = false; });
  assert.equal(OGUNLER[2].ad, 'Akşam', 'mod kapanınca eski adlar; kayıtlar aynı anahtarlarda');
});

test('CSV: UTF-8 BOM, noktalı virgül, ondalık virgül, kaçış', async () => {
  const r = await import('../js/rapor.js');
  const m = r.csvYap([['Tarih', 'Kilo'], ['2026-11-30', 118.45], ['not; "tırnak"', null]]);
  assert.ok(m.startsWith('﻿'), 'BOM');
  assert.equal(m, '﻿Tarih;Kilo\r\n2026-11-30;118,45\r\n"not; ""tırnak""";\r\n');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => {
    s.tarti = [{ t: gunEkle(bugun, -1), kg: 114.2 }, { t: bugun, kg: 113.8 }];
    s.olcum = [{ t: bugun, bel: 118.5, boyun: 44 }];
    gun(bugun).ogun.ogle.push({ id: 'a', ad: 'Mercimek çorbası', k: 175, p: 9, c: 25, f: 4, l: 6, s: 600 });
    s.saglikVeri = { tansiyon: [{ t: bugun, buyuk: 132, kucuk: 84, nabiz: 72 }], tahlil: [{ t: bugun, ldl: 142, hba1c: 5.8 }] };
  });
  const d = r.csvDosyalari();
  assert.deepEqual(Object.keys(d), ['kiloa-tarti.csv', 'kiloa-olculer.csv', 'kiloa-gunluk.csv', 'kiloa-saglik.csv', 'kiloa-giysi-olculeri.csv']);
  const satir = (ad) => d[ad].replace('﻿', '').trim().split('\r\n');
  assert.equal(satir('kiloa-tarti.csv').length, 3);
  assert.match(satir('kiloa-tarti.csv')[2], /^\d{4}-\d\d-\d\d;113,8;/);
  assert.ok(satir('kiloa-olculer.csv')[1].includes(';118,5;'));
  assert.match(satir('kiloa-gunluk.csv')[1], new RegExp(`^${bugun};175;9;25;4;6;600;`));
  const sg = satir('kiloa-saglik.csv');
  assert.ok(sg.some((x) => x.includes('Tansiyon;132/84;mmHg;nabız 72')));
  assert.ok(sg.some((x) => x.includes('LDL kolesterol;142;mg/dL;Sınırda yüksek')));
  assert.ok(sg.some((x) => x.includes('HbA1c;5,8;%;Prediyabet')));
});

test('rapor: dönem özeti doğru, tek sayfa HTML', async () => {
  const r = await import('../js/rapor.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => {
    for (let i = 0; i < 60; i++) s.tarti.push({ t: gunEkle(bugun, -59 + i), kg: 114 - i * 0.1 });
    s.olcum = [{ t: gunEkle(bugun, -50), bel: 122, boyun: 45 }, { t: gunEkle(bugun, -20), bel: 119 }, { t: gunEkle(bugun, -2), bel: 117, boyun: 44 }];
    for (let i = 0; i < 10; i++) { const g = gun(gunEkle(bugun, -i)); g.ogun.kahvalti.push({ id: 'k' + i, ad: 'x', k: 600, p: 30, c: 60, f: 20, l: 8, s: 900 }); g.ogun.ogle.push({ id: 'o' + i, ad: 'y', k: 700, p: 40, c: 70, f: 20, l: 10, s: 1000 }); g.ogun.aksam.push({ id: 'a' + i, ad: 'z', k: 700, p: 50, c: 60, f: 20, l: 7, s: 800 }); }
    s.saglikVeri = { tansiyon: [{ t: gunEkle(bugun, -10), buyuk: 140, kucuk: 90 }, { t: gunEkle(bugun, -3), buyuk: 130, kucuk: 80 }, { t: gunEkle(bugun, -45), buyuk: 160, kucuk: 100 }], uyku: [{ t: bugun, saat: 7 }, { t: gunEkle(bugun, -1), saat: 6 }] };
  });
  const v1 = r.raporVerisi(1, bugun);
  assert.equal(v1.gunSay, 30);
  assert.equal(v1.tansiyon.sayi, 2, '45 gün önceki ölçüm 1 aylık rapora girmez');
  assert.equal(Math.round(v1.tansiyon.buyuk), 135);
  assert.equal(v1.beslenme.gun, 10);
  assert.equal(Math.round(v1.beslenme.k), 2000);
  assert.equal(Math.round(v1.beslenme.p), 120);
  assert.equal(v1.uyum.kayitGun, 10);
  assert.equal(v1.uyku, 6.5);
  const bel1 = v1.olculer.find((o) => o.id === 'bel');
  assert.deepEqual([bel1.bas, bel1.son], [119, 117], '1 ay: dönem içindeki ilk ve son bel');
  assert.ok(v1.kilo.degisim < -2.5 && v1.kilo.degisim > -3.5);
  const v3 = r.raporVerisi(3, bugun);
  assert.equal(v3.tansiyon.sayi, 3);
  assert.deepEqual([v3.olculer.find((o) => o.id === 'bel').bas, v3.olculer.find((o) => o.id === 'boyun').son], [122, 44]);
  const html = r.raporBelgesi(v1);
  assert.match(html, /@page \{ size: A4/);
  assert.match(html, /135\/85 mmHg/);
  assert.ok(!/undefined|NaN/.test(html), 'boş alan yazdırılmaz');
  sifirla();
  assert.ok(!/undefined|NaN/.test(r.raporHtml(r.raporVerisi(3))), 'veri yokken de düzgün');
});

test('veri göçü: 1.0 yedeği yüklenir, kayıtlar aynen kalır, yeni alanlar tamamlanır', async () => {
  const { readFileSync } = await import('node:fs');
  const { SURUM_VERI, goc } = await import('../js/store.js');
  const metin = readFileSync(new URL('./fixtures/yedek-1.0.json', import.meta.url), 'utf8');
  const eski = JSON.parse(metin).veri;
  assert.equal(SURUM_VERI, 3);
  sifirla();
  store.iceAktar(metin);
  const s = store.get();
  assert.equal(s.v, 3);
  assert.deepEqual(s.gunler, eski.gunler, 'öğün, su, hareket, adım aynı');
  assert.deepEqual(s.tarti, eski.tarti);
  assert.deepEqual(s.olcum, eski.olcum);
  assert.equal(s.program.aktif, true);
  assert.equal(s.program.baslangic, '2026-10-01', 'program eski başlangıçtan: rutin görevlere geçer');
  assert.equal(s.profil.mod, 'kayip');
  assert.equal(s.profil.tema, undefined, 'tema seçilmemiş: koyu');
  // Yeni modüller eski veriyle çalışır
  const pl = calc.plan();
  assert.ok(pl.hedef >= 1500);
  assert.equal(calc.gunToplam('2026-10-01').k, 155 + 175 + 650);
  const { gununGorevleri } = await import('../js/program.js');
  assert.equal(gununGorevleri(anahtar()).rutin, true);
  const koc = await import('../js/koc.js');
  koc.haftalikIcgoru(anahtar()); koc.beklentiAraligi(anahtar()); koc.plato(anahtar());
  const r = await import('../js/rapor.js');
  assert.ok(Object.values(r.csvDosyalari()).every((m) => m.startsWith('﻿')));
  assert.ok(!/undefined|NaN/.test(r.raporHtml(r.raporVerisi(3, '2026-10-05'))));
  // Göç idempotent: v2 veri değişmez
  const v2 = JSON.parse(JSON.stringify(store.get()));
  assert.deepEqual(goc(JSON.parse(JSON.stringify(v2))), v2);
});

test('tuz: tarifler tuzu içerir, hesaplayıcı tuz adımı sodyuma girer', async () => {
  const T = await import('../js/tarifler.js');
  const { tarifHesapla, TUZ_CK } = await import('../js/tarif.js');
  const sote = T.tarifBul('tavuk-sote');
  assert.ok(sote.malzemeler.some((x) => x.fid === 'tuz'), 'tarifte tuz malzemesi');
  assert.ok(sote.deger.s > 250 && sote.deger.s < 700, `porsiyon sodyumu gerçekçi: ${sote.deger.s}`);
  for (const t of T.tarifler().filter((x) => x.tur === 'ana')) assert.ok(T.TARIF_TUZ[t.id] > 0, `${t.id} tuzsuz`);
  assert.equal(T.malzemeToplami({ a: { aksam: [{ t: 'tavuk-sote', m: 1 }] } }).tuz, undefined, 'tuz alışveriş listesine girmez');
  const tarif = { malzemeler: [{ fid: 'tavuk-gogsu-cig', g: 500 }], porsiyon: 4 };
  const tuzsuz = tarifHesapla(tarif).porsiyonDeger.s;
  const tuzlu = tarifHesapla({ ...tarif, tuz: 1 }).porsiyonDeger.s;
  assert.equal(TUZ_CK, 3);
  assert.ok(Math.abs(tuzlu - tuzsuz - (3 * 387.58) / 4) < 2, '1 çay kaşığı ≈ 3 g tuz ≈ 1.160 mg sodyum, porsiyona bölünür');
});

test('tuz: 16 hazır menü her hedefte sodyum sınırında (hedefin %125i), kalori ±%5', async () => {
  const M = await import('../js/menuler.js');
  sifirla();
  const p = store.get().profil;
  for (const [tansiyon, hedefler] of [[false, [1200, 1500, 1800, 2100, 2318, 2600, 3000]], [true, [1200, 1500, 2000, 2318, 2600]]]) {
    const pp = { ...p, saglik: { tansiyon } };
    const sinir = calc.gunlukSodyumSiniri(pp);
    assert.equal(sinir, tansiyon ? 1875 : 2500);
    for (const h of hedefler) for (const m of M.MENULER) {
      const o = M.menuOlcekle(m, h, pp);
      assert.ok(o.sodyum <= sinir, `${m.id} ${h} kcal${tansiyon ? ' (tansiyon)' : ''}: ${Math.round(o.sodyum)} > ${sinir} mg`);
      if (h >= 1500 && h <= 2600) assert.ok(Math.abs(o.toplam - h) <= h * 0.05, `${m.id} ${h}: ${Math.round(o.toplam)} kcal`);
      for (const l of Object.values(o.ogunler)) for (const x of l.liste) assert.ok(x.mik > 0 && Number.isFinite(x.s));
    }
  }
  // Dışarıda yenen öğünde "az tuzlu pişir" önerilmez
  const keb = M.menuOlcekle(M.MENULER.find((m) => m.id === 'kebapci'), 2318, p);
  assert.ok(keb.ogunler.aksam.liste.every((x) => !x.azTuz), 'kebapçı akşamı dışarıda');
  // Az tuzlu kalem kayda adıyla ve düşük sodyumla geçer
  const ev = M.menuOlcekle(M.MENULER.find((m) => m.id === 'klasik-ev'), 2318, p);
  const az = Object.values(ev.ogunler).flatMap((v) => v.liste).find((x) => x.azTuz);
  assert.ok(az && /az tuzlu\)$/.test(az.ad) && !/\) \(/.test(az.ad), az?.ad);
  assert.ok(ev.tuzNotlari.length <= 4, 'notlar özet');
  assert.ok(ev.tuzNotlari.some((n) => /tuzu yarıya/.test(n)));
});

test('tuz: otomatik haftalık plan 500+ günde kaloride ±%5 ve sodyum sınırında', async () => {
  const T = await import('../js/tarifler.js');
  let gunSay = 0;
  for (const [naHedef, hedefler] of [[2000, [1200, 1500, 1800, 2100, 2318, 2600, 3000]], [1500, [1500, 2000, 2318, 2800]]]) {
    const sinir = T.sodyumSiniri(naHedef);
    for (const h of hedefler) for (let w = 0; w < 7; w++) {
      const g = T.otomatikDoldur(gunEkle('2026-11-30', w * 7), h, w, sinir);
      for (const [a, gun] of Object.entries(g)) {
        gunSay++;
        assert.ok(Math.abs(T.gunKcal(gun) - h) <= h * 0.05, `${h} kcal ${a}: ${Math.round(T.gunKcal(gun))}`);
        assert.ok(T.gunNa(gun) <= sinir, `${h} kcal ${a}: sodyum ${Math.round(T.gunNa(gun))} > ${sinir}`);
      }
    }
  }
  assert.ok(gunSay >= 500, `${gunSay} gün`);
});

test('tuz: Bugün notu için en tuzlu iki kalem (sayaç dahil)', async () => {
  sifirla();
  const a = anahtar();
  store.guncelle(() => {
    const g = gun(a);
    g.ogun.ogle.push({ id: '1', ad: 'Mercimek çorbası (kase)', k: 175, s: 820 }, { id: '2', ad: 'Beyaz peynir', k: 80, s: 500 }, { id: '3', ad: 'Elma', k: 90, s: 2 });
    g.sayac = { ekmek: { 'beyaz-ekmek': 6 } };
  });
  const l = calc.enTuzlular(a);
  assert.equal(l.length, 2);
  assert.equal(l[0].ad, 'Mercimek çorbası');
  assert.equal(l[0].s, 820);
  assert.match(l[1].ad, /ekmek \(6 dilim\)/i, 'ekmek sayacı da sayılır');
});

test('ilk yükleme: index.html modulepreload listesi = app.js statik içe aktarma ağacı; ağır ekranlar dışarıda', async () => {
  const { readFileSync } = await import('node:fs');
  const { resolve, dirname, relative, sep } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const agac = new Set();
  const gez = (f) => {
    if (agac.has(f)) return;
    agac.add(f);
    for (const m of readFileSync(f, 'utf8').matchAll(/^import [^'"]*from '([^']+)'|^import '([^']+)'/gm)) gez(resolve(dirname(f), m[1] || m[2]));
  };
  gez(resolve(kok, 'js/app.js'));
  const statik = [...agac].map((f) => relative(kok, f).split(sep).join('/')).sort();
  const html = readFileSync(resolve(kok, 'index.html'), 'utf8');
  const onyukle = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => m[1]).sort();
  assert.deepEqual(onyukle, statik, 'modulepreload listesi güncel değil');
  for (const agir of ['js/tarifler.js', 'js/dersler.js', 'js/menuler.js', 'js/haftalikEkran.js', 'js/fotoEkran.js', 'js/foto.js', 'js/saglikEkran.js', 'js/rapor.js', 'js/raporEkran.js', 'js/antrenmanEkran.js', 'js/views/ogunler.js', 'js/views/vucut.js', 'js/views/daha.js', 'js/views/kurulum.js']) {
    assert.ok(!statik.includes(agir), `${agir} ilk yüklemede olmamalı`);
  }
  // 119/plan: Bugün kartı için js/plan.js (çekirdek, DOM yok) ilk yüklemede; ekranlar (js/views/plan.js) tembel
  // Üyelik: js/bolme.js (2 KB) kaydın adını belirler, store.js'ten önce gelmek zorunda; gerisi tembel
  // 1206: js/yemekAd.js kısalan yemek adlarının eskilerini tutar; yazıdan tanıma (ayristir.js) onsuz çalışmaz
  assert.ok(statik.length <= 33, `ilk yükleme ${statik.length} modül`);
});

test('beden asistanı: kendi tablon hazır tabloyu ezer, yedekte taşınır; geri bildirim öneriyi kaydırır', async () => {
  const E = await import('../js/bedenEkran.js');
  sifirla();
  const bugun = anahtar();
  store.guncelle((s) => { s.olcum = [{ t: bugun, gogus: 116, bel: 104 }]; });
  const hm = () => E.tumTablolar().find((t) => t.marka === 'H&M' && t.tur === 'ust' && t.cins === 'e');
  assert.equal(E.oner(hm()).beden, 'XL');
  store.guncelle((s) => { s.beden = { geribildirim: [{ marka: 'H&M', tur: 'ust', his: 'dar' }, { marka: 'H&M', tur: 'ust', his: 'dar' }] }; });
  assert.equal(E.oner(hm()).beden, 'XXL', 'iki kez dar geldi → bir üst beden (resmî H&M: 116 + 4 = 120, XXL 118–126)');
  store.guncelle((s) => { s.beden.ozel = [{ ...hm(), ozel: true, kaynak: 'Kendi tablon', bedenler: [{ ad: 'L', gogus: [100, 110] }, { ad: 'XL', gogus: [110, 124] }, { ad: '2XL', gogus: [124, 136] }] }]; });
  assert.equal(E.tumTablolar().filter((t) => t.id === 'hm-e-ust').length, 1, 'aynı kimlik: yalnızca kendi tablon');
  assert.equal(hm().ozel, true);
  assert.equal(E.oner(hm()).beden, 'XL', 'kendi tablona göre (116 + 4 = 120 → XL)');
  const yedek = store.disaAktar();
  sifirla();
  assert.ok(!E.tumTablolar().find((t) => t.id === 'hm-e-ust').ozel);
  store.iceAktar(yedek);
  assert.equal(hm().ozel, true, 'yedekten geri geldi');
  assert.ok(E.markalar().includes('Zara') && E.markalar().includes('LC Waikiki'));
});

test('koçluk kuralları: 28. gün erken yanıt (≥ %2 kutlama, < %2 kayıt doğruluğu), uyku < 6,5 sa, açlıkla mola, mola hedefi = harcama', async () => {
  const k = await import('../js/koc.js');
  const m = await import('../js/mod.js');
  const bugun = anahtar();
  const kur = (kayipKg, gunSay = 30) => {
    sifirla();
    store.guncelle((s) => {
      s.program.baslangic = gunEkle(bugun, -gunSay);
      s.profil.baslangicKilo = 114;
      s.tarti = Array.from({ length: gunSay + 1 }, (_, i) => ({ t: gunEkle(bugun, -gunSay + i), kg: +(114 - (kayipKg * i) / gunSay).toFixed(2) }));
    });
  };
  kur(4); // 30 günde 4 kg → trend ~%2,5+
  const iyi = k.erkenYanit(bugun);
  assert.ok(iyi && iyi.iyi, 'kutlama: ' + JSON.stringify(iyi));
  kur(1); // 30 günde 1 kg → < %2
  const dusuk = k.erkenYanit(bugun);
  assert.ok(dusuk && !dusuk.iyi, 'kayıt doğruluğu: ' + JSON.stringify(dusuk));
  store.guncelle((s) => { s.profil.erkenGoruldu = bugun; });
  assert.equal(k.erkenYanit(bugun), null, 'bir kez gösterilir');
  kur(4, 20);
  assert.equal(k.erkenYanit(bugun), null, '28. günden önce yok');
  kur(4, 60);
  assert.equal(k.erkenYanit(bugun), null, '42. günden sonra yok');

  sifirla();
  store.guncelle((s) => { s.saglikVeri = { uyku: Array.from({ length: 10 }, (_, i) => ({ t: gunEkle(bugun, -i), saat: 5.8, kalkis: '06:30' })) }; });
  const u = k.uykuUyarisi(bugun);
  assert.ok(u && u.ort < 6.5 && u.yatis === '23:00', JSON.stringify(u));
  store.guncelle((s) => { for (const x of s.saglikVeri.uyku) x.saat = 7.2; });
  assert.equal(k.uykuUyarisi(bugun), null, 'yeterli uyku');
  store.guncelle((s) => { s.saglikVeri.uyku = s.saglikVeri.uyku.slice(0, 5).map((x) => ({ ...x, saat: 5 })); });
  assert.equal(k.uykuUyarisi(bugun), null, 'az gece: karar yok');

  // Açlık: 8 haftadır kilo veriyor, son 3 günde açlık 8+ → mola önerisi (12 hafta dolmadan)
  sifirla({ uyarlanabilir: false });
  store.guncelle((s) => {
    s.program.baslangic = gunEkle(bugun, -56);
    for (let i = 0; i < 56; i++) s.tarti.push({ t: gunEkle(bugun, -56 + i), kg: 114 - i * 0.08 });
    s.profil.kilo = 109.5;
  });
  assert.equal(m.molaOnerisi(store.get(), bugun), false, 'açlık yokken 8. haftada öneri yok');
  store.guncelle(() => { gun(gunEkle(bugun, -1)).ogun.aksam.push({ id: 'a', ad: 'Çorba', k: 200, p: 8, c: 20, f: 6, aclik: 9 }); });
  assert.deepEqual(m.molaOnerisi(store.get(), bugun), { neden: 'aclik', hafta: 8 });
  m.molaBaslat(bugun, 2);
  const pl = calc.plan();
  assert.equal(pl.hedef, Math.round(pl.tdee / 10) * 10, 'molada hedef = harcama');
});

test('seri: kayıt günü (öğün, su ya da tartı); haftada 1 dondurma; 2 gün boşlukta biter ve dönüş kartı', () => {
  sifirla({ uyarlanabilir: false });
  const bugun = anahtar();
  const yaz = (gunler) => store.guncelle((s) => {
    s.gunler = {}; s.tarti = [];
    for (const i of gunler) gun(gunEkle(bugun, -i)).ogun.ogle.push({ id: 'x' + i, ad: 'Çorba', k: 200, p: 8, c: 20, f: 6 });
  });
  // Bugün dahil 10 gün kesintisiz
  yaz([...Array(10).keys()]);
  assert.equal(calc.seriDurumu().gun, 10);
  // Bugün henüz kayıt yok: seri dünden sayılır, bozulmaz
  yaz([1, 2, 3, 4, 5]);
  assert.equal(calc.seriDurumu().gun, 5);
  // 3 gün önce tek boş gün: dondurma ile sürer
  yaz([0, 1, 2, 4, 5, 6]);
  const d = calc.seriDurumu();
  assert.equal(d.gun, 6, JSON.stringify(d));
  assert.deepEqual(d.donduruldu, [gunEkle(bugun, -3)]);
  assert.equal(d.donus, null);
  // 2 gün üst üste boş: seri biter, dönüş kartı (önceki seri 4 gün)
  yaz([0, 3, 4, 5, 6]);
  const b = calc.seriDurumu();
  assert.equal(b.gun, 1);
  assert.deepEqual(b.donus, { sonKayit: gunEkle(bugun, -3), bosGun: 2, oncekiSeri: 4 });
  // Su ya da tartı da kayıt sayılır
  yaz([]);
  store.guncelle((s) => { gun(bugun).su = 250; s.tarti.push({ t: gunEkle(bugun, -1), kg: 110 }); });
  assert.equal(calc.seriDurumu().gun, 2);
});

test('uyku apnesi sorusu: boyun ≥ 43 (E) / ≥ 41 (K) ve BKİ ≥ 30; tek seferlik soru, evetse doktor kartı', async () => {
  const sg = await import('../js/saglik.js');
  sifirla({ uyarlanabilir: false }); // 181 cm, 114 kg: BKİ 34,8
  store.guncelle((s) => { s.olcum = [{ t: anahtar(), boyun: 42.5 }]; });
  assert.equal(sg.apneDurumu(), null, 'boyun 42,5: sorulmaz');
  store.guncelle((s) => { s.olcum.push({ t: anahtar(), boyun: 43 }); });
  assert.equal(sg.apneDurumu(), 'soru');
  store.guncelle((s) => { s.profil.apne = 'hayir'; });
  assert.equal(sg.apneDurumu(), null, 'hayır: bir daha sorulmaz');
  store.guncelle((s) => { s.profil.apne = 'evet'; });
  assert.equal(sg.apneDurumu(), 'doktor');
  store.guncelle((s) => { s.profil.apneKapandi = true; });
  assert.equal(sg.apneDurumu(), null);
  // Kadın: 41 cm eşiği; BKİ < 30 ise sorulmaz
  sifirla({ uyarlanabilir: false, cinsiyet: 'k', boy: 165, kilo: 85 });
  store.guncelle((s) => { s.olcum = [{ t: anahtar(), boyun: 41 }]; });
  assert.equal(sg.apneDurumu(), 'soru');
  store.guncelle((s) => { s.profil.kilo = 80; }); // BKİ 29,4
  assert.equal(sg.apneDurumu(), null);
});

test('hesap verme ortağı: varsayılan kapalı; metin yalnızca trend, kayıt günü ve bel (yemek yok)', async () => {
  sifirla();
  assert.ok(!store.get().profil.ortak?.acik, 'varsayılan kapalı');
  const { ortakMetni } = await import('../js/paylas.js');
  const m = ortakMetni({ aralik: '24 Kasım – 30 Kasım', trend: -0.7, kayit: 6, bel: -5.5, protein: 120, hedef: 1950 });
  assert.match(m, /trend −0,7 kg/);
  assert.ok(m.includes('kayıt tuttuğum gün 6/7'), m);
  assert.match(m, /belim başlangıçtan −5,5 cm/);
  assert.ok(!/kcal|protein|yemek|öğün|1\.950|120/.test(m), m);
});

test('adım hedefi (R3): son 7 gün ortalaması + 500, 500e yuvarlı, 3.000–10.000; veri azsa 5.000', () => {
  sifirla();
  const bugun = anahtar();
  const yaz = (l) => store.guncelle((s) => { s.gunler = {}; l.forEach((a, i) => { gun(gunEkle(bugun, -1 - i)).adim = a; }); });
  yaz([]);
  // Sıra 9 / P1-5: dönüşte kaynak ve yaşa göre üst sınır da var (program kapalı: 'ortalama')
  assert.deepEqual((({ hedef, ortalama, uyarlandi }) => ({ hedef, ortalama, uyarlandi }))(calc.adimHedefi(bugun)), { hedef: 5000, ortalama: null, uyarlandi: false });
  yaz([6000, 6400, 6200, 5800, 6100, 6300, 6200]);
  assert.equal(calc.adimHedefi(bugun).hedef, 6500);
  yaz([12000, 13000, 12500]);
  assert.equal(calc.adimHedefi(bugun).hedef, 10000);
  yaz([1000, 1200, 900]);
  assert.equal(calc.adimHedefi(bugun).hedef, 3000);
  const oz = calc.adimOzeti(bugun, 7);
  assert.equal(oz.enIyi.adim, 1200);
});

// Y3 yeterlilik kapısı (GEMINI_DEGERLENDIRME): kontrol gününden önceki 7 günde en az 4 tamamlanmış gün ve 3 tartı
// yoksa haftalık kontrolde hedef değişmez; yeterliyse en çok ±150 kcal değişir.
test('haftalık kontrol: yeterlilik kapısı (4 tamamlanmış gün, 3 tartı)', () => {
  sifirla();
  const bugun = anahtar();
  const kg = calc.kontrolGunuTarihi(bugun);
  const kur = (gunSay, tartiSay) => {
    store.guncelle((s) => {
      s.gunler = {}; s.tarti = [];
      s.kontroller = [{ t: gunEkle(kg, -7), hedef: 2200 }];
      for (let i = 1; i <= gunSay; i++) gun(gunEkle(kg, -i)).tamam = true;
      for (let i = 1; i <= tartiSay; i++) s.tarti.push({ t: gunEkle(kg, -i), kg: 114 - i * 0.1 });
      s.tarti.sort((a, b) => a.t.localeCompare(b.t));
    });
  };
  const girdi = { ham: 2000, tdee: 2900, acik: 870, taban: 1500, uyar: null };
  kur(3, 5);
  let k = calc.haftalikKontrol(girdi, bugun);
  assert.equal(k.hedef, 2200, 'az kayıtta hedef değişmez');
  assert.deepEqual(k.yetersiz, { gun: 3, tarti: 5 });
  kur(6, 2);
  k = calc.haftalikKontrol(girdi, bugun);
  assert.equal(k.hedef, 2200); assert.equal(k.yetersiz.tarti, 2);
  kur(4, 3);
  k = calc.haftalikKontrol(girdi, bugun);
  assert.equal(k.hedef, 2050, 'yeterli veride en çok −150');
  assert.equal(k.yetersiz, undefined);
  assert.deepEqual(calc.haftalikYeterlilik(kg), { gun: 4, tarti: 3, yeterli: true });
});

test('enerji günleri: her güne hafta sonu bilgisi (hs) eklenir', () => {
  sifirla();
  const b = anahtar();
  store.guncelle((s) => { s.tarti = Array.from({ length: 14 }, (_, i) => ({ t: gunEkle(b, i - 14), kg: 114 })); });
  const { gunler } = calc.enerjiGunleri(b);
  assert.equal(gunler.length, 14);
  for (const g of gunler) { const d = new Date(g.t + 'T12:00:00').getDay(); assert.equal(g.hs, d === 0 || d === 6, g.t); }
  assert.equal(gunler.filter((g) => g.hs).length, 4);
});

test('rozetler (1.20.2): 27 madalya, görselleri var; hedefi değişen rozet rafta kalır; kayıt modunda kilo rozeti yok', async () => {
  const r = await import('../js/rozet.js'); const { existsSync } = await import('node:fs');
  assert.equal(r.ROZETLER.length, 27); assert.equal(new Set(r.ROZETLER.map((x) => x.id)).size, 27);
  for (const x of r.ROZETLER) { assert.ok(existsSync(new URL(`../img/rozet/${x.id}.webp`, import.meta.url)), x.id); assert.ok(r.AILELER.some(([a]) => a === x.aile), x.id); }
  const bugun = anahtar(); sifirla({ baslangicKilo: 100, kilo: 94, hedefKilo: 90 });
  store.guncelle((s) => { s.gunler = {}; s.olcum = []; s.rozetler = {}; s.tarti = []; for (let i = 0; i < 60; i++) s.tarti.push({ t: gunEkle(bugun, i - 59), kg: 100 - i * 0.12 }); for (let i = 1; i <= 8; i++) { gun(gunEkle(bugun, -i)).adim = 13000; } });
  const al = (id) => r.rozetDurumu().find((x) => x.id === id);
  assert.equal(al('hedef-yari').kazanildi, true); assert.equal(al('hedef-tamam').kazanildi, false); assert.equal(al('adim-yuzbin').kazanildi, true);
  r.rozetKontrol(); store.guncelle((s) => { s.profil.hedefKilo = 75; }); assert.equal(al('hedef-yari').kazanildi, true, 'kazanılan rozet geri alınmaz');
  store.guncelle((s) => { s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; }); assert.equal(al('kg-5'), undefined); assert.ok(al('seri-7'));
  store.guncelle((s) => { s.profil.saglik.hamile = false; });
});
