// Mebran'ın ürün kutusu gerçek tarayıcıda (22 Aralık): porsiyon değişince sayılar değişir, öğüne ekleme iki dokunuştur
// (Öğüne ekle → Kaydet), geri alınır; 360 px'te kutu dışarı taşmaz. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); js = t.js; await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'acik'); await js("const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; }); return 1;"); await t.git('/?k=2#/bugun'); await bekle(600);
  await js("const T = await import('/js/mebraTop.js'); for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) await new Promise((r) => setTimeout(r, 100)); await T.sohbetiAc(); return 1;"); await bekle(700); });
after(async () => { await t?.kapat(); });
const sor = async (q) => { await js(`const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); return 1;`); for (let i = 0; i < 120; i++) { await bekle(100); if (await js("const T = await import('/js/mebraTop.js'); return !T.T.mesgul && !!document.querySelector('.mbk')")) break; } await bekle(600); };
const K = "[...document.querySelectorAll('.mbk')].at(-1)";
const bas = async (metin) => { const v = await js(`const d = [...${K}.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(metin)})); if (!d) return false; d.click(); return true;`); assert.ok(v, `${metin} düğmesi`); await bekle(500); };
const buyuk = () => js(`return ${K}.querySelector('.mbk-soz b').textContent`);
// Sayı sayarak değişir; yavaş makinede sabit süre yetmez, beklenen değere kadar beklenir
const buyukOlsun = async (x) => { let v; for (let i = 0; i < 50; i++) { v = await buyuk(); if (v === x) return; await bekle(100); } assert.equal(v, x); };
const kayit = () => js("const { store, anahtar } = await import('/js/store.js'); return Object.values(store.get().gunler[anahtar()]?.ogun || {}).flat().filter((x) => x.fid === 'ulker-cokonat').map((x) => x.k);");
test('ürün kutusu: porsiyon, sorulan değer, iki dokunuşla ekleme ve geri alma', { skip: atla, timeout: 120000 }, async () => {
  await sor('Çokonat kaç kalori'); await buyukOlsun('185');
  assert.equal(await js(`const k = ${K}; return k.getBoundingClientRect().right <= innerWidth && [...k.querySelectorAll('.mbk-ogeler *, .mbk-por *, .mbk-soz *')].every((e) => e.getBoundingClientRect().right <= k.getBoundingClientRect().right);`), true, 'kutu 360 px içinde');
  assert.equal(await js(`return [...${K}.querySelectorAll('button')].every((d) => d.offsetHeight >= 44)`), true, 'dokunma alanı 44 px');
  await bas('100 g'); await buyukOlsun('560'); await bas('Protein'); await buyukOlsun('6,8'); await bas('Protein'); await bas('1 paket'); await buyukOlsun('185');
  await bas('Öğüne ekle'); assert.deepEqual(await kayit(), [], 'tek dokunuşta yazılmaz'); await bas('Ara öğün'); await bas('Ara öğüne kaydet'); assert.deepEqual(await kayit(), [185]); await bas('Geri al'); assert.deepEqual(await kayit(), []);
  assert.deepEqual(t.hatalar, []);
});
test('hafta kutusu: kalori, protein, adım ve su arasında geçer', { skip: atla, timeout: 60000 }, async () => {
  await sor('haftam nasıl geçti'); const k = await buyuk(); await bas('Adım'); for (let i = 0; i < 50 && (await buyuk()) === k; i++) await bekle(100); assert.notEqual(await buyuk(), k); assert.equal(await js(`return ${K}.querySelectorAll('.mbk-kol').length`), 7);
});

// Kullanıcı (22 Aralık 23.04, "hangi menüler var" kutusu): "Görseller kaymış, bu gibi hatalara dikkat". Kayma gözle değil ölçülerek
// denetlenir: ekrandaki görselin dolu alanı (saydam olmayan noktalar, üzerindeki dönüşümlerle) ile kabının merkezi ve sınırı.
const OLC = `const kaplar = [...document.querySelectorAll(SEC)].filter((k) => k.offsetParent); const c = document.createElement('canvas'); const g = c.getContext('2d', { willReadFrequently: true }); const kotu = []; let n = 0;
  for (const kap of kaplar) { const im = kap.querySelector('img'); if (!im) continue; im.scrollIntoView({ block: 'nearest', inline: 'center' }); im.loading = 'eager'; for (let i = 0; i < 60 && !(im.complete && im.naturalWidth && im.style.transform); i++) await new Promise((r) => setTimeout(r, 50)); await new Promise((r) => requestAnimationFrame(r));
    const K = kap.getBoundingClientRect(), I = im.getBoundingClientRect(); const daire = getComputedStyle(kap).borderRadius === '50%'; c.width = c.height = 160; const S = 160 / Math.max(K.width, K.height); const kisa = Math.min(I.width, I.height), m = Math.max(im.naturalWidth, im.naturalHeight), w = (im.naturalWidth / m) * kisa, h = (im.naturalHeight / m) * kisa;
    const sol = I.left + (I.width - w) / 2 - (K.left + K.width / 2), ust = I.top + (I.height - h) / 2 - (K.top + K.height / 2); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, 160, 160); g.drawImage(im, 80 + sol * S * 0.8, 80 + ust * S * 0.8, w * S * 0.8, h * S * 0.8); const d = g.getImageData(0, 0, 160, 160).data; let x0 = 160, x1 = -1, y0 = 160, y1 = -1, r = 0;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (d[(y * 160 + x) * 4 + 3] > 100) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); r = Math.max(r, Math.hypot(x + 0.5 - 80, y + 0.5 - 80)); }
    n++; const q = 1 / (S * 0.8), kx = Math.abs((x0 + x1 + 1) / 2 - 80) * q, ky = Math.abs((y0 + y1 + 1) / 2 - 80) * q; const tasma = daire ? r * q - K.width / 2 : Math.max((x1 - x0 + 1) * q - K.width, (y1 - y0 + 1) * q - K.height) / 2; const dolu = daire ? (r * q) / (K.width / 2) : Math.max(((x1 - x0 + 1) * q) / K.width, ((y1 - y0 + 1) * q) / K.height);
    const sinir = Math.max(1.6, Math.min(K.width, K.height) * 0.03); if (x1 < 0 || kx > sinir || ky > sinir || tasma > 1.2 || dolu < 0.8) kotu.push(im.src.split('/').slice(-2).join('/') + ' kayma ' + kx.toFixed(1) + ',' + ky.toFixed(1) + ' taşma ' + tasma.toFixed(1) + ' dolu ' + dolu.toFixed(2)); }
  return { n, kotu };`;
const gorsel = (sec) => js(OLC.replace('SEC', JSON.stringify(sec)));
const tasan = () => js("const bas = document.querySelector('.mb-durum-yazi'); const baslik = bas && bas.scrollWidth > bas.clientWidth ? ['başlık ' + bas.scrollWidth + '>' + bas.clientWidth] : []; const kesik = [...document.querySelectorAll('.mbk b, .mbk small, .mbk span, .mb-tarif b, .mb-tarif span, .mb-w dd')].filter((e) => e.offsetParent && e.textContent.trim() && !e.querySelector('img') && (e.closest('.mbk-satir, .mbk-ogun, .mbk, .mb-tarif, .mb-w').getBoundingClientRect().right + 1 < e.getBoundingClientRect().right) && !e.closest('.mbk-kaydir')).map((e) => 'kesik ' + e.textContent.slice(0, 40)); return [...baslik, ...kesik, ...[...document.querySelectorAll('.mbk, .mb-tarif, .mb-w')].flatMap((k) => [...k.querySelectorAll('b, small, span, button, dd, dt, p, li')].filter((e) => e.offsetParent && !e.closest('.mbk-kaydir') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && !e.querySelector('img')).map((e) => k.className + ' > ' + e.className + ': ' + e.textContent.slice(0, 40) + ' ' + e.scrollWidth + '>' + e.clientWidth))];");
test('bütün kutularda görseller kabın tam ortasında ve bütün; yazı taşmaz (320 px, iki tema)', { skip: atla, timeout: 240000 }, async () => {
  await t.cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 780, deviceScaleFactor: 1, mobile: true }); let toplam = 0; const kotu = [];
  for (const [tema, sorular] of [['acik', ['hangi menüler var', 'Ege sofrası menüsünde ne var', 'evde yumurta domates var ne yapayım', 'menemen tarifi', 'Çokonat kaç kalori', 'yoğurt kaç kalori', 'havuç kaç kalori', 'sütlaç kaç kalori', 'muz mu havuç mu', 'dün ne yedim', '2 yumurta 1 simit kaç kalori', 'en çok protein hangi besinde']], ['koyu', ['bütçe dostu menüler', 'ayran kaç kalori', 'yüksek proteinli menüler']]]) {
    await js(`document.documentElement.dataset.tema = '${tema}'; return 1;`);
    for (const q of sorular) { await sor(q); const r = await gorsel('.mbk-foto .kf, .mb-tarif-foto, .mb-td-foto'); toplam += r.n; kotu.push(...r.kotu); kotu.push(...(await tasan()).map((x) => `yazı ${x}`)); }
  }
  assert.deepEqual([...new Set(kotu)], []); assert.ok(toplam > 40, `${toplam} görsel ölçüldü`);
});
test('en kötü kenar boşluklu dosyalar da ortalanır: dolu alanı dar ya da kaymış bütün görseller', { skip: atla, timeout: 180000 }, async () => {
  const r = await js(`const F = await import('/js/foods.js'); await F.paketliYukle(); const Y = await import('/js/yemekGorsel.js'); const K = await import('/js/mebraKutu.js'); const T = await import('/js/tarifler.js');
    const src = [...new Set([...F.FOODS.map((b) => (b.gt ? 'img/urun/tur/' + b.gt + '.webp' : Y.yemekGorseli(b.id)?.kucuk)), ...T.tarifler().map((x) => Y.tarifGorseli(x.id)?.kucuk)].filter(Boolean))]; const olcu = [];
    for (let i = 0; i < src.length; i += 40) await Promise.all(src.slice(i, i + 40).map(async (s) => { let a = null; /* yüklü makinede decode() geçici olarak reddedebilir; gerçekten bozuk dosya üç denemede de okunamaz */ for (let d = 0; d < 3 && !a; d++) { const im = new Image(); await new Promise((r) => { im.onload = im.onerror = r; im.src = s; }); await im.decode().catch(() => {}); a = K.doluAlan(im); if (!a) await new Promise((r) => setTimeout(r, 200)); } olcu.push([s, a ? Math.max(Math.abs(a.x), Math.abs(a.y)) + Math.max(0, 0.75 - Math.max(a.en, a.boy)) : 9]); }));
    const kotu = olcu.sort((a, b) => b[1] - a[1]).slice(0, 60); const kok = document.createElement('div'); kok.id = 'olcum'; kok.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;display:flex;flex-wrap:wrap;gap:4px;background:#888';
    for (const [s] of kotu) for (const d of [true, false]) { const f = document.createElement('span'); f.className = 'mbk-foto'; f.innerHTML = '<span class="kf" style="border-radius:' + (d ? '50%' : '14px') + '"><img alt=""></span>'; const im = f.querySelector('img'); im.src = s; kok.append(f); K.ortala(im, { yuvarlak: d }); } document.body.append(kok); return { dosya: src.length, okunamayan: olcu.filter((x) => x[1] === 9).map((x) => x[0]) };`);
  assert.ok(r.dosya > 800, `${r.dosya}`); assert.deepEqual(r.okunamayan, []); const o = await gorsel('#olcum .kf'); await js("document.querySelector('#olcum').remove(); return 1;"); assert.equal(o.n, 120); assert.deepEqual(o.kotu, []);
});

// Resimli cevaplar (23 Aralık): öğüt, seçilebilir yiyecek, plan, uyku, kilo, program ve içecek karşılaştırması. Dar ekran, iki tema, büyük yazı.
const SIGAR = `const k = ${K}; const R = k.getBoundingClientRect(); const kotu = []; for (const e of k.querySelectorAll('*')) { if (!e.offsetParent || e.closest('svg') || e.closest('details:not([open]) > :not(summary)')) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > R.right + 1 || r.left < R.left - 1) && !e.closest('.mbk-foto')) kotu.push('taşan ' + e.className + ' ' + e.textContent.trim().slice(0, 24)); if (!e.children.length && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') kotu.push('kesik ' + e.textContent.trim().slice(0, 24)); }
  const y = [...k.querySelectorAll('b, small, strong, h4, p, .mbk-cift-s span')].filter((e) => e.offsetParent && e.textContent.trim() && !e.closest('details')).map((e) => [e, e.getBoundingClientRect()]); for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) { const [a, p] = y[i], [b, q] = y[j]; if (a.contains(b) || b.contains(a)) continue; const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (w > 2 && h > 3) kotu.push('üst üste ' + a.textContent.trim().slice(0, 16) + ' / ' + b.textContent.trim().slice(0, 16)); }
  for (const d of k.querySelectorAll('button, summary')) if (d.offsetParent && d.offsetHeight < 44 && !d.closest('.mbk-ogun')) kotu.push('küçük düğme ' + d.offsetHeight + ' ' + d.textContent.trim().slice(0, 16));
  return { tip: [...k.classList].filter((c) => c.startsWith('mbk-')).join('+'), kotu: [...new Set(kotu)].slice(0, 6), punto: parseFloat(getComputedStyle(k).fontSize), sayfa: document.documentElement.scrollWidth - innerWidth };`;
const SPOR_VAR = existsSync(new URL('../js/antrenmanKutuphane.js', import.meta.url)); // spor listesi ayrı daldan gelir
test('resimli cevaplar 320 px’te, iki temada ve büyük yazıda taşmaz, üst üste binmez, görseller ortada', { skip: atla, timeout: 400000 }, async () => {
  await t.cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 780, deviceScaleFactor: 1, mobile: true }); const kotu = []; const tipler = new Set(); let n = 0;
  const SORU = ['yarın akşam düğün var ne yapacağım', 'gece acıktım ne yesem', 'yarın için bana menü çıkar mısın', 'haftalık yemek listesi yap', 'bu gece nasıl uyumuşum', 'son bir ayda kaç kilo verdim', 'spor programı yap bana', 'haftalık alışveriş listesi çıkar', 'kola zero ile normal kola farkı', 'cola light ile zero farkı', 'şekersiz ice tea mi normal mi', 'red bull şekersiz sağlıklı mı', ...(SPOR_VAR ? ['kalça köprüsü nasıl yapılır', '10 dakikalık antrenman öner'] : [])];
  for (const q of SORU) { await sor(q); for (const buyuk of [1, 1.3]) for (const tema of ['acik', 'koyu']) { await js(`document.documentElement.dataset.tema = '${tema}'; ${K}.style.zoom = ''; let s = document.querySelector('#buyuk'); if (!s) { s = document.createElement('style'); s.id = 'buyuk'; document.head.append(s); } s.textContent = ${buyuk} > 1 ? 'html { -webkit-text-size-adjust: 130% !important; text-size-adjust: 130% !important; } body { -webkit-text-size-adjust: 130% !important; text-size-adjust: 130% !important; }' : ''; return 1;`); await bekle(250);
    const r = await js(SIGAR); tipler.add(r.tip); if (r.sayfa > 0) kotu.push(`${q}: sayfa ${r.sayfa} px taşıyor`); kotu.push(...r.kotu.map((x) => `${q} [${buyuk} ${tema}] ${x}`)); }
    const g = await gorsel('.mbk-foto .kf'); n += g.n; kotu.push(...g.kotu); }
  await js("document.querySelector('#buyuk')?.remove(); return 1;"); assert.deepEqual([...new Set(kotu)], []); assert.ok(tipler.size >= 7, [...tipler].join()); assert.ok(n > 60, `${n}`); assert.deepEqual(t.hatalar, []);
});
test('içecek kutusu: Zero ve Light arasında geçilir, sayılar değişir', { skip: atla, timeout: 60000 }, async () => {
  await sor('kola zero içsem olur mu'); const yazi = () => js(`return ${K}.innerText`); assert.match(await yazi(), /139[\s\S]*12 küp şeker[\s\S]*Sukraloz/); await bas('Light'); const y = await yazi(); assert.match(y, /Aspartam[\s\S]*42 mg[\s\S]*fenilalanin/); assert.equal(await js(`return ${K}.querySelectorAll('.mbk-kup:not(.yok) i').length`), 12);
});
