// K8 metin diyeti (İnceleme 3 madde 4c): tek seferlik ipuçları ve (?) kartlarına taşınan açıklamalar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const { ipucuSec, ipucuKapat, ipucuAcik, IPUCU_GUN } = await import('../js/tur.js');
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

test('22 Aralık "hint istemiyorum": kendiliğinden çıkan balon, ipucu satırı ve ayarı yok; Mebran anlatır', () => {
  const kaynak = (d) => readdirSync(join(KOK, d)).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`);
  for (const f of [...kaynak('js'), ...kaynak('js/views')]) assert.ok(!/ipucuHtml|tur-balon|mb-ipucu|turKontrol/.test(oku(f)), f);
  assert.ok(!/\.tur-balon|\.mb-ipucu|\.ipucu-satir/.test(oku('css/app.css')));
  assert.ok(!/İpucu balonu/.test(oku('js/views/daha.js')));
  assert.match(oku('js/views/daha.js'), /kiloa:mebranTur/, 'isteyene ekranı Mebran gezdirir');
});

test('"Anlat" düğmesi: her konu kimliği listede, sorusu var; sayaçta düğme yok', async () => {
  const { KONULAR } = await import('../js/mebranGiris.js');
  const { anlatDugmesi, ANLATIM } = await import('../js/ui.js');
  assert.match(anlatDugmesi('trend', 'Trend'), /data-anlat="kilo" aria-expanded="false" aria-label="Trend: Mebran anlatsın"/, 'karta gelen anlatım');
  assert.match(anlatDugmesi('kompozisyon', 'Vücut'), /data-mebran-anlat="kompozisyon" aria-label="Vücut: Mebran anlatsın"/, 'karta özel anlatımı yok: sohbet');
  const { anlatVar } = await import('../js/mebraAnlat.js');
  for (const id of Object.values(ANLATIM)) assert.ok(anlatVar(id), 'anlatım konusu yok: ' + id);
  const kaynak = ['js', 'js/views'].flatMap((d) => readdirSync(join(KOK, d)).filter((f) => f.endsWith('.js')).map((f) => oku(`${d}/${f}`))).join('\n');
  const kullanilan = new Set([...kaynak.matchAll(/anlatDugmesi\('([a-z-]+)'/g)].map((m) => m[1]));
  assert.ok(kullanilan.size >= 9);
  for (const k of kullanilan) assert.ok(KONULAR[k]?.soru, 'konu yok: ' + k);
  assert.ok(!/anlatDugmesi/.test(oku('js/views/bugun.js')), 'kalori sayacına dokunulmaz');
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
