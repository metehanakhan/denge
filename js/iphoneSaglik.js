// Apple Sağlık → Kiloa (web sürümü, iPhone). Web sayfası Sağlık verisini okuyamaz (HealthKit yalnız iPhone uygulamalarına açık);
// yol: "Kiloa" kestirmesi adım, uyku ve kiloyu metin olarak panoya koyar, kullanıcı burada Yapıştır'a dokunur.
// Hiçbir şey sunucuya gitmez. Kestirmenin üreteci: tools/iphone/kestirme-uret.py. Saf kısım (coz, geceler) testli.
import { store, anahtar, gunOku } from './store.js';
import { hcBirlestir } from './saglikbag.js';
import { uykuBirlestir } from './hcVeri.js';
import { sayfaAc, bildir, sayi, ondalikSabit, ikon, gecmisOtursun } from './ui.js';
import { simgeKutusu, SIMGELER } from './simgeler.js';
import { stilYukle, adimlar } from './iphone.js';

// Kestirmenin iCloud bağlantısı. Yalnız iPhone'u olan biri üretebilir (docs/IPHONE.md); boşken ayar satırı görünmez.
export const KESTIRME = { ad: 'Kiloa', url: null };

const AY = { oca: 1, sub: 2, mar: 3, nis: 4, may: 5, haz: 6, tem: 7, agu: 8, eyl: 9, eki: 10, kas: 11, ara: 12 };
const sade = (x) => String(x || '').toLocaleLowerCase('tr').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').trim();
// ISO 8601 ya da telefonun Türkçe yazımı ("22 Ara 2026 07:10", "22.12.2026 07:10")
export function tarihCoz(m) {
  const t = String(m || '').trim();
  let e;
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) { const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(t) ? t + 'T00:00:00' : t.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')); return Number.isNaN(+d) ? null : d; }
  const saat = /(\d{1,2})[:.](\d{2})(?::\d{2})?\s*$/.exec(t), s = saat ? [+saat[1], +saat[2]] : [0, 0];
  if ((e = /^(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(t))) return new Date(+e[3], e[2] - 1, +e[1], ...s);
  if ((e = /^(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(t)) && AY[sade(e[2]).slice(0, 3)]) return new Date(+e[3], AY[sade(e[2]).slice(0, 3)] - 1, +e[1], ...s);
  return null;
}
// "8.432", "8,432", "8432 adım" → 8432 (tam); "82,4 kg", "82.4" → 82.4; pound kiloya çevrilir
export function sayiCoz(m, tam = false) {
  const t = String(m || '').replace(/[\s\u00a0\u202f]/g, ' ').trim(), e = /^-?\d[\d., ]*/.exec(t);
  if (!e) return null;
  let x = e[0].trim().replace(/ /g, '').replace(/[.,]$/, '');
  if (tam && /^\d{1,3}([.,]\d{3})+/.test(x)) x = x.replace(/[.,](?=\d{3}(\D|$))/g, '');
  const son = Math.max(x.lastIndexOf('.'), x.lastIndexOf(','));
  if (son >= 0) x = x.slice(0, son).replace(/[.,]/g, '') + '.' + x.slice(son + 1);
  const n = Number(x);
  if (!Number.isFinite(n)) return null;
  return tam ? Math.round(n) : /\b(lb|lbs|pound)\b/i.test(t) ? n * 0.45359237 : n;
}
// Evre adları: iOS 26.5'in kendi Türkçesi (Yüzeyel, Derin, Uykuda, Yatakta, Uyanık) ve İngilizcesi
const EVRE = [[/^(core|yuzeyel|temel)/, 'hafif'], [/^(deep|derin)/, 'derin'], [/^rem/, 'rem'], [/^(asleep|uykuda|uyuyor|uyku)/, 'uyku'], [/^(in ?bed|yatakta)/, 'yatak'], [/^(awake|uyanik)/, 'uyanik']];
export const evreCoz = (m) => EVRE.find(([re]) => re.test(sade(m)))?.[1] || null;

// Metin → { adim: [{ t, deger }], kilo: [{ t, kg, zaman, kaynakAd }], uyku: [{ bas, son, evre, kaynak }] }; tanınmayan satır atlanır
export function coz(metin, simdi = new Date()) {
  const s = { adim: [], kilo: [], uyku: [] }, gelecek = +simdi + 86400000;
  for (const satir of String(metin || '').slice(0, 2_000_000).split(/\r?\n/)) {
    const [tur, a, b, deger, kaynak = ''] = satir.split('|').map((x) => x.trim());
    if (!['A', 'K', 'U'].includes(tur)) continue;
    const bas = tarihCoz(a), son = tarihCoz(b) || bas;
    if (!bas || +bas > gelecek || +bas < Date.UTC(2015, 0)) continue;
    const kaynakAd = kaynak.slice(0, 40) || 'Apple Sağlık';
    if (tur === 'A') { const n = sayiCoz(deger, true); if (n > 0 && n < 150000) s.adim.push({ t: anahtar(bas), deger: n }); }
    if (tur === 'K') { const n = sayiCoz(deger); if (n >= 30 && n <= 350) s.kilo.push({ t: anahtar(bas), kg: n, zaman: +bas, kaynakAd }); }
    if (tur === 'U') { const evre = evreCoz(deger); if (evre && son > bas && son - bas < 16 * 3600000) s.uyku.push({ bas: +bas, son: +son, evre, kaynak: kaynakAd }); }
  }
  const gun = {}; // aynı gün iki kez gelirse büyüğü (yarım gün ile tam gün)
  for (const x of s.adim) gun[x.t] = Math.max(gun[x.t] || 0, x.deger);
  s.adim = Object.entries(gun).map(([t, deger]) => ({ t, deger })).sort((x, y) => x.t.localeCompare(y.t));
  return s;
}
const birlesim = (l) => { let top = 0, uc = -Infinity; for (const x of [...l].sort((a, b) => a.bas - b.bas)) { if (x.son > uc) { top += x.son - Math.max(uc, x.bas); uc = x.son; } } return top / 60000; };
// Uyku parçaları → gece başına bir oturum. Saat ve telefon aynı geceyi yazar: süreler toplanmaz, aralıkların birleşimi alınır.
// En ayrıntılı kaynak (evreli, yoksa en uzun) seçilir; 3 saatten uzun ara yeni uykudur, günün en uzunu geçerlidir.
export function geceler(parcalar) {
  const kume = [];
  for (const x of [...parcalar].sort((a, b) => a.bas - b.bas)) { const k = kume.at(-1); if (k && x.bas - k.son < 3 * 3600000) { k.l.push(x); k.son = Math.max(k.son, x.son); } else kume.push({ son: x.son, l: [x] }); }
  const gun = {};
  for (const { l } of kume) {
    const kaynaklar = Object.values(Object.groupBy ? Object.groupBy(l, (x) => x.kaynak) : l.reduce((o, x) => ((o[x.kaynak] ??= []).push(x), o), {}))
      .map((k) => ({ k, uyku: k.filter((x) => ['hafif', 'derin', 'rem', 'uyku'].includes(x.evre)), evreli: k.some((x) => ['derin', 'rem', 'hafif'].includes(x.evre)) }))
      .map((x) => ({ ...x, uyku: x.uyku.length ? x.uyku : x.k.filter((y) => y.evre === 'yatak') })).filter((x) => x.uyku.length)
      .map((x) => ({ ...x, dk: birlesim(x.uyku) })).sort((a, b) => b.evreli - a.evreli || b.dk - a.dk);
    const e = kaynaklar[0];
    if (!e) continue;
    const bas = Math.min(...e.uyku.map((x) => x.bas)), son = Math.max(...e.uyku.map((x) => x.son)), t = anahtar(new Date(son));
    if (gun[t] && gun[t].dk >= e.dk) continue;
    const ev = (ad) => birlesim(e.uyku.filter((x) => x.evre === ad));
    gun[t] = { t, dk: e.dk, startDate: new Date(bas), endDate: new Date(son), sourceName: e.k[0].kaynak, stages: [{ stage: 'awake', durationMinutes: (son - bas) / 60000 - e.dk }, ...(e.evreli ? [{ stage: 'deep', durationMinutes: ev('derin') }, { stage: 'rem', durationMinutes: ev('rem') }] : [])] };
  }
  return Object.values(gun).sort((a, b) => a.t.localeCompare(b.t));
}
// Elle girilen kayıt her zaman önceliklidir (hcBirlestir, uykuBirlestir). Döner: değişen kayıt sayısı
export function aktar(s, veri) {
  return hcBirlestir(s, veri.adim, veri.kilo) + uykuBirlestir(s, geceler(veri.uyku));
}

export function ornekMetin(bugun = new Date()) { // görüntü ve deneme için
  const g = (n, h, m = 0) => { const d = new Date(bugun); d.setDate(d.getDate() - n); d.setHours(h, m, 0, 0); return d.toISOString(); };
  let m = 'KILOA1\n';
  for (let i = 13; i >= 0; i--) m += `A|${g(i, 0)}|${g(i, 23, 59)}|${(6200 + ((i * 977) % 4100)).toLocaleString('tr-TR')}|Apple Watch\nU|${g(i + 1, 23, 20)}|${g(i, 2)}|Yüzeyel|Apple Watch\nU|${g(i, 2)}|${g(i, 3, 5)}|Derin|Apple Watch\nU|${g(i, 3, 12)}|${g(i, 6, 48)}|REM|Apple Watch\n`;
  return m + `K|${g(2, 8)}|${g(2, 8)}|82,4 kg|Sağlık\n`;
}

// Elle giriş ekranları (yenileri ayrı işte hazırlanıyor; işlev adı değişirse yalnız burası)
const ELLE = {
  adim: () => import('./sayfalar.js').then((m) => m.adimAc()),
  uyku: () => import('./saglikEkran.js').then((m) => m.saglikAc('uyku')),
  kilo: () => import('./sayfalar.js').then((m) => m.tartiAc()),
};
export async function appleSaglikAc({ metin = null } = {}) {
  await stilYukle();
  const { sayfa, kapat } = sayfaAc({ baslik: 'Apple Sağlık', sinif: 'ip-sayfa', icerik: '<div class="yigin" data-ip-ic></div>' });
  const ic = sayfa.querySelector('[data-ip-ic]');
  let veri = null;
  // Web'den Apple Sağlık okunamaz: elle giriş önde, kestirmeyle yapıştırma (bağlantısı hazırsa) ikinci yol
  const giris = () => {
    const s = store.get(), g = gunOku(anahtar()), u = s.saglikVeri?.uyku?.at(-1), k = s.tarti.at(-1);
    const satir = (id, simge, ad, deger) => `<button class="liste-ogesi" data-ip-elle="${id}">${simgeKutusu(simge, 40)}<span class="esnek"><b>${ad}</b><span>${deger}</span></span>${ikon('sag', 'k')}</button>`;
    ic.innerHTML = `<p class="ip-neden">Web sürümü Apple Sağlık’ı okuyamıyor. Oradaki sayıyı buraya yazabilirsin.</p>
      <div class="kart ip-elle"><div class="liste">
        ${satir('adim', 'adim', 'Adım', g?.adim ? `Bugün ${sayi(g.adim)}` : 'Bugün yazılmadı')}
        ${satir('uyku', SIMGELER.uyku ? 'uyku' : 'oruc', 'Uyku', u?.t === anahtar() ? `Bu gece ${ondalikSabit(u.saat)} saat` : 'Bu gece yazılmadı')}
        ${satir('kilo', 'kilo', 'Kilo', k ? `Son tartı ${ondalikSabit(k.kg)} kg` : 'Tartı yok')}
      </div></div>
      ${KESTIRME.url ? `<p class="bolum-baslik">Kestirmeyle toplu al</p>
      ${adimlar([['ekle', '<b>Kiloa kestirmesini</b> bir kez ekle'], ['onay', 'Verini getir, sorunca <b>Her Zaman İzin Ver</b>’e dokun'], ['kopya', 'Kiloa’ya dön ve yapıştır']])}
      <a class="dugme ikincil-d tam" href="${KESTIRME.url}" target="_blank" rel="noopener">Kestirmeyi ekle</a>
      <a class="dugme ikincil-d tam" href="shortcuts://run-shortcut?name=${encodeURIComponent(KESTIRME.ad)}">Verimi getir</a>
      <button class="dugme tam" data-ip-yapistir>Yapıştır</button>` : ''}`;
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
  giris();
  if (metin) goster(metin);
  sayfa.addEventListener('click', async (e) => {
    const elle = e.target.closest('[data-ip-elle]')?.dataset.ipElle;
    if (elle) { kapat(); await gecmisOtursun(); ELLE[elle](); return; }
    if (e.target.closest('[data-ip-yapistir]')) { const m = await navigator.clipboard.readText().catch(() => null); if (m == null) bildir('Yapıştırma izni verilmedi'); else goster(m); }
    if (e.target.closest('[data-ip-aktar]') && veri) { let n = 0; store.guncelle((s) => { n = aktar(s, veri); }); kapat(); bildir(n ? 'Sağlık verin eklendi' : 'Yeni veri yok, hepsi güncel'); }
  });
}
