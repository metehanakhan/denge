// 1.15.0 Y-05–Y-08: metin yerine gösterim. Haftalık özet koç notları kısa kart (tek cümle, tek eylem, ayrıntı (?) içinde);
// sağlık alt sayfalarının yönergeleri "Nasıl ölçülür?" kart pencerelerine taşındı (bilgi kaybolmadı); tahlil aralık şeridi
// bandı TAHLIL'deki hedeften (uydurma aralık yok); form testi satırı simge + tek satır ad + geçmiş değer çipi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.location ??= { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const { konular } = await import('../js/hikayeler.js');
const { TAHLIL, tahlilDegerlendir, FORM } = await import('../js/saglik.js');
const ekran = await import('../js/saglikEkran.js');
const program = await import('../js/program.js');
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');

test('Y-06/Y-08: yönergeler "Nasıl ölçülür?" kart pencerelerinde, 3 adım; eski metinler bilgi kaybı olmadan taşındı', () => {
  const l = konular();
  for (const tur of ['nabiz', 'tansiyon', 'uyku', 'tahlil', 'form']) {
    assert.ok(l['saglik-' + tur], tur);
    assert.equal(l['saglik-' + tur].kartlar.length, 3, tur + ': 3 kart');
  }
  const metin = (tur) => l['saglik-' + tur].kartlar.map((k) => `${k.baslik} ${k.metin} ${k.kucuk || ''}`).join(' ');
  for (const [tur, parcalar] of Object.entries({
    nabiz: ['yataktan kalkmadan', '30 saniye', '2 ile çarp', 'Bileğinden ya da boynundan', 'Kilo verdikçe ve yürüdükçe genelde düşer'],
    tansiyon: ['kahvaltıdan önce', '5 dakika oturup dinlen', 'Kol kalp hizasında', 'Ayakların yerde', 'konuşma', '1 dakika arayla iki kez', 'ortalamasını'],
    uyku: ['ne zaman yattın', 'ne zaman kalktın', '6 saatin altındaki uyku ertesi gün iştahı artırabilir', 'düzeltip kaydet', 'senin girdiğin geçerli olur'],
    tahlil: ['Aile hekiminden', '3 ayda bir', 'rakamla görürsün', 'Boş bıraktıkların kaydedilmez'],
    form: ['Ayda bir, 5 dakika', 'Tartı yavaşladığında seni tutacak', 'Yapamadıklarını boş bırak', 'kemeri kaçıncı delikten', 'içe doğru arttıkça incelirsin'],
  })) for (const p of parcalar) assert.ok(metin(tur).includes(p), `${tur}: "${p}" taşınmamış`);
  // Form testlerinin nasıl yapılacağı (FORM[].nasil) kartlarda
  for (const id of ['oturKalk', 'yuruyusDk']) assert.ok(metin('form').includes(FORM.find((f) => f.id === id).nasil), id);
  assert.ok(metin('form').toLocaleLowerCase('tr').includes(FORM.find((f) => f.id === 'kat').nasil.toLocaleLowerCase('tr')), 'kat');
  // Alt sayfaların başında yönerge paragrafı kalmadı
  const kod = oku('js/saglikEkran.js');
  for (const eski of ['30 saniye say, 2 ile çarp', 'Kol kalp hizasında, ayaklar yerde', '6 saatin altındaki uyku', 'Aile hekiminden isteyebilirsin', 'Tartı yavaşladığında seni tutacak', 'esc(f.nasil)']) {
    assert.ok(!kod.includes(eski), 'alt sayfada kaldı: ' + eski);
  }
  assert.match(kod, /data-hikaye="saglik-\$\{tur\}"/);
  assert.match(kod, /data-saglik-ekle/);
});

test('Y-07: tahlil şeridinin yeşil bandı TAHLIL hedefiyle aynı; bant içi "iyi", bant dışı (üst sınırın ötesi) iyi değil', () => {
  const sayilar = (x) => (x.match(/\d+(?:,\d+)?/g) || []).map((v) => +v.replace(',', '.'));
  for (const cins of ['e', 'k']) for (const [k, t] of Object.entries(TAHLIL)) {
    const b = ekran.tahlilBandi(k, cins);
    assert.ok(b, k);
    // Hedef metnindeki her sınır bandın bir ucunda (cinsiyetli olanlarda o cinsiyetin sınırı)
    const s = sayilar(t.aralik);
    const sinir = t.cinsiyetli ? [s[cins === 'k' ? 1 : 0]] : s;
    for (const v of sinir) assert.ok(b.bant.some((u) => Math.abs(u - v) <= 1), `${k} ${cins}: ${v} bant ucunda değil (${b.bant})`);
    const orta = (b.bant[0] + b.bant[1]) / 2;
    assert.equal(tahlilDegerlendir(k, orta || 1, cins).renk, 'iyi', `${k} ${cins}: bant ortası iyi değil`);
    if (k !== 'hdl') assert.notEqual(tahlilDegerlendir(k, b.bant[1] * 1.35, cins).renk, 'iyi', `${k} ${cins}: bant dışı iyi`);
    else assert.notEqual(tahlilDegerlendir(k, b.bant[0] - 5, cins).renk, 'iyi', 'hdl: alt sınırın altı iyi');
  }
  // Değer yokken şerit yok (yalnız birim kalır); değer girilince imleç yazısı değer + birim + sınıf
  assert.equal(ekran.tahlilSeridi('aclikSeker', null), '');
  const h = ekran.tahlilSeridi('aclikSeker', 112);
  assert.match(h, /kk-aralik/);
  assert.match(h, /112 mg\/dL, Prediyabet/);
  assert.match(h, /class="th-serit th-uyari"/, 'uyarı amber sınıfı, kırmızı değil');
  assert.ok(!/#E5484D|#FF6B6B|#C62828/.test(ekran.tahlilSeridi('aclikSeker', 140)), 'tahlilde kırmızı yok');
});

test('Y-06: sağlık alt sayfalarında kırmızı yalnız acil rozette; yüksek değer (tablo, rozet) mercan', () => {
  const css = oku('css/app.css');
  assert.match(css, /\.saglik-sayfa \.tahlil-tablo td\.guvenlik[^{]*\{ color: var\(--yuksek-metin\)/);
  assert.match(css, /\.saglik-sayfa \.rozet\.guvenlik \{[^}]*color: var\(--yuksek-metin\)/);
  const tanim = css.match(/\.saglik-sayfa, \.saglik-ekle \{ --yuksek-metin: (#[0-9A-F]{6})/i)?.[1];
  assert.equal(tanim, '#FF8E7A', 'Gece: kk-saglik mercanı');
  const kod = oku('js/saglikEkran.js');
  assert.match(kod, /g-k-acil/, 'acil rozet korunur');
  assert.ok(!/#E5484D|#C62828|#FF6B6B/i.test(kod), 'sağlık ekranında satır içi kırmızı yok');
});

test('Y-08: form testi satırı simge, tek satır ad, geçmiş değer çipi', () => {
  for (const f of FORM) {
    const r = ekran.FORM_SATIR[f.id];
    assert.ok(r && r.simge && r.ad, f.id);
    assert.ok(r.ad.length <= 16, `${f.id}: ad tek satıra sığmaz (${r.ad})`);
  }
  const kod = oku('js/saglikEkran.js');
  assert.match(kod, /`geçen \$\{/);
  assert.match(kod, /class="rozet notr tek fs-cip"/);
});

test('Y-05: haftalık özet koç notu kısa kart: seviye, tek cümle, tek eylem, (?) ayrıntı; Protein geride çubukta 104 / 142 g gibi', () => {
  store.sifirla?.();
  store.guncelle((s) => {
    s.profil = { ...s.profil, ad: 'Deneme', cinsiyet: 'e', yas: 40, boy: 180, kilo: 120, hedefKilo: 95, aktivite: 'az', hiz: 'dengeli', kurulumTamam: true };
    s.program = { aktif: true, baslangic: gunEkle(anahtar(), -30), isaret: {}, kutlanan: {} };
    for (let i = 0; i < 7; i++) {
      const g = gun(gunEkle(anahtar(), -i));
      g.ogun.ogle = [{ id: 'p' + i, ad: 'Deneme yemeği', g: 300, k: 1900, p: 60, c: 200, f: 60 }];
      g.tamam = true;
    }
  });
  const o = program.haftaOzeti();
  assert.ok(o.ortP < o.pl.protein * 0.7, 'protein geride kurgusu');
  const h = program.kocNotuKarti(o, 30);
  assert.match(h, /class="koc-kart kk-dikkat/);
  assert.match(h, /Protein geride/);
  assert.match(h, /data-kk-ayrinti=/, '(?) ayrıntı');
  assert.equal((h.match(/class="kk-d /g) || []).length, 1, 'tek eylem');
  assert.match(h, /Kahvaltıya yumurta ekle/);
  assert.match(h, /kk-aralik/);
  assert.match(h, new RegExp(`60 / ${o.pl.protein} g`));
  const cumle = h.match(/<p class="kk-metin">([^<]*)<\/p>/)[1];
  assert.equal(cumle.split(/[.!?](\s|$)/).filter((x) => x && x.trim()).length, 1, 'tek cümle: ' + cumle);
  // Uzun paragraf ekranda yok
  assert.ok(!h.includes('Kahvaltıya yumurta veya lor'), 'paragraf (?) içinde kalmalı');
});

// ---------- K3 düzeltmeleri (1.15.0) ----------
const parlaklik = (hex) => {
  const [r, g, b] = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const karsitlik = (a, b) => { const [x, y] = [parlaklik(a), parlaklik(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const tansiyonKoy = (l) => store.guncelle((s) => { s.saglikVeri = { ...(s.saglikVeri || {}), tansiyon: l.map(([b, k], i) => ({ t: gunEkle(anahtar(), i - l.length + 1), zaman: '08:00', buyuk: b, kucuk: k })) }; });

test('K3 karşıtlık: sağlık alt sayfası ve Ekle şeridinin yazı tonları Gün temasında beyaz zeminde ≥ 4,5:1, Gece koyu zeminde ≥ 4,5:1', () => {
  const css = oku('css/app.css');
  const deg = (re) => { const m = css.match(re); assert.ok(m, 'CSS\'te yok: ' + re); return m[1]; };
  const GUN_ZEMIN = '#FFFFFF', GECE_ZEMIN = deg(/--sayfa-1: (#[0-9A-F]{6});/i);
  const gun = {
    'şerit iyi': deg(/:root\[data-tema="acik"\] \.th-serit\.th-iyi \{ --kk-renk: (#[0-9A-F]{6})/i),
    'şerit uyarı': deg(/:root\[data-tema="acik"\] \.th-serit\.th-uyari \{ --kk-renk: (#[0-9A-F]{6})/i),
    'şerit yüksek': deg(/:root\[data-tema="acik"\] \.th-serit\.th-guvenlik \{ --kk-renk: (#[0-9A-F]{6})/i),
    'tansiyon başlığı yüksek (--g-saglik-yazi)': deg(/--g-saglik-yazi: (#[0-9A-F]{6})/i),
    'sınırda (--g-ust-yazi)': deg(/:root\[data-tema="acik"\] \{\s*--g-aralik: #[0-9A-F]{6}; --g-ust: #[0-9A-F]{6}; --g-ust-yazi: (#[0-9A-F]{6})/i),
    'tablo ve rozet yüksek (--yuksek-metin)': deg(/:root\[data-tema="acik"\] :is\(\.saglik-sayfa, \.saglik-ekle\) \{ --yuksek-metin: (#[0-9A-F]{6})/i),
    'normal yeşil (--g-aralik-yazi)': deg(/:is\(\.saglik-sayfa, \.saglik-ekle\) \{[^}]*--g-aralik-yazi: (#[0-9A-F]{6})/i),
  };
  for (const [ad, renk] of Object.entries(gun)) assert.ok(karsitlik(renk, GUN_ZEMIN) >= 4.5, `Gün ${ad} ${renk}: ${karsitlik(renk, GUN_ZEMIN).toFixed(2)}:1`);
  const gece = {
    'şerit iyi': deg(/\.th-serit\.th-iyi \{ --kk-renk: (#[0-9A-F]{6})/i),
    'şerit uyarı': deg(/\.th-serit\.th-uyari \{ --kk-renk: (#[0-9A-F]{6})/i),
    'şerit yüksek': deg(/\.th-serit\.th-guvenlik \{ --kk-renk: (#[0-9A-F]{6})/i),
    'yüksek': deg(/\.saglik-sayfa, \.saglik-ekle \{ --yuksek-metin: (#[0-9A-F]{6})/i),
  };
  for (const [ad, renk] of Object.entries(gece)) assert.ok(karsitlik(renk, GECE_ZEMIN) >= 4.5, `Gece ${ad} ${renk}: ${karsitlik(renk, GECE_ZEMIN).toFixed(2)}:1`);
  // Ekle alt sayfasının sınıfı da kapsanır; şerit rengi satır içi değil sınıftan (Gün düzeltmesi uygulanabilsin)
  assert.match(ekran.tahlilSeridi('hdl', 30), /class="th-serit th-guvenlik"/);
  assert.match(ekran.tahlilSeridi('ldl', 80), /class="th-serit th-iyi"/);
  assert.ok(!/--kk-renk:#/.test(ekran.tahlilSeridi('aclikSeker', 112)), 'satır içi renk kalmadı');
});

test('K3 tansiyon başlığı: yazı rengi sınıfa göre (her zaman mercan değil); acil rozet yalnız ≥ 180/110', () => {
  const bas = (b, k) => ekran.tansiyonBasi({ t: anahtar(), zaman: '08:00', buyuk: b, kucuk: k });
  const renk = (h) => h.match(/class="g-durum" style="color:([^"]+)"/)?.[1] || null;
  assert.match(renk(bas(118, 76)), /--g-aralik/, 'Normal yeşil');
  assert.match(renk(bas(134, 86)), /--g-ust/, 'Sınırda amber');
  assert.match(renk(bas(150, 95)), /--g-saglik-yazi/, '140/90 üstü koyu mercan yazı');
  assert.notEqual(renk(bas(118, 76)), renk(bas(150, 95)));
  for (const [b, k] of [[118, 76], [134, 86], [145, 92], [165, 102], [179, 109]]) {
    const h = bas(b, k);
    assert.ok(!h.includes('g-k-acil'), `${b}/${k}: acil rozet olmamalı`);
    assert.ok(renk(h), `${b}/${k}: durum yazısı var`);
  }
  for (const [b, k] of [[180, 100], [150, 110], [195, 115]]) {
    const h = bas(b, k);
    assert.match(h, /rozet tek g-k-acil">Çok yüksek/, `${b}/${k}: acil rozet`);
    assert.equal(renk(h), null, `${b}/${k}: acilde ayrıca renkli durum yazısı yok`);
  }
  // Ölçüm > Sağlık 2×2 kartında da aynı eşik
  tansiyonKoy([[165, 102]]);
  assert.ok(!ekran.saglikKarti().includes('g-k-acil'), 'Ölçüm kartı 165/102: acil değil');
  tansiyonKoy([[182, 112]]);
  assert.match(ekran.saglikKarti(), /g-k-acil/, 'Ölçüm kartı 182/112: acil');
});

test('K3 geçmiş: son 3 kayıt açık, kalanı "Daha eski (n)" altında', () => {
  const satir = (x) => `<b>${x.buyuk}/${x.kucuk}</b>`;
  tansiyonKoy([[121, 80], [122, 80], [123, 80], [124, 80], [125, 80]]);
  const h = ekran.gecmisListesi('tansiyon', satir);
  const [acik, eski = ''] = h.split('<details');
  assert.equal((acik.match(/class="liste-ogesi"/g) || []).length, 3, 'açık 3 kayıt');
  assert.deepEqual([...acik.matchAll(/<b>(\d+)\//g)].map((m) => +m[1]), [125, 124, 123], 'en yeni üçü, yeniden eskiye');
  assert.match(eski, /Daha eski \(2\)/);
  assert.equal((eski.match(/class="liste-ogesi"/g) || []).length, 2);
  tansiyonKoy([[121, 80], [122, 80], [123, 80]]);
  const h3 = ekran.gecmisListesi('tansiyon', satir);
  assert.ok(!h3.includes('<details'), '3 kayıtta "Daha eski" yok');
  assert.equal((h3.match(/class="liste-ogesi"/g) || []).length, 3);
});

test('K3 içgörü kartı: tek eylem düğmesi, tek cümle', async () => {
  const { icgoruKocKarti } = await import('../js/kocEkran.js');
  for (const ic of [
    { adet: 4, kcal: 900, cumleler: ['a', 'b'], aclikYuksek: 0, etiketli: 0 },
    { adet: 5, kcal: 1300, cumleler: ['a', 'b', 'c'], aclikYuksek: 3, etiketli: 4, enSik: { id: 'stres' } },
    { adet: 0, kcal: 0, cumleler: ['a'], aclikYuksek: 0, etiketli: 0 },
  ]) {
    const h = icgoruKocKarti(ic);
    assert.equal((h.match(/class="kk-d /g) || []).length, 1, 'tek eylem: ' + JSON.stringify(ic));
    assert.equal((h.match(/<button[^>]*class="kk-d /g) || []).length, 1);
    const cumle = h.match(/<p class="kk-metin">([^<]*)<\/p>/)[1];
    assert.equal(cumle.split(/[.!?](\s|$)/).filter((x) => x && x.trim()).length, 1, 'tek cümle: ' + cumle);
  }
});

test('K3 yuvarlama: tahlil sınıfı ekranda görünen değere göre (HDL 39,5 → 40 Normal; açlık şekeri 99,6 → 100 Prediyabet)', () => {
  const imlec = (k, v) => ekran.tahlilSeridi(k, v).match(/\d+(?:,\d+)? (?:mg\/dL|%|U\/L), [^<"]+/)?.[0];
  assert.equal(imlec('hdl', 39.5), '40 mg/dL, Normal');
  assert.equal(imlec('hdl', 39.4), '39 mg/dL, Düşük');
  assert.equal(imlec('aclikSeker', 99.6), '100 mg/dL, Prediyabet');
  assert.equal(imlec('aclikSeker', 99.4), '99 mg/dL, Normal');
  assert.equal(imlec('hba1c', 5.66), '5,7 %, Prediyabet');
  assert.equal(ekran.tahlilSinifi('hdl', 39.5).ad, 'Normal');
  // Gösterilen her değerin sınıfı, o değerin kendi sınıfıyla aynı (ham ondalıkla çelişki yok)
  for (const k of Object.keys(TAHLIL)) for (let v = 1; v < 300; v += 0.37) {
    const g = ekran.tahlilGorunen(k, v);
    assert.equal(ekran.tahlilSinifi(k, v)?.ad, tahlilDegerlendir(k, g)?.ad, `${k} ${v}`);
  }
});

test('K3 uyku süresi: dakika 60 olmaz, saate taşınır; birim değere uyar', () => {
  assert.equal(ekran.saatYaz(7.999), '8');
  assert.equal(ekran.saatBirim(7.999), 'sa');
  assert.equal(ekran.saatYaz(7.5), '7 sa 30');
  assert.equal(ekran.saatBirim(7.5), 'dk');
  assert.equal(ekran.saatYaz(6 + 59.6 / 60), '7');
  for (let h = 0; h < 12; h += 1 / 997) {
    const y = ekran.saatYaz(h), dk = +(y.match(/sa (\d+)$/)?.[1] ?? 0);
    assert.ok(dk < 60, `${h}: ${y}`);
    assert.equal(ekran.saatBirim(h) === 'dk', / sa \d+$/.test(y), `${h}: birim ${ekran.saatBirim(h)} / ${y}`);
  }
});

test('K3 ölçülü dil: "artırabilir", "genelde düşer"; tansiyon 140/90 üstündeyse "haftada bir yeter" denmez', async () => {
  const { tansiyonSikligi } = await import('../js/hikayeler.js');
  const kucuk = () => konular()['saglik-tansiyon'].kartlar[0].kucuk;
  tansiyonKoy([[118, 76]]);
  assert.equal(kucuk(), 'Haftada bir ölçmen yeter.');
  tansiyonKoy([[118, 76], [146, 92]]);
  assert.equal(kucuk(), 'Yüksek çıktıysa doktorunun önerdiği sıklıkta ölç.');
  assert.equal(tansiyonSikligi(), kucuk());
  tansiyonKoy([[134, 86]]);
  assert.equal(kucuk(), 'Haftada bir ölçmen yeter.', 'sınırda (130–139): yeter');
  const l = konular();
  const metin = (id) => l[id].kartlar.map((k) => `${k.baslik} ${k.metin} ${k.kucuk || ''}`).join(' ');
  assert.ok(!/iştahı artırır/.test(metin('saglik-uyku')) && /iştahı artırabilir/.test(metin('saglik-uyku')));
  assert.ok(/genelde düşer/.test(metin('saglik-nabiz')));
});