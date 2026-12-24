// Beden asistanı — öneri motoru (saf işlevler; store'a dokunmaz, testlenir).
// Girdi: bir beden tablosu (js/beden-tablolari.js biçimi) + kişinin vücut ölçüleri (cm).
// Çıktı: önerilen beden, aralık açıklaması, güven, "arada" durumu, bir alt bedene kalan cm.

// Giysi türleri ve birincil ölçüleri. Birden çok birincil ölçü varsa en büyük beden seçilir (her yerde sığsın).
export const TURLER = [
  { id: 'ust', ad: 'Tişört, sweat, kazak', kisa: 'Üst', birincil: ['gogus'], ikincil: ['bel'] },
  { id: 'gomlek', ad: 'Gömlek', kisa: 'Gömlek', birincil: ['boyun', 'gogus'], ikincil: [] },
  { id: 'dis', ad: 'Dış giyim', kisa: 'Dış giyim', birincil: ['gogus'], ikincil: ['bel'] },
  { id: 'pantolon', ad: 'Pantolon', kisa: 'Pantolon', birincil: ['pantolonBel', 'kalca'], ikincil: ['icBacak'] },
  { id: 'jean', ad: 'Jean', kisa: 'Jean', birincil: ['pantolonBel'], ikincil: ['kalca'] },
  { id: 'takim', ad: 'Takım elbise', kisa: 'Takım', birincil: ['gogus'], ikincil: ['bel'] },
  { id: 'elbise', ad: 'Elbise', kisa: 'Elbise', birincil: ['gogus', 'bel', 'kalca'], ikincil: [], cins: 'k' },
];
const KADIN_SIRA = ['ust', 'elbise', 'pantolon', 'jean', 'gomlek', 'dis', 'takim'];
export const turler = (cins) => (cins === 'k' ? KADIN_SIRA.map((id) => TURLER.find((t) => t.id === id)) : TURLER.filter((t) => !t.cins));
export const turBul = (id) => TURLER.find((t) => t.id === id);
// Bir tablonun belirleyici ölçüleri. Kadın alt giyiminde tablodaki "bel" DOĞAL beldir (en ince yer; M: göğüs 90, bel 72,
// kalça 98): göbek hizasındaki pantolon beliyle kıyaslanırsa beden 1–2 numara büyük çıkar (docs/beden/DOGRULUK.md).
const KADIN_ALT = ['kalca', 'bel'];
export const kadinAlt = (tablo) => tablo.cins === 'k' && ['pantolon', 'jean'].includes(tablo.tur);
export const birincilOlculer = (tablo) => tablo.birincil || (kadinAlt(tablo) ? KADIN_ALT : turBul(tablo.tur).birincil);
export const turBirincil = (tur, cins) => birincilOlculer({ tur, cins });
export const OLCU_IYELIK = { gogus: 'Göğsün', bel: 'Belin', kalca: 'Kalçan', boyun: 'Boynun', pantolonBel: 'Pantolon belin', icBacak: 'İç bacağın', boy: 'Boyun', karin: 'Karnın', pazu: 'Pazun', uyluk: 'Uyluğun' };
export const OLCU_AD = { gogus: 'göğüs', bel: 'bel', kalca: 'kalça', boyun: 'boyun', pantolonBel: 'pantolon beli', icBacak: 'iç bacak', boy: 'boy', karin: 'karın', pazu: 'pazu', uyluk: 'uyluk' };
const OLCU_DE = { gogus: 'göğüste', bel: 'belde', kalca: 'kalçada', boyun: 'boyunda', pantolonBel: 'pantolon belinde', boy: 'boyda', karin: 'karında', pazu: 'pazuda', uyluk: 'uylukta' };
const buyukBas = (x) => x[0].toLocaleUpperCase('tr') + x.slice(1);
// F0 kumaş esnekliği (PLAN_BEDEN2 §4 F0.3): "arada" sonucunda hangi bedenin seçileceğini belirler; tür başına saklanır.
export const KUMASLAR = [
  { id: 'esnek', ad: 'Esnek' },
  { id: 'esnekDegil', ad: 'Esnek değil' },
  { id: 'bilmiyorum', ad: 'Bilmiyorum' },
];
// F0 eşikleri (PLAN_BEDEN2 s4 §4 F0; PANTOLON_REHBERI §3)
export const F0 = {
  gobekFark: 8, gobekPay: 6, // üstte karın ≥ göğüs + 8 → belirleyici max(göğüs, karın − 6)
  pazuOran: 0.36, // gömlek/ceket: pazu > bedenin göğüs üst sınırı × 0,36
  uylukOran: 0.6, // pantolon/jean: uyluk ≥ kalça × 0,6
  uzunBoy: 185, uzunIcBacak: 86, // ceket/gömlek/takım boy ≥ 185; jean boy ≥ 185 ve iç bacak ≥ 86
  belYuksekligi: 8, // pantolon/jean: karın ≥ pantolon beli + 8
};
const UST_GIYIM = ['ust', 'gomlek', 'dis', 'takim'];
const CEKET_GOMLEK = ['gomlek', 'dis', 'takim'];
export const ALT_GIYIM = ['pantolon', 'jean'];
export const NOT = {
  gobekDar: 'Dar kalıp karında gerilir; normal ya da rahat kalıp seç.',
  elastan: 'Elastanlı ise küçüğü de olur.',
  pazu: 'Slim kesim kolda sıkar, regular seç.',
  uyluk: 'Slim ve skinny uylukta sıkar, regular ya da relaxed tapered seç.',
  uzunBoy: 'Long/Lang kalıp varsa onu seç, kol boyunu kontrol et.',
  uzunBacak: 'L34 ya da L36 ara; çoğu mağazada standart boy L32.',
  belYuksekligi: 'Orta ya da yüksek bel ve rahat ön ağ seç; düşük bel oturunca açılır.',
  jeanAcilma: 'Jean giydikçe ~0,5 beden açılır; ilk denemede bel tam otursun, çok bol alma.',
  oturma: 'Oturunca belde kesiyor ya da dizde geriliyorsa daha rahat kalıba geç, bedeni büyütme.',
};

// ---------- Türkçe ekler (tek kaynak: okunus) ----------
// Ek, yazılışa değil okunuşa göre seçilir (koordinatör denetimi 7 ve çapraz inceleme):
// sayılar son kelimelerinin okunuşuyla (40 "kırk" → W40'a, W40'ta; 42 "iki" → W42'ye, W42'de),
// harf bedenler giyim dilindeki okunuşuyla (S "es", M "em", L "el", XL "eksel": hepsi "'e", "'de"),
// markalar EK_OZEL'deki okunuşla (Nike "nayk" → Nike'a, Nike'ta). Parantezli adda ek parantezden önce
// gelir ("XL (54)" → "XL'e (54)"). Kesme işaretli adda ikinci kesme yazılmaz: "Levi's markasında".
const UNLU = 'aeıioöuü';
const SERT = 'fstkçşhp';
const BIRLER = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
// S "es" okunur ama mağaza dilinde ek yumuşak yazılır ("S'de", koordinatörün tablosu); bu yüzden "ez"
export const HARF_OKUNUS = { S: 'ez', M: 'em', L: 'el' };
// Okunuşu yazılışından ayrılan markalar (son hece önemli)
export const EK_OZEL = { 'H&M': 'eyçenem', Nike: 'nayk', ASOS: 'asos', Adidas: 'adidas', Tommy: 'tomi', 'Tommy Hilfiger': 'hilfiger', 'Pull&Bear': 'pulenber', 'Jack & Jones': 'cons',
  Lacoste: 'lakost', 'Calvin Klein': 'klayn', 'Pierre Cardin': 'karden', Cacharel: 'kaşarel', 'Under Armour': 'armır', 'New Balance': 'balans', Lee: 'li', GAP: 'gep', 'Marks & Spencer': 'spensır', 'The North Face': 'feys', Guess: 'ges' };
// Markaların yazıyla sorulunca tanınan öbür adları (sadeleştirilmiş); Mebran ve marka araması ortak kullanır
export const TAKMA_AD = {
  'LC Waikiki': ['lcw', 'lc waikiki', 'lcwaikiki', 'lc vaikiki', 'waikiki', 'lc w', 'elsi'],
  'H&M': ['hm', 'h m', 'hnm', 'h ve m', 'handm', 'h and m'],
  Nike: ['nike', 'nayk', 'naik'],
  Adidas: ['adidas', 'addidas', 'adidass', 'adiddas'],
  Mavi: ['mavi', 'mavi jeans'],
  İpekyol: ['ipekyol', 'ipek yol'], Lacoste: ['lacoste', 'lakost', 'lakoste'], 'Calvin Klein': ['calvin klein', 'calvin', 'kelvin klayn', 'kalvin klein'],
  'Pierre Cardin': ['pierre cardin', 'piyer kardin', 'cardin', 'pier cardin'], Cacharel: ['cacharel', 'kasarel'], 'Under Armour': ['under armour', 'under armor', 'andir armor'],
  'New Balance': ['new balance', 'nev balans', 'niu balans'], 'The North Face': ['north face', 'nort feys', 'northface'], 'Marks & Spencer': ['marks spencer', 'marks and spencer', 'marks ve spencer'],
  Wrangler: ['wrangler', 'rangler'], Lee: ['lee', 'lee jeans'], GAP: ['gap'], Guess: ['guess'],
  'Türkiye genel': ['turkiye genel', 'turk standardi', 'turkiye standardi', 'genel tablo', 'turk tablosu'],
  'EN 13402 (Avrupa standardı)': ['en 13402', 'en13402', 'avrupa standardi', 'avrupa standart'],
};
// Bir sayının okunuşundaki son kelime: 40 → "kırk", 52 → "iki", 100 → "yüz"
export function sayiSonKelime(n) {
  if (n % 10) return BIRLER[n % 10];
  if (n % 100) return ONLAR[(n / 10) % 10];
  if (!n) return BIRLER[0];
  return n % 1000 ? 'yüz' : 'bin';
}
// Adın okunuşu (yalnız son hecesi önemli)
export function okunus(ad) {
  if (EK_OZEL[ad]) return EK_OZEL[ad];
  const sayi = ad.match(/(\d+)$/);
  if (sayi) return sayiSonKelime(+sayi[1]);
  const harf = ad.match(/^\d*X*([SML])$/);
  if (harf) return HARF_OKUNUS[harf[1]];
  return ad.toLocaleLowerCase('tr');
}
// Ortak ek kurucu: tur 'yonelme' ('a/'e, ünlüden sonra 'ya/'ye), 'bulunma' ('da/'de, sert ünsüzden sonra 'ta/'te)
// ya da 'ayrilma' ('dan/'den, sert ünsüzden sonra 'tan/'ten; Z6-F5 kutlama köprüsü "XL'den L'ye")
function ekle(ad, tur) {
  ad = String(ad ?? '').trim();
  if (!ad) return '';
  const p = ad.match(/^(.*?)(\s*\(.*\))$/);
  if (p && p[1]) return ekle(p[1], tur) + p[2];
  if (/['’]/.test(ad)) return `${ad} markası${{ yonelme: 'na', bulunma: 'nda', ayrilma: 'ndan' }[tur]}`;
  const o = okunus(ad);
  const kalin = 'aıou'.includes([...o].reverse().find((c) => UNLU.includes(c)) || 'e');
  const son = o.at(-1);
  if (tur === 'yonelme') return `${ad}'${UNLU.includes(son) ? 'y' : ''}${kalin ? 'a' : 'e'}`;
  return `${ad}'${SERT.includes(son) ? 't' : 'd'}${kalin ? 'a' : 'e'}${tur === 'ayrilma' ? 'n' : ''}`;
}
// Bulunma eki: "Zara'da", "Nike'ta", "H&M'de", "W40'ta", "XL'de"
export const bulunmaEki = (ad) => ekle(ad, 'bulunma');
// Yönelme eki: "W40'a", "W42'ye", "XL'e", "Kiloa'ya"
export const yonelmeEki = (ad) => ekle(ad, 'yonelme');
// Ayrılma eki: "XL'den", "L'den", "W40'tan", "W42'den", "Nike'tan"
export const ayrilmaEki = (ad) => ekle(ad, 'ayrilma');
// Tablonun son bedeninden bir sonraki adı tahmin et (W44 → W46, 60 → 62); kalıp yoksa "XXL+"
export function komsuAd(tablo, yon) {
  const l = tablo.bedenler.map((b) => b.ad);
  const sayiAl = (ad) => ad.match(/^([A-Za-z]*)(\d+)$/);
  const [a, b] = yon > 0 ? [l.at(-2), l.at(-1)] : [l[1], l[0]];
  const ma = a && sayiAl(a), mb = sayiAl(b);
  if (ma && mb && ma[1] === mb[1]) return `${mb[1]}${+mb[2] + (+mb[2] - +ma[2])}`;
  // Harf bedenler: XL → XXL → 3XL → 4XL; aşağıda S → XS → XXS
  const HARF = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const n = b.match(/^(\d)XL$/);
  if (yon > 0 && n) return `${+n[1] + 1}XL`;
  if (yon > 0 && b === 'XXL') return '3XL';
  const h = HARF.indexOf(b);
  if (h >= 0 && HARF[h + yon]) return HARF[h + yon];
  return yon > 0 ? `${b}+` : `${b}−`;
}
export const KALIPLAR = [
  { id: 'dar', ad: 'Dar' },
  { id: 'normal', ad: 'Normal' },
  { id: 'rahat', ad: 'Rahat' },
];
export const ARADA_PAY = 1; // cm: iki bedenin sınırına bu kadar yakınsa "arada"
export const RAHAT_ESIK = 0.7; // rahat kalıpta aralığın üst %30'undaysa bir üst beden
export const TAZE_GUN = 30;
export const GERI_BILDIRIM_CM = 2; // dar/bol geri bildirimi başına kaydırma
export const SAPMA_SINIR = 6;

// Tablodaki bir ölçü sütununu kesintisiz aralıklara çevir. Tek değerli (nominal) tablolarda komşu
// bedenlerin orta noktası sınır olur: LCW 2XL 118, 3XL 126 → 3XL aralığı 122–130.
// `ortaNokta: true` tablolarda aralıklar arasındaki boşluk da orta noktadan bölünür (PANTOLON_REHBERI §2:
// W30 78–81, W32 83–86 → sınır 82); dış kenarlar olduğu gibi kalır.
const ARALIK_BELLEK = new WeakMap(); // aynı tablo ve sütun binlerce kez sorulur (olasılık hesabı)
export function araliklar(tablo, olcu) {
  let b = ARALIK_BELLEK.get(tablo.bedenler);
  if (!b) ARALIK_BELLEK.set(tablo.bedenler, (b = {}));
  const k = `${olcu}|${tablo.ortaNokta ? 1 : 0}`;
  return k in b ? b[k] : (b[k] = aralikHesapla(tablo, olcu));
}
function aralikHesapla(tablo, olcu) {
  const l = tablo.bedenler.map((b) => b[olcu] || null);
  if (!l.some(Boolean)) return null;
  if (tablo.ortaNokta) {
    return l.map((a, i) => {
      if (!a) return null;
      const once = l.slice(0, i).reverse().find(Boolean), sonra = l.slice(i + 1).find(Boolean);
      return [once && once[1] < a[0] ? (once[1] + a[0]) / 2 : a[0], sonra && a[1] < sonra[0] ? (a[1] + sonra[0]) / 2 : a[1]];
    });
  }
  return l.map((a, i) => {
    if (!a) return null;
    let [lo, hi] = a;
    if (lo === hi) {
      const once = l.slice(0, i).reverse().find(Boolean);
      const sonra = l.slice(i + 1).find(Boolean);
      const om = once ? (once[1] + lo) / 2 : null;
      const sm = sonra ? (hi + sonra[0]) / 2 : null;
      const c = lo;
      lo = om ?? (sm != null ? c - (sm - c) : c - 2);
      hi = sm ?? (om != null ? c + (c - om) : c + 2);
    }
    return [lo, hi];
  });
}

// Tek ölçü için beden indeksi: { i, oran 0–1 (aralıktaki yeri), arada: [küçük, büyük] | null, disari: 'kucuk'|'buyuk'|null }
// "Arada": iki bedenin ortak sınırının ±1 cm yakını ya da iki aralık arasındaki boşluk.
export function olcuIndeksi(tablo, olcu, deger) {
  const a = araliklar(tablo, olcu);
  if (!a || deger == null) return null;
  const dolu = a.map((x, i) => ({ lo: x?.[0], hi: x?.[1], i })).filter((x) => x.lo != null);
  const ilk = dolu[0], son = dolu[dolu.length - 1];
  if (deger < ilk.lo - ARADA_PAY) return { i: ilk.i, oran: 0, arada: null, disari: 'kucuk' };
  if (deger > son.hi + ARADA_PAY) return { i: son.i, oran: 1, arada: null, disari: 'buyuk' };
  // F0.2: aralığın dışında ama pay içinde → "arada" (tablonun olmayan komşusuyla), "tamam" değil
  if (deger > son.hi) return { i: son.i, oran: 1, arada: [son.i, null], disari: null, kenar: 'ust' };
  if (deger < ilk.lo) return { i: ilk.i, oran: 0, arada: [null, ilk.i], disari: null, kenar: 'alt' };
  for (let n = 0; n < dolu.length - 1; n++) {
    const x = dolu[n], y = dolu[n + 1];
    // Pay, dar aralıklı (nominal) tablolarda küçülür: en fazla 1 cm, komşu aralıkların en darının %20'si
    const pay = Math.min(ARADA_PAY, 0.2 * Math.min(x.hi - x.lo, y.hi - y.lo));
    if (deger >= Math.min(x.hi, y.lo) - pay && deger <= Math.max(x.hi, y.lo) + pay) return { i: x.i, oran: 1, arada: [x.i, y.i], disari: null };
  }
  const icinde = dolu.find((x) => deger >= x.lo && deger <= x.hi) || dolu.reduce((a, x) => (Math.abs(deger - (x.lo + x.hi) / 2) < Math.abs(deger - (a.lo + a.hi) / 2) ? x : a));
  return { i: icinde.i, oran: icinde.hi > icinde.lo ? (deger - icinde.lo) / (icinde.hi - icinde.lo) : 0.5, arada: null, disari: null };
}

const SAYI = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }); // bir kez kurulur: hesap yüzlerce kez çağırır
const fmt = (x) => SAYI.format(Math.round(x * 10) / 10);
const aralikYaz = ([lo, hi]) => (lo === hi ? `${fmt(lo)} cm` : `${fmt(lo)}–${fmt(hi)} cm`);

// Ana öneri. olcu: { gogus, bel, karin, kalca, boyun, pantolonBel, icBacak, boy, pazu, uyluk } (cm).
// secenek: { kalip, sapma, yas, kumas: 'esnek' | 'esnekDegil' | 'bilmiyorum' }
export function bedenOner(tablo, olcu, { kalip = 'normal', sapma = 0, yas = null, kumas = 'bilmiyorum' } = {}) {
  const tur = turBul(tablo.tur);
  const v = (m) => (olcu[m] != null ? olcu[m] + sapma : null);
  // F0.1 göbek kuralı: üst giyimde karın (yoksa bel) ≥ göğüs + 8 → belirleyici max(göğüs, karın − 6)
  const karinD = olcu.karin ?? olcu.bel;
  const gobek = UST_GIYIM.includes(tablo.tur) && olcu.gogus != null && karinD != null && karinD >= olcu.gogus + F0.gobekFark
    ? { fark: karinD - olcu.gogus, deger: Math.max(olcu.gogus, karinD - F0.gobekPay) } : null;
  const birincil = birincilOlculer(tablo);
  // Pantolon ve jean pantolon beliyle önerilir (denetim 7): doğal bel pantolon belinden genelde büyüktür, yerine
  // kullanılırsa kilolu yeni kullanıcıya her markada "yok" çıkar. Pantolon beli birincil ölçüyse ve yoksa ölçüm
  // çağrısı döner. Kalça tablolarında (Nike, Adidas: birincil ['kalca']) kalça yedek değil asıl ölçüdür; öneri sürer.
  if (ALT_GIYIM.includes(tablo.tur) && olcu.pantolonBel == null && birincil.includes('pantolonBel')) return { durum: 'olcuYok', eksik: ['pantolonBel'] };
  const deger = (m) => (m === 'gogus' && gobek ? gobek.deger + sapma : v(m));
  const kullan = birincil.filter((m) => deger(m) != null && araliklar(tablo, tabloSutunu(tablo, m)));
  if (!kullan.length) return { durum: 'olcuYok', eksik: birincil.filter((m) => deger(m) == null) };
  const sonuc = kullan.map((m) => ({ m, deger: deger(m), ...olcuIndeksi(tablo, tabloSutunu(tablo, m), deger(m)) }));
  if (sonuc.some((x) => x.disari === 'buyuk')) {
    const x = sonuc.find((s) => s.disari === 'buyuk');
    const a = araliklar(tablo, tabloSutunu(tablo, x.m)).filter(Boolean).pop();
    const enBuyuk = tablo.bedenler.at(-1).ad;
    const aciklama = gobek && x.m === 'gogus'
      ? `${tablo.standart || !tablo.marka ? 'Bu tabloda' : bulunmaEki(tablo.marka)} karnına uyan beden yok, en büyük ${enBuyuk}`
      : `${OLCU_IYELIK[x.m]} ${fmt(x.deger)} cm; en büyük beden ${enBuyuk} (${aralikYaz(a)})`;
    return { durum: 'yok', yon: 'buyuk', olcu: x.m, deger: x.deger, enBuyuk: { ad: enBuyuk, aralik: a }, gobek, aciklama };
  }
  if (sonuc.every((x) => x.disari === 'kucuk')) {
    const x = sonuc[0];
    return { durum: 'yok', yon: 'kucuk', olcu: x.m, deger: x.deger, aciklama: `${OLCU_IYELIK[x.m]} ${fmt(x.deger)} cm; en küçük beden ${tablo.bedenler[0].ad}` };
  }
  // Belirleyici ölçü: en büyük bedeni isteyen
  const bel = sonuc.reduce((a, b) => (b.i > a.i || (b.i === a.i && b.arada && !a.arada) ? b : a));
  const sut = tabloSutunu(tablo, bel.m);
  const ar = araliklar(tablo, sut);
  const notlar = [];
  let i = bel.i;
  let arada = null;
  if (bel.arada) {
    const [k, b] = bel.arada;
    // Tablonun dışındaki komşu (kenar) adıyla anılır ama önerilmez: yalnız var olan beden seçilebilir
    arada = { kucuk: k != null ? tablo.bedenler[k].ad : komsuAd(tablo, -1), buyuk: b != null ? tablo.bedenler[b].ad : komsuAd(tablo, 1) };
    if (k == null || b == null) arada.yok = k == null ? 'kucuk' : 'buyuk'; // tabloda olmayan komşu
    // F0.3 kumaş: esnek → küçük, esnek değil → büyük, bilmiyorum → kalıba göre (dar → küçük, değilse büyük + elastan notu)
    const kucukSec = kumas === 'esnek' || (kumas === 'bilmiyorum' && kalip === 'dar');
    i = b == null ? k : k == null ? b : kucukSec ? k : b;
    if (k != null && b != null && i === b && kumas === 'bilmiyorum') notlar.push(NOT.elastan);
    // F0.8 jean açılma payı
    if (tablo.tur === 'jean' && kumas === 'esnekDegil') notlar.push(NOT.jeanAcilma);
    if (arada.yok === 'buyuk') notlar.push(`${tablo.standart || !tablo.marka ? 'Bu tabloda' : bulunmaEki(tablo.marka)} ${arada.buyuk} yok; ${arada.kucuk} sınırındasın, esnek kumaş seç ya da ${arada.buyuk} olan markaya bak.`);
    if (arada.yok === 'kucuk') notlar.push(`${arada.buyuk} en küçük beden; sınırındasın, biraz bol gelebilir.`);
  } else if (kalip === 'rahat' && bel.oran >= RAHAT_ESIK && i < tablo.bedenler.length - 1) i += 1;
  const a = ar[i];
  // F0.2: açıklamadaki aralık ölçüyle çelişmez; "arada"da iki beden birlikte yazılır
  const iyelik = `${OLCU_IYELIK[bel.m]} ${fmt(bel.deger)} cm`;
  let aciklama;
  if (arada) {
    const [k, b] = bel.arada;
    aciklama = `${iyelik}, ${arada.kucuk}${k != null ? ` (${aralikYaz(ar[k])})` : ''} ile ${arada.buyuk}${b != null ? ` (${aralikYaz(ar[b])})` : ''} arasında`;
  } else aciklama = `${iyelik}, ${tablo.bedenler[i].ad} aralığında: ${aralikYaz(a)}`;
  if (gobek && bel.m === 'gogus') {
    aciklama = `Göbeğin göğsünden ${fmt(gobek.fark)} cm geniş; karında gerilmesin diye bu beden`;
    if (kalip === 'dar') notlar.push(NOT.gobekDar);
  }
  // İkincil ölçüler: başka beden gösteriyorsa not düş
  for (const m of [...tur.ikincil, ...tur.birincil.filter((x) => !birincil.includes(x))]) {
    const d = deger(m);
    const sutM = tabloSutunu(tablo, m);
    if (d == null || !araliklar(tablo, sutM)) continue;
    const x = olcuIndeksi(tablo, sutM, d);
    if (x?.disari === 'buyuk' || (x && x.i > i)) notlar.push(`${buyukBas(OLCU_AD[m])} ölçün (${fmt(d)} cm) daha büyük bedeni gösteriyor; ${m === 'icBacak' ? 'paça boyunu kontrol et' : `${OLCU_DE[m]} dar gelebilir`}.`);
  }
  // F0.4 pazu (gömlek, ceket): bedenin göğüs üst sınırının %36'sından büyükse
  const gAr = CEKET_GOMLEK.includes(tablo.tur) && olcu.pazu != null ? araliklar(tablo, 'gogus')?.[i] : null;
  if (gAr && olcu.pazu > gAr[1] * F0.pazuOran) notlar.push(NOT.pazu);
  // F0.5 uyluk, F0.7 bel yüksekliği (pantolon, jean)
  if (ALT_GIYIM.includes(tablo.tur)) {
    if (olcu.uyluk != null && olcu.kalca != null && olcu.uyluk >= olcu.kalca * F0.uylukOran) notlar.push(NOT.uyluk);
    if (olcu.karin != null && olcu.pantolonBel != null && olcu.karin >= olcu.pantolonBel + F0.belYuksekligi) notlar.push(NOT.belYuksekligi);
  }
  // F0.6 uzun boy
  if (olcu.boy != null && olcu.boy >= F0.uzunBoy) {
    if (CEKET_GOMLEK.includes(tablo.tur)) notlar.push(NOT.uzunBoy);
    if (tablo.tur === 'jean' && olcu.icBacak != null && olcu.icBacak >= F0.uzunIcBacak) notlar.push(NOT.uzunBacak);
  }
  // Jean boyu (L): iç bacak ölçüsü varsa
  let uzunluk = null;
  if (tablo.boylar && olcu.icBacak != null) {
    const ib = olcu.icBacak;
    uzunluk = tablo.boylar.reduce((en, x) => (Math.abs((x.icBacak[0] + x.icBacak[1]) / 2 - ib) < Math.abs((en.icBacak[0] + en.icBacak[1]) / 2 - ib) ? x : en)).ad;
  }
  // Güven: doğrulanmış tablo, taze ölçü (≤30 gün) ve "arada" olmamak birer puan
  const puan = (tablo.dogrulandi ? 1 : 0) + (yas == null || yas <= TAZE_GUN ? 1 : 0) + (arada ? 0 : 1);
  const guven = puan === 3 ? 'yuksek' : puan === 2 ? 'orta' : 'dusuk';
  return {
    durum: arada ? 'arada' : 'tamam', i, beden: tablo.bedenler[i].ad, arada, olcu: bel.m, deger: bel.deger, aralik: a,
    aciklama, guven, notlar, sapma, uzunluk, gobek, kumas,
    // Koordinatör kararları 9: kalça tablosu pantolon beli olmadan kalçadan önerdi (ekranda "kesinleşir" satırı)
    kalcayaGore: ALT_GIYIM.includes(tablo.tur) && !kadinAlt(tablo) && olcu.pantolonBel == null,
  };
}

// Tablodaki sütun adı: pantolonda "bel" sütunu pantolon belidir.
export function tabloSutunu(tablo, m) {
  if (m === 'pantolonBel') return ['pantolon', 'jean'].includes(tablo.tur) && !kadinAlt(tablo) ? 'bel' : null;
  return m;
}

// Bir alt bedene kalan: alt bedenin sütunlarındaki üst sınıra göre (ör. "XL'e göğüs 6 cm, bel 15 cm")
export function birAltBeden(tablo, olcu, i, { sapma = 0 } = {}) {
  if (i <= 0) return null;
  const alt = tablo.bedenler[i - 1];
  const kalan = [];
  for (const m of ['gogus', 'bel', 'kalca', 'boyun', 'pantolonBel']) {
    // Pantolon ve jean tablolarında "bel" sütunu pantolon belidir: vücut beli onunla kıyaslanmaz
    if (m === 'bel' && ALT_GIYIM.includes(tablo.tur) && !kadinAlt(tablo)) continue;
    const sut = tabloSutunu(tablo, m);
    if (!sut || !alt[sut]) continue;
    const d = olcu[m];
    if (d == null) continue;
    const a = araliklar(tablo, sut)[i - 1];
    if (!a) continue;
    const fark = Math.round((d + sapma - a[1]) * 10) / 10;
    if (fark > 0) kalan.push({ m, cm: fark });
  }
  return { beden: alt.ad, kalan };
}

// Geri bildirimden marka+tür sapması (cm). "dar" gelen beden → vücudu daha büyük say (+), "bol" → (−).
export function sapmaHesapla(geribildirim = [], marka, tur) {
  const l = geribildirim.filter((g) => g.marka === marka && g.tur === tur);
  const t = l.reduce((a, g) => a + (g.his === 'dar' ? GERI_BILDIRIM_CM : g.his === 'bol' ? -GERI_BILDIRIM_CM : 0), 0);
  return Math.max(-SAPMA_SINIR, Math.min(SAPMA_SINIR, t));
}

// Ölçüler ne kadar eski? (gün). Birincil ölçülerin en eskisi.
export function olcuYasi(tarihler, tur, bugun, cins = 'e') {
  const g = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const l = turBirincil(tur, cins).map((m) => tarihler[m]).filter(Boolean);
  return l.length ? Math.max(...l.map((t) => g(t, bugun))) : null;
}

// Bu ürün türünde bedeni olan markalar (en ortada olan önce)
export function alternatifler(tablolar, tur, olcu, cins, haric = null) {
  // Standart tablolar (EN 13402, Türkiye genel) mağaza değildir: "şu markalarda var" listesine girmez
  return tablolar.filter((t) => t.tur === tur && t.cins === cins && t.marka !== haric && !t.standart)
    .map((t) => ({ t, o: bedenOner(t, olcu) }))
    .filter((x) => x.o.durum === 'tamam' || x.o.durum === 'arada')
    .sort((a, b) => Math.abs((a.o.deger - (a.o.aralik[0] + a.o.aralik[1]) / 2)) - Math.abs((b.o.deger - (b.o.aralik[0] + b.o.aralik[1]) / 2)));
}

// Tarih sırasıyla ölçü geçmişinden bir marka+türdeki beden (ileriye taşınan son ölçülerle).
export function bedenGecmisi(tablo, olcumler, { profilBoy = null, hepsi = false } = {}) {
  const birikim = {};
  const sonuc = [];
  for (const o of [...olcumler].sort((a, b) => a.t.localeCompare(b.t))) {
    Object.assign(birikim, Object.fromEntries(Object.entries(o).filter(([k, v]) => k !== 't' && v != null)));
    const r = bedenOner(tablo, { ...birikim, boy: profilBoy });
    if (r.durum === 'tamam' || r.durum === 'arada') {
      if (hepsi || !sonuc.length || sonuc.at(-1).i !== r.i) sonuc.push({ t: o.t, i: r.i, beden: r.beden });
    } else if (r.durum === 'yok' && r.yon === 'buyuk' && (!sonuc.length || sonuc.at(-1).i !== tablo.bedenler.length)) {
      sonuc.push({ t: o.t, i: tablo.bedenler.length, beden: `${tablo.bedenler.at(-1).ad}+` });
    }
  }
  return sonuc;
}
