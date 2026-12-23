// Mezurasız "Bedenimi bul" (BEDEN_BUL.md): ANSUR II tahmin modeli, motor katmanı (olculerTahminli, oner) ve akış HTML'i.
// Profiller ve sayılar yapaydır (kimsenin gerçek ölçüsü değil).
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const T = await import('../js/bedenTahmin.js');
const { store, anahtar } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');
const B = await import('../js/bedenBulEkran.js');
const M = await import('../js/bedenimEkran.js');
const U = await import('../js/bedenUrun.js');
const UE = await import('../js/bedenUrunEkran.js');

const YAPAY = { cinsiyet: 'e', boy: 180, kilo: 85, yas: 35 };
function kur({ kisi = YAPAY, olcu = null, bul = null, hamile = false } = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, hedefKilo: kisi.kilo - 5, ...kisi });
    if (hamile) s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true };
    s.olcum = olcu ? [{ t: anahtar(), ...olcu }] : [];
    s.beden = { ...(s.beden || {}), bul };
  });
  return store.get();
}
const gorunur = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const yakin = (a, b, pay = 0.05) => assert.ok(Math.abs(a - b) <= pay, `${a} ≈ ${b}`);

test('katsayılar: erkek 180 cm, 85 kg, 35 yaş → göğüs ≈ 102,2, karın ≈ 93,7, kalça ≈ 102,1 (ham), 0,5 cm yuvarlama', () => {
  const K = T.KATSAYI.e;
  const bki = 85 / 1.8 ** 2;
  const ham = (m) => K[m].a + (K[m].kg || 0) * 85 + (K[m].bki || 0) * bki + K[m].boy * 180 + K[m].yas * 35;
  yakin(ham('gogus'), 102.24);
  yakin(ham('karin'), 93.7);
  yakin(ham('kalca'), 102.06);
  const r = T.vucutTahmin(YAPAY);
  assert.equal(r.durum, 'tamam');
  assert.deepEqual([r.olcu.gogus, r.olcu.karin, r.olcu.kalca], [102, 93.5, 102]);
  assert.equal(r.olcu.pantolonBel, r.olcu.karin, 'pantolon beli karınla aynı alınır');
  assert.equal(r.olcu.bel, undefined, 'erkekte doğal bel tahmin edilmez');
  for (const v of Object.values(r.olcu)) assert.equal(v * 2, Math.round(v * 2), '0,5 cm katı');
  assert.equal(r.guven, 'orta');
  assert.equal(r.aralikDisi, false);
  // Kadın katsayıları da uygulanır (yapay 165 cm, 63 kg, 30 yaş)
  const k = T.vucutTahmin({ cinsiyet: 'k', boy: 165, kilo: 63, yas: 30 });
  const Kk = T.KATSAYI.k.kalca;
  assert.equal(k.olcu.kalca, T.yarimCm(Kk.a + Kk.kg * 63 + Kk.bki * (63 / 1.65 ** 2) + Kk.boy * 165 + Kk.yas * 30));
  assert.ok(k.olcu.karin - k.olcu.bel > 4 && k.olcu.karin - k.olcu.bel < 11, `kadında doğal bel göbek hizasından ince: ${k.olcu.bel} / ${k.olcu.karin}`);
});

test('şekil kaydırması: üçte birlik dilimler ±1,09·sd; karın pantolon belini de kaydırır; bilmiyorum = orta', () => {
  const orta = T.vucutTahmin(YAPAY);
  const bil = T.vucutTahmin(YAPAY, { karin: 'bilmiyorum', gogus: 'bilmiyorum' });
  assert.deepEqual(bil.olcu, orta.olcu);
  const siskin = T.vucutTahmin(YAPAY, { karin: 'siskin' });
  const duz = T.vucutTahmin(YAPAY, { karin: 'duz' });
  const kay = 1.09 * T.KATSAYI.e.karin.sd; // ≈ 4,44
  assert.ok(Math.abs(siskin.olcu.karin - orta.olcu.karin - kay) <= 0.5);
  assert.ok(Math.abs(orta.olcu.karin - duz.olcu.karin - kay) <= 0.5);
  assert.equal(siskin.olcu.pantolonBel, siskin.olcu.karin);
  assert.equal(siskin.olcu.gogus, orta.olcu.gogus, 'karın şekli göğsü değiştirmez');
  const genis = T.vucutTahmin(YAPAY, { gogus: 'genis' });
  assert.ok(genis.olcu.gogus > orta.olcu.gogus + 3);
  // Erkekte kalça sorulmaz: seçim olsa da etkisiz; kadında kalça kaydırır, göğüs sorulmaz
  assert.equal(T.vucutTahmin(YAPAY, { kalca: 'genis' }).olcu.kalca, orta.olcu.kalca);
  const kad = { cinsiyet: 'k', boy: 165, kilo: 63, yas: 30 };
  assert.ok(T.vucutTahmin(kad, { kalca: 'genis' }).olcu.kalca > T.vucutTahmin(kad).olcu.kalca + 2.5);
  assert.equal(T.vucutTahmin(kad, { gogus: 'genis' }).olcu.gogus, T.vucutTahmin(kad).olcu.gogus);
  assert.deepEqual(T.sekilSorulari('e'), ['karin', 'gogus']);
  assert.deepEqual(T.sekilSorulari('k'), ['karin', 'kalca']);
});

test('veri aralığı dışında: kırpılmaz, güven düşük (yaş 81 üstü dahil)', () => {
  const yasli = T.vucutTahmin({ ...YAPAY, yas: 84 });
  assert.equal(yasli.aralikDisi, true);
  assert.equal(yasli.guven, 'dusuk');
  const K = T.KATSAYI.e.gogus;
  assert.equal(yasli.olcu.gogus, T.yarimCm(K.a + K.kg * 85 + K.boy * 180 + K.yas * 84), 'doğrusal hesap sürer');
  const agir = T.vucutTahmin({ ...YAPAY, kilo: 160 });
  assert.equal(agir.guven, 'dusuk');
  assert.equal(T.vucutTahmin({ ...YAPAY, yas: 81 }).aralikDisi, false, 'sınır içeride');
  assert.equal(T.vucutTahmin({ ...YAPAY, boy: undefined }).durum, 'eksik');
});

test('hamilelikte tahmin yok: model, motor katmanı ve giriş', () => {
  assert.deepEqual(T.vucutTahmin({ ...YAPAY, hamile: true }), { durum: 'hamile' });
  const s = kur({ kisi: { ...YAPAY, cinsiyet: 'k', boy: 165, kilo: 63, yas: 30 }, bul: { karin: 'orta', kalca: 'orta' }, hamile: true });
  assert.equal(E.profilTahmini(s).durum, 'hamile');
  const t = E.olculerTahminli(s);
  assert.deepEqual(t.tahmini, []);
  assert.equal(t.olcu.gogus, undefined);
  const s2 = kur({ kisi: { ...YAPAY, cinsiyet: 'k', boy: 165, kilo: 63, yas: 30 }, hamile: true });
  assert.equal(E.bulGirisiGerekli(s2, 'ust'), false);
  assert.doesNotMatch(E.asistanHtml(s2, 'ust'), /data-bedenimi-bul/);
  assert.match(B.sonucAdimi(s2, { adim: 3, kalip: 'normal' }), /data-bb-hamile/);
});

test('gerçek ölçü tahmini ezer; tahmin yalnız eksikleri doldurur ve güncel kiloyla hesaplanır', () => {
  let s = kur({ bul: { karin: 'orta', gogus: 'orta' } });
  let t = E.olculerTahminli(s);
  assert.deepEqual(t.tahmini, ['gogus', 'karin', 'pantolonBel', 'kalca', 'boyun', 'icBacak']);
  assert.equal(t.olcu.gogus, 102);
  s = kur({ olcu: { gogus: 99 }, bul: { karin: 'orta', gogus: 'orta' } });
  t = E.olculerTahminli(s);
  assert.equal(t.olcu.gogus, 99, 'gerçek ölçü kalır');
  assert.ok(!t.tahmini.includes('gogus'));
  assert.equal(E.olculer(s).olcu.karin, undefined, 'olculer() yalnız gerçek ölçü döner');
  // Bedenimi bul yapılmamışsa da tahmin var (şekil "bilmiyorum"); profil eksikse yok
  s = kur();
  assert.equal(E.olculerTahminli(s).olcu.gogus, 102);
  store.guncelle((x) => { x.profil.yas = null; });
  assert.deepEqual(E.olculerTahminli(store.get()).tahmini, []);
  // Kilo değişince tahmin değişir (saklanmaz)
  s = kur({ bul: { karin: 'orta', gogus: 'orta' } });
  const once = E.olculerTahminli(s).olcu.gogus;
  store.guncelle((x) => { x.profil.kilo = 75; });
  assert.ok(E.olculerTahminli(store.get()).olcu.gogus < once - 5);
});

test('oner(): birincil ölçü tahminse tahmini bayrağı, güven en çok orta; gerçek ölçüde bayrak yok', () => {
  let s = kur({ bul: { karin: 'orta', gogus: 'orta' } });
  const nike = E.tumTablolar(s).find((x) => x.id === 'nike-e-ust');
  const r = E.oner(nike, s);
  assert.equal(r.tahmini, true);
  assert.ok(['tamam', 'arada'].includes(r.durum));
  assert.notEqual(r.guven, 'yuksek', 'doğrulanmış tablo da olsa en çok orta');
  assert.equal(r.tahminiOlcu, true);
  assert.match(r.aciklama, /^Göğsün ≈\d/, 'tahmini sayının önünde ≈');
  assert.match(E.mezuraHtml(nike, r), /sen ≈/);
  // Pantolon: tahmin varken "pantolon belini ölç" çağrısı yok, öneri var
  const lcw = E.tumTablolar(s).find((x) => x.marka === 'LC Waikiki' && x.tur === 'pantolon');
  assert.notEqual(E.oner(lcw, s).durum, 'olcuYok');
  const h = E.asistanHtml(s, 'pantolon');
  assert.doesNotMatch(h, /data-pantolon-cagri/);
  assert.match(h, /data-tahmini-rozet/, 'marka kartında tahmini rozeti');
  assert.match(h, /data-tum-markalar><p class="bolum-baslik">[^<]*<span class="rozet bb-tahmini"/, 'tüm markalar tablosunda tahmini rozeti');
  assert.match(h, /data-beden-tahmini/);
  assert.doesNotMatch(h, /data-bedenimi-bul[^>]*class="ub-giris/, 'bul varken büyük giriş yok');
  // Aralık dışı: düşük güven
  s = kur({ kisi: { ...YAPAY, yas: 85 }, bul: { karin: 'orta', gogus: 'orta' } });
  const r2 = E.oner(nike, s);
  assert.equal(r2.aralikDisi, true);
  if (r2.guven) assert.equal(r2.guven, 'dusuk');
  // Gerçek göğüs: üstte tahmini değil
  s = kur({ olcu: { gogus: 104, bel: 92 }, bul: { karin: 'orta', gogus: 'orta' } });
  assert.equal(E.oner(nike, s).tahmini, undefined);
  // Tahmini beden "Bir beden küçüldün!" kaydına girmez
  s = kur({ bul: { karin: 'orta', gogus: 'orta' } });
  assert.deepEqual(E.gecisHesapla(s).gecis, {});
});

test('giriş: birincil ölçü eksik ve bul yokken asistanda ve Bedenim ekranında; cevaplar kaydedilince yerini durum satırı alır', () => {
  let s = kur();
  assert.equal(E.bulGirisiGerekli(s, 'ust'), true);
  assert.match(E.asistanHtml(s, 'ust'), /class="ub-giris bb-giris" data-bedenimi-bul/);
  assert.match(M.bedenimHtml(s, {}), /class="bdn-kesin" data-bedenimi-bul/);
  // Gerçek göğüs varken üstte giriş yok
  s = kur({ olcu: { gogus: 100 } });
  assert.equal(E.bulGirisiGerekli(s, 'ust'), false);
  // Kayıt sonrası
  kur();
  E.bulKaydet({ kalip: 'rahat', sekil: { karin: 'siskin', gogus: 'bilmiyorum' }, giyilen: [{ marka: 'Nike', tur: 'ust', beden: 'L', his: 'tam', kilo: 85 }] });
  s = store.get();
  assert.equal(s.beden.kalip, 'rahat');
  assert.equal(s.beden.bul.karin, 'siskin');
  assert.equal(s.beden.bul.giyilen[0].beden, 'L');
  assert.ok(s.beden.bul.tarih);
  const h2 = E.asistanHtml(s, 'ust');
  assert.doesNotMatch(h2, /bb-giris/);
  assert.match(h2, /class="bb-durum" data-bedenimi-bul/);
  // Sonra tek adım: sonucu en çok kesinleştiren ölçü
  assert.match(M.bedenimHtml(s, {}), /class="bdn-kesin" data-bd-olc="gogus"/);
  E.bulKaldir();
  assert.equal(store.get().beden.bul, null);
});

test('akış: giydiğin beden, kalıp, şekil soruları ve sonuç; mezurayla bilinen ölçü sorulmaz', () => {
  const s = kur();
  assert.deepEqual(B.bulAdimlari(s), ['giyilen-ust', 'giyilen-pantolon', 'kalip', 'karin', 'gogus', 'sonuc']);
  const d = B.bulBaslangic(s);
  const adim = (ad, ek = {}, s_ = s) => B.bulAdimHtml(s_, { ...d, ...ek, adim: B.bulAdimlari(s_).indexOf(ad) });
  const a1 = adim('giyilen-ust');
  assert.match(a1, /aria-valuenow="1" aria-label="Adım 1 \/ 6"/);
  assert.match(a1, /data-bb-ileri>Atla/, 'cevapsız geçilir');
  assert.doesNotMatch(a1, /data-bb-geri/);
  const a1b = adim('giyilen-ust', { giyilen: { ust: { marka: 'Nike', beden: 'L' }, pantolon: null } });
  assert.match(a1b, /data-bb-marka="Nike" aria-pressed="true"/);
  assert.match(a1b, /data-bb-beden="L" aria-pressed="true"/);
  assert.match(a1b, /data-bb-his="tam" aria-pressed="true"/);
  const a2 = adim('kalip');
  assert.equal((a2.match(/data-bb-kalip=/g) || []).length, 3);
  assert.match(a2, /aria-checked="true" data-bb-kalip="normal"/);
  const a3 = adim('karin', { karin: 'siskin' });
  assert.match(a3, /aria-checked="true" data-bb-sekil="karin" data-deger="siskin"/);
  assert.match(adim('gogus'), /aria-pressed="true" data-bb-sekil="gogus" data-deger="bilmiyorum"/);
  assert.match(adim('gogus'), /Bedenimi göster/);
  const son = adim('sonuc');
  for (const tur of ['ust', 'gomlek', 'pantolon', 'jean', 'dis', 'takim']) assert.match(son, new RegExp(`data-bb-tur="${tur}"`), tur);
  assert.match(son, /data-bb-kaydet/);
  assert.doesNotMatch(son, /data-bb-kaldir|undefined|NaN/);
  // Kadında kalça sorulur, elbise de sonuçta
  const sk = kur({ kisi: { cinsiyet: 'k', boy: 165, kilo: 63, yas: 30 } });
  assert.deepEqual(B.bulAdimlari(sk).slice(3), ['karin', 'kalca', 'sonuc']);
  assert.match(B.sonucAdimi(sk, B.bulBaslangic(sk)), /data-bb-tur="elbise"/);
  // Mezurayla bilinenler sorulmaz
  assert.deepEqual(B.bulAdimlari(kur({ olcu: { gogus: 104, pantolonBel: 94, karin: 96 } })), ['kalip', 'sonuc']);
});

test('giydiği beden sonucu değiştirir ve verilen kilo taşınır', () => {
  const s = kur();
  const once = E.olculerTahminli(s).olcu.gogus;
  E.bulKaydet({ kalip: 'normal', sekil: { karin: 'bilmiyorum', gogus: 'bilmiyorum' }, giyilen: [{ marka: 'Nike', tur: 'ust', beden: 'XL', his: 'tam', kilo: 85 }] });
  const sonra = E.olculerTahminli(store.get());
  assert.ok(sonra.olcu.gogus > once + 3, `${once} → ${sonra.olcu.gogus}`);
  assert.ok(sonra.sd.gogus < 2.82, 'belirsizlik azalır');
  store.guncelle((x) => { x.profil.kilo = 75; });
  assert.ok(E.olculerTahminli(store.get()).olcu.gogus < sonra.olcu.gogus - 5, '10 kilo verince aynı kanıt küçülür');
});

test('"Bu ürüne bak": vücut ölçüsü tahminse referans tahmini işaretli', () => {
  const ref = U.referansSec({ grup: 'ust', vucut: { gogus: 105 }, tahmini: ['gogus'] });
  assert.equal(ref.tahmini, true);
  assert.match(UE.kaynakSatiri(ref, 'ust'), /data-tahmini-rozet/);
  assert.equal(U.referansSec({ grup: 'ust', vucut: { gogus: 105 } }).tahmini, undefined);
  const r = U.ikiSayiSonuc({ tur: 'ust', a: '58', b: '72', vucut: { gogus: 105 }, tahmini: ['gogus'] });
  assert.equal(r.durum, 'tamam');
  assert.equal(r.ref.tahmini, true);
  assert.match(UE.ikiSonucHtml(r), /Tahmini/);
  const p = U.ikiSayiSonuc({ tur: 'pantolon', a: '48', b: '82', vucut: { pantolonBel: 93 }, tahmini: ['pantolonBel'] });
  assert.equal(p.ref.tahmini, true);
});

// Kullanıcı (7 Aralık): "standart kıyafet ölçüsü bu, ama beden ölçümünüz bu"; "sürekli devreye girmesin, aynı beden
// ölçüsü veya üstünde ise". Standart = boy, kilo ve yaştan tahmin; hatırlatma yalnız ölçüyle beden standarttan küçükse.
test('standart ve ölçüyle beden: yalnız ölçüyle beden küçükse hatırlatma; aynı ya da büyükse ve tahminde sessiz', () => {
  const nike = (s) => E.tumTablolar(s).find((x) => x.id === 'nike-e-ust');
  // Standart (180/85/35): göğüs ≈105; mezura 92 cm → daha küçük beden
  let s = kur({ olcu: { gogus: 92, karin: 82, bel: 82, pantolonBel: 82 } });
  const st = E.standartOner(nike(s), s);
  const r = E.oner(nike(s), s);
  const f = E.olcuFarki(nike(s), s, r);
  assert.ok(f, 'ölçüyle beden küçük: hatırlatma var');
  assert.equal(f.olcu, r.beden);
  assert.equal(f.standart, st.beden);
  assert.match(E.farkMetni(f), /^Boy ve kilona göre standart \S+; ölçülerinle \S+$/);
  assert.ok(E.farkMetni(f).length <= 60, 'tek ikincil satır ≤ 60 karakter');
  const h = E.asistanHtml(s, 'ust');
  assert.match(h, /data-olcu-farki/);
  // Ölçü standarda eşit ya da büyük: sessiz
  for (const g of [105, 118]) {
    s = kur({ olcu: { gogus: g, karin: 95, bel: 95, pantolonBel: 95 } });
    assert.equal(E.olcuFarki(nike(s), s), null, `göğüs ${g}: hatırlatma yok`);
    assert.doesNotMatch(E.asistanHtml(s, 'ust'), /data-olcu-farki/);
  }
  // Tahmini sonuçta (mezura yok) karşılaştırma yok
  s = kur({ bul: { karin: 'orta', gogus: 'orta' } });
  assert.equal(E.olcuFarki(nike(s), s), null);
  // Hamilelikte standart yok
  s = kur({ olcu: { gogus: 92 }, hamile: true });
  assert.equal(E.standartOner(nike(s), s), null);
  assert.equal(E.olcuFarki(nike(s), s), null);
});
