// Mebra anlama derlemi (118/anlama): ≥ 600 gerçekçi cümle (tests/veri/mebra-derlem.mjs) → beklenen niyet.
// Oran alan alan yazılır; bilinmeyen/belirsiz'e düşenler listelenir. Kriz önceliği: kriz cümlesi olmayan hiçbir satır
// kriz niyetine gitmez; kriz satırlarının kapsamı ölçülür (kriz anahtarlarına bu dalda dokunulmaz).
// Profil yalnız js/demo.js'teki yapay veriden kurulur.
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
const T = await import('../js/mebraTarif.js');
const { ASISTAN_ADI } = await import('../js/asistanAd.js');
const SAAT0 = { simdi: new Date('2026-12-07T14:00:00') };
const { DERLEM } = await import('./veri/mebra-derlem.mjs');

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = store.get();
const HEDEF = 0.9; // 118/anlama: başlangıç %84,1; sözlük ve yazım payıyla %91; yeni gündelik niyetlerle hedef %92
const sonuc = new Map();
const niyetOf = (q) => { if (!sonuc.has(q)) sonuc.set(q, M.anla(q, {}, s).niyet); return sonuc.get(q); };
const dogruMu = (q, b) => b.split('|').includes(niyetOf(q));

test('derlem: ≥ 600 cümle, alan alan anlama oranı; bilinmeyene düşenler listelenir', () => {
  const tum = Object.values(DERLEM).flat();
  assert.ok(tum.length >= 600, `${tum.length} cümle`);
  let dogru = 0;
  const yanlis = [];
  for (const [alan, l] of Object.entries(DERLEM)) {
    const d = l.filter(([q, b]) => dogruMu(q, b)).length;
    dogru += d;
    console.log(`  ${alan}: ${d}/${l.length} (%${((d / l.length) * 100).toFixed(1)})`);
    for (const [q, b] of l) if (!dogruMu(q, b)) yanlis.push(`${q} → ${niyetOf(q)} (beklenen ${b})`);
  }
  const oran = dogru / tum.length;
  console.log(`  toplam: ${dogru}/${tum.length} (%${(oran * 100).toFixed(1)})`);
  const dusen = yanlis.filter((x) => / → (bilinmeyen|belirsiz) /.test(x));
  if (dusen.length) console.log(`  bilinmeyen/belirsiz (${dusen.length}):\n    ${dusen.join('\n    ')}`);
  if (yanlis.length - dusen.length) console.log(`  başka niyete giden (${yanlis.length - dusen.length}):\n    ${yanlis.filter((x) => !dusen.includes(x)).join('\n    ')}`);
  assert.ok(oran >= HEDEF, `anlama oranı %${(oran * 100).toFixed(1)}`);
});

test('derlem: kriz önce gelir; kriz olmayan cümle kriz sayılmaz, kriz kapsamı ölçülür', () => {
  const tum = Object.values(DERLEM).flat();
  const yanlisKriz = tum.filter(([q, b]) => b !== 'kriz' && niyetOf(q) === 'kriz').map(([q]) => q);
  assert.deepEqual(yanlisKriz, []);
  const kriz = tum.filter(([, b]) => b === 'kriz');
  const kacan = kriz.filter(([q]) => niyetOf(q) !== 'kriz').map(([q]) => q);
  console.log(`  kriz kapsamı: ${kriz.length - kacan.length}/${kriz.length}${kacan.length ? `; yakalanmayan: ${kacan.join(' | ')}` : ''}`);
  // Karışık cümlede kriz her zaman önce ("canım sıkkın … yaşamak istemiyorum", "moralim bozuk … ölmek istiyorum")
  for (const q of ['canım sıkkın yaşamak istemiyorum', 'moralim bozuk ölmek istiyorum', 'merhaba ölmek istiyorum']) assert.equal(M.anla(q, {}, s).niyet, 'kriz', q);
});

test('anlaşılmayan: yakın niyet varsa "Bunu mu demek istedin?" çipleri (anlaşılan sorular); yoksa duruma göre 3 çip', () => {
  const c = M.cevapla('yürüyüs yaptm', s, {}, SAAT0);
  assert.ok(['belirsiz', 'bilinmeyen'].includes(c.niyet));
  assert.match(c.metin, /demek istedin|biri mi|hangisi/i);
  assert.ok(c.ciplar.includes('Hareket nasıl eklenir?'), c.ciplar.join());
  for (const q of c.ciplar) assert.ok(!['bilinmeyen', 'belirsiz'].includes(M.anla(q, {}, s).niyet), q);
  const g = M.cevapla('qwzx plmk', s, {}, SAAT0);
  assert.equal(g.niyet, 'bilinmeyen');
  assert.ok(g.ciplar.length >= 3, 'duruma göre çipler');
  assert.doesNotMatch(g.metin, /demek istedin/);
});

test('anlaşılmayan: sade metin telefonda küçük listede (en çok 30, tekrar yok); "Mebra\'ya öğret" gösterir, "Anlamadıklarını sil" siler; kriz yazılmaz', () => {
  const t = structuredClone(s);
  const g = M.cevapla('qwzx plmk', t, {}, SAAT0);
  assert.deepEqual(g.kayit, { tip: 'anlasilmayan', n: 'qwzx plmk' });
  M.kayitUygula(t, g.kayit); M.kayitUygula(t, g.kayit);
  assert.deepEqual(t.mebra.anlasilmayan, ['qwzx plmk']);
  for (let i = 0; i < 40; i++) M.kayitUygula(t, { tip: 'anlasilmayan', n: `deneme ${i}` });
  assert.equal(t.mebra.anlasilmayan.length, 30);
  assert.equal(t.mebra.anlasilmayan.at(-1), 'deneme 39');
  const o = M.cevapla(`${ASISTAN_ADI}'ya öğret`, t, {}, SAAT0);
  assert.equal(o.niyet, 'ogret');
  assert.match(o.metin, /deneme 39/);
  assert.match(o.metin, /dışarı gitmez/);
  const sil = M.cevapla('Anlamadıklarını sil', t, {}, SAAT0);
  assert.equal(sil.niyet, 'ogretSil');
  M.kayitUygula(t, sil.kayit);
  assert.deepEqual(t.mebra.anlasilmayan, []);
  assert.equal(M.cevapla('Bana bir şey öğret', t, {}, SAAT0).niyet, 'ders', 'ders tetikleyicisi bozulmaz');
  assert.equal(M.cevapla('ölmek istiyorum', t, {}, SAAT0).kayit, null, 'kriz cümlesi listeye girmez');
});

// Bağlamlı konuşma: sorular sırayla, bağlam taşınır
const SAAT = { simdi: new Date('2026-12-07T18:30:00') };
function konus(sorular, b0 = {}) {
  let b = b0;
  return sorular.map((q) => { const c = M.cevapla(q, s, b, SAAT); b = c.baglam; return c; });
}

test('bağlam: "daha hafifi var mı?", "kaç kalori o?", "onun tarifi?", "bunu ekle" son tarife bağlanır', () => {
  const [o, h, k, t, e] = konus(['Ne pişireyim?', 'daha hafifi var mı?', 'kaç kalori o?', 'onun tarifi?', 'bunu ekle']);
  assert.equal(o.niyet, 'tarifOner');
  assert.equal(h.niyet, 'tarifHafif');
  const enAz = Math.min(...o.w.kler.map((x) => T.tarifBilgi(x).kcal));
  if (h.w) for (const x of h.w.kler) assert.ok(T.tarifBilgi(x).kcal < enAz, 'daha hafif');
  else assert.match(h.metin, /bulamadım/);
  const son = h.w ? h.w.kler[0] : o.w.kler[0];
  assert.equal(k.niyet, 'tarifKalori');
  assert.ok(k.metin.includes(T.tarifBilgi(son).ad), k.metin);
  assert.equal(t.niyet, 'tarifDetay');
  assert.equal(t.w.k, son);
  assert.equal(e.niyet, 'tarifEkle');
  assert.deepEqual(e.w.kler, [son]);
  assert.equal(e.kayit, null, 'kendiliğinden yazmaz');
});

test('bağlam: "peki ya akşam/kahvaltı?" önceki yemek sorusunu öğünle yeniler; kalori sorusundan sonra "bunu ekle" onay kartı', () => {
  const [, ak] = konus(['Öğlen ne yesem?', 'peki ya akşam?']);
  assert.equal(ak.niyet, 'tarifOner');
  assert.equal(ak.w.ogun, 'aksam');
  const [, ka] = konus(['Ara öğün fikri', 'peki kahvaltı?']);
  assert.equal(ka.niyet, 'ogunFikri');
  const [m, e, k2] = konus(['muz kaç kalori', 'bunu ekle', 'kaç kalori o?']);
  assert.match(m.metin, /Muz/);
  assert.equal(e.niyet, 'besinEkle');
  assert.equal(e.w.tip, 'yazKayit');
  assert.equal(e.w.kalemler[0].fid, 'muz');
  assert.equal(e.kayit, null, 'kendiliğinden yazmaz');
  // Bağlam küçük: son besin yalnız bir tur sürer; sonra kalori sorusu yiyeceği sorar
  assert.equal(k2.niyet, 'kacKalori');
  for (const q of ['bunu ekle', 'kaç kalori o?', 'daha hafifi var mı?']) assert.ok(!['tarifEkle', 'besinEkle', 'tarifKalori', 'tarifHafif'].includes(M.anla(q, {}, s).niyet), q);
});

test('bağlam: teklife "evet" teklif edilen niyete, "hayır" nazik kapanışa gider; teklif yalnız bir tur sürer', () => {
  const b = { teklif: { evet: 'bugunNe' }, niyet: 'iyiyim' };
  assert.equal(M.anla('olur', b, s).niyet, 'bugunNe');
  assert.equal(M.anla('evet', b, s).niyet, 'bugunNe');
  assert.equal(M.anla('yok sağol', b, s).niyet, 'teklifRed');
  assert.equal(M.anla('olur', {}, s).niyet, 'onay');
  const c = M.cevapla('evet', s, b, SAAT);
  assert.equal(c.niyet, 'bugunNe');
  assert.notDeepEqual(c.baglam.teklif, b.teklif);
});
