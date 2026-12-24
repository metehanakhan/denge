#!/usr/bin/env node
// Türkiye haritası ve hikâyesinin akıcılığı: işlemci yavaşlatılır (zayıf telefon), gerçek dokunma olayları verilir, her hareketin kare araları ölçülür.
//   node tools/turkiye-akicilik.mjs [--hiz=4,6] [--once=<commit>] [--tur=2] [--iz] [--dolu: 81 il gezilmiş, 81 tabela]  → docs/tasarim/onay/turkiye-akicilik/olcum.txt
// --once: eski uygulama da aynı makinede, sırayla ölçülür (koşular arasında makine hızı değiştiği için karşılaştırma ancak böyle doğru olur).
// takılan: 25 ms'den uzun kare arası (60 kare/sn'de en az bir kare atlanır); uzun: 50 ms'den uzun; kayıp: atlanan karelerin süresi.
import { writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { readdirSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'turkiye-akicilik'); await mkdir(CIKTI, { recursive: true });
const hizlar = (process.argv.find((a) => a.startsWith('--hiz='))?.slice(6) || '4,6').split(',').map(Number), satir = [];
const yaz = (x) => { console.log(x); satir.push(x); };
const arg = (ad) => process.argv.find((x) => x.startsWith(`--${ad}=`))?.slice(ad.length + 3), once = arg('once'), tur = +(arg('tur') || 1);
const surumler = [['yeni', KOK]], hatalar = [], toplam = {};
if (once) { const d = await mkdtemp(join(tmpdir(), 'once-')), g = (...a) => execFileSync('git', a, { cwd: KOK, maxBuffer: 1 << 28 }); g('fetch', '-q', '--depth=1', 'origin', once); execFileSync('tar', ['x', '-C', d], { input: g('archive', once, 'js', 'css', 'index.html', 'sw.js') }); for (const x of readdirSync(KOK)) if (!existsSync(join(d, x)) && x !== '.git') symlinkSync(join(KOK, x), join(d, x)); surumler.unshift(['once', d]); } // büyük dosyalar aynı: bağlanır
async function kos(surum, kok) {
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok }), { js, git, cdp } = t;
const dok = (type, l = []) => cdp('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
// Olaylar saate göre gider: yavaş kare olay sayısını değil, kareyi bozar
const hareket = async (f, ms) => { await dok('touchStart', f(0)); const t0 = Date.now(); for (let o = 0; o < 1;) { await bekle(12); o = Math.min(1, (Date.now() - t0) / ms); await dok('touchMove', f(o)); } await dok('touchEnd'); };
const cizik = (a, b) => (o) => [[a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o]];
const iki = (cx, cy, m0, m1) => (o) => { const m = m0 + (m1 - m0) * (o < 0.5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2); return [[cx - m * 0.7, cy - m * 0.6], [cx + m * 0.7, cy + m * 0.6]]; };
const yer = (s) => js(`const r = document.querySelector(${JSON.stringify(s)})?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null;`);
const dokun = async (p) => { await dok('touchStart', [p]); await bekle(40); await dok('touchEnd'); };

await git('/?k=1#/daha'); await profilYukle(js, 'demo', 'koyu');
for (const hiz of hizlar) {
  await cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  await js(`const { store, anahtar } = await import('/js/store.js'); const Z = await import('/js/turkiyeTur.js'); store.guncelle((s) => { delete s.turkiye; s.gunler[anahtar()].adim = 1369; Z.basla(s, 25, anahtar()); Z.isle(s, anahtar()); ${process.argv.includes('--dolu') ? 'const T = s.turkiye; T.iz = [Array.from({ length: 81 }, (_, i) => i + 1).filter((p) => p !== 25).concat(25)]; for (const p of T.iz[0]) T.damga[p] = anahtar(); ' : ''}Z.goruldu(s); s.turkiye.varis = null; s.turkiye.yeni = []; }); return 1;`);
  await git(`/?k=${Math.random()}#/daha`); await bekle(500);
  await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); for (const b of document.querySelectorAll('.tt-varis [data-tt-geri]')) b.click(); return 1;"); await bekle(2500);
  await js("window.__o = { l: [], g: [], on: false }; let s = 0; const f = (z) => { if (__o.on) __o.l.push(z - s); s = z; requestAnimationFrame(f); }; requestAnimationFrame(f); new PerformanceObserver((q) => { if (__o.on) for (const e of q.getEntries()) __o.g.push(e.duration); }).observe({ type: 'longtask' }); return 1;");
  await cdp('Emulation.setCPUThrottlingRate', { rate: hiz }); await bekle(800);
  const izli = process.argv.includes('--iz'); let izG = [], izL = [], izBitti = null;
  if (izli) { t.olaylarDinle('Tracing.dataCollected', (p) => { for (const e of p.value) { if (e.ph === 'X' && e.dur) izL.push(e); if (/InvalidationTracking/.test(e.name)) izG.push(e); } }); t.olaylarDinle('Tracing.tracingComplete', () => izBitti?.()); }
  const izBas = async () => { izL = []; izG = []; await cdp('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking'] }, transferMode: 'ReportEvents' }); };
  const izSon = async () => { const b = new Promise((r) => { izBitti = r; }); await cdp('Tracing.end'); await b; const m = {}; for (const e of izL) { if (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask') continue; const q = (m[e.name] ??= [0, 0, 0]); q[0] += e.dur / 1000; q[1]++; q[2] = Math.max(q[2], e.dur / 1000); } yaz('   ' + Object.entries(m).sort((a, b) => b[1][0] - a[1][0]).slice(0, 16).map(([k, q]) => `${k} ${Math.round(q[0])}/${q[1]} (${Math.round(q[2])})`).join(', '));
    for (const e of izL.filter((x) => x.name === 'UpdateLayoutTree').sort((a, b) => b.dur - a.dur).slice(0, 4)) { const n = {}; for (const g of izG) if (g.ts < e.ts + e.dur && g.ts > e.ts - 60000) { const q = g.args.data || {}, z = `${g.name.replace('InvalidationTracking', '')} ${q.nodeName || ''} ${q.reason || ''} ${q.changedClass || q.changedAttribute || q.changedPseudo || q.changedId || ''} ${q.extraData || ''} ${(q.selectorPart || '')} ${(q.invalidationList || []).map((i) => JSON.stringify(i.classes || i.tagNames || i.attributes || i)).join(' ').slice(0, 90)}`; n[z] = (n[z] || 0) + 1; } yaz(`     biçim ${Math.round(e.dur / 1000)} ms, ${e.args.elementCount ?? e.args.data?.elementCount} öğe: ${Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, c]) => `${c}× ${k}`).join(' | ').slice(0, 900)}`); }
  };
  yaz(`\nİşlemci ${hiz} kat yavaş\n${'hareket'.padEnd(30)}${['kare', 'takılan', 'uzun', 'en uzun', 'kayıp ms', 'uzun iş'].map((x) => x.padStart(9)).join('')}`);
  const T = { kare: 0, takilan: 0, uzun: 0, en: 0, kayip: 0, is: 0 };
  const olc = async (ad, f) => {
    await js('__o.l = []; __o.g = []; __o.on = true; return 1;'); if (izli) await izBas(); await f();
    const r = await js('__o.on = false; const l = __o.l.slice(1); return { kare: l.length, takilan: l.filter((x) => x > 25).length, uzun: l.filter((x) => x > 50).length, en: Math.round(Math.max(...l)), kayip: Math.round(l.reduce((a, x) => a + Math.max(0, x - 17), 0)), is: __o.g.length };');
    yaz(ad.padEnd(30) + [r.kare, r.takilan, r.uzun, r.en, r.kayip, r.is].map((x) => String(x).padStart(9)).join(''));
    if (izli) await izSon();
    { const x = (toplam[`${hiz}x ${ad} ${surum}`] ??= { takilan: 0, uzun: 0, en: 0, kayip: 0, is: 0 }); for (const k of Object.keys(x)) x[k] = k === 'en' ? Math.max(x.en, r.en) : x[k] + r[k]; }
    for (const k of Object.keys(T)) T[k] = k === 'en' ? Math.max(T.en, r.en) : T[k] + r[k]; await bekle(500);
  };
  await olc('sürükle ve süzül', async () => { for (const [a, b] of [[[320, 340], [90, 300]], [[90, 330], [330, 300]], [[200, 400], [230, 230]], [[230, 250], [200, 400]]]) { await hareket(cizik(a, b), 260); await bekle(900); } });
  await olc('uzun sürükle (bırakmadan)', async () => { await hareket((o) => [[206 + 130 * Math.sin(o * 12), 320 + 70 * Math.sin(o * 7)]], 2600); await bekle(700); });
  await olc('iki parmakla yakınlaş', async () => { await hareket(iki(206, 320, 38, 130), 700); await bekle(700); });
  await olc('iki parmakla uzaklaş', async () => { await hareket(iki(206, 320, 130, 26), 800); await bekle(700); });
  await olc('bulunduğun yere dön', async () => { await js("document.querySelector('[data-yerim]').click(); return 1;"); await bekle(1100); });
  await olc('artı, artı, eksi', async () => { for (const d of ['yakin', 'yakin', 'uzak']) { await js(`document.querySelector('[data-${d}]').click(); return 1;`); await bekle(650); } });
  await js("document.querySelector('[data-yerim]').click(); return 1;"); await bekle(1200);
  await olc('hikâye açılışı', async () => { await dokun(await yer('[data-durak="25"] span')); await bekle(1300); });
  await olc('ilden ile geçiş', async () => { for (let i = 0; i < 3; i++) { await dokun([330, 480]); await bekle(900); } });
  await olc('aşağı çek, kapat', async () => { await hareket(cizik([206, 380], [206, 640]), 320); await bekle(700); });
  await js("await (await import('/js/turkiyeHikaye.js')).hikayeAc(34); return 1;"); await bekle(3500);
  await olc('İstanbul: yerden yere', async () => { for (let i = 0; i < 4; i++) { await dokun([330, 480]); await bekle(900); } });
  yaz('TOPLAM'.padEnd(30) + Object.values(T).map((x) => String(x).padStart(9)).join(''));
  await js('history.back(); return 1;'); await bekle(500);
}
hatalar.push(...t.hatalar); await t.kapat();
}
for (let i = 0; i < tur; i++) for (const [ad, kok] of i % 2 ? [...surumler].reverse() : surumler) { yaz(`\n===== ${ad === 'once' ? 'ÖNCE' : 'SONRA'} (${i + 1}. tur)`); await kos(ad, kok); }
if (once) { yaz('\nBütün turların toplamı (takılan, uzun, en uzun, kayıp ms, uzun iş)'); for (const [k, x] of Object.entries(toplam)) yaz(`${k.padEnd(44)}${[x.takilan, x.uzun, x.en, x.kayip, x.is].map((q) => String(q).padStart(8)).join('')}`); }
yaz(`konsol hatası: ${hatalar.length}${hatalar.length ? ' ' + hatalar[0].slice(0, 300) : ''}`);
await writeFile(join(CIKTI, 'olcum.txt'), satir.join('\n') + '\n');
