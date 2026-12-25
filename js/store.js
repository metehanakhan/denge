// Denge — veri katmanı. Her şey cihazda, localStorage içinde tek bir JSON olarak durur.
import { SURUM, surumKarsilastir, HATA_ANAHTAR } from './surum.js';
import { bolmeli } from './bolme.js';

const KEY = bolmeli('denge.v1'); // üyelikte her hesabın kaydı ayrı durur (js/bolme.js)
export const SURUM_VERI = 3;

// ---------- Z6-F1 Giysi ölçülerim: alanlar ve normalize (js/giysiOlcu.js yeniden dışa aktarır) ----------
export const GIYSI_ALANLARI = [
  { id: 'omuzGenisligi', ad: 'Omuz genişliği', not: 'Uçtan uca, sırttan', aralik: [30, 75] },
  { id: 'kolBoyu', ad: 'Kol boyu', not: 'Omuz ucundan bileğe', aralik: [40, 95] },
  { id: 'disBacak', ad: 'Dış bacak', not: 'Pantolon belinden yere', aralik: [70, 135] },
];
export const GIYSI_ID = GIYSI_ALANLARI.map((a) => a.id);

// Göç ve içe aktarma: bilinmeyen alan, geçersiz tarih ya da aralık dışı değer atılır; aynı günün son kaydı kalır.
export function giysiNormalize(g) {
  const sonuc = {};
  if (!g || typeof g !== 'object' || Array.isArray(g)) return sonuc;
  for (const id of GIYSI_ID) {
    if (!Array.isArray(g[id])) continue;
    const [lo, hi] = GIYSI_ALANLARI.find((a) => a.id === id).aralik;
    const gun = new Map();
    for (const x of g[id]) {
      const d = typeof x?.deger === 'string' ? +x.deger.replace(',', '.') : x?.deger;
      if (typeof x?.t === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.t) && Number.isFinite(d) && d >= lo && d <= hi) gun.set(x.t, { t: x.t, deger: Math.round(d * 10) / 10 });
    }
    if (gun.size) sonuc[id] = [...gun.values()].sort((a, b) => (a.t < b.t ? -1 : 1));
  }
  return sonuc;
}

// Ramazan modunda öğün adları değişir (Sahur / İftar); veri anahtarları aynı kalır, geçmiş kayıtlar etkilenmez.
// Sıra 0b (H1): hamilelikte ve emzirmede (kayıt modu) oruç önerilmez; Ramazan modu hiçbir tarihte etkin olmaz.
export function ramazanMi(a = anahtar()) {
  if (durum?.profil?.saglik?.hamile) return false;
  const r = durum?.profil?.ramazan;
  return !!(r?.acik && r.bas && r.bit && a >= r.bas && a <= r.bit);
}
export const OGUNLER = [
  { id: 'kahvalti', get ad() { return ramazanMi() ? 'Sahur' : 'Kahvaltı'; }, saat: [5, 11] },
  { id: 'ogle', ad: 'Öğle', saat: [11, 16] },
  { id: 'aksam', get ad() { return ramazanMi() ? 'İftar' : 'Akşam'; }, saat: [17, 23] },
  { id: 'ara', ad: 'Ara öğün', saat: [0, 24] },
];
// Düğme ve bildirimlerde öğünün yönelme hâli: "Akşam yemeğine ekle", "Kahvaltıya eklendi" (Ramazan'da Sahur / İftar).
// Kolaylık turu: "Öğle'ye ekle", "3 kalemi akşam'a ekle" gibi kesmeli biçimler kalktı; Öğünler ekranıyla aynı söz.
const YONELME = { kahvalti: () => (ramazanMi() ? 'Sahura' : 'Kahvaltıya'), ogle: () => 'Öğle yemeğine', aksam: () => (ramazanMi() ? 'İftara' : 'Akşam yemeğine'), ara: () => 'Ara öğüne' };
export const ogunYonelme = (ogun) => YONELME[ogun]?.() || 'Öğüne';
// Belirtme hâli: "Dünkü öğle yemeğini kopyala"
const BELIRTME = { kahvalti: () => (ramazanMi() ? 'sahuru' : 'kahvaltıyı'), ogle: () => 'öğle yemeğini', aksam: () => (ramazanMi() ? 'iftarı' : 'akşam yemeğini'), ara: () => 'ara öğünü' };
export const ogunBelirtme = (ogun) => BELIRTME[ogun]?.() || 'öğünü';

function varsayilan() {
  return {
    v: SURUM_VERI,
    profil: {
      kurulum: false,
      ad: '',
      cinsiyet: 'e',
      yas: 35,
      boy: 181,
      kilo: 114,
      hedefKilo: 88,
      aktivite: 1.375,
      hiz: 0.75, // haftada kilonun yüzdesi
      suHedef: null, // null = otomatik
      uyarlanabilir: true,
      bardak: 250,
    },
    gunler: {}, // 'YYYY-MM-DD' -> { ogun: {kahvalti:[],...}, su: ml, hareket: [], adim: 0 }
    tarti: [], // {t, kg} tarihe göre sıralı
    olcum: [], // {t, ...bolge:cm}
    giysiOlcu: {}, // Z6-F1 Giysi ölçülerim: { omuzGenisligi|kolBoyu|disBacak: [{ t, deger }] } (js/giysiOlcu.js)
    ozel: [], // kullanıcının eklediği yemekler (FOODS ile aynı biçim)
    favori: [],
    son: [],
    sonYedek: null, // 'YYYY-MM-DD'
    sonOtoYedek: null, // 'YYYY-MM-DD' (APK: Belgeler/Kiloa'ya otomatik dosya yedeği, Y1)
    otoYedekHata: null,
    program: { aktif: true, baslangic: null, isaret: {}, kutlanan: {} },
    oruc: { plan: 16, baslangic: null, gecmis: [] },
    gorulenKart: [],
    gorulenKartTarih: {},
    gorulenSurum: null, // 1.15.0 §2.8 "Neler yeni": kartları gösterilen ya da kurulumla tanışılan son sürüm (js/surumNotlari.js)
    ipucu: {}, // K8 tek seferlik ipuçları: { id: { ilk: 'YYYY-MM-DD', kapandi: true } } (js/tur.js ipucuSec)
  };
}

// Y1: açılıştaki hâl. 'bos' ya da 'bozuk' ise app.js IndexedDB aynasından kurtarmayı dener (aynadanKurtar).
let yuklemeHali = 'tamam';
let durum = kayitDuzelt(yukle());
const dinleyiciler = new Set();

function yukle() {
  try {
    const ham = localStorage.getItem(KEY);
    if (!ham) { yuklemeHali = 'bos'; return varsayilan(); }
    const v = JSON.parse(ham);
    if (!v || typeof v !== 'object' || !v.profil) throw new Error('profil yok');
    return birlestir(varsayilan(), goc(v));
  } catch (e) {
    console.warn('Veri okunamadı, varsayılan kullanılıyor', e);
    yuklemeHali = 'bozuk';
    try { localStorage.setItem(KEY + '.bozuk', localStorage.getItem(KEY) || ''); } catch { /* yer yok */ }
    return varsayilan();
  }
}

// Veri göçü: eski sürümün verisi yeni şemaya getirilir. Öğün, tartı ve ölçü kayıtları olduğu gibi kalır.
//  v1 (1.0.x) → v2 (1.1.0): rehberli program alanı yoktu; eski kullanıcı rutin görevlerle devam eder
//  (başlangıç = ilk kurulum günü, 28 gün geçtiyse doğrudan rutin). Mod alanı "kilo verme" olarak eklenir.
//  v2 (1.14) → v3 (1.15, Z6-F1): "Giysi ölçülerim" (s.giysiOlcu) eklenir; Ölçüm kayıtlarında bu alanlar elle
//  yazılmışsa (CSV'den içe aktarılmış ya da düzenlenmiş yedek) giysiOlcu'ya taşınır. Her içe aktarmada normalize edilir.
export function goc(veri) {
  if (!veri || typeof veri !== 'object') return veri;
  const v = veri.v || 1;
  if (v < 2) {
    if (!veri.program) veri.program = { aktif: true, baslangic: veri.profil?.baslangicTarih || null, isaret: {}, kutlanan: {} };
    if (veri.profil && !veri.profil.mod) veri.profil.mod = 'kayip';
    if (veri.oruc && !Array.isArray(veri.oruc.gecmis)) veri.oruc.gecmis = [];
  }
  if (v < 3) {
    const g = veri.giysiOlcu && typeof veri.giysiOlcu === 'object' ? veri.giysiOlcu : {};
    for (const o of Array.isArray(veri.olcum) ? veri.olcum : []) {
      for (const id of GIYSI_ID) {
        if (o[id] == null) continue;
        (g[id] ??= []).push({ t: o.t, deger: o[id] });
        delete o[id];
      }
    }
    veri.giysiOlcu = g;
  }
  veri.giysiOlcu = giysiNormalize(veri.giysiOlcu);
  veri.v = SURUM_VERI;
  return veri;
}

// Sıra 0b (H1, güvenlik): hamilelik ya da emzirme (saglik.hamile, calc.js kayitModu) seçiliyse aralıklı oruç ve
// Ramazan modu kapalıdır. Kayıt moduna geçişte (profil formu, kurulum, yedekten dönüş, açılış) süren oruç durdurulur
// (geçmişe yazılmaz) ve Ramazan modu kapanır; tarihleri ve saatleri saklı kalır.
export function kayitDuzelt(v) {
  if (!v?.profil?.saglik?.hamile) return v;
  if (v.oruc?.baslangic) v.oruc.baslangic = null;
  if (v.profil.ramazan?.acik) v.profil.ramazan = { ...v.profil.ramazan, acik: false };
  return v;
}

// Yeni sürümde eklenen alanlar eski yedeklerde eksik kalmasın.
function birlestir(taban, gelen) {
  if (Array.isArray(taban) || typeof taban !== 'object' || taban === null) return gelen ?? taban;
  const sonuc = { ...taban };
  for (const k of Object.keys(gelen || {})) {
    const t = taban[k];
    sonuc[k] = t && typeof t === 'object' && !Array.isArray(t) && k !== 'gunler' ? birlestir(t, gelen[k]) : gelen[k];
  }
  return sonuc;
}

let zamanlayici = null;
function kaydet() {
  clearTimeout(zamanlayici);
  zamanlayici = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(durum));
    } catch (e) {
      console.error('Kaydedilemedi', e);
      window.dispatchEvent(new CustomEvent('denge:hata', { detail: 'Veri kaydedilemedi. Depolama dolu olabilir.' }));
    }
    aynaYaz();
  }, 150);
}
window.addEventListener('pagehide', () => {
  clearTimeout(zamanlayici);
  try { localStorage.setItem(KEY, JSON.stringify(durum)); } catch {}
  aynaYaz(true);
});

// ---------- Y1: IndexedDB aynası ----------
// Her kayıttan sonra bütün durum IndexedDB'ye de yazılır (birleştirilmiş, en fazla 2 sn'de bir). localStorage silinir
// ya da bozulursa açılışta buradan geri getirilir. Açılışta boş/bozuk hâlde, kurtarma denenene dek ayna KİLİTLİ:
// varsayılan (boş) durum iyi kopyanın üstüne yazılmasın. Testler aynaAyarla ile bellek içi ayna verir.
export const AYNA_ARALIK = 2000;
function idbAyna() {
  if (typeof indexedDB === 'undefined') return null;
  let soz = null;
  const ac = () => new Promise((coz, red) => {
    const r = indexedDB.open(bolmeli('denge-ayna'), 1);
    r.onupgradeneeded = () => r.result.createObjectStore('durum');
    r.onsuccess = () => coz(r.result);
    r.onerror = () => red(r.error);
  });
  const islem = async (mod, fn) => {
    const d = await (soz ??= ac());
    return new Promise((coz, red) => {
      const t = d.transaction('durum', mod);
      const r = fn(t.objectStore('durum'));
      t.oncomplete = () => coz(r?.result);
      t.onerror = () => red(t.error);
      t.onabort = () => red(t.error);
    });
  };
  return { oku: () => islem('readonly', (d) => d.get('son')), yaz: (k) => islem('readwrite', (d) => d.put(k, 'son')), sil: () => islem('readwrite', (d) => d.delete('son')) };
}
let aynaBag;
let aynaKilit = yuklemeHali !== 'tamam';
let aynaZaman = null;
let aynaSon = 0;
const ayna = () => (aynaBag === undefined ? (aynaBag = idbAyna()) : aynaBag);
export function aynaAyarla(a) { aynaBag = a; }
export const yuklemeDurumu = () => yuklemeHali;
function aynaYaz(hemen = false) {
  const a = ayna();
  if (!a || aynaKilit) return Promise.resolve(false);
  clearTimeout(aynaZaman);
  const yaz = () => { aynaSon = Date.now(); return a.yaz({ json: JSON.stringify(durum), zaman: aynaSon, v: SURUM_VERI }).then(() => true, () => false); };
  if (hemen) return yaz();
  aynaZaman = setTimeout(yaz, Math.max(200, AYNA_ARALIK - (Date.now() - aynaSon)));
  return Promise.resolve(true);
}
export const aynayaYaz = () => aynaYaz(true);
export async function aynaOku() {
  const a = ayna();
  if (!a) return null;
  try { return (await a.oku()) || null; } catch { return null; }
}
// Açılışta bir kez: localStorage boş ya da bozuksa aynadan geri getir. Geri getirdiyse true (app.js bildirim gösterir).
export async function aynadanKurtar() {
  try {
    if (yuklemeHali === 'tamam') return false;
    const k = await aynaOku();
    if (!k?.json) return false;
    let veri;
    try { veri = JSON.parse(k.json); } catch { return false; }
    if (!veri?.profil) return false;
    durum = kayitDuzelt(birlestir(varsayilan(), goc(veri)));
    yuklemeHali = 'tamam';
    try { localStorage.setItem(KEY, JSON.stringify(durum)); } catch { /* aşağıda yeniden denenir */ }
    dinleyiciler.forEach((d) => d(durum));
    return true;
  } finally {
    aynaKilit = false;
  }
}

export const store = {
  get: () => durum,
  // Durumu değiştir, kaydet ve ekranı yenile.
  guncelle(fn) {
    fn(durum);
    kayitDuzelt(durum);
    kaydet();
    dinleyiciler.forEach((d) => d(durum));
  },
  // Ekranı yeniden çizmeden kaydet (hesaplama önbellekleri için).
  sessiz(fn) {
    fn(durum);
    kaydet();
  },
  dinle(fn) {
    dinleyiciler.add(fn);
    return () => dinleyiciler.delete(fn);
  },
  disaAktar() {
    return JSON.stringify({ uygulama: 'denge', tarih: new Date().toISOString(), veri: durum }, null, 1);
  },
  iceAktar(metin) {
    const obj = JSON.parse(metin);
    const veri = obj && obj.uygulama === 'denge' ? obj.veri : obj;
    if (!veri || typeof veri !== 'object' || !veri.profil) throw new Error('Bu dosya bir Kiloa yedeği değil.');
    durum = kayitDuzelt(birlestir(varsayilan(), goc(veri)));
    durum.esit = { tercih: 'yerel' }; // üyelik: yedekten dönen kayıt hesaptakiyle birleşirken yedekteki geçerli (js/esitle.js)
    // 1.15.0 §2.8: yedekten geri yüklemek kurulum gibi sayılır; bu sürümün "Neler yeni" kartları gösterilmez
    if (!durum.gorulenSurum || surumKarsilastir(durum.gorulenSurum, SURUM) < 0) durum.gorulenSurum = SURUM;
    kaydet();
    dinleyiciler.forEach((d) => d(durum));
  },
  sifirla() {
    durum = varsayilan();
    localStorage.removeItem(KEY);
    try { localStorage.removeItem(HATA_ANAHTAR); } catch { /* erişilemiyor */ } // yerel hata günlüğü de silinir
    try { localStorage.removeItem('kiloa-mebra-tercih'); } catch { /* erişilemiyor */ } // 1.16.2'den kalmış Mebra tercihi (taşınmadıysa)
    ayna()?.sil?.().catch(() => {}); // "Tüm verileri sil": ayna da silinir, açılışta geri gelmesin
    dinleyiciler.forEach((d) => d(durum));
  },
};

// ---- Tarih yardımcıları (yerel saat) ----
export function anahtar(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const g = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${g}`;
}
export function tarihten(a) {
  const [y, m, g] = a.split('-').map(Number);
  return new Date(y, m - 1, g);
}
export function gunEkle(a, n) {
  const d = tarihten(a);
  d.setDate(d.getDate() + n);
  return anahtar(d);
}
export function gunFarki(a, b) {
  return Math.round((tarihten(b) - tarihten(a)) / 86400000);
}

export function gun(a) {
  const s = store.get();
  if (!s.gunler[a]) s.gunler[a] = { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 };
  const g = s.gunler[a];
  g.ogun ??= { kahvalti: [], ogle: [], aksam: [], ara: [] };
  g.hareket ??= [];
  g.su ??= 0;
  g.adim ??= 0;
  return g;
}
export function gunOku(a) {
  return store.get().gunler[a] || null;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// Tartıyı tarihe göre ekle/güncelle; profil kilosunu en son tartıyla eşitle.
export function tartiKaydet(t, kg) {
  store.guncelle((s) => {
    const i = s.tarti.findIndex((x) => x.t === t);
    if (i >= 0) { s.tarti[i].kg = kg; delete s.tarti[i].kaynak; }
    else s.tarti.push({ t, kg });
    s.tarti.sort((a, b) => a.t.localeCompare(b.t));
    s.profil.kilo = s.tarti[s.tarti.length - 1].kg;
  });
}
export function tartiSil(t) {
  store.guncelle((s) => {
    s.tarti = s.tarti.filter((x) => x.t !== t);
    if (s.tarti.length) s.profil.kilo = s.tarti[s.tarti.length - 1].kg;
  });
}

// ---------- Öğün şablonları (eski js/sablon.js; R9b: ilk yükleme 30 modülde kalsın diye buraya taşındı) ----------
// "Her zamanki kahvaltım" ve son günlerde aynı öğünde yenenleri tek dokunuşla tekrar ekleme.

// Bugüne eklenen kaleme eklenme saati (koçluk içgörüleri için: "çoğu 21:00 sonrası")
export const saatEk = (tarih) => (tarih === anahtar() ? { saat: new Date().getHours() } : {});
// Kopyalanan kalem (şablon, "Dünkü gibi", başka günden): yeni kimlik, ekleme anının saati; eski koç notları
// (neden, açlık, takas) taşınmaz (çapraz inceleme madde 8)
const KOC_ALANI = ['saat', 'neden', 'aclik', 'nedenGec', 'takasYok'];
export function kalemKopya(x, tarih) {
  const y = { ...x, id: uid() };
  for (const a of KOC_ALANI) delete y[a];
  return { ...y, ...saatEk(tarih) };
}
// Kısa özet: ilk yemeğin adı (parantezsiz) ve "+N"; kalem: true ise "+N kalem"
export function kisaOzet(l, { kalem = false } = {}) {
  const a = l.map((x) => x.ad.replace(/\s*\(.*?\)/g, ''));
  return a.length ? a[0] + (a.length > 1 ? ` +${a.length - 1}${kalem ? ' kalem' : ''}` : '') : '';
}
const imzala = (l) => l.map((x) => x.fid || x.ad).sort().join('|');
const ozetle = (kalemler) => kalemler.map((x) => x.ad.replace(/\s*\(.*?\)/g, '')).join(', ');
const toplam = (kalemler) => kalemler.reduce((a, x) => a + (x.k || 0), 0);

export const VARSAYILAN_AD = { kahvalti: 'Her zamanki kahvaltım', ogle: 'Her zamanki öğle yemeğim', aksam: 'Her zamanki akşam yemeğim', ara: 'Her zamanki ara öğünüm' };

export function sablonlar(ogun = null) {
  const l = store.get().sablonlar || [];
  return ogun ? l.filter((x) => x.ogun === ogun) : l;
}

export function sablonKaydet(tarih, ogun, ad) {
  const kalemler = (gunOku(tarih)?.ogun?.[ogun] || []).map(({ id, ...x }) => x);
  if (!kalemler.length) return null;
  const s = { id: uid(), ad: (ad || '').trim() || VARSAYILAN_AD[ogun], ogun, kalemler };
  store.guncelle((d) => { d.sablonlar = [...(d.sablonlar || []), s]; });
  return s;
}

export function sablonSil(id) {
  store.guncelle((d) => { d.sablonlar = (d.sablonlar || []).filter((x) => x.id !== id); });
}

// Kalemleri bir öğüne ekler (şablon ya da geçmiş gün). Hedef öğün verilmezse kendi öğününe.
// Dönen: eklenen kalemlerin kimlikleri (Geri al için)
export function kalemleriEkle(kalemler, tarih, ogun) {
  const yeni = kalemler.map((x) => kalemKopya(x, tarih));
  store.guncelle((d) => {
    const g = gun(tarih);
    g.ogun[ogun].push(...yeni);
    for (const x of kalemler) if (x.fid) d.son = [x.fid, ...d.son.filter((y) => y !== x.fid)].slice(0, 40);
  });
  return yeni.map((x) => x.id);
}
// Kolaylık turu: yemek ekleyen her yolun ortak "Geri al"ı; kalem o sırada başka öğüne taşınmış olsa da çıkarılır
export function kalemleriCikar(idler, tarih) {
  const k = new Set(idler);
  store.guncelle(() => { const g = gun(tarih); for (const o of OGUNLER) g.ogun[o.id] = (g.ogun[o.id] || []).filter((x) => !k.has(x.id)); });
}

// Son n günde aynı öğünde yenen farklı kombinasyonlar (en yeni önce). Şablonla aynı olanlar atlanır.
export function sonOgunler(tarih, ogun, n = 3) {
  const goruldu = new Set(sablonlar(ogun).map((s) => imzala(s.kalemler)));
  const sonuc = [];
  for (let i = 1; i <= n; i++) {
    const a = gunEkle(tarih, -i);
    const kalemler = gunOku(a)?.ogun?.[ogun] || [];
    if (!kalemler.length) continue;
    const imza = imzala(kalemler);
    if (goruldu.has(imza)) continue;
    goruldu.add(imza);
    sonuc.push({ tarih: a, gunOnce: i, kalemler, ozet: ozetle(kalemler), k: toplam(kalemler) });
  }
  return sonuc;
}

// Y5: aynı öğün (aynı yemekler, en az 2 kalem) son 14 günde 3. kez yazıldıysa ve şablonu yoksa öneri adayı.
// Dönen: { ogun, kalemler } ya da null. Kart bir kez gösterilir (tur.js ipucuSec 'sablonOner').
export function sablonAdayi(tarih, gunSay = 14) {
  const g = gunOku(tarih);
  if (!g) return null;
  const sablonImza = new Set(sablonlar().map((s) => imzala(s.kalemler)));
  for (const { id } of OGUNLER) {
    const l = g.ogun?.[id] || [];
    if (l.length < 2) continue;
    const im = imzala(l);
    if (sablonImza.has(im)) continue;
    let n = 1;
    for (let i = 1; i <= gunSay && n < 3; i++) if (imzala(gunOku(gunEkle(tarih, -i))?.ogun?.[id] || []) === im) n++;
    if (n >= 3) return { ogun: id, kalemler: l };
  }
  return null;
}

export { ozetle, toplam };
