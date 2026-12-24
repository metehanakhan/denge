// Ölçüm modunun saf içeriği (OLCUM.md): adım metinleri ve her adımın görseli. Tarayıcıya bağlı değil (testler).
import { klipYolu, KLIPLI, yakinYol, bedenKlipVar, bedenMedya } from './manken.js';

// Adım bölümleri (saniye): klip 72 kare, 24 kare/sn
export const BOLUM = { sar: [0.58, 2.08], oku: [2.08, 2.96] };
// Sıra 17 gövde klipleri (klip_olcu.py, 96 kare, 30 kare/sn): şerit 0,6 sn'de açılır, 2,8 sn'de uçlar buluşur ve balon
// çıkar; son 0,2 sn ilk kareye karışır (döngü). "Sar" adımı açılıştan balona kadar döner.
export const BEDEN_BOLUM = { sar: [0.5, 2.98] };
// "Bul" karesinin nirengi noktaları [ad, x, y] (0–1, kare görselde) ve kesitin ekrandaki yatay uzanımı [x1, y, x2];
// klip_olcu_paketle.py → cikti/klip/ozet.json'dan aktarıldı (render kamerasının izdüşümü, elle konum yok).
export const BEDEN_BUL = {
  boyun: { isaret: [['Âdem elması', 0.5694, 0.4467]], cizgi: [0.2674, 0.5068, 0.6768] },
  omuz: { isaret: [['Omuz başı', 0.0655, 0.5025]], cizgi: [0.0654, 0.5248, 0.9345] },
  gogus: { isaret: [['Meme ucu hizası', 0.3828, 0.5391]], cizgi: [0.1003, 0.5397, 0.8997] },
  kol: { isaret: [['Omuz ile dirseğin ortası', 0.618, 0.5247]], cizgi: [0.3556, 0.4716, 0.6501] },
  onkol: { isaret: [['Dirseğin hemen altı', 0.6126, 0.436]], cizgi: [0.3725, 0.3862, 0.6316] },
  bilek: { isaret: [['Bilek kemiğinin hemen üstü', 0.5859, 0.4577]], cizgi: [0.401, 0.4267, 0.594] },
  karin: { isaret: [['Göbek deliği', 0.4573, 0.5445]], cizgi: [0.1004, 0.5453, 0.9] },
  kalca: { isaret: [['Kalçanın en çıkıntılı yeri', 0.1003, 0.5097]], cizgi: [0.1001, 0.535, 0.8997] },
  uyluk: { isaret: [['Kalça kıvrımının hemen altı', 0.5979, 0.4987]], cizgi: [0.2837, 0.4951, 0.7236] },
  baldir: { isaret: [['Baldırın en kalın yeri', 0.6022, 0.522]], cizgi: [0.3007, 0.5108, 0.689] },
};
export const SAHIP = { boyun: 'Boynun', omuz: 'Omuzların', gogus: 'Göğsün', kol: 'Kolun', onkol: 'Ön kolun', bilek: 'Bileğin', bel: 'Belin', karin: 'Karnın', kalca: 'Kalçan', uyluk: 'Uyluğun', baldir: 'Baldırın' };
export const ORTA_AD = { bel: 'Tam ortası', karin: 'Göbek hizası', kalca: 'En geniş yer', boyun: 'Ölçü hizası' };

// Her adımda tek büyük cümle ve tek küçük cümle; hata adımı neyin yanlış olduğunu ve nasıl düzeleceğini söyler.
// Kadında ayrı olan adımlar k altında. Ölçü yerleri content.js BOLGELER ile aynıdır.
export const OGREN = {
  boyun: {
    bul: ['Âdem elmasının hemen altını bul.', 'Başın dik olsun, karşıya bak.'],
    sar: ['Mezurayı boynuna dola.', 'Önde biraz aşağı inebilir. Omuzlarını kaldırma.'],
    oku: ['Uçların buluştuğu sayıyı oku.', 'Mezura tene değsin ama boynunu sıkmasın.'],
    hata: ['Mezura omuzlara kaymış.', 'Burada ölçü büyük çıkar. Âdem elmasının hemen altına kaldır.'],
    k: { bul: ['Boynunun en ince yerini bul.', 'Başın dik olsun, karşıya bak.'], hata: ['Mezura omuzlara kaymış.', 'Burada ölçü büyük çıkar. Boynunun en ince yerine kaldır.'] },
  },
  omuz: {
    bul: ['Omuzlarının en geniş yerini bul.', 'Kolların yanda, omuzların gevşek dursun.'],
    sar: ['Mezurayı iki kolunun üstünden dola.', 'Sırtta da aynı yükseklikte olsun. Yanında biri varsa o tutsun.'],
    oku: ['Omuzlarını düşür, sayıyı oku.', 'Mezura kollarını sıkmasın.'],
    hata: ['Mezura sırtta aşağı kaymış.', 'Eğik mezura ölçüyü bozar. Arkayı aynadan bakıp düzelt.'],
  },
  gogus: {
    bul: ['Meme ucu hizanı bul.', 'Kolların yanda, nefesin normal olsun.'],
    sar: ['Mezurayı kollarının altından sırtına dola.', 'Sırtta kürek kemiklerinin altından geçsin.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Göğsünü şişirme.'],
    hata: ['Mezura sırtta yukarı kaymış.', 'Eğik mezura ölçüyü bozar. Arkayı aynadan bakıp indir.'],
    k: { bul: ['Göğsünün en dolgun yerini bul.', 'Dolgusuz bir sutyenle, kolların yanda dur.'] },
  },
  kol: {
    bul: ['Omzunla dirseğinin tam ortasını bul.', 'Kolun yanda, gevşek dursun.'],
    sar: ['Mezurayı koluna dola.', 'Pazunu sıkma, mezura yere paralel kalsın.'],
    oku: ['Kolun gevşekken sayıyı oku.', 'Her seferinde aynı kolu ölç.'],
    hata: ['Mezura kolda eğik duruyor.', 'Eğik mezura ölçüyü büyütür. Yere paralel çevir.'],
  },
  onkol: {
    bul: ['Dirseğinin üç parmak altını bul.', 'Ön kolunun en kalın yeri burası.'],
    sar: ['Mezurayı ön koluna dola.', 'Kolun düz, avucun öne baksın.'],
    oku: ['Yumruğunu sıkmadan sayıyı oku.', 'Her seferinde aynı kolu ölç.'],
    hata: ['Mezura bileğe doğru kaymış.', 'Orası ince, ölçü küçük çıkar. Dirseğine yaklaştır.'],
  },
  bilek: {
    bul: ['Bilek kemiğinin el tarafını bul.', 'Dıştaki çıkıntının hemen altı.'],
    sar: ['Mezurayı bileğine dola.', 'Elin gevşek, bileğin düz olsun.'],
    oku: ['Sıkmadan sayıyı oku.', 'Bileğin değişmez, bir kez ölçmen yeter.'],
    hata: ['Mezura kola doğru kaymış.', 'Orası daha kalın. Çıkıntının el tarafına indir.'],
  },
  bel: {
    bul: ['Son kaburganla kalça kemiğinin ortasını bul.', 'Çoğu kişide göbeğin iki üç parmak üstüdür.'],
    sar: ['Mezurayı beline dola.', 'Arkada da aynı yükseklikte olsun, aynadan bak.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Karnını içeri çekme.'],
    hata: ['Mezura arkada aşağı kaymış.', 'Önden düz görünse de eğik. Aynadan bakıp kaldır.'],
  },
  karin: {
    bul: ['Göbek deliğini bul.', 'Mezura tam üstünden geçecek.'],
    sar: ['Mezurayı göbek hizandan dola.', 'Yere paralel olsun, arkada aşağı kaymasın.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Karnını içeri çekme, sıkma.'],
    hata: ['Mezura arkada aşağı kaymış.', 'Önden düz görünse de eğik. Aynadan bakıp kaldır.'],
  },
  kalca: {
    bul: ['Kalçanın en çıkıntılı yerini bul.', 'Ayaklarını bitiştir, aynada yandan bak.'],
    sar: ['Mezurayı o hizadan dola.', 'Önde de arkada da yere paralel olsun.'],
    oku: ['Sıkmadan sayıyı oku.', 'İnce bir taytın üstünden de ölçebilirsin.'],
    hata: ['Mezura kalça kemiğinde kalmış.', 'Burada ölçü küçük çıkar. En çıkıntılı yere indir.'],
  },
  uyluk: {
    bul: ['Kasığının iki parmak altını bul.', 'Uyluğunun en kalın yeri burası.'],
    sar: ['Mezurayı uyluğuna dola.', 'Ağırlığın iki bacağında eşit olsun.'],
    oku: ['Bacağını sıkmadan sayıyı oku.', 'Her seferinde aynı bacağı ölç.'],
    hata: ['Mezura dize doğru kaymış.', 'Orası ince, ölçü küçük çıkar. Kasığına yaklaştır.'],
  },
  baldir: {
    bul: ['Baldırının en kalın yerini bul.', 'Dizinle ayak bileğinin arasında.'],
    sar: ['Mezurayı baldırına dola.', 'Ayakta dur, ağırlığın iki bacağında olsun.'],
    oku: ['Sıkmadan sayıyı oku.', 'Her seferinde aynı bacağı ölç.'],
    hata: ['Mezura dizin dibinde kalmış.', 'Orası ince, ölçü küçük çıkar. En kalın yere indir.'],
  },
};
export const ADIMLAR = [['bul', 'Bul'], ['sar', 'Sar'], ['oku', 'Oku']];
export function ogrenMetni(r, cins = 'e') {
  const { k, ...o } = OGREN[r.id];
  return cins === 'k' ? { ...o, ...k } : o;
}

// ---------- Rehber klipleri (24 Aralık; tools/giyim/rehber.py): yeni kadın ve erkek model mavi sahnede sağa sola döner.
// Her adımın kendi klibi: bul, sar, oku, hata. Zemin iki temada da aynı mavi.
export const rehberYolu = (cins, id, adim, uz) => `./medya/rehber/${cins}-${id}-${adim}.${uz}`;
export const REHBER_HAZIR = ['boyun'];

// Nirengi etiketinin yönü (İnceleme 3/2). x: noktanın merkezi (px, medyanın solundan), W: medya genişliği,
// genislik: etiketin tek satır genişliği. Nokta 18 px, nokta ile etiket arası 8 px, kenar payı pay.
// Dönen: { yon: 'sag' | 'sol', azami: null | px }; azami verilirse etiket o genişlikte iki satıra kırılır.
export const ETIKET_EN_DAR = 72;
export function etiketYonu({ x, W, genislik, pay = 6, yaricap = 9, ara = 8 }) {
  const sag = W - pay - (x + yaricap + ara);
  const sol = x - yaricap - ara - pay;
  if (genislik <= sag) return { yon: 'sag', azami: null };
  if (genislik <= sol) return { yon: 'sol', azami: null };
  const yon = sol > sag ? 'sol' : 'sag';
  return { yon, azami: Math.floor(Math.max(ETIKET_EN_DAR, yon === 'sol' ? sol : sag)) };
}

// Kutunun içine itme: kutu ve oge { sol, ust, sag, alt } (aynı eksende). Öğe kutudan büyükse sol/üst kenara hizalanır.
export function kutuIcineIt(kutu, oge, pay = 6) {
  const it = (a0, a1, b0, b1) => (b0 < a0 + pay ? a0 + pay - b0 : b1 > a1 - pay ? Math.max(a1 - pay - b1, a0 + pay - b0) : 0);
  return { dx: Math.round(it(kutu.sol, kutu.sag, oge.sol, oge.sag) * 10) / 10 || 0, dy: Math.round(it(kutu.ust, kutu.alt, oge.ust, oge.alt) * 10) / 10 || 0 };
}

// Her adımın görseli (test: temel bölgelerde üçü birbirinden farklı)
export function adimGorselleri(cins, id, tema = 'gece') {
  // Sıra 17: Bul = şeritsiz kare (nirengi noktaları kaplamada), Sar = klip, Oku = 0 ucunun yakın çekimi (durağan).
  // Görsel yüklenemezse ölçüm modu yakın çekime (mevcut çizim) döner; kırpma adımın adıyla (yedek).
  if (bedenKlipVar(id, cins)) {
    return {
      bul: { poster: bedenMedya(id, tema, '-bul.jpg'), video: false, yedekKirp: 'bul' },
      sar: { poster: bedenMedya(id, tema, '.jpg'), video: true, bolum: BEDEN_BOLUM.sar, yedekKirp: 'sar' },
      oku: { poster: bedenMedya(id, tema, '-oku.jpg'), video: false, yedekKirp: 'oku' },
      // Cetvel ekranının küçük görseli: balonsuz (mankenin sayısı kullanıcının ölçüsünün üstünde görünmesin)
      olc: { poster: bedenMedya(id, tema, '-sonuc.jpg') },
    };
  }
  if (KLIPLI.includes(id)) {
    return {
      bul: { poster: klipYolu(cins, id, tema, 'webp').replace('.webp', '-bul.webp'), video: false },
      sar: { poster: klipYolu(cins, id, tema, 'webp').replace('.webp', '-sar.webp'), video: true, bolum: BOLUM.sar },
      oku: { poster: klipYolu(cins, id, tema, 'webp'), video: true, bolum: BOLUM.oku },
    };
  }
  const d = yakinYol(cins, id, 'dogru');
  return { bul: { poster: d, video: false, kirp: 'bul' }, sar: { poster: d, video: false, kirp: 'sar' }, oku: { poster: d, video: false, kirp: 'oku' } };
}

