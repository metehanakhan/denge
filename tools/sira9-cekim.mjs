#!/usr/bin/env node
// Sıra 9 (30 günlük yolculuk denetimi P1) önce/sonra görüntüleri.
// Profiller yalnız tools/profiller.mjs'ten (yapay veri, gerçek ölçü yok). Sayfanın tarihi ve saati sahte Date ile
// sabitlenir: 2026-12-09 Çarşamba (testlerle aynı gün; y9-* profilleri bu güne göre geriye kurulur), saat sahnenin saati.
//   node tools/sira9-cekim.mjs <once|sonra> [sahne...] [--profil ad] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira9/<madde>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. 82d7991'in git archive çıktısı; önce görüntüsü için)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira9-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira9');
await mkdir(CIKTI, { recursive: true });

export const GUN = '2026-12-09';
const tarihBetigi = (tarih, saat) => `(() => {
  const Gercek = Date, [y, m, d] = ${JSON.stringify(tarih)}.split('-').map(Number);
  const fark = new Gercek(y, m - 1, d, ${Number(saat)}, 15, 0).getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;

// Hazırlıklar (sayfa içinde, profil yüklendikten sonra; yalnız kayıt ekler ya da bayrak açar)
const DIGERLERI = `const { store, anahtar } = await import('/js/store.js');
  store.guncelle((s) => { const a = anahtar(); s.gorulenKart.push('protein'); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), protein: a };
    for (const o of ['kahvalti', 'ogle', 'aksam']) s.gunler[a].ogun[o][0].p = 60; });`;
const KONTROL_ORTA = `const { store } = await import('/js/store.js'); const { plan } = await import('/js/calc.js'); plan();
  store.guncelle((s) => { const k = s.kontroller?.at(-1); if (k) { k.goruldu = false; k.guven = 'orta'; } });`;
// Sayfa açıldıktan sonra (alt sayfa açma, dokunma); eski ağaçta işlev yoksa sessizce geçer
const AC = (kod) => `try { ${kod} } catch (e) { /* önce ağacında yok */ }`;
export const SAHNELER = [
  { id: 'P1-5', rota: 'bugun', saat: 13, hedef: ['.kutu-adim'], profiller: ['y9-17', 'y9-17-yasli', 'yeni'] },
  { id: 'P1-5-ayrinti', rota: 'bugun', saat: 13, sonra: AC("(await import('/js/adimEkran.js')).adimDetayAc();"), hedef: ['.sayfa .oneri', '.sayfa'], profiller: ['y9-17'] },
  { id: 'P1-2-olcum', rota: 'vucut', saat: 10, hedef: ['.olcu-gunu-not'], profiller: ['y9-29'] },
  { id: 'P1-2-rutin', rota: 'bugun', saat: 13, hedef: ['.gorev-satir'], profiller: ['y9-29'] },
  { id: 'P1-2-bitis', rota: 'bugun', saat: 21, hedef: ['[data-program-bitis]', '.gorev-satir'], profiller: ['y9-28'] },
  { id: 'P1-1-hafta', rota: 'bugun', saat: 13, hedef: ['[data-hafta-baslangic]', '.gorev-satir'], profiller: ['yolculuk-8'] },
  { id: 'P1-1-plan', rota: 'bugun', saat: 13, sonra: AC("document.querySelector('[data-hafta-plan]')?.click();"), hedef: ['.sayfa .hafta-tanitim', '.gorev-satir'], profiller: ['yolculuk-8'] },
  { id: 'P1-1-nasil', rota: 'bugun', saat: 13, sonra: AC("document.querySelector('.gorev-satir [data-gorev-nasil]')?.click();"), hedef: ['.sayfa', '.hikaye', '.gorev-satir'], bekle: 900, profiller: ['yolculuk-8'] },
  { id: 'P1-3', rota: 'bugun', saat: 9, hedef: ['.kilo-kart'], profiller: ['y9-sicrama'] },
  { id: 'P1-4', rota: 'ilerleme', saat: 9, hedef: ['.plato-kart', '.kilo-kart', '.kart'], profiller: ['y9-plato'] },
  { id: 'P1-6', rota: 'bugun', saat: 21, hazirla: DIGERLERI, hedef: ['.gorev-satir'], profiller: ['y9-9-asim'] },
  { id: 'P1-7', rota: 'bugun?ozet=1', saat: 21, hedef: ['.sayfa .haftalik-kalori'], bekle: 900, profiller: ['y9-7'] },
  { id: 'P1-7-not', rota: 'bugun?ozet=1', saat: 21, hedef: ['.sayfa .ozet-notlar'], bekle: 900, profiller: ['y9-7'] },
  { id: 'P1-8', rota: 'bugun', saat: 9, hedef: ['.donus-kart', '.unutulan-kart'], profiller: ['y9-donus'] },
  { id: 'P1-9-bugun', rota: 'bugun', saat: 9, hazirla: KONTROL_ORTA, hedef: ['.kontrol-kart'], profiller: ['demo'] },
  { id: 'P1-9-ilerleme', rota: 'ilerleme', saat: 9, hedef: ['[data-harcama]'], profiller: ['hamile'] },
  { id: 'P1-10-doktor', rota: 'bugun', saat: 9, hedef: ['[data-doktor-kart]', '.gorev-satir'], bekle: 900, profiller: ['y9-saglik'] },
  { id: 'P1-10-antrenman', rota: 'bugun', saat: 9, sonra: AC("(await import('/js/antrenmanEkran.js')).antrenmanAc();"), hedef: ['.sayfa'], bekle: 900, profiller: ['y9-saglik'] },
  { id: 'P1-10-ilac', rota: 'bugun', saat: 9, hedef: ['[data-kural="ilac"]', '.ogun-bolum'], profiller: ['y9-saglik-25'] },
  { id: 'P1-10-tansiyon', rota: 'bugun', saat: 9, hazirla: `const { store, gunEkle, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.program.baslangic = gunEkle(anahtar(), -1); s.profil.baslangicTarih = s.program.baslangic; s.profil.doktorKartKapandi = anahtar(); });`, hedef: ['.gorev-satir'], profiller: ['y9-saglik'] },
  // Kurulumun plan ekranı: sağlık sorusunda tansiyon, kalp ve şeker ilacı; doktor kartının yeri (profil yok, kurulum baştan)
  { id: 'P1-10-plan', kurulum: ['tansiyon', 'kalp', 'insulin'], saat: 10, hedef: ['.doktor-kart', '.k-plan-hedef'], profiller: ['kurulum-saglik'] },
  { id: 'P1-11', rota: 'bugun', saat: 21, hazirla: DIGERLERI, hedef: ['.gorev-satir'], profiller: ['y9-9'] },
  { id: 'P1-11-ozet', rota: 'bugun', saat: 21, hazirla: DIGERLERI, sonra: AC("document.querySelector('[data-gunu-tamamla]')?.click();"), hedef: ['.sayfa [data-gun-ozeti]', '.gorev-satir'], bekle: 900, profiller: ['y9-9'] },
  { id: 'P1-11-aksam', rota: 'bugun', saat: 20, hedef: ['.gorev-satir', '.bolum-kalori'], profiller: ['demo', 'yeni'] },
  { id: 'P1-12', rota: 'daha', saat: 9, sonra: AC("document.querySelector('[data-e=\"hatirlatma\"]')?.click();"), hedef: ['.sayfa .hatirlatma-satir:nth-child(3)', '.sayfa'], bekle: 700, profiller: ['yeni'] },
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
  const secici = JSON.stringify(e.hedef);
  for (let i = 0; i < 30 && !(await js(`return ${secici}.some((h) => !!document.querySelector(h)?.offsetParent)`)); i++) await bekle(100);
  await js(`const h = ${secici}.find((x) => !!document.querySelector(x)?.offsetParent); if (h) document.querySelector(h).scrollIntoView({ block: 'center' })`);
  await bekle(450);
  return js(`const h = ${secici}.find((x) => !!document.querySelector(x)?.offsetParent); return h || '(yok)'`);
}
const raporlar = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  const liste = sahneler.filter((e) => e.profiller.includes(profil));
  if (!liste.length) continue;
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of liste) {
    const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(GUN, e.saat) });
    if (e.kurulum) {
      const tm = tema === 'gece' ? 'koyu' : 'acik';
      await git('/'); await bekle(300);
      await js(`localStorage.clear(); indexedDB.deleteDatabase?.('denge');`);
      await git(`/?k=${++n}`); await bekle(500);
      await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tm}'; }); (await import('/js/ui.js')).temaUygula('${tm}');`);
      await kurulumuGec({ js, bekle }, { saglik: e.kurulum, dur: 'hiz' });
      await bekle(2600);
    } else {
      await git(`/?hazirla=${++n}#/daha`); await bekle(300);
      await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
      if (e.hazirla) await js(e.hazirla);
      await git(`/?c=${++n}#/${e.rota}`); await bekle(900);
    }
    if (e.sonra) { await js(e.sonra); await bekle(e.bekle || 600); }
    const bulunan = await ortala(e);
    const yazi = bulunan === '(yok)' ? '(hedef yok)' : await js(`const x = document.querySelector(${JSON.stringify(bulunan)}); return x ? x.innerText.replace(/\\s+/g, ' ').slice(0, 170) : '(yok)'`);
    raporlar.push(`${e.id} ${profil} [${bulunan}]: ${yazi}`);
    await writeFile(dosya(e.id, g, tema, profil), await t.goruntu()); sayi++;
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira9/ · tarih ${GUN} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + [...new Set(raporlar)].join('\n  '));
await kapat();
