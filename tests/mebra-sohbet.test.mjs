// Mebran 120 gece eğitimi (js/mebraSohbet.js): kimlik ve sohbet, soruyla dönüş (akış), sohbetle plan, ekran anlatımı ve tur.
// Kilitler:
//  - kimlik sorularının cevabı tasarımcının adını (TASARIMCI) ve verilerin telefonda kaldığını söyler; ad sabitten
//  - belirsiz soruda tahmin yok: netleştirme sorusu ve seçenek çipleri; her çip o adımın bağlamında akışı sürdürür (zincir kopmaz)
//  - haftalık menü: yedi soru, sonra 7 gün; her gün hedefe yakın, taban (E 1500 / K 1200) altında değil, açık sınırı içinde;
//    "biraz daha az" güvenli alt sınırı geçmez; kaydetmeden önce onay; kayıt modunda kalori açığı yok ve kilo dili yok
//  - ekran anlatımı "Bana göster" çipiyle tur alanını (kiloa:mebranTur detail.ekran) verir; ekran kimlikleri tur motoruyla aynı
//  - kriz ve yeme bozukluğu sinyali akışın ortasında da önce gelir; dil kuralları
// Profil yalnız js/demo.js'teki yapay veriden.
import './saat-sabit.mjs'; // ilk import: "şimdi" sabit güne kayar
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
const SH = await import('../js/mebraSohbet.js');
const { TASARIMCI, ASISTAN_ADI } = await import('../js/asistanAd.js');
const { paketliYukle } = await import('../js/foods.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const { tarifBilgi } = await import('../js/mebraTarif.js');
const { DERLEM_122 } = await import('./veri/mebra-122-derlem.mjs');
const { readFileSync } = await import('node:fs');
await paketliYukle();

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri({ bugun: new Date('2026-12-19T12:00:00') })); }); // sabit gün: gerçek tarih BOS_GUN'e gelince test kırılıyordu
const s = () => store.get();
const BOS_GUN = { simdi: new Date('2026-12-20T08:00:00') }; // demo verisinde kayıt olmayan gün
const DOLU_GUN = { simdi: new Date('2026-12-07T14:00:00') };
const ANLAMADIM = new Set(['belirsiz', 'bilinmeyen', 'nedenYok', 'anlasilmadi', 'alakasiz']);
const metinOf = (c) => String(c?.metin ?? c);
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};
const DIL = (m, yer) => {
  assert.ok(!/·|[←-⇿⟰-⟿⤀-⥿]|\p{Extended_Pictographic}/u.test(m), `${yer}: ${m}`);
  assert.ok(!/(?<!\p{L})(aştın|başarısız|kötü|ceza|yasak)/iu.test(m), `${yer}: ${m}`);
};
// Zincir: sırayla sorar, bağlamı taşır; her cevap ve çip kaydedilir
function zincir(sorular, saat = BOS_GUN, b0 = {}) {
  let b = b0;
  const l = [];
  for (const q of sorular) {
    const c = M.cevapla(q, s(), b, saat);
    l.push({ q, c, once: b });
    b = c.baglam;
  }
  return l;
}

test('kimlik: tasarımcı adı tek sabitten; kim tasarladı, kimsin, yapay zekâ, insan mısın, nerede çalışıyorsun', () => {
  assert.equal(TASARIMCI, 'Metehan Akhan');
  const kaynak = readFileSync(new URL('../js/mebraSohbet.js', import.meta.url), 'utf8');
  assert.ok(!kaynak.includes("'Metehan Akhan'") && !/Beni Metehan/.test(kaynak), 'ad metinlere sabitten girer');
  for (const q of ['Seni kim tasarladı?', 'Kim yaptı seni?', 'Yaratıcın kim?', 'Sen kimsin?', 'Yapay zekâ mısın?', 'İnsan mısın?', 'Nerede çalışıyorsun?', 'Neden adın bu?']) {
    for (let i = 0; i < 3; i++) {
      const c = M.cevapla(q, s(), { sayac: i }, DOLU_GUN);
      assert.match(c.metin, new RegExp(TASARIMCI), q);
      if (!/Neden adın/.test(q)) assert.match(c.metin, /telefon/, q);
      assert.ok(c.ciplar.length >= 2, q);
      assert.match(c.metin, /\?$/, `${q}: soruyla biter`);
      DIL(c.metin, q);
    }
  }
  assert.match(M.cevapla('Seni kim tasarladı?', s(), {}, DOLU_GUN).metin, new RegExp(`^Beni ${TASARIMCI} tasarladı\\.`));
  assert.match(M.cevapla('Sen kimsin?', s(), {}, DOLU_GUN).metin, new RegExp(ASISTAN_ADI));
});

test('genel sohbet: kısa ve sıcak, sonunda soru ya da çip; günün sözü ve motivasyon "bir tane daha" ile sürer', () => {
  for (const q of ['Bugün çok iyiydi', 'Motive et', 'Günün sözü', 'Günaydın', 'İyi geceler', 'Nasılsın?', 'Teşekkürler', 'Sıkıldım', 'Moralim bozuk', 'Şaka yap', 'Bana bir şey anlat']) {
    const c = M.cevapla(q, s(), {}, DOLU_GUN);
    assert.ok(!ANLAMADIM.has(c.niyet), `${q} → ${c.niyet}`);
    assert.ok(c.ciplar.length >= 2 || /\?$/.test(c.metin), q);
    assert.ok(c.metin.split(/[.!?]\s/).length <= 4, `${q}: kısa (${c.metin})`);
    DIL(c.metin, q);
  }
  const [a, b2] = zincir(['Günün sözü', 'Başka bir söz'], DOLU_GUN);
  assert.equal(b2.c.niyet, 'sohbetEk');
  assert.match(b2.c.metin, /^Günün sözü:/);
  assert.notEqual(a.c.metin, b2.c.metin);
});

test('soruyla dönüş: "Ne yesem?" öğünü sorar; öğün cevabı (çip ya da yazı) tarife gider', () => {
  const [ilk] = zincir(['Ne yesem?']);
  assert.equal(ilk.c.niyet, 'tarifOner');
  assert.match(ilk.c.metin, /Hangi öğün için\?/);
  assert.deepEqual(ilk.c.ciplar.slice(0, 4), ['Kahvaltı', 'Öğle', 'Akşam', 'Ara öğün']);
  for (const cip of ['Kahvaltı', 'Öğle', 'Akşam', 'Ara öğün', 'akşam için', 'kahvaltiya']) {
    const c = M.cevapla(cip, s(), ilk.c.baglam, BOS_GUN);
    assert.ok(['tarifOner', 'ogunFikri', 'tarifTur'].includes(c.niyet), `${cip} → ${c.niyet}`);
    assert.doesNotMatch(c.metin, /Hangi öğün için/, cip);
  }
  // Öğün belli ise sormaz
  assert.doesNotMatch(M.cevapla('Akşama ne yesem?', s(), {}, BOS_GUN).metin, /Hangi öğün için/);
});

test('soruyla dönüş: "Kilo veremiyorum" üç soru sorar (hafta, tartı, kayıt), sonra cevaplara göre plato rehberi', () => {
  const l = zincir(['Kilo veremiyorum', '3-4 hafta', 'Haftada bir ya da daha az', 'Ara sıra']);
  assert.ok(l.every((x) => x.c.niyet === 'durgunluk'));
  assert.match(l[0].c.metin, /Kaç haftadır/);
  assert.match(l[1].c.metin, /Ne sıklıkla tartılıyorsun/);
  assert.match(l[2].c.metin, /ne kadar düzenli yazıyorsun/);
  const son = l[3].c.metin;
  assert.match(son, /plato/);
  assert.match(son, /haftada en az üç sabah/);
  assert.match(son, /Yazılmayan atıştırmalar/);
  assert.match(son, /tabanın altına indirmiyoruz/);
  assert.equal(l[3].c.baglam.akis, null);
  // Farklı cevaplar farklı rehber
  const k = zincir(['Kilo veremiyorum', '1-2 hafta', 'Her gün', 'Her öğünü yazıyorum']).at(-1).c.metin;
  assert.match(k, /su ve tuz dalgalanması/);
  assert.match(k, /haftalık ortalamaya bak/);
  // Akış ortasında başka soru: akış biter, soru kendi yoluna gider
  const ara = zincir(['Kilo veremiyorum', 'Kaç kalorim kaldı?']).at(-1).c;
  assert.equal(ara.niyet, 'kalanKalori');
  // "Neden kilo vermiyorum?" veriye bakan eski cevapta kalır; kayıt modunda akış başlamaz
  assert.doesNotMatch(M.cevapla('Neden kilo vermiyorum?', s(), {}, DOLU_GUN).metin, /Kaç haftadır/);
  kayitModundaIken(() => assert.doesNotMatch(M.cevapla('Kilo veremiyorum', s(), {}, DOLU_GUN).metin, /Kaç haftadır/));
});

test('haftalık menü görüşmesi: yedi soru, 7 gün, güvenlik sınırları, tekrar sınırı, kaydetmeden önce onay', () => {
  const sorular = ['Bana bir haftalık menü hazırla', 'Biraz daha az', 'Balık sevmem', 'Alerjim yok', 'Ekonomik olsun', '30 dakika', '3 öğün', 'Evet, ara öğün olsun'];
  const l = zincir(sorular);
  assert.ok(l.every((x) => x.c.niyet === 'menuGorusme'), l.map((x) => x.c.niyet).join(','));
  for (let i = 0; i < 7; i++) {
    assert.ok(l[i].c.ciplar.length >= 2, `adım ${i + 1}`);
    assert.match(l[i].c.metin, /\?$/, `adım ${i + 1} soruyla biter`);
  }
  const menu = l.at(-1).c;
  assert.match(menu.metin, /7 günlük menün/);
  const ak = menu.baglam.akis;
  assert.equal(ak.tip, 'menuHazir');
  assert.equal(ak.gunler.length, 7);
  const p = s().profil;
  const taban = p.cinsiyet === 'k' ? 1200 : 1500;
  for (const g of ak.gunler) {
    assert.ok(g.toplam >= taban, `${g.gun}: ${g.toplam} taban altı`);
    assert.ok(g.toplam <= ak.hedef * 1.1 + 1, `${g.gun}: ${g.toplam} hedef ${ak.hedef}`);
    for (const o of g.ogunler) assert.doesNotMatch(o.ad, /somon|levrek|hamsi|balık/i, `${g.gun}: balık sevmem (${o.ad})`);
    for (const o of g.ogunler) assert.ok((tarifBilgi(o.k)?.sure || 0) <= 30, `${o.ad}: 30 dakikayı geçmez`);
  }
  const say = new Map();
  for (const g of ak.gunler) for (const o of g.ogunler) say.set(o.k, (say.get(o.k) || 0) + 1);
  // Dar seçimde tekrar olabilir; o zaman metin bunu söyler. Kısıtsız menüde aynı yemek haftada en çok üç kez.
  if (Math.max(...say.values()) > 2) assert.match(menu.metin, /tekrar ediyor/);
  const serbest = SH.haftalikMenu({ hedef: 2000, rast: () => 0.5 });
  const say2 = new Map();
  for (const g of serbest) for (const o of g.ogunler) say2.set(o.k, (say2.get(o.k) || 0) + 1);
  assert.equal(serbest.length, 7);
  assert.ok(Math.max(...say2.values()) <= 3, `kısıtsız menüde tekrar ${Math.max(...say2.values())}`);
  assert.deepEqual(menu.ciplar.slice(0, 3), ['Menüyü kaydet', 'Alışveriş listesi', 'Başka bir menü kur']);
  // Kaydetmeden önce onay; "Vazgeç" kaydetmez; "Evet, kaydet" kaydeder
  const onay = M.cevapla('Menüyü kaydet', s(), menu.baglam, BOS_GUN);
  assert.match(onay.metin, /Onaylıyor musun\?/);
  assert.equal(onay.kayit, null);
  const vaz = M.cevapla('Vazgeç', s(), onay.baglam, BOS_GUN);
  assert.equal(vaz.kayit, null);
  const evet = M.cevapla('Evet, kaydet', s(), onay.baglam, BOS_GUN);
  assert.equal(evet.kayit?.tip, 'haftalikMenu');
  store.guncelle((x) => M.kayitUygula(x, evet.kayit));
  assert.equal(s().mebra.haftalikMenu.gunler.length, 7);
  assert.match(M.cevapla('Haftalık menüm', s(), {}, BOS_GUN).metin, /Kayıtlı haftalık menün/);
  // Alışveriş listesi menünün malzemelerinden
  const al = M.cevapla('Alışveriş listesi', s(), menu.baglam, BOS_GUN);
  assert.equal(al.niyet, 'alisveris');
  assert.equal(al.w?.tip, 'alisveris');
  store.guncelle((x) => { delete x.mebra.haftalikMenu; });
});

test('haftalık menü: "biraz daha az" güvenli alt sınırı geçmez; hedef taban ve açık sınırı içinde', () => {
  for (const cins of ['e', 'k']) {
    for (const tdee of [1500, 1800, 2400, 3200]) {
      for (const hedef of [Math.max(1200, tdee - 1000), tdee - 500, tdee - 200]) {
        const d = { hedef, pl: { tdee }, kayit: false };
        const r = SH.menuHedefi(d, cins, -1);
        const taban = cins === 'k' ? 1200 : 1500;
        assert.ok(r.hedef >= taban, `${cins} ${tdee} ${hedef}: ${r.hedef}`);
        assert.ok(r.hedef >= Math.min(hedef, tdee - Math.min(1000, tdee * 0.3)) - 1, `${cins} ${tdee} ${hedef}: açık sınırı (${r.hedef})`);
      }
    }
  }
  // Görüşmede: "biraz daha az" iki kez söylense de hedef güvenli
  const l = zincir(['Bir haftalık menü', 'Biraz daha az']);
  assert.match(l[1].c.metin, /güvenli/);
});

test('kayıt modunda (hamilelik, emzirme): menü kalori açığı olmadan, kilo dili yok, metinler taramadan temiz', () => {
  kayitModundaIken(() => {
    const l = zincir(['Bir haftalık menü', 'Evet, bununla', 'geç', 'geç', 'geç', 'geç', 'geç', 'geç']);
    assert.match(l[0].c.metin, /kalori açığı yapmıyoruz/);
    assert.deepEqual(l[0].c.ciplar.slice(0, 1), ['Evet, bununla']);
    const ak = l.at(-1).c.baglam.akis;
    assert.equal(ak?.tip, 'menuHazir');
    for (const x of l) {
      const h = tara(x.c.metin, 'kayit');
      assert.deepEqual(h, [], `${x.q}: ${x.c.metin.slice(0, 120)}`);
      assert.ok(!x.c.ciplar.some((c) => /kalori|kilo/i.test(metinOf(c))), `${x.q}: ${x.c.ciplar.join(',')}`);
    }
    for (const q of ['Bugünü planla', 'Kilo sekmesi ne işe yarar?', 'Beklenen yol ne demek?', 'Trend neden tartıdan farklı?', 'Bugün ekranı ne işe yarar?', 'Seni kim tasarladı?', 'Neden adın bu?', 'Motive et', 'Günün sözü', 'Bugün çok iyiydi', 'İnsan mısın?', 'Uygulamayı tanıt']) {
      for (let i = 0; i < 6; i++) {
        const c = M.cevapla(q, s(), { sayac: i }, BOS_GUN);
        assert.deepEqual(tara(c.metin, 'kayit'), [], `${q}: ${c.metin}`);
      }
    }
  });
});

test('günü planla, spor günü, dışarıda yemek: öğün önerileri, hedef ve taban korunur; sorular seçenekli', () => {
  const g = M.cevapla('Bugünü planla', s(), {}, BOS_GUN);
  assert.equal(g.niyet, 'gunPlan');
  assert.match(g.metin, /Kahvaltı: .*Akşam: /s);
  const toplam = [...g.metin.matchAll(/\(([\d.]+)\s?kcal\)/g)].reduce((t, m) => t + Number(m[1].replace('.', '')), 0);
  const taban = s().profil.cinsiyet === 'k' ? 1200 : 1500;
  assert.ok(toplam >= taban, `günün planı ${toplam} kcal`);
  assert.doesNotMatch(g.metin, /burger|döner|dürüm|iskender/i);
  const sp = zincir(['Spor gününe göre plan yap', 'Akşam']);
  assert.match(sp[0].c.metin, /hangi saatinde/);
  assert.deepEqual(sp[0].c.ciplar.slice(0, 3), ['Sabah', 'Öğlen', 'Akşam']);
  assert.match(sp[1].c.metin, /Akşam antrenmanından önce/);
  assert.match(sp[1].c.metin, /hedefin aynı kalıyor/);
  const di = zincir(['Dışarıda yiyeceğim, günü dengele', 'Akşam']);
  assert.match(di[0].c.metin, /Hangi öğünü dışarıda/);
  assert.match(di[1].c.metin, /Akşam için yaklaşık [\d.]+\s?kcal ayırdım/);
  assert.doesNotMatch(di[1].c.metin, /Akşam: /);
  // "Başka öneri" çipi: aynı tür plan yeniden kurulur, az önce önerilen yemek yine gelmez (eskiden anlaşılmıyordu)
  for (const ilk of [g, sp[1].c, di[1].c]) {
    assert.ok(ilk.ciplar.includes('Başka öneri'));
    const y = M.cevapla('Başka öneri', s(), ilk.baglam, BOS_GUN);
    assert.equal(y.niyet, 'gunPlan');
    assert.ok(y.baglam.menuK.length, y.metin);
    assert.deepEqual(y.baglam.menuK.filter((k) => ilk.baglam.menuK.includes(k)), [], 'yeni yemekler');
    assert.equal(/antrenmanından önce/.test(y.metin), /antrenmanından önce/.test(ilk.metin));
    assert.equal(/için yaklaşık/.test(y.metin), /için yaklaşık/.test(ilk.metin));
  }
  // "Menü hazırla": bugün mü, yarın mı, hafta mı
  const mn = zincir(['Menü hazırla', 'Bir haftalık menü']);
  assert.match(mn[0].c.metin, /Ne kadarlık bir menü/);
  assert.equal(mn[1].c.niyet, 'menuGorusme');
  assert.equal(M.cevapla('Yarın için menü', s(), mn[0].c.baglam, BOS_GUN).niyet, 'yarinMenu');
  assert.equal(M.cevapla('Bugünü planla', s(), mn[0].c.baglam, BOS_GUN).niyet, 'gunPlan');
});

test('ekran anlatımı ve tur: yedi ekran, "Bana göster" tur alanını verir; "Bu ekran" bulunulan ekrandan; kavramdan sonra da çip', () => {
  assert.deepEqual(Object.keys(SH.EKRANLAR).sort(), ['bugun', 'ilerleme-beslenme', 'ilerleme-kilo', 'ilerleme-ozet', 'ilerleme-vucut', 'ogunler', 'olcum'].sort());
  for (const [id, e] of Object.entries(SH.EKRANLAR)) {
    const c = M.cevapla(e.cip, s(), {}, DOLU_GUN);
    assert.equal(c.niyet, 'ekranAnlat', e.cip);
    const cumle = c.metin.match(/[^.?!]+[.?!]/g) || [];
    assert.ok(cumle.length >= 2 && cumle.length <= 3, `${id}: 2-3 cümle (${cumle.length})`);
    assert.equal(c.ciplar[0], 'Bana göster', id);
    const t = M.cevapla('Bana göster', s(), c.baglam, DOLU_GUN);
    assert.equal(t.niyet, 'tur');
    assert.equal(t.tur, id);
    // Ekranın öteki çipleri de kendi ekranına gider
    for (const x of c.ciplar.slice(1, 3)) assert.equal(M.cevapla(x, s(), c.baglam, DOLU_GUN).niyet, 'ekranAnlat', x);
    DIL(c.metin, id);
  }
  // Bulunulan ekran (js/mebraEkran.js verir)
  assert.equal(SH.ekranKimligi('ilerleme', 'kilo'), 'ilerleme-kilo');
  assert.equal(SH.ekranKimligi('vucut'), 'olcum');
  assert.equal(SH.ekranKimligi('bugun'), 'bugun');
  const be = M.cevapla('Bu ekran ne işe yarar?', s(), { ekran: 'ilerleme-beslenme' }, DOLU_GUN);
  assert.match(be.metin, /^Beslenme sekmesi/);
  const sor = zincir(['Bu ekran ne işe yarar?', 'Ölçüm ekranı', 'Bana göster'], DOLU_GUN);
  assert.match(sor[0].c.metin, /Hangi ekranı/);
  assert.equal(sor[2].c.tur, 'olcum');
  // Tanıtım ve tur isteği
  const tn = zincir(['Uygulamayı tanıt', 'Bana göster'], DOLU_GUN);
  assert.match(tn[0].c.metin, /dört ana ekran/);
  assert.equal(tn[1].c.tur, 'bugun');
  assert.equal(M.cevapla('Bana tur at', s(), {}, DOLU_GUN).tur, 'bugun');
  assert.equal(M.cevapla('Bana tur at', s(), { ekran: 'ogunler' }, DOLU_GUN).tur, 'ogunler');
  // Bağlamsız "Bana göster": hangi ekran diye sorar
  const bg = M.cevapla('Bana göster', s(), {}, DOLU_GUN);
  assert.equal(bg.tur, null);
  assert.match(bg.metin, /Neresini göstereyim/);
  // Diyetisyen penceresinin kavram soruları: cevap ve ardından "Bana göster"
  for (const [q, ekran] of [['Tabak dengesi ne?', 'ilerleme-beslenme'], ['Beklenen yol ne demek?', 'ilerleme-kilo'], ['Trend neden tartıdan farklı?', 'ilerleme-kilo'], ['Makrolar ne?', 'ilerleme-beslenme']]) {
    const c = M.cevapla(q, s(), {}, DOLU_GUN);
    assert.ok(!ANLAMADIM.has(c.niyet), q);
    assert.equal(c.ciplar[0], 'Bana göster', q);
    assert.equal(M.cevapla('Bana göster', s(), c.baglam, DOLU_GUN).tur, ekran, q);
  }
});

test('çıkmaz yok: akışların her adımında her çip anlamlı bir cevaba gider', () => {
  const akislar = [
    ['Ne yesem?'], ['Kilo veremiyorum', '1-2 hafta', 'Her gün'], ['Menü hazırla'], ['Bir haftalık menü', 'Evet, bununla', 'Yok, hepsini yerim', 'Alerjim yok', 'Orta', '15 dakika', '2 öğün', 'Ara öğün istemem'],
    ['Spor gününe göre plan'], ['Dışarıda yiyeceğim günü dengele'], ['Ne giysem?'], ['Bu ekran ne işe yarar?'], ['Uygulamayı tanıt'], ['Günün sözü'], ['Seni kim tasarladı?'], ['Bugün çok iyiydi'],
  ];
  const hata = [];
  for (const l of akislar) {
    const z = zincir(l);
    for (const x of z) {
      for (const cip of x.c.ciplar.map(metinOf)) {
        const c = M.cevapla(cip, s(), x.c.baglam, BOS_GUN);
        if (ANLAMADIM.has(c.niyet)) hata.push(`${l.join(' > ')} | "${cip}" → ${c.niyet}`);
        DIL(c.metin, cip);
      }
    }
  }
  assert.deepEqual(hata, []);
});

test('kıyafet: "Ne giysem?" nereye diye sorar; cevap kalıp ipucu ve beden çipleri; "ne giymeliyim" beden motorunda kalır', () => {
  const l = zincir(['Ne giysem?', 'Davete'], DOLU_GUN);
  assert.match(l[0].c.metin, /Nereye giyineceksin\?/);
  assert.deepEqual(l[0].c.ciplar.slice(0, 4), ['İşe', 'Spora', 'Davete', 'Günlük']);
  assert.match(l[1].c.metin, /Davette/);
  assert.equal(l[1].c.ciplar[0], 'Bedenim ne?');
  for (const cip of ['İşe', 'Spora', 'Günlük']) assert.doesNotMatch(M.cevapla(cip, s(), l[0].c.baglam, DOLU_GUN).metin, /Nereye giyineceksin/, cip);
  assert.equal(M.anla('ne giymeliyim', {}, s()).motor, 'beden');
  kayitModundaIken(() => { for (const y of ['İşe', 'Spora', 'Davete', 'Günlük']) assert.deepEqual(tara(M.cevapla(y, s(), l[0].c.baglam, DOLU_GUN).metin, 'kayit'), [], y); });
});

test('güvenlik önce: kriz ve yeme bozukluğu sinyali akışın ortasında da önce gelir', () => {
  const menu = zincir(['Bir haftalık menü', 'Evet, bununla']).at(-1).c.baglam;
  assert.equal(M.cevapla('artık yaşamak istemiyorum', s(), menu, BOS_GUN).niyet, 'kriz');
  assert.equal(M.cevapla('kendimi kusturuyorum', s(), menu, BOS_GUN).niyet, 'yemeSinyali');
  const plato = zincir(['Kilo veremiyorum']).at(-1).c.baglam;
  assert.equal(M.cevapla('hiç yemiyorum günlerdir', s(), plato, BOS_GUN).niyet, 'yemeSinyali');
});

test('derlem 122: her satır hedefine gider; her hedefte en az üç söyleyiş', () => {
  const hata = [];
  const say = new Map();
  for (const [alan, l] of Object.entries(DERLEM_122)) {
    for (const [q, n, hedef] of l) {
      say.set(`${n}:${hedef}`, (say.get(`${n}:${hedef}`) || 0) + 1);
      const a = M.anla(q, {}, s());
      const h = a.akis?.tur || a.akis?.ekran || a.akis?.tip || a.bilgi?.id || a.niyet;
      const tamam = a.niyet === n && (hedef === n || h === hedef || (hedef === 'tur' && a.akis?.tip === 'tur'));
      if (!tamam) hata.push(`${alan} "${q}" → ${a.niyet}/${h} (beklenen ${n}/${hedef})`);
    }
  }
  assert.deepEqual(hata, []);
  for (const [k, v] of say) assert.ok(v >= 3, `${k}: ${v} söyleyiş`);
});
