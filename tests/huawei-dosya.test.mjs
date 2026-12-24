// Huawei veri ZIP'i (js/huaweiDosya.js): parolalı/parolasız ZIP okuma, kendi AES ve inflate'imiz, kayıtların Kiloa'ya çevrilmesi.
// Bütün veriler uydurmadır; ZIP'ler sınamanın içinde kurulur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync, crc32 } from 'node:zlib';
import { createCipheriv, createHmac, pbkdf2Sync, randomBytes } from 'node:crypto';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const hv = await import('../js/hcVeri.js');
const { huaweiZipOku, ParolaHatasi, aesBlok, sisir } = await import('../js/huaweiDosya.js');

const PAROLA = 'Deneme-Şifre1';
const ms = (t, s) => new Date(`${t}T${s}:00`).getTime(); // yerel saat
const DK = 60000;

// ---------- ZIP kurucu. koru: null | 'aes1' | 'aes2' | 'zipcrypto'
function aesSifrele(b, parola, guc) {
  const tuz = randomBytes(4 + 4 * guc), ab = 8 + 8 * guc, a = pbkdf2Sync(parola, tuz, 1000, 2 * ab + 2, 'sha1');
  const sayac = Buffer.alloc(Math.ceil(b.length / 16) * 16);
  for (let i = 0; i < sayac.length; i += 16) sayac.writeUInt32LE(i / 16 + 1, i);
  const c = createCipheriv(`aes-${ab * 8}-ecb`, a.subarray(0, ab), null).setAutoPadding(false), akis = Buffer.concat([c.update(sayac), c.final()]);
  const s = Buffer.from(b);
  for (let i = 0; i < s.length; i++) s[i] ^= akis[i];
  return Buffer.concat([tuz, a.subarray(2 * ab), s, createHmac('sha1', a.subarray(ab, 2 * ab)).update(s).digest().subarray(0, 10)]);
}
function zipCryptoSifrele(b, parola, crc) {
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const k = [0x12345678n, 0x23456789n, 0x34567890n], M = 0xffffffffn, tek = (c, x) => BigInt(T[Number((c ^ x) & 255n)]) ^ (c >> 8n);
  const gun = (x) => { k[0] = tek(k[0], BigInt(x)); k[1] = ((k[1] + (k[0] & 255n)) * 134775813n + 1n) & M; k[2] = tek(k[2], k[1] >> 24n); };
  for (const x of Buffer.from(parola)) gun(x);
  return Buffer.from([...randomBytes(11), crc >>> 24, ...b].map((x) => { const t = (k[2] | 2n) & 0xffffn, y = x ^ Number(((t * (t ^ 1n)) >> 8n) & 255n); gun(x); return y; }));
}
function zip(dosyalar, { koru = null, parola = PAROLA, sikistir = true, guc = 3, zip64 = false } = {}) {
  const govde = [], dizin = [];
  let yer = 0;
  for (const [ad, icerik] of Object.entries(dosyalar)) {
    const ham = Buffer.from(typeof icerik === 'string' || Buffer.isBuffer(icerik) ? icerik : JSON.stringify(icerik)), adB = Buffer.from(ad), crc = crc32(ham);
    const gercek = sikistir ? 8 : 0, aes = koru?.startsWith('aes');
    let b = sikistir ? deflateRawSync(ham) : ham, ek = Buffer.alloc(0);
    if (aes) { b = aesSifrele(b, parola, guc); ek = Buffer.from([1, 0x99, 7, 0, koru === 'aes2' ? 2 : 1, 0, 0x41, 0x45, guc, gercek, 0]); }
    if (koru === 'zipcrypto') b = zipCryptoSifrele(b, parola, crc);
    const y = Buffer.alloc(26);
    y.writeUInt16LE(51, 0); y.writeUInt16LE((koru ? 1 : 0) | 0x800, 2); y.writeUInt16LE(aes ? 99 : gercek, 4);
    y.writeUInt32LE(koru === 'aes2' ? 0 : crc, 10); y.writeUInt32LE(b.length, 14); y.writeUInt32LE(ham.length, 18); y.writeUInt16LE(adB.length, 22); y.writeUInt16LE(ek.length, 24);
    const d = Buffer.alloc(14);
    let dEk = ek;
    const dy = Buffer.from(y);
    if (zip64) {
      const z = Buffer.alloc(28);
      z.writeUInt16LE(1, 0); z.writeUInt16LE(24, 2); z.writeBigUInt64LE(BigInt(ham.length), 4); z.writeBigUInt64LE(BigInt(b.length), 12); z.writeBigUInt64LE(BigInt(yer), 20);
      dEk = Buffer.concat([z, ek]); dy.fill(255, 14, 22); dy.writeUInt16LE(dEk.length, 24); d.fill(255, 10);
    } else d.writeUInt32LE(yer, 10);
    dizin.push(Buffer.from([0x50, 0x4b, 1, 2, 51, 0]), dy, d, adB, dEk);
    const p = Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), y, adB, ek, b]);
    govde.push(p); yer += p.length;
  }
  const g = Buffer.concat(dizin), n = Object.keys(dosyalar).length, son = Buffer.alloc(22), ara = [];
  son.writeUInt32LE(0x06054b50, 0); son.writeUInt16LE(n, 8); son.writeUInt16LE(n, 10); son.writeUInt32LE(g.length, 12); son.writeUInt32LE(yer, 16);
  if (zip64) {
    son.fill(255, 8, 20);
    const a = Buffer.alloc(56), l = Buffer.alloc(20);
    a.writeUInt32LE(0x06064b50, 0); a.writeBigUInt64LE(44n, 4); a.writeBigUInt64LE(BigInt(n), 24); a.writeBigUInt64LE(BigInt(n), 32); a.writeBigUInt64LE(BigInt(g.length), 40); a.writeBigUInt64LE(BigInt(yer), 48);
    l.writeUInt32LE(0x07064b50, 0); l.writeBigUInt64LE(BigInt(yer + g.length), 8); l.writeUInt32LE(1, 16);
    ara.push(a, l);
  }
  return new Blob([Buffer.concat([...govde, g, ...ara, son])]);
}

// ---------- Uydurma Huawei kayıtları
const SAGLIK = 'HUAWEI_HEALTH_x/Health detail data & description/Health detail data1.json', ADIM = 'x/Sport per minute merged data & description/sport per minute merged data.json';
const DIZI = 'x/Sample sequence data & description/sample sequence data.json';
const nokta = (key, startTime, endTime = startTime, value = '') => ({ key, startTime, endTime, value });
const kayit = (noktalar, mergedFlag = 1) => ({ timeZone: '+0300', startTime: noktalar[0]?.startTime, endTime: noktalar.at(-1)?.endTime, type: 9, mergedFlag, samplePoints: noktalar });
const uykuParca = (bas, parcalar) => parcalar.map(([e, dk]) => { const p = nokta(`PROFESSIONAL_SLEEP_${e}`, bas, bas + dk * DK); bas += dk * DK; return p; });
// 23:00 → 07:00: 480 dk; 30 uyanık, 90 derin, 100 rem, 260 hafif → 7,5 sa uyku
const GECE = [['SHALLOW', 120], ['DEEP', 90], ['WAKE', 30], ['DREAM', 100], ['SHALLOW', 140]];
const oku = (dosyalar, zipA, a) => huaweiZipOku(zip(dosyalar, zipA), { parola: PAROLA, ...a });
const geceDosyasi = { [SAGLIK]: [kayit(uykuParca(ms('2026-01-10', '23:00'), GECE))] };

test('AES: FIPS-197 bilinen yanıtları (128, 192, 256)', () => {
  const h = (s) => Uint8Array.from(Buffer.from(s, 'hex')), k = '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f', b = h('00112233445566778899aabbccddeeff');
  for (const [n, y] of [[16, '69c4e0d86a7b0430d8cdb78070b4c55a'], [24, 'dda97ca4864cdfe06eaf70a0ec0d7191'], [32, '8ea2b7ca516745bfeafc49904b496089']]) {
    assert.equal(Buffer.from(aesBlok(h(k.slice(0, n * 2)), b)).toString('hex'), y);
  }
});

test('kendi açıcımız zlib çıktısıyla aynı: sabit, dinamik, sıkıştırılmamış blok, uzun metin, boş', () => {
  const metin = Buffer.from(Array.from({ length: 60000 }, (_, i) => `{"key":"k${(i * 7919) % 613}","value":"${i % 97}"}`).join(',')); // ~1,5 MB: pencere kayması
  const ornek = [Buffer.alloc(0), Buffer.from('kiloa'), Buffer.alloc(900000, 'ab'), randomBytes(300000), metin];
  for (const o of ornek) for (const ayar of [{}, { level: 0 }, { level: 1 }, { strategy: 4 }]) {
    const c = Buffer.concat([...sisir(new Uint8Array(deflateRawSync(o, ayar)))]);
    assert.ok(c.equals(o), `${o.length} bayt, ${JSON.stringify(ayar)}`);
  }
  const s = new Uint8Array(deflateRawSync(metin));
  assert.throws(() => [...sisir(s.subarray(0, s.length >> 1))], /bozuk/);
});

test('ZIP türleri: düz, sıkıştırılmış, AES-128/256 (AE-1, AE-2), ZipCrypto, ZIP64; bellek dizisi de olur', async () => {
  for (const a of [{ sikistir: false }, {}, { koru: 'aes2' }, { koru: 'aes1' }, { koru: 'aes2', sikistir: false }, { koru: 'aes2', guc: 1 }, { koru: 'zipcrypto' }, { koru: 'zipcrypto', sikistir: false }, { zip64: true }, { zip64: true, koru: 'aes2' }]) {
    const r = await oku(geceDosyasi, a);
    assert.equal(r.uyku.length, 1, JSON.stringify(a));
    assert.equal(r.uyku[0].stages.length, 5);
  }
  assert.equal((await huaweiZipOku(new Uint8Array(await zip(geceDosyasi).arrayBuffer()))).uyku.length, 1);
});

test('parola: yanlışsa ParolaHatasi, verilmemişse .gerekli; sondaki boşluk sorun olmaz', async () => {
  for (const koru of ['aes2', 'zipcrypto']) {
    const z = zip(geceDosyasi, { koru });
    // Birkaç yanlış parola: ZipCrypto'nun tek baytlık denetiminden geçen olursa da CRC yakalar
    for (let i = 0; i < 300; i += koru === 'aes2' ? 100 : 1) await assert.rejects(huaweiZipOku(z, { parola: 'yanlis' + i }), (e) => e instanceof ParolaHatasi && e.gerekli === false);
    await assert.rejects(huaweiZipOku(z), (e) => e instanceof ParolaHatasi && e.gerekli === true);
    // 1, 2, 3… boşluk: boşluklu hâl ön denetimden şansa geçse de doğru parola bulunur
    for (let i = 1; i <= (koru === 'aes2' ? 2 : 600); i++) assert.equal((await huaweiZipOku(z, { parola: PAROLA + ' '.repeat(i) })).uyku.length, 1, `${i} boşluk`);
  }
});

test('eski WebView: DecompressionStream yokken de aynı sonuç', async () => {
  const eski = globalThis.DecompressionStream, beklenen = await oku(geceDosyasi, { koru: 'aes2' });
  try {
    globalThis.DecompressionStream = class { constructor() { throw new TypeError('deflate-raw yok'); } };
    assert.deepEqual(await oku(geceDosyasi, { koru: 'aes2' }), beklenen);
  } finally { globalThis.DecompressionStream = eski; }
});

test('uyku: evreler Health Connect biçiminde çıkar, uykuBirlestir doğru geceyi yazar; öğle uykusu ayrı oturum', async () => {
  const r = await oku({ [SAGLIK]: [kayit(uykuParca(ms('2026-01-10', '23:00'), GECE)), kayit(uykuParca(ms('2026-01-11', '14:00'), [['NOON', 20], ['NOON', 25]]))] });
  assert.equal(r.uyku.length, 2);
  assert.deepEqual(r.uyku[0].stages.map((e) => [e.stage, e.durationMinutes]), [['light', 120], ['deep', 90], ['awake', 30], ['rem', 100], ['light', 140]]);
  assert.equal(r.uyku[0].sourceId, 'com.huawei.health');
  assert.deepEqual(r.uyku[1], { startDate: new Date(ms('2026-01-11', '14:00')).toISOString(), endDate: new Date(ms('2026-01-11', '14:45')).toISOString(), sourceId: 'com.huawei.health', stages: [] });
  const s = { saglikVeri: {} };
  assert.equal(hv.uykuBirlestir(s, r.uyku), 1);
  assert.deepEqual(s.saglikVeri.uyku, [{ t: '2026-01-11', yatis: '23:00', kalkis: '07:00', saat: 7.5, kaynak: 'hc', kaynakAd: 'Huawei Health', derin: 20, rem: 22, evre: { d: 90, r: 100, h: 260, u: 30, c: 'h120 d90 u30 r100 h140' }, sekerleme: 45 }]);
  assert.deepEqual(r.ozet, { gece: 1, gun: 1, ilk: '2026-01-11', son: '2026-01-11' });
});

test('uyku: dakika dakika noktalar birleşir, yinelenen ve çakışan aralık bir kez sayılır, birleşik kayıt (mergedFlag 1) öncelikli', async () => {
  const bas = ms('2026-01-10', '23:00');
  const dakika = (e, dk0, dk1) => Array.from({ length: dk1 - dk0 }, (_, i) => nokta(`PROFESSIONAL_SLEEP_${e}`, bas + (dk0 + i) * DK, bas + (dk0 + i + 1) * DK));
  const r = await oku({
    [SAGLIK]: [kayit([...dakika('SHALLOW', 0, 30), ...dakika('DEEP', 30, 60)]), kayit(dakika('DREAM', 0, 90), 0)],
    [SAGLIK.replace('data1', 'data2')]: [kayit([...dakika('SHALLOW', 0, 30), ...dakika('DEEP', 30, 60)])], // komşu dosyada yineleme
  });
  assert.deepEqual(r.uyku.map((o) => o.stages.map((e) => [e.stage, e.durationMinutes])), [[['light', 30], ['deep', 30], ['rem', 30]]]);
});

test('uyku: 60 dakikaya kadar ara aynı oturum (ara uyanık sayılır), daha uzunu ayrı oturum', async () => {
  const b = ms('2026-01-10', '23:00'), r = await oku({ [SAGLIK]: [kayit([...uykuParca(b, [['DEEP', 60]]), ...uykuParca(b + 120 * DK, [['DEEP', 60]]), ...uykuParca(b + 241 * DK, [['DREAM', 60]])])] });
  assert.deepEqual(r.uyku.map((o) => o.stages.map((e) => [e.stage, e.durationMinutes])), [[['deep', 60], ['awake', 60], ['deep', 60]], [['rem', 60]]]);
});

test('uyku: evre kaydı olmayan gece sample sequence dosyasından (saniye) gelir, evreli gece ikinci kez yazılmaz', async () => {
  const dizi = (t0, s0, t1, s1, type = 700013) => ({ type, summaryData: JSON.stringify({ fallAsleepTime: ms(t0, s0) / 1000, wakeupTime: ms(t1, s1) / 1000 }) });
  const r = await oku({ ...geceDosyasi, [DIZI]: [dizi('2026-01-10', '23:05', '2026-01-11', '06:58'), dizi('2026-01-12', '00:30', '2026-01-12', '07:00'), dizi('2026-01-12', '00:30', '2026-01-12', '07:00'), dizi('2026-01-13', '00:30', '2026-01-13', '07:00', 700001), { type: 700013, summaryData: '{bozuk' }] });
  assert.deepEqual(r.uyku.map((o) => o.stages.length), [5, 0]);
  const s = { saglikVeri: {} };
  hv.uykuBirlestir(s, r.uyku);
  assert.deepEqual(s.saglikVeri.uyku.map((x) => [x.t, x.yatis, x.kalkis, x.saat]), [['2026-01-11', '23:00', '07:00', 7.5], ['2026-01-12', '00:30', '07:00', 6.5]]);
});

test('nabız, dinlenme nabzı, SpO2, kilo; bozuk nokta ve bozuk kayıt atlanır', async () => {
  const b = ms('2026-01-10', '10:00');
  const saglam = kayit([
    nokta('DATA_POINT_DYNAMIC_HEARTRATE', b, b, '60.0'), nokta('DATA_POINT_DYNAMIC_HEARTRATE', b, b, '60.0'), // yineleme ortalamayı çekmez
    nokta('DYNAMIC_HEART_RATE', b + DK, b + DK, '{"bpm":90}'), nokta('DYNAMIC_HEART_RATE', b + 2 * DK, b, '{bozuk'), nokta('DATA_POINT_DYNAMIC_HEARTRATE', b + 3 * DK, b, '0'), nokta('DATA_POINT_DYNAMIC_HEARTRATE', 'x', 'y', '70'), null,
    nokta('DATA_POINT_NEW_REST_HEARTRATE', b, b, '58'), nokta('RESTING_HEART_RATE', b + DK, b, '{"restBpm":0,"oldRestBpm":61}'),
    nokta('BLOOD_OXYGEN_SATURATION', b, b, '{"spo2":97}'), nokta('BLOOD_OXYGEN_SATURATION', b, b, '{"spo2":97}'), nokta('BLOOD_OXYGEN_SATURATION', b + DK, b, '{"avgSaturation":"95"}'), nokta('BLOOD_OXYGEN_SATURATION', b + DK, b, '{"spo2":255}'),
    nokta('WEIGHT_BODYFAT_BROAD', b, b, '{"bodyWeight":81.25,"bmi":25}'), nokta('WEIGHT_BODYFAT_BROAD', b, b, '{"bodyWeight":81.25}'), nokta('BILINMEYEN', b, b, '1'),
  ]);
  const metin = `[{"samplePoints": 5}, null, {"a": bozuk "}] \\"" }, ${JSON.stringify(saglam)}, {"samplePoints":[{"key":}]}]`;
  const r = await oku({ [SAGLIK]: metin });
  assert.deepEqual(r.nabiz, [{ t: '2026-01-10', min: 60, ort: 75, max: 90 }]);
  const iso = (x) => new Date(x).toISOString(), k = 'com.huawei.health';
  assert.deepEqual(r.dinlenmeNabiz, [{ startDate: iso(b), value: 58, sourceId: k }, { startDate: iso(b + DK), value: 61, sourceId: k }]);
  assert.deepEqual(r.spo2, [{ startDate: iso(b), value: 97, sourceId: k }, { startDate: iso(b + DK), value: 95, sourceId: k }]);
  assert.deepEqual(r.kilo, [{ t: '2026-01-10', kg: 81.25, zaman: b, kaynakAd: 'Huawei Health' }]);
  const s = {};
  hv.nabizBirlestir(s, r.dinlenmeNabiz);
  assert.equal(s.saglikVeri.nabiz[0].deger, 60);
});

test('adım: gün gün toplanır; telefon ve saat aynı dakikayı yazdıysa büyüğü alınır; düz kayıt biçimi de okunur', async () => {
  const b = ms('2026-01-10', '10:00'), k = (t, ...n) => ({ startTime: t, endTime: t + DK, sportBasicInfos: n.map((steps) => ({ steps, distance: 1, calorie: 1 })) });
  const r = await oku({ [ADIM]: [
    { recordDay: 20260110, sportDataUserData: [k(b, 100), k(b, 120), k(b + DK, 20, 10), k(b + 2 * DK, 'x'), { startTime: null }] },
    { recordDay: '20260110', sportDataUserData: [k(b + DK, 30)] }, { startTime: b + 1440 * DK, steps: 40 },
  ] });
  assert.deepEqual(r.adim, [{ t: '2026-01-10', deger: 150 }, { t: '2026-01-11', deger: 40 }]);
});

test('enEski: eskiler atlanır, sınır gecesi yarım kalmaz', async () => {
  const b = ms('2026-01-09', '12:00');
  const f = { [SAGLIK]: [kayit([...uykuParca(ms('2026-01-08', '23:00'), GECE), ...uykuParca(ms('2026-01-09', '23:00'), GECE)]), kayit([nokta('DATA_POINT_NEW_REST_HEARTRATE', b, b, '58')])], [ADIM]: [{ recordDay: 20260109, sportDataUserData: [{ startTime: b, sportBasicInfos: [{ steps: 9 }] }] }] };
  const r = await oku(f, {}, { enEski: '2026-01-10' });
  assert.deepEqual(r.uyku.map((o) => [o.startDate, o.stages.length]), [[new Date(ms('2026-01-09', '23:00')).toISOString(), 5]]);
  assert.deepEqual([r.dinlenmeNabiz, r.adim], [[], []]);
  assert.equal((await oku(f)).uyku.length, 2);
});

test('hatalar: ZIP değil, Huawei dosyası yok, bozuk içerik; ilerleme 0–1 arası artar', async () => {
  await assert.rejects(huaweiZipOku(new Blob(['merhaba'])), /ZIP dosyası değil/);
  await assert.rejects(huaweiZipOku(zip({ 'baska/veri.json': [] })), /Huawei Sağlık verisi bulunamadı/);
  const z = new Uint8Array(await zip(geceDosyasi).arrayBuffer());
  z[160] ^= 0xff; // sıkışık içeriğin ortası
  await assert.rejects(huaweiZipOku(z), /bozuk/);
  const l = [];
  await oku(geceDosyasi, { koru: 'aes2' }, { ilerleme: (x) => l.push(x) });
  assert.ok(l.length && l.at(-1) === 1 && l.every((x, i) => x > 0 && x <= 1 && (!i || x >= l[i - 1])));
});

test('dizi başka alanın içindeyse ve kayıt parça sınırına denk gelirse de okunur', async () => {
  const b = ms('2026-01-01', '00:00'), kayitlar = Array.from({ length: 9000 }, (_, i) => kayit([nokta('DATA_POINT_NEW_REST_HEARTRATE', b + i * DK, b + i * DK, String(50 + (i % 20)))]));
  const r = await oku({ [SAGLIK]: { surum: 1, aciklama: 'tırnak \\" [ { ş', veri: kayitlar } }, { koru: 'aes2' });
  assert.equal(r.dinlenmeNabiz.length, 9000);
});

test('eski WebView sözdizimi: düzenli ifadede geriye bakış yok', async () => {
  const { readFileSync } = await import('node:fs');
  assert.doesNotMatch(readFileSync(new URL('../js/huaweiDosya.js', import.meta.url), 'utf8'), /\(\?<[=!]/);
});
