#!/usr/bin/env node
// 1202/ilerleme onay görüntüleri: tutarlılık kartı ve kayıt takvimi, haftalık kontrolde seçim, harcama grafiği, rozet biçimleri.
//   node tools/ilerleme1202-cekim.mjs [ekran...]  → docs/tasarim/onay/1202-ilerleme/<ekran>-<412|360>-<koyu|acik>.png
// En çok 12 png: her ekran yalnız "cek" listesindeki genişlik ve temalarda çekilir. Veri yapay (demo, yeni profilleri).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const secili = process.argv.slice(2);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-ilerleme');
await mkdir(CIKTI, { recursive: true });

// Geçen haftanın hedefi bugünkü plandan `fark` kcal uzakta; kontrol yeniden hesaplanır
const KONTROL = (fark) => `const { store, gunEkle } = await import('/js/store.js'); const c = await import('/js/calc.js');
  const h = c.plan().hedef; store.guncelle((s) => { s.kontroller = [{ t: gunEkle(c.kontrolGunuTarihi(), -7), hedef: h + (${fark}), tdee: 2800 }]; delete s.kocSira; }); return true;`;
// Takvimde boş ve yarım günler de görünsün: demonun 5 günü boş, 5 gününde yalnız kahvaltı
const BOSLUK = `const { store, anahtar, gunEkle } = await import('/js/store.js'); const b = anahtar(); store.guncelle((s) => {
  for (const n of [4, 11, 12, 19, 33]) { const t = gunEkle(b, -n); delete s.gunler[t]; s.tarti = s.tarti.filter((x) => x.t !== t); }
  for (const n of [2, 8, 15, 22, 29]) { const g = s.gunler[gunEkle(b, -n)]; if (g) { g.tamam = false; g.ogun.ogle = []; g.ogun.aksam = []; } } }); return true;`;
export const EKRANLAR = [
  { id: 'tutarlilik', profil: 'demo', veri: BOSLUK, rota: 'ilerleme?sekme=ozet', hedef: '.bu-hafta', cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'tutarlilik-yeni', profil: 'yeni', rota: 'ilerleme?sekme=ozet', hedef: '.bu-hafta', cek: [[360, 'koyu']] },
  { id: 'takvim', profil: 'demo', veri: BOSLUK, rota: 'ilerleme?sekme=ozet', tikla: '[data-takvim-ac]', cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'harcama', profil: 'demo', rota: 'ilerleme?sekme=kilo', hedefSonra: '[data-harcama]', cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'rozetler', profil: 'demo', rota: 'ilerleme?sekme=ozet', tikla: '[data-rozet-tum]', cek: [[360, 'koyu'], [412, 'acik']] },
  // Ö-01: seçim (düşen hedef) ve güvenlik nedeniyle yükselen hedef; önceki haftanın hedefi yapay olarak yazılır
  { id: 'kontrol-secim', profil: 'demo', veri: KONTROL(120), rota: 'bugun', tikla: '[data-koc-ac="kontrol"]', hedefSonra: '.kontrol-kart', cek: [[360, 'koyu'], [412, 'acik']] },
  { id: 'kontrol-guvenlik', profil: 'demo', veri: KONTROL(-900), rota: 'bugun', tikla: '[data-koc-ac="kontrol"]', hedefSonra: '.kontrol-kart', cek: [[360, 'acik']] },
];
const YUKSEKLIK = { 360: 780, 412: 915 };
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0;
for (const e of EKRANLAR.filter((x) => !secili.length || secili.includes(x.id))) for (const [g, tema] of e.cek) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git('/?hazirla#/daha'); await bekle(400);
  await profilYukle(js, e.profil, tema);
  if (e.veri) { await js(e.veri); await bekle(200); }
  await git(`/?c=${++n}#/${e.rota}`); await bekle(1500);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`); await bekle(400);
  if (e.hedef) { await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130);`); await bekle(300); }
  for (const s of [].concat(e.tikla || [])) { await js(`document.querySelector(${JSON.stringify(s)})?.click(); return true;`); await bekle(1000); }
  if (e.hedefSonra) { await js(`document.querySelector(${JSON.stringify(e.hedefSonra)})?.scrollIntoView({ block: 'center' });`); await bekle(300); }
  await writeFile(join(CIKTI, `${e.id}-${g}-${tema}.png`), await t.goruntu());
  process.stdout.write(`  ${e.id} ${g} ${tema}\n`);
}
console.log(`${n} görüntü, konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
