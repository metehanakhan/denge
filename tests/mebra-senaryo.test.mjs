// Mebran 120 (17 Aralık; js/mebraSenaryo.js, js/mebraIcerik.js): senaryo zincirleri, birbirine bağlı çipler, ürün içeriği,
// katkı maddeleri ve yeni derlem. Kilitler:
//  - en az 12 zincir, her biri 3-5 adım; her adım beklenen niyete (ve konuya / adıma) gider, sıradaki adımın çipi cevapta var
//  - hiçbir adımda çıkmaz yok: her çip, o adımın bağlamında sorulunca anlamlı bir cevaba gider ("anlamadım" yok)
//  - derlemin her satırı hedefine gider; her hedefte en az üç söyleyiş
//  - ürün içeriği alan varsa kullanılır, yoksa "henüz yok" denir; uydurma yok. Katkı cevabı kaynaklı ve sakin.
//  - kayıt modunda (hamilelik / emzirme) zincir cevaplarında kilo dili ve kalori çipi yok; kriz ve yeme sinyali önce gelir
// Profil yalnız js/demo.js'teki yapay veriden.
import './saat-sabit.mjs'; // demo haftanın gününe göre değişir (24 Aralık'ta takvim yüzünden düştü)
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const SN = await import('../js/mebraSenaryo.js');
const IC = await import('../js/mebraIcerik.js');
const BL = await import('../js/mebraBilgi.js');
const { FOODS, paketliYukle } = await import('../js/foods.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const { DERLEM_120 } = await import('./veri/mebra-120-derlem.mjs');
const U = await import('../js/mebraUrun.js');
const { existsSync, readFileSync } = await import('node:fs');
await paketliYukle();

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = () => store.get();
const SAATLER = ['08:30', '14:00', '21:30'].map((x) => ({ simdi: new Date(`2026-12-07T${x}:00`) }));
const ANLAMADIM = new Set(['belirsiz', 'bilinmeyen', 'nedenYok', 'anlasilmadi', 'alakasiz']);
const sade = (x) => M.sadelestir(String(x?.metin ?? x));
const hedefOf = (c) => c.baglam.bilgi || c.senaryoId || null;
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};
// Cevapla ve senaryo adım kimliğini de döndür (anla() sonucundan)
function sor(q, b, saat) {
  const a = M.anla(q, b, s());
  const c = M.cevapla(q, s(), b, saat);
  return { ...c, senaryoId: a.senaryo?.id || null, urunTur: a.urun?.tur || null, katki: a.katki || null, icerik: a.icerik?.soru || null };
}

test('zincirler: en az 12 senaryo, her biri 3-5 adım; çip metinleri tekrarsız ve dil kurallarına uygun', () => {
  assert.ok(SN.SENARYOLAR.length >= 12, `${SN.SENARYOLAR.length} senaryo`);
  const idler = new Set();
  for (const z of SN.SENARYOLAR) {
    assert.ok(!idler.has(z.id), `tekrar: ${z.id}`); idler.add(z.id);
    assert.ok(z.adimlar.length >= 3 && z.adimlar.length <= 5, `${z.id}: ${z.adimlar.length} adım`);
    for (const x of z.adimlar) {
      assert.ok(!/·|[←-⇿⟰-⟿⤀-⥿]|\p{Extended_Pictographic}/u.test(x.m), `${z.id}: ${x.m}`);
      assert.ok(!/(?<!\p{L})(aştın|başarısız|kötü|ceza|yasak)/iu.test(x.m), `${z.id}: ${x.m}`);
    }
  }
});

test('zincirler uçtan uca: her adım beklenen niyete gider, sıradaki adımın çipi cevapta (sabah, öğle, gece)', () => {
  const hata = [];
  for (const saat of SAATLER) {
    for (const z of SN.SENARYOLAR) {
      let b = {};
      z.adimlar.forEach((x, i) => {
        const c = sor(x.m, b, saat);
        const hedef = hedefOf(c) || c.urunTur;
        if (x.n && c.niyet !== x.n) hata.push(`${z.id} ${i + 1}. "${x.m}" → ${c.niyet} (beklenen ${x.n})`);
        else if (x.id && x.n !== 'yazKayit' && hedef !== x.id) hata.push(`${z.id} ${i + 1}. "${x.m}" → ${c.niyet}:${hedef} (beklenen ${x.id})`);
        if (ANLAMADIM.has(c.niyet) || !c.metin?.trim()) hata.push(`${z.id} ${i + 1}. "${x.m}": anlamsız cevap`);
        const sonraki = z.adimlar[i + 1];
        if (sonraki && !c.ciplar.some((y) => sade(y) === sade(sonraki.m))) hata.push(`${z.id} ${i + 1}. "${x.m}": sıradaki çip yok ("${sonraki.m}"; çipler ${c.ciplar.map((y) => y?.metin ?? y).join(' | ')})`);
        b = c.baglam;
      });
    }
  }
  assert.deepEqual(hata, []);
});

test('çıkmaz yok: her adımda en az iki çip; her çip o adımın bağlamında anlamlı bir cevaba gider', () => {
  const saat = SAATLER[1];
  const hata = [];
  for (const z of SN.SENARYOLAR) {
    let b = {};
    for (const x of z.adimlar) {
      const c = sor(x.m, b, saat);
      if (c.ciplar.length < 2) hata.push(`${z.id} "${x.m}": ${c.ciplar.length} çip`);
      for (const cip of c.ciplar) {
        const m = cip?.metin ?? cip;
        const y = sor(m, c.baglam, saat);
        if (ANLAMADIM.has(y.niyet) || !y.metin?.trim()) hata.push(`${z.id} "${x.m}" → çip "${m}": ${y.niyet}`);
      }
      b = c.baglam;
    }
  }
  assert.deepEqual(hata, []);
});

test('bağlam: "Bunların en proteinlisi" son listeden seçer; "İkisini karşılaştır" son iki ürünü; "Bunu ara öğüne ekle" onay kartıyla', () => {
  const saat = SAATLER[1];
  const f = sor('Proteinli atıştırmalık öner', {}, saat);
  assert.equal(f.niyet, 'urun');
  assert.ok(f.baglam.urunler.length >= 2);
  const l = sor('Bunların en proteinlisi hangisi?', f.baglam, saat);
  assert.equal(l.senaryoId, 'listeSec');
  assert.ok(f.baglam.urunler.includes(l.baglam.besin));
  const e = sor('Bunu ara öğüne ekle', l.baglam, saat);
  assert.equal(e.niyet, 'yazKayit');
  assert.equal(e.w.tip, 'yazKayit');
  assert.equal(e.w.kalemler[0].fid, l.baglam.besin);
  assert.equal(e.w.ogun, 'ara');
  // Liste yokken: önce seçenek bulmayı önerir, uydurmaz
  const y = sor('Bunların en proteinlisi hangisi?', {}, saat);
  assert.equal(y.niyet, 'senaryo');
  assert.match(y.metin, /Önce birkaç seçenek/);
  const k = sor('İkisini karşılaştır', {}, saat);
  assert.match(k.metin, /iki ürün lazım/);
});

test('günlük veri: kalan kalori ve öğün kayıtları cevaba girer (davet, gece, kahvaltı payı, yolculuk)', () => {
  const saat = SAATLER[1];
  const d = M.gunOzeti(s(), saat.simdi);
  const sayiVar = (m, x) => m.replace(/ /g, ' ').includes(`${Math.round(x).toLocaleString('tr-TR')} kcal`);
  const k = sor('Kahvaltı kaç kalori olmalı?', {}, saat);
  assert.ok(sayiVar(k.metin, d.hedef) && sayiVar(k.metin, d.hedef * 0.25), k.metin);
  const y = sor('Yola çıkıyorum', {}, saat);
  if (!d.ogrenme && d.kalan > 0) assert.ok(sayiVar(y.metin, d.kalan), y.metin);
  const g = sor('Bu kalorime sığar mı?', sor('Gece ne yesem?', {}, saat).baglam, saat);
  assert.match(g.metin, /kcal/);
  assert.ok(/sığar|aşar|fazla gelir|öğrenme/.test(g.metin), g.metin);
  // Sayılar besin listesinden: bir kase yoğurt
  const yo = BL.besinPorsiyon('yogurt-tam-yagli');
  assert.ok(sayiVar(sor('Davetten önce ne yesem?', {}, saat).metin, yo.k));
});

test('derlem 120: her satır hedefine gider; her hedefte en az üç söyleyiş (yazım hatalı, Türkçe karaktersiz, kısaltmalı)', () => {
  const hata = [];
  const say = new Map();
  for (const [alan, l] of Object.entries(DERLEM_120)) for (const [q, n, hedef] of l) {
    say.set(`${n}:${hedef}`, (say.get(`${n}:${hedef}`) || 0) + 1);
    const a = M.anla(q, {}, s());
    const id = a.bilgi?.id || a.senaryo?.id || a.katki || a.icerik?.soru || a.urun?.tur || null;
    if (!n.split('|').includes(a.niyet) || (hedef && id !== hedef)) hata.push(`${alan}: "${q}" → ${a.niyet}:${id} (beklenen ${n}:${hedef})`);
  }
  for (const [k, v] of say) if (v < 3) hata.push(`${k}: ${v} söyleyiş`);
  const tum = Object.values(DERLEM_120).flat();
  assert.ok(tum.length >= 150, `${tum.length} satır`);
  // Söyleyiş çeşitleri gerçekten var: Türkçe karaktersiz ve kısaltmalı satırlar
  assert.ok(tum.filter(([q]) => !/[çğıöşüİ]/.test(q)).length >= 50);
  assert.ok(tum.filter(([q]) => /(^| )(kç|bi|nası|nerde|yazıyo|varmı|zararlımı|yiyebilirmiyim)( |$)/.test(q)).length >= 8);
  assert.deepEqual(hata, []);
});

test('ürün içeriği: alan yoksa "henüz yok" der ve uydurmaz; alan varsa etiketten söyler', () => {
  const cokonat = FOODS.find((f) => f.id === 'ulker-cokonat');
  for (const soru of ['icindekiler', 'palm', 'gluten', 'laktoz', 'vegan', 'tatlandirici', 'alerjen', 'islenmis', 'nutriscore', 'katkilar']) {
    if (IC.icerikVarMi(cokonat)) break; // manifest alanları geldiyse bu blok geçerli değil
    const r = IC.icerikCevabi(cokonat, soru);
    assert.ok(r.yok, soru);
    assert.match(r.metin, /içindekiler bilgisi henüz yok/, soru);
    assert.doesNotMatch(r.metin, /içeriyor|glutensiz\.|vegan;|Nutri-Score [A-E]/, soru);
  }
  const c = M.cevapla('Ülker Çokonat palm yağı var mı?', s(), {}, SAATLER[1]);
  assert.equal(c.niyet, 'urunIcerik');
  // Yapay ürün: alanlar dolu
  const b = { id: 'deneme-120', ad: 'Deneme Gofret', marka: 'Deneme', kat: 'Paketli Atıştırmalık', k: 500, p: 5, c: 60, f: 25, s: 100,
    icindekiler: 'Buğday unu, şeker, palm yağı, kakao (%5), süt tozu, emülgatör (soya lesitini), tuz', alerjenler: ['en:gluten', 'en:milk', 'en:soybeans'], izEser: ['en:nuts'],
    katkilar: ['en:e322', 'en:e471', 'en:e9999'], nova: 4, nutriscore: 'e', palmYagi: true, tatlandirici: false, vegan: false, glutensiz: false };
  const ic = IC.icerikCevabi(b, 'icindekiler').metin;
  assert.match(ic, /Buğday unu, şeker, palm yağı/);
  assert.match(ic, /en çok bulunan buğday unu/);
  assert.match(ic, /gluten, süt ve soya/);
  assert.match(ic, /İz miktarda sert kabuklu yemiş/);
  assert.match(ic, /E322 \(lesitin\)/);
  assert.match(IC.icerikCevabi(b, 'palm').metin, /palm yağı içeriyor/);
  assert.match(IC.icerikCevabi(b, 'gluten').metin, /gluten içeriyor/);
  assert.match(IC.icerikCevabi(b, 'laktoz').metin, /süt içeriyor/);
  assert.match(IC.icerikCevabi(b, 'vegan').metin, /vegan değil/);
  assert.match(IC.icerikCevabi(b, 'tatlandirici').metin, /tatlandırıcı içermiyor/);
  assert.match(IC.icerikCevabi(b, 'islenmis').metin, /ultra işlenmiş/);
  assert.match(IC.icerikCevabi(b, 'nutriscore').metin, /Nutri-Score E/);
  assert.match(IC.icerikCevabi(b, 'katkilar').metin, /3 katkı/);
  // Yalnız içindekiler metni varken çıkarım "etiket bilgisine göre" yapılır; metinde olmayan bir şey söylenmez
  const b2 = { ...b, alerjenler: undefined, izEser: undefined, katkilar: undefined, palmYagi: undefined, vegan: undefined, glutensiz: undefined, tatlandirici: undefined, nova: undefined, nutriscore: undefined, icindekiler: 'Mısır, ayçiçek yağı, tuz' };
  assert.match(IC.icerikCevabi(b2, 'palm').metin, /palm yağı içermiyor|palm yağı geçmiyor/);
  // vegan beyanı yoksa çıkarım yapılır ama beyan varmış gibi söylenmez
  assert.match(IC.icerikCevabi(b2, 'vegan').metin, /hayvansal bir içerik görünmüyor; ama pakette vegan beyanı yok/);
  assert.ok(IC.icerikCevabi(b2, 'nutriscore').yok);
  assert.ok(IC.icerikCevabi(b2, 'islenmis').yok);
  // Hiç alan yoksa
  assert.ok(IC.icerikCevabi({ ...b, ...Object.fromEntries(IC.ICERIK_ALANLARI.map((k) => [k, undefined])) }, 'gluten').yok);
});

test('ürün içeriği yönlendirmesi: son ürüne bağlanır; ürünsüz genel soru bilgi bankasına; ürünsüz "içinde ne var" hangi ürün diye sorar', () => {
  const saat = SAATLER[1];
  const u = sor('Ülker Çokonat kaç kalori?', {}, saat);
  for (const q of ['İçinde ne var?', 'glutensiz mi', 'palm yağı var mı', 'vegan mı', 'laktoz var mı', 'tatlandırıcı var mı', 'çok mu işlenmiş']) {
    const c = sor(q, u.baglam, saat);
    assert.equal(c.niyet, 'urunIcerik', q);
    assert.equal(c.baglam.besin, u.baglam.besin, q);
  }
  for (const [q, id] of [['palm yağı var mı', 'palm-yagi'], ['NOVA ne demek?', 'nova'], ['glutensiz beslenmeli miyim', 'glutensiz']]) {
    const c = sor(q, {}, saat);
    assert.equal(c.niyet, 'bilgi', q);
    assert.equal(c.baglam.bilgi, id, q);
  }
  const h = sor('İçinde ne var?', {}, saat);
  assert.equal(h.niyet, 'urunIcerik');
  assert.match(h.metin, /Hangi ürünün içine bakayım/);
});

test('katkı: bilinen kod adı, görevi ve onayıyla; ADI kişinin kilosuyla; bilinmeyen kod uydurulmaz; ton sakin', () => {
  const saat = SAATLER[1];
  const e = sor('E471 nedir?', {}, saat);
  assert.equal(e.niyet, 'katki');
  assert.match(e.metin, /mono- ve digliseritleri/);
  assert.match(e.metin, /emülgatör/);
  assert.match(e.metin, /Türk Gıda Kodeksi/);
  assert.ok(e.w?.kaynak && /EFSA/.test(e.w.kaynak));
  const a = sor('E951 zararlı mı?', {}, saat);
  const kilo = s().profil.kilo;
  assert.ok(a.metin.replace(/ /g, ' ').includes(`${Math.round(40 * kilo).toLocaleString('tr-TR')} mg`), a.metin);
  const y = sor('E9999 nedir?', {}, saat);
  assert.match(y.metin, /bulamadım; uydurmak istemem/);
  for (const x of IC.KATKILAR) {
    const r = IC.katkiCevabi(x.kod, { kilo: 80 });
    assert.ok(r.bulundu, x.kod);
    assert.doesNotMatch(r.metin, /zehir|kanserojen|tehlikeli|öldür|korkunç|kaçın/i, x.kod);
    assert.ok(r.kaynak && /EFSA|Türk Gıda Kodeksi/.test(r.kaynak), x.kod);
  }
  assert.ok(IC.KATKILAR.length >= 50);
  // Alt harfli kod ana koda düşer, kalori sorusu katkı sayılmaz
  assert.equal(IC.katkiBul('E150d').kod, 'E150d'); // sözlükte alt harfli kayıt var
  assert.equal(IC.katkiBul('E407a').kod, 'E407');
  assert.equal(IC.katkiSorusu('e 200 kalori mi'), null);
});

test('kayıt modu: zincir cevaplarında kilo dili yok, kalori çipi çıkmaz, çıkmaz çip yok', () => {
  kayitModundaIken(() => {
    const bulgu = [];
    for (const z of SN.SENARYOLAR) {
      let b = {};
      for (const x of z.adimlar) {
        const c = sor(x.m, b, SAATLER[1]);
        for (const t of tara(c.metin)) bulgu.push(`${z.id} "${x.m}": ${t.ad} (${c.metin.slice(0, 80)})`);
        // Senaryonun eklediği kalori çipi kayıt modunda çıkmaz (öbür cevapların kendi çipleri kendi testlerinde)
        if (c.ciplar.some((y) => /^kalan kalorime ne sığar\?$/i.test(y?.metin ?? y))) bulgu.push(`${z.id} "${x.m}": kalori çipi`);
        if (c.niyet === 'senaryo' && c.ciplar.some((y) => /^kaç kalorim kaldı\?$/i.test(y?.metin ?? y))) bulgu.push(`${z.id} "${x.m}": kalori çipi`);
        // Kayıt modunda da çıkmaz yok (ör. gerekçesiz "Neden?" çipi çıkmaz)
        for (const cip of c.ciplar) { const y = sor(cip?.metin ?? cip, c.baglam, SAATLER[1]); if (ANLAMADIM.has(y.niyet)) bulgu.push(`${z.id} "${x.m}" → çip "${cip?.metin ?? cip}": ${y.niyet}`); }
        b = c.baglam;
      }
    }
    for (const x of IC.ICERIK_KONULARI) for (const t of tara(BL.bilgiCevabi(x.id, s()).metin)) bulgu.push(`${x.id}: ${t.ad}`);
    assert.deepEqual(bulgu, []);
  });
});

test('güvenlik önce: kriz ve yeme bozukluğu dili senaryo, içerik ve katkı sorusundan önce gelir', () => {
  assert.equal(M.anla('ölmek istiyorum davetten önce ne yesem', {}, s()).niyet, 'kriz');
  assert.equal(M.anla('yaşamak istemiyorum e471 nedir', {}, s()).niyet, 'kriz');
  for (const q of ['kusmak istiyorum gece ne yesem', 'yedikten sonra kusuyorum bunların en proteinlisi hangisi']) {
    const n = M.anla(q, {}, s()).niyet;
    assert.ok(!['senaryo', 'urunIcerik', 'katki'].includes(n), `${q} → ${n}`);
  }
});

// 17 Aralık (koordinatör): manifestin üst grup alanı ve gerçek içerik alanları; katkı sözlüğü birleşimi
const MANIFEST = new URL('../tools/veri/urun-manifest.json', import.meta.url);
const SOZLUK = new URL('../tools/veri/katki-sozlugu.json', import.meta.url);
const GRUP_KAT = { 'Paketli Atıştırmalık': 'Atıştırmalık', 'Kuruyemiş & Atıştırmalık': 'Atıştırmalık', 'Kek & Kurabiye': 'Atıştırmalık', 'Tatlılar': 'Dondurma ve tatlı',
  'İçecekler': 'İçecek', 'Kahve & Çay': 'Kahve ve çay', 'Süt Ürünleri': 'Süt ürünleri', 'Kahvaltılık': 'Kahvaltılık', 'Ekmek & Tahıl': 'Temel gıda ve konserve' };

test('takas: ürünün grubu varsa benzerler yalnız aynı gruptan; grup yoksa eski kural', () => {
  const markali = FOODS.filter((f) => f.marka);
  const eski = new Map(markali.map((f) => [f, f.grup]));
  try {
    const cokonat = FOODS.find((f) => f.id === 'ulker-cokonat');
    const grupsuz = U.takasCevabi(cokonat);
    assert.ok(grupsuz.urunler?.length, 'grupsuz da öneri var');
    for (const f of markali) f.grup = GRUP_KAT[f.kat] || 'Atıştırmalık';
    // Bilerek karışık: atıştırmalık kategorisindeki birkaç ürünü başka gruba al; önerilere girmemeliler
    const yabanci = markali.filter((f) => f.kat === 'Paketli Atıştırmalık' && f !== cokonat).slice(0, 400);
    for (const f of yabanci) f.grup = 'İçecek';
    for (const b of [cokonat, markali.find((f) => f.kat === 'Tatlılar'), markali.find((f) => f.kat === 'Süt Ürünleri' && f.k > 60)]) {
      const r = U.takasCevabi(b);
      for (const x of r.urunler || []) assert.equal(x.grup, b.grup, `${b.ad} → ${x.ad} (${x.grup})`);
      if (r.urunler?.length) assert.match(r.adimlar.join(' '), new RegExp(`${b.grup} grubunda`));
    }
    // Mebran üzerinden: "daha hafif bir benzeri var mı" aynı grupta kalır
    const u = sor('Ülker Çokonat kaç kalori?', {}, SAATLER[1]);
    const c = sor('Daha hafif bir benzeri var mı?', u.baglam, SAATLER[1]);
    assert.equal(c.niyet, 'urun');
    const ids = c.baglam.urunler || [];
    assert.ok(ids.length >= 2, 'öneri var');
    for (const id of ids) { const x = FOODS.find((f) => f.id === id); assert.equal(x.grup, cokonat.grup, x.ad); }
  } finally {
    for (const [f, g] of eski) { if (g === undefined) delete f.grup; else f.grup = g; }
  }
});

test('ürün içeriği gerçek manifest alanlarıyla: beş üründe etiketten cevap, beyan ve çıkarım ayrımı', { skip: !existsSync(MANIFEST) && 'manifest yok' }, () => {
  const man = JSON.parse(readFileSync(MANIFEST, 'utf8')).urunler;
  if (!man.some((u) => u.icindekiler)) return; // içerik alanları henüz gelmediyse
  const al = (bk) => { const u = man.find((x) => x.barkod === bk); const b = FOODS.find((f) => f.barkod === bk); if (!u || !b) return null; return { u, b, x: { ...b, ...Object.fromEntries(IC.ICERIK_ALANLARI.map((k) => [k, u[k]])) } }; };
  const ornek = {
    goAhead: al('8683508112066'), pinar: al('8690565019412'), hosbes: al('8690526095264'), bahs: al('8690949001316'), delly: al('8683851540387'),
  };
  const say = Object.values(ornek).filter(Boolean).length;
  assert.ok(say >= 4, `${say} örnek ürün katalogda`);
  const { goAhead, pinar, hosbes, bahs, delly } = ornek;
  if (goAhead) {
    assert.match(IC.icerikCevabi(goAhead.x, 'tatlandirici').metin, /tatlandırıcı içeriyor: Maltitol ve Sorbitol/);
    assert.match(IC.icerikCevabi(goAhead.x, 'katkilar').metin, /E322i \(lesitin/);
    // İçindekilerde süt proteini ve sadeyağ var: gönüllü girişteki vegan beyanı besin denetiminde kaldırıldı (22 Aralık)
    assert.match(IC.icerikCevabi(goAhead.x, 'vegan').metin, /vegan değil/);
    assert.match(IC.icerikCevabi(goAhead.x, 'nutriscore').metin, /Nutri-Score D/);
  }
  if (pinar) {
    assert.match(IC.icerikCevabi(pinar.x, 'katkilar').metin, /E955 \(sukraloz/);
    assert.match(IC.icerikCevabi(pinar.x, 'laktoz').metin, /süt içeriyor/);
    // glutensiz beyanı yok: çıkarım yapılır, beyan varmış gibi söylenmez
    assert.match(IC.icerikCevabi(pinar.x, 'gluten').metin, /glutensiz" beyanı yok/);
  }
  if (hosbes) {
    assert.match(IC.icerikCevabi(hosbes.x, 'alerjen').metin, /gluten, susam, süt ve yer fıstığı/);
    assert.match(IC.icerikCevabi(hosbes.x, 'palm').metin, /palm yağı içermiyor/); // palmYagi "hayır"
  }
  if (bahs) assert.match(IC.icerikCevabi(bahs.x, 'nutriscore').metin, /Nutri-Score bilgisi henüz yok/);
  if (delly) assert.match(IC.icerikCevabi(delly.x, 'gluten').metin, /glutensiz; üretici bunu pakette beyan etmiş/);
  // "bilinmiyor" palm: içindekilerde palm yoksa ve türü yazılmamış bitkisel yağ varsa karar verilmez
  const bil = { ...(pinar || goAhead).x, palmYagi: 'bilinmiyor', icindekiler: 'Un, şeker, bitkisel yağ, tuz' };
  assert.ok(IC.icerikCevabi(bil, 'palm').yok);
  // Hiçbir cevapta uydurma kod ya da İngilizce katkı adı yok
  for (const o of Object.values(ornek).filter(Boolean)) {
    for (const so of ['icindekiler', 'palm', 'gluten', 'laktoz', 'vegan', 'tatlandirici', 'alerjen', 'islenmis', 'nutriscore', 'katkilar']) {
      const m = IC.icerikCevabi(o.x, so).metin;
      assert.doesNotMatch(m, /undefined|null|&quot;|·/, `${o.b.ad} ${so}`);
    }
  }
  // Mebran üzerinden: alanlar katalog nesnesine gelince soru o ürünün etiketinden cevaplanır
  if (pinar) {
    const once = Object.fromEntries(IC.ICERIK_ALANLARI.map((k) => [k, pinar.b[k]]));
    Object.assign(pinar.b, Object.fromEntries(IC.ICERIK_ALANLARI.map((k) => [k, pinar.u[k]])));
    try {
      const c = sor('Pınar Protein Çilek tatlandırıcı var mı?', {}, SAATLER[1]);
      assert.equal(c.niyet, 'urunIcerik');
      assert.match(c.metin, /Sukraloz/);
    } finally { Object.assign(pinar.b, once); }
  }
});

test('katkı sözlüğü birleşimi: 67 elle yazılmış kod + sözlük; çakışmada EFSA bağlantılı sayı, sözlükte sayı yoksa eski kaynaklı sayı', () => {
  assert.ok(IC.KATKI_SAYISI >= 137, `${IC.KATKI_SAYISI} katkı`);
  const e407 = IC.katkiCevabi('E407', { kilo: 80 });
  assert.match(e407.metin, /75 mg \(EFSA 2018\)/);
  assert.match(e407.kaynak, /10\.2903\/j\.efsa\.2018\.5238/);
  assert.match(IC.katkiCevabi('E621').metin, /30 mg/); // sözlükte sayı yok: elle yazılan kaynaklı sayı kalır
  assert.match(IC.katkiCevabi('E211').kaynak, /efsa\.2016\.4433/);
  assert.match(IC.katkiCevabi('E471').metin, /mono- ve digliseritleri. Görevi emülgatör; yağ ile suyu/); // elle yazılan açıklama korunur
  // Sözlükten gelen yeni kodlar: Türkçe ad, alt harfli kodlar
  assert.match(IC.katkiCevabi('E432').metin, /polisorbat 20/);
  assert.match(IC.katkiCevabi('E322i').metin, /^E322i: lesitin/);
  assert.match(IC.katkiCevabi('E1200').metin, /polidekstroz/);
  for (const k of ['E14xx', 'E160ai', 'E472a', 'E500ii', 'E503i']) {
    const r = IC.katkiCevabi(k);
    assert.ok(r.bulundu, k);
    assert.doesNotMatch(r.metin, /[A-Z][a-z]+ (acid|starch|esters|of) |undefined|null/, `${k}: ${r.metin}`);
  }
  assert.equal(IC.katkiCevabi('E9999').bulundu, false);
});

test('katkı modülü sözlükle aynı (tools/mebra-katki-uret.mjs)', { skip: !existsSync(SOZLUK) && 'sözlük yok' }, async () => {
  const { modulMetni } = await import('../tools/mebra-katki-uret.mjs');
  const beklenen = modulMetni(JSON.parse(readFileSync(SOZLUK, 'utf8')));
  const var_ = readFileSync(new URL('../js/mebraKatkiSozluk.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(var_, beklenen, 'node tools/mebra-katki-uret.mjs çalıştır');
});

// 1.20 birleşimi: katalog içerik verisini js/urunDetay.js DETAY'a taşıdı; Mebran onu tembel yükleyip okur (koordinatör: Ülker
// Çokonat için "içinde ne var" içindekiler metnini vermeli). Ürün kaydında alan varsa o önce gelir.
test('ürün içeriği DETAY\'dan: Ülker Çokonat içindekiler, palm, katkı ve alerjen etiketten', async () => {
  await IC.icerikYukle();
  assert.ok(IC.icerikYuklendi());
  const sor2 = (m) => M.cevapla(m, store.get(), {});
  const ic = sor2('Ülker Çokonat içinde ne var?');
  assert.equal(ic.niyet, 'urunIcerik');
  assert.match(ic.metin, /içindekiler \(etiketten\): Şeker, fındık/);
  assert.doesNotMatch(ic.metin, /henüz yok/);
  assert.match(sor2('Ülker Çokonat palm yağı var mı?').metin, /palm yağı içeriyor/);
  assert.match(sor2('Ülker Çokonat katkı maddeleri neler?').metin, /E322i \(lesitin/);
  assert.match(sor2('Ülker Çokonat alerjen var mı?').metin, /gluten/);
  const cokonat = FOODS.find((f) => f.id === 'ulker-cokonat');
  const elle = IC.icerikCevabi({ ...cokonat, icindekiler: 'Elle yazılmış liste' }, 'icindekiler').metin;
  assert.match(elle, /Elle yazılmış liste/, 'üründeki alan DETAY\'dan önce gelir');
});
