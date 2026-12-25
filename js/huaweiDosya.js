// Huawei'den istenen "verilerim" ZIP'ini okur (Huawei kimliği gizlilik merkezi → Verilerini iste → Sağlık). Saf işlevler:
// ağ yok, dosya cihazdan çıkmaz, store'a dokunmaz; sonucu hcVeri.js birleştirir.
//
// - ZIP, kullanıcının seçtiği parolayla korunur: WinZip AES (yöntem 99, AE-1/AE-2) ya da eski ZipCrypto. Sayaç kipi küçük
//   uçlu olduğundan crypto.subtle'ın AES-CTR'si kullanılamaz; AES burada, PBKDF2 ve HMAC crypto.subtle'da.
// - Dosya bütün olarak belleğe alınmaz: dizin sondan okunur, her JSON parça parça çözülür, açılır ve kayıt kayıt ayrıştırılır.
// - Bozuk tek kayıt atlanır; bozuk dosya (sağlama tutmuyor) açık bir hatayla durur, eksik gece sessizce geçilmez.
import { gunAnahtari } from './hcVeri.js';

const KAYNAK = 'com.huawei.health', DK = 60000, SAAT = 60 * DK, GUN = 24 * SAAT;
const PARCA = 1 << 18; // 256 KB
const BOZUK = 'Dosya bozuk ya da eksik inmiş. Huawei’den yeniden indirip dener misin?';

export class ParolaHatasi extends Error {
  constructor(gerekli = false) {
    super(gerekli ? 'Bu dosya parolalı. Huawei’den verini isterken belirlediğin parolayı yaz.' : 'Parola tutmadı. Huawei’den verini isterken belirlediğin parolayı yaz.');
    this.name = 'ParolaHatasi'; this.gerekli = gerekli;
  }
}

// Uzun işte ekran donmasın: yaklaşık 40 ms'de bir olay döngüsüne dönülür
let sonNefes = 0;
export async function nefes(zorla) {
  if (!zorla && Date.now() - sonNefes < 40) return;
  await new Promise((r) => setTimeout(r));
  sonNefes = Date.now();
}

// ---------- CRC-32 ve ZipCrypto
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function crcEkle(c, b) { for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return c; }

function zipCrypto(parola) {
  let k0 = 0x12345678, k1 = 0x23456789, k2 = 0x34567890;
  const guncelle = (c) => {
    k0 = CRC[(k0 ^ c) & 255] ^ (k0 >>> 8); k1 = (Math.imul((k1 + (k0 & 255)) | 0, 134775813) + 1) | 0; k2 = CRC[(k2 ^ (k1 >>> 24)) & 255] ^ (k2 >>> 8);
  };
  parola.forEach(guncelle);
  return (b) => { for (let i = 0; i < b.length; i++) { const t = (k2 | 2) & 0xffff; guncelle(b[i] ^= (Math.imul(t, t ^ 1) >>> 8) & 255); } return b; };
}

// ---------- AES (yalnızca şifreleme; T tabloları küçük uçlu sütun düzeninde, anahtar akışı 32 bitlik sözcüklerle XOR'lanır)
const S = new Uint8Array(256), T0 = new Uint32Array(256), T1 = new Uint32Array(256), T2 = new Uint32Array(256), T3 = new Uint32Array(256);
const iki = (x) => ((x << 1) ^ (x & 128 ? 0x11b : 0)) & 255; // GF(2^8)'de 2 ile çarpma
S[0] = 0x63;
for (let i = 0, p = 1, q = 1; i < 255; i++) { // p ile q çarpmaya göre birbirinin tersi
  const t = q ^ (q << 1) ^ (q << 2) ^ (q << 3) ^ (q << 4);
  S[p] = (t ^ (t >> 8) ^ 0x63) & 255;
  p ^= iki(p); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9;
}
S.forEach((s, i) => {
  const t = iki(s) | (s << 8) | (s << 16) | ((iki(s) ^ s) << 24);
  T0[i] = t; T1[i] = (t << 8) | (t >>> 24); T2[i] = (t << 16) | (t >>> 16); T3[i] = (t << 24) | (t >>> 8);
});
const karma = (a, b, c, d) => T0[a & 255] ^ T1[(b >>> 8) & 255] ^ T2[(c >>> 16) & 255] ^ T3[d >>> 24];
const sonTur = (a, b, c, d) => S[a & 255] | (S[(b >>> 8) & 255] << 8) | (S[(c >>> 16) & 255] << 16) | (S[d >>> 24] << 24);
function aesAnahtar(k) {
  const n = k.length / 4, w = new Uint32Array(4 * (n + 7));
  w.set(new Uint32Array(Uint8Array.from(k).buffer));
  for (let i = n, rc = 1; i < w.length; i++) {
    let t = w[i - 1];
    if (i % n === 0) { t = (t >>> 8) | (t << 24); t = sonTur(t, t, t, t) ^ rc; rc = iki(rc); } else if (n > 6 && i % n === 4) t = sonTur(t, t, t, t);
    w[i] = w[i - n] ^ t;
  }
  return w;
}
// d: 32 bitlik sözcükler; her 16 bayt, sayaç bloğunun (a, b, c, e) şifrelenmişiyle XOR'lanır, a her blokta bir artar (2^32 blok = 64 GB, taşmaz)
function aesXor(w, d, a, b, c, e) {
  const son = w.length - 4;
  for (let p = 0; p < d.length; p += 4, a = (a + 1) | 0) {
    let x0 = a ^ w[0], x1 = b ^ w[1], x2 = c ^ w[2], x3 = e ^ w[3];
    for (let r = 4; r < son; r += 4) {
      const y0 = karma(x0, x1, x2, x3) ^ w[r], y1 = karma(x1, x2, x3, x0) ^ w[r + 1], y2 = karma(x2, x3, x0, x1) ^ w[r + 2];
      x3 = karma(x3, x0, x1, x2) ^ w[r + 3]; x0 = y0; x1 = y1; x2 = y2;
    }
    d[p] ^= sonTur(x0, x1, x2, x3) ^ w[son]; d[p + 1] ^= sonTur(x1, x2, x3, x0) ^ w[son + 1];
    d[p + 2] ^= sonTur(x2, x3, x0, x1) ^ w[son + 2]; d[p + 3] ^= sonTur(x3, x0, x1, x2) ^ w[son + 3];
  }
}
/** Tek blok AES şifreleme (bilinen yanıt sınaması için) */
export function aesBlok(anahtar, blok) {
  const d = new Uint32Array(4);
  aesXor(aesAnahtar(anahtar), d, ...new Uint32Array(Uint8Array.from(blok).buffer));
  return new Uint8Array(d.buffer);
}

// ---------- Açma (inflate): DecompressionStream('deflate-raw') olmayan eski WebView için; çıktıyı parça parça verir
function agac(uz) { // kod uzunlukları → düz arama tablosu (sembol << 4 | uzunluk)
  const say = new Uint16Array(16), sira = new Uint16Array(16);
  for (const u of uz) if (u) say[u]++;
  for (let i = 1; i < 15; i++) sira[i + 1] = (sira[i] + say[i]) << 1;
  const t = new Uint16Array(1 << Math.max(1, ...uz));
  uz.forEach((u, s) => {
    if (!u) return;
    let k = sira[u]++, ters = 0;
    for (let i = 0; i < u; i++, k >>= 1) ters = (ters << 1) | (k & 1);
    for (; ters < t.length; ters += 1 << u) t[ters] = (s << 4) | u;
  });
  return t;
}
const UZ_TABAN = [], UZ_EK = [], MESAFE_TABAN = [], MESAFE_EK = [];
for (let i = 0, t = 3; i < 28; i++) { UZ_EK[i] = i < 8 ? 0 : (i >> 2) - 1; UZ_TABAN[i] = t; t += 1 << UZ_EK[i]; }
UZ_TABAN[28] = 258; UZ_EK[28] = 0;
for (let i = 0, t = 1; i < 30; i++) { MESAFE_EK[i] = i < 4 ? 0 : (i >> 1) - 1; MESAFE_TABAN[i] = t; t += 1 << MESAFE_EK[i]; }
const KOD_SIRA = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
let sabitL, sabitM;
export function* sisir(g) {
  const PEN = 32768, SINIR = PEN + PARCA, o = new Uint8Array(SINIR + 66000);
  let p = 0, verilen = 0, i = 0, bit = 0, n = 0;
  const hata = (kosul) => { if (kosul) throw new Error(BOZUK); };
  const doldur = () => { while (n <= 24) { hata(i > g.length + 8); bit |= (g[i++] | 0) << n; n += 8; } };
  const al = (k) => { doldur(); const v = bit & ((1 << k) - 1); bit >>>= k; n -= k; return v; };
  const kod = (t) => { if (n < 15) doldur(); const e = t[bit & (t.length - 1)], u = e & 15; hata(!u); bit >>>= u; n -= u; return e >> 4; };
  const bosalt = () => { const c = o.slice(verilen, p); o.copyWithin(0, p - PEN, p); p = verilen = PEN; return c; };
  for (let bitti = 0; !bitti;) {
    bitti = al(1);
    const tur = al(2);
    let L = null, M = null;
    hata(tur === 3);
    if (tur === 0) {
      i -= n >> 3; bit = n = 0;
      const u = g[i] | (g[i + 1] << 8);
      hata(i + 4 + u > g.length || (u ^ 0xffff) !== (g[i + 2] | (g[i + 3] << 8)));
      o.set(g.subarray(i + 4, i + 4 + u), p); p += u; i += 4 + u;
    } else if (tur === 1) {
      L = sabitL ??= agac(Uint8Array.from({ length: 288 }, (_, s) => (s < 144 ? 8 : s < 256 ? 9 : s < 280 ? 7 : 8)));
      M = sabitM ??= agac(new Uint8Array(30).fill(5));
    } else {
      const hl = al(5) + 257, hd = al(5) + 1, hc = al(4) + 4, cu = new Uint8Array(19), uz = new Uint8Array(hl + hd);
      for (let k = 0; k < hc; k++) cu[KOD_SIRA[k]] = al(3);
      const C = agac(cu);
      for (let k = 0; k < uz.length;) {
        const s = kod(C);
        if (s < 16) { uz[k++] = s; continue; }
        const son = k + (s === 16 ? 3 + al(2) : s === 17 ? 3 + al(3) : 11 + al(7));
        hata(son > uz.length || (s === 16 && !k));
        uz.fill(s === 16 ? uz[k - 1] : 0, k, son); k = son;
      }
      L = agac(uz.subarray(0, hl)); M = agac(uz.subarray(hl));
    }
    while (L) {
      const s = kod(L);
      if (s === 256) break;
      if (s < 256) o[p++] = s;
      else {
        hata(s > 285);
        let uzunluk = UZ_TABAN[s - 257] + al(UZ_EK[s - 257]);
        const ms = kod(M);
        hata(ms > 29);
        const m = MESAFE_TABAN[ms] + al(MESAFE_EK[ms]);
        hata(m > p);
        for (; uzunluk--; p++) o[p] = o[p - m];
      }
      if (p >= SINIR) yield bosalt();
    }
    hata(i - (n >> 3) > g.length);
    if (p >= SINIR) yield bosalt();
  }
  if (p > verilen) yield o.slice(verilen, p);
}
export async function* sisirAkis(kaynak) {
  let ds = null, hata = null;
  try { ds = new DecompressionStream('deflate-raw'); } catch { /* Chrome 103 öncesi: kendi açıcımız */ }
  if (!ds) {
    const l = [];
    for await (const b of kaynak) l.push(b);
    yield* sisir(new Uint8Array(await new Blob(l).arrayBuffer()));
    return;
  }
  const y = ds.writable.getWriter(), ok = ds.readable.getReader();
  (async () => { for await (const b of kaynak) await y.write(b); await y.close(); })().catch((e) => { hata ??= e; y.abort(e).catch(() => {}); });
  try { for (;;) { const { value, done } = await ok.read(); if (done) return; yield value; } } catch (e) { throw hata || e; } finally { ok.cancel().catch(() => {}); }
}

// ---------- ZIP dizini (js/appleDosya.js de kullanır; o kendi hata cümlesini verir)
export async function zipDizini(oku, boy, zipDegil = 'Bu bir ZIP dosyası değil. Huawei’den gelen dosyayı açmadan, olduğu gibi seç.') {
  const k = await oku(Math.max(0, boy - 65577), boy), v = new DataView(k.buffer);
  let e = k.length - 22;
  while (e >= 0 && !(v.getUint32(e, true) === 0x06054b50 && e + 22 + v.getUint16(e + 20, true) <= k.length)) e--;
  if (e < 0) throw new Error(zipDegil);
  const buyuk = (w, o) => Number(w.getBigUint64(o, true));
  let sayi = v.getUint16(e + 10, true), uz = v.getUint32(e + 12, true), bas = v.getUint32(e + 16, true);
  if (e >= 20 && v.getUint32(e - 20, true) === 0x07064b50) { // ZIP64
    const w = new DataView((await oku(buyuk(v, e - 12), buyuk(v, e - 12) + 56)).buffer);
    if (w.getUint32(0, true) === 0x06064b50) { sayi = buyuk(w, 32); uz = buyuk(w, 40); bas = buyuk(w, 48); }
  }
  const b = await oku(bas, bas + uz), d = new DataView(b.buffer), l = [];
  for (let p = 0; l.length < sayi; ) {
    if (d.getUint32(p, true) !== 0x02014b50) throw new RangeError();
    const adU = d.getUint16(p + 28, true), ekU = d.getUint16(p + 30, true), ekBas = p + 46 + adU;
    const x = { bayrak: d.getUint16(p + 8, true), yontem: d.getUint16(p + 10, true), zaman: d.getUint16(p + 12, true), crc: d.getUint32(p + 16, true),
      sikisik: d.getUint32(p + 20, true), acik: d.getUint32(p + 24, true), yer: d.getUint32(p + 42, true), ad: new TextDecoder().decode(b.subarray(p + 46, ekBas)) };
    for (let q = ekBas; q + 4 <= ekBas + ekU;) {
      const id = d.getUint16(q, true), u = d.getUint16(q + 2, true);
      if (id === 1) ['acik', 'sikisik', 'yer'].filter((a) => x[a] === 0xffffffff).forEach((a, i) => { x[a] = buyuk(d, q + 4 + 8 * i); });
      if (id === 0x9901 && x.yontem === 99) Object.assign(x, { ae: d.getUint16(q + 4, true), guc: d.getUint8(q + 8), gercek: d.getUint16(q + 9, true) });
      q += 4 + u;
    }
    l.push({ gercek: x.yontem, ...x });
    p = ekBas + ekU + d.getUint16(p + 32, true);
  }
  return l;
}

// ---------- Tek girdi: çöz → aç → parça parça ver
const sha1 = (ad) => ({ name: ad, hash: 'SHA-1' });
// Denenecek parolalar: yazıldığı gibi, baştaki/sondaki boşluksuz; harf ASCII dışıysa eski kitaplıkların düşük bayt biçimi de
function parolaAdaylari(p) {
  return [...new Set([p, p.trim()])].filter(Boolean).flatMap((x) => [new TextEncoder().encode(x), ...(/[^\x00-\x7f]/.test(x) ? [Uint8Array.from(x, (h) => h.charCodeAt(0) & 255)] : [])]);
}
async function* coz(b, x, adaylar, ilerle) {
  let bas = 0, son = b.length, sifre = null, sayac = 1;
  if (x.yontem === 99) {
    const sb = crypto.subtle, tuz = x.guc * 4 + 4, ab = x.guc * 8 + 8;
    bas = tuz + 2; son -= 10;
    if (![1, 2, 3].includes(x.guc) || son < bas) throw new Error(BOZUK);
    let a = null;
    for (const p of adaylar) {
      const k = await sb.importKey('raw', p, 'PBKDF2', false, ['deriveBits']);
      const t = new Uint8Array(await sb.deriveBits({ ...sha1('PBKDF2'), salt: b.subarray(0, tuz), iterations: 1000 }, k, (2 * ab + 2) * 8));
      if (t[2 * ab] === b[tuz] && t[2 * ab + 1] === b[tuz + 1]) { a = t; break; }
    }
    if (!a) throw new ParolaHatasi();
    const imza = new Uint8Array(await sb.sign('HMAC', await sb.importKey('raw', a.subarray(ab, 2 * ab), sha1('HMAC'), false, ['sign']), b.subarray(bas, son)));
    if (imza.subarray(0, 10).some((y, i) => y !== b[son + i])) throw new ParolaHatasi();
    const w = aesAnahtar(a.subarray(0, ab));
    sifre = (c) => { // sözcük hizası için 16'nın katı boy
      const u = c.length % 16 ? new Uint8Array(Math.ceil(c.length / 16) * 16) : c;
      if (u !== c) u.set(c);
      aesXor(w, new Uint32Array(u.buffer), sayac, 0, 0, 0); sayac += u.length / 16;
      return u.subarray(0, c.length);
    };
  } else if (x.bayrak & 1) {
    const beklenen = (x.bayrak & 8 ? x.zaman >>> 8 : x.crc >>> 24) & 255;
    // Tek baytlık denetimden 256'da bir yanlış parola da geçer. Sondaki boşluklu ve boşluksuz hâl birlikte geçerse boşluksuz (son aday) alınır.
    for (const p of adaylar) { const c = zipCrypto(p); if (c(b.slice(0, 12))[11] === beklenen) sifre = c; }
    if (!sifre) throw new ParolaHatasi();
    bas = 12;
  }
  for (let p = bas; p < son; p += PARCA) {
    const c = b.slice(p, Math.min(son, p + PARCA));
    yield sifre ? sifre(c) : c;
    ilerle(Math.min(son, p + PARCA) - p);
    await nefes();
  }
}
async function girdiOku(oku, x, adaylar, ilerle, ver) {
  if ((x.bayrak & 0x40) || ![0, 8].includes(x.gercek)) throw new Error('Bu ZIP’in sıkıştırma türü desteklenmiyor.');
  const y = new DataView((await oku(x.yer, x.yer + 30)).buffer);
  if (y.getUint32(0, true) !== 0x04034b50) throw new RangeError();
  const veri = x.yer + 30 + y.getUint16(26, true) + y.getUint16(28, true), b = await oku(veri, veri + x.sikisik);
  if (b.length !== x.sikisik) throw new RangeError();
  const ham = coz(b, x, adaylar, ilerle);
  let crc = -1, boy = 0;
  try {
    for await (const c of x.gercek === 8 ? sisirAkis(ham) : ham) {
      boy += c.length;
      if (boy > x.acik) throw new Error(BOZUK); // bildirilenden büyük: bozuk ya da şişirilmiş dosya
      if (x.ae !== 2) crc = crcEkle(crc, c);
      ver(c);
      await nefes();
    }
    if (boy !== x.acik || (x.ae !== 2 && ((crc ^ -1) >>> 0) !== x.crc)) throw new Error(BOZUK);
  } catch (e) {
    if (e instanceof ParolaHatasi) throw e;
    if (x.bayrak & 1 && x.yontem !== 99) throw new ParolaHatasi(); // ZipCrypto'nun tek baytlık denetimi 256'da bir yanlış parolayı geçirir
    throw new Error(BOZUK);
  }
}

// ---------- JSON'u bütün olarak ayrıştırmadan dizideki kayıtları tek tek ver ([{…},{…}] ya da { "x": [{…}] })
function kayitAyikla(isle) {
  let kalan = new Uint8Array(0), derin = 0, dizi = 0, metin = false, kacis = false;
  const cozucu = new TextDecoder(), oku = (b, i, s) => JSON.parse(`[${cozucu.decode(b.subarray(i, s))}]`);
  return (yeni) => {
    let i = kalan.length, b = yeni, bas = i ? 0 : -1;
    if (i) { b = new Uint8Array(i + yeni.length); b.set(kalan); b.set(yeni, i); }
    const sinir = [];
    for (; i < b.length; i++) {
      const c = b[i];
      if (metin) { if (kacis) kacis = false; else if (c === 92) kacis = true; else if (c === 34) metin = false; continue; }
      if (c === 34) metin = true;
      else if (c === 123 || c === 91) { derin++; if (c === 91 && !dizi) dizi = derin; else if (dizi && derin === dizi + 1) bas = i; }
      else if (c === 125 || c === 93) { if (dizi && derin === dizi + 1 && bas >= 0) { sinir.push(bas, i + 1); bas = -1; } else if (derin === dizi) dizi = 0; derin--; }
    }
    kalan = bas < 0 ? new Uint8Array(0) : b.slice(bas);
    if (!sinir.length) return;
    let l = [];
    try { l = oku(b, sinir[0], sinir[sinir.length - 1]); } catch { // hızlı yol tutmadı: kayıtlar tek tek, bozuk olan atlanır
      for (let s = 0; s < sinir.length; s += 2) try { l.push(...oku(b, sinir[s], sinir[s + 1])); } catch { /* atla */ }
    }
    for (const r of l) try { if (r) isle(r); } catch { /* tek bozuk kayıt */ }
  };
}

// ---------- Huawei kayıtları → Kiloa
const EVRE = { PROFESSIONAL_SLEEP_SHALLOW: 'light', PROFESSIONAL_SLEEP_DREAM: 'rem', PROFESSIONAL_SLEEP_DEEP: 'deep', PROFESSIONAL_SLEEP_WAKE: 'awake', PROFESSIONAL_SLEEP_NOON: 'noon' };
const OLCU = { // anahtar → [tür, JSON alanları]
  DATA_POINT_DYNAMIC_HEARTRATE: ['nabiz'], DYNAMIC_HEART_RATE: ['nabiz', 'bpm'], DATA_POINT_NEW_REST_HEARTRATE: ['dinlenme'], DATA_POINT_REST_HEARTRATE: ['dinlenme'],
  RESTING_HEART_RATE: ['dinlenme', 'restBpm', 'oldRestBpm'], BLOOD_OXYGEN_SATURATION: ['spo2', 'spo2', 'avgSaturation'],
  WEIGHT_BODYFAT_BROAD: ['kilo', 'bodyWeight', 'weight'], WEIGHT_BODYFAT: ['kilo', 'bodyWeight', 'weight'], BODY_WEIGHT: ['kilo', 'bodyWeight', 'weight'],
};
const ARALIK = { nabiz: [25, 250], dinlenme: [30, 150], spo2: [50, 100], kilo: [20, 400] };
const iso = (ms) => new Date(ms).toISOString(), son1 = (l) => l[l.length - 1], sirala = (l) => l.sort((a, b) => a.b - b.b);
const nesne = (v) => (typeof v === 'string' ? JSON.parse(v || '{}') : v);
function olcuDegeri(ham, alanlar) {
  const v = nesne(ham);
  return v && typeof v === 'object' ? Number(alanlar.map((a) => v[a]).find((x) => Number(x) > 0)) : Number(v);
}
// Sıralı ve çakışmasız aralıklar; "dolu" (öncelikli) aralıkların kapladığı yer çıkarılır
function cakismasiz(l, dolu = []) {
  const s = [];
  let j = 0, son = 0;
  for (const x of l.sort((a, b) => a.b - b.b || b.s - a.s)) {
    let b = Math.max(x.b, son);
    while (dolu[j]?.s <= b) j++;
    for (let k = j; b < x.s; k++) {
      const d = dolu[k], u = d ? Math.min(x.s, d.b) : x.s;
      if (u > b) s.push({ b, s: u, e: x.e });
      b = d ? Math.max(b, d.s) : x.s;
    }
    son = Math.max(son, x.s);
  }
  return s;
}
function toplayici(enEski) {
  const sinir = enEski ? new Date(enEski + 'T00:00:00').getTime() : 0, ileri = Date.now() + GUN;
  const evreler = [[], [], [], []], dizi = [], nabiz = {}, adim = {}, olcu = { dinlenme: new Map(), spo2: new Map(), kilo: new Map() }; // evreler: birleşik, öteki, şekerleme (birleşik, öteki)
  let gB = 0, gS = 0, gA = ''; // son günün önbelleği: milyonlarca nokta için Date kurulmasın
  const gunu = (ms) => { if (ms < gB || ms >= gS) { const d = new Date(ms); gA = gunAnahtari(d); d.setHours(0, 0, 0, 0); gB = d.getTime(); d.setDate(d.getDate() + 1); gS = d.getTime(); } return gA; };
  const gecerli = (ms, pay = 0) => ms > 1e12 && ms >= sinir - pay && ms < ileri;
  const nokta = (p, r, birlesik) => {
    const e = EVRE[p.key], o = OLCU[p.key];
    if (!e && !o) return;
    const b = Number(p.startTime || r.startTime), s = Number(p.endTime || r.endTime || b);
    if (e) { // bir gün pay: sınır gecesi yarım kalmasın, oturum aşağıda kalkış gününe göre süzülür
      if (!gecerli(b, GUN) || !(s > b) || s - b > 12 * SAAT) return;
      const l = evreler[(e === 'noon' ? 2 : 0) + (birlesik ? 0 : 1)], u = son1(l);
      if (u && u.s === b && u.e === e) u.s = s; else l.push({ b, s, e });
      return;
    }
    const [tur, ...alan] = o, v = olcuDegeri(p.value, alan);
    if (!gecerli(b) || !(v >= ARALIK[tur][0] && v <= ARALIK[tur][1])) return;
    if (tur !== 'nabiz') { if (!olcu[tur].has(b)) olcu[tur].set(b, v); return; }
    // Dakika kutusu: komşu dosyalarda yinelenen nokta ve sık ölçülen antrenman ortalamayı çekmesin
    const g = (nabiz[gunu(b)] ??= { min: v, max: v, top: new Float32Array(1500), say: new Uint16Array(1500) }), d = Math.floor((b - gB) / DK);
    g.min = Math.min(g.min, v); g.max = Math.max(g.max, v); g.top[d] += v; g.say[d]++;
  };
  return {
    saglik(r) { for (const p of r.samplePoints || []) try { if (p) nokta(p, r, Number(r.mergedFlag) === 1); } catch { /* tek bozuk nokta */ } },
    // Dakikada telefon ve saat ayrı satır yazabilir: toplanmaz, büyüğü alınır
    adim(r) {
      const rd = String(r.recordDay ?? '').replace(/\D/g, ''), gun = /^20\d{6}$/.test(rd) ? `${rd.slice(0, 4)}-${rd.slice(4, 6)}-${rd.slice(6)}` : '';
      for (const x of Array.isArray(r.sportDataUserData) ? r.sportDataUserData : [r]) {
        const b = Number(x?.startTime), bilgi = nesne(x?.sportBasicInfos) || x;
        if (!gecerli(b, GUN)) continue;
        const n = (Array.isArray(bilgi) ? bilgi : [bilgi]).reduce((a, y) => a + (Number(y?.steps ?? y?.step) || 0), 0), t = gun || gunu(b), dk = Math.floor(b / DK);
        if (!(n > 0 && n < 1e5) || (enEski && t < enEski)) continue;
        const g = (adim[t] ??= new Map());
        if (n > (g.get(dk) || 0)) g.set(dk, n);
      }
    },
    dizi(r) {
      if (Number(r.type) !== 700013) return;
      const o = nesne(r.summaryData), ms = (x) => Number(x) * (Number(x) < 1e11 ? 1000 : 1), b = ms(o?.fallAsleepTime), s = ms(o?.wakeupTime);
      if (gecerli(b, GUN) && s > b && s - b <= 16 * SAAT) dizi.push({ b, s });
    },
    bitir() {
      const temiz = (ilk, oteki) => { const l = cakismasiz(ilk); return sirala([...l, ...cakismasiz(oteki, l)]); };
      const uyku = [], kisa = [], ekle = (st, x) => { const u = son1(st); if (u && u.e === x.e && u.s === x.b) u.s = x.s; else st.push({ ...x }); }; // bitişik aynı evre tek parça
      for (const x of temiz(evreler[0], evreler[1])) {
        let o = son1(uyku);
        if (!o || x.b - o.s > SAAT) uyku.push(o = { b: x.b, s: x.b, st: [] });
        if (x.b > o.s) ekle(o.st, { b: o.s, s: x.b, e: 'awake' }); // ölçülmeyen ara uyku sayılmaz (hcVeri.js kuralı)
        ekle(o.st, x); o.s = x.s;
      }
      for (const x of temiz(evreler[2], evreler[3])) { const o = son1(kisa); if (o && x.b - o.s <= 10 * DK) o.s = x.s; else kisa.push({ b: x.b, s: x.s, st: [], kisa: true }); }
      const bos = (x) => !uyku.some((o) => o.b < x.s && x.b < o.s);
      uyku.push(...kisa.filter(bos));
      for (const x of dizi.sort((a, b) => (b.s - b.b) - (a.s - a.b))) if (bos(x)) uyku.push({ ...x, st: [] }); // evresi olmayan gece: yalnızca yatış ve kalkış
      const son = sirala(uyku.filter((o) => o.s >= sinir)), gunler = new Set(), gun = (t) => (gunler.add(t), t);
      const geceler = new Set(son.filter((o) => !o.kisa).map((o) => gunAnahtari(new Date(o.s))));
      const noktalar = (m) => [...m].sort((a, b) => a[0] - b[0]), dizili = (o) => Object.entries(o).sort((a, b) => a[0].localeCompare(b[0]));
      const orn = (m) => noktalar(m).map(([ms, value]) => (gun(gunu(ms)), { startDate: iso(ms), value, sourceId: KAYNAK }));
      const c = {
        uyku: son.map((o) => (gun(gunAnahtari(new Date(o.s))), { startDate: iso(o.b), endDate: iso(o.s), sourceId: KAYNAK,
          stages: o.st.map((e) => ({ startDate: iso(e.b), endDate: iso(e.s), stage: e.e, durationMinutes: (e.s - e.b) / DK })) })),
        dinlenmeNabiz: orn(olcu.dinlenme),
        nabiz: dizili(nabiz).map(([t, g]) => {
          let top = 0, n = 0;
          g.say.forEach((k, i) => { if (k) { top += g.top[i] / k; n++; } });
          return { t: gun(t), min: Math.round(g.min), ort: Math.round(top / n), max: Math.round(g.max) };
        }),
        spo2: orn(olcu.spo2),
        adim: dizili(adim).map(([t, g]) => ({ t: gun(t), deger: [...g.values()].reduce((a, n) => a + n, 0) })),
        kilo: noktalar(olcu.kilo).map(([zaman, kg]) => ({ t: gun(gunu(zaman)), kg: Math.round(kg * 100) / 100, zaman, kaynakAd: 'Huawei Health' })),
      };
      const s = [...gunler].sort();
      return { ...c, ozet: { gece: geceler.size, gun: s.length, ilk: s[0] || null, son: s[s.length - 1] || null } };
    },
  };
}

const DOSYA = [[/health detail data[^/]*(\/[^/]*)?\.json$/, 'saglik'], [/sport per minute merged data[^/]*(\/[^/]*)?\.json$/, 'adim'], [/sample sequence data[^/]*(\/[^/]*)?\.json$/, 'dizi']];
const dosyaTuru = (ad) => (/__macosx\//i.test(ad) ? null : DOSYA.find(([re]) => re.test(ad.toLowerCase().replace(/\\/g, '/').replace(/[\s_-]+/g, ' ')))?.[1]);

/** Huawei veri ZIP'i → { uyku, dinlenmeNabiz, nabiz, spo2, adim, kilo, ozet }. Parola gerekli ya da yanlışsa ParolaHatasi. */
export async function huaweiZipOku(dosya, { parola = '', ilerleme = () => {}, enEski = '' } = {}) {
  const ham = dosya instanceof ArrayBuffer ? new Uint8Array(dosya) : dosya, bellek = ham instanceof Uint8Array, boy = bellek ? ham.length : ham.size;
  const oku = async (a, b) => (bellek ? ham.slice(a, b) : new Uint8Array(await ham.slice(a, b).arrayBuffer()));
  try {
    const l = (await zipDizini(oku, boy)).map((x) => ({ ...x, tur: dosyaTuru(x.ad) })).filter((x) => x.tur && x.acik);
    if (!l.length) throw new Error('Bu ZIP’te Huawei Sağlık verisi bulunamadı. Verini isterken “Sağlık” başlığını seçtiğinden emin ol.');
    if (l.some((x) => x.bayrak & 1) && !parola) throw new ParolaHatasi(true);
    if (l.some((x) => x.yontem === 99) && !globalThis.crypto?.subtle) throw new Error('Bu tarayıcı parolalı dosyayı açamıyor.');
    const adaylar = parolaAdaylari(String(parola)), t = toplayici(enEski), toplam = l.reduce((a, x) => a + x.sikisik, 0) || 1;
    let bitti = 0;
    for (const x of l) {
      await girdiOku(oku, x, adaylar, (n) => ilerleme(Math.min(1, (bitti += n) / toplam)), kayitAyikla(t[x.tur]));
      await nefes(true);
    }
    ilerleme(1);
    return t.bitir();
  } catch (e) {
    throw e instanceof RangeError ? new Error(BOZUK) : e;
  }
}
