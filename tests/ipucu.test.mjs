// K8 metin diyeti (İnceleme 3 madde 4c): tek seferlik ipuçları ve (?) kartlarına taşınan açıklamalar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const { ipucuSec, ipucuKapat, ipucuAcik, ipucuHtml, IPUCU_GUN } = await import('../js/tur.js');
const { SOZLUK } = await import('../js/content.js');
const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const oku = (p) => readFileSync(join(KOK, p), 'utf8');

test('ipucu: adaylardan ilk açık olan seçilir, ekran başına tek ipucu; kapatılınca bir daha çıkmaz', () => {
  store.sifirla();
  assert.equal(ipucuSec([false, 'ogrenme', 'sayac']), 'ogrenme');
  assert.equal(store.get().ipucu.ogrenme.ilk, anahtar(), 'ilk görülme tarihi saklanır');
  ipucuKapat('ogrenme');
  assert.equal(ipucuAcik('ogrenme'), false);
  assert.equal(ipucuSec(['ogrenme', 'sayac']), 'sayac', 'kapatılan atlanır, sıradaki gelir');
  ipucuKapat('sayac');
  assert.equal(ipucuSec(['ogrenme', 'sayac']), null);
});

test(`ipucu: kapatılmasa da ${IPUCU_GUN} gün sonra kendiliğinden emekli olur; yedekte (store) saklanır`, () => {
  store.sifirla();
  store.guncelle((s) => { s.ipucu = { tamamla: { ilk: gunEkle(anahtar(), -IPUCU_GUN) } }; });
  assert.equal(ipucuSec(['tamamla']), null);
  store.guncelle((s) => { s.ipucu = { tamamla: { ilk: gunEkle(anahtar(), -(IPUCU_GUN - 1)) } }; });
  assert.equal(ipucuSec(['tamamla']), 'tamamla');
  assert.ok(JSON.parse(store.disaAktar()).veri.ipucu.tamamla, 'ipucu durumu yedeğe girer');
});

test('ipucu satırı: data-ipucu, kapat düğmesi aria-label ve ≤ 60 karakter metin', () => {
  const h = ipucuHtml('x', 'Deneme');
  assert.match(h, /data-ipucu="x"/);
  assert.match(h, /data-ipucu-kapat="x" aria-label="İpucunu kapat"/);
  const metinler = [...['js/views/bugun.js', 'js/views/ogunler.js'].flatMap((f) => [...oku(f).matchAll(/ipucuHtml\('[a-z]+', '([^']+)'/g)].map((m) => m[1]))];
  // Sıra 10: öğrenme haftası notu sabit (tur.js OGRENME_NOTU, "Neden?" bağlantılı); görünen metni sayılır
  const og = /export const OGRENME_NOTU = '(.+)';/.exec(oku('js/tur.js'))?.[1];
  assert.ok(og, 'OGRENME_NOTU yok');
  metinler.push(og.replace(/<[^>]+>/g, ''));
  // Bugün ve Öğünler'deki iki "ogrenme" satırı artık tek sabit; 119/bugun: Bugün'de ipucu satırı kalmadı (sayaç ipucu da)
  assert.ok(metinler.length >= 1, 'ipucu metni bulunamadı');
  assert.ok(!/ipucuHtml\(/.test(oku('js/views/bugun.js')), '119/bugun: Bugün ipucu satırı çizmez');
  for (const m of metinler) assert.ok(m.length <= 60, `ipucu ${m.length} karakter: ${m}`);
});

test('K8: kaldırılan açıklamalar ekranda yok, bilgi (?) kartında yaşıyor', () => {
  const ilerleme = oku('js/views/ilerleme.js'), bugun = oku('js/views/bugun.js'), ogunler = oku('js/views/ogunler.js'), vucut = oku('js/views/vucut.js');
  for (const [kaynak, metin] of [[ilerleme, 'Sol taraf açık, sağ taraf fazla'], [ilerleme, 'Bugün ekranındaki çay ve ekmek'], [ilerleme, 'Adım hedefin son haftanın'],
    [bugun, 'Günün toplamına eklendi'], [ogunler, 'Türk mutfağından'], [ogunler, 'protein ve lif oranı'], [vucut, 'ABD Donanması formülü']]) {
    assert.ok(!kaynak.includes(metin), 'ekranda kaldı: ' + metin);
  }
  for (const id of ['yolculuk', 'denge', 'seker', 'adimhedef', 'vucutyagi', 'foto', 'kuvvet', 'tibbi']) assert.ok(SOZLUK[id]?.metin, '(?) terimi yok: ' + id);
  assert.match(SOZLUK.denge.metin, /sol tarafı açık/);
  assert.match(SOZLUK.seker.metin, /25 g/);
  assert.match(SOZLUK.vucutyagi.metin, /±3–4 puan/);
  assert.match(SOZLUK.tibbi.metin, /tanı koymaz/);
  assert.match(ogunler, /\$\{menuListesi\(\{ tarih \}\)\.length\} menü, \$\{kayit \? 'harcamana göre' : 'hedefine göre'\}/);
});

test('öğrenme haftası notu durum bilgisidir: gün sınırıyla emekli olmaz, × ile kapanır', () => {
  store.guncelle((s) => { s.ipucu = { ogrenme: { ilk: gunEkle(anahtar(), -(IPUCU_GUN + 3)) } }; });
  assert.equal(ipucuAcik('ogrenme'), true);
  ipucuKapat('ogrenme');
  assert.equal(ipucuAcik('ogrenme'), false);
});
