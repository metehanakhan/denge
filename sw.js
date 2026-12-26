// Denge servis çalışanı: uygulama kabuğunu önbelleğe alır, internet olmadan açılmasını sağlar.
// Yeni sürüm yayınlarken SURUM'u artır.
// Manken şeritleri (img/manken/*.webp, ~250 KB) önceden indirilmez: yalnızca gereken 2 varyant, ilk görüntülemede
// aşağıdaki fetch işleyicisiyle önbelleğe girer (çevrimdışıyken de açılır). Yemek fotoğrafları (img/yemek/) da öyle:
// zeminler önceden, her yemeğin fotoğrafı ilk açılışta. Spor klipleri (medya/hareket/) de öyle: ilk izlemede iner, sonra internetsiz.
const SURUM = 'denge-v1.20.6';
const DOSYALAR = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './css/beden.css',
  './css/olcum.css',
  './css/ayar.css',
  './css/uyelik.css',
  './js/bolme.js',
  './js/esitle.js',
  './js/uyelik.js',
  './js/uyelikAyar.js',
  './js/uyelikCizim.js',
  './js/uyelikEkran.js',
  './js/yoneticiEkran.js',
  './css/turkiye.css',
  './css/turkiyeGezinti.css',
  './css/bahce.css',
  './css/hikayem.css',
  './js/hikayem.js',
  './js/hikayemCizim.js',
  './js/hikayemEkran.js',
  './js/katman.js',
  './js/kesif.js',
  './js/bahce.js',
  './js/bahceAgac.js',
  './js/bahceBitki.js',
  './js/bahceCicek.js',
  './js/bahceKatman.js',
  './js/bahceTur.js',
  './js/bahceCizim.js',
  './js/bahceSahne.js',
  './js/bahceEkran.js',
  './js/turkiyeIller.js',
  './js/turkiyeRota.js',
  './js/turkiyeCizim.js',
  './js/turkiyeDurak.js',
  './js/turkiyeDurak1.js',
  './js/turkiyeDurak2.js',
  './js/turkiyeDurak3.js',
  './js/turkiyeDurak4.js',
  './js/turkiyeDurak5.js',
  './js/turkiyeDurak6.js',
  './js/turkiyeDurak7.js',
  './js/turkiyeDurak8.js',
  './js/turkiyeDurak9.js',
  './js/turkiyeFirca.js',
  './js/turkiyeHarita.js',
  './js/turkiyeGol.js',
  './js/turkiyeDag.js',
  './js/turkiyeGezinti.js',
  './js/turkiyeHikaye.js',
  './js/turkiyePasaport.js',
  './js/turkiyeSehirler.js',
  './js/turkiyeEkran.js',
  './js/turkiyeGezi.js',
  './js/turkiyeGeziArac.js',
  './js/turkiyeGeziYer.js',
  './js/turkiyeGeziSimge.js',
  './js/turkiyeGeziDamga.js',
  './js/turkiyeKomsu.js',
  './js/turkiyeTur.js',
  './js/turkiyeSecim.js',
  './js/turkiyeSoz.js',
  './js/turkiyeDavet.js',
  './js/turkiyeKutlama.js',
  './js/turkiyeTanitim.js',
  './js/dunyaKara.js',
  './js/turkiyeGezgin.js',
  './js/turkiyeGeziEkran.js',
  './js/paylas.js',
  './js/guvenliAlan.js',
  './js/cetvel.js',
  './js/olcumModu.js',
  './js/olcumIcerik.js',
  './js/otoYedek.js',
  './js/adimEkran.js',
  './js/hizliEkle.js',
  './js/ses.js',
  './js/kisayol.js',
  './js/surumNotlari.js',
  './js/sorunBildir.js',
  './fonts/onest-latin.woff2',
  './fonts/onest-latin-ext.woff2',
  './fonts/unbounded-600-latin.woff2',
  './fonts/unbounded-600-latin-ext.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './img/tanitim/ayrim.webp',
  './img/tanitim/e-dur.webp',
  './img/tanitim/e-selam.webp',
  './img/tanitim/iller.webp',
  './img/tanitim/istanbul.webp',
  './img/tanitim/k-dur.webp',
  './img/tanitim/k-selam.webp',
  './img/tanitim/ortu.webp',
  './img/kutlama/e-biner.webp',
  './img/kutlama/e-canta.webp',
  './img/kutlama/e-sevinc.webp',
  './img/kutlama/k-biner.webp',
  './img/kutlama/k-canta.webp',
  './img/kutlama/k-sevinc.webp',
  './img/kutlama/madalya-arka.webp',
  './img/kutlama/madalya-don.webp',
  './img/kutlama/madalya.webp',
  './img/kutlama/poster-altin.webp',
  './img/kutlama/poster.webp',
  './img/kutlama/ucak-hava.webp',
  './img/kutlama/ucak-yer.webp',
  './img/dag/agri.webp',
  './img/dag/ala.webp',
  './img/dag/bati.webp',
  './img/dag/cilo.webp',
  './img/dag/dogu.webp',
  './img/dag/erciyes.webp',
  './img/dag/hasan.webp',
  './img/dag/ilgaz.webp',
  './img/dag/kackar.webp',
  './img/dag/munzur.webp',
  './img/dag/orta.webp',
  './img/dag/palandoken.webp',
  './img/dag/suphan.webp',
  './img/dag/uludag.webp',
  './img/gezgin/tabela0.webp',
  './img/gezgin/tabela1.webp',
  './img/gezgin/tabela2.webp',
  './img/gezgin/tabela3.webp',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/favicon-32.png',
  './icons/apple-touch-icon.png',
  './css/iphone.css',
  './css/izin.css',
  './js/iphone.js',
  './js/izin.js',
  './js/izinEkran.js',
  './js/webBildirim.js',
  './js/webPush.js',
  './js/barkodOku.js',
  './js/iphoneSaglik.js',
  './js/takvimHatirlat.js',
  './icons/f6/icon.svg',
  './icons/f6/favicon-32.png',
  './icons/f6/android-yuvarlak.png',
  './icons/mevcut/icon.svg',
  './icons/mevcut/favicon-32.png',
  './icons/mevcut/android-yuvarlak.png',
  './icons/t6/icon.svg',
  './icons/t6/favicon-32.png',
  './icons/t6/android-yuvarlak.png',
  './js/app.js',
  './js/store.js',
  './js/calc.js',
  './js/enerji.js',
  './js/content.js',
  './js/foods.js',
  './js/yemekAd.js',
  './js/paketli.js',
  './js/ui.js',
  './js/charts.js',
  './js/ortak.js',
  './js/oneri.js',
  './js/program.js',
  './js/menuler.js',
  './js/beslenmeKalite.js', './js/uykuTarti.js', // Diyetisyen denetimi: tabak modeli, protein dağılımı, çeşitlilik
  './js/kocKarti.js',
  './js/rozet.js',
  './js/tur.js',
  './js/ilkGun.js',
  './js/karsilama.js', './img/yemek/avokadolu-salata.webp', // karşılama ekranı çevrimdışı ilk açılışta da tam görünsün
  './js/surum.js',
  './js/bildirim.js',
  './js/saglikbag.js',
  './js/hcVeri.js',
  './js/hcEkran.js',
  './js/adimTani.js',
  './js/saatEkran.js',
  './css/elle.css',
  './css/saglik.css',
  './js/saatDurum.js',
  './js/yolSecim.js',
  './js/telefonOner.js',
  './js/saglikGrafik.js',
  './js/uykuGrafik.js',
  './js/uykuOneri.js',
  './js/olcuEk.js',
  './js/saglikPano.js',
  './js/uykuEkran.js',
  './js/olcuEkran.js',
  './js/nasilYap.js',
  './js/dosyaAl.js',
  './js/appleVeri.js',
  './js/appleDosya.js',
  './js/huaweiDosya.js',
  './js/elleCizim.js',
  './js/elleGir.js',
  './js/elleGiris.js',
  './js/elleSaglik.js',
  './js/saatMarka.js',
  './js/saatCizim.js',
  './js/telefonAdim.js',
  './js/hikaye.js',
  './js/hikayeler.js',
  './js/hizKart.js',
  './js/hikayeCizim.js',
  './js/kartSahne.js',
  './js/yonlendir.js',
  './js/ayristir.js',
  './js/simgeler.js',
  './js/tarif.js',
  './js/tanis.js',
  './js/tarifEkran.js',
  './js/antrenman.js',
  './js/antrenmanEkran.js',
  './js/antrenmanOturum.js',
  './js/hareketOynat.js', './js/hareketYer.js',
  './js/hareketAnlatim.js',
  './js/antrenmanKutuphane.js',
  './js/sporEkran.js',
  './js/saglik.js',
  './js/saglikEkran.js',
  './js/foto.js',
  './js/manken.js',
  './img/manken/manken.json',
  // Rozet madalyaları (26 görsel, ~465 KB) önceden iner: rozet internetsizken de kazanılır ve kutlanır
  './img/rozet/adim-hedef-7.webp',
  './img/rozet/adim-yuzbin.webp',
  './img/rozet/antrenman-1.webp',
  './img/rozet/antrenman-12.webp',
  './img/rozet/beden-1.webp',
  './img/rozet/bel-10.webp',
  './img/rozet/bel-5.webp',
  './img/rozet/denge-hafta.webp',
  './img/rozet/gun-100.webp',
  './img/rozet/gun-30.webp',
  './img/rozet/hedef-tamam.webp',
  './img/rozet/hedef-yari.webp',
  './img/rozet/ilk-kg.webp',
  './img/rozet/ilk-tam-gun.webp',
  './img/rozet/kg-10.webp',
  './img/rozet/kg-15.webp',
  './img/rozet/kg-20.webp',
  './img/rozet/kg-25.webp',
  './img/rozet/kg-5.webp',
  './img/rozet/protein-7.webp',
  './img/rozet/seri-30.webp',
  './img/rozet/seri-7.webp',
  './img/rozet/su-7.webp',
  './img/rozet/tarif-5.webp',
  './img/rozet/tur-81.webp',
  './img/rozet/yuzde-10.webp',
  './img/rozet/yuzde-5.webp',
  './js/tarifler.js',
  './js/dersler.js',
  './js/alerjen.js',
  './js/tariflerEk.js',
  './js/menulerEk.js',
  './js/menuEkran.js',
  './js/menuAfis.js',
  './js/disarida.js',
  './js/takas.js',
  './js/koc.js',
  './js/kocEkran.js',
  './js/mod.js',
  './js/modEkran.js',
  './js/beden.js',
  './js/beden-tablolari.js',
  './js/bedenEkran.js',
  './js/bedenTakvim.js',
  './js/bedenTakvimEkran.js',
  './js/giysiOlcu.js',
  './js/bedenAyristir.js',
  './js/bedenEslestir.js',
  './js/pantolonKalip.js',
  './js/bedenUrun.js',
  './js/bedenUrunEkran.js',
  './js/bedenTahmin.js',
  './js/bedenEmin.js',
  './js/bedenHesap.js',
  './js/bedenGorsel.js',
  './js/bedenimEkran.js',
  './js/bedenBulEkran.js',
  './js/asistanAd.js',
  './js/mebra.js',
  './js/mebraTop.js',
  './js/mebraHareket.js',
  './js/mebraKart.js',
  './js/mebranGiris.js',
  './js/ilerlemeSekme.js',
  './js/ilerlemeGrafik.js',
  './js/kayitTakvim.js',
  './js/mebraAnlar.js',
  './js/mebraEkran.js',
  './js/mebraTur.js',
  './js/mebraTurAdim.js',
  './js/mebraAnlat.js',
  './js/mebraGelis.js', // karta geliş ve dönüş biçimleri
  './js/mebraAnlatKonu.js', // Mebran anlatsın: düğme, balon ve konu metinleri
  './js/hareket.js',
  './js/mebraTarif.js',
  './js/mebraMenu.js',
  './js/mebraDisarida.js',
  './js/mebraDers.js',
  './js/mebraOyun.js',
  './js/mebraBilgi.js',
  './js/mebraBilgiEk.js',
  './js/mebraPlan.js',
  './js/mebraPlanBilgi.js', // 118/bilgi
  './js/mebraDiyetisyen.js',
  './js/mebraSozluk.js',
  './js/mebraKisilik.js',
  './js/mebraCanli.js',
  './js/mebraEtkilesim.js',
  './js/mebraEylem.js',
  './js/mebraSorular.js',
  './js/mebraRehber.js',
  './js/mebraSaglik.js', // 118/saglik
  './js/mebraUrun.js', // 17 Aralık: ürün kataloğu (tanıma, değer, karşılaştırma, filtre, takas, ekleme)
  './js/mebraIcerik.js', './js/mebraKatkiSozluk.js', './js/mebraBilgiGunluk.js', './js/mebraSohbet.js', // 120/mebran: ürün içeriği, katkı (E-kodu) ve etiket bilgisi
  './js/mebraSenaryo.js', // 120/mebran: senaryo zincirleri ve birbirine bağlı çipler
  './js/mebraZeka.js', './js/mebraDiyalog.js', './js/mebraUygulama.js', './js/mebraGundelik.js', './js/mebraBaglam.js', './js/mebraYanki.js', './js/mebraHuzun.js',
 './js/mebraDevam.js', './js/mebraAdlar.js', './js/yalinAd.js', './js/gunKaydi.js', './js/mebraGunKart.js', './js/mebraSayim.js', './js/mebraSayimKart.js', './js/mebraDevamSoz.js', './js/mebraDevamEk.js', './js/mebraKonu.js', './js/mebraSabitSoz.js', './js/mebraKalip.js', './js/mebraKendi.js', './js/mebraKendiSoru.js', './js/mebraBen.js', './js/mebraHediye.js', './js/mebraBanka.js', './js/mebraSpor.js', './js/mebraEspri.js', './js/mebraGuvenlik.js', './js/mebraAcik.js', './js/mebraAcil.js', './js/mebraYonet.js', './js/mebraGunluk.js', './js/mebraMutfak.js', './js/mebraKutu.js', './js/mebraKutuSec.js', './js/mebraKutuGorsel.js', './js/mebraIcecek.js', './js/mebraOgut.js', './js/mebraSaat.js', './js/mebraDanisma.js', './js/mebraUretec.js', './js/mebraKomut.js', './js/mebraHesap.js', './js/zeka/model.bin', './js/zeka/bilgi.json', './js/zeka/uygulama.bin', './js/zeka/uygulama.json', './js/zeka/gundelik.bin', './js/zeka/konu.json', './js/zeka/gundelik.json', // eğitilmiş anlama modeli, bilgi bankası ve sohbetten yönetim
  './js/yemekOnbellek.js',
  './js/bedenSohbet.js',
  './js/rapor.js',
  './js/raporEkran.js',
  './js/haftalikEkran.js',
  './js/planEkran.js',
  './js/plan.js',
  './js/views/plan.js',
  './js/fotoEkran.js',
  './privacypolicy.html',
  './js/sayfalar.js',
  './js/yedekSifre.js', // 1.20.2: parolalı yedek
  './js/yemekSec.js',
  './js/katalogEkran.js',
  './js/ambalaj.js',
  './js/katalogAgac.js',
  './js/katalogRaf.js',
  './js/urunIcerik.js',
  './js/urunDetay.js',
  './js/besinKaynak.js',
  './js/katkiSozlugu.js',
  './js/fotoKaynak.js',
  './js/yapayGorsel.js',
  './js/yemekGorsel.js',
  './js/yemekTarifleri.js',
  './js/besinAyrinti.js',
  './js/yaptim.js',
  './js/views/bugun.js',
  './js/views/ogunler.js',
  './js/views/vucut.js',
  './js/views/ilerleme.js',
  './js/views/daha.js',
  './js/views/kurulum.js',
  './js/demo.js', // 1.20: "Örnek veriyle dene" çevrimdışı da açılsın
];

// Bilgi kartlarının sahneleri (img/kart, ~2 MB): kurulumu bekletmez; uygulama açıldıktan sonra arka planda kalıcı önbelleğe
// iner, böylece hiç bakılmamış kart da internetsiz açılır. Liste tools/kart/dizin.py'den.
const KARTLAR = [/*kart*/
  'akilli-saat', 'ayakkabi', 'baklava-iki', 'bank', 'barkod', 'butce-tabak', 'calar-saat', 'cay-bir',
  'cay-iki', 'denge-tas', 'dinlen-e', 'dinlen-k', 'doktor', 'doner-iki', 'doydum-e', 'doydum-k',
  'ekipman', 'ekmek-dilim', 'ekmek-iki', 'ekmek-sepeti', 'ekmek-tabak', 'el-avuc-e', 'el-avuc-k', 'el-basparmak-e',
  'el-basparmak-k', 'el-dolu-e', 'el-dolu-k', 'el-yumruk-e', 'el-yumruk-k', 'etiket-ekmek', 'filizler', 'foto-hizala-e',
  'foto-hizala-k', 'foto-poz-e', 'foto-poz-k', 'gece-mutfak', 'gomlek-olcu', 'grafik-ayak', 'grafik-defter', 'grafik-filiz',
  'grafik-mezura', 'hafta-sonu', 'hazirlik-kap', 'hedef', 'hosgeldin', 'icecek-sade', 'icecek-sekerli', 'icecek-yerine',
  'icecek-yok', 'iftar', 'iki-tabak', 'insan-boy-e', 'insan-boy-k', 'insan-enerji-e', 'insan-enerji-k', 'insan-olcu-e',
  'insan-olcu-k', 'izgara', 'kahvalti', 'kapi-atistir', 'karb-uclu', 'kas-e', 'kas-k', 'kavanozlar',
  'kcal-uclu', 'kilit', 'kiyafet', 'kot-kemer', 'kronometre', 'laptop', 'lif-dortlu', 'makro-uclu',
  'mezura', 'mikrofon', 'mutfak-tartisi', 'nabiz-e', 'nabiz-k', 'notlar', 'once-salata', 'oruc-tabak',
  'pano', 'porsiyon-iki', 'protein-ogun', 'protein-uclu', 'rakam-uclu', 'saat-21', 'saat-telefon', 'sabah-kahvaltisi',
  'sabah-yatak', 'seker-yigin', 'sise', 'su-bardak', 'su-bekle', 'su-gunu', 'su-iki', 'su-tabak',
  'su-tutma', 'tabak-kurali', 'tabak-telefon', 'tahlil', 'takvim', 'tansiyon-e', 'tansiyon-k', 'tarti',
  'tarti-mezura', 'tarti-zemin', 'telefon', 'telefon-mutfak', 'telefon-saglik', 'terazi', 'tuz-gizli', 'tuz-kasik',
  'uyku-e', 'uyku-k', 'yag-kasik', 'yag-olcu', 'yag-tencere', 'yogunluk-uclu', 'yol-dag', 'yol-plato',
  'yuruyus-e', 'yuruyus-k',
/*kart-son*/];
let kartIndi = null;
const kartlariIndir = async () => {
  const c = await caches.open(YEMEK), var_ = new Set((await c.keys()).map((r) => new URL(r.url).pathname.split('/img/kart/')[1]).filter(Boolean));
  const eksik = KARTLAR.filter((ad) => !var_.has(`${ad}.webp`));
  while (eksik.length) await Promise.all(eksik.splice(0, 4).map((ad) => c.add(`./img/kart/${ad}.webp`)));
};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((anahtarlar) => Promise.all(anahtarlar.filter((k) => k.startsWith('denge-') && k !== SURUM).map((k) => caches.delete(k))))
      // 1202/gorsel: çıkarılan ürün fotoğrafları (img/urun/<barkod>.webp, secim/) telefondaki kalıcı önbellekte de kalmasın
      .then(() => caches.open(YEMEK)).then((c) => c.keys().then((l) => Promise.all(l.filter((r) => /\/img\/urun\/(?!tur\/)/.test(r.url)).map((r) => c.delete(r))))).catch(() => {})
      .then(() => caches.open(MEDYA)).then((c) => c.keys().then((l) => Promise.all(l.filter((r) => r.url.includes('/medya/beden/') || (r.url.includes('/medya/hareket/') && new URL(r.url).search !== HAREKET)).map((r) => c.delete(r))))).catch(() => {})
      .then(() => self.clients.claim()),
  );
});

// Spor ve ölçü rehberi klipleri (medya/hareket, medya/rehber) ayrı, kalıcı önbellekte: DOSYALAR'da değil, ilk yükü
// şişirmez; her klip ilk açıldığında iner, sonra internetsiz oynar ve uygulama güncellenince yeniden inmez.
const MEDYA = 'kiloa-medya-1';
// Spor klipleri değişince artar (js/hareketOynat.js MEDYA_SURUM ile aynı): telefondaki eskiler silinir, yenisi ilk izlemede iner
const HAREKET = '?v=2';
// 1.16.3: yemek fotoğrafları da kalıcı önbellekte (js/yemekOnbellek.js); önce önbellek, arka planda yenilenir (aynı adla
// değişen fotoğraf bir sonraki açılışta gelir). Sürüm güncellemesinde silinmez.
const YEMEK = 'kiloa-yemek-1';
// Yemek resimleri aynı adla yenilenince artar (1.20.6: 144 resim). Bundan önce saklanmış resim eski sayılır: internet varsa
// yenisi gösterilir ve saklanır, yoksa eldeki kalır. Böylece yeni ad eski resmin yanında görünmez.
const RESIM_YENI = Date.parse('2026-12-26T06:00:00Z');
const resimTaze = (r) => Date.parse(r.headers.get('date') || '') >= RESIM_YENI;

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Open Food Facts vb. doğrudan ağa
  // iPhone takvim hatırlatması (js/takvimHatirlat.js): Takvim yalnız gerçek adresten gelen .ics dosyasını açar. Dosyayı sunucu
  // değil burası üretir; içerik adresin sorgusunda, ağa hiç çıkmaz.
  if (url.pathname.endsWith('/kiloa-hatirlatma.ics')) {
    e.respondWith(new Response(url.searchParams.get('v') || '', { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="kiloa-hatirlatma.ics"' } }));
    return;
  }
  // 3B klipler (R6): ilk açılışta indirilmez; açılınca bir kez tamamı alınıp önbelleğe yazılır, parça (Range) istekleri
  // önbellekten 206 ile karşılanır (206 yanıtı önbelleğe yazılamaz).
  if (url.pathname.includes('/medya/')) {
    // İlk izlemede tamamı alınır, sonra internetsiz; video parça (Range) istekleri 206 ile karşılanır
    e.respondWith(caches.open(MEDYA).then((c) => (/\.(mp4|webm)$/.test(url.pathname) ? videoYanit(e.request, c)
      : c.match(e.request.url).then((v) => v || fetch(e.request).then((r) => { if (r.ok) c.put(e.request.url, r.clone()); return r; })))).catch(() => fetch(e.request)));
    return;
  }
  // Paketli ürünlerin ortak tür görselleri (img/urun/tur/) da aynı kalıcı önbellekte; önceden indirilmez, ilk görüldüğünde girer
  if (!kartIndi) e.waitUntil(kartIndi = kartlariIndir().catch(() => { kartIndi = null; })); // ağ yoksa sonraki istekte yeniden
  if (url.pathname.includes('/img/kart/') || url.pathname.includes('/img/yemek/') || url.pathname.includes('/img/menu/') || url.pathname.includes('/img/tarif/') || url.pathname.includes('/img/urun/') || url.pathname.includes('/img/uretim/') || url.pathname.includes('/img/kategori/') || url.pathname.includes('/img/giyim/') || url.pathname.includes('/img/gezgin/')) {
    e.respondWith(caches.open(YEMEK).then(async (c) => {
      const v = await c.match(e.request, { ignoreSearch: true });
      const ag = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => v);
      if (v && resimTaze(v)) { e.waitUntil(ag.catch(() => {})); return v; }
      return ag;
    }).catch(() => fetch(e.request)));
    return;
  }
  if (/\.(mp4|webm)$/.test(url.pathname)) {
    e.respondWith(caches.open(SURUM).then((c) => videoYanit(e.request, c)).catch(() => fetch(e.request)));
    return;
  }
  // Önce önbellek, arka planda güncelle (stale-while-revalidate).
  e.respondWith(
    caches.open(SURUM).then(async (c) => {
      const onbellek = await c.match(e.request, { ignoreSearch: true });
      const ag = fetch(e.request).then((r) => {
        if (r.ok) c.put(e.request, r.clone());
        return r;
      }).catch(() => onbellek || (e.request.mode === 'navigate' ? c.match('./index.html') : undefined));
      return onbellek || ag;
    }),
  );
});

async function videoYanit(istek, c) {
  let tam = await c.match(istek.url);
  if (!tam) {
    const r = await fetch(istek.url);
    if (!r.ok) return r;
    await c.put(istek.url, r.clone());
    tam = r;
  }
  const aralik = istek.headers.get('range');
  if (!aralik) return tam;
  const veri = await tam.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(aralik);
  const bas = m && m[1] ? +m[1] : 0;
  const son = m && m[2] ? Math.min(+m[2], veri.size - 1) : veri.size - 1;
  return new Response(veri.slice(bas, son + 1), {
    status: 206,
    headers: { 'Content-Type': tam.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${bas}-${son}/${veri.size}`, 'Content-Length': String(son - bas + 1), 'Accept-Ranges': 'bytes' },
  });
}

// ---------- Bildirim ----------
// Boş gelen bildirimin yazısı telefondaki plandan kurulur (js/webPush.js planSakla); sunucu ne yazdığını bilmez. iPhone görünmeyen
// bildirimi yasakladığı için plan bulunamazsa da kısa bir satır gösterilir.
const PLAN = 'kiloa-plan';
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    const l = await caches.open(PLAN).then((c) => c.match('./_kiloa-plan')).then((r) => (r ? r.json() : [])).catch(() => []);
    const simdi = Date.now(), b = l.filter((x) => Math.abs(x.z - simdi) < 45 * 60000).sort((x, y) => Math.abs(x.z - simdi) - Math.abs(y.z - simdi))[0];
    await self.registration.showNotification(b?.b || 'Kiloa', { body: b?.m || 'Bugünkü kaydın seni bekliyor.', tag: 'kiloa-hatirlatma', icon: './icons/f6/icon-192.png', data: { rota: b?.r || 'bugun' } });
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const rota = e.notification.data?.rota || 'bugun';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (l) => {
    const p = l.find((x) => 'focus' in x);
    if (!p) return self.clients.openWindow(`./#/${rota}`);
    p.postMessage({ kiloaRota: rota });
    return p.focus();
  }));
});
