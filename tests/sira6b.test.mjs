// Sıra 6b (Planım ekleri, koordinatör DÜZELT 09:05): (a) tek kaynak adım hedefi ve yaşa göre üst sınır (59, 60, 61 yaş);
// (b) "Bugünün planı" satırı en çok 4 kelime; (c) 30 gün takviminde ay adı ve durum anahtarı; (d) plan bitince
// "30 gün tamam". Kişiler §4 referans kişisinden türetilmiş yapay profiller (gerçek ölçü yok). Çalıştır: node --test tests/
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
globalThis.history = { pushState() {}, replaceState() {}, back() {}, state: null };
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const an = await import('../js/antrenman.js');
const adimEkran = await import('../js/adimEkran.js');
const E = await import('../js/planEkran.js');
const bugunV = await import('../js/views/bugun.js');
const { tara } = await import('../tools/hamile-yasak.mjs');

// §4 referans kişisi; program bugünden gunOnce gün önce başladı; adim verilirse plan başından düne kadar her gün o kadar adım
function kur({ yas = 35, ek = {}, saglik = {}, gunOnce = 21, adim = null, program = true } = {}) {
  store.sifirla();
  const bugun = anahtar();
  const bas = gunEkle(bugun, -gunOnce);
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, uyarlanabilir: true, baslangicTarih: bas, ...ek, saglik });
    s.program = { aktif: program, baslangic: bas, isaret: {}, kutlanan: {} };
    s.antrenman = { baslangic: null, gecmis: [] };
    if (adim) for (let i = 0; i < gunOnce; i++) s.gunler[gunEkle(bas, i)] = { adim };
  });
  return { bugun, bas };
}
// K8 kelime düzeni (tools/kelime-butcesi.mjs)
const KELIME = /[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu;
const gorunurKelime = (h) => (h.replace(/<[^>]+>/g, ' ').match(KELIME) || []).length;

// ---------- (a) Tek kaynak adım hedefi ----------
test('6b/a: üst sınır yaşa göre; 59 yaş 10.000, 60 ve 61 yaş 8.000 (Paluch 2022)', () => {
  assert.equal(calc.adimUstSiniri({ yas: 59 }), 10000);
  assert.equal(calc.adimUstSiniri({ yas: 60 }), 8000);
  assert.equal(calc.adimUstSiniri({ yas: 61 }), 8000);
  assert.equal(calc.adimUstSiniri({}), 10000, 'yaş yoksa 10.000');
});

test('6b/a: program kapalıyken (son 7 gün + 500) adimHedefi yaşa göre sınırlanır', () => {
  for (const [yas, beklenen] of [[59, 10000], [60, 8000], [61, 8000]]) {
    kur({ yas, adim: 12000, program: false });
    const h = calc.adimHedefi();
    assert.equal(h.kaynak, 'ortalama');
    assert.equal(h.hedef, beklenen, `${yas} yaş`);
    assert.equal(h.ust, beklenen);
  }
  // Veri yokken 5.000 her iki tarafta da sınırın altında
  kur({ yas: 61, program: false });
  assert.equal(calc.adimHedefi().hedef, 5000);
});

test('6b/a: Adım kartı, Bugün görevi, yürüyüş programı ve plan aynı sayıyı söyler (59, 60, 61 yaş)', () => {
  for (const [yas, beklenen] of [[59, 10000], [60, 8000], [61, 8000]]) {
    kur({ yas, adim: 9500, gunOnce: 21 }); // 4. hafta: taban 9.500 + 3 × 1.000, sınıra dayanır
    const a = anahtar();
    const h = calc.adimHedefi(a);
    assert.equal(h.kaynak, 'program', `${yas} yaş: program sürüyor`);
    assert.equal(h.hedef, beklenen, `${yas} yaş: Adım kartı`);
    assert.equal(calc.planGunu(a).adim.hedef, beklenen, `${yas} yaş: plan`);
    assert.equal(an.yuruyusHedefi(a).hedef, beklenen, `${yas} yaş: yürüyüş programı`);
    assert.equal(pr.gorevMetni({ kontrol: 'adimHedef', metin: 'x' }, a), `${beklenen.toLocaleString('tr-TR')} adım at (bu haftanın hedefi)`, `${yas} yaş: görev`);
    // Plan bugünden sonraki günlerde de sınırı aşmaz
    assert.ok(calc.planGunleri().every((g) => g.adim.hedef == null || g.adim.hedef <= beklenen), `${yas} yaş: 30 gün`);
    // Görev, kartın hedefine ulaşınca tamam
    store.guncelle((s) => { s.gunler[a] = { adim: beklenen }; });
    assert.equal(pr.gorevTamam({ id: 'adim', kontrol: 'adimHedef' }, a), true);
    store.guncelle((s) => { s.gunler[a] = { adim: beklenen - 1 }; });
    assert.equal(pr.gorevTamam({ id: 'adim', kontrol: 'adimHedef' }, a), false);
  }
});

test('6b/a: Adım ekranındaki "en çok … adım" yaşa göre doğru sayı', () => {
  kur({ yas: 59, adim: 12000, program: false });
  assert.match(adimEkran.adimHedefMetni(calc.adimHedefi()), /en çok 10\.000 adım/);
  for (const yas of [60, 61]) {
    kur({ yas, adim: 12000, program: false });
    const m = adimEkran.adimHedefMetni(calc.adimHedefi());
    assert.match(m, /en çok 8\.000 adım/, `${yas} yaş`);
    assert.doesNotMatch(m, /10\.000/);
    kur({ yas, adim: 9500 });
    const mp = adimEkran.adimHedefMetni(calc.adimHedefi());
    assert.match(mp, /en çok 8\.000 adım/, `${yas} yaş, program`);
    assert.match(mp, /60 yaş ve üstünde fayda bu sayıda dengelenir\. Bu tempoyu koru\./, 'sınırdayken artış sözü yok');
    assert.doesNotMatch(mp, /artar/);
  }
});

test('6b/a: gün sayfası sınırda "En çok 8.000 adım", altında programın haftalık artışı', () => {
  kur({ yas: 61, adim: 9500 });
  const pg = calc.planGunu();
  if (pg.hareket.tur !== 'dinlenme') assert.equal(E.gunSatirlari(pg).find((x) => x.id === 'adim').alt, 'En çok 8.000 adım: bu tempoyu koru.');
  kur({ yas: 59, gunOnce: 9 });
  const pg2 = calc.planGunu();
  assert.equal(pg2.adim.artis, 1000);
  if (pg2.hareket.tur !== 'dinlenme') assert.equal(E.gunSatirlari(pg2).find((x) => x.id === 'adim').alt, 'Her hafta 1.000 adım artar.');
});

// ---------- (b) Bugünün planı satırı ----------
test('6b/b: "Bugünün planı" simge ve sayı, 30 günün her gününde en çok 4 kelime; etiketler tam', () => {
  for (const kisi of [{}, { yas: 64 }, { ek: { cinsiyet: 'k', yas: 31, boy: 165, kilo: 72, hedefKilo: 64 }, saglik: { hamile: true } }]) {
    for (let gunOnce = 0; gunOnce < 30; gunOnce++) {
      kur({ ...kisi, gunOnce });
      const s = bugunV.planSatiri();
      assert.ok(s, `${gunOnce + 1}. gün satır var`);
      assert.ok(gorunurKelime(s) <= bugunV.PLAN_SATIRI_KELIME, `${gunOnce + 1}. gün: ${gorunurKelime(s)} kelime: ${s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')}`);
      const pg = calc.planGunu();
      const yazilar = [...s.matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1]);
      assert.equal(yazilar.at(-1), `${String(pg.su.ml / 1000).replace('.', ',')} L`, 'su değeri');
      assert.equal(yazilar[0], pg.hareket.tur === 'dinlenme' ? 'Dinlen' : pg.hareket.doktor ? 'Doktorla' : `${pg.hareket.dk} dk`, 'hareket değeri');
      for (const m of s.matchAll(/<button[^>]*aria-label="([^"]+)"/g)) assert.ok(m[1].length > 4, 'ekran okuyucu etiketi');
      if (kisi.saglik?.hamile) {
        assert.deepEqual(tara(s.replace(/<[^>]+>/g, '\n')), []);
        assert.deepEqual(tara([...s.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join('\n')), []);
      }
    }
  }
  // 31. günde satır yok
  kur({ gunOnce: 30 });
  assert.equal(bugunV.planSatiri(), '');
});

// ---------- (c) 30 gün takvimi ----------
test('6b/c: takvim çipinde planın ilk günü ve ayın 1\'i ay adıyla; anahtar yapıldı / yapılmadı / bugün', () => {
  assert.equal(E.cipGunu('2026-10-23', true), '23 Eki');
  assert.equal(E.cipGunu('2026-10-24'), '24');
  assert.equal(E.cipGunu('2026-11-01'), '1 Kas');
  assert.equal(E.cipGunu('2027-01-01'), '1 Oca');
  assert.equal(E.cipGunu('2026-12-31'), '31');
  assert.deepEqual(E.DURUM_ANAHTARI.map((x) => x[1]), ['yapıldı', 'yapılmadı', 'bugün']);
  // Anahtarın örnekleri takvimdeki çip sınıflarıyla aynı (ton-1…3, ton-0, bugün)
  assert.deepEqual(E.DURUM_ANAHTARI.flatMap((x) => x[0]), ['ton-1', 'ton-2', 'ton-3', 'ton-0', 'bugun']);
});

// ---------- (d) Plan bitti ----------
test('6b/d: plan bitince gün sayfası "30 gün tamam" alt sayfasını açar; sayılar planın 30 gününden', async () => {
  const { bas } = kur({ gunOnce: 45, adim: 6000 });
  assert.equal(calc.planGunu(), null, '46. gün plan dışı');
  assert.equal(E.planBittiMi(), true);
  store.guncelle((s) => { s.tarti = [{ t: bas, kg: 120 }, { t: gunEkle(bas, 1), kg: 119.8 }, { t: gunEkle(bas, 40), kg: 116 }]; });
  const o = E.planOzetSayilari();
  assert.equal(o.tarti, 2, 'yalnız planın 30 günündeki tartılar');
  assert.ok(o.hareket >= 0 && o.kayitli >= 0 && o.kayitli <= 30);
  store.guncelle((s) => { s.gunler[bas] = { ...s.gunler[bas], ogun: { kahvalti: [{ id: 'x', k: 300 }] } }; s.gunler[gunEkle(bas, 2)] = { tamam: true }; s.gunler[gunEkle(bas, 35)] = { tamam: true }; });
  assert.equal(E.planOzetSayilari().kayitli, 2, 'öğün yazılan ya da tamamlanan günler; planın 30 günü içinde');
  const acilan = await E.gunSayfasiAc();
  assert.ok(acilan, 'sessiz kalmaz: alt sayfa açılır');
  // Plan başlamadan önceki gün için sayfa yok
  assert.equal(await E.gunSayfasiAc(gunEkle(bas, -1)), null);
  kur({ gunOnce: 10 });
  assert.equal(E.planBittiMi(), false);
  // Metin koç dilinde ve kısa; kayıt modunda da kilo ya da hedef sözü yok
  for (const m of Object.values(E.PLAN_TAMAM)) assert.deepEqual(tara(m), []);
  assert.ok(Object.values(E.PLAN_TAMAM).join(' ').match(KELIME).length <= 30);
});
