// Sıra 6 (Koç paketi 2, "Planım"): planGunu() 30 günün her günü için. Kuvvet günleri arası boşluk, yürüyüş
// dakikalarının artışı, güvenlik kuralları (hamile, BKİ 40, kalp), öğrenme haftasında hedef dili yok, Bugün satırı.
// Kişiler §4 referans kişisinden türetilmiş yapay profiller (gerçek ölçü yok). Çalıştır: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined),
  set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const E = await import('../js/planEkran.js');
const { tara } = await import('../tools/hamile-yasak.mjs');

// §4 referans kişisi (Sıra 20 yapay örnek: erkek, 35, 181 cm, 114 kg, az hareketli); program bugünden gunOnce gün önce başladı
function kur({ ek = {}, saglik = {}, gunOnce = 3, antrenman = null } = {}) {
  store.sifirla();
  const bugun = anahtar();
  const bas = gunEkle(bugun, -gunOnce);
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, baslangicTarih: bas, ...ek, saglik });
    s.program = { aktif: true, baslangic: bas, isaret: {}, kutlanan: {} };
    s.antrenman = antrenman == null ? { baslangic: null, gecmis: [] } : { baslangic: gunEkle(bas, antrenman), gecmis: [] };
  });
  return { bugun, bas, gunler: calc.planGunleri() };
}
const metinler = (pg) => E.gunSatirlari(pg).flatMap((x) => [x.baslik, x.alt, x.uyari].filter(Boolean));
// Kuvvet günleri arasında en az bir gün boşluk (48 saat); gün numaraları döner
function kuvvetBosluk(gunler, ad) {
  const k = gunler.filter((g) => g.hareket.tur === 'kuvvet').map((g) => g.gun);
  for (let i = 1; i < k.length; i++) assert.ok(k[i] - k[i - 1] >= 2, `${ad}: ${k[i - 1]}. ve ${k[i]}. gün art arda kuvvet (${k.join(', ')})`);
  return k;
}

test('Planım: 30 günün her günü planlı; 1. günden önce ve 31. gün plan yok', () => {
  const { bas, gunler } = kur();
  assert.equal(gunler.length, 30);
  gunler.forEach((g, i) => {
    assert.ok(g, `${i + 1}. gün`);
    assert.equal(g.gun, i + 1);
    assert.equal(g.hafta, Math.ceil((i + 1) / 7));
    for (const alan of ['ogunler', 'su', 'adim', 'hareket', 'olcum', 'uyku']) assert.ok(g[alan], `${g.gun}. gün ${alan}`);
    assert.equal(g.ders, null, 'günün dersi Sıra 7\'de bağlanacak');
    assert.ok(['kuvvet', 'yuruyus', 'dinlenme'].includes(g.hareket.tur), 'yalnız kuvvet, yürüyüş, dinlenme (atlama ve koşu yok)');
  });
  assert.equal(calc.planGunu(gunEkle(bas, 30)), null);
  assert.equal(calc.planGunu(gunEkle(bas, -1)), null);
  assert.deepEqual([1, 2, 3, 4, 5].map((h) => E.haftaBasligi(h)), ['1. hafta: tanışma', '2. hafta: ritim', '3. hafta: güç', '4. hafta: alışkanlık', 'Son iki gün']);
});

test('Planım: kuvvet günleri arasında en az bir gün; 2 gün, 3 gün ve hafta ortasında başlayan program', () => {
  // Rehberli program: kuvvet programı 15. gün açılır (1. ve 2. program haftası 2 gün) → 30 günün tamamı 2 günlük şablon
  const r = kuvvetBosluk(kur().gunler, 'rehberli');
  assert.deepEqual(r, [1, 4, 8, 11, 15, 18, 22, 25, 29], 'kuvvet günleri başlangıç programının antrenman görevleriyle (15, 18, 22, 25) aynı');
  // Program baştan 3. haftasında (14 gün önce elle başlatılmış): her hafta 3 gün
  const uc = kur({ antrenman: -14 }).gunler;
  const k3 = kuvvetBosluk(uc, '3 gün');
  for (let h = 1; h <= 4; h++) assert.equal(uc.filter((g) => g.hafta === h && g.hareket.tur === 'kuvvet').length, 3, `${h}. hafta 3 gün`);
  assert.deepEqual(k3.slice(0, 6), [1, 3, 5, 8, 10, 12]);
  // Elle başlatma hafta ortasında: 3 güne geçiş haftanın başında olur, boşluk bozulmaz
  for (const bas of [3, 4, 6, 10, 11, -3, -10]) {
    const l = kur({ antrenman: bas }).gunler;
    kuvvetBosluk(l, `antrenman ${bas}. gün`);
    for (const g of l) assert.equal(g.hareket.kuvvetGun, l.find((x) => x.hafta === g.hafta).hareket.kuvvetGun, 'kuvvet gün sayısı hafta içinde değişmez');
  }
  // Her kuvvet günü ~20 dk; dinlenme günü dakikasız
  for (const g of kur().gunler) {
    if (g.hareket.tur === 'kuvvet') assert.equal(g.hareket.dk, 20);
    if (g.hareket.tur === 'dinlenme') assert.equal(g.hareket.dk, null);
  }
});

test('Planım: yürüyüş dakikaları 10–15 → 20 → 25 → 30; uzun yürüyüş 1,5 kat; hareketliyse bir basamak yukarı', () => {
  const yuruyusler = (l) => l.filter((g) => g.hareket.tur === 'yuruyus');
  const haftaDk = (l, uzun) => [1, 2, 3, 4, 5].map((h) => [...new Set(yuruyusler(l).filter((g) => g.hafta === h && g.hareket.uzun === uzun).map((g) => g.hareket.dk))]);
  const l = kur().gunler;
  assert.deepEqual(haftaDk(l, false), [[15], [20], [25], [30], [30]]);
  assert.deepEqual(yuruyusler(l).find((g) => g.hafta === 1 && !g.hareket.uzun).hareket.aralik, [10, 15], '1. hafta 10–15 dk');
  assert.deepEqual(haftaDk(l, true).slice(0, 4), [[23], [30], [38], [45]], 'uzun yürüyüş = 1,5 kat');
  assert.deepEqual(yuruyusler(l).find((g) => g.hafta === 1 && g.hareket.uzun).hareket.aralik, [15, 23]);
  // Gün gün azalmaz (normal yürüyüşler)
  const dk = yuruyusler(l).filter((g) => !g.hareket.uzun).map((g) => g.hareket.dk);
  for (let i = 1; i < dk.length; i++) assert.ok(dk[i] >= dk[i - 1], `dakika azaldı: ${dk.join(', ')}`);
  // Tempo: 1.–3. hafta rahat, 4. hafta orta (DSÖ 150 dk/hafta); haftada en az 150 dk 4. haftada
  assert.deepEqual([1, 2, 3, 4].map((h) => yuruyusler(l).find((g) => g.hafta === h).hareket.tempo), ['rahat', 'rahat', 'rahat', 'orta']);
  assert.ok(yuruyusler(l).filter((g) => g.hafta === 4).reduce((t, g) => t + g.hareket.dk, 0) >= 105, '4. hafta yürüyüş (kuvvet hariç) ≥ 105 dk');
  // Hareketli (orta hareketli iş): bir basamak yukarı
  assert.deepEqual(haftaDk(kur({ ek: { aktivite: 1.55 } }).gunler, false), [[20], [25], [30], [30], [30]]);
});

test('Planım: öğrenme haftasında hedef dili yok; 2. haftadan kalori ve adım hedefi', () => {
  const { gunler } = kur({ gunOnce: 2 });
  for (const g of gunler.slice(0, 7)) {
    assert.equal(g.ogunler.ogrenme, true);
    assert.equal(g.ogunler.hedef, null, `${g.gun}. gün kalori hedefi yok`);
    assert.equal(g.ogunler.bant, null);
    assert.equal(g.adim.hedef, null, `${g.gun}. gün adım hedefi yok ("şu anki ortalaman")`);
    for (const m of [...metinler(g), ...Object.values(E.ogunYazilari(g))]) assert.doesNotMatch(m, /hedef/i, `${g.gun}. gün: "${m}"`);
  }
  const pl = calc.plan();
  for (const g of gunler.slice(7)) {
    assert.equal(g.ogunler.hedef, pl.hedef, `${g.gun}. gün hedef plandan`);
    assert.deepEqual(g.ogunler.bant, { alt: Math.round(pl.hedef * 0.95), ust: Math.round(pl.hedef * 1.05) });
    assert.ok(g.adim.hedef >= 3000 && g.adim.hedef <= 10000);
  }
  // Sıra 6b (tek kaynak): rehberli program açıkken ileri haftalar programın basamağı, +1.000/hafta (veri yok: 5.000
  // taban); 29–30. gün düşmez. Program kapalıysa son 7 gün + 500, haftada +500.
  assert.deepEqual([2, 3, 4, 5].map((h) => gunler.find((g) => g.hafta === h).adim.hedef), [6000, 7000, 8000, 9000]);
  assert.ok(gunler.slice(7).every((g) => g.adim.kaynak === 'program' && g.adim.artis === 1000));
  store.guncelle((s) => { s.program.aktif = false; });
  assert.deepEqual([2, 3, 4, 5].map((h) => calc.planGunleri().find((g) => g.hafta === h).adim.hedef), [5000, 5500, 6000, 6500]);
  store.guncelle((s) => { s.program.aktif = true; });
  // Dinlenme günü adım hedefini düşürmez
  for (const g of gunler.slice(7)) assert.equal(g.adim.hedef, gunler.find((x) => x.hafta === g.hafta).adim.hedef);
});

test('Planım: adım üst sınırı yaşa göre (60 altı 10.000, 60 ve üstü 8.000); plan ve adimHedefi aynı sayı', () => {
  const doldur = () => store.guncelle((s) => { for (let i = 1; i <= 19; i++) s.gunler[gunEkle(anahtar(), -i)] = { adim: 12000 }; });
  kur({ gunOnce: 19 }); doldur();
  assert.equal(calc.adimHedefi().hedef, 10000);
  assert.equal(calc.planGunu().adim.hedef, 10000);
  kur({ gunOnce: 19, ek: { yas: 64 } }); doldur();
  assert.equal(calc.adimHedefi().hedef, 8000, 'Sıra 6b: adimHedefi de 60 yaş üstünde 8.000 (tek kaynak)');
  assert.equal(calc.planGunu().adim.hedef, 8000, 'plan 60 yaş üstünde 8.000');
  assert.ok(calc.planGunleri().every((g) => g.adim.hedef == null || g.adim.hedef <= 8000));
});

test('Planım güvenliği: hamilelik ve emzirme (kayıt modu) açık yok, hareket "doktorunla belirlediğin"', () => {
  const { gunler } = kur({ ek: { cinsiyet: 'k', yas: 31, boy: 165, kilo: 72, hedefKilo: 64 }, saglik: { hamile: true }, gunOnce: 8 });
  for (const g of gunler) {
    assert.equal(g.kayit, true);
    assert.equal(g.risk, false);
    assert.equal(g.ogunler.hedef, null, `${g.gun}. gün kalori hedefi yok`);
    assert.equal(g.hareket.dk, null, 'dakika doktorla');
    assert.equal(g.hareket.tempo, null, 'tempo yok');
    assert.equal(g.hareket.doktor, g.hareket.tur !== 'dinlenme');
    assert.deepEqual(g.olcum, { tarti: (g.gun - 1) % 7 === 0, olcu: false, foto: false }, 'haftalık tartı; ölçü ve fotoğraf günü yok');
    const m = metinler(g);
    if (g.hareket.doktor) assert.match(m[0], /^Doktorunla belirlediğin/);
    assert.deepEqual(tara([...m, ...Object.values(E.ogunYazilari(g))].join('\n')), [], `${g.gun}. gün yasak kalıp`);
  }
  assert.equal(E.doktorKartiGerekli(), false);
});

test('Planım güvenliği: BKİ ≥ 40, kalp, şeker ilacı ve tansiyon: doktor kartı, rahat tempo, her kuvvet gününde dur', () => {
  const durumlar = [
    ['BKİ 41', { ek: { kilo: 145 } }],
    ['kalp', { saglik: { kalp: true } }],
    ['şeker ilacı', { saglik: { insulin: true } }],
    ['tansiyon', { saglik: { tansiyon: true } }],
  ];
  for (const [ad, k] of durumlar) {
    const { gunler } = kur(k);
    assert.ok(calc.planRiski(), ad);
    assert.equal(E.doktorKartiGerekli(), true, `${ad}: tek seferlik doktor kartı`);
    for (const g of gunler) {
      if (g.hareket.tur === 'yuruyus') assert.equal(g.hareket.tempo, 'rahat', `${ad} ${g.gun}. gün tempo`);
      assert.equal(g.hareket.dur, g.hareket.tur === 'kuvvet', `${ad} ${g.gun}. gün dur uyarısı`);
      const s = E.gunSatirlari(g)[0];
      assert.equal(s.uyari, g.hareket.tur === 'kuvvet' ? E.DUR_UYARISI : null);
      for (const m of metinler(g)) assert.doesNotMatch(m, /atla|koş/i, `${ad}: "${m}"`);
    }
    store.guncelle((s) => { s.profil.planDoktorGoruldu = true; });
    assert.equal(E.doktorKartiGerekli(), false, `${ad}: kapatılınca bir daha yok`);
  }
  assert.match(E.DOKTOR_KARTI.metin, /Yürüyüşe başlamak için doktor onayı gerekmez/);
  assert.match(E.DUR_UYARISI, /Göğüs ağrısı, nefes darlığı ya da baş dönmesi/);
  // Riski olmayan kişi: kart yok, 4. hafta orta tempo, dur uyarısı yok
  const { gunler } = kur();
  assert.equal(calc.planRiski(), false);
  assert.equal(E.doktorKartiGerekli(), false);
  assert.ok(gunler.every((g) => !g.hareket.dur));
  assert.equal(gunler.find((g) => g.hafta === 4 && g.hareket.tur === 'yuruyus').hareket.tempo, 'orta');
  // BKİ 39,9: risk değil (sınır 40)
  kur({ ek: { kilo: 130.7 } });
  assert.ok(calc.bki(130.7, 181) < 40 && !calc.planRiski());
});

test('Planım: su (hareket eki), ölçüm günleri, uyku ve doluluk', () => {
  const { bas, gunler } = kur({ gunOnce: 2 });
  const p = store.get().profil;
  const taban = calc.suHedefi(p, null);
  for (const g of gunler.filter((x) => x.gelecek)) {
    const dk = g.hareket.dk || 0;
    assert.equal(g.su.ml, calc.suHedefi(p, { hareket: dk ? [{ dk }] : [] }), `${g.gun}. gün su`);
    if (g.hareket.tur === 'dinlenme') assert.equal(g.su.ekMl, 0);
    else assert.ok(g.su.ekMl > 0);
  }
  // Bugün: Bugün'deki su kartıyla aynı sayı (yapılan hareketle)
  assert.equal(calc.planGunu().su.ml, calc.suHedefi(p, store.get().gunler[anahtar()]));
  assert.equal(calc.planGunu().su.ml, taban);
  // Ölçü günü başlangıç programındaki gibi (1, 14, 28; sonra 14 günde bir), fotoğraf ayda bir, tartı her gün
  assert.deepEqual(gunler.filter((g) => g.olcum.olcu).map((g) => g.gun), [1, 14, 28, 29]);
  assert.deepEqual(gunler.filter((g) => g.olcum.foto).map((g) => g.gun), [1, 29]);
  assert.ok(gunler.every((g) => g.olcum.tarti));
  // Uyku: 7–9 saat, yatış = kalkış − 8 saat; kayıt yoksa 07:00 → 23:00
  assert.deepEqual(gunler[0].uyku, { alt: 7, ust: 9, kalkis: '07:00', yatis: '23:00', varsayilan: true });
  store.guncelle((s) => { s.saglikVeri = { ...(s.saglikVeri || {}), uyku: [{ t: gunEkle(anahtar(), -1), yatis: '00:10', kalkis: '06:40', saat: 6.5 }, { t: anahtar(), yatis: '23:50', kalkis: '06:50', saat: 7 }] }; });
  assert.deepEqual(calc.planGunu().uyku, { alt: 7, ust: 9, kalkis: '06:45', yatis: '22:45', varsayilan: false });
  assert.equal(E.gunSatirlari(calc.planGunu()).at(-1).alt, "Ortalama kalkışın 06:45: 22:45'te yat.");
  assert.deepEqual(['23:00', '07:00', '06:30', '21:40', '06:50', '10:00', '00:00'].map(E.saatEkli), ["23:00'te", "07:00'de", "06:30'da", "21:40'ta", "06:50'de", "10:00'da", "00:00'da"]);
  // Doluluk: bugün tartı + su hedefi + adım → oran; gelecek günde durum yok
  store.guncelle((s) => { s.tarti = [{ t: anahtar(), kg: 113.5 }]; s.gunler[anahtar()] = { ...(s.gunler[anahtar()] || {}), su: 4000, adim: 4000 }; });
  const d = calc.planGunu().durum;
  assert.equal(d.su, true); assert.equal(d.olcum, true); assert.equal(d.adim, true, '1. hafta: adım girmek yeter');
  assert.equal(calc.planGunu(gunEkle(bas, 10)).durum, null);
  assert.ok(gunler.filter((g) => !g.gelecek).every((g) => g.durum && g.durum.oran >= 0 && g.durum.oran <= 1));
  assert.equal(E.tonu({ gelecek: false, durum: { oran: 1 } }), 3);
  assert.equal(E.tonu({ gelecek: false, durum: { oran: 0.5 } }), 2);
  assert.equal(E.tonu({ gelecek: false, durum: { oran: 0.25 } }), 1);
  assert.equal(E.tonu({ gelecek: true, durum: null }), null);
});

test('Planım: haftalık menüden öğünler; menü yoksa boş', () => {
  const { bas } = kur({ gunOnce: 10 });
  assert.equal(calc.planGunu().ogunler.slotlar, null);
  const slot = { kahvalti: [{ t: 'menemen', m: 1 }], ogle: [], aksam: [], ara: [] };
  store.guncelle((s) => { s.haftalikPlan = { bas: anahtar(), tohum: 0, hedef: 2020, gunler: { [anahtar()]: slot }, kayit: {}, isaret: {} }; });
  assert.deepEqual(calc.planGunu().ogunler.slotlar, slot);
  assert.equal(calc.planGunu(gunEkle(bas, 12)).ogunler.slotlar, null);
});

test('Bugün: "Bugünün planı" görev kartının hemen altında; 4 gösterge ve 30 gün, yazı değer ya da tek kelime', async () => {
  const { ortak } = await import('../js/ortak.js');
  const bugunV = await import('../js/views/bugun.js');
  const ciz = () => { ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; bugunV.render(kok); return kok.innerHTML; };
  const satirOf = (h) => /<section class="kart plan-satir"[\s\S]*?<\/section>/.exec(h)?.[0] || '';
  kur({ gunOnce: 10 });
  const h = ciz();
  const gorev = h.indexOf('gorev-satir'), plan = h.indexOf('plan-satir'), adim = h.indexOf('kutu-adim');
  assert.ok(gorev > 0 && plan > gorev && plan < adim, `sıra: görev ${gorev}, plan ${plan}, adım ${adim}`);
  assert.doesNotMatch(h.slice(h.indexOf('</section>', gorev), h.indexOf('<section class="kart plan-satir"')), /<section/, 'görev kartı ile plan satırı arasında başka kart yok');
  const s = satirOf(h);
  // Sıra 6b (K8 kararı): hareket ve su simge + sayı; adım, ölçü ve 30 gün yalnız simge (en çok 4 kelime, sira6b.test.mjs)
  assert.deepEqual([...s.matchAll(/data-plan="([a-z0-9]+)"/g)].map((m) => m[1]), ['hareket', 'su', 'adim', 'olcum', '30']);
  const yazilar = [...s.matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1]);
  const pg = calc.planGunu();
  assert.equal(yazilar.length, 2);
  assert.equal(yazilar[1], `${String(pg.su.ml / 1000).replace('.', ',')} L`);
  assert.match(s, new RegExp(`data-plan="adim" aria-label="Adım: ${pg.adim.hedef.toLocaleString('tr-TR').replace('.', '\\.')}`));
  assert.match(s, /data-plan="30" aria-label="30 günlük planı aç"/);
  for (const y of yazilar) assert.ok(y.split(/\s+/).length <= 2, `"${y}" değer ve tek kelimeden uzun`);
  assert.match(s, /aria-label="Bugünün planı"/);
  // Plan 30 günle sınırlı: 31. günde satır yok
  kur({ gunOnce: 30 });
  assert.equal(satirOf(ciz()), '');
  // Hamilelik: hareket "Doktorla", yasak kalıp yok (görünür yazı ve ekran okuyucu etiketleri)
  kur({ ek: { cinsiyet: 'k', yas: 31, boy: 165, kilo: 72, hedefKilo: 64 }, saglik: { hamile: true }, gunOnce: 8 });
  const hs = satirOf(ciz());
  if (calc.planGunu().hareket.tur !== 'dinlenme') assert.match(hs, /<b>Doktorla<\/b>/);
  assert.deepEqual(tara(hs.replace(/<[^>]+>/g, '\n')), []);
  assert.deepEqual(tara([...hs.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join('\n')), []);
});
