#!/usr/bin/env node
// Denetim 8 Paket 1 (A3–A8) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten (gerçek ölçü yok).
//   node tools/d8-cekim.mjs <once|sonra> [sahne...] [--profil yeni|demo] [--genislik 360|390|412] [--tema gece|gun]
//   → docs/tasarim/onay/denetim8/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png   (sahne: A3-hesap, A7-porsiyon …)
//   --kok <klasör>: başka bir kod ağacını sun (ör. eski commit'in git archive çıktısı; önce görüntüsü için)
//   A5-sinir sahnesi yalnız geçici 'ozet-sinir' profiliyle çekilir (K3: bant sınırı senaryosu)
//   Paket 2b (C1–C20): C… sahneleri; profiller: sahnenin 'profiller' listesi (C8 'tarti-3' de), yoksa yeni ve demo.
//   'once' kodu rotaya gitmeden çalışır (profil yeniden yüklenir; başka sahneye sızmaz), 'blok' scrollIntoView hizası.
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
  // ---- Paket 2b: Bugün (C1–C11) ve Öğünler (C12–C20). Bir sahne birden çok maddeyi gösterir (rapordaki eşleme).
  { id: 'C1-bugun', rota: 'bugun' }, // C1 yay, C3 tekrar, C4 "yedin", C5 tarih satırı, C11 tebrik nedeni
  { id: 'C2-kutular', rota: 'bugun', hedef: '.kutu-ikili' }, // C2 beyaz kart + çip, C6 halka yüzdesi, C7 su ayarı
  { id: 'C8-kilo', rota: 'bugun', hedef: '.kilo-kart', profiller: ['yeni', 'demo', 'tarti-3'] },
  { id: 'C8-ilerleme', rota: 'ilerleme', hedef: '[data-kilo-grafik]', profiller: ['yeni', 'demo', 'tarti-3'] },
  { id: 'C9-protein', rota: 'bugun', hedef: '.protein-kart' }, // C9 Bugün makro adları
  { id: 'C10-gorev', rota: 'bugun', hedef: '.gorev-satir' },
  { id: 'C13-ozet', rota: 'ogunler', hedef: '.ogun-ozet .oo-makro' }, // C9 Öğünler makro, C13 çentik, C20 sağ blok
  { id: 'C12-ogunler', rota: 'ogunler', hedef: '[data-ogun-kart="ogle"]' }, // C12, C14, C15
  { id: 'C16-bos', rota: 'ogunler', hedef: '.ogun-kart.bos, [data-ogun-kart="ara"]' }, // C16 "bütçe"
  { id: 'C17-aclik', rota: 'ogunler', hedef: '.neden-blok', once: `const { store, anahtar, gun } = await import('/js/store.js');
    store.guncelle(() => { gun(anahtar()).ogun.ara.push({ id: 'd8n', fid: null, ad: 'Elma', g: 150, por: 'hızlı', mik: 1, k: 78, p: 0, c: 21, f: 0, l: 4, s: 2 }); });` },
  // C17 ek (yalnız sonra): kaydırıcıya dokunulmuş hâl, değer adla ("Aç")
  { id: 'C17-secili', rota: 'ogunler', hedef: '.neden-blok', once: `const { store, anahtar, gun } = await import('/js/store.js');
    store.guncelle(() => { gun(anahtar()).ogun.ara.push({ id: 'd8n', fid: null, ad: 'Elma', g: 150, por: 'hızlı', mik: 1, k: 78, p: 0, c: 21, f: 0, l: 4, s: 2 }); });`,
    hazirla: `const a = document.querySelector('[data-aclik]'); a.value = 7; a.dispatchEvent(new Event('input', { bubbles: true }));` },
  { id: 'C18-sablon', rota: 'ogunler', hedef: '[data-ipucu="sablonOner"]', once: `const { store, anahtar, gun, gunEkle } = await import('/js/store.js');
    const o = 'kahvalti';
    store.guncelle((s) => {
      const l = [{ id: 'd8a', fid: 'haslanmis-yumurta', ad: 'Haşlanmış yumurta', g: 100, por: '1 adet (orta)', mik: 2, k: 155, p: 13, c: 1, f: 11, l: 0, s: 124 },
        { id: 'd8b', fid: 'simit', ad: 'Simit', g: 110, por: '1 adet', mik: 1, k: 300, p: 9, c: 55, f: 6, l: 2, s: 400 }];
      for (const i of [0, 1, 2]) gun(gunEkle(anahtar(), -i)).ogun[o] = l.map((x, j) => ({ ...x, id: x.id + i + j }));
      s.sablonlar = [];
      s.ipucu = { ...(s.ipucu || {}), ogrenme: { kapandi: true } }; delete s.ipucu.sablonOner;
    });` },
  { id: 'C19-menu', rota: 'ogunler', hedef: '.menu-tanitim' },
  // K3: C20 dar ekranda 4 haneli kalan (program 10. gün, yalnız kahvaltı 411 kcal) ve C12/C13 aşım dolgusu (ara öğün 1.200 kcal)
  { id: 'C20-dar', rota: 'ogunler', hedef: '.ogun-ozet .oo-makro', once: `const m = await import('/js/store.js'); const a = m.anahtar(); m.store.guncelle((s) => {
    s.program = { isaret: {}, kutlanan: {}, ...(s.program || {}), aktif: true, baslangic: m.gunEkle(a, -9) };
    const g = m.gun(a); g.ogun = { kahvalti: [{ id: 'k4', fid: null, ad: 'Kahvaltı', g: 0, por: 'hızlı', mik: 1, k: 411, p: 20, c: 40, f: 15, l: 2, s: 300 }], ogle: [], aksam: [], ara: [] }; g.tamam = false; });` },
  { id: 'C13-asim', rota: 'ogunler', hedef: '.ogun-ozet .oo-makro', once: `const m = await import('/js/store.js'); const a = m.anahtar(); m.store.guncelle((s) => {
    s.program = { isaret: {}, kutlanan: {}, ...(s.program || {}), aktif: true, baslangic: m.gunEkle(a, -20) };
    m.gun(a).ogun.ara = [{ id: 'z9', fid: null, ad: 'Tatlı', g: 0, por: 'hızlı', mik: 1, k: 1200, p: 10, c: 150, f: 55, l: 0, s: 100 }]; });` },
];
const PROFIL = ['yeni', 'demo', 'tarti-3', 'ozet-sinir'].filter((x) => !sProfil || x === sProfil);
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const KURULUM = !secili.length || secili.includes('A4-kurulum');

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));
const profilSahneleri = (profil) => sahneler.filter((e) => (e.profiller ? e.profiller.includes(profil)
  : profil === 'tarti-3' ? false : (e.profil || null) === (profil === 'ozet-sinir' ? 'ozet-sinir' : null)));
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
async function ortala(e) {
  if (e.hedef) {
    for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})`)); i++) await bekle(100);
    await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: ${JSON.stringify(e.blok || 'center')} })`);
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
  let kirli = false;
  for (const e of profilSahneleri(profil)) {
    if (e.once || kirli) { await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik'); kirli = false; }
    if (e.once) { await js(e.once); kirli = true; }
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
