#!/usr/bin/env node
// Kapalıyken bildirimin gerçek yolu: gerçek Chrome abone olur, Kiloa sekmesi kapanır, bildirim Google'ın hizmetinden (FCM) gelir.
// Supabase'in yerinde aynı SQL (kurulum.sql, bellekteki Postgres) ve aynı işlev (saatler.ts) yerelde koşar; canlıya dokunmaz.
// CANLI=1: veritabanı ve işlev yerine gerçek Supabase (js/uyelikAyar.js SUNUCU). js/webPush.js ANAHTAR boşsa yalnız uydurma bir
// adresle zamanlayıcı uyandırılır (imza çifti oluşsun diye); doluysa kapalı uygulamaya gerçek bildirim beklenir. Kayıtlarını siler.
//   PW=<playwright ve pglite kurulu klasör> xvfb-run node tools/tarayicilar/bildirim-gercek.mjs      (.github/workflows/bildirim.yml)
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname, dirname } from 'node:path';
import assert from 'node:assert/strict';
import { profilYukle } from '../profiller.mjs';
const KOK = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), gerek = createRequire(join(process.env.PW, 'x.js'));
const CANLI = !!process.env.CANLI;
const { PGlite } = await import(pathToFileURL(join(process.env.PW, 'node_modules/@electric-sql/pglite/dist/index.js')));
const ANAHTAR = 'sb_publishable_deneme', gecici = await mkdtemp(join(tmpdir(), 'kiloa-push-')), bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const canliRpc = async (ad, g) => { const { SUNUCU } = await import('../../js/uyelikAyar.js'); const y = await fetch(`${SUNUCU.adres}/rest/v1/rpc/${ad}`, { method: 'POST', headers: { apikey: SUNUCU.anahtar, 'Content-Type': 'application/json' }, body: JSON.stringify(g) }); return [y.status, await y.text()]; };
if (CANLI && /const ANAHTAR = null;/.test(await readFile(join(KOK, 'js/webPush.js'), 'utf8'))) {
  const a = 'https://fcm.googleapis.com/fcm/send/kiloa-kurulum-denemesi';
  console.log('yaz', await canliRpc('bildirim_yaz', { p_adres: a, p_saatler: [Math.floor(Date.now() / 1000) - 5] }), 'kötü adres', await canliRpc('bildirim_yaz', { p_adres: 'https://ornek.com/xxxxxxxxxxxx', p_saatler: [] }), 'iç işlev', await canliRpc('vakti_gelen', {}));
  { // "Verify JWT" kapısından yayımlanabilir anahtar hangi başlıkla geçiyor: 401 'yetki' işlevin kendi cevabıdır, kapı geçilmiş demektir
    const { SUNUCU } = await import('../../js/uyelikAyar.js'), k = SUNUCU.anahtar;
    for (const [ad, b] of [['apikey', { apikey: k }], ['Authorization', { Authorization: `Bearer ${k}` }], ['ikisi', { apikey: k, Authorization: `Bearer ${k}` }], ['uydurma', { apikey: 'sb_publishable_uydurma' }]]) {
      const y = await fetch(`${SUNUCU.adres}/functions/v1/saatler`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...b }, body: '{}' }); console.log('kapı', ad, y.status, (await y.text()).slice(0, 160));
    }
  }
  console.log('sil', await canliRpc('bildirim_sil', { p_adres: a })); process.exit(0);
}
// ---------- Veritabanı ----------
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;
  create schema cron; create table cron.job (ad text primary key, komut text); create function cron.schedule(a text, z text, k text) returns void language sql as $$ insert into cron.job values (a, k) $$;
  create schema net; create table net.istek (url text, headers jsonb, body jsonb); create function net.http_post(url text, headers jsonb, body jsonb) returns bigint language sql as $$ insert into net.istek values (url, headers, body); select 1::bigint $$;`);
await db.exec((await readFile(join(KOK, 'sunucu/supabase/kurulum.sql'), 'utf8')).replace(/^create extension.*$/gm, ''));
const sor = (q, p) => db.query(q, p).then((r) => r.rows);
// ---------- İşlev: supabase-js'in kullanılan parçaları doğrudan SQL'e gider ----------
globalThis.kiloaDb = () => ({
  rpc: async (ad) => { try { return { data: (await sor(`select public.${ad}() a`)).map((x) => x.a) }; } catch (error) { return { error }; } },
  from: (t) => ({
    select: (s) => ({ eq: (k, v) => ({ single: async () => ({ data: (await sor(`select ${s} from public.${t} where ${k} = $1`, [v]))[0] }) }) }),
    delete: () => ({ eq: (k, v) => sor(`delete from public.${t} where ${k} = $1`, [v]) }),
    update: (o) => ({ eq: (k, v) => {
      const yap = (ek) => sor(`update public.${t} set ${Object.keys(o).map((x, n) => `${x} = $${n + 2}`).join(', ')} where ${k} = $1${ek}`, [v, ...Object.values(o).map((x) => (typeof x === 'object' ? JSON.stringify(x) : x))]);
      return { is: (b) => yap(` and ${b} is null`), then: (r, h) => yap('').then(r, h) };
    } }),
  }),
});
let islev; globalThis.Deno = { env: { get: (k) => (k === 'SUPABASE_PUBLISHABLE_KEYS' ? JSON.stringify({ default: ANAHTAR }) : '') }, serve: (f) => { islev = f; } };
await writeFile(join(gecici, 'saatler.ts'), (await readFile(join(KOK, 'sunucu/supabase/saatler.ts'), 'utf8')).replace(/^import .*$/m, 'const createClient = (..._a: unknown[]): any => (globalThis as any).kiloaDb();'));
await import(pathToFileURL(join(gecici, 'saatler.ts')));
const cagir = async (bas) => { // "Verify JWT" kapısı: yayımlanabilir anahtarı olmayan işleve ulaşamaz
  if (bas.apikey !== ANAHTAR) return [401, 'kapı'];
  const y = await islev(new Request('http://yerel/functions/v1/saatler', { method: 'POST', headers: bas, body: '{}' })); return [y.status, await y.json()];
};
const cronAnahtar = (await sor('select cron_anahtar a from public.ayar'))[0].a;
assert.deepEqual(await cagir({ apikey: ANAHTAR, 'x-kiloa-cron': 'uydurma' }), [401, { hata: 'yetki' }]);
assert.deepEqual(await cagir({ apikey: ANAHTAR, 'x-kiloa-cron': cronAnahtar }), [200, { gitti: 0, bitti: 0, olmadi: 0 }]);
const acik = (await sor('select acik from public.ayar'))[0].acik; assert.equal(Buffer.from(acik, 'base64url').length, 65); console.log('✓ işlev yalnız zamanlayıcının anahtarıyla çalışır, imza çiftini üretti');

// ---------- Uygulama ve veri adresi ----------
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const istekler = []; let ADRES;
const sunucu = createServer(async (i, y) => {
  try {
    const yol = decodeURIComponent(new URL(i.url, 'http://x').pathname);
    if (yol.startsWith('/rest/v1/rpc/')) {
      let g = ''; for await (const p of i) g += p; g = JSON.parse(g); const ad = yol.split('/').pop(); istekler.push([ad, g]);
      const r = await db.transaction(async (t) => { await t.query(`select set_config('request.headers', $1, true)`, [JSON.stringify(i.headers)]); await t.exec('set local role anon'); return ad === 'bildirim_yaz' ? t.query('select public.bildirim_yaz($1, $2::bigint[]) a', [g.p_adres, g.p_saatler]) : t.query('select public.bildirim_sil($1) a', [g.p_adres]); });
      y.writeHead(200, { 'content-type': 'application/json' }); y.end(JSON.stringify(r.rows[0].a)); return;
    }
    let v = await readFile(join(KOK, yol.endsWith('/') ? yol + 'index.html' : yol)); const cevir = (f) => { v = Buffer.from(f(v.toString())); };
    if (yol === '/js/app.js') cevir((m) => m.replace(/const yerelTest = .*/, 'const yerelTest = false;'));
    if (!CANLI && yol === '/js/uyelikAyar.js') cevir((m) => m.replace(/export const SUNUCU = [\s\S]*?;/, `export const SUNUCU = { adres: '${ADRES}', anahtar: '${ANAHTAR}' };`));
    if (!CANLI && yol === '/js/webPush.js') cevir((m) => m.replace(/const ANAHTAR = .*/, `const ANAHTAR = '${acik}';`));
    y.writeHead(200, { 'content-type': TUR[extname(yol.endsWith('/') ? '.html' : yol)] || (yol.endsWith('/') ? TUR['.html'] : 'application/octet-stream') }); y.end(v);
  } catch (e) { y.writeHead(e.code === 'ENOENT' ? 404 : 400); y.end(String(e.message)); }
});
await new Promise((r) => sunucu.listen(0, '127.0.0.1', r)); ADRES = `http://127.0.0.1:${sunucu.address().port}`;

// ---------- Gerçek Chrome ----------
const ctx = await gerek('playwright').chromium.launchPersistentContext(join(gecici, 'profil'), { headless: false, channel: 'chrome', locale: 'tr-TR', ignoreDefaultArgs: ['--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--disable-sync'], viewport: { width: 420, height: 860 } });
await ctx.grantPermissions(['notifications'], { origin: ADRES });
const bos = await ctx.newPage(), p = await ctx.newPage(), js = (k) => p.evaluate(`(async () => { ${k} })()`);
p.on('console', (m) => { if (m.type() === 'error' || /Bildirim kurulamadı/.test(m.text())) console.log('konsol:', m.text().slice(0, 200)); });
p.on('request', (q) => { if (CANLI && /\/rest\/v1\/rpc\/bildirim_/.test(q.url()) && q.method() === 'POST') istekler.push([q.url().split('/').pop(), q.postDataJSON()]); });
await p.goto(`${ADRES}/?a=1#/bugun`); await p.waitForTimeout(3000); await profilYukle(js, 'demo'); await p.goto(`${ADRES}/?a=2#/daha`); await p.waitForTimeout(3000);
await js('await navigator.serviceWorker.ready;');
const SAYFA = `[...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa')].at(-1)`, z = new Date(Date.now() + 190000), saat = `${String(z.getHours()).padStart(2, '0')}:${String(z.getMinutes()).padStart(2, '0')}`;
await js(`const { store, anahtar } = await import('/js/store.js'), D = await import('/js/views/daha.js'); store.sessiz((s) => { delete s.izin; s.tarti = s.tarti.filter((x) => x.t !== anahtar()); s.hatirlatma = { tarti: { acik: true, saat: '${saat}' }, ogle: { acik: false }, aksam: { acik: false }, haftalik: { acik: false }, olcu: { acik: false }, su: { acik: false } }; });
  await D.hatirlatmaAc(); await new Promise((r) => setTimeout(r, 600)); ${SAYFA}.querySelector('[data-kaydet]').click();`);
await p.waitForSelector('[data-iz-evet]'); assert.equal(istekler.length, 0, 'onaydan önce hiçbir şey gitmez'); await p.click('[data-iz-evet]');
const basla = Date.now(); for (let i = 0; i < 200 && !istekler.length; i++) await bekle(500); // yeni profilde Google'a kayıt bazen uzun sürer
console.log(`abonelik ${Math.round((Date.now() - basla) / 1000)} sn`);
const [ad, g] = istekler[0] || []; assert.equal(ad, 'bildirim_yaz', 'abonelik kurulmadı'); assert.match(g.p_adres, /^https:\/\/fcm\.googleapis\.com\//); const ilk = Math.min(...g.p_saatler);
console.log(`✓ gerçek Chrome abone oldu; sunucuya giden: ${Object.keys(g).join(', ')} (${g.p_saatler.length} saat, ilki ${Math.round(ilk - Date.now() / 1000)} sn sonra)`);
if (CANLI) await bekle(4000);
await p.close(); console.log('✓ Kiloa kapatıldı');
let sonuc = null;
if (CANLI) { await bekle(Math.max(0, ilk * 1000 - Date.now())); console.log('vakit geldi, gerçek zamanlayıcı bekleniyor'); }
for (let i = 0; i < 60 && !sonuc && !CANLI; i++) { // dakikalık zamanlayıcının yerine 5 saniyede bir
  await db.exec('truncate net.istek'); await db.exec((await sor(`select komut from cron.job where ad = 'kiloa-saatler'`))[0].komut);
  const l = await sor('select headers from net.istek'); if (l.length) sonuc = await cagir(l[0].headers); else await bekle(5000);
}
if (!CANLI) console.log('işlevin cevabı', JSON.stringify(sonuc)); if (!CANLI) assert.deepEqual(sonuc, [200, { gitti: 1, bitti: 0, olmadi: 0 }]);
await bos.goto(`${ADRES}/privacypolicy.html`); let b = [];
for (let i = 0; i < 100 && !b.length; i++) { await bekle(1000); b = await bos.evaluate(async () => (await (await navigator.serviceWorker.getRegistration('/')).getNotifications()).map((n) => [n.title, n.body, n.data?.rota])); }
console.log('gelen bildirim', JSON.stringify(b), `${Math.round(Date.now() / 1000 - ilk)} sn içinde`); if (CANLI) console.log('sil', await canliRpc('bildirim_sil', { p_adres: g.p_adres })); assert.equal(b.length, 1); assert.equal(b[0][0], 'Tartı zamanı'); console.log('✓ Kiloa kapalıyken bildirim geldi, yazısını telefon kurdu');
await ctx.close(); sunucu.close(); process.exit(0);
