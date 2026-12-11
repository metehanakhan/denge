// Mebra diyetisyen görüşmesi (dal 118/diyetisyen, docs/tasarim/MEBRA.md §13): asistanla konuşmayı bir diyetisyen
// görüşmesinin yapısına ve sıcaklığına yaklaştırır. Üç parça:
//   1. Tanışma (anamnez): tek tek sorulan 11 soru (öğün düzeni, kahvaltı, sevmediği yiyecekler, alerji/kısıt, su, çay/kahve,
//      atıştırma, uyku, hareket, en zorlandığı an, motivasyon). Seçenek düğmesi ya da serbest yazı; "Geç" her zaman var.
//      Sonunda "Seni şöyle anladım" ve kurallarla seçilen 3 küçük adım (cevaplar + son 7 günün verisi).
//   2. Haftalık kontrol: geçen haftanın verisi → önce olumlu, sonra tek odak → "en zorlandığın an" sorusu → somut öneri →
//      gelecek hafta için tek hedef (kabul / başka / koymayalım). Hedef bir sonraki görüşmede sorulur.
//   3. Kişisel dokunuş: tanışma cevaplarını genel cevaplarda hatırlayan küçük cümle (saf; mebra.js tek kancadan çağırır).
// Saf motor: store'u yalnız okur. Yazma, cevaptaki `kayit` ({ tip: 'diyetisyen', yama }) ile arayüzde yapılır.
// Sınırlar: asistan diyetisyen değildir (SINIR cümlesi); kalori hedefini değiştirmez; güvenlik tabanları plan()'dan gelir
// ve burada hiç değiştirilmez. Kayıt modunda (hamilelik/emzirme) kilo dili yok; görüşme dengeli beslenme düzenine bakar.
// Kriz ve yeme bozukluğu sinyali her zaman önce gelir (mebra.anla, bu modülden önce).
import { anahtar, gunEkle, gunFarki, gunOku } from './store.js';
import { plan, gunHedefi, gunToplam, suHedefi, kayitModu, kayitGunu, kiloOzeti, ogrenmeHaftasi, kaloriBandi } from './calc.js';
import { sadelestir } from './bedenSohbet.js';
import { kacinilanTarifler, KACIN_AD } from './mebraTarif.js';
import { sayi, ondalikSabit } from './ui.js';
import * as P from './mebraPlan.js'; // ==== 119/mebran-plan ==== haftalık kontrolde rutin ve yoğun mod soruları (çağrı anında kullanılır)

const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const kcal = (x) => `${sayi(x)} kcal`;
const tirnak = (x) => `“${x}”`;
const ilkKucuk = (x) => String(x).charAt(0).toLocaleLowerCase('tr') + String(x).slice(1);
const listeYaz = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);

// Sınır cümlesi: ilk görüşmede ve özet kartında
export const SINIR = 'Ben bir diyetisyen değilim; seni gerçek bir uzmana da yönlendirebilirim. Özellikle kronik bir hastalığın, hamileliğin, yemekle zorlu bir ilişkin ya da düzenli kullandığın bir ilaç varsa bir diyetisyen ya da doktorla konuşmanı öneririm.';
const SAGLIK_AD = { diyabet: 'şeker', insulin: 'şeker ilacı', tansiyon: 'tansiyon', bobrek: 'böbrek', kalp: 'kalp', ilac: 'düzenli ilaç' };
export const saglikNotu = (p) => {
  const l = Object.keys(SAGLIK_AD).filter((k) => p?.saglik?.[k]).map((k) => SAGLIK_AD[k]);
  return l.length ? `Sağlık bilgilerinde ${listeYaz(l)} var; bu adımları bir diyetisyen ya da doktorla da konuşman en doğrusu.` : null;
};

// ---------- 1. Tanışma soruları ----------
// Her seçenek: { d: kayıt değeri, ad: düğme yazısı, re: serbest yazıdaki karşılığı (sade metin), y: yansıtma cümlesi }
const sec = (d, ad, re, y) => ({ d, ad, re, y });
export const TANISMA = [
  { id: 'ogun', ad: 'Öğün düzeni', soru: 'Önce gün düzenini konuşalım: genelde günde kaç öğün yersin, saatlerin aşağı yukarı belli mi?', secenekler: [
    sec('uc-duzenli', 'Üç öğün, saatler belli', /(uc|3).*(duzenli|belli|sabit)|(duzenli|belli|sabit)/, 'Düzenli saatler büyük avantaj; acıkmayı öngörülebilir kılar.'),
    sec('uc-degisken', 'Üç öğün, saatler değişken', /(degisken|degisir|karisik|belli degil|duzensiz)/, 'Anlıyorum, saatler değişince açlık da sürpriz yapabiliyor.'),
    sec('iki', 'İki öğün', /(^| )(iki|2) ogun|^(iki|2)$/, 'Anladım, iki öğünle gidiyorsun; öğünler büyüdüğünde doymak da önemli.'),
    sec('daginik', 'Gün boyu dağınık', /(dagin|gun boyu|surekli|ne bulursam|atistirarak)/, 'Anladım, gün boyu dağınık yemek çok yaygın; birlikte biraz düzen kurarız.'),
  ] },
  { id: 'kahvalti', ad: 'Kahvaltı', soru: 'Kahvaltı yapar mısın?', secenekler: [
    sec('her', 'Her gün', /(her gun|her sabah|hep|evet|yaparim|mutlaka)/, 'Güzel, güne yakıtla başlıyorsun.'),
    sec('bazen', 'Bazen', /(bazen|ara sira|hafta sonu|arada)/, 'Anladım, bazen evet bazen hayır.'),
    sec('atla', 'Genelde atlarım', /(atla|yapmam|yapmiyorum|hic|vakit yok|zaman yok|canim istemez|istemiyor|hayir)/, 'Anlıyorum, sabahları iştah ya da vakit olmayabiliyor; bunu yargılamadan not ettim.'),
  ] },
  { id: 'sevmeme', ad: 'Sevmediklerin', coklu: true, soru: 'Sevmediğin ya da hiç yemediğin yiyecekler var mı? Söylersen önerilerimden çıkarırım.', secenekler: [
    sec('yok', 'Hepsini yerim', /(^| )(yok|hic yok|hepsini|her seyi|seçmem|secmem|ayirt etmem)( |$)/, 'Harika, seçenek çok olunca iş kolaylaşır.'),
    sec('g:balik', 'Balık', null, null), sec('g:sakatat', 'Sakatat', null, null), sec('patlican', 'Patlıcan', null, null), sec('mantar', 'Mantar', null, null),
  ] },
  { id: 'kisit', ad: 'Alerji ve kısıt', soru: 'Alerjin ya da bir beslenme kısıtın var mı? Vejetaryenlik, laktoz, gluten gibi.', secenekler: [
    sec('yok', 'Yok', /(^| )(yok|hayir|bir sey yok|hicbiri)( |$)/, 'Tamam, kısıt yok.'),
    sec('vejetaryen', 'Vejetaryenim', /(vejetaryen|vegan|et yemem|et yemiyorum)/, 'Anladım; et, tavuk ve balık içeren tarifleri önermeyeceğim. Proteini yumurta, süt ürünleri ve baklagillerden düşünürüz.'),
    sec('laktoz', 'Laktoz', /(laktoz|sut dokunuyor|sut urun)/, 'Not aldım; süt ürünlü tarifleri önermeyeceğim.'),
    sec('gluten', 'Gluten', /(gluten|colyak)/, 'Not aldım; glutenli tarifleri önermeyeceğim. Çölyak tanın varsa etiketleri ve doktorunun önerisini esas al.'),
    sec('kuruyemis', 'Kuruyemiş alerjisi', /(fistik|findik|kuruyemis|ceviz|badem)/, 'Not aldım; kuruyemişli tarifleri önermeyeceğim. Alerjide etiketleri okumak ve doktorunun önerisi her zaman önce gelir.'),
  ] },
  { id: 'su', ad: 'Su', soru: 'Gün içinde ne kadar su içersin?', secenekler: [
    sec('az', '1–3 bardak', /(^| )(az|1|2|3|bir|iki|uc|pek icmem|unutuyorum|unuturum)( |$)/, 'Anlıyorum, su çoğumuzun unuttuğu şey.'),
    sec('orta', '4–7 bardak', /(^| )(4|5|6|7|dort|bes|alti|yedi|orta)( |$)/, 'Fena değil; biraz daha artırmak kolay.'),
    sec('cok', '8 bardak ve üstü', /(^| )(8|9|10|sekiz|dokuz|on|cok|bol|2 litre|3 litre)( |$)/, 'Çok iyi, su konusunda iyisin.'),
    sec('bilmiyor', 'Hiç saymadım', /(saymadim|bilmiyorum|bilmem|emin degilim)/, 'Olur; Kiloa\'da bardakları saymak bunu kendiliğinden gösterir.'),
  ] },
  { id: 'cay', ad: 'Çay ve kahve', soru: 'Çay ya da kahveyi nasıl içersin?', secenekler: [
    sec('sekersiz', 'Şekersiz', /(sekersiz|sade|sekerli degil)/, 'Güzel, şekersiz içmek fark edilmeden çok kalori kazandırır.'),
    sec('sekerli-az', 'Şekerli, günde 1–3', /(sekerli|seker).*(1|2|3|bir|iki|uc|az)|(^| )(az sekerli)( |$)/, 'Anladım, günde birkaç şekerli bardak.'),
    sec('sekerli-cok', 'Şekerli, günde 4 ve üstü', /(sekerli|seker).*(4|5|6|7|8|dort|bes|cok|surekli)|(cok cay|cok kahve)/, 'Anlıyorum, çay çoğumuz için sohbetin parçası; şekeri bu yüzden gözden kaçıyor.'),
    sec('icmem', 'İçmem', /(icmem|icmiyorum|sevmem)/, 'Tamam, çay ve kahveden kalori gelmiyor.'),
  ] },
  { id: 'atistirma', ad: 'Atıştırma', soru: 'En çok ne zaman atıştırırsın?', secenekler: [
    sec('ogleden', 'Öğleden sonra', /(ogleden sonra|ikindi|is yerinde|ofiste)/, 'Anladım, öğleden sonra enerji düştüğünde atıştırmak çok olağan.'),
    sec('aksam', 'Akşam yemeğinden sonra', /(aksam|televizyon|tv|dizi)/, 'Anlıyorum, akşamları yorgun gelince mutfağa yönelmek çok olağan.'),
    sec('gece', 'Gece geç saatte', /(gece|gec saat|yatmadan)/, 'Anladım, gece geç saatte acıkmak çoğunlukla günün az yenmesinden olur.'),
    sec('yok', 'Pek atıştırmam', /(pek|atistirmam|atistirmiyorum|hic|yok)/, 'Güzel, atıştırma senin için büyük bir konu değil.'),
  ] },
  { id: 'uyku', ad: 'Uyku', soru: 'Genelde gecede kaç saat uyursun?', secenekler: [
    sec('az', '6 saatten az', /(^| )(4|5|az|cok az|uyuyamiyorum|uykusuz)( |$)/, 'Anlıyorum; az uyku iştahı artırır, bunu aklımda tutacağım.'),
    sec('orta', '6–7 saat', /(^| )(6|7|alti|yedi)( |$)/, 'Anladım, fena değil.'),
    sec('iyi', '7–9 saat', /(^| )(8|9|sekiz|dokuz|iyi uyurum|yeterli)( |$)/, 'Güzel, iyi uyku iştahı da dengeler.'),
    sec('duzensiz', 'Düzensiz', /(duzensiz|degisir|vardiya|nobet)/, 'Anlıyorum, düzensiz uyku öğün saatlerini de kaydırır.'),
  ] },
  { id: 'hareket', ad: 'Hareket', soru: 'Haftan hareket açısından nasıl geçiyor?', secenekler: [
    sec('az', 'Çoğu gün oturarak', /(oturarak|masa basi|hareketsiz|pek hareket|hic|az)/, 'Anladım; masa başı bir düzende küçük yürüyüşler büyük fark yaratır.'),
    sec('biraz', 'Biraz yürüyüş', /(biraz|yuruyus|yururum|yuruyorum)/, 'Güzel, yürümek en sürdürülebilir hareket.'),
    sec('orta', 'Haftada 2–3 gün spor', /(2|3|iki|uc).*(gun|kez|defa)|(spor|salon|pilates|yuzme)/, 'Çok iyi, düzenli bir hareketin var.'),
    sec('cok', 'Neredeyse her gün', /(her gun|neredeyse her gun|cok)/, 'Harika, hareket senin güçlü yanın.'),
  ] },
  { id: 'zorluk', ad: 'Zorlandığın an', soru: 'En çok hangi anda zorlanıyorsun?', secenekler: [
    sec('aksam', 'Akşam atıştırması', /(aksam|gece)/, 'Anlıyorum, akşamları yorgun gelince yemeğe yönelmek çok insani. Bunu birlikte kolaylaştıracağız.'),
    sec('stres', 'Stresliyken yemek', /(stres|sinir|uzgun|gergin|duygusal|canim sikilinca)/, 'Anlıyorum; stres anında yemek, rahatlamanın en hızlı yolu gibi gelir. Yargılamadan not ettim.'),
    sec('tatli', 'Tatlı isteği', /(tatli|seker|cikolata)/, 'Anladım, tatlı isteği çok yaygın; kesip atmadan yönetmenin yolları var.'),
    sec('disarida', 'Dışarıda ve davetlerde', /(disarida|davet|misafir|restoran|is yemegi|dugun)/, 'Anladım, dışarıda seçenekler bizim elimizde olmuyor; birlikte plan yaparız.'),
    sec('porsiyon', 'Porsiyonu ayarlamak', /(porsiyon|fazla yiyorum|doymuyorum|tabak)/, 'Anladım, ne kadarın yeterli olduğunu kestirmek zor; el ölçüsü burada işe yarar.'),
  ] },
  { id: 'motivasyon', ad: 'Motivasyon', soru: 'Son soru: bu yola neden çıktın, seni en çok ne motive ediyor?', secenekler: [
    sec('saglik', 'Sağlığım', /(saglik|doktor|tahlil|seker|tansiyon)/, 'Çok değerli bir neden; zorlandığında bunu sana hatırlatacağım.'),
    sec('enerji', 'Daha enerjik hissetmek', /(enerji|yorgun|zinde|dinc)/, 'Güzel bir hedef; enerji genelde ilk değişen şey olur.'),
    sec('kiyafet', 'Kıyafetlerimin olması', /(kiyafet|pantolon|beden|elbise)/, 'Anladım, somut bir hedef çok motive eder.'),
    sec('ozguven', 'Kendimi iyi hissetmek', /(kendimi|ozguven|aynaya|mutlu)/, 'Çok anlamlı; kendine iyi bakmak bunun ta kendisi.'),
    sec('aile', 'Ailem ve sevdiklerim', /(aile|cocuk|es|sevdik|torun|anne|baba)/, 'Çok güzel bir neden; sevdiklerin için de buradasın.'),
  ] },
];
const SORU = Object.fromEntries(TANISMA.map((q) => [q.id, q]));
// Kayıt modunda (hamilelik/emzirme) kilo diline kayan seçenek ve sorular nötr
const KAYIT_SECENEK = { motivasyon: [sec('bebek', 'Bebeğim ve ben', /(bebe|hamile|emzir|cocugum)/, 'Çok güzel bir neden; bu dönemde düzenli ve dengeli beslenme ikiniz için de önemli.')] };
export function soruSecenekleri(q, kayit = false) {
  if (!kayit) return q.secenekler;
  if (q.id === 'motivasyon') return [...q.secenekler.filter((x) => x.d !== 'kiyafet'), ...KAYIT_SECENEK.motivasyon];
  return q.secenekler;
}
const soruMetni = (q, kayit) => (kayit && q.id === 'motivasyon' ? 'Son soru: bu dönemde seni en çok ne motive ediyor?' : q.soru);

// Kaçınılan yiyecekler: serbest yazıdan ("balık ve brokoli sevmem") gruplar ve tarif sözcükleri
const GRUP_RE = [[/(^| )(balik|baliklar|deniz urun[a-z]*)( |$)/, 'g:balik'], [/(kirmizi et|(^| )(et|eti|etler)( |$))/, 'g:kirmiziEt'], [/(sakatat|ciger|iskembe)/, 'g:sakatat'], [/(baklagil)/, 'g:baklagil'], [/(sut urun|laktoz)/, 'g:laktoz'], [/(gluten)/, 'g:gluten'], [/(kuruyemis)/, 'g:kuruyemis'], [/(^| )(tavuk|tavuklar|pilic)( |$)/, 'g:tavuk']];
const KACIN_DOLGU = new Set(['ve', 'ile', 'veya', 'ya', 'da', 'de', 'hic', 'pek', 'cok', 'ben', 'bir', 'sey', 'seyler', 'sevmem', 'sevmiyorum', 'yemem', 'yemiyorum', 'yiyemem', 'hoslanmam', 'hoslanmiyorum', 'asla', 'maalesef', 'sadece', 'bir', 'tek', 'falan', 'filan', 'gibi', 'mesela', 'ornegin', 'yemekleri', 'yemegi', 'yemek', 'urunleri', 'olmaz', 'istemem', 'tadi', 'kokusu', 'kesinlikle', 'genelde', 'pek', 'bunlar', 'onlar', 'seyleri', 'severim', 'disinda', 'haric', 'yerim', 'her', 'seyi', 'yok', 'var', 'icinde', 'olan', 'olanlar']);
const govdeler = (w) => [...new Set([w, w.replace(/(lar|ler)?[iu]$/, ''), w.replace(/(lar|ler)$/, ''), w.replace(/[yn][iu]$/, ''), w.replace(/[gdbc]$/, '')])].filter((x) => x.length >= 3);
export function kacinmaAyristir(ham) {
  const n = sadelestir(ham);
  const l = [];
  let kalan = ` ${n} `;
  for (const [re, k] of GRUP_RE) if (re.test(n)) { l.push({ k, ad: KACIN_AD[k] }); kalan = kalan.replace(new RegExp(re.source, 'g'), ' '); }
  const hamSozler = String(ham).toLocaleLowerCase('tr').split(/[\s,.;!?]+/).filter(Boolean);
  for (const w of kalan.split(' ').filter((x) => x.length >= 3 && !KACIN_DOLGU.has(x))) {
    const g = govdeler(w).find((x) => kacinilanTarifler([x]).length);
    if (!g || l.some((y) => y.k === g)) continue;
    const ham_ = hamSozler.find((x) => sadelestir(x) === w) || w;
    l.push({ k: g, ad: ham_.length === w.length && g.length < w.length && w.startsWith(g) ? ham_.slice(0, g.length) : ham_ });
  }
  return l.slice(0, 8);
}
const KISIT_GRUP = { vejetaryen: ['g:kirmiziEt', 'g:tavuk', 'g:balik', 'g:sakatat'], laktoz: ['g:laktoz'], gluten: ['g:gluten'], kuruyemis: ['g:kuruyemis'] };
// Kaçınılan anahtarlar (tercih sisteminin okuduğu liste: s.mebra.tanisma.kacin)
export const kacinListesi = (t) => [...new Set([...(t?.sevmeme || []).map((x) => x.k), ...(KISIT_GRUP[t?.c?.kisit] || [])])];

// Seçenek eşleme: düğme yazısı, sıra numarası ("2") ya da serbest yazının karşılığı
export function secenekBul(q, n, kayit = false) {
  const l = soruSecenekleri(q, kayit);
  const i0 = l.findIndex((x) => sadelestir(x.ad) === n);
  if (i0 >= 0) return i0;
  if (/^[1-9]$/.test(n) && Number(n) <= l.length) return Number(n) - 1;
  const i = l.findIndex((x) => x.re && x.re.test(n));
  return i >= 0 ? i : null;
}

// Sıradaki soru (cevaplanmamış ve geçilmemiş ilk soru)
export const siradakiSoru = (t) => TANISMA.find((q) => !(q.id in (t?.c || {})) && !(t?.gec || []).includes(q.id)) || null;
export function soruKarti(q, kayit = false) {
  const no = TANISMA.indexOf(q) + 1;
  return { tip: 'gorusmeSoru', tur: 'tanisma', id: q.id, baslik: 'Tanışma', no, toplam: TANISMA.length, secenekler: soruSecenekleri(q, kayit).map((x) => x.ad) };
}

// ---------- 2. Son 7 günün verisi (haftalık kontrol ve özet adımları; her sayı calc.js'ten) ----------
export function haftalikVeri(s, bugun = anahtar()) {
  const p = s.profil;
  const pl = plan(p);
  const kayit = kayitModu(p);
  const ogrenme = !kayit && ogrenmeHaftasi(bugun, s);
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, -i)).map((a) => {
    const t = gunToplam(a);
    const g = gunOku(a) || {};
    const hedef = gunHedefi(a, pl);
    const hareketDk = (g.hareket || []).reduce((x, h) => x + (h.dk || 0), 0);
    const ara = (g.ogun?.ara || []).reduce((x, e) => x + (e.k || 0), 0);
    return { a, k: t.k, hedef, su: t.su, suH: suHedefi(p, g), adim: g.adim || 0, hareketDk, kayitli: kayitGunu(a, s), kahvalti: (g.ogun?.kahvalti || []).length > 0, ara };
  });
  const yemek = gunler.filter((d) => d.k > 0);
  const ort = (l) => (l.length ? Math.round(l.reduce((x, y) => x + y, 0) / l.length) : null);
  const adimli = gunler.filter((d) => d.adim > 0);
  const ko = kayit ? null : kiloOzeti(s, { bugun });
  // Bel: bu haftaki son bel ölçüsü ile ondan önceki son bel ölçüsü
  const bel = (s.olcum || []).filter((o) => Number.isFinite(Number(o.bel)) && o.bel !== '' && o.t <= bugun).sort((x, y) => (x.t < y.t ? -1 : 1));
  const belSon = bel.filter((o) => o.t >= gunEkle(bugun, -6)).at(-1), belOnce = bel.filter((o) => o.t < gunEkle(bugun, -6)).at(-1);
  return {
    bugun, kayit, ogrenme,
    kayitGun: gunler.filter((d) => d.kayitli).length,
    yemekGun: yemek.length,
    ortKcal: ort(yemek.map((d) => d.k)), ortHedef: ort(yemek.map((d) => d.hedef)),
    icinde: yemek.filter((d) => d.k <= kaloriBandi(d.hedef).ust).length,
    suTamam: gunler.filter((d) => d.su >= d.suH).length,
    suOrt: ort(gunler.filter((d) => d.kayitli).map((d) => d.su)),
    adimOrt: ort(adimli.map((d) => d.adim)), adimGun: adimli.length,
    hareketGun: gunler.filter((d) => d.hareketDk >= 10 || d.adim >= 5000).length,
    kahvaltiGun: gunler.filter((d) => d.kahvalti).length,
    aksamGun: yemek.filter((d) => d.ara <= 200).length,
    trend: ko?.haftalik ?? null,
    belFark: belSon && belOnce ? Math.round((Number(belSon.bel) - Number(belOnce.bel)) * 10) / 10 : null,
  };
}

// ---------- 3. Özet: "Seni şöyle anladım" ve 3 küçük adım (kurallarla; cevaplar + veri) ----------
const cevapAd = (q, d, kayit) => soruSecenekleri(q, kayit).find((x) => x.d === d)?.ad || null;
export function anladiklarim(t, kayit = false) {
  const l = [];
  for (const q of TANISMA) {
    if (q.id === 'sevmeme') { const k = t.sevmeme || []; if (k.length) l.push([q.ad, listeYaz(k.map((x) => x.ad))]); else if (t.c?.sevmeme === 'yok') l.push([q.ad, 'Hepsini yersin']); continue; }
    const d = t.c?.[q.id];
    if (!d) continue;
    const deger = d === 'serbest' ? tirnak(t.y?.[q.id] || '') : cevapAd(q, d, kayit);
    if (deger) l.push([q.ad, deger]);
  }
  return l;
}
// Aday adımlar: öncelik puanı (büyük önce) ve gerekçe (cevaptan ya da veriden). Sabit metin değil: koşula göre seçilir.
export function ozetAdimlari(t, W) {
  const c = t?.c || {};
  const l = [];
  const ekle = (id, p, metin, neden) => l.push({ id, p, metin, neden });
  if (W.kayitGun < 4) ekle('kayit', 10, 'Yediğini, yediğin anda yaz', `Son 7 günde ${W.kayitGun} gün kayıt var; yazılan gün ne yediğini görmeyi kolaylaştırır.`);
  if (c.kahvalti === 'atla' && (c.zorluk === 'aksam' || ['aksam', 'gece'].includes(c.atistirma))) ekle('kahvalti', 9, 'Sabah küçük, proteinli bir kahvaltı ekle', 'Kahvaltıyı atlayıp akşam zorlandığını söyledin; sabah yenen protein akşam açlığını yumuşatır.');
  if (c.zorluk === 'aksam' || ['aksam', 'gece'].includes(c.atistirma)) ekle('aksam', 8, 'Akşam yemeğinden sonra mutfağı kapat', 'Akşamları atıştırdığını söyledin; yemekten sonra diş fırçalamak ya da bir bitki çayı “kapandı” işareti olur.');
  if (c.zorluk === 'stres') ekle('stres', 8, 'Stresli anda önce 5 dakika ara ver', 'Stresliyken yemeğe yöneldiğini söyledin; kısa bir yürüyüş ya da bir bardak su o anı geçirmeye çoğu zaman yeter.');
  if (c.zorluk === 'tatli') ekle('tatli', 7, 'Tatlıyı tümden kesme, haftada iki küçük porsiyon planla', 'Tatlı isteğinin zorladığını söyledin; tümden kesmek, isteği büyütür. Planlı küçük porsiyon krizi azaltır.');
  if (c.zorluk === 'disarida') ekle('disarida', 7, 'Dışarıda önce ızgara, salata ve ayran seç', 'Dışarıda zorlandığını söyledin; mekânı bana yazarsan seçimleri en hafiften sıralarım.');
  if (c.zorluk === 'porsiyon') ekle('porsiyon', 7, 'Tabağın yarısını sebzeyle doldur', 'Porsiyonu ayarlamakta zorlandığını söyledin; yarım tabak sebze, çeyrek protein, çeyrek tahıl ölçüyü kendiliğinden kurar.');
  const suAz = ['az', 'bilmiyor'].includes(c.su) || (W.suOrt != null && W.kayitGun >= 3 && W.suTamam <= 2);
  if (suAz) ekle('su', 6, 'Güne iki bardak suyla başla', W.kayitGun >= 3 ? `Son 7 günde su hedefini ${W.suTamam} gün tamamladın; sabah iki bardak, günün geri kalanını kolaylaştırır.` : 'Az su içtiğini söyledin; sabah iki bardakla başlamak en kolay alışkanlık.');
  if (c.cay === 'sekerli-cok' || c.cay === 'sekerli-az') ekle('seker', c.cay === 'sekerli-cok' ? 6 : 4, 'Çaydaki şekeri yarıya indir', 'Şekerli çay içtiğini söyledin; bir kesme şeker yaklaşık 20 kcal, günde birkaç bardakta fark büyür.');
  if (['az', 'duzensiz'].includes(c.uyku)) ekle('uyku', 5, 'Yatmadan bir saat önce ekranı bırak', 'Az ya da düzensiz uyuduğunu söyledin; uykusuzluk ertesi gün iştahı artırır.');
  if (c.hareket === 'az' || (W.adimGun >= 3 && W.adimOrt < 5000)) ekle('yuru', 5, 'Her gün 10 dakika yürü', W.adimGun >= 3 ? `Son 7 günde ortalama ${sayi(W.adimOrt)} adım atmışsın; günde 10 dakika yaklaşık 1.000 adım ekler.` : 'Günün çoğunu oturarak geçirdiğini söyledin; 10 dakikalık yürüyüş en kolay başlangıç.');
  if (['daginik', 'uc-degisken'].includes(c.ogun)) ekle('ogun', 4, 'Üç ana öğünün saatini sabitle', 'Öğün saatlerinin değiştiğini söyledin; sabit saatler açlığı öngörülebilir kılar.');
  ekle('protein', 2, 'Her öğüne bir protein ekle', 'Protein tok tutar; yumurta, yoğurt, peynir, baklagil ya da tavuk iyi seçimler.');
  ekle('tabak', 1, 'Tabağın yarısını sebzeyle doldur', 'Sebze hacim verir, kalorisi azdır; tabak modeli porsiyonu kendiliğinden kurar.');
  const secilen = [];
  for (const x of l.sort((a, b) => b.p - a.p)) if (!secilen.some((y) => y.id === x.id || y.metin === x.metin) && secilen.length < 3) secilen.push(x);
  return secilen.map(({ id, metin, neden }) => ({ id, metin, neden }));
}
// "Seni şöyle anladım" cümlesi: ikinci tekil kişiyle, en çok üç parça (kahvaltı, zorlandığın an, motivasyon, sevmediklerin)
const VURGU = {
  kahvalti: { her: 'her gün kahvaltı yapıyorsun', bazen: 'kahvaltıyı bazen yapıyorsun', atla: 'kahvaltıyı genelde atlıyorsun' },
  zorluk: { aksam: 'en çok akşam atıştırmasında zorlanıyorsun', stres: 'stresliyken yemeğe yöneliyorsun', tatli: 'tatlı isteği seni zorluyor', disarida: 'dışarıda ve davetlerde zorlanıyorsun', porsiyon: 'porsiyonu ayarlamakta zorlanıyorsun' },
};
export function vurguCumleleri(t) {
  const c = t?.c || {};
  const l = [VURGU.kahvalti[c.kahvalti], VURGU.zorluk[c.zorluk], MOTIV[c.motivasyon] ? `seni en çok ${MOTIV[c.motivasyon]} motive ediyor` : null];
  if (!c.zorluk && (t?.sevmeme || []).length) l.push(`${listeYaz(t.sevmeme.slice(0, 2).map((x) => x.ad))} sevmiyorsun`);
  return l.filter(Boolean).slice(0, 3);
}
export function ozetCevabi(s, t, X, { tekrar = false } = {}) {
  const kayit = kayitModu(s.profil);
  const W = haftalikVeri(s, anahtar(X.simdi));
  const an = anladiklarim(t, kayit);
  const adimlar = ozetAdimlari(t, W);
  const sn = saglikNotu(s.profil);
  const vurgu = vurguCumleleri(t);
  const giris = tekrar ? 'Seni şöyle tanıyorum.' : X.sec('tanismaBitti', ['Teşekkürler, seni biraz daha iyi tanıdım.', 'Teşekkürler; bu cevaplar bana çok şey anlattı.']);
  const m = `${giris} Seni şöyle anladım${vurgu.length ? `: ${listeYaz(vurgu)}` : ''}. Cevaplarına ve son 7 günkü kayıtlarına bakıp üç küçük adım seçtim; hepsini birden değil, birer birer deneyelim. İlki: ${ilkKucuk(adimlar[0].metin)}.${sn ? ` ${sn}` : ''}`;
  return C(m, {
    w: { tip: 'tanismaOzet', baslik: 'Seni şöyle anladım', satirlar: an, adimlar, sinir: SINIR, ...(sn ? { not: sn } : {}) },
    adimlar: ['Tanışma cevaplarını okudum', 'Son 7 günün kayıtlarına baktım', 'Üç küçük adımı önceliğe göre seçtim'],
    tepki: tekrar ? null : 'mutlu', ciplar: tekrar ? ['Baştan tanışalım', 'Haftamı değerlendir'] : ['Haftamı değerlendir', 'Bugün ne yapayım?'],
  });
}

// ---------- 4. Haftalık kontrol ----------
// Önce olumlu (en çok 2), sonra tek odak (veriye göre)
export function haftaOlumlu(W) {
  const l = [];
  if (!W.kayit && W.trend != null && W.trend <= -0.1) l.push(`Trend kilon bu hafta ${ondalikSabit(-W.trend)} kg azaldı`);
  if (W.belFark != null && W.belFark < 0 && !W.kayit) l.push(`Belin ${ondalikSabit(-W.belFark)} cm inceldi`);
  if (W.kayitGun >= 5) l.push(`7 günün ${W.kayitGun} gününde kayıt tuttun`);
  if (!W.kayit && !W.ogrenme && W.yemekGun >= 3 && W.icinde >= Math.ceil(W.yemekGun / 2)) l.push(`Yazdığın ${W.yemekGun} günün ${W.icinde} gününde hedefini aşmadın`);
  if (W.suTamam >= 4) l.push(`Su hedefini ${W.suTamam} gün tamamladın`);
  if (W.adimGun >= 3 && W.adimOrt >= 7000) l.push(`Günde ortalama ${sayi(W.adimOrt)} adım attın`);
  if (!l.length) l.push(W.kayitGun ? `Bu hafta ${W.kayitGun} gün kaydını tuttun ve bugün buradasın; bu önemli bir adım` : 'Bugün buradasın; yeniden başlamak için en iyi gün bugün');
  return l.slice(0, 2);
}
export function haftaOdak(W) {
  if (W.kayitGun < 4) return { id: 'kayit', metin: `Bu hafta ${W.kayitGun} gün kayıt var; odak noktamız düzenli yazmak, çünkü yazılmayan gün ne yediğini görmeyi zorlaştırır.` };
  if (!W.kayit && !W.ogrenme && W.yemekGun >= 3 && W.icinde < Math.ceil(W.yemekGun / 2)) return { id: 'kalori', metin: `Yazdığın ${W.yemekGun} günün ${W.icinde} gününde hedefini aşmadın; odak noktamız daha çok günü hedefin içinde kapatmak.` };
  if (W.suTamam <= 2) return { id: 'su', metin: `Su hedefini 7 günde ${W.suTamam} gün tamamladın; odak noktamız su.` };
  if (W.hareketGun <= 2) return { id: 'hareket', metin: `Bu hafta ${W.hareketGun} gün hareket kaydı var; odak noktamız biraz daha hareket.` };
  return { id: 'surdur', metin: 'Bu hafta belirgin bir eksik görmedim; odak noktamız bu düzeni sürdürmek.' };
}
export const ZORLUK_SORU = { id: 'h-zorluk', soru: 'Bu hafta en zorlandığın an neydi?', secenekler: [
  sec('aksam', 'Akşam atıştırması', /(aksam|gece|atistir)/, 'Akşam yemeğini proteinli tut ve yemekten sonra dişlerini fırçala; mutfağın kapandığını beynine söyler.'),
  sec('vakit', 'Yoğunluk, vakit yok', /(yogun|vakit|zaman|is|mesai|kosturma)/, 'Yoğun günler için iki hazır seçenek belirle, biri evde biri dışarıda; karar yükü azalınca kayıt da kolaylaşır.'),
  sec('stres', 'Stres', /(stres|sinir|gergin|uzgun|moral)/, 'Stres anında önce beş dakika ara ver: su, kısa bir yürüyüş ya da derin nefes. Sonra hâlâ açsan rahatça ye.'),
  sec('disarida', 'Dışarıda yemek', /(disarida|davet|misafir|restoran|dugun)/, 'Dışarıda önce ızgara, salata ve ayran seç; ekmeği bir dilimle sınırla. Mekânı bana yazarsan seçimleri sıralarım.'),
  sec('tatli', 'Tatlı isteği', /(tatli|seker|cikolata)/, 'Tatlıyı tümden kesme; haftada iki küçük porsiyon planla ve yemekten hemen sonra ye. Plansız kriz azalır.'),
  sec('yok', 'Zorlanmadım', /(zorlanmadim|yok|iyi gecti|rahat)/, 'Harika; demek ki düzenin oturuyor. Aynı düzeni koruyup tek bir küçük şeyi geliştirelim.'),
] };
// Hedef adayları: ölçüt verisi (W) varsa bir sonraki görüşmede veriden değerlendirilir; yoksa kullanıcıya sorulur
export const HEDEFLER = {
  kayit: { metin: 'Haftada en az 5 gün öğünlerini yaz', olc: (W) => W.kayitGun, esik: 5 },
  su: { metin: 'Haftada 5 gün su hedefini tamamla', olc: (W) => W.suTamam, esik: 5 },
  hareket: { metin: 'Haftada 5 gün en az 10 dakika yürü', olc: (W) => W.hareketGun, esik: 5 },
  kalori: { metin: 'Haftada 5 gün hedefinin içinde kal', olc: (W) => W.icinde, esik: 5, kayitDisi: true },
  kahvalti: { metin: 'Haftada 5 gün kahvaltı yapıp yaz', olc: (W) => W.kahvaltiGun, esik: 5 },
  aksam: { metin: 'Akşam yemeğinden sonra atıştırmayı küçük tut', olc: (W) => W.aksamGun, esik: 5 },
  tatli: { metin: 'Tatlıyı haftada iki küçük porsiyonla planla', olc: null },
  stres: { metin: 'Stresli anda önce 5 dakika ara ver, sonra karar ver', olc: null },
  disarida: { metin: 'Dışarıda yemeden önce bana mekânı yaz', olc: null },
};
const ZORLUK_HEDEF = { aksam: 'aksam', vakit: 'kayit', stres: 'stres', disarida: 'disarida', tatli: 'tatli' };
export function hedefAdaylari(zorluk, odak, W, t = null) {
  const l = [ZORLUK_HEDEF[zorluk], odak === 'surdur' ? null : odak, t?.c?.kahvalti === 'atla' ? 'kahvalti' : null, 'kayit', 'su', 'hareket', 'kahvalti'];
  return [...new Set(l.filter((x) => x && HEDEFLER[x] && !(HEDEFLER[x].kayitDisi && (W.kayit || W.ogrenme))))];
}
export const hedefOlcumu = (h, W) => (h && HEDEFLER[h.id]?.olc ? { n: HEDEFLER[h.id].olc(W), esik: HEDEFLER[h.id].esik } : null);
export const GECEN_SORU = { id: 'h-gecen', secenekler: [
  sec('iyi', 'İyi gitti', /(iyi|guzel|basardim|oldu|tamam|super|harika)/, 'Harika; bir hedefi bir hafta sürdürmek en zor kısım ve başardın.'),
  sec('yari', 'Yarı yarıya', /(yari|biraz|idare|orta|bazen)/, 'Yarı yarıya da ilerlemedir; işe yarayan günleri koruyalım.'),
  sec('olmadi', 'Pek olmadı', /(olmadi|kotu|yapamadim|unuttum|beceremedim|hayir)/, 'Olur böyle, bu da yolun bir parçası; belki hedef büyüktü. Bu hafta daha küçük bir adım seçelim.'),
] };
export const HEDEF_SORU = { id: 'h-hedef', secenekler: [
  sec('kabul', 'Kabul ediyorum', /(kabul|tamam|olur|evet|anlastik|uygun)/, null),
  sec('baska', 'Başka bir hedef', /(baska|degistir|farkli|olmaz)/, null),
  sec('yok', 'Bu hafta hedef koymayalım', /(koymayalim|istemiyorum|gerek yok|hedef yok|sonra)/, null),
] };
const H_SORULAR = { 'h-zorluk': ZORLUK_SORU, 'h-gecen': GECEN_SORU, 'h-hedef': HEDEF_SORU };
// ==== 119/mebran-plan ==== dinamik haftalık sorular: rutinin en zor adımı (plandan) ve yoğun modda halsizlik
const hSoru = (id, s) => (id === 'h-plan' ? P.planZorSorusu(P.planOku(s)) : id === 'h-yogun' ? P.YOGUN_SORU : H_SORULAR[id]);

function haftaSatirlari(W) {
  return [
    ['Kayıtlı gün', `${W.kayitGun} / 7`],
    ...(W.ortKcal != null ? [['Ortalama', kcal(W.ortKcal)]] : []),
    ...(!W.kayit && !W.ogrenme && W.yemekGun ? [['Hedefi aşmadığın', `${W.icinde} gün`]] : []),
    ['Su tamam', `${W.suTamam} gün`],
    ...(W.adimGun ? [['Adım ortalaması', sayi(W.adimOrt)]] : []),
    ...(!W.kayit && W.trend != null ? [['Trend', `${W.trend <= 0 ? '−' : '+'}${ondalikSabit(Math.abs(W.trend))} kg`]] : []),
    ...(!W.kayit && W.belFark != null ? [['Bel', `${W.belFark <= 0 ? '−' : '+'}${ondalikSabit(Math.abs(W.belFark))} cm`]] : []),
  ];
}
// Değerlendirme adımı: sayılar kartta, önce olumlu, sonra tek odak, sonra soru
function degerlendirme(s, X, giris = '') {
  const W = haftalikVeri(s, anahtar(X.simdi));
  const olumlu = haftaOlumlu(W);
  const odak = haftaOdak(W);
  const m = `${giris ? `${giris} ` : ''}Önce iyi giden: ${olumlu.map(ilkKucuk).join(', ')}. ${odak.metin} ${ZORLUK_SORU.soru}`;
  return C(m, {
    w: { tip: 'haftalikDegerlendirme', baslik: 'Geçen 7 gün', satirlar: haftaSatirlari(W), olumlu, odak: odak.metin, soru: ZORLUK_SORU.soru, id: ZORLUK_SORU.id, secenekler: ZORLUK_SORU.secenekler.map((x) => x.ad) },
    gorusme: { tur: 'haftalik', id: 'h-zorluk', odak: odak.id },
    adimlar: ['Son 7 günün kayıtlarını açtım', `${W.kayitGun} kayıtlı gün buldum`, 'Ortalamaları hesapladım', 'Önce iyi gideni, sonra tek odağı seçtim'],
    ciplar: ['Geç', 'Sonra devam edelim'],
  });
}
function hedefTeklifi(s, X, g, giris) {
  const W = haftalikVeri(s, anahtar(X.simdi));
  const l = hedefAdaylari(g.zorluk, g.odak, W, s.mebra?.tanisma);
  const i = (g.hi || 0) % l.length;
  const h = HEDEFLER[l[i]];
  const m = `${giris ? `${giris} ` : ''}Gelecek hafta için tek bir hedef önereyim: ${tirnak(h.metin)}. Küçük ve ölçülebilir; bir hafta sonra birlikte bakarız. Kabul edelim mi?`;
  return C(m, {
    w: { tip: 'gorusmeSoru', tur: 'haftalik', id: HEDEF_SORU.id, baslik: 'Haftanın hedefi', hedef: h.metin, secenekler: HEDEF_SORU.secenekler.map((x) => x.ad) },
    gorusme: { ...g, id: 'h-hedef', hi: i, hid: l[i] },
    adimlar: ['Cevabını ve haftanın odağını birleştirdim', 'Tek, ölçülebilir bir hedef seçtim'],
    ciplar: ['Sonra devam edelim'],
  });
}

// ---------- 5. Görüşme niyetleri (mebra.anla'dan, kriz ve yeme sinyalinden sonra) ----------
const TANISMA_BASLA = /(^| )(beni tani|beni taniyalim|beni tanimak|tanisalim|tanisma gorusmesi|diyetisyen gibi|diyetisyenle konus[a-z]*|diyetisyen gorusmesi|bana plan yap|bana bir plan yap|bana ozel plan|kisisel plan|plan hazirla|bastan tanisalim|yeniden tanisalim|tanismayi bastan)( |$)/;
const HAFTA_BASLA = /(haftami degerlendir[a-z]*|haftayi degerlendir[a-z]*|haftalik degerlendirme|kontrol randevu[a-z]*|kontrol gorusme[a-z]*|haftalik kontrol|haftalik gorusme|degerlendirme yapalim)/;
const OZET_GOSTER = /(tanisma ozet[a-z]*|beni nasil tanidin|beni nasil anladin|seni nasil anladin|beni ne kadar taniyorsun)/;
const HEDEF_SOR = /(haftalik hedefim|bu haftaki hedefim|haftanin hedefi|hedefim neydi)/;
const DEVAM = /(gorusmeye (devam|don|donelim)|kaldigimiz yerden|tanismaya devam|devam edelim)/;
const DURDUR = /(gorusmeyi (bitir|durdur|birak|kapat|sonra)[a-z]*|sonra devam|sonra konusalim|simdilik yeter|yeter bu kadar|bitirelim|daha sonra devam)/;
const GEC = /^(gec|gecelim|atla|atlayalim|pas|pas gec|bilmiyorum|bilmem|emin degilim|sonraki|sonraki soru|bunu gec|gec bunu|cevap vermeyeyim|soylemek istemiyorum)$/;
const SORU_SOZU = /(^| )(kac|ne zaman|nasil|neden|niye|nedir|ne demek|nerede|hangi|mi|mu|misin|musun)( |$)/;
export function gorusmeNiyeti(v, baglam = {}, s, { niyet = null, puan = 0, esik = 3, ham = '', disari = () => false } = {}) {
  const n = v.n;
  const g = baglam.gorusme || null;
  if (baglam.gorusmeSec && g && !g.ara && baglam.gorusmeSec.id === g.id) return { niyet: 'gorusmeCevap', secim: baglam.gorusmeSec.i };
  if (TANISMA_BASLA.test(n)) return { niyet: 'tanismaBasla', yeniden: /(bastan|yeniden)/.test(n) };
  if (HAFTA_BASLA.test(n)) return { niyet: 'haftalikGorusme' };
  if (OZET_GOSTER.test(n)) return { niyet: 'tanismaOzet' };
  if (HEDEF_SOR.test(n)) return { niyet: 'haftaHedefim' };
  if (g && !g.ara && DURDUR.test(n)) return { niyet: 'gorusmeDurdur' };
  if (g && DEVAM.test(n)) return { niyet: 'gorusmeDevam' };
  // Araya başka bir soru girdiyse (durdurulmadıysa) bekleyen sorunun seçeneğiyle gelen cevap görüşmeyi sürdürür
  if (g?.ara && !g.durdu && !/^[1-9]$/.test(n) && !(niyet && puan >= esik + 3)) {
    const q0 = g.tur === 'tanisma' ? SORU[g.id] : hSoru(g.id, s);
    const i0 = q0 ? secenekBul(q0, n, kayitModu(s?.profil)) : null;
    if (i0 != null) return { niyet: 'gorusmeCevap', secim: i0, donus: true };
  }
  if (!g || g.ara) return null;
  // Görüşme sürüyor, bir soru cevap bekliyor
  if (DURDUR.test(n)) return { niyet: 'gorusmeDurdur' };
  if (GEC.test(n)) return { niyet: 'gorusmeCevap', gec: true };
  const kayit = kayitModu(s?.profil);
  const q = g.tur === 'tanisma' ? SORU[g.id] : hSoru(g.id, s);
  if (!q) return null;
  const soruMu = /\?\s*$/.test(ham) || SORU_SOZU.test(n);
  // Yazarak kayıt ("2 yumurta yedim") ya da uygulama eylemi ("2 bardak su ekle") araya girer (düğme yazısı ve sıra no değilse)
  if (!soruSecenekleri(q, kayit).some((x) => sadelestir(x.ad) === n) && !/^[1-9]$/.test(n) && disari()) return null;
  // Sevmediklerin sorusu: yiyecek adları ("balık ve brokoli sevmem") düğmeden önce cevaptır
  if (q.coklu && !soruMu && !soruSecenekleri(q, kayit).some((x) => sadelestir(x.ad) === n) && kacinmaAyristir(ham).length) return { niyet: 'gorusmeCevap', serbest: ham };
  const i = secenekBul(q, n, kayit);
  if (i != null) return { niyet: 'gorusmeCevap', secim: i };
  // Başka bir soru ya da güçlü bir niyet: önce onu cevapla, görüşme bekler ("Görüşmeye devam edelim mi?" çipi)
  if ((niyet && puan >= esik && (soruMu || puan >= esik + 3)) || (soruMu && v.t.length >= 2)) return null;
  return { niyet: 'gorusmeCevap', serbest: ham };
}

// ---------- 6. Cevaplar ----------
const yama = (y) => ({ tip: 'diyetisyen', yama: y });
const tanismaKaydi = (t) => ({ ...t, kacin: kacinListesi(t) });
function soruCevabi(s, X, q, giris, t, adim) {
  const kayit = kayitModu(s.profil);
  const no = TANISMA.indexOf(q) + 1;
  return C(`${giris ? `${giris} ` : ''}${soruMetni(q, kayit)}`, {
    w: soruKarti(q, kayit), gorusme: { tur: 'tanisma', id: q.id },
    ...(t ? { kayit: yama({ tanisma: tanismaKaydi(t) }) } : {}),
    adimlar: adim || [`Tanışmanın ${no}. sorusunu hazırladım`], ciplar: ['Geç', 'Sonra devam edelim'],
  });
}
export const DIYETISYEN_CEVAP = {
  tanismaBasla(s, a, X) {
    const kayit = kayitModu(s.profil);
    const t0 = s.mebra?.tanisma;
    if (t0?.bitti && !a.yeniden) return ozetCevabi(s, t0, X, { tekrar: true });
    if (t0 && !t0.bitti && !a.yeniden && siradakiSoru(t0) && (Object.keys(t0.c || {}).length || (t0.gec || []).length)) {
      return soruCevabi(s, X, siradakiSoru(t0), 'Geçen sefer yarıda kalmıştık; kaldığımız yerden devam edelim.', null, ['Tanışma cevaplarına baktım', 'Kaldığımız soruyu buldum']);
    }
    const t = { bas: anahtar(X.simdi), c: {}, y: {}, gec: [], sevmeme: [] };
    const giris = `${X.ad ? `Memnun oldum ${X.ad}. ` : ''}Seni biraz tanımak istiyorum; bir diyetisyen görüşmesindeki gibi tek tek ${TANISMA.length} kısa soru soracağım, 3–4 dakika sürer. Düğmeyle seçebilir ya da kendi sözlerinle yazabilirsin; istemediğin soruyu “Geç” ile atlarız.${kayit ? ' Bu dönemde kiloya değil, düzenli ve dengeli beslenmene bakacağız.' : ''} ${SINIR} Başlayalım.`;
    return soruCevabi(s, X, TANISMA[0], giris, t, ['Tanışma görüşmesini başlattım', `${TANISMA.length} soruyu sıraladım`]);
  },
  tanismaOzet(s, a, X) {
    const t = s.mebra?.tanisma;
    if (!t?.bitti) return C('Henüz tanışmadık. İstersen birkaç kısa soruyla seni tanıyayım; cevaplarına göre önerilerimi kişiselleştiririm.', { ciplar: ['Beni tanı', 'Bugün ne yapayım?'], adimlar: ['Tanışma cevaplarına baktım'] });
    return ozetCevabi(s, t, X, { tekrar: true });
  },
  gorusmeCevap(s, a, X) {
    if (a.donus) { const r = DIYETISYEN_CEVAP.gorusmeCevap(s, { ...a, donus: false }, X); return { ...r, metin: `Görüşmemize dönüyoruz. ${r.metin}` }; }
    const g = X.b.gorusme;
    if (!g) return C('Şu an süren bir görüşmemiz yok. İstersen tanışalım ya da haftanı değerlendirelim.', { ciplar: ['Beni tanı', 'Haftamı değerlendir'] });
    if (g.tur === 'haftalik') return haftalikAdim(s, a, X, g);
    const kayit = kayitModu(s.profil);
    const q = SORU[g.id];
    const t = { c: {}, y: {}, gec: [], sevmeme: [], ...(s.mebra?.tanisma || {}), bitti: null };
    t.c = { ...t.c }; t.y = { ...t.y }; t.gec = [...(t.gec || [])]; t.sevmeme = [...(t.sevmeme || [])];
    let yans;
    if (a.gec) {
      t.gec = [...new Set([...t.gec, q.id])];
      yans = X.sec('gorusmeGec', ['Tamam, bunu geçelim.', 'Sorun değil, geçiyoruz.', 'Olur, bunu atlayalım.']);
    } else if (q.id === 'sevmeme') {
      const l = a.secim != null ? (() => { const x = soruSecenekleri(q, kayit)[a.secim]; return x.d === 'yok' ? [] : [{ k: x.d, ad: x.d.startsWith('g:') ? KACIN_AD[x.d] : ilkKucuk(x.ad) }]; })() : kacinmaAyristir(a.serbest);
      t.c.sevmeme = l.length ? 'liste' : 'yok';
      t.sevmeme = [...t.sevmeme.filter((x) => !l.some((y) => y.k === x.k)), ...l].slice(0, 8);
      if (!l.length && a.serbest) { t.y.sevmeme = String(a.serbest).trim().slice(0, 60); }
      yans = l.length ? `Not aldım: ${listeYaz(l.map((x) => x.ad))} önerilerimde çıkmayacak.${a.secim != null ? ' Başka bir şey olursa “… sevmem” demen yeter.' : ''}` : soruSecenekleri(q, kayit)[0].y;
    } else if (a.secim != null) {
      const x = soruSecenekleri(q, kayit)[a.secim];
      t.c[q.id] = x.d;
      yans = x.y;
    } else {
      const metin = String(a.serbest || '').trim().slice(0, 60);
      t.c[q.id] = 'serbest'; t.y[q.id] = metin;
      yans = X.sec('gorusmeSerbest', [`Anlıyorum. “${metin}” diye not aldım.`, `Not aldım: “${metin}”. Bunu aklımda tutacağım.`]);
    }
    const sonraki = siradakiSoru(t);
    if (sonraki) return soruCevabi(s, X, sonraki, yans, t, ['Cevabını not ettim', `${TANISMA.indexOf(sonraki) + 1}. soruya geçtim`]);
    t.bitti = anahtar(X.simdi);
    const o = ozetCevabi({ ...s, mebra: { ...(s.mebra || {}), tanisma: tanismaKaydi(t) } }, t, X);
    return { ...o, metin: `${yans} ${o.metin}`, kayit: yama({ tanisma: tanismaKaydi(t) }), gorusme: null };
  },
  gorusmeDurdur(s, a, X) {
    return C(X.sec('gorusmeDurdur', ['Tamam, burada duralım. İstediğinde “Görüşmeye devam edelim” demen yeter; kaldığımız yerden sürdürürüz.', 'Olur, ara verelim. Cevapların kayıtlı; döndüğünde kaldığımız sorudan devam ederiz.']), {
      gorusme: { ...X.b.gorusme, ara: true, durdu: true }, adimlar: ['Görüşmeye ara verdim'], ciplar: ['Görüşmeye devam edelim mi?', 'Bugün ne yapayım?'],
    });
  },
  gorusmeDevam(s, a, X) {
    const g = X.b.gorusme;
    if (g.tur === 'tanisma') {
      const q = siradakiSoru(s.mebra?.tanisma) || SORU[g.id];
      return soruCevabi(s, X, q, X.sec('gorusmeDevam', ['Kaldığımız yerden devam ediyoruz.', 'Güzel, devam edelim.']), null, ['Görüşmeye döndüm', 'Kaldığımız soruyu buldum']);
    }
    const g2 = { ...g, ara: false };
    if (g.id === 'h-hedef') return hedefTeklifi(s, X, g2, 'Kaldığımız yerden devam ediyoruz.');
    if (g.id === 'h-gecen') return gecenSorusu(s, X, s.mebra?.haftaHedef, 'Kaldığımız yerden devam ediyoruz.');
    if (hSoru(g.id, s) && ['h-plan', 'h-yogun'].includes(g.id)) return haftaSoruAdimi(X, hSoru(g.id, s), g2, 'Kaldığımız yerden devam ediyoruz.'); // 119/mebran-plan
    return degerlendirme(s, X, 'Kaldığımız yerden devam ediyoruz.');
  },
  haftalikGorusme(s, a, X) {
    const W = haftalikVeri(s, anahtar(X.simdi));
    const h = s.mebra?.haftaHedef;
    if (!W.kayitGun && !h) return C('Son 7 günde kayıt yok; değerlendirme için birkaç günlük kayıt lazım. Bugün bir öğün yazarak başlayalım, bir hafta sonra birlikte bakarız.', { eylemler: [{ tip: 'ogunEkle', ad: 'Öğün ekle' }], ciplar: ['Bugün ne yapayım?', 'Beni tanı'], adimlar: ['Son 7 günün kayıtlarına baktım'], gorusme: null });
    if (h && h.tarih < anahtar(X.simdi)) return gecenSorusu(s, X, h, 'Kontrol görüşmemize hoş geldin.');
    return degerlendirme(s, X, 'Kontrol görüşmemize hoş geldin; geçen 7 güne birlikte bakalım.');
  },
  haftaHedefim(s, a, X) {
    const h = s.mebra?.haftaHedef;
    if (!h) return C('Şu an bir haftalık hedefimiz yok. Haftanı değerlendirirsek birlikte tek bir hedef seçeriz.', { ciplar: ['Haftamı değerlendir'], adimlar: ['Haftalık hedefe baktım'] });
    const o = hedefOlcumu(h, haftalikVeri(s, anahtar(X.simdi)));
    return C(`Bu haftaki hedefimiz: ${tirnak(h.metin)}.${o ? ` Son 7 günde ${o.n} gün oldu; hedef ${o.esik} gün.` : ''} Küçük adımlar birikir.`, { ciplar: ['Haftamı değerlendir', 'Bugün ne yapayım?'], adimlar: ['Haftalık hedefe baktım', ...(o ? ['Son 7 günde kaç gün olduğunu saydım'] : [])] });
  },
};
function gecenSorusu(s, X, h, giris) {
  const W = haftalikVeri(s, anahtar(X.simdi));
  const o = hedefOlcumu(h, W);
  const m = `${giris} Geçen hafta ${tirnak(h.metin)} demiştik.${o ? ` Verine göre 7 günün ${o.n} gününde oldu.` : ' Bunu verinden göremiyorum; sen söyle.'} Nasıl gitti?`;
  return C(m, {
    w: { tip: 'gorusmeSoru', tur: 'haftalik', id: GECEN_SORU.id, baslik: 'Geçen haftanın hedefi', hedef: h.metin, secenekler: GECEN_SORU.secenekler.map((x) => x.ad) },
    gorusme: { tur: 'haftalik', id: GECEN_SORU.id },
    adimlar: ['Geçen haftanın hedefini açtım', ...(o ? ['Son 7 günde kaç gün olduğunu saydım'] : [])], ciplar: ['Geç', 'Sonra devam edelim'],
  });
}
function haftalikAdim(s, a, X, g) {
  const bugun = anahtar(X.simdi);
  if (g.id === 'h-gecen') {
    const x = a.secim != null ? GECEN_SORU.secenekler[a.secim] : null;
    const yans = a.gec ? 'Tamam, geçelim.' : x ? x.y : `Anlıyorum. “${String(a.serbest || '').trim().slice(0, 60)}” diye not aldım.`;
    return degerlendirme(s, X, `${yans} Şimdi geçen 7 güne bakalım.`);
  }
  if (g.id === 'h-zorluk') {
    const x = a.secim != null ? ZORLUK_SORU.secenekler[a.secim] : null;
    const zorluk = x?.d || (a.gec ? null : 'serbest');
    const oneri = x ? x.y : a.gec ? 'Tamam, geçelim.' : `Anlıyorum, “${String(a.serbest || '').trim().slice(0, 60)}” zorlayıcı olabilir. Böyle anlar için önceden küçük bir plan yapmak işe yarar.`;
    return planSonraki(s, X, { ...g, zorluk }, `${zorluk && zorluk !== 'yok' && x ? 'Anlıyorum. ' : ''}${oneri}`, 'h-zorluk');
  }
  // ==== 119/mebran-plan ==== yoğun modda halsizlik ve baş dönmesi; iki hafta üst üste hızlı kayıpta normal moda dönme önerisi
  if (g.id === 'h-yogun') {
    const x = a.secim != null ? P.YOGUN_SORU.secenekler[a.secim] : null;
    let yans = x ? x.y : a.gec ? 'Tamam, geçelim.' : `Not aldım: “${String(a.serbest || '').trim().slice(0, 60)}”. Halsizlik ya da baş dönmesi olursa normal moda dönmeni öneririm.`;
    const hizli = P.yogunHizliKayip(s, bugun);
    if (hizli) yans += ' Son iki haftada kaybın her hafta vücut ağırlığının yüzde 1,5\'inden hızlı oldu; normal moda dönmeni öneririm.';
    if (hizli || (x && x.d !== 'yok')) yans += ' İstersen “Yoğun modu kapat” demen yeter.';
    return planSonraki(s, X, g, yans, 'h-yogun');
  }
  // ==== 119/mebran-plan ==== rutinin en zor adımı: onaylı yumuşatma teklifi, sonra haftanın hedefi
  if (g.id === 'h-plan') {
    const q = hSoru('h-plan', s);
    const x = a.secim != null ? q?.secenekler[a.secim] : null;
    const t = x && x.d !== 'yok' ? P.yumusatmaTeklifi(s, x.d) : null;
    if (!t) return hedefTeklifi(s, X, g, x ? (x.y || 'Anladım.') : a.gec ? 'Tamam, geçelim.' : `Anlıyorum. “${String(a.serbest || '').trim().slice(0, 60)}” diye not aldım.`);
    return C(`${t.metin} Onaylarsan rutinin böyle güncellenir; sonra haftanın hedefine geçeriz.`, {
      w: t.w, gorusme: { ...g, id: 'h-hedef', ara: true, araSay: 0 }, ciplar: ['Görüşmeye devam edelim mi?'],
      adimlar: ['Rutinindeki adımı buldum', 'Küçük bir esneme hazırladım', 'Onayını bekliyorum'],
    });
  }
  if (g.id === 'h-hedef') {
    const x = a.secim != null ? HEDEF_SORU.secenekler[a.secim] : null;
    if (x?.d === 'baska') return hedefTeklifi(s, X, { ...g, hi: (g.hi || 0) + 1 }, 'Olur, başka bir hedef deneyelim.');
    if (x?.d === 'kabul') {
      const h = { id: g.hid, metin: HEDEFLER[g.hid].metin, tarih: bugun };
      return C(`Anlaştık: ${tirnak(h.metin)}. Bir hafta sonra “Haftamı değerlendir” dersen nasıl gittiğine birlikte bakarız.${kayitModu(s.profil) ? '' : ' Kalori hedefin aynı kalıyor; onu ben değiştirmem.'}`, {
        kayit: yama({ haftaHedef: h, haftalik: { son: bugun } }), gorusme: null, tepki: 'mutlu', adimlar: ['Haftanın hedefini kaydettim'], ciplar: ['Bugün ne yapayım?', 'Haftalık hedefim ne?'],
      });
    }
    // Hedef koymayalım (ya da geç / serbest)
    return C('Tamam, bu hafta hedef koymuyoruz; bazen yalnızca kaydı sürdürmek yeter. İstediğinde “Haftamı değerlendir” dersin.', { kayit: yama({ haftaHedef: null, haftalik: { son: bugun } }), gorusme: null, adimlar: ['Görüşmeyi kapattım'], ciplar: ['Bugün ne yapayım?'] });
  }
  return degerlendirme(s, X);
}
// ==== 119/mebran-plan ==== zorluk sorusundan sonra: yoğun mod açıksa halsizlik sorusu, rutin varsa en zor adım, sonra hedef
function planSonraki(s, X, g, giris, onceki) {
  if (onceki === 'h-zorluk' && P.yogunAcik(s, anahtar(X.simdi))) return haftaSoruAdimi(X, P.YOGUN_SORU, g, giris, 'Yoğun mod');
  const q = hSoru('h-plan', s);
  if (q) return haftaSoruAdimi(X, q, g, giris, 'Rutinin');
  return hedefTeklifi(s, X, g, giris);
}
function haftaSoruAdimi(X, q, g, giris, baslik = q.id === 'h-yogun' ? 'Yoğun mod' : 'Rutinin') {
  return C(`${giris ? `${giris} ` : ''}${q.soru}`, {
    w: { tip: 'gorusmeSoru', tur: 'haftalik', id: q.id, baslik, secenekler: q.secenekler.map((x) => x.ad) },
    gorusme: { ...g, id: q.id, ara: false },
    adimlar: [q.id === 'h-yogun' ? 'Yoğun modunun haftasına baktım' : 'Rutinindeki adımları sıraladım', 'Sana soruyorum'], ciplar: ['Geç', 'Sonra devam edelim'],
  });
}
export const DIYETISYEN_ALAN = { tanismaBasla: 'gorusme', tanismaOzet: 'gorusme', gorusmeCevap: 'gorusme', gorusmeDurdur: 'gorusme', gorusmeDevam: 'gorusme', haftalikGorusme: 'gorusme', haftaHedefim: 'gorusme' };
export const DIYETISYEN_ORNEK = { tanismaBasla: 'Beni tanı', haftalikGorusme: 'Haftamı değerlendir', haftaHedefim: 'Haftalık hedefim ne?' };
export const gorusmeNiyetiMi = (niyet) => niyet in DIYETISYEN_ALAN;

// ---------- 7. Kişisel dokunuş: tanışma cevaplarını genel cevaplarda hatırlar (saf; bir oturumda her biri bir kez) ----------
const MOTIV = { saglik: 'sağlığın', enerji: 'daha enerjik hissetmek', kiyafet: 'kıyafetlerin', ozguven: 'kendini iyi hissetmek', aile: 'sevdiklerin', bebek: 'bebeğin' };
const YEMEK_ONERI = new Set(['tarifOner', 'tarifTur', 'tarifBaska', 'yarinMenu', 'ogunFikri', 'malzemeTarif']);
export function kisiselDokunus(niyet, t, { saat = 12, dokunulan = [] } = {}) {
  if (!t) return null;
  const c = t.c || {};
  const l = [];
  const kacin = t.sevmeme || [];
  if (YEMEK_ONERI.has(niyet) && kacin.length) l.push(['kacin', `Sevmediğin ${listeYaz(kacin.slice(0, 3).map((x) => x.ad))} önerilerimde yok.`]);
  if (YEMEK_ONERI.has(niyet) && KISIT_GRUP[c.kisit]) l.push(['kisit', 'Tanışmada söylediğin kısıta uymayan tarifleri çıkardım.']);
  if (['tarifOner', 'ogunFikri', 'acim', 'kalanKalori', 'tatliCekti'].includes(niyet) && saat >= 17 && (c.zorluk === 'aksam' || ['aksam', 'gece'].includes(c.atistirma))) l.push(['aksam', 'Akşamları zorlandığını söylemiştin; akşam yemeğini proteinli ve doyurucu tutarsan sonrası kolaylaşır.']);
  if (niyet === 'tatliCekti' && c.zorluk === 'tatli') l.push(['tatli', 'Tatlı isteğinin seni zorladığını söylemiştin; kesip atmak yerine küçük bir porsiyonu planlamak daha kolay olur.']);
  if (niyet === 'moral' && c.zorluk === 'stres') l.push(['stres', 'Stresliyken yemeğe yöneldiğini söylemiştin; şu an beş dakikalık bir ara, bir bardak su ya da kısa bir yürüyüş iyi gelebilir.']);
  if (niyet === 'su' && ['az', 'bilmiyor'].includes(c.su)) l.push(['su', 'Suyu unuttuğunu söylemiştin; telefonun yanına bir şişe su koymak iyi bir hatırlatıcı.']);
  if (niyet === 'yorgun' && ['az', 'duzensiz'].includes(c.uyku)) l.push(['uyku', 'Az uyuduğunu söylemiştin; uykusuzluk iştahı artırır, bu akşam biraz erken yatmayı dene.']);
  if (niyet === 'disarida' && c.zorluk === 'disarida') l.push(['disarida', 'Dışarıda zorlandığını söylemiştin; önce bir kâse çorba ya da salata iyi bir başlangıç.']);
  if (['zorGun', 'moral'].includes(niyet) && MOTIV[c.motivasyon]) l.push(['motivasyon', `Bu yola ${MOTIV[c.motivasyon]} için çıktığını söylemiştin; tek bir gün bunu değiştirmez.`]);
  const x = l.find(([k]) => !dokunulan.includes(k));
  return x ? { anahtar: x[0], cumle: x[1] } : null;
}

// ---------- 8. Karşılama önerisi ----------
export const HAFTALIK_ARA = 7;
export function karsilamaOnerisi(s, simdi = new Date()) {
  const t = s.mebra?.tanisma;
  const bugun = anahtar(simdi);
  if (!t?.bitti) return { baslik: t ? 'Tanışmaya devam' : 'Seni tanıyayım', alt: 'Diyetisyen gibi birkaç kısa soru', soru: 'Beni tanı' };
  const son = s.mebra?.haftalik?.son || t.bitti;
  if (gunFarki(son, bugun) >= HAFTALIK_ARA && haftalikVeri(s, bugun).kayitGun >= 3) return { baslik: 'Haftalık kontrol', alt: s.mebra?.haftaHedef ? 'Geçen haftanın hedefine bakalım' : 'Geçen 7 güne birlikte bakalım', soru: 'Haftamı değerlendir' };
  return null;
}

// ---------- 9. Kayıt (arayüz store.guncelle içinde; mebra.kayitUygula çağırır) ----------
export function diyetisyenKayit(s, k) {
  if (k?.tip !== 'diyetisyen' || !k.yama) return false;
  const m = { ...(s.mebra || {}) };
  for (const [ad, deger] of Object.entries(k.yama)) {
    if (!['tanisma', 'haftaHedef', 'haftalik'].includes(ad)) continue;
    if (deger == null) delete m[ad]; else m[ad] = deger;
  }
  s.mebra = m;
  return true;
}
