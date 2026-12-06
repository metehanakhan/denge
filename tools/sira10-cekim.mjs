#!/usr/bin/env node
// Sıra 10 (Denetim 8 Paket 3, P2 cila) önce/sonra görüntüleri. sira9-cekim.mjs'in genişletilmiş hâli: hedef öğe
// kırpılarak çekilir (öğe pencereden büyükse pencere). Profiller yalnız tools/profiller.mjs'ten (yapay veri).
// Sayfanın tarihi ve saati sahte Date ile sabit: 2026-12-09 Çarşamba (Sıra 9 ile aynı gün), saat sahnenin saati.
//   node tools/sira10-cekim.mjs <once|sonra> [sahne...] [--profil ad] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira10/<madde>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. e90c985'in git archive çıktısı; önce görüntüsü için)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira10-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira10');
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

// Hazırlıklar (profil yüklendikten sonra sayfa içinde; yalnız kayıt ekler, siler ya da bayrak açar)
const STORE = `const { store, anahtar, gunEkle, gun } = await import('/js/store.js'); const a = anahtar();`;
// Bugün rozet kazanılmış ve gün bandın üstünde (kötü gün): y9-9-asim profili zaten 2.600 kcal
const TEBRIK = `${STORE} store.guncelle((s) => { s.rozetler = { ...(s.rozetler || {}), 'ilk-tam-gun': a }; });`;
const DUN_BOS = `${STORE} store.guncelle((s) => { delete s.gunler[gunEkle(a, -1)]; });`;
// Son 7 gün tartı yok; bütçe ve protein notu öne geçmesin diye günler hedefte ve protein tam (testteki senaryo)
const TARTISIZ = `${STORE} const pl = (await import('/js/calc.js')).plan(); store.guncelle((s) => { const sinir = gunEkle(a, -6); s.tarti = s.tarti.filter((x) => x.t < sinir);
  for (let i = 0; i < 7; i++) { const t = gunEkle(a, -i); s.gunler[t] = { ...(s.gunler[t] || {}), tamam: true, ogun: { kahvalti: [{ id: 't' + i, ad: 'Örnek öğün', por: 'hızlı', k: pl.hedef, p: pl.protein, c: 0, f: 0 }], ogle: [], aksam: [], ara: [] } }; } });`;
const YEDEKSIZ = `${STORE} store.guncelle((s) => { s.sonYedek = null; s.sonOtoYedek = null; });`;
const SU_HATIRLAT = `const { store } = await import('/js/store.js'); store.guncelle((s) => { s.hatirlatma = { ...(s.hatirlatma || {}), su: { ...(s.hatirlatma?.su || {}), acik: true, aralik: 2 } }; });`;
// Sayfa açıldıktan sonra (alt sayfa açma, dokunma); eski ağaçta işlev yoksa sessizce geçer
const AC = (kod) => `try { ${kod} } catch (e) { /* önce ağacında yok */ }`;
export const SAHNELER = [
  // Paket 1 teftişi P2: hikâye görselleri
  { id: 'yogunluk-1', hikaye: 'yogunluk', kart: 1, profiller: ['yeni', 'demo'] },
  { id: 'yogunluk-2', hikaye: 'yogunluk', kart: 2, profiller: ['yeni', 'demo'] },
  { id: 'yolculuk-2', hikaye: 'sozluk-yolculuk', kart: 2, profiller: ['demo'] },
  { id: 'ogrenme-not', rota: 'bugun', hedef: ['.bolum-kalori'], profiller: ['yeni'] },
  { id: 'kalori-1hafta', rota: 'ilerleme', hedef: ['[data-tur="kalori"]'], bekle: 900, profiller: ['yeni', 'demo'] },
  // Paket 2 teftişi P2
  { id: 'kaydirici', rota: 'vucut', hedef: ['.m3-zaman'], bekle: 2500, profiller: ['yeni', 'demo'] },
  { id: 'makro-bugun', rota: 'bugun', hedef: ['.protein-kart'], profiller: ['yeni', 'demo'] },
  { id: 'makro-ogunler', rota: 'ogunler', hedef: ['.ogun-ozet'], profiller: ['yeni', 'demo'] },
  { id: 'plan-sayac', kurulum: [], hedef: ['.kurulum'], tam: true, profiller: ['kurulum'] },
  { id: 'saat-marka', rota: 'bugun', sonra: AC("(await import('/js/tanis.js')).tanisAc('saat'); await new Promise((r) => setTimeout(r, 500)); document.querySelector('[data-tanis-saat=\"huawei\"]')?.click();"), hedef: ['.sayfa'], bekle: 700, profiller: ['yeni'] },
  { id: 'su-bardak', rota: 'bugun', sonra: AC("(await import('/js/sayfalar.js')).suAyarAc();"), hedef: ['.sayfa'], bekle: 700, profiller: ['yeni'] },
  // 30 günlük yolculuk denetimi P2
  { id: 'tebrik', rota: 'bugun', saat: 21, hazirla: TEBRIK, hedef: ['.ust-bar'], profiller: ['y9-9-asim'] },
  { id: 'tahmini-gir', rota: 'bugun', saat: 9, hazirla: DUN_BOS, hedef: ['.unutulan-kart'], profiller: ['demo', 'yeni'] },
  { id: 'tartisiz-hafta', rota: 'bugun?ozet=1', saat: 21, hazirla: TARTISIZ, hedef: ['.sayfa [data-ozet-not]', '.sayfa'], bekle: 900, profiller: ['demo'] },
  { id: 'yedek', rota: 'bugun', saat: 9, hazirla: YEDEKSIZ, hedef: ['.koc-kart:has([data-yedek])'], profiller: ['y9-17'] },
  { id: 'ogun-butce', rota: 'ogunler', hedef: ['.ogun-kart[data-ogun-kart="kahvalti"]'], profiller: ['yeni', 'demo'] },
  { id: 'serit', rota: 'ogunler', hedef: ['.gun-seridi'], profiller: ['yeni'] },
  { id: 'manken', rota: 'vucut', hedef: ['.manken-kart'], bekle: 2500, profiller: ['yeni', 'hamile'] },
  // Paket 2 birleşik son K3 önerileri
  { id: 'tonlu', rota: 'ogunler', hedef: ['.ogun-kart[data-ogun-kart="kahvalti"]'], profiller: ['demo'] },
  { id: 'tehlike', rota: 'daha', hedef: ['.dugme.tehlike'], profiller: ['demo'] },
  { id: 'ozet-kutu', rota: 'bugun?ozet=1', saat: 21, hedef: ['.sayfa .ozet-izgara', '.sayfa'], bekle: 900, profiller: ['demo'] },
  { id: 'hatirlatma-su', rota: 'daha', hazirla: SU_HATIRLAT, sonra: AC("document.querySelector('[data-e=\"hatirlatma\"]')?.click();"), hedef: ['.sayfa .hatirlatma-satir:has([data-su-aralik])', '.sayfa'], bekle: 900, profiller: ['yeni'] },
  { id: 'haftalik-menu', rota: 'ogunler', sonra: AC("document.querySelector('[data-haftalik]')?.click();"), hedef: ['.sayfa'], bekle: 900, profiller: ['yeni'] },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));
// Kurulum sahnesi önce: yeni tarayıcının deposu boş (önceki profilin IndexedDB aynası kurulumu atlatmasın)
const PROFIL = [...new Set(sahneler.flatMap((e) => e.profiller))].filter((x) => !sProfil || x === sProfil).sort((a, b) => (b === 'kurulum') - (a === 'kurulum'));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
let n = 0, sayi = 0;
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
async function ortala(e) {
  const secici = JSON.stringify(e.hedef);
  for (let i = 0; i < 30 && !(await js(`return ${secici}.some((h) => !!document.querySelector(h)?.getClientRects().length)`)); i++) await bekle(100);
  await js(`const h = ${secici}.find((x) => !!document.querySelector(x)?.getClientRects().length); if (h) document.querySelector(h).scrollIntoView({ block: 'center' })`);
  await bekle(450);
  return js(`const h = ${secici}.find((x) => !!document.querySelector(x)?.getClientRects().length); return h || '(yok)'`);
}
// Hedef öğenin kutusu (16 px pay); pencereden büyükse ya da "tam" sahnede null (pencere çekilir)
const kutuAl = (h) => js(`const x = document.querySelector(${JSON.stringify(h)}); if (!x) return null; const r = x.getBoundingClientRect();
  const p = 16, sol = Math.max(0, r.left - p), ust = Math.max(0, r.top - p), sag = Math.min(innerWidth, r.right + p), alt = Math.min(innerHeight, r.bottom + p);
  return r.height + 2 * p > innerHeight ? null : { x: sol + scrollX, y: ust + scrollY, width: sag - sol, height: alt - ust, scale: 1 }`); // clip belge koordinatında
const raporlar = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  const liste = sahneler.filter((e) => e.profiller.includes(profil));
  if (!liste.length) continue;
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of liste) {
    const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(GUN, e.saat ?? 13) });
    const tm = tema === 'gece' ? 'koyu' : 'acik';
    let bulunan = '(yok)', kutu = null;
    if (e.kurulum) {
      await git('/'); await bekle(300);
      await js(`localStorage.clear(); await new Promise((r) => { const q = indexedDB.deleteDatabase('denge'); q.onsuccess = q.onerror = q.onblocked = r; setTimeout(r, 1500); });`);
      await git(`/?k=${++n}`); await bekle(500);
      await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tm}'; }); (await import('/js/ui.js')).temaUygula('${tm}');`);
      await kurulumuGec({ js, bekle }, { saglik: e.kurulum, dur: 'hiz' });
      await bekle(2600);
      bulunan = await ortala(e);
    } else if (e.hikaye) {
      await git(`/?hazirla=${++n}#/daha`); await bekle(300);
      await profilYukle(js, profil, tm);
      await git(`/?c=${++n}#/bugun`); await bekle(800);
      await js(`document.documentElement.classList.add('hareketsiz'); (await import('/js/hikaye.js')).hikayeAcId(${JSON.stringify(e.hikaye)}, { baslangic: ${e.kart - 1} })`).catch((x) => raporlar.push(`${e.id}: ${x.message.slice(0, 100)}`));
      await bekle(1300);
      e.hedef = ['.hikaye .hk-pencere'];
      bulunan = await ortala(e);
    } else {
      await git(`/?hazirla=${++n}#/daha`); await bekle(300);
      await profilYukle(js, profil, tm);
      if (e.hazirla) await js(e.hazirla);
      await git(`/?c=${++n}#/${e.rota}`); await bekle(900);
      if (e.sonra) { await js(e.sonra); await bekle(e.bekle || 600); } else if (e.bekle) await bekle(e.bekle);
      bulunan = await ortala(e);
    }
    if (bulunan !== '(yok)' && !e.tam) kutu = await kutuAl(bulunan);
    const yazi = bulunan === '(yok)' ? '(hedef yok)' : await js(`const x = document.querySelector(${JSON.stringify(bulunan)}); return x ? x.innerText.replace(/\\s+/g, ' ').slice(0, 170) : '(yok)'`);
    raporlar.push(`${e.id} ${profil} ${tema} ${g} [${bulunan}]: ${yazi}`);
    const { data } = await cdp('Page.captureScreenshot', { format: 'png', ...(kutu ? { clip: kutu } : {}) });
    await writeFile(dosya(e.id, g, tema, profil), Buffer.from(data, 'base64')); sayi++;
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira10/ · tarih ${GUN} · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + [...new Set(raporlar)].join('\n  '));
await kapat();
