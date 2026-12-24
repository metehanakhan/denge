#!/usr/bin/env node
// Ayın hikâyesi: onay görüntüleri, paylaşım görseli (yapay veri). node tools/hikayem-cekim.mjs → docs/tasarim/onay/1202-c/
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-c');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, cdp } = t;
const BUYUK = process.argv.includes('--buyuk'); // yazı %130
const jpg = async (ad0) => { const ad = BUYUK ? `buyuk-${ad0}` : ad0;  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); await writeFile(join(CIKTI, ad), Buffer.from(data, 'base64')); };
const DOLU = `const { store, anahtar, gunEkle } = await import('/js/store.js'); const Z = await import('/js/turkiyeTur.js'); const b = anahtar(); store.guncelle((s) => { const l = [54, 14, 6, 50, 34, 41, 81]; delete s.turkiye; Z.basla(s, 81, b); l.forEach((k, i) => { s.turkiye.damga[k] = gunEkle(b.slice(0, 8) + '01', Math.min(+b.slice(8) - 1, i * 2)); }); Z.goruldu(s); s.turkiye.varis = null; s.turkiye.yeni = []; for (const [i, g] of Object.values(s.gunler).entries()) { if (!g.hareket?.length && i % 3 === 0) g.hareket = [{ id: 'x' + i, tip: 'yuruyus', ad: 'Yürüyüş', dk: 20 + (i % 5) * 9, kcal: 1 }]; } }); return true;`;
const AZ = `const { store, anahtar } = await import('/js/store.js'); const b = anahtar(); store.guncelle((s) => { s.gunler = { [b]: { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 400, adim: 0, hareket: [] } }; s.saglikVeri = {}; s.tarti = s.tarti.slice(-1); delete s.turkiye; delete s.bahce; }); return true;`;
const E = [{ id: 'dolu', veri: DOLU, cek: [[412, 'koyu'], [360, 'acik']] }, { id: 'yil', veri: DOLU, yil: 1, cek: [[412, 'acik']], yalniz: ['kapak', 'kayit', 'adim', 'yemek', 'kapanis'] }, { id: 'az', veri: AZ, cek: [[360, 'koyu']] }, { id: 'kilolu', veri: DOLU, kilo: 1, cek: [[412, 'koyu']], yalniz: ['kapanis'] }];
const YUK = { 360: 640, 412: 915 };
let n = 0;
for (const e of BUYUK ? E.slice(0, 1) : E) for (const [g, tema] of BUYUK ? [[360, 'koyu']] : e.cek) {
  await boyut(g, YUK[g], 2, true);
  await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema); await js(e.veri); await bekle(250);
  await git(`/?c=${++n}#/daha`); await bekle(700);
  if (BUYUK) await js(`document.documentElement.style.fontSize = '130%'; return true;`);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); const { anahtar } = await import('/js/store.js'); const m = await import('/js/hikayemEkran.js'); window.__h = await m.hikayemAc(${e.yil ? 'anahtar().slice(0, 4)' : 'null'}); return true;`);
  const l = await js('return __h.sayfalar();');
  for (const [i, ad] of l.entries()) {
    if (e.yalniz && !e.yalniz.includes(ad)) continue;
    await js(`__h.git(${i}); return true;`); await bekle(ad === 'kapanis' ? 2600 : 3100);
    if (e.kilo) { await js(`document.querySelector('[data-kilo]').click(); return true;`); await bekle(1500); }
    await jpg(`${e.id}-${String(i).padStart(2, '0')}-${ad}-${g}.jpg`);
    const ts = await js(`const s = document.querySelector('.hy-s.acik'), y = s.querySelector('.hy-yazi').getBoundingClientRect(), r = s.querySelector('.hy-takvim, .hy-aylar, .hy-hafta, .hy-yol, .hy-tabak, .hy-damgalar')?.getBoundingClientRect(), l = [...s.querySelectorAll('.hy-yazi *, .hy-alt > *')].filter((x) => { const q = x.getBoundingClientRect(); return !x.closest('.hy-secim') && (q.right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 2 && x.clientWidth); }).map((x) => 'taşma ' + x.className + x.textContent.slice(0, 20)); if (r && r.top < y.bottom - 4) l.push('yazı resmin üstünde ' + Math.round(y.bottom - r.top)); return l;`);
    process.stdout.write(`  ${e.id} ${ad} ${g}${ts.length ? ' KUSUR ' + ts.join(' | ') : ''}\n`);
    if (ad === 'kapanis') { const v = await js(`const i = document.querySelector('.hy-poster img'); if (!i) return ''; const b = await (await fetch(i.src)).arrayBuffer(); let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s);`); if (v) await writeFile(join(CIKTI, `paylasim-${e.id}-${g}.png`), Buffer.from(v, 'base64')); }
  }
}
// Etkileşim: dokun, geri, kaydır, Esc
await js(`__h.git(0); return true;`); await bekle(500);
const dok = (type, x, y) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
const sayfa = () => js('return __h.sayfa();'), sonuc = [];
await dok('mousePressed', 330, 380); await dok('mouseReleased', 330, 380); await bekle(400); sonuc.push(await sayfa());
await dok('mousePressed', 300, 380); await dok('mouseMoved', 200, 380); await dok('mouseReleased', 180, 380); await bekle(400); sonuc.push(await sayfa());
await dok('mousePressed', 40, 380); await dok('mouseReleased', 40, 380); await bekle(400); sonuc.push(await sayfa());
await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await bekle(600); sonuc.push(await js(`return !document.querySelector('.hy-kat');`));
console.log(`etkileşim ${JSON.stringify(sonuc)} (beklenen [1,2,1,true]); ${n} açılış, konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
if (JSON.stringify(sonuc) !== '[1,2,1,true]') process.exitCode = 1;
