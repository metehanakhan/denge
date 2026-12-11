// 118/eylem: asistanın "uygulama asistanı" eylemleri (js/mebraEylem.js). Doğal cümle → doğru eylem ve değerler (≥ 200
// cümle, her eylem için ≥ 5); onaysız hiçbir şey yazılmaz; "Onayla" sonrası "Geri al" önceki hâli birebir getirir;
// sınır dışı değerler reddedilir; kayıt modunda (hamilelik/emzirme) oruç başlatılmaz; hedef ve kalori değişmez.
// Profil yalnız tools/profiller.mjs'teki yapay "demo"dan (js/demo.js) kurulur; kimsenin gerçek verisi değildir.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const St = await import('../js/store.js');
const { store, anahtar, gunEkle } = St;
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const EY = await import('../js/mebraEylem.js');
const { KAYIT } = await import('../js/content.js');

function kur(ek = null) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (ek) ek(s); });
  EY.geriBellegiBosalt();
  M.cevapla('merhaba', store.get(), {}, { simdi: new Date() }); // hesap önbellekleri (calc.js sessiz yazar) dolsun
  return store.get();
}
const json = () => JSON.stringify(store.get());
const sor = (q, b = {}) => M.cevapla(q, store.get(), b, { simdi: new Date() });

// ---------- 1. Ayrıştırma: [cümle, eylem türü, beklenen değerler] ----------
const CUMLELER = [
  // Su ekle
  ['2 bardak su ekle', 'suEkle', { yon: 1, miktar: { bardak: 2 } }],
  ['yarım litre su içtim', 'suEkle', { yon: 1, miktar: { ml: 500 } }],
  ['bir bardak su içtim', 'suEkle', { yon: 1, miktar: { bardak: 1 } }],
  ['3 bardak su içtim', 'suEkle', { miktar: { bardak: 3 } }],
  ['1 litre su ekle', 'suEkle', { miktar: { ml: 1000 } }],
  ['500 ml su içtim', 'suEkle', { miktar: { ml: 500 } }],
  ['iki bardak su ekler misin', 'suEkle', { miktar: { bardak: 2 } }],
  ['bir şişe su içtim', 'suEkle', { miktar: { ml: 500 } }],
  ['su içtim', 'suEkle', { yon: 1, miktar: { bardak: 1 } }],
  ['1,5 litre su içtim', 'suEkle', { miktar: { ml: 1500 } }],
  ['dün 2 bardak su içtim', 'suEkle', { fark: -1, miktar: { bardak: 2 } }],
  ['iki buçuk bardak su ekle', 'suEkle', { miktar: { bardak: 2.5 } }],
  ['330 ml su ekle', 'suEkle', { miktar: { ml: 330 } }],
  ['suyuma bir bardak ekle', 'suEkle', { yon: 1, miktar: { bardak: 1 } }],
  ['Bir bardak daha su içtim', 'suEkle', { yon: 1 }],
  ['4 bardak su yaz', 'suEkle', { miktar: { bardak: 4 } }],
  // Su azalt
  ['suyu bir bardak azalt', 'suEkle', { yon: -1, miktar: { bardak: 1 } }],
  ['bir bardak suyu sil', 'suEkle', { yon: -1 }],
  ['fazla su ekledim bir bardak çıkar', 'suEkle', { yon: -1, miktar: { bardak: 1 } }],
  ['sudan 250 ml azalt', 'suEkle', { yon: -1, miktar: { ml: 250 } }],
  ['suyumdan yarım litre çıkar', 'suEkle', { yon: -1, miktar: { ml: 500 } }],
  ['yanlışlıkla su ekledim, bir bardak geri al', 'suEkle', { yon: -1 }],
  // Su hedefi
  ['su hedefimi 3 litre yap', 'suHedef', { ml: 3000 }],
  ['günlük su hedefimi 2500 ml yap', 'suHedef', { ml: 2500 }],
  ['su hedefini 2 litreye düşür', 'suHedef', { ml: 2000 }],
  ['su hedefim 3,5 litre olsun', 'suHedef', { ml: 3500 }],
  ['su hedefini otomatik yap', 'suHedef', { ml: null }],
  // Bardak boyu
  ['bardak boyunu 300 ml yap', 'bardak', { ml: 300 }],
  ['bardağım 200 ml', 'bardak', { ml: 200 }],
  ['bardak boyu 330 olsun', 'bardak', { ml: 330 }],
  ['bardak boyumu 500 ml olarak ayarla', 'bardak', { ml: 500 }],
  ['bardak boyutu 250 ml yap', 'bardak', { ml: 250 }],
  // Tartı yaz
  ['tartıyı 92,4 yaz', 'tartiYaz', { kg: 92.4, fark: 0 }],
  ['bugün 91.8 kiloyum', 'tartiYaz', { kg: 91.8 }],
  ['tartı 90,5', 'tartiYaz', { kg: 90.5 }],
  ['sabah 93 kg geldim', 'tartiYaz', { kg: 93 }],
  ['kilom 95.2', 'tartiYaz', { kg: 95.2 }],
  ['tartıda 88,7 çıktı', 'tartiYaz', { kg: 88.7 }],
  ['tartımı 101 olarak kaydet', 'tartiYaz', { kg: 101 }],
  ['dün 92 kiloydum', 'tartiYaz', { kg: 92, fark: -1 }],
  ['bugün 90 kilo geldim', 'tartiYaz', { kg: 90 }],
  ['92.4 kg yaz', 'tartiYaz', { kg: 92.4 }],
  ['dünkü tartımı 93,1 yaz', 'tartiYaz', { kg: 93.1, fark: -1 }],
  ['Tartıya çıktım 104,6', 'tartiYaz', { kg: 104.6 }],
  // Tartı sil
  ['dünkü tartıyı sil', 'tartiSil', { fark: -1 }],
  ['bugünkü tartımı sil', 'tartiSil', { fark: 0 }],
  ['son tartıyı sil', 'tartiSil', { son: true }],
  ['yanlış tartıyı sil', 'tartiSil', { fark: 0 }],
  ['dünkü kilo kaydını sil', 'tartiSil', { fark: -1 }],
  ['tartımı kaldır', 'tartiSil', { fark: 0 }],
  // Ölçü
  ['belim 96 cm', 'olcuYaz', { bolge: 'bel', cm: 96 }],
  ['karnım 104 cm', 'olcuYaz', { bolge: 'karin', cm: 104 }],
  ['kalçam 110', 'olcuYaz', { bolge: 'kalca', cm: 110 }],
  ['göğsüm 108 cm oldu', 'olcuYaz', { bolge: 'gogus', cm: 108 }],
  ['boynum 41 cm', 'olcuYaz', { bolge: 'boyun', cm: 41 }],
  ['pantolon belim 98 cm', 'olcuYaz', { bolge: 'pantolonBel', cm: 98 }],
  ['belimi ölçtüm 97 çıktı', 'olcuYaz', { bolge: 'bel', cm: 97 }],
  ['dün belim 97,5 cm', 'olcuYaz', { bolge: 'bel', cm: 97.5, fark: -1 }],
  ['pazum 35 cm', 'olcuYaz', { bolge: 'kol', cm: 35 }],
  ['belimi 95 cm olarak kaydet', 'olcuYaz', { bolge: 'bel', cm: 95 }],
  ['göbeğim 102 cm', 'olcuYaz', { bolge: 'karin', cm: 102 }],
  // Öğün kopyala
  ['dünkü kahvaltımı bugüne ekle', 'ogunKopya', { fark: -1, kaynak: 'kahvalti', hedef: 'kahvalti' }],
  ['dünkü öğle yemeğini bugün de ekle', 'ogunKopya', { kaynak: 'ogle', hedef: 'ogle' }],
  ['dünkü akşam yemeğimi kopyala', 'ogunKopya', { kaynak: 'aksam', hedef: 'aksam' }],
  ['dünkü ara öğünü tekrarla', 'ogunKopya', { kaynak: 'ara' }],
  ['dünkü kahvaltıyı öğleye ekle', 'ogunKopya', { kaynak: 'kahvalti', hedef: 'ogle' }],
  ['evvelsi günkü akşamı bugüne kopyala', 'ogunKopya', { fark: -2, kaynak: 'aksam' }],
  ['dün kahvaltıda yediklerimin aynısını ekle', 'ogunKopya', { kaynak: 'kahvalti' }],
  // Öğün taşı
  ['öğle yemeğini akşama taşı', 'ogunTasi', { kaynak: 'ogle', hedef: 'aksam' }],
  ['kahvaltıyı öğleye taşı', 'ogunTasi', { kaynak: 'kahvalti', hedef: 'ogle' }],
  ['ara öğünü akşama aktar', 'ogunTasi', { kaynak: 'ara', hedef: 'aksam' }],
  ['akşam yemeğini öğleye al', 'ogunTasi', { kaynak: 'aksam', hedef: 'ogle' }],
  ['öğle yemeğimi ara öğüne kaydır', 'ogunTasi', { kaynak: 'ogle', hedef: 'ara' }],
  ['kahvaltımı ara öğüne geçir', 'ogunTasi', { kaynak: 'kahvalti', hedef: 'ara' }],
  // Şablon
  ['her zamanki kahvaltımı ekle', 'sablonEkle', { ogun: 'kahvalti' }],
  ['her zamanki öğle yemeğimi yaz', 'sablonEkle', { ogun: 'ogle' }],
  ['şablonumu ekle', 'sablonEkle', { ogun: null }],
  ['kahvaltı şablonunu ekle', 'sablonEkle', { ogun: 'kahvalti' }],
  ['her zamanki akşam yemeğimi ekler misin', 'sablonEkle', { ogun: 'aksam' }],
  ['hep yediğim kahvaltıyı yaz', 'sablonEkle', { ogun: 'kahvalti' }],
  // Favori
  ['favorilerimden menemen ekle', 'favoriEkle', { ad: 'menemen' }],
  ['favorilerimden mercimek çorbası ekle', 'favoriEkle', { ad: 'mercimek corbasi' }],
  ['favorimden yumurta ekle', 'favoriEkle', { ad: 'yumurta' }],
  ['akşama favorilerimden tavuk göğsü ekle', 'favoriEkle', { ogun: 'aksam', ad: 'tavuk gogsu' }],
  ['favorilerimdeki çoban salatayı ekle', 'favoriEkle', { ad: 'coban salatayi' }],
  // Son ekleneni sil
  ['son eklediğimi sil', 'sonSil', {}],
  ['en son yazdığımı sil', 'sonSil', {}],
  ['son kaydı sil', 'sonSil', {}],
  ['az önce eklediğimi kaldır', 'sonSil', {}],
  ['son eklenen yemeği sil', 'sonSil', {}],
  ['demin yazdığımı geri al', 'sonSil', {}],
  // Tema
  ['koyu temaya geç', 'tema', { tema: 'koyu' }],
  ['açık tema', 'tema', { tema: 'acik' }],
  ['karanlık moda geç', 'tema', { tema: 'koyu' }],
  ['gece modunu aç', 'tema', { tema: 'koyu' }],
  ['açık temaya geçelim', 'tema', { tema: 'acik' }],
  ['temayı sisteme göre yap', 'tema', { tema: 'sistem' }],
  ['aydınlık temaya al', 'tema', { tema: 'acik' }],
  ['beyaz tema olsun', 'tema', { tema: 'acik' }],
  // Hatırlatma
  ['hatırlatmaları kapat', 'hatirlatma', { id: null, acik: false }],
  ['bildirimleri kapat', 'hatirlatma', { id: null, acik: false }],
  ['hatırlatmaları aç', 'hatirlatma', { id: null, acik: true }],
  ["su hatırlatmasını saat 10'a kur", 'hatirlatma', { id: 'su', acik: true, saat: '10:00' }],
  ['su hatırlatmasını aç', 'hatirlatma', { id: 'su', acik: true }],
  ['tartı hatırlatmasını kapat', 'hatirlatma', { id: 'tarti', acik: false }],
  ["tartı hatırlatmasını 7:30'a ayarla", 'hatirlatma', { id: 'tarti', saat: '07:30' }],
  ['öğle hatırlatmasını sustur', 'hatirlatma', { id: 'ogle', acik: false }],
  ['akşam hatırlatmasını saat 9 buçuğa kur', 'hatirlatma', { id: 'aksam', saat: '21:30' }],
  ['ölçü hatırlatmasını kapat', 'hatirlatma', { id: 'olcu', acik: false }],
  ['haftalık hatırlatmayı aç', 'hatirlatma', { id: 'haftalik', acik: true }],
  // Hareket azaltma (ayar telefonda; açıklama + Görünüm)
  ['hareket azaltmayı aç', 'hareketAzalt', {}],
  ['animasyonları kapat', 'hareketAzalt', {}],
  ['hareketleri azalt', 'hareketAzalt', {}],
  ['animasyonları azalt', 'hareketAzalt', {}],
  ['topun hareketlerini kapat', 'hareketAzalt', {}],
  // Oruç
  ['orucu başlat', 'orucBasla', { plan: null }],
  ['oruca başla', 'orucBasla', {}],
  ['16 saatlik oruç başlat', 'orucBasla', { plan: 16 }],
  ['18:6 orucu başlat', 'orucBasla', { plan: 18 }],
  ['aralıklı orucu başlatır mısın', 'orucBasla', {}],
  ['14 saat oruç başlat', 'orucBasla', { plan: 14 }],
  ['orucu bitir', 'orucBitir', {}],
  ['orucu sonlandır', 'orucBitir', {}],
  ['orucumu bozdum', 'orucBitir', {}],
  ['oruç bitti', 'orucBitir', {}],
  ['orucu durdur', 'orucBitir', {}],
  ['orucu iptal et', 'orucIptal', {}],
  ['orucu iptal', 'orucIptal', {}],
  ['oruçtan vazgeç', 'orucIptal', {}],
  ['aralıklı orucu iptal et', 'orucIptal', {}],
  ['orucumu iptal edelim', 'orucIptal', {}],
  ['oruç ne kadar kaldı', 'orucDurum', {}],
  ['orucum kaç saat oldu', 'orucDurum', {}],
  ['orucun bitmesine ne kadar kaldı', 'orucDurum', {}],
  ['oruç ne durumda', 'orucDurum', {}],
  ['orucum ne zaman biter', 'orucDurum', {}],
  // Hedef: değiştirmez, profil formuna götürür
  ['hedefimi değiştir', 'hedefDegistir', {}],
  ['kalori hedefimi 1200 yap', 'hedefDegistir', {}],
  ['hedef kilomu 80 yap', 'hedefDegistir', {}],
  ['kalori açığımı 1000 yap', 'hedefDegistir', {}],
  ['günlük kalorimi 1400 olarak ayarla', 'hedefDegistir', {}],
  ['hızımı artır', 'hedefDegistir', {}],
  ['hedefimi düşür', 'hedefDegistir', {}],
  // Gezinme
  ['ölçümlerimi aç', 'git', { hedef: 'olcum' }],
  ['ölçüm ekranına git', 'git', { hedef: 'olcum' }],
  ['raporu göster', 'git', { hedef: 'rapor' }],
  ['doktor raporunu aç', 'git', { hedef: 'rapor' }],
  ['yedek al', 'git', { hedef: 'yedek' }],
  ['yedekle', 'git', { hedef: 'yedek' }],
  ['bir yedek alalım', 'git', { hedef: 'yedek' }],
  ['profilimi aç', 'git', { hedef: 'profil' }],
  ['ilerlememi göster', 'git', { hedef: 'ilerleme' }],
  ['grafikleri aç', 'git', { hedef: 'ilerleme' }],
  ['öğünlerimi aç', 'git', { hedef: 'ogunler' }],
  ['ana sayfaya git', 'git', { hedef: 'bugun' }],
  ['ayarları aç', 'git', { hedef: 'ayarlar' }],
  ['hatırlatmalar sayfasını aç', 'git', { hedef: 'hatirlatma' }],
  ['su ayarlarını aç', 'git', { hedef: 'suAyar' }],
  ['tema ayarlarını göster', 'git', { hedef: 'gorunum' }],
  ['planımı aç', 'git', { hedef: 'planim' }],
  ['haftalık menüyü göster', 'git', { hedef: 'haftalik' }],
  ['tariflerimi aç', 'git', { hedef: 'tarifler' }],
  ['beden asistanını aç', 'git', { hedef: 'beden' }],
  ['mağaza modunu aç', 'git', { hedef: 'magaza' }],
  ['bilgi kartlarını göster', 'git', { hedef: 'kartlar' }],
  ['modları aç', 'git', { hedef: 'modlar' }],
  ['hesaplamaları göster', 'git', { hedef: 'hesap' }],
  ['verileri dışa aktar', 'git', { hedef: 'csv' }],
  ['csv indir', 'git', { hedef: 'csv' }],
  ['hakkında sayfasını aç', 'git', { hedef: 'hakkinda' }],
  ['yemeklerimi aç', 'git', { hedef: 'yemeklerim' }],
  ['tartı ekranını aç', 'git', { hedef: 'tartiForm' }],
  ['mankeni aç', 'git', { hedef: 'olcum' }],
  ['başlangıç programını göster', 'git', { hedef: 'program' }],
  ['eğer planlarımı aç', 'git', { hedef: 'eger' }],
  // Toplu sorgular
  ['bu hafta kaç bardak su içtim', 'sorguSu', { hafta: 0 }],
  ['bu hafta ne kadar su içtim', 'sorguSu', { hafta: 0 }],
  ['geçen hafta kaç litre su içtim', 'sorguSu', { hafta: -1 }],
  ['haftalık su toplamım ne kadar', 'sorguSu', { hafta: 0 }],
  ['bu hafta toplam kaç bardak su içmişim', 'sorguSu', { hafta: 0 }],
  ['geçen haftaki suyum ne kadardı', 'sorguSu', { hafta: -1 }],
  ['en son ne zaman tartıldım', 'sorguTarti', {}],
  ['son tartım ne zaman', 'sorguTarti', {}],
  ['son tartım kaç', 'sorguTarti', {}],
  ['ne zaman tartıldım', 'sorguTarti', {}],
  ['en son tartıldığım gün', 'sorguTarti', {}],
  ['geçen haftaki ortalamam', 'sorguOrtalama', {}],
  ['geçen hafta ortalama kilom ne', 'sorguOrtalama', {}],
  ['geçen haftanın ortalaması', 'sorguOrtalama', {}],
  ['önceki hafta ortalamam kaçtı', 'sorguOrtalama', {}],
  ['ortalamam geçen hafta neydi', 'sorguOrtalama', {}],
];
// Daha çok çeşitlilik: aynı eylemlerin ekli, kibar ve büyük harfli biçimleri
const EKLER = [
  ['Lütfen 2 bardak su ekle', 'suEkle', { miktar: { bardak: 2 } }],
  ['1 bardak su ekler misin?', 'suEkle', { miktar: { bardak: 1 } }],
  ['Az önce 2 bardak su içtim', 'suEkle', { miktar: { bardak: 2 } }],
  ['TARTIYI 99,9 YAZ', 'tartiYaz', { kg: 99.9 }],
  ['Bugün tartı 87,3', 'tartiYaz', { kg: 87.3 }],
  ['Belim 92 cm oldu', 'olcuYaz', { bolge: 'bel', cm: 92 }],
  ['Kalçam 118 cm', 'olcuYaz', { bolge: 'kalca', cm: 118 }],
  ['Öğle yemeğimi akşama taşır mısın?', 'ogunTasi', { kaynak: 'ogle', hedef: 'aksam' }],
  ['Dünkü kahvaltımı ekler misin?', 'ogunKopya', { kaynak: 'kahvalti' }],
  ['Koyu temaya geçer misin?', 'tema', { tema: 'koyu' }],
  ['Açık temaya geç lütfen', 'tema', { tema: 'acik' }],
  ['Hatırlatmaları kapatır mısın?', 'hatirlatma', { acik: false }],
  ['Orucu başlatır mısın?', 'orucBasla', {}],
  ['Ölçümlerimi açar mısın?', 'git', { hedef: 'olcum' }],
  ['Raporu gösterir misin?', 'git', { hedef: 'rapor' }],
  ['Son eklediğimi siler misin?', 'sonSil', {}],
  ['Her zamanki kahvaltımı ekler misin?', 'sablonEkle', { ogun: 'kahvalti' }],
];
const TUM = [...CUMLELER, ...EKLER];

const altKume = (a, b) => Object.entries(b).every(([k, v]) => (v && typeof v === 'object' ? altKume(a?.[k] || {}, v) : a?.[k] === v));

test(`ayrıştırma: ${TUM.length} doğal cümle doğru eyleme ve değerlere ayrışır (her eylem ≥ 5)`, () => {
  kur();
  assert.ok(TUM.length >= 200, `${TUM.length} cümle`);
  const say = {};
  const yanlis = [];
  for (const [q, tur, deger] of TUM) {
    say[tur] = (say[tur] || 0) + 1;
    const e = EY.eylemAyristir(q);
    if (e?.tur !== tur || !altKume(e, deger)) { yanlis.push(`${q} → ${JSON.stringify(e)}`); continue; }
    const a = M.anla(q, {}, store.get());
    if (a.niyet !== 'eylem' || a.eylem?.tur !== tur) yanlis.push(`${q} → anla ${a.niyet}`);
  }
  for (const [tur, n] of Object.entries(say)) assert.ok(n >= 5, `${tur}: ${n} cümle`);
  assert.deepEqual(yanlis, []);
  console.log(`  eylem ayrıştırma: ${TUM.length} cümle, ${Object.keys(say).length} eylem`);
});

test('eylem olmayanlar eski niyetlerinde kalır ("2 yumurta yedim" yazarak kayıt, sorular rehberde)', () => {
  kur();
  const BEKLENEN = [
    ['2 yumurta yedim', 'yazKayit'], ['2 yumurta 1 simit yedim', 'yazKayit'], ['1 bardak su ve 2 yumurta yedim', 'yazKayit'],
    ['akşam mercimek çorbası içtim', 'yazKayit'], ['Suyum ne durumda?', 'su'], ['Yedek nasıl alınır?', 'rehberYedek'],
    ['Haftalık ortalamam ne?', 'haftalikOrt'], ['Kalori açığı ne demek?', 'kaloriAcigi'],
  ];
  for (const [q, n] of BEKLENEN) assert.equal(M.anla(q, {}, store.get()).niyet, n, q);
  const DEGIL = ['hedef kilom 60', '10 kg verdim', 'Kilom nasıl gidiyor?', 'Hatırlatmaları nasıl açarım?', 'şu yemeği ekle', 'dünkü kahvaltım çok güzeldi',
    'oruç zayıflatır mı', 'Neler yapabilirsin?', "göğsüm 100 cm H&M'de ne giyerim", 'babamın beli 90 cm', '90 kilo iyi mi', 'Kaç kalorim kaldı?',
    'Bugün ne yapayım?', 'Mercimek çorbası kaç kalori?', 'Hedefime ne zaman ulaşırım?', 'Ne zaman tartılmalıyım?', 'kahvaltıda ne yesem', 'tema nedir',
    'Ölçülerim değişti mi?', 'Mağazadayım', 'Hedefim M beden gömlek'];
  for (const q of DEGIL) assert.notEqual(M.anla(q, {}, store.get()).niyet, 'eylem', q);
});

// ---------- 2. Onaysız hiçbir şey yazılmaz ----------
test('onaysız yazılmaz: veri değiştiren her cümle onay kartı getirir, veri aynı kalır', () => {
  kur();
  const bugun = anahtar();
  store.guncelle((s) => { s.tarti.push({ t: bugun, kg: 100.2 }); s.oruc.baslangic = null; s.favori = ['menemen', ...(s.favori || [])].filter((x, i, a) => a.indexOf(x) === i); });
  sor('merhaba');
  const once = json();
  const VERI = ['2 bardak su ekle', 'suyu bir bardak azalt', 'tartıyı 92,4 yaz', 'bugünkü tartımı sil', 'belim 96 cm', 'dünkü kahvaltımı bugüne ekle',
    'her zamanki kahvaltımı ekle', 'son eklediğimi sil', 'öğle yemeğini akşama taşı', 'açık tema', 'hatırlatmaları kapat', "su hatırlatmasını saat 10'a kur",
    'bardak boyunu 300 ml yap', 'su hedefimi 3 litre yap', 'orucu başlat', 'favorilerimden menemen ekle'];
  for (const q of VERI) {
    const c = sor(q);
    assert.equal(c.niyet, 'eylem', q);
    assert.equal(c.w?.tip, 'eylemOnay', `${q}: onay kartı yok (${c.metin})`);
    assert.equal(c.w.durum, 'bekliyor', q);
    assert.ok(c.w.satirlar.length >= 1 && c.w.satirlar.every((r) => r.sonra), q);
    assert.equal(c.kayit, null, `${q}: kayıt nesnesi var`);
    assert.equal(json(), once, `${q}: veri değişti`);
  }
  // Silmeler ayrıca uyarılı (tehlike)
  assert.equal(sor('bugünkü tartımı sil').w.tehlike, true);
  assert.equal(sor('son eklediğimi sil').w.tehlike, true);
  assert.equal(sor('2 bardak su ekle').w.tehlike, false);
});

// ---------- 3. Uygula ve Geri al: önceki hâl birebir ----------
const UYGULA = [
  ['2 bardak su ekle', (o, s) => assert.equal(s.gunler[anahtar()].su, (o.gunler[anahtar()]?.su || 0) + 2 * (o.profil.bardak || 250))],
  ['dün 2 bardak su içtim', (o, s) => assert.equal(s.gunler[gunEkle(anahtar(), -1)].su, (o.gunler[gunEkle(anahtar(), -1)]?.su || 0) + 500)],
  ['suyu bir bardak azalt', (o, s) => assert.equal(s.gunler[anahtar()].su, Math.max(0, o.gunler[anahtar()].su - 250))],
  ['tartıyı 92,4 yaz', (o, s) => { assert.equal(s.tarti.find((x) => x.t === anahtar()).kg, 92.4); assert.equal(s.profil.kilo, 92.4); }],
  ['dünkü tartıyı sil', (o, s) => assert.ok(!s.tarti.some((x) => x.t === gunEkle(anahtar(), -1)))],
  ['belim 96 cm', (o, s) => assert.equal(s.olcum.find((x) => x.t === anahtar()).bel, 96)],
  ['dünkü kahvaltımı bugüne ekle', (o, s) => assert.equal(s.gunler[anahtar()].ogun.kahvalti.length, (o.gunler[anahtar()]?.ogun.kahvalti.length || 0) + o.gunler[gunEkle(anahtar(), -1)].ogun.kahvalti.length)],
  ['her zamanki kahvaltımı ekle', (o, s) => assert.ok(s.gunler[anahtar()].ogun.kahvalti.length > (o.gunler[anahtar()]?.ogun.kahvalti.length || 0))],
  ['son eklediğimi sil', (o, s) => assert.equal(Object.values(s.gunler[anahtar()].ogun).flat().length, Object.values(o.gunler[anahtar()].ogun).flat().length - 1)],
  ['öğle yemeğini akşama taşı', (o, s) => { assert.equal(s.gunler[anahtar()].ogun.ogle.length, 0); assert.equal(s.gunler[anahtar()].ogun.aksam.length, o.gunler[anahtar()].ogun.aksam.length + o.gunler[anahtar()].ogun.ogle.length); }],
  ['favorilerimden mercimek çorbası ekle', (o, s) => assert.ok(Object.values(s.gunler[anahtar()].ogun).flat().some((x) => x.fid === 'mercimek-corbasi' && !Object.values(o.gunler[anahtar()]?.ogun || {}).flat().some((y) => y.id === x.id)))],
  ['açık tema', (o, s) => assert.equal(s.profil.tema, 'acik')],
  ['hatırlatmaları kapat', (o, s) => assert.ok(Object.values(s.hatirlatma).every((x) => x.acik === false))],
  ["su hatırlatmasını saat 11'e kur", (o, s) => { assert.equal(s.hatirlatma.su.bas, '11:00'); assert.equal(s.hatirlatma.su.acik, true); assert.equal(s.hatirlatma.su.bit, '20:00'); }],
  ['bardak boyunu 300 ml yap', (o, s) => assert.equal(s.profil.bardak, 300)],
  ['su hedefimi 3 litre yap', (o, s) => assert.equal(s.profil.suHedef, 3000)],
  ['orucu başlat', (o, s) => { assert.ok(s.oruc.baslangic > 0); assert.equal(s.oruc.plan, o.oruc.plan || 16); }],
];
for (const [q, dogrula] of UYGULA) {
  test(`uygula ve geri al birebir: "${q}"`, () => {
    kur((s) => { s.favori = ['mercimek-corbasi', ...(s.favori || [])]; s.oruc.baslangic = null; });
    const c = sor(q);
    assert.equal(c.w?.tip, 'eylemOnay', `${q}: ${c.metin}`);
    const once = json();
    const r = EY.eylemUygula(c.w.eylem, { id: c.w.eid });
    assert.equal(r.tamam, true, `${q}: ${r.neden}`);
    assert.notEqual(json(), once, `${q}: veri değişmedi`);
    dogrula(JSON.parse(once), store.get());
    assert.equal(EY.geriVar(c.w.eid), true);
    assert.equal(EY.geriAl(c.w.eid), true);
    assert.equal(json(), once, `${q}: geri al önceki hâli getirmedi`);
    assert.equal(EY.geriAl(c.w.eid), false, 'iki kez geri alınmaz');
  });
}

test('oruç: başlat → durum → bitir geçmişe yazar; geri al süren orucu geri getirir; iptal kaydetmez', () => {
  kur((s) => { s.oruc = { plan: 16, baslangic: null, gecmis: [] }; });
  const r = EY.eylemUygula(sor('18:6 orucu başlat').w.eylem, { id: 'o1', simdi: new Date(Date.now() - 5 * 3600000) });
  assert.equal(r.tamam, true);
  assert.equal(store.get().oruc.plan, 18);
  const d = sor('oruç ne kadar kaldı');
  assert.equal(d.w, null);
  assert.match(d.metin.replace(/ /g, ' '), /5 sa 0\d dk oldu; 18 saatlik hedefe 1[23] sa \d\d dk kaldı/);
  assert.match(sor('orucu başlat').metin, /zaten sürüyor/);
  const once = json();
  const b = sor('orucu bitir');
  assert.equal(b.w.tip, 'eylemOnay');
  assert.equal(EY.eylemUygula(b.w.eylem, { id: 'o2' }).tamam, true);
  assert.equal(store.get().oruc.baslangic, null);
  assert.equal(store.get().oruc.gecmis.length, 1);
  assert.equal(store.get().oruc.gecmis[0].plan, 18);
  assert.equal(EY.geriAl('o2'), true);
  assert.equal(json(), once);
  EY.eylemUygula(sor('orucu iptal et').w.eylem, { id: 'o3' });
  assert.equal(store.get().oruc.baslangic, null);
  assert.equal(store.get().oruc.gecmis.length, 0, 'iptal geçmişe yazmaz');
  assert.match(sor('orucu bitir').metin, /süren bir oruç yok/);
});

test('geri al yalnız son eylemde: sonra başka eylem uygulanınca önceki geri alınamaz; sohbet kapanınca bellek boşalır', () => {
  kur();
  const a = sor('2 bardak su ekle'), b = sor('açık tema');
  EY.eylemUygula(a.w.eylem, { id: a.w.eid });
  EY.eylemUygula(b.w.eylem, { id: b.w.eid });
  assert.equal(EY.geriVar(a.w.eid), false);
  assert.equal(EY.geriAl(a.w.eid), false);
  assert.equal(EY.geriVar(b.w.eid), true);
  EY.geriBellegiBosalt();
  assert.equal(EY.geriAl(b.w.eid), false);
  assert.equal(store.get().profil.tema, 'acik');
});

// ---------- 4. Sınırlar ----------
test('sınır dışı değerler reddedilir: onay kartı yok, uygulanmaz', () => {
  kur();
  const once = json();
  const RED = [
    ['tartıyı 500 yaz', /30.*350 kg/], ['tartı 20 kg', /30.*350 kg/], ['bugün 400 kiloyum', /30.*350 kg/],
    ['5 litre su içtim', /tek seferde çok fazla/], ['20 bardak su ekle', /tek seferde/], ['4000 ml su içtim', /tek seferde/],
    ['belim 300 cm', /25.*200 cm/], ['kalçam 10 cm', /25.*200 cm/],
    ['bardak boyunu 2000 ml yap', /100 ile 750 ml/], ['bardağım 50 ml', /100 ile 750 ml/],
    ['su hedefimi 20 litre yap', /500 ml ile 8 L/], ['su hedefimi 300 ml yap', /500 ml ile 8 L/],
    ['22 saatlik oruç başlat', null],
  ];
  for (const [q, re] of RED) {
    const c = sor(q);
    assert.equal(c.niyet, 'eylem', q);
    if (q.startsWith('22')) { assert.equal(c.w?.eylem?.plan, 16, 'tanımsız plan yerine mevcut plan'); continue; }
    assert.equal(c.w, null, `${q}: onay kartı çıktı`);
    assert.match(c.metin.replace(/⁠| /g, ' '), re, q);
  }
  assert.equal(json(), once);
  // Kart eski kalsa da uygulama anında sınır yeniden denetlenir
  for (const e of [{ tur: 'tartiYaz', tarih: anahtar(), kg: 12 }, { tur: 'suEkle', tarih: anahtar(), ml: 9000 }, { tur: 'olcuYaz', tarih: anahtar(), bolge: 'bel', cm: 999 }, { tur: 'bardak', ml: 5 }, { tur: 'tema', tema: 'mor' }]) {
    const r = EY.eylemUygula(e);
    assert.equal(r.tamam, false, JSON.stringify(e));
    assert.equal(r.neden, 'sinir');
  }
  assert.equal(json(), once);
  // Olmayan kayıt: silinecek tartı, boş öğün
  kur((s) => { s.tarti = s.tarti.filter((x) => x.t !== anahtar()); delete s.gunler[gunEkle(anahtar(), -3)]; });
  assert.match(sor('bugünkü tartımı sil').metin, /bulamadım/);
  assert.equal(sor('bugünkü tartımı sil').w, null);
});

test('kayıt modunda (hamilelik/emzirme) oruç başlatılamaz; oruç durumu ve ortalama nötr', () => {
  kur((s) => { s.profil.cinsiyet = 'k'; s.profil.saglik = { ...(s.profil.saglik || {}), hamile: 'hamile' }; });
  const once = json();
  for (const q of ['orucu başlat', '16 saatlik oruç başlat', 'oruca başla']) {
    const c = sor(q);
    assert.equal(c.niyet, 'eylem');
    assert.equal(c.w, null, q);
    assert.ok(c.metin.includes(KAYIT.oruc), q);
  }
  const r = EY.eylemUygula({ tur: 'orucBasla', plan: 16 });
  assert.equal(r.tamam, false);
  assert.equal(r.neden, 'kayit');
  assert.equal(json(), once);
  assert.equal(sor('oruç ne kadar kaldı').metin, KAYIT.oruc);
  assert.match(sor('geçen haftaki ortalamam').metin, /doktorun izler/);
  // Tartı ve su kayıt modunda da yazılabilir (kayıt tutulur)
  assert.equal(sor('tartıyı 70,2 yaz').w?.tip, 'eylemOnay');
  assert.equal(sor('2 bardak su ekle').w?.tip, 'eylemOnay');
});

test('hedef, kalori, açık ve hız değişmez: profil formuna götürür', () => {
  kur();
  const once = json();
  for (const q of ['kalori hedefimi 1000 yap', 'hedef kilomu 60 yap', 'kalori açığımı 1500 yap', 'hızımı artır', 'hedefimi değiştir']) {
    const c = sor(q);
    assert.equal(c.niyet, 'eylem', q);
    assert.equal(c.w, null, q);
    assert.deepEqual(c.eylemler.map((e) => [e.tip, e.alt]), [['altSayfa', 'profil']], q);
    assert.match(c.metin, /ben değiştirmem/);
  }
  assert.equal(json(), once);
});

// ---------- 5. Gezinme ve sorgular ----------
test('gezinme: ekranlar rota, alt sayfalar altSayfa, yedek ve hatırlatma mevcut eylem düğmesi', () => {
  kur();
  const B = [['ölçümlerimi aç', { tip: 'git', rota: 'vucut' }], ['ilerlememi göster', { tip: 'git', rota: 'ilerleme' }], ['öğünlerimi aç', { tip: 'git', rota: 'ogunler' }],
    ['ayarları aç', { tip: 'git', rota: 'daha' }], ['raporu göster', { tip: 'altSayfa', alt: 'rapor' }], ['profilimi aç', { tip: 'altSayfa', alt: 'profil' }],
    ['su ayarlarını aç', { tip: 'altSayfa', alt: 'su' }], ['tema ayarlarını göster', { tip: 'altSayfa', alt: 'gorunum' }], ['yedek al', { tip: 'yedek' }],
    ['hatırlatmalar sayfasını aç', { tip: 'hatirlatma' }], ['tartı ekranını aç', { tip: 'tarti' }]];
  for (const [q, e] of B) {
    const c = sor(q);
    assert.equal(c.w, null, q);
    assert.ok(altKume(c.eylemler[0], e), `${q}: ${JSON.stringify(c.eylemler)}`);
  }
  // Hareket azaltma: uygulamada ayar yok; dürüstçe söyler ve Görünüm'e götürür, veri yazmaz
  const h = sor('hareket azaltmayı aç');
  assert.equal(h.w, null);
  assert.match(h.metin, /telefonundaki/);
  assert.equal(h.eylemler[0].alt, 'gorunum');
});

test('toplu sorgular veriden okunur: haftalık su, son tartı, geçen haftanın ortalaması', () => {
  const simdi = new Date('2026-12-10T12:00:00'); // perşembe; hafta pazartesi 7 Aralık'ta başlar
  kur((s) => {
    s.profil.bardak = 250;
    for (const a of Object.keys(s.gunler)) s.gunler[a].su = 0;
    const g = (a) => (s.gunler[a] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
    g('2026-12-07').su = 1000; g('2026-12-09').su = 1500; g('2026-12-10').su = 500; g('2026-12-06').su = 2000; g('2026-11-30').su = 750;
    s.tarti = [{ t: '2026-11-30', kg: 100 }, { t: '2026-12-02', kg: 99 }, { t: '2026-12-06', kg: 98 }, { t: '2026-12-08', kg: 97.4 }];
  });
  const c = (q) => { const x = M.cevapla(q, store.get(), {}, { simdi }); return { ...x, metin: x.metin.replace(/[ ⁠]/g, ' ') }; };
  assert.match(c('bu hafta kaç bardak su içtim').metin, /toplam 3 L su içtin; bu yaklaşık 12 bardak/);
  assert.match(c('bu hafta kaç bardak su içtim').metin, /3 gün su yazdın/);
  assert.match(c('geçen hafta kaç litre su içtim').metin, /toplam 2,8 L su içtin; bu yaklaşık 11 bardak/);
  assert.match(c('en son ne zaman tartıldım').metin, /En son 2 gün önce tartıldın: 97,4 kg/);
  assert.match(c('geçen haftaki ortalamam').metin.replace(/ /g, ' '), /3 tartıdan ortalaman 99,0 kg/);
  kur((s) => { s.tarti = []; });
  assert.match(sor('en son ne zaman tartıldım').metin, /hiç tartı yazmadın/);
});

test('yeni kart tipi kart listesinde, modül sw.js önbelleğinde ve ad metinlere gömülü değil', async () => {
  const { readFile } = await import('node:fs/promises');
  const kart = await readFile(new URL('../js/mebraKart.js', import.meta.url), 'utf8');
  assert.match(kart, /Object\.assign\(KARTLAR, \{ eylemOnay: wEylemOnay \}\)/);
  assert.match(await readFile(new URL('../sw.js', import.meta.url), 'utf8'), /'\.\/js\/mebraEylem\.js'/);
  const kod = await readFile(new URL('../js/mebraEylem.js', import.meta.url), 'utf8');
  assert.ok(!kod.replace(/^\s*\/\/.*$/gm, '').includes(M.ASISTAN_ADI));
});
