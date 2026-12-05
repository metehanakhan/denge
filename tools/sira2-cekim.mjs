#!/usr/bin/env node
// Sıra 2 (1.15.0 düzeltmeleri: T3, T4, T5, E1, E2) önce/sonra görüntüleri.
// Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok). Sahne hazırlıkları yalnız öğün kaydı, tuşlama ya da ekran açar.
//   node tools/sira2-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo|tarti-7|tarti-30] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira2/<madde>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. 64964e9'un git archive çıktısı; önce görüntüsü için)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira2-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira2');
await mkdir(CIKTI, { recursive: true });

// T5: bugün üç öğün yazılmış (öğrenme haftasında "3 öğün")
const UC_OGUN = `const { store, anahtar } = await import('/js/store.js');
  store.guncelle((s) => { const g = (s.gunler[anahtar()] ??= {}); const o = (ad, k) => [{ id: 's2-' + ad, ad: 'Örnek öğün', k, p: Math.round(k * 0.05), c: Math.round(k * 0.11), f: Math.round(k * 0.035) }];
    g.ogun = { kahvalti: o('k', 420), ogle: o('o', 610), aksam: o('a', 680), ara: [] }; g.tamam = false; });`;
// E1: Hatırlatmalar'da sabah tartısı saatine gerçek tuşlarla yaz, sonra alandan çık (E1-yaziyor: çıkmadan, yazarken)
// E2: "7. gün, güven düşük": tarti-7 profiline ilk günden bir gün önce tamamlanmış bir gün ve aynı kiloda bir tartı eklenir
// (bugün sayılmadığı için 6 → 7 tamamlanan gün; değerler profilin kendi yapay verisinden, gerçek ölçü yok)
const YEDINCI_GUN = `const { store, gunEkle } = await import('/js/store.js');
  store.guncelle((s) => { const ilk = s.tarti[0]; const t = gunEkle(ilk.t, -1);
    s.tarti.unshift({ t, kg: ilk.kg }); s.gunler[t] = { tamam: true, ogun: { kahvalti: [{ id: 's2-e2', ad: 'Örnek öğün', k: 2100, p: 110, c: 230, f: 70 }], ogle: [], aksam: [], ara: [] } };
    s.program.baslangic = t; s.profil.baslangicTarih = t; });`;
const HATIRLATMA = `document.querySelector('[data-e="hatirlatma"]')?.click();`;
export const SAHNELER = [
  { id: 'T3-kuvvet', rota: 'vucut', hazirla: `window.__hk = await (await import('/js/hikaye.js')).hikayeAcId('sozluk-kuvvet', { baslangic: 1 });`, ust: true },
  { id: 'T4-profil', rota: 'daha', ust: true },
  { id: 'T5-ogunler', rota: 'ogunler', hazirlaOnce: UC_OGUN, ust: true },
  { id: 'E1-yaziyor', rota: 'daha', hazirla: HATIRLATMA, yaz: '830', cikma: false, hedef: '.sayfa [data-saat="tarti"]' },
  { id: 'E1-830', rota: 'daha', hazirla: HATIRLATMA, yaz: '830', hedef: '.sayfa [data-saat="tarti"]' },
  { id: 'E1-gecersiz', rota: 'daha', hazirla: HATIRLATMA, yaz: '21:5', hedef: '.sayfa [data-saat="tarti"]' },
  { id: 'E2-harcama', rota: 'ilerleme', hedef: '[data-harcama]', profiller: ['tarti-7', 'tarti-30', 'demo'] },
  { id: 'E2-yedinci', rota: 'ilerleme', hazirlaOnce: YEDINCI_GUN, hedef: '[data-harcama]', profiller: ['tarti-7'] },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id) || secili.includes(e.id.split('-')[0]));
const PROFIL = [...new Set(sahneler.flatMap((e) => e.profiller || ['yeni', 'demo']))].filter((x) => !sProfil || x === sProfil);

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
let n = 0, sayi = 0;
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
// Gerçek tuşlama: her karakter için keyDown/char/keyUp (Android sayısal klavyesi gibi tek tek)
async function tusla(metin) {
  for (const c of metin) {
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c });
    await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c });
    await bekle(40);
  }
}
async function ortala(e) {
  if (e.ust) { await js(`document.querySelector('.sayfa-govde')?.scrollTo(0, 0); window.scrollTo(0, 0);`); }
  else if (e.hedef) {
    for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})?.offsetParent`)); i++) await bekle(100);
    await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'center' })`);
  }
  await bekle(450);
}
const raporlar = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  const liste = sahneler.filter((e) => (e.profiller || ['yeni', 'demo']).includes(profil));
  if (!liste.length) continue;
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of liste) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    if (e.hazirlaOnce) await js(e.hazirlaOnce);
    await git(`/?c=${++n}#/${e.rota}`); await bekle(800);
    if (e.hazirla) { await js(e.hazirla); await bekle(900); }
    await ortala(e);
    if (e.yaz) {
      await js(`const g = document.querySelector(${JSON.stringify(e.hedef)}); g.focus(); g.select();`);
      await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
      await tusla(e.yaz);
      if (e.cikma !== false) await js(`document.querySelector(${JSON.stringify(e.hedef)}).blur();`);
      await bekle(300);
      raporlar.push(`${e.id} ${profil} ${tema} ${g}: "${e.yaz}" → "${await js(`return document.querySelector(${JSON.stringify(e.hedef)}).value`)}"`);
    }
    if (e.id.startsWith('E2')) raporlar.push(`${e.id} ${profil}: ${await js(`return document.querySelector('[data-harcama]')?.innerText.replace(/\\s+/g, ' ').slice(0, 200)`)}`);
    await writeFile(dosya(e.id, g, tema, profil), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira2/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + [...new Set(raporlar)].join('\n  '));
await kapat();
