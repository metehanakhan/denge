// 120/widget: Android ana ekran widget'ları için web köprüsü (yalnız APK; web'de hiç yüklenmez, hiçbir şey göstermez).
// Yerli taraf: native/android/widget/ (KiloaWidget eklentisi, beş AppWidgetProvider), tools/android_hazirla.py kurar.
// Görevler:
//  1) Store her değiştiğinde (en çok 1,2 sn'de bir; arka plana geçerken hemen) günün özetini JSON olarak
//     SharedPreferences'a yazar (KiloaWidget.yaz); yerli taraf widget'ları günceller. Veri cihazdan çıkmaz.
//  2) Su widget'ının uygulama kapalıyken eklediği bardakları (kuyruk) ya da geri aldığı bardakları veriye işler. Kimlikler aynı kayıtta
//     (s.widget.islenen) tutulur: kuyruk silinemeden uygulama kapansa bile ikinci açılışta yeniden sayılmaz; özet de
//     işlenen kimlikleri taşır, widget onları iki kez saymaz.
//  3) Widget'tan gelen eylemler: öğün ekle (o öğünün yemek ekleme ekranı), barkod, Mebran sohbeti, tartı, Bugün, İlerleme.
//  4) Ayarlar > Görünüm > "Ana ekran widget'ları" alt sayfası (satır yalnız APK'da çizilir; js/views/daha.js).
// Tasarım ve piyasa notları: docs/tasarim/WIDGET.md
import { store, anahtar, gun, gunEkle, gunFarki, tarihten, OGUNLER, ramazanMi } from './store.js';
import { plan, gunHedefi, gunToplam, suHedefi, adimHedefi, trend, kiloOzeti } from './calc.js';
import { ramazanAyar } from './mod.js';
import { sadeceKayit, yazilanOgunSayisi } from './program.js';
import { eklenti } from './surum.js';

export const YAZMA_GECIKMESI = 1200;
export const ISLENEN_SINIR = 200;
export const KILO_GUN = 14;
export const TURLER = [
  { id: 'ozet', ad: 'Bugün', alt: 'Daha ne kadar yiyebilirsin', simge: 'alev' },
  { id: 'hizli', ad: 'Öğünler', alt: 'Neyi yazdın, sırada ne var', simge: 'ogun' },
  { id: 'su', ad: 'Su', alt: 'Açmadan ekle ya da geri al', simge: 'su' },
  { id: 'kilo', ad: 'Hedefe yol', alt: 'Yolun ne kadarı bitti', simge: 'kilo' },
  { id: 'mebran', ad: 'Sıradaki adım', alt: 'Şimdi yapılacak tek şey', simge: null },
];
// Kilo widget'ı ana ekranda görünür: ne kadarı yazılsın (Ayarlar). 'sade' kg yazmaz, 'kalan' varsayılan, 'acik' bugünkü kilo da
export const KILO_GIZLILIK = [
  { id: 'sade', ad: 'Yalnız yüzde' },
  { id: 'kalan', ad: 'Hedefe kalan' },
  { id: 'acik', ad: 'Kilom da' },
];
export const kiloGizliligi = (s) => (s.widget?.kiloGoster ? 'acik' : s.widget?.kiloSade ? 'sade' : 'kalan');
const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const OGUN_IDLERI = OGUNLER.map((o) => o.id);
const saatSayi = (hhmm) => { const [h, m] = String(hhmm).split(':').map(Number); return h + (m || 0) / 60; };
const yuvarla = (x, n = 0) => Math.round(x * 10 ** n) / 10 ** n;

// Kilo widget'ının verisi: son 14 günün eğilim noktaları (g: −13…0), hedefe kalan, bu haftaki değişim, yolun oranı (0..1).
// Bugünkü kilo yalnız "acik" gizlilikte yazılır. "sade"de kilo, hedef ve kalan cihazın widget dosyasına da yazılmaz: noktalar
// son eğilime göre fark olarak, haftalık değişim yalnız yönüyle gider. Kayıt modunda (hamilelik, emzirme) hedef ve oran yoktur.
export function kiloVerisi(s, bugun, { kayit = false } = {}) {
  const tartilar = (s.tarti || []).filter((x) => x.t <= bugun && Number.isFinite(x.kg)).sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
  if (!tartilar.length) return { noktalar: [] };
  const gizlilik = kiloGizliligi(s), sade = gizlilik === 'sade';
  const tr = trend(tartilar);
  const son = tr.at(-1).trend;
  const kaydir = sade ? son : 0;
  const bas = gunEkle(bugun, -(KILO_GUN - 1));
  const noktalar = tr.filter((x) => x.t >= bas).map((x) => ({ g: -gunFarki(x.t, bugun) || 0, kg: yuvarla(x.kg - kaydir, 2), tr: yuvarla(x.trend - kaydir, 2) }));
  const once = tr.filter((x) => x.t < bas).at(-1);
  if (once && noktalar[0]?.g > -(KILO_GUN - 1)) noktalar.unshift({ g: -(KILO_GUN - 1), tr: yuvarla(once.trend - kaydir, 2) }); // çizgi pencereden başlasın
  const p = s.profil || {};
  const hedef = !kayit && Number.isFinite(p.hedefKilo) && p.hedefKilo > 0 ? p.hedefKilo : null;
  const yon = p.mod === 'bakim' || hedef == null ? 'koru' : hedef < son ? 'ver' : hedef > son ? 'al' : 'koru';
  const ko = kiloOzeti(s, { bugun });
  const v = { noktalar, eski: !noktalar.length, yon, gizlilik, sonGun: gunFarki(tartilar.at(-1).t, bugun), haftalik: ko?.haftalik == null ? null : sade ? (Math.abs(ko.haftalik) > 0.05 ? Math.sign(ko.haftalik) * 0.1 : 0) : yuvarla(ko.haftalik, 2) };
  if (hedef != null) {
    const ilk = p.baslangicKilo || tartilar[0].kg;
    // Yolun oranı: Araçlar'daki yolculuk çubuğuyla aynı hesap (başlangıç, eğilim, hedef); iki yönde de çalışır
    if (Math.abs(ilk - hedef) >= 0.5) v.yol = yuvarla(Math.max(0, Math.min(1, (ilk - son) / (ilk - hedef))), 3);
    v.hedefte = Math.abs(son - hedef) < 0.15 || (Math.abs(ilk - hedef) >= 0.5 && Math.sign(son - hedef) !== Math.sign(ilk - hedef));
    if (!sade) { v.hedef = hedef; v.kalan = yuvarla(son - hedef, 2); }
  }
  if (gizlilik === 'acik') { v.goster = true; v.son = yuvarla(tartilar.at(-1).kg, 1); }
  return v;
}

// Son 7 gün (bugün dahil): günün kcal'i ve hedefi. Yazılmamış gün 0.
export function haftaVerisi(tarih, pl) {
  return Array.from({ length: 7 }, (_, i) => {
    const t = gunEkle(tarih, i - 6);
    return { g: GUN_KISA[tarihten(t).getDay()], k: Math.round(gunToplam(t).k), h: Math.round(gunHedefi(t, pl)) };
  });
}

// Günün özeti (widget'ların tek veri kaynağı). Bugün ekranıyla aynı hesaplar (calc.js tek kaynak).
export function widgetOzeti(s = store.get(), { simdi = new Date(), koc = null, asistan = 'Mebran', yonelme = null } = {}) {
  const p = s.profil || {};
  const tarih = anahtar(simdi);
  const ozet = { v: 1, tarih, zaman: simdi.getTime(), kurulum: !!p.kurulum, islenen: [...(s.widget?.islenen || [])] };
  if (!p.kurulum) return ozet;
  const pl = plan(p);
  const t = gunToplam(tarih);
  const g = s.gunler?.[tarih] || null;
  const hedef = gunHedefi(tarih, pl);
  const ogrenme = sadeceKayit(tarih, p);
  const suH = suHedefi(p, g);
  const bardak = p.bardak || 250;
  const ogunler = {}, ogunAd = {};
  for (const o of OGUNLER) {
    ogunler[o.id] = Math.round((g?.ogun?.[o.id] || []).reduce((a, e) => a + (e.k || 0), 0));
    ogunAd[o.id] = o.ad;
  }
  const ogunSay = yazilanOgunSayisi(g);
  const adim = g?.adim || 0;
  Object.assign(ozet, {
    ogrenme, kayit: !!pl.kayit, ogunSay, ogunler, ogunAd,
    kcal: { yenen: Math.round(t.k), hedef: Math.round(hedef), hedefTaban: Math.round(pl.hedef) },
    protein: { g: Math.round(t.p), hedef: Math.round(pl.protein || 0) },
    su: { ml: Math.round(t.su), hedef: Math.round(suH), bardak },
    adim: { sayi: adim, hedef: adimHedefi(tarih, s).hedef || 0, var: adim > 0 || !!s.hc?.bagli },
    kilo: kiloVerisi(s, tarih, { kayit: !!pl.kayit }),
    hafta: haftaVerisi(tarih, pl),
    asistan, asistanYonelme: yonelme || `${asistan}'a`,
  });
  if (ramazanMi(tarih)) { const r = ramazanAyar(); ozet.ramazan = { iftar: saatSayi(r.iftar), sahur: saatSayi(r.sahur) }; }
  if (koc) ozet.koc = koc({ saat: simdi.getHours(), ogunSay, kalan: hedef - t.k, ogrenme, suEksikBardak: Math.max(0, Math.ceil((suH - t.su) / bardak)) });
  return ozet;
}

// Su kuyruğunu veriye işle. Döner: işlenen bardak sayısı. Kimlik daha önce işlendiyse yalnız kuyruktan silinir.
export async function kuyruguIsle(P, { hcYaz = () => {}, sil = (f) => setTimeout(f, 800) } = {}) {
  let ogeler = [];
  try { ogeler = (await P.kuyruk())?.ogeler || []; } catch { return 0; }
  if (!ogeler.length) return 0;
  const islenmis = new Set(store.get().widget?.islenen || []);
  const yeni = ogeler.filter((o) => o?.id && !islenmis.has(o.id) && /^\d{4}-\d{2}-\d{2}$/.test(o.tarih) && Number.isFinite(o.ml) && o.ml !== 0 && Math.abs(o.ml) <= 2000); // eksi: widget'taki "geri al"
  if (yeni.length) {
    store.guncelle((s) => {
      for (const o of yeni) { const gn = gun(o.tarih); gn.su = Math.max(0, (gn.su || 0) + o.ml); }
      s.widget ??= {};
      s.widget.islenen = [...(s.widget.islenen || []), ...yeni.map((o) => o.id)].slice(-ISLENEN_SINIR);
    });
    const bugun = anahtar();
    for (const o of yeni) if (o.tarih === bugun && o.ml > 0) hcYaz(o.ml);
  }
  // Kuyruk, veri diske yazıldıktan sonra silinir (store 150 ms'de kaydeder)
  const idler = ogeler.map((o) => o?.id).filter(Boolean);
  sil(() => P.kuyrukSil({ idler }).catch(() => {}));
  return yeni.length;
}

// Widget'tan gelen eylem → uygulamada gidilecek yer. Döner: yapılan iş ('ogun' | 'mebran' | 'git' | 'yok')
export function eylemRotasi(e) {
  const d = e?.deger || '';
  switch (e?.eylem) {
    case 'ogun': return OGUN_IDLERI.includes(d) ? { tur: 'ogun', ogun: d } : { tur: 'git', rota: '#/ogunler' };
    case 'barkod': return { tur: 'barkod' };
    case 'mebran': return { tur: 'mebran', soru: d.slice(0, 120) };
    case 'tarti': return { tur: 'git', rota: '#/bugun?tarti=1' };
    case 'kilo': return { tur: 'git', rota: '#/ilerleme?sekme=kilo' };
    case 'bugun': return { tur: 'git', rota: '#/bugun' };
    default: return { tur: 'yok' };
  }
}

async function eylemUygula(e) {
  const r = eylemRotasi(e);
  if (r.tur === 'yok') return;
  const ui = await import('./ui.js');
  if (ui.acikKatmanVar()) { ui.bildir('Önce açık pencereyi kapat'); return; }
  if (r.tur === 'git') { location.hash = r.rota; return; }
  if (r.tur === 'mebran') { import('./mebranGiris.js').then((m) => m.mebranAc(r.soru)).catch(() => {}); return; }
  const { ortak } = await import('./ortak.js');
  ortak.gun = anahtar();
  if (!location.hash.startsWith('#/ogunler')) location.hash = '#/ogunler';
  setTimeout(() => import('./yemekSec.js').then((m) => {
    m.yemekEkleAc({ tarih: anahtar(), ...(r.ogun ? { ogun: r.ogun } : {}) });
    if (r.tur === 'barkod') document.querySelector('.yemek-sayfa [data-barkod]')?.click(); // aramaya dönüş yolu ekranla aynı kalsın
  }).catch(() => {}), 320);
}

let baslatildi = false;
// Açılışta bir kez (js/app.js, yalnız APK). Eklenti yoksa (web ya da eski APK) hiçbir şey yapmaz.
export async function widgetBaslat({ eklentiAl = eklenti } = {}) {
  const P = eklentiAl('KiloaWidget');
  if (!P || baslatildi) return false;
  baslatildi = true;
  const [{ mebranOnerisi }, { ASISTAN_ADI, adEki }, hc] = await Promise.all([
    import('./views/bugun.js').catch(() => ({})), import('./mebranGiris.js').catch(() => ({})), import('./saglikbag.js').catch(() => ({}))]);
  let son = '', zaman = null;
  const yaz = () => {
    clearTimeout(zaman);
    zaman = null;
    let json;
    try { json = JSON.stringify(widgetOzeti(store.get(), { koc: mebranOnerisi, asistan: ASISTAN_ADI || 'Mebran', yonelme: adEki?.('yonelme') })); } catch { return; }
    // Aynı özet yeniden yazılmaz (zaman alanı hariç karşılaştırılır)
    const anah = json.replace(/"zaman":\d+,/, '');
    if (anah === son) return;
    son = anah;
    P.yaz({ json }).catch(() => {});
  };
  const planla = () => { if (!zaman) zaman = setTimeout(yaz, YAZMA_GECIKMESI); };
  const kuyruk = () => kuyruguIsle(P, { hcYaz: hc.hcSuYaz || (() => {}) }).catch(() => 0);
  store.dinle(planla);
  document.addEventListener('pause', yaz); // Capacitor: uygulama arka plana geçti
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') yaz(); else { kuyruk(); son = ''; planla(); } });
  document.addEventListener('resume', () => { kuyruk(); son = ''; planla(); });
  const gorulen = new Set();
  const isle = (e) => {
    if (!e?.eylem) return;
    const anah = `${e.eylem}|${e.deger}|${e.zaman}`;
    if (gorulen.has(anah)) return;
    gorulen.add(anah);
    eylemUygula(e).catch(() => {});
  };
  try { await P.addListener('eylem', isle); } catch { /* eski APK */ }
  try { await P.addListener('kuyruk', kuyruk); } catch { /* eski APK */ }
  try { isle(await P.bekleyen()); } catch { /* yok */ }
  await kuyruk();
  yaz();
  return true;
}

// ---------- Ayarlar > Görünüm > Ana ekran widget'ları (yalnız APK; js/views/daha.js satırı platform denetimiyle çizer) ----------
const STIL = `
.wg-liste .ds-satir { align-items: center; }
.wg-liste .wg-ekle { min-height: 40px; padding: 8px 14px; border-radius: var(--r-tam); border: 1px solid rgb(var(--k-cizgi)); background: transparent; color: var(--metin-guclu); font-weight: 650; font-size: var(--y-14); }
.wg-liste .ds-satir .wg-ekli { font-size: var(--y-12); font-weight: 650; color: var(--iyi); }
.wg-kure { width: 36px; display: grid; place-items: center; flex: none; }
.wg-not { margin: 0 0 var(--b-3); }
.wg-gizlilik { display: grid; gap: var(--b-3); padding: var(--b-3); }
.wg-g-bas { display: flex; align-items: center; gap: var(--b-3); }
.wg-g-bas b, .wg-g-bas b + span { display: block; }
.wg-g-bas b + span { font-size: var(--y-14); color: var(--metin-2); }
.wg-sayfa .wg-not:last-child { margin: var(--b-3) 0 0; }`;

export async function widgetAyarAc({ eklentiAl = eklenti } = {}) {
  const P = eklentiAl('KiloaWidget');
  const [{ sayfaAc, bildir, esc }, { simgeKutusu }, mg] = await Promise.all([import('./ui.js'), import('./simgeler.js'), import('./mebranGiris.js')]);
  if (!document.getElementById('wg-stil')) {
    const st = document.createElement('style');
    st.id = 'wg-stil';
    st.textContent = STIL;
    document.head.append(st);
  }
  let durum = { sabitleme: false, ekli: {} };
  try { durum = (await P?.durum?.()) || durum; } catch { /* eski APK */ }
  const satir = (t) => {
    const ad = t.ad;
    const simge = t.simge ? simgeKutusu(t.simge, 36) : `<span class="wg-kure">${mg.kure('')}</span>`;
    const ekli = durum.ekli?.[t.id] > 0 ? '<span class="wg-ekli">✓ Ana ekranda</span>' : '';
    const dugme = durum.sabitleme ? `<button type="button" class="wg-ekle" data-wg-ekle="${t.id}" aria-label="${esc(ad)}: ana ekrana ekle">Ekle</button>` : '';
    return `<div class="liste-ogesi ds-satir">${simge}<span class="esnek"><b>${esc(ad)}</b><span>${esc(t.alt)}</span>${ekli}</span>${dugme}</div>`;
  };
  const gizlilik = kiloGizliligi(store.get());
  const { sayfa } = sayfaAc({
    baslik: 'Ana ekran widget\'ları',
    sinif: 'wg-sayfa',
    icerik: `
      <p class="ikincil kucuk wg-not">Kiloa’yı açmadan bak, su ekle.</p>
      <div class="kart ds-kart"><div class="liste wg-liste">${TURLER.map(satir).join('')}</div></div>
      ${durum.sabitleme ? '' : '<p class="ikincil kucuk wg-not">Ana ekranda boş yere uzun bas, Widget\'lar, Kiloa.</p>'}
      <div class="kart ds-kart wg-gizlilik">
        <div class="wg-g-bas">${simgeKutusu('gizlilik', 36)}<span class="esnek"><b>Kilo widget'ında</b><span>Ana ekranı başkaları da görebilir</span></span></div>
        <div class="bolumlu" role="group" aria-label="Kilo widget'ında ne görünsün">${KILO_GIZLILIK.map((g) => `<button type="button" class="cip" data-wg-gizlilik="${g.id}" aria-pressed="${g.id === gizlilik}">${g.ad}</button>`).join('')}</div>
      </div>`,
  });
  sayfa.addEventListener('click', async (e) => {
    const g = e.target.closest?.('[data-wg-gizlilik]');
    if (g) {
      const sec = g.dataset.wgGizlilik;
      store.guncelle((s) => { s.widget ??= {}; s.widget.kiloGoster = sec === 'acik'; s.widget.kiloSade = sec === 'sade'; });
      sayfa.querySelectorAll('[data-wg-gizlilik]').forEach((x) => x.setAttribute('aria-pressed', String(x === g)));
      return;
    }
    const b = e.target.closest?.('[data-wg-ekle]');
    if (!b || !P) return;
    try {
      const r = await P.sabitle({ tur: b.dataset.wgEkle });
      if (!r?.istendi) bildir('Ana ekranda boş bir yere uzun basıp Widget\'lar\'dan ekle');
    } catch { bildir('Ana ekranda boş bir yere uzun basıp Widget\'lar\'dan ekle'); }
  });
}
