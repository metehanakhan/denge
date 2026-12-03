// Koç ve sağlık kartları (docs/tasarim/onay/UYARI_KARTLARI.md): tek bileşen, dört seviye; kırmızı yalnız acil.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const { kocKarti, aralikSeridi, gunNoktalari, insulinKarti, SEVIYELER } = await import('../js/kocKarti.js');
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
const css = oku('css/app.css').replace(/\/\*[\s\S]*?\*\//g, '');
const kurallar = css.split('}').map((k) => { const [s, g = ''] = k.split('{'); return { secici: s.trim(), govde: g }; });

test('dört seviye doğru sınıf, etiket ve simge ışıltısıyla çizilir', () => {
  for (const [sv, S] of Object.entries(SEVIYELER)) {
    const h = kocKarti({ seviye: sv, baslik: 'Başlık', metin: 'Metin' });
    assert.match(h, new RegExp(`class="koc-kart kk-${sv}`));
    assert.ok(h.includes(`>${S.etiket}<`), `${sv} etiketi`);
    assert.ok(h.includes(`stop-color="${S.r1}"`) && h.includes(`stop-color="${S.r2}"`), `${sv} ışıltı rengi`);
    assert.equal(/\bguvenlik\b/.test(h), sv === 'acil', `${sv}: guvenlik sınıfı yalnız acilde`);
  }
  // Etiket renkleri CSS'te belgedeki değerler
  const renk = (secici) => kurallar.find((k) => k.secici === secici)?.govde.match(/--kk-renk:\s*(#[0-9A-F]{6})/i)?.[1];
  assert.equal(renk('.koc-kart'), '#7FA3FF');
  assert.equal(renk('.kk-dikkat'), '#F4A63B');
  assert.equal(renk('.kk-saglik'), '#FF8E7A');
  assert.equal(renk('.koc-kart.guvenlik'), '#FF6B6B');
  // saglik varsayılan kompakt (36 px simge), diğerleri 40 px
  assert.match(kocKarti({ seviye: 'saglik', baslik: 'x' }), /kk-kompakt[\s\S]*width="36"/);
  assert.match(kocKarti({ seviye: 'dikkat', baslik: 'x' }), /width="40"/);
});

test('acil dışında kırmızı çerçeve, kırmızı başlık ya da kırmızı zemin yok; acilde birincil düğme kırmızı', () => {
  const KIRMIZI = /#E5484D|229 72 77|#FDECEC|#FF6B6B|#E23B3B|#FF8A8A/i;
  for (const k of kurallar) {
    if (!/koc-kart|kk-/.test(k.secici)) continue;
    if (KIRMIZI.test(k.govde)) assert.match(k.secici, /guvenlik/, `kırmızı yalnız acilde: ${k.secici}`);
  }
  // Başlık normal metin renginde
  const h3 = kurallar.find((k) => k.secici === '.koc-kart h3');
  assert.match(h3.govde, /color:\s*var\(--metin\)/);
  const acil = kocKarti({ seviye: 'acil', baslik: 'Tansiyonun 186/122', eylemler: [{ ad: 'Yeniden ölç' }, { ad: "112'yi ara", birincil: true, href: 'tel:112' }] });
  assert.match(acil, /<a class="kk-d kk-acil-d" href="tel:112"/);
  assert.match(kurallar.find((k) => k.secici === '.koc-kart.guvenlik .kk-acil-d').govde, /#E5484D/);
  // En çok 2 eylem
  const ucEylem = kocKarti({ seviye: 'bilgi', baslik: 'x', eylemler: [{ ad: 'a' }, { ad: 'b' }, { ad: 'c' }] });
  assert.equal((ucEylem.match(/class="kk-d /g) || []).length, 2);
});

test('başlıklar en fazla 2 satır (17 px, 390 px ekranda ~30 karakter/satır)', () => {
  const kaynak = ['js/kocEkran.js', 'js/views/bugun.js', 'js/saglikEkran.js', 'js/kocKarti.js', 'js/views/daha.js', 'js/views/ilerleme.js', 'js/yemekSec.js', 'js/bedenEkran.js', 'js/fotoEkran.js', 'js/tarifEkran.js', 'js/haftalikEkran.js'];
  for (const y of kaynak) {
    for (const m of oku(y).matchAll(/baslik: (?:'([^']+)'|"([^"]+)"|`([^`]+)`)/g)) {
      const b = (m[1] || m[2] || m[3]).replace(/\$\{[^}]+\}/g, '0000');
      if (/kocKarti|seviye/.test(oku(y).slice(Math.max(0, m.index - 400), m.index))) assert.ok(b.length <= 50, `${y}: "${b}" 2 satıra sığmaz`);
    }
  }
});

test('eski uyarı sınıfları kod tabanında kalmadı', () => {
  const js = [...readdirSync(new URL('../js/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f),
    ...readdirSync(new URL('../js/views/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => 'js/views/' + f)];
  for (const y of js) {
    const s = oku(y).replace(/^\/\/.*$/gm, '');
    assert.ok(!/oneri uyari|saglik-uyari|kural-kart guvenlik/.test(s), `${y}: eski uyarı sınıfı`);
  }
  assert.ok(!/\.oneri\.uyari|\.kural-kart\.guvenlik|\.saglik-uyari/.test(css), 'CSS: eski uyarı kuralı');
});

test('aralık şeridi doğrusal 0–2: %0,5 → %25, %1 → %50, %1,6 → %80', () => {
  const h = aralikSeridi({ deger: 1.6, enAz: 0, enCok: 2, bant: [0.5, 1.0], olcek: [0, 0.5, 1.0] });
  assert.match(h, /kk-guvenli" style="left:25%;width:25%"/);
  assert.match(h, /kk-nokta" style="left:80%"/);
  assert.match(h, /left:50%">%1,0</);
  assert.match(h, />sen %1,6</);
  // Sınır dışı değer şeridin içinde kalır
  assert.match(aralikSeridi({ deger: 3.4 }), /kk-nokta" style="left:100%"/);
  const n = gunNoktalari([{ ad: 'Pzt', dolu: true }, { ad: 'Sal', dolu: false }]);
  assert.equal((n.match(/class="d"/g) || []).length, 1);
});

test('insülin kartı: sağlık notu, kompakt, kapatılamaz; hipoglisemi uyarısı notta', () => {
  const h = insulinKarti();
  assert.match(h, /kk-saglik kk-kompakt/);
  assert.ok(!h.includes('kk-x'), 'kapatılamaz');
  assert.match(h, /Şeker ilacın için hedefin yumuşak/);
  assert.match(h, /500 kcal/);
  assert.match(h, /Titreme, terleme, baş dönmesi olursa şekerini ölç/);
});
