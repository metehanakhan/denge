// 118/tema: Ayarlar düzeni, asistan şeridi ve "sor" girişleri. Görünümler sahte DOM'la; profil yok (saf işlevler ve kaynak).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (f) => readFileSync(join(KOK, f), 'utf8');
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined),
  set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
let dinleyici = null;
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener(t, f) { if (t === 'click') dinleyici = f; }, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const { mebranOnerisi } = await import('../js/views/bugun.js');
const G = await import('../js/mebranGiris.js');
const { ASISTAN_ADI } = await import('../js/asistanAd.js');
const B = await import('../js/bedenSohbet.js');
const { ORNEKLER, anla } = await import('../js/mebra.js');
const kelime = (m) => m.trim().split(/\s+/).length;

test('asistan şeridi: cümle en çok 3 kelime, soru asistanın tanıdığı bir kalıp', () => {
  const durumlar = [];
  for (const saat of [0, 4, 7, 10, 12, 16, 21, 23]) for (const ogunSay of [0, 2]) for (const ogrenme of [true, false])
    for (const kalan of [-200, 150, 900]) for (const suEksikBardak of [0, 5]) durumlar.push(mebranOnerisi({ saat, ogunSay, kalan, ogrenme, suEksikBardak }));
  for (const o of durumlar) {
    assert.ok(kelime(o.cumle) <= 3, o.cumle);
    assert.ok(o.soru && kelime(o.soru) <= 3, o.soru);
    const n = anla(o.soru).niyet;
    assert.ok(n && n !== 'bilinmiyor' && n !== 'anlamadim', `${o.soru} → ${n}`);
  }
});

test('asistan şeridi: ilk hafta / kayıt modunda kalori dili yok; gece öğün önerilmez', () => {
  for (const saat of [7, 13, 19]) {
    const o = mebranOnerisi({ saat, ogunSay: 2, kalan: 900, ogrenme: true, suEksikBardak: 0 });
    assert.ok(!/kcal|aştın/.test(o.cumle), o.cumle);
  }
  for (const saat of [0, 2, 23]) {
    const o = mebranOnerisi({ saat, ogunSay: 2, kalan: 900, ogrenme: false, suEksikBardak: 0 });
    assert.ok(!/ne yesem/i.test(o.soru), `${saat}: ${o.soru}`);
  }
  assert.equal(mebranOnerisi({ saat: 8, ogunSay: 0, kalan: 2000, ogrenme: false, suEksikBardak: 8 }).cumle, 'Kahvaltını yazalım mı?');
  assert.equal(mebranOnerisi({ saat: 14, ogunSay: 0, kalan: 2000, ogrenme: false, suEksikBardak: 8 }).cumle, 'Henüz kayıt yok.');
});

test('"sor" düğmesi: ad ekiyle (adEki), soru veri özniteliğinde; belge dinleyicisi tek ve mebraAc kullanır', () => {
  assert.equal(G.adEki('yonelme'), B.adEki('yonelme'), 'bedenSohbet.adEki ile aynı ek');
  assert.equal(G.adEki('yonelme', 'Kiloa'), "Kiloa'ya");
  const d = G.sorDugmesi('Nasıl ölçerim?');
  assert.match(d, /data-mebran-sor="Nasıl ölçerim\?"/);
  assert.ok(d.includes(`${G.adEki('yonelme').replace("'", '&#39;')} sor`), d);
  assert.ok(G.ASISTAN_ADI === ASISTAN_ADI);
  assert.equal(typeof dinleyici, 'function', 'belge dinleyicisi kuruldu');
  assert.match(oku('js/mebranGiris.js'), /m\.mebraAc\(soru \? \{ soru \} : \{\}\)/);
  // Topa ve sohbet ekranına dokunulmadı: bu dalın dosyaları onları içe aktarmaz (yalnız tembel mebraEkran.mebraAc)
  for (const f of ['js/mebranGiris.js', 'js/views/bugun.js', 'js/views/daha.js']) assert.ok(!/from '\.\.?\/mebraTop\.js'/.test(oku(f)), f);
});

test('metinlerde asistanın adı düz yazılmaz (ASISTAN_ADI / adEki)', () => {
  for (const f of ['js/views/bugun.js', 'js/views/daha.js', 'js/views/ogunler.js', 'js/views/vucut.js', 'js/views/ilerleme.js', 'js/mebranGiris.js']) {
    const s = oku(f).split('\n').filter((x) => !/^\s*\/\//.test(x)).join('\n').replace(/\/\/[^\n'`"]*$/gm, '');
    assert.ok(!new RegExp(`['\`">]${ASISTAN_ADI}`).test(s), f);
  }
});

test('Ayarlar: Asistan bölümünde anahtarlar mevcut alanlara yazar; arama ve tema seçici erişilebilir', () => {
  const d = oku('js/views/daha.js');
  assert.doesNotMatch(d, /anahtarSatir\('ipucu'/, '22 Aralık: ipucu balonu kalktı, anahtarı da yok');
  assert.match(d, /anahtarSatir\('ozet', [^)]*!s\.mebra\?\.ozetKapali\)/);
  assert.match(d, /\{ ozet: 'ozetKapali' \}\[mb\.dataset\.mbAyar\]/);
  assert.match(d, /data-ds-ara[^>]*aria-label="Ayarlarda ara"/);
  assert.match(d, /role="radiogroup" aria-label="Tema"/);
  assert.match(d, /T\.tercihUnut\(\)/, 'tercihleri unut mevcut işlevle');
  // Var olan bütün eylemler duruyor
  for (const e of ['profil', 'hesap', 'modlar', 'program', 'su', 'hatirlatma', 'ortak', 'hc', 'gorunum', 'planim', 'haftalik', 'kutuphane', 'tarifler', 'yemeklerim', 'beden', 'magaza', 'eger', 'kartlar', 'geri', 'rapor', 'csv', 'yardim', 'hakkinda', 'sorun'])
    assert.ok(d.includes(`satir('${e}'`) || d.includes(`kutu('${e}'`) || d.includes(`karo('${e}'`) || d.includes(`data-e="${e}"`), e); // araçlar kutu, günlük hedefler karo
  assert.ok(d.includes("karo('yedek'"));
  assert.ok(d.includes("satir('izinler'"), 'kalıcı depolama İzinler ekranında (js/izinEkran.js)');
  for (const e of ['sil']) assert.ok(d.includes(`data-e="${e}"`), e);
});

test('CSS: 118/tema bloğu; satır içi stil eklenmedi, dokunma hedefi 44 px, hareket azaltmada geçiş yok', () => {
  const css = oku('css/app.css');
  const i = css.indexOf('/* ==== 118/tema ==== */');
  assert.ok(i > 0);
  const blok = css.slice(i);
  assert.match(blok, /\.mbr-sor, \.mbr-cip \{[^}]*min-height: var\(--dokun\)/);
  assert.match(blok, /\.ds-tema-sec button \{[^}]*min-height: var\(--dokun\)/);
  assert.match(blok, /@media \(prefers-reduced-motion: reduce\) \{ \.mbr-sor, \.mbr-cip, \.ds-tema-sec button \{ transition: none; \}/);
  for (const f of ['js/mebranGiris.js']) assert.ok(!/style="/.test(oku(f)), f);
  assert.ok(!/mbr-[^"]*" style=/.test(oku('js/views/bugun.js')));
});
