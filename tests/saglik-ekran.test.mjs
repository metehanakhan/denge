// Sağlık panosu, Uyku ve ölçü ekranlarının saf parçaları (24 Aralık). Veriler uydurma.
import './saat-sabit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const depo = new Map();
globalThis.localStorage ??= { getItem: (k) => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: (k) => depo.delete(k) };
globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.dispatchEvent ??= () => {}; globalThis.CustomEvent ??= class {};
const { store, anahtar, gunEkle } = await import('../js/store.js');
const { uykuOzeti, geceler, sureYaz, geceAdi } = await import('../js/uykuEkran.js');
const { eksen, gunGrafik, sonGunler, mini } = await import('../js/saglikGrafik.js');
const { geceCizimi, evreSureleri, evreParcalari, yerlestir, hipnoYol } = await import('../js/uykuGrafik.js');
const { panoHtml, kisaHtml } = await import('../js/saglikPano.js');
const { OLCU } = await import('../js/olcuEkran.js');
const { sil, geriKoy } = await import('../js/saglik.js');
const b = anahtar(), kur = (f = () => {}) => { store.sifirla(); store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 40, boy: 180, kilo: 100, hedefKilo: 85, aktivite: 1.375, hiz: 0.5 }); f(s); }); return store.get(); };
const html = (s) => panoHtml(s, { tansiyonDurumu: () => '' });

test('kayıt yokken de Uyku kutusu durur ve ne yapılacağını söyler; olmayan ölçü kutusu çizilmez', () => {
  const h = html(kur());
  assert.match(h, /sp-uyku[\s\S]*data-saglik-elle="uyku"[\s\S]*data-saat-ac/);
  for (const x of ['kalp', 'spo2', 'hrv', 'mesafe', 'kat', 'vo2', 'hareket']) assert.ok(!h.includes(`data-saglik-ac="${x}"`), x);
  for (const x of ['tansiyon', 'tahlil', 'form']) assert.ok(h.includes(`data-saglik-ac="${x}"`), x);
  assert.ok(!/undefined|NaN|null/.test(h));
});
test('saatten gelen her ölçü kendi kutusunda, günüyle', () => {
  const s = kur((s) => {
    s.hcGunluk = { kalp: [{ t: b, min: 55, max: 130, ort: 76 }], mesafe: [{ t: b, deger: 4200 }], aktifKalori: [{ t: b, deger: 240 }], kat: [{ t: b, deger: 5 }], solunum: [{ t: b, deger: 14.2 }], vo2: [{ t: gunEkle(b, -1), deger: 38.5 }], kaynak: {} };
    s.hcGosterge = { spo2: [{ t: b, deger: 96.5 }], hrv: [{ t: b, deger: 41 }] };
    s.saglikVeri = { uyku: [{ t: b, yatis: '23:30', kalkis: '07:00', saat: 7.5, kaynak: 'hc' }] };
    (s.gunler[b] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 }).hareket = [{ id: 'hc-1', tip: 'yuruyus', ad: 'Yürüyüş (tempolu)', dk: 30, kcal: 100, kaynak: 'hc' }];
  }), h = html(s);
  for (const x of ['uyku', 'kalp', 'mesafe', 'aktifKalori', 'kat', 'solunum', 'vo2', 'spo2', 'hrv', 'hareket']) assert.ok(h.includes(`data-saglik-ac="${x}"`), x);
  assert.match(h, /55–130/); assert.match(h, /%96,5/); assert.match(h, /4,2/); assert.match(h, /23\.30/);
  assert.ok(!/undefined|NaN/.test(h));
  assert.match(kisaHtml.toString(), /data-saglik-git/);
});
test('yedi gece ortalaması bu gece dahil, en az beş geceyle söylenir; kutu, Mebran ve dönem kartı aynı hesap', () => {
  const l = (n) => Array.from({ length: n }, (_, i) => ({ t: gunEkle(b, i - n + 1), saat: i === n - 1 ? 6 : 7.5 }));
  assert.ok(!/ortalamandan/.test(html(kur((s) => { s.saglikVeri = { uyku: l(4) }; }))), '3 önceki gece yetmez');
  assert.match(html(kur((s) => { s.saglikVeri = { uyku: l(5) }; })), /7 gecelik ortalamandan 1 sa 12 dk az/);
});
test('uyku özeti: gece yarısını aşan yatışlar doğru ortalanır, süreyle yazılan gece saatsiz sayılır', () => {
  const o = uykuOzeti([{ saat: 7, yatis: '23:50', kalkis: '06:50' }, { saat: 7, yatis: '00:10', kalkis: '07:10' }, { saat: 7, yatis: '00:00', kalkis: '07:00' }, { saat: 5 }]);
  assert.deepEqual([o.gece, o.ort, o.yatis, o.kalkis], [4, 6.5, '00.00', '07.00']); assert.ok(o.oynama < 10);
  assert.equal(uykuOzeti([]), null); assert.equal(sureYaz(7.5), '7 sa 30 dk'); assert.equal(geceAdi(b, b), 'Bu gece');
  assert.equal(geceler({ saglikVeri: { uyku: [{ t: b, saat: 0 }, { t: b, saat: 7 }] } }, b).length, 1);
  assert.equal(geceCizimi({ t: b, saat: 7 }), '', 'saati olmayan gece çizilmez');
});
test('evreler: süre, pay ve sıra; ölçülmemişse yazılmaz', () => {
  assert.deepEqual(evreParcalari('h30 d60 r30').map((x) => [x.k, x.bas, x.dk]), [['h', 0, 30], ['d', 30, 60], ['r', 90, 30]]);
  const e = evreSureleri({ saat: 2, evre: { d: 60, r: 30, h: 30, u: 5, c: 'h30 u5 d60 r30' } });
  assert.deepEqual(e.map((x) => [x.ad, x.dk, x.oran]), [['Derin', 60, 50], ['REM', 30, 25], ['Hafif', 30, 25], ['Uyanık', 5, null]]);
  assert.deepEqual(evreSureleri({ saat: 7, derin: 0, rem: 0 }), []);
  const g = geceCizimi({ yatis: '23:00', kalkis: '01:05', evre: { d: 60, r: 30, h: 30, u: 5, c: 'h30 u5 d60 r30' } });
  assert.match(g, /Uyanık<\/span><span>REM<\/span><span>Hafif<\/span><span>Derin[\s\S]*23\.00[\s\S]*01\.05/, 'hipnogram sırası ve gerçek saatler'); assert.ok(!/NaN|undefined/.test(g));
  const y = yerlestir(evreParcalari('h100 u1 d99'), 200, 5); assert.equal(y[1].x1 - y[1].x0, 5, 'kısa uyanma görünür'); assert.ok(Math.abs(y[2].x1 - 200) < 1e-6 && y.every((p, i) => !i || p.x0 === y[i - 1].x1), 'kesintisiz, toplam değişmez');
  assert.equal((hipnoYol(y, { kat: 40, en: 20, bag: 3, r: 6 }).match(/M/g) || []).length, 1, 'tek parça çizgi');
  const o = geceCizimi({ yatis: '23:00', kalkis: '01:00', evre: { d: 40, r: 0, h: 40, u: 0, x: 40, c: 'h40 x40 d40' } }); assert.equal((o.match(/class="hg-hale" d="([^"]*)"/)[1].match(/M/g) || []).length, 2, 'ölçülmeyen aralık çizilmez');
  const e2 = geceCizimi({ yatis: '23:00', kalkis: '06:00', saat: 7 }); assert.ok(/hip tek/.test(e2) && !/REM|Derin/.test(e2), 'evresi olmayan gecede evre uydurulmaz');
});
test('grafik her zaman gün adını ve ölçeği yazar; boş gün boş kalır', () => {
  const tl = sonGunler(b, 7), h = gunGrafik({ gunler: tl, bugun: b, deger: (t) => (t === b ? 4000 : null), eks: eksen([4000], { alt: 0 }), yaz: () => '4.000', secili: b, ad: 'Adım' });
  assert.equal((h.match(/sgr-gun bos/g) || []).length, 6); assert.match(h, /<u>Bugün<\/u>/); assert.ok((h.match(/sgr-cizgi/g) || []).length >= 3);
  assert.equal(mini({ gunler: tl, bugun: b, deger: () => null }), '');
  for (const l of [[55, 131], [96.4, 96.4], [0.4], [12000]]) { const e = eksen(l); assert.ok(e.cizgi.length >= 2 && e.cizgi.length <= 5 && e.alt <= Math.min(...l) && e.ust >= Math.max(...l), JSON.stringify(e)); }
});
test('hareket günleri elle ve saatten gelenleri toplar; silinen saat kaydı geri alınınca eşitlemeye yeniden açılır', () => {
  const s = kur((s) => { s.gunler[b] = { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, adim: 0, hareket: [{ id: '1', dk: 20 }, { id: 'hc-2', dk: 15, kaynak: 'hc' }] }; s.saglikVeri = { uyku: [{ t: b, saat: 7, kaynak: 'hc' }] }; });
  assert.deepEqual(OLCU.hareket.al(s).map((x) => x.deger), [35]);
  const x = sil('uyku', 0); assert.equal(store.get().hc.silinen[`uyku-${b}`], true); assert.equal(store.get().saglikVeri.uyku.length, 0);
  geriKoy('uyku', x); assert.ok(!store.get().hc.silinen[`uyku-${b}`]); assert.equal(store.get().saglikVeri.uyku[0].saat, 7);
});
test('Mebran köşesi: gecenin durumuna göre öneri; aynı durumda iki gece üst üste aynı öneri gelmez; uzun süren azlıkta hekim', async () => {
  const { mebranGece } = await import('../js/uykuOneri.js');
  const gece = (n, x) => ({ t: gunEkle(b, -n), saat: 7.5, yatis: '23:00', kalkis: '06:30', ...x }), dene = (l, o = null) => { const s = { profil: {}, saglikVeri: { uyku: l } }; return mebranGece(s, l, o, b); };
  assert.equal(dene([gece(0, { evre: { u: 12, c: 'h9 u3 d40 u2 h30 u3 r20 u4 h9' } })]).durum, 'uyanma'); assert.equal(dene([gece(0, { yatis: '01:30', kalkis: '09:00' })]).durum, 'gec');
  assert.equal(dene([gece(0)], { oynama: 60 }).durum, 'duzensiz'); assert.equal(dene([gece(0, { saat: 6.4 })]).durum, 'kisa'); assert.equal(dene([gece(0)]).durum, 'iyi'); assert.equal(dene([gece(1)]), null);
  assert.match(dene(Array.from({ length: 25 }, (_, i) => gece(24 - i, { saat: 5.2 }))).oneri, /hekim/);
  for (const x of [{ saat: 6.4 }, {}, { yatis: '01:30' }]) { const a = mebranGece({ profil: {}, saglikVeri: { uyku: [gece(0, x)] } }, [gece(0, x)], null, b), d = gunEkle(b, -1), c = mebranGece({ profil: {}, saglikVeri: { uyku: [gece(1, x)] } }, [gece(1, x)], null, d); assert.notEqual(a.oneri, c.oneri); }
});
test('ölçek değeri abartmaz: dinlenme nabzı en az 20 atımlık, oksijen 90–100, nabız 40–160 eksende; toplamlar sıfırdan', async () => {
  const { olcuOlcek } = await import('../js/olcuEkran.js'), tl = sonGunler(b, 7), l = (d) => d.map((x, i) => ({ t: tl[i], ...(typeof x === 'object' ? x : { deger: x }) }));
  const n = olcuOlcek('nabiz', Array.from({ length: 16 }, (_, i) => ({ t: gunEkle(b, i - 15), deger: 64 + (i % 4) })), tl); assert.ok(n.eks.ust - n.eks.alt >= 20 && n.eks.alt <= 64 && n.eks.ust >= 67); assert.ok(n.bant, 'kendi olağan aralığı');
  assert.deepEqual([olcuOlcek('spo2', l([96, 97]), tl).eks.alt, olcuOlcek('spo2', l([96, 97]), tl).eks.ust], [90, 100]); assert.equal(olcuOlcek('spo2', l([88]), tl).eks.alt, 85);
  assert.deepEqual(olcuOlcek('kalp', l([{ min: 56, max: 121, ort: 74 }]), tl).eks.cizgi, [40, 80, 120, 160]); assert.equal(olcuOlcek('kalp', l([{ min: 52, max: 178, ort: 80 }]), tl).eks.ust, 200);
  assert.equal(olcuOlcek('kat', l([4, 9]), tl).eks.alt, 0);
  const h = gunGrafik({ tur: 'nokta', gunler: tl, bugun: b, deger: (t) => ({ [tl[0]]: 60, [tl[1]]: 62, [tl[4]]: 61, [tl[5]]: 63 }[t] ?? null), eks: n.eks, yaz: () => '' });
  assert.equal((h.match(/class="sgr-hat" d="([^"]*)"/)[1].match(/M/g) || []).length, 2, 'kayıtsız gün çizgiyle doldurulmaz'); assert.ok(!/bant/.test(h), 'arkada boya yok');
});
test('gün içi nabız: 5 dakikalık ortalamalar, en çok ölçümü olan kaynak, ölçümsüz aralıkta çizgi kopar, eğri ölçümden geçer', async () => {
  const { seriParcalari, yumusak, saatGrafik } = await import('../js/saglikGrafik.js'), hv = await import('../js/hcVeri.js');
  const o = (sa, dk, value, sourceId = 'com.huawei.health') => ({ startDate: new Date(`${b}T${String(sa).padStart(2, '0')}:${String(dk).padStart(2, '0')}:00`).toISOString(), value, sourceId });
  const c = hv.seriYaz([o(8, 0, 60), o(8, 3, 64), o(8, 6, 70), o(12, 0, 90), o(8, 1, 200, 'baska.uygulama'), o(9, 0, 999)], b); assert.equal(c, '96:62 70|144:90'); assert.equal(hv.seriYaz([o(8, 0, 60), o(8, 3, 100), o(9, 0, 70)], b), '96:100|108:70', 'zirve ortalamada erimez');
  assert.deepEqual(hv.seriOku(c), [[480, 62], [485, 70], [720, 90]]); assert.deepEqual(seriParcalari(hv.seriOku(c)).map((x) => x.length), [2, 1]);
  const s = {}; hv.seriBirlestir(s, { [b]: [o(8, 0, 60)], [gunEkle(b, -1)]: [], [gunEkle(b, -2)]: [] }, b); assert.equal(s.hcGunluk.kalpSeri[b].s, '96:60'); assert.deepEqual(s.hcGunluk.kalpSeri[b].z, [480, 60]); assert.ok(!s.hcGunluk.kalpSeri[b].tam && !s.hcGunluk.kalpSeri[gunEkle(b, -1)] && s.hcGunluk.kalpSeri[gunEkle(b, -2)].tam);
  assert.deepEqual(hv.seriGunleri(s, sonGunler(b, 7)), [b, gunEkle(b, -1), gunEkle(b, -3)]);
  assert.match(yumusak([[0, 10], [10, 20], [20, 20]]), /^M0 10C[^C]* 10 20C[^C]* 20 20$/); const g = saatGrafik({ l: hv.seriOku(c), eks: { alt: 40, ust: 160, cizgi: [40, 160] }, secili: 720, ad: 'Nabız' }); assert.match(g, /sgr-imlec/); assert.match(g, /12\.00, 90/); assert.ok(!/NaN|undefined/.test(g));
});
test('ölçü sayfasının alt kartları: yeterli kayıt yoksa çıkmaz, sayılar ekrandakiyle tutar, tempo dakikası ölçümden', async () => {
  const E = await import('../js/olcuEk.js'), { OLCU } = await import('../js/olcuEkran.js'), hv = await import('../js/hcVeri.js'), { yuzde } = await import('../js/uykuGrafik.js');
  const l = (n, f) => Array.from({ length: n }, (_, i) => ({ t: gunEkle(b, i - n + 1), deger: f(n - 1 - i) })), s = { profil: { yas: 40 }, saglikVeri: { nabiz: [], uyku: [] } };
  assert.ok(!/section/.test(E.olcuKartlari(s, 'nabiz', OLCU.nabiz, l(5, () => 64), b))); assert.equal(E.haftaKiyas(l(9, () => 64), b), null);
  const h = E.olcuKartlari(s, 'nabiz', OLCU.nabiz, l(40, (g) => (g < 7 ? 64.4 : 66.6)), b); assert.match(h, /geçen haftadan 3 atım düşük/); assert.match(h, /−3 atım[\s\S]*67 atım, şimdi 64 atım/); assert.ok(!/NaN|undefined/.test(h));
  assert.match(E.olcuKartlari(s, 'nabiz', OLCU.nabiz, l(40, () => 65), b), /aynı düzeyde[\s\S]*Değişmedi/);
  assert.deepEqual(E.tempo([[0, 60], [10, 80], [20, 100], [30, 140], [200, 60]], [75, 90, 126]), [15, 10, 10, 5], 'ölçümsüz aralık sayılmaz');
  const z = { ...s, gunler: { [b]: { hareket: [{ saat: '18:50', dk: 45, ad: 'Yürüyüş (tempolu)', tip: 'yuruyus' }, { dk: 30 }] } }, hcGunluk: { kalp: [], kalpSeri: { [b]: { z: [1152, 121] } } } }; assert.match(E.nabizGunKartlari(z, [[1150, 117], [1155, 90]], b, 74).mebran, /En yüksek 121, 19\.12 yürüyüşünde/);
  assert.deepEqual(E.uykuAnlari({ saglikVeri: { uyku: [{ t: b, yatis: '23:15', kalkis: '06:07' }, { t: gunEkle(b, 1), yatis: '23:30', kalkis: '07:00' }] } }, b), [[0, 367], [1410, 1440]]);
  assert.equal(E.uykuKiyas(l(20, () => 64), l(20, () => 8).map((x) => ({ t: x.t, saat: 8 })), b), null, 'kısa gece yoksa kıyas yok');
  const uy = (f) => E.olcuKartlari({ ...s, saglikVeri: { nabiz: [], uyku: l(20, () => 0).map((x, i) => ({ t: x.t, saat: i % 2 ? 8 : 6 })) } }, 'nabiz', OLCU.nabiz, l(20, (g) => ((19 - g) % 2 ? 62 : 62 + f)), b); assert.ok(!/Uykunla/.test(uy(2)) && /Uykunla/.test(uy(4)), 'küçük fark gösterilmez');
  assert.equal(yuzde([18, 79, 211, 104]).reduce((a, x) => a + x, 0), 100); assert.deepEqual(hv.seriZirve([{ startDate: `${b}T10:00:00`, value: 90, sourceId: 'a' }, { startDate: `${b}T11:07:00`, value: 121, sourceId: 'a' }, { startDate: `${b}T12:00:00`, value: 190, sourceId: 'z' }], b), [667, 121]);
});
