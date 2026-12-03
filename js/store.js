// Denge — veri katmanı. Her şey cihazda, localStorage içinde tek bir JSON olarak durur.
const KEY = 'denge.v1';
export const SURUM_VERI = 2;

// Ramazan modunda öğün adları değişir (Sahur / İftar); veri anahtarları aynı kalır, geçmiş kayıtlar etkilenmez.
export function ramazanMi(a = anahtar()) {
  const r = durum?.profil?.ramazan;
  return !!(r?.acik && r.bas && r.bit && a >= r.bas && a <= r.bit);
}
export const OGUNLER = [
  { id: 'kahvalti', get ad() { return ramazanMi() ? 'Sahur' : 'Kahvaltı'; }, saat: [5, 11] },
  { id: 'ogle', ad: 'Öğle', saat: [11, 16] },
  { id: 'aksam', get ad() { return ramazanMi() ? 'İftar' : 'Akşam'; }, saat: [16, 22] },
  { id: 'ara', ad: 'Ara öğün', saat: [0, 24] },
];

function varsayilan() {
  return {
    v: SURUM_VERI,
    profil: {
      kurulum: false,
      ad: '',
      cinsiyet: 'e',
      yas: 35,
      boy: 188,
      kilo: 120,
      hedefKilo: 95,
      aktivite: 1.375,
      hiz: 0.75, // haftada kilonun yüzdesi
      suHedef: null, // null = otomatik
      uyarlanabilir: true,
      bardak: 250,
    },
    gunler: {}, // 'YYYY-MM-DD' -> { ogun: {kahvalti:[],...}, su: ml, hareket: [], adim: 0 }
    tarti: [], // {t, kg} tarihe göre sıralı
    olcum: [], // {t, ...bolge:cm}
    ozel: [], // kullanıcının eklediği yemekler (FOODS ile aynı biçim)
    favori: [],
    son: [],
    sonYedek: null, // 'YYYY-MM-DD'
    program: { aktif: true, baslangic: null, isaret: {}, kutlanan: {} },
    oruc: { plan: 16, baslangic: null, gecmis: [] },
    gorulenKart: [],
    gorulenKartTarih: {},
  };
}

let durum = yukle();
const dinleyiciler = new Set();

function yukle() {
  try {
    const ham = localStorage.getItem(KEY);
    if (!ham) return varsayilan();
    return birlestir(varsayilan(), goc(JSON.parse(ham)));
  } catch (e) {
    console.warn('Veri okunamadı, varsayılan kullanılıyor', e);
    return varsayilan();
  }
}

// Veri göçü: eski sürümün verisi yeni şemaya getirilir. Öğün, tartı ve ölçü kayıtları olduğu gibi kalır.
//  v1 (1.0.x) → v2 (1.1.0): rehberli program alanı yoktu; eski kullanıcı rutin görevlerle devam eder
//  (başlangıç = ilk kurulum günü, 28 gün geçtiyse doğrudan rutin). Mod alanı "kilo verme" olarak eklenir.
export function goc(veri) {
  if (!veri || typeof veri !== 'object') return veri;
  const v = veri.v || 1;
  if (v < 2) {
    if (!veri.program) veri.program = { aktif: true, baslangic: veri.profil?.baslangicTarih || null, isaret: {}, kutlanan: {} };
    if (veri.profil && !veri.profil.mod) veri.profil.mod = 'kayip';
    if (veri.oruc && !Array.isArray(veri.oruc.gecmis)) veri.oruc.gecmis = [];
  }
  veri.v = SURUM_VERI;
  return veri;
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
  }, 150);
}
window.addEventListener('pagehide', () => {
  clearTimeout(zamanlayici);
  try { localStorage.setItem(KEY, JSON.stringify(durum)); } catch {}
});

export const store = {
  get: () => durum,
  // Durumu değiştir, kaydet ve ekranı yenile.
  guncelle(fn) {
    fn(durum);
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
    if (!veri || typeof veri !== 'object' || !veri.profil) throw new Error('Bu dosya bir Denge yedeği değil.');
    durum = birlestir(varsayilan(), goc(veri));
    kaydet();
    dinleyiciler.forEach((d) => d(durum));
  },
  sifirla() {
    durum = varsayilan();
    localStorage.removeItem(KEY);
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

const sablonKopya = (x) => ({ ...x, id: uid() });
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
export function kalemleriEkle(kalemler, tarih, ogun) {
  store.guncelle((d) => {
    const g = gun(tarih);
    g.ogun[ogun].push(...kalemler.map(sablonKopya));
    for (const x of kalemler) if (x.fid) d.son = [x.fid, ...d.son.filter((y) => y !== x.fid)].slice(0, 40);
  });
}

// Son n günde aynı öğünde yenen farklı kombinasyonlar (en yeni önce). Şablonla aynı olanlar atlanır.
export function sonOgunler(tarih, ogun, n = 3) {
  const goruldu = new Set(sablonlar(ogun).map((s) => s.kalemler.map((x) => x.fid || x.ad).sort().join('|')));
  const sonuc = [];
  for (let i = 1; i <= n; i++) {
    const a = gunEkle(tarih, -i);
    const kalemler = gunOku(a)?.ogun?.[ogun] || [];
    if (!kalemler.length) continue;
    const imza = kalemler.map((x) => x.fid || x.ad).sort().join('|');
    if (goruldu.has(imza)) continue;
    goruldu.add(imza);
    sonuc.push({ tarih: a, gunOnce: i, kalemler, ozet: ozetle(kalemler), k: toplam(kalemler) });
  }
  return sonuc;
}

export { ozetle, toplam };
