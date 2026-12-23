// İlk açılış turu (22 Aralık 2026): üç bölümlü ilerleme, telefonun geri tuşu, yarıda dönüş, sınır dışı elle giriş, hesaplama
// anındaki gerçek sonuçlar, kurulumda yedekten dönüş ve ilk gün ekranı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = new Map();
globalThis.localStorage = { getItem: (k) => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: (k) => depo.delete(k) };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const k = await import('../js/views/kurulum.js');
const ig = await import('../js/ilkGun.js');
const { cetvel } = await import('../js/cetvel.js');

const KISI = { ad: 'Deniz Yılmaz', cinsiyet: 'e', yas: 35, boy: 181, kilo: 114, hedefKilo: 88, aktivite: 1.375, hiz: 0.75, saglik: {} };
const HAMILE = { ...KISI, cinsiyet: 'k', kilo: 72, boy: 165, hedefKilo: 72, saglik: { hamile: true } };
const kur = (p, gun = 0) => {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s.profil, { ...p, kurulum: true, uyarlanabilir: false, baslangicTarih: gunEkle(anahtar(), -gun) }); s.program = { aktif: true, baslangic: gunEkle(anahtar(), -gun), isaret: {}, kutlanan: {} }; });
};
const metin = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('ilerleme üç bölüm: parçalar soru sayısı kadar, dolan pay sayaçla aynı', () => {
  assert.deepEqual(k.BOLUMLER.flatMap((b) => b.ekranlar), k.NUMARALI, 'her soru tek bölümde, sırayla');
  for (const t of [KISI, HAMILE]) for (const e of k.NUMARALI) {
    if (k.atlanir(e, t)) continue;
    const i = k.EKRANLAR.indexOf(e), b = k.bolumDurumu(i, t), { no, toplam } = k.ilerleme(i, t);
    assert.equal(b.reduce((a, x) => a + x.soru, 0), toplam);
    assert.equal(Math.round(b.reduce((a, x) => a + x.soru * x.oran, 0)), no, e);
  }
  assert.deepEqual(k.bolumDurumu(k.EKRANLAR.indexOf('plan'), HAMILE).map((b) => b.oran), [1, 1, 1]);
});

test('her soruda neden sorulduğu tek cümleyle yazar; 18 yaş ve gizlilik metinleri durur', () => {
  const src = oku('js/views/kurulum.js');
  for (const m of src.matchAll(/\$\{baslik\('([^']+)'(, '([^']+)')?/g)) if (m[1] !== 'Hedefin kilonu korumak') assert.ok(m[3], `neden yok: ${m[1]}`);
  assert.match(src, /Kiloa 18 yaş ve üstü içindir; büyüme çağında kalori kısıtlaması önerilmez\./);
  assert.match(src, /Telefonundan çıkmaz; sadece hedefini güvenli ayarlamak için\./);
  assert.match(src, /Yalnızca bu telefonda kalır\./);
});

test('sağlık sorusu açık cevap ister; hamilelik satırı kadında en üstte', () => {
  const src = oku('js/views/kurulum.js');
  assert.match(src, /altDugmeler\(devam\(!hicbiri \|\| !!t\.saglikSoruldu\)\)/, 'cevap yokken Devam kapalı');
  assert.match(src, /\.sort\(\(a, b\) => !!b\.kadin - !!a\.kadin\)/);
  assert.equal(k.SAGLIK_SORULARI.length, 8, 'soru eksilmedi');
});

test('sınır dışı elle giriş sessizce geçilmez', () => {
  const src = oku('js/views/kurulum.js');
  assert.match(src, /function topla\(kok\) \{[\s\S]{0,120}if \(elleHatasi\(kok, e\)\) return ALANDA;/, 'her denetimden önce');
  assert.match(src, /yas: \['k-yas', 'Kiloa 18 yaş ve üstü içindir\./);
});

test('hesaplama anı kişinin kendi sayılarını yazar; hamilelikte kilo verme dili yok', () => {
  const pl = calc.plan({ ...KISI, uyarlanabilir: false, proteinKademe: true, baslangicTarih: anahtar() });
  const l = k.hesapSatirlari(KISI);
  assert.equal(l.length, 3);
  assert.ok(l[0].includes((Math.round(pl.tdee / 10) * 10).toLocaleString('tr-TR')), l[0]);
  assert.match(l[1], /haftada yaklaşık 0,\d kg/);
  assert.doesNotMatch(k.hesapSatirlari(HAMILE).join(' '), /hız|kg|hedef|açık/i);
  assert.equal(k.hesapSatirlari({ ...KISI, cinsiyet: 'k', boy: 165, kilo: 48, hedefKilo: 48 })[1], 'Hedefin kilonu korumak');
});

test('telefonun geri tuşu kurulumda bir önceki soruya döner', () => {
  const app = oku('js/app.js');
  assert.match(app, /kurulumda \? KURULUM\.gorunum\?\.kurulumGeri\(icerik\) : rotaAl\(\) !== 'bugun'/);
  assert.equal(k.kurulumGeri(null), false, 'karşılamada gidilecek yer yok');
});

test('kurulumda yedekten dönüş fotoğrafları da getirir, aynı dosya yeniden seçilebilir', () => {
  const src = oku('js/views/kurulum.js');
  assert.match(src, /await yedektenGeriYukle\(metin\)/);
  assert.match(src, /finally \{ e\.target\.value = ''; \}/);
});

test('cetvel: 0,1 adımda "61" yazısı gerçekten 61,0 çizgisinde', () => {
  const h = cetvel({ id: 'x', birim: 'kg', min: 60.6, max: 114, adim: 0.1, deger: 88 });
  const yer = Object.fromEntries([...h.matchAll(/ct-rakam" style="left:(\d+)px">(\d+)</g)].map((m) => [m[2], +m[1]]));
  assert.equal(yer[61], 4 * 9);
  assert.equal(yer[88], 274 * 9);
  const b = cetvel({ id: 'x', birim: 'cm', min: 120, max: 230, adim: 1, deger: 175, yon: 'dikey' });
  assert.match(b, /ct-rakam" style="top:0px">120</);
});

test('ilk gün ekranı: ad, bugünün işi, 1. haftada hedef 2. haftada başlar; hamilelikte hedef yok', () => {
  kur(KISI);
  let m = metin(ig.ilkGunHtml());
  assert.match(m, /^Hazırsın , Deniz |^Hazırsın, Deniz /);
  assert.match(m, /Şimdi ilk öğününü yaz/);
  assert.match(m, new RegExp(`≈${calc.plan().hedef.toLocaleString('tr-TR').replace('.', '\\.')} kcal hedefin 2\\. haftada başlar`));
  kur(HAMILE);
  m = metin(ig.ilkGunHtml());
  assert.match(m, /kilo hedefi yok/);
  assert.doesNotMatch(m, /kcal hedefin|2\. haftada/);
  kur({ ...KISI, ad: '<b>x</b>' });
  assert.ok(!ig.ilkGunHtml().includes('<b>x</b>'), 'ad kaçışlı');
});

test('ilk gün ekranı yalnız hiç öğünü olmayana; kaydı olan eski hikâyeyi görür', async () => {
  const src = oku('js/tur.js');
  assert.match(src, /ilkGunMu = \(s = store\.get\(\)\) => !Object\.values\(s\.gunler \|\| \{\}\)\.some/);
  assert.match(src, /if \(ilkGunMu\(\)\) import\('\.\/ilkGun\.js[\s\S]*?hikayeAcId\('hosgeldin'/);
  assert.match(oku('sw.js'), /'\.\/js\/ilkGun\.js'/);
  assert.match(oku('sw.js'), /'\.\/js\/karsilama\.js', '\.\/img\/yemek\/avokadolu-salata\.webp'/);
  assert.match(oku('docs/gorsel/KAYNAKLAR.md'), /`img\/yemek\/avokadolu-salata\.webp`[^\n]*pexels\.com[^\n]*\| Pexels License \|/);
});

test('ad ve cinsiyet: tabak yalnız karşılamada; isim kartı ve mezuradan simgeler; klavye kendiliğinden açılmaz', async () => {
  const { mezuraSimge } = await import('../js/karsilama.js');
  for (const x of ['e', 'k']) {
    const h = mezuraSimge(x);
    assert.match(h, /^<svg class="ms ms-[ek]"[^>]*aria-hidden="true"/); // süs; düğmenin adı yazıdan gelir
    assert.doesNotMatch(h, /<image|NaN|undefined/);
  }
  const renk = (h) => h.match(/stop-color="[^"]+"/g).join();
  assert.equal(renk(mezuraSimge('e')), renk(mezuraSimge('k')), 'renk ayrımı yok');
  const k = oku('js/views/kurulum.js');
  assert.match(k, /EKRANLAR\[adim\] === 'hosgeldin' \? karsilamaGorseli\(\) : ''/);
  assert.match(k, /<label class="k-adkart">[\s\S]*?id="k-ad"[^`]*aria-label="Adın"/);
  assert.doesNotMatch(k, /#k-ad'\)\?\.focus/);
});

test('hız: kurulumda ekranda aynı sayıyı gösteren iki kart yok; Dengeli kalır ve nedeni yazar, hesap değişmez', async () => {
  const H = await import('../js/hizKart.js');
  const kisi = { cinsiyet: 'k', yas: 34, boy: 168, kilo: 78, hedefKilo: 66, aktivite: 1.375, hiz: 0.75, saglik: {} };
  const bugun = new Date(2026, 11, 22); // varış ayı güne göre değişir; ay sınırında iki kart da kalır
  const l = H.hizKartVerisi(kisi, { bugun });
  assert.deepEqual(l.map((x) => x.v), [0.5, 0.75]);
  assert.equal(l[1].kcal, calc.plan({ ...kisi, uyarlanabilir: false }).hedef);
  assert.match(H.hizKartlari(l, 0.75), /Hızlı, güvenlik sınırı nedeniyle Dengeli ile aynı sonucu verir/);
  assert.equal(H.hizKartVerisi(kisi, { hepsi: true }).length, 3, 'Profil aynı');
  for (const cinsiyet of ['e', 'k']) for (const boy of [155, 170, 185]) for (let kilo = 65; kilo <= 140; kilo += 5) for (const aktivite of [1.2, 1.375, 1.55]) {
    const hedefKilo = Math.max(22 * (boy / 100) ** 2, kilo * 0.8);
    if (hedefKilo >= kilo) continue;
    const g = H.hizKartVerisi({ ...kisi, cinsiyet, boy, kilo, hedefKilo, aktivite }, { bugun }).filter((x) => !x.kilit && x.haftada).map((x) => `${Math.round(x.haftada * 10)} ${x.varis}`);
    assert.equal(new Set(g).size, g.length, `${cinsiyet} ${boy} ${kilo} ${aktivite}: ${g}`);
  }
});

test('Planın hazır: mezura yolunun durakları plan motorundan; ilk durak yalnız anlamlıysa; tarih "tahmini"', async () => {
  const { planYolu, GUN_SEKLI } = await import('../js/karsilama.js');
  const kisi = { cinsiyet: 'k', yas: 34, boy: 168, kilo: 78, hedefKilo: 66, aktivite: 1.375, hiz: 0.75, saglik: {} };
  const bugun = new Date(2026, 11, 22), l = k.yolDuraklari(kisi, bugun);
  assert.deepEqual(l.map((d) => d.kg), ['78', '70,2', '66']);
  const o = calc.hallYolu({ ...kisi, uyarlanabilir: false }, 78, 1, { gun: 1825 });
  const d = new Date(bugun); d.setDate(d.getDate() + o.varis);
  assert.equal(l[2].ay, `tahmini ${d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}`);
  assert.ok(l[1].oran > 0 && l[1].oran < 1 && Math.abs(l[1].dusus - 7.8 / 12) < 1e-9);
  assert.equal(k.yolDuraklari({ ...kisi, kilo: 72, hedefKilo: 69 }, bugun).length, 2, 'küçük hedefte ilk durak yok');
  assert.deepEqual(k.yolDuraklari({ ...kisi, hedefKilo: 78 }, bugun), [], 'kiloyu korurken yol yok');
  const h = planYolu(l);
  assert.match(h, /role="img" aria-label="78 kg, bugün; 70,2 kg, ilk durak, [^;]+; 66 kg, tahmini /);
  assert.doesNotMatch(h, /NaN|undefined/);
  // Gün: her düzeyin örnek günü var, hepsi 18 saat ve 0–1 arasında
  for (const g of k.GUN_TIPI) { assert.equal(GUN_SEKLI[g.v].length, 18, g.ad); assert.ok(GUN_SEKLI[g.v].every((x) => x > 0 && x <= 1)); }
});
