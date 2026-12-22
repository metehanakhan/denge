// Sıra 3 (30 günlük yolculuk denetimi P0-2, P0-4, P0-5). Sahte tarih ve saatle senaryolar; profiller yalnız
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
const ustSatir = (h) => /<span>(Bugünün görevi <i>[^<]*)<\/i><\/span>/.exec(h)?.[1].replace('<i>', '');
const gorevAdi = (h) => /class="esnek gs-metin"[^>]*><span>.*?<\/span><b>([^<]*)<\/b>/.exec(h)?.[1];

// 2026-12-09 Çarşamba; yolculuk-8 profilinde program 2026-12-02 Çarşamba başlar, bugün 8. gün (Bütçe haftası başlıyor)
const CARSAMBA = '2026-12-09';

// ---------- P0-2: görevler saate göre ----------
test('P0-2: görev grupları ve saate göre sıra (birim)', () => {
  const G = (kontrol) => ({ id: kontrol || 'x', kontrol });
  assert.equal(pr.gorevGrubu(G('tarti')), 'sabah');
  assert.equal(pr.gorevGrubu(G('tamam')), 'aksam');
  for (const k of ['hedef', 'sivi', 'cayseker']) assert.equal(pr.gorevGrubu(G(k)), 'gunSonu', k);
  for (const k of [null, 'ogunler3', 'kart:yag', 'su', 'protein', 'olcu4', 'ozet', 'adimHedef', 'tanis:deneyim']) assert.equal(pr.gorevGrubu(G(k)), 'gun', String(k));
  const gun8 = content.PROGRAM[7].gorevler; // [hedef, kart yağ, tartı]
  assert.deepEqual(gun8.map((g) => g.kontrol), ['hedef', 'kart:yag', 'tarti']);
  assert.deepEqual(pr.gorevSirasi(gun8, { saat: 7 }), [2, 1, 0], '07: tartı önce, hedef en sonda');
  assert.deepEqual(pr.gorevSirasi(gun8, { saat: 13 }), [1, 2, 0], '13: kart, sonra tartı; hedef engellemez');
  assert.deepEqual(pr.gorevSirasi(gun8, { saat: 21 }), [1, 2, 0], '21: hedef yine en sonda');
  const gun7 = content.PROGRAM[6].gorevler; // [özet, tartı, Günü tamamla]
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 7 }), [1, 0, 2]);
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 13 }), [0, 1, 2]);
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 21 }), [2, 0, 1], '21: akşam görevi ("Günü tamamla") öne');
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 2 }), [2, 0, 1], 'gece 02: gün kapanmadı, akşam sayılır');
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 5 }), [1, 0, 2], '05: sabah penceresi başlar');
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 11 }), [1, 0, 2], '11: sabah penceresi sürer');
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 12 }), [0, 1, 2]);
  assert.deepEqual(pr.gorevSirasi(gun7, { saat: 17 }), [2, 0, 1]);
  const gun10 = content.PROGRAM[9].gorevler; // [şekerli içecek, çay şekeri, hedef]: hepsi gün sonu, PROGRAM sırası
  for (const saat of [7, 13, 21]) assert.deepEqual(pr.gorevSirasi(gun10, { saat }), [0, 1, 2]);
  assert.deepEqual(pr.gorevSirasi(gun8, { saat: 7, bugun: false }), [0, 1, 2], 'geçmiş gün: PROGRAM sırası');
  assert.equal(pr.gorevUstSatiri(0, 3), 'Bugünün görevi <i>0/3 tamam</i>');
});

test('P0-2 senaryo: 8. gün 07, 13 ve 21; hedef görevi sabah tartısını saklamaz, sayaç biten görevi sayar', async () => {
  saatAyarla(CARSAMBA, 7);
  await profil('yolculuk-8');
  const bugun = anahtar();
  assert.equal(bugun, CARSAMBA);
  assert.equal(pr.programGunu(bugun), 8);
  assert.equal(tarihten(store.get().program.baslangic).getDay(), 3, 'program Çarşamba başladı');
  // 07:15, hiçbir görev yok
  let h = pr.gorevSatiri(bugun);
  assert.equal(gorevAdi(h), 'Sabah aç karnına tartıl');
  assert.equal(ustSatir(h), 'Bugünün görevi 0/3 tamam');
  // 13:15, tartı yapıldı, kart okunmadı
  saatAyarla(CARSAMBA, 13);
  store.guncelle((s) => { s.tarti.push({ t: bugun, kg: s.profil.kilo - 0.2 }); });
  h = pr.gorevSatiri(bugun);
  assert.equal(gorevAdi(h), '“Bir kaşık yağ ≈ 120 kcal” kartını oku');
  assert.equal(ustSatir(h), 'Bugünün görevi 1/3 tamam');
  // 21:15, kart da okundu, gün tamamlanmadı: kalan tek görev hedef; sayaç "2/3" (eskiden "3/3" yazıyordu)
  // Sıra 9 / P1-11: 20:00'den önce kalan tek görev hedef; 20:00'den sonra öne çıkan satır "Günü tamamla" önerisi
  saatAyarla(CARSAMBA, 19);
  store.guncelle((s) => { s.gorulenKart.push('yag'); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), yag: bugun }; gun(bugun).ogun.aksam = [{ id: 'y8a', ad: 'Örnek öğün', k: 520, p: 30, c: 50, f: 18 }]; });
  h = pr.gorevSatiri(bugun);
  assert.equal(gorevAdi(h), 'Günlük kalori hedefini aşma');
  assert.equal(ustSatir(h), 'Bugünün görevi 2/3 tamam');
  saatAyarla(CARSAMBA, 21);
  assert.equal(gorevAdi(pr.gorevSatiri(bugun)), 'Günü tamamla: bugünün özeti');
  // Günü tamamla: hepsi bitti
  store.guncelle(() => { gun(bugun).tamam = true; });
  assert.match(pr.gorevSatiri(bugun), /gorev-satir bitti/);
});

test('P0-2 senaryo: denetimdeki durum (tartısız gün) — öğlen kart, akşam tartı; hedef hiç önde değil', async () => {
  saatAyarla(CARSAMBA, 13);
  await profil('yolculuk-8');
  const bugun = anahtar();
  assert.equal(gorevAdi(pr.gorevSatiri(bugun)), '“Bir kaşık yağ ≈ 120 kcal” kartını oku', '13: tartı penceresi geçti, kart önde');
  store.guncelle((s) => { s.gorulenKart.push('yag'); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), yag: bugun }; });
  for (const saat of [7, 13, 21]) {
    saatAyarla(CARSAMBA, saat);
    assert.equal(gorevAdi(pr.gorevSatiri(bugun)), 'Sabah aç karnına tartıl', `${saat}: açık tartı hedef görevinin arkasında kalmaz`);
  }
  // Gün 7 (Günü tamamla görevi olan gün) akşam: "Günü tamamla" önde
  saatAyarla(CARSAMBA, 21);
  store.guncelle((s) => { s.program.baslangic = gunEkle(bugun, -6); });
  assert.equal(pr.programGunu(bugun), 7);
  assert.equal(gorevAdi(pr.gorevSatiri(bugun)), 'Gün sonunda “Günü tamamla”ya dokun');
  saatAyarla(CARSAMBA, 7);
  assert.equal(gorevAdi(pr.gorevSatiri(bugun)), 'Sabah aç karnına tartıl');
});

test('P0-2: işaret dairesi ve eylem düğmesi gösterilen görevin dizinini taşır (gorevTiklama aynı görevi bulur)', async () => {
  saatAyarla(CARSAMBA, 7);
  await profil('yolculuk-8');
  const h = pr.gorevSatiri(anahtar());
  const gg = pr.gununGorevleri(anahtar());
  const i = +/data-gorev="(\d+)"/.exec(h)[1];
  assert.equal(gg.gorevler[i].kontrol, 'tarti');
  assert.equal(+/data-gorev-eylem="(\d+)"/.exec(h)[1], i);
  assert.equal(+/data-gorev-nasil="(\d+)"/.exec(h)[1], i);
});

// ---------- P0-4: bütçe haftası program haftası ----------
test('P0-4 senaryo: Çarşamba başlayan kullanıcı, 8. gün: bütçe haftası bugün başlar, öğrenme günleri sayılmaz', async () => {
  saatAyarla(CARSAMBA, 13);
  await profil('yolculuk-8');
  const bugun = anahtar();
  const bh = calc.butceHaftasi(bugun);
  assert.deepEqual(bh, { bas: bugun, programHaftasi: 2 });
  const hb = calc.haftalikButce(bugun);
  assert.equal(hb.gunSay, 1);
  assert.equal(hb.gunSayisi, 1);
  assert.equal(hb.yenen, calc.gunToplam(bugun).k);
  assert.ok(hb.fark >= 0, 'ilk gün aşım yok: ' + hb.fark);
  const h = ciz(ogunler);
  assert.match(metin(h), /2\. hafta \(1 gün kayıt\)/);
  assert.ok(!/Bu hafta \(/.test(h));
  assert.ok(!/Haftada [\d.]+ kcal üstünde/.test(metin(h)), 'bütçe haftasının ilk gününde aşım uyarısı yok');
  // Eski davranış (takvim haftası) aynı günlerde aşım gösterirdi: denetimin bulgusu bu veriyle üretiliyor
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'deneyim'; });
  const eski = calc.haftalikButce(bugun);
  assert.equal(eski.bas, '2026-12-07', 'program kapalı: takvim haftası (pazartesi)');
  assert.equal(eski.programHaftasi, null);
  assert.equal(eski.gunSay, 3);
  assert.ok(eski.fark < 0, 'takvim haftası öğrenme günlerini sayıp aşım gösteriyor: ' + eski.fark);
  const he = metin(ciz(ogunler));
  assert.match(he, /Bu hafta \(3 gün kayıt\)/, 'program kapalıyken eski gösterim');
  assert.match(he, /Haftada [\d.]+ kcal üstünde/);
});

test('P0-4: program haftası sınırları (1., 7., 8., 14., 15., 28. gün) ve program sonrası takvim haftası', async () => {
  saatAyarla(CARSAMBA, 13);
  await profil('yolculuk-8');
  const bas = store.get().program.baslangic;
  const gunNo = (n) => gunEkle(bas, n - 1);
  for (const [n, basNo, hafta] of [[1, 1, 1], [7, 1, 1], [8, 8, 2], [14, 8, 2], [15, 15, 3], [21, 15, 3], [22, 22, 4], [28, 22, 4]]) {
    assert.deepEqual(calc.butceHaftasi(gunNo(n)), { bas: gunNo(basNo), programHaftasi: hafta }, `${n}. gün`);
  }
  const g29 = gunNo(29); // 2026-12-30 Çarşamba
  assert.deepEqual(calc.butceHaftasi(g29), { bas: '2026-12-28', programHaftasi: null }, '29. gün: takvim haftası');
  assert.deepEqual(calc.butceHaftasi(gunEkle(bas, -1)), { bas: '2026-11-30', programHaftasi: null }, 'program öncesi: takvim haftası');
});

// ---------- P0-5: erken yanıt eşiği plana göre ----------
const kisiYukle = async (ad, ek = null, tarti = null) => {
  saatAyarla(CARSAMBA, 9);
  await profil(ad);
  if (ek || tarti) store.guncelle((s) => { if (ek) Object.assign(s.profil, ek); if (tarti) s.tarti = tarti(s); });
};
// 30 günlük doğrusal tartı (kg) — yalnız senaryo için, ERKEN_KISI'nin kilosundan
const dogrusal = (kayip) => (s) => Array.from({ length: 31 }, (_, i) => ({ t: gunEkle(s.program.baslangic, i), kg: Math.round((P.ERKEN_KISI.kilo - (kayip * i) / 30) * 100) / 100 }));

test('P0-5 senaryo: şeker ilacı (insülin), açık yumuşak, 4 haftada ≈ %1,9: planın önünde, "ilk ay düşük" yok', async () => {
  await kisiYukle('erken-seker');
  const pl = calc.plan();
  assert.equal(pl.insulin, true);
  assert.ok(pl.acik <= 500 && pl.acik <= pl.tdee * 0.2 + 10, 'güvenlik sınırı: açık ' + pl.acik);
  assert.ok(pl.acik > 300 && pl.acik < 420, 'yumuşak açık ≈ 379 kcal: ' + pl.acik);
  const e = koc.erkenYanit();
  assert.ok(e, 'kart günü (30. gün)');
  assert.equal(e.gun, 30);
  assert.ok(e.yuzde > 1.7 && e.yuzde < 2, 'trend kaybı ≈ %1,9 (eski sabit eşiğin altında): ' + e.yuzde);
  assert.ok(e.beklenenYuzde < e.yuzde, `plan ≈%${e.beklenenYuzde.toFixed(2)} bekliyordu, kullanıcı önde`);
  assert.equal(e.iyi, true);
  const k = metin(kocEkran.kuralKarti());
  assert.match(k, /İlk ayın harika geçti/);
  assert.ok(!/İlk ayın değerlendirmesi|kayıt doğruluğu/.test(k));
  assert.match(k, /planın ≈%\d+,\d bekliyordu/);
});

test('P0-5 senaryo: ilaçsız yumuşak açık (Rahat), normal plan ve gerçekten yavaş giden kullanıcı', async () => {
  // Yumuşak açık: "Rahat" hız, 30 günde 1,5 kg doğrusal (trend ≈ %1,1, eski eşiğin altında); planın beklediğinin yarısından fazlası
  await kisiYukle('erken-yavas', { hiz: 0.5 }, dogrusal(1.5));
  let e = koc.erkenYanit();
  assert.ok(e.yuzde < 2, 'eski eşiğin altında: ' + e.yuzde);
  assert.equal(e.iyi, true, `Rahat planı ≈%${e.beklenenYuzde.toFixed(2)} bekliyor; %${e.yuzde.toFixed(2)} yarısından fazla`);
  // Normal plan ("Dengeli"), 30 günde 3 kg
  await kisiYukle('erken-yavas', null, dogrusal(3));
  e = koc.erkenYanit();
  assert.equal(e.iyi, true, JSON.stringify(e));
  assert.match(metin(kocEkran.kuralKarti()), /İlk ayın harika geçti/);
  // Gerçekten yavaş: ≈ %0,6
  await kisiYukle('erken-yavas');
  e = koc.erkenYanit();
  assert.ok(e.yuzde > 0.4 && e.yuzde < 0.8, 'trend kaybı ≈ %0,6: ' + e.yuzde);
  assert.equal(e.iyi, false);
  assert.ok(e.yuzde < e.esikYuzde, `eşik %${e.esikYuzde.toFixed(2)} (beklenen %${e.beklenenYuzde.toFixed(2)} × 0,5)`);
  const k = metin(kocEkran.kuralKarti());
  assert.match(k, /İlk ayın değerlendirmesi/);
  assert.match(k, /kayıt doğruluğu haftası/);
  assert.match(k, /planın ≈%\d+,\d bekliyordu/);
});

test('P0-5 birim: eşik beklenen kaybın %50\'si; beklenen kayıp hallYolu, yoksa açık / kg enerjisi', async () => {
  assert.equal(koc.KURAL.erkenOran, 0.5);
  assert.ok(!('erkenEsik' in koc.KURAL), 'sabit %2 eşiği kalktı');
  await kisiYukle('erken-yavas');
  const p = store.get().profil;
  // Hall modeliyle (kurulumdaki tarih ve kilo koridoruyla aynı hesap)
  const { yol } = calc.hallYolu(p, 94, 1, { gun: 35 });
  const h28 = yol.find((x) => x.g === 28).kg;
  assert.ok(Math.abs(koc.beklenenKayip(p, 94, 28) - (94 - h28)) < 1e-9, 'haftalık noktada Hall ile aynı');
  const b30 = koc.beklenenKayip(p, 94, 30);
  assert.ok(b30 > 94 - h28 && b30 < 94 - yol.find((x) => x.g === 35).kg, '30. gün iki haftalık nokta arasında');
  // İnsülinde aynı model daha az bekler (açık ≤ %20, ≤ 500 kcal)
  assert.ok(koc.beklenenKayip({ ...p, saglik: { insulin: true } }, 94, 30) < b30);
  // Hedef kilo yoksa plan açığı / kg enerjisi; açık yoksa 0 ve kart yok
  store.guncelle((s) => { s.profil.hedefKilo = null; });
  const pl = calc.plan();
  assert.ok(pl.acik < 50, 'hedef kilo yok: açık yalnız yuvarlama (' + pl.acik + ')');
  assert.equal(koc.beklenenKayip(store.get().profil, 94, 30), 0);
  // Hedef kilo ilk kilonun yalnız 0,3 kg altında: Hall yolu yok, plan açığı / kg enerjisi
  const yedek = { ...p, hedefKilo: 93.8 };
  const ply = calc.plan(yedek);
  assert.equal(koc.beklenenKayip(yedek, 94, 30), ply.acik >= 50 ? (ply.acik * 30) / ply.kgEnerji : 0);
  assert.equal(koc.erkenYanit(), null, 'kayıp beklenmeyen planda erken yanıt kartı yok');
  assert.equal(koc.beklenenKayip(p, 94, 0), 0);
});

test('P0-5: eski senaryolar korunur (§4 kişisi: 30 günde 4 kg kutlama, 1 kg kayıt doğruluğu)', async () => {
  saatAyarla(CARSAMBA, 9);
  await profil('erken-yavas');
  const bugun = anahtar();
  const kur = (kayipKg) => store.guncelle((s) => {
    Object.assign(s.profil, { cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, saglik: {}, baslangicKilo: 114 });
    s.program.baslangic = gunEkle(bugun, -30);
    s.tarti = Array.from({ length: 31 }, (_, i) => ({ t: gunEkle(bugun, -30 + i), kg: +(114 - (kayipKg * i) / 30).toFixed(2) }));
  });
  kur(4);
  assert.equal(koc.erkenYanit(bugun).iyi, true);
  kur(1);
  assert.equal(koc.erkenYanit(bugun).iyi, false);
  SAHTE = null;
});
