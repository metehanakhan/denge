#!/usr/bin/env node
// Mebran sohbet ekranının akıcılık ölçümü (118/ekran): kare aralıkları (requestAnimationFrame) ve uzun görevler
// (PerformanceObserver 'longtask', ≥ 50 ms) senaryo boyunca toplanır. Senaryo: açılış, karşılama kartları, iki soru
// (düşünme işareti, kelime akışı, kart girişleri, balonun yükselişi), beğeni, uzun basma menüsü, sohbette ara, yukarı
// kaydırma ve "En alta in". Profil yalnız tools/profiller.mjs'teki yapay "demo".
// UYARI: başsız Chrome yazılımla çizer; kare süreleri gerçek telefondan kötü çıkar. Uzun görev sayısı daha güvenilirdir.
//   node tools/mebra-akicilik.mjs [--tema gece|gun] [--azalt]
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const tema = argv.includes('--tema') ? argv[argv.indexOf('--tema') + 1] : 'gece';
const azalt = argv.includes('--azalt');
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, cdp } = t;
if (azalt) await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await git('/?a=1#/daha'); await bekle(300);
await profilYukle(js, 'demo', tema === 'gece' ? 'koyu' : 'acik');
await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; }); return true;`);
await git('/?a=2#/bugun'); await bekle(1200);
await js(`document.querySelector('.hk-kapat')?.click(); return true;`);

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const sor = (v, n = 5000) => `{ const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(v)}; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); } ${ms(n)}`;
// Ölçer: her karenin süresi ve uzun görevler, adım adım
await js(`window.__olc = { kare: [], uzun: [], adim: 'hazir' };
  let son = performance.now();
  const dongu = (z) => { window.__olc.kare.push([window.__olc.adim, z - son]); son = z; requestAnimationFrame(dongu); };
  requestAnimationFrame(dongu);
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__olc.uzun.push([window.__olc.adim, Math.round(e.duration)]))).observe({ type: 'longtask', buffered: false }); } catch {}
  return true;`);
const adim = async (ad, kod) => { await js(`window.__olc.adim = ${JSON.stringify(ad)}; ${kod} return true;`); };
await adim('açılış + karşılama', `{ const T = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (T.T.durum !== 'kose' || T.T.mesgul); i++) ${ms(100)} await T.sohbetiAc(); } ${ms(1500)}`);
await adim('soru 1 (düşünme, akış, kart)', sor('Kaç kalorim kaldı?'));
await adim('soru 2', sor('Kilom neden durdu?'));
await adim('beğeni', `[...document.querySelectorAll('.mb-ey-iyi')].at(-1).click(); ${ms(900)}`);
await adim('uzun basma menüsü', `{ const p = [...document.querySelectorAll('.mb-o-govde > .mb-metin')].at(-1); const r = p.getBoundingClientRect(); p.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 40, clientY: r.top + 10 })); } ${ms(500)} document.querySelector('.mb-menu-perde')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); ${ms(400)}`);
await adim('sohbette ara', `document.querySelector('[data-diger]').click(); ${ms(400)} [...document.querySelectorAll('.mb-menu-oge')].find((x) => x.textContent.includes('ara'))?.click(); ${ms(400)} { const g = document.querySelector('[data-ara-girdi]'); g.value = 'kcal'; g.dispatchEvent(new Event('input', { bubbles: true })); } ${ms(900)} document.querySelector('[data-ara-onceki]').click(); ${ms(600)} document.querySelector('[data-ara-kapat]').click(); ${ms(300)}`);
await adim('yukarı kaydır + en alta in', `{ const a = document.querySelector('.mb-akis'); a.dispatchEvent(new WheelEvent('wheel')); a.scrollTop = 0; } ${ms(600)} document.querySelector('[data-asagi]').click(); ${ms(900)}`);
const o = await js(`window.__olc.adim = 'bitti'; return window.__olc;`);

const satirlar = [];
const adlar = [...new Set(o.kare.map(([a]) => a))].filter((a) => a !== 'hazir' && a !== 'bitti');
for (const a of adlar) {
  const k = o.kare.filter(([x]) => x === a).map(([, d]) => d).slice(1).sort((x, y) => x - y);
  const p95 = k[Math.floor(k.length * 0.95)] || 0;
  const u = o.uzun.filter(([x]) => x === a).map(([, d]) => d);
  satirlar.push({ adim: a, kare: k.length, 'p50 ms': +(k[Math.floor(k.length / 2)] || 0).toFixed(1), 'p95 ms': +p95.toFixed(1), '>25 ms kare': k.filter((d) => d > 25).length, 'en uzun kare': +(k.at(-1) || 0).toFixed(1), 'uzun görev': u.length, 'en uzun görev ms': u.length ? Math.max(...u) : 0 });
}
console.log(`Mebran akıcılık (${tema}${azalt ? ', hareket azaltılmış' : ''}; başsız Chrome, yazılımla çizim):`);
console.table(satirlar);
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
process.exit(t.hatalar.length ? 1 : 0);
