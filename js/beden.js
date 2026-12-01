// Beden asistanı — öneri motoru (saf işlevler; store'a dokunmaz, testlenir).
// Girdi: bir beden tablosu (js/beden-tablolari.js biçimi) + kişinin vücut ölçüleri (cm).
// Çıktı: önerilen beden, aralık açıklaması, güven, "arada" durumu, bir alt bedene kalan cm.

// Giysi türleri ve birincil ölçüleri. Birden çok birincil ölçü varsa en büyük beden seçilir (her yerde sığsın).
export const TURLER = [
  { id: 'ust', ad: 'Tişört, sweat, kazak', kisa: 'Üst', birincil: ['gogus'], ikincil: ['bel'] },
  { id: 'gomlek', ad: 'Gömlek', kisa: 'Gömlek', birincil: ['boyun', 'gogus'], ikincil: [] },
  { id: 'dis', ad: 'Dış giyim', kisa: 'Dış giyim', birincil: ['gogus'], ikincil: ['bel'] },
  { id: 'pantolon', ad: 'Pantolon', kisa: 'Pantolon', birincil: ['pantolonBel', 'kalca'], ikincil: ['icBacak'] },
  { id: 'jean', ad: 'Jean', kisa: 'Jean', birincil: ['pantolonBel'], ikincil: ['kalca'] },
  { id: 'takim', ad: 'Takım elbise', kisa: 'Takım', birincil: ['gogus'], ikincil: ['bel'] },
];
export const turBul = (id) => TURLER.find((t) => t.id === id);
export const OLCU_IYELIK = { gogus: 'Göğsün', bel: 'Belin', kalca: 'Kalçan', boyun: 'Boynun', pantolonBel: 'Pantolon belin', icBacak: 'İç bacağın', boy: 'Boyun' };
export const OLCU_AD = { gogus: 'göğüs', bel: 'bel', kalca: 'kalça', boyun: 'boyun', pantolonBel: 'pantolon beli', icBacak: 'iç bacak', boy: 'boy' };
export const KALIPLAR = [
  { id: 'dar', ad: 'Dar' },
  { id: 'normal', ad: 'Normal' },
  { id: 'rahat', ad: 'Rahat' },
];
export const ARADA_PAY = 1; // cm: iki bedenin sınırına bu kadar yakınsa "arada"
export const RAHAT_ESIK = 0.7; // rahat kalıpta aralığın üst %30'undaysa bir üst beden
export const TAZE_GUN = 30;
export const GERI_BILDIRIM_CM = 2; // dar/bol geri bildirimi başına kaydırma
export const SAPMA_SINIR = 6;

// Tablodaki bir ölçü sütununu kesintisiz aralıklara çevir. Tek değerli (nominal) tablolarda komşu
// bedenlerin orta noktası sınır olur: LCW 2XL 118, 3XL 126 → 3XL aralığı 122–130.
export function araliklar(tablo, olcu) {
  const l = tablo.bedenler.map((b) => b[olcu] || null);
  if (!l.some(Boolean)) return null;
  return l.map((a, i) => {
    if (!a) return null;
    let [lo, hi] = a;
    if (lo === hi) {
      const once = l.slice(0, i).reverse().find(Boolean);
      const sonra = l.slice(i + 1).find(Boolean);
      const om = once ? (once[1] + lo) / 2 : null;
      const sm = sonra ? (hi + sonra[0]) / 2 : null;
      const c = lo;
      lo = om ?? (sm != null ? c - (sm - c) : c - 2);
      hi = sm ?? (om != null ? c + (c - om) : c + 2);
    }
    return [lo, hi];
  });
}

// Tek ölçü için beden indeksi: { i, oran 0–1 (aralıktaki yeri), arada: [küçük, büyük] | null, disari: 'kucuk'|'buyuk'|null }
// "Arada": iki bedenin ortak sınırının ±1 cm yakını ya da iki aralık arasındaki boşluk.
export function olcuIndeksi(tablo, olcu, deger) {
  const a = araliklar(tablo, olcu);
  if (!a || deger == null) return null;
  const dolu = a.map((x, i) => ({ lo: x?.[0], hi: x?.[1], i })).filter((x) => x.lo != null);
  const ilk = dolu[0], son = dolu[dolu.length - 1];
  if (deger < ilk.lo - ARADA_PAY) return { i: ilk.i, oran: 0, arada: null, disari: 'kucuk' };
  if (deger > son.hi + ARADA_PAY) return { i: son.i, oran: 1, arada: null, disari: 'buyuk' };
  for (let n = 0; n < dolu.length - 1; n++) {
    const x = dolu[n], y = dolu[n + 1];
    // Pay, dar aralıklı (nominal) tablolarda küçülür: en fazla 1 cm, komşu aralıkların en darının %20'si
    const pay = Math.min(ARADA_PAY, 0.2 * Math.min(x.hi - x.lo, y.hi - y.lo));
    if (deger >= Math.min(x.hi, y.lo) - pay && deger <= Math.max(x.hi, y.lo) + pay) return { i: x.i, oran: 1, arada: [x.i, y.i], disari: null };
  }
  const icinde = dolu.find((x) => deger >= x.lo && deger <= x.hi);
  if (icinde) return { i: icinde.i, oran: icinde.hi > icinde.lo ? (deger - icinde.lo) / (icinde.hi - icinde.lo) : 0.5, arada: null, disari: null };
  return deger < ilk.lo ? { i: ilk.i, oran: 0, arada: null, disari: null } : { i: son.i, oran: 1, arada: null, disari: null };
}

const fmt = (x) => (Math.round(x * 10) / 10).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
const aralikYaz = ([lo, hi]) => (lo === hi ? `${fmt(lo)} cm` : `${fmt(lo)}–${fmt(hi)} cm`);

// Ana öneri. olcu: { gogus, bel, kalca, boyun, pantolonBel, icBacak, boy } (cm). secenek: { kalip, sapma, olcuTarihi, bugun }
export function bedenOner(tablo, olcu, { kalip = 'normal', sapma = 0, yas = null } = {}) {
  const tur = turBul(tablo.tur);
  const v = (m) => (olcu[m] != null ? olcu[m] + sapma : null);
  // Pantolonda pantolon beli yoksa bel kullanılır (daha az doğru)
  const deger = (m) => (m === 'pantolonBel' && olcu.pantolonBel == null ? v('bel') : v(m));
  const birincil = tablo.birincil || tur.birincil;
  const kullan = birincil.filter((m) => deger(m) != null && araliklar(tablo, tabloSutunu(tablo, m)));
  if (!kullan.length) return { durum: 'olcuYok', eksik: birincil.filter((m) => deger(m) == null) };
  const sonuc = kullan.map((m) => ({ m, deger: deger(m), ...olcuIndeksi(tablo, tabloSutunu(tablo, m), deger(m)) }));
  if (sonuc.some((x) => x.disari === 'buyuk')) {
    const x = sonuc.find((s) => s.disari === 'buyuk');
    const a = araliklar(tablo, tabloSutunu(tablo, x.m)).filter(Boolean).pop();
    return { durum: 'yok', yon: 'buyuk', olcu: x.m, deger: x.deger, enBuyuk: { ad: tablo.bedenler.at(-1).ad, aralik: a }, aciklama: `${OLCU_IYELIK[x.m]} ${fmt(x.deger)} cm; en büyük beden ${tablo.bedenler.at(-1).ad} (${aralikYaz(a)})` };
  }
  if (sonuc.every((x) => x.disari === 'kucuk')) {
    const x = sonuc[0];
    return { durum: 'yok', yon: 'kucuk', olcu: x.m, deger: x.deger, aciklama: `${OLCU_IYELIK[x.m]} ${fmt(x.deger)} cm; en küçük beden ${tablo.bedenler[0].ad}` };
  }
  // Belirleyici ölçü: en büyük bedeni isteyen
  const bel = sonuc.reduce((a, b) => (b.i > a.i || (b.i === a.i && b.arada && !a.arada) ? b : a));
  let i = bel.i;
  let arada = null;
  if (bel.arada) {
    const [k, b] = bel.arada;
    arada = { kucuk: tablo.bedenler[k].ad, buyuk: tablo.bedenler[b].ad };
    i = kalip === 'dar' ? k : b; // normal ve rahat: sıkmasın diye büyük
  } else if (kalip === 'rahat' && bel.oran >= RAHAT_ESIK && i < tablo.bedenler.length - 1) i += 1;
  const a = araliklar(tablo, tabloSutunu(tablo, bel.m))[i];
  // İkincil ölçüler: başka beden gösteriyorsa not düş
  const notlar = [];
  for (const m of [...tur.ikincil, ...tur.birincil.filter((x) => !birincil.includes(x))]) {
    const d = deger(m);
    const sut = tabloSutunu(tablo, m);
    if (d == null || !araliklar(tablo, sut)) continue;
    const x = olcuIndeksi(tablo, sut, d);
    if (x?.disari === 'buyuk' || (x && x.i > i)) notlar.push(`${OLCU_AD[m]} ölçün (${fmt(d)} cm) daha büyük bedeni gösteriyor; ${m === 'icBacak' ? 'paça boyunu kontrol et' : `${OLCU_AD[m]}de dar gelebilir`}.`);
  }
  if (tur.id === 'pantolon' && olcu.pantolonBel == null) notlar.push('Pantolon belini ölçersen öneri daha doğru olur (pantolonun oturduğu yer).');
  // Jean boyu (L): iç bacak ölçüsü varsa
  let uzunluk = null;
  if (tablo.boylar && olcu.icBacak != null) {
    const ib = olcu.icBacak;
    uzunluk = tablo.boylar.reduce((en, x) => (Math.abs((x.icBacak[0] + x.icBacak[1]) / 2 - ib) < Math.abs((en.icBacak[0] + en.icBacak[1]) / 2 - ib) ? x : en)).ad;
  }
  // Güven: doğrulanmış tablo, taze ölçü (≤30 gün) ve "arada" olmamak birer puan
  const puan = (tablo.dogrulandi ? 1 : 0) + (yas == null || yas <= TAZE_GUN ? 1 : 0) + (arada ? 0 : 1);
  const guven = puan === 3 ? 'yuksek' : puan === 2 ? 'orta' : 'dusuk';
  return {
    durum: arada ? 'arada' : 'tamam', i, beden: tablo.bedenler[i].ad, arada, olcu: bel.m, deger: bel.deger, aralik: a,
    aciklama: `${OLCU_IYELIK[bel.m]} ${fmt(bel.deger)} cm, ${tablo.bedenler[i].ad} aralığında: ${aralikYaz(a)}`,
    guven, notlar, sapma, uzunluk,
  };
}

// Tablodaki sütun adı: pantolonda "bel" sütunu pantolon belidir.
export function tabloSutunu(tablo, m) {
  if (m === 'pantolonBel') return ['pantolon', 'jean'].includes(tablo.tur) ? 'bel' : null;
  return m;
}

// Bir alt bedene kalan: alt bedenin sütunlarındaki üst sınıra göre (ör. "XL'ye göğüs 6 cm, bel 15 cm")
export function birAltBeden(tablo, olcu, i, { sapma = 0 } = {}) {
  if (i <= 0) return null;
  const alt = tablo.bedenler[i - 1];
  const kalan = [];
  for (const m of ['gogus', 'bel', 'kalca', 'boyun', 'pantolonBel']) {
    const sut = tabloSutunu(tablo, m);
    if (!sut || !alt[sut]) continue;
    const d = m === 'pantolonBel' ? olcu.pantolonBel ?? olcu.bel : olcu[m];
    if (d == null) continue;
    const a = araliklar(tablo, sut)[i - 1];
    if (!a) continue;
    const fark = Math.round((d + sapma - a[1]) * 10) / 10;
    if (fark > 0) kalan.push({ m, cm: fark });
  }
  return { beden: alt.ad, kalan };
}

// Geri bildirimden marka+tür sapması (cm). "dar" gelen beden → vücudu daha büyük say (+), "bol" → (−).
export function sapmaHesapla(geribildirim = [], marka, tur) {
  const l = geribildirim.filter((g) => g.marka === marka && g.tur === tur);
  const t = l.reduce((a, g) => a + (g.his === 'dar' ? GERI_BILDIRIM_CM : g.his === 'bol' ? -GERI_BILDIRIM_CM : 0), 0);
  return Math.max(-SAPMA_SINIR, Math.min(SAPMA_SINIR, t));
}

// Ölçüler ne kadar eski? (gün). Birincil ölçülerin en eskisi.
export function olcuYasi(tarihler, tur, bugun) {
  const g = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const l = turBul(tur).birincil.map((m) => tarihler[m === 'pantolonBel' && !tarihler.pantolonBel ? 'bel' : m]).filter(Boolean);
  return l.length ? Math.max(...l.map((t) => g(t, bugun))) : null;
}

// Bu ürün türünde bedeni olan markalar (en ortada olan önce)
export function alternatifler(tablolar, tur, olcu, cins, haric = null) {
  return tablolar.filter((t) => t.tur === tur && t.cins === cins && t.marka !== haric)
    .map((t) => ({ t, o: bedenOner(t, olcu) }))
    .filter((x) => x.o.durum === 'tamam' || x.o.durum === 'arada')
    .sort((a, b) => Math.abs((a.o.deger - (a.o.aralik[0] + a.o.aralik[1]) / 2)) - Math.abs((b.o.deger - (b.o.aralik[0] + b.o.aralik[1]) / 2)));
}

// Tarih sırasıyla ölçü geçmişinden bir marka+türdeki beden (ileriye taşınan son ölçülerle).
export function bedenGecmisi(tablo, olcumler, { profilBoy = null, hepsi = false } = {}) {
  const birikim = {};
  const sonuc = [];
  for (const o of [...olcumler].sort((a, b) => a.t.localeCompare(b.t))) {
    Object.assign(birikim, Object.fromEntries(Object.entries(o).filter(([k, v]) => k !== 't' && v != null)));
    const r = bedenOner(tablo, { ...birikim, boy: profilBoy });
    if (r.durum === 'tamam' || r.durum === 'arada') {
      if (hepsi || !sonuc.length || sonuc.at(-1).i !== r.i) sonuc.push({ t: o.t, i: r.i, beden: r.beden });
    } else if (r.durum === 'yok' && r.yon === 'buyuk' && (!sonuc.length || sonuc.at(-1).i !== tablo.bedenler.length)) {
      sonuc.push({ t: o.t, i: tablo.bedenler.length, beden: `${tablo.bedenler.at(-1).ad}+` });
    }
  }
  return sonuc;
}
