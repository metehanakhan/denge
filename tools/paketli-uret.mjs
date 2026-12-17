#!/usr/bin/env node
// Ürün görselleri işinin manifesti (tools/veri/urun-manifest.json, tools/urun-indir.py üretir) → js/foods.js PAKETLI bölümü.
//
// Kullanım (depo kökünden):
//   node tools/paketli-uret.mjs                                  → tools/veri/urun-manifest.json ile birleştirir
//   node tools/paketli-uret.mjs <manifest> [--yalniz] [--cikti <foods.js>]
//
// Birleştirme (varsayılan): foods.js'teki PAKETLI kayıtları (OFF aramasından, tools/paketli-hazirla.mjs) korunur.
//   - Aynı barkod: değerler manifestten (daha sıkı ayıklama: Türk Gıda Kodeksi'nin yedi değeri, ±%15), kayıt kimliği korunur.
//   - Yeni barkod: eklenir. Barkodsuz market etiketi kaydı (barkod null, kaynak "market-etiketi"): marka + ad anahtarıyla eklenir.
//   - --yalniz: yalnız manifestteki ürünler kalır.
// Fotoğraf: foto bayrağı yalnız img/urun/<barkod>.webp depoda varsa ve manifestte gorsel null değilse konur; yoksa uygulama
// kategori simgesini gösterir. Görselleri bu araç indirmez.
// Lisans: veriler ODbL 1.0, görseller CC BY-SA 3.0 (Open Food Facts katkıcıları); atıf docs/gorsel/KAYNAKLAR.md ve docs/LISANSLAR.md.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { sadeAs, yuvarla, markaVeAd, paketliYaz, porSirala } from './paketli-ortak.mjs';

// Manifest kategorisi → uygulama kategorisi (js/foods.js KATEGORILER)
export const KATEGORI = {
  bar: 'Paketli Atıştırmalık', protein: 'Kuruyemiş & Atıştırmalık', 'kefir-ayran': 'Süt Ürünleri', yogurt: 'Süt Ürünleri',
  dondurma: 'Tatlılar', gofret: 'Paketli Atıştırmalık', kek: 'Kek & Kurabiye', biskuvi: 'Paketli Atıştırmalık', kraker: 'Paketli Atıştırmalık',
  cikolata: 'Paketli Atıştırmalık', cips: 'Paketli Atıştırmalık', kuruyemis: 'Kuruyemiş & Atıştırmalık', 'hazir-kahve': 'Kahve & Çay',
  'bitki-cayi': 'Kahve & Çay', 'gazli-icecek': 'İçecekler', 'meyveli-icecek': 'İçecekler',
};
const sayiMi = (x) => typeof x === 'number' && Number.isFinite(x);

// Manifest ürünü → foods.js nesnesi (id sonra verilir); geçersizse { ret: neden }
export function manifestKaydi(u, { gorselVar = (yol) => existsSync(yol) } = {}) {
  const kat = KATEGORI[u.kategori];
  if (!kat) return { ret: 'kategori yok' };
  if (!u.marka || !u.ad) return { ret: 'ad/marka yok' };
  const { kcal: k, protein: p, karbonhidrat: c, yag: f } = u;
  if (![k, p, c, f].every(sayiMi)) return { ret: 'besin eksik' };
  if (k < 0 || k > 900 || p + c + f > 105) return { ret: 'olanaksız' };
  const ma = markaVeAd(u.marka, u.ad);
  if (!ma) return { ret: 'Türkiye dışı' };
  if (ma.ad.length > 60) return { ret: 'ad uzun' };
  const sivi = u.birim === 'ml' || ['İçecekler', 'Kahve & Çay'].includes(kat);
  const birim = sivi ? 'ml' : 'g';
  const por = [];
  if (sayiMi(u.paketG) && u.paketG >= 3 && u.paketG <= 1500) {
    const ad = ['İçecekler', 'Kahve & Çay', 'Süt Ürünleri'].includes(kat) && sivi ? (u.paketG <= 500 ? 'kutu/şişe' : 'şişe') : kat === 'Tatlılar' && sivi ? 'adet' : 'paket';
    por.push([`1 ${ad} (${Math.round(u.paketG)} ${birim})`, Math.round(u.paketG)]);
  }
  if (sayiMi(u.porsiyonG) && u.porsiyonG >= 3 && u.porsiyonG <= 700 && !(sayiMi(u.paketG) && Math.abs(u.porsiyonG - u.paketG) <= 1)) {
    por.push([`1 porsiyon (${Math.round(u.porsiyonG)} ${birim})`, Math.round(u.porsiyonG)]);
  }
  const sodyum = sayiMi(u.sodyumMg) ? u.sodyumMg : sayiMi(u.tuz) ? u.tuz * 400 : 0;
  const kayit = { ad: ma.ad, marka: ma.marka, kat, k: Math.round(k), p: yuvarla(p), c: yuvarla(c), f: yuvarla(f), l: yuvarla(sayiMi(u.lif) ? u.lif : 0), s: Math.round(sodyum) };
  if (sayiMi(u.seker) && u.seker <= c + 0.5) kayit.sk = yuvarla(u.seker);
  kayit.por = porSirala(por, sivi);
  kayit.barkod = u.barkod || null;
  if (u.barkod && u.gorsel !== null && gorselVar(`img/urun/${u.barkod}.webp`)) kayit.foto = 1;
  return { kayit };
}

// mevcut: foods.js PAKETLI dizisi; döner { sonuc, ret, guncel, yeni }
export function birlestir(mevcut, urunler, { yalniz = false, gorselVar } = {}) {
  const ret = {};
  const sonuc = yalniz ? [] : mevcut.map((x) => ({ ...x, por: x.por.map((p) => [...p]) }));
  const barkodla = new Map(sonuc.filter((x) => x.barkod).map((x) => [x.barkod, x]));
  const anahtar = new Map(sonuc.map((x) => [sadeAs(x.ad), x]));
  const ids = new Set(sonuc.map((x) => x.id));
  let guncel = 0, yeni = 0;
  for (const u of urunler) {
    const { kayit, ret: neden } = manifestKaydi(u, { gorselVar });
    if (!kayit) { ret[neden] = (ret[neden] || 0) + 1; continue; }
    const eski = (kayit.barkod && barkodla.get(kayit.barkod)) || anahtar.get(sadeAs(kayit.ad));
    if (eski) {
      // Kimlik ve ad korunur (son kayıtlar ve favoriler bozulmasın); değerler, porsiyon ve fotoğraf manifestten
      const { ad, marka, ...deger } = kayit;
      delete eski.sk; delete eski.foto;
      Object.assign(eski, deger, { barkod: kayit.barkod || eski.barkod, por: kayit.por.length ? kayit.por : eski.por });
      guncel++;
      continue;
    }
    let id = sadeAs(kayit.ad).slice(0, 48).replace(/-$/, '');
    while (ids.has(id)) id += '-2';
    ids.add(id);
    const x = { id, ...kayit };
    sonuc.push(x);
    if (x.barkod) barkodla.set(x.barkod, x);
    anahtar.set(sadeAs(x.ad), x);
    yeni++;
  }
  return { sonuc, ret, guncel, yeni };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arg = process.argv.slice(2);
  const ciktiI = arg.indexOf('--cikti');
  const CIKTI = ciktiI >= 0 ? arg[ciktiI + 1] : 'js/foods.js';
  const yalniz = arg.includes('--yalniz');
  const MANIFEST = arg.find((a, i) => !a.startsWith('--') && arg[i - 1] !== '--cikti') || 'tools/veri/urun-manifest.json';
  if (!existsSync(MANIFEST)) { console.error(`manifest yok: ${MANIFEST}`); process.exit(2); }
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  if (!Array.isArray(m.urunler)) { console.error('manifestte "urunler" dizisi yok'); process.exit(2); }
  const { PAKETLI } = await import(`${pathToFileURL(resolve(CIKTI)).href}?t=${Date.now()}`);
  const { sonuc, ret, guncel, yeni } = birlestir(PAKETLI, m.urunler, { yalniz });
  paketliYaz(CIKTI, sonuc);
  console.log(`manifest ${m.urunler.length} ürün: ${guncel} güncellendi, ${yeni} eklendi; toplam ${sonuc.length}, fotoğraflı ${sonuc.filter((x) => x.foto).length}`, ret);
}
