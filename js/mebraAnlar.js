// Mebra 1.17 (dal 117/beden): hedef kıyafet, kutlama anları ve ruh hâli kaydı (docs/tasarim/MEBRA.md §10).
// Saf motor: store'u yalnız okur; yazma işi cevaptaki `kayit` ile arayüzde (mebra.kayitUygula) yapılır. Her sayı mevcut
// motorlardan gelir: beden tabloları ve aralıklar (beden.js araliklar), ölçüler (bedenEkran.olculerTahminli), tartı
// trendi (calc.trend), seri (calc.seriDurumu), rozetler (rozet.ROZETLER). Hamilelik ve emzirmede (calc.kayitModu)
// küçülme hedefi ve kilo kaybı kutlanmaz.
import { anahtar, gunEkle, gunFarki, gunOku, tarihten } from './store.js';
import { kayitModu, trend, seriDurumu, gunToplam, suHedefi, plan } from './calc.js';
import { ROZETLER } from './rozet.js';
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

// ---------- 2. Kutlama anları (gerçek veriden kilometre taşları; her an bir kez) ----------
// s.mebra.kutlanan = { [an kimliği]: { m: gün (Mebra karşılamasında kutlandı), t: gün (ana sayfa topunda söylendi) } }
// Kimlikler rozetlerle aynı (ilk-kg, kg-5, seri-7…): aynı an rozet olarak da kazanılmışsa iki kez kutlanmaz.
export const KILO_ANLARI = new Set(['ilk-kg', 'kg-5', 'kg-10', 'kg-15', 'kg-20', 'kg-25', 'yuzde-5', 'yuzde-10', 'hedef-yari', 'hedef-tamam', 'bel-5', 'bel-10', 'beden-1', 'denge-hafta']);
export const KUTLAMA = { haftaFark: 0.2, rozetGun: 7, seriGun: [7, 30], gunSeri: 7, sinir: 80 };
const kg = (x) => `${ondalik(Math.round(x * 10) / 10)} kg`;
const haftaBasi = (a) => gunEkle(a, -((tarihten(a).getDay() + 6) % 7));
const ort = (l) => l.reduce((t, x) => t + x, 0) / l.length;
// Son n tamamlanmış günün (bugün hariç) hepsinde koşul tuttu mu
function hepsi(bugun, n, f) {
  for (let i = 1; i <= n; i++) { const a = gunEkle(bugun, -i); if (!gunOku(a) || !f(a)) return false; }
  return true;
}
// Sıralı aday anlar (öncelik sırasıyla). { id, kapsar: [aynı gruptaki küçük anlar], baslik, metin, kisa }
export function kutlamaAdaylari(s, bugun = anahtar()) {
  const l = [];
  const kayit = kayitModu(s.profil);
  if (!kayit) {
    const d = hedefDurumu(s);
    if (d?.ulasti) l.push({ id: `kiyafet-${d.h.tur}-${d.h.beden}`, baslik: `${buyukBas(hedefAdi(d.h))} oldu`, metin: `Hedef kıyafetine ulaştın: ölçülerin ${d.bedenAd} aralığında. Tartının göstermediği bir zafer bu.`, kisa: 'Hedef kıyafetine ulaştın' });
    const tl = (s.tarti || []).filter((x) => x.t <= bugun && Number.isFinite(x.kg)).sort((a, b) => (a.t < b.t ? -1 : 1));
    if (tl.length >= 3) {
      const bas = s.profil?.baslangicKilo || tl[0].kg;
      const kayip = bas - trend(tl).at(-1).trend;
      if (kayip >= 5) {
        const k = Math.floor(kayip / 5) * 5;
        const kapsar = ['ilk-kg', ...Array.from({ length: k / 5 }, (_, i) => `kg-${(i + 1) * 5}`)];
        l.push({ id: `kg-${k}`, kapsar, baslik: `${k} kg geride`, etiket: 'başladığından beri', metin: `Trend çizgin başladığından beri ${kg(kayip)} indi; ${k} kg eşiğini geçtin. Tek tek tartılar oynasa da yön belli.`, kisa: `Trend çizgin ${k} kg indi` });
      } else if (kayip >= 1) l.push({ id: 'ilk-kg', baslik: 'İlk 1 kg', etiket: 'başladığından beri', metin: 'Trend çizgin ilk kez 1 kg indi. Bu, tartının günlük oynaması değil, gerçek bir değişim.', kisa: 'Trend çizgin 1 kg indi' });
    }
  }
  const seri = (() => { try { return seriDurumu(bugun, s).gun; } catch { return 0; } })();
  if (seri >= 30) l.push({ id: 'seri-30', kapsar: ['seri-7'], baslik: '30 günlük seri', metin: `${seri} gündür kayıt tutuyorsun. Bu artık bir alışkanlık; en zor kısmı geride bıraktın.`, kisa: `${seri} gündür kayıttasın` });
  else if (seri >= 7) l.push({ id: 'seri-7', baslik: '7 günlük seri', metin: `${seri} gündür her gün kayıt tutuyorsun. Alışkanlık böyle başlar.`, kisa: `${seri} gündür kayıttasın` });
  for (const r of ROZETLER) {
    const t = s.rozetler?.[r.id];
    if (!t || gunFarki(t, bugun) > KUTLAMA.rozetGun || gunFarki(t, bugun) < 0 || (kayit && KILO_ANLARI.has(r.id))) continue;
    l.push({ id: r.id, baslik: `Yeni rozet: ${r.ad}`, metin: r.aciklama, kisa: `Yeni rozet: ${r.ad}` });
  }
  if (!kayit) {
    const tl = (s.tarti || []).filter((x) => Number.isFinite(x.kg));
    const ara = (b, e) => tl.filter((x) => x.t >= gunEkle(bugun, b) && x.t <= gunEkle(bugun, e)).map((x) => x.kg);
    const once = ara(-13, -7), son = ara(-6, 0);
    if (once.length >= 2 && son.length >= 2 && ort(once) - ort(son) >= KUTLAMA.haftaFark) {
      l.push({ id: `hafta-${haftaBasi(bugun)}`, baslik: 'Haftalık ortalaman indi', metin: `Bu haftanın tartı ortalaması ${kg(ort(son))}; geçen hafta ${kg(ort(once))} idi. Günler oynasa da ortalama doğru yönde.`, kisa: 'Haftalık ortalaman indi' });
    }
  }
  if (hepsi(bugun, KUTLAMA.gunSeri, (a) => { const h = suHedefi(s.profil, gunOku(a)); return h > 0 && gunToplam(a).su >= h; })) {
    l.push({ id: 'su-7', baslik: '7 gün su tamam', metin: 'Yedi gün üst üste su hedefini tutturdun. Su; açlığı, yorgunluğu ve tartıdaki oynamayı azaltır.', kisa: '7 gündür suyun tamam' });
  }
  const pHedef = (() => { try { return plan(s.profil).protein; } catch { return 0; } })();
  if (pHedef > 0 && hepsi(bugun, KUTLAMA.gunSeri, (a) => gunToplam(a).p >= pHedef)) {
    l.push({ id: 'protein-7', baslik: '7 gün protein tamam', metin: 'Yedi gün üst üste protein hedefini tutturdun. Protein tok tutar ve kası korur.', kisa: '7 gündür proteinin tamam' });
  }
  return l;
}
// Henüz kutlanmamış ilk an. yer 'm': Mebra karşılaması (topta söylenmiş olsa da kartla kutlanır); 't': top (hiç söylenmemiş)
export function kutlamaBekleyen(s, bugun = anahtar(), yer = 'm') {
  const k = s.mebra?.kutlanan || {};
  return kutlamaAdaylari(s, bugun).find((x) => (yer === 't' ? !k[x.id] : !k[x.id]?.m)) || null;
}
function kutlamaIsaretle(s, { ids = [], yer = 'm', gun = anahtar() }) {
  const k = { ...(s.mebra?.kutlanan || {}) };
  for (const id of ids) k[id] = { ...(k[id] || {}), [yer]: gun };
  const anahtarlar = Object.keys(k);
  if (anahtarlar.length > KUTLAMA.sinir) for (const x of anahtarlar.sort((a, b) => String(k[a].m || k[a].t).localeCompare(String(k[b].m || k[b].t))).slice(0, anahtarlar.length - KUTLAMA.sinir)) delete k[x];
  s.mebra = { ...(s.mebra || {}), kutlanan: k };
}
// Anın madalyası varsa kimliği (img/rozet/<id>.webp)
export const anMadalyasi = (id) => (ROZETLER.some((r) => r.id === id) ? id : null);
// Kutlamanın kayıt nesnesi (arayüz: karşılama ya da top kutlayınca uygular)
export const kutlamaKaydi = (an, yer, gun = anahtar()) => ({ tip: 'kutlama', ids: [an.id, ...(an.kapsar || [])], yer, gun });

// ---------- 3. Ruh hâli kaydı (günün kaydında küçük alan: gunler[a].ruh = { d, saat }) ----------
// Beş seçenek, kelimeyle (yüz simgesi yok). Kriz sözcüklerinde ruh hâli kaydı yapılmaz: anla() kriz niyetini önce döndürür.
export const RUH = [{ d: 'harika', ad: 'Harika' }, { d: 'iyi', ad: 'İyi' }, { d: 'idare', ad: 'İdare eder' }, { d: 'yorgun', ad: 'Yorgun' }, { d: 'keyifsiz', ad: 'Keyifsiz' }];
export const RUH_CIPLER = RUH.map((x) => x.ad);
const ruhAd = (d) => RUH.find((x) => x.d === d)?.ad || d;
const RUH_DESEN = [
  ['keyifsiz', /(moralim (cok )?(bozuk|yok)|keyifsiz[a-z]*|keyfim yok|uzgunum|mutsuzum|stresliyim|stres altindayim|stresli hissediyorum|gerginim|kotu hissediyorum|canim sikkin|endiseliyim|kaygiliyim|bunaldim|iyi degilim|hic iyi degil)/],
  ['harika', /(^| )(harikayim|superim|bomba gibiyim|cok iyiyim|mukemmelim|cok mutluyum|mutluyum|keyfim yerinde|harika hissediyorum|harika|super)( |$)/],
  ['yorgun', /(^| )(yorgunum|yoruldum|bitkinim|tukendim|halsizim|yorgun|cok yorgunum)( |$)/],
  ['idare', /(idare eder|fena degil|iyi sayilir|soyle boyle|eh iste|orta halli|idare)/],
  ['iyi', /(^| )(iyiyim|iyi hissediyorum|gayet iyi|iyi)( |$)/],
];
export const ruhBul = (n) => RUH_DESEN.find(([, re]) => re.test(n))?.[0] || null;
const RUH_SOR = /(^| )ruh hal[a-z]*( (kaydet|yaz|gir|sor|not al)[a-z]*)|ruh halimi (kaydet|yaz|gir|not)|bugun nasil hissediyorum (kaydet|yaz)/;
const RUH_OZET = /(^| )ruh hal(im|lerim|lerimi)? (nasil|ne durumda|nasil gidiyor|ozet)|ruh hallerim|ruh halim nasil/;
// Mebra niyetleri: anla() hedef kıyafetten sonra çağırır (kriz önce)
export function ruhNiyeti(v, baglam = {}) {
  if (RUH_SOR.test(v.n)) return { niyet: 'ruhSor' };
  if (RUH_OZET.test(v.n)) return { niyet: 'ruhOzet' };
  if (v.t.length <= 4 && /(^| )(iyi degilim|hic iyi degilim|iyi hissetmiyorum|keyfim yok)( |$)/.test(v.n)) return { niyet: 'moral' }; // beden motoruna kaymasın
  const d = ruhBul(v.n);
  // Akşam sorusunun çipi ("İyi", "Harika") ya da tek başına "Keyifsiz", "İdare eder"
  if (d && v.t.length <= 4 && (baglam.bekleyen === 'ruh' || /^(keyifsiz|keyifsizim|idare eder)$/.test(v.n))) return { niyet: 'ruhKaydi', ruh: d };
  return null;
}
const ruhKaydi = (d, X) => ({ tip: 'ruh', a: anahtar(X.simdi), d, saat: X.simdi.getHours() });
const RUH_NOT = (d) => `Bugünün kaydına “${ruhAd(d)}” diye not düştüm.`;
// Gündelik niyetlerde (moral, iyiyim, yorgun) kendiliğinden ruh hâli: cevaba bir cümle ve kayıt eklenir
const RUH_NIYET = new Set(['moral', 'iyiyim', 'yorgun']);
export function ruhEkle(r, a, X) {
  if (!RUH_NIYET.has(a.niyet) || a.zaman === 'dun' || a.zaman === 'yarin' || r.kayit) return r;
  const d = ruhBul(a.v.n);
  if (!d) return r;
  return { ...r, metin: `${r.metin} ${RUH_NOT(d)}`, kayit: ruhKaydi(d, X), adimlar: [...(r.adimlar || []), 'Ruh hâlini günün kaydına ekledim'] };
}
// Karşılamadaki akşam sorusu (18.00'den sonra, bugün yazılmadıysa)
export function ruhSorusu(s, simdi = new Date()) {
  if (simdi.getHours() < 18 || gunOku(anahtar(simdi))?.ruh) return null;
  return { metin: 'Akşam sorusu: bugün nasıl hissediyorsun?', secenekler: RUH_CIPLER };
}
// Son n günün ruh hâli kayıtları
function ruhGunleri(bugun, n) {
  const l = [];
  for (let i = 0; i < n; i++) { const a = gunEkle(bugun, -i); const r = gunOku(a)?.ruh; if (r?.d) l.push({ a, d: r.d }); }
  return l;
}
export function ruhSayimi(bugun, n = 7) {
  const l = ruhGunleri(bugun, n);
  if (!l.length) return null;
  return RUH.map((x) => [x.ad, l.filter((y) => y.d === x.d).length]).filter(([, k]) => k).map(([ad, k]) => `${k} ${ad.toLocaleLowerCase('tr')}`).join(', ');
}
// Alışkanlık keşfi (≥ 14 gün ruh hâli + yemek kaydı): zor günlerde (keyifsiz, yorgun) akşam yemeği farkı. Suçlamadan.
export const RUH_ALISKANLIK = { gun: 28, enAz: 14, enAzGrup: 3, fark: 150 };
export function ruhBulgusu(s, bugun = anahtar()) {
  const K = RUH_ALISKANLIK;
  const l = ruhGunleri(bugun, K.gun).map((x) => {
    const g = gunOku(x.a);
    const aksam = ['aksam', 'ara'].reduce((t, o) => t + (g?.ogun?.[o] || []).reduce((y, e) => y + (e.k || 0), 0), 0);
    return { ...x, aksam, yemek: gunToplam(x.a).k > 0 };
  }).filter((x) => x.yemek);
  if (l.length < K.enAz) return null;
  const zor = l.filter((x) => x.d === 'keyifsiz' || x.d === 'yorgun'), diger = l.filter((x) => x.d !== 'keyifsiz' && x.d !== 'yorgun');
  if (zor.length < K.enAzGrup || diger.length < K.enAzGrup) return null;
  const fark = Math.round(ort(zor.map((x) => x.aksam)) - ort(diger.map((x) => x.aksam)));
  if (fark < K.fark) return null;
  return {
    id: 'ruh', deger: fark, kisa: 'Ruh hâli', ozet: `akşam +${fark} kcal`,
    metin: `Keyifsiz ya da yorgun günlerinde akşam ortalama ${fark} kcal daha çok yemişsin; bu çok olağan, çoğumuz zor günde yemekle rahatlarız.`,
    oneri: 'Böyle akşamlar için önceden sevdiğin hafif bir ara öğün planlamak işi kolaylaştırır.',
  };
}
export const RUH_CEVAP = {
  ruhSor() {
    return C('Bugün nasıl hissediyorsun? Birini seç, günün kaydına not düşeyim.', { ciplar: RUH_CIPLER, bekleyen: 'ruh', adimlar: ['Ruh hâli sorusunu hazırladım'] });
  },
  ruhKaydi(s, a, X) {
    const d = a.ruh;
    const m = {
      harika: X.sec('ruh-harika', ['Buna çok sevindim.', 'Ne güzel; böyle günler enerji verir.']),
      iyi: X.sec('ruh-iyi', ['Güzel, iyi bir gün.', 'Sevindim.']),
      idare: X.sec('ruh-idare', ['Her gün parlak geçmez; idare etmek de yeter.', 'Anladım; sakin bir gün olsun.']),
      yorgun: X.sec('ruh-yorgun', ['Yorgunken kendine yüklenme; erken uyku yarını kolaylaştırır.', 'Yorgun günlerde su ve hafif bir akşam iyi gelir.']),
      keyifsiz: X.sec('ruh-keyifsiz', ['Böyle günler olur ve geçer; kendine nazik ol.', 'Paylaştığın için teşekkürler. Bugün tek bir küçük şey yapsan yeter.']),
    }[d];
    return C(`${m} ${RUH_NOT(d)}`, { kayit: ruhKaydi(d, X), tepki: ['harika', 'iyi'].includes(d) ? 'mutlu' : 'yumusak', adimlar: ['Ruh hâlini günün kaydına ekledim'], ciplar: ['Ruh hâlim nasıl gidiyor?', 'Bugün ne yapayım?'] });
  },
  ruhOzet(s, a, X) {
    const bugun = anahtar(X.simdi);
    const sayim = ruhSayimi(bugun, 14);
    if (!sayim) return C('Henüz ruh hâli kaydın yok. Akşamları sorarım; ya da şimdi “Ruh hâlimi kaydet” diyebilirsin.', { ciplar: ['Ruh hâlimi kaydet'], adimlar: ['Son 14 güne baktım'] });
    const b = ruhBulgusu(s, bugun);
    const n = ruhGunleri(bugun, 14).length;
    const m = `Son 14 günde ${n} gün yazdın: ${sayim}.${b ? ` ${b.metin} ${b.oneri}` : n < RUH_ALISKANLIK.enAz ? ' Yemekle bir ilişki var mı diye bakmam için en az 14 günlük kayıt lazım.' : ''}`;
    return C(m, { w: { tip: 'ozet', baslik: 'Ruh hâlin, son 14 gün', satirlar: RUH.map((x) => [x.ad, ruhGunleri(bugun, 14).filter((y) => y.d === x.d).length]).filter(([, k]) => k).map(([ad, k]) => [ad, `${k} gün`]) }, adimlar: ['Son 14 günün ruh hâli kayıtlarını saydım', ...(b ? ['Akşam yemekleriyle karşılaştırdım'] : [])], ciplar: ['Alışkanlıklarım neler?', 'Haftam nasıl geçti?'] });
  },
};
export const RUH_ORNEK = { ruhSor: 'Ruh hâlimi kaydet', ruhOzet: 'Ruh hâlim nasıl gidiyor?' };
function ruhYaz(s, k) {
  if (!k.a || !RUH.some((x) => x.d === k.d)) return;
  s.gunler ??= {};
  const g = (s.gunler[k.a] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
  g.ruh = { d: k.d, saat: k.saat ?? null };
}

// Kayıt (arayüz store.guncelle içinde; mebra.kayitUygula çağırır)
export function anlarKayit(s, k) {
  if (k?.tip === 'kutlama') { kutlamaIsaretle(s, k); return true; }
  if (k?.tip === 'ruh') { ruhYaz(s, k); return true; }
  if (k?.tip === 'hedefKiyafet') {
    const m = { ...(s.mebra || {}) };
    if (k.deger) m.hedefKiyafet = k.deger; else delete m.hedefKiyafet;
    s.mebra = m;
    return true;
  }
  return false;
}
