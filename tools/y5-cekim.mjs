#!/usr/bin/env node
// Y5 (1.15.0) onay görüntüleri: yemek ekle "Şablonlarım" çipi seçili, öğün menüsünde "Şablon olarak kaydet",
// 3. tekrarda "Bunu şablon yapalım mı?" bilgi kartı, "+" menüsünde "Hızlı ekle" çipleri ve 300 kcal ile açılan hızlı kalori.
// Profiller: tools/profiller.mjs 'yeni' ve 'demo'. 360 ve 412 px, Gece ve Gün.
//   node tools/y5-cekim.mjs [yer] → docs/tasarim/onay/1.15.0/y5/<yer>-<profil>-<genislik>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1.15.0', 'y5');
await mkdir(CIKTI, { recursive: true });

const bekleJs = 'await new Promise((r) => setTimeout(r, 600));';
// Bugünün dolu ilk öğünü (yoksa kahvaltıya iki kalem yazılır)
const DOLU_OGUN = `const { store, anahtar, gun } = await import('/js/store.js');
  let o = ['kahvalti', 'ogle', 'aksam', 'ara'].find((x) => (store.get().gunler[anahtar()]?.ogun?.[x] || []).length >= 2);
  if (!o) { o = 'kahvalti'; store.guncelle(() => { gun(anahtar()).ogun.kahvalti = [
    { id: 'y5a', fid: 'haslanmis-yumurta', ad: 'Haşlanmış yumurta', g: 100, por: '1 adet (orta)', mik: 2, k: 155, p: 13, c: 1, f: 11, l: 0, s: 124 },
    { id: 'y5b', fid: 'simit', ad: 'Simit', g: 110, por: '1 adet', mik: 1, k: 300, p: 9, c: 55, f: 6, l: 2, s: 400 }]; }); }`;
// 3. tekrar: bugünkü öğün dün ve önceki gün de aynı; şablonu yok, öneri ipucu açık
const TEKRAR = `${DOLU_OGUN}
  const { gunEkle } = await import('/js/store.js');
  store.guncelle((s) => {
    const l = s.gunler[anahtar()].ogun[o];
    for (const i of [1, 2]) gun(gunEkle(anahtar(), -i)).ogun[o] = l.map((x, j) => ({ ...x, id: 'y5t' + i + j }));
    const imza = (k) => k.map((x) => x.fid || x.ad).sort().join('|');
    s.sablonlar = (s.sablonlar || []).filter((t) => imza(t.kalemler) !== imza(l));
    // Yeni profil öğrenme haftasında: öğrenme satırı öneriden önce gelir; görüntü için satır kapatılmış sayılır
    s.ipucu = { ...(s.ipucu || {}), ogrenme: { kapandi: true } }; delete s.ipucu.sablonOner;
  });`;
const YERLER = [
  { id: 'yemek-ekle-sablon', rota: 'ogunler', ac: `(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'kahvalti' }); ${bekleJs}
      document.querySelector('.sayfa [data-sekme="sablon"]').click(); ${bekleJs}
      document.querySelector('.sayfa [data-sekmeler]').scrollIntoView({ block: 'start' });` },
  { id: 'ogun-menu', rota: 'ogunler', once: DOLU_OGUN, ac: `${DOLU_OGUN} document.querySelector('[data-menu="' + o + '"]').click();` },
  { id: 'sablon-oneri', rota: 'ogunler', once: TEKRAR, ac: `document.querySelector('[data-ipucu="sablonOner"]')?.scrollIntoView({ block: 'center' });` },
  { id: 'arti-hizli-ekle', rota: 'bugun', ac: `document.querySelector('[data-hizli-ekle]').click();` },
  { id: 'hizli-kalori-300', rota: 'bugun', ac: `document.querySelector('[data-hizli-ekle]').click(); ${bekleJs}
      document.querySelector('.sayfa [data-hazir-k="300"]').click();` },
];
const GENISLIK = [360, 412];
const YUKSEKLIK = { 360: 780, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut } = t;
let n = 0;
const eksik = [];
for (const tema of ['koyu', 'acik']) for (const profil of ['yeni', 'demo']) {
  for (const y of YERLER.filter((x) => !process.argv[2] || x.id === process.argv[2])) for (const g of GENISLIK) {
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?h=${++n}#/daha`); await bekle(400);
    await profilYukle(js, profil, tema);
    if (y.once) await js(y.once);
    await git(`/?c=${++n}#/${y.rota}`); await bekle(900);
    if (y.ac) { await js(y.ac); await bekle(800); }
    if (y.id === 'sablon-oneri' && !(await js(`return !!document.querySelector('[data-ipucu="sablonOner"]')`))) eksik.push(`${y.id} ${profil} ${g} ${tema}`);
    await writeFile(join(CIKTI, `${y.id}-${profil}-${g}-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
    console.log('✓', y.id, profil, g, tema);
  }
}
if (eksik.length) console.log('Öneri kartı çıkmadı:\n' + eksik.join('\n'));
if (t.hatalar.length) console.log('Konsol hataları:\n' + t.hatalar.join('\n'));
await t.kapat();
