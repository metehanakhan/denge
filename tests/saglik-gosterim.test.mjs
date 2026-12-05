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
    nabiz: ['yataktan kalkmadan', '30 saniye', '2 ile çarp', 'Bileğinden ya da boynundan', 'Kilo verdikçe ve yürüdükçe düşer'],
    tansiyon: ['kahvaltıdan önce', '5 dakika oturup dinlen', 'Kol kalp hizasında', 'Ayakların yerde', 'konuşma', '1 dakika arayla iki kez', 'ortalamasını'],
    uyku: ['ne zaman yattın', 'ne zaman kalktın', '6 saatin altındaki uyku ertesi gün iştahı artırır', 'düzeltip kaydet', 'senin girdiğin geçerli olur'],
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
  assert.match(h, /--kk-renk:#F4A63B/, 'uyarı amber, kırmızı değil');
  assert.ok(!/#E5484D|#FF6B6B|#C62828/.test(ekran.tahlilSeridi('aclikSeker', 140)), 'tahlilde kırmızı yok');
});

test('Y-06: sağlık alt sayfalarında kırmızı yalnız acil rozette; yüksek değer (tablo, rozet) mercan', () => {
  const css = oku('css/app.css');
  assert.match(css, /\.saglik-sayfa \.tahlil-tablo td\.guvenlik[^{]*\{ color: var\(--yuksek-metin\)/);
  assert.match(css, /\.saglik-sayfa \.rozet\.guvenlik \{[^}]*color: var\(--yuksek-metin\)/);
  const tanim = css.match(/\.saglik-sayfa \{ --yuksek-metin: (#[0-9A-F]{6})/i)?.[1];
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

test('Y-05: haftalık özet koç notu kısa kart: seviye, tek cümle, tek eylem, (?) ayrıntı; Protein geride çubukta 104 / 153 g gibi', () => {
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
