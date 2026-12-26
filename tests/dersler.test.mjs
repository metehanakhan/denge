// Koç paketi 3 (docs/besin/KOC_PAKETI.md §3, §5.4; IS_SIRASI Sıra 7): 15 mutfak dersi, bilgi kutusu, tarif/besin eşlemesi,
// gununDersi(). Sayılar foods.js'ten hesaplanır: metindeki her sayı dersin `veri`sinden gelir; besin verisi değişince metin değişir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const D = await import('../js/dersler.js');
const { FOODS } = await import('../js/foods.js');
const T = await import('../js/tarifler.js');
const { sayi, ondalik } = await import('../js/ui.js');
const { UYKU_BANDI } = await import('../js/saglik.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const by = new Map(FOODS.map((f) => [f.id, f]));
const SAYI = /\d+(?:[.,]\d+)*/g;

// Belgedeki §3 tablosu (KOC_PAKETI.md). Uygulama hesapladığını gösterir; fark ±%5 ya da ±2 birimi geçmez.
const BELGE = {
  1: { ykKcal: 119, fark: 108 },
  2: { patlicanKizartma: 261, patlicanKozlenmis: 53, patatesKizartma: 374, patatesHaslanmis: 131 },
  3: { kupKcal: 11, gunluk: 130, yil: 47000 }, // küp şeker 2,8 g (6 Aralık birleşme kararı; Bugün sayacıyla aynı)
  4: { tavukP: 31, suzmeP: 15, yumurtaP: 13, mercimekP: 17, mercimekL: 15 },
  5: { beyazK: 71, tamK: 83, lifKat: 3, bulgurKat: 7 },
  6: { tuzNa: 2000, peynirNa: 612, zeytinNa: 656, simitNa: 570 },
  7: { kola: 139, ayran: 72, soda: 0 },
  8: { doner: 770, iskender: 795, evDurum: 383, cigDurum: 418, cigPorsiyon: 240 },
  9: { dukkan: [280, 300], ev: [280, 303] },
  // Her değer ayrı satırda: gizlilik denetiminin ikili kontrolü aynı satırdaki iki kalori değerini ölçü sanıyordu
  10: {
    sutlac: 158,
    sutlacKlasik: 241,
    kabak: 87,
    kabakKlasik: 188,
  },
  11: { gunluk: 25 },
};
const yakin = (a, b) => Math.abs(a - b) <= 2 || Math.abs(a - b) / Math.abs(b) <= 0.05;

test('15 ders: başlık, 1–2 kısa cümle, tek "bugün dene" cümlesi; sıra numaraları 1–15', () => {
  for (const kayit of [false, true]) {
    const l = D.dersler({ kayit });
    assert.equal(l.length, 15);
    assert.equal(D.DERS_SAYISI, 15);
    assert.deepEqual(l.map((d) => d.no), Array.from({ length: 15 }, (_, i) => i + 1));
    assert.equal(new Set(l.map((d) => d.id)).size, 15, 'kimlikler tekil');
    for (const d of l) {
      assert.ok(d.baslik && d.baslik.length <= 24, `${d.no} başlık`);
      const cumle = d.metin.split(/(?<=[.!?])\s+/).filter(Boolean);
      assert.ok(cumle.length >= 1 && cumle.length <= 2, `${d.no}: ${cumle.length} cümle`);
      assert.ok(d.metin.length <= 180, `${d.no} metin ${d.metin.length} karakter`);
      assert.ok(/^[^.!?]+[.!?]$/.test(d.dene) && d.dene.length <= 50, `${d.no} "bugün dene" tek kısa cümle: ${d.dene}`);
      assert.ok(!/undefined|NaN|null/.test(d.metin + d.dene), `${d.no} boş değer`);
    }
  }
});

test('elle yazılmış sayı yok: metindeki her sayı dersin veri nesnesinden (hesaplanan) gelir', () => {
  for (const kayit of [false, true]) {
    for (const d of D.dersler({ kayit })) {
      const izinli = new Set();
      for (const v of Object.values(d.veri)) {
        if (typeof v === 'number') { izinli.add(sayi(v)); izinli.add(ondalik(v)); izinli.add(String(v)); }
        else for (const m of String(v).match(SAYI) || []) izinli.add(m);
      }
      for (const m of (d.metin + ' ' + d.dene).match(SAYI) || []) assert.ok(izinli.has(m), `ders ${d.no}: "${m}" veri'de yok (${d.metin})`);
    }
  }
  // Kaynakta: metin şablonlarında ${...} dışında rakam yok
  const kaynak = oku('js/dersler.js');
  const sablonlar = [...kaynak.matchAll(/(?:metin|dene|ilk|ikinci)\s*[:=]\s*(?:kayit\s*\?\s*)?([`'][^\n]*)/g)].map((m) => m[1]);
  assert.ok(sablonlar.length >= 15, 'şablonlar bulundu');
  for (const s of sablonlar) assert.ok(!/\d/.test(s.replace(/\$\{[^}]*\}/g, '')), `şablonda elle sayı: ${s.slice(0, 80)}`);
});

test('besin verisi değişince ders metni değişir (sayılar foods.js\'ten hesaplanıyor)', () => {
  const once = new Map([...Array(15)].map((_, i) => [i + 1, D.dersHesapla(i + 1, { kayit: false }).metin]));
  const yedek = FOODS.map((f) => ({ k: f.k, p: f.p, l: f.l, s: f.s }));
  try {
    for (const f of FOODS) { f.k *= 1.37; f.p *= 1.37; f.l = (f.l || 0) * 1.37; f.s = (f.s || 0) * 1.37; }
    // Ders 10 yalnız tarif değerlerini (tarifler.js, ilk erişimde hesaplanır) kullanır; 13–15 besin verisi kullanmaz.
    for (const no of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]) assert.notEqual(D.dersHesapla(no, { kayit: false }).metin, once.get(no), `ders ${no} besin verisine bağlı değil`);
  } finally {
    FOODS.forEach((f, i) => Object.assign(f, yedek[i]));
  }
  assert.equal(D.dersHesapla(7, { kayit: false }).metin, once.get(7), 'veri geri yüklendi');
});

test('değerler foods.js ve tariflerden: bağımsız yeniden hesap ve belgedeki tabloyla ±%5 / ±2', () => {
  const g = (id, re) => by.get(id).por.find(([a]) => re.test(a))[1];
  const v = (id, gram, alan = 'k') => (by.get(id)[alan] * gram) / 100;
  const d = Object.fromEntries(D.dersler({ kayit: false }).map((x) => [x.no, x.veri]));
  // Bağımsız yeniden hesap (dersler.js'e bakmadan, doğrudan FOODS ve tarif kütüphanesi)
  assert.equal(d[1].ykKcal, v('zeytinyagi', g('zeytinyagi', /yemek kaşığı/)));
  const sarma = T.tarifBul('zeytinyagli-sarma-hafif');
  assert.equal(d[1].fark, sarma.hafif.klasikDeger.k - sarma.deger.k);
  assert.equal(d[2].patlicanKizartma, v('patlican-kizartmasi', g('patlican-kizartmasi', /^1 porsiyon/)));
  assert.equal(d[2].patatesKizartma, v('patates-kizartmasi', g('patates-kizartmasi', /orta/)));
  assert.equal(d[3].kupKcal, v('seker', g('seker', /küp/)));
  assert.equal(d[4].tavukP, by.get('tavuk-gogsu-izgara').p);
  assert.equal(d[4].mercimekL, v('mercimek-haslanmis', g('mercimek-haslanmis', /su bardağı/), 'l'));
  assert.equal(d[6].tuzNa, v('tuz', 5, 's'));
  assert.equal(d[6].sinir, 2000);
  assert.equal(d[7].kola, v('kola', 330));
  assert.equal(d[7].soda, 0);
  assert.equal(d[8].evDurum, T.tarifBul('ev-tavuk-durum').deger.k);
  assert.equal(d[8].iskender, v('iskender', 350));
  assert.equal(d[9].ev, T.tarifBul('lavas-lahmacun').deger.k);
  assert.equal(d[10].sutlacKlasik, T.tarifBul('firin-sutlac-az-sekerli').hafif.klasikDeger.k);
  // Belgedeki tablo
  for (const [no, alanlar] of Object.entries(BELGE)) {
    for (const [alan, beklenen] of Object.entries(alanlar)) {
      const x = d[no][alan];
      assert.equal(typeof x, 'number', `ders ${no} ${alan}`);
      if (Array.isArray(beklenen)) assert.ok(x >= beklenen[0] - 2 && x <= beklenen[1] + 2, `ders ${no} ${alan}: ${x} ∉ ${beklenen}`);
      else assert.ok(yakin(x, beklenen), `ders ${no} ${alan}: hesaplanan ${x}, belge ${beklenen}`);
    }
  }
});

test('ders 13–15 uygulamanın kurallarına bağlı: uyku bandı, trend, kuvvet programı', async () => {
  const uyku = D.ders(13, { kayit: false });
  assert.deepEqual([uyku.veri.alt, uyku.veri.ust], [UYKU_BANDI.alt, UYKU_BANDI.ust]);
  const ekran = oku('js/uykuEkran.js');
  assert.ok(ekran.includes('u.saat < UYKU_BANDI.alt') && ekran.includes('u.saat > UYKU_BANDI.ust') && ekran.includes('hedef: { y: UYKU_BANDI.alt'), 'Uyku ekranının sınırları aynı kaynaktan');
  const { trend } = await import('../js/calc.js');
  const t = trend([{ t: '2026-03-01', kg: 90 }, { t: '2026-03-02', kg: 91 }]);
  assert.equal(D.ders(14, { kayit: false }).veri.cizgi, Math.round((t[1].trend - t[0].trend) * 10) / 10);
  const { kuvvetSeyri, HAFTALAR_K } = await import('../js/antrenman.js');
  const k = D.ders(15, { kayit: false }).veri;
  assert.deepEqual([k.hafta, k.ilkHafta, k.ilkGun, k.sonraGun], [HAFTALAR_K.length, kuvvetSeyri()[0].son, kuvvetSeyri()[0].gun, kuvvetSeyri()[1].gun]);
});

test('gununDersi: 30 günün her günü bir ders; 15 ders iki tur, her biri iki kez; tartı 1. gün, kas 15. gün', () => {
  const gunler = Array.from({ length: 30 }, (_, i) => D.gununDersi(i + 1, { kayit: false }));
  assert.ok(gunler.every((d) => d && d.no >= 1 && d.no <= 15), 'her gün bir ders');
  const sayac = new Map();
  for (const d of gunler) sayac.set(d.no, (sayac.get(d.no) || 0) + 1);
  assert.equal(sayac.size, 15, '15 dersin hepsi');
  assert.ok([...sayac.values()].every((n) => n === 2), 'her ders iki kez');
  assert.deepEqual([...D.GUN_SIRASI].sort((a, b) => a - b), Array.from({ length: 15 }, (_, i) => i + 1));
  assert.equal(gunler[0].id, 'tarti');
  assert.equal(gunler[14].id, 'kas');
  for (let i = 0; i < 15; i++) assert.equal(gunler[i].no, gunler[i + 15].no, `${i + 1}. ve ${i + 16}. gün aynı ders`);
  for (let i = 1; i < 30; i++) assert.notEqual(gunler[i].no, gunler[i - 1].no, 'art arda aynı ders yok');
  assert.equal(D.gununDersi(31).no, D.gununDersi(1).no, '30. günden sonra döngü sürer');
  for (const x of [0, -1, NaN, null, undefined, 'abc']) assert.equal(D.gununDersi(x), null, `${x} geçersiz`);
  assert.equal(D.gununDersi(15, { kayit: true }).metin, D.ders(15, { kayit: true }).metin, 'kayıt modu metni');
});

test('eşleme: tarif ve besin kimlikleri geçerli, dersler 1–15; belgedeki örnekler doğru derste', () => {
  const tarifIdleri = new Set(T.tarifler().map((t) => t.id));
  for (const [id, no] of Object.entries(D.TARIF_DERS)) {
    assert.ok(tarifIdleri.has(id), `tarif ${id} yok`);
    assert.ok(Number.isInteger(no) && no >= 1 && no <= 15, `${id} → ${no}`);
  }
  for (const [id, no] of Object.entries(D.BESIN_DERS)) {
    assert.ok(by.has(id), `besin ${id} yok`);
    assert.ok(no >= 1 && no <= 15);
  }
  for (const [kat, no] of Object.entries(D.KATEGORI_DERS)) assert.ok(FOODS.some((f) => f.kat === kat) && no >= 1 && no <= 15, kat);
  // 19 hafif tarifin hepsi bir derse bağlı
  for (const t of T.tarifler().filter((x) => x.hafif)) assert.ok(D.tarifDersi(t.id), `${t.id} derssiz`);
  // Görevdeki örnekler
  assert.equal(D.tarifDersi('lavas-lahmacun'), 9);
  for (const id of ['cig-kofte-ev', 'ev-tavuk-durum']) assert.equal(D.tarifDersi(id), 8);
  for (const id of ['firin-sutlac-az-sekerli', 'kabak-tatlisi-az-sekerli', 'firin-elma']) assert.equal(D.tarifDersi(id), 10);
  for (const id of ['firin-borek-ispanak', 'zeytinyagli-sarma-hafif']) assert.equal(D.tarifDersi(id), 1);
  for (const id of ['imam-bayildi-firin', 'musakka-firin', 'izmir-kofte-firin']) assert.equal(D.tarifDersi(id), 2);
  assert.equal(D.besinDersi(by.get('cay-sekerli')), 3);
  assert.equal(D.besinDersi(by.get('kola')), 7);
  assert.equal(D.besinDersi(by.get('ayran')), 7);
  assert.equal(D.besinDersi(by.get('lahmacun')), 9);
  for (const id of ['doner-et', 'durum-doner-et', 'iskender', 'cig-kofte', 'cig-kofte-durum']) assert.equal(D.besinDersi(by.get(id)), 8, id);
  assert.equal(D.besinDersi(by.get('baklava')), 10);
  for (const f of FOODS.filter((x) => x.kat === 'İçecekler')) assert.ok([3, 7].includes(D.besinDersi(f)), `${f.id} içecek dersi`);
  assert.equal(D.besinDersi(by.get('mercimek-corbasi')), null, 'eşlenmeyen besinde kutu yok');
  assert.equal(D.besinDersi({ id: 'ozel-x', ad: 'Benim yemeğim' }), null);
  assert.equal(D.tarifDersi('yok-boyle-tarif'), null);
});

test('bilgi kutusu: başlık, metin, "Bugün dene"; eşlenmeyende boş; kaçış', () => {
  const h = D.tarifDersKutusu('lavas-lahmacun', { kayit: false });
  assert.match(h, /data-ders="9"/);
  assert.match(h, /class="oneri ders-kutu"/);
  assert.match(h, /<b>Lahmacun adedi<\/b>/);
  assert.match(h, /Bugün dene:<\/span> Bir lahmacun ve bir kase cacık dene\./);
  assert.equal((h.match(/data-ders=/g) || []).length, 1, 'tek kutu');
  assert.equal(D.tarifDersKutusu('menemen'), '');
  assert.match(D.besinDersKutusu(by.get('kola'), { kayit: false }), /data-ders="7"/);
  assert.equal(D.dersKutusu(null), '');
  assert.match(h, /846 kcal/, 'sayı ile birim arasında bölünmez boşluk');
  assert.ok(!/\d kcal/.test(D.tarifDersKutusu('firin-sutlac-az-sekerli', { kayit: false })), 'tatlı kutusunda "241 kcal" bölünmez');
  assert.match(D.dersKutusu({ no: 1, baslik: '<x>', metin: 'a&b', dene: 'c.' }), /&lt;x&gt;.*a&amp;b/s);
});

test('ekran bağlantısı: tarif kartında en çok bir kutu; liste ve haftalık menüde kutu yok; porsiyon sayfası tembel yükler', () => {
  const h = oku('js/haftalikEkran.js');
  const islev = (ad) => { const i = h.indexOf(`export function ${ad}(`); const j = h.indexOf('\nexport function ', i + 10); return h.slice(i, j < 0 ? undefined : j); };
  assert.equal((islev('tarifDetayAc').match(/tarifDersKutusu\(/g) || []).length, 1, 'tarif kartında bir kutu');
  for (const ad of ['kutuphaneAc', 'haftalikMenuAc']) assert.ok(!/DersKutusu|dersKutusu|gununDersi/.test(islev(ad)), `${ad}: kutu yok (kalabalık olmasın)`);
  const y = oku('js/yemekSec.js');
  assert.ok(!/^import .*dersler/m.test(y), 'yemekSec statik içe aktarmaz (ilk yükleme sınırı)');
  assert.match(y, /import\('\.\/dersler\.js'\)/);
  assert.ok(oku('sw.js').includes("'./js/dersler.js'"), 'çevrimdışı önbellekte');
  // Sekme ana ekranlarında kutu yok (K8)
  for (const f of ['js/views/bugun.js', 'js/views/ogunler.js', 'js/views/vucut.js', 'js/views/ilerleme.js', 'js/views/daha.js']) assert.ok(!/dersler\.js|ders-kutu/.test(oku(f)), `${f}`);
  // §5.4: dersler hikâye kartı olarak yapılmaz
  assert.ok(!/dersler\.js/.test(oku('js/hikayeler.js')) && !/dersler\.js/.test(oku('js/hikaye.js')));
});

test('kayıt modu (hamilelik / emzirme): kilo verme, açık, hız, oruç ya da kilo hedefi dili yok', async () => {
  // Sıra 0'ın kalıpları main'de tools/hamile-yasak.mjs; bu dalda yoksa aynı kalıpların özü
  let tara;
  if (existsSync(new URL('../tools/hamile-yasak.mjs', import.meta.url))) tara = (await import('../tools/hamile-yasak.mjs')).tara;
  else {
    const YASAK = [/\baçı(k|ğ)(ı|ın|la|ta|tan)?\b/i, /kcal kaldı|kalan (kalori|bütçe)/i, /\baş(ma|madın|tın|ıl|arsan)\b/i, /hedef kilo|hedefe (yolculuk|yaklaş|var)|hedef [\d,]+ ?kg/i,
      /haftada\s*[~≈]?\s*[\d,.]+\s*kg|kilo verirsin|kg verirsin|kilo verdirir/i, /\bhız(ın|ı|ını|lı kayıp)?\b|\btempo(yla)?\b/i, /\bbütçe(n|ni|nin|si|sine)?\b/i, /hedef[^.\n]{0,24}kcal|kcal[^.\n]{0,12}\bhedef/i];
    tara = (m) => YASAK.filter((r) => r.test(m)).map((r) => ({ ad: String(r) }));
  }
  const EK = /oruç|ramazan|kilo ver|kilo hedef|hedef kilo|zayıfla|diyet yap|kalori açığı|kas kaybı/i;
  for (const d of D.dersler({ kayit: true })) {
    const m = `${d.baslik}\n${d.metin}\n${d.dene}`;
    assert.deepEqual(tara(m), [], `ders ${d.no}: ${m}`);
    assert.ok(!EK.test(m), `ders ${d.no} kayıt modunda: ${m}`);
  }
  assert.match(D.ders(14, { kayit: true }).metin, /doktor/);
  assert.match(D.ders(15, { kayit: true }).metin + D.ders(15, { kayit: true }).dene, /doktor/);
  assert.ok(!/kuvvet setini|lahmacun ve bir kase/i.test(D.ders(15, { kayit: true }).dene + D.ders(9, { kayit: true }).dene), 'yönlendiren "bugün dene" nötr');
  // Kayıt modu profilden okunur (calc.js kayitModu ile aynı koşul)
  assert.equal(D.kayitProfili({ saglik: { hamile: true } }), true);
  assert.equal(D.kayitProfili({ saglik: {} }), false);
  // Normal modda da oruç dili yok
  for (const d of D.dersler({ kayit: false })) assert.ok(!/oruç|ramazan/i.test(d.metin + d.dene), `ders ${d.no}`);
});
