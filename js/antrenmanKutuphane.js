// Evde spor kütüphanesi: 8 haftalık programa EK hareketler ve hazır antrenmanlar (direnç lastiği, step tahtası, ekipmansız,
// esneme). Programın kendisi, haftaları ve eski kayıtlar antrenman.js'te ve değişmez. Hiçbirinde zıplama yok; yeni
// başlayan ve kilolu kullanıcıya göre. Kaynaklar: docs/bilim/HAREKET_ANLATIM.md. Antrenman kalori hedefini değiştirmez.
import { HAREKETLER_K } from './antrenman.js';
import { ANLATIM } from './hareketAnlatim.js';

export const EKIPMAN = {
  lastik: { ad: 'Direnç lastiği', uyari: 'Başlamadan lastikte çatlak ya da yırtık var mı bak. Hasarlı lastiği kullanma.' },
  step: { ad: 'Step tahtası', uyari: 'Step’i kaymayan düz bir zemine koy. Step’in yoksa merdivenin ilk basamağı olur.' },
};

// tur: 'tekrar' | 'sure'; ekip: gereken ekipman; yat: 'sirtustu' | 'yuzustu' (hamilelikte önerilmez)
export const HAREKETLER_EK = {
  'lastik-otur-kalk': { ad: 'Lastikle otur-kalk', tur: 'tekrar', kas: 'Bacak, kalça', ekip: 'lastik',
    teknik: ['Halka lastiği dizlerinin hemen üstüne geçir, ayaklarını kalçandan biraz geniş aç.', 'Dizlerinle lastiği hafifçe dışa iterek yavaşça otur.', 'Lastiği gergin tutarak topuklarından kalk.'],
    agri: { diz: 'Dizinde ağrı varsa lastiği çıkar ve sandalyeye yastık koy.' } },
  'lastik-cekis': { ad: 'Oturarak lastik çekiş', tur: 'tekrar', kas: 'Sırt, kol', ekip: 'lastik',
    teknik: ['Yere otur, dizlerin hafif bükük. Lastiği iki ayağının tabanından geçir, uçlarını tut.', 'Gövden dik, dirseklerini geriye çek; kürek kemiklerin birbirine yaklaşsın.', 'Yavaşça öne bırak.'],
    agri: { bel: 'Belinde ağrı varsa sandalyeye otur, lastiği ayağının altından geçir.', omuz: 'Omzunda ağrı varsa lastiği daha az ger.' } },
  'lastik-gogus': { ad: 'Lastikle göğüs itişi', tur: 'tekrar', kas: 'Göğüs, kol, omuz', ekip: 'lastik',
    teknik: ['Lastiği sırtından, koltuk altlarının hizasından geçir ve uçlarını tut.', 'Bir ayağın önde, karnın sıkı; ellerini göğüs hizasında öne it.', 'Yavaşça göğsünün yanına dön.'],
    agri: { omuz: 'Omzunda ağrı varsa duvar şınavı yap ya da ellerini biraz daha aşağıdan it.' } },
  'lastik-acis': { ad: 'Lastiği yana açış', tur: 'tekrar', kas: 'Sırt, omuz', ekip: 'lastik',
    teknik: ['Lastiği göğüs hizasında, omuz genişliğinde tut; avuçların yere baksın.', 'Kolların neredeyse düz, ellerini iki yana aç.', 'Yavaşça başlangıca dön, lastik gevşemesin.'],
    agri: { omuz: 'Omzunda ağrı varsa ellerini daha geniş tut ve yarıya kadar aç.' } },
  'lastik-biseps': { ad: 'Lastikle kol bükme', tur: 'tekrar', kas: 'Ön kol', ekip: 'lastik',
    teknik: ['Lastiğin ortasına iki ayağınla bas, uçlarını tut; avuçların öne baksın.', 'Dirseklerin gövdende, ellerini omuzlarına doğru kaldır.', 'Yavaşça indir.'],
    agri: { omuz: 'Omzunda ağrı varsa otur ve lastiğe tek ayağınla bas, direnç azalır.' } },
  'lastik-yana': { ad: 'Lastikle yana adım', tur: 'tekrar', kas: 'Kalçanın yanı, bacak', ekip: 'lastik',
    teknik: ['Halka lastiği dizlerinin hemen üstüne geçir, hafifçe çömel.', 'Yana bir adım at, öbür ayağını lastik gevşemeden getir.', 'Aynı şekilde geri dön.'],
    agri: { diz: 'Dizinde ağrı varsa daha dik dur ve adımını küçült.', bel: 'Belinde ağrı varsa sandalyeye tutunup yana bacak açmayı yap.' } },
  'step-cik': { ad: 'Step’e çık in', tur: 'tekrar', kas: 'Bacak, kalça, kondisyon', ekip: 'step', ciftTaraf: true,
    teknik: ['Step’in önünde dur, bir ayağının tabanını tamamen tahtaya bas.', 'O bacağınla iterek çık, öbür ayağını yanına getir.', 'Aynı ayakla başlayarak in.'],
    agri: { diz: 'Dizinde ağrı varsa step’i en alçak hâline getir ya da yerinde yürü.' } },
  'step-dokunus': { ad: 'Step’e dokunuş', tur: 'sure', kas: 'Kondisyon, bacak', ekip: 'step',
    teknik: ['Step’in önünde dik dur.', 'Bir ayağının ucunu step’e değdir ve geri getir.', 'Ayak değiştirerek aynı ritimde sürdür.'],
    agri: { diz: 'Dizinde ağrı varsa ayağını step yerine yere, öne uzat.' } },
  'step-yan': { ad: 'Step’e yandan çıkış', tur: 'tekrar', kas: 'Bacak, kalçanın yanı', ekip: 'step', ciftTaraf: true,
    teknik: ['Step yanında dursun; yakın ayağının tabanını tahtaya bas.', 'O bacağınla yüksel, öbür ayağını yanına getir.', 'Önce sonradan çıkan ayağını, sonra öbürünü indir.'],
    agri: { diz: 'Dizinde ağrı varsa step’e önden çık ya da yana adım yap.' } },
  'step-topuk': { ad: 'Step’te topuk kaldırma', tur: 'tekrar', kas: 'Baldır', ekip: 'step',
    teknik: ['Duvarın önündeki step’e çık, ellerinle duvara tutun.', 'Topuklarını kaldırıp parmak uçlarında yüksel.', 'Topuklarını yavaşça step hizasına indir.'],
    agri: { diz: 'Dizinde ağrı varsa hareketi yerde yap.' } },
  'yerinde-yuruyus': { ad: 'Yerinde yürüyüş', tur: 'sure', kas: 'Kondisyon, bacak',
    teknik: ['Dik dur, ayakların kalça genişliğinde.', 'Dizlerini sırayla kaldır, karşı kolunu öne salla.', 'Konuşabileceğin bir tempoda sürdür.'],
    agri: { diz: 'Dizinde ağrı varsa dizlerini daha az kaldır.' } },
  'yana-adim': { ad: 'Yana adım', tur: 'sure', kas: 'Kondisyon, kalçanın yanı',
    teknik: ['Dizlerin hafif bükük dur.', 'Yana geniş bir adım at, kollarını aç; öbür ayağını yanına getir.', 'Öbür yana aynı şekilde.'],
    agri: { diz: 'Dizinde ağrı varsa adımını küçült.', omuz: 'Omzunda ağrı varsa ellerini belinde tut.' } },
  'yana-bacak': { ad: 'Yana bacak açma', tur: 'tekrar', kas: 'Kalçanın yanı', ciftTaraf: true,
    teknik: ['Sağlam bir sandalyenin arkalığına tutun, dik dur.', 'Bir bacağını düz tutarak yana aç, ayak ucun öne baksın.', 'Yavaşça indir. Her bacakla ayrı yap.'],
    agri: { bel: 'Belinde ağrı varsa bacağını daha az aç.' } },
  'kus-kopek': { ad: 'Kuş-köpek', tur: 'tekrar', kas: 'Bel, kalça, karın',
    teknik: ['Dört ayak üstünde dur: eller omuzların, dizler kalçanın altında.', 'Bir kolunu öne, karşı bacağını geriye uzat ve kısa süre bekle.', 'Yavaşça topla, öbür çaprazla yap.'],
    agri: { diz: 'Dizinde ağrı varsa altına katlanmış havlu koy.', bel: 'Belinde ağrı varsa yalnız bacağını uzat, elin yerde kalsın.' } },
  'olu-bocek': { ad: 'Ölü böcek', tur: 'tekrar', kas: 'Karın', yat: 'sirtustu',
    teknik: ['Sırtüstü yat; kolların tavana, dizlerin kalçanın üstünde bükük.', 'Belini minderde tutarak bir kolunu başının arkasına, karşı bacağını öne uzat.', 'Topla, öbür çaprazla yap.'],
    agri: { bel: 'Belinde ağrı varsa bacağını uzatma, yalnız topuğunu yere değdir.' } },
  'kedi-deve': { ad: 'Kedi-deve', tur: 'sure', kas: 'Bel, sırt', esneme: true,
    teknik: ['Dört ayak üstünde dur.', 'Nefes verirken sırtını yuvarla, başını bırak.', 'Nefes alırken göğsünü aç, belin yumuşakça insin.'],
    agri: { diz: 'Dizinde ağrı varsa altına havlu koy ya da sandalyede oturarak yap.' } },
  'gogus-acma': { ad: 'Göğüs açma', tur: 'sure', kas: 'Göğüs, omuz', esneme: true,
    teknik: ['Dik dur, omuzların aşağıda.', 'Kollarını iki yana aç, avuçların öne baksın; hafifçe geriye götür.', 'Göğsünde hafif gerilmeyle kal.'],
    agri: { omuz: 'Omzunda ağrı varsa kollarını bel hizasında aç.' } },
  'arka-bacak-germe': { ad: 'Arka bacak germe', tur: 'sure', kas: 'Arka bacak', ciftTaraf: true, esneme: true,
    teknik: ['Sandalyenin ucuna otur, bir bacağını öne uzat; topuğun yerde.', 'Sırtın düz, kalçandan öne eğil.', 'Gerilmeyi hissettiğin yerde kal, sonra bacak değiştir.'],
    agri: { bel: 'Belinde ağrı varsa daha az eğil.' } },
  'baldir-germe': { ad: 'Baldır germe', tur: 'sure', kas: 'Baldır', ciftTaraf: true, esneme: true,
    teknik: ['Ellerini duvara koy, bir ayağını geriye al.', 'Arkadaki dizin düz, topuğun yerde; duvara doğru eğil.', 'Baldırın gerilince kal, sonra bacak değiştir.'],
    agri: { diz: 'Dizinde ağrı varsa arkadaki dizini hafifçe bük.' } },
  'on-bacak-germe': { ad: 'Ön bacak germe', tur: 'sure', kas: 'Ön bacak', ciftTaraf: true, esneme: true,
    teknik: ['Bir elinle sandalyeye tutun.', 'Öbür elinle ayak bileğini tut, topuğunu kalçana yaklaştır.', 'Dizlerin yan yana kalsın; sonra bacak değiştir.'],
    agri: { diz: 'Dizinde ağrı varsa ayağını arkandaki sandalyenin oturağına koy.' } },
};
export const hareketBul = (id) => { const h = HAREKETLER_K[id] || HAREKETLER_EK[id]; return h ? { id, ...h, ...(id === 'kalca-kopru' ? { yat: 'sirtustu' } : id === 'superman' ? { yat: 'yuzustu' } : {}) } : null; };

const ISIN = [['yerinde-yuruyus', 60], ['yana-adim', 40]];
const SOGU = [['gogus-acma', 25], ['arka-bacak-germe', 20]];
// tur: turların sayısı; ara: hareketler arası dinlenme (sn); isin / sogu bir kez yapılır. kuvvet: kuvvet günü yerine geçer.
export const ANTRENMANLAR = [
  { id: 'tum-10', ad: 'Hızlı tüm vücut', bolum: 'Tüm vücut', dk: 10, duzey: 'Başlangıç', kapak: 'otur-kalk', tur: 2, ara: 20, isin: [['yerinde-yuruyus', 45]], hareket: [['otur-kalk', 8], ['duvar-sinav', 8], ['kus-kopek', 4], ['yana-bacak', 5]], sogu: [['gogus-acma', 20]] },
  { id: 'tum-20', ad: 'Tüm vücut', bolum: 'Tüm vücut', dk: 20, duzey: 'Başlangıç', kuvvet: true, kapak: 'duvar-sinav', tur: 3, ara: 25, isin: ISIN, hareket: [['otur-kalk', 10], ['duvar-sinav', 10], ['kalca-kopru', 10], ['kus-kopek', 5], ['duvar-plank', 20]], sogu: SOGU },
  { id: 'tum-30', ad: 'Uzun tüm vücut', bolum: 'Tüm vücut', dk: 30, duzey: 'Orta', kuvvet: true, kapak: 'tezgah-sinav', tur: 3, ara: 30, isin: ISIN, hareket: [['otur-kalk', 12], ['tezgah-sinav', 10], ['tek-kol-cekis', 10], ['kalca-kopru', 12], ['yana-bacak', 8], ['olu-bocek', 5]], sogu: [...SOGU, ['baldir-germe', 20]] },
  { id: 'bacak-20', ad: 'Bacak ve kalça', bolum: 'Alt vücut', dk: 20, duzey: 'Başlangıç', kuvvet: true, kapak: 'kalca-kopru', tur: 3, ara: 25, isin: ISIN, hareket: [['otur-kalk', 12], ['kalca-kopru', 12], ['yana-bacak', 10], ['yana-adim', 40]], sogu: [['arka-bacak-germe', 20], ['on-bacak-germe', 20]] },
  { id: 'karin-10', ad: 'Karın ve bel', bolum: 'Karın', dk: 10, duzey: 'Başlangıç', kapak: 'kus-kopek', tur: 2, ara: 20, isin: [['kedi-deve', 36]], hareket: [['olu-bocek', 5], ['kus-kopek', 5], ['duvar-plank', 25], ['superman', 4]], sogu: [['kedi-deve', 36]] },
  { id: 'kondisyon-10', ad: 'Hafif kondisyon', bolum: 'Kondisyon', dk: 10, duzey: 'Başlangıç', kapak: 'yerinde-yuruyus', tur: 3, ara: 15, isin: [], hareket: [['yerinde-yuruyus', 60], ['yana-adim', 60], ['otur-kalk', 6]], sogu: [['baldir-germe', 20]] },
  { id: 'kondisyon-20', ad: 'Uzun kondisyon', bolum: 'Kondisyon', dk: 20, duzey: 'Orta', kapak: 'yana-adim', tur: 4, ara: 20, isin: [['yerinde-yuruyus', 60]], hareket: [['yana-adim', 60], ['yerinde-yuruyus', 75], ['otur-kalk', 8], ['duvar-sinav', 8]], sogu: SOGU },
  { id: 'lastik-tum-20', ad: 'Lastikle tüm vücut', bolum: 'Tüm vücut', dk: 20, duzey: 'Başlangıç', kuvvet: true, ekip: ['lastik'], kapak: 'lastik-gogus', tur: 3, ara: 25, isin: [['yerinde-yuruyus', 60]], hareket: [['lastik-otur-kalk', 10], ['lastik-gogus', 10], ['lastik-cekis', 12], ['lastik-yana', 8], ['lastik-biseps', 10]], sogu: [['gogus-acma', 25]] },
  { id: 'lastik-ust-20', ad: 'Lastikle üst vücut', bolum: 'Üst vücut', dk: 20, duzey: 'Orta', kuvvet: true, ekip: ['lastik'], kapak: 'lastik-cekis', tur: 3, ara: 30, isin: [['yana-adim', 60]], hareket: [['lastik-cekis', 14], ['lastik-gogus', 12], ['lastik-acis', 12], ['lastik-biseps', 12], ['duvar-plank', 25]], sogu: [['gogus-acma', 30]] },
  { id: 'lastik-bacak-10', ad: 'Lastikle bacak ve kalça', bolum: 'Alt vücut', dk: 10, duzey: 'Başlangıç', ekip: ['lastik'], kapak: 'lastik-yana', tur: 2, ara: 20, isin: [['yerinde-yuruyus', 45]], hareket: [['lastik-otur-kalk', 10], ['lastik-yana', 8], ['kalca-kopru', 12]], sogu: [['arka-bacak-germe', 20]] },
  { id: 'step-10', ad: 'Step’e giriş', bolum: 'Kondisyon', dk: 10, duzey: 'Başlangıç', ekip: ['step'], kapak: 'step-cik', tur: 2, ara: 20, isin: [['yerinde-yuruyus', 60]], hareket: [['step-dokunus', 45], ['step-cik', 5], ['step-topuk', 10]], sogu: [['baldir-germe', 25]] },
  { id: 'step-20', ad: 'Step kondisyon', bolum: 'Kondisyon', dk: 20, duzey: 'Orta', ekip: ['step'], kapak: 'step-dokunus', tur: 3, ara: 25, isin: [['yerinde-yuruyus', 60]], hareket: [['step-dokunus', 60], ['step-cik', 8], ['step-yan', 6], ['step-topuk', 12]], sogu: [['baldir-germe', 25], ['on-bacak-germe', 20]] },
  { id: 'step-lastik-30', ad: 'Step ve lastik', bolum: 'Tüm vücut', dk: 30, duzey: 'Orta', kuvvet: true, ekip: ['lastik', 'step'], kapak: 'step-yan', tur: 3, ara: 30, isin: ISIN, hareket: [['step-cik', 8], ['lastik-gogus', 12], ['step-dokunus', 60], ['lastik-cekis', 12], ['lastik-otur-kalk', 12], ['lastik-acis', 12]], sogu: SOGU },
  { id: 'esneme-10', ad: 'Esneme ve toparlanma', bolum: 'Esneme', dk: 10, duzey: 'Başlangıç', kapak: 'arka-bacak-germe', tur: 2, ara: 8, isin: [], hareket: [['kedi-deve', 48], ['gogus-acma', 30], ['arka-bacak-germe', 30], ['baldir-germe', 30], ['on-bacak-germe', 25]], sogu: [] },
];

const olc = (h, hedef) => (h.tur === 'sure' ? hedef : hedef * ANLATIM[h.id].sure) * (h.ciftTaraf ? 2 : 1);
// Antrenmanın adımları: ısınma, turlar, soğuma. ara: adımdan sonra kaç saniye dinlenilir.
export function antrenmanAdimlari(x) {
  const ek = (l, t, tt, ad) => l.map(([id, hedef]) => ({ h: { ...hareketBul(id), hedef }, set: t, setler: tt, bolum: ad, ara: x.ara }));
  const l = [...ek(x.isin, 1, 1, 'Isınma'), ...Array.from({ length: x.tur }, (_, i) => ek(x.hareket, i + 1, x.tur, '')).flat(), ...ek(x.sogu, 1, 1, 'Esneme')];
  l.forEach((q, i) => { if (q.bolum === 'Isınma' && l[i + 1]?.bolum === 'Isınma') q.ara = 8; if (q.h.esneme) q.ara = Math.min(q.ara, 10); });
  return l;
}
// Tahmini süre (dk): çalışma + dinlenme + her adımda 3-2-1 geri sayım
export const antrenmanSuresi = (x) => { const l = antrenmanAdimlari(x); return (l.reduce((t, q, i) => t + olc(q.h, q.h.hedef) + 3 + (i < l.length - 1 ? q.ara : 0), 0)) / 60; };

// Elindeki ekipmana ve sağlık durumuna göre: hamilelikte sırtüstü ve yüzüstü hareketli antrenmanlar gelmez.
export function uygunAntrenmanlar(ekipman = [], { hamile = false } = {}) {
  return ANTRENMANLAR.filter((x) => (x.ekip || []).every((e) => ekipman.includes(e)) && !(hamile && [...x.isin, ...x.hareket, ...x.sogu].some(([id]) => hareketBul(id).yat)));
}
