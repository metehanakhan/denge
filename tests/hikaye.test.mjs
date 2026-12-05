// Hikâye kartları (Prompt A): içerik kuralları ve kapsam. Her konuda 2–5 kart, başlık ≤ 7 kelime, metin ≤ 140 karakter
// (en çok 2 cümle), küçük not ≤ 1 cümle, her kartta görsel; kişisel sayılar kullanıcının planından (Deniz: 2.120 / 153 g).
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const { konular, konuBul } = await import('../js/hikayeler.js');
const { BILGI_KARTLARI, SOZLUK, PROGRAM, TUM_BOLGELER, rutinGorevleri } = await import('../js/content.js');
const { plan } = await import('../js/calc.js');
const { hedefler } = await import('../js/yonlendir.js');
const HEDEFLER = hedefler();

function ornekProfil(ek = {}) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, ...ek }); });
}
const cumle = (x) => (x.match(/[.!?…](\s|$)/g) || []).length;

test('her konu 2–5 kart; başlık ≤ 7 kelime, metin ≤ 140 karakter ve ≤ 2 cümle, küçük not ≤ 1 cümle, her kartta görsel', () => {
  ornekProfil();
  const l = konular();
  assert.ok(Object.keys(l).length >= 60, 'konu sayısı ' + Object.keys(l).length);
  for (const [id, k] of Object.entries(l)) {
    assert.ok(k.ad, id);
    assert.ok(k.kartlar.length >= 2 && k.kartlar.length <= 5, `${id}: ${k.kartlar.length} kart`);
    k.kartlar.forEach((c, i) => {
      const yer = `${id} #${i + 1}`;
      assert.ok(c.baslik.split(/\s+/).length <= 7, `${yer} başlık: ${c.baslik}`);
      assert.ok(c.metin.length <= 140, `${yer} metin ${c.metin.length}: ${c.metin}`);
      assert.ok(cumle(c.metin) <= 2, `${yer} cümle: ${c.metin}`);
      if (c.kucuk) assert.ok(cumle(c.kucuk) <= 1, `${yer} küçük: ${c.kucuk}`);
      assert.ok(/<svg|<img/.test(c.gorsel || ''), `${yer} görsel yok`);
      assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(c.baslik + c.metin + (c.gorsel || '')), `${yer} emoji`);
      if (c.eylem) assert.ok(c.eylem.ad && (typeof c.eylem.calistir === 'function' || HEDEFLER.includes(c.eylem.yonlendir)), `${yer} eylem`);
    });
  }
});

test('kişisel sayılar plandan: Deniz profilinde 2.120 kcal ve 153 g; profil değişince sayılar değişir', () => {
  ornekProfil();
  const pl = plan();
  assert.equal(pl.hedef, 2120);
  assert.equal(pl.protein, 153);
  const l = konular();
  assert.equal(l.kalori.kartlar[2].baslik, 'Senin günlük bütçen: 2.120 kcal');
  assert.match(l.kalori.kartlar[2].gorsel, /2\.120/);
  assert.equal(l.protein.kartlar[2].baslik, 'Hedefin: günde 153 g');
  assert.match(l['kurulum-hesap'].kartlar[2].baslik, /2\.120 kcal/);
  // Başka bir profil: sabit yazılmış sayı kalmasın
  ornekProfil({ kilo: 90, hedefKilo: 75, boy: 170, cinsiyet: 'k' });
  const l2 = konular();
  const pl2 = plan();
  assert.notEqual(pl2.hedef, 2120);
  assert.ok(!JSON.stringify(Object.values(l2).flatMap((k) => k.kartlar.map((c) => c.baslik + c.metin))).includes('2.120'), '2.120 sabit yazılmış');
  assert.match(l2.kalori.kartlar[2].baslik, new RegExp(pl2.hedef.toLocaleString('tr-TR').replace('.', '\\.')));
  // Kurulumda henüz kaydedilmemiş plan
  const ozel = konuBul('kurulum-hesap', { p: { ...store.get().profil, kilo: 130 }, pl: { ...pl, hedef: 2345, tdee: 3300, bmr: 2400, acik: 955 } });
  assert.match(ozel.kartlar[2].baslik, /2\.345/);
});

test('kapsam: her bilgi kartı, her terim, "Nasıl?"ı olan her görev ve her ölçü bölgesi bir hikâye', () => {
  ornekProfil();
  const l = konular();
  for (const k of BILGI_KARTLARI) assert.ok(l[k.id], 'bilgi kartı ' + k.id);
  for (const id of Object.keys(SOZLUK)) assert.ok(l['sozluk-' + id], 'terim ' + id);
  const gorevler = new Map();
  for (const g of PROGRAM.flatMap((x) => x.gorevler)) if (g.nasil) gorevler.set(g.id, g);
  for (let gun = 1; gun <= 28; gun++) for (let hg = 0; hg < 7; hg++) for (const bakim of [false, true]) for (const g of rutinGorevleri(gun, hg, { bakim, ayinGunu: gun }).gorevler) if (g.nasil) gorevler.set(g.id, g);
  for (const id of gorevler.keys()) assert.ok(l['gorev-' + id], 'görev "Nasıl?" ' + id);
  for (const r of TUM_BOLGELER) {
    const k = l['olcu-' + r.id];
    assert.ok(k, 'bölge ' + r.id);
    if (!r.giyim) assert.ok(k.kartlar.filter((c) => c.gorsel.includes(`yakin/e-${r.id}-`)).length >= 2, r.id + ': 3B manken yakın çekimleri');
  }
  assert.ok(l['olcu-bel'].kartlar.some((c) => c.baslik === 'Nefesini tutma'));
  for (const id of ['olcum-genel', 'kurulum-hesap', 'hosgeldin', 'neden-plato', 'neden-yagsiz', 'neden-sicrama']) assert.ok(l[id], id);
  assert.ok(l['olcum-genel'].kartlar.every((c) => c.gorsel.includes('<img')), 'Doğru ölçü için: mankenin kendisi');
});

test('eylemsiz bölge hikâyesi (ölçü kartının içinden açılır): son kartta düğme yok', () => {
  ornekProfil();
  assert.ok(konuBul('olcu-bel').kartlar.at(-1).eylem);
  assert.ok(!konuBul('olcu-bel', { eylemsiz: true }).kartlar.some((c) => c.eylem));
});

test('A2 rehberleri: son kartta yönlendirme (Sonra + asıl eylem), Health Sync ücretsiz denmez', () => {
  ornekProfil();
  const l = konular();
  for (const id of ['rehber-saat', 'rehber-bildirim', 'rehber-kamera', 'rehber-pil']) {
    assert.equal(l[id].tur, 'rehber', id);
    const son = l[id].kartlar.at(-1);
    assert.ok(son.eylem?.yonlendir && HEDEFLER.includes(son.eylem.yonlendir), id + ' son kart yönlendirmesi');
  }
  assert.equal(l['rehber-saat'].kartlar.length, 4);
  assert.equal(l['rehber-saat'].kartlar.at(-1).eylem.yonlendir, 'hcIzin');
  const metin = JSON.stringify(l['rehber-saat'].kartlar.map((k) => k.metin + (k.kucuk || '')));
  assert.ok(!/ücretsiz/i.test(metin) && /deneme/i.test(metin), 'Health Sync: deneme süresi, sonra ücretli');
  for (const h of ['hcIzin', 'hcYukle', 'healthSync', 'huaweiHealth', 'bildirim', 'alarm', 'kamera', 'pil']) assert.ok(HEDEFLER.includes(h), h);
});


test('kurulum sonu (Prompt D): plan hikâyesi 3 kart, kişisel projeksiyon çizgisi, son düğme "Hedefime söz veriyorum"', async () => {
  const t = { cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, saglik: {}, deneyim: 'yok' };
  const k = konular({ p: t, pl: plan({ ...t, uyarlanabilir: false }) })['plan-ozet'];
  assert.equal(k.kartlar.length, 3);
  assert.equal(k.tur, 'rehber');
  assert.match(k.kartlar[0].baslik, /2\.120 kcal/);
  assert.match(k.kartlar[1].baslik, /İlk hafta sadece yaz/);
  const yol = k.kartlar[2].gorsel.match(/<path[^>]*d="(M[^"]+)"/)[1];
  assert.ok(yol.split('L').length > 20, 'haftalık noktalardan çizilmiş yol');
  assert.match(k.kartlar[2].baslik, /Seni ne bekliyor: \S+ \d{4}/);
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../js/views/kurulum.js', import.meta.url), 'utf8'), /Hedefime söz veriyorum/);
});

// Birim kuralı (KIMLIK.md): kart pencere çizimlerinde büyük sayı birimiyle aynı satırda (tspan.hk-birim)
test('birim: hikâye çizimlerindeki büyük sayıların yanında birim var', () => {
  const kotu = [];
  for (const [id, k] of Object.entries(konular())) {
    for (const [i, c] of k.kartlar.entries()) {
      // Adım sıra numarası (hk-sira, "2. adım") ölçü değildir
      for (const m of String(c.gorsel || '').matchAll(/<text(?![^>]*hk-sira)[^>]*font-size="(\d+)"[^>]*>([^<]*)(<tspan class="hk-birim"[^>]*>[^<]+<\/tspan>)?<\/text>/g)) {
        const [, boy, metin, birim] = m;
        if (+boy >= 28 && /^[~≈+−-]?[\d.,]+$/.test(metin.trim()) && !birim) kotu.push(`${id} #${i + 1}: ${metin}`);
      }
    }
  }
  assert.deepEqual(kotu, []);
});

// Denetim 8 A4: öğrenme haftasında kalori (?) kartı "kaldı" demez; hedef Bugün göstergesiyle aynı kaynaktan (plan + hareket payı)
test('A4: kalori (?) kartı 1. haftada "sadece yaz" ve ≈hedef, "kaldı" yok', async () => {
  const { anahtar, gunEkle } = await import('../js/store.js');
  const { hareketEki } = await import('../js/calc.js');
  ornekProfil();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: gunEkle(anahtar(), -2), isaret: {}, kutlanan: {} }; });
  const hedef = plan().hedef + hareketEki(anahtar()).kcal;
  const k = konular()['sozluk-kcal'].kartlar[2];
  assert.equal(k.baslik, '1. hafta: sadece yaz');
  assert.match(k.metin, new RegExp(`2\. haftada.*≈${hedef.toLocaleString('tr-TR').replace('.', '\.')} kcal`));
  assert.ok(!/kaldı/i.test(k.baslik + k.metin + k.gorsel), '1. haftada "kaldı" dili');
});

test('A4: kalori (?) kartı 2. haftada kalan bütçeyi söyler', async () => {
  const { anahtar, gunEkle } = await import('../js/store.js');
  const { hareketEki } = await import('../js/calc.js');
  ornekProfil();
  store.guncelle((s) => { s.program = { aktif: true, baslangic: gunEkle(anahtar(), -9), isaret: {}, kutlanan: {} }; });
  const hedef = plan().hedef + hareketEki(anahtar()).kcal;
  const k = konular()['sozluk-kcal'].kartlar[2];
  assert.equal(k.baslik, `Bugün ${hedef.toLocaleString('tr-TR')} kcal kaldı`);
  assert.match(k.metin, /Günlük bütçen/);
});

// Denetim 8 B: görsel metnin anlattığını gösterir; kişisel sayılar mevcut hesaplardan; görselde olmayana atıf yok
test('Denetim 8 B: BKİ skalası, enerji yığını, kuvvet gün sayısı ve atıflar', async () => {
  const { bki } = await import('../js/calc.js');
  const { haftaPlani, antrenmanHaftasi } = await import('../js/antrenman.js');
  ornekProfil();
  const l = konular();
  const pl = plan();
  const b = bki(120, 188).toFixed(1).replace('.', ',');
  assert.match(l['sozluk-bki'].kartlar[1].gorsel, new RegExp(`sen ${b}`), 'BKİ ▼ kişinin değeri');
  const bmr = pl.bmr.toLocaleString('tr-TR').replace('.', '\.');
  assert.match(l['sozluk-harcama'].kartlar[0].gorsel, new RegExp(`${bmr} kcal`), 'günlük harcama yığını BMR ile');
  assert.match(l['kurulum-hesap'].kartlar[0].gorsel, /dinlenme/);
  const gun = haftaPlani(antrenmanHaftasi() || 1).gun;
  const k = l['sozluk-kuvvet'].kartlar[1];
  assert.equal(k.baslik, `Haftada ${gun} gün, ~20 dakika`);
  assert.match(k.gorsel, new RegExp(`haftada ${gun} gün`));
  const tum = Object.values(l).flatMap((x) => x.kartlar);
  assert.ok(!tum.some((c) => /Grafikteki|Şeritteki üçgen/.test(c.metin) && !/<polygon|g-denge-plan|stroke-dasharray/.test(c.gorsel)), 'görselde olmayan şeye atıf');
  // Pil (yakıt) çizimi kalktı; Venn (giren/harcanan daireleri) kalktı
  assert.ok(!tum.some((c) => /hk-p2/.test(c.gorsel)), 'Venn şeması kaldı');
  assert.ok(!l['sozluk-vucutyagi'].kartlar[0].metin.includes('göbek'), 'tek terim: karın');
});
