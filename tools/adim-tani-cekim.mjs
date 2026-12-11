#!/usr/bin/env node
// 118/adim onay görüntüleri: Daha › Health Connect › "Adım tanılama" (sahte Health eklentisiyle APK durumları ve web) ve
// Bugün'deki adım kartının "Elle girdin · Health Connect N · Onu kullan" hâli. 412 px, Gece ve Gün.
//   node tools/adim-tani-cekim.mjs   → docs/tasarim/onay/1.18/adim/<yer>-412-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(import.meta.dirname, '..', 'docs', 'tasarim', 'onay', '1.18', 'adim');
await mkdir(CIKTI, { recursive: true });

// Sahte eklenti (sayfada): kayıtlar bugün saat → { kaynak: adım }; toplamada her saatte çok olan kaynak sayılır
const EKLENTI = (ayar) => `
  const ayar = ${JSON.stringify(ayar)};
  const sabah = new Date(); sabah.setHours(0, 0, 0, 0);
  const H = Math.max(1, new Date().getHours());
  const kayitlar = [];
  for (const [kaynak, toplam] of Object.entries(ayar.kaynaklar || {})) for (let h = 0; h < H; h++) kayitlar.push({ zaman: sabah.getTime() + h * 3600000 + 600000, adim: Math.round(toplam / H), kaynak });
  const Health = {
    getPluginVersion: async () => ({ version: '8.14.1' }),
    isAvailable: async () => (ayar.hazir === false ? { available: false, reason: 'Health Connect needs an update.' } : { available: true }),
    checkAuthorization: async ({ read = [] }) => ({ readAuthorized: read.filter((t) => (ayar.izin || read).includes(t)), readDenied: read.filter((t) => !(ayar.izin || read).includes(t)), historyAccessAvailable: true, historyAccessAuthorized: true }),
    requestAuthorization: async (o) => Health.checkAuthorization(o),
    queryAggregated: async ({ startDate, endDate, bucket }) => {
      const dilim = bucket === 'hour' ? 3600000 : 86400000, bitis = new Date(endDate).getTime(), samples = [];
      for (let a = new Date(startDate).getTime(); a < bitis; a += dilim) {
        const b = Math.min(a + dilim, bitis), k = {};
        for (const x of kayitlar) if (x.zaman >= a && x.zaman < b) k[x.kaynak] = (k[x.kaynak] || 0) + x.adim;
        const value = Math.max(0, ...Object.values(k));
        if (value > 0) samples.push({ startDate: new Date(a).toISOString(), endDate: new Date(b).toISOString(), value });
      }
      return { samples };
    },
    readSamples: async ({ dataType }) => ({ samples: dataType === 'steps' ? kayitlar.map((x) => ({ startDate: new Date(x.zaman).toISOString(), value: x.adim, sourceName: x.kaynak, sourceId: x.kaynak })) : [] }),
    queryWorkouts: async () => ({ workouts: [] }), saveSample: async () => ({}),
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { Health } };
  const { store, anahtar } = await import('/js/store.js');
  store.guncelle((s) => { s.hc = { ...(s.hc || {}), bagli: true, izin: ['steps', 'weight'] }; ${ayar.once || ''} });
  if (ayar.esitle) await (await import('/js/saglikbag.js')).hcSenkron();`;

const TANI = `(await import('/js/hcEkran.js')).hcAc({ adimTani: true }); await new Promise((r) => setTimeout(r, 1500));
  document.querySelector('.sayfa .adim-tani')?.scrollIntoView({ block: 'start' });`;
// Demo verisinde bugünün adımı elle girilmiş sayılır; "yolunda" durumu için bugün boşaltılır (Health Connect doldurur)
const BUGUN_BOS = `const g = s.gunler[anahtar()]; if (g) { g.adim = 0; delete g.adimKaynak; delete g.adimHc; }`;
const YERLER = [
  { id: 'tani-yolunda', ac: EKLENTI({ kaynaklar: { 'com.huawei.health': 6200, 'com.google.android.apps.fitness': 5900 }, esitle: true, once: BUGUN_BOS }) + TANI },
  { id: 'tani-izin-yok', ac: EKLENTI({ kaynaklar: { 'com.huawei.health': 6200 }, izin: ['weight'] }) + TANI },
  { id: 'tani-kayit-yok', ac: EKLENTI({ kaynaklar: {}, esitle: true, once: BUGUN_BOS }) + TANI },
  { id: 'tani-web', ac: TANI },
  { id: 'kart-onu-kullan', rota: 'bugun', ac: EKLENTI({ kaynaklar: { 'com.huawei.health': 7400 }, esitle: true, once: `const g = (s.gunler[anahtar()] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [] }); g.adim = 3000; delete g.adimKaynak; delete g.adimHc;` })
    + `; await new Promise((r) => setTimeout(r, 600)); document.querySelector('[data-adim-kutu]')?.scrollIntoView({ block: 'center' });` },
];

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut } = t;
let n = 0;
for (const tema of ['koyu', 'acik']) for (const y of YERLER.filter((x) => !process.argv[2] || process.argv[2].split(',').includes(x.id))) {
  await boyut(412, 915, 2, true);
  await git(`/?h=${++n}#/daha`); await bekle(400);
  await js(`delete window.Capacitor`);
  await profilYukle(js, 'demo', tema);
  await git(`/?c=${++n}#/${y.rota || 'daha'}`); await bekle(900);
  await js(y.ac); await bekle(900);
  const ad = join(CIKTI, `${y.id}-412-${tema === 'koyu' ? 'gece' : 'gun'}.png`);
  await writeFile(ad, await t.goruntu());
  console.log('✓', ad);
  await js(`for (const s of document.querySelectorAll('.sayfa [data-kapat]')) s.click(); delete window.Capacitor;`);
}
await t.kapat();
