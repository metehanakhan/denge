// Z6-F5 beden takvimi ekranı (ANA_PLAN §2.5): tür kartı satırı biçimi, alışveriş tavsiyesi eşikleri (4 ve 6 hafta,
// sınırın bir gün öncesi ve sonrası), gizleme koşulları (veri yok, kilo artıyor, pantolon beli yok), kutlama köprüsü,
// alt sayfa kelime bütçesi ve zaman şeridi. Profiller yapaydır (tools/profiller.mjs BEDEN_YAPAY); kimsenin gerçek ölçüsü değil.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');
const T = await import('../js/bedenTakvimEkran.js');
const { zamanSeridi, yaziGenisligi } = await import('../js/charts.js');
const { BEDEN_YAPAY } = await import('../tools/profiller.mjs');

const coz = (h) => h.replace(/<svg[^]*?<\/svg>/g, ' ').replace(/<\/?(b|i|small)(?=[\s>])[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const KELIME = /[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu;
const kelimeSay = (h) => (h.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').match(KELIME) || []).length;
// SVG içindeki etiketler de görünür kelimedir
const svgMetni = (h) => [...h.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join(' ');

// Yapay profil: BEDEN_YAPAY'a doğru inen 4 ölçüm (45 günde), 50 gün tartı (124 → 118,1 kg)
const OLCU_GUN = [[-45, 4.5], [-30, 3], [-15, 1.5], [0, 0]];
const KAT = { karin: 1.1, gogus: 0.8, pantolonBel: 0.9 };
const SABIT = ['icBacak', 'boyun', 'kol'];
function kur({ olcumler = OLCU_GUN, tarti = 'iniyor', sil = [] } = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 184, kilo: 118, hedefKilo: 95 });
    const b = anahtar();
    s.tarti = tarti === 'yok' ? [] : Array.from({ length: 50 }, (_, i) => ({ t: gunEkle(b, -49 + i), kg: tarti === 'artiyor' ? (i < 28 ? 124 - i * 0.12 : 120.6 + (i - 28) * 0.15) : 124 - i * 0.12 }));
    s.olcum = olcumler.map(([g, d]) => {
      const o = { t: gunEkle(b, g) };
      for (const [k, v] of Object.entries(BEDEN_YAPAY)) if (!sil.includes(k)) o[k] = SABIT.includes(k) ? v : +(v + d * (KAT[k] ?? 0.7)).toFixed(1);
      return o;
    });
  });
  return store.get();
}

test('tarih satırı: "L\'e ~14 Şubat (2 Şubat – 9 Mart)", yönelme eki okunuştan, geç tahmin yoksa "en erken"', () => {
  assert.deepEqual(T.takvimYazisi({ beden: 'L', tarih: '2027-02-14', erkenTarih: '2027-02-02', gecTarih: '2027-03-09' }), { ana: "L'e ~14 Şubat", aralik: '2 Şubat – 9 Mart' });
  assert.deepEqual(T.takvimYazisi({ beden: 'W40', tarih: '2026-12-20', erkenTarih: '2026-12-16', gecTarih: '2026-12-26' }), { ana: "W40'a ~20 Aralık", aralik: '16 Aralık – 26 Aralık' });
  assert.deepEqual(T.takvimYazisi({ beden: 'W42', tarih: '2027-01-05', erkenTarih: '2027-01-01', gecTarih: null }), { ana: "W42'ye ~5 Ocak", aralik: 'en erken 1 Ocak' });
  assert.equal(T.takvimYazisi({ beden: '3XL (58)', tarih: '2027-01-05', erkenTarih: '2027-01-01', gecTarih: '2027-01-09' }).ana, "3XL'e ~5 Ocak", 'parantezli ikinci ad takvim metninde yazılmaz');
  assert.equal(T.kisaAd('4XL (60)'), '4XL');
  assert.equal(T.kopruMetni({ durum: 'tamam', simdiki: '4XL (60)', kalanCm: 1.5, gecisler: [{ beden: '3XL (58)' }] }), "4XL'den 3XL'e 1,5 cm kaldı");
  // Kart satırı: kalın ana kısım + parantezli aralık, dokununca alt sayfa (data-takvim-ac), ≤ 60 karakter
  const tk = { durum: 'tamam', simdiki: 'XL', gecisler: [{ beden: 'L', gun: 72, tarih: '2027-02-14', erkenTarih: '2027-02-02', gecTarih: '2027-03-09' }] };
  const h = T.kartSatiri(tk, { tur: 'ust', marka: 'H&M' });
  assert.match(h, /<b>L&#39;e ~14 Şubat<\/b> \(2 Şubat – 9 Mart\)/);
  assert.match(h, /data-takvim-ac="ust"/);
  assert.match(h, /data-marka="H&amp;M"/);
  assert.equal(coz(h), "L'e ~14 Şubat (2 Şubat – 9 Mart)");
  assert.ok(coz(h).length <= 60);
  assert.doesNotMatch(h, /·/);
});

test('tavsiye eşikleri: ≤ 28 gün "biraz bekle", ≤ 42 gün "esnek kumaş ya da kolay iade", sınırın bir gün öncesi ve sonrası', () => {
  const B = T.TAVSIYE_GUN;
  assert.deepEqual(B, { bekle: 28, esnek: 42 });
  for (const [gun, sev] of [[1, 'bekle'], [27, 'bekle'], [28, 'bekle'], [29, 'esnek'], [41, 'esnek'], [42, 'esnek'], [43, null], [200, null], [null, null], [NaN, null]]) {
    assert.equal(T.tavsiyeSeviyesi(gun), sev, `${gun} gün`);
  }
  const tk = (tur, gun, beden = 'L') => ({ durum: 'tamam', tur, gecisler: [{ beden, gun }] });
  // En yakın geçiş belirler; kart bilgi seviyesinde, tek başlık
  const k1 = T.tavsiyeKarti([tk('ust', 60), tk('jean', 28, 'W40'), { durum: 'gizli' }, null]);
  assert.match(k1, /kk-bilgi/);
  assert.match(k1, /data-takvim-tavsiye="bekle"/);
  assert.match(k1, /Pahalı bir şey alacaksan biraz bekle/);
  assert.match(coz(k1), /Tahmine göre jean bedenin ~4 hafta sonra W40 olur\./);
  const k2 = T.tavsiyeKarti([tk('ust', 29)]);
  assert.match(k2, /Esnek kumaş ya da kolay iade/);
  assert.match(T.tavsiyeKarti([tk('pantolon', 42)]), /data-takvim-tavsiye="esnek"/);
  assert.equal(T.tavsiyeKarti([tk('ust', 43)]), '');
  assert.equal(T.tavsiyeKarti([]), '');
});

test('gizleme: veri yoksa ve kilo artıyorsa şerit yok, tür kartında "Ölçtükçe takvim belirir"', () => {
  // Tartı yok (ölçü var): takvim verisi yok
  for (const durum of [kur({ tarti: 'yok' }), kur({ tarti: 'artiyor' })]) {
    const h = E.asistanHtml(durum, 'ust');
    assert.match(h, /data-takvim-gizli/);
    assert.match(coz(h), /Ölçtükçe takvim belirir/);
    assert.doesNotMatch(h, /data-takvim-ac/);
    const bl = E.takvimBloklari(durum);
    assert.ok(bl.every((b) => b.tk?.durum !== 'tamam'), 'hiçbir türde şerit yok');
    const sayfa = T.takvimSayfaHtml(bl);
    assert.doesNotMatch(sayfa, /g-zaman|data-takvim-tavsiye|g-lejant/);
    assert.match(coz(sayfa), /Ölçtükçe takvim belirir/);
  }
  const art = E.takvimBloklari(kur({ tarti: 'artiyor' }));
  assert.equal(art[0].tk.neden, 'kilo artiyor');
  // Hiç beden ölçüsü yok (yeni kullanıcı): kartlar ölçü ister, takvim satırı hiç yok
  const yeni = kur({ olcumler: [[0, 0]], sil: Object.keys(BEDEN_YAPAY).filter((k) => !['bel', 'boyun'].includes(k)) });
  for (const tur of ['ust', 'pantolon', 'jean']) assert.doesNotMatch(E.asistanHtml(yeni, tur), /beden-takvim-satir|data-takvim-ac/, tur);
});

test('gizleme (denetim 7): pantolon beli yoksa pantolon ve jean takvim göstermez, doğal bel yedek olmaz', () => {
  const s = kur({ sil: ['pantolonBel'] });
  assert.ok(s.olcum.at(-1).bel != null && s.olcum.at(-1).kalca != null, 'doğal bel ve kalça var');
  for (const tur of ['pantolon', 'jean']) {
    const h = E.asistanHtml(s, tur);
    assert.doesNotMatch(h, /beden-takvim-satir|data-takvim-ac/, `${tur}: takvim satırı yok`);
  }
  // Nike pantolonu kalçayla önerir ama takvim yine yok
  assert.match(E.asistanHtml(s, 'pantolon'), /data-marka-ac="Nike"/);
  const bl = E.takvimBloklari(s);
  assert.equal(bl[0].tk.durum, 'tamam', 'üstte takvim var');
  for (const b of bl.slice(1)) { assert.equal(b.tk.durum, 'gizli'); assert.equal(b.tk.neden, 'pantolonBel'); }
  assert.match(coz(T.takvimSayfaHtml(bl)), /Pantolon belini ölçünce takvim belirir/);
  // Motor girdisi: pantolon beli yoksa hiçbir bölge seçilmez
  const t = { tur: 'jean', bedenler: [] };
  assert.deepEqual(T.takvimGirdisi(t, { durum: 'tamam', olcu: 'kalca' }, { bel: 118, kalca: 124 }), { engel: 'pantolonBel' });
});

test('takvim çıkan durum: üç türde şerit, kişisel oran satırı, tavsiye, köprü, kelime bütçesi ≤ 150', () => {
  const s = kur();
  const bl = E.takvimBloklari(s);
  assert.deepEqual(bl.map((b) => b.tur), ['ust', 'pantolon', 'jean']);
  for (const b of bl) {
    assert.equal(b.tk.durum, 'tamam', b.tur);
    assert.equal(b.tk.kisisel, true);
    assert.equal(b.tk.olcumSayisi, 4);
    assert.equal(T.oranMetni(b.tk), `Kişisel oran ${(Math.round(b.tk.oran * 10) / 10).toFixed(1).replace('.', ',')} cm/kg (4 ölçüm)`);
    // Geçişler önerilen bedenden küçük ve sıralı
    for (let i = 1; i < b.tk.gecisler.length; i++) assert.ok(b.tk.gecisler[i].gun > b.tk.gecisler[i - 1].gun);
  }
  // Göbek kuralı (karın ≥ göğüs + 8): üst takvimi karını izler, şimdiki beden önerilen bedenle aynı
  const ust = bl[0];
  const r = E.oner(E.tumTablolar(s).find((t) => t.marka === ust.marka && t.tur === 'ust'), s);
  assert.equal(ust.tk.simdiki, r.beden);
  // Köprü: "XL'den L'e 10,5 cm kaldı" kalıbı
  for (const b of bl) assert.match(T.kopruMetni(b.tk), /^\S+'(d|t)[ae]n \S+'y?[ae] \d+(,\d)? cm kaldı$/);
  const sayfa = T.takvimSayfaHtml(bl);
  assert.equal((sayfa.match(/class="g-svg g-zaman"/g) || []).length, 3);
  assert.equal((sayfa.match(/data-oran/g) || []).length, 3);
  assert.match(sayfa, /g-lejant/);
  assert.match(coz(sayfa), /Olası aralık/);
  const kelime = kelimeSay(sayfa.replace(/<svg[^]*?<\/svg>/g, ' ')) + kelimeSay(svgMetni(sayfa));
  assert.ok(kelime <= 150, `alt sayfa ${kelime} kelime`);
  assert.doesNotMatch(coz(sayfa), /·/);
  // Tür kartı: takvim satırı dokunulur
  assert.match(E.asistanHtml(s, 'jean'), /data-takvim-ac="jean"/);
});

test('oran kaynağı: tek ölçümde "Genel oran", kişisel oran yok', () => {
  const s = kur({ olcumler: [[0, 0]] });
  const bl = E.takvimBloklari(s);
  const tamam = bl.filter((b) => b.tk?.durum === 'tamam');
  assert.ok(tamam.length >= 1);
  for (const b of tamam) {
    assert.equal(b.tk.kisisel, false);
    assert.match(T.oranMetni(b.tk), /^Genel oran \d+,\d cm\/kg$/);
  }
});

test('zaman şeridi: etiketler genişlikte, kesilmez ve binmez; NaN yok; geç tahmin yoksa bant sona uzar', () => {
  const gecisler = [{ beden: 'L', gun: 30, erken: 20, gec: 45, tarih: '2027-01-03' }, { beden: 'M', gun: 34, erken: 28, gec: null, tarih: '2027-01-07' }];
  for (const W of [240, 296, 380]) {
    const h = zamanSeridi({ simdiki: 'XL', gecisler, ufuk: 60, genislik: W, etiket: 'deneme' });
    assert.doesNotMatch(h, /NaN|undefined/);
    assert.match(h, /role="img" aria-label="deneme"/);
    const yazilar = [...h.matchAll(/<text class="(g-ekb?)" x="([\d.]+)" y="(\d+)" text-anchor="(\w+)">([^<]*)<\/text>/g)].map((m) => {
      const w = yaziGenisligi(m[5], 11, m[1] === 'g-ekb' ? 600 : 400), x = +m[2];
      const sol = m[4] === 'start' ? x : m[4] === 'end' ? x - w : x - w / 2;
      return { y: m[3], sol, sag: sol + w, yazi: m[5] };
    });
    assert.ok(yazilar.some((y) => y.yazi === 'Bugün') && yazilar.some((y) => y.yazi === 'XL'));
    for (const y of yazilar) assert.ok(y.sol >= -0.5 && y.sag <= W + 0.5, `${W}: ${y.yazi} kesik`);
    for (const satir of ['14', '56']) {
      const l = yazilar.filter((y) => y.y === satir).sort((a, b) => a.sol - b.sol);
      for (let i = 1; i < l.length; i++) assert.ok(l[i].sol >= l[i - 1].sag, `${W}: ${l[i - 1].yazi} / ${l[i].yazi} biniyor`);
    }
    // İkinci geçişin bandı (geç tahmin yok) sağ uca kadar
    const bantlar = [...h.matchAll(/<rect class="g-koridor" x="([\d.]+)" y="\d+" width="([\d.]+)"/g)].map((m) => +m[1] + +m[2]);
    assert.ok(Math.abs(bantlar[1] - (W - 4)) < 0.2, `${W}: bant sonu ${bantlar[1]}`);
  }
  assert.doesNotMatch(zamanSeridi({ simdiki: 'L', gecisler: [] }), /NaN/);
});
