#!/usr/bin/env node
// Y4 (1.15.0) onay görüntüleri: Bugün'de "Koçun seni tanısın" görev kartı, soru alt sayfaları, protein çubuğu altındaki
// kademe satırı ve Ayarlar'daki "Tam hedefle başla". Profil: tools/profiller.mjs 'yeni' (yeni kullanıcı), üstüne bu
// sürümle kurulmuş gibi: 3. gün, deneyim ve neden cevaplı (bugün sıradaki soru akıllı saat), kademeli protein 1. hafta.
//   node tools/y4-cekim.mjs → docs/tasarim/onay/1.15.0/y4/<yer>-<genislik>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1.15.0', 'y4');
await mkdir(CIKTI, { recursive: true });

const YENI_KURULUM = `const { store, anahtar, gunEkle } = await import('/js/store.js');
  store.guncelle((s) => { const b = gunEkle(anahtar(), -2); s.program = { ...s.program, aktif: true, baslangic: b };
    s.profil.baslangicTarih = b; s.profil.tanis = { deneyim: b, neden: gunEkle(b, 1) }; s.profil.deneyim = 'yok'; s.profil.proteinKademe = true; s.profil.proteinTam = false; });`;
const tanis = (id, sonra = '') => `(await import('/js/tanis.js')).tanisAc('${id}'); await new Promise((r) => setTimeout(r, 500)); ${sonra}`;
const YERLER = [
  { id: 'bugun-soru', rota: 'bugun', hedef: '.gorev-satir', genislik: [360, 412] },
  { id: 'bugun-protein', rota: 'bugun', hedef: '.protein-kart', genislik: [360, 412] },
  { id: 'soru-deneyim', rota: 'bugun', ac: tanis('deneyim'), genislik: [412] },
  { id: 'soru-neden', rota: 'bugun', ac: tanis('neden'), genislik: [412] },
  { id: 'soru-saat', rota: 'bugun', ac: tanis('saat'), genislik: [360, 412] },
  { id: 'soru-saat-secili', rota: 'bugun', ac: tanis('saat', `document.querySelector('[data-tanis-saat="samsung"]').click();`), genislik: [412] },
  { id: 'soru-bildirim', rota: 'bugun', ac: tanis('bildirim'), genislik: [412] },
  { id: 'ayarlar-protein-tam', rota: 'daha', ac: `document.querySelector('[data-e="profil"]').click(); await new Promise((r) => setTimeout(r, 600));
      document.querySelector('.sayfa [data-protein-tam]')?.scrollIntoView({ block: 'center' });`, genislik: [412] },
];
const YUKSEKLIK = { 360: 780, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut } = t;
let n = 0;
for (const tema of ['koyu', 'acik']) {
  for (const y of YERLER) for (const g of y.genislik) {
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?h=${++n}#/daha`); await bekle(400);
    await profilYukle(js, 'yeni', tema);
    await js(YENI_KURULUM);
    await git(`/?c=${++n}#/${y.rota}`); await bekle(900);
    if (y.hedef) { await js(`document.querySelector(${JSON.stringify(y.hedef)})?.scrollIntoView({ block: 'center' });`); await bekle(400); }
    if (y.ac) { await js(y.ac); await bekle(700); }
    await writeFile(join(CIKTI, `${y.id}-${g}-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
    console.log('✓', y.id, g, tema);
  }
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + t.hatalar.join('\n'));
await t.kapat();
