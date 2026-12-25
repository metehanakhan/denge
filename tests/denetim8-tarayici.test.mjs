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
// Karşılamada "Devam" yok: üyelikle Google ile kayıt ve "Hesapsız başla" var (25 Aralık), D3 ona bakar
test('D1: "Devam" düğmesi her kurulum ekranında aynı yükseklikte (360 ve 412 px)', { skip: atla, timeout: 120000 }, async () => {
  for (const [g, y] of [[360, 780], [412, 915]]) {
    await kurulumBasla(g, y);
    const ust = {};
    const once = Object.fromEntries(['ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'saglik', 'hiz', 'plan'].map((e) => [e, async () => { await bekle(e === 'plan' ? 1800 : 350); ust[e] = await devamUst(); }]));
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
    // Seçili kartın işareti görünür (köşede onay; hızda dolu renk ve yolun parlak çizgisi)
    if (ekran === 'hiz') assert.equal(await js(`const dolu = (b) => getComputedStyle(b).backgroundImage.includes('gradient'); return [...document.querySelectorAll('.hz-kart')].every((x) => dolu(x) === (x.getAttribute('aria-pressed') === 'true')) && document.querySelectorAll('.hy-cizgi').length === 1`), true, 'hiz: seçili satır ayrı görünmüyor');
    else assert.notEqual(await js(`return getComputedStyle(document.querySelector(${JSON.stringify(secici)}), '::after').content`), 'none');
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

// 22 Aralık ilk açılış turu: karşılamanın yeni ana görseli (js/karsilama.js); metin ve düğmeler görselin altında, kaydırma yok
test('D3: Karşılama tek ekrana sığar: ana görsel, başlık, Google ile kayıt, "Hesapsız başla" ve aydınlatma satırı görünür', { skip: atla }, async () => {
  for (const [g, y] of [[360, 640], [360, 780], [412, 915]]) {
    await kurulumBasla(g, y);
    await bekle(1800);
    const r = await js(`const q = (s) => document.querySelector(s).getBoundingClientRect(), h = q('.k-hos'), d = q('.k-hosgeldin [data-uy="google"]'), b = q('.k-hosgeldin .uy-bilgi'), u = q('.k-hosgeldin [data-uy="hesapsiz"]');
      return { gorsel: q('.krs').height, ust: h.top, bosluk: d.top - h.bottom, sira: d.bottom <= u.top && u.bottom <= b.top, alt: b.bottom, kayar: document.documentElement.scrollHeight - innerHeight, yatay: document.documentElement.scrollWidth - innerWidth, bilgi: document.querySelector('.uy-bilgi').textContent };`);
    assert.ok(r.gorsel >= y - 1 && r.ust > 0.3 * y, JSON.stringify(r));
    assert.ok(r.bosluk >= 0 && r.sira && r.alt <= y && r.kayar <= 0 && r.yatay <= 0, `${g}×${y}: ${JSON.stringify(r)}`);
    assert.match(r.bilgi, /Avrupa’daki bir sunucuda.*aydınlatma metnini/);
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
  assert.equal(r.kutu, 8);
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
// Ö TUR 1: kilo kaydırıcısı kalktı; tek denetim zaman seçici (İlk · Bugün · Hedef), her durakta gün ve kilo
test('C22 (Ö TUR 1): zaman seçicide "İlk · Bugün · Hedef" ve kilolar; Hedef dokunuşunda "Hedefteki sen"', { skip: atla }, async () => {
  await olcumAc('yeni');
  const r = await js(`return [...document.querySelectorAll('[data-m3-durak]')].map((b) => ({ ad: b.querySelector('span').textContent, kg: b.querySelector('b').textContent, secili: b.getAttribute('aria-pressed') }))`);
  assert.equal(r.length, 3, JSON.stringify(r));
  assert.match(r[0].ad, /^\d+ \S+$/); assert.equal(r[0].kg, '114 kg');
  assert.equal(r[1].ad, 'Bugün'); assert.equal(r[1].secili, 'true');
  assert.deepEqual([r[2].ad, r[2].kg], ['Hedef', '88 kg']);
  assert.ok(!(await js(`return !!document.querySelector('input[data-m3-zaman], .m3-secim, [data-m3-tum-sec]')`)), 'eski kaydırıcı ve iki segment yok');
  await js(`document.querySelector('[data-m3-durak]:last-child').click()`);
  // Çizim eşzamansız (şerit çözülür): yük altında da geçsin diye yoklanır
  let et = '';
  for (let i = 0; i < 50 && !/Hedefteki/.test(et); i++) { await bekle(100); et = await js(`const r = document.querySelector('[data-m3-rozet]'); return r && !r.hidden ? r.textContent : ''`); }
  assert.match(et, /Hedefteki sen, 88 kg/);
});
// 119/olcum: özet "2/11" ve doluluk çubuğu; ara noktalı tarih kalktı (tarih her satırda ve bölge panelinde)
test('C23: Ölçülerim özeti "2/11"', { skip: atla }, async () => {
  await olcumAc('yeni');
  assert.match(await js(`return document.querySelector('[data-olculer] .os-ozet > :last-child').textContent.trim()`), /^2\/11$/);
  assert.ok(await js(`return !!document.querySelector('[data-olculer] .os-cubuk i')`), 'doluluk çubuğu');
});
// Ö TUR 1 (bulgu 6): tek ana gösterge bel / boy oranı; yağ oranı (hesaptaki tek sayı, C24) ve kütleler altındaki kutularda (24 Aralık)
test('C24 (Ö TUR 1): ana gösterge bel / boy; kutularda tek yağ oranı (hesaptaki), Navy ve RFM kutunun ayrıntısında', { skip: atla }, async () => {
  for (const profil of ['yeni', 'beden-yapay', 'demo']) {
    await olcumAc(profil);
    const r = await js(`const k = document.querySelector('[data-tur="kompozisyon"]'); const { yagDurumu, sonOlcumler, belBoy } = await import('/js/calc.js'); const { store } = await import('/js/store.js');
      const p = store.get().profil, son = sonOlcumler().son; const yd = yagDurumu(p, son);
      return { acik: k.innerText, buyuk: k.querySelector('.buyuk-sayi')?.textContent, bb: belBoy(son.bel, p.boy).v, oran: yd.oran, soru: !!k.querySelector('[data-yag-ayrinti]'), ustSoru: k.querySelectorAll('.kart-bas .soru').length, ustAsistan: k.querySelectorAll('.kart-bas [data-mebran-anlat]').length, rozet: !!k.querySelector('.rozet') };`);
    assert.equal(r.buyuk, r.bb.toFixed(2).replace('.', ','), profil);
    assert.equal((r.acik.match(/%\s?\d+([,.]\d)?/g) || []).length, 1, `${profil}: tek yüzde: ${r.acik}`);
    assert.ok(r.acik.includes('%' + String(Math.round(r.oran * 10) / 10).replace('.', ',')), profil);
    assert.ok(!/Hesaptaki|Navy|RFM|Yüksek risk|Riskli/.test(r.acik), profil);
    assert.ok(r.soru, `${profil}: yağ satırı ayrıntıyı açar`);
    // 119/olcum: ipucu (?) kalktı; başlıkta asistana soran tek küre
    assert.equal(r.ustSoru, 0, `${profil}: başlıkta (?) yok`);
    assert.equal(r.ustAsistan, 1, `${profil}: başlıkta asistan girişi`);
    assert.ok(!r.rozet, `${profil}: risk rozeti yok`);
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
test('C25 (Ö TUR 1): bel hedefi tek cümlede: "Hedef 0,5: belin 91 cm. 33,5 cm kaldı."', { skip: atla }, async () => {
  await olcumAc('yeni');
  assert.equal(await js(`return document.querySelector('[data-bel-hedefi]').textContent.trim()`), 'Hedef 0,5: belin 91 cm. 33,5 cm kaldı.');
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
// Ö TUR 1 (bulgu 7): boş sağlık ölçüleri kutu değil, tek "ekle" satırı; verisi olan kutular kalır
test('C27 (Ö TUR 1): yeni kullanıcıda boş "Ekle" kutusu yok; elle ekleme tek satır ve seçim sayfası', { skip: atla }, async () => {
  await profilAc('yeni', 'vucut?bolum=saglik');
  const r = await js(`return { bos: document.querySelectorAll('[data-tur="saglik"] .sk-bos').length, satir: document.querySelector('[data-saglik-sec]')?.innerText.trim() }`);
  assert.equal(r.bos, 0);
  assert.match(r.satir, /^Nabız, tansiyon ya da uyku ekle/);
  await js(`document.querySelector('[data-saglik-sec]').click(); await new Promise((r) => setTimeout(r, 500));`);
  assert.deepEqual(await js(`return [...document.querySelectorAll('.sayfa [data-elle]')].map((b) => b.dataset.elle)`), ['nabiz', 'tansiyon', 'uyku']);
});
// Piksel ölçümleri ürünün yazı tipiyle (Onest) anlamlı; yüklenmemişse (CI'da yedek yazı tipi ~%17 geniş) test atlanır ve nedeni yazılır.
const onestDurumu = () => js(`return document.fonts.check('400 16px Onest') && document.fonts.check('600 16px Onest') ? '' : [...document.fonts].map((f) => f.family + ':' + f.status).join(', ') || 'yazı tipi yok';`);
test('C28: kart altı ikili kalıp tek satır, genişlik içeriğe göre; açık temada ikincil düğme gri dolgulu (yeni ve demo)', { skip: atla, timeout: 120000 }, async (ctx) => {
  for (const profil of ['yeni', 'demo']) for (const tema of ['koyu', 'acik']) for (const g of [360, 412]) {
    // Ö TUR 1: kuvvet kartı Sağlık bölümünde, fotoğraf kartı Ölçüler'de; Bedenim tek eylemli (ikili kalıp yok)
    const r = [];
    for (const rota of ['vucut', 'vucut?bolum=saglik']) {
    await profilAc(profil, rota, tema, g);
    const yt = process.env.CI ? 'Linux CI: metin genişliği Windows/Android ölçümünden ~%17 geniş (Onest yüklü iken bile; 7 Aralık, koşu 47760162212); piksel kapısı yerelde koşar' : await onestDurumu(); if (yt) { ctx.skip(yt); return; }
    await bekle(400);
    r.push(...await js(`return [...document.querySelectorAll('[data-tur="kuvvet"] .ikili-eylem, [data-tur="foto"] .ikili-eylem')].map((k) => {
      const d = [...k.querySelectorAll('.dugme')]; const ust = d.map((x) => x.getBoundingClientRect().top);
      return { sayi: d.length, tekSatir: d.every((x) => getComputedStyle(x).whiteSpace === 'nowrap' && x.getBoundingClientRect().height <= 60), ayniSira: Math.max(...ust) - Math.min(...ust) < 2,
        genislik: d.map((x) => Math.round(x.getBoundingClientRect().width)), kap: Math.round(k.getBoundingClientRect().width),
        zemin: getComputedStyle(k.querySelector('.ikincil-d')).backgroundColor };
    });`));
    }
    assert.equal(r.length, 2, `${tema} ${g}: iki kartta kalıp`);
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
  await profilAc('demo', 'vucut?bolum=saglik'); // Ö TUR 1: kan tahlili Sağlık bölümünde
  const r = await js(`const s = document.querySelector('[data-saglik-ac="tahlil"]'); return { rozet: !!s.querySelector('.rozet'), metin: s.innerText };`);
  assert.ok(!r.rozet, 'rozet kaldırıldı');
  assert.match(r.metin, /\d+ değer (yüksek|düşük)|değerler iyi/);
});
