// Mebra dışarıda yemek modu (1.17; docs/tasarim/MEBRA.md §5): mekân türüne göre 3–4 daha hafif seçim ve kısa porsiyon
// ipucu. Kural js/disarida.js ile aynı: her kalori ve protein foods.js'ten HESAPLANIR, metne elle sayı yazılmaz.
// Seçimin adı ve ipucu elle yazılır (sayısız); kalemler [besin kimliği, porsiyon adı kalıbı, çarpan, etiket] biçimindedir.
// Çarpan porsiyon gramının kaçının yendiğidir (0,5 = yarısı); etiket kayıt kartında görünen porsiyon adıdır.
// Saf modül: yalnız okur. Kayıt, sohbetteki onay kartıyla (yazKayit) ve kullanıcı Kaydet düğmesine dokununca yapılır.
import { FOODS } from './foods.js';
import { besinDeger } from './calc.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));

export const MEKANLAR = {
  kebapci: {
    ad: 'Kebapçı', bulunma: 'Kebapçıda', cip: 'Kebapçıdayım',
    secimler: [
      { ad: 'Tavuk şiş porsiyon ve ayran', kalemler: [['tavuk-sis-porsiyon', /^1 porsiyon/], ['ayran', /su bardağı/]], ipucu: 'Lavaşın yarısı yeter; içecek olarak ayran iste.' },
      { ad: 'Tek şiş Adana ve çoban salata', kalemler: [['adana-porsiyon', /^Yarım porsiyon/], ['coban-salata', /^1 porsiyon/]], ipucu: 'Bir şiş yeter; yanına salata iste, ekmeği tabağa alma.' },
      { ad: 'Kuzu şiş porsiyon ve cacık', kalemler: [['kuzu-sis-porsiyon', /^1 porsiyon/], ['cacik', /^1 kase/]], ipucu: 'Közlenmiş sebzeyi bitir, lavaşı bırak.' },
      { ad: 'Yarım Ali Nazik', kalemler: [['ali-nazik', /^Yarım porsiyon/]], ipucu: 'Yoğurtlu tabak tok tutar; tereyağını az iste.' },
    ],
  },
  pideci: {
    ad: 'Pideci', bulunma: 'Pidecide', cip: 'Pideci ya da lahmacun',
    secimler: [
      { ad: 'Bir lahmacun ve ayran', kalemler: [['lahmacun', /^1 adet/], ['ayran', /su bardağı/]], ipucu: 'İkinci lahmacun yerine bol yeşillik ve limon iste.' },
      { ad: 'Mercimek çorbası ve bir lahmacun', kalemler: [['mercimek-corbasi', /^1 kase/], ['lahmacun', /^1 adet/]], ipucu: 'Çorbayla başla; doyunca durmak kolaylaşır.' },
      { ad: 'Yarım kuşbaşılı pide ve salata', kalemler: [['pide-kusbasili', /^1 adet/, 0.5, 'Yarım pide'], ['coban-salata', /^1 porsiyon/]], ipucu: 'Pidenin yarısını ye, kalanını paket yaptır.' },
    ],
  },
  esnaf: {
    ad: 'Esnaf lokantası', bulunma: 'Esnaf lokantasında', cip: 'Esnaf lokantası',
    secimler: [
      { ad: 'Mercimek çorbası ve zeytinyağlı fasulye', kalemler: [['mercimek-corbasi', /^1 kase/], ['zeytinyagli-taze-fasulye', /^1 porsiyon/], ['beyaz-ekmek', /^1 dilim/]], ipucu: 'Ekmeği tek dilimle sınırla.' },
      { ad: 'Tavuk sote ve çoban salata', kalemler: [['tavuk-sote', /^1 porsiyon/], ['coban-salata', /^1 porsiyon/]], ipucu: 'Pilav yerine salata iste.' },
      { ad: 'Kuru fasulye, yarım pilav ve cacık', kalemler: [['kuru-fasulye', /^1 porsiyon/], ['pirinc-pilavi', /^1 porsiyon/, 0.5, 'Yarım porsiyon'], ['cacik', /^1 porsiyon/]], ipucu: 'Pilavın yarısı yeter; yanına cacık iste.' },
      { ad: 'Türlü ve yoğurt', kalemler: [['turlu', /^1 porsiyon/], ['yogurt-tam-yagli', /^1 kase/]], ipucu: 'Sulu yemeği bol sebzeli seç, ekmeği tabağa alma.' },
    ],
  },
  fastfood: {
    ad: 'Fast food', bulunma: 'Fast food mekânında', cip: 'Fast food',
    secimler: [
      { ad: 'Izgara tavuklu salata', kalemler: [['tavuklu-salata', /^1 porsiyon/]], ipucu: 'Sosu yanında iste, yarısını kullan.' },
      { ad: 'Tavuk burger ve şekersiz kola', kalemler: [['tavuk-burger', /^1 adet/], ['kola-zero', /kutu/]], ipucu: 'Patatesi atla; içecek şekersiz olsun.' },
      { ad: 'Hamburger ve ayran', kalemler: [['hamburger', /^1 adet/], ['ayran', /su bardağı/]], ipucu: 'Menü yerine tek burger iste.' },
      { ad: 'İki dilim margarita pizza', kalemler: [['pizza-margarita', /^1 dilim/, 2, '2 dilim']], ipucu: 'İki dilimde dur, yanına salata al.' },
    ],
  },
  balikci: {
    ad: 'Balıkçı', bulunma: 'Balıkçıda', cip: 'Balıkçı',
    secimler: [
      { ad: 'Izgara levrek ve mevsim salata', kalemler: [['levrek-izgara', /^1 porsiyon/], ['mevsim-salata', /^1 porsiyon/]], ipucu: 'Kızartma yerine ızgara iste.' },
      { ad: 'Izgara çipura ve roka', kalemler: [['cipura-izgara', /^1 porsiyon/], ['roka-salatasi', /^Yarım porsiyon/]], ipucu: 'Ekmeği tabağa alma; limon bol olsun.' },
      { ad: 'Karides ve mevsim salata', kalemler: [['karides', /^1 porsiyon/], ['mevsim-salata', /^1 porsiyon/]], ipucu: 'Tereyağlı güveç yerine ızgara ya da haşlama iste.' },
      { ad: 'Izgara hamsi ve bir dilim ekmek', kalemler: [['hamsi-izgara', /^1 porsiyon/], ['beyaz-ekmek', /^1 dilim/]], ipucu: 'Mezede zeytinyağlılardan iki çeşitte dur.' },
    ],
  },
  kafe: {
    ad: 'Kafe ya da pastane', bulunma: 'Kafede ve pastanede', cip: 'Kafe ya da pastane',
    secimler: [
      { ad: 'Küçük boy yağsız latte', kalemler: [['latte-yagsiz', /küçük boy/]], ipucu: 'Şurup ekletme.' },
      { ad: 'Sade Türk kahvesi ve sütlaç', kalemler: [['turk-kahvesi-sade', /fincan/], ['sutlac', /kase/]], ipucu: 'Tatlıyı kahveyle yavaş ye.' },
      { ad: 'Kaşarlı tost ve çay', kalemler: [['tost-kasarli', /^1 adet/], ['cay-sekersiz', /çay bardağı/]], ipucu: 'Patates yerine domates ve salatalık iste.' },
      { ad: 'Yarım dilim cheesecake ve filtre kahve', kalemler: [['cheesecake', /^1 dilim/, 0.5, 'Yarım dilim'], ['filtre-kahve', /kupa/]], ipucu: 'Tatlıyı bölüş, yarısı yeter.' },
    ],
  },
  donerci: {
    ad: 'Dönerci', bulunma: 'Dönercide', cip: 'Dönerci',
    secimler: [
      { ad: 'Yarım porsiyon et döner, salata ve ayran', kalemler: [['doner-et', /^Yarım porsiyon/], ['coban-salata', /^1 porsiyon/], ['ayran', /su bardağı/]], ipucu: 'Ekmeksiz porsiyon iste, yanına salata ve ayran.' },
      { ad: 'Tavuk dürüm ve ayran', kalemler: [['durum-doner-tavuk', /^1 adet/], ['ayran', /su bardağı/]], ipucu: 'Dürümü patatessiz iste.' },
      { ad: 'Pilav üstü tavuk döner', kalemler: [['pilav-ustu-tavuk-doner', /^1 porsiyon/]], ipucu: 'Pilavın yarısını ye, etin hepsini.' },
      { ad: 'Yarım İskender ve ayran', kalemler: [['iskender', /^Yarım porsiyon/], ['ayran', /su bardağı/]], ipucu: 'Tereyağını az döktür.' },
    ],
  },
};
export const MEKAN_SIRASI = ['kebapci', 'pideci', 'esnaf', 'fastfood', 'balikci', 'kafe', 'donerci'];

// ---------- Anlama (sade metin: bedenSohbet.sadelestir) ----------
const MEKAN_KALIP = [
  ['kebapci', /(^| )(kebapci|kebabci|ocakbasi|kebap salonu)/],
  ['pideci', /(^| )(pideci|lahmacuncu|pide salonu|pide ya da lahmacun)/],
  ['esnaf', /(^| )(esnaf|lokanta|ev yemekleri)/],
  ['fastfood', /(^| )(fast ?food|fastfood|burgerci|hamburgerci|pizzaci|pizzeria|mcdonald|burger king)/],
  ['balikci', /(^| )(balikci|balik restoran|balik lokanta)/],
  ['kafe', /(^| )(kafe(?!in)|cafe|kahveci|pastane|patisserie)/],
  ['donerci', /(^| )(donerci|durumcu)/],
];
// Mekân sorulduktan sonra tek kelimelik cevap ("balık", "pide") da yeter
const GEVSEK = [['kebapci', /(^| )(kebap|kebab|sis)/], ['pideci', /(^| )(pide|lahmacun)/], ['fastfood', /(^| )(burger|hamburger|pizza)/], ['balikci', /(^| )balik/], ['kafe', /(^| )(kahve|tatli)/], ['donerci', /(^| )(doner|durum)/]];
export function mekanBul(n, { gevsek = false } = {}) {
  const t = String(n || '');
  for (const [k, re] of MEKAN_KALIP) if (re.test(t)) return k;
  if (gevsek) for (const [k, re] of GEVSEK) if (re.test(t)) return k;
  return null;
}
// Dışarıda yeme cümlesi: mekân adı ya da "dışarıdayım", "restorandayım", "yemeğe çıktık", "başka mekân". Yalnız
// "dışarıda" yetmez ("dışarıda yürüdüm"): yanında yeme sözü olmalı ("dışarıda ne yesem", "akşam dışarıda yiyeceğim").
const GENEL = /(^| )(disaridayim|disardayim|disaridayiz|disardayiz|restoran|restaurant|yemege (cik|git|gid)|baska mekan|mekan sec)/;
const DISARIDA = /(^| )(disarida|disarda|disari)( |$)/;
const YEME = /(^| )(ye|yi|yemek|yemege|yesem|yiyecek|yiyorum|yiyelim|yiyecegim|yiyecegiz|ogle|aksam|kahvalti|ogun|siparis)/;
export const disaridaCumlesi = (n) => { const t = String(n || ''); return !!mekanBul(t) || GENEL.test(t) || (DISARIDA.test(t) && YEME.test(t)); };

// ---------- Hesap (yalnız foods.js) ----------
function kalemYap([id, re, carpan = 1, etiket = null]) {
  const b = besinBy.get(id);
  if (!b) throw new Error(`mebraDisarida: ${id} foods.js'te yok`);
  const p = b.por.find(([a]) => re.test(a));
  if (!p) throw new Error(`mebraDisarida: ${id} porsiyonu ${re} yok`);
  const g = Math.round(p[1] * carpan);
  return { fid: id, ad: b.ad, g, por: etiket || p[0], mik: 1, ...besinDeger(b, g) };
}
// "biraz aşar": kalanı en çok bu kadar geçen seçim (bir ara öğün kadar)
export const BIRAZ_ASAR = 250;
export function secimDurumu(k, kalan) {
  if (kalan == null) return null;
  if (k <= kalan) return 'sigar';
  return k - kalan <= BIRAZ_ASAR ? 'biraz' : 'fazla';
}
// Bir mekânın seçimleri, en hafiften: { mekan, ad, bulunma, secimler: [{ i, ad, ipucu, kalemler, k, p, durum }] }
export function disaridaOner(mekan, { kalan = null } = {}) {
  const m = MEKANLAR[mekan];
  if (!m) return null;
  const secimler = m.secimler.map((x, i) => {
    const kalemler = x.kalemler.map(kalemYap);
    const k = kalemler.reduce((t, a) => t + a.k, 0);
    const p = Math.round(kalemler.reduce((t, a) => t + a.p, 0));
    return { i, ad: x.ad, ipucu: x.ipucu, kalemler, k, p, durum: secimDurumu(k, kalan) };
  }).sort((a, b) => a.k - b.k || a.i - b.i);
  return { mekan, ad: m.ad, bulunma: m.bulunma, secimler };
}
// Karttan seçilen: mekân ve tanımdaki sıra (i)
export function disaridaSecimi(mekan, i) {
  return disaridaOner(mekan)?.secimler.find((x) => x.i === i) || null;
}
