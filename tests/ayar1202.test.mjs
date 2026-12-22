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
  const l = H.hizKartVerisi(KISI, { bugun });
  assert.equal(l.length, 3);
  for (const x of l) {
    const t = { ...KISI, hiz: x.v, uyarlanabilir: false };
    assert.equal(x.kcal, calc.plan(t).hedef);
    assert.equal(x.kg, calc.plan(t).haftalikKg);
    const d = new Date(bugun); d.setDate(d.getDate() + calc.hallYolu(t, t.kilo, 1, { gun: 1825 }).varis);
    assert.equal(x.varis, d.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' }));
  }
  const h = H.hizKartlari(l, 0.75, { onerilen: 0.75 });
  assert.equal((h.match(/data-hiz-acik="[^"]+">/g) || []).length, 1, 'tek açıklama görünür');
  assert.match(h, /data-hiz-acik="0.75">Günde/);
  assert.equal((h.match(/aria-pressed="true"/g) || []).length, 1);
  assert.equal((h.match(/kg\/hafta/g) || []).length, 3);
});

test('Y-14: güvenlik kilidi ve sınırı eskisi gibi; nedeni seçilmeden görünür', async () => {
  const H = await import('../js/hizKart.js');
  const ilac = { ...KISI, saglik: { insulin: true } };
  const k = H.hizKartVerisi(ilac), h = H.hizKartlari(k, 0.75);
  assert.equal(k.find((x) => x.v === 1).kilit, 'İlacın nedeniyle kapalı');
  assert.match(h, /data-hiz="1" aria-pressed="false" disabled/);
  assert.match(h, /Hızlı: İlacın nedeniyle kapalı/);
  assert.equal(k.filter((x) => !x.kilit).length, calc.hizSecenekleri(ilac).filter((x) => !x.kilit).length, 'kurulumda birleşme aynı');
  const p = H.hizKartVerisi(ilac, { hepsi: true });
  assert.deepEqual(p.map((x) => x.v), [0.5, 0.75, 1], 'Profil\'de üç hız da durur');
  assert.equal(p[0].kcal === p[1].kcal, k.filter((x) => !x.kilit).length === 1);
  const yavas = { ...KISI, hiz: 0.5, hizYavasla: { once: 0.75, yeni: 0.5, tarih: anahtar() } };
  assert.ok(H.hizKartVerisi(yavas, { hepsi: true }).filter((x) => x.kilit).length === 2);
  assert.ok(H.hizKartVerisi({ ...KISI, mod: 'bakim' }, { hepsi: true }).every((x) => x.kg > 0), 'bakımda da kilo verme dönemi sayıları');
});

test('Y-14: hamile / emziren kayıt modunda hız görünmez', () => {
  const d = oku('js/views/daha.js');
  assert.match(d, /data-kayit-gizle\$\{gizle\(\)\}><span class="etiket">Hız/);
  assert.match(d, /innerHTML = gizle\(\) \? '' : hizKartlari/);
});
