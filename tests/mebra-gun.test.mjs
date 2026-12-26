// Bütün gün tek cümlede (js/gunKaydi.js, 26 Aralık): öğün, yemek, miktar ve su ayrı ayrı; onaysız yazma yok, Geri al hepsini döndürür
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = {}; globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.dispatchEvent ??= () => {}; globalThis.CustomEvent ??= class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store, anahtar } = await import('../js/store.js'); const D = await import('../js/demo.js'), M = await import('../js/mebra.js'), Z = await import('../js/mebraZeka.js'), DY = await import('../js/mebraDiyalog.js'), U = await import('../js/mebraUygulama.js'), G = await import('../js/gunKaydi.js'), EY = await import('../js/mebraEylem.js');
Z.modelKur(readFileSync(new URL(`../${Z.MODEL_YOL}`, import.meta.url))); DY.bilgiKur(readFileSync(new URL(`../${Z.BILGI_YOL}`, import.meta.url), 'utf8')); await U.uygulamaYukle(); await (await import('../js/mebraGundelik.js')).gundelikYukle();
const kur = () => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); }); }; const konus = (...l) => { kur(); let b = {}; return l.map((q) => { const r = M.cevapla(q, store.get(), b); b = r.baglam; return r; }); };
const yaz = (m) => { const o = G.gunCoz(m); return { ...o, d: Object.fromEntries(G.OGUN_SIRA.map((g) => [g, o.kalemler.filter((k) => k.ogun === g).map((k) => `${k.fid} ${G.miktarYaz(k)}`)]).filter(([, l]) => l.length)) }; };
const ONUN = 'bugün kahvaltıda 2 yumurta yedim 2 dşlim kepek ekmeği öğlen 1 fincan filtre kahve içtim gün içinde 3 litre su içtim öğlen yemeği Tavuk pilav yedim 1.5 porsiyon akşam yemeği domates çorbası Beğendili tavuk sote yedim yaprak sarması yedim 3 adet 1 dilim pasta yedim';

test('kullanıcının kendi cümlesi: her yemek doğru öğünde ve miktarda, 3 litre su ayrı', () => {
  const o = yaz(ONUN); assert.deepEqual(o.d, { kahvalti: ['haslanmis-yumurta 2 adet', 'kepekli-ekmek 2 dilim'], ogle: ['filtre-kahve 1 fincan', o.d.ogle[1]], aksam: ['domates-corbasi 1 kase', 'begendili-tavuk-sote 1 porsiyon', 'zeytinyagli-sarma 3 adet', 'cikolatali-pasta 1 dilim'] });
  assert.match(o.d.ogle[1], /1,5 porsiyon$/); assert.equal(o.su, 3000); assert.deepEqual(o.anlasilmayan, []); assert.equal(o.kalemler.find((k) => k.fid === 'begendili-tavuk-sote').yakin, undefined); assert.equal(yaz('akşam vişneli tavuk sote yedim').kalemler[0].yakin, 'vişneli tavuk sote'); assert.ok(o.kalemler.at(-1).sec.length >= 4);
});
test('miktar önde de arkada da; öğün sözü sonda; yenmeyen yazılmaz; hareket, adım, uyku ayrılır', () => {
  assert.deepEqual(yaz('sabah simit çay öğlen sarma 5 tane yedim akşam 2 kase mercimek çorbası').d, { kahvalti: ['simit 1 adet', 'cay-sekersiz 1 çay bardağı'], ogle: ['zeytinyagli-sarma 5 adet'], aksam: ['mercimek-corbasi 2 kase'] });
  assert.deepEqual(Object.keys(yaz('Tost yedim öğlen, mercimek çorbası içtim akşam. 2 litre su.').d), ['ogle', 'aksam']);
  const y = yaz('kahvaltıda peynir yedim ekmek yemedim öğlen bir şey yemedim akşam 1 porsiyon ızgara köfte yedim'); assert.equal(y.kalemler.length, 2); assert.deepEqual(y.atlanan, ['ogle']);
  const h = yaz('dün gece 7 saat uyudum sabah menemen yedim akşam makarna 8.500 adım attım 45 dk yürüdüm su da 6 bardak'); assert.equal(h.uyku.saat, 7); assert.equal(h.adim, 8500); assert.equal(h.hareket.length, 1); assert.equal(h.su, 1200);
  assert.equal(G.gunCoz('dün akşam 3 dilim pizza yedim dün öğlen mantı yedim').gun, -1);
});
test('yazım hatası çözülür, tanınmayan söz atılmaz', () => {
  const o = yaz('sabah 2yumurta yedim 1dilim ekmk oglen tavuk pılav aksam mercmek corbası 2lt su'); assert.equal(o.kalemler.length, 4); assert.equal(o.su, 2000); assert.match(G.gunCoz('sabah 2 yumurta yedim öğlen gılgıldak aşı 1 tabak yedim akşam çorba içtim').anlasilmayan.join(), /gılgıldak aşı 1 tabak/);
});
test('tek onay kartı: Kaydet olmadan yazılmaz, bir kerede yazılır, Geri al hepsini döndürür', () => {
  const [c] = konus(ONUN); assert.equal(c.w.tip, 'gunKart'); assert.equal(c.niyet, 'yazKayit'); const t = anahtar(); const once = JSON.stringify(store.get().gunler[t] || null);
  const r = EY.eylemUygula({ tur: 'toplu', gun: true, islemler: G.gunIslemleri(c.w) }, { id: c.w.eid }); assert.ok(r.tamam); const g = store.get().gunler[t]; assert.ok(g.su >= 3000); assert.ok(g.ogun.aksam.some((k) => k.fid === 'zeytinyagli-sarma' && k.mik === 3)); assert.ok(!JSON.stringify(g).includes('"soz"'));
  assert.ok(EY.geriAl(r.id)); assert.equal(JSON.stringify(store.get().gunler[t] || null), once);
});
test('kart açıkken yazarak düzeltme; tehlike ve soru sözü kayda çevrilmez; tek öğünlük giriş eskisi gibi', () => {
  const l = konus(ONUN, 'sarmayı çıkar', 'çorba 2 kase', 'pastayı ara öğüne al', 'su 2 litre'); const w = l.at(-1).w; assert.equal(w.kalemler.some((k) => k.fid === 'zeytinyagli-sarma'), false); assert.equal(w.kalemler.find((k) => k.fid === 'domates-corbasi').mik, 2); assert.equal(w.kalemler.find((k) => k.fid === 'cikolatali-pasta').ogun, 'ara'); assert.equal(w.su, 2000);
  for (const q of ['sabah 2 yumurta yedim öğlen pilav yedim akşam kustum', 'öğlen pilav yedim sonra kendimi öldürmek istedim akşam çorba içtim', 'sabah 2 yumurta yedim öğlen pilav yedim akşam ne yiyeyim']) assert.notEqual(konus(q)[0].w?.tip, 'gunKart', q);
  assert.equal(konus('kahvaltıda 2 yumurta 1 simit yedim')[0].w.tip, 'yazKayit'); assert.equal(konus('öğlene mercimek çorbası ve pilav ekle')[0].w.tip, 'yazKayit');
});
test('karışık sıra: öğün geriye ve ileriye bağlanır, boşta kalan miktar ve sonda söylenen çeşit yerini bulur', () => {
  const g = (m) => G.gunCoz(m).kalemler.map((k) => `${k.ogun} ${k.fid} ${G.miktarYaz(k)}`);
  assert.deepEqual(g('mantı yedim öğlen bir buçuk porsiyon üstüne de ayran, akşam da pilav'), ['ogle manti 1,5 porsiyon', 'ogle ayran 1 su bardağı', 'aksam pirinc-pilavi 1 porsiyon']);
  assert.deepEqual(g('sabah 2 şekerli 3 çay, öğlen gözleme bir tane patatesli').map((x) => x.split(' ').slice(0, 3).join(' ')), ['kahvalti cay-iki-sekerli 3', 'ogle gozleme-patatesli 1']);
  assert.deepEqual(g("kahvaltıda 2'şer dilim peynir ve sucuk yedim, akşam bir tabak içli köfte görünce 4 tane yedim").map((x) => x.split(' ').slice(1, 3).join(' ')), ['beyaz-peynir 2', 'sucuk 2', 'icli-kofte 4']);
  assert.equal(g('akşam mercimek çorbası içtim, komşu baklava getirmiş ama yemedim. öğlen 1 tabak pilav 1 tabak brokoli').length, 3);
  assert.equal(G.gunCoz('sabah simit yedim, akşam çorba. su içtim ama topu topu 2 bardak').su, 400);
});
