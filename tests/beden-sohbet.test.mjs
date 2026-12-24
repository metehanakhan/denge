// Beden asistanı sohbeti (docs/tasarim/BEDEN_SOHBET.md): sadeleştirme, varlıklar, niyet tanıma (yazım hatalı, eksiz,
// kısaltmalı), takip soruları ve bağlam, cevabın motorla aynı bedeni vermesi, kayıtlar (geri bildirim, tercih, favori),
// geçmiş sınırı, hamilelik ve anlama oranı (tests/veri/beden-sohbet-sorular.json, hedef ≥ %90).
// Profiller yalnız tools/profiller.mjs'teki yapay değerlerden kurulur; kimsenin gerçek ölçüsü değildir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const S = await import('../js/bedenSohbet.js');
const E = await import('../js/bedenEkran.js');
const { TABLOLAR } = await import('../js/beden-tablolari.js');
const P = await import('../tools/profiller.mjs');
const { tara } = await import('../tools/hamile-yasak.mjs');

const MARKALAR = [...new Set(TABLOLAR.map((t) => t.marka))];
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };
// Yapay profiller (tools/profiller.mjs): beden-yapay (iki ölçü kaydı, 20 gün arayla), yeni (yalnız boyun ve bel), hamile
function kur(ad = 'beden-yapay', ek = null) {
  store.sifirla();
  store.guncelle((s) => {
    if (ad === 'yeni') { Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: P.YENI_TARTI.at(-1), hedefKilo: 88 }); s.olcum = [{ t: anahtar(), ...P.YENI_OLCU }]; }
    else if (ad === 'hamile') { Object.assign(s.profil, { kurulum: true, kilo: P.HAMILE_TARTI.at(-1), ...P.HAMILE_PROFIL }); s.olcum = []; }
    else if (ad === 'duz') { Object.assign(s.profil, { kurulum: true, ...P.BEDEN_YAPAY_KISI }); s.olcum = [{ t: anahtar(), ...P.BEDEN_DUZ }]; }
    else { Object.assign(s.profil, { kurulum: true, ...P.BEDEN_YAPAY_KISI }); s.olcum = [{ t: gunEkle(anahtar(), -20), ...P.BEDEN_YAPAY, gogus: P.BEDEN_YAPAY.gogus + 3 }, { t: anahtar(), ...P.BEDEN_YAPAY }]; }
    if (ek) ek(s);
  });
  return store.get();
}
// Bir konuşma: sorular sırayla, bağlam taşınır
function konus(sorular, s = store.get()) {
  let b = {};
  return sorular.map((q) => { const c = S.cevapla(q, s, b, SAAT); b = c.baglam; return duzle(c); });
}
// Cevaplarda sayı+birim bölünmez boşlukla, aralık kelime birleştiriciyle bağlı (birimBag); içerik karşılaştırmaları
// düz metinle yapılır, bağların kendisi ayrı testte denetlenir. ham: motorun verdiği metin.
const duz = (m) => String(m).replace(/⁠/g, '').replace(/ /g, ' ');
const duzle = (c) => ({ ...c, ham: c.metin, metin: duz(c.metin), kartlar: c.kartlar.map((k) => ({ ...k, neden: duz(k.neden) })) });
const niyet = (q, b = {}) => S.anla(q, b, MARKALAR).niyet;

test('sadeleştirme: Türkçe harfler gevşek, kesme ve noktalama gider, h&m → hm, ondalık virgül', () => {
  assert.equal(S.sadelestir("ZARA'da Göğsüm 92,5 cm!"), 'zarada gogsum 92.5 cm');
  assert.equal(S.sadelestir('H&M’de İÇ BACAK'), 'hmde ic bacak');
  assert.equal(S.sadelestir('şişkin, çok ığdır'), 'siskin cok igdir');
});

test('kök eşleşmesi: ek toleransı, bir harf hata payı; sözlükteki kelime başka köke kaymaz', () => {
  assert.ok(S.kokEslesir('bedenim', 'beden'));
  assert.ok(S.kokEslesir('kuculurum', 'kucul'));
  assert.ok(S.kokEslesir('pantolnu', 'pantolon') || S.kokEslesir('pantolonu', 'pantolon'));
  assert.ok(S.kokEslesir('mezurm', 'mezura'), 'tek harf eksik');
  assert.ok(!S.kokEslesir('beden', 'neden'), '"beden" "neden" sayılmaz');
  assert.ok(!S.kokEslesir('zarada', 'arada'), '"zarada" "arada" sayılmaz');
  assert.ok(!S.kokEslesir('sa', 'saat'));
});

test('varlıklar: marka (takma ad, ek, yazım hatası), tür, beden harfi, cm, kg, his, kalıp, kumaş, W/L', () => {
  const v = (q) => S.varliklar(q, MARKALAR);
  assert.deepEqual(v("lcw'de pantolon").markalar, ['LC Waikiki']);
  assert.deepEqual(v('h&m jean').markalar, ['H&M']);
  assert.deepEqual(v('hm de').markalar, ['H&M']);
  assert.deepEqual(v('adidsa sweat').markalar, ['Adidas'], 'yer değiştirme hatası');
  assert.deepEqual(v("Zara M ise LCW'de ne").markalar, ['Zara', 'LC Waikiki'], 'metindeki sıra korunur');
  assert.deepEqual(v('kotonda gömlek').markalar, ['Koton']);
  assert.equal(v('kot pantolon').tur, 'jean');
  assert.deepEqual(v('kotonda').markalar, ['Koton']);
  assert.equal(v('kotonda').tur, null, '"koton" jean değil');
  assert.equal(v('eşofman altı').tur, 'pantolon');
  assert.equal(v('tişört').tur, 'ust');
  assert.equal(v('bir üst beden').tur, null, '"bir üst" tür değil');
  assert.deepEqual(v("M mi L mi").bedenler, ['M', 'L']);
  assert.deepEqual(v("xxl'e bakayım").bedenler, ['2XL']);
  assert.equal(v('göğsüm 92 cm').cm, 92);
  assert.equal(v('göğsüm 92').cm, 92, 'bölge sözcüğüyle birimsiz sayı');
  assert.equal(v('göğsüm 92').bolge, 'gogus');
  assert.equal(v('pantolon belim 98').bolge, 'pantolonBel');
  assert.equal(v('100 kiloya inince').kg, 100);
  assert.equal(v('dar geldi').his, 'dar');
  assert.equal(v('bol geldi').his, 'bol');
  assert.equal(v('tam oldu').his, 'tam');
  assert.equal(v('oversize severim').kalip, 'rahat');
  assert.equal(v('slim fit').kalip, 'dar');
  assert.equal(v('kumaş esnek değil').kumas, 'esnekDegil');
  assert.equal(v('likralı').kumas, 'esnek');
  const wl = v('W32 L34 ne demek');
  assert.equal(wl.w, 32);
  assert.equal(wl.l, 34);
});

// Her senaryo için en az üç yazım (hatalı, eksiz, kısaltmalı)
const SENARYO = {
  karsilama: ['profilimde ne var', 'benim hakkımda ne biliyorsun', 'baştan başlayalım'],
  markaBeden: ["Zara'da bedenim ne?", 'zarada beden kac', 'lcw pantolon bedenim', 'adidsa sweat beden'],
  markalar: ['hangi markalarda bedenim var', 'bedenim hangi markada bulunur', 'tum markalarda bedenim'],
  markadaYok: ['Zara’da bedenim yok', 'bu markada bedenimi bulamıyorum', 'mangoda bana beden cikmiyor'],
  arada: ['iki beden arasında kaldım', 'M mi L mi', 'arada kaldim hangisini alayim'],
  geriBildirim: ['aldığım dar geldi', 'zaradan aldim bol geldi', 'L aldım sıktı'],
  standartFark: ['standart bedenim farklı neden', 'boy kiloma göre neden büyük', 'standarttan neden kucuk'],
  takvim: ['ne zaman bir beden küçülürüm', 'ne zaman kuculurum', 'alt bedene ne zaman inerim'],
  olcme: ['nasıl ölçerim', 'göğüs nerden olculur', 'pantolon belimi nasıl ölçeceğim'],
  urun: ['internetten alacağım', 'trendyoldan siparis', 'online alirken beden'],
  tercih: ['rahat kalıp severim', 'dar kalip seviyorum', 'oversize giymeyi severim'],
  hamile: ['hamileyim', 'emziriyorum hangi beden', 'gebelikte beden'],
  yapayZeka: ['yapay zeka mısın', 'yapay zekamısın sen', 'robot musun'],
  komsu: ['bir büyüğü nasıl olur', 'bir kucugunu alsam', 'XL alsam olur mu'],
  markaCevir: ["Zara M ise LCW'de ne", 'hm de L giyiyorum nike da ne olur', 'Koton XL karşılığı Mango’da ne'],
  numara: ['EU 44 kaç', 'M kaç numara', '50 numara hangi beden'],
  mezuraYok: ['mezuram yok', 'mezura olmadan bedenimi bul', 'metrem yok'],
  kiloIleBeden: ['100 kiloya inince bedenim ne olur', '90 kg olursam kaç beden', '95 kiloda zarada ne giyerim'],
};
test('niyet tanıma: her senaryoda en az üç yazım (hatalı, eksiz, kısaltmalı)', () => {
  for (const [n, l] of Object.entries(SENARYO)) {
    assert.ok(l.length >= 3, n);
    for (const q of l) assert.equal(niyet(q), n, `"${q}" → ${n}`);
  }
  // Anlaşılmayan: kibar tek cümle + 3–4 çip
  kur();
  const c = S.cevapla('qwzx plmk', store.get(), {}, SAAT);
  assert.equal(c.niyet, 'anlasilmadi');
  assert.ok(c.ciplar.length >= 3 && c.ciplar.length <= 5);
  assert.ok(c.metin.split(/[.:]/).filter((x) => x.trim()).length <= 2);
});

test('anlama oranı: 150+ yapay soruda doğru niyet ≥ %90 (ana set ve kör set ayrı), her niyete ≥ 3 örnek', async () => {
  const veri = JSON.parse(await readFile(new URL('./veri/beden-sohbet-sorular.json', import.meta.url), 'utf8'));
  const oran = (l) => l.filter(([q, n]) => niyet(q) === n).length / l.length;
  assert.ok(veri.sorular.length >= 150, 'en az 150 soru');
  const ana = oran(veri.sorular), kor = oran(veri.kor), hepsi = oran([...veri.sorular, ...veri.kor]);
  console.log(`  anlama oranı: ana %${(ana * 100).toFixed(1)}, kör %${(kor * 100).toFixed(1)}, toplam %${(hepsi * 100).toFixed(1)}`);
  assert.ok(ana >= 0.9 && kor >= 0.9 && hepsi >= 0.9);
  const sayi = {};
  for (const [, n] of [...veri.sorular, ...veri.kor]) sayi[n] = (sayi[n] || 0) + 1;
  for (const n of S.NIYETLER.filter((x) => !['belirsiz', 'anlasilmadi', 'anlikOlcu'].includes(x) || x === 'anlikOlcu')) assert.ok((sayi[n] || 0) >= 3, `${n}: ${sayi[n] || 0} örnek`);
  assert.ok(S.NIYETLER.length >= 40, `${S.NIYETLER.length} niyet`);
});

test('cevap motorla aynı bedeni verir: marka kartı, takip soruları ve anlık ölçü', () => {
  const s = kur('duz');
  const t = (m, tur) => E.tumTablolar(s).find((x) => x.marka === m && x.tur === tur && x.cins === 'e');
  const [c1, c2, c3] = konus(["Zara'da bedenim ne?", 'peki dış giyimde?', "ya Nike'ta?"]);
  assert.equal(c1.niyet, 'markaBeden');
  assert.equal(c1.kartlar[0].beden, E.oner(t('Zara', 'ust'), s).beden);
  assert.match(c1.metin, new RegExp(E.oner(t('Zara', 'ust'), s).beden));
  assert.equal(c2.kartlar[0].marka, 'Zara', 'takip: marka hatırlandı');
  assert.equal(c2.kartlar[0].tur, 'dis');
  assert.equal(c2.kartlar[0].beden, E.oner(t('Zara', 'dis'), s).beden);
  assert.equal(c3.kartlar[0].marka, 'Nike', 'takip: Nike’ta dış giyim yok, üst');
  assert.equal(c3.kartlar[0].beden, E.oner(t('Nike', 'ust'), s).beden);
  // "bir büyüğü?": önerilen bedenin bir üstü, aralığı tablodan
  const [, k] = konus(["H&M'de bedenim ne", 'bir büyüğü?']);
  const hm = t('H&M', 'ust');
  const r = E.oner(hm, s);
  assert.equal(k.niyet, 'komsu');
  assert.match(k.metin, new RegExp(`H&M'de ${hm.bedenler[r.i + 1].ad},`));
  // Anlık ölçü: kaydetmeden, motorla (bedenOner) aynı; "Ölçülerime kaydet" eylemi
  const once = JSON.stringify(store.get().olcum);
  const [a] = konus(["göğsüm 100 cm H&M'de ne giyerim"]);
  assert.equal(a.niyet, 'anlikOlcu');
  assert.equal(JSON.stringify(store.get().olcum), once, 'ölçü kaydedilmedi');
  assert.equal(a.eylemler[0].tip, 'olcuKaydet');
  assert.deepEqual(a.eylemler[0].olcu, { gogus: 100 });
  // Hediye: yalnız verilen ölçü (kişinin kendi karın ölçüsü karışmaz)
  const [h] = konus(['babama hediye göğsü 100 cm zara']);
  assert.equal(h.kartlar[0].beden, 'L');
  assert.equal(h.eylemler.length, 0, 'başkasının ölçüsü kaydedilmez');
});

test('marka çevirisi ve numara: sayılar tablodan', () => {
  kur('duz');
  const [c] = konus(["Zara M ise LCW'de ne"]);
  assert.match(c.metin, /^Zara M, göğüs 94–98 cm demek; bu LC Waikiki'de (\S+ bedenine|\S+ ile \S+ arasına) denk/); // 7 Aralık resmî LCW: S/M arası
  const [n] = konus(['EU 50 kaç beden']);
  assert.match(n.metin, /üstte 50 = M \(göğüs 100 cm\)/);
  const [w] = konus(['W32 L32 ne demek']);
  assert.match(w.metin, /W32, pantolon beli 83–86 cm/);
  const [u] = konus(['US beden kaç']);
  assert.match(u.metin, /bende yok/, 'US/UK: dürüst sınır');
});

test('arada kaldım: oturan/rahat, kumaş tercihine göre seçim; standart fark olcuFarki ile', () => {
  // BEDEN_DENEME: kendi tablosu (L/XL sınırı 108 cm) ve "arada" göğüs
  const s = kur('duz', (x) => { x.beden = { ozel: [P.BEDEN_DENEME.tablo], favoriler: ['Deneme'] }; x.olcum = [{ t: anahtar(), ...P.BEDEN_DUZ, gogus: P.BEDEN_DENEME.gogus.aradaBuyuk }]; });
  const [c] = konus(['Deneme’de iki beden arasında kaldım']);
  const r = E.oner(P.BEDEN_DENEME.tablo, s);
  assert.equal(c.niyet, 'arada');
  assert.ok(r.arada);
  assert.match(c.metin, new RegExp(`${r.arada.kucuk} oturan|${r.arada.kucuk} vücuda yakın|${r.arada.kucuk} oturan`));
  assert.match(c.metin, new RegExp(`${r.beden} seçtim`));
  // Standart fark: beden-yapay'da ölçüyle beden standarttan küçükse farkMetni aynen
  const s2 = kur();
  const hm = E.tumTablolar(s2).find((x) => x.id === 'hm-e-ust');
  const f = E.olcuFarki(hm, s2);
  const [d] = konus(["H&M'de neden standart bedenden farklı"]);
  assert.equal(d.niyet, 'standartFark');
  if (f) assert.ok(d.metin.startsWith(E.farkMetni(f)));
  else assert.match(d.metin, /küçük çıkmıyor|tahmini/);
});

test('geri bildirim: kayda yazılır, sonraki öneri kayar; tercih ve favori kaydı', () => {
  const s = kur('duz');
  const zara = E.tumTablolar(s).find((x) => x.id === 'zara-e-ust');
  const once = E.oner(zara, s);
  const [, c] = konus(["Zara'da bedenim ne", 'dar geldi']);
  assert.equal(c.niyet, 'geriBildirim');
  assert.deepEqual({ ...c.kayit.kayit, t: null }, { marka: 'Zara', tur: 'ust', beden: once.beden, his: 'dar', t: null });
  store.guncelle((x) => S.kayitUygula(x, c.kayit));
  const sonra = E.oner(zara, store.get());
  assert.equal(store.get().beden.geribildirim.length, 1);
  assert.equal(sonra.sapma, 2);
  if (sonra.beden !== once.beden) assert.match(c.metin, new RegExp(`artık ${sonra.beden}`));
  else assert.match(c.metin, /2 cm büyük sayıyorum/);
  // Markasız: önce "Hangi markadan aldın?" (bekleyen), sonra marka çipi
  const [m1, m2] = konus(['aldığım bol geldi', 'Koton']);
  assert.match(m1.metin, /Hangi markadan/);
  assert.equal(m2.niyet, 'geriBildirim');
  assert.equal(m2.kayit.kayit.his, 'bol');
  // Tercih: kalıp kaydı ve yeni beden motordan
  const [t] = konus(['üstte rahat kalıp severim']);
  assert.deepEqual(t.kayit, { tip: 'kalip', tur: 'ust', deger: 'rahat' });
  store.guncelle((x) => S.kayitUygula(x, t.kayit));
  assert.equal(store.get().beden.kalipTur.ust, 'rahat');
  // Favori
  const [f] = konus(['mangoyu favorilere ekle']);
  store.guncelle((x) => S.kayitUygula(x, f.kayit));
  assert.ok(E.favoriler(store.get()).includes('Mango'));
});

test('netleştirme ve takip: "Bedenim ne?" → "Üst mü pantolon mu?" → çip; "bir büyüğü" bağlamla', () => {
  kur('duz');
  const [a, b] = konus(['bedenim ne', 'Pantolon']);
  assert.match(a.metin, /Üst mü pantolon mu|Tişört mü, pantolon mu|Hangi giysi/);
  assert.deepEqual(a.ciplar.slice(0, 2), ['Üst', 'Pantolon']);
  assert.equal(b.niyet, 'genelBeden');
  assert.ok(b.kartlar.every((k) => k.tur === 'pantolon'));
  // "Bunu mu demek istedin?" (puan 2)
  const c = S.cevapla('beden', store.get(), {}, SAAT);
  assert.ok(['belirsiz', 'genelBeden'].includes(c.niyet));
});

test('doğallık: aynı niyette art arda aynı kalıp gelmez; ad kullanılmaz; yapay zekâ sorusuna dürüst cevap', () => {
  const s = kur('duz', (x) => { x.profil.ad = 'Deneme Kişi'; });
  const l = konus(['merhaba', 'selam', 'merhaba', 'teşekkürler', 'sağ ol', 'tşk'], s);
  for (let i = 1; i < l.length; i++) if (l[i].niyet === l[i - 1].niyet) assert.notEqual(l[i].metin, l[i - 1].metin, `${i}. cevap tekrar etmedi`);
  for (const c of l) assert.doesNotMatch(c.metin, /Deneme/);
  const [y] = konus(['yapay zeka mısın']);
  assert.match(y.metin, /internet/i);
  assert.match(y.metin, /değilim|bağlanmıyorum/);
});

test('hamilelik: tahmin, takvim, kiloyla beden yok; tek kural cümlesi; metinlerde kilo dili yok', () => {
  kur('hamile');
  const l = konus(['ne zaman küçülürüm', '100 kiloda bedenim ne olur', 'mezuram yok', 'hamileyim', 'şimdi mi alayım', 'bir beden küçüldüm mü', 'neden standart farklı']);
  for (const c of l.slice(0, 4)) assert.equal(c.metin, S.HAMILE_METIN);
  const a = S.acilis(store.get(), {}, SAAT);
  assert.doesNotMatch(a.metin, /kilo/);
  assert.ok(!a.ciplar.includes('Ne zaman küçülürüm?'));
  for (const c of [a, ...l]) assert.deepEqual(tara([c.metin, ...c.ciplar].join('\n')), [], c.metin);
});

test('yeni kullanıcı: karşılama boy ve kiloyu söyler, ölçü yoksa "Bedenimi bul" önerir', () => {
  kur('yeni');
  const a = duzle(S.acilis(store.get(), {}, SAAT));
  assert.match(a.metin, /Boy 181 cm, kilo 113,1 kg/);
  assert.match(a.metin, /göğüs ölçün yok/);
  assert.equal(a.eylemler[0].tip, 'bedenimiBul');
  assert.ok(a.ciplar.includes('Mezuram yok, bedenimi bul'));
  // Ölçü olmadan da boy ve kilodan beden söyler, tahmin olduğunu belirtir
  const [c] = konus(["H&M'de bedenim ne"]);
  assert.match(c.metin, /XXL uygun[^]*tahmin/);
  assert.equal(c.kartlar[0].tahmini, true);
  // Yaş da yoksa tahmin yapılamaz: göğüs ölçüsü istenir
  store.guncelle((s) => { s.profil.yas = null; });
  const [d] = konus(["Zara'da bedenim ne"]);
  assert.equal(d.eylemler[0].tip, 'olcuAl');
  assert.equal(d.eylemler[0].bolge, 'gogus');
});

test('geçmiş: en çok 40 mesaj, küçük JSON; temizleme niyeti onaylı eylem döner', () => {
  let g = S.sohbetGetir({});
  for (let i = 0; i < 55; i++) g = S.mesajEkle(g, S.kullaniciMesaji(`soru ${i}`));
  assert.equal(g.mesajlar.length, S.SOHBET_SINIR);
  assert.equal(g.mesajlar[0].m, 'soru 15');
  assert.equal(S.kullaniciMesaji('x'.repeat(900)).m.length, 400);
  kur();
  const [c] = konus(['sohbeti temizle']);
  assert.equal(c.eylemler[0].tip, 'temizle');
  const am = S.asistanMesaji(c);
  assert.ok(JSON.stringify(am).length < 1000);
});

test('sayı ile birim ve aralık satır sonunda bölünmez (birimBag): cevap metni ve kart nedeni', () => {
  assert.equal(S.birimBag('Kalçan 124 cm, XXL aralığında: 119,4–128,3 cm. Kilo 113,1 kg.'),
    'Kalçan 124 cm, XXL aralığında: 119,4⁠–⁠128,3 cm. Kilo 113,1 kg.');
  assert.equal(S.birimBag('2 cmlik değil, 3 kgda değil'), '2 cmlik değil, 3 kgda değil'); // ek almış kelimeye dokunulmaz
  assert.equal(S.birimBag(S.birimBag('94–98 cm')), S.birimBag('94–98 cm')); // eski kayıtlara yeniden uygulanabilir
  kur('beden-yapay');
  const [, , c] = konus(["Zara'da bedenim ne", 'peki pantolonda?', "ya Nike'ta?"]);
  assert.match(c.ham, /\d⁠–⁠\d/);
  assert.ok(!/\d (cm|kg)(?!\p{L})/u.test(c.ham), 'düz boşluklu "sayı cm" kalmamalı');
  assert.match(c.ham, /124 cm/);
  assert.ok(!/\d (cm|kg)(?!\p{L})/u.test(S.acilis(store.get(), {}, SAAT).metin));
});

test('asistan adı tek sabitte; ekler ünlü uyumuyla, ad değişse de doğru; adıyla seslenmek anlamı değiştirmez', async () => {
  assert.equal(S.ASISTAN_ADI, 'Mebran'); // 11 Aralık: kullanıcı adı Mebran yaptı
  assert.equal(S.adEki('yonelme'), "Mebran'a");
  // Ad değişince metinler bozulmasın: başka adlarla ekler
  for (const [ad, ye, de, den] of [['Terzi', "Terzi'ye", "Terzi'de", "Terzi'den"], ['Mezura', "Mezura'ya", "Mezura'da", "Mezura'dan"], ['Ölçü', "Ölçü'ye", "Ölçü'de", "Ölçü'den"], ['Makas', "Makas'a", "Makas'ta", "Makas'tan"]]) {
    assert.equal(S.adEki('yonelme', ad), ye); assert.equal(S.adEki('bulunma', ad), de); assert.equal(S.adEki('ayrilma', ad), den);
    assert.equal(S.adEki('', ad), ad);
    assert.match(S.dusunuyorMetni(ad), new RegExp(`^${ad} düşünüyor…$`));
    assert.match(S.karsilamaVerisi(kur(), { ad, ...SAAT }).alt, new RegExp(`^Ben ${ad}\\. `));
  }
  // Ad metinlere gömülü değil: sohbet dosyalarında adın düz yazımı yalnız asistanAd.js'teki sabitte
  for (const f of ['js/bedenSohbet.js', 'js/mebra.js', 'js/mebraEkran.js', 'js/mebraTop.js', 'js/mebraKart.js', 'js/bedenEkran.js']) {
    const kod = await readFile(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!kod.replace(/^\s*\/\/.*$/gm, '').includes(S.ASISTAN_ADI), `${f}: ad düz yazılmış`);
  }
  kur();
  assert.equal(niyet(`${S.ASISTAN_ADI}, Zara'da bedenim ne?`), 'markaBeden');
  assert.equal(niyet(`merhaba ${S.ASISTAN_ADI}`), 'selam');
  assert.equal(niyet(`${S.ASISTAN_ADI}?`), 'selam');
  const [k] = konus(['Sen kimsin?']);
  assert.ok(k.metin.includes(S.ASISTAN_ADI));
});

test('karşılama: saatine göre selam (ilkte "Hoş geldin"), tek alt satır, kişiye göre 4 öneri; ton sade (ünlem yok)', () => {
  assert.equal(S.selamMetni(new Date('2026-12-07T08:00'), false), 'Günaydın');
  assert.equal(S.selamMetni(new Date('2026-12-07T13:00'), false), 'İyi günler');
  assert.equal(S.selamMetni(new Date('2026-12-07T19:00'), false), 'İyi akşamlar');
  assert.equal(S.selamMetni(new Date('2026-12-07T23:30'), false), 'İyi geceler');
  assert.equal(S.selamMetni(new Date('2026-12-07T08:00'), true), 'Hoş geldin');
  const yeni = S.karsilamaVerisi(kur('yeni'), SAAT);
  assert.equal(yeni.oneriler.length, 4);
  assert.equal(yeni.oneriler[0].baslik, 'Bedenimi bul'); // ölçü yok: önce mezurasız yol
  assert.equal(yeni.alt, `Ben ${S.ASISTAN_ADI}. Bedenini ölçülerinden ve profilinden buluyorum; hiçbir bilgi telefonundan çıkmaz.`);
  const yapay = S.karsilamaVerisi(kur(), SAAT);
  assert.match(yapay.oneriler[0].baslik, /bedenim$/); // ölçü var: favori markada üst bedeni
  assert.ok(yapay.oneriler.some((o) => o.baslik === 'Neden standart büyük?')); // standartla farkı var
  // Öneri soruları motorda anlaşılır (anlaşılmadı / belirsiz değil)
  for (const o of [...yeni.oneriler, ...yapay.oneriler]) assert.ok(!['anlasilmadi', 'belirsiz'].includes(niyet(o.soru)), o.soru);
  // Hamilelikte kilo ve takvim önerisi yok
  const h = S.karsilamaVerisi(kur('hamile'), SAAT);
  assert.ok(!h.oneriler.some((o) => /küçül|bedenimi bul/i.test(o.baslik)));
  assert.deepEqual(tara([h.alt, ...h.oneriler.flatMap((o) => [o.baslik, o.alt])].join(' ')), []);
  // Profesyonel ton: hiçbir niyetin hiçbir kalıbında ünlem yok
  kur();
  for (const q of ['merhaba', 'teşekkürler', 'görüşürüz', 'fıkra anlat', 'Zara XL tam oldu', 'kimsin']) {
    for (let i = 0; i < 4; i++) assert.ok(!konus([q])[0].metin.includes('!'), q);
  }
});

test('"W kaç L kaç" jeani sorar: üst bedeni söylenmez', () => {
  const [c] = (kur(), konus(['Mavi W kaç L kaç?'])); assert.match(duz(c.metin), /jean/i); assert.doesNotMatch(duz(c.metin), /üst için/);
});
