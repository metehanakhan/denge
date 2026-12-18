// Mebran senaryoları (120/mebran, 17 Aralık; docs/tasarim/MEBRA.md §19). Kullanıcı isteği: "senaryolar kur, hazır sorular
// birbiriyle bağlantılı olsun". Her cevabın sonundaki çipler bir sonraki mantıklı adıma götürür; kullanıcı yalnız çiplere
// dokunarak konuşmayı sürdürebilir.
//   SENARYOLAR   en az 12 zincir, her biri 3-5 adım: { id, ad, adimlar: [{ m: çip metni, n: beklenen niyet, id?: konu ya da adım }] }
//   senaryoNiyeti  zincirin kendine ait adımları (ör. "Bunların en proteinlisi hangisi?", "Davetten önce ne yesem?") ve var olan
//                  konulara yönlendirme ("Sütü değiştirsem?" kahve sütü konusuna)
//   senaryoCevabi  adımın cevabı: kalan kalori ve öğünler (gün durumu), besin listesi ve ürün kataloğundan; sayı uydurulmaz
//   sonrakiCipler  cevabın durumuna göre sıradaki adımın çipi (tatlı isteği → "Kalan kalorime ne sığar?")
// Kayıt modunda (hamilelik / emzirme) kalori dili yok: kalan kalori cümlesi ve "Kaç kalorim kaldı?" çipi çıkmaz.
// Testler: tests/mebra-senaryo.test.mjs (her zincir uçtan uca, her çip doğru konuya, çıkmaz cevap yok).
import { FOODS } from './foods.js';
import { besinPorsiyon } from './mebraBilgi.js';
import * as U from './mebraUrun.js';
import { sayi, ondalik } from './ui.js';
import * as B from './bedenSohbet.js';
import { tarifler } from './tarifler.js';
import { MENU_PAY, menuTavanlari } from './mebraMenu.js';
import { katkiBul } from './mebraIcerik.js';

const sade = (x) => B.sadelestir(String(x ?? ''));
const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const g1 = (x) => ondalik(Math.round(x * 10) / 10);
const FOOD = () => new Map(FOODS.map((f) => [f.id, f]));
const bul = (id) => FOODS.find((f) => f.id === id) || null;
const kisa = (b) => b.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
const kucuk = (x) => x.toLocaleLowerCase('tr');
// Besin porsiyonu cümlesi: "1 kase yoğurt yaklaşık 122 kcal"
const pk = (id, por = 0) => { const x = besinPorsiyon(id, por); return { ...x, yazi: `${kucuk(x.por)} ${kucuk(x.kisa)} yaklaşık ${kcal(x.k)}` }; };

// ---------- 1. Zincirler (çip metinleri birebir bu sırayla) ----------
const A = (m, n, id = null) => ({ m, n, ...(id ? { id } : {}) });
export const SENARYOLAR = [
  { id: 'tatli', ad: 'Atıştırmalık krizi', adimlar: [A('Canım tatlı çekti', 'tatliCekti'), A('Kalan kalorime ne sığar?', 'urun', 'filtre'), A('Bunların en proteinlisi hangisi?', 'senaryo', 'listeSec'), A('Bunu ara öğüne ekle', 'yazKayit')] },
  { id: 'market', ad: 'Market alışverişi', adimlar: [A('Markette neye bakmalıyım?', 'bilgi', 'alisveris-ipucu'), A('Etiket nasıl okunur?', 'bilgi', 'etiket-oku'), A('Şekerin gizli adları neler?', 'bilgi', 'seker-adlari'), A('Daha az şekerli bisküvi öner', 'urun', 'filtre')] },
  { id: 'urun', ad: 'Ürün sorgusu', adimlar: [A('Ülker Çokonat kaç kalori?', 'urun', 'deger'), A('İçinde ne var?', 'urunIcerik'), A('Daha hafif bir benzeri var mı?', 'urun', 'takas'), A('İkisini karşılaştır', 'senaryo', 'ikisiniKars'), A('Bunu ara öğüne ekle', 'yazKayit')] },
  { id: 'kahve', ad: 'Kahve', adimlar: [A('Latte kaç kalori?', 'kacKalori'), A('Sütü değiştirsem?', 'bilgi', 'kahve-sut'), A('Boy farkı ne kadar?', 'bilgi', 'kahve-boy'), A('Kaç kalorim kaldı?', 'kalanKalori')] },
  { id: 'disarida', ad: 'Dışarıda yemek', adimlar: [A('Dışarıda ne yesem?', 'disarida'), A('Kebapçıdayım, ne yesem?', 'disarida'), A('Ayran kaç kalori?', 'kacKalori'), A('Kaç kalorim kaldı?', 'kalanKalori')] },
  { id: 'davet', ad: 'Davet', adimlar: [A('Davete gidiyorum', 'bilgi', 'dugun-davet'), A('Davetten önce ne yesem?', 'senaryo', 'davetOnce'), A('Davette tatlı yesem olur mu?', 'senaryo', 'davetTatli'), A('Yarın nasıl dengelerim?', 'senaryo', 'yarinDengele')] },
  { id: 'sinema', ad: 'Sinema', adimlar: [A('Sinemaya gidiyorum', 'bilgi', 'sinema'), A('Patlamış mısır kaç kalori?', 'kacKalori'), A('Mısır yerine ne alayım?', 'senaryo', 'misirYerine'), A('Bunu ara öğüne ekle', 'yazKayit')] },
  { id: 'yolculuk', ad: 'Yolculuk', adimlar: [A('Yola çıkıyorum', 'senaryo', 'yolBasla'), A('Yanıma hangi atıştırmalığı alayım?', 'senaryo', 'yolAtistirma'), A('Mola yerinde ne yesem?', 'senaryo', 'mola'), A('Suyum ne durumda?', 'su')] },
  { id: 'gece', ad: 'Gece acıkması', adimlar: [A('Gece acıktım', 'acim'), A('Gece ne yesem?', 'senaryo', 'geceNe'), A('Bu kalorime sığar mı?', 'senaryo', 'sigarMi'), A('Uyku kiloyu etkiler mi?', 'bilgi', 'uyku-kilo')] },
  { id: 'spor', ad: 'Spor sonrası', adimlar: [A('Spordan sonra ne yesem?', 'bilgi', 'spor-sonrasi'), A('Proteinim yetti mi?', 'protein'), A('Proteinli atıştırmalık öner', 'urun', 'filtre'), A('Bunu ara öğüne ekle', 'yazKayit')] },
  { id: 'kahvalti', ad: 'Kahvaltı fikirleri', adimlar: [A('Kahvaltıda ne yesem?', 'tarifTur'), A('Daha proteinli kahvaltı öner', 'senaryo', 'kahvaltiProtein'), A('Kahvaltı kaç kalori olmalı?', 'senaryo', 'kahvaltiPay'), A('Yarının menüsü', 'yarinMenu')] },
  { id: 'plato', ad: 'Plato', adimlar: [A('Kilom durdu', 'durgunluk'), A('Plato ne kadar sürer?', 'bilgi', 'plato-sure'), A('Platoyu nasıl kırarım?', 'bilgi', 'plato-kir'), A('Haftalık ortalamam ne?', null)] },
  { id: 'tatil', ad: 'Tatil', adimlar: [A('Tatile gidiyorum', 'bilgi', 'tatil-beslenme'), A('Tatil büfesinde ne yesem?', 'bilgi', 'acik-bufe'), A('Tatilde nasıl hareket ederim?', 'bilgi', 'tatil-hareket'), A('Tatilden dönünce ne yapayım?', 'bilgi', 'tatil-donusu')] },
  { id: 'etiket', ad: 'Etiket ve işlenmişlik', adimlar: [A('Paket arkasını nasıl okurum?', 'bilgi', 'paket-arkasi'), A('Trafik ışığı etiketi nasıl okunur?', 'bilgi', 'trafik-isigi'), A('Nutri-Score ne?', 'bilgi', 'nutriscore'), A('NOVA ne demek?', 'bilgi', 'nova')] },
  { id: 'katki', ad: 'Katkı maddeleri', adimlar: [A('E471 nedir?', 'katki'), A('E330 zararlı mı?', 'katki'), A('Katkı maddesi nedir?', 'bilgi', 'katki-maddesi'), A('Kabul edilebilir günlük alım ne?', 'bilgi', 'adi')] },
  // 120/mebran gece (js/mebraSohbet.js): soruyla dönüş ve sohbetle plan zincirleri
  { id: 'uygulamaTanit', ad: 'Uygulamayı tanıma', adimlar: [A('Uygulamayı tanıt', 'ekranAnlat'), A('Bana göster', 'tur'), A('Bugün ne yapayım?', 'bugunNe')] },
  { id: 'haftalikMenu', ad: 'Sohbetle haftalık menü', adimlar: [A('Menü hazırla', 'yarinMenu'), A('Bir haftalık menü', 'menuGorusme'), A('Evet, bununla', 'menuGorusme'), A('Yok, hepsini yerim', 'menuGorusme'), A('Alerjim yok', 'menuGorusme')] },
  { id: 'ekranKavram', ad: 'Ekran kavramları', adimlar: [A('Kilo sekmesi ne işe yarar?', 'ekranAnlat'), A('Beslenme sekmesi ne işe yarar?', 'ekranAnlat'), A('Vücut sekmesi ne işe yarar?', 'ekranAnlat'), A('Ölçüm ekranı ne işe yarar?', 'ekranAnlat')] },
];

// ---------- 2. Adım niyetleri ----------
// Döner { niyet, ek } ya da null. Yalnız zincire ait ya da açıkça bağlama dayanan cümleler; geniş kalıp yok.
const LISTE = /(^| )(bunlarin|bunlardan|onlarin|onlardan|iclerinde|iclerinden|aralarinda|aralarindan|listedeki|listedekilerin|bu urunlerin|bunlar arasinda)( |$)/;
const OLCUT = [['protein', /protein/], ['lif', /(^| )lif/], ['seker', /seker/], ['hafif', /(hafif|az kalori|dusuk kalori|kalorisi en az|en az kalori)/], ['doyurucu', /(doyurucu|tok tut)/]];
const EN_SORU = /^(en (proteinli|lifli|hafif|az sekerli|doyurucu)(si|i)?|hangisi en (proteinli|lifli|hafif|az sekerli|doyurucu)|en cok protein(li)? (hangisi|olan))( hangisi| hangisinde| olan)?$/;
export function senaryoNiyeti(n, baglam = {}) {
  const ids = baglam.urunler || [];
  const y = (id, ek = {}) => ({ niyet: 'senaryo', ek: { senaryo: { id, ...ek } } });
  const bilgi = (id) => ({ niyet: 'bilgi', ek: { bilgi: { id } } });
  // Liste içinden seçim: "Bunların en proteinlisi hangisi?", "en liflisi hangisi" (liste varsa)
  if ((LISTE.test(n) && /(^| )(en|hangisi|hangisinde|hangisinin)( |$)/.test(n) && OLCUT.some(([, r]) => r.test(n))) || (ids.length >= 2 && EN_SORU.test(n))) {
    return y('listeSec', { olcut: OLCUT.find(([, r]) => r.test(n))?.[0] || 'protein' });
  }
  if (/^(peki )?(ikisini|bu ikisini|ikisinin|ikisi|onlari|bunlari|ikisini de) (karsilastir|kiyasla|karsilastirir misin|kiyaslar misin|farki ne|arasindaki fark|karsilastiralim)/.test(n)
    || (ids.length >= 2 && /^(karsilastir|kiyasla|farki ne|hangisi daha iyi|hangisi daha hafif)$/.test(n))) return y('ikisiniKars');
  if (/(davet|dugun|nisan|kina|misafirlik|yemege|cagrildim|toplanti yemegi).*(once|oncesi|gitmeden|cikmadan)|^(davetten|dugunden|misafirlikten|davete gitmeden) once/.test(n) && /(ne yesem|ne yiyeyim|ne yemeli|ne yiyebilirim|ne yapayim|yesem mi|bir sey yesem)/.test(n)) return y('davetOnce');
  if (/(davet|dugun|nisan|misafirlik|dugunde|davette)/.test(n) && /(tatli|pasta|baklava)/.test(n) && /(yesem|yiyebilir|olur mu|yiyeyim mi|yemeli miyim|alsam)/.test(n)) return y('davetTatli');
  if (/(yarin|ertesi gun)/.test(n) && /(dengele|telafi|toparla|kapat|esitle)/.test(n)) return y('yarinDengele');
  if (/^(nasil|ne zaman) (dengelerim|telafi ederim|toparlarim)$/.test(n)) return y('yarinDengele');
  if (/(misir|patlamis misir|popcorn)/.test(n) && /(yerine|alternatif|haricinde)/.test(n) && !/(gevreg|unu|ekmeg|yag)/.test(n)) return y('misirYerine');
  if (/^(yola|yolculuga|seyahate|uzun yola|sehir disina) (cikiyorum|cikacagim|gidiyorum|cikiyoruz|cikacagiz)$|^(yolculuk|seyahat) (yapacagim|yapiyorum|var)$|^(yoldayim|yolculuktayim|otobusteyim)$/.test(n)) return y('yolBasla');
  if (/(^| )yanima( |$)/.test(n) && /(atistirmal|ne alayim|ne goturey|ne koyay|ne alsam)/.test(n)) return y('yolAtistirma');
  if (/(yolculuk|yolda|otobus|araba|ucak|seyahat)/.test(n) && /(atistirmal|ne goturey|ne alayim|yanima)/.test(n) && /(ne|hangi|oner)/.test(n)) return y('yolAtistirma');
  if (/(mola yeri|molada|mola verince|dinlenme tesis|benzinlik|otogar|havalimani|havaliman)/.test(n) && /(ne yesem|ne yenir|ne alayim|ne yiyeyim|ne yiyebilirim|ne yemeli)/.test(n)) return y('mola');
  if (/^(peki )?(gece|gece yarisi|bu saatte|gecenin bu saatinde|simdi gece) (ne yesem|ne yiyebilirim|ne yenir|ne yiyeyim|hafif ne yesem|ne atistirsam)$/.test(n)) return y('geceNe');
  if (/^(peki )?(bu|bunu|o|onu|bu urun|bu yiyecek)? ?(kalorime|kalanima|kalan kaloriye|bugune|hedefime|bugunku kaloriye) (sigar|uyar|uygun|sigarmi|uyar mi)/.test(n)) return y('sigarMi');
  if (/(daha proteinli|proteini yuksek|proteini bol|protein agirlikli|yuksek proteinli) kahvalti/.test(n)) return y('kahvaltiProtein');
  if (/kahvalti(m|da|nin)? (kac kalori|kac kcal|ne kadar kalori|kac kaloriyle|ne kadar) (olmali|olsun|almali|yemeli|olmasi gerek)|kahvaltida kac kalori (almali|yemeli|yiyeyim|olmali)/.test(n)) return y('kahvaltiPay');
  // Ölçü sözlü içecek soruları (17 Aralık, koordinatör): "kaç fincan kahve içtim" günün kaydına, "kaç kupa kahve içmeliyim" kafein konusuna
  if (/(^| )kac (fincan |kupa |bardak |kase |tane )?(kahve|cay|corba|ayran)( |$)/.test(n) && /(ictim|ictik|yedim|icmisim)( |$)/.test(n)) return { niyet: 'ogunDurum', ek: {} };
  if (/(^| )kac (fincan |kupa |bardak )?kahve (icmeli|icmeliyim|icebilirim|icilir|icilmeli)/.test(n)) return bilgi('kafein');
  // Var olan konulara yönlendirme (zincirin çip metinleri)
  if (/^(peki )?(sutu|sutunu|sutlu|sutu mu|sut) (degistirsem|degistirirsem|degistirince|degisirse|degistirmek)/.test(n)) return bilgi('kahve-sut');
  if (/^(peki )?(boy|boyu|boylar|boyut|bardak boyu)(un|lar)? (farki|fark eder|arasindaki fark|degisirse)/.test(n)) return bilgi('kahve-boy');
  if (/^(peki )?(paket|paketin|ambalaj|ambalajin|urunun|urun) arkasini? (nasil|nasi|nasıl) (okurum|okunur|okuyayim|okumaliyim)$/.test(n)) return bilgi('paket-arkasi');
  if (/(market|markete|alisveris)/.test(n) && /(neye|nelere|ne) (bak|dikkat)/.test(n)) return bilgi('alisveris-ipucu');
  if (/(acik bufe|bufede|bufesinde|otel bufesi)/.test(n) && /(ne yesem|ne yemeli|nasil|ne alayim)/.test(n)) return bilgi('acik-bufe');
  if (/tatil/.test(n) && /(hareket|spor|yuruyus|egzersiz)/.test(n)) return bilgi('tatil-hareket');
  if (/(tatilden|tatil donusu|tatil sonrasi|bayramdan) (donunce|sonra|donus)/.test(n) || /^tatil donusu/.test(n)) return bilgi('tatil-donusu');
  if (/^(plato|durgunluk) ne kadar surer|^(plato|durgunluk) kac (hafta|gun) surer/.test(n)) return bilgi('plato-sure');
  if (/^(platoyu|durgunlugu) (nasil|ne yapip) (kirarim|asarim|bitiririm|gecerim)/.test(n)) return bilgi('plato-kir');
  if (/(uyku|uykusuzluk|az uyumak).*(kilo|kiloyu|kilomu)/.test(n) && /(etkiler|aldirir|yapar|ilgisi|iliskisi)/.test(n)) return bilgi('uyku-kilo');
  return null;
}

// ---------- 3. Cevaplar ----------
const kalanCumle = (d) => (d.kayit ? '' : d.ogrenme ? 'Bu hafta öğrenme haftan; sınır yok, yiyip yazman yeter.' : d.kalan > 0 ? `Bugün ${kcal(d.kalan)} kalorin kaldı.` : 'Bugünkü hedefin doldu; bundan sonrası için hafif seçenekler iyi gider.');
const sigarRozet = (d, k) => (d.kayit || d.ogrenme ? '' : k <= d.kalan ? 'sığar' : k <= d.kalan + 250 ? 'biraz aşar' : 'bugün için fazla gelir');
const urunListesi = (ids) => (ids || []).map((id) => FOODS.find((f) => f.id === id)).filter(Boolean);
const OLCUT_AD = { protein: ['en proteinlisi', (v) => v.d.p, 1, (v) => `${g1(v.d.p)} g protein`], lif: ['en liflisi', (v) => v.d.l, 1, (v) => `${g1(v.d.l)} g lif`],
  seker: ['en az şekerlisi', (v) => v.d.sk ?? 99, -1, (v) => `${g1(v.d.sk ?? 0)} g şeker`], hafif: ['en hafifi', (v) => v.d.k, -1, (v) => kcal(v.d.k)],
  doyurucu: ['en doyurucusu', (v) => (v.d.p + v.d.l) / Math.max(20, v.d.k), 1, (v) => `${g1(v.d.p)} g protein ve ${g1(v.d.l)} g lif`] };

// ctx: { s, d (gün durumu), b (bağlam), saat }
export function senaryoCevabi(x, ctx) {
  const { d, b = {} } = ctx;
  const kalanM = kalanCumle(d);
  const r = (metin, ek = {}) => ({ metin: metin.replace(/\s+/g, ' ').trim(), ciplar: [], adimlar: [], ...ek });
  const kaloriCip = d.kayit ? 'Bugün ne yedim?' : 'Kaç kalorim kaldı?';
  switch (x.id) {
    case 'listeSec': {
      const l = urunListesi(b.urunler);
      const [ad, f, yon, yaz] = OLCUT_AD[x.olcut] || OLCUT_AD.protein;
      if (l.length < 2) return r(`Önce birkaç seçenek bulalım; sonra aralarından en uygununu seçerim. ${d.kayit ? 'Proteinli atıştırmalıklara' : 'Kalan kalorine sığan atıştırmalıklara'} bakalım mı?`, { ciplar: [d.kayit ? 'Proteinli atıştırmalık öner' : 'Kalan kalorime ne sığar?', 'Ara öğün fikri', 'Atıştırmalık nasıl seçilir?'], adimlar: ['Son listeye baktım', 'Liste yok; önce seçenek bulmayı öneriyorum'] });
      const v = l.map((u) => ({ u, ...U.varsayilan(u) })).sort((p, q) => (f(q) - f(p)) * yon);
      const en = v[0];
      const rozet = sigarRozet(d, en.d.k);
      const m = `Bu listenin ${ad}: ${U.urunKisaAd(en.u)}, ${en.mk.ad}: ${yaz(en)}, ${kcal(en.d.k)}.${rozet ? ` Bugünkü kalan kalorine ${rozet}.` : ''} Öbürleri: ${v.slice(1).map((y) => `${U.urunKisaAd(y.u)} ${yaz(y)}`).join(', ')}.`;
      return r(m, { ciplar: ['Bunu ara öğüne ekle', 'İkisini karşılaştır', kaloriCip], adimlar: [`Son listedeki ${l.length} ürüne baktım`, `Ölçüt: ${ad.replace(/^en /, '')}`, ...(rozet ? ['Kalan kaloriyle karşılaştırdım'] : [])], baglam: { besin: en.u.id, urunler: [en.u.id, ...v.slice(1).map((y) => y.u.id)] } });
    }
    case 'ikisiniKars': {
      const l = urunListesi(b.urunler);
      if (l.length < 2) return r('Karşılaştırmak için iki ürün lazım. Bir ürün sor, sonra "Daha hafif bir benzeri var mı?" de; ikisini yan yana koyarım.', { ciplar: ['Ülker Çokonat kaç kalori?', 'Daha hafif bir benzeri var mı?', 'Atıştırmalık nasıl seçilir?'], adimlar: ['Son iki ürüne baktım', 'İki ürün yok'] });
      const k = U.karsilastirmaCevabi([l[0], l[1]], 'kcal');
      const [a1, a2] = [U.varsayilan(l[0]), U.varsayilan(l[1])];
      const hafif = a1.d.k <= a2.d.k ? l[0] : l[1];
      const rozet = sigarRozet(d, Math.min(a1.d.k, a2.d.k));
      return r(`${k.metin}${rozet ? ` ${U.urunKisaAd(hafif)} bugünkü kalan kalorine ${rozet}.` : ''}`, { ciplar: ['Bunu ara öğüne ekle', `${U.urunKisaAd(l[0])} içinde ne var?`, kaloriCip], adimlar: k.adimlar, baglam: { besin: hafif.id, urunler: [l[0].id, l[1].id] } });
    }
    case 'davetOnce': {
      const y = pk('yogurt-tam-yagli'), e = pk('haslanmis-yumurta'), el = pk('elma');
      const ara = y.k;
      const kalan = d.kayit || d.ogrenme ? '' : d.kalan > ara ? ` ${kalanM.replace(/\.$/, '')}; yoğurdu yersen davet yemeğine yaklaşık ${kcal(d.kalan - ara)} kalır.` : ` ${kalanM}`;
      return r(`Davete çok aç gitmemek en iyi hazırlık. Çıkmadan önce küçük ve proteinli bir şey ye: ${y.yazi}, ${e.yazi}; bir meyve istersen ${el.yazi}.${kalan} Sofrada önce salata ve protein, sonra küçük bir porsiyon pilav ya da hamur işi.`,
        { ciplar: ['Davette tatlı yesem olur mu?', 'Misafirlikte ikramı nasıl geri çeviririm?', kaloriCip], adimlar: ['Bugünkü kalan kalorine baktım', 'Besin listemden proteinli küçük seçenekleri hesapladım'], baglam: { besin: 'yogurt-tam-yagli' } });
    }
    case 'davetTatli': {
      const bk = pk('baklava'), su = pk('sutlac');
      const rozet = sigarRozet(d, bk.k);
      return r(`Olur; davet bir günlük keyif. ${buyuk(bk.yazi)}, ${su.yazi}.${rozet ? ` Kalan kalorine bir dilim baklava ${rozet}.` : ''} Küçük tabakta al, yavaş ye ve tadını çıkar; ikinci porsiyon yerine çay ya da sohbet iyi gelir.`,
        { ciplar: ['Yarın nasıl dengelerim?', 'Baklava diyette yenir mi?', kaloriCip], adimlar: ['Tatlıların porsiyon kalorisini besin listemden aldım', ...(rozet ? ['Kalan kaloriyle karşılaştırdım'] : [])], baglam: { besin: 'baklava' } });
    }
    case 'yarinDengele': {
      const h = d.kayit ? '' : `Yarın hedefin yine ${kcal(d.hedef)}; onu azaltmana gerek yok.`;
      return r(`Telafi için aç kalma ya da öğün atlama; bir akşamın fazlası birkaç günlük düzeni bozmaz, yemeği kısmak ertesi gün daha çok acıktırır. ${h} Güne proteinli bir kahvaltıyla başla, bol su iç ve gün içine yarım saatlik bir yürüyüş ekle.`,
        { ciplar: ['Yarının menüsü', 'Bugün çok yedim', 'Tok tutan ne var?'], adimlar: ['Yarının hedefine baktım', 'Telafi yerine olağan düzeni öneriyorum'] });
    }
    case 'misirYerine': {
      const sec = [['leblebi', 0], ['badem', 1], ['ayran', 0], ['elma', 0]].filter(([id]) => bul(id)).map(([id, p]) => pk(id, p));
      const misir = pk('patlamis-misir', 1);
      return r(`Sinema boyu bir kova patlamış mısır yaklaşık ${kcal(misir.k)}; yerine şunlar olur: ${sec.map((x) => x.yazi).join(', ')}. ${kalanM} Mısırdan vazgeçmek istemezsen küçük boy al; o da olur.`,
        { ciplar: ['Bunu ara öğüne ekle', 'Patlamış mısır kaç kalori?', kaloriCip], adimlar: ['Mısırın sinema boyunu hesapladım', 'Besin listemden daha hafif ve doyurucu seçenekleri seçtim'], baglam: { besin: 'leblebi' } });
    }
    case 'yolBasla': {
      const suKalan = d.suKalanBardak > 0 ? `Su hedefine ${sayi(d.suKalanBardak)} bardak var; yanına bir şişe su al.` : 'Su hedefin bugün tamam; yine de yanına bir şişe su al.';
      const ogun = d.ogunler.filter((o) => o.n).map((o) => kucuk(o.ad));
      return r(`İyi yolculuklar. ${kalanM} ${suKalan} ${ogun.length ? `Bugün ${ogun.join(', ')} yazdın; ` : ''}yolda açken mola yerinde karar vermemek için yanına küçük bir atıştırmalık koy.`,
        { ciplar: ['Yanıma hangi atıştırmalığı alayım?', 'Mola yerinde ne yesem?', 'Suyum ne durumda?'], adimlar: ['Bugünkü kalan kalorine ve suyuna baktım', 'Yolculuk için hazırlık önerdim'] });
    }
    case 'yolAtistirma': {
      const sinir = d.kayit || d.ogrenme ? 250 : Math.max(120, Math.min(250, Math.round(d.kalan > 0 ? d.kalan / 3 : 150)));
      const l = yolUrunleri(sinir);
      const ev = [pk('leblebi'), pk('badem', 1)].map((x) => x.yazi).join(', ');
      const paket = l.length ? ` Paketli seçmek istersen, bir paketi ${kcal(sinir)} ve altında, protein ve lifi yüksek olanlar: ${l.map((v) => `${U.urunKisaAd(v.u)}, ${v.mk.ad}: ${kcal(v.d.k)}, ${g1(v.d.p)} g protein`).join('; ')}.` : '';
      return r(`Yolda bozulmayan ve tok tutan seçenekler iyi gider; evden ${ev}.${paket} Yanına bir şişe su da koy.`,
        { ciplar: [...(l.length ? ['Bunu ara öğüne ekle', 'Bunların en proteinlisi hangisi?'] : []), 'Mola yerinde ne yesem?', 'Suyum ne durumda?'], adimlar: [`Kalan kalorine göre bir paket sınırı seçtim: ${kcal(sinir)}`, 'Kuruyemiş ve atıştırmalık ürünlerini protein ve life göre sıraladım'],
          baglam: l.length ? { besin: l[0].u.id, urunler: l.map((v) => v.u.id) } : { besin: 'leblebi' } });
    }
    case 'mola': {
      const l = [pk('mercimek-corbasi'), pk('tavuk-sis'), pk('ayran'), pk('menemen', 1)];
      const sig = d.kayit || d.ogrenme ? '' : ` ${kalanM.replace(/\.$/, '')}; ${l.filter((x) => x.k <= d.kalan).length ? `bunlardan ${l.filter((x) => x.k <= d.kalan).map((x) => kucuk(x.kisa)).join(', ')} rahatça sığar.` : 'hafif olanı seç, yarın düzenine dön.'}`;
      return r(`Mola yerinde en hafif ve doyurucu seçimler: ${l.map((x) => x.yazi).join(', ')}.${sig} Börek, poğaça ve kızartma yerine çorba ya da ızgara seçmek yolculuğu da hafifletir.`,
        { ciplar: ['Suyum ne durumda?', 'Ayran kaç kalori?', kaloriCip], adimlar: ['Mola yerlerinde sık bulunan yemekleri besin listemden hesapladım', ...(sig ? ['Kalan kalorinle karşılaştırdım'] : [])], baglam: { besin: 'mercimek-corbasi' } });
    }
    case 'geceNe': {
      const l = [pk('yogurt-tam-yagli'), pk('kefir'), pk('sut-yarim-yagli'), pk('elma')];
      const en = l.slice().sort((p, q) => p.k - q.k)[0];
      return r(`Gece acıkınca hafif ve sindirimi kolay bir şey iyi gelir: ${l.map((x) => x.yazi).join(', ')}. ${kalanM} Ağır ve yağlı yiyecekler uykunu bölebilir; açlık sık oluyorsa gün içindeki öğünlerine protein ekle.`,
        { ciplar: ['Bu kalorime sığar mı?', 'Uyku kiloyu etkiler mi?', 'Yatmadan önce ne yenir?'], adimlar: ['Bugünkü kalan kalorine baktım', 'Besin listemden hafif gece seçeneklerini hesapladım'], baglam: { besin: en.id } });
    }
    case 'sigarMi': {
      const f = b.besin ? FOOD().get(b.besin) : null;
      if (!f) return r('Hangi yiyeceği soruyorsun? Önce adını yaz ya da bir öneri iste; sonra kalan kalorinle karşılaştırırım.', { ciplar: ['Gece ne yesem?', 'Ara öğün fikri', kaloriCip], adimlar: ['Son konuşulan yiyeceğe baktım', 'Yiyecek yok'] });
      const v = f.marka ? U.varsayilan(f) : null;
      const x = v ? { k: v.d.k, por: v.mk.ad, ad: U.urunKisaAd(f) } : (() => { const y = besinPorsiyon(f.id); return { k: y.k, por: kucuk(y.por), ad: y.kisa }; })();
      if (d.kayit) return r(`${x.ad}, ${x.por}: yaklaşık ${kcal(x.k)}. Hamilelikte ve emzirirken acıktığında beklemeden sağlıklı bir şey yemek iyidir; bunu öğününe yazabilirsin.`, { ciplar: ['Bunu ara öğüne ekle', 'Uyku kiloyu etkiler mi?', 'Bugün ne yedim?'], adimlar: ['Yiyeceğin porsiyonunu hesapladım'] });
      if (d.ogrenme) return r(`${x.ad}, ${x.por}: yaklaşık ${kcal(x.k)}. Bu hafta öğrenme haftan; sınır yok, yiyip yazman yeter.`, { ciplar: ['Bunu ara öğüne ekle', 'Uyku kiloyu etkiler mi?', 'Bugün ne yedim?'], adimlar: ['Yiyeceğin porsiyonunu hesapladım'] });
      const rozet = sigarRozet(d, x.k);
      const sonra = d.kalan - x.k;
      return r(`${x.ad}, ${x.por}: yaklaşık ${kcal(x.k)}. Bugün ${kcal(Math.max(0, d.kalan))} kalorin var; bu ${rozet}.${sonra >= 0 ? ` Yersen ${kcal(sonra)} kalır.` : ' Yine de acıktıysan küçük bir porsiyon ye; aç yatmak uykuyu da böler.'}`,
        { ciplar: ['Bunu ara öğüne ekle', 'Uyku kiloyu etkiler mi?', 'Bugün ne yedim?'], adimlar: ['Yiyeceğin porsiyonunu hesapladım', `Kalan kalorine baktım: ${kcal(d.kalan)}`], baglam: { besin: f.id } });
    }
    case 'kahvaltiProtein': {
      const kalan = d.kayit || d.ogrenme ? null : Math.max(0, d.kalan);
      const tv = menuTavanlari(d.hedef || 1800).kahvalti;
      const l = tarifler().filter((t) => (t.ogun || []).includes('kahvalti') && t.tur !== 'yan' && t.deger?.k <= tv).sort((p, q) => q.deger.p / Math.max(1, q.deger.k) - p.deger.p / Math.max(1, p.deger.k)).slice(0, 3);
      const hazir = [pk('haslanmis-yumurta'), pk('lor-peyniri', 1), pk('yogurt-tam-yagli')];
      const sigmaz = kalan != null && l.length && l.every((t) => t.deger.k > kalan);
      return r(`Proteini yüksek kahvaltı seçenekleri: ${l.map((t) => `${t.ad} (${kcal(t.deger.k)}, ${sayi(t.deger.p)} g protein)`).join(', ')}. Hızlı ekler: ${hazir.map((x) => `${x.yazi}, ${g1(x.p)} g protein`).join('; ')}.${sigmaz ? ' Bugünkü kalan kalorine bunlar sığmıyor; yarının kahvaltısı için not al.' : ''} Kahvaltıda protein gün boyu açlığı azaltır.`,
        { ciplar: ['Kahvaltı kaç kalori olmalı?', ...(l[0] ? [`${l[0].ad} tarifi`] : []), 'Proteinim yetti mi?'], adimlar: ['Kahvaltı tariflerini protein oranına göre sıraladım', `Kahvaltı tavanı: ${kcal(tv)}`], baglam: { besin: 'haslanmis-yumurta' } });
    }
    case 'kahvaltiPay': {
      if (d.kayit) return r('Hamilelikte ve emzirirken kahvaltının miktarını doktorun ya da diyetisyenin belirler; önemli olan atlamamak. Protein, tam tahıl ve bir meyve içeren bir kahvaltı gün boyu tok tutar.', { ciplar: ['Daha proteinli kahvaltı öner', 'Yarının menüsü', 'Bugün ne yedim?'], adimlar: ['Kayıt modunu gördüm'] });
      const pay = Math.round(d.hedef * MENU_PAY.kahvalti);
      const tv = menuTavanlari(d.hedef).kahvalti;
      const k = d.ogunler.find((o) => o.id === 'kahvalti');
      return r(`Günlük hedefin ${kcal(d.hedef)}; kahvaltıya bunun dörtte biri, yaklaşık ${kcal(pay)} iyi bir pay. Üst sınır olarak ${kcal(tv)} düşün. ${k?.n ? `Bugün kahvaltıda ${kcal(k.k)} yazdın.` : 'Bugün kahvaltı yazmadın; yazınca payına göre ne kaldığını söylerim.'}`,
        { ciplar: ['Yarının menüsü', 'Daha proteinli kahvaltı öner', 'Kaç kalorim kaldı?'], adimlar: [`Günlük hedefini aldım: ${kcal(d.hedef)}`, 'Kahvaltı payını menü kuralından hesapladım (yüzde yirmi beş)', 'Bugünkü kahvaltı kaydına baktım'] });
    }
    default: return r('Bu adımı bulamadım.', { ciplar: ['Bugün ne yapayım?', 'Neler yapabilirsin?', 'Ara öğün fikri'] });
  }
}
// Yolculuk için paketli atıştırmalık: katı (ml değil), içecek, süt ve kuru baklagil değil; bir paketi sınırın altında
function yolUrunleri(sinir) {
  const l = FOODS.filter((f) => f.marka && !f.yk && ['Kuruyemiş & Atıştırmalık', 'Paketli Atıştırmalık'].includes(f.kat) && f.k > 0
    && !/ml/.test(f.por?.[0]?.[0] || '') && !/(sut|icecek|fasulye|nohut|mercimek|bulgur|pirinc|makarna|(^| )un( |$)|tozu|sos|ezme|krema|surup)/.test(sade(f.ad)));
  const gor = new Set();
  return l.map((u) => ({ u, ...U.varsayilan(u) })).filter((v) => v.d.k >= 60 && v.d.k <= sinir)
    .sort((p, q) => (q.d.p + q.d.l * 1.5) / Math.max(20, q.d.k) - (p.d.p + p.d.l * 1.5) / Math.max(20, p.d.k))
    .filter((v) => { const k = sade(U.urunKisaAd(v.u)).replace(/\d+ ?(g|gr)/g, '').trim(); if (gor.has(k)) return false; gor.add(k); return true; }).slice(0, 3);
}
const buyuk = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);

// ---------- 4. Sıradaki adımın çipi ----------
// Kural: [eşleşme (sonuc, a), çipler]. Çipler cevabın kendi çiplerinin önüne gelir (tekrarsız).
const besinId = (r, a) => r.baglam?.besin || a.besinId || null;
const KURALLAR = [
  [(r) => r.niyet === 'tatliCekti', ['Kalan kalorime ne sığar?']],
  [(r, a) => r.niyet === 'urun' && a.urun?.tur === 'filtre' && (r.baglam?.urunler?.length || 0) >= 2, ['Bunların en proteinlisi hangisi?', 'Bunu ara öğüne ekle']],
  [(r, a) => r.niyet === 'urun' && a.urun?.tur === 'deger' && a.urun.b?.marka && !a.urun.b.yk, ['İçinde ne var?', 'Daha hafif bir benzeri var mı?']],
  [(r, a) => r.niyet === 'urunIcerik' && a.icerik?.b, ['Daha hafif bir benzeri var mı?']],
  [(r, a) => r.niyet === 'urun' && a.urun?.tur === 'takas' && (r.baglam?.urunler?.length || 0) >= 2, ['İkisini karşılaştır']],
  [(r, a) => r.niyet === 'kacKalori' && /^(latte|cappuccino|flat-white|mocha|filtre-kahve|americano|kahve)/.test(besinId(r, a) || ''), ['Sütü değiştirsem?']],
  [(r) => r.niyet === 'kacKalori' && /patlamis-misir/.test(r.baglam?.besin || ''), ['Mısır yerine ne alayım?']],
  [(r) => r.niyet === 'kacKalori' && r.baglam?.besin === 'ayran', ['Kaç kalorim kaldı?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'kahve-sut', ['Boy farkı ne kadar?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'kahve-boy', ['Kaç kalorim kaldı?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'alisveris-ipucu', ['Etiket nasıl okunur?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'etiket-oku', ['Şekerin gizli adları neler?', 'Paket arkasını nasıl okurum?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'seker-adlari', ['Daha az şekerli bisküvi öner']],
  [(r, a) => r.niyet === 'disarida' && !a.mekan, ['Kebapçıdayım, ne yesem?']],
  [(r, a) => r.niyet === 'disarida' && ['kebapci', 'doner', 'pide'].includes(a.mekan), ['Ayran kaç kalori?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'dugun-davet', ['Davetten önce ne yesem?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'misafir-ikram', ['Davette tatlı yesem olur mu?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'gece-acikma', ['Gece ne yesem?']],
  [(r, a, x) => r.niyet === 'acim' && (x.saat >= 21 || x.saat < 5 || /gece/.test(a.v?.n || '')), ['Gece ne yesem?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'spor-sonrasi', ['Proteinim yetti mi?']],
  [(r) => r.niyet === 'protein', ['Proteinli atıştırmalık öner']],
  [(r, a) => r.niyet === 'tarifTur' && /kahvalt/.test(a.v?.n || ''), ['Daha proteinli kahvaltı öner']],
  [(r) => r.niyet === 'durgunluk', ['Plato ne kadar sürer?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'plato-sure', ['Platoyu nasıl kırarım?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'plato-kir', ['Haftalık ortalamam ne?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'acik-bufe', ['Tatilde nasıl hareket ederim?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'tatil-hareket', ['Tatilden dönünce ne yapayım?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'tatil-donusu', ['Haftalık ortalamam ne?']],
  [(r) => r.niyet === 'bilgi' && r.bilgiId === 'ultra-islenmis', ['NOVA ne demek?']],
  [(r) => r.niyet === 'katki' && r.katkiKod === 'e471', ['E330 zararlı mı?']],
  [(r) => r.niyet === 'katki' && r.katkiKod !== 'e471', ['Katkı maddesi nedir?']],
  [(r) => r.niyet === 'yazKayit', ['Kaç kalorim kaldı?', 'Bugün ne yedim?']],
];
const KILO_CIP = new Set(['kalan kalorime ne sigar', 'kac kalorim kaldi']);
// sonuc: cevap nesnesi (niyet, baglam, bilgiId…), a: anla() sonucu, x: { saat, kayit }
export function sonrakiCipler(sonuc, a, x = {}) {
  const l = [];
  for (const [es, cip] of KURALLAR) { try { if (es(sonuc, a, x)) l.push(...cip); } catch { /* eksik alan: kural geçilir */ } }
  return [...new Set(l)].filter((c) => !(x.kayit && KILO_CIP.has(sade(c))));
}
// Katkı kodu bilinen bir katkı mı (çip metni üretirken)
export const katkiVar = (kod) => !!katkiBul(kod);
