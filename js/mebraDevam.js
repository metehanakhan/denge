// Eksiltili soru (kullanıcı isteği, 26 Aralık: "onu da geliştir"): "peki ya akşam?", "onun yerine?", "kaç kalori peki?", "bunu nasıl yaparım?".
// Her kullanıcı sözünden küçük bir çerçeve çıkarılır (hangi yiyecek, hangi hareket, hangi öğün, hangi gün, ne istendi). Sonraki söz yalnız bir
// boşluk dolduruyorsa (öğün, gün, değer, adet, yer değiştirme...) çerçeveyle tamamlanıp tam soru olur; içinde yeni bir konu varsa taşınmaz.
// Burada güvenlik kararı verilmez: tamamlanan soru js/mebra.js'in bütün kurallarından yeniden geçer.
import { besinKalemleri } from './mebraKomut.js';
import { sadelestirZ } from './mebraZeka.js';
import { YERINE, YERINE_SPOR, NASIL, HAREKET_OLCU, DINLENME, YANINA } from './mebraDevamSoz.js';

const DOLGU = /(^| )(peki|ya|yani|hani|ee|e|acaba|bi|bir|de|da|o|bu|su|onu|bunu|sunu|onun|bunun|sunun|onlar|bunlar|onlari|bunlari|onlarin|bunlarin|onda|bunda|ona|buna|ondan|bundan|simdi|bana|sence|ama|tamam|hmm|hm|iyi|olur|olsun|mu|mi|icin|ne|nasil|diyelim|desem|kanka|hocam|mebran|soyle|ki|ise|gene|yine|var|kendi|kendim|anladim|sey|bide|ha|he|ok|tmm|aa|aynisi|ayni|soru|dersin|desen|diyorsun|konuda|bari|diger|boyle|oyle|aynisini|aynisindan|fikir|oneri|onerin|lazim|isterim|istiyorum|ver|versene|yaz|yazsana|soylesene|bak|bakalim|zaman|sonra|bir sey|bisey|bisi|biseyler|napayim|napcam|napicam|yapayim|yapsam|yapayim|gider|ustune|ayarla|hazirla|evde|dahil|mesela|gelince|olunca|kadardi|kadar|nasildi|kacti|misin|miyim|bence|cok|daha|az|en)(?= |$)/g;
let ONCEKI = []; // önceki sözün kökleri: yeni sözde yinelenmeleri yeni konu sayılmaz (“kinoayı haşlamayı bilmiyorum”)
const kalan = (n, re) => { let x = ` ${n} `.replace(re, ' '); if (ONCEKI.length) x = x.split(' ').filter((w) => w.length < 4 || !ONCEKI.some((k) => w.startsWith(k))).join(' '); for (let i = 0; i < 3; i++) x = x.replace(/\s+/g, ' ').replace(DOLGU, ' '); return x.trim(); };

const OGUN = [['kahvaltıda', /(^| )(kahvalti|sabah)[a-z]*/], ['öğlen', /(^| )(ogle)[a-z]*/], ['akşam', /(^| )(aksam)[a-z]*/], ['ara öğünde', /(^| )(ara ogun|ikindi|atistirma)[a-z]*/], ['sahurda', /(^| )sahur[a-z]*/], ['gece acıkınca', /(^| )gece[a-z]*/]];
const OGUN_RE = /(^| )(kahvalti[a-z]*|sabah[a-z]*|ogle[a-z]*|aksam[a-z]*|ara ogun[a-z]*|ikindi[a-z]*|atistirma[a-z]*|sahur[a-z]*|gece[a-z]*|yemeg[a-z]*|yemek|ogun[a-z]*)(?= |$)/g;
const GUN = [['dün gece', /(^| )dun gece/], ['evvelsi gün', /(^| )(evvelsi|onceki|evvelki) gun/], ['geçen hafta', /(^| )(gecen|onceki) hafta/], ['geçen ay', /(^| )(gecen|onceki) ay/], ['bu hafta', /(^| )(bu hafta|haftalik|hafta(?!nin| sonu))/], ['bu ay', /(^| )(bu ay|aylik)/], ['dün', /(^| )dun/], ['bugün', /(^| )bugun/], ['pazartesi', /(^| )pazartesi/], ['salı', /(^| )sali/], ['çarşamba', /(^| )carsamba/], ['perşembe', /(^| )persembe/], ['cumartesi', /(^| )cumartesi/], ['cuma', /(^| )cuma/], ['pazar', /(^| )pazar/]];
const GUN_RE = /(^| )(evvelsi|evvelki|dun|bugun|bu hafta|gecen hafta|onceki hafta|bu ay|gecen ay|onceki ay|onceki gun|hafta|haftalik|aylik|gece|gun|gunu|ortalama[a-z]*|toplam[a-z]*|(pazartesi|sali|carsamba|persembe|cumartesi|cuma|pazar)[a-z]{0,4}( gunu[a-z]*)?)(ki|nki|kiler|du|muydu|nasildi|da|de)?(?= |$)/g;
const FIIL_VERI = '(aldim|almisim|yedim|yemisim|ictim|icmisim|attim|atmisim|yurudum|yurumusum|uyudum|uyumusum|verdim|vermisim|yaktim|yakmisim|aliyorum|iciyorum|atiyorum|uyuyorum|oldu|olmus|kac|ne kadar|nasil|durum[a-z]*|kactaydi|kacti|kactim|nasilim|nasildim|tutturdum|kapattim|iyiydi|kotuydu|iyi|kotu|fazla|kadardi|ne)';
const TEMIZ_FIIL = new RegExp(`(^| )${FIIL_VERI}(?= |$)`, 'g');

// Kendi kaydından okunan sayılar: [ad, sözü tanıyan, yalnız adı geçince tanıyan, tam soru]
const VERI = [
  ['yakilan', /(kalori|kcal)[a-z]* (yaktim|yakmisim|harcadim)/, /(^| )yaktigim/, (g) => `${g} ne kadar egzersiz yaptım`],
  ['protein', /protein[a-z]* (ne kadar |kac )?(aldim|yedim|almisim|tutturdum|doldurdum|yetti)|kac gram protein (aldim|yedim)/, /^(protein|proteinim)$/, (g) => `${g} kaç gram protein aldım`],
  ['su', /(^| )su[a-z]* .*(ictim|icmisim)|(ne kadar|kac (litre|bardak)) su( ictim)?|suyum/, /^(su|suyum)$/, (g) => `${g} ne kadar su içtim`],
  ['adim', /(^| )adim[a-z]* .*(attim|atmisim|yurudum)|kac adim|ne kadar yurudum|adimim/, /^(adim|adimim|yuruyus)$/, (g) => `${g} kaç adım attım`],
  ['uyku', /uyudum|uyumusum|uykum/, /^(uyku|uykum)$/, (g) => (g === 'dün' ? 'dün gece kaç saat uyudum' : `${g} ${/hafta|ay/.test(g) ? 'ortalama ' : ''}kaç saat uyudum`)],
  ['kilo', /kilo (verdim|vermisim|aldim|almisim)|kilom (kac|nasil)|kac kiloyum/, /^(kilo|kilom|tarti)$/, (g) => `${g} kaç kilo verdim`],
  ['kalori', /(kalori|kcal)[a-z]* .*(aldim|yedim|almisim|yemisim)|ne kadar yedim|kac kalori yedim|kalori[a-z]* (kapat|bitir|tamamla)[a-z]*/, /^(kalori|kalorim)$/, (g) => `${g} kaç kalori aldım`],
];
const ONER = /(^| )(ne|neler) (yi(yeyim|yim|yebilirim|cem|yecegim|yelim)|yesem|yesek|pisir[a-z]*|yapsam|yapayim|yapabilirim|hazirla[a-z]*|onerirsin|yemeli[a-z]*|yenir|tuketmeli[a-z]*|atistir[a-z]*)|(^| )(oner|onerir misin|onerin var mi|oneri|fikir|menu|menusu|tabagim|sofra)( |$)|(^| )ne (sec|al|ic|kemir|atistir|iyi gider|var)[a-z]*( |$)|(aksam|ogle|sabah|kahvalti|ara ogun|ikindi)[a-z]* .*(soyle|ayarla|lazim|olur mu|yeter mi|iyi mi|bastir[a-z]*|yesem|icsem|pisirsem)( |$)|baska ne (var|yesem|yiy[a-z]*)|napayim .*(kahvalti|aksam|ogle)/;
const HAREKET = [['plank', /plank/], ['squat', /squat|comelme/], ['şınav', /sinav (cek|yap)|sinav$/], ['mekik', /mekik/], ['koşu', /(^| )kos(u|uyorum|uya|mak|sam)( |$)/], ['yürüyüş', /yuruyus|yuruyorum|yurumek/], ['ip atlama', /ip atla/], ['bisiklet', /bisiklet/], ['yüzme', /yuzme|yuzuyorum/], ['lunge', /lunge|hamle hareketi/], ['burpee', /burpee/], ['köprü', /kalca koprusu/], ['yoga', /yoga/], ['pilates', /pilates/]];
const KOK_BAS = new Map(YERINE.map(([re]) => [re, re.source.startsWith('(^| )') ? re : new RegExp(`(^| )(${re.source})`)])); // kelime başında aranır: “erkek” kek, “balkon” bal değildir
const yerineBul = (x) => YERINE.find(([re]) => KOK_BAS.get(re).test(x) && !/(muzik|balkon|acmaz|elmas|etkin|bakla[mn])/.test(x)) || null;

const OGUN_HAM = /(^|\s)(sabah(?:a|ları|leyin)?|kahvaltı(?:ya|da|yı|lık|mda|m)?|kahvalti(?:ya|da|yi)?|ö[ğg]le(?:n|ne|ye|nleri|yin|den sonra)?(?: yeme[ğg]i(?:nde|ne|ni)?)?|ogle(?:n|ne|ye)?|akşam(?:a|ları|leyin)?(?: yeme[ğg]i(?:nde|ne|ni)?)?|aksam(?:a|lari)?|ara öğün(?:de|e)?|ikindi(?:de|ye)?)(?=[\s,.?!]|$)/iu;
/** "Öğle için proteinli menü lazım" + akşam → "akşam için proteinli menü lazım" */
function ogunDegis(ham, o) { const y = /ikindi/.test(o) ? 'ara öğün' : o.replace(/^kahvaltıda$/, 'kahvaltı').replace(/^ara öğünde$/, 'ara öğün').replace(/^öğlen$/, 'öğle').replace(/ acıkınca$/, ''); if (!OGUN_HAM.test(ham) || y === 'gece' || y === 'sahurda') return null; return ham.replace(OGUN_HAM, (h, b, x) => `${b}${y === 'akşam' ? (/(a|e|ya|ye|ne)$/.test(x) ? 'akşama' : 'akşam') : y === 'öğle' ? (/(a|e|ya|ye|ne)$/.test(x) ? 'öğlene' : 'öğle') : /(da|de|ya|ye|a|e)$/.test(x) ? (y === 'kahvaltı' ? 'kahvaltıda' : 'ara öğünde') : y}`); }

/** Sözün çerçevesi. Alan yoksa null; eski çerçevenin öğünü ve günü korunmaz, her söz kendi çerçevesini kurar */
/** Eski çerçevelerden, bu sözde adı geçen (“neyse tavuğun yanına”); yoksa sonuncusu */
export function cerSec(n, son, eski = []) { const ks = n.split(' ').filter((w) => w.length > 3 && !/^(kadar|nasil|neden|yerine|bugun|hafta|sonra|once|kalori|protein|yapayim|aksam|sabah|olur|gunde|hangi|baska|soyle)/.test(w)).map((w) => w.slice(0, 4)); const tut = (c) => c?.soz && (c.yemek || c.hareket || c.oner || c.genel || c.karisik) && ks.some((k) => ` ${c.soz} ${c.hareket ? sadelestirZ(c.hareket) : ''}`.includes(` ${k}`)); return tut(son) ? son : eski.slice().reverse().find(tut) || son; }

export function cerceve(metin) {
  const n = sadelestirZ(metin); if (!n) return null; const c = {};
  const v = VERI.find(([, re]) => re.test(n)); const g = GUN.find(([, re]) => re.test(n))?.[0] || null; const o = OGUN.find(([, re]) => re.test(n))?.[0] || null;
  if (v && !/(icmeli|almali|atmali|uyumali|yurumeli|lazim|gerek|olmali)/.test(n)) { c.veri = v[0]; c.gun = g || 'bugün'; }
  if (o) c.ogun = o; if (ONER.test(n) && !v) c.oner = true;
  const h = HAREKET.find(([, re]) => re.test(n)); if (h) c.hareket = h[0];
  if (!c.veri) { let l = []; try { l = besinKalemleri(metin); } catch { l = []; } const ad = [...new Set(l.map((x) => x.ad.replace(/ \(.*\)$/, '')))].filter((x) => !/^(protein|lif|yağ|kalori|su)$/i.test(x)); if (ad.length && ad.length <= 3) { c.yemek = ad; } }
  if (h && c.yemek) { c.karisik = [h[0], ...c.yemek]; delete c.yemek; }
  if (/(kac kalori|kalorisi|kalorili)/.test(n)) c.deger = 'kalori'; else { const d = n.match(/(protein|karbonhidrat|(^| )lif|(^| )yag)[a-z]* (kac|ne kadar|var mi)|kac gram (protein|karbonhidrat|lif|yag)/); if (d) c.deger = /protein/.test(d[0]) ? 'protein' : /karbon/.test(d[0]) ? 'karbonhidrat' : /lif/.test(d[0]) ? 'lif' : 'yağ'; }
  const mk = n.match(/(^| )((?:bir|yarim|iki|uc|dort|bes|\d+) (?:gram|gr|avuc|kase|dilim|bardak|tabak|porsiyon|adet|tane|yemek kasigi))( |$)/); if (mk) c.miktar = mk[2]; if (/^ne (icin|zaman)/.test(n)) delete c.oner;
  if (!Object.keys(c).length && yerineBul(n)) c.genel = true;
  return Object.keys(c).length ? { ...c, soz: n, ham: metin.slice(0, 160) } : null;
}

const n0Temiz = (m) => m.trim().replace(/^(peki|ya|e|ee|ama)[ ,]+/iu, '').replace(/[?.!]+$/, '');
const SAYI = { iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yarim: 0.5, yarisi: 0.5 };
const KISI = /(^| )(annem|babam|esim|kocam|karim|kardesim|ablam|abim|teyzem|halam|kayinvalidem|anneannem|babaannem|dedem|arkadasim|sevgilim|nisanlim)[a-z]*(?= |$)/; const YAKIN = { annem: 'annen', babam: 'baban', esim: 'eşin', kocam: 'eşin', karim: 'eşin', kardesim: 'kardeşin', ablam: 'ablan', abim: 'abin', teyzem: 'teyzen', halam: 'halan', kayinvalidem: 'kayınvaliden', anneannem: 'anneannen', babaannem: 'babaannen', dedem: 'deden', arkadasim: 'arkadaşın', sevgilim: 'sevgilin', nisanlim: 'nişanlın' };

/**
 * Eksiltili söz çerçeveyle tamamlanır. Dönen: null (eksiltili değil ya da taşınacak bir şey yok), { q } tam soru, { m } hazır kısa cevap,
 * { sor } netleştirme sorusu. tarifAdi: son cevapta önerilen ilk tarif.
 */
export function tamamla(metin, c, { tarif = null } = {}) {
  const n = sadelestirZ(metin); const kel = n.split(' ').length; if (!n || kel > 8) return null; const f = c || {}; ONCEKI = (f.soz || '').split(' ').filter((w) => w.length > 3).map((w) => w.slice(0, w.length > 6 ? 5 : 4)); const y1 = f.yemek?.length === 1 ? f.yemek[0] : null; const cok = f.karisik || (f.yemek?.length > 1 ? f.yemek : null);
  const mi = (x) => `${x.toLocaleLowerCase('tr')} ${({ a: 'mı', ı: 'mı', e: 'mi', i: 'mi', o: 'mu', u: 'mu', ö: 'mü', ü: 'mü' })[x.toLocaleLowerCase('tr').match(/[aıeiouöü](?=[^aıeiouöü]*$)/)?.[0]] || 'mi'}`; const hangi = () => ({ sor: `Hangisini soruyorsun, ${cok.map(mi).join(', ')}?` });
  // Öğün: önceki isteğin öğünü değişir; istek açık değilse o öğün için öneri istenir
  const o = OGUN.find(([, re]) => re.test(n))?.[0]; const onOner = f.oner && !f.veri;
  if (o && !kalan(n, OGUN_RE).replace(/(^| )(yi[a-z]+|yesem|ice[a-z]*|icsem|pisir[a-z]*|oner[a-z]*|yeter|sec[a-z]*|guzel|iyi|uygun|benzer|gibi|olmali)(?= |$)/g, '').trim() && !/(yedim|ictim|yemistim|kaydet|ekle)/.test(n)) {
    if (f.ham && f.ogun && (f.oner || f.yemek) && !/ara ö|gece|sahur/.test(o) && !/(^| )evde( |$)/.test(n) && !/(isyer|yemekhane|ofis|okul|disarida|restoran)/.test(f.soz)) { const q = ogunDegis(f.ham, o); if (q) return { q, temiz: true, yedek: `${o} ne yiyeyim` }; }
    if (onOner || (f.yemek && !f.veri)) return { q: `${o} ne yiyeyim`, temiz: true, f: { oner: true, ogun: o, ham: `${o} ne yiyeyim` } };
  }
  // Gün ve ölçü
  if (f.veri) { const g = GUN.find(([, re]) => re.test(n))?.[0]; const k = kalan(n, GUN_RE).replace(TEMIZ_FIIL, ' ').replace(DOLGU, ' ').replace(/\s+/g, ' ').trim(); const yv = VERI.find(([, , ad]) => ad.test(k));
    const kg = /(kiyas|karsilastir|gore|daha (mi )?(iyi|kotu|cok|az|fazla))/.test(n) && (g || /haftayla|aydan|haftadan/.test(n)); if (kg && f.gun) { const V = VERI.find(([a]) => a === f.veri)[3]; const g2 = g || 'bu hafta'; if (g2 !== f.gun) return { ikili: [V(f.gun), V(g2)], f: { ...f, gun: g2 } }; }
    if (/(ondan|bundan|daha) (da )?onceki (gun|gece)|bir onceki/.test(n)) return { q: VERI.find(([a]) => a === f.veri)[3](/d[uü]n/.test(f.gun) ? 'evvelsi gün' : 'dün') };
    if (g && !k) return { q: VERI.find(([a]) => a === f.veri)[3](g) }; if (yv && kel <= 6) return { q: yv[3](g || f.gun || 'bugün') }; if (!g && !k && /ortalama/.test(n)) return { q: VERI.find(([a]) => a === f.veri)[3]('bu hafta ortalama').replace('ortalama ortalama', 'ortalama') }; }
  // İki ayrı şey anlatılmış, "onu" hangisi belli değil
  if (f.karisik && kel <= 5 && /(^| )(onu|bunu|onun|bunun)( |$)/.test(n)) return hangi();
  // Spordan önce, sonra ne yenir
  { const m = n.match(/(kosu|spor|antrenman|yuruyus|idman)[a-z]* (once|sonra)/); if (m && /(ne|soyle|oner|bir sey|bi sey|bisey|yes[a-z]*|yiy[a-z]*)( |$)/.test(n)) return { q: `spordan ${m[2] === 'once' ? 'önce' : 'sonra'} ne yiyeyim`, temiz: true }; }
  // Yerine: önce bu sözde adı geçen, sonra önceki sözdeki hareket ya da yiyecek
  const yeniY = (() => { try { return [...new Set(besinKalemleri(metin).map((x) => x.ad.replace(/ \(.*\)$/, '')))]; } catch { return []; } })();
  const YER = /(^| )yerine( |$)|(^| )(alternatif[a-z]*|baska ne[a-z]*|baska (bir )?(secenek|hareket|sey)|baska hangi)( |$)|(^| )(degistir[a-z]*)( |$)|ne kemir/; const YOK = n.match(/(?:^| )([a-z]+) (?:yok|kalmadi|kalmamis|bitti|bitmis|yoksa|biterse|sevmeyen|sevmiyo[a-z]*|sevmem|yemiyo[a-z]*|yemem)( |$)/);
  if (f.soz && (YER.test(n) || YOK || /^(yok|yoksa|kalmadi|kalmamis)( ki| ya| evde)?$/.test(n) || (f.hareket && /(yapamiyorum|zorlaniyorum|agriyor|yoruluyo[a-z]*)/.test(n) && kel <= 4))) {
    const ad0 = n.match(/(?:^| )([a-z]{2,}?)(?:in|un|nin|nun)? yerine( |$)/)?.[1]; const gos = (x) => !x || /^(o|bu|su|onu|bunu|onlar|bunlar|onun|bunun|evde|elimde|hic|bende|hali|icin|ne|niye)$/.test(x); const acik = !gos(ad0) ? ad0 : YOK && !gos(YOK[1]) ? YOK[1] : null; const kisit = /(et|sut|gluten|yumurta) (yemi|yemem|sevm|tuketm)|et yemiyo/.test(n);
    if (acik && !kisit) { const x = yerineBul(acik) || (YOK && yerineBul(n)); if (x) return { m: x[1] }; }
    if (!kisit && !(YOK && !acik && YOK[1] && /^(vakt|zaman|para|param|imkan)/.test(YOK[1]))) {
      if (f.hareket && !(f.yemek && !/hareket|calis/.test(n))) { const x = YERINE_SPOR.find(([re]) => re.test(f.hareket)); if (x) return { m: x[1] }; }
      if (!yeniY.length || yeniY.every((x) => f.yemek?.includes(x))) { const x = (y1 && yerineBul(sadelestirZ(y1))) || yerineBul(f.soz); const soru = /[?]|(ne|neler|hangi|baska|alternatif|degistir|yok|bitmis|kalmadi|olur|napi|napc|yap)/.test(`${metin} ${n}`); if (x && soru && !(cok && cok.length > 1 && !/evde|yok/.test(n) && f.deger)) return { m: x[1] }; } } }
  // Yanına ne gider, neyle tatlanır
  if (/yanina( da)? (ne|nasil|baska)|yaninda ne/.test(n)) { const a = `${n} ${f.soz || ''}`; const x = YANINA.find(([re]) => re.test(n)) || YANINA.find(([re]) => re.test(a)); if (x) return { m: x[1] }; }
  if (/(tatlan|seker(siz|i az))[a-z]*/.test(n) && /(ne|neyle|nasil)( |$)/.test(n) && /kurabiye|kek|yulaf|yogurt|tatli|puding|muhallebi/.test(`${n} ${f.soz || ''}`)) return { m: 'Ezilmiş muz, hurma püresi, kuru üzüm, tarçın ve vanilya şekersiz tatlandırır. Bir bardak şekerin yerine iki olgun muz çoğu hamura yeter.' };
  // Adet, gram, porsiyon
  const ad = n.match(/^(?:peki |ya |e |ee )*(\d+(?:[.,]\d+)?|iki|uc|dort|bes|alti|yarim|yarisi)(?: (tane|adet|tanesi|dilim|dilimi|porsiyon|porsiyonu|kase|kasesi|bardak|bardagi|avuc|kasik|kasigi|gram|gr|g|grami|si|i))?(?: (?:olursa|yersem|yesem|icsem|icersem|olsa|yedim|desem|ne|kac|kac kalori|ne kadar|kalori|eder|yapar|kac kalori eder|kac kalori yapar))*$/) || n.match(/^(?:peki |ya )*(\d+|iki|uc|dort|bes|yarim)(tanesi|sini|si|unu|u)(?: .*)?$/);
  if (ad && y1 && (f.deger || !f.oner)) { const s = SAYI[ad[1]] || +String(ad[1]).replace(',', '.'); const b = ad[2] || ''; if (s) return { q: /^g/.test(b) ? `${s} gram ${y1} kaç ${f.deger === 'protein' ? 'gram protein' : 'kalori'}` : s === 0.5 ? null : `${s} ${/dilim/.test(b) ? 'dilim' : /kase/.test(b) ? 'kase' : /bardak|bardag/.test(b) ? 'bardak' : /porsiyon/.test(b) ? 'porsiyon' : /kasik|kasig/.test(b) ? 'yemek kaşığı' : 'adet'} ${y1} kaç ${f.deger === 'protein' ? 'gram protein' : 'kalori'}`, yarim: s === 0.5 ? y1 : null, deger: f.deger || 'kalori' }; }
  // Aynı soru başka yiyecek için: "tavuk göğsünde?", "bulgur olsa", "tereyağıyla fark var mı"
  if (yeniY.length === 1 && !(y1 && yeniY[0] === y1) && f.yemek && kel <= 6) {
    if (/(^| )(fark[a-z]*|hangisi[a-z]*|kiyasla[a-z]*|karsilastir[a-z]*)( |$)/.test(n) && y1) return { q: `${y1} mi ${yeniY[0]} mi` };
    if (f.deger && !/(yedim|ictim|ekle|yaz|nasil|tarif|olur mu|yesem|yiyeyim|saglikli|zararli|cekti|cekiyo|neden)/.test(n) && !/(protein|karbon|lif|kalori)/.test(n)) return { q: `${f.miktar && /gram|gr/.test(f.miktar) ? `${f.miktar} ` : ''}${yeniY[0]} ${f.deger === 'kalori' ? 'kaç kalori' : `kaç gram ${f.deger}`}` }; }
  if (/(^| )(kac|ne kadar) (gram|gr)( |$)/.test(n) && !/(protein|yag|lif|karbon|seker|tuz)/.test(n) && y1 && !kalan(n, /(^| )(kac|gram|gr|kadar|eder|gelir|yapar|tutar|olur)(?= |$)/g)) return { q: `${f.miktar || '1 porsiyon'} ${y1} kaç kalori` };
  { const m = n.match(/^(?:peki |ya )*(\d{2,3})( ?(a|e|ya|ye|gram|gr|grama|g))? (?:cikarsam|cikarirsam|cikarsa|yapsam|yaparsam|olsa|olursa|koysam)/); if (m && y1) return { q: `${m[1]} gram ${y1} kaç kalori` }; }
  // Değer
  const D = /(^| )(kac kalori|kalorisi|kalori|kcal|protein|proteini|karbonhidrat|karbonhidrati|lif|lifi|yag|yagi|sekeri|tuzu)( |$)/; const k1 = kalan(n, /(^| )(kac|kalori[a-z]*|kcal|protein[a-z]*|karbonhidrat[a-z]*|lif[a-z]*|yag|yagi|sekeri|tuzu|gram|gr|ne kadar|kadar|eder|yapar|tutar|artar|artiyor|duser|degisir|ikisi[a-z]*|hepsi|toplam|yaklasik|tane|tanesi|porsiyon[a-z]*|icinde|degeri|miktari|cok|fazla)(?= |$)/g);
  if (D.test(n) && !k1 && kel <= 6) { const q = /protein/.test(n) ? 'kaç gram protein' : /karbon/.test(n) ? 'kaç gram karbonhidrat' : /(^| )lif/.test(n) ? 'kaç gram lif' : /(^| )yag/.test(n) ? 'kaç gram yağ' : /sekeri/.test(n) ? 'şekeri ne kadar' : /tuzu/.test(n) ? 'tuzu ne kadar' : 'kaç kalori'; if (y1) return { q: `${y1} ${q}` }; if (cok) return /(^| )(o|onun|bu|bunun)( |$)/.test(n) ? hangi() : { coklu: cok, soru: q }; if (tarif && /(kalori|kcal)/.test(n) && f.oner) return { q: `${tarif} ${q}` }; }
  // Hareket: ne kadar, doğru duruş, dinlenme, yakılan
  if (f.hareket && !yeniY.length && kel <= 8) { const h = HAREKET_OLCU[f.hareket];
    if (/dinlen|ara (ver|vereyim)|aralari|mola/.test(n)) return { m: DINLENME };
    if (/(kalori|kcal)[a-z]*( [a-z]+)? yak|ne kadar yak|kac (kalori|kcal)/.test(n) && h[2]) { const k = /yarim/.test(n) ? 0.5 : 1; return { m: `Orta tempoda ${k === 1 ? 'bir saat' : 'yarım saat'} ${f.hareket} kilo başına yaklaşık ${String(h[2][0] * k).replace('.', ',')} ile ${String(h[2][1] * k).replace('.', ',')} kcal yakar. 80 kiloda bu ${h[2][0] * k * 80}-${h[2][1] * k * 80} kcal eder. Tempo ve mola sayıyı değiştirir.` }; }
    if (/(durus|form|pozisyon|dogru (yap|mu|sekil|hali)|nasil (yap|dur|tut|olmali)|teknik)/.test(n)) return { m: h[1] };
    if (/(^| )(kac|ne kadar|ne siklikta|kacar)( |$)/.test(n) && /(set|tekrar|saniye|sn|dakika|dakka|dk|sure|kere|kez|dur|tut|gun|yap|atla|kos|yuru|cek|basla|kadar)/.test(n) && !/(adim|kilo|zayifla)/.test(n)) return { m: h[0] }; }
  // Küçük mutfak işi: mayalama, haşlama, fırın süresi, marine, dayanma
  if (f.soz && kel <= 9 && !/(kalori|protein)/.test(n)) { const a = `${f.soz} ${n}`; if (/(nasil|kac|ne kadar|neyle|kendim|evde|anlat|bilmiyorum|dudukl|tencere|marin)/.test(n)) { const x = NASIL.find(([y, s]) => y.test(a) && (s ? s.test(n) : /(nasil|kendim|yap|hasla|pis|anlat|dk|dakika|dakka|bilmiyorum)/.test(n)) && !(yeniY.length && !y.test(n))); if (x) return { m: x[2] }; } }
  // Nasıl yapılır, tarif, süre
  const N = /(^| )(nasil (yapilir|yapilyor|yapiliyor|yaparim|yapabilirim|yapacagim|yapayim|yapicam|yapcam|yapiyoruz|pisir[a-z]*|pisiyor|hazirla[a-z]*|pisirilir)|tarifi|tarifini|tarif|yapilisi|yapimi|malzeme[a-z]*|evde (yapilir|yapabilir|olur)[a-z]*)( |$)/; const S = /kac dakika|kac dk|ne kadar sur|kac saat sur|uzun surer|cok surer|kac dakikada|zor mu|kolay mi|kac saniye|kac tekrar|kac set/;
  if ((N.test(n) || S.test(n)) && kel <= 7) { const k2 = kalan(n, /(^| )(hafif[a-z]*|yapilir|yapiliyor|yapilyor|yaparim|yapabilirim|yapabilir|yapacagim|yapayim|yapicam|yapcam|yapiyoruz|yapsam|pisir[a-z]*|pisiyor|piser|hazirla[a-z]*|tarif[a-z]*|ver[a-z]*|versene|yapilisi|yapimi|malzeme[a-z]*|neler|evde|evdeki|dakika[a-z]*|dk|saat|sure[a-z]*|surer|uzun|cok|zor|kolay|kac|kadar|miyim|kendim|pratik|gerekli|lazim|yaz|anlat|ogret|goster|saniye|tekrar|set|tam|olarak|tutmaliyim|yapmaliyim)(?= |$)/g);
    if (!k2) { if (f.hareket && !y1) return { q: `${f.hareket} nasıl yapılır` }; if (y1) return { q: `${y1} nasıl yapılır`, tarif: true, sure: S.test(n) && !N.test(n) }; if (cok) return hangi(); if (tarif) return { q: `${tarif} tarifi`, tarif: true }; } }
  // Nitelik değişirse
  const NIT = n.match(/^(?:peki |ya |e )*(yagsiz|az yagli|tuzsuz|sekersiz|sutlu|haslanmis|haslama|izgara|firinda|kizarmis|kizartma|yarim yagli|light|sade|tam bugday|kepekli|suzme|kavrulmus|cig)(?: [a-z]+)?(?: (?:olsa|olursa|olsaydi|yaparsam|yapsam|yersem|yesem|icsem|icersem|ise|olani|olan|olur mu|fark eder mi|ne olur|kac|kac kalori))*$/)?.[1];
  if (NIT && y1) { if (NIT === 'yagsiz' || NIT === 'az yagli') return { m: `Yağ kaloriyi en çok değiştiren şey: her yemek kaşığı yaklaşık 120 kcal. ${y1} için koyduğun yağı kaşıkla ölç, kıstığın her kaşığı bu kadar düş.` }; if (NIT === 'tuzsuz') return { m: 'Tuzsuz olunca kalorisi değişmez, ama vücudun daha az su tutar. Tadı için limon, kekik, nane ya da pul biber ekle.' }; if (NIT === 'sekersiz') return { m: 'Şekersizi belirgin hafifler: her tatlı kaşığı şeker yaklaşık 20 kcal. Tat arıyorsan tarçın dene.' }; if (NIT === 'sutlu') return { m: 'Süt az bir şey ekler: 100 ml yarım yağlı süt yaklaşık 45 ile 50 kcal. Şeker ya da şurup eklemedikçe sorun olmaz.' }; const E = { haslanmis: 'haşlanmış', haslama: 'haşlama', izgara: 'ızgara', firinda: 'fırında', kizarmis: 'kızarmış', kizartma: 'kızartma', 'yarim yagli': 'yarım yağlı', 'tam bugday': 'tam buğday', suzme: 'süzme', cig: 'çiğ', kavrulmus: 'kavrulmuş' }; return { q: `${E[NIT] || NIT} ${y1.replace(/^(Haşlanmış|Izgara|Kızarmış) /, '').toLocaleLowerCase('tr')} kaç kalori`, kuskulu: true }; }
  // Kişi ve koşul
  { const ki2 = n.match(KISI); if (ki2 && kel <= 5 && !f.yemek && /(almaliyim|icmeliyim|ihtiyac|kalori|kilo|olmaliyim|atmaliyim|hedef)/.test(f.soz || '') && !kalan(n, new RegExp(`${KISI.source}|(^| )(icin|kac|olur|olmali|kadar|sordum|almali|icmeli)(?= |$)`, 'g'))) { const w = YAKIN[ki2[2]] || 'yakının'; return { m: `${w[0].toLocaleUpperCase('tr')}${w.slice(1)} için sayı veremem, çünkü bu yaşa, boya, kiloya ve harekete göre değişiyor. Kendi telefonuna Kiloa kurup profilini girerse uygulama hesaplar. Hastalığı ya da ilacı varsa doktoruna sorsun.` }; } }
  { const KISIT = [[/(^| )(vejetaryen|vegan|etsiz)[a-z]*( |$)|(^| )et (yemi|yeme|sevm|tuketm|koyma)[a-z]*/, 'etsiz'], [/(^| )(sut|sut urunu|laktoz)[a-z]* (yemi|yeme|icme|tuketm|dokun|olma)[a-z]*|sutsuz|laktozsuz/, 'süt ürünü'], [/gluten/, 'glutensiz']].find(([re]) => re.test(n));
    if (KISIT && kel <= 8 && (f.oner || /menu/.test(f.soz || ''))) { if (/(gunluk|haftalik) (bir )?menu/.test(f.soz || '')) return KISIT[1] === 'süt ürünü' ? null : { q: `${KISIT[1] === 'etsiz' ? 'vejetaryen' : KISIT[1]} ${/haftalik/.test(f.soz) ? 'haftalık' : 'günlük'} menü yaz`, temiz: true };
      if (KISIT[1] === 'süt ürünü') return { m: /kahvalti|sabah/.test(f.soz) || f.ogun === 'kahvaltıda' ? 'Süt ürünsüz tok tutan bir kahvaltı: iki yumurta, bol domates ve salatalık, beş altı zeytin, çeyrek avokado ya da humus, bir dilim tam buğday ekmeği. Yulafı da şekersiz yulaf ya da badem içeceğiyle yapabilirsin.' : 'Süt ürünsüz bir tabak: ızgara tavuk, balık ya da bakliyat, yanında zeytinyağlı sebze, bol salata ve dört beş kaşık bulgur. Yoğurt yerine humus ya da tahinli sos koy.' };
      return { q: `${KISIT[1]} ${f.ogun?.startsWith('öğl') ? 'öğle' : f.ogun?.startsWith('kahv') ? 'kahvaltı' : 'akşam'} yemeği öner`.replace('kahvaltı yemeği', 'kahvaltı'), temiz: true }; } }
  const ki = n.match(KISI); if (ki && kel <= 5 && (f.oner || f.yemek) && !kalan(n, new RegExp(`${KISI.source}|(^| )(icin|sordum|soruyorum|soruyom|olsa|olsaydi|ne|onerirsin|yesin|yiyebilir|yesene|pisir[a-z]*|yapacagim|olacak)(?= |$)`, 'g'))) { const w = YAKIN[ki[2]] || 'yakının'; return { m: f.oner ? `${w[0].toLocaleUpperCase('tr')}${w.slice(1)} için de tabak aynı kurulur: yarısı sebze, çeyreği et, balık ya da bakliyat, çeyreği bulgur ya da ekmek. Hedefini bilmediğim için porsiyonu söyleyemem. Bir hastalığı ya da ilacı varsa doktoruna danışsın.` : `Yiyeceğin değerleri ${w} için de aynı. Ona uygun porsiyonu bilemem, çünkü boyunu, kilosunu ve hedefini bilmiyorum.` }; }
  if (/(^| )(vejetaryen|vegan|etsiz|et yemiyorum|et yemem|et yemesem|et sevmiyorum)[a-z]*( |$)/.test(n) && f.oner && kel <= 6) return { q: `etsiz ${f.ogun?.startsWith('öğl') ? 'öğle' : f.ogun?.startsWith('kahv') ? 'kahvaltı' : 'akşam'} yemeği öner` };
  if (/spor (yapmiyorsam|yapmazsam|yapmasam|yapmiyorum)/.test(n) && kel <= 5 && /protein/.test(f.soz || '')) return { m: 'Spor yapmıyorsan ihtiyacın daha az: kilo başına yaklaşık 0,8 ile 1 gram protein çoğu yetişkine yeter. Yumurta, yoğurt, bakliyat ve etle rahat dolar, toza gerek kalmaz.' };
  // Ne kadar, kaç tane, ne zaman: yiyeceğin ya da hareketin kendisi için
  const ME = /(^| )(gunde|haftada|gunluk|haftalik|kac|ne kadar|ne zaman|ne siklikta|hangi saatte|sabah|aksam|aksamlari|sabahlari|tok|ac|karnina|tane|adet|bardak|fincan|kupa|dilim|porsiyon|kasik|avuc|kase|kere|kez|gun|dakika|dk|saat|litre|yemeli[a-z]*|icmeli[a-z]*|yapmali[a-z]*|yenir|icilir|yapilir|yiye[a-z]*|yiyim|ice[a-z]*|yapa[a-z]*|yesem|icsem|yapsam|yeter[a-z]*|yeterli|fazla|cok|gecmesin|en|kadar|zaman|hak[a-z]*|olmali|lazim|once|sonra)(?= |$)/g;
  if (/(^| )(kac|ne kadar|ne zaman|ne siklikta|hangi saatte)( |$)/.test(n) && (y1 || f.hareket) && !kalan(n, ME)) return { q: `${(y1 || f.hareket).toLocaleLowerCase('tr')} ${n0Temiz(metin)}`, kok: sadelestirZ(y1 || f.hareket).split(' ')[0].slice(0, 5), konu: true };
  // Yalnız işlev sözcüğü: neden, kesin mi, zararı var mı, kimler yapamaz, önerir misin
  if (f.soz && kel <= 6) { if (/^(peki |ya |ama )*(bu |o )?(kesin|emin|gercek|gercekten|dogru|sahi|ciddi|cidden)( misin| mi| miymis)?( bu| peki| ya)?$/.test(n)) return { emin: true };
    const DENE = /(oruc|diyet|detoks|keto|ketojenik|karbonhidrat|takviye|protein tozu|kreatin|karnitin|sirke|sok |tek ogun)/;
    if (DENE.test(f.soz) && /^(peki |ya )*(bunu |onu )?(kimler|kim|kime)( [a-z]+){0,3}$/.test(n)) return { m: 'Gebeler, emzirenler, 18 yaşından küçükler, şeker ya da tansiyon ilacı kullananlar ve yemeyle ilişkisi zorlu geçmiş olanlar kendi başına denemesin. Sürekli bir hastalığı olan da önce doktoruna sorsun.' };
    if (DENE.test(f.soz) && /(^| )(onerir misin|onerir misiniz|onerirsin|tavsiye eder misin|deneyeyim mi|denemeli miyim|denesem|yapmali miyim|yapayim mi|baslayayim mi|baslasam)( |$)/.test(n)) return { m: 'Şart olduğunu düşünmüyorum. Günlük hayatına rahat uyuyorsa iki hafta dene, seni aç ve yorgun bırakıyorsa bırak. Hastalığın ya da düzenli ilacın varsa önce doktoruna sor.' };
    if (!kalan(n, new RegExp(`${ME.source}|(^| )(neden|niye|nicin|sebebi|nedeni|zarar[a-z]*|fayda[a-z]*|yarar[a-z]*|ise|yan|etkisi|kimler|kim|kime|yapamaz|yiyemez|icemez|yapmamali|uygun|degil|oneri[a-z]*|tavsiye|eder|misin|miyim|dene[a-z]*|basla[a-z]*|gerek|gerekir|sart|mi|sen|surer|surede|etki|gorulur|sonuc|alirim|olur|kere|farki|fark|hangi[a-z]*|daha|saglikli|zor|kolay|onemli|ornek|mesela|olabilir|oluyor|oluyo|mantikli|dogru|yaptigim|yapmam|gereg[a-z]*|geregi|var|yok|yapiyor|yapiyo|yariyor|yariyo|iyi|kotu|mu|mudur|gerceken|gercekten|zaten|nedir|ne)(?= |$)`, 'g'))) return { konu: true }; }
  // "Kötü mü oldu", "yanlış mı yaptım": yenenle ilgiliyse sakin bir cevap
  if (/(kotu|yanlis|cok|fazla|sorun|zararli) (mi|mu) (oldu|yaptim|etti|kacti|kacirdim|olur)|bozdum mu|batirdim mi|mahvettim mi/.test(n) && kel <= 8 && /(yedim|ictim|kacirdim|pizza|tatli|gec yattim|abart)/.test(f.soz || '')) return { m: 'Tek gün hiçbir şeyi bozmaz, haftanın ortalaması belirler. Bugün bol su iç, sıradaki öğünde normal tabağına dön, öğün atlama. Tartı yarın biraz oynarsa tuz ve sudandır.' };
  if (/(^| )(ilki|birincisi|ikincisi|sonuncusu|oteki|digeri)( |$)/.test(n) && cok && kel <= 6) { if (cok.length > 2) return hangi(); const x = /ilki|birinci/.test(n) ? cok[0] : cok[1]; return { q: `${x} kaç kalori` }; }
  // Neye bağlandığı belli olmayan boşluk
  if (kel <= 4 && cok && /(^| )(onu|bunu|o|bu|onun|bunun)( |$)/.test(n) && !kalan(n, /(^| )(yapayim|yapsam|yiyeyim|yesem|alayim|kac|kadar)(?= |$)/g)) return hangi();
  if (!f.oner && !f.veri && !f.yemek && kel <= 3 && o && /^(peki|ya|e|ee) /.test(n) && !kalan(n, OGUN_RE)) return { sor: `${o === 'kahvaltıda' ? 'Kahvaltı' : o === 'öğlen' ? 'Öğle' : o === 'akşam' ? 'Akşam' : 'O öğün'} için yemek fikri mi istiyorsun, yoksa o öğünde yazdıklarını mı soruyorsun?` };
  if (!f.soz && kel <= 5 && /(^| )(o|onu|onun|bu|bunu|bunun)( |$)/.test(n) && /(nasil|neden|ne|kac|niye)( |$)/.test(n) && !kalan(n, /(^| )(oluyor|oluyo|olur|yapilir|yapayim|niye|neden|kac|kalori|kadar)(?= |$)/g)) return { sor: 'Neyi soruyorsun? Yiyeceğin, hareketin ya da konunun adını yaz, hemen bakayım.' };
  return null;
}

/** Onay kartı beklerken de cevaplanabilen soru (kartı değiştirmeye çalışmıyor) */
export const KARTTA = /(soyle|onerirsin|oner )|protein[a-z]* (kac|ne)|kac gram|yerine|nasil yap|(kotu|yanlis|sorun) m[iu]|bozdum mu/;
