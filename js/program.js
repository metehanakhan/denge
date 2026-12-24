// Rehberli program: günün görevleri, otomatik işaretleme, haftalık özet, program genel görünümü.
import { store, anahtar, gunEkle, gunFarki, gunOku, tarihten, OGUNLER, gun } from './store.js';
import { PROGRAM, HAFTALAR, rutinGorevleri, BILGI_KARTLARI, KAYIT_PROGRAMI, KAYIT_HAFTALARI, kayitRutini, TANSIYON_GOREVI } from './content.js';
import { plan, gunToplam, gunHedefi, esnekFark, kaloriBandi, ogrenmeHaftasi, suHedefi, tamamlanmis, trend, adimKm, proteinOnerisiKapali, kiloKoridoru, kayitModu } from './calc.js';
import { hedefKutulari, miniBolge, grafikYerlestir, grafikBagla, lejant, RENK, bolge } from './charts.js';
import { tartiNoktalari, kiloMetinleri, kiloCipi } from './charts.js';
import { kiloOzeti } from './calc.js';
import { FOODS } from './foods.js';
import { antrenmanYapildi } from './antrenman.js';
import { adimHedefi, olcuGunuMu } from './calc.js';
import { sayfaAc, ikon, esc, sayi, ondalik, isaretli, tarihYaz, bildir, titret, onayla, gunKisa, azHareket, veriKutu, renkStili } from './ui.js';
import { hikayeAcId } from './hikaye.js';
import { haftalikIcgoru } from './koc.js';
import { kocKarti, aralikSeridi, gunNoktalari } from './kocKarti.js';
import { icgoruKocKarti, ayrintiSoru } from './kocEkran.js';
import { modDurumu } from './mod.js';
import { bildirimDestegi } from './bildirim.js';
import { simgeKutusu, simgeGlif, SIMGELER } from './simgeler.js';

export const PROGRAM_GUN = PROGRAM.length;

// Program kurulumda başlar; eski kullanıcılarda ilk açılışta bugün başlatılır.
export function programBaslat(tarih = anahtar()) {
  store.guncelle((s) => {
    s.program = { aktif: true, baslangic: tarih, isaret: {}, kutlanan: {} };
  });
}
export function programHazirla() {
  const s = store.get();
  if (s.profil.kurulum && !s.program?.baslangic) {
    store.sessiz((d) => { d.program = { aktif: true, isaret: {}, kutlanan: {}, ...(d.program || {}), baslangic: anahtar() }; });
  }
}

export function programGunu(a) {
  const p = store.get().program;
  if (!p?.baslangic) return null;
  const n = gunFarki(p.baslangic, a) + 1;
  return n >= 1 ? n : null;
}

// ---------- Y4 (1.15.0) "Koçun seni tanısın" ----------
// Kurulumdan çıkan dört soru ilk günlerde günün görevlerinin başında sorulur (alt sayfa: js/tanis.js).
// Kurallar: günde en çok bir soru; cevaplanan bir daha sorulmaz. Yalnız bu sürümle kurulan profilde (profil.tanis
// var); eski profillere sorulmaz.
// Sıra önemli: deneyim kademeli proteini ve programı belirler; bildirim izni yalnız APK'da (web'de hatırlatma yok).
export const TANIS_SORULARI = [
  { id: 'deneyim', metin: 'Daha önce kalori saydın mı?' },
  { id: 'bildirim', metin: 'Hatırlatma ister misin?', yalnizBildirim: true },
  { id: 'neden', metin: 'Neden kilo vermek istiyorsun?' },
  { id: 'saat', metin: 'Akıllı saatin var mı?' },
];
// Sorular 1. günden başlar, günde bir tane; cevapsız kalan ertesi gün yine gelir. 7. günden sonra sorulmaz.
export const TANIS_SON_GUN = 7;
const KAYIT_DISI_TANIS = new Set(['deneyim', 'neden']);

// a gününün sorusu: { id, metin, tamam } ya da null.
//  - O gün cevaplanan soru varsa o (tamam: true): günde en çok bir soru.
//  - Bugün cevap yoksa sıradaki cevaplanmamış soru (tamam: false). Geçmiş ve gelecek günlere bekleyen soru yazılmaz.
export function tanisSorusu(a = anahtar(), s = store.get(), { bildirim = bildirimDestegi() } = {}) {
  const p = s.profil;
  if (!p?.kurulum || !p.tanis || typeof p.tanis !== 'object') return null;
  const bas = s.program?.baslangic || p.baslangicTarih;
  if (!bas) return null;
  const n = gunFarki(bas, a) + 1;
  if (n < 1 || n > TANIS_SON_GUN) return null;
  const cevaplanan = TANIS_SORULARI.find((q) => p.tanis[q.id] === a);
  if (cevaplanan) return { id: cevaplanan.id, metin: cevaplanan.metin, tamam: true };
  if (a !== anahtar()) return null;
  // Sıra 0: hamilelik / emzirmede (kayıt modu) "Neden kilo vermek istiyorsun?" ve "Daha önce kalori saydın mı?" sorulmaz
  // (kilo verme dili; "Evet" cevabı kayıt programını kapatırdı)
  const q = TANIS_SORULARI.find((x) => !(x.id in p.tanis) && (!x.yalnizBildirim || (bildirim && !s.izin?.bildirim)) && !(kayitModu(p) && KAYIT_DISI_TANIS.has(x.id)));
  return q ? { id: q.id, metin: q.metin, tamam: false } : null;
}
export const tanisCevaplandi = (id, s = store.get()) => !!s.profil?.tanis && id in s.profil.tanis;

// Görev listesine giren biçim (gorevTamam 'tanis:' kontrolünü, calistir 'tanis:' eylemini tanır)
export const tanisGorevi = (q) => ({ id: 'tanis-' + q.id, metin: q.metin, kontrol: 'tanis:' + q.id, eylem: 'tanis:' + q.id, tanis: true });

// Sıra 0: hamilelik / emzirmede (kayıt modu) aynı 28 günlük takvim, kayıt odaklı görevlerle (content.js KAYIT_PROGRAMI)
export const programIcerigi = (p = store.get().profil) => (kayitModu(p) ? { PROGRAM: KAYIT_PROGRAMI, HAFTALAR: KAYIT_HAFTALARI } : { PROGRAM, HAFTALAR });

// a gününün görev listesi: { gunNo, hafta, baslik, not, gorevler, rutin }
// Y4: ilk günlerde "Koçun seni tanısın" sorusu (js/tanis.js) görevlerin başına girer, günde en çok bir tane.
// Program "Evet, saydım" cevabıyla kapandıysa (kapatan: 'deneyim') bekleyen soru tek görev olarak gelir; kullanıcı görev
// kartını gizlediyse (kapatan: 'kullanici') soru da gelmez.
export function gununGorevleri(a) {
  const gg = gununGorevleriHam(a);
  // Sıra 9 / P1-10: yüksek tansiyonda programın her haftasının 2. günü (2., 9., 16. … gün) "Tansiyonunu ölç"
  const n = gg?.gunNo;
  if (gg && n && (n - 1) % 7 === 1 && store.get().profil?.saglik?.tansiyon && !gg.gorevler.some((g) => g.id === TANSIYON_GOREVI.id)) {
    return { ...gg, gorevler: [...gg.gorevler, TANSIYON_GOREVI] };
  }
  return gg;
}
function gununGorevleriHam(a) {
  const s = store.get();
  const n = programGunu(a);
  const tq = n ? tanisSorusu(a, s) : null;
  const tg = tq ? [tanisGorevi(tq)] : [];
  // Kullanıcı "Görev kartını gizle" dediyse soru da görünmez; yalnız "Evet, saydım" cevabının kapattığı programda gelir
  if (!s.program?.aktif) return tq && !tq.tamam && s.program?.kapatan === 'deneyim' ? { gunNo: n, hafta: null, baslik: 'Koçun seni tanısın', not: null, gorevler: tg, rutin: true } : null;
  if (!n) return null;
  if (kayitModu(s.profil)) {
    if (n <= PROGRAM_GUN) {
      const g = KAYIT_PROGRAMI[n - 1];
      return { gunNo: n, hafta: KAYIT_HAFTALARI[Math.floor((n - 1) / 7)], haftaGunu: ((n - 1) % 7) + 1, baslik: g.baslik, not: g.not || null, gorevler: [...tg, ...g.gorevler], rutin: false };
    }
    const r = kayitRutini(n);
    return { gunNo: n, hafta: null, baslik: r.baslik, not: null, gorevler: [...tg, ...r.gorevler], rutin: true };
  }
  if (n <= PROGRAM_GUN) {
    const g = PROGRAM[n - 1];
    const hafta = HAFTALAR[Math.floor((n - 1) / 7)];
    return { gunNo: n, hafta, haftaGunu: ((n - 1) % 7) + 1, baslik: g.baslik, not: g.not || null, gorevler: [...tg, ...g.gorevler], rutin: false };
  }
  const bakim = modDurumu(s.profil, a).mod === 'bakim';
  const r = rutinGorevleri(n, tarihten(a).getDay(), { bakim, ayinGunu: tarihten(a).getDate(), olcuGunu: olcuGunuMu(a, s, { bakim }) });
  return { gunNo: n, hafta: null, baslik: r.baslik, not: null, gorevler: [...tg, ...r.gorevler], rutin: true };
}

// 1. hafta (öğrenme haftası): kalori hedefi gösterilmez, yalnızca yenen yazılır (işlev calc.js'te, yaprak).
export { ogrenmeHaftasi };

// Denetim 8 / A4: öğrenme haftasının tek dili. 1. haftada "kaldı" denmez; hedef soluk ve "≈" ile yazılır.
// Sayı her yerde plan().hedef'ten gelir (kurulumun son ekranı aynı plan() ile, hareket payı olmadan).
// Dar yerde yalnız parantezden önce kırılır ("Hedef 2. haftada" bölünmez)
export const ogrenmeHedefYazisi = (pl = plan()) => `Hedef 2. haftada (≈${sayi(pl.hedef)})`;
export const kurulumOgrenmeYazisi = (pl) => `1. hafta: sadece yaz. 2. haftadan hedefin ≈${sayi(pl.hedef)} kcal.`;
// Göstergenin (yay, mezura, öğün bütçeleri) ölçeği: 1. haftada sağ alttaki "≈N" ile aynı sayı (plan hedefi, hareket payı
// yok); sonra günün hedefi (hareket dahil). K3: hareketli günde gösterge günün hedefine, yazı ≈plan hedefine bakıyordu.
export function gostergeHedefi(a, pl = plan()) {
  return sadeceKayit(a) ? pl.hedef : gunHedefi(a, pl);
}
// Sıra 0 (kayıt modu, hamilelik / emzirme): gösterge her gün öğrenme haftası gibi yalnız yeneni yazar; "kaldı" ve "hedef" yok.
// Sağ alttaki soluk yazı harcamayı söyler (hedef = harcama, açık 0). sadeceKayit: göstergenin "yalnız yenen" hâli.
export const sadeceKayit = (a, p = store.get().profil) => kayitModu(p) || ogrenmeHaftasi(a);
// Sıra 10 (30 günlük yolculuk denetimi, P2): kötü gün, Bugün göstergesindeki aşım ve "kötü gün" kartıyla aynı ölçüt
// (öğrenme haftası ve kayıt modu değil, yenen > gün hedefi × 1,05). O gün selam "Tebrikler" olmaz (app.js selamlama).
export const kotuGunMu = (a = anahtar()) => !sadeceKayit(a) && gunToplam(a).k > gunHedefi(a, plan()) * 1.05;
export const kayitHedefYazisi = (pl = plan()) => `Harcaman ≈${sayi(pl.hedef)} kcal`;
export const soluHedefYazisi = (pl = plan(), p = store.get().profil) => (kayitModu(p) ? kayitHedefYazisi(pl) : ogrenmeHedefYazisi(pl));
// O gün en az bir kalem yazılan öğün sayısı ("3 öğün")
export const yazilanOgunSayisi = (g) => OGUNLER.filter((o) => g?.ogun?.[o.id]?.length).length;

// Görev kartındaki konular; Öneriler kartı aynı şeyi tekrar etmesin diye.
export function gorevKonulari(a) {
  const gg = gununGorevleri(a);
  const k = new Set();
  for (const g of gg?.gorevler || []) {
    const c = g.kontrol || '';
    if (c === 'tarti') k.add('tarti');
    else if (c === 'olcu4') k.add('olcu');
    else if (c === 'su') k.add('su');
    else if (c === 'protein') k.add('protein');
    else if (c.startsWith('adim:') || c.startsWith('yuruyus:') || c === 'adimHedef' || c === 'antrenman') k.add('hareket');
    else if (c === 'hedef') k.add('kalori');
  }
  return k;
}

const SEKERLI =/kola|gazoz|meyve suyu|meyve nektar|şekerli|limonata|ice ?tea|soğuk çay|enerji içeceği|milkshake|frappe|şurup|şerbet|fanta|sprite|gazlı/i;
function sekerliIcecekVar(g) {
  for (const liste of Object.values(g?.ogun || {})) {
    for (const e of liste) {
      const ad = e.ad || '';
      if (/zero|light|diyet|sade|şekersiz/i.test(ad)) continue;
      if (SEKERLI.test(ad)) return true;
      const b = e.fid && FOODS.find((x) => x.id === e.fid);
      if (b && b.kat === 'İçecekler' && b.k >= 25 && b.c >= 5 && !/ayran|kefir|süt|bira|rakı|şarap/i.test(b.ad)) return true;
    }
  }
  return false;
}

// Görev tamamlandı mı? Otomatik görevler veriden, elle olanlar işaretten okunur.
export function gorevTamam(gorev, a) {
  const s = store.get();
  const isaretli = s.program?.isaret?.[a]?.includes(gorev.id);
  const k = gorev.kontrol;
  if (!k) return !!isaretli;
  const g = gunOku(a);
  const t = gunToplam(a);
  const pl = plan();
  if (k === 'tarti') return s.tarti.some((x) => x.t === a);
  if (k.startsWith('tanis:')) return tanisCevaplandi(k.slice(6), s);
  if (k === 'ogunler3') return ['kahvalti', 'ogle', 'aksam'].every((o) => g?.ogun?.[o]?.length);
  if (k === 'tamam') return !!g?.tamam;
  // Sıra 9 / P1-6: grafiklerdeki "Hedefte (±%7)" bandı ve haftanın özetindeki "aşmadın" sayımıyla aynı ölçüt (kaloriBandi üst sınırı)
  if (k === 'hedef') return tamamlanmis(a) && !!g?.tamam && t.k > 0 && t.k <= kaloriBandi(gunHedefi(a, pl)).ust;
  if (k === 'protein') return t.p >= pl.protein * 0.8;
  if (k === 'su') return t.su >= suHedefi(s.profil, g);
  if (k === 'sivi') return !!g?.tamam && !sekerliIcecekVar(g);
  if (k === 'tansiyon') return (s.saglikVeri?.tansiyon || []).some((x) => x.t === a);
  if (k === 'olcu4') { const o = s.olcum.find((x) => x.t === a); return !!(o && o.boyun && o.bel && o.karin && o.kalca); }
  if (k === 'ozet') return !!isaretli;
  if (k === 'antrenman') return antrenmanYapildi(a, s);
  if (k === 'adimHedef') return (g?.adim || 0) >= adimHedefi(a, s).hedef; // Sıra 9 / P1-5: Bugün'deki kutuyla aynı sayı
  if (k === 'cayseker') {
    const sy = g?.sayac || {};
    if (!g?.tamam || !(sy.cay > 0)) return false;
    let toplam = 0, n = 0;
    for (let i = 1; i <= 7; i++) { const o = gunOku(gunEkle(a, -i))?.sayac; if (o?.cay) { toplam += o.seker || 0; n++; } }
    const sinir = n ? Math.floor(toplam / n / 2) : Math.floor(sy.cay / 2);
    return (sy.seker || 0) <= sinir;
  }
  if (k.startsWith('kart:')) return s.gorulenKart.includes(k.slice(5)) && (!!isaretli || gorulmeTarihi(k.slice(5)) <= a);
  if (k.startsWith('adim:')) return (g?.adim || 0) >= +k.slice(5);
  if (k.startsWith('yuruyus:')) return (g?.hareket || []).filter((h) => /yuruyus/.test(h.tip || '')).reduce((x, h) => x + h.dk, 0) >= +k.slice(8);
  return !!isaretli;
}
function gorulmeTarihi(id) {
  return store.get().gorulenKartTarih?.[id] || '0000';
}

// Görev metni: adım hedefi gibi güne göre değişenler burada hesaplanır.
export function gorevMetni(g, a) {
  if (g.kontrol === 'adimHedef') return `${adimHedefi(a).hedef.toLocaleString('tr-TR')} adım at (bu haftanın hedefi)`;
  return g.metin;
}

export function isaretDegistir(a, id, deger) {
  store.guncelle((s) => {
    s.program.isaret ??= {};
    const l = new Set(s.program.isaret[a] || []);
    if (deger ?? !l.has(id)) l.add(id); else l.delete(id);
    s.program.isaret[a] = [...l];
  });
}

export function gunTamamMi(a) {
  const gg = gununGorevleri(a);
  return !!gg && gg.gorevler.every((g) => gorevTamam(g, a));
}

// Kartı aç ve "okundu" olarak işaretle.
// Bilgi kartı artık kaydırmalı hikâye; son karta gelince "okundu" (program görevi bununla işaretlenir).
// Araçlar › Bilgi kartları'ndan okunan kart da görevi işaretler (js/views/daha.js kartlarAc).
export function bilgiKartiIsaretle(id, a = anahtar()) {
  if (!BILGI_KARTLARI.some((x) => x.id === id)) return;
  store.guncelle((s) => {
    if (!s.gorulenKart.includes(id)) s.gorulenKart.push(id);
    s.gorulenKartTarih ??= {};
    s.gorulenKartTarih[id] ??= a;
  });
}
export async function bilgiKartiAc(id, a = anahtar()) {
  const k = BILGI_KARTLARI.find((x) => x.id === id);
  if (!k) return;
  const isaretle = () => bilgiKartiIsaretle(id, a);
  const h = await hikayeAcId(id, { onBitir: isaretle }).catch(() => null);
  if (h) return;
  sayfaAc({
    baslik: 'Bilgi kartı', sinif: 'as as-kart',
    icerik: `<div class="mk-bilgi"><h3>${esc(k.baslik)}</h3><p>${esc(k.metin)}</p></div>
      <button class="dugme tam" data-kapat>${ikon('tamam', 'k')} Okudum</button>`,
  });
  isaretle();
}

// ---------- Haftalık özet ----------
function trendTarihte(tr, a) {
  let v = null;
  for (const x of tr) { if (x.t <= a) v = x.trend; else break; }
  return v;
}

export function haftaOzeti(a = anahtar()) {
  const s = store.get();
  const pl = plan();
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(a, i - 6));
  let kayit = 0, ortGun = 0, tamam = 0, k = 0, p = 0, su = 0, adim = 0, adimGun = 0, gorevToplam = 0, gorevBiten = 0, hedefAlti = 0;
  const kayitGunleri = [], hedefGunleri = [];
  const bant = kaloriBandi(pl.hedef); // grafikle aynı ölçüt (A5)
  const bantlar = gunler.map((d) => { const f = esnekFark(d, pl); return f ? kaloriBandi(pl.hedef + f) : bant; }); // Y8b: günün kendi hedefi
  for (const [i, d] of gunler.entries()) {
    const t = gunToplam(d);
    const g = gunOku(d);
    if (t.kayit) kayit++;
    kayitGunleri.push(!!t.kayit);
    // Sıra 9 / P1-7: sayım ve ortalamalar yalnız tamamlanmış günlerden. Eskiden geçmiş her kayıtlı gün sayılıyordu: yalnız
    // kahvaltı yazılan gün "Altında" ve "hedefi aşmadın" sayılıyor, ortalamayı da düşürüyordu.
    hedefGunleri.push(!!t.kayit && tamamlanmis(d) && bolge(t.k, bantlar[i].alt, bantlar[i].ust) !== 'ust'); // A5: grafik ve sayımla aynı ölçüt
    if (t.kayit && tamamlanmis(d)) { ortGun++; k += t.k; p += t.p; if (bolge(t.k, bantlar[i].alt, bantlar[i].ust) !== 'ust') hedefAlti++; }
    if (tamamlanmis(d)) tamam++;
    su += t.su;
    if (g?.adim) { adim += g.adim; adimGun++; }
    const gg = gununGorevleri(d);
    if (gg) { gorevToplam += gg.gorevler.length; gorevBiten += gg.gorevler.filter((x) => gorevTamam(x, d)).length; }
  }
  const tr = trend();
  const t1 = trendTarihte(tr, a), t0 = trendTarihte(tr, gunEkle(a, -7));
  // Sıra 10: haftanın tartı günleri (tartısız haftada "Trend …" notu yerine tartı notu)
  const tartiGunleri = gunler.map((d) => s.tarti.some((x) => x.t === d));
  return {
    gunler, kayit, ortGun, tamam, hedefAlti, kayitGunleri, hedefGunleri, bant, bantlar, tartiGunleri, tarti: tartiGunleri.filter(Boolean).length,
    ortK: ortGun ? k / ortGun : 0, ortP: ortGun ? p / ortGun : 0, ortSu: su / 7, ortAdim: adimGun ? adim / adimGun : 0,
    degisim: t1 != null && t0 != null ? t1 - t0 : null,
    gorevToplam, gorevBiten, pl,
  };
}

function kocNotu(o, programGun) {
  // Sıra 0: kayıt modunda hedef karşılaştırması yok; yalnız kayıt düzeni
  if (kayitModu()) return o.kayit < 4
    ? { baslik: 'Önce kayıt alışkanlığı', metin: 'Bu hafta 4 günden az yazdın. Gelecek hafta yemekten hemen sonra yazmayı dene.' }
    : { baslik: 'Düzenli kayıt', metin: `${o.kayit} gün yazdın. Doktor raporu Araçlar ve ayarlar’da hazır.` };
  if (o.kayit < 4) return { baslik: 'Önce kayıt alışkanlığı', metin: 'Bu hafta 4 günden az yazdın. Gelecek hafta yemekten hemen sonra, en yakın yemeği seç.' };
  // Sıra 9 / P1-7: 1. hafta yargılamaz: yalnız kayıt sayısı ve tamamlanan günlerin ortalaması; renk, "fark" ve "aşmadın" yok
  if (programGun && programGun <= 7) return { baslik: 'İlk haftayı bitirdin', metin: `${o.kayit} gün yazdın${o.ortGun ? `; tamamlanan ${o.ortGun} günde ortalama ${sayi(o.ortK)} kcal` : ''}. Gelecek hafta günlük hedefle başlıyoruz (≈${sayi(o.pl.hedef)} kcal). Bu hafta kilo hızlı düştüyse çoğu sudur, şaşırma.` };
  if (o.ortK > o.pl.hedef * 1.08) return { baslik: 'Bütçe biraz aşılıyor', metin: `Ortalama ${sayi(o.ortK)} kcal, hedefin ${sayi(o.pl.hedef)}. Gelecek hafta yalnız birini azalt: içecek, ekmek ya da yağ.` };
  if (o.ortP < o.pl.protein * 0.7 && !proteinOnerisiKapali()) return { baslik: 'Protein geride', metin: `Ortalama ${sayi(o.ortP)} g protein, hedef ${o.pl.protein} g. Kahvaltıya yumurta, öğle ve akşama avuç içi kadar et ya da baklagil ekle.` };
  // Sıra 10 (30 günlük yolculuk denetimi, P2): hiç tartı yoksa trend bu haftayı göstermez; "Güzel bir hafta, trend …" yerine
  if (o.tarti === 0) return { baslik: 'Bu hafta tartı yok', metin: 'Gelecek hafta en az 3 sabah, aç karnına tartıl.' };
  if (o.degisim != null && o.degisim > 0.2) return { baslik: 'Trend bu hafta yukarı', metin: 'Tuz ve su trendi oynatabilir. İki hafta üst üste yükselirse porsiyonlarını elinle ölç.' };
  return { baslik: 'Güzel bir hafta', metin: `Trend ${o.degisim != null ? isaretli(o.degisim) + ' kg' : 'oluşuyor'}, ${o.hedefAlti}/${o.ortGun} gün hedefi aşmadın.` };
}

// Y-05 (1.15.0): koç notu kısa kart. Seviye ve simge, tek cümle, tek eylem; rakamlar küçük çubukta (aralikSeridi) ya da
// gün noktalarında; yukarıdaki uzun metin (?) kart penceresinde (bilgi kaybolmaz).
const kalOlcek = (deger, hedef) => ({ enAz: Math.round(hedef * 0.5), enCok: Math.round(Math.max(hedef * 1.5, deger * 1.1)), bant: ((b) => [b.alt, b.ust])(kaloriBandi(hedef)), olcek: [hedef] });
export function kocNotuKarti(o, programGun, a = anahtar()) {
  const not = kocNotu(o, programGun);
  const gunNokta = (dolu, etiket) => gunNoktalari(o.gunler.map((d, i) => ({ ad: d === anahtar() ? 'Bugün' : gunKisa(d), dolu: dolu[i] })), etiket);
  const kalSerit = () => aralikSeridi({ ...kalOlcek(o.ortK, o.pl.hedef), deger: o.ortK, yaz: (v) => `${sayi(v)} kcal`,
    sen: `${sayi(o.ortK)} / ${sayi(o.pl.hedef)} kcal`, etiket: `Ortalama ${sayi(o.ortK)} kcal, hedef ${sayi(o.pl.hedef)} kcal` });
  const yemek = (ogun, ara) => `data-ozet-yemek="${ogun}"${ara ? ` data-ozet-ara="${ara}"` : ''}`;
  const KART = {
    'Önce kayıt alışkanlığı': { seviye: 'dikkat', simge: 'takvimOnay', cumle: 'Gelecek hafta tek hedefin her gün yazmak.',
      gorsel: () => gunNokta(o.kayitGunleri, `Bu hafta ${o.kayit} gün kayıt var`), eylem: { ad: 'Bugünü yaz', attr: yemek('') }, cizim: (C) => C.hafta(o.kayitGunleri.map((x) => (x ? 'i' : ''))) },
    'İlk haftayı bitirdin': { seviye: 'bilgi', simge: 'takvimOnay', cumle: 'Gelecek hafta günlük hedefle başlıyoruz.',
      gorsel: () => gunNokta(o.kayitGunleri, `Bu hafta ${o.kayit} gün kayıt var`), eylem: { ad: 'Öğünlere git', attr: 'data-ozet-git="ogunler"' }, cizim: (C) => C.hafta(o.kayitGunleri.map((x) => (x ? 'i' : ''))) },
    'Bütçe biraz aşılıyor': { seviye: 'dikkat', simge: 'alev', cumle: 'Gelecek hafta yalnız bir şeyi değiştir.',
      gorsel: kalSerit, eylem: { ad: 'Gizli kalorileri gör', attr: 'data-hikaye="gorev-gizli"' }, cizim: (C) => C.halka(1, 'y', `${sayi(o.ortK)} kcal`, `hedef ${sayi(o.pl.hedef)} kcal`) },
    'Protein geride': { seviye: 'dikkat', simge: 'protein', cumle: 'Her öğüne avuç içi kadar protein ekle.',
      gorsel: () => aralikSeridi({ deger: o.ortP, enAz: 0, enCok: Math.round(Math.max(o.pl.protein * 1.25, o.ortP * 1.1)), bant: [Math.round(o.pl.protein * 0.8), Math.round(o.pl.protein * 1.25)], olcek: [0, o.pl.protein],
        yaz: (v) => `${sayi(v)} g`, sen: `${sayi(o.ortP)} / ${sayi(o.pl.protein)} g`, etiket: `Ortalama protein ${sayi(o.ortP)} g, hedef ${sayi(o.pl.protein)} g` }),
      eylem: { ad: 'Kahvaltıya yumurta ekle', attr: yemek('kahvalti', 'yumurta') }, cizim: (C) => C.el('avuc-ici') },
    'Bu hafta tartı yok': { seviye: 'bilgi', simge: 'kilo', cumle: 'Gelecek hafta en az 3 sabah tartıl.',
      gorsel: () => gunNokta(o.tartiGunleri, 'Bu hafta tartı yok'), eylem: { ad: 'Nasıl tartılırım?', attr: 'data-hikaye="gorev-tarti"' }, cizim: (C) => C.tarti() },
    'Trend bu hafta yukarı': { seviye: 'bilgi', simge: 'kilo', cumle: 'Kısa süreli oynama olağan; kaydı sürdür.',
      gorsel: () => '', eylem: { ad: 'Porsiyonu el ölçüsüyle', attr: 'data-hikaye="porsiyon"' }, cizim: (C) => C.zigzag() },
    // Sıra 0: kayıt modunun notu (hedef karşılaştırması yok)
    'Düzenli kayıt': { seviye: 'bilgi', simge: 'takvimOnay', cumle: 'Kayıtların doktorunla konuşurken işine yarar.',
      gorsel: () => gunNokta(o.kayitGunleri, `Bu hafta ${o.kayit} gün kayıt var`), eylem: { ad: 'Tamam', attr: 'data-kapat' }, cizim: (C) => C.tik() },
    'Güzel bir hafta': { seviye: 'bilgi', simge: 'takvimOnay', cumle: `Trend ${o.degisim != null ? isaretli(o.degisim) + ' kg' : 'oluşuyor'}; aynı şekilde devam.`,
      gorsel: () => gunNokta(o.hedefGunleri, `${o.hedefAlti}/${o.ortGun} gün hedefi aşmadın`), eylem: { ad: 'Tamam', attr: 'data-kapat' }, cizim: (C) => C.haftaSimge(['i', 'i', 'i', 'i', 'i', 'i', 'i'], 'tikIc', 'güzel bir hafta') },
  }[not.baslik];
  // Uzun metin cümle cümle kart pencerede (her kartta en çok 2 cümle)
  const cumleler = not.metin.replace(/([.!?])\s+/g, '$1\u0000').split('\u0000');
  const parcalar = [];
  for (let i = 0; i < cumleler.length; i += 2) parcalar.push(cumleler.slice(i, i + 2).join(' '));
  const soru = ayrintiSoru(`ozet-${a}`, not.baslik, (C) => parcalar.map((m, i) => ({ gorsel: i === 0 ? KART.cizim(C) : C.hedefTahta(), baslik: i === 0 ? not.baslik : 'Ne yapabilirsin?', metin: m })));
  return kocKarti({ seviye: KART.seviye, simge: KART.simge, ust: 'Haftanın notu', baslik: `${not.baslik} ${soru}`, metin: esc(KART.cumle), gorsel: KART.gorsel(),
    eylemler: [{ ...KART.eylem, birincil: true }], veri: 'data-ozet-not', sinif: 'ozet-koc' });
}

// Haftalık özette kilo (İnceleme 3, madde 3; Bugün kilo kartıyla aynı kural, calc.js kiloOzeti): büyük sayı haftanın son
// tartısı. İlk hafta: tartı noktaları (data-ozet-kilo-noktalar, açılınca çizilir) ve ilk tartıdan fark. Sonra: haftalık çip,
// "trend … kg" ve 7 günün mini grafiği (soluk tartılar + trend, y yalnız veriden, koridor kırpılır).
function kiloKutusu(a) {
  const s = store.get(), ko = kiloOzeti(s, { bugun: a, bas: gunEkle(a, -6) });
  if (!ko) return '<div><div class="etiket">Kilo</div><div class="deger">—</div></div>';
  const m = kiloMetinleri(ko), l = ko.noktalar;
  const kor = ko.koridor && new Map(ko.koridor.map((k) => [k.t, [k.alt, k.ust]])), kl = kor ? l.map((x) => kor.get(x.t)) : null;
  const grafik = ko.ilkHafta ? '<div class="ozet-kilo-noktalar" data-ozet-kilo-noktalar></div>'
    : miniBolge(l.map((x) => x.trend), { soluk: l.map((x) => x.kg), tarihler: l.map((x) => x.t), koridor: kl?.every(Boolean) ? kl : null, yAralik: ko.yAralik, bantRenk: 'var(--g-bant)', genislik: 120, yukseklik: 34, etiket: `Bu hafta: ${m.etiket}` });
  return `<div class="ozet-kilo"><div class="ozet-kilo-bas"><span class="etiket">Kilo</span>${kiloCipi(m)}</div>
    <div class="deger">${m.deger} kg</div><div class="ozet-kilo-alt">${m.alt}</div>${grafik}</div>`;
}
// Denetim 8 / C44: "Kayıt 7/7 gün" kutusunun altında 7 nokta (kayıtlı gün dolu); kutunun yarısı boş kalmaz
export const kayitNoktalari = (o) => `<div class="ozet-noktalar" role="img" aria-label="${o.gunler.map((d, i) => `${gunKisa(d)} ${o.kayitGunleri[i] ? 'kayıtlı' : 'kayıt yok'}`).join(', ')}">${o.kayitGunleri.map((k) => `<i${k ? ' class="dolu"' : ''}></i>`).join('')}</div>`;
export function haftaOzetiAc(a = anahtar(), { isaretle = true } = {}) {
  const o = haftaOzeti(a);
  const pg = programGunu(a);
  // Sıra 0: kayıt modunda kalori grafiği hedef çizgisi ve bant olmadan; "hedef" yerine harcama, "aşmadın" sayımı yok
  const kayit = kayitModu();
  // Sıra 9 / P1-7: programın 1. haftası (öğrenme haftası): grafikte bant ve renk yok, "aşmadın" sayımı yok
  const ilk = !kayit && !!pg && pg <= 7;
  const yalin = kayit || ilk;
  const O = (x, h) => (h > 0 ? x / h : 0);
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Haftanın özeti', sinif: 'as as-ozet hafta-ozeti',
    icerik: `
      <p class="oz-tarih">${tarihYaz(o.gunler[0], true)} – ${tarihYaz(a, true)}</p>
      <div class="istatistik ozet-kutular">
        <div><div class="etiket">Kayıt</div><div class="deger">${o.kayit}/7 gün</div>${kayitNoktalari(o)}</div>
        ${kiloKutusu(a)}
      </div>
      <div class="g-kart haftalik-kalori"><div class="g-bas"><h3 class="g-ad">Kalori, 7 gün</h3><span class="g-donem">${kayit ? `harcaman ≈${sayi(o.pl.hedef)} kcal` : ilk ? ogrenmeHedefYazisi(o.pl) : `hedef ${sayi(o.pl.hedef)} kcal`}</span></div>
        <div class="g-cizim" data-hafta-kalori></div>
        ${yalin ? '' : lejant([{ renk: RENK.aralik, ad: 'Hedefte (±%7)' }, { renk: RENK.alt, ad: 'Altında' }, { renk: RENK.ust, ad: 'Üstünde' }])}</div>
      <div class="yigin ozet-notlar">${kocNotuKarti(o, pg, a)}${icgoruKocKarti(haftalikIcgoru(a), a)}</div>
      <div class="pl-kutular">
        ${veriKutu({ simge: 'ogun', ad: 'Ortalama kalori', deger: o.ortGun ? sayi(o.ortK) : '—', birim: o.ortGun ? 'kcal' : '', oran: yalin ? null : O(o.ortK, o.pl.hedef), sinif: 'genis',
          alt: kayit ? `harcaman ≈${sayi(o.pl.hedef)} kcal, ${o.ortGun ? `${o.ortGun} biten günden` : 'biten gün yok'}` : ilk ? (o.ortGun ? `${o.ortGun} tamamlanan günden` : 'Tamamlanan gün yok') : `hedef ${sayi(o.pl.hedef)} kcal, ${o.ortGun ? `${o.hedefAlti}/${o.ortGun} gün hedefi aşmadın` : 'biten gün yok'}` })}
        ${veriKutu({ simge: 'protein', ad: 'Ortalama protein', deger: o.ortGun ? sayi(o.ortP) : '—', birim: o.ortGun ? 'g' : '', alt: `hedef ${o.pl.protein} g`, oran: O(o.ortP, o.pl.protein) })}
        ${veriKutu({ simge: 'su', ad: 'Ortalama su', deger: ondalik(o.ortSu / 1000), birim: 'L', alt: `hedef ${ondalik(o.pl.su / 1000)} L`, oran: O(o.ortSu, o.pl.su) })}
        ${veriKutu({ simge: 'adim', ad: 'Ortalama adım', deger: o.ortAdim ? sayi(o.ortAdim) : '—', alt: o.ortAdim ? ondalik(adimKm(o.ortAdim)) + ' km' : '' })}
        ${o.gorevToplam ? veriKutu({ simge: 'yildiz', ad: 'Görevler', deger: `${o.gorevBiten}/${o.gorevToplam}`, oran: O(o.gorevBiten, o.gorevToplam) }) : ''}
        ${veriKutu({ simge: 'takvimOnay', ad: 'Tamamlanmış gün', deger: `${o.tamam}/7`, oran: o.tamam / 7, sinif: 'genis', alt: kayit ? 'Özet ve doktor raporu bu günlerden' : 'Gerçek harcaman bu günlerden hesaplanır' })}
      </div>`,
  });
  const kal = o.gunler.map((d) => { const t = gunToplam(d); return t.kayit ? t.k : NaN; });
  // Sıra 9 / P1-7: tamamlanmamış günler (bugün dahil) bölge rengi almaz
  const eksik = o.gunler.map((d, i) => (Number.isFinite(kal[i]) && !tamamlanmis(d) ? i : -1)).filter((i) => i >= 0);
  grafikYerlestir(sayfa.querySelector('[data-hafta-kalori]'), (w) => hedefKutulari({ degerler: kal, hedef: o.pl.hedef, bant: yalin ? null : o.bantlar, durumsuz: yalin,
    etiketler: o.gunler.map((d) => (d === anahtar() ? 'Bugün' : gunKisa(d))), bugun: o.gunler.at(-1) === anahtar() && Number.isFinite(kal.at(-1)) ? 6 : null, devam: eksik, tarihler: o.gunler, birim: 'kcal', genislik: w, yukseklik: 160, etiket: kayit ? `Bu haftanın kalorisi, harcaman ≈${sayi(o.pl.hedef)} kcal` : `Bu haftanın kalorisi, hedef ${sayi(o.pl.hedef)} kcal` }));
  const kOz = kiloOzeti(store.get(), { bugun: a });
  if (kOz?.ilkHafta) grafikYerlestir(sayfa.querySelector('[data-ozet-kilo-noktalar]'), (w) => tartiNoktalari(kOz.noktalar, { yAralik: kOz.yAralik, genislik: w, yukseklik: 40, etiket: kiloMetinleri(kOz).etiket }));
  grafikBagla(sayfa);
  // Y-05 koç kartlarının tek eylemi: öğün ekle (ör. kahvaltıya yumurta, arama dolu açılır), Öğünler'e git, plan yaz
  sayfa.addEventListener('click', async (e) => {
    const y = e.target.closest('[data-ozet-yemek]');
    if (y) {
      const { yemekEkleAc } = await import('./yemekSec.js');
      yemekEkleAc({ tarih: anahtar(), ...(y.dataset.ozetYemek ? { ogun: y.dataset.ozetYemek } : {}) });
      const ara = y.dataset.ozetAra, g = ara && [...document.querySelectorAll('.yemek-sayfa [data-ara]')].at(-1);
      if (g) { g.value = ara; g.dispatchEvent(new Event('input', { bubbles: true })); }
      return;
    }
    const git = e.target.closest('[data-ozet-git]');
    if (git) { kapat(); setTimeout(() => { location.hash = '#/' + git.dataset.ozetGit; }, 260); return; }
    if (e.target.closest('[data-eger-ac]')) (await import('./kocEkran.js')).egerPlanlariAc();
  });
  if (isaretle) isaretDegistir(a, 'ozet', true);
}

// ---------- Günü tamamla (Sıra 9 / P1-11, KOORDINASYON §8.5) ----------
// "Günü tamamla" artık gün özeti ve yarın için tek öneri gösterir (alt sayfa). Akşam (20:00'den sonra) Bugün'de, gün
// tamamlanmamışsa ve kayıt varsa, öne çıkan satır (görev satırı) "Günü tamamla" önerisine döner (Ö-09: yalnız en üstteki
// öne çıkan kart değişir, ekran sırası değişmez). Açık görev varsa önce o; yalnız gün sonu görevleri (hedef, şekerli
// içecek, çay şekeri; tamamlanınca işaretlenir) ya da hiç görev kalmadıysa öneri gelir.
export const GUN_SONU_SAAT = 20;
// Yarın için tek öneri: ilk uyan kural (kayıt eksikse önce kayıt; 1. hafta ve kayıt modunda kalori yargısı yok)
export function yarinOnerisi(a = anahtar()) {
  const s = store.get(), pl = plan(), t = gunToplam(a), g = gunOku(a);
  const yalin = sadeceKayit(a, s.profil);
  if (!['kahvalti', 'ogle', 'aksam'].every((o) => g?.ogun?.[o]?.length)) return 'Yarın üç ana öğünü de yaz; yemekten hemen sonra yazmak en kolayı.';
  if (!yalin && t.k > kaloriBandi(gunHedefi(a, pl)).ust) return 'Yarın normal planına dön; telafi için aç kalma.';
  if (!proteinOnerisiKapali() && t.p < pl.protein * 0.8) return 'Yarın kahvaltıya yumurta ya da lor ekle.';
  if (t.su < suHedefi(s.profil, g)) return 'Yarın yanında bir şişe su taşı.';
  if ((g?.adim || 0) < adimHedefi(a, s).hedef * 0.7) return 'Yarın yemekten sonra 10 dakika yürü.';
  return 'Bugün dengeliydi; yarın aynı düzen.';
}
export function gunOzetiHtml(a = anahtar()) {
  const s = store.get(), pl = plan(), t = gunToplam(a), g = gunOku(a);
  const kayit = kayitModu(s.profil), yalin = sadeceKayit(a, s.profil);
  const gg = gununGorevleri(a), yarin = gununGorevleri(gunEkle(a, 1));
  const biten = gg ? gg.gorevler.filter((x) => gorevTamam(x, a)).length : 0;
  const suH = suHedefi(s.profil, g), O = (x, h) => (h > 0 ? x / h : 0);
  return `<div class="pl-kutular" data-gun-ozeti>
      ${veriKutu({ simge: 'ogun', ad: 'Kalori', deger: sayi(t.k), birim: 'kcal', sinif: 'genis', alt: kayit ? `harcaman ≈${sayi(pl.hedef)}` : yalin ? '' : `hedef ${sayi(gunHedefi(a, pl))}`, oran: kayit || yalin ? null : O(t.k, gunHedefi(a, pl)) })}
      ${veriKutu({ simge: 'protein', ad: 'Protein', deger: sayi(t.p), birim: 'g', alt: `hedef ${sayi(pl.protein)}`, oran: O(t.p, pl.protein) })}
      ${veriKutu({ simge: 'su', ad: 'Su', deger: ondalik(t.su / 1000), birim: 'L', alt: `hedef ${ondalik(suH / 1000)}`, oran: O(t.su, suH) })}
      ${g?.adim ? veriKutu({ simge: 'adim', ad: 'Adım', deger: sayi(g.adim) }) : ''}
      ${gg ? veriKutu({ simge: 'yildiz', ad: 'Görevler', deger: `${biten}/${gg.gorevler.length}`, oran: O(biten, gg.gorevler.length) }) : ''}
    </div>
    <div class="pl-sapma oz-oneri rk" style="${renkStili('ampul')}">${simgeGlif('ampul', 32)}<h3>Yarın için tek öneri</h3><p data-yarin-oneri>${esc(yarinOnerisi(a))}</p></div>
    ${yarin ? `<p class="ikincil oz-yarin">Yarın: ${esc(yarin.baslik)}</p>` : ''}`;
}
export function gunuTamamlaAc(a = anahtar()) {
  const { sayfa, kapat } = sayfaAc({ baslik: 'Günün özeti', sinif: 'as as-ozet', icerik: '<div data-gun-sonu></div>' });
  const ic = sayfa.querySelector('[data-gun-sonu]');
  const ciz = () => {
    const tamam = !!gunOku(a)?.tamam;
    ic.innerHTML = `${gunOzetiHtml(a)}<button class="dugme tam" style="margin-top:var(--b-4)" ${tamam ? 'data-kapat' : 'data-gun-sonu-tamam'}>${tamam ? 'Tamam' : `${ikon('tamam', 'k')} Günü tamamla`}</button>`;
  };
  ciz();
  sayfa.addEventListener('click', (e) => {
    if (!e.target.closest('[data-gun-sonu-tamam]')) return;
    store.guncelle(() => { gun(a).tamam = true; });
    bildir('Gün tamamlandı');
    ciz();
  });
  return { kapat };
}
// Akşam satırı gerekli mi? (gorevSatiri çağırır)
export function gunSonuOnerisi(a, saat, gg, i) {
  if (a !== anahtar() || saat < GUN_SONU_SAAT) return false;
  const g = gunOku(a);
  if (g?.tamam || !gunToplam(a).kayit) return false;
  return !gg || i < 0 || gorevGrubu(gg.gorevler[i]) === 'gunSonu';
}
const gunSonuSatiri = (a, kutular = '') => `<section class="kart gorev-kart gorev-satir gun-sonu" data-gun-sonu-satir>${kutular}
    <div class="gk simdi" style="--gk:${SIMGELER.takvimOnay.r2}"><span class="gs-simge">${simgeKutusu('takvimOnay', 40)}</span>
    <button class="esnek gs-metin" data-gunu-tamamla><span>Akşam</span><b>Günü tamamla: bugünün özeti</b></button><i class="gk-ok" aria-hidden="true">${ikon('sag', 'k')}</i></div>
  </section>`;

// ---------- Uzun yokluktan dönüş (Sıra 9 / P1-8) ----------
// 3 günden uzun yoklukta program kendiliğinden durmaz; dönüş kartı "Kaldığın günden devam et" seçeneği sunar. Seçilirse
// programın başlangıcı yoklukta geçen gün kadar ileri alınır: bugün, son kayıt gününün ertesi program günü olur (ör. 7. günde
// bırakıp 13. gün dönen 8. günden, "Bütçe haftası başlıyor"dan sürer). Kayıtlar ve işaretler tarihe bağlı, silinmez.
// Neden kendiliğinden duraklatma değil: başlangıç tarihi bütçe haftasını, öğrenme haftasını ve tanışma sorularını da
// belirler; kullanıcı haberi olmadan takvimin kaymasını istemeyebilir. Seçim kullanıcıda, varsayılan eski davranış.
export const DONUS_ESIK = 3;
export function donusTeklifi(donus, a = anahtar(), s = store.get()) {
  if (!donus || donus.bosGun <= DONUS_ESIK || !s.program?.aktif || !s.program?.baslangic) return null;
  const son = programGunu(donus.sonKayit), simdi = programGunu(a);
  if (!son || son >= PROGRAM_GUN || !simdi || simdi <= son + 1) return null;
  return { son, simdi, devam: son + 1, kaydir: simdi - son - 1 };
}
export function programiKaydir(gun) {
  if (!(gun > 0)) return;
  store.guncelle((d) => { d.program.baslangic = gunEkle(d.program.baslangic, gun); });
}

// ---------- Haftalık geçiş (Sıra 9 / P1-1) ----------
// Programın 2., 3. ve 4. haftasının ilk günü (8., 15., 22. gün) Bugün'ün üstünde bir kez "… haftası başlıyor" kartı:
// haftanın amacı ve "Haftanın planı" (gorevKarti: hafta tanıtımı, günün görevleri, haftanın noktaları). Kapatılınca o
// hafta için bir daha çıkmaz (program.haftaGoruldu). 1. hafta kurulumla ve tanıtım turuyla başlar, kart yok.
export function haftaBaslangici(a = anahtar(), s = store.get()) {
  if (a !== anahtar() || !s.program?.aktif) return null;
  const gg = gununGorevleri(a);
  if (!gg || gg.rutin || !gg.hafta || gg.haftaGunu !== 1 || gg.hafta.no < 2) return null;
  if (s.program.haftaGoruldu?.[gg.hafta.no]) return null;
  return gg.hafta;
}
export function haftaBaslangicKarti(a = anahtar()) {
  const h = haftaBaslangici(a);
  if (!h) return '';
  // K8 (Bugün ≤ 120 kelime, yolculuk-15 = 3. haftanın ilk günü): haftanın amacı Bugün'de yazılmaz, "Haftanın planı" alt
  // sayfasında (gorevKarti) tam yazar. Kartın tamamı dokunulabilir; X en yakın öğe olduğu için kapatma ayrı kalır.
  return kocKarti({ seviye: 'bilgi', simge: 'baslangic', ust: `${h.no}. hafta`, baslik: `${esc(h.ad)} başlıyor`, sinif: 'kk-dokun',
    kapatilabilir: `data-hafta-kapat="${h.no}"`, veri: `data-hafta-baslangic data-hafta-plan="${h.no}" role="button" tabindex="0" aria-label="${esc(h.ad)}: haftanın planı"` });
}
export function haftaGoruldu(no) {
  store.guncelle((d) => { d.program.haftaGoruldu = { ...(d.program.haftaGoruldu || {}), [no]: anahtar() }; });
}
// Haftanın planı: tam görev kartı (hafta tanıtımı, görevler, haftanın noktaları) alt sayfada; dokunuşlar Bugün'deki gibi
export function haftaPlaniAc(a, eylemler) {
  const { sayfa, kapat } = sayfaAc({ baslik: 'Bu hafta', sinif: 'as as-program bu-hafta', icerik: '<div data-hafta-plan-ic></div>' });
  const ic = sayfa.querySelector('[data-hafta-plan-ic]');
  const ciz = () => { ic.innerHTML = gorevKarti(a); };
  ciz();
  sayfa.addEventListener('click', (e) => {
    const eylem = e.target.closest('[data-gorev-eylem], [data-gorev-nasil], [data-program]');
    if (eylem && !e.target.closest('[data-gorev-nasil]')) kapat();
    if (gorevTiklama(e, a, eylemler)) setTimeout(() => { if (ic.isConnected) ciz(); }, 60);
  });
}

// ---------- Program bitişi (Sıra 9 / P1-2, KOORDINASYON §8.9) ----------
// 28. günün görevleri bitince (ya da 29.–35. günde, kapatılana kadar) Bugün'ün üstünde bir kez "Programı bitirdin" kartı
// ve "Bir ayda ne değişti": trend kilo (programın ilk tartısından bugüne), bel (programdaki ilk ölçüden son ölçüye), kayıt
// ve tamamlanan gün sayısı. Kayıt modunda (hamilelik / emzirme) kilo ve bel yok, yalnız kayıt.
export const PROGRAM_BITIS_SON_GUN = 35;
export function programBitisi(a = anahtar(), s = store.get()) {
  const bas = s.program?.baslangic;
  const n = programGunu(a);
  if (!bas || !s.program.aktif || !n || n < PROGRAM_GUN || n > PROGRAM_BITIS_SON_GUN || s.program.bitisGoruldu) return null;
  if (n === PROGRAM_GUN && !gunTamamMi(a)) return null;
  const gunler = Array.from({ length: PROGRAM_GUN }, (_, i) => gunEkle(bas, i));
  const kayit = gunler.filter((d) => gunToplam(d).kayit > 0).length;
  const tamam = gunler.filter((d) => tamamlanmis(d)).length;
  if (kayitModu(s.profil)) return { kayit, tamam, kilo: null, bel: null, kayitModu: true };
  const tr = trend().filter((x) => x.t >= bas);
  const kilo = tr.length >= 2 ? Math.round((tr.at(-1).trend - tr[0].trend) * 10) / 10 : null;
  const bl = (s.olcum || []).filter((o) => o.t >= bas && o.bel != null && o.bel !== '');
  const bel = bl.length >= 2 ? Math.round((bl.at(-1).bel - bl[0].bel) * 10) / 10 : null;
  return { kayit, tamam, kilo, bel, kayitModu: false };
}
export function programBitisKarti(a = anahtar()) {
  const o = programBitisSecenek(a);
  return o ? kocKarti(o) : '';
}
// Sıra 16 / K8: kartın kocKarti seçenekleri (Bugün'ün tek koç kartı sırası kısa hâlini bundan çizer)
export function programBitisSecenek(a = anahtar()) {
  if (a !== anahtar()) return null;
  const b = programBitisi(a);
  if (!b) return null;
  const rakam = (deger, birim, ad) => `<div><b>${deger}<small> ${birim}</small></b>${ad}</div>`;
  const kutular = b.kayitModu ? [rakam(b.kayit, '/ 28 gün', 'kayıt'), rakam(b.tamam, 'gün', 'tamamlandı')]
    : [b.kilo != null ? rakam(isaretli(b.kilo), 'kg', 'trend') : rakam(b.kayit, '/ 28 gün', 'kayıt'),
      b.bel != null ? rakam(isaretli(b.bel), 'cm', 'bel') : rakam(b.tamam, 'gün', 'tamamlandı')];
  return { seviye: 'bilgi', simge: 'baslangic', ust: 'Bir ayda ne değişti', baslik: 'Programı bitirdin', sinif: 'program-bitis',
    metin: b.kayitModu ? `28 günün ${b.kayit} gününde yazdın. Kayıtların doktorunla konuşurken işine yarar.`
      : `28 günün ${b.kayit} gününde yazdın. Bundan sonra haftalık rutin: her gün tartı ve kayıt, iki haftada bir ölçü.`,
    gorsel: `<div class="ikili-rakam kucuk">${kutular.join('')}</div>`, kapatilabilir: 'data-program-bitti-kapat',
    eylemler: [{ ad: 'Tamam', birincil: true, attr: 'data-program-bitti-kapat' }], veri: 'data-program-bitis' };
}

// ---------- Program genel görünümü ----------
// Y-10 haftalık yol haritası: dört hafta yatay şeritte (simge, ad, tek cümle, yedi gün noktası); günler yalnız seçili
// haftada. Açılışta içinde bulunulan hafta seçili; program başlamadıysa 1., bittiyse 4. hafta.
export const yolHaftasi = (n) => Math.min(PROGRAM_GUN / 7, Math.max(1, Math.ceil((n || 1) / 7)));
// Kutuda "2. hafta" zaten yazılı: "Bütçe haftası" → "Bütçe", "2. kayıt haftası" → "Kayıt"
export const yolAdi = (ad) => ad.replace(/^\d+\. /, '').replace(/ haftası$/, '').replace(/^./, (c) => c.toLocaleUpperCase('tr'));
// Günün hâli: bitti (görevlerin hepsi tamam), simdi (bugün), gecti (geçmiş, eksik), sonra
export function yolGunu(no, n, tamam) {
  if (n && no <= n && tamam) return 'bitti';
  return no === n ? 'simdi' : n && no < n ? 'gecti' : 'sonra';
}
export function programAc() {
  const s = store.get();
  const bugun = anahtar();
  const n = programGunu(bugun);
  const { PROGRAM: GUNLER, HAFTALAR: HAFTA_L } = programIcerigi(s.profil);
  const bas = s.program.baslangic;
  const hal = GUNLER.map((_, i) => { const a = bas ? gunEkle(bas, i) : null; return yolGunu(i + 1, n, !!a && a <= bugun && gunTamamMi(a)); });
  let secili = yolHaftasi(n);
  const durum = !n ? 'Dört hafta, her gün birkaç küçük görev.' : n <= PROGRAM_GUN ? `Bugün ${n}. gün.` : 'Programı bitirdin; şimdi haftalık rutindesin.';
  const gunleri = (no) => GUNLER.slice((no - 1) * 7, no * 7).map((g, i) => {
    const gunNo = (no - 1) * 7 + i + 1, h = hal[gunNo - 1];
    const a = bas ? gunEkle(bas, gunNo - 1) : null;
    return `<div class="liste-ogesi"${h === 'simdi' ? ' aria-current="date"' : ''}>
      <span class="gun-no ${h}">${h === 'bitti' ? ikon('tamam', 'k') : gunNo}</span>
      <span class="esnek"><b>${esc(g.baslik)}</b>${a ? ` <small>${tarihYaz(a, true)}</small>` : ''}<span>${g.gorevler.map((x) => esc(x.kontrol === 'adimHedef' ? 'Adım hedefi' : x.metin)).join(', ')}</span></span></div>`;
  }).join('');
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Başlangıç programı',
    sinif: 'tam-boy as as-program',
    icerik: `
      <p class="py-durum">${durum}${kayitModu(s.profil) ? ' Kilo vermeye yönelik görev yok.' : ''}</p>
      <div class="py-serit" role="group" aria-label="Haftalar">${HAFTA_L.map((h) => {
        const l = hal.slice((h.no - 1) * 7, h.no * 7), biten = l.filter((x) => x === 'bitti').length;
        return `<button class="py-hafta" data-yol-hafta="${h.no}" aria-pressed="${h.no === secili}" style="--h1:${SIMGELER[h.simge]?.r1};--h2:${SIMGELER[h.simge]?.r2}" aria-label="${h.no}. hafta, ${esc(h.ad)}. ${esc(h.kisa)}${biten ? ` ${biten} gün tamam.` : ''}">
          <span class="py-ust">${simgeKutusu(h.simge, 36)}<span class="py-no">${h.no}. hafta</span></span>
          <b>${esc(yolAdi(h.ad))}</b><span class="py-cumle">${esc(h.kisa)}</span>
          <span class="py-noktalar" aria-hidden="true">${l.map((x) => `<i class="${x}"></i>`).join('')}</span></button>`;
      }).join('')}</div>
      <div class="liste py-gunler" data-yol-gunler>${gunleri(secili)}</div>
      <div class="ikili-eylem">
        <button class="dugme hayalet" data-yeniden>Baştan başlat</button>
        <button class="dugme ikincil-d" data-kapat-prog>${s.program.aktif ? 'Kartı gizle' : 'Kartı göster'}</button>
      </div>`,
  });
  const serit = sayfa.querySelector('.py-serit');
  const gorunurYap = (yumusak) => {
    const d = serit.querySelector('[aria-pressed="true"]');
    serit.scrollTo({ left: d.offsetLeft - serit.offsetLeft - (serit.clientWidth - d.offsetWidth) / 2, behavior: yumusak ? 'smooth' : 'auto' });
  };
  requestAnimationFrame(() => gorunurYap(false));
  serit.addEventListener('click', (e) => {
    const d = e.target.closest('[data-yol-hafta]');
    if (!d || +d.dataset.yolHafta === secili) return;
    secili = +d.dataset.yolHafta;
    for (const x of serit.children) x.setAttribute('aria-pressed', x === d);
    sayfa.querySelector('[data-yol-gunler]').innerHTML = gunleri(secili);
    titret();
    gorunurYap(!azHareket());
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-yeniden]')) {
      if (await onayla('Kayıtların silinmez.', { baslik: 'Program baştan başlasın mı?', evet: 'Baştan başlat' })) { programBaslat(); kapat(); bildir('Program bugünden başladı'); }
      return;
    }
    if (e.target.closest('[data-kapat-prog]')) {
      store.guncelle((d) => { d.program.aktif = !d.program.aktif; d.program.kapatan = d.program.aktif ? null : 'kullanici'; });
      kapat();
    }
  });
}

// ---------- Bugün kartı ----------
export function gorevKarti(a) {
  const gg = gununGorevleri(a);
  if (!gg) return '';
  const s = store.get();
  const durumlar = gg.gorevler.map((g) => gorevTamam(g, a));
  const biten = durumlar.filter(Boolean).length;
  const hepsi = biten === gg.gorevler.length;
  const bugunMu = a === anahtar();

  // Haftanın 7 günü için nokta
  let noktalar = '';
  if (!gg.rutin) {
    const haftaBas = gg.gunNo - gg.haftaGunu + 1;
    noktalar = Array.from({ length: 7 }, (_, i) => {
      const no = haftaBas + i;
      const d = gunEkle(s.program.baslangic, no - 1);
      const sinif = d > anahtar() ? '' : gunTamamMi(d) ? 'bitti' : d === a ? 'simdi' : 'kacti';
      return `<span class="hafta-nokta ${sinif}" title="${no}. gün"></span>`;
    }).join('');
  }

  const yarin = gununGorevleri(gunEkle(a, 1));
  const eylemAd = {
    tarti: 'Tartı gir', yemek: 'Yemek ekle', olcu: 'Ölçü al', su: 'Su ekle', adim: 'Adım gir', hareket: 'Yürüyüş ekle',
    tamamla: 'Öğünlere git', oneri: 'Önerilere bak', ozet: 'Özeti aç', sayac: 'Çay sayacı', antrenman: 'Antrenmanı başlat', tahlil: 'Tahlil gir', haftalikMenu: 'Menüyü aç', tansiyon: 'Tansiyon gir',
  };
  return `
    <section class="kart gorev-kart genis ${hepsi ? 'bitti' : ''}">
      <div class="kart-bas">${simgeKutusu('yildiz', 32)}<h2>Bugünün görevi</h2>
        <button class="rozet sag" data-program style="border:0">${gg.rutin ? 'Rutin' : `${gg.hafta.no}. hafta, ${gg.gunNo}. gün`}</button></div>
      ${gg.hafta && gg.haftaGunu === 1
        ? `<div class="hafta-tanitim"><p class="gorev-hafta">${esc(gg.hafta.ad)} başlıyor</p><p>${esc(gg.hafta.amac)}</p></div>`
        : gg.hafta ? `<p class="gorev-hafta">${esc(gg.hafta.ad)}</p>` : ''}
      <h3 class="gorev-baslik">${esc(gg.baslik)}</h3>
      ${gg.not ? `<details class="gorev-not"><summary>Bugünün amacı</summary><p>${esc(gg.not)}</p></details>` : ''}
      <ul class="gorev-liste">
        ${gg.gorevler.map((g, i) => {
          const tamam = durumlar[i];
          const eylem = g.eylem?.startsWith('kart:') ? 'Kartı aç' : g.eylem?.startsWith('tanis:') ? 'Cevapla' : eylemAd[g.eylem];
          const sm = tamam ? 'spor' : { tarti: 'kilo', yemek: 'ogun', olcu: 'olcu', su: 'su', adim: 'adim', hareket: 'adim', antrenman: 'spor', tahlil: 'kalp', tansiyon: 'kalp', haftalikMenu: 'ogun', oneri: 'ogun' }[g.eylem] || 'yildiz';
          return `<li class="gorev rk ${tamam ? 'tamam' : ''}" style="${renkStili(sm)}">
            <button class="gorev-isaret" data-gorev="${i}" aria-pressed="${tamam}" aria-label="${esc(gorevMetni(g, a))}${g.kontrol && g.kontrol !== 'ozet' ? ' (kendiliğinden işaretlenir)' : ''}">${ikon('tamam', 'k')}</button>
            <div class="esnek">
              <b>${esc(gorevMetni(g, a))}</b>
              <div class="gorev-alt">
                ${!tamam && eylem ? `<button class="metin-dugme" data-gorev-eylem="${i}">${eylem} ${ikon('sag', 'k')}</button>` : ''}
                ${g.nasil ? `<button class="metin-dugme soluk-d" data-gorev-nasil="${i}">Nasıl?</button>` : ''}
              </div>
            </div>
          </li>`;
        }).join('')}
      </ul>
      ${hepsi ? `<div class="kutlama">${ikon('tamam')}<div><b>${bugunMu ? 'Bugünün görevleri tamam!' : 'Bu günün görevleri tamamlanmış'}</b><span>${yarin ? `Yarın: ${esc(yarin.baslik)}` : ''}</span></div></div>`
        : `<div class="gorev-ilerleme"><span class="ikincil kucuk">${biten}/${gg.gorevler.length} tamam</span>${noktalar ? `<span class="hafta-noktalar" aria-label="Haftanın günleri">${noktalar}</span>` : ''}</div>`}
    </section>`;
}

// Sıra 3 / P0-2 (30 günlük yolculuk denetimi): görevler günün saatine göre sıralanır. Gruplar görevin kontrolünden:
//   sabah  : tartı (aç karnına; 05:00–11:59 arasında en öne)
//   aksam  : "Günü tamamla" (17:00'den sonra en öne)
//   gunSonu: yalnız gün tamamlanınca işaretlenebilen görevler (hedef, şekerli içecek, çay şekeri): hiçbir saatte sıradakini
//            engellemez, hep en sonda; başka açık görev kalmayınca görünür
//   gun    : gerisi (kart, yazma, su, adım, ölçü, özet, tanışma sorusu…)
// Aynı gruptaki görevler PROGRAM'daki (content.js) sırayla gelir; program listesi ve görev kartı o sırayı korur.
export const GOREV_SAAT = { sabahBas: 5, sabahBit: 12, aksamBas: 17 };
const GUN_SONU = new Set(['hedef', 'sivi', 'cayseker']);
// Gün tamamlandıysa gün sonu görevinin sonucu kesindir; tamam değilse kaçtı (Sıra 9 / P1-6)
export const gorevKacti = (g, a, tamam = gorevTamam(g, a)) => !tamam && GUN_SONU.has(g?.kontrol) && !!gunOku(a)?.tamam;
export function gorevGrubu(g) {
  const k = g?.kontrol || '';
  if (k === 'tarti' || k === 'tansiyon') return 'sabah';
  if (k === 'tamam') return 'aksam';
  if (GUN_SONU.has(k)) return 'gunSonu';
  return 'gun';
}
// Saate göre grup sırası (küçük önce). Gece yarısından sabah 5'e kadar akşam sayılır (gün henüz kapanmadı).
function grupSirasi(saat) {
  if (saat >= GOREV_SAAT.sabahBas && saat < GOREV_SAAT.sabahBit) return { sabah: 0, gun: 1, aksam: 2, gunSonu: 3 };
  if (saat >= GOREV_SAAT.sabahBit && saat < GOREV_SAAT.aksamBas) return { gun: 0, sabah: 1, aksam: 2, gunSonu: 3 };
  return { aksam: 0, gun: 1, sabah: 2, gunSonu: 3 };
}
// Görev dizinlerinin gösterim sırası (gununGorevleri().gorevler içindeki dizinler). Bugün değilse PROGRAM sırası.
export function gorevSirasi(gorevler, { saat = new Date().getHours(), bugun = true } = {}) {
  const dizin = gorevler.map((_, i) => i);
  if (!bugun) return dizin;
  const s = grupSirasi(saat);
  return dizin.sort((x, y) => s[gorevGrubu(gorevler[x])] - s[gorevGrubu(gorevler[y])] || x - y);
}
// Sıradaki açık görevin dizini (yoksa -1)
export function siradakiGorev(gg, a, durumlar = gg.gorevler.map((g) => gorevTamam(g, a)), saat = new Date().getHours()) {
  return gorevSirasi(gg.gorevler, { saat, bugun: a === anahtar() }).find((i) => !durumlar[i]) ?? -1;
}

// Bugün (R4): günün görevi tek satır, tek dokunuş. Sıradaki yapılmamış görev (P0-2: saate göre); metne dokun ilgili işi
// aç; "Nasıl?" anlatımı; sağdaki daireye dokun işaretle. Hepsi bittiyse kısa kutlama satırı. Program ayrıntısı rozetten.
// 22 Aralık (kullanıcı: "baştan tasarla"): kart üç durak. Her görev bir kutu: biten yeşil ve tikli, sıradaki geniş ve
// görevin renginde (simge, ad, işaret halkası), kalanlar dar ve sönük. Biten hep solda durur, gün ilerledikçe yeşil soldan
// sağa büyür. İşaretlenince geniş kutu yeşile dönüp daralır, sıradaki açılır (yeni bitenin anı YENI_BITEN'de). Hepsi
// bitince günün madalyası gelir (gunMadalyasi), 2 sn içinde kart kendiliğinden küçülür (gorevKuculBaslat). Azaltılmış harekette animasyon yok.
const YENI_BITEN = new Map(); // gün → { bitenler: Set(görev kimliği), id, an }
export const GOREV_ODUL_MS = 900;
function yeniBiten(a, gg, durumlar, simdi) {
  const simdiki = new Set(gg.gorevler.filter((_, i) => durumlar[i]).map((g) => g.id)), k = YENI_BITEN.get(a);
  const id = k && [...simdiki].find((x) => !k.bitenler.has(x));
  if (!k || id || simdiki.size !== k.bitenler.size) YENI_BITEN.set(a, { bitenler: simdiki, id: id || null, an: id ? simdi : 0 });
  const y = YENI_BITEN.get(a);
  return y.id && simdi - y.an < GOREV_ODUL_MS ? y.id : null;
}
// Dar kutu: biten (tik) ya da bekleyen (görevin simgesi). Bekleyene dokununca o görev açılır, bitene dokununca program.
function gorevKutusu(gg, a, i, tamam, yeni) {
  const g = gg.gorevler[i], ad = esc(gorevMetni(g, a));
  if (tamam) return `<button type="button" class="gk tamam${yeni ? ' yeni' : ''}" data-program aria-label="${ad}: tamam"><span class="gk-tik" aria-hidden="true">${ikon('tamam')}</span></button>`;
  return `<button type="button" class="gk bekler" ${g.eylem ? `data-gorev-eylem="${i}"` : 'data-program'}${nasilGerekli(g, gg, a) ? ` data-gorev-nasil="${i}"` : ''} aria-label="Sonra: ${ad}">${simgeKutusu(gorevSimgesi(g), 32)}</button>`;
}
export function gorevSatiri(a, saat = new Date().getHours(), { simdi = Date.now(), azHareket = azaltilmisHareket() } = {}) {
  const gg = gununGorevleri(a);
  if (!gg) return gunSonuOnerisi(a, saat, null, -1) ? gunSonuSatiri(a) : '';
  const durumlar = gg.gorevler.map((g) => gorevTamam(g, a));
  const biten = durumlar.filter(Boolean).length, n = gg.gorevler.length;
  const i = siradakiGorev(gg, a, durumlar, saat);
  // Sıra 9 / P1-11: akşam, gün tamamlanmadıysa öne çıkan satır "Günü tamamla" önerisi (açık görev varsa önce o)
  if (gunSonuOnerisi(a, saat, gg, i)) return gunSonuSatiri(a, gg.gorevler.map((_, x) => (durumlar[x] ? gorevKutusu(gg, a, x, true, false) : '')).join(''));
  if (i < 0) {
    const yarin = gununGorevleri(gunEkle(a, 1));
    // İlk bitti çiziminin anı gün başına tutulur: yeniden çizimde (su ekleme vb.) süre baştan başlamaz
    if (!BITTI_ANI.has(a)) BITTI_ANI.set(a, simdi);
    const kucuk = azHareket || simdi - BITTI_ANI.get(a) >= GOREV_KUCULME.bekle;
    return `<section class="kart gorev-kart gorev-satir bitti${kucuk ? ' kucuk' : ''}" ${kucuk ? '' : `data-kucul="${GOREV_KUCULME.bekle - (simdi - BITTI_ANI.get(a))}"`}>
      <button type="button" class="gb-dugme" data-program aria-label="${a === anahtar() ? 'Bugünün görevleri tamam' : 'Bu günün görevleri tamamlanmış'}: programı aç"><span class="gs-simge">${gunMadalyasi(+a.slice(8), gg.gorevler.map(gorevSimgesi))}</span>
      <span class="esnek"><b>${a === anahtar() ? 'Bugün tamam' : 'Gün tamam'}</b><span class="gs-alt"><span>${yarin ? `Yarın: ${esc(yarin.baslik)}` : `${n} görev bitti`}</span></span></span></button></section>`;
  }
  const g = gg.gorevler[i];
  // Sıra 9 / P1-6: gün tamamlandı, gün sonu görevi (hedef, şekerli içecek, çay şekeri) kaçtı: işaretlenemeyen görev yerine
  // suçlamayan tek satır
  if (gorevKacti(g, a, durumlar[i])) {
    const yarin = gununGorevleri(gunEkle(a, 1));
    return `<section class="kart gorev-kart gorev-satir kacti" data-gorev-kacti>${gg.gorevler.map((_, x) => (durumlar[x] ? gorevKutusu(gg, a, x, true, false) : '')).join('')}
      <div class="gk simdi" style="--gk:${SIMGELER.gizlilik.r2}"><span class="gs-simge">${simgeKutusu('baslangic', 40)}</span>
      <button class="esnek gs-metin" data-program><span>${yarin ? `Yarın: ${esc(yarin.baslik)}` : `${biten}/${n} tamam`}</span><b>Bugün olmadı, yarın yine</b></button><i class="gk-ok" aria-hidden="true">${ikon('sag', 'k')}</i></div></section>`;
  }
  // 119/bugun: ayrı "Nasıl?" düğmesi yok. Anlatımı (ya da günün notu) henüz görülmemiş görevde metne ilk dokunuş
  // anlatımı açar; anlatımın son düğmesi ("Hadi başla") görevi başlatır. Görüldükten sonra metin doğrudan işi açar.
  const nasil = nasilGerekli(g, gg, a);
  const yeni = yeniBiten(a, gg, durumlar, simdi), sira = gorevSirasi(gg.gorevler, { saat, bugun: a === anahtar() });
  const simge = gorevSimgesi(g);
  return `<section class="kart gorev-kart gorev-satir${yeni && !azHareket ? ' odul' : ''}">
    ${sira.filter((x) => durumlar[x]).sort((x, y) => (gg.gorevler[x].id === yeni) - (gg.gorevler[y].id === yeni)).map((x) => gorevKutusu(gg, a, x, true, gg.gorevler[x].id === yeni)).join('')}
    <div class="gk simdi" style="--gk:${SIMGELER[simge]?.r2 || 'var(--mercan)'}">
      <span class="gs-simge">${simgeKutusu(simge, 40)}</span>
      <button class="esnek gs-metin" ${g.eylem ? `data-gorev-eylem="${i}"` : 'data-program'}${nasil ? ` data-gorev-nasil="${i}"` : ''}><span>${gorevUstSatiri(biten, n)}</span><b>${esc(gorevMetni(g, a))}</b></button>
      <button class="gorev-isaret" data-gorev="${i}" aria-pressed="false" aria-label="${esc(gorevMetni(g, a))}: tamamlandı olarak işaretle">${ikon('tamam', 'k')}</button>
    </div>
    ${sira.filter((x) => !durumlar[x] && x !== i).map((x) => gorevKutusu(gg, a, x, false)).join('')}
  </section>`;
}

// Sıra 4 / P0-3: görevin konusuna göre sol simge (yalnız görünüm; görev metni ve sırası değişmez). Bilinmeyen tür: program.
const GOREV_SIMGE = {
  tarti: 'kilo', yemek: 'ogun', tamamla: 'ogun', oneri: 'tarif', olcu: 'olcu', su: 'su', adim: 'adim', hareket: 'adim',
  ozet: 'takvimOnay', sayac: 'tencere', antrenman: 'spor', tahlil: 'rapor', haftalikMenu: 'haftalik',
  ogunler3: 'ogun', hedef: 'ogun', protein: 'protein', sivi: 'su', olcu4: 'olcu', adimHedef: 'adim', cayseker: 'tencere', tansiyon: 'tansiyon',
};
export function gorevSimgesi(g) {
  const tur = (x) => (x?.startsWith('kart:') ? 'kartlar' : x?.startsWith('tanis:') ? 'yardim' : GOREV_SIMGE[x]);
  return tur(g?.eylem) || tur(g?.kontrol) || 'baslangic';
}

// Günün madalyası (22 Aralık, kullanıcı: "hepsi bitince"yi baştan): altın tırtıklı kenar, lacivert mine, ortada ayın günü;
// halka o gün biten görev sayısı kadar parçadır ve her parça görevin rengindedir. Her gün ve her görev dizisi başka madalya.
const ZIRH = Array.from({ length: 44 }, (_, i) => { const a = (i * Math.PI) / 22 - Math.PI / 2, r = i % 2 ? 52 : 57; return `${i ? 'L' : 'M'}${(60 + r * Math.cos(a)).toFixed(1)} ${(60 + r * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';
let madalyaNo = 0;
export function gunMadalyasi(gun, simgeler) {
  const id = `gm${++madalyaNo}`, n = Math.max(1, simgeler.length), pay = n > 1 ? 14 : 0.1, dilim = 360 / n;
  const nokta = (d) => [60 + 33 * Math.cos((d * Math.PI) / 180), 60 + 33 * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(2)).join(' ');
  const halka = simgeler.map((ad, i) => { const b = -90 + i * dilim + pay / 2, s = b + dilim - pay; return `<path class="gm-dilim" style="--i:${i}" pathLength="1" d="M${nokta(b)}A33 33 0 ${dilim - pay > 180 ? 1 : 0} 1 ${nokta(s)}" stroke="${SIMGELER[ad]?.r1 || '#FFD978'}"/>`; }).join('');
  return `<svg class="gun-madalya" viewBox="0 0 120 120" aria-hidden="true"><defs>
    <linearGradient id="${id}a" x1=".1" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#FFF3B8"/><stop offset=".32" stop-color="#F6BE3A"/><stop offset=".62" stop-color="#C87E0C"/><stop offset="1" stop-color="#FFDF7E"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9640A"/><stop offset="1" stop-color="#FFE9A0"/></linearGradient>
    <radialGradient id="${id}c" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="#2F4A9E"/><stop offset=".6" stop-color="#1A2A66"/><stop offset="1" stop-color="#0D153B"/></radialGradient></defs>
    <path d="${ZIRH}" fill="url(#${id}a)" stroke="#8F560A" stroke-width=".8" stroke-linejoin="round"/>
    <circle cx="60" cy="60" r="47" fill="url(#${id}b)"/><circle cx="60" cy="60" r="44" fill="url(#${id}a)"/><circle cx="60" cy="60" r="41" fill="url(#${id}c)"/>
    ${halka}<text x="60" y="71" text-anchor="middle">${gun}</text></svg>`;
}

// Tamamlanınca küçülme: 1,2 sn tam hâl ("tamam" okunur), sonra .kucuk (geçiş 0,45 sn) → 2 sn içinde biter.
export const GOREV_KUCULME = { bekle: 1200, gecis: 450 };
const BITTI_ANI = new Map();
const azaltilmisHareket = () => typeof matchMedia === 'function' && !!matchMedia('(prefers-reduced-motion: reduce)')?.matches;
// Bugün çizildikten sonra çağrılır: data-kucul taşıyan kartı süresi dolunca küçültür.
export function gorevKuculBaslat(kok) {
  const el = kok?.querySelector?.('.gorev-satir[data-kucul]');
  if (!el) return;
  setTimeout(() => { el.classList.add('kucuk'); el.removeAttribute('data-kucul'); }, Math.max(0, +el.dataset.kucul || 0));
}

// Denetim 8 / C10: görev kartının üst satırı her profilde tek biçim (program haftası, rutin ve tanışma sorusu dahil).
// Sıra 3 / P0-2: sayaç biten görev sayısı ("1/3 tamam"). Eskiden sıradaki görevin numarasıydı; son açık görev listenin
// başındayken "4/4" yazıyordu.
export const gorevUstSatiri = (biten, n) => `Bugünün görevi <i>${biten}/${n} tamam</i>`;

// 119/bugun: görevin anlatımı ("Nasıl?") ve günün notu ("Bugünün amacı") ilk dokunuşta bir kez açılır. Anlatım görev
// başına bir kez (program.nasilGoruldu[id]), gün notu o gün bir kez (program.nasilGoruldu['not:' + tarih]).
export function nasilGerekli(g, gg, a, s = store.get()) {
  const gor = s.program?.nasilGoruldu || {};
  return !!((g?.nasil && !gor[g.id]) || (gg?.not && !gor['not:' + a]));
}
function nasilGoruldu(g, gg, a) {
  store.sessiz((d) => { d.program.nasilGoruldu = { ...(d.program.nasilGoruldu || {}), ...(g?.nasil ? { [g.id]: a } : {}), ...(gg?.not ? { ['not:' + a]: true } : {}) }; });
}

// Bugün ekranındaki tıklamaları karşılar; işlediyse true döner.
export function gorevTiklama(e, a, eylemler) {
  const nasil = e.target.closest('[data-gorev-nasil]');
  if (!nasil && e.target.closest('[data-program]')) { programAc(); return true; }
  if (e.target.closest('[data-gunu-tamamla]')) { gunuTamamlaAc(a); return true; }
  const gg = gununGorevleri(a);
  if (!gg) return false;
  if (nasil) {
    const g = gg.gorevler[+nasil.dataset.gorevNasil];
    nasilGoruldu(g, gg, a);
    if (nasil.classList?.contains('gs-metin')) nasil.removeAttribute('data-gorev-nasil'); // sonraki dokunuş işi açar
    // Adım adım hikâye; son kartın düğmesi görevi başlatır. Hikâyesi olmayan görevde eski kısa açıklama.
    // Sıra 9 / P1-1: günün notu ("Bugünün amacı") bu katmanda: hikâyenin ilk kartında ya da kısa açıklamanın başında
    const not = gg.not ? `Bugünün amacı: ${gg.not}` : null;
    const sonEylem = g.eylem ? { ad: 'Hadi başla', calistir: () => calistir(g, a, eylemler) } : null;
    (g.nasil ? hikayeAcId('gorev-' + g.id, { sonEylem, ilkNot: not }) : Promise.resolve(null)).catch(() => null).then((h) => {
      if (h) return;
      const { sayfa, kapat } = sayfaAc({
        baslik: gorevMetni(g, a), sinif: 'as as-program',
        icerik: `${not ? `<p class="gorev-amac mk-amac rk" style="${renkStili('program')}"><b>Bugünün amacı:</b> ${esc(gg.not)}</p>` : ''}${g.nasil ? `<p>${esc(g.nasil)}</p>` : ''}${g.eylem ? '<button class="dugme tam" data-git>Hadi başla</button>' : ''}`,
      });
      sayfa.querySelector('[data-git]')?.addEventListener('click', () => { kapat(); setTimeout(() => calistir(g, a, eylemler), 250); });
    });
    return true;
  }
  const ey = e.target.closest('[data-gorev-eylem]');
  if (ey) { calistir(gg.gorevler[+ey.dataset.gorevEylem], a, eylemler); return true; }
  const is = e.target.closest('[data-gorev]');
  if (is) {
    const g = gg.gorevler[+is.dataset.gorev];
    if (g.kontrol && g.kontrol !== 'ozet') {
      if (gorevTamam(g, a)) bildir('Bu görev kayıtlarından kendiliğinden işaretlendi');
      else calistir(g, a, eylemler);
      return true;
    }
    if (g.kontrol === 'ozet' && !gorevTamam(g, a)) { haftaOzetiAc(a); return true; }
    isaretDegistir(a, g.id);
    titret(12);
    return true;
  }
  return false;
}

function calistir(g, a, eylemler) {
  const e = g.eylem;
  if (!e) { isaretDegistir(a, g.id, true); return; }
  if (e.startsWith('kart:')) { bilgiKartiAc(e.slice(5), a); return; }
  if (e.startsWith('tanis:')) { import('./tanis.js').then((m) => m.tanisAc(e.slice(6))); return; }
  if (e === 'ozet') { haftaOzetiAc(a); return; }
  eylemler[e]?.();
}

// Görevler bittiyse bir kez kutla.
export function kutlamaKontrol(a) {
  const s = store.get();
  if (a !== anahtar() || !s.program?.aktif || s.program?.kutlanan?.[a] || !gunTamamMi(a)) return;
  store.sessiz((d) => { d.program.kutlanan ??= {}; d.program.kutlanan[a] = true; });
  titret([20, 40, 20]);
  setTimeout(() => bildir('Bugünün görevleri tamam. Harika iş!'), 300);
}
