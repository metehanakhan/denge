// Tek satırla kayıt: "2 yumurta 1 simit 2 çay 1 şekerli" gibi Türkçe ifadeleri besin + porsiyon + adet listesine çevirir.
// "2 çay 1 şekerli" = 2 çay + 2 şeker: "şekerli" önceki içeceği niteler, "1'er/birer" her biri için demektir.
// Tamamen yerel; ağ gerekmez. Sonuç kullanıcıya onay listesi olarak gösterilir, her satır düzeltilebilir.
import { FOODS } from './foods.js';
import { sade } from './ui.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export function norm(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => HARF[c])
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/[^a-z0-9. ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SAYI = { bir: 1, tek: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarim: 0.5, ceyrek: 0.25 };
// Üleştirme sayıları ("birer", "ikişer", "1'er"): her biri için → önceki içeceğin adediyle çarpılır.
const ULESTIRME = { birer: 1, ikiser: 2, ucer: 3, dorder: 4, beser: 5, altisar: 6, yarimsar: 0.5 };
const ULESTIRME_EK = new Set(['er', 'ar', 'ser', 'sar']); // "1'er", "2'şer", "6'şar" → norm sonrası "1 er", "2 ser"
// "Şekerli" bir içeceği niteler; adedi içecek sayısıyla çoğalır ("2 çay 1 şekerli" = 2 çay + 2 şeker).
const SEKER_ICECEK = new Set(['cay-sekersiz', 'cay-sekerli', 'turk-kahvesi-sade', 'filtre-kahve', 'latte', 'latte-yagsiz', 'sut-yarim-yagli', 'sut-tam-yagli', 'sut-yagsiz']);
const AYIRAC = new Set(['ve', 'ile', 'bir de', 'artı', 'arti', 'yaninda', 'sonra']);
const GECERSIZ = new Set(['sekersiz', 'tane', 'yedim', 'ictim', 'icdim', 'kadar', 'biraz', 'da', 'de', 'ile']);

// [anahtar (norm), birim, varsayılan gram (por etiketinde bulunamazsa)]
const BIRIMLER = [
  ['su bardagi', 'su bardagi', 200], ['cay bardagi', 'cay bardagi', 100], ['yemek kasigi', 'yemek kasigi', 15],
  ['tatli kasigi', 'tatli kasigi', 5], ['cay kasigi', 'cay kasigi', 3], ['avuc ici', 'avucici', null], ['avuc', 'avuc', 30],
  ['yumruk', 'yumruk', null], ['basparmak', 'basparmak', null], ['kepce', 'kepce', 200], ['kase', 'kase', 250],
  ['tabak', 'porsiyon', null], ['porsiyon', 'porsiyon', null], ['dilim', 'dilim', 30], ['adet', 'adet', null],
  ['fincan', 'fincan', 70], ['kupa', 'kupa', 250], ['kutu', 'kutu', 330], ['sise', 'sise', 500], ['bardak', 'su bardagi', 200],
  ['paket', 'paket', null], ['gram', 'g', 1], ['gr', 'g', 1], ['g', 'g', 1], ['ml', 'g', 1], ['kilo', 'g', 1000], ['kg', 'g', 1000],
].sort((a, b) => b[0].length - a[0].length);
const EL_BIRIM = new Set(['avucici', 'yumruk', 'basparmak']);

// Gündelik dilde söylenen kısa adlar → varsayılan besin.
const ESANLAM = {
  yumurta: 'haslanmis-yumurta', 'haslanmis yumurta': 'haslanmis-yumurta', 'rafadan yumurta': 'haslanmis-yumurta',
  cay: 'cay-sekersiz', 'sade cay': 'cay-sekersiz', 'sekerli cay': 'cay-sekerli', 'sekersiz cay': 'cay-sekersiz',
  kahve: 'turk-kahvesi-sade', 'turk kahvesi': 'turk-kahvesi-sade', 'sade kahve': 'turk-kahvesi-sade', 'sade turk kahvesi': 'turk-kahvesi-sade',
  'sekerli kahve': 'turk-kahvesi-sekerli', 'sekerli turk kahvesi': 'turk-kahvesi-sekerli', 'orta sekerli kahve': 'turk-kahvesi-sekerli',
  'filtre kahve': 'filtre-kahve', nescafe: 'filtre-kahve',
  pilav: 'pirinc-pilavi', 'pirinc pilavi': 'pirinc-pilavi', bulgur: 'bulgur-pilavi', 'bulgur pilavi': 'bulgur-pilavi', makarna: 'makarna-sade',
  ekmek: 'beyaz-ekmek', 'beyaz ekmek': 'beyaz-ekmek', 'kepekli ekmek': 'kepekli-ekmek', 'cavdar ekmegi': 'cavdar-ekmek',
  peynir: 'beyaz-peynir', 'beyaz peynir': 'beyaz-peynir', kasar: 'kasar-peyniri', lor: 'lor-peyniri', zeytin: 'siyah-zeytin',
  yogurt: 'yogurt-tam-yagli', 'suzme yogurt': 'suzme-yogurt', sut: 'sut-yarim-yagli', corba: 'mercimek-corbasi', mercimek: 'mercimek-corbasi',
  tavuk: 'tavuk-gogsu-izgara', 'tavuk gogsu': 'tavuk-gogsu-izgara', kofte: 'izgara-kofte', 'izgara kofte': 'izgara-kofte',
  fasulye: 'kuru-fasulye', 'kuru fasulye': 'kuru-fasulye', nohut: 'nohut-yemegi', patates: 'patates-haslanmis', salata: 'coban-salata',
  doner: 'doner-et', 'tavuk doner': 'doner-tavuk', 'et doner': 'doner-et', kola: 'kola', 'kola zero': 'kola-zero', 'zero kola': 'kola-zero',
  'light kola': 'kola-zero', seker: 'seker', sekerli: 'seker', 'kup seker': 'seker', recel: 'recel', tost: 'tost-kasarli', pogaca: 'pogaca-peynirli',
  borek: 'su-boregi', baklava: 'baklava', elma: 'elma', muz: 'muz', portakal: 'portakal', mandalina: 'mandalina', domates: 'domates',
  salatalik: 'salatalik', su: '__su',
};

const KOK_EK = /(lari|leri|lar|ler|nin|nun|nın|in|un|si|su|yi|yu|i|u)$/;
function kok(w) {
  if (w.length <= 3) return w;
  let k = w.replace(KOK_EK, '');
  if (k.length < 3) k = w;
  return k.replace(/g$/, 'k').replace(/b$/, 'p');
}
const kokIfade = (s) => s.split(' ').map(kok).join(' ');

// Dizinler: tam ifade → besin, kök ifadesi → besin
const besinler = new Map(FOODS.map((f) => [f.id, f]));
const tamDizin = new Map();
const kokDizin = new Map();
function dizinle(anahtar, id) {
  if (!anahtar) return;
  if (!tamDizin.has(anahtar)) tamDizin.set(anahtar, id);
  const k = kokIfade(anahtar);
  if (!kokDizin.has(k)) kokDizin.set(k, id);
}
for (const [a, id] of Object.entries(ESANLAM)) dizinle(a, id);
for (const f of FOODS) {
  dizinle(norm(f.ad.replace(/\(.*?\)/g, '')), f.id);
  dizinle(norm(f.ad), f.id);
  dizinle(f.id.replace(/-/g, ' '), f.id);
}

function ifadeBul(kelimeler, i) {
  for (let n = Math.min(5, kelimeler.length - i); n >= 1; n--) {
    const ifade = kelimeler.slice(i, i + n).join(' ');
    const id = tamDizin.get(ifade) || kokDizin.get(kokIfade(ifade));
    if (id) return { id, n };
  }
  return null;
}

function sayiOku(kelimeler, i) {
  const k = kelimeler[i];
  let deger = null;
  let ulestir = false;
  if (/^\d+(\.\d+)?$/.test(k)) deger = parseFloat(k);
  else if (k in SAYI) deger = SAYI[k];
  else if (k in ULESTIRME) { deger = ULESTIRME[k]; ulestir = true; }
  if (deger == null) return null;
  let n = 1;
  if (kelimeler[i + 1] === 'bucuk') { deger += 0.5; n = 2; }
  if (ULESTIRME_EK.has(kelimeler[i + n])) { ulestir = true; n++; }
  return { deger, n, ulestir, metin: kelimeler.slice(i, i + n).join(' ') };
}

function birimOku(kelimeler, i) {
  for (const [a, birim, gram] of BIRIMLER) {
    const p = a.split(' ');
    if (p.every((w, j) => kelimeler[i + j] === w || kok(kelimeler[i + j] || '') === kok(w))) return { birim, gram, n: p.length, anahtar: a };
  }
  return null;
}

const etiketSayisi = (etiket) => { const m = /^(\d+)\s/.exec(etiket); return m ? +m[1] : 1; };

// Besin + miktar + birim → porsiyon
function porsiyonBul(b, adet, birim, sayiMetni) {
  if (birim?.birim === 'g') { const g = adet * birim.gram; return { por: { ad: 'gram', g: 1 }, mik: g, gram: g }; }
  if (birim && (EL_BIRIM.has(birim.birim) || birim.birim === 'avuc')) {
    const kendi = birim.birim === 'avuc' && b.por.find(([ad]) => norm(ad).includes('avuc') && !norm(ad).includes('avuc ici'));
    if (kendi) { const n = etiketSayisi(kendi[0]); return { por: { ad: kendi[0], g: kendi[1] }, mik: adet / n, gram: (kendi[1] * adet) / n }; }
    const el = elOlculeri(b).find((x) => x.tur === (birim.birim === 'avuc' ? 'avuc' : birim.birim));
    if (el) return { por: { ad: el.etiket, g: el.g }, mik: adet, gram: el.g * adet };
  }
  if (birim && !['porsiyon', 'adet'].includes(birim.birim)) {
    // "bardak" yalın söylenince besinin kendi bardağı (çayda çay bardağı, ayranda su bardağı)
    const kendiBardak = birim.anahtar === 'bardak' && b.por.find(([ad]) => norm(ad).includes('bardag'));
    const e = kendiBardak || b.por.find(([ad]) => norm(ad).includes(birim.anahtar) || norm(ad).includes(birim.birim));
    if (e) { const n = etiketSayisi(e[0]); return { por: { ad: e[0], g: e[1] }, mik: adet / n, gram: (e[1] * adet) / n }; }
    if (birim.gram) { const g = adet * birim.gram; return { por: { ad: 'gram', g: 1 }, mik: g, gram: g }; }
  }
  if (birim?.birim === 'porsiyon' || birim?.birim === 'adet') {
    const e = b.por.find(([ad]) => norm(ad).includes(birim.birim)) || b.por[0];
    const n = etiketSayisi(e[0]);
    return { por: { ad: e[0], g: e[1] }, mik: adet / n, gram: (e[1] * adet) / n };
  }
  // "yarım simit", "çeyrek ekmek" gibi hazır etiketler
  if (sayiMetni) {
    const e = b.por.find(([ad]) => norm(ad).startsWith(sayiMetni + ' '));
    if (e) return { por: { ad: e[0], g: e[1] }, mik: 1, gram: e[1] };
  }
  const e = b.por[0] || ['100 g', 100];
  return { por: { ad: e[0], g: e[1] }, mik: adet, gram: e[1] * adet };
}

// Ana işlev: [{ metin, besin, por, mik, gram } | { metin, su } | { metin, bilinmeyen: true }]
export function ayristir(metin) {
  // Ondalık virgülü ("1,5") ayırıcı virgülden önce koru.
  const parcalar = norm(String(metin).replace(/(\d),(\d)/g, '$1.$2').replace(/[,;+\n]/g, ' ve ')).split(' ').filter(Boolean);
  const sonuc = [];
  let i = 0;
  let bekleyen = null; // { adet, birim, sayiMetni, ulestir }
  let sonIcecek = null; // şekerle çoğaltılacak son içecek { adet }
  const ekle = (id, metinParca, nitelik = false) => {
    let adet = bekleyen?.adet ?? 1;
    // "2 şekerli çay" → 2 çay + 2 şeker (şeker ayrı görünür, çay/şeker sayacıyla tutarlı)
    if (id === 'cay-sekerli' && !bekleyen?.birim) {
      bekleyen = { ...bekleyen, adet };
      ekle('cay-sekersiz', metinParca);
      bekleyen = { adet };
      ekle('seker', 'şeker');
      return;
    }
    // "2 çay 1 şekerli", "2 çay 1'er şeker", "2 çay şekerli": her içecek için → içecek adediyle çarp
    let carpildi = false;
    if (id === 'seker' && sonIcecek && (nitelik || bekleyen?.ulestir) && !bekleyen?.birim) { adet *= sonIcecek.adet; carpildi = true; }
    if (id === '__su') {
      const ml = bekleyen?.birim?.birim === 'g' ? adet * bekleyen.birim.gram : adet * (bekleyen?.birim?.gram || 200);
      sonuc.push({ metin: metinParca, su: Math.round(ml) });
    } else {
      const b = besinler.get(id);
      // Çarpılan adette "1 küp" gibi hazır etiket eşleşmesi kullanılmaz (adet artık söylenen sayı değil).
      const p = porsiyonBul(b, adet, bekleyen?.birim, bekleyen?.birim || carpildi ? null : bekleyen?.sayiMetni);
      sonuc.push({ metin: metinParca, besin: b, ...p });
      sonIcecek = SEKER_ICECEK.has(id) ? { adet: p.mik } : id === 'seker' ? sonIcecek : null;
    }
    bekleyen = null;
  };
  while (i < parcalar.length) {
    const k = parcalar[i];
    if (AYIRAC.has(k)) { i++; continue; }
    // Önce besin adının kendisi sayıyla başlıyor mu ("yarım ekmek döner")?
    const ad = ifadeBul(parcalar, i);
    const sayi = sayiOku(parcalar, i);
    if (ad && sayi && ad.n > sayi.n && !bekleyen) { ekle(ad.id, parcalar.slice(i, i + ad.n).join(' ')); i += ad.n; continue; }
    if (sayi) {
      bekleyen = { adet: sayi.deger, sayiMetni: sayi.metin, birim: null, bas: i, ulestir: sayi.ulestir };
      i += sayi.n;
      const br = birimOku(parcalar, i);
      if (br) { bekleyen.birim = br; i += br.n; }
      continue;
    }
    const br = birimOku(parcalar, i);
    if (br && (!ad || br.n > ad.n)) { bekleyen = { adet: bekleyen?.adet ?? 1, sayiMetni: bekleyen?.sayiMetni, birim: br, bas: i }; i += br.n; continue; }
    if (ad) {
      const bas = bekleyen?.bas ?? i;
      ekle(ad.id, parcalar.slice(bas, i + ad.n).join(' '), ad.n === 1 && parcalar[i] === 'sekerli');
      i += ad.n;
      continue;
    }
    if (!GECERSIZ.has(k)) sonuc.push({ metin: k, bilinmeyen: true });
    i++;
  }
  return sonuc;
}

// ---------- El ölçüsü (eski js/elolcu.js; ilk yükleme 30 modülde kalsın diye buraya taşındı) ----------
// El ölçüsü: tartısız porsiyon. Gram karşılıkları besin türüne göre değişir.
// Kaynak yaklaşımı: Precision Nutrition "hand portion" yöntemi, TÜBER 2022 porsiyon ölçüleri.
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
