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

// Her adımda tek büyük cümle + bir küçük cümle (OLCUM.md "Metin")
export const OGREN = {
  bel: {
    bul: ['Son kaburganla kalça kemiğinin tam ortasını bul.', 'Parmaklarınla iki kemiği yokla. Çoğu kişide göbeğin 2–3 parmak üstüdür.'],
    sar: ['Mezurayı o hizadan, yere paralel sar.', 'Arkada da aynı yükseklikte olsun; aynadan bak.'],
    oku: ['Nefesini ver, sıkmadan oku.', 'Karnını içeri çekme; mezura tene değsin, gömülmesin.'],
  },
  karin: {
    bul: ['Göbek deliğini bul.', 'Ölçü tam göbek deliğinin üzerinden geçer.'],
    sar: ['Mezurayı göbek hizasından, yere paralel sar.', 'Arkada aşağı kaymasın; aynadan kontrol et.'],
    oku: ['Nefesini ver, sıkmadan oku.', 'Karnını içeri çekme, kasını sıkma.'],
  },
  kalca: {
    bul: ['Kalçanın arkada en çıkıntılı yerini bul.', 'Ayaklarını bitiştir; yandan aynaya bakınca en geniş nokta.'],
    sar: ['Mezurayı o hizadan, yere paralel tam tur sar.', 'Kalça kemiği hizası fazla yukarıda kalır.'],
    oku: ['Sıkmadan, mezura tene değerken oku.', 'İnce bir taytın üstünden de ölçebilirsin.'],
  },
  boyun: {
    bul: ['Âdem elmasının hemen altını bul.', 'Kadınlarda boynun en ince yeri.'],
    sar: ['Mezurayı boynuna sar; önde hafif aşağı eğik olabilir.', 'Omuzlarını kaldırma, karşıya bak.'],
    oku: ['Boynunu sıkmadan oku.', 'Mezura tene değsin ama iz bırakmasın.'],
  },
};
export const ADIMLAR = [['bul', 'Bul'], ['sar', 'Sar'], ['oku', 'Oku']];
export function ogrenMetni(r, cins = 'e') {
  const o = OGREN[r.id];
  if (o) return r.id === 'boyun' && cins === 'k' ? { ...o, bul: ['Boynunun en ince yerini bul.', 'Genellikle gırtlağın biraz altı.'] } : o;
  const a = r.adimlar;
  return { bul: [a[1] || a[0], a[0]], sar: [a[2] || 'Mezurayı yere paralel sar.', 'Arkada da aynı yükseklikte olsun.'], oku: [a[3] || 'Sıkmadan oku.', 'Mezura tene değsin, gömülmesin.'] };
}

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

