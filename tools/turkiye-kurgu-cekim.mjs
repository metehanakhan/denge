#!/usr/bin/env node
// Türkiye turunun ekranları: başlangıç, yol, yol ayrımı, varış, başka ile geçiş, bitiş, pasaport; iki tema, küçük telefon, büyük yazı.
//   node tools/turkiye-kurgu-cekim.mjs [--boy=412x915,360x640] [--tema=acik,koyu] [--yazi=1] [--sec=ad,ad]
//   node tools/turkiye-kurgu-cekim.mjs --video=k|e  → haritada yürüyüş, durma, kazık çakma (kare kare, ekran saati elle ilerler)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const arg = (ad, y) => process.argv.find((x) => x.startsWith(`--${ad}=`))?.slice(ad.length + 3) ?? y;
const K0 = join(KOK, 'docs', 'tasarim', 'onay', 'turkiye-harita', 'kurgu'); await mkdir(K0, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), { js, git, boyut, cdp } = t;
const cek = async (ad, tam = false) => writeFile(join(K0, `${ad}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86, captureBeyondViewport: tam })).data, 'base64'));
const ORTAK = `const { store, anahtar, gunEkle } = await import('/js/store.js'), Z = await import('/js/turkiyeTur.js'), E = await import('/js/turkiyeEkran.js'), b = anahtar();
  const bos = (s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; }; const gun = (s, i) => (s.gunler[gunEkle(b, i)] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
  const yuru = (s, il, l, sec) => { bos(s); const n = l.length - 1; Z.basla(s, il, gunEkle(b, -n)); l.forEach((a, i) => { const g = gunEkle(b, i - n); gun(s, i - n).adim = a; Z.isle(s, g); sec?.(s, i, g); }); };
  const gor = (s) => { Z.goruldu(s); s.turkiye.varis = null; s.turkiye.yeni = []; }; const bitir = (s) => { yuru(s, 34, [9000]); const T = s.turkiye, { IL } = await0; for (const p of Object.keys(IL)) { T.damga[p] ??= gunEkle(b, -((p * 7) % 300) - 1); } T.iz = [[34, Number(35)]]; T.yol = { il: 35, hedef: 0, uz: 0, km: 0, yer: [], t: b }; T.bitti = b; T.top = [9450, 13400000]; T.varis = { k: 35, t: b, son: 1 }; };
  const await0 = await import('/js/turkiyeIller.js'), await0b = await import('/js/turkiyeGeziYer.js'); const d = (x) => document.querySelector(x), bekle = (ms) => new Promise((r) => setTimeout(r, ms));`;
const BIT = (c) => `store.guncelle((s) => { s.profil.cinsiyet = '${c}'; bitir(s); s.turkiye.t0 = gunEkle(b, -912); for (const p of Object.values(await0b.GEZI_IL)) for (const y of p.yerler) s.turkiye.gezi[y] = b; s.turkiye.varis = null; s.rozetler = { ...s.rozetler, 'tur-81': b }; });`;
const SAHNE = {
  'poster-ekran': `${BIT('e')} await E.turkiyeAc(); await bekle(2600); d('[data-bolgeler]').click(); await bekle(1500);`,
  'poster-ekran2': `${BIT('e')} await E.turkiyeAc(); await bekle(2600);`,
  madalya: `${BIT('e')} await (await import('/js/turkiyeKutlama.js')).madalyaAc(); await bekle(900);`,
  'kart-buyuk': `${BIT('k')} store.guncelle((s) => { s.turkiye.top = [128450, 187654321]; s.turkiye.ozet && (s.turkiye.ozet[0] = 187654321, s.turkiye.ozet[1] = 128450); }); await (await import('/js/turkiyeKutlama.js')).madalyaAc(); await bekle(700); d('.mdl [data-paylas]').click(); await bekle(600); d('[data-boy=gonderi]').click(); await bekle(2200);`,
  'madalya-arka': `${BIT('e')} await (await import('/js/turkiyeKutlama.js')).madalyaAc(); await bekle(900); d('.mdl-cevir').click(); await bekle(1200);`,
...Object.fromEntries(['k', 'e'].flatMap((c) => [['kart-' + c, `${BIT(c)} const m = await import('/js/turkiyeKutlama.js'), { bitisOzeti } = await import('/js/turkiyeTur.js'); const u = await Promise.all(['hikaye', 'gonderi'].map(async (b) => URL.createObjectURL(await m.kartGorseli(bitisOzeti(store.get()), b)))); document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;z-index:9999;background:#222"><img style="position:absolute;left:0;top:0;width:206px" src="' + u[0] + '"><img style="position:absolute;left:206px;top:0;width:206px" src="' + u[1] + '"></div>'); await bekle(900);`], ['kart-onizleme-' + c, `${BIT(c)} await (await import('/js/turkiyeKutlama.js')).madalyaAc(); await bekle(700); d('.mdl [data-paylas]').click(); await bekle(2600);`]])),
  'rozet-gizli': `(await import('/js/rozet.js')).rozetlerAc(); await bekle(900); d('.rozet-gizli').scrollIntoView({ block: 'center' }); await bekle(500);`,
  'rozet-kazanildi': `${BIT('k')} (await import('/js/rozet.js')).rozetlerAc(); await bekle(900); d('[data-rozet="tur-81"]').scrollIntoView({ block: 'center' }); await bekle(500);`,
  'pasaport-madalya': `${BIT('k')} await E.turkiyeAc(); await bekle(1500); d('[data-pasaport]').click(); await bekle(3000); d('[data-madalya]').scrollIntoView({ block: 'center' }); await bekle(600);`,
  'ilk-acilis': `store.guncelle((s) => { bos(s); delete s.turkiye; delete s.turTanitim; }); await E.turkiyeAc(); await bekle(1800);`,
  'ilk-acilis-yarim': `store.guncelle((s) => { bos(s); delete s.turkiye; delete s.turTanitim; }); await E.turkiyeAc(); await bekle(700); d('[data-ileri]').click(); await bekle(300); d('[data-ileri]').click(); await bekle(300); history.back(); await bekle(900); await E.turkiyeAc(); await bekle(1500);`,
  'ilk-acilis-secim': `store.guncelle((s) => { bos(s); delete s.turkiye; delete s.turTanitim; }); await E.turkiyeAc(); await bekle(700); d('[data-gec]').click(); await bekle(1500);`,
  'kutlama-kendi': `store.guncelle((s) => { s.profil.cinsiyet = 'k'; bitir(s); }); await E.turkiyeAc(); await bekle(5600);`,
  'tanitim-k0': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'k'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 0, bagla: () => {} }); await bekle(1500);`,
  'tanitim-k1': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'k'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 1 }); await bekle(1500);`,
  'tanitim-k2': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'k'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 2 }); await bekle(1500);`,
  'tanitim-k3': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'k'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 3 }); await bekle(1500);`,
  'tanitim-e0': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'e'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 0, bagla: () => {} }); await bekle(1500);`,
  'tanitim-e1': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'e'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 1 }); await bekle(1500);`,
  'tanitim-e2': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'e'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 2 }); await bekle(1500);`,
  'tanitim-e3': `store.guncelle((s) => { bos(s); s.profil.cinsiyet = 'e'; }); const st = await import('/js/katman.js'); await st.stilEkle('turkiye'); await st.stilEkle('turkiyeGezinti'); (await import('/js/turkiyeTanitim.js')).tanitimAc({ sayfa: 3 }); await bekle(1500);`,
  'tabela-dogu': `store.guncelle((s) => { bos(s); Z.basla(s, 50, b); const T = s.turkiye; T.iz = [[63, 27, 46, 38, 50]]; for (const p of [63, 27, 46, 38, 50]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); }); await E.turkiyeAc();`,
  'tabela-bati': `store.guncelle((s) => { bos(s); Z.basla(s, 26, b); const T = s.turkiye; T.iz = [[35, 45, 43, 3, 26]]; for (const p of [35, 45, 43, 3, 26]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); }); await E.turkiyeAc();`,
  'tabela-yalova': `store.guncelle((s) => { bos(s); Z.basla(s, 77, b); const T = s.turkiye; T.iz = [[34, 41, 54, 11, 16, 77]]; for (const p of [34, 41, 54, 11, 16, 77]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); }); await E.turkiyeAc();`,
  'tabela-kilis': `store.guncelle((s) => { bos(s); Z.basla(s, 79, b); const T = s.turkiye; T.iz = [[1, 80, 31, 46, 27, 79]]; for (const p of [1, 80, 31, 46, 27, 79]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); }); await E.turkiyeAc();`,
  'tabela-bartin': `store.guncelle((s) => { bos(s); Z.basla(s, 74, b); const T = s.turkiye; T.iz = [[14, 81, 67, 78, 37, 74]]; for (const p of [14, 81, 67, 78, 37, 74]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); }); await E.turkiyeAc();`,
  'soz-yakin': `store.guncelle((s) => { yuru(s, 49, [6200, 7400, 5200]); gor(s); const T = s.turkiye; T.yol.hedef = 13; T.yol.km = T.yol.uz - 2; }); await E.turkiyeAc();`,
  'soz-bos': `store.guncelle((s) => { yuru(s, 49, [6200, 5400, 7100, 0]); gor(s); }); await E.turkiyeAc();`,
  'tabela-kuzey': `store.guncelle((s) => { bos(s); Z.basla(s, 14, b); const T = s.turkiye; T.iz = [[34, 41, 54, 81, 14]]; for (const p of [34, 41, 54, 81, 14]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); }); await E.turkiyeAc();`,
  'basla-bos': `store.guncelle(bos); await E.turkiyeAc();`,
  'basla-secili': `store.guncelle(bos); await E.turkiyeAc(); await bekle(300); const a = d('[data-ara]'); a.value = 'muş'; a.dispatchEvent(new Event('input')); await bekle(100); d('.yk-bulunan [data-il="49"]').click();`,
  'basla-arama': `store.guncelle(bos); await E.turkiyeAc(); await bekle(300); const a = d('[data-ara]'); a.value = 'iz'; a.dispatchEvent(new Event('input'));`,
  'yol-ilk': `store.guncelle((s) => { yuru(s, 49, [3200]); s.turkiye.varis = null; }); await E.turkiyeAc(); await bekle(5200);`,
  'yol-haber': `store.guncelle((s) => { yuru(s, 24, [7000, 7000, 5240]); s.turkiye.varis = null; Z.goruldu(s); }); await E.turkiyeAc();`,
  'yol-uzun': `store.guncelle((s) => { yuru(s, 34, Array(90).fill(11000)); gor(s); }); await E.turkiyeAc();`,
  'ayrim': `store.guncelle((s) => { yuru(s, 24, [5240]); gor(s); }); await E.turkiyeAc(); await bekle(900); d('[data-ayrim]').click();`,
  'ayrim-secili': `store.guncelle((s) => { yuru(s, 24, [5240]); gor(s); }); await E.turkiyeAc(); await bekle(900); d('[data-ayrim]').click(); await bekle(500); [...document.querySelectorAll('[data-yon]')].at(-1).click();`,
  'ayrim-istanbul': `store.guncelle((s) => { yuru(s, 34, [5240]); gor(s); }); await E.turkiyeAc(); await bekle(900); d('[data-ayrim]').click();`,
  'varis': `store.guncelle((s) => { yuru(s, 24, Array(20).fill(12000)); }); await E.turkiyeAc();`,
  'varis-coklu': `store.guncelle((s) => { yuru(s, 34, Array(60).fill(16000)); }); await E.turkiyeAc();`,
  'gec': `store.guncelle((s) => { yuru(s, 34, [9000, 9000]); gor(s); }); await E.turkiyeAc(); await bekle(900); d('[data-gec]').click();`,
  'gec-secili': `store.guncelle((s) => { yuru(s, 34, [9000, 9000]); gor(s); }); await E.turkiyeAc(); await bekle(900); d('[data-gec]').click(); await bekle(500); d('.yk [data-il="65"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); const a = d('[data-ara]'); a.value = 'van'; a.dispatchEvent(new Event('input')); d('.yk-bulunan [data-il="65"]').click();`,
  'gecti': `store.guncelle((s) => { yuru(s, 34, [9000, 9000]); gor(s); Z.gec(s, 65, b); Z.goruldu(s); }); await E.turkiyeAc();`,
  'bitti': `store.guncelle(bitir); await E.turkiyeAc();`,
  'bitti-harita': `store.guncelle((s) => { bitir(s); s.turkiye.varis = null; Z.goruldu(s); }); await E.turkiyeAc();`,
  'pasaport-bitiren': `store.guncelle((s) => { bitir(s); s.turkiye.varis = null; Z.goruldu(s); }); await E.turkiyeAc(); await bekle(900); d('.tt-bas [data-pasaport]').click(); await bekle(2500); d('.tt-pasaport .tt-kaydir').scrollTop = 9999;`,
};
const ac = async (boy, tema, yazi) => { const [g, y] = boy.split('x').map(Number); await boyut(g, y, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema); await git(`/?h=${Math.random()}#/daha`); await bekle(1500); await js(`document.documentElement.style.fontSize = '${16 * yazi}px'; for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return 1;`); await bekle(300); };
const video = arg('video', '');
if (arg('kutlama-olc', '')) { // kutlamanın akıcılığı: işlemci 4 kat yavaş, gerçek zamanda
  await ac('412x915', 'acik', 1); await cdp('Emulation.setCPUThrottlingRate', { rate: +arg('kutlama-olc', 4) });
  console.log(await js(`${ORTAK} ${BIT('k')} const f = []; let son = 0, dur = false; const say = (t) => { if (son) f.push([t, t - son]); son = t; if (!dur) requestAnimationFrame(say); }; const t0 = performance.now(); await (await import('/js/turkiyeKutlama.js')).kutlamaAc(); const t1 = performance.now(); requestAnimationFrame(say); await bekle(24000); dur = true;
    const b0 = f[0][0], dl = (n, m) => { const x = f.filter(([t]) => (t - b0) / 1000 >= n && (t - b0) / 1000 < m).map((y) => y[1]).sort((a, b) => a - b); return n + '-' + m + ' sn: orta ' + x[x.length >> 1]?.toFixed(1) + ', yüzde 95 ' + x[Math.floor(x.length * 0.95)]?.toFixed(1) + ', en uzun ' + x.at(-1)?.toFixed(1) + ' ms, ' + x.length + ' kare'; };
    return 'açılış ' + (t1 - t0).toFixed(0) + ' ms | ' + [[0, 3], [3, 6], [6, 12], [12, 16.5], [16.5, 19], [19, 24]].map((x) => dl(...x)).join(' | ');`));
} else if (arg('kutlama', '')) { // --kutlama=k|e [--saniye=1,5,…]: kutlama; saniye verilmezse 30 kare/sn bütün film
  const boy = arg('boy', '412x915'), [gn, yk] = boy.split('x').map(Number); await ac(boy, arg('tema', 'acik'), 1); await boyut(gn, yk, 2, true);
  console.log(await js(`${ORTAK} try { store.guncelle((s) => { s.profil.cinsiyet = '${arg('kutlama', '')}'; bitir(s); s.turkiye.t0 = gunEkle(b, -912); for (const p of Object.values((await0b.GEZI_IL))) for (const y of p.yerler) s.turkiye.gezi[y] = b; s.turkiye.varis = null; }); await E.stilYukle(); const q = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; window.__k = await (await import('/js/turkiyeKutlama.js')).kutlamaAc(); window.requestAnimationFrame = q; window.__k.el.classList.add('acik'); return 'ok'; } catch (e) { return String(e?.stack || e); }`));
  await bekle(900); const sn = arg('saniye', ''), l = sn ? sn.split(',').map(Number) : Array.from({ length: Math.round(23.6 * 30) }, (_, i) => i / 30).slice(+arg('bas', 0), +arg('bit', 9999)), b0 = sn ? 0 : +arg('bas', 0);
  for (const [i, t0] of l.entries()) { await js(`window.__k.ciz(${t0}); return 1;`); await cek(sn ? `kt-${arg('kutlama', '')}-${gn}-${String(t0).padStart(4, '0')}` : `f-${String(i).padStart(4, '0')}`); }
  if (!sn) { const { execFileSync } = await import('node:child_process'), { readdirSync, rmSync } = await import('node:fs'); execFileSync('sudo', ['apt-get', 'install', '-y', '-q', 'ffmpeg']); execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-i', join(K0, 'f-%04d.jpg'), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', join(K0, `kutlama-${arg('kutlama', '')}-${String(b0).padStart(4, '0')}.mp4`)]); for (const f of readdirSync(K0)) if (/^f-\d+\.jpg$/.test(f)) rmSync(join(K0, f)); }
} else if (video) {
  await ac('412x915', arg('tema', 'acik'), 1);
  // Kadın Kayseri'den Nevşehir'e, erkek Muş'tan Bitlis'e yürür ve varınca kazık çakar
  const [a, hedef] = video === 'k' ? [38, 50] : [49, 13];
  await js(`${ORTAK} store.guncelle((s) => { s.profil.cinsiyet = '${video}'; bos(s); Z.basla(s, ${a}, gunEkle(b, -3)); Z.yonSec(s, ${hedef}, gunEkle(b, -3)); Z.goruldu(s); s.turkiye.yeni = []; }); window.__adim = () => store.guncelle((s) => { const T = s.turkiye, k = Math.ceil((T.yol.uz + 0.2) / Z.adimBoyu(s.profil)); for (let i = -2; i <= 0; i++) gun(s, i).adim = Math.ceil(k / 3); Z.isle(s, b); s.turkiye.varis = null; }); await E.turkiyeAc(); await bekle(3500); return JSON.stringify(store.get().turkiye.yol);`);
  await js(`let simdi = performance.now(); performance.now = () => simdi; const q = new Map(); let n = 1e6; window.requestAnimationFrame = (f) => { q.set(++n, f); return n; }; window.cancelAnimationFrame = (i) => q.delete(i); window.__ileri = (ms) => { simdi += ms; const l = [...q.values()]; q.clear(); for (const f of l) f(simdi); for (const a of document.getAnimations()) { if (a.playState === 'running') a.pause(); a.currentTime = (a.currentTime || 0) + ms; const s = a.effect?.getComputedTiming(); if (s && a.currentTime >= s.endTime) a.finish(); } }; window.__adim(); return 1;`);
  for (let k = 0; k < 350; k++) { await js(`__ileri(${1000 / 30}); await new Promise((r) => setTimeout(r, ${k < 50 ? 34 : 0})); return 1;`); await cek(`v-${video}-${String(k).padStart(3, '0')}`); }
} else for (const boy of arg('boy', '412x915').split(',')) for (const tema of arg('tema', 'acik').split(',')) for (const [ad, kod] of Object.entries(SAHNE)) {
  if (arg('sec', '') && !arg('sec', '').split(',').includes(ad)) continue;
  const yazi = +arg('yazi', 1); await ac(boy, tema, yazi);
  const h = await js(`${ORTAK} try { ${kod} return ''; } catch (e) { return String(e?.stack || e); }`); if (h) console.log('SAHNE', ad, h); await bekle(1900); await cek(`${ad}-${boy.split('x')[0]}-${tema}${yazi > 1 ? '-buyuk' : ''}`);
  const uz = await js("const k = [...document.querySelectorAll('.tt-kat')].at(-1); if (!k) return 'kat yok'; const g = innerWidth; return [...k.querySelectorAll('button, p, h1, b, small, em')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.tt-gezinti, .tt-serit-yer, .tt-sahanlik, .tt-secenekler') && (r.right > g + 1 || r.left < -1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline'); }).slice(0, 4).map((e) => (e.className || e.tagName) + ':' + e.textContent.slice(0, 30)).join(' | ');"); if (uz) console.log('TAŞMA', ad, boy, tema, uz);
}
console.log('hata', [...new Set(t.hatalar)].slice(0, 8).join('\n')); await t.kapat();
