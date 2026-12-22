#!/usr/bin/env node
// Ürün görselleri işinin manifesti (tools/veri/urun-manifest.json, tools/urun-indir.py üretir) → js/paketli.js (markalı ürünler).
//
// Kullanım (depo kökünden):
//   node tools/paketli-uret.mjs                                  → tools/veri/urun-manifest.json ile birleştirir
//   node tools/paketli-uret.mjs <manifest> [--yalniz] [--cikti <paketli.js>]
//
// Birleştirme (varsayılan): js/paketli.js'teki kayıtlar (OFF aramasından, tools/paketli-hazirla.mjs) korunur.
//   - Aynı barkod: değerler manifestten (daha sıkı ayıklama: Türk Gıda Kodeksi'nin yedi değeri, ±%15), kayıt kimliği korunur.
//   - Yeni barkod: eklenir. Barkodsuz market etiketi kaydı (barkod null, kaynak "market-etiketi"): marka + ad anahtarıyla eklenir.
//   - --yalniz: yalnız manifestteki ürünler kalır.
//   --eksik-yaz: ortak görseli olmayan türlerin listesi (docs/gorsel/EKSIK_URUN.md) de yazılır
// Görsel (kullanıcı kararı, 22 Aralık): ambalaj, market ve marka fotoğrafı yok. Her ürün türünün ortak, lisanslı, temsilî
// görselini alır: tür tools/urun-tur.mjs ile burada, derleme anında bulunur; kayda yalnız görselin adı yazılır (gt →
// img/urun/tur/<gt>.webp, sözlük tools/veri/urun-tur.json). Görseli olmayan tür çizilmiş ambalaj kartında kalır (gt yok).
// Lisans: veriler ODbL 1.0 (Open Food Facts katkıcıları); atıf docs/gorsel/KAYNAKLAR.md ve docs/LISANSLAR.md.
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { sadeAs, yuvarla, markaVeAd, paketliYaz, porSirala } from './paketli-ortak.mjs';
import { turBul, turGorseli } from './urun-tur.mjs';

// Manifest kategorisi → uygulama kategorisi (js/foods.js KATEGORILER). Bilinmeyen anahtar dışarıda kalmaz: Paketli Atıştırmalık.
export const KATEGORI = {
  bar: 'Paketli Atıştırmalık', protein: 'Kuruyemiş & Atıştırmalık', 'kefir-ayran': 'Süt Ürünleri', yogurt: 'Süt Ürünleri',
  dondurma: 'Tatlılar', gofret: 'Paketli Atıştırmalık', kek: 'Kek & Kurabiye', biskuvi: 'Paketli Atıştırmalık', kraker: 'Paketli Atıştırmalık',
  cikolata: 'Paketli Atıştırmalık', cips: 'Paketli Atıştırmalık', kuruyemis: 'Kuruyemiş & Atıştırmalık', 'hazir-kahve': 'Kahve & Çay',
  'bitki-cayi': 'Kahve & Çay', 'gazli-icecek': 'İçecekler', 'meyveli-icecek': 'İçecekler',
  // Market rafı ve katalog barkodlarından gelen anahtarlar (ürün görselleri işi, 17 Aralık)
  sekerleme: 'Paketli Atıştırmalık', sakiz: 'Paketli Atıştırmalık', 'kuru-meyve': 'Kuruyemiş & Atıştırmalık', 'enerji-icecegi': 'İçecekler',
  'diger-icecek': 'İçecekler', kahve: 'Kahve & Çay', cay: 'Kahve & Çay', tatli: 'Tatlılar', 'ekmek-tahil': 'Ekmek & Tahıl',
  kahvaltilik: 'Kahvaltılık', 'sut-urunu': 'Süt Ürünleri', 'diger-atistirmalik': 'Paketli Atıştırmalık',
  // 17 Aralık gece partisi: "Bakliyat ve temel gıda" (bakliyat Baklagil'e, pirinç, makarna, un Ekmek & Tahıl'a) ve hazır yemek
  'temel-gida': 'Ekmek & Tahıl', 'hazir-yemek': 'Ev Yemekleri', konserve: 'Yağ, Sos & Ek', 'salca-tursu': 'Yağ, Sos & Ek',
  // Sonraki partilerin olası rafları (dondurulmuş, peynir ve şarküteri, sos ve yağ); bilinmeyen kategori Paketli Atıştırmalık,
  // raf ise grup alanından (js/katalogAgac.js grupYeri)
  dondurulmus: 'Ev Yemekleri', peynir: 'Süt Ürünleri', sarkuteri: 'Et, Tavuk & Balık', 'sos-yag': 'Yağ, Sos & Ek', yumurta: 'Kahvaltılık',
  'tahil-kuru-gida': 'Ekmek & Tahıl', tahil: 'Ekmek & Tahıl', ekmek: 'Ekmek & Tahıl', 'yogurt-kefir': 'Süt Ürünleri',
  quark: 'Süt Ürünleri', puding: 'Süt Ürünleri', 'labne-lor': 'Süt Ürünleri',
};
// Kategori → manifestin üst grubu (grup alanı olmayan kayıt için)
export const GRUP_KAT = { 'İçecekler': 'İçecek', 'Kahve & Çay': 'Kahve ve çay', 'Süt Ürünleri': 'Süt ürünleri', 'Kahvaltılık': 'Kahvaltılık',
  'Ekmek & Tahıl': 'Tahıl ve kuru gıda', 'Baklagil': 'Tahıl ve kuru gıda', 'Tatlılar': 'Dondurma ve tatlı', 'Kek & Kurabiye': 'Atıştırmalık',
  'Kuruyemiş & Atıştırmalık': 'Atıştırmalık', 'Paketli Atıştırmalık': 'Atıştırmalık', 'Ev Yemekleri': 'Hazır yemek', 'Yağ, Sos & Ek': 'Sos ve yağ',
  'Et, Tavuk & Balık': 'Peynir ve şarküteri' };
const KURUYEMIS = /fıstı[kğ]|fındık|badem|ceviz|kaju|leblebi|çekirdek|kuruyemiş/i;
const BAKLIYAT = /mercimek|fasulye|nohut|bezelye|barbunya|börülce|bakla|maş|bohnen|beans/i;
const sayiMi = (x) => typeof x === 'number' && Number.isFinite(x);
const sayi0 = (x) => (sayiMi(x) ? x : 0);

// Manifest ürünü → foods.js nesnesi (id sonra verilir). Kullanıcı kuralı (17 Aralık): indirilen her ürün uygulamadan
// erişilebilir olmalı, kalorisi ve lifiyle. Bu yüzden yalnız kalorisi olmayan kayıt dışarıda kalır ({ ret: neden }).
export function manifestKaydi(u, { markalar = new Set() } = {}) {
  if (!sayiMi(u.kcal) || u.kcal < 0 || u.kcal > 900) return { ret: 'kalori yok' };
  if (!u.ad) return { ret: 'ad yok' };
  // Besin denetimi (tools/besin-duzelt.py): değeri hiç güvenilmeyen kayıt uygulamada gösterilmez
  if (u.gizle) return { ret: 'değeri güvenilmez' };
  let kat = KATEGORI[u.kategori] || 'Paketli Atıştırmalık';
  if (u.kategori === 'temel-gida' && BAKLIYAT.test(String(u.ad))) kat = 'Baklagil';
  else if (u.kategori === 'temel-gida' && KURUYEMIS.test(String(u.ad)) && !/ezme|un\b/i.test(String(u.ad))) kat = 'Kuruyemiş & Atıştırmalık';
  if (u.kategori === 'konserve' && BAKLIYAT.test(String(u.ad))) kat = 'Baklagil';
  // Marka alanı bazen miktar ("200 Ml", "50 G") ya da Latin dışı yazım ("Тоблерон"): adın ilk sözü bilinen bir markaysa o,
  // değilse "Market" (ürün yine adıyla aranır)
  let marka0 = String(u.marka || '').trim();
  if (!marka0 || /^\d/.test(marka0) || !/[a-zçğıöşü]/i.test(marka0)) {
    const ilk = String(u.ad).trim().split(/\s+/)[0] || '';
    marka0 = markalar.has(sadeAs(ilk)) ? ilk : 'Market';
  }
  // Yabancı market markası (Aldi, Lidl): marka olduğu gibi, ad markayla başlar (listede ve aramada ayrılsın)
  const ma = markaVeAd(marka0, u.ad) || { marka: marka0, ad: `${marka0} ${String(u.ad).trim()}` };
  // Uzun ad sözcük sınırında kısalır (liste satırına sığsın)
  let ad = ma.ad;
  if (ad.length > 60) ad = ad.slice(0, 60).replace(/\s+\S*$/, '');
  const sivi = u.birim === 'ml' || ['İçecekler', 'Kahve & Çay'].includes(kat);
  const birim = sivi ? 'ml' : 'g';
  const por = [];
  if (sayiMi(u.paketG) && u.paketG >= 3 && u.paketG <= 1500) {
    const pad = ['İçecekler', 'Kahve & Çay', 'Süt Ürünleri'].includes(kat) && sivi ? (u.paketG <= 500 ? 'kutu/şişe' : 'şişe') : kat === 'Tatlılar' && sivi ? 'adet' : 'paket';
    por.push([`1 ${pad} (${Math.round(u.paketG)} ${birim})`, Math.round(u.paketG)]);
  }
  if (sayiMi(u.porsiyonG) && u.porsiyonG >= 3 && u.porsiyonG <= 700 && !(sayiMi(u.paketG) && Math.abs(u.porsiyonG - u.paketG) <= 1)) {
    por.push([`1 porsiyon (${Math.round(u.porsiyonG)} ${birim})`, Math.round(u.porsiyonG)]);
  }
  // Tuz etikette yok ya da imkânsızsa manifestin tahmini (tuzTahmin) ve "yaklaşık" bayrağı (st)
  const tuzVar = sayiMi(u.sodyumMg) || sayiMi(u.tuz);
  const sodyum = sayiMi(u.sodyumMg) ? u.sodyumMg : sayiMi(u.tuz) ? u.tuz * 400 : sayiMi(u.tuzTahmin) ? u.tuzTahmin * 400 : 0;
  // Lif: etiketteki değer; yoksa manifestin kategori tahmini (lifTahmin) ve "yaklaşık" bayrağı (lt)
  const lifVar = sayiMi(u.lif) && u.lifKaynak !== 'tahmin';
  const lif = lifVar ? u.lif : sayiMi(u.lifTahmin) ? u.lifTahmin : sayiMi(u.lif) ? u.lif : 0;
  const kayit = { ad, marka: ma.marka, kat, k: Math.round(u.kcal), p: yuvarla(sayi0(u.protein)), c: yuvarla(sayi0(u.karbonhidrat)), f: yuvarla(sayi0(u.yag)), l: yuvarla(lif), s: Math.round(sodyum) };
  if (!lifVar) kayit.lt = 1;
  if (!tuzVar && sayiMi(u.tuzTahmin)) kayit.st = 1;
  // Besin değeri kesin değil (çevrilmiş, benzer üründen ya da kaynaklar tutmuyor): ekranda "tahmini" yazar
  if (u.dogrulama === 'tahmini' || u.dogrulama === 'supheli') kayit.th = 1;
  if (sayiMi(u.seker) && u.seker <= sayi0(u.karbonhidrat) + 0.5) kayit.sk = yuvarla(u.seker);
  // Değerler hazırlanmış (sulu, sütlü) hâl içinse kuru paket gramı yanıltır: porsiyon hazır hâlin ölçüsü
  kayit.por = Array.isArray(u.hazirlanmis) ? u.hazirlanmis.map((x) => [...x]) : porSirala(por, sivi);
  kayit.barkod = u.barkod || null;
  // Üst grup (Atıştırmalık, İçecek, Temel gıda ve konserve…): kategori gezinmesi bununla uyumlu (js/katalogAgac.js)
  if (typeof u.grup === 'string' && u.grup.trim()) kayit.gr = u.grup.trim();
  return { kayit };
}

// mevcut: js/paketli.js PAKETLI dizisi; döner { sonuc, ret, guncel, yeni }
export function birlestir(mevcut, urunler, { yalniz = false } = {}) {
  const ret = {};
  const sonuc = yalniz ? [] : mevcut.map(({ foto, gt, ...x }) => ({ ...x, por: x.por.map((p) => [...p]) }));
  const barkodla = new Map(sonuc.filter((x) => x.barkod).map((x) => [x.barkod, x]));
  // Ad anahtarı boşluk ve noktalamadan bağımsız (1.20: "İda Gurme" / "İdagurme", "Altındana" / "Altın Dana" aynı ürün iki kez giriyordu)
  const adA = (ad) => sadeAs(ad).replace(/-/g, '');
  const anahtar = new Map(sonuc.map((x) => [adA(x.ad), x]));
  const ids = new Set(sonuc.map((x) => x.id));
  const markalar = new Set([...mevcut.map((x) => sadeAs(x.marka || '')), ...urunler.map((u) => sadeAs(String(u.marka || '')))].filter((m) => m.length >= 3));
  let guncel = 0, yeni = 0;
  const eslesme = []; // [kayıt, manifest ürünü]: içerik verisi (js/urunDetay.js) için
  const buTur = new Map(); // bu koşuda dokunulan kayıt → market kodu (aynı adlı iki market kaydı ayrı kalsın)
  for (const u of urunler) {
    const { kayit, ret: neden } = manifestKaydi(u, { markalar });
    // Gizlenen ürünün eski kaydı da çıkar
    if (u.gizle) {
      const e = (u.barkod && barkodla.get(u.barkod)) || (!u.barkod && anahtar.get(adA(manifestKaydi({ ...u, gizle: null }, { markalar }).kayit?.ad || '')));
      if (e) sonuc.splice(sonuc.indexOf(e), 1);
    }
    if (!kayit) { ret[neden] = (ret[neden] || 0) + 1; continue; }
    // Aynı ürün: barkodla; barkodsuz market kaydında aynı ad. Barkodu farklı aynı adlı ürün ayrı kalır, adına paket boyu eklenir.
    const ayniAd = anahtar.get(adA(kayit.ad));
    // Barkodsuz market kaydı aynı adlı barkodlu ürünün rafta görünüşüdür: barkodlu kayıt (etiket ve fotoğraf) korunur
    if (!kayit.barkod && ayniAd?.barkod) { ret['barkodlu kaydı var'] = (ret['barkodlu kaydı var'] || 0) + 1; continue; }
    const baskaMarket = !kayit.barkod && ayniAd && buTur.has(ayniAd) && buTur.get(ayniAd) !== (u.marketKodu || u.ad);
    const eski = baskaMarket ? null : kayit.barkod ? barkodla.get(kayit.barkod) || (ayniAd && !ayniAd.barkod && !buTur.has(ayniAd) ? ayniAd : null) : ayniAd;
    if (!eski && ayniAd) {
      const boy = kayit.por.find(([l]) => /^1 (paket|kutu|şişe|kutu\/şişe|adet) \(/.test(l))?.[0].replace(/^1 \S+ /, '') || `(${kayit.barkod || 'market'})`;
      kayit.ad = `${kayit.ad} ${boy}`;
    }
    if (eski) {
      // Kimlik ve ad korunur (son kayıtlar ve favoriler bozulmasın); değerler ve porsiyon manifestten
      const { ad, marka, ...deger } = kayit;
      delete eski.sk; delete eski.lt; delete eski.st; delete eski.th;
      Object.assign(eski, deger, { barkod: kayit.barkod || eski.barkod, por: kayit.por.length ? kayit.por : eski.por });
      buTur.set(eski, u.marketKodu || u.barkod || u.ad);
      eslesme.push([eski, u]);
      guncel++;
      continue;
    }
    let id = sadeAs(kayit.ad).slice(0, 48).replace(/-$/, '');
    while (ids.has(id)) id += '-2';
    ids.add(id);
    const x = { id, ...kayit };
    sonuc.push(x);
    if (x.barkod) barkodla.set(x.barkod, x);
    anahtar.set(adA(x.ad), x);
    buTur.set(x, u.marketKodu || u.barkod || u.ad);
    eslesme.push([x, u]);
    yeni++;
  }
  return { sonuc, ret, guncel, yeni, eslesme };
}

// Ürün içerik verisi (17 Aralık, kullanıcı: "ürün içeriğini yazalım, millet bilinçlenir"): js/urunDetay.js, kayıt kimliğine
// göre. Porsiyon sayfası ürün açılınca tembel yükler. Yalnız kaynakta olan alan yazılır. Kısa anahtarlar:
//   dy doymuş yağ (g / 100), ic içindekiler, al alerjenler, iz iz miktarda içerebilir, ka katkılar (E-kodları), nv NOVA 1-4,
//   ns Nutri-Score a-e, pm palm yağı (true/false), tt tatlandırıcı, vg vegan, vj vejetaryen, gl glutensiz, ur üretici,
//   me menşei, kn kaynak ('off' | 'market'), lt lif tahmini (true), dg doğrulama ('i' iki kaynak, 'e' etiket, 'g' gönüllü
//   girişi, 't' tahmini, 's' şüpheli; js/urunIcerik.js DOGRULAMA), dn tahmini ya da şüpheli olma nedeni
const liste = (x) => (Array.isArray(x) ? x.map(String).map((y) => y.trim()).filter(Boolean) : typeof x === 'string' && x.trim() ? x.split(/\s*,\s*/).filter(Boolean) : null);
const evetHayir = (x) => (x === true || x === false ? x : x === 'evet' || x === 'yes' ? true : x === 'hayir' || x === 'hayır' || x === 'no' ? false : undefined);
const DOGRULAMA_KOD = { 'iki-kaynak': 'i', etiket: 'e', gonullu: 'g', tahmini: 't', supheli: 's' };
export function detayKaydi(u) {
  const d = {};
  if (sayiMi(u.doymusYag)) d.dy = yuvarla(u.doymusYag);
  if (typeof u.icindekiler === 'string' && u.icindekiler.trim()) d.ic = u.icindekiler.trim().replace(/\s+/g, ' ').replace(/·/g, ',').replace(/[\u2190-\u21ff\u{1F300}-\u{1FAFF}]/gu, '');
  for (const [a, k] of [['alerjenler', 'al'], ['izEser', 'iz'], ['katkilar', 'ka']]) { const l = liste(u[a]); if (l?.length) d[k] = k === 'ka' ? l.map((e) => e.toUpperCase().replace(/^E\s*/, 'E')) : l; }
  if ([1, 2, 3, 4].includes(+u.nova)) d.nv = +u.nova;
  if (/^[a-e]$/i.test(String(u.nutriscore || ''))) d.ns = String(u.nutriscore).toLowerCase();
  for (const [a, k] of [['palmYagi', 'pm'], ['tatlandirici', 'tt'], ['vegan', 'vg'], ['vejetaryen', 'vj'], ['glutensiz', 'gl']]) { const v = evetHayir(u[a]); if (v !== undefined) d[k] = v; }
  // Tatlandırıcı manifestte ad listesi ("Sukraloz", "Maltitol"): bayrak ve adlar
  const tl = Array.isArray(u.tatlandirici) ? u.tatlandirici.filter((x) => typeof x === 'string' && x.trim()) : [];
  if (tl.length) { d.tt = true; d.tl = tl; }
  if (typeof u.uretici === 'string' && u.uretici.trim()) d.ur = u.uretici.trim();
  if (typeof u.mensei === 'string' && u.mensei.trim()) d.me = u.mensei.trim();
  d.kn = u.kaynak === 'market-etiketi' ? 'market' : 'off';
  if (typeof u.kaynakTarihi === 'string' && /^\d{4}-\d{2}/.test(u.kaynakTarihi)) d.tr = u.kaynakTarihi.slice(0, 10);
  if (u.lifTahmin != null && u.lif == null) d.lt = true;
  const dg = DOGRULAMA_KOD[u.dogrulama];
  if (dg) d.dg = dg;
  if ((dg === 't' || dg === 's') && u.dogrulamaNeden) d.dn = u.dogrulamaNeden;
  return d;
}
// Tür görseli: her kayda gt (img/urun/tur/<gt>.webp uzantısız adı) ya da hiçbir şey (ambalaj kartı). Dönen: kayıt kimliği → tür
export const sozlukOku = (yol = new URL('./veri/urun-tur.json', import.meta.url)) => JSON.parse(readFileSync(yol, 'utf8'));
// Türden görsel çıkmayan ürünün elle seçilmiş görseli (tools/veri/urun-ozel.json)
export const ozelOku = (yol = new URL('./veri/urun-ozel.json', import.meta.url)) => JSON.parse(readFileSync(yol, 'utf8')).urunler;
// Kataloğa girmiş ama yiyecek olmayan kayıt (oyuncak, kumbara): silinmez, aramada gizlenir (js/foods.js GIZLI)
export const gizliOku = (yol = new URL('./veri/urun-ozel.json', import.meta.url)) => JSON.parse(readFileSync(yol, 'utf8')).gizli || {};
export function turle(sonuc, eslesme = [], sozluk = sozlukOku(), ozel = ozelOku(), gizli = gizliOku()) {
  const m = new Map(eslesme.map(([x, u]) => [x.id, u]));
  const tur = new Map();
  for (const x of sonuc) {
    const u = m.get(x.id) || {};
    const t = turBul({ ad: x.ad, marka: x.marka, kat: x.kat, kategori: u.kategori, icindekiler: u.icindekiler, birim: u.birim, paketG: u.paketG });
    const g = turGorseli(sozluk, t) || ozel[x.id];
    delete x.gt;
    if (g) x.gt = g;
    if (gizli[x.id]) x.gz = 1; else delete x.gz;
    tur.set(x.id, t);
  }
  return tur;
}
// Ortak görseli olmayan türler: ürün sayısına göre, indirilecek fotoğrafın arama sözleriyle (docs/gorsel/EKSIK_URUN.md)
export function eksikListesi(sonuc, tur, sozluk = sozlukOku()) {
  const say = {}, ornek = {};
  for (const x of sonuc) { if (x.gt || x.gz) continue; const t = tur.get(x.id); say[t] = (say[t] || 0) + 1; (ornek[t] ??= []).push(x.ad); }
  const l = Object.entries(sozluk.turler).filter(([t, v]) => !v.gorsel && t !== 'belirsiz' && say[t]).sort((a, b) => say[b[0]] - say[a[0]]);
  const n = l.reduce((a, [t]) => a + say[t], 0);
  return `# Ortak görseli olmayan paketli ürün türleri

Üretildi: \`node tools/paketli-uret.mjs --eksik-yaz\` (elle düzenleme). Kural (kullanıcı kararı, 22 Aralık 2026): market ve marka fotoğrafı yok; her tür ambalajsız, tek tip, türünü doğru gösteren lisanslı bir görsel alır. Aşağıdaki türlerde \`img/yemek/\` içinde uygun lisanslı (Pexels, Unsplash, CC0, kamu malı) fotoğraf yok; ürünler çizilmiş ambalaj kartında.

- ${l.length} tür, ${n} ürün. Türü adından anlaşılmayan ${say.belirsiz || 0} ürün daha ambalaj kartında (tür: belirsiz); onlara fotoğraf aranmaz.
- Fotoğraf ölçütü: tek konu, düz ve açık zemin, konu tam görünür (kesik değil), en az 1200 px, marka ve yazı yok, yanında garnitür yok.
- Ekleme: fotoğraf \`img/yemek/\` setine kaynağıyla girer (\`docs/gorsel/KAYNAKLAR.md\`); \`tools/veri/urun-tur.json\` içinde \`gorseller\` kaydı açılır ve türün \`gorsel\` alanı doldurulur; \`python3 tools/urun-tur-gorsel.py <ad>\`, sonra \`tools/paketli-uret.mjs\`.
- Fotoğraf yoksa: türün markasız 3B çekimi \`tools/render/urun.py\` (Blender paketi; yalnız derleme aracı), kaydı \`gorseller\` içinde \`uretim\` alanıyla.

| Tür | Ürün | Arama sözleri | Örnek ürünler |
|---|---|---|---|
${l.map(([t, v]) => `| ${v.ad} (\`${t}\`) | ${say[t]} | ${v.arama} | ${ornek[t].slice(0, 3).join(', ').replace(/\|/g, '/')} |`).join('\n')}
`;
}
export function detayYaz(yol, eslesme, tarih) {
  const d = {};
  for (const [x, u] of eslesme) d[x.id] = detayKaydi(u);
  const govde = Object.keys(d).sort().map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(d[id])},`).join('\n');
  writeFileSync(yol, `// Üretildi: tools/paketli-uret.mjs (elle düzenleme). Markalı ürünlerin içerik verisi, kayıt kimliğine göre; porsiyon sayfası
// tembel yükler (js/urunIcerik.js). Kaynak: Open Food Facts katkıcıları (ODbL 1.0) ya da market etiketi. Alanlar paketli-uret.mjs'te.
export const TARIH = ${JSON.stringify(tarih || '')};
export const DETAY = {
${govde}
};
`);
  return Object.keys(d).length;
}
// Katkı sözlüğü (tools/veri/katki-sozlugu.json; yoksa boş): E-kodu → { ad, islev, aciklama, kaynak }
// Sözlüğün genel kaynağı kısaltılır (her kayıtta tekrar etmesin); EFSA görüşü: yıl ve varsa günlük kabul edilebilir alım (mg/kg)
const KATKI_KAYNAK = 'Open Food Facts katkı taksonomisi (ODbL), EFSA görüşleri; işlev adları Türk Gıda Kodeksi';
const efsaKisa = (e) => (e && typeof e === 'object' && (e.tarih || e.gunlukAlimMgKg != null) ? { efsa: { ...(e.tarih ? { yil: +String(e.tarih).slice(0, 4) } : {}), ...(e.gunlukAlimMgKg != null ? { adi: e.gunlukAlimMgKg } : {}) } } : {});
export function katkiYaz(yol, json) {
  let s = {};
  if (json && existsSync(json)) { const v = JSON.parse(readFileSync(json, 'utf8')); s = v.katkilar || v; }
  // İşlev dizisi metne; kaynağı olmayan kayda sözlüğün genel kaynağı; EFSA günlük kabul edilebilir alım (ADI) varsa
  s = Object.fromEntries(Object.entries(s).map(([k, x]) => [k, { ad: x.ad || '', islev: Array.isArray(x.islev) ? x.islev.join(', ') : x.islev || '', aciklama: x.aciklama || '', ...efsaKisa(x.efsa), kaynak: x.kaynak || KATKI_KAYNAK }]));
  const govde = Object.keys(s).sort().map((k) => `  ${JSON.stringify(k.toUpperCase())}: ${JSON.stringify(s[k])},`).join('\n');
  writeFileSync(yol, `// Üretildi: tools/paketli-uret.mjs, tools/veri/katki-sozlugu.json'dan. E-kodu → Türkçe ad, işlev, sade açıklama, kaynak.
export const KATKI = {
${govde}
};
`);
  return Object.keys(s).length;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arg = process.argv.slice(2);
  const ciktiI = arg.indexOf('--cikti');
  const CIKTI = ciktiI >= 0 ? arg[ciktiI + 1] : 'js/paketli.js';
  const yalniz = arg.includes('--yalniz');
  const MANIFEST = arg.find((a, i) => !a.startsWith('--') && arg[i - 1] !== '--cikti') || 'tools/veri/urun-manifest.json';
  if (!existsSync(MANIFEST)) { console.error(`manifest yok: ${MANIFEST}`); process.exit(2); }
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  if (!Array.isArray(m.urunler)) { console.error('manifestte "urunler" dizisi yok'); process.exit(2); }
  const { PAKETLI } = await import(`${pathToFileURL(resolve(CIKTI)).href}?t=${Date.now()}`);
  const { sonuc, ret, guncel, yeni, eslesme } = birlestir(PAKETLI, m.urunler, { yalniz });
  // Manifestte karşılığı olmayan eski kayıtlarda üst grup kategoriden (takas ve gezinti aynı grupta kalsın)
  for (const x of sonuc) if (!x.gr && GRUP_KAT[x.kat]) x.gr = GRUP_KAT[x.kat];
  const sozluk = sozlukOku();
  const tur = turle(sonuc, eslesme, sozluk);
  paketliYaz(CIKTI, sonuc);
  // İçerik verisi ve katkı sözlüğü paketli.js'in yanına
  const kl = dirname(resolve(CIKTI));
  console.log(`içerik verisi ${detayYaz(join(kl, 'urunDetay.js'), eslesme, m.uretim)} ürün; katkı sözlüğü ${katkiYaz(join(kl, 'katkiSozlugu.js'), 'tools/veri/katki-sozlugu.json')} kayıt`);
  console.log(`manifest ${m.urunler.length} ürün: ${guncel} güncellendi, ${yeni} eklendi; toplam ${sonuc.length}, ortak görselli ${sonuc.filter((x) => x.gt).length}, ambalaj kartında ${sonuc.filter((x) => !x.gt).length}`, ret);
  if (arg.includes('--eksik-yaz')) writeFileSync('docs/gorsel/EKSIK_URUN.md', eksikListesi(sonuc, tur, sozluk));
}
