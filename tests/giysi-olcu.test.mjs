// Z6-F1 Giysi ölçülerim: veri (s.giysiOlcu), 1.14 → 1.15 göçü (veri sürümü 2 → 3), yedek / içe aktarma / CSV,
// tek kaynak (uyluk, pazu Ölçüm'den), "Ölçülerim %N tamam" (yalnız türün şart ölçüleri).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const { store, goc, SURUM_VERI } = await import('../js/store.js');
const G = await import('../js/giysiOlcu.js');
const { csvDosyalari } = await import('../js/rapor.js');
const { demoVeri } = await import('../js/demo.js');

// 1.14 (veri sürümü 2) yedeği: giysiOlcu alanı yok
const eski = () => ({
  v: 2, profil: { ad: 'Deniz', kurulum: true, cinsiyet: 'e', yas: 35, boy: 184, kilo: 112.2, hedefKilo: 95 },
  tarti: [{ t: '2026-11-01', kg: 115 }], gunler: {}, olcum: [{ t: '2026-11-20', bel: 118.5, uyluk: 70, kol: 38.5, pantolonBel: 112 }],
});

test('F1 göç: 1.14 (v2) → 1.15 (v3), giysiOlcu eklenir, ölçü kayıtları aynen kalır', () => {
  assert.equal(SURUM_VERI, 3);
  const v = goc(eski());
  assert.equal(v.v, 3);
  assert.deepEqual(v.giysiOlcu, {});
  assert.deepEqual(v.olcum, eski().olcum, 'uyluk, pazu (kol), pantolon beli Ölçüm\'de kalır');
  // Elle düzenlenmiş / CSV'den gelmiş eski yedekte Ölçüm kaydındaki giysi alanları taşınır
  const el = eski(); el.olcum.push({ t: '2026-11-25', bel: 118, omuzGenisligi: 51, kolBoyu: '66,5' });
  const v2 = goc(el);
  assert.deepEqual(v2.giysiOlcu, { omuzGenisligi: [{ t: '2026-11-25', deger: 51 }], kolBoyu: [{ t: '2026-11-25', deger: 66.5 }] });
  assert.deepEqual(v2.olcum[1], { t: '2026-11-25', bel: 118 }, 'Ölçüm kaydından çıkarılır');
  // Göç bir kez: v3 verisinde Ölçüm kaydı taşınmaz, yalnız normalize
  const v3 = goc({ ...eski(), v: 3, giysiOlcu: { disBacak: [{ t: '2026-11-02', deger: 112 }] } });
  assert.deepEqual(v3.giysiOlcu, { disBacak: [{ t: '2026-11-02', deger: 112 }] });
});

test('F1 normalize: bilinmeyen alan, bozuk tarih, aralık dışı değer atılır; aynı gün son kayıt; sıralı', () => {
  const n = G.giysiNormalize({
    omuzGenisligi: [{ t: '2026-11-10', deger: 50 }, { t: '2026-11-01', deger: 52 }, { t: '2026-11-10', deger: 50.4 }, { t: 'dün', deger: 50 }, { t: '2026-11-11', deger: 500 }],
    kolBoyu: 'bozuk', ayak: [{ t: '2026-11-01', deger: 27 }], disBacak: [{ t: '2026-11-01', deger: null }],
  });
  assert.deepEqual(n, { omuzGenisligi: [{ t: '2026-11-01', deger: 52 }, { t: '2026-11-10', deger: 50.4 }] });
  assert.deepEqual(G.giysiNormalize(null), {});
  assert.deepEqual(G.giysiNormalize([1, 2]), {});
  assert.deepEqual(G.GIYSI_ALANLARI.map((a) => a.id), ['omuzGenisligi', 'kolBoyu', 'disBacak'], 'aksesuar alanları bu fazda yok');
});

test('F1 yedek: dışa aktar → içe aktar gidiş-dönüş; eski yedek içe aktarılınca göç; bozuk alan temizlenir', () => {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true }); G.giysiKaydet(s, 'omuzGenisligi', 51, '2026-11-20'); G.giysiKaydet(s, 'kolBoyu', '66,5', '2026-11-20'); });
  const yedek = store.disaAktar();
  assert.deepEqual(JSON.parse(yedek).veri.giysiOlcu, { omuzGenisligi: [{ t: '2026-11-20', deger: 51 }], kolBoyu: [{ t: '2026-11-20', deger: 66.5 }] });
  store.sifirla();
  assert.deepEqual(store.get().giysiOlcu, {});
  store.iceAktar(yedek);
  assert.deepEqual(store.get().giysiOlcu.kolBoyu, [{ t: '2026-11-20', deger: 66.5 }]);
  assert.equal(store.get().v, 3);
  // 1.14 yedeği (uygulama: 'denge' sarmalı) içe aktarılır
  store.iceAktar(JSON.stringify({ uygulama: 'denge', tarih: '2026-12-01T10:00:00Z', veri: eski() }));
  const s = store.get();
  assert.equal(s.v, 3);
  assert.deepEqual(s.giysiOlcu, {});
  assert.equal(s.olcum[0].uyluk, 70);
  // Elle bozulmuş yedek: geçersiz giysi kaydı sessizce atılır, uygulama düşmez
  store.iceAktar(JSON.stringify({ ...eski(), v: 3, giysiOlcu: { disBacak: [{ t: '2026-11-02', deger: 'yüz' }, { t: '2026-11-03', deger: 112 }] } }));
  assert.deepEqual(store.get().giysiOlcu, { disBacak: [{ t: '2026-11-03', deger: 112 }] });
});

test('F1 CSV: kiloa-giysi-olculeri.csv (Tarih; Ölçü; Değer), Türkçe Excel biçimi', () => {
  store.sifirla();
  store.guncelle((s) => { G.giysiKaydet(s, 'disBacak', 112.5, '2026-11-21'); G.giysiKaydet(s, 'omuzGenisligi', 51, '2026-11-20'); });
  const m = csvDosyalari()['kiloa-giysi-olculeri.csv'];
  assert.ok(m.startsWith('﻿'));
  assert.deepEqual(m.slice(1).trim().split('\r\n'), ['Tarih;Ölçü;Değer (cm)', '2026-11-20;Omuz genişliği;51', '2026-11-21;Dış bacak;112,5']);
  store.sifirla();
  assert.equal(csvDosyalari()['kiloa-giysi-olculeri.csv'].slice(1).trim(), 'Tarih;Ölçü;Değer (cm)', 'boşken yalnız başlık');
});

test('F1 kayıt ve silme: aynı gün üstüne yazılır, aralık dışı reddedilir; tek kaynak uyluk ve pazu Ölçüm\'den', () => {
  const s = { giysiOlcu: {}, olcum: [{ t: '2026-11-01', uyluk: 72, kol: 39.5 }, { t: '2026-11-20', uyluk: 70 }] };
  assert.equal(G.giysiKaydet(s, 'kolBoyu', 66, '2026-11-20'), true);
  assert.equal(G.giysiKaydet(s, 'kolBoyu', 65.5, '2026-11-20'), true);
  assert.deepEqual(s.giysiOlcu.kolBoyu, [{ t: '2026-11-20', deger: 65.5 }]);
  assert.equal(G.giysiKaydet(s, 'kolBoyu', 20, '2026-11-21'), false);
  assert.equal(G.giysiKaydet(s, 'ayak', 27, '2026-11-21'), false);
  assert.equal(G.giysiKaydet(s, 'kolBoyu', 66, '21.11.2026'), false);
  assert.deepEqual(G.sonGiysi(s), { kolBoyu: { deger: 65.5, t: '2026-11-20' }, uyluk: { deger: 70, t: '2026-11-20' }, pazu: { deger: 39.5, t: '2026-11-01' } });
  assert.equal(s.giysiOlcu.uyluk, undefined, 'uyluğun kopyası tutulmaz');
  G.giysiSil(s, 'kolBoyu', '2026-11-20');
  assert.deepEqual(s.giysiOlcu, {});
});

test('F1 "Ölçülerim %N tamam": yalnız seçili türün şart ölçüleri (en çok 3)', () => {
  const o = { gogus: 110, pantolonBel: 111 };
  assert.deepEqual(G.olcuTamamlik('ust', o), { yuzde: 100, tamam: ['gogus'], eksik: [] });
  assert.deepEqual(G.olcuTamamlik('gomlek', o), { yuzde: 50, tamam: ['gogus'], eksik: ['boyun'] });
  assert.deepEqual(G.olcuTamamlik('jean', o), { yuzde: 50, tamam: ['pantolonBel'], eksik: ['icBacak'] });
  assert.deepEqual(G.olcuTamamlik('pantolon', {}), { yuzde: 0, tamam: [], eksik: ['pantolonBel', 'kalca'] });
  // Denetim 7 (1): yalnız doğal bel girilmiş yeni kullanıcıda pantolon beli eksik sayılır (yapay profil)
  assert.deepEqual(G.olcuTamamlik('jean', { bel: 124, boyun: 42 }), { yuzde: 0, tamam: [], eksik: ['pantolonBel', 'icBacak'] });
  assert.deepEqual(G.olcuTamamlik('pantolon', { bel: 124, boyun: 42 }).eksik, ['pantolonBel', 'kalca']);
  assert.equal(G.olcuTamamlik('takim', { ...o, kolBoyu: 60 }).yuzde, 100, 'isteğe bağlı ölçüler sayılmaz');
  for (const l of Object.values(G.SART_OLCULER)) assert.ok(l.length >= 1 && l.length <= 3);
  const e = readFileSync(new URL('../js/bedenEkran.js', import.meta.url), 'utf8');
  assert.match(e, /olcuTamamlik\(secTur,/);
  assert.match(e, /%\$\{tm\.yuzde\} tamam/);
  assert.match(e, /data-giysi-al=/);
  assert.match(e, /data-olcu-al="\$\{ORTAK_ALANLAR\.uyluk\}"/, 'uyluk Ölçüm bölgesini açar');
});

test('F1 demo: v3, omuz genişliği ve kol boyu dolu, dış bacak boş; göç demo verisini bozmaz', () => {
  const d = demoVeri({ bugun: new Date(2026, 11, 3) });
  assert.equal(d.v, 3);
  assert.deepEqual(Object.keys(d.giysiOlcu), ['omuzGenisligi', 'kolBoyu']);
  assert.deepEqual(goc(structuredClone(d)).giysiOlcu, d.giysiOlcu);
});
