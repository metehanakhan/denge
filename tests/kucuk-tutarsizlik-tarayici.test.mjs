// 24 Aralık 2026, küçük tutarsızlıklar: favori yıldızı yemek ayrıntısında, hızlı kalori kaydını düzeltme, "Ayar ara", Araçlar'dan okunan
// bilgi kartının görevi, iPhone'da hatırlatma ve ortağa giden kart. Chrome yoksa tarayıcılı olanlar atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); js = t.js; await t.git('/#/daha'); await profilYukle(js, 'demo', 'acik'); }); after(async () => { await t?.kapat(); });
const sec = { skip: atla, timeout: 60000 };

test('metinlerde artık olmayan "Daha" sekmesi geçmez', () => {
  for (const f of [...readdirSync(new URL('../js', import.meta.url)).filter((x) => x.endsWith('.js')).map((x) => 'js/' + x), ...readdirSync(new URL('../js/views', import.meta.url)).map((x) => 'js/views/' + x)]) {
    for (const l of oku(f).split('\n')) if (/Daha ›/.test(l)) assert.match(l.trim(), /^(\/\/|\*|\/\*)/, `${f}: ${l.trim().slice(0, 80)}`);
  }
});
test('hızlı kalori kaydı düzeltilir, öğünü değişir, geri alınır', sec, async () => {
  await t.git('/?k=1#/bugun'); await bekle(300);
  const r = await js(`const Y = await import('/js/yemekSec.js'), { gun, anahtar } = await import('/js/store.js'), a = anahtar();
    const k = Y.hizliKaloriKaydet({ tarih: a, ogun: 'ogle', k: 500, ad: 'Düğün' }), id = k.id, bul = (o) => gun(a).ogun[o].find((x) => x.id === id);
    const s0 = gun(a).ogun.ogle.length, d = Y.hizliKaloriDuzelt(k, { tarih: a, ogun: 'aksam', k: 650, ad: 'Nişan', p: 20 });
    const ara = { ogle: !!bul('ogle'), aksam: { ...bul('aksam') } }; d.geriAl();
    return { saat: k.saat, ara, son: { ...bul('ogle') }, aksam: !!bul('aksam'), say: gun(a).ogun.ogle.length === s0, kotu: Y.hizliKaloriDuzelt(k, { tarih: a, ogun: 'ogle', k: 0 }) };`);
  assert.equal(r.ara.ogle, false); assert.deepEqual([r.ara.aksam.k, r.ara.aksam.ad, r.ara.aksam.p, r.ara.aksam.saat], [650, 'Nişan', 20, r.saat]);
  assert.deepEqual([r.son.k, r.son.ad, r.aksam, r.say, r.kotu], [500, 'Düğün', false, true, null]);
});
test('Öğünler: hızlı kayda dokununca "Düzelt" dolu sayfayı açar ve kaydeder', sec, async () => {
  await js(`(await import('/js/yemekSec.js')).hizliKaloriKaydet({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ogle', k: 420, ad: 'Simitçi' }); return 1;`);
  await t.git('/?k=2#/ogunler'); await bekle(700);
  await js(`[...document.querySelectorAll('[data-kayit]')].find((x) => /Simitçi/.test(x.textContent)).click(); return 1;`); await bekle(500);
  await js(`document.querySelector('.sayfa [data-duzelt]').click(); return 1;`); await bekle(900);
  const s = await js(`const y = [...document.querySelectorAll('.hk-sayfa')].at(-1); const v = [y.querySelector('[data-k]').value, y.querySelector('[data-ad]').value, y.querySelector('[data-kaydet]').textContent.trim()]; y.querySelector('[data-k]').value = '380'; y.querySelector('[data-kaydet]').click(); return v;`);
  assert.deepEqual(s, ['420', 'Simitçi', 'Kaydet']); await bekle(500);
  assert.equal(await js(`const { gun, anahtar } = await import('/js/store.js'); const l = gun(anahtar()).ogun.ogle.filter((x) => x.ad === 'Simitçi'); return l.map((x) => x.k).join();`), '380');
});
test('Ayar ara: oruç ve "tüm verileri sil" bulunur, olmayan ayar yok der', sec, async () => {
  await t.git('/?k=3#/daha'); await bekle(900);
  const ara = (q) => js(`const g = document.querySelector('[data-ds-ara]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); const v = (s) => { const e = document.querySelector(s); return !!e && !e.hidden; }; return { oruc: v('[data-oruc-kart], [data-oruc-kayit]'), sil: v('.ds-uyari'), bos: v('[data-ds-ara-bos]') };`);
  assert.deepEqual(await ara('oruc'), { oruc: true, sil: false, bos: false });
  assert.deepEqual(await ara('Tüm verileri sil'), { oruc: false, sil: true, bos: false });
  assert.deepEqual(await ara('zzz'), { oruc: false, sil: false, bos: true });
  assert.deepEqual(await ara(''), { oruc: true, sil: true, bos: false });
});
test('Araçlar\'dan okunan bilgi kartı görev kartı olarak da işaretlenir', sec, async () => {
  const r = await js(`const P = await import('/js/program.js'), { store } = await import('/js/store.js'); const { BILGI_KARTLARI } = await import('/js/content.js'); store.guncelle((s) => { s.gorulenKart = []; s.gorulenKartTarih = {}; }); const id = BILGI_KARTLARI[0].id; P.bilgiKartiIsaretle(id); P.bilgiKartiIsaretle(id); P.bilgiKartiIsaretle('yok-boyle'); const s = store.get(); return [s.gorulenKart.length, s.gorulenKart[0] === id, !!s.gorulenKartTarih[id]];`);
  assert.deepEqual(r, [1, true, true]);
  assert.match(oku('js/views/daha.js'), /onBitir: \(\) => \{ bilgiKartiIsaretle\(/);
});
test('favori yıldızı yemek ayrıntısında da var', sec, async () => {
  const r = await js(`const [G, F, B, { store, anahtar }] = await Promise.all([import('/js/yemekGorsel.js'), import('/js/foods.js'), import('/js/besinAyrinti.js'), import('/js/store.js')]); const b = F.FOODS.find((x) => G.AYRINTILI.has(x.id)); store.guncelle((s) => { s.favori = []; }); B.besinAyrintiAc(b, { tarih: anahtar(), ogun: 'ogle' }); await new Promise((c) => setTimeout(c, 500)); const y = document.querySelector('.besin-ayrinti [data-favori]'); y.click(); const a = [y.getAttribute('aria-pressed'), store.get().favori.includes(b.id)]; y.click(); return [...a, y.getAttribute('aria-pressed'), store.get().favori.length];`);
  assert.deepEqual(r, ['true', true, 'false', 0]);
});
test('ortağa giden kartta protein ve kalori hedefi yok', sec, async () => {
  const r = await js(`const y = [], eski = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (m, ...a) { y.push(m); return eski.call(this, m, ...a); }; try { const P = await import('/js/paylas.js'); await P.ozetGorseli({ aralik: '16-22 Aralık', trend: -0.6, kayit: 6, bel: -3, yalin: true }); return y; } finally { CanvasRenderingContext2D.prototype.fillText = eski; }`);
  const m = r.join(' '); assert.doesNotMatch(m, /protein|kcal|NaN|undefined/i); assert.match(m, /6\/7/); assert.match(m, /−3/);
  assert.match(oku('js/paylas.js'), /ozetGorseli\(\{ \.\.\.o, yalin: true \}\)/);
});
test('iPhone\'da hatırlatma her yerden Takvim ekranını açar', sec, async () => {
  await t.cdp('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
  try {
    await t.git('/?k=4#/bugun'); await bekle(500);
    const m = await js(`await (await import('/js/views/daha.js')).hatirlatmaAc(); await new Promise((c) => setTimeout(c, 600)); return [...document.querySelectorAll('.sayfa')].at(-1).textContent;`);
    assert.match(m, /Takvim/); assert.doesNotMatch(m, /Android/);
  } finally { await t.cdp('Emulation.setUserAgentOverride', { userAgent: '' }); }
});
