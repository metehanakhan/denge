#!/usr/bin/env node
// Tasarım onayı görüntüleri (CLAUDE.md "Tasarım onayı"), 17 Aralık "Yemek ekle" üst bölümü ve barkod sayfası yenilemesi
// (kullanıcı: "Arama simgesini düzeltelim, barkod var, o ne? ... daha şık ve profesyonel görünebilir"):
//   ust        yemek ekle açılışı: arama ve barkod hapı, öğün seçici, favoriler, kategori ızgarası
//   yazarken   aramaya "çokonat" yazılmış: odak halkası, temizle düğmesi, sonuçlar
//   kayik      aşağı kaydırılmış: yapışkan üst bölümün altından geçen içerik görünmez
//   barkod     barkod tarama sayfası (bu tarayıcıda kamera yok)
//   kamera     kamera açık vizör (sahte kamera görüntüsü)
//   bulunamadi barkod bulunamadı: "Elle ara" ve "Değerleri gir" (Open Food Facts isteği taklit; dışarı istek yok)
// node tools/ust-cekim.mjs <önek> [yer...] [360|412]  → docs/tasarim/onay/<önek>-<yer>-<px>-<gece|gun>.png
// Her ekranda üst üste binme ve yatay taşma denetimi (tools/binme-tarama.mjs).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { BINME_JS } from './binme-tarama.mjs';

const arg = process.argv.slice(2);
const ONEK = arg[0] && !/^\d+$/.test(arg[0]) && !['ust', 'yazarken', 'kayik', 'barkod', 'kamera', 'bulunamadi', 'ambalaj', 'ambalajdetay', 'kaynak', 'kaynakacik', 'kaynakurun', 'kaynakmigros'].includes(arg[0]) ? arg.shift() : 'ust-sonra';
const CIKTI = process.env.CIKTI || join(KOK, 'docs', 'tasarim', 'onay');
await mkdir(CIKTI, { recursive: true });
const GENISLIK = [412, 360].filter((g) => !arg.some((a) => /^\d+$/.test(a)) || arg.includes(String(g)));
const sonSayfa = `[...document.querySelectorAll('.sayfa')].pop()`;
const yemekEkle = `(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`;
const YERLER = {
  ust: { ac: yemekEkle },
  yazarken: { ac: yemekEkle, sonra: `const i = ${sonSayfa}.querySelector('[data-ara]'); i.focus(); i.value = 'çokonat'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;` },
  kayik: { ac: yemekEkle, sonra: `const s = ${sonSayfa}; s.querySelector('.sayfa-govde').scrollBy(0, 330); return 1;` },
  barkod: { ac: `(await import('/js/yemekSec.js')).barkodAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;` },
  // Çizilmiş ambalaj kartı (görseli olmayan markalı ürünler): arama listesi ve porsiyon ayrıntısı
  ambalaj: { ac: yemekEkle, sonra: `const i = ${sonSayfa}.querySelector('[data-ara]'); i.focus(); i.value = 'ülker'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;` },
  ambalajdetay: { ac: `const { FOODS, paketliYukle } = await import('/js/foods.js'); await paketliYukle(); const b = FOODS.find((x) => x.barkod !== undefined && !x.foto && /cips/i.test(x.ad)); (await import('/js/yemekSec.js')).porsiyonAc(b, { tarih: (await import('/js/store.js')).anahtar(), ogun: 'ara' }); return 1;` },
  // Fotoğraf kaynağı (1.20.1): yemek ayrıntısı kapağında sağ alt hap; dokununca tam atıf; ürünün büyük görseli
  kaynak: { ac: `const { FOODS } = await import('/js/foods.js'); (await import('/js/besinAyrinti.js')).besinAyrintiAc(FOODS.find((x) => x.id === 'mercimek-corbasi'), { tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;` },
  kaynakacik: { ac: `const { FOODS } = await import('/js/foods.js'); (await import('/js/besinAyrinti.js')).besinAyrintiAc(FOODS.find((x) => x.id === 'mercimek-corbasi'), { tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`, sonra: `${sonSayfa}.querySelector('[data-foto-kaynak]').click(); return 1;` },
  kaynakurun: { ac: `const { FOODS, paketliYukle } = await import('/js/foods.js'); await paketliYukle(); const b = FOODS.find((x) => /^Ülker Halley$/.test(x.ad)); const y = await import('/js/yemekSec.js'); await (await import('/js/urunIcerik.js')).buyukGorselAc(b, y.urunFoto(b)); return 1;`, sonra: `${sonSayfa}.querySelector('[data-foto-kaynak]').click(); return 1;` },
  // Migros görselli ürün (1.20.1): 4 px "Migros", dokununca ürün sayfası bağlantısı
  kaynakmigros: { ac: `const { FOODS, paketliYukle } = await import('/js/foods.js'); await paketliYukle(); const { DETAY } = await import('/js/urunDetay.js'); const b = FOODS.find((x) => typeof x.foto === 'string' && DETAY[x.id]?.gk === 'migros' && /ülker|eti /i.test(x.ad)); const y = await import('/js/yemekSec.js'); await (await import('/js/urunIcerik.js')).buyukGorselAc(b, y.urunFoto(b)); return b.ad;`, sonra: `${sonSayfa}.querySelector('[data-foto-kaynak]').click(); return 1;` },
  // Kamera açık vizör: sahte kamera (tuvalde çizilmiş paket ve barkod) ve hiç bulmayan BarcodeDetector taklidi; gerçek kamera yok
  kamera: { ac: `const c = Object.assign(document.createElement('canvas'), { width: 640, height: 480 }); const x = c.getContext('2d');
    const ciz = () => { const g = x.createLinearGradient(0, 0, 640, 480); g.addColorStop(0, '#6b5a48'); g.addColorStop(1, '#2e261f'); x.fillStyle = g; x.fillRect(0, 0, 640, 480);
      x.fillStyle = '#e9e2d4'; x.fillRect(150, 120, 340, 240); x.fillStyle = '#fff'; x.fillRect(205, 190, 230, 110); x.fillStyle = '#111';
      for (let i = 0, px = 215; px < 425; i++) { const w = [2, 4, 2, 6, 3][i % 5]; x.fillRect(px, 198, w, 78); px += w + [3, 2, 4, 2][i % 4]; }
      x.font = '16px monospace'; x.fillText('8 690504 000000', 250, 294); };
    ciz(); setInterval(ciz, 200);
    window.BarcodeDetector = class { async detect() { return []; } }; navigator.mediaDevices.getUserMedia = async () => c.captureStream(10);
    (await import('/js/yemekSec.js')).barkodAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;` },
  bulunamadi: {
    ac: `window.fetch = async () => new Response(JSON.stringify({ status: 0 }), { status: 404 }); (await import('/js/yemekSec.js')).barkodAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`,
    sonra: `const s = ${sonSayfa}; const i = s.querySelector('[data-kod]'); i.value = '8690000000017'; s.querySelector('[data-bul]').click(); return 1;`,
  },
};
const secili = Object.entries(YERLER).filter(([a]) => !arg.some((x) => !/^\d+$/.test(x)) || arg.includes(a));
const hata = [];
for (const g of GENISLIK) {
  const t = await tarayiciAc({ genislik: g, yukseklik: 860, olcek: 2 });
  const { js, git } = t;
  let n = 0;
  for (const tema of ['koyu', 'acik']) {
    const temaAd = tema === 'koyu' ? 'gece' : 'gun';
    for (const [ad, y] of secili) {
      await git(`/?hazirla=${++n}#/daha`);
      await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js');
        const v = d.demoVeri(); v.profil.tema = '${tema}'; v.ipucu = { ...(v.ipucu || {}), yogunluk: true }; store.iceAktar(JSON.stringify(v));
        store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
      await git(`/?c=${++n}#/bugun`);
      await bekle(900);
      await js(y.ac);
      await bekle(1500);
      if (y.sonra) { await js(y.sonra); await bekle(900); }
      await js(`await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); return 1;`);
      await bekle(300);
      for (const x of await js(`return ${BINME_JS}`)) hata.push(`${ad} ${g} ${temaAd}: ${x}`);
      // Boş görsel kutusu yok: her ürün kutusunda ya yüklenmiş görsel ya da ambalaj kartı (svg) görünür
      for (let i = 0; i < 30 && await js(`return [...${sonSayfa}.querySelectorAll('.kf img, .kt-foto img')].some((im) => { const r = im.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && !im.complete; })`); i++) await bekle(100);
      const yuklu = await js(`return ${sonSayfa}.querySelectorAll('.urun.yuklendi').length`);
      if (ad === 'ambalaj') console.log(`  ${ad} ${g} ${temaAd}: yüklenen ürün görseli ${yuklu}`);
      const bos = await js(`return [...${sonSayfa}.querySelectorAll('.kf, .kt-foto')].filter((k) => { const r = k.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.left > innerWidth - 8 || r.right < 8) return false; return !k.querySelector('svg') && !(k.querySelector('img')?.complete && k.querySelector('img').naturalWidth); }).map((k) => k.closest('[data-besin]')?.dataset.besin || k.className).slice(0, 4)`);
      if (bos.length) hata.push(`${ad} ${g} ${temaAd}: boş görsel kutusu ${bos.join(', ')}`);
      // Sayfanın içinde sağdan taşan öğe (kırpılıp binme denetiminden kaçabilir)
      const tas = await js(`const s = ${sonSayfa}; const w = s.getBoundingClientRect().right; return [...s.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.cip-sira, .fav-serit, .mn-serit, .sz-sira') && getComputedStyle(e).position !== 'absolute'; }).slice(0, 3).map((e) => (e.className && e.className.baseVal === undefined ? e.className : e.tagName) + ':' + Math.round(e.getBoundingClientRect().right))`);
      if (tas.length) hata.push(`${ad} ${g} ${temaAd}: taşma ${tas.join(' | ')}`);
      await writeFile(join(CIKTI, `${ONEK}-${ad}-${g}-${temaAd}.png`), await t.goruntu());
      console.log(`  ✓ ${ONEK}-${ad}-${g}-${temaAd}`);
    }
  }
  hata.push(...new Set(t.hatalar));
  await t.kapat();
}
console.log(hata.length ? `sorun ${hata.length}:\n  ${[...new Set(hata)].slice(0, 16).join('\n  ')}` : 'binme yok, taşma yok, konsol hatası yok');
