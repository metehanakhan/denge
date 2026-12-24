#!/usr/bin/env node
// Kiloa (eski adı Denge) duman testi: gerçek tarayıcıda uçtan uca akış.
//   kurulum → yemek ekle → tartı → ölçü → haftalık menü → yedek al → sıfırla → yedeği yükle → 1.0 yedeğiyle her ekran → açılış süresi
//
// Bağımlılık yok: Node 22+ (yerleşik WebSocket ve fetch) ve bilgisayardaki Chrome/Edge, DevTools protokolüyle sürülür.
// (Playwright aynı işi yapar ama tarayıcı indirmesi ve npm bağımlılığı ister; proje kuralı gereği bundan kaçındık.)
//
// Kullanım:  node tools/duman-testi.mjs            → testler
//            node tools/duman-testi.mjs --ekran    → ayrıca docs/ekran/*.png ekran görüntüleri
//            CHROME=/yol/chrome node tools/duman-testi.mjs
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const EKRAN = process.argv.includes('--ekran');
const { ADRES, chrome, cdp, js, git, kapat, hatalar, indirme } = await tarayiciAc({ genislik: 412, yukseklik: 915 });
async function ekranGoruntusu(ad) {
  if (!EKRAN) return;
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  await mkdir(join(KOK, 'docs', 'ekran'), { recursive: true });
  await writeFile(join(KOK, 'docs', 'ekran', ad + '.png'), Buffer.from(data, 'base64'));
}

// ---------- Adımlar ----------
const sonuclar = [];
// ADIM=<sözcük>: yalnız adında o sözcük geçen adımlar (yerelde tek adımı denemek için; bulut hepsini koşar)
async function adim(ad, fn) {
  if (process.env.ADIM && !new RegExp(process.env.ADIM, 'i').test(ad)) return;
  const t0 = Date.now();
  try { await fn(); sonuclar.push({ ad, tamam: true, ms: Date.now() - t0 }); console.log(`  ✓ ${ad}`); }
  catch (e) { sonuclar.push({ ad, tamam: false, hata: e.message }); console.log(`  ✗ ${ad}: ${e.message}`); }
}
const dogrula = (kosul, mesaj) => { if (!kosul) throw new Error(mesaj); };
const tikla = (secici) => js(`const e = document.querySelector(${JSON.stringify(secici)}); if (!e) throw new Error('yok: ' + ${JSON.stringify(secici)}); e.click();`);
const yaz = (secici, deger) => js(`const e = document.querySelector(${JSON.stringify(secici)}); e.value = ${JSON.stringify(String(deger))}; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));`);
const veri = () => js(`return JSON.parse(JSON.stringify((await import('/js/store.js')).store.get()))`);
const turlariKapat = () => js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; }); document.querySelector('.tur-kok')?.remove(); document.querySelector('.hk-kapat')?.click();`);

console.log(`Kiloa duman testi · ${ADRES} · ${chrome.split(/[\\/]/).pop()}`);
await git('/');

await adim('Kurulum: karşılama ve 9 soru "n / 9", her ekranda tek soru, cetvel klavyesiz değer girer, taslak saklanır', async () => {
  const { kurulumuGec } = await import('./kurulum-gec.mjs');
  // Kilo sorusundan sonra uygulama kapanırsa (yeniden yükleme) taslaktan aynı yere döner
  const r1 = await kurulumuGec({ js, bekle }, { ad: 'Duman', dur: 'kilo' });
  await bekle(500);
  await git('/?taslak=1'); await bekle(900);
  const don = await js(`return { ekran: [...(document.querySelector('.kurulum')?.classList || [])].find((c) => c.startsWith('k-') && !c.startsWith('k-gir')), kilo: JSON.parse(localStorage.getItem('denge.kurulum') || '{}').t?.kilo }`);
  dogrula(don.ekran === 'k-saglik' && don.kilo === 114, 'taslaktan dönüş: ' + JSON.stringify(don));
  const r2 = await kurulumuGec({ js, bekle }, { ad: 'Duman' });
  const r = { ekranlar: [...r1.ekranlar, ...r2.ekranlar], cetvel: { ...r1.cetvel, ...r2.cetvel } };
  const ekranlar = r.ekranlar.map((x) => x.ekran);
  // Karşılama (numarasız), 9 soru (ad … hız), ardından hesaplama anı ve "Planın hazır" (numarasız)
  dogrula(ekranlar.join() === 'hosgeldin,ad,cinsiyet,yas,boy,kilo,saglik,hedef,gun,hiz,hesap,plan', 'ekranlar: ' + ekranlar.join(', '));
  const sayaclar = r.ekranlar.slice(0, 10).map((x) => x.sayac);
  dogrula(sayaclar.every((x, i) => x === (i ? `${i} / 9` : '')), 'ilerleme: ' + sayaclar.join(', '));
  const cokSoru = r.ekranlar.filter((x) => x.soru !== 1);
  dogrula(!cokSoru.length, 'tek soru değil: ' + JSON.stringify(cokSoru));
  dogrula(r.cetvel.kilo === '114,0' && r.cetvel.boy === '181', 'cetvel: ' + JSON.stringify(r.cetvel));
  dogrula(await js('return location.hash.startsWith("#/bugun")'), 'kurulum sonunda Bugün açılmadı');
  await bekle(400);
  const v = await veri();
  dogrula(v.profil?.kurulum === true && v.profil.kilo === 114 && v.tarti?.[0]?.kg === 114, 'profil ya da ilk tartı kaydedilmedi');
  await turlariKapat();
  await ekranGoruntusu('bugun');
});

await adim('Yemek ekle (arama → porsiyon → kaydet)', async () => {
  await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ogle' });`);
  await bekle(400);
  await yaz('.sayfa [data-ara]', 'mercimek çorbası'); await bekle(400);
  await js(`const m = (l) => [...document.querySelectorAll(l)].find((x) => /Mercimek çorbası/.test(x.textContent)); const b = m('.sayfa [data-besin], .sayfa [data-id]') || m('.sayfa .liste-ogesi'); if (!b) throw new Error('arama sonucu yok'); b.click();`);
  // Porsiyon ya da ayrıntı sayfası (G: tarifli yemekte, modül tembel yüklenir) açılana kadar bekle, en çok 5 sn
  for (let i = 0; i < 50 && !(await js(`const s = document.querySelectorAll('.sayfa'); return s.length > 1 && !!s[s.length - 1].querySelector('[data-kaydet]');`)); i++) await bekle(100);
  await bekle(200);
  await js(`const s = [...document.querySelectorAll('.sayfa')].pop(); (s.querySelector('[data-kaydet]') || [...s.querySelectorAll('button')].find((b) => /Ekle|Kaydet/.test(b.textContent))).click();`);
  await bekle(400);
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click();`); await bekle(300);
  const v = await veri();
  const bugun = Object.keys(v.gunler).sort().pop();
  dogrula(v.gunler[bugun].ogun.ogle.some((x) => /Mercimek/.test(x.ad) && x.k > 0), 'öğün kaydı yok');
});

await adim('Tartı gir', async () => {
  await js(`const st = await import('/js/store.js'); (await import('/js/sayfalar.js')).tartiAc(st.anahtar(), 114);`);
  await bekle(400);
  await yaz('.sayfa [data-kg]', '113,4'); await tikla('.sayfa [data-kaydet]'); await bekle(400);
  const v = await veri();
  dogrula(v.tarti.at(-1).kg === 113.4, 'tartı güncellenmedi: ' + JSON.stringify(v.tarti.at(-1)));
});

// R6 (OLCUM.md kabul): bel → Bul/Sar/Oku (3 farklı görsel) → cetvelle 117,5 → Kaydet → sonuç −1,0 cm; klavye açılmaz
const cetvelKur = (n, v) => js(`const p = document.querySelector('.olcum-modu [data-cet="${n}"] .ct-pencere'); p.scrollLeft = Math.round((${v} - 10) / 0.5) * 9; p.dispatchEvent(new Event('scroll'));`);
await adim('Ölçüm modu: bel → Bul/Sar/Oku → cetvelle 117,5 → Kaydet → sonuç −1,0 cm', async () => {
  await git('/#/vucut');
  await js(`const { store, anahtar, gunEkle } = await import('/js/store.js'); store.guncelle((s) => { s.olcum = s.olcum.filter((o) => o.bel == null); s.olcum.push({ t: gunEkle(anahtar(), -14), bel: 118.5 }); s.olcum.sort((a, b) => a.t.localeCompare(b.t)); });`);
  await js(`(await import('/js/views/vucut.js')).bolgeAc('bel');`);
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector('.olcum-modu .om-bas')`)); i++) await bekle(100);
  dogrula(await js(`return !!document.querySelector('.olcum-modu .om-olc')`), 'daha önce ölçülen bölgede öğren atlanmadı: ' + await js(`return (document.querySelector('.olcum-modu .om')?.className || 'mod yok') + ' ' + JSON.stringify((await import('/js/store.js')).store.get().olcum.filter((o) => o.bel != null))`));
  await js(`document.querySelector('[data-om-nasil]').click()`); await bekle(400);
  const gorseller = [];
  for (let i = 0; i < 3; i++) {
    gorseller.push(await js(`const m = [...document.querySelectorAll('[data-om-medya] :is(video, img)')].at(-1); return (m.poster || m.src).split('/').pop() + '|' + document.querySelector('[data-om-cumle]').textContent`));
    await js(`document.querySelector('[data-om-ileri]').click()`); await bekle(400);
  }
  dogrula(new Set(gorseller).size === 3, 'Bul/Sar/Oku görselleri aynı: ' + gorseller.join(' , '));
  dogrula(await js(`return !!document.querySelector('.olcum-modu .om-olc') && !!document.querySelector('.ct-hayalet')`), 'ölç ekranı ya da "geçen sefer" işareti yok');
  await cetvelKur(1, 117.5); await bekle(500);
  dogrula(await js(`return document.querySelector('[data-cet="1"] [data-ct-deger]').textContent`) === '117,5', 'cetvel 117,5 göstermiyor');
  dogrula(await js(`return !document.activeElement || !document.activeElement.matches('input:not([type=checkbox]), textarea')`), 'klavye açıldı');
  await js(`document.querySelector('[data-om-kaydet]').click()`); await bekle(500);
  const v = await veri();
  dogrula(v.olcum.some((o) => o.bel === 117.5), 'ölçü kaydedilmedi: ' + JSON.stringify(v.olcum.slice(-2)));
  const deg = await js(`return document.querySelector('.om-degisim')?.textContent || ''`);
  dogrula(/−1,0/.test(deg), 'sonuç ekranı −1,0 cm değil: ' + deg);
  await js(`document.querySelector('[data-om-sonraki]').click()`); await bekle(400);
  dogrula(!(await js(`return !!document.querySelector('.olcum-modu')`)), 'Tamam ölçüm modunu kapatmadı');
  await ekranGoruntusu('vucut');
});

let yedekDosyasi = null;
// Koordinatör denetimi (30 Kasım): "otomatik doldur" içe aktarılmayan bir işlev yüzünden sessizce çalışmıyordu
await adim('Haftalık menü: otomatik doldur → 7 gün → alışveriş listesinde reyon başlıkları', async () => {
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.haftalikPlan; });`);
  const once = hatalar.length;
  await js(`(await import('/js/haftalikEkran.js')).haftalikMenuAc()`); await bekle(400);
  await tikla('.sayfa [data-doldur]'); await bekle(700);
  const v = await veri();
  dogrula(Object.keys(v.haftalikPlan?.gunler || {}).length === 7, 'plan oluşmadı: ' + JSON.stringify(Object.keys(v.haftalikPlan?.gunler || {})));
  dogrula(await js(`return document.querySelectorAll('.sayfa .plan-gun').length`) === 7, 'menüde 7 gün görünmüyor');
  await tikla('.sayfa [data-alisveris]'); await bekle(500);
  const r = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1); return { baslik: [...s.querySelectorAll('section > .pl-baslik')].map((x) => x.textContent.trim()), kalem: s.querySelectorAll('[data-al]').length }`);
  dogrula(r.baslik.length >= 2 && r.kalem >= 5, `alışveriş listesi: ${r.baslik.length} reyon, ${r.kalem} kalem`);
  dogrula(hatalar.length === once, 'sayfa hatası: ' + hatalar.slice(once).join(' | '));
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click();`); await bekle(300);
});

await adim('Yedek al (dosya iner)', async () => {
  await git('/#/daha');
  await js(`(await import('/js/sayfalar.js')).yedekAl();`);
  for (let i = 0; i < 30 && !(await js(`return !!document.querySelector('.sayfa [data-al]')`)); i++) await bekle(100);
  await tikla('.sayfa [data-al]'); // 1.20.2: her yedekte pencere (parola isteğe bağlı); boş parolayla düz JSON iner
  for (let i = 0; i < 75 && !yedekDosyasi; i++) { await bekle(200); yedekDosyasi = (await readdir(indirme)).find((f) => /^kiloa-yedek-.*\.json$/.test(f)) || null; }
  dogrula(yedekDosyasi, 'yedek dosyası inmedi');
  const y = JSON.parse(await readFile(join(indirme, yedekDosyasi), 'utf8'));
  dogrula(y.uygulama === 'denge' && y.veri.v === 3 && y.veri.olcum.length && y.veri.giysiOlcu && typeof y.veri.giysiOlcu === 'object', 'yedek içeriği eksik');
});

await adim('Sıfırla ve yedeği geri yükle', async () => {
  const once = await veri();
  await js(`(await import('/js/store.js')).store.sifirla();`); await bekle(300);
  dogrula(!(await veri()).profil?.kurulum, 'sıfırlanmadı');
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.kurulum = true; });`);
  await git('/#/daha');
  const { root } = await cdp('DOM.getDocument', { depth: -1, pierce: true });
  const { nodeId } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-dosya]' });
  await cdp('DOM.setFileInputFiles', { nodeId, files: [join(indirme, yedekDosyasi)] });
  await js(`document.querySelector('[data-dosya]').dispatchEvent(new Event('change', { bubbles: true }));`);
  await bekle(600);
  // SIRADA 3: yerel confirm yerine uygulamanın onay sayfası
  dogrula(await js(`return /Yedek geri yüklensin mi/.test(document.querySelector('.onay-sayfa')?.getAttribute('aria-label') || '')`), 'onay sayfası açılmadı');
  await js(`document.querySelector('.onay-sayfa [data-onay="1"]').click()`);
  await bekle(800);
  const sonra = await veri();
  dogrula(JSON.stringify(sonra.gunler) === JSON.stringify(once.gunler) && JSON.stringify(sonra.tarti) === JSON.stringify(once.tarti) && JSON.stringify(sonra.olcum) === JSON.stringify(once.olcum), 'geri yüklenen veri farklı');
});

const EKRANLAR = ['bugun', 'ogunler', 'vucut', 'ilerleme', 'daha'];
const ekranlariDolas = async (onEk = '') => {
  for (const e of EKRANLAR) {
    const h0 = hatalar.length;
    await git('/#/' + e);
    const ok = await js(`return document.querySelector('#icerik').innerText.trim().length > 50 && document.documentElement.scrollWidth <= innerWidth`);
    dogrula(ok, `${e} ekranı boş ya da yatay taşıyor`);
    dogrula(hatalar.length === h0, `${e}: konsol hatası: ${hatalar.slice(h0).join(' | ')}`);
    if (onEk) await ekranGoruntusu(onEk + e);
  }
};

await adim('1.0 yedeği: göç ve her ekran', async () => {
  await js(`(await import('/js/store.js')).store.iceAktar(${JSON.stringify(await readFile(join(KOK, 'tests/fixtures/yedek-1.0.json'), 'utf8'))});`);
  const v = await veri();
  dogrula(v.v === 3 && v.program && v.profil.mod === 'kayip' && v.giysiOlcu && !Array.isArray(v.giysiOlcu), 'göç yapılmadı');
  await turlariKapat();
  await ekranlariDolas();
  for (const ac of [`(await import('/js/haftalikEkran.js')).haftalikMenuAc()`, `(await import('/js/modEkran.js')).modlarAc()`, `(await import('/js/raporEkran.js')).raporAc()`, `(await import('/js/kocEkran.js')).egerPlanlariAc()`]) {
    const h0 = hatalar.length;
    await js(ac + ';'); await bekle(400);
    dogrula(hatalar.length === h0, 'sayfa hatası: ' + hatalar.slice(h0).join(' | '));
    await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click();`); await bekle(300);
  }
});

// 22 Aralık: kendiliğinden çıkan tanıtım balonları kalktı; tur isteyince Yardım'dan açılır ve Mebran gezdirir (js/mebraTur.js)
await adim('Mebran turu: Yardım\'dan açılır, kendiliğinden çıkmaz, balon ekranda ve ışığın dışında, geri tuşu kapatır', async () => {
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.tur = {}; });`);
  await git('/?tur=1#/vucut'); await bekle(1200);
  dogrula(!(await js('return !!document.querySelector(".mbt-kok, .tur-balon")')), 'tur kendiliğinden açıldı');
  await turlariKapat();
  await git('/?tur=2#/daha'); await bekle(600);
  await tikla('[data-e="yardim"]'); await bekle(500);
  await tikla('[data-tur-yeniden]');
  for (let i = 0; i < 80 && !(await js('return !!document.querySelector(".mbt-kok .mbt-metin")?.textContent.trim()')); i++) await bekle(100);
  const toplam = await js(`return document.querySelectorAll('.mbt-noktalar i').length`);
  dogrula(toplam >= 3, `tur açılmadı (${toplam} adım)`);
  let once = '';
  for (let n = 0; n < Math.min(3, toplam); n++) {
    for (let i = 0; i < 60; i++) { const y = await js(`return document.querySelector('.mbt-metin')?.textContent || ''`); if (y && y !== once) { once = y; break; } await bekle(100); }
    await bekle(1100);
    const r = await js(`const b = document.querySelector('.mbt-balon').getBoundingClientRect(); return { ekranda: b.top >= -1 && b.bottom <= innerHeight + 1 && b.left >= -1 && b.right <= innerWidth + 1, b: [b.left, b.top, b.right, b.bottom].map(Math.round) }`);
    dogrula(r.ekranda, `adım ${n + 1}: balon ekran dışında (${r.b})`);
    if (n < Math.min(3, toplam) - 1) await tikla('[data-mbt-ileri]');
  }
  await js('history.back()');
  for (let i = 0; i < 40 && (await js('return !!document.querySelector(".mbt-kok")')); i++) await bekle(100); // top köşesine döner
  dogrula(!(await js('return !!document.querySelector(".mbt-kok")')), 'geri tuşu turu kapatmadı');
  dogrula(/^#\/bugun/.test(await js('return location.hash')), 'geri tuşu turla birlikte ekranı da değiştirdi');
});

await adim('Ölçüm: Ölçüler · Beden · Sağlık bölümleri; 3B manken 4 temel halka, zaman seçici, sürükleyince döner, bölge kartı açılır', async () => {
  await js(`localStorage.removeItem('denge.manken'); localStorage.removeItem('denge.manken.dondu')`);
  await git('/?m3=1#/vucut');
  for (let i = 0; i < 60 && !(await js(`const im = document.querySelector('.m3-katman img'); return !!im && im.complete && im.naturalWidth > 0`)); i++) await bekle(100);
  await bekle(300);
  const say = () => js(`return { halka: document.querySelectorAll('.m3-halka').length, etiket: document.querySelectorAll('.m3-etiket').length, secili: document.querySelectorAll('.m3-halka.secili').length, tr: document.querySelector('.m3-katman img').style.transform }`);
  const d = await say();
  dogrula(d.halka === 4 && d.etiket === 4 && d.secili === 1, `varsayılan: halka ${d.halka}, etiket ${d.etiket}, seçili ${d.secili}`);
  // Ö TUR 1: tek denetim zaman seçici; "Temel 4 / Tümü" yok (tüm ölçüler Ölçülerim listesinde)
  const bl = await js(`return { bolum: [...document.querySelectorAll('[data-olcum-bolum]')].map((b) => b.textContent), tum: !!document.querySelector('[data-m3-tum-sec]'), durak: document.querySelectorAll('[data-m3-durak]').length }`);
  dogrula(bl.bolum.join(',') === 'Ölçüler,Beden,Sağlık' && !bl.tum && bl.durak >= 2, 'bölümler ve zaman seçici: ' + JSON.stringify(bl));
  const r = await js(`const r = document.querySelector('.m3-sahne').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.3 }`);
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  for (let i = 1; i <= 6; i++) { await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + i * 14, y: r.y, button: 'left', buttons: 1 }); await bekle(30); }
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x + 84, y: r.y, button: 'left', clickCount: 1 });
  await bekle(900);
  const tr = await js(`return document.querySelector('.m3-katman img').style.transform`);
  dogrula(tr !== d.tr && /translateX\(-/.test(tr), 'sürükleyince dönmedi: ' + tr);
  dogrula(!(await js('return !!document.querySelector(".sayfa-arka")')), 'sürükleme bölge kartı açtı');
  await js(`document.querySelector('.m3-etiket[data-bolge="bel"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector('.olcum-modu .om-bas')`)); i++) await bekle(100);
  dogrula(await js(`return !!document.querySelector('.olcum-modu .om')`), 'bel ölçüm modu açılmadı');
  if (await js(`return !!document.querySelector('.om-ogren')`)) { for (let i = 0; i < 3; i++) { await js(`document.querySelector('[data-om-ileri]').click()`); await bekle(300); } }
  await js(`const k = document.querySelector('[data-om-ikinci]'); k.checked = true; k.dispatchEvent(new Event('change', { bubbles: true }));`); await bekle(400);
  await cetvelKur(1, 110); await cetvelKur(2, 112.5); await bekle(500);
  dogrula(await js(`return !!document.querySelector('[data-om-ucuncu]')`), 'ikinci ölçümde 1 cm üstü farkta üçüncü önerisi çıkmadı');
  await js(`document.querySelector('[data-om-geri]').click()`); await bekle(300);
  if (await js(`return !!document.querySelector('.olcum-modu')`)) { await js(`history.back()`); await bekle(400); }
});

// Prompt A: yazı yerine kaydırmalı hikâye kartları
const hikaye = () => js(`const h = document.querySelector('.hikaye:not(.kapaniyor)'); if (!h) return null; const k = [...h.querySelectorAll('.hk-kart')]; return { kart: k.length, simdi: k.findIndex((x) => !x.classList.contains('once') && !x.classList.contains('sonra')), baslik: h.querySelector('[data-hk-duyuru]').textContent, gorsel: k.every((x) => x.querySelector('.hk-gorsel').innerHTML.trim().length > 20) }`);
await adim('Anlatım kartları: (?) kcal → 3 kart kaydır → kapat; görev "Nasıl?"; bel "nasıl ölçülür"; dışarı dokun kapanır; bilgi kendiliğinden kapanır; rehber kapanmaz ve yönlendirir; azaltılmış harekette otomatik ilerleme yok', async () => {
  // Hoş geldin hikâyesi yük altında bu adımın hikâyesiyle yarışmasın (kendiliğinden açılan tanıtım bu adımın konusu değil)
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.tur = { ...(s.tur || {}), hosgeldin: true }; });`);
  await git('/?hk=1#/bugun'); await bekle(600);
  await js(`document.querySelector('.hikaye [data-kapat], .hikaye .hk-kapat')?.click()`); await bekle(200);
  // 119/bugun: göstergedeki (?) kalktı (açıklama asistanda); kart düzeni yine sınanır, düğme yoksa hikâye doğrudan açılır
  await js(`const b = document.querySelector('[data-soru="kcal"]'); if (b) b.click(); else (await import('/js/hikaye.js')).hikayeAcId('sozluk-kcal');`); await bekle(900);
  let h = await hikaye();
  dogrula(h && h.kart === 3 && h.simdi === 0 && h.gorsel, '(?) kcal hikâyesi açılmadı: ' + JSON.stringify(h));
  const r = await js(`const r = document.querySelector('.hikaye').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }`);
  for (let n = 1; n <= 2; n++) {
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x + 80, y: r.y, button: 'left', clickCount: 1 });
    for (let k = 1; k <= 6; k++) { await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + 80 - k * 25, y: r.y, button: 'left', buttons: 1 }); await bekle(16); }
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x + 80 - 150, y: r.y, button: 'left', clickCount: 1 });
    await bekle(550);
    h = await hikaye();
    dogrula(h.simdi === n, `kaydırınca ${n}. karta geçmedi: ${JSON.stringify(h)}`);
  }
  dogrula(/Kart 3 \/ 3/.test(h.baslik), 'ekran okuyucu duyurusu: ' + h.baslik);
  await js(`document.querySelector('.hk-kapat').click()`); await bekle(400);
  dogrula(!(await hikaye()), '× hikâyeyi kapatmadı');
  dogrula((await veri()).okunanHikayeler?.['sozluk-kcal'], 'okunan hikâye kaydedilmedi');
  // Program görevi "Nasıl?"
  if (await js(`return !!document.querySelector('[data-gorev-nasil]')`)) {
    await js(`document.querySelector('[data-gorev-nasil]').click()`); await bekle(900);
    h = await hikaye();
    dogrula(h && h.kart >= 2 && h.gorsel, 'görev "Nasıl?" hikâyesi açılmadı');
    await js('history.back()'); await bekle(450);
    dogrula(!(await hikaye()), 'geri tuşu hikâyeyi kapatmadı');
  }
  // Ölçüm → bel kartı → nasıl ölçülür (3B manken yakın çekimleri)
  await js(`(await import('/js/hikaye.js')).hikayeAcId('olcu-bel', { eylemsiz: true })`); await bekle(900);
  h = await hikaye();
  dogrula(h && h.kart >= 4 && await js(`return [...document.querySelectorAll('.hikaye .hk-resim')].length >= 3`), 'bel hikâyesi (manken görselleri) açılmadı: ' + JSON.stringify(h));
  await js(`document.querySelector('.hk-kapat').click()`); await bekle(400);
  // A2: pencere dışına dokununca kapanır
  await js(`(await import('/js/hikaye.js')).hikayeAcId('sozluk-bki')`); await bekle(600);
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: 6, y: 6, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 6, y: 6, button: 'left', clickCount: 1 });
  await bekle(400);
  dogrula(!(await hikaye()), 'pencere dışına dokununca kapanmadı');
  // Bilgi konusu: son karttan 4 sn sonra kendiliğinden kapanır
  await js(`const h = await (await import('/js/hikaye.js')).hikayeAcId('sozluk-trend'); h.goster(1);`); await bekle(4700);
  dogrula(!(await hikaye()), 'bilgi konusu son karttan sonra kapanmadı');
  // Rehber: son kartta kapanmaz, asıl eylem yönlendirir (web'de sahte, kayıt tutulur)
  await js(`window.__yonlendirKayit && (window.__yonlendirKayit.length = 0); const h = await (await import('/js/hikaye.js')).hikayeAcId('rehber-bildirim'); h.goster(1);`); await bekle(6500);
  dogrula(!!(await hikaye()), 'rehber son kartta kendiliğinden kapandı');
  dogrula(await js(`return !!document.querySelector('.hikaye [data-hk-sonra]')`), 'rehberde "Sonra" düğmesi yok');
  await js(`document.querySelector('.hikaye .hk-kart:not(.once):not(.sonra) [data-hk-eylem]').click()`); await bekle(600);
  dogrula(await js(`return (window.__yonlendirKayit || []).includes('bildirim')`), 'rehber eylemi yonlendir çağırmadı');
  await js(`document.querySelector('.hk-kapat')?.click()`); await bekle(300);
  // Animasyonları azalt: otomatik ilerleme yok
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await js(`(await import('/js/hikaye.js')).hikayeAcId('trend')`); await bekle(6800);
  h = await hikaye();
  dogrula(h && h.simdi === 0, 'azaltılmış harekette kendiliğinden ilerledi: ' + JSON.stringify(h));
  await js(`document.querySelector('.hk-kapat').click()`); await bekle(300);
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
});

// Prompt M: demo veride (45 gün) harcama tartıdan öğrenilir, haftalık kontrol kartı ve hikâyesi açılır
await adim('Haftalık kontrol: demo veride kontrol kartı açılır, "Neden?" hikâyesi gelir; uyku kartı; Ölçüm’de yağ oranı satırı', async () => {
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; store.iceAktar(JSON.stringify(v));`);
  await git('/?kontrol=1#/bugun'); await bekle(900);
  const pl = await js(`const c = await import('/js/calc.js'); const p = c.plan(); return { kaynak: p.tdeeKaynak, kontrol: !!p.kontrol }`);
  dogrula(pl.kaynak !== 'formul' && pl.kontrol, 'demo veride hedef veriden gelmiyor: ' + JSON.stringify(pl));
  await git('/?kontrol=2#/bugun'); await bekle(900);
  dogrula(await js(`return !!document.querySelector('.kontrol-kart')`), 'kontrol kartı yok');
  // Sıra 16 / K8: Bugün'ün tek koç kartı kısa hâlde; dokununca tam hâli aynı yerde açılır
  dogrula(await js(`return !document.querySelector('.kontrol-kart [data-hikaye]')`), 'kontrol kartı kısa hâlde değil');
  await js(`document.querySelector('[data-koc-ac="kontrol"]').click()`); await bekle(500);
  await js(`document.querySelector('.kontrol-kart [data-hikaye]').click()`); await bekle(900);
  dogrula(await js(`return /Haftanın özeti/.test(document.querySelector('.hikaye')?.getAttribute('aria-label') || document.querySelector('.hikaye .hk-pencere')?.getAttribute('aria-label') || '')`), 'kontrol hikâyesi açılmadı');
  await js(`document.querySelector('.hk-kapat')?.click()`); await bekle(300);
  dogrula((await veri()).kontroller?.at(-1)?.goruldu === true, 'kontrol görüldü işaretlenmedi');
  // Paylaşılabilir görsel: 1080×1350 PNG üretilir
  const png = await js(`const v = (await import('/js/hikayeler.js')).haftaOzetVerisi(); const b = await (await import('/js/paylas.js')).ozetGorseli({ aralik: v.aralik, trend: v.trend, kayit: v.kayit, protein: v.protein, proteinHedef: v.pl.protein, hedef: v.k.hedef }); const bm = await createImageBitmap(b); return { boyut: b.size, tur: b.type, w: bm.width, h: bm.height }`);
  dogrula(png.tur === 'image/png' && png.w === 1080 && png.h === 1350 && png.boyut > 20000, 'paylaşım görseli: ' + JSON.stringify(png));
  // Ay kolajı: iki ay, yüz bulanık; PNG üretilir
  const kolaj = await js(`const resim = (r) => { const c = document.createElement('canvas'); c.width = 300; c.height = 400; const x = c.getContext('2d'); x.fillStyle = r; x.fillRect(0, 0, 300, 400); return c.toDataURL(); }; const b = await (await import('/js/paylas.js')).kolajGorseli([{ src: resim('#888'), ad: 'Ekim 2026' }, { src: resim('#aaa'), ad: 'Kasım 2026' }], { bulanik: true }); const bm = await createImageBitmap(b); return { tur: b.type, w: bm.width, h: bm.height }`);
  dogrula(kolaj.tur === 'image/png' && kolaj.w > 700 && kolaj.h > 600, 'ay kolajı: ' + JSON.stringify(kolaj));
  // Koçluk kuralı: 14 gecede ortalama < 6,5 saat uyku → Bugün'de uyku kartı; kapatınca 14 gün gizlenir. Bugünün koç kartı
  // (kontrol) görüldü; tek koç kartı sırasında uyku ertesi gün gelir (kocSira silinir: ertesi gün gibi)
  await js(`const { store, anahtar, gunEkle } = await import('/js/store.js'); store.guncelle((s) => { delete s.kocSira; s.saglikVeri.uyku = Array.from({ length: 10 }, (_, i) => ({ t: gunEkle(anahtar(), -i), saat: 5.6, yatis: '01:00', kalkis: '06:40' })); });`);
  await git('/?kural=1#/bugun'); await bekle(900);
  dogrula(await js(`return /Uykun kısa/.test(document.querySelector('.kural-kart[data-kural="uyku"]')?.textContent || '')`), 'uyku kartı yok');
  await js(`document.querySelector('[data-kural-kapat="uyku"]').click()`); await bekle(500);
  dogrula(await js(`return !document.querySelector('.kural-kart')`), 'uyku kartı kapanmadı');
  // Ölçüm: kartta tek yağ oranı (hesaptaki, Denetim 8 / C24); (?) Navy · RFM ayrıntısını açar, oradan yağ oranı hikâyesi
  await git('/?kontrol=3#/vucut'); await bekle(900);
  const yd = await js(`return document.querySelector('[data-yag-durumu]')?.textContent.replace(/\s+/g, ' ') || ''`);
  dogrula(/%\d/.test(yd) && !/RFM/.test(yd), 'yağ oranı satırı yok: ' + yd);
  await js(`document.querySelector('[data-tur="kompozisyon"] [data-yag-ayrinti]').click()`); await bekle(700);
  const ay = await js(`return document.querySelector('.yag-ayrinti')?.innerText || ''`);
  dogrula(/Navy/.test(ay) && /RFM/.test(ay) && /%\d/.test(ay), 'Navy · RFM ayrıntısı yok: ' + ay);
  await js(`document.querySelector('.yag-ayrinti [data-hikaye]').click()`); await bekle(900);
  dogrula(await js(`return !!document.querySelector('.hikaye .hk-pencere')`), 'yağ oranı hikâyesi açılmadı');
  await js(`document.querySelector('.hk-kapat')?.click()`); await bekle(300);
});

await adim('Tek tartıda grafik boş kalmaz: ilk hafta tartı noktası ve "7 tartıdan sonra" metni', async () => {
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.tarti = [s.tarti.at(-1)]; });`);
  await git('/?tek=1#/ilerleme?sekme=kilo'); await bekle(500); // Z2: büyük kilo grafiği Kilo sekmesinde
  dogrula(await js('return !!document.querySelector("[data-kilo-grafik] .g-tartilar circle") && /7 tartıdan sonra/.test(document.querySelector("[data-tur=\\"kilo\\"]").textContent)'), 'ilk hafta görünümü yok');
});

await adim('Bölge grafikleri: İlerleme, Adım, Sağlık, Ölçüm; aria-label dolu, 390 px taşma yok, dokununca seçim; tansiyon Ekle → Kaydet → sayfa yenilenir', async () => {
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.profil.tema = 'koyu'; store.iceAktar(JSON.stringify(v));`);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const denetle = async (ad, kok = 'document') => {
    const r = await js(`const k = ${kok}; const l = [...k.querySelectorAll('svg.g-svg, svg.g-mini, .sgm, [data-sgr]')]; return { n: l.length, etiketsiz: l.filter((x) => x.classList.contains('g-svg') && !(x.getAttribute('aria-label') || '').trim()).length,
      tasan: l.filter((x) => { const b = x.getBoundingClientRect(); return b.width && (b.right > innerWidth + 1 || b.left < -1); }).length, nan: l.filter((x) => /NaN/.test(x.outerHTML)).length, yatay: document.documentElement.scrollWidth > innerWidth + 1 }`);
    dogrula(r.n > 0, `${ad}: grafik yok`); dogrula(!r.etiketsiz, `${ad}: aria-label boş (${r.etiketsiz})`); dogrula(!r.tasan && !r.yatay, `${ad}: yatay taşma`); dogrula(!r.nan, `${ad}: NaN`);
    return r.n;
  };
  // Z2: İlerleme dört sekme; grafikler sekmelere dağıldı (Beslenme: kalori, denge, çay ve ekmek; Vücut: ölçü, hareket; Kilo: kilo)
  let n = 0;
  for (const sk of ['ozet', 'beslenme', 'vucut', 'kilo']) {
    await git(`/?g=${sk}#/ilerleme?sekme=${sk}`); await bekle(900);
    if (sk === 'beslenme') {
      dogrula(await js(`return !!document.querySelector('[data-tur="denge"] .g-denge') && !!document.querySelector('[data-tur="kalori"] .g-dagilim')`), 'Beslenme: denge ya da dağılım yok');
      // Klavye ve Değerler tablosu (kalori grafiği)
      await js(`const svg = document.querySelector('[data-kalori-grafik] svg'); svg.focus(); svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));`);
      dogrula(await js(`return document.querySelector('[data-kalori-grafik] svg').classList.contains('g-secili')`), 'klavye ile seçim yok');
      await js(`document.querySelector('[data-tur="kalori"] [data-g-tablo]').click()`); await bekle(500);
      dogrula(await js(`return document.querySelectorAll('.sayfa .g-tablo tbody tr').length >= 5`), 'Değerler tablosu yok');
      await js(`document.querySelector('.sayfa [data-kapat], .sayfa-kapat')?.click()`); await bekle(400);
    }
    if (sk === 'ozet') { // 22 Aralık (Ufuk): Özet'in grafiği sahnenin alt kenarındaki iniş çizgisi (g-svg değil)
      const o = await js(`const v = document.querySelector('[data-ozet-inis] svg'), b = v?.getBoundingClientRect(); return v && { ad: v.getAttribute('aria-label') || '', yol: v.querySelectorAll('path').length, nan: /NaN/.test(v.outerHTML), tasan: b.right > innerWidth + 1 || b.left < -1, yatay: document.documentElement.scrollWidth > innerWidth + 1 }`);
      dogrula(o, 'İlerleme ozet: iniş çizgisi yok'); dogrula(o.yol > 0 && !o.nan, 'İlerleme ozet: çizgi boş ya da NaN'); dogrula(o.ad.trim(), 'İlerleme ozet: aria-label boş'); dogrula(!o.tasan && !o.yatay, 'İlerleme ozet: yatay taşma');
      n++; continue;
    }
    n += await denetle(`İlerleme ${sk}`);
  }
  dogrula(n >= 5, `İlerleme sekmelerinde ${n} grafik`);
  // 119/ilerleme: kilo grafiği js/ilerlemeGrafik.js'te; beklenen yol koridoru .ilg-koridor
  dogrula(await js(`return !!document.querySelector('[data-kilo-grafik] :is(.g-koridor, .ilg-koridor)')`), 'Kilo: koridor yok');
  // Dokun: seçilen günün değeri kartın ana değerine yazılır, 4 sn sonra (js/charts.js SECIM_SURE) geri döner
  const once = await js(`return document.querySelector('[data-tur="kilo"] [data-g-deger]').textContent`);
  await js(`const svg = document.querySelector('[data-kilo-grafik] svg'); const r = svg.querySelector('.g-isabet'); const b = r.getBoundingClientRect(); svg.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + b.width / 2, clientY: b.top + 20, bubbles: true, pointerType: 'touch' })); svg.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));`);
  await bekle(150);
  const secili = await js(`return { d: document.querySelector('[data-tur="kilo"] [data-g-deger]').textContent, s: document.querySelector('[data-kilo-grafik] svg').classList.contains('g-secili'), b: !!document.querySelector('[data-kilo-grafik] .g-secim .g-balon') }`);
  dogrula(secili.s && secili.b && secili.d !== once, 'seçim: ' + JSON.stringify(secili));
  await bekle(4200);
  dogrula(await js(`return document.querySelector('[data-tur="kilo"] [data-g-deger]').textContent`) === once, 'seçim 4 sn sonra dönmedi');
  // Dönem seçici
  await js(`document.querySelector('[data-g-donem="1A"]').click()`); await bekle(500);
  dogrula(await js(`return document.querySelector('[data-g-donem="1A"]').getAttribute('aria-pressed') === 'true'`), 'dönem seçici');
  await git('/?g=2#/vucut?bolum=saglik'); await bekle(900);
  await denetle('Ölçüm');
  dogrula(await js(`return ['uyku', 'adim', 'nabiz', 'tansiyon', 'tahlil', 'form'].every((x) => document.querySelector('.sp-pano [data-saglik-ac="' + x + '"]'))`), 'Sağlık panosunun kutuları');
  await js(`(await import('/js/saglikEkran.js')).saglikAc('tansiyon')`); await bekle(700);
  await denetle('Tansiyon', "document.querySelector('.sayfa')");
  // Y-06 (K3): tansiyon Ekle → Kaydet → Ekle alt sayfası kapanır, ana sayfa yenilenir (üst durum ve geçmiş yeni ölçümle)
  const tnOnce = await js(`return document.querySelector('.saglik-sayfa [data-g-deger]')?.textContent.trim()`);
  await js(`document.querySelector('.saglik-sayfa [data-saglik-ekle]').click()`); await bekle(600);
  dogrula(await js(`return !!document.querySelector('.saglik-ekle [data-b]') && /mmHg/.test(document.querySelector('.saglik-ekle').textContent)`), 'Tansiyon ekle alt sayfası ya da mmHg yok');
  await js(`const s = document.querySelector('.saglik-ekle'); const yaz = (k, v) => { const g = s.querySelector(k); g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); }; yaz('[data-b]', '126'); yaz('[data-k]', '82'); s.querySelector('[data-kaydet]').click();`);
  await bekle(700);
  const tnSonra = await js(`return { ekle: !!document.querySelector('.saglik-ekle'), deger: document.querySelector('.saglik-sayfa [data-g-deger]')?.textContent.trim(), ilk: document.querySelector('.saglik-sayfa .liste .liste-ogesi b')?.textContent.trim() }`);
  dogrula(!tnSonra.ekle && /^126\/82/.test(tnSonra.deger || '') && /^126\/82/.test(tnSonra.ilk || ''), `Kaydet sonrası sayfa yenilenmedi: önce ${tnOnce}, sonra ${JSON.stringify(tnSonra)}`);
  // Geri al: yeni kaydı sil, durum eskiye döner
  await js(`document.querySelector('.saglik-sayfa .liste [data-sil]').click()`); await bekle(500);
  dogrula(await js(`return document.querySelector('.saglik-sayfa [data-g-deger]')?.textContent.trim()`) === tnOnce, 'silince durum geri dönmedi');
  await js(`document.querySelector('.sayfa [data-kapat], .sayfa-kapat')?.click()`); await bekle(400);
  await git('/?g=3#/bugun'); await bekle(700);
  await js(`(await import('/js/adimEkran.js')).adimDetayAc()`); await bekle(700);
  await denetle('Adım', "document.querySelector('.sayfa')");
  await js(`document.querySelector('.sayfa [data-kapat], .sayfa-kapat')?.click()`); await bekle(400);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
});

await adim('Açık tema ve %200 yazı: taşma yok', async () => {
  await js(`(await import('/js/store.js')).store.guncelle((s) => { s.profil.tema = 'acik'; });`);
  await bekle(200);
  dogrula(await js('return document.documentElement.dataset.tema === "acik"'), 'tema uygulanmadı');
  await ekranlariDolas(EKRAN ? 'acik-' : '');
  await js(`document.documentElement.style.fontSize = '200%';`);
  for (const e of EKRANLAR) { await js(`location.hash = '#/${e}';`); await bekle(400); dogrula(await js('document.documentElement.style.fontSize = "200%"; return document.documentElement.scrollWidth <= innerWidth'), `${e}: %200 yazıda taşma`); }
  await js(`document.documentElement.style.fontSize = ''; (await import('/js/store.js')).store.guncelle((s) => { s.profil.tema = 'koyu'; });`);
});

// Prompt D (BILIM_PLANI §3.2) ve Y5 (ANA_PLAN §2.2): tekrar eden öğün ≤ 2 dokunuş, aramayla yeni yemek ≤ 4 dokunuş.
// Dokunuş sayfada sayılır: belge düzeyinde her "click" olayı (uygulamanın kendi tetiklediği tıklamalar dahil).
await adim('Kayıt hızı (Y5): Dünkü gibi 1, şablonla kahvaltı 2, aramayla yeni yemek 4, + menüsünden 300 kcal 3 dokunuş', async () => {
  await js(`const { store, anahtar } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; store.iceAktar(JSON.stringify(v)); store.guncelle((s) => { const g = s.gunler[anahtar()]; if (g) { g.ogun.kahvalti = []; g.ogun.ogle = []; g.ogun.aksam = []; g.ogun.ara = []; } });`);
  await git('/?hiz=1#/bugun'); await bekle(900);
  await js(`window.__dokunus = 0; if (!window.__dokunusSayaci) { window.__dokunusSayaci = true; document.addEventListener('click', () => { window.__dokunus++; }, true); }`);
  const sayac = async () => js('const n = window.__dokunus; window.__dokunus = 0; return n;');
  const dokun = async (sec) => { const ok = await js(`const el = [...document.querySelectorAll(${JSON.stringify(sec)})].at(-1); if (!el) return false; el.focus?.(); el.click(); return true;`); dogrula(ok, 'bulunamadı: ' + sec); await bekle(450); };
  const ogun = (o) => js(`const { store, anahtar } = await import('/js/store.js'); return store.get().gunler[anahtar()]?.ogun?.['${o}']?.length || 0`);
  // 1) Bugün'de "Dünkü gibi": tek dokunuş
  await dokun('[data-tekrar][data-ogun="aksam"]');
  let n = await sayac();
  dogrula(await ogun('aksam') > 0 && n === 1, `Dünkü gibi: ${n} dokunuş, akşam ${await ogun('aksam')} kalem`);
  // 2) Şablon: yemek ekle "Şablonlarım" seçili açılır (çip sırası Şablonlarım, Son yediklerin, Favoriler), "Ekle"
  await dokun('.satir-eylem[data-ogun="kahvalti"]');
  const cipler = await js(`return [...document.querySelectorAll('.sayfa [data-sekme]')].slice(0, 3).map((x) => x.textContent + ':' + x.getAttribute('aria-pressed')).join()`);
  dogrula(cipler === 'Şablonlarım:true,Son yediklerin:false,Favoriler:false', 'çip sırası ya da seçili çip: ' + cipler);
  const sablonKalem = await js(`const { store } = await import('/js/store.js'); return store.get().sablonlar.find((t) => t.ogun === 'kahvalti')?.kalemler.length || 0`);
  await dokun('.sayfa [data-sablon-ekle]');
  n = await sayac();
  dogrula(sablonKalem > 0 && await ogun('kahvalti') === sablonKalem && n <= 2, `şablonla kahvaltı: ${n} dokunuş, ${await ogun('kahvalti')} / ${sablonKalem} kalem`);
  dogrula(!(await js(`return !!document.querySelector('.sayfa [data-sablon-ekle]')`)), 'şablon eklenince yemek ekle kapanmadı');
  // 3) Arama: öğle "+", arama kutusu, sonuç, Ekle (şablonu olmayan öğünde ilk sekme Son yediklerin)
  await dokun('.satir-eylem[data-ogun="ogle"]');
  dogrula(await js(`return document.querySelector('.sayfa [data-sekme="son"]')?.getAttribute('aria-pressed')`) === 'true', 'şablonu olmayan öğünde ilk sekme Son yediklerin değil');
  await dokun('.sayfa [data-ara]');
  await js(`const g = [...document.querySelectorAll('.sayfa [data-ara]')].at(-1); g.value = 'mercimek'; g.dispatchEvent(new Event('input', { bubbles: true }));`); await bekle(500);
  await dokun('.sayfa [data-besin]');
  await dokun('.sayfa [data-kaydet]');
  n = await sayac();
  dogrula(await ogun('ogle') === 1 && n <= 4, `arama ile ekleme: ${n} dokunuş, öğle ${await ogun('ogle')} kalem`);
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click();`); await bekle(300);
  await sayac();
  // 4) Hızlı kalori: "+", "300 kcal" (alt sayfa dolu açılır), "Ekle"
  const once = await js(`const { store, anahtar } = await import('/js/store.js'); return Object.values(store.get().gunler[anahtar()].ogun).flat().filter((x) => x.por === 'hızlı').length`);
  await dokun('[data-hizli-ekle]');
  await dokun('.sayfa [data-hazir-k="300"]');
  dogrula(await js(`return [...document.querySelectorAll('.sayfa [data-k]')].at(-1)?.value`) === '300', 'çip alt sayfayı 300 kcal ile açmadı');
  await dokun('.sayfa [data-kaydet]');
  n = await sayac();
  const hizli = await js(`const { store, anahtar } = await import('/js/store.js'); return Object.values(store.get().gunler[anahtar()].ogun).flat().filter((x) => x.por === 'hızlı').map((x) => x.k)`);
  dogrula(hizli.length === once + 1 && hizli.at(-1) === 300 && n === 3, `hızlı kalori: ${n} dokunuş, kayıtlar ${JSON.stringify(hizli)}`);
});

// Prompt R3: sahte Health Connect 8.x eklentisiyle gerçek eşitleme; 6.842 adım Bugün'deki adım kutusunda görünür
await adim('Adım (R3): HC 8.x\'ten 6.842 adım gelince Bugün\'de 6.842, kaynak ve saat; dokununca saatlik ayrıntı', async () => {
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; store.iceAktar(JSON.stringify(v));`);
  await git('/?adim=1#/bugun'); await bekle(800);
  const sonuc = await js(`
    const sabah = new Date(); sabah.setHours(0, 0, 0, 0);
    // Saatler şimdiye göre (gece yarısı da çalışsın): gelecek saatler grafikte gizlenir
    const H = new Date().getHours(), saatler = [H - 2, H - 1, H].filter((h) => h >= 0), degerler = [1200, 2642, 3000].slice(-saatler.length);
    degerler[0] += 6842 - degerler.reduce((t, x) => t + x, 0); // gece yarısından sonraki iki saatte de toplam 6.842
    const saatlik = saatler.map((h, i) => { const d = new Date(sabah); d.setHours(h); return { startDate: d.toISOString(), value: degerler[i] }; });
    const Health = {
      getPluginVersion: async () => ({ version: '8.14.1' }),
      queryAggregated: async ({ bucket }) => ({ samples: bucket === 'hour' ? saatlik : [{ startDate: sabah.toISOString(), endDate: new Date().toISOString(), value: 6842 }] }),
      readSamples: async () => ({ samples: [] }), queryWorkouts: async () => ({ workouts: [] }), saveSample: async () => ({}),
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { Health } };
    const { store, anahtar } = await import('/js/store.js');
    store.guncelle((s) => { s.hc = { ...(s.hc || {}), bagli: true }; s.profil.saat = 'huawei'; const g = s.gunler[anahtar()]; if (g) { delete g.adim; delete g.adimKaynak; } });
    await (await import('/js/saglikbag.js')).hcSenkron();
    // Kutu yeniden çizilene kadar (yüklü makinede 400 ms yetmiyordu), en çok 5 sn
    for (let i = 0; i < 50 && !/6\\.842/.test(document.querySelector('[data-adim-kutu]')?.textContent || ''); i++) await new Promise((r) => setTimeout(r, 100));
    const k = document.querySelector('[data-adim-kutu]');
    return { metin: k?.textContent.replace(/\s+/g, ' ').trim(), saatlik: store.get().gunler[anahtar()]?.adimSaatlik?.slice(saatler[0], H + 1), beklenen: degerler };`);
  dogrula(/6\.842 ?(\/ [\d.]+ )?adım/.test(sonuc.metin || '') && /Saatinden, \d\d:\d\d/.test(sonuc.metin), 'adım kutusu: ' + sonuc.metin);
  dogrula(JSON.stringify(sonuc.saatlik) === JSON.stringify(sonuc.beklenen), 'saatlik: ' + JSON.stringify(sonuc.saatlik));
  await js(`document.querySelector('[data-adim-detay]').click()`); await bekle(600);
  dogrula(await js(`return !!document.querySelector('.sayfa [data-saatlik-g] .ac') && !!document.querySelector('.sayfa [data-adim-donem-g] .ac') && /Son günler/.test(document.querySelector('.sayfa').textContent)`), 'adım detayı açılmadı');
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click(); delete window.Capacitor;`); await bekle(300);
});

// Prompt R0 (KOORDINATOR "Tam ekran bozuk"): durum çubuğu 47 px, jest çizgisi 34 px benzetimi (pencere yüksekliğine göre).
// Hiçbir yazı, simge ya da düğme üst 47 / alt 34 px içine girmez (5 ekran, alt sayfa, kart pencere).
// Koordinatör (3 Aralık): görüntülerde kırık resim, boş manken ve iskelet kutuları görüldü
await adim('İçerik yüklenir: görseller açılır, manken çizilir, öğün kartları dolu, ölç görseli var', async () => {
  const kirik = () => js(`return [...document.querySelectorAll('img')].filter((i) => i.offsetParent && i.complete && !i.naturalWidth).map((i) => i.getAttribute('src'))`);
  await git('/?icerik=1#/ogunler');
  for (let i = 0; i < 50 && !(await js(`return document.querySelectorAll('.ogun-kart').length >= 3 && !document.querySelector('#icerik .iskelet')`)); i++) await bekle(100);
  dogrula(await js(`return document.querySelectorAll('.ogun-kart').length >= 3 && !document.querySelector('#icerik .iskelet')`), 'Öğünler kartları dolmadı');
  await git('/?icerik=2#/vucut');
  for (let i = 0; i < 80 && !(await js(`const im = document.querySelector('.m3-katman img'); return !!im && im.complete && im.naturalWidth > 0`)); i++) await bekle(100);
  dogrula(await js(`const im = document.querySelector('.m3-katman img'); return !!im && im.naturalWidth > 0 && document.querySelectorAll('.m3-halka').length >= 4`), 'manken çizilmedi');
  await js(`(await import('/js/olcumModu.js')).olcumAc('bel', { liste: ['bel', 'karin'] })`);
  for (let i = 0; i < 60 && !(await js(`const im = document.querySelector('.om-kucuk-gorsel img'); return !!im && im.complete && im.naturalWidth > 0`)); i++) await bekle(100);
  dogrula(await js(`const im = document.querySelector('.om-kucuk-gorsel img'); return !!im && im.naturalWidth > 0`), 'ölç ekranının küçük görseli yüklenmedi');
  const k = await kirik();
  dogrula(!k.length, 'kırık görsel: ' + k.join(', '));
  await js(`history.back()`); await bekle(400);
});

// Y1: localStorage silinse ya da bozulsa da veri IndexedDB aynasından geri gelir
await adim('Veri koruma: localStorage silinince ve bozulunca IndexedDB aynasından geri gelir', async () => {
  await git('/?ayna=0#/bugun'); await bekle(600);
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.ad = 'Ayna Deneme'; });`);
  await bekle(2600); // ayna en fazla 2 sn'de bir yazar
  const once = await js(`return JSON.parse(localStorage.getItem('denge.v1')).tarti.length`);
  for (const bozma of [`localStorage.removeItem('denge.v1')`, `localStorage.setItem('denge.v1', '{"profil": {"ad"')`]) {
    // Uygulama kapalıyken silinmiş gibi: önce uygulamadan çık (aynı kökende uygulama dışı sayfa), orada boz, sonra aç
    await cdp('Page.navigate', { url: ADRES + '/manifest.webmanifest' }); await bekle(800);
    await js(bozma);
    await git(`/?ayna=${Math.random()}#/bugun`); await bekle(1200);
    const v = await js(`const s = (await import('/js/store.js')).store.get(); return { ad: s.profil.ad, tarti: s.tarti.length, bildirim: document.body.textContent.includes('Verilerin yedekten geri getirildi') }`);
    dogrula(v.ad === 'Ayna Deneme' && v.tarti === once, `${bozma}: geri gelmedi ${JSON.stringify(v)}`);
    dogrula(v.bildirim, 'geri getirme bildirimi yok');
  }
});

await adim('Görünüm: ana ekranlarda yazılar üst üste binmez, yatay taşma yok', async () => {
  const { BINME_JS } = await import('./binme-tarama.mjs');
  const sorunlar = [];
  // Z2: İlerleme'nin dört sekmesi ayrı ayrı
  for (const r of ['bugun', 'ogunler', 'vucut', ...['ozet', 'kilo', 'beslenme', 'vucut'].map((x) => `ilerleme?sekme=${x}`), 'daha']) {
    await git(`/?binme=${encodeURIComponent(r)}#/${r}`); await bekle(900);
    for (const x of await js(`return ${BINME_JS}`)) sorunlar.push(`${r}: ${x}`);
  }
  dogrula(!sorunlar.length, sorunlar.slice(0, 5).join(' | '));
});

await adim('Bugün kaydırılınca başlık kartların üstüne binmez', async () => {
  await git('/#/bugun'); await bekle(800);
  await js(`window.scrollTo(0, 420)`); await bekle(300);
  const cakisma = await js(`const u = document.querySelector('.ust-bar').getBoundingClientRect(); if (u.bottom <= 0) return ''; return [...document.querySelectorAll('.bugun-izgara section, .bugun-izgara .bk')].filter((k) => { const r = k.getBoundingClientRect(); return r.height && r.top < u.bottom - 2 && r.bottom > u.top + 2; }).map((k) => k.className).join(', ')`);
  dogrula(!cakisma, 'başlık şu kartların üstüne biniyor: ' + cakisma);
  await js(`window.scrollTo(0, 0)`);
});

await adim('Güvenli alan: saat/pil (47 px) ve jest çizgisi (34 px) hiçbir öğenin üstüne binmez', async () => {
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; store.iceAktar(JSON.stringify(v));`);
  const denetle = (ne) => js(`const H = innerHeight, UST = 47, ALT = 34, kotu = [];
    for (const e of document.querySelectorAll('button, a, input, select, h1, h2, b, span, p, svg.ikon, [role="tab"]')) {
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden' || e.closest('[aria-hidden="true"], .gizli-metin')) continue;
      const sabit = (() => { for (let x = e; x; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'fixed' || p === 'sticky') return true; } return false; })();
      if (r.top < UST && r.bottom > 0 && (sabit || scrollY === 0)) kotu.push('üst: ' + (e.className?.baseVal ?? e.className ?? e.tagName).toString().split(' ')[0] + ' ' + Math.round(r.top));
      // Kaydırılan içerik (alt sayfa listesi) jest bölgesinin altından geçebilir; yalnızca kaymayan sabit öğeler denetlenir
      const kayan = (() => { for (let x = e.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight + 1) return true; } return false; })();
      if (sabit && !kayan && r.bottom > H - ALT && r.top < H) kotu.push('alt: ' + (e.className?.baseVal ?? e.className ?? e.tagName).toString().split(' ')[0] + ' ' + Math.round(r.bottom));
    }
    return [...new Set(kotu)].slice(0, 6).map((x) => '${ne} ' + x);`);
  const kotu = [];
  for (const r of ['bugun', 'ogunler', 'vucut', 'ilerleme', 'daha']) {
    await git(`/?guvenli=${r}#/${r}`); await bekle(900);
    await js(`document.documentElement.style.setProperty('--safe-area-inset-top', '47px'); document.documentElement.style.setProperty('--safe-area-inset-bottom', '34px'); scrollTo(0, 0);`); await bekle(250);
    kotu.push(...await denetle(r));
  }
  // Alt sayfa ve kart pencere
  await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar() })`); await bekle(1000);
  kotu.push(...await denetle('alt sayfa'));
  const son = await js(`const g = [...document.querySelectorAll('.sayfa-govde')].at(-1); for (let i = 0; i < 3; i++) { g.scrollTop = g.scrollHeight; await new Promise((r) => setTimeout(r, 300)); } const l = [...g.querySelectorAll('button, a, .liste-ogesi')].filter((x) => x.getBoundingClientRect().height).at(-1); return [Math.round(l.getBoundingClientRect().bottom), innerHeight]`);
  if (son[0] > son[1] - 34) kotu.push('alt sayfa sonu: ' + son.join(' / '));
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click();`); await bekle(400);
  await js(`(await import('/js/hikaye.js')).hikayeAcId('sozluk-kcal')`); await bekle(800);
  kotu.push(...await denetle('kart pencere'));
  await js(`document.querySelector('.hk-kapat')?.click(); document.documentElement.style.removeProperty('--safe-area-inset-top'); document.documentElement.style.removeProperty('--safe-area-inset-bottom');`); await bekle(300);
  dogrula(!kotu.length, kotu.join(' | '));
});

// Prompt G (kimlik): bir ekranda en fazla bir birincil (mercan) düğme; Bugün'de halka yok, mezura var
const KIMLIK_EKRANLAR = ['bugun', 'ogunler', 'vucut', 'ilerleme', 'daha'];
await adim('Kimlik: her ana ekranda en fazla bir birincil düğme, birimsiz sayı yok; Bugün mezura ile', async () => {
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; store.iceAktar(JSON.stringify(v));`);
  for (const r of KIMLIK_EKRANLAR) {
    await git(`/?kimlik=${r}#/${r}`); await bekle(900);
    const n = await js(`return [...document.querySelectorAll('#icerik .dugme')].filter((d) => !d.matches('.ikincil-d, .hayalet, .tehlike') && d.offsetParent && getComputedStyle(d).backgroundColor === getComputedStyle(document.documentElement).getPropertyValue('--birincil-zemin').trim().replace(/^#(..)(..)(..)$/, (_, a, b, c) => 'rgb(' + [a, b, c].map((x) => parseInt(x, 16)).join(', ') + ')')).map((d) => d.textContent.trim())`);
    dogrula(n.length <= 1, `${r}: ${n.length} birincil düğme: ${n.join(' | ')}`);
  }
  // Birim kuralı: sayı gösteren her öğede birim var (oran ve beden harfi data-birimsiz ile açıkça işaretli)
  const { TARAMA_JS } = await import('./birim-tarama.mjs');
  for (const r of KIMLIK_EKRANLAR) {
    await git(`/?birim=${r}#/${r}`); await bekle(1000);
    const kotu = await js(`return ${TARAMA_JS}`);
    dogrula(!kotu.length, `${r}: birimsiz sayı: ${kotu.join(' | ')}`);
  }
  await git('/?kimlik=m#/bugun'); await bekle(900);
  // Denetim 8 / C1: kalori iki temada da yay göstergesi (merkezde birimli sayı); protein çubuğu sürer
  dogrula(await js(`return !document.querySelector('#icerik .halka') && document.querySelectorAll('#icerik .mezura').length >= 1`), 'Bugün: halka var ya da çubuk yok');
  for (const tema of ['koyu', 'acik']) {
    await js(`document.documentElement.dataset.tema = '${tema}'`); await bekle(100);
    dogrula(await js(`const y = document.querySelector('[data-tur="kalori"] svg.yay'); return !!y && y.getBoundingClientRect().width > 100 && /^[\\d.]+$/.test(document.querySelector('[data-tur="kalori"] .kg-orta b').textContent) && /kcal/.test(document.querySelector('[data-tur="kalori"] .kg-orta span').textContent)`), `kalori yay göstergesi (${tema})`);
  }
});

await adim('Ad Kiloa: belge başlığı, yan menü ve Hakkında', async () => {
  await git('/#/daha'); await bekle(700);
  dogrula(await js(`return document.title`) === 'Kiloa', 'belge başlığı');
  dogrula(await js(`return /Kiloa\s*Kişisel Kilo Koçu/.test(document.querySelector('.yan-menu .logo')?.textContent || '')`), 'yan menü');
  await js(`document.querySelector('[data-e="hakkinda"]').click()`); await bekle(600);
  dogrula(await js(`return /Kiloa/.test(document.querySelector('.hk-bas')?.textContent || '') && /Kişisel Kilo Koçu/.test(document.querySelector('.hk-bas')?.textContent || '')`), 'Hakkında');
  dogrula(await js(`return !/Denge/.test(document.body.innerText)`), 'ekranda "Denge" yazısı kaldı');
  await js(`document.querySelector('.sayfa [data-kapat], .sayfa-kapat')?.click()`); await bekle(300);
});

await adim('Açılış süresi (CPU 4× yavaş, orta seviye Android benzeri) < 1,5 sn', async () => {
  await cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  const sureler = [];
  for (let i = 0; i < 3; i++) {
    await git(`/?olcum=${i}#/bugun`); // tam yeniden yükleme (yalnızca hash değişirse sayfa yenilenmez)
    sureler.push(await js(`return Math.round(performance.getEntriesByName('denge-ilk-cizim')[0]?.startTime ?? 99999)`));
  }
  await cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  const en = Math.min(...sureler);
  console.log(`    ilk çizim: ${sureler.join(', ')} ms`);
  dogrula(en < 1500, `ilk çizim ${en} ms`);
});

// ---------- K6–K8 kapıları (ANA_PLAN §0.3): ayrı araçlar, kendi tarayıcılarıyla ----------
const { execFile } = await import('node:child_process');
const arac = (ad, ...arg) => new Promise((coz) => execFile(process.execPath, [join(KOK, 'tools', ad), ...arg], { timeout: 600000, maxBuffer: 4 << 20 },
  (h, cikti, hata) => coz({ kod: h ? (h.code ?? 1) : 0, cikti: String(cikti || '') + String(hata || '') })));
await adim('K7 taşma: sekme ve alt sayfalar 360 px, yeni kullanıcı (tam denetim: tools/tasma-denetimi.mjs)', async () => {
  const r = await arac('tasma-denetimi.mjs', '--hizli');
  dogrula(r.kod === 0, r.cikti.trim().split(/\r?\n/).slice(0, 6).join(' | '));
});

await adim('Hikâye kartları (Denetim 8 A1, A2): kayma, yazı taşması, çakışma, kontrast; yeni profil, 3 boyut, iki tema (tam: tools/hikaye-tasma.mjs)', async () => {
  const r = await arac('hikaye-tasma.mjs', '--hizli');
  dogrula(r.kod === 0, r.cikti.trim().split(/\r?\n/).slice(0, 6).join(' | '));
});

await adim('K8 kelime bütçesi: beş sekme, demo, yeni ve yolculuk-15 profili, 390 px (tam: tools/kelime-butcesi.mjs)', async () => {
  const r = await arac('kelime-butcesi.mjs', '--genislik', '390');
  dogrula(r.kod === 0, r.cikti.trim().split(/\r?\n/).slice(-8).join(' | '));
});

// ---------- Kapanış ----------
const basarisiz = sonuclar.filter((x) => !x.tamam);
console.log(`\n${sonuclar.length - basarisiz.length}/${sonuclar.length} adım geçti${hatalar.length ? ` · konsol hatası: ${hatalar.length}` : ''}`);
if (hatalar.length) console.log('  konsol hataları:\n  ' + [...new Set(hatalar)].slice(0, 5).map((h) => String(h).slice(0, 200)).join('\n  '));
await kapat();
process.exit(basarisiz.length ? 1 : 0);
