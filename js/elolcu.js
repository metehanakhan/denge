// El ölçüsü: tartısız porsiyon. Gram karşılıkları besin türüne göre değişir.
// Kaynak yaklaşımı: Precision Nutrition "hand portion" yöntemi, TÜBER 2022 porsiyon ölçüleri.
import { sade } from './ui.js';

export const EL = {
  avucici: { ad: 'Avuç içi', ne: 'Et, tavuk, balık, köfte', tarif: 'Parmaklar hariç avucunun büyüklüğü ve kalınlığı.', ornek: '≈ 100–120 g' },
  yumruk: { ad: 'Yumruk', ne: 'Pilav, makarna, sebze ve baklagil yemeği, yoğurt', tarif: 'Sıkılı yumruğun kadar; yaklaşık bir su bardağı.', ornek: '≈ 1 su bardağı' },
  avuc: { ad: 'Avuç', ne: 'Kuruyemiş, leblebi, kuru meyve, küçük meyveler', tarif: 'Avucunu çukur yaptığında içine sığan miktar.', ornek: '≈ 30 g kuruyemiş' },
  basparmak: { ad: 'Başparmak', ne: 'Yağ, tereyağı, fıstık ezmesi, bal, peynir', tarif: 'Başparmağının tamamı kadar; yaklaşık bir yemek kaşığı.', ornek: '≈ 1 yemek kaşığı' },
};

// Basit çizimler (24×24, çizgi). Çizim yalnızca hatırlatıcı; ölçü elinin kendisi.
export const EL_SVG = {
  avucici: '<path d="M6 21v-8.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2V21"/><path d="M8 10.5V5.5a1.2 1.2 0 0 1 2.4 0v5M10.4 10.5V4a1.2 1.2 0 0 1 2.4 0v6.5M12.8 10.5V4.8a1.2 1.2 0 0 1 2.4 0v5.7M15.2 10.6V7a1.2 1.2 0 0 1 2.4 0v5.5" opacity=".45"/><path d="M6 14.5 3.8 12a1.3 1.3 0 0 1 2-1.7l2.2 2.4" opacity=".45"/>',
  yumruk: '<rect x="5" y="7" width="14" height="12" rx="4"/><path d="M8.5 7v3.5M12 7v3.5M15.5 7v3.5M5 13.5h4.5a2 2 0 0 0 2-2"/>',
  avuc: '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0Z"/><circle cx="9" cy="10" r="1.3"/><circle cx="12.5" cy="9.2" r="1.3"/><circle cx="15.5" cy="10.2" r="1.3"/>',
  basparmak: '<path d="M10 21V8.5a2.5 2.5 0 0 1 5 0V21"/><path d="M10.8 6.5h3.4" opacity=".55"/><path d="M10 15h5" opacity=".35"/>',
};

const has = (ad, re) => re.test(sade(ad));

// Besine uygun el ölçüleri: [{ tur, etiket, g }]
export function elOlculeri(b) {
  if (!b || !b.kat) return [];
  if (/-cig$/.test(b.id)) return []; // çiğ/kuru tarif malzemeleri tartıyla ölçülür
  const ad = b.ad;
  const k = b.kat;
  const o = [];
  const ekle = (tur, g) => o.push({ tur, etiket: '1 ' + EL[tur].ad.toLocaleLowerCase('tr'), g });

  if (k === 'Et, Tavuk & Balık') {
    if (has(ad, /sucuk|pastirma|salam|sosis|fume|kavurma|ton baligi/)) return [];
    ekle('avucici', has(ad, /levrek|cipura|alabalik|somon|palamut|uskumru|hamsi|sardalya|karides|kalamar/) ? 120 : 110);
  } else if (k === 'Ev Yemekleri') {
    if (has(ad, /kofte|sarma|dolma|mucver|enginar/)) return [];
    ekle('yumruk', 180);
  } else if (k === 'Baklagil') {
    if (has(ad, /humus|fava/)) ekle('basparmak', 20);
    else if (has(ad, /haslanmis/)) ekle('yumruk', 160);
    else ekle('yumruk', 180);
  } else if (k === 'Ekmek & Tahıl') {
    if (has(ad, /pilav|bulgur|makarna|eriste|manti|kuskus|kinoa|haslanmis|lapasi/)) ekle('yumruk', has(ad, /manti/) ? 170 : has(ad, /lapasi/) ? 200 : 150);
    else if (has(ad, /yulaf ezmesi|gevregi|granola/)) ekle('avuc', 30);
  } else if (k === 'Sebze') {
    if (has(ad, /roka|marul|ispanak \(cig\)|ispanak cig/)) ekle('avuc', 25);
    else if (has(ad, /salata(?!lik)/)) ekle('yumruk', 120);
    else if (has(ad, /patates|brokoli|karnabahar|fasulye|bezelye|misir|izgara sebze|mantar|kabak|pancar/)) ekle('yumruk', has(ad, /patates/) ? 150 : 100);
  } else if (k === 'Meyve') {
    if (has(ad, /^kuru|hurma/)) ekle('avuc', 35);
    else if (has(ad, /cilek|uzum|kiraz|visne|erik|nar/)) ekle('avuc', 80);
    else if (has(ad, /karpuz|kavun/)) ekle('yumruk', 160);
  } else if (k === 'Süt Ürünleri') {
    if (has(ad, /yogurt|cacik|kefir/)) ekle('yumruk', 200);
    else if (has(ad, /krem peynir|haydari|krema/)) ekle('basparmak', 20);
    else if (has(ad, /mozzarella/)) ekle('avuc', 30);
  } else if (k === 'Kahvaltılık') {
    if (has(ad, /omlet|pogaca|borek|gozleme|yumurta|menemen|mihlama/)) return [];
    if (has(ad, /^bal$|recel|pekmez|kremasi|kaymak|labne|tahin/)) ekle('basparmak', 15);
    else if (has(ad, /peynir|kasar|lor/)) ekle('basparmak', 20);
    else if (has(ad, /kase/)) ekle('yumruk', 250);
  } else if (k === 'Kuruyemiş & Atıştırmalık') {
    if (has(ad, /cips|kraker|patlamis/)) ekle('avuc', 20);
    else if (!has(ad, /bar|gofret|biskuvi|whey|pirinc patlagi/)) ekle('avuc', 30);
  } else if (k === 'Yağ, Sos & Ek') {
    if (has(ad, /zeytinyagi|aycicek|tereyag|margarin|mayonez/)) ekle('basparmak', 13);
    else if (has(ad, /tahin|fistik ezmesi/)) ekle('basparmak', 16);
  }
  return o;
}
