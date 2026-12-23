// iPhone Sağlık uygulamasının "Tüm Sağlık Verilerini Dışa Aktar" dosyasını (export.zip ya da içindeki xml) okur. Saf işlevler:
// ağ yok, dosya cihazdan çıkmaz, store'a dokunmaz; sonucu iphoneSaglik.js aktar() birleştirir.
//
// - Dosya birkaç GB olabilir: ZIP dizini sondan, xml akışla okunur; bellekte yalnız son parça ve toplanan değerler durur.
//   DOMParser bütün metni istediğinden etiketler elle ayıklanır.
// - Aynı anı saat ve telefon ayrı ayrı yazar. Adım, mesafe, kalori ve katta kaynaklar öncelik sırasıyla (Sağlık'a elle yazılan, saat,
//   iPhone, öteki uygulamalar) işlenir; önceki kaynakların kapladığı süre sonraki kaydın değerinden oranla düşülür, kalan eklenir.
// - Saatler dosyada yazıldığı gibi geçerlidir: "2026-12-22 23:10:00 +0300" hangi ülkede açılırsa açılsın 22 Aralık'tır.
import { KAYNAK, gunAnahtari, tarihCoz, geceler, metreye, kcale, kiloya, yuzdeye, egzersizTuru, egzersizTekle, egzersizKimligi } from './appleVeri.js';
import { zipDizini, sisirAkis, nefes } from './huaweiDosya.js';

const DK = 60000, SAAT = 60 * DK, GUN = 24 * SAAT, PARCA = 1 << 18, EN_UZUN = 1 << 20;
const DEGIL = 'Bu, Apple Sağlık’ın dışa aktarma dosyası değil. Sağlık’tan dışa aktardığın ZIP dosyasını açmadan, olduğu gibi seç.';
const BOZUK = 'Dosya bozuk ya da eksik. Sağlık’tan yeniden dışa aktarıp dener misin?';
const OKUNAMADI = 'Dosya okunamadı. iCloud’daysa önce telefona indir, sonra yeniden seç.';
const ACILMIYOR = 'Bu tarayıcı ZIP dosyasını açamıyor. Dosyalar uygulamasında ZIP’e dokunup aç, içindeki en büyük .xml dosyasını seç.';
class Tanimsiz extends Error { constructor() { super(DEGIL); } }

// ---------- Etiket ayıklama. '<' öznitelik değerinde bulunamaz (Apple &lt; yazar): iki '<' arası bir etikettir, '>' ve tırnak aranmaz
function etiketAyikla(etiket) {
  let t = '';
  return (yeni, son) => {
    t = t ? t + yeni : yeni;
    let i = t.indexOf('<');
    if (i < 0) { t = ''; return; }
    for (let j; (j = t.indexOf('<', i + 1)) >= 0; i = j) etiket(t, i, j);
    if (son) { etiket(t, i, t.length); t = ''; } else t = t.slice(i);
    if (t.length > EN_UZUN) throw new Error(BOZUK);
  };
}
const VARLIK = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const varlikCoz = (x) => (x.includes('&') ? x.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (h, o, d, ad) => { const n = o ? parseInt(o, 16) : +d; return ad ? VARLIK[ad] ?? h : n <= 0x10ffff ? String.fromCodePoint(n) : ''; }) : x);
function oz(e, ad) { // öznitelik değeri; ad önünde boşluk ve sonunda =" ile verilir
  const i = e.indexOf(ad);
  if (i < 0) return '';
  const b = i + ad.length, s = e.indexOf('"', b);
  return s < 0 ? '' : e.slice(b, s);
}
const sayi = (x) => (x ? Number(x.replace(',', '.')) : NaN);

// "2026-12-22 23:10:00 +0300" → ms. Safari bu yazımı ayrıştıramaz. Telefonun saat dilimindeysek gerçek an; değilsek aynı duvar saati.
// Kayıtlar zaman sıralı geldiğinden son saatin tabanı saklanır (milyonlarca Date kurulmasın).
function anOkuyucu() {
  let sonAnahtar = -1, sonOfs = 0, taban = 0;
  return (x) => {
    const r = (i) => x.charCodeAt(i) - 48, cift = (i) => r(i) * 10 + r(i + 1);
    const y = cift(0) * 100 + cift(2), ay = cift(5), g = cift(8), sa = cift(11), ofs = (x[20] === '-' ? -1 : 1) * (cift(21) * 60 + cift(23));
    const dk = cift(14), sn = cift(17), k = ((y * 100 + ay) * 100 + g) * 100 + sa;
    if (!(x.length === 25 && x[10] === ' ' && ay >= 1 && ay <= 12 && g >= 1 && g <= 31 && sa < 24 && dk < 60 && sn < 61 && ofs === ofs)) return +(tarihCoz(x) ?? NaN);
    if (k !== sonAnahtar || ofs !== sonOfs) {
      const gercek = Date.UTC(y, ay - 1, g, sa) - ofs * DK;
      taban = -new Date(gercek).getTimezoneOffset() === ofs ? gercek : new Date(y, ay - 1, g, sa).getTime();
      sonAnahtar = k; sonOfs = ofs;
    }
    return taban + dk * DK + sn * 1000;
  };
}

// ---------- Türler. top: çakışması ayıklanıp gün gün toplanan; ort: günün ortalaması; orn: tek tek örnek
const Q = 'HKQuantityTypeIdentifier';
const TUR = new Map(Object.entries({
  StepCount: ['top', 'adim', (n) => n], DistanceWalkingRunning: ['top', 'mesafe', metreye], ActiveEnergyBurned: ['top', 'aktifKalori', kcale], FlightsClimbed: ['top', 'kat', (n) => n],
  RespiratoryRate: ['ort', 'solunum', (n) => n, 4, 60], VO2Max: ['ort', 'vo2', (n) => n, 10, 100],
  RestingHeartRate: ['orn', 'dinlenmeNabiz', (n) => n, 30, 150], HeartRateVariabilitySDNN: ['orn', 'hrv', (n, b) => (b === 's' ? n * 1000 : n), 1, 500],
  OxygenSaturation: ['orn', 'spo2', yuzdeye, 50, 100], BodyFatPercentage: ['orn', 'yag', yuzdeye, 3, 70],
  HeartRate: ['nabiz', '', (n) => n, 25, 250], BodyMass: ['kilo', '', kiloya, 20, 400],
  BloodPressureSystolic: ['tansiyon', 'systolic', (n) => n, 61, 300], BloodPressureDiastolic: ['tansiyon', 'diastolic', (n) => n, 31, 200],
}).map(([ad, x]) => [Q + ad, x]));
TUR.set('HKCategoryTypeIdentifierSleepAnalysis', ['uyku']);
const EVRE = { InBed: 'yatak', Asleep: 'uyku', AsleepUnspecified: 'uyku', AsleepCore: 'hafif', AsleepDeep: 'derin', AsleepREM: 'rem', Awake: 'uyanik' };

/** Kaynak kaynak kayıtlar → { gün: toplam }. kaynaklar: [{ rutbe, l: [baş, son, değer, …] }]. Kapsam bütün önceki kaynakların birleşimidir. */
function cakismasizTopla(kaynaklar, gunu) {
  const gun = {};
  let kapsam = []; // sıralı, ayrık [baş, son]
  for (const { l } of kaynaklar.sort((a, b) => a.rutbe - b.rutbe || b.l.length - a.l.length)) {
    const sira = Array.from({ length: l.length / 3 }, (_, i) => i * 3).sort((a, b) => l[a] - l[b]), yeni = [];
    let j = 0;
    for (const i of sira) {
      const b = l[i], s = l[i + 1];
      while (j < kapsam.length && kapsam[j][1] <= b) j++;
      let dolu = 0;
      if (s > b) for (let k = j; k < kapsam.length && kapsam[k][0] < s; k++) dolu += Math.min(s, kapsam[k][1]) - Math.max(b, kapsam[k][0]);
      const pay = s > b ? 1 - dolu / (s - b) : j < kapsam.length && kapsam[j][0] <= b ? 0 : 1;
      if (pay > 0) { const t = gunu(b); gun[t] = (gun[t] || 0) + l[i + 2] * pay; }
      if (s > b) yeni.push([b, s]);
    }
    const hepsi = kapsam.length ? [...kapsam, ...yeni].sort((a, b) => a[0] - b[0]) : yeni;
    kapsam = [];
    for (const x of hepsi) { const u = kapsam[kapsam.length - 1]; if (u && x[0] <= u[1]) { if (x[1] > u[1]) u[1] = x[1]; } else kapsam.push([x[0], x[1]]); }
  }
  return gun;
}

function toplayici(enEski) {
  const bas0 = new Date(enEski); bas0.setHours(0, 0, 0, 0); // ilk gün yarım kalmasın
  const sinir = bas0.getTime(), sinirUyku = sinir - GUN, ileri = Date.now() + GUN, an = anOkuyucu();
  const kaynaklar = new Map(), top = { adim: new Map(), mesafe: new Map(), aktifKalori: new Map(), kat: new Map() }, ort = { solunum: {}, vo2: {} };
  const orn = { dinlenmeNabiz: [], hrv: [], spo2: [], yag: [] }, uyku = [], nabiz = {}, kilo = new Map(), tansiyon = new Map(), egzersiz = [];
  let gB = 0, gS = 0, gA = '', kok = false, bitti = false, acik = null, sonTip = '', sonTur = null;
  const gunu = (ms) => { if (ms < gB || ms >= gS) { const d = new Date(ms); gA = gunAnahtari(d); d.setHours(0, 0, 0, 0); gB = d.getTime(); d.setDate(d.getDate() + 1); gS = d.getTime(); } return gA; };
  // Cihaz bilgisi yalnız önceliği belirler. Adı değiştirilmiş saat de device="…model:Watch…" ile tanınır
  const kaynagi = (e) => {
    const ham = oz(e, ' sourceName="');
    let k = kaynaklar.get(ham);
    if (!k) {
      const ad = varlikCoz(ham).replace(/[\s\u00a0]+/g, ' ').trim().slice(0, 40);
      kaynaklar.set(ham, k = { ad: /apple watch/i.test(ad) ? 'Apple Watch' : /iphone/i.test(ad) ? 'iPhone' : ad || 'Apple Sağlık', cihaz: false, rutbe: 3 });
      k.rutbe = k.ad === 'Apple Watch' ? 1 : k.ad === 'iPhone' ? 2 : /^(sağlık|health)$/i.test(ad) ? 0 : 3;
    }
    if (!k.cihaz) { const c = oz(e, ' device="'); if (c) { k.cihaz = true; if (k.rutbe) k.rutbe = /(model|hardware):Watch/.test(c) ? 1 : /(model|hardware):iPhone/.test(c) ? 2 : k.rutbe; } }
    return k;
  };
  const ornek = (ms, k, x) => ({ startDate: new Date(ms).toISOString(), ...x, sourceId: KAYNAK, sourceName: k.ad });
  function kayit(e) {
    const tip = oz(e, ' type="');
    if (tip !== sonTip) { sonTur = TUR.get(tip) || null; sonTip = tip; } // aynı tür art arda binlerce kez gelir
    if (!sonTur) return;
    const [is, ad, cevir, en, enCok] = sonTur, b = an(oz(e, ' startDate="'));
    if (!(b >= (is === 'uyku' ? sinirUyku : sinir) && b < ileri)) return;
    if (is === 'uyku') {
      const s = an(oz(e, ' endDate="')), evre = EVRE[oz(e, ' value="').replace('HKCategoryValueSleepAnalysis', '')];
      if (evre && s > b && s - b < 16 * SAAT) uyku.push({ bas: b, son: s, evre, kaynak: kaynagi(e).ad });
      return;
    }
    const n = cevir(sayi(oz(e, ' value="')), oz(e, ' unit="'));
    if (is === 'top') {
      const s = an(oz(e, ' endDate="')), k = kaynagi(e);
      if (!(n > 0 && n < 1e6) || s - b > 2 * GUN) return;
      let l = top[ad].get(k);
      if (!l) top[ad].set(k, l = []);
      l.push(b, s > b ? s : b, n);
      return;
    }
    if (!(n >= en && n <= enCok)) return;
    if (is === 'nabiz') { // dakika kutusu: antrenmanda beş saniyede bir ölçülen nabız gün ortalamasını çekmesin
      const g = (nabiz[gunu(b)] ??= { min: n, max: n, top: new Float32Array(1500), say: new Uint16Array(1500) }), d = Math.floor((b - gB) / DK);
      if (n < g.min) g.min = n;
      if (n > g.max) g.max = n;
      g.top[d] += n; g.say[d]++;
    } else if (is === 'ort') { const g = (ort[ad][gunu(b)] ??= [0, 0]); g[0] += n; g[1]++; }
    else if (is === 'orn') orn[ad].push({ b, n, k: kaynagi(e) });
    else if (is === 'kilo') kilo.set(b + '|' + n, { t: gunu(b), kg: Math.round(n * 100) / 100, zaman: b, kaynakAd: kaynagi(e).ad });
    else { // büyük ve küçük tansiyon ayrı kayıttır; aynı kaynağın aynı anı bir ölçümdür (Correlation içindeki yineleme de burada erir)
      const k = kaynagi(e), a = b + '|' + k.ad;
      if (!tansiyon.has(a)) tansiyon.set(a, { b, k });
      tansiyon.get(a)[ad] = Math.round(n);
    }
  }
  function egzersizAc(e) {
    acik = null;
    const b = an(oz(e, ' startDate="')), s = an(oz(e, ' endDate="'));
    if (!(b >= sinir && b < ileri && s > b && s - b < GUN)) return;
    const sure = sayi(oz(e, ' duration="')), carpan = { s: 1, sec: 1, min: 60, hr: 3600, h: 3600 }[oz(e, ' durationUnit="')] ?? 60;
    acik = ornek(b, kaynagi(e), { endDate: new Date(s).toISOString(), workoutType: egzersizTuru(oz(e, ' workoutActivityType="')), duration: Math.round(sure > 0 ? sure * carpan : (s - b) / 1000), platformId: egzersizKimligi(b) });
    enerji(e, ' totalEnergyBurned="', ' totalEnergyBurnedUnit="'); // iOS 15 ve öncesi; sonrası WorkoutStatistics yazar
    egzersiz.push(acik);
  }
  const enerji = (e, deger, birim) => { const n = Math.round(kcale(sayi(oz(e, deger)), oz(e, birim))); if (n > 0 && n < 20000) acik.totalEnergyBurned = n; };
  return {
    etiket(t, i, j) {
      const c = t.charCodeAt(i + 1);
      if (c === 33 || c === 63) return; // <!DOCTYPE, <!ELEMENT, yorum, <?xml
      if (!kok) { if (!t.startsWith('<HealthData', i)) throw new Tanimsiz(); kok = true; return; } // ilk etiket belgeyi tanıtır
      if (c === 82 && t.startsWith('<Record ', i)) { acik = null; kayit(t.slice(i, j)); }
      else if (c === 87) {
        if (t.startsWith('<Workout ', i)) egzersizAc(t.slice(i, j));
        else if (acik && t.startsWith('<WorkoutStatistics ', i)) { const e = t.slice(i, j); if (oz(e, ' type="') === Q + 'ActiveEnergyBurned') enerji(e, ' sum="', ' unit="'); }
      } else if (c === 77 && acik) { const e = t.slice(i, j); if (acik.workoutType === 'cycling' && oz(e, ' key="') === 'HKIndoorWorkout' && oz(e, ' value="') === '1') acik.workoutType = 'indoorCycling'; }
      else if (c === 47) { if (t.startsWith('</Workout>', i)) acik = null; else if (t.startsWith('</HealthData>', i)) bitti = true; }
    },
    bitir() {
      if (!kok) throw new Tanimsiz();
      if (!bitti) throw new Error(BOZUK); // yarım inen dosya: eksik günler sessizce geçilmesin
      const dizi = (o, f) => Object.entries(o).sort((a, b) => a[0].localeCompare(b[0])).map(([t, v]) => ({ t, ...f(v) }));
      const gunluk = (m, basamak = 1) => dizi(cakismasizTopla([...m].map(([k, l]) => ({ rutbe: k.rutbe, l })), gunu), (v) => ({ deger: Math.round(v * basamak) / basamak })).filter((x) => x.deger > 0);
      const ortala = (o) => dizi(o, ([x, n]) => ({ deger: Math.round((x / n) * 10) / 10 }));
      const ornekler = (l) => l.sort((a, b) => a.b - b.b).map(({ b, n, k }) => ornek(b, k, { value: Math.round(n * 100) / 100 }));
      const c = {
        adim: gunluk(top.adim), kilo: [...kilo.values()].sort((a, b) => a.zaman - b.zaman),
        uyku: geceler(uyku).filter((x) => x.endDate.getTime() >= sinir).map((x) => ({ ...x, startDate: x.startDate.toISOString(), endDate: x.endDate.toISOString(), sourceId: KAYNAK })),
        dinlenmeNabiz: ornekler(orn.dinlenmeNabiz), hrv: ornekler(orn.hrv), spo2: ornekler(orn.spo2), yag: ornekler(orn.yag),
        tansiyon: [...tansiyon.values()].filter((x) => x.systolic && x.diastolic).sort((a, b) => a.b - b.b).map(({ b, k, systolic, diastolic }) => ornek(b, k, { systolic, diastolic })),
        nabiz: dizi(nabiz, (g) => {
          let x = 0, n = 0;
          g.say.forEach((k, i) => { if (k) { x += g.top[i] / k; n++; } });
          return { min: Math.round(g.min), ort: Math.round(x / n), max: Math.round(g.max) };
        }),
        egzersiz: egzersizTekle(egzersiz), mesafe: gunluk(top.mesafe), aktifKalori: gunluk(top.aktifKalori), kat: gunluk(top.kat), solunum: ortala(ort.solunum), vo2: ortala(ort.vo2),
      };
      const gunler = new Set(Object.values(c).flatMap((l) => l.map((x) => x.t || gunAnahtari(new Date(x.startDate))))), s = [...gunler].sort();
      return { ...c, ozet: { gece: c.uyku.length, gun: s.length, ilk: s[0] || null, son: s[s.length - 1] || null } };
    },
  };
}

// ---------- Dosya
async function* parcalar(blob, bas, son, ilerle) {
  for (let p = bas; p < son; p += PARCA) {
    const s = Math.min(son, p + PARCA);
    yield new Uint8Array(await blob.slice(p, s).arrayBuffer());
    ilerle((s - bas) / (son - bas));
    await nefes();
  }
}
async function xmlOku(akis, enEski, boy = null) {
  const t = toplayici(enEski), ver = etiketAyikla(t.etiket), cozucu = new TextDecoder();
  let n = 0;
  for await (const b of akis) {
    n += b.length;
    if (boy != null && n > boy) throw new Error(BOZUK); // bildirilenden büyük: bozuk ya da şişirilmiş dosya
    ver(cozucu.decode(b, { stream: true }), false);
    await nefes();
  }
  ver(cozucu.decode(), true);
  if (boy != null && n !== boy) throw new Error(BOZUK);
  return t.bitir();
}
async function zipOku(blob, enEski, ilerle) {
  const oku = async (a, b) => new Uint8Array(await blob.slice(a, b).arrayBuffer());
  // Dosya adı telefonun diline göre değişir: en büyük xml'den başlanır, belgeyi ilk etiketi tanıtır
  const l = (await zipDizini(oku, blob.size, BOZUK)).filter((x) => /\.xml$/i.test(x.ad) && !/_cda[^/]*\.xml$|__macosx\/|(^|\/)\._/i.test(x.ad) && x.acik).sort((a, b) => b.acik - a.acik);
  for (const x of l) {
    if (x.bayrak & 0x41) throw new Error('Bu ZIP parolalı. Sağlık’tan dışa aktardığın dosyayı olduğu gibi seç.');
    if (x.yontem !== 0 && x.yontem !== 8) throw new Error(ACILMIYOR);
    if (x.yontem === 8) try { new DecompressionStream('deflate-raw'); } catch { throw new Error(ACILMIYOR); }
    const y = new DataView((await oku(x.yer, x.yer + 30)).buffer);
    if (y.getUint32(0, true) !== 0x04034b50) throw new RangeError();
    const veri = x.yer + 30 + y.getUint16(26, true) + y.getUint16(28, true), ham = parcalar(blob, veri, veri + x.sikisik, ilerle);
    try { return await xmlOku(x.yontem === 8 ? sisirAkis(ham) : ham, enEski, x.acik); } catch (e) { if (!(e instanceof Tanimsiz)) throw e; }
  }
  throw new Tanimsiz();
}

/** export.zip ya da xml → { adim, kilo, uyku, dinlenmeNabiz, hrv, spo2, yag, tansiyon, nabiz, egzersiz, mesafe, aktifKalori, kat, solunum, vo2, ozet }.
 *  enEski: Date, ms ya da 'YYYY-AA-GG' (0: hepsi). Hatanın message'ı kullanıcıya gösterilebilir. */
export async function appleDosyaOku(blob, { ilerleme = () => {}, enEski = Date.now() - 365 * GUN } = {}) {
  let en = 0;
  const ilerle = (x) => { if (x > en) ilerleme(en = Math.min(1, x)); };
  try {
    const bas = new Uint8Array(await blob.slice(0, 64).arrayBuffer());
    const sinir = typeof enEski === 'string' ? new Date(enEski + 'T00:00:00') : enEski;
    let r;
    if (bas[0] === 0x50 && bas[1] === 0x4b) r = await zipOku(blob, sinir, ilerle);
    else if (/^\ufeff?\s*</.test(new TextDecoder('utf-8', { ignoreBOM: true }).decode(bas))) r = await xmlOku(parcalar(blob, 0, blob.size, ilerle), sinir);
    else throw new Tanimsiz();
    ilerle(1);
    return r;
  } catch (e) {
    if ([DEGIL, BOZUK, ACILMIYOR].includes(e?.message) || /^Bu ZIP parolalı/.test(e?.message)) throw e;
    throw new Error(/^Not(Readable|Found)Error$/.test(e?.name) ? OKUNAMADI : BOZUK, { cause: e });
  }
}
