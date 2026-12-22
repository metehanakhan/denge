// Koordinatör İncelemesi 1 (3 Aralık) düzeltmeleri: kurulum hız seçimi, rozet, çay/ekmek, SpO2, nabız bandı,
// hareket ekseni, kilo kartı durum rengi.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const calc = await import('../js/calc.js');

test('İnceleme 1/1: her hız seçeneğinin kcal ve varış tarihi aynı hesaptan, aynı kcal iki seçenekte görünmez', () => {
  const temel = { cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75 };
  const profiller = [];
  for (const saglik of [{}, { insulin: true }]) for (const ek of [{}, { cinsiyet: 'k', boy: 165, kilo: 90, hedefKilo: 70 }, { kilo: 150, hedefKilo: 100 }, { kilo: 95, hedefKilo: 85, aktivite: 1.2 }]) profiller.push({ ...temel, ...ek, saglik });
  for (const t of profiller) {
    const l = calc.hizSecenekleri(t);
    const acik = l.filter((x) => !x.kilit);
    assert.ok(acik.length >= 1, 'en az bir seçilebilir hız');
    assert.equal(new Set(acik.map((x) => x.hedef)).size, acik.length, `aynı kcal iki seçenekte: ${JSON.stringify(acik)}`);
    for (const x of acik) {
      assert.equal(x.hedef, calc.plan({ ...t, hiz: x.v, uyarlanabilir: false }).hedef, 'kcal plan() ile aynı');
      assert.equal(x.varisGun, calc.hallYolu({ ...t, hiz: x.v, uyarlanabilir: false }, t.kilo, 1, { gun: 1825 }).varis, 'tarih aynı profil ve sınırlarla');
      assert.ok(x.degerler.includes(x.v));
      if (x.degerler.length > 1) assert.ok(x.sinir, 'birleşen seçeneğin nedeni yazılır');
    }
    // Daha hızlı seçenek: daha az kcal ve daha erken (ya da aynı) varış
    for (let i = 1; i < acik.length; i++) {
      assert.ok(acik[i].hedef < acik[i - 1].hedef, 'hızlıda kcal daha az');
      if (acik[i].varisGun != null && acik[i - 1].varisGun != null) assert.ok(acik[i].varisGun <= acik[i - 1].varisGun, 'hızlıda varış daha erken');
    }
  }
});

test('İnceleme 1/1: şeker ilacında Rahat ve Dengeli aynı kcal → tek seçenek, "İlacın nedeniyle hız sınırlı"', () => {
  const t = { cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, saglik: { insulin: true } };
  const l = calc.hizSecenekleri(t);
  const acik = l.filter((x) => !x.kilit);
  assert.equal(acik.length, 1);
  assert.equal(acik[0].v, 0.75, 'önerilen Dengeli kalır');
  assert.deepEqual(acik[0].degerler, [0.5, 0.75]);
  assert.equal(acik[0].sinir, 'İlacın nedeniyle hız sınırlı');
  assert.equal(l.find((x) => x.v === 1).kilit, 'İlacın nedeniyle kapalı');
  // hallYolu da ilaç sınırını uygular: açık ≤ 500 kcal → ilk hafta en çok ~0,5 kg (eskiden %0,5 hızda ~0,66 kg)
  const y = calc.hallYolu(t, t.kilo, 1, { gun: 14 });
  const yS = calc.hallYolu({ ...t, saglik: {} }, t.kilo, 1, { gun: 14 });
  assert.ok(t.kilo - y.yol[1].kg < yS.yol[0].kg - yS.yol[1].kg, 'ilaçta ilk hafta kaybı daha az');
});

test('İnceleme 1/2: tansiyon rozeti tek satır, 11 px; uzun adda kısa ad, tam ad title ve satır metninde', async () => {
  const { readFileSync } = await import('node:fs');
  const { tansiyonSinif, TAHLIL, nabizSinif } = await import('../js/saglik.js');
  const ekran = await import('../js/saglikEkran.js');
  for (const [b, k, kisa] of [[186, 122, '3. evre'], [165, 95, '2. evre'], [145, 85, '1. evre']]) {
    const s = tansiyonSinif(b, k);
    assert.equal(ekran.rozetMetni(s), kisa, s.ad);
  }
  // Rozete giden bütün adlar kısaltıldıktan sonra sınırda kalır (tek satıra sığar)
  const adlar = [[110, 70], [125, 82], [135, 86], [145, 92], [165, 101], [190, 115]].map(([b, k]) => tansiyonSinif(b, k));
  for (const x of Object.values(TAHLIL)) for (const c of x.siniflar || []) adlar.push({ ad: c[1] });
  adlar.push(nabizSinif(40), nabizSinif(120));
  for (const s of adlar) assert.ok(ekran.rozetMetni(s).length <= ekran.ROZET_SIGAR, `rozet uzun: ${s.ad}`);
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.rozet\.tek \{ white-space: nowrap; font-size: 11px;/);
  const kod = readFileSync(new URL('../js/saglikEkran.js', import.meta.url), 'utf8');
  assert.match(kod, /class="rozet tek /);
  assert.match(kod, /rozetTam\(tansiyonSinif\(x\.buyuk, x\.kucuk\)\)/, 'tam ad Geçmiş satırının alt metninde');
});

const yEtiketleri = (svg) => [...svg.matchAll(/<text class="g-ekb?" x="([\d.]+)" y="[\d.]+">([^<]+)<\/text>/g)].map((m) => m[2]);

test('İnceleme 1/3: eksen etiketi yuvarlanınca tekrar etmez (genel kural); çay ve ekmek ince çubuk, DSÖ 25 g kesikli', async () => {
  const { tekilEtiketler, inceCubuklar, bolgeCizgi, sayiYaz } = await import('../js/charts.js');
  assert.deepEqual(tekilEtiketler([0.5, 1, 1.5, 2], (v) => sayiYaz(v)), ['1', null, '2', null]);
  // Ekmek: 1–2 dilim → tamsayı ızgara, tekrar yok
  for (const d of [[0, 1, 0, 1, 0, 0, 1], [2, 1, 1, 0, 2, 1, 1], [0, 0, 0, 0, 0, 0, 3], [4, 6, 5, 7, 3, 2, 9]]) {
    const svg = inceCubuklar({ degerler: d, tamSayi: true, etiketler: ['Pzt', 'Per', 'Bugün'], birim: 'dilim', genislik: 328, yukseklik: 96 });
    const yl = yEtiketleri(svg).filter((t) => /^\d/.test(t));
    assert.equal(new Set(yl).size, yl.length, `tekrar eden eksen etiketi: ${yl}`);
    for (const t of yl) assert.match(t, /^\d+$/, 'ekmek ekseni tam sayı');
  }
  // Çubuk genişliği en çok 10 px (7 günde geniş blok yok)
  const seker = inceCubuklar({ degerler: [4, 0, 0, 0, 0, 30, 4], ustSinir: 25, etiketler: ['Cum', 'Pzt', 'Bugün'], birim: 'g', genislik: 328, yukseklik: 96 });
  for (const m of seker.matchAll(/d="M([\d.]+) [\d.]+V[^"]*H[\d.]+Q([\d.]+) /g)) assert.ok(+m[2] - +m[1] <= 10.01, `çubuk ${+m[2] - +m[1]} px`);
  assert.match(seker, /class="g-hedef-cizgi"/, 'DSÖ sınırı kesikli');
  assert.match(seker, />25 g<\/text>/, 'sınır yazısı');
  assert.match(seker, /Sınırın üstünde/, '30 g günü sınırın üstünde');
  const { RENK } = await import('../js/charts.js');
  assert.equal(seker.split(`fill:${RENK.ust}`).length - 1, 1, 'yalnız sınırı aşan gün üst renkte');
  // bolgeCizgi: dar aralıkta (0,05 adım) tekrar eden etiket yok
  const nk = Array.from({ length: 10 }, (_, i) => ({ t: `2026-11-${String(10 + i).padStart(2, '0')}`, y: 114 + (i % 3) * 0.04 }));
  const yl = yEtiketleri(bolgeCizgi({ noktalar: nk, renk: '#fff', genislik: 328 })).filter((t) => /^\d/.test(t));
  assert.equal(new Set(yl).size, yl.length, `bolgeCizgi tekrar: ${yl}`);
  // İlerleme çay kartı bu ayarlarla çağırıyor
  const { readFileSync } = await import('node:fs');
  const il = readFileSync(new URL('../js/views/ilerleme.js', import.meta.url), 'utf8');
  assert.match(il, /x\.seker\), hedef: null, ustSinir: 25,/);
  assert.match(il, /x\.ekmek\), hedef: null, tamSayi: true,/);
});

test('İnceleme 1/4: yüzde ekseni en çok %100 (SpO2)', async () => {
  const { bolgeCizgi } = await import('../js/charts.js');
  const sp = Array.from({ length: 21 }, (_, i) => ({ t: `2026-11-${String(10 + i).padStart(2, '0')}`, y: Math.round((96.4 + Math.sin(i * 1.7) * 1.3) * 10) / 10 }));
  for (const nk of [sp, sp.map((p, i) => ({ ...p, y: i % 4 ? 99.5 : 100 })), sp.map((p) => ({ ...p, y: p.y - 6 }))]) {
    const svg = bolgeCizgi({ noktalar: nk, bant: { alt: 95, ust: 100 }, tur: 'egri', birim: '%', basamak: 1, genislik: 328, yukseklik: 150 });
    const yl = yEtiketleri(svg).filter((t) => /^\d/.test(t)).map((t) => +t.replace(',', '.'));
    assert.ok(yl.length >= 2, `eksen etiketi: ${yl}`);
    assert.ok(Math.max(...yl) <= 100, `yüzde ekseni ${Math.max(...yl)}`);
    assert.ok(!/NaN/.test(svg));
    // Noktalar çizim alanının içinde (y ≥ üst boşluk)
    for (const m of svg.matchAll(/<circle[^>]* cy="([\d.]+)"/g)) assert.ok(+m[1] >= 10, `nokta taşıyor: ${m[1]}`);
  }
  // Yüzde olmayan eksen etkilenmez
  const kg = bolgeCizgi({ noktalar: sp.map((p) => ({ ...p, y: p.y + 10 })), birim: 'kg', renk: '#fff', genislik: 328 });
  assert.ok(Math.max(...yEtiketleri(kg).filter((t) => /^\d/.test(t)).map((t) => +t.replace(',', '.'))) > 100);
});

test('İnceleme 1/5: nabız bandı en az 14 gün veriyle, genişlik ≥ 6 atım/dk; az veride 60–80', async () => {
  const { nabizBandi, NABIZ_BANT } = await import('../js/saglikEkran.js');
  const gun = (i) => `2026-11-${String(1 + i).padStart(2, '0')}`;
  // Çekim aracının verisi: 30 gün, 62–64 civarı → eskiden "62–64"
  const r = (i, k) => Math.sin(i * 1.7 + k) * 0.5 + Math.cos(i * 0.9 + k * 2) * 0.5;
  const l = Array.from({ length: 30 }, (_, i) => ({ t: gun(i), deger: Math.round(64 - i * 0.08 + r(i, 1) * 3) }));
  const b = nabizBandi(l);
  assert.equal(b.kisisel, true);
  assert.ok(b.ust - b.alt >= NABIZ_BANT.enAzGenislik, `bant ${b.alt}–${b.ust}`);
  const icerde = l.filter((x) => x.deger >= b.alt && x.deger <= b.ust).length;
  assert.ok(icerde / l.length >= 0.5, `noktaların çoğu bantta: ${icerde}/${l.length}`);
  // Sabit nabız: 63 → 60–66
  assert.deepEqual(nabizBandi(Array.from({ length: 20 }, (_, i) => ({ t: gun(i), deger: 63 }))), { alt: 60, ust: 66, kisisel: true });
  // 13 gün (aynı güne iki kayıt sayılmaz) → 60–80
  const az = Array.from({ length: 13 }, (_, i) => ({ t: gun(i), deger: 70 })).concat([{ t: gun(12), deger: 71 }, { t: gun(12), deger: 69 }]);
  assert.deepEqual(nabizBandi(az), { alt: 60, ust: 80, kisisel: false });
  // Geniş dağılımda yüzdelik aralık olduğu gibi kalır
  const genis = Array.from({ length: 20 }, (_, i) => ({ t: gun(i), deger: 55 + i }));
  const bg = nabizBandi(genis);
  assert.ok(bg.alt >= 59 && bg.ust <= 70 && bg.ust - bg.alt >= 6, `${bg.alt}–${bg.ust}`);
});

test('İnceleme 1/6: hareket haftalık ekseni: ay geçişinde ay adı, son etiket "Bu hafta", etiketler çakışmaz', async () => {
  const { ayGecisliEtiketler, hedefKutulari, yaziGenisligi } = await import('../js/charts.js');
  const { gunEkle } = await import('../js/store.js');
  const tl = Array.from({ length: 8 }, (_, i) => gunEkle('2026-10-09', i * 7));
  assert.deepEqual(ayGecisliEtiketler(tl), ['9 Eki', '16', '23', '30', '6 Kas', '13', '20', '27']);
  assert.deepEqual(ayGecisliEtiketler(['2026-11-30', '2026-12-06']), ['30 Kas', '6 Ara']);
  const et = ayGecisliEtiketler(tl).map((e, i) => (i === 7 ? 'Bu hafta' : e));
  for (const W of [300, 328, 358]) {
    const svg = hedefKutulari({ degerler: [NaN, 5000, 5200, 7000, 6800, 8000, 8200, 8301], hedef: 9000, etiketler: et, bugun: 7, genislik: W, yukseklik: 150 });
    const yazi = [...svg.matchAll(/<text class="g-ekb?" x="([\d.]+)" y="[\d.]+" text-anchor="(\w+)">([^<]+)<\/text>/g)].map((m) => {
      const w = yaziGenisligi ? yaziGenisligi(m[3], 11, 600) : m[3].length * 6.5;
      const x = +m[1], bas = m[2] === 'end' ? x - w : m[2] === 'start' ? x : x - w / 2;
      return { t: m[3], bas, son: bas + w };
    }).sort((a, b) => a.bas - b.bas);
    if (W >= 328) assert.deepEqual(yazi.map((y) => y.t), et, 'telefon genişliğinde bütün etiketler');
    else assert.ok(yazi.length >= 6 && yazi.at(-1).t === 'Bu hafta', `dar ekranda yalnız çakışan atlanır: ${yazi.map((y) => y.t)}`);
    for (let i = 1; i < yazi.length; i++) assert.ok(yazi[i].bas >= yazi[i - 1].son, `W=${W}: "${yazi[i - 1].t}" ile "${yazi[i].t}" çakışıyor`);
    assert.ok(yazi.at(-1).son <= W + 0.5, '"Bu hafta" taşmaz');
  }
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../js/views/ilerleme.js', import.meta.url), 'utf8'), /ayGecisliEtiketler\(haftalar\.map/);
});

test('İnceleme 1/8: "Beklenenden hızlı" hızlı kayıp uyarısı yoksa nötr yazı; turuncu durum yazısı Gün\'de #9A5B00', async () => {
  const { grafikBasi, RENK, durumYaziRengi } = await import('../js/charts.js');
  const { readFileSync } = await import('node:fs');
  assert.match(grafikBasi({ baslik: 'Kilo', durum: 'Beklenenden hızlı', durumRenk: 'metin' }), /class="g-durum" style="color:var\(--metin\)">Beklenenden hızlı/);
  assert.ok(grafikBasi({ baslik: 'Kilo', durum: 'Beklenenden hızlı', durumRenk: 'alt' }).includes(`style="color:${RENK.alt}"`), 'uyarıda mor yazı');
  assert.equal(durumYaziRengi('ust'), RENK.ustYazi);
  assert.match(grafikBasi({ baslik: 'Kilo', durum: 'Beklenenden yavaş', durumRenk: 'ust' }), /color:var\(--g-ust-yazi, var\(--g-ust\)\)/);
  const il = readFileSync(new URL('../js/views/ilerleme.js', import.meta.url), 'utf8');
  assert.match(il, /const hizliUyari = kDurum\?\.\[1\] === 'alt' && !!hizliKayip\(bugun, s\);/);
  assert.match(il, /kDurum\?\.\[1\] === 'alt' && !hizliUyari \? 'metin'/);
  assert.match(il, /class="g-durum" style="color:\$\{durumYaziRengi\(kDurumRenk\)\}"/);
  assert.match(il, /hizliNot \? '<a class="g-koc-bag" href="#\/bugun">Koçunun notunu oku<\/a>'/, 'uyarı varsa koç kartına bağlantı');
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  assert.match(css, /:root \{\n  --g-aralik: #2DB872; --g-ust: #DB8018; --g-ust-yazi: #DB8018;/);
  assert.match(css, /:root\[data-tema="acik"\] \{\n  --g-aralik: #1F9D5C; --g-ust: #C77A12; --g-ust-yazi: #9A5B00;/);
  assert.match(readFileSync(new URL('../js/saglikEkran.js', import.meta.url), 'utf8'), /class="g-k-durum" style="color:\$\{durumYaziRengi\(b\)\}"/);
});

test('İnceleme 2/11: Sağlık kartları nötr zemin; durum rozetle, kırmızı zemin + beyaz yazı yalnız acil tansiyonda', async () => {
  const { store, anahtar } = await import('../js/store.js');
  const { saglikKarti } = await import('../js/saglikEkran.js');
  const { readFileSync } = await import('node:fs');
  const kur = (tansiyon) => {
    store.sifirla();
    store.guncelle((s) => {
      Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75 });
      s.saglikVeri = { tansiyon: [{ t: anahtar(), ...tansiyon }], nabiz: [{ t: anahtar(), deger: 73 }] };
    });
  };
  kur({ buyuk: 112, kucuk: 80 });
  let h = saglikKarti();
  assert.ok(!/saglik-kutu|konu-nabiz/.test(h), 'eski renkli kutular yok');
  assert.ok(!/g-k-acil/.test(h), 'normal değerde kırmızı rozet yok');
  assert.match(h, /Normal<\/div>/);
  kur({ buyuk: 150, kucuk: 95 });
  h = saglikKarti();
  assert.ok(!/g-k-acil/.test(h), '1. evrede kırmızı yok (doktor kartı seviyesi)');
  assert.match(h, /Yüksek<\/div>/);
  kur({ buyuk: 186, kucuk: 122 });
  h = saglikKarti();
  assert.match(h, /<span class="rozet tek g-k-acil">Çok yüksek<\/span>/);
  // Beyaz yazı karşıtlığı ≥ 4,5:1
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  const renk = css.match(/\.rozet\.g-k-acil, :root\[data-tema\] \.rozet\.g-k-acil \{ background: (#[0-9A-F]{6}); color: #FFFFFF;/)[1];
  const L = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  assert.ok(1.05 / (L(renk) + 0.05) >= 4.5, `karşıtlık ${(1.05 / (L(renk) + 0.05)).toFixed(2)}`);
  assert.ok(!/\.saglik-kutu/.test(css), 'ölü CSS temizlendi');
});

test('İnceleme 2/12: lejant "kutu" işareti onay kutusu değil, 10×14 kutu-çubuk simgesi (çerçeve + yarım dolgu)', async () => {
  const { readFileSync } = await import('node:fs');
  const { lejant } = await import('../js/charts.js');
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  const kural = css.match(/\.g-lejant \.g-lj-kutu \{([^}]*)\}/)[1];
  assert.match(kural, /width: 10px; height: 14px;/);
  assert.match(kural, /border: 1px solid/);
  const ic = css.match(/\.g-lejant \.g-lj-kutu::after \{([^}]*)\}/)[1];
  assert.match(ic, /height: 50%/);
  assert.match(ic, /background: var\(--g-aralik\)/);
  assert.equal((css.match(/\.g-lejant \.g-lj-kutu \{/g) || []).length, 1, 'eski 12×12 kare kuralı kalmadı');
  assert.match(lejant([{ tur: 'kutu', ad: 'Kutu boyu 9 saat' }]), /<i class="g-lj-kutu" style=""><\/i>Kutu boyu 9 saat/);
});
