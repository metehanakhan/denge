// Barkod okuyucu (EAN-13, EAN-8, UPC-A): iPhone'da tarayıcının kendi okuyucusu (BarcodeDetector) kapalı olduğu için.
// Bağımlılık yok, görüntü telefondan çıkmaz. Satır satır parlaklık okunur, çubuk enleri modüle oranlanır, denetim basamağı
// tutan ve en az iki satırda aynı çıkan numara döner. Arayüzü BarcodeDetector ile aynı: detect(kaynak) → [{ rawValue }].
const SOL = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map((x) => [...x].map(Number)); // L (ve R): boşluk/çubuk enleri
const TERS = SOL.map((x) => [...x].reverse()); // G
const ILK = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

export function eanGecerli(kod) {
  if (!/^(\d{8}|\d{13})$/.test(kod)) return false;
  const d = [...kod].map(Number), son = d.pop();
  return (10 - (d.reverse().reduce((a, x, i) => a + x * (i % 2 ? 1 : 3), 0) % 10)) % 10 === son;
}

// Parlaklık satırı → kenar yerleri (piksel altı). Eşik yereldir: gölge ve parlama satırı bozmasın. kenar[0] koyuya geçiştir.
export function kenarlar(l) {
  const n = l.length, P = Math.max(12, Math.round(n / 24));
  const enAz = new Float32Array(n), enCok = new Float32Array(n);
  // Kayan pencerede en az / en çok: parçalara bölünüp iki yönden taranır (O(n))
  for (const [cikti, f] of [[enAz, Math.min], [enCok, Math.max]]) {
    const w = 2 * P + 1, on = new Float32Array(n), arka = new Float32Array(n);
    for (let i = 0; i < n; i++) on[i] = i % w ? f(on[i - 1], l[i]) : l[i];
    for (let i = n - 1; i >= 0; i--) arka[i] = i === n - 1 || (i + 1) % w === 0 ? l[i] : f(arka[i + 1], l[i]);
    for (let i = 0; i < n; i++) cikti[i] = f(arka[Math.max(0, i - P)], on[Math.min(n - 1, i + P)]);
  }
  const k = [];
  let koyu = false, onceki = 0;
  for (let i = 0; i < n; i++) {
    const fark = enCok[i] - enAz[i];
    const d = fark < 24 ? 1 : l[i] - (enCok[i] + enAz[i]) / 2; // düz bölge: açık sayılır
    if (i && (d < 0) !== koyu) { const t = Math.abs(d - onceki) > 1e-6 ? onceki / (onceki - d) : 0; k.push(i - 1 + Math.min(1, Math.max(0, t))); koyu = !koyu; }
    else if (!i && d < 0) koyu = true, k.push(0);
    onceki = d;
  }
  return k;
}

// Dört en → rakam. Kenardan kenara (aynı yönlü) uzaklıklar da tartılır: mürekkep yayılması çubuğu kalınlaştırır, bunları bozmaz.
function rakam(e, i, kumeler) {
  const a = e[i], b = e[i + 1], c = e[i + 2], d = e[i + 3], m = (a + b + c + d) / 7;
  let en = null, ikinci = 9;
  for (const [tur, kume] of kumeler) for (let r = 0; r < 10; r++) {
    const s = kume[r];
    const h = Math.abs(a + b - (s[0] + s[1]) * m) / m + Math.abs(b + c - (s[1] + s[2]) * m) / m + 0.35 * (Math.abs(a / m - s[0]) + Math.abs(b / m - s[1]) + Math.abs(c / m - s[2]) + Math.abs(d / m - s[3]));
    if (!en || h < en.h) { ikinci = en ? en.h : 9; en = { h, r, tur }; } else if (h < ikinci) ikinci = h;
  }
  return en.h < 1.15 && ikinci - en.h > 0.12 ? { ...en, m } : null;
}
const tek = (e, i, n, m) => { for (let j = 0; j < n; j++) if (e[i + j] < m * 0.35 || e[i + j] > m * 1.9) return false; return true; };

function yonluCoz(e) { // e[0] ilk çubuk
  for (let i = 0; i + 42 < e.length; i += 2) {
    const m0 = (e[i] + e[i + 1] + e[i + 2]) / 3;
    if (!tek(e, i, 3, m0) || (i && e[i - 1] < m0 * 4)) continue; // başta sessiz bölge
    for (const yari of [6, 4]) {
      const boy = 3 + yari * 4 + 5 + yari * 4 + 3;
      if (i + boy > e.length || (i + boy < e.length && e[i + boy] < m0 * 3)) continue;
      let p = i + 3, kod = '', desen = '', tamam = true, m = m0;
      for (let j = 0; j < yari && tamam; j++, p += 4) {
        const r = rakam(e, p, yari === 6 ? [['L', SOL], ['G', TERS]] : [['L', SOL]]);
        if (!r || r.m < m * 0.6 || r.m > m * 1.6) tamam = false; else { kod += r.r; desen += r.tur; m = r.m; }
      }
      if (!tamam || !tek(e, p, 5, m)) continue;
      p += 5;
      for (let j = 0; j < yari && tamam; j++, p += 4) {
        const r = rakam(e, p, [['R', SOL]]);
        if (!r || r.m < m * 0.6 || r.m > m * 1.6) tamam = false; else { kod += r.r; m = r.m; }
      }
      if (!tamam || !tek(e, p, 3, m)) continue;
      if (yari === 6) { const ilk = ILK.indexOf(desen); if (ilk < 0) continue; kod = ilk + kod; }
      if (eanGecerli(kod)) return kod;
    }
  }
  return null;
}
// Keskinleştirme: odağı kaçmış karede ince çubuklar birbirine karışır; satırın kendi bulanığı çıkarılır
function keskin(l, r, guc) {
  const n = l.length, o = new Float32Array(n);
  for (let i = 0; i < n; i++) { let t = 0; for (let d = -r; d <= r; d++) t += l[Math.min(n - 1, Math.max(0, i + d))]; o[i] = l[i] + guc * (l[i] - t / (2 * r + 1)); }
  return o;
}
// Bir parlaklık satırı → numara ya da null (iki yönde; önce olduğu gibi, olmazsa keskinleştirilmiş)
export const satirCoz = (l) => tekCoz(l) || tekCoz(keskin(l, 2, 2)) || tekCoz(keskin(l, 3, 4));
function tekCoz(l) {
  const k = kenarlar(l);
  if (k.length < 44) return null;
  const e = []; for (let i = 1; i < k.length; i++) e.push(k[i] - k[i - 1]);
  if (e.length % 2 === 0) e.pop(); // çubukla başlar, çubukla biter
  return yonluCoz(e) || yonluCoz(e.reverse());
}

// Görüntü (RGBA) → numara. Yatay ve dikey satırlar, ortadan dışa; komşu üç satır ortalanır (gürültü).
export function goruntuCoz({ data, width: W, height: H }, { enAz = 2, satir = 17 } = {}) {
  const oy = new Map();
  for (const dik of [false, true]) {
    const boy = dik ? H : W, en = dik ? W : H, l = new Float32Array(boy);
    if (boy < 95) continue;
    for (let s = 0; s < satir; s++) {
      const y = Math.round(en / 2 + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * (en * 0.84 / satir));
      if (y < 1 || y > en - 2) continue;
      for (let x = 0; x < boy; x++) {
        let t = 0;
        for (let d = -1; d <= 1; d++) { const p = 4 * (dik ? x * W + y + d : (y + d) * W + x); t += data[p] * 0.3 + data[p + 1] * 0.59 + data[p + 2] * 0.11; }
        l[x] = t / 3;
      }
      const kod = satirCoz(l);
      if (kod) { const n = (oy.get(kod) || 0) + 1; oy.set(kod, n); if (n >= enAz) return kod; }
    }
  }
  return null;
}

export class BarkodOkuyucu {
  constructor() { this.tuval = document.createElement('canvas'); this.c = this.tuval.getContext('2d', { willReadFrequently: true }); this.son = null; }
  // kaynak: video ya da resim. Videoda numara iki karede üst üste aynı çıkmalı ya da bir karede üç satır tutmalı.
  async detect(kaynak) {
    const w = kaynak.videoWidth || kaynak.naturalWidth || kaynak.width, h = kaynak.videoHeight || kaynak.naturalHeight || kaynak.height;
    if (!w || !h) return [];
    const video = !!kaynak.videoWidth;
    for (const enUzun of video ? [1280] : [1600, 900]) {
      const o = Math.min(1, enUzun / Math.max(w, h));
      this.tuval.width = Math.round(w * o); this.tuval.height = Math.round(h * o);
      this.c.drawImage(kaynak, 0, 0, this.tuval.width, this.tuval.height);
      const g = this.c.getImageData(0, 0, this.tuval.width, this.tuval.height);
      const kesin = goruntuCoz(g, { enAz: 3 }), kod = kesin || goruntuCoz(g, { enAz: 1 });
      if (kesin || (kod && kod === this.son)) { this.son = null; return [{ rawValue: kod }]; }
      if (kod) this.son = kod; // bu karede tek satır: sonraki karede doğrulanır
      if (kod && !video && goruntuCoz(g, { enAz: 2, satir: 41 })) return [{ rawValue: kod }];
    }
    return [];
  }
}
