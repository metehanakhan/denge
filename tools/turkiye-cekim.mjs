#!/usr/bin/env node
// Türkiye turu onay görüntüleri ve sayfa çevirme/damga kareleri (yapay veri).
//   node tools/turkiye-cekim.mjs [ekran...] [--kare]  → docs/tasarim/onay/1202-turkiye/<ekran>-<en>-<tema>.jpg ve kare/*.jpg
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const arg = process.argv.slice(2), kareler = arg.includes('--kare'), secili = arg.filter((x) => !x.startsWith('--'));
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-turkiye');
await mkdir(join(CIKTI, 'kare'), { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, cdp } = t;
const BUYUK = process.argv.includes('--buyuk'); // yazı %130
const jpg = async (ad0) => { const ad = BUYUK ? `buyuk-${ad0}` : ad0;  const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); await writeFile(join(CIKTI, ad), Buffer.from(data, 'base64')); };
// Tur: `km` kadar yürünmüş; damgalar tarihleriyle
const TUR = (km, { bekleyen = false, id = 'kapadokya', bos = false, ek = {}, gezi = 0 } = {}) => `const { store, anahtar, gunEkle } = await import('/js/store.js'); const r = await import('/js/turkiyeRota.js'); const gz = await import('/js/turkiyeGeziHesap.js'); const b = anahtar();
  store.guncelle((s) => { delete s.turkiye; const bas = gunEkle(b, -44); for (let i = 0; i <= 44; i++) { const g = (s.gunler[gunEkle(bas, i)] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 }); g.adim = 100; }
    const birim = r.sayac(s, bas).km / 4500; const top = Math.round(${km} / birim); for (let i = 0; i < 44; i++) s.gunler[gunEkle(bas, i)].adim = Math.round((top - 8900) / 44); s.gunler[b].adim = ${bos ? 0 : 8900};
    s.turkiye = { bas, yollar: [{ id: '${id}', km: 0, t: bas }], damga: {}, bekleyen: [] }; r.varislariIsle(s, b); if (!${bekleyen}) s.turkiye.bekleyen = []; else s.turkiye.bekleyen = s.turkiye.bekleyen.slice(-1); Object.assign(s.turkiye.damga, ${JSON.stringify(ek)}); gz.geziIsle(s, b); s.turkiye.bekleyenGezi = ${gezi} ? s.turkiye.bekleyenGezi?.slice(-${gezi}) : []; }); return true;`;
const AC = `const m = await import('/js/turkiyeEkran.js'); await m.turkiyeAc(); return true;`;
const tik = (s, i = 0) => `[...document.querySelectorAll(${JSON.stringify(s)})].at(${i})?.click(); return true;`;
const COK = { 34: '2026-10-02', 41: '2026-10-19', 54: '2026-10-28', 81: '2026-11-12', 14: '2026-11-20', 6: '2026-12-06', 35: '2026-08-14', 9: '2026-09-01', 61: '2026-07-10', 53: '2026-07-22', 7: '2026-06-18' };
const EKRANLAR = [
  // İllerin gezi yerleri (İstanbul'dan 26 km yürünmüş)
  { id: 'gezi-yol', veri: TUR(26), adim: [AC, `document.querySelector('.tt-kaydir').scrollTop = 330; return true;`], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
  { id: 'gezi-sehir', veri: TUR(26), adim: [AC, tik('[data-sehir]')], cek: [[412, 'koyu'], [412, 'acik'], [360, 'koyu'], [360, 'acik']] },
  { id: 'gezi-sehir-orta', veri: TUR(26), adim: [AC, tik('[data-sehir]'), `document.querySelector('.tt-sehir-kat .tt-kaydir').scrollTop = 1300; return true;`], cek: [[412, 'koyu'], [412, 'acik']] },
  { id: 'gezi-varis', veri: TUR(26, { gezi: 2 }), adim: [AC], cek: [[412, 'koyu'], [360, 'koyu']] },
  { id: 'gezi-yer', veri: TUR(26), adim: [AC, tik('[data-sehir]'), tik('[data-yer="japonbahcesi"]')], cek: [[412, 'koyu'], [360, 'acik']] },
  // Efes Harabeleri: şehir listesi, hikâye, varış, pasaport sayfası, arama
  { id: 'efes-sehir', veri: TUR(306, { id: 'ege' }), adim: [AC, tik('[data-sehir]')], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'efes-yer', veri: TUR(306, { id: 'ege' }), adim: [AC, tik('[data-sehir]'), tik('[data-yer="efes"]')], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'efes-varis', veri: TUR(306, { id: 'ege' }), adim: [`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.turkiye.gezi.efes ??= '2026-12-20'; s.turkiye.bekleyenGezi = ['efes']; }); return true;`, AC], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'efes-pasaport', veri: TUR(306, { id: 'ege' }), adim: [AC, tik('[data-pasaport]'), `const { damgaSayfasi } = await import('/js/turkiyePasaport.js'); const g = document.querySelector('[data-surgu]'); g.value = damgaSayfasi('efes'); g.dispatchEvent(new Event('input', { bubbles: true })); g.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((r) => setTimeout(r, 1800)); return true;`], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'efes-ara', veri: TUR(306, { id: 'ege' }), adim: [AC, tik('[data-pasaport]'), tik('.tt-bolum-bas [data-tumu]'), `const g = document.querySelector('[data-ara]'); g.value = 'efes'; g.dispatchEvent(new Event('input', { bubbles: true })); return true;`], cek: [[412, 'koyu'], [360, 'acik']] },
  // Türkçe söylenişiyle yazılan yerler: damgaları vurulmuş pasaport sayfaları, liste ve eski adla arama
  ...['olympos', 'miletos', 'laodikeia', 'ayasuluk', 'pierreloti'].map((k) => ({ id: `ad-${k}`, veri: TUR(268, { ek: COK }), adim: [`const { store } = await import('/js/store.js'); store.guncelle((s) => { for (const y of ['phaselis', 'olympos', 'miletos', 'laodikeia', 'smyrna', 'ayasuluk', 'pierreloti']) (s.turkiye.gezi ??= {})[y] = '2026-12-23'; }); return true;`, AC, tik('[data-pasaport]'), `const { damgaSayfasi } = await import('/js/turkiyePasaport.js'); const g = document.querySelector('[data-surgu]'); g.value = damgaSayfasi('${k}'); g.dispatchEvent(new Event('input', { bubbles: true })); g.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((r) => setTimeout(r, 1800)); return true;`], cek: [[412, 'koyu'], [360, 'acik']] })),
  { id: 'ad-ara', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-bolum-bas [data-tumu]'), `const g = document.querySelector('[data-ara]'); g.value = 'pierre loti'; g.dispatchEvent(new Event('input', { bubbles: true })); return true;`], cek: [[412, 'koyu'], [360, 'acik']] },
  // <use> ve <pattern> kullanan çizimler: satır içi (üst) ve resim olarak (alt) aynı görünmeli
  { id: 'cizim-denetim', veri: TUR(26), adim: [AC, `const { sahne, sahneAdresi } = await import('/js/turkiyeCizim.js'); const { GEZI_YER } = await import('/js/turkiyeGeziYer.js'); const { geziYukle } = await import('/js/turkiyeGezi.js'); await geziYukle([30, 49, 73]); const l = Object.values(GEZI_YER).filter((y) => [30, 73].includes(y.il) || y.il === 49).filter((y) => /lale|cizreulu/.test(y.gezi)).slice(0, 3); const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:999;background:#111;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;align-content:start'; d.innerHTML = l.map((y) => '<div style="height:300px;overflow:hidden">' + sahne(y, 'dikey').replace('<svg ', '<svg width="100%" height="100%" ') + '</div>').join('') + l.map((y) => '<img style="width:100%;height:300px;object-fit:cover" src="' + sahneAdresi(y, 'dikey') + '">').join(''); document.body.append(d); return true;`], cek: [[412, 'koyu']] },
  // 1.21 geliştirme turunda yenilenen on iki çizim tarayıcıda
  { id: 'cizim-yeni', veri: TUR(26), adim: [AC, `const { sahneAdresi } = await import('/js/turkiyeCizim.js'); const { GEZI_YER } = await import('/js/turkiyeGeziYer.js'); const { geziYukle } = await import('/js/turkiyeGezi.js'); const l = ['miletos','priene','bergama','spildagi','ciftekopru','persembeyaylasi','seytansofrasi','kilitbahir','karahayit','malazgirt','alaaddinbeycamii','gazialemdargemisi']; await geziYukle(l.map((k) => GEZI_YER[k].il)); const e = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;align-content:start'; e.innerHTML = l.map((k) => '<div style="display:grid;gap:2px"><img style="width:100%" src="' + sahneAdresi(GEZI_YER[k], 'dikey') + '"><img style="width:100%" src="' + sahneAdresi(GEZI_YER[k], 'kart') + '"><img style="width:60%;border-radius:50%;margin:auto" src="' + sahneAdresi(GEZI_YER[k], 'yuvarlak') + '"></div>').join(''); document.body.append(e); return true;`, 'await new Promise((r) => setTimeout(r, 1500)); return true;'], cek: [[412, 'koyu']] },
  { id: 'gezi-pasaport', veri: TUR(26, { gezi: 1 }), adim: [AC, tik('[data-pasaporta]'), 'await new Promise((r) => setTimeout(r, 3200)); return true;'], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
  { id: 'pasaport-sehir', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-serit-yer [data-il="34"]'), 'await new Promise((r) => setTimeout(r, 1500)); return true;'], cek: [[412, 'koyu'], [412, 'acik'], [360, 'koyu'], [360, 'acik']] },
  { id: 'pasaport-alt', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), `document.querySelector('.tt-pasaport .tt-kaydir').scrollTop = 9999; return true;`], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'pasaport-surgu', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), `const g = document.querySelector('[data-surgu]'); g.value = 49; g.dispatchEvent(new Event('input', { bubbles: true })); return true;`], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'sehirler', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-bolum-bas [data-tumu]'), 'await new Promise((r) => setTimeout(r, 1500)); return true;'], cek: [[412, 'koyu'], [412, 'acik'], [360, 'koyu'], [360, 'acik']] },
  { id: 'sehirler-ara', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-bolum-bas [data-tumu]'), `const g = document.querySelector('[data-ara]'); g.value = 'murat'; g.dispatchEvent(new Event('input', { bubbles: true })); return true;`], cek: [[412, 'koyu']] },
  { id: 'sehirler-gezdim', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-bolum-bas [data-tumu]'), tik('[data-suz="gezdim"]')], cek: [[360, 'acik']] },
  { id: 'gezi-bolge', veri: TUR(268), adim: [AC, tik('[data-bolgeler]'), tik('[data-bolge="mar"]')], cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'giris', veri: 'const { store } = await import("/js/store.js"); store.guncelle((s) => { delete s.turkiye; }); return true;', adim: [AC] },
  { id: 'yol', veri: TUR(268), adim: [AC], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik'], [360, 'koyu']] },
  { id: 'yol-karadeniz', veri: TUR(590, { id: 'karadeniz' }), adim: [AC], cek: [[412, 'acik']] },
  { id: 'yol-van', veri: TUR(300, { id: 'van' }), adim: [AC], cek: [[412, 'koyu']] },
  { id: 'yol-bitti', veri: TUR(700), adim: [AC], cek: [[412, 'koyu']] },
  { id: 'yol-adimsiz', veri: TUR(20, { bos: true }), adim: [AC], cek: [[360, 'acik']] },
  { id: 'yol-alt', veri: TUR(268), adim: [AC, `document.querySelector('.tt-kaydir').scrollTop = 9999; return true;`], cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'bolgeler', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-bolgeler]')] },
  { id: 'bolge', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-bolgeler]'), tik('[data-bolge="kar"]')] },
  { id: 'bolge-ic', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-bolgeler]'), tik('[data-bolge="ic"]')], cek: [[412, 'acik']] },
  { id: 'varis-kapadokya', veri: TUR(640, { bekleyen: true }), adim: [AC], cek: [[412, 'koyu'], [360, 'koyu']] },
  { id: 'varis-bolu', veri: TUR(230, { bekleyen: true }), adim: [AC], cek: [[412, 'koyu']] },
  { id: 'siradaki', veri: TUR(268), adim: [AC, tik('[data-etap]')], cek: [[412, 'koyu']] },
  { id: 'pasaport-kapak', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]')] },
  { id: 'pasaport-kimlik', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-pasaport [data-ileri]')], cek: [[412, 'koyu']] },
  { id: 'pasaport-sayfa', veri: TUR(268, { ek: COK }), adim: [AC, tik('[data-pasaport]'), tik('.tt-pasaport [data-ileri]'), tik('.tt-pasaport [data-ileri]')], cek: [[412, 'koyu'], [412, 'acik'], [360, 'acik']] },
  { id: 'adim-sayfasi', veri: TUR(268), adim: [`const m = await import('/js/adimEkran.js'); m.adimDetayAc(); return true;`], cek: [[412, 'koyu'], [412, 'acik']] },
];
// --durak=66,31: o durakların varış ekranı (varis-<plaka>) ve yolda sıradaki durakken kartı (kart-<plaka>)
globalThis.window ??= { addEventListener() {} }; globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { YOLLAR } = await import('../js/turkiyeRota.js');
for (const k of (arg.find((x) => x.startsWith('--durak='))?.slice(8).split(',') || [])) {
  const y = YOLLAR.find((q) => q.duraklar.findIndex((d) => String(d.k) === k) > 0) || YOLLAR.find((q) => q.d.some((d) => String(d) === k)), i = y.duraklar.findIndex((d) => String(d.k) === k);
  EKRANLAR.push({ id: `varis-${k}`, veri: TUR(y.duraklar[i].km + 3, { bekleyen: true, id: y.id }), adim: [AC], cek: [[412, 'koyu']] });
  if (i > 0) EKRANLAR.push({ id: `kart-${k}`, veri: TUR(Math.round((y.duraklar[i - 1].km + 2 * y.duraklar[i].km) / 3), { id: y.id }), adim: [AC], cek: [[360, 'acik']] });
  secili.push(`varis-${k}`, `kart-${k}`);
}
const YUK = { 360: 740, 412: 915 };
let n = 0;
for (const e of EKRANLAR.filter((x) => !secili.length || secili.includes(x.id))) for (const [g, tema] of BUYUK ? [[360, 'acik']] : e.cek || [[412, 'koyu'], [412, 'acik']]) {
  await boyut(g, YUK[g], 2, true);
  await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema);
  await js(e.veri); await bekle(250);
  await git(`/?c=${++n}#/daha`); await bekle(500);
  if (BUYUK) await js(`document.documentElement.style.fontSize = '130%'; return true;`);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`);
  for (const a of e.adim) { await js(a); await bekle(1100); }
  await jpg(`${e.id}-${g}-${tema}.jpg`);
  const tasma = await js(`return [...document.querySelectorAll('.tt-kat:last-of-type *')].filter((x) => !x.closest('svg, .tt-defter-yer, .tt-rotalar') && (x.getBoundingClientRect().right > innerWidth + 1 || (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== 'visible'))).slice(0, 5).map((x) => x.className || x.tagName)`);
  process.stdout.write(`  ${e.id} ${g} ${tema}${tasma?.length ? ' TAŞMA ' + tasma.join(', ') : ''}\n`);
}
// Saati elimize alır: her __adim(ms) çağrısı bir kare ilerletir
const SAAT = `const P = performance, Z = { t: P.now(), raf: [], zam: [], no: 0 }; window.__z = Z; P.now = () => Z.t;
    window.requestAnimationFrame = (f) => { Z.raf.push(f); return ++Z.no; };
    const st = window.setTimeout; window.__st = st; window.setTimeout = (f, ms = 0, ...a) => { Z.zam.push({ s: Z.t + ms, f: () => f(...a), id: ++Z.no }); return Z.no; }; window.clearTimeout = (i) => { Z.zam = Z.zam.filter((x) => x.id !== i); };
    window.__adim = async (d) => { Z.t += d; for (const x of Z.zam.filter((q) => q.s <= Z.t)) { Z.zam.splice(Z.zam.indexOf(x), 1); x.f(); } const l = Z.raf.splice(0); for (const f of l) f(Z.t); for (const a of document.getAnimations()) { a.__c ??= 0; a.pause(); a.__c += d; const son = a.effect.getComputedTiming().endTime; if (a.__c >= son) a.finish(); else a.currentTime = a.__c; } await new Promise((r) => st(r, 4)); }; return true;`;
// Hareket: kendi saatimizle kare kare (30 kare/sn); sonra ffmpeg ile birleştirilir
if (kareler) {
  await boyut(412, 915, 1.5, true);
  await git('/?hazirla#/daha'); await profilYukle(js, 'demo', 'koyu'); await js(TUR(640, { bekleyen: true })); await bekle(300);
  await git('/?kare#/daha'); await bekle(600); await js(AC); await bekle(1500);
  await js(SAAT);
  let k = 0;
  const kare = async (adet) => { for (let i = 0; i < adet; i++) { await js('await window.__adim(33.4); return true;'); const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); await writeFile(join(CIKTI, 'kare', `${String(k++).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64')); } };
  await kare(24);
  await js(tik('[data-pasaporta]')); await kare(75);
  const kutu = await js(`const r = [...document.querySelectorAll('.tt-defter')].at(-1).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };`);
  const dok = (type, x, y) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  // Geri: soldan sağa; sonra parmakla yavaş ileri; yarıda bırakıp geri dönüş
  const surukle = async (x0, x1, y0, y1, ad, brk = true) => { await dok('mousePressed', kutu.x + kutu.w * x0, kutu.y + kutu.h * y0); for (let i = 1; i <= ad; i++) { const o = i / ad, e = o < 0.5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2; await dok('mouseMoved', kutu.x + kutu.w * (x0 + (x1 - x0) * e), kutu.y + kutu.h * (y0 + (y1 - y0) * e)); await kare(1); } if (brk) await dok('mouseReleased', kutu.x + kutu.w * x1, kutu.y + kutu.h * y1); };
  await surukle(0.94, 0.12, 0.8, 0.62, 30); await kare(20);
  await surukle(0.94, 0.62, 0.3, 0.42, 16); await kare(16);
  await surukle(0.94, 0.1, 0.24, 0.4, 24); await kare(20);
  await surukle(0.08, 0.9, 0.7, 0.6, 26); await kare(26);
  console.log(`${k} kare`);
}
// Pasaportta gezinme (--gezinme): dokunmatikle iki yöne çevirme, sürgü, ilk ve son sayfa, şehir seçme → gezinme/*.jpg (60 kare/sn)
if (arg.includes('--gezinme')) {
  await mkdir(join(CIKTI, 'gezinme'), { recursive: true });
  await boyut(412, 915, 1.5, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', arg.includes('--acik') ? 'acik' : 'koyu'); await js(TUR(268, { ek: COK })); await bekle(300);
  await git('/?gezinme#/daha'); await bekle(600); await js(AC); await bekle(1500); await js(tik('[data-pasaport]')); await bekle(1200);
  await js(`const d = document.createElement('i'); d.id = '__p'; d.style.cssText = 'position:fixed;z-index:9999;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgb(255 255 255/.45);border:2px solid #fff;box-shadow:0 2px 10px rgb(0 0 0/.4);pointer-events:none;opacity:0'; document.body.append(d); return true;`);
  await js(SAAT);
  let k = 0; const kare = async (a) => { for (let i = 0; i < a * 2; i++) { await js('await window.__adim(16.7); return true;'); const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); await writeFile(join(CIKTI, 'gezinme', `${String(k++).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64')); } };
  const parmak = (x, y, o) => js(`const d = document.getElementById('__p'); d.style.opacity = ${o}; d.style.left = '${x}px'; d.style.top = '${y}px'; return true;`), dok = (type, x, y) => cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const yeri = (s) => js(`const r = [...document.querySelectorAll(${JSON.stringify(s)})].at(-1).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };`), sayfa = () => js(`return document.querySelector('[data-ad]').textContent`);
  const cek = async (r, a, b, ya, yb, ad) => { const X = (o) => r.x + r.w * (a + (b - a) * o), Y = (o) => r.y + r.h * (ya + (yb - ya) * o); await parmak(X(0), Y(0), 1); await dok('touchStart', X(0), Y(0)); for (let i = 1; i <= ad * 2; i++) { const o = i / ad / 2, e = o < 0.5 ? 2 * o * o : 1 - (2 - 2 * o) ** 2 / 2; await dok('touchMove', X(e), Y(e)); await parmak(X(e), Y(e), 1); await kare(0.5); } await dok('touchEnd'); await parmak(X(1), Y(1), 0); };
  const bas = async (s) => { const r = await yeri(s), x = r.x + r.w / 2, y = r.y + r.h / 2; await parmak(x, y, 1); await kare(4); await js(tik(s, -1)); await kare(3); await parmak(x, y, 0); };
  const D = await yeri('.tt-defter'), iz = [await sayfa()], not = async () => iz.push(await sayfa());
  await kare(12); await cek(D, 0.9, 0.15, 0.7, 0.6, 20); await kare(18); await not();
  for (let i = 0; i < 2; i++) { await cek(D, 0.88, 0.12, 0.75, 0.62, 16); await kare(17); await not(); }
  await cek(D, 0.12, 0.9, 0.7, 0.62, 22); await kare(20); await not();
  const S = await yeri('[data-surgu]'), so = async () => js(`const g = document.querySelector('[data-surgu]'); return (14 + (g.value / g.max) * (g.offsetWidth - 28)) / g.offsetWidth;`);
  await cek(S, await so(), 0.62, 0.5, 0.5, 40); await kare(30); await not();
  await bas('[data-son]'); await kare(40); await not(); await bas('[data-ilk]'); await kare(40); await not();
  await bas('.tt-serit-yer [data-il="16"]'); await kare(45); await not(); await bas('.tt-bolum-bas [data-tumu]'); await kare(26); await bas('.tt-sehirler [data-il="34"]'); await kare(60); await not();
  console.log(`gezinme: ${k} kare; sayfalar: ${iz.join(' > ')}`);
}
console.log(`${n} görüntü, konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
