#!/usr/bin/env node
// Türkiye turunun gezilen haritası ve ilin hikâyesi: görüntüler ve hareket kareleri (yapay veri, gerçek dokunma olayları).
//   node tools/turkiye-harita-cekim.mjs [--kare[=koyu|acik]] [--yalniz-kare] [--buyuk] (parçalar ayrı ayrı koşabilir; --buyuk: yazı %130)
//   → docs/tasarim/onay/turkiye-harita/<ekran>-<en>-<tema>.jpg ve kare/*.jpg (60 kare/sn)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'turkiye-harita'); await mkdir(join(CIKTI, 'kare'), { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), { js, git, boyut, cdp } = t;
const BUYUK = process.argv.includes('--buyuk');
const cek = async (ad, q = 86) => writeFile(join(CIKTI, `${BUYUK ? 'buyuk-' : ''}${ad}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: q })).data, 'base64'));
// Yol: önce Kapadokya yolunda yürünmüş, bugün başka yola geçilmiş (kullanıcının 23 Aralık ekranı); sonra km kadar ilerlenmiş
const VERI = (id, km) => `const { store, anahtar, gunEkle } = await import('/js/store.js'); const r = await import('/js/turkiyeRota.js'); const b = anahtar();
  store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; const gun = (i) => (s.gunler[gunEkle(b, i)] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
    const kmAdim = (q) => Math.ceil((q * 100000) / (s.profil.boy * 0.415)); for (let i = -12; i < 0; i++) gun(i).adim = 9000; gun(0).adim = 1369;
    r.yolaCik(s, '${id === 'kapadokya' ? 'ege' : 'kapadokya'}', gunEkle(b, -12)); s.turkiye.bas = gunEkle(b, -12); r.varislariIsle(s, b); r.yolaCik(s, '${id}', ${km} ? gunEkle(b, -11) : b); if (${km}) { s.turkiye.yollar.at(-1).km = Math.max(0, r.sayac(s).km - ${km}); r.varislariIsle(s, b); } s.turkiye.bekleyen = []; }); return true;`;
const AC = "const m = await import('/js/turkiyeEkran.js'); await m.turkiyeAc(); for (const b of document.querySelectorAll('.tt-varis [data-tt-geri]')) b.click(); return true;";
const ac = async (en, tema, id, km) => { await boyut(en, en === 360 ? 740 : 915, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema); await js(VERI(id, km)); await bekle(200); await git(`/?h=${Math.random()}#/daha`); await bekle(500); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;"); if (BUYUK) await js("document.documentElement.style.fontSize = '130%'; return true;"); await js(AC); await bekle(1100); };
const P = (l) => l.map(([x, y], i) => ({ x, y, id: i })), dok = (type, l = []) => cdp('Input.dispatchTouchEvent', { type, touchPoints: P(l) });
const surukle = async (a, b, n = 10, ara = async () => bekle(16)) => { await dok('touchStart', [a]); for (let i = 1; i <= n; i++) { await dok('touchMove', [[a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]]); await ara(); } await dok('touchEnd'); };
const kistir = async (cx, cy, m0, m1, n = 12, ara = async () => bekle(16)) => { const l = (m) => [[cx - m * 0.7, cy - m * 0.6], [cx + m * 0.7, cy + m * 0.6]]; await dok('touchStart', l(m0)); for (let i = 1; i <= n; i++) { await dok('touchMove', l(m0 + ((m1 - m0) * i) / n)); await ara(); } await dok('touchEnd'); };
const pinYeri = (k) => js(`const r = document.querySelector('[data-durak="${k}"] span')?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null;`);
const dokun = async (p) => { await dok('touchStart', [p]); await bekle(40); await dok('touchEnd'); };

const yalnizKare = process.argv.includes('--yalniz-kare'), kareTema = process.argv.find((a) => a.startsWith('--kare='))?.slice(7);
if (!yalnizKare) {
for (const [en, tema] of [[412, 'koyu'], [412, 'acik'], [360, 'acik'], [360, 'koyu']]) {
  await ac(en, tema, 'agri', 0); await cek(`1-basta-${en}-${tema}`);
  await surukle([120, 330], [330, 380]); await bekle(1400); await cek(`2-kaydirildi-${en}-${tema}`);
  await kistir(en / 2, 330, 40, 120); await bekle(700); await cek(`3-yakin-${en}-${tema}`);
  await js("document.querySelector('[data-yerim]').click(); return 1;"); await bekle(900); await cek(`4-yerine-dondu-${en}-${tema}`);
  await kistir(en / 2, 330, 130, 24); await bekle(700); await cek(`5-butun-ulke-${en}-${tema}`);
  await js("document.querySelector('[data-yerim]').click(); return 1;"); await bekle(900);
  const er = await pinYeri(25); if (!er) { console.log(`Erzurum'un resmi sığmadı: ${en} ${tema}`); continue; } await dokun(er); await bekle(1300); await cek(`6-hikaye-erzurum-${en}-${tema}`);
}
await ac(412, 'koyu', 'kapadokya', 60); await cek('7-kapadokya-412-koyu'); await dokun(await pinYeri(34)); await bekle(2500); await cek('8-istanbul-1-412-koyu');
for (let i = 2; i <= 4; i++) { await dokun([330, 450]); await bekle(1200); await cek(`8-istanbul-${i}-412-koyu`); }
// Hız: telefon gibi yavaşlatılmış işlemcide yeniden çizim ve kaydırma karesi
await cdp('Emulation.setCPUThrottlingRate', { rate: 4 }); await ac(412, 'koyu', 'agri', 0);
await js("window.__k = []; let s = performance.now(); const f = (t) => { __k.push(t - s); s = t; if (window.__k.length < 400) requestAnimationFrame(f); }; requestAnimationFrame(f); return 1;");
for (let i = 0; i < 3; i++) { await surukle([100, 330], [330, 360], 14); await bekle(700); await surukle([330, 330], [100, 330], 14); await bekle(700); }
console.log('4x yavaş işlemci, kare araları (ms):', await js("const l = [...__k].sort((a, b) => a - b); return JSON.stringify({ kare: l.length, orta: Math.round(l[l.length >> 1]), yuzde95: Math.round(l[Math.floor(l.length * .95)]), enUzun: Math.round(l.at(-1)) });"));
await cdp('Emulation.setCPUThrottlingRate', { rate: 1 });

}
if (kareTema || process.argv.includes('--kare')) {
  // Kare çekiminde dokunma sayfanın içinden verilir: Page.captureScreenshot'tan sonra gelen CDP dokunuşlarının yeri ölçekle kayıyor, harita videoda titriyordu
  const dok = (type, l = []) => js(`const l = ${JSON.stringify(l)}, E = (t, i, p) => { const e = new PointerEvent(t, { pointerId: 90 + i, pointerType: 'touch', isPrimary: !i, bubbles: true, cancelable: true, clientX: p[0], clientY: p[1], button: t === 'pointermove' ? -1 : 0 }); window.__hedef[i].dispatchEvent(e); }; window.__hedef ??= []; window.__son ??= [];
    if (${JSON.stringify(type)} === 'touchStart') l.forEach((p, i) => { __hedef[i] = document.elementFromPoint(p[0], p[1]); __son[i] = p; E('pointerdown', i, p); }); else if (${JSON.stringify(type)} === 'touchMove') l.forEach((p, i) => { __son[i] = p; E('pointermove', i, p); }); else { __son.forEach((p, i) => E('pointerup', i, p)); __son = []; } return 1;`);
  const SAAT = `const P = performance, Z = { t: P.now(), raf: [], zam: [], no: 0 }; window.__z = Z; P.now = () => Z.t;
    window.requestAnimationFrame = (f) => { Z.raf.push({ f, no: ++Z.no }); return Z.no; }; window.cancelAnimationFrame = (i) => { Z.raf = Z.raf.filter((x) => x.no !== i); if (Z.bu) Z.bu = Z.bu.filter((x) => x.no !== i); };
    const st = window.setTimeout; window.__st = st; window.requestIdleCallback = (f) => window.setTimeout(() => f({ didTimeout: false, timeRemaining: () => 20 }), 1); Object.defineProperty(Event.prototype, 'timeStamp', { get: () => Z.t }); window.setTimeout = (f, ms = 0, ...a) => { Z.zam.push({ s: Z.t + ms, f: () => f(...a), id: ++Z.no }); return Z.no; }; window.clearTimeout = (i) => { Z.zam = Z.zam.filter((x) => x.id !== i); };
    window.__adim = async (d) => { Z.t += d; for (const x of Z.zam.filter((q) => q.s <= Z.t)) { Z.zam.splice(Z.zam.indexOf(x), 1); x.f(); } Z.bu = Z.raf.splice(0); while (Z.bu.length) Z.bu.shift().f(Z.t); for (const a of document.getAnimations()) { a.__c ??= 0; a.pause(); a.__c += d; const son = a.effect.getComputedTiming().endTime; if (a.__c >= son) a.finish(); else a.currentTime = a.__c; } await new Promise((r) => st(r, 4)); }; return true;`;
  let k = 0;
  if (kareTema === 'acik') k = 5000; // iki parça yan yana konunca sıra bozulmasın
  for (const tema of kareTema ? [kareTema] : ['koyu', 'acik']) {
    await ac(412, tema, 'agri', 0); await boyut(412, 915, 1.5, true); await bekle(500);
    await js("for (let i = 0; i < 2; i++) { const d = document.createElement('i'); d.className = '__p'; d.style.cssText = 'position:fixed;z-index:9999;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgb(255 255 255/.5);border:2px solid #fff;box-shadow:0 2px 10px rgb(0 0 0/.5);pointer-events:none;opacity:0'; document.body.append(d); } return true;");
    await js(SAAT);
    const kare = async (a = 1) => { for (let i = 0; i < a * 2; i++) { await js('await window.__adim(16.7); return true;'); await cekKare(); } };
    const cekKare = async () => writeFile(join(CIKTI, 'kare', `${String(k++).padStart(4, '0')}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const iz = (l) => js(`const p = ${JSON.stringify(l)}; [...document.querySelectorAll('.__p')].forEach((e, i) => { e.style.opacity = p[i] ? 1 : 0; if (p[i]) { e.style.left = p[i][0] + 'px'; e.style.top = p[i][1] + 'px'; } }); return 1;`);
    const yumusak = (o) => (o < 0.5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2);
    const hareket = async (f, n) => { await iz(f(0)); await dok('touchStart', f(0)); for (let i = 1; i <= n * 2; i++) { const l = f(yumusak(i / n / 2)); await dok('touchMove', l); await iz(l); await kare(0.5); } await dok('touchEnd'); await iz([]); };
    const cizik = (a, b) => (o) => [[a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o]], iki = (cx, cy, m0, m1) => (o) => { const m = m0 + (m1 - m0) * o; return [[cx - m * 0.7, cy - m * 0.6], [cx + m * 0.7, cy + m * 0.6]]; };
    const bas = async (p, f) => { await iz([p]); await kare(5); await f(); await iz([]); };
    await kare(18); await hareket(cizik([90, 320], [340, 370]), 20); await kare(16);
    if (tema === 'koyu') { await hareket(cizik([110, 340], [330, 330]), 18); await kare(16); }
    await hareket(iki(206, 260, 38, 128), 22); await kare(18); await hareket(cizik([120, 300], [310, 400]), 18); await kare(16);
    const y = await js("const r = document.querySelector('[data-yerim]').getBoundingClientRect(); return [r.left + 22, r.top + 22];"); await bas(y, () => js("document.querySelector('[data-yerim]').click(); return 1;")); await kare(26);
    const il = tema === 'koyu' ? 25 : 36, p = await pinYeri(il); await bas(p, () => js(`document.querySelector('[data-durak="${il}"]').click(); return 1;`)); await bekle(300); await kare(44);
    for (let i = 0; i < 2; i++) { await bas([330, 480], async () => { await dok('touchStart', [[330, 480]]); await dok('touchEnd'); }); await kare(32); }
    await hareket(cizik([206, 380], [206, 700]), 14); await kare(16);
  }
  console.log(`${k} kare`);
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
