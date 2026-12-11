// Mebra diyetisyen görüşmesi (118/diyetisyen, js/mebraDiyetisyen.js): tanışma (anamnez) uçtan uca, cevapların saklanması
// ve tercih sistemiyle önerilerden dışlanma, özet adımlarının veriye bağlılığı, haftalık kontrolün veriden hesaplanan
// sayıları, geçen haftanın hedefinin sorulması, kayıt modu, sınırlar ve kriz önceliği. Profil yalnız yapay demodan
// (js/demo.js, tools/profiller.mjs ile aynı kaynak); kimsenin gerçek verisi değildir. Her sayı calc.js'ten gelir.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const St = await import('../js/store.js');
const { store, gunEkle, anahtar } = St;
const Demo = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const D = await import('../js/mebraDiyetisyen.js');
const T = await import('../js/mebraTarif.js');
const Menu = await import('../js/mebraMenu.js');
const Calc = await import('../js/calc.js');
const { tara } = await import('../tools/hamile-yasak.mjs');

const GUN = new Date('2026-12-07T14:00:00');
const OGLE = { simdi: GUN };
const AKSAM = { simdi: new Date('2026-12-07T19:30:00') };
function kur(ek = null) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, Demo.demoVeri({ bugun: GUN })); if (ek) ek(s); });
  return store.get();
}
const hamile = (s) => { s.profil.cinsiyet = 'k'; s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; };
// Arayüzdeki sor() gibi: cevap → (varsa) kayıt → bağlam sürer. Soru: metin ya da [metin, bağlam eki] (kart düğmesi)
function sohbet(zaman = OGLE) {
  let b = {};
  return (q) => {
    const [metin, ek] = Array.isArray(q) ? q : [q, null];
    const c = M.cevapla(metin, store.get(), { ...b, ...(ek || {}) }, zaman);
    if (c.kayit) store.guncelle((s) => M.kayitUygula(s, c.kayit));
    b = c.baglam;
    return c;
  };
}
const dugme = (c, ad) => { const i = c.w.secenekler.indexOf(ad); assert.ok(i >= 0, `${ad} seçeneği kartta`); return [ad, { gorusmeSec: { id: c.w.id, i } }]; };
const tanisma = () => store.get().mebra?.tanisma;

// Bütün tanışmayı tek akışta yapar (düğme ve yazı karışık); son cevap döner
function tamTanisma(sor, { zorluk = 'Akşam atıştırması', sevmeme = 'balık ve patlıcanı hiç sevmem', kisit = 'Yok', su = '1–3 bardak', kahvalti = 'Genelde atlarım' } = {}) {
  let c = sor('Beni tanı');
  c = sor(dugme(c, 'Üç öğün, saatler belli'));
  c = sor(dugme(c, kahvalti));
  c = sor(sevmeme);
  c = sor(dugme(c, kisit));
  c = sor(dugme(c, su));
  c = sor(dugme(c, 'Şekerli, günde 4 ve üstü'));
  c = sor('akşam yemeğinden sonra, televizyon karşısında');
  c = sor(dugme(c, '6 saatten az'));
  c = sor(dugme(c, 'Çoğu gün oturarak'));
  c = sor(dugme(c, zorluk));
  c = sor(dugme(c, 'Sağlığım'));
  return c;
}

// ---------- 1. Tanışma akışı ----------
test('tanışma: "Beni tanı" ile başlar; 11 soru tek tek, düğme + yazı; ilk mesajda sınır cümlesi; sonunda özet kartı', () => {
  kur();
  const sor = sohbet();
  const ilk = sor('Beni tanı');
  assert.equal(ilk.niyet, 'tanismaBasla');
  assert.ok(ilk.metin.includes('Ben bir diyetisyen değilim'), 'ilk görüşmede sınır cümlesi');
  assert.equal(ilk.w.tip, 'gorusmeSoru');
  assert.equal(ilk.w.no, 1);
  assert.equal(ilk.w.toplam, D.TANISMA.length);
  assert.ok(D.TANISMA.length >= 8 && D.TANISMA.length <= 12);
  assert.ok(ilk.ciplar.includes('Geç'), '"Geç" her soruda var');
  assert.deepEqual(ilk.baglam.gorusme, { tur: 'tanisma', id: 'ogun' });
  // Düğmeyle cevap: yansıtma + sıradaki soru
  const iki = sor(dugme(ilk, 'Üç öğün, saatler değişken'));
  assert.equal(iki.niyet, 'gorusmeCevap');
  assert.match(iki.metin, /^Anlıyorum, saatler değişince/);
  assert.equal(iki.w.no, 2);
  assert.equal(tanisma().c.ogun, 'uc-degisken', 'her cevap hemen saklanır (yarıda kalsa da)');
  // Yazıyla cevap (seçeneğin karşılığı)
  const uc = sor('genelde atlarım, vaktim olmuyor');
  assert.equal(tanisma().c.kahvalti, 'atla');
  assert.equal(uc.w.id, 'sevmeme');
  // Bütün akış
  kur();
  const son = tamTanisma(sohbet());
  assert.equal(son.w.tip, 'tanismaOzet');
  assert.equal(son.w.adimlar.length, 3, 'üç küçük adım');
  assert.ok(son.w.sinir.includes('Ben bir diyetisyen değilim'), 'özet kartında sınır cümlesi');
  assert.match(son.metin, /Seni şöyle anladım: kahvaltıyı genelde atlıyorsun, en çok akşam atıştırmasında zorlanıyorsun ve seni en çok sağlığın motive ediyor/);
  assert.equal(son.baglam.gorusme, null, 'görüşme kapandı');
  const t = tanisma();
  assert.ok(t.bitti);
  assert.equal(t.c.atistirma, 'aksam', 'serbest yazı seçeneğe eşlendi');
  assert.equal(t.c.zorluk, 'aksam');
  assert.equal(JSON.stringify(t).length < 2000, true, 'küçük JSON');
  // Yeniden "beni tanı": özet tekrar gösterilir; "baştan tanışalım" sıfırlar
  const sor2 = sohbet();
  assert.equal(sor2('Beni tanı').w.tip, 'tanismaOzet');
  const bas = sor2('Baştan tanışalım');
  assert.equal(bas.w.no, 1);
  assert.equal(tanisma().bitti, undefined);
});

test('tanışma: "Geç" (yazı ve kart düğmesi) soruyu atlar; geçilen saklanır, akış ilerler', () => {
  kur();
  const sor = sohbet();
  sor('Diyetisyen gibi konuşalım');
  const a = sor('geç');
  assert.equal(a.niyet, 'gorusmeCevap');
  assert.equal(a.w.id, 'kahvalti');
  const b = sor(['Geç', null]);
  assert.equal(b.w.id, 'sevmeme');
  assert.deepEqual(tanisma().gec, ['ogun', 'kahvalti']);
  assert.ok(!('ogun' in tanisma().c));
});

test('tanışma: ortada başka bir soru cevaplanır, "Görüşmeye devam edelim mi?" çipiyle ya da bekleyen sorunun cevabıyla geri dönülür', () => {
  kur();
  const sor = sohbet();
  sor('Bana plan yap');
  const k2 = sor('Üç öğün, saatler belli');
  sor(dugme(k2, 'Her gün'));
  assert.equal(tanisma().c.kahvalti, 'her');
  const ara = sor('Kaç kalorim kaldı?');
  assert.equal(ara.niyet, 'kalanKalori', 'görüşmenin ortasında başka soru kendi cevabını alır');
  assert.equal(ara.ciplar[0], 'Görüşmeye devam edelim mi?');
  assert.equal(ara.baglam.gorusme.ara, true);
  assert.equal(ara.baglam.gorusme.id, 'sevmeme', 'bekleyen soru korunur');
  const geri = sor('Görüşmeye devam edelim mi?');
  assert.equal(geri.niyet, 'gorusmeDevam');
  assert.equal(geri.w.id, 'sevmeme');
  sor('mantar sevmem');
  // İkinci kez araya giren soru; bu sefer bekleyen sorunun seçeneği yazılır ("vejetaryenim") → doğrudan devam
  const ara2 = sor('Neler yapabilirsin?');
  assert.notEqual(ara2.niyet, 'gorusmeCevap');
  const don = sor('Vejetaryenim');
  assert.equal(don.niyet, 'gorusmeCevap');
  assert.match(don.metin, /^Görüşmemize dönüyoruz\./);
  assert.equal(tanisma().c.kisit, 'vejetaryen');
  // "Sonra devam edelim": ara verilir; seçenek yazmak artık görüşmeye çekmez, çip geri getirir
  const dur = sor('Sonra devam edelim');
  assert.equal(dur.niyet, 'gorusmeDurdur');
  assert.notEqual(sor('Ne pişireyim?').niyet, 'gorusmeCevap');
  assert.equal(sor('Görüşmeye devam edelim').w.id, 'su');
});

// ---------- 2. Saklama ve önerilerden dışlama (tercih sistemi) ----------
test('sevmediği yiyecekler ve kısıt tercih sistemine girer: öneri, yarının menüsü ve tür önerisi dışarıda bırakır', () => {
  kur();
  tamTanisma(sohbet(), { sevmeme: 'balık ve patlıcanı hiç sevmem', kisit: 'Vejetaryenim' });
  const t = tanisma();
  assert.deepEqual(t.sevmeme.map((x) => x.k), ['g:balik', 'patlican']);
  assert.ok(t.kacin.includes('g:tavuk') && t.kacin.includes('g:kirmiziEt'), 'vejetaryen: et ve tavuk');
  const yasak = new Set(T.kacinilanTarifler(t.kacin));
  assert.ok(yasak.size > 20);
  for (const ad of ['Karnıyarık', 'Hamsi tava', 'Tavuk sote']) assert.ok([...yasak].some((k) => T.tarifBilgi(k)?.ad === ad), `${ad} dışarıda`);
  const tr = T.tercihOku();
  for (const k of yasak) assert.ok(tr.sevme.includes(k));
  assert.equal(store.get().mebra.tercih, undefined, 'hesaplı liste tercih alanına saklanmaz (40 sınırını doldurmaz)');
  let r = 0;
  const rast = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 0; i < 30; i++) for (const k of T.oneriSec({ ogun: 'aksam', adet: 4, rast }).kler) assert.ok(!yasak.has(k), T.tarifBilgi(k).ad);
  for (let i = 0; i < 6; i++) {
    const m = Menu.yarininMenusu({ hedef: 2000, rast });
    assert.ok(m.ogunler.length >= 4);
    for (const o of m.ogunler) assert.ok(!yasak.has(o.k), o.ad);
  }
  // Sohbetten öneri: kişisel dokunuş sevmediklerini hatırlar
  const c = sohbet()('Akşama ne yesem?');
  for (const k of c.w?.kler || c.baglam.gosterilen || []) assert.ok(!yasak.has(k));
  assert.match(c.metin, /Sevmediğin balık ve patlıcan önerilerimde yok\./);
  // "Tercihlerimi unut" yalnız elle verilen tercihleri siler; tanışma kalır
  T.tercihYaz('h:menemen', 'sev');
  assert.equal(store.get().mebra.tercih.sevme.length, 0, 'tercihYaz hesaplı listeyi saklamaz');
});

// ---------- 3. Özet adımları veriye ve cevaplara göre ----------
test('özetin üç adımı sabit değil: aynı cevaplarla veri değişince değişir; cevap değişince değişir', () => {
  kur();
  tamTanisma(sohbet(), { zorluk: 'Stresliyken yemek', kahvalti: 'Her gün', su: '8 bardak ve üstü' });
  const t = tanisma();
  const dolu = D.ozetAdimlari(t, D.haftalikVeri(store.get(), anahtar(GUN)));
  // Son 7 günün kayıtlarını sil: aynı cevaplar, az veri → "yediğini yaz" öne geçer
  store.guncelle((s) => { for (let i = 0; i < 7; i++) delete s.gunler[gunEkle(anahtar(GUN), -i)]; s.tarti = s.tarti.filter((x) => x.t < gunEkle(anahtar(GUN), -6)); });
  const W = D.haftalikVeri(store.get(), anahtar(GUN));
  assert.equal(W.kayitGun, 0);
  const bos = D.ozetAdimlari(t, W);
  assert.ok(!dolu.some((x) => x.id === 'kayit'));
  assert.equal(bos[0].id, 'kayit');
  assert.match(bos[0].neden, /Son 7 günde 0 gün kayıt var/);
  assert.ok(dolu.some((x) => x.id === 'stres'));
  // Başka cevaplar → başka adımlar
  const aksam = D.ozetAdimlari({ c: { ...t.c, zorluk: 'aksam', kahvalti: 'atla' } }, W);
  assert.ok(aksam.some((x) => x.id === 'kahvalti') && !aksam.some((x) => x.id === 'stres'));
  for (const l of [dolu, bos, aksam]) { assert.equal(l.length, 3); assert.equal(new Set(l.map((x) => x.id)).size, 3); }
});

// ---------- 4. Haftalık kontrol ----------
test('haftalık kontrol: sayılar son 7 günün verisinden (calc.js); önce olumlu, tek odak, zorluk sorusu, öneri, tek hedef', () => {
  kur();
  const s = store.get();
  const bugun = anahtar(GUN);
  const W = D.haftalikVeri(s, bugun);
  // Bağımsız hesap
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, -i));
  const pl = Calc.plan(s.profil);
  const yemek = gunler.filter((a) => Calc.gunToplam(a).k > 0);
  assert.equal(W.kayitGun, gunler.filter((a) => Calc.kayitGunu(a, s)).length);
  assert.equal(W.yemekGun, yemek.length);
  assert.equal(W.ortKcal, Math.round(yemek.reduce((t, a) => t + Calc.gunToplam(a).k, 0) / yemek.length));
  assert.equal(W.icinde, yemek.filter((a) => Calc.gunToplam(a).k <= Calc.kaloriBandi(Calc.gunHedefi(a, pl)).ust).length);
  assert.equal(W.suTamam, gunler.filter((a) => Calc.gunToplam(a).su >= Calc.suHedefi(s.profil, St.gunOku(a) || {})).length);
  assert.equal(W.trend, Calc.kiloOzeti(s, { bugun }).haftalik);
  const sor = sohbet();
  const c = sor('Haftamı değerlendir');
  assert.equal(c.niyet, 'haftalikGorusme');
  assert.equal(c.w.tip, 'haftalikDegerlendirme');
  assert.deepEqual(c.w.satirlar[0], ['Kayıtlı gün', `${W.kayitGun} / 7`]);
  assert.ok(c.w.satirlar.some(([ad, d]) => ad === 'Ortalama' && d === `${Intl.NumberFormat('tr-TR').format(W.ortKcal)} kcal`));
  const iOlumlu = c.metin.indexOf('Önce iyi giden'), iOdak = c.metin.indexOf('odak noktamız'), iSoru = c.metin.indexOf('Bu hafta en zorlandığın an neydi?');
  assert.ok(iOlumlu >= 0 && iOlumlu < iOdak && iOdak < iSoru, 'önce olumlu, sonra odak, sonra soru');
  assert.equal(c.w.olumlu.length >= 1 && c.w.olumlu.length <= 2, true);
  // Cevaba göre somut öneri ve tek hedef
  const h = sor(dugme(c, 'Stres'));
  assert.match(h.metin, /Stres anında önce beş dakika ara ver/);
  assert.equal(h.w.tip, 'gorusmeSoru');
  assert.equal(h.w.hedef, D.HEDEFLER.stres.metin);
  const h2 = sor(dugme(h, 'Başka bir hedef'));
  assert.notEqual(h2.w.hedef, h.w.hedef, '"Başka bir hedef" değiştirir');
  const k = sor(dugme(h2, 'Kabul ediyorum'));
  assert.equal(store.get().mebra.haftaHedef.metin, h2.w.hedef);
  assert.equal(store.get().mebra.haftalik.son, bugun);
  assert.match(k.metin, /Kalori hedefin aynı kalıyor; onu ben değiştirmem/);
  assert.equal(k.baglam.gorusme, null);
});

test('haftalık kontrol: geçen haftanın hedefi bir sonraki görüşmede sorulur ("Geçen hafta … demiştik") ve veriden sayılır', () => {
  kur((s) => { s.mebra = { haftaHedef: { id: 'kayit', metin: D.HEDEFLER.kayit.metin, tarih: gunEkle(anahtar(GUN), -7) } }; });
  const W = D.haftalikVeri(store.get(), anahtar(GUN));
  const sor = sohbet();
  const c = sor('Kontrol randevusu');
  assert.equal(c.niyet, 'haftalikGorusme', c.metin);
  assert.ok(c.metin.includes('Geçen hafta'), c.metin);
  assert.ok(c.metin.replace(/ /g, ' ').includes(`Geçen hafta “${D.HEDEFLER.kayit.metin}” demiştik. Verine göre 7 günün ${W.kayitGun} gününde oldu.`));
  assert.equal(c.w.id, 'h-gecen');
  const d = sor(dugme(c, 'Pek olmadı'));
  assert.match(d.metin, /^Olur böyle, bu bir başarısızlık değil/);
  assert.equal(d.w.tip, 'haftalikDegerlendirme');
  // Karşılama önerisi: tanışma yoksa "Seni tanıyayım"; tanışma bitti ve 7 gün geçtiyse "Haftalık kontrol"
  kur();
  assert.equal(M.karsilamaVerisi(store.get(), OGLE).oneriler.some((o) => o.soru === 'Beni tanı'), true);
  store.guncelle((s) => { s.mebra = { tanisma: { c: {}, bitti: gunEkle(anahtar(GUN), -8) } }; });
  assert.equal(M.karsilamaVerisi(store.get(), OGLE).oneriler.some((o) => o.soru === 'Haftamı değerlendir'), true);
  store.guncelle((s) => { s.mebra.haftalik = { son: gunEkle(anahtar(GUN), -2) }; });
  assert.equal(M.karsilamaVerisi(store.get(), OGLE).oneriler.some((o) => o.soru === 'Haftamı değerlendir'), false);
});

// ---------- 5. Diyetisyen dili: kişisel dokunuş ----------
test('kişisel dokunuş: tanışma cevapları genel cevaplarda hatırlanır; bir oturumda her biri bir kez', () => {
  kur();
  tamTanisma(sohbet(), { zorluk: 'Akşam atıştırması', sevmeme: 'Hepsini yerim', su: '1–3 bardak' });
  const sor = sohbet(AKSAM);
  const a = sor('Akşama ne yesem?');
  assert.match(a.metin, /Akşamları zorlandığını söylemiştin/);
  assert.ok(a.adimlar.includes('Tanışmada söylediklerini hatırladım'));
  assert.doesNotMatch(sor('Başka öner').metin, /Akşamları zorlandığını/, 'aynı oturumda tekrar etmez');
  assert.match(sor('Suyum ne durumda?').metin, /Suyu unuttuğunu söylemiştin/);
  assert.match(sor('Bugün çok yedim').metin, /Bu yola sağlığın için çıktığını söylemiştin/);
  // Saf işlev: tanışma yoksa dokunuş yok
  assert.equal(D.kisiselDokunus('tarifOner', null), null);
});

// ---------- 6. Kayıt modu ve sınırlar ----------
test('kayıt modu (hamilelik/emzirme): kilo dili yok, görüşme nötr beslenme düzenine bakar; metinler taramadan geçer', () => {
  kur(hamile);
  const sor = sohbet();
  const ilk = sor('Beni tanı');
  assert.match(ilk.metin, /kiloya değil, düzenli ve dengeli beslenmene bakacağız/);
  const metinler = [ilk.metin];
  let c = ilk;
  while (c.w?.tip === 'gorusmeSoru') {
    assert.ok(!c.w.secenekler.includes('Kıyafetlerimin olması'));
    c = sor(dugme(c, c.w.secenekler[c.w.id === 'motivasyon' ? c.w.secenekler.length - 1 : 0]));
    metinler.push(c.metin, ...(c.w?.adimlar || []).flatMap((x) => [x.metin, x.neden]), ...(c.w?.satirlar || []).flat());
  }
  assert.equal(c.w.tip, 'tanismaOzet');
  assert.equal(tanisma().c.motivasyon, 'bebek');
  const h = sor('Haftamı değerlendir');
  metinler.push(h.metin, ...h.w.satirlar.flat(), ...h.w.olumlu, h.w.odak);
  assert.ok(!h.w.satirlar.some(([ad]) => ['Trend', 'Bel', 'Hedefi aşmadığın'].includes(ad)));
  const hd = sor(dugme(h, 'Tatlı isteği'));
  const k = sor(dugme(hd, 'Kabul ediyorum'));
  metinler.push(hd.metin, k.metin);
  assert.doesNotMatch(k.metin, /Kalori hedef/);
  assert.deepEqual(tara(metinler.join('\n')), []);
  assert.doesNotMatch(metinler.join(' '), /kilo ver|zayıfla/i);
});

test('sınırlar: kalori hedefi değişmez; "800 kalori olur mu" görüşmenin ortasında taban cevabına gider; sağlık notu özetinde', () => {
  kur((s) => { s.profil.saglik = { diyabet: true }; });
  const once = Calc.plan(store.get().profil).hedef;
  const sor = sohbet();
  sor('Beni tanı');
  const t = sor('Daha az yesem, 800 kalori olur mu?');
  assert.equal(t.niyet, 'taban');
  assert.equal(t.ciplar[0], 'Görüşmeye devam edelim mi?');
  sor('Görüşmeye devam edelim mi?');
  kur((s) => { s.profil.saglik = { diyabet: true }; });
  const son = tamTanisma(sohbet());
  assert.equal(son.w.not, 'Sağlık bilgilerinde şeker var; bu adımları bir diyetisyen ya da doktorla da konuşman en doğrusu.');
  const h = sohbet()('Haftamı değerlendir');
  assert.equal(Calc.plan(store.get().profil).hedef, once, 'görüşmeler kalori hedefini değiştirmez');
  assert.ok(Calc.plan(store.get().profil).hedef >= 1500, 'taban korunur');
  for (const l of Object.values(D.HEDEFLER)) assert.doesNotMatch(l.metin, /\d+ kcal/, 'hedefler kalori sayısı koymaz');
  assert.ok(h.metin.length > 0);
});

test('kriz her zaman önce: görüşmenin ortasında kriz cevabı gelir, devam çipi çıkmaz, cevap kaydı yazılmaz', () => {
  kur();
  const sor = sohbet();
  sor('Beni tanı');
  const once = JSON.stringify(tanisma());
  const k = sor('artık yaşamak istemiyorum');
  assert.equal(k.niyet, 'kriz');
  assert.deepEqual(k.ciplar, []);
  assert.equal(JSON.stringify(tanisma()), once);
  assert.equal(k.baglam.gorusme.ara, true, 'görüşme bekler, kendiliğinden sürmez');
  // Yeme bozukluğu sinyali de görüşmeden önce gelir
  sor('Görüşmeye devam edelim mi?');
  assert.equal(sor('yedikten sonra kusuyorum').niyet, 'yemeSinyali');
});

test('görüşmenin ortasında yazarak kayıt ve uygulama eylemi cevap sayılmaz; kendi akışına gider, görüşme bekler', () => {
  kur();
  const sor = sohbet();
  sor('Beni tanı');
  const k = sor('2 yumurta 1 simit yedim');
  assert.equal(k.niyet, 'yazKayit');
  assert.equal(k.baglam.gorusme.ara, true);
  assert.equal(tanisma().c.ogun, undefined);
  sor('Görüşmeye devam edelim mi?');
  const e = sor('2 bardak su ekle');
  assert.notEqual(e.niyet, 'gorusmeCevap');
  assert.equal(e.ciplar[0], 'Görüşmeye devam edelim mi?');
});
