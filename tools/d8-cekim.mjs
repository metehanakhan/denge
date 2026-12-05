#!/usr/bin/env node
// Denetim 8 Paket 1 (A3–A8) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok).
//   node tools/d8-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo] [--genislik 360|390|412] [--tema gece|gun]
//   → docs/tasarim/onay/denetim8/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png   (sahne: A3-hesap, A7-porsiyon …)
//   --kok <klasör>: başka bir kod ağacını sun (ör. eski commit'in git archive çıktısı; önce görüntüsü için)
//   A5-sinir sahnesi yalnız geçici 'ozet-sinir' profiliyle çekilir (K3: bant sınırı senaryosu)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/d8-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'denetim8');
await mkdir(CIKTI, { recursive: true });

// Porsiyonu çok, el ölçüsü olan ilk besin (porsiyon çipleri taşsın)
const PORSIYON = `const { FOODS } = await import('/js/foods.js'); const { elOlculeri } = await import('/js/ayristir.js');
  const b = FOODS.find((x) => (x.por?.length || 0) >= 3 && elOlculeri(x).length) || FOODS[0];
  (await import('/js/yemekSec.js')).porsiyonAc(b, { tarih: (await import('/js/store.js')).anahtar(), ogun: 'ara' });`;
// hedef: ekranın ortasına kaydırılacak öğe; metin: o metni taşıyan ilk öğe (sayfa içinde)
export const SAHNELER = [
  { id: 'A3-hesap', rota: 'daha?hesap=1', metin: 'Günlük harcama (verinden)', yedekHedef: '.sayfa .liste' },
  { id: 'A4-bugun', rota: 'bugun' },
  { id: 'A4-ogunler', rota: 'ogunler' },
  { id: 'A5-ozet', rota: 'bugun', hazirla: `(await import('/js/program.js')).haftaOzetiAc((await import('/js/store.js')).anahtar(), { isaretle: false });`, metin: 'hedef', icinde: '.sayfa' },
  { id: 'A5-sinir', profil: 'ozet-sinir', rota: 'bugun', hazirla: `(await import('/js/program.js')).haftaOzetiAc((await import('/js/store.js')).anahtar(), { isaretle: false });`, hedef: '.sayfa .haftalik-kalori' },
  { id: 'A6-denge', rota: 'ilerleme', hedef: '[data-tur="denge"]' },
  { id: 'A7-gunseridi', rota: 'ogunler' },
  { id: 'A7-porsiyon', rota: 'ogunler', hazirla: PORSIYON },
  { id: 'A7-porsiyon-ogun', rota: 'ogunler', hazirla: PORSIYON, hedef: '.sayfa [data-onizleme]' },
  { id: 'A7-yemekekle', rota: 'ogunler', hazirla: `(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ogle' });` },
  { id: 'A7-su', rota: 'bugun', hazirla: `(await import('/js/sayfalar.js')).suAyarAc();` },
  { id: 'A7-oruc', rota: 'daha', hedef: '[data-oruc-kart]' },
  { id: 'A8-sayac', rota: 'bugun', hedef: '.sayac-kart' },
];
const PROFIL = ['yeni', 'demo', 'ozet-sinir'].filter((x) => !sProfil || x === sProfil);
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const KURULUM = !secili.length || secili.includes('A4-kurulum');

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));
const profilSahneleri = (profil) => sahneler.filter((e) => (e.profil || null) === (profil === 'ozet-sinir' ? 'ozet-sinir' : null));
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
async function ortala(e) {
  if (e.hedef) {
    for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})`)); i++) await bekle(100);
    await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'center' })`);
  } else if (e.metin) {
    const bulundu = await js(`const k = document.querySelector(${JSON.stringify(e.icinde || '.sayfa')}); if (!k) return false;
      const el = [...k.querySelectorAll('b, span, p, li, div')].find((x) => !x.children.length && x.textContent.includes(${JSON.stringify(e.metin)}));
      if (el) el.scrollIntoView({ block: 'center' }); return !!el;`);
    if (!bulundu && e.yedekHedef) await js(`document.querySelector(${JSON.stringify(e.yedekHedef)})?.scrollIntoView({ block: 'center' })`);
  }
  await bekle(400);
}
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  if (!profilSahneleri(profil).length) continue;
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(400);
  await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
  for (const e of profilSahneleri(profil)) {
    await git(`/?c=${++n}#/${e.rota}`); await bekle(800);
    if (e.hazirla) { await js(e.hazirla); await bekle(900); }
    await ortala(e);
    await writeFile(dosya(e.id, g, tema, profil), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
// Kurulumun son ekranı (Planın hazır): profilden bağımsız, "yeni" adıyla
if (KURULUM && PROFIL.includes('yeni')) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git(`/?c=${++n}#/`);
  await js(`const { store } = await import('/js/store.js'); store.sifirla(); store.guncelle((s) => { s.profil.tema = '${tema === 'gece' ? 'koyu' : 'acik'}'; }); try { localStorage.removeItem('denge.kurulum'); } catch {}`);
  await git(`/?c=${++n}#/`);
  await kurulumuGec({ js, bekle }, { once: { plan: async () => { await bekle(2400); await writeFile(dosya('A4-kurulum', g, tema, 'yeni'), await t.goruntu()); sayi++; } }, dur: 'plan' });
  process.stdout.write(`  kurulum · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/denetim8/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
