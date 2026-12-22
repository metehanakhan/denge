// Sıra 9 (30 günlük yolculuk denetimi P1). Sahte tarih ve saatle senaryolar; profiller yalnız
// tools/profiller.mjs'ten (yapay veri, gerçek ölçü yok). Görünümler sahte DOM'la çizilir. Çalıştır: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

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

// Sahte tarih: argümansız new Date() ve Date.now() verilen gün ve saati döndürür (dakika 15). SAHTE null ise gerçek saat.
let SAHTE = null;
const Gercek = Date;
class SahteDate extends Gercek {
  constructor(...a) {
    if (a.length || !SAHTE) { super(...a); return; }
    const [y, m, d] = SAHTE.tarih.split('-').map(Number);
    super(y, m - 1, d, SAHTE.saat, 15, 0);
  }
  static now() { return SAHTE ? new SahteDate().getTime() : Gercek.now(); }
}
globalThis.Date = SahteDate;
const saatAyarla = (tarih, saat) => { SAHTE = { tarih, saat }; };

const KOK = join(import.meta.dirname, '..');
const JSURL = pathToFileURL(join(KOK, 'js')).href + '/';
const { store, anahtar, gunEkle, gun, tarihten } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const pr = await import('../js/program.js');
const content = await import('../js/content.js');
const koc = await import('../js/koc.js');
const kocEkran = await import('../js/kocEkran.js');
const ogunler = await import('../js/views/ogunler.js');
const ortak = await import('../js/ortak.js');
const P = await import('../tools/profiller.mjs');

async function profil(ad) {
  const kod = P.profilKodu(ad).replaceAll("'/js/", `'${JSURL}`);
  await new (Object.getPrototypeOf(async () => {}).constructor)(kod)();
}
const ciz = (gorunum) => { ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null }; gorunum.render(kok); return kok.innerHTML; };
const metin = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const gorevAdi = (h) => /class="esnek gs-metin"[^>]*><span>[^<]*<\/span><b>([^<]*)<\/b>/.exec(h)?.[1];

const bugunV = await import('../js/views/bugun.js');
const an = await import('../js/antrenman.js');
const bildirim = await import('../js/bildirim.js');
// Sahte gün: 2026-12-09 Çarşamba; profiller bu güne göre geriye kurulur
const GUN = '2026-12-09';
const kur = async (ad, saat = 13) => { saatAyarla(GUN, saat); await profil(ad); };
const gunNo = (n) => gunEkle(store.get().program.baslangic, n - 1);

// ---------- 1. P1-5: adım hedefi tek kaynak ----------
test('P1-5: program sürerken kutu, görev ve ayrıntı aynı adım hedefini gösterir', async () => {
  await kur('y9-17');
  const a = anahtar();
  assert.equal(pr.programGunu(a), 17);
  const h = calc.adimHedefi(a);
  assert.equal(h.kaynak, 'program');
  assert.equal(h.hedef, calc.programAdimHedefi(a).hedef, 'tek kaynak: program hedefi');
  assert.equal(h.hedef, an.yuruyusHedefi(a).hedef, 'eski ad aynı sayıyı verir');
  const gg = pr.gununGorevleri(a);
  const g = gg.gorevler.find((x) => x.kontrol === 'adimHedef');
  assert.ok(g, '17. günde adım görevi var');
  assert.ok(pr.gorevMetni(g, a).startsWith(h.hedef.toLocaleString('tr-TR')), pr.gorevMetni(g, a));
  const html = ciz(bugunV);
  const kutu = /kutu-adim-deger">[^<]*<wbr><span class="birim">\/ ([\d.]+)</.exec(html)?.[1];
  assert.equal(kutu, h.hedef.toLocaleString('tr-TR'), 'Bugün kutusu görevle aynı');
  assert.equal(calc.hareketGorunumu(a).hedef, h.hedef, 'İlerleme Hareket kartı aynı');
  // Program bitince (29. gün) son 7 günün ortalaması + 500
  assert.equal(calc.adimHedefi(gunEkle(a, 12)).kaynak, 'ortalama');
});

test('P1-5: 60 yaş ve üstünde üst sınır her yerde 8.000', async () => {
  await kur('y9-17-yasli');
  const a = anahtar();
  assert.equal(calc.adimUstSiniri(store.get().profil), 8000);
  assert.equal(calc.programAdimHedefi(a).hedef, 8000, 'program 9.500 yerine 8.000');
  assert.equal(calc.ortalamaAdimHedefi(a).hedef, 8000);
  assert.equal(calc.adimHedefi(a).hedef, 8000);
  store.guncelle((s) => { s.profil.yas = 59; });
  assert.equal(calc.adimHedefi(a).hedef, 9500, '60 yaş altında program basamağı');
  assert.equal(calc.ortalamaAdimHedefi(a).hedef, 8000, 'ortalama 7.500 + 500');
});

// ---------- 2. P1-2 (parça): ölçü günü tek işlevden ----------
test('P1-2: ölçü günü rutin, bildirim ve Ölçüm ekranında aynı gün; 29. gün yeniden ölçü yok', async () => {
  await kur('y9-29');
  const a = anahtar();
  assert.equal(pr.programGunu(a), 29);
  assert.notEqual(pr.gununGorevleri(a).baslik, 'Ölçü günü', '28. günün ertesi ölçü günü değil');
  assert.equal(calc.olcuGunuMu(a), false);
  const sonraki = calc.sonrakiOlcuGunu(a);
  assert.equal(sonraki, gunNo(42), '28. gündeki ölçüden 14 gün sonra');
  assert.equal(pr.gununGorevleri(gunNo(42)).baslik, 'Ölçü günü', 'rutin aynı gün');
  for (const n of [30, 41, 43, 44]) assert.notEqual(pr.gununGorevleri(gunNo(n)).baslik, 'Ölçü günü', `${n}. gün`);
  const olcuB = bildirim.bildirimPlani(new Date(), 14).filter((b) => b.baslik === 'Ölçü günü');
  assert.deepEqual(olcuB.map((b) => anahtar(b.zaman)), [gunNo(42)], 'bildirim aynı gün');
  const vucut = await import('../js/views/vucut.js');
  ortak.ortak.gun = anahtar();
  const kok = { innerHTML: '', querySelector: () => ogeYap(), querySelectorAll: () => [] };
  vucut.render(kok);
  assert.match(metin(kok.innerHTML), /Ölçü günü 13 gün sonra/, 'Ölçüm ekranı aynı gün (Ö TUR 1: tek satır)');
});

test('P1-2: program sürerken ölçü günleri programdan (1, 14, 28); ölçü alınınca sayaç yeniden başlar', async () => {
  await kur('y9-17');
  const a = anahtar(); // 17. gün, yalnız 1. günde ölçü
  assert.deepEqual(calc.PROGRAM_OLCU_GUNLERI, [1, 14, 28]);
  assert.equal(calc.sonrakiOlcuGunu(a), gunNo(28), 'program içinde sıradaki ölçü 28. gün');
  assert.equal(calc.olcuGunuMu(gunNo(14)), true);
  // Program bitti, 28. gün ölçü alınmadı: 28. günden 14 günde bir (42), her gün değil
  assert.equal(calc.olcuGunuMu(gunNo(29)), false);
  assert.equal(calc.olcuGunuMu(gunNo(42)), true);
  // 45. günde ölçü alınırsa sıradaki 59. gün
  store.guncelle((s) => { s.olcum.push({ t: gunNo(45), boyun: 44, bel: 120, karin: 125, kalca: 124 }); });
  assert.equal(calc.olcuGunuMu(gunNo(56)), false);
  assert.equal(calc.olcuGunuMu(gunNo(59)), true);
  // Program kapalıysa son ölçüden
  store.guncelle((s) => { s.program.aktif = false; });
  assert.equal(calc.sonrakiOlcuGunu(a), gunNo(29), '1. gündeki ölçüden 14 günde bir: 15, 29');
});

// ---------- 3. P1-2: program bitişi ----------
test('P1-2: 28. günün görevleri bitince "Programı bitirdin" ve "Bir ayda ne değişti" bir kez', async () => {
  await kur('y9-28');
  const a = anahtar();
  assert.equal(pr.programGunu(a), 28);
  assert.ok(pr.gunTamamMi(a), '28. günün görevleri bitti (ölçü, özet, tartı)');
  const b = pr.programBitisi(a);
  assert.ok(b && b.kilo < 0 && b.bel === 0, JSON.stringify(b));
  // Bugün'de günde tek koç kartı var; yapay günlerin kalorisi besin değerleriyle değişince haftalık kontrol kartı öne geçebilir.
  // Burada sıra program bitişinde (kocSirasiSec kendi testinde denetlenir).
  store.guncelle((s) => { s.kocSira = { t: a, id: 'programBitis', son: { programBitis: a } }; });
  let html = ciz(bugunV);
  assert.match(metin(html), /Programı bitirdin/);
  assert.match(metin(html), /Bir ayda ne değişti/);
  assert.match(html, /data-program-bitti-kapat/);
  // Kapatınca bir daha yok
  store.guncelle((s) => { s.program.bitisGoruldu = a; });
  html = ciz(bugunV);
  assert.doesNotMatch(metin(html), /Programı bitirdin/);
});

test('P1-2: 28. gün görevler bitmeden kart yok; 29.–35. günde var, 36. günde yok; kayıt modunda kilo yok', async () => {
  await kur('y9-28');
  store.guncelle((s) => { s.olcum = s.olcum.filter((o) => o.t !== anahtar()); });
  assert.equal(pr.gunTamamMi(anahtar()), false);
  assert.equal(pr.programBitisi(anahtar()), null);
  await kur('y9-29');
  assert.ok(pr.programBitisi(anahtar()));
  assert.equal(pr.programBitisi(gunNo(36)), null);
  store.guncelle((s) => { s.profil.saglik = { hamile: true }; });
  const b = pr.programBitisi(anahtar());
  assert.equal(b.kayitModu, true);
  assert.equal(b.kilo, null);
  // Sıra 16 / K8: Bugün'de tek koç kartı kısa hâlde; kartın tam metni programBitisKarti'nde (dokununca açılan hâl)
  const kart = /data-program-bitis[\s\S]*?<\/section>/.exec(pr.programBitisKarti(anahtar()))?.[0] || '';
  assert.match(metin(kart), /28 günün 28 gününde yazdın/);
  assert.doesNotMatch(metin(kart), /trend|bel\b|kg/i);
});

// ---------- 4. P1-1: haftalık geçişler ----------
test('P1-1: haftanın 1. günü bir kez "… haftası başlıyor"; gün notu "Nasıl?" katmanında', async () => {
  await kur('yolculuk-8', 13);
  const a = anahtar();
  assert.equal(pr.programGunu(a), 8);
  assert.equal(pr.haftaBaslangici(a)?.no, 2);
  let html = ciz(bugunV);
  assert.match(metin(html), /Bütçe haftası başlıyor/);
  assert.match(html, /data-hafta-plan="2"/);
  // Haftanın planı: tam görev kartı (hafta tanıtımı)
  assert.match(pr.gorevKarti(a), /hafta-tanitim/);
  // 13:00'te sıradaki görev kart okuma (kendi "Nasıl?" metni yok); gün notu olduğu için "Nasıl?" var
  const gg = pr.gununGorevleri(a);
  assert.ok(gg.not);
  const satir = pr.gorevSatiri(a, 13);
  assert.match(satir, /data-gorev-nasil=/, 'gün notu Nasıl? katmanına girer');
  // Görüldü: bir daha yok
  pr.haftaGoruldu(2);
  html = ciz(bugunV);
  assert.doesNotMatch(metin(html), /Bütçe haftası başlıyor/);
  // 9. gün ve 1. hafta yok
  assert.equal(pr.haftaBaslangici(gunEkle(a, 1)), null);
  await kur('y9-7');
  assert.equal(pr.haftaBaslangici(gunNo(1)), null);
});

// ---------- 5. P1-3: tartı sıçraması ----------
test('P1-3: dünkü tartıdan +1,1 kg sıçramada panik notu (trend tabanı 0,8\'i geçmese de); kayıt modunda yok', async () => {
  await kur('y9-sicrama');
  const tr = calc.trend();
  const son = tr.at(-1), once = tr.at(-2);
  assert.ok(son.kg - once.trend <= 0.8, `trend tabanı ${son.kg - once.trend} (eski kural tetiklenmez)`);
  assert.ok(son.kg - once.kg > 0.8, 'önceki tartıya göre sıçrama');
  let html = ciz(bugunV);
  assert.match(metin(html), /Tartı 1,1 kg sıçradı/);
  store.guncelle((s) => { s.profil.saglik = { hamile: true }; });
  html = ciz(bugunV);
  assert.doesNotMatch(metin(html), /sıçradı/, 'kayıt modunda not yok');
  // 0,8 ve altı: not yok
  await kur('y9-sicrama');
  store.guncelle((s) => { s.tarti.at(-1).kg = s.tarti.at(-2).kg + 0.5; });
  assert.doesNotMatch(metin(ciz(bugunV)), /sıçradı/);
});

// ---------- 6. P1-4: plato ----------
test('P1-4: 24. gün, 14. günden sonra düz tartılar: plato doğrusal eğimle çıkar; ilk 2 hafta hariç', async () => {
  await kur('y9-plato');
  const a = anahtar();
  const p = koc.plato(a);
  assert.ok(p, 'plato var');
  assert.ok(Math.abs(p.degisim) < 0.25, String(p.degisim));
  assert.ok(p.gun >= 7 && p.gun <= 14, String(p.gun));
  // Eski kural (EMA trendi, 28 gün) burada çıkmazdı: trendin 14 günlük değişimi hâlâ büyük
  const tr = calc.trend();
  const once = tr.filter((x) => x.t <= gunEkle(a, -14)).at(-1).trend;
  assert.ok(Math.abs(tr.at(-1).trend - once) >= 0.25, 'trend hâlâ iniyor');
  // 20. günde yok (en az 21 gün)
  assert.equal(koc.plato(gunEkle(a, -4)), null);
  // Kayıt modu, bakım ve mola: yok
  store.guncelle((s) => { s.profil.saglik = { hamile: true }; });
  assert.equal(koc.plato(a), null);
  store.guncelle((s) => { s.profil.saglik = {}; s.profil.mod = 'bakim'; });
  assert.equal(koc.plato(a), null);
});

test('P1-4: ilk 2 haftanın hızlı düşüşü ya da süren kayıp plato sayılmaz', async () => {
  await kur('y9-17');
  store.guncelle((s) => { s.tarti = s.tarti.map((x, i) => ({ ...x, kg: Math.round((120 - 0.12 * i) * 10) / 10 })); });
  assert.equal(koc.plato(anahtar()), null, '17. gün: en az 21 gün yok');
  await kur('y9-plato');
  store.guncelle((s) => { s.tarti = s.tarti.map((x, i) => ({ ...x, kg: Math.round((114 - 0.1 * i) * 10) / 10 })); });
  assert.equal(koc.plato(anahtar()), null, 'haftada 0,7 kg süren kayıp');
  assert.ok(Math.abs(koc.dogrusalEgim([{ x: 0, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 3 }]) - 1) < 1e-9);
});

// ---------- 7. P1-6: "hedef" görevi bant üst sınırıyla; kaçınca "bugün olmadı, yarın yine" ----------
const digerleriniBitir = () => store.guncelle((s) => {
  const a = anahtar();
  s.gorulenKart.push('protein'); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), protein: a };
  for (const o of ['kahvalti', 'ogle', 'aksam']) s.gunler[a].ogun[o][0].p = 60;
});
test('P1-6: hedefin üstünde ama bantta (≤ +%7) biten gün "hedef" görevini tamamlar', async () => {
  await kur('y9-9', 21);
  const a = anahtar();
  const g = pr.gununGorevleri(a).gorevler.find((x) => x.kontrol === 'hedef');
  const k = calc.gunToplam(a).k, h = calc.gunHedefi(a), bant = calc.kaloriBandi(h);
  assert.ok(k > h && k <= bant.ust, `${k} hedef ${h}, üst ${bant.ust}`);
  assert.equal(pr.gorevTamam(g, a), false, 'gün tamamlanmadan işaretlenmez');
  store.guncelle((s) => { s.gunler[a].tamam = true; });
  assert.equal(pr.gorevTamam(g, a), true, 'bant üst sınırı');
});

test('P1-6: gün tamamlandı, hedef kaçtı: işaret yerine "Bugün olmadı, yarın yine"', async () => {
  await kur('y9-9-asim', 21);
  const a = anahtar();
  digerleriniBitir();
  const g = pr.gununGorevleri(a).gorevler.find((x) => x.kontrol === 'hedef');
  assert.equal(pr.gorevTamam(g, a), false);
  assert.equal(pr.gorevKacti(g, a), true);
  const satir = pr.gorevSatiri(a, 21);
  assert.match(metin(satir), /Bugün olmadı, yarın yine/);
  assert.match(metin(satir), /Yarın: Sıvı kaloriyi bırak/);
  assert.doesNotMatch(satir, /data-gorev="/, 'işaretlenecek görev yok');
  // Gün tamamlanmadıysa kaçmış sayılmaz
  store.guncelle((s) => { s.gunler[a].tamam = false; });
  assert.equal(pr.gorevKacti(g, a), false);
});

// ---------- 8. P1-7: 1. hafta özeti ----------
test('P1-7: 1. hafta özeti yargılamaz; tamamlanmamış günler sayım ve ortalamaya girmez', async () => {
  await kur('y9-7');
  const a = anahtar();
  assert.equal(pr.programGunu(a), 7);
  const o = pr.haftaOzeti(a);
  const tamamlanan = o.gunler.filter((d) => calc.gunToplam(d).kayit && calc.tamamlanmis(d));
  assert.equal(o.ortGun, tamamlanan.length, 'yalnız tamamlanan günler');
  assert.ok(!o.gunler.slice(1, 4).every(calc.tamamlanmis), '2. ve 4. gün eksik');
  const ort = tamamlanan.reduce((t, d) => t + calc.gunToplam(d).k, 0) / tamamlanan.length;
  assert.ok(Math.abs(o.ortK - ort) < 1e-6);
  assert.equal(o.hedefGunleri.filter(Boolean).length <= o.ortGun, true);
  const kart = pr.kocNotuKarti(o, 7, a);
  assert.match(metin(kart), /İlk haftayı bitirdin/);
  assert.doesNotMatch(metin(kart), /aşmadın|farkı|Altında|Üstünde/);
  assert.doesNotMatch(kart, /kk-aralik/, 'renkli şerit yok');
  assert.match(kart, /kk-noktalar/, 'yalnız kayıt günleri');
});

// ---------- 9. P1-8: uzun yokluktan dönüş ----------
test('P1-8: dönüş kartı varken "Dünü hatırlıyor musun?" yok; 3 günden uzun yoklukta "kaldığın günden devam"', async () => {
  await kur('y9-donus', 9);
  const a = anahtar();
  assert.equal(pr.programGunu(a), 13);
  const sd = calc.seriDurumu(a);
  assert.equal(sd.donus?.bosGun, 5);
  const html = ciz(bugunV);
  assert.match(metin(html), /Tekrar hoş geldin/);
  assert.doesNotMatch(metin(html), /Dünü hatırlıyor musun/, 'çelişen soru yok');
  assert.match(metin(html), /Program sen yokken 13\. güne geldi/);
  assert.match(html, /data-donus-devam="5"/);
  const t = pr.donusTeklifi(sd.donus, a);
  assert.deepEqual(t, { son: 7, simdi: 13, devam: 8, kaydir: 5 });
  pr.programiKaydir(t.kaydir);
  assert.equal(pr.programGunu(a), 8, 'kaldığı yerden: 8. gün');
  assert.equal(pr.gununGorevleri(a).baslik, 'Bütçe haftası başlıyor');
  assert.equal(calc.ogrenmeHaftasi(a), false);
});

test('P1-8: 3 gün ve altı yoklukta teklif yok; tek boş gün "dünü hatırlıyor musun" sorusu kalır', async () => {
  await kur('y9-donus', 9);
  const a = anahtar();
  // Yalnız 11.–13. gün boş (3 gün): kart var, teklif yok
  store.guncelle((s) => { for (const n of [8, 9, 10]) { const d = gunEkle(s.program.baslangic, n - 1); s.gunler[d].su = 1500; } });
  const sd = calc.seriDurumu(a);
  assert.equal(sd.donus?.bosGun, 2);
  assert.equal(pr.donusTeklifi(sd.donus, a), null);
  // Yalnız dün boş: dönüş kartı yok, unutulan gün sorusu var
  store.guncelle((s) => { const d = gunEkle(s.program.baslangic, 10); s.gunler[d].su = 1500; });
  assert.equal(calc.seriDurumu(a).donus, null);
  assert.match(metin(ciz(bugunV)), /Dünü hatırlıyor musun/);
});

// ---------- 10. P1-9: harcama Bugün ve İlerleme ----------
// Sıra 13: İlerleme dört sekme; harcama kartı Kilo sekmesinde (js/ilerlemeSekme.js SEKME_KARTLARI). Seçim store'da (s.ilerlemeSekme).
const zenginCiz = (gorunum, sekme) => { if (sekme) store.sessiz((s) => { s.ilerlemeSekme = sekme; }); ortak.ortak.gun = anahtar(); const kok = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] }; gorunum.render(kok); return kok.innerHTML; };
test('P1-9: karışık (orta güven) harcama Bugün\'de "hesapta kullanılan" diye adlandırılır; İlerleme aynı adı kullanır', async () => {
  await kur('demo');
  assert.equal(bugunV.harcamaAdi({ guven: 'orta' }, 'Harcaman'), 'Hesapta kullanılan harcama');
  assert.equal(bugunV.harcamaAdi({ guven: 'yuksek' }, 'Harcaman'), 'Harcaman');
  const pl = calc.plan();
  assert.ok(pl.kontrol, 'demo profilinde haftalık kontrol var');
  if (pl.kontrol) {
    // Sıra 16 / K8: Bugün'ün tek koç kartı haftalık kontrol, tam hâli açık (kısa kartta metin yok)
    store.guncelle((s) => { const k = s.kontroller.at(-1); k.goruldu = false; k.guven = 'orta'; s.kocSira = { t: anahtar(), id: 'kontrol', son: {}, acik: true }; });
    assert.match(metin(ciz(bugunV)), /Hesapta kullanılan harcama ~/);
  }
  const ilerleme = await import('../js/views/ilerleme.js');
  if (pl.tdeeKaynak === 'karma') assert.match(metin(zenginCiz(ilerleme, 'kilo')),/Hesapta kullanılan harcama ~/);
});

test('P1-9: kayıt modunda Bugün ve İlerleme aynı harcama sayısı', async () => {
  await kur('hamile');
  const pl = calc.plan();
  const n = pl.hedef.toLocaleString('tr-TR');
  assert.match(metin(ciz(bugunV)), new RegExp(`Harcaman ≈${n.replace('.', '\\.')} kcal`));
  const ilerleme = await import('../js/views/ilerleme.js');
  const { SEKME_KARTLARI } = await import('../js/ilerlemeSekme.js');
  assert.ok(SEKME_KARTLARI.kilo.includes('harcama'), 'harcama kartı Kilo sekmesinde');
  assert.match(metin(zenginCiz(ilerleme, 'kilo')), new RegExp(`Formülle tahmini harcaman: ≈${n.replace('.', '\\.')} kcal`));
});

// ---------- 11. P1-10: sağlık sorusu evet olanlar ----------
test('P1-10: doktor kartı ilk günlerde Bugün\'de, kapatılabilir; tansiyon görevi haftada bir', async () => {
  await kur('y9-saglik', 9);
  const a = anahtar(), p = store.get().profil;
  assert.equal(pr.programGunu(a), 1);
  assert.equal(bugunV.doktorKartiGerekli(p, a), true);
  assert.match(ciz(bugunV), /data-doktor-kart-yeri/);
  const kurulum = await import('../js/views/kurulum.js');
  const kart = bugunV.doktorKartiHtml(kurulum.doktorNotlari(p), true);
  assert.match(metin(kart), /Başlamadan önce doktoruna danış/);
  assert.match(metin(kart), /500 kcal/);
  assert.match(kart, /data-doktor-kapat/);
  assert.equal(bugunV.doktorKartiGerekli(p, gunEkle(a, 3)), false, '4. günde yok');
  store.guncelle((s) => { s.profil.doktorKartKapandi = a; });
  assert.equal(bugunV.doktorKartiGerekli(store.get().profil, a), false, 'kapatınca yok');
  // Tansiyon: programın her haftasının 2. günü
  for (const n of [2, 9, 16, 23, 30]) assert.ok(pr.gununGorevleri(gunNo(n)).gorevler.some((g) => g.id === 'tansiyon'), `${n}. gün`);
  for (const n of [1, 3, 8]) assert.ok(!pr.gununGorevleri(gunNo(n)).gorevler.some((g) => g.id === 'tansiyon'), `${n}. gün yok`);
  const g = pr.gununGorevleri(gunNo(2)).gorevler.find((x) => x.id === 'tansiyon');
  assert.equal(pr.gorevTamam(g, gunNo(2)), false);
  store.guncelle((s) => { s.saglikVeri.tansiyon.push({ t: gunNo(2), zaman: '08:00', buyuk: 128, kucuk: 82 }); });
  assert.equal(pr.gorevTamam(g, gunNo(2)), true, 'tansiyon kaydıyla kendiliğinden');
  // Sağlık sorusu "hayır": kart ve görev yok
  store.guncelle((s) => { s.profil.saglik = {}; s.profil.doktorKartKapandi = null; });
  assert.equal(bugunV.doktorKartiGerekli(store.get().profil, a), false);
  assert.ok(!pr.gununGorevleri(gunNo(2)).gorevler.some((x) => x.id === 'tansiyon'));
});

test('P1-10: antrenman kapısı (kalpte doktor onayı, şeker ilacında şeker notu) ve %5 kayıpta ilaç dozu kartı', async () => {
  const ae = await import('../js/antrenmanEkran.js');
  await kur('y9-saglik', 9);
  assert.deepEqual(ae.antrenmanKapisi(), { kalp: true, seker: true });
  store.guncelle((s) => { s.profil.kalpOnay = anahtar(); });
  assert.deepEqual(ae.antrenmanKapisi(), { kalp: false, seker: true }, 'onay bir kez');
  assert.equal(koc.ilacDozuUyarisi(anahtar()), null, '1. günde kayıp yok');
  await kur('y9-saglik-25', 9);
  const u = koc.ilacDozuUyarisi(anahtar());
  assert.ok(u && u.yuzde >= 5 && u.seker, JSON.stringify(u));
  const kk = kocEkran.kuralKarti(anahtar());
  assert.match(metin(kk), /İlaç dozunu doktorunla konuş/);
  assert.match(metin(kk), /%5’ini verdin/);
  store.guncelle((s) => { s.profil.ilacDozGoruldu = anahtar(); });
  assert.equal(koc.ilacDozuUyarisi(anahtar()), null, 'bir kez');
  store.guncelle((s) => { s.profil.ilacDozGoruldu = null; s.profil.saglik = { hamile: true, insulin: true }; });
  assert.equal(koc.ilacDozuUyarisi(anahtar()), null, 'kayıt modunda kilo kaybı değerlendirilmez');
});

test('P1-10: kayıt modunda (hamile + tansiyon) tansiyon görevi var, kilo verme dili yok; insülin notu yok', async () => {
  await kur('hamile', 9);
  store.guncelle((s) => { s.profil.saglik = { hamile: true, tansiyon: true }; });
  const gg = pr.gununGorevleri(anahtar());
  assert.equal(gg.gunNo, 9);
  assert.ok(gg.gorevler.some((g) => g.id === 'tansiyon'));
  for (const g of gg.gorevler) assert.doesNotMatch(`${g.metin} ${g.nasil || ''}`, /kalori hedef|aşma|kilo ver|açık/i);
  const kurulum = await import('../js/views/kurulum.js');
  const kart = bugunV.doktorKartiHtml(kurulum.doktorNotlari(store.get().profil), false);
  assert.doesNotMatch(metin(kart), /500 kcal|açığın/);
});

// ---------- 12. P1-11: günü tamamla ----------
test('P1-11: akşam 20:00\'den sonra öne çıkan satır "Günü tamamla"; gün özeti ve yarın için tek öneri', async () => {
  await kur('y9-9', 21);
  const a = anahtar();
  digerleriniBitir();
  // Yalnız gün sonu görevi (hedef) kaldı: akşam önerisi
  let satir = pr.gorevSatiri(a, 21);
  assert.match(satir, /data-gunu-tamamla/);
  assert.match(metin(satir), /Günü tamamla: bugünün özeti/);
  assert.doesNotMatch(pr.gorevSatiri(a, 19), /data-gunu-tamamla/, '20:00\'den önce yok');
  // Açık görev varsa önce o
  store.guncelle((s) => { s.gorulenKart = s.gorulenKart.filter((x) => x !== 'protein'); });
  assert.doesNotMatch(pr.gorevSatiri(a, 21), /data-gunu-tamamla/);
  digerleriniBitir();
  // Özet ve öneri
  const oz = pr.gunOzetiHtml(a);
  assert.match(metin(oz), /Kalori 2\.1\d\d kcal hedef \d\.\d{3}/);
  assert.match(metin(oz), /Yarın için tek öneri/);
  assert.match(metin(oz), /Yarın: Sıvı kaloriyi bırak/);
  assert.equal(pr.yarinOnerisi(a), 'Yarın yanında bir şişe su taşı.');
  // Gün tamamlanınca öneri satırı gider; görevler bitti (hedef bantta)
  store.guncelle((s) => { s.gunler[a].tamam = true; });
  satir = pr.gorevSatiri(a, 21);
  assert.doesNotMatch(satir, /data-gunu-tamamla/);
  assert.match(satir, /gorev-satir bitti/);
});

test('P1-11: yarın için tek öneri kuralları; 1. hafta ve kayıt modunda kalori yargısı yok', async () => {
  await kur('y9-9-asim', 21);
  const a = anahtar();
  assert.equal(pr.yarinOnerisi(a), 'Yarın normal planına dön; telafi için aç kalma.');
  store.guncelle((s) => { s.profil.saglik = { hamile: true }; });
  assert.notEqual(pr.yarinOnerisi(a), 'Yarın normal planına dön; telafi için aç kalma.');
  assert.match(metin(pr.gunOzetiHtml(a)), /harcaman ≈/);
  await kur('y9-7', 21);
  store.guncelle((s) => { s.gunler[anahtar()].ogun.aksam = [{ id: 'x', ad: 'Örnek öğün', k: 3000, p: 200, c: 1, f: 1 }]; });
  assert.notEqual(pr.yarinOnerisi(anahtar()), 'Yarın normal planına dön; telafi için aç kalma.', '1. hafta: kalori yargısı yok');
  // Program yokken de akşam önerisi
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'kullanici'; });
  assert.match(pr.gorevSatiri(anahtar(), 21), /data-gunu-tamamla/);
});

// ---------- 13. P1-12: bildirimler ----------
const planGunleri = (kod, gun = 7, simdi = new Date()) => bildirim.bildirimPlani(simdi, gun).filter((x) => Math.floor(x.id / 100) === kod).map((x) => anahtar(x.zaman));
test('P1-12: haftalık bildirim program sürerken programın özet gününde; ölçü günü tek işlevden', async () => {
  await kur('y9-17', 6);
  const a = anahtar(); // 17. gün
  assert.deepEqual(planGunleri(4), [gunNo(21)], 'program haftasının özet günü (21.), pazartesi değil');
  assert.deepEqual(planGunleri(5), [], 'ölçü 28. gün, 7 günlük planın dışında');
  assert.equal(calc.sonrakiOlcuGunu(a), gunNo(28));
  // Program bittikten sonra rutinin pazartesisi
  await kur('y9-29', 6);
  const pzt = planGunleri(4);
  assert.equal(pzt.length, 1);
  assert.equal(tarihten(pzt[0]).getDay(), 1);
});

test('P1-12: 3. ve 7. günde dönüş hatırlatması; akşam bildirimi kendiliğinden tamamlanan günde gelmez', async () => {
  await kur('y9-donus', 6);
  const a = anahtar(); // 13. gün, son kayıt 7. gün (6 gün önce)
  assert.deepEqual(planGunleri(8), [gunNo(14)], '7. gün (son kayıt + 7); 3. gün geçti');
  assert.ok(!planGunleri(3).includes(gunNo(14)), 'o gün olağan akşam bildirimi yok');
  // Bugün üç ana öğün yazıldı (tamamlanmış sayılır): bugünün akşam bildirimi gelmez
  await kur('y9-9', 6);
  const b = anahtar();
  assert.equal(calc.tamamlanmis(b), true);
  assert.equal(store.get().gunler[b].tamam, false);
  assert.ok(!planGunleri(3).includes(b), 'kendiliğinden tamamlanmış gün');
  assert.ok(planGunleri(3).includes(gunEkle(b, 1)));
  assert.deepEqual(planGunleri(8), [gunEkle(b, 3), gunEkle(b, 7)]);
});
