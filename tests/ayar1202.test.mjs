// 1202/ayar: eşitleme uyarısı (Y8a), hız kartları (Y-14), Health Connect satırları (Y-12), Ramazan (Y-13), esnek hafta sonu (Y8b).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// ---------- Y8a ----------
const SIMDI = new Date(2026, 11, 16, 15, 0);
const once = (saat) => new Date(SIMDI.getTime() - saat * 3600000).toISOString();
const durum = (hc, gunler = {}) => ({ profil: {}, gunler, hc: hc && { bagli: true, ...hc } });
const G = (n) => gunEkle(anahtar(SIMDI), -n);

test('Y8a: eşitleme 24 saatten eskiyse uyarı; tam 24 saatte ve yenide yok', () => {
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(1) }), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(24) }), SIMDI), null);
  assert.deepEqual(calc.eskiEsitleme(durum({ sonSenk: once(30) }), SIMDI), { zaman: once(30), saat: 30 });
});

test('Y8a: bağlı değilse, hiç eşitlenmediyse, adım okuma kapalıysa ya da adım elle giriliyorsa uyarı yok', () => {
  assert.equal(calc.eskiEsitleme(durum(null), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ bagli: false, sonSenk: once(90) }), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({}), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(90), oku: { adim: false } }), SIMDI), null);
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(90) }, { [G(0)]: { adim: 4000 } }), SIMDI), null, 'bugün elle');
  assert.equal(calc.eskiEsitleme(durum({ sonSenk: once(90) }, { [G(1)]: { adim: 4000 }, [G(3)]: { adim: 5000, adimKaynak: 'hc' } }), SIMDI), null, 'dün elle');
  assert.ok(calc.eskiEsitleme(durum({ sonSenk: once(90) }, { [G(3)]: { adim: 5000, adimKaynak: 'hc' }, [G(5)]: { adim: 4000 } }), SIMDI), 'son adım Health Connect\'ten');
});

test('Y8a: işaretin erişilebilir adı var ve sorun giderme kartlarını açar', async () => {
  const b = oku('js/views/bugun.js');
  assert.match(b, /class="esit-uyari" data-hikaye="rehber-esitleme" aria-label=/);
  const { konular } = await import('../js/hikayeler.js');
  const k = konular()['rehber-esitleme'];
  assert.equal(k.tur, 'rehber');
  assert.deepEqual(k.kartlar.map((x) => x.eylem?.yonlendir || typeof x.eylem?.calistir), ['function', 'healthSync', 'pil']);
});

// ---------- Y-14 ----------
const KISI = { cinsiyet: 'e', yas: 35, boy: 181, kilo: 100, hedefKilo: 85, aktivite: 1.375, hiz: 0.75, saglik: {} };
test('Y-14: kart sayıları plan() ve hallYolu() ile aynı; açıklama yalnız seçilende', async () => {
  const H = await import('../js/hizKart.js');
  const bugun = new Date(2026, 11, 16);
  const HAREKETLI = { ...KISI, aktivite: 1.725 }; // üç hız da sınırın altında ve birbirinden farklı
  const l = H.hizKartVerisi(HAREKETLI, { bugun });
  assert.equal(l.length, 3);
  for (const x of l) {
    const t = { ...HAREKETLI, hiz: x.v, uyarlanabilir: false };
    assert.equal(x.kcal, calc.plan(t).hedef);
    assert.equal(x.haftada, calc.plan(t).haftalikKg);
    const d = new Date(bugun); d.setDate(d.getDate() + calc.hallYolu(t, t.kilo, 1, { gun: 1825 }).varis);
    assert.equal(x.varis, d.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' }));
  }
  const h = H.hizKartlari(l, 0.75);
  assert.equal((h.match(/data-hiz-acik="[^"]+">/g) || []).length, 1, 'tek açıklama görünür');
  assert.equal((h.match(/aria-pressed="true"/g) || []).length, 1);
  assert.equal((h.match(/kg\/hafta/g) || []).length, 3); assert.equal((h.match(/kcal, günde/g) || []).length, 3);
  // Yol: seçilen hızın çizgisi ve varış ayı; seçim değişince ikisi de değişir
  const y1 = H.hizYoluCiz(l, 0.5), y2 = H.hizYoluCiz(l, 1);
  assert.notEqual(y1, y2); assert.ok(y1.includes(l[0].varis) && y2.includes(l[2].varis)); assert.doesNotMatch(y1 + y2, /NaN|undefined/);
});

test('hız: kalıcı kilitte seçenek hiç çıkmaz, nedeni tek cümle; hızlı kayıp uyarısının kilidi 4 hafta kapalı satır', async () => {
  const H = await import('../js/hizKart.js');
  const ilac = { ...KISI, saglik: { insulin: true } };
  const k = H.hizKartVerisi(ilac), h = H.hizKartlari(k, 0.75);
  assert.equal(k.find((x) => x.v === 1).kilit, 'İlacın nedeniyle kapalı');
  assert.doesNotMatch(h, /data-hiz="1"/); assert.match(h, /Daha hızlısı ilacın nedeniyle kapalı/);
  const yavas = { ...KISI, hiz: 0.5, hizYavasla: { once: 0.75, yeni: 0.5, tarih: anahtar() } };
  const y = H.hizKartlari(H.hizKartVerisi(yavas), 0.5);
  assert.equal((y.match(/disabled aria-disabled/g) || []).length, 2); assert.match(y, /4 hafta kapalı/);
  assert.ok(H.hizKartVerisi({ ...KISI, mod: 'bakim' }).every((x) => x.haftada > 0), 'bakımda da kilo verme dönemi sayıları');
});

test('Y-14: hamile / emziren kayıt modunda hız görünmez', () => {
  const d = oku('js/views/daha.js');
  assert.match(d, /data-kayit-gizle\$\{gizle\(\)\}><span class="etiket">Hız/);
  assert.match(d, /if \(gizle\(\)\) \{ kutu\.innerHTML = ''; yol\.innerHTML = ''; return; \}/);
});

// ---------- Y-12 ----------
test('Y-12: satırın sağında son eşitleme saati; izin ve hata rozeti; kapalı ya da bağlı değilken boş', async () => {
  const E = await import('../js/hcEkran.js');
  const yerel = (g, sa, dk) => new Date(2026, 11, g, sa, dk).toISOString();
  assert.equal(E.esitlemeKisa(yerel(16, 9, 40), SIMDI), '09:40');
  assert.equal(E.esitlemeKisa(yerel(15, 23, 50), SIMDI), 'dün');
  assert.equal(E.esitlemeKisa(yerel(13, 9, 40), SIMDI), '13 Ara');
  const hc = { bagli: true, sonSenk: yerel(16, 9, 40), oku: { uyku: false }, tani: { adim: { sayi: 3 }, uyku: { sayi: 1 }, kilo: { izinYok: true }, nabiz: { hata: 'x' } } };
  const d = (id, yon = 'oku', izinli = null) => E.turDurumu(hc, yon, id, izinli, SIMDI);
  assert.deepEqual(d('adim'), { saat: '09:40' });
  assert.deepEqual(d('adim', 'oku', false), { rozet: 'izin yok' });
  assert.deepEqual(d('kilo'), { rozet: 'izin yok' });
  assert.deepEqual(d('nabiz'), { rozet: 'hata' });
  assert.deepEqual(d('uyku'), {}, 'kapalı tür');
  assert.deepEqual(d('yag'), {}, 'henüz eşitlenmedi');
  assert.deepEqual(E.turDurumu({ ...hc, bagli: false }, 'oku', 'adim', null, SIMDI), {});
});

test('Y-12: hiçbir bilgi silinmedi; gerekçeler, öncelik, Google Health ve gecikme (?) sayfalarında, gizlilik cümlesi sayfada', async () => {
  const E = await import('../js/hcEkran.js');
  const { HC_OKU, HC_YAZ } = await import('../js/saglikbag.js');
  const { esc } = await import('../js/ui.js');
  const oku_ = E.hcBilgi('oku', 8).icerik, yaz = E.hcBilgi('yaz', 8).icerik, on = E.hcBilgi('oncelik', 8).icerik;
  for (const x of HC_OKU) assert.ok(oku_.includes(x.ad) && oku_.includes(esc(x.neden)), x.id);
  for (const x of HC_YAZ) assert.ok(yaz.includes(x.ad) && yaz.includes(esc(x.neden)), x.id);
  assert.match(yaz, /Google Health'te de görünür/);
  assert.match(on, /elle girdiğin değer her zaman önceliklidir/);
  assert.match(on, /Uygulama önceliği/);
  assert.match(on, /birkaç saat gecikebilir/);
  const k = oku('js/hcEkran.js');
  assert.match(k, /telefonunda kalır/);
  assert.match(k, /İzin ekranında istemediğin türü kapatabilirsin/);
  for (const konu of ['oncelik', 'oku', 'yaz']) assert.ok(k.includes(`soruBag('${konu}'`), konu);
});

// ---------- Y-13 ----------
test('Y-13: Ramazan tek satır ve 3 kart (öğün adları, su, oruç ile birleşim); kayıt modunda yok', async () => {
  const { konular } = await import('../js/hikayeler.js');
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, KISI, { kurulum: true, ramazan: { acik: true, iftar: '19:10', sahur: '05:20' } }); });
  const k = konular()['ramazan-modu'].kartlar, metin = JSON.stringify(k);
  assert.equal(k.length, 3);
  for (const x of [/Sahur/, /İftar/, /iftar ile sahur arasına/, /19:10/, /05:20/, /Aralıklı oruç/, /Bildirimler/, /tartı iftardan önce/]) assert.match(metin, x);
  const m = oku('js/modEkran.js');
  assert.match(m, /rz-satir">Tarihleri Diyanet’ten doğrula\. <button[^>]*data-hikaye="ramazan-modu">Neler değişir\?/);
  store.guncelle((s) => { s.profil.cinsiyet = 'k'; s.profil.saglik = { hamile: true }; });
  assert.ok(!('ramazan-modu' in konular()));
  store.sifirla();
});

// ---------- Y8b ----------
const PZT = '2026-12-14'; // pazartesi
const HAFTA = Array.from({ length: 7 }, (_, i) => gunEkle(PZT, i));
function kisi(ek = {}, esnek = [{ kcal: 100, bas: '2026-01-05' }]) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { ...KISI, hiz: 0.5, kurulum: true, uyarlanabilir: false, esnek, ...ek }); });
  return calc.plan();
}
const taban = (p) => (p.cinsiyet === 'k' ? 1200 : 1500);

test('Y8b: varsayılan kapalı; kapalıyken günün hedefi bugünküyle birebir aynı', () => {
  store.sifirla();
  assert.equal(calc.esnekSecimi(store.get().profil), 0);
  const pl = kisi({}, []);
  for (const a of HAFTA) { assert.equal(calc.esnekFark(a, pl), 0); assert.equal(calc.gunHedefi(a, pl), pl.hedef); }
});

test('Y8b: pazartesiden perşembeye az, cuma ve cumartesi iki katı fazla, pazar aynı; haftalık toplam değişmez', () => {
  for (const kcal of [100, 150]) {
    const pl = kisi({}, [{ kcal, bas: '2026-01-05' }]);
    assert.deepEqual(HAFTA.map((a) => calc.esnekFark(a, pl)), [-kcal, -kcal, -kcal, -kcal, 2 * kcal, 2 * kcal, 0]);
    assert.equal(HAFTA.reduce((t, a) => t + calc.gunHedefi(a, pl), 0), 7 * pl.hedef);
  }
});

test('Y8b: hiçbir gün tabanın ya da en yüksek günlük açığın dışına çıkmaz; kısılan pay hafta sonundan da düşer (tarama)', () => {
  let kirpilan = 0, acik = 0;
  for (const cinsiyet of ['e', 'k']) for (const kilo of [62, 70, 80, 95, 114, 150]) for (const boy of [160, 175, 185]) for (const aktivite of [1.2, 1.375, 1.725])
    for (const hiz of [0.5, 0.75, 1]) for (const yas of [25, 50, 70]) for (const kcal of [100, 150]) {
      const pl = kisi({ cinsiyet, kilo, boy, aktivite, hiz, yas, hedefKilo: kilo * 0.85 }, [{ kcal, bas: '2026-01-05' }]);
      const f = HAFTA.map((a) => calc.esnekFark(a, pl)), gunler = HAFTA.map((a) => calc.gunHedefi(a, pl));
      assert.equal(gunler.reduce((t, x) => t + x, 0), 7 * pl.hedef, 'haftalık toplam birebir');
      assert.ok(f[0] >= -kcal && f[4] === -2 * f[0], 'fazla, azın iki katı');
      if (!f[0]) continue;
      acik++;
      if (f[0] > -kcal) kirpilan++;
      for (const h of gunler) {
        assert.ok(h >= taban({ cinsiyet }), 'taban');
        assert.ok(pl.tdee - h <= Math.min(1000, pl.tdee * 0.3) + 1e-9, `en yüksek açık: ${pl.tdee - h}`);
      }
    }
  assert.ok(acik > 50 && kirpilan > 5, `senaryo gerçek: açık ${acik}, kırpılan ${kirpilan}`);
});

test('Y8b: hamile, bakım, mola, Ramazan, 18 yaş altı ve güvenlikle yumuşayan planda kapalı, nedeni var', () => {
  const pasif = (ek, neden, a = PZT) => {
    const pl = kisi(ek);
    assert.match(calc.esnekEngel(store.get().profil, pl, a) || '', neden, JSON.stringify(ek));
    for (const g of HAFTA) assert.equal(calc.esnekFark(g, pl), 0);
  };
  pasif({ cinsiyet: 'k', saglik: { hamile: true } }, /Bu dönemde/);
  pasif({ yas: 16 }, /18 yaş/);
  pasif({ mod: 'bakim', modBaslangic: '2026-11-01' }, /kilo verme/);
  pasif({ mod: 'mola', modBaslangic: '2026-12-16', modBitis: '2026-12-22' }, /kilo verme/);
  pasif({ ramazan: { acik: true, bas: '2026-12-20', bit: '2027-01-10' } }, /Ramazan/);
  pasif({ saglik: { insulin: true } }, /Güvenlik/);
  pasif({ yas: 70, hiz: 1 }, /Güvenlik/);
  pasif({ hiz: 0.5, hizYavasla: { once: 1, yeni: 0.5, tarih: '2026-12-01' } }, /Güvenlik/);
  pasif({ hiz: 0.5, hizYavasla: { once: 1, yeni: 0.5, tarih: '2026-11-18' } }, /Güvenlik/); // kilit çarşamba bitiyor: hafta bütün kalır
  pasif({ hedefKilo: 100 }, /kilo verme/);
  pasif({ hiz: 0.75 }, /daha yavaş bir hızda/); // açık zaten harcamanın %30'unda
  const pl = kisi();
  assert.equal(calc.esnekEngel(store.get().profil, pl, PZT), null);
  store.guncelle((s) => { s.plan = { yogunMod: { acik: true } }; });
  assert.equal(calc.esnekFark(PZT, pl), 0, 'yoğun modda kapalı');
  store.sifirla();
});

test('Y8b: değişiklik pazartesi başlar, geçmiş hafta ve süren hafta aynı kalır', () => {
  const car = '2026-12-16';
  const l1 = calc.esnekAyarla(undefined, 100, car);
  assert.deepEqual(l1, [{ kcal: 100, bas: '2026-12-21' }]);
  assert.deepEqual(calc.esnekAyarla(undefined, 100, PZT), [{ kcal: 100, bas: PZT }], 'bugün pazartesiyse bugün');
  const pl = kisi({}, l1);
  assert.deepEqual(HAFTA.map((a) => calc.esnekFark(a, pl)), [0, 0, 0, 0, 0, 0, 0], 'yarım haftada yalnız fazla gün yok');
  assert.equal(calc.esnekFark('2026-12-25', pl), 200);
  assert.deepEqual(calc.esnekAyarla(l1, 0, car), [], 'başlamadan vazgeçildi');
  const l2 = calc.esnekAyarla(l1, 0, '2026-12-23');
  assert.deepEqual(l2, [{ kcal: 100, bas: '2026-12-21' }, { kcal: 0, bas: '2026-12-28' }]);
  assert.equal(calc.esnekSecimi({ esnek: l2 }), 0);
  assert.equal(calc.esnekSecimi({ esnek: l2 }, '2026-12-25'), 100);
  store.sifirla();
});

test('Y8b: Bugün hareket payını esnek farkla karıştırmaz; haftanın özeti günün kendi bandıyla sayar', () => {
  assert.match(oku('js/views/bugun.js'), /const hareketPayi = hedef - pl\.hedef - esnek;/);
  assert.match(oku('js/program.js'), /bolge\(t\.k, bantlar\[i\]\.alt, bantlar\[i\]\.ust\)/);
});

test('Adım kaynağı: eşitleme bugün değilse gün de yazılır', () => {
  store.sifirla();
  const a = anahtar(), dun = new Date(`${gunEkle(a, -1)}T09:40:00`);
  store.guncelle((s) => { s.gunler[a] = { adim: 5000, adimKaynak: 'hc' }; s.hc = { bagli: true, sonSenk: dun.toISOString() }; });
  assert.equal(calc.adimKaynagi(a), 'Health Connect, dün 09:40');
  store.guncelle((s) => { s.hc.sonSenk = new Date(`${a}T00:01:00`).toISOString(); });
  assert.equal(calc.adimKaynagi(a), 'Health Connect, 00:01');
  store.sifirla();
});

test('Y-14: sınıra takılan hızda "kilonun %…" cümlesi yok (gerçek hız kartta)', async () => {
  const H = await import('../js/hizKart.js');
  const h = H.hizKartlari(H.hizKartVerisi({ ...KISI, kilo: 114, saglik: { insulin: true } }), 0.75);
  assert.match(h, /Daha hızlısı ilacın nedeniyle kapalı/);
  assert.doesNotMatch(h, /Haftada kilonun %0,75/);
});
