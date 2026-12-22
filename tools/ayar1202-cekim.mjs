#!/usr/bin/env node
// 1202/ayar onay görüntüleri: eşitleme uyarısı (Y8a), hız kartları (Y-14), Health Connect satırları (Y-12), Ramazan (Y-13),
// esnek hafta sonu (Y8b). Sahte Health eklentisi; demo profili (yapay veri).
//   node tools/ayar1202-cekim.mjs [id,id…]   → docs/tasarim/onay/1202-ayar/<ekran>-<412|360>-<koyu|acik>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-ayar');
await mkdir(CIKTI, { recursive: true });
const uyu = (ms) => `await new Promise((r) => setTimeout(r, ${ms}));`;
// Bağlı Health Connect; saat: son eşitleme kaç saat önce (bugünün adımı Health Connect'ten)
const HC = (saat) => `window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { Health: { getPluginVersion: async () => ({ version: '8.14.1' }) } } };
  const { store, anahtar } = await import('/js/store.js');
  store.guncelle((s) => { const g = s.gunler[anahtar()]; g.adimKaynak = 'hc'; delete g.adimHc; s.profil.saat = 'huawei';
    const n = { sayi: 7, kaynaklar: ['Huawei Health'], son: new Date().toISOString() };
    s.hc = { bagli: true, sonSenk: new Date(Date.now() - ${saat} * 3600000).toISOString(), gecmisIzin: true, gecmisAlindi: true,
      izin: ['steps', 'weight', 'workouts', 'sleep', 'restingHeartRate', 'heartRateVariability', 'oxygenSaturation', 'bodyFat'], izinYaz: ['weight', 'dietaryWater', 'dietaryEnergyConsumed', 'dietaryProtein'],
      oku: { spo2: false }, tani: { adim: n, kilo: n, egzersiz: n, uyku: n, nabiz: n, hrv: n, yag: n, tansiyon: { izinYok: true } } }; });`;
const PROFIL = (sonra) => `document.querySelector('[data-e="profil"]').click(); ${uyu(700)} ${sonra}`;
const YERLER = [
  { id: 'bugun-esitleme', rota: 'bugun', ac: HC(31) + uyu(500), hedef: '[data-adim-kutu]', cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'kurulum-hiz', kurulum: {}, cek: [[360, 'koyu']] },
  { id: 'kurulum-hiz-ilac', kurulum: { saglik: ['insulin'] }, cek: [[412, 'acik']] },
  { id: 'profil-hiz', rota: 'daha', ac: PROFIL(''), hedef: '.sayfa [data-hiz-sec]', cek: [[360, 'acik']] },
  { id: 'health-connect', rota: 'daha', ac: HC(3) + `(await import('/js/hcEkran.js')).hcAc(); ${uyu(700)}`, hedef: '.sayfa .hc-tur', blok: 'start', cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'health-connect-oncelik', rota: 'daha', ac: HC(3) + `(await import('/js/hcEkran.js')).hcAc(); ${uyu(700)} document.querySelector('[data-hc-bilgi="oncelik"]').click();`, cek: [[412, 'koyu']] },
  { id: 'ramazan', rota: 'daha', ac: `(await import('/js/modEkran.js')).modlarAc();`, hedef: '.sayfa .rz-satir', cek: [[360, 'acik']] },
  { id: 'ramazan-kart', rota: 'daha', ac: `const h = await (await import('/js/hikaye.js')).hikayeAcId('ramazan-modu'); h.goster(1);`, cek: [[412, 'koyu']] },
  { id: 'esnek-ayar', rota: 'daha', ac: PROFIL(`document.querySelector('.sayfa [data-hiz="0.5"]').click(); document.querySelector('.sayfa [data-esnek="150"]').click();`), hedef: '.sayfa [data-esnek-alan]', cek: [[360, 'koyu']] },
  { id: 'esnek-bugun', rota: 'bugun', ac: `const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.hiz = 0.5; s.profil.uyarlanabilir = false; s.profil.esnek = [{ kcal: 100, bas: '2026-01-05' }]; });`, cek: [[412, 'acik']] },
];
const YUKSEKLIK = { 360: 780, 412: 915 };
const secili = process.argv[2]?.split(',');

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut } = t;
let n = 0;
for (const y of YERLER.filter((x) => !secili || secili.includes(x.id))) for (const [g, tema] of y.cek) {
  const dosya = join(CIKTI, `${y.id}-${g}-${tema}.png`);
  await boyut(g, YUKSEKLIK[g], 2, true);
  if (y.kurulum) {
    await git(`/?h=${++n}#/`); await bekle(400);
    await js(`const { store } = await import('/js/store.js'); localStorage.removeItem('denge.kurulum'); store.sifirla(); store.guncelle((s) => { s.profil.tema = '${tema}'; });`);
    await git(`/?c=${++n}#/`);
    await kurulumuGec({ js, bekle }, { ...y.kurulum, once: { hiz: async () => { await bekle(900); await writeFile(dosya, await t.goruntu()); } }, dur: 'hiz' });
  } else {
    await git(`/?h=${++n}#/daha`); await bekle(400);
    await profilYukle(js, 'demo', tema);
    await git(`/?c=${++n}#/${y.rota}`); await bekle(900);
    if (y.ac) { await js(y.ac); await bekle(900); }
    if (y.hedef) { await js(`document.querySelector(${JSON.stringify(y.hedef)})?.scrollIntoView({ block: '${y.blok || 'center'}' });`); await bekle(400); }
    await writeFile(dosya, await t.goruntu());
  }
  console.log('✓', y.id, g, tema);
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + [...new Set(t.hatalar)].join('\n'));
await t.kapat();
