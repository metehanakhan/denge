#!/usr/bin/env node
// Mebran'ın yedi gelişi ve üç dönüşü (js/mebraGelis.js) sanal saatle kare kare: her karede top ekranın içinde mi, küre
// yuvarlak mı, sayı ne kadar örtülüyor ölçülür; şeritler yazılır.
//   CHROME=/yol node tools/mebran-gelis-cekim.mjs denetim <çıktı klasörü> <en> <yer: sol | sag | ust> [biçim,biçim]
//   CHROME=/yol node tools/mebran-gelis-cekim.mjs video <çıktı klasörü> [ilk,son biçim no]   → kareler (50 fps)
//   CHROME=/yol node tools/mebran-gelis-cekim.mjs gercek <çıktı klasörü>                    → işlemci 4 kat yavaş
// yer: sol = Bugün adım kartı (sol sütun), sag = su kartı, ust = adım kartı ekranın üstünde.
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const [, , IS = 'denetim', CIK = '/tmp/mebran-gelis', P1 = '', P2 = 'sol', P3 = ''] = process.argv;
await mkdir(CIK, { recursive: true });
const W = IS === 'denetim' ? Number(P1 || 412) : 412, H = W === 360 ? 740 : 915, ADIM = 20;
const t = await tarayiciAc({ genislik: W, yukseklik: H, olcek: IS === 'video' ? 2 : 1 });
const { js, git, cdp } = t;
const KONU = P2 === 'sag' ? 'su' : 'adim', KART = `.kutu-${KONU}`, YER = '.kutu-bas > span', SAYI = '.kutu-deger';
let hata = 0;
const say = (ad, kosul, ek) => { if (!kosul) hata++; console.log(`  ${kosul ? '✓' : '✗'} ${ad}${kosul ? '' : ' ' + JSON.stringify(ek)}`); };

await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'prefers-color-scheme', value: 'dark' }] });
await git('/?a=1#/daha'); await profilYukle(js, 'demo', 'koyu');
await js(`const { store, anahtar } = await import('/js/store.js'); const A = await import('/js/mebraAnlar.js'); store.sessiz((s) => { for (let i = 0; i < 40; i++) { const k = A.kutlamaBekleyen(s, anahtar(), 't'); if (!k) break; A.anlarKayit(s, A.kutlamaKaydi(k, 't')); } }); return 1`);
await git('/?a=2#/bugun');
await js(`const M = window.M = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (M.T.durum !== 'kose' || M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); M.T.mesgul = true; for (let i = 0; i < 80 && M.oynuyor(); i++) await new Promise((r) => setTimeout(r, 100));
  document.querySelector('.hk-kapat')?.click(); window.A = await import('/js/mebraAnlat.js'); await import('/js/mebraAnlatKonu.js'); await import('/js/ortak.js');
  const G = window.G = await import('/js/mebraGelis.js'); const g0 = { ...G.GELISLER }, d0 = { ...G.DONUSLER };
  window.__sec = (g, d) => { for (const k in g0) G.GELISLER[k] = !g || k === g ? (o) => { window.__uygun = !!G.planlar(o, { [k]: g0[k] })[k]; return g0[k](o); } : () => null; for (const k in d0) G.DONUSLER[k] = !d || k === d ? d0[k] : () => null; };
  document.querySelector('${KART} ${YER}').insertAdjacentHTML('afterend', A.anlatDugmesi('${KONU}'));
  document.head.insertAdjacentHTML('beforeend', '<style>.mb-anlat-d:focus-visible { outline: none !important; }</style>');
  await new Promise((r) => setTimeout(r, 400)); return 1`);
const kaydir = async (yer) => { await js(`const k = document.querySelector('${KART}').getBoundingClientRect(); document.body.style.minHeight = '3000px'; scrollTo(0, scrollY + (${yer === 'ust' ? `k.top - 84` : '0'})); return 1`); await bekle(500); };

// Sanal saat: zamanlayıcılar, performance.now ve bütün animasyonlar elle ilerletilir
const saatKur = () => js(`
  const S = window.__S = { t: 0, q: [], n: 1e6, g: new Map(), son: new WeakSet() }; const p0 = performance.now();
  const gct = window.clearTimeout.bind(window), gci = window.clearInterval.bind(window);
  performance.now = () => p0 + S.t;
  window.setTimeout = (f, ms = 0, ...a) => { const id = ++S.n; S.q.push({ id, t: S.t + Math.max(0, +ms || 0), f, a }); return id; };
  window.setInterval = (f, ms) => { const id = ++S.n; S.q.push({ id, t: S.t + ms, f, a: [], her: ms }); return id; };
  window.clearTimeout = window.clearInterval = (id) => { if (id > 1e6) S.q = S.q.filter((x) => x.id !== id); else { gct(id); gci(id); } };
  window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 16); window.cancelAnimationFrame = window.clearTimeout;
  const tara = () => { for (const a of document.getAnimations()) if (!S.g.has(a) && !S.son.has(a)) { S.g.set(a, S.t); try { a.pause(); a.currentTime = 0; } catch {} } };
  for (const a of document.getAnimations()) { if (a.playState === 'finished') { S.son.add(a); continue; } S.g.set(a, S.t - (Number(a.currentTime) || 0)); a.pause(); }
  const eski = Element.prototype.animate; Element.prototype.animate = function (...x) { const a = eski.apply(this, x); S.g.set(a, S.t); a.pause(); a.currentTime = 0; return a; };
  const nefes = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  S.ilerle = async (ms) => { const son = S.t + ms; while (S.t < son) { S.t = Math.min(son, S.t + 10); tara();
    for (const [a, b] of S.g) { if (a.playState === 'idle') { S.g.delete(a); continue; } const u = Number(a.effect?.getComputedTiming().endTime ?? 0), c = S.t - b; if (c >= u) { try { a.finish(); } catch {} S.g.delete(a); S.son.add(a); } else a.currentTime = c; }
    await nefes(); await nefes();
    for (;;) { S.q.sort((x, y) => x.t - y.t); if (!S.q.length || S.q[0].t > S.t) break; const x = S.q.shift(); if (x.her) S.q.push({ ...x, t: x.t + x.her }); try { x.f(...x.a); } catch (e) { console.error(e); } await nefes(); } await nefes(); await nefes(); } tara(); };
  return 1`);
const ilerle = (ms) => js(`await __S.ilerle(${ms}); return 1`);
const cek = async (yol) => { const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 93 }); await writeFile(yol, Buffer.from(data, 'base64')); };
const olc = () => js(`const r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
  return { kure: r('.mb-top .mb-kure'), hale: r('.mb-top .mb-hale'), sayi: r('${KART} ${SAYI}'), balon: r('.mb-anlat.gor .mb-anlat-balon'), op: +getComputedStyle(document.querySelector('.mb-anlat.gor .mb-anlat-balon') || document.body).opacity, durum: M.T.durum, perde: document.querySelector('.mb-top').style.clipPath, W: innerWidth, H: innerHeight }`);
const kes = (a, b) => (a && b ? Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)) : 0);

try {
  if (IS === 'denetim') {
    await kaydir(P2); await saatKur(); await js('M.T.mesgul = false; return 1');
    const o = await js(`const r = document.querySelector('${KART}').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }`);
    console.log(`${W} px, ${P2}, kart ${JSON.stringify(o)}`);
    const adlar = (P3 || 'yay,zipla,yuvarlan,sekiz,kenar,suzul,belir').split(','), donus = ['yay', 'zipla', 'suzul'];
    let yok = false; const izler = {};
    for (const [i, ad] of adlar.entries()) for (const evre of ['gelis', 'donus']) {
      if (evre === 'gelis') yok = false; else if (yok) continue;
      const dn = donus[i % 3], isim = evre === 'gelis' ? ad : `donus-${dn}`;
      if (evre === 'gelis') await js(`__sec('${ad}', '${dn}'); document.querySelector('${KART} [data-anlat]').click(); return 1`);
      else await js(`document.querySelector('[data-anlat-tamam]').click(); return 1`);
      const l = [], sure = evre === 'gelis' ? 1060 : 660, dosya = [];
      for (let z = 0; z <= sure; z += ADIM) { const d = join(CIK, `k-${String(dosya.length).padStart(3, '0')}.jpg`); await cek(d); dosya.push(d); l.push({ z, ...(await olc()) }); await ilerle(ADIM); }
      const disari = l.filter((k) => k.kure.l < -0.5 || k.kure.t < -0.5 || k.kure.r > k.W + 0.5 || k.kure.b > k.H + 0.5 || k.hale.l < -4 || k.hale.r > k.W + 4 || k.hale.t < -4);
      const oran = l.filter((k) => k.kure.r - k.kure.l > 4).map((k) => (k.kure.r - k.kure.l) / (k.kure.b - k.kure.t)), ez = Math.max(...oran.map((x) => Math.abs(x - 1)));
      const ortu = l.filter((k) => kes(k.kure, k.sayi) > 60 && !k.perde).length * ADIM, cak = Math.max(...l.map((k) => (k.op > 0.3 ? kes(k.kure, k.balon) : 0)));
      const yol = l.slice(1).map((k, j) => Math.hypot(k.kure.l - l[j].kure.l, k.kure.t - l[j].kure.t)), bas = l.find((k) => k.balon)?.z;
      const son = l.at(-1);
      if (evre === 'gelis' && !(await js('return window.__uygun'))) { console.log(`  - ${ad}: bu yerde elendi`); yok = true; await js(`A.anlatKapat(); return 1`); await ilerle(1200); continue; }
      izler[isim + (evre === 'donus' ? '-' + ad : '')] = l.map((k) => [(k.kure.l + k.kure.r) / 2, (k.kure.t + k.kure.b) / 2, k.kure.r - k.kure.l]);
      say(`${isim}: ekranda, en çok yassılık %${(ez * 100).toFixed(0)}, sayının üstünde ${ortu} ms, balonla örtüşme ${cak.toFixed(0)} px², balon ${bas} ms, en hızlı ${Math.max(...yol).toFixed(0)} px/20 ms`, !disari.length && ez < 0.175 && son.durum === (evre === 'gelis' ? 'anlat' : 'kose') && kes(son.kure, son.sayi) < 1, { disari: disari.slice(0, 2), son });
      // Şerit: eşit aralıklı 12 kare
      const n = evre === 'gelis' ? 12 : 8, sec = Array.from({ length: n }, (_, j) => dosya[Math.round((j / (n - 1)) * ((evre === 'gelis' ? 960 : 600) / ADIM))]);
      execFileSync('ffmpeg', ['-y', '-v', 'error', ...sec.flatMap((d) => ['-i', d]), '-filter_complex', `${sec.map((_, j) => `[${j}]scale=260:-2[a${j}]`).join(';')};${sec.map((_, j) => `[a${j}]`).join('')}hstack=inputs=${n}`, '-q:v', '3', join(CIK, `${W}-${P2}-${isim}${evre === 'donus' ? '-' + ad : ''}.jpg`)]);
      await ilerle(500);
    }
    await writeFile(join(CIK, `${W}-${P2}-izler.json`), JSON.stringify(izler));
  }
  if (IS === 'video') {
    await saatKur(); await js('M.T.mesgul = false; return 1');
    await js(`document.body.insertAdjacentHTML('beforeend', '<div id="v-ad" style="position:fixed;left:0;right:0;bottom:92px;z-index:200;display:flex;justify-content:center;pointer-events:none"><b style="font:650 17px Onest,sans-serif;color:#F2F4F8;background:rgb(10 16 30 / .88);border:1px solid rgb(255 255 255 / .16);padding:9px 18px;border-radius:99px"></b></div>'); return 1`);
    const sira = Object.entries(await js('return G.GELIS_AD')), donus = ['yay', 'zipla', 'suzul'], [i0, i1] = (P1 || '0,7').split(',').map(Number);
    // Bir biçim: 260 ms ad, geliş, balon 1 sn açık, dönüş 600 ms. Yedisi 20 sn'nin altında
    for (let i = i0; i < i1; i++) {
      const [ad, isim] = sira[i]; let n = 0;
      const kare = async (ms) => { for (let z = 0; z < ms; z += ADIM) { await cek(join(CIK, `${i}-${String(n++).padStart(4, '0')}.jpg`)); await ilerle(ADIM); } };
      await js(`document.querySelector('#v-ad b').textContent = ${JSON.stringify(`${i + 1}. ${isim}`)}; __sec('${ad}', '${donus[i % 3]}'); return 1`);
      await kare(260);
      await js(`document.querySelector('${KART} [data-anlat]').click(); return 1`);
      const plan = { yay: 900, zipla: 920, yuvarlan: 930, sekiz: 950, kenar: 930, suzul: 950, belir: 760 }[ad];
      await kare(plan + 1000 - 20);
      await js(`document.querySelector('[data-anlat-tamam]').click(); return 1`);
      await kare(620);
      console.log(ad, n, 'kare', await js('return M.T.durum'));
    }
  }
  if (IS === 'gercek') {
    await js('M.T.mesgul = false; return 1');
    await cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
    for (const [i, ad] of Object.keys(await js('return G.GELIS_AD')).entries()) {
      const o = await js(`__sec('${ad}', '${['yay', 'zipla', 'suzul'][i % 3]}'); const l = []; let ac = 1, son = performance.now(); const f = (z) => { l.push(z - son); son = z; ac && requestAnimationFrame(f); }; requestAnimationFrame(f);
        const t0 = performance.now(); document.querySelector('${KART} [data-anlat]').click(); let bal = 0; while (performance.now() - t0 < 1500) { if (!bal && document.querySelector('.mb-anlat.gor')) bal = performance.now() - t0; await new Promise((r) => setTimeout(r, 8)); }
        ac = 0; const d = M.T.durum; document.querySelector('[data-anlat-tamam]').click(); await new Promise((r) => setTimeout(r, 1100)); const s = l.slice(1).sort((a, b) => a - b);
        return { d, bal: Math.round(bal), kare: s.length, orta: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), enUzun: +s.at(-1).toFixed(1), son: M.T.durum, perde: document.querySelector('.mb-top').style.clipPath }`);
      say(`${ad}: ${JSON.stringify(o)}`, o.d === 'anlat' && o.son === 'kose' && !o.perde, o);
    }
    // Yolda kesme: her gelişin üç ayrı anında kapat, yeniden bas, ekran değiştir
    for (const ad of Object.keys(await js('return G.GELIS_AD'))) for (const ms of [150, 420, 700]) {
      const o = await js(`__sec('${ad}'); const s = (x) => new Promise((r) => setTimeout(r, x)), d = document.querySelector('${KART} [data-anlat]'); d.click(); await s(${ms}); ${ms === 420 ? 'd.click(); await s(1700); const ara = M.T.durum; A.anlatKapat();' : 'const ara = "anlat"; A.anlatKapat();'} await s(1300);
        const k = M.konumu(), e = M.kose(), top = document.querySelector('.mb-top'), kap = top.firstElementChild; return { ara, durum: M.T.durum, fark: Math.hypot(k.x - e.x, k.y - e.y), s: k.s, clip: top.style.clipPath, op: getComputedStyle(kap).opacity, kt: getComputedStyle(kap).transform, balon: document.querySelectorAll('.mb-anlat').length }`);
      say(`${ad} ${ms} ms'de kesildi`, o.ara === 'anlat' && o.durum === 'kose' && o.fark < 1.5 && o.s === 1 && !o.clip && +o.op === 1 && o.kt === 'none' && !o.balon, o);
    }
  }
  const cid = t.hatalar.filter((x) => !/404|favicon/.test(x)); say('konsol temiz', !cid.length, cid.slice(0, 3));
} finally { await t.kapat(); }
console.log(hata ? `${hata} sorun` : 'Tamam'); process.exit(hata ? 1 : 0);
