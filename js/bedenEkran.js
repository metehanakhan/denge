// Beden asistanı ekranları: Ölçüm'deki "Bedenim" kartı, asistan (marka arama, türler, kartlar, tüm markalar),
// "Mağazadayım", kendi tablonu ekle/düzelt, beden yolculuğu ve geçmişi. Hesaplar js/beden.js'te (saf).
import { store, anahtar, uid, gunFarki } from './store.js';
import { kocKarti } from './kocKarti.js';
import { sonOlcumler, kayitModu } from './calc.js';
import { vucutTahmin } from './bedenTahmin.js';
import { vucutCikar, tabloOner, genelBeden, markaSatirlari, kesinlestir, sonrakiBeden } from './bedenHesap.js';
import { TABLOLAR } from './beden-tablolari.js';
import {
  TURLER, turler, turBirincil, kadinAlt, birincilOlculer, KALIPLAR, KUMASLAR, NOT, OLCU_AD, TAZE_GUN, turBul, bedenOner, sapmaHesapla, olcuYasi, alternatifler, bedenGecmisi,
  bulunmaEki, ALT_GIYIM, araliklar, tabloSutunu, OLCU_IYELIK,
} from './beden.js';
import { simgeKutusu, simgeGlif } from './simgeler.js';
import { rozetKontrol } from './rozet.js';
import {
  GIYSI_ALANLARI, ORTAK_ALANLAR, giysiKaydet, giysiSil, sonGiysi, olcuTamamlik, referanslar, referansOzet, referansSil, ubGrup,
} from './giysiOlcu.js';
import { sayfaAc, ikon, esc, ondalik, bildir, titret, tarihYaz, onayla, cubuk, okuSayi, tarihAlani, ayrinti } from './ui.js';
import { grafikYerlestir } from './charts.js';
import { TAKVIM_TURLERI, takvimBaglami, turTakvimi, sonrakiHedef, sonrakiHedefler, kisaAd, kalanHedefi, kartSatiri, kalanMetni, kopruMetni, takvimSayfaHtml, seritHtml, ortakUfuk } from './bedenTakvimEkran.js';

export const UYARI = 'Kalıp ve kumaş ürüne göre değişir; ürünün kendi tablosuna da bak.';
const VARSAYILAN_FAVORI = ['H&M', 'LC Waikiki', 'Nike'];
// Boş ölçü kutusu: tire yerine artı (dokununca ölçü alınır); yazı yok
const BOS_OLCU = `<b class="bos-arti" aria-label="ölçülmedi">${ikon('arti', 'k')}</b>`;
const OLCU_SIRA = ['gogus', 'bel', 'pantolonBel', 'kalca', 'boyun', 'icBacak'];
const MOTOR_OLCU = { karin: 'karin', pazu: 'kol', uyluk: 'uyluk' }; // motor adı → Ölçüm bölgesi

// ---------- Durum ----------
const ayar = (s = store.get()) => ({ favoriler: [], kalip: 'normal', kalipTur: {}, kumasTur: {}, geribildirim: [], ozel: [], gecis: {}, kucultme: 0, bul: null, ...(s.beden || {}) });
export const bedenAyari = ayar;
function ayarGuncelle(fn) {
  store.guncelle((s) => { const a = ayar(s); fn(a); s.beden = a; });
}
export const cins = (s = store.get()) => (s.profil.cinsiyet === 'k' ? 'k' : 'e');

// Kendi tabloların aynı kimlikli hazır tabloyu ezer.
export function tumTablolar(s = store.get()) {
  const ozel = ayar(s).ozel;
  const ezilen = new Set(ozel.map((t) => t.id));
  return [...TABLOLAR.filter((t) => !ezilen.has(t.id)), ...ozel];
}
export function markalar(s = store.get()) {
  return [...new Set(tumTablolar(s).filter((t) => t.cins === cins(s)).map((t) => t.marka))].sort((a, b) => a.localeCompare(b, 'tr'));
}
export function olculer(s = store.get()) {
  const { son, tarih } = sonOlcumler();
  const o = {};
  for (const m of OLCU_SIRA) if (son[m] != null) o[m] = son[m];
  // F0: motorun yardımcı ölçüleri Ölçüm sekmesinden (göbek kuralı, pazu ve uyluk notları); ekranda listelenmez
  for (const [m, k] of Object.entries(MOTOR_OLCU)) if (son[k] != null) o[m] = son[k];
  return { olcu: { ...o, boy: s.profil.boy }, tarih };
}
// Hesabın girdisi: profil, mezura ölçüleri, "Bedenimi bul" cevapları (şekil, giydiği beden) ve "aldım, tam oldu" bildirimleri.
// Eksik ölçüler tahminle dolar (js/bedenTahmin.js) ve saklanmaz: her çağrıda güncel kiloyla hesaplanır. Bedenimi bul hiç
// yapılmamışsa şekil "bilmiyorum" sayılır. Hamilelikte (calc.kayitModu) tahmin yok.
const kiloTarihte = (s, t) => [...(s.tarti || [])].filter((x) => x.t <= t).sort((a, b) => b.t.localeCompare(a.t))[0]?.kg ?? null;
export function hesapGirdisi(s = store.get(), bul = ayar(s).bul) {
  const p = s.profil || {};
  const giyilen = [...(bul?.giyilen || [])];
  for (const g of ayar(s).geribildirim.filter((x) => x.his === 'tam' && gunFarki(x.t, anahtar()) <= 365).slice(-3)) {
    if (!giyilen.some((x) => x.marka === g.marka && x.tur === g.tur)) giyilen.push({ marka: g.marka, tur: g.tur, beden: g.beden, his: 'tam', kilo: kiloTarihte(s, g.t) });
  }
  return { cinsiyet: cins(s), boy: p.boy, kilo: p.kilo, yas: p.yas, hamile: kayitModu(p), olcu: olculer(s).olcu, sekil: bul || {}, giyilen };
}
const OLCU_DIZI = ['gogus', 'karin', 'bel', 'pantolonBel', 'kalca', 'boyun', 'icBacak'];
// Döner: { olcu, tarih, tahmini: [ölçü adları], tahmin: vucutTahmin çıktısı | null, sd }
export function olculerTahminli(s = store.get(), bul = ayar(s).bul) {
  const { olcu, tarih } = olculer(s);
  const g = hesapGirdisi(s, bul);
  if (!(g.boy > 0 && g.kilo > 0 && g.yas > 0)) return { olcu, tarih, tahmini: [], tahmin: null, sd: {} };
  const v = vucutCikar(g, tumTablolar(s));
  if (v.durum !== 'tamam') return { olcu, tarih, tahmini: [], tahmin: null, sd: {} };
  return { olcu: v.olcu, tarih, tahmini: OLCU_DIZI.filter((m) => v.tahmini.includes(m)), tahmin: v.tahmin, sd: v.sd, dayanak: v.dayanak };
}
export function profilTahmini(s = store.get(), bul = ayar(s).bul) {
  const p = s.profil || {};
  if (kayitModu(p)) return { durum: 'hamile' };
  return olculerTahminli(s, bul).tahmin || vucutTahmin({ cinsiyet: cins(s), boy: p.boy, kilo: p.kilo, yas: p.yas });
}
const tercih = (s, t) => { const a = ayar(s); return { kalip: a.kalipTur[t.tur] || a.kalip, kumas: a.kumasTur[t.tur] || 'bilmiyorum', sapma: sapmaHesapla(a.geribildirim, t.marka, t.tur) }; };
// Bir türde bedenim: bütün ekranların başlığı, marka satırları ve "ne ölçersem kesinleşir" buradan (tek hesap, son sonuç bellekte)
let bellek = new Map();
export function bedenim(tur, s = store.get(), bul = ayar(s).bul) {
  const a = ayar(s), g = hesapGirdisi(s, bul);
  const k = JSON.stringify([tur, g, a.kalip, a.kalipTur, a.kumasTur, a.geribildirim.length, a.ozel, a.favoriler, anahtar()]);
  if (bellek.has(k)) return bellek.get(k);
  const vucut = olculerTahminli(s, bul);
  const t0 = { tur };
  const genel = genelBeden(tumTablolar(s), tur, cins(s), vucut, { ...tercih(s, t0), sapma: (t) => tercih(s, t).sapma, yas: olcuYasi(vucut.tarih, tur, anahtar(), cins(s)) });
  const r = { genel, vucut, satirlar: markaSatirlari(genel, { favoriler: favoriler(s) }), kesin: kesinlestir(genel, vucut), sonraki: g.hamile ? null : sonrakiBeden(genel, vucut, g) };
  if (bellek.size > 24) bellek = new Map();
  bellek.set(k, r);
  return r;
}
// Asistanda ve Bedenim kartında "Bedenimi bul" girişi: hamile değil, profil tam, bul ayarı yok ve türün birincil ölçüsü eksik
export function bulGirisiGerekli(s = store.get(), tur = 'ust') {
  if (ayar(s).bul || kayitModu(s.profil)) return false;
  if (vucutTahmin({ cinsiyet: cins(s), boy: s.profil?.boy, kilo: s.profil?.kilo, yas: s.profil?.yas }).durum !== 'tamam') return false;
  const { olcu } = olculer(s);
  return turBirincil(tur, cins(s)).some((m) => olcu[m] == null);
}
export const BUL_ALT = 'Mezuran yok mu? Bedenini 2 soruyla bulalım';
export const bulGirisi = () => `<button type="button" class="ub-giris bb-giris" data-bedenimi-bul>${simgeKutusu('olcu', 44)}<span class="ub-giris-yazi"><b>Bedenimi bul</b><span>${BUL_ALT}</span></span>${ikon('sag', 'k')}</button>`;
// bul ayarı varken: tahminin kaynağı tek satır, dokununca akış yeniden açılır
const bulDurumu = () => `<button type="button" class="bb-durum" data-bedenimi-bul>${ikon('mezura', 'k')}<span>Boy ve kilondan tahmin</span><b>Değiştir</b></button>`;
export function bulKaydet({ kalip, sekil, giyilen = [] }) {
  ayarGuncelle((a) => { a.kalip = kalip; a.bul = { ...sekil, ...(giyilen.length ? { giyilen } : {}), tarih: anahtar() }; });
}
export function bulKaldir() {
  ayarGuncelle((a) => { a.bul = null; });
}
export function bedenimiBulAc(secenek = {}) {
  return import('./bedenBulEkran.js').then((m) => m.bedenBulAc(secenek));
}
const tabloBul = (marka, tur, s = store.get()) => tumTablolar(s).find((t) => t.marka === marka && t.tur === tur && t.cins === cins(s));
export const favoriler = (s = store.get()) => (ayar(s).favoriler.length ? ayar(s).favoriler : VARSAYILAN_FAVORI).filter((m) => markalar(s).includes(m));

export function oner(t, s = store.get()) {
  const v = olculerTahminli(s);
  const r = tabloOner(t, v, { ...tercih(s, t), yas: olcuYasi(v.tarih, t.tur, anahtar(), cins(s)) });
  // Belirleyici ölçü tahminse sayının önünde "≈" (açıklama ve mezura şeridi): "Göğsün ≈121,5 cm, 2XL aralığında"
  if (r.tahminiOlcu && r.aciklama) r.aciklama = r.aciklama.replace(`${OLCU_IYELIK[r.olcu]} `, `${OLCU_IYELIK[r.olcu]} ≈`);
  return r;
}
// Standart beden ve ölçüne göre beden (kullanıcı, 7 Aralık: "standart kıyafet ölçüsü bu, ama beden ölçümünüz bu";
// "sürekli devreye girmesin, aynı beden ölçüsü veya üstünde ise"). Standart: yalnız boy, kilo ve yaştan (varsa
// "Bedenimi bul" şekilleriyle) ANSUR II tahmini, aynı kalıp ve kumaş tercihiyle; geri bildirim kaydırması yok.
// Hatırlatma yalnız mezurayla girilen ölçülere göre beden standarttan KÜÇÜKSE çıkar; aynı ya da büyükse sessiz.
export function standartOner(t, s = store.get()) {
  const p = s.profil || {};
  const a = ayar(s);
  const tahmin = vucutTahmin({ cinsiyet: cins(s), boy: p.boy, kilo: p.kilo, yas: p.yas, hamile: kayitModu(p) }, a.bul || {});
  if (tahmin.durum !== 'tamam') return null;
  return bedenOner(t, { ...tahmin.olcu, boy: p.boy }, { kalip: a.kalipTur[t.tur] || a.kalip, kumas: a.kumasTur[t.tur] || 'bilmiyorum' });
}
// Tablodaki sıra: tabloya sığmayan büyük "yok" en sona, küçük "yok" en başa
const bedenSirasi = (t, r) => (r.durum === 'yok' ? (r.yon === 'buyuk' ? t.bedenler.length : -1) : t.bedenler.findIndex((b) => b.ad === r.beden));
// Döner: null (hatırlatma yok) | { standart: 'XL', ustu: tablonun en büyüğünden de büyük mü, olcu: 'L' } (kısa adlar)
export function olcuFarki(t, s = store.get(), r = oner(t, s)) {
  if (r.tahmini || (r.durum !== 'tamam' && r.durum !== 'arada')) return null;
  const st = standartOner(t, s);
  if (!st || (st.durum !== 'tamam' && st.durum !== 'arada' && st.durum !== 'yok')) return null;
  const i = bedenSirasi(t, r);
  if (i < 0 || bedenSirasi(t, st) <= i) return null;
  return { standart: kisaAd(st.durum === 'yok' ? t.bedenler.at(-1).ad : st.beden), ustu: st.durum === 'yok', olcu: kisaAd(r.beden) };
}
export const farkMetni = (f) => `Boy ve kilona göre standart ${f.standart}${f.ustu ? ' üstü' : ''}; ölçülerinle ${f.olcu}`;
// Z6-F2 "Neye yarar?" kartı: son pantolon belinden genel (standart) jean tablosundaki W. Numara yalnız motordan
// (bedenOner, kullanıcının kalıp/kumaş/geri bildirim ayarlarıyla, asistanla aynı); elle hesap ya da yuvarlama yok.
// Pantolon beli ölçülmemişse ya da cinsiyete uygun standart tablo yoksa null (kart çipi göstermez).
export function jeanWOzeti(s = store.get()) {
  const { olcu } = olculer(s);
  if (olcu.pantolonBel == null) return null;
  const t = tumTablolar(s).find((x) => x.standart && x.tur === 'jean' && x.cins === cins(s));
  if (!t) return null;
  const r = oner(t, s);
  if (r.durum === 'olcuYok') return null;
  const cip = r.durum === 'yok' ? 'Tabloda yok' : r.durum === 'arada' && !r.arada.yok ? `${r.arada.kucuk} ile ${r.arada.buyuk} arası` : r.beden;
  return { cip, sonuc: r, deger: olcu.pantolonBel, tablo: t.id };
}
const bedenYaz = (r) => (r.durum === 'yok' ? 'Yok' : r.durum === 'olcuYok' ? '—' : `${r.beden}${r.uzunluk ? `, ${r.uzunluk}` : ''}`);
const GUVEN_AD = { yuksek: 'Yüksek güven', orta: 'Orta güven', dusuk: 'Düşük güven' };
// Pantolon ve jean pantolon beli olmadan önerilmez (denetim 7): sonuç kartları ve tablo yerine tek ölçüm çağrısı.
// Kalça tabloları (Nike, Adidas) kalçayla öneri verebilir; onların kartı ve satırı çağrının altında kalır.
const pantolonCagrisi = () => kocKarti({ seviye: 'bilgi', simge: 'olcu', ust: 'Ölçü', baslik: 'Önce pantolon belini ölç', kompakt: true, veri: 'data-pantolon-cagri',
  metin: 'Pantolon bedeni, pantolonun oturduğu yerden seçilir.',
  eylemler: [{ ad: 'Pantolon belini ölç', birincil: true, attr: 'data-olcu-al="pantolonBel"' }] });
// Y-19: kaynak satırı yerine tek güven çipi + (?); (?) kaynağı, tarihi, açıklamayı ve "Tabloyu düzelt"i hikâyede gösterir
// Koordinatör kararları 9: kalça tablosu pantolon beli olmadan önerdiğinde tek ikincil satır (≤ 60 karakter)
export const KALCAYA_GORE = 'Kalçana göre; pantolon belini ölçünce kesinleşir';
// "Bedenimi bul" tahmini sonuçta tek ikincil satır (≤ 60 karakter)
export const TAHMIN_NOTU = 'Boy ve kilondan tahmin; mezurayla ölçünce kesinleşir';
const GUVEN_SINIF = { yuksek: 'guven-yuksek', orta: 'notr', dusuk: 'uyari' };
// Kullanıcıya görünen kaynak adı: bağlantıda alan adı; iç belge yolu (docs/…) hiç yazılmaz (çapraz inceleme 8)
export function kaynakAdi(t) {
  const k = String(t.kaynak || '').trim();
  if (/^https?:/.test(k)) { try { return new URL(k).hostname.replace(/^www\./, ''); } catch { return 'Bilinmiyor'; } }
  if (!k || /^docs\/|\.md\b/.test(k)) return t.ozel ? 'Kendi tablon' : 'Kiloa beden rehberi';
  return k;
}
async function kaynakAc(t, r, yas, duzelt) {
  const m = await Promise.all([import('./hikaye.js'), import('./hikayeCizim.js')]).catch(() => null);
  if (!m) return;
  // Anlatım cilası: güven etkenleri, kaynak penceresi ve tablo karşılaştırması (hikayeCizim)
  const [{ hikayeAc }, C] = m;
  hikayeAc({ konu: `${t.marka} tablosu`, kartlar: kaynakKartlari(t, r, yas, duzelt, C) });
}
// (?) hikâyesinin kartları (saf). Güven nedeni, kaynak + tarih + not, "Tabloyu düzelt".
// cizim: hikayeCizim modülü (guvenUclu, kaynakKarti, tabloKarsilastir) ya da yalnız liste işlevi (eski çağrı, testler)
export function kaynakKartlari(t, r, yas, duzelt, cizim) {
  const C = typeof cizim === 'function' ? { liste: cizim } : cizim;
  const liste = C.liste;
  const url = t.kaynak && /^https?:/.test(t.kaynak) ? t.kaynak : null;
  const kaynakAd = kaynakAdi(t);
  const kartlar = [];
  if (r.guven) {
    const taze = !r.tahmini && (yas == null || yas <= TAZE_GUN);
    const olcuDurum = r.tahmini ? 'tahmini' : yas == null || yas <= TAZE_GUN ? 'taze' : `${yas} gün`;
    kartlar.push({
      gorsel: C.guvenUclu
        ? C.guvenUclu([['Tablo', esc(t.dogrulandi ? 'resmî' : 'yaklaşık'), !!t.dogrulandi], ['Ölçün', esc(olcuDurum), taze], ['Beden', esc(r.arada ? 'arada' : 'tam'), !r.arada]])
        : liste([['Tablo', t.dogrulandi ? 'resmî' : 'yaklaşık'], ['Ölçün', olcuDurum], ['Beden', r.arada ? 'arada' : 'tam']].map(([a, b]) => [esc(a), esc(b)])),
      baslik: GUVEN_AD[r.guven],
      metin: r.tahmini
        ? 'Ölçün boy ve kilondan tahmin; güven en çok orta. Mezurayla ölçünce yükselir.'
        : 'Güven üç şeye bakar: tablo resmî mi, ölçün taze mi, iki bedenin arasında mısın.',
    });
  }
  kartlar.push({
    gorsel: C.kaynakKarti ? C.kaynakKarti(esc(kaynakAd.length > 22 ? `${kaynakAd.slice(0, 21)}…` : kaynakAd), esc(tarihYaz(t.tarih, true))) : liste([['Kaynak', esc(kaynakAd.length > 16 ? `${kaynakAd.slice(0, 15)}…` : kaynakAd)], ['Tarih', esc(tarihYaz(t.tarih, true))]]),
    baslik: 'Bu tablo nereden geldi?',
    metin: t.not || (t.ozel ? 'Bu tabloyu sen yazdın.' : 'Markanın beden rehberindeki vücut ölçüleri.'),
    kucuk: `${kaynakAd}, ${tarihYaz(t.tarih, true)}`,
    ...(url ? { eylem: { ad: 'Kaynağı aç', calistir: () => window.open(url, '_blank', 'noopener') } } : {}),
  });
  kartlar.push({
    gorsel: C.tabloKarsilastir ? C.tabloKarsilastir() : liste([['Ürün sayfası', 'bak'], ['Farklıysa', 'düzelt']]),
    baslik: 'İki tabloyu yan yana koy',
    metin: 'Ürün sayfasındaki tabloya bak, farklıysa düzelt.',
    eylem: { ad: 'Tabloyu düzelt', calistir: duzelt },
  });
  return kartlar;
}

// ---------- Ölçüm > Bedenim kartı ----------
// Ölçü eksikse beden yerine kısa çağrı (≤ 60 karakter): "Jean: pantolon belini ölç" (çapraz inceleme 4)
const OLCU_BELIRTME = { pantolonBel: 'pantolon belini', kalca: 'kalçanı', icBacak: 'iç bacağını', gogus: 'göğsünü', boyun: 'boynunu', bel: 'belini' };
const eksikCagri = (r) => `${OLCU_BELIRTME[r.eksik?.[0]] || 'ölçülerini'} ölç`;
export function bedenOzetHtml(s = store.get()) {
  const { olcu, tahmini } = olculerTahminli(s);
  // K8: tek satır (markalar arası beden farkı beden asistanının içinde anlatılır); mezurası olmayana "Bedenimi bul" girişi
  if (olcu.gogus == null) return `<p class="ikincil">Göğüs ölçünle her markada bedenini söylerim. <button type="button" class="metin-dugme olc-bag" data-bolge="gogus">Göğsünü ölç</button></p>${bulGirisiGerekli(s, 'ust') ? bulGirisi() : ''}`;
  const satirlar = favoriler(s).slice(0, 3).map((m) => {
    const ust = tabloBul(m, 'ust', s);
    const alt = tabloBul(m, 'pantolon', s) || tabloBul(m, 'jean', s);
    const ru = ust && oner(ust, s), ra = alt && oner(alt, s);
    const altAd = alt?.tur === 'jean' ? 'Jean' : 'Pantolon';
    return `<div class="liste-ogesi"><span class="esnek"><b>${esc(m)}</b><span>${ru ? `Üst ${bedenYaz(ru)}` : ''}${ra ? `, ${ra.durum === 'olcuYok' ? `${altAd}: ${eksikCagri(ra)}` : `${altAd} ${bedenYaz(ra)}`}` : ''}</span></span>
      ${ru && ru.durum !== 'yok' && ru.durum !== 'olcuYok' ? `<span class="sag-deger beden-buyuk" data-birimsiz="beden harfi">${esc(ru.beden)}</span>` : '<span class="rozet uyari">Yok</span>'}</div>`;
  }).join('');
  // Göğüs tahminse kartın tek ikincil satırı bunu söyler (≤ 60 karakter)
  return `<div class="liste">${satirlar}</div>${tahmini.includes('gogus') ? `<p class="kucuk ikincil" data-beden-tahmini>${TAHMIN_NOTU} <button type="button" class="metin-dugme olc-bag" data-bolge="gogus">Ölç</button></p>` : ''}`;
}
export function bedenKartiDoldur(kok) {
  const el = kok.querySelector('[data-beden-ozet]');
  if (el) el.innerHTML = bedenOzetHtml();
}

// ---------- Beden cilası: sunum parçaları (saf; hesap motoru beden.js'te, burada yalnız gösterim) ----------
// Marka adının baş harfleri (logo değil, yalnız tipografi): çok kelimeli adın kısa ilk kelimesi olduğu gibi ("LC", "EN");
// öbürleri ilk iki harf ("Za", "As"); harf olmayan ikinci karakter atlanır ("H&M" → "H").
export function markaMonogram(m) {
  const kelimeler = String(m || '').trim().split(/\s+/);
  const ilk = kelimeler[0] || '';
  if (kelimeler.length > 1 && ilk.length <= 3) return ilk.toLocaleUpperCase('tr');
  const ikinci = /\p{L}/u.test(ilk[1] || '') ? ilk[1].toLocaleLowerCase('tr') : '';
  return ilk.slice(0, 1).toLocaleUpperCase('tr') + ikinci;
}
const monogram = (m) => `<span class="bm-mono" aria-hidden="true" data-harf="${esc(markaMonogram(m))}"></span>`;
// Mezura şeridi: tablonun belirleyici sütunundaki beden aralıkları cetvel üzerinde, kullanıcının ölçüsü iğneyle.
// Veri: bedenOner sonucu (r.olcu, r.deger, r.i, r.arada) ve beden.araliklar; yeni hesap yok. Uçlar 5 cm'ye yuvarlanır
// (büyük çentikler 5 cm'de bir hizalı dursun).
export function mezuraHtml(t, r) {
  if (!r || r.deger == null || !r.olcu || !['tamam', 'arada', 'yok'].includes(r.durum)) return '';
  const ar = araliklar(t, tabloSutunu(t, r.olcu) || r.olcu);
  if (!ar) return '';
  const dolu = ar.map((a, i) => (a ? { lo: a[0], hi: a[1], i, ad: t.bedenler[i].ad } : null)).filter(Boolean);
  if (dolu.length < 2) return '';
  const lo = Math.floor((Math.min(dolu[0].lo, r.deger) - 2) / 5) * 5;
  const hi = Math.ceil((Math.max(dolu.at(-1).hi, r.deger) + 2) / 5) * 5;
  const yuzde = (v) => Math.round(((v - lo) / (hi - lo)) * 1000) / 10;
  const komsu = r.arada ? [r.arada.kucuk, r.arada.buyuk].filter((x) => x !== r.beden) : [];
  // Beden adları şeridin üstünde (iğneyle çakışmasın): yalnız seçili beden ve arada kalınan komşu; sığmayan ölçüde en yakın uç
  const siniflar = dolu.map((d) => {
    const g = yuzde(d.hi) - yuzde(d.lo);
    const yakin = r.durum === 'yok' ? d.i === (r.yon === 'kucuk' ? dolu[0].i : dolu.at(-1).i) : false;
    return r.durum !== 'yok' && d.i === r.i ? 'sec' : komsu.includes(d.ad) ? 'komsu' : !yakin || g < Math.max(9, d.ad.length * 2.6) ? 'dar' : '';
  });
  const dilimler = dolu.map((d, k) => `<i class="bm-dilim ${siniflar[k]}" style="left:${yuzde(d.lo)}%;width:${Math.round((yuzde(d.hi) - yuzde(d.lo)) * 10) / 10}%"></i>`).join('');
  // Yan yana iki ad (seçili beden ve komşusu) birbirine sığmıyorsa sınırın iki yanına yaslanır: "XXL (56)" ile "3XL (58)" üst üste binmez
  const orta = (d) => (yuzde(d.lo) + yuzde(d.hi)) / 2, gorunen = dolu.filter((d, k) => siniflar[k] !== 'dar').sort((x, y) => orta(x) - orta(y));
  const sikisik = gorunen.length === 2 && orta(gorunen[1]) - orta(gorunen[0]) < (gorunen[0].ad.length + gorunen[1].ad.length) * 1.7;
  const sinir = sikisik ? Math.round(Math.max(26, Math.min(74, yuzde(gorunen[0].hi))) * 10) / 10 : 0;
  const adlar = dolu.map((d, k) => { if (siniflar[k] === 'dar') return ''; const sol = d === gorunen[0];
    return sikisik ? `<span class="${siniflar[k]} ${sol ? 'sola' : 'saga'}" style="${sol ? `right:${Math.round((100 - sinir) * 10) / 10}%` : `left:${sinir}%`}">${esc(d.ad)}</span>` : `<span class="${siniflar[k]}" style="left:${Math.round(orta(d) * 10) / 10}%">${esc(d.ad)}</span>`; }).join('');
  const n = Math.max(0, Math.min(100, yuzde(r.deger)));
  const senStil = n > 84 ? 'right:0' : n < 16 ? 'left:0' : `left:${n}%;transform:translateX(-50%)`;
  const etiket = `${OLCU_AD[r.olcu].replace(/^./, (c) => c.toLocaleUpperCase('tr'))} ${ondalik(r.deger)} cm; ${dolu.map((d) => `${d.ad} ${ondalik(d.lo)}–${ondalik(d.hi)}`).join(', ')}`;
  return `<div class="bm-mezura${r.durum === 'yok' ? ' disarida' : ''}" role="img" aria-label="${esc(etiket)}" style="--cm:${Math.round(10000 / (hi - lo)) / 100}%">
    <div class="bm-adlar" aria-hidden="true">${adlar}</div>
    <div class="bm-serit">${dilimler}<b class="bm-igne" style="left:${n}%"></b></div>
    <div class="bm-olcek" aria-hidden="true"><span class="bm-sen" style="${senStil}">sen ${r.tahminiOlcu ? '≈' : ''}${ondalik(r.deger)}</span></div>
  </div>`;
}
// Kalıp ve kumaş tercihi: tek satırlık özet, dokununca açılır (asistan yeniden çizilince açık kalır)
function tercihHtml(t, kalip, kumas, acik) {
  const kAd = (KALIPLAR.find((k) => k.id === kalip)?.ad || 'Normal');
  const mAd = (KUMASLAR.find((k) => k.id === kumas)?.ad || 'Bilmiyorum').toLocaleLowerCase('tr');
  return `<details class="bc-tercih" data-tercih ${acik ? 'open' : ''}>
    <summary><span class="bc-tercih-ad">Kalıp ve kumaş</span><b>${esc(kAd)}, ${esc(mAd)}</b>${ikon('sag', 'k')}</summary>
    <div class="beden-secim"><span class="ikincil kucuk">Kalıp tercihi (${t.kisa.toLocaleLowerCase('tr')})</span>
      <div class="cip-sira">${KALIPLAR.map((k) => `<button class="cip" data-kalip="${k.id}" aria-pressed="${k.id === kalip}">${k.ad}</button>`).join('')}</div></div>
    <div class="beden-secim"><span class="ikincil kucuk">Kumaş</span>
      <div class="cip-sira" aria-label="Kumaş esnekliği">${KUMASLAR.map((k) => `<button class="cip" data-kumas="${k.id}" aria-pressed="${k.id === kumas}">${k.ad}</button>`).join('')}</div></div>
  </details>`;
}
// Hiç ölçü yokken kart ve boş tablo yerine: tablosu hazır markalar (yalnız ad tipografisi)
function hazirMarkalar(liste, t) {
  const adlar = [...new Set(liste.map((x) => x.marka))].sort((a, b) => a.localeCompare(b, 'tr'));
  if (!adlar.length) return '';
  return `<section class="bm-hazir" data-hazir-markalar><p class="bolum-baslik">${adlar.length} markada ${t.kisa.toLocaleLowerCase('tr')} tablosu hazır</p>
    <div class="bm-bulut">${adlar.map((m) => `<span class="bm-ad">${monogram(m)}${esc(m)}</span>`).join('')}</div>
    <p class="ikincil kucuk">Ölçün girilince her birinde bedenini söylerim.</p></section>`;
}

// ---------- Beden asistanı ----------
// Asistanın içeriği (saf: durum + seçili tür + arama → HTML; testlenir). Sıra: tür → ölçü durumu → "Bu ürüne bak" →
// markalarda bedenin (kalıp ve kumaş tek satır) → ölçülerim. Sonuç ilk ekranda; girişler aşağıda.
export function asistanHtml(s, secTur, ara = '', { tercihAcik = false } = {}) {
  const a = ayar(s);
  const { olcu, tarih } = olculer(s);
  const t = turBul(secTur);
  const kalip = a.kalipTur[secTur] || a.kalip;
  const kumas = a.kumasTur[secTur] || 'bilmiyorum';
  const yas = olcuYasi(tarih, secTur, anahtar(), cins(s));
  const liste = tumTablolar(s).filter((x) => x.tur === secTur && x.cins === cins(s));
  const q = ara.trim().toLocaleLowerCase('tr');
  const favs = favoriler(s);
  // Tamamlanma yalnız gerçek ölçüleri sayar: pantolon beli yoksa doğal bel onun yerine geçmez (denetim 7)
  const tm = olcuTamamlik(secTur, olcu);
  // Pantolon beli yokken ekranda tek çağrı: ölçü yaşı kartı ve şeridin "Şimdi ölç" düğmesi gizlenir (çapraz inceleme 3);
  // kalçayla öneri veren tablolar (Nike, Adidas) kart ve tabloda kalır, öbürleri gösterilmez
  // "Bedenimi bul" tahmini pantolon belini doldurduysa ölçüm çağrısı çıkmaz (sonuç kartlarda "tahmini" işaretli)
  const tah = olculerTahminli(s);
  const pantolonBekler = ALT_GIYIM.includes(secTur) && tah.olcu.pantolonBel == null;
  const bulGir = bulGirisiGerekli(s, secTur);
  const bulVar = !!a.bul && t.birincil.some((m) => tah.tahmini.includes(m));
  const sonuclar = new Map(liste.map((x) => [x, oner(x, s)]));
  const gosterilir = (x) => !pantolonBekler || sonuclar.get(x).durum !== 'olcuYok';
  const kartlar = (q ? liste.filter((x) => x.marka.toLocaleLowerCase('tr').includes(q)) : liste.filter((x) => favs.includes(x.marka)))
    .filter(gosterilir).sort((x, y) => favs.indexOf(x.marka) - favs.indexOf(y.marka));
  const satirlar = liste.filter(gosterilir).sort((x, y) => x.marka.localeCompare(y.marka, 'tr'));
  const hepsiTahmini = satirlar.length > 0 && satirlar.every((x) => sonuclar.get(x).tahmini);
  // Z6-F5: kartlardaki takvim satırı için projeksiyon ve trend hızı bir kez hesaplanır
  const baglam = TAKVIM_TURLERI.includes(secTur) && kartlar.some((x) => !sonuclar.get(x).tahmini) ? takvimBaglami(s) : null;
  // Bu türde hiçbir tabloya ölçü yetmiyorsa (yeni kullanıcı): kart ve boş tablo yerine hazır markalar
  const olcuBekler = !q && liste.length > 0 && liste.every((x) => sonuclar.get(x).durum === 'olcuYok');
  const tl = t.kisa.toLocaleLowerCase('tr');
  const ilk = kartlar.map((x) => ({ x, r: sonuclar.get(x) })).find((y) => y.r.beden && !['yok', 'olcuYok'].includes(y.r.durum));
  return `
      ${giysiSahnesi(secTur, ilk?.r.beden, ilk?.x.marka)}
      <div class="cip-sira bc-turler" role="tablist" aria-label="Giysi türü" data-tur-cipleri>${TURLER.map((x) => `<button class="cip" data-tur-sec="${x.id}" aria-pressed="${x.id === secTur}">${x.kisa}</button>`).join('')}</div>
      ${yas != null && yas > TAZE_GUN && !pantolonBekler ? kocKarti({ seviye: 'dikkat', simge: 'olcu', ust: 'Ölçü', baslik: 'Önce ölçülerini güncelle', kompakt: true,
        metin: `Ölçülerin <b>${yas} gün</b> önce alınmış. Kilo verdikçe beden değişir; eski ölçüyle öneri bir beden büyük çıkabilir.`,
        eylemler: [{ ad: 'Ölç', birincil: true, attr: `data-olcu-al="${t.birincil[0]}"` }] }) : ''}
      ${olcuSeridi(t, tm, pantolonBekler)}
      ${bulGir ? bulGirisi() : bulVar ? bulDurumu() : ''}
      <div class="pl-kutular">${urunBakGirisi()}${sohbetGirisi()}</div>
      ${pantolonBekler ? pantolonCagrisi() : ''}
      ${olcuBekler ? hazirMarkalar(liste, t) : `
      <section class="bm-bolum" data-marka-kartlari>
        <label class="bm-ara">${ikon('ara', 'k')}<input class="girdi" type="search" data-ara placeholder="Marka ara: Zara, Mango, Koton…" aria-label="Marka ara" value="${esc(ara)}"></label>
        ${tercihHtml(t, kalip, kumas, tercihAcik)}
        ${pantolonBekler && !kartlar.length ? '' : `<div class="yigin bm-kartlar">${kartlar.length ? kartlar.map((x) => kartHtml(x, s, sonuclar.get(x), sonuclar.get(x).tahmini ? null : turTakvimi(s, x, sonuclar.get(x), olcu, { baglam }))).join('') : `<div class="bos-durum">${q ? `“${esc(ara)}” için ${tl} tablosu yok. Aşağıdan kendi tablonu ekleyebilirsin.` : 'Favori markan yok: listeden yıldızla seç.'}</div>`}</div>`}
      </section>
      ${satirlar.length ? `<section class="bm-tum" data-tum-markalar><p class="bolum-baslik">Tüm markalarda bedenim, ${tl}${hepsiTahmini ? ' <span class="rozet bb-tahmini" data-tahmini-rozet>Tahmini</span>' : ''}</p>
        <div class="beden-tablo">
        ${satirlar.map((x) => { const r = sonuclar.get(x); return `<div class="bt-kutu${r.durum === 'yok' ? ' yok' : ''}${favs.includes(x.marka) ? ' favori' : ''}">
          <button type="button" class="bm-marka" data-marka-ac="${esc(x.marka)}"><span class="bm-marka-ad">${esc(x.marka)}</span><b>${esc(bedenYaz(r))}</b>
          <small>${[r.aralik ? `${ondalik(r.aralik[0])}–${ondalik(r.aralik[1])}` : r.durum === 'yok' ? 'sığmıyor' : '', r.durum === 'arada' ? 'arada' : '', r.tahmini && !hepsiTahmini ? 'tahmini' : '', x.dogrulandi ? '' : 'yaklaşık'].filter(Boolean).map((y) => `<span>${y}</span>`).join('')}</small></button>
          <button class="ikon-dugme yildiz-dugme" data-favori="${esc(x.marka)}" aria-pressed="${favs.includes(x.marka)}" aria-label="${esc(x.marka)} favori">${ikon('yildiz', 'k')}</button></div>`; }).join('')}
        </div></section>` : ''}`}
      <section class="bc-olculer"><p class="bolum-baslik">Vücut ölçülerim</p>
        <div class="beden-olculer">${OLCU_SIRA.map((m) => `<button class="beden-olcu ${olcu[m] == null ? 'bos' : ''}" data-olcu-al="${m}"><span>${OLCU_AD[m].replace(/^./, (c) => c.toLocaleUpperCase('tr'))}</span>${olcu[m] != null ? `<b>${ondalik(olcu[m])}</b>` : BOS_OLCU}</button>`).join('')}</div></section>
      ${giysiBolumu(s)}
      <button class="dugme ikincil-d tam bc-tablo-ekle" data-tablo-ekle>${ikon('kalem', 'k')} Kendi tablonu ekle</button>
      <p class="ikincil kucuk bc-uyari">${ikon('bilgi', 'k')} ${UYARI}</p>`;
}

export function bedenAsistaniAc({ tur = 'ust', marka = '' } = {}) {
  let secTur = tur;
  let ara = marka;
  let tercihAcik = false;
  const { sayfa } = sayfaAc({ baslik: 'Beden asistanı', sinif: 'tam-boy beden-sayfa as as-beden', icerik: '<div class="yigin" data-b></div>' });
  const kok = sayfa.querySelector('[data-b]');
  const ciz = () => {
    kok.innerHTML = asistanHtml(store.get(), secTur, ara, { tercihAcik });
    solmaBagla(kok.querySelector('[data-tur-cipleri]'), secTur);
  };
  // "Kalıp ve kumaş" açık/kapalı durumu yeniden çizimde korunur (toggle kabarmaz: yakalama evresinde dinlenir)
  kok.addEventListener('toggle', (e) => { if (e.target.matches?.('[data-tercih]')) tercihAcik = e.target.open; }, true);

  kok.addEventListener('input', (e) => { if (e.target.matches('[data-ara]')) { ara = e.target.value; const yer = e.target.selectionStart; ciz(); const g = kok.querySelector('[data-ara]'); g.focus(); g.setSelectionRange(yer, yer); } });
  kok.addEventListener('click', (e) => {
    const x = (sec) => e.target.closest(sec);
    if (x('[data-tur-sec]')) { secTur = x('[data-tur-sec]').dataset.turSec; ciz(); return; }
    if (x('[data-bedenimi-bul]')) { bedenimiBulAc({ tur: secTur }); return; }
    if (x('[data-sohbet-ac]')) { bedenSohbetiAc(); return; }
    if (x('[data-kalip]')) { const k = x('[data-kalip]').dataset.kalip; ayarGuncelle((a) => { a.kalipTur = { ...a.kalipTur, [secTur]: k }; }); ciz(); return; }
    if (x('[data-kumas]')) { const k = x('[data-kumas]').dataset.kumas; ayarGuncelle((a) => { a.kumasTur = { ...a.kumasTur, [secTur]: k }; }); ciz(); return; }
    if (x('[data-favori]')) {
      const m = x('[data-favori]').dataset.favori;
      ayarGuncelle((a) => { const l = a.favoriler.length ? a.favoriler : favoriler(); a.favoriler = l.includes(m) ? l.filter((y) => y !== m) : [...l, m]; });
      titret(10); ciz(); return;
    }
    if (x('[data-marka-ac]')) { ara = x('[data-marka-ac]').dataset.markaAc; ciz(); kok.closest('.sayfa-govde')?.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (x('[data-his]')) {
      const b = x('[data-his]');
      ayarGuncelle((a) => { a.geribildirim = [...a.geribildirim, { marka: b.dataset.marka, tur: b.dataset.tur, beden: b.dataset.beden, his: b.dataset.his, t: anahtar() }].slice(-60); });
      titret(15);
      bildir(b.dataset.his === 'tam' ? 'Not edildi: tam oturuyor' : `Not edildi: ${bulunmaEki(b.dataset.marka)} sonraki öneri ${b.dataset.his === 'dar' ? 'bir tık büyük' : 'bir tık küçük'} olacak`);
      ciz(); return;
    }
    if (x('[data-beden-kaynak]')) {
      const t = tumTablolar().find((y) => y.id === x('[data-beden-kaynak]').dataset.bedenKaynak);
      if (t) kaynakAc(t, oner(t), olcuYasi(olculer().tarih, t.tur, anahtar(), cins()), () => tabloDuzenleAc(t, ciz));
      return;
    }
    if (x('[data-takvim-ac]')) { const b = x('[data-takvim-ac]'); bedenTakvimiAc({ tur: b.dataset.takvimAc, marka: b.dataset.marka }); return; }
    if (x('[data-tablo-ekle]')) { tabloDuzenleAc({ id: null, marka: ara.trim(), tur: secTur, cins: cins(), bedenler: [] }, ciz); return; }
    if (x('[data-giysi-al]')) { giysiOlcuAc(x('[data-giysi-al]').dataset.giysiAl); return; }
    // Z6-F4: "Bu ürüne bak" ve Referans kıyafetlerim (ekranlar tembel yüklenir)
    if (x('[data-urune-bak]')) { urunBakAc(secTur); return; }
    if (x('[data-ref-ekle]')) { import('./bedenUrunEkran.js').then((m) => m.referansEkleAc({ grup: ubGrup(secTur) })); return; }
    if (x('[data-ref-sil]')) { referansSilOnay(x('[data-ref-sil]').dataset.refSil); return; }
    if (x('[data-olcu-al]')) { const id = x('[data-olcu-al]').dataset.olcuAl; import('./views/vucut.js').then((m) => m.bolgeAc(id)); }
  });
  // Ölçü girilince (bolgeAc kapanınca) yeniden çiz
  const dinle = store.dinle(() => { if (sayfa.isConnected) ciz(); else dinle(); });
  ciz();
}

// ---------- Z6-F1: "Ölçülerim %N tamam" şeridi ve Giysi ölçülerim ----------
// Şerit yalnız seçili türün şart ölçülerini sayar (BEDEN2 §2); eksik varsa ilkini ölçtüren düğme.
function olcuSeridi(t, tm, dugmesiz = false) {
  return `<div class="olcu-serit" data-olcu-tamam="${tm.yuzde}">
    <div class="satir arasi"><span>Ölçülerim, ${esc(t.kisa.toLocaleLowerCase('tr'))}</span><b>%${tm.yuzde} tamam</b></div>
    <span class="os-mezura" aria-hidden="true"><i style="width:${Math.max(6, tm.yuzde)}%"></i></span>
    ${tm.eksik.length ? `<div class="satir arasi olcu-serit-eksik"><span class="kucuk ikincil">Eksik: ${tm.eksik.map((m) => OLCU_AD[m]).join(', ')}</span>${dugmesiz ? '' : `<button class="dugme kucuk-d" data-olcu-al="${tm.eksik[0]}">Şimdi ölç</button>`}</div>` : ''}
  </div>`;
}
// Giysi ölçülerim: omuz genişliği, kol boyu, dış bacak (s.giysiOlcu) + Ölçüm'deki uyluk ve pazu (tek kaynak)
// Alt pencerede tek satır (≤ 60 karakter, K8); uzun hâli "Nasıl ölçülür?" kartlarında (koordinatör kararları 4, F1 a).
const GIYSI_TARIF = {
  omuzGenisligi: {
    kisa: 'Sırttan, bir omuz ucundan diğerine',
    kartlar: [['Bir omuz ucundan ötekine', 'Sırttan, bir omuz kemiği ucundan diğerine, sırt eğrisini izleyerek.'],
      ['Gömleğin dikişi de söyler', 'Başka biri ölçsün; tek başınaysan iyi oturan gömleğin omuz dikişleri arasını ölç.']],
  },
  kolBoyu: {
    kisa: 'Omuz ucundan, bükük dirsekten bileğe',
    kartlar: [['Dirseğin üstünden bileğe', 'Omuz ucundan, hafif bükük dirsek üzerinden bilek kemiğine.'],
      ['Dirseğini hafifçe bük', 'Düz kolla ölçme; dirsek hafif bükük olsun.']],
  },
  disBacak: {
    kisa: 'Yandan, pantolon belinden yere kadar',
    kartlar: [['Kemerden yere, yandan', 'Yandan, pantolon belinden (kemerin oturduğu yer) yere kadar.'],
      ['Başlangıç kemerin yeri', 'Doğal belden başlama; kemerin oturduğu yerden ölç.']],
  },
};
async function giysiNasilAc(id, ad) {
  // Yükleme başarısızsa (ör. çevrimdışı ilk açılış) kısa yönerge yeterli; yakalanmamış hata bırakma (çapraz inceleme)
  const m = await Promise.all([import('./hikaye.js'), import('./hikayeCizim.js')]).catch(() => null);
  if (!m) return;
  // Anlatım cilası: her kartın kendi çizimi (nereden nereye; sık hata ya da ipucu), hikayeCizim.giysiCizim
  const [{ hikayeAc }, { giysiCizim }] = m;
  hikayeAc({ konu: `${ad} nasıl ölçülür`, kartlar: GIYSI_TARIF[id].kartlar.map(([baslik, metin], n) => ({ gorsel: giysiCizim(id, n), baslik, metin })) });
}
// Yatay kayan çip satırı: görünmeyen çip olan kenarda 24 px solma (kesik çip taşma gibi okunmasın).
// Seçili çip sağda kalıyorsa en az kaydırmayla, solma payı bırakarak görünür yapılır.
function solmaBagla(el, secili) {
  if (!el) return;
  const guncelle = () => {
    el.classList.toggle('solma', el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    el.classList.toggle('solma-sol', el.scrollLeft > 1);
  };
  el.addEventListener('scroll', guncelle, { passive: true });
  // Döndürme ya da geç yüklenen yazı tipi genişliği değiştirirse solma yeniden hesaplanır (çapraz inceleme)
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(() => (el.isConnected ? guncelle() : ro.disconnect())); ro.observe(el); }
  const sec = el.querySelector(`[data-tur-sec="${secili}"]`);
  const tasma = sec ? sec.getBoundingClientRect().right - el.getBoundingClientRect().right + 28 : 0;
  if (tasma > 0) el.scrollLeft = tasma;
  guncelle();
}
function giysiBolumu(s) {
  const g = sonGiysi(s);
  const dugme = (id, ad, attr) => `<button class="beden-olcu ${g[id] ? '' : 'bos'}" ${attr}><span>${ad}</span>${g[id] ? `<b>${ondalik(g[id].deger)}</b>` : BOS_OLCU}</button>`;
  return `<section class="giysi-olculer"><p class="bolum-baslik">Giysi ölçülerim <span class="kucuk ikincil">cm</span></p>
    <div class="beden-olculer">${GIYSI_ALANLARI.map((a) => dugme(a.id, a.ad, `data-giysi-al="${a.id}"`)).join('')}
      ${dugme('uyluk', 'Uyluk', `data-olcu-al="${ORTAK_ALANLAR.uyluk}"`)}${dugme('pazu', 'Pazu', `data-olcu-al="${ORTAK_ALANLAR.pazu}"`)}</div>
    ${referansBolumu(s)}</section>`;
}

// ---------- Z6-F4: "Bu ürüne bak" girişi ve Referans kıyafetlerim ----------
// Beden asistanı sohbeti girişi (BEDEN_SOHBET.md §2): asistanın en üstünde; ekran tembel yüklenir
export const sohbetGirisi = () => `<button type="button" class="pl-kutu-d rk" style="--r1:#7CC4FF;--r2:#2F7FEA" data-sohbet-ac>${simgeGlif('yardim', 32)}<b>Asistana sor</b><span>“Zara'da bedenim ne?” gibi yaz</span></button>`;
export function bedenSohbetiAc(secenek = {}) {
  return import('./mebraTop.js').then((m) => m.sohbetiAc(secenek));
}
const urunBakGirisi = () => `<button type="button" class="pl-kutu-d rk" style="--r1:#FF9A76;--r2:#F2553A" data-urune-bak>${simgeGlif('canta', 32)}<b>Bu ürüne bak</b><span>Ürünün ölçüsüyle bedenini bul</span></button>`;
// Asistanın sahnesi: seçili giysi büyük, üstünde ilk markadaki beden yazılı (veri kartlardaki sonuçla aynı)
const GIYSI_YOL = {
  ust: ['M80 16 34 38 12 94l36 13 10-20v93q62 12 124 0V87l10 20 36-13-22-56-46-22q-40 28-80 0Z', 'M80 16q40 28 80 0l-9-4q-31 17-62 0Z'],
  alt: ['M66 10h108l22 172h-54L120 76l-22 106H44Z', 'M66 10h108l2 15H64Z'],
};
const altMi = (tur) => ['pantolon', 'jean'].includes(tur);
export function giysiSahnesi(tur, beden = '', marka = '') {
  const [g, d] = GIYSI_YOL[altMi(tur) ? 'alt' : 'ust'], u = String(beden).length;
  const ek = tur === 'gomlek' ? '<path class="ek" d="M120 34v154M98 22l22 22 22-22"/>' : tur === 'dis' || tur === 'takim' ? '<path class="ek" d="M120 78v110M88 18l32 60 32-60"/>' : altMi(tur) ? '<path class="ek" d="M120 26v28M74 28q2 20-10 26M166 28q-2 20 10 26"/>' : '';
  return `<div class="gs-sahne" aria-hidden="true"><svg viewBox="0 0 240 196"><path class="govde" d="${g}"/><path class="yaka" d="${d}"/>${ek}</svg>${beden ? `<p class="${altMi(tur) ? 'alt' : ''}"><b class="u${Math.min(6, u)}">${esc(beden)}</b><span>${esc(marka)}</span></p>` : ''}</div>`;
}
// "Bu ürüne bak" alt sayfası (asistan ve hızlı menü aynı yoldan açar; ekran tembel yüklenir)
export function urunBakAc(tur = 'ust') {
  return import('./bedenUrunEkran.js').then((m) => m.urunBakAc({ tur, baglam: urunBaglami }));
}
// Giysi çizgisi (referans kıyafet satırı): düz serilmiş tişört ya da pantolon
export const GIYSI_SVG = {
  ust: '<svg class="bm-giysi" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 3.5 4 6l1.9 3.6 2.1-1V20.5h8V8.6l2.1 1L20 6l-4.6-2.5c-.6 1.3-1.9 2.1-3.4 2.1s-2.8-.8-3.4-2.1Z"/></svg>',
  pantolon: '<svg class="bm-giysi" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10l1.2 17h-4.4L12 10.2 10.2 20.5H5.8Z"/><path d="M7 6.5h10"/></svg>',
};
// Giysi ölçülerim altında liste; ekleme 4 sayı + ad (bedenUrunEkran.referansEkleAc)
export function referansBolumu(s = store.get()) {
  const l = referanslar(s);
  const TUR_AD = { ust: 'Üst', pantolon: 'Pantolon' };
  return `<div class="ref-kiyafetler" data-ref-liste><p class="bolum-baslik">Referans kıyafetlerim</p>
    ${l.length ? `<div class="bm-ref-liste">${l.map((r) => `<div class="bm-ref">${GIYSI_SVG[r.tur] || GIYSI_SVG.ust}<span class="esnek"><b>${esc(r.ad)}</b><span>${TUR_AD[r.tur]}: ${esc(referansOzet(r))}</span></span><button type="button" class="ikon-dugme" data-ref-sil="${esc(r.id)}" aria-label="${esc(r.ad)} sil">${ikon('sil', 'k')}</button></div>`).join('')}</div>`
      : `<div class="bm-ref-bos">${GIYSI_SVG.ust}<p class="ikincil kucuk">Sevdiğin kıyafeti ölç; yeni ürünü onunla karşılaştırırım.</p></div>`}
    <button type="button" class="dugme ikincil-d tam bm-ref-ekle" data-ref-ekle>${ikon('arti', 'k')} Kıyafet ekle</button></div>`;
}
async function referansSilOnay(id) {
  const r = referanslar(store.get()).find((x) => x.id === id);
  if (!r || !(await onayla(`${r.ad} listeden silinsin mi?`, { evet: 'Sil' }))) return;
  store.guncelle((s) => referansSil(s, id));
}
// "Bu ürüne bak" için vücut ölçüleri ve türün kalıp/kumaş tercihi (ekran bedenEkran'ı içe aktarmaz)
// Vücut ölçüsü eksikse "Bedenimi bul" tahmini kullanılır; tahmini ölçü adları sonuçta "tahmini" işaretine gider
function urunBaglami(grup) {
  const a = ayar();
  const { olcu, tahmini } = olculerTahminli();
  return { vucut: olcu, tahmini, kalip: a.kalipTur[grup] || a.kalip, esnek: (a.kumasTur[grup] || 'bilmiyorum') === 'esnek' };
}
export function giysiOlcuAc(id) {
  const a = GIYSI_ALANLARI.find((x) => x.id === id);
  if (!a) return;
  const ciz = () => {
    const l = store.get().giysiOlcu?.[id] || [];
    return `<div class="giysi-tarif"><p class="ikincil kucuk">${GIYSI_TARIF[id].kisa}</p><button type="button" class="metin-dugme" data-giysi-nasil>Nasıl ölçülür?</button></div>
      <div class="girdi-birim"><input class="girdi buyuk" inputmode="decimal" data-giysi-deger placeholder="${l.length ? ondalik(l.at(-1).deger) : ondalik((a.aralik[0] + a.aralik[1]) / 2)}" aria-label="${esc(a.ad)} (cm)"><span>cm</span></div>
      ${tarihAlani({ deger: anahtar(), max: anahtar() })}
      <button class="dugme tam" data-giysi-kaydet>Kaydet</button>
      ${l.length ? `<div><p class="bolum-baslik">Geçmiş</p><div class="liste">${[...l].reverse().map((x) => `<div class="liste-ogesi"><span class="esnek"><b>${ondalik(x.deger)} cm</b><span>${tarihYaz(x.t)}</span></span><button class="ikon-dugme" data-giysi-sil="${x.t}" aria-label="Sil">${ikon('sil', 'k')}</button></div>`).join('')}</div></div>` : ''}`;
  };
  const { sayfa, kapat } = sayfaAc({ baslik: a.ad, sinif: 'as as-beden giysi-sayfa', icerik: `<div class="yigin" data-giysi-govde>${ciz()}</div>` });
  const govde = sayfa.querySelector('[data-giysi-govde]');
  sayfa.addEventListener('click', (e) => {
    if (e.target.closest('[data-giysi-nasil]')) { giysiNasilAc(id, a.ad); return; }
    const sil = e.target.closest('[data-giysi-sil]');
    if (sil) { store.guncelle((s) => giysiSil(s, id, sil.dataset.giysiSil)); govde.innerHTML = ciz(); return; }
    if (!e.target.closest('[data-giysi-kaydet]')) return;
    const d = okuSayi(sayfa.querySelector('[data-giysi-deger]').value);
    const t = sayfa.querySelector('[data-t]').value || anahtar();
    let tamam = false;
    store.guncelle((s) => { tamam = giysiKaydet(s, id, d, t); });
    if (!tamam) { bildir(`${a.ad} ${a.aralik[0]}–${a.aralik[1]} cm arasında olmalı`); return; }
    titret(10);
    bildir(`${a.ad} ${ondalik(d)} cm kaydedildi`);
    kapat();
  });
}

// Takvimsiz türlerde (gömlek, dış giyim, takım) yalnız kalan cm satırı
function takvimsiz(t, r, olcu) {
  const h = sonrakiHedef(t, r, olcu);
  return h && { tur: t.tur, marka: t.marka, simdiki: r.beden, arada: !!r.arada, hedef: h, durum: h.kalan <= 0 ? 'sinirda' : 'gizli', neden: 'takvimsiz' };
}
// tk: Z6-F5 takvimi (bedenTakvimEkran.turTakvimi); verilmezse burada hesaplanır
export function kartHtml(t, s = store.get(), r = oner(t, s), tk = undefined) {
  const { olcu } = olculerTahminli(s);
  const sapma = sapmaHesapla(ayar(s).geribildirim, t.marka, t.tur);
  let govde;
  if (r.durum === 'olcuYok') govde = `<button type="button" class="bm-olc" data-olcu-al="${r.eksik[0]}">${ikon('mezura', 'k')}<span>Bedenin için ${esc(eksikCagri(r))}</span>${ikon('sag', 'k')}</button>`;
  else if (r.durum === 'yok') {
    const alt = alternatifler(tumTablolar(s), t.tur, olcu, cins(s), t.marka).slice(0, 3);
    govde = `<div class="beden-sonuc"><span class="beden-dev yok">Yok</span><div class="bm-neden"><b>Bu markada bedenin yok</b><p class="ikincil kucuk">${esc(r.aciklama)}.</p></div></div>
      ${mezuraHtml(t, r)}
      ${alt.length ? `<div class="bm-alternatif"><span class="kucuk ikincil">Şunlara bak</span><div class="cip-sira sarili">${alt.map((a) => `<button type="button" class="cip" data-marka-ac="${esc(a.t.marka)}">${esc(a.t.marka)} <b>${esc(a.o.beden)}</b></button>`).join('')}</div></div>` : ''}`;
  } else {
    const fark = olcuFarki(t, s, r);
    // Bir alt bedene kalan tek satır, tek kaynak (bedenTakvimEkran.sonrakiHedef): takvim türlerinde tarihle birlikte
    // Tahmini sonuçta takvim ve kalan cm satırı yok (ölçü geçmişi değil, boy ve kilodan tahmin)
    const tkx = r.tahmini ? null : TAKVIM_TURLERI.includes(t.tur) ? (tk === undefined ? turTakvimi(s, t, r, olcu) : tk) : takvimsiz(t, r, olcu);
    // İki beden arasıysa: hangisi oturur, hangisi rahat (kumaş ve kalıp tercihiyle seçilen önde)
    const arada = r.arada && !r.arada.yok
      ? `<div class="bm-arada"><span class="kucuk ikincil">İki beden arasındasın</span><span class="bm-secenek${r.beden === r.arada.kucuk ? ' sec' : ''}"><b>${esc(r.arada.kucuk)}</b> oturan</span><span class="bm-secenek${r.beden === r.arada.buyuk ? ' sec' : ''}"><b>${esc(r.arada.buyuk)}</b> rahat</span></div>` : '';
    govde = `<div class="beden-sonuc"><span class="beden-dev${r.beden.length > 4 ? ' uzun' : ''}">${esc(r.beden)}</span><div class="bm-neden">
        <p>${esc(r.aciklama)}${r.uzunluk ? `, boy ${esc(r.uzunluk)}` : ''}</p>
        ${r.kalcayaGore ? `<p class="kucuk ikincil" data-kalcaya-gore>${KALCAYA_GORE} <button type="button" class="metin-dugme" data-olcu-al="pantolonBel">Pantolon belini ölç</button></p>` : ''}
        ${r.tahmini ? `<p class="kucuk ikincil" data-beden-tahmini>${TAHMIN_NOTU} <button type="button" class="metin-dugme" data-olcu-al="${esc(r.olcu)}">Ölç</button></p>` : ''}
        ${fark ? `<p class="kucuk bm-fark" data-olcu-farki>${ikon('mezura', 'k')}<span>${esc(farkMetni(fark))}</span></p>` : ''}
      </div></div>
      ${mezuraHtml(t, r)}
      ${arada}
      ${r.notlar.length || sapma ? `<div class="bm-notlar">${r.notlar.map((n) => `<p class="kucuk ikincil">${esc(n)}</p>`).join('')}
        ${sapma ? `<p class="kucuk ikincil">Geri bildirimlerine göre ${sapma > 0 ? '+' : ''}${ondalik(sapma)} cm kaydırıldı.</p>` : ''}</div>` : ''}
      ${kartSatiri(tkx, t)}
      <div class="beden-his"><span class="kucuk ikincil">${esc(r.beden)} aldım, nasıl oldu?</span><div class="bolumlu kucuk-b" role="group" aria-label="${esc(r.beden)} nasıl oldu">${['dar', 'tam', 'bol'].map((h) => `<button type="button" class="cip" data-his="${h}" data-marka="${esc(t.marka)}" data-tur="${t.tur}" data-beden="${esc(r.beden)}">${{ dar: 'Dar', tam: 'Tam', bol: 'Bol' }[h]}</button>`).join('')}</div></div>`;
  }
  return `<article class="kart duz beden-k">
    <header class="bm-bas">${monogram(t.marka)}<h3>${esc(t.marka)}</h3>${t.ozel || t.dogrulandi ? `<span class="bm-etiket">${t.ozel ? 'Kendi tablon' : 'Resmî tablo'}</span>` : ''}</header>
    ${govde}
    <p class="beden-meta">${r.guven ? `<span class="rozet ${GUVEN_SINIF[r.guven]}">${GUVEN_AD[r.guven]}</span>` : '<span class="kucuk ikincil">Kaynak</span>'}${r.tahmini ? '<span class="rozet bb-tahmini" data-tahmini-rozet>Tahmini</span>' : ''}<button type="button" class="soru" data-beden-kaynak="${esc(t.id)}" aria-label="${esc(t.marka)} tablosunun güveni ve kaynağı">?</button></p>
  </article>`;
}

// ---------- Kendi tablonu ekle / düzelt ----------
// Sohbetten (mebraEkran) "Kendi tablonu ekle": boş tabloyla düzenleyici
export const tabloEkleAc = ({ tur = 'ust', marka = '' } = {}, sonra = () => {}) => tabloDuzenleAc({ id: null, marka, tur, cins: cins(), bedenler: [] }, sonra);
function tabloDuzenleAc(t0, sonra) {
  const t = JSON.parse(JSON.stringify(t0));
  const tur = () => turBul(t.tur);
  const sutunlar = () => [...new Set([...(t.birincil || tur().birincil), ...tur().ikincil])].map((m) => (m === 'pantolonBel' ? 'bel' : m)).filter((m) => m !== 'icBacak');
  if (!t.bedenler.length) t.bedenler = [{ ad: '' }, { ad: '' }, { ad: '' }];
  const { sayfa, kapat } = sayfaAc({ baslik: t0.id ? `${t0.marka} tablosunu düzelt` : 'Kendi tablonu ekle', sinif: 'tam-boy as as-beden bt-duzen', icerik: '<div class="yigin" data-d></div>' });
  const kok = sayfa.querySelector('[data-d]');
  const ciz = () => {
    const sut = sutunlar();
    kok.innerHTML = `
      <p class="ikincil kucuk">Markanın beden rehberindeki <b>vücut ölçülerini</b> cm olarak yaz.</p>
      <div class="form-izgara">
        <div class="alan"><label>Marka</label><input class="girdi" data-marka value="${esc(t.marka || '')}" maxlength="40"></div>
        <div class="alan"><label>Giysi türü</label><select class="girdi" data-tur>${TURLER.map((x) => `<option value="${x.id}" ${x.id === t.tur ? 'selected' : ''}>${x.ad}</option>`).join('')}</select></div>
      </div>
      <div class="bt-kartlar">${t.bedenler.map((b, i) => `<div class="bt-kart rk" style="--r1:#9DB8FF;--r2:#5470F0"><div class="bt-kart-bas"><input class="girdi" data-i="${i}" data-alan="ad" value="${esc(b.ad || '')}" aria-label="${i + 1}. beden adı" placeholder="ör. XL"><button class="ikon-dugme" data-satir-sil="${i}" aria-label="${i + 1}. bedeni sil">${ikon('sil', 'k')}</button></div>
        ${sut.map((m) => `<div class="bt-kart-satir"><span>${OLCU_AD[m === 'bel' && ['pantolon', 'jean'].includes(t.tur) ? 'pantolonBel' : m].replace(/^./, (c) => c.toLocaleUpperCase('tr'))} (cm)</span><div class="aralik-giris"><input class="girdi" inputmode="decimal" data-i="${i}" data-alan="${m}" data-uc="0" value="${b[m]?.[0] ?? ''}" placeholder="en az" aria-label="${i + 1}. beden ${OLCU_AD[m]} en az"><span>–</span><input class="girdi" inputmode="decimal" data-i="${i}" data-alan="${m}" data-uc="1" value="${b[m]?.[1] ?? ''}" placeholder="en çok" aria-label="${i + 1}. beden ${OLCU_AD[m]} en çok"></div></div>`).join('')}</div>`).join('')}</div>
      <button class="pl-hap bt-ekle" data-satir-ekle>${ikon('arti', 'k')} Beden ekle</button>
      <div class="satir" style="gap:var(--b-3)">
        ${t.ozel ? `<button class="dugme tehlike" data-tablo-sil>${ikon('sil', 'k')} Sil</button>` : ''}
        <button class="dugme esnek" data-kaydet>${ikon('tamam', 'k')} Kaydet</button>
      </div>
      <p class="ikincil kucuk">Bedenleri küçükten büyüğe sırala. Tablon yedeğe dahil edilir${t0.id && !t0.ozel ? '; hazır tablonun yerine geçer' : ''}.</p>`;
  };
  const oku = (el) => { const v = parseFloat(String(el.value).replace(',', '.')); return Number.isFinite(v) ? v : null; };
  kok.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-marka]')) t.marka = el.value.trim();
    else if (el.matches('[data-tur]')) { t.tur = el.value; delete t.birincil; ciz(); }
    else if (el.matches('[data-alan]')) {
      const b = t.bedenler[+el.dataset.i];
      if (el.dataset.alan === 'ad') b.ad = el.value.trim();
      else { const v = oku(el); const a = b[el.dataset.alan] || [null, null]; a[+el.dataset.uc] = v; if (a[0] != null && a[1] == null) a[1] = a[0]; b[el.dataset.alan] = a; }
    }
  });
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-satir-ekle]')) { t.bedenler.push({ ad: '' }); ciz(); return; }
    const sil = e.target.closest('[data-satir-sil]');
    if (sil) { t.bedenler.splice(+sil.dataset.satirSil, 1); ciz(); return; }
    if (e.target.closest('[data-tablo-sil]')) {
      if (!(await onayla('Bu tablo silinsin mi?', { evet: 'Sil' }))) return;
      ayarGuncelle((a) => { a.ozel = a.ozel.filter((x) => x.id !== t.id); });
      kapat(); sonra?.(); return;
    }
    if (e.target.closest('[data-kaydet]')) {
      kok.querySelectorAll('input').forEach((el) => el.dispatchEvent(new Event('change', { bubbles: true })));
      const sut = sutunlar();
      const bedenler = t.bedenler.filter((b) => b.ad && sut.some((m) => b[m]?.[0] != null))
        .map((b) => Object.fromEntries(Object.entries(b).filter(([k, v]) => k === 'ad' || (Array.isArray(v) && v[0] != null)).map(([k, v]) => [k, k === 'ad' ? v : [Math.min(v[0], v[1] ?? v[0]), Math.max(v[0], v[1] ?? v[0])]])));
      if (!t.marka) { bildir('Marka adını yaz'); return; }
      if (bedenler.length < 2) { bildir('En az iki beden ve ölçü aralığı gir'); return; }
      const yeni = { ...t, id: t.id || `ozel-${uid()}`, cins: t.cins || cins(), bedenler, ozel: true, dogrulandi: false, kaynak: 'Kendi tablon', tarih: anahtar() };
      ayarGuncelle((a) => { a.ozel = [...a.ozel.filter((x) => x.id !== yeni.id), yeni]; });
      titret(15); bildir('Tablo kaydedildi'); kapat(); sonra?.();
    }
  });
  ciz();
}

// ---------- Mağazadayım ----------
// Mağazadayım içeriği (saf; testlenir). Ölçüsü eksik tür hücresi gösterilmez; pantolon beli yoksa tek satır çağrı.
export function magazaIcerik(s = store.get()) {
  const { olcu, tahmini } = olculerTahminli(s);
  const favs = favoriler(s);
  const satir = (m) => {
    const parca = ['ust', 'gomlek', 'pantolon', 'jean'].map((tur) => {
      const t = tabloBul(m, tur, s);
      if (!t) return '';
      const r = oner(t, s);
      if (r.durum === 'olcuYok') return '';
      return `<div class="magaza-hucre ${r.durum === 'yok' ? 'yok' : ''}"><span>${turBul(tur).kisa}</span><b>${esc(bedenYaz(r))}</b>${r.durum === 'arada' && !r.arada.yok ? `<small>ya da ${esc(r.arada.kucuk === r.beden ? r.arada.buyuk : r.arada.kucuk)}</small>` : ''}</div>`;
    }).join('');
    return parca ? `<section class="magaza-marka mg-etiket"><h3>${esc(m)}</h3><div class="magaza-izgara">${parca}</div></section>` : '';
  };
  return olcu.gogus == null && olcu.bel == null
      ? `<div class="mg-bos">${simgeKutusu('olcu', 64)}<p>Önce Ölçüm sekmesinden göğüs ve bel ölçülerini gir.</p></div>`
      : `${favs.map(satir).join('') || '<div class="bos-durum">Favori markalarında tablo yok.</div>'}
        ${olcu.pantolonBel == null ? '<p class="kucuk" data-pantolon-cagri>Pantolon ve jean için önce pantolon belini ölç.</p>' : ''}
        <div class="liste">${ayrinti(`<div class="yigin"><p data-oturma-ipucu>Pantolon: ${NOT.oturma.replace(/^./, (c) => c.toLocaleLowerCase('tr'))}</p>
        <p>Ölçülerin: ${OLCU_SIRA.filter((m) => olcu[m] != null).map((m) => `${OLCU_AD[m]} ${tahmini.includes(m) ? '≈' : ''}${ondalik(olcu[m])}`).join(', ')} cm${tahmini.length ? ' (≈ boy ve kilondan tahmin)' : ''}</p>
        <p>${UYARI}</p></div>`, 'Ölçülerin ve kalıp')}</div>`;
}
export function magazaAc() {
  sayfaAc({ baslik: 'Mağazadayım', sinif: 'tam-boy magaza-sayfa as as-magaza', icerik: magazaIcerik() });
}

// ---------- Z6-F5: Beden takvimi alt sayfası ----------
// Tür başına (üst, pantolon, jean) takvim: önce dokunulan kartın markası, sonra favoriler, sonra o türün öbür tabloları;
// takvimi çıkan ilk tablo. Hiçbirinde çıkmazsa ilk tablonun gizleme nedeni ("Ölçtükçe takvim belirir").
export function takvimBloklari(s = store.get(), { tur = null, marka = '' } = {}) {
  const { olcu } = olculer(s);
  const baglam = takvimBaglami(s);
  return TAKVIM_TURLERI.map((tr) => {
    const adaylar = tumTablolar(s).filter((t) => t.tur === tr && t.cins === cins(s));
    const sira = [...(tr === tur && marka ? [marka] : []), ...favoriler(s)];
    adaylar.sort((a, b) => (sira.includes(a.marka) ? sira.indexOf(a.marka) : 1e3) - (sira.includes(b.marka) ? sira.indexOf(b.marka) : 1e3));
    let ilk = null;
    for (const t of adaylar) {
      const tk = turTakvimi(s, t, oner(t, s), olcu, { baglam });
      if (!tk) continue;
      if (tk.durum === 'tamam') return { tur: tr, marka: t.marka, tk };
      ilk ??= { tur: tr, marka: t.marka, tk };
    }
    return ilk || { tur: tr, marka: null, tk: null };
  });
}
export function bedenTakvimiAc(secenek = {}) {
  const bloklar = takvimBloklari(store.get(), secenek);
  const { sayfa } = sayfaAc({ baslik: 'Beden takvimi', sinif: 'beden-takvim-sayfa as as-beden', icerik: `<div class="yigin">${takvimSayfaHtml(bloklar)}</div>` });
  // Şeritler kapsayıcının gerçek genişliğinde (ortak eksen) yeniden çizilir
  const ufuk = ortakUfuk(bloklar.map((b) => b.tk));
  for (const b of bloklar) if (b.tk?.durum === 'tamam') grafikYerlestir(sayfa.querySelector(`[data-serit="${b.tur}"]`), (w) => seritHtml(b.tk, ufuk, w));
}

// ---------- Beden yolculuğu: geçiş kontrolü ve geçmiş ----------
// Favori markalarda üst ve alt bedeni hatırlar; bir alt bedene inilince kutlar (ilk seferde yalnızca kaydeder).
// Geçiş kaydı sürümü: 2'den önce alt giyim bedenleri doğal belle hesaplanmış olabilir (denetim 7 öncesi).
// Bir kerelik göç: eski alt giyim kayıtları kaynağı belirsiz sayılıp silinir; ilk geçerli ölçümde yalnız kaydedilir,
// kutlanmaz (sahte "Bir beden küçüldün!", sayaç ve rozet olmasın; çapraz inceleme 2). Alt giyim sonucu motorda
// yalnız pantolon beliyle (ya da tablonun birincil ölçüsüyle, ör. kalça) hesaplanır; ölçü eksikse kayıt yazılmaz.
export const GECIS_SURUM = 2;
// Saf hesap: { gecis, inenler } (store'a yazmaz)
export function gecisHesapla(s = store.get()) {
  const a = ayar(s);
  const inenler = [];
  const yeni = { ...a.gecis };
  if ((a.gecisSurum || 1) < GECIS_SURUM) for (const t of tumTablolar(s)) if (ALT_GIYIM.includes(t.tur)) delete yeni[t.id];
  for (const m of favoriler(s)) {
    for (const tur of ['ust', 'pantolon']) {
      const t = tabloBul(m, tur, s);
      if (!t) continue;
      const r = oner(t, s);
      // Tahmini beden kaydedilmez ve kutlanmaz: "Bir beden küçüldün!" yalnız mezura ölçüsüyle
      if ((r.durum !== 'tamam' && r.durum !== 'arada') || r.tahmini) continue;
      const k = `${t.id}`;
      if (yeni[k] != null && r.i < yeni[k]) inenler.push({ marka: m, tur, once: t.bedenler[yeni[k]]?.ad, sonra: r.beden });
      yeni[k] = r.i;
    }
  }
  return { gecis: yeni, inenler };
}
export const KUTLAMA_METNI = 'Tartının göstermediği bir zafer: kıyafetler bol gelecek.';
export function gecisKontrol() {
  const { gecis, inenler } = gecisHesapla();
  ayarGuncelle((x) => { x.gecis = gecis; x.gecisSurum = GECIS_SURUM; if (inenler.length) x.kucultme = (x.kucultme || 0) + 1; });
  if (!inenler.length) return [];
  const rozet = rozetKontrol();
  titret([30, 60, 30]);
  // Z6-F5 kutlama köprüsü: yeni bedenden bir altına kalan, tek kaynak (sonrakiHedef); tek ikincil satır ≤ 60 karakter
  const ilkInen = tabloBul(inenler[0].marka, inenler[0].tur);
  let kopru = '';
  try {
    const r = ilkInen && oner(ilkInen);
    const h = r && kalanHedefi(store.get(), ilkInen, r, olculer().olcu);
    kopru = h ? kopruMetni({ simdiki: r.beden, hedef: h }, { kisa: true }) : '';
  } catch { kopru = ''; }
  sayfaAc({
    baslik: 'Bir beden küçüldün!', sinif: 'as as-beden',
    icerik: `<div class="rozet-kutlama"><div class="rozet-buyuk" style="--rz:url('../img/rozet/beden-1.webp')">${ikon('aski', 'b')}<img src="./img/rozet/beden-1.webp" alt="" width="168" height="168" onerror="this.remove()"><span class="rozet-parla"></span></div>
      ${inenler.map((x) => `<h3 class="mk-beden">${esc(x.marka)}: <s>${esc(x.once)}</s> <span class="gizli-metin">yerine</span> <b>${esc(x.sonra)}</b></h3>`).join('')}
      <p class="ikincil" ${kopru ? 'data-takvim-kopru' : ''}>${kopru ? `Sonraki beden: ${esc(kopru)}` : KUTLAMA_METNI}</p>
      ${rozet.length ? `<p><span class="rozet">Yeni rozet: ${rozet.map((x) => esc(x.ad)).join(', ')}</span></p>` : ''}</div>
      <button class="dugme tam" data-kapat>Harika</button>`,
  });
  return inenler;
}

// İlerleme ekranı için: favori markada (ilk favori) üst bedenin zaman içindeki değişimi.
export function bedenGecmisVerisi(s = store.get()) {
  const m = favoriler(s)[0];
  const t = m && tabloBul(m, 'ust', s);
  if (!t) return null;
  const g = bedenGecmisi(t, s.olcum, { profilBoy: s.profil.boy, hepsi: true });
  return g.length ? { marka: m, tablo: t, gecmis: g } : null;
}
// Denetim 8 / C33: eksende her tarih bir kez ve bugünden sonrası yok (aynı günün ölçümleri tek nokta, sonuncusu)
export function bedenGecmisNoktalari(gecmis, bugun = anahtar()) {
  const m = new Map();
  for (const g of gecmis) if (g.t <= bugun) { m.delete(g.t); m.set(g.t, g); }
  return [...m.values()].sort((a, b) => a.t.localeCompare(b.t));
}
// Tarih etiketleri birbirine binmez: ilk ve son her zaman, aradakiler en az `ara` birim boşlukla (viewBox 320)
export function bedenTarihEtiketleri(xler, ara = 44) {
  const l = [];
  xler.forEach((x, i) => { if (!l.length || x - xler[l.at(-1)] >= ara) l.push(i); });
  const son = xler.length - 1;
  if (son > 0 && l.at(-1) !== son) { if (l.length > 1 && xler[son] - xler[l.at(-1)] < ara) l.pop(); l.push(son); }
  return new Set(l);
}
// Satır: "H&M üst: 2XL. XL için göğüs −5,5 cm, bel −13,5 cm." (sayı ile birim bölünmez; kalanı olan bütün birincil ölçüler)
export function bedenGecmisMetni(marka, gecmis, hedefler = []) {
  const ilk = gecmis[0], son = gecmis.at(-1);
  const bas = `${marka} üst: ${son.i < ilk.i ? `${ilk.beden} yerine ${son.beden}` : son.beden}.`;
  const l = hedefler.filter((h) => h.kalan > 0);
  if (!l.length) return bas;
  return `${bas} ${kisaAd(l[0].beden)} için ${l.map((h) => `${OLCU_AD[h.bolge]} −${ondalik(h.kalan)}\u00A0cm`).join(', ')}.`;
}
export function bedenGecmisHtml(s = store.get(), bugun = anahtar()) {
  const v = bedenGecmisVerisi(s);
  if (!v) return '';
  const { marka, tablo } = v;
  const gecmis = bedenGecmisNoktalari(v.gecmis, bugun);
  if (!gecmis.length) return '';
  const r = oner(tablo, s);
  const hedefler = r.i != null ? sonrakiHedefler(tablo, r, olculer(s).olcu) : [];
  // Eksen yalnız görülen bedenler ve birer komşusu (tablonun bütün bedenleri çizilince bir beden düşüş görünmüyordu)
  const enAz = Math.min(...gecmis.map((g) => g.i)) - 0.6, enCok = Math.max(...gecmis.map((g) => g.i)) + 0.6;
  const w = 320, h = 110, p = 16;
  const topGun = gecmis.length < 2 ? 0 : gunFarki(gecmis[0].t, gecmis.at(-1).t);
  const x = (i) => (topGun ? p + (gunFarki(gecmis[0].t, gecmis[i].t) / topGun) * (w - 2 * p) : w / 2); // gerçek gün aralığı
  const etiketli = bedenTarihEtiketleri(gecmis.map((_, i) => x(i)));
  const capa = (i) => (gecmis.length < 2 ? 'middle' : i ? (i === gecmis.length - 1 ? 'end' : 'middle') : 'start');
  const y = (idx) => p + 6 + ((enCok - idx) / (enCok - enAz)) * (h - 2 * p - 18);
  const yol = gecmis.map((g, i) => `${i ? 'H' : 'M'}${x(i).toFixed(1)} ${i ? '' : y(g.i).toFixed(1)}${i ? `V${y(g.i).toFixed(1)}` : ''}`).join(' ');
  return `<div class="beden-gecmis">
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(marka)} üst bedeni: ${gecmis.map((g) => `${tarihYaz(g.t, true)} ${g.beden}`).join(', ')}">
      ${gecmis.length > 1 ? `<path d="${yol}" class="bg-cizgi"/>` : ''}
      ${gecmis.map((g, i) => `<circle cx="${x(i)}" cy="${y(g.i)}" r="4" class="bg-nokta"/>${!i || g.i !== gecmis[i - 1].i ? `<text x="${i && i === gecmis.length - 1 ? x(i) - 8 : x(i)}" y="${i && i === gecmis.length - 1 ? y(g.i) + 4 : y(g.i) - 8}" text-anchor="${i ? (i === gecmis.length - 1 ? 'end' : 'middle') : 'start'}" class="bg-yazi">${esc(g.beden)}</text>` : ''}${etiketli.has(i) ? `<text x="${x(i)}" y="${h - 2}" text-anchor="${capa(i)}" class="bg-tarih">${tarihYaz(g.t, true)}</text>` : ''}`).join('')}
    </svg>
    <p class="kucuk ikincil" data-beden-gecmis-metin>${esc(bedenGecmisMetni(marka, gecmis, hedefler))}</p>
  </div>`;
}
// Kilo dışı ilerleme kartı satırı: beden düştüyse
export function bedenNsv(s = store.get()) {
  const v = bedenGecmisVerisi(s);
  if (!v || v.gecmis.length < 2 || v.gecmis.at(-1).i >= v.gecmis[0].i) return null; // yalnızca beden düştüyse
  return { ad: `${v.marka} üst beden`, ilk: v.gecmis[0].beden, son: v.gecmis.at(-1).beden };
}
