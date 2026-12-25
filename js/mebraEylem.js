// Asistanın "uygulama asistanı" eylemleri (118/eylem, docs/tasarim/MEBRA.md §11). Kullanıcı uygulamayı sohbetten yönetir:
// su, tartı, ölçü, öğün, ayarlar, oruç, gezinme ve toplu sorgular.
// Üç parça:
//   1. eylemAyristir(metin): doğal cümle → { tur, ...değerler } (saf; tarih yok, gün farkı var). Eylem değilse null.
//   2. eylemCevabi(s, e, X): veriye bakar, sınırları denetler; veri değişecekse onay kartı (w.tip 'eylemOnay'),
//      gezinmede düğme, sorguda veriden okunmuş cevap, sınır dışında ret. Burada hiçbir şey yazılmaz.
//   3. eylemUygula(e) / geriAl(): yalnız kartta "Onayla"ya dokununca. Uygulamadan önce değişecek yolların önceki hâli
//      küçük bir bellekte tutulur (yalnız son eylem, sohbet kapanana dek); "Geri al" o hâli birebir geri koyar.
// Güvenlik: hedef kilo, kalori hedefi, kalori açığı ve hız burada DEĞİŞMEZ (profil formuna götürülür; sınırlar orada).
// Hamilelik ve emzirmede (kayıt modu) oruç başlatılmaz (store.kayitDuzelt kuralı). Saçma değerler reddedilir.
// Kayıt biçimleri mevcut ekranlarla birebir: tartı store.tartiKaydet / tartiSil, şablon ve kopya store.kalemleriEkle,
// ölçü views/vucut.js olcuKaydet biçimi ({ t, [bölge]: cm }), hatırlatma views/daha.js biçimi, oruç views/daha.js biçimi.
import { store, anahtar, gun, gunOku, gunEkle, gunFarki, uid, saatEk, tartiKaydet, tartiSil, kalemleriEkle, sablonlar, kisaOzet, OGUNLER } from './store.js';
import { kayitModu, suHedefi, besinDeger } from './calc.js';
import { sadelestir } from './bedenSohbet.js';
import { ayristir } from './ayristir.js';
import { FOODS } from './foods.js';
import './webPush.js';
import { HATIRLATMA_VARSAYILAN, HATIRLATMALAR, hatirlatmaIzni, hatirlatmaNotu } from './bildirim.js';
import { KAYIT, TUM_BOLGELER } from './content.js';
import { sayi, ondalik, ondalikSabit } from './ui.js';

// ---------- Sınırlar ----------
export const SINIR = {
  planOgun: 3000, // 119/mebran-plan: plandan tek öğünün kalorisi
  tarti: [30, 350], // kg; tartı ekranıyla aynı (sayfalar.js tartiAc)
  suTek: 3000, // ml; tek seferde en çok
  olcu: [25, 200], // cm; beden sohbetinin ölçü doğrulamasıyla aynı (bedenSohbet.varliklar)
  bardak: [100, 750], // ml
  suHedef: [500, 8000], // ml; Su ayarlarıyla aynı (sayfalar.js suAyarAc)
};
export const ORUC_PLANLARI = [12, 14, 16, 18, 20]; // views/daha.js orucKart
const SISE = 500;

const OGUN_AD = { kahvalti: 'kahvaltı', ogle: 'öğle', aksam: 'akşam', ara: 'ara öğün' };
const OGUN_BUYUK = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
const OGUN_YON = { kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' };
const TEMA_AD = { koyu: 'Koyu', acik: 'Açık', sistem: 'Sistem' };
const HAT_AD = Object.fromEntries(HATIRLATMALAR.map((x) => [x.id, x.ad]));
const GUN_AD = (fark) => (fark === 0 ? 'bugün' : fark === -1 ? 'dün' : fark === -2 ? 'evvelsi gün' : `${-fark} gün önce`);
const ml = (x) => (Math.abs(x) >= 1000 ? `${ondalik(Math.round(x / 100) / 10)} L` : `${sayi(x)} ml`);
const kgYaz = (x) => `${ondalikSabit(Math.round(x * 10) / 10)} kg`;
const cmYaz = (x) => `${ondalik(Math.round(x * 10) / 10)} cm`;
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const has = (n, re) => re.test(n);
const w = (kelimeler) => new RegExp(`(^| )(${kelimeler})( |$)`);
// Kelime başında (ekli de): fiil(n, 'ekle|yaz') → "ekle", "ekler misin", "yazdım"; "kahvalti" içindeki "al" sayılmaz
const fiil = (n, kelimeler) => new RegExp(`(^| )(${kelimeler})[a-z]*( |$)`).test(n);

// ---------- 1. Ayrıştırma yardımcıları ----------
const SAYI_KELIME = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarim: 0.5, bi: 1, birkac: null };
const SAYI_RE = '(\\d+(?:\\.\\d+)?|bir|bi|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yarim)';
const sayiDeger = (x) => (/^\d/.test(x) ? +x : SAYI_KELIME[x] ?? null);
// "2 bardak", "iki buçuk bardak", "yarım litre", "1.5 litre", "500 ml", "bir şişe"
function suMiktari(n, bardak) {
  const BIRIM = '(bardak[a-z]*|litre[a-z]*|lt|l|ml|mililitre[a-z]*|sise[a-z]*|cc)';
  const m = n.match(new RegExp(`(?:^| )${SAYI_RE}( bucuk)? ?${BIRIM}(?= |$)`));
  if (m) {
    let x = sayiDeger(m[1]);
    if (x == null) return null;
    if (m[2]) x += 0.5;
    const b = m[3];
    if (/^bardak/.test(b)) return { ml: Math.round(x * bardak), bardak: x };
    if (/^(litre|lt|l)$|^litre/.test(b)) return { ml: Math.round(x * 1000) };
    if (/^sise/.test(b)) return { ml: Math.round(x * SISE) };
    return { ml: Math.round(x) };
  }
  if (w('bir bardak|bardak|bardagi|bardakla').test(n)) return { ml: bardak, bardak: 1 };
  return null;
}
// Saat: "10'a" → 10:00, "7:30" / "7.30" → 07:30, "8 buçuk" → 08:30, "akşam 9" → 21:00
export function saatAyristir(n) {
  const m = n.match(/(?:^| )(?:saat )?(\d{1,2})(?:[ .](\d{2}))?(?:a|e|ya|ye|da|de|ta|te|dan|den|tan|ten)?( bucu[a-z]*)?(?= |$)/);
  if (!m) return null;
  let h = +m[1];
  const dk = m[2] != null ? +m[2] : m[3] ? 30 : 0;
  if (/(^| )(aksam|gece|ogleden sonra)( |$)/.test(n) && h >= 1 && h < 12) h += 12;
  if (h > 23 || dk > 59) return { hata: true };
  return { saat: `${String(h).padStart(2, '0')}:${String(dk).padStart(2, '0')}` };
}
function gunFarkiBul(n) {
  if (/(^| )(evvelsi gun|evvelki gun|onceki gun)/.test(n)) return -2;
  if (/(^| )(dun|dunku|dunki|dunden|dunun)( |$)/.test(n)) return -1;
  return 0;
}
// Öğün adları cümledeki sırasıyla: "kahvaltımı öğleye taşı" → ['kahvalti', 'ogle']
const OGUN_DESEN = [
  ['kahvalti', /(kahvalti[a-z]*|sahur[a-z]*)/g],
  ['ogle', /(ogle[a-z]*|ogleyin)/g],
  ['aksam', /(aksam[a-z]*|iftar[a-z]*)/g],
  ['ara', /(ara ogun[a-z]*|atistirma[a-z]*)/g],
];
export function ogunleriBul(n) {
  const l = [];
  for (const [id, re] of OGUN_DESEN) for (const m of n.matchAll(new RegExp(`(?:^| )${re.source}(?= |$)`, 'g'))) l.push({ id, i: m.index });
  return l.sort((a, b) => a.i - b.i).map((x) => x.id).filter((x, i, a) => a.indexOf(x) === i);
}
// Soru biçimi: soru eylem değildir (rehber ve durum niyetlerine kalır)
const SORU = w('nasil|nedir|neden|niye|mi|mu|midir|mudur|misin|musun|miyim|muyum|hangi|hangisi|kac|ne|nerede|nereden|ne kadar|olur mu|gerekir|lazim mi');
const ISTEK_SORU = /(ekler|yazar|kaydeder|acar|kapatir|kurar|gecer|baslatir|bitirir|siler|tasir|alir|gosterir|getirir|yapar|degistirir|ayarlar|goturur|azaltir|artirir|ekleyebilir|yazabilir|acabilir|kapatabilir|silebilir|tasiyabilir|baslatabilir|bitirebilir|gosterebilir|getirebilir|yapabilir|degistirebilir|ayarlayabilir|goturebilir|kurabilir|gecebilir) (mi|mu)sin/g;
const soruMu = (n) => SORU.test(n.replace(ISTEK_SORU, ' ').replace(/\s+/g, ' '));

// ---------- Gezinme hedefleri ----------
// rota: alt menü ekranı; alt: Araçlar ve ayarlar (#/daha) altındaki satır (data-e); tip: mevcut eylem düğmesi
export const HEDEFLER = [
  { id: 'profil', ad: 'Profil ve hedefler', alt: 'profil', re: /(profil[a-z]*|hedef[a-z]* (degistir|duzenle|guncelle)[a-z]*|kisisel bilgi[a-z]*)/ },
  { id: 'hesap', ad: 'Hesaplamalar', alt: 'hesap', re: /(hesaplama[a-z]*|bki ekran[a-z]*)/ },
  { id: 'modlar', ad: 'Modlar', alt: 'modlar', re: /(modlar[a-z]*|ramazan mod[a-z]*|bakim mod[a-z]*|diyet molasi)/ },
  { id: 'program', ad: 'Başlangıç programı', alt: 'program', re: /(baslangic program[a-z]*|program[a-z]*)/ },
  { id: 'suAyar', ad: 'Su ayarları', alt: 'su', re: /(su ayar[a-z]*)/ },
  { id: 'hatirlatma', ad: 'Hatırlatmalar', tip: 'hatirlatma', re: /(hatirlatma[a-z]*|bildirim ayar[a-z]*)/ },
  { id: 'gorunum', ad: 'Tema ve simge', alt: 'gorunum', re: /(gorunum[a-z]*|tema ayar[a-z]*|simge[a-z]*|tema ve simge)/ },
  { id: 'planim', ad: 'Planım', alt: 'planim', re: /(planim[a-z]*|30 gunluk plan[a-z]*)/ },
  { id: 'haftalik', ad: 'Haftalık menü', alt: 'haftalik', re: /(haftalik menu[a-z]*)/ },
  { id: 'kutuphane', ad: 'Hafif tarifler', alt: 'kutuphane', re: /(hafif tarifler[a-z]*|tarif kutuphane[a-z]*)/ },
  { id: 'tarifler', ad: 'Tariflerim', alt: 'tarifler', re: /(tariflerim[a-z]*|kendi tarifler[a-z]*)/ },
  { id: 'yemeklerim', ad: 'Yemeklerim', alt: 'yemeklerim', re: /(yemeklerim[a-z]*|kendi yemekler[a-z]*|ozel yemekler[a-z]*)/ },
  { id: 'beden', ad: 'Beden asistanı', alt: 'beden', re: /(beden asistan[a-z]*|beden ekran[a-z]*)/ },
  { id: 'magaza', ad: 'Mağazadayım', alt: 'magaza', re: /(magaza mod[a-z]*|magazadayim ekran[a-z]*)/ },
  { id: 'eger', ad: 'Eğer–o zaman planlarım', alt: 'eger', re: /(eger o zaman[a-z ]*|eger plan[a-z]*)/ },
  { id: 'ortak', ad: 'Hesap verme ortağı', alt: 'ortak', re: /(hesap verme ortag[a-z]*|ortagim[a-z]*)/ },
  { id: 'kartlar', ad: 'Bilgi kartları', alt: 'kartlar', re: /(bilgi kart[a-z]*)/ },
  { id: 'rapor', ad: 'Doktor raporu', alt: 'rapor', re: /(rapor[a-z]*)/ },
  { id: 'csv', ad: 'Verileri dışa aktar', alt: 'csv', re: /((verileri |verilerimi |kayitlari )?disa aktar[a-z]*|csv|excel)/ },
  { id: 'yedek', ad: 'Yedek al', tip: 'yedek', re: /(yedek[a-z]*)/ },
  { id: 'yardim', ad: 'Yardım', alt: 'yardim', re: /(yardim ekran[a-z]*|yardim sayfa[a-z]*|tanitim tur[a-z]*|sozluk[a-z]*)/ },
  { id: 'hakkinda', ad: 'Hakkında ve gizlilik', alt: 'hakkinda', re: /(hakkinda[a-z]*|surum bilgi[a-z]*)/ },
  { id: 'hc', ad: 'Health Connect', alt: 'hc', re: /(health connect|saat bagla[a-z]*)/ },
  { id: 'tartiForm', ad: 'Tartı yaz', tip: 'tarti', re: /(tarti ekran[a-z]*|tarti sayfa[a-z]*|tartiyi ac)/ },
  { id: 'foto', ad: 'Fotoğraf çek', tip: 'foto', re: /(kamera[a-z]*|ilerleme fotograf[a-z]*)/ },
  { id: 'ayarlar', ad: 'Araçlar ve ayarlar', rota: 'daha', re: /(ayarlar[a-z]*|araclar[a-z]*|daha ekran[a-z]*)/ },
  { id: 'olcum', ad: 'Ölçüm', rota: 'vucut', re: /(olcumler[a-z]*|olculer[a-z]*|olcum ekran[a-z]*|olcum sayfa[a-z]*|manken[a-z]*|vucut ekran[a-z]*)/ },
  { id: 'ilerleme', ad: 'İlerleme', rota: 'ilerleme', re: /(ilerleme[a-z]*|grafikler[a-z]*|kilo grafig[a-z]*)/ },
  { id: 'ogunler', ad: 'Öğünler', rota: 'ogunler', re: /(ogunler[a-z]*|ogun ekran[a-z]*|ogun sayfa[a-z]*)/ },
  { id: 'bugun', ad: 'Bugün', rota: 'bugun', re: /(ana sayfa[a-z]*|ana ekran[a-z]*|bugun ekran[a-z]*|bugun sayfa[a-z]*)/ },
];
const GIT_FIIL = w('ac|acar|acabilir|gosterir|gosterebilir|getirir|goturur|goturebilir|aktar|acar misin|acsana|acalim|git|gidelim|goster|gostersene|gotur|getir|gec|bak|bakayim|gir|ekranina|sayfasina|ekranini|sayfasini|al|yap|duzenle|degistir|degistirmek istiyorum|guncelle|cikar|indir');

// ---------- Ana ayrıştırıcı ----------
// metin: ham cümle. ek.markalar(): beden tablolarındaki marka adları (ölçü cümlesi beden sorusu mu?), ek.varliklar(n)
export function eylemAyristir(metin, ek = {}) {
  const n = sadelestir(metin);
  if (!n) return null;
  const t = n.split(' ');
  const fark = gunFarkiBul(n);
  const soru = soruMu(n);
  const iptal = w('iptal|iptal et|vazgec').test(n);

  // ---- Toplu sorgular (veriden okunur; yazma yok) ----
  if (/(su|suyu|suyum)/.test(n) && /(kac bardak|ne kadar|kac litre|toplam)/.test(n) && /(bu hafta|gecen hafta|haftalik|hafta boyunca|bu haftaki|gecen haftaki)/.test(n)) {
    return { tur: 'sorguSu', hafta: /gecen hafta/.test(n) ? -1 : 0 };
  }
  if (/(en son|son) (ne zaman tartil[a-z]*|tartim[a-z]* ne zaman|tartildigim|tarti(m)? kac)|ne zaman tartildim|son tartim[a-z]*( ne| kac|$)/.test(n)) return { tur: 'sorguTarti' };
  if (/(gecen|onceki) hafta[a-z]* (kilo )?ortalama/.test(n) || /ortalama[a-z]* (kilom )?gecen hafta/.test(n)) return { tur: 'sorguOrtalama' };
  if (/(oruc|orucum|orucun|orucu)/.test(n) && /(ne kadar kaldi|kac saat|kaldi|ne durumda|nerede|ne zaman biter|bitecek|kac saattir|durumu)/.test(n)) return { tur: 'orucDurum' };

  // ---- Oruç ----
  if (/(^| )(oruc[a-z]*|aralikli oruc[a-z]*)( |$)/.test(n) && !/(nedir|zayiflatir|ne demek|nasil yapilir|faydasi|zararli|tutmali|tutabilir|ramazan)/.test(n)) {
    const plan = (n.match(/(?:^| )(12|14|16|18|20)(?: (?:8|10|12|4|6)| saat[a-z]*)?(?= |$)/) || [])[1];
    if (iptal) return { tur: 'orucIptal' };
    if (/(baslat|basla|baslasin|baslayalim|baslatir|baslatabilir|baslatiyorum|basliyorum|baslayayim|tutmaya basl)/.test(n)) return { tur: 'orucBasla', plan: plan ? +plan : null };
    if (/(bitir|bitti|sonlandir|bozdum|bozuyorum|kapat|durdur|bitiriyorum|bitirdim)/.test(n)) return { tur: 'orucBitir' };
  }

  // ---- Güvenlik: hedef, kalori, açık ve hız burada değişmez → profil formu ----
  if (/(hedef|kalori hedef|kalori acig|acigimi|acigi|hizimi|kilo verme hiz|gunluk kalori)/.test(n) && !/(su hedef|suyun hedef|hedef kiyafet|hedef beden|beden hedef)/.test(n)
    && fiil(n, 'degistir|yap|ayarla|dusur|azalt|artir|yukselt|guncelle|olsun|indir|cek|koy|duzenle') && !/(ne zaman|ulas)/.test(n) && !soru) {
    return { tur: 'hedefDegistir' };
  }

  // ---- Su hedefi ----
  if (/(su hedef|suyun hedef|su hedefim|gunluk su)/.test(n) && fiil(n, 'yap|olsun|ayarla|degistir|cek|koy|indir|artir|dusur') && !soru) {
    const m = suMiktari(n, 250);
    if (/otomatik/.test(n)) return { tur: 'suHedef', ml: null };
    if (m) return { tur: 'suHedef', ml: m.ml };
  }

  // ---- Bardak boyu ----
  if (/(bardak boy|bardak olcu|bardak hacm|bardagim|bardagimi|bardak buyuklug|bardak boyunu|bardak boyutu)/.test(n) || (/(^| )bardak( |$)/.test(n) && /(ml|cc)( |$)/.test(n) && /(yap|olsun|ayarla|degistir)/.test(n) && !/(su ic|su ekle|ictim)/.test(n))) {
    const m = n.match(/(?:^| )(\d{2,4})(?: ?(ml|cc|mililitre[a-z]*))?(?= |$)/);
    if (m) return { tur: 'bardak', ml: +m[1] };
    if (!soru) return { tur: 'git', hedef: 'suAyar' };
  }

  // ---- Tema ----
  if (/(tema|temaya|temayi|temasina|karanlik mod|gece mod|koyu mod|acik mod|aydinlik mod|gunduz mod|karanlik tema|siyah tema|beyaz tema)/.test(n) && !soru) {
    const tema = /(koyu|karanlik|(^| )gece( |$)|gece mod|siyah)/.test(n) ? 'koyu' : /(sistem|otomatik|telefona gore|telefonun)/.test(n) ? 'sistem' : /(acik|aydinlik|gunduz|beyaz)/.test(n) ? 'acik' : null;
    if (tema && !/(simge)/.test(n)) return { tur: 'tema', tema };
  }
  // ---- Hareket azaltma: uygulamada ayrı ayar yok; telefonun "animasyonları kaldır" ayarını izler ----
  if (/(animasyon|hareket[a-z]* (azalt|kapat|kapa|durdur|kes)|hareketsiz)/.test(n)) return { tur: 'hareketAzalt' };

  // ---- Hatırlatmalar ----
  if (/(hatirlat|bildirim)/.test(n) && !/(nasil|neden gelmiyor|gelmiyor|nedir|sayfa|ekran|ayarlar)/.test(n)) {
    const id = /(^| )(su|suyu|suyun|su icme)( |$)/.test(n) ? 'su' : /(tarti|tartil)/.test(n) ? 'tarti' : /(haftalik|degerlendirme)/.test(n) ? 'haftalik' : /(olcu|olcum)/.test(n) ? 'olcu' : /ogle/.test(n) ? 'ogle' : /aksam/.test(n) ? 'aksam' : null;
    const kapa = /(kapat|kapa|sustur|durdur|istemiyorum|kaldir|sil|iptal)/.test(n);
    const saatli = /(\d)/.test(n) && /(kur|ayarla|saat|yap|al|cek|olsun|a |e |ya |ye |de |da |te |ta |\d(a|e|ya|ye|de|da|te|ta)( |$))/.test(n);
    if (saatli && !kapa) {
      const s = saatAyristir(n.replace(/(^| )(\d+) (dakika|dk)( |$)/g, ' '));
      if (s?.hata) return { tur: 'red', neden: 'saat' };
      if (s) return { tur: 'hatirlatma', id, acik: true, saat: s.saat };
    }
    if (kapa) return { tur: 'hatirlatma', id, acik: false };
    if (/(ac|acik|aktif|etkinlestir|kur|baslat|istiyorum)( |$)/.test(n)) return { tur: 'hatirlatma', id, acik: true };
  }

  // ---- Tartı silme ----
  if (/(tarti|tartim|tartimi|tartiyi|kilo kayd|tarti kayd)/.test(n) && /(sil|kaldir|cikar|yanlis)/.test(n) && !soru) {
    return { tur: 'tartiSil', fark, son: /(son|en son)/.test(n) && !/(dun|bugun)/.test(n) };
  }

  // ---- Öğün: son eklediğimi sil ----
  if (/(son|en son|az once|biraz once|demin)/.test(n) && /(ekledigim|yazdigim|girdigim|kaydettigim|yedigim|kayd[a-z]*|kalem[a-z]*|ekleneni|yazilani|eklenen)/.test(n) && /(sil|kaldir|cikar|geri al)/.test(n)) {
    return { tur: 'sonSil' };
  }

  const ogunler = ogunleriBul(n);
  // ---- Öğün kopyala: "dünkü kahvaltımı bugüne ekle" ----
  if (fark < 0 && ogunler.length && fiil(n, 'ekle|kopyala|yaz|tekrarla|aynisi|ayni|koy|al|kaydet|gir') && !soru) {
    return { tur: 'ogunKopya', fark, kaynak: ogunler[0], hedef: ogunler[1] || ogunler[0] };
  }
  // ---- Öğün taşı: "öğle yemeğini akşama taşı" ----
  if (ogunler.length >= 2 && fiil(n, 'tasi|tasir|tasiy|aktar|kaydir|gecir|al|cek') && !soru) {
    return { tur: 'ogunTasi', fark, kaynak: ogunler[0], hedef: ogunler[1] };
  }
  // ---- Şablon: "her zamanki kahvaltımı ekle" ----
  if (/(her zamanki|her zaman ki|hep yedigim|sablon[a-z]*|klasik kahvalti)/.test(n) && /(ekle|yaz|koy|gir|kaydet|ekler|isle)/.test(n) && !/(sablon yap|sablon olustur|sablon kaydet|sablona cevir|sablonu sil)/.test(n)) {
    return { tur: 'sablonEkle', fark, ogun: ogunler[0] || null, ad: n };
  }
  // ---- Favori: "favorilerimden menemen ekle" ----
  if (/(favori[a-z]*)/.test(n) && !/favori(ler)?(im)?e( |$)/.test(n) && /(ekle|yaz|koy|gir|kaydet|ekler|isle)/.test(n)) {
    const ad = n.replace(/(^| )(favori[a-z]*|ekle[a-z]*|yaz[a-z]*|koy|gir|kaydet|isle|bir|tane|porsiyon|bugun|dun|lutfen|bana|benim|misin|kahvalti[a-z]*|ogle[a-z]*|aksam[a-z]*|ara ogun[a-z]*|yemeg[a-z]*|yemek)(?= |$)/g, ' ').replace(/\s+/g, ' ').trim();
    return { tur: 'favoriEkle', fark, ogun: ogunler[0] || null, ad };
  }

  // ---- Ölçü: "belim 96 cm" ----
  const bolge = olcuBolgesi(n);
  if (bolge && !soru && !/(ise|olsa|hediye|esim|babam|annem|kardes|arkadas|sevgili|kocam|karim|abim|oglum|kizim|onun|beden|giyer|marka|alayim|olur)/.test(n)) {
    const m = n.match(/(?:^| )(\d{1,3}(?:\.\d+)?) ?(cm|santim[a-z]*|santimetre[a-z]*)?(?= |$)/);
    const v = ek.varliklar?.(metin);
    const markali = v && (v.markalar?.length || v.bedenler?.length || (v.tur && bolge !== 'pantolonBel'));
    if (m && !markali) return { tur: 'olcuYaz', fark, bolge, cm: +m[1] };
  }

  // ---- Tartı yaz: "tartıyı 92,4 yaz", "bugün 91.8 kiloyum" ----
  if (!soru && !/(hedef|kalori|kcal|verdim|aldim|verdi|aldi|vermek|almak|kaybettim|kaybet|dusmek|inmek|olmak ist|boyum|beden|giyer|ver[a-z]*sem|inersem|kilo ver|kilo al|fazla|kadar|gram)/.test(n)) {
    const m = n.match(/(?:^| )(\d{1,3}(?:\.\d+)?) ?(kg|kilo|kiloyum|kilodayim|kiloydum|kilodaydim|kilogram)?(?= |$)/);
    const tartiKelime = /(^| )(tarti[a-z]*|kilom|kilomu|kiloyum|kilodayim|kiloydum|kilodaydim|kg|kilo)( |$)/.test(n);
    if (m && tartiKelime && (m[2] || /(tarti|kilom)/.test(n)) && !ogunler.length) {
      const sayilar = n.match(/\d+(?:\.\d+)?/g) || [];
      if (sayilar.length === 1) return { tur: 'tartiYaz', fark, kg: +m[1] };
    }
  }

  // ---- Su: "2 bardak su ekle", "yarım litre su içtim", "suyu bir bardak azalt" ----
  if (/(^| )(su|suyu|suyum|suyumu|suyuma|sudan|suyumdan)( |$)/.test(n) && !/(maden suyu|meyve suyu|portakal suyu|limon suyu|su tut|hedef|soda|ayar)/.test(n)) {
    const azalt = /(azalt|eksilt|cikar|dus|sil|geri al|fazla (yazdim|ekledim|girdim|yazmisim|eklemisim)|yanlis|kaldir)/.test(n);
    const birimli = /(bardak|litre|lt|ml|sise|cc)( |$)/.test(n);
    const icti = fiil(n, 'ictim|icdim|ictik|icmisim|icti|bitirdim');
    const yazFiil = fiil(n, 'ekle|yaz|kaydet|gir|isle|artir|koy');
    const suFiil = icti || (yazFiil && birimli);
    if (!soru && !/(^|\s)şu(\s|$)/.test(String(metin).toLocaleLowerCase('tr')) && ((azalt && (birimli || /(^| )(suyu|sudan|suyumdan)( |$)/.test(n))) || suFiil || /^\S+ (bardak|litre|ml|sise)/.test(n))) {
      const yemek = ayristir(metin).some((x) => x.besin && !/(^|-)su$/.test(x.besin.id || ''));
      if (!yemek) return { tur: 'suEkle', fark, yon: azalt ? -1 : 1, miktar: suMiktariHam(n) };
    }
  }

  // ---- Gezinme ----
  if (!/(nasil|nedir|neden|niye|ne demek|ne ise yarar|kac)/.test(n)) {
    const yedekAl = /(^| )yedek (al|alalim|alayim|alir misin|olustur)/.test(n) || /yedekle( |$)/.test(n);
    if (yedekAl) return { tur: 'git', hedef: 'yedek' };
    for (const h of HEDEFLER) {
      if (h.id === 'yedek') continue;
      if ((GIT_FIIL.test(n) && !soru && new RegExp(`(^| )${h.re.source}( |$)`).test(n)) || new RegExp(`^${h.re.source}$`).test(n)) return { tur: 'git', hedef: h.id };
    }
  }
  return null;
}
// Miktarın ham hâli: bardak sayısı kullanıcının bardak boyuyla cevapta ml'ye çevrilir
function suMiktariHam(n) {
  const m = suMiktari(n, 1);
  if (!m) return { bardak: 1 };
  return m.bardak != null ? { bardak: m.bardak } : { ml: m.ml };
}
const OLCU_DESEN = [
  ['pantolonBel', /(?:^| )pantolon ?bel[a-z]*(?= |$)/],
  ['icBacak', /(?:^| )(ic bacak[a-z]*|bacak ic[a-z]*)(?= |$)/],
  ['gogus', /(?:^| )(gogus|gogsum|gogsumu|gogsu)(?= |$)/],
  ['kalca', /(?:^| )(kalca|kalcam|kalcami|kalcasi)(?= |$)/],
  ['boyun', /(?:^| )(boyun|boynum|boynumu)(?= |$)/],
  ['karin', /(?:^| )(karin|karnim|karnimi|gobek|gobegim|gobegimi)(?= |$)/],
  ['bel', /(?:^| )(bel|belim|belimi|beli)(?= |$)/],
  ['omuz', /(?:^| )(omuz|omzum|omuzum|omuzlarim)(?= |$)/],
  ['kol', /(?:^| )(pazu|pazum|pazumu|kolum|kol)(?= |$)/],
  ['uyluk', /(?:^| )(uyluk|uylugum|bacagim)(?= |$)/],
  ['baldir', /(?:^| )(baldir|baldirim)(?= |$)/],
];
function olcuBolgesi(n) { for (const [id, re] of OLCU_DESEN) if (re.test(n)) return id; return null; }
const bolgeAdi = (id) => TUM_BOLGELER.find((b) => b.id === id)?.ad || id;

// ---------- 2. Cevap: veriye bak, sınırları denetle, onay kartı kur (yazmaz) ----------
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const sec = (X, anahtar_, l) => (X?.sec ? X.sec(anahtar_, l) : l[0]);
let sayac = 0;
const eid = () => `e${Date.now().toString(36)}${(sayac++).toString(36)}`;
// Onay kartı: ne yapılacak, önce → sonra; "Onayla" / "Vazgeç"
function onay(e, { baslik, satirlar, not = null, tehlike = false, metin, adimlar, ciplar = [] }) {
  return C(metin, { w: { tip: 'eylemOnay', eid: eid(), eylem: e, baslik, satirlar, not, tehlike, durum: 'bekliyor' }, adimlar, ciplar, tepki: null });
}
const ret = (metin, ek = {}) => C(metin, { adimlar: ['İsteğini okudum', 'Sınırlara baktım'], ...ek });
export const altSayfaEylemi = (id) => {
  const h = HEDEFLER.find((x) => x.id === id);
  if (!h) return null;
  if (h.rota) return { tip: 'git', rota: h.rota, ad: `${h.ad} ekranını aç` };
  if (h.tip) return { tip: h.tip, ad: h.ad };
  return { tip: 'altSayfa', alt: h.alt, ad: `${h.ad} sayfasını aç` };
};
const ogunKalemleri = (s, t, o) => s.gunler?.[t]?.ogun?.[o] || [];
const kcalTop = (l) => l.reduce((a, x) => a + (x.k || 0), 0);
const kalemOzeti = (l) => (l.length ? `${kisaOzet(l, { kalem: true })} (${sayi(kcalTop(l))} kcal)` : 'boş');
function haftaBaslangici(a) { const d = new Date(`${a}T12:00:00`); return gunEkle(a, -((d.getDay() + 6) % 7)); }

export function eylemCevabi(s, e, X = {}) {
  const simdi = X.simdi || new Date();
  const bugun = anahtar(simdi);
  const p = s.profil || {};
  const kayit = kayitModu(p);
  const tarih = gunEkle(bugun, e.fark || 0);
  const gunMetni = GUN_AD(e.fark || 0);
  switch (e.tur) {
    case 'red': return ret('Bu saati anlayamadım. “Su hatırlatmasını saat 10’a kur” gibi yazar mısın?', { ciplar: ['Hatırlatmaları aç'] });
    case 'suEkle': {
      const bardak = p.bardak || 250;
      const miktar = e.miktar?.ml ?? Math.round((e.miktar?.bardak ?? 1) * bardak);
      if (!(miktar > 0)) return ret('Ne kadar su olduğunu anlayamadım. “2 bardak su ekle” ya da “yarım litre su içtim” diye yazabilirsin.', { ciplar: ['1 bardak su ekle'] });
      if (miktar > SINIR.suTek) return ret(`${ml(miktar)} tek seferde çok fazla; en çok ${ml(SINIR.suTek)} yazabilirim. Gün içinde parça parça ekleyelim.`, { ciplar: ['1 bardak su ekle', 'Suyum ne durumda?'] });
      const once = s.gunler?.[tarih]?.su || 0;
      if (e.yon < 0 && once <= 0) return ret(`${buyukBas(gunMetni)} yazılmış su yok; azaltacak bir şey bulamadım.`, { ciplar: ['Suyum ne durumda?'] });
      const sonra = Math.max(0, once + e.yon * miktar);
      const hedef = suHedefi(p, s.gunler?.[tarih]);
      const ne = e.miktar?.bardak != null ? `${sayi(e.miktar.bardak)} bardak (${ml(miktar)})`.replace(/^0\.5|^0,5/, 'Yarım') : ml(miktar);
      return onay({ ...e, tarih, ml: e.yon * miktar }, {
        baslik: e.yon < 0 ? 'Su azalt' : 'Su ekle',
        satirlar: [{ ad: `${buyukBas(gunMetni)} su`, once: ml(once), sonra: ml(sonra) }, { ad: 'Hedef', once: ml(hedef), sonra: ml(hedef) }].slice(0, sonra >= hedef && once < hedef ? 2 : 1),
        metin: e.yon < 0 ? sec(X, 'eylem-su-az', [`${buyukBas(gunMetni)} suyundan ${ne} çıkarayım mı? Onaylarsan düzeltirim.`, `${ne} eksilteyim mi? Onaylamadan hiçbir şey değişmez.`])
          : sec(X, 'eylem-su', [`${buyukBas(gunMetni)} suyuna ${ne} ekleyeyim mi? Onaylarsan yazarım.`, `${ne} ekleyeyim mi? Onaylamadan hiçbir şey yazmam.`]),
        adimlar: ['Cümlendeki miktarı okudum', `Bardak boyuna baktım: ${sayi(bardak)} ml`, `${buyukBas(gunMetni)} suyunu buldum: ${ml(once)}`],
      });
    }
    case 'suHedef': {
      if (e.ml == null && !p.suHedef) return ret(`Su hedefin zaten otomatik: ${ml(suHedefi(p, null))}. Kilona ve hareketine göre hesaplanır.`);
      if (e.ml != null && (e.ml < SINIR.suHedef[0] || e.ml > SINIR.suHedef[1])) return ret(`Su hedefi ${ml(SINIR.suHedef[0])} ile ${ml(SINIR.suHedef[1])} arasında olabilir. Böbrek ya da kalp hastalığında hedefi doktorunla belirle.`, { eylemler: [altSayfaEylemi('suAyar')] });
      const once = suHedefi(p, null);
      const sonra = suHedefi({ ...p, suHedef: e.ml }, null);
      return onay(e, { baslik: 'Su hedefi', satirlar: [{ ad: 'Günlük hedef', once: `${ml(once)}${p.suHedef ? '' : ' (otomatik)'}`, sonra: `${ml(sonra)}${e.ml == null ? ' (otomatik)' : ''}` }],
        not: 'Böbrek ya da kalp hastalığında hedefi doktorunla belirle.', metin: `Günlük su hedefini ${ml(sonra)} yapayım mı?`, adimlar: ['Su ayarlarını açtım', `Şimdiki hedef: ${ml(once)}`] });
    }
    case 'bardak': {
      if (e.ml < SINIR.bardak[0] || e.ml > SINIR.bardak[1]) return ret(`Bardak boyu ${sayi(SINIR.bardak[0])} ile ${sayi(SINIR.bardak[1])} ml arasında olabilir.`, { eylemler: [altSayfaEylemi('suAyar')] });
      const once = p.bardak || 250;
      if (once === e.ml) return C(`Bardak boyun zaten ${sayi(once)} ml.`, { adimlar: ['Su ayarlarına baktım'] });
      return onay(e, { baslik: 'Bardak boyu', satirlar: [{ ad: 'Bir bardak', once: `${sayi(once)} ml`, sonra: `${sayi(e.ml)} ml` }], metin: `Bardak boyunu ${sayi(e.ml)} ml yapayım mı? Bundan sonra eklenen her bardak ${sayi(e.ml)} ml sayılır.`, adimlar: ['Su ayarlarına baktım', `Şimdiki bardak: ${sayi(once)} ml`] });
    }
    case 'tartiYaz': {
      if (!(e.kg >= SINIR.tarti[0] && e.kg <= SINIR.tarti[1])) return ret(`${kgYaz(e.kg)} tartı için geçerli görünmüyor; ${SINIR.tarti[0]}–${SINIR.tarti[1]} kg arasında bir değer yazabilirim.`, { eylemler: [altSayfaEylemi('tartiForm')] });
      const kg = Math.round(e.kg * 10) / 10;
      const mevcut = (s.tarti || []).find((x) => x.t === tarih);
      const son = [...(s.tarti || [])].filter((x) => x.t < tarih).sort((a, b) => (a.t < b.t ? -1 : 1)).at(-1);
      const not = son && Math.abs(kg - son.kg) > Math.max(3, son.kg * 0.05) ? `Son tartından (${kgYaz(son.kg)}) oldukça farklı; doğru yazdığına emin ol.` : null;
      return onay({ ...e, tarih, kg }, { baslik: mevcut ? 'Tartıyı düzelt' : 'Tartı yaz', satirlar: [{ ad: `${buyukBas(gunMetni)} tartı`, once: mevcut ? kgYaz(mevcut.kg) : 'yok', sonra: kgYaz(kg) }], not,
        metin: sec(X, 'eylem-tarti', [`${buyukBas(gunMetni)} tartını ${kgYaz(kg)} olarak yazayım mı?`, `${kgYaz(kg)}, ${gunMetni} için. Onaylarsan kaydederim.`]), adimlar: ['Sayıyı okudum', `${SINIR.tarti[0]}–${SINIR.tarti[1]} kg aralığında`, mevcut ? `${buyukBas(gunMetni)} zaten bir tartı var: ${kgYaz(mevcut.kg)}` : `${buyukBas(gunMetni)} tartı yoktu`] });
    }
    case 'tartiSil': {
      const l = [...(s.tarti || [])].sort((a, b) => (a.t < b.t ? -1 : 1));
      const x = e.son ? l.at(-1) : l.find((y) => y.t === tarih);
      if (!x) return ret(`${e.son ? 'Hiç' : buyukBas(gunMetni)} tartı kaydı bulamadım; silinecek bir şey yok.`, { ciplar: ['En son ne zaman tartıldım?'] });
      const f = gunFarki(bugun, x.t);
      return onay({ tur: 'tartiSil', tarih: x.t }, { baslik: 'Tartıyı sil', tehlike: true, satirlar: [{ ad: `${buyukBas(GUN_AD(f))} tartı`, once: kgYaz(x.kg), sonra: 'silinir' }],
        not: 'Silinen tartı trendden de çıkar. Geri al ile hemen geri getirebilirsin.', metin: `${buyukBas(GUN_AD(f))} ${kgYaz(x.kg)} tartısını sileyim mi? Bu bir silme; önce emin ol.`, adimlar: ['Tartı kayıtlarını sıraladım', `Silinecek: ${x.t}`] });
    }
    case 'olcuYaz': {
      if (!(e.cm >= SINIR.olcu[0] && e.cm <= SINIR.olcu[1])) return ret(`${cmYaz(e.cm)} ${bolgeAdi(e.bolge).toLocaleLowerCase('tr')} için geçerli görünmüyor; ${SINIR.olcu[0]}–${SINIR.olcu[1]} cm arasında bir değer yazabilirim.`, { eylemler: [{ tip: 'olcuAl', ad: `${bolgeAdi(e.bolge)} ölç`, bolge: e.bolge }] });
      const cm = Math.round(e.cm * 10) / 10;
      const gecmis = (s.olcum || []).filter((o) => o[e.bolge] != null && o.t <= tarih).sort((a, b) => (a.t < b.t ? -1 : 1));
      const mevcut = (s.olcum || []).find((o) => o.t === tarih)?.[e.bolge];
      const son = gecmis.filter((o) => o.t < tarih).at(-1)?.[e.bolge];
      const not = son != null && Math.abs(cm - son) > son * 0.15 ? `Son ölçünden (${cmYaz(son)}) oldukça farklı; mezurayı yeniden yerleştirip ölçmek iyi olur.` : null;
      return onay({ ...e, tarih, cm }, { baslik: `${bolgeAdi(e.bolge)} ölçüsü`, satirlar: [{ ad: `${buyukBas(gunMetni)}`, once: mevcut != null ? cmYaz(mevcut) : son != null ? `son ${cmYaz(son)}` : 'yok', sonra: cmYaz(cm) }], not,
        metin: `${bolgeAdi(e.bolge)} ölçünü ${cmYaz(cm)} olarak ${gunMetni} için kaydedeyim mi?`, adimlar: ['Bölgeyi ve sayıyı okudum', `${SINIR.olcu[0]}–${SINIR.olcu[1]} cm aralığında`, son != null ? `Son ölçünle karşılaştırdım: ${cmYaz(son)}` : 'Bu bölgede önceki ölçün yok'] });
    }
    case 'ogunKopya': {
      const kaynakT = gunEkle(bugun, e.fark);
      const l = ogunKalemleri(s, kaynakT, e.kaynak);
      if (!l.length) return ret(`${buyukBas(GUN_AD(e.fark))} ${OGUN_AD[e.kaynak]} boş görünüyor; kopyalanacak bir şey yok.`, { eylemler: [{ tip: 'ogunEkle', ad: 'Öğün ekle' }] });
      const hedefL = ogunKalemleri(s, bugun, e.hedef);
      return onay({ tur: 'ogunKopya', kaynakTarih: kaynakT, kaynak: e.kaynak, tarih: bugun, hedef: e.hedef }, { baslik: `${OGUN_BUYUK[e.hedef]} öğününe ekle`,
        satirlar: [{ ad: `Bugün ${OGUN_AD[e.hedef]}`, once: kalemOzeti(hedefL), sonra: kalemOzeti([...hedefL, ...l]) }],
        not: `Eklenecek: ${l.map((x) => x.ad.replace(/\s*\(.*?\)/g, '')).join(', ')}`.slice(0, 140),
        metin: `${buyukBas(GUN_AD(e.fark))} ${OGUN_AD[e.kaynak]} öğünündeki ${l.length} kalemi bugün ${OGUN_YON[e.hedef]} ekleyeyim mi?`, adimlar: [`${buyukBas(GUN_AD(e.fark))} ${OGUN_AD[e.kaynak]} öğününü açtım`, `${l.length} kalem, ${sayi(kcalTop(l))} kcal`] });
    }
    case 'ogunTasi': {
      const l = ogunKalemleri(s, tarih, e.kaynak);
      if (e.kaynak === e.hedef) return ret('Aynı öğüne taşıyamam; nereden nereye taşıyalım?');
      if (!l.length) return ret(`${buyukBas(gunMetni)} ${OGUN_AD[e.kaynak]} öğünü boş; taşınacak bir şey yok.`);
      const hedefL = ogunKalemleri(s, tarih, e.hedef);
      return onay({ ...e, tarih }, { baslik: 'Öğünü taşı', satirlar: [{ ad: OGUN_BUYUK[e.kaynak], once: kalemOzeti(l), sonra: 'boş' }, { ad: OGUN_BUYUK[e.hedef], once: kalemOzeti(hedefL), sonra: kalemOzeti([...hedefL, ...l]) }],
        metin: `${buyukBas(gunMetni)} ${OGUN_AD[e.kaynak]} öğünündeki ${l.length} kalemi ${OGUN_YON[e.hedef]} taşıyayım mı?`, adimlar: [`${buyukBas(OGUN_AD[e.kaynak])} öğününü açtım`, `${l.length} kalem buldum`] });
    }
    case 'sablonEkle': {
      const hepsi = sablonlar();
      if (!hepsi.length) return ret('Henüz bir öğün şablonun yok. Öğünler ekranında bir öğünün altındaki “menünü şablon yap” ile kaydedebilirsin.', { eylemler: [altSayfaEylemi('ogunler')] });
      const ogun = e.ogun || null;
      const adli = hepsi.find((x) => x.ad && e.ad.includes(sadelestir(x.ad)));
      const x = adli || (ogun ? hepsi.find((y) => y.ogun === ogun) : hepsi.length === 1 ? hepsi[0] : hepsi.find((y) => y.ogun === saatOgunu(simdi.getHours())) || hepsi[0]);
      if (!x) return ret(`${buyukBas(OGUN_AD[ogun])} için şablonun yok. Şablonların: ${hepsi.map((y) => y.ad).join(', ')}.`, { ciplar: hepsi.slice(0, 3).map((y) => `${y.ad} ekle`) });
      const hedef = ogun || x.ogun;
      const hedefL = ogunKalemleri(s, tarih, hedef);
      return onay({ tur: 'sablonEkle', tarih, sablon: x.id, hedef }, { baslik: x.ad, satirlar: [{ ad: `${buyukBas(gunMetni)} ${OGUN_AD[hedef]}`, once: kalemOzeti(hedefL), sonra: kalemOzeti([...hedefL, ...x.kalemler]) }],
        not: `Eklenecek: ${x.kalemler.map((k) => k.ad.replace(/\s*\(.*?\)/g, '')).join(', ')}`.slice(0, 140), metin: `“${x.ad}” şablonunu ${gunMetni} ${OGUN_YON[hedef]} ekleyeyim mi?`, adimlar: ['Şablonlarına baktım', `${x.kalemler.length} kalem, ${sayi(kcalTop(x.kalemler))} kcal`] });
    }
    case 'favoriEkle': {
      const fav = (s.favori || []).map((id) => (s.ozel || []).find((b) => b.id === id) || FOODS.find((b) => b.id === id)).filter(Boolean);
      if (!fav.length) return ret('Favori listen boş. Bir yemeğin porsiyon ekranındaki yıldıza dokununca favorilere girer.', { eylemler: [{ tip: 'ogunEkle', ad: 'Öğün ekle' }] });
      const sozler = e.ad.split(' ').filter((x) => x.length >= 3);
      const puan = (b) => { const a = sadelestir(b.ad); return sozler.filter((x) => a.includes(x) || a.split(' ').some((y) => y.startsWith(x.slice(0, Math.max(4, x.length - 3))))).length; };
      const b = sozler.length ? fav.map((x) => [x, puan(x)]).filter(([, p_]) => p_ > 0).sort((a, c) => c[1] - a[1])[0]?.[0] : null;
      if (!b) return ret(`Favorilerinde ${sozler.length ? 'bu yok' : 'hangisini ekleyeyim'}. Favorilerin: ${fav.slice(0, 4).map((x) => x.ad.replace(/\s*\(.*?\)/g, '')).join(', ')}.`, { ciplar: fav.slice(0, 3).map((x) => `Favorilerimden ${x.ad.replace(/\s*\(.*?\)/g, '').toLocaleLowerCase('tr')} ekle`) });
      const kalem = favoriKalemi(b);
      const ogun = e.ogun || saatOgunu(simdi.getHours());
      const hedefL = ogunKalemleri(s, tarih, ogun);
      return onay({ tur: 'favoriEkle', tarih, hedef: ogun, kalem }, { baslik: `${OGUN_BUYUK[ogun]} öğününe ekle`, satirlar: [{ ad: b.ad.replace(/\s*\(.*?\)/g, ''), once: '', sonra: `${kalem.por === 'gram' ? `${sayi(kalem.g)} g` : kalem.por}, ${sayi(kalem.k)} kcal` }, { ad: `${buyukBas(gunMetni)} ${OGUN_AD[ogun]}`, once: kalemOzeti(hedefL), sonra: kalemOzeti([...hedefL, kalem]) }],
        metin: `Favorilerinden ${b.ad.replace(/\s*\(.*?\)/g, '').toLocaleLowerCase('tr')}, ${gunMetni} ${OGUN_YON[ogun]} ekleyeyim mi? Öğünü değiştirmek istersen “akşama” diye yaz.`, adimlar: ['Favorilerine baktım', `${b.ad} buldum`, `Porsiyon: ${kalem.por}`] });
    }
    case 'sonSil': {
      const x = sonEklenen(s, bugun);
      if (!x) return ret('Bugün eklenmiş bir yemek bulamadım; silinecek bir şey yok.', { eylemler: [{ tip: 'git', rota: 'ogunler', ad: 'Öğünler ekranını aç' }] });
      return onay({ tur: 'sonSil', tarih: bugun, ogun: x.ogun, id: x.kalem.id }, { baslik: 'Son ekleneni sil', tehlike: true, satirlar: [{ ad: `${OGUN_BUYUK[x.ogun]}: ${x.kalem.ad.replace(/\s*\(.*?\)/g, '')}`, once: `${sayi(x.kalem.k || 0)} kcal`, sonra: 'silinir' }],
        not: 'Bu bir silme. Yanlış kalemse Vazgeç de; öğünler ekranından seçerek silebilirsin.', metin: `Bugün en son eklenen ${x.kalem.ad.replace(/\s*\(.*?\)/g, '').toLocaleLowerCase('tr')} (${OGUN_AD[x.ogun]}) görünüyor. Sileyim mi?`, adimlar: ['Bugünün öğünlerini açtım', 'Ekleme saatine göre en sonuncuyu buldum'] });
    }
    case 'tema': {
      const once = p.tema || 'koyu';
      if (once === e.tema) return C(`Zaten ${TEMA_AD[once].toLocaleLowerCase('tr')} temadasın.`, { eylemler: [altSayfaEylemi('gorunum')], adimlar: ['Görünüm ayarına baktım'] });
      return onay(e, { baslik: 'Tema', satirlar: [{ ad: 'Tema', once: TEMA_AD[once], sonra: TEMA_AD[e.tema] }], metin: sec(X, 'eylem-tema', [`${TEMA_AD[e.tema]} temaya geçeyim mi?`, `Görünümü ${TEMA_AD[e.tema].toLocaleLowerCase('tr')} temaya alayım mı?`]), adimlar: ['Görünüm ayarına baktım', `Şimdiki tema: ${TEMA_AD[once]}`] });
    }
    case 'hareketAzalt':
      return C('Kiloa’da ayrı bir hareket düğmesi yok: animasyonlar telefonundaki “animasyonları kaldır” ayarını izler. Telefonda açarsan bütün hareketler kendiliğinden durur. Ayarı ben değiştiremem.', { eylemler: [altSayfaEylemi('gorunum')], adimlar: ['Görünüm ayarına baktım', 'Hareket ayarı telefonda'] });
    case 'hatirlatma': {
      const ay = hatirlatmaAyarlari(s);
      const idler = e.id ? [e.id] : HATIRLATMALAR.map((x) => x.id);
      if (!e.id && e.saat) return ret('Hangi hatırlatmayı o saate kurayım: tartı, öğle, akşam ya da su?', { ciplar: [`Tartı hatırlatmasını ${e.saat}'e kur`, `Su hatırlatmasını ${e.saat}'e kur`] });
      const yeni = structuredClone(ay);
      for (const id of idler) {
        yeni[id].acik = e.acik;
        if (e.saat) { if (id === 'su') yeni.su.bas = e.saat; else yeni[id].saat = e.saat; }
      }
      if (e.saat && e.id === 'su' && yeni.su.bas >= yeni.su.bit) return ret(`Su hatırlatması ${yeni.su.bit}'te bitiyor; başlangıcı ondan önce olmalı.`, { eylemler: [altSayfaEylemi('hatirlatma')] });
      const yaz = (x, id) => `${x.acik ? 'açık' : 'kapalı'}${x.acik ? `, ${id === 'su' ? `${x.bas}–${x.bit}` : x.saat}` : ''}`;
      const satirlar = idler.filter((id) => JSON.stringify(ay[id]) !== JSON.stringify(yeni[id])).map((id) => ({ ad: HAT_AD[id], once: yaz(ay[id], id), sonra: yaz(yeni[id], id) }));
      if (!satirlar.length) return C(e.id ? `${HAT_AD[e.id]} hatırlatması zaten ${yaz(ay[e.id], e.id)}.` : `Hatırlatmaların zaten ${e.acik ? 'açık' : 'kapalı'}.`, { eylemler: [altSayfaEylemi('hatirlatma')], adimlar: ['Hatırlatma ayarlarına baktım'] });
      return onay({ tur: 'hatirlatma', yeni }, { baslik: 'Hatırlatmalar', satirlar: satirlar.slice(0, 6), not: hatirlatmaNotu(),
        metin: e.id ? `${HAT_AD[e.id]} hatırlatmasını ${e.acik ? (e.saat ? `saat ${e.saat} olarak kurayım` : 'açayım') : 'kapatayım'} mı?` : `Bütün hatırlatmaları ${e.acik ? 'açayım' : 'kapatayım'} mı?`, adimlar: ['Hatırlatma ayarlarına baktım', `${satirlar.length} hatırlatma değişecek`] });
    }
    case 'orucBasla': {
      if (kayit) return ret(`${KAYIT.oruc} Bu yüzden orucu başlatmıyorum; düzenli öğünler ve bol su en iyisi.`, { adimlar: ['Sağlık bilgilerine baktım', 'Kayıt modunda oruç kapalı'], tepki: 'yumusak' });
      const o = s.oruc || {};
      if (o.baslangic) return ret(`Oruç zaten sürüyor: ${saatYaz(((simdi.getTime()) - o.baslangic) / 3600000)} oldu.`, { ciplar: ['Oruç ne kadar kaldı?', 'Orucu bitir'] });
      const plan = e.plan || o.plan || 16;
      if (!ORUC_PLANLARI.includes(plan)) return ret(`${plan} saatlik plan yok; 12, 14, 16, 18 ya da 20 saat seçebilirsin.`);
      const bitis = new Date(simdi.getTime() + plan * 3600000);
      return onay({ tur: 'orucBasla', plan }, { baslik: 'Aralıklı oruç', satirlar: [{ ad: 'Oruç', once: 'kapalı', sonra: `${plan}:${24 - plan}, bitiş ${bitis.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}` }],
        not: 'Su, sade çay ve kahve serbest. Baş dönmesi ya da halsizlik olursa orucu bitir.', metin: `${plan}:${24 - plan} orucu şimdi başlatayım mı?`, adimlar: ['Oruç ayarına baktım', `Plan: ${plan} saat`] });
    }
    case 'orucBitir': case 'orucIptal': {
      const o = s.oruc || {};
      if (!o.baslangic) return ret('Şu an süren bir oruç yok.', kayit ? {} : { ciplar: ['Orucu başlat'] });
      const saat = (simdi.getTime() - o.baslangic) / 3600000;
      return onay({ tur: e.tur }, { baslik: e.tur === 'orucIptal' ? 'Orucu iptal et' : 'Orucu bitir', satirlar: [{ ad: 'Oruç', once: `${saatYaz(saat)} sürdü`, sonra: e.tur === 'orucIptal' ? 'kaydedilmeden kapanır' : 'geçmişe yazılır' }],
        metin: e.tur === 'orucIptal' ? 'Orucu kaydetmeden kapatayım mı?' : `${saatYaz(saat)} oldu. Orucu bitirip geçmişe yazayım mı?`, adimlar: ['Süren orucu buldum', `Geçen süre: ${saatYaz(saat)}`] });
    }
    case 'orucDurum': {
      if (kayit) return C(KAYIT.oruc, { adimlar: ['Sağlık bilgilerine baktım'], tepki: 'yumusak' });
      const o = s.oruc || {};
      if (!o.baslangic) { const son = o.gecmis?.at(-1); return C(`Şu an süren bir oruç yok.${son ? ` Son orucun ${saatYaz(son.saat)} sürdü.` : ''}`, { ciplar: ['Orucu başlat'], adimlar: ['Oruç kaydına baktım'] }); }
      const gecen = (simdi.getTime() - o.baslangic) / 3600000;
      const plan = o.plan || 16;
      const kalan = plan - gecen;
      return C(kalan > 0 ? `${saatYaz(gecen)} oldu; ${plan} saatlik hedefe ${saatYaz(kalan)} kaldı.` : `${saatYaz(gecen)} oldu; ${plan} saatlik hedef tamam. İstersen orucu bitirebilirsin.`, { ciplar: ['Orucu bitir'], adimlar: ['Oruç başlangıcını okudum', `Plan: ${plan} saat`] });
    }
    case 'hedefDegistir':
      return C('Bu hedef elle yazılmaz: hedef kilon, hızın ve hareket düzeyinden hesaplanır; kalori tabanı ve en çok açık sınırı hep korunur. “Hedef kilomu 80 yap” ya da “hızımı yavaşa al” dersen onay kartı açarım; hepsi Profil sayfasında da var.', { eylemler: [altSayfaEylemi('profil')], adimlar: ['İsteğini okudum', 'Hedefler yalnız profil formunda değişir'] });
    case 'git': {
      const h = HEDEFLER.find((x) => x.id === e.hedef);
      const ey = altSayfaEylemi(e.hedef);
      return C(sec(X, 'eylem-git', [`${h.ad} açılıyor.`, `${h.ad} ekranını açıyorum.`]), { eylemler: [ey], adimlar: [`${h.ad} yerini buldum`] });
    }
    case 'sorguSu': {
      const bas = gunEkle(haftaBaslangici(bugun), e.hafta * 7);
      const son = e.hafta ? gunEkle(bas, 6) : bugun;
      let top = 0, gunSay = 0;
      for (let a = bas; a <= son; a = gunEkle(a, 1)) { const v = s.gunler?.[a]?.su || 0; top += v; if (v) gunSay++; }
      const bardak = p.bardak || 250;
      const ne = e.hafta ? 'Geçen hafta (pazartesi–pazar)' : 'Bu hafta (pazartesiden bugüne)';
      if (!top) return C(`${ne} yazılmış su yok.`, { eylemler: [{ tip: 'suEkle', ad: '1 bardak su ekle', ml: bardak }], adimlar: ['Haftanın günlerine baktım'] });
      return C(`${ne} toplam ${ml(top)} su içtin; bu yaklaşık ${sayi(top / bardak)} bardak (${sayi(bardak)} ml). ${gunSay} gün su yazdın.`, { adimlar: ['Haftanın günlerini topladım', `${gunSay} günde su kaydı var`], ciplar: ['Suyum ne durumda?'] });
    }
    case 'sorguTarti': {
      const son = [...(s.tarti || [])].sort((a, b) => (a.t < b.t ? -1 : 1)).at(-1);
      if (!son) return C('Henüz hiç tartı yazmadın.', { eylemler: [{ tip: 'tarti', ad: 'Tartı yaz' }], adimlar: ['Tartı kayıtlarına baktım'] });
      const f = gunFarki(son.t, bugun);
      return C(`En son ${f <= 0 ? (f === 0 ? 'bugün' : son.t.split('-').reverse().join('.')) : f === 1 ? 'dün' : `${f} gün önce`} tartıldın: ${kgYaz(son.kg)}.${f >= 7 && !kayit ? ' Bir haftayı geçti; yarın sabah tartılmak iyi olur.' : ''}`, { adimlar: ['Tartı kayıtlarını sıraladım', `Son kayıt: ${son.t}`], eylemler: f >= 1 ? [{ tip: 'tarti', ad: 'Tartı yaz' }] : [] });
    }
    case 'sorguOrtalama': {
      if (kayit) return C('Hamilelikte ve emzirirken Kiloa yalnız kayıt tutar; tartı ortalamasını ve değişimini doktorun izler.', { adimlar: ['Sağlık bilgilerine baktım'], tepki: 'yumusak' });
      const bas = gunEkle(haftaBaslangici(bugun), -7);
      const l = (s.tarti || []).filter((x) => x.t >= bas && x.t <= gunEkle(bas, 6) && Number.isFinite(x.kg));
      if (!l.length) return C('Geçen hafta (pazartesi–pazar) tartı yazılmamış.', { adimlar: ['Geçen haftanın tartılarına baktım'] });
      const ort = l.reduce((a, x) => a + x.kg, 0) / l.length;
      return C(`Geçen hafta (pazartesi–pazar) ${l.length} tartıdan ortalaman ${kgYaz(ort)}.${l.length < 3 ? ' Ortalama için haftada en az 3 tartı daha güvenilir.' : ''}`, { adimlar: ['Geçen haftanın tartılarını buldum', `${l.length} tartının ortalamasını aldım`], ciplar: ['Kilom nasıl gidiyor?'] });
    }
    default: return null;
  }
}
const saatOgunu = (h) => (h >= 5 && h < 11 ? 'kahvalti' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 22 ? 'aksam' : 'ara');
const saatYaz = (h) => `${Math.floor(h)} sa ${String(Math.floor((h % 1) * 60)).padStart(2, '0')} dk`;
export function hatirlatmaAyarlari(s) {
  const h = s.hatirlatma || {};
  const o = {};
  for (const [k, v] of Object.entries(HATIRLATMA_VARSAYILAN)) o[k] = { ...v, ...(h[k] || {}) };
  return o;
}
// Favori besinin ilk porsiyonu (yemekSec.js porsiyon ekranıyla aynı biçim); porsiyonu yoksa 100 g
export function favoriKalemi(b) {
  const p = Array.isArray(b.por) && b.por[0];
  const g = p ? p[1] : 100;
  return { fid: b.id, ad: b.ad, g: Math.round(g), por: p ? p[0] : 'gram', mik: p ? 1 : 100, ...besinDeger(b, g) };
}
// Bugün en son eklenen kalem: ekleme saati en büyük olan; eşitlikte listede sonra gelen
export function sonEklenen(s, tarih) {
  let en = null;
  for (const [oi, o] of OGUNLER.map((x) => x.id).entries()) {
    (s.gunler?.[tarih]?.ogun?.[o] || []).forEach((k, i) => {
      const p = [k.saat ?? -1, i, oi];
      if (!en || p[0] > en.p[0] || (p[0] === en.p[0] && (p[1] > en.p[1] || (p[1] === en.p[1] && p[2] > en.p[2])))) en = { p, ogun: o, kalem: k };
    });
  }
  return en;
}

// ---------- 3. Uygulama ve geri alma (yalnız "Onayla" ile) ----------
const YOK = Symbol('yok');
const yolOku = (s, y) => y.reduce((o, k) => (o == null || o === YOK || !(k in Object(o)) ? YOK : o[k]), s);
function yolYaz(s, y, v) {
  let o = s;
  for (const k of y.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  if (v === YOK) delete o[y.at(-1)]; else o[y.at(-1)] = v;
}
const kopya = (v) => (v === YOK ? YOK : v === undefined ? undefined : structuredClone(v));
// Değişecek yollar (önceki hâl bunlardan alınır): dar tutulur, başka kayda dokunulmaz
function yollar(s, e) {
  const gunYolu = (t, alt) => (s.gunler?.[t] ? [['gunler', t, ...alt]] : [['gunler', t]]);
  switch (e.tur) {
    case 'suEkle': return gunYolu(e.tarih, ['su']);
    case 'suHedef': return [['profil', 'suHedef']];
    case 'bardak': return [['profil', 'bardak']];
    case 'tartiYaz': case 'tartiSil': return [['tarti'], ['profil', 'kilo']];
    case 'olcuYaz': return [['olcum']];
    case 'ogunKopya': case 'sablonEkle': case 'favoriEkle': return [...gunYolu(e.tarih, ['ogun', e.hedef]), ['son']];
    case 'ogunTasi': return gunYolu(e.tarih, ['ogun']);
    case 'sonSil': return gunYolu(e.tarih, ['ogun', e.ogun]);
    case 'tema': return [['profil', 'tema']];
    case 'hatirlatma': return [['hatirlatma']];
    case 'orucBasla': case 'orucBitir': case 'orucIptal': return [['oruc']];
    // ==== 119/mebran-plan ==== plan koçu eylemleri (js/mebraPlan.js): rutin adımı, alışveriş, plandan öğün, yumuşatma, yoğun mod
    case 'planAdim': return [['plan', 'gunluk', e.tarih]];
    case 'planAlindi': return [['plan', 'alisveris']];
    case 'planYedim': return [...gunYolu(e.tarih, ['ogun', e.hedef]), ['son'], ...(e.akisId ? [['plan', 'gunluk', e.tarih]] : [])];
    case 'planYumusat': return e.alan === 'pencere' ? [['plan', 'hedefler', 'pencere']] : [['plan', 'akis']];
    case 'yogunKapat': return [['plan', 'yogunMod']];
    default: return EK_TUR[e.tur]?.yollar(s, e) || [];
  }
}
// Başka modülün eylem türü (js/mebraKomut.js 'toplu'): { yollar(s, e), denetle(s, e), uygula(e) }; onay ve geri alma ortaktır
const EK_TUR = {};
export function eylemTuruEkle(tur, x) { EK_TUR[tur] = x; }
// Son eylemin önceki hâli (yalnız bir tane; sohbet kapanınca boşalır: geriBellegiBosalt)
let sonGeri = null;
export const geriVar = (id) => !!sonGeri && sonGeri.id === id;
export function geriBellegiBosalt() { sonGeri = null; }

// Uygula: { tamam, id } ya da { tamam: false, neden }. Kayıt modunda oruç başlamaz; sınırlar burada da denetlenir.
export function eylemUygula(e, { id = eid(), simdi = new Date() } = {}) {
  const s = store.get();
  const hata = denetle(s, e);
  if (hata) return { tamam: false, neden: hata };
  const yl = yollar(s, e);
  const once = yl.map((y) => [y, kopya(yolOku(s, y))]);
  switch (e.tur) {
    case 'suEkle': store.guncelle(() => { const g = gun(e.tarih); g.su = Math.max(0, (g.su || 0) + e.ml); }); break;
    case 'suHedef': store.guncelle((d) => { d.profil.suHedef = e.ml; }); break;
    case 'bardak': store.guncelle((d) => { d.profil.bardak = e.ml; }); break;
    case 'tartiYaz': tartiKaydet(e.tarih, e.kg); break;
    case 'tartiSil': tartiSil(e.tarih); break;
    case 'olcuYaz': store.guncelle((d) => {
      let k = d.olcum.find((o) => o.t === e.tarih);
      if (!k) { k = { t: e.tarih }; d.olcum.push(k); d.olcum.sort((a, b) => a.t.localeCompare(b.t)); }
      k[e.bolge] = e.cm;
    }); break;
    case 'ogunKopya': kalemleriEkle(ogunKalemleri(s, e.kaynakTarih, e.kaynak), e.tarih, e.hedef); break;
    case 'sablonEkle': kalemleriEkle(sablonlar().find((x) => x.id === e.sablon).kalemler, e.tarih, e.hedef); break;
    case 'favoriEkle': store.guncelle((d) => { gun(e.tarih).ogun[e.hedef].push({ id: uid(), ...e.kalem, ...saatEk(e.tarih) }); d.son = [e.kalem.fid, ...(d.son || []).filter((y) => y !== e.kalem.fid)].slice(0, 40); }); break;
    case 'ogunTasi': store.guncelle(() => { const g = gun(e.tarih); g.ogun[e.hedef].push(...g.ogun[e.kaynak]); g.ogun[e.kaynak] = []; }); break;
    case 'sonSil': store.guncelle(() => { const g = gun(e.tarih); g.ogun[e.ogun] = g.ogun[e.ogun].filter((x) => x.id !== e.id); }); break;
    case 'tema': store.guncelle((d) => { d.profil.tema = e.tema; }); break;
    case 'hatirlatma': store.guncelle((d) => { d.hatirlatma = structuredClone(e.yeni); }); break;
    case 'orucBasla': store.guncelle((d) => { d.oruc.plan = e.plan; d.oruc.baslangic = simdi.getTime(); }); break;
    case 'orucIptal': store.guncelle((d) => { d.oruc.baslangic = null; }); break;
    case 'orucBitir': store.guncelle((d) => {
      const saat = (simdi.getTime() - d.oruc.baslangic) / 3600000;
      d.oruc.gecmis = [...(d.oruc.gecmis || []), { t: anahtar(simdi), saat: Math.round(saat * 10) / 10, plan: d.oruc.plan }].slice(-200);
      d.oruc.baslangic = null;
    }); break;
    // ==== 119/mebran-plan ====
    case 'planAdim': store.guncelle((d) => { planIsaretle(d, e.tarih, e.akisId); }); break;
    case 'planAlindi': store.guncelle((d) => { for (const g of d.plan.alisveris || []) for (const x of g.ogeler || []) if (x.id === e.oge) x.alindi = true; }); break;
    case 'planYedim': kalemleriEkle([e.kalem], e.tarih, e.hedef); if (e.akisId) store.guncelle((d) => { planIsaretle(d, e.tarih, e.akisId); }); break;
    case 'planYumusat': store.guncelle((d) => {
      if (e.alan === 'pencere') { d.plan.hedefler = { ...(d.plan.hedefler || {}), pencere: { ...e.yeni } }; return; }
      const x = (d.plan.akis || []).find((y) => y.id === e.akisId);
      x.saat = e.yeni.saat;
      if (e.yeni.bitis) x.bitis = e.yeni.bitis;
    }); break;
    case 'yogunKapat': store.guncelle((d) => { d.plan.yogunMod = { ...d.plan.yogunMod, acik: false, bitis: anahtar(simdi) }; }); break;
    default: if (!EK_TUR[e.tur]) return { tamam: false, neden: 'bilinmeyen' }; EK_TUR[e.tur].uygula(e, simdi);
  }
  sonGeri = { id, once };
  // Hatırlatma sohbetten açıldıysa izin burada, bir kez istenir (eskiden hiç istenmiyor, bildirim sessizce gelmiyordu)
  for (const [y, v] of once) if (y.at(-1) === 'hatirlatma') hatirlatmaIzni(v, yolOku(store.get(), y));
  return { tamam: true, id };
}
// Geri al: son eylemin değiştirdiği yolları önceki hâline birebir döndürür
export function geriAl(id) {
  if (!geriVar(id)) return false;
  const { once } = sonGeri;
  store.guncelle((d) => { for (const [y, v] of once) yolYaz(d, y, kopya(v)); });
  sonGeri = null;
  return true;
}
// Uygulama anında da sınır ve güvenlik denetimi (kart eski kalmış olabilir)
function denetle(s, e) {
  switch (e.tur) {
    case 'suEkle': return Math.abs(e.ml) > 0 && Math.abs(e.ml) <= SINIR.suTek ? null : 'sinir';
    case 'suHedef': return e.ml == null || (e.ml >= SINIR.suHedef[0] && e.ml <= SINIR.suHedef[1]) ? null : 'sinir';
    case 'bardak': return e.ml >= SINIR.bardak[0] && e.ml <= SINIR.bardak[1] ? null : 'sinir';
    case 'tartiYaz': return e.kg >= SINIR.tarti[0] && e.kg <= SINIR.tarti[1] ? null : 'sinir';
    case 'tartiSil': return (s.tarti || []).some((x) => x.t === e.tarih) ? null : 'yok';
    case 'olcuYaz': return e.cm >= SINIR.olcu[0] && e.cm <= SINIR.olcu[1] ? null : 'sinir';
    case 'ogunKopya': return ogunKalemleri(s, e.kaynakTarih, e.kaynak).length ? null : 'yok';
    case 'sablonEkle': return sablonlar().some((x) => x.id === e.sablon) ? null : 'yok';
    case 'ogunTasi': return ogunKalemleri(s, e.tarih, e.kaynak).length && e.kaynak !== e.hedef ? null : 'yok';
    case 'sonSil': return ogunKalemleri(s, e.tarih, e.ogun).some((x) => x.id === e.id) ? null : 'yok';
    case 'tema': return TEMA_AD[e.tema] ? null : 'sinir';
    case 'orucBasla': return kayitModu(s.profil) ? 'kayit' : s.oruc?.baslangic ? 'suruyor' : ORUC_PLANLARI.includes(e.plan) ? null : 'sinir';
    case 'orucBitir': case 'orucIptal': return s.oruc?.baslangic ? null : 'yok';
    // ==== 119/mebran-plan ==== plan yoksa ya da öğe değiştiyse yazılmaz; plandan öğünde kalori sınırı
    case 'planAdim': return s.plan && e.akisId && !s.plan.gunluk?.[e.tarih]?.[e.akisId] ? null : 'yok';
    case 'planAlindi': return (s.plan?.alisveris || []).some((g) => (g.ogeler || []).some((x) => x.id === e.oge && !x.alindi)) ? null : 'yok';
    case 'planYedim': return !s.plan ? 'yok' : e.kalem && e.kalem.k >= 0 && e.kalem.k <= SINIR.planOgun ? null : 'sinir';
    case 'planYumusat': return !s.plan ? 'yok' : e.alan === 'pencere' ? (/^\d{2}:\d{2}$/.test(e.yeni?.bas) && /^\d{2}:\d{2}$/.test(e.yeni?.bit) ? null : 'sinir') : (s.plan.akis || []).some((x) => x.id === e.akisId) && /^\d{2}:\d{2}$/.test(e.yeni?.saat) ? null : 'yok';
    case 'yogunKapat': return s.plan?.yogunMod && s.plan.yogunMod.acik !== false ? null : 'yok';
    default: return EK_TUR[e.tur]?.denetle(s, e) ?? null;
  }
}
// 119/mebran-plan: s.plan.gunluk[tarih][akisId] = true
function planIsaretle(d, tarih, akisId) {
  d.plan.gunluk = d.plan.gunluk || {};
  d.plan.gunluk[tarih] = { ...(d.plan.gunluk[tarih] || {}), [akisId]: true };
}
export const RED_METNI = { sinir: 'Bu değer sınırların dışında; yazmadım.', yok: 'Bu arada kayıt değişmiş; yapacak bir şey kalmadı.', kayit: KAYIT.oruc, suruyor: 'Oruç zaten sürüyor.', bilinmeyen: 'Bunu yapamadım.' };

// ---------- 4. Arayüz yardımcısı: Araçlar ve ayarlar altındaki sayfayı aç (views/daha.js satırına dokunur) ----------
export async function altSayfaAc(alt) {
  const { ortak } = await import('./ortak.js');
  ortak.git('daha');
  for (let i = 0; i < 40; i++) {
    const b = document.querySelector(`#icerik [data-e="${alt}"]`);
    if (b) { b.click(); return true; }
    await new Promise((r) => setTimeout(r, 75));
  }
  return false;
}

// ---------- 5. Asistan motoruna bağlantı: anla() bu işlevi çağırır ----------
// Eylem cümlesi ise { niyet: 'eylem', eylem } döner; değilse null (cümle öbür niyetlere kalır)
export function eylemNiyeti(metin, ek = {}) {
  const e = eylemAyristir(metin, ek);
  return e ? { niyet: 'eylem', eylem: e } : null;
}
// Mevcut gün ve öğün yardımcıları dışa (testler)
export { gunOku };
