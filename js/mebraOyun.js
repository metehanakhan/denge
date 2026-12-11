// Asistanın etkileşimli deneyimleri (1.18, 118/oyun; docs/tasarim/MEBRA.md): kalori tahmin oyunu, doğru mu yanlış mı
// (mit testi), porsiyon tahmini, 7 günlük meydan okumalar, kutu nefesi / yürüyüş molası ve günün sorusu.
// Saf mantık: arayüz yok; sohbet motoru (js/mebra.js, "118/oyun" bloğu) çağırır, kartlar js/mebraKart.js'te.
// Kurallar: kalori ve gram sayıları yalnız js/foods.js'ten hesaplanır (besinDeger); mit açıklamalarındaki her sayının
// kaynağı aşağıdaki KAYNAKLAR'dadır (gerçek kurum belgeleri; uydurma kaynak yok). Dil suçlamaz, yasaklamaz.
// Kayıt modunda (hamilelik / emzirme) kilo verme odaklı mit ve meydan okuma gösterilmez (kilo: true).
// Saklanan: s.mebra.oyun (etkin tur, en iyi skorlar, görülen sorular, günün sorusu) ve s.mebra.meydan; küçük JSON.
import { FOODS } from './foods.js';
import { besinDeger, gunToplam, gunHedefi, plan, suHedefi } from './calc.js';
import { gunEkle, gunFarki } from './store.js';

// ---------- Yardımcılar ----------
const sayi = (x) => Math.round(x).toLocaleString('tr-TR');
const ondalik = (x, n = 1) => (Math.round(x * 10 ** n) / 10 ** n).toLocaleString('tr-TR');
const kucukHarf = (x) => String(x).toLocaleLowerCase('tr');
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
// Sadeleştirme (küçük harf, Türkçe harfler sade): motorun v.n'i ile aynı biçim
export const sade = (x) => kucukHarf(x).replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[c]).replace(/[^a-z0-9]+/g, ' ').trim();
// Tohumlu rastgele (aynı gün ve sıra → aynı sorular; testler belirli)
export function tohum(metin) { let h = 2166136261; for (const c of String(metin)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
export function rastgele(t) {
  let a = typeof t === 'number' ? t >>> 0 : tohum(t);
  return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const karistir = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
export const SINIR = { gorulen: 40, mit: 50, biten: 10 };
const sonEkle = (l = [], yeni = [], n = SINIR.gorulen) => [...(l || []).filter((x) => !yeni.includes(x)), ...yeni].slice(-n);

export const TUR_ADI = { kalori: 'Kalori oyunu', mit: 'Doğru mu, yanlış mı?', porsiyon: 'Porsiyon tahmini', gun: 'Günün sorusu' };
export const SORU_SAYISI = { kalori: 5, mit: 5, porsiyon: 5, gun: 1 };
export const PUAN_SORU = { kalori: 1, mit: 1, porsiyon: 3, gun: 1 }; // bir sorunun en yüksek puanı
export const maksPuan = (tur) => SORU_SAYISI[tur] * PUAN_SORU[tur];

// ---------- 1. Kalori tahmin oyunu: iki yiyecekten hangisinin bir porsiyonu daha kalorili ----------
// Porsiyon: foods.js'teki ilk porsiyon (gramıyla); kalori besinDeger ile. En az 40 kcal (su, sade çay gibi sıfıra yakınlar yok).
const GRAM_ETIKET = /\d+\s*(g|gr|ml|kg|cl)\b/i;
export function porsiyonBilgi(f, pi = 0) {
  const [por, g] = f.por[pi];
  return { id: f.id, ad: f.ad, por, g, ...besinDeger(f, g), y100: f.k, kat: f.kat };
}
const KALORI_HAVUZ = FOODS.filter((f) => f.por?.length && f.k > 0 && !GRAM_ETIKET.test(f.por[0][0])).map((f) => porsiyonBilgi(f)).filter((x) => x.k >= 40);
export const kaloriHavuzu = () => KALORI_HAVUZ;
// Zorluk: iki porsiyonun kalori oranı (büyük / küçük). Kolay: bariz fark; zor: yakın değerler (en az 25 kcal fark)
export const ZORLUK = { kolay: [2.2, Infinity], orta: [1.45, 2.2], zor: [1.12, 1.45] };
export const zorlukSirasi = (enIyi = 0) => (enIyi >= 4 ? ['orta', 'orta', 'zor', 'zor', 'zor'] : ['kolay', 'kolay', 'orta', 'orta', 'zor']);
const ciftAnahtar = (a, b) => [a, b].sort().join('|');
export function kaloriCifti(r, zorluk, { gorulen = [], kullanilan = new Set() } = {}) {
  const [alt, ust] = ZORLUK[zorluk] || ZORLUK.orta;
  const h = KALORI_HAVUZ;
  for (let deneme = 0; deneme < 3000; deneme++) {
    const a = h[Math.floor(r() * h.length)], b = h[Math.floor(r() * h.length)];
    if (a.id === b.id || kullanilan.has(a.id) || kullanilan.has(b.id)) continue;
    const oran = Math.max(a.k, b.k) / Math.min(a.k, b.k);
    if (oran < alt || oran >= ust || Math.abs(a.k - b.k) < 25) continue;
    if (deneme < 2500 && gorulen.includes(ciftAnahtar(a.id, b.id))) continue;
    return { a: a.id, b: b.id, z: zorluk };
  }
  return null;
}
const kaloriKalemi = (id) => { const f = besinBy.get(id); return f ? porsiyonBilgi(f) : null; };
// Öğretici açıklama: neden biri daha kalorili (porsiyon gramı, yağ payı, karbonhidrat payı ya da yoğunluk). Yağın gramı
// 9 kcal, protein ve karbonhidratın 4 kcal (FAO 2003, KAYNAKLAR.fao). Sayılar foods.js'ten.
export function kaloriAciklama(a, b) {
  const [Y, D] = a.k >= b.k ? [a, b] : [b, a];
  const l = [`${Y.ad}, ${kucukHarf(Y.por)}: yaklaşık ${sayi(Y.k)} kcal. ${D.ad}, ${kucukHarf(D.por)}: ${sayi(D.k)} kcal.`];
  const yagPay = Math.min(1, (Y.f * 9) / Math.max(1, Y.k));
  const kPay = Math.min(1, (Y.c * 4) / Math.max(1, Y.k));
  if (Y.g >= D.g * 1.6 && Y.y100 <= D.y100 * 1.3) l.push(`Fark porsiyonda: ${Y.ad} porsiyonu ${sayi(Y.g)} g, ${D.ad} ${sayi(D.g)} g. Hafif bir yemek de büyük porsiyonda kalori toplar.`);
  else if (yagPay >= 0.45) l.push(`${Y.ad} kalorisinde yağın payı yaklaşık %${sayi(yagPay * 100)}; yağın gramı 9 kcal, protein ve karbonhidratınki 4 kcal.`);
  else if (kPay >= 0.55) l.push(`${Y.ad} kalorisinin çoğu karbonhidrattan (nişasta ya da şeker) geliyor: porsiyonda ${sayi(Y.c)} g.`);
  else if (Y.y100 >= D.y100 * 1.5) l.push(`${Y.ad} daha yoğun: 100 g'da ${sayi(Y.y100)} kcal, ${D.ad} 100 g'da ${sayi(D.y100)} kcal.`);
  else l.push('İkisi birbirine yakın; küçük farkı porsiyonun gramı ve yağ belirliyor.');
  return l.join(' ');
}

// ---------- 2. Doğru mu yanlış mı (mit testi): kurum kaynaklı ifadeler ----------
// Her kaynak gerçek bir kurum belgesidir: kurum, Türkçe kısa ad ve belgenin özgün başlığı (doğrulamak için).
export const KAYNAKLAR = {
  niddkMit: { kurum: 'NIH NIDDK', ad: 'Beslenme ve hareket üzerine mitler', belge: 'Myths about Nutrition and Physical Activity' },
  niddkVlcd: { kurum: 'NIH NIDDK', ad: 'Çok düşük kalorili diyetler', belge: 'Very Low-Calorie Diets' },
  whoTuz: { kurum: 'WHO', ad: 'Tuz (sodyum) azaltma bilgi notu', belge: 'Sodium reduction – fact sheet' },
  whoSeker: { kurum: 'WHO', ad: 'Yetişkin ve çocuklarda şeker alımı rehberi (2015)', belge: 'Guideline: Sugars intake for adults and children, 2015' },
  whoBeslenme: { kurum: 'WHO', ad: 'Sağlıklı beslenme bilgi notu', belge: 'Healthy diet – fact sheet' },
  whoYag: { kurum: 'WHO', ad: 'Doymuş ve trans yağ alımı rehberi (2023)', belge: 'Saturated fatty acid and trans-fatty acid intake for adults and children: WHO guideline, 2023' },
  whoHareket: { kurum: 'WHO', ad: 'Fiziksel aktivite ve hareketsizlik rehberi (2020)', belge: 'WHO guidelines on physical activity and sedentary behaviour, 2020' },
  whoObezite: { kurum: 'WHO', ad: 'Obezite ve fazla kilo bilgi notu', belge: 'Obesity and overweight – fact sheet' },
  iarc: { kurum: 'WHO IARC', ad: 'Kırmızı et ve işlenmiş et değerlendirmesi (2015)', belge: 'IARC Monographs Volume 114: Red Meat and Processed Meat, 2015' },
  efsaSu: { kurum: 'EFSA', ad: 'Su için beslenme referans değerleri (2010)', belge: 'Scientific Opinion on Dietary Reference Values for water, 2010' },
  efsaEnerji: { kurum: 'EFSA', ad: 'Enerji için beslenme referans değerleri (2013)', belge: 'Scientific Opinion on Dietary Reference Values for energy, 2013' },
  efsaLif: { kurum: 'EFSA', ad: 'Karbonhidrat ve lif için referans değerler (2010)', belge: 'Scientific Opinion on Dietary Reference Values for carbohydrates and dietary fibre, 2010' },
  efsaProtein: { kurum: 'EFSA', ad: 'Protein için beslenme referans değerleri (2012)', belge: 'Scientific Opinion on Dietary Reference Values for protein, 2012' },
  fao: { kurum: 'FAO', ad: 'Besin enerjisi: analiz yöntemleri ve dönüşüm katsayıları (2003)', belge: 'Food energy – methods of analysis and conversion factors, FAO Food and Nutrition Paper 77, 2003' },
  nccih: { kurum: 'NIH NCCIH', ad: '“Detoks” ve “arınma” ürünleri', belge: '"Detoxes" and "Cleanses": What You Need To Know' },
  odsTakviye: { kurum: 'NIH ODS', ad: 'Besin takviyeleri: bilmen gerekenler', belge: 'Dietary Supplements: What You Need to Know' },
  odsKilo: { kurum: 'NIH ODS', ad: 'Kilo vermeye yönelik takviyeler bilgi notu', belge: 'Dietary Supplements for Weight Loss – Fact Sheet' },
  nhlbiUyku: { kurum: 'NIH NHLBI', ad: 'Uyku yoksunluğu ve eksikliği', belge: 'Sleep Deprivation and Deficiency' },
  cdcKilo: { kurum: 'CDC', ad: 'Kilo vermek', belge: 'Losing Weight' },
  cdcUyku: { kurum: 'CDC', ad: 'Ne kadar uykuya ihtiyacım var?', belge: 'How Much Sleep Do I Need?' },
  cdcIcecek: { kurum: 'CDC', ad: 'İçeceğini yeniden düşün', belge: 'Rethink Your Drink' },
  cdcHareket: { kurum: 'CDC', ad: 'Hareket şiddetini ölçmek (konuşma testi)', belge: 'Measuring Physical Activity Intensity' },
  hhs: { kurum: 'ABD Sağlık Bakanlığı (HHS)', ad: 'Fiziksel aktivite rehberi, 2. baskı (2018)', belge: 'Physical Activity Guidelines for Americans, 2nd edition, 2018' },
  nhsSivi: { kurum: 'NHS', ad: 'Su, içecekler ve sağlığın', belge: 'Water, drinks and your health' },
  usdaSebze: { kurum: 'USDA MyPlate', ad: 'Sebzeler', belge: 'MyPlate: Vegetables' },
  usdaTahil: { kurum: 'USDA MyPlate', ad: 'Tahıllar', belge: 'MyPlate: Grains' },
  fdaEtiket: { kurum: 'FDA', ad: 'Besin değeri etiketini anlamak', belge: 'How to Understand and Use the Nutrition Facts Label' },
  tuber: { kurum: 'T.C. Sağlık Bakanlığı', ad: 'Türkiye Beslenme Rehberi (TÜBER 2022)', belge: 'Türkiye Beslenme Rehberi – TÜBER 2022' },
  besin: { kurum: 'Kiloa besin listesi', ad: 'TürKomp ve USDA FoodData Central değerleri (js/foods.js)', belge: 'js/foods.js' },
};
export const kaynakMetni = (k) => [].concat(k).map((x) => KAYNAKLAR[x]).filter(Boolean).map((x) => `${x.kurum}, ${x.ad}`).join('; ');
const porsiyonK = (id, pi) => { const f = besinBy.get(id); return f ? besinDeger(f, f.por[pi][1]).k : 0; };
const yuzG = (id, alan) => besinBy.get(id)?.[alan];
// d: doğru mu; kilo: kilo verme odaklı (kayıt modunda gösterilmez). Sayılar ya kaynakta ya foods.js'ten hesaplı.
export const MITLER = [
  { id: 'm01', d: false, ifade: 'Akşam 20.00\'den sonra yenen her şey yağ olarak depolanır.', aciklama: 'Saat değil, gün boyu ne kadar ve ne yediğin belirleyicidir. Geç saatteki atıştırma kolay biriktiği için dikkat çeker.', kaynak: 'niddkMit' },
  { id: 'm02', d: false, kilo: true, ifade: 'Öğün atlamak kilo vermenin iyi bir yoludur.', aciklama: 'Öğün atlayınca sonraki öğünde daha çok acıkılır ve fazla yemek kolaylaşır. Düzenli, dengeli öğünler daha kolay sürdürülür.', kaynak: 'niddkMit' },
  { id: 'm03', d: false, ifade: 'Ekmek, makarna ve pilav kendi başına şişmanlatır.', aciklama: 'Tahıllar kendi başına kilo aldırmaz; porsiyon ve yanına eklenen yağ ya da sos önemlidir. Tam tahıllı seçimler lif de verir.', kaynak: 'niddkMit' },
  { id: 'm04', d: false, ifade: 'Az yağlı ya da yağsız yazan ürünlerin kalorisi yoktur.', aciklama: 'Az yağlı ürünlerin de kalorisi vardır; bazılarına tat için şeker eklenir. En doğrusu etiketteki kaloriye bakmak.', kaynak: 'niddkMit' },
  { id: 'm05', d: false, kilo: true, ifade: 'Şok diyetler verilen kiloyu kalıcı olarak uzak tutar.', aciklama: 'Çok kısıtlayıcı diyetleri sürdürmek zordur ve kilo çoğu zaman geri gelir. Küçük ve kalıcı alışkanlıklar daha iyi sonuç verir.', kaynak: 'niddkMit' },
  { id: 'm06', d: false, ifade: 'Ağırlık çalışmak herkesi iri ve hantal gösterir.', aciklama: 'Kuvvet çalışması kası korur ve güçlendirir; çoğu insanda iri bir görünüm yapmaz. Haftada en az iki gün önerilir.', kaynak: ['niddkMit', 'whoHareket'] },
  { id: 'm07', d: false, ifade: 'Hareket ancak uzun süre yapılırsa işe yarar.', aciklama: 'Kısa hareketler de toplanır; birkaç dakikalık yürüyüşler bile sayılır.', kaynak: ['niddkMit', 'whoHareket'] },
  { id: 'm08', d: false, ifade: 'Süt ürünleri şişmanlatır ve sağlıksızdır.', aciklama: 'Süt, yoğurt ve peynir protein ve kalsiyum kaynağıdır. Az yağlı seçenekler kaloriyi düşük tutar.', kaynak: 'niddkMit' },
  { id: 'm09', d: false, ifade: 'Fast food her zaman sağlıksız bir seçimdir.', aciklama: 'Dışarıda da daha hafif seçim yapılabilir: küçük porsiyon, ızgara, yanında salata ve şekersiz içecek.', kaynak: 'niddkMit' },
  { id: 'm10', d: false, kilo: true, ifade: 'Et yemek kilo vermeyi zorlaştırır.', aciklama: 'Yağsız et, tavuk ve balık protein verir ve tok tutar; pişirme biçimi ve porsiyon daha belirleyicidir.', kaynak: 'niddkMit' },
  { id: 'm11', d: true, ifade: 'Yetişkinlere günde 5 gramdan az tuz önerilir.', aciklama: 'Dünya Sağlık Örgütü bunu bir çay kaşığından biraz az diye tarif eder. Hazır yiyeceklerdeki tuz da bu miktara dahildir.', kaynak: ['whoTuz', 'tuber'] },
  { id: 'm12', d: true, ifade: 'Bal ve meyve suyundaki şeker de “serbest şeker” sayılır.', aciklama: 'Eklenen şekerle birlikte bal, şurup ve meyve suyundaki şeker de serbest şekerdir. Bütün meyvenin kendi şekeri bu sınıfa girmez.', kaynak: 'whoSeker' },
  { id: 'm13', d: false, ifade: 'Dünya Sağlık Örgütü şekeri hayatımızdan tamamen çıkarmamızı ister.', aciklama: 'Tamamen çıkarmak gerekmiyor: serbest şekerin günlük enerjinin %10\'undan az olması, mümkünse %5\'in altına inmesi önerilir.', kaynak: 'whoSeker' },
  { id: 'm14', d: true, ifade: 'Günde en az 400 gram sebze ve meyve önerilir.', aciklama: 'Bu yaklaşık beş porsiyon eder. Her öğüne bir avuç sebze ya da bir meyve eklemek işi kolaylaştırır.', kaynak: 'whoBeslenme' },
  { id: 'm15', d: false, ifade: 'Patates günlük sebze ve meyve payına sayılır.', aciklama: '400 gram önerisinde patates ve tatlı patates gibi nişastalı kökler sayılmaz.', kaynak: 'whoBeslenme' },
  { id: 'm16', d: true, ifade: 'Doymuş yağ günlük enerjinin %10\'unu geçmemeli.', aciklama: 'Doymuş yağ tereyağı, yağlı et ve tam yağlı peynirde çoktur; zeytinyağı gibi doymamış yağlar daha iyi bir seçimdir.', kaynak: 'whoYag' },
  { id: 'm17', d: true, ifade: 'Trans yağ günlük enerjinin %1\'inden az olmalı.', aciklama: 'Trans yağ bazı hazır hamur işleri ve kızartmalarda bulunabilir; etikette “kısmen hidrojenize yağ” diye geçer.', kaynak: 'whoYag' },
  { id: 'm18', d: true, ifade: 'Yetişkinlere haftada en az 150 dakika orta şiddette hareket önerilir.', aciklama: 'Öneri haftada 150–300 dakikadır; haftada beş gün 30 dakikalık tempolu yürüyüş bunu karşılar.', kaynak: 'whoHareket' },
  { id: 'm19', d: true, ifade: 'Haftada en az iki gün kas güçlendiren hareket önerilir.', aciklama: 'Ağırlık, direnç bandı ya da kendi vücut ağırlığınla yapılan hareketler sayılır.', kaynak: 'whoHareket' },
  { id: 'm20', d: true, ifade: 'Oturarak geçen süreyi kısaltmak da sağlığa iyi gelir.', aciklama: 'Oturmayı her şiddette hareketle bölmek yararlıdır; arada kalkıp birkaç dakika yürümek bile sayılır.', kaynak: 'whoHareket' },
  { id: 'm21', d: true, ifade: 'Sucuk, salam gibi işlenmiş etler kanser riskini artıran gruptadır.', aciklama: 'Dünya Sağlık Örgütü\'nün kanser ajansı IARC işlenmiş eti 1. gruba aldı. Ara sıra yemek sorun değil; sıklığını azaltmak iyi olur.', kaynak: 'iarc' },
  { id: 'm22', d: true, kilo: true, ifade: 'Kilo değişimi temelde alınan ve harcanan enerjinin dengesine bağlıdır.', aciklama: 'Alınan enerji uzun süre harcanandan fazla olunca kilo artar; Kiloa\'nın kalori sayısı bu dengeye dayanır.', kaynak: 'whoObezite' },
  { id: 'm23', d: false, ifade: 'Bütün yağlar aynıdır; hepsinden uzak durmak gerekir.', aciklama: 'Yağ gereklidir; zeytinyağı, fındık, ceviz ve balıktaki doymamış yağlar tercih edilir. Ölçülü kullanmak yeter.', kaynak: 'whoBeslenme' },
  { id: 'm24', d: true, ifade: 'Günlük su ihtiyacının bir kısmı yiyeceklerden gelir.', aciklama: 'Yetişkin için önerilen toplam su (kadında 2,0 L, erkekte 2,5 L) yiyeceklerdeki suyu da içerir; çorba, yoğurt, sebze ve meyve de katkı yapar.', kaynak: 'efsaSu' },
  { id: 'm25', d: false, ifade: 'Herkesin günlük kalori ihtiyacı aynıdır: 2.000 kcal.', aciklama: 'İhtiyaç yaşa, cinsiyete, boya, kiloya ve harekete göre değişir. Kiloa da sayını kendi bilgilerinden hesaplar.', kaynak: ['efsaEnerji', 'tuber'] },
  { id: 'm26', d: true, ifade: 'Yetişkinler için günde 25 gram lif yeterli kabul edilir.', aciklama: 'Lif tok tutar ve sindirime yardım eder; tam tahıl, baklagil, sebze ve meyvede bulunur.', kaynak: 'efsaLif' },
  { id: 'm27', d: true, ifade: 'Yetişkinin protein ihtiyacı kilo başına günde yaklaşık 0,83 gramdır.', aciklama: '70 kiloluk bir yetişkin için bu yaklaşık 58 g eder (70 × 0,83).', kaynak: 'efsaProtein' },
  { id: 'm28', d: true, ifade: '1 gram yağ yaklaşık 9 kcal, 1 gram protein ya da karbonhidrat yaklaşık 4 kcal verir.', aciklama: 'Bu yüzden yağlı yiyeceklerde küçük bir porsiyon bile çok kalori taşıyabilir.', kaynak: 'fao' },
  { id: 'm29', d: false, ifade: 'Zeytinyağı sağlıklı olduğu için kalorisi sayılmaz.', aciklama: () => `Zeytinyağı sağlıklı bir yağdır ama 1 yemek kaşığı yaklaşık ${sayi(porsiyonK('zeytinyagi', 1))} kcal'dir. Kaşıkla ölçerek kullanmak yeter.`, kaynak: ['fao', 'besin'] },
  { id: 'm30', d: false, ifade: 'Detoks kürleri vücuttan zehirleri atar.', aciklama: 'Vücut zararlı maddeleri karaciğer ve böbreklerle zaten atar; detoks ürünlerinin buna katkısını gösteren güçlü kanıt yoktur.', kaynak: 'nccih' },
  { id: 'm31', d: false, ifade: 'Vitamin takviyeleri dengeli beslenmenin yerini tutar.', aciklama: 'Takviyeler eksik olanı tamamlayabilir ama çeşitli yiyeceklerin yerini tutmaz. Kullanmadan önce doktora danışmak iyi olur.', kaynak: 'odsTakviye' },
  { id: 'm32', d: false, kilo: true, ifade: 'Zayıflama hapları ve çayları güvenle hızlı kilo verdirir.', aciklama: 'Çoğunun etkisi kanıtlanmamıştır; bazıları ilaçlarla etkileşebilir ya da yan etki yapabilir.', kaynak: 'odsKilo' },
  { id: 'm33', d: true, ifade: 'Az uyumak iştahı artırabilir.', aciklama: 'Uyku azalınca açlık hormonu (grelin) artar, tokluk hormonu (leptin) azalır.', kaynak: 'nhlbiUyku' },
  { id: 'm34', d: false, kilo: true, ifade: 'Çok düşük kalorili diyetler doktor gözetimi olmadan da güvenlidir.', aciklama: 'Çok düşük kalorili diyetler yalnız doktor gözetiminde uygulanır. Kiloa bu yüzden günlük sayını güvenli tabanın altına indirmez.', kaynak: 'niddkVlcd' },
  { id: 'm35', d: true, kilo: true, ifade: 'Haftada yaklaşık 0,5–1 kg vermek, kiloyu kalıcı tutma şansı daha yüksek bir yoldur.', aciklama: 'Yavaş ve düzenli kilo kaybı sürdürülebilir alışkanlıklarla gelir ve daha kolay korunur.', kaynak: 'cdcKilo' },
  { id: 'm36', d: true, ifade: 'Yetişkinlerin gecede en az 7 saat uyuması önerilir.', aciklama: '18–60 yaş için öneri 7 saat ve üzeridir. Düzenli uyku iştahı da dengeler.', kaynak: 'cdcUyku' },
  { id: 'm37', d: false, ifade: 'Kola, meyve suyu gibi içeceklerin kalorisi sayılmaz.', aciklama: () => `İçeceklerin de kalorisi vardır: 1 kutu kola yaklaşık ${sayi(porsiyonK('kola', 0))} kcal. Su, maden suyu, şekersiz çay ve kahve kalorisiz seçimlerdir.`, kaynak: ['cdcIcecek', 'besin'] },
  { id: 'm38', d: true, ifade: 'Tempolu yürüyüş orta şiddette hareket sayılır.', aciklama: 'Kolay bir ölçü: yürürken konuşabiliyor ama şarkı söyleyemiyorsan orta şiddettesin.', kaynak: 'cdcHareket' },
  { id: 'm39', d: false, ifade: '10 dakikadan kısa hareketler sayılmaz.', aciklama: 'Eski önerilerdeki 10 dakika şartı kaldırıldı; her hareket sayılır.', kaynak: ['hhs', 'whoHareket'] },
  { id: 'm40', d: true, ifade: 'Şekersiz çay ve kahve de günlük sıvıya sayılır.', aciklama: 'Çay ve kahve sıvı ihtiyacına katkı yapar; yine de günün ana içeceğini su tutmak iyi olur.', kaynak: 'nhsSivi' },
  { id: 'm41', d: true, ifade: 'Dondurulmuş sebze de sebze sayılır.', aciklama: 'Taze, dondurulmuş ya da konserve; hepsi günlük sebze payına girer. Konservede tuza dikkat etmek yeter.', kaynak: 'usdaSebze' },
  { id: 'm42', d: true, ifade: 'Tam buğday ekmeği beyaz ekmekten daha çok lif içerir.', aciklama: () => `100 g tam buğday ekmeğinde ${ondalik(yuzG('tam-bugday-ekmek', 'l'))} g, beyaz ekmekte ${ondalik(yuzG('beyaz-ekmek', 'l'))} g lif var. Tam tahıl, tahılın kepeğini ve özünü korur.`, kaynak: ['usdaTahil', 'besin'] },
  { id: 'm43', d: false, ifade: 'Paketin üstündeki kalori her zaman paketin tamamı içindir.', aciklama: 'Etiketteki değer çoğu zaman 100 g ya da bir porsiyon içindir; bir paket birden çok porsiyon olabilir.', kaynak: 'fdaEtiket' },
];
const mitBy = new Map(MITLER.map((m) => [m.id, m]));
export const mitBul = (id) => mitBy.get(id) || null;
export const mitAciklama = (m) => (typeof m.aciklama === 'function' ? m.aciklama() : m.aciklama);
export const mitHavuzu = (kayit = false) => MITLER.filter((m) => !(kayit && m.kilo));

// ---------- 3. Porsiyon tahmini: "1 kase bulgur pilavı kaç gram?" (foods.js porsiyon gramları) ----------
const PORSIYON_BIRIM = /(kase|dilim|kepçe|su bardağı|yemek kaşığı|avuç|porsiyon|adet)/;
const PORSIYON_HAVUZ = FOODS.flatMap((f) => f.por.map(([l, g], pi) => ({ f: f.id, p: pi, l, g })))
  .filter((x) => PORSIYON_BIRIM.test(x.l) && !GRAM_ETIKET.test(x.l) && x.g >= 10);
export const porsiyonHavuzu = () => PORSIYON_HAVUZ;
const yuvarla = (x) => (x < 20 ? Math.round(x) : x < 100 ? Math.round(x / 5) * 5 : Math.round(x / 10) * 10);
// Yakınlığa göre puan: %10 içinde 3, %30 içinde 2, %60 içinde 1
export function porsiyonPuani(tahmin, g) {
  const r = Math.abs(tahmin - g) / Math.max(1, g);
  return r <= 0.1 ? 3 : r <= 0.3 ? 2 : r <= 0.6 ? 1 : 0;
}
function porsiyonSecenekleri(g, r) {
  const aday = karistir([0.4, 0.6, 1.5, 2, 2.5], r).map((m) => yuvarla(g * m)).filter((x, i, l) => x > 0 && x !== g && l.indexOf(x) === i && porsiyonPuani(x, g) < 3);
  return [g, ...aday.slice(0, 3)].sort((a, b) => a - b);
}
const IPUCU = [
  [/kase|kepçe/, 'Evdeki kaseni bir kez tartıya koyarsan gözün çabuk alışır.'],
  [/dilim/, 'Dilimde kalınlık her şeyi değiştirir; ince ve kalın dilim arasında fark büyüktür.'],
  [/kaşığı/, 'Tepeleme kaşık, silme kaşıktan epey fazla alır.'],
  [/avuç/, 'Avuç ele göre değişir; kendi avucunu bir kez tartmak işe yarar.'],
  [/adet/, 'Adette boyuta dikkat: küçük ve büyük arasında fark olabilir.'],
  [/porsiyon|bardağı/, 'Dışarıdaki porsiyonlar evdekinden büyük olabilir; tabağa göz kararı bakmak alışkanlık ister.'],
];
const porsiyonIpucu = (l) => IPUCU.find(([re]) => re.test(l))?.[1] || '';

// ---------- 4. Tur: başlat, soruyu göster, cevabı değerlendir, bitir ----------
// oyun (s.mebra.oyun): { aktif, enIyi: { tur: puan }, oynanan: { tur: n }, son: { tur, puan, maks }, gorulen: { kalori, mit, porsiyon },
//   gun: { t, id, bitti, dogru }, gunGorulen: [] }
// aktif: { tur, k, sorular, i, puan, sonuc: [] }; k: turun kimliği (eski kart düğmeleri yeni tura cevap yazmasın)
export function turBaslat(tur, oyun = {}, { kayit = false, tohumMetni = '' } = {}) {
  const r = rastgele(`${tohumMetni}|${tur}|${oyun.oynanan?.[tur] || 0}`);
  const gorulen = oyun.gorulen?.[tur] || [];
  let sorular = [];
  if (tur === 'kalori') {
    const kullanilan = new Set();
    for (const z of zorlukSirasi(oyun.enIyi?.kalori || 0)) {
      const c = kaloriCifti(r, z, { gorulen, kullanilan }) || kaloriCifti(r, 'orta', { kullanilan });
      if (!c) continue;
      kullanilan.add(c.a); kullanilan.add(c.b);
      sorular.push(r() < 0.5 ? c : { ...c, a: c.b, b: c.a });
    }
  } else if (tur === 'mit') {
    const havuz = mitHavuzu(kayit);
    const yeni = karistir(havuz.filter((m) => !gorulen.includes(m.id)), r);
    const eski = karistir(havuz.filter((m) => gorulen.includes(m.id)), r);
    sorular = [...yeni, ...eski].slice(0, SORU_SAYISI.mit).map((m) => ({ m: m.id }));
  } else if (tur === 'porsiyon') {
    const yeni = karistir(PORSIYON_HAVUZ.filter((x) => !gorulen.includes(`${x.f}#${x.p}`)), r);
    const secilen = [];
    for (const x of yeni) { if (secilen.length >= SORU_SAYISI.porsiyon) break; if (!secilen.some((y) => y.f === x.f)) secilen.push(x); }
    sorular = secilen.map((x) => ({ f: x.f, p: x.p, s: porsiyonSecenekleri(x.g, r) }));
  }
  const anahtarlar = sorular.map((q) => (tur === 'kalori' ? ciftAnahtar(q.a, q.b) : tur === 'mit' ? q.m : `${q.f}#${q.p}`));
  const n = (oyun.oynanan?.[tur] || 0) + 1;
  const aktif = { tur, k: `${tur}${n}-${tohum(tohumMetni) % 9973}`, sorular, i: 0, puan: 0, sonuc: [] };
  return { ...oyun, aktif, gorulen: { ...(oyun.gorulen || {}), [tur]: sonEkle(gorulen, anahtarlar, tur === 'mit' ? SINIR.mit : SINIR.gorulen) } };
}
// Günün sorusu: günde bir mit ifadesi, tarihe göre (görülmemişlerden); kayıt modunda kilo ifadesi yok
export function gununSorusuBaslat(oyun = {}, bugun, { kayit = false } = {}) {
  const havuz = mitHavuzu(kayit);
  const gor = oyun.gunGorulen || [];
  const aday = havuz.filter((m) => !gor.includes(m.id));
  const l = aday.length ? aday : havuz;
  const m = l[tohum(bugun) % l.length];
  const aktif = { tur: 'gun', k: `gun-${bugun}`, sorular: [{ m: m.id }], i: 0, puan: 0, sonuc: [] };
  return { ...oyun, aktif, gun: { t: bugun, id: m.id, bitti: false } };
}
export const gununSorusuCozuldu = (oyun, bugun) => oyun?.gun?.t === bugun && !!oyun.gun.bitti;
// Soru görünümü: sohbet cümlesi, kart sorusu ve seçenekler ({ m: düğme metni (sohbete giden), alt, d: değer })
export function soruGorunumu(aktif) {
  const q = aktif?.sorular?.[aktif.i];
  if (!q) return null;
  if (aktif.tur === 'kalori') {
    const a = kaloriKalemi(q.a), b = kaloriKalemi(q.b);
    return { metin: `Hangisinin bir porsiyonu daha kalorili? Bir yanda ${a.ad}, ${kucukHarf(a.por)}; öbür yanda ${b.ad}, ${kucukHarf(b.por)}.`, soru: 'Bir porsiyonu hangisinin daha kalorili?', secenekler: [a, b].map((x) => ({ m: x.ad, alt: buyukBas(x.por), d: x.id })), zorluk: q.z };
  }
  if (aktif.tur === 'mit' || aktif.tur === 'gun') {
    const m = mitBul(q.m);
    return { metin: `Doğru mu, yanlış mı: “${m.ifade}”`, soru: m.ifade, secenekler: [{ m: 'Doğru', d: true }, { m: 'Yanlış', d: false }] };
  }
  if (aktif.tur === 'porsiyon') {
    const f = besinBy.get(q.f);
    const l = f.por[q.p][0];
    return { metin: `${f.ad}: ${kucukHarf(l)} kaç gram? Seçeneklerden birine dokun ya da bir sayı yaz.`, soru: `${f.ad}: ${kucukHarf(l)} kaç gram?`, secenekler: q.s.map((g) => ({ m: `${sayi(g)} g`, d: g })) };
  }
  return null;
}
// Yazılan cevabı soruya göre çöz (n: sadeleştirilmiş metin). Bulunamazsa undefined.
const BIRINCI = /^(1|bir|birinci|birincisi|ilk|ilki|ilkisi|soldaki|ustteki|ilk olan|a)$/;
const IKINCI = /^(2|iki|ikinci|ikincisi|sonraki|sagdaki|alttaki|ikinci olan|b)$/;
export function metindenCevap(aktif, n) {
  const q = aktif?.sorular?.[aktif.i];
  if (!q) return undefined;
  const t = sade(n).replace(/(^| )(bence|sanirim|galiba|herhalde|tabii ki|tabi ki|kesin|kesinlikle|cevabim|cevap)( |$)/g, ' ').replace(/\s+/g, ' ').trim();
  if (aktif.tur === 'kalori') {
    if (BIRINCI.test(t)) return q.a;
    if (IKINCI.test(t)) return q.b;
    const ad = (id) => sade(besinBy.get(id).ad.replace(/\(.*?\)/g, ''));
    const kok = (x) => x.split(' ').filter((w) => w.length >= 3);
    const eslesme = (id) => { const k = kok(ad(id)); return k.length && k.filter((w) => t.split(' ').some((u) => u.startsWith(w.slice(0, Math.max(3, w.length - 2))))).length / k.length; };
    const ea = eslesme(q.a), eb = eslesme(q.b);
    if (t.split(' ').length > 6) return undefined;
    if (ea >= 0.5 && ea > eb) return q.a;
    if (eb >= 0.5 && eb > ea) return q.b;
    return undefined;
  }
  if (aktif.tur === 'mit' || aktif.tur === 'gun') {
    if (/^(dogru|dogrudur|evet dogru|evet|gercek|bu dogru|dogru bence|dogru olmali|evet bu dogru)$/.test(t)) return true;
    if (/^(yanlis|yanlistir|hayir|hayir yanlis|efsane|mit|uydurma|dogru degil|degil|bu yanlis|yanlis olmali)$/.test(t)) return false;
    return undefined;
  }
  if (aktif.tur === 'porsiyon') {
    const m = t.match(/^(yaklasik |tahminen |aşağı yukarı )?(\d{1,4})( ?(g|gr|gram))?$/);
    return m ? Number(m[2]) : undefined;
  }
  return undefined;
}
// Cevabı değerlendir: { dogru, puan, dogruCevap, aciklama, kaynak? }
export function cevapDegerlendir(aktif, d) {
  const q = aktif.sorular[aktif.i];
  if (aktif.tur === 'kalori') {
    const a = kaloriKalemi(q.a), b = kaloriKalemi(q.b);
    const yuksek = a.k >= b.k ? a : b;
    const dogru = d === yuksek.id;
    return { dogru, puan: dogru ? 1 : 0, dogruCevap: yuksek.ad, aciklama: kaloriAciklama(a, b), kaynak: 'besin' };
  }
  if (aktif.tur === 'mit' || aktif.tur === 'gun') {
    const m = mitBul(q.m);
    const dogru = Boolean(d) === m.d;
    return { dogru, puan: dogru ? 1 : 0, dogruCevap: m.d ? 'Doğru' : 'Yanlış', aciklama: mitAciklama(m), kaynak: m.kaynak };
  }
  const f = besinBy.get(q.f);
  const [l, g] = f.por[q.p];
  const puan = porsiyonPuani(Number(d), g);
  const k = besinDeger(f, g).k;
  const ne = ['Bu sefer uzak kaldı; göz kararı zamanla oturur.', 'Yaklaştın.', 'Çok yakın.', 'Tam isabet!'][puan];
  return { dogru: puan >= 2, puan, dogruCevap: `${sayi(g)} g`, aciklama: `${ne} ${f.ad}, ${kucukHarf(l)} yaklaşık ${sayi(g)} g; bu da ${sayi(k)} kcal. ${porsiyonIpucu(l)}`.trim(), kaynak: 'besin' };
}
// Cevabı uygula: aktif ilerler; tur bitince skorlar işlenir. Döner { oyun, sonuc, bitti, yeniRekor }
export function cevapUygula(oyun, d, { bugun } = {}) {
  const aktif = oyun.aktif;
  const sonuc = cevapDegerlendir(aktif, d);
  const a2 = { ...aktif, i: aktif.i + 1, puan: aktif.puan + sonuc.puan, sonuc: [...aktif.sonuc, sonuc.puan] };
  if (a2.i < a2.sorular.length) return { oyun: { ...oyun, aktif: a2 }, sonuc, bitti: false, aktif: a2 };
  const tur = aktif.tur;
  if (tur === 'gun') {
    const id = aktif.sorular[0].m;
    return { oyun: { ...oyun, aktif: null, gun: { t: bugun || oyun.gun?.t, id, bitti: true, dogru: sonuc.dogru }, gunGorulen: sonEkle(oyun.gunGorulen, [id], SINIR.mit) }, sonuc, bitti: true, aktif: a2 };
  }
  const onceki = oyun.enIyi?.[tur];
  const yeniRekor = onceki != null && a2.puan > onceki;
  return {
    oyun: { ...oyun, aktif: null, enIyi: { ...(oyun.enIyi || {}), [tur]: Math.max(onceki ?? 0, a2.puan) }, oynanan: { ...(oyun.oynanan || {}), [tur]: (oyun.oynanan?.[tur] || 0) + 1 }, son: { tur, puan: a2.puan, maks: maksPuan(tur) } },
    sonuc, bitti: true, aktif: a2, yeniRekor, ilk: onceki == null,
  };
}
// Tur sonu cümlesi (olumlu; skora göre)
export function turSonuMetni(tur, puan) {
  const maks = maksPuan(tur), o = puan / maks;
  if (o >= 1) return 'Kusursuz tur!';
  if (o >= 0.6) return 'Çok iyi gittin.';
  if (o >= 0.3) return 'Güzel bir tur; her soru bir şey öğretti.';
  return 'Her soru bir şey öğretti; bir dahakinde daha da iyi olacak.';
}
// Düğmelerin ve kartın göstereceği ilerleme noktaları: 1 doğru, 0 yanlış, 'y' yarım puan (porsiyon), null henüz yok
export function noktalar(aktif) {
  const top = PUAN_SORU[aktif.tur];
  return aktif.sorular.map((_, i) => (i < aktif.sonuc.length ? (aktif.sonuc[i] >= top ? 1 : aktif.sonuc[i] > 0 ? 'y' : 0) : null));
}
// Kayıt (arayüz store.guncelle içinde; mebra.kayitUygula çağırır)
export function oyunKayit(s, k) {
  if (k?.tip === 'oyun') { s.mebra = { ...(s.mebra || {}), oyun: k.oyun || {} }; return true; }
  if (k?.tip === 'meydan') { s.mebra = { ...(s.mebra || {}), meydan: { ...(s.mebra?.meydan || {}), ...k.deger } }; return true; }
  return false;
}

// ---------- 5. Meydan okumalar: 7 günlük olumlu hedefler; ilerleme gün kayıtlarından okunur (yazılmaz) ----------
// olc(g, a, s): { deger, hedef, tamam, metin } — g: günün kaydı (s.gunler[a]); kilo: kilo verme odaklı (kayıt modunda yok)
const SEBZE = /(salata|sebze|domates|salatalik|biber|brokoli|ispanak|kabak|taze fasulye|pirasa|enginar|patlican|karnabahar|lahana|havuc|marul|roka|maydanoz|bezelye|bamya|semizotu|kereviz|turlu|mantar|cacik|gavurdag|coban|kuskonmaz|pancar|bakla)/;
const sebzeMi = (e) => besinBy.get(e.fid)?.kat === 'Sebze' || SEBZE.test(sade(e.ad || ''));
export const MEYDANLAR = [
  { id: 'su', baslik: 'Her gün 8 bardak su', neden: 'Her öğünle bir bardak, aralarda birer bardak: sekiz bardak kendiliğinden tamamlanır.',
    olc: (g, a, s) => { const b = s.profil?.bardak || 250; const n = Math.floor((g?.su || 0) / b + 1e-6); return { deger: Math.min(n, 8), hedef: 8, tamam: n >= 8, metin: `${Math.min(n, 8)} / 8 bardak` }; } },
  { id: 'sebze', baslik: 'Her ana öğünde sebze', neden: 'Sebze tabağı doldurur, lif verir ve kalorisi düşüktür. Kahvaltıda domates ve salatalık da sayılır.',
    olc: (g) => { const n = ['kahvalti', 'ogle', 'aksam'].filter((o) => (g?.ogun?.[o] || []).some(sebzeMi)).length; return { deger: n, hedef: 3, tamam: n >= 3, metin: `${n} / 3 öğünde sebze` }; } },
  { id: 'adim', baslik: 'Her gün 8.000 adım', neden: 'Adımlar gün içine dağılınca kolaylaşır: telefonla konuşurken yürümek, bir durak önce inmek.',
    olc: (g) => { const n = g?.adim || 0; return { deger: n, hedef: 8000, tamam: n >= 8000, metin: `${sayi(n)} / 8.000 adım` }; } },
  { id: 'yuruyus', baslik: 'Her gün 20 dakika yürüyüş', neden: 'Yirmi dakika iki on dakikaya da bölünebilir; her hareket sayılır.',
    olc: (g) => { const n = (g?.hareket || []).filter((h) => /yuru/.test(sade(`${h.tip || ''} ${h.ad || ''}`))).reduce((t, h) => t + (h.dk || 0), 0); return { deger: n, hedef: 20, tamam: n >= 20, metin: `${sayi(n)} / 20 dk yürüyüş` }; } },
  { id: 'yaz', baslik: 'Her gün en az iki öğün yaz', neden: 'Yazmak farkındalığın kendisi; iki öğün bile günün resmini gösterir.',
    olc: (g) => { const n = ['kahvalti', 'ogle', 'aksam', 'ara'].filter((o) => (g?.ogun?.[o] || []).length).length; return { deger: n, hedef: 2, tamam: n >= 2, metin: `${n} / 2 öğün yazıldı` }; } },
  { id: 'kalori', kilo: true, baslik: 'Her gün kalori sayına sığ', neden: 'Bir haftayı sayının içinde geçirmek, porsiyonları gözle tanımayı öğretir.',
    olc: (g, a, s) => { const t = gunToplam(a); let h = 0; try { h = gunHedefi(a, plan(s.profil)); } catch { h = 0; } const tamam = t.k > 0 && h > 0 && t.k <= h; return { deger: Math.round(t.k), hedef: Math.round(h), tamam, metin: t.k > 0 ? `${sayi(t.k)} / ${sayi(h)} kcal` : 'Bugün henüz yazılmadı' }; } },
];
const meydanBy = new Map(MEYDANLAR.map((m) => [m.id, m]));
export const meydanBul = (id) => meydanBy.get(id) || null;
export const MEYDAN_GUN = 7;
// Teklif edilebilenler: kayıt modunda ve öğrenme haftasında kilo odaklı olan yok
export const meydanAdaylari = ({ kayit = false, ogrenme = false } = {}) => MEYDANLAR.filter((m) => !(m.kilo && (kayit || ogrenme)));
// Sıradaki teklif: son teklif edilenden sonraki; yakın zamanda bitenler sona
export function meydanTeklif(meydan = {}, { kayit = false, ogrenme = false, sonraki = false } = {}) {
  const l = meydanAdaylari({ kayit, ogrenme });
  const biten = (meydan.biten || []).map((x) => x.id);
  const sirali = [...l.filter((m) => !biten.includes(m.id)), ...l.filter((m) => biten.includes(m.id))];
  if (!sonraki || !meydan.teklif) return sirali[0];
  const i = sirali.findIndex((m) => m.id === meydan.teklif);
  return sirali[(i + 1) % sirali.length];
}
// Etkin meydan okumanın günleri, yalnız veriden: { gunler: [{ no, a, tamam, bugun, gelecek }], tamamSayi, gun, bitti, bugunOlcu }
export function meydanDurumu(s, m = s.mebra?.meydan?.aktif, bugun) {
  const tanim = m && meydanBul(m.id);
  if (!tanim) return null;
  const fark = gunFarki(m.bas, bugun);
  const gunler = [...Array(MEYDAN_GUN).keys()].map((i) => {
    const a = gunEkle(m.bas, i);
    const gelecek = i > fark;
    const o = gelecek ? null : tanim.olc(s.gunler?.[a], a, s);
    return { no: i + 1, a, tamam: !!o?.tamam, bugun: i === fark, gelecek };
  });
  const tamamSayi = gunler.filter((g) => g.tamam).length;
  const bugunOlcu = fark >= 0 && fark < MEYDAN_GUN ? tanim.olc(s.gunler?.[bugun], bugun, s) : null;
  const bitti = fark >= MEYDAN_GUN || (fark === MEYDAN_GUN - 1 && tamamSayi === MEYDAN_GUN);
  return { id: tanim.id, baslik: tanim.baslik, neden: tanim.neden, bas: m.bas, gunler, tamamSayi, gun: Math.min(MEYDAN_GUN, Math.max(1, fark + 1)), bitti, bugunOlcu };
}
// Kart verisi (motor ve kart aynı biçimi kullanır)
export function meydanKarti(s, bugun, { teklif = null } = {}) {
  if (teklif) {
    const t = meydanBul(teklif);
    return { tip: 'meydan', id: t.id, baslik: t.baslik, neden: t.neden, teklif: true, gunler: [...Array(MEYDAN_GUN).keys()].map((i) => ({ no: i + 1, tamam: false, bugun: false, gelecek: true })) };
  }
  const d = meydanDurumu(s, undefined, bugun);
  if (!d) return null;
  return { tip: 'meydan', id: d.id, baslik: d.baslik, neden: d.neden, gun: d.gun, tamamSayi: d.tamamSayi, gunler: d.gunler.map(({ no, tamam, bugun: b, gelecek }) => ({ no, tamam, bugun: b, gelecek })), bugunMetin: d.bugunOlcu?.metin || null, bugunTamam: !!d.bugunOlcu?.tamam, bitti: d.bitti, canli: true };
}
// Bitiş cümlesi (olumlu; kaç gün olursa olsun utandırmaz)
export function meydanBitisMetni(d) {
  const n = d.tamamSayi, ad = kucukHarf(meydanBul(d.id)?.baslik || '');
  if (n === MEYDAN_GUN) return `Yedi günün hepsinde başardın: ${ad}. Bu artık bir alışkanlık; kendinle gurur duyabilirsin.`;
  if (n >= 4) return `Yedi günün ${n} gününde başardın: ${ad}. Çok iyi bir hafta; alışkanlık tam böyle oturur.`;
  if (n >= 1) return `Yedi günün ${n} gününde başardın: ${ad}. Her başarılı gün sayılır; istersen yeniden deneyelim.`;
  return `Bu hafta “${ad}” tutmadı; olur böyle. İstersen daha küçük bir hedefle yeniden başlayalım.`;
}
// Bitmiş meydan okumanın kutlaması (bir kez): karşılamada kart, kayıtla etkin olan bitenlere taşınır
export function meydanKutlamaBekleyen(s, bugun) {
  const d = meydanDurumu(s, undefined, bugun);
  if (!d || !d.bitti) return null;
  const w = { ...meydanKarti(s, bugun), bitti: true, kutlama: true, canli: false, bugunMetin: null };
  const meydan = s.mebra?.meydan || {};
  const deger = { aktif: null, biten: sonEkle(meydan.biten, [{ id: d.id, bas: d.bas, tamam: d.tamamSayi }], SINIR.biten) };
  return { id: `meydan-${d.id}-${d.bas}`, metin: meydanBitisMetni(d), w, kayit: { tip: 'meydan', deger } };
}

// ---------- 6. Nefes ve mola ----------
// Kutu nefesi 4-4-4-4: al, tut, ver, bekle; 4 tur ≈ 1 dakika. Yürüyüş molası 5 dakika (zamanlayıcı).
export const KUTU_NEFES = { fazlar: [['al', 'Nefes al', 4], ['tut', 'Tut', 4], ['ver', 'Nefes ver', 4], ['bekle', 'Bekle', 4]], tur: 4 };
export const MOLA_DK = 5;

// ---------- 7. Tetikleyiciler (sadeleştirilmiş metin) ----------
const T = {
  porsiyon: /(porsiyon (oyunu|tahmini|tahmin|oyna)|kac gram (oyunu|tahmini)|gram (oyunu|tahmini)|porsiyon tahmin oyunu)/,
  mit: /(dogru mu yanlis mi|dogru yanlis (oyunu|testi)|mit testi|mit oyunu|mitler|efsane mi gercek mi|bilgi yarismasi|quiz|kuiz|test coz|beni test et|bilgimi olc|bilgi testi|bana soru sor|soru sor bana)/,
  kalori: /(^| )(oyun oynayalim|oyun oynayalim mi|oyun oyna|oyun oynamak istiyorum|bir oyun|oyun|oyunu|oyna|oynayalim|kalori oyunu|kalori tahmin|kalori tahmini|hangisi daha kalorili)( |$)/,
  tekrar: /^(yeniden oyna|tekrar oyna|bir tur daha|bir tur daha oynayalim|bir daha oynayalim|yine oynayalim|tekrar oynayalim|yeniden oynayalim|bir daha oyna)$/,
  devam: /^(oyuna devam|oyuna devam et|oyuna don|soruyu tekrarla|soru neydi|soruyu goster|devam edelim oyuna|kaldigimiz yerden devam)$/,
  bitir: /^(oyunu bitir|oyunu birak|oyunu kapat|oyundan cik|bitir|birak|yeter|oynamak istemiyorum|sonra oynariz|cik)$/,
  skor: /(skorum|skorlarim|en iyi skor|oyun skor|oyun puan|puanlarim|kac puan aldim)/,
  gun: /(gunun sorusu|bugunun sorusu)/,
  meydanBirak: /meydan okuma[a-z]* (birak|biraktim|iptal|bitir|sil|vazgec|istemiyorum)/,
  meydanDurum: /(meydan okumam|meydan okumamin|meydan okuma[a-z]* (nasil|ne durumda|kacinci gun|durumu))/,
  meydanBaska: /(baska (bir )?meydan|meydan okuma[a-z]* (degistir|baska)|baska hedef ver|baska gorev)/,
  meydan: /(meydan okuma|meydan oku|challenge|7 gunluk (hedef|gorev|meydan)|yedi gunluk (hedef|gorev)|haftalik (gorev|hedef ver)|bana bir gorev ver|bana gorev ver)/,
  meydanKabul: /^(kabul|kabul ediyorum|kabul ettim|tamam kabul|varim|ben varim|basla|baslayalim|tamam baslayalim)$/,
  nefesYok: /(nefes darlig|nefes alamiyorum|nefesim daraliyor|nefes almakta zorlan|nefesim tikan|nefesim kesil)/,
  nefes: /(^| )(nefes|nefes egzersizi|nefes calismasi|nefes alalim|kutu nefesi|kutu nefes|rahatlamak istiyorum|rahatlamam lazim|sakinlesmek istiyorum|sakinlesmem lazim|bir nefes turu daha)( |$)/,
  mola: /(yuruyus molasi|mola ver|mola verelim|mola vermek istiyorum|kisa mola|kisa bir mola|5 dakikalik (yuruyus|mola)|bes dakikalik (yuruyus|mola)|5 dakika yuruyus|^mola$)/,
};
export const TETIK = T;
// Döner { niyet, tur? } ya da null; kalori ve tarif sorularını yakalamaz
export function istekBul(n) {
  if (T.gun.test(n)) return { niyet: 'gununSorusu' };
  if (T.skor.test(n)) return { niyet: 'oyunSkor' };
  if (T.meydanBirak.test(n)) return { niyet: 'meydanBirak' };
  if (T.meydanDurum.test(n)) return { niyet: 'meydanDurum' };
  if (T.meydanBaska.test(n)) return { niyet: 'meydan', sonraki: true };
  if (T.meydan.test(n)) return { niyet: 'meydan' };
  if (!T.nefesYok.test(n) && T.nefes.test(n)) return { niyet: 'nefes' };
  if (T.mola.test(n)) return { niyet: 'mola' };
  if (T.porsiyon.test(n)) return { niyet: 'oyun', tur: 'porsiyon' };
  if (T.mit.test(n)) return { niyet: 'oyun', tur: 'mit' };
  if (T.tekrar.test(n)) return { niyet: 'oyun', tur: 'tekrar' };
  if (T.kalori.test(n) && !/(oyuncu|oyun konsolu|playstation|bilgisayar oyunu|oyunbozan)/.test(n) && n.split(' ').length <= 8) return { niyet: 'oyun', tur: 'kalori' };
  return null;
}
// Karşılama çipi: günde bir kez (çözülene dek)
export const gununSorusuCipi = (s, bugun) => (gununSorusuCozuldu(s.mebra?.oyun, bugun) ? null : 'Günün sorusu');
export const suHedefiOku = suHedefi; // (testler için: su meydan okumasının hedefle karışmadığını göstermek)
