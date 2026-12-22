// K6 profilleri (ANA_PLAN §0.3): onay görüntüleri ve testler için gerçek kullanıcı durumları.
//   import { profilYukle, PROFILLER } from './profiller.mjs';
//   await profilYukle(js, 'yeni', 'koyu');   // tarayici.mjs'in js() işleviyle, sayfa açıkken; tema: koyu | acik | null
// Profiller:
//   yeni    : 4 gün, 3 tartı (114,0 → 113,6 → 113,1 kg), tek eksik ölçü (yalnız boyun ve bel), sağlık kaydı yok
//   tarti-N : N tartı (1, 3, 6, 7, 30), her gün bir tartı, demo kilo eğrisiyle; N = 1 ise tek gün
//   demo    : 45 günlük demo (js/demo.js)
//   tansiyon-yuksek : demo; son iki tansiyon 1. evre (146/92, 144/91 mmHg; geçici, uydurma veri, kişinin değeri değil)
//   tansiyon-acil   : demo; son tansiyon 184/112 mmHg (≥ 180/110, acil rozet ve acil kart; geçici, uydurma veri)
//   hamile  : Sıra 0 (P0-1): yapay kadın, "Hamileyim ya da emziriyorum" seçili; 9 gün (rehberli programın 2. haftası),
//             3 tartı (HAMILE_TARTI), ölçü yok, kişinin gerçek bilgisi değil
//   beden-yapay : "yeni" gibi 4 gün ve 3 tartı; tek ölçü kaydında yapay beden profili (BEDEN_YAPAY, koordinatör
//             kararları 4; kişinin gerçek ölçüleri değil), giysi ölçülerinden omuz genişliği ve kol boyu dolu, dış bacak boş
// Hepsi aynı tohumla üretilir; tarihler bugüne göre kayar. Tur kartları kapalıdır, "demo" bayrağı yalnız demo profilinde.
//   yolculuk-8  : Sıra 3 (P0-2, P0-4). Programın 8. günü ("Bütçe haftası başlıyor"); 1–7. günler demo öğünleri, öğrenme
//             haftasının son iki günü YOLCULUK_FAZLA kcal (o hafta "sadece yaz"), bugün kahvaltı ve öğle; tartı 1–7. günlerde,
//             bugün yok. Çekimde tarih bir Çarşamba'ya sabitlenir (program Çarşamba başlamış olur).
//   erken-seker : Sıra 3 (P0-5). 30. gün; yapay kadın (ERKEN_KISI), şeker ilacı (insülin) ve tansiyon, açık güvenlik
//             sınırıyla yumuşak; 30 günde ERKEN_KAYIP kadar doğrusal tartı (trendle ≈ %1,9: planın önünde)
//   erken-yavas : Sıra 3 (P0-5). Aynı yapay kişi ilaçsız ("Dengeli"); trend kaybı ≈ %0,6 (gerçekten yavaş)
//   yolculuk-15 : Sıra 6b (K8). Dolu bir yolculuk: 30 günlük planın 15. günü (3. hafta), demo öğünleri, tartıları,
//             yürüyüşleri ve antrenmanları; bugün kahvaltı ve öğle. Bugün sınırından sonraki kayıtlar (ölçü, form) yok.
//   yas-61  : Sıra 6b (a). yolculuk-15 ile aynı gün ve veri, yaş 61 (yapay); adımlar YAS61_ADIM bandında (≈ 9.000),
//             böylece 60 yaş üstü 8.000 adım sınırı görünür. Kişinin gerçek bilgisi değil.
//   bakim-uyari : Sıra 15 (Y7). Yapay erkek (BAKIM_KISI), BAKIM_GUN gündür bakımda (koruduğu kilo = hedef kilo); her gün
//             tartı, koruduğu kilodan BAKIM_ARTIS kadar doğrusal artış (trend ≈ +2,2 kg: "mini toparlanma" kartı)
//   bakim-toparlanma : aynı kişi; mini toparlanmanın 5. günü (10 gün kaldı)
//   bakim-donus : aynı kişi; mini toparlanma dün bitti (15. gün: dönüş satırı), son 14 günde tartı biraz indi
//   y9-*        : Sıra 9 (30 günlük yolculuk P1). Demo öğünleriyle N. program günü; ayrıntı Y9 tablosunda (uydurma veri).
export const Y9 = {
  // P1-5: 17. gün (3. hafta, adım görevi); demo adımları (~4.500 → ~6.000)
  'y9-17': { gun: 17 },
  // P1-5: 65 yaş, her gün 7.500 adım: program 9.500'e, ortalama 8.000'e çıkardı; üst sınır 8.000
  'y9-17-yasli': { gun: 17, kisi: { yas: 65 }, adim: 7500 },
  // P1-2: 28. gün, 1., 14. ve 28. günde ölçü; bugünün görevleri bitti (ölçü, özet, tartı)
  'y9-28': { gun: 28, olcu: [1, 14, 28], isaretBugun: ['ozet'] },
  // P1-2: 29. gün (rutinin ilk günü), aynı ölçüler
  'y9-29': { gun: 29, olcu: [1, 14, 28] },
  // P1-10: 1. gün; yapay kadın (ERKEN_KISI), tansiyon, şeker ilacı ve kalp
  'y9-saglik': { gun: 1, kisi: 'erken', saglik: { tansiyon: true, insulin: true, kalp: true } },
  // P1-10: aynı kişi 25. günde, %5'ten fazla kayıp (insülin ve tansiyon)
  'y9-saglik-25': { gun: 25, kisi: 'erken', saglik: { tansiyon: true, insulin: true }, kayip: 0.09 },
  // P1-8: 13. gün; 8.–12. günler boş (5 gün yokluk), bugün henüz kayıt yok
  'y9-donus': { gun: 13, bos: [8, 9, 10, 11, 12, 13] },
  // P1-7: 7. gün; 2. ve 4. gün yalnız kahvaltı (tamamlanmamış), bugün özet günü
  'y9-7': { gun: 7, eksik: [2, 4] },
  // P1-4: 24. gün; ilk 14 gün kayıp, sonra düz (±0,4 kg)
  'y9-plato': { gun: 24, tarti: 'plato' },
  // P1-3: 10. gün; dünkü tartı trendin altında, bugünkü +1,1 kg
  'y9-sicrama': { gun: 10, tarti: 'sicrama' },
  // P1-6, P1-11: 9. gün, akşam; bugün üç öğün (kcal bantta, hedefin üstünde), gün tamamlanmadı
  'y9-9': { gun: 9, bugunKcal: 'bant' },
  // P1-6: 9. gün, gün tamamlandı, kcal bandın üstünde (hedef görevi kaçtı)
  'y9-9-asim': { gun: 9, bugunKcal: 'asim', bugunTamam: true },
};
export const Y9_OLCU = { boyun: 43.1, bel: 117.3, karin: 121.7, kalca: 119.9 }; // yapay, ondalıklı (kimsenin ölçüsü değil)
export const PROFILLER = ['yeni', 'tarti-1', 'tarti-3', 'tarti-6', 'tarti-7', 'tarti-30', 'demo', 'beden-yapay', 'tansiyon-yuksek', 'tansiyon-acil', 'ozet-sinir', 'yolculuk-8', 'erken-seker', 'erken-yavas', 'hamile', 'yolculuk-15', 'yas-61', 'bakim-uyari', 'bakim-toparlanma', 'bakim-donus', ...Object.keys(Y9)];
// Sıra 15 yapay bakım senaryosu (uydurma veri, kimsenin ölçüsü değil)
export const BAKIM_KISI = { cinsiyet: 'e', yas: 41, boy: 178, hedefKilo: 82, aktivite: 1.375, hiz: 0.5 };
export const BAKIM_GUN = 60;
export const BAKIM_ARTIS = 2.8;
// Sıra 3 yapay senaryoları (uydurma veri, kimsenin ölçüsü değil)
export const YOLCULUK_FAZLA = 2900;
export const ERKEN_KISI = { cinsiyet: 'k', yas: 46, boy: 164, kilo: 94, hedefKilo: 76, aktivite: 1.2, hiz: 0.75 };
// 30 günlük doğrusal tartı kaybı (kg); trend (calc.trend) gecikmeli izlediği için trend yüzdesi biraz düşük çıkar
export const ERKEN_KAYIP = { 'erken-seker': 2.5, 'erken-yavas': 0.8 };
export const ERKEN_SAGLIK = { 'erken-seker': { insulin: true, tansiyon: true }, 'erken-yavas': {} };
// K3 onay görüntüleri için geçici tansiyon değerleri (mmHg): son kayıtlar demo geçmişinin sonuna eklenir
export const TANSIYON_EK = { 'tansiyon-yuksek': [[-1, 146, 92], [0, 144, 91]], 'tansiyon-acil': [[-1, 146, 92], [0, 184, 112]] };
// Geçici (Denetim 8 K3 / A5): haftanın özetinde bant sınırı senaryosu. Hedef 2.020 (§4 referans, formül), biten 6 gün
// ve sürmekte olan bugün; bir gün +16.000 adım. Grafikte 1 gün "Üstünde", metin "5/6 gün hedefi aşmadın" demeli.
export const OZET_SINIR_KCAL = [2120, 2140, 1970, 1720, 2270, 2100];
export const OZET_SINIR_ADIM = { 4: 16000 };
// Yapay beden profili (cm): göbek kuralı (karın ≥ göğüs + 8) ve bel yüksekliği notu (karın ≥ pantolon beli + 8) tetiklenir
export const BEDEN_YAPAY = { gogus: 110, karin: 123, kalca: 124, pantolonBel: 111, icBacak: 84, boyun: 44, bel: 118, uyluk: 70, kol: 37 };
export const BEDEN_YAPAY_BOY = 184;
export const BEDEN_YAPAY_GIYSI = { omuzGenisligi: 50, kolBoyu: 65 };
// Testlerin yapay beden senaryoları (Denetim 8: ölçüler yalnız burada; BEDEN_YAPAY'dan türetilir, kimsenin değil)
//   BEDEN_YAPAY_KISI : testlerdeki profil (boy BEDEN_YAPAY_BOY)
//   BEDEN_DUZ        : göbek kuralı tetiklenmeyen yapay ölçüler (karın < göğüs + 8)
//   BEDEN_DENEME     : yalnız göğüs sütunlu kendi tablosu (L/XL sınırı 108 cm) ve senaryo göğüsleri:
//                      aradaBuyuk 107,8 (L hedefinin 0,3 cm üstü), aradaKucuk 108,6, normal 112,6 (XL), enKucuk 99 (M)
export const BEDEN_YAPAY_KISI = { cinsiyet: 'e', yas: 35, boy: BEDEN_YAPAY_BOY, kilo: 118, hedefKilo: 95 };
export const BEDEN_DUZ = { ...BEDEN_YAPAY, gogus: 104, karin: 100, bel: 98, pantolonBel: 99, kalca: 108, boyun: 41 };
export const BEDEN_DENEME = {
  tablo: { id: 'ozel-deneme', marka: 'Deneme', tur: 'ust', cins: 'e', ozel: true, bedenler: [{ ad: 'M', gogus: [96, 102] }, { ad: 'L', gogus: [102, 108] }, { ad: 'XL', gogus: [108, 114] }, { ad: 'XXL', gogus: [114, 120] }] },
  gogus: { aradaBuyuk: 107.8, aradaKucuk: 108.6, normal: 112.6, enKucuk: 99 },
};
// "yeni" profili: üç tartı ve tek eksik ölçü (testler de buradan okur; elle kopyalanmaz)
export const YENI_TARTI = [114, 113.6, 113.1];
export const YENI_OLCU = { boyun: 44.5, bel: 124 };
// "hamile" profili (Sıra 0): yapay kadın; kurulumda hedef kilo istendiği için profilde bir hedef kilo durur (ekranlarda görünmemeli)
export const HAMILE_PROFIL = { cinsiyet: 'k', yas: 31, boy: 165, hedefKilo: 64, aktivite: 1.375, hiz: 0.75, deneyim: 'yok', saglik: { hamile: true } };
export const HAMILE_TARTI = [72, 72.3, 72.5];
export const HAMILE_GUN = 9;
// Sıra 6b yapay senaryoları (uydurma veri)
export const YOLCULUK_GUN = 15;
export const YAS61 = { yas: 61 };
export const YAS61_ADIM = [8600, 9400];

// Sayfada çalışan kod (js() içine verilir). ad: PROFILLER'dan biri.
export function profilKodu(ad, tema = null) {
  return `
    const { store } = await import('/js/store.js');
    const D = await import('/js/demo.js');
    const ad = ${JSON.stringify(ad)};
    const turlar = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true };
    let v;
    if (ad === 'demo') {
      v = D.demoVeri();
    } else if (ad.startsWith('tansiyon-')) {
      v = D.demoVeri();
      const son = Object.keys(v.gunler).sort().at(-1);
      const gun = (n) => { const d = new Date(son + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      const ek = ${JSON.stringify(TANSIYON_EK)}[ad].map(([n, buyuk, kucuk]) => ({ t: gun(n), zaman: '08:10', buyuk, kucuk }));
      v.saglikVeri.tansiyon = [...(v.saglikVeri.tansiyon || []).filter((x) => x.t < ek[0].t), ...ek];
    } else if (ad.startsWith('y9-')) {
      const c = ${JSON.stringify(Y9)}[ad];
      v = D.demoVeri({ gun: c.gun });
      const gunler = Object.keys(v.gunler).sort();
      const bugunA = gunler.at(-1), gunA = (n) => gunler[n - 1];
      v.saglikVeri = { tansiyon: [], nabiz: [], uyku: [], tahlil: [], form: [] };
      v.antrenman = { baslangic: null, gecmis: [] };
      v.rozetler = {};
      v.sablonlar = [];
      v.giysiOlcu = {};
      v.sonYedek = bugunA;
      v.program = { aktif: true, baslangic: gunler[0], isaret: {}, kutlanan: {} };
      v.profil.baslangicTarih = gunler[0];
      delete v.demo;
      v.olcum = (c.olcu || [1]).filter((n) => n <= c.gun).map((n) => ({ t: gunA(n), ...${JSON.stringify(Y9_OLCU)} }));
      if (c.kisi === 'erken') Object.assign(v.profil, ${JSON.stringify(ERKEN_KISI)}, { baslangicKilo: ${ERKEN_KISI.kilo}, neden: '' });
      else if (c.kisi) Object.assign(v.profil, c.kisi);
      v.profil.saglik = c.saglik || {};
      if (c.adim) for (const t of gunler) v.gunler[t].adim = c.adim;
      const ilkKg = v.profil.baslangicKilo || 114;
      if (c.kisi === 'erken') v.tarti = gunler.map((t, i) => ({ t, kg: Math.round((ilkKg - ((c.kayip || 0.01) * ilkKg * i) / Math.max(1, c.gun - 1)) * 10) / 10 }));
      if (c.tarti === 'plato') v.tarti = gunler.map((t, i) => ({ t, kg: Math.round((i < 14 ? 114 - 0.25 * i : 110.5 + [0.2, -0.3, 0.1, 0.3, -0.2, 0, -0.3, 0.2, 0.3, -0.2][(i - 14) % 10]) * 10) / 10 }));
      if (c.tarti === 'sicrama') v.tarti = gunler.map((t, i) => ({ t, kg: i === c.gun - 2 ? 111.6 : i === c.gun - 1 ? 112.7 : Math.round((114 - 0.25 * i) * 10) / 10 }));
      const o = (id, k) => [{ id, ad: 'Örnek öğün', por: 'hızlı', k, p: Math.round(k * 0.05), c: Math.round(k * 0.11), f: Math.round(k * 0.035) }];
      for (const n of c.eksik || []) v.gunler[gunA(n)] = { ...v.gunler[gunA(n)], tamam: false, ogun: { kahvalti: o('y9e' + n, 450), ogle: [], aksam: [], ara: [] } };
      for (const n of c.bos || []) { v.gunler[gunA(n)] = { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, adim: 0, hareket: [], sayac: {} }; v.tarti = v.tarti.filter((x) => x.t !== gunA(n)); }
      if (c.bugunKcal) {
        const k = c.bugunKcal === 'asim' ? 1200 : 800; // 3 öğün: 600 + 700 + k = 2.100 (hedefin üstü, bantta) ya da 2.500 (bandın üstü)
        v.gunler[bugunA] = { ...v.gunler[bugunA], tamam: !!c.bugunTamam, adim: 4000, hareket: [], ogun: { kahvalti: o('y9k', 600), ogle: o('y9o', 700), aksam: o('y9a', k), ara: [] } };
        Object.assign(v.profil, { uyarlanabilir: false, kilo: 114, hiz: 0.75, aktivite: 1.375, hedefKilo: 88, boy: 181, yas: 35, cinsiyet: 'e' });
      }
      for (const id of c.isaretBugun || []) v.program.isaret[bugunA] = [...(v.program.isaret[bugunA] || []), id];
      if (!v.tarti.length) v.tarti = [{ t: gunler[0], kg: ilkKg }];
      v.profil.kilo = v.tarti.at(-1).kg;
    } else if (ad === 'yolculuk-8' || ad.startsWith('erken-')) {
      const erken = ad.startsWith('erken-');
      v = D.demoVeri({ gun: erken ? 31 : 8 });
      const gunler = Object.keys(v.gunler).sort();
      const bugunA = gunler.at(-1);
      v.saglikVeri = { tansiyon: [], nabiz: [], uyku: [], tahlil: [], form: [] };
      v.antrenman = { baslangic: null, gecmis: [] };
      v.rozetler = {};
      v.sablonlar = [];
      v.olcum = [];
      v.giysiOlcu = {};
      v.sonYedek = null;
      v.program = { aktif: true, baslangic: gunler[0], isaret: {}, kutlanan: {} };
      v.profil.baslangicTarih = gunler[0];
      delete v.demo;
      if (erken) {
        const kisi = ${JSON.stringify(ERKEN_KISI)}, kayip = ${JSON.stringify(ERKEN_KAYIP)}[ad];
        v.tarti = gunler.map((t, i) => ({ t, kg: Math.round((kisi.kilo - (kayip * i) / 30) * 100) / 100 }));
        Object.assign(v.profil, kisi, { kilo: v.tarti.at(-1).kg, baslangicKilo: kisi.kilo, saglik: ${JSON.stringify(ERKEN_SAGLIK)}[ad], mod: 'kayip', erkenGoruldu: null, hizYavasla: null, kisitlama: null });
      } else {
        // Öğrenme haftasının son iki günü (6. ve 7. gün) "sadece yaz" haftasında fazla; bugün (8. gün) kahvaltı ve öğle
        const o = (id, k) => [{ id, ad: 'Örnek öğün', por: 'hızlı', k, p: Math.round(k * 0.05), c: Math.round(k * 0.11), f: Math.round(k * 0.035) }];
        for (const t of gunler.slice(5, 7)) v.gunler[t] = { ...v.gunler[t], tamam: true, ogun: { kahvalti: o('y8k' + t, 700), ogle: o('y8o' + t, 900), aksam: o('y8a' + t, ${YOLCULUK_FAZLA} - 1900), ara: o('y8r' + t, 300) } };
        v.gunler[bugunA] = { ...v.gunler[bugunA], tamam: false, adim: 0, hareket: [], su: 0, sayac: {}, ogun: { kahvalti: o('y8k', 480), ogle: o('y8o', 640), aksam: [], ara: [] } };
        v.tarti = v.tarti.filter((x) => x.t >= gunler[0] && x.t < bugunA);
        if (!v.tarti.length) v.tarti = [{ t: gunler[0], kg: 114 }];
        v.tarti[0].kg = 114;
        v.profil.kilo = v.tarti.at(-1).kg;
      }
    } else if (ad === 'yolculuk-15' || ad === 'yas-61') {
      v = D.demoVeri({ gun: ${YOLCULUK_GUN} });
      const gunler = Object.keys(v.gunler).sort();
      const bugunA = gunler.at(-1);
      // Demo 45 güne göre kurulu; bugünden sonraki kayıtlar (22. gün ölçüsü, 33. gün form testi, ileri rozetler) atılır
      v.olcum = v.olcum.filter((o) => o.t < bugunA);
      for (const k of Object.keys(v.saglikVeri)) v.saglikVeri[k] = (v.saglikVeri[k] || []).filter((x) => x.t <= bugunA);
      v.rozetler = {};
      v.program = { aktif: true, baslangic: gunler[0], isaret: {}, kutlanan: v.program.kutlanan };
      v.profil.baslangicTarih = gunler[0];
      // sonYedek demodaki gibi 2 gün önce: düzenli kullanıcı yedek almış (yedeksizde "Verilerini yedekle" kartı +27 kelime)
      delete v.demo;
      if (ad === 'yas-61') {
        Object.assign(v.profil, ${JSON.stringify(YAS61)});
        const [alt, ust] = ${JSON.stringify(YAS61_ADIM)};
        gunler.forEach((t, i) => { if (t < bugunA) v.gunler[t].adim = alt + ((i * 370) % (ust - alt)); });
      }
    } else if (ad.startsWith('bakim-')) {
      // Sıra 15 (Y7): bakımda kilo geri geliyor; tarihler bugüne göre
      v = D.demoVeri({ gun: ${BAKIM_GUN} });
      const gunler = Object.keys(v.gunler).sort();
      const kisi = ${JSON.stringify(BAKIM_KISI)}, artis = ${BAKIM_ARTIS}, son = gunler.length - 1;
      const donus = ad === 'bakim-donus';
      // Doğrusal artış ve küçük sabit dalga; dönüşte son 14 günde (toparlanma) 0,6 kg iniş
      v.tarti = gunler.map((t, i) => ({ t, kg: Math.round((kisi.hedefKilo - 0.2 + (artis * Math.min(i, donus ? son - 14 : son)) / son - (donus && i > son - 14 ? (0.6 * (i - son + 14)) / 14 : 0) + (((i * 7) % 5) - 2) * 0.08) * 100) / 100 }));
      v.saglikVeri = { tansiyon: [], nabiz: [], uyku: [], tahlil: [], form: [] };
      v.antrenman = { baslangic: null, gecmis: [] };
      v.rozetler = {};
      v.sablonlar = [];
      v.olcum = [];
      v.giysiOlcu = {};
      v.sonYedek = null;
      v.program = { aktif: false, baslangic: gunler[0], isaret: {}, kutlanan: {} };
      delete v.demo;
      Object.assign(v.profil, kisi, { kilo: v.tarti.at(-1).kg, baslangicKilo: 96, baslangicTarih: gunler[0], saglik: {}, uyarlanabilir: false,
        mod: 'bakim', modBaslangic: gunler[0], bakimHafta: 3, bakimKilo: kisi.hedefKilo, erkenGoruldu: gunler[0], hizYavasla: null, kisitlama: null });
      delete v.profil.geriErtele; delete v.profil.toparlanma;
      if (ad !== 'bakim-uyari') {
        const bas = gunler[donus ? son - 14 : son - 4];
        const d = new Date(bas + 'T12:00:00'); d.setDate(d.getDate() + 13);
        v.profil.toparlanma = { bas, bit: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
      }
    } else {
      const beden = ad === 'beden-yapay';
      const sinir = ad === 'ozet-sinir';
      const hamile = ad === 'hamile';
      const yeni = ad === 'yeni' || beden;
      const n = yeni || hamile ? 3 : sinir ? 1 : Number(ad.split('-')[1]);
      const gun = yeni ? 4 : hamile ? ${HAMILE_GUN} : sinir ? 21 : Math.max(n, 1);
      v = D.demoVeri({ gun });
      const gunler = Object.keys(v.gunler).sort();
      const kg = yeni ? ${JSON.stringify(YENI_TARTI)} : hamile ? ${JSON.stringify(HAMILE_TARTI)} : null;
      const gunSec = yeni ? [gunler[0], gunler[1], gunler[3]] : hamile ? [gunler[0], gunler[4], gunler.at(-1)] : gunler.slice(-n);
      // Demo tartılarını aynı günlerden al; yeni profilde yapay örnek (114,0 → 113,1; Sıra 20)
      const eski = new Map(v.tarti.map((x) => [x.t, x.kg]));
      v.tarti = gunSec.map((t, i) => ({ t, kg: kg ? kg[i] : (eski.get(t) ?? 114 - 0.12 * i) }));
      if (!hamile) v.tarti[0].kg = 114;
      v.olcum = hamile ? [] : beden ? [{ t: gunler[0], ...${JSON.stringify(BEDEN_YAPAY)} }]
        : yeni ? [{ t: gunler[0], ...${JSON.stringify(YENI_OLCU)} }] : v.olcum.filter((o) => o.t >= gunler[0]);
      v.giysiOlcu = beden ? Object.fromEntries(Object.entries(${JSON.stringify(BEDEN_YAPAY_GIYSI)}).map(([k, d]) => [k, [{ t: gunler[0], deger: d }]])) : {};
      if (beden) v.profil.boy = ${BEDEN_YAPAY_BOY};
      v.saglikVeri = { tansiyon: [], nabiz: [], uyku: [], tahlil: [], form: [] };
      v.antrenman = { baslangic: null, gecmis: [] };
      v.rozetler = {};
      v.sablonlar = [];
      v.program.baslangic = gunler[0];
      v.profil.kilo = v.tarti.at(-1).kg;
      v.profil.baslangicTarih = gunler[0];
      v.sonYedek = null;
      delete v.demo;
      if (hamile) {
        Object.assign(v.profil, ${JSON.stringify(HAMILE_PROFIL)}, { kilo: v.tarti.at(-1).kg, baslangicKilo: v.tarti[0].kg, uyarlanabilir: true, mod: 'kayip', neden: '' });
        v.profil.saglik = { hamile: true };
        v.program.isaret = {}; v.program.kutlanan = {};
      }
      if (sinir) {
        const kcal = ${JSON.stringify(OZET_SINIR_KCAL)}, adimlar = ${JSON.stringify(OZET_SINIR_ADIM)};
        const son7 = gunler.slice(-7);
        son7.forEach((t, i) => {
          const g = (v.gunler[t] ??= {});
          const k = i < 6 ? kcal[i] : 900; // bugün sürüyor
          g.ogun = { kahvalti: [{ id: 'oz' + i, ad: 'Örnek öğün', k, p: Math.round(k * 0.05), c: Math.round(k * 0.11), f: Math.round(k * 0.035) }], ogle: [], aksam: [], ara: [] };
          g.tamam = i < 6;
          g.adim = adimlar[i] ?? 5000;
        });
        v.tarti = [{ t: gunler[0], kg: 114 }];
        v.olcum = [];
        Object.assign(v.profil, { kilo: 114, uyarlanabilir: false, hiz: 0.75, aktivite: 1.375, hedefKilo: 88, boy: 181, yas: 35, cinsiyet: 'e', saglik: {}, mod: 'kayip' });
      }
    }
    v.tur = turlar;
    if (${JSON.stringify(tema)}) v.profil.tema = ${JSON.stringify(tema)};
    store.iceAktar(JSON.stringify(v));
    store.guncelle((s) => { s.tur = turlar; });
    // Kazanılmış rozetler önceden işaretlenir (çekimde kutlama penceresi açılmasın)
    // Rozet sayımı günün hedefini de hesaplar; yüklenen profil haftalık hedef kaydı yazılmamış hâliyle kalır (ilk ekran yazar)
    const kontroller = store.get().kontroller;
    (await import('/js/rozet.js')).rozetKontrol();
    store.sessiz((s) => { if (kontroller) s.kontroller = kontroller; else delete s.kontroller; });
    return { ad, tarti: store.get().tarti.length, gun: Object.keys(store.get().gunler).length };
  `;
}

export async function profilYukle(js, ad, tema = null) {
  if (!PROFILLER.includes(ad)) throw new Error('Bilinmeyen profil: ' + ad);
  return js(profilKodu(ad, tema));
}
