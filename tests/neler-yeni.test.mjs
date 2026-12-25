// 1.15.0 §2.8: "Neler yeni" ekranı (js/surumNotlari.js), yerel hata günlüğü (js/surum.js) ve "Sorun bildir"
// (js/sorunBildir.js). Bir kez gösterim, kurulumda gösterilmeme, erteleme kuralları (soğuk başlatmada kısayol dahil),
// ≤ 40 kelime; günlükte 50 sınırı, kısaltma ve kişisel veri kırpma; e-posta taslağında kişisel veri olmaması.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
globalThis.location ??= { hash: '#/bugun' };

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (f) => readFileSync(resolve(KOK, f), 'utf8');
const { store } = await import('../js/store.js');
const S = await import('../js/surum.js');
const N = await import('../js/surumNotlari.js');
const B = await import('../js/sorunBildir.js');

const TUR = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true };
const eskiKullanici = (ek = {}) => ({ profil: { kurulum: true }, tur: { ...TUR }, gorulenSurum: null, ...ek });

// ---------- Neler yeni: metin
// Bekleyen işler de birleşince aynı ekrana gelecek: hem bugünkü hem dolu hâli kurala uymalı
const DOLU = Object.fromEntries(Object.entries(N.SURUM_NOTLARI).map(([v, l]) => [v, l.map(({ bekliyor, ...m }) => m)]));
test('neler yeni: her sürümde 3–5 madde, toplam ≤ 40 kelime (ekran adı dahil), orta nokta ve emoji yok, sayının yanında birim', async () => {
  const { SIMGELER } = await import('../js/simgeler.js');
  assert.ok(N.SURUM_NOTLARI['1.20.6'], '1.20.6 notu var');
  for (const notlar of [N.SURUM_NOTLARI, DOLU]) for (const v of Object.keys(notlar)) {
    assert.match(v, /^\d+\.\d+\.\d+$/);
    const maddeler = N.gorunenMaddeler(notlar[v]);
    assert.ok(maddeler.length >= 3 && maddeler.length <= N.NOT_EN_COK, `${v}: ${maddeler.length} madde`);
    assert.ok(N.notKelime(maddeler) <= N.NOT_KELIME, `${v}: ${N.notKelime(maddeler)} kelime`);
  }
  for (const m of Object.values(N.SURUM_NOTLARI).flat()) {
    const yazi = `${m.baslik} ${m.metin}`;
    assert.ok(m.kure || SIMGELER[m.simge], `simge: ${m.simge}`);
    assert.ok(!/·|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(yazi), yazi);
    assert.ok(N.kelimeSay(m.baslik) <= 7 && m.metin.length <= 60, `başlık ≤ 7 kelime, metin ≤ 60 karakter: ${yazi}`);
    for (const x of yazi.matchAll(/\d+(?:[.,]\d+)?/g)) assert.match(yazi.slice(x.index + x[0].length), /^ \p{L}/u, `birimsiz sayı: ${yazi}`);
  }
});

test('neler yeni: işi henüz sürümde olmayan madde (bekliyor) ekranda görünmez; hepsi bekliyorsa ekran açılmaz', () => {
  const m = (baslik, bekliyor) => ({ simge: 'ogun', baslik, metin: 'x', ...(bekliyor ? { bekliyor } : {}) });
  const notlar = { '2.0.0': [m('var'), m('yok', 'claude/bir-dal')], '2.1.0': [m('yok', 'claude/bir-dal')] };
  assert.deepEqual(N.nelerYeniNotu('1.0.0', '2.0.0', notlar).maddeler.map((x) => x.baslik), ['var']);
  assert.equal(N.nelerYeniNotu('2.0.0', '2.1.0', notlar), null);
  for (const x of N.nelerYeniNotu(null, '1.20.6').maddeler) assert.ok(!x.bekliyor);
});

test('neler yeni: tek ekran, mezura şeridi, adla karşılama, tek düğme; ad kaçışlı', async () => {
  const [{ simgeKutusu }, { kure }, { dalga }, { esc }] = await Promise.all([import('../js/simgeler.js'), import('../js/mebranGiris.js'), import('../js/views/kurulum.js'), import('../js/ui.js')]);
  const ek = { simgeKutusu, kure, dalga, esc };
  const not = { surum: '1.20.6', maddeler: N.gorunenMaddeler(DOLU['1.20.6']) };
  const h = N.nelerYeniHtml(not, { ad: '<b>Deniz', ...ek });
  assert.match(h, /class="k-dalga"/); assert.match(h, /Kiloa yenilendi/); assert.match(h, /Hoş geldin &lt;b&gt;Deniz/);
  assert.equal((h.match(/<li /g) || []).length, not.maddeler.length);
  assert.equal((h.match(/<button/g) || []).length, 1, 'tek düğme');
  assert.match(h, /mbr-kure/, 'asistan maddesi Mebran küresiyle');
  assert.match(N.nelerYeniHtml(not, ek), /Sürüm 1\.20\.6/, 'ad yoksa sürüm');
  assert.ok(!/undefined|NaN/.test(h));
  // Sonradan yeniden açılır
  assert.match(oku('js/views/daha.js'), /data-neler-yeni[\s\S]*nelerYeniAc\(\)/);
});

// ---------- Neler yeni: gösterim kuralları
test('neler yeni: eski sürümden gelen kullanıcıya gösterilir, gösterildikten sonra bir daha çıkmaz', () => {
  const k = N.nelerYeniKarar(eskiKullanici(), { surum: '1.15.0' });
  assert.equal(k.durum, 'goster');
  assert.equal(k.not.surum, '1.15.0');
  assert.deepEqual(N.nelerYeniKarar(eskiKullanici({ gorulenSurum: '1.15.0' }), { surum: '1.15.0' }), { durum: 'goruldu' });
  assert.deepEqual(N.nelerYeniKarar(eskiKullanici({ gorulenSurum: '1.16.0' }), { surum: '1.15.0' }), { durum: 'goruldu' });
  // Açılırken yazılır (kapatılsa da tekrar çıkmaz)
  assert.match(oku('js/surumNotlari.js'), /store\.sessiz\(\(s\) => \{ s\.gorulenSurum = surum; \}\);\n  await nelerYeniAc\(/);
});

test('neler yeni: kurulumda ve kurulumdan hemen sonra gösterilmez; yedekten geri yükleme de tanışma sayılır', () => {
  assert.deepEqual(N.nelerYeniKarar({ profil: { kurulum: false }, tur: {} }, { surum: '1.15.0' }), { durum: 'ertele', neden: 'kurulum' });
  // Kurulum bitince bu sürüm görülmüş yazılır
  assert.match(oku('js/views/kurulum.js'), /function bitir\(\)[\s\S]{0,1400}s\.gorulenSurum = SURUM;/);
  // Hoş geldin hikâyesi henüz gösterilmemiş (kurulum yeni bitti): ertelenir
  assert.deepEqual(N.nelerYeniKarar(eskiKullanici({ tur: {} }), { surum: '1.15.0' }), { durum: 'ertele', neden: 'tur' });
  // Yedekten geri yükleme
  store.sifirla();
  store.iceAktar(JSON.stringify({ v: 2, profil: { kurulum: true, ad: 'Deniz' }, tarti: [], gunler: {}, olcum: [] }));
  assert.equal(store.get().gorulenSurum, S.SURUM);
  store.iceAktar(JSON.stringify({ v: 3, gorulenSurum: '99.0.0', profil: { kurulum: true }, tarti: [], gunler: {}, olcum: [] }));
  assert.equal(store.get().gorulenSurum, '99.0.0', 'daha yeni değer korunur');
});

test('neler yeni: erteleme kuralları (tur, açık pencere, Bugün dışı ekran, soğuk başlatmada kısayol)', () => {
  const e = (s, o) => N.nelerYeniKarar(s, { surum: '1.15.0', ...o });
  assert.deepEqual(e(eskiKullanici({ tur: { ...TUR, bugun: false } })), { durum: 'ertele', neden: 'tur' });
  // Bugün turunu hoş geldin hikâyesi eklenmeden önce görmüş eski kullanıcı (tur.hosgeldin hiç yazılmadı): gösterilir
  const { hosgeldin, ...eskiTur } = TUR;
  assert.equal(e(eskiKullanici({ tur: eskiTur })).durum, 'goster');
  assert.equal(e(eskiKullanici({ tur: { bugun: true } })).durum, 'goster');
  assert.deepEqual(e(eskiKullanici(), { kisayol: true }), { durum: 'ertele', neden: 'kisayol' });
  assert.deepEqual(e(eskiKullanici(), { acikPencere: true }), { durum: 'ertele', neden: 'pencere' });
  assert.deepEqual(e(eskiKullanici(), { rota: 'ogunler' }), { durum: 'ertele', neden: 'rota' });
  // Ertelenen sonraki açılışta gösterilir (hiçbir şey yazılmadığı için)
  assert.equal(e(eskiKullanici()).durum, 'goster');
});

test('neler yeni: atlanan sürümlerden en yenisi; notu olmayan yama sürümü sessizce görüldü', () => {
  const notlar = { '1.15.0': [1, 2, 3], '1.16.0': [4, 5, 6] };
  assert.equal(N.nelerYeniNotu('1.13.0', '1.17.0', notlar).surum, '1.16.0');
  assert.equal(N.nelerYeniNotu(null, '1.15.2', notlar).surum, '1.15.0');
  assert.equal(N.nelerYeniNotu('1.15.0', '1.15.1', notlar), null);
  assert.deepEqual(N.nelerYeniKarar(eskiKullanici({ gorulenSurum: '1.15.0' }), { surum: '1.15.1', notlar }), { durum: 'notYok' });
  assert.equal(N.nelerYeniKarar(eskiKullanici({ gorulenSurum: '1.14.0' }), { surum: '1.15.1', notlar }).not.surum, '1.15.0');
});

test('neler yeni: soğuk başlatmada kısayolla gelinirse açılmaz, görüldü yazılmaz (sonraki açılışa kalır)', async () => {
  // Kısayol eklentisi saklı olayı dinleyici eklenince teslim eder (Capacitor soğuk başlatma)
  const K = await import('../js/kisayol.js');
  assert.equal(K.kisayolGeldi(), false);
  const konum = { hash: '' };
  const ks = { set: async () => {}, addListener: async (ad, f) => { f({ shortcutId: 'tarti' }); return { remove() {} }; } };
  await K.kisayolBaslat({ eklentiAl: (ad) => (ad === 'AppShortcuts' ? ks : null), konum, acikKatman: () => false, bildir: () => {} });
  assert.equal(konum.hash, '#/bugun?tarti=1', 'kısayol işlendi');
  assert.equal(K.kisayolGeldi(), true);
  // Gerçek denetim: eski kullanıcı, bütün turlar görülmüş; kısayol geldiği için ertelenir
  store.sifirla();
  store.guncelle((s) => { s.profil.kurulum = true; s.tur = { ...TUR }; s.gorulenSurum = '1.14.0'; });
  const r = await N.nelerYeniKontrol({ kisayolGeldi: K.kisayolGeldi(), surum: '1.15.0' });
  assert.deepEqual(r, { durum: 'ertele', neden: 'kisayol' });
  assert.equal(store.get().gorulenSurum, '1.14.0', 'görüldü yazılmadı');
  // Kısayol parametresi henüz işlenmemişse de ertelenir
  globalThis.location.hash = '#/bugun?su=1';
  assert.deepEqual(await N.nelerYeniKontrol({ kisayolGeldi: false, surum: '1.15.0' }), { durum: 'ertele', neden: 'kisayol' });
  globalThis.location.hash = '#/bugun';
  // Notu olmayan sürümde sessizce görüldü yazılır
  assert.deepEqual(await N.nelerYeniKontrol({ surum: '1.14.5' }), { durum: 'notYok' });
  assert.equal(store.get().gorulenSurum, '1.14.5');
  // app.js: denetim kısayol dinleyicisi kurulduktan sonra planlanır ve kısayol bilgisini geçirir
  const app = oku('js/app.js');
  assert.match(app, /import\('\.\/kisayol\.js'\)\.then\(\(m\) => m\.kisayolBaslat\(\)\)\.catch\(\(\) => \{\}\)\.finally\(nelerYeniPlanla\)/);
  assert.match(app, /nelerYeniKontrol\(\{ kisayolGeldi: !!k\?\.kisayolGeldi\?\.\(\) \}\)/);
  assert.ok(!/^import .*(surumNotlari|sorunBildir)/m.test(app), 'statik içe aktarma yok (ilk yükleme sınırı)');
  for (const f of ['surumNotlari', 'sorunBildir']) assert.ok(oku('sw.js').includes(`'./js/${f}.js'`), `${f} çevrimdışı önbellekte`);
});

// ---------- Yerel hata günlüğü
test('hata günlüğü: son 50 kayıt, her kayıt ≤ 200 karakter, art arda aynı hata tek kayıt', () => {
  localStorage.removeItem(S.HATA_ANAHTAR);
  for (let i = 0; i < 60; i++) S.hataKaydet(`TypeError: hata ${'abcdefghij'[i % 10]}${'klmnop'[Math.floor(i / 10)]}`);
  const l = S.hataKayitlari();
  assert.equal(l.length, S.HATA_SINIR);
  assert.equal(l.at(-1).m, 'TypeError: hata jp');
  assert.equal(l[0].m, 'TypeError: hata al', 'en eski 10 kayıt düştü');
  S.hataKaydet('Hata: ' + 'uzun metin '.repeat(100));
  assert.ok(S.hataKayitlari().every((x) => x.m.length <= S.HATA_UZUNLUK));
  assert.equal(S.hataKayitlari().at(-1).m.length, S.HATA_UZUNLUK);
  localStorage.removeItem(S.HATA_ANAHTAR);
  for (let i = 0; i < 5; i++) S.hataKaydet('RangeError: döngü', new Date(2026, 11, 4));
  assert.deepEqual(S.hataKayitlari(), [{ t: '2026-12-04', v: S.SURUM, m: 'RangeError: döngü', n: 5 }]);
  assert.ok(JSON.stringify(S.hataKayitlari()).length < 300, 'küçük JSON');
});

test('hata günlüğü: kişisel veri kırpılır (sayı dizileri, e-posta, tırnak içi ve uzun metin, adres yolu); hata yeri kalır', () => {
  const k = S.hataKirp;
  assert.equal(k("Uncaught TypeError: Cannot read properties of undefined (reading 'kg') @ app.js:12:5"), "Uncaught TypeError: Cannot read properties of undefined (reading 'kg') @ app.js:12:5");
  assert.equal(k('kilo 112,2 kg bel 118.5 cm, telefon 0532 123 45 67, tarih 2026-12-04'), 'kilo # kg bel # cm, telefon # # # #, tarih #');
  assert.equal(k('gönder deniz.yilmaz+test@ornek.com.tr'), 'gönder [e-posta]');
  assert.equal(k(`SyntaxError: Unexpected token 'D', "Deniz Mercimek çorbası" is not valid JSON`), `SyntaxError: Unexpected token '…', "…" is not valid JSON`);
  assert.equal(k("Error: 'Ayşe Yılmaz' bulunamadı"), "Error: '…' bulunamadı");
  assert.equal(k('anahtar eyJhbGciOiJIUzI1NiJ9xxxxxxxxxxxxxxxxxxxxxxxx bitti'), 'anahtar [uzun] bitti');
  assert.equal(k('at https://kisi.github.io/denge/js/views/bugun.js?v=3:120:44'), 'at bugun.js:120:44');
  assert.equal(k('yükle https://ornek.com/ara?q=mercimek&kilo=112'), 'yükle [adres]');
});

test('hata günlüğü: window.onerror ve reddedilen sözler dinlenir; yedeğe girmez; "Tüm verileri sil" siler', () => {
  localStorage.removeItem(S.HATA_ANAHTAR);
  const d = {};
  S.hataDinle({ addEventListener: (ad, f) => { d[ad] = f; } });
  d.error({ message: 'Uncaught TypeError: x is not a function', error: { name: 'TypeError' }, filename: 'https://a.b/js/views/bugun.js', lineno: 10, colno: 4 });
  d.error({ message: 'Script error.' });
  const e = new Error('kilo 112,2 kaydedilemedi'); e.stack = 'Error: kilo\n    at kaydet (http://localhost/js/store.js:140:7)';
  d.unhandledrejection({ reason: e });
  d.unhandledrejection({ reason: 'ag' });
  assert.deepEqual(S.hataKayitlari().map((x) => x.m), [
    'Uncaught TypeError: x is not a function @ bugun.js:10:4',
    'Söz: Error: kilo # kaydedilemedi @ store.js:140:7',
    'Söz: ag',
  ]);
  assert.match(oku('js/app.js'), /^hataDinle\(\);$/m);
  store.sifirla();
  store.guncelle((s) => { s.profil.kurulum = true; });
  S.hataKaydet('TypeError: yedek denemesi');
  assert.ok(!store.disaAktar().includes('yedek denemesi'), 'yedek dosyasında günlük yok');
  store.sifirla();
  assert.equal(localStorage.getItem(S.HATA_ANAHTAR), null);
});

// ---------- Sorun bildir
test('iletişim adresi tek: uygulamanın gittiği hiçbir dosyada eski ya da kişisel adres kalmaz (25 Aralık)', async () => {
  const { readdirSync, readFileSync, existsSync } = await import('node:fs'); const kok = new URL('../', import.meta.url);
  const l = ['js', 'css', 'sunucu'].filter((d) => existsSync(new URL(d, kok))).flatMap((d) => readdirSync(new URL(d + '/', kok), { recursive: true }).map((f) => `${d}/${f}`)).filter((f) => /\.(m?js|css|html|json|sql|ts|md)$/.test(f));
  const kotu = [...l, 'index.html', 'privacypolicy.html', 'manifest.webmanifest', 'README.md'].filter((f) => /resmikiloa|metehan\.akhan/i.test(readFileSync(new URL(f, kok), 'utf8')));
  assert.deepEqual(kotu, []); assert.equal(B.SORUN_ADRESI, 'Kiloaresmi@gmail.com');
});
test('sorun bildir: e-posta taslağında sürüm, platform, ekran ve son 20 hata; kişisel veri yok; alıcı boş', () => {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, ad: 'Deniz Yılmaz', kilo: 112.2, boy: 181 });
    s.tarti = [{ t: '2026-12-01', kg: 112.2 }];
    s.olcum = [{ t: '2026-12-01', bel: 118.5 }];
    s.gunler['2026-12-01'] = { ogun: { kahvalti: [{ ad: 'Mercimek çorbası', k: 180 }] } };
  });
  localStorage.removeItem(S.HATA_ANAHTAR);
  for (let i = 0; i < 25; i++) S.hataKaydet(`Hata ${String.fromCharCode(97 + i)}: kilo 112,2 deniz@ornek.com "Mercimek çorbası" 'Deniz Yılmaz'`);
  // Eski ya da elle değişmiş kayıt da yeniden kırpılır
  const l = JSON.parse(localStorage.getItem(S.HATA_ANAHTAR));
  l.push({ t: 'Deniz', v: '118,5', m: 'bel 118,5 cm deniz@ornek.com' });
  localStorage.setItem(S.HATA_ANAHTAR, JSON.stringify(l));
  const ua = 'Mozilla/5.0 (Linux; Android 14; SM-A525F Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.39 Mobile Safari/537.36';
  const govde = B.sorunGovdesi({ platformAd: 'APK (Android uygulaması)', sistem: B.sistemBilgisi(ua), ekran: B.ekranBilgisi({ screen: { width: 412, height: 915 }, innerWidth: 412, innerHeight: 860, devicePixelRatio: 2.625 }) });
  assert.match(govde, new RegExp(`Sürüm: ${S.SURUM.replace(/\./g, '\\.')}`));
  assert.match(govde, /Platform: APK \(Android uygulaması\)/);
  assert.match(govde, /Sistem: Android 14, Chrome 131/);
  assert.match(govde, /Ekran: 412 x 915 px ekran, 412 x 860 px pencere, ölçek 2,63/);
  assert.match(govde, /Son hatalar \(20 kayıt, en yeni üstte\):/);
  const hataSatiri = govde.split('\n').filter((x) => /^(\d{4}-\d\d-\d\d|\?) /.test(x));
  assert.equal(hataSatiri.length, 20);
  assert.match(hataSatiri[0], /^\? \?: bel # cm \[e-posta\]$/, 'en yeni kayıt üstte');
  assert.match(govde, /Teknik bilgi \(kişisel veri içermemesi için kısaltıldı; göndermeden önce göz at\)/);
  for (const yasak of ['Deniz', 'deniz', 'Yılmaz', '112', '118', 'Mercimek', '@', 'SM-A525F', 'UP1A', '181']) assert.ok(!govde.includes(yasak), `taslakta "${yasak}" var`);
  const adres = B.sorunAdresi({ platformAd: 'Web', sistem: 'Android 14, Chrome 131', ekran: '412 x 915 px' });
  assert.match(B.SORUN_ADRESI, /^[^\s@?&]+@[^\s@?&]+\.[a-z]+$/, 'alıcı tek ve geçerli bir adres');
  assert.ok(adres.startsWith(`mailto:${B.SORUN_ADRESI}?subject=`), 'taslak alıcısı dolu açılır');
  assert.equal(decodeURIComponent(adres.split('subject=')[1].split('&')[0]), `Kiloa ${S.SURUM} sorun bildirimi`);
  assert.ok(!decodeURIComponent(adres).includes('Deniz'));
  // Store okunmaz; uygulama göndermez (yalnız mailto taslağı)
  const kaynak = oku('js/sorunBildir.js');
  assert.ok(!/store/.test(kaynak.replace(/^\/\/.*$/gm, '')), 'sorunBildir store okumaz');
  assert.ok(!/fetch\(|sendBeacon|XMLHttpRequest/.test(kaynak), 'ağ isteği yok');
  localStorage.removeItem(S.HATA_ANAHTAR);
  assert.match(B.sorunGovdesi({ hatalar: [] }), /Son hatalar \(0 kayıt, en yeni üstte\):\nKayıtlı hata yok\./);
});

test('sorun bildir: Ayarlar > Hakkında satırı ve gizlilik politikasında tek cümle', () => {
  const daha = oku('js/views/daha.js');
  assert.match(daha, /grup\('Hakkında', `[\s\S]*?satir\('sorun', 'uyari', 'Sorun bildir', '([^']+)'\)[\s\S]*?`\)\}/);
  const alt = /satir\('sorun', 'uyari', 'Sorun bildir', '([^']+)'\)/.exec(daha)[1];
  assert.ok(alt.length <= 60, alt);
  assert.match(daha, /x === 'sorun'\) import\('\.\.\/sorunBildir\.js'\)\.then\(\(m\) => m\.sorunBildir\(\)\)/);
  const pp = oku('privacypolicy.html');
  const cumle = pp.split('\n').filter((x) => x.includes('Sorun bildir'));
  assert.equal(cumle.length, 1);
  assert.match(cumle[0], /son 50 kayıt olarak yalnızca bu cihazda/);
  assert.match(cumle[0], /kişisel veri içermemesi için kısaltıldı; göndermeden önce göz at/);
  assert.ok(!/kişisel (veri|bilgi) içermez|kişisel veri yok/.test(daha + oku('js/sorunBildir.js') + pp), 'kesin içermez iddiası yok');
});

test('hata günlüğü: çapraz inceleme iletileri (tırnak, ters tırnak, ad=değer, sorgu, yüzde kodu, data adresi)', () => {
  const ornek = [
    [`SyntaxError: Unexpected token 'M', "Mercimek çorbası 180 kcal" is not valid JSON`, `SyntaxError: Unexpected token '…', "…" is not valid JSON`],
    ['SyntaxError: Unexpected token M in JSON at position 0', 'SyntaxError: Unexpected token M in JSON at position #'],
    [`TypeError: Cannot read properties of undefined (reading 'mercimekCorbasi')`, `TypeError: Cannot read properties of undefined (reading 'mercimekCorbasi')`],
    ['TypeError: kilo.toFixed is not a function; value=112.2 kg', 'TypeError: kilo.toFixed is not a function; value=… kg'],
    ['TypeError: Failed to fetch https://world.openfoodfacts.org/cgi/search.pl?search_terms=mercimek&tarih=2026-12-04', 'TypeError: Failed to fetch [adres]'],
    ['Error: ara?q=mercimek başarısız', 'Error: ara başarısız'],
    ['Error: yükle /storage/emulated/0/Documents/Kiloa/kiloa-yedek-2026-12-04.json bulunamadı', 'Error: yükle [uzun] bulunamadı'],
    [`TypeError: can't access property "kg", s.tarti[3] is undefined`, `TypeError: can't access property "…", s.tarti[#] is undefined`],
    ['Error: “Ayşe” isimli profil “bozuk”', 'Error: “…” isimli profil “…”'],
    [`Error: 'İçli köfte' yok`, `Error: '…' yok`],
    ['Error: tansiyon 140/90 şeker 180 mg/dL insülin', 'Error: tansiyon # şeker # mg/dL insülin'],
    ['Error: diyabet=evet hamile=evet ilac=metformin', 'Error: diyabet=… hamile=… ilac=…'],
    [`QuotaExceededError: Failed to execute 'setItem' on 'Storage': Setting the value of 'denge.v1' exceeded the quota.`, `QuotaExceededError: Failed to execute '…' on '…': Setting the value of '…' exceeded the quota.`],
    ['Error: data:application/json,Deniz%20Yilmaz', 'Error: [adres]'],
    ['Error: Deniz%20Yilmaz%40ornek kaydedilemedi', 'Error: [kodlu] kaydedilemedi'],
    ['TypeError: x is not iterable at https://kisi.github.io/denge/js/a.js?kilo=112&ad=Deniz:10:5', 'TypeError: x is not iterable at a.js:10:5'],
    [`Error: 'Ali' ve 'Veli'`, `Error: '…' ve '…'`],
    ['Error: `Deniz` tanımsız', 'Error: `…` tanımsız'],
    ['Error: `Deniz`', 'Error: `…`'],
    [`(reading 'Deniz')`, `(reading '…')`],
    // reading kalıbında yalnız küçük harfle başlayan kısa ASCII özellik adı kalır; büyük harfli ad kişi adı olabilir
    [`TypeError: Cannot read properties of undefined (reading 'Deniz')`, `TypeError: Cannot read properties of undefined (reading '…')`],
    [`TypeError: Cannot read properties of null (reading 'Ayşe')`, `TypeError: Cannot read properties of null (reading '…')`],
    [`TypeError: x is 'deniz'`, `TypeError: x is '…'`],
    ['Error: aranan?q=mercimek&ad=Deniz bulunamadı', 'Error: aranan bulunamadı'],
    ['Error: data:text/plain;charset=utf-8,Deniz%20Yilmaz', 'Error: [adres]'],
    ['Error: yol /ara/Mercimek%20%C3%A7orbas%C4%B1 yok', 'Error: yol [kodlu] yok'],
    ['Error: ne oldu? bilinmiyor', 'Error: ne oldu? bilinmiyor'],
  ];
  for (const [girdi, beklenen] of ornek) assert.equal(S.hataKirp(girdi), beklenen, girdi);
  // Kırpılamayan sınıf: tırnaksız düz metin (taslak bu yüzden "göndermeden önce göz at" der)
  assert.equal(S.hataKirp('Error: Mercimek çorbası bulunamadı'), 'Error: Mercimek çorbası bulunamadı');
  // Dinleyici String() edilemeyen sebepte ve bozuk olayda hata atmaz
  const d = {};
  S.hataDinle({ addEventListener: (ad, f) => { d[ad] = f; } });
  assert.doesNotThrow(() => d.unhandledrejection({ reason: Object.create(null) }));
  assert.doesNotThrow(() => d.error({ get message() { throw new Error('x'); } }));
});

test('sorun bildir: mailto ≤ 1.800 karakter, en eski kayıtlar düşer, yüzde kodu bölünmez, satır sonu %0D%0A', () => {
  const hatalar = Array.from({ length: 20 }, (_, i) => ({ t: '2026-12-04', v: '1.15.0', m: `TypeError: hata ${String.fromCharCode(97 + i)} ` + 'çok uzun açıklama metni '.repeat(7) }));
  const o = { surum: '1.15.0', platformAd: 'APK (Android uygulaması)', sistem: 'Android 14, Chrome 131', ekran: '412 x 915 px ekran', hatalar };
  const adres = B.sorunAdresi(o);
  assert.ok(adres.length <= B.MAILTO_SINIR, `mailto ${adres.length} karakter`);
  const ham = adres.split('body=')[1];
  assert.doesNotThrow(() => decodeURIComponent(ham), 'yüzde kodu bölünmedi');
  assert.ok(ham.includes('%0D%0A') && !ham.replace(/%0D%0A/g, '').includes('%0A'), 'satır sonu CRLF');
  const govde = decodeURIComponent(ham);
  const satirlar = govde.split('\r\n').filter((x) => x.startsWith('2026-12-04'));
  assert.ok(satirlar.length > 0 && satirlar.length < 20, `${satirlar.length} kayıt sığdı`);
  assert.match(satirlar[0], /hata t /, 'en yeni kayıt kaldı ve üstte');
  assert.ok(!govde.includes('hata a '), 'en eski kayıt düştü');
  assert.ok(govde.includes(`Son hatalar (${satirlar.length} kayıt, en yeni üstte):`));
  // En kötü durum: 20 kayıt, her biri HATA_UZUNLUK ve Türkçe harfle dolu (her harf 6 karakterlik yüzde kodu)
  for (const harf of ['a', 'ç', 'ğ', 'ı', '%']) {
    const dolu = Array.from({ length: 20 }, () => ({ t: '2026-12-04', v: '1.15.0', n: 99, m: `E ${harf.repeat(25)} `.repeat(8) }));
    const a = B.sorunAdresi({ ...o, hatalar: dolu });
    assert.ok(a.length <= B.MAILTO_SINIR, `${harf}: mailto ${a.length} karakter`);
    assert.doesNotThrow(() => decodeURIComponent(a.split('body=')[1]), `${harf}: yüzde kodu bölünmedi`);
  }
  // Az kayıtla hepsi girer
  const kisa = decodeURIComponent(B.sorunAdresi({ ...o, hatalar: hatalar.slice(0, 2).map((h) => ({ ...h, m: 'RangeError: kısa' })) }).split('body=')[1]);
  assert.ok(kisa.includes('Son hatalar (2 kayıt, en yeni üstte):'));
});

// 1.20.6: aynı adla yenilenen yemek resmi güncelleyen telefonda ilk bakışta da yenisi olmalı; internet yoksa eldeki kalır
test('yemek resimleri: yayından önce saklanan resim önce ağdan yenilenir, tazesi önbellekten gelir, ağ yoksa eski gösterilir', async () => {
  const { default: vm } = await import('node:vm');
  const kayit = new Map(), dinle = {}, YENI = 'Mon, 28 Dec 2026 10:00:00 GMT', ESKI = 'Fri, 25 Dec 2026 08:00:00 GMT';
  const yanit = (govde, date) => new Response(govde, { headers: date ? { date } : {} });
  const c = { match: async (r) => kayit.get(new URL(r.url ?? r).pathname)?.clone(), put: async (r, y) => { kayit.set(new URL(r.url ?? r).pathname, y); }, keys: async () => [], add: async () => {} };
  let ag = async () => yanit('yeni', YENI);
  const ctx = { self: { addEventListener: (t, f) => { dinle[t] = f; } }, caches: { open: async () => c }, location: { origin: 'https://o.rnek' }, fetch: (r) => ag(r), URL, Response, Date, Promise, Set, Map, console };
  vm.runInNewContext(oku('sw.js'), ctx);
  const iste = async () => { let y; const is = []; dinle.fetch({ request: new Request('https://o.rnek/img/yemek/x.webp'), respondWith: (p) => { y = p; }, waitUntil: (p) => is.push(p) }); const t = await (await y).text(); await Promise.allSettled(is); return t; };
  kayit.set('/img/yemek/x.webp', yanit('eski', ESKI));
  assert.equal(await iste(), 'yeni', 'eski resim yerine ağdaki');
  ag = async () => { throw new Error('ağ yok'); };
  assert.equal(await iste(), 'yeni', 'taze kayıt internetsiz de gelir');
  kayit.set('/img/yemek/x.webp', yanit('eski', ESKI));
  assert.equal(await iste(), 'eski', 'internet yokken eldeki resim');
});
