// Sıra 2 / E1 (C47) davranış testi, gerçek tarayıcıda gerçek tuşlamayla: saat girişi "830" gibi üç rakamı kabul eder,
// yazarken yanlış bölmez ("83:0" yok), geçersizde sessizce eski saate dönmez (işaret + ipucu + aria-invalid),
// yazma ve yapıştırma aynı kuralı izler, hatırlatma geçersiz saatle eski saate kurulmaz; kayıt biçimi "SS:DD" (bildirim.js).
// Chrome ya da Edge yoksa atlanır. KOK=<klasör> ile başka bir kopyada (ör. 64964e9) koşturulabilir: eski kodda düşer.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git, boyut, cdp;
let n = 0;
before(async () => {
  if (atla) return;
  t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1, kok: process.env.KOK ? resolve(process.env.KOK) : undefined });
  ({ js, git, boyut, cdp } = t);
});
after(async () => { await t?.kapat(); });

const ALAN = '.sayfa [data-saat="tarti"]';
async function hatirlatmaAc(tema = 'koyu') {
  await boyut(390, 844, 1, true);
  await git(`/?h=${++n}#/daha`);
  await profilYukle(js, 'yeni', tema);
  await git(`/?c=${++n}#/daha`);
  await js(`document.querySelector('[data-e="hatirlatma"]').click();`);
  for (let i = 0; i < 40 && !(await js(`return !!document.querySelector(${JSON.stringify(ALAN)})`)); i++) await bekle(100);
  await bekle(500); // alt sayfanın açılış hareketi bitsin (yük altında odak kaçmasın)
}
// Gerçek tuşlama (Android sayısal klavyesi gibi tek tek): alanı seç, eskisini sil, karakterleri bas
async function tusla(metin, { sec = true } = {}) {
  if (sec) {
    for (let i = 0; i < 20; i++) {
      if (await js(`const g = document.querySelector(${JSON.stringify(ALAN)}); g.focus(); g.select(); return document.activeElement === g && g.selectionEnd - g.selectionStart === g.value.length;`)) break;
      await bekle(100);
    }
  }
  for (const c of metin) {
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c });
    await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c });
  }
  await bekle(30);
}
const deger = () => js(`return document.querySelector(${JSON.stringify(ALAN)}).value`);
async function cik() { await js(`document.querySelector(${JSON.stringify(ALAN)}).blur();`); await bekle(60); }
const durum = () => js(`const g = document.querySelector(${JSON.stringify(ALAN)}); const ip = document.getElementById(g.getAttribute('aria-describedby'));
  const cs = getComputedStyle(g), r = ip.getBoundingClientRect();
  return { deger: g.value, gecersiz: g.getAttribute('aria-invalid'), ipucu: ip.textContent, gorunur: r.width > 2 && r.height > 2 && getComputedStyle(ip).display !== 'none',
    kenar: cs.borderTopColor, uyari: getComputedStyle(document.documentElement).getPropertyValue('--uyari').trim(), risk: getComputedStyle(document.documentElement).getPropertyValue('--risk').trim() };`);
const rgb = (hex) => { const h = hex.replace('#', ''); return `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})`; };

test('E1: yazıp alandan çıkınca tek kural: "830" → 08:30, "930" → 09:30, "7" → 07:00, "0830", "8:30", "2130", "123"', { skip: atla, timeout: 90000 }, async () => {
  await hatirlatmaAc();
  const beklenen = { '830': '08:30', '930': '09:30', '7': '07:00', '0830': '08:30', '8:30': '08:30', '2130': '21:30', '123': '01:23', '21': '21:00' };
  for (const [yaz, c] of Object.entries(beklenen)) {
    await tusla(yaz);
    await cik();
    const d = await durum();
    assert.equal(d.deger, c, `"${yaz}"`);
    assert.equal(d.gecersiz, null, `"${yaz}" geçerli, işaret yok`);
    assert.ok(!d.gorunur, `"${yaz}" ipucu gizli`);
  }
});

test('E1: yazarken üç rakam yanlış bölünmez ("83:0" yok); dört rakam "SS:DD" olur', { skip: atla, timeout: 60000 }, async () => {
  await hatirlatmaAc();
  await tusla('830');
  assert.equal(await deger(), '830', 'üç rakam olduğu gibi (karar alandan çıkınca)');
  await cik();
  assert.equal(await deger(), '08:30');
  await tusla('213');
  assert.equal(await deger(), '213');
  await tusla('0', { sec: false });
  assert.equal(await deger(), '21:30', 'dördüncü rakamda iki nokta');
});

test('E1: geçersizde sessiz geri dönüş yok: değer kalır, aria-invalid, görünür ipucu, kırmızı olmayan kenar', { skip: atla, timeout: 90000 }, async () => {
  await hatirlatmaAc();
  const gorunen = { '21:5': '21:5', '2400': '24:00', '99': '99', '8:30PM': '8:30P', '960': '960' }; // maxlength 5
  for (const [yaz, g] of Object.entries(gorunen)) {
    await tusla(yaz);
    await cik();
    const d = await durum();
    assert.equal(d.deger, g, `"${yaz}": değer eski saate dönmedi`);
    assert.equal(d.gecersiz, 'true', `"${yaz}": aria-invalid`);
    assert.equal(d.ipucu, 'Saat 08:30 gibi yazılır');
    assert.ok(d.gorunur, `"${yaz}": ipucu görünür`);
    assert.equal(d.kenar, rgb(d.uyari), `"${yaz}": kenar amber (--uyari)`);
    if (d.risk) assert.notEqual(d.kenar, rgb(d.risk), 'kenar kırmızı değil');
  }
  // Düzeltince işaret hemen kalkar
  await tusla('0830');
  const d = await durum();
  assert.equal(d.gecersiz, null);
  assert.equal(d.ipucu, '24 saat, ör. 08:30');
  assert.ok(!d.gorunur);
});

test('E1: yapıştırma yazmayla aynı kural ("123" → 01:23, "830" → 08:30); "8:30 PM" yutulmaz, işaretlenir', { skip: atla, timeout: 60000 }, async () => {
  await hatirlatmaAc();
  const yapistir = (m) => js(`const g = document.querySelector(${JSON.stringify(ALAN)}); g.focus(); g.select(); const dt = new DataTransfer(); dt.setData('text/plain', ${JSON.stringify(m)});
    g.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return g.value;`);
  for (const m of ['123', '830', '930', '7', '0830', '8:30', '2130', '21:5', '2400', '99']) {
    await tusla(m);
    await cik();
    const yazilan = await durum();
    await yapistir(m);
    await cik();
    const yapisan = await durum();
    assert.deepEqual([yapisan.deger, yapisan.gecersiz], [yazilan.deger, yazilan.gecersiz], `"${m}": yazma ve yapıştırma aynı`);
  }
  await yapistir('8:30 PM');
  await cik();
  const d = await durum();
  assert.deepEqual([d.deger, d.gecersiz, d.gorunur], ['8:30 PM', 'true', true], '"8:30 PM" görünür kalır ve işaretlenir (kırpılıp 08:30 olmaz)');
});

test('E1: Kaydet geçersiz saatle eski saate kurmaz (alan odaklanır); "830" "08:30" olarak kaydedilir (bildirim.js biçimi)', { skip: atla, timeout: 60000 }, async () => {
  await hatirlatmaAc();
  const once = await js(`const { store } = await import('/js/store.js'); return store.get().hatirlatma?.tarti?.saat ?? null;`);
  await tusla('21:5');
  await js(`document.querySelector('.sayfa [data-kaydet]').click();`);
  await bekle(300);
  const r = await js(`const { store } = await import('/js/store.js'); const g = document.querySelector(${JSON.stringify(ALAN)});
    return { acik: !!g?.isConnected, odak: document.activeElement === g, gecersiz: g?.getAttribute('aria-invalid'), kayit: store.get().hatirlatma?.tarti?.saat ?? null };`);
  assert.ok(r.acik, 'sayfa açık kaldı');
  assert.ok(r.odak, 'geçersiz alan odakta');
  assert.equal(r.gecersiz, 'true');
  assert.equal(r.kayit, once, 'kayıt değişmedi (eski saate sessizce kurulmadı)');
  await tusla('830');
  await js(`document.querySelector('.sayfa [data-kaydet]').click();`);
  await bekle(500);
  const kayit = await js(`const { store } = await import('/js/store.js'); return store.get().hatirlatma?.tarti?.saat;`);
  assert.equal(kayit, '08:30');
  assert.match(kayit, /^([01]\d|2[0-3]):[0-5]\d$/, 'bildirim.js "SS:DD"');
});

// ---------- T4 ve T5 (yerleşim; 360, 390, 412 px, iki tema) ----------
async function rotaAc(profil, rota, tema, g, hazirla = '') {
  await boyut(g, { 360: 780, 390: 844, 412: 915 }[g], 1, true);
  await git(`/?h=${++n}#/daha`);
  await profilYukle(js, profil, tema);
  if (hazirla) await js(hazirla);
  await git(`/?c=${++n}#/${rota}`);
  await bekle(500);
}
// Bir öğenin metni kaç satır? Yalnız yazı düğümlerinin satır kutuları; üst kenarları 6 px'ten yakınsa aynı satır
const SATIR = `const satir = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const ustler = [];
  for (let d = w.nextNode(); d; d = w.nextNode()) { if (!d.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(d); for (const x of r.getClientRects()) if (x.width > 1) ustler.push(x.top); }
  return ustler.sort((a, b) => a - b).reduce((n, u, i, l) => n + (i && u - l[i - 1] > 6 ? 1 : 0), ustler.length ? 1 : 0); };`;

test('T4: Araçlar yolculuk sahnesi alt satırı; etiket ve değer kendi içinde kırılmaz, 360 px\'te iki satır, kart dışına taşmaz', { skip: atla, timeout: 120000 }, async () => {
  for (const tema of ['koyu', 'acik']) for (const g of [360, 390, 412]) {
    await rotaAc('yeni', 'daha', tema, g);
    const r = await js(`${SATIR} const a = document.querySelector('.dp-alt'); const s = [...a.children]; // 22 Aralık: profil kartı ekranın eninde sahne; kenar ekranın kenarı
      return { satirlar: s.map(satir), ust: s.map((x) => Math.round(x.getBoundingClientRect().top)), tasma: s.some((x) => x.getBoundingClientRect().right > innerWidth - 8 || x.getBoundingClientRect().left < 8), metin: s.map((x) => x.textContent.trim()) };`);
    assert.deepEqual(r.satirlar, [1, 1], `${tema} ${g}: kendi içinde kırılma ${JSON.stringify(r.metin)}`);
    assert.ok(!r.tasma, `${tema} ${g}: ekran kenarı aşıldı`);
    if (g === 360) assert.ok(r.ust[1] > r.ust[0], `${tema} 360: "Başlangıç" ikinci satırda`);
  }
});

const UC_OGUN = `const { store, anahtar } = await import('/js/store.js');
  store.guncelle((s) => { const g = (s.gunler[anahtar()] ??= {}); const o = (ad, k) => [{ id: 't5-' + ad, ad: 'Örnek öğün', k, p: 20, c: 50, f: 15 }];
    g.ogun = { kahvalti: o('k', 420), ogle: o('o', 610), aksam: o('a', 680), ara: [] }; g.tamam = false; });`;
test('T5 (E3): Öğünler öğrenme haftası "3 öğün · Hedef 2. haftada (≈N)" sağ blokta tek satır, sağa yaslı (360/390/412)', { skip: atla, timeout: 120000 }, async () => {
  for (const tema of ['koyu', 'acik']) for (const g of [360, 390, 412]) {
    await rotaAc('yeni', 'ogunler', tema, g, UC_OGUN);
    const r = await js(`${SATIR} const b = document.querySelector('.oo-sag.ogrenme'); if (!b) return null; const k = b.closest('.kart, section'); const kr = k.getBoundingClientRect(), br = b.getBoundingClientRect();
      const pr = parseFloat(getComputedStyle(k).paddingRight);
      return { metin: b.textContent.replace(/\s+/g, ' ').trim(), satir: satir(b), sagBosluk: Math.round(kr.right - pr - br.right), sol: br.left >= kr.left };`);
    assert.ok(r, `${tema} ${g}: öğrenme sağ bloğu yok`);
    assert.match(r.metin, /^3\söğün\s*·\s*Hedef\s2\.\shaftada\s\(≈\s?[\d.]+\)$/u);
    assert.equal(r.satir, 1, `${tema} ${g}: tek satır`);
    assert.ok(Math.abs(r.sagBosluk) <= 1, `${tema} ${g}: sağa yaslı (boşluk ${r.sagBosluk})`);
  }
});
