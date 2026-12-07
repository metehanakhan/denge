// Denetim 8 Paket 2a davranış testleri (gerçek tarayıcıda): D1–D8 kurulum ve "Koçun seni tanısın", C22–C29 Ölçüm sekmesi.
// C21 (manken etiketleri) saf geometri testi: denetim8-olcum.test.mjs.
// Chrome ya da Edge yoksa atlanır. KOK=<klasör> ile başka bir kopyada (ör. düzeltmeden önceki kod) koşturulabilir:
// eski kodda bu testlerin düşmesi beklenir.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { kurulumuGec } from '../tools/kurulum-gec.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git, boyut;
let n = 0;
before(async () => {
  if (atla) return;
  t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1, kok: process.env.KOK ? resolve(process.env.KOK) : undefined });
  ({ js, git, boyut } = t);
});
after(async () => { await t?.kapat(); });

const ekranAdi = () => js(`return [...(document.querySelector('.kurulum')?.classList || [])].find((c) => c.startsWith('k-') && !c.startsWith('k-gir'))?.slice(2) || null`);
async function kurulumBasla(g = 412, y = 915) {
  await boyut(g, y, 1, true);
  await git(`/?s=${++n}`);
  await js(`const { store } = await import('/js/store.js'); store.sifirla(); localStorage.clear(); await new Promise((r) => setTimeout(r, 200));`);
  await git(`/?k=${++n}`);
  for (let i = 0; i < 40 && !(await js('return !!document.querySelector(".kurulum")')); i++) await bekle(100);
}
const kurulumaKadar = (dur) => kurulumuGec({ js, bekle }, { dur });
async function profilAc(profil, rota, tema = 'koyu', g = 412) {
  await boyut(g, { 360: 780, 390: 844, 412: 915 }[g], 1, true);
  await git(`/?h=${++n}#/daha`);
  await profilYukle(js, profil, tema);
  await git(`/?c=${++n}#/${rota}`);
  await bekle(600);
}
const devamUst = () => js(`const b = document.querySelector('.kurulum .k-alt-dugmeler .dugme'); return b ? Math.round(b.getBoundingClientRect().top * 10) / 10 : null;`);

// ---------- D: kurulum ----------
test('D1: "Devam" düğmesi her kurulum ekranında aynı yükseklikte (360 ve 412 px)', { skip: atla, timeout: 120000 }, async () => {
  for (const [g, y] of [[360, 780], [412, 915]]) {
    await kurulumBasla(g, y);
    const ust = {};
    const once = Object.fromEntries(['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'saglik', 'hiz', 'plan'].map((e) => [e, async () => { await bekle(e === 'plan' ? 1800 : 350); ust[e] = await devamUst(); }]));
    await kurulumuGec({ js, bekle }, { once });
    const degerler = Object.values(ust);
    assert.ok(degerler.every((v) => v != null), `${g}: Devam olmayan ekran: ${JSON.stringify(ust)}`);
    assert.ok(Math.max(...degerler) - Math.min(...degerler) <= 0.5, `${g}: Devam oynuyor: ${JSON.stringify(ust)}`);
  }
});

test('D2: Cinsiyet, Gün ve Hız ekranında seçim ilerletmez; seçili kart işaretli, Devam ile geçilir; ekran yeniden çizilmez', { skip: atla, timeout: 90000 }, async () => {
  await kurulumBasla();
  for (const [ekran, secici, onceki] of [['cinsiyet', '[data-cins="k"]', 'ad'], ['gun', '[data-akt="1.55"]', 'hedef'], ['hiz', '[data-hiz="0.5"]', 'gun']]) {
    await kurulumaKadar(onceki);
    for (let i = 0; i < 30 && (await ekranAdi()) !== ekran; i++) await bekle(100);
    assert.equal(await ekranAdi(), ekran);
    // K3 (güvenlik): cinsiyet ve gün seçimsiz açılır; dokunmadan Devam geçmez (hızda "önerilen" ön seçimi kalabilir)
    if (ekran !== 'hiz') {
      assert.equal(await js(`return document.querySelectorAll('.kurulum [aria-pressed="true"]').length`), 0, `${ekran}: ön seçim olmamalı`);
      assert.equal(await js(`return document.querySelector('.kurulum [data-ileri]').disabled`), true, `${ekran}: Devam kapalı`);
      await js(`document.querySelector('.kurulum [data-ileri]').click(); document.querySelector('.kurulum [data-ileri]').dispatchEvent(new MouseEvent('click', { bubbles: true }));`);
      await bekle(600);
      assert.equal(await ekranAdi(), ekran, `${ekran}: dokunmadan Devam geçmemeli`);
    }
    // Yerinde güncelleme: aynı düğüm kalır, odak seçili kartta, giriş canlandırması yeniden oynamaz
    await js(`window.__kok = document.querySelector('.kurulum'); window.__kart = document.querySelector(${JSON.stringify(secici)}); window.__kart.focus(); window.__kart.click();`);
    await bekle(800);
    assert.equal(await ekranAdi(), ekran, `${ekran}: seçim ekranı geçirmemeli`);
    assert.equal(await js(`return window.__kok === document.querySelector('.kurulum') && window.__kart.isConnected && document.activeElement === window.__kart`), true, `${ekran}: ekran yeniden çizildi ya da odak kaçtı`);
    assert.equal(await js(`return document.querySelector(${JSON.stringify(secici)}).getAttribute('aria-pressed')`), 'true', `${ekran}: seçili hâl`);
    assert.equal(await js(`return document.querySelectorAll('.kurulum [aria-pressed="true"]').length`), 1, `${ekran}: tek seçili`);
    assert.equal(await js(`const b = document.querySelector('.kurulum [data-ileri]'); return !!b && !b.disabled`), true, `${ekran}: Devam etkin`);
    // Seçili kartın işareti görünür (köşede onay)
    assert.notEqual(await js(`return getComputedStyle(document.querySelector(${JSON.stringify(secici)}), '::after').content`), 'none');
    await js(`document.querySelector('.kurulum [data-ileri]').click()`);
    for (let i = 0; i < 20 && (await ekranAdi()) === ekran; i++) await bekle(100);
    assert.notEqual(await ekranAdi(), ekran, `${ekran}: Devam geçirmeli`);
    // Geri dönen kullanıcıda açık seçim korunur (hızdan sonra hesaplama anı geri düğmesizdir, Planın hazır beklenir)
    if (ekran === 'hiz') for (let i = 0; i < 40 && (await ekranAdi()) !== 'plan'; i++) await bekle(100);
    await js(`document.querySelector('.kurulum [data-geri]').click()`);
    for (let i = 0; i < 20 && (await ekranAdi()) !== ekran; i++) await bekle(100);
    assert.equal(await js(`return document.querySelector(${JSON.stringify(secici)}).getAttribute('aria-pressed')`), 'true', `${ekran}: geri dönünce seçim korunmalı`);
    assert.equal(await js(`return document.querySelector('.kurulum [data-ileri]').disabled`), false, `${ekran}: geri dönünce Devam açık`);
    if (ekran === 'cinsiyet') {
      // Kadın seçen kullanıcı sağlık ekranında hamilelik seçeneğini görür
      await js(`document.querySelector('.kurulum [data-ileri]').click()`);
      await kurulumaKadar('kilo'); // Sıra 0b (H5): sağlık kilonun ardından
      for (let i = 0; i < 30 && (await ekranAdi()) !== 'saglik'; i++) await bekle(100);
      assert.equal(await js(`return !!document.querySelector('[data-saglik="hamile"]')`), true, 'kadında hamilelik seçeneği');
    }
    await kurulumBasla();
  }
});

test('K3: 360×640 ekranda Devam son içeriği örtmez (Hedef, Gün, Sağlık; sona kaydırınca arada boşluk)', { skip: atla, timeout: 90000 }, async () => {
  for (const [ekran, onceki] of [['hedef', 'saglik'], ['gun', 'hedef'], ['saglik', 'kilo']]) {
    await kurulumBasla(360, 640);
    await kurulumaKadar(onceki);
    for (let i = 0; i < 30 && (await ekranAdi()) !== ekran; i++) await bekle(100);
    const r = await js(`window.scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => setTimeout(r, 300));
      const a = document.querySelector('.k-alt-dugmeler .dugme').getBoundingClientRect();
      const ic = [...document.querySelectorAll('.k-govde .k-kart, .k-govde .cip, .k-govde .k-not, .k-govde .k-bki-kap')].filter((x) => x.offsetParent);
      return { dugme: a.top, son: Math.max(...ic.map((x) => x.getBoundingClientRect().bottom)) };`);
    assert.ok(r.dugme - r.son >= 16, `${ekran}: son içerik ${r.son}, Devam ${r.dugme}`);
  }
});

test('D3: Hoş geldin ekranında marka görseli (mezura dalgası) var, içerik dikeyde dengeli', { skip: atla }, async () => {
  for (const [g, y] of [[360, 780], [412, 915]]) {
    await kurulumBasla(g, y);
    await bekle(500);
    const r = await js(`const k = document.querySelector('.k-hos').getBoundingClientRect(), u = document.querySelector('.k-ust').getBoundingClientRect(), a = document.querySelector('.k-alt-dugmeler').getBoundingClientRect();
      return { dalga: !!document.querySelector('.k-hos .k-dalga svg path'), ust: k.top - u.bottom, alt: a.top - k.bottom };`);
    assert.ok(r.dalga, 'mezura dalgası');
    assert.ok(Math.abs(r.ust - r.alt) <= 0.25 * y, `${g}: üst boşluk ${r.ust}, alt boşluk ${r.alt}`);
  }
});

test('D4: Hedef ekranında BKİ bantının üstünde seçili kilonun ▼ işaretçisi; cetvelle birlikte kayar', { skip: atla }, async () => {
  await kurulumBasla();
  await kurulumaKadar('saglik'); // Sıra 0b (H5): hedef sağlığın ardından
  for (let i = 0; i < 30 && (await ekranAdi()) !== 'hedef'; i++) await bekle(100);
  const konum = () => js(`const i = document.querySelector('[data-bki-isaret]'), b = document.querySelector('.k-bki'); if (!i) return null; const r = i.getBoundingClientRect(), q = b.getBoundingClientRect();
    const c = document.querySelector('[data-cetvel]'); return { oran: (r.left + r.width / 2 - q.left) / q.width, ust: r.bottom <= q.top + 1, min: +c.dataset.min, max: +c.dataset.max, deger: parseFloat(c.querySelector('[data-ct-deger]').textContent.replace(',', '.')) };`);
  const a = await konum();
  assert.ok(a, 'işaretçi yok');
  assert.ok(a.ust, 'işaretçi bantın üstünde');
  assert.ok(Math.abs(a.oran - (a.deger - a.min) / (a.max - a.min)) < 0.03, JSON.stringify(a));
  await js(`const c = document.querySelector('[data-cetvel]'); const p = c.querySelector('.ct-pencere'); const { kayma, ARALIK } = await import('/js/cetvel.js');
    p.scrollLeft = kayma({ min: +c.dataset.min, adim: +c.dataset.adim }, 80, ARALIK[c.dataset.yon]); p.dispatchEvent(new Event('scroll')); await new Promise((r) => setTimeout(r, 400));`);
  const b = await konum();
  assert.ok(Math.abs(b.oran - (b.deger - b.min) / (b.max - b.min)) < 0.03, JSON.stringify(b));
  assert.ok(b.oran < a.oran, 'daha düşük hedef sola kayar');
});

test('D8: Planın hazır ekranı A4 dilinde: "kaldı" yok, "1. hafta: sadece yaz. 2. haftadan hedefin ≈N kcal.", N = plan().hedef (hareket payı yok)', { skip: atla, timeout: 60000 }, async () => {
  await kurulumBasla();
  await kurulumaKadar('hiz');
  for (let i = 0; i < 40 && (await ekranAdi()) !== 'plan'; i++) await bekle(100);
  await bekle(300);
  const r = await js(`const { plan } = await import('/js/calc.js'); const { anahtar } = await import('/js/store.js'); const { sayi } = await import('/js/ui.js');
    const t = JSON.parse(localStorage.getItem('denge.kurulum')).t;
    const N = sayi(plan({ ...t, uyarlanabilir: false, proteinKademe: true, baslangicTarih: anahtar() }).hedef);
    return { N, metin: document.querySelector('.kurulum').innerText.replace(/\\u00a0/g, ' ') };`);
  assert.ok(r.metin.includes(`1. hafta: sadece yaz. 2. haftadan hedefin ≈${r.N} kcal.`), r.metin.slice(0, 300));
  assert.ok(!/kaldı/i.test(r.metin), '1. haftada "kaldı" yok');
  assert.ok(!/günlük hedefin/.test(r.metin), 'rehberli programda 1. hafta "günlük hedefin" denmez');
});

// ---------- D5–D7: "Koçun seni tanısın" ----------
const tanisAc = async (soru) => { await profilAc('yeni', 'bugun'); await js(`(await import('/js/tanis.js')).tanisAc('${soru}'); await new Promise((r) => setTimeout(r, 500));`); };
test('D5: Akıllı saat sorusunda simgesiz yazı kutuları; "Saatim yok" ızgaranın altında metin düğmesi', { skip: atla }, async () => {
  await tanisAc('saat');
  const r = await js(`const g = document.querySelector('.tanis .k-izgara'); const yok = document.querySelector('.tanis [data-tanis-saat="yok"]');
    return { kutu: g.querySelectorAll('.k-kart').length, simge: g.querySelectorAll('svg, img, .simge-kutu').length, yokIcinde: g.contains(yok), yokMetin: yok.classList.contains('metin-dugme'), alti: yok.getBoundingClientRect().top >= g.getBoundingClientRect().bottom };`);
  assert.equal(r.simge, 0, 'kutularda simge yok');
  assert.equal(r.kutu, 5);
  assert.ok(!r.yokIcinde && r.yokMetin && r.alti, JSON.stringify(r));
});
test('D6: Neden çipleri cümle düzeninde ("Sağlık"); kayıt küçük harfle sürer', { skip: atla }, async () => {
  await tanisAc('neden');
  const metinler = await js(`return [...document.querySelectorAll('.tanis [data-tanis-neden]')].map((b) => b.textContent.trim())`);
  assert.ok(metinler.length >= 5);
  for (const m of metinler) assert.equal(m[0], m[0].toLocaleUpperCase('tr'), m);
  assert.ok(metinler.includes('Sağlık'));
});
test('D7: "Kendi cümlen" alanında yeniden boyutlandırma tutamacı yok (resize: none)', { skip: atla }, async () => {
  await tanisAc('neden');
  assert.equal(await js(`return getComputedStyle(document.querySelector('#tanis-neden')).resize`), 'none');
});

// ---------- C22–C29: Ölçüm ----------
const olcumAc = async (profil, tema = 'koyu', g = 412) => {
  await profilAc(profil, 'vucut', tema, g);
  for (let i = 0; i < 50 && !(await js(`return !!document.querySelector('.m3-svg .m3-etiket')`)); i++) await bekle(100);
};
test('C22: kaydırıcı kilo ekseninde: solda "114 kg · tarih", sağda "88 kg hedef", başparmak bugünkü kiloda', { skip: atla }, async () => {
  await olcumAc('yeni');
  const r = await js(`const z = document.querySelector('[data-m3-zaman]'); const u = [...document.querySelectorAll('.m3-zaman-uc span')].map((x) => x.textContent.trim());
    return { u, oran: (+z.value - +z.min) / (+z.max - +z.min) };`);
  assert.match(r.u[0], /^114 kg · \d+ \S+$/);
  assert.equal(r.u[1], '88 kg hedef');
  // yeni: 114 → 113,1 kg, hedef 88 → yolun %3,5'i
  assert.ok(Math.abs(r.oran - 0.9 / 26) < 0.01, `başparmak ${r.oran}`);
  // Sürükleyip bırakınca hedefe, okla bir durak geriye
  await js(`const z = document.querySelector('[data-m3-zaman]'); z.value = z.max; z.dispatchEvent(new Event('input')); z.dispatchEvent(new Event('change'));`);
  // Çizim eşzamansız (şerit çözülür): yük altında da geçsin diye yoklanır
  let et = '';
  for (let i = 0; i < 50 && !/Hedef/.test(et); i++) { await bekle(100); et = await js(`return document.querySelector('[data-m3-tarih]').textContent`); }
  assert.match(et, /Hedef/);
});
test('C23: Ölçülerim özeti "2/11 ölçü · tarih"', { skip: atla }, async () => {
  await olcumAc('yeni');
  assert.match(await js(`return document.querySelector('[data-olculer] summary .sag').textContent.trim()`), /^2\/11 ölçü · \d+ \S+$/);
});
test('C24: kartta tek yağ oranı (hesaptaki); Navy ve RFM ayrıntısı (?) içinde', { skip: atla }, async () => {
  for (const profil of ['yeni', 'beden-yapay', 'demo']) {
    await olcumAc(profil);
    const r = await js(`const k = document.querySelector('[data-tur="kompozisyon"]'); const { yagDurumu, sonOlcumler } = await import('/js/calc.js'); const { store } = await import('/js/store.js');
      const yd = yagDurumu(store.get().profil, sonOlcumler().son);
      return { yuzde: (k.innerText.match(/%\\s?\\d+([,.]\\d)?/g) || []).length, metin: k.innerText, buyuk: k.querySelector('.buyuk-sayi')?.textContent, oran: yd.oran, soru: !!k.querySelector('[data-yag-ayrinti]'), ustSoru: k.querySelectorAll('.kart-bas .soru, [data-yag-durumu] .soru').length };`);
    assert.equal(r.yuzde, 1, `${profil}: tek yüzde: ${r.metin}`);
    assert.ok(!/Hesaptaki|Navy|RFM/.test(r.metin), profil);
    assert.equal(r.buyuk, '%' + String(Math.round(r.oran * 10) / 10).replace('.', ','), profil);
    assert.ok(r.soru, `${profil}: (?) ayrıntı`);
    assert.equal(r.ustSoru, 1, `${profil}: başlıkta ve sayıda tek (?)`);
  }
  await js(`document.querySelector('[data-yag-ayrinti]').click(); await new Promise((r) => setTimeout(r, 500));`);
  const sayfa = await js(`return document.querySelector('.sayfa.yag-ayrinti, .yag-ayrinti')?.innerText || ''`);
  assert.match(sayfa, /Navy/); assert.match(sayfa, /RFM/);
  // Navy'nin eksik ölçüsü yazılır (kadında kalça): yeni profil (boyun ve bel var, kalça yok) kadın yapılır
  await olcumAc('yeni');
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = 'k'; }); await new Promise((r) => setTimeout(r, 300));
    (await import('/js/views/vucut.js')).yagAyrintisiAc(); await new Promise((r) => setTimeout(r, 400));`);
  let kadin = '';
  for (let i = 0; i < 20 && !/Navy/.test(kadin); i++) { await bekle(100); kadin = await js(`return [...document.querySelectorAll('.yag-ayrinti')].map((x) => x.innerText).filter((x) => /Navy/.test(x)).at(-1) || ''`); }
  assert.match(kadin, /kalça ölçüsü yok/);
  assert.ok(!/boyun ölçüsü yok/.test(kadin), kadin);
});
test('C25: Bel hedefi "91 cm" (boyun yarısı 90,5), altında "33,5 cm kaldı"', { skip: atla }, async () => {
  await olcumAc('yeni');
  const r = await js(`const d = document.querySelector('[data-bel-hedefi]'); return { satir1: d.firstChild.textContent + d.querySelector('.birim').textContent, alt: d.querySelector('small').textContent, birimAltta: !!d.querySelector('small .birim') || /cm,/.test(d.querySelector('small').textContent) };`);
  assert.equal(r.satir1, '91cm');
  assert.equal(r.alt, '33,5 cm kaldı');
  assert.ok(!r.birimAltta);
});
test('C26: kalça ölçüsü yokken bel/kalça oranı "—" değil "Kalçanı ölç"; verisi olmayan kullanıcıda aynı bağlantı iki kez yok', { skip: atla }, async () => {
  await olcumAc('yeni');
  const r = await js(`const k = document.querySelector('[data-tur="kompozisyon"]'); const b = k.querySelector('[data-bolge="kalca"]'); return { metin: b?.textContent.trim(), tire: k.innerText.includes('—') };`);
  assert.equal(r.metin, 'Kalçanı ölç');
  assert.ok(!r.tire, 'tire kalmadı');
  // Hiç ölçüsü olmayan kullanıcı
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.olcum = []; });`);
  await git(`/?b=${++n}#/vucut`); await bekle(500);
  const bag = await js(`return [...document.querySelectorAll('[data-tur="kompozisyon"] .olc-bag')].map((b) => b.textContent.trim())`);
  assert.equal(new Set(bag).size, bag.length, `tekrar: ${JSON.stringify(bag)}`);
});
test('C27: veri yokken sağlık kutuları "Ekle" der, ipucunda tik değil saat simgesi', { skip: atla }, async () => {
  await olcumAc('yeni');
  const r = await js(`const k = [...document.querySelectorAll('[data-tur="saglik"] .g-kucuk')].filter((b) => b.querySelector('.sk-bos'));
    return k.map((b) => ({ yazi: b.querySelector('.sk-bos').textContent, saat: !!b.querySelector('.g-k-ipucu .ikon'), renkli: !!b.querySelector('.g-k-durum[style]') }));`);
  assert.ok(r.length >= 3, JSON.stringify(r));
  for (const x of r) { assert.equal(x.yazi, 'Ekle'); assert.ok(x.saat && !x.renkli, JSON.stringify(x)); }
});
// Piksel ölçümleri ürünün yazı tipiyle (Onest) anlamlı; yüklenmemişse (CI'da yedek yazı tipi ~%17 geniş) test atlanır ve nedeni yazılır.
const onestDurumu = () => js(`return document.fonts.check('400 16px Onest') && document.fonts.check('600 16px Onest') ? '' : [...document.fonts].map((f) => f.family + ':' + f.status).join(', ') || 'yazı tipi yok';`);
test('C28: kart altı ikili kalıp tek satır, genişlik içeriğe göre; açık temada ikincil düğme gri dolgulu (yeni ve demo)', { skip: atla, timeout: 120000 }, async (ctx) => {
  for (const profil of ['yeni', 'demo']) for (const tema of ['koyu', 'acik']) for (const g of [360, 412]) {
    await olcumAc(profil, tema, g);
    const yt = process.env.CI ? 'Linux CI: metin genişliği Windows/Android ölçümünden ~%17 geniş (Onest yüklü iken bile; 7 Aralık, koşu 47760162212); piksel kapısı yerelde koşar' : await onestDurumu(); if (yt) { ctx.skip(yt); return; }
    await bekle(400);
    const r = await js(`return [...document.querySelectorAll('[data-beden-kart] .ikili-eylem, [data-tur="kuvvet"] .ikili-eylem, [data-tur="foto"] .ikili-eylem')].map((k) => {
      const d = [...k.querySelectorAll('.dugme')]; const ust = d.map((x) => x.getBoundingClientRect().top);
      return { sayi: d.length, tekSatir: d.every((x) => getComputedStyle(x).whiteSpace === 'nowrap' && x.getBoundingClientRect().height <= 60), ayniSira: Math.max(...ust) - Math.min(...ust) < 2,
        genislik: d.map((x) => Math.round(x.getBoundingClientRect().width)), kap: Math.round(k.getBoundingClientRect().width),
        zemin: getComputedStyle(k.querySelector('.ikincil-d')).backgroundColor };
    });`);
    assert.equal(r.length, 3, `${tema} ${g}: üç kartta kalıp`);
    for (const x of r) {
      assert.ok(x.tekSatir && x.ayniSira, `${profil} ${tema} ${g}: ${JSON.stringify(x)}`);
      assert.ok(x.genislik.every((w) => w < x.kap * 0.5 + 40), `${tema} ${g}: içerik genişliği ${JSON.stringify(x)}`);
      if (tema === 'acik') assert.notEqual(x.zemin, 'rgb(255, 255, 255)', `açık temada ikincil düğme beyaz kalmamalı: ${x.zemin}`);
    }
    // Program alt sayfasında da iki düğme aynı sırada
    await js(`(await import('/js/program.js')).programAc(); await new Promise((r) => setTimeout(r, 600));`);
    const pr = await js(`const k = [...document.querySelectorAll('.sayfa .ikili-eylem')].at(-1); const d = [...k.querySelectorAll('.dugme')]; const u = d.map((x) => x.getBoundingClientRect().top);
      const cs = getComputedStyle(k); const kap = k.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return { fark: Math.max(...u) - Math.min(...u), toplam: Math.round(d.reduce((t, x) => t + x.getBoundingClientRect().width, 0) + parseFloat(cs.columnGap || 0) * (d.length - 1)), kap: Math.round(kap) };`);
    assert.ok(pr.fark < 2, `${profil} ${tema} ${g}: program alt sayfasında düğmeler ayrı sırada (${JSON.stringify(pr)})`);
    // Sıra 4b: yazı tipinden bağımsız pay; iki eylem ve aradaki boşluk kabın en az 16 px gerisinde kalır
    assert.ok(pr.toplam <= pr.kap - 16, `${profil} ${tema} ${g}: program alt sayfasında pay 16 px'ten az (${JSON.stringify(pr)})`);
  }
});
test('C29: kan tahlili satırında sayı rozeti yok; durum yazıyla ("N değer yüksek")', { skip: atla }, async () => {
  await olcumAc('demo');
  const r = await js(`const s = document.querySelector('[data-saglik-ac="tahlil"]'); return { rozet: !!s.querySelector('.rozet'), metin: s.innerText };`);
  assert.ok(!r.rozet, 'rozet kaldırıldı');
  assert.match(r.metin, /\d+ değer (yüksek|düşük)|değerler iyi/);
});
