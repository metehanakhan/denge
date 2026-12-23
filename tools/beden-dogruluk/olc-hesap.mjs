#!/usr/bin/env node
// Beden hesabının doğruluğu, kadın ve erkek yan yana (docs/beden/DOGRULUK.md). Uygulamanın kendi hesabı (js/bedenHesap.js) çağrılır.
//   node tools/beden-dogruluk/olc-hesap.mjs <veri klasörü>
// Veri depoda değildir (lisans); kaynak ve hazırlama: docs/beden/DOGRULUK.md. Beklenen dosyalar: fat.json (erkek, 250 sivil),
// kadin/ansur1_k.csv ve kadin/bdims_k.csv.
// Doğru beden: kişinin gerçek ölçüsüyle resmî tablodan okunan beden. Mezura payı 1,2 cm, giyilen kıyafet payı 2,5 cm.
import fs from 'node:fs';
import { join } from 'node:path';
import { TABLOLAR } from '../../js/beden-tablolari.js';
import { bedenOner } from '../../js/beden.js';
import { vucutCikar } from '../../js/bedenHesap.js';
const V = process.argv[2];
if (!V) { console.log('Veri klasörü ver.'); process.exit(2); }
const csv = (f) => { const [h, ...l] = fs.readFileSync(join(V, f), 'utf8').trim().split('\n').map((x) => x.split(',').map((y) => y.trim())); return l.map((r) => Object.fromEntries(h.map((k, i) => [k, +r[i]]))); };
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; const nor = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.2832 * rnd());
const ad = (r) => (r.durum === 'yok' ? (r.yon === 'buyuk' ? 99 : -1) : r.i);
const sec = (l, n) => { const a = l.length / n; return a <= 1 ? l : Array.from({ length: n }, (_, i) => l[Math.floor(i * a)]); };
const f = JSON.parse(fs.readFileSync(join(V, 'fat.json')));
const KUME = {
  'Erkek (250 sivil)': { cins: 'e', turler: ['ust', 'gomlek', 'dis', 'pantolon', 'jean'], bel: 'pantolonBel', kisi: f.kg.map((kg, i) => ({ boy: f.boy[i], kilo: kg, yas: f.yas[i], g: { gogus: f.gogus.gercek[i], karin: f.karin.gercek[i], pantolonBel: f.karin.gercek[i], kalca: f.kalca.gercek[i], boyun: f.boyun.gercek[i] } })) },
  'Kadın (ANSUR I)': { cins: 'k', turler: ['ust', 'elbise', 'gomlek', 'dis', 'pantolon', 'jean'], bel: 'bel', kisi: sec(csv('kadin/ansur1_k.csv'), 400).map((r) => ({ boy: r.boy, kilo: r.kilo, yas: r.yas, g: { gogus: r.bust, bel: r.bel_dogal, karin: r.gobek, kalca: r.kalca } })) },
  'Kadın (260 sivil)': { cins: 'k', turler: ['pantolon', 'jean'], bel: 'bel', kisi: csv('kadin/bdims_k.csv').map((r) => ({ boy: r.boy, kilo: r.kilo, yas: r.yas, g: { bel: r.bel_ince, karin: r.gobek, kalca: r.kalca } })) },
};
const olc = (g, l) => Object.fromEntries(l.filter((m) => g[m] != null).map((m) => [m, Math.round((g[m] + nor() * 1.2) * 2) / 2]));
for (const [isim, K] of Object.entries(KUME)) for (const tur of K.turler) {
  const L = TABLOLAR.filter((t) => t.cins === K.cins && t.tur === tur && t.dogrulandi && !t.standart);
  if (L.length < 2) { console.log(isim, tur, 'resmî tablo az, ölçülmedi'); continue; }
  const S = {};
  for (const p of K.kisi) {
    const k = { cinsiyet: K.cins, boy: p.boy, kilo: p.kilo, yas: p.yas };
    const A = L[Math.floor(rnd() * L.length)];
    const giy = bedenOner(A, Object.fromEntries(Object.entries(p.g).map(([m, v]) => [m, v + nor() * 2.5])));
    const ust = ['ust', 'gomlek', 'dis', 'elbise'].includes(tur);
    const M = {
      'yalnız boy ve kilo': k,
      ...(giy.beden ? { 'giydiği beden de': { ...k, giyilen: [{ marka: A.marka, tur, beden: giy.beden, his: 'tam', kilo: p.kilo }] } } : {}),
      [ust ? 'yalnız bel ölçülü' : 'yalnız kalça ölçülü']: { ...k, olcu: olc(p.g, [ust ? K.bel : 'kalca']) },
      'ölçüleri girilmiş': { ...k, olcu: olc(p.g, ['gogus', 'bel', 'karin', 'pantolonBel', 'kalca', 'boyun']) },
    };
    const T = L.filter((t) => t !== A).map((t) => [t, ad(bedenOner(t, { ...p.g, boy: p.boy }))]).filter(([, a]) => a !== -1 && a !== 99);
    for (const [m, g] of Object.entries(M)) { const v = vucutCikar(g).olcu; const s = S[m] ??= { n: 0, t: 0, b: 0 }; for (const [t, a] of T) { const x = ad(bedenOner(t, v)); s.n++; s.t += x === a; s.b += Math.abs(x - a) <= 1; } }
  }
  for (const [m, s] of Object.entries(S)) console.log(`${isim} | ${tur} | ${m.padEnd(20)} | tam %${Math.round((100 * s.t) / s.n)} | en çok bir beden fark %${Math.round((100 * s.b) / s.n)}`);
}
