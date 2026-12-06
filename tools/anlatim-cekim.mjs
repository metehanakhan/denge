#!/usr/bin/env node
// Anlatım cilası: bütün (?) hikâyelerinin kart kart görüntüleri, paftaları ve envanter verisi.
//   node tools/anlatim-cekim.mjs <once|sonra> [--profil yeni] [--tema koyu|acik] [--genislik 390] [--konu kalori] [--cikti klasör] [--pafta klasör] [--olcek 2]
// Varsayılan: yeni ve demo profili, iki tema, 390 px; "Animasyonları azalt" açık (kartın son hâli).
// Çıktı:
//   <cikti>/<konu>-k<N>-<once|sonra>-<genişlik>-<gece|gun>-<profil>.png   (varsayılan docs/tasarim/onay/anlatim)
//   <pafta>/<profil>-<gece|gun>-<genişlik>/<konu>.png                      (konunun bütün kartları yan yana; isteğe bağlı)
//   <cikti>/envanter-<hal>-<profil>-<gece|gun>-<genişlik>.json             (konu, kart, başlık, metin, çizim parmak izi)
// Çizim parmak izi: SVG'nin sayısız iskeleti (öğe adları ve sınıflar); aynı iz = aynı görünen çizim. Teşhis için.
// --envanter: görüntü çekmeden yalnız envanter JSON'u. Çizim adı: hikayeCizim.js yalnız bu çekimde (CDP Fetch ile) S()'e
// çağıran işlevin adını data-cizim olarak yazan bir kancayla sunulur; yayın kodu değişmez.
// Profiller yalnız tools/profiller.mjs'ten.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { EK_KONULAR } from './hikaye-tasma.mjs';

const argv = process.argv.slice(2);
const hal = argv.shift();
if (!['once', 'sonra'].includes(hal)) { console.error('Kullanım: node tools/anlatim-cekim.mjs <once|sonra> [--profil ..] [--tema ..] [--genislik ..] [--konu ..]'); process.exit(2); }
const coklu = (ad) => { const l = []; let i; while ((i = argv.indexOf('--' + ad)) >= 0) { l.push(argv[i + 1]); argv.splice(i, 2); } return l; };
const tek = (ad, v) => coklu(ad).at(-1) ?? v;
const profiller = coklu('profil'); if (!profiller.length) profiller.push('yeni', 'demo');
const temalar = coklu('tema'); if (!temalar.length) temalar.push('koyu', 'acik');
const genislikler = coklu('genislik').map(Number); if (!genislikler.length) genislikler.push(390);
const konuSec = coklu('konu');
const CIKTI = resolve(tek('cikti', join(KOK, 'docs', 'tasarim', 'onay', 'anlatim')));
const PAFTA = tek('pafta', null);
const OLCEK = Number(tek('olcek', 2));
const YALNIZ_ENVANTER = argv.includes('--envanter');
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
await mkdir(CIKTI, { recursive: true });

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: OLCEK, kok: process.env.KOK ? resolve(process.env.KOK) : KOK });
const { js, git, boyut, cdp } = t;
// Çizim adı kancası: hikayeCizim.js yanıtında S() içindeki <svg> etiketine data-cizim eklenir (çağıran işlevin adı)
await cdp('Fetch.enable', { patterns: [{ urlPattern: '*hikayeCizim.js*', requestStage: 'Response' }] });
t.olaylarDinle?.('Fetch.requestPaused', async (o) => {
  const { body, base64Encoded } = await cdp('Fetch.getResponseBody', { requestId: o.requestId });
  const kaynak = base64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body;
  const yeni = kaynak.replace('`<svg class="hk-svg" ', "`<svg data-cizim=\"${((new Error().stack || '').split('\\n')[2] || '').trim().split(' ')[1] || ''}\" class=\"hk-svg\" ");
  await cdp('Fetch.fulfillRequest', { requestId: o.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/javascript; charset=utf-8' }, { name: 'cache-control', value: 'no-store' }], body: Buffer.from(yeni).toString('base64') });
});
const medya = (koyu) => [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: koyu ? 'dark' : 'light' }];
const KAPAT = `window.__hk?.kapat(); window.__hk = null; (await import('/js/ui.js')).tumSayfalariKapat?.(); return true;`;
const iz = (svg) => createHash('sha1').update(svg).digest('hex').slice(0, 10);
let sayi = 0;
try {
  for (const profil of profiller) for (const tema of temalar) {
    const tAd = tema === 'koyu' ? 'gece' : 'gun';
    await cdp('Emulation.setEmulatedMedia', { features: medya(tema === 'koyu') });
    await boyut(412, 915, OLCEK, true);
    pafta.hazir = false; await git('/?anlatim#/daha'); await bekle(300);
    await profilYukle(js, profil, tema);
    await git('/?anlatim=2#/bugun'); await bekle(500);
    const kayitli = await js(`return Object.entries((await import('/js/hikayeler.js')).konular()).map(([id, k]) => [id, k.ad, k.tur])`);
    const tum = [...kayitli.map(([id, ad, tur]) => ({ id, ad, tur, kod: `window.__hk = await (await import('/js/hikaye.js')).hikayeAcId(${JSON.stringify(id)});` })),
      ...EK_KONULAR.map(([id, kod]) => ({ id, ad: id, tur: 'beden', kod }))];
    const liste = konuSec.length ? tum.filter((k) => konuSec.some((s) => k.id === s || (s.endsWith('*') && k.id.startsWith(s.slice(0, -1))))) : tum;
    for (const g of genislikler) {
      if (pafta.hazir) { pafta.hazir = false; await git('/?anlatim=2#/bugun'); await bekle(400); }
      await boyut(g, YUKSEKLIK[g] || 844, OLCEK, true); await bekle(200);
      const env = [];
      const bekleyenPafta = [];
      for (const k of liste) {
        await js(`${k.kod} return true;`);
        await bekle(60);
        await js(`await Promise.all([...document.querySelectorAll('.hikaye img')].map((i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]))); return true;`);
        const n = await js(`return document.querySelectorAll('.hikaye .hk-kart').length`);
        const parcalar = [];
        for (let i = 0; i < n; i++) {
          const bilgi = await js(`window.__hk.goster(${i}); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); await new Promise((r) => setTimeout(r, 40));
            const pen = document.querySelector('.hikaye .hk-pencere'); const kart = pen.querySelector('.hk-kart:not(.once):not(.sonra)');
            const svg = kart.querySelector('.hk-gorsel svg'); const img = kart.querySelector('.hk-gorsel img, .hk-gorsel video');
            const iskelet = svg ? [...svg.querySelectorAll('*')].map((e) => e.tagName + '.' + (e.getAttribute('class') || '')).join('|') : (img ? 'medya' : '');
            const b = pen.getBoundingClientRect();
            return { x: b.left, y: b.top, w: b.width, h: b.height, baslik: kart.querySelector('h2')?.textContent || '', metin: kart.querySelector('.hk-metin > p')?.textContent || '',
              kucuk: kart.querySelector('.hk-kucuk')?.textContent || '', eylem: kart.querySelector('.hk-eylem')?.textContent?.trim() || '', iskelet,
              cizim: svg ? svg.getAttribute('data-cizim') || '' : (img ? (img.tagName === 'VIDEO' || kart.querySelector('.hk-klip') ? 'klip' : 'resim') : ''),
              yazilar: svg ? [...svg.querySelectorAll('text')].map((x) => x.textContent).join(' · ') : '' };`);
          if (!YALNIZ_ENVANTER) {
            const { data } = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: bilgi.x, y: bilgi.y, width: bilgi.w, height: bilgi.h, scale: 1 } });
            const png = Buffer.from(data, 'base64');
            await writeFile(join(CIKTI, `${k.id}-k${i + 1}-${hal}-${g}-${tAd}-${profil}.png`), png);
            parcalar.push(png);
          }
          env.push({ konu: k.id, ad: k.ad, tur: k.tur, kart: i + 1, cizim: bilgi.cizim, baslik: bilgi.baslik, metin: bilgi.metin, kucuk: bilgi.kucuk, eylem: bilgi.eylem, yazilar: bilgi.yazilar, iz: bilgi.iskelet ? iz(bilgi.iskelet) : '' });
          sayi++;
        }
        await js(KAPAT); await bekle(60);
        if (PAFTA && parcalar.length) bekleyenPafta.push([k, parcalar]);
      }
      await writeFile(join(CIKTI, `envanter-${hal}-${profil}-${tAd}-${g}.json`), JSON.stringify(env, null, 1));
      if (PAFTA) {
        const klasor = join(resolve(PAFTA), `${profil}-${tAd}-${g}`);
        await mkdir(klasor, { recursive: true });
        for (const [k, parcalar] of bekleyenPafta.splice(0)) await writeFile(join(klasor, `${k.id}.png`), await pafta(parcalar, `${k.id} · ${k.ad} · ${profil} ${tAd} ${g}`));
      }
      console.log(`✓ ${profil} ${tAd} ${g}: ${env.length} kart`);
    }
  }
} finally { await t.kapat(); }
console.log(`Toplam ${sayi} kart görüntüsü → ${CIKTI}`);

// Kartları yan yana tek görüntüde birleştirir (yarım ölçek)
async function pafta(parcalar, baslik) {
  const veri = parcalar.map((p) => 'data:image/png;base64,' + p.toString('base64'));
  if (!pafta.hazir) { await cdp('Page.navigate', { url: 'about:blank' }); await bekle(600); pafta.hazir = true; }
  const boy = await js(`document.documentElement.innerHTML = '<body style="margin:0;background:#777;font:600 14px system-ui;color:#111"></body>';
    const v = ${JSON.stringify(veri)};
    document.body.insertAdjacentHTML('afterbegin', '<div style="padding:6px 8px;background:#bbb">' + ${JSON.stringify(baslik)} + '</div>');
    const kap = document.createElement('div'); kap.style.cssText = 'display:inline-flex;gap:8px;padding:8px;align-items:flex-start;background:#999';
    await Promise.all(v.map((src, n) => new Promise((coz) => { const f = document.createElement('figure'); f.style.cssText = 'margin:0';
      const i = new Image(); i.onload = () => { i.style.width = (i.naturalWidth / ${OLCEK} * 0.9) + 'px'; coz(); }; i.src = src; i.style.display = 'block';
      f.append(i); const c = document.createElement('figcaption'); c.textContent = 'k' + (n + 1); f.append(c); kap.append(f); })));
    document.body.append(kap); document.body.style.cssText += ';display:inline-block'; const r = document.body.getBoundingClientRect(); return { w: Math.ceil(r.width), h: Math.ceil(r.height) };`);
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: boy.w, height: boy.h, scale: 1 / OLCEK } });
  return Buffer.from(data, 'base64');
}
