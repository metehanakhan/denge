// Üyelik metinleri: aydınlatma, açık rıza, kayıt satırı, silindi ekranı (25 Aralık 2026). Çizim js/uyelikCizim.js, ayarlar js/uyelikAyar.js.
// Metin kanuna ve KVKK tebliğine göre denetlendi; hukuki görüş değildir. Yanlış bilgi yasak: uygulama değişirse cümle de değişir.
// Karşılanmayan iki şey metinde saklanmaz: sorumlunun adı yazmıyor (uygulama sahibinin kararı), Supabase ile standart sözleşme yok.
// Anlamı değişirse js/uyelikAyar.js ONAY_METNI artar, onay yeniden istenir. Hiçbir yere "KVKK'ya uygundur" yazılmaz.
import { EPOSTA_ACIK, EPOSTA_HIZMETI, SORUMLU, YEDEK_GUN } from './uyelikAyar.js';
import { esc, ikon } from './ui.js';
import { simgeKutusu } from './simgeler.js';

export const TARIH = '25 Aralık 2026';

export const KAYIT_SATIRI = 'Hesabın Avrupa’daki bir sunucuda açılır. Önce <button type="button" class="metin-dugme" data-uy="aydinlatma">aydınlatma metnini</button> okuyabilirsin.';

const HEPSI = [
  ['kilo', 'Bedenin', 'Kilon, boyun, ölçülerin, yaşın, cinsiyetin ve hedefin'],
  ['ogun', 'Günlerin', 'Öğünlerin, suyun, sporun, adımın ve uykun'],
  ['kalp', 'Sağlığın', 'Tansiyonun, nabzın ve tahlil sonuçların; hastalık, ilaç, hamilelik ve yeme bozukluğu cevapların'],
  ['profil', 'Tercihlerin', 'Mebran’a söylediğin tercihler ve alışkanlıklar'],
];

// ---------- Açık rıza metni (ayrı ekran) ----------
export const RIZA = {
  ust: 'Açık rıza metni',
  baslik: 'Kayıtların hesabında saklansın mı?',
  neden: 'Telefonun değişse de kaldığın yerden sürersin.',
  oku: 'Bilgilerinin nasıl işlendiği <button type="button" class="metin-dugme" data-uy="aydinlatma">aydınlatma metninde</button> yazıyor.',
  giden: HEPSI.map(([s, , a]) => [s, a]),
  risk: 'Sunucu Avrupa’da, işleten Supabase yabancı bir şirket. Kişisel Verileri Koruma Kurulu bu ülkeler için yeterli koruma kararı vermedi. Bir sorunda hakkını orada aramak Türkiye’dekinden zor olabilir, Supabase’in destek ekibi başka ülkelerden de erişebilir.',
  kalan: 'Fotoğrafların, Mebran’la konuşmaların, oruç ve Ramazan kayıtların telefonundan çıkmaz.',
  kutular: [
    'Yukarıdaki sağlık ve beden bilgilerimin, yalnız hesabımda saklanıp bana geri getirilmesi için işlenmesine açık rıza veriyorum.',
    'Bu bilgilerin, yazan riskleri bilerek, yurt dışındaki sunucuya aktarılmasına açık rıza veriyorum.',
  ],
  dugme: 'Onayla ve devam et',
  hayir: 'Şimdilik telefonumda kalsın',
  son: `Onay vermezsen kayıtların telefonunda kalır, Kiloa aynen çalışır. Onayını Hesabım’dan dilediğin an geri alırsın: sunucudaki kopya hemen, yedekler ${YEDEK_GUN} gün içinde silinir.`,
};

// ---------- Aydınlatma metni ----------
const bos = (v, ad) => (v ? esc(v) : `<mark class="uy-bos">${ad}</mark>`);
const maddeler = (l) => `<div class="uy-liste">${l.map(([s, b, a]) => `<div>${simgeKutusu(s, 34)}<span><b>${b}</b>${a ? `<small>${a}</small>` : ''}</span></div>`).join('')}</div>`;
const sebep = (l) => `<dl>${l.map(([b, a, m]) => `<div><dt>${b}</dt><dd>${a}</dd><dd class="md">${m}</dd></div>`).join('')}</dl>`;
export const GIRIS = ['Bilgilerin nerede, kimde?', 'Kayıtların şifreli bir yoldan hesabına gider. Reklama gitmez, satılmaz. Dilediğin gün silersin.'];
export const AYDINLATMA = (k = SORUMLU) => [
  ['Bilgilerinden kim sorumlu?', `<p>${k.ad ? `Kiloa’yı <b>${esc(k.ad)}</b> geliştirir ve yürütür. Yasadaki adıyla veri sorumlusu odur.` : 'Kiloa’yı geliştiren ve yürüten kişi sorumlu. Yasadaki adı veri sorumlusu.'}</p><p>Ona buradan ulaşırsın: <b>${bos(k.eposta, 'iletişim e-postası')}</b></p>`],
  ['Neleri saklıyoruz?', `${maddeler([['profil', 'Hesabın', `Adın, e-posta adresin, ${EPOSTA_ACIK ? 'şifrenin okunamayan hâli, ' : ''}kaydolduğun ve son kullandığın gün`], ['gizlilik', 'Girişlerin', 'Giriş saatin, IP adresin ve cihaz bilgin'], ...HEPSI, ['zil', 'Hatırlatmaların', '“Kapalıyken de gelsin”i açarsan telefonunun bildirim adresi ve hatırlatma saatlerin']])}
    <p class="uy-kalan">${ikon('kilit', 'k')}<span>Fotoğrafların, Mebran’la konuşmaların, oruç ve Ramazan kayıtların telefonundan çıkmaz.</span></p>`],
  ['Neden ve neye dayanarak?', `<p>Reklam için kullanmayız, kimseye satmayız. Bilgilerin yalnız şu işler için işlenir:</p>
    ${sebep([
    ['Hesabını açmak', `Adın ve e-postanla hesabını ${EPOSTA_ACIK ? 'yürütür, kod yollarız' : 'yürütürüz'}.`, 'Üyelik sözleşmesi, KVKK madde 5/2-c'],
    ['Hesabını korumak', 'Giriş kayıtlarınla başkasının girmesini önleriz.', 'Meşru menfaat, KVKK madde 5/2-f'],
    ['Üyeleri görmek', 'Kiloa’yı yürüten kişi yönetici ekranında adını, e-postanı, cinsiyetini, kaydolduğun ve son kullandığın günü görür. Kilon, öğünün ve sağlık bilgin orada görünmez.', 'Meşru menfaat, KVKK madde 5/2-f'],
    ['Kayıtlarını saklamak', 'Beden, gün, sağlık ve tercih kayıtlarını yeni telefonuna geri getiririz. Onay vermezsen telefonunda kalır.', 'Açık rızan, KVKK madde 6/3-a'],
    ['Onayını gösterebilmek', 'Hangi metne ne zaman onay verdiğini, ne zaman geri aldığını ya da sildiğini tutarız.', 'Bir hakkın korunması, KVKK madde 5/2-e'],
  ])}`],
  ['Bize nasıl geliyor?', `<p>Uygulamaya sen yazarsın ya da izin verdiğin saat ve telefon ölçer. ${EPOSTA_ACIK ? 'Google ile girersen adını' : 'Adını'} ve e-postanı Google iletir. Hepsi elektronik ortamda, otomatik yolla gelir.</p>`],
  ['Kimlere gidiyor?', `${maddeler([['depo', 'Supabase, yurt dışı', 'Hesabının ve kayıtlarının durduğu sunucuyu işletir. Sunucu Avrupa’da.'], ['gizlilik', 'Google, yurt dışı', `${EPOSTA_ACIK ? 'Yalnız Google ile girersen, sen' : 'Sen'} olduğunu doğrulamak için. Kayıtların ona gitmez.`], ...(EPOSTA_ACIK ? [['eposta', `${EPOSTA_HIZMETI ? esc(EPOSTA_HIZMETI) : 'E-posta hizmeti'}, yurt dışı`, 'Kayıt kodunu ve şifre yenileme bağlantısını taşır, yalnız adresini ve bu iletiyi görür.']] : []), ['zil', 'Bildirim hizmetleri, yurt dışı', 'Kapalıyken bildirimi Apple, Google, Mozilla ya da Microsoft ulaştırır. Bildirim boş gider, yazısını telefonun kurar.']])}
    <p>Yasa zorunlu kılarsa yetkili kuruma da verilir. Öteki kullanıcılar seni ve kayıtlarını göremez.</p>`],
  ['Yurt dışında olması ne demek?', `<p>Hesap açtığında adın ve e-postan, onay verirsen kayıtların da Avrupa’daki sunucuya gider. Bunu bilerek karar ver:</p><ul><li>Kişisel Verileri Koruma Kurulu bu ülkeler için yeterli koruma kararı vermedi.</li><li>Supabase ile Kurulun standart sözleşmesi imzalanmadı.</li><li>Orada başka yasalar geçer, hakkını aramak Türkiye’dekinden zor olabilir.</li><li>Supabase’in destek ekibi başka ülkelerden de erişebilir.</li></ul><p>İstemezsen Kiloa’yı hesapsız kullan, her şey telefonunda kalır.</p>`],
  ['Ne kadar kalıyor?', `<ul><li><b>Hesabın ve kayıtların:</b> hesabın durdukça.</li><li><b>Hesabımı sil</b> deyince ya da saklamayı kapatınca kayıtların sunucudan hemen, yedeklerden en geç ${YEDEK_GUN} gün içinde çıkar.</li><li><b>Giriş kayıtların:</b> en çok bir yıl. Hesabını silince bizdekiler hemen silinir, Supabase’in kendi sistem kayıtlarında en çok bir yıl kalabilir.</li><li><b>Onay ve silme kaydın:</b> hesabını sildikten sonra 3 yıl. İçinde adın ve e-postan yoktur; üye numaran, tarihler ve metnin sürümü durur.</li><li><b>Bildirim adresin ve saatlerin:</b> kapatınca hemen, Kiloa’yı 30 gün açmazsan kendiliğinden silinir. Hesabına bağlı değildir; hesabını silmek bunu kapatmaz, Hatırlatmalar’dan kapatırsın.</li></ul>`],
  ['Hakların', `<p>KVKK madde 11’deki haklarını kullanabilirsin: bilgilerini öğrenebilir, düzelttirebilir, sildirebilir, zararın varsa giderilmesini isteyebilirsin. Onayını <b>Hesabım</b> ekranından hemen geri alır, kayıtlarını oradan indirirsin.</p><p>Başka bir isteğin için kayıtlı e-postandan <b>${bos(k.eposta, 'iletişim e-postası')}</b> adresine yaz. En geç 30 gün içinde ücretsiz cevap veririz. Cevap yetmezse 30 gün içinde, en geç başvurundan 60 gün sonrasına kadar Kişisel Verileri Koruma Kuruluna şikâyet edebilirsin.</p><p>Bilgilerin izinsiz birinin eline geçerse sana ve Kurula haber veririz. Kiloa 18 yaş ve üstü içindir.</p>`],
];
export const ALT_YAZI = `Kişisel verilerin korunması aydınlatma metni, ${TARIH}`;

// ---------- Hesap silindi ----------
export const SILINDI = ['Hesabın silindi', `Sunucudaki kayıtların da silindi, yedeklerden en geç ${YEDEK_GUN} gün içinde çıkar. Bu telefondakiler duruyor, hesapsız devam edebilirsin.`];
