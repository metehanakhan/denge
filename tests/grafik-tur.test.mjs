// Grafik turu (22 Aralık 2026, kullanıcı isteği: "Grafikler düzgün çalışmalı"): bulunan kusurların tekrar etmemesi için.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const C = await import('../js/charts.js');
const I = await import('../js/ilerlemeGrafik.js');
const U = await import('../js/uykuTarti.js');
const CSS = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
const gun = (n) => new Date(Date.UTC(2026, 11, 22) + n * 864e5).toISOString().slice(0, 10);
const GENISLIK = [276, 296, 328, 358];

// Bütün yazılar (balonlar dahil) çizimin içinde ve birbirine binmiyor
function yazilar(svg) {
  const l = [];
  const kalan = svg.replace(/<g class="[^"]*"[^>]*transform="translate\(([-\d.]+) ([-\d.]+)\)"><rect width="(\d+)"[^>]*\/><text[^>]*>([^<]*)<\/text><\/g>/g, (_, x, y, w, t) => { l.push({ t, sol: +x, sag: +x + +w, ust: +y, alt: +y + 21 }); return ''; });
  for (const m of kalan.matchAll(/<text class="([^"]*)" x="([-\d.]+)" y="([-\d.]+)"(?: text-anchor="(\w+)")?>([^<]*)</g)) {
    const w = C.yaziGenisligi(m[5], 11, /ekb/.test(m[1]) ? 600 : 400), x = +m[2], sol = m[4] === 'end' ? x - w : m[4] === 'middle' ? x - w / 2 : x;
    l.push({ t: m[5], sol, sag: sol + w, ust: +m[3] - 9, alt: +m[3] + 1 });
  }
  return l;
}
function denetle(svg, ad) {
  assert.ok(!/NaN|undefined|Infinity/.test(svg), `${ad}: boş değer`);
  const W = +svg.match(/<svg[^>]*width="(\d+)"/)[1], l = yazilar(svg);
  for (const e of l) assert.ok(e.sol >= -1.5 && e.sag <= W + 1.5, `${ad}: "${e.t}" taşıyor (${e.sol.toFixed(0)}–${e.sag.toFixed(0)} / ${W})`);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const [a, b] = [l[i], l[j]];
    assert.ok(!(a.sol < b.sag - 1 && b.sol < a.sag - 1 && a.ust < b.alt - 1 && b.ust < a.alt - 1), `${ad}: "${a.t}" ile "${b.t}" üst üste`);
  }
}

test('geniş eksen yazıları ("20 bin", "2.000", "100,0", "%100") çizimden taşmaz', () => {
  for (const W of GENISLIK) {
    denetle(C.inceCubuklar({ degerler: Array.from({ length: 30 }, (_, i) => 9000 + i * 900), hedef: 8500, etiketler: ['23 Kas', '7 Ara', 'Bugün'], genislik: W }), `adım 30 gün ${W}`);
    denetle(C.inceCubuklar({ degerler: Array.from({ length: 24 }, (_, i) => i * 70), simdi: 13, etiketler: ['00', '12', '23'], genislik: W }), `saatlik ${W}`);
    denetle(C.bolgeCizgi({ noktalar: [{ t: gun(-20), y: 100.2 }, { t: gun(-3), y: 99.8 }], renk: 'red', birim: 'cm', genislik: W }), `ölçü ${W}`);
    denetle(C.bolgeCizgi({ noktalar: [{ t: gun(-20), y: 99 }, { t: gun(-3), y: 94 }], bant: { alt: 95, ust: 100 }, tur: 'egri', birim: '%', yEtiket: (v) => `%${v}`, deger: (v) => `%${v}`, genislik: W }), `oksijen ${W}`);
  }
});

test('kutular: bugünün balonu komşu günün ✓ işaretine değmez', () => {
  for (const bugun of [900, 6000, 9000, 14000]) {
    const s = C.hedefKutulari({ degerler: [5000, 6000, 7000, 8000, 9000, 20000, bugun], hedef: 8500, etiketler: ['Çar', 'Per', 'Cum', 'Cmt', 'Paz', 'Pzt', 'Bugün'], bugun: 6, genislik: 328 });
    const balonAlt = +s.match(/g-son-balon" transform="translate\([\d.]+ ([\d.]+)\)/)[1] + 22;
    for (const m of s.matchAll(/class="g-tik" d="M[\d.]+ ([\d.]+)l3 3 5-6"/g)) assert.ok(+m[1] - 3 > balonAlt, `✓ ${m[1]} balonun (${balonAlt}) altında`);
  }
});

test('kilo grafiği: hapla çakışan eksen yazısı düşer, hedef yakınken de; dar telefonda taşma yok', () => {
  for (const W of GENISLIK) for (let k = 0; k < 40; k++) {
    const t = Array.from({ length: 12 }, (_, i) => ({ t: gun(i * 3 - 33), y: 108 - i * 0.05 * k + (i % 3) * 0.3 }));
    denetle(I.kiloTrendGrafigi({ tartilar: t, trend: t.map((p) => ({ t: p.t, y: p.y + 1 })), hedef: 107 - k * 0.1, bitis: gun(0), sonEtiket: 'Bugün', genislik: W }), `kilo ${W}/${k}`);
  }
});

test('eksende en çok beş çizgi ve en üstteki değer yazılı', () => {
  for (const [a, b] of [[0.9, 4.1], [57, 82], [61, 93], [98.4, 121.5]]) {
    const s = C.bolgeCizgi({ noktalar: [{ t: gun(-9), y: a }, { t: gun(0), y: b }], renk: 'red', genislik: 328, sonBalon: false });
    const y = [...s.matchAll(/<line class="g-izgara"[^>]*y1="([\d.]+)"/g)].map((m) => +m[1]);
    assert.ok(y.length >= 2 && y.length <= 5, `${a}–${b}: ${y.length} çizgi`);
    assert.equal(Math.min(...y), 14, `${a}–${b}: üst çizgi çizili`);
  }
});

test('mini çizgi: aralıklar gerçek güne göre; son nokta son tartıda ve tartı çizgisine bağlı', () => {
  const s = C.miniBolge([110, 109, 108], { soluk: [110.5, 108.5, 107], tarihler: [gun(-30), gun(-3), gun(0)], genislik: 130, yukseklik: 48 });
  const nokta = [...s.matchAll(/g-mini-nokta" cx="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(nokta[1] > 100, `27 günlük ara geniş: ${nokta}`);
  const [, x, y] = s.match(/g-mini-son" cx="([\d.]+)" cy="([\d.]+)"/);
  assert.ok(s.match(/g-mini-tarti" d="([^"]+)"/)[1].endsWith(`L${x} ${y}`), 'çizgi son noktada biter');
});

test('dokununca büyük değer: sayı büyük, birim küçük, kayıt yoksa sönük yazı', () => {
  assert.equal(C.degerHtml('8.810 adım'), '8.810<small>adım</small>');
  assert.equal(C.degerHtml('7 sa 48 dk'), '7 sa 48<small>dk</small>');
  assert.equal(C.degerHtml('129/82 mmHg'), '129/82<small>mmHg</small>');
  assert.equal(C.degerHtml('118/76, 126/82 mmHg'), '118/76, 126/82<small>mmHg</small>');
  assert.equal(C.degerHtml('72 atım/dk'), '72<small>atım/dk</small>');
  assert.equal(C.degerHtml('%94,6'), '%94,6');
  assert.equal(C.degerHtml('kayıt yok'), '<span class="g-yok">Kayıt yok</span>');
  assert.ok(C.SECIM_SURE >= 3000, 'okunacak kadar kalır');
});

test('seçilince beklenen yol bandı koyulaşmaz, son değer hapı söner', () => {
  assert.match(CSS, /\.g-secili \.ilg-koridor \{ opacity: calc\(var\(--g-bant-op\) \* \.5\); \}/);
  assert.match(CSS, /\.g-secili :is\(\.ilg-son, \.ilg-hap\) \{ opacity: 0; \}/);
});

test('tek tartı: taban çizgisi değerin yazısının üstünden geçmez', () => {
  const s = C.tartiNoktalari([{ t: gun(0), kg: 114 }], { genislik: 328 });
  const x = +s.match(/g-taban" x1="([\d.]+)"/)[1], yx = +s.match(/<text class="g-ekb" x="([\d.]+)"/)[1];
  assert.ok(x > yx + C.yaziGenisligi('114,0 kg', 11, 600), `çizgi ${x}, yazı ${yx}`);
});

test('uyku ve tartı: çubukların tarihi ve 7 saat çizgisi var, kısa gece ayrı renk, dokununca gece ve süre', () => {
  const geceler = Array.from({ length: 16 }, (_, i) => ({ t: gun(i - 15), saat: i % 4 ? 7.6 : 5.8 }));
  const s = U.uykuTartiGrafigi({ geceler }, 328, gun(0));
  denetle(s, 'uyku');
  assert.equal((s.match(/class="g-isabet"/g) || []).length, 14);
  assert.match(s, />9 Ara</); assert.match(s, />Bugün</); assert.match(s, />7 saat</);
  assert.match(s, /class="g-hedef-cizgi"/);
  assert.equal((s.match(/fill:var\(--ut-kisa\)/g) || []).length, geceler.slice(-14).filter((g) => g.saat < 7).length);
  assert.match(s, /data-deger="5,8 saat"/);
});
