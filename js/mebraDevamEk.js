// Eksiltili sorunun ikinci katmanı (kullanıcı isteği, 26 Aralık): "kaç tane yesem", "her gün olur mu", "neden peki", "emin misin", "ikisini karşılaştır",
// "6 kişiyiz", "yağı çok oldu", "et yemiyorum ben", "bir tane daha". js/mebraDevam.js'ten önce bakılır; tanımadığı söze null döner.
// Dönen: { q } tam soru, { m } kısa cevap, { bas } cevabın başına gelecek söz. Güvenlik kararı burada verilmez.
import { besinKalemleri } from './mebraKomut.js';
import { sadelestirZ } from './mebraZeka.js';
import { yemekSozu } from './mebraAdlar.js';
import { FOODS } from './foods.js';
import { YERINE } from './mebraDevamSoz.js';
import { gunEkle } from './store.js';
import { sayi, ondalik } from './ui.js';

const kucuk = (x) => x.toLocaleLowerCase('tr'); const buyuk = (x) => `${x[0].toLocaleUpperCase('tr')}${x.slice(1)}`;
/** Sözdeki yiyecek kayıtları, sırasıyla */
function besinler(m, tek = false) { let l = []; try { l = besinKalemleri(m).map((x) => FOODS.find((f) => f.id === (x.fid || x.id) || f.ad === x.ad)).filter((f) => f && !/^(seker|tuz|su)$/.test(f.id)); } catch { l = []; } if (!l.length) { const y = yemekSozu(sadelestirZ(m)); if (y?.f) l = [y.f]; } if (!l.length && !tek) return besinler(m.replace(/(\p{L}{3,}?)(n?[dt][ae]|n?[ıiuü]n)(?=[\s?.,]|$)/giu, '$1'), true); return [...new Set(l)]; }

/** Bir günde ne kadarı uygun: ev ölçüsü, sağlıklı yetişkin için */
const MAKUL = [
  [/(fistik|findik|badem) (ezme|krema)[a-z]*/, 'Günde bir yemek kaşığı güzel bir ölçü, spor yaptığın gün ikiye çıkabilir. Kaşığı silme doldur, kavanozdan yemek yerine ekmeğine sür.'],
  [/kuruyemis|badem|ceviz|findik|fistik|kaju/, 'Günde küçük bir avuç yeter, 25-30 gram: yirmi badem ya da dört beş tam ceviz. Kasede bırakma, avucuna alıp kalanını kaldır.'],
  [/muz/, 'Günde bir orta boy muz çoğu kişiye uygun. İkinciyi yersen o gün öbür meyveyi azaltman yeter.'],
  [/hurma/, 'Günde iki üç hurma iyi bir ölçü. Yanına ceviz ya da yoğurt koyarsan daha uzun tutar.'],
  [/kuru (kayisi|incir|uzum|erik|meyve)/, 'Kurusu sayılarak yenir: günde üç dört kuru kayısı, iki kuru incir ya da bir yemek kaşığı kuru üzüm yeter. İkisini birlikte yersen yarı yarıya böl.'],
  [/karpuz|kavun/, 'Bir oturuşta iki üç parmak kalınlığında iki ince dilim iyi bir porsiyon. Yanına biraz peynir koyarsan tok tutar.'],
  [/uzum|kiraz|cilek|erik/, 'Bir avuç dolusu, yani küçük bir kase bir porsiyondur. Günde iki porsiyon meyve çoğu kişiye yeter.'],
  [/elma|armut|portakal|mandalina|seftali|kivi|meyve|nar|ayva/, 'Günde iki porsiyon meyve çoğu kişiye yeter; bir porsiyon bir orta boy meyve ya da bir avuçtur. Suyunu değil kendisini ye.'],
  [/yumurta/, 'Sağlıklı bir yetişkine günde bir iki yumurta uygun. Kolesterolün ya da diyabetin varsa sayıyı doktorunla konuş.'],
  [/ekmek/, 'Öğünde bir iki ince dilim iyi bir ölçü. Yanında pilav, makarna ya da patates varsa ekmeği o öğünde bırak.'],
  [/yesil cay/, 'Günde iki üç fincan çoğu yetişkine uygun. Uykun hafifse öğleden sonraya bırakma.'],
  [/(^| )cay/, 'Şekersiz çay günde üç dört bardağa kadar rahat. Demir eksikliğin varsa yemekten bir saat sonra iç.'],
  [/kahve|espresso|latte|americano|kafein/, 'Sağlıklı yetişkin için günde üç dört fincan üst sınır sayılır. Uykunu bozmaması için son fincanı öğleden sonra ikiye üçe kadar iç; gebelikte iki fincanı geçme, çayı ve kolayı da bu hesaba kat.'],
  [/kefir/, 'Evet, sade kefir her gün içilebilir; bir su bardağı yeter. Yeni başlıyorsan yarım bardakla dene, miden alışsın.'],
  [/yogurt/, 'Günde bir iki kase yoğurt iyi bir ölçü. Sadesini seç, meyveyi kendin kat.'],
  [/(^| )sut( |$|u|un)/, 'Günde bir iki bardak süt yeter; yoğurt ve peynir de yiyorsan bir bardakta kal.'],
  [/ayran/, 'Günde bir iki bardak ayran olur. Hazır olanın tuzu yüksek, tansiyonun varsa evde tuzsuz yap.'],
  [/(^| )bal( |$|i|in|dan)/, 'Bal da şekerdir: günde bir iki tatlı kaşığını geçme. Bir yaşından küçük çocuğa hiç verilmez.'],
  [/zeytin(?!yag)/, 'Öğünde beş sekiz tane zeytin yeter. Tuzunu azaltmak için suda beklet.'],
  [/zeytinyag|tereyag|(^| )yag/, 'Günde toplam iki üç yemek kaşığı yağ çoğu kişiye yeter. Şişeden dökme, kaşıkla ölç.'],
  [/peynir|kasar|lor/, 'Öğünde bir iki kibrit kutusu kadar peynir iyi bir ölçü, 30-60 gram.'],
  [/yulaf/, 'Dört yemek kaşığı, yani 40 gram bir porsiyon. Her gün yenebilir; üstünü değiştirirsen sıkılmazsın, arada yumurtalı kahvaltı da yap.'],
  [/ton bal/, 'Haftada iki kutuya kadar çoğu yetişkine uygun. Gebelikte daha az tutulur, doktoruna sor.'],
  [/balik|somon|hamsi/, 'Haftada iki öğün balık iyi bir ölçü. Izgara ya da fırın olsun, yanına bol salata koy.'],
  [/cikolata/, 'İki üç küçük kare, 20-25 gram yeter. Bitter olursa az miktar daha çabuk doyurur.'],
  [/tursu/, 'Tuzu yüksek olduğu için iki üç küçük parça yeter. Tansiyonun varsa her gün yeme.'],
  [/kreatin/, 'Kreatinle günde 3-5 gram yeter. Suyu çok abartma, günlük hedefine bir iki bardak ekle ve idrarının açık sarı kalmasına bak. Böbrek hastalığın varsa önce doktoruna sor.'],
  [/protein tozu|whey/, 'Bir ölçek, çoğu üründe 20-25 gram protein eder ve günde bir tanesi yeter. Yemekle hedefini tutturuyorsan hiç gerekmez.'],
  [/maden suyu|soda/, 'Günde bir iki şişe maden suyu çoğu kişiye sorun olmaz. Tansiyon ya da böbrek hastalığında sodyumu düşük olanı seç.'],
].map(([re, m]) => [new RegExp(`(^| )(?:${re.source})`), m]);
const NE_KADAR = /(^| )(gunde (kac|ne kadar)|kac (tane|adet|fincan|bardak|dilim|kasik|kase|avuc|gram|kare)( [a-z]+)?|ne kadar( [a-z]+)?|her gun( [a-z]+){0,3}|fazlasi( [a-z]+)?|(siniri|ustu) (ne|kac))$/;
const MIKTAR_FIIL = /^(ne kadar|ne kadar (yani|yesem|icsem|icmeliyim|yemeliyim|yiyebilirim|icebilirim|yiyeyim|iceyim|normal|uygun|olmali|yenir|icilir))$/;

/** Vitamin, mineral ve benzeri: nerede bulunur, et ya da balık yemeyen ne yapar */
const OGE = [
  [/d vitamin/, 'D vitamini yiyecekte az bulunur: somon, sardalya, uskumru, yumurta sarısı ve D vitamini eklenmiş süt. Asıl kaynak güneştir; eksikliğin varsa takviyenin dozunu doktorun belirler.', 'Balık yemiyorsan yumurta sarısı, D vitamini eklenmiş süt ve güneş kalır. Bunlar eksikliği tek başına kapatmaz, tahlille doktoruna danış.'],
  [/(^| )b ?12/, 'B12 et, sakatat, balık, yumurta, süt, yoğurt ve peynirde bulunur; bitkide yoktur.', 'Et yemiyorsan yumurta, süt, yoğurt ve peynirden alırsın, bitkilerde B12 yoktur. Eksiklik çıktıysa yiyecek çoğu zaman yetmez, takviye için doktoruna danış. Hiç hayvansal ürün yemiyorsan takviye şart.'],
  [/demir/, 'Demir kırmızı et, sakatat, hindi, mercimek, nohut, kuru fasulye, pekmez, kabak çekirdeği ve yeşil yapraklılarda bulunur. Yanına limon ya da domates koy, çayı bir saat sonraya bırak.', 'Et yemiyorsan demiri mercimek, nohut, kuru fasulye, kabak çekirdeği, tahin ve yeşil yapraklılardan alırsın. Yanına limon, biber ya da portakal ekle, emilimi artar; çayı bir saat sonraya bırak.'],
  [/omega ?3/, 'Omega 3 hamsi, sardalya, uskumru ve somonda çoktur; bitkilerden ceviz, keten tohumu, chia ve semizotunda da vardır.', 'Balık sevmiyorsan her gün iki üç ceviz, bir yemek kaşığı öğütülmüş keten tohumu ya da chia ve mevsiminde semizotu ye. Bitkisel olanı vücut az dönüştürür; istersen yosun yağı takviyesini doktoruna sor.'],
  [/kalsiyum/, 'Kalsiyum süt, yoğurt, kefir, peynir, susam, tahin, badem, kılçığıyla yenen sardalya ve yeşil yapraklılarda bulunur.', 'Süt ürünü yemiyorsan tahin, susam, badem, kuru fasulye, kalsiyum eklenmiş bitkisel içecek ve yeşil yapraklılara yüklen.'],
  [/magnezyum/, 'Magnezyum kabak çekirdeği, badem, kaju, kuru baklagil, tam tahıl, ıspanak ve bitter çikolatada bulunur.', null],
  [/potasyum/, 'Potasyum patates, muz, kuru kayısı, yoğurt, baklagil, ıspanak ve domateste çoktur. Böbrek hastalığında sınırlanır, doktorun söyler.', null],
  [/cinko/, 'Çinko et, kabak çekirdeği, nohut, mercimek, yumurta, peynir ve kuruyemişte bulunur.', 'Et yemiyorsan kabak çekirdeği, nohut, mercimek, yumurta, peynir ve kaju çinko verir.'],
  [/folat|folik/, 'Folat mercimek, nohut, ıspanak, marul, brokoli, portakal ve yumurtada bulunur.', null],
  [/c vitamin/, 'C vitamini biber, maydanoz, kivi, portakal, çilek ve brokolide çoktur. Çiğ ya da az pişmiş ye.', null],
  [/(^| )iyot/, 'İyot iyotlu tuz, balık, süt ürünleri ve yumurtada bulunur.', null],
  [/probiyotik|prebiyotik/, 'Probiyotik yoğurt, kefir ve canlı mayalı turşuda bulunur. Prebiyotik ise soğan, sarımsak, pırasa, muz, yulaf ve baklagilin lifidir.', null],
  [/(^| )lif/, 'Lif baklagil, yulaf, bulgur, tam buğday, sebze, kabuklu meyve ve kuruyemişte bulunur.', null],
];

/** Yemekte kaza: yağı, tuzu, acısı, suyu fazla */
const KURTAR = [
  [/yag/, 'Yemeği soğut, yağ yüzeye toplanınca kaşıkla al. Acelen varsa tabağa süzerek koy ya da üstüne kağıt havlu değdir. Tepsideyse tepsiyi eğip biriken yağı dök, yanına yoğurt ve salata koy.'],
  [/tuz/, 'Biraz sıcak su ekle ve içine bir bütün patates at, on beş dakika pişsin. Yanına tuzsuz yoğurt ya da bulgur koyarsan tabakta da dengelenir.'],
  [/aci|biber/, 'Yoğurt ya da bir iki kaşık süt acıyı yumuşatır. Tencere yemeğine rendelenmiş domates ya da patates ekle, limonu da az sık.'],
  [/sulu|civik|su(yu)? (cok|fazla)/, 'Kapağını aç, orta ateşte suyunu çeksin. Çorbaysa bir tatlı kaşığı unu soğuk suyla açıp ekle.'],
  [/koyu|kati|kuru/, 'Azar azar sıcak su ya da süt ekle, karıştırarak aç. Hamursa bir iki kaşık yoğurt yumuşatır.'],
  [/yan(di|mis|ik)|dibi tut/, 'Hemen başka tencereye aktar, dibini kazıma. Üstüne ıslak bez örtüp beş dakika beklet, kokusu hafifler. Kararan yeri yeme.'],
  [/eksi/, 'Bir çay kaşığı pekmez ya da rendelenmiş havuç ekşiliği toparlar. Domatesliyse ocakta biraz daha pişir.'],
];

const DUR = /(^| )(peki|ya|yani|e|ee|eee|ama|o|bu|su|ben|bana|bide|bir|de|da|hocam|kanka|acaba|sence|tamam|hem)(?= |$)/g;
const sade = (n) => { let x = n; for (let i = 0; i < 3; i++) x = x.replace(DUR, ' ').replace(/\s+/g, ' ').trim(); return x; };
const SAYI = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarim: 0.5 };
const oku = (x) => (/^\d/.test(x) ? parseFloat(x.replace(',', '.')) : SAYI[x] || null);

/** İki yiyecek neden, hangi yönüyle ayrılır; sayılar uygulamanın listesinden (100 gramda) */
function kiyas(a, b, n) {
  const A = kucuk(a.ad.replace(/ \(.*\)/, '')), B = kucuk(b.ad.replace(/ \(.*\)/, '')); const y = (x, k) => `${ondalik(x[k])} g`; const kc = `100 gramda ${A} ${sayi(a.k)}, ${B} ${sayi(b.k)} kcal`;
  if (/(^| )lif/.test(n)) return `${buyuk(a.l >= b.l ? A : B)} lifte önde. 100 gramda ${A} ${y(a, 'l')}, ${B} ${y(b, 'l')} lif var.`;
  if (/protein/.test(n)) return `${buyuk(a.p >= b.p ? A : B)} proteinde önde. 100 gramda ${A} ${y(a, 'p')}, ${B} ${y(b, 'p')} protein var.`;
  if (/karbon|seker/.test(n)) return `${buyuk(a.c <= b.c ? A : B)} daha az karbonhidratlı. 100 gramda ${A} ${y(a, 'c')}, ${B} ${y(b, 'c')} karbonhidrat var; meyvede bunun neredeyse tamamı şekerdir.`;
  if (/(^| )yag/.test(n)) return `${buyuk(a.f <= b.f ? A : B)} daha az yağlı. 100 gramda ${A} ${y(a, 'f')}, ${B} ${y(b, 'f')} yağ var.`;
  if (/hafif|az kalori|kalori/.test(n)) return `${buyuk(a.k <= b.k ? A : B)} daha hafif: ${kc}. Porsiyonu da say, küçük olan her zaman az kalori demek değil.`;
  if (/zeytinyag/.test(a.id + b.id) && /tereyag/.test(a.id + b.id)) return 'Günlük pişirmede zeytinyağını seç: yağı kalp için daha uygun, tereyağında doymuş yağ yüksek. Kalorileri yakın, ikisini de kaşıkla ölç; tereyağını lezzet için arada bir çay kaşığı kullan.';
  const tok = (x) => x.p * 4 + x.l * 6 - x.k / 90; const [i, d] = tok(a) >= tok(b) ? [a, b] : [b, a]; const I = i === a ? A : B, D = d === a ? A : B;
  if (/tok|doyur|tut(ar|uyor)/.test(n)) return `${buyuk(I)} daha uzun tutar, çünkü protein ve lifi daha yüksek: 100 gramda ${y(i, 'p')} protein, ${y(i, 'l')} lif; ${D} için bu ${y(d, 'p')} ve ${y(d, 'l')}.${i.k > d.k * 1.6 ? ` Kalorisi yüksek olduğu için küçük bir avuçta kal.` : ''}`;
  if (/neden|niye|nicin|sebep/.test(n)) { const art = [['p', 'protein'], ['l', 'lif']].filter(([z]) => i[z] > d[z] + 0.5); return art.length ? `Çünkü ${I} daha besleyici: 100 gramda ${art.map(([z, ad]) => `${y(i, z)} ${ad}`).join(' ve ')} var, ${D} için bu ${art.map(([z]) => (d[z] ? y(d, z) : 'sıfır')).join(' ve ')}.${d.c > i.c + 5 ? ` ${buyuk(D)} karbonhidratta da yüksek, ${y(d, 'c')}.` : ''}` : `İkisi birbirine yakın: ${kc}. Farkı çoğunlukla porsiyon ve yanına koyduğun belirler.`; }
  return `${kc}. Protein ${y(a, 'p')} ve ${y(b, 'p')}, lif ${y(a, 'l')} ve ${y(b, 'l')}. Tok kalmak istiyorsan ${I}, daha hafif olsun istiyorsan ${a.k <= b.k ? A : B}.`;
}

/** Kendi kaydından tek bakışta: hedef kilo, kaç gün yazılmış */
export function kendiEk(n, s, bugun) {
  if (/^(benim )?hedef kilom (kac(ti|tir|di)?|ne(ydi)?|ne kadar)( benim| ya)?$/.test(n) && s.profil?.hedefKilo) { const t = (s.kilolar || []).at(-1)?.kg; return { metin: `Hedef kilon ${ondalik(s.profil.hedefKilo)} kg.${t && Math.abs(t - s.profil.hedefKilo) >= 0.1 ? ` Son tartın ${ondalik(t)} kg, arada ${ondalik(Math.round(Math.abs(t - s.profil.hedefKilo) * 10) / 10)} kg var.` : ''}`, niyet: 'kendiVerin' }; }
  const m = n.match(/(^| )(bu|gecen) (hafta|ay)[a-z]*( [a-z]+)* (kac gun|ne kadar) ([a-z]+ )*(yaz|kayit|kaydet|gir)[a-z]*|kac gun ([a-z]+ )*(yaz|kayit|kaydet|gir)[a-z]*( [a-z]+)* (bu|gecen) (hafta|ay)/); if (!m || /(spor|yuru|antrenman|su |adim|tarti|kilo)/.test(n)) return null;
  return gunSayisi(/gecen/.test(m[0]), /(^| )ay/.test(m[0]), s, bugun);
}
function gunSayisi(gecen, ay, s, bugun) {
  let bas, son; if (ay) { const [y, a] = bugun.split('-').map(Number); const d = gecen ? new Date(Date.UTC(y, a - 2, 1)) : new Date(Date.UTC(y, a - 1, 1)); bas = d.toISOString().slice(0, 10); son = gecen ? new Date(Date.UTC(y, a - 1, 0)).toISOString().slice(0, 10) : bugun; } else { const g = (new Date(`${bugun}T12:00:00Z`).getUTCDay() + 6) % 7; bas = gunEkle(bugun, -g - (gecen ? 7 : 0)); son = gecen ? gunEkle(bas, 6) : bugun; }
  let say = 0, top = 0; for (let t = bas; t <= son; t = gunEkle(t, 1)) { top++; if (Object.values(s.gunler?.[t]?.ogun || {}).some((l) => l?.length)) say++; }
  return { metin: `${gecen ? 'Geçen' : 'Bu'} ${ay ? 'ay' : 'hafta'}${gecen ? '' : ' şu ana kadar'} ${top} günün ${say} tanesinde yemek yazdın.${say === top ? ' Boş gün yok, eline sağlık.' : say ? ' Boş kalan günü aklında kaldığı kadar sonradan da yazabilirsin.' : ''}`, niyet: 'kendiVerin', say: { kayitGun: true } };
}

/**
 * metin: yeni söz; f: son çerçeve; g: { once: önceki söz, onceler: son sözler (eskiden yeniye), cevap: son cevabın başı, kart, tarifAcik, s, bugun }
 */
export function tamamlaEk(metin, f, g) {
  const n = sadelestirZ(metin); const kel = n.split(' ').length; const o = sadelestirZ(g.once || ''); if (!n || !o || kel > 9) return null; const k = sade(n); const genis = `${g.onceler.map(sadelestirZ).join(' ')}`;
  const y1 = f?.yemek?.length === 1 ? f.yemek[0] : null; const tarifli = g.tarifAcik || /(tarif|nasil yap|yapicam|yapcam|yapiyoruz|yapilir|malzeme|yapacagim)/.test(`${f?.soz || ''} ${o}`);
  const yeni = besinler(metin.replace(/(\p{L}{3,}?)(yla|yle|la|le)(?=\s|$)/giu, '$1'));
  // Açık kayıt kartı
  if (g.kart?.kalemler?.length && g.kart.durum !== 'uygulandi') {
    if (/^((hadi|o zaman|bunu|onu|sunu|bunlari|hepsini) )*(yaz(ar misin|sana|iver|ip kaydet)?|kaydet(er misin|sene|iver)?|ekle(r misin|sene)?)( isini| iste| gitsin| lutfen| ya)*$/.test(k) || /^(bunu|onu|bunlari) (yazar misin|kaydeder misin|ekler misin)$/.test(n)) return { q: 'kaydet', kart: true };
    if (/^(bi|bir|1) (tane )?daha( ictim| yedim| ekle| yaz)?$|^(bi|bir) (bardak|dilim|porsiyon|tabak|kase) daha( ictim| yedim| ekle| yaz)?$/.test(n) && g.kart.kalemler.length === 1) { const x = g.kart.kalemler[0]; return { q: `${x.ad.replace(/ \(.*\)/, '')} ${String((x.mik || 1) + 1).replace('.', ',')} ${/bardak/i.test(x.por) ? 'bardak' : /dilim/i.test(x.por) ? 'dilim' : /porsiyon/i.test(x.por) ? 'porsiyon' : /kase/i.test(x.por) ? 'kase' : 'adet'}`, kart: true }; }
    const og = n.match(/(^| )(kahvalti|sabah|ogle|oglen|aksam|ikindi)[a-z]*( |$)/)?.[2]; const kart = sadelestirZ({ kahvalti: 'kahvaltı', ogle: 'öğle', aksam: 'akşam', ara: 'ikindi' }[g.kart.kalemler[0].ogun || g.kart.ogun] || '');
    if (og && !/(yaz|al|tasi|kaydir|ekle|koy|degil|yedim|ictim|kaydet|gec)( |$)/.test(n) && !yeni.length && /(^| )(peki|ya|e|ee|eee|o zaman|ne|napayim|nasil)( |$)/.test(n) && (!kart || !kart.startsWith(og.slice(0, 4)))) { const icecek = /(çay|kahve|latte|(^| )su( |$)|soda|maden suyu|ayran|kola|limonata)/i.test(g.kart.kalemler[0].ad); const t = { kahvalti: 'kahvaltı', sabah: 'kahvaltı', ogle: 'öğle', oglen: 'öğle', aksam: 'akşam', ikindi: 'ara öğün' }[og]; return { q: `${t} için hafif yemek öner`, bas: icecek ? '' : `${buyuk(kucuk(g.kart.kalemler[0].ad.replace(/ \(.*\)/, '')))} varsa ${t === 'kahvaltı' ? 'kahvaltıyı' : t === 'öğle' ? 'öğleni' : t === 'akşam' ? 'akşamı' : 'ara öğünü'} hafif tut, sebze ve protein ağır bassın.`, kartsiz: true, temiz: true }; }
  }
  // "Emin misin", "çok geldi bana"
  if (/(^| )(emin misin|emin mi|gercekten mi|cidden mi|ciddi misin|dogru mu bu|yanlis olmasin|cok geldi|az geldi|inanmadim|inanmam)( |$)/.test(n)) {
    if (/(insan|robot|yapay|gercek|bot) ?(misin|mi|zeka)?/.test(o)) return { m: 'Eminim, insan değilim; telefonunda çalışan bir asistanım. Gerçekçi bulduysan bunu iltifat sayarım.', tepki: 'mutlu' };
    if (y1 && (f.deger || /kalori|kcal/.test(o))) { const b = besinler(y1)[0]; const neden = b ? (b.f >= 25 ? ' Sayıyı yükselten yağı: yağın her gramı 9 kcal.' : b.k <= 60 ? ' Suyu çok olduğu için düşük çıkar.' : ' Porsiyonun büyükse sayı da büyür, tartarsan daha doğru olur.') : ''; return b ? { m: `Eminim, listeme bir daha baktım: ${kucuk(b.ad)} 100 gramda ${sayi(b.k)} kcal.${neden}`, f } : null; }
    if (/(zayiflat|yag yak|detoks|kilo ver|incelt|eritir|hizlandir)/.test(genis)) return { m: 'Eminim. Hızlı giden ilk kilolar çoğunlukla sudur, eski düzene dönünce geri gelir. Yağı yakan şey günlük kalori açığı ve harekettir, tek bir içecek değil.' };
    return null; }
  // Son iki yiyecek: "ikisini karşılaştır", "hangisi daha tok tutar", "lif olarak soruyorum", "neden peki"
  { const l = besinler(g.once); let ikili = l.length === 2 ? l : null; if (!ikili) { const h = []; for (const m of [...g.onceler].reverse()) for (const x of besinler(m).reverse()) if (!h.includes(x)) h.push(x); if (h.length >= 2 && g.onceler.length >= 2 && (besinler(g.once).length === 1)) ikili = [h[1], h[0]]; }
    if (!yeni.length && ikili && !tarifli) { if (/(^| )(ikisini|ikisi|hangisi|hangisini|hangi biri|aralarinda|farki|fark)( |$)/.test(n) && !/(ikisi (birden|bir arada|birlikte)|yogurtta|nerede)/.test(n) && /(karsilastir|kiyas|tok|hafif|iyi|protein|lif|yag|kalori|kullan|sec|yesem|yiyeyim|fark|saglikli|dogru|olsun|alayim|tercih)/.test(n)) return { m: kiyas(ikili[0], ikili[1], n) }; if (/^(neden|niye|nicin|sebebi ne|neden oyle|niye oyle)$/.test(k) && / mi( |$)/.test(o)) return { m: kiyas(ikili[0], ikili[1], n) }; if (/^(lif|protein|kalori|yag|karbonhidrat|seker)[a-z]* (olarak|acisindan|bakimindan|yonunden)/.test(k)) return { m: kiyas(ikili[0], ikili[1], n) }; }
    if (yeni.length === 1 && l.length === 1 && l[0] !== yeni[0] && kel <= 5 && /(kiyasla|gore|karsilastir|farki)/.test(n)) return { m: kiyas(l[0], yeni[0], `${n} ${o}`) }; }
  // "Hangi yemekte var", "et yemem ben"
  { const e = OGE.find(([re]) => re.test(o)) || OGE.find(([re]) => re.test(genis)); if (e && !OGE.some((z) => z !== e && z[0].test(n))) { if (e[2] && /(^| )(et|balik|sut|hayvansal)[a-z]*( [a-z]+)? ?(yemi|yeme|sevm|tuketm|icmi|icme|yok)[a-z]*|vejetaryen|vegan/.test(n)) return { m: e[2] }; if (/((hangi|ne|neler|nerede|nerde|neyde|nelerde|hangisi)[a-z]*( (yemek|besin|yiyecek|sebze|meyve)[a-z]*)? ?(var|bulunur|cok|olur)?)$|neyde|nelerde|(hangi|ne) (yemek|besin|yiyecek)|en cok ne|hangisi [a-z]+ta/.test(k) && !/(ne kadar|ne zaman|ne olur|ne ise)/.test(n)) return { m: e[1] }; } }
  // Şekeri, kahveyi bırakınca baş ağrısı ne kadar sürer
  if (/(surer|gecer|gecmez|devam eder|kac gun)/.test(n) && /(bas|basim)/.test(genis) && /(seker|kahve|kafein|cay)[a-z]* (birak|kes|azalt)/.test(genis)) return { m: 'Çoğu kişide iki üç gün, en çok bir hafta içinde geçer. Suyunu artır, öğün atlama, birden kesmek yerine azaltarak git. Bir haftayı geçerse ya da çok şiddetliyse doktoruna görün.' };
  // Bir günde ne kadar
  { const mk = NE_KADAR.test(k) || MIKTAR_FIIL.test(k); if (mk && !(/ne kadar/.test(k) && !/gunde/.test(k) && (f?.deger || yeni.length)) && !/(kalori|kcal|protein|karbon|(^| )yag|(^| )lif|sure|surer|dakika|dk|saat|para|lira|adim|su icti|kisi)/.test(n) && !(f?.veri) && !tarifli) { const x = MAKUL.find(([re]) => re.test(n)) || MAKUL.find(([re]) => re.test(o)) || MAKUL.find(([re]) => re.test(genis)); if (x) return { m: x[1] }; } }
  if (/ikisi (birden|bir arada|birlikte)( olur mu| yenir mi| yesem)?/.test(n)) { const l = besinler(genis); if (l.length >= 2) { const x = MAKUL.find(([re]) => re.test(genis)); return { m: `Olur, birlikte yenir; yalnız ikisini de tam porsiyon alma, yarı yarıya böl. ${/kabiz/.test(genis) ? 'Kabızlık için yanında bolca su iç, üç dört kuru kayısı ve bir iki kuru incir yeter.' : x ? x[1] : ''}`.trim() }; } }
  // Sayı: "20 olsa", "porsiyonu bir buçuk", "yarısını yesem"
  if (y1 && (f.deger || /kalori|kcal/.test(genis)) && !yeni.length) { const m = k.match(/^(?:porsiyonu? )?(\d+(?:[.,]\d+)?|iki|uc|dort|bes|alti|on|yarim|yarisi(?:ni)?|bucuk|(?:bir|iki) bucuk)( porsiyon[a-z]*| tane[a-z]*| adet)?( [a-z]+){0,2}$/) || k.replace(/^bucuk/, 'bir bucuk').match(/^(?:porsiyonu? )((?:bir )?bucuk)()/) || n.match(/(?:^| )((?:bir|iki) bucuk)( porsiyon[a-z]*)?( [a-z]+)?$/);
    if (m && !/(kisi|dakika|dk|saat|gun|yas)/.test(n) && /(olsa|yesem|yersem|yaptim|yedim|olursa|icsem|ekledim|porsiyon|yapsam|yarisi)/.test(n)) { const ham = m[1]; const x = /yari/.test(ham) ? 0.5 : /bucuk/.test(ham) ? (/iki/.test(ham) ? 2.5 : 1.5) : oku(ham); const b = /porsiyon/.test(n) || /porsiyon/.test(f.miktar || '') || (!/(tane|adet)/.test(`${n} ${genis}`) && x <= 3) ? 'porsiyon' : 'adet'; if (x) return x === 0.5 ? null : { q: `${String(x).replace('.', ',')} ${b} ${y1} kaç kalori`, f: { ...f, deger: f.deger || 'kalori' } }; } }
  // Tarif sürerken: kişi, süre, kızartmadan, çocuk, kaza
  if (tarifli && (y1 || g.tarifAd)) { const ad = g.tarifAd || y1; const ks = n.match(/(\d+|iki|uc|dort|bes|alti|sekiz|on) ?(kisi[a-z]*)/);
    if (ks && oku(ks[1])) return g.tarifAcik ? { q: `${oku(ks[1])} kişiyiz`, kart: true } : { q: `${oku(ks[1])} kişilik ${ad} tarifi`, tarifTaze: true };
    if (/(ne kadar|kac (dakika|dk|saat))( [a-z]+)? ?(sur|pis|tut)/.test(n) && kel <= 5 && !yeni.length) return { q: `${ad} nasıl yapılır`, sure: true, tarifTaze: true };
    { const m = n.match(/(^| )([a-z]{3,}?)(s[iu]z)( olsun| yap[a-z]*| olur mu| olsa)?$/) || n.match(/(^| )([a-z]{3,}) (?:de |da )?(yok|yokmus|kalmamis|bitmis|koymasam|koymayayim|sevmem|sevmiyorum)( evde| ki)?$/); if (m && g.ham !== 'mutfakTarif' && !/^(ben|sen|vakit|zaman|tuz|yag|evde|hic)$/.test(m[2])) { const x = [[/biber/, 'Biberin tadını pul biber, kekik ve bolca maydanoz tamamlar; varsa bir iki dilim kabak da kıvam verir.'], [/domates/, 'Domatesin yerine bir yemek kaşığı salçayı yarım bardak suyla açıp koy.'], ...YERINE].find(([re]) => re.test(m[2])); if (x) return { m: `Olur, onsuz da pişer; tadı biraz değişir. ${x[1]}` }; } }
    if (/kizart(ma|mas|mad)[a-z]*/.test(n) && /(ma(dan|sam|yayim)|istem|firin|olmaz)/.test(n)) return { m: `Kızartmadan da olur. Karışımı yağlı kağıt serili tepsiye kaşıkla yay, üstüne fırçayla çok az yağ sür, 200 derecede 20-25 dakika pişir, yarısında çevir. Yapışmaz tavada bir tatlı kaşığı yağla da olur.` };
    if (/(cocug|cocuk|bebe[gk]|\d ?yas)/.test(n)) return { m: 'İki yaşından küçükse şekerli tatlı ve kek vermemek en iyisi, büyükse arada küçük bir dilim olur. Bütün fındık ve ceviz boğaza kaçabilir, iyice öğüt; bal bir yaşından önce hiç verilmez. Tuzu da az koy.' };
  }
  if (/(kurtar|duzelt|napabilir|napayim|ne yapayim|napcam|ne yapabilir|caresi)/.test(n) && /(cok|fazla|kacirdim|kacti|oldu|yandi|tuttu)/.test(o)) { const x = KURTAR.find(([re]) => re.test(o)); if (x && /(yaptim|yemeg|corba|oldu|kacirdim|yandi|tuttu|koydum|pisir)/.test(o) && !/(yedim|ictim|kilo)/.test(o)) return { m: x[1] }; }
  if (/(ustune|uzerine) (ne|nasil)( [a-z]+)? ?(dok|koy|gider|gez)[a-z]*/.test(n) && /manti|eriste/.test(genis)) return { m: 'Üstüne sarımsaklı yoğurt dök, sonra bir tatlı kaşığı tereyağında pul biber ve nane kızdırıp gezdir. Yağı tatlı kaşığıyla ölçersen tabak hafif kalır, sumak da yakışır.' };
  // Kaç kişilik
  { const m = n.match(/(\d+|iki|uc|dort|bes|alti|sekiz|on) (yetiskin|buyuk|kisi)[a-z]*( ve)? (\d+|bir|iki|uc|dort|bes) (cocuk)/); if (m) { const b = oku(m[1]), c = oku(m[4]); return { m: `Çocuğu yarım porsiyon say: ${b} yetişkin ve ${c} çocuk yaklaşık ${ondalik(b + c / 2)} porsiyon eder, ${Math.ceil(b + c / 2)} kişilik yapman yeter. Yetişkine iki köfte ya da bir dilim börek, bir kase salata ve bir meyve ayır; suyu da kişi başı bir litreye yakın al.` }; } }
  // Yanına ne gider: önceki sözde yanı konuşuluyorsa kısıtla birlikte
  { const yan = /(yanina|yaninda|esli[kg]|neyle)/.test(n) ? n : /(yanina|yaninda)/.test(o) && /(s[iu]z( |$)|olmasin|istemi|koyma)/.test(n) ? o : null; if (yan && /(^| )(ne|nasil|bisey|bir sey|bi sey|birsey|baska|neyle|gider|ister)( |$)|s[iu]z/.test(`${n} ${yan}`) && !/(atsam|pisir|pisse)/.test(n)) { const pilavsiz = /pilav[a-z]*s[iu]z|pilav[a-z]* (olmasin|istemi)/.test(n); const corba = /corba/.test(genis) || /mercimek ol/.test(genis); const bak = /fasulye|nohut|mercimek|barbunya/.test(genis) && !corba; if (pilavsiz || corba || bak) return { m: corba ? 'Yanına protein iyi gider: bir haşlanmış yumurta, bir parça beyaz peynir ya da ızgara köfte. Bir dilim tam buğday ekmeği ve salata eklersen akşam yemeği tamam olur.' : `Yanına cacık ya da yoğurt, bol yeşil salata ve biraz turşu yakışır. ${pilavsiz ? 'Pilavsız da eksik kalmaz; baklagilin kendi karbonhidratı var, istersen bir ince dilim tam buğday ekmeği yeter.' : 'Pilav koyacaksan dört beş kaşıkta kal.'}` }; } }
  // Ucuzu
  if (/(ucuz|hesapli|param|butce|para yet|pahali)/.test(n) && (f?.oner || f?.yemek || /(yesem|yiyeyim|yemek|spor)/.test(o))) { const x = YERINE.find(([re]) => re.test(n.replace(/balik/, '')) || re.test(o)); if (x && /(^| )(ucuz|hesapli|pahali)/.test(n + o) && !/(et|ete|para)( |$)/.test(n)) return { m: x[1] }; return { m: 'Ucuz ve proteinli seçenekler: iki haşlanmış yumurta ve ekmek, lorlu makarna, yoğurtlu mercimek, nohutlu bulgur ya da bir kutu ton balığı. Spordan sonraysa yoğurda yulaf ve muz karıştır, en hesaplısı o.' }; }
  // Kendi kayıtları
  if (f?.veri && /hedef[a-z]* (ne|ne kadar|kac)( [a-z]+)? ?(kald|var)[a-z]*$/.test(n)) { const q = { protein: 'bugün kaç gram protein aldım', su: 'bugün ne kadar su içtim', adim: 'bugün kaç adım attım', kalori: 'kaç kalorim kaldı' }[f.veri]; if (q) return { q }; }
  if (/(^| )(koruma|bakim)[a-z]*( modu[a-z]*)? ?(yap|gec|al|istiyorum|nasil)/.test(n) && /(hedef|kilo|mod)/.test(o)) return { q: 'bakım moduna nasıl geçerim' };
  if (/^(dunku|dunkunu|dunkileri|dunkulerini|dunku yediklerimi|dun)( de)?( goster[a-z]*| say| soyle| yaz)?$/.test(k) && /(yedik|yedigim|ne yedim|yazdik|ogunleri)/.test(o)) return { q: 'dün ne yedim' };
  if (/(^| )o gun(de|u)? (ne|neler) (yedi|yemis|yaz)/.test(n)) { const m = kucuk(g.cevap || '').match(/(dün|bugün|pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar)/); if (m) return { q: `${m[1]} ne yedim` }; }
  if (/^(kac(ti|mis|taydi)?|ne kadar(di|mis)?|kac kilo(ydum|ymusum)?)$/.test(k) && /(kilomu|tarti|kilom)/.test(o)) return { q: 'Kilom kaç' };
  if (/(gecen haftaya gore|gecen haftadan|haftaya gore|gecen aya gore|onceye gore)/.test(n) && /(kilom|tarti)/.test(o)) return { q: /aya/.test(n) ? 'bu ay kaç kilo verdim' : 'geçen haftadan beri kaç kilo verdim' };
  if (/^(gecen|bu|onceki) (hafta|ay)$/.test(k) && /kac gun/.test(o) && g.s) return { hazir: gunSayisi(/gecen|onceki/.test(k), /ay$/.test(k), g.s, g.bugun) };
  { const m = k.match(/^(?:onu |bunu |hedefi |hedefimi )*(\d+|[a-z]+) (bardak|litre) (yap|yapalim|olsun|yapsana|yapar misin)$/); if (m && /su hedef/.test(o) && oku(m[1])) return { q: `su hedefimi ${oku(m[1])} ${m[2]} yap` }; }
  if (/^(dunku|dunkunun)( kahvalti[a-z]*)?( ile)? ?(aynisi|ayni|gibi|kopyala)/.test(k) && /(kahvalti|ogle|aksam)/.test(o)) return { q: `dünkü ${/kahvalti/.test(o) ? 'kahvaltımı' : /ogle/.test(o) ? 'öğle yemeğimi' : 'akşam yemeğimi'} bugüne kopyala` };
  if (/^(kahvalti|sabah|ogle|oglen|aksam|ara ogun)[a-z]* (yaz|ekle|kaydet)[a-z]*$/.test(k) && !g.kart) { const m = [...g.onceler].reverse().find((x) => /(yedim|yedik|ictim)/.test(sadelestirZ(x))); if (m) return { q: `${metin.trim().split(/\s+/)[0]} ${m.replace(/(yedim|yedik|içtim|ictim)\s*[.!]*$/iu, '').trim()} ekle` }; }
  // Sevinç ve küçük sohbet halkaları
  if (/(^| )\d* ?(kilo|kg)[a-z]* verdim|(kilo|gram) verdim/.test(o) && !/[?]/.test(metin) && /(fark etti|gordu|sevindi|sasirdi|begendi|dedi|mutlu|tebrik|kutla)/.test(n)) { const kim = n.match(/(^| )(annem|babam|esim|kocam|karim|ablam|abim|kardesim|arkadasim|sevgilim|herkes|patronum)/)?.[2]; const K = { annem: 'Annen', babam: 'Baban', esim: 'Eşin', kocam: 'Eşin', karim: 'Eşin', ablam: 'Ablan', abim: 'Abin', kardesim: 'Kardeşin', arkadasim: 'Arkadaşın', sevgilim: 'Sevgilin', herkes: 'Herkes', patronum: 'Patronun' }[kim]; return { m: `${K ? `${K} fark ettiyse` : 'Dışarıdan görünüyorsa'} tartıdan daha sağlam bir kanıt bu, tebrik ederim! Seni buraya getiren neydi, onu sürdürelim.`, tepki: 'mutlu' }; }
  { const m = n.match(/(^| )(\d+|bir|iki|yarim|bir bucuk) (saat|dakika|dk)( [a-z]+){0,3}$/); if (m && /(yuruyus|yurudum|kostum|spor|antrenman|yuzdum|bisiklet|pilates|yoga)/.test(o) && /(surdu|yurudum|yaptim|oldu|surmus|hem de|kostum)/.test(n) && !/[?]/.test(metin)) return { m: `${buyuk(m[2] === 'bir' ? 'bir' : m[2] === 'bir bucuk' ? 'bir buçuk' : m[2] === 'yarim' ? 'yarım' : m[2])} ${m[3] === 'dk' ? 'dakika' : m[3]} mı, helva gibi iş çıkarmışsın! Hareketine yazmamı istersen “${m[2] === 'yarim' ? 'yarım' : m[2] === 'bir bucuk' ? 'bir buçuk' : m[2]} ${m[3]} yürüdüm” de, gerisi bende.`.replace('helva gibi iş', 'güzel iş'), tepki: 'mutlu' }; }
  if (/^(oneri|onerin|onerin var mi|ne yesem|ne yiyeyim|ne icsem|napsam|ne yapsam|ne onerirsin)$/.test(k) && /(sicak|bunalt|istah|canim (hic )?(bisey|bir sey|birsey) istemi)/.test(genis)) return { m: 'Sıcakta soğuk ve sulu şeyler iyi gider: cacık, soğuk yoğurt çorbası, karpuz ve peynir ya da buzlu ayranla küçük bir sandviç. Büyük tabak yerine iki saatte bir azar azar ye, suyu da yudum yudum iç.' };
  if (/^(napsam|ne yapsam|napayim|ne yapayim|oneri|onerin var mi)$/.test(k) && /(sikildim|sikiliyorum|canim sikil)/.test(genis)) return { m: /yagmur|evde|hava/.test(genis) ? 'Evde yağmurluk plan: bir çay demle, sevdiğin üç şarkıyla mutfakta dans et, ardından hiç denemediğin bir tarif yap. İstersen tarifi ben seçeyim, malzemeyi söyle yeter.' : 'Yirmi dakika dışarı çık, dönüşte sevdiğin bir şey demle. Çıkamıyorsan bir çekmeceyi topla, küçük iş kafa dağıtır. İstersen bir bilmece sorayım.' };
  if (/^(neyse |hadi |sen )*(bisey|bir sey|bi sey|birsey) (anlat|soyle)/.test(k) && /(moral|kotu|uzgun|sikil|sinav)/.test(genis)) return { m: `${/sinav/.test(genis) ? 'O sınav bugünde kaldı, sen buradasın.' : 'Tamam, biraz hava değiştirelim.'} Bildiğim küçük bir şey: karpuzun yüzde doksanından fazlası sudur, yani karpuz yiyen aslında bardağı çiğnemiş olur. Şimdi sıra sende, bugün seni bir an bile gülümseten ne oldu?`, tepki: 'yumusak' };
  if (/(kaldir|uyandir)[a-z]* (mi|misin|mi sin)/.test(n) && /(uyku|yatiyorum|uyu|gece|sabah)/.test(`${genis} ${n}`)) return { m: 'Alarm kuramıyorum, onu telefonun saatine bırak. Ben sabah burada olurum, kahvaltıda ne yesen onu konuşuruz. İyi geceler, güzel uyu.' };
  if (/(napiyosun|napiyorsun|ne yapiyorsun|napyon|ne yapiyosun)/.test(n) && /(naber|nasilsin|selam|merhaba)/.test(o)) return { m: 'İyi olmana sevindim. Ben de burada tarif karıştırıyordum, kokusu gelmiyor diye üzülüyorum. Bugün sofrada ne var?', tepki: 'mutlu' };
  return null;
}
