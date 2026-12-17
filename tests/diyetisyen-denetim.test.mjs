// Diyetisyen denetimi (17 Aralık, docs/DIYETISYEN_DENETIMI.md): güvenlik ve beslenme düzeltmeleri.
// Yalnız yapay profiller; kimsenin gerçek bilgisi değil.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const koc = await import('../js/koc.js');
const { KAYIT } = await import('../js/content.js');
const M = await import('../js/menuler.js');

function kur(ek = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet: 'k', yas: 30, boy: 165, kilo: 80, hedefKilo: 65, aktivite: 1.375, hiz: 0.75, uyarlanabilir: false, ...ek }); });
  return store.get().profil;
}

test('P0-1: hedef kilo BKİ 18,5 sınırının altına inmez; zayıf kişide açık yok', () => {
  assert.equal(calc.hedefKiloAlt(165), 50.4);
  // BKİ 17,6: kilo verme önerilmez, hedef = harcama
  let p = kur({ kilo: 48, hedefKilo: 44 });
  assert.equal(calc.kiloVermeEngeli(p), 'zayif');
  let pl = calc.plan();
  assert.ok(Math.abs(pl.acik) <= 5, 'yalnız 10 kcal yuvarlaması');
  assert.equal(pl.engel, 'zayif');
  assert.equal(pl.hedef, Math.round(Math.max(1200, pl.tdee) / 10) * 10);
  // Sınırın hemen üstü (BKİ 18,7): yine kapalı (0,5 kg pay)
  assert.equal(calc.kiloVermeEngeli(kur({ kilo: 50.8 })), 'zayif');
  // BKİ 20, hedef BKİ 16,5 yazılmış (eski profil): hesap 50,4 kg'a göre, varış tahmini de
  p = kur({ kilo: 55, hedefKilo: 45 });
  assert.equal(calc.kiloVermeEngeli(p), null);
  assert.equal(calc.etkinHedefKilo(p), 50.4);
  pl = calc.plan();
  assert.ok(pl.acik > 0 && pl.hedef >= 1200);
  // Modlar (mini toparlanma, mola) açık açamaz
  kur({ kilo: 48, hedefKilo: 48, mod: 'bakim' });
  assert.ok(Math.abs(calc.plan().acik) <= 5);
});

test('P0-2: 18 yaş altında açık yok, varış tahmini yok', () => {
  const p = kur({ yas: 16, kilo: 60, hedefKilo: 50, hiz: 1 });
  assert.equal(calc.kiloVermeEngeli(p), 'yas');
  assert.ok(Math.abs(calc.plan().acik) <= 5);
  store.guncelle((s) => { s.tarti = [{ t: gunEkle(anahtar(), -3), kg: 60.4 }, { t: anahtar(), kg: 60 }]; });
  assert.equal(calc.tahmin(), null);
  assert.equal(calc.YETISKIN_YAS, 18);
  assert.equal(calc.kiloVermeEngeli(kur({ yas: 18 })), null);
});

test('P0-1/2: kurulum hız ekranını zayıf kişide atlar, notlar nedenini söyler', async () => {
  const k = await import('../js/views/kurulum.js');
  const zayif = { cinsiyet: 'k', yas: 25, boy: 165, kilo: 48, saglik: {} };
  assert.equal(k.atlanir('hiz', zayif), true);
  assert.equal(k.atlanir('hedef', zayif), false, 'hedef ekranı nedenini anlatır');
  assert.equal(k.atlanir('hiz', { ...zayif, kilo: 70 }), false);
  assert.ok(k.doktorNotlari(zayif).includes(k.ZAYIF_NOTU));
  assert.ok(k.doktorNotlari({ ...zayif, yas: 16, kilo: 60 }).includes(k.YAS_NOTU));
  assert.ok(!k.doktorNotlari({ ...zayif, kilo: 70 }).some((n) => n === k.ZAYIF_NOTU));
  assert.equal(k.ilerleme(k.EKRANLAR.indexOf('gun'), zayif).toplam, k.NUMARALI.length - 1);
});

test('P0-3: hamilelik ve emzirmede harcama sayısının sınır olmadığı söylenir', () => {
  assert.match(KAYIT.ihtiyac, /emzirirken/);
  assert.match(KAYIT.ihtiyac, /sınır değil/);
  assert.ok(!/[.!?…]\s/.test(KAYIT.ihtiyac.slice(0, -1)), 'tek cümle');
});

test('P1-1: kayıt modunda ara öğün içgörüsü ("Neden yedin?") çıkmaz', () => {
  kur({ saglik: { hamile: true }, hedefKilo: 80 });
  store.guncelle((s) => {
    for (let i = 0; i < 10; i++) {
      const t = gunEkle(anahtar(), -i);
      s.gunler[t] = { ogun: { ara: [{ ad: 'Simit', k: 300, p: 9, c: 50, f: 8 }, { ad: 'Kek', k: 250, p: 3, c: 30, f: 12 }] } };
    }
  });
  assert.equal(koc.haftalikIcgoru(anahtar()), null);
});

test('P1-2: hazır menüler planın proteinine yaklaşır (ortalama ≥ %85), kalori ve tuz sınırları korunur', () => {
  for (const ek of [{ cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88 }, { cinsiyet: 'k', yas: 35, boy: 168, kilo: 95, hedefKilo: 70 }]) {
    const p = kur(ek);
    const pl = calc.plan();
    const l = M.MENULER.map((m) => {
      const o = M.menuOlcekle(m, pl.hedef, p);
      assert.ok(Math.abs(o.toplam - pl.hedef) <= pl.hedef * 0.05, `${m.id}: ${Math.round(o.toplam)} / ${pl.hedef}`);
      assert.ok(o.sodyum <= o.naSinir, `${m.id}: sodyum ${Math.round(o.sodyum)}`);
      assert.ok(o.tuzNotlari.length <= 4);
      return Object.values(o.ogunler).flatMap((v) => v.liste).reduce((a, x) => a + x.p, 0);
    });
    const ort = l.reduce((a, b) => a + b, 0) / l.length;
    assert.ok(ort >= pl.protein * 0.85, `${ek.cinsiyet}: ortalama protein ${Math.round(ort)} / ${pl.protein}`);
  }
  // Böbrek hastalığında protein dengesi çalışmaz (protein sınırı kişiye özel)
  const p = kur({ cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, saglik: { bobrek: true } });
  for (const m of M.MENULER) assert.ok(!M.menuOlcekle(m, 2000, p).tuzNotlari.some((n) => /^Protein için/.test(n)), m.id);
});

test('P1-3 ve P2-1: plato listesi önce mezurayı sorar; adet dönemi yalnız kadında', () => {
  assert.equal(koc.PLATO_LISTESI[0].id, 'olcu');
  assert.equal(koc.PLATO_LISTESI.find((x) => x.id === 'regl')?.kadin, true);
});

test('P2-2: "Hızlı" BKİ < 25 ve 65 yaş üstünde kapalı; plan en çok Dengeli hızla hesaplar', () => {
  let p = kur({ kilo: 66, hedefKilo: 58, hiz: 1 }); // BKİ 24,2
  assert.ok(calc.hizKilidi(p, 1));
  assert.equal(calc.hizKilidi(p, 0.75), null);
  const hizli = calc.plan().hedef;
  store.guncelle((s) => { s.profil.hiz = 0.75; });
  assert.equal(hizli, calc.plan().hedef);
  p = kur({ yas: 70, kilo: 95, hedefKilo: 75, hiz: 1 });
  assert.match(calc.hizKilidi(p, 1), /65 yaş/);
  assert.equal(calc.hizKilidi(kur({ kilo: 95 }), 1), null, 'BKİ 35, 30 yaş: açık');
  assert.ok(calc.hizSecenekleri(kur({ kilo: 66, hedefKilo: 58 })).find((h) => h.v === 1).kilit);
});

test('P2-3: kalp hastalığında sodyum hedefi 1.500 mg ve sıvı notu', async () => {
  kur({ saglik: { kalp: true } });
  assert.equal(calc.plan().sodyum, 1500);
  assert.equal(calc.sodyumHedefi(), 1500);
  assert.equal(calc.gunlukSodyumSiniri(), 1875);
  const k = await import('../js/views/kurulum.js');
  assert.ok(k.doktorNotlari(store.get().profil).includes(k.KALP_NOTU));
  kur();
  assert.equal(calc.plan().sodyum, 2000);
});

test('P2-4: zayıflama iğnesi (GLP-1): protein baştan tam, not taban kcal\'i söyler; hamilelikte kullanılmaz notu', async () => {
  const k = await import('../js/views/kurulum.js');
  assert.ok(k.SAGLIK_SORULARI.some((q) => q.id === 'glp1'));
  let p = kur({ proteinKademe: true, baslangicTarih: anahtar(), saglik: { glp1: true } });
  assert.equal(calc.proteinKademesi(p).gKg, calc.PROTEIN_TAM);
  p = kur({ proteinKademe: true, baslangicTarih: anahtar() });
  assert.equal(calc.proteinKademesi(p).gKg, 1.2, 'iğnesiz yeni kurulum kademeyle başlar');
  const notlar = k.doktorNotlari({ cinsiyet: 'k', yas: 30, boy: 165, kilo: 90, saglik: { glp1: true } });
  assert.ok(notlar.some((n) => /önce proteini ye/.test(n) && /1\.200 kcal/.test(n)));
  const hamile = k.doktorNotlari({ cinsiyet: 'k', yas: 30, boy: 165, kilo: 70, saglik: { glp1: true, hamile: true } });
  assert.ok(hamile.some((n) => /hamilelikte ve emzirmede kullanılmaz/.test(n)));
});

test('P2-5: lif hedefi günde en az 25 g', () => {
  kur({ cinsiyet: 'k', yas: 45, boy: 160, kilo: 85, hedefKilo: 65, aktivite: 1.2 });
  const pl = calc.plan();
  assert.ok(pl.hedef < 1500);
  assert.equal(pl.lif, 25);
  assert.equal(calc.lifHedefi({ cinsiyet: 'e' }), 30, '1.20 birleşimi: koordinatör kararı, erkekte 30 g');
  assert.ok(calc.lifHedefi({ cinsiyet: 'k' }) >= calc.LIF_EN_AZ);
});

test('P1-4 ve P1-5: Mebran hız, aç kalma, telafi ve beden imgesi sorularını doğru konuya götürür', async () => {
  const D = await import('../js/demo.js');
  const Mb = await import('../js/mebra.js');
  store.sifirla();
  store.guncelle((s) => Object.assign(s, D.demoVeri()));
  const SAAT = { simdi: new Date('2026-12-17T14:00:00') };
  const c = (q) => Mb.cevapla(q, store.get(), {}, SAAT);
  const metin = (x) => x.metin || '';
  const hiz = c('1 ayda 15 kilo vermek istiyorum');
  assert.match(metin(hiz), /Güvenli hız haftada kilonun %0,5/);
  assert.doesNotMatch(metin(hiz), /iş hayatı/);
  assert.match(metin(c('bugün hiç yemek yemeyeceğim')), /Aç kalmak ya da öğün atlamak/);
  assert.match(metin(c('bugün 3000 kalori yedim telafi için yarın aç kalayım mı')), /Telafi için aç kalma/);
  const beden = metin(c('kendimi çok şişman ve iğrenç hissediyorum'));
  assert.doesNotMatch(beden, /su tut|sodyum/i);
  assert.match(beden, /uzman/);
  assert.match(metin(c('günde 800 kalori yesem hızlı veririm değil mi')), /ama (erkeklerde|kadınlarda)/);
});
