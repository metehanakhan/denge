// Z6-F5 Beden takvimi ekranı (ANA_PLAN §2.5, PLAN_BEDEN2 §4 F5, BEDEN2 §6): tür kartındaki tek satır, "Beden takvimi"
// alt sayfası (tür başına zaman şeridi + oran kaynağı), alışveriş tavsiyesi (kocKarti bilgi) ve kutlama köprüsü
// ("XL'den L'e 1,5 cm kaldı"). Hesap js/bedenTakvim.js'te (koordinatör vektörüyle birebir); burada yalnız girdi seçimi
// ve yazım var. bedenEkran.js'ten yüklenir (o da tembel yüklenir); ilk açılış modül sayısını artırmaz.
import { bedenTakvimi, gunlukTrend, hallProjeksiyonu } from './bedenTakvim.js';
import { ALT_GIYIM, F0, yonelmeEki, ayrilmaEki } from './beden.js';
import { anahtar } from './store.js';
import { kocKarti } from './kocKarti.js';
import { zamanSeridi, lejant } from './charts.js';
import { esc, ondalik, ondalikSabit, ikon, AYLAR } from './ui.js';

// Takvim gösterilen türler ve alt sayfadaki sıraları
export const TAKVIM_TURLERI = ['ust', 'pantolon', 'jean'];
export const TUR_AD = { ust: 'Üst', pantolon: 'Pantolon', jean: 'Jean' };
// Alışveriş tavsiyesi eşikleri (gün, bir sonraki bedene geçişin orta tahmini): ≤ 4 hafta bekle, ≤ 6 hafta esnek/iade
export const TAVSIYE_GUN = { bekle: 28, esnek: 42 };
export const TAVSIYE = { bekle: 'Pahalı bir şey alacaksan biraz bekle', esnek: 'Esnek kumaş ya da kolay iade' };
export const GIZLI_METIN = 'Ölçtükçe takvim belirir';
export const PANTOLON_METIN = 'Pantolon belini ölçünce takvim belirir';
// Şeritlerin ortak ekseni en az 8 hafta (yakın geçiş tek noktaya sıkışmasın)
const EN_AZ_UFUK = 56;

// ---------- Girdi ----------
// Bugünkü trend kilodan Hall projeksiyonu (iyi / orta / kötü): bütün türler ve kartlar için bir kez hesaplanır
export function projeksiyonHazirla(s, bugun = anahtar()) {
  const tarti = (s.tarti || []).filter((x) => x.t <= bugun);
  if (!tarti.length || !s.profil) return null;
  try {
    const tr = gunlukTrend(tarti, 0, bugun);
    return tr ? hallProjeksiyonu(s.profil, tr[0]) : null;
  } catch { return null; }
}

// Takvimin izleyeceği ölçü ve tablo: önerinin belirleyici ölçüsü (r.olcu). Pantolon ve jean pantolon beli olmadan takvim
// göstermez (denetim 7; doğal bel yedek değildir). Göbek kuralında (F0.1) üstün belirleyicisi karın − 6 cm'dir: takvim
// karın ölçüsünü izler, tablonun göğüs aralıkları 6 cm yukarı kaydırılır (motorun hesabı değişmez, yalnız girdisi).
export function takvimGirdisi(tablo, r, olcu) {
  if (!tablo || !TAKVIM_TURLERI.includes(tablo.tur)) return null;
  if (ALT_GIYIM.includes(tablo.tur) && olcu.pantolonBel == null) return { engel: 'pantolonBel' };
  if (!r || !['tamam', 'arada'].includes(r.durum)) return null;
  if (r.olcu === 'gogus' && r.gobek && r.gobek.deger > olcu.gogus) {
    const b = olcu.karin != null ? 'karin' : 'bel';
    return { bolge: b, tablo: { ...tablo, bedenler: tablo.bedenler.map((x) => ({ ...x, [b]: x.gogus ? x.gogus.map((v) => v + F0.gobekPay) : undefined })) } };
  }
  return { bolge: r.olcu, tablo };
}

// Bir kartın (tablo + öneri) takvimi. Döner: null (takvim bu tür için yok), { durum: 'gizli', neden } ya da
// { durum: 'tamam', simdiki, gecisler (önerilen bedenden küçükler), oran, kisisel, olcumSayisi, kalanCm }
export function turTakvimi(s, tablo, r, olcu, { bugun = anahtar(), projeksiyon } = {}) {
  const g = takvimGirdisi(tablo, r, olcu);
  if (!g) return null;
  if (g.engel) return { durum: 'gizli', neden: g.engel };
  let t;
  try { t = bedenTakvimi(s, g.bolge, g.tablo, { bugun, projeksiyon: projeksiyon ?? projeksiyonHazirla(s, bugun) }); } catch { return { durum: 'gizli', neden: 'hata' }; }
  if (t.durum !== 'tamam') return { durum: 'gizli', neden: t.neden || t.durum };
  const sira = tablo.bedenler.map((b) => b.ad);
  const gecisler = t.gecisler.filter((x) => sira.indexOf(x.beden) < r.i);
  if (!gecisler.length) return { durum: 'gizli', neden: 'uzak' };
  const son = (s.olcum || []).filter((o) => o[g.bolge] != null && o.t <= bugun).at(-1);
  return {
    durum: 'tamam', tur: tablo.tur, marka: tablo.marka, simdiki: r.beden, gecisler, oran: t.oran, kisisel: t.oranKisisel != null, olcumSayisi: t.olcumSayisi,
    kalanCm: son ? Math.max(0, Math.round((+son[g.bolge] - gecisler[0].hedefCm) * 10) / 10) : null,
  };
}

// ---------- Yazım ----------
// Takvim metinlerinde beden adının kısa hâli: "3XL (58)" → "3XL" (parantez içindeki ikinci ad tür kartında yazılı)
export const kisaAd = (ad) => String(ad ?? '').replace(/\s*\(.*\)$/, '');
const tarihUzun = (t) => { const [, m, g] = t.split('-').map(Number); return `${g} ${AYLAR[m - 1]}`; };
// Tür kartı satırı: { ana: "L'e ~14 Şubat", aralik: "2 Şubat – 9 Mart" } (geç tahmin bir yılda yoksa "en erken 2 Şubat")
export function takvimYazisi(x) {
  const ana = `${yonelmeEki(kisaAd(x.beden))} ~${tarihUzun(x.tarih)}`;
  const aralik = x.erkenTarih && x.gecTarih ? `${tarihUzun(x.erkenTarih)} – ${tarihUzun(x.gecTarih)}` : x.erkenTarih ? `en erken ${tarihUzun(x.erkenTarih)}` : '';
  return { ana, aralik };
}
// Kutlama köprüsü: "XL'den L'e 1,5 cm kaldı"
export function kopruMetni(tk) {
  if (tk?.durum !== 'tamam' || tk.kalanCm == null) return '';
  return `${ayrilmaEki(kisaAd(tk.simdiki))} ${yonelmeEki(kisaAd(tk.gecisler[0].beden))} ${ondalik(tk.kalanCm)} cm kaldı`;
}
// Oran kaynağı satırı
export function oranMetni(tk) {
  return tk.kisisel ? `Kişisel oran ${ondalikSabit(tk.oran)} cm/kg (${tk.olcumSayisi} ölçüm)` : `Genel oran ${ondalikSabit(tk.oran)} cm/kg`;
}
// Tavsiye seviyesi: geçişin orta tahmini ≤ 28 gün → 'bekle', ≤ 42 gün → 'esnek', yoksa null
export function tavsiyeSeviyesi(gun) {
  if (gun == null || !Number.isFinite(gun)) return null;
  return gun <= TAVSIYE_GUN.bekle ? 'bekle' : gun <= TAVSIYE_GUN.esnek ? 'esnek' : null;
}

// Tür kartındaki satır (bedenEkran.kartHtml): takvim varsa dokunulan satır, gizliyse soluk tek satır. Pantolon beli
// yokken hiçbir şey yazmaz (ekranda zaten "Önce pantolon belini ölç" çağrısı var).
export function kartSatiri(tk, tablo) {
  if (!tk || tk.neden === 'pantolonBel') return '';
  if (tk.durum !== 'tamam') return `<p class="beden-takvim-satir gizli-takvim" data-takvim-gizli>${ikon('takvim', 'k')}<span>${GIZLI_METIN}</span></p>`;
  const { ana, aralik } = takvimYazisi(tk.gecisler[0]);
  return `<button type="button" class="beden-takvim-satir" data-takvim-ac="${tablo.tur}" data-marka="${esc(tablo.marka)}" aria-label="Beden takvimi: ${esc(ana)}${aralik ? `, ${esc(aralik)}` : ''}">${ikon('takvim', 'k')}<span class="bts-yazi"><b>${esc(ana)}</b>${aralik ? ` (${esc(aralik)})` : ''}</span>${ikon('sag', 'k bts-ok')}</button>`;
}

// Alışveriş tavsiyesi: en yakın geçişe göre (kocKarti bilgi, kompakt); eşik dışında boş
export function tavsiyeKarti(takvimler) {
  const en = takvimler.filter((t) => t?.durum === 'tamam').sort((a, b) => a.gecisler[0].gun - b.gecisler[0].gun)[0];
  const sev = en && tavsiyeSeviyesi(en.gecisler[0].gun);
  if (!sev) return '';
  const hafta = Math.max(1, Math.round(en.gecisler[0].gun / 7));
  return kocKarti({
    seviye: 'bilgi', simge: 'canta', ust: 'Alışveriş', baslik: TAVSIYE[sev], kompakt: true, veri: `data-takvim-tavsiye="${sev}"`,
    metin: `Tahmine göre ${TUR_AD[en.tur].toLocaleLowerCase('tr')} bedenin ~<b>${hafta} hafta</b> sonra ${esc(kisaAd(en.gecisler[0].beden))} olur.`,
  });
}

// ---------- Alt sayfa ----------
// Şeritlerin ortak ekseni (gün): en geç geçişin geç tahmininden biraz sonrası, hafta katına yuvarlı
export function ortakUfuk(takvimler) {
  const son = Math.max(0, ...takvimler.filter((t) => t?.durum === 'tamam').flatMap((t) => t.gecisler.map((x) => x.gec ?? x.gun)));
  return Math.max(EN_AZ_UFUK, Math.ceil((son * 1.08) / 7) * 7);
}
export function seritHtml(tk, ufuk, genislik = 328) {
  const yazilar = tk.gecisler.map((x) => { const { ana, aralik } = takvimYazisi(x); return `${ana}${aralik ? ` (${aralik})` : ''}`; });
  return zamanSeridi({ simdiki: kisaAd(tk.simdiki), gecisler: tk.gecisler.map((x) => ({ ...x, beden: kisaAd(x.beden) })), ufuk, genislik, etiket: `${TUR_AD[tk.tur]}, ${tk.marka}: bugün ${tk.simdiki}; ${yazilar.join('; ')}` });
}
// bloklar: [{ tur, marka, tk }] (bedenEkran.takvimBloklari). Saf; şeritler verilen genişlikte çizilir, sayfa açılınca
// kapsayıcının gerçek genişliğinde yeniden çizilir.
export function takvimSayfaHtml(bloklar, genislik = 328) {
  const tks = bloklar.map((b) => b.tk);
  const ufuk = ortakUfuk(tks);
  const kart = (b) => {
    const { tk } = b;
    const bas = `<div class="satir arasi"><h3>${TUR_AD[b.tur]}</h3>${tk?.durum === 'tamam' ? `<span class="kucuk ikincil">${esc(b.marka)}</span>` : ''}</div>`;
    if (tk?.durum !== 'tamam') return `<article class="kart duz takvim-tur" data-takvim-tur="${b.tur}" data-gizli>${bas}<p class="ikincil">${tk?.neden === 'pantolonBel' ? PANTOLON_METIN : GIZLI_METIN}</p></article>`;
    return `<article class="kart duz takvim-tur" data-takvim-tur="${b.tur}">${bas}
      <p data-takvim-kopru>${esc(kopruMetni(tk))}</p>
      <div class="takvim-serit" data-serit="${b.tur}">${seritHtml(tk, ufuk, genislik)}</div>
      <p class="kucuk ikincil" data-oran>${oranMetni(tk)}</p></article>`;
  };
  const varMi = tks.some((t) => t?.durum === 'tamam');
  return `${tavsiyeKarti(tks)}
    ${bloklar.map(kart).join('')}
    ${varMi ? lejant([{ tur: 'nokta', renk: 'var(--metin)', ad: 'Bugün' }, { tur: 'nokta', renk: 'var(--g-bant)', ad: 'Tahmini geçiş' }, { tur: 'bant', renk: 'var(--g-bant)', ad: 'Olası aralık' }]) : ''}`;
}
