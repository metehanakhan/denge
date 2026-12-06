// Rehberli program: günün görevleri, otomatik işaretleme, haftalık özet, program genel görünümü.
import { store, anahtar, gunEkle, gunFarki, gunOku, tarihten, OGUNLER } from './store.js';
import { PROGRAM, HAFTALAR, rutinGorevleri, BILGI_KARTLARI, KAYIT_PROGRAMI, KAYIT_HAFTALARI, kayitRutini } from './content.js';
import { plan, gunToplam, gunHedefi, kaloriBandi, ogrenmeHaftasi, suHedefi, tamamlanmis, trend, adimKm, proteinOnerisiKapali, kiloKoridoru, kayitModu } from './calc.js';
import { hedefKutulari, miniBolge, grafikYerlestir, grafikBagla, lejant, RENK, bolge } from './charts.js';
import { tartiNoktalari, kiloMetinleri, kiloCipi } from './charts.js';
import { kiloOzeti } from './calc.js';
import { FOODS } from './foods.js';
import { antrenmanYapildi, yuruyusHedefi } from './antrenman.js';
import { sayfaAc, ikon, esc, sayi, ondalik, isaretli, tarihYaz, bildir, titret, onayla, gunKisa } from './ui.js';
import { hikayeAcId } from './hikaye.js';
import { haftalikIcgoru } from './koc.js';
import { modDurumu } from './mod.js';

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

// a gününün görev listesi: { gunNo, hafta, baslik, not, gorevler, rutin }
// Sıra 0: hamilelik / emzirmede (kayıt modu) aynı 28 günlük takvim, kayıt odaklı görevlerle (content.js KAYIT_PROGRAMI)
export const programIcerigi = (p = store.get().profil) => (kayitModu(p) ? { PROGRAM: KAYIT_PROGRAMI, HAFTALAR: KAYIT_HAFTALARI } : { PROGRAM, HAFTALAR });

export function gununGorevleri(a) {
  const s = store.get();
  if (!s.program?.aktif) return null;
  const n = programGunu(a);
  if (!n) return null;
  if (kayitModu(s.profil)) {
    if (n <= PROGRAM_GUN) {
      const g = KAYIT_PROGRAMI[n - 1];
      return { gunNo: n, hafta: KAYIT_HAFTALARI[Math.floor((n - 1) / 7)], haftaGunu: ((n - 1) % 7) + 1, baslik: g.baslik, not: g.not || null, gorevler: g.gorevler, rutin: false };
    }
    const r = kayitRutini(n);
    return { gunNo: n, hafta: null, baslik: r.baslik, not: null, gorevler: r.gorevler, rutin: true };
  }
  if (n <= PROGRAM_GUN) {
    const g = PROGRAM[n - 1];
    const hafta = HAFTALAR[Math.floor((n - 1) / 7)];
    return { gunNo: n, hafta, haftaGunu: ((n - 1) % 7) + 1, baslik: g.baslik, not: g.not || null, gorevler: g.gorevler, rutin: false };
  }
  const r = rutinGorevleri(n, tarihten(a).getDay(), { bakim: modDurumu(s.profil, a).mod === 'bakim', ayinGunu: tarihten(a).getDate() });
  return { gunNo: n, hafta: null, baslik: r.baslik, not: null, gorevler: r.gorevler, rutin: true };
}

// 1. hafta (öğrenme haftası): kalori hedefi gösterilmez, yalnızca yenen yazılır (işlev calc.js'te, yaprak).
export { ogrenmeHaftasi };

// Denetim 8 / A4: öğrenme haftasının tek dili. 1. haftada "kaldı" denmez; hedef soluk ve "≈" ile yazılır.
// Sayı her yerde plan().hedef'ten gelir (kurulumun son ekranı aynı plan() ile, hareket payı olmadan).
// Dar yerde yalnız parantezden önce kırılır ("Hedef 2. haftada" bölünmez)
export const ogrenmeHedefYazisi = (pl = plan()) => `Hedef 2. haftada (≈${sayi(pl.hedef)})`;
export const kurulumOgrenmeYazisi = (pl) => `1. hafta: sadece yaz. 2. haftadan hedefin ≈${sayi(pl.hedef)} kcal.`;
// Göstergenin (yay, mezura, öğün bütçeleri) ölçeği: 1. haftada sağ alttaki "≈N" ile aynı sayı (plan hedefi, hareket payı
// yok); sonra günün hedefi (hareket dahil). K3: hareketli günde gösterge 2.407'ye, yazı ≈2.120'ye bakıyordu.
export function gostergeHedefi(a, pl = plan()) {
  return sadeceKayit(a) ? pl.hedef : gunHedefi(a, pl);
}
// Sıra 0 (kayıt modu, hamilelik / emzirme): gösterge her gün öğrenme haftası gibi yalnız yeneni yazar; "kaldı" ve "hedef" yok.
// Sağ alttaki soluk yazı harcamayı söyler (hedef = harcama, açık 0). sadeceKayit: göstergenin "yalnız yenen" hâli.
export const sadeceKayit = (a, p = store.get().profil) => kayitModu(p) || ogrenmeHaftasi(a);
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
  if (k === 'ogunler3') return ['kahvalti', 'ogle', 'aksam'].every((o) => g?.ogun?.[o]?.length);
  if (k === 'tamam') return !!g?.tamam;
  if (k === 'hedef') return tamamlanmis(a) && !!g?.tamam && t.k > 0 && t.k <= gunHedefi(a, pl);
  if (k === 'protein') return t.p >= pl.protein * 0.8;
  if (k === 'su') return t.su >= suHedefi(s.profil, g);
  if (k === 'sivi') return !!g?.tamam && !sekerliIcecekVar(g);
  if (k === 'olcu4') { const o = s.olcum.find((x) => x.t === a); return !!(o && o.boyun && o.bel && o.karin && o.kalca); }
  if (k === 'ozet') return !!isaretli;
  if (k === 'antrenman') return antrenmanYapildi(a, s);
  if (k === 'adimHedef') return (g?.adim || 0) >= yuruyusHedefi(a, s).hedef;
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
  if (g.kontrol === 'adimHedef') return `${yuruyusHedefi(a).hedef.toLocaleString('tr-TR')} adım at (bu haftanın hedefi)`;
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
export async function bilgiKartiAc(id, a = anahtar()) {
  const k = BILGI_KARTLARI.find((x) => x.id === id);
  if (!k) return;
  const isaretle = () => store.guncelle((s) => {
    if (!s.gorulenKart.includes(id)) s.gorulenKart.push(id);
    s.gorulenKartTarih ??= {};
    s.gorulenKartTarih[id] ??= a;
  });
  const h = await hikayeAcId(id, { onBitir: isaretle }).catch(() => null);
  if (h) return;
  sayfaAc({
    baslik: 'Bilgi kartı',
    icerik: `<div class="kart bilgi-kart"><h3>${esc(k.baslik)}</h3><p>${esc(k.metin)}</p></div>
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
  const bugun = anahtar();
  const bant = kaloriBandi(pl.hedef); // grafikle aynı ölçüt (A5)
  for (const d of gunler) {
    const t = gunToplam(d);
    const g = gunOku(d);
    if (t.kayit) kayit++;
    // Ortalama ve hedef altı sayımı yalnız biten günlerden (koordinatör denetimi 3 Aralık: yarım bugün ortalamayı düşürüyordu)
    if (t.kayit && (d < bugun || tamamlanmis(d))) { ortGun++; k += t.k; p += t.p; if (bolge(t.k, bant.alt, bant.ust) !== 'ust') hedefAlti++; }
    if (tamamlanmis(d)) tamam++;
    su += t.su;
    if (g?.adim) { adim += g.adim; adimGun++; }
    const gg = gununGorevleri(d);
    if (gg) { gorevToplam += gg.gorevler.length; gorevBiten += gg.gorevler.filter((x) => gorevTamam(x, d)).length; }
  }
  const tr = trend();
  const t1 = trendTarihte(tr, a), t0 = trendTarihte(tr, gunEkle(a, -7));
  return {
    gunler, kayit, ortGun, tamam, hedefAlti, bant,
    ortK: ortGun ? k / ortGun : 0, ortP: ortGun ? p / ortGun : 0, ortSu: su / 7, ortAdim: adimGun ? adim / adimGun : 0,
    degisim: t1 != null && t0 != null ? t1 - t0 : null,
    gorevToplam, gorevBiten, pl,
  };
}

function kocNotu(o, programGun) {
  // Sıra 0: kayıt modunda hedef karşılaştırması yok; yalnız kayıt düzeni
  if (kayitModu()) return o.kayit < 4
    ? { baslik: 'Önce kayıt alışkanlığı', metin: 'Bu hafta 4 günden az kayıt var. Önümüzdeki hafta her gün yazmayı dene: yemekten hemen sonra, en yakın yemeği seçerek.' }
    : { baslik: 'Düzenli kayıt', metin: `${o.kayit} gün yazdın. Bu kayıtlar doktorunla ya da diyetisyeninle konuşurken işine yarar; raporu Daha › Doktor raporu’ndan alabilirsin.` };
  if (o.kayit < 4) return { baslik: 'Önce kayıt alışkanlığı', metin: 'Bu hafta 4 günden az kayıt var. Önümüzdeki hafta tek hedefin her gün yazmak olsun: yemekten hemen sonra, en yakın yemeği seçerek. Mükemmel kayıt gerekmez, düzenli kayıt gerekir.' };
  if (programGun && programGun <= 7) return { baslik: 'İlk haftayı bitirdin', metin: `${o.kayit} gün yazdın ve ortalama ${sayi(o.ortK)} kcal yediğini gördün. Hedefin ${sayi(o.pl.hedef)} kcal; aradaki farkı gelecek hafta yavaş yavaş kapatacağız. Bu hafta kilo hızlı düştüyse çoğu sudur, şaşırma.` };
  if (o.ortK > o.pl.hedef * 1.08) return { baslik: 'Bütçe biraz aşılıyor', metin: `Ortalama ${sayi(o.ortK)} kcal, hedefin ${sayi(o.pl.hedef)}. En kolay kazanç genelde içecekler, ekmek ve yağda: bunlardan birini seç ve gelecek hafta yalnızca onu değiştir.` };
  if (o.ortP < o.pl.protein * 0.7 && !proteinOnerisiKapali()) return { baslik: 'Protein geride', metin: `Ortalama ${sayi(o.ortP)} g protein, hedef ${o.pl.protein} g. Kahvaltıya yumurta veya lor, öğle ve akşama avuç içi kadar et, tavuk, balık ya da baklagil ekle.` };
  if (o.degisim != null && o.degisim > 0.2) return { baslik: 'Trend bu hafta yukarı', metin: 'Tuz, su ve hormonlar trendi kısa süre oynatabilir. Kayıtlarını eksiksiz tutmaya devam et; iki hafta üst üste yükselirse porsiyonlarını el ölçüsüyle yeniden kontrol et.' };
  return { baslik: 'Güzel bir hafta', metin: `Trend ${o.degisim != null ? isaretli(o.degisim) + ' kg' : 'oluşuyor'}, ${o.hedefAlti}/${o.ortGun} gün hedefi aşmadın. Aynı şekilde devam: tutarlılık mükemmellikten önemli.` };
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
    : miniBolge(l.map((x) => x.trend), { soluk: l.map((x) => x.kg), koridor: kl?.every(Boolean) ? kl : null, yAralik: ko.yAralik, bantRenk: 'var(--g-bant)', genislik: 120, yukseklik: 34, etiket: `Bu hafta: ${m.etiket}` });
  return `<div class="ozet-kilo"><div class="ozet-kilo-bas"><span class="etiket">Kilo</span>${kiloCipi(m)}</div>
    <div class="deger">${m.deger} kg</div><div class="ozet-kilo-alt">${m.alt}</div>${grafik}</div>`;
}
export function haftaOzetiAc(a = anahtar(), { isaretle = true } = {}) {
  const o = haftaOzeti(a);
  const pg = programGunu(a);
  const not = kocNotu(o, pg);
  // Sıra 0: kayıt modunda kalori grafiği hedef çizgisi ve bant olmadan; "hedef" yerine harcama, "aşmadın" sayımı yok
  const kayit = kayitModu();
  const satir = (et, deger, alt = '') => `<div class="liste-ogesi"><span class="esnek"><b>${et}</b>${alt ? `<span>${alt}</span>` : ''}</span><span class="sag-deger">${deger}</span></div>`;
  const { sayfa } = sayfaAc({
    baslik: 'Haftanın özeti',
    icerik: `
      <p class="ikincil">${tarihYaz(o.gunler[0], true)} – ${tarihYaz(a, true)}</p>
      <div class="istatistik ozet-kutular">
        <div><div class="etiket">Kayıt</div><div class="deger">${o.kayit}/7 gün</div></div>
        ${kiloKutusu(a)}
      </div>
      <div class="g-kart haftalik-kalori"><div class="g-bas"><h3 class="g-ad">Kalori, 7 gün</h3><span class="g-donem">${kayit ? `harcaman ≈${sayi(o.pl.hedef)} kcal` : `hedef ${sayi(o.pl.hedef)} kcal`}</span></div>
        <div class="g-cizim" data-hafta-kalori></div>
        ${kayit ? '' : lejant([{ renk: RENK.aralik, ad: 'Hedefte (±%7)' }, { renk: RENK.alt, ad: 'Altında' }, { renk: RENK.ust, ad: 'Üstünde' }])}</div>
      <div class="oneri">${ikon('ampul')}<div><b>${esc(not.baslik)}</b><p>${esc(not.metin)}</p></div></div>
      ${(() => { const ic = haftalikIcgoru(a); return ic ? `<div class="oneri">${ikon('yildiz')}<div><b>Ara öğün içgörüsü</b>${ic.cumleler.map((c) => `<p>${esc(c)}</p>`).join('')}</div></div>` : ''; })()}
      <div class="liste">
        ${kayit ? satir('Ortalama kalori', `${o.ortGun ? sayi(o.ortK) + ' kcal' : '—'}<small>harcaman ≈${sayi(o.pl.hedef)} kcal</small>`, o.ortGun ? `${o.ortGun} biten günden` : 'Biten gün yok')
          : satir('Ortalama kalori', `${o.ortGun ? sayi(o.ortK) + ' kcal' : '—'}<small>hedef ${sayi(o.pl.hedef)} kcal</small>`, o.ortGun ? `${o.hedefAlti}/${o.ortGun} gün hedefi aşmadın` : 'Biten gün yok')}
        ${satir('Ortalama protein', `${o.ortGun ? sayi(o.ortP) + ' g' : '—'}<small>hedef ${o.pl.protein} g</small>`)}
        ${satir('Ortalama su', `${ondalik(o.ortSu / 1000)} L<small>hedef ${ondalik(o.pl.su / 1000)} L</small>`)}
        ${satir('Ortalama adım', `${o.ortAdim ? sayi(o.ortAdim) : '—'}<small>${o.ortAdim ? ondalik(adimKm(o.ortAdim)) + ' km' : ''}</small>`)}
        ${satir('Tamamlanmış gün', `${o.tamam}/7`, kayit ? 'Özet ve doktor raporu bu günlerden' : 'Gerçek harcaman bu günlerden hesaplanır')}
        ${o.gorevToplam ? satir('Görevler', `${o.gorevBiten}/${o.gorevToplam}`) : ''}
      </div>`,
  });
  const kal = o.gunler.map((d) => { const t = gunToplam(d); return t.kayit ? t.k : NaN; });
  grafikYerlestir(sayfa.querySelector('[data-hafta-kalori]'), (w) => hedefKutulari({ degerler: kal, hedef: o.pl.hedef, bant: kayit ? null : o.bant, durumsuz: kayit,
    etiketler: o.gunler.map((d) => (d === anahtar() ? 'Bugün' : gunKisa(d))), bugun: o.gunler.at(-1) === anahtar() && Number.isFinite(kal.at(-1)) ? 6 : null, devam: o.gunler.at(-1) === anahtar() && !tamamlanmis(anahtar()) ? 6 : null, tarihler: o.gunler, birim: 'kcal', genislik: w, yukseklik: 160, etiket: kayit ? `Bu haftanın kalorisi, harcaman ≈${sayi(o.pl.hedef)} kcal` : `Bu haftanın kalorisi, hedef ${sayi(o.pl.hedef)} kcal` }));
  const kOz = kiloOzeti(store.get(), { bugun: a });
  if (kOz?.ilkHafta) grafikYerlestir(sayfa.querySelector('[data-ozet-kilo-noktalar]'), (w) => tartiNoktalari(kOz.noktalar, { yAralik: kOz.yAralik, genislik: w, yukseklik: 52, etiket: kiloMetinleri(kOz).etiket }));
  grafikBagla(sayfa);
  if (isaretle) isaretDegistir(a, 'ozet', true);
}

// ---------- Program genel görünümü ----------
export function programAc() {
  const s = store.get();
  const bugun = anahtar();
  const n = programGunu(bugun);
  const { PROGRAM: GUNLER, HAFTALAR: HAFTA_L } = programIcerigi(s.profil);
  const giris = kayitModu(s.profil) ? 'Dört hafta boyunca kayıt alışkanlığı: ne yediğin, su ve haftada bir tartı. Kilo vermeye yönelik görev yok.'
    : 'Dört haftada kalori saymayı, porsiyon tahminini, suyu ve yürüyüşü alışkanlık hâline getiren günlük görevler.';
  const { sayfa, kapat } = sayfaAc({
    baslik: 'Başlangıç programı',
    sinif: 'tam-boy',
    icerik: `
      <p class="ikincil">${giris} ${n && n <= PROGRAM_GUN ? `Bugün ${n}. gün.` : n ? 'Programı bitirdin; şimdi haftalık rutindesin.' : ''}</p>
      ${HAFTA_L.map((h, hi) => `
        <div>
          <p class="bolum-baslik">${h.no}. hafta, ${h.ad}</p>
          <p class="ikincil kucuk" style="margin:calc(-1 * var(--b-1)) var(--b-1) var(--b-2)">${esc(h.amac)}</p>
          <div class="liste">${GUNLER.slice(hi * 7, hi * 7 + 7).map((g, i) => {
            const no = hi * 7 + i + 1;
            const a = s.program.baslangic ? gunEkle(s.program.baslangic, no - 1) : null;
            const gecmis = a && a <= bugun;
            const bitti = gecmis && gunTamamMi(a);
            const simdi = no === n;
            return `<div class="liste-ogesi">
              <span class="gun-no ${bitti ? 'bitti' : simdi ? 'simdi' : ''}">${bitti ? ikon('tamam', 'k') : no}</span>
              <span class="esnek"><b>${esc(g.baslik)}</b><span>${a ? tarihYaz(a, true) + ', ' : ''}${g.gorevler.map((x) => esc(x.kontrol === 'adimHedef' ? 'Adım hedefi' : x.metin)).join(', ')}</span></span></div>`;
          }).join('')}</div>
        </div>`).join('')}
      <div class="satir" style="gap:var(--b-3)">
        <button class="dugme hayalet esnek" data-yeniden>Bugünden yeniden başlat</button>
        <button class="dugme ikincil-d esnek" data-kapat-prog>${s.program.aktif ? 'Görev kartını gizle' : 'Görev kartını göster'}</button>
      </div>`,
  });
  sayfa.addEventListener('click', async (e) => {
    if (e.target.closest('[data-yeniden]')) {
      if (await onayla('Kayıtların silinmez.', { baslik: 'Program baştan başlasın mı?', evet: 'Baştan başlat' })) { programBaslat(); kapat(); bildir('Program bugünden başladı'); }
      return;
    }
    if (e.target.closest('[data-kapat-prog]')) {
      store.guncelle((d) => { d.program.aktif = !d.program.aktif; });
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
    tamamla: 'Öğünlere git', oneri: 'Önerilere bak', ozet: 'Özeti aç', sayac: 'Çay sayacı', antrenman: 'Antrenmanı başlat', tahlil: 'Tahlil gir', haftalikMenu: 'Menüyü aç',
  };
  return `
    <section class="kart gorev-kart genis ${hepsi ? 'bitti' : ''}">
      <div class="kart-bas">${ikon('yildiz')}<h2>Bugünün görevi</h2>
        <button class="rozet sag" data-program style="border:0">${gg.rutin ? 'Rutin' : `${gg.hafta.no}. hafta, ${gg.gunNo}. gün`}</button></div>
      ${gg.hafta && gg.haftaGunu === 1
        ? `<div class="hafta-tanitim"><p class="gorev-hafta">${esc(gg.hafta.ad)} başlıyor</p><p>${esc(gg.hafta.amac)}</p></div>`
        : gg.hafta ? `<p class="gorev-hafta">${esc(gg.hafta.ad)}</p>` : ''}
      <h3 class="gorev-baslik">${esc(gg.baslik)}</h3>
      ${gg.not ? `<details class="gorev-not"><summary>Bugünün amacı</summary><p>${esc(gg.not)}</p></details>` : ''}
      <ul class="gorev-liste">
        ${gg.gorevler.map((g, i) => {
          const tamam = durumlar[i];
          const eylem = g.eylem?.startsWith('kart:') ? 'Kartı aç' : eylemAd[g.eylem];
          return `<li class="gorev ${tamam ? 'tamam' : ''}">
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

// Bugün (R4): günün görevi tek satır, tek dokunuş. Sıradaki yapılmamış görev; daireye dokun işaretle,
// metne dokun ilgili işi aç; "Nasıl?" anlatımı. Hepsi bittiyse kısa kutlama satırı. Program ayrıntısı rozetten.
export function gorevSatiri(a) {
  const gg = gununGorevleri(a);
  if (!gg) return '';
  const durumlar = gg.gorevler.map((g) => gorevTamam(g, a));
  const biten = durumlar.filter(Boolean).length, n = gg.gorevler.length;
  const i = durumlar.findIndex((x) => !x);
  const etiket = gg.rutin ? 'Günün görevi' : `${gg.hafta.no}. hafta, ${gg.gunNo}. gün`;
  if (i < 0) {
    const yarin = gununGorevleri(gunEkle(a, 1));
    return `<section class="kart gorev-kart gorev-satir bitti"><span class="gorev-isaret" aria-hidden="true">${ikon('tamam', 'k')}</span>
      <div class="esnek"><b>${a === anahtar() ? 'Bugünün görevleri tamam' : 'Bu günün görevleri tamamlanmış'}</b><span>${yarin ? `Yarın: ${esc(yarin.baslik)}` : `${n} görev bitti`}</span></div>
      <button class="rozet" data-program style="border:0">${etiket}</button></section>`;
  }
  const g = gg.gorevler[i];
  return `<section class="kart gorev-kart gorev-satir">
    <button class="gorev-isaret" data-gorev="${i}" aria-pressed="false" aria-label="${esc(gorevMetni(g, a))}: tamamlandı olarak işaretle">${ikon('tamam', 'k')}</button>
    <button class="esnek gs-metin" ${g.eylem ? `data-gorev-eylem="${i}"` : 'data-program'}><span>${gg.rutin ? 'Görev' : etiket + ','} ${biten + 1}/${n}</span><b>${esc(gorevMetni(g, a))}</b></button>
    ${g.nasil ? `<button class="metin-dugme soluk-d" data-gorev-nasil="${i}">Nasıl?</button>` : ''}
  </section>`;
}

// Bugün ekranındaki tıklamaları karşılar; işlediyse true döner.
export function gorevTiklama(e, a, eylemler) {
  if (e.target.closest('[data-program]')) { programAc(); return true; }
  const gg = gununGorevleri(a);
  if (!gg) return false;
  const nasil = e.target.closest('[data-gorev-nasil]');
  if (nasil) {
    const g = gg.gorevler[+nasil.dataset.gorevNasil];
    // Adım adım hikâye; son kartın düğmesi görevi başlatır. Hikâyesi olmayan görevde eski kısa açıklama.
    const sonEylem = g.eylem ? { ad: 'Hadi başla', calistir: () => calistir(g, a, eylemler) } : null;
    hikayeAcId('gorev-' + g.id, { sonEylem }).catch(() => null).then((h) => {
      if (h) return;
      const { sayfa, kapat } = sayfaAc({
        baslik: gorevMetni(g, a),
        icerik: `<p>${esc(g.nasil)}</p>${g.eylem ? '<button class="dugme tam" data-git>Hadi başla</button>' : ''}`,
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
  if (e === 'ozet') { haftaOzetiAc(a); return; }
  eylemler[e]?.();
}

// Görevler bittiyse bir kez kutla.
export function kutlamaKontrol(a) {
  const s = store.get();
  if (a !== anahtar() || s.program?.kutlanan?.[a] || !gunTamamMi(a)) return;
  store.sessiz((d) => { d.program.kutlanan ??= {}; d.program.kutlanan[a] = true; });
  titret([20, 40, 20]);
  setTimeout(() => bildir('Bugünün görevleri tamam. Harika iş!'), 300);
}
