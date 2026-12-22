// Hikâye içerikleri (Prompt A): bilgi kartları, terimler (?), görev "Nasıl?" adımları, ölçü anlatımı, kurulum hesabı,
// hoş geldin ve koç "Neden?" hikâyeleri. Kural: başlık ≤ 7 kelime, metin ≤ 140 karakter (en çok 2 kısa cümle), küçük not
// ≤ 1 cümle, konu başına 2–5 kart, her kartta görsel. Kişisel sayılar kullanıcının kendi planından gelir (baglam()).
// Anlatım cilası (Aralık 2026): her konu kendi görsel dilinde (hikayeCizim.js); konu içinde kartlar ne → neden → nasıl →
// senin durumun sırasını izler. Çizimdeki sayılar uygulamanın hesaplarından ve kayıtlarından; veri yoksa çizim "örnek" der.
import { store, anahtar, gunEkle } from './store.js';
import { SAYAC, plan, gunToplam, tahmin, hallYolu, trend, INSULIN_NOTU, uyarlanabilirTdee, tdeeFormul, gunHedefi, bki, yagDurumu, ADIM, ogrenmeHaftasi, eklenenSeker, adimGunleri, adimHedefi, kayitModu, referansKilo, tamamlanmis, adimKcal, hareketKcal } from './calc.js';
import { FOODS } from './foods.js';
import { haftaPlani, antrenmanHaftasi, kuvvetSeyri, KUVVET_ACILIS } from './antrenman.js';
import { sayi, ondalik, tarihYaz, esc } from './ui.js';
import { BILGI_KARTLARI, SOZLUK, OLCUM_GENEL, TUM_BOLGELER, KAYIT } from './content.js';
import * as C from './hikayeCizim.js';
// Ö TUR 1: hikâye kartlarında da gerçekçi hareket görselleri (medya/hareket, tools/hareket/); imza hikayeCizim'in
// beklediği pozSvg(id, poz, sınıf) ile aynı: <image> taşıyan bir <svg>, kart içinde x/y/genişlik verilerek yerleşir
const hareketFoto = (id, poz = 'a', cls = '') => `<svg class="${cls}" viewBox="0 0 120 80" aria-hidden="true"><image href="${hareketYolu(`${id}${poz === 'b' ? '-b' : ''}`, 'webp')}" width="120" height="80" preserveAspectRatio="xMidYMid slice"/></svg>`;
import { klipHtml, KLIPLI, bedenKlipHtml, bedenKlipVar, bedenMedya, klipYolu } from './manken.js';
import { klipYolu as hareketYolu } from './hareketOynat.js';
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
  return { gorsel: C.sutunlar(sutun), baslik, metin: `Her antrenman ~20 dakika; rehberli programın ${KUVVET_ACILIS + 1}. gününde açılır, istersen hemen başlayabilirsin.`, eylem: E.antrenman('Ev antrenmanı') };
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
  const ek100 = (id, ad) => ({ k: besin(id, 100, 'k'), p: besin(id, 100, 'p'), ad });
  const ekmek100 = ek100('beyaz-ekmek', 'ekmek');
  const fazlaG = gramYag(500, b);
  const kucukKg = [(100 * 365) / b.kgEnerji, (adimKcal(2000, b.p) * 365) / b.kgEnerji];
  const lifP = [['brokoli', besin('brokoli', por('brokoli'), 'l'), 'brokoli'], ['elma', besin('elma', por('elma'), 'l'), 'elma'], ['baklagil', besin('yesil-mercimek-yemegi', por('yesil-mercimek-yemegi'), 'l'), 'baklagil'], ['tamekmek', besin('tam-bugday-ekmek', por('tam-bugday-ekmek', 1), 'l'), 'tamekmek']];
  const tuzG = Math.round((b.sodyum / 393) * 2) / 2;
  return {
    kalori: [
      v(C.etiket([['Enerji', `${sayi(ekmek100.k)} kcal`], ['Protein', `${besin('beyaz-ekmek', 100, 'p')} g`], ['Karbonhidrat', `${besin('beyaz-ekmek', 100, 'c')} g`], ['Yağ', `${besin('beyaz-ekmek', 100, 'f')} g`]], { alt0: '100 g ekmek için' }), 'Kalori, yiyeceğin enerjisi', 'Yediğin her şey enerji verir; birimi kalori (kcal). Paket etiketinde “Enerji” satırında yazar.'),
      b.kayit ? v(C.terazi(), 'Giren ve harcanan', 'Vücudun her gün enerji harcar; yediklerin bu enerjiyi karşılar.')
        : v(C.terazi(), 'Giren < harcanan = kilo verirsin', 'Harcadığından biraz azını yediğinde vücut eksiği yağ deposundan tamamlar.'),
      b.kayit ? v(C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama), `Günlük harcaman ≈${sayi(b.tdee)} kcal`, KAYIT.cumle, { kucuk: 'Hamileliğin dördüncü ayından sonra ve emzirirken ihtiyacın bunun üstündedir; ne kadar yiyeceğini doktorunla belirle.' })
        : v(C.halka(b.hedef / b.tdee, 'v', `${b.ogrenme ? '≈' : ''}${sayi(b.hedef)} kcal`, b.ogrenme ? '2. haftadan' : 'günlük hedefin'), b.ogrenme ? `2. haftadan bütçen: ≈${sayi(b.hedef)} kcal` : `Senin günlük bütçen: ${sayi(b.hedef)} kcal`, `Harcaman yaklaşık ${sayi(b.tdee)} kcal. Aradaki ~${sayi(b.acik)} kcal, haftada ~${kg(b.haftalikKg)} kg yağ demek.`, { kucuk: 'Hedef, tartı trendine göre kendini ayarlar.' }),
      v(C.kayitListesi('Kahvaltı', [['Menemen', besin('menemen', por('menemen'), 'k')], ['1 simit', besin('simit', por('simit'), 'k')]]), 'Sen yaz, hesabı Kiloa yapar', b.kayit ? 'Yediğini yazman yeter: kaloriyi ve proteini anında görürsün.' : b.ogrenme ? 'Yediğini yazman yeter: kaloriyi ve proteini anında görürsün. Hedef 2. haftada başlar.' : 'Yediğini yazman yeter: kaloriyi, proteini ve kalan bütçeni anında görürsün.', { eylem: E.yemek() }),
    ],
    porsiyon: [
      v(C.el('avuc-ici'), 'Avuç içi: et, tavuk, balık', 'Parmaklar hariç avuç içi kadar et ≈ 100–120 g. Tartı gerekmez.'),
      v(C.el('yumruk'), 'Yumruk: pilav, makarna, sebze', 'Sıkılı yumruğun ≈ 1 su bardağı pilav, makarna ya da sebze yemeği.'),
      v(C.el('avuc'), 'Bir avuç: kuruyemiş, meyve', 'Bir avuç ≈ 30 g kuruyemiş ya da bir porsiyon meyve.'),
      v(C.el('basparmak'), 'Başparmak: yağ', 'Başparmak ≈ 1 yemek kaşığı yağ ya da fıstık ezmesi. Elin hep yanında, tam senin boyunda.', { eylem: E.yemek() }),
    ],
    disarida: [
      v(C.menuKarti(['Izgara', 'Haşlama', 'Fırında'], ['Kızartma', 'Kremalı sos']), 'Dışarıda: ızgara, haşlama, fırın', 'Kızartma ve kremalı sostan kaçın. Pilav yerine salata iste.'),
      v(C.ekmekSepeti(3, 3 * EKMEK()), 'Ekmeği geri gönder', `Masaya gelen 3 dilim ekmek fark etmeden ~${sayi(3 * EKMEK())} kcal eder. İstemezsen hiç gelmesin.`),
      v(C.ikiPorsiyon(1.5), 'Porsiyonu bir tık büyük yaz', 'Restoran porsiyonu evdekinden büyüktür. En yakın yemeği bul, miktarı artır.', { eylem: E.yemek('Yemeği yaz') }),
    ],
    'kotu-gun': [
      v(b.acik >= 100 ? C.haftaAcik(b.acik, 500) : C.sayiKart('+500 kcal', `≈ ${fazlaG} g yağ`), `Fazla bir gün ≈ ${fazlaG} g yağ`, `500 kcal fazla yemek yaklaşık ${fazlaG} g yağ eder. Haftalık açığının küçük bir parçası.`),
      v(C.ertesiGun(), 'Ertesi gün aç kalma', 'Telafi için aç kalmak bir sonraki aşırı yemeği hazırlar. Normal planına dön.'),
      v(C.haftaCubuk([0.6, 0.66, 0.98, 0.62, 0.58, 0.7, 0.6], { vurgu: [2], toplam: true }), 'Önemli olan haftanın toplamı', 'Kaydı yine de yaz. Tek gün değil, hafta belirler.', { eylem: E.yemek('Kaydı yaz') }),
    ],
    misafir: [
      v(C.kapidanOnce(), 'Aç gitme', 'Gitmeden yumurta ya da yoğurt gibi proteinli bir şey ye; aç gitmek ikrama direnci kırar.'),
      v(C.tabak([{ oran: 0.5, renk: 'i', ad: 'salata' }, { oran: 0.3, renk: 'v', ad: 'et' }, { oran: 0.2, renk: 'y', ad: 'tadım' }]), 'Önce salata ve et', 'Tabağa önce salata ve et koy; hamur işi ve tatlıdan küçük bir tadım al.'),
      v(C.konusma('Teşekkürler,|çok doydum'), '“Çok doydum” demek ayıp değil', 'Teşekkür edip reddedebilirsin. Eve dönünce tahminle de olsa yaz.', { eylem: E.yemek('Tahminle yaz') }),
    ],
    trend: [
      v(C.zigzag(['su', 'tuz', 'geç yemek']), 'Tartı her gün oynar', 'Su, tuz, yemek saati… Bir günde 1–2 kg oynaması tamamen normal.'),
      v(b.tartilar ? C.tartiMini(b.tartilar) : C.trend(), 'Çizgi gürültüyü süzer', b.tartilar ? 'Noktalar senin tartıların; sarı çizgi onların ortalaması. Kararını çizgiye göre ver.' : 'Noktalar tartılar; sarı çizgi onların ortalaması. Kararını çizgiye göre ver.'),
      v(C.tarti('aç karnına'), 'Her sabah aynı koşulda tartıl', 'Tuvaletten sonra, aç karnına. Haftada en az 3 kez tartılırsan çizgi doğru olur.', { eylem: E.tarti() }),
    ],
    protein: [
      b.kayit ? v(C.kas(), 'Protein kasını korur', 'Kaslar, kan ve dokular için gerekir. Her gün yeterli almak önemli.')
        : v(C.kayipBilesimi(KAYIP_BILESIM), 'Kilo verirken kası koru', 'Diyette vücut kas da yakabilir. Yeterli protein bunu frenler.'),
      v(C.ogunProtein([['kahvaltı', 'yumurta', `≈ ${2 * PROTEIN().yumurta} g`], ['öğle', 'tavuk', `≈ ${besin('tavuk-gogsu-izgara', 120, 'p')} g`], ['akşam', 'balik', `≈ ${besin('levrek-izgara', 110, 'p')} g`]]), 'Her öğüne bir avuç içi', 'Yumurta, tavuk, balık, yoğurt, lor, baklagil. Uzun süre tok tutar.'),
      v(!b.kayit && b.pl.proteinGKg && b.refKilo && !b.p.saglik?.bobrek
        ? C.denklem([`${sayi(Math.round(b.refKilo))} kg`, 'hedefe yakın kilo'], '×', [`${String(b.pl.proteinGKg).replace('.', ',')} g`, 'kilo başına'], [`${sayi(b.protein)} g`, 'günlük hedefin'], { renk: 'pr' })
        : C.proteinMezura(b.bugunP, b.protein), `Hedefin: günde ${sayi(b.protein)} g`, b.kayit ? `Kilona göre hesaplandı. Bugün ${sayi(b.bugunP)} g yedin.` : b.ogrenme ? `Kilona değil, hedefe yakın kiloya göre hesaplandı. Bugün ${sayi(b.bugunP)} g yedin.` : `Kilona değil, hedefe yakın kiloya göre hesaplandı. Bugün ${sayi(b.kalanP)} g kaldı.`, { eylem: E.yemek('Protein ekle') }),
    ],
    'sivi-kalori': [
      v(C.icecekler([{ ik: 'kola', ad: 'Kola', k: KOLA() }, { ik: 'latte', ad: 'Latte', k: besin('latte', por('latte'), 'k') }, { ik: 'cay', ad: 'Şekerli çay', k: besin('cay-sekerli', 100, 'k') }, { ik: 'su', ad: 'Su', k: 0 }]), 'İçilen kalori de kalori', `Bir kutu kola ~${KOLA()}, bir latte ~${sayi(besin('latte', por('latte'), 'k'))} kcal. Günde birkaç tane, haftada bir öğün eder.`),
      v(C.icecekSec([['su', 'Su', '0 kcal'], ['cay', 'Sade çay', `${besin('cay-sekersiz', 100, 'k')} kcal`], ['kahve', 'Sade kahve', `${besin('filtre-kahve', 250, 'k')} kcal`], ['soda', 'Soda', '0 kcal']]), 'Su, sade çay, sade kahve', 'Bunlar neredeyse kalorisiz. Zero içecekler ve soda da öyle.', { eylem: E.yemek('İçeceği yaz') }),
    ],
    yag: [
      v(C.kasik(1, `${YAG_KASIK()} kcal`), `Bir kaşık yağ ≈ ${YAG_KASIK()} kcal`, 'Zeytinyağı sağlıklıdır ama çok yoğundur: 1 g yağ 9 kcal.'),
      v(C.tencere(), 'Tencereye giren yağ gizlidir', 'Ev yemeğinin kalorisinin çoğu yağdan gelir. Göz kararı dökmek bütçeyi şişirir.'),
      v(C.yagOlcu(), 'Kaşıkla ölçerek koy', 'Şişeden dökmek yerine kaşıkla ölç. En kolay kazanç bu.', { eylem: E.yemek() }),
    ],
    yuruyus: [
      v(C.adim(), 'En güçlü egzersiz: yürüyüş', 'Eklemleri zorlamaz, her yerde yapılır. Spor salonu şart değil.'),
      v(C.yuruyusKcal(30, yuruyus30(b)), '30 dakikada yaktığın', 'Senin kilonda 30 dakikalık tempolu yürüyüşün yaklaşık karşılığı bu.'),
      v(C.adimArtisi(b.adimOrt), 'Günde 2.000 adım artır', b.adimOrt ? `Ortalaman ~${sayi(Math.round(b.adimOrt / 100) * 100)} adım. Önce 2.000 ekle, her hafta biraz daha.` : 'Mevcut adımına 2.000 ekleyerek başla, her hafta biraz daha.', { eylem: E.hareket() }),
    ],
    uyku: [
      v(C.hormonlar(), 'Az uyku iştahı açabilir', '6 saatin altında açlık hormonu artabilir, tokluk hormonu azalabilir.'),
      v(b.uykular.length ? C.geceYayi(b.uykular.at(-1).yatis, b.uykular.at(-1).kalkis) : C.geceYayi('23:00', '07:00', { ornek: true }), '7–8 saat de diyetin parçası', 'Aynı saatte yat, ekranı yatmadan yarım saat önce bırak.'),
    ],
    olcu: [
      v(C.ikiCizgi(), 'Tartı durunca mezura konuşur', 'Egzersize başlayınca kilo durabilir ama bel küçülmeye devam eder.'),
      v(C.resim(yakin(b.cins, 'bel', 'dogru'), 'Bel ölçümü'), 'İki haftada bir ölç', 'Bel, karın, kalça, boyun: 5 dakika sürer. Motivasyonu korur.', { eylem: E.vucut('Ölçülere git') }),
    ],
    tabak: [
      v(C.tabak(), 'Tabak kuralı', 'Yarısı sebze, dörtte biri protein, dörtte biri tahıl ya da baklagil.'),
      v(C.tabakSimge(), 'Saymadan da dengeli', 'Kalori saymadığın öğünlerde bile porsiyonu kendiliğinden dengeler.', { eylem: E.yemek() }),
    ],
    ekmek: [
      v(C.ekmek(1, `~${EKMEK()} kcal`), `Bir dilim ekmek ~${EKMEK()} kcal`, 'Yemeğin yanında 3–4 dilim farkında olmadan 250 kcal eder.'),
      v(C.porsiyonlar([{ ik: 'tamekmek', ad: 'tam buğday', deger: `${besin('tam-bugday-ekmek', 100, 'l')} g lif` }, { ik: 'ekmek', ad: 'beyaz ekmek', deger: `${besin('beyaz-ekmek', 100, 'l')} g lif` }], { renk: 'i', alt: '100 g’da lif' }), 'Dilim sayısını önceden belirle', 'Dilimleri baştan tabağa al. Tam buğday daha çok lif taşır, daha uzun tok tutar.', { eylem: E.yemek() }),
    ],
    'su-aclik': [
      v(C.suBekle(10), 'Susuzluk açlık gibi hissettirebilir', 'Atıştırmak istediğinde önce bir bardak su iç ve 10 dakika bekle.'),
      v(C.bardakTabak(), 'Yemekten önce iki bardak', 'Öğünden önce su içmek daha az yemeyi kolaylaştırabilir.', { kucuk: `Günlük su hedefin ${sayi(b.su)} ml.` }),
    ],
    'hafta-sonu': [
      b.kayit ? v(C.hafta(['i', 'i', 'i', 'i', 'i', 'y', 'y'], 'hafta içi + hafta sonu'), 'Hafta sonu da günlüğün parçası', 'Hafta sonu yediklerin de kaydın içinde; yazmaya devam.')
        : v(C.haftaCubuk([0.62, 0.6, 0.64, 0.6, 0.62, 0.86, 0.9], { vurgu: [5, 6], alan: true }), 'Hafta sonu dengesi', 'Hafta içi kazanılan açık iki serbest günde kapanabilir.'),
      v(C.telefonEkran('hafta', { metin: 'kısıt değil, farkındalık' }), 'Hafta sonu da yaz', 'Amaç kısıtlamak değil, ne yediğini görmek. Yazdığın gün kontrol sende.', { eylem: E.yemek() }),
    ],
    plato: [
      v(C.grafik('plato'), 'Plato normaldir', 'Kilo verdikçe harcaman da düşer. 2–3 haftalık duraklama sorun değil.'),
      v(C.gunNoktalari(b.tamam28), 'Kiloa hedefini kendisi ayarlar', 'Son 4 haftadaki tartı ve tamamlanmış günlerinle harcamanı yeniden hesaplar.'),
    ],
    tuz: [
      v(C.tuzKasigi(b.sodyum), tuzG === 5 ? 'Günde en fazla 1 çay kaşığı' : `Günde en fazla ~${ondalik(tuzG)} g tuz`, `Sodyum hedefin ${sayi(b.sodyum)} mg: yaklaşık ${ondalik(tuzG)} g tuz. Fazlası tansiyonu zorlayabilir.`),
      v(C.porsiyonlar([{ ik: 'tursu', ad: 'turşu', deger: `${sayi(besin('tursu', por('tursu'), 's'))} mg` }, { ik: 'sucuk', ad: 'sucuk', deger: `${sayi(besin('sucuk', por('sucuk', 1), 's'))} mg` }, { ik: 'cips', ad: 'cips', deger: `${sayi(besin('cips', por('cips'), 's'))} mg` }], { renk: 'm', alt: 'bir porsiyonda sodyum' }), 'Gizli tuz kaynakları', 'Turşu, salamura peynir, sucuk, hazır çorba ve cips en büyük kaynaklar.'),
    ],
    lif: [
      v(C.lifTabagi([['brokoli', 'sebze'], ['elma', 'meyve'], ['baklagil', 'baklagil'], ['tamekmek', 'tam tahıl']]), 'Lif: tokluğun gizli kahramanı', 'Sebze, meyve, baklagil ve tam tahıl midede hacim yapar.'),
      v(C.lifToplam(lifP.map(([s, g]) => [s, g, s]), b.lif), `Günde ${b.lif} g lif hedefle`, 'Her porsiyon lif hedefine bir parça ekler. Lif kan şekerini dengeler, uzun süre tok tutar.'),
    ],
    aksam: [
      v(C.aclikEgrisi(), 'Akşam açlığına plan', 'Gün boyu az yiyip akşam aşırı yemek çok yaygındır.'),
      v(C.ogunProtein([['kahvaltı', 'yumurta', `≈ ${2 * PROTEIN().yumurta} g`], ['öğle', 'tavuk', `≈ ${besin('tavuk-gogsu-izgara', 120, 'p')} g`]]), 'Sabah ve öğlen proteini artır', 'Kahvaltı ve öğlende yeterli protein akşam atıştırmasını azaltır.', { eylem: E.yemek() }),
    ],
    kucuk: [
      v(C.birikim([['−100 kcal her gün', kucukKg[0], 'v'], ['+2.000 adım her gün', kucukKg[1], 'i']]), 'Küçük adımlar birikir', `Her gün 100 kcal az ve 2.000 adım fazla, bir yılda ~${ondalik(Math.round((kucukKg[0] + kucukKg[1]) * 10) / 10)} kg yağ eder.`),
      v(C.haftaSimge(['i', 'i', '', 'i', 'i', 'i', 'i'], 'tikIc', 'tutarlı hafta'), 'Mükemmel gün değil, tutarlı hafta', 'Bir günü kaçırmak bir şey değiştirmez. Ertesi gün kaldığın yerden devam.'),
    ],
    doktor: [
      v(C.aylarSeridi([[0, 'bu yıl'], [12, 'gelecek yıl']]), 'Kontrollerini aksatma', 'Yılda bir kan şekeri, kolesterol, karaciğer ve tansiyon ölçtür.'),
      v(C.degerlerIyilesir(), 'En büyük ödül: değerlerin', 'Kilo verdikçe bu değerlerin iyileşebildiğini görmek motivasyonun en güçlüsü.', { kucuk: 'Sonuçları Ölçüm > Sağlık > Kan tahlili’ne yaz.' }),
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
      v(C.alev(''), 'Kalori: yiyeceğin enerjisi', 'Yiyeceklerin vücuda verdiği enerjinin ölçüsü kcal.'),
      v(C.porsiyonlar([{ ik: 'ekmek', ad: '1 dilim ekmek', deger: `${EKMEK()} kcal` }, { ik: 'yumurta', ad: '1 yumurta', deger: `${besin('haslanmis-yumurta', 50, 'k')} kcal` }, { ik: 'kola', ad: '1 kutu kola', deger: `${KOLA()} kcal` }]), 'Gündelik örnekler', 'Sayıları ezberlemen gerekmez; Kiloa her kayıtta hesaplar.'),
      b.kayit ? v(C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama), 'Bu dönemde sadece yaz', `${KAYIT.cumle} Günlük harcaman ≈${sayi(b.tdee)} kcal.`)
      : b.ogrenme
        ? v(C.halka(b.hedef ? Math.min(1, b.yenen / b.hedef) : 0, 'v', `${sayi(b.yenen)} kcal`, 'bugün yediğin'), '1. hafta: sadece yaz', `Hedefin 2. haftada başlar: günde ≈${sayi(b.hedef)} kcal. Şimdilik yediğini yaz, Kiloa seni tanısın.`)
        : v(C.halka(b.hedefBugun ? (b.hedefBugun - b.kalanK) / b.hedefBugun : 0, 'v', `${sayi(b.kalanK)} kcal`, 'kaldı'), `Bugün ${sayi(b.kalanK)} kcal kaldı`, `Günlük bütçen ${sayi(b.hedefBugun)} kcal. Bundan azını yersen eksik yağdan karşılanır.`),
    ],
    protein: [
      // Birleşme (on/1.16.0): makro (?) bu kartı okur; kas çizimi dördüncü konuya yayılmasın diye kilo verirken protein
      // konusunun kayıp bileşimi (aynı veri, KAYIP_BILESIM). Kayıt modunda kilo kaybı anlatılmaz: kas.
      b.kayit ? v(C.kas(), 'Protein kasını korur', 'Kaslar, kan ve dokular için gerekir; en uzun tok tutan besindir.')
        : v(C.kayipBilesimi(KAYIP_BILESIM), 'Protein kasını korur', 'Kilo verirken yeterli protein, kilonun yağdan gitmesine yardım eder.'),
      v(C.porsiyonlar([{ ik: 'tavuk', ad: '100 g tavuk', deger: `≈ ${PROTEIN().tavuk} g` }, { ik: 'yumurta', ad: '1 yumurta', deger: `≈ ${PROTEIN().yumurta} g` }, { ik: 'yogurt', ad: '1 kase süzme', deger: `≈ ${PROTEIN().suzme} g` }], { renk: 'pr', alt: 'protein' }), 'Nerelerde bulunur?', 'Et, tavuk, balık, yumurta, süt ürünleri ve baklagiller.', { kucuk: `Senin hedefin günde ${sayi(b.protein)} g.` }),
    ],
    karbonhidrat: [
      v(C.porsiyonlar([{ ik: 'ekmek', ad: '1 dilim ekmek', deger: `${EKMEK()} kcal` }, { ik: 'pilav', ad: '1 kase pilav', deger: `${besin('pirinc-pilavi', 200, 'k')} kcal` }, { ik: 'patates', ad: '1 patates', deger: `${besin('patates-haslanmis', 150, 'k')} kcal` }]), 'Hızlı enerji kaynağı', 'Ekmek, pilav, makarna, patates, meyve ve şeker.'),
      v(C.ikiTabak(), 'Hepsi yenebilir, seçim senin', 'Tam tahıl ve sebze daha uzun tok tutar. Şekeri ve beyaz unu azalt.'),
    ],
    yag: [
      v(C.cubuklar([['Yağ', 9, 'y'], ['Protein', 4, 'pr'], ['Karb.', 4, 'k']], ' kcal/g'), 'Gramı en yoğun besin', '1 g yağ 9 kcal; protein ve karbonhidrat 4 kcal.'),
      b.kayit ? v(C.kasik(1, `~${YAG_KASIK()} kcal`), 'Küçük miktar, çok kalori', 'Gerekli bir besin ama küçük miktarlar bile çok kalori eder.')
        : v(C.butceCubugu(YAG_KASIK(), 3, b.hedef), 'Üç kaşık, bütçenin bir dilimi', 'Gerekli bir besin ama küçük miktarlar bile çok kalori eder.'),
    ],
    harcama: [
      v(C.enerjiYigini(b.bmr, b.tdee), 'Vücudunun bir günde yaktığı', 'Dinlenirken, yürürken, sindirirken harcadığın toplam enerji.'),
      b.kayit ? v(C.halka(0.6, 'i', `≈${sayi(b.tdee)} kcal`, 'günlük harcama'), 'Senin harcaman', 'Formülle tahmin edilir. Bu dönemde tartıdan ölçülmez; ihtiyacını doktorunla belirle.')
        : v(C.ikiAsama(['formülle', `${sayi(Math.round(tdeeFormul(b.p)))} kcal`], ['senin verinle', b.uyar?.tdee && !b.uyar.bekci && b.uyar.guven !== 'dusuk' ? `${sayi(b.uyar.tdee)} kcal` : '?']), 'Senin harcaman', 'Önce formülle tahmin edilir. Birkaç hafta sonra tartın ve kayıtlarından ölçülür.'),
    ],
    trend: [
      v(C.zigzag(['su', 'tuz', 'bağırsak']), 'Günlük tartı gürültülüdür', 'Su, tuz ve bağırsak içeriği tartıyı bir günde 1–2 kg oynatır.'),
      // İnceleme 3, madde 3: Bugün kilo kartındaki "İlk 2 haftada…" paragrafı buraya taşındı
      v(b.tartilar ? C.tartiMini(b.tartilar) : C.trend(), 'Trend gürültüyü süzer', 'Tartı bir gün 1 kg artsa da trend yalnızca biraz kıpırdar. Yönüne bak.', b.kayit ? {} : { kucuk: 'İlk 2 haftada tartı 2–4 kg hızlı düşebilir; bunun çoğu su ve glikojen.' }),
    ],
    bki: [
      v(b.bki && boyM ? C.denklem([`${kg(b.kilo)} kg`, 'kilon'], '÷', [`${String(Math.round(boyM * boyM * 100) / 100).replace('.', ',')} m²`, 'boyunun karesi'], [`${ondalik(Math.round(b.bki * 10) / 10)} kg/m²`, 'senin BKİ’n']) : C.sayiKart('kg ÷ boy²', 'beden kitle indeksi'), 'Kilonun boyuna göre ölçüsü', 'Kilonun, metre cinsinden boyunun karesine bölümü.'),
      v(C.bkiSkala(b.bki), 'Sınırlar: 25 ve 30', '18,5–24,9 normal, 25–29,9 fazla kilolu, 30 ve üstü obezite.', { kucuk: 'Kas ile yağı ayırmaz, bu yüzden bel ölçüsüyle birlikte değerlendirilir.' }),
    ],
    yogunluk: [
      v(C.liste([['Salatalık', `${besin('salatalik', 100, 'k')} kcal`, 'yy'], ['Tavuk', `${besin('tavuk-gogsu-izgara', 100, 'k')} kcal`, 'ys'], ['Fındık', `${besin('findik', 100, 'k')} kcal`, 'yt']]), 'Nokta: 100 gramdaki kalori', 'Yeşil 100 g’da 100 kcal’ye kadar, sarı 240’a kadar, turuncu daha fazlası.'),
      v(C.liste([['Yeşil', '≤ 100 kcal', 'yy'], ['Sarı', '101–240 kcal', 'ys'], ['Turuncu', '> 240 kcal', 'yt']]), 'Yeşilden bol, turuncudan ölçülü', 'Yeşiller az kaloriyle doyurur. Turuncular da yenir; porsiyonu küçük tut.', { kucuk: 'İçeceklerde eşik daha düşük: 20 ve 60 kcal.' }),
    ],
    // Sıra 10: makrolar için tek (?) → üç terimin ilk kartı (kartlar o terimlerden okunur; ayrı metin yok)
    get makro() { return [this.protein[0], this.karbonhidrat[0], this.yag[0]]; },
    // K8 metin diyeti: ekranlardan taşınan açıklamalar
    yolculuk: (() => {
      const th = tahmin();
      const ay = (d) => `${tarihYaz(anahtar(d), true)} ${d.getFullYear()}`;
      const k = th?.tarih
        ? [v(C.projeksiyon(th.yol || null, b.p.hedefKilo, 'tahmini yol'), `Tahmini varış: ${ay(th.tarih)}`, 'Hedefini her hafta güncellersek bu tarih civarında varırsın. Kilo verdikçe hız doğal olarak yavaşlar.'),
          v(C.tarihSeridi([['%90', ay(th.iyimser), 'i'], ['plan', ay(th.tarih), 'v'], ['%110', th.kotumser ? ay(th.kotumser) : 'daha geç', 'm']]), 'Ne kadar yediğine göre değişir', 'Hedefinin biraz altında kalırsan erken, biraz üstünde kalırsan geç varırsın.', { kucuk: `Hedefe vardığında bakım kalorin ≈ ${sayi(th.bakim)} kcal.` })]
        : [v(C.grafik('dusus'), 'Tahmini varış tarihi', 'Hedef kilon ve tartılarınla varış tarihini hesaplarız. Kilo verdikçe hız doğal olarak yavaşlar.')];
      return [...k,
        v(C.ilkHaftalar(), 'İlk haftalar su oynar', 'İlk haftaların hızlı düşüşünün çoğu su ve glikojen. Tek tartıya değil, trend çizgisine bak.'),
        v(C.yuzdeCetvel(b.basKilo), '%5–10 bile çok değerli', 'Başlangıç kilonun %5–10’unu vermek tansiyon, kan şekeri ve eklem ağrısında ölçülebilir iyileşme sağlayabilir.')];
    })(),
    denge: [
      v(C.dengeSutun(b.dun?.alinan ?? null, b.dun?.harcanan ?? null), 'Alınan ile harcanan farkı', 'Dün yediğin ile vücudunun harcadığı arasındaki fark. Eksi sayı açık demek; kilo verdirir.'),
      v(C.dengeSeridi(b.dun ? b.dun.alinan - b.dun.harcanan : null, -b.acik), 'Sol taraf açık, sağ taraf fazla', `Şeritteki üçgen planındaki açık: günde ~${sayi(b.acik)} kcal. Bir günlük fazla planı bozmaz.`),
    ],
    seker: [
      v(C.cay(2), 'Çaydan gelen şeker', `Bugün ekranındaki çay ve şeker sayaçlarından hesaplanır. Bir küp şeker yaklaşık ${ondalik(SAYAC.sekerKupG)} g.`),
      v(C.sekerHafta(b.seker7, 25), 'DSÖ: günde 25 g’ın altı', 'Dünya Sağlık Örgütü eklenen şekeri günde 25 g’ın altında önerir. Kesikli çizgi bu sınır.'),
    ],
    suhedef: [
      v(suRef ? C.denklem([`${sayi(suRef)} kg`, 'hedefe yakın kilo'], '×', ['35 ml', 'kilo başına'], [`${ondalik(b.su / 1000)} L`, b.p.suHedef ? 'senin yazdığın hedef' : 'günlük hedefin (2–3,5 L)'], { renk: 'sd' }) : C.sayiKart('35 ml', 'kilogram başına'), 'Kilona göre hesaplanır', 'Boş bırakırsan hedefe yakın kilona göre 35 ml/kg hesaplanır; 2 ile 3,5 L arasında kalır.'),
      v(C.ikiBardak(['normal gün', b.su], ['30 dk yürüyüşle', b.su + 350]), 'Hareket ettiğin gün artar', 'Yürüyüş ya da antrenman yazdığın günlerde hedef biraz yükselir. Böbrek ya da kalp hastalığın varsa hedefi doktorunla belirle.'),
    ],
    adimhedef: [
      // Sıra 9 / P1-5: program sürerken hedef programdan (ilk hafta + 1.000/hafta), Bugün'deki kutuyla aynı
      b.adim7?.program ? v(C.adimHedef(b.adim7, ADIM.artis), 'Hedef programla artar', 'Program sürerken hedefin ilk haftanın ortalamasından başlar, her hafta 1.000 adım artar.')
      : b.adim7 && Math.abs(b.adim7.hedef - b.adim7.ortalama) < 200
        ? v(C.adimHedef(b.adim7, ADIM.artis), 'Hedefin ortalamana yakın', 'Ortalaman hedefe ulaştı. Bu tempoyu korumak yeterli.')
        : v(C.adimHedef(b.adim7, ADIM.artis), 'Hedef ortalamandan biraz fazla', 'Adım hedefin son haftanın ortalamasından biraz fazlası. Küçük artışlar kalıcı olur.'),
      v(C.haftaSimge(['i', 'i', 'i', '', '', '', ''], 'izIc', '3 gün kayıt'), 'Üç gün kayıttan sonra sana göre', 'İlk günlerde hedef sabittir. Üç gün adım kaydından sonra senin temponla ayarlanır.', { eylem: E.adim() }),
    ],
    vucutyagi: [
      v(C.siluetOlcu(b.cins === 'k' ? [['boyun', 38], ['bel', 72], ['kalça', 102]] : [['boyun', 38], ['karın', 84]]), 'ABD Donanması formülü', `Vücut yağını ${b.cins === 'k' ? 'boyun, bel ve kalça' : 'boyun ve karın'} ölçülerinden hesaplar. ±3–4 puan sapabilir; değişimi izlemek için idealdir.`),
      v(C.sutunlar([{ ad: 'yağ kütlesi', h: 0.5, h0: 0.78, renk: 'y', ust: '↓' }, { ad: 'yağsız kütle', h: 0.86, renk: 's', ust: '=' }]), 'Yağsız kütle korunuyorsa iyi', 'Yağsız kütlenin korunması, verdiğin kilonun yağdan gittiğini gösterir.'),
    ],
    foto: [
      v(C.fotoPozlar(), 'Ayna tartıdan çok şey söyler', 'Tartı durduğunda en güçlü motivasyon aynadaki değişimdir. İki haftada bir ön, yan ve arkadan çek.'),
      v(C.fotoHizala(), 'Aynı poz, yalnız bu telefonda', 'Önceki fotoğraf kamerada yarı saydam görünür, aynı pozu yakalarsın. Fotoğraflar hiçbir yere gönderilmez.'),
    ],
    kuvvet: [
      v(C.hareketler(b.kuvvetHareket, hareketFoto), `Kasını korumak için ${b.kuvvetHareket.length} hareket`, `Ekipmansız, eklem dostu ${b.kuvvetHareket.length} hareket. Kilo verirken kasını korur.`),
      kuvvetSeyriKarti(b.kuvvetSeyri),
    ],
    tibbi: [
      v(C.kalkan('arti', 'tanı ve tedavi doktorunda'), 'Kiloa tıbbi bir cihaz değildir', 'Tanı koymaz. Hesaplamalar bilimsel formüllere dayanan tahminlerdir.'),
      v(C.doktor(), 'Doktorunla birlikte planla', 'Kronik hastalığın, hamileliğin ya da düzenli ilacın varsa beslenme değişikliğini doktorunla planla.'),
    ],
    belboy: [
      v(C.siluetOlcu([['bel', 76]], { boyOk: true }), 'Belin, boyunun yarısından ince olmalı', 'Bel çevreni boyuna böl: 0,5’in altı sağlıklı sayılır.'),
      v(C.oranGosterge(b.belBoy), 'Kalp ve şeker riskinin göstergesi', 'Karın yağını gösterdiği için riski BKİ’den daha iyi tahmin edebilir.', { eylem: E.olcu('Belimi ölç', 'bel') }),
    ],
  };
}

// Yağ ve yağsız kütle (kg), Ölçüm'deki yağ oranıyla aynı hesap (calc.js yagDurumu)
function yagKutleleri(b) {
  const F = yagDurumu(b.p).F, L = Math.max(0, b.kilo - F), m = Math.max(F, L, 1);
  return C.sutunlar([{ ad: 'yağ kütlesi', h: F / m, renk: 'y', ust: `${kg(F)} kg` }, { ad: 'yağsız kütle', h: L / m, renk: 's', ust: `${kg(L)} kg` }]);
}

// ---------- Program görevleri: "Nasıl?" adım adım (her adımın kendi çizimi)
function gorev(b) {
  const adimlar = (liste, son) => liste.map(([baslik, metin, gorsel], n) => ({ gorsel: gorsel || C.numara(n + 1, liste.length), baslik, metin, ...(n === liste.length - 1 && son ? { eylem: son } : {}) }));
  const kup = SEKER_KUP(), gunluk = besin('seker', 8 * 2 * SAYAC.sekerKupG, 'k'), yarim = Math.round(gunluk / 2), ayKg = Math.round(((yarim * 30) / b.kgEnerji) * 10) / 10;
  return {
    tarti: adimlar([['Önce tuvalet', 'Sabah kalkınca önce tuvalete git, sonra tartıl.', C.sabahSirasi(1)], ['Aç karnına, aynı kıyafetle', 'Kahvaltıdan önce, hep aynı kıyafetle tartıl.', C.kiyafetAc()],
      ['Aynı tartı, sert zemin', 'Tartıyı halıya değil düz, sert zemine koy.', C.zeminKarsilastir()], ['Sayıyı yaz', 'Düne göre artması normal; Kiloa günlük sayıya değil trende bakar.', C.tartiGiris(b.sonTarti?.kg ?? null, b.sonTarti?.fark ?? null)]], E.tarti()),
    yaz: adimlar([['Her öğünü yaz', 'Kahvaltı, öğle ve akşamı en az birer kalemle yaz.', C.ogunListesi(b.ogunDolu)], ['Yemekten hemen sonra', 'Hemen yazmak unutmayı önler.', C.tabakTelefon()],
      ['Bulamazsan en yakını seç', 'Yaklaşık doğru, hiç yazmamaktan iyidir.', C.aramaKutusu('ev köftesi', ['Izgara köfte', 'Sulu köfte', 'Tavuk köfte'], 0)]], E.yemek()),
    tamam: adimlar([['Öğünler ekranına git', 'İlk kartta “Günü tamamla” düğmesi var.', C.telefonEkran('ogunler')], ['Dokun ve günü kapat', 'Bu, o günün eksiksiz yazıldığını söyler.', C.dugmeMock('Günü tamamla')],
      b.kayit ? ['Özetin buradan çıkar', 'Haftanın özeti ve doktor raporu tamamlanmış günlerden hesaplanır.', C.gunNoktalari(b.tamam28)]
        : ['Gerçek harcaman buradan çıkar', 'Harcaman yalnızca tamamlanmış günlerden hesaplanır.', C.gunNoktalari(b.tamam28)]], { ad: 'Öğünlere git', calistir: () => { location.hash = '#/ogunler'; } }),
    hedef: adimlar([b.kayit ? ['Halka bugün yediğin', `Harcaman ≈${sayi(b.tdee)} kcal. Bu dönemde kilo vermeye yönelik hedef yok.`, C.halka(b.hedef ? Math.min(1, b.yenen / b.hedef) : 0, 'v', `${sayi(b.yenen)} kcal`, 'yedin')]
      : b.ogrenme
      ? ['Halka bugün yediğin', `1. hafta: sadece yaz. 2. haftadan hedefin ≈${sayi(b.hedef)} kcal.`, C.halka(b.hedef ? Math.min(1, b.yenen / b.hedef) : 0, 'v', `${sayi(b.yenen)} kcal`, 'yedin')]
      : ['Halka senin bütçen', `Bugünkü hedefin ${sayi(b.hedefBugun)} kcal.`, C.halka(b.hedefBugun ? (b.hedefBugun - b.kalanK) / b.hedefBugun : 0, 'v', `${sayi(b.kalanK)} kcal`, 'kaldı')],
      b.ogrenme || b.kayit ? ['Akşamı da yaz', 'Akşam yemeğini de yazınca gün tam olur.', C.ogunListesi(b.ogunDolu, { vurgu: 'aksam' })] : ['Akşama kadar taşırma', 'Akşam yemeğini kalana göre seç.', C.kalanCubuk(b.yenen, b.hedefBugun)],
      ['Gün sonunda tamamla', '“Günü tamamla” deyince görev kendiliğinden işaretlenir.', b.kayit ? C.tik() : C.gorevSatiri('Kalori bütçesi')]], E.yemek()),
    protein: adimlar([['Her öğüne avuç içi kadar', 'Yumurta, tavuk, balık, köfte, süzme yoğurt, lor, baklagil.', C.el('avuc-ici')],
      ['Ne kadar protein?', `100 g tavuk ~${PROTEIN().tavuk} g, 1 kase süzme yoğurt ~${PROTEIN().suzme} g, bir yumurta ~${PROTEIN().yumurta} g.`, C.cubuklar([['Tavuk 100 g', PROTEIN().tavuk, 'pr'], ['Süzme yoğurt', PROTEIN().suzme, 'pr'], ['Yumurta', PROTEIN().yumurta, 'pr']], ' g')],
      [`Hedefin: ${sayi(b.protein)} g`, `En az %80’i, yani ${sayi(Math.round(b.protein * 0.8))} g yeter.`, C.proteinMezura(b.bugunP, b.protein, { yuzde80: true })]], E.yemek('Protein ekle')),
    su: adimlar([['Her öğünle bir bardak', 'Öğünlerde bir bardak, aralarda iki saatte bir bardak.', C.suGunu(b.su)], ['Yanında şişe taşı', 'Görünürde duran su daha çok içilir.', C.sise()],
      ['Hepsini birden içme', `Gün içine yay: hedefin ${sayi(b.su)} ml.`, C.bardak(b.suBugun, b.su)]]),
    olcu: adimlar([['Terzi mezurası ya da ip', 'Mezura yoksa ip ya da şarj kablosu, sonra metreyle oku.', C.mezura('mezura, ip ya da kablo')],
      ['Ayna karşısında, sabah', 'Aç karnına, aynada mezuranın düz durduğunu gör.', C.resim(yakin(b.cins, 'bel', 'dogru'), 'Bel ölçümü')],
      ['4 bölge: boyun, bel, karın, kalça', 'Her bölgenin kartı nereden ölçüleceğini resimle gösterir.', C.resim(yakin(b.cins, 'kalca', 'dogru'), 'Kalça ölçümü')]], E.vucut('Ölçü günü')),
    ozet: adimlar([['Kaç gün yazdın?', 'Özet haftanı tek ekranda gösterir.', C.haftaSimge(['i', 'i', 'i', '', 'i', 'i', 'v'], 'kalemIc')], ['Ortalama ve yön', 'Ne kadar yediğin ve kilonun hangi yöne gittiği.', C.ozetIkili()],
      ['Tek bir öneri', 'Bir sonraki hafta için yalnızca bir şeye odaklan.', C.hedefTahta()]]),
    antrenman: adimlar([['Sandalye, duvar, basamak', 'Ekipman yok; su şişeli bir çanta yeter.', C.ekipman()], ['Ekran adım adım yönlendirir', `${b.kuvvetHareket.length} hareket, setler arası dinlenmeyi sayar.`, C.kronometre(20, `${b.kuvvetHareket.length} hareket`)],
      ['Ağrı varsa kolay alternatif', 'Her hareketin daha kolay bir hâli var.', C.ikiHareket(['duvar-sinav', 'kolay: duvarda'], ['tezgah-sinav', 'daha zor: tezgâhta'], hareketFoto)], ['Amaç: kası korumak', 'Antrenman kalori hedefini artırmaz; kilo verirken kası korur.', C.kas()]], E.antrenman()),
    adim: adimlar([['Telefonundaki adımına bak', 'Akşam sağlık uygulamandaki adımı buraya yaz.', C.telefonEkran('adim', { sayi1: b.adimBugun ? sayi(b.adimBugun) : '', metin: b.adimBugun ? 'bugünkü adımın' : 'sağlık uygulaman' })], ['Health Connect bağlıysa otomatik', 'Saat ya da telefon adımı kendiliğinden gelir.', C.saatTelefon(b.adimBugun ? sayi(b.adimBugun) : '—')],
      ['Hava uygun değilse evde', 'Koridorda tempolu yürü, yerinde yürü, merdiven in-çık.', C.merdiven()]], E.adim()),
    yuruyus: adimlar([['Konuşabileceğin hızda', 'Konuşabilir ama şarkı söyleyemezsin: doğru tempo bu.', C.konusma('Konuşabiliyorum,|şarkı söyleyemem')], ['Bölebilirsin', 'Üç kez 10 dakika da sayılır.', C.parcaliSure(3, 10)],
      ['Hareket ekle’den yaz', 'Kiloa kaç kalori yaktığını hesaplar.', C.hareketEkle(30, yuruyus30(b))]], E.hareket()),
    gizli: adimlar([['Salata yağını yaz', `Bir yemek kaşığı yağ ~${YAG_KASIK()} kcal.`, C.kasik(1, `~${YAG_KASIK()} kcal`)], ['Çaydaki şekeri yaz', `Bir küp şeker ~${kup} kcal; çay sayacına işaretle.`, C.cay(2)],
      ['Ekmeği yaz', `Bir dilim ekmek ~${EKMEK()} kcal. Pişirme yağı ev yemeklerine zaten dahil.`, C.ekmek(2)]], E.yemek()),
    sivi: adimlar([['Şekerli içecek yok', 'Kola, meyve suyu, şekerli çay bugün yok.', C.icecekSec([['kola', 'Kola', `${KOLA()} kcal`], ['meyvesuyu', 'Meyve suyu', `${besin('meyve-suyu', 200, 'k')} kcal`], ['cay', 'Şekerli çay', `${besin('cay-sekerli', 100, 'k')} kcal`]], { cizik: true })],
      ['Yerine ne?', 'Su, soda, sade çay ya da kahve, ayran, zero içecek.', C.icecekSec([['su', 'Su', ''], ['soda', 'Soda', ''], ['ayran', 'Ayran', ''], ['kahve', 'Sade kahve', '']])], ['Gün sonunda işaretlenir', '“Günü tamamla” deyince kayıtlarına bakılır.', C.gorevSatiri('Şekerli içecek yok')]]),
    cayseker: adimlar([['Her bardağı işaretle', 'Bugün ekranındaki çay sayacına her bardağı ve şekeri işaretle.', C.cay(2)],
      ['Ortalamanın yarısı', 'Geçmiş yoksa: iki bardağa en fazla bir küp.', C.cay(1)], [`Ayda ~${ondalik(ayKg)} kg`, `8 çay × 2 şeker ≈ ${sayi(Math.round(gunluk / 10) * 10)} kcal; yarıya indirmek ayda ~${ondalik(ayKg)} kg yağ eder.`, C.denklem([`−${sayi(yarim)} kcal`, 'her gün'], '×', ['30 gün', 'bir ay'], [`≈${ondalik(ayKg)} kg`, 'yağ'], { renk: 'i' })]]),
    ekmek: adimlar([['Baştan karar ver', 'Kaç dilim yiyeceğine öğünden önce karar ver.', C.ekmek(2, '2 dilim')], ['Sepeti masada bırakma', 'Dilimleri tabağına al, sepeti kaldır.', C.ekmekSepeti(3, 3 * EKMEK())],
      ['Tam buğday ya da çavdar', 'Daha çok lif taşır, daha uzun tok tutar.', C.porsiyonlar([{ ik: 'tamekmek', ad: 'tam buğday', deger: `${besin('tam-bugday-ekmek', 100, 'l')} g lif` }, { ik: 'ekmek', ad: 'beyaz ekmek', deger: `${besin('beyaz-ekmek', 100, 'l')} g lif` }], { renk: 'i', alt: '100 g’da lif' })]]),
    plan: adimlar([['Öğleden akşamı seç', 'Öğünler ekranında “Kalan kalori için öneriler”e bak.', C.telefonEkran('oneri', { satirlar: [['Çorba', `${besin('mercimek-corbasi', por('mercimek-corbasi'), 'k')}`], ['Köfte', `${besin('izgara-kofte', por('izgara-kofte', 1), 'k')}`], ['Brokoli', `${besin('brokoli', por('brokoli'), 'k')}`]] })], ['Acıkınca rastgele yeme', 'Önceden seçmek, aç karnına karar vermeyi önler.', C.planZaman()]], E.yemek('Önerilere bak')),
    kural: adimlar([['Kendine tek bir kural koy', 'Örnek: “Akşam 21’den sonra yemem.”', C.saat(21, 0, '21:00 sonrası', { dilim: [21, 24] })], ['Başka örnekler', '“Kola yerine soda”, “Ekmek en fazla iki dilim”, “Önce salata”.', C.notlar(['Kola yerine|soda', 'Ekmek en çok|2 dilim', 'Önce|salata'])],
      ['Kendi kuralın daha uzun yaşar', 'Dışarıdan gelen kurala göre daha kolay sürdürülür.', C.surdurme()]]),
    checkup: adimlar([['Aile hekiminden iste', 'Açlık şekeri, HbA1c, kolesterol ve ALT.', C.tahlilKagidi([['Açlık şekeri', null], ['HbA1c', null], ['Kolesterol', null], ['ALT', null]])], ['Sonuçları yaz', 'Ölçüm > Sağlık > Kan tahlili’ne gir.', C.telefonEkran('form', { metin: 'Kan tahlili' })],
      ['Üç ay sonra tekrarla', 'Kilo verdikçe değerlerin nasıl düzeldiğini rakamla görürsün.', C.aylarSeridi([[0, 'şimdi'], [3, '3. ay']])]]),
    hazirlik: adimlar([['Baklagili haşla', 'Kavanozda buzdolabında 4–5 gün dayanır.', C.kavanozlar()], ['Tavuğu marine et, yumurta haşla', '6–8 yumurta haşla, sebzeleri yıkayıp doğra.', C.hazirlikKaplari(['tavuk', 'yumurta', 'brokoli'])],
      ['Hafta içi 15 dakika', 'Akşam yemeği hızlanır, dışarıdan söyleme isteği azalır.', C.kronometre(15, 'hazırlıklı akşam')]], E.menu()),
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
  const adimlar = (liste) => liste.map(([baslik, metin, gorsel, kucuk], n) => ({ gorsel: gorsel || C.numara(n + 1, liste.length), baslik, metin, ...(kucuk ? { kucuk } : {}) }));
  const nasil = (id) => FORM.find((f) => f.id === id).nasil;
  const ts = b.tansiyonSon, u = b.uykular.at(-1);
  const tahlil = b.tahlilSon || {};
  const td = (v) => (v != null && v !== '' ? ondalik(+v) : null);
  return {
    nabiz: adimlar([['Sabah, yataktan kalkmadan', 'Uyanınca, yataktan kalkmadan ölç.', C.yatakUyanis()],
      ['30 saniye say, 2 ile çarp', 'Bileğinden ya da boynundan atışları 30 saniye say, sonra 2 ile çarp.', C.bilekNabiz()],
      ['Düşmesi iyiye işaret', 'Kilo verdikçe ve yürüdükçe genelde düşer; kondisyonun iyileştiğinin güzel bir göstergesi.', C.degerCizgisi(b.nabizlar, { birim: 'atım', alt: 'son ölçümlerin' })]]),
    tansiyon: adimlar([['Sabah, kahvaltıdan önce', '5 dakika oturup dinlen, sonra ölç.', C.oturDinlen(hareketFoto, 5), tansiyonSikligi()],
      ['Kol kalp hizasında', 'Ayakların yerde olsun; ölçerken konuşma.', C.kolBandi(ts?.buyuk ?? null, ts?.kucuk ?? null)],
      ['İki kez ölç, ortalamayı yaz', '1 dakika arayla iki kez ölç, ortalamasını yaz.', C.ikiOlcum()]]),
    uyku: adimlar([['Yatış ve kalkış saatini yaz', 'Dün gece ne zaman yattın, bu sabah ne zaman kalktın? Süreyi Kiloa hesaplar.', u ? C.geceYayi(u.yatis, u.kalkis) : C.geceYayi('23:30', '07:00', { ornek: true })],
      ['Saatin varsa kendiliğinden gelir', 'Saat yatışı yanlış algıladıysa saatleri düzeltip kaydet; senin girdiğin geçerli olur.', C.akilliSaat(u ? `${ondalik(u.saat)} sa` : '7 sa', u ? 'son gece' : 'örnek', { alt: 'saat uykuyu kendisi yazar' }), 'Örneğin kanepede uyuklamayı uyku sanabilir.'],
      ['Kısa uyku iştahı artırabilir', '6 saatin altındaki uyku ertesi gün iştahı artırabilir.', C.uykuCubuklari(b.uykular, { bant: [7, 9] })]]),
    tahlil: adimlar([['Aile hekiminden iste', 'Açlık şekeri, HbA1c, kolesterol, trigliserit ve ALT.', C.tahlilKagidi([['Açlık şekeri', td(tahlil.aclikSeker)], ['HbA1c', td(tahlil.hba1c)], ['LDL', td(tahlil.ldl)], ['ALT', td(tahlil.alt)]])],
      ['Başlangıçta ve 3 ayda bir', 'Kilo verdikçe değerlerin nasıl düzeldiğini rakamla görürsün.', C.aylarSeridi([[0, 'başlangıç'], [3, '3. ay'], [6, '6. ay']])],
      ['Sonuçları yaz', 'Kâğıttaki değerleri gir. Boş bıraktıkların kaydedilmez.', C.telefonEkran('form', { metin: 'Kan tahlili' })]]),
    form: adimlar([['Ayda bir, 5 dakika', 'Tartı yavaşladığında seni tutacak olan bu rakamlar. Yapamadıklarını boş bırak.', C.kronometre(5, 'ayda bir'), 'Daha çok kalkıyor, daha hızlı yürüyor, daha rahat merdiven çıkıyorsun.'],
      ['Otur-kalk ve merdiven', nasil('oturKalk'), C.ikiHareket(['otur-kalk', '30 sn otur, kalk'], ['basamak', 'merdiven'], hareketFoto), `Kat: ${nasil('kat').toLocaleLowerCase('tr')}`],
      ['Yürüyüş, pantolon ve kemer', nasil('yuruyusDk'), C.kemer(), 'Rahat giydiğin pantolon bedenini ve kemeri kaçıncı delikten taktığını yaz; delik içe doğru arttıkça incelirsin.']]),
  };
}

// ---------- Vücut: genel ölçü kuralları ve bölge bölge (3B mankenin yakın çekimleriyle)
function olcumGenel(b) {
  const g = OLCUM_GENEL;
  return [
    { gorsel: C.resim(yakin(b.cins, 'bel', 'dogru'), 'Bel ölçümü'), baslik: 'Sabah, aç karnına', metin: g[0] },
    { gorsel: C.resim(yakin(b.cins, 'boyun', 'dogru'), 'Boyun ölçümü'), baslik: 'Esnemeyen mezura, bastırmadan', metin: g[1], kucuk: g[2] },
    { gorsel: C.resim(yakin(b.cins, 'kalca', 'dogru'), 'Kalça ölçümü'), baslik: 'Yere paralel', metin: g[3] },
    { gorsel: C.resim(yakin(b.cins, 'karin', 'dogru'), 'Karın ölçümü'), baslik: 'İki kez ölç, ortalamasını yaz', metin: g[4], kucuk: g[5], eylem: { ad: 'Ölçü gününe başla', calistir: () => import('./views/vucut.js').then((m) => m.bolgeAc(m.TEMEL_BOLGELER[0], { sirali: true, liste: m.TEMEL_BOLGELER })) } },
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
    { gorsel: medya(bedenMedya('pantolonBel', tema, '-durus.jpg'), 'Önden ayakta duruş'), baslik: 'Duruş', metin: 'Ayakta, ayaklar kalça genişliğinde, karın serbest. Aynanın karşısında dur.' },
    { gorsel: bedenKlipHtml('pantolonBel', { etiket: 'Pantolon beli nasıl ölçülür', sinif: 'hk-klip', tema }), baslik: 'Mezura yolu', metin: 'Pantolonunun, kemerinin oturduğu yerden ölç. Önde hafif aşağı iner.' },
    { gorsel: medya(bedenMedya('pantolonBel', tema, '-oku.jpg'), 'Mezuranın 0 ucu 98 çizgisinin üstünde'), baslik: 'Oku', metin: 'Mezura tene değsin; altına bir parmak sığsın, iki parmak sığmasın.', kucuk: 'İki kez ölç, ortalamayı alırız.' },
    { gorsel: medya(klipYolu(b.cins, 'bel', tema, 'webp'), 'Doğal bel, başka bir ölçü'), seviye: 'dikkat', ust: 'Sık hata', baslik: 'Doğal belden ölçme', metin: 'Doğal bel (en ince yer) başka bir ölçü. Karnını içeri çekme.' },
    { gorsel: medya(bedenMedya('pantolonBel', tema, '-sonuc.jpg'), 'Pantolon belinde mezura', cip), baslik: 'Neye yarar?', metin: sonuc,
      ...(eylem ? { eylem: E.olcu(`${r.ad} ölç`, r.id) } : {}) },
  ];
}
// "Neden önemli?" çizimi bölgenin gerekçesini gösterir: yağ formülündeki yeri, bel/boy riski ya da kişinin o bölgedeki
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
function bolgeHikayesi(r, b, { eylem = true } = {}) {
  if (r.id === 'pantolonBel') return pantolonBeliKartlari(r, b, { eylem });
  const res = (hal, alt) => (r.giyim ? C.mezura(r.ad.toLocaleLowerCase('tr')) : C.resim(yakin(b.cins, r.id, hal), alt));
  // Sıra 17: gövde klibi (erkek manken; yüklenemezse yakın çekim yerine geçer), yoksa eski temel klip ya da yakın çekim
  const ilk = !r.giyim && bedenKlipVar(r.id, b.cins)
    ? bedenKlipHtml(r.id, { etiket: `${r.ad} nasıl ölçülür`, sinif: 'hk-klip', yedek: yakin(b.cins, r.id, 'dogru') })
    : !r.giyim && KLIPLI.includes(r.id) ? klipHtml(b.cins, r.id, { etiket: `${r.ad} nasıl ölçülür`, sinif: 'hk-klip' }) : res('dogru', `${r.ad} doğru ölçüm`);
  const k = [{ gorsel: ilk, baslik: `${r.ad}: doğru yer`, metin: r.adimlar[1] || r.adimlar[0] }];
  k.push({ gorsel: res('dogru', `${r.ad} duruş`), baslik: 'Duruş ve mezura', metin: r.adimlar[0], ...(r.adimlar[2] ? { kucuk: r.adimlar[2] } : {}) });
  if (r.adimlar[3]) k.push({ gorsel: res('dogru', `${r.ad} ölçüm`), baslik: 'Son adım', metin: r.adimlar[3] });
  k.push({ gorsel: res('yanlis', `${r.ad} yanlış ölçüm`), baslik: 'Sık yapılan hata', metin: r.hata });
  if (r.id === 'bel' && !r.giyim) k.push({ gorsel: res('yanlis2', 'Karın içe çekilmiş'), baslik: 'Nefesini tutma', metin: 'Karnı içe çekmek ölçüyü olduğundan küçük gösterir. Normal nefes ver, sonra ölç.' });
  k.push({ gorsel: bolgeNedenCizim(r, b), baslik: 'Neden önemli?', metin: r.neden || r.onem, ...(eylem ? { eylem: E.olcu(`${r.ad} ölç`, r.id) } : {}) });
  // İç bacak (giyim ölçüsü, manken yok): her kartın kendi çizimi (doğru yer, duruş, hata, neden)
  if (r.id === 'icBacak') k.forEach((c, i) => { c.gorsel = C.icBacakCizim(i); });
  return k.slice(0, 5);
}

// ---------- Kurulum: "Nasıl hesapladık?" (kullanıcının kendi sayıları)
function kurulumHesap(b) {
  // Sıra 0: kayıt modunda (hamilelik / emzirme) hedef, açık ve kayıp yok; harcama formülden, protein kilodan
  if (b.kayit) return [
    { gorsel: C.enerjiYigini(b.bmr, b.tdee, { vurgu: 'dinlenme' }), baslik: `Dinlenme harcaman: ${sayi(b.bmr)} kcal`, metin: 'Hiç kıpırdamasan da vücudun günde bu kadar yakar. Yaşın, boyun, kilon ve cinsiyetinden.' },
    { gorsel: C.enerjiYigini(b.bmr, b.tdee), baslik: `Günlük harcaman: ${sayi(b.tdee)} kcal`, metin: 'Hareket düzeyinle çarptık. Bu dönemde ihtiyacın değişir; doktorunla konuş.' },
    { gorsel: C.kalp(), baslik: 'Kilo verme hedefi yok', metin: `${KAYIT.cumle} Kiloa yalnızca kayıt tutar.`, kucuk: `Protein ${sayi(b.protein)} g: kilona göre kg başına 1,6 g, en çok BKİ 27 kilosuna göre.` },
  ];
  return [
    { gorsel: C.enerjiYigini(b.bmr, b.tdee, { vurgu: 'dinlenme' }), baslik: `Dinlenme harcaman: ${sayi(b.bmr)} kcal`, metin: 'Hiç kıpırdamasan da vücudun günde bu kadar yakar. Yaşın, boyun, kilon ve cinsiyetinden.' },
    { gorsel: C.enerjiYigini(b.bmr, b.tdee), baslik: `Günlük harcaman: ${sayi(b.tdee)} kcal`, metin: 'Hareket düzeyinle çarptık. Birkaç hafta sonra tartından gerçek değeri ölçeriz.' },
    { gorsel: C.denklem([`${sayi(b.tdee)} kcal`, 'harcaman'], '−', [`${sayi(b.acik)} kcal`, 'açık'], [`${b.p.deneyim === 'var' ? '' : '≈'}${sayi(b.hedef)} kcal`, b.p.deneyim === 'var' ? 'günlük hedefin' : '2. haftadan']), baslik: b.p.deneyim === 'var' ? `Hedefin: ${sayi(b.hedef)} kcal` : `2. haftadan hedefin: ≈${sayi(b.hedef)} kcal`, metin: `Günde ~${sayi(b.acik)} kcal açıkla haftada ~${kg(b.haftalikKg)} kg verirsin. Güvenlik sınırları hep korunur.`,
      kucuk: b.p.saglik?.bobrek ? `Protein hedefin ${sayi(b.protein)} g: böbrek için hedef kilona göre kg başına 0,8 g.` : `Protein hedefin ${sayi(b.protein)} g: hedef kilona göre kg başına ${String(b.pl.proteinGKg ?? 1.6).replace('.', ',')} g${b.pl.proteinArtacak ? `, ${b.pl.proteinArtacak}. haftadan sonra artar` : ''}.` },
    // Y2: insülin / şeker düşürücü ilaç kullananda kalıcı uyarı kartı (açık ≤ %20 ve ≤ 500 kcal)
    ...(b.p.saglik?.insulin ? [{ gorsel: C.kalkan('arti', 'önce doktorunla konuş'), baslik: 'Şeker ilacı kullanıyorsan', metin: INSULIN_NOTU }] : []),
    { gorsel: C.ikiAsama(['formülle', `${sayi(b.tdee)} kcal`], ['tartınla', '?']), baslik: 'Sonra harcamanı tartından öğreniyoruz', metin: 'Tartın ve kayıtların her gün hesabı düzeltir; eksik yazdığın kalemleri de kendiliğinden telafi eder.', kucuk: 'İlk 2 haftanın düşüşü çoğunlukla su; o tartılar az ağırlık taşır.' },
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
    k.push({ gorsel: C.gunNoktalari(b.tamam28), baslik: 'Son 28 gününden ölçüldü',
      metin: `${u.tamamGun} tamamlanmış günde ortalama ${u.ortalama != null ? sayi(u.ortalama) : '—'} kcal yazdın${u.degisim != null ? `; su ayıklanmış kilon ${isr(u.degisim)} kg değişti` : ''}.` });
    k.push({ gorsel: C.cubuklar([['Formül', formul, 'p'], ['Ölçülen', Math.round(u.tdee), 'v']], ' kcal'), baslik: `Formülden ${sayi(Math.abs(fark))} kcal ${fark >= 0 ? 'yüksek' : 'düşük'}`,
      metin: 'Yazdığın kaloriye denk harcaman bu. Eksik yazdığın kalemler varsa Kiloa bunu kendiliğinden telafi eder.' });
  } else {
    k.push({ gorsel: C.ikiAsama(['formülle', `${sayi(formul)} kcal`], ['tartınla', '?']), baslik: 'Harcamanı tartından öğreniyoruz', metin: `Şimdilik formül: ${sayi(formul)} kcal. İlk 2 haftanın tartıları su yüzünden az ağırlık taşır.` });
  }
  k.push({ gorsel: C.guvenOlcegi(u?.guven ?? null), baslik: 'Öğrenmeyi hızlandırmak için', metin: 'Her gün tartıl ve günü tamamla. Güven orta olunca hedefin bu harcamaya göre ayarlanır.',
    eylem: { ad: 'Formül nasıl?', calistir: () => import('./hikaye.js').then((m) => m.hikayeAcId('kurulum-hesap')) } });
  return k;
}

// ---------- Hoş geldin (ilk açılış): ne (koç) → senin sayın → nasıl (yaz, tartıl) → güven
function hosgeldin(b) {
  return [
    { gorsel: C.kocGorev('Yediğini yaz'), baslik: 'Kiloa’ya hoş geldin', metin: 'Burada diyet listesi yok. Her gün küçük bir görev ve yanında bir koç var.' },
    b.kayit ? { gorsel: C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama), baslik: 'Burada sadece kayıt', metin: 'Bugün ekranı ne kadar yediğini gösterir. Bu dönemde kilo vermeye yönelik hedef yok.' }
    : b.ogrenme
      ? { gorsel: C.sayiKart(`≈${sayi(b.hedef)} kcal`, '2. haftadan günlük hedefin'), baslik: 'İlk hafta sadece yaz', metin: 'Bugün ekranı ne kadar yediğini gösterir. Günlük hedefin 2. haftada başlar.' }
      : { gorsel: C.sayiKart(`${sayi(b.hedefBugun)} kcal`, 'günlük bütçen'), baslik: 'Günlük yakıt bütçen', metin: 'Bugün ekranı ne kadar yediğini ve bütçenden ne kadar kaldığını gösterir.' },
    { gorsel: C.telefonEkran('liste', { satirlar: [['Yumurta', `${besin('haslanmis-yumurta', 50, 'k')}`], ['Peynir', `${besin('beyaz-peynir', 30, 'k')}`], ['Simit', `${besin('simit', por('simit'), 'k')}`]] }), baslik: 'Yaz, gerisini Kiloa hesaplar', metin: b.ogrenme || b.kayit ? 'Yediğini yazman yeter. Kalori ve protein kendiliğinden çıkar.' : 'Yediğini yazman yeter. Kalori, protein ve kalan bütçe kendiliğinden çıkar.' },
    { gorsel: C.tartiMezura(), baslik: 'Tartı ve mezura birlikte', metin: 'Haftada birkaç kez tartıl, iki haftada bir ölç. Kararı trend çizgisi verir.' },
    { gorsel: C.kalkan('kilit', 'yalnız bu telefonda'), baslik: 'Verilerin yalnızca telefonunda', metin: 'Hesap yok, bulut yok. Yedeği istediğin zaman kendin alırsın.', eylem: { ad: 'Başlayalım', calistir: () => {} } },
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
      { gorsel: b.tartilar ? C.tartiMini(b.tartilar, { alt: 'senin trendin' }) : C.grafik('dusus'), baslik: 'İlk ayın çok iyi geçti', metin: 'İlk 4 haftada başlangıç kilonun %2’sinden fazlasını verdin. Bu, uzun vadeli başarının en güçlü işaretlerinden biri.' },
      { gorsel: C.aliskanliklar([['tarti', 'tartı'], ['kalem', 'kayıt'], ['yumurta', 'protein']]), baslik: 'Aynı alışkanlıklarla devam', metin: 'Neyin işe yaradığını biliyorsun: tartı, kayıt, protein. Değiştirmeye gerek yok.' },
    ],
    'erken-dusuk': [
      { gorsel: C.beklenenGercek(), baslik: 'İlk ay beklenenden yavaş', metin: 'Bu çok sık olur ve senin suçun değil. Çoğu zaman fark kayıtta saklıdır.' },
      { gorsel: C.mutfakTartisi(150), baslik: 'Bu hafta: kayıt doğruluğu haftası', metin: 'Bir hafta porsiyonları tart, yağı kaşıkla say, içecekleri de yaz.' },
      { gorsel: C.kontrolListesi(['İçecekler yazıldı mı?', 'Yağ kaşıkla sayıldı mı?', 'Porsiyon tartıldı mı?']), baslik: 'Sonra hesap kendini düzeltir', metin: 'Kayıtlar netleşince Kiloa harcamanı daha doğru ölçer ve hedefini ona göre ayarlar.' },
    ],
    'uyku-kalori': [
      { gorsel: C.uykuCubuklari(b.uykular, { esik: 6.5 }), baslik: 'Az uyku iştahı artırabilir', metin: 'Son iki haftada gecede ortalama 6,5 saatten az uyudun. Kısa uyku açlık hissini artırabilir.' },
      { gorsel: C.okKaro(['+1 sa', 'uyku', 'gece'], ['−270 kcal', 'her gün', 'i']), baslik: 'Uykuyu uzatanlar daha az yedi', metin: 'Bir çalışmada uykusunu ~1 saat uzatanlar, başka bir şey değiştirmeden günde ~270 kcal daha az yedi.' },
      { gorsel: yatisOneri ? C.geceYayi(yatisOneri, kalkis, { alt: 'kalkışına göre öneri' }) : C.geceYayi('23:00', '06:30', { ornek: true }), baslik: 'Yatış saatini sabitle', metin: 'Kalkış saatinden 7,5 saat önce yatmayı dene. Yatmadan yarım saat önce ekranı bırak.' },
    ],
    'neden-mola': [
      { gorsel: C.donemSeridi([['açık', 3, 'i'], ['mola', 1.6, 'v2'], ['açık', 3, 'i']]), baslik: 'Mola, planın bir parçası', metin: '1–2 hafta harcaman kadar yemek kazandığını bozmaz. Bakım kalorisi kilo aldırmaz.', kucuk: 'İlk günler tartıda 0,5–1 kg su artışı normaldir.' },
      { gorsel: C.halka(1, 'i', `${sayi(b.tdee)} kcal`, 'mola hedefi = harcaman'), baslik: 'Hedef: harcaman kadar', metin: 'Molada hedefin bakım kalorisine çıkar. Protein ve tartı alışkanlığın aynı kalır.' },
      { gorsel: C.anahtarDugme('Mola', false, 'istersen aç, istersen kapat'), baslik: 'Tamamen isteğe bağlı', metin: 'Bazı araştırmalarda molalar sürdürmeyi kolaylaştırdı. Zorunlu değil; ihtiyaç duyarsan kullan.' },
    ],
    'zaman-kisitli': [
      { gorsel: C.orucPenceresi(b.orucPlan), baslik: 'Aralıklı oruç zayıflatır mı?', metin: 'Büyük bir çalışmada aynı kaloriyi yiyenlerde oruç, ek kilo kaybı sağlamadı.' },
      { gorsel: C.ayniToplam(b.hedef), baslik: 'Belirleyici olan toplam kalori', metin: 'Oruç öğün atlamanı kolaylaştırıyorsa kullan. Seni zorluyorsa bırakmakta sakınca yok.' },
      { gorsel: C.esitlik(['oruçlu gün', `${sayi(b.hedef)} kcal`], ['oruçsuz gün', `${sayi(b.hedef)} kcal`, 'v']), baslik: 'Bir tercih, kural değil', metin: 'Kiloa oruç saatini yalnızca takip eder. Hedefini ve hesabını değiştirmez.' },
    ],
    'neden-plato': [
      { gorsel: C.kiloHarcama(...platoKarsi), baslik: 'Kilo verdikçe harcaman düşer', metin: 'Daha hafif bir beden daha az yakar. Aynı yemek zamanla daha az açık bırakır.' },
      { gorsel: C.kontrolListesi(['Porsiyon büyüdü mü?', 'Yağ sayıldı mı?', 'Hafta sonu yazıldı mı?']), baslik: 'Küçük kaymalar birikir', metin: 'Porsiyon, yağ, hafta sonu: listedeki maddeleri tek tek kontrol et.' },
      { gorsel: sonKontrol?.onceki != null ? C.hedefDegisim(sonKontrol.onceki, sonKontrol.hedef) : C.guvenOlcegi(b.uyar?.guven ?? null), baslik: 'Kiloa harcamanı yeniden hesaplar', metin: 'Son haftalarının tartı ve kayıtlarıyla hedefini kendisi ayarlar.', kucuk: 'Kalori tabanı ve %30 açık sınırı hep korunur.' },
    ],
    'neden-yagsiz': [
      { gorsel: C.kas(), baslik: 'Kas da gidebilir', metin: 'Hızlı kilo verirken vücut kastan da yakabilir. Bu harcamanı düşürür.' },
      { gorsel: C.haftaSimge(['', 'v', '', '', 'v', '', ''], 'dambil', 'haftada en az 2 gün'), baslik: 'Protein ve kuvvet kası korur', metin: `Günde ${sayi(b.protein)} g protein ve haftada en az 2 ev antrenmanı.`, eylem: E.antrenman('Ev antrenmanı') },
      { gorsel: C.mezuraHata(), baslik: 'Ölçüm hatası da olabilir', metin: 'Mezura 1 cm şaşsa hesap değişir. İki hafta sonra yeniden ölç.' },
    ],
    'neden-bekci': [
      { gorsel: C.bantDisi(b.uyar?.ham && b.uyar?.formul ? b.uyar.ham / b.uyar.formul : null), baslik: 'Hesap formülden çok uzak çıktı', metin: 'Tartı ve kayıtların, harcamanın formülün 0,6–1,5 katı dışında olduğunu söylüyor. Bu çoğu zaman kayıtla ilgili.' },
      { gorsel: C.kontrolListesi(['İçecekler yazıldı mı?', 'Yağ, ekmek yazıldı mı?', 'Hafta sonu yazıldı mı?']), baslik: 'En sık kaçanlar', metin: 'İçecekler, tencereye giren yağ, ekmek, atıştırmalık ve hafta sonları. Bir hafta dikkatle yaz.' },
      { gorsel: C.kalkan('tik', 'hedef korunuyor'), baslik: 'Hedefin değişmedi', metin: 'Emin olana kadar formülle devam ediyoruz. Kayıtlar düzelince Kiloa kendiliğinden öğrenir.' },
    ],
    'yag-orani': [
      b.cins === 'k'
        ? { gorsel: C.liste([['Navy', 'boyun + bel + kalça + boy'], ['RFM', 'boy ÷ bel']]), baslik: 'Yağ oranı iki yöntemle', metin: 'Navy boyun, bel, kalça ve boyu; RFM boy ve beli kullanır. İkisinin ortalamasını alıyoruz.' }
        : { gorsel: C.liste([['Navy', 'boyun + karın + boy'], ['RFM', 'boy ÷ karın']]), baslik: 'Yağ oranı iki yöntemle', metin: 'Navy boyun, karın ve boyu; RFM boy ve karnı kullanır. İkisinin ortalamasını alıyoruz.' },
      { gorsel: yd.navy != null && yd.rfm != null ? C.cubuklar([['Navy', Math.round(yd.navy * 10) / 10, 'k'], ['RFM', Math.round(yd.rfm * 10) / 10, 'y'], [yd.ayrisma ? 'Kullanılan' : 'Ortalama', Math.round(yd.oran * 10) / 10, 'v']], ' %') : C.cubuklar([['Navy', 1, 'p'], ['RFM', 1, 'p']], ''), baslik: 'Ayrışırlarsa RFM', metin: 'İki sonuç 6 puandan fazla ayrışırsa RFM’yi kullanır ve ölçünü kontrol etmeni öneririz.' },
      { gorsel: yagKutleleri(b), baslik: 'Neden önemli?', metin: 'Yağ kütlen bir kilonun kaç kalori ettiğini belirler. Kilo verdikçe bu sayı değişir; hesabı ona göre güncelleriz.' },
    ],
    'neden-sicrama': [
      { gorsel: C.grafik('sicrama'), baslik: 'Bir günde 1 kg yağ alınmaz', metin: '1 kg yağ için ~7.700 kcal fazla gerekir. Bir günlük artış neredeyse hep su.' },
      { gorsel: C.suTutma(), baslik: 'Tuz ve karbonhidrat su tutar', metin: 'Tuzlu ya da bol hamurlu bir günden sonra tartı 1–2 kg artabilir.' },
      { gorsel: C.trend(), baslik: 'Trende bak, güne değil', metin: 'Birkaç gün içinde su gider, çizgi yoluna devam eder.' },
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
    'rehber-saat': { ad: 'Saat verilerini bağla', kartlar: [
      { gorsel: C.zincir(), baslik: 'Saatin verisi 3 adımda gelir', metin: 'Huawei Health doğrudan bağlanmıyor. Araya küçük bir köprü uygulaması giriyor.' },
      { gorsel: C.telefonEkran('magaza', { metin: 'Health Sync' }), baslik: 'Health Sync’i yükle', metin: 'Play Store’dan kur, Huawei hesabınla giriş yap.', kucuk: 'Deneme süresi var; sonra tek seferlik küçük bir ücret.', eylem: y('Play Store’da aç', 'healthSync') },
      { gorsel: C.kaynakHedef(), baslik: 'Kaynak Huawei, hedef Health Connect', metin: 'Health Sync’te kaynağa Huawei Health, hedefe Health Connect’i seç.', eylem: y('Health Sync’i aç', 'healthSync') },
      { gorsel: C.ayarlar(['Adım', 'Uyku', 'Nabız', 'Kilo']), baslik: 'Kiloa’ya izin ver', metin: 'Adım, uyku, nabız, kilo: hepsini aç. Kiloa sadece okur, kimseyle paylaşmaz.', eylem: y('Health Connect izinlerini aç', 'hcIzin') },
    ] },
    // 1202/ayar (Y8a): Bugün'deki adım kutusunun "!" işareti. Kurulum değil sorun giderme: yeniden dene, köprü, pil.
    'rehber-esitleme': { ad: 'Adımlar gelmiyorsa', kartlar: [
      { gorsel: C.zincir(), baslik: 'Adımların bir gündür gelmedi', metin: 'Health Connect ile son eşitleme 24 saatten eski. Çoğu zaman bir kez yeniden denemek yeter.',
        eylem: { ad: 'Şimdi eşitle', calistir: () => simdiEsitle() } },
      { gorsel: C.telefonEkran('magaza', { metin: 'Health Sync' }), baslik: 'Köprü uygulamasını aç', metin: 'Saatin Health Sync ile bağlıysa onu bir kez aç; bekleyen adımları o zaman gönderir.', eylem: y('Health Sync’i aç', 'healthSync') },
      { gorsel: C.ayarlar(['Kısıtlama yok', 'Optimize et', 'Kısıtla'], { secim: true }), baslik: 'Pil kısıtlamasını kaldır', metin: 'Pil optimizasyonu listesinde Kiloa’yı ve köprü uygulamasını “Kısıtlama yok” yap.', eylem: y('Pil ayarlarını aç', 'pil') },
    ] },
    'rehber-bildirim': { ad: 'Hatırlatıcılar', kartlar: [
      { gorsel: C.telefonEkran('bildirim', { metin: 'günde en fazla 3' }), baslik: 'Unutma, Kiloa hatırlatır', metin: 'Sabah tartı, öğün kaydı ve su için günde en fazla 3 kısa hatırlatma.' },
      { gorsel: C.ayarlar(['Bildirimler']), baslik: 'Bildirim iznini aç', metin: 'Ayarlarda Kiloa için bildirimleri açman yeterli.', eylem: y('Bildirim ayarlarını aç', 'bildirim') },
    ] },
    'rehber-kamera': { ad: 'Barkod okuyucu', kartlar: [
      { gorsel: C.telefonEkran('barkod', { metin: 'barkodu okut' }), baslik: 'Barkod için kamera gerekir', metin: 'Paketli ürünün barkodunu okutunca kalorisi kendiliğinden gelir.' },
      { gorsel: C.ayarlar(['Kamera']), baslik: 'Kamera iznini aç', metin: 'Ayarlar › İzinler › Kamera: “Uygulamayı kullanırken izin ver”.', eylem: y('Uygulama ayarlarını aç', 'kamera') },
    ] },
    // Z1a sesle yazma (APK): mikrofona ilk dokunuşta. Son kartın "İzin ver" düğmesini js/ses.js ekler (sonEylem).
    'rehber-mikrofon': { ad: 'Sesle yaz', kartlar: [
      { gorsel: C.sesListe([['Yumurta', '2 adet'], ['Simit', '1 adet'], ['Çay', '2 bardak']]), baslik: 'Söyle, Kiloa yazsın', metin: 'Mikrofona dokun, yediğini söyle: “2 yumurta, 1 simit, 2 çay”. Eklemeden önce listede görürsün.' },
      { gorsel: C.ayarlar(['Mikrofon']), baslik: 'Mikrofon izni gerekir', metin: 'Kiloa sesini kaydetmez. Çevrimdışı ses paketi yoksa ses, telefonun tanıma hizmetine (çoğunlukla Google) gönderilir.', kucuk: 'İzni Android ayarlarından kapatabilirsin.' },
    ] },
    'rehber-pil': { ad: 'Bildirimler gecikiyorsa', kartlar: [
      { gorsel: C.telefonEkran('gecikme', { metin: 'gecikmeli bildirim' }), baslik: 'Pil tasarrufu bildirimi bekletir', metin: 'Bazı telefonlar pil için uygulamaları uyutur; hatırlatma geç gelir.' },
      { gorsel: C.ayarlar(['Kısıtlama yok', 'Optimize et', 'Kısıtla'], { secim: true }), baslik: 'Kiloa için kısıtlamayı kaldır', metin: 'Pil optimizasyonu listesinde Kiloa’yı “Kısıtlama yok” yap.', eylem: y('Pil ayarlarını aç', 'pil') },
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
    { gorsel: gunAd ? C.gunKarti(gunAd.toLocaleUpperCase('tr').slice(0, 1) + gunAd.slice(1), v.enIyi.t.k, v.enIyi.t.p) : C.haftaSimge(['', '', '', '', '', '', ''], 'kalemIc', 'kayıt az'), baslik: gunAd ? `En iyi günün: ${gunAd}` : 'Her gün bir fırsat',
      metin: gunAd ? `${sayi(v.enIyi.t.k)} kcal ve ${sayi(v.enIyi.t.p)} g protein. O günü tekrarlamak kolay: aynı öğünleri yaz.` : 'Bu hafta kayıt az; bir gün tam yazmak bile çok şey öğretir.' },
    { gorsel: C.proteinMezura(Math.round(v.protein), pl.protein, { etiket: 'haftalık ortalama' }), baslik: `Protein ortalaman ${sayi(v.protein)} g`,
      metin: v.protein >= pl.protein * 0.9 ? 'Hedefine yakınsın; kasın korunuyor ve tok kalıyorsun.' : 'Her öğüne avuç içi kadar protein eklemek farkı kapatır.' },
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
    { gorsel: C.sayiKart(`≈${sayi(b.tdee)} kcal`, KAYIT.harcama), baslik: 'Senin sayıların', metin: `Günlük harcaman ≈${sayi(b.tdee)} kcal. ${KAYIT.cumle}`, kucuk: `Protein ${sayi(b.protein)} g, su ${kg(b.su / 1000)} litre.` },
    { gorsel: C.hafta(['v', '', '', '', '', '', ''], '1. hafta'), baslik: 'İlk hafta: sadece yaz', metin: 'Ne yediğini yaz; istersen haftada bir tartıl. Kiloa kayıtlarını bir arada tutar.' },
    { gorsel: C.kalp(), baslik: KAYIT.baslik, metin: KAYIT.not },
  ];
  const yol = p.hedefKilo && p.kilo > p.hedefKilo ? hallYolu(p, p.kilo, 1, { gun: 1095 }) : null;
  const varis = yol?.varis != null ? (() => { const d = new Date(); d.setDate(d.getDate() + yol.varis); return d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }); })() : null;
  const deneyimli = p.deneyim === 'var';
  return [
    { gorsel: C.rakamlar([['alev', 'Kalori', `${deneyimli ? '' : '≈'}${sayi(b.hedef)} kcal`, 'v'], ['yumurta', 'Protein', `${sayi(b.protein)} g`, 'pr'], ['damla', 'Su', `${kg(b.su / 1000)} L`, 's']]), baslik: deneyimli ? `Senin sayıların: ${sayi(b.hedef)} kcal` : `Senin sayıların: ≈${sayi(b.hedef)} kcal`, metin: `Harcaman ~${sayi(b.tdee)} kcal. Aradaki fark haftada ~${kg(b.haftalikKg)} kg yağ demek.`, kucuk: `Protein ${sayi(b.protein)} g, su ${kg(b.su / 1000)} litre.` },
    deneyimli
      ? { gorsel: C.haftaSimge(['v', '', '', '', '', '', ''], 'kalemIc', '1. hafta'), baslik: 'İlk haftan: yaz ve tartıl', metin: 'Hedefin bugün başlıyor. Her öğünü yaz, her sabah tartıl; gerisini Kiloa hesaplar.' }
      : { gorsel: C.haftaSimge(['v', '', '', '', '', '', ''], 'kalemIc', '1. hafta'), baslik: 'İlk hafta sadece yaz', metin: 'Hedefe uymaya çalışma; ne yediğini yaz ve her sabah tartıl. Hedef ikinci hafta başlıyor.' },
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
    { gorsel: C.liste([['Sahur', `%${d.kahvalti}`], ['İftar', `%${d.aksam}`], ['Ara öğün', `%${d.ara}`]]), baslik: 'Öğünlerin adı değişir', metin: 'Kahvaltı yerine Sahur, akşam yerine İftar. Günün kalorisi de üç öğüne bu paylarla bölünür.' },
    { gorsel: C.geceYayi(r.iftar, r.sahur, { alt: 'su zamanı' }), baslik: 'Su iftardan sahura yayılır', metin: 'Su hedefin aynı kalır, iftar ile sahur arasına bölünür. Oruç saatlerinde su hatırlatması gelmez.' },
    { gorsel: C.anahtarDugme('Aralıklı oruç', false, 'Ramazan boyunca gizli'), baslik: 'Aralıklı oruç sayacı gizlenir', metin: 'Ramazan orucun yeter; ikisi üst üste binmez. Bildirimler iftar ve sahura kayar, tartı iftardan önce önerilir.' },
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
    { gorsel: C.cubuklar([['Pilav üstü', Math.round(v.doner), 'y'], ['Et ve salata', Math.round(v.etSalata), 'i']], ' kcal'), baslik: 'Tabağın yarısı salata, yanında et',
      metin: `Pilav üstü döner ${sayi(v.doner)} kcal. Pilavsız bir porsiyon et ve bir kase salata ${sayi(v.etSalata)} kcal.` },
    b.kayit
      ? { gorsel: C.cubuklar([[`${v.baklavaAdet} dilim`, Math.round(v.baklavaPorsiyon), 'y'], ['1 dilim', Math.round(v.baklavaDilim), 'i']], ' kcal'), baslik: 'Tatlının da yeri var',
        metin: `Tatlıyı yemeğin sonunda, keyifle ye. Bir dilim baklava ${sayi(v.baklavaDilim)} kcal; yazarken dilim sayısını seçmen yeter.` }
      : { gorsel: C.cubuklar([[`${v.baklavaAdet} dilim`, Math.round(v.baklavaPorsiyon), 'y'], ['1 dilim', Math.round(v.baklavaDilim), 'i']], ' kcal'), baslik: 'Tatlıdan küçük bir tadım',
        metin: `${v.baklavaAdet} dilim baklava ${sayi(v.baklavaPorsiyon)} kcal, tek dilim ${sayi(v.baklavaDilim)} kcal. Tadına bakmak keyfi korur; paylaşmak da olur.` },
    b.kayit
      ? { gorsel: C.cubuklar([['Tartı', v.tartiSicrama, 's'], ['Çizgi', v.cizgi, 'v']], ' kg'), baslik: 'Ertesi sabah tartı oynayabilir',
        metin: `Tuzlu yemek su tutar: pilav üstü dönerde ${sayi(v.donerNa)} mg sodyum var. Bu oynama su; değişimi doktorun izler.`, kucuk: 'Yarın her zamanki gibi yaz.' }
      : { gorsel: C.cubuklar([['Tartı', v.tartiSicrama, 's'], ['Çizgi', v.cizgi, 'v']], ' kg'), baslik: 'Ertesi sabah tartıdaki su normal',
        metin: `Pilav üstü dönerde ${sayi(v.donerNa)} mg sodyum var; tuz su tutar. ${cizgi}`,
        kucuk: b.ogrenme ? 'Yarın her zamanki gibi yaz.' : 'Yarın normal planın: telafi yok, haftanın toplamı belirler.' },
  ];
}
