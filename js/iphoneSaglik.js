// Apple Sağlık → Kiloa (web sürümü, iPhone). Web sayfası Sağlık verisini okuyamaz (HealthKit yalnız iPhone uygulamalarına açık);
// yol: "Kiloa" kestirmesi adım, uyku, kilo ve ötekileri metin olarak panoya koyar, kullanıcı burada Yapıştır'a dokunur.
// Hiçbir şey sunucuya gitmez. Kestirmenin üreteci: tools/iphone/kestirme-uret.py. Saf kısım (coz, js/appleVeri.js) testli.
import { store, anahtar } from './store.js';
import { hcBirlestir } from './saglikbag.js';
import * as hv from './hcVeri.js';
import { KAYNAK, tarihCoz, sayiCoz, evreCoz, geceler, metreye, yuzdeye, egzersizTuru, egzersizTekle, egzersizKimligi, KESTIRME } from './appleVeri.js';
import { sayfaAc, bildir, sayi, ondalikSabit } from './ui.js';
import { stilYukle, adimlar } from './iphone.js';

export { tarihCoz, sayiCoz, evreCoz, geceler };

export { KESTIRME };
const KAYNAK_AD = 'Apple Sağlık';

// Kestirme satırı: HARF|başlangıç|bitiş|değer|kaynak
//   A adım, M mesafe, C aktif enerji, R kat (güne gruplu toplam); H nabız, S solunum, X VO2 max (günün ortalaması)
//   K kilo, N dinlenme nabzı, V HRV, O oksijen, Y vücut yağı, T tansiyon "120/80", U uyku parçası, E egzersiz "Koşu;32 dk;250 kcal"
const GUNLUK = { A: ['adim', 1, 150000], M: ['mesafe', 1, 200000], C: ['aktifKalori', 1, 20000], R: ['kat', 1, 2000] };
const ORTALAMA = { H: ['nabiz', 25, 250], S: ['solunum', 4, 60], X: ['vo2', 10, 100] };
const ORNEK = { N: ['dinlenmeNabiz', 30, 150], V: ['hrv', 1, 500], O: ['spo2', 50, 100], Y: ['yag', 3, 70] };
const birimi = (m) => /([a-zçğıöşü]+)[^a-zçğıöşü]*$/i.exec(m)?.[1] || '';
function degerCoz(tur, m) {
  if (tur === 'A' || tur === 'R') return sayiCoz(m, true);
  const n = sayiCoz(m.replace(/^%\s*/, '')), b = birimi(m);
  if (n == null) return null;
  if (tur === 'M') return Math.round(b ? metreye(n, b.toLowerCase()) : n > 200 ? n : n * 1000); // birimsizse km; günde 200 km olmaz, o metredir
  if (tur === 'C') return Math.round(enerjiCoz(n, b));
  if (tur === 'O' || tur === 'Y') return yuzdeye(n);
  return tur === 'V' && n < 1 ? n * 1000 : n; // HRV saniyeyle de gelebilir
}
const enerjiCoz = (n, b) => (/^kj$/i.test(b) ? n / 4.184 : n);
// "0:32:10", "32:10", "1 sa 5 dk", "32 dk", "1920 sn" → saniye
function sureCoz(m) {
  const e = /(\d+):(\d{2})(?::(\d{2}))?/.exec(m);
  if (e) return e[3] ? +e[1] * 3600 + +e[2] * 60 + +e[3] : +e[1] * 60 + +e[2];
  let t = 0;
  for (const [, n, b] of m.matchAll(/([\d.,]+)\s*(sa|h|dk|min|sn|sec)/gi)) t += (sayiCoz(n) || 0) * { sa: 3600, h: 3600, dk: 60, min: 60, sn: 1, sec: 1 }[b.toLowerCase()];
  return t;
}

// Metin → { adim: [{ t, deger }], kilo: [{ t, kg, zaman, kaynakAd }], uyku: [{ bas, son, evre, kaynak }], ötekiler js/appleDosya.js biçiminde }; tanınmayan satır atlanır
export function coz(metin, simdi = new Date()) {
  const s = { adim: [], kilo: [], uyku: [], dinlenmeNabiz: [], hrv: [], spo2: [], yag: [], tansiyon: [], nabiz: [], egzersiz: [], mesafe: [], aktifKalori: [], kat: [], solunum: [], vo2: [] };
  const gelecek = +simdi + 86400000, gun = {}, ort = {};
  for (const satir of String(metin || '').slice(0, 2_000_000).split(/\r?\n/)) {
    const [tur, a, b, deger = '', kaynak = ''] = satir.split('|').map((x) => x.trim().slice(0, 120));
    if (!/^[AKUNHVOEYTMCRSX]$/.test(tur)) continue;
    const bas = tarihCoz(a), son = tarihCoz(b) || bas;
    if (!bas || +bas > gelecek || +bas < Date.UTC(2015, 0)) continue;
    const kaynakAd = kaynak.slice(0, 40) || 'Apple Sağlık', t = anahtar(bas), ornek = (x) => ({ startDate: bas.toISOString(), ...x, sourceId: KAYNAK, sourceName: kaynakAd });
    const sinir = GUNLUK[tur] || ORTALAMA[tur] || ORNEK[tur];
    if (sinir) {
      const n = degerCoz(tur, deger), [ad, en, enCok] = sinir;
      if (!(n >= en && n <= enCok)) continue;
      if (GUNLUK[tur]) (gun[ad] ??= {})[t] = Math.max(gun[ad][t] || 0, n); // aynı gün iki kez gelirse büyüğü (yarım gün ile tam gün)
      else if (ORTALAMA[tur]) ((ort[ad] ??= {})[t] ??= []).push(n);
      else s[ad].push(ornek({ value: Math.round(n * 100) / 100 }));
    }
    if (tur === 'K') { const n = sayiCoz(deger); if (n >= 30 && n <= 350) s.kilo.push({ t, kg: n, zaman: +bas, kaynakAd }); }
    if (tur === 'U') { const evre = evreCoz(deger); if (evre && son > bas && son - bas < 16 * 3600000) s.uyku.push({ bas: +bas, son: +son, evre, kaynak: kaynakAd }); }
    if (tur === 'T') { const e = /(\d{2,3})\D{1,3}(\d{2,3})/.exec(deger); if (e && +e[1] > 60 && +e[2] > 30 && +e[1] > +e[2]) s.tansiyon.push(ornek({ systolic: +e[1], diastolic: +e[2] })); }
    if (tur === 'E') {
      const [ad, ...ek] = deger.split(';').map((x) => x.trim()), e = ek.find((x) => /(cal|kal|kj)\b/i.test(x)), sn = Math.round(ek.reduce((m, x) => m || (x === e ? 0 : sureCoz(x)), 0) || (son - bas) / 1000);
      const kcal = e ? Math.round(enerjiCoz(sayiCoz(e) || 0, birimi(e))) : 0;
      if (ad && sn > 0 && sn < 86400) s.egzersiz.push(ornek({ endDate: new Date(Math.max(+son, +bas + sn * 1000)).toISOString(), workoutType: egzersizTuru(ad), duration: sn, platformId: egzersizKimligi(+bas), ...(kcal > 0 ? { totalEnergyBurned: kcal } : {}) }));
    }
  }
  const dizi = (o, f) => Object.entries(o || {}).map(([t, v]) => ({ t, ...f(v) })).sort((x, y) => x.t.localeCompare(y.t));
  for (const [ad] of Object.values(GUNLUK)) s[ad] = dizi(gun[ad], (deger) => ({ deger }));
  const o = (l) => l.reduce((a, x) => a + x, 0) / l.length;
  for (const ad of ['solunum', 'vo2']) s[ad] = dizi(ort[ad], (l) => ({ deger: Math.round(o(l) * 10) / 10 }));
  // Güne gruplu kestirme yalnız ortalamayı verir: en az ve en çok, ancak gün içinden birden çok ölçüm geldiyse yazılır
  s.nabiz = dizi(ort.nabiz, (l) => ({ ...(l.length > 1 ? { min: Math.round(Math.min(...l)), max: Math.round(Math.max(...l)) } : {}), ort: Math.round(o(l)) }));
  s.egzersiz = egzersizTekle(s.egzersiz);
  return s;
}
// veri: coz() ya da appleDosyaOku() çıktısı. Elle girilen kayıt her zaman önceliklidir (hcBirlestir, hcVeri). Döner: değişen kayıt sayısı
export function aktar(s, veri) {
  const uyku = veri.uyku?.[0]?.startDate ? veri.uyku : geceler(veri.uyku || []); // dosyadan gelen uyku zaten gece gece
  const kaynakAd = veri.kaynakAd || KAYNAK_AD; // adım ve gün gün veriler hangi uygulamadan (dosyada Huawei, burada Apple)
  let n = hcBirlestir(s, (veri.adim || []).map((x) => ({ kaynakAd, ...x })), veri.kilo || []) + hv.uykuBirlestir(s, uyku);
  if (veri.egzersiz?.length) n += hv.egzersizBirlestir(s, veri.egzersiz);
  if (veri.dinlenmeNabiz?.length) n += hv.nabizBirlestir(s, veri.dinlenmeNabiz);
  if (veri.hrv?.length || veri.spo2?.length) n += hv.gostergeBirlestir(s, { hrv: veri.hrv, spo2: veri.spo2 });
  if (veri.yag?.length) n += hv.yagBirlestir(s, veri.yag);
  if (veri.tansiyon?.length) n += hv.tansiyonBirlestir(s, veri.tansiyon);
  for (const [id, ad] of [['kalp', 'nabiz'], ['mesafe', 'mesafe'], ['aktifKalori', 'aktifKalori'], ['kat', 'kat'], ['solunum', 'solunum'], ['vo2', 'vo2']])
    if (veri[ad]?.length) n += hv.gunlukBirlestir(s, id, veri[ad], kaynakAd);
  return n;
}

export function ornekMetin(bugun = new Date()) { // görüntü ve deneme için
  const g = (n, h, m = 0) => { const d = new Date(bugun); d.setDate(d.getDate() - n); d.setHours(h, m, 0, 0); return d.toISOString(); };
  let m = 'KILOA1\n';
  for (let i = 13; i >= 0; i--) m += `A|${g(i, 0)}|${g(i, 23, 59)}|${(6200 + ((i * 977) % 4100)).toLocaleString('tr-TR')}|Apple Watch\nU|${g(i + 1, 23, 20)}|${g(i, 2)}|Yüzeyel|Apple Watch\nU|${g(i, 2)}|${g(i, 3, 5)}|Derin|Apple Watch\nU|${g(i, 3, 12)}|${g(i, 6, 48)}|REM|Apple Watch\n`;
  return m + `K|${g(2, 8)}|${g(2, 8)}|82,4 kg|Sağlık\n`;
}

// Kestirmeyi kişi kendisi kuracaksa (bağlantı yokken): yalnız uyku ve adım, gereken en az dokunuş. Tam tarif: docs/IPHONE.md
const KUR = [
  ['Yeni kestirme', ['<b>Kestirmeler</b>’de <b>+</b>’ya dokun, adını <b>Kiloa</b> yap']],
  ['Uyku', ['<b>Sağlık Örneklerini Bul</b>’u ekle. Tür <b>Uyku</b>, süre <b>son 14 gün</b>', '<b>Her Biri ile Yinele</b>’yi ekle', 'İçine <b>Metin</b> koy ve şunu yaz: <code>U|Başlangıç Tarihi|Bitiş Tarihi|Değer|Kaynak</code>', 'Çizgilerin arasına <b>Yineleme Öğesi</b>’ni koyup o ayrıntıyı seç']],
  ['Adım', ['Aynısını tür <b>Adım</b>, <b>son 30 gün</b>, <b>Grupla: Gün</b> ve <code>A|</code> ile yap']],
  ['Bitir', ['En alta <b>Metin</b> ekle, iki <b>Yineleme Sonucu</b>’nu alt alta koy', '<b>Panoya Kopyala</b>’yı ekle, bir kez çalıştır ve izin ver']],
];
export async function appleSaglikAc({ metin = null } = {}) {
  await stilYukle();
  const { sayfa, kapat } = sayfaAc({ baslik: 'Apple Sağlık', sinif: 'ip-sayfa', icerik: '<div class="yigin" data-ip-ic></div>' });
  const ic = sayfa.querySelector('[data-ip-ic]');
  let veri = null;
  const getir = `<a class="dugme ikincil-d tam" href="shortcuts://run-shortcut?name=${encodeURIComponent(KESTIRME.ad)}">Verimi getir</a>
      <button class="dugme tam" data-ip-yapistir>Yapıştır</button>`;
  const giris = () => {
    ic.innerHTML = KESTIRME.url ? `${adimlar([['ekle', '<b>Kiloa kestirmesini</b> bir kez ekle'], ['onay', 'Verini getir, sorunca <b>Her Zaman İzin Ver</b>’e dokun'], ['kopya', 'Kiloa’ya dön ve yapıştır']])}
      <a class="dugme ikincil-d tam" href="${KESTIRME.url}" target="_blank" rel="noopener">Kestirmeyi ekle</a>${getir}`
      : `<p class="ip-neden">Kestirmeyi bir kez kurarsın, sonra her gün iki dokunuş yeter.</p>
      ${KUR.map(([ad, l]) => `<section class="ip-kur"><h3>${ad}</h3><ol>${l.map((x) => `<li>${x}</li>`).join('')}</ol></section>`).join('')}
      <a class="dugme ikincil-d tam" href="shortcuts://create-shortcut">Kestirmeler’i aç</a>${getir}`;
  };
  const goster = (m) => {
    const v = coz(m), g = geceler(v.uyku);
    if (!v.adim.length && !v.kilo.length && !g.length) { bildir('Panoda sağlık verisi yok. Önce verini getir.'); return; }
    veri = v;
    const ort = (l) => l.reduce((a, x) => a + x, 0) / l.length;
    ic.innerHTML = `<div class="ip-ozet">
        <div><b>${v.adim.length ? sayi(ort(v.adim.map((x) => x.deger))) : '—'}</b><span>adım, günde</span></div>
        <div><b>${g.length ? ondalikSabit(ort(g.map((x) => x.dk)) / 60) : '—'}</b><span>saat uyku</span></div>
        <div><b>${v.kilo.length ? ondalikSabit(v.kilo.at(-1).kg) : '—'}</b><span>kg, son tartı</span></div></div>
      <p class="ip-dip">${[v.adim.length && `${v.adim.length} gün adım`, g.length && `${g.length} gece uyku`, v.kilo.length && `${v.kilo.length} tartı`].filter(Boolean).join(', ')}. Elle yazdıkların değişmez.</p>
      <button class="dugme tam" data-ip-aktar>Kiloa’ya ekle</button>`;
  };
  if (metin) goster(metin); else giris();
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-ip-yapistir]')) { const m = await navigator.clipboard.readText().catch(() => null); if (m == null) bildir('Yapıştırma izni verilmedi'); else goster(m); }
    if (e.target.closest('[data-ip-aktar]') && veri) { let n = 0; store.guncelle((s) => { n = aktar(s, veri); }); kapat(); bildir(n ? 'Sağlık verin eklendi' : 'Yeni veri yok, hepsi güncel'); }
  });
}
