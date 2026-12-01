// Demo veri üreticisi (js/demo.js): tasarım incelemesinin dayandığı veri gerçekçi ve tutarlı mı?
import test from 'node:test';
import assert from 'node:assert/strict';
import { demoVeri, ilkGunVeri } from '../js/demo.js';
import { FOODS } from '../js/foods.js';

const BUGUN = new Date(2026, 10, 30);

test('demo: 45 gün, 120 → ~114 kg, 3 ölçü günü, antrenman ve sağlık kayıtları', () => {
  const v = demoVeri({ bugun: BUGUN });
  const gunler = Object.keys(v.gunler).sort();
  assert.equal(gunler.length, 45);
  assert.equal(gunler.at(-1), '2026-11-30');
  assert.equal(v.tarti[0].kg, 120);
  assert.ok(v.tarti.at(-1).kg > 112.5 && v.tarti.at(-1).kg < 115.5, 'son tartı ~114: ' + v.tarti.at(-1).kg);
  assert.deepEqual(v.tarti.map((x) => x.t), [...v.tarti.map((x) => x.t)].sort(), 'tartılar sıralı');
  assert.equal(v.olcum.length, 3);
  assert.ok(v.olcum[0].bel - v.olcum[2].bel >= 5, 'bel en az 5 cm inmeli (rozet tutarlılığı)');
  assert.ok(v.antrenman.gecmis.length >= 6);
  assert.ok(v.saglikVeri.tansiyon.length >= 5);
  assert.equal(v.profil.kurulum, true);
  assert.equal(v.program.baslangic, gunler[0]);
});

test('demo: öğün kalemleri tabloda var ve değerleri tutarlı; günlük ortalama 1.700–2.400 kcal', () => {
  const v = demoVeri({ bugun: BUGUN });
  const toplamlar = [];
  for (const [a, g] of Object.entries(v.gunler)) {
    let k = 0;
    for (const liste of Object.values(g.ogun)) for (const x of liste) {
      const b = FOODS.find((f) => f.id === x.fid);
      assert.ok(b, 'bilinmeyen besin: ' + x.fid);
      assert.equal(x.k, Math.round((b.k * x.g) / 100));
      k += x.k;
    }
    if (a !== '2026-11-30') toplamlar.push(k);
  }
  const ort = toplamlar.reduce((a, b) => a + b) / toplamlar.length;
  assert.ok(ort > 1700 && ort < 2400, 'ortalama ' + ort);
});

test('demo: aynı tohum aynı veriyi verir; ilk gün durumu yalnızca tek tartı içerir', () => {
  assert.deepEqual(demoVeri({ bugun: BUGUN }), demoVeri({ bugun: BUGUN }));
  const i = ilkGunVeri({ bugun: BUGUN });
  assert.deepEqual(i.tarti, [{ t: '2026-11-30', kg: 120 }]);
  assert.deepEqual(i.gunler, {});
  assert.equal(i.profil.baslangicTarih, '2026-11-30');
});
