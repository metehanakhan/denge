// "Neler yeni" (1.15.0 §2.8; 1.20.2'de yenilendi, kullanıcı: "yenilikler ekranı güzel karşılasın"): uygulama yeni sürümle ilk
// açıldığında tek karşılama ekranı, bir kez; tek düğmeyle kapanır. Sonradan Araçlar > Hakkında > Neler yeni.
// Sürüm notları tek yerde: SURUM_NOTLARI (sürüm → maddeler). Madde: { simge (js/simgeler.js adı; asistan için onun yerine kure: true), baslik, metin }.
//  - bekliyor: 'dal ya da iş' yazılı madde EKRANDA GÖRÜNMEZ: işi henüz bu sürümde değil. İş birleşince yalnız bu alan silinir;
//    girmezse madde satırıyla çıkarılır. Ekrana giren her cümle sürümdeki gerçek işe dayanır.
//  - Sıra önemdir: görünür maddelerin ilk NOT_EN_COK tanesi çizilir.
// Kural: başlık + metin toplamı (ekran adı dahil) ≤ NOT_KELIME kelime, sade koç dili; her sayının yanında birimi.
// Tembel yüklenir (app.js, açılıştan biraz sonra). Gösterim kuralları (nelerYeniKarar):
//  - Gösterilen son sürüm store'da: s.gorulenSurum. Ekran açılırken yazılır; kapatılsa da kendiliğinden bir daha çıkmaz.
//  - Kurulumu yeni bitiren (js/views/kurulum.js) ya da yedekten geri yükleyen (store.iceAktar) bu sürümle tanışmış sayılır.
//  - Atlanan sürümlerden yalnız en yenisinin notu gösterilir; yeni sürümün notu yoksa sessizce "görüldü" yazılır.
//  - Ertelenir (bir sonraki açılışa; hiçbir şey yazılmaz): kurulum bitmemişse, Bugün tanıtım turu henüz görülmemişse
//    (hoş geldin hikâyesi aranmaz: turu o hikâyeden önce görmüş eski kullanıcıda hiç yazılmamış olabilir), açık bir
//    alt sayfa ya da pencere varsa, açılış Bugün dışında bir ekransa, APK soğuk başlatmada simge kısayoluyla açıldıysa
//    (kısayol işleyicisi açık pencerede kısayolu yok sayar: js/kisayol.js).
import { SURUM, surumKarsilastir } from './surum.js';

export const NOT_KELIME = 40;
export const NELER_YENI_AD = 'Neler yeni';

export const NOT_EN_COK = 5;

export const SURUM_NOTLARI = {
  '1.15.0': [
    { simge: 'takvimOnay', baslik: 'Daha kısa kurulum', metin: 'Koçun ilk günlerde günde bir soruyla seni tanır.' },
    { simge: 'ogun', baslik: 'Öğün 10 saniyede', metin: 'Sık yediğini tek dokunuşla ekle ya da kaloriyi doğrudan yaz.' },
    { simge: 'telefon', baslik: 'Sesle yaz', metin: "Android'de yemeği söyle, yazıya dönsün." },
  ],
  '1.20.0': [
    { simge: 'paket', baslik: 'Raflarda 5 bin ürün', metin: 'İçindekileri, katkıları ve alerjenleri gör.' },
    { kure: true, baslik: 'Mebran daha bilgili', metin: 'Sohbetle haftalık menü kurar, ekranı gezdirir.' },
    { simge: 'yaprak', baslik: 'Tabağın dengesi', metin: 'Öğünün yarısı sebze mi, tek bakışta gör.' },
  ],
  '1.20.1': [
    { simge: 'paket', baslik: 'Market ürünleri ayrı', metin: 'Raf raf gez, fotoğrafıyla seç.' },
    { simge: 'ogun', baslik: 'Hazır menüler', metin: 'Tek dokunuşla bütün öğünü ekle.' },
    { simge: 'modlar', baslik: 'Akıllı süzgeçler', metin: 'Yüksek protein, lifli, az şekerli ürünleri bul.' },
  ],
  '1.20.2': [
    { simge: 'gorunum', baslik: 'Yepyeni görünüm', metin: 'Bütün ekranlar yeniden çizildi.' },
    { simge: 'yildiz', baslik: 'Üç yeni özellik', metin: 'Türkiye turu, Bahçem, ay hikâyesi.' },
    { simge: 'saat', baslik: 'Saatini bağla', metin: 'Android uygulamasında.' },
    { simge: 'spor', baslik: 'Canlı antrenman', metin: 'Hareketi izle, çalışan kası gör.' },
    { kure: true, baslik: 'Mebran internetsiz', metin: 'Bağlantın yokken de yanıtlar.' },
    { simge: 'tencere', baslik: 'Tarifli menüler', metin: 'Malzemesi ve yapılışı içinde.' },
    { simge: 'kilo', baslik: 'Kolay kayıt', metin: 'Kilonu, uykunu kaydırarak gir.' },
    { simge: 'widget', baslik: 'Yeni widget’lar', metin: 'Kalorin ana ekranında.' },
    { simge: 'paket', baslik: 'Yeni ürün görselleri', metin: 'Markasız ve sade.' },
    { simge: 'yaprak', baslik: 'Denetlenen besin değerleri', metin: 'Tahmini olanlar işaretli.' },
    { simge: 'grafik', baslik: 'Daha net grafikler', metin: 'Dokun, o günü gör.' },
    { simge: 'ogun', baslik: 'Tek satırda öğün', metin: '“2 yumurta, 1 simit” yaz, ekle.' },
    { simge: 'takvimOnay', baslik: 'Kayıt takvimi', metin: 'Son 12 haftan tek bakışta.' },
  ],
  '1.20.3': [
    { simge: 'konum', baslik: 'Gezilen Türkiye haritası', metin: 'İle dokun, hikâyesini izle.' },
    { simge: 'yildiz', baslik: 'Yeni pasaport', metin: 'Sayfaları çevir, şehrini bul.' },
    { simge: 'kartlar', baslik: 'Yeni bilgi kartları', metin: 'Çizimler ve anlatımlar yenilendi.' },
    { kure: true, baslik: 'Mebran’ın yeni açılışı', metin: 'Suyunu oradan da ekle.' },
    { simge: 'yaprak', baslik: 'Canlanan Bahçem', metin: 'Bitkilerin evre evre büyür.' },
  ],
  '1.20.4': [
    { simge: 'uyku', baslik: 'Sağlık ve Uyku', metin: 'Saatinin verileri tek ekranda.' },
    { simge: 'aski', baslik: 'Bedenim', metin: 'Markaya göre bedenini bul.' },
    { simge: 'adim', baslik: 'Yeni Adım ekranı', metin: 'Saatin yoksa telefonun sayar.' },
    { simge: 'konum', baslik: 'Kendi Türkiye turun', metin: 'Başlangıcını ve yolunu seç.' },
    { kure: true, baslik: 'Mebran uygulamayı biliyor', metin: 'Sor, yerini göstersin.' },
  ],
  '1.20.5': [
    { simge: 'profil', baslik: 'Google ile hesap', metin: 'Kayıtların, istersen hesabında.' },
    { simge: 'olcu', baslik: 'Ölçülerin modelde', metin: 'Rehberi izle, değişimini gör.' },
    { simge: 'hiz', baslik: 'Hızını seç', metin: 'Kalorini ve varış ayını gör.' },
    { simge: 'konum', baslik: 'Dağlar ve göller', metin: 'Türkiye haritasında yerli yerinde.' },
    { kure: true, baslik: 'Mebran’la sohbet', metin: 'Günlük konuşmayı da öğrendi.' },
  ],
  '1.20.6': [
    { simge: 'ogun', baslik: 'Yemeklerin yeni yüzü', metin: 'Resimler ve adlar yenilendi.' },
    { simge: 'tencere', baslik: 'Kahvaltı, fırın, meze', metin: 'Beğendililer de menüde.' },
    { simge: 'haftalik', baslik: 'Hazır menüler', metin: 'Şefin menüleriyle sofranı seç.' },
    { kure: true, baslik: 'Gününü tek cümlede yaz', metin: 'Mebran resimli kartta öğünlere ayırır.' },
    { kure: true, baslik: 'Mebran’la uzun sohbet', metin: 'Önceki sorunu hesaba katar.' },
  ],
};
// Ekrana çizilecek maddeler: bekleyen iş yazılmaz, ilk NOT_EN_COK
export const gorunenMaddeler = (maddeler = []) => maddeler.filter((m) => !m.bekliyor).slice(0, NOT_EN_COK);

export const kelimeSay = (t) => (String(t).match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu) || []).length;
export const notKelime = (maddeler, ad = NELER_YENI_AD) => kelimeSay(ad) + maddeler.reduce((a, m) => a + kelimeSay(m.baslik) + kelimeSay(m.metin), 0);

// (gorulen, surum] aralığındaki en yeni not; yoksa null
export function nelerYeniNotu(gorulen, surum = SURUM, notlar = SURUM_NOTLARI) {
  const aday = Object.keys(notlar)
    .filter((v) => surumKarsilastir(v, gorulen || '0') > 0 && surumKarsilastir(v, surum) <= 0 && gorunenMaddeler(notlar[v]).length)
    .sort(surumKarsilastir);
  const v = aday.at(-1);
  return v ? { surum: v, maddeler: gorunenMaddeler(notlar[v]) } : null;
}

/**
 * Döner: { durum: 'goster', not } | { durum: 'notYok' } (sessizce görüldü yaz) | { durum: 'goruldu' } |
 *        { durum: 'ertele', neden: 'kurulum'|'tur'|'kisayol'|'pencere'|'rota' }
 */
export function nelerYeniKarar(s, { surum = SURUM, notlar = SURUM_NOTLARI, acikPencere = false, kisayol = false, rota = 'bugun' } = {}) {
  if (!s?.profil?.kurulum) return { durum: 'ertele', neden: 'kurulum' };
  if (s.gorulenSurum && surumKarsilastir(s.gorulenSurum, surum) >= 0) return { durum: 'goruldu' };
  const not = nelerYeniNotu(s.gorulenSurum, surum, notlar);
  if (!not) return { durum: 'notYok' };
  if (!s.tur?.bugun) return { durum: 'ertele', neden: 'tur' };
  if (kisayol) return { durum: 'ertele', neden: 'kisayol' };
  if (acikPencere) return { durum: 'ertele', neden: 'pencere' };
  if (rota !== 'bugun') return { durum: 'ertele', neden: 'rota' };
  return { durum: 'goster', not };
}

// ---------- Karşılama ekranı
// Kurulumdaki "Hoş geldin"in kardeşi: aynı mezura şeridi bir kez açılır, altında sürümün maddeleri ve tek düğme.
export function nelerYeniHtml(not, { ad = '', simgeKutusu, kure, dalga, esc }) {
  return `<div class="ny-ust">${dalga()}
      <h1 class="karsilama">Kiloa yenilendi</h1>
      <p class="ny-alt">${ad ? `Hoş geldin ${esc(ad)}` : `Sürüm ${esc(not.surum)}`}</p></div>
    <ul class="ny-liste">${not.maddeler.map((m, i) => `<li style="--i:${i}">${m.kure ? kure('b') : simgeKutusu(m.simge, 44)}<span><b>${esc(m.baslik)}</b><small>${esc(m.metin)}</small></span></li>`).join('')}</ul>
    <div class="ny-eylem"><button type="button" class="dugme tam" data-kapat>Başla</button></div>`;
}
// Elle de açılır (Hakkında): kurulu sürüme kadarki en yeni not. notlar: testler ve onay görüntüsü için.
export async function nelerYeniAc({ surum = SURUM, notlar = SURUM_NOTLARI, not = nelerYeniNotu(null, surum, notlar) } = {}) {
  if (!not) return null;
  const [{ store }, ui, { simgeKutusu }, { kure }, { dalga }] = await Promise.all([import('./store.js'), import('./ui.js'), import('./simgeler.js'), import('./mebranGiris.js'), import('./views/kurulum.js')]);
  return ui.sayfaAc({ baslik: NELER_YENI_AD, sinif: 'ny-sayfa', icerik: nelerYeniHtml(not, { ad: store.get().profil?.ad, simgeKutusu, kure, dalga, esc: ui.esc }),
    onAc: (sayfa) => sayfa.querySelector('.ny-eylem [data-kapat]').focus({ preventScroll: true }) });
}

// Açılışta bir kez (app.js). kisayolGeldi: APK'da bu açılışta bir simge kısayolu işlendi mi. surum: testler için.
export async function nelerYeniKontrol({ kisayolGeldi = false, surum = SURUM } = {}) {
  const [{ store }, ui] = await Promise.all([import('./store.js'), import('./ui.js')]);
  const karar = () => nelerYeniKarar(store.get(), {
    surum,
    acikPencere: ui.acikKatmanVar() || !!document.querySelector('.hikaye:not(.kapaniyor), .tur-kok, .sayfa-arka'),
    kisayol: kisayolGeldi || location.hash.includes('?'), // parametre (kısayol, bağlantı) henüz işlenmemiş
    rota: location.hash.slice(2).split('?')[0] || 'bugun',
  });
  let k = karar();
  if (k.durum === 'notYok') store.sessiz((s) => { s.gorulenSurum = surum; });
  if (k.durum !== 'goster') return k;
  await Promise.all([import('./simgeler.js'), import('./mebranGiris.js'), import('./views/kurulum.js')]);
  k = karar(); // modüller gelirken başka bir pencere açılmış olabilir
  if (k.durum !== 'goster') return k;
  store.sessiz((s) => { s.gorulenSurum = surum; });
  await nelerYeniAc({ not: k.not });
  return k;
}
