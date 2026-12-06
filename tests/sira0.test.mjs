// Sıra 0 (P0-1, güvenlik): hamilelik ya da emzirme seçiliyse Kiloa yalnız kayıt aracıdır. plan() açık vermez (hedef =
// formülle harcama), görevler kayıt odaklıdır, hiçbir metinde açık, kcal "kaldı", "aşma", kilo hedefi, haftalık kayıp tahmini
// ve hız yoktur. Profiller yapay (kişinin gerçek ölçüsü değil). Çalıştır: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle, gun } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const { konular } = await import('../js/hikayeler.js');
const { KAYIT, KAYIT_PROGRAMI, PROGRAM } = await import('../js/content.js');
const koc = await import('../js/koc.js');
const mod = await import('../js/mod.js');
const { raporVerisi, raporHtml } = await import('../js/rapor.js');
const { bildirimPlani } = await import('../js/bildirim.js');
const { tara, ulasilir } = await import('../tools/hamile-yasak.mjs');
const { HAMILE_PROFIL, HAMILE_TARTI } = await import('../tools/profiller.mjs');

const JS = join(import.meta.dirname, '..', 'js');
const oku = (f) => readFileSync(join(JS, f), 'utf8');

// Üç yapay kullanıcı: kurulumdaki tek seçenek ("Hamileyim ya da emziriyorum") aynı bayrağı (saglik.hamile) açar.
// "ikisi" hem hamile hem emziren biri; ayrıca şeker ilacı ve tansiyon var (güvenlik sınırları bu kullanıcıda da dokunulmaz).
const PROFILLER = {
  hamile: { ...HAMILE_PROFIL, kilo: HAMILE_TARTI.at(-1) },
  emziren: { cinsiyet: 'k', yas: 29, boy: 170, kilo: 84, hedefKilo: 66, aktivite: 1.2, hiz: 1, deneyim: 'yok', saglik: { hamile: true } },
  ikisi: { cinsiyet: 'k', yas: 36, boy: 158, kilo: 95, hedefKilo: 60, aktivite: 1.375, hiz: 1, deneyim: 'yok', saglik: { hamile: true, insulin: true, diyabet: true, tansiyon: true } },
};
// Program günleri: 1. hafta (3. gün), 2. hafta (8. ve 10. gün), 5. hafta (31. gün, rutin)
const HAFTALAR = { 1: 3, 2: 10, 5: 31 };

function kur(ad, programGunu) {
  const bugun = anahtar();
  const bas = gunEkle(bugun, -(programGunu - 1));
  store.sifirla();
  store.guncelle((s) => {
    s.profil = { ...s.profil, ...PROFILLER[ad], saglik: { ...PROFILLER[ad].saglik }, uyarlanabilir: true, kurulum: true, baslangicKilo: PROFILLER[ad].kilo, baslangicTarih: bas };
    s.program = { aktif: true, baslangic: bas, isaret: {}, kutlanan: {} };
    // Tartı her 3 günde bir, gebelikte beklendiği gibi biraz artıyor; her gün yazılmış ve tamamlanmış 2.300 kcal
    s.tarti = [];
    for (let i = 0; i < programGunu; i += 3) s.tarti.push({ t: gunEkle(bas, i), kg: PROFILLER[ad].kilo + i * 0.03 });
  });
  for (let i = 0; i < programGunu; i++) {
    const a = gunEkle(bas, i);
    store.guncelle(() => { const g = gun(a); g.ogun.kahvalti = [{ id: 'k' + i, ad: 'Örnek öğün', k: 2300, p: 90, c: 280, f: 85 }]; g.ogun.ogle = [{ id: 'o' + i, ad: 'Örnek', k: 0 }]; g.ogun.aksam = [{ id: 'a' + i, ad: 'Örnek', k: 0 }]; g.tamam = i < programGunu - 1; g.adim = 14000; });
  }
  return { bugun, bas };
}
// Hikâye kartlarının bütün yazıları (başlık, metin, not, düğme, çizimdeki <text>)
const kartMetni = (k) => [k.baslik, k.metin, k.kucuk || '', k.eylem?.ad || '', ...[...String(k.gorsel || '').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1])].join('\n');

for (const ad of Object.keys(PROFILLER)) {
  for (const [hafta, gunNo] of Object.entries(HAFTALAR)) {
    test(`${ad}, ${hafta}. hafta: plan açık vermez, hedef = harcama, güvenlik sınırları aynı`, () => {
      const { bugun } = kur(ad, gunNo);
      const p = store.get().profil;
      const pl = calc.plan();
      const taban = p.cinsiyet === 'k' ? 1200 : 1500;
      assert.equal(calc.kayitModu(), true);
      assert.equal(pl.kayit, true);
      assert.equal(pl.acik, 0, 'açık 0');
      assert.equal(pl.haftalikKg, 0, 'haftalık kayıp 0');
      assert.equal(pl.tdeeKaynak, 'formul', 'gebelikte tartı trendi harcamayı yanıltır: yalnız formül');
      assert.equal(pl.tdee, Math.round(calc.tdeeFormul(p)));
      assert.equal(pl.hedef, Math.round(Math.max(taban, calc.tdeeFormul(p)) / 10) * 10, 'hedef = harcama (10a yuvarlı)');
      assert.ok(pl.hedef >= taban, 'kalori tabanı korunur');
      assert.equal(pl.kontrol, null, 'haftalık kontrol yok');
      assert.equal(calc.tahmin(), null, 'varış tahmini yok');
      assert.equal(calc.kiloKoridoru(p, store.get(), store.get().tarti[0].t, bugun), null, 'kilo koridoru yok');
      assert.equal(calc.hizliKayip(bugun), null);
      // Gösterge yalnız yeneni yazar; sağ alttaki yazı harcama, "hedef" ya da "kaldı" değil
      assert.equal(pr.sadeceKayit(bugun), true);
      assert.equal(pr.gostergeHedefi(bugun, pl), pl.hedef, 'gösterge ölçeği harcama (hareket payı yok)');
      assert.equal(pr.soluHedefYazisi(pl), `Harcaman ≈${pl.hedef.toLocaleString('tr-TR')} kcal`);
      assert.deepEqual(tara(pr.soluHedefYazisi(pl)), []);
    });

    test(`${ad}, ${hafta}. hafta: görevler kayıt odaklı; "hedefi aşma" yok`, () => {
      const { bugun } = kur(ad, gunNo);
      // Sıra 9 / P1-10: yüksek tansiyonda haftalık tansiyon ölçümü de kayıt görevidir (kilo verme görevi değil)
      const izinli = new Set(['tarti', 'yaz', 'tamam', 'su', 'ozet', 'doktor', 'tansiyon']);
      for (let i = 0; i < 7; i++) {
        const a = gunEkle(bugun, i);
        const gg = pr.gununGorevleri(a);
        assert.ok(gg, 'görev var');
        for (const g of gg.gorevler) {
          assert.ok(izinli.has(g.id), `kayıt dışı görev: ${g.id}`);
          assert.notEqual(g.kontrol, 'hedef');
        }
        const metin = [gg.baslik, gg.not || '', gg.hafta?.ad || '', gg.hafta?.amac || '', ...gg.gorevler.flatMap((g) => [pr.gorevMetni(g, a), g.nasil || ''])].join('\n');
        assert.deepEqual(tara(metin), [], `görev metni (${a})`);
        assert.ok(!pr.gorevKonulari(a).has('kalori'), 'görev konularında kalori bütçesi yok');
      }
      // "hedef" görevi işaretlenmez, kayıt görevleri veriden işaretlenir
      assert.equal(pr.gorevTamam({ id: 'yaz', kontrol: 'ogunler3' }, gunEkle(bugun, -1)), true);
    });

    test(`${ad}, ${hafta}. hafta: koç kuralları, modlar ve hikâyeler kilo verme dili taşımaz`, () => {
      const { bugun } = kur(ad, gunNo);
      const s = store.get();
      assert.equal(koc.erkenYanit(bugun), null, 'erken yanıt kartı yok');
      assert.equal(koc.plato(bugun), null, 'plato kartı yok');
      assert.equal(koc.beklentiAraligi(bugun), null, 'hedef tarihi yok');
      assert.equal(koc.suAciklamasi(bugun), null);
      assert.equal(mod.molaOnerisi(s, bugun), false, 'diyet molası önerisi yok');
      assert.equal(mod.bakimOnerisi(s), false, 'hedefe ulaştın kartı yok');
      const l = konular();
      for (const [id, k] of Object.entries(l)) {
        if (!ulasilir(id)) continue;
        for (const kart of k.kartlar || []) assert.deepEqual(tara(kartMetni(kart)), [], `hikâye ${id}: ${kart.baslik}`);
      }
      // Kurulumdaki "Nasıl hesapladık?" ve plan özeti, kurulum taslağıyla
      const p = { ...s.profil };
      const ks = konular({ p, pl: calc.plan({ ...p, uyarlanabilir: false }) });
      for (const id of ['kurulum-hesap', 'plan-ozet', 'sozluk-kcal', 'kalori']) for (const kart of ks[id].kartlar) assert.deepEqual(tara(kartMetni(kart)), [], `kurulum ${id}`);
      // Kayıt modundaki yeni kartlar hikâye kurallarına uyar (başlık ≤ 7 kelime, metin ≤ 140 karakter, ≤ 2 cümle, not ≤ 1 cümle)
      const cumle = (x) => (x.match(/[.!?…](\s|$)/g) || []).length;
      for (const id of ['kalori', 'protein', 'sozluk-kcal', 'kurulum-hesap', 'harcama-nasil', 'plan-ozet', 'hosgeldin', 'gorev-tamam']) {
        for (const kart of (id === 'kurulum-hesap' || id === 'plan-ozet' ? ks : l)[id].kartlar) {
          assert.ok(kart.baslik.split(/\s+/).length <= 7, `${id}: başlık uzun: ${kart.baslik}`);
          assert.ok(kart.metin.length <= 140 && cumle(kart.metin) <= 2, `${id}: metin uzun: ${kart.metin}`);
          if (kart.kucuk) assert.ok(cumle(kart.kucuk) <= 1, `${id}: not uzun`);
          assert.ok(kart.gorsel, `${id}: görsel yok`);
        }
      }
    });
  }

  test(`${ad}: rapor ve bildirimler hedef kilo, açık ya da hız yazmaz`, () => {
    kur(ad, 10);
    const r = raporVerisi(1);
    assert.equal(r.kisi.hedefKilo, null);
    assert.equal(r.kisi.kayit, true);
    const metin = raporHtml(r).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '\n');
    assert.deepEqual(tara(metin), []);
    assert.match(metin, /kilo verme hedefi yok/);
    assert.deepEqual(tara(bildirimPlani(new Date(), 14).flatMap((x) => [x.baslik, x.metin]).join('\n')), []);
  });
}

test('kayıt programı 28 gün, her gün kayıt görevi; kilo verme programıyla aynı uzunlukta', () => {
  assert.equal(KAYIT_PROGRAMI.length, PROGRAM.length);
  for (const g of KAYIT_PROGRAMI) {
    assert.ok(g.gorevler.some((x) => x.id === 'yaz'), g.baslik);
    assert.ok(g.gorevler.every((x) => x.kontrol !== 'hedef'));
  }
  assert.deepEqual(tara([KAYIT.baslik, KAYIT.cumle, KAYIT.not].join('\n')), []);
  assert.match(KAYIT.cumle, /kilo vermeye yönelik hedef koymuyoruz/);
});

test('öbür kullanıcıların hesabı değişmez: §4 referans 2.120, kadın taban 1.200, açık tavanları', () => {
  store.sifirla();
  const ref = { cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, uyarlanabilir: false, saglik: {} };
  assert.equal(calc.plan(ref).hedef, 2120);
  assert.equal(calc.plan(ref).kayit, undefined);
  // Aynı kişi hamilelik seçerse hedef harcamaya çıkar, açık 0
  const h = calc.plan({ ...ref, cinsiyet: 'k', saglik: { hamile: true } });
  assert.equal(h.acik, 0);
  // Kadın, hamile değil: taban 1.200 ve açık ≤ 1.000 / ≤ %30 korunur
  const k = calc.plan({ cinsiyet: 'k', yas: 60, boy: 150, kilo: 60, hedefKilo: 50, aktivite: 1.2, hiz: 1, uyarlanabilir: false, saglik: {} });
  assert.ok(k.hedef >= 1200);
  assert.ok(k.acik <= 1000 && k.acik <= k.tdee * 0.3 + 10);
  // Şeker ilacı (hamile değil): açık ≤ %20 ve ≤ 500
  const ins = calc.plan({ ...ref, saglik: { insulin: true } });
  assert.ok(ins.acik <= 500 && ins.acik <= ins.tdee * 0.2 + 1);
});

test('kurulum: hamilelikte hız ekranı atlanır; plan ekranı "hedef koymuyoruz" der, söz düğmesi yok', async () => {
  const k = oku('views/kurulum.js');
  // 1.15.0 (Y4): numaralı ekranlar "n / 10"; hamilelikte hız atlanır → "n / 9"
  const kur = await import('../js/views/kurulum.js');
  const hamile = { cinsiyet: 'k', saglik: { hamile: true } };
  assert.equal(kur.atlanir('hiz', hamile), true);
  assert.equal(kur.atlanir('hiz', { cinsiyet: 'k', saglik: {} }), false);
  assert.equal(kur.atlanir('saglik', hamile), false);
  const i = kur.EKRANLAR.indexOf('saglik');
  assert.equal(kur.ilerleme(i, hamile).toplam, kur.ilerleme(i).toplam - 1);
  assert.equal(kur.ilerleme(i, hamile).no, kur.ilerleme(i, hamile).toplam, 'sağlık son numaralı soru');
  assert.match(k, /adim\+\+; if \(atlanir\(EKRANLAR\[adim\], t\)\) adim\+\+;/, 'ileri giderken hız atlanır');
  assert.match(k, /if \(atlanir\(EKRANLAR\[adim\], t\)\) adim--;/, 'geri dönerken hız atlanır');
  assert.match(k, /if \(pl\.kayit\) return `<h1 class="k-soru karsilama">Planın hazır<\/h1>[\s\S]*?\$\{KAYIT\.cumle\}[\s\S]*?Başlayalım<\/button>'\)\}`;/);
  // Doktor notu "açık" kelimesini kullanmaz
  const kayitNotu = /if \(kayitModu\(p\)\) \{([\s\S]*?)return n;/.exec(k)[1];
  assert.deepEqual(tara(kayitNotu.replace(/n\.push\('|'\);/g, '\n')), []);
});

test('Y4 (1.15.0): "Koçun seni tanısın" kayıt modunda kilo verme ve deneyim sorusunu sormaz', () => {
  const bugun = anahtar();
  store.sifirla();
  store.guncelle((s) => {
    s.profil = { ...s.profil, ...PROFILLER.hamile, saglik: { hamile: true }, kurulum: true, baslangicTarih: bugun, tanis: {} };
    s.program = { aktif: true, baslangic: bugun, isaret: {}, kutlanan: {} };
  });
  const sorulan = [];
  for (let i = 0; i < 6; i++) {
    const q = pr.tanisSorusu(bugun, store.get(), { bildirim: true });
    if (!q) break;
    sorulan.push(q.id);
    store.guncelle((s) => { s.profil.tanis[q.id] = '2000-01-01'; });
  }
  assert.deepEqual(sorulan, ['bildirim', 'saat']);
  // Görev listesinde soru en başta, kalanı kayıt görevleri
  store.guncelle((s) => { s.profil.tanis = {}; });
  const gg = pr.gununGorevleri(bugun);
  assert.ok(gg.gorevler.slice(1).every((g) => ['tarti', 'yaz', 'tamam', 'su', 'ozet', 'doktor'].includes(g.id)));
});

test('İlerleme: hedefe yolculuk yerine "Doktorunla belirlediğin plan"; enerji dengesi ve kas koruma yok', () => {
  const k = oku('views/ilerleme.js');
  assert.match(k, /const tahminKart = kayit \? `[\s\S]*?\$\{KAYIT\.baslik\}/);
  assert.match(k, /const dengeKart = dunT\.kayit && !kayit \?/);
  assert.match(k, /const kasKart = !kasIc \|\| kayit \?/);
  assert.equal(KAYIT.baslik, 'Doktorunla belirlediğin plan');
});
