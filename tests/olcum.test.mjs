// R6 Ölçüm (docs/tasarim/yeni/OLCUM.md, YENIDEN_TASARIM.md §4b): öğren adımları, 3B klipler, Türkçe tarih.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const kok = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const { ogrenMetni, OGREN, SAHIP, rehberYolu } = await import('../js/olcumIcerik.js');
const { rehberKlipHtml } = await import('../js/manken.js');
const { TUM_BOLGELER } = await import('../js/content.js');

test('uygulamada tarayıcının tarih kutusu yok (input type=date), tarihler Türkçe takvimle', () => {
  const dosyalar = [];
  const gez = (d) => { for (const f of readdirSync(join(kok, d), { withFileTypes: true })) { if (f.isDirectory()) gez(join(d, f.name)); else if (f.name.endsWith('.js')) dosyalar.push(join(d, f.name)); } };
  gez('js');
  for (const f of dosyalar) assert.ok(!/type=["']date["']/.test(readFileSync(join(kok, f), 'utf8')), `${f}: input type="date" kaldı`);
});

test('her bölgede her adım tek büyük cümle + bir küçük cümle', () => {
  assert.deepEqual(Object.keys(OGREN).sort(), TUM_BOLGELER.map((x) => x.id).sort(), 'her ölçünün kendi cümleleri var');
  for (const r of TUM_BOLGELER) assert.ok(SAHIP[r.id], `${r.id}: sonuç cümlesinin öznesi`);
  for (const r of TUM_BOLGELER) for (const cins of ['e', 'k']) {
    const m = ogrenMetni(r, cins);
    for (const k of ['bul', 'sar', 'oku', 'hata']) {
      assert.equal(m[k].length, 2, `${r.id} ${k}`);
      assert.ok(m[k][0].length <= 60, `${r.id} ${k}: büyük cümle uzun (${m[k][0].length})`);
      assert.ok(m[k][1].length <= 110, `${r.id} ${k}: küçük cümle uzun (${m[k][1].length})`);
      assert.ok(!/kadın|erkek/i.test(m[k].join(' ')), `${cins} ${r.id} ${k}: cümle karşı cinsten söz etmez, doğrudan kişiye söyler`);
    }
  }
});

test('klip: azaltılmış harekette kendiliğinden oynamaz, poster ve Oynat düğmesi görünür', () => {
  const az = rehberKlipHtml('e', 'bel', 'sar', { azalt: true });
  assert.ok(!/\bautoplay\b/.test(az) && /preload="none"/.test(az), 'azaltılmışta autoplay var');
  assert.match(az, /data-klip-oynat[^>]*aria-label="Klibi oynat"\s*>/, 'Oynat düğmesi gizli');
  const normal = rehberKlipHtml('k', 'kalca', 'oku', { azalt: false });
  for (const a of ['autoplay', 'muted', 'playsinline', 'loop']) assert.match(normal, new RegExp(`\\b${a}\\b`));
  for (const u of ['k-kalca-oku.webm', 'k-kalca-oku.mp4', 'poster="./medya/rehber/k-kalca-oku.webp"', 'data-klip-yedek="./medya/rehber/k-kalca-kart.webp"']) assert.ok(normal.includes(u), u);
});

test('ölçü rehberi: her ölçüde iki model, dört adım ve kutu resmi; dosyalar yerinde ve küçük', () => {
  for (const { id } of TUM_BOLGELER) for (const cins of ['e', 'k']) for (const adim of ['bul', 'sar', 'oku', 'hata']) for (const uz of ['webm', 'mp4', 'webp']) {
    const yol = join(kok, rehberYolu(cins, id, adim, uz));
    assert.ok(existsSync(yol), `${yol} yok`);
    assert.ok(statSync(yol).size <= (uz === 'webp' ? 60 : 320) * 1024, `${yol}: ${Math.round(statSync(yol).size / 1024)} KB`);
  }
  for (const { id } of TUM_BOLGELER) for (const cins of ['e', 'k']) assert.ok(existsSync(join(kok, rehberYolu(cins, id, 'kart', 'webp'))), `${cins}-${id}-kart`);
  assert.equal(readdirSync(join(kok, 'medya/rehber')).length, TUM_BOLGELER.length * 2 * 13, 'fazla ya da eksik dosya yok');
});
