// 1.20.5 kurulu telefona 1.20.6: kayıtlar durur mu, ana ekranlar açılır mı. PAKET ortamdan; e.apk eski, d.apk yeni
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
setInterval(() => {}, 1e6); // düğüm, yanıt beklerken kapanmasın
import { profilYukle } from './profiller.mjs';
const cikti = process.argv[2], sh = (k) => execSync(k, { encoding: 'utf8' }), bekle = (ms) => new Promise((r) => setTimeout(r, ms)), PAKET = process.env.PAKET;
let ws, n = 0; const bekleyen = new Map(), hatalar = [];
const baglan = async () => {
  let s; for (let i = 0; i < 90 && !s; i++) { await bekle(1000); try { const pid = sh(`adb shell pidof ${PAKET}`).trim(); sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`); s = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((x) => x.type === 'page'); } catch { /* açılmadı */ } }
  if (!s) throw new Error('WebView bulunamadı');
  ws = new WebSocket(s.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) return bekleyen.get(m.id)?.(m); if (m.method === 'Runtime.exceptionThrown') hatalar.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') hatalar.push(m.params.args.map((a) => a.value ?? a.description).join(' ')); };
  await cdp('Runtime.enable'); await bekle(4000);
};
const cdp = (method, params = {}, sure = 60000) => new Promise((r, x) => { const id = ++n; bekleyen.set(id, (m) => (m.error ? x(new Error(JSON.stringify(m.error))) : r(m.result))); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => x(new Error(method + ' zaman aşımı')), sure); });
const js = async (kod, sure) => { const r = await cdp('Runtime.evaluate', { expression: `(async () => { const W = (ms) => new Promise((r) => setTimeout(r, ms)); ${kod} })()`, awaitPromise: true, returnByValue: true }, sure); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
let kotu = 0; const t0 = Date.now(), sina = (ad, iyi, ek = '') => { if (!iyi) kotu++; console.log(iyi ? '✓' : '✗', `[${Math.round((Date.now() - t0) / 1000)} sn]`, ad, typeof ek === 'string' ? ek : JSON.stringify(ek).slice(0, 600)); };
const ek = async (ad) => { try { await js('for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);', 30000); } catch { /* yavaş */ } await bekle(400); writeFileSync(`${cikti}/${ad}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 5e7 })); };
const ac = async () => { sh(`adb shell monkey -p ${PAKET} -c android.intent.category.LAUNCHER 1`); await baglan(); };
const dok = "const { store } = await import('/js/store.js'); return JSON.parse(JSON.stringify(store.get()));";
await baglan(); sina('eski sürüm açık', (await js("return (await import('/js/surum.js')).SURUM;")) === '1.20.5');
await profilYukle(js, 'demo', 'koyu');
await js("const { store, anahtar, gun } = await import('/js/store.js'); const Y = await import('/js/turkiyeTur.js'); store.guncelle((s) => { const a = anahtar(); s.gorulenSurum = '1.20.5'; gun(a).adim = 4200; const bas = Object.keys(s.gunler).sort()[0]; s.turTanitim = 4; Y.basla(s, 34, bas); Y.isle(s, a); s.turkiye.varis = null; s.turkiye.haber = null; Y.goruldu(s); }); await W(2500);");
// menüden çıkan (kimliği saklı) yemek hem favoride hem dünün öğününde durmalı
await js("const { store } = await import('/js/store.js'); store.guncelle((s) => { s.favori = [...new Set([...(s.favori || []), 'ekmek-kadayifi', 'tavuk-gogsu-cig'])]; }); await W(1500);");
const once = await js(dok), anahtarlar = await js('return Object.keys(localStorage).sort();'); await ek('g1-eski');
ws.close(); sh(`adb shell am force-stop ${PAKET}`); console.log(sh('adb install -r -g d.apk').trim()); sh(`adb shell appops set ${PAKET} SCHEDULE_EXACT_ALARM allow`);
await ac(); await bekle(6000); await ek('g2-yeni-ilk'); const sonra = await js(dok);
sina('yeni sürüm açıldı', (await js("return (await import('/js/surum.js')).SURUM;")) === '1.20.6');
const fark = []; const gez = (a, b, yol) => { if (a && typeof a === 'object') { for (const k of Object.keys(a)) gez(a[k], b?.[k], `${yol}.${k}`); } else if (a !== b) fark.push(`${yol}: ${JSON.stringify(a)} > ${JSON.stringify(b)}`); }; gez(once, sonra, 's');
const izinli = /^s\.(gorulenSurum|sonOtoYedek|mebra|tur(?![a-zA-Z])|sonAcilis|bildirim)/; // tur kaydı da aynen durmalı
sina('kayıtlar aynen duruyor', !fark.some((f) => !izinli.test(f)), fark.filter((f) => !izinli.test(f)).slice(0, 12)); console.log('  değişen (beklenen türden)', fark.filter((f) => izinli.test(f)).length, fark.filter((f) => izinli.test(f)).slice(0, 8));
sina('yerel anahtarlar duruyor', (await js('return Object.keys(localStorage).sort();')).length >= anahtarlar.length - 1);
sina('tur kaydı duruyor', JSON.stringify(once.turkiye.damga) === JSON.stringify(sonra.turkiye.damga) && once.turkiye.yol.il === sonra.turkiye.yol.il, { il: sonra.turkiye?.yol?.il, damga: Object.keys(sonra.turkiye?.damga || {}).length });
sina('menüden çıkan yemek açılıyor', await js("const F = await import('/js/foods.js'); const { store } = await import('/js/store.js'); return ['ekmek-kadayifi', 'tavuk-gogsu-cig'].every((i) => F.kayitBul(i)?.k > 0 && store.get().favori.includes(i));"));
sina('gün sayısı', Object.keys(sonra.gunler).length >= Object.keys(once.gunler).length, `${Object.keys(once.gunler).length} > ${Object.keys(sonra.gunler).length}`);
await js("document.querySelector('.ny-eylem .dugme')?.click(); await W(1500); for (const b of document.querySelectorAll('.sayfa [data-kapat], .hk-kapat')) b.click(); await W(800);");
for (const r of ['bugun', 'ogunler', 'ilerleme', 'vucut', 'vucut?bolum=beden', 'vucut?bolum=saglik', 'daha']) { await js(`location.hash = '#/${r}'; await W(3500);`); const u = await js("return document.querySelector('#icerik')?.innerText.length || 0;"); sina(`ekran ${r}`, u > 40, String(u)); await ek('g3-' + r.replace(/\W+/g, '-')); }
sina('konsol hatası yok', !hatalar.length, [...new Set(hatalar)].slice(0, 6));
console.log(kotu ? `SONUC ${kotu} sorun` : 'SONUC temiz'); process.exit(kotu ? 1 : 0);
