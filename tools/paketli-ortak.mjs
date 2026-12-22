// Markalı paketli ürünler için ortak yardımcılar: ad ve marka temizliği, js/paketli.js'i yazma.
// Kullananlar: tools/paketli-hazirla.mjs (OFF arama API'si) ve tools/paketli-uret.mjs (ürün görselleri oturumunun manifesti).
import { readFileSync, writeFileSync } from 'node:fs';

export const MARKA_DUZ = { 'ulker': 'Ülker', 'eti': 'Eti', 'solen': 'Şölen', 'torku': 'Torku', 'tadim': 'Tadım', 'nestle': 'Nestlé', 'algida': 'Algida', 'golf': 'Golf', 'uludag': 'Uludağ', 'coca-cola': 'Coca-Cola', 'pepsi': 'Pepsi', 'lay-s': "Lay's", 'lays': "Lay's", 'doritos': 'Doritos', 'ruffles': 'Ruffles', 'cheetos': 'Cheetos', 'pinar': 'Pınar', 'sutas': 'Sütaş', 'icim': 'İçim', 'danone': 'Danone', 'milka': 'Milka', 'kinder': 'Kinder', 'ferrero': 'Ferrero', 'nutella': 'Nutella', 'pringles': 'Pringles', 'kent': 'Kent', 'tamek': 'Tamek', 'dimes': 'Dimes', 'cappy': 'Cappy', 'lipton': 'Lipton', 'fuse-tea': 'Fuse Tea', 'red-bull': 'Red Bull', 'monster': 'Monster', 'sprite': 'Sprite', 'fanta': 'Fanta', 'nescafe': 'Nescafé', 'tchibo': 'Tchibo', 'jacobs': 'Jacobs', 'kahve-dunyasi': 'Kahve Dünyası', 'kocaeli': 'Kocaeli', 'koska': 'Koska', 'kervan': 'Kervan', 'haribo': 'Haribo', 'tatlises': 'Tatlıses', 'bifa': 'Bifa', 'ozmo': 'Ozmo', 'cokokrem': 'Çokokrem', 'sarelle': 'Sarelle', 'mondelez': 'Mondelez', 'oreo': 'Oreo', 'tutku': 'Tutku', 'kekstra': 'Kekstra', 'saklikoy': 'Saklıköy', 'popkek': 'Popkek', 'karam': 'Karam', 'albeni': 'Albeni', 'hosbes': 'Hoşbeş', 'biskrem': 'Biskrem', 'dankek': 'Dankek', 'cizi': 'Çizi', 'kremali': 'Kremalı', 'banvit': 'Banvit', 'yayla': 'Yayla', 'tarim-kredi': 'Tarım Kredi', 'didi': 'Didi', 'beypazari': 'Beypazarı', 'kizilay': 'Kızılay', 'erikli': 'Erikli', 'sirma': 'Sırma', 'pepsico': 'PepsiCo', 'mars': 'Mars', 'snickers': 'Snickers', 'twix': 'Twix', 'bounty': 'Bounty', 'm-m-s': "M&M's", 'lindt': 'Lindt', 'ritter-sport': 'Ritter Sport', 'magnum': 'Magnum', 'carte-d-or': "Carte d'Or", 'mado': 'Mado', 'panda': 'Panda', 'dondurmaci-ali-usta': 'Ali Usta', 'proteinocean': 'ProteinOcean', 'fellas': 'Fellas', 'hardline': 'Hardline', 'kellogg-s': "Kellogg's", 'nesquik': 'Nesquik', 'lion': 'Lion', 'fitbar': 'Fitbar', 'patiswiss': 'Patiswiss', 'pastavilla': 'Pastavilla', 'sek': 'SEK', 'aytac': 'Aytaç', 'pinar-sut': 'Pınar', 'mcvities': "McVitie's", 'mcvitie-s': "McVitie's", 'caykur': 'Çaykur', 'perfect-delights': 'Perfect Delights' };
// Türkiye'de satılmayan zincir markaları (OFF'ta Türkiye etiketi yanlışlıkla konmuş)
export const DIS_MARKA = new Set(['aldi', 'lidl', 'tesco', 'carrefour-classic', 'auchan']);
export const sadeAs = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const harfAs = (x) => sadeAs(x).replace(/[^a-z0-9]/g, '');
export const yuvarla = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
// Ad: büyük harfli adları cümle düzenine indir (Türkçe), gereksiz boşlukları at
export function adDuzelt(ad) {
  let a = ad.normalize('NFC').replace(/\u0307/g, '').replace(/\s+/g, ' ').replace(/[®™]/g, '').trim();
  // Sondaki paket boyu ("60 ml", "120 G", "1 L", "6'lı") porsiyonda yazılı; adda gürültü
  a = a.replace(/\s*[-,]?\s*\d+(?:[.,]\d+)?\s*(g|gr|gram|ml|cl|l|lt|kg)\b\.?/gi, ' ').replace(/\s+\d+\s*'?\s*l[ıiuü]\b/gi, ' ').replace(/\s+/g, ' ').replace(/\s*\d+\s*x\s*\d+.*$/i, '').replace(/\s+\d+\s*x\s*$/i, '').trim();
  const harf = a.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '');
  if (harf.length > 3 && harf === harf.toLocaleUpperCase('tr')) a = a.toLocaleLowerCase('tr').replace(/(^|\s)(\S)/g, (m, b, c) => b + c.toLocaleUpperCase('tr'));
  return a.charAt(0).toLocaleUpperCase('tr') + a.slice(1);
}
export function miktar(q) {
  const m = /(\d+(?:[.,]\d+)?)\s*(g|gr|ml|cl|l|lt|kg)\b/i.exec(q || '');
  if (!m) return null;
  let v = parseFloat(m[1].replace(',', '.'));
  const b = m[2].toLowerCase();
  if (b === 'kg' || b === 'l' || b === 'lt') v *= 1000;
  if (b === 'cl') v *= 10;
  return { v: Math.round(v), sivi: /ml|cl|^l|lt/.test(b) };
}

// Marka ve ad tek yazıma; Türkiye dışı markada null
export function markaVeAd(marka0, ad0) {
  const mk = sadeAs(marka0);
  if (DIS_MARKA.has(mk)) return null;
  // Marka bilinen bir markanın alt adıyla gelirse ("ETİ Bidolu", "Ülker Biskrem") ana marka esas
  const ilk = sadeAs(String(marka0).trim().split(/\s+/)[0] || '');
  let marka = MARKA_DUZ[mk] || (mk !== ilk && MARKA_DUZ[ilk]) || adDuzelt(marka0);
  let ad = adDuzelt(ad0).trim();
  // Ad başındaki marka sözleri tek yazıma: "Coca Cola" → "Coca-Cola", "Lays" → "Lay's", "Nescafe" → "Nescafé".
  // Marka sözlükte yoksa adın yazımı esas ("Zuber" → "Züber", "Kıddy" → "Kiddy"); tümü büyük harf değilse.
  const sz = ad.split(' ');
  for (let n = 1; n <= Math.min(3, sz.length); n++) {
    const bas = sz.slice(0, n).join(' ');
    if (harfAs(bas) !== harfAs(marka)) continue;
    if (!MARKA_DUZ[mk] && bas !== bas.toLocaleUpperCase('tr')) marka = bas;
    ad = [marka, ...sz.slice(n)].join(' ');
    break;
  }
  // Ad markayla başlamıyorsa marka önde ("Ülker Çokonat"): listede ayrım kolay olsun
  const kucuk = (x) => x.toLocaleLowerCase('tr');
  if (!sadeAs(ad).includes(sadeAs(marka)) || !kucuk(ad).includes(kucuk(marka))) ad = `${marka} ${ad}`;
  // Marka adın içinde başka yazımla geçebilir ("O'Lala" / "Olala"): harf dışı işaretler yok sayılarak çıkarılır
  else if (!sadeAs(ad).startsWith(sadeAs(marka))) ad = `${marka} ${ad.replace(new RegExp([...marka.replace(/[^\p{L}\d]/gu, '')].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^\\p{L}\\d]?'), 'iu'), '').replace(/\s+/g, ' ').trim()}`;
  return { marka, ad };
}

// Porsiyon sırası: ilk etiket yemek seçicinin ve "2 X yedim" ayrıştırmasının varsayılanıdır. Paket 150 g / ml'yi geçerse
// (aile boyu, litrelik şişe) önce etiketteki porsiyon; o da yoksa katı üründe 100 g, içecekte bir su bardağı (200 ml).
export function porSirala(por, sivi) {
  const paket = por.find(([l]) => /^1 (paket|kutu|şişe|kutu\/şişe|adet) \(/.test(l));
  if (!paket || paket[1] <= 150) return por;
  const porsiyon = por.find(([l]) => /porsiyon/.test(l));
  if (porsiyon) return [porsiyon, ...por.filter((x) => x !== porsiyon)];
  return [sivi ? ['1 su bardağı (200 ml)', 200] : ['100 g', 100], ...por];
}

export const SIRA = ['İçecekler', 'Kahve & Çay', 'Süt Ürünleri', 'Kahvaltılık', 'Ekmek & Tahıl', 'Tatlılar', 'Kek & Kurabiye', 'Kuruyemiş & Atıştırmalık', 'Paketli Atıştırmalık', 'Baklagil', 'Ev Yemekleri', 'Yağ, Sos & Ek', 'Et, Tavuk & Balık'];
// sonuc: foods.js nesneleri (id, ad, marka, kat, k, p, c, f, l, s, sk?, por, barkod, gt?, lt?) → CIKTI (js/paketli.js)
export function paketliYaz(CIKTI, sonuc) {
// Aynı markanın farklı yazımları ("Zuber" / "Züber") en sık görülene birleşir; ad başı da güncellenir
  const yazim = new Map();
  for (const x of sonuc) { const k = harfAs(x.marka); const m = yazim.get(k) || new Map(); m.set(x.marka, (m.get(x.marka) || 0) + 1); yazim.set(k, m); }
  for (const x of sonuc) {
    const enCok = [...yazim.get(harfAs(x.marka)).entries()].sort((a, b) => b[1] - a[1] || (MARKA_DUZ[sadeAs(b[0])] ? 1 : 0) - (MARKA_DUZ[sadeAs(a[0])] ? 1 : 0))[0][0];
    if (enCok !== x.marka) { if (x.ad.startsWith(x.marka)) x.ad = enCok + x.ad.slice(x.marka.length); x.marka = enCok; }
  }
  sonuc.sort((a, b) => SIRA.indexOf(a.kat) - SIRA.indexOf(b.kat) || a.ad.localeCompare(b.ad, 'tr'));
// Sıkışık satır: [id, ad, marka, kategori sırası, k, p, c, f, l, s, sk|null, por, barkod, tür görseli sırası, bayrak, grup?]; yüklenirken
// nesneye açılır. Tür görseli (gt): PTUR içindeki 1'den başlayan sıra, 0 ortak görsel yok (ambalaj kartı)
// bayrak: 1 lif yaklaşık (lt), 2 tuz yaklaşık (st), 4 besin değerleri tahmini (th), 8 aramada gizli (gz: yiyecek değil); toplamı yazılır
  const PTUR = [...new Set(sonuc.map((x) => x.gt).filter(Boolean))].sort();
  const satir = (x) => '  ' + JSON.stringify([x.id, x.ad, x.marka, SIRA.indexOf(x.kat), x.k, x.p, x.c, x.f, x.l, x.s, x.sk ?? null, x.por, x.barkod, x.gt ? PTUR.indexOf(x.gt) + 1 : 0, (x.lt ? 1 : 0) + (x.st ? 2 : 0) + (x.th ? 4 : 0) + (x.gz ? 8 : 0), ...(x.gr ? [x.gr] : [])]);
  const bas = `// Markalı paketli ürünler (17 Aralık): Open Food Facts (https://world.openfoodfacts.org), Türkiye'de satılan ürünler.
// Veri lisansı: Open Database License (ODbL 1.0). Görseller ürünün fotoğrafı değil, türünün ortak ve temsilî görseli (22 Aralık).
// Kayıt ve atıf: docs/gorsel/KAYNAKLAR.md "Paketli ürünler". Değerler ürünün etiketinden, 100 g (içecekte 100 ml) için;
// alanlar foods.js ile aynı, ek olarak marka, sk (şeker g), barkod, gt (türün ortak görseli: img/urun/tur/<gt>.webp; yoksa çizilmiş ambalaj kartı), gr (üst grup), lt (lif etikette yok, tahmini), st (tuz etikette yok, tahmini) ve th (besin değerleri tahmini). Üretici: tools/paketli-hazirla.mjs ve tools/paketli-uret.mjs.
// Boyut için kayıtlar sıkışık satır (dizi) olarak yazılır, dosya sonunda foods.js biçimindeki nesnelere açılır. Tembel yüklenir.
// Seçim: OFF'ta Türkiye etiketli, adı, markası ve 100 g besin değerleri tam olan; 4p+4c+9f ile enerji ±%20 tutarlı ürünler.
// Etiket değerleri zamanla değişebilir; indirme tarihi 17 Aralık 2026.
const PKAT = ${JSON.stringify(SIRA)};
const PTUR = ${JSON.stringify(PTUR)};
const PSATIR = [
`;
  const son = `];
export const PAKETLI = PSATIR.map(([id, ad, marka, kat, k, p, c, f, l, s, sk, por, barkod, gt, by, gr]) => ({
  id, ad, marka, kat: PKAT[kat], k, p, c, f, l, s, ...(sk == null ? {} : { sk }),
  por: por.length ? por : [[PKAT[kat] === 'İçecekler' || PKAT[kat] === 'Kahve & Çay' ? '100 ml' : '100 g', 100]], barkod, ...(gt ? { gt: PTUR[gt - 1] } : {}), ...(by & 1 ? { lt: 1 } : {}), ...(by & 2 ? { st: 1 } : {}), ...(by & 4 ? { th: 1 } : {}), ...(by & 8 ? { gz: 1 } : {}), ...(gr ? { gr } : {}),
}));
`;
// js/paketli.js bütünüyle üretilir (js/foods.js paketliYukle ile tembel yükler)
  writeFileSync(CIKTI, bas + sonuc.map(satir).join(',\n') + '\n' + son);
}
