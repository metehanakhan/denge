// Asistanın eğitilmiş anlama modeli (saf JS, internetsiz, bağımlılıksız; docs/tasarim/ASISTAN_EGITIM.md).
// Küçük bir sinir ağı: cümledeki kelime, harf öbeği ve kelime ikilisi parçaları → gömme vektörlerinin toplamı → LayerNorm →
// sınıf puanı. Sınıflar: bilgi konuları (bilgi:<id>, sg:<id>), sohbet ve uygulama niyetleri (n:<niyet>), komutlar (k-…) ve
// kayıt sorguları (s-…). Ağırlıklar js/zeka/model.bin'de (4 bit); eğitim tools/asistan-egitim/ altında yapılır.
// Model cevap metni ÜRETMEZ: yalnız kullanıcının ne demek istediğini tahmin eder. Cevap kaynaklı bilgi bankasından ya da
// telefondaki kayıtlardan gelir. Model yüklenmediyse tahmin() boş döner ve asistan eski kurallarıyla çalışmayı sürdürür.
export const MODEL_YOL = 'js/zeka/model.bin';
export const BILGI_YOL = 'js/zeka/bilgi.json';

let M = null; // { kova, d, ng, k, T, etiket, os, cs, b, C, Q }

// ---------- Metin sadeleştirme: tools/asistan-egitim/veri.py norm() ile birebir aynı olmalı ----------
const DUZ = { ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g', â: 'a', à: 'a', á: 'a', ä: 'a', î: 'i', í: 'i', ï: 'i', û: 'u', ú: 'u', ù: 'u', é: 'e', è: 'e', ê: 'e', ô: 'o' };
export function sadelestirZ(s) {
  return String(s ?? '').replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase().replace(/[ıöüşçğâàáäîíïûúùéèêô]/g, (c) => DUZ[c]).replace(/\u0307/g, '')
    .replace(/['’`´]/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\./g, (m, i, t) => (/\d/.test(t[i - 1] || '') && /\d/.test(t[i + 1] || '') ? m : ' '))
    .replace(/([a-z])\1{2,}/g, '$1').replace(/\s+/g, ' ').trim();
}

// ---------- Parçalar (crc32 ile kovaya) ----------
const CRC = new Uint32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
const kov = (s, m) => { let c = 0xFFFFFFFF; for (let i = 0; i < s.length; i++) c = CRC[(c ^ s.charCodeAt(i)) & 255] ^ (c >>> 8); return ((c ^ 0xFFFFFFFF) >>> 0) % m; };
export function parcalar(n, kova, ng) {
  const w = n.split(' ').filter(Boolean);
  const f = [];
  for (const x of w) {
    const y = /^\d+(\.\d+)*$/.test(x) ? '#' : x;
    f.push(kov(`w${y}`, kova));
    const z = `<${y}>`;
    for (const k of ng) if (z.length > k) for (let i = 0; i + k <= z.length; i++) f.push(kov(k + z.slice(i, i + k), kova));
  }
  for (let i = 0; i + 1 < w.length; i++) f.push(kov(`b${w[i].slice(0, 6)} ${w[i + 1].slice(0, 6)}`, kova));
  return f.length ? f : [0];
}

// ---------- Yükleme ----------
export function modelOku(veri) {
  const u = veri instanceof ArrayBuffer ? new Uint8Array(veri) : new Uint8Array(veri.buffer, veri.byteOffset, veri.byteLength);
  if (String.fromCharCode(...u.slice(0, 4)) !== 'KZK1') throw new Error('model biçimi tanınmadı');
  const a = u.slice().buffer; // hizalı kopya
  const n = new DataView(a).getUint32(4, true);
  const b = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 8, n)));
  let y = 8 + n;
  const f = (l) => { const r = new Float32Array(a, y, l); y += l * 4; return r; };
  const os = f(b.kova), cs = f(b.k), bias = f(b.k);
  const C = new Int8Array(a, y, b.k * b.d); y += b.k * b.d; y += (4 - (y % 4)) % 4;
  const Q = b.bit === 4 ? new Uint8Array(a, y, (b.kova * b.d) / 2) : new Int8Array(a, y, b.kova * b.d);
  return { ...b, os, cs, b: bias, C, Q };
}
export const modelKur = (veri) => { M = modelOku(veri); return M; };
export const modelVar = () => !!M;
export const modelBilgi = () => (M ? { surum: M.surum, sinif: M.k, kova: M.kova, boyut: M.d } : null);
export function modelBirak() { M = null; }

// ---------- Tahmin: [{ e: etiket, p: olasılık }], en olası önde ----------
// m verilirse o model kullanılır (js/zeka/uygulama.bin ikinci, ayrı modeldir)
export function tahmin(metin, n = 5, m = M) {
  if (!m) return [];
  const t = sadelestirZ(metin);
  if (!t) return [];
  const { d, k, Q, os, C, cs, T } = m;
  // Bir cevapta aynı cümle modele defalarca sorulur; son hesaplar bellekte durur
  let bel = BELLEK.get(m); if (!bel) BELLEK.set(m, (bel = new Map()));
  const eski = bel.get(t); if (eski) return ilkler(eski, m.etiket, n);
  const f = parcalar(t, m.kova, m.ng);
  const h = new Float32Array(d);
  for (const i of f) {
    const s = os[i];
    if (m.bit === 4) { const o = (i * d) / 2; for (let j = 0; j < d; j += 2) { const v = Q[o + j / 2]; h[j] += ((v & 15) - 8) * s; h[j + 1] += ((v >> 4) - 8) * s; } }
    else { const o = i * d; for (let j = 0; j < d; j++) h[j] += Q[o + j] * s; }
  }
  const kk = 1 / Math.sqrt(f.length);
  let ort = 0; for (let j = 0; j < d; j++) { h[j] *= kk; ort += h[j]; } ort /= d;
  let v = 0; for (let j = 0; j < d; j++) { h[j] -= ort; v += h[j] * h[j]; }
  const ss = 1 / Math.sqrt(v / d + 1e-5); for (let j = 0; j < d; j++) h[j] *= ss;
  const z = new Float32Array(k);
  let en = -Infinity;
  for (let c = 0; c < k; c++) { let x = 0; const o = c * d; for (let j = 0; j < d; j++) x += C[o + j] * h[j]; z[c] = (x * cs[c] + m.b[c]) / T; if (z[c] > en) en = z[c]; }
  let top = 0; for (let c = 0; c < k; c++) { z[c] = Math.exp(z[c] - en); top += z[c]; }
  for (let c = 0; c < k; c++) z[c] /= top;
  if (bel.size >= 12) bel.delete(bel.keys().next().value);
  bel.set(t, z); return ilkler(z, m.etiket, n);
}
const BELLEK = new WeakMap();
function ilkler(z, etiket, n) {
  const l = [];
  if (n >= 60) { for (let c = 0; c < z.length; c++) l.push({ e: etiket[c], p: z[c] }); l.sort((x, y) => y.p - x.p); return l.length > n ? l.slice(0, n) : l; }
  for (let c = 0; c < z.length; c++) { const p = z[c]; if (l.length < n || p > l[l.length - 1].p) { l.push({ e: etiket[c], p }); l.sort((x, y) => y.p - x.p); if (l.length > n) l.pop(); } }
  return l;
}
