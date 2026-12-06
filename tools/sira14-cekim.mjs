#!/usr/bin/env node
// Sıra 14 (Y6, dışarıda ya da misafirlikte yemek) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten (yapay
// veri, gerçek ölçü yok). Sahne hazırlığı yalnız günün kaydına "disarida" bayrağını yazar. Sayfanın saati sahte Date ile
// sabitlenir (tarih bugün, saat sahnenin saati; kelime-butcesi.mjs saatBetigi).
//   node tools/sira14-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira14/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü: 0de9cf2'nin git archive çıktısı)
// Rehber kartları: node tools/hikaye-cekim.mjs <once|sonra> sira14 disarida-aksam:1 disarida-aksam:2 disarida-aksam:3
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatBetigi } from './kelime-butcesi.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira14-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira14');
await mkdir(CIKTI, { recursive: true });

const SEC = `const { store, anahtar, gun } = await import('/js/store.js'); store.guncelle(() => { gun(anahtar()).disarida = true; });`;
const ARTI = `(await import('/js/hizliEkle.js')).hizliEkleAc();`;
// hedef: görüntünün ortalanacağı öğe; tam: pencerenin tamamı (alt sayfa)
export const SAHNELER = [
  // Bugün sabah: göstergenin, görev kartının ve plan satırının düzeni (çip Bugün'e girmedi; K8)
  { id: 'bugun-sabah', rota: 'bugun', saat: 9, hedef: '.bolum-kalori', ust: true },
  // "+" menüsü: en üstte "Bugün dışarıda yiyeceğim"
  { id: 'arti-menu', rota: 'bugun', saat: 9, sonra: ARTI, hedef: '.hizli-sayfa', tam: true },
  // Seçildikten sonra Bugün: "Akşama N kcal ayrıldı"
  { id: 'bugun-secili', rota: 'bugun', saat: 9, hazirla: SEC, hedef: '.bolum-kalori', ust: true },
  // Seçildikten sonra Öğünler: akşam kartının bütçesi (günlük bütçenin %45–50si)
  { id: 'ogunler-secili', rota: 'ogunler', saat: 9, hazirla: SEC, hedef: '[data-ogun-kart="aksam"]', ust: true },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'demo'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
let n = 0, adet = 0;
const raporlar = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of sahneler) {
    const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: saatBetigi(e.saat) });
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    if (e.hazirla) await js(e.hazirla);
    await git(`/?c=${++n}#/${e.rota}`); await bekle(900);
    await js(`document.documentElement.classList.add('hareketsiz'); for (const s of document.querySelectorAll('.hikaye [data-kapat], .tur-balon [data-kapat]')) s.click();`);
    if (e.sonra) { try { await js(e.sonra); } catch (x) { raporlar.push(`${e.id}: ${String(x.message || x).slice(0, 100)}`); } await bekle(700); }
    for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})?.offsetParent`)); i++) await bekle(100);
    if (!e.tam) await js(`const x = document.querySelector(${JSON.stringify(e.hedef)}); if (x) { const r = x.getBoundingClientRect(); window.scrollBy(0, r.top - ${e.ust ? 64 : 'innerHeight / 2 + r.height / 2'}); }`);
    await bekle(450);
    const yazi = await js(`const x = document.querySelector(${JSON.stringify(e.hedef)}); return x ? x.innerText.replace(/\\s+/g, ' ').slice(0, 170) : '(yok)'`);
    raporlar.push(`${e.id} ${profil} ${g} ${tema}: ${yazi}`);
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); adet++;
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${adet} görüntü → docs/tasarim/onay/sira14/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + [...new Set(raporlar.filter((r) => / 390 gece:|^[^ ]+: /.test(r)))].join('\n  '));
await kapat();
