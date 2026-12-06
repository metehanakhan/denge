#!/usr/bin/env node
// Sıra 3 (30 günlük yolculuk denetimi P0-2, P0-4, P0-5) önce/sonra görüntüleri.
// Profiller yalnız tools/profiller.mjs'ten (yapay veri, gerçek ölçü yok). Sahne hazırlıkları yalnız tartı, öğün ya da kart
// okundu kaydı ekler. Sayfanın tarihi ve saati sahte Date ile sabitlenir: tarih bugünden sonraki ilk Çarşamba (yolculuk-8
// profilinde program bir önceki Çarşamba başlar, bugün 8. gün), saat sahnenin saati.
//   node tools/sira3-cekim.mjs <once|sonra> [sahne...] [--profil ad] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira3/<madde>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. 97f9e4b'nin git archive çıktısı; önce görüntüsü için)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira3-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira3');
await mkdir(CIKTI, { recursive: true });

// Bugünden sonraki ilk Çarşamba (YYYY-AA-GG)
const iki = (n) => String(n).padStart(2, '0');
const carsamba = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); do d.setDate(d.getDate() + 1); while (d.getDay() !== 3); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; })();
// Sayfa içi sahte Date (kelime-butcesi.mjs saatBetigi gibi, tarihi de değiştirir): verilen gün ve saatten gerçek zamanla akar
const tarihBetigi = (tarih, saat) => `(() => {
  const Gercek = Date, [y, m, d] = ${JSON.stringify(tarih)}.split('-').map(Number);
  const fark = new Gercek(y, m - 1, d, ${Number(saat)}, 15, 0).getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;

// P0-2: 13:15 sabah tartısı yapılmış; 21:15 kart da okunmuş, akşam yemeği yazılmış, gün tamamlanmamış
const TARTI = `const { store, anahtar } = await import('/js/store.js');
  store.guncelle((s) => { s.tarti.push({ t: anahtar(), kg: Math.round((s.profil.kilo - 0.2) * 10) / 10 }); s.profil.kilo = s.tarti.at(-1).kg; });`;
const AKSAM = `${TARTI}
  store.guncelle((s) => { s.gorulenKart.push('yag'); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), yag: anahtar() };
    s.gunler[anahtar()].ogun.aksam = [{ id: 's3-a', ad: 'Örnek öğün', por: 'hızlı', k: 520, p: 30, c: 50, f: 18 }]; });`;
export const SAHNELER = [
  { id: 'P0-2-07', rota: 'bugun', saat: 7, hedef: '.gorev-satir', profiller: ['yolculuk-8'] },
  { id: 'P0-2-13', rota: 'bugun', saat: 13, hazirlaOnce: TARTI, hedef: '.gorev-satir', profiller: ['yolculuk-8'] },
  { id: 'P0-2-21', rota: 'bugun', saat: 21, hazirlaOnce: AKSAM, hedef: '.gorev-satir', profiller: ['yolculuk-8'] },
  { id: 'P0-4', rota: 'ogunler', saat: 13, hedef: '.haftalik-butce', profiller: ['yolculuk-8'] },
  { id: 'P0-5', rota: 'bugun', saat: 9, hedef: '[data-kural="erken"]', profiller: ['erken-seker', 'erken-yavas'] },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id) || secili.some((x) => e.id.startsWith(x)));
const PROFIL = [...new Set(sahneler.flatMap((e) => e.profiller))].filter((x) => !sProfil || x === sProfil);

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
let n = 0, sayi = 0;
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
async function ortala(e) {
  for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})?.offsetParent`)); i++) await bekle(100);
  await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'center' })`);
  await bekle(450);
}
const raporlar = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  const liste = sahneler.filter((e) => e.profiller.includes(profil));
  if (!liste.length) continue;
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of liste) {
    const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(carsamba, e.saat) });
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    if (e.hazirlaOnce) await js(e.hazirlaOnce);
    await git(`/?c=${++n}#/${e.rota}`); await bekle(900);
    await ortala(e);
    const yazi = await js(`const x = document.querySelector(${JSON.stringify(e.hedef)}); return x ? x.innerText.replace(/\\s+/g, ' ').slice(0, 160) : '(yok)'`);
    raporlar.push(`${e.id} ${profil} ${await js('return new Date().toString().slice(0, 21)')}: ${yazi}`);
    await writeFile(dosya(e.id, g, tema, profil), await t.goruntu()); sayi++;
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira3/ · tarih ${carsamba} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + [...new Set(raporlar)].join('\n  '));
await kapat();
