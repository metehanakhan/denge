// Ürün ölçü tablosu ayrıştırıcı (Z6-F4). Saf işlev: yapıştırılan metin ya da cihazda OCR çıktısı → bedenler × ölçüler.
// Ağ isteği yok. Kaynak: docs/PLAN_BEDEN2.md F4, docs/tasarim/yeni/BEDEN2.md §5, PANTOLON_REHBERI §1.
//
// Desteklenen biçimler:
//   satir    : başlık satırı (Beden Göğüs Boy) + her satırda beden ve sayılar
//   sutun    : ters tablo (Beden S M L / Göğüs 96 100 104)
//   blok     : OCR'ın sütun sütun okuduğu, her satırda tek öğe olan metin
//   basliksiz: "S 52 70 / M 55 72" (tür verilirse varsayılan sütunlar)
// Sayılar cm'ye çevrilir (inç görülürse × 2,54). Aralıklar [alt, üst]; tek sayı [x, x].
// Yarım genişlik (düz ölçü) mi çevre mi: başlıkta "en / genişlik / düz" ya da değerler eşiğin altındaysa yarim: true.
// Başlık yokken eşiğin altındaysa bir kez sorulur (uyarı 'en_mi_sor').

const ESANLAM = {
  beden: ['beden', 'size', 'numara', 'boyut', 'beden no', 'ölçü', 'olcu', 'bedenler', 'sizes', 'taille', 'talla'],
  gogus: ['göğüs', 'gogus', 'göğüs çevresi', 'göğüs genişliği', 'göğüs eni', 'chest', 'bust', 'pit to pit', 'en'],
  bel: ['bel', 'bel çevresi', 'bel genişliği', 'waist', 'bel (düz)'],
  kalca: ['kalça', 'kalca', 'basen', 'hip', 'hips', 'kalça çevresi'],
  boy: ['boy', 'uzunluk', 'length', 'ön boy', 'body length', 'toplam boy', 'beden boyu'],
  icBacak: ['iç bacak', 'ic bacak', 'iç boy', 'bacak içi', 'inseam', 'paça boyu', 'iç bacak boyu'],
  disBacak: ['dış bacak', 'dis bacak', 'outseam', 'dış boy'],
  uyluk: ['uyluk', 'thigh', 'üst bacak', 'uyluk genişliği'],
  paca: ['paça', 'paca', 'paça genişliği', 'paça eni', 'leg opening', 'hem', 'paça ağzı', 'paça çevresi'],
  onAg: ['ön ağ', 'on ag', 'ön ağ yüksekliği', 'front rise', 'rise', 'ağ', 'ag yüksekliği', 'kasık'],
  omuz: ['omuz', 'shoulder', 'omuz genişliği', 'omuz eni'],
  kol: ['kol', 'kol boyu', 'sleeve', 'kol uzunluğu'],
  boyun: ['boyun', 'yaka', 'collar', 'neck'],
};
// Çevre türü ölçüler ve "yarım genişlik" eşiği (değerlerin hepsi bunun altındaysa düz ölçüdür)
export const YARIM_ESIK = { gogus: 70, bel: 60, kalca: 70, uyluk: 45 };
const YARIM_SOZ = /\b(en|eni|genislik|genisligi|duz|yarim|flat|width|pit)\b/;
const CEVRE_SOZ = /\b(cevre|cevresi|circumference)\b/;
const INC_SOZ = /(\binc\b|\binch|\binches\b|\(in\)|\bin\b|″|")/;

// Türkçe harfleri sadeleştir, küçük harf (İ → i, I → ı → i)
export function sade(s) {
  return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase()
    .replace(/[ğ]/g, 'g').replace(/[ü]/g, 'u').replace(/[ş]/g, 's').replace(/[ı]/g, 'i').replace(/[ö]/g, 'o').replace(/[ç]/g, 'c')
    .replace(/[âà]/g, 'a').replace(/[î]/g, 'i').replace(/[û]/g, 'u');
}

// OCR karışıklıkları: harf içinde 0→o, 1→l, 5→s; sayı içinde O/o→0, l/I/|→1
function harfOcr(s) {
  // iOS 16.4 öncesi lookbehind tanımaz (modül yüklenmez): öndeki harf yakalanıp geri yazılır (1.20)
  return s.replace(/([a-z])0|0(?=[a-z])/g, (m, a) => (a ? `${a}o` : 'o')).replace(/([a-z])1(?=[a-z])/g, '$1l').replace(/([a-z])5(?=[a-z])/g, '$1s');
}
function sayiOcr(t) {
  if (!/\d/.test(t)) return t;
  return t.replace(/[Oo]/g, '0').replace(/[lI|]/g, '1');
}

function uzaklik(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[m][n];
}

const SADE_ESANLAM = Object.entries(ESANLAM).map(([k, l]) => [k, l.map(sade)]);

// Başlık metni → ölçü anahtarı (en uzun eşleşme; 5+ harfte 1 harf OCR hatası hoş görülür)
export function baslikOlcu(metin) {
  const s = harfOcr(sade(metin)).replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return null;
  let en = null, enUz = 0;
  for (const [k, liste] of SADE_ESANLAM) {
    for (const e of liste) {
      const tam = s === e || s.startsWith(e + ' ') || (` ${s} `).includes(` ${e} `);
      const yakin = !tam && e.length >= 5 && s.split(' ').some((w) => Math.abs(w.length - e.length) <= 1 && uzaklik(w, e) <= 1);
      if ((tam || yakin) && e.length > enUz) { en = k; enUz = e.length; }
    }
  }
  // tek başına "en" yalnız tam eşleşmede (ör. "Göğüs eni" zaten gogus)
  if (en === 'gogus' && enUz === 2 && s !== 'en') return null;
  return en;
}

const BEDEN_HARF = /^(xxs|xs|s|m|l|xl|xxl|xxxl|xxxxl|[2-6]xl|[2-6]x)$/i;
// Beden etiketi: harf, sayı (24–64) ya da W/L
export function bedenEtiketi(t) {
  const x = String(t).trim().replace(/\s+/g, '');
  if (BEDEN_HARF.test(x)) {
    const u = x.toUpperCase();
    return /^[2-6]X$/.test(u) ? u + 'L' : u;
  }
  const w = x.match(/^w?(\d{2})(?:[/x]l?(\d{2}))?$/i);
  if (w) {
    const n = +w[1];
    if (n >= 24 && n <= 64) return w[2] ? `W${n}/L${w[2]}` : (/^w/i.test(x) ? `W${n}` : String(n));
  }
  return null;
}

const SAYI = '(\\d+(?:[.,]\\d+)?)';
const ARALIK = new RegExp(`^${SAYI}\\s*(?:-|–|—|~|/|to|ile)\\s*${SAYI}$`, 'i');
const TEK = new RegExp(`^${SAYI}$`);
const sayiyaCevir = (x) => +x.replace(',', '.');

// Hücre metninden değer: [alt, üst] | null
export function deger(hucre) {
  const t = sayiOcr(String(hucre).trim()).replace(/\s*(cm|in|inç|″|")\s*$/i, '').trim();
  let m = t.match(ARALIK);
  if (m) {
    const a = sayiyaCevir(m[1]), b = sayiyaCevir(m[2]);
    return a <= b ? [a, b] : [b, a];
  }
  m = t.match(TEK);
  return m ? [sayiyaCevir(m[1]), sayiyaCevir(m[1])] : null;
}

// Satırı hücrelere böl: sekme, | ; ya da 2+ boşluk; yoksa tek boşluk (aralık içindeki "88 - 92" korunur)
function hucreler(satir) {
  let s = satir.trim().replace(/\s*(?:-|–|—)\s*/g, '-').replace(/(\d)\s*cm\b/gi, '$1');
  if (/[\t|;]/.test(s)) return s.split(/[\t|;]+/).map((x) => x.trim()).filter(Boolean);
  if (/\S {2,}\S/.test(s)) return s.split(/ {2,}/).map((x) => x.trim()).filter(Boolean);
  return s.split(/ +/).filter(Boolean);
}

// Başlık hücrelerini birleştir: "(cm)" bir önceki başlığa eklenir; boşlukla bölünmüş çok kelimeli başlık
// ("İç bacak", "Ön ağ", "Leg opening") yalnız bir eş anlamlıyla tam örtüşürse birleşir.
const temiz = (x) => harfOcr(sade(x)).replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
const COK_KELIME = new Set(SADE_ESANLAM.flatMap(([, l]) => l.filter((e) => e.includes(' '))));
function baslikHucreleri(h) {
  const sonuc = [];
  for (let i = 0; i < h.length; i++) {
    if (/^\(.*\)$/.test(h[i]) && sonuc.length) { sonuc[sonuc.length - 1] += ' ' + h[i]; continue; }
    let al = 1;
    for (const n of [3, 2]) {
      if (i + n <= h.length && COK_KELIME.has(temiz(h.slice(i, i + n).join(' ')))) { al = n; break; }
    }
    sonuc.push(h.slice(i, i + al).join(' '));
    i += al - 1;
  }
  return sonuc;
}

function sutunBilgisi(baslik, ilgili) {
  const olcu = baslikOlcu(baslik);
  const s = sade(baslik);
  return { olcu, baslik, yarimBaslik: YARIM_SOZ.test(s) || (olcu === 'gogus' && /\ben\b/.test(s)), cevreBaslik: CEVRE_SOZ.test(s), inc: INC_SOZ.test(s), ilgili };
}

// Sonuç nesnesini kur: birim çevirisi ve yarım genişlik kararı
function kur(sutunlar, satirlar, yon, metinInc, uyarilar) {
  const inc = metinInc || sutunlar.some((c) => c.inc);
  const bedenler = satirlar.map((r) => {
    const olcu = {};
    sutunlar.forEach((c, i) => {
      const v = r.degerler[i];
      if (!c.olcu || c.olcu === 'beden' || !v) return;
      olcu[c.olcu] = inc ? v.map((x) => Math.round(x * 2.54 * 10) / 10) : v;
    });
    return { beden: r.beden, olcu, ...(r.eksik ? { eksik: true } : {}) };
  });
  const cikis = [];
  for (const c of sutunlar) {
    if (!c.olcu || c.olcu === 'beden') continue;
    const vals = bedenler.map((b) => b.olcu[c.olcu]?.[1]).filter((x) => x != null);
    let yarim = false;
    if (c.olcu === 'paca') {
      yarim = !c.cevreBaslik && !(vals.length && Math.min(...vals) > 30);   // paça varsayılan düz (yarım)
    } else if (YARIM_ESIK[c.olcu]) {
      const altinda = vals.length > 0 && Math.max(...vals) < YARIM_ESIK[c.olcu];
      yarim = c.cevreBaslik ? false : (c.yarimBaslik || altinda);
      if (altinda && !c.yarimBaslik && !c.cevreBaslik) uyarilar.push({ tur: 'en_mi_sor', olcu: c.olcu });
    }
    cikis.push({ olcu: c.olcu, baslik: c.baslik, yarim });
  }
  return { yon, birim: inc ? 'in' : 'cm', sutunlar: cikis, bedenler, uyarilar };
}

const VARSAYILAN_SUTUN = { ust: ['gogus', 'boy'], gomlek: ['gogus', 'boy'], dis: ['gogus', 'boy'], pantolon: ['bel', 'icBacak'], jean: ['bel', 'icBacak'] };

// Ana işlev. secenek.tur: başlık yokken varsayılan sütunlar için ('ust' | 'pantolon' ...).
export function tabloAyristir(metin, { tur = null } = {}) {
  const uyarilar = [];
  const ham = String(metin || '').replace(/\r/g, '');
  const metinInc = /\b(inç|inch|inches)\b|″/i.test(ham);
  // " / " ile tek satıra yazılmış satırları ayır (S 52 70 / M 55 72)
  const satirlar = ham.split('\n').flatMap((l) => (/\s\/\s/.test(l) && !ARALIK.test(l.trim()) ? l.split(/\s\/\s/) : [l]))
    .map((l) => l.trim()).filter(Boolean);
  const bos = { yon: null, birim: 'cm', sutunlar: [], bedenler: [], uyarilar: [{ tur: 'tablo_yok' }] };
  if (!satirlar.length) return bos;
  const H = satirlar.map(hucreler);

  // 1) blok: satırların çoğu tek öğe
  const tekli = H.filter((h) => h.length === 1).length;
  if (H.length >= 6 && tekli / H.length >= 0.8) {
    const gruplar = [];
    for (const [t] of H.filter((h) => h.length === 1)) {
      const o = baslikOlcu(t);
      const dg = deger(t);
      const be = bedenEtiketi(t);
      if (o && !dg && !(o === 'beden' && be)) gruplar.push({ baslik: t, olcu: o, ogeler: [] });
      else if (gruplar.length) gruplar[gruplar.length - 1].ogeler.push(t);
    }
    const bg = gruplar.find((g) => g.olcu === 'beden');
    const og = gruplar.filter((g) => g.olcu !== 'beden' && g.ogeler.length);
    if (bg && og.length) {
      const etiket = bg.ogeler.map(bedenEtiketi);
      const n = Math.min(etiket.length, ...og.map((g) => g.ogeler.length));
      if (og.some((g) => g.ogeler.length !== etiket.length)) uyarilar.push({ tur: 'kayik_sutun' });
      const sutunlar = og.map((g) => sutunBilgisi(g.baslik));
      const rows = [];
      for (let i = 0; i < n; i++) rows.push({ beden: etiket[i] || bg.ogeler[i], degerler: og.map((g) => deger(g.ogeler[i])) });
      return kur(sutunlar, rows, 'blok', metinInc, uyarilar);
    }
  }

  // 2) sütun (ters tablo): bir satır "beden" başlığı + 2+ beden etiketi
  for (let i = 0; i < H.length; i++) {
    const h = H[i];
    if (h.length >= 3 && baslikOlcu(h[0]) === 'beden' && h.slice(1).filter((x) => bedenEtiketi(x)).length >= 2) {
      const etiket = h.slice(1).map((x) => bedenEtiketi(x) || x);
      const sutunlar = [], kolon = [];
      for (const r of H.slice(i + 1)) {
        const sayilar = r.map(deger);
        const ilk = sayilar.findIndex(Boolean);
        if (ilk < 1) continue;
        const ad = r.slice(0, ilk).join(' ');
        if (!baslikOlcu(ad)) continue;
        sutunlar.push(sutunBilgisi(ad));
        const v = sayilar.slice(ilk);
        if (v.length !== etiket.length) uyarilar.push({ tur: 'kayik_sutun', olcu: baslikOlcu(ad) });
        kolon.push(v);
      }
      if (!sutunlar.length) break;
      const rows = etiket.map((b, j) => ({ beden: b, degerler: kolon.map((v) => v[j] || null) }));
      return kur(sutunlar, rows, 'sutun', metinInc, uyarilar);
    }
  }

  // 3) satır: başlık satırında en az bir ölçü adı, sonraki satırlar beden + sayılar
  for (let i = 0; i < H.length; i++) {
    const bh = baslikHucreleri(H[i]);
    const bilgi = bh.map((x) => sutunBilgisi(x));
    const olcuSay = bilgi.filter((c) => c.olcu && c.olcu !== 'beden').length;
    if (!olcuSay || bh.some((x) => deger(x))) continue;
    const ilkBeden = bilgi[0].olcu === 'beden';
    const sutunlar = ilkBeden ? bilgi.slice(1) : bilgi.filter((c) => c.olcu !== 'beden');
    const rows = [];
    for (const r of H.slice(i + 1)) {
      const be = bedenEtiketi(r[0]);
      if (!be) continue;
      let v = r.slice(1).map(deger).filter(Boolean);
      let eksik = false;
      if (v.length === 2 * sutunlar.length && v.every((x) => x[0] === x[1])) {      // aralıklar tiresiz: "88 92"
        v = sutunlar.map((_, k) => [v[2 * k][0], v[2 * k + 1][0]]);
      } else if (v.length < sutunlar.length) {
        eksik = true;
        uyarilar.push({ tur: 'eksik_hucre', beden: be });
      }
      rows.push({ beden: be, degerler: sutunlar.map((_, k) => v[k] || null), eksik });
    }
    if (rows.length) return kur(sutunlar, rows, 'satir', metinInc, uyarilar);
  }

  // 4) başlıksız: her satır beden + sayılar; tür biliniyorsa varsayılan sütunlar
  const rows = H.map((r) => ({ beden: bedenEtiketi(r[0]), degerler: r.slice(1).map(deger).filter(Boolean) }))
    .filter((r) => r.beden && r.degerler.length);
  if (rows.length >= 2) {
    const n = Math.max(...rows.map((r) => r.degerler.length));
    const adlar = VARSAYILAN_SUTUN[tur] || [];
    uyarilar.push({ tur: 'baslik_yok' });
    const sutunlar = Array.from({ length: n }, (_, k) => ({ olcu: adlar[k] || null, baslik: adlar[k] || `${k + 1}. sütun`, yarimBaslik: false, cevreBaslik: false, inc: false }));
    return kur(sutunlar, rows.map((r) => ({ ...r, degerler: sutunlar.map((_, k) => r.degerler[k] || null) })), 'basliksiz', metinInc, uyarilar);
  }
  return bos;
}
