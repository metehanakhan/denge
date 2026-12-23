// Sağlık değerleri (kullanıcı girer), form testi ve kas koruma göstergesi.
// Referanslar: ESC/ESH 2023 tansiyon sınıflaması; ADA 2024 (açlık şekeri, HbA1c); NCEP ATP III (lipidler);
// ALT için yaygın laboratuvar üst sınırı. Sonuçlar bilgi amaçlıdır; tanı koymaz.
import { store, anahtar, gunEkle, gunFarki } from './store.js';
import { vucutYagi, trend } from './calc.js';

export const veri = (s = store.get()) => s.saglikVeri || {};

// ---------- Tansiyon ----------
// kisa: rozete sığmayan uzun adın kısası (İnceleme 1, madde 2); tam ad satır metninde ve title'da kalır
export function tansiyonSinif(buyuk, kucuk) {
  if (buyuk >= 180 || kucuk >= 110) return { ad: 'Çok yüksek (3. evre)', kisa: '3. evre', renk: 'guvenlik', seviye: 5 };
  if (buyuk >= 160 || kucuk >= 100) return { ad: 'Yüksek (2. evre)', kisa: '2. evre', renk: 'guvenlik', seviye: 4 };
  if (buyuk >= 140 || kucuk >= 90) return { ad: 'Yüksek (1. evre)', kisa: '1. evre', renk: 'guvenlik', seviye: 3 };
  if (buyuk >= 130 || kucuk >= 85) return { ad: 'Yüksek normal', renk: 'uyari', seviye: 2 };
  if (buyuk >= 120 || kucuk >= 80) return { ad: 'Normal', renk: 'iyi', seviye: 1 };
  return { ad: 'Optimal', renk: 'iyi', seviye: 0 };
}

// Son iki ölçüm de ≥140/90 ise doktora görün; tek ölçüm ≥180/110 ise beklemeden.
export function tansiyonUyari(s = store.get()) {
  const l = veri(s).tansiyon || [];
  if (!l.length) return null;
  const son = l[l.length - 1];
  if (son.buyuk >= 180 || son.kucuk >= 110) return { acil: true, buyuk: son.buyuk, kucuk: son.kucuk, metin: `Son ölçümün ${son.buyuk}/${son.kucuk}. 5 dakika dinlenip tekrar ölç; yine bu düzeydeyse ya da baş ağrısı, göğüs ağrısı, görme bozukluğu varsa hemen bir sağlık kuruluşuna başvur.` };
  if (l.length >= 2) {
    const [a, b] = l.slice(-2);
    const yuksek = (x) => x.buyuk >= 140 || x.kucuk >= 90;
    if (yuksek(a) && yuksek(b)) return { acil: false, metin: `Son iki ölçümün ${a.buyuk}/${a.kucuk} ve ${b.buyuk}/${b.kucuk}. İki ölçümde de 140/90 ve üstü: doktoruna görün. Kilo vermek ve tuzu azaltmak tansiyonu belirgin düşürür; ilacın varsa dozunu doktorun ayarlar.` };
  }
  return null;
}

export const nabizSinif = (n) => (n > 100 ? { ad: 'Yüksek', renk: 'uyari' } : n < 50 ? { ad: 'Düşük', renk: 'uyari' } : { ad: 'Normal', renk: 'iyi' });

// Dinlenik nabız: kişinin son 30 kaydının 25.–75. yüzdelik aralığı. İnceleme 1, madde 5: en az 14 farklı gün veri
// (yoksa 60–80) ve bant en az ±3 atım/dk (genişlik ≥ 6; dar çıkarsa aralığın ortasından 6'ya açılır). "62–64" gibi dar
// bantta noktaların çoğu dışarıda kalıp renk sürekli değişiyordu.
export const NABIZ_BANT = { enAzGun: 14, enAzGenislik: 6 };
export function nabizBandi(l = veri().nabiz || []) {
  const kayit = l.slice(-30);
  if (new Set(kayit.map((x) => x.t)).size < NABIZ_BANT.enAzGun) return { alt: 60, ust: 80, kisisel: false };
  const son = kayit.map((x) => x.deger).sort((a, b) => a - b);
  const q = (o) => son[Math.min(son.length - 1, Math.max(0, Math.round(o * (son.length - 1))))];
  let alt = q(0.25), ust = q(0.75);
  if (ust - alt < NABIZ_BANT.enAzGenislik) {
    alt = Math.floor((alt + ust) / 2 - NABIZ_BANT.enAzGenislik / 2);
    ust = alt + NABIZ_BANT.enAzGenislik;
  }
  return { alt, ust, kisisel: true };
}

// ---------- Kan tahlili ----------
// siniflar: [üst sınır (hariç), ad, renk]; son eleman sınırsız.
export const TAHLIL = {
  aclikSeker: { ad: 'Açlık şekeri', birim: 'mg/dL', aralik: '70–99', siniflar: [[70, 'Düşük', 'uyari'], [100, 'Normal', 'iyi'], [126, 'Prediyabet', 'uyari'], [Infinity, 'Diyabet düzeyi', 'guvenlik']] },
  hba1c: { ad: 'HbA1c', birim: '%', aralik: '< 5,7', ondalik: true, siniflar: [[5.7, 'Normal', 'iyi'], [6.5, 'Prediyabet', 'uyari'], [Infinity, 'Diyabet düzeyi', 'guvenlik']] },
  ldl: { ad: 'LDL kolesterol', birim: 'mg/dL', aralik: '< 100', siniflar: [[100, 'Optimal', 'iyi'], [130, 'Optimale yakın', 'iyi'], [160, 'Sınırda yüksek', 'uyari'], [190, 'Yüksek', 'guvenlik'], [Infinity, 'Çok yüksek', 'guvenlik']] },
  hdl: { ad: 'HDL kolesterol', birim: 'mg/dL', aralik: 'E ≥ 40, K ≥ 50', cinsiyetli: true },
  trigliserit: { ad: 'Trigliserit', birim: 'mg/dL', aralik: '< 150', siniflar: [[150, 'Normal', 'iyi'], [200, 'Sınırda yüksek', 'uyari'], [500, 'Yüksek', 'guvenlik'], [Infinity, 'Çok yüksek', 'guvenlik']] },
  alt: { ad: 'ALT (karaciğer)', birim: 'U/L', aralik: 'E ≤ 40, K ≤ 32', cinsiyetli: true },
};

export function tahlilDegerlendir(anahtarAd, deger, cinsiyet = 'e') {
  if (deger == null || deger === '' || Number.isNaN(+deger)) return null;
  const v = +deger;
  if (anahtarAd === 'hdl') {
    const alt = cinsiyet === 'k' ? 50 : 40;
    return v < alt ? { ad: 'Düşük', renk: 'guvenlik' } : v >= 60 ? { ad: 'Koruyucu', renk: 'iyi' } : { ad: 'Normal', renk: 'iyi' };
  }
  if (anahtarAd === 'alt') {
    const ust = cinsiyet === 'k' ? 32 : 40;
    return v > ust * 2 ? { ad: 'Yüksek', renk: 'guvenlik' } : v > ust ? { ad: 'Hafif yüksek', renk: 'uyari' } : { ad: 'Normal', renk: 'iyi' };
  }
  const t = TAHLIL[anahtarAd];
  const s = t.siniflar.find(([ust]) => v < ust);
  return { ad: s[1], renk: s[2] };
}

// ---------- Uyku ----------
// Yeterli uyku bandı (yetişkin 7–9 saat; Sağlık ekranının grafik bandı) ve kısa gece sınırı. Mutfak dersi 13 buradan okur.
export const UYKU_BANDI = { alt: 7, ust: 9 };
export const UYKU_KISA = { saat: 6, gece: 3 };
export function uykuSaati(yatis, kalkis) {
  const [yh, ym] = yatis.split(':').map(Number);
  const [kh, km] = kalkis.split(':').map(Number);
  let dk = kh * 60 + km - (yh * 60 + ym);
  if (dk <= 0) dk += 24 * 60;
  return Math.round((dk / 60) * 10) / 10;
}
// Son üç gecenin hepsi 6 saatin altında mı?
export function kisaUyku(s = store.get()) {
  const l = (veri(s).uyku || []).slice(-UYKU_KISA.gece);
  return l.length === UYKU_KISA.gece && l.every((x) => x.saat < UYKU_KISA.saat) ? l : null;
}

// ---------- Form testi (aylık) ----------
export const FORM = [
  { id: 'oturKalk', ad: '30 sn otur ve kalk', birim: 'kez', iyi: 'artis', nasil: 'Kolları göğsünde çaprazla, sandalyeden 30 saniyede kaç kez tam kalkıp oturabildiğini say.' },
  { id: 'yuruyusDk', ad: '1 km yürüyüş', birim: 'dk', iyi: 'azalis', ondalik: true, nasil: 'Bildiğin 1 km\'lik yolu (ya da telefonun ölçtüğü 1 km\'yi) tempolu yürü, süreyi yaz.' },
  { id: 'kat', ad: 'Nefes nefese kalmadan kat', birim: 'kat', iyi: 'artis', nasil: 'Durmadan ve nefesin konuşamayacak kadar kesilmeden kaç kat çıkabildiğin.' },
  { id: 'beden', ad: 'Pantolon bedeni', birim: 'beden', iyi: 'azalis', nasil: 'Rahat giydiğin pantolonun bedeni (ör. 46).' },
  { id: 'kemer', ad: 'Kemer deliği', birim: 'delik', iyi: 'artis', nasil: 'Kemeri kaçıncı delikten takabiliyorsun (içe doğru arttıkça incelirsin).' },
];
export function formFarki(s = store.get()) {
  const l = veri(s).form || [];
  if (l.length < 2) return null;
  const ilk = l[0], son = l[l.length - 1];
  return FORM.map((f) => {
    if (ilk[f.id] == null || son[f.id] == null) return null;
    const fark = son[f.id] - ilk[f.id];
    const iyi = f.iyi === 'artis' ? fark > 0 : fark < 0;
    return { ...f, ilk: ilk[f.id], son: son[f.id], fark, iyi: fark === 0 ? null : iyi };
  }).filter(Boolean);
}
export function formZamani(s = store.get()) {
  const l = veri(s).form || [];
  if (!l.length) return { gun: 0, ilk: true };
  return { gun: Math.max(0, 30 - gunFarki(l[l.length - 1].t, anahtar())), ilk: false };
}

// ---------- Kas koruma: Navy yüzdesinden yağ ve yağsız kütle ----------
export function kompozisyonSerisi(s = store.get()) {
  const p = s.profil;
  const tr = trend(s.tarti);
  if (!tr.length) return [];
  const kiloAt = (a) => { let v = null; for (const x of tr) { if (x.t <= a) v = x.trend; else break; } return v ?? tr[0].trend; };
  const seri = [];
  const birikmis = {};
  for (const o of s.olcum) {
    Object.assign(birikmis, Object.fromEntries(Object.entries(o).filter(([k]) => k !== 't')));
    const yuzde = vucutYagi(p, birikmis);
    if (yuzde == null) continue;
    const kg = kiloAt(o.t);
    seri.push({ t: o.t, kg, yuzde, yag: (kg * yuzde) / 100, yagsiz: kg * (1 - yuzde / 100) });
  }
  return seri;
}
// Son ~4 haftada verilen kilonun %35'inden fazlası yağsız kütleden geldiyse uyar.
export function kasKoruma(s = store.get()) {
  const seri = kompozisyonSerisi(s);
  if (seri.length < 2) return null;
  const son = seri[seri.length - 1];
  const sinir = gunEkle(son.t, -28);
  const bas = [...seri].reverse().find((x) => x.t <= sinir) || (gunFarki(seri[0].t, son.t) >= 21 ? seri[0] : null);
  if (!bas || bas === son) return { seri, yeterli: false };
  const kayip = bas.kg - son.kg;
  const yagsizKayip = bas.yagsiz - son.yagsiz;
  const oran = kayip > 0 ? yagsizKayip / kayip : 0;
  return { seri, yeterli: true, bas, son, kayip, yagsizKayip, oran, uyari: kayip > 0.5 && oran > 0.35 };
}

export function kaydet(tur, kayit) {
  store.guncelle((s) => {
    s.saglikVeri ??= {};
    const l = (s.saglikVeri[tur] ??= []);
    l.push(kayit);
    l.sort((a, b) => (a.t + (a.zaman || '')).localeCompare(b.t + (b.zaman || '')));
  });
}
const silNo = (tur, x) => `${tur}-${x.t}${tur === 'tansiyon' ? `-${x.zaman || ''}` : ''}`;
/** Silinen kaydı döndürür; geriKoy(tur, kayit) aynen yerine koyar */
export function sil(tur, i) {
  let x = null;
  store.guncelle((s) => {
    x = s.saglikVeri?.[tur]?.splice(i, 1)[0] || null;
    // Saatten gelen kayıt: silindiği tutulur, yoksa sonraki eşitleme geri getirir
    if (x?.kaynak === 'hc') { s.hc ??= {}; (s.hc.silinen ??= {})[silNo(tur, x)] = true; }
  });
  return x;
}
export function geriKoy(tur, x) {
  if (!x) return;
  store.guncelle((s) => { if (s.hc?.silinen) delete s.hc.silinen[silNo(tur, x)]; });
  kaydet(tur, x);
}

// Uyku apnesi (SIRADA 2; STOP-Bang mantığı, tanı değil): boyun ≥ 43 cm (erkek) / ≥ 41 cm (kadın) ve BKİ ≥ 30 ise
// Sağlık'ta tek seferlik soru. profil.apne: 'evet' | 'hayir'; evetse "doktoruna danış" kartı (kapatılabilir).
export function apneRiski(s = store.get()) {
  const p = s.profil;
  const boyun = [...(s.olcum || [])].reverse().find((o) => o.boyun)?.boyun;
  if (!boyun || !p.boy || !p.kilo) return false;
  const bki = p.kilo / (p.boy / 100) ** 2;
  return bki >= 30 && boyun >= (p.cinsiyet === 'k' ? 41 : 43);
}
export function apneDurumu(s = store.get()) {
  if (!apneRiski(s)) return null;
  const a = s.profil.apne;
  if (!a) return 'soru';
  if (a === 'evet' && !s.profil.apneKapandi) return 'doktor';
  return null;
}
