// Çizilmiş ambalaj kartı (18 Aralık; kullanıcı kuralı "Resimsiz de kalmasın"): türünün ortak görseli (gt) olmayan markalı ürün
// boş ya da genel simgeyle kalmaz. Ambalajın şekli ürün türünden (cips paketi, çikolata bar, bisküvi paketi, şişe, teneke, karton,
// kutu, kavanoz, kase, peynir, yoğurt kabı, poşet); renk marka adından kararlı bir palet tonu (markanın bilinen rengini
// taklit etmez). Üstünde kısa marka adı ve ürün adının ilk 2-3 kelimesi. Saf SVG metni, önbellekli; tür görseli
// varsa o kullanılır (js/yemekSec.js besinKucuk, js/katalogEkran.js gorselHtml).

// Uygulama paletinden tonlar [ton, doygunluk]; kırmızı aralığı yok (kırmızı yalnız güvenlik uyarısı için)
const TONLAR = [[24, 78], [36, 82], [46, 76], [88, 38], [142, 36], [166, 42], [188, 50], [204, 52], [222, 46], [246, 40], [268, 36], [296, 28], [326, 34]];

const kucuk = (s) => String(s || '').toLocaleLowerCase('tr');
function ozet(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export const markaTonu = (marka) => TONLAR[ozet(kucuk(marka) || 'market') % TONLAR.length];

// Tür → şekil (ad ve kategoriden; ilk eşleşen). Önce ürünün kendisi (peynirli kraker bir krakerdir, turşusu "su" değildir), sonra
// malzeme sözleri. \b yalnız a-z harfini tanır: ı, ş, ç ile biten ya da başlayan sözde boşluk aranır ("patlıcan" teneke değildir).
const KURAL = [
  ['karton', /shake/],
  ['kavanoz', /^(?!.*(cornetto|dondurma|kraker|kek)).*(turşu|közlenmiş|tahin|helva|dolmas?ı?$|patlıcan|arı sütü|kaymak|domates kurusu|süt mısır$)/],
  ['kase', /çorba|kemik suyu|noodle|ravioli|tortellini|rotini|mac & cheese|linguine|penne|makarna/],
  ['cips', /cips|chips|nacho|taco (?!baharat)|doritos|çerez/],
  ['bar', /kitkat/],
  ['paket', /kraker|cracker|crax|cheddars|(^|\s)çizi|bisküvi(?!l)|biskuvi|biscuit|digestive|kurabiye(?!l)|cookie|süt burger|süt ?dilimi|sandvi[çc]|sandwich|bagel|börek|waffle|tiramisu|(yaş|dilim|dolgulu|çikolatalı) pasta|(^|\s)kek([iı]?\s|[iı]?$|ler)|cheesecake|sosis|jambon/],
  ['dikPoset', /jelibon|haribo|lolipop|lolly|candy|jelly|yupo|bonibon|(draje|sakız)(\s|$)|^(?!.*(0|sıfır) şeker).*şeker(leme|lemesi|i|leri)?$|kurusu|(ayran|yoğurt) aşı/],
  ['bar', /gofre|wafer|milkyway|oreo|milka(?!.*peynir)|lindt|terry|^(?!mesh).*stick|cornetto|(süt|sütlü|bitter|beyaz) çikolata(\s|$)|buz(\s|$)/],
  ['peynir', /peynir|kaşar|cheddar|lor\b|labne|hellim|mozzarella|tulum/],
  ['yogurt', /yoğur[td]|yogurt|puding|kefir|quark|skyr|activia|danino|muhallebi|sütlaç|kazandibi|dondurma|krem şanti/],
  ['teneke', /enerji|energy|red bull|monster|burn\b|teneke|kutu kola/],
  ['karton', /(^|\s)sütü?(\s|$)(?!koop|mısır)|ayran|milk|bitkisel(?! bazlı)|badem içe|meyve suyu|nektar|smoothie/],
  ['sise', /(^|\s|-)(kola|cola)|gazoz|soda|su\b|suyu|maden|limonata|ice tea|içece[kğ]|[iı]cece[kğ]|şalgam|tonik|şerbet|sirke/],
  ['kavanoz', /reçel|bal\b|pekmez|tahin|ezme|kre[mn]a\b|nutella|salça|turşu|zeytin|marmelat|sos\b|ketçap|mayonez|hardal|konserve|salamura|helva/],
  ['kase', /çorba|hazır|noodle|ramen|makarna|pilav|mantı|yemek|kuskus|salata|meze|haydari|humus/],
  ['kutu', /kahve|çay|cay\b|nescafe|granola|müsli|gevrek|corn flakes|yulaf|kakao|tea\b|bitki|pirinç|bulgur|un\b|irmik|nişasta/],
  ['bar', /çikolata|cikolata|chocolate|bar\b|gofret|wafer|kitkat|snickers|tablet|nuga|protein/],
  ['paket', /bisküvi|biskuvi|biscuit|kraker|kurabiye|cookie|kek\b|kekstra|galeta|grissini|petibor|krispi|wasa/],
  ['cips', /cips|chips|doritos|ruffles|pringles|patlak|patlamış|çerez|popcorn|nachos|crisps|mısır/],
  ['dikPoset', /fındık|fıstık|badem|ceviz|kaju|leblebi|çekirdek|kuruyemiş|kuru|hurma|şeker|jelibon|lokum|mercimek|nohut|fasulye|bakliyat|tohum/],
];
const KAT_SEKIL = { 'İçecekler': 'sise', 'Kahve & Çay': 'kutu', 'Süt Ürünleri': 'yogurt', 'Kahvaltılık': 'kavanoz', 'Ekmek & Tahıl': 'kutu',
  'Tatlılar': 'bar', 'Kek & Kurabiye': 'paket', 'Kuruyemiş & Atıştırmalık': 'dikPoset', 'Paketli Atıştırmalık': 'cips', 'Baklagil': 'dikPoset',
  'Ev Yemekleri': 'kase', 'Yağ, Sos & Ek': 'kavanoz', 'Et, Tavuk & Balık': 'paket' };
export function ambalajSekli(b) {
  const ad = kucuk(b.ad);
  for (const [s, re] of KURAL) if (re.test(ad)) return s;
  return KAT_SEKIL[b.kat] || 'dikPoset';
}

// Şekiller (64×64): gövde (g), koyu yüz (k), parlaklık (a); etiket kutusu [x, y, gen, yük]
const SEKIL = {
  cips: { g: 'M13 10h38l-2 5q4 19 0 39l2 5H13l2-5q-4-20 0-39z', k: 'M13 10h38l-1 4H14zM14 55h36l1 4H13z', a: 'M18 17q-2 17 0 35', e: [17, 22, 30, 24] },
  dikPoset: { g: 'M16 12q16-3 32 0l2 44q-18 5-36 0z', k: 'M16 12q16-3 32 0l.3 4q-16-3-32.6 0z', a: 'M20 20l-1 32', e: [19, 25, 26, 22] },
  bar: { g: 'M4 21h56v22H4z', k: 'M4 21h6v22H4zM54 21h6v22h-6z', a: 'M11 24h42', e: [13, 25, 38, 14] },
  paket: { g: 'M6 18h52a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H6a5 5 0 0 1-5-5V23a5 5 0 0 1 5-5z', k: 'M6 18h5v28H6a5 5 0 0 1-5-5V23a5 5 0 0 1 5-5zM53 18h5a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5h-5z', a: 'M14 21h36', e: [14, 24, 36, 16] },
  sise: { g: 'M27 8h10v8q6 3 6 12v28q0 4-4 4H25q-4 0-4-4V28q0-9 6-12z', k: 'M26 4h12v6H26z', a: 'M25 30v22', e: [22, 30, 20, 20] },
  teneke: { g: 'M20 12q12-4 24 0v44q-12 4-24 0z', k: 'M20 12q12-4 24 0q-12 4-24 0zM20 56q12 4 24 0v-3q-12 4-24 0z', a: 'M24 18v34', e: [22, 22, 20, 24] },
  karton: { g: 'M20 22l12-10 12 10v36H20z', k: 'M20 22l12-10 12 10zM30 6h4v6h-4z', a: 'M23 26v28', e: [21, 28, 22, 22] },
  kutu: { g: 'M16 10h28v48H16z', k: 'M44 10l5 4v46l-5-2z', a: 'M19 14v40', e: [18, 22, 24, 24] },
  kavanoz: { g: 'M19 18h26q5 0 5 5v31q0 5-5 5H19q-5 0-5-5V23q0-5 5-5z', k: 'M18 8h28v9H18z', a: 'M18 24v28', e: [17, 27, 30, 20] },
  kase: { g: 'M9 27h46q-2 27-23 29Q11 54 9 27z', k: 'M7 22h50v5H7zM28 17h8v5h-8z', a: 'M14 31q2 12 9 17', e: [15, 29, 34, 13] },
  peynir: { g: 'M6 44l40-24 12 9v21H6z', k: 'M6 44l40-24 12 9-40 15z', a: 'M30 36a3 3 0 1 0 .1 0M48 32a2 2 0 1 0 .1 0', e: [9, 45, 46, 5] },
  yogurt: { g: 'M15 18h34l-4 38q-.3 3-3 3H22q-2.7 0-3-3z', k: 'M13 13h38v5H13z', a: 'M19 22l3 30', e: [18, 25, 28, 22] },
};

const kac = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Kısa marka (≤ 10 harf) ve ürün adının ilk 2-3 kelimesi (marka tekrarı ve gramaj atılır), en çok iki satır
export function etiketYazisi(b) {
  const marka = String(b.marka || '').trim();
  const kisa = marka.length > 10 ? marka.split(/\s+/)[0].slice(0, 10) : marka;
  let ad = String(b.ad || '').trim();
  if (marka && kucuk(ad).startsWith(kucuk(marka))) ad = ad.slice(marka.length).trim();
  const soz = ad.replace(/\d+([.,]\d+)?\s*(g|gr|kg|ml|l|lt|cl)\b/gi, '').split(/\s+/).filter((w) => w && !/^([-–&,+]|ve|ile|veya|and|with)$/i.test(w)).slice(0, 3);
  const satir = [];
  for (const w of soz) { const s = satir.at(-1); if (s && (s + ' ' + w).length <= 11) satir[satir.length - 1] = s + ' ' + w; else if (satir.length < 2) satir.push(w.length > 11 ? w.slice(0, 10) + '…' : w); }
  return { marka: kisa || 'Market', satir };
}

const onbellek = new Map();
// Dönen: <svg class="amb" …> (sınıf ekiyle); boyut kapsayıcıdan (liste 48 px, ayrıntı daha büyük)
export function ambalajSvg(b) {
  const anahtar = b.id || b.ad;
  if (onbellek.has(anahtar)) return onbellek.get(anahtar);
  const s = SEKIL[ambalajSekli(b)];
  const [h, d] = markaTonu(b.marka);
  const { marka, satir } = etiketYazisi(b);
  const [x, y, w, hh] = s.e;
  const cx = x + w / 2;
  const kucukEtiket = hh < 10;
  const fm = Math.min(6.2, (w * 1.6) / Math.max(4, marka.length));
  const yazi = kucukEtiket ? `<text class="amb-m" x="${cx}" y="${y + 4.2}" font-size="${Math.min(4.4, fm)}">${kac(marka)}</text>`
    : `<text class="amb-m" x="${cx}" y="${y + fm + 1.4}" font-size="${fm.toFixed(1)}">${kac(marka)}</text>${satir.filter((_, i) => fm + 2.2 + (i + 1) * 4.6 <= hh).map((t, i) => `<text class="amb-a" x="${cx}" y="${(y + fm + 2.2 + (i + 1) * 4.6).toFixed(1)}" font-size="${Math.min(4.2, (w * 1.75) / Math.max(5, t.length)).toFixed(1)}">${kac(t)}</text>`).join('')}`;
  const svg = `<svg class="amb" viewBox="0 0 64 64" style="--ah:${h};--as:${d}%" aria-hidden="true" focusable="false">`
    + `<path class="amb-g" d="${s.g}"/><path class="amb-k" d="${s.k}"/>`
    + `<rect class="amb-e" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${Math.min(3, hh / 3)}"/>`
    + `<path class="amb-a0" d="${s.a}"/>${yazi}</svg>`;
  onbellek.set(anahtar, svg);
  return svg;
}
