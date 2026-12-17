// R9b simge seti "Dolu kutu" (docs/tasarim/yeni/simgeler/SIMGELER.md): her kullanılan ad tanımlı, eski çizgi
// simgeler Daha, kurulum ve Bugün konu simgelerinde kalmadı, glifler 24×24 alanda, renkler degrade çifti.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const kok = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const { SIMGELER, SEKMELER, simgeKutusu, sekmeSimgesi, simgeGlif } = await import('../js/simgeler.js');
const oku = (f) => readFileSync(join(kok, f), 'utf8');
const jsDosyalari = () => {
  const l = [];
  const gez = (d) => { for (const f of readdirSync(join(kok, d), { withFileTypes: true })) { if (f.isDirectory()) gez(join(d, f.name)); else if (f.name.endsWith('.js')) l.push(join(d, f.name)); } };
  gez('js');
  return l;
};

test('simge: uygulamada geçen her simge adı simgeler.js\'te tanımlı', () => {
  const adlar = new Set();
  // js/mebraSorular.js ve js/mebraPlan.js'teki (kategoriEkle) kategori simgeleri rehberin kendi SIMGE tablosundan (js/mebraRehber.js) gelir, simgeler.js'ten değil
  for (const f of jsDosyalari().filter((x) => !/(mebraSorular|mebraPlan)\.js$/.test(x))) {
    const s = oku(f);
    for (const m of s.matchAll(/simge(?:Kutusu|Glif)\(\s*'([a-z]+)'/g)) adlar.add(m[1]);
    for (const m of s.matchAll(/\bsimge: '([a-z]+)'/g)) adlar.add(m[1]);
  }
  for (const m of oku('js/views/daha.js').matchAll(/satir\('[a-z]+', '([a-z]+)'/g)) adlar.add(m[1]);
  // Tablolardaki adlar (kurulum gün tipi, sağlık, boş durum)
  const kur = oku('js/views/kurulum.js');
  for (const m of kur.matchAll(/ikon: '([a-z]+)'/g)) adlar.add(m[1]);
  for (const m of kur.match(/SAGLIK_SIMGE = \{([^}]*)\}/)[1].matchAll(/'([a-z]+)'/g)) adlar.add(m[1]);
  for (const m of oku('js/ui.js').match(/BOS_SIMGE = \{([^}]*)\}/)[1].matchAll(/: '([a-z]+)'/g)) adlar.add(m[1]);
  assert.ok(adlar.size >= 30, `yalnızca ${adlar.size} ad bulundu`);
  for (const a of adlar) assert.ok(SIMGELER[a], `tanımsız simge: ${a}`);
});

test('simge: Daha, kurulum, hızlı ekle ve Bugün kutularında eski çizgi simge kalmadı', () => {
  const daha = oku('js/views/daha.js');
  assert.ok(!/ds-ikon|renk-(kalori|protein|su|adim|kilo|notr)/.test(daha), 'Daha: eski renkli çizgi kutu');
  for (const m of daha.matchAll(/satir\('([a-z]+)', '([a-z]+)'/g)) assert.ok(SIMGELER[m[2]], `Daha ${m[1]}: ${m[2]}`);
  const kur = oku('js/views/kurulum.js');
  assert.ok(!/SEKIL\[g\.ikon\]|SEKIL\.saat/.test(kur), 'kurulum: eski çizgi şekiller');
  assert.ok(!/kutu-bas">\$\{ikon\(/.test(oku('js/views/bugun.js')), 'Bugün kutu başlığında eski çizgi simge');
  assert.ok(!/ikon\(x\.ikon\)|hs-ikon/.test(oku('js/hizliEkle.js')), 'hızlı ekle: eski simge');
  const app = oku('js/app.js');
  assert.ok(/sekmeSimgesi\(id, id === rota\)/.test(app) && !/ikon\(r\.ikon\)/.test(app), 'alt gezinme sekme simgesi kullanmıyor');
});

test('simge: glifler 24×24 alanda, iki renkli degrade; kutu ve sekme çıktısı', () => {
  for (const [ad, s] of Object.entries(SIMGELER)) {
    assert.match(s.r1, /^#[0-9A-F]{6}$/i, `${ad} r1`); assert.match(s.r2, /^#[0-9A-F]{6}$/i, `${ad} r2`);
    assert.notEqual(s.r1.toLowerCase(), s.r2.toLowerCase(), `${ad}: degrade tek renk`);
    assert.ok(s.govde || s.cizgi, `${ad}: boş glif`);
    const sayilar = `${s.govde || ''}${s.detay || ''}${s.cizgi || ''}`.replace(/transform="[^"]*"|stroke-dasharray="[^"]*"|opacity="[^"]*"|stroke-width="[^"]*"/g, '').match(/-?\d+(\.\d+)?/g) || [];
    for (const n of sayilar) assert.ok(+n >= -25 && +n <= 25, `${ad}: ${n} 24×24 dışında`);
    const k = simgeKutusu(ad, 42);
    assert.match(k, /viewBox="0 0 42 42"/); assert.match(k, /class="sk-zemin"/); assert.match(k, /feGaussianBlur/);
    assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(k), `${ad}: emoji`);
    assert.match(simgeGlif(ad), /viewBox="0 0 24 24"/);
  }
  // Her kutu kendi degrade kimliğiyle (aynı sayfada çakışmasın)
  const a = simgeKutusu('su'), b = simgeKutusu('su');
  assert.notEqual(a.match(/id="(sk\d+)g"/)[1], b.match(/id="(sk\d+)g"/)[1]);
  for (const s of ['bugun', 'ogunler', 'ilerleme', 'vucut', 'daha']) {
    assert.ok(SEKMELER[s], s);
    assert.match(sekmeSimgesi(s, false), /stroke-width="1.75"/);
    assert.match(sekmeSimgesi(s, true), /class="sekme-simge secili"/);
    assert.notEqual(SEKMELER[s].cizgi, SEKMELER[s].dolu, `${s}: seçili ve seçisiz aynı`);
  }
  assert.equal(simgeKutusu('yok-boyle-bir-simge'), '');
});

test('simge: araç simgeleri (arama, barkod tarama, temizle) 24×24 ince çizgi; yemek ekle onları kullanır', async () => {
  const { ARACLAR, aracSimgesi } = await import('../js/simgeler.js');
  for (const ad of ['ara', 'barkodTara', 'temizle']) {
    assert.ok(ARACLAR[ad], ad);
    for (const n of ARACLAR[ad].replace(/stroke-width="[^"]*"/g, '').match(/-?\d+(\.\d+)?/g)) assert.ok(+n >= -25 && +n <= 25, `${ad}: ${n}`);
    const s = aracSimgesi(ad);
    assert.match(s, /viewBox="0 0 24 24"/); assert.match(s, /stroke-width="1.75"/); assert.match(s, /aria-hidden="true"/);
  }
  // Barkod: dört köşe çerçevesi ve çizgiler
  assert.equal((ARACLAR.barkodTara.match(/a2 2 0 0 1/g) || []).length, 4);
  assert.equal(aracSimgesi('yok'), '');
  const ys = oku('js/yemekSec.js');
  assert.match(ys, /aracSimgesi\('ara'\)/); assert.match(ys, /aracSimgesi\('barkodTara'/); assert.match(ys, /aria-label="Barkod tara"/);
});
