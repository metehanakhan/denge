// Koç paketi 3 (docs/besin/KOC_PAKETI.md §3, IS_SIRASI Sıra 7): 15 mutfak ve beslenme dersi.
// Biçim §5.4'e göre: hikâye kartı değil, tarif ekranlarında ve alt sayfalarda kısa bilgi kutusu (dersKutusu).
// Yaprak modül, tembel yüklenir (tarifler.js'i çeker; ilk yüklemeye girmez: tests/hesap.test.mjs).
//
// Kural: metindeki her sayı foods.js'ten (gerekirse tarifler.js / tarifHesapla'dan) ya da uygulamanın mevcut
// kurallarından HESAPLANIR, elle yazılmaz. Her ders kullandığı değerleri `veri` içinde taşır; tests/dersler.test.mjs
// metindeki her sayının `veri`den geldiğini ve belgedeki tabloyla tutarlı olduğunu denetler.
// Ders 13–15 sayısal değil; uygulamanın kurallarına bağlı: uyku bandı (saglik.js), trend (calc.js), kuvvet programı (antrenman.js).
// Dil koç dili: kısa, yargısız. Kayıt modunda (hamilelik / emzirme) kilo verme dili yok; gerekli derslerin nötr metni var.
import { FOODS } from './foods.js';
import { tarifBul } from './tarifler.js';
import { ykGram } from './tarif.js';
import { SAYAC, trend, kayitModu } from './calc.js';
import { kuvvetSeyri, HAFTALAR_K } from './antrenman.js';
import { elOlculeri } from './ayristir.js';
import { UYKU_BANDI, UYKU_KISA } from './saglik.js';
import { store } from './store.js';
import { ikon, esc, sayi, ondalik } from './ui.js';

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
const besin = (id) => {
  const b = besinBy.get(id);
  if (!b) throw new Error(`dersler: ${id} foods.js'te yok`);
  return b;
};
// Porsiyon: foods.js'teki ev ölçüsü adı ve gramı ([ad, g]); adın başındaki sayı (ör. "10 adet") da veriden gelir.
const por = (id, re) => {
  const p = besin(id).por.find(([a]) => re.test(a));
  if (!p) throw new Error(`dersler: ${id} porsiyonu ${re} yok`);
  return { ad: p[0], g: p[1], adet: parseInt(p[0], 10) || 1 };
};
// g gramın değeri (yuvarlanmamış); yuvarlama metinde sayi()/ondalik() ile.
const deger = (id, g) => { const b = besin(id); const r = g / 100; return { k: b.k * r, p: b.p * r, l: (b.l || 0) * r, s: (b.s || 0) * r }; };
const tarif = (id) => {
  const t = tarifBul(id);
  if (!t) throw new Error(`dersler: tarif ${id} yok`);
  return t;
};

// Kayıt modu: calc.js kayitModu ile aynı koşul (Sıra 0, main'de). Bu dalın tabanında henüz yok; birleşince oradan alınabilir.
// Kayıt modu (hamilelik ve emzirme) tek kaynaktan: calc.kayitModu (Sıra 0)
export const kayitProfili = (p = store.get().profil) => kayitModu(p);

// Senaryo sayıları (besin verisi değil, dersin örneği): belgedeki örneklerle aynı.
export const SENARYO = { cayBardak: 6, cayKup: 2, peynirDilim: 2, yumurtaAdet: 2, ekmekDilim: 2, lahmacunAdet: 3, tartiSicrama: 1, ekranDk: 30 };
// Günlük lif önerisi (EFSA 2010; KOC_PAKETI §0). Referans değer, besin verisi değil.
export const LIF_GUNLUK = 25;

// Her ders: { no, id, baslik, hesap(kayit) → { metin, dene, veri } }
const TANIM = [
  { no: 1, id: 'yag-kasigi', baslik: 'Yağ kaşığı', hesap() {
    const yk = ykGram('zeytinyagi');
    const ykKcal = deger('zeytinyagi', yk).k;
    const t = tarif('zeytinyagli-sarma-hafif');
    const hafifKasik = Math.round(t.malzemeler.filter((m) => m.fid === 'zeytinyagi').reduce((a, m) => a + m.g, 0) / yk);
    const fark = t.hafif.klasikDeger.k - t.deger.k;
    return {
      veri: { ykG: yk, ykKcal, hafifKasik, hafifK: t.deger.k, klasikK: t.hafif.klasikDeger.k, fark },
      metin: `Bir yemek kaşığı zeytinyağı ${sayi(ykKcal)} kcal. Yarım su bardağı yağla yapılan sarma, ${hafifKasik} kaşıklı sarmadan porsiyonda ${sayi(fark)} kcal fazla.`,
      dene: 'Yağı şişeden değil kaşıkla dök.',
    };
  } },
  { no: 2, id: 'kizartma', baslik: 'Kızartma ve fırın', hesap() {
    const pk = deger('patlican-kizartmasi', por('patlican-kizartmasi', /^1 porsiyon/).g).k;
    const pz = deger('patlican-kozlenmis', por('patlican-kozlenmis', /^1 porsiyon/).g).k;
    const tk = deger('patates-kizartmasi', por('patates-kizartmasi', /orta/).g).k;
    const th = deger('patates-haslanmis', por('patates-haslanmis', /orta/).g).k;
    return {
      veri: { patlicanKizartma: pk, patlicanKozlenmis: pz, patatesKizartma: tk, patatesHaslanmis: th },
      metin: `Bir porsiyon patlıcan kızartması ${sayi(pk)} kcal, közlenmişi ${sayi(pz)} kcal. Orta porsiyon patates kızartması ${sayi(tk)} kcal, haşlanmış bir patates ${sayi(th)} kcal.`,
      dene: 'Kızartacağını fırına ver.',
    };
  } },
  { no: 3, id: 'cay-sekeri', baslik: 'Çaydaki şeker', hesap() {
    const kup = por('seker', /küp/);
    const kupKcal = deger('seker', kup.g).k;
    const { cayBardak, cayKup } = SENARYO;
    const gunluk = kupKcal * cayBardak * cayKup;
    const yil = Math.round((gunluk * 365) / 1000) * 1000;
    return {
      veri: { kupG: kup.g, sayacKupG: SAYAC.sekerKupG, kupKcal, cayBardak, cayKup, gunluk, yil },
      metin: `Bir küp şeker ${sayi(kupKcal)} kcal. Günde ${cayBardak} bardak çaya ${cayKup}'şer küp: günde ${sayi(gunluk)}, yılda yaklaşık ${sayi(yil)} kcal.`,
      dene: 'Bir bardağı şekersiz iç.',
    };
  } },
  { no: 4, id: 'protein', baslik: 'Protein tabağı', hesap() {
    const tavukG = 100;
    const tavukP = deger('tavuk-gogsu-izgara', tavukG).p;
    const suzmeP = deger('suzme-yogurt-yagsiz', por('suzme-yogurt-yagsiz', /kase/).g).p;
    const yumurtaP = deger('haslanmis-yumurta', por('haslanmis-yumurta', /orta/).g * SENARYO.yumurtaAdet).p;
    const merc = deger('mercimek-haslanmis', por('mercimek-haslanmis', /su bardağı/).g);
    return {
      veri: { tavukG, tavukP, suzmeP, yumurtaAdet: SENARYO.yumurtaAdet, yumurtaP, mercimekP: merc.p, mercimekL: merc.l },
      metin: `${tavukG} g ızgara tavukta ${sayi(tavukP)} g protein var; bir kase yağsız süzme yoğurtta ${sayi(suzmeP)} g, ${SENARYO.yumurtaAdet} yumurtada ${sayi(yumurtaP)} g. Bir su bardağı haşlanmış mercimek ${sayi(merc.p)} g protein ve ${sayi(merc.l)} g lif verir.`,
      dene: 'Her öğüne bir avuç protein ekle.',
    };
  } },
  { no: 5, id: 'ekmek-pilav', baslik: 'Ekmek ve pilav', hesap() {
    const beyaz = deger('beyaz-ekmek', por('beyaz-ekmek', /^1 dilim/).g);
    const tam = deger('tam-bugday-ekmek', por('tam-bugday-ekmek', /^1 dilim/).g);
    const lifKat = Math.round(tam.l / beyaz.l);
    const bulgurKat = Math.round(besin('bulgur-pilavi').l / besin('pirinc-pilavi').l);
    return {
      veri: { beyazK: beyaz.k, tamK: tam.k, lifKat, bulgurKat },
      metin: `Bir dilim beyaz ekmek ${sayi(beyaz.k)} kcal, tam buğday ${sayi(tam.k)} kcal: kalori yakın, lifi ${lifKat} katı. Bulgur pilavında pirinç pilavının ${bulgurKat} katı lif var.`,
      dene: 'Pilav yerine bulgur seç.',
    };
  } },
  { no: 6, id: 'tuz', baslik: 'Tuz', hesap() {
    const tuzNa = deger('tuz', por('tuz', /tatlı kaşığı/).g).s;
    const peynirNa = deger('beyaz-peynir', por('beyaz-peynir', /^1 dilim/).g * SENARYO.peynirDilim).s;
    const zeytin = por('yesil-zeytin', /^10 adet/);
    const zeytinAz = por('yesil-zeytin', /^5 adet/).adet;
    const zeytinNa = deger('yesil-zeytin', zeytin.g).s;
    const simitNa = deger('simit', por('simit', /^1 adet/).g).s;
    return {
      veri: { tuzNa, sinir: SAYAC.sodyumHedef, peynirDilim: SENARYO.peynirDilim, peynirNa, zeytinAdet: zeytin.adet, zeytinNa, simitNa, zeytinAz },
      metin: `Bir tatlı kaşığı tuz ${sayi(tuzNa)} mg sodyum; günlük üst sınır ${sayi(SAYAC.sodyumHedef)} mg. ${SENARYO.peynirDilim} dilim beyaz peynir ${sayi(peynirNa)} mg, ${zeytin.adet} yeşil zeytin ${sayi(zeytinNa)} mg, bir simit ${sayi(simitNa)} mg.`,
      dene: `Peyniri suda beklet, zeytini ${zeytinAz} tanede bırak.`,
    };
  } },
  { no: 7, id: 'icecek', baslik: 'İçecekler', hesap() {
    const kola = deger('kola', por('kola', /kutu/).g).k;
    const ayran = deger('ayran', por('ayran', /su bardağı/).g).k;
    return {
      veri: { kola, ayran, soda: besin('soda').k },
      metin: `Bir kutu kola ${sayi(kola)} kcal, bir bardak ayran ${sayi(ayran)} kcal. Su ve sade soda kalori getirmez.`,
      dene: 'Yemekte su ya da ayran iç.',
    };
  } },
  { no: 8, id: 'disarida', baslik: 'Dışarıda yemek', hesap() {
    const doner = deger('pilav-ustu-doner', por('pilav-ustu-doner', /porsiyon/).g).k;
    const iskender = deger('iskender', por('iskender', /^1 porsiyon/).g).k;
    const evDurum = tarif('ev-tavuk-durum').deger.k;
    const cigDurum = deger('cig-kofte-durum', por('cig-kofte-durum', /adet/).g).k;
    const cigPorsiyon = deger('cig-kofte', por('cig-kofte', /porsiyon/).g).k;
    return {
      veri: { doner, iskender, evDurum, cigDurum, cigPorsiyon },
      metin: `Pilav üstü döner ${sayi(doner)} kcal, İskender ${sayi(iskender)} kcal, evde tavuk dürüm ${sayi(evDurum)} kcal. Çiğ köfte dürüm ${sayi(cigDurum)} kcal; marula sarılı porsiyon ${sayi(cigPorsiyon)} kcal.`,
      dene: 'Dürüm yerine porsiyon ve salata seç.',
    };
  } },
  { no: 9, id: 'lahmacun', baslik: 'Lahmacun adedi', hesap(kayit) {
    const dukkan = deger('lahmacun', por('lahmacun', /^1 adet/).g).k;
    const ev = tarif('lavas-lahmacun').deger.k;
    const n = SENARYO.lahmacunAdet;
    const ilk = `Dükkân lahmacunu ${sayi(dukkan)} kcal, evde lavaşla ${sayi(ev)} kcal: ikisi yakın.`;
    return {
      veri: { dukkan, ev, adet: n, toplam: dukkan * n },
      metin: kayit ? `${ilk} Yanına cacık ya da salata eklemek tabağı dengeler.` : `${ilk} Fark adette: ${n} lahmacun ${sayi(dukkan * n)} kcal.`,
      dene: kayit ? 'Lahmacunun yanına bir kase cacık ekle.' : 'Bir lahmacun ve bir kase cacık dene.',
    };
  } },
  { no: 10, id: 'tatli', baslik: 'Tatlı krizi', hesap() {
    const s = tarif('firin-sutlac-az-sekerli');
    const k = tarif('kabak-tatlisi-az-sekerli');
    return {
      veri: { sutlac: s.deger.k, sutlacKlasik: s.hafif.klasikDeger.k, kabak: k.deger.k, kabakKlasik: k.hafif.klasikDeger.k },
      metin: `Az şekerli fırın sütlaç ${sayi(s.deger.k)} kcal, klasiği ${sayi(s.hafif.klasikDeger.k)} kcal. Az şekerli kabak tatlısı ${sayi(k.deger.k)} kcal, klasiği ${sayi(k.hafif.klasikDeger.k)} kcal.`,
      dene: 'Tatlıyı yemekten hemen sonra, küçük kasede ye.',
    };
  } },
  { no: 11, id: 'lif', baslik: 'Lif ve tokluk', hesap() {
    const merc = Math.round(deger('mercimek-haslanmis', por('mercimek-haslanmis', /su bardağı/).g).l);
    const ekmek = Math.round(deger('tam-bugday-ekmek', por('tam-bugday-ekmek', /^1 dilim/).g * SENARYO.ekmekDilim).l);
    const salata = Math.round(deger('mevsim-salata', por('mevsim-salata', /kase/).g).l);
    return {
      veri: { gunluk: LIF_GUNLUK, mercimek: merc, ekmekDilim: SENARYO.ekmekDilim, ekmek, salata, toplam: merc + ekmek + salata },
      metin: `Günde ${LIF_GUNLUK} g lif uzun süre tok tutar. Bir su bardağı haşlanmış mercimek ${merc} g, ${SENARYO.ekmekDilim} dilim tam buğday ekmek ${ekmek} g, bir kase salata ${salata} g lif verir.`,
      dene: 'Öğle yemeğine bir kase salata ekle.',
    };
  } },
  { no: 12, id: 'porsiyon', baslik: 'Porsiyon gözü', hesap() {
    const el = (id, tur) => { const x = elOlculeri(besin(id)).find((e) => e.tur === tur); if (!x) throw new Error(`dersler: ${id} ${tur} el ölçüsü yok`); return { g: x.g, k: deger(id, x.g).k }; };
    const tavuk = el('tavuk-gogsu-izgara', 'avucici');
    const pilav = el('bulgur-pilavi', 'yumruk');
    return {
      veri: { tavukG: tavuk.g, tavukK: tavuk.k, pilavG: pilav.g, pilavK: pilav.k },
      metin: `Elin ölçü kabın: avuç içi kadar ızgara tavuk ${tavuk.g} g ve ${sayi(tavuk.k)} kcal, yumruk kadar bulgur pilavı ${pilav.g} g ve ${sayi(pilav.k)} kcal.`,
      dene: 'Tabağının yarısını sebzeyle doldur.',
    };
  } },
  { no: 13, id: 'uyku', baslik: 'Uyku ve iştah', hesap() {
    return {
      veri: { alt: UYKU_BANDI.alt, ust: UYKU_BANDI.ust, kisa: UYKU_KISA.saat, gece: UYKU_KISA.gece, ekranDk: SENARYO.ekranDk },
      metin: `Yetişkin için yeterli uyku ${UYKU_BANDI.alt}–${UYKU_BANDI.ust} saat. ${UYKU_KISA.saat} saatin altındaki geceden sonra iştah artabilir; ${UYKU_KISA.gece} kısa geceden sonra Kiloa seni uyarır.`,
      dene: `Ekranı yatmadan ${SENARYO.ekranDk} dk önce bırak.`,
    };
  } },
  { no: 14, id: 'tarti', baslik: 'Tartı inişli çıkışlı', hesap(kayit) {
    // Çizginin tek güne tepkisi doğrudan calc.js trend()'inden: iki ardışık tartı, ikincisi SENARYO.tartiSicrama kg fazla.
    const t = trend([{ t: '2026-01-01', kg: 80 }, { t: '2026-01-02', kg: 80 + SENARYO.tartiSicrama }]);
    const cizgi = Math.round((t[1].trend - t[0].trend) * 10) / 10;
    const ikinci = `Tartı bir günde ${SENARYO.tartiSicrama} kg artarsa çizgi yalnız ${ondalik(cizgi)} kg kıpırdar.`;
    return {
      veri: { sicrama: SENARYO.tartiSicrama, cizgi },
      metin: kayit ? `Tartı her gün su ve tuz yüzünden oynar; bu dönemde değişimi doktorun izler. ${ikinci}`
        : `Tartı her gün su ve tuz yüzünden oynar; Kiloa çizgiyi yavaş günceller. ${ikinci}`,
      dene: 'Tek sayıya değil çizgiye bak.',
    };
  } },
  { no: 15, id: 'kas', baslik: 'Kas neden önemli', hesap(kayit) {
    const seyir = kuvvetSeyri();
    const ilk = seyir[0];
    const sonra = seyir[1] || seyir[0];
    const veri = { hafta: HAFTALAR_K.length, ilkHafta: ilk.son, ilkGun: ilk.gun, sonraGun: sonra.gun };
    if (kayit) {
      return { veri, metin: 'Kas günlük hareketi kolaylaştırır. Bu dönemde hangi hareketin uygun olduğunu doktorunla belirle.', dene: 'Doktorunun uygun gördüğü hareketi yap.' };
    }
    return {
      veri,
      metin: `Kuvvet günleri ve yeterli protein kas kaybını azaltır. Ev programı ${veri.hafta} hafta: ilk ${ilk.son} hafta haftada ${ilk.gun} gün, sonra ${sonra.gun} gün.`,
      dene: 'Kuvvet gününde setini tamamla.',
    };
  } },
];
export const DERS_SAYISI = TANIM.length;

// Tek dersi şimdi hesaplar (önbelleksiz; testler besin verisini değiştirip metnin değiştiğini görür).
export function dersHesapla(no, { kayit = kayitProfili() } = {}) {
  const d = TANIM.find((x) => x.no === no);
  return d ? { no: d.no, id: d.id, baslik: d.baslik, ...d.hesap(!!kayit) } : null;
}
const onbellek = new Map();
// 15 dersin hesaplanmış hâli: [{ no, id, baslik, metin, dene, veri }]
export function dersler({ kayit = kayitProfili() } = {}) {
  const k = kayit ? 1 : 0;
  if (!onbellek.has(k)) onbellek.set(k, TANIM.map((d) => dersHesapla(d.no, { kayit: !!kayit })));
  return onbellek.get(k);
}
export const ders = (no, secenek) => dersler(secenek).find((d) => d.no === no) || null;

// ---------- Eşleme: hangi ekranda hangi ders ----------
// Tarif kartı (haftalikEkran.js tarifDetayAc): kartta en çok bir kutu.
export const TARIF_DERS = {
  // 1 Yağ kaşığı: yağın tencereye girdiği tarifler
  'firin-borek-ispanak': 1, 'lavas-gozleme': 1, 'cilbir-hafif': 1, 'zeytinyagli-sarma-hafif': 1, 'taze-fasulye': 1, 'zeytinyagli-pirasa': 1,
  'barbunya-pilaki': 1, 'ispanakli-yumurta': 1,
  // 2 Kızartma ve fırın: kızartması fırına alınmış tarifler
  'imam-bayildi-firin': 2, 'musakka-firin': 2, 'izmir-kofte-firin': 2, 'firin-karniyarik': 2, 'firin-mucver': 2, 'firin-kofte': 2, 'firin-tavuk': 2,
  // 4 Protein tabağı
  'tavuk-sote': 4, 'tavuk-sis': 4, 'tavuk-salata': 4, 'ton-salata': 4, 'firin-somon': 4, 'hunkar-hafif': 4, 'tas-kebabi-hafif': 4,
  'sebzeli-omlet': 4, 'suzme-kase': 4, 'lorlu-tabak': 4,
  // 5 Ekmek ve pilav
  'bulgur-pilavi': 5, 'tavuklu-bulgur': 5, 'kisir': 5, 'yan-ekmek': 5, 'yan-pirinc': 5,
  // 6 Tuz
  'klasik-hafif': 6, 'peynirli-ekmek': 6, 'yan-peynir': 6, 'yan-zeytin': 6,
  // 7 İçecekler
  'yan-ayran': 7,
  // 8 Dışarıda yemek: döner, dürüm, çiğ köfte
  'ev-tavuk-durum': 8, 'cig-kofte-ev': 8, 'yumurtali-durum': 8,
  // 9 Lahmacun adedi
  'lavas-lahmacun': 9,
  // 10 Tatlı krizi
  'firin-sutlac-az-sekerli': 10, 'kabak-tatlisi-az-sekerli': 10, 'firin-elma': 10,
  // 11 Lif ve tokluk: baklagil ve salata
  'ezogelin-hafif': 11, 'mercimek-corbasi': 11, 'nohut-yemegi': 11, 'kuru-fasulye': 11, 'yesil-mercimek': 11, 'karnabahar-nohut': 11,
  'mercimek-koftesi': 11, 'coban-salata': 11, 'yesil-salata': 11,
  // 12 Porsiyon gözü: kepçeyle ya da adetle bölünen yemekler
  'biber-dolma-etli': 12, 'lahana-sarma-etli': 12, 'ev-mantisi-hafif': 12, 'ton-makarna': 12, 'kiymali-ispanak': 12, 'etli-turlu': 12,
};
// Porsiyon alt sayfası (yemekSec.js porsiyonAc): besin kaydı. Önce kimlik, sonra kategori.
export const BESIN_DERS = {
  'cay-sekerli': 3, 'cay-sekersiz': 3, 'turk-kahvesi-sekerli': 3, 'turk-kahvesi-sade': 3, seker: 3,
  ayran: 7, 'ayran-light': 7,
  zeytinyagi: 1, 'ayicek-yagi': 1, tereyagi: 1,
  'patlican-kizartmasi': 2, 'patates-kizartmasi': 2, 'sigara-boregi': 2, 'hamsi-tava': 2, 'kalamar-tava': 2,
  'beyaz-ekmek': 5, 'pirinc-pilavi': 5,
  'beyaz-peynir': 6, 'yesil-zeytin': 6, 'siyah-zeytin': 6, simit: 6,
  'doner-et': 8, 'doner-tavuk': 8, 'durum-doner-et': 8, 'durum-doner-tavuk': 8, 'yarim-ekmek-doner': 8, 'pilav-ustu-doner': 8,
  iskender: 8, 'cig-kofte': 8, 'cig-kofte-durum': 8,
  lahmacun: 9,
};
export const KATEGORI_DERS = { 'İçecekler': 7, 'Tatlılar': 10 };

export const tarifDersi = (id) => TARIF_DERS[id] || null;
export const besinDersi = (b) => (b ? BESIN_DERS[b.id] || KATEGORI_DERS[b.kat] || null : null);

// ---------- Günün dersi (Planım, Sıra 6) ----------
// 30 günlük plana 15 ders iki tur: 1. günden 15. güne belgeye uygun sıra, 16–30 aynı sıra (tekrar pekiştirir).
// Tartı dersi ilk gün (her sabah tartı başlar), uyku 1. haftanın sonunda, kas dersi 15. gün (kuvvet programı
// rehberli programın 15. günü açılır: antrenman.js KUVVET_ACILIS). 30'dan sonra döngü sürer.
export const GUN_SIRASI = [14, 1, 3, 12, 7, 4, 13, 2, 5, 11, 6, 8, 9, 10, 15];
export function gununDersi(programGunu, secenek) {
  const g = Math.floor(Number(programGunu));
  if (!(g >= 1)) return null;
  return ders(GUN_SIRASI[(g - 1) % GUN_SIRASI.length], secenek);
}

// ---------- Bilgi kutusu ----------
// Tek, küçük kutu: başlık, 1–2 cümle, "Bugün dene: …". Sekme ana ekranlarında değil; tarif ve alt sayfalarda.
// Sayı ile birimi arasında bölünmez boşluk: dar ekranda "241 / kcal" diye kırılmasın (Sıra 5 hafifSatiri ile aynı kural).
const bolunmez = (s) => s.replace(/(\d) (kcal|mg|g|kg|saat|dk|hafta|gün|lahmacun|bardak|dilim|yeşil)(?=[\s.,;:]|$)/g, '$1 $2');
export function dersKutusu(d) {
  if (!d) return '';
  return `<aside class="oneri ders-kutu" data-ders="${d.no}" aria-label="Mutfak dersi: ${esc(d.baslik)}">${ikon('kitap')}<div>
    <b>${esc(d.baslik)}</b><p>${bolunmez(esc(d.metin))}</p><p class="ders-dene"><span>Bugün dene:</span> ${bolunmez(esc(d.dene))}</p></div></aside>`;
}
export const tarifDersKutusu = (id, secenek) => dersKutusu(tarifDersi(id) ? ders(tarifDersi(id), secenek) : null);
export const besinDersKutusu = (b, secenek) => dersKutusu(besinDersi(b) ? ders(besinDersi(b), secenek) : null);
