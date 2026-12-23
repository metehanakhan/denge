// Mebran anlatsın (docs/tasarim/MEBRAN_ANLAT.md): konu kaydı. Her konu bir kartın sayısını kişinin kendi verisiyle bir,
// iki ya da üç kısa cümlede anlatır. Yeni hesap yok: sayılar kartların okuduğu işlevlerden gelir (calc.js, beslenmeKalite.js,
// uykuTarti.js, ilerlemeSekme.js), böylece balon ile kart aynı sayıyı söyler. Veri yoksa ne yazınca ne görüneceği söylenir.
// Dil: "sen", kısa cümle; suçlayan söz, uzun tire ve emoji yok; tırnaktan sonra ek yok; kilo değerleri ondalikSabit ile.
// Kayıt modunda (hamilelik, emzirme; calc.js kayitModu) kilo verme, hedef kilo, kalori hedefi ve açık dili yok.
// Modül tembel gelir (js/mebraAnlat.js); başlıklar ve düğme orada, ilk yük artmasın.
import { store, gunEkle, gunOku } from './store.js';
import { plan, gunHedefi, hareketEki, gunToplam, suHedefi, adimHedefi, kiloOzeti, KILO_ILK_HAFTA, tahmin, trend, kayitModu, kiloVermeEngeli,
  ogrenmeHaftasi, uyarlanabilirTdee, tdeeFormul, seriDurumu, sonrakiOlcuGunu, proteinOnerisiKapali } from './calc.js';
import { beslenmeKalitesi, tabakOnerisi, cesitlilikOnerisi, KALITE, GRUPLAR } from './beslenmeKalite.js';
import { uykuTartiVerisi, uykuTartiOnerisi, UYKU_TARTI } from './uykuTarti.js';
import { UYKU_BANDI, tansiyonUyari } from './saglik.js';
import { buHaftaVerisi } from './ilerlemeSekme.js';
import { rozetDurumu } from './rozet.js';
import { BASLIK } from './mebraAnlat.js';
import { sayi, ondalik, ondalikSabit, tarihYaz } from './ui.js';

const kg = (x) => `${ondalikSabit(Math.round(x * 10) / 10)} kg`;
const cm = (x) => `${ondalikSabit(Math.round(x * 10) / 10)} cm`;
const kcal = (x) => `${sayi(x)} kcal`;
const litre = (ml) => `${ondalik(ml / 1000)} L`; // su kartıyla aynı yazım
const onda = (x) => Math.round(x * 10) / 10;
// "Bugün" ya da başka bir güne bakılıyorsa "O gün" (Bugün ekranında tarih geriye alınabilir)
const gunAd = (bugun, gun) => (gun === bugun ? 'Bugün' : 'O gün');
const ort = (l) => (l.length ? l.reduce((t, x) => t + x, 0) / l.length : null);
const DOKTOR = 'Ne kadar yiyeceğini doktorunla belirle.';

const metinler = {
  'kalan-kalori': (s, bugun, gun) => {
    const p = s.profil, pl = plan(p), t = gunToplam(gun), ad = gunAd(bugun, gun);
    if (kayitModu(p)) return t.kayit ? [`${ad} ${kcal(t.k)} yazdın.`, 'Bu sayı yediklerinin toplamı, bir sınır değil.', DOKTOR]
      : [`${ad} için henüz öğün yok.`, 'Yazdıkça yediklerinin toplamı burada birikir.', DOKTOR];
    if (ogrenmeHaftasi(gun, s)) return [t.kayit ? `${ad} ${kcal(t.k)} yazdın.` : 'Öğünlerini yazdıkça toplamı burada birikir.', 'İlk hafta yalnız yazıyoruz, sınır yok.', 'Günlük hedefin ikinci haftada başlıyor.'];
    const hedef = gunHedefi(gun, pl), kalan = Math.round(hedef) - Math.round(t.k), ek = hareketEki(gun, pl).kcal;
    const nereden = ek ? `Hedefin ${kcal(hedef)}; ${sayi(ek)} kadarı hareket payın. Yaktığının yalnız bir kısmını eklerim, tahminler çoğu zaman yüksek çıkar.` : `Hedefin ${kcal(hedef)}; tartıların geldikçe onu güncel tutuyorum.`;
    if (!t.kayit) return [`${ad} için henüz öğün yok, günün tamamı duruyor.`, nereden, 'İlk öğününü yazınca kalanı burada görürsün.'];
    if (kalan < 0) return [`${ad} hedefinin ${kcal(-kalan)} üstündesin.`, 'Tek gün tabloyu değiştirmez.', 'Sonraki öğünde her zamanki düzenine dön, aç kalma.'];
    return [`${ad} ${kcal(t.k)} yedin, ${kcal(kalan)} yerin ${gun === bugun ? 'var' : 'kalmış'}.`, nereden];
  },
  protein: (s, bugun, gun) => {
    const p = s.profil, h = plan(p).protein, v = Math.round(gunToplam(gun).p), kalan = Math.round(h) - v, ad = gunAd(bugun, gun);
    const bobrek = proteinOnerisiKapali(p);
    const neden = bobrek ? 'Bu miktar böbreklerin gözetilerek ayarlandı; değiştirmeden önce doktoruna sor.' : 'Protein tok tutar ve kasını korur.';
    if (!v) return [`Öğünlerini yazınca proteinin burada birikir; günlük hedefin ${sayi(h)} g.`, neden];
    if (kalan <= 0) return [`${ad} ${sayi(v)} g protein aldın, hedefin ${sayi(h)} g; tamam.`, neden];
    return [`${ad} ${sayi(v)} g protein aldın, hedefin ${sayi(h)} g.`, bobrek || gun !== bugun ? neden : `Kalan ${sayi(kalan)} g için yumurta, yoğurt ya da baklagil iyi bir başlangıç.`, ...(bobrek || gun !== bugun ? [] : [neden])];
  },
  su: (s, bugun, gun) => {
    const p = s.profil, h = suHedefi(p, gunOku(gun)), su = gunToplam(gun).su, bardak = p.bardak || 250, ad = gunAd(bugun, gun);
    const kalan = Math.ceil(Math.max(0, h - su) / bardak);
    const saglik = p.saglik?.kalp || p.saglik?.bobrek ? ['Kalp ya da böbrek rahatsızlığında su miktarını doktorun belirler.'] : [];
    if (!su) return [`${ad} henüz su yazmadın; hedefin ${litre(h)}, yani ${sayi(Math.ceil(h / bardak))} bardak.`, 'Bardağa dokundukça burası dolar.', ...saglik];
    if (!kalan) return [`${ad} ${litre(su)} içtin, hedefin tamam.`, saglik[0] || 'Susadıkça içmeye devam et, fazlası için zorlama.'];
    return [`${ad} ${litre(su)} içtin, hedefin ${litre(h)}.`, ...(gun === bugun ? [`Kalan ${sayi(kalan)} bardak; öğünlerin yanına ve aralara birer tane koy, kendiliğinden biter.`] : []), ...saglik];
  },
  adim: (s, bugun, gun) => {
    const v = s.gunler?.[gun]?.adim || 0, ah = adimHedefi(gun, s), h = ah.hedef, ad = gunAd(bugun, gun);
    const nereden = ah.kaynak === 'program' ? 'Hedefin programla birlikte adım adım büyüyor.' : ah.uyarlandi ? 'Hedefin son 7 gününün ortalamasının biraz üstü.' : 'Birkaç gün adım gelince hedefini senin temponla ayarlıyorum.';
    if (!v) return [`${ad} için adım yok; hedefin ${sayi(h)}.`, 'Saatini bağlarsan kendiliğinden gelir, elle de girebilirsin.'];
    if (v >= h) return [`${ad} ${sayi(v)} adım attın, ${sayi(h)} hedefin tamam.`, gun === bugun ? 'Bacakların bugün kahveyi hak etti.' : 'Bacakların o gün kahveyi hak etmiş.'];
    if (gun !== bugun) return [`O gün ${sayi(v)} adım attın, hedefin ${sayi(h)}.`, nereden];
    // 100 adım/dk: orta tempolu yürüyüş (Tudor-Locke C ve ark. Br J Sports Med 2018;52:776)
    const dk = Math.max(5, Math.round((h - v) / 100 / 5) * 5);
    return [`Bugün ${sayi(v)} adım attın, hedefin ${sayi(h)}.`, `Kalanı yaklaşık ${sayi(dk)} dakikalık yürüyüş; bölerek de olur.`, v < h / 2 ? 'Ayakkabıların kapıda seni bekliyor, haberin olsun.' : nereden];
  },
  kilo: (s, bugun) => {
    const o = kiloOzeti(s, { bugun }), kayit = kayitModu(s.profil);
    if (!o) return kayit ? ['İlk tartını girince kaydın burada durur.', 'Kilo değişimini bu dönemde doktorun izler.']
      : ['Henüz tartı yok; ilk tartını girince kilon burada görünür.', `${KILO_ILK_HAFTA.tarti} tartı ve ${KILO_ILK_HAFTA.gun} gün sonra trend çizgin belirginleşir.`];
    if (kayit) return [`Son tartın ${kg(o.son.kg)}.`, 'Kilo değişimini bu dönemde doktorun izler; ben kayıtlarını düzenli tutuyorum.'];
    if (o.ilkHafta) return [`Son tartın ${kg(o.son.kg)}; şimdilik ${sayi(o.adet)} tartın var.`, `Trend çizgisi için en az ${KILO_ILK_HAFTA.tarti} tartı ve ${KILO_ILK_HAFTA.gun} gün gerekiyor.`, 'Günlük oynamaların çoğu su ve tuzdur.'];
    const h = o.haftalik == null ? null : onda(o.haftalik);
    return [`Son tartın ${kg(o.son.kg)}, trendin ${kg(o.trend)}.`,
      h == null ? 'Son iki haftada tartı seyrek; birkaç sabah tartılırsan haftalık değişim de görünür.'
        : h < 0 ? `Trendin son 7 günde ${kg(-h)} indi.` : h > 0 ? `Trendin son 7 günde ${kg(h)} yukarıda; yönü birkaç hafta gösterir.` : 'Trendin son 7 günde yerinde duruyor.',
      'Trend, günlük su oynamasını ayıklar; asıl ona bak.'];
  },
  'haftalik-ortalama': (s, bugun) => {
    const l = (b, e) => (s.tarti || []).filter((x) => Number.isFinite(x.kg) && x.t >= gunEkle(bugun, b) && x.t <= gunEkle(bugun, e)).map((x) => x.kg);
    const son = l(-6, 0), once = l(-13, -7), a = ort(son), b = ort(once);
    if (a == null) return ['Son 7 günde tartı yok.', 'Haftada üç dört sabah tartılırsan ortalaman burada görünür.'];
    const bas = `Son 7 günde ${sayi(son.length)} kez tartıldın, ortalaman ${kg(a)}.`;
    if (kayitModu(s.profil)) return [bas, 'Kilo değişimini bu dönemde doktorun izler.'];
    if (b == null) return [bas, 'Gelecek hafta iki ortalamayı yan yana koyarım.'];
    const f = onda(onda(a) - onda(b));
    return [bas, f < 0 ? `Önceki 7 gün ${kg(b)} idi, ${kg(-f)} aşağıdasın.` : f > 0 ? `Önceki 7 gün ${kg(b)} idi, ${kg(f)} yukarıdasın.` : 'Önceki 7 günle aynı.', 'Tek tek günler oynar, ortalama asıl yönü gösterir.'];
  },
  'hedef-tarihi': (s, bugun) => {
    const p = s.profil;
    if (kayitModu(p)) return ['Bu dönemde burada bir tarih göstermiyorum.', 'Kayıtların doktor görüşmen için hazır duruyor.'];
    const engel = kiloVermeEngeli(p);
    if (engel === 'yas') return ['Büyüme çağında kilo için tarih vermiyorum.', 'Vücudun hâlâ gelişiyor; kilonu doktorunla konuşmak en iyisi.'];
    if (engel) return ['Kilon sağlıklı aralığın alt ucunda, bu yüzden tarih vermiyorum.', 'Şimdi önemli olan bu kiloyu korumak.'];
    if (!trend(s.tarti || []).length) return ['İlk tartını girince tahmini varış tarihin burada görünür.', 'Tartı geldikçe tarih de netleşir.'];
    const t = tahmin();
    if (!t) return ['Profiline bir hedef kilo yazınca tahmini tarih burada görünür.'];
    if (t.ulasti) return ['Hedef kilona ulaştın, tebrikler.', 'Sıradaki iş onu korumak; istersen profilinden yeni bir hedef seç.'];
    if (!t.tarih) return ['Bu tempoyla üç yıl içinde bir tarih çıkmıyor.', 'Hızını birlikte gözden geçirebiliriz.'];
    const gun = new Date(t.tarih), a = `${gun.getFullYear()}-${String(gun.getMonth() + 1).padStart(2, '0')}-${String(gun.getDate()).padStart(2, '0')}`;
    return [`Önünde ${kg(t.kalan)} var; bu tempoyla tahmini varışın ${tarihYaz(a)}.`, 'Bu bir söz değil, tahmin; tartıların geldikçe kendini düzeltir.'];
  },
  'enerji-dengesi': (s, bugun) => {
    const p = s.profil, t = gunToplam(gunEkle(bugun, -1));
    if (kayitModu(p)) return [t.kayit ? `Dün ${kcal(t.k)} yazdın.` : 'Dün için öğün kaydı yok.', 'Bu dönemde alınan ile harcananı karşılaştırmıyorum.', DOKTOR];
    if (!t.kayit) return ['Dün için öğün kaydı yok.', 'Bir günü yazınca ertesi sabah aldığın ve harcadığın burada yan yana durur.'];
    const harcanan = Math.round(uyarlanabilirTdee(bugun)?.tdee ?? tdeeFormul(p)), alinan = Math.round(t.k), fark = alinan - harcanan;
    const bas = `Dün ${kcal(alinan)} aldın, yaklaşık ${kcal(harcanan)} harcadın.`;
    const taban = p.cinsiyet === 'k' ? 1200 : 1500; // calc.js plan() tabanı
    if (alinan < taban) return [bas, `Dün ${kcal(taban)} altında görünüyor; yazmadığın öğün varsa ekle.`, 'Eksik yoksa bugün öğün atlama, vücudun yakıt istiyor.'];
    // Günlük açığın üst sınırı 1.000 kcal (calc.js); planın epey üstündeki açık övülmez
    const buyuk = -fark > Math.max(1000, plan(p).acik * 1.25);
    if (fark < 0) return [bas, `Arada ${kcal(-fark)} açık var.`, buyuk ? 'Planından büyük bir açık; bugün öğünlerini tam ye.' : 'Tek güne değil, haftanın toplamına bak.'];
    return [bas, fark > 0 ? `Arada ${kcal(fark)} fazla var; tek gün yönü değiştirmez.` : 'İkisi neredeyse eşit.', 'Bugün her zamanki düzenine dönmen yeterli.'];
  },
  tabak: (s, bugun) => {
    const q = beslenmeKalitesi(s, bugun);
    if (!q.yeterli || !q.tabak) return ['Örnek tabak şöyle: yarısı sebze, çeyreği protein, çeyreği tahıl.', `${sayi(KALITE.enAzGun)} gün öğün yazınca senin ortalama tabağın burada görünür.`];
    const y = (x) => `%${sayi(Math.max(0, Math.min(1, x || 0)) * 100)}`;
    return [`Son 7 günde ${sayi(q.tabakSay)} ana öğününün ${sayi(q.dengeli)} tanesi dengeli.`, `Tabağında sebze ${y(q.tabak.sebze)}, protein ${y(q.tabak.protein)}, tahıl ${y(q.tabak.tahil)} dolu.`, tabakOnerisi(q)];
  },
  cesitlilik: (s, bugun) => {
    const q = beslenmeKalitesi(s, bugun);
    if (!q.yeterli) return [`${sayi(KALITE.enAzGun)} gün öğün yazınca hangi besin gruplarından yediğini burada sayarım.`];
    return [q.grupSay >= GRUPLAR.length ? `Son 7 günde ${sayi(GRUPLAR.length)} besin grubunun hepsinden yedin.` : `Son 7 günde ${sayi(GRUPLAR.length)} besin grubunun ${sayi(q.grupSay)} tanesinden yedin.`, cesitlilikOnerisi(q)];
  },
  bel: (s, bugun) => {
    const l = (s.olcum || []).filter((o) => Number.isFinite(o.bel) && o.bel > 0).sort((a, b) => (a.t < b.t ? -1 : 1));
    if (kayitModu(s.profil)) return ['Bu dönemde belinin büyümesi beklenen bir şey.', 'Ölçünü yine yazabilirsin; değişimi doktorunla konuş.'];
    if (!l.length) return ['Henüz bel ölçün yok.', 'Mezurayı kaburganla kalça kemiğinin tam ortasından geçir; ilk ölçün başlangıç noktan olur.'];
    const gun = sonrakiOlcuGunu(bugun, s), sira = gun ? (gun === bugun ? 'Bugün ölçü günün.' : `Sıradaki ölçü günün ${tarihYaz(gun)}.`) : null;
    if (l.length < 2) return [`Belin ${cm(l[0].bel)}.`, 'İkinci ölçünden sonra değişimi burada görürsün.', ...(sira ? [sira] : [])];
    const f = onda(l.at(-1).bel - l[0].bel);
    return [f < 0 ? `İlk ölçünden bu yana belin ${cm(-f)} inceldi, şimdi ${cm(l.at(-1).bel)}.` : f > 0 ? `Belin şimdi ${cm(l.at(-1).bel)}, ilk ölçünün ${cm(f)} üstünde.` : `Belin ilk ölçünle aynı: ${cm(l.at(-1).bel)}.`,
      f < 0 ? 'Tartı oynarken bile mezura yağdaki değişimi gösterir.' : 'Mezuranın yeri sonucu oynatır; hep aynı yerden, sabah ölç.', ...(sira ? [sira] : [])];
  },
  seri: (s, bugun) => {
    const d = seriDurumu(bugun, s);
    if (!d.gun) return [...(d.donus ? [`Önceki serin ${sayi(d.donus.oncekiSeri)} gündü, emeğin duruyor.`] : ['Serin ilk kaydınla başlar.']), 'Bir öğün, bir bardak su ya da bir tartı yeter.'];
    return [`${sayi(d.gun)} gündür kayıt tutuyorsun.`, 'Seri mükemmel günü değil, yazdığın günü sayar.', d.donduruldu.length ? 'Arada boş kalan günü de serine zarar vermeden atladım.' : 'Haftada bir gün boş kalsa da serin sürer.'];
  },
  rozet: (s) => {
    const kayit = kayitModu(s.profil);
    // Kayıt modunda kilo ve bel rozetlerinin adı geçmez
    const l = rozetDurumu(), uygun = kayit ? l.filter((r) => !/kg|kilo|bel|beden|%|yüzde/iu.test(`${r.id} ${r.ad} ${r.metin}`)) : l;
    const var_ = l.filter((r) => r.kazanildi), son = uygun.filter((r) => r.kazanildi && r.tarih).sort((a, b) => (a.tarih < b.tarih ? 1 : -1))[0];
    const yakin = uygun.filter((r) => !r.kazanildi).sort((a, b) => b.oran - a.oran)[0];
    const sira = yakin ? `Sıradaki en yakın rozet: ${yakin.ad}${yakin.metin ? ` (${yakin.metin})` : ''}.` : null;
    if (!var_.length) return ['İlk rozetin seni bekliyor.', ...(sira ? [sira] : [])];
    return [`Şu ana kadar ${sayi(var_.length)} rozet topladın.`, ...(son ? [`Son kazandığın: ${son.ad}.`] : []), ...(sira ? [sira] : [])];
  },
  uyku: (s, bugun) => {
    const l = (s.saglikVeri?.uyku || []).filter((u) => u.t <= bugun && Number.isFinite(u.saat) && u.saat > 0).sort((a, b) => (a.t < b.t ? -1 : 1));
    if (!l.length) return ['Henüz uyku kaydın yok.', 'Yatış ve kalkış saatini yaz ya da saatini bağla; ortalaman burada görünür.'];
    const v = uykuTartiVerisi(s, bugun), son = l.at(-1);
    const sonAd = son.t === bugun ? 'Dün gece' : 'Son kayıtlı gecen';
    const bas = `${sonAd} ${ondalik(son.saat)} saat${son.t === bugun ? ' uyudun' : ''}${v ? `, son ${sayi(UYKU_TARTI.gun)} günün ortalaması ${ondalik(v.ort)} saat` : ''}.`;
    return [bas, `Yetişkinler için ${UYKU_BANDI.alt} ile ${UYKU_BANDI.ust} saat arası iyi bir aralık.`, v && !kayitModu(s.profil) ? uykuTartiOnerisi(v) : 'Birkaç gece daha yazarsan düzenini daha net görürüz.'];
  },
  // Yalnız ne gösterdiği; değer yorumlanmaz. Uyarı varsa kartın kendi uyarısına yönlendirir (saglik.js tansiyonUyari).
  tansiyon: (s) => {
    const son = (s.saglikVeri?.tansiyon || []).at(-1);
    const ne = 'Büyük sayı kalbin kanı pompalarken, küçük sayı dinlenirken ölçülen basınçtır.';
    if (!son) return ['Henüz tansiyon kaydın yok; ölçümünü yazınca burada görünür.', ne, 'Haftada bir, sabah, beş dakika oturduktan sonra ölç.'];
    return [`Son kaydın ${sayi(son.buyuk)}/${sayi(son.kucuk)} mmHg, ${tarihYaz(son.t)}.`, ne, tansiyonUyari(s) ? 'Sağlık kartındaki uyarıyı mutlaka oku ve dediğini yap.' : 'Ne anlama geldiğini doktorunla konuş; kayıtların hazır.'];
  },
  hafta: (s, bugun) => {
    const v = buHaftaVerisi(s, bugun);
    const parca = [v.kalori != null && `kalorin ${kcal(v.kalori)}`, v.adim != null && `adımın ${sayi(v.adim)}`].filter(Boolean);
    if (!v.kayitGun && !parca.length) return ['Son 7 günde kayıt yok.', 'Bugün bir öğün yaz; haftan buradan dolmaya başlar.'];
    return [v.kayitGun >= 7 ? 'Son 7 günün hepsinde kayıt var.' : `Son 7 günün ${sayi(v.kayitGun)} gününde kayıt var.`, ...(parca.length ? [`Günlük ortalamada ${parca.join(', ')}.`] : []), 'Ortalamaya yalnız biten günler girer, yarım gün seni yanıltmasın.'];
  },
  harcama: (s, bugun) => {
    const p = s.profil;
    if (kayitModu(p)) return [`Formülle tahmini harcaman ${kcal(plan(p).hedef)}.`, 'Bu dönemde ihtiyacın bunun üstüne çıkabilir, bu sayı bir sınır değil.', DOKTOR];
    const u = uyarlanabilirTdee(bugun), formul = Math.round(tdeeFormul(p));
    if (!u || u.tdee == null) return [`Şimdilik formülle hesaplıyorum: günde yaklaşık ${kcal(formul)}.`, 'İlk tartından sonra gerçek harcamanı öğrenmeye başlarım.'];
    if (u.bekci) return [`Hesap ${kcal(u.tdee)} diyor, formül ise ${kcal(formul)}.`, 'Aradaki fark büyük; yazılmamış öğün olabilir, bu yüzden hedefini değiştirmedim.'];
    if (u.guven === 'dusuk') return [`Şu anki tahminim günde ${kcal(u.tdee)}, daha öğreniyorum.`, 'Günlerini tamamladıkça ve tartıldıkça sayı netleşir.'];
    return [`Günde yaklaşık ${kcal(u.tdee)} harcıyorsun; ${sayi(u.tdee_sd)} kcal oynayabilir.`, 'Bunu formülden değil, tartılarından ve yazdıklarından öğrendim.'];
  },
};
// "Devamını sor": asistanın tanıdığı soru (tests/mebran-anlat.test.mjs her birini motora sorar)
const sorular = {
  'kalan-kalori': (s, bugun, gun) => {
    if (kayitModu(s.profil)) return 'Kalori nedir?';
    if (ogrenmeHaftasi(gun, s)) return 'Öğrenme haftası ne?';
    return gunToplam(gun).k > gunHedefi(gun) ? 'Bugün çok yedim' : 'Kaç kalorim kaldı?';
  },
  protein: () => 'Protein nereden alırım?',
  su: () => 'Suyum ne durumda?',
  adim: () => 'Kaç adım atmalıyım?',
  kilo: (s) => (kayitModu(s.profil) ? 'Kilom nasıl gidiyor?' : 'Trend ne demek?'),
  'haftalik-ortalama': () => 'Haftalık ortalamam ne?',
  'hedef-tarihi': (s) => (kayitModu(s.profil) ? 'Bugün ne yapayım?' : 'Hedefime ne zaman ulaşırım?'),
  'enerji-dengesi': (s) => (kayitModu(s.profil) ? 'Kalori nedir?' : 'Kalori açığı ne demek?'),
  tabak: () => 'Tabak dengesi ne?',
  cesitlilik: () => 'Haftada kaç kez balık yemeliyim?',
  bel: (s) => (kayitModu(s.profil) || (s.olcum || []).filter((o) => o.bel).length < 2 ? 'Nasıl ölçerim?' : 'Ne zaman küçülürüm?'),
  seri: () => 'Seri ne demek?',
  rozet: () => 'Küçük zaferlerim',
  uyku: (s) => (kayitModu(s.profil) ? 'Uyku düzenimi nasıl düzeltirim?' : 'Uyku kiloyu nasıl etkiler?'),
  tansiyon: () => 'Tansiyon nasıl ölçülür?',
  hafta: () => 'Haftam nasıl geçti?',
  harcama: () => 'Günlük harcamam ne kadar?',
};

// { kimlik: { baslik, metin(s, bugun, gun?) → [cümle, …] (1–3), soru(s, bugun, gun?) → hazır soru } }
export const KONULAR = Object.fromEntries(Object.keys(BASLIK).map((id) => [id, {
  baslik: BASLIK[id],
  metin: (s = store.get(), bugun, gun = bugun) => metinler[id](s, bugun, gun).filter(Boolean),
  soru: (s = store.get(), bugun, gun = bugun) => sorular[id](s, bugun, gun),
}]));
