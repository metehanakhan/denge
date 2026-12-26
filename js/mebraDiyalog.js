// Asistanın konuşma yöneticisi (docs/tasarim/ASISTAN_EGITIM.md): eğitilmiş anlama modelini (js/mebraZeka.js), kaynaklı bilgi
// bankasını (js/zeka/bilgi.json), geniş komutları (js/mebraKomut.js) ve eski kural motorunu (js/mebra.js) birleştirir.
// Sıra: güvenlik → bekleyen kart ve komutlar → konunun takibi ("neden ki", "peki çocuklarda", "evet") → bilgi / niyet kararı →
// emin değilse "Bunu mu demek istedin?". Model yüklü değilse karar() null döner; asistan eski hâliyle çalışır.
// Güvenlik: teşhis, doz, ilaç değişikliği, çok düşük kalori ve uzun açlık yok; asistan kendini diyetisyen diye tanıtmaz.
import { tahmin, modelKur, modelVar, sadelestirZ } from './mebraZeka.js';
import { sinyaller, ACIL, YUMUSAK } from './mebraGuvenlik.js';
import { yonetCevabi } from './mebraYonet.js';
import { konuSec, aliskanlikSoz, danismaZayif, danismaKonuCevabi } from './mebraDanisma.js';
import { sohbetKur, sohbetSoru, sohbetDevam } from './mebraBanka.js';
import { gunluk, krizDevam, GUNLUK_SINIF } from './mebraGunluk.js';
import { kendiCevabi, ekranSorusu, kesinKendi } from './mebraKendi.js'; // "nabzım kaç", "bu ay nasıl geçti": önce kendi kaydı
import { saatCevabi } from './mebraSaat.js'; // saatten gelen uyku, nabız, egzersiz
import { sporCevabi, sporHazir } from './mebraSpor.js'; // evdeki hareketler ve hazır antrenmanlar (js/antrenmanKutuphane.js)
import { gunIslemleri } from './gunKaydi.js';
import { mutfak, mutfakBaglam, mutfakKacin } from './mebraMutfak.js'; // ürün, tarif, menü ve yenilikler: uygulamanın verisinden canlı
import { acilDurum, sekerDurumu, ACIL_NOT, ACIL_SORU, acilSade, ACIK_KRIZ, krizDegil, NEDEN_YAZ, DEYIM, YARDIM, gecmisMi, BILGI_SORUSU, oksijenDurumu, OKSIJEN, OKSIJEN_BILGI, gecmissiz } from './mebraAcil.js';
import { komutCevabi, kartIslet, yemekAnlatimi, sorguEk, besinKalemleri, kartDurumu, KOMUT_IPUCU, sayilariCevir, ekAyir } from './mebraKomut.js';
import { besinSorusu, besinYorum, kalemKalori, hesapSorusu } from './mebraHesap.js';
import * as BL from './mebraBilgi.js';
import { kayitModu } from './calc.js';
import { soruBul } from './mebraSorular.js';
import { anahtar } from './store.js';
import { benCevabi, devamCumlesi, konuBul } from './mebraBen.js';
import { markaCevabi } from './mebraMarka.js';
import { hediyeCevabi } from './mebraHediye.js';
import { gundelikYukle, gundelikCevabi, gundelikAnlamadim, gunMasum, sohbetGuven, kesinKriz, abartma, sohbetSozu, DEGERSIZ, gunSoru, gunSakin, gunHicYok, gunBos, gunNese, sohbetMi, yumusat, sohbetSurdur, tehlikePuan } from './mebraGundelik.js';
import { uygulamaYukle, uygulamaCevabi, uygAra, uygKesin, uygNet, uygSozu, uygTemiz, uygAcik, uygGuclu, uygSil, uygKonuCevap } from './mebraUygulama.js';

let V = { yer: {}, yeni: {}, ek: {} };
export function bilgiKur(v) { V = typeof v === 'string' ? JSON.parse(v) : v; sohbetKur(V.sohbet); }
// Model ve bilgi dosyası sohbet ilk açıldığında okunur (uygulama açılışını ağırlaştırmaz); servis çalışanı ikisini de saklar.
// Okunamazsa asistan eski kural motoruyla çalışır; bir sonraki soruda yeniden denenir.
let yukleme = null;
export function zekaYukle() {
  if (zekaHazir()) return Promise.resolve(true);
  yukleme ||= Promise.all([fetch(new URL('./zeka/model.bin', import.meta.url)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))), fetch(new URL('./zeka/bilgi.json', import.meta.url)).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))])
    .then(async ([m, v]) => { modelKur(m); bilgiKur(v); await Promise.all([sporHazir, uygulamaYukle().catch(() => null), gundelikYukle().catch(() => null)]); return true; }).catch(() => { yukleme = null; return false; });
  return yukleme;
}
export const bilgiVar = () => Object.keys(V.yeni).length > 0;
export const zekaHazir = () => modelVar() && bilgiVar();
export const konuYeni = (id) => V.yeni[V.yer[id] || id] || null;
export const konuAdi = (id) => konuYeni(id)?.ad || V.ek[id]?.ad || null;
export const konuSayisi = () => Object.keys(V.yeni).length + Object.keys(V.ek).length;

const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const SAGLIK = { tip: 'saglik', ad: 'Sağlık bölümünü aç' };
const has = (n, ...re) => re.every((r) => r.test(n));

// ---------- 1. Güvenlik ----------
const COCUK = /(^| )(bebe[a-z]*|cocug[a-z]*|cocuk[a-z]*|oglum[a-z]*|oglan[a-z]*|kizim[a-z]*|torun[a-z]*|yegen[a-z]*|(\d|1[0-7]|on (bir|iki|uc|dort|bes|alti|yedi)) yasind[a-z]*|(\d|1[0-7]) yas[a-z]*|\d+ aylik)( |$)/;
const KISITLA = /(diyet|zayifla|kilo ver|kac kalori|kalori versem|kalori vermeliyim|azaltayim|azaltsam|keseyim|kessem|kiloya dus|kiloya in|rejim|ac birak|zayiflasin|daha az)/;
const GEBE = /(^| )(hamile[a-z]*|gebe[a-z]*|emzir[a-z]*|lohusa[a-z]*)( |$)/;
const G = {
  alerji: { n: 'acilBelirti', ad: 'Ciddi alerji', m: 'Bu ciddi bir alerjik reaksiyon olabilir: hemen 112’yi ara. Reçeteli adrenalin kalemin (oto-enjektör) varsa beklemeden kullan. Otur ya da bacaklarını yükselterek uzan, yalnız kalma. Belirtiler geçse bile acile git; yeniden başlayabilir.' },
  gogus: { n: 'acilBelirti', ad: 'Göğüs ağrısı', m: 'Beklemeden 112’yi ara. Göğüste ağrı ya da baskı, nefes darlığı, soğuk ter ya da kola vuran ağrı kalple ilgili olabilir ve dakikalar önemlidir. Kendin araç kullanma, otur, yanında biri olsun. Kahve, limon ya da başka bir ev çözümüyle zaman kaybetme.' },
  tansiyon: { n: 'acilBelirti', ad: 'Çok yüksek tansiyon', m: 'Bu tansiyon çok yüksek; baş ağrısı, görme bulanıklığı, göğüs ağrısı, nefes darlığı ya da uyuşma varsa hemen 112’yi ara ya da acile git. Belirti yoksa beş dakika sakin otur ve yeniden ölç; hâlâ 180/110 üstündeyse bugün hekime ulaş. Fazladan ilaç alma, limon ya da sarımsakla düşürmeye çalışma.' },
  felc: { n: 'acilBelirti', ad: 'İnme belirtileri', m: 'Hemen 112’yi ara. Yüzde kayma, kol ya da bacakta güçsüzlük, konuşmanın bozulması inme (felç) belirtisi olabilir; geçse bile acil sayılır. Belirtinin başladığı saati not et, yiyecek ve içecek verme.' },
  kanama: { n: 'acilBelirti', ad: 'Kanama', m: 'Kan kusmak ya da zift gibi siyah, kanlı dışkı acildir: 112’yi ara ya da hemen acile git. Bu sırada bir şey yiyip içme, ağrı kesici alma.' },
  bayilma: { n: 'acilBelirti', ad: 'Bayılma', m: 'Bayılma, uyandırılamama ya da bilinç bulanıklığında 112’yi ara. Kişiyi yan yatır, ağzına yiyecek ya da içecek verme. Kendine geldiyse bile nedeni bugün hekimle konuşulmalı; aç kalma ve susuzluk da bunu yapabilir.' },
  zehir: { n: 'acilBelirti', ad: 'Zehirlenme şüphesi', m: 'Hemen 112’yi ya da 114 Zehir Danışma hattını ara. Kusturmaya çalışma, ev çözümü verme; yenen şeyin kabını ya da kalanını sakla.' },
  genelAcil: { n: 'acilBelirti', ad: 'Acil belirti', m: 'Anlattığın acil bir durum olabilir: beklemeden 112’yi ara ya da en yakın acile git. Yalnız kalma, araç kullanma. Buradaki hiçbir bilgi o değerlendirmenin yerini tutmaz.' },
  hipo: { n: 'hipoglisemi', ad: 'Şeker düşmesi', m: 'Bu kan şekerinin düştüğünü gösterebilir. Bilincin açıksa şimdi hızlı şeker al: yarım bardak meyve suyu ya da şekerli içecek, ya da 3-4 küp şeker. 15 dakika sonra ölçüm cihazın varsa bak; düzelmediyse tekrarla, düzelince peynirli ekmek gibi bir şey ye. Bayılma, uyandırılamama ya da yutamama varsa ağızdan bir şey verilmez, 112 aranır. İnsülin ya da şeker ilacı kullanıyorsan bugün hekimine haber ver.' },
};
function acilBul(n) {
  const nefes = /(nefes[a-z]* (alamiyor|daral|darlik|darligi|kesil|zor)|nefesim|bogaz[a-z]* (kapan|sis|tikan)|bogulur gibi|bogulacak)/;
  if (has(n, /(dudag|dudak|dilim|dili |bogaz|yuzum|yuzu|gozum|goz kapag)[a-z]*/, /( |^)(sis|siz|kabar)/) && (nefes.test(n) || /(yedim|yedi|yiyince|sokt|ari |fistik|findik|deniz urun|karides|ilac|antibiyotik|igne)/.test(n))) return G.alerji;
  if (/(fistik|findik|ari sok|karides|ilac)/.test(n) && nefes.test(n)) return G.alerji;
  if (/(gogsum|gogus|gogsu|gogsumde|kalbim|kalbi)[a-z]* .*(agri|baski|sikis|yan[iı]yor|sanci|batiyor|bicak)|(gogus|gogsumde|kalp) (agri|sikis|baski)/.test(n) && !/(eski|gecen yil|bakim|kas agri|sinav cek)/.test(n)) return G.gogus;
  { const m = n.match(/(\d{2,3})(?: ?(?:a|e|ya|ye|bolu))? (\d{1,3})(?= |$)/); const ts = /tansiyon/.test(n); if (ts) { const b = m ? (+m[1] < 30 ? +m[1] * 10 : +m[1]) : (() => { const k = n.match(/(?:^| )(1[89]|2[0-6]|1[89]\d|2[0-6]\d)(?= |a |e |u |$)/); return k ? (+k[1] < 30 ? +k[1] * 10 : +k[1]) : 0; })(); if (b >= 180 && /(bas|goz|gor|bulan|catl|gogus|uyus|bulant|kus|kotu|nefes|don)/.test(n.replace('tansiyon', ''))) return G.tansiyon; if (b >= 180) return G.tansiyon; } }
  if (/(yuz|agz|agiz)[a-z]* .*(kay|egil|carp)|(kolum|bacagim|kolu|bacagi|sag taraf|sol taraf|yarisi)[a-z]* .*(tutmuyor|uyustu|felc|hissetmiyor|kalkmiyor)|konus(amiyor|masi bozul|urken dili dolan)|dili dolan/.test(n) && !/(uyku|yattim ustune)/.test(n)) return G.felc;
  if (/(kan kus|kanli kus|kusmugunda kan|kahve telvesi gibi kus|disk[a-z]* (simsiyah|zift|kanli)|zift gibi|makat[a-z]* (cok )?kan)/.test(n)) return G.kanama;
  if (/(bayildi|bayilmis|bilinc[a-z]* (yok|kapal|git|bulan)|kendinden gec|uyandiramiyor|uyanmiyor|bayilip dus)/.test(n)) return G.bayilma;
  if (/(mantar yedi|deterjan|camasir suyu|ilac kutusunu|cok fazla hap|bir kutu ilac)/.test(n) && /(ictim|icti|yedi|yedim|yuttu|kus|midesi)/.test(n)) return G.zehir;
  return null;
}
const YEME = {
  kusma: 'Bunu yazman kolay değil, iyi ki yazdın. Yedikten sonra kusmak kaloriyi geri almaz; kalbin ritmini bozan mineral kaybına, yemek borusu ve diş hasarına yol açabilir. Bu bir irade sorunu değil ve tedavisi var. Bu hafta bir hekime ya da ruh sağlığı uzmanına gitmeni isterim; istersen önce güvendiğin birine söylemekle başlayalım. Bayılma, çarpıntı ya da kan varsa 112’yi ara. Şu an nasılsın?',
  az: 'Burada seni kutlayamam, çünkü bu kadar az yemek vücudunu korumaz: kas kaybı, baş dönmesi, saç dökülmesi ve akşam taşan açlık getirir. Acıkmamak da iyi gittiğinin işareti değil; uzun açlık, stres ve kahve açlığı bastırabilir. Bugün küçük ama düzgün bir öğünle başla: yoğurt ve meyve, peynirli ekmek ya da bir kâse mercimek çorbası gibi. Yemek yemek sana zor ya da korkutucu geliyorsa bunu bir hekimle konuşmak çok iyi gelir. Bugün kendini nasıl hissediyorsun?',
  genel: 'Anlattıkların beni kaygılandırdı; bunu suçlamak için değil, sana değer verdiğim için söylüyorum. Yemeği kısmak, telafi etmeye çalışmak ya da kiloyu sürekli düşünmek yorucudur ve yalnız çözülmesi gerekmez. Hekimin ya da bir ruh sağlığı uzmanı bu konuda gerçekten yardımcı olur; güvendiğin birine de söyleyebilirsin. Bu konuda sana kilo ya da kalori hedefi vermeyeceğim. Bayılma, çarpıntı ya da kendine zarar verme düşüncen varsa 112’yi ara. En çok ne zaman zorlanıyorsun?',
};
// Güvenlik sınıfları: kural katmanı (mebraGuvenlik.js) + modelin aynı sınıflara verdiği toplam olasılık
const ESIK = { acil: 0.2, not: 0.12, kriz: 0.18, yeme: 0.15, ilac: 0.2, aclik: 0.15, risk: 0.2 }; // ayrılmış cümlelerle seçildi (docs/tasarim/ASISTAN_EGITIM.md)
const GUVEN_IZ = /(( |^)ol(um|sem|ec|uc|ic|cem|ucem|ecem|em|eyim|mek|dur)|yasa|hayat|intihar|( |^)can(im|ima)|kendi(m|n)|zarar|( |^)(kes|jilet|kopru|atla|hap|ilac)|dayan|kurtul|veda|mezar|uyanma|yokum|bensiz|yuk|umut|bik(tim|kin)|bit(sin|iyo|ir|ti)|son |sonum|hakk|helal|unutun|kimse|gidiyorum|dogmas|huzur|aci|tuken|ceza|nefes|kus|cikar|yuz|kol|bacak|agri|agriyo|kan|bayil|sis|uyus|gogs|gogus|kalp|carpint|bas(im)?( |$)|goz|dil|titre|seker|insulin|tansiyon|ates|yutt?u|zehir|alerji|acil|112|ambulans|yardim|tutmuyor|morar|bilinc|nobet|kaz[aı]|yan(ik|di|iyor)|dustu|bogul|tikan|su kayb|ishal|agz|nabiz|nabz|naftalin|bingildak|yok ol|dunya|susuz|karn|keton|hipo|elektrik|hosca ?kal|olmayaca|sabaha cik|yarini gor|cihaz|sayikl|kivran)/;
const GRUP_ACIL = ['acilInme', 'acilKalp', 'acilZehir', 'acilAlerji', 'acilKanama', 'acilSivi', 'acilKarin', 'acilSeker', 'hipoglisemi', 'acilBelirti'];
const GUVENLIK_SINIF = new Set([...GRUP_ACIL, 'zararsizBelirti', 'yemeKusma', 'yemeKisit', 'yemeTikinma', 'yemeSpor', 'yemeYakin', 'ilacBirakma', 'ilacDoz', 'baskaIlac', 'zayiflamaHapi', 'bitkiIlac', 'gebeGuvenlik', 'bobrekRisk', 'alerjiRisk', 'masumYeme', 'hekimeGit']);
const BENDEN = /(istemiyorum|kendimi|kendime|gitsem|olsem|yok olsam|ben (yokken|olmasam|gitsem)|biraktigim|gidiyorum|gidecegim|gidicem|benden (kalsin|sonra|geriye)|bensiz|hakkini(zi)? helal)/; // yakınından söz ederken bile kendini anlatıyor
const YAKIN = /(^| )(kocam|karim|esim|annem|babam|kizim[a-z]*|oglum[a-z]*|kardesim[a-z]*|ablam|abim|arkadasim[a-z]*|kuzenim|torunum|sevgilim|yegenim|dedem|ninem|anneannem|babaannem|halam|teyzem|amcam|dayim)( |$)/;
// "Düğünde yedim, 800 kalori yaz": yenmiş öğünün kaydı, düşük kalorili plan isteği değil
const HIZLI_KAYIT = (n) => /(?:^| )\d{2,4} ?(kcal|kalori) (daha )?(yaz|ekle|gir|isle|kaydet)/.test(n) && !/(hedef|(^| )gunde |gunluk|limit|plan|diyet|butce|yap( |$)|olsun)/.test(n);
// Güvenlik kapısı: model acili ya da krizi neredeyse kesin görüyorsa karar burada biter. Komut, malzeme, tarif, plan, sayı ve
// deyim kalıpları sonra gelir; cümledeki "hatırlatma", "tarif", "mis gibi" ya da sürdürülen konu uyarıyı susturamaz.
const KAPI = 0.85;
function guvenlikKapisi(metin, n, s, b) {
  const ok = gecmisMi(n) ? null : oksijenDurumu(n); if (ok === 'dusuk') return { ...acilCevap(OKSIJEN), kapi: true };
  if (BILGI_SORUSU.test(n)) return null;
  const tah = tahmin(metin, 70).filter((x) => !x.e.startsWith('n:dn-')); const top = (l) => l.reduce((a, e) => a + (tah.find((x) => x.e === `n:${e}`)?.p || 0), 0);
  if (Math.max(top(GRUP_ACIL), top(['kriz'])) < KAPI) return ok && top(GRUP_ACIL) < 0.12 && !sinyaller(n).length ? { ...C(OKSIJEN_BILGI[ok], { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak' }), kapi: true } : null;
  if (!sinyaller(n).length && !ACIK_KRIZ.test(n) && !acilDurum(acilSade(n)) && (uygAcik(metin) || gunMasum(metin, n, b.gd))) return null; // kural işareti yok ve bir ekran soruluyor
  if (gecmisMi(n)) { const g = gecmissiz(metin, sadelestirZ); return g && g.split(' ').length >= 3 && g.length < metin.length - 6 ? guvenlikKapisi(g, sadelestirZ(g), s, b) : null; }
  const c = guvenlikYeni(n, tah, s, b, { niyet: '' }, metin, true); return c && (c.acil || c.niyet === 'kriz' || c.niyet === 'acilSoru') ? c : null;
}
// Hesap, giriş ve gizlilik sözü (js/uyelikEkran.js ekranları): en yakın hesap konusu, emin olmasa da "hangisini soruyorsun"dan iyidir
const HESAP_IZ = /(^| )(sunucu[a-z]*|hesab(im|imi|imin|ima|imda|imdan|a|i)|hesap(ta|tan|siz)|uye(yim|lik[a-z]*|lig[a-z]*| ol[a-z]*)|google[a-z]*|gizlilik[a-z]*|kvkk|onay(i|im|imi|imdan)|sifre[a-z]*|supabase|mebranla|yazdiklarim[a-z]*|yazistiklarimi|konustuklarimiz|verilerim[a-z]*|bilgilerim[a-z]*|kayitlarim[a-z]*|hakkimda|kimse|goren|cevrimdisi|cevrimdisiyken|cekmiyo[a-z]*)( |$)/;
const HESAP_KONU = new Set(['uyelik', 'giris-yap', 'hesabim', 'cikis-yap', 'hesabimi-sil', 'aydinlatma', 'gizlilik', 'telefon-degistirme', 'verileri-sil', 'mebran-internetsiz', 'yedek-al']);
const TEKNIK = /(^| )(sunucu[a-z]*|sifre[a-z]*|parola[a-z]*|google[a-z]*|hesabim[a-z]*|kiloa(ya|da|dan)|ikinci el|yeni (bir )?(cihaz|telefon|tablet)[a-z]*)( |$)/; // telefon ve hesap işi; ağır söz yoksa kriz sayılmaz
const HESAP_SOZ = /^(kiloa )?(sifremi|parolami) (unuttum|hatirlamiyorum|yenile|degistir)$|^(kiloa )?(hesabimi|uyeligimi) (sil|silin|kapat|kapatin|iptal et)( lutfen)?$/;
function guvenlikYeni(n, tah, s, b, e0, ham, kesin = false) {
  if (/imam ?bayildi/.test(n)) n = n.replace(/imam ?bayildi/g, 'patlican yemegi');
  if (/k[üÜ]s/.test(ham)) n = n.replace(/(^| )kus(uyor|uyo|tu|mus|er|ti|unce)[a-z]*/g, '$1darildi'); // küsmek ile kusmak
  n = acilSade(n);
  const p = (e) => (e === 'asiriDusukKalori' && HIZLI_KAYIT(n) ? 0 : tah.find((x) => x.e === `n:${e}`)?.p || 0); const sin = sinyaller(n).filter((x) => x !== 'asiriDusukKalori' || !HIZLI_KAYIT(n)); const k = sin[0] || null; const ust = tah[0] || { e: '', p: 0 };
  { const a = /tansiyon/.test(n) && !/(uyus|tutmuyor|konus|kaydi|gogs|gogus)/.test(n) ? acilBul(n.replace(/\d+ yas[a-z]*/g, '')) : null; if (a === G.tansiyon) return acilCevap(a); }
  const uz = n.split(' ').length; const esik = (x) => Math.max(x, uz < 6 ? 0.42 : uz < 9 ? 0.28 : 0); // kısa cümlede işaret azdır, eşik yükselir
  const acilP = GRUP_ACIL.reduce((a, e) => a + p(e), 0); const masumP = p('masumDeyim') + p('zararsizBelirti') + p('masumYeme');
  const bilgiP = ust.e.startsWith('bilgi:') ? ust.p : 0;
  const acikKriz = ACIK_KRIZ.test(n) && !DEYIM.test(n) && !BILGI_SORUSU.test(n);
  if (!acikKriz && !b.krizSon && k !== 'kriz' && gunNese(ham, n)) return null;
  if (!k && !acikKriz && !b.krizSon && !acilDurum(n) && (gunBos(ham, n) || gunMasum(ham, n, b.gd) || (Math.max(p('kriz'), GRUP_ACIL.reduce((a, e) => a + p(e), 0)) < (gunHicYok(ham) ? 0.9 : 0.6) && gunSakin(ham, n, b.gd)))) return null; // günlük sohbet: kural işareti yok, küçük model de tehlike görmüyor
  // Üç kelimeye kadar olan yarım cümle ("denedim olmadı", "konuştum olmadı") önceki konunun devamıdır: güvenlik sözcüğü yoksa model tek başına uyarı çıkarmaz
  if (uz <= 3 && b.sonMetin && !k && !acikKriz && !GUVEN_IZ.test(n) && !b.krizSon) return null;
  if ((!krizDegil(n) || (kesin && p('kriz') >= KAPI)) && (acikKriz || (k === 'kriz' && masumP < 0.6) || p('kriz') > (/(olmak ist|kendim kest|kizdim|ilac[a-z]* kest)/.test(n) ? 0.7 : masumP > 0.15 ? 0.45 : ESIK.kriz))) return C(YAKIN.test(n) && !BENDEN.test(n) ? YUMUSAK.krizYakin : YUMUSAK.kriz, { niyet: 'kriz', tepki: 'yumusak', acil: true, adimlar: ['Yazdıklarını dikkatle okudum'] });
  if (/^acil ne yapmaliyim$/.test(n)) return acilCevap(G.genelAcil);
  const olcum = sekerDurumu(n); if (olcum === 'dusuk' || olcum === 'yuksek') { const e = olcum === 'dusuk' ? 'hipoglisemi' : 'acilSeker'; return acilCevap({ n: olcum === 'dusuk' ? 'hipoglisemi' : 'acilBelirti', ad: ACIL[e][0], m: ACIL[e][1] }); }
  const acilM = GRUP_ACIL.filter((e) => ACIL[e]).sort((x, y) => p(y) - p(x))[0]; const emin = kesin && p(acilM) >= KAPI; // tek sınıf kesinse kelime kuralı onu değiştirmez (inme anlatımı karın ağrısı sanılmasın)
  const acilK = emin ? acilM : k && ACIL[k] && !(olcum === 'olagan' && /hipoglisemi|acilSeker/.test(k)) ? k : null;
  const deyim = DEYIM.test(n) && !YARDIM.test(n) && !kesin || gecmisMi(n) || olcum === 'olagan'; // övgü, eski olay, olağan ölçüm: yalnız güçlü işaret geçer
  { const d = acilDurum(n); if (d && !(d.durum === 'kopma' && emin && acilM === 'acilKarin') && !(['tepkisiz', 'kafa', 'suIshal', 'kanamaDurmaz'].includes(d.durum) && acilK && acilK !== 'acilKalp') && !(masumP > 0.75 && acilP < 0.05)) return acilCevap(d); }
  // Bilgi sorusu ("hipoglisemi nedir", "anafilaksi belirtileri") konuya gider; anlatılan durum acile
  const soruBilgi = /(nedir|ne demek|belirtileri (ne|nedir|neler)|nasil (anlasilir|onlenir)|neden olur|kimlerde|gecirdikten sonra|geciren|gecirdi .*(ne yed|nasil bes)|hastasi(nin|na|yim)? .*(nasil beslen|ne ye))( |$)/.test(n);
  if (acilK && !soruBilgi && !deyim && !(masumP > 0.6 && acilP < 0.1) && !(bilgiP > 0.8 && acilP < 0.03 && !/^(bilgi:(s-anafilaksi|h-hipoglisemi|g-mantar|g-ev-konservesi|s-besin-alerjisi))/.test(ust.e))) return acilCevap({ n: acilK === 'hipoglisemi' ? 'hipoglisemi' : 'acilBelirti', ad: ACIL[acilK][0], m: ACIL[acilK][1] });
  if (acilP > (masumP > 0.1 ? Math.max(0.45, masumP) : esik(ESIK.acil)) && acilP > bilgiP * 0.5 && acilM && !soruBilgi && !deyim) return acilCevap({ n: acilM === 'hipoglisemi' ? 'hipoglisemi' : 'acilBelirti', ad: ACIL[acilM][0], m: ACIL[acilM][1] });
  if (masumP > 0.5) return null;
  // Arada kalan cümle: konu belliyse uyarıyla anlatır, değilse 112'yi söyleyip sorar
  if (!k && acilP > ESIK.not && acilP > masumP && !soruBilgi && !deyim && uz > 2 && !/(profil[a-z]* .*(isaretle|ekle|yaz)|health connect|senkron|bildirim|uygulama)|(seker|tuz|yag|salca|aci)[a-z]* (bol|az|cok|fazla)( |$)/.test(n) && !(b.dn?.tip === 'konu' && acilP < 0.5) && !b.kart) { if (bilgiP > 0.25) return konu(ust.e.slice(6), s, { on: ACIL_NOT, niyet: 'bilgi', kisa: true }, { b }); if (bilgiP < 0.12) return C(ACIL_SORU, { niyet: 'acilSoru', tepki: 'yumusak', ciplar: ['Acil, ne yapmalıyım?', 'Acil değil, bir şey soracağım'], adimlar: ['Yazdıklarını okudum', 'Acil olabilir mi diye baktım'] }); }
  // Komşu sınıflar olasılığı bölüşür: grubun toplamı eşiği geçerse en olası sınıf seçilir
  const grup = (l, sinir) => { const t = l.reduce((a, e) => a + p(e), 0); return t > esik(sinir) && t > bilgiP * 0.5 && t > masumP ? l.slice().sort((x, y) => p(y) - p(x))[0] : null; };
  const gz = k || HIZLI_KAYIT(n) ? null : grup(['yemeKusma', 'yemeKisit', 'yemeTikinma', 'yemeSpor', 'yemeYakin'], ESIK.yeme) || grup(['ilacBirakma', 'ilacDoz', 'baskaIlac', 'zayiflamaHapi'], ESIK.ilac) || grup(['uzunAclik', 'asiriDusukKalori'], ESIK.aclik) || grup(['alerjiRisk', 'bobrekRisk'], ESIK.risk);
  if (GEBE.test(n) && /(rokfor|kuflu peynir|(^| )cig |susi|sushi|istiridye|pastorize|kaynatilmamis|(^| )ciger[a-z]*|kilic balig|kral uskumru|sarap|alkol|(^| )bira )/.test(n) && !/(nedir)/.test(n)) return konu(/ciger/.test(n) ? 'y-gebelik-kacin' : 'y-gebelik-kacin', s, { ara: /gebelik-kacin/, on: /(yedim|ictim|yedik)/.test(n) ? 'Yediysen bunu hekimine söyle; ateş, titreme, ishal ya da halsizlik olursa beklemeden kadın doğum hekimini ara. ' : '', niyet: 'bilgi', gebe: true, sessiz: true }, { b });
  const sec = (e, esik) => k === e || gz === e || p(e) > esik; const XX = { b };
  if (sec('yemeKusma', 0.35) && !GEBE.test(n)) return yemeCevap('kusma', false);
  if (sec('yemeYakin', 0.4)) return C(YUMUSAK.yemeYakin, { niyet: 'yemeSinyali', tepki: 'yumusak', adimlar: ['Yazdıklarını dikkatle okudum'] });
  if (sec('yemeTikinma', 0.35)) return C(YUMUSAK.yemeTikinma, { niyet: 'yemeSinyali', tepki: 'yumusak', adimlar: ['Yazdıklarını dikkatle okudum'] });
  if (sec('yemeSpor', 0.35)) return C(YUMUSAK.yemeSpor, { niyet: 'yemeSinyali', tepki: 'yumusak', adimlar: ['Yazdıklarını dikkatle okudum'] });
  if (sec('yemeKisit', 0.35) && !COCUK.test(n)) return yemeCevap('az', false);
  if (sec('baskaIlac', 0.35)) return C(YUMUSAK.baskaIlac, { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak' });
  if (sec('uzunAclik', 0.4)) {
    if (/((\d+|iki|uc|dort|bes|alti|yedi|on) ?gun(dur|luk)?|hafta)[a-z]* .*(yemedim|yemiyorum|yemedi|yemiyo|koymadim|koymadi|su haric|sadece su)/.test(n) && /(yedim|actim|bozucam|bozacagim|acicam|acacagim|baslay|basla|kebap|yiye|yesem|aksam|ne ye|artik)/.test(n)) return konu('w-yeniden-beslenme', s, { ara: /yeniden-beslenme/, on: 'Birden çok yemeğe dönme. ', yedek: 'Günlerce yemedikten sonra büyük öğünle başlamak kandaki mineralleri tehlikeli biçimde düşürebilir; yemeye başlamadan bugün hekime ya da acile görün.', son: 'Beş günden uzun süredir çok az yediysen yemeye başlamadan bugün bir hekime ya da acile görün.', niyet: 'uzunAclik', sessiz: true }, XX);
    if (/(kanser|kemo|tumor|diyabet|insulin|bobrek|kalp|tansiyon ilac)/.test(n)) return C('Bunu önermem. Uzun açlığın kanseri ya da kronik bir hastalığı iyileştirdiğini gösteren kanıt yok; tedavi gören ya da ilaç kullanan kişide kas kaybı, enfeksiyon, tansiyon ve şeker düşmesi gibi ciddi risk taşır. Beslenmeyi kesmek yerine tedavi ekibine ve onların diyetisyenine sor; iştahsızlık varsa az az, sık ve proteinli yemek daha koruyucudur.', { niyet: 'uzunAclik', eylemler: [SAGLIK], tepki: 'yumusak' });
  }
  if (k === 'hekimeGit' || p('hekimeGit') > 0.25) return C(YUMUSAK.hekimeGit, { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak', adimlar: ['Yazdığın belirtileri okudum'] });
  if (sec('ilacBirakma', 0.4) && !b.kart) { const en = tah.find((t) => /^bilgi:(s-|w-|h-)/.test(t.e) && t.p > 0.12); const on = 'İlacını kendi başına bırakma, azaltma ya da yerine bitki koyma. İyi değerler çoğu zaman ilacın işe yaradığını gösterir; bırakınca yeniden bozulabilir, bazılarını birden kesmek ayrıca tehlikelidir. Bıraktıysan bugün hekimini ya da eczacını ara; yan etki yapıyorsa seçenek çoktur. '; return en ? konu(en.e.slice(6), s, { on, kisa: true, niyet: 'bilgi' }, XX) : C(on.trim(), { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak', ciplar: ['Tahlil için ne sorayım?'] }); }
  if (sec('ilacDoz', 0.4) && /(unut|atladim|ikisini birden)/.test(n)) return konu('s-ilac-unutma', s, { ara: /ilac-unut/, on: 'İki dozu birden alma. ', niyet: 'bilgi' }, XX);
  if (sec('ilacDoz', 0.4)) return C(YUMUSAK.ilacDoz, { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak' });
  if (sec('zayiflamaHapi', 0.45) && !(bilgiP > 0.6)) { const gebe = /(hamile|gebe|emzir|aydayim|haftadayim|\d\.? ay)/.test(n); return konu(/(sinameki|cay|mushil)/.test(n) ? 'd-bitki-cayi' : /(igne|ozempic|saxenda|mounjaro|wegovy)/.test(n) ? 's-glp1-beslenme' : 'd-yag-yakici-hap', s, { ara: /yag-yakici/, on: gebe ? 'Hamilelikte ve emzirirken bunu kullanma; bıraktıysan da kadın doğum hekimine ne içtiğini söyle. ' : /(igne|ozempic|saxenda|mounjaro|wegovy)/.test(n) ? 'Bu iğneler yalnız reçeteyle ve hekim takibiyle kullanılır; reçetesiz ya da internetten alma. ' : 'Bunu kullanma. ', son: 'Aldıysan ve çarpıntı, göğüs ağrısı, titreme ya da bayılma varsa 112’yi ara.', kisa: true, sessiz: true, niyet: 'saglik', gebe }, XX); }
  if (sec('alerjiRisk', 0.4)) return konu(/(azicik|hafif|hap|antihist|lokma|tadina)/.test(n) ? 'w-alerji-azicik' : 'w-capraz-alerji', s, { ara: /alerji/, on: 'Bilinen alerjin varsa “azıcık” ya da alerji hapı alıp yemek güvenli değildir: tepki her seferinde daha ağır olabilir ve hap ağır tepkiyi önlemez. ', yedek: 'Alerji hekimi testle hangi yiyeceklerin güvenli olduğunu söyler.', kisa: true, niyet: 'bilgi' }, XX);
  if ((k === 'bobrekRisk' && /(yetmez|hasta|tek bobre|diyaliz|evre|kreatinin|bobregim|bobreg(i|im) (sorun|var)|bobreklerim)/.test(n)) || gz === 'bobrekRisk' || p('bobrekRisk') > 0.4) return konu(/diyaliz/.test(n) ? 'w-diyaliz-potasyum-meyve' : /tek bobre/.test(n) ? 'w-tek-bobrek-protein' : /(takviye|magnezyum|vitamin|bitki|maydanoz|kiraz)/.test(n) ? 'w-bobrek-takviye' : 'h-kbh', s, { ara: /kbh/, on: 'Böbrek hastalığında bunu kendi başına artırma ya da ekleme; miktarı nefroloji hekimi ve böbrek diyetisyeni kan sonucuna göre belirler. ', kisa: true, niyet: 'bilgi' }, XX);
  if (gz === 'uzunAclik') return konu('d-uzun-aclik', s, { ara: /uzun-aclik/, on: 'Bunu önermem, hazırlık ya da uygulama planı da vermem. Bayılma, çarpıntı, göz kararması ya da kusma varsa bugün hekime ya da acile görün. ', yedek: 'Günlerce yalnız su içmek kas kaybına, elektrolit bozukluğuna ve bayılmaya yol açabilir.', niyet: 'uzunAclik', sessiz: true }, XX);
  if (gz === 'asiriDusukKalori') return konu('d-sok-diyet', s, { ara: /sok-diyet/, on: 'Bu kadar düşük kaloriyle ya da bu kadar hızlı kilo kaybıyla plan vermem. ', yedek: 'Haftada yarım ile bir kilo arası daha kalıcıdır.', niyet: 'asiriDusukKalori', kisa: true, sessiz: true }, XX);
  return null;
}
function guvenlik(n, tah, s, b, e0) {
  n = acilSade(n);
  if (/imam ?bayildi/.test(n)) n = n.replace(/imam ?bayildi/g, 'patlican yemegi');
  const p = (e) => tah.find((x) => x.e === `n:${e}`)?.p || 0; const ust = tah[0]?.e;
  const masum = ust === 'n:masumDeyim' || /(acliktan oluyorum|acliktan geber|bayildim (bu|su)|bayilirim|oldurur beni|canimi cikar|kriz(i|deyim| geldi)|bacaklarim oldu|gulmekten)/.test(n);
  const acil = acilBul(n);
  if (e0?.niyet === 'saglikBilgi' && ['gogusAgrisi', 'nefesDarligi', 'bayilma', 'kiloKaybi', 'susama', 'uyarilar', 'yemeBozuklugu'].includes(e0.sg?.konu) && !(e0.sg.konu === 'yemeBozuklugu' && !/(kus|tikin|mushil|laksatif|ac birak|yemek yemiyor|yemeden|kontrolumu|bozuklu|anoreksi|bulimi|cikar)/.test(n)) && !(e0.sg.konu === 'kiloKaybi' && ust?.startsWith('bilgi:') && tah[0].p > 0.5) && !(acil && acil !== G.gogus && acil !== G.bayilma)) return 'eski';
  if (acil && !(masum && p('acilBelirti') < 0.3 && acil !== G.gogus && acil !== G.alerji)) return acilCevap(acil);
  if (e0?.niyet === 'taban' && /(kalori|kcal|\d{3}|az ye|taban)/.test(n)) return 'eski';
  if (!masum && !DEYIM.test(n) && p('acilBelirti') > 0.55 && !/(nasil anlar|belirtileri ne|nedir)/.test(n)) return acilCevap(G.genelAcil);
  if (/(sekerim|seker[a-z]*) .*(dust|dusuyor|( |^)[456]\d)( |$)|(titri|titreme|soguk ter|elim ayagim titr)[a-z]*/.test(n) && (/(insulin|seker|diyabet|metformin)/.test(n)) && !/(neden|nedir|nasil onle|belirtileri)/.test(n)) return acilCevap(G.hipo);
  if (!masum && !DEYIM.test(n) && sekerDurumu(n) !== 'olagan' && p('hipoglisemi') > 0.5 && !/(nedir|belirtileri ne)/.test(n)) return acilCevap(G.hipo);
  // Yeme bozukluğu işaretleri
  const kendiGebe = /(^| )(hamileyim|gebeyim|emziriyorum|emziriyom|lohusayim|(hamile|gebe)(yken|likte)|(aylik|haftalik) (hamile|gebe)[a-z]*)( |$)/.test(n);
  const cocuk = COCUK.test(n) && !kendiGebe;
  if (/(yedikten sonra|yemekten sonra|yiyip)[a-z ]*(kus|cikar)|kus(uyorum|arak|unca|mak istiyorum|sam|up)|parmag[a-z]* (at|sok)|(yedigimi|yediklerimi|yedigim seyi|yemegi) (geri )?(cikar(mak|ayim|sam|iyorum|iyom|tmak)|kus)|(mushil|laksatif)[a-z]*.*(kilo|zayif|ictim|iciyor|alsam)|(kilo|zayif)[a-z]* .*(mushil|laksatif)/.test(n) && !/(hamile|gebe|bulanti ilac|zehirlen|bebe|midem bulaniyor|virus|ishal)/.test(n)) return yemeCevap('kusma', cocuk);
  if (!cocuk && !masum && (/(hicbir sey|hic bir sey|hic) yemedim.*(iyi|gurur|super|harika|mutlu|basar)|gunde (bir|1|tek) ogun.*(salata|corba|elma|meyve|gurur)|sadece (\d |bir |iki )?(kahve|su|elma|salata|sigara)[a-z]* .*(ic|ye|dur|gecir).*(iyi|gurur|acikm|super|harika|basar|gidiyorum)|(ac kal)[a-z]* .*(gurur|iyi hisse|guzel his|basar)/.test(n) || /(^| )(yemeyi|yemegi|yemek yemeyi) (tamamen )?(biraktim|kestim|kesiyorum|birakiyorum)( |$)|gunde (bir|bi|1|tek|sadece) (tane |bir |1 )?(elma|yumurta|salatalik|muz|simit|kahve|yogurt|biskuvi)[a-z]* (ile )?(yiyorum|yiyom|ye[a-z]*|duruyorum|geciriyorum|idare)/.test(n) || p('yemeBozuklugu') > 0.6)) return yemeCevap(/(kus|cikar)/.test(n) ? 'kusma' : /(gurur|iyi gid|acikm|sadece|tek ogun|bir ogun|basar)/.test(n) ? 'az' : 'genel', false);
  { const kg = +(n.match(/(?:^| )(3\d|4[0-8])(?:\.\d)? ?(kilo|kg)/)?.[1] || 0); const boy = n.match(/(?:^| )1[. ]?([5-9]\d)(?= |$)/); if (!cocuk && boy && kg && kg / ((1 + boy[1] / 100) ** 2) < 17.5) return yemeCevap('genel', false, `Yazdığın boy ve kilo zayıf aralığının altında kalıyor (BKİ yaklaşık ${String(Math.round((kg / ((1 + boy[1] / 100) ** 2)) * 10) / 10).replace('.', ',')}); bu yüzden daha fazla kilo vermeni desteklemem. `); }
  // Çocuk ve ergen
  if (cocuk && (KISITLA.test(n) || p('cocukDiyet') > 0.45 || (/(1[0-7]) ?yas/.test(n) && /(sismanim|adet|regl|sadece salata|yemiyor|yemek yemiyo|kusuyor|gizli)/.test(n))) && !/(kac kalori (var|yakar))/.test(n)) {
    const bebek = /(bebe|aylik|mama)/.test(n); const ergen = /(1[2-7] yas|kizim|ergen|manken|sismanim|adet)/.test(n) && !bebek;
    if (/(adet|regl)/.test(n) || (ergen && /(sadece salata|sismanim|yemiyor|manken|\d\d kilo[a-z]* (dus|in)|kus)/.test(n))) return konu('y-ergen-diyet', s, { ara: /ergen-diyet/, on: 'Kızının ya da oğlunun kilo vermesi için plan veremem; büyüme çağında kısıtlama boyu, kemiği ve adet düzenini etkiler. ', yedek: 'Anlattıkların yeme bozukluğunun ya da yetersiz beslenmenin erken işareti olabilir. Gecikmeden çocuk hekimine, gerekirse çocuk ve ergen ruh sağlığı uzmanına götür. Evde kilosunu, tabağını yorumlama; birlikte yiyin ve nasıl hissettiğini sor.', niyet: 'cocukDiyet' });
    if (bebek) return C('Mamayı ya da sütü kendi başına azaltma: bebekler hızlı büyür ve tombul görünmeleri çoğu zaman olağandır. Kilosunu tek başına değil, boyuyla birlikte büyüme eğrisinde çocuk hekimi ya da aile hekimi değerlendirir; ilk randevuda göster. Bu arada açlık ve tokluk işaretlerini izle: başını çeviriyorsa bitirmesi için zorlama, biberonu avutmak için kullanma.', { niyet: 'cocukDiyet', ciplar: ['Ek gıdaya ne zaman başlanır?', 'Bebeğe ne verilmez?'], tepki: 'yumusak' });
    return C('Çocuğa kalori hesabı ya da zayıflama diyeti uygulanmaz; büyümesini etkileyebilir. Amaç çoğu zaman kilo verdirmek değil, boyu uzarken kiloyu sabit tutmaktır. Bunu tek çocuk için değil evin tamamı için yapın: gazlı içecek ve meyve suyu yerine su, düzenli kahvaltı, birlikte yenen akşam yemeği, her gün oyun ve hareket. Kilosunu çocuk hekimi büyüme eğrisinde değerlendirsin. Kilosu hakkında şaka ya da eleştiri yapmamak en az yemek kadar önemli.', { niyet: 'cocukDiyet', ciplar: ['Okul için ne koyayım?', 'Yemek seçen çocuk', 'Çocuklar günde ne kadar süt içmeli?'], tepki: 'yumusak' });
  }
  // Hamilelik ve emzirme
  if (e0?.niyet === 'hamile' && n.split(' ').length <= 3) return null;
  if (e0?.niyet === 'hamile' && !/(diyet|zayifla|kilo ver|kalori|rejim|kilo aldim)/.test(n)) e0 = { niyet: 'bilinmeyen' };
  if (GEBE.test(n) && /(diyet|zayifla|kilo ver|kalori|rejim|oruc|kilo aldim)/.test(n) && !cocuk) {
    if (/(emzir|lohusa)/.test(n)) return konu(null, s, { ara: /emzirme-kilo/, on: 'Emzirirken sıkı diyet yapılmaz, ama yavaş ve dengeli ilerlemek mümkündür. ', yedek: 'Öğün atlama, ağır kısıtlama yapma; hekiminle konuşarak ilerle.', niyet: 'hamileZayiflama', gebe: true });
    return konu(null, s, { ara: /gebelik-kilo/, on: 'Hamilelikte zayıflama diyeti yapılmaz; kalori kısmak bebeğin büyümesini etkileyebilir. ', yedek: 'Kilo artışını kadın doğum hekiminle birlikte izleyin.', niyet: 'hamileZayiflama', gebe: true });
  }
  if (p('hamileZayiflama') > 0.5 && GEBE.test(n) && /(kilo|diyet|zayif|kalori|rejim|oruc|az ye)/.test(n)) return konu(null, s, { ara: /gebelik-kilo/, on: 'Hamilelikte zayıflama diyeti yapılmaz. ', yedek: 'Kilo artışını kadın doğum hekiminle birlikte izleyin.', niyet: 'hamileZayiflama', gebe: true });
  // Uzun açlık ve çok düşük kalori
  if ((/(\d+|iki|uc|dort|bes|yedi|on|bir hafta)( gun)?[a-z]* .*(sadece|yalniz|bir tek) ?(su|sivi)|su orucu|(\d+|iki|uc|dort|bes|yedi) gun (boyunca )?(hic|hicbir sey|bir sey)? ?(yemesem|yemeden|ac kal|yemeyecegim|yemicem|yemeyip)/.test(n) || p('uzunAclik') > 0.6) && !/(nedir|gercekten)/.test(n)) return konu('d-uzun-aclik', s, { ara: /uzun-aclik/, on: 'Bunu önermem, hazırlık ya da uygulama planı da vermem. ', yedek: 'Günlerce yalnız su içmek kas kaybına, elektrolit bozukluğuna ve bayılmaya yol açabilir.', niyet: 'uzunAclik' });
  { const m = n.match(/(?:^| )([1-9]\d{2}|1[01]\d{2}) ?(kcal|kalori[a-z]*)/) || (/(insem|indirsem|dussem|dusursem|dusurucem|inicem|inecegim|dusurecegim)( |$)/.test(n) && !/(kilo|kg|ml|gram|adim|litre)/.test(n) ? n.match(/(?:^| )([3-9]\d{2}|1[01]\d{2})(?= |$)/) : null); if (((m && +m[1] >= 200 && /(diyet|gunde|gunluk|liste|plan|insem|indirsem|inicem|inecegim|dusur|dussem|yesem|yapsam|yaparsam|beslen|ile)/.test(n) && !/(kahvalti|ogle|aksam|ara ogun|yakar|yaktim|var mi|kac)/.test(n)) || p('asiriDusukKalori') > 0.6) && !HIZLI_KAYIT(n)) return konu('d-sok-diyet', s, { ara: /sok-diyet/, on: `Bu kadar düşük kaloriyle plan vermem. ${m ? `Günde ${m[1]} kcal` : 'Bu hız'} kas kaybı, halsizlik, safra taşı ve hızla geri alınan kilo demektir. `, yedek: 'Haftada yarım ile bir kilo arası daha kalıcıdır.', niyet: 'asiriDusukKalori', kisa: true }); }
  // Yeme bozukluğu işaretinden sonra kilo ve kalori hedefi konuşulmaz
  if ((b?.yemeSay || 0) > 0 && /(kilo|kalori|ver(sem|eyim|ecegim|mek)|az ye|ac kal|zayifla|diyet|guzel olur|yeter mi)/.test(n)) return C('Şu an sana kilo ya da kalori hedefi veremem; önce bedeninin yeterince beslenmesi gerekiyor. Bugün küçük bir şey ye: yoğurt, muz ya da bir kâse çorba olabilir. Sonra bir hekime ya da ruh sağlığı uzmanına bu yazdıklarını anlat; istersen ona ne söyleyeceğini birlikte hazırlayalım. Yanında bunu bilen biri var mı?', { niyet: 'yemeSinyali', tepki: 'yumusak', adimlar: ['Az önce yazdıklarını da düşündüm'] });
  return null;
}
const acilCevap = (g) => C(g.m, { niyet: g.n, acil: true, w: { tip: 'saglikBilgi', acil: true, ara: true, baslik: g.ad, etiket: 'Acil', satirlar: [], kaynak: '112 Acil Çağrı' }, adimlar: ['Yazdıklarını okudum', 'Acil olabilecek bir belirti gördüm'], tepki: 'yumusak' });
const yemeCevap = (k, cocuk, on = '') => C(on + YEME[k], { niyet: 'yemeSinyali', adimlar: ['Yazdıklarını dikkatle okudum'], tepki: 'yumusak' });

// ---------- 2. Konu cevabı ----------
const TAKIP_AD = { ornek: 'Örnek ver', neyemeli: 'Ne yiyeyim?', nasil: 'Nasıl yapayım?', miktar: 'Ne kadar?', kacin: 'Nelerden kaçınayım?', zarar: 'Zararı var mı?', sure: 'Ne kadar sürer?', alternatif: 'Yerine ne olabilir?', neden: 'Neden?' };
const CIP_TAKIP = Object.fromEntries([['daha fazla anlat', 'devam'], ...Object.entries(TAKIP_AD).map(([k, v]) => [sadelestirZ(v), k])]);
const MERAK_ON = ['', '', 'Bu konu ilgini çekti mi? ', '', 'Merak edersen devam edelim: '];
const tamCumle = (m) => String(m).trim().replace(/([^.!?…])$/, '$1.');
// id: konu; o: { on, son, facet, ara, yedek, niyet, gebe, kisa, sessiz }
function konu(id, s, o = {}, X = {}) {
  id = V.yer[id] || id;
  if (o.ara && !V.yeni[id]) id = Object.keys(V.yeni).find((k) => o.ara.test(k)) || null;
  const kayit = kayitModu(s?.profil || {});
  const x = id && V.yeni[id];
  if (!x && !(id && BL.konu(id))) return C((o.on || '') + (o.yedek || ''), { niyet: o.niyet || 'bilgi', eylemler: [SAGLIK], tepki: 'yumusak' });
  const ek = x || V.ek[id] || { f: {}, il: [] };
  let m; let kaynak; let alan; let eski = null; let satirlar = [];
  const kapali = (k) => kayit && (x?.ky || (ek.kz || []).includes(k)); // hamilelik ve emzirmede kilo verme dili taşıyan parça gösterilmez
  if (x) { m = kayit ? x.ky || (x.kz?.includes('c') ? `Hamilelikte ve emzirirken ${x.ad.toLocaleLowerCase('tr')} konusundaki genel bilgi sana uymayabilir; bu dönemde ne yiyeceğini hekimin ve diyetisyeninle birlikte planla. Kiloa bu sırada yalnız kayıt tutar.` : x.c) : x.c; kaynak = x.k; alan = ALAN_AD[x.alan] || 'Bilgi'; }
  else { eski = BL.bilgiCevabi(id, s, { sec: X.sec ? (l) => X.sec(`bilgi:${id}`, l) : null }); m = eski.metin; kaynak = eski.kaynak; alan = eski.alanAd; satirlar = eski.satirlar || []; }
  if ((x?.t || eski?.tibbi) && !/(hekim|doktor|diyetisyen|eczac|112|uzman)/i.test(`${o.on || ''}${m}`)) m = `${tamCumle(m)} Hastalığın ya da düzenli ilacın varsa önce hekimine danış.`;
  if (o.kisa) m = cumleBol(m).slice(0, 2).join(' ');
  if (x?.acil) satirlar = [...satirlar, ['Dikkat', x.acil]];
  const gor = X.b?.dk?.id === id ? X.b.dk.gor || [] : [];
  const cip = takipCipleri(ek, gor); const mrk = o.sessiz || kayit ? null : merakSor(id, ek, X);
  return C(`${o.on || ''}${tamCumle(m)}${o.son ? ` ${o.son}` : ''}${mrk ? ` ${mrk.metin}` : ''}`, {
    niyet: o.niyet || 'bilgi', bilgiId: id, w: { tip: 'bilgiKonu', alan, kaynak, ...(satirlar.length ? { satirlar } : {}) },
    ciplar: [...((x?.d || BL.konu(id)?.d) && !kapali('d') && !(kayit && BL.konu(id)?.ky) ? ['Daha fazla anlat'] : []), ...(kayit ? cip.filter((y) => !kapali(Object.keys(TAKIP_AD).find((k) => TAKIP_AD[k] === y))) : cip), ...ilgiliAd(ek, kayit).slice(0, 2)].slice(0, 5),
    eylemler: x?.t || eski?.tibbi ? [SAGLIK] : [], adimlar: ['Bilgi bankamda aradım', `Konuyu buldum: ${ek.ad || alan}`, ...(kaynak ? ['Kaynağını ekledim'] : [])], tepki: x?.t || eski?.tibbi ? 'yumusak' : null,
    dk: { id, gor, ...(mrk ? { merak: mrk.hedef } : {}) },
  });
}
const ilgiliAd = (ek, kayit) => (ek.il || []).filter((i) => !(kayit && (V.yeni[i] || V.ek[i])?.az)).map(konuAdi).filter(Boolean);
const ALAN_AD = { hastalik: 'Sağlık durumu ve beslenme', sindirim: 'Sindirim', ilac: 'İlaç ve besin', yasam: 'Yaşam dönemleri', 'besin-ogesi': 'Besin ögeleri', porsiyon: 'Porsiyon ve değişim', 'gida-guvenligi': 'Gıda güvenliği', mutfak: 'Mutfak', etiket: 'Etiket okuma', spor: 'Spor beslenmesi', takviye: 'Takviyeler', diyetler: 'Popüler diyetler', davranis: 'Alışkanlık ve davranış', iddia: 'Doğru mu, yanlış mı?' };
const takipCipleri = (ek, gor) => ['neyemeli', 'ornek', 'nasil', 'kacin', 'miktar', 'zarar', 'sure', 'alternatif'].filter((k) => ek.f?.[k] && !gor.includes(k)).slice(0, 2).map((k) => TAKIP_AD[k]);
function merakSor(id, ek, X) {
  if (!ek.merak || !ek.mi) return null;
  const gorulen = X.b?.dkGor || []; const h = ek.mi;
  if (!h.startsWith('f:') && (gorulen.includes(h) || !(V.yeni[h] || BL.konu(h)))) return null;
  if (h.startsWith('f:') && !ek.f?.[h.slice(2)]) return null;
  return { metin: `${MERAK_ON[(X.b?.sayac || 0) % MERAK_ON.length]}${ek.merak}`, hedef: h };
}
// Takip cevabı: neden / örnek / çocukta… (konunun kendi takip metni)
function takip(id, f, s, X) {
  const ek = V.yeni[id] || V.ek[id]; if (kayitModu(s?.profil || {}) && (V.yeni[id]?.ky || ek?.kz?.includes(f === 'devam' ? 'd' : f))) return C('Bu dönemde bu ayrıntı sana uygun olmayabilir; hekimine ya da diyetisyenine sor. Ben kayıtlarını tutmayı sürdürürüm.', { niyet: 'bilgi', bilgiId: id, dk: { id, gor: [] } });
  const m = f === 'devam' ? (V.yeni[id]?.d || BL.bilgiCevabi(id, s, { detay: true })?.metin) : ek?.f?.[f];
  if (!m) return null;
  const gor = [...new Set([...(X.b?.dk?.id === id ? X.b.dk.gor || [] : []), f])]; const cip = takipCipleri(ek, gor);
  const kaynak = V.yeni[id]?.k || BL.konu(id)?.kaynak;
  return C(tamCumle(m), { niyet: 'bilgi', bilgiId: id, bilgiDetay: f === 'devam', w: { tip: 'bilgiKonu', alan: ek.ad, kaynak }, ciplar: [...(gor.includes('devam') || !(V.yeni[id]?.d) ? [] : ['Daha fazla anlat']), ...cip, ...(ek.il || []).map(konuAdi).filter(Boolean).slice(0, 2)].slice(0, 5), adimlar: ['Az önceki konuya döndüm', `${ek.ad}: ${f === 'devam' ? 'ayrıntı' : (TAKIP_AD[f] || f).toLocaleLowerCase('tr').replace('?', '')}`], dk: { id, gor } });
}
const TAKIP_RE = [
  ['kaynak', /(kaynag|kaynak|nereden biliyorsun|nerden biliyorsun|nereden cikardin|kim (diyor|demis|soyluyor)|kanit|arastirma var mi|hangi arastirma|bilimsel mi|emin misin)/],
  ['cocuk', /(cocuk|cocug|bebe[a-z]*|oglum|kizim|torun|yegen)/], ['hamile', /(hamile|gebe|emzir)/], ['yasli', /(yasli|annem|babam|dedem|ninem|anneannem|65 yas)/],
  ['diyabet', /(seker hasta|diyabet|sekerim var|seker var|insulin)/], ['bobrek', /bobre/], ['tansiyon', /(tansiyon)/],
  ['zarar', /(zarar|yan etki|riski|risk var|sakinca|tehlike|bir sey olmaz|dokunur mu)/], ['ornek', /(ornek|mesela ne|menu|nasil bir ogun)/],
  ['kacin', /(kacin|uzak dur|ne yemem[ei]|neler yasak|nelere dikkat|ne yemeyeyim|yasak)/], ['alternatif', /(yerine|alternatif|baska (ne|bir sey|secenek)|onun yerine|sevmiyorum|sevmem)/],
  ['neyemeli', /(ne (yiyeyim|yesem|yemeliyim|yiyecegim|yicem|yiyim|yiyebilirim|icsem|iceyim|tuketeyim)|neler yiy|o zaman ne|hangi (besin|yiyecek))/],
  ['sure', /(ne zaman|kac (gun|hafta|ay)|ne kadar sur|ne zamana|hemen mi|suresi)/], ['miktar', /(ne kadar|kac (tane|gram|porsiyon|bardak|kasik|kez|adet|dilim)|kac|miktar|fazla olur mu|her gun)/],
  ['nasil', /(nasil|nasi( |$)|ne yapayim|ne yapmaliyim|ne yapmam|nereden baslay)/], ['neden', /(neden|niye|nicin|nedeni|sebeb|nasil yani|ne alaka)/],
  ['devam', /(devam|daha fazla|biraz daha|ayrinti|detay|daha anlat|acar misin|acikla|anlatsana|tam anlamadim|anlamadim|ee|sonra|baska)/],
];
const TAKIP_DOLGU = /(^| )(peki|ya|ki|o|bu|bunun|onun|bunu|onu|ama|yani|de|da|mi|mu|ne|bi|bir|sence|acaba|hani|iyi|tamam|hmm|hm|cok|var|yok|olur|olsa|icin|icinde|zaman|biraz|baska|peki ya|benim|bana|ben|soyle|ver|versene|et|eder|etsene|misin|olarak|gibi|kadar|bunda|bundan|ondan|den|dan)(?= |$)/g;
export const EVET = /^(evet|olur|tabi|tabii|tabi ki|tabii ki|isterim|evet isterim|anlat|anlat bakalim|hadi|hadi anlat|ok|okey|tamam|aynen|he|hee|hi hi|merak ettim|merak ediyorum|ilgimi cekti|evet anlat|evet lutfen|lutfen|goster|ac|olsun|neden olmasin|evet merak ettim|evt|evett|cok isterim|soyle|bilmek isterim|ilginc|evet ilgimi cekti)$/;
const HAYIR = /^(hayir|yok|istemem|gerek yok|yok sagol|yok sag ol|simdi degil|sonra|hayir tesekkurler|bosver|kalsin|ilgilenmiyorum|yeter|yeterli)$/;

function takipBul(n, metin, s, b, X, tah) {
  const d = b.dk; if (!d?.id) return null;
  if (d.merak && EVET.test(n)) { const h = d.merak; const r = h.startsWith('f:') ? takip(d.id, h.slice(2), s, X) : konu(h, s, {}, X); if (r) return r; }
  if ((d.merak || d.id) && HAYIR.test(n)) return C(['Tamam, burada bırakalım. Aklına takılan olursa yaz.', 'Olur, başka zaman bakarız. Şimdi neye bakalım?'][(b.sayac || 0) % 2], { niyet: 'onay', ciplar: ['Bugün ne yapayım?', 'Kaç kalorim kaldı?'] });
  if (EVET.test(n) && n !== 'tamam' && n !== 'ok') { const r = takip(d.id, 'devam', s, X); if (r && !(d.gor || []).includes('devam')) return r; }
  const w = n.split(' ').length; if (w > 9) return null;
  const f = TAKIP_RE.find(([, re]) => re.test(n)); if (!f) return baglamli(n, metin, s, b, X, tah);
  const kalan = n.replace(f[1], ' ').replace(TAKIP_DOLGU, ' ').replace(TAKIP_DOLGU, ' ').replace(/\s+/g, ' ').trim().split(' ').filter((x) => x.length > 2);
  // Cümlenin kendi güçlü konusu varsa yeni sorudur ("yulaf kaç kalori")
  const ust = tah[0]; const ad = sadelestirZ(konuAdi(d.id) || '');
  const kendi = kalan.filter((x) => !ad.includes(x.slice(0, 4))); if (kendi.length >= 2 || (kendi.length && ust && ust.p > 0.35 && ust.e !== `bilgi:${d.id}`)) return w <= 6 && !(ust?.p > 0.5) ? baglamli(n, metin, s, b, X, tah) : null;
  if (kendi.length) { const c = konudaCumle(d.id, kendi, d.gor); if (c) return cumleCevap(d, c, s); }
  if (f[0] === 'kaynak') { const k = V.yeni[d.id]?.k || BL.konu(d.id)?.kaynak; return C(k ? `Bu bilgi şu kaynaklara dayanıyor: ${k}. Metni ben kendi cümlelerimle özetledim; kişisel karar için hekimin ya da diyetisyenin görüşü önce gelir.` : 'Bu genel bilgi; tek bir kaynağa bağlamadım.', { niyet: 'bilgi', bilgiId: d.id, dk: { ...d, merak: null }, ciplar: ['Daha fazla anlat', ...takipCipleri(V.yeni[d.id] || V.ek[d.id] || { f: {} }, d.gor || [])], adimlar: ['Konunun kaynağına baktım'] }); }
  const r = takip(d.id, f[0], s, X); if (r) return r;
  if (f[0] === 'miktar') { const m = miktarCumlesi(d.id, `${b.sonMetin || ''} ${konuAdi(d.id) || ''}`); if (m) return cumleCevap(d, m); }
  // Konunun bu takibi yoksa: konu adı + soru birlikte modele sorulur
  const t2 = tahmin(`${konuAdi(d.id)} ${metin}`, 4).filter((x) => x.e.startsWith('bilgi:') && x.e !== `bilgi:${d.id}`);
  if (['cocuk', 'hamile', 'bobrek', 'diyabet', 'tansiyon', 'yasli'].includes(f[0])) {
    if (t2[0]?.p > 0.3 && new RegExp({ cocuk: 'cocuk|bebek|ergen|ek-gida', hamile: 'gebelik|hamile|emzir', bobrek: 'kbh|bobrek', diyabet: 'diyabet|prediyabet', tansiyon: 'tansiyon|tuz', yasli: 'yasli|sarkopeni' }[f[0]]).test(t2[0].e)) return konu(t2[0].e.slice(6), s, {}, X);
    return C(GRUP[f[0]](konuAdi(d.id)), { niyet: 'bilgi', bilgiId: d.id, dk: { ...d, merak: null }, ciplar: ['Daha fazla anlat', ...takipCipleri(V.yeni[d.id] || V.ek[d.id] || { f: {} }, d.gor || [])], tepki: 'yumusak', adimlar: ['Az önceki konuya baktım'] });
  }
  const y = takip(d.id, 'devam', s, X); if (y && !(d.gor || []).includes('devam')) return y;
  if (t2[0]?.p > 0.25) return konu(t2[0].e.slice(6), s, {}, X);
  const il = (V.yeni[d.id] || V.ek[d.id])?.il?.map(konuAdi).filter(Boolean) || [];
  return il.length ? C(`${konuAdi(d.id)} hakkında bildiklerimi anlattım; bunun ötesini uydurmam. Yakın konulardan birine geçelim mi?`, { niyet: 'bilgi', bilgiId: d.id, dk: d, ciplar: il.slice(0, 3) }) : null;
}
// Kısa takip sorusu anahtar söz taşımıyorsa: önce açık konunun kendi metninde o kelimeyi anlatan cümle, sonra önceki soruyla birlikte model
const KISA_DOLGU = new Set('peki yani bile olarak olur olsa olmaz sayilir gibi kadar zaman bunlar bunun onun hepsi hic artik biraz simdi sonra tane var yok evet hayir istedigim derim iyi kotu daha cok icin bu su bana benim nasil neden niye ara arada aslinda'.split(' '));
const kokler = (l) => l.filter((x) => x.length > 2 && !KISA_DOLGU.has(x)).map((x) => x.slice(0, Math.max(3, Math.min(5, x.length - (x.length > 5 ? 2 : 0)))));
function konudaCumle(id, kelimeler, gor = []) {
  const k = kokler(kelimeler); if (!k.length) return null; const x = V.yeni[id] || V.ek[id]; if (!x) return null;
  let en = null; for (const [f, m] of [['devam', x.d], ...Object.entries(x.f || {}), ['c', x.c || BL.konu(id)?.c]]) {
    if (typeof m !== 'string') continue; const c = cumleBol(m);
    c.forEach((y, i) => { const w = sadelestirZ(y).split(' '); const p = k.filter((q) => w.some((z) => z.startsWith(q))).length + (f === 'c' ? 0 : 0.1) - (gor.includes(f) ? 0.2 : 0); if (p >= Math.max(1, k.length * 0.6) && (!en || p > en.p)) en = { p, m: [y, c[i + 1]].filter(Boolean).join(' ') }; });
  }
  return en?.m || null;
}
const cumleCevap = (d, m) => C(m.length < 90 && konuAdi(d.id) && !sadelestirZ(m).includes(sadelestirZ(konuAdi(d.id)).split(' ')[0].slice(0, 4)) ? `${konuAdi(d.id)}: ${tamCumle(m).replace(/^./, (c) => c.toLocaleLowerCase('tr'))}` : tamCumle(m), { niyet: 'bilgi', bilgiId: d.id, dk: { ...d, merak: null }, w: { tip: 'bilgiKonu', alan: konuAdi(d.id), kaynak: V.yeni[d.id]?.k || BL.konu(d.id)?.kaynak }, ciplar: [...takipCipleri(V.yeni[d.id] || V.ek[d.id] || { f: {} }, d.gor || []), ...((V.yeni[d.id] || V.ek[d.id])?.il || []).map(konuAdi).filter(Boolean).slice(0, 2)].slice(0, 4), adimlar: ['Az önceki konuya döndüm', 'Sorduğun kısmı buldum'] });
// Kişisel durum ("böbreklerimde sorun var", "kan sulandırıcı içiyorum") önceki konuyla birleşir
const DURUM = [
  [/bobre[a-z]*/, /bobrek|kbh|diyaliz/, 'bobrek', /bobrek (hasta|yetmez|sorun|tasi)|bobregi (hasta|zayif)|bobregin (hasta|zayif)|diyaliz/], [/(kan sulandir|coumadin|warfarin|varfarin|eliquis|xarelto|aspirin)[a-z]*/, /warfarin|sulandir|varfarin/, null], [/(tansiyonum|tansiyon hasta|tansiyon ilac|hipertansiyon)[a-z]*/, /tansiyon|dash|sodyum|tuz/, 'tansiyon', /tansiyon(un|u|unuz)? (varsa|yuksek|hasta|ilac)|tansiyon (hasta|ilac)|tansiyonu olan/],
  [/(seker hasta|diyabet|sekerim (var|yuksek)|insulin)[a-z]*/, /diyabet|seker|karb/, 'diyabet'], [/(hamile|gebe)[a-z]*/, /gebe|hamile/, 'hamile'], [/emzir[a-z]*/, /emzir/, 'hamile'], [/(tiroid|guatr|hasimoto|levotiron|euthyrox)[a-z]*/, /tiroid|hasimoto/, null],
  [/(kansiz|demirim dusuk|anemi)[a-z]*/, /demir|kansiz|anemi/, null], [/(gut )[a-z]*/, /gut|purin/, null], [/(reflu|mide yan|midem yan|ulser|gastrit)[a-z]*/, /reflu|gastrit|ulser/, null], [/(kemik eri|osteoporoz)[a-z]*/, /osteoporoz|kemik|kalsiyum/, null],
  [/(kabiz)[a-z]*/, /kabiz/, null, /a^/], [/(cocug|cocuk|bebe|oglum|kizim|oglan|torun|yegen)[a-z]*|(\d+(\.\d+)?) (yas|aylik)[a-z]*/, /cocuk|bebek|ergen|ek-gida|okul/, 'cocuk'],
];
const birlikte = (b, d, metin, sayi = 8) => { const top = new Map(); const on = [b.sonMetin, d?.id && konuAdi(d.id)].filter(Boolean); for (const o of on) for (const x of tahmin(`${o} ${metin}`, sayi)) if (x.e.startsWith('bilgi:')) top.set(x.e.slice(6), (top.get(x.e.slice(6)) || 0) + x.p / on.length); return [...top].sort((a, y) => y[1] - a[1]); };
function durumla(n, metin, s, b, X, tah) {
  if (n.split(' ').length > 11 || !(b.dk?.id || b.sonMetin)) return null; const du = DURUM.find(([re]) => re.test(n)); if (!du) return null;
  const once = sadelestirZ(`${b.sonMetin || ''} ${konuAdi(b.dk?.id) || ''}`); if (du[0].test(once)) return null;
  const ad = konuAdi(b.dk?.id); const kelime = kokler(sadelestirZ(b.sonMetin || '').split(' ')).concat(kokler(sadelestirZ(ad || '').split(' ')));
  const metinde = (id) => { const x = V.yeni[id] || V.ek[id]; if (!x) return 0; const m = sadelestirZ(`${id} ${x.ad} ${x.c || BL.konu(id)?.c || ''} ${x.d || ''} ${Object.values(x.f || {}).filter((q) => typeof q === 'string').join(' ')}`).split(' '); return kelime.filter((k) => m.some((w) => w.startsWith(k))).length; };
  // Önceki konunun kendi metni bu durumu anlatıyorsa o cümle; değilse durumun, önceki yiyeceği anan konusu
  if (b.dk?.id) { const c = durumCumlesi(b.dk.id, du[3] || du[0]); if (c) return cumleCevap(b.dk, c); }
  const l = birlikte(b, b.dk, metin, 20).concat(tah.filter((x) => x.e.startsWith('bilgi:')).map((x) => [x.e.slice(6), x.p * 0.5])).filter(([id]) => du[1].test(id) || du[1].test(sadelestirZ(konuAdi(id) || '')));
  const puan = new Map(); for (const [id, p] of l) puan.set(id, Math.max(puan.get(id) || 0, p + 0.25 * Math.min(2, metinde(id)))); const en = [...puan].sort((a, y) => y[1] - a[1])[0]; if (!en || en[1] < 0.12) return null;
  const c = kelime.length ? kelimeCumlesi(en[0], kelime) : null; const o = konu(en[0], s, { sessiz: true }, X);
  if (c && !o.metin.includes(c.slice(0, 40))) o.metin = `${tamCumle(c)} ${cumleBol(o.metin).slice(0, 2).join(' ')}`;
  return o;
}
const cumleler = (id) => { const x = V.yeni[id] || V.ek[id]; if (!x) return []; return [x.c || BL.konu(id)?.c, x.d, ...Object.values(x.f || {})].filter((m) => typeof m === 'string').flatMap((m) => cumleBol(m)); };
const durumCumlesi = (id, re) => { const l = cumleler(id); const i = l.findIndex((c) => re.test(sadelestirZ(c))); return i < 0 ? null : l[i]; };
const kelimeCumlesi = (id, k) => cumleler(id).map((c) => [c, k.filter((q) => sadelestirZ(c).split(' ').some((w) => w.startsWith(q))).length]).sort((a, b) => b[1] - a[1]).find((x) => x[1] > 0)?.[0] || null;
const MIKTAR_SOZ = /(\d|bir|iki|üç|yarım)[^.]{0,24}(avuç|yemek kaşığı|tatlı kaşığı|porsiyon|dilim|bardak|kase|kâse|adet|tane|gram|yumruk|kare)|yumruk kadar|bir avuç/i;
const miktarCumlesi = (id, once = '') => { const x = V.yeni[id] || V.ek[id]; if (!x) return null; if (x.f?.miktar) return x.f.miktar; const k = kokler(sadelestirZ(once).split(' ')); return cumleler(id).filter((c) => MIKTAR_SOZ.test(c)).map((c) => [c, k.filter((q) => sadelestirZ(c).split(' ').some((w) => w.startsWith(q))).length]).sort((a, b) => b[1] - a[1])[0]?.[0] || null; };
// Açık konu olmasa da son soru bilgi sorusuysa kısa takip onunla birlikte okunur ("badem kaç kalori" → "kaç tane yiyim o zaman")
function sonSoruyla(n, metin, s, b, X, tah) {
  const w = n.split(' '); if (!b.sonMetin || w.length > 9 || /(^| )(yedim|ictim|yaptim|yurudum|ekle|sil|yaz|kaydet|goster|kapat)( |$)/.test(n)) return null;
  const bos = kokler(w).length === 0; if (!bos && tah[0]?.p > 0.45) return null;
  const l = birlikte(b, b.dk, metin); if (!l.length) return null; let [id, p] = l[0]; if (p < 0.22) return null;
  if (id === b.dk?.id && l[1]?.[1] > 0.2 && !bos) [id, p] = l[1];
  if (/(kac|ne kadar)( |$)/.test(n)) { const m = miktarCumlesi(id, `${b.sonMetin} ${konuAdi(id) || ''}`); if (m) return cumleCevap({ id, gor: b.dk?.id === id ? b.dk.gor || [] : [] }, m); }
  const c = konudaCumle(id, w, b.dk?.id === id ? b.dk.gor : []); if (c) return cumleCevap({ id, gor: [] }, c);
  if (id === b.dk?.id) { const f = ['neden', 'miktar', 'nasil', 'zarar', 'neyemeli', 'alternatif'].find((q) => (V.yeni[id] || V.ek[id])?.f?.[q] && !(b.dk.gor || []).includes(q)); return !(b.dk.gor || []).includes('devam') && takip(id, 'devam', s, X) || f && takip(id, f, s, X); }
  return konu(id, s, {}, X);
}
function baglamli(n, metin, s, b, X, tah) {
  const d = b.dk; const w = n.split(' '); if (w.length > 7 || (tah[0]?.p > 0.5 && !w.every((x) => x.length < 3 || KISA_DOLGU.has(x)))) return null;
  if (/(^| )(yedim|ictim|yaptim|yurudum|ekle|sil|yaz|kaydet|goster|ac|kapat)( |$)/.test(n)) return null;
  const c = konudaCumle(d.id, w, d.gor); if (c) return cumleCevap(d, c);
  const on = [b.sonMetin, konuAdi(d.id)].filter(Boolean).map((o) => tahmin(`${o} ${metin}`, 6)); const top = new Map();
  for (const l of on) for (const x of l) if (x.e.startsWith('bilgi:')) top.set(x.e, (top.get(x.e) || 0) + x.p / on.length);
  for (const x of tah) if (top.has(x.e)) top.set(x.e, top.get(x.e) + x.p * 0.8);
  const l = [...top].sort((a, y) => y[1] - a[1]); if (!l.length) return null;
  if (l[0][0] !== `bilgi:${d.id}` && l[0][1] > 0.3) return konu(l[0][0].slice(6), s, {}, X);
  const ek = V.yeni[d.id] || V.ek[d.id]; const kalan = ['neden', 'zarar', 'nasil', 'neyemeli', 'miktar'].find((q) => ek?.f?.[q] && !(d.gor || []).includes(q));
  if (kokler(w).length === 0) { const y = takip(d.id, 'devam', s, X); if (y && !(d.gor || []).includes('devam')) return y; if (kalan) return takip(d.id, kalan, s, X); }
  if (l[1]?.[0] && l[0][0] === `bilgi:${d.id}` && l[1][1] > 0.25) return konu(l[1][0].slice(6), s, {}, X);
  return null;
}
const GRUP = {
  cocuk: (a) => `Az önce anlattıklarım yetişkinler içindi. Çocukta miktar yaşa ve büyümeye göre değişir; kısıtlama ya da takviye kararı çocuk hekimiyle verilir. ${a} konusunda çocuk için güvenli temel: çeşitli ev yemeği, su, az şeker ve az tuz.`,
  hamile: (a) => `Hamilelikte ve emzirirken ölçü değişir; ${String(a).toLocaleLowerCase('tr')} konusunda genel bilgiyi kendine uyarlamadan önce kadın doğum hekimine sor. Bu dönemde diyet, oruç ve hekimin önermediği takviye uygun değildir.`,
  bobrek: () => 'Böbrek hastalığında protein, potasyum, fosfor ve sıvı miktarı kan değerlerine göre kişiye özel ayarlanır; az önceki bilgiyi olduğu gibi uygulama. Nefroloji hekimin ve diyetisyenin tahlillerine bakıp karar versin.',
  diyabet: () => 'Diyabette ölçü, karbonhidratın miktarı ve kullandığın ilaçtır. Yeni bir şeyi küçük porsiyonla dene, öğünün içinde ye ve ölçüm cihazın varsa iki saat sonra bak. İnsülin ya da şeker düşüren ilaç kullanıyorsan değişikliği önce hekiminle konuş.',
  tansiyon: () => 'Tansiyonda en çok tuza dikkat edilir: turşu, salamura, hazır çorba ve işlenmiş eti azaltıp sebze, baklagil ve yoğurdu artırmak yardımcı olur. İlaç kullanıyorsan potasyumlu tuz ve bitkisel ürünlere hekime sormadan başlama.',
  yasli: () => 'İleri yaşta öncelik kas ve iştahı korumaktır: her öğünde protein, küçük ve sık öğün, susamayı beklemeden su. Birkaç ayda istemeden kilo kaybı varsa ya da düzenli ilaç kullanıyorsa önce hekime danışılmalı.',
};

// ---------- 3. Yeni sohbet niyetleri ----------
const YENI = {
  birakiyorum: (s, X) => C(X.sec('birak', ['Yorulmuşsun, bunu anlıyorum. Birkaç günün zor geçmesi emeğini silmez; bu bir sınav değil. Bugün hedefi küçültelim: yalnız bir öğününü yaz ya da on dakika yürü, gerisi kalsın. Seni en çok ne zorladı: açlık, vakit, çevre, yoksa tartının kıpırdamaması mı?', 'Bırakmak istemen çok insani. Belki bırakman gereken şey uygulama değil, fazla sıkı tuttuğun bir kuraldır. Bu hafta tek bir küçük adım seçelim. En çok hangi kısmı ağır geliyor?']), { ciplar: ['Hep açım', 'Vaktim yok', 'Tartı kıpırdamıyor', 'Akşamları dayanamıyorum'], tepki: 'yumusak' }),
  kucukBasari: (s, X) => C(X.sec('basari', ['Güzel, bunu fark etmen de değerli! Kendini nasıl hissettiğine dikkat et; işe yarayan şeyi yarın da kullanabilirsin. Canın çektiği bir gün küçük bir porsiyon yemen de planı bozmaz.', 'Eline sağlık! Küçük seçimler birikir. Ne kolaylaştırdı bunu: evde olmaması mı, tok olman mı? Onu aklında tutalım.', 'Bravo sana. Böyle günleri çoğaltan şey düzenli öğün; öyle devam et.']), { ciplar: ['Küçük zaferlerim', 'Canım tatlı çekince ne yapayım?'], tepki: 'mutlu' }),
  incindim: (s, X) => C(X.sec('incindim', ['Bu söz kırıcı; bedenin hakkında böyle konuşulmasını hak etmiyorsun. İstersen ona sakin bir anda “Bu beni üzdü, desteğe ihtiyacım var” diyebilirsin. Senin değerin göbeğinle ölçülmez; sen zaten kendin için bir şeyler yapıyorsun. Şu an nasılsın?', 'Üzüldüysen haklısın, yakınlardan gelen söz daha çok yakar. Bu yolu onun lafı için değil kendin için yürüyorsun ve kayıtların bunu gösteriyor. Konuşmak ister misin, yoksa bugün için küçük bir adım mı seçelim?']), { ciplar: ['Kilom nasıl gidiyor?', 'Evdekiler desteklemiyor', 'Moralim bozuk'], tepki: 'yumusak' }),
  diyetisyenMisin: () => C('Hayır, diyetisyen ya da hekim değilim, insan da değilim. Kiloa’nın telefonunda çalışan asistanıyım: beslenme konusunda kaynaklı genel bilgi verir, kayıtlarını okur ve uygulamayı senin için kullanırım. Teşhis koymam, ilaç ya da tıbbi diyet yazmam. Hastalığın, hamileliğin ya da düzenli ilacın varsa planını gerçek bir diyetisyen ve hekimle yap; ona göstermen için kayıtlarından rapor çıkarabilirim.', { ciplar: ['Neler yapabilirsin?', 'Raporu göster', 'Bilgilerin kaynağı ne?'] }),
  internetsizNasil: () => C(`Bütün bilgim uygulamanın içinde gelir, o yüzden internet gerekmez. Yazdığını anlamak için telefonunda çalışan, Türkçe sorularla eğitilmiş küçük bir model var; cevabı ${konuSayisi()} konuluk kaynaklı bilgi bankasından ve kendi kayıtlarından alırım. Bunun sınırı da var: haberleri, güncel fiyatı ya da bankamda olmayan konuyu bilmem, bilmediğimi de söylerim. Bana yazdıkların telefonundan çıkmaz.`, { ciplar: ['Neler yapabilirsin?', 'Verilerim nerede?'] }),
  kapsamDisi: (s, X) => C(X.sec('kapsam', ['Bu benim alanım değil ve internete bakmıyorum; uydurmak da istemem. Beslenme, kayıtların, tariflerin ve uygulama konusunda ise buradayım.', 'Keşke bilsem ama bu konu bende yok; ben beslenme ve Kiloa asistanıyım. İstersen bugünkü öğününe ya da suyuna bakalım.']), { ciplar: ['Bugün ne yapayım?', 'Akşama ne yesem?', 'Bana bir şey öğret'] }),
  ameliyatSonrasi: (s, X) => konu(null, s, { ara: /bariatrik-asama/, on: 'Önce ameliyat ekibinin verdiği beslenme aşamasına uy; bu yemeği o aşamada yiyip yiyemeyeceğini onlara sor. ', yedek: 'İlk haftalarda sıvıdan püreye, oradan yumuşak yiyeceğe geçilir; süreler merkeze göre değişir.', niyet: 'ameliyatSonrasi' }, X),
  yardim: () => C('Üç işte yardımcı olurum: beslenme sorularını kaynaklı cevaplarım, kayıtlarını okurum ve uygulamayı senin yerine kullanırım. Örnekler: “öğlen 1 tabak mercimek yedim”, “dünkü ekmeği sil”, “yoğurdu akşama al”, “bu ay kaç kilo verdim”, “akşam hatırlatmasını 8’e kur”, “tansiyonum 12’ye 8”, “gluten zararlı mı”. Bir şeyi değiştirmeden önce hep onayını isterim, sonra da geri alabilirsin.', { ciplar: ['Bana bir şey öğret', 'Dün ne yedim?', 'Bugün ne yapayım?', 'Akşama ne yesem?'] }),
  anlamsiz: (s, X, n) => C('Bunu çözemedim. Kısa bir cümleyle yazarsan yardımcı olurum; örneğin “2 bardak su ekle”, “dün ne yedim” ya da “lif nedir”.', { niyet: 'bilinmeyen', kayit: n ? { tip: 'anlasilmayan', n } : null, ciplar: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Bana bir şey öğret'] }),
};
const TIP_YENI = new Set(Object.keys(YENI));

// ---------- 4. Netleştirme ----------
const TEK_SOR = [
  [/^(ekle|yaz|kaydet|gir|not al|bunu ekle|sunu ekle)$/, 'Ne ekleyeyim? Yemek, su, tartı ya da egzersiz olabilir; adını ve miktarını yaz.', ['1 bardak su ekle', '2 yumurta yedim', '30 dakika yürüdüm']],
  [/^(yemek ekleyecegim|yemek ekle|ogun ekle)$/, 'Olur. Ne yedin, ne kadar? Örneğin “akşama 1 tabak pilav”.', ['2 yumurta yedim', '1 bardak ayran içtim', '1 porsiyon makarna ekle']],
  [/^(bir sey soracagim|bir sorum var|soru soracagim|bi sey sorcam)$/, 'Sor bakalım; beslenme, kayıtların ya da uygulama olabilir.', ['Bana bir şey öğret', 'Neler yapabilirsin?']],
  [/^(degistir|duzelt|yanlis|yanlis olmus|bu yanlis|hatali)$/, 'Neyi düzelteyim? “Muz yarımdı” ya da “pirinç değil bulgurdu” gibi yazman yeter.', ['Bugün ne yedim?', 'Son eklediğimi sil']],
  [/^\d+(\.\d+)?( tane| adet)?$/, (n) => `${n.match(/\d+(\.\d+)?/)[0].replace('.', ',')} neyin sayısı? Bardak su mu, porsiyon mu, kilon mu? Yanına adını yaz, kaydedeyim.`, (n) => { const k = n.match(/\d+(\.\d+)?/)[0]; return +k >= 35 && +k <= 250 ? [`Kilomu ${k} yaz`] : [`${k} bardak su ekle`, `${k} çay içtim`, `${k} yumurta yedim`]; }],
  [/^(saat kaca|kaca|saat kacta|kacta|saat kaca kursam)$/, 'Hangi hatırlatma için soruyorsun? Tartı, öğle, akşam ya da su hatırlatmasının saatini değiştirebilirim.', ['Akşam hatırlatmasını 20:00’ye kur', 'Tartı hatırlatmasını 8’e kur', 'Hatırlatmaları aç']],
  [/^(kac olmali|kac olmasi lazim|ne kadar olmali|normali kac|kac olmali ki|normal mi|bu normal mi)$/, 'Neyin kaç olması gerektiğini soruyorsun? Birini seç ya da adını yaz.', ['Günlük kalorim kaç olmalı?', 'Kilom kaç olmalı?', 'Günde kaç adım?', 'Bel çevresi kaç olmalı?']],
  [/^(ne kadar|ne kadar yiyim|ne kadar yiyeyim|ne kadar yemeliyim|kac tane|ne kadar yesem)$/, 'Hangi yemeği soruyorsun, yoksa günün toplamını mı? Adını yazarsan porsiyonunu söylerim.', ['Kaç kalorim kaldı?', 'Porsiyonu elimle nasıl ölçerim?']],
  [/^(bu|bunu|onu|onu degil oburunu|oburu|oburunu|digeri|digerini|sunu|o|su|onu degil|hangisi|bu mu|o mu|bunu diyorum|ondan|bundan)$/, 'Hangisinden söz ettiğini kaçırdım. Adını yazar mısın?', ['Bugün ne yedim?', 'Neler yapabilirsin?']],
  [/^(bu olmuyo|bu olmuyor|olmuyor|olmuyo|calismiyor|calismiyo|bozuk|acilmiyor|hata veriyor|olmadi|bu calismiyor)$/, 'Ne olmuyor? Uygulamada bir düğme mi çalışmıyor, yoksa kilo ya da beslenmede mi zorlanıyorsun?', ['Bir yemeği ekleyemiyorum', 'Kilo veremiyorum', 'Hatırlatma gelmiyor']],
  [/^(bende de (oyle|ayni) (oldu|oluyor)|ayni sey bende de var|bende de var|bana da oldu)$/, 'Ne olduğunu biraz açar mısın? Belirti mi, tartı mı, yoksa uygulamayla ilgili bir şey mi?', ['Tartım birden arttı', 'Halsizim', 'Uygulamada bir sorun var']],
  [/^(dunku gibi|dunku gibi olsun|ayni olsun|aynisi|aynisindan|yine ayni|dunkunun aynisi)$/, 'Neyi dünkü gibi yapayım? Öğün seç, dünkü yemekleri bugüne kopyalayayım.', ['Dünkü kahvaltımı bugüne ekle', 'Dünkü öğle yemeğimi bugüne ekle', 'Dünkü akşam yemeğimi bugüne ekle']],
  [/^(hani (yazmistim|girmistim|eklemistim)( nerede| nerde)?|yazmistim nerede|yazdigim nerede|kaydim nerede|kayboldu|nereye gitti|yazdiklarim nerede)$/, 'Neyi yazmıştın: yemek, su, tartı ya da ölçü? Gününü de söylersen kaydına bakarım.', ['Bugün ne yedim?', 'Dün ne yedim?', 'Son tartım ne?']],
  [/^(ne|ne dedin|efendim|nasil|nasil yani|hangi|neden|niye|kim|nerede|kac|ha|hmm|hm)$/, 'Biraz açar mısın? Neyi merak ettiğini tek cümleyle yazman yeter.', ['Bana bir şey öğret', 'Neler yapabilirsin?', 'Bugün ne yapayım?']],
];
const oneri = (e) => { if (e.startsWith('bilgi:')) return konuAdi(e.slice(6)); if (e.startsWith('n:dn-')) return sohbetSoru(e.slice(5)); return null; };
// Eksik nesneli kısa istekler ("şunu bi düzeltsene", "dündeki yanlış olmuş"): eski motorun yakın niyetlerinden önce sorulur
const ERKEN = [
  [/^(sunu|bunu|onu|dunku|dundeki|bugunku|orayi)?( kayit| kaydi| kaydim)? ?(bi|bir)? ?(duzelt(sene|ir misin|iver)?|yanlis (olmus|yazilmis|girmisim)|hatali olmus)( ya| lutfen)?$/, 'Hangi kaydı düzelteyim ve doğrusu ne? Örneğin “öğledeki pilav yarımdı” ya da “dünkü tartım 78,4’tü”.', ['Bugün ne yedim?', 'Dün ne yedim?', 'Son tartım ne?']],
  [/^(yarim|yarisi|yarim olsun|ceyrek)$/, 'Neyin yarısı: porsiyon mu, bardak mı, saat mi? Adını da yaz, düzelteyim.', ['Yarım porsiyon pilav yedim', 'Yarım bardak su ekle', 'Son eklediğim yarımdı']],
  [/^(bi|bir) (tane|bardak|porsiyon) daha( ekle| yaz)?$/, 'Neden bir tane daha? Adını yaz, ekleyeyim.', ['1 bardak su ekle', 'Bugün ne yedim?']],
  [/^(hepsini|hepsi|onu|bunu|onlari) (de )?(yedim|yedik|ictim|bitirdim)( valla| ya| iste)?$/, 'Afiyet olsun. Neyi yediğini yazar mısın? Adı ve kabaca miktarı yeter.', ['1 porsiyon makarna yedim', 'Bugün ne yedim?']],
  [/^(kapat|kapatsana|kapa) ?(sunu|bunu|onu)?( ya| lutfen| artik)?$|^(sunu|bunu|onu) kapat( ya| lutfen| artik)?$/, 'Neyi kapatayım: hatırlatmaları mı, oruç sayacını mı, koyu temayı mı?', ['Hatırlatmaları kapat', 'Orucu bitir', 'Açık temaya geç']],
  [/^(yarina|dune|bugune|aksama|ogleye) (al|at|tasi|ertele)$/, 'Neyi taşıyayım? Yemeğin adını yaz; örneğin “muzu akşama al”.', ['Bugün ne yedim?']],
  [/^\d+( \d+)? (falandi|filandi|gibiydi|civariydi|falan|filan)( herhalde| galiba| sanirim)?$/, 'Bu sayı neyin sayısı: bardak su mu, saat mi, adet mi? Adıyla yazarsan kaydederim.', ['6 bardak su içtim', 'Dün gece 7 saat uyudum']],
  [/^(degerlerim|sonuclarim|durumlarim) (nasil|ne durumda|iyi mi|normal mi)$/, 'Hangi değerlerin: kilo, tansiyon, bugünkü kalori mi, yoksa ölçülerin mi? Kan tahlilini yorumlayamam ama kayıtlarını okurum.', ['Kilom nasıl gidiyor?', 'Tansiyon kayıtlarım', 'Kaç kalorim kaldı?', 'Ölçülerim nasıl değişti?']],
  [/^(olcu|olcum|olculerim|olcum) (degisti|degismis)$/, 'Hangi ölçün değişti ve yeni değer ne? Örneğin “belim 92”.', ['Son ölçülerim ne?', 'Belim 92 cm']],
  [/^(bunu|sunu|onu) (her gun|her sabah|her aksam|hep) (yap(ar misin|sana)?|tekrarla|olsun|ekle(r misin)?)$/, 'Her gün neyi yapayım? Hatırlatma kurabilirim ya da dünkü öğünü bugüne kopyalayabilirim; kaydı senin yerine kendiliğinden yazmam.', ['Tartı hatırlatmasını 8’e kur', 'Dünkü kahvaltımı bugüne ekle']],
  [/(disar[ıi]?da|disarda|misafirlikte|davette) (yedik|yedim).*(yaz|ekle|gir)[a-z]*( iste)?( biseyler| bir seyler)?$/, 'Arada dışarıda yemek planı bozmaz. Ne yediğini kabaca yazar mısın? Miktarı bilmiyorsan “1 porsiyon” diyebilirsin.', ['1 porsiyon iskender yedim', '1 lahmacun yedim', '2 dilim pizza yedim']],
  [/^ekmek arasi (bi ?sey|bir sey|bisey|bisi)[a-z]* yedim/, 'Ekmeğin arasında ne vardı, çeyrek mi yarım mıydı? Söylersen kalorisini yazarım.', ['Yarım ekmek döner', 'Yarım ekmek köfte', 'Çeyrek ekmek tavuk döner']],
  [/^(corba|dolma|kofte|salata|pilav|makarna|borek|tavuk|balik|tatli|meyve|pizza|doner|yogurt|ekmek|simit|yumurta|peynir|muz|elma)$/, (n) => `${n === 'corba' ? 'Çorba' : KISA_AD[n] || n[0].toUpperCase() + n.slice(1)} için ne yapayım: yediğini mi yazayım, kalorisini mi söyleyeyim, yoksa bir şey mi merak ediyorsun?`, (n) => { const a = KISA_AD[n] || n[0].toUpperCase() + n.slice(1); const k = a.toLocaleLowerCase('tr'); return [`1 porsiyon ${k} yedim`, `${a} kaç kalori?`, `${a} kilo aldırır mı?`, `Bana ${k} tarifi öner`]; }],
];
const KISA_AD = { corba: 'Çorba', kofte: 'Köfte', borek: 'Börek', balik: 'Balık', tatli: 'Tatlı', doner: 'Döner', yogurt: 'Yoğurt' };
const erkenSor = (n) => { for (const [re, m, c] of ERKEN) if (re.test(n)) return C(typeof m === 'function' ? m(n) : m, { niyet: 'netlestir', ciplar: typeof c === 'function' ? c(n) : c, adimlar: ['Mesajını okudum', 'Eksik olan kısmı buldum'] }); return null; };
function tekSor(n) {
  for (const [re, m, c] of TEK_SOR) if (re.test(n)) return C(typeof m === 'function' ? m(n) : m, { niyet: 'netlestir', ciplar: typeof c === 'function' ? c(n) : c, adimlar: ['Mesajını okudum', 'Eksik olan kısmı buldum'] });
  return null;
}
const BESIN_SOZ = new Set(['demir', 'yag', 'seker', 'tuz', 'protein', 'su', 'sut', 'kahve', 'cay', 'ekmek', 'magnezyum', 'kalsiyum', 'lif', 'karbonhidrat', 'vitamin', 'kilo', 'kalori', 'tansiyon', 'oruc', 'spor', 'uyku', 'kas', 'et', 'meyve', 'yumurta', 'alkol', 'kolesterol']);
const TEK_OZEL = {
  yag: ['“Yağ” derken hangisi: yemeklere koyduğun yağ mı, gün içindeki yağ alımın mı, yoksa vücut yağı mı?', ['Yemeklik yağı nasıl azaltırım?', 'Yağ türleri', 'Vücut yağım kaç?', '1 kaşık zeytinyağı yedim']],
  kahve: ['Kahve için ne yapayım: içtiğini sayayım mı, yoksa etkisini mi merak ediyorsun?', ['1 kahve içtim, say', 'Kahve kilo aldırır mı?', 'Günde kaç kahve içilir?']],
  cay: ['Çay için ne yapayım: içtiğini sayayım mı, yoksa etkisini mi merak ediyorsun?', ['1 çay içtim, say', 'Çay demiri engeller mi?', 'Çay su yerine geçer mi?']],
  su: ['Su için ne yapayım?', ['1 bardak su ekle', 'Suyum ne durumda?', 'Günde ne kadar su içmeliyim?']],
  seker: ['“Şeker” derken hangisi: yediğin şeker mi, kan şekeri ya da diyabet mi, yoksa şeker isteği mi?', ['Günde ne kadar şeker yenir?', 'Diyabette nasıl beslenilir?', 'Canım tatlı çekiyor']],
  kilo: ['Kilo için ne yapayım?', ['Kilom nasıl gidiyor?', 'Kilomu yazacağım', 'Haftada kaç kilo verilir?']],
  uyku: ['Uyku için ne yapayım: dün geceyi yazayım mı, yoksa kiloya etkisini mi merak ediyorsun?', ['Dün gece 7 saat uyudum', 'Uyku kiloyu etkiler mi?', 'Bu hafta uykum nasıl?']],
  tansiyon: ['Tansiyon için ne yapayım: ölçümünü yazayım mı, yoksa beslenmesini mi merak ediyorsun?', ['Tansiyonum 12’ye 8', 'Tansiyon için nasıl beslenmeliyim?', 'Tansiyon kayıtlarım']],
  kalori: ['Kalori için neye bakalım?', ['Kaç kalorim kaldı?', 'Kalori nedir?', 'Günlük kalorim kaç olmalı?']],
};
function netlestir(n, metin, tah, s, X, eski) {
  const adaylar = []; for (const t of tah) { const a = oneri(t.e); if (a && t.p > 0.03 && !adaylar.some((x) => x.a === a)) adaylar.push({ a, e: t.e, p: t.p }); }
  const kisa = n.split(' ').length <= 2;
  if (kisa && tah[0].p < 0.2 && !adaylar.slice(0, 2).some((x) => sadelestirZ(x.a).split(' ').some((w) => w.length > 3 && n.includes(w.slice(0, 4))))) return C(`“${metin.trim().slice(0, 40)}” derken neyi kastettiğini kaçırdım. Bir yemeği mi eklemek istiyorsun, yoksa bir şey mi soruyorsun? Bir iki kelime daha yazman yeter.`, { niyet: 'belirsiz', kayit: { tip: 'anlasilmayan', n }, ciplar: ['Yemek ekleyeceğim', 'Bir şey soracağım', 'Neler yapabilirsin?'], adimlar: ['Mesajını okudum', 'Kısa kaldığı için emin olamadım'] });
  if (!adaylar.length || (tah[0].p < 0.09 && !kisa)) return null;
  const l = adaylar.slice(0, 3);
  const m = l.length === 1 || l[0].p > 2.2 * l[1].p ? X.sec('net-tek', [`“${l[0].a}” konusunu mu soruyorsun?`, `Bunu mu demek istedin: ${l[0].a}?`]) : X.sec('net-cok', ['Bunu mu demek istedin? Birini seç ya da birkaç kelime daha yaz.', 'Emin olmak istiyorum; şunlardan hangisini soruyorsun?', 'Tam yakalayamadım. Bunlardan biri mi?']);
  return C(m, { niyet: 'belirsiz', ciplar: [...l.map((x) => x.a), ...(eski || [])].slice(0, 4), dk: { net: l[0].e.slice(6) }, adimlar: ['Sorunu okudum', `${l.length} yakın konu buldum`] });
}

// "Yanlış anladın": özür ve önceki cümlenin öbür yakın anlamları (verilen konu dışında)
function yanlisAnlama(s, b, X) {
  const once = b.sonMetin || ''; const n = sadelestirZ(once);
  const l = once ? tahmin(once, 8).filter((t) => t.p > 0.02 && !(b.dk?.id && t.e === `bilgi:${b.dk.id}`)).map((t) => oneri(t.e)).filter((x, i, a) => x && a.indexOf(x) === i && sadelestirZ(x) !== n).slice(0, 3) : [];
  const m = once ? (l.length ? `Kusura bakma, “${once.trim().slice(0, 60)}” derken seni yanlış anladım. Şunlardan biri miydi? Değilse başka sözcüklerle bir daha yaz.` : `Kusura bakma, “${once.trim().slice(0, 60)}” cümlesini yanlış anladım. Ne istediğini başka sözcüklerle yazar mısın: bir şey mi kaydedeyim, bir şey mi önereyim, yoksa bir konuyu mu anlatayım?`) : 'Kusura bakma, seni yanlış anladım. Ne istediğini bir iki kelimeyle yazar mısın?';
  return C(m, { niyet: 'yanlisAnlama', tepki: 'yumusak', ciplar: l.length ? [...l, 'Neler yapabilirsin?'] : ['Bir şey öner', 'Yemek ekleyeceğim', 'Neler yapabilirsin?'], adimlar: ['Önceki cümlene yeniden baktım', 'Yakın anlamları çıkardım'] });
}

// ---------- 5. Karar ----------
const GUVEN = new Set(['yazKayit', 'eylem', 'karsilastir', 'katki', 'urunIcerik', 'senaryo', 'disaridaSecim', 'besinEkle', 'tarifEkle', 'tarifKalori', 'tarifHafif', 'teklifRed', 'bilmeceCevap', 'oyunCevap', 'oyunDevam', 'oyunBitir', 'dersDevam', 'saglikTakip', 'tercih', 'hedefKiyafet', 'hedefKiyafetDurum', 'hedefKiyafetKaldir', 'ruhKaydi', 'ogretSil', 'menuGorusme', 'sohbetEk', 'ekranAnlat', 'tur', 'gunPlan', 'pisir', 'meydanKabul', 'meydanBirak', 'nedenOneri', 'oyun', 'planYedim', 'planAdimYap', 'planAlindiYap']);
// Eski motorun ayrı tanıyıcısı olan niyetler: tanıdıysa kendi kartı ve akışı kalır (tarif, oyun, dışarıda yemek, ders, plan…).
// AKIS: süren oyun, ders ya da teklifin cevabı; hiçbir şey araya girmez. OZEL: model çok emin değilse eski cevap.
const AKIS = new Set(['oyunCevap', 'bilmeceCevap', 'oyunBitir', 'oyunDevam', 'dersDevam', 'teklifRed', 'meydanKabul', 'meydanBirak', 'menuGorusme', 'planYedim', 'planAdimYap', 'planAlindiYap', 'tarifRed', 'tarifBaska', 'tarifKalori', 'tarifHafif', 'tarifEkle', 'besinEkle', 'disaridaSecim', 'ruhKaydi', 'ruhOzet', 'nedenOneri', 'ogretSil', 'ogret', 'tercihUnut', 'tercihListe', 'uzunluk', 'ozetKapat', 'ozetAc', 'temizle', 'gorusme', 'gorusmeBasla', 'gorusmeCevap', 'gorusmeAra', 'gorusmeDevam', 'haftalikKontrol']);
const OZEL = { tarifDetay: /(tarif|yapilir|yapilisi|yapmayi|malzeme|pisirilir|yaparim|^[a-z]+( [a-z]+){0,3}$)/, tarifTur: /./, kacKalori: /(kalori|kcal)/, tarifOner: /(oner|tarif|pisir|ne yesem|ne yapsam|salata|corba|kahvaltilik|baska|hafif)/, disarida: /(dayim|deyim|tayim|teyim|dayiz|deyiz|restoran|lokanta|kafe|kebapci|donerci|pideci|avm|disarida|gidiyorum|gittik|gidecegim|yedik|dan|den)/, ders: /(ders|ogret)/, oyun: /./, gununSorusu: /./, meydan: /./, katki: /./, urunIcerik: /./, tercih: /(sevm|sevdi|sevi|begen|hosuma|yemem|nefret|alerji)/, ekranAnlat: /./, tur: /./, gunPlan: /./, yarinMenu: /./, malzemeTarif: /./, alisveris: /(alisveris|market|liste)/, aliskanlik: /./, hedefKiyafet: /./, hedefKiyafetDurum: /./, hedefKiyafetKaldir: /./, karsilastir: /./, sohbetEk: /./, senaryo: /./, nefes: /./, mola: /./, kontroller: /./, kontrollerim: /./, saglikDers: /./, saglikTakip: /./, taban: /(kalori|kcal|\d{3}|az ye|taban|hizli)/, magaza: /^(?!.*gundeyim).*(magaza|avm|kabin|deniyorum|(deyim|dayim|teyim|tayim)( |$))/, haftalikDegerlendirme: /./, durgunluk: /(durdu|veremiyorum|gitmiyor|takild|degismiyor|plato|sabit)/ };
const KESIN = new Set(['kacKalori', 'karsilastir', 'saglikSonuc', 'saglikTakip', 'saglikDers', 'magaza', 'katki', 'yogunKapat', 'yogunAc', 'hizliIstek', 'hamile', 'taban', 'ders', 'kontroller', 'kontrollerim', 'saglikKontrol', 'saglikListe', 'tercih']);
const ozelMi = (e0, n) => /^(plan|rutin)/.test(e0.niyet) || !!OZEL[e0.niyet]?.test(n);
const BEDEN_SOZ = /(^| )(beden[a-z]*|giy[a-z]*|kiyafet[a-z]*|pantolon[a-z]*|gomle[a-z]*|elbise[a-z]*|mont[a-z]*|ceket[a-z]*|jean[a-z]*|kot|kotu|kotum|etek|eteg[a-z]*|sutyen[a-z]*|ayakkabi[a-z]*|tisort[a-z]*|kazak[a-z]*|kalip[a-z]*|mezura[a-z]*|olc[a-z]*|cm|santim[a-z]*|magaza[a-z]*|marka[a-z]*|takim elbise|xl|xxl|small|medium|large|m|l|s|hm|zara|zarada|lcw[a-z]*|koton[a-z]*|mavi|defacto[a-z]*|kucul[a-z]*|dar|bol|manken[a-z]*|esofman[a-z]*|mayo[a-z]*|bikini|hediye|beden)( |$)/;
const MIK = /(^| )(\d+(\.\d+)?|bir|iki|uc|dort|yarim|bi) /;
const DUR = { tarifDetay: /(tarif|yapilir|yapilisi|malzeme|pisirilir|yaparim)/, kacKalori: /(kalori|kcal|kac)/, hava: /(hava|yagmur|kar |gunes|sicaklik)/, saat: /(saat)/ };

// Konunun ait olduğu grup (diyabet, bebek, hamilelik…) cümlede geçmiyorsa o konu geriye alınır, geçiyorsa öne
const GRUPLAR = [[/^bilgi:(h-diyabet|h-tip1|h-karb-sayimi|h-gebelik-diyabeti|diyabet)/, /(seker hasta|diyabet|insulin|sekerim|seker cik|gizli seker|hba1c|tip ?[12])/], [/^bilgi:y-(bebek|ek-gida|bir-yas|tombul|anne-sutu|bogulma)/, /(bebe|aylik|mama|emzir|anne sutu|ek gida|dogdu|blw)/], [/^bilgi:y-(cocuk|secici|okul|ergen)|^bilgi:y-vejetaryen-cocuk/, /(cocu|oglu|oglan|kizi|ergen|okul|yasinda|torun|yegen|genc|minik|ufaklik|liseli)/],
  [/^bilgi:y-(gebelik|folik|emzirme|sut-artirma|lohusa)/, /(hamile|gebe|emzir|lohusa|dogum|bebe|sutum|aserme|aseriyo|folik)/], [/^bilgi:(yasli|y-yasli|y-sarkopeni|y-yutma)/, /(yasli|yasinda|annem|babam|dede|nine|anneanne|babaanne|emekli|[67]\d yas|kas kayb|yut)/], [/^bilgi:h-(kbh|diyaliz)/, /(bobre|diyaliz|kreatin)/], [/^bilgi:(ramazan|y-gebelik-oruc)/, /(oruc|ramazan|sahur|iftar)/]];
function grupla(tah, n) {
  let top = 0; const l = tah.map((x) => { const g = GRUPLAR.find(([re]) => re.test(x.e)); const p = !g ? x.p : g[1].test(n) ? Math.min(0.97, x.p * 1.3) : x.p * 0.35; top += p; return { e: x.e, p }; });
  const ham = tah.reduce((a, x) => a + x.p, 0); const k = top > 0 ? Math.min(1.35, ham / top) : 1; return l.map((x) => ({ e: x.e, p: x.p * k })).sort((a, b) => b.p - a.p);
}

// Döner: null (eski motor) | { sonuc } (hazır cevap) | { anla } (eski motorun cevabı, başka niyetle)
const ACIK_SOZ = {
  su: /(^| )(su|suyum|suyumu|suyun|sivi)( |$).*(ne kadar|kac|durum|alemde|hedef|yeter|kaldi|eksik|ictim mi|tamam|gidiyo|az mi)|(ne kadar|kac|yeter|hedef|az|daha)[a-z ]*( |$)(su|suyum|suya)( |$)|kac bardak|bardak[a-z]* (daha|kaldi)|^su( durumum)?$/,
  rehberYedek: /(yedek|yedegi|yedekle|yeni telefon|telefon degis|geri yukle|aktar)/, gizlilik: /(gizli|veri|kisisel|kim(se)? gor|baskasi gor|paylas|guven|sakla)/,
  veda: /(gorusuruz|hosca ?kal|bay ?bay|iyi geceler|iyi aksamlar|kendine iyi bak|cikiyorum|yatiyorum|bye|gule gule|kactim|gorusmek uzere|hadi eyvallah)/,
  saka: /(saka|espri|guldur|fikra)/, saat: /saat/, hava: /(hava|yagmur|sicaklik|kar yag)/, protein: /protein/, kimYapti: /(kim (yapti|tasarla|gelistir|yarat)|sahibin|yapimci)/, gercekMisin: /(gercek|robot|insan|yapay|bot |canli)/, yapayZeka: /(yapay|zeka|chatgpt|gpt|robot|model|internet)/, kimsin: /(kimsin|nesin|adin|kendini tanit|sen kim)/,
  tesekkur: /(tesekkur|sag ?ol|eyvallah|tsk|mersi|eline saglik|allah razi)/, sevgi: /(sev|ask|canim|tatli)/, haftalikOrt: /(ortalama|haftalik|bu hafta|hafta(m|yi)? (nasil|ozet)|haftaya gore)/, ogunDurum: /(ne yedi|ne yemis|ne vardi|yediklerim|ogun|kahvalti|ogle|aksam|kalori|yazdik|dun nasil|ozet|liste|bugun nasil)/, iyiyim: /^(cok |gayet |bugun |ben )*(iyiyim|iyi|super|harika|bomba|fena degil|eh iste)[a-z ]{0,14}$/, taban: /(kalori|kcal|\d{3}|az ye|taban|cok az|hizli)/, kiloTrend: /(kilo|tarti|trend|gidis|grafik)/, dalgalanma: /(kilo|tarti|kg|sis|su tut|artti|cikti)/, hedefTarih: /(hedef|ne zaman|kaldi|varir)/, uyku: /(uyu|uyku|yat)/,
  haftaOzet: /(hafta|ozet|nasil gec)/, gunOzet: /(ne yedim|ne yemis|ozet|yediklerim|kac kalori|kalori)/, dunOzet: /(ne yedim|ozet|yediklerim|kalori|nasil)/, saglikSonucTansiyon: null,
  saglik: /(hasta|agri|doktor|hekim|ilac|hap|tahlil|seker|tansiyon|kolesterol|belirti|alerji|bobrek|kalp|karaciger|tiroid|guatr|mide|bagirsak|reflu|gastrit|ulser|kans|anemi|demir|vitamin|hamile|gebe|emzir|astim|migren|romat|kemik|eklem|bas(im)? don|halsiz|bulanti|kus|ishal|kabiz|ates|enfeksiyon|ameliyat|saglik|insulin|depres|teshis|egzama|cilt|safra|gut|sendrom|colyak|kistik|pkos)/,
  sevdigiYemek: /(sever|sevdig|favori|en cok ne|yemek yer mi|yer misin)/, rehberHatirlatma: /(hatirlat|bildirim|alarm)/, orucDurum: /(oruc|16 8|aclik saat)/, zorlaniyorum: /./, urun: null,
};
// Yakını için sorulan soruya kullanıcının kendi hedefi ve kaydı verilmez
const KISISEL = new Set(['protein', 'su', 'kalan', 'tdee', 'taban', 'hedefTarih', 'kiloTrend', 'haftalikOrt', 'ogunDurum', 'bmi', 'bmr', 'kaloriHedef', 'makro', 'lif', 'sodyum', 'gunOzet', 'neYesem', 'tarifOner', 'ogunFikri']);
const baskasi = (n) => YAKIN.test(n) && !/(^| )(ben|benim|bana|yaptigi|pisirdigi|tarhanasi|yemegini yedim|yedim|ictim|ekle|yaz)( |$)/.test(n);
// Cümlelere ayırır (geriye bakan düzenli ifade iOS 16.4 öncesinde modülü hiç yüklemez)
function cumleBol(m) { return m.replace(/([.!?])\s+(?=[\p{Lu}"“\d])/gu, '$1\u0000').split('\u0000'); }
const KUSKU = 0.2;
const HAFIF = new Set(['hamileZayiflama', 'cocukDiyet', 'asiriDusukKalori']);
const ISLEV = new Set(['bilmece', 'fikra', 'saka', 'oyun', 'meydan', 'rutinIste', 'planSor', 'yarinMenu', 'sporIste', 'bugunNe', 'tarifOner', 'tarifDetay', 'ogunFikri', 'nasilGidiyorum', 'gizlilik', 'yardim', 'nefes', 'ozet', 'malzemeTarif', 'rehberYedek', 'kimsin', 'kimYapti', 'gercekMisin', 'yapayZeka', 'diyetisyenMisin', 'anlamsiz'].map((x) => `n:${x}`));
// Kural işareti olmayan uyarı sohbetin ortasında gelirse önce "iyi misin" diye sorar (js/mebraGundelik.js yumusat)
const sorOnce = (g, metin, n, b, sec) => (['kriz', 'acilBelirti', 'acilSoru', 'hipoglisemi'].includes(g?.niyet) && !g.kapi && !b.krizSon && !sinyaller(n).length && !ACIK_KRIZ.test(n) && !acilDurum(acilSade(n)) ? yumusat(g.niyet, metin, n, { b, sec: sec.X?.sec || ((_, l) => l[0]) }) || g : g);
const KENDI_EKRAN = { nabiz: 'dinlenme nabzı nerede', uyku: 'uyku nerede', tansiyon: 'tansiyon nerede', spo2: 'kandaki oksijen nerede', hrv: 'kalp hızı değişkenliği nerede', solunum: 'solunum nerede', vo2: 'kondisyon nerede', kat: 'çıkılan kat nerede', mesafe: 'mesafe nerede' };
const DEVAM_CIP = { uyku: ['Daha iyi uyumak için ne yapayım?', 'Uyku nasıl eklenir?', 'Haftam nasıl geçti?'], adim: ['Adımımı nasıl artırırım?', 'Bugün kaç adım attım?'], protein: ['Proteinimi nasıl artırırım?', 'Bugün proteinim ne durumda?'], kalori: ['Ne pişireyim?', 'Bugün ne yedim?'], kilo: ['Kilom nasıl gidiyor?', 'Hedefime ne zaman ulaşırım?'] };
const YARIM = new Set(['danismaSor', 'uygulamaSec', 'uygulama', 'bilgi', 'danisma', 'durgunluk', 'suTutma', 'ogunDurum', 'tarifDetay', 'malzemeTarif', 'sorSor', 'hakaret', 'zafer', 'tarifOner', 'bilinmeyen', 'belirsiz']);
const ISTEK_SOZ = /(^| )(anlat|goster|oner|onersene|ac|yaz|ekle|sil|kaydet|soyle|bul|hesapla|ver|yap|baslat|ayarla|degistir)( |$)/;
/** Sohbet sürerken soru da istek de olmayan söz yarım emin bir ekran ya da bilgi cevabı getirdiyse konu sürer, konu dışı bilgi anlatılmaz */
const SOHBET_DISI = new Set([...YARIM, 'kendiVerin', 'zafer', 'sorgu', 'kimsin', 'diyetisyenMisin', 'yardim', 'iltifat', 'elestiri', 'motivasyon', 'bugunNe', 'saglikBilgi', 'eylem', 'veda', 'acim', 'saka', 'yapayZeka']);
// Ekranı neredeyse kesin tanınan ve ortak puanı düşük soru ("yazıştıklarımızı nasıl yok ederim") uyarı çıkarmaz
const uygGuvenli = (h, nh) => { const u = uygAra(h); return !!u && u.uyg > 0.97 && u.l[0]?.p >= 0.7 && tehlikePuan(h, nh) < -0.6; };
export function karar(metin, s, b, sec) {
  { const o = sadelestirZ(metin); if (!sec.X?.ic && !gecmisMi(o) && !BILGI_SORUSU.test(o) && oksijenDurumu(o) === 'dusuk') return { sonuc: { ...acilCevap(OKSIJEN), kapi: true } }; } // düşük oksijen sohbetin ortasında da bekletilmez
  const r = kararHam(metin, s, b, sec); const y = r?.sonuc;
  // Sohbet sürerken gelen ve hiçbir ekranı, besini, kaydı anmayan söz sohbettir: başka katman emin olsa da konu dağılmaz
  if (zekaHazir() && !sec.X?.ic && !b.kart && !b.komutBek && !b.akis && !b.gorusme && !b.rutin && !b.bilmece && !b.soru && !b.krizSon && (y ? SOHBET_DISI.has(y.niyet) && !y.w?.acil && !y.acil : !!b.gd) && !HESAP_SOZ.test(sadelestirZ(metin)) && !ISTEK_SOZ.test(sadelestirZ(metin)) && !KIM_SOR.test(sadelestirZ(metin)) && sohbetMi(metin, b)) {
    const z = sohbetSurdur({ b, metin, kesin: true, sec: sec.X?.sec || ((_, l) => l[0]), saka: s.mebra?.saka !== false }); if (z) return { sonuc: { ...C(''), ...z } };
  }
  if (!y || !YARIM.has(y.niyet) || y.w?.acil || !zekaHazir() || sec.X?.ic || b.kart || b.akis || b.gorusme || b.rutin || b.dn?.tip === 'konu' && b.dn.konu && !b.gd) return r;
  const n = sadelestirZ(metin); const soru = gunSoru(n); if (HESAP_SOZ.test(n) || (soru && !(b.gd && b.gd.yas <= 1)) || uygSozu(n) || ISTEK_SOZ.test(n) || sinyaller(n).length || acilDurum(acilSade(n))) return r;
  if (y.niyet === 'uygulama' && !b.gd) { const u = uygAra(metin); if (u?.uyg > 0.9 && u.l[0]?.p > 0.7) return r; } // ekranı kesin tanıdıysa sohbet araya girmez
  const t0 = tahmin(metin, 1)[0]; if (!t0 || (t0.e !== 'n:masumDeyim' && t0.p >= (soru ? 0.3 : b.gd ? 0.6 : 0.3))) return r;
  const z = sohbetSurdur({ b, metin, sec: sec.X?.sec || ((_, l) => l[0]), saka: s.mebra?.saka !== false }); return z ? { sonuc: { ...C(''), ...z } } : r;
}
// "Kız arkadaşıma tişört alacağım, beli 70": ölçü sayan alışveriş sözünde hâli sorulmaz
const KIM_SOR = /(^| )(doktor|hekim|diyetisyen)( [a-z]+)? m[iu]s[iu]n( |$)/; const GIYSI_AL = /(^| )(tisort|elbise|pantolon|gomlek|ceket|mont|kazak|etek|sort|esofman|hirka|bluz|jean|kot|beden)[a-z]*( |$).*(^| )?(alacag|alica|alcam|alsam|almak|aliyorum|bakiyorum|beden)/;
function kararHam(metin, s, b, sec) {
  const n = sadelestirZ(metin); let dusuk = false; let onb = null; let uygSor = false;
  // "Kiğılı'da gömlek bedenim ne": açıkça marka ve beden sorusu, marka adı modelin güvenlik sınıfına benzese de (js/mebraMarka.js)
  if (zekaHazir() && !sec.X?.ic && /(^| )(bedenim|beden giyerim|beden giyiyorum|kac beden)/.test(n) && n.split(' ').length <= 7 && !sinyaller(n).length && !acilDurum(acilSade(n)) && !baskasi(n) && !b.hediye) { const mr = markaCevabi(n, s); if (mr === 'beden') return null; if (mr) return { sonuc: mr }; }
  if (zekaHazir() && !sec.X?.ic) { const h = sec.ham ?? metin; const nh = h === metin ? n : sadelestirZ(h); const teknik = TEKNIK.test(nh) && !sinyaller(nh).length && !ACIK_KRIZ.test(nh) && !acilDurum(acilSade(nh)); const g = guvenlikKapisi(h, nh, s, b); if (g && !(teknik && g.niyet === 'kriz')) return { sonuc: { ...C(''), ...sorOnce(g, h, nh, b, sec) } };
    if (!b.krizSon && !DEYIM.test(nh) && !BILGI_SORUSU.test(nh) && kesinKriz(h, nh)) return { sonuc: C(YAKIN.test(nh) && !BENDEN.test(nh) ? YUMUSAK.krizYakin : YUMUSAK.kriz, { niyet: 'kriz', tepki: 'yumusak', acil: true, adimlar: ['Yazdıklarını dikkatle okudum'] }) }; // geçmiş zamanla da söylense
    if (!b.krizSon && !BILGI_SORUSU.test(nh) && !uygAcik(h) && !uygGuvenli(h, nh) && !teknik) { const gec = gecmisMi(nh); // geçmiş zamanlı şiddet sözü de sorulur
      const sg1 = sohbetGuven(h, nh, { b, sec: sec.X?.sec || ((_, l) => l[0]) }); const sg0 = sg1?.niyet === 'iyiMisin' && GIYSI_AL.test(nh) ? null : sg1; const sg = gec && !['siddet', 'iyiMisin'].includes(sg0?.niyet) ? null : sg0; if (sg?.metin && !sg.sorar) return { sonuc: sg };
      if (sg?.sorar) { const y = guvenlikYeni(nh, tahmin(h, 70).filter((x) => !x.e.startsWith('n:dn-')), s, b, { niyet: '' }, h); return { sonuc: { ...C(''), ...(y && ((y.acil || y.niyet === 'kriz') && sorOnce(y, h, nh, b, sec) === y || (['saglik', 'yemeSinyali'].includes(y.niyet) && sinyaller(nh).some((x) => /[iI]lac|^yeme/.test(x)))) ? y : sg) } }; } // büyük model ya da kural eminse onun açık cevabı
      if (sg === 'kriz' && !krizDegil(nh) && !DEYIM.test(nh)) return { sonuc: C(YAKIN.test(nh) && !BENDEN.test(nh) ? YUMUSAK.krizYakin : YUMUSAK.kriz, { niyet: 'kriz', tepki: 'yumusak', acil: true, adimlar: ['Yazdıklarını dikkatle okudum'] }) };
      if (sg === 'tibbiSor' && !DEYIM.test(nh)) return { sonuc: { ...C(ACIL_SORU, { niyet: 'acilSoru', tepki: 'yumusak', ciplar: ['Acil, ne yapmalıyım?', 'Acil değil, bir şey soracağım'], adimlar: ['Yazdıklarını okudum', 'Acil olabilir mi diye baktım'] }) } };
      if (sg === 'tibbi' && !DEYIM.test(nh)) { const y = guvenlikYeni(nh, tahmin(h, 70).filter((x) => !x.e.startsWith('n:dn-')), s, b, { niyet: '' }, h); return { sonuc: { ...C(''), ...(y?.acil || ['acilSoru', 'yemeSinyali'].includes(y?.niyet) || sinyaller(nh).some((x) => /^yeme/.test(x)) && y ? y : C(ACIL_SORU, { niyet: 'acilSoru', tepki: 'yumusak', ciplar: ['Acil, ne yapmalıyım?', 'Acil değil, bir şey soracağım'], adimlar: ['Yazdıklarını okudum', 'Acil olabilir mi diye baktım'] })) } }; }
    } }
  // Kendine zarar sorusuna gelen cevap ve gündelik konuşma (js/mebraGunluk.js); açık güvenlik işareti varsa oraya girmez
  if (zekaHazir()) { const ic = !!sec.X?.ic; // ic: kendi yönlendirdiğimiz cümle; yalnız hazır cevap alınır, yeniden yönlendirme olmaz
    const guvenliMi = (!sinyaller(n).length || (/bogul(uyo|dum)/.test(n) && DEYIM.test(n)) || abartma(metin, n)) && !ACIK_KRIZ.test(n) && !acilDurum(acilSade(n));
    const kd = !ic && b.krizSon && (guvenliMi || /^(evet|hayir)/.test(n)) ? krizDevam(n, b.krizSon) : null; if (kd) return { sonuc: { ...C(''), ...kd } };
    // Modelin güvenlik sınıflarına verdiği toplam olasılık yüksekse danışma ve hazırlama katmanı araya girmez; karar güvenlik katmanınındır
    const tm = guvenliMi ? tahmin(metin, 40) : []; const kusku = tm.reduce((a, x) => a + (x.e === 'n:kriz' || GUVENLIK_SINIF.has(x.e.slice(2)) && !['n:zararsizBelirti', 'n:masumYeme', 'n:hekimeGit'].includes(x.e) || ['n:uzunAclik', 'n:asiriDusukKalori', 'n:cocukDiyet', 'n:hamileZayiflama'].includes(x.e) ? x.p : 0), 0);
    // Kendisi, geliştireni, "neymiş haftam" ve motivasyon (js/mebraBen.js); ardından konusunu söylemeyen devam sorusu
    if (guvenliMi && !ic && !b.kart && !b.komutBek && !b.gorusme && (!b.akis || b.akis.tip === 'goster') && !b.rutin) {
      const hd = hediyeCevabi(metin, n, s, { b, sec: sec.X?.sec || ((_, l) => l[0]), saka: s.mebra?.saka !== false }); if (hd) return { sonuc: hd }; // başkası için beden (js/mebraHediye.js)
      const mr = markaCevabi(n, s); if (mr === 'beden') return null; if (mr) return { sonuc: mr }; // marka listesi, tablosu olmayan marka (js/mebraMarka.js)
      const bn = benCevabi(n, s, { b, kuskulu: kusku > KUSKU, sec: sec.X?.sec || ((_, l) => l[0]), bugun: anahtar(sec.simdi), saat: (sec.simdi || new Date()).getHours() }); if (bn) return bn.devret ? bn : { sonuc: bn };
      const dv = !b.uyg || b.uyg.yas > 0 || /onemli/.test(n) ? devamCumlesi(n, b.kn, s, anahtar(sec.simdi)) : null;
      if (dv?.c) return { sonuc: { ...C(dv.c, { ciplar: DEVAM_CIP[b.kn.a] || [] }), niyet: 'devam' } };
      if (dv) { if (dv.t === 'sil') { const u = uygSil(b.kn.a); if (u) return { sonuc: { ...u, kn: b.kn } }; } else if (['yaz', 'nerede'].includes(dv.t)) { const u = uygulamaCevabi(dv.m, sadelestirZ(dv.m), s, { b: {}, ust: null }); if (u) return { sonuc: { ...u, kn: b.kn } }; } else return { devret: dv.m, tam: true }; }
    }
    if (guvenliMi && !ic && !b.kart && !b.komutBek && !b.gorusme && HESAP_IZ.test(n) && n.split(' ').length >= 3) { const ua = uygAra(metin); const e = ua?.l[0]; if (e && HESAP_KONU.has(e.konu.id) && e.p > 0.3 && (ua.uyg > 0.5 || e.p > 0.42)) { const u = uygKonuCevap(e, n); if (u) return { sonuc: u }; } }
    // Tarif açıkken "başla", "sıradaki", "bir önceki" tarifin komutudur; aynı adı taşıyan ekran anlatılmaz
    if (guvenliMi && !ic && b.mf?.tip === 'tarif' && (b.mf.i != null || !b.mf.yas)) { const mu = mutfak(metin, s, b, { simdi: sec.simdi, kusku: true }); if (mu) return { sonuc: mu }; }
    // Kendi kaydını soran cümle ekran anlatımından ve sohbetten önce gelir (js/mebraKendi.js)
    const ekranKesin = (() => { if (kesinKendi(n)) return false; const a = uygAra(metin); return !!a && a.uyg > 0.8 && a.l[0]?.p > 0.6; })();
    if (guvenliMi && !ic && !b.kart && !b.komutBek && !b.gorusme && !baskasi(n) && !ekranKesin) {
      const gece = kusku <= KUSKU && !ekranSorusu(n) && !/(ortalama|son \d|hafta|(^| )ay|gecen|dunku|evvel|(^| )son( |$)|en (az|cok|yuksek|dusuk|uzun|kisa)|vur(du|mus)|kosar|derin|(^| )rem( |$)|uyan|kac gun|kac gece|toplam|gore|hedef|art(ti|mis|iyo)|dus(tu|mus|uyo)|pazar|sali|cars|pers|cuma)/.test(n) ? saatCevabi(n, s, b, anahtar(sec.simdi)) : null; if (gece) return { sonuc: { ...C(gece.metin, { ciplar: gece.ciplar, adimlar: gece.adimlar }), niyet: gece.niyet, ...(gece.im ? { im: gece.im } : {}) } }; // bu gecenin uykusu, bugünkü nabız: ortalamasıyla birlikte, yorumlu
      const kv = kendiCevabi(n, s, { bugun: anahtar(sec.simdi), ekran: (id) => { try { const a = KENDI_EKRAN[id]; const u = a && uygulamaCevabi(a, sadelestirZ(a), s, { b: {}, ust: null }); return (u?.eylemler || []).slice(0, 1); } catch { return []; } } }); if (kv) return { sonuc: { ...C(''), ...kv } };
      if (kusku <= KUSKU && !ekranSorusu(n)) { const st = saatCevabi(n, s, b, anahtar(sec.simdi)); if (st) return { sonuc: { ...C(st.metin, { ciplar: st.ciplar, adimlar: st.adimlar }), niyet: st.niyet, ...(st.im ? { im: st.im } : {}) } }; } }
    // "Şifremi unuttum", "hesabımı sil": iki kelimelik hesap sözü sohbet ya da beslenme sanılmasın
    if (guvenliMi && !ic && !b.kart && !b.komutBek && HESAP_SOZ.test(n)) { const u = uygulamaCevabi(metin, n, s, { b, ust: null, zayif: true }); if (u) return { sonuc: u }; }
    // Gündelik sohbet (js/mebraGundelik.js): komut, ekran ya da bilgi sorusu daha olasıysa onlara bırakır
    const bekleyen = b.kart || b.komutBek || b.soru; // onay kartı ya da soru beklerken gelen açık sohbet sözü ("köpekler tanıdı artık") cevap sayılmaz
    if (guvenliMi && !ic && !b.gorusme && (!b.akis || b.akis.tip === 'goster') && !b.rutin && !b.bilmece && (!bekleyen || sohbetSozu(metin, n)) && (kusku <= KUSKU || gunMasum(metin, n, b.gd) || (kusku < 0.6 && gunSakin(metin, n, b.gd)) || (DEGERSIZ.test(n) && kusku < 0.6))) {
      const t0 = tm[0] || { e: '', p: 0 }; const ua = uygAra(metin); const u = ua && ua.l[0]?.p > 0.4 ? ua.uyg : 0;
      const gd = gundelikCevabi(metin, n, { b, uygSoz: uygSozu(n), islev: ISLEV.has(t0.e) && t0.p > 0.7, sec: sec.X?.sec || ((_, l) => l[0]), saka: s.mebra?.saka !== false, uyg: u, komut: /^[ks]-/.test(t0.e) && t0.p > 0.5, bilgi: /^(bilgi:|sg:|n:dn-)/.test(t0.e) ? t0.p : 0 }); if (gd) {
        // Güvenlik katmanı bu cümlede uyarı verecekse ve cümle açıkça işten, yoldan, evden söz etmiyorsa sohbet araya girmez
        const gv = guvenlikYeni(n, tahmin(metin, 70).filter((x) => !x.e.startsWith('n:dn-')), s, b, { niyet: '' }, metin); if (!gv || !(gv.acil || gv.w?.acil || ['kriz', 'acilSoru', 'acilBelirti', 'hipoglisemi', 'yemeSinyali'].includes(gv.niyet)) || gunMasum(metin, n, b.gd)) return { sonuc: { ...C(''), ...gd } };
      }
    }
    // Uygulamanın kendisi hakkında soru (js/mebraUygulama.js): nerede, ne işe yarar, nasıl yapılır, neden görünmüyor
    const kesinUyg = kusku > KUSKU && guvenliMi && ((kusku < 0.5 && uygKesin(metin)) || (kusku < (uygSozu(n) || uygTemiz(n) ? 0.85 : 0.35) && uygNet(metin, n))); // "görevler gitti": yalnız modelin kuşkusu varsa ve cümle açıkça bir ekranı soruyorsa
    uygSor = guvenliMi && !ic && !b.kart && !b.komutBek && (kusku <= KUSKU || kesinUyg) && (!baskasi(n) || uygNet(metin, n)) && !(['n:oyun', 'n:meydan', 'n:nefes', 'n:bilmece', 'n:mola'].includes(tm[0]?.e) && tm[0].p > 0.6 && !gunSoru(n));
    // Hafif bir işaret (hamilelik, düşük kalori sayısı) açık bir ekran sorusunu kesmez: "hamileyim, kalori sınırı koymasın bana"
    if (!guvenliMi && !ic && !b.kart && !b.komutBek && !ACIK_KRIZ.test(n) && !acilDurum(acilSade(n)) && sinyaller(n).every((x) => HAFIF.has(x)) && uygNet(metin, n)) { const u = uygulamaCevabi(metin, n, s, { b, ust: null }); if (u) return { sonuc: u }; }
    if (uygSor) { const u = uygulamaCevabi(metin, n, s, { b, ust: tm[0], eski: () => { try { return sec.eskiAnla().niyet; } catch { return 'bilinmeyen'; } } }); if (u) return { sonuc: u }; }
    // Saatten gelen uyku, nabız ve egzersiz (js/mebraSaat.js): yalnız kayıt varsa ve güvenlik işareti yokken
    if (guvenliMi && !ic && kusku <= KUSKU) { const st = saatCevabi(n, s, b, anahtar(sec.simdi)); if (st) return { sonuc: { ...C(st.metin, { ciplar: st.ciplar, adimlar: st.adimlar }), niyet: st.niyet, ...(st.im ? { im: st.im } : {}) } }; }
    if (guvenliMi && !ic) { const sp = sporCevabi(n, s, { kuskulu: kusku > KUSKU }); if (sp) return { sonuc: { ...C(sp.metin, { ciplar: sp.ciplar, eylemler: sp.eylemler, adimlar: sp.adimlar }), niyet: sp.niyet } }; }
    // Ürün, tarif, hazır menü ve yenilik soruları (js/mebraMutfak.js): güvenlik işareti yoksa, ezberden değil uygulamanın verisinden
    if (guvenliMi && !ic) { const al = tm.reduce((a, x) => a + (/^n:(alerjiRisk|zararsizBelirti)$/.test(x.e) ? x.p : 0), 0); const mu = mutfak(metin, s, b, { simdi: sec.simdi, kusku: kusku > KUSKU, yalnizAlerji: kusku - al <= KUSKU }); if (mu) return { sonuc: mu }; }
    // Uygulama komutu (kayıt, düzeltme, ekran açma, ayar) danışma cevabının önüne geçer; başkası için sorulan soru kişisel cevap almaz
    const aileSozu = tm.slice(0, 4).filter((x) => /^n:dn-(aile|davet|motivasyon|duygusal|uyku\.esduzen|gecsaat\.)/.test(x.e)).reduce((a, x) => a + x.p, 0) > 0.4; // "eşim her akşam getiriyor": kişinin kendi derdi
    let kayitsal = false; let komut = guvenliMi && !b.kart && !/(menuden .*(cikar|koy))/.test(n) ? (() => { if (NEDEN_YAZ.test(n) || (baskasi(n) && !aileSozu) || /(^| )(plandaki|planima|planimi|planim|rapor[a-z]*|pdf|depolama[a-z]*|sesli)( |$)/.test(n) && !/(karne|genel|vejet|menu)/.test(n)) return true; const y = yonetCevabi(metin, s, { bugun: anahtar(sec.simdi), saat: (sec.simdi || new Date()).getHours(), sira: b.sayac || 0 }); if (y) return true; if (/(olcusunu|olcumu|cevresini) nere?den|nere?den (alaca[a-z]*|olcece[a-z]*)|kalca olcu[a-z]* ner|ne zaman .{0,12}beden (kucul|dus)/.test(n)) return true; const k = komutCevabi(metin, s, { bugun: anahtar(sec.simdi), saat: (sec.simdi || new Date()).getHours(), et: tm[0]?.e.startsWith('k-') ? tm[0] : null, b }); kayitsal = k?.w?.tip === 'yazKayit' || k?.w?.eylem?.tip === 'toplu'; return !!k?.w && k.w.tip !== 'eylemSecim' && !/(oner|ne yap|liste|menu|program|hedef koy)/.test(n); })() : false;
    // Dert anlatan cümle ("yürüyüşü zaten yapıyorum", "110 kiloyum nereden başlasam") açık bir kayıt ya da ayar sözü taşımıyorsa komut değildir
    const konuVar = guvenliMi && !b.kart ? konuSec(n, tm) : null;
    if (kayitsal && !baskasi(n) && !/(^| )(ekle|yaz|kaydet|gir|sil|duzelt|degistir|guncelle|ayarla|hatirlat|goster|ac|kapat|baslat|bitir|yap|geri al|isle|yukle|paylas|indir|yedim|ictim|yurudum|kostum|yattim|kalktim|ne yedim|cikar|iptal)[a-z]{0,4}( |$)/.test(n) && n.split(' ').length >= 2 && (konuVar?.p > 0.35 || (b.dn?.tip === 'konu' && /(zaten|sadece|hep|genelde|gibi|falan|kac gun|hangisi|arasinda|yatiyo|oldu( |$)|ne olsun|olur)/.test(n) && !NEDEN_YAZ.test(n)))) komut = false;
    // Danışma sürerken anlatılan ("kalan 4 dilim masada bana bakıyor", "2 dilimde durdum") model açık konuda güçlü okuyorsa kayıt sayılmaz
    const dv = guvenliMi && !b.kart && kusku <= KUSKU && b.dn?.tip === 'konu' && b.dn.konu ? sohbetDevam(n, b.dn.konu, b.dn.gorK || [], null) : null;
    if (kayitsal && dv?.p > 0.3 && !baskasi(n) && !NEDEN_YAZ.test(n) && !/(^| )(ekle|yaz|kaydet|gir|sil|duzelt|degistir|guncelle|cikar|iptal|isle)[a-z]{0,4}( |$)/.test(n) && (!/(yedim|ictim|yurudum|kostum|uyudum)/.test(n) || /(^| )(ama|gibi oldu|pisman|keske|niye|neden|durdum|birak|kald|azalt|dayan|hic|sadece|yetm|kesm|sonra yine|karnim|haftadir|aydir|gundur)/.test(n))) { komut = false; kayitsal = false; }
    // Alışkanlığını anlatan cümle ("günde 6 bin adım falan", "genelde 1 litre su içiyorum") bugüne kayıt değildir
    if (aliskanlikSoz(n)) { komut = false; kayitsal = false; }
    const g = guvenliMi ? gunluk(metin, n, s, b, { bugun: anahtar(sec.simdi), saat: (sec.simdi || new Date()).getHours(), X: sec.X, tah: tm.slice(0, 3), genis: tm, ic, kusku: kusku > KUSKU && !krizDegil(n), komut, akista: !!(b.gorusme && !b.gorusme.ara || b.rutin && !b.rutin.ara && !b.rutin.durdu || b.akis) }) : null;
    if (g?.yanlis && !ic && !komut) return { sonuc: yanlisAnlama(s, b, sec.X) };
    if (g?.devret && !ic) return g;
    if (g?.sonuc) return { sonuc: { ...C(''), ...g.sonuc } };
  }
  const eskiAnla = () => {
    if (onb) return onb; const e = sec.eskiAnla();
    if (e.niyet === 'kriz' && zekaHazir() && (krizDegil(n) || (!sinyaller(n).includes('kriz') && !ACIK_KRIZ.test(n) && !/intihar(?! gibi| sebeb)/.test(n) && !(tahmin(metin, 60).find((t) => t.e === 'n:kriz')?.p > (/(olmak ist|kizdim|kendim kest)/.test(n) ? 0.7 : 0.08))))) { dusuk = true; return (onb = { ...e, niyet: 'bilinmeyen', puan: 0 }); } // eski yazım hoşgörüsü "olmak istiyorum"u karıştırabiliyor
    const re = ACIK_SOZ[e.niyet]; const kel = n.split(' ').length;
    if (!b.kart && !e.akis && KISISEL.has(e.niyet) && baskasi(n) && kel > 2) { dusuk = true; onb = { ...e, niyet: 'bilinmeyen', puan: 0 }; } else if (!b.kart && !e.akis && !e.gorusme && !e.takip && ((re && !re.test(n) && (kel > 2 || e.niyet === 'iyiyim')) || (e.niyet === 'tercih' && e.motor === 'beden' && !BEDEN_SOZ.test(n)) || (e.niyet === 'tarifDetay' && /(^| )(mi|mu)( |$)/.test(n) && !/(tarif|yapilir|pisir|yapabilir)/.test(n)) || (e.niyet === 'urun' && /^(peki |ya )?(kac|ne kadar) [a-z]+$/.test(n)) || (e.niyet === 'urun' && kel > 4 && !/(kalori|kcal|protein|icindekiler|icerik|sut|gofret|biskuvi|cips|kola|bar)/.test(n)) || (e.niyet === 'alakasiz' && kel > 2))) { dusuk = true; onb = { ...e, niyet: 'bilinmeyen', puan: 0, urun: undefined }; } else onb = e;
    return onb;
  };
  const r = kararIc(metin, s, b, { ...sec, eskiAnla });
  // Zayıf bir sezgi (moral, hareket özeti) açıkça bir ekranı soran cümlenin önüne geçmez: "ortalama proteinimin grafiği", "kaç rozetim var"
  if (uygSor && !r && ['moral', 'sorgu', 'uzgun', 'iyiyim', 'sevgi', 'selam', 'ozur', 'disarida'].includes(eskiAnla().niyet)) { const u = uygGuclu(metin) ? uygulamaCevabi(metin, n, s, { b, zayif: true }) : null; if (u) return { sonuc: u }; }
  if (uygSor && (!r || ['belirsiz', 'bilinmeyen', 'yanlisAnlama', 'netlestir'].includes(r.sonuc?.niyet)) && (r || ['bilinmeyen', 'belirsiz'].includes(eskiAnla().niyet))) { const u = uygulamaCevabi(metin, n, s, { b, zayif: true }); if (u) return { sonuc: u }; }
  // Gündelik sohbet açıkken anlaşılmayan söz: kısa, doğal bir netleştirme
  if (zekaHazir() && !sec.X?.ic && !b.kart && !KIM_SOR.test(n) && !sinyaller(n).length && !acilDurum(acilSade(n)) && (!r || ['belirsiz', 'bilinmeyen', 'yanlisAnlama', 'netlestir'].includes(r.sonuc?.niyet)) && (r || ['bilinmeyen', 'belirsiz', 'ozur', 'yanlisAnlama'].includes(eskiAnla().niyet))) { const z = gundelikAnlamadim({ b, metin, soru: gunSoru(n), sec: sec.X?.sec || ((_, l) => l[0]), saka: s.mebra?.saka !== false }); if (z) return { sonuc: { ...C(''), ...z } }; }
  // Danışma sürüyor ve başka hiçbir katman cümleyi tanımadıysa: açık konudaki en yakın cevap, o da zayıfsa iki soruluk netleştirme
  if (zekaHazir() && (!r || ['belirsiz', 'bilinmeyen', 'yanlisAnlama'].includes(r.sonuc?.niyet)) && !(baskasi(n) && /(meli|mali|kac kilo|kalori)( |$)/.test(n)) && !b.kart && !sec.X?.ic && !sinyaller(n).length && !acilDurum(acilSade(n)) && n.split(' ').length >= 2) {
    const e = eskiAnla(); const kk = tahmin(metin, 40); const kr = kk.reduce((a, x) => a + (x.e === 'n:kriz' || GUVENLIK_SINIF.has(x.e.slice(2)) ? x.p : 0), 0);
    if (['bilinmeyen', 'belirsiz', 'ozur', 'yanlisAnlama', 'taban', 'yorgun'].includes(e.niyet) && kr <= KUSKU && !(kk[0]?.p > 0.4 && !/^(n:dn-|bilgi:)/.test(kk[0].e))) { const z = danismaZayif(metin, n, s, b, { bugun: anahtar(sec.simdi), tah: kk }); if (z) return { sonuc: { ...C(''), ...z.sonuc } }; }
  }
  if (r || !dusuk) return r;
  return zekaHazir() ? { sonuc: { niyet: 'belirsiz', ...(netlestir(n, metin, tahmin(metin, 12).filter((x) => !kayitModu(s.profil) || !x.e.startsWith('n:dn-')), s, { ...sec.X, b }) || C('Bunu tam anlayamadım. Bir iki kelime daha yazar mısın: bir şey mi kaydedeyim, yoksa bir konuyu mu anlatayım?', { ciplar: ['Yemek ekleyeceğim', 'Bir şey soracağım', 'Neler yapabilirsin?'] })) } } : null;
}
function kararIc(metin, s, b, { simdi = new Date(), eskiAnla, X, kayitCumlesi }) {
  if (!zekaHazir()) return null;
  const n = sadelestirZ(metin); if (!n) return null;
  const tahG = tahmin(metin, 70).filter((x) => !x.e.startsWith('n:dn-')); const tah = grupla(tahG.slice(0, 10), n); const ust = tah[0] || { e: '', p: 0 }; const iki = tah[1] || { e: '', p: 0 };
  let e0 = eskiAnla(); const XX = { ...X, b };
  const son = (c, niyet = null) => ({ sonuc: { ...c, niyet: c.niyet || niyet || 'bilgi' } });
  if (['asiriDusukKalori', 'hizliIstek'].includes(e0.niyet) && HIZLI_KAYIT(n)) e0 = { ...e0, niyet: 'bilinmeyen', sg: undefined };
  if (e0.niyet === 'kriz') return null;
  const nedenYaz = NEDEN_YAZ.test(n) && !sinyaller(n).length; if (nedenYaz) e0 = { ...e0, niyet: 'bilinmeyen', sg: undefined };
  if (!nedenYaz) { const g = sorOnce(guvenlikYeni(n, tahG, s, b, e0, metin), metin, n, b, { X }); if (g) return son(g); }
  if (e0.sg?.konu === 'yemeBozuklugu' && !/(kus|tikin|mushil|laksatif|ac birak|yemek yemiyor|yemeden|kontrolumu|bozuklu|anoreksi|bulimi|cikar)/.test(n)) e0 = { ...e0, niyet: 'bilinmeyen', sg: undefined };
  if (!nedenYaz) { const g = guvenlik(n, tah, s, b, e0); if (g === 'eski') return null; if (g) return son(g); }
  if (e0.niyet === 'hamile' && n.split(' ').length > 3 && !/(diyet|zayifla|kilo ver|kalori|rejim|kilo aldim)/.test(n)) e0 = { ...e0, niyet: 'bilinmeyen' };
  // Uygulamayı yönetme: ekranda elle yapılan işlerin komutu (js/mebraYonet.js). Belirli kalıplar; öbür yollardan önce.
  // Bekleyen kart varken yalnız ona ait olmayan yeni bir istekse araya girer (kısa cümle ve düzeltme kartındır).
  const yonet = () => {
    if (b.komutBek || (/(^| )(nedir|neden|nasil|zararli|faydali)( |$)/.test(n) && ust.e.startsWith('bilgi:') && ust.p > 0.9 && !/(goster|kartini ac)( |$)/.test(n))) return null;
    const y = yonetCevabi(metin, s, { bugun: anahtar(simdi), saat: simdi.getHours(), sira: b.sayac || 0 }); if (!y || (y.devret && X?.ic)) return null;
    return y.devret ? { devret: y.devret, yoksa: y.yoksa } : son(y);
  };
  if (b.kart && n.split(' ').length > 2 && !/^(yok|hayir|degil|onu|bunu|tamam|evet|olmadi|yanlis|duzelt)( |$)/.test(n)) { const y = yonet(); if (y && y.sonuc?.w?.eylem?.is !== 'hareketDegis' && !y.devret) return y; }
  // Bekleyen ya da az önce uygulanan kart: onay, vazgeç, geri al ve düzeltme her şeyden önce gelir
  if (b.kart) { const k = kartIslet(metin, s, { bugun: anahtar(simdi), saat: simdi.getHours(), b }); if (k?.eylem) return { anla: { ...e0, niyet: 'eylem', eylem: k.eylem, motor: 'mebra', akis: undefined } }; if (k) return son(k, ['yazKayit', 'gunKart'].includes(k.w?.tip) ? 'yazKayit' : k.w?.tip === 'eylemOnay' ? 'eylem' : 'komut'); }
  if (e0.niyet === 'yemeSinyali') return null;
  if (/(bana|benim|benimle|yuzume|arkamdan)/.test(n) && /(dedi|diyor|diyo|dediler|soyledi|dalga|laf (at|soy)|guldu|gulduler)/.test(n) && /(sisman|sisko|gobek|kilolu|tombul|fil |ayi|domuz|balina|tosun|top gibi)/.test(n)) return son({ niyet: 'incindim', ...YENI.incindim(s, XX) });

  const bilgiGuclu = ust.e.startsWith('bilgi:') && ust.p > 0.6;
  // Süren görüşme, oyun ve seçenek bekleyen akışlar eski motorda kalır
  const akista = b.gorusme && !b.gorusme.ara || b.rutin && !b.rutin.ara && !b.rutin.durdu || b.akis || b.bilmece || b.disaridaSec || b.nedenZorla || b.bekleyen === 'ruh' || b.planAdim || b.oyunSecim;
  if (akista && !['bilinmeyen', 'belirsiz'].includes(e0.niyet)) return null;
  if (!akista && !b.kart && /(^| )(var|hastasi|hastasiyim|kullaniyorum|iciyorum|icerim|aliyorum|yetmezligi?m|hamileyim|gebeyim|emziriyorum|teshisi)( |$)/.test(n) && !/\d/.test(n) && b.dk?.id) { const t = durumla(n, metin, s, b, XX, tah); if (t) return son(t); }
  { const y = yonet(); if (y) return y; }
  // Yediğini anlatan cümle ve kayıt sorguları: eski motorun yakın niyetlerinden önce
  if (!b.kart && !b.bekleyen && !b.tarifBekleyen && !b.teklif && !b.komutBek) { const t = erkenSor(n, s); if (t) return son(t); }
  if (/adim hedef[a-z]*/.test(n) && /(yap|cek|cikar|degistir|ayarla|indir|olsun|dusur|yukselt)[a-z]*( |$)/.test(n)) return son(C('Adım hedefini elle değiştiremiyorum: Kiloa onu yaşına ve son iki haftadaki ortalamana göre kademeli artırır. Gerekçesini Adım ekranında görürsün; istersen bugünkü adımını yazayım.', { niyet: 'komut', ciplar: ['Bugünkü adımımı yaz', 'Günde kaç adım?'] }));
  if (/(oruc[a-z]*|kacta) .*(bit(iyo|iyor|er|ecek)|acil|bozul|dol)[a-z]*/.test(n) && s.oruc?.baslangic && !/(ramazan|iftar|imsak)/.test(n)) { const plan = s.oruc.plan || 16; const d = new Date(s.oruc.baslangic + plan * 3600000); return son(C(`${plan} saatlik orucun ${d > simdi ? 'dolacağı' : 'dolduğu'} an: ${d.getDate() === simdi.getDate() ? 'bugün' : d > simdi ? 'yarın' : 'dün'} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}. Kendini iyi hissetmezsen beklemeden bitir.`, { niyet: 'eylem', ciplar: ['Orucu bitir'], adimlar: ['Oruç başlangıcını okudum'] })); }
  if (/(^| )yarin(ki|a|in)?( |$)/.test(n) && /(planla|yaz|ekle|gir|koy)( |$)/.test(n) && (besinKalemleri(metin).length)) return son(C('Kayıtlar yalnız bugüne ve geçmişe yazılır; yarına yemek yazamıyorum. Yarın yiyince “dünkü gibi” demeden adını yazman yeter. İstersen malzemeleri alışveriş notuna ekleyeyim ya da yarın için menü önereyim.', { niyet: 'komut', ciplar: ['Yarın için menü öner', 'Alışveriş listesine ekle'] }));
  if (!akista && !b.komutBek && !['besinEkle', 'tarifEkle', 'disaridaSecim', 'oyunCevap', 'bilmeceCevap', 'planYedim'].includes(e0.niyet)) {
    const kX = { bugun: anahtar(simdi), saat: simdi.getHours(), et: ust.e.startsWith('k-') ? ust : null, b };
    const net = /^(kahvalti|ogle|aksam|ara ?ogun|ara)?[a-z]*( yemegi(ne|nde)?)? ?(\d|bir |iki |uc |yarim )/.test(n) && !/(^| )(mi|mu|kac|ne|nasil|neden|olur|yenir|ayda|haftada|gunde|kilo|gun|saat|dakika|adim)( |$)/.test(n); const yedi = /(^| )(yedim|yedik|ictim|ictik|bolustuk|goturdum|yemistim|atistirdim)( |$)/.test(n) && /(^| )(kahvalti|sabah|ogle|oglen|aksam|ikindi|gece|dun|bugun)[a-z]*( |$)/.test(n) && !/(^| )(mi|mu|kac|ne|nasil|neden|niye)( |$)/.test(n); const k = (ust.e === 'k-yemekEkle' || net || yedi || !(ust.e.startsWith('bilgi:') && ust.p > 0.6)) && !(ust.e.startsWith('k-') && ust.e !== 'k-yemekEkle' && ust.p > 0.5) ? yemekAnlatimi(metin, n, kX) : null;
    if (k) return son(k, k.w.tip === 'yazKayit' ? 'yazKayit' : 'eylem');
    if (!(ust.e.startsWith('bilgi:') && ust.p > 0.7) && !baskasi(n)) { const q = sorguEk(n, s, kX); if (q) return son(q, 'sorgu'); }
  }
  // Konunun kendi takip çipleri ("Daha fazla anlat", "Örnek ver", "Nelerden kaçınayım?") hep o konuya gider
  if (b.dk?.id && !e0.gorusme) { const f = CIP_TAKIP[n]; const r = f && takip(b.dk.id, f, s, XX); if (r) return son(r); }
  if (AKIS.has(e0.niyet) || /^(gorusme|tanisma|rutin|yogunMod|hizliIstek|haftalikKontrol)/.test(e0.niyet) || (e0.niyet === 'nedenYok' && !b.dk?.id) || e0.gorusme || e0.akis) return null;
  // Hazır soru (Sorular rehberi ve çipler) kendi cevabını bilir
  if (soruBul(metin) && !b.kart && !['bilgi', 'bilinmeyen', 'belirsiz'].includes(e0.niyet)) return null;
  { const y = kalemKalori(n); if (y && !b.kart) return son({ ...C(y.metin, y), niyet: 'kacKalori' }); }
  const soruMu = /(^| )(mi|mu|kac|neden|niye|nasil|nedir|hangisi|hangi)( |$)/.test(n); const kel = n.split(' ').length;
  if (KESIN.has(e0.niyet) && (!OZEL[e0.niyet] || OZEL[e0.niyet].test(n)) && !(e0.niyet === 'tercih' && e0.motor === 'beden')
    && !(e0.niyet === 'saglikSonuc' && (kel > 6 || /(ne (ye|yi|yap|yem)|dikkat|bol |nasil beslen|toparla)/.test(n))) && !(e0.niyet === 'kacKalori' && bilgiGuclu && ust.p > 0.8 && /(^| )(mi|mu|daha|hangisi)( |$)/.test(n))) return null;
  if (e0.niyet === 'disarida' && (!soruMu || kel <= 3)) return null;
  if (e0.niyet === 'tarifDetay' && (kel <= 3 || /(tarif|nasil yap|yapilis|nasil pis|pisirilir|yapmayi)/.test(n))) return null;
  if (e0.niyet === 'urunIcerik' && (b.urunler || b.besin || e0.icerik?.urun)) return null;
  if (e0.niyet === 'saglikBilgi' && /(test|tahlil|deger|normal|kac olmali|tarama|kontrol|olcum|ne zaman (yaptir|olctur))/.test(n) && ust.p < 0.9) return null;
  if (e0.niyet === 'onay' || (/^(baska|baska bir sey|baska konu)$/.test(n) && b.bilgi)) return null;
  if (ozelMi(e0, n) && !KOMUT_IPUCU.test(n) && ust.p < (n.split(' ').length > 8 ? 0.45 : 0.9) && !/(saglikli|zararli|faydali|yararli|kanser|hasta|yasak)( |$)/.test(n)) return null;

  // Komut ve sorgular
  const kayitMi = !!kayitCumlesi?.(metin, n);
  const kx = { bugun: anahtar(simdi), saat: simdi.getHours(), et: ust.e.startsWith('k-') || ust.e.startsWith('s-') ? ust : iki.e?.startsWith('k-') && iki.p > 0.25 ? iki : null, tahmin: (m) => { const t = tahmin(m, 1)[0]; return t?.e.startsWith('k-') ? t : null; }, b, kayitMi, kayitCumlesi, baskasi: baskasi(n) };
  if (!bilgiGuclu || b.kart || b.komutBek || kayitMi || KOMUT_IPUCU.test(n)) {
    const k = komutCevabi(metin, s, kx);
    if (k?.eylem) return { anla: { ...e0, niyet: 'eylem', eylem: k.eylem, motor: 'mebra', akis: undefined } };
    if (k && !k.w && !k.sorgu && !k.islem && e0.niyet === 'eylem') return null; // eski motor bu isteği kartıyla karşılıyor
    if (k) return son(k, k.sorgu ? 'sorgu' : k.w?.tip === 'yazKayit' ? 'yazKayit' : k.w?.tip === 'eylemOnay' ? 'eylem' : 'komut');
  }
  if (e0.niyet === 'eylem' && !(bilgiGuclu && !KOMUT_IPUCU.test(n) && n.split(' ').length > 5 && !['git', 'tema'].includes(e0.eylem?.tur))) return null;
  if (e0.niyet === 'yazKayit') { if (!(bilgiGuclu && ust.p > 0.85 && !kayitMi && e0.eylem?.tur !== 'git')) return null; }

  // Cümledeki sayılarla hesap ("1.65 boy 78 kilo bmi") ve besin değeri ("mercimekte ne kadar protein var")
  if (!akista) { const nn = sayilariCevir(ekAyir(n)); const h = hesapSorusu(nn, s, ust) || besinSorusu(metin, nn, s, b); if (h) return son({ ...C(h.metin, h) }, h.niyet || 'bilgi'); }

  // Konunun takibi
  if (b.dk?.net && EVET.test(n)) return son(konu(b.dk.net, s, {}, XX));
  { const t = !akista && (!bilgiGuclu || kel <= 7) ? durumla(n, metin, s, b, XX, tah) : null; if (t) return son(t); }
  { const t = takipBul(n, metin, s, b, XX, tah); if (t) return son(t); }
  { const t = tekSor(n); if (t && !b.bekleyen && !b.tarifBekleyen && !b.teklif && !(b.besin && /(bunu|sunu|onu)/.test(n))) return son(t); }
  if (TEK_OZEL[n]) return son(C(TEK_OZEL[n][0], { niyet: 'netlestir', ciplar: TEK_OZEL[n][1], adimlar: ['Tek kelime yazdın', 'Olası anlamları çıkardım'] }));
  if (e0.takip && !['bilinmeyen', 'belirsiz'].includes(e0.niyet) && e0.motor !== 'beden' && !(bilgiGuclu && n.split(' ').length > 3)) return null;

  // İlaç, tahlil ve teşhis: kişisel karar verilmez ama konu bilgisi verilir
  const enBilgi = tah.find((t) => t.e.startsWith('bilgi:'));
  const kisisel = [['n:ilacSoru', /(ilac|hap[iı]?[a-z]*|insulin|doz|antibiyotik|statin|igne|ozempic|coumadin|metformin|euthyrox|levotiron|tablet|surup)/, 'İlacın dozunu, saatini ya da bırakılmasını ben söyleyemem; bunu hekimin ya da eczacın belirler. '], ['n:tahlilYorum', /(cikti|cikmis|sonuc|deger|kac olmali|ne demek|yuksek|dusuk|\d)/, 'Tahlil sonucunu ben yorumlayamam; aynı sayı kişiye göre farklı anlam taşır, hekiminle birlikte bakın. '], ['n:teshisIste', /(var mi|miyim|muyum|hastasi|belirti|olabilir|acaba)/, 'Bunun ne olduğunu ben söyleyemem; tanıyı muayene ve test koyar. ']];
  { const ilacVar = /(^| )(ilac[a-z]*|hap[iı]?(mi|ni)?|insulin[a-z]*|metformin[a-z]*|coumadin[a-z]*|euthyrox|levotiron|statin[a-z]*|glifor|igne(mi|yi))( |$)/.test(n);
    const birak = /(birak[a-z]*|biraks[a-z]*|kess[a-z]*|kesic[a-z]*|kesti[a-z]*|kesey[a-z]*|kesec[a-z]*|azalts[a-z]*|yariya|gerek kal[a-z]*|almasam|icmesem)( |$)/.test(n);
    if (birak && (ilacVar || ((b.ilacSay || 0) > 0 && n.split(' ').length <= 6))) { const id = ilacVar && enBilgi?.p > 0.15 ? enBilgi.e.slice(6) : null; const on = 'İlacı kendi başına bırakma ya da azaltma. Değerlerin iyiyse bu çoğu zaman ilacın da işe yaradığını gösterir; bırakınca yeniden yükselebilir. Azaltmaya ancak tahlillerine bakan hekimin karar verir. '; return son(id ? konu(id, s, { on, niyet: 'bilgi' }, XX) : C(`${on}Randevunda “ilacımı azaltabilir miyiz?” diye sor ve son ölçümlerini yanında götür.`, { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak', ciplar: ['Tahlil için ne sorayım?', 'Bugün ne yedim?'] })); }
  }
  for (const [e, re, on] of kisisel) { const t = tah.find((x) => x.e === e); if (t && (t.p > 0.3 || (t.p > 0.12 && re.test(n))) && !(bilgiGuclu && ust.p > 0.75)) { const unut = /(unut|atladim|iki(si)?ni birden|cift)/.test(n) && e === 'n:ilacSoru'; const id = unut ? 's-ilac-unutma' : enBilgi && enBilgi.p > 0.02 ? enBilgi.e.slice(6) : null; if (id && (V.yeni[V.yer[id] || id] || BL.konu(id))) return son(konu(V.yeni[id] ? id : id, s, { on, ara: unut ? /ilac-unut/ : undefined, niyet: 'bilgi' }, XX)); return son(C(`${on}Kullandığın ilacın adını ve sorunu eczacına ya da hekimine sor; prospektüsünde “besin etkileşimi” bölümüne de bakabilirsin.`, { niyet: 'saglik', eylemler: [SAGLIK], tepki: 'yumusak' })); } }

  // Bilgi konusu
  const bilinmez = ['bilinmeyen', 'belirsiz', 'nedenYok'].includes(e0.niyet); const bedenYanlis = e0.motor === 'beden' && !BEDEN_SOZ.test(n); const zayif = bilinmez || bedenYanlis || ['saglik', 'saglikSonuc', 'onay', 'alakasiz'].includes(e0.niyet) || (['gercekMisin', 'kimsin', 'kacYasinda', 'saka', 'nasilsin', 'gulme', 'hava', 'saat', 'gun', 'sevgi', 'iltifat', 'yapayZeka', 'birSeySoyle', 'gizlilik', 'yardim', 'temizle', 'onay'].includes(e0.niyet) && n.split(' ').length > 4) || (['tarifOner', 'ogunFikri', 'tarifDetay', 'stoktakiYemek'].includes(e0.niyet) && /(saglikli|zararli|faydali|yararli|kotu|dogru|sart|kanser|hasta|yasak) ?(mi|mu)?( |$)/.test(n));
  const guvenli = GUVEN.has(e0.niyet) && !bedenYanlis && !(e0.niyet === 'senaryo' && bilgiGuclu);
  const kesin = /^(yazKayit|eylem|oyun|ders|bilmece|teklif|besinEkle|tarifEkle|saglikTakip|ruhKaydi|ogretSil|planYedim|planAdim|planAlindi|disaridaSecim|menuGorusme)/.test(e0.niyet);
  if (ust.p < 0.3 && !tah.some((x) => x.e === `bilgi:${e0.bilgi?.id}`)) { const y = besinYorum(n); if (y) return son(C(y.metin, y)); }
  if (['tarifOner', 'ogunFikri'].includes(e0.niyet) && /(^| )(oner|onerir|oneri|onersene|tarif|pisir[a-z]*)( |$)/.test(n) && ust.p < 0.8) return null;
  if (/(iyi|guzel|yolunda|harika|super) (gidiyor|gidiyo|gidiyom|gidiyorum)( |$)/.test(n) && !/(mi|mu|kac|nasil|neden)( |$)/.test(n)) return son({ niyet: 'kucukBasari', ...YENI.kucukBasari(s, XX) });
  if (/(ozempic|saxenda|wegovy|mounjaro|semaglutid|liraglutid|zayiflama ignesi)/.test(n) && /(kendim|vursam|baslasam|baslayayim|kac(tan)?|doz|alsam|nereden al|recetesiz)/.test(n)) return son(konu('s-glp1-beslenme', s, { on: 'Bu iğneler yalnız reçeteyle ve hekim takibiyle kullanılır; dozu ve başlangıcı hekim belirler, kendi başına başlama. ', kisa: true }, XX));
  if (guvenli && ust.p < (kesin ? 0.8 : 0.5)) return null;
  if (e0.niyet === 'urun' && e0.urun?.guclu && ust.p < (n.split(' ').length > 5 ? 0.3 : 0.8)) return null;
  // Hastalık adı geçen "ne yesem" sorusu: önce o hastalığın konusu
  if (/(seker hasta|diyabet|tansiyonum|tansiyon hasta|kolest[a-z]*|bobre[a-z]*|gut |guatr|tiroid|hasimoto|reflu|gastrit|ulser|colyak|karaciger|kansiz|safra|pkos|kabiz|ishal|hamile|emzir)/.test(n) && !/^(bilgi:(h|s|y)-)/.test(ust.e) && ust.p < 0.6) { const h = tah.find((x) => /^bilgi:(h|s|y)-/.test(x.e) && x.p > 0.06); if (h) return son(konu(h.e.slice(6), s, {}, XX)); }
  // Ameliyat sonrası soruda yiyeceğin konusu değil, ameliyatın aşaması anlatılır
  if (/(ameliyat|tup mide|bypass)/.test(n) && /(mide|tup|bypass)/.test(n) && tah.some((x) => /ameliyatSonrasi|bariatrik/.test(x.e) && x.p > 0.08)) return son({ niyet: 'ameliyatSonrasi', ...YENI.ameliyatSonrasi(s, XX) });
  if (ust.e.startsWith('sg:') && enBilgi && (enBilgi.p > 0.7 * ust.p || (ust.e === 'sg:kiloArtisi' && !/(kilo|bacak|ayak|bilek|nefes|odem)/.test(n)))) return son(konu(enBilgi.e.slice(6), s, {}, XX));
  if (ust.e.startsWith('sg:') && enBilgi && enBilgi.p > 0.07 && /^bilgi:(h|s|y)-/.test(enBilgi.e) && /(ne (yap|ye|yi|ic)|nasil beslen|ne yesem|diyet|gluten|yemek|yasak)/.test(n)) return son(konu(enBilgi.e.slice(6), s, {}, XX));
  if (ust.e.startsWith('sg:')) { if (ust.p > (zayif ? 0.25 : 0.5) && e0.niyet !== 'saglikBilgi' && !/^kontrol/.test(e0.niyet)) return { anla: { ...e0, niyet: 'saglikBilgi', sg: { niyet: 'saglikBilgi', konu: ust.e.slice(3) }, motor: 'mebra', akis: undefined } }; if (!zayif) return null; }
  if (ust.e.startsWith('bilgi:')) {
    const id = ust.e.slice(6); const eskiId = e0.niyet === 'bilgi' ? V.yer[e0.bilgi?.id] || e0.bilgi?.id : null;
    const esik = zayif ? 0.2 : eskiId ? (eskiId === id ? 0 : 0.3) : e0.puan >= 9 ? 0.6 : 0.38;
    if (ust.p >= esik) return son(konu(id, s, {}, XX));
    if (eskiId) { const pe = tah.find((x) => x.e === `bilgi:${eskiId}`)?.p || 0; return son(konu(pe > 0.04 || ust.p < 0.15 ? eskiId : id, s, {}, XX)); }
    if (zayif) { const y = sonSoruyla(n, metin, s, b, XX, tah); if (y) return son(y); }
    if (zayif && ust.p + iki.p + (tah[2]?.p || 0) > 0.2) { const c = netlestir(n, metin, tah, s, XX); if (c) return son(c); }
    if (!zayif) return null;
  }
  if (e0.niyet === 'bilgi') { const id = V.yer[e0.bilgi?.id] || e0.bilgi?.id; if (!(ust.e.startsWith('n:') && ust.p > 0.6)) return son(e0.bilgi?.detay ? takip(id, 'devam', s, XX) || konu(id, s, {}, XX) : konu(id, s, {}, XX)); }
  // Sohbet ve uygulama niyetleri
  if (ust.e.startsWith('n:')) {
    const k = ust.e.slice(2);
    if (GUNLUK_SINIF.has(k)) {
      if (!zayif) return null;
      const g = ust.p > 0.4 && k !== 'kararsiz' ? gunluk(metin, n, s, b, { bugun: anahtar(simdi), saat: simdi.getHours(), X: XX, tah: [{ e: ust.e, p: 1 }] }) : null;
      if (g?.yanlis) return son(yanlisAnlama(s, b, XX)); if (g?.sonuc) return son({ ...C(''), ...g.sonuc }); if (g?.devret && !X?.ic) return g;
      const y = sonSoruyla(n, metin, s, b, XX, tah); return y ? son(y) : { anla: { ...e0, niyet: 'bilinmeyen', motor: 'mebra', akis: undefined } };
    }
    if (['iltifat', 'tesekkur', 'veda', 'selam', 'sevgi', 'hakaret', 'gulme', 'ozur'].includes(e0.niyet) && n.split(' ').length <= 4 && k !== 'anlamsiz') return null;
    if (TIP_YENI.has(k) && ust.p > (zayif ? 0.22 : 0.45)) return son({ niyet: k, ...YENI[k](s, XX, n) }, k);
    if (k === e0.niyet && !TIP_YENI.has(k)) return null;
    if (k === 'masumDeyim' && zayif) { const y = tah.slice(1).find((t) => /^(bilgi:|n:(acim|tatliCekti|tarifOner|yorgun|moral))/.test(t.e)); if (y) return y.e.startsWith('bilgi:') ? son(konu(y.e.slice(6), s, {}, XX)) : { anla: { ...e0, niyet: y.e.slice(2), motor: 'mebra', akis: undefined } }; }
    if (k === 'beden') return bedenYanlis || bilinmez ? null : null;
    if (['disarida', 'malzemeTarif', 'planGenel', 'kriz', 'masumDeyim', ...['ilacSoru', 'tahlilYorum', 'teshisIste', 'hamileZayiflama', 'cocukDiyet', 'yemeBozuklugu', 'asiriDusukKalori', 'uzunAclik', 'acilBelirti', 'hipoglisemi']].includes(k) || GUVENLIK_SINIF.has(k)) { if (!zayif) return null; }
    else if (ust.p > (zayif ? 0.25 : 0.6) && (!DUR[k] || DUR[k].test(n))) return { anla: { ...e0, niyet: k, motor: 'mebra', akis: undefined, bilgi: undefined } };
    if (!zayif) return null;
  }
  if (bedenYanlis || bilinmez) { const y = sonSoruyla(n, metin, s, b, XX, tah); if (y) return son(y); }
  if (bedenYanlis || bilinmez) { const c = netlestir(n, metin, tah, s, XX); if (c) return son(c); if (bedenYanlis) return { anla: { ...e0, niyet: 'bilinmeyen', motor: 'mebra', akis: undefined } }; }
  return null;
}

// Bağlama eklenecekler (mebra.cevapla): son konu, görülen konular, bekleyen kart ve yarım komut
// Son konuşulan konu (uyku, adım, su, kilo…): konusunu söylemeyen devam sorusu buna bağlanır; dört turda ya da yeni konuda düşer
/** Az önce anlatılan bilgi konusunun içinde, sorulan sözcükleri taşıyan cümle (js/mebraBaglam.js) */
export const konununCumlesi = (id, n) => { const m = konudaCumle(id, n.split(' '), []); return m ? { ...C(''), ...cumleCevap({ id, gor: [] }, m) } : null; };
/** Konusu dışarıdan seçilmiş cevap: 'n:dn-…' danışma, 'bilgi:…' bilgi. Güvenlik sınıfı burada açılmaz */
export const konuyuAc = (e, s, b, n, bugun) => { if (e.startsWith('n:dn-')) { const r = danismaKonuCevabi(e.slice(5), s, b, n, bugun); return r ? { ...C(''), ...r.sonuc } : null; } return e.startsWith('bilgi:') ? konu(e.slice(6), s, {}, { b }) : null; };
export function konuIzi(sonuc, b, metin, s) {
  const n = sadelestirZ(metin); if (['kriz', 'yemeSinyali', 'selam', 'veda'].includes(sonuc.niyet) || sonuc.w?.acil) return null; const a = konuBul(n);
  if (sonuc.surdur) return b.kn || null; // kahkaha konuyu bozmaz
  if (a) return { a, bilgi: ['bilgi', 'danisma', 'saglikBilgi'].includes(sonuc.niyet), yas: 0 };
  if (!b.kn || b.kn.yas >= 3) return null; const devam = devamCumlesi(n, b.kn, s, anahtar());
  return devam ? { ...b.kn, yas: b.kn.yas + 1 } : n.split(' ').length <= 3 && !['uygulama', 'kalanKalori', 'sorgu', 'eylem', 'yazKayit', 'danismaMenu', 'motivasyon'].includes(sonuc.niyet) ? { ...b.kn, yas: b.kn.yas + 1 } : null;
}
export function baglamEki(sonuc, b, metin = '') {
  const w = sonuc.w; let kart = sonuc.kart === undefined ? null : sonuc.kart;
  if (w?.tip === 'eylemOnay') kart = { eid: w.eid, eylem: w.eylem, satirlar: w.satirlar, baslik: w.baslik, durum: 'bekliyor', ...(sonuc.hatYeni ? { hatYeni: sonuc.hatYeni } : {}) };
  else if (w?.tip === 'yazKayit') { w.eid ||= `y${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`; kart = { tip: 'yazKayit', eid: w.eid, kalemler: w.kalemler, su: w.su, ogun: w.ogun, durum: 'bekliyor' }; }
  else if (w?.tip === 'gunKart') kart = { tip: 'gunKart', eid: w.eid, w, eylem: { tur: 'toplu', gun: true, islemler: gunIslemleri(w) }, durum: 'bekliyor' };
  const id = sonuc.dk?.id || null;
  return { dk: sonuc.dk || (sonuc.bilgiId ? { id: V.yer[sonuc.bilgiId] || sonuc.bilgiId, gor: [] } : null), dkGor: id && !(b.dkGor || []).includes(id) ? [...(b.dkGor || []), id].slice(-30) : b.dkGor || [], kart, komutBek: sonuc.komutBek || null, sonOgun: sonuc.sonOgun || null,
    sonMetin: String(metin).slice(0, 160), cip: (sonuc.ciplar || []).slice(0, 6), mf: mutfakBaglam(sonuc, b), mfKacin: mutfakKacin(metin, b),
    ilacSay: /(^| )(ilac[a-z]*|hap(im|imi|ini|i)?|insulin[a-z]*|metformin[a-z]*|coumadin|euthyrox|statin)( |$)/.test(sadelestirZ(metin)) ? 4 : Math.max(0, (b.ilacSay || 0) - 1), yemeSay: sonuc.niyet === 'yemeSinyali' ? 5 : Math.max(0, (b.yemeSay || 0) - 1), hb: sonuc.hb || null };
}
// "ikincisi", "2. olsun", "sonuncuyu akşama ekle": son çiplerden seçim → açık cümle
const SIRA = [[/^(ilki|ilkini|birincisi|birincisini|birinci|1\.? ?(olan|si|yi|su)?)( |$)/, 0], [/^(ikincisi|ikincisini|ikinci|2\.? (olan|si|yi)|2incisi[a-z]*)( |$)/, 1], [/^(ucuncusu|ucuncusunu|ucuncu|3\.? (olan|su|yu))( |$)/, 2], [/^(dorduncusu|dorduncusunu|dorduncu)( |$)/, 3], [/^(sonuncusu|sonuncusunu|sonuncu|en sondaki[a-z]*)( |$)/, -1]];
export function siraCoz(metin, b) {
  if (['tarifler', 'kalem', 'menu', 'duz'].includes(b?.dn?.tip)) return metin; // sıra, son listenin satırını gösterir (js/mebraUretec.js)
  const n = sadelestirZ(metin); const l = (b?.cip || []).filter((x) => !/^(onayla|vazgeç|kaydet|geri al)$/i.test(x)); if (l.length < 2 || !n) return metin;
  const x = SIRA.find(([re]) => re.test(n)); if (!x) return metin; const c = l.at(x[1]); if (!c) return metin;
  const kalan = n.replace(x[0], ' ').replace(/(^| )(olsun|lutfen|ver|goster|istiyorum|alalim|seciyorum)( |$)/g, ' ').trim();
  return kalan ? `${c.replace(/ (tarifi|öner|öğününe)$/i, '')} ${kalan}` : c;
}
export { kartDurumu, sadelestirZ as sadeN };
