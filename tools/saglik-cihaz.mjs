#!/usr/bin/env node
// Sanal Android'de gerçek Health Connect: uydurma kayıt yazılır, Kiloa'nın kendi eşitlemesi okur, ekranlar çekilir.
//   node tools/saglik-cihaz.mjs <klasör>   (adb PATH'te, hata ayıklama APK'sı kurulu; .github/workflows/saglik-cihaz.yml)
import { execFileSync as ex } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const C = process.argv[2] || 'cihaz', P = 'io.github.denge.saglik', adb = (...a) => ex('adb', a, { encoding: 'utf8', maxBuffer: 5e7, timeout: 25000, stdio: ['ignore', 'pipe', 'ignore'] }), bekle = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(C, { recursive: true });
const TUR = ['STEPS', 'SLEEP', 'HEART_RATE', 'DISTANCE', 'FLOORS_CLIMBED', 'RESPIRATORY_RATE', 'VO2_MAX', 'ACTIVE_CALORIES_BURNED', 'OXYGEN_SATURATION', 'RESTING_HEART_RATE'];
for (const t of [...TUR, 'EXERCISE', 'WEIGHT', 'HEART_RATE_VARIABILITY', 'BODY_FAT', 'BLOOD_PRESSURE']) for (const y of ['READ', 'WRITE']) try { adb('shell', 'pm', 'grant', P, `android.permission.health.${y}_${t}`); } catch { if (y === 'READ') console.log('izin verilemedi:', t); }
for (const i of ['health.READ_HEALTH_DATA_HISTORY', 'health.READ_HEALTH_DATA_IN_BACKGROUND', 'POST_NOTIFICATIONS', 'ACTIVITY_RECOGNITION']) try { adb('shell', 'pm', 'grant', P, `android.permission.${i}`); } catch { /* yok */ }
adb('shell', 'echo "_ --disable-webgl" > /data/local/tmp/webview-command-line'); adb('shell', 'am', 'set-debug-app', '--persistent', P); // öykünücünün çizim katmanı WebGL'de (Mebran'ın topu) düşüyor
adb('shell', 'monkey', '-p', P, '-c', 'android.intent.category.LAUNCHER', '1'); await bekle(9000);
const cokus = () => { for (const a of [['-b', 'crash'], ['-t', '1500']]) try { console.log(adb('logcat', '-d', ...a).split('\n').filter((l) => a[0] === '-b' ? /signal|Abort|FATAL|Exception|Caused|#0\d|>>>/.test(l) : /denge|FATAL|chromium|webview|Zygote|lmkd|lowmemory|tombstone/i.test(l)).slice(-40).join('\n')); } catch (e) { console.log('günlük yok:', e.message.slice(0, 150)); } };
let pid = ''; for (let i = 0; i < 3 && !pid; i++) { try { pid = adb('shell', 'pidof', P).trim().split(' ')[0]; } catch { cokus(); adb('shell', 'monkey', '-p', P, '-c', 'android.intent.category.LAUNCHER', '1'); await bekle(9000); } }
if (!pid) { console.log('HATA: uygulama açık kalmıyor'); process.exit(1); }
adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
let hedef = null;
for (let i = 0; i < 20 && !hedef; i++) { try { hedef = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).find((t) => t.type === 'page'); } catch { /* daha açılmadı */ } if (!hedef) await bekle(1000); }
const ws = new WebSocket(hedef.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let no = 0; const bekleyen = new Map(), hatalar = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) bekleyen.get(m.id)?.(m); else if (m.method === 'Runtime.exceptionThrown') hatalar.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text); });
const cdp = (method, params = {}) => new Promise((r) => { const id = ++no; bekleyen.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const gunluk = () => adb('logcat', '-d', '-t', '6000').split('\n').filter((l) => /FATAL|AndroidRuntime|HealthConnect|TelefonAdim|Capacitor.*(rror|xception)|lowmemory|Killing.*denge/.test(l)).slice(-60).join('\n');
const bitir = (neden) => { console.log('HATA:', neden); cokus(); try { console.log(gunluk()); } catch (e) { console.log('adb cevap vermiyor:', e.message.slice(0, 200)); } process.exit(1); };
ws.addEventListener('close', () => bitir('sayfa kapandı (uygulama düştü ya da yeniden açıldı)'));
const js = async (k) => { let sure; const m = await Promise.race([cdp('Runtime.evaluate', { expression: `(async () => { ${k} })()`, awaitPromise: true, returnByValue: true }), new Promise(() => { sure = setTimeout(() => bitir('cevap yok: ' + k.slice(0, 120)), 200000); })]); clearTimeout(sure); if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || 'hata'); return m.result?.result?.value; };
const cek = async (ad) => { await bekle(900); writeFileSync(join(C, `${ad}.png`), ex('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 5e7 })); };
await cdp('Runtime.enable');
console.log('WebView:', await js('return navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0] + ", " + innerWidth + " px"'));
await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); store.iceAktar(JSON.stringify(d.demoVeri())); store.guncelle((s) => { s.profil.tema = 'koyu'; s.profil.saat = null; delete s.hc; s.saatKur = { nasil: { huawei: true } }; s.saglikVeri.uyku = []; s.saglikVeri.nabiz = []; for (const g of Object.values(s.gunler)) { g.adim = 0; delete g.adimKaynak; } }); await new Promise((r) => setTimeout(r, 800));`);
await cdp('Page.enable'); await cdp('Page.reload'); await bekle(7000);
console.log('Adım sayacı:', JSON.stringify(await js(`return Capacitor.Plugins.TelefonAdim.durum()`)));
// Uydurma kayıtlar (son iki gün); eklentinin yazamadığı tür olursa adıyla yazılır
const yazilan = await js(`const H = Capacitor.Plugins.Health, g = (n, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, m, 0, 0); return d; }, simdi = Date.now(), son = {};
  const yaz = async (dataType, value, b, e, ek = {}) => { if (+e > simdi) return; try { await H.saveSample({ dataType, value, startDate: b.toISOString(), endDate: e.toISOString(), ...ek }); son[dataType] = 'yazıldı'; } catch (x) { son[dataType] ??= String(x.message || x).slice(0, 120); } };
  for (const n of [1, 2]) { await yaz('steps', 3200 + n * 100, g(n, 9), g(n, 10)); await yaz('steps', 2100, g(n, 17), g(n, 18)); await yaz('heartRate', 62, g(n, 8), g(n, 8, 1)); await yaz('heartRate', 118, g(n, 17, 30), g(n, 17, 31)); await yaz('distance', 2300, g(n, 9), g(n, 10)); await yaz('flightsClimbed', 6, g(n, 9), g(n, 10)); await yaz('calories', 180, g(n, 9), g(n, 10)); await yaz('respiratoryRate', 14, g(n, 4), g(n, 4, 1)); await yaz('oxygenSaturation', 96, g(n, 4), g(n, 4, 1)); await yaz('restingHeartRate', 61, g(n, 7), g(n, 7, 1)); await yaz('vo2Max', 38, g(n, 9), g(n, 9, 1)); await yaz('sleep', 420, g(n, 0), g(n, 7), { sleepState: 'asleep' }); }
  return son;`);
console.log('Yazılan:', JSON.stringify(yazilan));
console.log('İzin:', JSON.stringify(await js(`const b = await import('/js/saglikbag.js'); return await Capacitor.Plugins.Health.checkAuthorization({ read: b.HC_OKU.map((x) => x.tur), write: [], requestHistoryAccess: true })`)));
// Kiloa kendi yazdığını geri okumaz; denemede yazan da Kiloa olduğu için okunan kayıtlara saatin uygulama adı verilir
await js(`const P = Capacitor.Plugins.Health, ad = (l) => (l || []).map((x) => ({ ...x, sourceId: 'com.huawei.health', sourceName: 'Huawei Health' })), sar = new Proxy(P, { get: (h, k) => k === 'readSamples' ? async (o) => { const r = await h.readSamples(o); return { ...r, samples: ad(r.samples) }; } : k === 'queryWorkouts' ? async (o) => { const r = await h.queryWorkouts(o); return { ...r, workouts: ad(r.workouts) }; } : typeof h[k] === 'function' ? (...a) => h[k](...a) : h[k] });
  try { Capacitor.Plugins.Health = sar; } catch { /* salt okunur */ } if (Capacitor.Plugins.Health !== sar) Capacitor.Plugins = new Proxy(Capacitor.Plugins, { get: (h, k) => (k === 'Health' ? sar : h[k]) }); return Capacitor.Plugins.Health === sar;`).then((x) => console.log('Kaynak adı verildi:', x));
const sonuc = await js(`const b = await import('/js/saglikbag.js'), { store } = await import('/js/store.js'); const r = await b.hcBaglan({ turler: { oku: b.HC_OKU.map((x) => x.id) } }); await new Promise((r) => setTimeout(r, 3500)); await b.hcSenkron().catch((e) => { throw new Error('eşitleme: ' + e.message); });
  const s = store.get(), D = await import('/js/saatDurum.js'), M = await import('/js/saatMarka.js'); return { r, izin: s.hc?.izin, gelen: s.hc?.gelen, hata: s.hc?.hata, adim: Object.fromEntries(Object.entries(s.gunler).filter(([, g]) => g.adim).map(([t, g]) => [t, [g.adim, g.adimYer, g.adimKaynakAd]])), gunluk: s.hcGunluk, gosterge: s.hcGosterge, uyku: s.saglikVeri.uyku, nabiz: s.saglikVeri.nabiz, durum: D.saatDurum(s, M.marka('huawei')).baslik };`);
console.log('Sonuç:', JSON.stringify(sonuc, null, 1));
console.log('Telefonun saysın:', JSON.stringify(await js(`const T = await import('/js/telefonAdim.js'); const r = await T.telBaslat(); const o = await Capacitor.Plugins.TelefonAdim.oku({ gun: 2 }).catch((e) => String(e.message)); T.telKapat(); return { r, o };`)));
const git = async (h, k = '') => { await js(`location.hash = ${JSON.stringify(h)}; await new Promise((r) => setTimeout(r, 1200)); ${k}`); };
await git('#/bugun'); await cek('bugun');
await git('#/bugun', `document.querySelector('.sp-kisa')?.scrollIntoView({ block: 'center' });`); await cek('bugun-kisayol');
await js(`document.querySelector('.sp-kisa').click(); await new Promise((r) => setTimeout(r, 1500));`); await cek('saglik');
await js(`scrollTo(0, 620);`); await cek('saglik-2');
for (const t of ['uyku', 'kalp', 'tansiyon']) { await js(`(await import('/js/saglikEkran.js')).saglikAc('${t}'); await new Promise((r) => setTimeout(r, 900));`); await cek(t); await js(`history.back(); await new Promise((r) => setTimeout(r, 700));`); }
await js(`(await import('/js/saatEkran.js')).saatBaglaAc(); await new Promise((r) => setTimeout(r, 900));`); await cek('saat');
const tasan = await js(`return document.documentElement.scrollWidth > innerWidth + 1`);
console.log('Konsol hatası:', JSON.stringify([...new Set(hatalar)])); const cokme = adb('logcat', '-d', '-t', '6000').split('\n').filter((l) => /FATAL EXCEPTION/.test(l)); console.log('Çökme:', cokme.length ? gunluk() : 'yok');
const olmaz = [!sonuc.r?.ok && 'bağlanmadı', !Object.keys(sonuc.adim).length && 'adım gelmedi', hatalar.length && 'konsol hatası', cokme.length && 'çökme', tasan && 'yatay taşma'].filter(Boolean);
if (olmaz.length) { console.log('HATA:', olmaz.join(', ')); process.exit(1); }
process.exit(0);
// deneme: izin sayfası düzeltmesi sonrası
// deneme: kart genişliği
