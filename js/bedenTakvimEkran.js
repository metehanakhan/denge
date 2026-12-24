// Z6-F5 Beden takvimi ekranı (ANA_PLAN §2.5, PLAN_BEDEN2 §4 F5, BEDEN2 §6): tür kartındaki tek satır, "Beden takvimi"
// alt sayfası (tür başına zaman şeridi + oran kaynağı), alışveriş tavsiyesi (kocKarti bilgi) ve kutlama köprüsü.
// Hesap js/bedenTakvim.js'te (koordinatör vektörüyle birebir); burada girdi seçimi ve yazım var. bedenEkran.js'ten
// yüklenir (o da tembel yüklenir); ilk açılış modül sayısını artırmaz.
//
// Tek kaynak (F5 çapraz inceleme, engel 1–2): bir alt bedene kalan cm `sonrakiHedef` ile TEK yerde, TEK kuralla
// hesaplanır ve kart satırı, takvim, alt sayfa köprüsü ve kutlama hep onu kullanır:
//   - Hedef beden her zaman önerilen bedenin bir altı (r.i − 1); "arada", rahat kalıp ve geri bildirim sapması dahil.
//   - Ölçü önerinin kendi değeridir: birincil ölçüler (sapma eklenmiş; göbek kuralında karın − 6 cm), en çok kalanı olan.
//   - Hedef cm = alt bedenin üst sınırı − PAY (0,5 cm; motorla aynı). Kalan ≤ 0 → "Sınırdasın", tarih yok.
//   - Motor aynı ölçünün geçmişiyle çalışır: tablo sütunu ölçüyle önerinin değeri arasındaki fark kadar kaydırılır ve
//     şimdiki beden önerilen beden olarak verilir; motorun hesabı değişmez.
import { esyaYolu } from './bedenGorsel.js';
import { bedenTakvimi, gunlukTrend, hallProjeksiyonu, PAY } from './bedenTakvim.js';
import { ALT_GIYIM, OLCU_AD, birincilOlculer, araliklar, tabloSutunu, yonelmeEki, ayrilmaEki, bulunmaEki } from './beden.js';
import { anahtar, gunFarki } from './store.js';
import { kocKarti } from './kocKarti.js';
import { zamanSeridi, lejant } from './charts.js';
import { esc, ondalik, ondalikSabit, ikon, tarihYaz, AYLAR } from './ui.js';

// Takvim gösterilen türler ve alt sayfadaki sıraları
export const TAKVIM_TURLERI = ['ust', 'pantolon', 'jean'];
export const TUR_AD = { ust: 'Üst', pantolon: 'Pantolon', jean: 'Jean' };
// Alışveriş tavsiyesi eşikleri (gün, bir sonraki bedene geçişin orta tahmini): ≤ 4 hafta bekle, ≤ 6 hafta esnek/iade
export const TAVSIYE_GUN = { bekle: 28, esnek: 42 };
export const TAVSIYE = { bekle: 'Pahalı bir şey alacaksan biraz bekle', esnek: 'Esnek kumaş ya da kolay iade' };
// Takvim gizliyken neden (alt sayfada tam cümle, kartta cm satırının devamı ≤ 60 karakter)
export const GIZLI = {
  veri: ['Ölçtükçe takvim belirir', 'ölçtükçe takvim belirir'],
  sabit: ['Kilo sabit; takvim kilo verdikçe belirir', 'kilo verdikçe takvim belirir'],
  hedefte: ['Hedef kilonda da bu bedende kalıyorsun', 'hedef kilonda da bu bedendesin'],
  yil: ['Bir yıl içinde bu bedende kalıyorsun', 'bir yıl içinde bu bedendesin'],
  pantolonBel: ['Pantolon belini ölçünce takvim belirir', ''],
  hata: ['', ''],
  takvimsiz: ['', ''], // gömlek, dış giyim, takım: takvim hiç çıkmaz, yalnız kalan cm
};
export const GIZLI_METIN = GIZLI.veri[0];
export const PANTOLON_METIN = GIZLI.pantolonBel[0];
const gizliAnahtar = (neden) => (GIZLI[neden] ? neden : 'veri'); // kilo artıyor, veri yok → "Ölçtükçe takvim belirir"
// Sabit kilo eşiği: son 21 günde trend hızı |kg/hafta| bunun altındaysa takvim gösterilmez (en az 7 günlük trendle)
export const SABIT_HIZ = 0.1;
// Son tartı bundan eskiyse trend düz uzar ve "sabit" yanlış çıkar: o zaman neden 'veri' ("ölçtükçe takvim belirir")
export const ESKI_TARTI_GUN = 14;
// Şeritlerin ortak ekseni en az 8 hafta (yakın geçiş tek noktaya sıkışmasın)
const EN_AZ_UFUK = 56;
// Bu kadar günden uzak tarihlerde yıl yazılır
export const YIL_GUN = 300;
// Köprüde ölçünün bulunma hâli ("karında 10,5 cm")
const OLCU_BULUNMA = { gogus: 'göğüste', karin: 'karında', bel: 'belde', pantolonBel: 'pantolon belinde', kalca: 'kalçada' };

// ---------- Girdi ----------
// Bütün kartlar ve türler için bir kez: Hall projeksiyonu (iyi / orta / kötü), son 21 günün trend hızı, hedefe varış.
// Döner: { var: false } (tartı yok) ya da { var, projeksiyon, hiz (kg/hafta | null), sabit, hedefeVarir }
export function takvimBaglami(s, bugun = anahtar()) {
  const tarti = (s.tarti || []).filter((x) => x.t <= bugun);
  if (!tarti.length || !s.profil) return { var: false };
  try {
    const tr = gunlukTrend(tarti, 0, bugun);
    if (!tr) return { var: false };
    const ilk = Math.min(...Object.keys(tr).map(Number));
    const bas = Math.max(ilk, -21);
    const hiz = -bas >= 7 ? ((tr[0] - tr[bas]) / -bas) * 7 : null;
    const projeksiyon = hallProjeksiyonu(s.profil, tr[0]);
    const hk = s.profil.hedefKilo;
    const eski = gunFarki(tarti.map((x) => x.t).sort().at(-1), bugun) > ESKI_TARTI_GUN;
    return { var: true, projeksiyon, hiz, eski, sabit: hiz != null && Math.abs(hiz) < SABIT_HIZ, hedefeVarir: hk != null && projeksiyon.orta.at(-1)[1] <= hk + 0.3 };
  } catch { return { var: false, hata: true }; }
}

// Bir alt bedene kalan, birincil ölçü başına. r: bedenOner sonucu. Döner: [] (alt beden yok) ya da
// [{ beden, bolge (ölçüm bölgesi), m (tablo ölçüsü), sut, kayma (önerinin değeri − ölçü), hedef (cm, önerinin ölçeğinde), kalan (cm) }]
export function sonrakiHedefler(tablo, r, olcu) {
  if (!tablo || !r || r.i == null || r.i <= 0 || !['tamam', 'arada'].includes(r.durum)) return [];
  const sapma = r.sapma || 0;
  const liste = [];
  for (const m of birincilOlculer(tablo)) {
    if (olcu[m] == null) continue;
    const gobek = m === 'gogus' && r.gobek && r.gobek.deger > olcu.gogus;
    const bolge = gobek ? (olcu.karin != null ? 'karin' : 'bel') : m;
    if (olcu[bolge] == null) continue;
    const etkin = (gobek ? r.gobek.deger : olcu[m]) + sapma;
    const sut = tabloSutunu(tablo, m);
    const a = sut && araliklar(tablo, sut)?.[r.i - 1];
    if (!a) continue;
    const hedef = a[1] - PAY;
    liste.push({ beden: tablo.bedenler[r.i - 1].ad, bolge, m, sut, kayma: etkin - olcu[bolge], hedef, kalan: Math.round((etkin - hedef) * 10) / 10 });
  }
  return liste;
}
// Tarihsiz seçim (takvimsiz türler, takvim gizliyken): kalanı en büyük ölçü. Takvim çıkınca turTakvimi en geç geçen
// ölçüyü seçer; kart, köprü, kutlama ve İlerleme `kalanHedefi` ile ikisinden aynı sonucu alır.
export function sonrakiHedef(tablo, r, olcu) {
  return sonrakiHedefler(tablo, r, olcu).reduce((en, x) => (!en || x.kalan > en.kalan ? x : en), null);
}

// Motorun tablosu: ölçünün sütunu (bölgenin adıyla) önerinin ölçeğinden ölçü ölçeğine kaydırılır
export function motorTablosu(tablo, h) {
  const sutun = tabloSutunu(tablo, h.bolge) || h.bolge;
  return { ...tablo, bedenler: tablo.bedenler.map((b) => ({ ...b, [sutun]: b[h.sut] ? b[h.sut].map((v) => v - h.kayma) : undefined })) };
}

// Bir kartın (tablo + öneri) takvimi. Döner: null (bu türde ya da en küçük bedende yok) ya da
// { durum: 'tamam' | 'sinirda' | 'gizli', neden, hedef (sonrakiHedef), simdiki, arada, gecisler, oran, kisisel, olcumSayisi }
export function turTakvimi(s, tablo, r, olcu, { bugun = anahtar(), baglam = null } = {}) {
  if (!tablo || !TAKVIM_TURLERI.includes(tablo.tur)) return null;
  const hedef = sonrakiHedef(tablo, r, olcu);
  if (!hedef) return null;
  const temel = { tur: tablo.tur, marka: tablo.marka, simdiki: r.beden, arada: !!r.arada, hedef };
  // Ölçü zaten alt bedenin hedefinde: tarih yerine bilgi (eksi cm hiçbir yerde yazılmaz)
  if (hedef.kalan <= 0) return { ...temel, durum: 'sinirda' };
  // Denetim 7: pantolon beli yoksa pantolon ve jean takvim göstermez (doğal bel yedek değil); kalan cm satırı kalır
  if (ALT_GIYIM.includes(tablo.tur) && olcu.pantolonBel == null) return { ...temel, durum: 'gizli', neden: 'pantolonBel' };
  const b = baglam || takvimBaglami(s, bugun);
  if (!b.var) return { ...temel, durum: 'gizli', neden: b.hata ? 'hata' : 'veri' };
  if (b.sabit) return { ...temel, durum: 'gizli', neden: b.eski ? 'veri' : 'sabit' };
  // Alt bedene geçiş bütün birincil ölçüler hedefin altına inince: her ölçünün tarihi ayrı hesaplanır, EN GEÇ olan izlenir
  // (kalanı en büyük ölçü en geç geçen olmayabilir: oranlar farklı). Bir ölçü bir yılda inmiyorsa takvim yok.
  const sonuclar = [];
  for (const h of sonrakiHedefler(tablo, r, olcu).filter((x) => x.kalan > 0)) {
    let t;
    try { t = bedenTakvimi(s, h.bolge, motorTablosu(tablo, h), { bugun, projeksiyon: b.projeksiyon, simdikiAd: r.beden }); } catch { return { ...temel, durum: 'gizli', neden: 'hata' }; }
    if (t.durum === 'uzak') return { ...temel, hedef: h, durum: 'gizli', neden: b.hedefeVarir ? 'hedefte' : 'yil' };
    if (t.durum !== 'tamam') return { ...temel, durum: 'gizli', neden: t.neden || t.durum };
    // Motorun ilk geçişi önerinin bir altı değilse (olmamalı) yanlış tarih yazılmaz: hata gibi, takvim yazısı yok
    if (t.gecisler[0]?.beden !== h.beden) return { ...temel, durum: 'gizli', neden: 'hata' };
    sonuclar.push({ h, t });
  }
  if (!sonuclar.length) return { ...temel, durum: 'gizli', neden: 'hata' };
  const { h, t } = sonuclar.reduce((en, x) => (x.t.gecisler[0].gun > en.t.gecisler[0].gun || (x.t.gecisler[0].gun === en.t.gecisler[0].gun && x.h.kalan > en.h.kalan) ? x : en));
  return { ...temel, hedef: h, durum: 'tamam', gecisler: t.gecisler, oran: t.oran, kisisel: t.oranKisisel != null, olcumSayisi: t.olcumSayisi };
}

// Kartta, kutlamada ve İlerleme'de yazılan "kalan" (tek kaynak): takvim türlerinde turTakvimi'nin seçtiği ölçü, öbür
// türlerde kalanı en büyük ölçü. Döner: sonrakiHedef biçimi ya da null.
export function kalanHedefi(s, tablo, r, olcu, secenek = {}) {
  if (TAKVIM_TURLERI.includes(tablo?.tur)) return turTakvimi(s, tablo, r, olcu, secenek)?.hedef ?? null;
  return sonrakiHedef(tablo, r, olcu);
}

// ---------- Yazım ----------
// Takvim metinlerinde beden adının kısa hâli: "3XL (58)" → "3XL" (parantez içindeki ikinci ad tür kartında yazılı)
export const kisaAd = (ad) => String(ad ?? '').replace(/\s*\(.*\)$/, '');
// Tarih: "14 Şubat"; bugünden YIL_GUN günden uzaksa yıl da ("4 Aralık 2027"). En erken yarın (geçmiş tarih yazılmaz).
export function tarihUzun(t, bugun = anahtar()) {
  const fark = gunFarki(bugun, t);
  if (fark < 1) return null;
  const [y, m, g] = t.split('-').map(Number);
  return `${g} ${AYLAR[m - 1]}${fark > YIL_GUN ? ` ${y}` : ''}`;
}
// Şeritteki kısa tarih: "20 Eki"; YIL_GUN günden uzaksa "4 Kas 2027"; geçmiş ve bugün boş
export function kisaTarihYazisi(t, bugun = anahtar()) {
  const fark = gunFarki(bugun, t);
  if (fark < 1) return '';
  return `${tarihYaz(t, true)}${fark > YIL_GUN ? ` ${t.slice(0, 4)}` : ''}`;
}
// Geçişin tarih yazıları: { orta: "~14 Şubat", aralik: "2 Şubat – 9 Mart" | "en erken 2 Şubat" | "" }
export function tarihYazisi(x, bugun = anahtar()) {
  const o = tarihUzun(x.tarih, bugun), e = x.erkenTarih && tarihUzun(x.erkenTarih, bugun), g = x.gecTarih && tarihUzun(x.gecTarih, bugun);
  return { orta: o ? `~${o}` : '', aralik: e && g ? `${e} – ${g}` : e ? `en erken ${e}` : '' };
}
// "de/da" bağlacı okunuşa göre ("L de", "W40 da")
const deBaglaci = (ad) => `${ad} d${bulunmaEki(ad).slice(-1)}`;
// Kalan cm, kart satırının başı: "L'e karın 10,5 cm"
export const kalanMetni = (h) => `${yonelmeEki(kisaAd(h.beden))} ${OLCU_AD[h.bolge]} ${ondalik(h.kalan)} cm`;
// Köprü (alt sayfa): "XL'den L'e karında 10,5 cm kaldı"; kısa (kutlama): "L'e karında 10,5 cm kaldı"
export function kopruMetni(tk, { kisa = false } = {}) {
  const h = tk?.hedef;
  if (!h || h.kalan <= 0) return '';
  return `${kisa ? '' : `${ayrilmaEki(kisaAd(tk.simdiki))} `}${yonelmeEki(kisaAd(h.beden))} ${OLCU_BULUNMA[h.bolge]} ${ondalik(h.kalan)} cm kaldı`;
}
export const sinirdaMetni = (tk) => `Sınırdasın; ${deBaglaci(kisaAd(tk.hedef.beden))} olabilir`;
// Oran kaynağı satırı
export function oranMetni(tk) {
  return tk.kisisel ? `Kişisel oran ${ondalikSabit(tk.oran)} cm/kg (${tk.olcumSayisi} ölçüm)` : `Genel oran ${ondalikSabit(tk.oran)} cm/kg`;
}
// Tavsiye seviyesi: geçişin orta tahmini ≤ 28 gün → 'bekle', ≤ 42 gün → 'esnek', yoksa null
export function tavsiyeSeviyesi(gun) {
  if (gun == null || !Number.isFinite(gun)) return null;
  return gun <= TAVSIYE_GUN.bekle ? 'bekle' : gun <= TAVSIYE_GUN.esnek ? 'esnek' : null;
}
// Tavsiyedeki süre başlıkla çelişmez: 1–6 gün "bu hafta", ≤ 28 gün en çok "~4 hafta", 29–42 gün "~5 / ~6 hafta"
export function haftaYazisi(gun) {
  if (gun < 7) return 'bu hafta';
  const h = Math.round(gun / 7);
  return `~<b>${gun <= TAVSIYE_GUN.bekle ? Math.min(4, Math.max(1, h)) : Math.max(5, Math.min(6, h))} hafta</b> sonra`;
}

// Tür kartındaki TEK satır (bedenEkran.kartHtml, eski "L'e göğüs 3 cm" satırının yerine):
//   tamam  : "L'e karın 10,5 cm, ~4 Nisan" (dokununca alt sayfa)
//   gizli  : "L'e karın 10,5 cm; ölçtükçe takvim belirir" (nedene göre; pantolon beli yoksa ve hatada yalnız cm)
//   sınırda: "Sınırdasın; L de olabilir" ("arada" açıklaması zaten yazıyorsa satır yok)
export function kartSatiri(tk, tablo = { tur: tk?.tur, marka: tk?.marka }) {
  if (!tk) return '';
  if (tk.durum === 'sinirda') return tk.arada ? '' : `<p class="beden-takvim-satir gizli-takvim" data-takvim-sinir>${ikon('mezura', 'k')}<span>${esc(sinirdaMetni(tk))}</span></p>`;
  const cm = kalanMetni(tk.hedef);
  if (tk.durum !== 'tamam') {
    const ek = GIZLI[gizliAnahtar(tk.neden)][1];
    return `<p class="beden-takvim-satir gizli-takvim" data-takvim-gizli="${esc(tk.neden)}">${ikon('mezura', 'k')}<span>${esc(cm)}${ek ? `; ${ek}` : ''}</span></p>`;
  }
  const { orta, aralik } = tarihYazisi(tk.gecisler[0]);
  return `<button type="button" class="beden-takvim-satir" data-takvim-ac="${tablo.tur}" data-marka="${esc(tablo.marka)}" aria-label="Beden takvimi: ${esc(cm)}, ${esc(orta)}${aralik ? ` (${esc(aralik)})` : ''}">${ikon('takvim', 'k')}<span class="bts-yazi">${esc(cm)}, <b>${esc(orta)}</b></span>${ikon('sag', 'k bts-ok')}</button>`;
}
// Kartın görünen satır metni (testler ve ≤ 60 karakter denetimi için)
export const kartSatiriMetni = (tk) => kartSatiri(tk).replace(/<svg[^]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();

// Alışveriş tavsiyesi: en yakın geçişe göre (kocKarti bilgi, kompakt); eşik dışında boş
export function tavsiyeKarti(takvimler) {
  const en = takvimler.filter((t) => t?.durum === 'tamam').sort((a, b) => a.gecisler[0].gun - b.gecisler[0].gun)[0];
  const sev = en && tavsiyeSeviyesi(en.gecisler[0].gun);
  if (!sev) return '';
  return kocKarti({
    seviye: 'bilgi', simge: 'canta', ust: 'Alışveriş', baslik: TAVSIYE[sev], kompakt: true, veri: `data-takvim-tavsiye="${sev}"`,
    metin: `Tahmine göre ${TUR_AD[en.tur].toLocaleLowerCase('tr')} bedenin ${haftaYazisi(en.gecisler[0].gun)} ${esc(kisaAd(en.gecisler[0].beden))} olur.`,
  });
}

// ---------- Alt sayfa ----------
// Şeritlerin ortak ekseni (gün): en geç geçişin geç tahmininden biraz sonrası, hafta katına yuvarlı
export function ortakUfuk(takvimler) {
  const son = Math.max(0, ...takvimler.filter((t) => t?.durum === 'tamam').flatMap((t) => t.gecisler.map((x) => x.gec ?? x.gun)));
  return Math.max(EN_AZ_UFUK, Math.ceil((son * 1.08) / 7) * 7);
}
export function seritHtml(tk, ufuk, genislik = 328, bugun = anahtar()) {
  const yazilar = tk.gecisler.map((x) => { const { orta, aralik } = tarihYazisi(x, bugun); return `${yonelmeEki(kisaAd(x.beden))} ${orta}${aralik ? ` (${aralik})` : ''}`; });
  const gecisler = tk.gecisler.map((x) => ({ ...x, beden: kisaAd(x.beden), tarihYazi: x.tarih ? kisaTarihYazisi(x.tarih, bugun) : '' }));
  return zamanSeridi({ simdiki: kisaAd(tk.simdiki), gecisler, ufuk, genislik, etiket: `${TUR_AD[tk.tur]}, ${tk.marka}: bugün ${tk.simdiki}; ${yazilar.join('; ')}` });
}
// bloklar: [{ tur, marka, tk }] (bedenEkran.takvimBloklari). Saf; şeritler verilen genişlikte çizilir, sayfa açılınca
// kapsayıcının gerçek genişliğinde yeniden çizilir. Hesap hatası olan tür hiç yazılmaz (yanıltıcı "ölçtükçe" yok).
export function takvimSayfaHtml(bloklarHam, genislik = 328) {
  const bloklar = bloklarHam.filter((b) => b.tk?.neden !== 'hata');
  const tks = bloklar.map((b) => b.tk);
  const ufuk = ortakUfuk(tks);
  const kart = (b) => {
    const { tk } = b;
    const bas = `<img class="tk-esya" src="${esyaYolu(b.tur)}" alt="" loading="lazy" decoding="async"><div class="tk-bas"><h3>${TUR_AD[b.tur]}</h3>${tk?.durum === 'tamam' ? `<span>${esc(b.marka)}</span>` : ''}</div>`;
    if (tk?.durum !== 'tamam') {
      const metin = tk?.durum === 'sinirda' ? sinirdaMetni(tk) : (GIZLI[gizliAnahtar(tk?.neden)][0] || GIZLI_METIN);
      return `<article class="kart duz takvim-tur" data-takvim-tur="${b.tur}" data-gizli>${bas}<p>${esc(metin)}</p>${tk?.neden === 'pantolonBel' ? '<button type="button" class="cip tk-olc" data-olcu-al="pantolonBel">Şimdi ölç</button>' : ''}</article>`;
    }
    const x = tk.gecisler[0], { orta } = tarihYazisi(x);
    return `<article class="kart duz takvim-tur" data-takvim-tur="${b.tur}">${bas}
      <p class="tk-sonra"><b>${esc(kisaAd(x.beden))}</b><span>${esc(orta || 'yakında')}</span></p>
      <p data-takvim-kopru>${esc(kopruMetni(tk))}</p>
      <div class="takvim-serit" data-serit="${b.tur}">${seritHtml(tk, ufuk, genislik)}</div>
      <p class="kucuk ikincil" data-oran>${oranMetni(tk)}</p></article>`;
  };
  const varMi = tks.some((t) => t?.durum === 'tamam');
  return `${tavsiyeKarti(tks)}
    ${bloklar.map(kart).join('')}
    ${varMi ? lejant([{ tur: 'nokta', renk: 'var(--metin)', ad: 'Bugün' }, { tur: 'nokta', renk: 'var(--g-bant)', ad: 'Tahmini geçiş' }, { tur: 'bant', renk: 'var(--g-bant)', ad: 'Olası aralık' }]) : ''}`;
}
