#!/usr/bin/env node
// 1.15.0 Y-05–Y-08 onay görüntüleri: haftalık özet koç kartları; nabız, tansiyon, uyku, tahlil ve form alt sayfaları
// (veri yok ve demo); "Ekle" alt sayfaları; "Nasıl ölçülür?" kart pencereleri; İlerleme'deki ara öğün koç kartı.
// Profiller: tools/profiller.mjs 'yeni' ve 'demo'; tansiyon durumları için 'tansiyon-yuksek' ve 'tansiyon-acil'. 360 ve 412 px, Gece ve Gün.
//   node tools/saglik-cekim.mjs [yer]   → docs/tasarim/onay/1.15.0/saglik/<yer>-<profil>-<genislik>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(import.meta.dirname, '..', 'docs', 'tasarim', 'onay', '1.15.0', 'saglik');
await mkdir(CIKTI, { recursive: true });

const SG = (tur) => `(await import('/js/saglikEkran.js')).saglikAc('${tur}')`;
const EKLE = `document.querySelector('.sayfa [data-saglik-ekle]').click()`;
const NASIL = `document.querySelector('.sayfa [data-hikaye^="saglik-"]').click()`;
// Haftanın özeti, "Protein geride" durumu: bu haftanın biten günlerinde protein yarıya indirilir (yalnız görüntü)
const PROTEIN = `const { store, anahtar, gunEkle } = await import('/js/store.js');
  store.guncelle((s) => { for (let i = 0; i < 7; i++) { const g = s.gunler[gunEkle(anahtar(), -i)]; for (const l of Object.values(g?.ogun || {})) for (const k of l) k.p = Math.round((k.p || 0) * 0.55); } });`;
const YERLER = [
  { id: 'ozet', ac: `(await import('/js/program.js')).haftaOzetiAc(undefined, { isaretle: false })`, kaydir: '.ozet-notlar' },
  { id: 'ozet-protein', profil: ['demo'], once: PROTEIN, ac: `(await import('/js/program.js')).haftaOzetiAc(undefined, { isaretle: false })`, kaydir: '.ozet-notlar' },
  { id: 'ilerleme-icgoru', profil: ['demo'], rota: 'ilerleme', ac: `document.querySelector('[data-icgoru]')?.scrollIntoView({ block: 'center' })` },
  { id: 'nabiz', ac: SG('nabiz') },
  { id: 'tansiyon', profil: ['yeni', 'demo', 'tansiyon-yuksek', 'tansiyon-acil'], ac: SG('tansiyon') },
  // K3: 1. evre ve acil (≥ 180/110) durumları, Ölçüm > Sağlık kartlarıyla (geçici profiller, tools/profiller.mjs)
  { id: 'olcum-saglik', profil: ['tansiyon-yuksek', 'tansiyon-acil'], ac: `document.querySelector('.g-durumlar')?.scrollIntoView({ block: 'center' })` },
  { id: 'uyku', ac: SG('uyku') },
  { id: 'tahlil', ac: SG('tahlil') },
  { id: 'form', ac: SG('form') },
  { id: 'tansiyon-ekle', ac: `${SG('tansiyon')}; await new Promise((r) => setTimeout(r, 600)); ${EKLE}` },
  { id: 'tahlil-ekle', ac: `${SG('tahlil')}; await new Promise((r) => setTimeout(r, 600)); ${EKLE}; await new Promise((r) => setTimeout(r, 600));
      const yaz = (k, v) => { const g = [...document.querySelectorAll('.sayfa [data-th="' + k + '"]')].at(-1); g.value = v; g.dispatchEvent(new Event('input', { bubbles: true })); };
      yaz('aclikSeker', '112'); yaz('ldl', '96'); yaz('hdl', '38');` },
  { id: 'nasil-tansiyon', profil: ['demo'], ac: `${SG('tansiyon')}; await new Promise((r) => setTimeout(r, 600)); ${NASIL}`, hikaye: [0, 1, 2] },
  { id: 'nasil-form', profil: ['demo'], ac: `${SG('form')}; await new Promise((r) => setTimeout(r, 600)); ${NASIL}`, hikaye: [0, 1, 2] },
];
const GENISLIK = [360, 412];
const YUKSEKLIK = { 360: 780, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut } = t;
let n = 0;
for (const tema of ['koyu', 'acik']) for (const profil of ['yeni', 'demo', 'tansiyon-yuksek', 'tansiyon-acil']) {
  for (const y of YERLER.filter((x) => (!process.argv[2] || x.id === process.argv[2]) && (x.profil || ['yeni', 'demo']).includes(profil))) for (const g of GENISLIK) {
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?h=${++n}#/daha`); await bekle(400);
    await profilYukle(js, profil, tema);
    if (y.once) await js(y.once);
    await git(`/?c=${++n}#/${y.rota || 'vucut'}`); await bekle(900);
    await js(y.ac); await bekle(900);
    if (y.kaydir) await js(`document.querySelector('.sayfa ${y.kaydir}')?.scrollIntoView({ block: 'start' })`);
    const ad = (ek = '') => join(CIKTI, `${y.id}${ek}-${profil}-${g}-${tema === 'koyu' ? 'gece' : 'gun'}.png`);
    if (y.hikaye) {
      // Kart pencere: her kart ayrı görüntü (otomatik ilerleme beklenmeden)
      for (const i of y.hikaye) {
        if (i) await js(`document.querySelector('.hikaye [data-hk-ileri]').click()`);
        await bekle(500);
        await writeFile(ad(`-${i + 1}`), await t.goruntu());
      }
    } else await writeFile(ad(), await t.goruntu());
    console.log('✓', y.id, profil, g, tema);
  }
}
if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 5));
await t.kapat();
