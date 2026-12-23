// Grafik turu (22 Aralık 2026), gerçek tarayıcıda: dokununca kartın büyük değeri o günü gösterir, son değer balonu söner,
// başka grafiğe dokununca ilki eski hâline döner, kaydırma seçim bırakmaz. Yapay profil; Chrome ya da Edge yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const chromeVar = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x));
const atla = chromeVar ? false : 'Chrome/Edge yok';
let t, js, git;
before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1 }); ({ js, git } = t); await git('/?g=1#/daha'); await profilYukle(js, 'demo', 'koyu'); });
after(async () => { await t?.kapat(); });
const bul = async (sec) => { for (let i = 0; i < 60; i++) { if (await js(`return !!document.querySelector(${JSON.stringify(sec)})`)) return; await bekle(100); } assert.fail('bulunamadı: ' + sec); };
const olay = (sec, ad, oran = 0.3) => js(`const s = document.querySelector(${JSON.stringify(sec)}), b = s.getBoundingClientRect(); s.dispatchEvent(new PointerEvent('${ad}', { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: b.left + b.width * ${oran}, clientY: b.top + b.height / 2 })); return 1;`);
const yazi = (sec) => js(`return document.querySelector(${JSON.stringify(sec)})?.textContent.trim()`);

test('kilo grafiği: büyük söz dönemin farkı, hap başlıktaki son tartı; dokununca o günün tartısı, kaydırınca geri', { skip: atla, timeout: 90000 }, async () => {
  await git('/?g=2#/ilerleme?sekme=kilo');
  const G = '[data-kilo-grafik] svg', D = '[data-tur="kilo"] [data-g-deger]', A = '[data-tur="kilo"] [data-g-alt]';
  await bul(G);
  const ilk = await yazi(D), ilkAlt = await yazi(A), son = await yazi(G + ' .ilg-hap text');
  // 22 Aralık (Ufuk): büyük söz "7,1 kg verdin"; son tartı hemen altındaki cümlenin sonunda ("… kg'dan 106,9 kg'a")
  assert.match(ilk, /^[\d,]+kg (verdin|aldın|fark)$/);
  assert.ok(ilkAlt.includes(`${son} kg'`), `hap (${son}) başlıktaki son tartı: ${ilkAlt}`);
  await olay(G, 'pointerdown');
  const secili = await yazi(D);
  assert.notEqual(secili, ilk);
  assert.equal(secili.replace('kg', ' kg'), await yazi(G + ' .g-secim .g-balon text'), 'balon ve başlık aynı gün');
  assert.equal(await js(`return getComputedStyle(document.querySelector('${G} .ilg-hap')).opacity`), '0', 'son tartı hapı söner');
  assert.ok(await js(`return +getComputedStyle(document.querySelector('${G} .ilg-koridor')).opacity < 0.2`), 'beklenen yol koyulaşmaz');
  await olay(G, 'pointercancel');
  assert.equal(await yazi(D), ilk);
  assert.equal(await yazi(A), ilkAlt);
});

test('iki grafik: ikincisine dokununca birincisi eski hâline döner; boyut değişince de', { skip: atla, timeout: 90000 }, async () => {
  await git('/?g=3#/ilerleme?sekme=kilo');
  const D = '[data-tur="kilo"] [data-g-deger]';
  await bul('[data-kilo-grafik] svg'); await bul('[data-harcama-grafik] svg');
  const ilk = await yazi(D);
  await olay('[data-kilo-grafik] svg', 'pointerdown'); await olay('[data-kilo-grafik] svg', 'pointerup');
  assert.notEqual(await yazi(D), ilk);
  await olay('[data-harcama-grafik] svg', 'pointerdown');
  assert.equal(await yazi(D), ilk);
  await olay('[data-kilo-grafik] svg', 'pointerdown');
  await t.boyut(740, 390, 1, true); await bekle(700);
  assert.equal(await yazi(D), ilk, 'yan çevirince seçim takılı kalmaz');
  await t.boyut(390, 844, 1, true);
});

test('uyku ve tansiyon sayfası: dokununca büyük değer o günü gösterir, sayılar küçülmez', { skip: atla, timeout: 90000 }, async () => {
  await git('/?g=4#/bugun'); await bul('.kalori-gosterge');
  // Uyku ve ölçü ekranları (24 Aralık): gün gün grafik HTML'dir (js/saglikGrafik.js); dokunulan günün değeri büyük sayıya yazılır
  await js(`(await import('/js/saglikEkran.js')).saglikAc('uyku'); return 1;`); await bul('.uy [data-sgr] .sgr-alan'); await bekle(500);
  const u = await js(`const oku = () => document.querySelector('.uy [data-g-deger]'), al = () => document.querySelector('.uy [data-sgr] .sgr-alan'); const once = document.querySelector('.uy-gez b').textContent, r = al().getBoundingClientRect();
    al().dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 4, clientY: r.top + 20 })); const sonra = document.querySelector('.uy-gez b').textContent, secili = document.querySelectorAll('.uy [data-sgr] .sgr-gun.secili').length;
    al().focus(); al().dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowRight' }));
    return { once, sonra, ok: document.querySelector('.uy-gez b').textContent, secili, yazi: oku().textContent.trim(), px: parseFloat(getComputedStyle(oku()).fontSize), adlar: [...document.querySelectorAll('.uy .sgr-adlar')[0].querySelectorAll('u')].map((x) => x.textContent), olcek: document.querySelectorAll('.uy [data-sgr] .sgr-cizgi em').length };`);
  assert.notEqual(u.once, u.sonra); assert.notEqual(u.ok, u.sonra, 'ok tuşu sonraki geceye geçer'); assert.ok(u.secili >= 1); assert.match(u.yazi, /^\d+sa( \d+dk)?$/); assert.ok(u.px >= 40, `uyku: ${u.px} px`);
  assert.equal(u.adlar.length, 7, 'her günün adı yazılı'); assert.equal(u.adlar.at(-1), 'Bugün'); assert.ok(u.olcek >= 3, 'ölçek sayıları yazılı');
  await js(`history.back(); return 1;`); await bekle(700);
  for (const [tur, bas, kural] of [['tansiyon', '.g-tn-bas', /^\d+\/\d+mmHg$/]]) {
    await js(`(await import('/js/saglikEkran.js')).saglikAc('${tur}'); return 1;`);
    await bul('.sayfa svg[data-g-etkilesim]'); await bekle(500);
    await olay('.sayfa svg[data-g-etkilesim]', 'pointerdown', 0.05);
    const d = await js(`const e = document.querySelector('.sayfa ${bas}'), i = e.querySelector('.g-tn-tek') || e; return { yazi: e.textContent.trim(), px: parseFloat(getComputedStyle(i).fontSize) }`);
    assert.match(d.yazi, kural, tur); assert.ok(d.px >= 20, `${tur}: ${d.px} px`);
    await js(`history.back(); return 1;`); await bekle(700);
  }
});
