// Hikâye içerikleri (Prompt A): bilgi kartları, terimler (?), görev "Nasıl?" adımları, ölçü anlatımı, kurulum hesabı,
// hoş geldin ve koç "Neden?" hikâyeleri. Kural: başlık ≤ 7 kelime, metin ≤ 140 karakter (en çok 2 kısa cümle), küçük not
// ≤ 1 cümle, konu başına 2–5 kart, her kartta görsel. Kişisel sayılar kullanıcının kendi planından gelir (baglam()).
// Yenileme (23 Aralık 2026): her kart bir sahne (hikayeCizim.js, img/kart) ve bir cümlelik canlı anlatım. Konu içinde
// kartlar ne → neden → nasıl → senin durumun sırasını izler. Sayılar uygulamanın hesaplarından ve kayıtlarından; veri yoksa
// çizim "örnek" der. Sağlık bilgisi ve sınırlar değişmedi, yalnız anlatımı değişti.
import { store, anahtar, gunEkle } from './store.js';
import { SAYAC, plan, gunToplam, tahmin, hallYolu, trend, INSULIN_NOTU, uyarlanabilirTdee, tdeeFormul, gunHedefi, bki, yagDurumu, ADIM, ogrenmeHaftasi, eklenenSeker, adimGunleri, adimHedefi, kayitModu, referansKilo, tamamlanmis, adimKcal, hareketKcal } from './calc.js';
import { FOODS } from './foods.js';
import { haftaPlani, antrenmanHaftasi, kuvvetSeyri, KUVVET_ACILIS } from './antrenman.js';
import { sayi, ondalik, tarihYaz, esc } from './ui.js';
import { BILGI_KARTLARI, SOZLUK, OLCUM_GENEL, TUM_BOLGELER, KAYIT } from './content.js';
import * as C from './hikayeCizim.js';
import { klipHtml, KLIPLI, bedenKlipHtml, bedenKlipVar, bedenMedya, klipYolu } from './manken.js';
import { klipYolu as hareketYolu } from './hareketOynat.js'; // kuvvet kartları: gerçekçi hareket görselleri (medya/hareket)
import { jeanWOzeti } from './bedenEkran.js';
import { FORM, veri as saglikVeri, tansiyonSinif } from './saglik.js';
import { disaridaVerisi } from './disarida.js';
import { ramazanAyar, RAMAZAN_DAGILIM } from './mod.js';

// ---------- Kişisel sayılar
export function baglam(ozel = {}) {
  const s = store.get();
  const p = ozel.p || s.profil;
  const pl = ozel.pl || plan(p);
  const kayitli = !ozel.pl; // kurulumda henüz kaydedilmemiş plan: kayıt verisi yok
  const t = kayitli ? gunToplam(anahtar()) : { k: 0, p: 0, su: 0 };
  // Bugünün hedefi Bugün göstergesiyle aynı kaynaktan: calc.gunHedefi (plan hedefi + hareket payı)
  const hedefBugun = kayitli ? gunHedefi(anahtar(), pl) : pl.hedef;
  const sv = kayitli ? saglikVeri(s) : {};
  const tr = kayitli && s.tarti.length >= 3 ? trend(s.tarti) : null;
  return {
    p, pl, hedef: pl.hedef, tdee: pl.tdee, bmr: pl.bmr, acik: pl.acik, protein: pl.protein, su: pl.su, sodyum: pl.sodyum, lif: pl.lif,
    haftalikKg: pl.haftalikKg, kgEnerji: pl.kgEnerji || 7700, hedefBugun, yenen: Math.round(t.k), kalanK: Math.max(0, hedefBugun - Math.round(t.k)), bugunP: Math.round(t.p), kalanP: Math.max(0, pl.protein - Math.round(t.p)),
    // A4: 1. hafta (öğrenme haftası) "kaldı" dili kullanılmaz
    ogrenme: kayitli && ogrenmeHaftasi(anahtar()),
    // Sıra 0: hamilelik / emzirme (kayıt modu): açık, kalan, hedef kilo, kayıp tahmini ve hız dili hiç kullanılmaz
    kayit: kayitModu(p),
    // Denetim 8 B: çizimlerdeki kişisel sayılar mevcut hesaplardan
    bki: p.kilo && p.boy ? bki(p.kilo, p.boy) : null,
    dun: kayitli ? dunDengesi(p) : null,
    // Sıra 2 / T3: kuvvet programının gün seyri tablodan (2 günle başlar, N. haftadan 3 gün)
    kuvvetSeyri: kuvvetSeyri(),
    // Anlatım cilası: bu haftanın hareket listesi programdan (hareket sayısı sabit yazılmaz)
    kuvvetHareket: haftaPlani(antrenmanHaftasi() || 1).hareketler.map((h) => h.id),
    seker7: kayitli ? sekerHaftasi() : null,
    adim7: kayitli ? adimHaftasi() : null,
    cins: p.cinsiyet === 'k' ? 'k' : 'e', kilo: p.kilo, aktivite: p.aktivite,
    // Anlatım cilası: kayıtlardan (yoksa null; çizim "örnek" der)
    refKilo: p.kilo && p.boy ? referansKilo(p) : null,
    tartilar: tr ? tr.slice(-14) : null,
    sonTarti: kayitli && s.tarti.length ? { kg: s.tarti.at(-1).kg, fark: s.tarti.length > 1 ? Math.round((s.tarti.at(-1).kg - s.tarti.at(-2).kg) * 10) / 10 : null } : null,
    basKilo: kayitli && s.tarti.length ? s.tarti[0].kg : p.kilo,
    suBugun: t.su || 0,
    adimBugun: kayitli ? s.gunler?.[anahtar()]?.adim || null : null,
    adimOrt: kayitli ? (() => { const h = adimHedefi(); return h.uyarlandi ? h.ortalama : null; })() : null,
    ogunDolu: kayitli ? ['kahvalti', 'ogle', 'aksam'].filter((o) => s.gunler?.[anahtar()]?.ogun?.[o]?.length) : [],
    tamam28: kayitli ? Array.from({ length: 28 }, (_, i) => tamamlanmis(gunEkle(anahtar(), i - 28))) : Array(28).fill(false),
    uyar: kayitli ? pl.uyarlanabilir || null : null,
    uykular: (sv.uyku || []).filter((x) => x.saat > 0 && /^\d{1,2}:\d{2}$/.test(x.yatis || '') && /^\d{1,2}:\d{2}$/.test(x.kalkis || '')).slice(-14),
    tansiyonSon: (sv.tansiyon || []).at(-1) || null,
    nabizlar: (sv.nabiz || []).map((x) => x.deger ?? x.nabiz).filter((x) => x > 0).slice(-10),
    tahlilSon: (sv.tahlil || []).at(-1) || null,
    orucPlan: s.oruc?.plan || 16,
    olcumler: kayitli ? s.olcum || [] : [],
    belBoy: (() => { const o = kayitli ? (s.olcum || []).filter((x) => x.bel || x.karin).at(-1) : null; const bel = o ? (p.cinsiyet === 'k' ? o.bel ?? o.karin : o.karin ?? o.bel) : null; return bel && p.boy ? bel / p.boy : null; })(),
  };
}
const kg = (x) => ondalik(Math.round(x * 10) / 10);
// Sıra 2 / T3: kuvvet programının haftalara göre gün sayısı; sütunlar ve başlık antrenman.js HAFTALAR_K'den
function kuvvetSeyriKarti(sy) {
  const ilk = sy[0], son = sy.at(-1), enCok = Math.max(...sy.map((x) => x.gun));
  const baslik = sy.length > 1 ? `${ilk.gun} günle başlar, ${son.bas}. haftadan ${son.gun} gün` : `Haftada ${ilk.gun} gün, ~20 dakika`;
  const sutun = sy.map((x) => ({ ad: x.bas === x.son ? `${x.bas}. hafta` : `${x.bas}–${x.son}. hafta`, h: x.gun / enCok, renk: 'v', ust: `${x.gun} gün` }));
  return { gorsel: C.sutunlar(sutun, { sahne: 'ekipman' }), baslik, metin: `Her antrenman ~20 dakika; rehberli programın ${KUVVET_ACILIS + 1}. gününde açılır, istersen hemen başla.`, eylem: E.antrenman('Ev antrenmanı') };
}
// Dünkü enerji dengesi, İlerleme'deki kartla aynı kaynak: alınan = dünün kaydı, harcanan = ölçülen harcama (yoksa formül)
function dunDengesi(p) {
  const t = gunToplam(gunEkle(anahtar(), -1));
  if (!t.kayit) return null;
  return { alinan: Math.round(t.k), harcanan: Math.round(uyarlanabilirTdee()?.tdee ?? tdeeFormul(p)) };
}
// Son 7 günün eklenen şekeri (g), İlerleme'deki şeker grafiğiyle aynı hesap; kaydı olan gün yoksa null (kart "örnek hafta" çizer)
function sekerHaftasi() {
  const s = store.get();
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(anahtar(), i - 6));
  if (!gunler.some((a) => s.gunler?.[a])) return null;
  return gunler.map((a) => ({ a, g: Math.round(eklenenSeker(a)) }));
}
// Son 7 günün adımı ve hedef (calc.js adimHedefi); hedef henüz uyarlanmadıysa null (kart "örnek hafta" çizer)
function adimHaftasi() {
  const h = adimHedefi();
  if (!h.uyarlandi) return null;
  return { gunler: adimGunleri(gunEkle(anahtar(), -1), 7).map((x) => ({ a: x.t, adim: x.adim })), ortalama: h.ortalama, hedef: h.hedef, program: h.kaynak === 'program' };
}
// Besin tablosundan (js/foods.js) porsiyon değeri: alan 'p' protein g, 'k' kcal, 'l' lif g, 's' sodyum mg
export const besin = (id, gram, alan) => Math.round(((FOODS.find((f) => f.id === id)?.[alan] || 0) * gram) / 100);
// Besinin n. porsiyonunun gramı (foods.js por)
const por = (id, n = 0) => FOODS.find((f) => f.id === id)?.por?.[n]?.[1] || 100;
// Kartlarda tekrar eden besin sayıları (tek kaynak)
const EKMEK = () => besin('beyaz-ekmek', 25, 'k'); // 1 dilim
const KOLA = () => besin('kola', 330, 'k'); // 1 kutu
const YAG_KASIK = () => Math.round(besin('zeytinyagi', por('zeytinyagi', 1), 'k') / 10) * 10; // 1 yemek kaşığı (13,5 g, USDA) ≈ 120 kcal; content.js ve tarif hesabıyla aynı
const SEKER_KUP = () => besin('seker', SAYAC.sekerKupG, 'k'); // 1 küp (Bugün sayacıyla aynı gram)
// Kilo kaybının bileşimi (yağ payı): az ve yeterli protein; protein konusu ve protein terimi aynı satırları çizer
const KAYIP_BILESIM = [['az protein', 0.62], ['yeterli protein', 0.9]];
const PROTEIN = () => ({ tavuk: besin('tavuk-gogsu-izgara', 100, 'p'), yumurta: besin('haslanmis-yumurta', 50, 'p'), suzme: besin('suzme-yogurt', 150, 'p') });
const yakin = (cins, bolge, hal) => `img/manken/yakin/${cins}-${bolge}-${hal}.webp`;
// 30 dakikalık tempolu yürüyüş (4,3 MET; net kalori, calc.hareketKcal)
const yuruyus30 = (b) => Math.round(hareketKcal(4.3, 30, b.kilo) / 10) * 10;
const gramYag = (kcal, b) => Math.round((kcal / b.kgEnerji) * 1000);

// ---------- Eylemler (tembel içe aktarma: döngü yok)
const E = {
  yemek: (ad = 'Bir öğün ekle') => ({ ad, calistir: () => import('./yemekSec.js').then((m) => m.yemekEkleAc({ tarih: anahtar(), ogun: m.ogunTahmin() })) }),
  tarti: (ad = 'Bugünkü tartıyı gir') => ({ ad, calistir: () => import('./sayfalar.js').then((m) => m.tartiAc(anahtar())) }),
  adim: (ad = 'Adımımı gir') => ({ ad, calistir: () => import('./sayfalar.js').then((m) => m.adimAc(anahtar())) }),
  hareket: (ad = 'Yürüyüş ekle') => ({ ad, calistir: () => import('./sayfalar.js').then((m) => m.hareketAc(anahtar())) }),
  olcu: (ad = 'Ölçü al', bolge = 'bel') => ({ ad, calistir: () => import('./views/vucut.js').then((m) => m.bolgeAc(bolge)) }),
  vucut: (ad = 'Ölçüm ekranına git') => ({ ad, calistir: () => { location.hash = '#/vucut'; } }),
  antrenman: (ad = 'Antrenmanı başlat') => ({ ad, calistir: () => import('./antrenmanEkran.js').then((m) => m.antrenmanAc(anahtar())) }),
  menu: (ad = 'Haftalık menüyü aç') => ({ ad, calistir: () => import('./haftalikEkran.js').then((m) => m.haftalikMenuAc()) }),
};

// ---------- Bilgi kartları (22 konu)
function bilgi(b) {
  const v = (gorsel, baslik, metin, ek = {}) => ({ gorsel, baslik, metin, ...ek });
  const fazlaG = gramYag(500, b);
  const kucukKg = [(100 * 365) / b.kgEnerji, (adimKcal(2000, b.p) * 365) / b.kgEnerji];
  const lifP = [['brokoli', besin('brokoli', por('brokoli'), 'l')], ['elma', besin('elma', por('elma'), 'l')], ['baklagil', besin('yesil-mercimek-yemegi', por('yesil-mercimek-yemegi'), 'l')], ['tam ekmek', besin('tam-bugday-ekmek', por('tam-bugday-ekmek', 1), 'l')]];
  const tuzG = Math.round((b.sodyum / 393) * 2) / 2;
  return {
    kalori: [
      v(C.etiket([['Enerji', `${sayi(besin('beyaz-ekmek', 100, 'k'))} kcal`], ['Protein', `${besin('beyaz-ekmek', 100, 'p')} g`], ['Karbonhidrat', `${besin('beyaz-ekmek', 100, 'c')} g`], ['Yağ', `${besin('beyaz-ekmek', 100, 'f')} g`]], { alt0: '100 g ekmek' }), 'Kalori, yemeğin yakıtıdır', 'Vücudun yediğinle çalışır; kalori (kcal) bu yakıtın birimi. Paketin arkasında “Enerji” satırında yazar.'),
      b.kayit ? v(C.terazi(), 'Terazinin iki kefesi', 'Bir kefede yediklerin, öbüründe vücudunun gün boyu harcadığı enerji var.')
        : v(C.terazi(), 'Harcadığın ağır basınca kilo verirsin', 'Harcadığından biraz az yersen vücudun eksiği yağ deposundan tamamlar.'),
      b.kayit ? v(C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama, { sahne: 'hafta-sonu' }), `Günlük harcaman ≈${sayi(b.tdee)} kcal`, KAYIT.cumle, { kucuk: 'Hamileliğin dördüncü ayından sonra ve emzirirken ihtiyacın bunun üstündedir; ne kadar yiyeceğini doktorunla belirle.' })
        : v(C.halka(b.hedef / b.tdee, 'v', `${b.ogrenme ? '≈' : ''}${sayi(b.hedef)} kcal`, b.ogrenme ? '2. haftadan' : 'günlük hedefin'), b.ogrenme ? `2. haftadan bütçen: ≈${sayi(b.hedef)} kcal` : `Senin günlük bütçen: ${sayi(b.hedef)} kcal`, `Günde yaklaşık ${sayi(b.tdee)} kcal harcıyorsun. Aradaki ~${sayi(b.acik)} kcal, haftada ~${kg(b.haftalikKg)} kg yağ eder.`, { kucuk: 'Hedef, tartı trendine göre kendini ayarlar.' }),
      v(C.kayitListesi('Kahvaltı', [['Menemen', besin('menemen', por('menemen'), 'k')], ['1 simit', besin('simit', por('simit'), 'k')]]), 'Sen yaz, toplamayı Kiloa yapar', b.kayit ? 'Ne yediğini seç; kalorisi ve proteini anında önünde.' : b.ogrenme ? 'Ne yediğini seç; kalorisi ve proteini anında önünde. Hedef 2. haftada başlar.' : 'Ne yediğini seç; kalorisi, proteini ve kalan bütçen anında önünde.', { eylem: E.yemek() }),
    ],
    porsiyon: [
      v(C.el('avuc-ici'), 'Avuç içi kadar et', 'Parmakları sayma: avuç için kadar et, tavuk ya da balık 100–120 g eder. Tartıya gerek kalmaz.'),
      v(C.el('yumruk'), 'Yumruk kadar pilav', 'Sıkılı yumruğun yaklaşık 1 su bardağı pilav, makarna ya da sebze yemeğidir.'),
      v(C.el('avuc'), 'Bir avuç kuruyemiş, dahası değil', 'Avucunu kapatabildiğin kadar kuruyemiş yaklaşık 30 g’dır. Bir porsiyon meyve de bu kadar.'),
      v(C.el('basparmak'), 'Başparmak kadar yağ', 'Başparmağın yaklaşık 1 yemek kaşığı yağ ya da fıstık ezmesi eder. En pratik ölçün hep yanında.', { eylem: E.yemek() }),
    ],
    disarida: [
      v(C.menuKarti(['Izgara', 'Haşlama', 'Fırında'], ['Kızartma', 'Kremalı sos']), 'Menüde önce ızgaraya bak', 'Izgara, haşlama ya da fırın iste; kızartma ve kremalı sosu geç. Pilav yerine salata da olur.'),
      v(C.ekmekSepeti(3, 3 * EKMEK()), 'O sepet yemekten önce gelir', `Sohbet ederken biten 3 dilim ~${sayi(3 * EKMEK())} kcal eder. İstemiyorsan baştan geri gönder.`),
      v(C.ikiPorsiyon(1.5), 'Restoran tabağı evdekinden büyüktür', 'Yemeği listede bul, miktarı bir tık artır. Az yazmaktansa biraz fazla yazmak gerçeğe daha yakın.', { eylem: E.yemek('Yemeği yaz') }),
    ],
    'kotu-gun': [
      v(b.acik >= 100 ? C.haftaAcik(b.acik, 500) : C.sayiKart('+500 kcal', `≈ ${fazlaG} g yağ`, { sahne: 'hafta-sonu' }), `Kaçan bir gün ≈ ${fazlaG} g yağ`, `500 kcal fazlası yaklaşık ${fazlaG} g yağ eder. Haftanın açığı yanında küçücük bir dilim.`),
      v(C.ertesiGun(), 'Ertesi sabah kahvaltını yap', 'Kendini aç bırakmak bir sonraki kaçamağı hazırlar. Bugün sıradan bir gün gibi başla.'),
      v(C.haftaCubuk([0.6, 0.66, 0.98, 0.62, 0.58, 0.7, 0.6], { vurgu: [2], toplam: true }), 'Skoru gün değil, hafta yazar', 'O günü de kaydet; ortalama yine çizginin altında kalır.', { eylem: E.yemek('Kaydı yaz') }),
    ],
    misafir: [
      v(C.kapidanOnce(), 'Kapıdan aç çıkma', 'Yola çıkmadan yumurta ya da yoğurt ye. Tok gidince ikram tabağına sen karar verirsin.'),
      v(C.tabak([{ oran: 0.5, renk: 'i', ad: 'salata' }, { oran: 0.3, renk: 'pr', ad: 'et' }, { oran: 0.2, renk: 'v', ad: 'tadımlık' }]), 'Tabağın yarısını salata kapsın', 'Önce salata ve et tabağa yerleşsin. Börek ve tatlıya küçük bir köşe kalır; tadına bak, keyfini çıkar.'),
      v(C.konusma('Elinize sağlık,|çok doydum!'), 'Kibar bir cümle yeter', '“Elinize sağlık, çok doydum” kimseyi kırmaz. Eve dönünce yediklerini tahminle yaz.', { eylem: E.yemek('Tahminle yaz') }),
    ],
    trend: [
      v(C.zigzag(['su', 'tuz', 'geç yemek']), 'Tartı her sabah başka konuşur', 'Bir bardak su, tuzlu bir akşam, geç yenen yemek… Günde 1–2 kg oynaması tamamen normal.'),
      v(b.tartilar ? C.tartiMini(b.tartilar) : C.trend(), 'Noktalara değil, çizgiye bak', b.tartilar ? 'Noktalar senin tartıların, sarı çizgi gerçek yönün. Kararı çizgi versin.' : 'Noktalar tartılar, sarı çizgi gerçek yön. Kararı çizgi versin.'),
      v(C.tarti('aç karnına'), 'Tartıyla sabah randevusu', 'Tuvaletten sonra, aç karnına, hep aynı koşulda. Haftada en az 3 tartı çizgiyi güvenilir yapar.', { eylem: E.tarti() }),
    ],
    protein: [
      b.kayit ? v(C.kas(), 'Protein kasını korur', 'Kaslar, kan ve dokular proteinle yenilenir. Her gün yeterli almak önemli.')
        : v(C.kayipBilesimi(KAYIP_BILESIM), 'Yağ gitsin, kas kalsın', 'Kilo verirken vücut kastan da yakabilir. Yeterli protein bu payı küçültür.'),
      v(C.ogunProtein([['kahvaltı', `≈ ${2 * PROTEIN().yumurta} g`], ['öğle', `≈ ${besin('tavuk-gogsu-izgara', 120, 'p')} g`], ['akşam', `≈ ${besin('levrek-izgara', 110, 'p')} g`]]), 'Her öğünde bir avuç içi', 'Sabah yumurta, öğlen tavuk, akşam balık. Yoğurt, lor ve baklagil de aynı işi görür, uzun süre tok tutar.'),
      v(!b.kayit && b.pl.proteinGKg && b.refKilo && !b.p.saglik?.bobrek
        ? C.denklem([`${sayi(Math.round(b.refKilo))} kg`, 'hedefe yakın kilo'], '×', [`${String(b.pl.proteinGKg).replace('.', ',')} g`, 'kilo başına'], [`${sayi(b.protein)} g`, 'günlük hedefin'], { renk: 'pr', sahne: 'izgara' })
        : C.proteinMezura(b.bugunP, b.protein), `Hedefin: günde ${sayi(b.protein)} g`, b.kayit ? `Kilona göre hesaplandı. Bugün ${sayi(b.bugunP)} g yedin.` : b.ogrenme ? `Bugünkü kilona değil, varmak istediğin kiloya yakın bir değere göre. Bugün ${sayi(b.bugunP)} g yedin.` : `Bugünkü kilona değil, varmak istediğin kiloya yakın bir değere göre. Bugün ${sayi(b.kalanP)} g kaldı.`, { eylem: E.yemek('Protein ekle') }),
    ],
    'sivi-kalori': [
      v(C.icecekler([{ ad: 'Kola', k: KOLA() }, { ad: 'Latte', k: besin('latte', por('latte'), 'k') }, { ad: 'Şekerli çay', k: besin('cay-sekerli', 100, 'k') }, { ad: 'Su', k: 0 }]), 'Bardakta da kalori var', `Bir kutu kola ~${KOLA()}, bir latte ~${sayi(besin('latte', por('latte'), 'k'))} kcal. Doyurmadan geçer, haftada bir öğün eder.`),
      v(C.icecekSec([['Su', '0 kcal'], ['Sade çay', `${besin('cay-sekersiz', 100, 'k')} kcal`], ['Sade kahve', `${besin('filtre-kahve', 250, 'k')} kcal`], ['Soda', '0 kcal']]), 'Bunlardan istediğin kadar', 'Su, soda, sade çay ve sade kahve neredeyse kalorisiz. Zero içecekler de öyle.', { eylem: E.yemek('İçeceği yaz') }),
    ],
    yag: [
      v(C.kasik(`${YAG_KASIK()} kcal`), `Bir kaşık yağ ≈ ${YAG_KASIK()} kcal`, 'Zeytinyağı iyidir ama çok yoğundur: tek gramı 9 kcal taşır.'),
      v(C.tencere(), 'Tencereye giren yağ görünmez', 'Ev yemeğinin kalorisinin çoğu yağdan gelir. Göz kararı dökünce sayı sessizce büyür.'),
      v(C.yagOlcu(), 'Şişeyi bırak, kaşığı al', 'Yağı kaşıkla ölç. Tek küçük alışkanlık, mutfaktaki en kolay kazanç.', { eylem: E.yemek() }),
    ],
    yuruyus: [
      v(C.adim(), 'En iyi spor salonu: sokak', 'Yürüyüş eklemlerini zorlamaz, para istemez, her yerde yapılır. Kapıdan çıkman yeter.'),
      v(C.yuruyusKcal(30, yuruyus30(b)), 'Yarım saatin karşılığı', 'Senin kilonda 30 dakika tempolu yürüyüş yaklaşık bu kadar yakar.'),
      v(C.adimArtisi(b.adimOrt), 'Bugüne 2.000 adım ekle', b.adimOrt ? `Ortalaman ~${sayi(Math.round(b.adimOrt / 100) * 100)} adım. Üstüne 2.000 koy, her hafta biraz daha.` : 'Şu anki adımına 2.000 ekleyerek başla, her hafta biraz daha.', { eylem: E.hareket() }),
    ],
    uyku: [
      v(C.hormonlar(), 'Uykusuz gece, dolap önünde biter', '6 saatin altında açlık hormonu artabilir, tokluk hormonu azalabilir.'),
      v(b.uykular.length ? C.geceYayi(b.uykular.at(-1).yatis, b.uykular.at(-1).kalkis) : C.geceYayi('23:00', '07:00', { ornek: true }), '7–8 saat uyku da plana dahil', 'Her gece aynı saatte yat. Ekranı yarım saat önce bırak, uyku kendi gelir.'),
    ],
    olcu: [
      v(C.ikiCizgi(), 'Tartı susunca mezura konuşur', 'Egzersize başlayınca kilo durabilir ama bel incelmeye devam eder.'),
      v(C.resim(yakin(b.cins, 'bel', 'dogru'), 'Bel ölçümü'), 'İki haftada bir, beş dakika', 'Bel, karın, kalça ve boyun yeter. Pantolonun bollaştığını önce mezura söyler.', { eylem: E.vucut('Ölçülere git') }),
    ],
    tabak: [
      v(C.tabak(), 'Tabağını gözünle üçe böl', 'Yarısı sebze, dörtte biri protein, dörtte biri tahıl ya da baklagil.'),
      v(C.tabakSimge(), 'Saymadığın öğünde de işe yarar', 'Tabağı bu paylarla kurunca porsiyon kendiliğinden dengelenir.', { eylem: E.yemek() }),
    ],
    ekmek: [
      v(C.ekmek(1, `~${EKMEK()} kcal`), `Bir dilim ekmek ~${EKMEK()} kcal`, 'Tek dilim sorun değil. Yemeğin yanında fark etmeden yenen 3–4 dilim 250 kcal eder.'),
      v(C.porsiyonlar([{ ad: 'tam buğday', deger: `${besin('tam-bugday-ekmek', 100, 'l')} g lif` }, { ad: 'beyaz ekmek', deger: `${besin('beyaz-ekmek', 100, 'l')} g lif` }], { renk: 'i', sahne: 'ekmek-iki', noktalar: ['tam', 'beyaz'] }), 'Dilimi baştan tabağa al', 'Kaç dilim yiyeceğine sofraya otururken karar ver. Tam buğday daha çok lif taşır, daha uzun tok tutar.', { eylem: E.yemek(), kucuk: 'Lif değerleri 100 g ekmek için.' }),
    ],
    'su-aclik': [
      v(C.suBekle(10), 'Önce bir bardak su, sonra karar', 'Canın atıştırmak istediğinde su iç ve 10 dakika bekle. Susuzluk bazen açlık gibi hissettirir.'),
      v(C.bardakTabak(), 'Öğünden önce iki bardak', 'Yemekten önce su içmek daha az yemeyi kolaylaştırabilir.', { kucuk: `Günlük su hedefin ${sayi(b.su)} ml.` }),
    ],
    'hafta-sonu': [
      b.kayit ? v(C.hafta(['i', 'i', 'i', 'i', 'i', 'v', 'v'], 'hafta içi + hafta sonu'), 'Hafta sonu da günlüğün parçası', 'Pazar kahvaltısı da kaydın içinde; yazmaya devam.')
        : v(C.haftaCubuk([0.62, 0.6, 0.64, 0.6, 0.62, 0.86, 0.9], { vurgu: [5, 6] }), 'Beş günün emeği iki günde gidebilir', 'Hafta içi biriktirdiğin açık, iki serbest günde kapanabilir.'),
      v(C.telefonEkran('hafta'), 'Pazar kahvaltısını da yaz', 'Kendini kısma, yalnız gör. Yazdığın gün direksiyon sende kalır.', { eylem: E.yemek() }),
    ],
    plato: [
      v(C.grafik('plato'), 'Yokuşta düzlük de olur', 'Kilo verdikçe harcaman da azalır. 2–3 haftalık duraklama sorun değil.'),
      v(C.gunNoktalari(b.tamam28), 'Kiloa rotayı yeniden çizer', 'Son 4 haftadaki tartı ve tamamladığın günlerle harcamanı yeniden hesaplar.'),
    ],
    tuz: [
      v(C.tuzKasigi(b.sodyum, tuzG), tuzG === 5 ? 'Bütün gün için 1 çay kaşığı' : `Bütün gün için ~${ondalik(tuzG)} g tuz`, `Sodyum sınırın ${sayi(b.sodyum)} mg, yani yaklaşık ${ondalik(tuzG)} g tuz. Fazlası tansiyonu zorlayabilir.`),
      v(C.porsiyonlar([{ ad: 'turşu', deger: `${sayi(besin('tursu', por('tursu'), 's'))} mg` }, { ad: 'sucuk', deger: `${sayi(besin('sucuk', por('sucuk', 1), 's'))} mg` }, { ad: 'cips', deger: `${sayi(besin('cips', por('cips'), 's'))} mg` }], { renk: 'm', sahne: 'tuz-gizli' }), 'Tuzluğa dokunmadan da tuz yersin', 'Turşu, salamura peynir, sucuk, hazır çorba ve cips en büyük gizli kaynaklar.', { kucuk: 'Sayılar bir porsiyondaki sodyum.' }),
    ],
    lif: [
      v(C.lifTabagi(['sebze', 'meyve', 'baklagil', 'tam tahıl']), 'Tokluğun gizli kahramanı: lif', 'Sebze, meyve, baklagil ve tam tahıl midende yer kaplar, seni uzun süre tutar.'),
      v(C.lifToplam(lifP, b.lif), `Günde ${b.lif} g lif hedefle`, 'Her porsiyon çubuğa bir parça ekler. Lif kan şekerini de dengeler.'),
    ],
    aksam: [
      v(C.aclikEgrisi(), 'Akşam açlığı öğlen başlar', 'Gün boyu az yiyince akşam dolabın önünde bitirmek çok yaygındır.'),
      v(C.ogunProtein([['kahvaltı', `≈ ${2 * PROTEIN().yumurta} g`], ['öğle', `≈ ${besin('tavuk-gogsu-izgara', 120, 'p')} g`]]), 'Akşamı sabahtan kurtar', 'Kahvaltı ve öğlende yeterli protein, akşam atıştırmasını azaltır.', { eylem: E.yemek() }),
    ],
    kucuk: [
      v(C.birikim([['−100 kcal her gün', kucukKg[0], 'v'], ['+2.000 adım her gün', kucukKg[1], 'i']]), 'Küçük taşlar kule olur', `Her gün 100 kcal az, 2.000 adım fazla. Bir yılda ~${ondalik(Math.round((kucukKg[0] + kucukKg[1]) * 10) / 10)} kg yağ eder.`),
      v(C.haftaSimge(['i', 'i', '', 'i', 'i', 'i', 'i'], 'tikIc', 'tutarlı hafta'), 'Bir gün kaçar, hafta kalır', 'Kusursuz gün arama. Kaçırdığın günün ertesi kaldığın yerden devam et.'),
    ],
    doktor: [
      v(C.aylarSeridi([[0, 'bu yıl'], [12, 'gelecek yıl']]), 'Yılda bir randevun var', 'Kan şekeri, kolesterol, karaciğer ve tansiyon: yılda bir ölçtür.'),
      v(C.degerlerIyilesir(), 'Asıl ödül tahlil kâğıdında', 'Kilo verdikçe bu değerler iyileşebilir. Rakamı görmek en güçlü motivasyon.', { kucuk: 'Sonuçları Ölçüm > Sağlık > Kan tahlili’ne yaz.' }),
    ],
  };
}

// ---------- Terimler: (?) mini hikâyeleri
function sozluk(b) {
  const v = (gorsel, baslik, metin, ek = {}) => ({ gorsel, baslik, metin, ...ek });
  const boyM = b.p.boy ? b.p.boy / 100 : null;
  const suRef = b.refKilo ? Math.round(b.refKilo) : null;
  return {
    kcal: [
      v(C.gosterge('kahvalti', [[[118, 196], 92, 262, `${besin('menemen', por('menemen'), 'k')} kcal`, 'menemen', 'v'], [[258, 196], 262, 262, `${besin('simit', por('simit'), 'k')} kcal`, 'simit', 'v']]), 'Her lokmanın bir yakıtı var', 'kcal, yiyeceğin vücuduna verdiği enerjinin ölçüsüdür.'),
      v(C.porsiyonlar([{ ad: '1 dilim ekmek', deger: `${EKMEK()} kcal` }, { ad: '1 yumurta', deger: `${besin('haslanmis-yumurta', 50, 'k')} kcal` }, { ad: '1 kutu kola', deger: `${KOLA()} kcal` }]), 'Ezberleme, Kiloa bilir', 'Bir dilim ekmek ile bir yumurta birbirine yakın, kola ikisinin toplamına yakın.'),
      b.kayit ? v(C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama, { sahne: 'hafta-sonu' }), 'Bu dönemde sadece yaz', `${KAYIT.cumle} Günlük harcaman ≈${sayi(b.tdee)} kcal.`)
      : b.ogrenme
        ? v(C.halka(b.hedef ? Math.min(1, b.yenen / b.hedef) : 0, 'v', `${sayi(b.yenen)} kcal`, 'bugün yediğin'), '1. hafta: sadece yaz', `Hedefin 2. haftada başlar: günde ≈${sayi(b.hedef)} kcal. Şimdilik yediğini yaz, Kiloa seni tanısın.`)
        : v(C.halka(b.hedefBugun ? (b.hedefBugun - b.kalanK) / b.hedefBugun : 0, 'v', `${sayi(b.kalanK)} kcal`, 'kaldı'), `Bugün ${sayi(b.kalanK)} kcal kaldı`, `Günlük bütçen ${sayi(b.hedefBugun)} kcal. Altında kalırsan vücudun farkı yağdan tamamlar.`),
    ],
    protein: [
      // Makro (?) de bu kartı okur. Kayıt modunda kilo kaybı anlatılmaz: kas.
      b.kayit ? v(C.kas(), 'Protein kasını korur', 'Kaslar, kan ve dokular için gerekir; en uzun tok tutan besindir.')
        : v(C.kayipBilesimi(KAYIP_BILESIM), 'Protein kasını korur', 'Kilo verirken yeterli protein, giden kilonun yağdan olmasına yardım eder.'),
      v(C.porsiyonlar([{ ad: '100 g tavuk', deger: `≈ ${PROTEIN().tavuk} g` }, { ad: '1 yumurta', deger: `≈ ${PROTEIN().yumurta} g` }, { ad: '1 kase süzme', deger: `≈ ${PROTEIN().suzme} g` }], { renk: 'pr', sahne: 'protein-uclu', noktalar: ['tavuk', 'yumurta', 'yogurt'] }), 'Proteinin adresleri', 'Et, tavuk, balık, yumurta, süt ürünleri ve baklagiller.', { kucuk: `Senin hedefin günde ${sayi(b.protein)} g.` }),
    ],
    karbonhidrat: [
      v(C.porsiyonlar([{ ad: '1 dilim ekmek', deger: `${EKMEK()} kcal` }, { ad: '1 kase pilav', deger: `${besin('pirinc-pilavi', 200, 'k')} kcal` }, { ad: '1 patates', deger: `${besin('patates-haslanmis', 150, 'k')} kcal` }], { sahne: 'karb-uclu' }), 'Vücudun hızlı yakıtı', 'Ekmek, pilav, makarna, patates, meyve ve şeker bu gruptan.'),
      v(C.ikiTabak(), 'Yavaş sindirilen uzun tutar', 'Tam tahıl ve sebze seni uzun süre tutar. Şeker ve beyaz un çabuk acıktırır; onları azalt.'),
    ],
    yag: [
      v(C.makro([['yağ', 9, 'v'], ['protein', 4, 'pr'], ['karbonhidrat', 4, 'k']]), 'En yoğun yakıt: yağ', '1 g yağ 9 kcal taşır; protein ve karbonhidrat 4 kcal.'),
      b.kayit ? v(C.kasik(`~${YAG_KASIK()} kcal`), 'Küçük miktar, çok kalori', 'Gerekli bir besin, ama bir kaşığı bile çok kalori taşır.')
        : v(C.butceCubugu(YAG_KASIK(), 3, b.hedef), 'Üç kaşık, bütçeden koca dilim', 'Yağ gerekli bir besin, ama kaşıklar çabuk birikir.'),
    ],
    harcama: [
      v(C.enerjiYigini(b.bmr, b.tdee), 'Uyurken bile yakıyorsun', 'Dinlenirken, yürürken, yemeği sindirirken harcadığın her şeyin toplamı.'),
      b.kayit ? v(C.halka(0.6, 'i', `≈${sayi(b.tdee)} kcal`, 'günlük harcama'), 'Senin harcaman', 'Formülle tahmin edilir. Bu dönemde tartıdan ölçülmez; ihtiyacını doktorunla belirle.')
        : v(C.ikiAsama(['formülle', `${sayi(Math.round(tdeeFormul(b.p)))} kcal`], ['verinle', b.uyar?.tdee && !b.uyar.bekci && b.uyar.guven !== 'dusuk' ? `${sayi(b.uyar.tdee)} kcal` : '?']), 'Önce tahmin, sonra senin gerçeğin', 'İlk sayı formülden gelir. Birkaç hafta sonra tartın ve kayıtların gerçeğini söyler.'),
    ],
    trend: [
      v(C.zigzag(['su', 'tuz', 'bağırsak'], { sahne: 'grafik-mezura' }), 'Tek tartı seni kandırabilir', 'Su, tuz ve bağırsak içeriği tartıyı bir günde 1–2 kg oynatır.'),
      // İnceleme 3, madde 3: Bugün kilo kartındaki "İlk 2 haftada…" paragrafı buraya taşındı
      v(b.tartilar ? C.tartiMini(b.tartilar) : C.trend(), 'Trend gürültüyü susturur', 'Tartı bir sabah 1 kg fırlasa da trend yerinden az kıpırdar. Sen yönüne bak.', b.kayit ? {} : { kucuk: 'İlk 2 haftada tartı 2–4 kg hızlı düşebilir; bunun çoğu su ve glikojen.' }),
    ],
    bki: [
      v(b.bki && boyM ? C.denklem([`${kg(b.kilo)} kg`, 'kilon'], '÷', [`${String(Math.round(boyM * boyM * 100) / 100).replace('.', ',')} m²`, 'boyunun karesi'], [`${ondalik(Math.round(b.bki * 10) / 10)} kg/m²`, 'senin BKİ’n'], { sahne: 'tarti-mezura' }) : C.sayiKart('kg ÷ boy²', 'beden kitle indeksi', { sahne: 'tarti-mezura' }), 'BKİ kilonu boyunla birlikte okur', 'Kilonu, metre cinsinden boyunun karesine böler; aynı kilo uzun ve kısa birinde başka anlama gelir.'),
      v(C.bkiSkala(b.bki), 'İki eşik: 25 ve 30', '18,5–24,9 normal, 25–29,9 fazla kilolu, 30 ve üstü obezite.', { kucuk: 'Kas ile yağı ayırmaz, bu yüzden bel ölçüsüyle birlikte değerlendirilir.' }),
    ],
    yogunluk: [
      v(C.yogunlukUclu([['salatalık', `${besin('salatalik', 100, 'k')} kcal`, 'yy'], ['tavuk', `${besin('tavuk-gogsu-izgara', 100, 'k')} kcal`, 'ys'], ['fındık', `${besin('findik', 100, 'k')} kcal`, 'yt']]), 'Aynı ağırlık, bambaşka kalori', 'Yeşil nokta 100 g’da 100 kcal’ye kadar, sarı 240’a kadar, turuncu daha fazlası.', { kucuk: 'Sayılar üçünün de 100 gramı için.' }),
      v(C.liste([['Yeşil', '≤ 100 kcal', 'yy'], ['Sarı', '101–240 kcal', 'ys'], ['Turuncu', '> 240 kcal', 'yt']], { sahne: 'once-salata' }), 'Yeşilden bol, turuncudan ölçülü', 'Yeşiller az kaloriyle doyurur. Turuncular da yenir, yalnız porsiyonu küçük tut.', { kucuk: 'İçeceklerde eşik daha düşük: 20 ve 60 kcal.' }),
    ],
    // Sıra 10: makrolar için tek (?) → üç terimin ilk kartı (kartlar o terimlerden okunur; ayrı metin yok)
    get makro() { return [this.protein[0], this.karbonhidrat[0], this.yag[0]]; },
    // K8 metin diyeti: ekranlardan taşınan açıklamalar
    yolculuk: (() => {
      const th = tahmin();
      const ay = (d) => `${tarihYaz(anahtar(d), true)} ${d.getFullYear()}`;
      const k = th?.tarih
        ? [v(C.projeksiyon(th.yol || null, b.p.hedefKilo, 'tahmini yol'), `Tahmini varış: ${ay(th.tarih)}`, 'Hedefini her hafta güncellersek bu tarih civarında zirvedesin. Kilo verdikçe hız doğal olarak yavaşlar.'),
          v(C.tarihSeridi([['%90', ay(th.iyimser), 'i'], ['plan', ay(th.tarih), 'v'], ['%110', th.kotumser ? ay(th.kotumser) : 'daha geç', 'm']]), 'Tarihi tabağın belirler', 'Hedefin biraz altında kalırsan erken, biraz üstünde kalırsan geç varırsın.', { kucuk: `Hedefe vardığında bakım kalorin ≈ ${sayi(th.bakim)} kcal.` })]
        : [v(C.grafik('dusus'), 'Zirveye ne zaman varırsın?', 'Hedef kilon ve tartılarınla varış tarihini hesaplarız. Kilo verdikçe hız doğal olarak yavaşlar.')];
      return [...k,
        v(C.ilkHaftalar(), 'İlk giden çoğunlukla su', 'İlk haftaların hızlı düşüşünün çoğu su ve glikojen. Tek tartıya değil, trend çizgisine bak.'),
        v(C.yuzdeCetvel(b.basKilo), 'Zirveden önce de ödül var', 'Başlangıç kilonun %5–10’unu vermek bile tansiyon, kan şekeri ve eklem ağrısında ölçülebilir iyileşme sağlayabilir.')];
    })(),
    denge: [
      v(C.dengeSutun(b.dun?.alinan ?? null, b.dun?.harcanan ?? null), 'Dünün terazisi', 'Dün yediğinle harcadığın arasındaki fark. Eksi sayı açık demek; kilo verdirir.'),
      v(C.dengeSeridi(b.dun ? b.dun.alinan - b.dun.harcanan : null, -b.acik), 'Sol taraf açık, sağ taraf fazla', `Üçgen, planındaki açığı gösterir: günde ~${sayi(b.acik)} kcal. Bir günlük fazla dengeyi yıkmaz.`),
    ],
    seker: [
      v(C.cay(2, '2 küp', `${ondalik(Math.round(2 * SAYAC.sekerKupG * 10) / 10)} g şeker`), 'Bardaktaki şeker de sayılır', `Bugün ekranındaki çay ve şeker sayaçlarından hesaplanır. Bir küp şeker yaklaşık ${ondalik(SAYAC.sekerKupG)} g.`),
      v(C.sekerHafta(b.seker7, 25), 'Günlük çizgi: 25 gram', 'Dünya Sağlık Örgütü eklenen şekeri günde 25 g’ın altında önerir. Kesikli çizgi bu sınır.'),
    ],
    suhedef: [
      v(suRef ? C.denklem([`${sayi(suRef)} kg`, 'hedefe yakın kilo'], '×', ['35 ml', 'kilo başına'], [`${ondalik(b.su / 1000)} L`, b.p.suHedef ? 'senin yazdığın hedef' : 'günlük hedefin (2–3,5 L)'], { renk: 'sd', sahne: 'su-gunu' }) : C.sayiKart('35 ml', 'kilogram başına', { renk: 's', sahne: 'su-gunu' }), 'Suyun da kilona göre', 'Boş bırakırsan hedefe yakın kilona göre 35 ml/kg hesaplanır; 2 ile 3,5 L arasında kalır.'),
      v(C.ikiBardak(['normal gün', b.su], ['30 dk yürüyüş', b.su + 350]), 'Terlediğin gün bardak büyür', 'Yürüyüş ya da antrenman yazınca hedef biraz artar. Böbrek ya da kalp hastalığın varsa hedefi doktorunla belirle.'),
    ],
    adimhedef: [
      // Sıra 9 / P1-5: program sürerken hedef programdan (ilk hafta + 1.000/hafta), Bugün'deki kutuyla aynı
      b.adim7?.program ? v(C.adimHedef(b.adim7, ADIM.artis), 'Hedef programla yükselir', 'İlk haftanın ortalamasından başlar, her hafta 1.000 adım artar.')
      : b.adim7 && Math.abs(b.adim7.hedef - b.adim7.ortalama) < 200
        ? v(C.adimHedef(b.adim7, ADIM.artis), 'Hedefini yakaladın', 'Ortalaman hedefe ulaştı. Bu tempoyu korumak yeterli.')
        : v(C.adimHedef(b.adim7, ADIM.artis), 'Hep bir basamak yukarısı', 'Adım hedefin son haftanın ortalamasından biraz fazlası. Küçük artışlar kalıcı olur.'),
      v(C.haftaSimge(['i', 'i', 'i', '', '', '', ''], 'izIc', '3 gün kayıt', { sahne: 'ayakkabi' }), 'Üç gün yürü, seni tanısın', 'İlk günlerde hedef sabittir. Üç gün adım kaydından sonra senin temponla ayarlanır.', { eylem: E.adim() }),
    ],
    vucutyagi: [
      v(C.olcuYerleri(b.cins === 'k' ? [['boyun', 'boyun'], ['bel', 'bel'], ['kalca', 'kalça']] : [['boyun', 'boyun'], ['karin', 'karın']]), 'Mezura yağ oranını da söyler', `ABD Donanması formülü ${b.cins === 'k' ? 'boyun, bel ve kalça' : 'boyun ve karın'} ölçülerini kullanır. ±3–4 puan şaşabilir; değişimi izlemek için idealdir.`),
      v(C.sutunlar([{ ad: 'yağ kütlesi', h: 0.5, h0: 0.78, renk: 'y', ust: 'azalır' }, { ad: 'yağsız kütle', h: 0.86, renk: 's', ust: 'yerinde kalır' }]), 'Yağ insin, kas yerinde kalsın', 'Yağsız kütlen korunuyorsa verdiğin kilo yağdan gidiyor demektir.'),
    ],
    foto: [
      v(C.fotoPozlar(), 'Aynanın hafızası yok, fotoğrafın var', 'İki haftada bir ön, yan ve arkadan çek. Tartı durduğunda farkı fotoğraf gösterir.'),
      v(C.fotoHizala(), 'Aynı yerde dur, yalnız sen değiş', 'Önceki fotoğrafın kamerada yarı saydam görünür, pozu yakalarsın. Fotoğraflar hiçbir yere gönderilmez.'),
    ],
    kuvvet: [
      v(C.hareketFotolari(b.kuvvetHareket.slice(0, 6).map((id) => [hareketYolu(id, 'webp')])), `Kasını koruyan ${b.kuvvetHareket.length} hareket`, 'Ekipman istemez, eklemlerini yormaz. Kilo verirken kasını korur.'),
      kuvvetSeyriKarti(b.kuvvetSeyri),
    ],
    tibbi: [
      v(C.kalkan('arti', 'tanı ve tedavi doktorunda'), 'Kiloa doktor değildir', 'Tıbbi bir cihaz değildir, tanı koymaz. Hesapları bilimsel formüllere dayanan tahminlerdir.'),
      v(C.kontrolListesi(['Kronik hastalık', 'Hamilelik', 'Düzenli ilaç']), 'Bunlardan biri varsa önce doktorun', 'Kronik hastalığın, hamileliğin ya da düzenli ilacın varsa beslenme değişikliğini doktorunla planla.'),
    ],
    belboy: [
      v(C.belBoyOlcu(), 'Belin, boyunun yarısını geçmesin', 'Bel çevreni boyuna böl: 0,5’in altı sağlıklı sayılır.'),
      v(C.oranGosterge(b.belBoy), 'Kalbin için küçük bir pusula', 'Karın yağını gösterdiği için kalp ve şeker riskini BKİ’den daha iyi tahmin edebilir.', { eylem: E.olcu('Belimi ölç', 'bel') }),
    ],
  };
}

// Yağ ve yağsız kütle (kg), Ölçüm'deki yağ oranıyla aynı hesap (calc.js yagDurumu)
function yagKutleleri(b) {
  const F = yagDurumu(b.p).F, L = Math.max(0, b.kilo - F), m = Math.max(F, L, 1);
  return C.sutunlar([{ ad: 'yağ kütlesi', h: F / m, renk: 'y', ust: `${kg(F)} kg` }, { ad: 'yağsız kütle', h: L / m, renk: 's', ust: `${kg(L)} kg` }]);
}

// ---------- Program görevleri: "Nasıl?" adım adım (her adımın kendi sahnesi)
function gorev(b) {
  const adimlar = (liste, son) => liste.map(([baslik, metin, gorsel], n) => ({ gorsel, baslik, metin, ...(n === liste.length - 1 && son ? { eylem: son } : {}) }));
  const kup = SEKER_KUP(), gunluk = besin('seker', 8 * 2 * SAYAC.sekerKupG, 'k'), yarim = Math.round(gunluk / 2), ayKg = Math.round(((yarim * 30) / b.kgEnerji) * 10) / 10;
  return {
    tarti: adimlar([['Uyan, tuvalet, tartı', 'Sabah kalkınca önce tuvalete git, sonra tartıl.', C.sabahSirasi(2)], ['Hep aynı kıyafet', 'Kahvaltıdan önce, her sabah aynı kıyafetle tartıl.', C.kiyafetAc()],
      ['Halı tartıyı şaşırtır', 'Tartıyı düz ve sert zemine koy, yerini değiştirme.', C.zeminKarsilastir()], ['Sayıyı yaz, üzülme', 'Düne göre artması normal; Kiloa tek sayıya değil trende bakar.', C.tartiGiris(b.sonTarti?.kg ?? null, b.sonTarti?.fark ?? null)]], E.tarti()),
    yaz: adimlar([['Üç öğün, üç satır', 'Kahvaltı, öğle ve akşamı en az birer kalemle yaz.', C.ogunListesi(b.ogunDolu)], ['Tabak bitti, telefon elinde', 'Yemekten hemen sonra yaz; akşama kalırsa unutulur.', C.tabakTelefon()],
      ['Birebir bulamazsan en yakını seç', 'Yaklaşık doğru, hiç yazmamaktan iyidir.', C.aramaKutusu('ev köftesi', ['Izgara köfte', 'Sulu köfte', 'Tavuk köfte'], 0)]], E.yemek()),
    tamam: adimlar([['Öğünler ekranına git', 'İlk kartta “Günü tamamla” düğmesi seni bekliyor.', C.telefonEkran('ogunler')], ['Bir dokunuşla günü kapat', '“Bugünü eksiksiz yazdım” demenin yolu bu.', C.dugmeMock('Günü tamamla')],
      b.kayit ? ['Özetin buradan çıkar', 'Haftanın özeti ve doktor raporu tamamlanmış günlerden hesaplanır.', C.gunNoktalari(b.tamam28)]
        : ['Dolu kareler harcamanı bulur', 'Gerçek harcaman yalnızca tamamlanmış günlerden hesaplanır.', C.gunNoktalari(b.tamam28)]], { ad: 'Öğünlere git', calistir: () => { location.hash = '#/ogunler'; } }),
    hedef: adimlar([b.kayit ? ['Halka bugün yediğin', `Harcaman ≈${sayi(b.tdee)} kcal. Bu dönemde kilo vermeye yönelik hedef yok.`, C.halka(b.hedef ? Math.min(1, b.yenen / b.hedef) : 0, 'v', `${sayi(b.yenen)} kcal`, 'yedin')]
      : b.ogrenme
      ? ['Halka bugün yediğin', `1. hafta: sadece yaz. 2. haftadan hedefin ≈${sayi(b.hedef)} kcal.`, C.halka(b.hedef ? Math.min(1, b.yenen / b.hedef) : 0, 'v', `${sayi(b.yenen)} kcal`, 'yedin')]
      : ['Halka senin cüzdanın', `Bugünkü bütçen ${sayi(b.hedefBugun)} kcal; yedikçe halka dolar.`, C.halka(b.hedefBugun ? (b.hedefBugun - b.kalanK) / b.hedefBugun : 0, 'v', `${sayi(b.kalanK)} kcal`, 'kaldı')],
      b.ogrenme || b.kayit ? ['Akşamı da yaz', 'Akşam yemeğini de yazınca gün tam olur.', C.ogunListesi(b.ogunDolu, { vurgu: 'aksam' })] : ['Akşama pay bırak', 'Akşam yemeğini cebinde kalana göre seç.', C.kalanCubuk(b.yenen, b.hedefBugun)],
      ['Günü kapat, gerisi kendiliğinden', '“Günü tamamla” deyince görev kendi kendine işaretlenir.', b.kayit ? C.tamamlandi() : C.gorevSatiri('Kalori bütçesi')]], E.yemek()),
    protein: adimlar([['Her öğünde bir avuç içi', 'Yumurta, tavuk, balık, köfte, süzme yoğurt, lor ya da baklagil.', C.el('avuc-ici')],
      ['Hangisinde ne kadar var?', `100 g tavuk ~${PROTEIN().tavuk} g, 1 kase süzme yoğurt ~${PROTEIN().suzme} g, bir yumurta ~${PROTEIN().yumurta} g.`, C.proteinUclu([['100 g tavuk', PROTEIN().tavuk], ['1 yumurta', PROTEIN().yumurta], ['1 kase süzme', PROTEIN().suzme]])],
      [`Hedefin: ${sayi(b.protein)} g`, `Tam tutturman gerekmez: %80’i, yani ${sayi(Math.round(b.protein * 0.8))} g yeter.`, C.proteinMezura(b.bugunP, b.protein, { yuzde80: true, sahne: 'izgara' })]], E.yemek('Protein ekle')),
    su: adimlar([['İki saatte bir bardak', 'Öğünlerde bir bardak, aralarda iki saatte bir bardak. Gün kendiliğinden dolar.', C.suGunu(b.su)], ['Şişe gözünün önünde dursun', 'Görünürde duran su daha çok içilir.', C.sise()],
      ['Hepsini akşama bırakma', `Gün içine yay: hedefin ${sayi(b.su)} ml.`, C.bardak(b.suBugun, b.su)]]),
    olcu: adimlar([['Mezura yoksa ip de olur', 'İpi ya da şarj kablosunu dola, sonra metreyle oku.', C.mezura('mezura, ip ya da kablo')],
      ['Aynayı yardımcın yap', 'Aç karnına, aynada mezuranın düz durduğunu gör.', C.resim(yakin(b.cins, 'bel', 'dogru'), 'Bel ölçümü')],
      ['Dört durak: boyun, bel, karın, kalça', 'Her bölgenin kartı nereden ölçeceğini resimle gösterir.', C.resim(yakin(b.cins, 'kalca', 'dogru'), 'Kalça ölçümü')]], E.vucut('Ölçü günü')),
    ozet: adimlar([['Haftan tek bakışta', 'Kaç gün yazdığın, bir satırda önünde.', C.haftaSimge(['i', 'i', 'i', '', 'i', 'i', 'v'], 'kalemIc', '', { sahne: 'grafik-defter' })], ['İki soru: ne kadar, ne yöne?', 'Ortalama kaç kalori yedin ve kilon hangi yöne gidiyor.', C.ozetIkili()],
      ['Gelecek haftaya tek hedef', 'Beş şeyi birden değil, yalnızca birini değiştir.', C.hedefTahta()]]),
    antrenman: adimlar([['Evin spor salonun', 'Sandalye, duvar, basamak. Su şişeli bir çanta da ağırlık olur.', C.ekipman()], ['Ekran sayar, sen yaparsın', `${b.kuvvetHareket.length} hareket; setleri ve dinlenmeyi ekran yönetir.`, C.kronometre(20, `${b.kuvvetHareket.length} hareket`)],
      ['Zor geldiyse kolayı var', 'Her hareketin daha kolay bir hâli var; ağrı varsa ona geç.', C.hareketFotolari([[hareketYolu('duvar-sinav', 'webp'), 'kolay: duvarda'], [hareketYolu('tezgah-sinav', 'webp'), 'zor: tezgâhta']])], ['Amaç kası korumak', 'Antrenman kalori hedefini artırmaz; kilo verirken kasını yerinde tutar.', C.kas()]], E.antrenman()),
    adim: adimlar([['Telefonun zaten sayıyor', 'Akşam sağlık uygulamandaki adımı buraya yaz.', C.telefonEkran('adim', { sayi1: b.adimBugun ? sayi(b.adimBugun) : '' })], ['Bağlıysa hiç uğraşma', 'Health Connect bağlıysa saatinin ya da telefonunun adımı kendiliğinden gelir.', C.saatTelefon(b.adimBugun ? sayi(b.adimBugun) : '—')],
      ['Yağmur varsa koridor var', 'Koridorda tempolu yürü, yerinde yürü, merdiven in-çık.', C.hareketFotolari([[hareketYolu('basamak', 'webp'), 'in, çık']])]], E.adim()),
    yuruyus: adimlar([['Konuş ama şarkı söyleme', 'Konuşabiliyor ama şarkı söyleyemiyorsan tempo tam yerinde.', C.konusma('Konuşurum,|şarkı zor!', { sahne: 'yuruyus', agiz: [176, 104] })], ['Üçe böl, yine sayılır', 'Bir seferde yarım saat yoksa üç kez 10 dakika yürü.', C.parcaliSure(3, 10)],
      ['Yaz, kalorisini gör', 'Hareket ekle’den yaz; Kiloa kaç kalori yaktığını hesaplar.', C.hareketEkle(30, yuruyus30(b))]], E.hareket()),
    gizli: adimlar([['Salatanın yağını yaz', `Salata hafiftir, üstündeki kaşık değil: ~${YAG_KASIK()} kcal.`, C.kasik(`~${YAG_KASIK()} kcal`)], ['Bardakta eriyen kalori', `Bir küp şeker ~${kup} kcal; çay sayacına işaretle.`, C.cay(2, `${2 * kup} kcal`, '2 küp şeker')],
      ['Dilimler sessizce toplanır', `Bir dilim ekmek ~${EKMEK()} kcal. Pişirme yağı ev yemeklerine zaten dahil.`, C.ekmek(2, `${2 * EKMEK()} kcal, 2 dilim`)]], E.yemek()),
    sivi: adimlar([['Bugün bunlar masada yok', 'Kola, meyve suyu ve şekerli çaya bir gün ara.', C.icecekSec([['Kola', `${KOLA()} kcal`], ['Meyve suyu', `${besin('meyve-suyu', 200, 'k')} kcal`], ['Şekerli çay', `${besin('cay-sekerli', 100, 'k')} kcal`]], { cizik: true })],
      ['Bardağın boş kalmasın', 'Su, soda, ayran, sade çay ya da kahve; zero içecek de olur.', C.icecekSec([['Su', ''], ['Soda', ''], ['Ayran', ''], ['Kahve', '']], { sahne: 'icecek-yerine' })], ['Gün sonunda kendisi işaretlenir', '“Günü tamamla” deyince kayıtlarına bakılır.', C.gorevSatiri('Şekerli içecek yok')]]),
    cayseker: adimlar([['Bir bardak, bir işaret', 'Bugün ekranındaki çay sayacına her bardağı ve şekerini işaretle.', C.cay(2)],
      ['İki küpten bire', 'Ortalamanın yarısını hedefle. Geçmiş yoksa iki bardağa en fazla bir küp.', C.cay(1)], [`Yarım şeker, ayda ~${ondalik(ayKg)} kg`, `8 çay × 2 şeker ≈ ${sayi(Math.round(gunluk / 10) * 10)} kcal; yarıya indirmek ayda ~${ondalik(ayKg)} kg yağ eder.`, C.denklem([`−${sayi(yarim)} kcal`, 'her gün'], '×', ['30 gün', 'bir ay'], [`≈${ondalik(ayKg)} kg`, 'yağ'], { renk: 'i', sahne: 'seker-yigin' })]]),
    ekmek: adimlar([['Sayıyı baştan söyle', 'Kaç dilim yiyeceğine öğünden önce karar ver.', C.ekmek(2, '2 dilim')], ['Sepeti masadan kaldır', 'Dilimlerini tabağına al; sepet göz önündeyken el gider.', C.ekmekSepeti(3, 3 * EKMEK())],
      ['Aynı dilim, daha çok lif', 'Tam buğday ya da çavdar daha uzun tok tutar.', C.porsiyonlar([{ ad: 'tam buğday', deger: `${besin('tam-bugday-ekmek', 100, 'l')} g lif` }, { ad: 'beyaz ekmek', deger: `${besin('beyaz-ekmek', 100, 'l')} g lif` }], { renk: 'i', sahne: 'ekmek-iki', noktalar: ['tam', 'beyaz'] })]]),
    plan: adimlar([['Akşamı öğlen seç', 'Öğünler ekranında “Kalan kalori için öneriler”e bak.', C.telefonEkran('oneri', { satirlar: [['Çorba', `${besin('mercimek-corbasi', por('mercimek-corbasi'), 'k')}`], ['Köfte', `${besin('izgara-kofte', por('izgara-kofte', 1), 'k')}`], ['Brokoli', `${besin('brokoli', por('brokoli'), 'k')}`]] })], ['Aç karnına karar verme', 'Seçim önceden yapılmışsa dolabın önünde pazarlık hiç başlamaz.', C.planZaman()]], E.yemek('Önerilere bak')),
    kural: adimlar([['Tek kural, senin kuralın', 'Örnek: “Akşam 21’den sonra yemem.”', C.saat('21:00 sonrası yok')], ['Panoya asacak kadar kısa olsun', '“Kola yerine soda”, “Ekmek en çok 2 dilim”, “Önce salata”.', C.notlar(['Kola yerine|soda', 'Ekmek en|çok 2 dilim', 'Önce|salata'])],
      ['Kendi diktiğin daha iyi tutar', 'Kendi koyduğun kural, dışarıdan gelene göre daha kolay sürer.', C.surdurme()]]),
    checkup: adimlar([['Aile hekiminden dört tahlil', 'Açlık şekeri, HbA1c, kolesterol ve ALT iste.', C.tahlilKagidi([['Açlık şekeri', null], ['HbA1c', null], ['Kolesterol', null], ['ALT', null]])], ['Başlangıç fotoğrafın bu', 'Sonuçları Ölçüm > Sağlık > Kan tahlili’ne gir.', C.telefonEkran('form')],
      ['Üç ay sonra yeniden', 'Kilo verdikçe değerlerin nasıl düzeldiğini rakamla görürsün.', C.aylarSeridi([[0, 'şimdi'], [3, '3. ay']], { sahne: 'takvim' })]]),
    hazirlik: adimlar([['Pazar günü kavanozları doldur', 'Haşlanmış baklagil buzdolabında 4–5 gün dayanır.', C.kavanozlar()], ['Üç kap, beş akşam', 'Tavuğu marine et, 6–8 yumurta haşla, sebzeleri yıkayıp doğra.', C.hazirlikKaplari()],
      ['Hafta içi akşam 15 dakika', 'Yemek hızla hazır olur, dışarıdan söyleme isteği azalır.', C.kronometre(15, 'hazırlıklı akşam')]], E.menu()),
  };
}

// ---------- Sağlık "Nasıl ölçülür?" (Y-06, Y-08; 1.15.0): alt sayfaların üstündeki yönerge metinleri buraya taşındı
// Ölçüm sıklığı ölçülü dil (K3): son ölçüm 140/90 ve üstündeyse "yeter" denmez, doktorun önerdiği sıklık
export const tansiyonSikligi = (s = store.get()) => {
  const sn = (saglikVeri(s).tansiyon || []).at(-1);
  return sn && tansiyonSinif(sn.buyuk, sn.kucuk).seviye >= 3 ? 'Yüksek çıktıysa doktorunun önerdiği sıklıkta ölç.' : 'Haftada bir ölçmen yeter.';
};
const SAGLIK_NASIL_AD = { nabiz: 'Nabız nasıl ölçülür', tansiyon: 'Tansiyon nasıl ölçülür', uyku: 'Uyku nasıl yazılır', tahlil: 'Tahlil nasıl yaptırılır', form: 'Form testi nasıl yapılır' };
function saglikNasil(b) {
  const adimlar = (liste) => liste.map(([baslik, metin, gorsel, kucuk]) => ({ gorsel, baslik, metin, ...(kucuk ? { kucuk } : {}) }));
  const nasil = (id) => FORM.find((f) => f.id === id).nasil;
  const ts = b.tansiyonSon, u = b.uykular.at(-1);
  const tahlil = b.tahlilSon || {};
  const td = (v) => (v != null && v !== '' ? ondalik(+v) : null);
  return {
    nabiz: adimlar([['Sabah, yataktan kalkmadan', 'Gözünü açar açmaz, daha doğrulmadan ölç.', C.yatakUyanis()],
      ['30 saniye say, 2 ile çarp', 'Bileğinden ya da boynundan, iki parmağınla hisset. Atışları 30 saniye say, 2 ile çarp.', C.bilekNabiz()],
      ['Düşen nabız iyi haber', 'Kilo verdikçe ve yürüdükçe genelde düşer; kondisyonunun iyileştiğini gösterir.', C.degerCizgisi(b.nabizlar, { birim: 'atım', alt: 'son ölçümlerin' })]]),
    tansiyon: adimlar([['Sabah, kahvaltıdan önce', 'Otur, sırtını yasla, 5 dakika dinlen; sonra ölç.', C.oturDinlen(5), tansiyonSikligi()],
      ['Kol kalp hizasında', 'Ayakların yerde olsun; ölçerken konuşma.', C.kolBandi(ts?.buyuk ?? null, ts?.kucuk ?? null)],
      ['İki ölçüm, tek ortalama', '1 dakika arayla iki kez ölç, ortalamasını yaz.', C.ikiOlcum()]]),
    uyku: adimlar([['Yatış ve kalkış saatini yaz', 'Dün gece kaçta yattın, bu sabah kaçta kalktın? Süreyi Kiloa hesaplar.', u ? C.geceYayi(u.yatis, u.kalkis) : C.geceYayi('23:30', '07:00', { ornek: true })],
      ['Saatin varsa gece o çalışır', 'Saat yatışı yanlış algıladıysa düzeltip kaydet; senin girdiğin geçerli olur.', C.akilliSaat(u ? `${ondalik(u.saat)} sa` : '7 sa', u ? 'son gece' : 'örnek'), 'Örneğin kanepede uyuklamayı uyku sanabilir.'],
      ['Kısa uyku iştahı artırabilir', '6 saatin altındaki uyku ertesi gün iştahını artırabilir.', C.uykuCubuklari(b.uykular, { bant: [7, 9] })]]),
    tahlil: adimlar([['Aile hekiminden iste', 'Açlık şekeri, HbA1c, kolesterol, trigliserit ve ALT.', C.tahlilKagidi([['Açlık şekeri', td(tahlil.aclikSeker)], ['HbA1c', td(tahlil.hba1c)], ['LDL', td(tahlil.ldl)], ['ALT', td(tahlil.alt)]])],
      ['Başlangıçta ve 3 ayda bir', 'Kilo verdikçe değerlerin nasıl düzeldiğini rakamla görürsün.', C.aylarSeridi([[0, 'ilk'], [3, '3. ay'], [6, '6. ay']], { sahne: 'takvim' })],
      ['Kâğıttakini buraya taşı', 'Kâğıttaki değerleri gir. Boş bıraktıkların kaydedilmez.', C.telefonEkran('form')]]),
    form: adimlar([['Ayda bir, 5 dakika', 'Tartı yavaşladığında seni bu rakamlar tutar. Yapamadıklarını boş bırak.', C.kronometre(5, 'ayda bir'), 'Daha çok kalkıyor, daha hızlı yürüyor, daha rahat merdiven çıkıyorsun.'],
      ['Sandalye ve merdiven testi', nasil('oturKalk'), C.hareketFotolari([[hareketYolu('otur-kalk', 'webp'), '30 sn otur, kalk'], [hareketYolu('basamak', 'webp'), 'merdiven']]), `Kat: ${nasil('kat').toLocaleLowerCase('tr')}`],
      ['Yol, pantolon, kemer deliği', nasil('yuruyusDk'), C.kemer(), 'Rahat giydiğin pantolon bedenini ve kemeri kaçıncı delikten taktığını yaz; delik içe doğru arttıkça incelirsin.']]),
  };
}

// ---------- Vücut: genel ölçü kuralları ve bölge bölge (3B mankenin yakın çekimleriyle)
function olcumGenel(b) {
  const g = OLCUM_GENEL;
  return [
    { gorsel: C.resim(yakin(b.cins, 'bel', 'dogru'), 'Bel ölçümü'), baslik: 'Mezuranın saati: kahvaltıdan önce', metin: g[0] },
    { gorsel: C.resim(yakin(b.cins, 'boyun', 'dogru'), 'Boyun ölçümü'), baslik: 'Değsin ama iz bırakmasın', metin: g[1], kucuk: g[2] },
    { gorsel: C.resim(yakin(b.cins, 'kalca', 'dogru'), 'Kalça ölçümü'), baslik: 'Şerit yere paralel aksın', metin: g[3] },
    { gorsel: C.resim(yakin(b.cins, 'karin', 'dogru'), 'Karın ölçümü'), baslik: 'Bir değil, iki ölçü', metin: g[4], kucuk: g[5], eylem: { ad: 'Ölçü gününe başla', calistir: () => import('./views/vucut.js').then((m) => m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER })) } },
  ];
}
// Z6-F2 pilot: pantolon beli (docs/PLAN_BEDEN2.md §5, koordinatör storyboard'u). Görseller gerçek render:
// 1 bütün beden önden, 2 klip, 3 0 ucunun yakın çekimi (98 çizgisinin üstünde), 4 doğal belde mezura (bel klibinin
// posteri), 5 klibin 2,95 sn karesi + W çipi. Render kartları yuvarlak köşeli kutuda kırpılır (KARARLAR 4, F2 d).
// W numarası motordan (bedenEkran jeanWOzeti: bedenOner + standart jean tablosu); ölçü yoksa çip yok.
const medya = (src, alt, ek = '') => `<figure class="hk-medya"><img src="${src}" alt="${alt}" decoding="async">${ek}</figure>`;
function pantolonBeliKartlari(r, b, { eylem = true } = {}) {
  const tema = typeof document !== 'undefined' && document.documentElement?.dataset?.tema === 'acik' ? 'gun' : 'gece';
  const w = jeanWOzeti();
  const cip = w ? `<figcaption class="hk-w-cip${w.cip.length > 5 ? ' uzun' : ''}" data-w-cip><small>Senin W'n</small><b>${esc(w.cip)}</b></figcaption>` : '';
  const neden = "Jean'de W numaranı, pantolonda bedenini belirler.";
  // W yalnız çipte (motorun söylediği: tek beden, "W36 ile W38 arası" ya da tabloda yok); metin tekrar etmez (koordinatör kararları 8)
  const sonuc = w ? neden : `${neden} Ölçünce W numaran burada görünür.`;
  return [
    { gorsel: medya(bedenMedya('pantolonBel', tema, '-durus.jpg'), 'Önden ayakta duruş'), baslik: 'Aynanın karşısında rahat dur', metin: 'Ayakta, ayaklar kalça genişliğinde, karın serbest. Aynanın karşısında dur.' },
    { gorsel: bedenKlipHtml('pantolonBel', { etiket: 'Pantolon beli nasıl ölçülür', sinif: 'hk-klip', tema }), baslik: 'Kemerinin oturduğu yerden geç', metin: 'Pantolonunun, kemerinin oturduğu yerden ölç. Önde hafif aşağı iner.' },
    { gorsel: medya(bedenMedya('pantolonBel', tema, '-oku.jpg'), 'Mezuranın 0 ucu 98 çizgisinin üstünde'), baslik: 'Bir parmak sığsın, ikisi sığmasın', metin: 'Mezura tene değsin; altına bir parmak sığsın, iki parmak sığmasın.', kucuk: 'İki kez ölç, ortalamayı alırız.' },
    { gorsel: medya(klipYolu(b.cins, 'bel', tema, 'webp'), 'Doğal bel, başka bir ölçü'), seviye: 'dikkat', ust: 'Sık hata', baslik: 'Doğal belinle karıştırma', metin: 'Doğal bel (en ince yer) başka bir ölçü. Karnını içeri çekme.' },
    { gorsel: medya(bedenMedya('pantolonBel', tema, '-sonuc.jpg'), 'Pantolon belinde mezura', cip), baslik: 'Kot numaran buradan çıkar', metin: sonuc,
      ...(eylem ? { eylem: E.olcu(`${r.ad} ölç`, r.id) } : {}) },
  ];
}
// "Neden önemli?" sahnesi bölgenin gerekçesini gösterir: yağ formülündeki yeri, bel/boy riski ya da kişinin o bölgedeki
// ölçü değişimi (kayıt yoksa örnek)
function bolgeNedenCizim(r, b) {
  const navyE = ['boyun', 'karın', 'boy'], navyK = ['boyun', 'bel', 'kalça', 'boy'];
  // Sıra 0b H2/H4: kayıt modunda (hamilelik / emzirme) yağ oranı formülü ve bel / boy göstergesi çizilmez; yalnız ölçü seyri
  if (!b.kayit) {
    if (r.id === 'boyun') return C.formulParca(b.cins === 'k' ? navyK : navyE, 'boyun', { ust0: `${b.cins === 'k' ? 'kadında' : 'erkekte'} Navy formülü` });
    if (r.id === 'karin') return C.formulParca(navyE, 'karın', { ust0: 'erkekte Navy formülü' });
    if (r.id === 'kalca') return C.formulParca(navyK, 'kalça', { ust0: 'kadında Navy formülü' });
    if (r.id === 'bel') return C.oranGosterge(b.belBoy);
  }
  const l = b.olcumler.map((o) => o[r.id]).filter((v) => v > 0);
  return C.olcuDegisim(l, { duz: r.id === 'bilek' });
}
// Kart başlıkları bölgenin kendi püf noktasını söyler: [yer, duruş, hata, neden]; anlatım metni content.js'teki ölçüm tarifi
const OLCU_BASLIK = {
  boyun: ['Boynun en ince yeri', 'Baş dik, gözler karşıda', 'Boğma, yukarı kaçırma', 'Küçük ölçü, büyük ipucu'],
  omuz: ['Omuzun en geniş yeri', 'Omuzlarını düşür, gevşe', 'Omuz silkme, şerit kayar', 'Kasın yerinde mi, omuz söyler'],
  gogus: ['Önde meme ucu, arkada kürek altı', 'Nefesin doğal aksın', 'Göğsünü şişirme', 'Sırtın da inceliyor mu?'],
  kol: ['Omuzla dirseğin tam ortası', 'Kolun sarkık, kasın gevşek', 'Pazu gösterisi yok', 'Antrenmanın izi burada'],
  onkol: ['Ön kolun en kalın yeri', 'Avuç içi öne baksın', 'Dirseğe de bileğe de kaçma', 'Yavaş değişir, kası anlatır'],
  bilek: ['Kemik çıkıntısının hemen önü', 'Elin gevşek, bileğin düz', 'Kola doğru kayma', 'Bir kez ölç, yeter'],
  bel: ['Kaburgayla kalçanın tam ortası', 'Karnını olduğu gibi bırak', 'Göbeğin altına inme', 'Tek ölçü seçeceksen bu'],
  karin: ['Tam göbek deliğinin üstü', 'Karnın rahat, kasın gevşek', 'Arkaya da bak, eğilmesin', 'Göbek hizası ne anlatır?'],
  kalca: ['Kalçanın en çıkıntılı yeri', 'Ayakların bitişik olsun', 'Kemik hizası fazla yukarıda', 'Belinin ölçü arkadaşı'],
  uyluk: ['Kasığın 2–3 cm altı', 'Yükü iki bacağına paylaştır', 'Dizine doğru inme', 'Alt bedenin aynası'],
  baldir: ['Baldırın en dolgun yeri', 'İki ayağına eşit bas', 'Diz altı erken durak', 'En sabırlı bölge'],
  icBacak: ['Kitaptan yere dümdüz', 'Çıplak ayak, sırt duvarda', 'Ayakkabı ölçüyü şaşırtır', 'Paçan yere sürtmesin'],
};
function bolgeHikayesi(r, b, { eylem = true } = {}) {
  if (r.id === 'pantolonBel') return pantolonBeliKartlari(r, b, { eylem });
  const res = (hal, alt) => (r.giyim ? C.mezura(r.ad.toLocaleLowerCase('tr')) : C.resim(yakin(b.cins, r.id, hal), alt));
  // Sıra 17: gövde klibi (erkek manken; yüklenemezse yakın çekim yerine geçer), yoksa eski temel klip ya da yakın çekim
  const ilk = !r.giyim && bedenKlipVar(r.id, b.cins)
    ? bedenKlipHtml(r.id, { etiket: `${r.ad} nasıl ölçülür`, sinif: 'hk-klip', yedek: yakin(b.cins, r.id, 'dogru') })
    : !r.giyim && KLIPLI.includes(r.id) ? klipHtml(b.cins, r.id, { etiket: `${r.ad} nasıl ölçülür`, sinif: 'hk-klip' }) : res('dogru', `${r.ad} doğru ölçüm`);
  const bas = OLCU_BASLIK[r.id];
  const k = [{ gorsel: ilk, baslik: bas[0], metin: r.adimlar[1] || r.adimlar[0] }];
  k.push({ gorsel: res('dogru', `${r.ad} duruş`), baslik: bas[1], metin: r.adimlar[0], ...(r.adimlar[2] ? { kucuk: r.adimlar[2] } : {}) });
  if (r.adimlar[3]) k.push({ gorsel: res('dogru', `${r.ad} ölçüm`), baslik: 'Nefesini ver, sonra oku', metin: r.adimlar[3] });
  k.push({ gorsel: res('yanlis', `${r.ad} yanlış ölçüm`), seviye: 'dikkat', ust: 'Sık hata', baslik: bas[2], metin: r.hata });
  if (r.id === 'bel' && !r.giyim) k.push({ gorsel: res('yanlis2', 'Karın içe çekilmiş'), baslik: 'Göbeğini saklama, nefes ver', metin: 'Karnı içe çekmek ölçüyü olduğundan küçük gösterir. Normal nefes ver, sonra ölç.' });
  k.push({ gorsel: bolgeNedenCizim(r, b), baslik: bas[3], metin: r.neden || r.onem, ...(eylem ? { eylem: E.olcu(`${r.ad} ölç`, r.id) } : {}) });
  // İç bacak (giyim ölçüsü, manken yok): her kartın kendi çizimi (doğru yer, duruş, hata, neden)
  if (r.id === 'icBacak') k.forEach((c, i) => { c.gorsel = C.icBacakCizim(i); });
  return k.slice(0, 5);
}

// ---------- Kurulum: "Nasıl hesapladık?" (kullanıcının kendi sayıları)
function kurulumHesap(b) {
  // Sıra 0: kayıt modunda (hamilelik / emzirme) hedef, açık ve kayıp yok; harcama formülden, protein kilodan
  if (b.kayit) return [
    { gorsel: C.enerjiYigini(b.bmr, b.tdee, { vurgu: 'dinlenme' }), baslik: `Kıpırdamadan yaktığın: ${sayi(b.bmr)} kcal`, metin: 'Bütün gün uzansan da vücudun bu kadar harcar. Yaşın, boyun, kilon ve cinsiyetinden hesaplanır.' },
    { gorsel: C.enerjiYigini(b.bmr, b.tdee), baslik: `Günlük harcaman: ${sayi(b.tdee)} kcal`, metin: 'Üstüne hareketini ekledik. Bu dönemde ihtiyacın değişir; doktorunla konuş.' },
    { gorsel: C.sahne('filizler'), baslik: 'Kilo verme hedefi yok', metin: `${KAYIT.cumle} Kiloa yalnızca kayıt tutar.`, kucuk: `Protein ${sayi(b.protein)} g: kilona göre kg başına 1,6 g, en çok BKİ 27 kilosuna göre.` },
  ];
  return [
    { gorsel: C.enerjiYigini(b.bmr, b.tdee, { vurgu: 'dinlenme' }), baslik: `Kıpırdamadan yaktığın: ${sayi(b.bmr)} kcal`, metin: 'Bütün gün uzansan da vücudun bu kadar harcar. Yaşın, boyun, kilon ve cinsiyetinden hesaplanır.' },
    { gorsel: C.enerjiYigini(b.bmr, b.tdee), baslik: `Günlük harcaman: ${sayi(b.tdee)} kcal`, metin: 'Üstüne hareketini ekledik. Birkaç hafta sonra gerçek değeri tartından ölçeriz.' },
    { gorsel: C.denklem([`${sayi(b.tdee)} kcal`, 'harcaman'], '−', [`${sayi(b.acik)} kcal`, 'açık'], [`${b.p.deneyim === 'var' ? '' : '≈'}${sayi(b.hedef)} kcal`, b.p.deneyim === 'var' ? 'günlük hedefin' : '2. haftadan'], { sahne: 'butce-tabak' }), baslik: b.p.deneyim === 'var' ? `Hedefin: ${sayi(b.hedef)} kcal` : `2. haftadan hedefin: ≈${sayi(b.hedef)} kcal`, metin: `Günde ~${sayi(b.acik)} kcal açık, haftada ~${kg(b.haftalikKg)} kg eder. Güvenlik sınırları hep korunur.`,
      kucuk: b.p.saglik?.bobrek ? `Protein hedefin ${sayi(b.protein)} g: böbrek için hedef kilona göre kg başına 0,8 g.` : `Protein hedefin ${sayi(b.protein)} g: hedef kilona göre kg başına ${String(b.pl.proteinGKg ?? 1.6).replace('.', ',')} g${b.pl.proteinArtacak ? `, ${b.pl.proteinArtacak}. haftadan sonra artar` : ''}.` },
    // Y2: insülin / şeker düşürücü ilaç kullananda kalıcı uyarı kartı (açık ≤ %20 ve ≤ 500 kcal)
    ...(b.p.saglik?.insulin ? [{ gorsel: C.kalkan('arti', 'önce doktorunla konuş'), baslik: 'Şeker ilacı kullanıyorsan', metin: INSULIN_NOTU }] : []),
    { gorsel: C.ikiAsama(['formülle', `${sayi(b.tdee)} kcal`], ['tartınla', '?']), baslik: 'Tahmin filizdir, gerçeğe büyür', metin: 'Tartın ve kayıtların hesabı her gün düzeltir; eksik yazdığın kalemleri de kendiliğinden telafi eder.', kucuk: 'İlk 2 haftanın düşüşü çoğunlukla su; o tartılar az ağırlık taşır.' },
  ];
}

// ---------- İlerleme "Gerçek harcaman › Nasıl?" (K8: ekrandaki paragraf buraya taşındı; kişisel sayılar)
function harcamaNasil(b) {
  if (b.kayit) return [{ gorsel: C.enerjiYigini(b.bmr, b.tdee), baslik: `Formülle: ${sayi(b.tdee)} kcal`, metin: 'Bu dönemde tartı değişimi harcamayı göstermez; harcaman tartıdan öğrenilmez. İhtiyacını doktorunla belirle.' }];
  const u = uyarlanabilirTdee();
  const formul = Math.round(tdeeFormul(b.p));
  const isr = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${kg(Math.abs(x))}`;
  const k = [];
  if (u && u.tdee != null && !u.bekci && u.guven !== 'dusuk') {
    const fark = Math.round(u.tdee - formul);
    k.push({ gorsel: C.gunNoktalari(b.tamam28), baslik: 'Dolu kareler senin kanıtın',
      metin: `${u.tamamGun} tamamlanmış günde ortalama ${u.ortalama != null ? sayi(u.ortalama) : '—'} kcal yazdın${u.degisim != null ? `; su ayıklanmış kilon ${isr(u.degisim)} kg değişti` : ''}.` });
    k.push({ gorsel: C.cubuklar([['Formül', formul, 'u'], ['Ölçülen', Math.round(u.tdee), 'v']], ' kcal'), baslik: `Formülden ${sayi(Math.abs(fark))} kcal ${fark >= 0 ? 'yüksek' : 'düşük'}`,
      metin: 'Yazdığın kaloriye denk gelen harcaman bu. Unuttuğun kalemler varsa Kiloa bunu kendiliğinden telafi eder.' });
  } else {
    k.push({ gorsel: C.ikiAsama(['formülle', `${sayi(formul)} kcal`], ['tartınla', '?']), baslik: 'Harcamanı tartından öğreniyoruz', metin: `Şimdilik formül konuşuyor: ${sayi(formul)} kcal. İlk 2 haftanın tartıları su yüzünden az ağırlık taşır.` });
  }
  k.push({ gorsel: C.guvenOlcegi(u?.guven ?? null), baslik: 'Her tartı bir damla su', metin: 'Her gün tartıl, günü tamamla. Güven orta olunca hedefin bu harcamaya göre ayarlanır.',
    eylem: { ad: 'Formül nasıl?', calistir: () => import('./hikaye.js').then((m) => m.hikayeAcId('kurulum-hesap')) } });
  return k;
}

// ---------- Hoş geldin (ilk açılış): ne (koç) → senin sayın → nasıl (yaz, tartıl) → güven
function hosgeldin(b) {
  return [
    { gorsel: C.kocGorev('Yediğini yaz'), baslik: 'Kiloa’ya hoş geldin', metin: 'Sevdiğin yemekler sofrada kalır. Her gün küçük bir görev ve yanında bir koç var.' },
    b.kayit ? { gorsel: C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama), baslik: 'Burada sadece kayıt', metin: 'Bugün ekranı ne kadar yediğini gösterir. Bu dönemde kilo vermeye yönelik hedef yok.' }
    : b.ogrenme
      ? { gorsel: C.sayiKart(`≈${sayi(b.hedef)} kcal`, '2. haftadan günlük hedefin'), baslik: 'İlk hafta sadece yaz', metin: 'Bugün ekranı ne kadar yediğini gösterir. Günlük hedefin 2. haftada başlar.' }
      : { gorsel: C.sayiKart(`${sayi(b.hedefBugun)} kcal`, 'günlük bütçen'), baslik: 'Her sabah yeni bir bütçe', metin: 'Bugün ekranı ne kadar yediğini ve bütçenden ne kadar kaldığını gösterir.' },
    { gorsel: C.telefonEkran('liste', { satirlar: [['Yumurta', `${besin('haslanmis-yumurta', 50, 'k')}`], ['Peynir', `${besin('beyaz-peynir', 30, 'k')}`], ['Simit', `${besin('simit', por('simit'), 'k')}`]] }), baslik: 'Sen yaz, Kiloa toplasın', metin: b.ogrenme || b.kayit ? 'Yediğini seçmen yeter. Kalori ve protein kendiliğinden çıkar.' : 'Yediğini seçmen yeter. Kalori, protein ve kalan bütçe kendiliğinden çıkar.' },
    { gorsel: C.tartiMezura(), baslik: 'İki şahit: tartı ve mezura', metin: 'Haftada birkaç kez tartıl, iki haftada bir ölç. Kararı trend çizgisi verir.' },
    { gorsel: C.kalkan('kilit', 'yalnız bu telefonda'), baslik: 'Anahtarı yalnız sende', metin: 'Hesap yok, bulut yok; verilerin yalnızca telefonunda. Yedeği istediğin zaman kendin alırsın.', eylem: { ad: 'Başlayalım', calistir: () => {} } },
  ];
}

// ---------- Koç uyarıları: "Neden?"
function neden(b) {
  const s = store.get();
  // Plato: aynı beden ayarlarıyla başlangıç kilosunda ve bugün harcama (formül); fark küçükse bugün ve hedef kilo
  const harcamaKg = (x) => Math.round(tdeeFormul({ ...b.p, kilo: x }));
  const platoKarsi = b.basKilo && b.basKilo - b.kilo >= 1 ? [[b.basKilo, harcamaKg(b.basKilo), 'başta'], [b.kilo, harcamaKg(b.kilo), 'şimdi']]
    : [[b.kilo, harcamaKg(b.kilo), 'şimdi'], [b.p.hedefKilo || b.kilo, harcamaKg(b.p.hedefKilo || b.kilo), 'hedefte']];
  const sonKontrol = s.kontroller?.at(-1);
  const yd = yagDurumu(b.p);
  const kalkis = b.uykular.at(-1)?.kalkis;
  const yatisOneri = kalkis ? (() => { const [h, m] = kalkis.split(':').map(Number); const d = (h * 60 + m - 450 + 1440) % 1440; return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; })() : null;
  return {
    // Koçluk kuralları (BILIM_PLANI §2.6)
    'erken-iyi': [
      { gorsel: b.tartilar ? C.tartiMini(b.tartilar, { alt: 'senin trendin' }) : C.grafik('dusus'), baslik: 'İlk ayı sağlam geçtin', metin: 'İlk 4 haftada başlangıç kilonun %2’sinden fazlasını verdin. Bu, uzun vadeli başarının en güçlü işaretlerinden biri.' },
      { gorsel: C.aliskanliklar(['tartı', 'kayıt', 'protein']), baslik: 'Kazanan takıma dokunma', metin: 'Tartı, kayıt, protein: işe yarayan üçlü bu. Değiştirmeye gerek yok.' },
    ],
    'erken-dusuk': [
      { gorsel: C.beklenenGercek(), baslik: 'İlk ay beklenenden yavaş', metin: 'Çok sık olur ve senin suçun değil. Fark çoğu zaman kayıtta saklıdır.' },
      { gorsel: C.mutfakTartisi(150), baslik: 'Bu hafta mutfakta dedektif ol', metin: 'Bir hafta porsiyonları tart, yağı kaşıkla say, içecekleri de yaz.' },
      { gorsel: C.kontrolListesi(['İçecekler yazıldı mı?', 'Yağ kaşıkla sayıldı mı?', 'Porsiyon tartıldı mı?']), baslik: 'Kayıt netleşince hesap da netleşir', metin: 'Kiloa harcamanı daha doğru ölçer ve hedefini ona göre ayarlar.' },
    ],
    'uyku-kalori': [
      { gorsel: C.uykuCubuklari(b.uykular, { esik: 6.5 }), baslik: 'Kısa gece, uzun iştah', metin: 'Son iki haftada gecede ortalama 6,5 saatten az uyudun. Kısa uyku açlık hissini artırabilir.' },
      { gorsel: C.okKaro(['+1 sa', 'uyku', 'pr'], ['−270 kcal', 'her gün', 'i']), baslik: 'Bir saat uyku, bir tabak kazanç', metin: 'Bir çalışmada uykusunu ~1 saat uzatanlar, başka bir şey değiştirmeden günde ~270 kcal daha az yedi.' },
      { gorsel: yatisOneri ? C.geceYayi(yatisOneri, kalkis, { alt: 'kalkışına göre öneri' }) : C.geceYayi('23:00', '06:30', { ornek: true }), baslik: 'Yatağa da alarm kur', metin: 'Kalkış saatinden 7,5 saat önce yatmayı dene. Yatmadan yarım saat önce ekranı bırak.' },
    ],
    'neden-mola': [
      { gorsel: C.donemSeridi([['açık', 3, 'i'], ['mola', 1.6, 'v'], ['açık', 3, 'i']]), baslik: 'Bankta oturmak da yolculuğa dahil', metin: '1–2 hafta harcaman kadar yemek kazandığını bozmaz. Bakım kalorisi kilo aldırmaz.', kucuk: 'İlk günler tartıda 0,5–1 kg su artışı normaldir.' },
      { gorsel: C.halka(1, 'i', `${sayi(b.tdee)} kcal`, 'mola hedefin'), baslik: 'Molada harcadığın kadar ye', metin: 'Hedefin bakım kalorisine çıkar. Protein ve tartı alışkanlığın aynı kalır.' },
      { gorsel: C.anahtarDugme('Mola', false, 'istersen aç, istersen kapat', { sahne: 'telefon' }), baslik: 'Düğme sende', metin: 'Bazı araştırmalarda molalar sürdürmeyi kolaylaştırdı. Zorunlu değil; ihtiyaç duyarsan kullan.' },
    ],
    'zaman-kisitli': [
      { gorsel: C.orucPenceresi(b.orucPlan), baslik: 'Saat tek başına zayıflatmaz', metin: 'Büyük bir çalışmada aynı kaloriyi yiyenlerde oruç, ek kilo kaybı sağlamadı.' },
      { gorsel: C.ayniToplam(b.hedef), baslik: 'Kaç öğün değil, toplam kaç', metin: 'Oruç öğün atlamanı kolaylaştırıyorsa kullan. Seni zorluyorsa bırakmakta sakınca yok.' },
      { gorsel: C.esitlik(['oruçlu gün', `${sayi(b.hedef)} kcal`], ['oruçsuz gün', `${sayi(b.hedef)} kcal`]), baslik: 'Saati sen seçersin', metin: 'Kiloa oruç saatini yalnızca takip eder. Hedefini ve hesabını değiştirmez.' },
    ],
    'neden-plato': [
      { gorsel: C.kiloHarcama(...platoKarsi), baslik: 'Hafifleyen beden daha az yakar', metin: 'Kilo verdikçe harcaman düşer. Aynı tabak zamanla daha az açık bırakır.' },
      { gorsel: C.kontrolListesi(['Porsiyon büyüdü mü?', 'Yağ sayıldı mı?', 'Hafta sonu yazıldı mı?']), baslik: 'Küçük kaymalar birikir', metin: 'Tabak yavaşça büyür, kaşık unutulur. Üç soruya bak, kaçağı bul.' },
      { gorsel: sonKontrol?.onceki != null ? C.hedefDegisim(sonKontrol.onceki, sonKontrol.hedef) : C.guvenOlcegi(b.uyar?.guven ?? null), baslik: 'Hedefin seninle birlikte değişir', metin: 'Kiloa son haftalarının tartı ve kayıtlarıyla harcamanı yeniden hesaplar.', kucuk: 'Kalori tabanı ve %30 açık sınırı hep korunur.' },
    ],
    'neden-yagsiz': [
      { gorsel: C.kas(), baslik: 'Hızlı giderken kas da gider', metin: 'Çok hızlı kilo verince vücut kastan da yakabilir. Bu harcamanı düşürür.' },
      { gorsel: C.haftaSimge(['', 'v', '', '', 'v', '', ''], 'dambil', 'haftada en az 2 gün', { sahne: 'ekipman' }), baslik: 'Kasın iki koruyucusu', metin: `Günde ${sayi(b.protein)} g protein ve haftada en az 2 ev antrenmanı.`, eylem: E.antrenman('Ev antrenmanı') },
      { gorsel: C.mezuraHata(), baslik: 'Suçlu mezura da olabilir', metin: 'Mezura 1 cm şaşsa hesap değişir. İki hafta sonra yeniden ölç.' },
    ],
    'neden-bekci': [
      { gorsel: C.bantDisi(b.uyar?.ham && b.uyar?.formul ? b.uyar.ham / b.uyar.formul : null), baslik: 'Sayı yeşil bandın dışına çıktı', metin: 'Tartı ve kayıtlarından çıkan harcama, formülün 0,6–1,5 katı dışında. Bu çoğu zaman kayıtla ilgili.' },
      { gorsel: C.kontrolListesi(['İçecekler yazıldı mı?', 'Yağ, ekmek yazıldı mı?', 'Hafta sonu yazıldı mı?']), baslik: 'En sık kaçan kalemler', metin: 'İçecekler, tencereye giren yağ, ekmek, atıştırmalık ve hafta sonları. Bir hafta dikkatle yaz.' },
      { gorsel: C.kalkan('tik', 'hedefin aynı'), baslik: 'Hedefin yerinde duruyor', metin: 'Emin olana kadar formülle devam ediyoruz. Kayıtlar düzelince Kiloa kendiliğinden öğrenir.' },
    ],
    'yag-orani': [
      b.cins === 'k'
        ? { gorsel: C.liste([['Navy', 'boyun + bel + kalça + boy'], ['RFM', 'boy ÷ bel']], { sahne: 'insan-olcu' }), baslik: 'Tek sayı, iki ayrı yöntem', metin: 'Navy boyun, bel, kalça ve boyu; RFM boy ve beli kullanır. İkisinin ortalamasını alıyoruz.' }
        : { gorsel: C.liste([['Navy', 'boyun + karın + boy'], ['RFM', 'boy ÷ karın']], { sahne: 'insan-olcu' }), baslik: 'Tek sayı, iki ayrı yöntem', metin: 'Navy boyun, karın ve boyu; RFM boy ve karnı kullanır. İkisinin ortalamasını alıyoruz.' },
      { gorsel: yd.navy != null && yd.rfm != null ? C.cubuklar([['Navy', Math.round(yd.navy * 10) / 10, 'k'], ['RFM', Math.round(yd.rfm * 10) / 10, 'y'], [yd.ayrisma ? 'Kullanılan' : 'Ortalama', Math.round(yd.oran * 10) / 10, 'v']], ' %', { sahne: 'tarti-mezura' }) : C.sahne('tarti-mezura'), baslik: 'Anlaşamazlarsa söz RFM’de', metin: 'İki sonuç 6 puandan fazla ayrışırsa RFM’yi kullanır, ölçünü kontrol etmeni öneririz.' },
      { gorsel: yagKutleleri(b), baslik: 'Bir kilonun değeri değişir', metin: 'Yağ kütlen, bir kilonun kaç kalori ettiğini belirler. Kilo verdikçe bu sayıyı ve hesabı güncelleriz.' },
    ],
    'neden-sicrama': [
      { gorsel: C.grafik('sicrama'), baslik: 'Bir gecede 1 kg yağ olmaz', metin: '1 kg yağ için ~7.700 kcal fazla gerekir. Bir günlük artış neredeyse hep su.' },
      { gorsel: C.suTutma(), baslik: 'Dünkü tuz, bugünkü su', metin: 'Tuzlu ya da bol hamurlu bir günden sonra tartı 1–2 kg artabilir.' },
      { gorsel: C.trend({ sahne: 'grafik-mezura' }), baslik: 'Birkaç gün bekle, çizgi döner', metin: 'Su birkaç gün içinde gider, çizgi yoluna devam eder.' },
    ],
  };
}

// ---------- Kurulum / izin rehberleri (A2): son kartta [Sonra] [Asıl eylem], asıl eylem ayara ya da uygulamaya götürür
// (js/yonlendir.js). Health Sync ücretsiz değil: deneme süresi var, sonra tek seferlik ücret.
async function simdiEsitle() {
  const [{ hcSenkron }, { bildir }] = await Promise.all([import('./saglikbag.js'), import('./ui.js')]);
  const once = store.get().hc?.sonSenk;
  await hcSenkron().catch(() => 0);
  bildir(store.get().hc?.sonSenk !== once ? 'Eşitlendi' : 'Eşitlenemedi; Health Connect izinlerine bak');
}
function rehberler() {
  const y = (ad, yonlendir) => ({ ad, yonlendir });
  return {
    // 1202/ayar (Y8a): Bugün'deki adım kutusunun "!" işareti. Kurulum değil sorun giderme: yeniden dene, köprü, pil.
    'rehber-esitleme': { ad: 'Adımlar gelmiyorsa', kartlar: [
      { gorsel: C.zincir(), baslik: 'Adımların bir gündür gelmedi', metin: 'Zincirin bir halkası uyudu: son eşitleme 24 saatten eski. Çoğu zaman bir kez yeniden denemek yeter.',
        eylem: { ad: 'Şimdi eşitle', calistir: () => simdiEsitle() } },
      { gorsel: C.telefonEkran('magaza'), baslik: 'Köprü uygulamasını aç', metin: 'Saatin Health Sync ile bağlıysa onu bir kez aç; bekleyen adımları o zaman gönderir.', eylem: y('Health Sync’i aç', 'healthSync') },
      { gorsel: C.ayarlar(['Kısıtlama yok', 'Optimize et', 'Kısıtla'], { secim: true, sahne: 'telefon-saglik' }), baslik: 'Pil kısıtlamasını kaldır', metin: 'Pil optimizasyonu listesinde Kiloa’yı ve köprü uygulamasını “Kısıtlama yok” yap.', eylem: y('Ayarları aç', 'pil') },
    ] },
    'rehber-bildirim': { ad: 'Hatırlatıcılar', kartlar: [
      { gorsel: C.telefonEkran('bildirim'), baslik: 'Günde üç küçük dokunuş', metin: 'Sabah tartı, öğün kaydı ve su için günde en fazla 3 kısa hatırlatma.' },
      { gorsel: C.ayarlar(['Bildirimler']), baslik: 'Tek anahtar yeter', metin: 'Ayarlarda Kiloa için bildirimleri aç, gerisi bizde.', eylem: y('Ayarları aç', 'bildirim') },
    ] },
    'rehber-kamera': { ad: 'Barkod okuyucu', kartlar: [
      { gorsel: C.telefonEkran('barkod'), baslik: 'Kamerayı barkoda tut', metin: 'Paketli ürünün barkodunu okutunca kalorisi kendiliğinden gelir. Bunun için kamera izni gerekir.' },
      { gorsel: C.ayarlar(['Kamera'], { sahne: 'barkod' }), baslik: 'Kamera iznini aç', metin: 'Ayarlar › İzinler › Kamera: “Uygulamayı kullanırken izin ver”.', eylem: y('Ayarları aç', 'kamera') },
    ] },
    // Z1a sesle yazma (APK): mikrofona ilk dokunuşta. Son kartın "İzin ver" düğmesini js/ses.js ekler (sonEylem).
    'rehber-mikrofon': { ad: 'Sesle yaz', kartlar: [
      { gorsel: C.sesListe([['Yumurta', '2 adet'], ['Simit', '1 adet'], ['Çay', '2 bardak']]), baslik: 'Elin doluysa sesin yazar', metin: 'Mikrofona dokun ve söyle: “2 yumurta, 1 simit, 2 çay”. Eklemeden önce listede görürsün.' },
      { gorsel: C.ayarlar(['Mikrofon'], { sahne: 'mikrofon' }), baslik: 'Mikrofon izni gerekir', metin: 'Kiloa sesini kaydetmez. Çevrimdışı ses paketi yoksa ses, telefonun tanıma hizmetine (çoğunlukla Google) gönderilir.', kucuk: 'İzni Android ayarlarından kapatabilirsin.' },
    ] },
    'rehber-pil': { ad: 'Bildirimler gecikiyorsa', kartlar: [
      { gorsel: C.telefonEkran('gecikme'), baslik: 'Telefonun Kiloa’yı uyutmuş', metin: 'Bazı telefonlar pil için uygulamaları uyutur; hatırlatma geç gelir.' },
      { gorsel: C.ayarlar(['Kısıtlama yok', 'Optimize et', 'Kısıtla'], { secim: true }), baslik: 'Kiloa’yı uyanık bırak', metin: 'Pil optimizasyonu listesinde Kiloa’yı “Kısıtlama yok” yap.', eylem: y('Ayarları aç', 'pil') },
    ] },
  };
}

// ---------- Haftalık kontrol (Prompt M): harcaman, yeni hedef ve neden, beklenen yol, bu haftanın tek odağı
// Haftanın özeti (Prompt D, BILIM_PLANI §3.5): haftalık kontrolle tek akış. 4 kart: trend, en iyi gün, protein, gelecek haftanın hedefi.
export function haftaOzetVerisi(bugun = anahtar()) {
  const s = store.get();
  const k = s.kontroller?.at(-1);
  if (!k) return null;
  const pl = plan();
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, -1 - i)).reverse();
  const toplamlar = gunler.map((a) => ({ a, t: gunToplam(a) })).filter((x) => x.t.kayit > 0);
  const protein = toplamlar.length ? toplamlar.reduce((t, x) => t + x.t.p, 0) / toplamlar.length : 0;
  // En iyi gün: hedefin ±%10'unda kalıp en çok protein alınan gün (yoksa en çok protein)
  const uygun = toplamlar.filter((x) => Math.abs(x.t.k - pl.hedef) <= pl.hedef * 0.1);
  const enIyi = (uygun.length ? uygun : toplamlar).slice().sort((x, y) => y.t.p - x.t.p)[0] || null;
  const tr = trend(s.tarti.filter((x) => x.t <= bugun));
  const trDeger = (a) => { const l = tr.filter((x) => x.t <= a); return l.length ? l.at(-1).trend : null; };
  const t1 = trDeger(gunEkle(bugun, -1)), t0 = trDeger(gunEkle(bugun, -8));
  const bel = (s.olcum || []).filter((o) => o.bel);
  return {
    k, pl, kayit: toplamlar.length, protein, enIyi, bel: bel.length >= 2 ? bel.at(-1).bel - bel[0].bel : null,
    trend: t1 != null && t0 != null ? t1 - t0 : null,
    aralik: `${new Date(gunler[0]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} – ${new Date(gunler[6]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`,
  };
}
function kontrolHikayesi(b) {
  const v = haftaOzetVerisi();
  if (!v) return null;
  const { k, pl } = v;
  const fark = k.onceki != null ? k.hedef - k.onceki : 0;
  const s = store.get();
  const tarti = Array.from({ length: 7 }, (_, i) => gunEkle(anahtar(), -1 - i)).filter((a) => s.tarti.some((x) => x.t === a)).length;
  const odak = v.kayit < 5 ? 'Bu hafta her günü yazmaya odaklan.' : tarti < 4 ? 'Bu hafta her sabah tartılmaya odaklan.' : 'Bu hafta her öğüne protein eklemeye odaklan.';
  const gunAd = v.enIyi ? new Date(v.enIyi.a).toLocaleDateString('tr-TR', { weekday: 'long' }) : null;
  const tr = v.trend;
  const sonHafta = b.tartilar ? b.tartilar.slice(-8) : null;
  return [
    { gorsel: sonHafta && sonHafta.length >= 3 ? C.tartiMini(sonHafta, { alt: 'son günlerin tartısı' }) : C.grafik(tr != null && tr > 0.2 ? 'sicrama' : 'dusus'), baslik: tr == null ? 'Bu hafta trend' : `Bu hafta trend ${tr > 0 ? '+' : tr < 0 ? '−' : ''}${kg(Math.abs(tr))} kg`,
      metin: tr == null ? 'Trend için haftada birkaç tartı yeterli.' : tr <= 0 ? 'Çizgi aşağı gidiyor; günlük oynamalar değil, bu yön önemli.' : 'Bir hafta yukarı çıkması çoğu zaman su ve tuzdur. Yöne birkaç hafta bak.' },
    { gorsel: gunAd ? C.gunKarti(gunAd.toLocaleUpperCase('tr').slice(0, 1) + gunAd.slice(1), v.enIyi.t.k, v.enIyi.t.p) : C.haftaSimge(['', '', '', '', '', '', ''], 'kalemIc', 'kayıt az', { sahne: 'grafik-defter' }), baslik: gunAd ? `En iyi günün: ${gunAd}` : 'Her gün bir fırsat',
      metin: gunAd ? `${sayi(v.enIyi.t.k)} kcal ve ${sayi(v.enIyi.t.p)} g protein. O günün menüsünü bir kez daha kur.` : 'Bu hafta kayıt az; bir gün tam yazmak bile çok şey öğretir.' },
    { gorsel: C.proteinMezura(Math.round(v.protein), pl.protein, { etiket: 'haftalık ortalama' }), baslik: `Protein ortalaman ${sayi(v.protein)} g`,
      metin: v.protein >= pl.protein * 0.9 ? 'Hedefine yakınsın; kasın korunuyor ve tok kalıyorsun.' : 'Her öğüne avuç içi kadar protein ekle, fark kapanır.' },
    { gorsel: C.hedefDegisim(k.onceki, k.hedef), baslik: `Gelecek hafta hedefin ${sayi(k.hedef)}`,
      metin: `Harcaman ~${sayi(k.tdee)} kcal; hedef haftada en fazla 150 kcal değişir.`, kucuk: odak,
      eylem: s.profil.ortak?.acik
        ? { ad: s.profil.ortak.ad ? `${s.profil.ortak.ad} ile paylaş` : 'Ortağına gönder', calistir: () => import('./paylas.js').then((m) => m.ortakPaylas({ aralik: v.aralik, trend: v.trend, kayit: v.kayit, protein: v.protein, proteinHedef: pl.protein, hedef: k.hedef, bel: v.bel })) }
        : { ad: 'Görseli paylaş', calistir: () => import('./paylas.js').then((m) => m.ozetPaylas({ aralik: v.aralik, trend: v.trend, kayit: v.kayit, protein: v.protein, proteinHedef: pl.protein, hedef: k.hedef, bel: v.bel })) } },
  ];
}

// ---------- Kurulum sonu: planın 3 kartta (Prompt D, BILIM_PLANI §3.4): senin sayıların, ilk haftan, seni ne bekliyor
function planOzeti(b) {
  const p = b.p;
  if (b.kayit) return [
    { gorsel: C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama, { sahne: 'hafta-sonu' }), baslik: 'Senin sayıların', metin: `Günlük harcaman ≈${sayi(b.tdee)} kcal. ${KAYIT.cumle}`, kucuk: `Protein ${sayi(b.protein)} g, su ${kg(b.su / 1000)} litre.` },
    { gorsel: C.hafta(['v', '', '', '', '', '', ''], '1. hafta'), baslik: 'İlk hafta: sadece yaz', metin: 'Ne yediğini yaz; istersen haftada bir tartıl. Kiloa kayıtlarını bir arada tutar.' },
    { gorsel: C.sahne('filizler'), baslik: KAYIT.baslik, metin: KAYIT.not },
  ];
  const yol = p.hedefKilo && p.kilo > p.hedefKilo ? hallYolu(p, p.kilo, 1, { gun: 1095 }) : null;
  const varis = yol?.varis != null ? (() => { const d = new Date(); d.setDate(d.getDate() + yol.varis); return d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }); })() : null;
  const deneyimli = p.deneyim === 'var';
  return [
    { gorsel: C.rakamlar([['Kalori', `${deneyimli ? '' : '≈'}${sayi(b.hedef)} kcal`, 'v'], ['Protein', `${sayi(b.protein)} g`, 'pr'], ['Su', `${kg(b.su / 1000)} L`, 's']]), baslik: deneyimli ? `Senin sayıların: ${sayi(b.hedef)} kcal` : `Senin sayıların: ≈${sayi(b.hedef)} kcal`, metin: `Günde ~${sayi(b.tdee)} kcal harcıyorsun. Aradaki fark haftada ~${kg(b.haftalikKg)} kg yağ demek.`, kucuk: `Protein ${sayi(b.protein)} g, su ${kg(b.su / 1000)} litre.` },
    deneyimli
      ? { gorsel: C.haftaSimge(['v', '', '', '', '', '', ''], 'kalemIc', '1. hafta'), baslik: 'İlk haftan: yaz ve tartıl', metin: 'Hedefin bugün başlıyor. Her öğünü yaz, her sabah tartıl; hesabı Kiloa yapar.' }
      : { gorsel: C.haftaSimge(['v', '', '', '', '', '', ''], 'kalemIc', '1. hafta'), baslik: 'İlk hafta sadece yaz', metin: 'Hiçbir şeyi değiştirme; ne yediğini yaz, her sabah tartıl. Hedef ikinci hafta başlıyor.' },
    { gorsel: C.projeksiyon(yol?.yol || null, p.hedefKilo || p.kilo, 'tahmini yol'), baslik: varis ? `Seni ne bekliyor: ${varis}` : 'Seni ne bekliyor', metin: varis ? `Bu tempoyla ${kg(p.hedefKilo)} kg'a yaklaşık ${varis} civarında varırsın. Kilo verdikçe hız yavaşlar.` : 'Kilo verdikçe hız doğal olarak yavaşlar; Kiloa hedefini her hafta senin verinle günceller.' },
  ];
}

// ---------- Kayıt: id → { ad, kartlar }
const BILGI_AD = Object.fromEntries(BILGI_KARTLARI.map((k) => [k.id, k.baslik]));
// Tembel kurulum (anlatım cilası): bir hikâye açılınca yalnız o konunun grubu çizilir (eskiden her açılışta ~100 konu
// baştan kuruluyordu). Anahtarlar statik kaynaklardan (BILGI_KARTLARI, SOZLUK, TUM_BOLGELER…); sıra eskisiyle aynı.
const GOREV_AD = { tarti: 'Tartılma', yaz: 'Yazmak', tamam: 'Günü tamamla', hedef: 'Kalori bütçesi', protein: 'Protein', su: 'Su', olcu: 'Ölçü almak', ozet: 'Haftanın özeti', antrenman: 'Ev antrenmanı', adim: 'Adım', yuruyus: 'Yürüyüş', gizli: 'Gizli kaloriler', sivi: 'Sıvı kalori', cayseker: 'Çay şekeri', ekmek: 'Ekmek', plan: 'Akşamı planla', kural: 'Kendi kuralın', checkup: 'Başlangıç kontrolü', hazirlik: 'Pazar hazırlığı' };
const NEDEN_ID = ['erken-iyi', 'erken-dusuk', 'uyku-kalori', 'neden-mola', 'zaman-kisitli', 'neden-plato', 'neden-yagsiz', 'neden-bekci', 'yag-orani', 'neden-sicrama'];
export function konular(ozel = {}) {
  let b0 = null;
  const b = () => (b0 ??= baglam(ozel));
  const grup = (fn) => { let c = null; return () => (c ??= fn(b())); };
  const l = {};
  // İlk okunuşta kurulur, sonra düz değer olarak kalır (değiştirilebilir: ses.js son karta eylem ekler)
  const ekle = (id, ad, tur, kartlar) => Object.defineProperty(l, id, { enumerable: true, configurable: true,
    get() { const v = { ad, kartlar: kartlar(), tur }; Object.defineProperty(l, id, { value: v, enumerable: true, writable: true, configurable: true }); return v; },
    set(v) { Object.defineProperty(l, id, { value: v, enumerable: true, writable: true, configurable: true }); } });
  const B = grup(bilgi), Sz = grup(sozluk), G = grup(gorev), N = grup(neden), Sg = grup(saglikNasil);
  for (const { id } of BILGI_KARTLARI) ekle(id, BILGI_AD[id] || id, 'bilgi', () => B()[id]);
  for (const id of Object.keys(SOZLUK)) ekle('sozluk-' + id, SOZLUK[id]?.baslik || id, 'sozluk', () => Sz()[id]);
  ekle('yogunluk', 'Kalori yoğunluğu', 'sozluk', () => Sz().yogunluk);
  for (const id of Object.keys(GOREV_AD)) ekle('gorev-' + id, GOREV_AD[id], 'gorev', () => G()[id]);
  ekle('olcum-genel', 'Doğru ölçü için', 'vucut', () => olcumGenel(b()));
  for (const r of TUM_BOLGELER) ekle('olcu-' + r.id, `${r.ad} nasıl ölçülür`, 'vucut', () => bolgeHikayesi(r, b()));
  ekle('kurulum-hesap', 'Nasıl hesapladık?', 'kurulum', () => kurulumHesap(b()));
  ekle('harcama-nasil', 'Gerçek harcaman', 'bilgi', () => harcamaNasil(b()));
  ekle('plan-ozet', 'Planın', 'rehber', () => planOzeti(b()));
  for (const [id, k] of Object.entries(rehberler())) l[id] = { ...k, tur: 'rehber' };
  if (haftaOzetVerisi()) ekle('kontrol', 'Haftanın özeti', 'koc', () => kontrolHikayesi(b()));
  ekle('hosgeldin', 'Kiloa', 'tur', () => hosgeldin(b()));
  for (const id of NEDEN_ID) ekle(id, id === 'zaman-kisitli' ? 'Aralıklı oruç' : 'Neden?', 'koc', () => N()[id]);
  for (const id of Object.keys(SAGLIK_NASIL_AD)) ekle('saglik-' + id, SAGLIK_NASIL_AD[id], 'gorev', () => Sg()[id]);
  ekle('disarida-aksam', 'Dışarıda yemek', 'rehber', () => disaridaRehberi(b()));
  if (!kayitModu(ozel.p || store.get().profil)) ekle('ramazan-modu', 'Ramazan modu', 'bilgi', () => ramazanKartlari(b().p)); // kayıt modunda Ramazan kapalı (Sıra 0b)
  return l;
}
export function konuBul(id, ozel = {}) {
  if (id.startsWith('olcu-') && ozel.eylemsiz) {
    const r = TUM_BOLGELER.find((x) => 'olcu-' + x.id === id);
    return r ? { ad: `${r.ad} nasıl ölçülür`, kartlar: bolgeHikayesi(r, baglam(ozel), { eylem: false }), tur: 'vucut' } : null;
  }
  return konular(ozel)[id] || null;
}

// ---------- 1202/ayar (Y-13): Modlar > Ramazan modu "Neler değişir?" (öğün adları, su dağılımı, oruç ile birleşim)
function ramazanKartlari(p) {
  const r = ramazanAyar(p), d = RAMAZAN_DAGILIM;
  return [
    { gorsel: C.liste([['Sahur', `%${d.kahvalti}`], ['İftar', `%${d.aksam}`], ['Ara öğün', `%${d.ara}`]], { sahne: 'iftar' }), baslik: 'Sofranın saatleri değişir', metin: 'Kahvaltı yerine Sahur, akşam yerine İftar. Günün kalorisi de üç öğüne bu paylarla bölünür.' },
    { gorsel: C.geceYayi(r.iftar, r.sahur, { alt: 'su zamanı', sahne: 'su-gunu' }), baslik: 'Bardaklar iftarla sahur arasında', metin: 'Su hedefin aynı kalır, iftar ile sahur arasına bölünür. Oruç saatlerinde su hatırlatması gelmez.' },
    { gorsel: C.anahtarDugme('Aralıklı oruç', false, 'Ramazan boyunca gizli', { sahne: 'telefon' }), baslik: 'Aralıklı oruç sayacı dinlenir', metin: 'Ramazan orucun yeter; ikisi üst üste binmez. Bildirimler iftar ve sahura kayar, tartı iftardan önce önerilir.' },
  ];
}

// ---------- Y6: dışarıda ya da misafirlikte yemek rehberi (ANA_PLAN §3.2; "+" menüsündeki "Bugün dışarıda yiyeceğim")
// 3 kart: tabağın yarısı salata ve et, tatlıdan küçük tadım, ertesi sabah tartıdaki su. Sayılar disarida.js'ten (foods.js,
// Koç paketi ders 8 ile aynı veri). Kayıt modunda (hamilelik / emzirme) tatlı ve tartı kartları nötr; öğrenme haftasında
// bütçe dili yok. Ertesi gün telafi yok: haftanın toplamı dili. Sayı ile birimi arasında bölünmez boşluk (U+00A0, dar ekranda "151 / kcal" kırılmasın).
function disaridaRehberi(b) {
  const v = disaridaVerisi();
  const cizgi = `Tartı ${sayi(v.tartiSicrama)} kg artarsa çizgi yalnız ${ondalik(v.cizgi)} kg kıpırdar.`;
  return [
    { gorsel: C.ikiSecenek('doner-iki', ['pilav', 'et'], [['pilav üstü', Math.round(v.doner), 'm'], ['et ve salata', Math.round(v.etSalata), 'i']]), baslik: 'Et kalsın, yarısı salata olsun',
      metin: `Pilav üstü döner ${sayi(v.doner)} kcal. Pilavsız bir porsiyon et ve bir kase salata ${sayi(v.etSalata)} kcal.` },
    b.kayit
      ? { gorsel: C.ikiSecenek('baklava-iki', ['cok', 'tek'], [[`${v.baklavaAdet} dilim`, Math.round(v.baklavaPorsiyon), 'm'], ['1 dilim', Math.round(v.baklavaDilim), 'i']]), baslik: 'Tatlının da yeri var',
        metin: `Tatlıyı yemeğin sonunda, keyifle ye. Bir dilim baklava ${sayi(v.baklavaDilim)} kcal; yazarken dilim sayısını seçmen yeter.` }
      : { gorsel: C.ikiSecenek('baklava-iki', ['cok', 'tek'], [[`${v.baklavaAdet} dilim`, Math.round(v.baklavaPorsiyon), 'm'], ['1 dilim', Math.round(v.baklavaDilim), 'i']]), baslik: 'Tek dilim tadım, tam keyif',
        metin: `${v.baklavaAdet} dilim baklava ${sayi(v.baklavaPorsiyon)} kcal, tek dilim ${sayi(v.baklavaDilim)} kcal. Tadına bakmak keyfi korur; paylaşmak da olur.` },
    b.kayit
      ? { gorsel: C.cubuklar([['Tartı', v.tartiSicrama, 's'], ['Çizgi', v.cizgi, 'v']], ' kg', { sahne: 'tarti' }), baslik: 'Ertesi sabah tartı oynayabilir',
        metin: `Tuzlu yemek su tutar: pilav üstü dönerde ${sayi(v.donerNa)} mg sodyum var. Bu oynama su; değişimi doktorun izler.`, kucuk: 'Yarın her zamanki gibi yaz.' }
      : { gorsel: C.cubuklar([['Tartı', v.tartiSicrama, 's'], ['Çizgi', v.cizgi, 'v']], ' kg', { sahne: 'tarti' }), baslik: 'Sabah tartıda gördüğün su',
        metin: `Pilav üstü dönerde ${sayi(v.donerNa)} mg sodyum var; tuz su tutar. ${cizgi}`,
        kucuk: b.ogrenme ? 'Yarın her zamanki gibi yaz.' : 'Yarın normal planın: telafi yok, haftanın toplamı belirler.' },
  ];
}
