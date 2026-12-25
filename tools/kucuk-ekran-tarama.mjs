#!/usr/bin/env node
// Küçük telefon ve büyük yazı taraması (23 Aralık 2026; kullanıcı: annesinin Samsung S22'sinde adım sayacı kutusundan taşmıştı).
//   node tools/kucuk-ekran-tarama.mjs                         → 360×780 yazı %130 ve 320×640 yazı %100, bütün yerler
//   node tools/kucuk-ekran-tarama.mjs --ayar 360x780@150 --parca 1/2 --sadece bugun,adim --cikti klasör
// Yazı büyütme Android WebView'daki gibi yapılır: telefonun yazı boyutu ayarı (textZoom) HER yazıyı çarpar; rem, px ve vw ayrımı yok.
// html font-size'ı büyütmek bunu göstermez (vw ve px yerinde kalır), "min(2rem, 7.9vw)" gibi sınırlar denetimde tutar, telefonda tutmaz.
// Her yazı parçası (kayan alanın içindekiler dahil, bütün sayfa) için:
//   ekran-disi   yazı ekranın yanından çıkıyor             kirpilan     yazının bir kısmı kutusunun kenarında kesiliyor
//   kutudan-tasan yazı zeminli kutusunun dışına çıkıyor    kisalan-sayi rakam "…" ile kesiliyor
//   cizim-ustunde yazı, küçük çizimdeki yazıya biniyor
//   sayfa-yatay  sayfa yana kayıyor                        ust-uste     iki yazı üst üste (tools/ust-uste.mjs OLC)
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';
import { YERLER } from './tasma-denetimi.mjs';
import { OLC as UST_USTE } from './ust-uste.mjs';
import { SAAT_VERI } from './saat-ornek.mjs';

const W = 'const W = (ms) => new Promise((r) => setTimeout(r, ms));';
const m = (yol, kod) => `${W} const m = await import('${yol}'); const a = (await import('/js/store.js')).anahtar(); ${kod}`;
const MB = `${W} const T = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (T.T.durum !== 'kose' || T.T.mesgul); i++) await W(100); await T.sohbetiAc(); await W(1500);`;
const TUR = `${W} await (await import('/js/turkiyeEkran.js')).turkiyeAc(); await W(1200); for (const b of document.querySelectorAll('.tt-varis [data-tt-geri]')) b.click(); await W(600);`;
// Turun ilk açılışı (tanıtım, başlangıç ili) ve yol ayrımı: kayıt o an için değişir, ekran açılınca eski tur geri konur
const ilkTur = (tanitim, sonra = '', kur = '') => `${W} const { store, anahtar } = await import('/js/store.js'); const Y = await import('/js/turkiyeTur.js'); const eski = store.get().turkiye;
  store.sessiz((s) => { const a = anahtar(); delete s.turkiye; s.turTanitim = ${tanitim}; ${kur} }); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); await W(1800); ${sonra} store.sessiz((s) => { s.turkiye = eski; s.turTanitim = 4; });`;
// tasma-denetimi.mjs YERLER'de olmayan ekranlar
export const EK_YERLER = [
  ...['kiloAc', 'adimAc', 'uykuAc', 'suAc', 'hareketAc'].map((f) => [`elle-${f}`, 'bugun', m('/js/elleGiris.js', `m.${f}(); await W(400);`)]),
  ...['nabizAc', 'tansiyonAc', 'yagAc'].map((f) => [`elle-${f}`, 'bugun', m('/js/elleSaglik.js', `m.${f}(); await W(400);`)]),
  ['elle-gir', 'bugun', m('/js/elleGir.js', 'await m.elleGirAc(); await W(400);')],
  ['adim-30', 'bugun', m('/js/adimEkran.js', "m.adimDetayAc(a); await W(700); document.querySelector('[data-adim-donem=\"30\"]').click(); await W(400);")],
  ['turkiye', 'bugun', TUR], ['turkiye-bolgeler', 'bugun', `${TUR} document.querySelector('[data-bolgeler]')?.click(); await W(700);`],
  ['turkiye-tanitim', 'bugun', ilkTur(0)], ['turkiye-basla', 'bugun', ilkTur(4, "document.querySelector('.yk-il')?.click(); await W(400);")],
  ['turkiye-yon', 'bugun', ilkTur(4, "document.querySelector('[data-ayrim]').click(); await W(900);", 'Y.basla(s, 34, a); s.turkiye.varis = null; s.turkiye.haber = null; Y.goruldu(s);')],
  ['turkiye-gec', 'bugun', `${TUR} document.querySelector('[data-gec]')?.click(); await W(900);`],
  ['turkiye-pasaport', 'bugun', `${TUR} document.querySelector('[data-pasaport]').click(); await W(2000);`],
  ['turkiye-sehir', 'bugun', `${TUR} (await import('/js/turkiyeGeziEkran.js')).sehirAc(34); await W(1500);`],
  ['turkiye-hikaye', 'bugun', `${TUR} await (await import('/js/turkiyeHikaye.js')).hikayeAc(34); await W(1800);`],
  ['bahcem', 'bugun', m('/js/bahceEkran.js', 'await m.bahceAc(); await W(2500);')],
  ['spor', 'bugun', m('/js/sporEkran.js', 'await m.sporAc(); await W(600);')],
  ['rozetler', 'bugun', m('/js/rozet.js', 'm.rozetlerAc(); await W(500);')], ['rozet', 'bugun', m('/js/rozet.js', 'm.rozetAc(m.ROZETLER[0].id); await W(500);')],
  ['hikayem', 'bugun', m('/js/hikayemEkran.js', 'await m.hikayemAc(); await W(1500);')],
  ['tariflerim', 'ogunler', m('/js/tarifEkran.js', 'm.tariflerimAc(); await W(400);')],
  ['alisveris', 'ogunler', m('/js/haftalikEkran.js', 'await m.alisverisAc(); await W(500);')],
  ['ozel-yemek', 'ogunler', m('/js/yemekSec.js', 'm.ozelYemekAc({}); await W(400);')], ['el-rehberi', 'ogunler', m('/js/yemekSec.js', 'm.elRehberiAc(); await W(400);')],
  ['yemek-ekle-yemek', 'ogunler', m('/js/yemekSec.js', "m.yemekEkleAc({ tarih: a, ogun: 'aksam' }); await W(700); document.querySelector('.sayfa [data-tur=\"yemek\"]')?.click(); await W(900);")],
  ['gunu-tamamla', 'bugun', m('/js/program.js', 'm.gunuTamamlaAc(a); await W(500);')],
  ['neler-yeni', 'bugun', m('/js/surumNotlari.js', "await m.nelerYeniAc({ surum: '1.20.6' }); await W(1200);")],
  ['eger-planlari', 'bugun', m('/js/kocEkran.js', 'm.egerPlanlariAc(); await W(400);')],
  ['takvim', 'bugun', m('/js/ui.js', 'm.takvimAc({ deger: a }); await W(400);')], ['csv', 'daha', m('/js/raporEkran.js', 'm.csvAc(); await W(400);')],
  ['su-ayar', 'daha', m('/js/sayfalar.js', 'm.suAyarAc(); await W(400);')], ['yag-ayrinti', 'vucut', m('/js/views/vucut.js', 'm.yagAyrintisiAc(); await W(500);')],
  ['magaza', 'daha', m('/js/bedenEkran.js', 'm.magazaAc(); await W(500);')], ['saat-bagla', 'daha', m('/js/saatEkran.js', 'm.saatBaglaAc(); await W(600);')],
  // Sağlık panosu, uyku ve ölçü ekranları saat verisiyle; yol kartları ve resimli anlatım
  ['saglik-pano', 'vucut?bolum=saglik', `${W} ${SAAT_VERI} await W(400);`],
  ...['uyku', 'kalp', 'spo2', 'hrv', 'hareket', 'mesafe'].map((x) => [`saat-${x}`, 'vucut?bolum=saglik', `${W} ${SAAT_VERI} (await import('/js/saglikEkran.js')).saglikAc('${x}'); await W(500);`]),
  ['saat-yol-huawei', 'daha', m('/js/saatEkran.js', "m.saatBaglaAc({ secili: 'huawei' }); await W(600);")], ['saat-yol-apple', 'daha', m('/js/saatEkran.js', "m.saatBaglaAc({ secili: 'apple' }); await W(600);")],
  ['tel-oneri', 'daha', m('/js/telefonOner.js', "(await import('/js/saatEkran.js')).stil(); const s = (await import('/js/ui.js')).sayfaAc({ baslik: 'Adım', icerik: m.telKarti() }); await W(500);")],
  ...['huawei', 'huawei:dosya', 'huawei:healthsync', 'apple', 'apple:kestirme', 'diger:telefon'].map((x) => [`nasil-${x.replace(':', '-')}`, 'daha', m('/js/nasilYap.js', `const [id, yolId] = '${x}'.split(':'); m.nasilAc({ id, yolId }); await W(500);`)]),
  ['bilgi-karti', 'bugun', m('/js/hikaye.js', "m.hikayeAcId('kalori'); await W(1500);")], ['bilgi-karti-adim', 'bugun', m('/js/hikaye.js', "m.hikayeAcId('adim'); await W(1500);")],
  ['mebran-acilis', 'bugun', MB],
  ...['Bugün kaç kalori aldım?', 'Kaç adım attım?', 'Bu hafta nasıl geçti?', 'Kahvaltıda ne yiyeyim?'].map((q, i) => [`mebran-soru-${i + 1}`, 'bugun', `${MB} const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); await W(4500);`]),
];

// Sayfada çalışır: bütün yazı parçaları. Kaydırma gerekmez, yalnız yerleşim ölçülür. Bilerek kırpılanlar sayılmaz: dönen seçim çarkı ve kayan cetvel,
// Mebran'ın sırayla dönen durum sözü, sürüklenen harita, anlatımdaki çizilmiş telefonun aşağı doğru solan satırları
/** secici: yalnız bu öğenin içi ölçülür (yoksa en üstteki sayfa) */
export const tasmaOlc = (secici = '') => `(() => {
  const EN = innerWidth, sorun = [], gorulen = new Set();
  const kok = ${secici ? `document.querySelector(${JSON.stringify(secici)})` : ''} ${secici ? '' : `[...document.querySelectorAll('.kurulum, .mb-sohbet.acik, .sayfa, .tt-kat, .hikaye')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.width && getComputedStyle(e).visibility !== 'hidden'; }).at(-1) || document.body`};
  const ad = (e) => { const c = (x) => String(x.getAttribute?.('class') || '').trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.'); const u = e.parentElement; return e.tagName.toLowerCase() + (c(e) ? '.' + c(e) : '') + (c(e) || !u ? '' : ' < ' + u.tagName.toLowerCase() + '.' + c(u)); };
  const ekle = (tur, e, yazi, olcu) => { const k = tur + ad(e); if (gorulen.has(k)) return; gorulen.add(k); e.setAttribute('data-tasma', ''); sorun.push({ tur, oge: ad(e), yazi: yazi.trim().replace(/\\s+/g, ' ').slice(0, 40), olcu }); };
  if (document.scrollingElement.scrollWidth > EN + 1) sorun.push({ tur: 'sayfa-yatay', oge: 'sayfa', yazi: '', olcu: document.scrollingElement.scrollWidth + ' > ' + EN });
  const gor = (e) => { if (e.checkVisibility && !e.checkVisibility()) return false; for (let a = e; a && a !== document.documentElement; a = a.parentElement) { const s = getComputedStyle(a); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) return false; } return true; };
  const zeminli = (s) => { const al = /rgba?\\(([^)]+)\\)/.exec(s.backgroundColor)?.[1].split(/[ ,/]+/).map(Number); const dolu = s.backgroundColor.startsWith('color(') ? !/\\/ 0\\)/.test(s.backgroundColor) : al && (al.length < 4 || al[3] > .02); return dolu || s.backgroundImage !== 'none' || (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0) || s.boxShadow !== 'none'; };
  const htmlYazi = [], cizimYazi = [];
  const y = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
  for (let n; (n = y.nextNode());) {
    const e = n.parentElement; if (!n.data.trim() || !e || e.closest('.gizli-metin, .sr-only, script, style, option, title, desc, .mb-top, .eg-cark-ic, .ct-rakam, .krs-rakam, .mb-durum-yazi, .tt-h text, .tt-pin em, .ny-ekran .ny-satir:not(.yan), .ny-ekran .ny-karolar') || !gor(e)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const q = [...rg.getClientRects()].filter((r) => r.width > 1 && r.height > 1); if (!q.length) continue;
    const svg = e.closest('svg');
    const b = svg ? e.getBoundingClientRect() : { left: Math.min(...q.map((r) => r.left)), right: Math.max(...q.map((r) => r.right)), top: Math.min(...q.map((r) => r.top)), bottom: Math.max(...q.map((r) => r.bottom)) };
    if (b.right - b.left < 2) continue;
    if (!svg) htmlYazi.push([e, n.data, q]); else if (svg.getBoundingClientRect().width < 90) cizimYazi.push([e, n.data, b]);
    const fs = parseFloat(getComputedStyle(e).fontSize), pay = Math.max(0, Math.min(...q.map((r) => r.height)) - fs) / 2 + fs * .14; // satır kutusundaki boşluk ve harfin üst alt payı
    const ust = b.top + pay, alt = b.bottom - pay, o = (r) => [Math.round(b.left), Math.round(b.right)].join('–') + ' / ' + [Math.round(r.left), Math.round(r.right)].join('–') + ' dikey ' + [Math.round(ust), Math.round(alt)].join('–') + ' / ' + [Math.round(r.top), Math.round(r.bottom)].join('–') + ' ' + fs.toFixed(0) + 'px';
    let kayX = false, kayY = false, kutu = false, son = false;
    for (let a = e; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a); if (s.display === 'contents' || (s.display === 'inline' && a !== e)) continue;
      const ab = a.getBoundingClientRect(), kX = s.overflowX, kY = s.overflowY;
      if (!ab.width || !ab.height) continue;
      if (ab.width <= 1.5 && ab.height <= 1.5) { son = true; break; } // yalnız ekran okuyucuya
      if (/auto|scroll/.test(kX) && a.scrollWidth > a.clientWidth + 1) kayX = true;
      if (/auto|scroll/.test(kY) && a.scrollHeight > a.clientHeight + 1) kayY = true;
      const uc = s.textOverflow === 'ellipsis' && kX !== 'visible';
      if (uc && a.scrollWidth > a.clientWidth + 1) { if (/\\d[\\d.,]*\\s*(kcal|g|ml|L|kg|cm|adım|dk|sa)(?![a-zA-ZçğıöşüÇĞİÖŞÜ])|^[\\s\\d.,%/]+$/.test(n.data) && b.right > ab.right + 1) ekle('kisalan-sayi', e, n.data, o(ab)); son = true; break; }
      if (s.webkitLineClamp !== 'none' && s.webkitLineClamp) { son = true; break; }
      const yanda = !kayX && (b.right > ab.right + 1.5 || b.left < ab.left - 1.5), dik = !kayY && (alt > ab.bottom + 1.5 || ust < ab.top - 1.5);
      if ((kX === 'hidden' || kX === 'clip') && yanda || (kY === 'hidden' || kY === 'clip') && dik) { ekle('kirpilan', e, n.data, o(ab)); son = true; break; }
      if (!kutu && !svg && zeminli(s)) { kutu = true; const ic = Math.min(4, parseFloat(s.paddingRight) || 0, parseFloat(s.paddingLeft) || 0), yapisik = !kayX && /\\d/.test(n.data) && ab.width > 60 && (b.right > ab.right - ic + 1 || b.left < ab.left + ic - 1); if ((yanda || dik || yapisik) && !(ab.height < 24 && ab.width < 24)) { ekle('kutudan-tasan', e, n.data, o(ab) + ' ' + ad(a)); son = true; break; } }
      if (s.position === 'fixed') break;
    }
    if (!son && !kayX && (b.right > EN + 1 || b.left < -1)) ekle('ekran-disi', e, n.data, o({ left: 0, right: EN, top: 0, bottom: 0 }));
  }
  // Çizimin içindeki yazı (yüzde halkası) komşu yazının üstünde: çizim yazısı ayarla büyümez, yanındaki büyür
  for (const [e, yazi, b] of cizimYazi) for (const [e2, yazi2, q] of htmlYazi) if (e.closest('svg').parentElement.contains(e2) && q.some((r) => Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1.5 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 6)) ekle('cizim-ustunde', e2, yazi2 + ' ile ' + yazi, '');
  for (const e of kok.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), textarea')) if (e.value && gor(e) && e.getBoundingClientRect().width > 2 && e.scrollWidth > e.clientWidth + 2 && e.tagName === 'INPUT') ekle('kirpilan', e, e.value, e.scrollWidth + ' > ' + e.clientWidth);
  return sorun;
})()`;
export const TASMA_OLC = tasmaOlc();
/** Telefonun yazı boyutu ayarı: Android WebView'daki textZoom gibi her yazıyı çarpar */
export const yaziBuyut = (oran) => `(() => { const k = () => { const h = document.documentElement; if (!h || document.querySelector('#yazi-buyut')) return !!h; const s = document.createElement('style'); s.id = 'yazi-buyut'; s.textContent = 'html, body { -webkit-text-size-adjust: ${oran}% !important; text-size-adjust: ${oran}% !important; }'; h.append(s); return true; }; if (${oran} !== 100 && !k()) { const g = new MutationObserver(() => k() && g.disconnect()); g.observe(document, { childList: true }); } })()`;
// Adım: beş haneli gün; Health Connect kaynağı ve saatlik dağılım (telefondaki gibi)
export const buyukGun = (adim) => `const { store, anahtar, gun } = await import('/js/store.js'); const S = await import('/js/surum.js'); const Y = await import('/js/turkiyeTur.js');
  store.guncelle((s) => { const a = anahtar(), g = gun(a); s.gorulenSurum = S.SURUM; g.adim = ${adim}; g.adimKaynak = 'hc'; g.adimSaatlik = Array.from({ length: 24 }, (_, i) => (i > 6 && i < 22 ? Math.round(${adim} / 15) : 0));
    const bas = Object.keys(s.gunler).sort()[0]; s.turTanitim = 4; Y.basla(s, 34, bas); Y.isle(s, a); s.turkiye.varis = null; s.turkiye.haber = null; Y.goruldu(s); }); return 1;`;

// Baştan tasarlanan ekranlar (23 Aralık 2026): bulunan taşma yazılır ama denetimi düşürmez. O işler birleşince bu satırlar silinir.
export const BEKLEYEN = [];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? v : process.argv[i + 1]; };
  const AYAR = arg('ayar', '360x780@130,320x640@100').split(',').map((x) => /^(\d+)x(\d+)@(\d+)$/.exec(x).slice(1).map(Number));
  const [pn, pt] = arg('parca', '1/1').split('/').map(Number), sadece = arg('sadece', '')?.split(',').filter(Boolean), CIKTI = arg('cikti', ''), ADIM = +arg('adim', 12345), HEPSI = process.argv.includes('--hepsini-cek'), USTUSTE = !process.argv.includes('--binmesiz');
  if (CIKTI) await mkdir(CIKTI, { recursive: true });
  const yerler = [...YERLER, ...EK_YERLER].filter(([ad]) => !sadece.length || sadece.includes(ad)).filter((_, i) => i % pt === pn - 1);
  let toplam = 0;
  for (const [w, h, yazi] of AYAR) {
    const t = await tarayiciAc({ genislik: w, yukseklik: h, olcek: 2 }), { js, git, kapat, cdp, boyut } = t, satir = []; let n = 0;
    await boyut(w, h, 2, true); await cdp('Page.addScriptToEvaluateOnNewDocument', { source: yaziBuyut(yazi) });
    await git('/?hazirla#/daha'); await profilYukle(js, 'demo', 'acik'); await js(buyukGun(ADIM));
    const carpan = await js("const e = document.createElement('span'); e.style.cssText = 'position:absolute;visibility:hidden;font:400 4vw monospace'; e.textContent = '0000000000'; document.body.append(e); const c = document.createElement('canvas').getContext('2d'); c.font = '400 ' + innerWidth * .04 + 'px monospace'; const o = e.getBoundingClientRect().width / c.measureText('0000000000').width; e.remove(); return Math.round(o * 100);");
    if (Math.abs(carpan - yazi) > 3) { console.log(`Yazı büyütme çalışmadı: %${carpan}, beklenen %${yazi}`); process.exit(2); }
    for (const [ad, rota, hazirla] of yerler) {
      try {
        await git(`/?c=${++n}#/${rota}`); await bekle(350);
        if (hazirla) { await js(hazirla); await bekle(450); }
        const bul = (await js('return ' + TASMA_OLC)).map((s) => ({ ...s, ad }));
        if (USTUSTE) {
          const boy = await js("const s = [...document.querySelectorAll('.mb-sohbet.acik .mb-akis, .sayfa .sayfa-govde')].at(-1) || document.scrollingElement; globalThis.__k = s; return [s.scrollHeight, s.clientHeight];"), g = new Set();
          for (let k = 0; k < Math.min(7, Math.ceil(boy[0] / boy[1])); k++) { await js(`__k.scrollTop = ${k * boy[1] * 0.85};`); await bekle(60); for (const s of await js(UST_USTE)) if (s.tur === 'ust-uste') { const a = s.ayrinti.replace(/ \d+x\d+ @-?\d+$/, ''); if (!g.has(a)) { g.add(a); bul.push({ ad, tur: 'ust-uste', oge: '', yazi: a, olcu: s.ayrinti.slice(a.length) }); } } }
          await js('__k.scrollTop = 0;');
        }
        satir.push(...bul);
        if (CIKTI && (bul.length || HEPSI)) { await js("document.querySelector('[data-tasma]')?.scrollIntoView({ block: 'center' });"); await bekle(250); const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); await writeFile(join(CIKTI, `${w}-${yazi}-${ad}.jpg`), Buffer.from(data, 'base64')); }
      } catch (e) { satir.push({ ad, tur: 'acilmadi', oge: '', yazi: '', olcu: String(e.message).slice(0, 160) }); }
    }
    // İlk açılış: kurulumun bütün ekranları (kayıtsız telefon)
    if (pn === pt && (!sadece.length || sadece.includes('kurulum'))) {
      await js("const { store } = await import('/js/store.js'); store.sifirla(); localStorage.clear(); await new Promise((r) => setTimeout(r, 200));"); await git(`/?k=${++n}#/`);
      const olc = (e) => async () => { await bekle(500); const bul = (await js('return ' + TASMA_OLC)).map((s) => ({ ...s, ad: 'kurulum-' + e })); satir.push(...bul); if (CIKTI && (bul.length || HEPSI)) { const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); await writeFile(join(CIKTI, `${w}-${yazi}-kurulum-${e}.jpg`), Buffer.from(data, 'base64')); } };
      const r = await kurulumuGec({ js, bekle }, { once: Object.fromEntries(['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'saglik', 'hiz', 'plan'].map((e) => [e, olc(e)])) });
      if (r.ekranlar.length < 11) satir.push({ ad: 'kurulum', tur: 'acilmadi', oge: '', yazi: '', olcu: r.ekranlar.map((x) => x.ekran).join(',') });
      await olc('ilk-gun')();
    }
    const bekler = (s) => BEKLEYEN.some((x) => x.test(s.ad)), kalan = satir.filter((s) => !bekler(s)); toplam += kalan.length;
    const metin = satir.map((s) => `${bekler(s) ? '(bekliyor) ' : ''}${s.ad} [${s.tur}] ${s.oge} "${s.yazi}" ${s.olcu}`);
    console.log(`== ${w}×${h}, yazı %${yazi}: ${kalan.length} bulgu, ${satir.length - kalan.length} bekleyen, ${yerler.length} yer`); for (const s of metin) console.log('  ✗ ' + s);
    if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 5).join(' | '));
    if (CIKTI) await writeFile(join(CIKTI, `${w}-${yazi}-${pn}.txt`), metin.join('\n') + '\n');
    await kapat();
  }
  process.exit(toplam ? 1 : 0);
}
