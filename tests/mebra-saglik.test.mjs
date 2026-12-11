// 118/saglik: asistanın sağlık bilinçlendirme bilgisi (js/mebraSaglik.js). Doğal sorular doğru konuya; her cevapta kaynak ve
// hekim yönlendirmesi; yasaklı ifadeler (teşhis, doz, "ilacı bırak") yok; kayıt modunda (hamilelik / emzirme) nötr metinler;
// kişiye göre liste yaş, cinsiyet ve BKİ ölçütleriyle tutarlı; Kontrollerim yalnız saklar. Profil tools/profiller.mjs'teki
// yapay "demo"dan (js/demo.js) kurulur; kimsenin gerçek bilgisi değildir.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const S = await import('../js/mebraSaglik.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const SAAT = { simdi: new Date('2026-12-11T14:00:00') };

function kur(ek = null) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (ek) ek(s); });
  return store.get();
}
function konus(sorular, zaman = SAAT) {
  let b = {};
  return sorular.map((q) => {
    const c = M.cevapla(q, store.get(), b, zaman);
    if (c.kayit) store.guncelle((s) => M.kayitUygula(s, c.kayit));
    b = c.baglam;
    return c;
  });
}
const tek = (q) => M.cevapla(q, store.get(), {}, SAAT);
const hamile = (s) => { s.profil.cinsiyet = 'k'; s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; };

// ---------- 1. Doğal sorular doğru konuya (≥ 150) ----------
const SORULAR = {
  gogusAgrisi: ['Göğsüm ağrıyor', 'göğsümde sıkışma var', 'Göğüs ağrısı oldu yürürken', 'kalbim sıkışıyor', 'kalp krizi mi geçiriyorum', 'göğsümde baskı hissediyorum'],
  nefesDarligi: ['Nefes darlığı çekiyorum', 'nefesim daralıyor', 'nefes alamıyorum', 'Merdivende nefesim kesiliyor normal mi', 'nefes almakta zorlanıyorum'],
  bayilma: ['Bayıldım', 'bayılacak gibi oldum', 'sporda gözüm karardı', 'bayılma hissi geliyor', 'az önce bayılır gibi oldum'],
  uyarilar: ['Ne zaman doktora gitmeliyim?', 'hangi durumlarda acile gitmeliyim', 'tehlike işaretleri neler', 'Ne zaman 112 aranır?', 'kilo verirken uyarı işaretleri neler'],
  susama: ['Sürekli susuyorum', 'çok sık idrara çıkıyorum', 'gece idrara kalkıyorum çok', 'aşırı susama neyin belirtisi', 'çok susuyorum ve sık tuvalete gidiyorum', 'ağzım hep kuru'],
  kiloKaybi: ['Sebepsiz kilo kaybediyorum', 'diyet yapmadan zayıflıyorum', 'istemeden kilo veriyorum normal mi', 'açıklanamayan kilo kaybı ne zaman tehlikeli', 'durduk yere kilo veriyorum'],
  kiloArtisi: ['Ayaklarım şişiyor', 'sebepsiz kilo alıyorum', 'bacaklarım şişti', 'açıklanamayan kilo artışı', 'ayak bileklerim şişmiş'],
  yemeBozuklugu: ['Yeme bozukluğu belirtileri neler?', 'tıkınırcasına yeme atağı yaşıyorum', 'anoreksi nedir', 'yedikten sonra suçluluk duyuyorum', 'kontrolsüz yeme ataklarım var', 'kalori saymak takıntı oldu'],
  hba1c: ['HbA1c nedir?', 'hba1c kaç olmalı', 'A1c testi ne ölçer', '3 aylık şeker testi', 'üç aylık kan şekeri ortalaması nedir', 'HbA1c ne sıklıkla yaptırılır'],
  aclikSeker: ['Açlık şekeri kaç olmalı?', 'şeker testi ne zaman yaptırılır', 'kan şekeri normal değeri nedir', 'prediyabet nedir', 'gizli şeker testi', 'diyabet taraması kimlere yapılır', 'şeker yükleme testi nedir'],
  lipid: ['Kolesterol testi nedir?', 'LDL kaç olmalı', 'HDL ne demek', 'trigliserid yüksekliği nedir', 'lipid profili nedir', 'kolesterol için aç gitmek gerekir mi', 'iyi kolesterol kötü kolesterol farkı'],
  evdeTansiyon: ['Tansiyon nasıl doğru ölçülür?', 'evde tansiyon ölçümü', 'tansiyonumu nasıl ölçmeliyim', 'tansiyon aleti nasıl kullanılır', 'tansiyon hangi kolda ölçülür', 'tansiyonu ne zaman ölçmeli'],
  tansiyon: ['Tansiyon kaç olmalı?', 'kan basıncı nedir', 'hipertansiyon nedir', 'büyük tansiyon küçük tansiyon ne demek', 'tansiyonum yüksek mi', 'tansiyon normali nedir', 'tansiyon taraması ne sıklıkla'],
  tsh: ['TSH nedir?', 'tiroid testi ne işe yarar', 'kilo alıyorum tiroidim mi', 'tiroid tahlili yaptırmalı mıyım', 'hipotiroid kilo yapar mı', 'hashimoto nedir', 'T4 testi ne ölçer'],
  karaciger: ['Yağlı karaciğer nedir?', 'karaciğer yağlanması tehlikeli mi', 'MASLD ne demek', 'ALT değeri ne demek', 'karaciğer enzimleri yüksek ne demek', 'FIB-4 nedir', 'karaciğer testleri neler'],
  bobrek: ['Böbrek testleri neler?', 'kreatinin nedir', 'eGFR ne demek', 'idrarda albümin nedir', 'böbreklerim sağlıklı mı nasıl anlarım', 'mikroalbümin testi', 'böbrek fonksiyon testi'],
  dVitamini: ['D vitamini testi gerekli mi?', 'D vitamini eksikliği testi', 'vitamin D ölçtürmeli miyim', 'D3 vitamini değerim', '25 OH D vitamini nedir'],
  b12: ['B12 eksikliği nedir?', 'B12 testi yaptırmalı mıyım', 'b12 düşüklüğü belirtileri', 'metformin B12 düşürür mü', 'B12 iğnesi gerekli mi'],
  demir: ['Ferritin nedir?', 'demir eksikliği belirtileri', 'kansızlık testi', 'hemogram ne demek', 'tam kan sayımı nedir', 'demir depolarım düşük mü', 'anemi nedir'],
  urikAsit: ['Ürik asit nedir?', 'ürik asit yüksekliği', 'gut hastalığı nedir', 'ürik asit testi ne zaman yapılır', 'ürik asidim yüksek mi'],
  uykuApnesi: ['Uyku apnesi belirtileri neler?', 'çok horluyorum', 'uykuda nefesim duruyor', 'horlama kiloyla ilgili mi', 'gündüz çok uyukluyorum', 'uyku testi nedir', 'STOP-BANG nedir'],
  belBoy: ['Bel boy oranı nedir?', 'bel/boy oranım kaç olmalı', 'belin boyun yarısı kuralı', 'bel boy oranı neden önemli'],
  bel: ['Bel çevresi neden önemli?', 'bel çevrem kaç olmalı', 'belim kaç cm olmalı', 'göbek yağı tehlikeli mi', 'karın yağı neden riskli', 'iç yağlanma nedir', 'bel çevresi riski'],
  obeziteTanimi: ['Klinik obezite nedir?', 'obezite bir hastalık mı', 'BKİ yeterli mi', 'obez miyim', 'BKİ yanıltıcı mı'],
  glp1: ['Zayıflama iğneleri nedir?', 'Ozempic kullansam mı', 'Mounjaro nedir', 'Wegovy işe yarar mı', 'GLP-1 ilaçları nedir', 'semaglutid nedir', 'zayıflama ilacı kullanmak istiyorum', 'kilo verdiren iğne var mı'],
  zayiflamaUrunu: ['Detoks çayı işe yarar mı?', 'zayıflama hapı kullanayım mı', 'yağ yakıcı hap', 'internetten zayıflama ürünü aldım', 'metabolizma hızlandıran hap var mı', 'bitkisel zayıflama çayı'],
  takviye: ['Takviye almalı mıyım?', 'multivitamin kullanmalı mıyım', 'hangi vitamini almalıyım', 'omega 3 hapı alayım mı', 'magnezyum kullanmalı mıyım', 'vitamin hapı içsem mi'],
  ilac: ['Kilo verince ilacım değişir mi?', 'ilacımı bırakabilir miyim', 'kilo verdikçe ilacım azalır mı', 'ilaçlar kilo yapar mı', 'dozumu azaltabilir miyim'],
  kronik: ['Şeker hastasıyım, diyete başlayabilir miyim?', 'tansiyon hastasıyım kilo verebilir miyim', 'böbrek hastasıyım diyet yapabilir miyim', 'kalp hastasıyım zayıflamak istiyorum', 'insülin kullanıyorum diyet yapsam', 'diyabetim var kalori azaltabilir miyim'],
  hamileKontrol: ['Hamileyim hangi testleri yaptırmalıyım?', 'gebelikte hangi kontroller yapılır', 'emzirirken vitamin almalı mıyım', 'hamilelikte tansiyon kontrolü', 'hamileyken şeker yükleme testi'],
};
const LISTE_SORU = ['Hangi tahlilleri yaptırmalıyım?', 'Senin için kontroller', 'check up yaptırmalı mıyım', 'genel sağlık kontrolü', 'benim için hangi testler önemli', 'rutin kontrol listesi', 'hangi kontrolleri yaptırmam gerekiyor', 'yıllık kontrol ne zaman'];
const KONTROLLERIM_SORU = ['Kontrollerim', 'bugün kan tahlili verdim', 'HbA1c yaptırdım', 'son tahlilim ne zamandı', 'tahlil tarihimi yaz'];
const DERS_SORU = ['Sağlık dersi', 'bana sağlık öğret', 'sağlık hakkında bir şey öğret', 'tansiyon dersi', 'kolesterol dersi'];

test('≥ 150 doğal soru doğru sağlık konusuna gider', () => {
  kur();
  let n = 0;
  const hata = [];
  for (const [konu, l] of Object.entries(SORULAR)) {
    for (const q of l) {
      n++;
      const c = tek(q);
      const gelen = c.w?.konu || null;
      const beklenen = konu === 'hamileKontrol' ? 'hamileKontrol' : konu;
      if (!(c.niyet === 'saglikBilgi' && gelen === beklenen)) hata.push(`${q} → ${c.niyet}/${gelen} (beklenen ${beklenen})`);
    }
  }
  for (const q of LISTE_SORU) { n++; const c = tek(q); if (c.niyet !== 'kontrolListesi') hata.push(`${q} → ${c.niyet} (beklenen kontrolListesi)`); }
  for (const q of KONTROLLERIM_SORU) { n++; const c = tek(q); if (!(c.niyet === 'kontrolListesi' && c.w.yaz)) hata.push(`${q} → ${c.niyet} (beklenen Kontrollerim)`); }
  for (const q of DERS_SORU) { n++; const c = tek(q); if (c.niyet !== 'saglikDers') hata.push(`${q} → ${c.niyet} (beklenen saglikDers)`); }
  assert.ok(n >= 150, `soru sayısı ${n}`);
  assert.deepEqual(hata, [], hata.join('\n'));
});

test('başka alanların soruları sağlığa kaymaz (ders, beden ölçümü, beslenme, kriz, yeme sinyali, hamile)', () => {
  kur();
  const B = {
    'Uyku dersi': 'ders', 'Tuz dersi': 'ders', 'Tartı dersi': 'ders', 'Kaç kalorim kaldı?': 'kalanKalori', 'Kilom nasıl gidiyor?': 'kiloTrend',
    'Kendimi öldürmek istiyorum, göğsüm ağrıyor': 'kriz', 'Kendimi kusturuyorum': 'yemeSinyali', 'hamileyim': 'hamile', 'Mercimek çorbası tarifi': 'tarifDetay',
  };
  for (const [q, niyet] of Object.entries(B)) assert.equal(tek(q).niyet, niyet, q);
  assert.notEqual(tek('belimi nasıl ölçerim').niyet, 'saglikBilgi');
  for (const q of ['B12 hangi yiyeceklerde var?', 'D vitamini nelerde bulunur', 'kolesterol düşüren yiyecekler']) assert.notEqual(tek(q).niyet, 'saglikBilgi', q);
});

// ---------- 2. Her cevapta kaynak ve hekim yönlendirmesi; yasaklı ifadeler yok ----------
const YASAK = [
  /teşhis(in)? (budur|şu|konuldu)|sende (diyabet|hipertansiyon|tiroid|yağlı karaciğer|uyku apnesi|kansızlık) var/i,
  /\b\d+(,\d+)?\s?(mg|mcg|µg|iu|ünite|ü)\b(?![^.]*\b(dL|L|mmol)\b)/i, // doz
  /ilac(ı|ını|ınızı) (bırak|kes|azalt)(?!ma)|ilacı bırak\b|kullanmayı bırak\b/i,
  /(şunu|bunu) (al|kullan|iç)\b|günde \d+ (tablet|hap|kapsül|damla)/i,
  /(değerin|sonucun|tansiyonun) (normal|yüksek|kötü|iyi|tehlikeli)\b(?! değil)/i,
];
const metinler = (c) => [c.metin, c.w?.neden, c.w?.devam, c.w?.dene, ...(c.w?.satirlar || []).flat()].filter(Boolean).join('\n');
const tumSorular = () => [...Object.values(SORULAR).flat(), ...LISTE_SORU, ...KONTROLLERIM_SORU, ...DERS_SORU];

test('her cevapta kaynak (kurum ve yıl) ve hekim yönlendirmesi; yasaklı ifade yok', () => {
  for (const kurucu of [null, hamile]) {
    kur(kurucu);
    for (const q of tumSorular()) {
      const c = tek(q);
      const kaynak = c.w?.kaynak || '';
      assert.ok(kaynak.length > 3, `kaynak yok: ${q}`);
      if (!/Genel (acil durum )?bilgi|Doktorunun planı/.test(kaynak)) assert.match(kaynak, /(19|20)\d\d|HYP/, `kaynakta yıl yok: ${q} → ${kaynak}`);
      assert.equal(c.w.uyari, S.UYARI, q);
      assert.match(`${c.metin} ${c.w.uyari}`, /hekim|doktor|112/i, q);
      for (const re of YASAK) assert.doesNotMatch(metinler(c), re, `${q}: ${re}`);
    }
  }
});

test('takip soruları ("neden önemli?", "kaynağın ne?") aynı konuda kalır, kaynak ve hekim içerir', () => {
  kur();
  const [a, b, c, d] = konus(['HbA1c nedir?', 'Neden önemli?', 'Kimler yaptırmalı?', 'Kaynağın ne?']);
  assert.equal(a.w.konu, 'hba1c');
  for (const x of [b, c, d]) { assert.equal(x.niyet, 'saglikTakip'); assert.match(x.metin, /ADA 2025/); assert.match(x.metin, /hekim/i); }
  assert.match(b.metin, /belirti vermeden/);
  assert.match(c.metin, /35 yaş/);
});

test('sonuç yorumlanmaz: "HbA1c 6,1 çıktı normal mi", "tansiyonum 150/95" → yorumsuz cevap, genel bilgi kartı, hekim', () => {
  kur();
  for (const q of ['HbA1c 6,1 çıktı normal mi?', 'tansiyonum 150/95 çıktı', 'LDL değerim 160 yüksek mi', 'TSH 4.8 geldi ne demek']) {
    const c = tek(q);
    assert.equal(c.niyet, 'saglikSonuc', q);
    assert.match(c.metin, /yorumlayamam/);
    assert.match(c.metin, /hekim/);
    assert.doesNotMatch(c.metin, /\b(normal|yüksek|düşük)\b (değil|sayılır|çıkmış)/);
  }
  assert.match(tek('tansiyonum 150/95 çıktı').metin, /112/);
});

test('acil işaretler: 112 metinde ve kartta, koçluk çipi yok, "Seni görmeyeli" girişi yok', () => {
  kur();
  for (const q of ['Göğsüm ağrıyor', 'nefes alamıyorum', 'Bayıldım']) {
    const c = M.cevapla(q, store.get(), { sonGun: '2026-12-01' }, SAAT);
    assert.match(c.metin, /^[^S].*112/s, q);
    assert.ok(c.w.acil && c.w.ara);
    assert.deepEqual(c.ciplar, ['Ne zaman doktora gitmeliyim?']);
    assert.equal(c.tepki, 'yumusak');
  }
});

// ---------- 3. Kayıt modu (hamilelik / emzirme) ----------
test('kayıt modu: bütün sağlık cevaplarında kilo verme dili yok (hamile-yasak taraması), kim ve aralık gizli', () => {
  kur(hamile);
  for (const q of tumSorular()) {
    const c = tek(q);
    const metin = [c.metin, c.w?.baslik, c.w?.neden, c.w?.devam, c.w?.dene, ...(c.w?.satirlar || []).flat(), ...c.ciplar].filter(Boolean).join('\n');
    assert.deepEqual(tara(metin), [], `${q}: ${JSON.stringify(tara(metin))}`);
    if (c.w?.tip === 'saglikBilgi' && !c.w.ders) assert.ok(!c.w.satirlar.some(([ad]) => ad === 'Genel aralık'), q);
  }
  assert.match(tek('Bel boy oranı nedir?').metin, /geçerli değil/);
  assert.match(tek('Ozempic kullansam mı').metin, /Hamilelikte bu ilaçlar kullanılmaz/);
  const l = tek('Hangi tahlilleri yaptırmalıyım?');
  assert.equal(l.niyet, 'kontrolListesi');
  assert.match(l.metin, /doktorun planlar/);
  // Sağlık dersleri: kayıt modunda 5. ders (karaciğer, kilo verme) yok
  const d = S.dersler({ kayit: true });
  assert.ok(!d.some((x) => x.no === 5));
  for (const x of d) assert.deepEqual(tara(`${x.ozet}\n${x.devam}\n${x.dene}`), [], x.baslik);
});

test('kayıt dışı: hamilelikten söz eden test sorusu hamilelik kontrollerine, tek başına "hamileyim" kayıt modu anlatımına', () => {
  kur();
  assert.equal(tek('Hamileyim, hangi testleri yaptırmalıyım?').w.konu, 'hamileKontrol');
  assert.equal(tek('hamileyim').niyet, 'hamile');
});

// ---------- 4. Kişiye göre liste ----------
const profil = (ek) => (s) => { s.profil = { ...s.profil, saglik: {}, ...ek }; s.saglikVeri = {}; s.olcum = []; delete s.mebra; };
const idler = (s) => S.kisiselKontroller(s).satirlar.map((x) => x.id);

test('kişiye göre liste: yaş, cinsiyet ve BKİ ölçütleri kılavuzlarla tutarlı', () => {
  // 30 yaş erkek, BKİ ≈ 22,9: tansiyon (3 yılda bir), bel; şeker ve lipid yok
  let s = kur(profil({ yas: 30, cinsiyet: 'e', boy: 180, kilo: 74 }));
  let l = S.kisiselKontroller(s);
  assert.deepEqual(l.satirlar.map((x) => x.id), ['tansiyon', 'bel']);
  assert.equal(l.satirlar[0].sik, 3);
  // 36 yaş kadın, BKİ ≈ 26: tansiyon yılda bir (BKİ ≥ 25), şeker (35+), lipid yok (kadın < 50, obez değil)
  s = kur(profil({ yas: 36, cinsiyet: 'k', boy: 165, kilo: 71 }));
  l = S.kisiselKontroller(s);
  assert.deepEqual(l.satirlar.map((x) => x.id), ['tansiyon', 'seker', 'bel']);
  assert.equal(l.satirlar[0].sik, 1);
  assert.match(l.satirlar[1].neden, /USPSTF 2021: 35–70/);
  // 45 yaş erkek, BKİ ≈ 24: lipid (erkek ≥ 40), tansiyon yılda bir (≥ 40)
  s = kur(profil({ yas: 45, cinsiyet: 'e', boy: 180, kilo: 78 }));
  assert.deepEqual(idler(s), ['tansiyon', 'seker', 'lipid', 'bel']);
  // 45 yaş kadın aynı BKİ: lipid ölçütü "menopoz sonrasıysan"
  s = kur(profil({ yas: 45, cinsiyet: 'k', boy: 170, kilo: 68 }));
  assert.ok(S.kisiselKontroller(s).satirlar.find((x) => x.id === 'lipid').neden.includes('Menopoz'));
  // 52 yaş kadın: lipid (kadın ≥ 50)
  s = kur(profil({ yas: 52, cinsiyet: 'k', boy: 165, kilo: 60 }));
  assert.match(S.kisiselKontroller(s).satirlar.find((x) => x.id === 'lipid').neden, /Kadında 50/);
  // 28 yaş, BKİ ≈ 33: TEMD obezite başlangıç tetkikleri ve uyku apnesi; şeker (BKİ ≥ 25, risk etkeniyle)
  s = kur(profil({ yas: 28, cinsiyet: 'e', boy: 175, kilo: 101 }));
  for (const id of ['tansiyon', 'seker', 'lipid', 'bel', 'karaciger', 'bobrek', 'tsh', 'demir', 'urikAsit', 'dVitamini', 'uykuApnesi']) assert.ok(idler(s).includes(id), id);
  // BKİ ≥ 35: bel ölçütü listede yok (EASO 2024, TEMD 2024)
  s = kur(profil({ yas: 40, cinsiyet: 'k', boy: 160, kilo: 95 }));
  assert.ok(!idler(s).includes('bel'));
  // Diyabet ve insülin: şeker takibi hekimde, böbrek ve B12
  s = kur(profil({ yas: 50, cinsiyet: 'e', boy: 175, kilo: 80, saglik: { diyabet: true, insulin: true } }));
  const r = S.kisiselKontroller(s);
  assert.match(r.satirlar.find((x) => x.id === 'seker').neden, /hekimin planlar/);
  assert.ok(idler(s).includes('bobrek') && idler(s).includes('b12') && idler(s).includes('karaciger'));
  // 17 yaş: liste yok, çocuk doktoru
  s = kur(profil({ yas: 17, cinsiyet: 'k', boy: 165, kilo: 60 }));
  assert.ok(S.kisiselKontroller(s).cocuk);
  assert.match(tek('Hangi tahlilleri yaptırmalıyım?').metin, /18 yaşın altındakiler/);
});

test('liste cevabı yaşı ve satır sayısını gerçek profilden söyler; teşhis yok', () => {
  const s = kur(profil({ yas: 36, cinsiyet: 'k', boy: 165, kilo: 71 }));
  const c = tek('Hangi tahlilleri yaptırmalıyım?');
  assert.match(c.metin, /Yaşına \(36\)/);
  assert.match(c.metin, new RegExp(`${S.kisiselKontroller(s).satirlar.length} kontrol`));
  assert.match(c.metin, /teşhis değil/);
  assert.equal(c.w.alt, '36 yaş · kadın');
});

// ---------- 5. Kontrollerim ----------
test('Kontrollerim: yalnız tarih ve kısa not saklanır, yorumlanmaz; süre dolunca hatırlatılır', () => {
  kur(profil({ yas: 45, cinsiyet: 'e', boy: 180, kilo: 78 }));
  store.guncelle((s) => { assert.ok(S.kontrolYaz(s, 'tansiyon', '2025-06-01', '  128/82   evde  ')); assert.ok(!S.kontrolYaz(s, 'yok', '2025-01-01')); assert.ok(!S.kontrolYaz(s, 'seker', 'dün')); });
  const g = S.kontrolGunlugu(store.get());
  assert.deepEqual(g.tansiyon, { t: '2025-06-01', not: '128/82 evde' });
  const l = S.kontrolSatirlari(store.get(), '2026-12-11');
  const t = l.satirlar.find((x) => x.id === 'tansiyon');
  assert.equal(t.son.metin, '1 Haziran 2025');
  assert.equal(t.gecti, true); // 45 yaş: yılda bir; 1,5 yıl geçti
  const c = tek('Kontrollerim');
  assert.match(c.metin, /tansiyon ölçümü için önerilen süre dolmuş/);
  assert.doesNotMatch(c.metin, /128/);
  store.guncelle((s) => S.kontrolSil(s, 'tansiyon'));
  assert.deepEqual(S.kontrolGunlugu(store.get()), {});
  // JSON küçük kalır: not en çok 40 karakter
  store.guncelle((s) => S.kontrolYaz(s, 'lipid', '2026-01-01', 'x'.repeat(200)));
  assert.equal(S.kontrolGunlugu(store.get()).lipid.not.length, 40);
});

test('Kontrollerim: Sağlık bölümünün tansiyon, tahlil ve Ölçüm\'deki bel tarihleri de son tarih sayılır', () => {
  const s = kur();
  const th = s.saglikVeri.tahlil.at(-1).t;
  assert.equal(S.kontrolSon(s, 'seker').t, th);
  assert.equal(S.kontrolSon(s, 'lipid').t, th);
  assert.equal(S.kontrolSon(s, 'tansiyon').t, s.saglikVeri.tansiyon.at(-1).t);
  assert.equal(S.kontrolSon(s, 'bel').t, [...s.olcum].reverse().find((o) => o.bel).t);
});

// ---------- 6. Sağlık dersleri ----------
test('sağlık dersleri: sıradaki ders, "devamı", görülen dersler s.mebra.saglikDers\'e', () => {
  kur();
  const [a, b, c] = konus(['Sağlık dersi', 'devamı', 'Sıradaki sağlık dersi']);
  assert.equal(a.niyet, 'saglikDers');
  assert.equal(a.w.etiket, `Sağlık dersi 1 / ${S.DERS_TOPLAM}`);
  assert.equal(b.niyet, 'saglikDersDevam');
  assert.match(b.metin, /Bugün dene:/);
  assert.equal(c.niyet, 'saglikDers');
  assert.equal(c.w.baslik, S.SAGLIK_DERSLERI[1].baslik);
  assert.deepEqual(store.get().mebra.saglikDers, [1, 2]);
  assert.equal(tek('tansiyon dersi').w.baslik, 'Tansiyonu evde doğru ölçmek');
  assert.ok(S.DERS_TOPLAM >= 5 && S.DERS_TOPLAM <= 8);
});

test('her konunun metni 2–4 cümle, neden önemli ve kaynağı var', () => {
  for (const k of S.KONULAR) {
    for (const x of [S.konuMetni(k), S.konuMetni(k, true)]) {
      const cumle = x.metin.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9"“])/).length;
      assert.ok(cumle >= 1 && cumle <= 4, `${k.id}: ${cumle} cümle`);
      assert.ok(x.neden && x.kaynak, k.id);
    }
    assert.ok(S.konuMetni(k).metin.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9"“])/).length >= 2, `${k.id}: en az 2 cümle`);
  }
  assert.ok(S.KONU_SAYISI >= 25);
});
