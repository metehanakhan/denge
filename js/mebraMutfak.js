// Mebran'ın mutfağı (22 Aralık, kullanıcı: "Mebran bir ürün sorsak detaylarını bilir mi, yeni eklenen tariflere göre yemek
// hazırlatabilir mi, yeniliklerden öğrensin"). Beş iş, tek dosya; tek bağlantı noktası js/mebraDiyalog.js karar():
//   ürün ve besin   kalori, protein, karbonhidrat, yağ, porsiyonlar, değerin kaynağı, tahmini olup olmadığı, kişinin kaçındığı alerjen
//   tarif           kişi sayısına göre malzeme, adım adım yönlendirme, eksik malzeme, bitince onay kartıyla öğüne ekleme
//   eldeki malzeme  kişiye uygun tarif seçme, malzeme ekleyip çıkarma
//   hazır menüler   listesi, içeriği (kişinin hedefine ölçekli), güne ekleme kartı
//   yenilikler      sürüm notlarından (js/surumNotlari.js)
// Kural: hiçbir ürün, tarif ya da menü burada ya da modelde EZBERDE DEĞİL. Her soru uygulamanın o anki verisinden aranır
// (foods.js, tarifler.js, yemekTarifleri.js, menuler.js); sonradan eklenen kayıt eğitim gerektirmeden bulunur
// (tests/mebra-mutfak.test.mjs). Bulunamayan değer söylenmez, tahmini değer "tahmini" diye yazılır.
// Güvenlik önce: karar() acil durum, kriz, yeme bozukluğu ve ilaç işaretlerine bakmadan bu dosyayı çağırmaz.
import { FOODS, PISMEMIS, paketliDinle } from './foods.js';
import { yalinBul } from './yalinAd.js';
import { store, anahtar } from './store.js';
import { besinDeger, gunHedefi, gunToplam, plan, kayitModu } from './calc.js';
import { sayi, ondalik, iki } from './ui.js';
import { sadelestirZ } from './mebraZeka.js';
import { sayilariCevir, besinKalemleri, ogunBul } from './mebraKomut.js';
import { tarifler, tarifBul } from './tarifler.js';
import { YEMEK_TARIFLERI, yemekTarifHesabi } from './yemekTarifleri.js';
import * as EKT from './tariflerEk.js';
import { oturumKacin, tarifDetayi, tarifBilgi, porsiyonKalemi, sureYaz, tercihOku as sevilmeyen, kategoriBul, kategoriTarifleri, KATEGORI, tarifGorsel } from './mebraTarif.js';
import { malzemeyleTarif } from './mebraMenu.js';
import { eylemTuruEkle } from './mebraEylem.js';
import { icerikBul, alerjenYazi, tercihOku, tercihYaz, tercihUyar, tercihBos } from './alerjen.js';
import { MENULER, MENU_TURLERI, MENU_SUZGEC, menuListesi, menuOzellikleri, menuOlcekle } from './menuler.js';
import { kaynakNotu, kaynakSinifi } from './besinKaynak.js';
import { icerikKaydi, icerikVarMi } from './mebraIcerik.js';
import { miktar } from './mebraUrun.js';
import { SURUM_NOTLARI } from './surumNotlari.js';
import { SURUM, surumKarsilastir } from './surum.js';
import { icecekOku, icecekCevabi, icecekCip } from './mebraIcecek.js';
import { besinKutusu } from './mebraKutuSec.js'; // karşılıklı içe aktarma: ikisi de yalnız işlev içinde kullanılır

const kc = (x) => `${sayi(Math.round(x || 0))} kcal`;
const yalin = (x) => String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const kucuk = (x) => x.charAt(0).toLocaleLowerCase('tr') + x.slice(1);
const buyuk = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
const veli = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, niyet: 'mutfak', ...ek });
const OGUN_YON = { kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' };
const OGUN_AD = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
const saatOgunu = (h) => (h >= 5 && h < 11 ? 'kahvalti' : h < 16 && h >= 11 ? 'ogle' : h >= 16 && h < 22 ? 'aksam' : 'ara');

// =====================================================================================================================
// 1. Canlı arama: ad listesinden dizin kurar. Liste büyür ya da değişirse dizin kendiliğinden yeniden kurulur.
// =====================================================================================================================
const EKLER = ['larindan', 'lerinden', 'larinin', 'lerinin', 'sindan', 'sinden', 'sundan', 'larin', 'lerin', 'larda', 'lerde', 'sinin', 'sunun', 'sinda', 'sinde', 'sunda', 'inda', 'inde', 'unda', 'unde', 'indan', 'inden', 'ndan', 'nden', 'lari', 'leri', 'lar', 'ler', 'nin', 'nun', 'dan', 'den', 'tan', 'ten', 'nda', 'nde', 'yla', 'yle', 'sini', 'sunu', 'sina', 'sine', 'suna', 'da', 'de', 'ta', 'te', 'in', 'un', 'si', 'su', 'yi', 'yu', 'ya', 'ye', 'i', 'u', 'a', 'e'];
const YUMUSAK = { g: 'k', b: 'p', d: 't' };
// Sözün kendisi (1) ve ek atılmış hâlleri (0.9; yalnız tek harf atıldıysa 0.8)
const govdeler = (w) => {
  const m = new Map([[w, 1]]);
  if (/\d/.test(w)) return m;
  for (const e of EKLER) if (w.length - e.length >= (e.length === 1 ? 3 : 3) && w.endsWith(e)) {
    const k = w.slice(0, -e.length), p = e.length === 1 ? 0.88 : 0.9;
    if (!m.has(k)) m.set(k, p);
    const y = YUMUSAK[k.at(-1)]; if (y && !m.has(k.slice(0, -1) + y)) m.set(k.slice(0, -1) + y, p);
  }
  return m;
};
const sozler = (x) => sadelestirZ(String(x || '').replace(/[&/+-]/g, ' ')).split(' ').filter(Boolean);
const harfFarki = (a, b) => { // yer değiştirme dahil tek hata
  if (Math.abs(a.length - b.length) > 1) return 9;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
  const ka = x - i + 1, kb = y - i + 1;
  return ka <= 1 && kb <= 1 ? 1 : ka === 2 && kb === 2 && a[i] === b[i + 1] && a[i + 1] === b[i] ? 1 : 9;
};
const BAGLAC = new Set(['ve', 'ile', 'usulu', 'icin']);
// ayar: { liste: () => kayıtlar, anahtar, ad, ek, marka }
const adKumesi = (l) => [...new Set(l.filter((w) => !BAGLAC.has(w)))].sort().join(' ');
// Çeşidi söylenmeyen yiyecekte en bilinen hâli gelir ("latte" → tam yağlı sütlü; soya ya da yulaf sütlü değil)
const CESIT = (ic) => ([...ic].some((w) => /^(soya|yulaf|badem|yagsiz|light|sekersiz|laktozsuz|glutensiz|kuru|haslanmis|konserve|dondurulmus)$/.test(w)) ? -0.05 : [...ic].some((w) => /^(tam|sade|vanilyali|klasik|orta)$/.test(w)) ? 0.03 : 0);
function dizinYap(ayar) {
  let d = null, imza = '';
  const kur = () => {
    const l = ayar.liste(); const im = `${l.length}|${ayar.anahtar(l[0] || {})}|${ayar.anahtar(l.at(-1) || {})}`;
    if (d && im === imza) return d;
    imza = im;
    const kayit = l.map((b) => {
      const ad = String(ayar.ad(b)); const marka = ayar.marka?.(b);
      const ana = [...new Set(sozler(yalin(ad)))].filter((w) => !BAGLAC.has(w)); const ic = sozler((ad.match(/\(.*?\)/g) || []).join(' ')); const ek = new Set(sozler(ayar.ek?.(b)));
      const m = new Set(marka ? sozler(marka) : []); const g = new Map(); // gövde → [ana söz sırası, ağırlık]
      ana.forEach((w, i) => { for (const [k, p0] of govdeler(w)) { const p = p0 < 1 && i === ana.length - 1 && /^(s?[iu]|[kpt]?)$/.test(w.slice(k.length)) ? 0.98 : p0; if (!g.has(k) || g.get(k)[1] < p) g.set(k, [i, p]); } });
      return { b, ana, ic: new Set(ic), ek, m, g, duz: ana.join(' ') };
    });
    const ters = new Map(); const say = new Map();
    kayit.forEach((x, i) => { for (const k of new Set([...x.g.keys(), ...x.ic, ...x.ek])) { if (!ters.has(k)) ters.set(k, []); ters.get(k).push(i); } for (const w of x.ana) say.set(w, (say.get(w) || 0) + 1); });
    const tam = new Map(); for (const x of kayit) { const k = adKumesi(sozler(ayar.ad(x.b))); if (!tam.has(k) || (tam.get(k).m.size && !x.m.size)) tam.set(k, x); }
    d = { kayit, tam, ters, say, sozcuk: [...say.keys()].filter((w) => w.length >= 5), genel: new Set(kayit.filter((x) => !x.m.size).flatMap((x) => x.ana)) };
    return d;
  };
  // Döner: [{ b, puan, soru: sorudaki sözlerin kapsanan payı, ad: adın kapsanan payı, eksik: [söz] }]
  const ara = (q, sinir = 6) => {
    const { kayit, ters, say, sozcuk, genel } = kur(); const t = q.filter((w) => w && !BAGLAC.has(w)); if (!t.length) return [];
    const N = kayit.length; const idf = (w) => Math.log(1 + N / (1 + (say.get(w) || 0)));
    const g = t.map((w) => { const v = govdeler(w); if (![...v.keys()].some((k) => ters.has(k)) && w.length >= 5) for (const z of sozcuk) if (z[0] === w[0] && harfFarki(w, z) === 1) v.set(z, 0.7); return v; });
    const aday = new Set(); for (const v of g) for (const k of v.keys()) for (const i of ters.get(k) || []) aday.add(i);
    const r = [];
    for (const i of aday) {
      const x = kayit[i]; const dolu = new Map(); let soru = 0, top = 0, yer = 0, bas = 0; /* bas: Türkçede asıl ad sondadır ("kahve" → Türk kahvesi, kahve kreması değil) */ const eksik = [];
      t.forEach((w, j) => {
        let en = 0, hangi = -1;
        for (const [k, p] of g[j]) { const a = x.g.get(k); if (a && a[1] * p > en) { en = a[1] * p; hangi = a[0]; } }
        const ag = 1 + idf(w) / 6; top += ag;
        if (en >= 0.6) { soru += ag * en; if (hangi === x.ana.length - 1) bas = 0.15; dolu.set(hangi, Math.max(dolu.get(hangi) || 0, en)); if (hangi === j) yer++; return; }
        for (const k of g[j].keys()) if (x.ic.has(k)) { soru += ag * 0.8; return; } else if (x.ek.has(k)) { soru += ag * 0.6; return; }
        eksik.push(w);
      });
      if (!dolu.size && soru < 0.5) continue;
      let ad = 0, adT = 0; const icPay = x.ic.size ? [...x.ic].filter((w) => t.includes(w)).length / x.ic.size : 0; x.ana.forEach((w, k) => { const ag = 1 + idf(w) / 6; adT += ag; ad += ag * (dolu.get(k) || 0); });
      // Marka söylenmediyse adın marka dışı kısmının tamamı da tam addır ("biskrem" → Ülker Biskrem)
      const oz = x.ana.map((w, k) => k).filter((k) => !x.m.has(x.ana[k])); const ozPay = oz.length ? oz.reduce((t, k) => t + (dolu.get(k) || 0), 0) / oz.length : 0;
      const markaVar = [...x.m].some((w) => !genel.has(w) && [...dolu.keys()].some((k) => x.ana[k] === w));
      const S = soru / top, A = Math.max(adT ? ad / adT : 0, x.m.size ? ozPay * 0.97 : 0);
      r.push({ b: x.b, soru: S, ad: A, eksik, markaVar: markaVar || (x.m.size > 0 && ozPay >= 0.8 && oz.some((k) => dolu.has(k) && !genel.has(x.ana[k]))), markali: x.m.size > 0, puan: S * 2 + A + (yer ? 0.05 : 0) + bas + (x.m.size ? (markaVar || (ozPay >= 0.8 && oz.some((k) => dolu.has(k) && !genel.has(x.ana[k]))) ? 0.1 : -0.45) : 0) - x.ic.size * 0.01 + (x.ic.size && !icPay && !x.m.size ? CESIT(x.ic) : 0) + icPay * 0.3 + (ayar.ekPuan?.(x.b) || 0) });
    }
    return r.sort((a, b) => b.puan - a.puan || a.b.ad?.length - b.b.ad?.length).slice(0, sinir);
  };
  // Adın aynısı (parantez içi dahil, söz sırası önemsiz) her puanlamadan önce gelir
  const tamBul = (q) => (q.length ? kur().tam.get(adKumesi(q)) || null : null);
  return { ara, tamBul, kur, sifirla: () => { d = null; } };
}
const besinler = () => [...(store.get().ozel || []), ...FOODS];
const BESIN = dizinYap({ liste: besinler, anahtar: (b) => b.id, ad: (b) => b.ad, ek: (b) => b.arama, marka: (b) => b.marka, ekPuan: (b) => (b.kat === 'Tatlılar' && /\(tatlı\)/.test(b.ad) ? -0.06 : 0) + (/(çiğ|kuru)/i.test(b.ad) && !b.marka ? -0.04 : 0) });
paketliDinle(() => BESIN.sifirla());
// Tarifler: iki kaynağın o anki kayıtları
export const tumTarifler = () => [...Object.keys(YEMEK_TARIFLERI).filter((id) => YEMEK_TARIFLERI[id].adimlar?.length).map((id) => ({ k: `y:${id}`, ad: besinAdi(id) })), ...tarifler().filter((t) => t.adimlar?.length).map((t) => ({ k: `h:${t.id}`, ad: t.ad }))].filter((x) => x.ad);
const adBellek = new Map();
const besinAdi = (id) => { if (!adBellek.has(id)) { const f = FOODS.find((x) => x.id === id); if (!f) return null; adBellek.set(id, f.ad); } return adBellek.get(id); };
const TARIF = dizinYap({ liste: tumTarifler, anahtar: (x) => x.k, ad: (x) => x.ad, ekPuan: (x) => (x.k?.startsWith('y:') ? 0.02 : 0) });
const MENU = dizinYap({ liste: () => MENULER, anahtar: (m) => m.id, ad: (m) => m.ad });

// =====================================================================================================================
// 2. Kişi: kalan kalori, kaçındıkları, sağlık yanıtları
// =====================================================================================================================
const ALERJEN_SOZ = [
  ['gluten', /(^| )(gluten[a-z]*|colya[kg][a-z]*|bugday[a-z]*)/], ['sut', /(^| )(sut|sute|sutten|sut urun[a-z]*|laktoz[a-z]*|peynir[a-z]*)( |$)/], ['yumurta', /(^| )yumurta[a-z]*/],
  ['kuruyemis', /(^| )(kuruyemis[a-z]*|findi[kg][a-z]*|ceviz[a-z]*|badem[a-z]*|kaju[a-z]*|(antep )?fisti[kg][a-z]*)/], ['yerfistigi', /(^| )(yer ?fisti[a-z]*|fisti[kg][a-z]*|kuruyemis[a-z]*)/], ['susam', /(^| )(susam[a-z]*|tahin[a-z]*)/],
  ['balik', /(^| )(bali[kg][a-z]*|deniz urun[a-z]*)/], ['kabuklu', /(^| )(karides[a-z]*|kabuklu[a-z]*|midye[a-z]*|deniz urun[a-z]*)/], ['soya', /(^| )soya[a-z]*/], ['kereviz', /(^| )kereviz[a-z]*/], ['hardal', /(^| )hardal[a-z]*/],
];
export const ALERJI = /(^| )(alerji[a-z]*|intolerans[a-z]*|hassasiyet[a-z]*|colya[kg][a-z]*|dokunuyo[a-z]*)( |$)/;
// Alerjinin adı "alerji" sözünün hemen önünde aranır ("süt alerjim var, evde yumurta var" yumurtayı elemez); orada yoksa bütün cümlede
export function alerjiBul(n) {
  if (!ALERJI.test(n)) return []; const w = n.split(' '); const i = w.findIndex((x) => ALERJI.test(x)); let on = w.slice(Math.max(0, i - 5), i + 1); const k = on.findLastIndex((x) => /^(var|evde|elimde|dolapta|ama)$/.test(x)); if (k >= 0) on = on.slice(k + 1);
  const bul = (m) => ALERJEN_SOZ.filter(([, re]) => re.test(m)).map(([id]) => id); const l = bul(on.join(' ')); return l.length ? l : bul(n);
}
const GRUPTAN = { 'g:gluten': ['gluten'], 'g:laktoz': ['sut'], 'g:kuruyemis': ['kuruyemis', 'yerfistigi'], 'g:balik': ['balik', 'kabuklu'] };
export function kisiOku(s, n = '', oturum = []) {
  const t = tercihOku(s); const kacin = new Set(t.kacin); let diyet = t.diyet; const kayitli = new Set(kacin);
  for (const g of s.mebra?.tanisma?.kacin || []) for (const x of GRUPTAN[g] || []) { kacin.add(x); kayitli.add(x); }
  const yazilan = [], istenen = []; // istenen: "glutensiz", "sütsüz" (alerji değil, o soruya özel)
  for (const id of alerjiBul(n)) { kacin.add(id); yazilan.push(id); }
  if (/(^| )[a-z]*(siz|suz)( |$)/.test(n)) for (const [id, re] of ALERJEN_SOZ) { const m = n.match(re); if (m && /(siz|suz)$/.test(m[0].trim()) && !yazilan.includes(id)) { kacin.add(id); istenen.push(id); } }
  for (const id of oturum) { kacin.add(id); if (!yazilan.includes(id)) yazilan.push(id); }
  if (/(^| )vegan[a-z]*/.test(n)) diyet = 'vegan'; else if (!diyet && /(^| )(vejetaryen|vejeteryan|etsiz)[a-z]*/.test(n)) diyet = 'vejetaryen';
  const sg = s.profil?.saglik || {}; const bugun = anahtar(); const kayit = kayitModu(s.profil);
  let kalan = null; try { if (!kayit) kalan = Math.round(gunHedefi(bugun, plan(s.profil)) - gunToplam(bugun).k); } catch { kalan = null; }
  return { t: { diyet, kacin: [...kacin] }, kayitli, yazilan, istenen, sg, kayit, kalan, sevme: new Set(sevilmeyen().sevme) };
}
const kacinMetni = (K) => [K.t.diyet === 'vegan' ? 'hayvansal ürün' : K.t.diyet === 'vejetaryen' ? 'et ve balık' : null, K.t.kacin.length ? alerjenYazi(K.t.kacin) : null].filter(Boolean).join(', ');
const hamTarif = (k) => { const [q, id] = String(k).split(/:(.*)/s); return q === 'h' ? tarifBul(id) : YEMEK_TARIFLERI[id]; };
export function tarifIcerik(k) { const t = hamTarif(k); return t ? t.icerik || icerikBul(t.malzemeler) : { alerjen: [], bilinmeyen: ['?'] }; }
const tuzMg = (k) => { const [q, id] = k.split(/:(.*)/s); return (q === 'h' ? tarifBul(id)?.deger.s : yemekTarifHesabi(id)?.porsiyonDeger.s) || 0; };
const uygun = (k, K) => (!K.haric?.length || !tarifDetayi(k)?.malzemeler.some((m) => K.haric.some((h) => malzemeUyar(m.ad, h)))) && tercihUyar(tarifIcerik(k), K.t) && (!K.t.diyet && !K.t.kacin.length ? true : !K.sevme.has(k));
// Sağlık yanıtına göre öneriden düşenler: tansiyon ve kalpte çok tuzlu, şekerde tatlı (adıyla sorulursa yine açılır)
const saglikUygun = (k, K) => !((K.sg.tansiyon || K.sg.kalp || K.sg.bobrek) && tuzMg(k) > 800) && !((K.sg.diyabet || K.sg.insulin) && KATEGORI.tatli && kategoriTarifleri('tatli').includes(k));
const uyari = (k, K) => { const i = tarifIcerik(k); const l = K.t.kacin.filter((a) => i.alerjen.includes(a)); const p = [];
  if (l.length) p.push(`Dikkat: bu tarifte ${alerjenYazi(l)} var, sen bundan kaçınıyorsun.`); else if (K.t.diyet && !i[K.t.diyet]) p.push(`Bu tarif ${K.t.diyet} değil.`);
  if ((K.sg.tansiyon || K.sg.kalp) && tuzMg(k) > 800) p.push('Tuzu yüksekçe; tansiyonun için eklenen tuzu yarıya indir.');
  return p.join(' '); };

// =====================================================================================================================
// 3. Ürün ve besin bilgisi
// =====================================================================================================================
const OGE = [['p', /^protein[a-z]*$/, 'protein'], ['c', /^(karbonhidrat|karb)[a-z]*$/, 'karbonhidrat'], ['sk', /^seker(i|inin|den)?$/, 'şeker'], ['f', /^yag(i|inin)?$/, 'yağ'], ['l', /^(lif|lifi|posa|posasi)$/, 'lif'], ['s', /^(tuz|tuzu|sodyum|sodyumu)$/, 'tuz'], ['k', /^(kalori[a-z]*|kcal)$/, 'kalori']];
const SORU_SOZ = new Set(('kac ne nedir neler kadar var mi mu mudur midir icinde iceriyor icerir icerigi degeri degerleri degerini deger besin besinleri detay detayi detaylari detayli bilgi bilgisi bilgileri bilgisini hakkinda ver verir verebilir misin musun soyle soyler anlat anlatir goster bana bir tane adet porsiyon porsiyonu '
  + 'paket paketi paketinde paketin kutu kutusu sise sisesi gram gr ml gramda graminda gramin 100 yarisi yarim peki ya bu su sunu bunu onu acaba lutfen toplam yaklasik ortalama eder tam olarak nasil bir seydir urun urunu urunun urununun marka markali tanitir tani biliyor bilir merak ettim ediyorum istiyorum orani miktari icindeki yaklasik ogrenmek kacta gelir makro makrolari ozellikleri ozelligi olan olarak tanesi tanesinde dilim dilimi dilimde kase kasesi bardak bardagi yesem yersem icsem icersem iceyim alirim almis olurum bu').split(' '));
const DEGER_IST = /(^| )(kac (kalori|kcal|protein|karbonhidrat|yag|seker|lif|tuz|gram)|kalori[a-z]*|kcal|protein[a-z]*|karbonhidrat[a-z]*|yagi|sekeri|lifi|tuzu|sodyumu?|(ne kadar|kac gram) (yag|seker|lif|tuz)|besin deger[a-z]*|degerleri|detay[a-z]*|makro(lari)?|ozellikleri)( |$)/;
const BILGI_IST = /(hakkinda (bilgi|ne)|bilgi(si|sini|lerini)? (ver|goster)|detay[a-z]*|(^| )(nedir|tanit|anlat|goster|bilir mi|biliyor m)[a-z]*)( |$)/;
const KISISEL = /(^| )(gunde|gunluk|haftada|haftalik|hedef[a-z]*|kaldi|kalan[a-z]*|kalorim|proteinim|bugun|dun|yedim|yedik|ictim|aldim|almali[a-z]*|almam|almaliyim|yemeli[a-z]*|yakar|yakarim|yaktim|yakmak|yakilir|yurudum|yuruyus|kosu|spor|egzersiz|adim|dakika|ihtiyac[a-z]*|lazim|gerek[a-z]*|yeter[a-z]*|kilo|kg|vermek|zayifla[a-z]*|ekle|kaydet|yaz|sil|acigi|acik|ortalamam|en|hangi|hangisi|hangisinde|daha|yerine|alternatif[a-z]*|oner[a-z]*|listele|liste|altinda|ustunde|zararli|saglikli|faydali|yararli|neden|niye|niçin|olur|olmaz|iyi|kotu)( |$)/;
const ICERIK_SOR = /(icindekiler|icinde ne(ler)? var|alerjen|katki|gluten (var|iceri)|vegan mi|palm|nova|nutri|laktoz (var|iceri)|tatlandirici|iz miktar)/;
const YOK_SOZ = new Set(['icin', 'yani', 'ise', 'de', 'da', 'ki', 'ben', 'sen', 'benim', 'icinden', 'simdi', 'bide', 'birde', 'hem', 'tabak', 'tabagi', 'tabaginda']);
const birim = (b) => (/ml/.test(b.por?.[0]?.[0] || '') || ['İçecekler', 'Kahve & Çay'].includes(b.kat) ? 'ml' : 'g');
const tuzG = (mg) => { const t = (mg || 0) * 2.5 / 1000; return `${t >= 0.005 && t < 0.1 ? iki(t) : ondalik(t)} g`; };
const porAdi = (b, mk) => (/^\d+ (g|ml)$/.test(mk.ad) || new RegExp(`\\d ?${birim(b)}`).test(mk.ad) ? mk.ad : `${mk.ad} (${ondalik(mk.g)} ${birim(b)})`);
// Değerin nereden geldiği ve kesinliği: { tahmini, metin }
export function kaynakBilgisi(b) {
  if ((store.get().ozel || []).some((x) => x.id === b.id)) return { tahmini: false, metin: 'Kaynak: senin eklediğin yemek.' };
  if (b.yk) return { tahmini: true, metin: 'Bu değerler tahmini: zincirin kendi tablosu değil, benzer tariflerin ortalaması.' };
  if (b.marka) return b.th ? { tahmini: true, metin: 'Bu değerler tahmini: ürünün etiketiyle doğrulanamadı, paketin üstündekini esas al.' }
    : { tahmini: false, metin: `Kaynak: ${b.kaynak ? 'markanın yayımladığı tablo' : 'ürünün etiketi'}.${b.st ? ' Tuz değeri yaklaşık.' : ''}` };
  if (b.kaynak) return { tahmini: true, metin: `Kaynak: ${b.kaynak}; tahmini.` };
  const s = kaynakSinifi(b.id), m = kaynakNotu(b.id);
  return s === 'ta' ? { tahmini: true, metin: 'Bu değerler tahmini: Türk kaynağıyla henüz doğrulanmadı.' } : s === 'he' ? { tahmini: true, metin: 'Bu değerler tahmini: ev tarifinin malzemelerinden hesaplandı.' }
    : { tahmini: s === 'yb', metin: `${/^Kaynak|^Yabancı/.test(m) ? m : `Kaynak: ${/^Türkiye/.test(m) ? m : kucuk(m)}`}.` };
}
// Ürünün etiketinde kişinin kaçındığı bir alerjen var mı
const URUN_ALERJEN = { gluten: /gluten|bugday|arpa|cavdar|yulaf|irmik|wheat|barley/, sut: /(^| )(sut|sutu|sut tozu|laktoz|peynir[a-z]*|krema|tereyag[a-z]*|milk|whey)( |$)/, yumurta: /yumurta|egg/, kuruyemis: /findik|ceviz|badem|kaju|antep fistig|sert kabuk|nuts/, yerfistigi: /yer ?fistig|peanut/, susam: /susam|tahin|sesame/, balik: /balik|fish/, kabuklu: /kabuklu|karides|crustacean/, soya: /soya|soy( |$)|soybean/, kereviz: /kereviz|celery/, hardal: /hardal|mustard/ };
function urunUyari(b, K) {
  if (tercihBos(K.t)) return '';
  if (!b.marka) { const i = icerikBul([{ fid: b.id }]); const l = K.t.kacin.filter((a) => i.alerjen.includes(a)); return l.length ? ` Dikkat: içinde ${alerjenYazi(l)} var, sen bundan kaçınıyorsun.` : ''; }
  if (!K.t.kacin.length) return '';
  if (!icerikVarMi(b)) return ` Alerjen bilgisi bende yok; ${alerjenYazi(K.t.kacin)} için paketin arkasını oku.`;
  const x = icerikKaydi(b); const y = sadelestirZ([x.alerjenler, x.icindekiler].flat().filter(Boolean).join(' ')), z = sadelestirZ([x.izEser].flat().filter(Boolean).join(' '));
  const l = K.t.kacin.filter((a) => URUN_ALERJEN[a]?.test(y)), iz = K.t.kacin.filter((a) => !l.includes(a) && URUN_ALERJEN[a]?.test(z));
  return l.length ? ` Dikkat: etiketinde ${alerjenYazi(l)} var, sen bundan kaçınıyorsun.` : iz.length ? ` Dikkat: iz miktarda ${alerjenYazi(iz)} içerebilir.` : x.alerjenler || x.icindekiler ? '' : ` Alerjen bilgisi bende yok; ${alerjenYazi(K.t.kacin)} için paketin arkasını oku.`;
}
// "bir yemek kaşığı", "2 bardak": kaydın kendi porsiyon adlarından
function olcuPor(b, n) { const m = n.match(/(?:^| )(\d+(?:\.\d+)?|yarim|bir)? ?((?:su|cay|yemek|tatli) )?(kasi[kg]|bardak|bardagi|fincan|avuc|kase|dilim|kepce|adet|tane)[a-z]*( |$)/); if (!m || (b.marka && /adet|tane|bardak/.test(m[3]))) return null; const kok = m[3].slice(0, 4), on = (m[2] || '').trim(); const l = (b.por || []).filter(([a]) => sozler(a).some((w) => w.startsWith(m[3] === 'tane' ? 'adet' : kok))); const p = (on ? l.find(([a]) => sozler(a).includes(on)) : m[3].startsWith('kasi') ? l.find(([a]) => /yemek/.test(a)) : null) || l[0]; if (!p) return null; const k = m[1] === 'yarim' ? 0.5 : m[1] && m[1] !== 'bir' ? +m[1] : 1; return { g: p[1] * k, ad: k === 1 ? p[0] : `${k === 0.5 ? 'yarım' : ondalik(k)} ${p[0].replace(/^1 /, '')}` }; }
export function besinBilgisi(b, n, K, { oge = null, benzer = [] } = {}) {
  const op = olcuPor(b, n); const mk = op || miktar(b, n.replace(/(\d) ?(gramim?|gramlik|gramini|graminda|mililitresi|mililitre)(?= |$)/, '$1 g')); const olcusuz = !op && b.marka && n.match(/(?:yemek|tatli|cay) kasi[kg]|su bardag|cay bardag/)?.[0]; // kayıtta olmayan ölçü uydurulmaz
  const d = besinDeger(b, mk.g); const sk = b.sk != null ? (b.sk * mk.g) / 100 : null; const u = birim(b); const k = kaynakBilgisi(b); const ad = b.ad; const g1 = (x) => `${ondalik(Math.round((x || 0) * 10) / 10)} g`;
  const deger = { p: `${g1(d.p)} protein`, c: `${g1(d.c)} karbonhidrat`, sk: sk == null ? null : `${g1(sk)} şeker`, f: `${g1(d.f)} yağ`, l: `${g1(d.l)} lif`, s: `${tuzG(d.s)} tuz` };
  const yok = oge === 'sk' && sk == null;
  const ilk = yok ? `${ad} için şeker değeri bende yok; uydurmak istemem. ${buyuk(porAdi(b, mk))}: ${kc(d.k)}, ${deger.c}.` : oge && oge !== 'k' ? `${ad}, ${porAdi(b, mk)}: ${deger[oge]}. Kalorisi ${kc(d.k)}.` : `${ad}, ${porAdi(b, mk)}: ${kc(d.k)}.`;
  const tk = !b.marka && tarifBulundu(b); const an = `${yalin(ad)}`;
  // Sayıları kutu taşır (js/mebraKutu.js: porsiyon, dağılım, kaynak, öğüne ekleme); yazıda sorulan değer, tahmini notu ve uyarı kalır
  return C([ilk, olcusuz ? 'Bu üründe kaşık ya da bardak ölçüsü kayıtlı değil; gramını kutudan ayarlayabilirsin.' : null, k.tahmini ? k.metin : null, urunUyari(b, K).trim()].filter(Boolean).join('\n'), {
    w: besinKutusu(b, { g: mk.g, ada: yok ? null : oge }),
    niyet: 'urunBilgi', mf: { tip: 'besin', id: b.id }, baglam: { besin: b.id }, adimlar: ['Sorunu okudum', `Kaydı buldum: ${ad}`, `${mk.ad} için hesapladım`, k.tahmini ? 'Değerin tahmini olduğunu gördüm' : 'Değerin kaynağına baktım'],
    ciplar: [...benzer.map((x) => `${x.ad} kaç kalori?`), ...(tk ? [`${an} nasıl yapılır?`] : []), ...(b.marka ? [`${an} içinde ne var?`] : []), 'Kaç kalorim kaldı?'].slice(0, 4),
  });
}
const tarifBulundu = (b) => (YEMEK_TARIFLERI[b.id]?.adimlar?.length ? `y:${b.id}` : null);
const temizle = (n, ek = null) => n.split(' ').filter((w) => w && !SORU_SOZ.has(w) && !YOK_SOZ.has(w) && !/^\d+(\.\d+)?$/.test(w) && !ek?.test(w));
// Sorudan kayıt: { b } | { adaylar } | null. Besin öğesi sözü önce adın parçası sayılır ("zeytin yağı"), olmazsa atılır.
const OLCU_SOZ = /(^| )(?:\d+(?:\.\d+)?|yarim|bir)? ?((?:su|cay|yemek|tatli|kahve) )?(kasi[kg][a-z]*|bardak|bardagi|fincan[a-z]*|avuc|kase|tabak|dilim|kepce|kup|top|kare)(?= |$)/g;
export function besinAra(n) {
  { const y = yalinBul(n.split(' ').filter((w) => !/^(kac|kalori[a-z]*|kcal|ne|kadar|gram|gr|var|mi|mu|peki|icinde|nedir|100|g|protein|karbonhidrat|lif|yag|yagi|tuz|tuzu|seker|sekeri|proteini|lifi)$/.test(w)).join(' ')); if (y) return { b: y, kesin: true, ad: 1, benzer: [] }; } // yalın ad: tek kayıt, js/yalinAd.js
  const x0 = BESIN.tamBul(n.split(' ')) || BESIN.tamBul(temizle(n)) || BESIN.tamBul(temizle(n).filter((w) => !/^(kalori[a-z]*|kcal)$/.test(w) && !OGE.some(([, re]) => re.test(w))));
  if (x0) return { b: x0.b, kesin: true, ad: 1, benzer: [] };
  n = n.replace(OLCU_SOZ, ' ').replace(/\s+/g, ' ').trim();
  const q0 = temizle(n).filter((w) => !/^(kalori[a-z]*|kcal)$/.test(w)); if (!q0.length || q0.length > 14) return null;
  const q1 = q0.filter((w) => !OGE.some(([, re]) => re.test(w)));
  const tam = (r) => r && r.soru >= 0.84 && r.ad >= 0.55 && !r.eksik.length;
  let l = BESIN.ara(q0);
  // Ayrı yazılan bitişik ad: "zeytin yağı", "kara biber"
  for (let i = 0; i + 1 < q0.length; i++) { const y = BESIN.ara([...q0.slice(0, i), q0[i] + q0[i + 1], ...q0.slice(i + 2)]); if (y[0] && !y[0].eksik.length && y[0].soru >= 0.84 && y[0].puan > (l[0]?.eksik.length ? 0 : l[0]?.puan || 0) + 0.2) l = y; }
  if (q1.length && q1.length < q0.length && !(tam(l[0]) && l[0].ad >= 0.8)) l = BESIN.ara(q1);
  const a = l[0]; if (!a) return null;
  // Sorudaki her söz kayıtta karşılık bulmalı; uzun marka adında bir söz eksik kalabilir
  if (a.eksik.length && !(a.markaVar && a.eksik.length === 1 && a.soru >= 0.6)) return null;
  if (a.soru < 0.55) return null;
  if (a.markali && !a.markaVar && a.ad < 0.6) return null;
  const yakin = l.filter((x) => x !== a && x.puan >= a.puan - 0.12 && !x.eksik.length && x.b.ad !== a.b.ad);
  if (a.markali && a.ad < 0.75 && yakin.length) return { adaylar: [a, ...yakin].slice(0, 3).map((x) => x.b) };
  return { b: a.b, kesin: a.soru >= 0.84 && a.ad >= 0.75, ad: a.ad, benzer: a.markali ? [] : l.slice(1).filter((x) => !x.markali && !x.eksik.length && x.puan >= a.puan - 0.3 && x.b.ad !== a.b.ad && (yalin(x.b.ad) === yalin(a.b.ad) || x.ad >= 0.7)).slice(0, 2).map((x) => x.b) };
}
function urunSorusu(ham, n, b, K, X) {
  const ogeler = OGE.filter(([, re]) => n.split(' ').some((w) => re.test(w))); const oge = ogeler.length === 1 ? ogeler[0][0] : null; const mf = b.mf;
  const son = mf?.tip === 'besin' && besinler().find((x) => x.id === mf.id);
  // Az önce konuşulan ürünün devamı: "proteini ne kadar", "100 gramı", "kaynağı ne", "tahmini mi", "tarifi var mı"
  if (son && n.split(' ').length <= 7) {
    const kalan = temizle(n.replace(OLCU_SOZ, ' ').replace(/\s+/g, ' ').trim(), /^(kaynagi|kaynak|nereden|tahmini|tahmin|kesin|dogru|gercek|butun|tum|hepsi|hepsini|tamami|tamaminda|iki|uc|dort|bes|o|onun|bunun|protein[a-z]*|karb[a-z]*|yag[a-z]*|seker[a-z]*|lif[a-z]*|tuz[a-z]*|sodyum[a-z]*|kalori[a-z]*|kcal|mililitre|mililitresi|grami|gramlik|tanesi|geliyor|aliniyor|emin)$/);
    if (!kalan.length && /(kaynag|kaynak|nereden|tahmin|kesin mi|dogru mu|emin)/.test(n)) { const k = kaynakBilgisi(son); return C(k.tahmini ? `Evet, tahmini. ${k.metin.replace(/^Bu değerler tahmini: /, '').replace(/^./, (h) => h.toLocaleUpperCase('tr'))}` : `Tahmini değil. ${k.metin}`, { niyet: 'urunBilgi', mf, baglam: { besin: son.id }, w: besinKutusu(son), ciplar: ['Kaç kalorim kaldı?'], adimlar: ['Değerin kaynağına baktım'] }); }
    if (!kalan.length && (oge || olcuPor(son, n) || /(^| )(\d+|yarisi|yarim|paket[a-z]*|kutu[a-z]*|butun|tum|tamami|hepsi|detay[a-z]*|deger[a-z]*|porsiyon[a-z]*)( |$)/.test(n)) && !KISISEL.test(n)) return besinBilgisi(son, n, K, { oge });
  }
  if (/(^| )(bu|su|o) (urun|besin|deger)[a-z]* .*(tahmin|kesin|dogru)|(deger|urun)[a-z]* .*tahmini mi/.test(n) && !son) return C('Hangi ürünü soruyorsun? Adını yaz; değerin etiketten mi geldiğini, yoksa tahmini mi olduğunu söyleyeyim.', { niyet: 'urunBilgi', mf: null, ciplar: ['Kaç kalorim kaldı?', 'Paket arkasını nasıl okurum?'], adimlar: ['Sorunu okudum'] });
  if (ICERIK_SOR.test(n) || KISISEL.test(n) || /(^| )ne (durumda|alemde)( |$)|(^| )durumum/.test(n) || / (mi|mu) .+ (mi|mu)( |$)/.test(n)) return null;
  const ist = DEGER_IST.test(n) || (oge && /(ne kadar|kac|var mi)/.test(n)); const bilgi = BILGI_IST.test(n); const kisa = n.split(' ').length <= 5;
  if (!ist && !bilgi && !kisa) return null;
  // İki ya da daha çok yemek birlikte sorulduysa ("2 yumurta 1 simit kaç kalori") toplamı eski yol verir
  { const kl = ist && / (ve|ile|artı) |,|\d/.test(` ${ham} `) ? besinKalemleri(ham.replace(/(kaç|kac|kalori\S*|kcal|toplam|eder|besin değeri|protein\S*|ne kadar|\?)/gi, ' ')) : []; if (kl.length > 1) return toplamCevap(kl, oge); }
  if (/ (ve|ile|arti) |,/.test(` ${ham} `)) return null;
  const r = besinAra(n); if (!r) return ist && !bilgi ? markaYok(ham, n) : null;
  if (r.adaylar) return ist || bilgi ? C(`Birkaç ürün buldum; hangisini soruyorsun?`, { niyet: 'urunBilgi', w: { tip: 'besinler', satirlar: r.adaylar.map((x) => ({ id: x.id, v: x.k, alt: `100 ${birim(x)}`, yazi: kc(x.k) })) }, mf: { tip: 'sec', idler: r.adaylar.map((x) => x.id) }, ciplar: r.adaylar.map((x) => `${yalin(x.ad)} kaç kalori?`), adimlar: ['Sorunu okudum', `${r.adaylar.length} benzer ürün buldum`] }) : null;
  // Genel bir yiyeceğin anlatımı bilgi bankasında kalır ("yumurta hakkında bilgi ver"); paketli üründe etiket bilgisi verilir
  if (!ist && !bilgi && r.kesin && !r.b.marka && !/\d/.test(n) && temizle(n).length >= 2 && temizle(n).length === n.split(' ').length) return besinBilgisi(r.b, n, K, { benzer: r.benzer });
  if (!ist && !(r.b.marka && r.kesin && (bilgi || !/\d/.test(n)))) { if (!(bilgi && r.kesin && /(detay|ozellik|besin deger)/.test(n))) return null; }
  // Miktarlı ve çok parçalı porsiyonlarda ("2 yumurta kaç kalori") hazır ayrıştırıcı daha doğru
  { const m = !r.b.marka && /(^| )\d/.test(n) && !/(^| )100 ?(g|gr|gram|ml)/.test(n) ? besinKalemleri(ham) : []; if (m.length === 1 && m[0].fid === r.b.id) return miktarli(r.b, m[0], K, oge); }
  return besinBilgisi(r.b, n, K, { oge, benzer: r.benzer });
}
// "En çok protein hangi besinde": besin listesinin o anki hâlinden, 100 gramda
// "Protein ne durumda", "bugün proteinim ne kadar": kişinin kendi günü, ürün değil
function proteinDurumu(n, s, K) {
  if (K.sg.bobrek || !/^(bugun(ku)? |benim |peki )*protein(im|imi)?( hedefim)?( bugun)? (ne durumda|ne alemde|ne kadar( oldu| kaldi)?|kac( gram)?( oldu| kaldi)?|nasil)$/.test(n) || (/^protein (ne kadar|kac|kac gram)$/.test(n))) return null;
  const p = gunToplam(anahtar()).p, h = plan(s.profil).protein; const kalan = Math.round(h - p); return C(`Bugün ${sayi(Math.round(p))} g protein yazdın, hedefin ${sayi(h)} g${kalan > 0 ? `; ${sayi(kalan)} g kaldı` : '; hedefini tamamladın'}.`, { niyet: 'protein', mf: null, ciplar: ['Proteinli atıştırmalık öner', 'Ne pişireyim?'], adimlar: ['Bugün yazdığın proteini topladım', 'Hedefinle karşılaştırdım'] });
}
function siralama(n) {
  if (!/(^| )en (cok|yuksek|fazla|az|dusuk|zengin) /.test(n) || !/(hangi|neler|nelerde|besin|yiyecek|ne(de|yde)?( |$)|liste)/.test(n) || KAYIT_SOZ.test(n) || /(gofret|biskuvi|cips|cikolata|bar( |$)|marka|kraker|icecek|dondurma|ben|bugun|hafta|yedi[a-z]*|gun )/.test(n)) return null;
  const o = OGE.find(([, re]) => n.split(' ').some((w) => re.test(w) || re.test(w.replace(/li$|lu$/, '')))); if (!o || ['sk', 's'].includes(o[0])) return null; const az = /en (az|dusuk)/.test(n); if (az && o[0] !== 'k') return null;
  const l = FOODS.filter((f) => !f.marka && !PISMEMIS.has(f.id) && !/(çiğ|toz|kuru |kurutul)/i.test(f.ad) && !['Yağ, Sos & Ek', 'İçecekler', 'Kahve & Çay'].includes(f.kat) && f.k > 0 && (!az || f.kat !== 'Sebze')).sort((a, c) => (az ? 1 : -1) * ((a[o[0]] || 0) - (c[o[0]] || 0)));
  const kat = new Map(), sec = []; for (const f of l) { const x = kat.get(f.kat) || 0; if (x >= 2) continue; kat.set(f.kat, x + 1); sec.push(f); if (sec.length === 6) break; }
  const yaz = (v) => (o[0] === 'k' ? kc(v) : `${ondalik(v || 0)} g`);
  return C(`100 gramda ${az ? 'en az' : 'en çok'} ${o[2]} içerenlerden bazıları: ${veli(sec.slice(0, 3).map((f) => kucuk(yalin(f.ad))))}.`, { w: { tip: 'besinler', renk: { p: 'var(--protein)', c: 'var(--karb)', f: 'var(--yag)' }[o[0]] || null, satirlar: sec.map((f) => ({ id: f.id, v: f[o[0]] || 0, yazi: yaz(f[o[0]]), alt: `${f.por?.[0]?.[0] || '100 g'}: ${yaz(Math.round((f[o[0]] || 0) * (f.por?.[0]?.[1] || 100) / 10) / 10)}` })) }, niyet: 'urunBilgi', mf: null, ciplar: sec.slice(0, 2).map((f) => `${f.ad} kaç kalori?`), adimlar: [`${l.length} besini sıraladım`, 'Her türden en çok ikisini seçtim'] });
}
function toplamCevap(kl, oge) {
  const t = (a) => kl.reduce((x, y) => x + (y[a] || 0), 0); const ad = { p: 'protein', c: 'karbonhidrat', f: 'yağ', l: 'lif' }[oge];
  return C(`Toplam ${ad ? `${ondalik(t(oge))} g ${ad}, ` : ''}${kc(t('k'))}${ad ? '' : `; ${ondalik(t('p'))} g protein, ${ondalik(t('c'))} g karbonhidrat, ${ondalik(t('f'))} g yağ`}.`, { w: { tip: 'besinler', toplam: t('k'), kalemler: kl, satirlar: kl.map((x) => ({ id: x.fid, v: x.k, yazi: kc(x.k), alt: x.por === 'gram' ? `${sayi(x.mik)} g` : `${ondalik(x.mik)} ${yalin(x.por.replace(/^1 /, ''))}` })) }, niyet: 'urunBilgi', mf: null, ciplar: ['Kaç kalorim kaldı?', 'Ne pişireyim?'], adimlar: ['Yazdığın yemekleri tek tek buldum', 'Değerlerini topladım'] });
}
function miktarli(b, m, K, oge) { const c = besinBilgisi(b, `${m.g} g`, K, { oge }); c.metin = c.metin.replace(`${m.g} g:`, `${m.por === 'gram' ? `${sayi(m.g)} g` : `${ondalik(m.mik)} × ${m.por.replace(/^1 /, '')} (${sayi(m.g)} ${birim(b)})`}:`); return c; }
// Markası kataloğumuzda olmayan ya da hiç bulunamayan ürün: değer uydurulmaz
function markaYok(ham, n) {
  if (!/(^| )(marka[a-z]*|urun[a-z]*|mc ?donald[a-z]*|big ?mac|mcchicken|burger king|whopper|kfc|popeyes|dominos?|pizza hut|subway|arbys|sbarro)( |$)/.test(n)) return null;
  return C('Bu ürünü kataloğumda bulamadım; değerini uydurmak istemem. Paketin arkasındaki 100 gram sütununu yazarsan hesabı birlikte yaparız, istersen kendi yemeğin olarak kaydedebilirsin.', { niyet: 'urunBilgi', mf: null, ciplar: ['Paket arkasını nasıl okurum?', 'Kendi yemeğimi ekle'], adimlar: ['Katalogda aradım', 'Eşleşen ürün yok'] });
}

// =====================================================================================================================
// 4. Tarif: kişi sayısına göre ölçekleme
// =====================================================================================================================
const KESIR = { yarım: 0.5, çeyrek: 0.25, '¾': 0.75, '½': 0.5, '¼': 0.25, 'üçte bir': 1 / 3, 'üçte iki': 2 / 3 };
const kesirYaz = (x) => {
  if (x >= 10) return sayi(Math.round(x));
  const t = Math.floor(x + 1e-9), k = x - t; const sec = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']].reduce((a, b) => (Math.abs(b[0] - k) < Math.abs(a[0] - k) - 1e-9 ? b : a));
  const tt = sec[0] === 1 ? t + 1 : t;
  return !tt && !sec[1] ? '¼' : tt && sec[1] ? `${tt}${sec[1]}` : !tt && sec[1] === '½' ? 'yarım' : `${tt || ''}${sec[1]}`;
};
const gramYaz = (g) => sayi(g >= 100 ? Math.round(g / 5) * 5 : Math.max(1, Math.round(g)));
const BIRIM_SOZ = 'su bardağı|çay bardağı|kahve fincanı|yemek kaşığı|tatlı kaşığı|çay kaşığı|litre|ml|kepçe|bardak|gram|kg|g';
const SAYI_RE = '(?:\\d+/\\d+|\\d+(?:,\\d+)?|¾|½|¼|yarım|çeyrek|üçte bir|üçte iki)';
const oku = (t) => (KESIR[t] != null ? KESIR[t] : t.includes('/') ? t.split('/').reduce((a, b) => a / b) : +t.replace(',', '.'));
const olcekliSayi = (t, r, bir) => { const v = oku(t) * r; return /^(g|gram|ml)$/.test(bir || '') ? gramYaz(v) : bir === 'kg' || bir === 'litre' ? ondalik(Math.round(v * 10) / 10) : kesirYaz(v); };
// Ölçü yazısı ("1 su bardağı + 4 yemek kaşığı", "yarım demet", "6–7 çilek"): her sayı aynı oranla çarpılır
export function olcuCarp(o, r) {
  if (r === 1 || !o) return o;
  return String(o).replace(new RegExp(`(^|[\\s(~–+-])(${SAYI_RE})(?=[\\s–]|$)(?!\\s*(?:yarım\\)|'lık))(?:( (${BIRIM_SOZ}))(?![a-zçğıöşü]))?`, 'g'), (h, on, s, bl, bir) => `${on}${olcekliSayi(s, r, bir)}${bl || ''}`)
    .replace(/(^|\s)(bir|birkaç) (?=dal|damla|halka)/g, '$1birkaç ');
}
// Adım metninde yalnız hacim ve ağırlık birimli sayılar değişir; süre, derece ve santim aynen kalır
export const adimCarp = (m, r) => (r === 1 ? m : String(m).replace(new RegExp(`(^|[\\s(])(${SAYI_RE}|bir)( (?:${BIRIM_SOZ}))(?![a-zçğıöşü])`, 'gi'), (h, on, s, b) => `${on}${olcekliSayi(s.toLocaleLowerCase('tr') === 'bir' ? '1' : s.toLocaleLowerCase('tr'), r, b.trim())}${b}`));
const kisiBul = (n) => { const m = n.match(/(?:^| )(\d{1,2})(?: |$)?(kisi[a-z]*|porsiyon[a-z]*|kisilik)/); if (m && +m[1] >= 1 && +m[1] <= 20) return +m[1]; if (/(tek kisi|kendim icin|yalniz(im|ca ben)|sadece ben|bana yetecek)/.test(n)) return 1; if (/(ikimiz|esimle|sevgilimle|kocamla|karimla)/.test(n)) return 2; return null; };
/** Kart ve pişirme için tarif: kisi verilirse malzeme ve adımlardaki miktarlar o kişi sayısına göre. */
export function olcekliTarif(k, kisi = null) {
  const d = tarifDetayi(k); if (!d || !kisi || kisi === d.porsiyon) return d;
  const r = kisi / d.porsiyon; const ham = hamTarif(k);
  return { ...d, asilPorsiyon: d.porsiyon, porsiyon: kisi, oran: r, malzemeler: d.malzemeler.map((m, i) => { const g = (ham.malzemeler[i]?.g || 0) * r; const o = olcuCarp(m.olcu, r); return { ...m, olcu: /\d ?(g|kg)( |$|\))/.test(o) || !g ? o : `${o} (${gramYaz(g)} g)` }; }), adimlar: d.adimlar.map((a) => ({ ...a, m: adimCarp(a.m, r) })) };
}

// ---------- Tarif arama ----------
const TARIF_IST = /(^| )(tarif[a-z]*|nasil (yap|pis|hazirla)[a-z]*|yapilis[a-z]*|yapimi(ni)?|hazirlanis[a-z]*|yapalim|pisirelim|yapmayi|pisirmeyi|yapacagim|pisirecegim|yapicam|pisiricem|yapmak ist[a-z]*|pisirmek ist[a-z]*|yapsak|pisirsek|malzemeler[a-z]*|kac dakikada (piser|olur))( |$)/;
const TARIF_DOLGU = /^(tarif[a-z]*|nasil|yap[a-z]*|pis(ir|er|sin)[a-z]*|hazirla[a-z]*|kisi(lik|yiz|yim|ye|ler|nin|yle)?|malzeme[a-z]*|adim[a-z]*|birlikte|beraber|ev|yapimi|hadi|haydi|bugun|aksam[a-z]*|ogle[a-z]*|yemegi|yemeginin|yemek|olarak|evde|kolay|pratik|baslayalim|basla|mebran|gerekli|lazim|gerekiyor|icin|tek|kendim|kendime|bize|bana|misafir[a-z]*|geliyor|gelecek|ist[a-z]*|ogret[a-z]*|yeni|dakikada|piser|olur|et(mek|mey[a-z]*)|sun|sunar|var|esimle|ikimiz)$/;
export function tarifAraCanli(n) {
  const x0 = TARIF.tamBul(n.split(' ').filter((w) => !/^(tarif[a-z]*|nasil|yapilir|yapilisi|yapalim|yaparim|yapayim|malzemeleri|bana|ver)$/.test(w))) || TARIF.tamBul(temizle(n, /^(tarif[a-z]*|nasil|yapilir|yapilisi|yapalim|malzemeleri|olarak)$/)) || TARIF.tamBul(temizle(n, TARIF_DOLGU)); if (x0) return { k: x0.b.k, ad: x0.b.ad, kesin: true, digerleri: [] };
  const q = temizle(n, TARIF_DOLGU).map((w) => ({ pancake: 'pankek', pancakes: 'pankek', omelet: 'omlet' }[w] || w)); if (!q.length || q.length > 6) return null;
  const l = TARIF.ara(q); const a = l[0]; if (!a || a.eksik.length || a.soru < 0.7) return null;
  const y = l.filter((x) => !x.eksik.length && x.puan >= a.puan - 0.25 && x !== a);
  return { k: a.b.k, ad: a.b.ad, kesin: a.ad >= 0.7 && a.soru >= 0.8, digerleri: y.slice(0, 3).map((x) => x.b) };
}
const porsiyonSatiri = (d, K) => `Bir porsiyonu ${d.kcal != null ? kc(d.kcal) : 'hesaplanamadı'}${d.protein != null && !K.sg.bobrek ? `, ${ondalik(d.protein)} g protein` : ''}`;
function tarifAc(k, K, X, { kisi = null, on = '', diger = [], kisa = false } = {}) {
  const d = olcekliTarif(k, kisi); if (!d) return null;
  const u = uyari(k, K); const sigar = K.kalan != null && d.kcal ? (d.kcal <= K.kalan ? `, bugün kalan ${kc(K.kalan)} içine sığar` : K.kalan > 0 ? `; bugün kalanın ${kc(K.kalan)}, yarım porsiyon daha uygun` : '') : '';
  return C([`${on}${d.ad}: ${kisi ? `${kisi} kişilik malzeme hazır` : `${d.porsiyon} porsiyon`}${d.sure ? `, ${sureYaz(d.sure)}` : ''}.`, u, kisa ? 'Ölçüler kartta, gramları da yanında yazıyor.' : `${porsiyonSatiri(d, K)}${sigar}.`, `${kisi ? '' : 'Kaç kişi olduğunuzu yaz, malzemeyi ona göre ayarlayayım. '}Hazırsan “başla” yaz, adım adım gidelim.`].filter(Boolean).join('\n'), {
    niyet: 'mutfakTarif', w: { tip: 'tarifDetay', k, ...(kisi ? { kisi } : {}) }, tarif: k, gosterilen: [k], mf: { tip: 'tarif', k, kisi, i: null }, ciplar: ['Başla', kisi ? 'Malzemem eksik' : kisi === 2 ? '4 kişilik' : '2 kişilik', ...diger.filter((x) => yalin(x.ad) !== yalin(d.ad)).slice(0, 1).map((x) => `${yalin(x.ad)} tarifi`), 'Başka tarif öner'], adimlar: ['Tarifi uygulamanın tariflerinden buldum', ...(kisi ? [`Malzemeyi ${kisi} kişiye göre hesapladım`] : []), ...(tercihBos(K.t) ? [] : ['Kaçındığın malzemelere baktım'])],
  });
}
const adimCevap = (mf, i, on = '') => {
  const d = olcekliTarif(mf.k, mf.kisi); const n = d.adimlar.length; const a = d.adimlar[i]; const son = i === n - 1;
  return C(`${on}${i + 1}. adım (toplam ${n}): ${a.m}${son ? '\nBu son adımdı, afiyet olsun! Pişince “ekle” yaz, bir porsiyonu öğününe yazalım.' : ''}`, { niyet: 'pisir', w: { tip: 'pisir', k: mf.k, i, ...(mf.kisi ? { kisi: mf.kisi } : {}) }, tarif: mf.k, mf: { ...mf, i, yas: 0, soz: !mf.soz }, ciplar: son ? ['Öğünüme ekle', 'Bir önceki adım'] : [mf.soz ? 'Sonraki adım' : 'Sıradaki', // aynı söz arka arkaya çip olarak elenir (js/mebra.js); ikisi dönüşümlü
      ...(i ? ['Bir önceki'] : []), 'Malzemem eksik'], adimlar: [`${yalin(d.ad)} tarifinin ${i + 1}. adımını açtım`] });
};
function ogunKarti(k, n, X, mik = 1) {
  const kl = porsiyonKalemi(k); if (!kl) return null; const ogun = ogunBul(n)[0]?.id || saatOgunu(X.saat);
  if (mik !== 1) { kl.mik = mik; for (const a of ['g', 'k', 'p', 'c', 'f', 'l', 's']) if (kl[a] != null) kl[a] = Math.round(kl[a] * mik * 10) / 10; kl.k = Math.round(kl.k); kl.g = Math.round(kl.g); kl.s = Math.round(kl.s || 0); }
  return C(`${buyuk(OGUN_YON[ogun])} ${kucuk(yalin(kl.ad))}, ${mik === 1 ? '1 porsiyon' : mik === 0.5 ? 'yarım porsiyon' : `${ondalik(mik)} porsiyon`} (${kc(kl.k)}) yazıyorum. Doğruysa “Kaydet” düğmesine dokun ya da “kaydet” yaz.`, { niyet: 'yazKayit', w: { tip: 'yazKayit', kalemler: [kl], su: 0, ogun }, mf: null, ciplar: ['Kaydet', 'Vazgeç'], adimlar: ['Tarifin bir porsiyonunu hesapladım', 'Onay kartını hazırladım'] });
}
// Eksik malzeme: mutfakta sık kullanılan karşılıklar. [malzeme kökü, yerine, kaçınılırsa önerilmeyen alerjen]
const YERINE = [
  [/^tereyag/, 'aynı miktarın biraz azı zeytinyağı', null], [/^krema/, 'süzme yoğurt; ateşten aldıktan sonra ekle ki kesilmesin', 'sut'], [/^suzme/, 'süzdüğün normal yoğurt', 'sut'], [/^yogurt/, 'kefir ya da suyla açılmış süzme yoğurt', 'sut'],
  [/^(domates|biber) ?salca|^salca/, 'rendelenip suyu çekene kadar pişirilen 2 domates', null], [/^domates/, 'yarım bardak suyla açılmış 1 yemek kaşığı salça', null], [/^sogan/, 'pırasanın beyaz kısmı ya da yeşil soğan; hiç koymasan da olur', null], [/^sarimsak/, 'bir tutam sarımsak tozu; koymasan da olur', null],
  [/^limon/, 'aynı miktarda sirke ya da nar ekşisinin azı', null], [/^bulgur/, 'aynı ölçüde pirinç; suyunu biraz artır', null], [/^pirinc/, 'aynı ölçüde bulgur', 'gluten'], [/^lor/, 'ufalanmış, suda bekletilip tuzu alınmış beyaz peynir', 'sut'], [/^beyaz peynir/, 'lor; tuzunu sen ayarla', 'sut'], [/^kasar/, 'mozzarella ya da beyaz peynir', 'sut'],
  [/^maydanoz/, 'dereotu ya da taze soğan yeşili', null], [/^dereotu/, 'maydanoz', null], [/^ceviz/, 'badem ya da fındık', 'kuruyemis'], [/^(bugday )?un/, 'nohut unu ya da yulaf unu; hamur işinde aynı sonucu vermez', null], [/^galeta/, 'rendelenmiş bayat ekmek', 'gluten'], [/^sut/, 'yarı yarıya suyla açılmış yoğurt', 'sut'], [/^(kapya|kirmizi biber|yesil biber|sivri biber)/, 'elindeki başka bir biber; koymasan da olur', null], [/^nar eksi/, 'limon suyu ve bir tutam şeker', null],
];
function malzemeAra(d, n) { const q = temizle(n, /^(yok|yoksa|eksik|kalmamis|kalmadi|bitti|bulamadim|yerine|koysam|kullansam|malzeme[a-z]*|kasik|kasigi|olmadan|evde|elimde|kac|konur|koyacagim|koyayim|lazim|gerekiyor|olur|biraz|hic|nedir|onun|gerek|koymasam|koymadan|atmasam)$/); if (!q.length) return null; return d.malzemeler.map((m, i) => { const w = sozler(yalin(m.ad)); return { m, i, p: q.filter((x) => w.some((y) => [...govdeler(x).keys()].some((g) => govdeler(y).has(g)))).length }; }).filter((x) => x.p).sort((a, b) => b.p - a.p)[0]?.m || null; }
const SIRADAKI = /^(peki |tamam |oldu |ok |simdi )*(siradaki|siradaki ne|siradaki adim[a-z]*|sonraki|sonraki ne|sonraki adim[a-z]*|devam|devam et|devam edelim|ilerle|ileri|gec|gecelim|yaptim|bunu yaptim|yaptim siradaki|hallettim|bitti|bitirdim|tamam|tamamdir|oldu|ok|okey|hazir|hazirim|evet|simdi ne|simdi ne yapayim|simdi ne yapiyorum|simdi ne yapiyoruz|simdi|peki simdi|sonra|sonra ne|sonra ne yapiyorum|ee|e sonra|baska|anladim|anladim devam)( mebran| lutfen)?$/;
const GUCLU_SIRADAKI = /(siradaki|sonraki)( adim[a-z]*| ne)?|tarife devam|devam edelim|kaldigimiz adim/;
const ONCEKI = /(^| )(onceki|onceki adim[a-z]*|geri don|bir geri|geriye|geri gel|bir onceki[a-z]*|geri)( |$)/;
const TEKRAR = /^(tekrar|tekrar et|tekrarla|bir daha|bir daha soyle|yeniden|yeniden soyle|anlamadim|tekrar soyle|ne demistin|ne dedin|adimi tekrarla)( lutfen)?$/;
const BASLA = /^(tamam |hadi |haydi |peki |evet |hazirim )*(basla|baslayalim|baslat|hazirim|hadi|yapalim|pisirelim|adim adim[a-z ]*|anlat|beraber yapalim|birlikte (yapalim|pisirelim)|hadi yapalim|nasil yapiyoruz|nasil yapacagim|ilk adim[a-z]*|evet|tamam|olur|hazirlayalim)$/;
const YEMEK_EKLE = /(^| )(ekle|yaz|kaydet|yedim|isle)( |$)/;
const DUR = /(^| )(tarifi (birak|kapat|bosver)|pisirmeyi birak|vazgectim|vazgec|yapmayacagim|yapmiyorum|iptal|bosver|birakalim)( |$)/;
function tarifDevam(ham, n, b, K, X) {
  const mf = b.mf?.tip === 'tarif' ? b.mf : ['tarifDetay', 'pisir', 'mutfakTarif'].includes(b.niyet) && b.tarif ? { tip: 'tarif', k: b.tarif, kisi: null, i: null } : null; if (!mf) return null;
  const d = olcekliTarif(mf.k, mf.kisi); if (!d) return null; const kel = n.split(' ').length; const taze = !mf.yas; const pisiyor = mf.i != null; const N = d.adimlar.length;
  const git = (i, on) => (i < 0 ? adimCevap(mf, 0, 'Zaten ilk adımdayız. ') : i >= N ? C(`${yalin(d.ad)} tamam, eline sağlık! Bir porsiyonu ${kc(d.kcal)}. Öğününe yazayım mı?`, { niyet: 'mutfakBitti', mf: { ...mf, i: N, yas: 0 }, tarif: mf.k, ciplar: ['Öğünüme ekle', 'Başka tarif öner'], tepki: 'mutlu', adimlar: ['Tarifin bütün adımları bitti'] }) : adimCevap(mf, i, on));
  if (DUR.test(n) && !temizle(n, /^(tamam|yok|ya|tarif[a-z]*|birak[a-z]*|kapat|bosver|pisirme[a-z]*|vazgec[a-z]*|yapma[a-z]*|yapmiyorum|iptal|et|bundan|bunu|bunda|simdilik)$/).length) return pisiyor ? C(`Tamam, ${kucuk(yalin(d.ad))} tarifini bıraktım. Dönmek istersen adını yazman yeter.`, { mf: null, ciplar: ['Başka tarif öner'] }) : null;
  // Öğüne ekleme: bitince ya da tarif açıkken "ekle"
  if (kel <= 7 && YEMEK_EKLE.test(n) && !temizle(n, /^(ekle|yaz|kaydet|yedim|isle|ogun[a-z]*|aksam[a-z]*|ogle[a-z]*|kahvalti[a-z]*|ara|yarim|yarisini|iki|bir|evet|tamam|hadi|bunu|tarif[a-z]*|yemegi|olarak)$/).length) return ogunKarti(mf.k, n, X, /(yarim|yarisi)/.test(n) ? 0.5 : +(n.match(/(?:^| )(\d(?:\.5)?) porsiyon/)?.[1] || 1));
  if (pisiyor && mf.i >= N && /^(evet|olur|tamam|ekle|yaz|tabii?|hadi)( |$)/.test(n) && taze) return ogunKarti(mf.k, n, X);
  { const ks = kisiBul(n) || (kel <= 3 && /^(\d{1,2})( kisi[a-z]*| olsun| icin)?$/.test(n) && taze && !pisiyor ? +n.match(/\d+/)[0] : null); if (ks && ks <= 20 && kel <= 8 && !temizle(n, TARIF_DOLGU).filter((w) => !/^(olsun|olacak|gore|ayarla[a-z]*|olacagiz|oldugumuz[a-z]*|yemege|toplam|hesapla[a-z]*|miktar[a-z]*|olcu[a-z]*|kisi[a-z]*|porsiyon[a-z]*|ben|biz|ikimiz|sadece)$/.test(w)).length) { const y = { ...mf, kisi: ks }; if (pisiyor && mf.i < N) return adimCevap(y, mf.i, `Miktarları ${ks} kişiye göre ayarladım. `); return tarifAc(mf.k, K, X, { kisi: ks, kisa: true }); } }
  if (!pisiyor) { if (taze && (BASLA.test(n) || (SIRADAKI.test(n) && /(sirada|sonra|devam|ilerle|hazir|simdi)/.test(n)))) return adimCevap(mf, 0, `${mf.kisi ? `${mf.kisi} kişilik ölçüyle b` : 'B'}aşlıyoruz. `); }
  else {
    const m = n.match(/^(?:peki |bana )?(\d{1,2})(?:\.| ?inci| ?nci| ?uncu| ?ncu)? ?adim[a-z]*( .{0,14})?$/); if (m && +m[1] >= 1 && +m[1] <= N) return adimCevap(mf, +m[1] - 1);
    if (/(bastan|en bastan|basa don|ilk adim)/.test(n) && kel <= 5) return adimCevap(mf, 0, 'Baştan alıyoruz. ');
    if (/son adim/.test(n) && kel <= 5) return adimCevap(mf, N - 1);
    if (/(kac adim (kaldi|var)|kacinci adim|neredeydik|nerede kaldik|hangi adim)/.test(n)) return adimCevap(mf, Math.min(mf.i, N - 1), mf.i >= N - 1 ? 'Son adımdayız. ' : `${N - 1 - mf.i} adım kaldı, şimdi buradayız. `);
    if (ONCEKI.test(n) && (kel <= 3 || (kel <= 5 && /(onceki|adim)/.test(n))) && !/geri (al|gelir)/.test(n)) return git(Math.min(mf.i, N) - 1, 'Bir öncekine dönüyoruz. ');
    if (TEKRAR.test(n) && taze) return adimCevap(mf, Math.min(mf.i, N - 1), 'Tabii, bir daha. ');
    if (taze ? SIRADAKI.test(n) : GUCLU_SIRADAKI.test(n) && kel <= 5) return git(mf.i + 1, '');
    if (taze && /(kac derece|kac dakika|ne kadar (sure|pis|bekle)|ne kadar surer|kac dakika surer|ateş|ates[a-z]* (kisik|nasil))/.test(n) && kel <= 7) { const l = d.adimlar.slice(mf.i).concat(d.adimlar.slice(0, mf.i)); const x = l.find((a) => (/derece/.test(n) ? /\d+ ?°/.test(a.m) : a.dk || /(dakika|saat|ateş)/.test(a.m))); if (x) return C(`${d.adimlar.indexOf(x) + 1}. adımda yazıyor: ${x.m}`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: ['Sıradaki', 'Bir önceki'], adimlar: ['Tarifin adımlarına baktım'] }); }
  }
  if (taze && !pisiyor && d.sure && kel <= 6 && /^(peki |bu |toplam )*((ne kadar|kac dakika(da)?|kac dk|ne kadar zaman)( (surer|alir|tutar|olur|biter|hazir olur|pisirilir|piser))?|suresi (ne|kac)( kadar)?)$/.test(n)) return C(`${yalin(d.ad)} toplam ${sureYaz(d.sure)} sürer, ${N} adım.`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: ['Başla', 'Malzemeler neler?'], adimlar: ['Tarifin süresine baktım'] });
  // Malzeme: ne kadar, yok, yerine ne
  if (kel <= 9 && (mf.yas || 0) < 3) {
    if (/(^| )(koymasam|koymadan|atmasam)( |$)/.test(n) && !malzemeAra(d, n)) { const h = temizle(n, /^(koymasam|koymadan|atmasam|olmasa|olur|yapsam|yapilir|bunda|buna|peki|hic)$/); if (h.length && h.length <= 2 && besinAra(h.join(' '))) return C(`Bu tarifte ${sozGeri(ham, h)} zaten yok, olduğu gibi yapabilirsin.`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: [pisiyor ? 'Sıradaki' : 'Başla', 'Malzemeler neler?'], adimlar: ['Tarifin malzemelerine baktım'] }); }
    if (/^(malzemem eksik|eksik malzemem var|malzeme eksik|bir malzemem yok)$/.test(n)) return C('Hangisi yok? Adını yaz, yerine ne koyabileceğini söyleyeyim. Örneğin “tereyağı yok”.', { mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: d.malzemeler.slice(0, 4).map((x) => `${yalin(x.ad)} yok`), adimlar: ['Tarifin malzemelerine baktım'] });
    if (/(^| )(yok|yoksa|kalmamis|kalmadi|bitmis|eksik|yerine|bulamadim|olmadan|koymasam|koymadan|atmasam)( |$)/.test(n)) { const x = malzemeAra(d, n); if (x) { const ad = sadelestirZ(yalin(x.ad)); const y = YERINE.find(([re]) => re.test(ad)); const ok = y && !(y[2] && K.t.kacin.includes(y[2])); return C(ok ? `${yalin(x.ad)} yoksa yerine şunu kullan: ${y[1]}. Kalorisi biraz değişir; tarifteki değer asıl malzemeyle hesaplandı.` : `${yalin(x.ad)} için güvenle önereceğim bir karşılık yok. ${d.malzemeler.indexOf(x) < 2 ? 'Bu tarifin ana malzemesi, onsuz başka bir yemek olur; elindekileri yaz, uygun bir tarif bulayım.' : 'Onsuz da pişer ama tadı değişir.'}`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: pisiyor ? ['Sıradaki'] : ['Başla', 'Elimdekilerle ne yapabilirim?'], adimlar: ['Tarifin malzemelerine baktım'] }); } }
    if (/(ne kadar|kac (tane|adet|kasik|bardak|gram|dis|su|yemek|tatli|cay|kilo)|kac$|miktar)/.test(n) && !/(kalori|kcal|protein|sure|dakika)/.test(n)) { const x = malzemeAra(d, n); if (x) return C(`${x.ad}: ${x.olcu}. Bu ${d.porsiyon} ${mf.kisi ? 'kişi' : 'porsiyon'} için.`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: pisiyor ? ['Sıradaki'] : ['Başla', '4 kişilik'], adimlar: ['Tarifin malzemelerine baktım'] }); }
    if (/^(peki )?(malzemeler[a-z]*|malzeme listesi|malzemeleri (say|yaz|neler|soyle)|neler lazim|ne lazim|icinde ne var|icinde neler var)( neler| ne)?$/.test(n)) return C(`${yalin(d.ad)}, ${d.porsiyon} ${mf.kisi ? 'kişi' : 'porsiyon'} için:\n${d.malzemeler.map((x) => `- ${x.ad}: ${x.olcu}`).join('\n')}`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: [pisiyor ? 'Sıradaki' : 'Başla', '4 kişilik'], adimlar: ['Tarifin malzemelerini yazdım'] });
    if (/^(peki |bunun |bu )*(kac kalori[a-z]*( bu)?|kalorisi (ne|kac|ne kadar)|porsiyonu kac kalori|proteini (ne kadar|kac))$/.test(n)) return C(`${yalin(d.ad)}: ${kucuk(porsiyonSatiri(d, K))}. Malzemelerinden hesaplandı, tahmini.`, { niyet: 'mutfakTarif', mf: { ...mf, yas: 0 }, tarif: mf.k, ciplar: [pisiyor ? 'Sıradaki' : 'Başla', 'Öğünüme ekle'], adimlar: ['Porsiyon değerini tariften okudum'] });
  }
  return null;
}
const HASTALIK = /(diyabet|seker hasta|insulin|tansiyon|bobrek|kolesterol|gut |reflu|gastrit|ulser|hamile|gebe|emzir|bebe[gk]|ameliyat|kemoterapi|kanser|karaciger|tiroid|safra|ishal|kabiz)/;
function tarifSorusu(ham, n, b, K, X) {
  if (!TARIF_IST.test(n) || HASTALIK.test(n) || /(zararli|saglikli|faydali|kac kalori|(^| )(kendi tarif|tarif ekle|tarifi sil|tarifimi))/.test(n)) return null;
  const r = tarifAraCanli(n);
  // Bilinen ama tarifi olmayan yiyecek ("pizza tarifi"): ilgisiz bir liste yerine doğrusu söylenir
  if (!r) { const q = temizle(n, TARIF_DOLGU); const f = q.length && q.length <= 3 && /(tarifi|nasil yap|yapmak ist|yapacagim|yapicam|yapilis)/.test(n) && !/(hafif|saglik|diyet|kalori|protein|fit|az yagli)/.test(n) ? besinAra(q.join(' ')) : null; const b0 = f?.kesin ? f.b : null; if (!b0 || !['Ev Yemekleri', 'Çorbalar', 'Tatlılar', 'Kek & Kurabiye', 'Fast Food & Dışarıda', 'Kahvaltılık'].includes(b0.kat)) return null; return C(`${yalin(b0.ad)} için tarifim yok, uydurmak istemem. Kalorisini biliyorum: ${porAdi(b0, miktar(b0, ''))} ${kc((b0.k * miktar(b0, '').g) / 100)}.\nElindeki malzemeleri yazarsan tariflerimden uyanları bulurum.`, { niyet: 'mutfakTarif', mf: null, ciplar: ['Elimdekilerle ne yapabilirim?', 'Ne pişireyim?'], adimlar: [`${tumTarifler().length} tarife baktım`, 'Bu adda tarif bulamadım'] }); }
  const kisi = kisiBul(n) || (b.mf?.tip === 'liste' && (b.mf.yas || 0) < 2 ? b.mf.kisi : null);
  if (!r.kesin && r.digerleri.length) return secenek([r.k, ...r.digerleri.map((x) => x.k)], K, temizle(n, TARIF_DOLGU).length > 2 || n.split(' ').length > 5 ? 'Buna uyan tariflerim:' : `“${buyuk(temizle(ham.toLocaleLowerCase('tr').replace(/[?!.,]/g, ' ')).filter((w) => !TARIF_DOLGU.test(sadelestirZ(w))).join(' '))}” için şunlar var:`, { kisi, adim: 'Adında geçen tarifleri buldum' }); /* tek aday aşağıda açılır */
  const c = tarifAc(r.k, K, X, { kisi, diger: r.digerleri });
  if (/(^| )(malzeme[a-z]*|neler lazim|ne lazim|icine ne)( |$)/.test(n)) { const d = olcekliTarif(r.k, kisi); c.metin = [`${d.ad}, ${d.porsiyon} ${kisi ? 'kişi' : 'porsiyon'} için:`, ...d.malzemeler.map((x) => `- ${x.ad}: ${x.olcu}`), uyari(r.k, K), 'Hazırsan “başla” yaz, adım adım gidelim.'].filter(Boolean).join('\n'); }
  return c;
}

// =====================================================================================================================
// 5. Tarif seçme: eldeki malzeme, kalan kalori, süre, yeni tarifler
// =====================================================================================================================
const eksikYaz = (l) => (l.length ? `Eksik: ${l.length > 3 ? `${l.slice(0, 3).map(kucuk).join(', ')} ve ${l.length - 3} malzeme daha` : veli(l.map(kucuk))}` : 'Malzemenin hepsi var');
function secenek(kler, K, bas, { kisi = null, mal = null, eksik = null, disarida = null, son = null, adim = 'Tariflere baktım', dn = {} } = {}) {
  const l = kler.map((k) => ({ ...tarifBilgi(k), ...(eksik ? { eksik: eksik.get(k) || [] } : {}) })).filter((x) => x.k).slice(0, 4); if (!l.length) return null;
  const kac = kacinMetni(K); const not = kac ? `İçinde ${kac} olanları çıkardım${K.yazilan.length || K.kayitli.size ? '; paketli malzemede etiketi yine de oku' : ''}.` : ''; const sg = (K.sg.tansiyon || K.sg.kalp) ? 'Tuzu yüksek tarifleri eledim.' : '';
  return C([bas, [not, sg].filter(Boolean).join(' '), son || 'Hangisini yapalım?'].filter(Boolean).join('\n'), { niyet: 'mutfakListe', w: { tip: 'tarif', kler: l.map((x) => x.k), ekle: false, sirali: true, ...(eksik ? { eksik: Object.fromEntries(l.map((x) => [x.k, [disarida?.get(x.k)?.length ? `${veli(disarida.get(x.k).map((m, i) => (i ? kucuk(m) : m)))} kullanılmıyor.` : '', eksikYaz(x.eksik)].filter(Boolean).join(' ')])) } : {}) }, gosterilen: l.map((x) => x.k), mf: { tip: 'liste', kler: l.map((x) => x.k), kisi, mal }, dn: { tip: 'tarifler', kler: l.map((x) => x.k), ks: { haric: [] }, ogun: 'ana', ...dn }, tarif: l[0].k, ciplar: [`${yalin(l[0].ad)} tarifi`, 'Başka öner', ...(mal ? ['Alışveriş listesi'] : ['Elimdekilerle ne yapabilirim?'])], adimlar: [adim, ...(kac ? ['Kaçındığın malzemeleri eledim'] : []), ...(K.kalan != null ? [`Bugün kalan kalorine baktım: ${kc(Math.max(0, K.kalan))}`] : [])] });
}
const ELDE = /(^| )(elimde[a-z]*|evde[a-z]*|dolapta[a-z]*|dolabimda|buzdolabi[a-z]*|mutfakta|malzemelerle)( |$)/;
const NE_YAP = /(^| )(ne (yap|pis|hazirla|cikar|cik)[a-z]*|neler (yap|pis|cik)[a-z]*|hangi (yemek|tarif)[a-z]*|ne yesem|ne yiye[a-z]*|tarif[a-z]*|yemek (oner|bul)[a-z]*|yapabilecegim|yapilir|yapabilirim|ne olur)( |$)/;
function eldekiler(ham, n, b, K, haric = [], onceki = []) {
  const r = malzemeyleTarif(ham, { adet: 60 }); if (!r.malzemeler?.length) return null;
  { const l = r.malzemeler.filter((m) => !/^(görmüş|yağı|beyazı|ekşisi|soslu|dilim|acı|şekerli|ballı|yaban|göbek|ince|küçük|büyük)$/i.test(m.ad || m)); if (!l.length) return null; r.malzemeler = l; } // sıfattan ibaret eşleşme malzeme değildir
  if (/tost ekme/i.test(ham)) { const i = r.malzemeler.findIndex((m) => /^tost$/i.test(m.ad || m)); const j = r.malzemeler.findIndex((m) => /^ekme[kğ]/i.test(m.ad || m)); if (i >= 0 && j >= 0) { r.malzemeler[i] = 'Tost ekmeği'; r.malzemeler.splice(j, 1); } } // iki söz, tek malzeme
  { const i = r.malzemeler.findIndex((m) => /^ton$/i.test(m.ad || m)); const j = r.malzemeler.findIndex((m) => /^bal[ıi][kğ]/i.test(m.ad || m)); if (i >= 0 && j >= 0) { r.malzemeler[i] = 'Ton balığı'; r.malzemeler.splice(j, 1); } }
  const adlar = [...new Set([...onceki, ...r.malzemeler.map((m) => m.ad || m)])].filter((x) => !haric.some((h) => malzemeUyar(x, h))).map((x, i) => (i ? kucuk(x) : x)); if (!adlar.length) return null; let l = r.tarifler.filter((x) => uygun(x.k, K) && saglikUygun(x.k, K) && !haric.some((h) => x.eksik.concat(x.eslesen).some((e) => malzemeUyar(e, h))));
  const hepsi = l.length; if (K.kalan != null && K.kalan > 150) { const y = l.filter((x) => x.kcal <= K.kalan); if (y.length) l = y; }
  if (!l.length) return C(`${veli(adlar)} ile ${kacinMetni(K) ? `sana uygun, içinde ${kacinMetni(K)} olmayan` : 'eşleşen'} bir tarifim yok. Bir iki malzeme daha yaz, yeniden bakayım.`, { niyet: 'mutfakListe', mf: { tip: 'liste', kler: [], mal: adlar }, ciplar: ['Ne pişireyim?', 'Alışveriş listesi'], adimlar: [`${r.tarifler.length} tarife baktım`] });
  const kull = (x) => r.malzemeler.filter((m) => !haric.some((h) => malzemeUyar(m.ad || m, h)) && [...x.eslesen, yalin(x.ad).replace(/l[ıiuü](?= |$)/g, '')].some((e) => malzemeUyar(e, m.ad || m))).length; // elindekilerin çoğunu kullanan önde
  const pay = (x) => kull(x) * 2 - x.eksik.length * 0.35; const elde = r.malzemeler.map((m) => m.ad || m).filter((m) => !haric.some((h) => malzemeUyar(m, h))); const tam = (x) => +(kull(x) >= elde.length); // elindekilerin hepsini kullanan her zaman önde
  l = farkliGorsel(l.sort((a, c) => tam(c) - tam(a) || pay(c) - pay(a)), 3); const eksik = new Map(l.map((x) => [x.k, [...new Set(x.eksik)]]));
  const c = secenek(l.map((x) => x.k), K, elde.length > 1 && !l.some(tam) ? `${veli(adlar)} için en yakın tarifler bunlar, hepsini birden kullanan yok:` : `${veli(adlar)} ile şunları yapabilirsin:`, { mal: { ham, adlar, haric }, eksik, disarida: kullanilmayan(l, elde), adim: `Elindekileri tariflerle karşılaştırdım: ${hepsi} tarif uydu` }); if (c) c.menuK = l.map((x) => x.k); return c;
}
/** Aynı tabak görseli bir öneride iki kez çıkmaz: sıradaki tarifin görseli gösterildiyse sonraki tarife geçilir. */
const farkliGorsel = (l, n, once = []) => { const g = new Set(once.map((k) => tarifGorsel(k)?.kucuk).filter(Boolean)); const sec = []; for (const x of l) { if (sec.length >= n) break; const y = tarifGorsel(x.k)?.kucuk || ''; if (g.has(y)) continue; g.add(y); sec.push(x); } return sec; };
/** Tarifin kullanmadığı, elde olan malzemeler: k → ["Kabak"] */
const kullanilmayan = (l, elde) => new Map(l.map((x) => [x.k, elde.filter((m) => ![...x.eslesen, yalin(x.ad).replace(/l[ıiuü](?= |$)/g, '')].some((e) => malzemeUyar(e, m)))]));
const malzemeUyar = (ad, h) => { const a = sozler(yalin(ad)); return sozler(h).some((w) => a.some((y) => [...govdeler(w).keys()].some((g) => g.length > 2 && govdeler(y).has(g)))); };
const yeniKler = () => new Set(Object.values(EKT).filter(Array.isArray).flat().filter((t) => t?.id && t.malzemeler).map((t) => `h:${t.id}`));
function oner(n, b, K, X, { on = null } = {}) {
  const dk = +(n.match(/(\d{1,3}) ?(?:dk|dakika)/)?.[1] || 0) || (/yarim saat/.test(n) ? 30 : 0); const ust = +(n.match(/(\d{3,4}) ?(?:kcal|kalori)/)?.[1] || 0); const yeni = /(^| )yeni( |$)/.test(n); const kat = kategoriBul(n.replace(/(yer |antep )?fisti[a-z]*/g, ' ')); const ogun = /kahvalti/.test(n) ? 'kahvalti' : /(ara ogun|atistir)/.test(n) ? 'ara' : 'ana'; const pr = /protein/.test(n);
  const gos = new Set(b.gosterilen || []); const yk = yeni ? yeniKler() : null; const sinir = ust || (K.kalan != null && K.kalan > 200 ? K.kalan : null);
  const alerjiAd = K.yazilan.length ? null : kat;
  let l = (alerjiAd ? kategoriTarifleri(kat) : tumTarifler().map((x) => x.k)).filter((k) => (!yk || yk.has(k)) && uygun(k, K) && !K.sevme.has(k) && saglikUygun(k, K)).map(tarifBilgi).filter((x) => x && (kat === 'tatli' || !x.yan) && (alerjiAd || (ogun === 'kahvalti' ? x.kahvalti : ogun === 'ara' ? x.ara : !x.kahvalti && !x.ara && x.kcal >= 180)));
  const kapi = (f) => { l = l.filter(f); }; if (dk) kapi((x) => x.sure && x.sure <= dk); if (sinir) kapi((x) => x.kcal <= sinir);
  if (!l.length) return C(`Bu ölçülerin hepsine uyan bir tarifim yok${kacinMetni(K) ? ` (içinde ${kacinMetni(K)} olmasın)` : ''}. ${dk ? 'Süreyi biraz uzatırsan' : 'Ölçüyü biraz gevşetirsen'} yeniden bakarım.`, { niyet: 'mutfakListe', mf: null, ciplar: ['Ne pişireyim?', 'Elimdekilerle ne yapabilirim?'], adimlar: ['Tariflerin hepsine baktım'] });
  const taze = l.filter((x) => !gos.has(x.k)); if (taze.length >= 3) l = taze;
  const puan = (x) => (pr && !K.sg.bobrek ? x.p / 10 : 0) + (K.sg.bobrek ? 0 : (x.p / Math.max(80, x.kcal)) * 12) + (x.foto ? 0.5 : 0) + X.rast() * 1.5; const ad = new Set();
  const sec = l.map((x) => [x, puan(x)]).sort((a, c) => c[1] - a[1]).map(([x]) => x).filter((x) => { const a = yalin(x.ad); return ad.has(a) ? false : ad.add(a); }); sec.splice(0, sec.length, ...farkliGorsel(sec, 3));
  const bas = on || `${yeni ? 'Yeni eklenen tariflerden' : 'Tariflerden'} ${[dk ? `${dk} dakikada hazır` : null, ust ? `${kc(ust)} altında` : null, alerjiAd ? `${kucuk(KATEGORI[kat][0])}` : null, pr ? 'proteini yüksek' : null].filter(Boolean).join(', ')}${dk || ust || alerjiAd || pr ? ' ' : ''}${sec.length} seçenek${!ust && sinir ? `, hepsi bugün kalan ${kc(K.kalan)} içine sığar` : ''}:`;
  return secenek(sec.map((x) => x.k), K, bas.replace(/\s+/g, ' '), { kisi: kisiBul(n), adim: `${l.length} uygun tarif arasından seçtim` });
}
const SIRA = [[/^(ilki(ni)?|birinci(si|sini|yi)?|1|1 (olsun|numara|yi yapalim)|ilk (tarif|olan)[a-z]*)( |$)/, 0], [/^(ikinci(si|sini|yi)?|2|2 (olsun|numara|yi yapalim))( |$)/, 1], [/^(ucuncu(su|sunu|yu)?|3|3 (olsun|numara|u yapalim))( |$)/, 2], [/^(dorduncu(su|sunu|yu)?|4)( |$)/, 3], [/^(sonuncu(su|sunu|yu)?|en son(daki)?)( |$)/, -1]];
// Sadeleşmiş sözün kullanıcının yazdığı hâli ("sut" → "süt")
const sozGeri = (ham, h) => h.map((x) => { const w = ham.toLocaleLowerCase('tr').split(/\s+/).find((z) => sadelestirZ(z).startsWith(x)); return w ? w.slice(0, x.length) : x; }).join(' ');
function listeDevam(ham, n, b, K, X) {
  const mf = b.mf; if (!mf || mf.yas > 1) return null; const kel = n.split(' ').length;
  if (mf.tip === 'sec') { const s = SIRA.find(([re]) => re.test(n)); const id = s && kel <= 4 && mf.idler.at(s[1]); const y = id && besinler().find((z) => z.id === id); return y ? besinBilgisi(y, '', K) : null; }
  if (mf.tip !== 'liste') return null;
  const s = SIRA.find(([re]) => re.test(n)); if (s && !/kisiy/.test(n) && (kel <= 2 || (kel <= 6 && /(yap|pis|olsun|tarif|numara|goster|sec|ac( |$)|kisilik)/.test(n))) && mf.kler.at(s[1])) return tarifAc(mf.kler.at(s[1]), K, X, { kisi: kisiBul(n) || mf.kisi });
  { const ks = kisiBul(n); if (ks && kel <= 5 && mf.kler.length && !/(tarif|yemek|oner)/.test(n)) return C(`Tamam, ${ks} kişi. Hangisini yapalım? Numarasını yaz, malzemeyi ${ks} kişiye göre çıkarayım.`, { niyet: 'mutfakListe', mf: { ...mf, kisi: ks, yas: 0 }, ciplar: mf.kler.slice(0, 3).map((k) => `${yalin(tarifBilgi(k).ad)} tarifi`), adimlar: ['Kişi sayısını not aldım'] }); }
  if (/^(basla|baslayalim|ilkiyle basla)$/.test(n) && mf.kler[0]) return adimCevap({ tip: 'tarif', k: mf.kler[0], kisi: mf.kisi || null }, 0, `${yalin(tarifBilgi(mf.kler[0]).ad)} ile başlıyoruz. `);
  if (/^(onu|bunu|hadi|evet|tamam|olur)( onu| bunu)?( yapalim| pisirelim| yapayim| ac)?$/.test(n) && mf.kler[0] && (mf.kler.length === 1 || /(yap|pis|ac)/.test(n))) return tarifAc(mf.kler[0], K, X, { kisi: mf.kisi });
  { const r = kel <= 5 && !/(yok|var|olmasin|baska|ekle)( |$)/.test(n) && tarifAraCanli(n); if (r && mf.kler.includes(r.k)) return tarifAc(r.k, K, X, { kisi: mf.kisi }); }
  if (mf.mal && /(^| )(yok|kalmamis|bitmis|olmasin|istemiyorum|sevmem)( |$)/.test(n) && kel <= 5) { const h = temizle(n, /^(yok|kalmamis|bitmis|olmasin|istemiyorum|sevmem|evde|elimde|ama|ya)$/).join(' '); if (h && h.split(' ').length <= 2 && besinAra(h)) return eldekiler(mf.mal.ham, n, b, K, [...mf.mal.haric, h]) || null; }
  // Hazır öneri listesinde istenmeyen malzeme: "sütlü olmasın", "mantar sevmem"
  if (!mf.mal && mf.kler.length && kel <= 5 && /(^| )(olmasin|istemiyorum|sevmem|sevmiyorum|yemem|yok)( |$)/.test(n)) { const h = temizle(n, /^(olmasin|istemiyorum|sevmem|sevmiyorum|yemem|yok|evde|ama|ya|ben|onu|bunu|bunlari|icinde|baska)$/).map((w) => w.replace(/(l[iu])$/, '')); if (h.length && h.length <= 3 && besinAra(h.join(' '))) { const al = ALERJEN_SOZ.filter(([, re]) => re.test(h.join(' '))).map(([id]) => id); const K2 = { ...K, haric: [...(mf.haric || []), ...h], t: { ...K.t, kacin: [...new Set([...K.t.kacin, ...al])] } }; const c = oner('', b, K2, X, { on: `İçinde ${h.join(' ')} olmayan seçenekler:`.replace(h.join(' '), sozGeri(ham, h)) }); if (c?.mf) { c.mf.haric = K2.haric; c.metin = c.metin.replace(/\nİçinde [^\n]*çıkardım[^\n]*/, ''); } return c; } }
  if (mf.mal && /(^| )(da|de) var|(^| )(var|ekle|buldum)$/.test(n) && kel <= 7 && !/(ne yap|alerji|(^| )(ne|nelerde|nerede|mi|mu|eksigim) var|[a-z]{2}(esim|asim|isim|usum) var)/.test(n) && temizle(n, /^(da|de|var|ekle|buldum|bir|biraz|ayrica|evde|elimde|dolapta)$/).length <= 3 && besinAra(temizle(n, /^(da|de|var|ekle|buldum|bir|biraz|ayrica|evde|elimde|dolapta|ve)$/)[0] || '')) return eldekiler(`${mf.mal.ham} ${ham.replace(/\b(da|de|var|ekle|buldum)\b/gi, ' ')}`, n, b, K, mf.mal.haric);
  if (/^(baska|baska oner|baska ne var|baska tarif|digerleri|baska var mi|begenmedim)( .*)?$/.test(n) && kel <= 4) { if (!mf.mal) return oner('', b, mf.haric ? { ...K, haric: mf.haric } : K, X, { on: 'Başka üç seçenek:' }); const gos = new Set(b.gosterilen || []); const r = malzemeyleTarif(mf.mal.ham, { adet: 60 }); let l = r.tarifler.filter((x) => uygun(x.k, K) && saglikUygun(x.k, K) && !gos.has(x.k)); const elde = r.malzemeler.map((m) => m.ad || m).filter((m) => !(mf.mal.haric || []).some((h) => malzemeUyar(m, h))); const dis = kullanilmayan(l, elde); l = farkliGorsel(l.map((x, i) => [x, i]).sort((a, c) => dis.get(a[0].k).length - dis.get(c[0].k).length || a[1] - c[1]).map(([x]) => x), 3, b.gosterilen); return l.length ? secenek(l.map((x) => x.k), K, 'Aynı malzemelerle başka seçenekler:', { mal: mf.mal, eksik: new Map(l.map((x) => [x.k, x.eksik])), disarida: dis, adim: 'Göstermediğim tariflere baktım' }) : null; }
  return null;
}
// "Bu alerjiyi hep hatırla": Tarifler ekranındaki kaçınılanlar tercihine onay kartıyla yazılır (js/alerjen.js)
eylemTuruEkle('kacin', { yollar: () => [['yemekTercih']], denetle: (s, e) => (e.kacin?.length ? null : 'yok'), uygula: (e) => tercihYaz({ ...tercihOku(), kacin: [...new Set([...tercihOku().kacin, ...e.kacin])] }) });
function hatirla(n, K, b) {
  if (!/(alerji[a-z]*|bunu|bunlari) (hep |bundan sonra )?(hatirla|kaydet|aklinda tut|unutma)|bundan sonra .*(onerme|olmasin)/.test(n) || !b.mfKacin?.length) return null; const l = b.mfKacin.filter((x) => !tercihOku().kacin.includes(x)); const ad = veli(b.mfKacin.map((x) => alerjenYazi([x])));
  if (!l.length) return C(`Zaten kayıtlı: önerilerde ${ad} yok.`, { ciplar: ['Ne pişireyim?'] });
  return C(`Bundan sonra tarif ve menülerde ${ad} olmasın diye kaydediyorum. Onaylıyor musun?`, { niyet: 'eylem', w: { tip: 'eylemOnay', eid: `mf${Date.now().toString(36)}${no++}`, eylem: { tur: 'kacin', kacin: l }, baslik: 'Kaçındıkların', satirlar: [{ ad: 'Önerilmeyecek', once: tercihOku().kacin.length ? alerjenYazi(tercihOku().kacin) : '', sonra: ad }], not: 'Tarifler ekranındaki süzgeçten değiştirebilirsin.', durum: 'bekliyor' }, ciplar: ['Onayla', 'Vazgeç'], adimlar: ['Söylediğin alerjiyi okudum', 'Onay kartını hazırladım'] });
}
function secmeSorusu(ham, n, b, K, X) {
  if (HASTALIK.test(n) || KAYIT_SOZ.test(n)) return null;
  // "sucuk var evde tost ekmeği de var": soru sormadan malzeme saymak da istektir
  if (ELDE.test(n) && / var( |$)/.test(n) && !NE_YAP.test(n) && n.split(' ').length <= 12 && !/(misafir|toplanti|dugun|agri|sorun|sinav|menu|alet|dambil|bant|tarti|alerji)/.test(n) && (malzemeyleTarif(ham, { adet: 5 }).malzemeler?.length || 0) >= 2) { const c = eldekiler(ham, n, b, K); if (c?.w) return c; }
  if ((ELDE.test(n) || (/ var$| var (ne|neler|hangi|bunlarla|bunlardan|nasil) /.test(n) && !/(asim|esim) var/.test(n))) && NE_YAP.test(n) && !/(vakt|zaman|misafir|toplanti|dugun|spor|agri|sorun|sinav|menu|kalorim)/.test(n)) { const c = eldekiler(ham.replace(/\S*\s+(alerji|aler)\S*(\s+var)?/gi, ' '), n, b, K); if (c && (c.w || ELDE.test(n))) return c; }
  // "tavuklu tarif öner", "tavukla ne yapabilirim": söylenen malzemeyi kullanan tarifler
  if (!K.yazilan.length && n.split(' ').length <= 6 && /(^| )[a-z]{2,}(l[iu]|l[ae]) (bir |1 )?((yemek |yemegi )?tarif[a-z]*|yemek|ne (yap|pis|hazirla)[a-z]*|neler (yap|pis)[a-z]*)( |$)/.test(n) && !/(tatli|corba|salata|kahvalti|protein|menu|kisilik|kalori|diyet|yeni|dakika|dk|olmasin|nasil|kolay|hafif|yogurtsuz)/.test(n)) { const c = eldekiler(ham.replace(/(\p{L}{2,}?)l[ıiuü](?=\s+(bir|yemek|tarif))/iu, '$1'), n, b, K); if (c?.w && !Object.values(c.w.eksik || {}).some((x) => /kullanılmıyor/.test(x))) return c; }
  const ist = /(^| )(oner[a-z]*|tarif[a-z]*|ne (pis|yap|yes|yiy|hazirla)[a-z]*|yemek (bul|soyle|fikri)|yemegi[a-z]*|yiyebilirim)( |$)/.test(n); if (!ist) return null;
  if (K.yazilan.length) {
    const c = oner(n, b, K, X, { on: `İçinde ${veli(K.yazilan.map((x) => alerjenYazi([x])))} olmayan tarifler:` });
    if (c.w) { c.metin = c.metin.replace(/\nİçinde [^\n]*çıkardım[^\n]*/, '').replace(/\nHangisini/, `\n${ALERJI.test(n) ? 'Ciddi alerjide az miktar da tepki yapabilir; pakette “eser miktarda” satırını da oku.' : 'Söylediğin alerjiyi hesaba kattım; paketli malzemede etiketi de oku.'}\nHangisini`); if (mutfakKacin(ham, {}).some((x) => !K.kayitli.has(x))) c.ciplar = [c.ciplar[0], 'Bu alerjiyi hep hatırla', 'Başka öner']; }
    return c;
  }
  if (/(^| )yeni( eklenen| gelen| cikan)? (bir |1 )?(tarif|yemek)[a-z]*/.test(n) || /(kalan kalori|kalorime|kalanima)[a-z]* .*(tarif|yemek|pisir)|(tarif|yemek)[a-z]* .*(kalan kalori|kalorime)/.test(n) || (/\d ?(dk|dakika)|yarim saat/.test(n) && /(tarif|yemek|pisir|yap|hazir)/.test(n) && !/(yuru|spor|egzersiz|kos)/.test(n))) return oner(n, b, K, X);
  return null;
}
const KAYIT_SOZ = /(^| )(yedim|yedik|ictim|ictik|kaydet|ekle|sil|yazdim|ekledim)( |$)/;

// =====================================================================================================================
// 6. Hazır menüler
// =====================================================================================================================
const menuGun = (m, s) => menuOlcekle(m, gunHedefi(anahtar(), plan(s.profil)), s.profil);
let no = 0;
function menuAc(m, s, K) {
  const o = menuGun(m, s); const og = Object.entries(o.ogunler).filter(([, v]) => v.liste.length); const top = og.reduce((t, [, v]) => t + v.liste.reduce((a, x) => a + x.k, 0), 0); const u = tercihUyar(menuOzellikleri(m).icerik, K.t) ? '' : `Dikkat: bu menüde senin kaçındığın bir şey var (${kacinMetni(K)}).`;
  return C([`${m.ad} menüsü${K.kayit ? '' : `, senin hedefine göre ${kc(top)}`}.`, u].filter(Boolean).join('\n'), { w: { tip: 'menuKart', id: m.id }, niyet: 'mutfakMenu', mf: { tip: 'menu', id: m.id }, ciplar: ['Bu menüyü bugüne ekle', 'Hangi menüler var?'], adimlar: ['Menüyü hazır menülerden buldum', 'Porsiyonları günlük hedefine göre ayarladım'] });
}
function menuSorusu(ham, n, s, b, K) {
  const mf = b.mf?.tip === 'menu' && !(b.mf.yas > 2) ? b.mf : null; const son = mf && MENULER.find((m) => m.id === mf.id);
  if (son && /(^| )(ekle|uygula|kullan|yaz|yapalim|olsun)( |$)/.test(n) && n.split(' ').length <= 6 && !temizle(n, /^(ekle|uygula|kullan|yaz|yapalim|olsun|bugun[a-z]*|gun[a-z]*|menu[a-z]*|evet|tamam|hadi)$/).length) {
    const o = menuGun(son, s); const og = Object.entries(o.ogunler).filter(([, v]) => v.liste.length);
    return C(`“${son.ad}” menüsünü bugüne ekliyorum. Onaylıyor musun?`, { niyet: 'eylem', mf, w: { tip: 'eylemOnay', eid: `mf${Date.now().toString(36)}${no++}`, eylem: { tur: 'yonet', is: 'gunMenusu', t: anahtar(), menu: son.id }, baslik: son.ad, satirlar: og.map(([a, v]) => ({ ad: OGUN_AD[a], once: v.liste.map((x) => yalin(x.ad)).join(', ').slice(0, 70), sonra: kc(v.liste.reduce((t, x) => t + x.k, 0)) })), not: 'Öğünlerdeki kayıtların silinmez, menü onlara eklenir.', durum: 'bekliyor' }, ciplar: ['Onayla', 'Vazgeç'], adimlar: ['Menüyü hedefine göre ölçekledim', 'Onay kartını hazırladım'] });
  }
  // Hazır bir menünün adı bütünüyle geçiyorsa başka hiçbir söze bakılmaz ("Pazardan hazırla, hafta içi ye", "Balık günü")
  if (/(^| )menu[a-z]*( |$)/.test(n)) { const m = MENULER.filter((x) => ` ${n} `.includes(` ${sozler(x.ad).join(' ')} `)).sort((x, y) => y.ad.length - x.ad.length)[0]; if (m) return menuAc(m, s, K); }
  if (!/(^| )menu[a-z]*( |$)/.test(n) || KAYIT_SOZ.test(n) || HASTALIK.test(n) || /(haftalik|hazirla|olustur|kur( |$)|planla|yap( |$)|yarin|kisilik|kalorilik|restoran|lokanta|mcdonald|burger king|haftanin|menum|kendi menu)/.test(n)) return null;
  const q = temizle(n, /^(menu[a-z]*|gun[a-z]*|hangi|hazir|goster|ac|oku|say|sirala|listele|birini|birkac|birkacini|bul|uygulama[a-z]*|sende|sizde|yeni|ozel|icin|istiyorum|oner[a-z]*|ben|kendime|evde|yemek|yemekler|yemekleri|kac|tane|nelerdir)$/);
  if (q.length) { const l = MENU.ara(q); const a = l[0]; if (a && !a.eksik.length && a.ad >= 0.6) return menuAc(a.b, s, K); }
  const sz = MENU_SUZGEC.find((x) => ({ pratik: /(20 dakika|pratik|hizli)/, butce: /(butce|ucuz|ekonomik)/, protein: /protein/, vejetaryen: /(vejetaryen|etsiz)/, vegan: /(vegan|bitkisel)/, glutensiz: /glutensiz/, sutsuz: /(sutsuz|laktozsuz)/ })[x.id]?.test(n));
  const tur = MENU_TURLERI.find((t) => sozler(t.ad).every((w) => n.includes(w.slice(0, 4)))) || (/(ofis|is yeri|ise )/.test(n) ? MENU_TURLERI.find((t) => t.id === 'is') : null);
  if (!/(hangi|neler|hazir|goster|var mi|var|liste|kac|birini|sirala|oner|bul)/.test(n) || (q.length && !sz && !tur)) return null;
  const l = menuListesi({ tarih: anahtar(), tur: tur?.id || 'hepsi', suzgec: sz ? [sz.id] : [], tercih: K.t }); if (!l.length) return C('Bu ölçüye ve kaçındıklarına uyan hazır menü yok. Senin için sıfırdan kurabilirim.', { niyet: 'mutfakMenu', mf: null, ciplar: ['Bir günlük menü hazırla'], adimlar: ['Hazır menülere baktım'] });
  if (!sz && !tur) { const g = MENU_TURLERI.map((t) => [t, l.filter((m) => m.tur === t.id)]).filter(([, x]) => x.length); const sec = g.flatMap(([, x]) => x.slice(0, 1)).concat(g.flatMap(([, x]) => x.slice(1, 2))).slice(0, 8); return C(`Sana uygun ${l.length} hazır menü var. Türleri: ${veli(g.map(([t, x]) => `${kucuk(t.ad)} (${x.length})`))}.`, { w: { tip: 'menuler', idler: sec.map((m) => m.id) }, niyet: 'mutfakMenu', mf: { tip: 'menuler' }, ciplar: [`${l[0].ad} menüsünde ne var?`, 'Yüksek proteinli menüler', 'Bütçe dostu menüler'], adimlar: ['Hazır menüleri türüne göre saydım', ...(kacinMetni(K) ? ['Kaçındıklarını içerenleri çıkardım'] : [])] }); }
  const g = l.map((m) => [m, Math.random()]).sort((a, c) => a[1] - c[1]).slice(0, 5).map(([m]) => m);
  return C(`${sz?.ad || tur.ad} için ${l.length} hazır menü var${l.length > 5 ? ', beşi burada' : ''}.`, { w: { tip: 'menuler', idler: g.map((m) => m.id) }, niyet: 'mutfakMenu', mf: { tip: 'menuler' }, ciplar: g.slice(0, 3).map((m) => `${m.ad} menüsünde ne var?`), adimlar: ['Hazır menüleri süzdüm'] });
}

// =====================================================================================================================
// 7. Yenilikler: sürüm notlarından
// =====================================================================================================================
const YENI_SOR = /(^| )(yenilik(ler|lerin|leri)?|yeni (surum|guncelleme|ozellik)[a-z]*|son (surum|guncelleme)[a-z]*|surum not[a-z]*|guncelleme(de|yle|ler)?|neler? (yeni|degisti|eklendi|geldi)|yeni ne(ler)? (var|geldi|eklendi))( |$)/;
export const surumMaddeleri = (surum = null) => { const l = Object.keys(SURUM_NOTLARI).filter((v) => (surum ? v === surum : surumKarsilastir(v, SURUM) <= 0) && SURUM_NOTLARI[v].some((m) => !m.bekliyor)).sort(surumKarsilastir); const v = l.at(-1); return v ? { surum: v, maddeler: SURUM_NOTLARI[v].filter((m) => !m.bekliyor) } : null; };
function yenilik(n, K) {
  const urun = /(^| )yeni( eklenen| gelen| cikan)? (urun|besin|yiyecek)[a-z]*( |$)/.test(n), menu = /(^| )yeni( eklenen| gelen)? menu[a-z]*( |$)/.test(n);
  if (urun && !/(ekle( |$)|kaydet|nasil)/.test(n)) { const p = FOODS.filter((f) => f.marka).length; return C(`Katalogda şu an ${sayi(FOODS.length)} kayıt var, ${sayi(p)} tanesi markalı ürün. Hangisinin ne zaman eklendiği yazmıyor, o yüzden “yeni” diye ayıramam. Bir ürünün adını yaz, değerlerini hemen söyleyeyim.`, { niyet: 'yenilik', ciplar: ['Yenilikler neler?', 'Yeni tariflerden öner'], adimlar: ['Kataloğu saydım'] }); }
  if (!menu && (!YENI_SOR.test(n) || /(hatirlat|bildirim|indir|yukle|bakar mi|(^| )bak( |$)|(surum|guncelleme)[a-z]* var|kontrol et|nasil guncel|guncelle( |$)|kilo|tarif|yemek)/.test(n))) return null;
  const s = surumMaddeleri(n.match(/(\d+\.\d+\.\d+)/)?.[1] || null) || surumMaddeleri(); if (!s) return null;
  return C(`${s.surum} sürümüyle gelenler:\n${s.maddeler.map((m) => `- ${m.baslik}: ${kucuk(m.metin)}`).join('\n')}\nBirini merak edersen sor, göstereyim.`.replace(/: ([“"])/g, ': $1'), { niyet: 'yenilik', mf: { tip: 'yenilik' }, ciplar: ['Yeni tariflerden öner', 'Hangi menüler var?', 'Neler yapabilirsin?'], adimlar: ['Uygulamanın sürüm notlarını okudum'] });
}

// =====================================================================================================================
// Giriş: js/mebraDiyalog.js karar() güvenlikten sonra çağırır. null → öbür yollar aynen çalışır.
// =====================================================================================================================
/** kusku: güvenlik sınıflarının toplam olasılığı yüksek mi; yalnizAlerji: yüksekliği tek başına alerji konusu mu yapıyor. */
export function mutfak(ham, s, b, { simdi = new Date(), kusku = false, yalnizAlerji = false, rast = Math.random } = {}) {
  const n = sayilariCevir(sadelestirZ(ham)).replace(/(^| )kac tane kalori/g, '$1kac kalori').replace(/(^| )1 (?=(daha|onceki|geri|tarif|sey|yemek|malzeme|kez|yeni|urun)[a-z]*( |$))/g, '$1bir ').replace(/(^| )0\.5 (?!litre|lt|kilo|kg)/g, '$1yarim ').trim(); if (!n || n.split(' ').length > 24 || (b.yemeSay || 0) > 0 || b.krizSon) return null;
  // Onay bekleyen kart, süren görüşme ve oyun kendi cevabını bekler
  if (b.kart?.durum === 'bekliyor' && n.split(' ').length <= 3 && !/^(siradaki|sonraki|onceki|bir onceki|basla)/.test(n)) return null;
  if ((b.gorusme && !b.gorusme.ara) || (b.rutin && !b.rutin.ara && !b.rutin.durdu) || b.akis || b.bilmece || b.oyunSecim || b.bekleyen === 'ruh' || b.planAdim) return null;
  const X = { saat: simdi.getHours(), rast }; const K = kisiOku(s, n, b.mfKacin || []);
  oturumKacin(K.yazilan); // bu sohbette söylenen alerji öbür öneri yollarında da (menü, sofra, liste) geçerli
  { const y = icecekOku(n, b.mf?.tip === 'icecek' && !b.mf.yas ? b.mf.y : null); const c = y && (!kusku || y.ne === 'cocuk') && icecekCevabi(y, s); if (c) return C(c.metin, { niyet: 'icecekCifti', w: { tip: 'icecek', c: y.c, a: y.a, b: y.b, ne: y.ne, ayrinti: c.ayrinti }, mf: { tip: 'icecek', y }, ciplar: icecekCip(y), adimlar: ['Ürün listemde ikisini de buldum', 'Bir kutuya göre şekeri ve kaloriyi hesapladım', 'Tatlandırıcı ve kafeini kaynağından yazdım'] }); }
  if (kusku) { // yalnız süren tarifin kısa komutları ve alerjiye uygun tarif isteği geçer
    if (yalnizAlerji && ALERJI.test(n) && !/(azicik|biraz|az bir|tadina|lokma|hap|ilac|sis|nefes|kasin|kizar|yedim|yesem ne|bir sey olur)/.test(n)) return secmeSorusu(ham, n, b, K, X);
    // Az önce konuşulan ürünün şekeri ya da tuzu: "şekeri ne kadar" bir belirti değil etiket sorusudur
    if (b.mf?.tip === 'besin' && /^(peki |bunun |ya )?(sekeri|tuzu|sodyumu|yagi)( ne kadar| kac| kac gram| var mi)?$/.test(n)) return urunSorusu(ham, n, b, K, X);
    // Süren tarifte yalnız bilinen kısa komutlar ve tarifteki bir malzemenin yokluğu; "yarın olmasa keşke" gibi bir söz güvenlik katmanında kalır
    const d = b.mf?.tip === 'tarif' && n.split(' ').length <= 3 ? tarifDetayi(b.mf.k) : null; if (!d) return null;
    const komut = [SIRADAKI, ONCEKI, TEKRAR, BASLA].some((re) => re.test(n)) || /^(bunu |ogunume |aksama |ogleye |kahvaltiya )?ekle$/.test(n) || kisiBul(n) || (/ (yok|kalmadi|bitti|bitmis|yerine ne|ne kadar)$/.test(n) && malzemeAra(d, n));
    return komut ? tarifDevam(ham, n, b, K, X) : null;
  }
  return tarifDevam(ham, n, b, K, X) || listeDevam(ham, n, b, K, X) || menuSorusu(ham, n, s, b, K) || yenilik(n, K) || hatirla(n, K, b) || proteinDurumu(n, s, K) || siralama(n) || secmeSorusu(ham, n, b, K, X) || tarifSorusu(ham, n, b, K, X) || urunSorusu(ham, n, b, K, X);
}
/** Adı eksiksiz söylenen yemek, tarif ya da menü (js/mebraAdlar.js): kayıt bellidir, aramaya gerek kalmaz */
export function mutfakAd(r, ham, s, b, { simdi = new Date(), rast = Math.random } = {}) {
  const n = sayilariCevir(sadelestirZ(ham)); const K = kisiOku(s, n, b.mfKacin || []); oturumKacin(K.yazilan);
  if (r.tarif) return tarifAc(r.tarif, K, { saat: simdi.getHours(), rast }, { kisi: kisiBul(n) || null });
  if (r.menu) { const m = MENULER.find((x) => x.id === r.menu); return m ? menuAc(m, s, K) : null; }
  const f = r.id && FOODS.find((x) => x.id === r.id); return f ? besinBilgisi(f, n, K, { oge: r.oge || null }) : null;
}
/** Sonraki turun bağlamı: araya başka soru girerse tarif sekiz tur, liste ve ürün iki tur daha hatırlanır. */
/** Bu sohbette söylenen alerji ("fıstık alerjim var") sohbet boyunca taşınır. */
export const mutfakKacin = (metin, b) => { const n = sadelestirZ(metin); if (/alerjim (yok|gecti)/.test(n)) return []; const l = ALERJI.test(n) && !/(^| )(annem[a-z]*|babam[a-z]*|esim[a-z]*|kocam[a-z]*|karim[a-z]*|oglum[a-z]*|kizim[a-z]*|cocu[a-z]*|arkadas[a-z]*|kardes[a-z]*|misafir[a-z]*)( |$)/.test(n) ? alerjiBul(n) : []; return [...new Set([...(b.mfKacin || []), ...l])]; };
export const mutfakBaglam = (sonuc, b) => {
  if (sonuc.mf !== undefined) return sonuc.mf; const m = b.mf;
  // Öbür yolların gösterdiği tarif listesi ve tarif kartı da sürdürülebilir ("2", "sütlü olmasın", "6 kişilik")
  if (sonuc.w?.tip === 'tarif' && sonuc.w.kler?.length && ['tarifOner', 'malzemeTarif', 'tarifListe', 'baskaTarif', 'tarifKategori'].includes(sonuc.niyet)) return { tip: 'liste', kler: sonuc.w.kler, kisi: null, mal: null };
  if (sonuc.niyet === 'tarifDetay' && sonuc.tarif) return { tip: 'tarif', k: sonuc.tarif, kisi: null, i: null }; if (!m || sonuc.w?.acil || ['kriz', 'yemeSinyali'].includes(sonuc.niyet)) return null;
  const yas = (m.yas || 0) + 1; return yas <= (m.tip === 'tarif' ? 8 : 2) ? { ...m, yas } : null;
};
