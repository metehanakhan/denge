// 3B manken: MakeHuman CC0 gövdesinden üretilmiş 32 varyant (2 cinsiyet × 16 kilo seviyesi), her biri 12 açılık
// WebP şeridi (img/manken/<id>.webp). Üretim: tools/manken/ (Blender, derleme aracı). Burada 3B kütüphane yok:
// görüntü katmanları + SVG halkalar. Halkalar her varyantın 3B elipsinden, Blender kamerasıyla aynı formülle izdüşürülür.
//
// Saf kısım (testli): seviyeBki, seviyeOlcu, karisim, elipsKaris, izdus, elipsYolu, durum, seviye, hedefSeviye, zamanCizelgesi
// Görünüm: mankenKur(el, secenek) — Ölçüm ekranındaki kart.

export const YOL = 'img/manken/';
export const KARE_SAYI = 12;
// Varyant konumu bulunurken bölge ağırlıkları (omuz, ön kol, bilek modelde güvenilmez: doğrulama.md)
export const AGIRLIK = { bel: 3, karin: 2, kalca: 2, gogus: 1.5, boyun: 1, kol: 1, uyluk: 1, baldir: 0.5 };
export const SOL_SUTUN = ['kol', 'onkol', 'bilek', 'uyluk', 'baldir'];
export const SAG_SUTUN = ['boyun', 'omuz', 'gogus', 'bel', 'karin', 'kalca'];
// Varsayılan görünüm (V2): yalnızca 4 temel bölge; dikeyde birbirine yakın bel ve karın ayrı yanlarda,
// böylece her etiket kendi halkasının hizasında kalır ve çizgiler yatay gider.
export const TEMEL_SAG = ['boyun', 'karin'];
export const TEMEL_SOL = ['bel', 'kalca'];
// arka: manken arkasını dönmüşse (Tümü'nde kol ve bacak halkaları görüntünün öbür yanına geçer) sütunlar yer değiştirir;
// yoksa sol koldan çıkan çizgi gövdenin üstünden geçip sağ sütundaki çizgileri keser (Denetim 8 / C21).
export function sutunlar(tum, arka = false) {
  if (!tum) return { sag: TEMEL_SAG, sol: TEMEL_SOL };
  return arka ? { sag: SOL_SUTUN, sol: SAG_SUTUN } : { sag: SAG_SUTUN, sol: SOL_SUTUN };
}
// Halkanın tamamı gövde ortasının öbür yanında mı (yan bakışta öne sarkan kol). merkez: bel halkasının ortası (px).
export const ortaninOtesinde = (sol, y, merkez) => (sol ? y.sol.x > merkez : y.sag.x < merkez);
// Bütün etiketlerin düzeni: { sol: [[etiket, sira, uc, dikey]], sag: [...] }. halka: [{ b, y: elipsYolu sonucu, sol, ...ek }].
// Önce olağan sütunlar; iki sütunun çizgileri çakışırsa ortanın ötesindeki halkanın etiketi öbür sütuna geçer (yalnız
// çakışma azalıyorsa). Yan bakışta gövdenin önündeki bilek çizgisi karın çizgisinin üstüne binmesin diye (Denetim 8 / C21).
export function etiketDuzeni(halka, { H, W, sutun = ETIKET_SUTUN, merkez }) {
  const diz = (solda) => {
    const g = { sol: [], sag: [] };
    for (const h of halka) { const s0 = solda(h); g[s0 ? 'sol' : 'sag'].push({ ...h, ankor: s0 ? h.y.sol : h.y.sag }); }
    const yer = { sol: etiketYerlesimi(g.sol, H, { kenar: sutun, sol: true }), sag: etiketYerlesimi(g.sag, H, { kenar: W - sutun, sol: false }) };
    const yol = (sol) => yer[sol ? 'sol' : 'sag'].map(([e, sira, uc, d]) => ({ e, p: yolParcalari(etiketCizgisi(e.ankor, e.y, sol ? sutun : W - sutun, sol, sira, uc, d)) }));
    const a = yol(true), b = yol(false), cakisan = new Set();
    let n = 0;
    for (const x of a) for (const z of b) if (x.p.some((u) => z.p.some((v) => parcaCakisir(u, v)))) { n++; cakisan.add(x.e.b); cakisan.add(z.e.b); }
    for (const l of [a, b]) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i].p.some((u) => l[j].p.some((v) => parcaCakisir(u, v)))) n++;
    return { yer, n, cakisan };
  };
  let en = diz((h) => h.sol);
  const tasinan = new Set();
  while (en.n) {
    const aday = halka.find((h) => !tasinan.has(h.b) && en.cakisan.has(h.b) && ortaninOtesinde(h.sol, h.y, merkez));
    if (!aday) break;
    tasinan.add(aday.b);
    const yeni = diz((h) => (tasinan.has(h.b) ? !h.sol : h.sol));
    if (yeni.n >= en.n) break;
    en = yeni;
  }
  return en.yer;
}
export const arkaMi = (kam, kare) => Math.cos((kam.acilar[kare] * Math.PI) / 180) < -0.01;
// Etiket çizgisi: halkanın ucundan önce yatay olarak dışarı, sonra dikey, sonra etikete.
// Çapraz çizgi gövdenin üstünden geçerdi; yatay kol halkanın hizasında kalır.
// sira: sütundaki dirsekli çizginin sırası; dikey parçalar iç içe kayar, birbirinin üstüne binmez.
// uc: halkanın ucundan dikey parçaya en az uzaklık (iki halkanın ucu üst üste geldiğinde 0 olur, bkz. etiketYerlesimi).
// dikey: dikey parçanın x'i verilirse sira/uc yerine o kullanılır (etiketYerlesimi iç içe dizer).
export function etiketCizgisi(ankor, y, kenar, sol, sira = 0, uc = 6, dikey = null) {
  const pay = 9 + 7 * sira;
  const dis = dikey ?? (sol ? Math.min(ankor.x - uc, kenar + pay) : Math.max(ankor.x + uc, kenar - pay));
  const f = (n) => n.toFixed(1);
  if (Math.abs(y - ankor.y) < 1) return `M${f(ankor.x)},${f(ankor.y)} L${f(kenar)},${f(y)}`;
  return `M${f(ankor.x)},${f(ankor.y)} L${f(dis)},${f(ankor.y)} L${f(dis)},${f(y)} L${f(kenar)},${f(y)}`;
}

const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

// Denetim 8 / C21: üretim verisinde (tools/manken/geometri.py, kalça = kasık ile göbek arası en geniş yatay kesit) iri
// erkek varyantlarında (e08–e15) karın sarkması en geniş kesit sayılmış; kalça halkası göbek hizasına (karın halkasının
// 3,5 cm altı) çıkmış. Halka kalçanın en geniş yerinde olmalı: karın halkasına KALCA_PAY cm'den yakın kalça halkası,
// en yakın düzgün varyantın kalça halkasıyla (aynı yükseklik ve derinlik) değiştirilir; eksenler çevre oranında ölçeklenir.
// Çevre verisi (seviye bulma) değişmez; yalnız çizilen halka düzelir.
export const KALCA_PAY = 8;
const duzeltilmis = new WeakMap();
export function kalcaDuzelt(liste) {
  if (duzeltilmis.has(liste)) return duzeltilmis.get(liste);
  const iyi = (v) => v.elips?.kalca && v.elips?.karin && v.elips.kalca[1] <= v.elips.karin[1] - KALCA_PAY;
  const sonuc = liste.map((v, i) => {
    if (!v.elips?.kalca || iyi(v)) return v;
    let j = -1;
    for (let d = 1; d < liste.length && j < 0; d++) { if (i - d >= 0 && iyi(liste[i - d])) j = i - d; else if (i + d < liste.length && iyi(liste[i + d])) j = i + d; }
    if (j < 0) return v;
    const t = liste[j].elips.kalca, o = (v.cevre?.kalca && liste[j].cevre?.kalca) ? v.cevre.kalca / liste[j].cevre.kalca : 1;
    return { ...v, elips: { ...v.elips, kalca: [t[0], t[1], t[2], ...t.slice(3).map((x) => x * o)] } };
  });
  duzeltilmis.set(liste, sonuc);
  return sonuc;
}

// Manken sahnesinin ölçüsü (W: kart içi genişlik, css px): görüntü kutusu ortada, etiket sütunları iki yanda.
export const ETIKET_SUTUN = 70;
export const ETIKET_ARA = 46;
export function sahneOlcusu(kam, W) {
  const imgW = Math.min(W - 2 * 30, 440);
  const imgH = imgW * kam.boy / kam.en;
  // Dikey boşluk kırpılır: başın üstü ile zemin arası + pay (kadraj kolların genişliğine göre seçildiği için üstte boşluk kalır)
  const boyCm = (kam.merkez[2] / 0.505) * 100;
  const zKonum = -kam.merkez[1] * 100;
  const tepeY = Math.min(...[0, 3, 6, 9].map((k) => izdus(kam, [0, boyCm, zKonum], k).y));
  const zeminY = izdus(kam, [0, 0, zKonum], 0).y;
  const ox = (W - imgW) / 2, oy = 14 - tepeY * imgH;
  const H = Math.round((zeminY - tepeY) * imgH + 40);
  return { imgW, imgH, ox, oy, H, zKonum };
}
// Etiketlerin dikey yerleşimi (çakışmasız): istenen y = halkanın ucu; aralık ≥ ETIKET_ARA (etiket 30 + 16 boşluk).
// Dönüş: [etiket, sira, uc] (sira: dirsekli çizginin sütundaki sırası; uc: halkanın ucundan dikey parçaya pay; ikisi de
// etiketCizgisi'ne verilir). kenar ve sol verilmezse kesişme denetlenmez.
// Denetim 8 / C21 (K3): çizgiler kesişmez ve üst üste binmez (parcaCakisir). Çakışma olursa sırasıyla: (1) üstteki
// etiket alttakinin halka ucunun üstüne kaydırılır (üstündekiler de birlikte yukarı itilir); (2) halka uçları
// ETIKET_YAKIN px'ten yakınsa (ör. eğik bakışta ön kol ve bilek) iki etiket yer değiştirir. Etiket sırası anatomiye
// ters çevrilmez: uçları daha uzak iki etiket (ör. Karın ve Kalça) asla yer değiştirmez.
export const ETIKET_YAKIN = 12;
export function etiketYerlesimi(l, H, { ara = ETIKET_ARA, kenar = null, sol = true } = {}) {
  l.sort((a, c) => a.ankor.y - c.ankor.y);
  let onceki = -Infinity;
  for (const e of l) { e.y = Math.max(e.ankor.y, onceki + ara); onceki = e.y; }
  let sonraki = H - 18;
  for (let i = l.length - 1; i >= 0; i--) { l[i].y = Math.min(l[i].y, sonraki); sonraki = l[i].y - ara; }
  // Dirsek sırası etiket yuvasının sırasıyla (yukarıdan aşağı): üstteki yuvanın dikey parçası dışta kalır
  const siralar = () => { let n = 0; const s = new Map([...l].sort((a, c) => a.y - c.y).map((e) => [e, Math.abs(e.y - e.ankor.y) < 1 ? 0 : n++])); return l.map((e) => [e, s.get(e)]); };
  if (kenar == null) return siralar().map(([e, sira]) => [e, sira, 6]);
  const ilk = l.map((e) => e.y);
  const UST = 17;
  // i. etiketi en çok hedef y'ye çeker, üstündekileri aralığı koruyarak iter; tepeye sığmazsa değişmez
  const yukari = (i, hedef) => {
    const y = l.map((e) => e.y);
    y[i] = Math.min(y[i], hedef);
    for (let k = i - 1; k >= 0; k--) y[k] = Math.min(y[k], y[k + 1] - ara);
    if (y[0] < UST || y.every((v, k) => v === l[k].y)) return false;
    l.forEach((e, k) => { e.y = y[k]; });
    return true;
  };
  // Aşağı inen dirsekler iç içe: alttaki yuvanın dikey parçası içte (gövdeye yakın), aralarında en az 3 px. Alttaki halkanın
  // ucu dışarıdaysa (kadında kalça, karından geniş) üsttekiler dışa kayar; böylece dikey parçalar üst üste binmez.
  const dikeyler = (uc) => {
    const asagi = l.filter((e) => e.y - e.ankor.y >= 1).sort((a, c) => a.y - c.y);
    const m = new Map();
    let sonraki = null;
    for (let k = asagi.length - 1; k >= 0; k--) {
      const e = asagi[k], pay = 9 + 7 * k;
      let x = sol ? Math.min(kenar + pay, e.ankor.x - uc) : Math.max(kenar - pay, e.ankor.x + uc);
      if (sonraki != null) x = sol ? Math.min(x, sonraki - 3) : Math.max(x, sonraki + 3);
      x = sol ? Math.max(x, kenar + 2) : Math.min(x, kenar - 2);
      m.set(e, x); sonraki = x;
    }
    return m;
  };
  for (const uc of [6, 0]) {
    l.forEach((e, i) => { e.y = ilk[i]; });
    const degisen = new Set();
    for (let tur = 0; tur <= 4 * l.length * l.length; tur++) {
      const dk = dikeyler(uc);
      const yer = siralar().map(([e, sira]) => [e, sira, uc, dk.get(e) ?? null]);
      const parca = yer.map(([e, sira, , d]) => yolParcalari(etiketCizgisi(e.ankor, e.y, kenar, sol, sira, uc, d)));
      let bulundu = null;
      for (let i = 0; i < yer.length && !bulundu; i++) for (let j = i + 1; j < yer.length && !bulundu; j++) {
        if (parca[i].some((a) => parca[j].some((b) => parcaCakisir(a, b)))) bulundu = [i, j];
      }
      if (!bulundu) return yer;
      const [i, j] = bulundu; // l ankor sırasında: i üstte
      if (l[j].ankor.y - 3 < l[i].y && yukari(i, l[j].ankor.y - 3)) continue;
      if (l[j].ankor.y - l[i].ankor.y < ETIKET_YAKIN && !degisen.has(`${i},${j}`)) { degisen.add(`${i},${j}`); [l[i].y, l[j].y] = [l[j].y, l[i].y]; continue; }
      break;
    }
  }
  l.forEach((e, i) => { e.y = ilk[i]; });
  const dk = dikeyler(6);
  return siralar().map(([e, sira]) => [e, sira, 6, dk.get(e) ?? null]);
}
// SVG yolu (yalnız M/L) → doğru parçaları; iki parça uç noktada değmeden kesişiyor mu
export function yolParcalari(yol) {
  const n = [...yol.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map((m) => ({ x: +m[1], y: +m[2] }));
  return n.slice(1).map((p, i) => [n[i], p]);
}
export function parcaKesisir([a, b], [c, d]) {
  const yon = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = yon(c, d, a), d2 = yon(c, d, b), d3 = yon(a, b, c), d4 = yon(a, b, d);
  const e = 1e-6;
  return ((d1 > e && d2 < -e) || (d1 < -e && d2 > e)) && ((d3 > e && d4 < -e) || (d3 < -e && d4 > e));
}
// Kesişme ya da binme: aynı yönde iki parça 2 px'ten yakın ve 1 px'ten uzun ortak aralıkta (K3: dikey parçalar 0,6 px arayla)
export function parcaCakisir(a, b) {
  if (parcaKesisir(a, b)) return true;
  const [p, q] = a, [r, t] = b;
  const ortak = (u1, u2, v1, v2) => Math.min(Math.max(u1, u2), Math.max(v1, v2)) - Math.max(Math.min(u1, u2), Math.min(v1, v2));
  const dik = (u, v) => Math.abs(u.x - v.x) < 0.05, yatay = (u, v) => Math.abs(u.y - v.y) < 0.05;
  if (dik(p, q) && dik(r, t) && Math.abs(p.x - r.x) < 2 && ortak(p.y, q.y, r.y, t.y) > 1) return true;
  return yatay(p, q) && yatay(r, t) && Math.abs(p.y - r.y) < 2 && ortak(p.x, q.x, r.x, t.x) > 1;
}

// Sıralı dizide x'in kesirli sırası (0 … n-1), uçlarda sınırlanır.
function kesirliSira(degerler, x) {
  const n = degerler.length;
  if (x <= degerler[0]) return 0;
  if (x >= degerler[n - 1]) return n - 1;
  for (let i = 0; i < n - 1; i++) {
    if (x < degerler[i + 1]) return i + (x - degerler[i]) / (degerler[i + 1] - degerler[i]);
  }
  return n - 1;
}

export const seviyeBki = (liste, bki) => kesirliSira(liste.map((v) => v.bki), bki);
export const seviyeBolge = (liste, b, cm) => kesirliSira(liste.map((v) => v.cevre[b]), cm);

// Ölçülerden ağırlıklı kesirli seviye; uygun ölçü yoksa null.
export function seviyeOlcu(liste, olcu) {
  let top = 0, ag = 0;
  for (const [b, w] of Object.entries(AGIRLIK)) {
    if (olcu[b] == null) continue;
    top += seviyeBolge(liste, b, olcu[b]) * w;
    ag += w;
  }
  return ag ? top / ag : null;
}

export function karisim(liste, p) {
  const q = sinirla(p, 0, liste.length - 1);
  const i0 = Math.floor(q);
  const i1 = Math.min(i0 + 1, liste.length - 1);
  return { i0, i1, t: i1 === i0 ? 0 : q - i0, p: q };
}

export function elipsKaris(liste, p, b) {
  const { i0, i1, t } = karisim(liste, p);
  const a = liste[i0].elips[b], c = liste[i1].elips[b];
  return a.map((x, i) => x + (c[i] - x) * t);
}

// MakeHuman cm (x, y yukarı, z öne) → Blender m (x, -z, y); ortografik kamera (tools/manken/render.py `kamera`).
// Dönen: x, y ∈ [0, 1] (sol üstten), d = görüş yönündeki derinlik (küçük = kameraya yakın).
export function izdus(kam, n, kare) {
  const a = (kam.acilar[kare] * Math.PI) / 180, e = (kam.yukseklik * Math.PI) / 180;
  const P = [n[0] / 100 - kam.merkez[0], -n[2] / 100 - kam.merkez[1], n[1] / 100 - kam.merkez[2]];
  const r = [Math.cos(a), Math.sin(a), 0];
  const f = [-Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), -Math.sin(e)];
  const u = [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)];
  const nok = (v, w) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2];
  const gen = kam.olcek * kam.en / kam.boy;
  return { x: 0.5 + nok(P, r) / gen, y: 0.5 - nok(P, u) / kam.olcek, d: nok(P, f) };
}

// Elips (9 sayı: merkez, a·e1, b·e2; cm) → önde kalan yarı (düz) ve arkada kalan yarı (kesikli) SVG yolları, px.
export function elipsYolu(kam, el, kare, w, h, ox = 0, oy = 0, adim = 48) {
  const c = el.slice(0, 3), A = el.slice(3, 6), B = el.slice(6, 9);
  const merkez = izdus(kam, c, kare);
  const nok = [];
  for (let i = 0; i <= adim; i++) {
    const t = (i / adim) * Math.PI * 2;
    const q = izdus(kam, [0, 1, 2].map((k) => c[k] + Math.cos(t) * A[k] + Math.sin(t) * B[k]), kare);
    nok.push({ x: ox + q.x * w, y: oy + q.y * h, on: q.d <= merkez.d });
  }
  const yol = (onMu) => {
    let d = '', acik = false;
    for (let i = 0; i < nok.length; i++) {
      const p = nok[i];
      const icinde = p.on === onMu || (i > 0 && nok[i - 1].on === onMu);
      if (icinde) { d += `${acik ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`; acik = true; } else acik = false;
    }
    return d;
  };
  const sol = nok.reduce((m, p) => (p.x < m.x ? p : m), nok[0]);
  const sag = nok.reduce((m, p) => (p.x > m.x ? p : m), nok[0]);
  return { on: yol(true), arka: yol(false), sol, sag, merkez: { x: ox + merkez.x * w, y: oy + merkez.y * h } };
}

// Yürüyen kareler: alfa ızgarasından eşik konturları (interpolasyonlu, zincirlenmiş çoklu çizgi).
export function konturlar(v, w, h, esik = 0.5) {
  const al = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : v[j * w + i]);
  const nokta = new Map();
  const kenarNokta = (anah, x0, y0, x1, y1, a, b) => {
    if (!nokta.has(anah)) { const t = (esik - a) / (b - a || 1e-9); nokta.set(anah, [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); }
    return anah;
  };
  const komsu = new Map();
  const bagla = (p, q) => { (komsu.get(p) || komsu.set(p, []).get(p)).push(q); (komsu.get(q) || komsu.set(q, []).get(q)).push(p); };
  for (let j = -1; j < h; j++) {
    for (let i = -1; i < w; i++) {
      const a = al(i, j), b = al(i + 1, j), c = al(i + 1, j + 1), d = al(i, j + 1);
      const k = (a > esik ? 8 : 0) | (b > esik ? 4 : 0) | (c > esik ? 2 : 0) | (d > esik ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const U = () => kenarNokta(`h${i},${j}`, i, j, i + 1, j, a, b);
      const R = () => kenarNokta(`v${i + 1},${j}`, i + 1, j, i + 1, j + 1, b, c);
      const D = () => kenarNokta(`h${i},${j + 1}`, i, j + 1, i + 1, j + 1, d, c);
      const L = () => kenarNokta(`v${i},${j}`, i, j, i, j + 1, a, d);
      const merkez = (a + b + c + d) / 4 > esik;
      switch (k) {
        case 1: case 14: bagla(L(), D()); break;
        case 2: case 13: bagla(D(), R()); break;
        case 3: case 12: bagla(L(), R()); break;
        case 4: case 11: bagla(U(), R()); break;
        case 6: case 9: bagla(U(), D()); break;
        case 7: case 8: bagla(L(), U()); break;
        case 5: if (merkez) { bagla(L(), U()); bagla(D(), R()); } else { bagla(L(), D()); bagla(U(), R()); } break;
        case 10: if (merkez) { bagla(L(), D()); bagla(U(), R()); } else { bagla(L(), U()); bagla(D(), R()); } break;
        default: break;
      }
    }
  }
  const gorulen = new Set(), sonuc = [];
  for (const bas of komsu.keys()) {
    if (gorulen.has(bas)) continue;
    const yol = [bas];
    gorulen.add(bas);
    let su = bas;
    for (;;) {
      const sonraki = komsu.get(su).find((q) => !gorulen.has(q));
      if (!sonraki) break;
      gorulen.add(sonraki); yol.push(sonraki); su = sonraki;
    }
    sonuc.push(yol.map((x) => nokta.get(x)));
  }
  return sonuc;
}

// ---------- Tarihe göre durum ----------
// s: store durumu. Dönen: o tarihteki kilo (son tartı ≤ tarih), BKİ, bölge başına son ölçüler ve tarihleri.
export function durum(s, tarih) {
  const t = s.tarti.filter((x) => x.t <= tarih);
  const kg = t.length ? t[t.length - 1].kg : s.tarti[0]?.kg ?? s.profil.kilo;
  const boy = (s.profil.boy || 170) / 100;
  const olcu = {}, olcuT = {};
  for (const o of s.olcum) {
    if (o.t > tarih) continue;
    for (const [k, v] of Object.entries(o)) if (k !== 't' && typeof v === 'number') { olcu[k] = v; olcuT[k] = o.t; }
  }
  return { kg, bki: kg / (boy * boy), olcu, olcuT };
}

// Kesirli seviye: ölçü varsa ölçüden (o günkü kiloya göre kaydırılarak), yoksa BKİ'den.
export function seviye(liste, s, tarih) {
  const d = durum(s, tarih);
  const pb = seviyeBki(liste, d.bki);
  const po = seviyeOlcu(liste, d.olcu);
  if (po == null) return pb;
  const enSon = Object.values(d.olcuT).sort().pop();
  const o = durum(s, enSon);
  return sinirla(po + pb - seviyeBki(liste, o.bki), 0, liste.length - 1);
}

// Hedef kilodaki tahmini hâl: bugünkü ölçü kaymasını koruyarak hedef BKİ'nin seviyesi.
export function hedefSeviye(liste, s, bugun) {
  const h = s.profil.hedefKilo;
  // Sıra 0: hamilelik / emzirmede (kayıt modu, calc.js kayitModu; bu modül bağımsız kalsın diye doğrudan) "hedefteki sen" yok
  if (!h || s.profil.saglik?.hamile) return null;
  const d = durum(s, bugun);
  const boy = (s.profil.boy || 170) / 100;
  const kayma = seviye(liste, s, bugun) - seviyeBki(liste, d.bki);
  return sinirla(seviyeBki(liste, h / (boy * boy)) + kayma, 0, liste.length - 1);
}

// Zaman kaydırıcısının durakları: ilk kayıttan bugüne tartı ve ölçü günleri (bugün her zaman son durak).
export function zamanCizelgesi(s, bugun) {
  const g = new Set([...s.tarti.map((x) => x.t), ...s.olcum.map((x) => x.t)].filter((t) => t <= bugun));
  g.add(bugun);
  return [...g].sort();
}

// Denetim 8 / C22: kaydırıcının ekseni kilo. Sol uç ilk kayıttaki kilo (ve tarihi), sağ uç hedef kilo; her durağın konumu
// o günkü kilonun yolda geldiği yer (0 … 1). Kilo geri çıkarsa başparmak geri gitmez (konumlar artan; aynı konumda son gün).
// Hedef yoksa eksen yine günlerdir (eşit aralık). Dönüş: duraklar kadar konum (hedef varsa sonuncusu 1).
export function zamanKonumlari(s, gunler, hedefVar) {
  if (!hedefVar) return gunler.map((_, i) => (gunler.length > 1 ? i / (gunler.length - 1) : 1));
  const kg0 = durum(s, gunler[0]).kg, yol = kg0 - s.profil.hedefKilo;
  let enCok = 0;
  const k = gunler.map((g) => (enCok = Math.max(enCok, yol > 0 ? sinirla((kg0 - durum(s, g).kg) / yol, 0, 1) : 0)));
  return [...k, 1];
}
// Kaydırıcı değeri (0 … 1) → en yakın durak; eşitlikte sonraki gün (bugün ve hedef öncelikli)
export function enYakinDurak(konumlar, v) {
  let en = 0;
  konumlar.forEach((k, i) => { if (Math.abs(k - v) <= Math.abs(konumlar[en] - v) + 1e-9) en = i; });
  return en;
}
export const ZAMAN_OLCEK = 1000;

// ---------- Görünüm ----------
let veriSoz = null;
export function mankenVeri() {
  veriSoz ??= fetch(YOL + 'manken.json').then((r) => { if (!r.ok) throw new Error('manken.json'); return r.json(); })
    .catch((e) => { veriSoz = null; throw e; });
  return veriSoz;
}

// Şerit önbelleği: yalnızca o an gereken varyantlar; decode() ile çözülmüş hâlde tutulur (en çok 4).
const seritler = new Map();
function serit(id) {
  if (seritler.has(id)) { const x = seritler.get(id); seritler.delete(id); seritler.set(id, x); return x.soz; }
  const img = new Image();
  img.decoding = 'async';
  img.src = YOL + id + '.webp';
  const soz = img.decode().then(() => img);
  seritler.set(id, { img, soz });
  while (seritler.size > 4) seritler.delete(seritler.keys().next().value);
  return soz;
}

const azHareket = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(n);
const farkYaz = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n));
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const kisaTarih = (a) => { const [, m, g] = a.split('-').map(Number); return `${g} ${AYLAR[m - 1]}`; };

// Kalıcı görünüm durumu (yeniden çizimde korunur)
const hal = { kare: 0, zamanTarih: null, karsilastir: false, secili: 'bel', tum: null }; // zamanTarih: null = bugün, 'hedef' ya da 'YYYY-AA-GG'
const HAFIZA = 'denge.manken';
const TUM_ANAHTAR = 'denge.manken.tum';
function tumOku() { try { return localStorage.getItem(TUM_ANAHTAR) === '1'; } catch { return false; } }
function tumYaz(x) { try { localStorage.setItem(TUM_ANAHTAR, x ? '1' : '0'); } catch {} }
function hafiza() { try { return JSON.parse(localStorage.getItem(HAFIZA) || 'null'); } catch { return null; } }
function hafizaYaz(x) { try { localStorage.setItem(HAFIZA, JSON.stringify(x)); } catch {} }

/**
 * Ölçüm ekranındaki etkileşimli manken.
 * el: boş kapsayıcı. secenek: { s (store durumu), bugun, adlar {bolge: ad}, onBolge(id) }
 */
export async function mankenKur(el, { s, bugun, adlar, onBolge }) {
  let veri;
  try { veri = await mankenVeri(); } catch { el.innerHTML = '<p class="ikincil kucuk">Manken yüklenemedi. İnternet yoksa ve uygulama yeni güncellendiyse bir kez çevrimiçi aç.</p>'; return; }
  if (!el.isConnected) return;
  const cins = s.profil.cinsiyet === 'k' ? 'k' : 'e';
  const liste = kalcaDuzelt(veri.varyantlar[cins]);
  const kam = veri.kamera[cins];
  const gunler = zamanCizelgesi(s, bugun);
  const hedefP = hedefSeviye(liste, s, bugun);
  const hedefVar = hedefP != null && s.profil.hedefKilo < durum(s, bugun).kg - 0.5;
  const sonDurak = gunler.length - 1 + (hedefVar ? 1 : 0);
  const zamanIndeks = () => (hal.zamanTarih === 'hedef' && hedefVar ? gunler.length : hal.zamanTarih && gunler.includes(hal.zamanTarih) ? gunler.indexOf(hal.zamanTarih) : gunler.length - 1);
  hal.zaman = zamanIndeks();
  const konumlar = zamanKonumlari(s, gunler, hedefVar);
  const hareketYok = azHareket();
  const ilkGun = gunler[0];
  const olcuVar = s.olcum.length > 0;
  hal.tum ??= tumOku();

  el.innerHTML = `
    <div class="m3-sahne m3-bekle" data-m3-sahne>
      <div class="m3-golge" aria-hidden="true"></div>
      <div class="m3-katman" data-katman="0"><img alt="" draggable="false"></div>
      <div class="m3-katman" data-katman="1"><img alt="" draggable="false"></div>
      <svg class="m3-svg" aria-hidden="false" role="group" aria-label="Ölçü bölgeleri: etikete ya da halkaya dokun"></svg>
      <span class="m3-rozet" data-m3-rozet hidden></span>
      ${hareketYok ? '' : '<span class="m3-ipucu" data-m3-ipucu>Çevirmek için sürükle</span>'}
    </div>
    ${hareketYok ? `<div class="bolumlu m3-acilar" role="group" aria-label="Görünüm">
      <button class="cip" data-m3-aci="0">Ön</button><button class="cip" data-m3-aci="3">Yan</button><button class="cip" data-m3-aci="6">Arka</button></div>` : ''}
    ${gunler.length > 1 || hedefVar ? `<div class="m3-zaman">
      <p class="m3-zaman-et" data-m3-tarih aria-live="polite"></p>
      <input type="range" min="0" max="${ZAMAN_OLCEK}" step="1" value="${Math.round(konumlar[hal.zaman] * ZAMAN_OLCEK)}" data-m3-zaman aria-label="Zaman: ilk kayıttan bugüne${hedefVar ? ' ve hedefe' : ''}">
      <div class="satir arasi m3-zaman-uc"><span>${fmt(durum(s, ilkGun).kg)} kg · ${kisaTarih(ilkGun)}</span><span>${hedefVar ? `${fmt(s.profil.hedefKilo)} kg hedef` : 'Bugün'}</span></div>
    </div>` : ''}`;
  // R6 (OLCUM.md): anahtar satırları yerine mankenin üstünde iki küçük bölmeli seçici
  el.insertAdjacentHTML('afterbegin', `<div class="m3-secim">
    <div class="bolumlu kucuk-b" role="group" aria-label="Bölgeler"><button type="button" class="cip" data-m3-tum-sec="0" aria-pressed="${!hal.tum}">Temel 4</button><button type="button" class="cip" data-m3-tum-sec="1" aria-pressed="${!!hal.tum}">Tümü</button></div>
    ${olcuVar && gunler.length > 1 ? `<div class="bolumlu kucuk-b" role="group" aria-label="Karşılaştır"><button type="button" class="cip" data-m3-kars-sec="0" aria-pressed="${!hal.karsilastir}">Bugün</button><button type="button" class="cip" data-m3-kars-sec="1" aria-pressed="${!!hal.karsilastir}" title="${kisaTarih(ilkGun)} hâlin kesikli çizgiyle">İlk ölçüm</button></div>` : ''}
  </div>`);

  const sahne = el.querySelector('[data-m3-sahne]');
  const katman = [...el.querySelectorAll('.m3-katman')];
  const svg = el.querySelector('.m3-svg');
  const rozet = el.querySelector('[data-m3-rozet]');
  const tarihEt = el.querySelector('[data-m3-tarih]');
  const zamanG = el.querySelector('[data-m3-zaman]');

  // Yerleşim: görüntü kutusu ortada, etiket sütunları iki yanda (görüntünün boş kenarlarıyla örtüşebilir)
  const W = sahne.clientWidth || 320;
  const SUTUN = ETIKET_SUTUN;
  const { imgW, imgH, ox, oy, H, zKonum } = sahneOlcusu(kam, W);
  sahne.style.height = `${H}px`;
  for (const k of katman) Object.assign(k.style, { left: `${ox}px`, top: `${oy}px`, width: `${imgW}px`, height: `${imgH}px` });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  const zemin = izdus(kam, [0, 0, zKonum], 0);
  Object.assign(el.querySelector('.m3-golge').style, { left: `${ox + imgW * 0.28}px`, width: `${imgW * 0.44}px`, top: `${oy + zemin.y * imgH - 10}px` });

  // ---- durum hesapları
  const pTarih = (i) => (i >= gunler.length ? hedefP : seviye(liste, s, gunler[i]));
  const olcuTarih = (i) => durum(s, gunler[Math.min(i, gunler.length - 1)]).olcu;
  const ilkOlcu = s.olcum.length ? durum(s, s.olcum[0].t).olcu : {};
  let p = pTarih(hal.zaman);
  let ciziliKare = -1, ciziliIds = '';

  async function katmanlar(pp) {
    const { i0, i1, t } = karisim(liste, pp);
    // Baskın varyant altta tam opak, diğeri üstte; çapraz geçişte gövde hiçbir an yarı saydam olmaz
    const alt = t < 0.5 ? i0 : i1, ust = t < 0.5 ? i1 : i0;
    const op = t < 0.5 ? t * 2 : (1 - t) * 2;
    const ids = `${liste[alt].id}|${liste[ust].id}`;
    if (ids !== ciziliIds) {
      const [a, b] = await Promise.all([serit(liste[alt].id), serit(liste[ust].id)]);
      if (!el.isConnected) return;
      katman[0].firstChild.src = a.src;
      katman[1].firstChild.src = b.src;
      ciziliIds = ids;
      sahne.classList.remove('m3-bekle');
    }
    katman[1].style.opacity = alt === ust ? 0 : op.toFixed(3);
  }

  function kareUygula() {
    const k = ((Math.round(hal.kare) % KARE_SAYI) + KARE_SAYI) % KARE_SAYI;
    for (const x of katman) x.firstChild.style.transform = `translateX(${(-k * 100) / KARE_SAYI}%)`;
    return k;
  }

  // ---- halkalar ve etiketler
  function halkalar(pp, k, olcu, fark, tahmini = false) {
    const satirlar = [];
    const sut = sutunlar(hal.tum, arkaMi(kam, k));
    const merkez = elipsYolu(kam, elipsKaris(liste, pp, 'bel'), k, imgW, imgH, ox, oy).merkez.x;
    const halka = [];
    // Seçili halka en üstte çizilir (parlak, kalın); diğerleri soluk
    for (const b of [...sut.sag, ...sut.sol].sort((a, c) => (a === hal.secili) - (c === hal.secili))) {
      const y = elipsYolu(kam, elipsKaris(liste, pp, b), k, imgW, imgH, ox, oy);
      const sol = sut.sol.includes(b);
      const f = fark?.[b];
      const renk = f == null || Math.abs(f) < 0.5 ? '' : f < 0 ? ' iyi' : ' artti';
      satirlar.push(`<g class="m3-halka${renk}${b === hal.secili ? ' secili' : ''}" data-bolge="${b}">
        <path class="arka" d="${y.arka}"/><path class="on" d="${y.on}"/><path class="hedef" d="${y.on}${y.arka}"/></g>`);
      halka.push({ b, y, sol, deger: olcu[b], f, tahmini });
    }
    const { sol: yerSol, sag: yerSag } = etiketDuzeni(halka, { H, W, sutun: SUTUN, merkez });
    const etiketCiz = (e, sol, sira, uc, dikey) => {
      const x = sol ? 2 : W - 2;
      const kenar = sol ? SUTUN : W - SUTUN;
      const deger = e.deger != null ? `${e.tahmini ? '≈ ' + Math.round(e.deger) : fmt(e.deger)} cm` : 'Ekle';
      const farkS = e.f != null && Math.abs(e.f) >= 0.1 ? `<tspan class="${e.f < 0 ? 'iyi' : 'artti'}" dx="4">${farkYaz(e.f)}</tspan>` : '';
      const cz = etiketCizgisi(e.ankor, e.y, kenar, sol, sira, uc, dikey);
      return `<g class="m3-etiket${e.deger == null ? ' bos' : ''}${e.b === hal.secili ? ' secili' : ''}" data-bolge="${e.b}" role="button" tabindex="0" aria-label="${adlar[e.b]}: ${e.deger != null ? fmt(e.deger) + ' santimetre' : 'ölçü yok, eklemek için dokun'}">
        <path class="cizgi-alt" d="${cz}"/><path class="cizgi" d="${cz}"/>
        <circle class="uc" cx="${e.ankor.x.toFixed(1)}" cy="${e.ankor.y.toFixed(1)}" r="2.5"/>
        <rect class="zemin" x="${sol ? 0 : W - SUTUN}" y="${(e.y - 17).toFixed(1)}" width="${SUTUN}" height="34" rx="9"/>
        <text x="${x + (sol ? 6 : -6)}" y="${(e.y - 3).toFixed(1)}" text-anchor="${sol ? 'start' : 'end'}" class="ad">${adlar[e.b]}</text>
        <text x="${x + (sol ? 6 : -6)}" y="${(e.y + 12).toFixed(1)}" text-anchor="${sol ? 'start' : 'end'}" class="deger">${deger}${farkS}</text></g>`;
    };
    svg.innerHTML = `<g data-siluet></g>${satirlar.join('')}${yerSol.map(([e, i, uc, d]) => etiketCiz(e, true, i, uc, d)).join('')}${yerSag.map(([e, i, uc, d]) => etiketCiz(e, false, i, uc, d)).join('')}`;
  }

  // ---- karşılaştırma silueti: ilk hâlin şerit karesinden alfa sınırı (yürüyen kareler), kesikli çizgi
  const siluetOnbellek = new Map();
  async function siluet(pp, k) {
    const { i0, i1, t } = karisim(liste, pp);
    const id = liste[t < 0.5 ? i0 : i1].id;
    const anah = `${id}:${k}`;
    if (!siluetOnbellek.has(anah)) {
      const img = await serit(id);
      const gw = 96, gh = Math.round(gw * kam.boy / kam.en);
      const c = document.createElement('canvas');
      c.width = gw; c.height = gh;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, k * kam.en, 0, kam.en, kam.boy, 0, 0, gw, gh);
      const a = x.getImageData(0, 0, gw, gh).data;
      const alfa = new Float32Array(gw * gh);
      for (let n = 0; n < alfa.length; n++) alfa[n] = a[n * 4 + 3] / 255;
      const sx = imgW / gw, sy = imgH / gh;
      const d = konturlar(alfa, gw, gh, 0.45).filter((l) => l.length > 8)
        .map((l) => 'M' + l.map(([px, py]) => `${(ox + px * sx).toFixed(1)},${(oy + py * sy).toFixed(1)}`).join('L')).join('');
      siluetOnbellek.set(anah, d);
    }
    return siluetOnbellek.get(anah);
  }

  async function ciz({ zorla = false } = {}) {
    const k = kareUygula();
    const i = Math.round(hal.zaman);
    const hedefte = i >= gunler.length;
    const olcu = olcuTarih(i);
    const fark = hal.karsilastir ? Object.fromEntries(Object.keys(olcu).map((b) => [b, ilkOlcu[b] != null ? olcu[b] - ilkOlcu[b] : null])) : null;
    await katmanlar(p);
    if (!el.isConnected) return;
    sahne.classList.toggle('hedefte', hedefte);
    rozet.hidden = !hedefte;
    if (hedefte) rozet.textContent = `Hedefteki sen, ${fmt(s.profil.hedefKilo)} kg, tahmini`;
    if (tarihEt) tarihEt.textContent = hedefte ? 'Hedefteki sen, tahmini' : i === gunler.length - 1 ? `Bugün, ${fmt(durum(s, gunler[i]).kg)} kg` : `${kisaTarih(gunler[i])}, ${fmt(durum(s, gunler[i]).kg)} kg`;
    // Hedefte: ölçü yok, o hâlin model çevreleri "≈" ile (tahmini)
    const tahmini = hedefte ? (() => { const m = karisim(liste, p); return Object.fromEntries(Object.keys(liste[0].cevre).map((b) => [b, liste[m.i0].cevre[b] + (liste[m.i1].cevre[b] - liste[m.i0].cevre[b]) * m.t])); })() : null;
    halkalar(p, k, hedefte ? tahmini : olcu, fark, hedefte);
    ciziliKare = k;
    if (hal.karsilastir) {
      const d = await siluet(seviye(liste, s, ilkGun), k);
      const g = svg.querySelector('[data-siluet]');
      if (g) g.innerHTML = `<path class="m3-siluet" d="${d}"/>`;
    }
  }

  // ---- kaydedince incelme animasyonu (çapraz geçiş + daralan halkalar + fark etiketleri)
  const bugunP = pTarih(gunler.length - 1);
  const onceki = hafiza();
  const imza = { p: bugunP, olcuT: s.olcum.at(-1)?.t || null, kg: durum(s, bugun).kg, cins };
  const oynat = !hareketYok && onceki && onceki.cins === cins && hal.zaman === gunler.length - 1 &&
    (Math.abs(onceki.p - bugunP) > 0.004 || onceki.olcuT !== imza.olcuT);
  hafizaYaz(imza);
  if (oynat) {
    p = onceki.p;
    await ciz();
    // Değişen bölgeler: son ölçü kaydı ile bir önceki
    const son = s.olcum.at(-1), oncekiKayit = s.olcum.at(-2);
    const degisim = [];
    if (son && onceki.olcuT !== son.t) {
      for (const [b, v] of Object.entries(son)) {
        if (b === 't' || typeof v !== 'number') continue;
        const eski = oncekiKayit ? durum(s, oncekiKayit.t).olcu[b] : null;
        if (eski != null && Math.abs(v - eski) >= 0.1) degisim.push([b, v - eski]);
      }
    }
    const kgFark = imza.kg - (onceki.kg ?? imza.kg);
    const p0 = onceki.p, t0 = performance.now(), SURE = 1200;
    await Promise.all([karisim(liste, p0), karisim(liste, bugunP)].flatMap((m) => [serit(liste[m.i0].id), serit(liste[m.i1].id)]));
    const adim = (tt) => {
      if (!el.isConnected) return;
      const o = Math.min(1, (tt - t0) / SURE);
      const e = o < 0.5 ? 4 * o * o * o : 1 - (-2 * o + 2) ** 3 / 2;
      p = p0 + (bugunP - p0) * e;
      katmanlar(p).then(() => halkalar(p, kareUygula(), olcuTarih(Math.round(hal.zaman)), null));
      if (o < 1) requestAnimationFrame(adim); else { p = bugunP; ciz({ zorla: true }); }
    };
    requestAnimationFrame(adim);
    try { navigator.vibrate?.(degisim.some(([, f]) => f < 0) || kgFark < 0 ? [12, 40, 12] : 10); } catch {}
    // Uçan fark etiketleri: küçülme yeşil, artış nötr (yargısız)
    const ucan = [...degisim.map(([b, f]) => ({ b, metin: `${farkYaz(f)} cm`, iyi: f < 0 }))];
    if (Math.abs(kgFark) >= 0.1) ucan.unshift({ b: null, metin: `${farkYaz(kgFark)} kg`, iyi: kgFark < 0 });
    ucan.slice(0, 5).forEach((u, n) => {
      const x = document.createElement('span');
      x.className = `m3-ucan${u.iyi ? ' iyi' : ''}`;
      x.textContent = u.b ? `${adlar[u.b]} ${u.metin}` : u.metin;
      x.style.top = `${14 + n * 30}px`;
      x.style.animationDelay = `${350 + n * 120}ms`;
      sahne.appendChild(x);
      setTimeout(() => x.remove(), 3600 + n * 120);
    });
  } else {
    await ciz();
  }

  // ---- döndürme: sürükle (eylemsizlik, en yakın açıya oturur) ya da Ön/Yan/Arka
  let suruklendi = false;
  if (!hareketYok) {
    let x0 = null, kare0 = 0, son = [], hiz = 0, akis = null;
    const PX = 26; // bir kare (30°) için parmak yolu
    sahne.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      cancelAnimationFrame(akis);
      x0 = e.clientX; kare0 = hal.kare; son = [[e.timeStamp, e.clientX]]; suruklendi = false;
    });
    sahne.addEventListener('pointermove', (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0;
      if (!suruklendi && Math.abs(dx) > 6) { suruklendi = true; sahne.setPointerCapture?.(e.pointerId); el.querySelector('[data-m3-ipucu]')?.remove(); }
      if (!suruklendi) return;
      son.push([e.timeStamp, e.clientX]); if (son.length > 5) son.shift();
      hal.kare = kare0 + dx / PX;
      const k = kareUygula();
      if (k !== ciziliKare) { ciziliKare = k; ciz(); }
    });
    const birak = () => {
      if (x0 == null) return;
      x0 = null;
      if (!suruklendi) return;
      // Sürüklemenin hemen ardından gelen tıklama yutulur; tıklama gelmezse (dokunmatik) sonraki dokunuş etkilenmesin
      setTimeout(() => { suruklendi = false; }, 0);
      const [a, b] = [son[0], son[son.length - 1]];
      hiz = b && a && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) / PX : 0; // kare / ms
      hiz = Math.max(-0.012, Math.min(0.012, hiz)); // en çok ~1,5 tur/sn; fırlatınca fazla dönmesin
      let t = performance.now();
      const ak = (tt) => {
        const dt = tt - t; t = tt;
        hiz *= Math.pow(0.992, dt);
        if (Math.abs(hiz) < 0.0015) { hal.kare = Math.round(hal.kare); const k = kareUygula(); if (k !== ciziliKare) ciz(); return; }
        hal.kare += hiz * dt;
        const k = kareUygula();
        if (k !== ciziliKare) { ciziliKare = k; ciz(); }
        akis = requestAnimationFrame(ak);
      };
      akis = requestAnimationFrame(ak);
    };
    sahne.addEventListener('pointerup', birak);
    sahne.addEventListener('pointercancel', birak);
    // Sürükleme sonrası tıklama bölge kartını açmasın
    sahne.addEventListener('click', (e) => { if (suruklendi) { e.stopPropagation(); e.preventDefault(); suruklendi = false; } }, true);
  } else {
    el.querySelectorAll('[data-m3-aci]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m3Aci === Math.round(hal.kare) % 12)));
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-m3-aci]');
      if (!b) return;
      hal.kare = +b.dataset.m3Aci;
      el.querySelectorAll('[data-m3-aci]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      ciz();
    });
  }

  // ---- zaman kaydırıcısı ve karşılaştırma
  // Kilo ekseni (C22): sürüklerken en yakın durak gösterilir, bırakınca başparmak o durağa oturur; oklar durak durak gider
  const durakSec = (i, oturt = false) => {
    if (i !== hal.zaman) {
      hal.zaman = i;
      hal.zamanTarih = i >= gunler.length ? 'hedef' : i === gunler.length - 1 ? null : gunler[i];
      p = pTarih(i);
      ciz();
    }
    if (oturt) zamanG.value = Math.round(konumlar[i] * ZAMAN_OLCEK);
    zamanG.setAttribute('aria-valuetext', i >= gunler.length ? 'Hedef' : kisaTarih(gunler[i]));
  };
  zamanG?.addEventListener('input', () => durakSec(enYakinDurak(konumlar, +zamanG.value / ZAMAN_OLCEK)));
  zamanG?.addEventListener('change', () => durakSec(hal.zaman, true));
  zamanG?.addEventListener('keydown', (e) => {
    const i = { ArrowLeft: hal.zaman - 1, ArrowDown: hal.zaman - 1, ArrowRight: hal.zaman + 1, ArrowUp: hal.zaman + 1, Home: 0, End: sonDurak }[e.key];
    if (i == null) return;
    e.preventDefault();
    durakSec(sinirla(i, 0, sonDurak), true);
  });
  const secimIsaretle = (ad, v) => el.querySelectorAll(`[${ad}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute(ad) === (v ? '1' : '0'))));
  el.querySelectorAll('[data-m3-kars-sec]').forEach((b) => b.addEventListener('click', () => { hal.karsilastir = b.dataset.m3KarsSec === '1'; secimIsaretle('data-m3-kars-sec', hal.karsilastir); ciz({ zorla: true }); }));
  el.querySelectorAll('[data-m3-tum-sec]').forEach((b) => b.addEventListener('click', () => {
    hal.tum = b.dataset.m3TumSec === '1'; tumYaz(hal.tum); secimIsaretle('data-m3-tum-sec', hal.tum);
    if (!hal.tum && !Object.values(sutunlar(false)).flat().includes(hal.secili)) hal.secili = 'bel';
    ciz({ zorla: true });
  }));
  // Dokunulan bölge seçili olur (bölge kartı kapandığında halkası parlak kalır); tıklama vücut ekranına ulaşır
  svg.addEventListener('click', (e) => {
    const g = e.target.closest?.('[data-bolge]');
    if (!g || suruklendi) return;
    hal.secili = g.dataset.bolge;
    for (const x of svg.querySelectorAll('[data-bolge]')) x.classList.toggle('secili', x.dataset.bolge === hal.secili);
  });
  // Klavye: etiketlerde Enter / boşluk
  svg.addEventListener('keydown', (e) => {
    const g = e.target.closest?.('[data-bolge]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onBolge(g.dataset.bolge); }
  });
}

// Yakın çekim görsel yolu
export const yakinYol = (cins, bolge, hal2) => `${YOL}yakin/${cins}-${bolge}-${hal2}.webp`;

// ---------- "Nasıl ölçülür" 3B klipleri (Prompt R §4b) ----------
// tools/manken/klip.py + klip_paketle.py üretir: img/manken/klip/<cins>-<bolge>-<gece|gun>.mp4|webm|webp (≤ 250 KB).
// Tembel: video yalnızca bölge kartı ya da anlatım kartı açılınca DOM'a girer. Azaltılmış harekette yalnızca poster
// (son kare: şerit yerinde) ve "Oynat" düğmesi; otomatik oynamaz.
export const KLIPLI = ['bel', 'karin', 'kalca', 'boyun'];
export const klipYolu = (cins, bolge, tema, uzanti) => `${YOL}klip/${cins}-${bolge}-${tema}.${uzanti}`;
const azaltilmis = () => typeof matchMedia === 'function' && !!matchMedia('(prefers-reduced-motion: reduce)')?.matches;
const temaAdi = () => (typeof document !== 'undefined' && document.documentElement?.dataset?.tema === 'acik' ? 'gun' : 'gece');
const OYNAT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/></svg>';

export function klipHtml(cins, bolge, { etiket = '', azalt = azaltilmis(), tema = temaAdi(), sinif = '' } = {}) {
  if (!KLIPLI.includes(bolge)) return '';
  const y = (u) => klipYolu(cins, bolge, tema, u);
  return `<figure class="klip ${sinif}" data-klip>
    <video muted loop playsinline ${azalt ? 'preload="none"' : 'autoplay preload="auto"'} poster="${y('webp')}" width="720" height="720" aria-label="${etiket}">
      <source src="${y('mp4')}" type="video/mp4"><source src="${y('webm')}" type="video/webm"></video>
    <button type="button" class="klip-oynat" data-klip-oynat aria-label="Klibi oynat" ${azalt ? '' : 'hidden'}>${OYNAT_SVG}</button>
  </figure>`;
}

// Z6-F2 animasyonlu ölçü kartları (docs/PLAN_BEDEN2.md F2): Pages'ten medya/beden/<ölçü>-<tema>.webm|mp4|jpg.
// WebM (VP9) önce, MP4 (H.264) yedek; servis çalışanı ilk izlemede kalıcı medya önbelleğine alır, sonra internetsiz
// oynar. Azaltılmış harekette ya da veri tasarrufunda kendiliğinden oynamaz: poster ve "Oynat" düğmesi.
// Sıra 17 (ANA_PLAN §3.5): kalan gövde ölçüleri aynı hattan (tools/manken/klip_olcu.py). Her biri ayrıca
// <ad>-<tema>-bul.jpg (ölçüm modu "Bul": şerit yok) ve <ad>-<tema>-oku.jpg (0 ucunun yakın çekimi). Yalnız erkek
// manken (koordinatör KARARLAR 4 (e): kadın manken 1.17.0 F3 ile); kadın kullanıcıda bu bölgelerde eski görseller kalır.
export const BEDEN_KLIP = {
  pantolonBel: 'pantolon-beli',
  boyun: 'boyun', omuz: 'omuz', gogus: 'gogus', kol: 'pazu', onkol: 'on-kol', bilek: 'bilek',
  karin: 'karin', kalca: 'kalca', uyluk: 'uyluk', baldir: 'baldir',
};
export const bedenKlipVar = (olcu, cins = 'e') => !!BEDEN_KLIP[olcu] && (olcu === 'pantolonBel' || cins === 'e');
export const bedenMedya = (olcu, tema, ek) => `./medya/beden/${BEDEN_KLIP[olcu]}-${tema}${ek}`;
const veriTasarrufu = () => typeof navigator !== 'undefined' && !!navigator.connection?.saveData;
// yedek: klip yüklenemezse (dosya yok, çevrimdışı ve önbellekte değil) gösterilen mevcut çizim (yakın çekim görseli)
export function bedenKlipHtml(olcu, { etiket = '', azalt = azaltilmis() || veriTasarrufu(), tema = temaAdi(), sinif = '', yedek = '' } = {}) {
  if (!BEDEN_KLIP[olcu]) return '';
  const y = (ek) => bedenMedya(olcu, tema, ek);
  // Yedek görsel DOM'a yalnız klip yüklenemeyince girer (gizli tembel <img> hiç yüklenmez; decode() beklenirse takılır)
  return `<figure class="klip ${sinif}" data-klip${yedek ? ` data-klip-yedek="${yedek}"` : ''}>
    <video muted loop playsinline ${azalt ? 'preload="none"' : 'autoplay preload="auto"'} poster="${y('.jpg')}" width="720" height="720" aria-label="${etiket}">
      <source src="${y('.webm')}" type="video/webm"><source src="${y('.mp4')}" type="video/mp4"></video>
    <button type="button" class="klip-oynat" data-klip-oynat aria-label="Klibi oynat" ${azalt ? '' : 'hidden'}>${OYNAT_SVG}</button>
  </figure>`;
}

// Tek dinleyici: "Oynat" düğmesi (azaltılmış hareket) ve videoya dokununca durdur/oynat.
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const f = e.target.closest?.('[data-klip]');
    if (!f) return;
    const v = f.querySelector('video'), d = f.querySelector('[data-klip-oynat]');
    if (!v) return;
    if (v.paused) { v.play().catch(() => {}); d.hidden = true; } else if (e.target.closest('[data-klip-oynat]') || azaltilmis()) { v.pause(); d.hidden = false; }
  });
  // Video yüklenemezse (dosya yok, çevrimdışı ve önbellekte değil) poster kalır; kırık kutu görünmesin.
  document.addEventListener('error', (e) => {
    if (e.target?.tagName !== 'SOURCE' || !e.target.parentElement?.closest('[data-klip]') || e.target.nextElementSibling) return;
    const f = e.target.closest('[data-klip]');
    f.classList.add('klip-yok');
    // Sıra 17: mevcut çizim (yakın çekim) yerine geçer
    if (f.dataset.klipYedek && !f.querySelector('.klip-yedek')) {
      const i = document.createElement('img');
      i.className = 'klip-yedek'; i.alt = ''; i.decoding = 'async'; i.src = f.dataset.klipYedek;
      f.prepend(i);
    }
  }, true);
}
