// Küçük ekran denemesi: gerçek APK (WebView), S22 ekranı; ekran yakınlaştırması ve yazı boyutu değiştirilerek. node tools/_ke-android.mjs <çıktı> [ek.css]
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { profilYukle } from './profiller.mjs';
import { tasmaOlc, TASMA_OLC, buyukGun, EK_YERLER } from './kucuk-ekran-tarama.mjs';
import { YERLER } from './tasma-denetimi.mjs';
const [cikti] = process.argv.slice(2), P = process.env.PAKET, bekle = (ms) => new Promise((r) => setTimeout(r, ms)), sh = (k) => execSync(k, { encoding: 'utf8' });
let ws, n = 0; const bekleyen = new Map();
async function baglan() {
  ws?.close(); let s; for (let i = 0; i < 60 && !s; i++) { await bekle(1000); try { const pid = sh(`adb shell pidof ${P}`).trim(); sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`); s = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((x) => x.type === 'page' && /localhost/.test(x.url)); } catch { /* açılmadı */ } }
  if (!s) throw new Error('WebView yok'); ws = new WebSocket(s.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; }); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) bekleyen.get(m.id)?.(m); };
}
const cdp = (method, params = {}, sure = 60000) => new Promise((r, x) => { const id = ++n; const z = setTimeout(() => x(new Error(method + ' zaman aşımı')), sure); bekleyen.set(id, (m) => { clearTimeout(z); m.error ? x(new Error(JSON.stringify(m.error))) : r(m.result); }); ws.send(JSON.stringify({ id, method, params })); });
const js = async (k) => { const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${/const W = /.test(k) ? '' : 'const W = (ms) => new Promise((r) => setTimeout(r, ms));'} ${k} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
const ek = (ad) => writeFileSync(`${cikti}/${ad}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 5e7 }));
const hazir = async () => { for (let i = 0; i < 25; i++) { await bekle(1000); try { if (await js("return document.readyState === 'complete' && document.querySelector('#icerik')?.innerText.length > 40;")) return bekle(1200); } catch { /* */ } } throw new Error('hazır değil'); };
await baglan(); await bekle(2500); await profilYukle(js, 'demo', 'acik'); await js("location.hash = '#/bugun'; setTimeout(() => location.reload(), 60);"); await hazir(); await bekle(12000); sh('adb shell input keyevent 3'); await bekle(6000);
const AYAR = [['360-130', 480, 1.3], ['320-130', 540, 1.3], ['360-150', 480, 1.5], ['360-100', 480, 1], ['360-200', 480, 2]];
const GEZ = ['bugun', 'ogunler', 'vucut', 'daha', 'ilerleme-ozet', 'ilerleme-vucut', 'planim-asamalar', 'planim-bugun', 'porsiyon', 'elle-gir', 'elle-kiloAc', 'elle-suAc', 'yemek-ekle', 'spor', 'mebran-acilis', 'turkiye', 'haftalik-ozet', 'menu-sayfasi', 'hatirlatma', 'ozel-yemek', 'hizli-kalori'];
const kose = "const T = await import('/js/mebraTop.js'); for (let i = 0; i < 80 && (T.T.durum !== 'kose' || T.T.mesgul); i++) await W(100);";
const git = async (rota) => { await js(`location.hash = '#/${rota}'; setTimeout(() => location.reload(), 60);`); await hazir(); await js("document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await W(300);"); };
const yaz = (l) => l.map((s) => `${s.tur} ${s.oge} "${s.yazi}" ${s.olcu}`);
let kotu = 0;
for (const [ad, dpi, yazi] of AYAR) {
  try {
    sh(`adb shell am force-stop ${P}; adb shell wm density ${dpi}; adb shell settings put system font_scale ${yazi}; sleep 2; adb shell monkey -p ${P} -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1`);
    await baglan(); await hazir();
    if (!(await js("return Object.keys((await import('/js/store.js')).store.get().gunler || {}).length;"))) { console.log(ad, 'profil yeniden'); await profilYukle(js, 'demo', 'acik'); }
    await js(buyukGun(12345)); await js(`const { store, anahtar, gun, gunEkle } = await import('/js/store.js'); store.guncelle((s) => { const a = anahtar(), g = gun(a), H = new Date().getHours(), p = [0,0,0,0,0,0,0,40,620,880,310,0,240,920,450,300,0,520,1240,610,180,60,0,0].map((v, i) => (i <= H ? v : 0)), top = p.reduce((x, y) => x + y, 0) || 1; g.adimSaatlik = p.map((v) => Math.round(v / top * 12345)); [5200,8900,7100,9400,6300,10250].forEach((v, i) => { const x = gun(gunEkle(a, i - 6)); x.adim = v; x.adimKaynak = 'hc'; }); }); return 1;`); await git('bugun');
    console.log(ad, JSON.stringify(await js("return { W: innerWidth, H: innerHeight, dpr: devicePixelRatio, yb: getComputedStyle(document.documentElement).getPropertyValue('--yb'), webview: navigator.userAgent.match(/Chrome\\/(\\d+)/)[1] };")));
    await js(kose + " document.querySelector('[data-adim-kutu]').scrollIntoView({ block: 'center' }); await W(1500);"); console.log(ad, 'Mebran', JSON.stringify(await js("const { T } = await import('/js/mebraTop.js'); const t0 = Date.now(); const d0 = T.durum; while (T.durum !== 'kose' && Date.now() - t0 < 20000) await W(200); await W(900); const b = document.querySelector('.mb-top')?.getBoundingClientRect(); return { once: d0, simdi: T.durum, sure: Date.now() - t0, sag: Math.round(innerWidth - b.right), alt: Math.round(innerHeight - b.bottom) };")));
    const s1 = yaz(await js('return ' + tasmaOlc('[data-adim-kutu]'))); ek(`${ad}-bugun`);
    await js("(await import('/js/adimEkran.js')).adimDetayAc(); await W(3500);");
    const s2 = yaz(await js('return ' + tasmaOlc('.sayfa'))); ek(`${ad}-detay`);
    await git('bugun'); await js("(await import('/js/elleGiris.js')).adimAc(); await W(1500);");
    const s3 = yaz(await js('return ' + tasmaOlc('.sayfa'))); ek(`${ad}-elle`);
    kotu += s1.length + s2.length + s3.length; console.log(ad, 'ADIM', JSON.stringify({ bugun: s1, detay: s2, elle: s3 }));
    if (ad === '360-130') for (const y of GEZ) { const [, rota, kod] = [...YERLER, ...EK_YERLER].find((x) => x[0] === y); try { await git(rota); if (kod) await js(kod); await bekle(700); const s = yaz(await js('return ' + TASMA_OLC)); kotu += s.length; console.log(ad, y, s.length ? JSON.stringify(s) : 'temiz'); if (ad === '360-130') ek(`${ad}-${y}`); } catch (e) { console.log(ad, y, 'HATA', e.message.slice(0, 150)); } }
  } catch (e) { kotu++; console.log(ad, 'HATA', e.message.slice(0, 300)); try { ek(`${ad}-hata`); } catch { /* */ } }
}
console.log('TOPLAM', kotu); process.exit(0);
