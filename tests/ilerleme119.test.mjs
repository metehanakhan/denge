// 119/ilerleme: İlerleme sekmesinin kilo grafiği (js/ilerlemeGrafik.js), "Bu hafta" çubukları ve ipucusuz düzen.
// Saf işlevler ve kaynak denetimi; profil yok. Çalıştır: node --test tests/ilerleme119.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (f) => readFileSync(join(KOK, f), 'utf8');
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.location ??= { hash: '#/ilerleme', search: '', href: 'http://yerel/#/ilerleme' };
globalThis.navigator ??= {};
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
const G = await import('../js/ilerlemeGrafik.js');
const CSS = oku('css/app.css');
const BLOK = CSS.slice(CSS.indexOf('/* ==== 119/ilerleme ==== */'));

const gun = (i) => { const d = new Date(Date.UTC(2026, 10, 1)); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10); };
// Yapay eğri: 40 gün, 114 kg'dan günde ~0,18 kg iniş, her 3. günde su oynaması (kimsenin ölçüsü değil)
const TARTI = Array.from({ length: 40 }, (_, i) => ({ t: gun(i), y: 114 - i * 0.18 + (i % 3 ? 0 : 0.5) }));
const TREND = TARTI.map((p, i) => ({ t: p.t, y: 114 - i * 0.17 }));
const yEt = (svg) => [...svg.matchAll(/<text class="ilg-y"[^>]*>([^<]+)<\/text>/g)].map((m) => Number(m[1].replace('.', '').replace(',', '.')));

test('eksen: en çok 4 aralık, yuvarlak adım (0,5 / 1 / 2 / 5 / 10), aralığı kapsar', () => {
  for (const [mn, mx] of [[106.2, 113.9], [82.4, 83.7], [70, 70.3], [99.1, 121.4]]) {
    const e = G.yuvarlakEksen(mn, mx);
    assert.ok([0.5, 1, 2, 5, 10, 20, 50].includes(e.adim), `adım ${e.adim}`);
    assert.ok(e.alt <= mn && e.ust >= mx, `${mn}–${mx} → ${e.alt}–${e.ust}`);
    assert.ok(e.isaretler.length >= 3 && e.isaretler.length <= 5, `${e.isaretler}`);
    for (const v of e.isaretler) assert.ok(Math.abs(v / e.adim - Math.round(v / e.adim)) < 1e-6, `${v} adımın katı`);
  }
});

test('kilo grafiği: trend kalın çizgi + dolgu, tartılar tek tek nokta (bağlayan çizgi ve durum rengi yok), son tartı eksende hap', () => {
  const svg = G.kiloTrendGrafigi({ tartilar: TARTI, trend: TREND, yAralik: [106, 114.6], genislik: 360, sonEtiket: 'Bugün' });
  assert.ok(!/NaN|undefined/.test(svg));
  assert.match(svg, /<path class="ilg-trend" pathLength="1" d="M/);
  assert.match(svg, /<path class="ilg-alan"/);
  assert.equal((svg.match(/<circle class="ilg-tarti"/g) || []).length, TARTI.length);
  assert.ok(!/style="stroke:var\(--g-(alt|ust|aralik)\)/.test(svg), 'noktalar durum rengi almaz');
  // Hap: sağdaki eksen sütununda (çizim alanının dışında), noktaları örtmez; içinde son trend değeri
  const [, hx] = svg.match(/<g class="ilg-hap" transform="translate\(([\d.]+) [\d.]+\)">/).map(Number);
  const enSag = Math.max(...[...svg.matchAll(/<circle class="ilg-tarti"[^>]* cx="([\d.]+)"/g)].map((m) => +m[1]));
  assert.ok(hx > enSag + 4, `hap (${hx}) noktaların (${enSag}) sağında`);
  // Kartın büyük sayısı son tartıdır; halkalı nokta ve hap da onu gösterir (trendi değil)
  assert.match(svg, new RegExp(`>${TARTI.at(-1).y.toFixed(1).replace('.', ',')}</text></g>`));
  const [, nx, ny] = svg.match(/class="ilg-son-nokta" cx="([\d.]+)" cy="([\d.]+)"/), sonT = [...svg.matchAll(/<circle class="ilg-tarti"[^>]* cx="([\d.]+)" cy="([\d.]+)"/g)].at(-1);
  assert.deepEqual([nx, ny], [sonT[1], sonT[2]], 'vurgu son tartının üstünde');
  // Ufuk (22 Aralık): yamaç kenardan kenara iner, tartıları bağlayan çizgi ve ızgara çizgisi yok
  assert.doesNotMatch(svg, /ilg-tarti-cizgi|ilg-izgara/);
  assert.match(svg, /<path class="ilg-alan" d="M0 [\d.]+L[^"]*L360 [\d.]+V216H0Z"/);
  // Y etiketleri yuvarlak ve az (hapla çakışan düşer)
  const y = yEt(svg);
  assert.ok(y.length >= 2 && y.length <= 5, `y: ${y}`);
  for (const v of y) assert.ok(Number.isInteger(v * 2), `yuvarlak: ${v}`);
  // X: üç etiket, son "Bugün"
  assert.match(svg, /text-anchor="end">Bugün<\/text>/);
  // Dokununca değer: her tartı için isabet sütunu, değer ve trend
  assert.equal((svg.match(/class="g-isabet"/g) || []).length, TARTI.length);
  assert.match(svg, /data-deger="114,5 kg" data-durum="trend 114,0 kg"/);
  assert.match(svg, /data-g-etkilesim/);
});

test('kilo grafiği: hedef yakınsa kesikli hedef çizgisi ve yazısı; uzaksa eksen bozulmaz', () => {
  const yakin = G.kiloTrendGrafigi({ tartilar: TARTI, trend: TREND, yAralik: [106, 114.6], hedef: 104, genislik: 360 });
  assert.match(yakin, /<line class="ilg-hedef"/);
  assert.match(yakin, /class="ilg-hedef-yazi"[^>]*>Hedef 104,0 kg</);
  const uzak = G.kiloTrendGrafigi({ tartilar: TARTI, trend: TREND, yAralik: [106, 114.6], hedef: 88, genislik: 360 });
  assert.doesNotMatch(uzak, /ilg-hedef/);
  assert.ok(Math.min(...yEt(uzak)) >= 100, 'uzak hedef ekseni aşağı çekmez');
});

test('kilo grafiği: az veride boş durum; 360 px dar ekranda da etiketler çizim içinde', () => {
  assert.match(G.kiloTrendGrafigi({ tartilar: TARTI.slice(0, 1), trend: TREND.slice(0, 1) }), /class="ilg-bos ilg-bos-yamac"[\s\S]*<p>İki tartıdan sonra çizgi burada belirir\.<\/p>/);
  const svg = G.kiloTrendGrafigi({ tartilar: TARTI.slice(-8), trend: TREND.slice(-8), yAralik: [106, 109], genislik: 296 });
  const W = 296;
  for (const m of svg.matchAll(/<text class="ilg-x" x="([\d.]+)"[^>]*text-anchor="(start|middle|end)"/g)) assert.ok(+m[1] >= 0 && +m[1] <= W, m[0]);
});

test('kalori çubukları: her gün bir yuva, bölge rengi (kırmızı yok), kayıtsız gün tabanda; öğrenme haftasında tek renk', () => {
  const g = [0, 1, 2, 4, 5].map((i, k) => ({ t: gun(i), y: [1700, 2050, 2400, 1950, 1800][k] }));
  const svg = G.kaloriCubuklari({ gunler: g, bas: gun(0), bit: gun(6), bant: { alt: 1900, ust: 2200 }, genislik: 328 });
  assert.equal((svg.match(/<rect class="ilg-kc /g) || []).length, 5);
  assert.equal((svg.match(/class="ilg-kc-bos"/g) || []).length, 2, '3. ve 6. gün kayıtsız');
  assert.match(svg, /ilg-kc-alt/); assert.match(svg, /ilg-kc-aralik/); assert.match(svg, /ilg-kc-ust/);
  assert.match(svg, /data-deger="2\.400 kcal" data-durum="Hedefin üstünde"/);
  assert.match(svg, />2\.200<\/text>/); assert.match(svg, />1\.900<\/text>/);
  assert.ok(!/NaN|undefined/.test(svg));
  const ilk = G.kaloriCubuklari({ gunler: g, bas: gun(0), bit: gun(6), bant: { alt: 1900, ust: 2200 }, tekRenk: 'var(--g-bant)', soluBant: true });
  assert.doesNotMatch(ilk, /ilg-kc-(alt|ust|aralik)/);
  assert.match(ilk, /class="ilg-bant soluk"/);
  assert.match(BLOK, /\.ilg-kc-ust \{ fill: var\(--g-ust\); \}/);
});

test('giriş canlandırması: trend çizilir, hareket azaltmada yok; renkler değişkenden, kırmızı yok', () => {
  assert.match(BLOK, /\.g-acilis \.ilg-trend \{ stroke-dasharray: 1; stroke-dashoffset: 1; animation: ilg-ciz/);
  assert.match(BLOK, /@media \(prefers-reduced-motion: reduce\) \{[^]*\.ilg-trend[^]*animation: none; stroke-dashoffset: 0;/);
  assert.match(BLOK, /\.ilg-trend \{[^}]*stroke: var\(--mezura-kenar\)/);
  assert.ok(!/#(F87171|B42323|C62828|E53935|FF0000)/i.test(BLOK), 'kırmızı yok');
  assert.ok(!/text-transform:\s*uppercase/.test(BLOK));
});

test('"Bu hafta": seçili ölçünün yedi sütunu, hedef çizgisi, bugün işaretli; boş gün sütunsuz; ekran okuyucuya tek cümle', async () => {
  const S = await import('../js/ilerlemeSekme.js');
  const v = { kayitGun: 5, kalori: 1950, adim: 6000, gunluk: { kalori: [1800, 0, 2100, 1950, 0, 2000, 900], adim: [6000, 0, 6000, 6000, 0, 6000, 0], kayit: [1, 0, 1, 1, 0, 1, 1] } };
  const h = S.buHaftaKarti(v, { hedef: { kalori: 2000, adim: 6000 }, bugun: '2026-12-22' });
  const kal = /<div class="bh-sutunlar kalori"[\s\S]*?<\/div>/.exec(h)[0];
  assert.equal((kal.match(/<i style="--h:/g) || []).length, 7);
  assert.equal((kal.match(/--h:0%/g) || []).length, 2, 'kayıtsız iki gün');
  assert.match(kal, /class="[^"]*simdi"><i[^>]*><\/i><\/span><\/div>$/, 'son sütun bugün');
  assert.match(kal, /aria-label="Kalori, son 7 gün: Çar 1\.800, Per 0, Cum 2\.100/);
  assert.match(h, /Tam hedefinde/, 'yüzde 3 içinde kalan fark söylenmez');
  assert.match(h, /class="bh-gunadi" aria-hidden="true"/);
});

test('ipucusuz: İlerleme kaynaklarında (?) düğmesi ve ilk açılış balonu yok; ortak kartların (?) düğmesi panelde gizli', () => {
  for (const f of ['js/views/ilerleme.js', 'js/ilerlemeSekme.js']) {
    const k = oku(f);
    assert.ok(!/\bsoru\('/.test(k), `${f}: soru() yok`);
    assert.ok(!/turKontrol\(/.test(k), `${f}: tur balonu yok`);
  }
  assert.match(BLOK, /\.ilerleme-panel \.soru \{ display: none; \}/);
  // Açıklama tek dokunuşla asistanda: her sekmenin başında bir "sor" girişi
  assert.match(oku('js/views/ilerleme.js'), /sorDugmesi\(q, \{ metin: q \}\)/);
});

// ---------- Ufuk (22 Aralık): Kilo, Beslenme, Vücut sahneleri ----------
test('enerji terazisi: ağır taraf iner, ağırlıklar kcal ile orantılı, eksik veride boş değer yok', () => {
  const s = G.dengeTerazisi({ alinan: 1850, harcanan: 2887, plan: -867, genislik: 328 });
  assert.match(s, /aria-label="Dünkü enerji dengesi −1\.037 kcal: alınan 1\.850, harcanan 2\.887 kcal, plandaki −867 kcal"/);
  const aci = (x) => +x.match(/--aci:(-?[\d.]+)deg/)[1], boy = [...s.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(aci(s) > 0, 'harcanan (sağ) ağır: sağ iner');
  assert.ok(Math.abs(boy[0] / boy[1] - 1850 / 2887) < 0.01, `boylar ${boy}`);
  assert.ok(aci(G.dengeTerazisi({ alinan: 3000, harcanan: 2500 })) < 0, 'fazlada sol iner');
  assert.equal(aci(G.dengeTerazisi({ alinan: 9000, harcanan: 100 })), -7, 'eğim sınırlı');
  for (const [a, b] of [[NaN, 2000], [0, 0], [100, 3000]]) assert.ok(!/NaN|undefined|Infinity/.test(G.dengeTerazisi({ alinan: a, harcanan: b })), `${a}/${b}`);
});

test('haftalık adım sütunları: her hafta bir dokunma alanı, hedef çizgisi ve yazısı, kayıtsız hafta alçak basamak', () => {
  for (const W of [276, 296, 358]) {
    const s = G.haftaSutunlari({ degerler: [5000, NaN, 9000, 8200], hedef: 8500, etiketler: ['4 Kas', '11', '18', 'Bu hafta'], tarihler: [0, 7, 14, 21].map(gun), genislik: W });
    assert.ok(!/NaN|undefined/.test(s));
    assert.equal((s.match(/class="g-isabet"/g) || []).length, 4);
    assert.equal((s.match(/class="hs-sutun bos"/g) || []).length, 1);
    assert.match(s, />Hedef 8\.500</);
    assert.match(s, /data-deger="9\.000 adım" data-durum="Hedefte"/);
    assert.match(s, />Bu hafta<\/text>/);
  }
});

test('ölçü şeritleri: uzundan kısaya, boy farkla orantılı, büyük söz en çok inceleyen bölge; artış nötr; ölçü yokken çağrı', async () => {
  const S = await import('../js/ilerlemeSekme.js');
  const l = [{ id: 'gogus', ad: 'Göğüs', fark: -3.5 }, { id: 'karin', ad: 'Karın (göbek hizası)', fark: -6 }, { id: 'kol', ad: 'Kol', fark: 7 }, { id: 'bel', ad: 'Bel', fark: 0 }].map((x) => ({ ...x, son4: [1, 2] }));
  const h = S.olcuRozetKarti(l);
  assert.deepEqual([...h.matchAll(/data-olcu-sec="(\w+)"/g)].map((m) => m[1]), ['kol', 'karin', 'gogus', 'bel']);
  assert.match(h, /<b>6<\/b><small>cm inceldi<\/small>/);
  assert.match(h, /class="mz-satir artan" data-olcu-sec="kol"/);
  assert.match(h, /data-olcu-sec="gogus"[^>]*--u:0\.500;--n:3\.5/);
  assert.match(h, /değişmedi/);
  assert.match(S.olcuBasKarti(0), /İlk ölçünü al[\s\S]*href="#\/vucut"/);
  assert.match(S.olcuBasKarti(1), /İlk ölçün hazır/);
});

test('beden merdiveni: aynı kalan beden tek basamak, küçülünce iner; sıradaki beden boş basamak', async () => {
  const { bedenMerdiveni } = await import('../js/views/ilerleme.js');
  const h = bedenMerdiveni([{ t: gun(0), beden: '3XL', i: 6 }, { t: gun(20), beden: '3XL', i: 6 }, { t: gun(40), beden: 'XXL', i: 5 }], 'XL');
  const boy = [...h.matchAll(/--h:(\d+)%/g)].map((m) => +m[1]);
  assert.equal(boy.length, 3);
  assert.ok(boy[0] > boy[1] && boy[1] > boy[2], `${boy}`);
  assert.match(h, /class="sonraki"[^>]*><b>XL<\/b>/);
  assert.equal(bedenMerdiveni([]), '');
  assert.match(bedenMerdiveni([{ t: gun(0), beden: 'M', i: 2 }]), /--h:100%/);
});
