// Mebra 1.17 (dal 117/beden): hedef kıyafet, kutlama anları ve ruh hâli kaydı (docs/tasarim/MEBRA.md §10).
// Saf motor: store'u yalnız okur; yazma işi cevaptaki `kayit` ile arayüzde (mebra.kayitUygula) yapılır. Her sayı mevcut
// motorlardan gelir: beden tabloları ve aralıklar (beden.js araliklar), ölçüler (bedenEkran.olculerTahminli), tartı
// trendi (calc.trend), seri (calc.seriDurumu), rozetler (rozet.ROZETLER). Hamilelik ve emzirmede (calc.kayitModu)
// küçülme hedefi ve kilo kaybı kutlanmaz.
import { anahtar, gunEkle } from './store.js';
import { kayitModu } from './calc.js';
import { araliklar, tabloSutunu, turBul, OLCU_AD, bulunmaEki } from './beden.js';
import { tumTablolar, favoriler, olculerTahminli, cins } from './bedenEkran.js';
import { harfSade, varliklar } from './bedenSohbet.js';
import { ondalik } from './ui.js';

const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const cm = (x) => `${ondalik(Math.round(x * 10) / 10)} cm`;
const aralikYaz = ([lo, hi]) => `${ondalik(Math.round(lo * 10) / 10)}–${ondalik(Math.round(hi * 10) / 10)} cm`;

// ---------- 1. Hedef kıyafet ("Hedefim M beden gömlek", "34 beden pantolona girmek istiyorum") ----------
// s.mebra.hedefKiyafet = { tur, beden ('M', '34'), marka|null, tablo (kimlik), tarih } (küçük JSON; yedeğe girer)
export const TUR_AD = { ust: 'üst giyim', gomlek: 'gömlek', dis: 'dış giyim', pantolon: 'pantolon', jean: 'jean', takim: 'takım elbise' };
const TUR_YONELME = { ust: 'üste', gomlek: 'gömleğe', dis: 'dış giyime', pantolon: 'pantolona', jean: 'jeane', takim: 'takım elbiseye' };
const HEDEF_KELIME = /(^| )(hedef[a-z]*|girmek|girebilmek|girebileyim|girebilir miyim|inmek istiyorum|dusmek istiyorum|sigmak istiyorum|giymek istiyorum|giyebilmek)( |$)/;
const HEDEF_DURUM = /(^| )hedef (kiyafet|beden)[a-z]*( (ne durumda|nasil|ne alemde|nerede|ne kadar kaldi|ne kaldi|kac cm))?( |$)|hedef kiyafet[a-z]* (ne|nasil)/;
const HEDEF_KALDIR = /(^| )hedef (kiyafet|beden)[a-z]* (kaldir|sil|unut|iptal|vazgec|istemiyorum)[a-z]*|hedef (kiyafet|beden)[a-z]*(dan|den) vazgec/;

// Bir tablodaki bedenin anahtarları: harf ("M"), numara ("50"), paranteziçi ("W34" → "34", "M")
function bedenAnahtarlari(b) {
  const ad = String(b.ad);
  const l = [harfSade(ad), ad.replace(/\s*\(.*\)$/, '')];
  const ic = ad.match(/\((.*)\)/)?.[1];
  if (ic) l.push(harfSade(ic));
  if (b.no != null) l.push(String(b.no));
  return new Set(l.flatMap((x) => [String(x).toUpperCase(), String(x).toUpperCase().replace(/^W/, '')]));
}
export function bedenIndeksiBul(t, beden) {
  const h = String(beden).toUpperCase().replace(/^W/, '');
  return t.bedenler.findIndex((b) => bedenAnahtarlari(b).has(h) || bedenAnahtarlari(b).has(harfSade(h)));
}
// Hedefin tablosu: söylenen marka; yoksa favori markalar, sonra genel tablolar, sonra bütün markalar (bedeni içeren ilk)
export function hedefTablosu(s, { tur, beden, marka = null }) {
  const c = cins(s);
  const turler = tur === 'pantolon' ? ['pantolon', 'jean'] : tur === 'jean' ? ['jean', 'pantolon'] : [tur];
  const tum = tumTablolar(s).filter((t) => t.cins === c && turler.includes(t.tur));
  const favs = favoriler(s);
  const sira = (t) => (marka && t.marka === marka ? 0 : favs.includes(t.marka) ? 1 + favs.indexOf(t.marka) : t.standart ? 100 : 1000) * 10 + turler.indexOf(t.tur);
  const aday = tum.filter((t) => !marka || t.marka === marka).sort((a, b) => sira(a) - sira(b));
  return aday.find((t) => bedenIndeksiBul(t, beden) >= 0) || null;
}
// Metinden hedef: tür + beden (+ marka). Döner null ya da { tur, beden, marka }
export function hedefAyristir(v) {
  // "beden" sözcüğünün hemen önündeki öncelikli ("H&M'de L beden": H&M'deki M beden sayılmaz)
  const yakin = v.n.match(/(?:^| )([2-5]xl|xxx?l|x{0,3}[sl]|m|\d{2})(?:yi|ye|de|da)? beden/)?.[1];
  const harfler = (v.bedenler || []).filter((x) => !(x === 'M' && v.markalar?.includes('H&M') && (v.bedenler.length > 1 || !/(^| )m( |$)/.test(v.n))));
  const beden = (yakin && harfSade(yakin)) || harfler[0] || (v.numara != null ? String(v.numara) : v.w != null ? String(v.w) : null);
  if (!beden) return null;
  const tur = v.tur || (v.numara != null || v.w != null ? 'pantolon' : 'ust');
  return { tur, beden: String(beden).toUpperCase(), marka: v.markalar?.[0] || null };
}
// Niyet: hedef koy / durum / kaldır (anla'da kriz ve yeme sinyalinden sonra, beden motorundan önce)
export function hedefNiyeti(v0, s) {
  if (HEDEF_KALDIR.test(v0.n)) return { niyet: 'hedefKiyafetKaldir' };
  const v = HEDEF_KELIME.test(v0.n) && !v0.markalar?.length ? varliklar(v0.ham, [...new Set(tumTablolar(s).map((t) => t.marka))]) : v0;
  const h = hedefAyristir(v);
  if (h && HEDEF_KELIME.test(v.n) && !/(^| )(kilo[a-z]*|kg)( |$)/.test(v.n)) return { niyet: 'hedefKiyafet', hedef: h };
  if (HEDEF_DURUM.test(v.n)) return { niyet: 'hedefKiyafetDurum' };
  return null;
}
// İlk ölçü (ilerleme çubuğunun başı): Ölçüm geçmişindeki ilk değer; yoksa bugünkü
function ilkOlcu(s, m) {
  const l = (s.olcum || []).filter((o) => o[m] != null).sort((a, b) => (a.t < b.t ? -1 : 1));
  return l[0]?.[m] ?? null;
}
// Hedefin durumu: her birincil ölçü için şimdiki değer, hedef bedenin aralığı ve kalan cm (motorun aralıkları)
export function hedefDurumu(s, h = s.mebra?.hedefKiyafet) {
  if (!h) return null;
  const t = tumTablolar(s).find((x) => x.id === h.tablo) || hedefTablosu(s, h);
  if (!t) return { h, t: null, satirlar: [], eksik: [], ulasti: false };
  const i = bedenIndeksiBul(t, h.beden);
  const { olcu, tahmini } = olculerTahminli(s);
  const satirlar = [], eksik = [];
  for (const m of t.birincil || turBul(t.tur).birincil) {
    const sut = tabloSutunu(t, m);
    const a = sut && araliklar(t, sut)?.[i];
    if (!a) continue;
    if (olcu[m] == null) { eksik.push(m); continue; }
    const deger = olcu[m];
    const kalan = Math.max(0, Math.round((deger - a[1]) * 10) / 10);
    const bas = Math.max(deger, ilkOlcu(s, m) ?? deger);
    const oran = kalan <= 0 ? 1 : bas > a[1] ? Math.max(0, Math.min(1, (bas - deger) / (bas - a[1]))) : 0;
    satirlar.push({ m, deger, aralik: a, kalan, oran, tahmini: tahmini.includes(m) });
  }
  return { h, t, bedenAd: t.bedenler[i]?.ad, satirlar, eksik, ulasti: satirlar.length > 0 && !eksik.length && satirlar.every((x) => x.kalan <= 0) };
}
const hedefAdi = (h) => `${h.beden} beden ${TUR_AD[h.tur] || h.tur}`;
// Kart verisi (js/mebraKart.js wHedefKiyafet): metinler burada biçimlenir, kart yalnız basar
export function hedefKarti(d) {
  const marka = d.t ? (d.t.marka === 'Türkiye genel' ? 'Türkiye genel tablo' : d.t.marka) : '';
  return {
    tip: 'hedefKiyafet', baslik: `Hedef: ${hedefAdi(d.h)}`, alt: marka ? `${marka}, ${d.bedenAd}` : '', ulasti: d.ulasti,
    satirlar: d.satirlar.map((x) => ({ ad: buyukBas(OLCU_AD[x.m]), simdi: `${x.tahmini ? '≈' : ''}${cm(x.deger)}`, hedef: aralikYaz(x.aralik), kalan: x.kalan > 0 ? `${cm(x.kalan)} kaldı` : 'Tamam', oran: Math.round(x.oran * 100) / 100 })),
    eksik: d.eksik.map((m) => buyukBas(OLCU_AD[m])),
  };
}
const OLC = (m) => ({ tip: 'olcuAl', ad: `${buyukBas(OLCU_AD[m])} ölç`, bolge: m });
const KAYIT_ERTELE = 'Hamilelikte ve emzirirken küçülme hedefi koymuyoruz; bu dönemde vücudun büyümeye ve beslemeye odaklı. Bu dönem bitince istersen hedef kıyafetini birlikte koyarız.';
// Durum cümlesi (koy ve sor ortak)
function durumMetni(d, X) {
  if (!d.t) return `${buyukBas(hedefAdi(d.h))} için tablomda bu bedeni bulamadım; markasını söylersen ona bakarım.`;
  if (d.ulasti && d.satirlar.some((x) => x.deger < x.aralik[0])) return `${buyukBas(hedefAdi(d.h))} sana zaten olur; ölçülerin ${d.bedenAd} aralığının altında, bol bile gelebilir. Bir küçüğünü hedef yapabilirsin.`;
  if (d.ulasti) return X.sec('hedefUlasti', [`${buyukBas(hedefAdi(d.h))} artık sana olur: ölçülerin ${d.bedenAd} aralığında. Bunu kutlamamız lazım.`, `Hedefine ulaştın: ölçülerin ${d.bedenAd} aralığına girdi. Kabinde bir dene.`]);
  if (!d.satirlar.length) return `${buyukBas(hedefAdi(d.h))} için ${d.eksik.map((m) => OLCU_AD[m]).join(' ve ')} ölçün lazım; ölçünce kaç cm kaldığını söylerim.`;
  const en = d.satirlar.reduce((a, x) => (x.kalan > a.kalan ? x : a));
  const yer = bulunmaEki(d.t.marka === 'Türkiye genel' ? 'Türkiye genel tablo' : d.t.marka);
  const ek = d.eksik.length ? ` ${buyukBas(d.eksik.map((m) => OLCU_AD[m]).join(' ve '))} ölçünü de girersen tablo tamamlanır.` : '';
  return `${X.sec('hedefDurum', [
    `${yer} ${d.bedenAd} için ${OLCU_AD[en.m]} aralığı ${aralikYaz(en.aralik)}; seninki ${cm(en.deger)}, ${cm(en.kalan)} kaldı.`,
    `${buyukBas(hedefAdi(d.h))} için ${OLCU_AD[en.m]} ölçünde ${cm(en.kalan)} kaldı (${yer} aralık ${aralikYaz(en.aralik)}).`,
  ])} Ölçüler yavaş değişir; iki haftada bir ölçmek yeterli.${ek}`;
}
export const HEDEF_CEVAP = {
  hedefKiyafet(s, a, X) {
    if (kayitModu(s.profil)) return C(KAYIT_ERTELE, { adimlar: ['Kayıt modunu gördüm'], tepki: 'yumusak', ciplar: ['Bugün ne yapayım?'] });
    const h0 = a.hedef;
    const t = hedefTablosu(s, h0);
    if (!t) return C(`${buyukBas(hedefAdi(h0))} bedenini ${h0.marka ? `${bulunmaEki(h0.marka)} ` : ''}tablolarımda bulamadım. Bedeni harfle (S, M, L) ya da numarayla yazarsan yeniden bakarım.`, { adimlar: ['Beden tablolarında aradım'], ciplar: ['Hedefim M beden tişört'] });
    const h = { tur: h0.tur, beden: h0.beden, marka: h0.marka, tablo: t.id, tarih: anahtar(X.simdi) };
    const d = hedefDurumu(s, h);
    const adim = [`${t.marka} ${TUR_AD[t.tur]} tablosunu açtım`, 'Ölçülerini hedef bedenin aralığıyla karşılaştırdım'];
    return C(`Not aldım: hedefin ${hedefAdi(h)}. ${durumMetni(d, X)}`, {
      w: hedefKarti(d), kayit: { tip: 'hedefKiyafet', deger: h }, adimlar: adim, tepki: 'mutlu',
      eylemler: d.eksik.length ? [OLC(d.eksik[0])] : [], ciplar: ['Hedef kıyafetim ne durumda?', 'Ne zaman küçülürüm?', 'Hedef kıyafetimi kaldır'],
    });
  },
  hedefKiyafetDurum(s, a, X) {
    if (kayitModu(s.profil)) return C(KAYIT_ERTELE, { adimlar: ['Kayıt modunu gördüm'], tepki: 'yumusak' });
    const d = hedefDurumu(s);
    if (!d) return C('Henüz bir hedef kıyafetin yok. “Hedefim M beden gömlek” ya da “34 beden pantolona girmek istiyorum” dersen not alırım.', { adimlar: ['Hedef kıyafetine baktım: yok'], ciplar: ['Hedefim M beden tişört', 'Bedenim ne?'] });
    return C(durumMetni(d, X), { w: hedefKarti(d), adimlar: ['Hedef kıyafetini açtım', 'Son ölçülerini aralıkla karşılaştırdım'], tepki: d.ulasti ? 'kutlama' : null,
      eylemler: d.eksik.length ? [OLC(d.eksik[0])] : [], ciplar: ['Yeni ölçü gireceğim', 'Hedef kıyafetimi kaldır'] });
  },
  hedefKiyafetKaldir(s) {
    if (!s.mebra?.hedefKiyafet) return C('Kayıtlı bir hedef kıyafetin yok zaten.', { ciplar: ['Hedefim M beden tişört'] });
    return C(`Tamam, ${hedefAdi(s.mebra.hedefKiyafet)} hedefini kaldırdım. İstediğinde yenisini koyarız.`, { kayit: { tip: 'hedefKiyafet', deger: null }, adimlar: ['Hedef kıyafetini sildim'], ciplar: ['Bedenim ne?'] });
  },
};
export const HEDEF_ORNEK = { hedefKiyafet: 'Hedefim M beden gömlek', hedefKiyafetDurum: 'Hedef kıyafetim ne durumda?', hedefKiyafetKaldir: 'Hedef kıyafetimi kaldır' };

// Kayıt (arayüz store.guncelle içinde; mebra.kayitUygula çağırır)
export function anlarKayit(s, k) {
  if (k?.tip === 'hedefKiyafet') {
    const m = { ...(s.mebra || {}) };
    if (k.deger) m.hedefKiyafet = k.deger; else delete m.hedefKiyafet;
    s.mebra = m;
    return true;
  }
  return false;
}
