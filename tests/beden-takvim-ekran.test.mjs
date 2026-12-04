// Z6-F5 beden takvimi ekranı (ANA_PLAN §2.5) ve çapraz inceleme düzeltmeleri: tek kaynaklı "kalan cm" (kart = köprü =
// kutlama, göbek kuralı ve 0,5 cm pay dahil), ilk geçiş her zaman önerilen bedenin bir altı (arada, rahat kalıp, geri
// bildirim), tarih biçimi (yıl, en erken yarın), tavsiye eşikleri ve hafta yazısı, gizleme (veri yok, kilo artıyor, sabit
// kilo, hedefte, pantolon beli yok), alt sayfa bütçesi, zaman şeridi. Profiller yapaydır (tools/profiller.mjs BEDEN_YAPAY).
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
// Alt sayfa (sayfaAc) için en küçük DOM: açılan sayfanın HTML'i `acilan`a düşer
let acilan = '';
const oge = () => ({ addEventListener() {}, style: {}, classList: { add() {}, remove() {}, contains: () => false } });
globalThis.document = {
  querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} },
  createElement: () => ({ ...oge(), isConnected: true, remove() {}, querySelector: () => oge(), set innerHTML(v) { acilan = v; }, get innerHTML() { return acilan; } }),
};
globalThis.history = { pushState() {}, back() {} };
globalThis.requestAnimationFrame = () => {};

const { store, anahtar, gunEkle } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');
const T = await import('../js/bedenTakvimEkran.js');
const { araliklar, tabloSutunu } = await import('../js/beden.js');
const { zamanSeridi, yaziGenisligi } = await import('../js/charts.js');
const { BEDEN_YAPAY } = await import('../tools/profiller.mjs');

const coz = (h) => h.replace(/<svg[^]*?<\/svg>/g, ' ').replace(/<\/?(b|i|small)(?=[\s>])[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const KELIME = /[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu;
const kelimeSay = (h) => (h.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').match(KELIME) || []).length;
const svgMetni = (h) => [...h.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join(' ');
const sayiAl = (m) => +m.match(/(\d+(?:,\d)?) cm/)[1].replace(',', '.');

// Yapay profil: son ölçüme (olcu) doğru inen 4 ölçüm (45 günde). tarti: 'iniyor' (124 → 118,1 kg), 'yok', 'artiyor', 'sabit'
const OLCU_GUN = [[-45, 4.5], [-30, 3], [-15, 1.5], [0, 0]];
const KAT = { karin: 1.1, gogus: 0.8, pantolonBel: 0.9 };
const SABIT = ['icBacak', 'boyun', 'kol'];
const DUZ = { gogus: 104, karin: 100, bel: 98, pantolonBel: 99, kalca: 108, icBacak: 84, boyun: 41 }; // göbek kuralı yok
function kur({ olcu = BEDEN_YAPAY, olcumler = OLCU_GUN, tarti = 'iniyor', sil = [], profil = {}, beden = null } = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 184, kilo: 118, hedefKilo: 95, ...profil });
    const b = anahtar();
    const kg = { iniyor: (i) => 124 - i * 0.12, artiyor: (i) => (i < 28 ? 124 - i * 0.12 : 120.6 + (i - 28) * 0.15), sabit: () => 118 }[tarti];
    s.tarti = kg ? Array.from({ length: 50 }, (_, i) => ({ t: gunEkle(b, -49 + i), kg: kg(i) })) : [];
    s.olcum = olcumler.map(([g, d]) => {
      const o = { t: gunEkle(b, g) };
      for (const [k, v] of Object.entries(olcu)) if (!sil.includes(k)) o[k] = SABIT.includes(k) ? v : +(v + d * (KAT[k] ?? 0.7)).toFixed(1);
      return o;
    });
    if (beden) s.beden = beden;
  });
  return store.get();
}
// Takvim türlerindeki bütün erkek tabloları: [tablo, öneri, takvim]
function hepsi(s) {
  const { olcu } = E.olculer(s);
  return E.tumTablolar(s).filter((t) => T.TAKVIM_TURLERI.includes(t.tur) && t.cins === 'e').map((t) => { const r = E.oner(t, s); return [t, r, T.turTakvimi(s, t, r, olcu)]; });
}

test('tarih: "~14 Şubat", aralık "2 Şubat – 9 Mart"; 300 günden uzakta yıl; geçmiş ve bugün asla', () => {
  const b = '2026-12-04';
  assert.deepEqual(T.tarihYazisi({ tarih: '2027-02-14', erkenTarih: '2027-02-02', gecTarih: '2027-03-09' }, b), { orta: '~14 Şubat', aralik: '2 Şubat – 9 Mart' });
  assert.deepEqual(T.tarihYazisi({ tarih: '2027-01-05', erkenTarih: '2027-01-01', gecTarih: null }, b), { orta: '~5 Ocak', aralik: 'en erken 1 Ocak' });
  // 11–12 ay sonrası: yıl yazılır (300 gün sınırı), aralığın yakın ucu yılsız
  assert.equal(T.tarihUzun(gunEkle(b, 300), b), '30 Eylül');
  assert.equal(T.tarihUzun(gunEkle(b, 301), b), '1 Ekim 2027');
  assert.deepEqual(T.tarihYazisi({ tarih: gunEkle(b, 335), erkenTarih: gunEkle(b, 290), gecTarih: gunEkle(b, 364) }, b), { orta: '~4 Kasım 2027', aralik: '20 Eylül – 3 Aralık 2027' });
  // Bugün ve geçmiş yazılmaz; en erken yarın
  assert.equal(T.tarihUzun(b, b), null);
  assert.equal(T.tarihUzun('2026-12-01', b), null);
  assert.equal(T.tarihUzun('2026-12-05', b), '5 Aralık');
  // Kart satırı: kalan cm + tarih, ≤ 60 karakter, dokununca alt sayfa
  const tk = { durum: 'tamam', tur: 'ust', marka: 'H&M', simdiki: 'XL', hedef: { beden: 'L', bolge: 'karin', kalan: 10.5 }, gecisler: [{ beden: 'L', gun: 300, tarih: gunEkle(anahtar(), 330) }] };
  const h = T.kartSatiri(tk);
  assert.match(h, /data-takvim-ac="ust"/);
  assert.match(h, /data-marka="H&amp;M"/);
  assert.match(T.kartSatiriMetni(tk), /^L'e karın 10,5 cm, ~\d+ \S+ \d{4}$/);
  assert.ok(T.kartSatiriMetni(tk).length <= 60);
  assert.doesNotMatch(h, /·/);
  assert.equal(T.kisaAd('4XL (60)'), '4XL');
});

test('tavsiye eşikleri (≤ 28 / ≤ 42 gün, sınırın bir gün öncesi ve sonrası) ve hafta yazısı başlıkla çelişmez', () => {
  assert.deepEqual(T.TAVSIYE_GUN, { bekle: 28, esnek: 42 });
  for (const [gun, sev] of [[1, 'bekle'], [27, 'bekle'], [28, 'bekle'], [29, 'esnek'], [41, 'esnek'], [42, 'esnek'], [43, null], [200, null], [null, null], [NaN, null]]) {
    assert.equal(T.tavsiyeSeviyesi(gun), sev, `${gun} gün`);
  }
  const hafta = (g) => coz(T.haftaYazisi(g));
  for (const g of [1, 3, 6]) assert.equal(hafta(g), 'bu hafta', `${g} gün`);
  assert.equal(hafta(7), '~1 hafta sonra');
  assert.equal(hafta(24), '~3 hafta sonra');
  assert.equal(hafta(27), '~4 hafta sonra');
  assert.equal(hafta(28), '~4 hafta sonra');
  assert.equal(hafta(29), '~5 hafta sonra', '29 gün "~4 hafta" demez (başlık "esnek")');
  assert.equal(hafta(31), '~5 hafta sonra');
  assert.equal(hafta(42), '~6 hafta sonra');
  const tk = (tur, gun, beden = 'L') => ({ durum: 'tamam', tur, gecisler: [{ beden, gun }] });
  const k1 = T.tavsiyeKarti([tk('ust', 60), tk('jean', 28, 'W40'), { durum: 'gizli' }, null]);
  assert.match(k1, /kk-bilgi/);
  assert.match(k1, /data-takvim-tavsiye="bekle"/);
  assert.match(coz(k1), /Pahalı bir şey alacaksan biraz bekle Tahmine göre jean bedenin ~4 hafta sonra W40 olur\./);
  assert.match(coz(T.tavsiyeKarti([tk('ust', 4)])), /üst bedenin bu hafta L olur/);
  assert.match(T.tavsiyeKarti([tk('ust', 29)]), /Esnek kumaş ya da kolay iade/);
  assert.match(T.tavsiyeKarti([tk('pantolon', 42)]), /data-takvim-tavsiye="esnek"/);
  assert.equal(T.tavsiyeKarti([tk('ust', 43)]), '');
  assert.equal(T.tavsiyeKarti([]), '');
});

test('tek kaynak: kart cm = köprü cm = sonrakiHedef (önerinin değeri − (alt bedenin üst sınırı − 0,5)); göbek kuralında karın', () => {
  let n = 0, gobekli = 0;
  // Ölçüler store'dan okunur: her profil kurulduğu anda denetlenir
  for (const kurucu of [() => kur(), () => kur({ olcu: DUZ })]) {
    const s = kurucu();
    const { olcu } = E.olculer(s);
    for (const [t, r, tk] of hepsi(s)) {
      if (!tk || tk.durum !== 'tamam') continue;
      const h = tk.hedef;
      // Bağımsız hesap: belirleyici ölçü (göbek kuralında karın − 6) ve alt bedenin üst sınırı − 0,5 cm
      const sut = tabloSutunu(t, h.m);
      const ust = araliklar(t, sut)[r.i - 1][1];
      const etkin = h.bolge === 'karin' ? olcu.karin - 6 : olcu[h.m];
      assert.equal(h.kalan, Math.round((etkin + (r.sapma || 0) - (ust - 0.5)) * 10) / 10, `${t.id}: kalan`);
      // Kart satırı ve köprü aynı sayı ve aynı ölçü
      const kart = T.kartSatiriMetni(tk), kopru = T.kopruMetni(tk);
      assert.equal(sayiAl(kart), h.kalan, `${t.id}: kart ${kart}`);
      assert.equal(sayiAl(kopru), h.kalan, `${t.id}: köprü ${kopru}`);
      assert.ok(kart.startsWith(`${T.kalanMetni(h)}, ~`), `${t.id}: ${kart}`);
      assert.ok(kart.length <= 60, `${t.id}: ${kart.length} karakter`);
      if (h.bolge === 'karin') { gobekli++; assert.match(kopru, / karında /); assert.match(kart, / karın /); }
      // Kartta eski ikinci satır (birAltBeden "L'e göğüs 3 cm") yok: tek "kalan" satırı
      const kartHtml = E.kartHtml(t, s, r, tk);
      assert.equal((kartHtml.match(/beden-takvim-satir/g) || []).length, 1, `${t.id}: tek satır`);
      assert.doesNotMatch(kartHtml, /class="beden-yol"/);
      n++;
    }
  }
  assert.ok(n >= 5, `${n} tabloda denetlendi`);
  assert.ok(gobekli >= 3, `göbek kuralı ${gobekli} tabloda`);
  // H&M üst, yapay profil: kart "L'e karın 10,5 cm, ~…", köprü "XL'den L'e karında 10,5 cm kaldı"
  const hm = hepsi(kur()).find(([t]) => t.id === 'hm-e-ust')[2];
  assert.match(T.kartSatiriMetni(hm), /^L'e karın 10,5 cm, ~/);
  assert.equal(T.kopruMetni(hm), "XL'den L'e karında 10,5 cm kaldı");
});

test('ilk geçiş her zaman önerilen bedenin bir altı: arada (büyük komşu seçilse de), rahat kalıp, geri bildirim sapması', () => {
  let arada = 0;
  for (const kurucu of [() => kur(), () => kur({ olcu: DUZ })]) {
    for (const [t, r, tk] of hepsi(kurucu())) {
      if (!tk) continue;
      assert.equal(tk.hedef.beden, t.bedenler[r.i - 1].ad, `${t.id}: hedef r.i − 1`);
      if (tk.durum === 'tamam') {
        assert.equal(tk.gecisler[0].beden, t.bedenler[r.i - 1].ad, `${t.id}: ilk geçiş`);
        if (r.arada) arada++;
      }
      if (tk.durum === 'sinirda') assert.ok(tk.hedef.kalan <= 0);
    }
  }
  assert.ok(arada >= 3, `arada önerisinde ${arada} takvim`);
  // Adidas üst 2XL (arada, yapay profil): takvim L'ye atlamaz; ölçü XL hedefinin altında → sınırda, tarih yok
  const ad = hepsi(kur()).find(([t]) => t.id === 'adidas-e-ust');
  assert.equal(ad[1].beden, '2XL');
  assert.equal(ad[2].durum, 'sinirda');
  assert.equal(ad[2].hedef.beden, 'XL');
  assert.equal(T.sinirdaMetni(ad[2]), 'Sınırdasın; XL de olabilir');
  assert.equal(T.kartSatiri(ad[2]), '', '"arada" açıklaması zaten yazıyor');
  // Kendi tablosu: göğüs 112,6 cm XL aralığının üst %30'unda
  const DENEME = { id: 'ozel-deneme', marka: 'Deneme', tur: 'ust', cins: 'e', ozel: true, bedenler: [{ ad: 'M', gogus: [96, 102] }, { ad: 'L', gogus: [102, 108] }, { ad: 'XL', gogus: [108, 114] }, { ad: 'XXL', gogus: [114, 120] }] };
  const olcu = { ...DUZ, gogus: 112.6 };
  const bul = (s) => { const t = E.tumTablolar(s).find((x) => x.id === 'ozel-deneme'); const r = E.oner(t, s); return [t, r, T.turTakvimi(s, t, r, E.olculer(s).olcu)]; };
  // Normal kalıp: XL, ilk geçiş L
  const [, r0, tk0] = bul(kur({ olcu, beden: { ozel: [DENEME] } }));
  assert.equal(r0.beden, 'XL');
  assert.equal(tk0.gecisler[0].beden, 'L');
  // Rahat kalıp: XXL önerilir; ölçü XL hedefinin (113,5 cm) altında → "Sınırdasın; XL de olabilir"
  const [, r1, tk1] = bul(kur({ olcu, beden: { ozel: [DENEME], kalipTur: { ust: 'rahat' } } }));
  assert.equal(r1.beden, 'XXL');
  assert.equal(tk1.durum, 'sinirda');
  assert.equal(T.kartSatiriMetni(tk1), 'Sınırdasın; XL de olabilir');
  // Geri bildirim "dar" (+2 cm): XXL; kalan 114,6 − 113,5 = 1,1 cm, ilk geçiş XL (atlamaz), takvim sapmayı bilir
  const [, r2, tk2] = bul(kur({ olcu, beden: { ozel: [DENEME], geribildirim: [{ marka: 'Deneme', tur: 'ust', beden: 'XL', his: 'dar', t: anahtar() }] } }));
  assert.equal(r2.sapma, 2);
  assert.equal(r2.beden, 'XXL');
  assert.equal(tk2.hedef.kalan, 1.1);
  assert.equal(tk2.durum, 'tamam');
  assert.equal(tk2.gecisler[0].beden, 'XL');
  assert.ok(tk2.gecisler[0].gun < tk0.gecisler[0].gun, 'XL geçişi L geçişinden önce');
});

test('gizleme: veri yok ve kilo artıyor "ölçtükçe takvim belirir"; sabit kilo (50 gün); hedefte; satırlar ≤ 60', () => {
  const satir = (s, id = 'hm-e-ust') => hepsi(s).find(([t]) => t.id === id)[2];
  for (const [ad, s, neden, ek] of [
    ['tartı yok', kur({ tarti: 'yok' }), 'veri', 'ölçtükçe takvim belirir'],
    ['kilo artıyor', kur({ tarti: 'artiyor' }), 'kilo artiyor', 'ölçtükçe takvim belirir'],
    ['sabit 50 gün', kur({ tarti: 'sabit' }), 'sabit', 'kilo verdikçe takvim belirir'],
    ['hedef kiloya yakın', kur({ profil: { hedefKilo: 117 } }), 'hedefte', 'hedef kilonda da bu bedendesin'],
  ]) {
    const tk = satir(s);
    assert.equal(tk.durum, 'gizli', ad);
    assert.equal(tk.neden, neden, ad);
    assert.equal(T.kartSatiriMetni(tk), `L'e karın 10,5 cm; ${ek}`, ad);
    assert.ok(T.kartSatiriMetni(tk).length <= 60, ad);
    const hm = E.tumTablolar(s).find((x) => x.id === 'hm-e-ust');
    assert.doesNotMatch(E.kartHtml(hm, s), /data-takvim-ac/, ad);
    // Hedefe yakın profilde jean (1,5 cm) yine takvim alır; öbür durumlarda hiçbir şerit yok
    if (neden !== 'hedefte') assert.doesNotMatch(T.takvimSayfaHtml(E.takvimBloklari(s)), /g-zaman|data-takvim-tavsiye|g-lejant/, ad);
  }
  assert.match(coz(T.takvimSayfaHtml(E.takvimBloklari(kur({ tarti: 'sabit' })))), /Kilo sabit; takvim kilo verdikçe belirir/);
  assert.match(coz(T.takvimSayfaHtml(E.takvimBloklari(kur({ profil: { hedefKilo: 117 } })))), /Hedef kilonda da bu bedende kalıyorsun/);
  // Hata ve "bir yıl" metinleri; en uzun cm başıyla da ≤ 60
  const h = { beden: '3XL (58)', bolge: 'pantolonBel', kalan: 10.5 };
  for (const neden of ['veri', 'kilo artiyor', 'sabit', 'hedefte', 'yil', 'hata', 'pantolonBel']) {
    const m = T.kartSatiriMetni({ durum: 'gizli', neden, hedef: h, tur: 'pantolon', marka: 'X' });
    assert.ok(m.length <= 60, `${neden}: ${m}`);
    assert.ok(m.startsWith("3XL'e pantolon beli 10,5 cm"), m);
  }
  assert.equal(T.kartSatiriMetni({ durum: 'gizli', neden: 'hata', hedef: h }), "3XL'e pantolon beli 10,5 cm");
  // Hiç beden ölçüsü yok: kartlar ölçü ister, satır yok
  const yeni = kur({ olcumler: [[0, 0]], sil: Object.keys(BEDEN_YAPAY).filter((k) => !['bel', 'boyun'].includes(k)) });
  for (const tur of ['ust', 'pantolon', 'jean']) assert.doesNotMatch(E.asistanHtml(yeni, tur), /beden-takvim-satir/, tur);
});

test('gizleme (denetim 7): pantolon beli yoksa pantolon ve jean takvim göstermez, doğal bel yedek olmaz', () => {
  const s = kur({ sil: ['pantolonBel'] });
  assert.ok(s.olcum.at(-1).bel != null && s.olcum.at(-1).kalca != null, 'doğal bel ve kalça var');
  for (const tur of ['pantolon', 'jean']) assert.doesNotMatch(E.asistanHtml(s, tur), /data-takvim-ac/, `${tur}: takvim yok`);
  // Nike pantolonu kalçayla önerir: kalan cm satırı var, tarih yok
  const nike = hepsi(s).find(([t]) => t.id === 'nike-e-pantolon')[2];
  assert.equal(nike.neden, 'pantolonBel');
  assert.match(T.kartSatiriMetni(nike), /^\S+ kalça \d+(,\d)? cm$/);
  const bl = E.takvimBloklari(s);
  assert.equal(bl[0].tk.durum, 'tamam', 'üstte takvim var');
  for (const b of bl.slice(1)) assert.ok(!b.tk || b.tk.neden === 'pantolonBel', b.tur);
  assert.match(coz(T.takvimSayfaHtml(bl)), /Pantolon belini ölçünce takvim belirir/);
});

test('takvim çıkan durum: üç türde şerit, kişisel oran, tavsiye, köprü, alt sayfa ≤ 150 kelime; tek ölçümde genel oran', () => {
  const s = kur();
  const bl = E.takvimBloklari(s);
  assert.deepEqual(bl.map((b) => b.tur), ['ust', 'pantolon', 'jean']);
  for (const b of bl) {
    assert.equal(b.tk.durum, 'tamam', b.tur);
    assert.equal(b.tk.kisisel, true);
    assert.equal(b.tk.olcumSayisi, 4);
    assert.match(T.oranMetni(b.tk), /^Kişisel oran \d+,\d cm\/kg \(4 ölçüm\)$/);
    for (let i = 1; i < b.tk.gecisler.length; i++) assert.ok(b.tk.gecisler[i].gun > b.tk.gecisler[i - 1].gun);
    assert.ok(b.tk.gecisler.every((x) => x.gun >= 1), 'en erken yarın');
  }
  const sayfa = T.takvimSayfaHtml(bl);
  assert.equal((sayfa.match(/class="g-svg g-zaman"/g) || []).length, 3);
  assert.equal((sayfa.match(/data-oran/g) || []).length, 3);
  assert.match(coz(sayfa), /XL'den L'e karında 10,5 cm kaldı/);
  assert.match(coz(sayfa), /Olası aralık/);
  const kelime = kelimeSay(sayfa.replace(/<svg[^]*?<\/svg>/g, ' ')) + kelimeSay(svgMetni(sayfa));
  assert.ok(kelime <= 150, `alt sayfa ${kelime} kelime`);
  assert.doesNotMatch(coz(sayfa), /·/);
  for (const b of E.takvimBloklari(kur({ olcumler: [[0, 0]] }))) if (b.tk?.durum === 'tamam') assert.match(T.oranMetni(b.tk), /^Genel oran \d+,\d cm\/kg$/);
});

test('kutlama köprüsü (gecisKontrol): "Bir beden küçüldün!" tek ikincil satır ≤ 60, kart satırıyla aynı cm', () => {
  const s = kur();
  const t = E.tumTablolar(s).find((x) => x.id === 'hm-e-ust');
  const r = E.oner(t, s);
  store.guncelle((d) => { d.beden = { ...(d.beden || {}), gecis: { 'hm-e-ust': r.i + 1 }, gecisSurum: E.GECIS_SURUM }; });
  acilan = '';
  const inenler = E.gecisKontrol();
  assert.equal(inenler[0].marka, 'H&M');
  assert.equal(inenler[0].sonra, 'XL');
  assert.match(acilan, /Bir beden küçüldün!/);
  const ikincil = [...acilan.matchAll(/<p class="ikincil"[^>]*>([^]*?)<\/p>/g)].map((m) => coz(m[1]));
  assert.equal(ikincil.length, 1, 'tek ikincil satır');
  assert.equal(ikincil[0], "Sonraki beden: L'e karında 10,5 cm kaldı");
  assert.ok(ikincil[0].length <= 60);
  const kart = T.kartSatiriMetni(hepsi(store.get()).find(([x]) => x.id === 'hm-e-ust')[2]);
  assert.equal(sayiAl(kart), sayiAl(ikincil[0]), 'kart ve kutlama aynı cm');
  // Bir alt beden yoksa (ya da sınırdaysa) köprü yerine kısa kutlama metni (≤ 60)
  assert.ok(E.KUTLAMA_METNI.length <= 60);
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
    assert.ok(yazilar.some((y) => y.yazi === 'L'), 'ilk geçiş etiketi hep var');
    for (const y of yazilar) assert.ok(y.sol >= -0.5 && y.sag <= W + 0.5, `${W}: ${y.yazi} kesik`);
    for (const satir of ['14', '56']) {
      const l = yazilar.filter((y) => y.y === satir).sort((a, b) => a.sol - b.sol);
      for (let i = 1; i < l.length; i++) assert.ok(l[i].sol >= l[i - 1].sag, `${W}: ${l[i - 1].yazi} / ${l[i].yazi} biniyor`);
    }
    const bantlar = [...h.matchAll(/<rect class="g-koridor" x="([\d.]+)" y="\d+" width="([\d.]+)"/g)].map((m) => +m[1] + +m[2]);
    assert.ok(Math.abs(bantlar[1] - (W - 4)) < 0.2, `${W}: bant sonu ${bantlar[1]}`);
  }
  assert.doesNotMatch(zamanSeridi({ simdiki: 'L', gecisler: [] }), /NaN/);
});
