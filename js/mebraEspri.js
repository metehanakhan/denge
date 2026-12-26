// Mebran'ın mizahı (kullanıcı isteği, 22 Aralık: "arada güzel gülücükler, komik şakalar… alaycı olalım, gazlayalım, yer yer
// motivasyon"). Kurallar:
//  - Takılma davranışa olur: adım, su, kayıt, buzdolabı. Kiloya, bedene, yaşa, sakatlığa asla.
//  - Adımda ölçü sabit bir sayı değil kişinin kendi hedefidir: çok altında takılma, az kalmışsa gaz, geçmişse övgü.
//    Bugünün adımı saate göre değerlendirilir; sabah az adım normaldir.
//  - Şakanın ardından aynı cevapta gerçek bir sonraki adım gelir; şaka cevabın yerini almaz.
//  - Üzüntü, pes etme, ağrı, hastalık, yorgunluk, yeme bozukluğu, acil durum ve hamilelikte hiç şaka yok.
//  - Aynı söz son 24 şaka içinde yinelenmez; konu şakası en erken üç cevapta bir gelir. "Ciddi ol" denince kapanır, hatırlanır.
import { sayi } from './ui.js';
import { kayitModu, kiloVermeEngeli, adimHedefi, suHedefi, etkinHedefKilo } from './calc.js';

export const SAKA_KAPAT = /^(lutfen |bana |artik |bundan sonra |tamam |yeter )*((hic )?(saka|espri|dalga)( yapma| etme| gecme| istemiyorum| yapmayi birak| yapma artik)|(biraz )?ciddi (ol|konus|cevap ver)|ciddiyet|sakayi birak|espriyi birak|dalga gecme)( benimle| lutfen| artik| ya| tamam mi)*$/;
export const SAKA_AC = /^(lutfen |artik |bana |tamam )*(saka|espri) (yapabilirsin|yap artik|yine yap|yapmaya basla|serbest|ac)|^(yine |tekrar )(saka|espri|takil)|^(ciddi olma|bana takil|biraz takil|gazla beni|gaz ver)/;
const HASSAS = /(uzgun|uzul|agla|aglad|moral|depres|yalniz|kaygi|korku|korkuyo|panik|stres|biktim|birak(mak|iyorum|acagim|ayim)|pes |vazgec|basaram|beceremi|soguldum|sogudum|nefret|utan|suclu|pisman|olmuyo|umut|yorgun|bitkin|halsiz|agri|agriyo|sizi|sakat|ameliyat|hasta|ilac|doktor|tansiyon|seker hast|diyabet|kalp|nefes|bayil|bas donme|basim don|kus(tum|uyo|mak)|tikin|duramiyo|kontrol|ac kal|hamile|emzir|dogum|adet|regl|vefat|oldu mu biri|kaybet|ayril|bosan|kavga|alay|dalga gec|laf)/;
const SESSIZ_NIYET = new Set(['kriz', 'yemeSinyali', 'moral', 'hakaret', 'saglik', 'acilBelirti', 'hipoglisemi', 'asiriDusukKalori', 'yanlisAnlama', 'belirsiz', 'bilinmeyen', 'elestiri', 'eylem', 'komut']);
export function sakaVar(s, b = {}, n = '') { return s.mebra?.saka !== false && !kayitModu(s.profil) && !kiloVermeEngeli(s.profil) && !(b.yemeSay > 0) && !b.krizSon && !HASSAS.test(n) && !(b.hassas > 0); }

// ---------- Sözler ---------- {x}: söylenen sayı, {h}: hedef, {f}: kalan
const ADIM = {
  az: ['{x} adım mı? 😂 Beni kodlayan atalarım bile klavyenin başında daha çok yürüyordu.', '{x} adım… Kundaktaki bebekler emekleyerek bunu öğlene kadar geçiyor 😅', '{x} adım ha? Robot süpürgeler aralarında seni konuşuyor 😄', '{x} adımla telefonun bile “hareket algılanmadı, iyi misin?” diye soracak 😂', 'Kaplumbağayla tavşan yarışmış, {x} adımla sen jürideymişsin 😄', '{x} adım mı, yoksa kumandaya uzanırken mi saydın? 😂', 'Benim bacağım yok, işlemcide dönüp durarak {x} adımı geçerim, haberin olsun 😅', '{x} adım… Ayakkabıların kutudan yeni çıkmış gibi pırıl pırıldır şimdi 😄', 'Salondaki saksı bile güneşe doğru dönerken daha çok yol alıyor 😂 {x} adım mı gerçekten?', '{x} adım mı? Asansör seni aileden sayıyordur 😅', 'Penguenler yürüyüşüyle dalga geçilir, onlar bile {x} adımda durmuyor 😄', 'Adımsayar {x} yazıp bir an “donmuş muyum” diye kendini kontrol etmiştir 😂'],
  yakin: ['{f} adım kaldı! Bu kadar gelmişken durulur mu, hadi gazla 🔥', 'Hedefin kapısındasın, zile basıp kaçma 😄 {f} adım daha.', '{f} adım kaldı; bir telefon görüşmesi yürüyerek yapılsa bitti bu iş 💪', 'Az kaldı şampiyon! {f} adımı ben senin yerine atardım ama bacak vermediler 😅', 'Son düzlük! {f} adım, iki şarkılık yürüyüş 🔥', 'Bu iş oldu sayılır; ayakkabıyı çıkarma, {f} adım daha 😄'],
  gecti: ['{x} adım! Hedef arkadan “beni de bekle” diye bağırıyor 😂👏', 'Vay be, {x} adım! Adımsayar terledi 😄', '{x} adım mı? Bugün yolları sen aşındırdın, helal olsun 💪', 'Hedefi geçmişsin, artık ona dikiz aynasından bakıyorsun 😎 {x} adım!', '{x} adım! Beni kodlayan atalarım seni görse sandalyeden kalkardı 😂', 'İşte bu! {x} adım; ayakkabıların zam isteyecek 😄'],
};
const SU = {
  az: ['Çöldeki kaktüs bile “bir yudum al” diye dürtüyor 😄', 'Masadaki çiçek senden çok su içmiş olabilir 😂', 'Bardak seni özlemiş, mutfakta tek başına bekliyor 😅', 'Develer bu düzeni görse not alırdı 😄', 'Balıklar durumu duysa çok üzülürdü 😂', 'Sürahi emekliliğini istedi, “iş yok” diyor 😅'],
  yakin: ['Az kaldı, son birkaç bardak! Sürahi seninle gurur duyuyor 💪', 'Hedefin dibini gördün sayılır, iki yudum daha 😄'],
  gecti: ['Su işi tamam! Balıklar üyelik kartını hazırlıyor 😄', 'Bugün su konusunda ders verirsin, helal 💧👏'],
};
const KAYIT = ['Günlük bugün bomboş; ben buradan bakınca oruçta bir hayalet görüyorum 😄', 'Hiç kayıt yok… Yemekleri sen yemedin de kedi mi yedi? 😂', 'Bugünün sayfası o kadar beyaz ki göz alıyor 😅', 'Kayıt yok diye kalori de yok sanma, onlar gizli çalışıyor 😄', 'Ben tahmin etmeye başlarsam “akşam: bulut” yazarım, haberin olsun 😂'];
const KONU = {
  gece: ['Buzdolabının ışığı gece lambası değil, haberi olsun 😄', 'Buzdolabı da biraz uyusun, garibim gece mesaisinde 😅', 'Gece üçte açılan dolapta mucize yok, dünkü pilav var 😂'],
  tatli: ['Tatlıya “arkadaş kalalım” de, tamamen ayrılmanız gerekmiyor 😄', 'Baklava seni seviyor, sen de onu sev ama her gün görüşmeyin 😅', 'Çikolata çekmecede sana sesleniyorsa duymazdan gelme, pazarlık yap 😂'],
  ekmek: ['Ekmek sepeti masaya senden önce oturuyorsa yerini değiştir 😄', 'Ekmek arasına ekmek koymadığın sürece anlaşırız 😂'],
  karbonhidrat: ['Pilavla kavga yok; yalnız o tabağın ev sahibi değil misafiri olsun 😄', 'Makarna suçsuz, ona sorsan “tencere büyüktü” der 😅'],
  kahvalti: ['Poğaça “hızlı kahvaltı” der ama en hızlı o acıktırır, bana kanma demedi deme 😄', 'Yumurta bu ekibin kaptanı, kadroya hep yaz 😅'],
  tarti: ['Tartı biraz dramatik bir arkadaş, tek günlük sözüne pek güvenme 😄', 'Tartı sabah başka akşam başka konuşur, karakteri böyle 😂'],
  kalori: ['Hesabı ben tutarım, sen çatalı tut 😄', 'Matematik benden, iştah senden 😅'],
  diyetler: ['Mucize diyet arayan çok, bulan yok; bulsam ilk sana söylerdim 😄', 'Limonlu su yağ yaksaydı limonata satan herkes manken olurdu 😂'],
  icecek: ['Kolanın “zero” olması tatlının “hiç yemedim” demesinden daha inandırıcı 😄', 'Çaya iki şeker atınca çay değil şerbet oluyor 😅'],
  davet: ['Teyzeler “bir kaşık daha” derken kaşığın boyunu söylemez, dikkat 😂', 'Davette en güvenli yer salatanın yanı, en tehlikelisi böreğin karşısı 😄'],
  disarida: ['Menüyü okurken aç karnına söz verme, sonra pişman olursun 😄', '“Ortaya karışık” denince o orta hep sana yakın oluyor 😂'],
  haftasonu: ['Cumartesi pazar da takvime dahil, kontrol ettim 😄', 'Pazartesi başlamayı seven çok; salı alınıyor artık 😅'],
  tatil: ['Açık büfe bir yarış değil, madalya da vermiyorlar; sordum 😂', 'Tatilde tabak “tur” demek değil, bir kez dolanman yeter 😄'],
  spor: ['Koltuk seni bırakmak istemeyecek, duygusal davranma 😄', 'Spor ayakkabısının görevi kapıda beklemek değil 😅'],
  sporsuz: ['Kumanda uzaksa bu bir işaret, git al 😄', 'Merdiven bedava salon, üyelik de istemiyor 😅'],
  adim: ['Telefonla konuşurken yürü; faturaya da yansımıyor 😄', 'Uzak park yeri aslında bedava spor salonu 😅'],
  porsiyon: ['Tabak büyürse iştah da “bana da yer var” diyor 😄', '“Göz kararı” diyorsun ama gözün aç olunca karar biraz taraflı 😂'],
  baslangic: ['Pazartesiyi bekleme, onun da işi başından aşkın 😄', 'Mükemmel plan yok, bugün yapılan plan var; ben de böyle eğitildim 😅'],
  ofis: ['Ofis kurabiyesi hep “toplantı var” diyerek gelir, kanma 😄'],
  vakit: ['Yumurta altı dakikada haşlanıyor, bizim bahane daha uzun sürüyor 😄'],
  ayniyemek: ['Tavuk göğsü de senden biraz ara istiyor olabilir 😂'],
  protein: ['Yumurta, yoğurt, mercimek: kaslarının en sevdiği üçlü, sahneye çağır 😄'],
  meyve: ['Bir avuç ceviz dedik; avucu büyük olana torpil yok 😄'],
  su: ['Su içmek kadar kolay bir görev bir daha gelmez, kaçırma 😄'],
  durma: ['Tartı mola vermiş, sen verme 😄'],
  bolgesel: [], motivasyon: [], duygusal: [], gerialma: [], kacamak: [], aclik: [], veremiyorum: [], hizli: [], aile: [], butce: [], uyku: [], yas: [], olcu: [],
};
export const ESPRI_HAVUZ = { ADIM, SU, KAYIT, KONU };

const karma = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
// Son söylenenler dışında bir söz seçer; hepsi söylendiyse en eskisi
function sec(l, son, tohum) { if (!l?.length) return null; const y = l.filter((x) => !son.includes(karma(x))); const h = y.length ? y : [...l].sort((a, b) => son.indexOf(karma(a)) - son.indexOf(karma(b))).slice(0, 1); return h[tohum % h.length]; }
const doldur = (m, v) => m.replace(/\{(\w)\}/g, (_, k) => (typeof v[k] === 'number' ? sayi(Math.round(v[k])) : v[k] ?? ''));

// Adımın kademesi: kişinin hedefine oran. Bugün için hedef, günün geçen kısmına göre küçülür (08–21 arası)
export function adimKademe(x, hedef, { bugun = false, saat = 21 } = {}) {
  if (!(hedef > 0)) return null; if (x >= hedef) return 'gecti'; const pay = bugun ? Math.min(1, Math.max(0, (saat - 8) / 13)) : 1;
  if (bugun && pay < 0.45) return null; const o = x / (hedef * pay); if (x >= hedef * 0.8) return 'yakin'; return o < 0.75 ? 'az' : null;
}
export function adimSozu(x, hedef, s, b, n, ek = {}) { const k = adimKademe(x, hedef, ek); if (!k || !sakaVar(s, b, n)) return null; const m = sec(ADIM[k], b.esp || [], karma(n) + (b.sayac || 0)); return m && { kademe: k, metin: doldur(m, { x, h: hedef, f: Math.max(0, hedef - x) }), im: karma(m) }; }
export function suSozu(x, hedef, s, b, n, { bugun = false, saat = 21 } = {}) { if (!(hedef > 0) || !sakaVar(s, b, n)) return null; const pay = bugun ? Math.min(1, Math.max(0, (saat - 8) / 13)) : 1; const k = x >= hedef ? 'gecti' : x >= hedef * 0.85 ? 'yakin' : pay >= 0.45 && x < hedef * pay * 0.65 ? 'az' : null; const m = k && sec(SU[k], b.esp || [], karma(n) + (b.sayac || 0)); return m ? { kademe: k, metin: m, im: karma(m) } : null; }
export function kayitSozu(s, b, n) { if (!sakaVar(s, b, n)) return null; const m = sec(KAYIT, b.esp || [], karma(n) + (b.sayac || 0)); return { metin: m, im: karma(m) }; }

// Cevabın sonuna konuya bağlı kısa bir takılma: üç cevapta en çok bir
export function espriEkle(sonuc, metin, n, s, b) {
  if (!sonuc || sonuc.im || sonuc.niyet !== 'danisma' || SESSIZ_NIYET.has(sonuc.niyet) || sonuc.w || sonuc.acil) return null; if (!sakaVar(s, b, n) || (b.espAra ?? 2) < 2) return null;
  const konu = sonuc.dn?.konu; const m = sec(KONU[konu], (b.esp || []), karma(n)); if (!m || (b.esp || []).includes(karma(m)) || /(doktor|hekim|112|psikolog|\?$)/.test(metin)) return null;
  return { metin: m, im: karma(m) };
}
export const hassasMi = (n) => HASSAS.test(n);

// "Bugün kaç adım attım", "ne kadar su içtim": cevabın ardından kademeye göre takılma, gaz ya da övgü
export function gunSozu(sonuc, n, s, b, { bugun, saat }) {
  if (!sonuc || sonuc.im || sonuc.acil) return null; const g = s.gunler?.[bugun] || {};
  if (sonuc.niyet === 'sorgu' && /adim/.test(n) && /bugun|kac adim attim/.test(n) && g.adim >= 0) { let h = 0; try { h = adimHedefi(bugun, s).hedef; } catch { h = 0; } const x = g.adim || 0; const r = adimSozu(x, h, s, b, n, { bugun: true, saat }); if (!r) return null; const f = Math.max(0, h - x); return { im: r.im, metin: `Hedefin ${sayi(h)}. ${r.metin}${r.kademe === 'az' && f ? ` Şaka bir yana, ${sayi(Math.min(f, 2000))} adım, yani ${Math.round(Math.min(f, 2000) / 100)} dakikalık bir yürüyüş günü toparlar.` : ''}` }; }
  if (sonuc.niyet === 'su' && sonuc.w?.tip === 'su') { const r = suSozu(g.su || 0, suHedefi(s.profil, g), s, b, n, { bugun: true, saat }); return r && { im: r.im, metin: r.metin }; }
  return null;
}

// ---------- Sayma şakaları (kullanıcının kendi sözleri, 26 Aralık; js/mebraSayim.js) ---------- {n}: listedeki sayı, {k}: kalan, {x}: bugünkü adım
// İğne tembelliğe ve duruma batar; bedene, kiloya, görünüşe değil. Adımlı söz yalnız bugün adım kaydı varsa ve kilo vermek isteyene; "az" sözü günün sonuna doğru.
const SAYIM = {
  sonda: ['Oturup tek tek saymamı istiyorsan çayı koy, sabaha anca biter 😅 Hangi raftan başlayayım?', 'Oturup tek tek saymamı istiyorsan sen de birden başla, {N} kadar say bakalım, kim önce bitirecek 😂', 'İnanmıyorsan sayabilirsin, ben burada beklerim; zaten başka yere gidemiyorum 😄 Hangi raftan başlayalım?'],
  hepsi: ['Hepsini mi? {n} ad ediyor 😄 Çayı koy, sabaha anca biter. Raftan rafa gidelim, hangisinden başlayayım?', '{n} adı bir nefeste sayarsam ikimiz de mavi ekran veririz 😂 Bir raf seç, oradan başlayayım.', 'Oturup tek tek saymamı istiyorsan sen de birden başla, {N} kadar say bakalım, kim önce bitirecek 😂 Ya da bir raf seç, kolayından gidelim.'],
  israr: ['Saymamı izlemek kalori yaktırmıyor, haberin olsun 😏 Bir raf seç, sayarken sen de iki tur at.', 'Israrını sevdim ama {n} ad bu 😅 Raf seçmeden başlamam.'],
  sayarken: ['{a}... {k} kaldı, sen devam et ben çay koyuyorum 😂', '{a} dedin, {k} kaldı. Çay demlendi, sen hâlâ buradasın 😄', '{a}, güzel gidiyorsun. {k} kaldı, bu hızla torunlara devredersin 😂', '{a}... {k} kaldı. Parmaklar yetmeyince söyle, ayak ödünç alırız 😅'],
  adimGenel: ['Benim sayacağım kadar adım atsan gün içinde, kiloyla derdin kalmazdı 😂'],
  adimAz: ['Ben {n} ürün sayacağım, sen bugün {x} adım atmışsın. Aramızda çalışan benim yani 😏', 'Bana saydırdığın kadar yürüseydin bu uygulamaya ihtiyacın kalmazdı 😂'],
  adimCok: ['Bugün benim sayacağımdan çok adım atmışsın. Hayırdır, asansör mü bozuldu? 😏', 'Bugün benim sayacağımdan çok adım atmışsın, ben saymayı bırakıyorum, sen kazandın 😂'],
  kazandin: ['{n}! Bitirdin mi gerçekten? 😄 Ben daha çayın altını yakmamıştım.'],
  bitti: ['Bir solukta {n} ad, alkışı hak ettim bence 😄'],
};
const YE = { 0: 'e', 1: 'e', 2: 'ye', 3: 'e', 4: 'e', 5: 'e', 6: 'ya', 7: 'ye', 8: 'e', 9: 'a' }, YE10 = { 1: 'a', 2: 'ye', 3: 'a', 4: 'a', 5: 'ye', 6: 'a', 7: 'e', 8: 'e', 9: 'a' };
/** 5406 > "5.406’ya" */
export const sayiyaKadar = (x) => `${sayi(x)}’${x % 10 ? YE[x % 10] : x % 100 ? YE10[(x % 100) / 10] : 'e'}`;
export function sayimEspri(tur, { s, b = {}, n = '', bugun, saat = 12, N, m = 0, kalan = 0, okunan = [], son = [], kisi = false }) {
  if (!sakaVar(s, b, n) || b.hz) return null; const x = s.gunler?.[bugun]?.adim || 0; const p = s.profil || {}; const verir = p.kilo > 0 && p.hedefKilo > 0 && p.kilo - etkinHedefKilo(p) > 0.5 && !p.saglik?.sakatlik;
  let l = SAYIM[tur] || []; if (tur === 'sonda' || tur === 'israr' || kisi) { if (x > 0 && verir) l = [...l, ...(x > N ? SAYIM.adimCok : saat >= 16 && x < N * 0.6 ? [...SAYIM.adimAz, ...SAYIM.adimGenel] : saat >= 16 ? SAYIM.adimGenel : [])]; if (tur === 'hepsi') l = SAYIM.hepsi; }
  const a = okunan.map((t, i) => (i ? t : t[0].toLocaleUpperCase('tr') + t.slice(1))).join(', '); if (tur === 'sayarken' && m <= 3) l = l.slice(0, 1);
  const y = l.filter((t) => !son.includes(karma(t))); const h = y.length ? y : l; const t = h[(karma(n) + (b.sayac || 0) + saat) % h.length]; return t ? { metin: doldur(t, { n: N, N: sayiyaKadar(N), k: kalan, x, a }), im: karma(t) } : null;
}
