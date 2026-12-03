// Ölçüm modunun saf içeriği (OLCUM.md): adım metinleri ve her adımın görseli. Tarayıcıya bağlı değil (testler).
import { klipYolu, KLIPLI, yakinYol } from './manken.js';

// Adım bölümleri (saniye): klip 72 kare, 24 kare/sn
export const BOLUM = { sar: [0.58, 2.08], oku: [2.08, 2.96] };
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

// Her adımın görseli (test: temel bölgelerde üçü birbirinden farklı)
export function adimGorselleri(cins, id, tema = 'gece') {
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

