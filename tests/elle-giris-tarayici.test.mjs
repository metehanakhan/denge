// Elle giriş ekranları (js/elleGiris.js, js/elleSaglik.js, js/elleGir.js) gerçek tarayıcıda: sürükleme, yazma, gün
// değiştirme, kayıt biçimi, elle girilenin önceliği, uyarılar, Geri al ve küçük ekranda Kaydet'in görünmesi.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((x) => x && existsSync(x));
const { tarayiciAc, bekle } = await import('../tools/tarayici.mjs');
const { profilYukle } = await import('../tools/profiller.mjs');
let t, n = 1;
const D = { skip: CHROME ? false : 'Chrome yok' };
before(async () => { if (!CHROME) return; t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1 }); await t.git('/?s=1#/bugun'); await profilYukle(t.js, 'demo', 'koyu'); });
after(async () => { await t?.kapat(); });

const S = `const { store, anahtar, gunEkle } = await import('/js/store.js'); const b = anahtar(), dun = gunEkle(b, -1);`;
const ac = async (tur, once = '', arg = '') => { await t.git(`/?s=${++n}#/bugun`); await t.js(`${S} ${once}; await (await import('/js/elleGir.js')).elleAc('${tur}'${arg}); return 1`); await bekle(450); };
const yaz = (sec, v) => t.js(`const g = document.querySelector('.sayfa ${sec}'); g.value = ${JSON.stringify(v)}; g.dispatchEvent(new Event('input', { bubbles: true })); return 1`);
const bas = async (sec) => { await t.js(`const x = document.querySelector('.sayfa ${sec}'); if (!x) throw new Error('yok: ${sec.replace(/'/g, '')}'); x.click(); return 1`); await bekle(320); };
const al = (ifade) => t.js(`${S} const s = store.get(); return ${ifade}`);
// Yavaş makinede pencere hâlâ kayarken ölçmesin: yer art arda üç ölçümde aynı kalınca döner
const kutu = (sec) => t.js(`const e = document.querySelector('.sayfa ${sec}'), ol = () => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  let o = ol(), ayni = 0; for (let i = 0; i < 60 && ayni < 3; i++) { await new Promise((c) => setTimeout(c, 50)); const y = ol(); ayni = y.every((v, k) => Math.abs(v - o[k]) < 0.5) ? ayni + 1 : 0; o = y; } return o`);
const surukle = async (x1, y1, x2, y2) => {
  const o = (type, x, y) => t.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await o('mousePressed', x1, y1);
  for (let i = 1; i <= 6; i++) { await o('mouseMoved', x1 + ((x2 - x1) * i) / 6, y1 + ((y2 - y1) * i) / 6); await bekle(16); }
  await bekle(120);
  await o('mouseReleased', x2, y2); await bekle(60);
};
const acik = () => t.js(`return document.querySelectorAll('.sayfa-arka:not(.kapaniyor)').length`);

test('kilo: yazınca, düğmeyle ve mezurayla değişir; uzak değer bir kez sorulur; Geri al eski tartıyı getirir', D, async () => {
  await ac('kilo');
  const once = await al(`JSON.stringify(s.tarti)`);
  await yaz('[data-kg]', '65'); await bas('[data-kaydet]');
  assert.equal(await acik(), 1, 'uzak değer hemen kaydedilmez');
  assert.match(await t.js(`return document.querySelector('.sayfa .alan-hata').textContent`), /Son tartın .* Doğruysa yeniden Kaydet/);
  await yaz('[data-kg]', '9'); await bas('[data-kaydet]');
  assert.match(await t.js(`return document.querySelector('.sayfa .alan-hata').textContent`), /30 ile 350/);
  await yaz('[data-kg]', '105,2'); await bas('[data-d="0.1"]');
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-kg]').value`), '105,3');
  const [x, y, w, h] = await kutu('.eg-serit-pencere');
  await surukle(x + w / 2, y + h / 2, x + w / 2 - 50, y + h / 2); await bekle(400);
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-kg]').value`), '105,8', '50 px = 0,5 kg');
  await bas('[data-kaydet]');
  assert.equal(await acik(), 0);
  assert.deepEqual(await al(`[s.tarti.find((q) => q.t === b), s.profil.kilo]`), [{ t: await al('b'), kg: 105.8 }, 105.8]);
  await t.js(`[...document.querySelectorAll('.bildirim button')].find((q) => /Geri al/.test(q.textContent)).click(); return 1`);
  assert.equal(await al(`JSON.stringify(s.tarti)`), once);
});

test('kilo: bugünün tartısı açıkken düne geçip yazmak bugünkünü silmez', D, async () => {
  await t.git(`/?s=${++n}#/bugun`);
  await t.js(`${S} store.guncelle((s) => { s.tarti = [{ t: gunEkle(b, -5), kg: 107 }, { t: b, kg: 106.4 }]; }); await (await import('/js/sayfalar.js')).tartiAc(b, 106.4); return 1`); await bekle(400);
  await bas('[data-eg-gun="-1"]'); await yaz('[data-kg]', '106,7'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.tarti.map((q) => [q.t === dun, q.kg])`), [[false, 107], [true, 106.7], [false, 106.4]]);
});

test('adım: sütun çekilir, + ekler, saatten geleni ezer ama saatin sayısı durur; saatinkine dönülür', D, async () => {
  await ac('adim', `store.guncelle((s) => { const g = s.gunler[b]; g.adim = 6882; g.adimKaynak = 'hc'; delete g.adimHc; })`);
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-adim]').value`), '6.882');
  await bas('[data-kaydet]');
  assert.equal(await al(`s.gunler[b].adimKaynak`), 'hc', 'değişmeden kaydetmek saatle bağı koparmaz');
  await ac('adim'); const [x, y, w, h] = await kutu('.eg-alan');
  await surukle(x + w - 20, y + h / 2, x + w - 20, y + h * 0.25);
  const v = await t.js(`return +document.querySelector('.sayfa [data-adim]').value.replace('.', '')`);
  assert.ok(v % 100 === 0 && v > 6882, String(v));
  await bas('[data-eg-arti="1000"]'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`[s.gunler[b].adim, s.gunler[b].adimKaynak ?? null, s.gunler[b].adimHc]`), [v + 1000, null, 6882]);
  assert.equal(await t.js(`${S} const { hcBirlestir } = await import('/js/saglikbag.js'); store.guncelle((s) => hcBirlestir(s, [{ t: b, deger: 7000 }], [])); return store.get().gunler[b].adim`), v + 1000, 'eşitleme elle girileni ezmez');
  await ac('adim'); await bas('[data-eg-saatten]'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`[s.gunler[b].adim, s.gunler[b].adimKaynak]`), [7000, 'hc']);
});

test('uyku: tutamaklar sürüklenir, gün değişir, kayıt biçimi aynı; saat verisi ezmez', D, async () => {
  await ac('uyku', `store.guncelle((s) => { s.saglikVeri.uyku = [{ t: b, yatis: '00:00', kalkis: '06:00', saat: 6, kaynak: 'hc', kaynakAd: 'Health Sync', derin: 20, rem: 22, sekerleme: 30 }]; })`);
  const [x, y, w] = await kutu('[data-eg-kadran]'), yer = (dk) => { const o = (dk / 1440) * 2 * Math.PI, r = (118 / 300) * w; return [x + w / 2 + r * Math.sin(o), y + w / 2 - r * Math.cos(o)]; };
  await surukle(...yer(0), ...yer(1380)); await surukle(...yer(360), ...yer(450));
  assert.deepEqual(await t.js(`return ['[data-y]', '[data-k]'].map((q) => document.querySelector('.sayfa ' + q).value)`), ['23:00', '07:30']);
  await bas('[data-q="4"]'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.saglikVeri.uyku.map(({ t, ...q }) => q)`), [{ yatis: '23:00', kalkis: '07:30', saat: 8.5, kalite: 4, sekerleme: 30 }]);
  assert.equal(await t.js(`${S} const { uykuBirlestir } = await import('/js/hcVeri.js'); const d = new Date(b + 'T06:30:00'); store.guncelle((s) => uykuBirlestir(s, [{ startDate: new Date(d - 6 * 36e5).toISOString(), endDate: d.toISOString(), sourceId: 'x' }])); return store.get().saglikVeri.uyku[0].saat`), 8.5);
  await ac('uyku'); await bas('[data-eg-gun="-1"]'); await yaz('[data-y]', '22:15'); await yaz('[data-k]', '06:15'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.saglikVeri.uyku.map((q) => [q.t === dun, q.saat])`), [[true, 8], [false, 8.5]]);
  await ac('uyku'); await yaz('[data-y]', '25:99'); await bas('[data-kaydet]');
  assert.equal(await acik(), 1, 'geçersiz saat kaydedilmez');
});

test('su: sürahi ve bardaklar; geçmiş gün; Geri al boş açılan günü de kaldırır', D, async () => {
  await ac('su', `store.guncelle((s) => { s.gunler[b].su = 500; })`);
  await bas('[data-eg-ml="500"]'); await bas('[data-kaydet]');
  assert.equal(await al(`s.gunler[b].su`), 1000);
  await ac('su'); const [x, y, w, h] = await kutu('.eg-surahi-ic');
  await surukle(x + w / 2, y + h * 0.7, x + w / 2, y + h * 0.4);
  const v = await t.js(`return +document.querySelector('.sayfa [data-su-ml]').value.replace('.', '')`);
  assert.ok(v % 50 === 0 && v > 1000, String(v));
  const uzak = `gunEkle(b, -300)`;
  await ac('su', '', `, ${uzak}`); await yaz('[data-su-ml]', '1.250'); await bas('[data-kaydet]');
  assert.equal(await al(`s.gunler[${uzak}].su`), 1250);
  await t.js(`[...document.querySelectorAll('.bildirim button')].find((q) => /Geri al/.test(q.textContent)).click(); return 1`);
  assert.equal(await al(`s.gunler[${uzak}] ?? null`), null);
});

test('hareket: tür, çark, hazır süre; düzenlemede kimlik ve saat korunur, kaynak düşer', D, async () => {
  await ac('hareket', `store.guncelle((s) => { s.gunler[b].hareket = []; })`);
  await bas('[data-tum-tur]'); await bas('[data-tip="yuzme"]'); await bas('[data-dk-sec="30"]');
  await t.js(`document.querySelector('.sayfa [data-eg-cark]').scrollIntoView({ block: 'center' }); return 1`); await bekle(100);
  const [x, y, w, h] = await kutu('[data-eg-cark]');
  await surukle(x + w / 2, y + h / 2 + 44, x + w / 2, y + h / 2); await bekle(300);
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-sure]').value`), '35', '44 px = 5 dakika');
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-sure]').getAttribute('aria-label')`), 'Süre (dakika)');
  await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.gunler[b].hareket.map(({ id, kcal, ...q }) => [q, !!id, kcal > 0])`), [[{ tip: 'yuzme', ad: 'Yüzme (orta)', dk: 35 }, true, true]]);
  await t.git(`/?s=${++n}#/bugun`);
  await t.js(`${S} const k = { id: 'hc1', tip: 'yuruyus', ad: 'Yürüyüş', dk: 42, kcal: 190, saat: '18:00', kaynak: 'hc' }; store.guncelle((s) => { s.gunler[b].hareket = [k]; }); await (await import('/js/sayfalar.js')).hareketAc(b, k); return 1`); await bekle(400);
  await yaz('[data-sure]', '50'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.gunler[b].hareket.map(({ id, dk, saat, kaynak }) => [id, dk, saat, kaynak ?? null])`), [['hc1', 50, '18:00', null]]);
});

test('nabız: seçilmeden kaydedilmez; dokunarak sayılır; gün başına tek kayıt', D, async () => {
  await ac('nabiz', `store.guncelle((s) => { s.saglikVeri.nabiz = [{ t: dun, deger: 71 }, { t: b, deger: 80, kaynak: 'hc' }]; s.saglikVeri.nabiz.pop(); })`);
  await bas('[data-kaydet]'); assert.equal(await acik(), 1, 'önceki değer kendiliğinden kaydedilmez');
  await t.js(`const k = document.querySelector('.sayfa [data-eg-kalp]'); for (let i = 0; i < 9; i++) { k.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise((r) => setTimeout(r, 600)); } return 1`);
  const v = await t.js(`return +document.querySelector('.sayfa [data-n]').value`);
  assert.ok(v >= 85 && v <= 101, `600 ms aralık ≈ 100 atım: ${v}`);
  await yaz('[data-n]', '64'); await bas('[data-kaydet]');
  await ac('nabiz'); await yaz('[data-n]', '66'); await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.saglikVeri.nabiz.map((q) => q.deger)`), [71, 66]);
});

test('tansiyon: aletin ekranı, üç çark; önceki değer soluk, seçilmeden kaydedilmez; kayıt biçimi; acil uyarı', D, async () => {
  await ac('tansiyon', `store.guncelle((s) => { s.saglikVeri.tansiyon = [{ t: dun, zaman: '09:00', buyuk: 124, kucuk: 81, nabiz: 70 }]; })`);
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-b]').placeholder`), '124');
  await bas('[data-kaydet]'); assert.equal(await acik(), 1);
  await yaz('[data-b]', '80'); await yaz('[data-k]', '90'); await bas('[data-kaydet]'); assert.equal(await acik(), 1, 'büyük küçükten yüksek olmalı');
  await yaz('[data-b]', '120');
  const [x, y, w, h] = await kutu('[data-eg-tn="b"] .eg-tn-cark');
  await surukle(x + w / 2, y + h / 2 + 60, x + w / 2, y + h / 2); await bekle(250);
  assert.equal(await t.js(`return document.querySelector('.sayfa [data-b]').value`), '122', '30 px = 1');
  await yaz('[data-k]', '82'); await yaz('[data-zaman]', '08:30');
  assert.deepEqual(await t.js(`return [document.querySelector('.sayfa [data-eg-sinif]').textContent, [...document.querySelectorAll('.sayfa .eg-olcek i')].findIndex((q) => q.matches('.yan'))]`), ['Normal', 1]);
  await bas('[data-kaydet]');
  assert.deepEqual(await al(`s.saglikVeri.tansiyon.slice(1).map(({ t, ...q }) => q)`), [{ zaman: '08:30', buyuk: 122, kucuk: 82, nabiz: null }]);
  await ac('tansiyon'); await yaz('[data-b]', '185'); await yaz('[data-k]', '112'); await yaz('[data-n]', '88'); await yaz('[data-zaman]', '23:59'); await bas('[data-kaydet]');
  assert.match(await t.js(`return document.querySelector('.bildirim').textContent`), /Tansiyon çok yüksek/);
  assert.equal(await al(`s.saglikVeri.tansiyon.at(-1).nabiz`), 88);
});

test('vücut yağı: ölçülerden hesaplanır (Ölçüm ekranıyla aynı sayı), eksik ölçü istenir, yüzde uydurulmaz; hamilelikte hesap yok', D, async () => {
  const yuzde = () => t.js(`return document.querySelector('.sayfa [data-eg-yuzde]').textContent`);
  await ac('yag', `store.guncelle((s) => { s.olcum = [{ t: gunEkle(b, -9), boyun: 42, bel: 110 }, { t: dun, kol: 35 }]; s.profil.boy = 181; s.profil.cinsiyet = 'e'; s.saglikVeri.yagTarti = [{ t: b, yuzde: 31, kaynak: 'hc' }]; })`);
  const beklenen = await t.js(`const { vucutYagi } = await import('/js/calc.js'); return vucutYagi({ cinsiyet: 'e', boy: 181 }, { boyun: 42, karin: 112 }).toFixed(1).replace('.', ',')`);
  await t.js(`document.querySelector('.sayfa [data-olcu="bel"]').click(); return 1`); await yaz('[data-olcu="bel"] input', '112');
  assert.equal(await yuzde(), `%${beklenen}tahmini`);
  await bas('[data-kaydet]');
  assert.deepEqual(await al(`[s.olcum.map((q) => [q.t === b, q.bel ?? null, q.boyun ?? null]), s.saglikVeri.yagTarti]`), [[[false, 110, 42], [false, null, null], [true, 112, null]], [{ t: await al('b'), yuzde: 31, kaynak: 'hc' }]], 'yalnız değişen ölçü yazılır; tartının verisine dokunulmaz');
  await t.js(`[...document.querySelectorAll('.bildirim button')].find((q) => /Geri al/.test(q.textContent)).click(); return 1`);
  assert.equal(await al(`s.olcum.length`), 2);
  await ac('yag', `store.guncelle((s) => { s.profil.cinsiyet = 'k'; s.olcum = [{ t: dun, boyun: 34, bel: 80 }]; })`);
  assert.equal(await yuzde(), '?'); assert.match(await t.js(`return document.querySelector('.sayfa [data-eg-ozet]').textContent`), /^Kalça ölçünü gir/);
  assert.equal(await t.js(`return document.querySelector('.sayfa .secili').dataset.olcu`), 'kalca');
  await bas('[data-kaydet]'); assert.equal(await acik(), 1);
  await yaz('[data-olcu="kalca"] input', '104'); assert.match(await yuzde(), /^%2\d,\d|^%3\d,\d/);
  await ac('yag', `store.guncelle((s) => { s.profil.saglik = { ...s.profil.saglik, hamile: true }; })`);
  assert.equal(await yuzde(), '?'); assert.match(await t.js(`return document.querySelector('.sayfa [data-eg-ozet]').textContent`), /hesaplanmaz/);
  await t.js(`${S} store.guncelle((s) => { s.profil.saglik.hamile = false; s.profil.cinsiyet = 'e'; }); return 1`);
});

test('360 × 640 ve klavye açıkken (iPhone dahil) Kaydet görünür; taşma yok; sağlık seçiminde hepsi doluyken üç kutu', D, async () => {
  await t.boyut(360, 640, 1, true);
  for (const tur of ['kilo', 'adim', 'uyku', 'su', 'hareket', 'nabiz', 'tansiyon', 'yag']) {
    await ac(tur); await kutu('[data-kaydet]');
    const olc = () => t.js(`const s = document.querySelector('.sayfa'), k = s.querySelector('[data-kaydet]').getBoundingClientRect(), g = s.querySelector('.sayfa-govde'); return [Math.round(k.bottom), g.scrollWidth - g.clientWidth, [...s.querySelectorAll('button:not([hidden])')].filter((q) => { const r = q.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || r.height < 36); }).length]`);
    const [alt, yan, dis] = await olc();
    assert.ok(alt <= 640 && yan <= 0 && dis === 0, `${tur}: ${alt} ${yan} ${dis}`);
    await t.boyut(360, 340, 1, true); await bekle(120); // Android: klavye sayfayı küçültür
    assert.ok((await olc())[0] <= 340, `${tur}: klavye açıkken Kaydet`);
    await t.boyut(360, 640, 1, true); await bekle(120);
    // iPhone: sayfa küçülmez, görünen alan küçülür
    await t.js(`document.querySelector('.sayfa-arka').style.setProperty('--eg-klavye', '290px'); return 1`); await bekle(60);
    assert.ok((await olc())[0] <= 350 && (await kutu('.sayfa-bas'))[1] >= 0, `${tur}: iPhone klavyesi`);
  }
  await t.boyut(390, 844, 1, true); await t.git(`/?s=${++n}#/bugun`);
  await t.js(`${S} store.guncelle((s) => { s.saglikVeri = { uyku: [{ t: b, yatis: '23:00', kalkis: '07:00', saat: 8 }], nabiz: [{ t: b, deger: 60 }], tansiyon: [{ t: b, buyuk: 120, kucuk: 80 }]}; }); await (await import('/js/saglikEkran.js')).saglikSecAc(); return 1`); await bekle(300);
  assert.equal(await t.js(`return document.querySelectorAll('.sayfa [data-elle]').length`), 3);
  assert.deepEqual(t.hatalar, []);
});
