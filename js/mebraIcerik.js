// Mebran ürün içeriği ve etiket bilgisi (120/mebran, 17 Aralık; docs/tasarim/MEBRA.md §19).
// Kullanıcı isteği: "Bilgiler derlendi; senaryolar kur, hazır sorular birbiriyle bağlantılı olsun".
//   ürün içeriği  "<ürün> içinde ne var", "palm yağı var mı", "glutensiz mi", "laktoz var mı", "vegan mı", "tatlandırıcı var mı",
//                 "çok mu işlenmiş", "Nutri-Score'u ne", "katkı maddesi var mı". Ürün adı soruda ya da son konuşulan üründe.
//   katkı (E-kodu) "E471 nedir", "E330 zararlı mı": adı, görevi, onay ve (biliniyorsa) kabul edilebilir günlük alım
//   etiket bilgisi NOVA, Nutri-Score, trafik ışığı, paket arkası, "şekersiz" ve "doğal" ibaresi, palm yağı, alerjen ve iz,
//                 vegan etiketi, katkı maddesi ve ADI, besin çeşitliliği, öğün başına protein, tatil, sinema (bilgi bankasına eklenir)
// Kural: ürün alanları (icindekiler, alerjenler, izEser, katkilar, nova, nutriscore, palmYagi, tatlandirici, vegan, glutensiz)
// manifestten gelir; alan yoksa "bu ürünün içindekiler bilgisi henüz yok" denir, asla uydurulmaz. Çıkarım yalnız etiketteki
// metinden yapılır (ör. içindekilerde "palm" geçiyor) ve "etiket bilgisine göre" diye söylenir. Ton bilgilendirici, korkutucu değil.
import { FOODS } from './foods.js';
import * as B from './bedenSohbet.js';
import { konuEkle, KILAVUZ, ALANLAR } from './mebraBilgi.js';
import { urunBul } from './mebraUrun.js';
import { sayi, ondalik } from './ui.js';
import { KATKI_SOZLUK } from './mebraKatkiSozluk.js';

const sade = (x) => B.sadelestir(String(x ?? ''));
const kisaAd = (b) => b.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
const bir = (x) => ondalik(Math.round(x * 100) / 100);

// ---------- 1. Kaynaklı sayılar (metinlerde yalnız buradan) ----------
export const ETIKET = {
  // İngiltere ön yüz etiketi (trafik ışığı), 100 g katı gıda için eşikler
  isik: { sekerAz: 5, sekerCok: 22.5, yagAz: 3, yagCok: 17.5, doymusAz: 1.5, doymusCok: 5, tuzAz: 0.3, tuzCok: 1.5,
    kaynak: 'NHS, Food labels; İngiltere Sağlık Bakanlığı ve FSA 2016, Guide to creating a front of pack nutrition label' },
  // Beslenme beyanları (100 g; içecekte 100 ml)
  beyan: { sekersiz: 0.5, azSeker: 5, azSekerSivi: 2.5,
    kaynak: 'AB 1924/2006 Beslenme ve sağlık beyanları tüzüğü (Ek); Türk Gıda Kodeksi Beslenme ve Sağlık Beyanları Yönetmeliği (2017)' },
  // Lif hedefi: kadın 25 g, erkek 30 g (TÜBER 2022); EFSA ve DSÖ yetişkin için en az 25 g
  lif: { kadin: 25, erkek: 30, kaynak: 'Türkiye Beslenme Rehberi (TÜBER) 2022; EFSA 2010, Dietary Reference Values for carbohydrates and dietary fibre; DSÖ (WHO) 2023, Carbohydrate intake for adults and children' },
  // Öğün başına protein: kas yapımı için öğün başına yaklaşık 0,4 g/kg (en az dört öğüne yayıldığında)
  proteinOgun: { gkg: 0.4, kaynak: 'Schoenfeld BJ ve Aragon AA, J Int Soc Sports Nutr 2018;15:10 (öğün başına protein); Jäger R ve ark., ISSN Position Stand 2017' },
};
const KAYNAK_TGK = 'Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği (2017); AB 1169/2011 Gıda bilgilendirme tüzüğü';
const KAYNAK_KATKI = 'EFSA, Food additives; AB 1333/2008 Gıda katkı maddeleri tüzüğü; Türk Gıda Kodeksi Gıda Katkı Maddeleri Yönetmeliği (2013)';

// ---------- 2. Katkı maddeleri (E-kodları) ----------
// [kod, ad, görev, nerede/not, durum]; durum: 's' sayısal günlük sınır gerekmiyor (yıl ve kurum kaynakta),
// { adi: mg/kg, kurum } kabul edilebilir günlük alım. Bilinmeyen sayı yazılmaz.
const KS = (kurum) => ({ s: true, kurum });
const KA = (adi, kurum) => ({ adi, kurum });
const SOUTHAMPTON = 'AB kuralına göre bu renklendiriciyi taşıyan üründe "çocuklarda hareketlilik ve dikkat üzerinde etkisi olabilir" uyarısı yazılır.';
export const KATKILAR = [
  ['E100', 'kurkumin', 'renklendirici (sarı)', 'zerdeçaldan elde edilir; sos, hardal ve şekerlemede görülür.'],
  ['E102', 'tartrazin', 'renklendirici (sarı)', `şekerleme ve içeceklerde görülür. ${SOUTHAMPTON}`],
  ['E110', 'gün batımı sarısı', 'renklendirici (turuncu)', `şekerleme ve içeceklerde görülür. ${SOUTHAMPTON}`],
  ['E120', 'karmin (koşnil)', 'renklendirici (kırmızı)', 'küçük bir böcekten elde edilir, bu yüzden vegan değildir; şekerleme, içecek ve meyveli yoğurtta görülür.'],
  ['E129', 'allura kırmızısı', 'renklendirici (kırmızı)', `şekerleme ve içeceklerde görülür. ${SOUTHAMPTON}`],
  ['E150', 'karamel renklendirici', 'renklendirici (kahverengi)', 'şekerin ısıtılmasıyla elde edilir; kola, sos ve koyu ekmekte görülür.'],
  ['E160a', 'beta-karoten', 'renklendirici (turuncu)', 'havuca rengini veren maddedir; vücutta A vitaminine de dönüşebilir.'],
  ['E160c', 'kırmızıbiber ekstresi', 'renklendirici (kırmızı)', 'kırmızıbiberden elde edilir; cips ve soslarda görülür.'],
  ['E162', 'pancar kırmızısı', 'renklendirici (kırmızı)', 'kırmızı pancardan elde edilir; dondurma ve tatlılarda görülür.'],
  ['E170', 'kalsiyum karbonat', 'renklendirici ve asitlik düzenleyici', 'tebeşirle aynı mineraldir; bitkisel içeceklere kalsiyum için de eklenir.', KS('EFSA 2011')],
  ['E171', 'titanyum dioksit', 'renklendirici (beyaz)', 'AB\'de 2022\'den beri gıda katkısı olarak izinli değil; eski ya da ithal üründe görürsen bilgin olsun.'],
  ['E200', 'sorbik asit', 'koruyucu', 'küf ve mayayı geciktirir; peynir, ekmek ve kekte görülür.'],
  ['E202', 'potasyum sorbat', 'koruyucu', 'sorbik asidin tuzudur; peynir, sos, reçel ve içecekte görülür.'],
  ['E211', 'sodyum benzoat', 'koruyucu', 'asitli içecek, sos ve turşuda küf ve mayayı önler.', KA(5, 'EFSA 2016')],
  ['E220', 'kükürt dioksit (sülfit)', 'koruyucu ve antioksidan', 'kuru meyve ve şarapta rengi korur; sülfite duyarlı kişiler için etikette alerjen olarak belirtilir.'],
  ['E250', 'sodyum nitrit', 'koruyucu', 'sucuk, salam ve sosiste botulizm bakterisine karşı korur ve rengi verir. İşlenmiş eti seyrek yemek, tek bir katkıya bakmaktan daha önemlidir.', KA(0.07, 'EFSA 2017')],
  ['E252', 'potasyum nitrat', 'koruyucu', 'pastırma ve bazı peynirlerde kullanılır.'],
  ['E260', 'asetik asit', 'asitlik düzenleyici', 'sirkeye ekşiliğini veren asittir.'],
  ['E270', 'laktik asit', 'asitlik düzenleyici', 'yoğurt ve turşu gibi fermente gıdalarda doğal olarak oluşur.'],
  ['E290', 'karbondioksit', 'gaz', 'gazlı içeceklerin kabarcığıdır.'],
  ['E296', 'malik asit', 'asitlik düzenleyici', 'elmada doğal olarak bulunur; şekerleme ve içecekte ekşilik verir.'],
  ['E300', 'askorbik asit (C vitamini)', 'antioksidan', 'meyve suyu ve unda bozulmayı geciktirir.', KS('EFSA 2015')],
  ['E301', 'sodyum askorbat', 'antioksidan', 'C vitamininin tuzudur; işlenmiş ette rengi korur.'],
  ['E306', 'tokoferoller (E vitamini)', 'antioksidan', 'yağların acımasını geciktirir.'],
  ['E322', 'lesitin', 'emülgatör', 'çoğunlukla soya ya da ayçiçeğinden elde edilir; çikolatada yağ ile kakaoyu karıştırır. Soya alerjin varsa kaynağına bak.', KS('EFSA 2017')],
  ['E330', 'sitrik asit', 'asitlik düzenleyici ve antioksidan yardımcısı', 'limona ekşiliğini veren asittir; içecek, reçel ve konservede görülür.', KS('FAO/DSÖ JECFA')],
  ['E331', 'sodyum sitratlar', 'asitlik düzenleyici', 'sitrik asidin tuzlarıdır; eritme peyniri ve içecekte görülür.'],
  ['E334', 'tartarik asit', 'asitlik düzenleyici', 'üzümde doğal olarak bulunur.'],
  ['E338', 'fosforik asit', 'asitlik düzenleyici', 'kolaya keskin tadını verir.'],
  ['E339', 'sodyum fosfatlar', 'asitlik düzenleyici ve nem tutucu', 'işlenmiş et ve eritme peynirinde görülür.'],
  ['E401', 'sodyum aljinat', 'kıvam artırıcı', 'kahverengi deniz yosunundan elde edilir.'],
  ['E406', 'agar', 'jelleştirici', 'kırmızı deniz yosunundan elde edilir; jöle ve tatlıda kullanılır.', KS('EFSA 2016')],
  ['E407', 'karragenan', 'kıvam artırıcı', 'kırmızı deniz yosunundan elde edilir; sütlü tatlı ve dondurmada görülür.'],
  ['E410', 'keçiboynuzu gamı', 'kıvam artırıcı', 'keçiboynuzu çekirdeğinden elde edilir; dondurma ve sosta görülür.', KS('EFSA 2017')],
  ['E412', 'guar gam', 'kıvam artırıcı', 'guar fasulyesinden elde edilir; sos ve dondurmada görülür.', KS('EFSA 2017')],
  ['E414', 'arap zamkı', 'kıvam artırıcı', 'akasya ağacının reçinesidir; şekerleme ve içecekte görülür.', KS('EFSA 2017')],
  ['E415', 'ksantan gam', 'kıvam artırıcı', 'şekerin mayalanmasıyla elde edilir; sos ve glutensiz ekmekte görülür.', KS('EFSA 2017')],
  ['E420', 'sorbitol', 'tatlandırıcı ve nem tutucu', 'şeker alkolüdür; çok yenince ishal yapabilir, bu yüzden etikette uyarı yazılır.'],
  ['E422', 'gliserol', 'nem tutucu', 'kek ve şekerlemenin kurumasını geciktirir.'],
  ['E440', 'pektin', 'jelleştirici', 'meyvede doğal olarak bulunur; reçel ve jölede kullanılır.', KS('EFSA 2017')],
  ['E450', 'difosfatlar', 'kabartıcı ve asitlik düzenleyici', 'kabartma tozu, kek ve işlenmiş ette görülür.'],
  ['E460', 'selüloz', 'kıvam artırıcı ve topaklanma önleyici', 'bitki hücre duvarının yapı taşıdır; rendelenmiş peynirde görülür.'],
  ['E466', 'karboksimetil selüloz', 'kıvam artırıcı', 'selülozdan elde edilir; dondurma ve sosta görülür.'],
  ['E471', 'yağ asitlerinin mono- ve digliseritleri', 'emülgatör', 'yağ ile suyu karıştırıp kıvamı korur; ekmek, kek, dondurma ve margarinde sık görülür.', KS('EFSA 2017')],
  ['E472e', 'DATEM', 'emülgatör', 'ekmeğin hamurunu güçlendirir.'],
  ['E476', 'PGPR (poligliserol polirisinoleat)', 'emülgatör', 'çikolatayı akışkan yapar.'],
  ['E481', 'sodyum stearoil laktilat', 'emülgatör', 'ekmek ve kekte yumuşaklık sağlar.'],
  ['E500', 'sodyum karbonatlar (karbonat)', 'kabartıcı', 'mutfaktaki karbonattır; kek ve bisküvide kabartır.'],
  ['E503', 'amonyum karbonatlar', 'kabartıcı', 'bisküvide kullanılır; pişerken gaz olarak uçar.'],
  ['E621', 'monosodyum glutamat', 'aroma güçlendirici', 'domates ve peynirde doğal olarak bulunan glutamatın tuzudur; hazır çorba ve cipste görülür. Sodyum da içerir.', KA(30, 'EFSA 2017 (glutamik asit olarak)')],
  ['E627', 'disodyum guanilat', 'aroma güçlendirici', 'çoğunlukla glutamatla birlikte hazır çorba ve cipste görülür.'],
  ['E631', 'disodyum inozinat', 'aroma güçlendirici', 'çoğunlukla glutamatla birlikte hazır çorba ve cipste görülür.'],
  ['E900', 'dimetilpolisiloksan', 'köpük önleyici', 'kızartma yağında köpürmeyi önler.'],
  ['E903', 'karnauba mumu', 'parlatıcı', 'bir palmiye yaprağının mumudur; draje şekerlemede görülür.'],
  ['E904', 'gomalak (şellak)', 'parlatıcı', 'bir böceğin salgısından elde edilir, bu yüzden vegan değildir; draje ve meyve kabuğunda görülür.'],
  ['E950', 'asesülfam K', 'tatlandırıcı', 'kalorisizdir; şekersiz içecek ve sakızda görülür.'],
  ['E951', 'aspartam', 'tatlandırıcı', 'kalorisizdir; şekersiz içecek ve sakızda görülür. Fenilalanin kaynağıdır, bu yüzden fenilketonüri hastaları için etikette uyarı yazılır. DSÖ 2023 değerlendirmesinde günlük sınır değişmedi.', KA(40, 'EFSA 2013; FAO/DSÖ JECFA 2023')],
  ['E952', 'siklamat', 'tatlandırıcı', 'kalorisizdir; şekersiz içecek ve masa tatlandırıcısında görülür.'],
  ['E954', 'sakarin', 'tatlandırıcı', 'kalorisizdir; masa tatlandırıcısında görülür.'],
  ['E955', 'sukraloz', 'tatlandırıcı', 'şekerden elde edilen kalorisiz tatlandırıcıdır.', KA(15, 'AB Gıda Bilimsel Komitesi (SCF, bugünkü EFSA\'nın öncülü) 2000')],
  ['E960', 'steviol glikozitleri (stevya)', 'tatlandırıcı', 'stevya bitkisinden elde edilir; kalorisizdir.', KA(4, 'EFSA 2010 (steviol olarak)')],
  ['E965', 'maltitol', 'tatlandırıcı', 'şeker alkolüdür; çok yenince ishal yapabilir, etikette uyarı yazılır.'],
  ['E967', 'ksilitol', 'tatlandırıcı', 'şeker alkolüdür; sakızda görülür, çok yenince ishal yapabilir.'],
  ['E968', 'eritritol', 'tatlandırıcı', 'şeker alkolüdür; neredeyse kalorisizdir.'],
  ['E1422', 'asetillenmiş dinişasta adipat', 'kıvam artırıcı (modifiye nişasta)', 'yoğurt, puding ve sosta kıvam verir.'],
  ['E1442', 'hidroksipropil dinişasta fosfat', 'kıvam artırıcı (modifiye nişasta)', 'puding ve sosta kıvam verir.'],
  ['E1520', 'propilen glikol', 'nem tutucu ve taşıyıcı', 'aroma maddelerini çözmek için az miktarda kullanılır.'],
].map(([kod, ad, gorev, not, durum = null]) => ({ kod, ad, gorev, not, durum }));
// 17 Aralık (koordinatör): katkı sözlüğü (tools/veri/katki-sozlugu.json → js/mebraKatkiSozluk.js, 137 kod, EFSA görüşü
// bağlantılı) bu listeyle birleşir. Kural: ad, görev ve not elle yazılmış listeden (daha açıklayıcı); sözlükte olup listede
// olmayan kod sözlükten gelir. Günlük alım (ADI) çakışırsa kaynağı bağlantılı olan (EFSA görüşü) seçilir; sözlükte sayı yoksa
// (null: bilinmiyor) listedeki kaynaklı sayı kalır. Sözlükte EFSA bağlantısı varsa kaynağa eklenir.
const islevYaz = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
function birlestirKatki(liste, sozluk) {
  const m = new Map(liste.map((x) => [x.kod.toLowerCase(), { ...x, link: null, kaynakli: false }]));
  for (const [kod, s] of Object.entries(sozluk)) {
    const anahtar = kod.toLowerCase();
    const x = m.get(anahtar);
    const efsa = s.yil ? `EFSA ${s.yil}` : 'EFSA';
    if (x) {
      if (s.adi != null && s.link && x.durum?.adi !== s.adi) x.durum = { adi: s.adi, kurum: efsa };
      else if (s.adi != null && !x.durum) x.durum = { adi: s.adi, kurum: efsa };
      if (s.link) { x.link = s.link; x.kaynakli = true; }
      if (s.risk === 'yüksek' && x.durum?.adi) x.risk = true;
      continue;
    }
    if (!s.islev?.length && !s.ad) continue;
    m.set(anahtar, { kod, ad: s.ad, gorev: islevYaz(s.islev || []), not: '', durum: s.adi != null ? { adi: s.adi, kurum: efsa } : null,
      link: s.link, kaynakli: !!s.link, risk: s.risk === 'yüksek' && s.adi != null, sozluk: true });
  }
  return m;
}
const KATKI = birlestirKatki(KATKILAR, KATKI_SOZLUK);
export const KATKI_SAYISI = KATKI.size;
// "E471", "e 471", "e-330", "E150d" → katkı (E150a–d gibi alt harfler ana koda düşer)
export function katkiKodu(x) {
  const m = String(x || '').toLowerCase().replace(/^en:/, '').match(/^e ?-?(\d{3,4}|14xx)([a-z]{0,4})$/);
  return m ? `e${m[1]}${m[2]}` : null;
}
export function katkiBul(kod) {
  const k = katkiKodu(kod);
  if (!k) return null;
  // Tam kod (E322i), sonra alt harfsiz ana kod (E322, E160a → E160)
  return KATKI.get(k) || KATKI.get(k.replace(/(i+|[a-h]i*)$/, '')) || KATKI.get(k.match(/^e(\d+|14xx)/)[0]) || null;
}
const KOD_RE = /(^| )e ?(\d{3,4})( ?([a-i]|ii|iii))?( |$)/;
// Sorudan kod: "e471 nedir", "e 330 zararli mi"; kalori sorusu ("e 200 kalori") sayılmaz
export function katkiSorusu(n) {
  const m = String(n || '').match(KOD_RE);
  if (!m || /(kcal|kalori|gram|gr|ml|adim|kilo|kg)( |$)/.test(n.slice(m.index + m[0].length))) return null;
  return `e${m[2]}${m[4] && m[4].length === 1 ? m[4] : ''}`;
}
// Katkı cevabı. kilo: profildeki kilo (ADI kişiye çevrilir)
export function katkiCevabi(kod, { kilo = null } = {}) {
  const x = katkiBul(kod);
  const yaz = `E${String(kod).replace(/^e ?-?/i, '').toLowerCase()}`;
  if (!x) {
    return { metin: `${yaz} kodunu listemde bulamadım; uydurmak istemem. Paketteki içindekiler listesinde kodun yanında katkının adı ve görevi de yazar. Genel kuralı istersen anlatayım: E kodlu her katkı AB'de ve Türk Gıda Kodeksi'nde onaydan geçmiştir.`,
      kaynak: KAYNAK_KATKI, adimlar: ['Kodu okudum', 'Katkı listemde aradım', 'Bulamadım; uydurmuyorum'], bulundu: false };
  }
  const cumle = [x.not ? `${x.kod}: ${x.ad}. Görevi ${x.gorev}; ${x.not}` : `${yaz}${x.ad ? `: ${x.ad}` : ''}.${x.gorev ? ` Görevi ${x.gorev}.` : ''}`];
  if (x.kod !== 'E171') cumle.push('AB\'nin ve Türk Gıda Kodeksi\'nin izinli katkı listesinde; hangi üründe ne kadar kullanılacağı sınırlıdır.');
  if (x.durum?.s) cumle.push(`${x.durum.kurum} değerlendirmesine göre olağan kullanımda sayısal bir günlük sınır koymaya gerek görülmedi.`);
  else if (x.durum?.adi) {
    const kisi = kilo ? ` Senin kilonda bu yaklaşık ${sayi(Math.round(x.durum.adi * kilo * 10) / 10)} mg eder.` : '';
    cumle.push(`Kabul edilebilir günlük alımı vücut ağırlığının kilogramı başına ${bir(x.durum.adi)} mg (${x.durum.kurum}).${kisi}`);
    if (x.risk) cumle.push('EFSA, bu katkıyı çok sık tüketen bazı gruplarda bu düzeye yaklaşılabileceğini not etti; aynı katkıyı taşıyan ürünleri çeşitlendirmek yeter.');
  }
  cumle.push('Tek bir koddan çok, ürünün şekerine, tuzuna ve doymuş yağına bakmak daha çok işe yarar.');
  return { metin: cumle.join(' '), kaynak: `${KAYNAK_KATKI}${x.durum?.kurum ? `; ${x.durum.kurum}` : ''}${x.link ? ` (${x.link})` : ''}`, adimlar: ['Kodu okudum', `Katkı listemde buldum: ${x.ad || yaz}`, 'Görevini ve onay durumunu yazdım'], bulundu: true, katki: x };
}

// ---------- 3. Ürün içeriği ----------
const liste = (x) => (x == null || x === '' ? null : Array.isArray(x) ? x.filter((y) => y != null && y !== '').map(String) : String(x).split(/[,;]/).map((t) => t.trim()).filter(Boolean));
const evet = (x) => (x === true || /^(evet|var|true|1|yes)$/i.test(String(x ?? '')) ? true : x === false || /^(hayir|hayır|yok|false|0|no)$/i.test(String(x ?? '')) ? false : null);
const temizEtiket = (x) => String(x).replace(/&quot;|&amp;|&#39;/g, '').replace(/^[a-z]{2}:/i, '').replace(/[-_]/g, ' ').trim();
// Alerjen adları (Open Food Facts etiketleri ya da Türkçe metin) → Türkçe
const ALERJEN = [[/gluten|bugday|wheat|arpa|cavdar|barley|rye/, 'gluten'], [/milk|sut|laktoz|lactose/, 'süt'], [/egg|yumurta/, 'yumurta'], [/soy|soya/, 'soya'],
  [/peanut|yer fistigi|yerfistigi/, 'yer fıstığı'], [/nuts|findik|badem|ceviz|antep|fistik|kaju|hazelnut|almond/, 'sert kabuklu yemiş'], [/sesame|susam/, 'susam'],
  [/sulph|sulfit|sulfur|kukurt/, 'sülfit'], [/mustard|hardal/, 'hardal'], [/celery|kereviz/, 'kereviz'], [/fish|balik/, 'balık'], [/crustacean|kabuklu deniz|karides/, 'kabuklu deniz ürünü'],
  [/mollus|yumusakca|midye/, 'yumuşakça'], [/lupin|aci bakla/, 'acı bakla']];
const alerjenAd = (x) => { const y = sade(temizEtiket(x)); return ALERJEN.find(([r]) => r.test(y))?.[1] || temizEtiket(x); };
const birlestir = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
// Ürünün hiç içerik alanı yoksa "içindekiler bilgisi", bazı alanları varsa sorulan alanın adı söylenir
const YOK = (b, alan = null) => `Bu ürünün ${alan && icerikVarMi(b) ? alan : 'içindekiler'} bilgisi henüz yok${b ? ` (${kisaAd(b)})` : ''}; uydurmak istemem.`;
const ALAN_AD = { palm: 'palm yağı', gluten: 'gluten', laktoz: 'süt ve laktoz', vegan: 'vegan', tatlandirici: 'tatlandırıcı', alerjen: 'alerjen', islenmis: 'işlenme (NOVA)', nutriscore: 'Nutri-Score', katkilar: 'katkı' };
const YOK_EK = 'Paketin arkasındaki içindekiler listesine bakarsan en doğru bilgiyi orada bulursun.';
// Ürün içerik alanları: hangileri var
export const ICERIK_ALANLARI = ['icindekiler', 'alerjenler', 'izEser', 'katkilar', 'nova', 'nutriscore', 'palmYagi', 'tatlandirici', 'vegan', 'glutensiz'];
// 1.20 birleşimi: katalog içerik verisini ürün kaydından js/urunDetay.js DETAY'a taşıdı (kısa anahtarlar, tools/paketli-uret.mjs
// detayKaydi). Mebran onu tembel yükler: sohbet açılınca boşta (mebraEkran), en geç ilk soruda (mebraEkran sor bekler).
// İlk açılışa girmez; ~0,9 MB yalnız Mebran kullanılınca iner.
let DETAY = null, detaySoz = null;
export const icerikYukle = () => (detaySoz ||= import('./urunDetay.js').then((m) => { DETAY = m.DETAY || {}; }).catch(() => { detaySoz = null; }));
export const icerikYuklendi = () => !!DETAY;
// DETAY kaydı → manifest alan adları (ürün kaydında alan varsa o önce gelir)
export function icerikKaydi(b) {
  const d = b && DETAY?.[b.id];
  if (!d || ICERIK_ALANLARI.some((k) => b[k] != null && b[k] !== '')) return b;
  const x = { ...b };
  if (d.ic) x.icindekiler = d.ic;
  if (d.al) x.alerjenler = d.al;
  if (d.iz) x.izEser = d.iz;
  if (d.ka) x.katkilar = d.ka;
  if (d.nv) x.nova = d.nv;
  if (d.ns) x.nutriscore = d.ns;
  if (typeof d.pm === 'boolean') x.palmYagi = d.pm;
  if (d.tl?.length) x.tatlandirici = d.tl; else if (typeof d.tt === 'boolean') x.tatlandirici = d.tt;
  if (typeof d.vg === 'boolean') x.vegan = d.vg;
  if (typeof d.gl === 'boolean') x.glutensiz = d.gl;
  return x;
}
export const icerikVarMi = (b) => !!b && ICERIK_ALANLARI.some((k) => { const v = icerikKaydi(b)[k]; return v != null && v !== ''; });
const NOVA = { 1: 'işlenmemiş ya da az işlenmiş yiyecek (birinci grup)', 2: 'mutfak malzemesi (ikinci grup: yağ, tuz, şeker gibi)', 3: 'işlenmiş gıda (üçüncü grup: peynir, ekmek, konserve gibi)', 4: 'ultra işlenmiş ürün (dördüncü grup)' };
const NUTRI = { a: 'en dengeli grup', b: 'dengeli', c: 'orta', d: 'şeker, doymuş yağ ya da tuzu yüksekçe', e: 'şeker, doymuş yağ ya da tuzu yüksek' };
const TATLANDIRICI_KOD = /^e(95\d|96\d|420|421)/;
const HAYVANSAL = /(sut|peynir|yogurt|tereyag|krema|peynir alti|whey|kazein|laktoz|yumurta|(^| )bal( |$)|jelatin|e120|e904|karmin|et suyu|tavuk|dana|balik|ton baligi|milk|whey|butter|cream|(^| )egg|honey|gelatin|casein|lactose)/;

const katkiEtiket = (k, gorev = false) => (!k.x ? k.kod : `${k.kod} (${[k.x.ad, gorev || !k.x.ad ? k.x.gorev : null].filter(Boolean).join(', ')})`);
function katkiListesi(b) {
  const l = liste(b.katkilar);
  if (!l) return null;
  return l.map((k) => { const kod = katkiKodu(temizEtiket(k).replace(/ /g, '')); return { kod: kod ? `E${kod.slice(1)}` : temizEtiket(k), x: kod ? katkiBul(kod) : null }; });
}
// Ürün içerik cevabı: soru türü × alan; yalnız etiket bilgisi kullanılır
export function icerikCevabi(b, soru) {
  b = icerikKaydi(b);
  const ad = kisaAd(b);
  const ic = b.icindekiler ? String(b.icindekiler) : null;
  const icS = ic ? sade(ic) : '';
  const al = liste(b.alerjenler)?.filter((x) => !/(icermemektedir|icermez|yoktur)/.test(sade(x))).map(alerjenAd) || null;
  const iz = liste(b.izEser)?.map(alerjenAd) || null;
  const ka = katkiListesi(b);
  const adim = ['Sorunu okudum', `Ürünü buldum: ${b.ad}`];
  const sonuc = (metin, ek = []) => ({ metin, adimlar: [...adim, ...ek], kaynak: 'Ürünün etiketi (Open Food Facts); Türk Gıda Kodeksi Etiketleme Yönetmeliği (2017)' });
  const yok = (ek = '') => ({ ...sonuc(`${YOK(b, ALAN_AD[soru])} ${ek || YOK_EK}`, ['Etiket alanlarına baktım', 'Bu bilgi henüz yok']), yok: true });
  if (soru === 'icindekiler') {
    if (!ic && !al && !ka) return yok();
    const p = [];
    if (ic) {
      const kisa = ic.length > 220 ? `${ic.slice(0, 220).replace(/[,;]?\s+\S*$/, '')}…` : ic;
      const ilk = ic.split(/[,;(]/)[0].trim();
      p.push(`${ad} içindekiler (etiketten): ${kisa}.`.replace(/\.\.$/, '.'));
      if (ilk) p.push(`Liste çoktan aza yazılır; en çok bulunan ${ilk.toLocaleLowerCase('tr')}.`);
    }
    if (al?.length) p.push(`Alerjen olarak ${birlestir([...new Set(al)])} yazıyor.`);
    if (iz?.length) p.push(`İz miktarda ${birlestir([...new Set(iz)])} içerebilir.`);
    if (ka?.length) p.push(`Katkı maddeleri: ${ka.slice(0, 6).map((k) => katkiEtiket(k)).join(', ')}${ka.length > 6 ? ' ve diğerleri' : ''}.`);
    return sonuc(p.join(' '), ['İçindekiler listesini okudum']);
  }
  if (soru === 'palm') {
    // palmYagi: evet / hayır / bilinmiyor. Bilinmiyorsa içindekilerde "palm" aranır; türü yazılmamış "bitkisel yağ" varsa karar verilmez.
    let v = evet(b.palmYagi), cikarim = false;
    if (v == null && ic) {
      if (/palm/.test(icS)) v = true;
      else if (!/(bitkisel yag|vegetable oil|vegetable fat|bitkisel margarin)/.test(icS)) { v = false; cikarim = true; }
    }
    if (v == null) return yok(ic ? 'İçindekilerde türü yazılmamış bitkisel yağ var; palm olup olmadığını etiketten çıkaramıyorum.' : '');
    return sonuc(v ? `Etiket bilgisine göre ${ad} palm yağı içeriyor. Palm yağı doymuş yağı yüksek bir bitkisel yağdır; ara sıra yemek sorun değil, sık yiyorsan etiketteki doymuş yağa bakıp daha düşük olanı seçebilirsin.`
      : cikarim ? `${ad} içindekiler listesinde palm yağı geçmiyor. Yine de toplam yağ ve doymuş yağ satırına bakmak iyi olur.`
        : `Etiket bilgisine göre ${ad} palm yağı içermiyor. Yine de toplam yağ ve doymuş yağ satırına bakmak iyi olur.`, ['Palm yağı alanına baktım']);
  }
  if (soru === 'gluten') {
    // glutensiz alanı yalnız etikette "glutensiz" beyanı varsa dolu; yoksa alerjen ve içindekilerden çıkarım, beyan olmadığı söylenir
    let v = evet(b.glutensiz), cikarim = false;
    if (v == null && al) { v = !al.includes('gluten') && !(iz || []).includes('gluten') && (ic ? !/(bugday|arpa|cavdar|yulaf|irmik|bulgur|wheat|barley|rye|oat|malt)/.test(icS) : true); cikarim = true; }
    if (v == null) return yok('Çölyakın varsa paketteki "glutensiz" ibaresine bak; emin olmadığında doktoruna ya da diyetisyenine danış.');
    if (cikarim && v) return sonuc(`${ad} alerjen listesinde gluten yazmıyor; ama pakette "glutensiz" beyanı yok.${iz?.includes('gluten') ? ' Ayrıca iz miktarda gluten içerebilir.' : ''} Çölyakın varsa yalnız "glutensiz" yazan ürünlere güven.`, ['Alerjen bilgisine baktım']);
    return sonuc(v ? `Etiket bilgisine göre ${ad} glutensiz; üretici bunu pakette beyan etmiş.${iz?.includes('gluten') ? ' Ama iz miktarda gluten içerebilir.' : ''} Çölyakın varsa iz uyarısını da kontrol et.`
      : `Etiket bilgisine göre ${ad} gluten içeriyor (buğday, arpa, çavdar ya da yulaf). Çölyakın ya da gluten duyarlılığın yoksa bu bir sorun değil.`, ['Gluten bilgisine baktım']);
  }
  if (soru === 'laktoz') {
    if (!al && !ic) return yok();
    const sut = (al || []).includes('süt') || /(sut|peynir|yogurt|tereyag|krema|laktoz|peynir alti|whey)/.test(icS);
    const izSut = (iz || []).includes('süt');
    return sonuc(sut ? `Etiket bilgisine göre ${ad} süt içeriyor, bu yüzden laktoz da bulunabilir. Laktoza hassassan az miktarda deneyip vücudunun tepkisine bakabilir ya da laktozsuz seçeneğe yönelebilirsin.`
      : `Etiket bilgisine göre ${ad} içinde süt yazmıyor.${izSut ? ' Ama iz miktarda süt içerebilir.' : ''} Süt alerjin varsa paketteki alerjen satırını yine kontrol et.`, ['Alerjen ve içindekiler bilgisine baktım']);
  }
  if (soru === 'vegan') {
    // vegan alanı yalnız etikette beyan varsa dolu (true); yoksa içindekilerden çıkarım yapılır ve beyan olmadığı söylenir
    let v = evet(b.vegan), cikarim = false;
    if (v == null && ic) { v = !HAYVANSAL.test(icS) && !(ka || []).some((k) => /E120|E904/.test(k.kod)); cikarim = true; }
    if (v == null) return yok();
    if (cikarim) {
      return sonuc(v ? `${ad} içindekiler listesinde hayvansal bir içerik görünmüyor; ama pakette vegan beyanı yok. Emin olmak istersen vegan logosuna bak.`
        : `${ad} vegan değil; içindekilerde süt, yumurta, bal, jelatin ya da hayvan kaynaklı bir katkı var.`, ['İçindekiler listesine baktım']);
    }
    return sonuc(v ? `Etiket bilgisine göre ${ad} vegan; üretici bunu pakette beyan etmiş.`
      : `Etiket bilgisine göre ${ad} vegan değil; içinde süt, yumurta, bal, jelatin ya da hayvan kaynaklı bir katkı var.`, ['Vegan bilgisine baktım']);
  }
  if (soru === 'tatlandirici') {
    let l = Array.isArray(b.tatlandirici) ? b.tatlandirici.map(temizEtiket) : null;
    let v = l ? l.length > 0 : evet(b.tatlandirici);
    if (v == null && ka) { const t = ka.filter((k) => TATLANDIRICI_KOD.test(k.kod.toLowerCase())); v = t.length > 0; l = t.map((k) => katkiEtiket(k)); }
    if (v == null && ic) v = /(aspartam|sukraloz|asesulfam|steviol|stevia|sakarin|siklamat|sorbitol|maltitol|ksilitol|eritritol)/.test(icS);
    if (v == null) return yok();
    return sonuc(v ? `Etiket bilgisine göre ${ad} tatlandırıcı içeriyor${l?.length ? `: ${birlestir(l)}` : ''}. İzinli tatlandırıcılar güvenlik değerlendirmesinden geçmiştir; tatlı tadına alışmamak için yine de ölçülü tüketmek iyi olur.`
      : `Etiket bilgisine göre ${ad} tatlandırıcı içermiyor. Şeker satırına da bakmayı unutma.`, ['Tatlandırıcı bilgisine baktım']);
  }
  if (soru === 'alerjen') {
    if (!al && !iz) return yok();
    const p = [al?.length ? `Etiket bilgisine göre ${ad} şu alerjenleri içeriyor: ${birlestir([...new Set(al)])}.` : `Etiket bilgisine göre ${ad} için alerjen yazılmamış.`];
    if (iz?.length) p.push(`İz miktarda ${birlestir([...new Set(iz)])} içerebilir; aynı tesiste bu maddelerle çalışılıyor demektir.`);
    p.push('Alerjin varsa paketin üzerindeki koyu yazılı satırı her alışverişte yeniden kontrol et; tarifler değişebilir.');
    return sonuc(p.join(' '), ['Alerjen bilgisine baktım']);
  }
  if (soru === 'islenmis') {
    const n = Number(b.nova);
    if (!NOVA[n]) return yok('NOVA grubu da etikette yazmaz; ürünün içindekiler listesi kısaysa ve mutfakta kullandığın malzemelerden oluşuyorsa az işlenmiştir.');
    return sonuc(`${ad} NOVA sınıflamasında ${NOVA[n]}. ${n === 4 ? 'Ara sıra yemek sorun değil; günlük beslenmenin çoğunu az işlenmiş yiyeceklerden kurmak yeter.' : 'İşlenme derecesi düşük; yine de kalori, şeker ve tuz için besin tablosuna bak.'}`, ['NOVA grubuna baktım']);
  }
  if (soru === 'nutriscore') {
    const h = String(b.nutriscore || '').trim().toLowerCase().replace(/^nutri ?score ?/, '');
    if (!NUTRI[h]) return yok('Nutri-Score harfi her pakette basılı değildir; Türkiye\'de zorunlu bir etiket değil.');
    return sonuc(`${ad} için Nutri-Score ${h.toUpperCase()}: ${NUTRI[h]}. Bu harf en çok aynı raftaki benzer ürünleri karşılaştırırken işe yarar; porsiyonu ve günlük toplamı da hesaba kat.`, ['Nutri-Score alanına baktım']);
  }
  if (soru === 'katkilar') {
    if (!ka) return ic ? sonuc(`${ad} için ayrı bir katkı listesi yok; içindekilerde E ile başlayan kodlar varsa onlar katkıdır. Bir kodu sorarsan ne işe yaradığını anlatırım.`, ['Katkı alanına baktım']) : yok();
    if (!ka.length) return sonuc(`Etiket bilgisine göre ${ad} katkı maddesi içermiyor.`, ['Katkı alanına baktım']);
    return sonuc(`${ad} etiketinde ${sayi(ka.length)} katkı var: ${ka.slice(0, 6).map((k) => katkiEtiket(k, true)).join('; ')}${ka.length > 6 ? ' ve diğerleri' : ''}. Hepsi onaydan geçmiş katkılardır; bir kodu ayrıca sorabilirsin.`, ['Katkı listesini okudum']);
  }
  return yok();
}

// ---------- 4. Niyet ----------
// Soru türü (sadeleştirilmiş metin): sıra önemli (özgülden genele)
const SORU = [
  ['palm', /(^| )palm( |$)|palm ?yag|palmiye yag/],
  ['gluten', /gluten/],
  ['laktoz', /laktoz|(^| )sut (var|iceri|var mi)/],
  ['vegan', /(^| )(vegan|vejetaryen|vejeteryan|vegan mi)( |$)|hayvansal (icerik|urun) var/],
  ['tatlandirici', /tatlandirici|aspartam|sukraloz|asesulfam|sakarin/],
  ['alerjen', /alerjen|iz miktar|eser miktar/],
  ['nutriscore', /nutri ?(score|skor|scor)/],
  ['islenmis', /(^| )nova( |$)|cok mu islenmis|islenmis mi|ultra islenmis mi|ne kadar islenmis|islenmislik/],
  ['katkilar', /katki (maddesi |maddeleri )?(var|neler|iceriyor|hangi)|katkilari (neler|ne)|katki listesi|e kodlari (neler|var)/],
  ['icindekiler', /icinde ne(ler)? var|icindekiler|icerigi (ne|neler)|icinde neler|neyden yapil|nelerden (olusur|yapil)|hangi malzemeler|icerik listesi|neler katil/],
];
// Ürün adını ayırmak için soru sözleri
const SOZ = /(^| )(icinde|icindekiler|icindekileri|icerigi|icerik|listesi|neler|ne|var|mi|mu|yok|palm|palmiye|yagi|yag|gluten|glutensiz|glutenli|laktoz|laktozsuz|vegan|vejetaryen|tatlandirici|tatlandiricili|alerjen|alerjenler|alerjenleri|iz|eser|miktar|miktarda|icerir|iceriyor|icerebilir|nutri|score|skor|nutriscore|nova|grubu|sinifi|cok|islenmis|ultra|ne kadar|kadar|katki|katkilar|katkilari|maddesi|maddeleri|hangi|neyden|yapilir|yapilmis|olusur|bunun|bunda|bunu|bu|onun|onda|sunun|urunun|urunde|urun|peki|acaba|sence|sut|hayvansal|e|kodlari|malzemeler|olur|degil)(?= |$)/g;
const ZAMIRLI = /(^| )(bunun|bunda|onun|onda|sunun|bu urun|bu urunun|bunlarin|bu)( |$)/;
// Döner { tur: 'icerik', soru, b } (b null: hangi ürün sorulur) ya da null (genel soru bilgi bankasına)
export function icerikNiyeti(n, baglam = {}) {
  const x = SORU.find(([, r]) => r.test(n));
  if (!x) return null;
  const soru = x[0];
  const kalan = n.replace(SOZ, ' ').replace(/\s+/g, ' ').trim();
  let b = null, adaylar = null;
  if (kalan && kalan.split(' ').some((w) => w.length >= 3)) {
    const u = urunBul(kalan);
    if (u?.b && u.guclu) b = u.b;
    else if (u?.adaylar?.length) adaylar = u.adaylar;
  }
  // Değer sorusu ("Harras Laktozsuz Kefir kaç kalori", "glutensiz granola proteini") ürün kataloğunda kalır. Ürünün kendi
  // adındaki sözler ("Pınar Protein Çilek") sayılmaz.
  const adSoz = new Set(b ? sade(`${b.marka || ''} ${b.ad}`).split(' ') : []);
  const disi = n.split(' ').filter((w) => !adSoz.has(w)).join(' ');
  if (/(^| )(kalori|kalorisi|kcal|protein|proteini|seker|sekeri|lif|lifi|tuz|tuzu|gram|ekle|oner|yerine|hangisi|daha)( |$)/.test(disi)) return null;
  if (/(^| )kac( |$)/.test(disi) && !['nutriscore', 'islenmis'].includes(soru)) return null;
  if (adaylar) return { tur: 'sec', soru, adaylar };
  // Son ürün yalnız ürüne dair soruda: "palm yağı zararlı mı", "glutensiz ne demek" genel bilgidir
  const genel = /(^| )(nedir|ne demek|zararli|zararlimi|saglikli|faydali|nasil|neden|niye|onemli|gerekli|beslenmeli)( |$)/.test(n);
  const son = baglam.besin && !genel ? FOODS.find((f) => f.id === baglam.besin && f.marka) : null;
  const kisa = !kalan || kalan.split(' ').length <= 1;
  if (!b && son && (kisa || ZAMIRLI.test(n))) b = son;
  if (b) return { tur: 'icerik', soru, b };
  // Ürünsüz kısa soru: içindekiler için hangi ürün sorulur; diğerleri genel bilgi (bilgi bankası)
  if (soru === 'icindekiler' && kisa) return { tur: 'icerik', soru, b: null };
  return null;
}

// ---------- 5. Bilgi bankası konuları (etiket, katkı, diyetisyen) ----------
Object.assign(ALANLAR, { katki: 'Katkı maddeleri' });
const KL = KILAVUZ;
const ISIK = ETIKET.isik;
const BEYAN = ETIKET.beyan;
export const ICERIK_KONULARI = [
  { id: 'nova', alan: 'etiket', k: [['nova ne demek', 20], ['nova nedir', 20], ['nova sinifi', 20], ['nova grubu', 20], ['nova siniflamasi', 20], ['nova', 15], ['islenmislik derecesi', 18], ['ne kadar islenmis', 16], ['cok mu islenmis', 16], ['islenmis gida ne demek', 17]],
    c: 'NOVA, yiyecekleri ne kadar işlendiklerine göre dört gruba ayıran bir sınıflamadır. Birinci grup taze ya da az işlenmiş yiyecekler, ikinci grup yağ, tuz ve şeker gibi mutfak malzemeleri, üçüncü grup peynir, ekmek ve konserve gibi işlenmiş gıdalar, dördüncü grup paketli atıştırmalık ve şekerli içecek gibi ultra işlenmiş ürünlerdir. NOVA besin değerini değil işlenme derecesini gösterir; kalori, şeker ve tuz için yine besin tablosuna bak.',
    cip: ['Ultra işlenmiş gıda nedir?', 'Nutri-Score ne?', 'Paket arkasını nasıl okurum?'], kaynak: 'FAO 2019, Ultra-processed foods, diet quality, and health using the NOVA classification system (Monteiro CA ve ark.)' },
  { id: 'nutriscore', alan: 'etiket', k: [['nutri score', 20], ['nutriscore', 20], ['nutri skor', 20], ['nutriskor', 20], ['nutri scor', 20], ['a dan e ye harf', 18], ['harfli etiket', 17], ['besin skoru', 16]],
    c: 'Nutri-Score, paketin ön yüzündeki A\'dan E\'ye harf ve yeşilden kırmızıya renk etiketidir. Ürünün 100 gramındaki kalori, şeker, doymuş yağ ve tuz puanı düşürür; lif, protein ve sebze-meyve payı puanı yükseltir. En çok aynı raftaki benzer ürünleri karşılaştırırken işe yarar; Türkiye\'de zorunlu değildir, her pakette görmeyebilirsin.',
    cip: ['NOVA ne demek?', 'Trafik ışığı etiketi nasıl okunur?', 'Paket arkasını nasıl okurum?'], kaynak: 'Santé publique France, Nutri-Score; IARC (DSÖ) 2021, Nutri-Score değerlendirme özeti' },
  { id: 'trafik-isigi', alan: 'etiket', k: [['trafik isigi', 20], ['trafik isigi etiketi', 20], ['renkli etiket', 18], ['kirmizi sari yesil etiket', 20], ['renk kodlu etiket', 20], ['etiketteki renkler', 18], ['etiket kirmizi', 16]],
    c: () => `Trafik ışığı etiketi şeker, yağ, doymuş yağ ve tuzu renkle gösterir: yeşil az, sarı orta, kırmızı yüksek. Ürünün 100 gramında şeker ${bir(ISIK.sekerAz)} g ve altıysa yeşil, ${bir(ISIK.sekerCok)} g üstündeyse kırmızıdır; tuzda yeşil ${bir(ISIK.tuzAz)} g ve altı, kırmızı ${bir(ISIK.tuzCok)} g üstüdür. Sepetin çoğu yeşil ve sarı olsun; kırmızı olanları ara sıra ve küçük porsiyonla seçmek yeter.`,
    cip: ['Nutri-Score ne?', 'Etikette tuz nasıl okunur?', 'Şekerin gizli adları neler?'], kaynak: ISIK.kaynak },
  { id: 'paket-arkasi', alan: 'etiket', k: [['ambalaj arkasi', 19], ['arka etiket', 18], ['bes adimda etiket', 20]],
    c: 'Paket arkasını beş adımda oku: önce 100 g sütununu ve porsiyon gramını bul, sonra kaloriye bak. Üçüncü adım şeker, doymuş yağ ve tuz; dördüncü adım içindekiler listesinin ilk üç sırası, çünkü liste çoktan aza yazılır. Son adım koyu yazılan alerjenler ve "iz miktarda içerebilir" notu. Ön yüzdeki sözler değil, bu tablo belirleyicidir.',
    cip: ['Trafik ışığı etiketi nasıl okunur?', 'Şekerin gizli adları neler?', 'Etiketteki porsiyon ne demek?'], kaynak: `${KAYNAK_TGK}; NHS, Food labels` },
  { id: 'katki-maddesi', alan: 'katki', k: [['katki maddesi nedir', 20], ['katki maddesi ne demek', 20], ['katki maddesi ne', 19], ['e numarasi', 18], ['e ile baslayan', 19], ['katki nedir', 18]],
    c: 'Katkı maddeleri gıdaya renk, kıvam, raf ömrü ya da tat için az miktarda eklenen maddelerdir; E harfi ve bir sayı, Avrupa\'daki ortak kodlarıdır. Bir katkı ancak EFSA güvenli bulduktan sonra AB listesine, Türkiye\'de de Türk Gıda Kodeksi listesine girer ve hangi üründe ne kadar kullanılacağı sınırlanır. Birçoğu sitrik asit (E330) ya da C vitamini (E300) gibi doğada da bulunan maddelerdir. Kodlardan çekinmek yerine ürünün şeker, tuz ve doymuş yağına bakmak daha çok işe yarar.',
    cip: ['Kabul edilebilir günlük alım ne?', 'E330 zararlı mı?', 'E471 nedir?'], kaynak: KAYNAK_KATKI },
  { id: 'adi', alan: 'katki', k: [['kabul edilebilir gunluk alim', 20], ['gunluk alim siniri', 18], ['adi degeri', 18], ['katki siniri', 17], ['katkinin siniri', 17], ['gunluk kabul edilebilir', 20]],
    c: 'Kabul edilebilir günlük alım (ADI), bir katkının ömür boyu her gün alınsa bile sağlık riski oluşturmayacağı miktardır ve vücut ağırlığının kilogramı başına verilir. Hayvan çalışmalarında etki görülmeyen düzey genellikle yüz kat güvenlik payıyla bölünerek bulunur. Bir gün bu miktarın üstüne çıkmak tehlike anlamına gelmez, çünkü sınır uzun süreli ortalamaya göredir. Bazı katkılar için sayısal bir sınıra bile gerek görülmez.',
    cip: ['Katkı maddesi nedir?', 'Aspartam zararlı mı?', 'E330 zararlı mı?'], kaynak: 'EFSA, Glossary: Acceptable daily intake (ADI); FAO/DSÖ JECFA, Principles and methods for the risk assessment of chemicals in food (2009)' },
  { id: 'etiket-sekersiz', alan: 'etiket', k: [['sekersiz ne demek', 20], ['seker ilavesiz', 20], ['ilave sekersiz', 20], ['ilave seker yok', 19], ['az sekerli ne demek', 20], ['sekersiz yaziyor', 19], ['sekersiz urun', 17], ['sekersiz yazan', 19], ['katkisiz seker', 16]],
    c: () => `Beslenme beyanı kurallarına göre "şekersiz" yazan ürünün 100 gramında en çok ${bir(BEYAN.sekersiz)} g şeker olur. "Şeker ilavesiz" ise üretimde şeker ya da bal gibi tatlı bir şey eklenmediği anlamına gelir; meyveden ya da sütten gelen doğal şeker yine bulunabilir. "Az şekerli" için sınır 100 gramda ${bir(BEYAN.azSeker)} g, içecekte 100 ml'de ${bir(BEYAN.azSekerSivi)} g'dır. Şekersiz ürün kalorisiz değildir; kaloriye ve yağa yine bak.`,
    cip: ['Light ürünler daha mı az kalorili?', 'Şekerin gizli adları neler?', 'Tatlandırıcı zararlı mı?'], kaynak: BEYAN.kaynak },
  { id: 'etiket-dogal', alan: 'etiket', k: [['dogal ibaresi', 20], ['dogal yaziyor', 19], ['dogal yazan', 19], ['yuzde yuz dogal', 20], ['dogal urun saglikli', 18], ['katkisiz yaziyor', 19], ['katkisiz urun', 17], ['ev yapimi yaziyor', 19], ['koy urunu', 16]],
    c: 'Paketteki "doğal", "katkısız" ya da "ev yapımı" sözleri ürünün kalorisi, şekeri ya da tuzu hakkında bir şey söylemez. Bal ve tereyağı da doğaldır ama kalorisi yüksektir; katkısız bir kekte de şeker ve yağ bol olabilir. Karar için ön yüzdeki sözü değil, arkadaki besin tablosunu ve içindekiler listesini oku.',
    cip: ['Paket arkasını nasıl okurum?', 'Katkı maddesi nedir?', 'Light ürünler daha mı az kalorili?'], kaynak: `FDA, Use of the Term Natural on Food Labeling; ${KAYNAK_TGK}` },
  { id: 'palm-yagi', alan: 'etiket', k: [['palm yagi', 20], ['palm yag', 19], ['palmiye yagi', 20], ['palm yagi zararli', 20], ['palm yagi nedir', 20], ['palm yagli', 19], ['palm', 14]],
    c: (h) => `Palm yağı palmiye meyvesinden elde edilen bir bitkisel yağdır; yarısına yakını doymuş yağdır, bu yüzden oda sıcaklığında katı kalır ve bisküvi, gofret, kraker ve kremalarda sık kullanılır. DSÖ doymuş yağı günlük enerjinin %${h.KL.doymusYag.deger}'unun altında tutmayı önerir. Ara sıra yemek sorun değil; sık yediğin bir üründe etiketteki doymuş yağa bakıp daha düşük olanı seçebilirsin.`,
    cip: ['Doymuş yağ nedir?', 'Paket arkasını nasıl okurum?', 'Trans yağ nedir?'], kaynak: `${KL.doymusYag.kaynak}; USDA FoodData Central (palm yağı yağ asitleri)` },
  { id: 'alerjen-iz', alan: 'etiket', k: [['iz miktarda', 20], ['eser miktarda', 20], ['iz miktarda icerebilir', 20], ['alerjen nasil yazilir', 20], ['alerjenler nerede', 19], ['alerjen etiket', 18], ['etikette alerjen', 19], ['capraz bulasma', 18]],
    c: 'Etikette en sık alerji yapan on dört grup (gluten içeren tahıllar, süt, yumurta, sert kabuklu yemişler, yer fıstığı, soya, susam, balık ve diğerleri) içindekiler listesinde koyu ya da farklı yazılır. "İz miktarda içerebilir" notu, aynı tesiste bu maddeyle çalışıldığı için çapraz bulaşma olabileceğini söyler. Alerjin ya da çölyakın varsa bu notu da ciddiye al; emin olmadığında doktoruna ya da diyetisyenine danış.',
    cip: ['Glutensiz beslenmeli miyim?', 'Laktoz intoleransında ne yapmalı?', 'Paket arkasını nasıl okurum?'], kaynak: `${KAYNAK_TGK} (Ek: alerjen listesi)` },
  { id: 'vegan-etiket', alan: 'etiket', k: [['vegan mi nasil anlarim', 20], ['vegan urun nasil', 20], ['vegan etiketi', 20], ['vegan logosu', 20], ['urun vegan mi', 19], ['hayvansal icerik', 18], ['jelatin var mi', 18]],
    c: 'Bir ürünün vegan olup olmadığını içindekiler listesinden anlarsın: süt, yumurta, bal, jelatin ve peynir altı suyu hayvansaldır. Bazı katkılar da hayvan kaynaklıdır: karmin (E120) bir böcekten, gomalak (E904) bir böcek salgısından elde edilir. Pakette vegan logosu varsa üretici bunu beyan etmiştir; yoksa listeyi okumak en güvenli yol.',
    cip: ['Et yemeden protein nasıl alırım?', 'Katkı maddesi nedir?', 'Paket arkasını nasıl okurum?'], kaynak: `${KAYNAK_TGK}; EFSA gıda katkı maddeleri veri tabanı` },
  { id: 'besin-cesitliligi', alan: 'beslenme', k: [['besin cesitliligi', 20], ['cesitli beslenme', 19], ['dokuz besin grubu', 20], ['9 besin grubu', 20], ['besin gruplari neler', 20], ['kac besin grubu', 20], ['cesitli besleniyor muyum', 19], ['besin grubu', 15]],
    c: 'Çeşitliliği ölçmenin kolay yolu dokuz grubu saymaktır: tahıl ve yumrular, koyu yeşil yapraklı sebzeler, turuncu sebze ve meyveler, diğer sebze ve meyveler, sakatat, et ve balık, yumurta, baklagil ve kuruyemiş, süt ürünleri. Bir günde bu gruplardan ne kadar çoğunu yediysen vitamin ve mineral ihtiyacını karşılama şansın o kadar artar. Her gün en az beş gruptan yemeyi hedefle; tabağına bir renk eklemek en kolay başlangıçtır.',
    cip: ['Tabak modeli nedir?', 'Günde kaç gram lif yemeliyim?', 'Öğün başına kaç gram protein?'], kaynak: 'FAO 2011, Guidelines for measuring household and individual dietary diversity; Türkiye Beslenme Rehberi (TÜBER) 2022' },
  { id: 'protein-ogun', alan: 'beslenme', k: [['ogun basina protein', 20], ['her ogunde kac gram protein', 20], ['bir ogunde kac gram protein', 20], ['ogunde ne kadar protein', 20], ['tek ogunde protein', 19], ['ogun basi protein', 20]],
    c: (h) => { const t = h.pl.protein; const o = Math.round(t / 3); const kg = Math.round(ETIKET.proteinOgun.gkg * (h.p.kilo || 70)); return `Senin günlük protein hedefin ${h.sayi(t)} g; üç ana öğüne bölünce öğün başına yaklaşık ${h.sayi(o)} g eder. Araştırmalar kas için öğün başına kilogram başına yaklaşık ${h.bir(ETIKET.proteinOgun.gkg)} g öneriyor; senin için bu ${h.sayi(kg)} g civarı. Kahvaltıda yumurta ya da peynir, öğlede baklagil ya da tavuk, akşam balık ya da yoğurt bu dağılımı kendiliğinden kurar.`; },
    ky: (h) => `Senin günlük protein hedefin ${h.sayi(h.pl.protein)} g; bunu öğünlere yaymak gün boyu tok tutar. Hamilelikte ve emzirirken protein ihtiyacını doktorun ya da diyetisyenin kesinleştirir.`,
    cip: ['Proteinim yetti mi?', 'Protein nereden alırım?', 'Proteini öğünlere nasıl dağıtayım?'], kaynak: ETIKET.proteinOgun.kaynak },
  { id: 'tatil-beslenme', alan: 'disarida', k: [['tatilde nasil beslen', 20], ['tatile gidiyorum', 19], ['tatilde diyet', 19], ['tatilde ne yemeli', 20], ['tatilde ne yesem', 20], ['otel tatili', 18], ['tatile cikiyorum', 19], ['tatildeyim', 18]],
    c: 'Tatilde amaç kilo vermek değil, kazanılanı korumaktır; bir öğünü hafif tutup öbürlerinde keyif almak iyi bir dengedir. Açık büfede önce tabağın yarısını sebze ve proteinle doldur, tatlıyı küçük tabakta al. Yürüyüş, yüzme ve gezmek hareketi kendiliğinden artırır; su şişeni yanından ayırma.',
    ky: 'Tatilde de beslenmeni doktorunun önerdiği düzende sürdür; öğün atlamadan, bol su içerek ve gün içinde hafif yürüyüşlerle. Büfede tabağın yarısını sebze ve proteinle doldurmak iyi bir başlangıçtır.',
    cip: ['Tatil büfesinde ne yesem?', 'Tatilde nasıl hareket ederim?', 'Tatilden dönünce ne yapayım?'], kaynak: 'NHS Better Health, Healthy eating on holiday; Türkiye Beslenme Rehberi (TÜBER) 2022' },
  { id: 'sinema', alan: 'disarida', k: [['sinemaya gidiyorum', 20], ['sinemada ne yesem', 20], ['sinemada ne yenir', 20], ['sinemadayim', 19], ['film izlerken ne yesem', 20], ['dizi izlerken ne yesem', 20], ['sinema atistirmalik', 20]],
    c: (h) => `Sinemada büyük kova mısır ve şekerli içecek bir öğün kadar tutabilir: ${h.pk('patlamis-misir', 1)}, ${h.pk('kola')}. Küçük boy mısır al, yanına su ya da ayran seç; evden bir avuç leblebi götürmek de olur. Film boyunca kutuyu kucağında değil yanında tutmak, farkında olmadan yemeyi azaltır.`,
    cip: ['Patlamış mısır kaç kalori?', 'Mısır yerine ne alayım?', 'Kaç kalorim kaldı?'], kaynak: 'Besin değerleri Kiloa besin listesi (TürKomp, USDA); Wansink B ve Kim J, J Nutr Educ Behav 2005 (kap boyu ve yeme); Harvard T.H. Chan, The Nutrition Source' },
];
konuEkle(ICERIK_KONULARI);
