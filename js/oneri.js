// Akıllı öneriler: günün verisine bakıp kısa, uygulanabilir tavsiyeler üretir.
import { FOODS, PISMEMIS } from './foods.js';
import { store, anahtar, gunOku, gunEkle, gunFarki } from './store.js';
import { plan, gunToplam, suHedefi, haftalikHiz, hareketKcal, sonOlcumler, trend, gunHedefi, SU_AYAR, proteinOnerisiKapali } from './calc.js';
import { sayi, ondalik, sade } from './ui.js';
import { gorevKonulari, sadeceKayit } from './program.js';
import { tansiyonUyari, kisaUyku, formZamani, veri as saglikVeri } from './saglik.js';
import { plato, aclikUyarisi } from './koc.js';
import { ramazanSuOrani, ramazanAyar } from './mod.js';
import { ramazanMi } from './store.js';

// Bir besin hangi öğüne yakışır? Kahvaltıda balık ya da et yemeği, akşamda mısır gevreği önerilmez.
const KAHVALTI_TAHIL_DEGIL = /pilav|makarna|eriste|manti|kuskus|kinoa|bulgur|pirinc/;
const KAHVALTI_ET = /sucuk|pastirma|hindi fume|salam|sosis/;
const ANA_OGUN_DEGIL = /yulaf|gevregi|granola|recel|bal$|pekmez|kremasi|kaymak|krep|pisi|acma|pogaca/;
// Sadeleşmiş ad besin başına bir kez hesaplanır: öneriler her yemek eklemede bütün katalogda yeniden çalışıyor, Öğünler
// çiziminin yarısından çoğu burada geçiyordu. Ad değişirse (kullanıcının kendi besini) yeniden hesaplanır.
const adBellek = new WeakMap();
function sadeAd(b) {
  const v = adBellek.get(b);
  if (v && v.ham === b.ad) return v.ad;
  const ad = sade(b.ad);
  adBellek.set(b, { ham: b.ad, ad });
  return ad;
}
export function ogunUygun(b, ogun) {
  const ad = sadeAd(b);
  const k = b.kat;
  if (ogun === 'kahvalti') {
    if (['Kahvaltılık', 'Meyve'].includes(k)) return true;
    if (k === 'Süt Ürünleri') return !/cacik|haydari|krema/.test(ad);
    if (k === 'Ekmek & Tahıl') return !KAHVALTI_TAHIL_DEGIL.test(ad);
    if (k === 'Et, Tavuk & Balık') return KAHVALTI_ET.test(ad);
    if (k === 'Sebze') return /domates|salatalik|biber|roka|marul|avokado|ispanak \(cig\)/.test(ad);
    if (k === 'Kuruyemiş & Atıştırmalık') return /ceviz|badem|findik/.test(ad);
    return false;
  }
  if (ogun === 'ara') {
    if (['Meyve', 'Kuruyemiş & Atıştırmalık'].includes(k)) return true;
    if (k === 'Süt Ürünleri') return /yogurt|kefir|ayran|sut/.test(ad);
    if (k === 'Sebze') return /havuc|salatalik|domates/.test(ad);
    if (k === 'Kahvaltılık') return /haslanmis yumurta|lor/.test(ad);
    return false;
  }
  // öğle / akşam
  if (['Et, Tavuk & Balık', 'Ev Yemekleri', 'Baklagil', 'Çorbalar', 'Sebze'].includes(k)) return !KAHVALTI_ET.test(ad);
  if (k === 'Ekmek & Tahıl') return !ANA_OGUN_DEGIL.test(ad);
  if (k === 'Süt Ürünleri') return /yogurt|ayran|cacik|haydari|kefir/.test(ad);
  return false;
}
const HARIC = /kızart|cips|kola(?! zero)|bira|rakı|şarap|şurup|baklava|künefe|lokum|çikolata|gofret|kek|kurabiye|helva|dondurma|mayonez|ketçap|tereyağı|yağ$|şeker$/i;

// Gün içinde sabit kalsın, günden güne değişsin diye basit tohumlu karıştırma.
function tohum(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

// Y6: dışarıda yemek günü (calc.disaridaGunu) kahvaltı ve öğle önerileri protein ağırlıklı (protein açığı gibi ağırlık);
// böbrek nedeniyle protein önerisi kapalıysa (proteinOnerisiKapali) bu ağırlık da yok.
export function yemekOnerileri({ kalan, proteinAcik, ogun, adet = 6, tarih = anahtar(), disarida = false }) {
  if (kalan < 80) return [];
  const proteinAgir = proteinAcik || (disarida && (ogun === 'kahvalti' || ogun === 'ogle'));
  const rnd = tohum(tarih + ogun);
  const ust = Math.min(kalan, ogun === 'ara' ? 300 : 750);
  const adaylar = [];
  for (const b of FOODS) {
    if (PISMEMIS.has(b.id) || !ogunUygun(b, ogun) || HARIC.test(b.ad) || b.k < 15) continue;
    const [porAd, g] = b.por?.[0] || ['100 g', 100];
    const kcal = (b.k * g) / 100;
    if (kcal < 50 || kcal > ust) continue;
    const proteinYog = (b.p * 4) / Math.max(b.k, 1); // protein kalorisi oranı
    const lifYog = (b.l || 0) / Math.max(b.k, 1) * 100;
    let puan = proteinYog * (proteinOnerisiKapali() ? 0 : proteinAgir ? 3 : 1.5) + lifYog * 0.08 + (b.k <= 120 ? 0.25 : b.k <= 250 ? 0.1 : -0.1) + rnd() * 0.35;
    adaylar.push({ b, porAd, g, kcal: Math.round(kcal), protein: Math.round((b.p * g) / 100), puan });
  }
  adaylar.sort((a, b) => b.puan - a.puan);
  const secim = [];
  const katSay = {};
  for (const a of adaylar) {
    if ((katSay[a.b.kat] || 0) >= 2) continue;
    katSay[a.b.kat] = (katSay[a.b.kat] || 0) + 1;
    secim.push(a);
    if (secim.length >= adet) break;
  }
  return secim;
}

// Günün durumuna göre öneri kartları (en önemli olan önce).
export function gunOnerileri(tarih = anahtar()) {
  const s = store.get();
  const p = s.profil;
  const pl = plan(p);
  const t = gunToplam(tarih);
  const g = gunOku(tarih);
  const bugunMu = tarih === anahtar();
  const saat = bugunMu ? new Date().getHours() + new Date().getMinutes() / 60 : 23.5;
  const liste = [];
  const ekle = (o) => liste.push(o);

  const hedefK = gunHedefi(tarih, pl);
  const kalan = hedefK - t.k;
  const gunOrani = Math.min(1, Math.max(0, (saat - 7) / 15)); // 07:00–22:00

  // Kalori (1. hafta öğrenme haftası: hedef yok, uyarı yok)
  // Sıra 0: kayıt modunda (hamilelik / emzirme) de hedef karşılaştırması yok
  const ogrenme = sadeceKayit(tarih);
  if (!ogrenme && t.k > hedefK * 1.08) {
    const k = kotuGun(t.k - hedefK, p);
    ekle({ konu: 'kalori', tur: 'uyari', ikon: 'alev', baslik: k.baslik, metin: k.metin, puan: 90 });
  } else if (!ogrenme && bugunMu && saat >= 17 && kalan > 600 && t.kayit > 0) {
    ekle({ konu: 'kalori', tur: 'bilgi', ikon: 'ogun', baslik: `Akşam için ${sayi(kalan)} kcal alanın var`, metin: 'Çok düşük kalori kas kaybına ve ertesi gün aşırı açlığa yol açar. Proteinli, doyurucu bir akşam yemeği planla.', eylem: { ad: 'Öneri göster', rota: 'ogunler?oneri=aksam' }, puan: 60 });
  }

  // Koçluk: plato ve aşırı açlık
  if (bugunMu && plato(tarih)) ekle({ konu: 'plato', tur: 'bilgi', ikon: 'terazi', baslik: 'Tartı 2 haftadır yerinde', metin: 'Plato normaldir. İlerleme sekmesinde beş maddelik kontrol listesi ve harcamanı yeniden hesaplama seni bekliyor.', eylem: { ad: 'Kontrol listesi', rota: 'ilerleme' }, puan: 65 });
  if (bugunMu && aclikUyarisi(tarih)) ekle({ konu: 'aclik', tur: 'bilgi', ikon: 'ogun', baslik: 'Açlığın 8 ve üstüne çıkıyor', metin: 'Çok acıkmadan bir ara öğün planla: yoğurt, meyve, bir avuç leblebi. Aşırı açlık porsiyonu büyütür ve akşam atıştırmasına yol açar.', puan: 55 });

  // Protein
  const proteinBeklenen = pl.protein * Math.max(0.35, gunOrani);
  if (t.kayit > 0 && t.p < proteinBeklenen * 0.7 && !proteinOnerisiKapali()) {
    ekle({ konu: 'protein', tur: 'bilgi', ikon: 'kalp', baslik: `Protein geride: ${sayi(t.p)} / ${pl.protein} g`, metin: 'Sıradaki öğüne yumurta, tavuk, balık, süzme yoğurt, lor ya da baklagil ekle. 100 g tavuk göğsü ~30 g, 200 g süzme yoğurt ~20 g protein.', puan: 70 });
  }

  // Su: beklenen miktar günün 07:00–22:00 arasına yayılır; kurulum günü, kurulumdan önceki saatler sayılmaz.
  // Tek seferde asla 500 ml'den fazlası önerilmez.
  const suHedef = suHedefi(p, g);
  let suBasla = 7;
  if (tarih === p.baslangicTarih && p.kurulumZaman) {
    const kz = new Date(p.kurulumZaman);
    suBasla = Math.max(7, kz.getHours() + kz.getMinutes() / 60);
  }
  const ramazan = ramazanMi(tarih);
  // Ramazan: su iftardan sahura içilir; oruç saatlerinde su uyarısı yok.
  const suOrani = ramazan ? (ramazanSuOrani(saat) ?? 0) : suBasla >= 22 ? 0 : Math.min(1, Math.max(0, (saat - suBasla) / (22 - suBasla)));
  const suBeklenen = suHedef * suOrani;
  const bardak = Math.min(p.bardak || 250, SU_AYAR.tekSeferde);
  if (bugunMu && suBeklenen >= 500 && t.su < suBeklenen - 500) {
    const geride = suBeklenen - t.su;
    const saatKalan = Math.max(1, (ramazan ? 24 : 22) - saat);
    const saatlik = Math.min(SU_AYAR.tekSeferde, Math.ceil((suHedef - t.su) / saatKalan / 50) * 50);
    ekle({ konu: 'su', tur: 'su', ikon: 'damla', baslik: 'Su biraz geride', metin: `Bu saate kadar ~${ondalik(suBeklenen / 1000)} L içmiş olman iyi olurdu, ${ondalik(t.su / 1000)} L içtin. Hepsini birden içme: şimdi bir bardak (${sayi(bardak)} ml), sonra saat başı ${saatlik > bardak ? `~${sayi(saatlik)} ml` : 'bir bardak'}.${ramazan ? ` Kalanını sahurda (${ramazanAyar().sahur} öncesi) iç.` : geride > 1500 ? ' Bugün yetişmezse sorun değil; yarın sabahtan başla.' : ''}`, eylem: { ad: `+${sayi(bardak)} ml`, su: bardak }, puan: 65 });
  } else if (t.su >= suHedef && suHedef > 0) {
    ekle({ konu: 'su', tur: 'basari', ikon: 'damla', baslik: 'Su hedefi tamam', metin: `${ondalik(t.su / 1000)} L. Böbreklerin ve cildin teşekkür ediyor.`, puan: 10 });
  }

  // Lif ve sodyum
  if (saat >= 18 && t.kayit >= 3 && t.l < pl.lif * 0.5) {
    ekle({ tur: 'bilgi', ikon: 'ogun', baslik: `Lif az: ${sayi(t.l)} g`, metin: 'Akşam yemeğine bir kase salata ya da sebze yemeği ekle. Lif tokluğu uzatır ve kan şekerini dengeler.', puan: 40 });
  }
  // Sodyum: hedef aşılınca Bugün > Kalori kartında tek satır not (en tuzlu iki kalemle); burada ayrıca uyarı yok.

  // Tartı
  const sonTarti = s.tarti[s.tarti.length - 1];
  const tartiGun = sonTarti ? gunFarki(sonTarti.t, anahtar()) : 99;
  if (bugunMu && tartiGun >= 3) {
    ekle({ konu: 'tarti', tur: 'bilgi', ikon: 'terazi', baslik: tartiGun >= 99 ? 'İlk tartını gir' : `${tartiGun} gündür tartılmadın`, metin: ramazanMi(tarih) ? 'Ramazanda iftardan önce, her gün aynı saatte tartıl. Sahurdan önceki tartı su yüzünden yanıltır. Trend' : 'Sabah tuvaletten sonra, aç karnına ve aynı kıyafetle tartıl. Trend ne kadar çok veriyle beslenirse o kadar isabetli olur.', eylem: { ad: 'Tartı gir', rota: 'ilerleme?tarti=1' }, puan: 55 });
  }

  // Ölçü
  const { tarih: olcTarih } = sonOlcumler();
  const sonOlcu = Object.values(olcTarih).sort().pop();
  const olcuGun = sonOlcu ? gunFarki(sonOlcu, anahtar()) : 99;
  if (bugunMu && olcuGun >= 14) {
    ekle({ konu: 'olcu', tur: 'bilgi', ikon: 'mezura', baslik: sonOlcu ? 'Ölçü günü' : 'Ölçülerini kaydet', metin: sonOlcu ? `Son ölçünün üzerinden ${olcuGun} gün geçti. Bel ve karın ölçün tartının göremediği ilerlemeyi gösterir.` : 'Mankene dokun, her bölgenin nasıl ölçüleceğini gösteren kartla ölçülerini gir. Başlangıç ölçüsü en değerli olanıdır.', eylem: { ad: 'Mankeni aç', rota: 'vucut' }, puan: 50 });
  }

  // Hareket
  if (bugunMu && saat >= 16 && !(g?.hareket?.length) && !(g?.adim > 0)) {
    ekle({ konu: 'hareket', tur: 'bilgi', ikon: 'adim', baslik: 'Bugün kısa bir yürüyüş?', metin: `30 dakika tempolu yürüyüş senin kilonda ~${sayi(hareketKcal(4.3, 30, p.kilo))} kcal yakar, eklemleri yormaz ve iştahı dengeler.`, eylem: { ad: 'Hareket ekle', hareket: true }, puan: 30 });
  }

  // Trend
  const hiz = haftalikHiz(21);
  if (hiz != null && s.tarti.length >= 6 && !pl.kayit) { // Sıra 0: kayıt modunda kilo hızı yorumlanmaz
    const beklenen = -(p.kilo * p.hiz) / 100;
    if (hiz > -0.1 && p.hedefKilo < p.kilo) {
      const { son, ilk } = sonOlcumler();
      const belAzaldi = son.bel && ilk.bel && son.bel < ilk.bel - 1;
      const neden = p.neden ? ` Unutma: “${p.neden}”` : '';
      ekle({ konu: 'trend', tur: 'bilgi', ikon: 'ilerleme', baslik: 'Trend yatay seyrediyor', metin: (belAzaldi ? `Tartı durdu ama belin ${ondalik(ilk.bel - son.bel)} cm inceldi; bu genelde kas ve su değişimidir, devam et.` : 'Son 3 haftada trend değişmedi. Kayıtları eksiksiz tut; Kiloa gerçek harcamanı hesaplayıp hedefini güncelleyecek. Porsiyonları tartmak çoğu zaman farkı ortaya çıkarır.') + neden, puan: 35 });
    } else if (hiz < beklenen * 1.6 && hiz < -1.2) {
      ekle({ tur: 'uyari', ikon: 'ilerleme', baslik: 'Çok hızlı gidiyorsun', metin: `Haftada ${ondalik(-hiz)} kg kayıp planlanandan hızlı. Kas kaybını önlemek için biraz daha ye ve proteini aksatma.`, puan: 50 });
    } else if (hiz < -0.1) {
      ekle({ tur: 'basari', ikon: 'ilerleme', baslik: `Haftada ${ondalik(-hiz)} kg iniyorsun`, metin: 'Trend doğru yönde. Tutarlılık mükemmellikten daha önemli.', puan: 15 });
    }
  }

  // Sağlık: tansiyon uyarısı, kısa uyku, aylık form testi
  const tu = bugunMu ? tansiyonUyari(s) : null;
  if (tu) ekle({ konu: 'tansiyon', tur: 'uyari', ikon: 'kalp', baslik: tu.acil ? 'Tansiyonun çok yüksek' : 'Tansiyon için doktora görün', metin: tu.metin, eylem: { ad: 'Tansiyon geçmişi', rota: 'vucut?saglik=tansiyon' }, puan: tu.acil ? 100 : 85 });
  if (bugunMu && kisaUyku(s)) ekle({ konu: 'uyku', tur: 'bilgi', ikon: 'saat', baslik: 'Üç gecedir 6 saatin altında uyuyorsun', metin: 'Az uyku açlık hormonunu artırır, tokluk hormonunu azaltır. Bu gece 30 dakika erken yat; yatmadan bir saat önce ekranı bırak.', puan: 45 });
  const fz = formZamani(s);
  if (bugunMu && !fz.ilk && fz.gun === 0) ekle({ konu: 'form', tur: 'bilgi', ikon: 'adim', baslik: 'Bu ayın form testi zamanı', metin: '5 dakika: 30 sn otur ve kalk, 1 km yürüyüş süresi, merdiven, pantolon bedeni. İlk testinle karşılaştırılır.', eylem: { ad: 'Teste başla', rota: 'vucut?saglik=form' }, puan: 25 });

  // Görev kartında zaten olan konuyu tekrar etme.
  const gorev = gorevKonulari(tarih);
  return liste.filter((o) => !gorev.has(o.konu)).sort((a, b) => b.puan - a.puan);
}

// Hedef aşımında yargısız mesaj: fazlanın yağ karşılığı, telafi için aç kalmama, kişinin kendi nedeni.
export function kotuGun(fazla, p = store.get().profil) {
  const yagG = Math.round(fazla / 7.7);
  return {
    baslik: `Bugün hedefin ${sayi(fazla)} kcal üstünde`,
    metin: `Bu yaklaşık ${sayi(yagG)} g yağ demek; bir haftalık ilerlemenin küçük bir parçası. Yarın normal planına dön, telafi için aç kalma: aç kalmak bir sonraki aşırı yemeği hazırlar. Kaydı yazman bile başarı.${p.neden ? ` Hatırla: “${p.neden}”` : ''}`,
  };
}
