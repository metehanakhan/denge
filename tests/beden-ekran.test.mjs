// Beden asistanı ekranları, davranış testleri (denetim 7 ve çapraz incelemesi): asistan içeriği, Bedenim kartı,
// Mağazadayım, güven çipi + (?) hikâyesi, geçiş kontrolü. Profiller yapaydır; kimsenin gerçek ölçüsü değildir.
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
const M = await import('../js/bedenimEkran.js');
const UE = await import('../js/bedenUrunEkran.js');
const { liste } = await import('../js/hikayeCizim.js');
const { TABLOLAR } = await import('../js/beden-tablolari.js');

// olcu: tek ölçü kaydı; gun: kaç gün önce
// tahminsiz: yaşı eksik profil (boy ve kilodan tahmin yapılamaz)
function kur(olcu, { gun = 0, beden, tahminsiz = false } = {}) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 176, kilo: 118, hedefKilo: 95 });
    s.olcum = [{ t: gunEkle(anahtar(), -gun), ...olcu }];
    if (beden) s.beden = beden;
    if (tahminsiz) s.profil.yas = null;
  });
  return store.get();
}
const YENI = { bel: 124, boyun: 42 }; // yalnız doğal bel ve boyun
const say = (html, alt) => html.split(alt).length - 1;
const gorunurMetin = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('asistan, yeni kullanıcı jean: tek çağrı ("Önce pantolon belini ölç"), tablo ve "Yok" yok, ikinci "Şimdi ölç" yok', () => {
  const s = kur(YENI, { gun: 45, tahminsiz: true }); // eski ölçü: yaş kartı da gizlenmeli
  for (const tur of ['jean', 'pantolon']) {
    const h = E.asistanHtml(s, tur);
    assert.equal(say(h, 'data-pantolon-cagri'), 1, `${tur}: tek çağrı`);
    assert.match(h, /Önce pantolon belini ölç/);
    assert.doesNotMatch(h, />Yok</, `${tur}: "Yok" yazmaz`);
    assert.doesNotMatch(h, /sığmıyor|Bu markada bu ürün için bedenin yok/);
    assert.doesNotMatch(h, /Önce ölçülerini güncelle/, `${tur}: ölçü yaşı kartı gizli`);
    assert.doesNotMatch(h, /Şimdi ölç/, `${tur}: aynı hedefe ikinci düğme yok`);
    assert.doesNotMatch(h, /class="beden-tablo"/, `${tur}: tablo yok`);
  }
  assert.doesNotMatch(E.asistanHtml(s, 'ust'), /data-pantolon-cagri/);
  // Boy, kilo ve yaş tamsa ölçüm beklenmez: tahminle bedeni yazar
  const t = E.asistanHtml(kur(YENI), 'jean');
  assert.doesNotMatch(t, /data-pantolon-cagri/);
  assert.match(t, /class="beden-tablo"/);
});

test('asistan, bel ve kalça var, pantolon beli yok: kalça tabloları (Nike, Adidas) önerir, öbürleri gösterilmez', () => {
  const s = kur({ ...YENI, kalca: 124 }, { tahminsiz: true });
  const h = E.asistanHtml(s, 'pantolon');
  assert.equal(say(h, 'data-pantolon-cagri'), 1);
  assert.match(h, /data-marka-ac="Nike"/);
  assert.match(h, /data-marka-ac="Adidas"/);
  assert.doesNotMatch(h, /data-marka-ac="LC Waikiki"/, 'pantolon beli isteyen tablo satırı yok');
  assert.doesNotMatch(h, />Yok</);
  assert.doesNotMatch(h.slice(h.indexOf('class="beden-tablo"')), /—<\/b>/, 'tabloda boş satır yok');
  // Koordinatör kararları 9: kalçadan öneren kartta tek ikincil satır + "Pantolon belini ölç" bağlantısı
  assert.ok(E.KALCAYA_GORE.length <= 60);
  for (const id of ['nike-e-pantolon', 'adidas-e-pantolon']) {
    const t = E.tumTablolar(s).find((x) => x.id === id);
    const k = E.kartHtml(t, s);
    assert.equal(say(k, E.KALCAYA_GORE), 1, `${id}: "kalçana göre" satırı`);
    assert.match(k, /data-kalcaya-gore>[^<]+<button type="button" class="metin-dugme" data-olcu-al="pantolonBel">Pantolon belini ölç<\/button>/);
    assert.doesNotMatch(k, /beden-dev yok/);
  }
  // Öbür pantolon ve jean tabloları sonuç yerine "Pantolon belini ölç" der, hiçbiri "yok" demez
  for (const t of E.tumTablolar(s).filter((x) => x.cins === 'e' && ['pantolon', 'jean'].includes(x.tur) && !['adidas-e-pantolon', 'hummel-e-pantolon', 'nb-e-pantolon', 'nike-e-pantolon', 'ua-e-pantolon', 'wrangler-e-jean'].includes(x.id))) {
    const r = E.oner(t, s);
    assert.deepEqual([r.durum, r.eksik], ['olcuYok', ['pantolonBel']], t.id);
  }
  assert.match(E.asistanHtml(s, 'jean'), /data-pantolon-cagri/);
  // Pantolon beli girilince satır kalkar
  const s2 = kur({ ...YENI, kalca: 124, pantolonBel: 110 });
  assert.doesNotMatch(E.kartHtml(E.tumTablolar(s2).find((x) => x.id === 'nike-e-pantolon'), s2), /data-kalcaya-gore/);
});

test('asistan, pantolon beli girilince çağrı kalkar, kartlar ve tablo gelir; "W42\'ye" yönelme eki', () => {
  const s = kur({ gogus: 110, karin: 123, kalca: 124, pantolonBel: 111, icBacak: 84 });
  const h = E.asistanHtml(s, 'jean', 'Mavi');
  assert.doesNotMatch(h, /data-pantolon-cagri/);
  assert.match(h, /class="beden-tablo"/);
  // F5 tek kaynak: kalan cm, alt bedenin üst sınırı − 0,5 cm payıyla (takvimle aynı kural; önceden 2,5 cm)
  assert.match(h, /W42(&#39;|')ye pantolon beli 3 cm/);
});

test('Y-19: kartın meta satırında yalnız güven çipi ve (?); kaynak, tarih, not ve "Tabloyu düzelt" (?) hikâyesinde', () => {
  const s = kur({ gogus: 110, bel: 118 });
  const t = E.tumTablolar(s).find((x) => x.id === 'hm-e-ust');
  const meta = E.kartHtml(t, s).match(/<p class="beden-meta">[\s\S]*?<\/p>/)[0];
  assert.match(meta, /<span class="rozet (uyari|notr|guven-yuksek)">(Düşük|Orta|Yüksek) güven<\/span>/);
  assert.match(meta, /<button type="button" class="soru" data-beden-kaynak="hm-e-ust"/);
  assert.doesNotMatch(meta, /Tabloyu düzelt|looksize|kaynak<|Kas|Üçüncü taraf/);
  assert.ok(gorunurMetin(meta).trim().split(' ').length <= 3, 'meta satırı en çok 3 kelime');
  let duzeltildi = false;
  const kartlar = E.kaynakKartlari(t, E.oner(t, s), 3, () => { duzeltildi = true; }, liste);
  assert.equal(kartlar.length, 3);
  // 23 Aralık 2026: H&M erkek üst resmî sayfadan yeniden okundu
  assert.match(kartlar[1].kucuk, /^hm\.com, \d+ [A-ZÇĞİÖŞÜ][a-zçğıöşü]+/);
  assert.match(kartlar[1].metin, /H&M erkek resmî tablosu/);
  assert.equal(t.dogrulandi, true);
  assert.equal(kartlar[1].eylem.ad, 'Kaynağı aç');
  assert.equal(kartlar.at(-1).eylem.ad, 'Tabloyu düzelt');
  kartlar.at(-1).eylem.calistir();
  assert.ok(duzeltildi, '"Tabloyu düzelt" tablo düzenleyiciyi açar');
});

test('çapraz inceleme 8: iç belge yolu (docs/…) kullanıcıya görünmez, "Kiloa beden rehberi" yazar', () => {
  const s = kur({ pantolonBel: 104 });
  for (const t of TABLOLAR.filter((x) => /^docs\//.test(x.kaynak || ''))) {
    assert.equal(E.kaynakAdi(t), 'Kiloa beden rehberi', t.id);
    const k = E.kaynakKartlari(t, E.oner(t, s), 3, () => {}, liste);
    assert.doesNotMatch(JSON.stringify(k.map(({ eylem, ...x }) => x)), /docs\/|\.md|PANTOLON_REHBERI/, t.id);
    assert.ok(!k.some((x) => x.eylem?.ad === 'Kaynağı aç'), `${t.id}: açılacak bağlantı yok`);
  }
  assert.ok(TABLOLAR.some((x) => /^docs\//.test(x.kaynak || '')), 'denenecek tablo var');
  assert.equal(E.kaynakAdi({ kaynak: 'https://www.nike.com/size-fit' }), 'nike.com');
  assert.equal(E.kaynakAdi({ kaynak: 'Kendi tablon', ozel: true }), 'Kendi tablon');
});

test('Bedenim: tek büyük beden, markalar, girişler; tahminde ölçüm beklemez, ölçüsüz ve tahminsizse ölçüm düğmesi', () => {
  const s = kur({ gogus: 120, bel: 124 });
  for (const tur of ['ust', 'pantolon', 'jean', 'gomlek', 'dis', 'takim']) {
    const h = M.bedenimHtml(s, { tur });
    assert.doesNotMatch(h, /undefined|NaN/, tur);
    assert.equal(say(h, 'class="bdn-soz'), 1, `${tur}: tek büyük söz`);
    const b = E.bedenim(tur, s);
    assert.ok(h.includes(`<b data-birimsiz="beden harfi">${b.genel.beden}</b>`), `${tur}: söz hesabın bedeni`);
    for (const k of ['data-bd-urun', 'data-bd-magaza', 'data-bedenimi-bul', 'data-bd-sor', 'data-bd-olculer', 'data-beden-ac']) assert.ok(h.includes(k), `${tur}: ${k}`);
  }
  assert.doesNotMatch(M.bedenimHtml(s, {}), /data-bd-tur="elbise"/, 'erkekte elbise yok');
  const bos = M.bedenimHtml(kur({}, { tahminsiz: true }), {});
  assert.match(bos, /data-bd-olc="gogus"/);
  assert.doesNotMatch(bos, /class="bdn-soz/);
});

test('bütün ekranlar aynı bedeni söyler: Bedenim, marka ayrıntısı, ürüne bak, Mağazadayım', () => {
  const s = kur({ gogus: 112, karin: 104, pantolonBel: 104, kalca: 110 });
  for (const m of E.bedenim('ust', s).satirlar.filter((x) => !x.yok)) {
    assert.equal(E.oner(m.t, s).beden, m.r.beden, m.marka);
    assert.ok(UE.hizliHtml(s, { tip: 'ust', marka: m.marka }).includes(`<b data-birimsiz="beden harfi">${m.beden}</b>`), m.marka);
  }
  const nike = E.bedenim('ust', s).satirlar.find((x) => x.marka === 'Nike');
  assert.match(E.magazaIcerik(s), new RegExp(`Nike</h3>[^]*?<span>Üst</span><b>${nike.beden}</b>`));
});

test('Mağazadayım: tahminle bütün türler dolu; ölçü ve tahmin yoksa tek ölçüm düğmesi', () => {
  const h = E.magazaIcerik(kur({ gogus: 112, bel: 104 }));
  for (const t of ['Üst', 'Gömlek', 'Pantolon', 'Jean']) assert.ok(h.includes(`<span>${t}</span>`), t);
  assert.ok(say(h, 'class="magaza-marka') >= 6, 'favoriler altı markaya tamamlanır');
  assert.match(E.magazaIcerik(kur({}, { tahminsiz: true })), /class="mg-bos"[^]*data-olcu-al="gogus"/);
});

test('çapraz inceleme 2: doğal belle kaydedilmiş eski geçiş + pantolon beli girişi → kutlama, sayaç ve rozet yok', async () => {
  // Eski sürüm LC Waikiki pantolonu doğal belle (124) 5XL (62) olarak kaydetmişti
  kur({ gogus: 120, bel: 124, kalca: 112, pantolonBel: 111 }, { beden: { gecis: { 'lcw-e-pantolon': 8, 'koton-e-pantolon': 9, 'zara-e-ust': 3 } } });
  assert.deepEqual(E.gecisHesapla().inenler, [], 'göç: alt giyim kaydı kaynağı belirsiz, kutlama yok');
  assert.deepEqual(E.gecisKontrol(), []);
  const b = store.get().beden;
  assert.equal(b.kucultme || 0, 0, 'sayaç artmaz');
  const { rozetDurumu, rozetKontrol } = await import('../js/rozet.js');
  assert.equal(rozetDurumu().find((r) => r.id === 'beden-1').kazanildi, false, '"Bir beden küçüldün" rozeti yok');
  assert.ok(!rozetKontrol().some((r) => r.id === 'beden-1'), 'rozet kaydedilmez');
  assert.equal(store.get().rozetler?.['beden-1'], undefined);
  assert.equal(b.gecisSurum, E.GECIS_SURUM);
  assert.equal(b.gecis['lcw-e-pantolon'], 5, 'pantolon beliyle yeniden kaydedildi: XXL (56) (resmî LCW bel 112 nominal, 108–116)');
  assert.equal(b.gecis['zara-e-ust'], 3, 'üst giyim kaydı göçte silinmez');
  assert.equal(b.gecis['koton-e-pantolon'], undefined, 'eski alt giyim kaydı silinir');
  // Göçten sonra gerçek küçülme yine kutlanır (saf hesapla denenir; pencere açılmaz)
  store.guncelle((s) => { s.olcum.push({ t: gunEkle(anahtar(), 1), pantolonBel: 104 }); });
  const { inenler } = E.gecisHesapla();
  // H&M pantolon tablosu 7 Aralık'ta eklendi (varsayılan favori): göçte kaydedilmişti, o da kutlanır
  assert.deepEqual(inenler.map((x) => `${x.marka} ${x.tur} ${x.once} → ${x.sonra}`), ['H&M pantolon XXL → XL', 'LC Waikiki pantolon XXL (56) → XL (54)']);
  // Pantolon beli hiç yokken alt giyim kaydı yazılmaz
  kur({ gogus: 120, bel: 124 }, { beden: { gecisSurum: 2, gecis: {} } });
  assert.equal(E.gecisHesapla().gecis['lcw-e-pantolon'], undefined);
});
