#!/usr/bin/env node
// Sıra 4 (30 günlük yolculuk denetimi P0-3, Bugün düzeni) önce/sonra görüntüleri ve kıvrım ölçümü.
// Profiller yalnız tools/profiller.mjs'ten (yapay veri, gerçek ölçü yok). Sayfanın saati sahte Date ile 13:15'e sabitlenir
// (tarih bugün), böylece görev sırası (Sıra 3, saate göre) çekimden çekime değişmez.
//   node tools/sira4-cekim.mjs <once|sonra> [sahne...] [--profil ad] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira4/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (ör. faf9df8'in git archive çıktısı; önce görüntüsü için)
// Sahneler:
//   ilk      Bugün ilk ekran (kıvrım üstü, sayfa en üstte). Görev kartının y konumu ölçülür.
//   tamam    Günün bütün görevleri tamamlanmış (sahne hazırlığı görevleri gerçek kayıtla tamamlar; 2,5 sn beklenir,
//            küçülme bitmiş olur). Kart kıvrım altındaysa ortalanır.
//   gorevsiz Program kapalı (kullanıcı "görev kartını gizle" dedi): görev kartı yok.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok] = ['profil', 'genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira4-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira4');
await mkdir(CIKTI, { recursive: true });

const iki = (n) => String(n).padStart(2, '0');
const bugun = (() => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; })();
const SAAT = 13;
const tarihBetigi = (tarih, saat) => `(() => {
  const Gercek = Date, [y, m, d] = ${JSON.stringify(tarih)}.split('-').map(Number);
  const fark = new Gercek(y, m - 1, d, ${Number(saat)}, 15, 0).getTime() - Gercek.now();
  class SahteDate extends Gercek {
    constructor(...a) { if (a.length) super(...a); else super(Gercek.now() + fark); }
    static now() { return Gercek.now() + fark; }
  }
  globalThis.Date = SahteDate;
})();`;

// Günün bütün görevlerini gerçek kayıtla tamamla (tartı, öğün, su, adım, ölçü, kart okundu, gün tamam, işaret).
// Kutlama bildirimi çekimi örtmesin diye gün "kutlandı" sayılır. Tamamlanamayan görev olursa adı döner.
const TAMAMLA = `const { store, anahtar, gunEkle } = await import('/js/store.js');
  const P = await import('/js/program.js');
  const C = await import('/js/calc.js');
  const A = await import('/js/antrenman.js');
  const a = anahtar(), gg = P.gununGorevleri(a);
  if (!gg) return 'görev yok';
  const pl = C.plan();
  store.guncelle((s) => {
    const g = (s.gunler[a] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] } });
    g.ogun ??= { kahvalti: [], ogle: [], aksam: [], ara: [] };
    const ogun = (id, k) => ({ id, ad: 'Örnek öğün', por: 'hızlı', k, p: Math.round(pl.protein / 3), c: Math.round(k * 0.09), f: Math.round(k * 0.03) });
    const hedef = C.gunHedefi(a, pl);
    g.ogun = { kahvalti: [ogun('s4k', Math.round(hedef * 0.25))], ogle: [ogun('s4o', Math.round(hedef * 0.35))], aksam: [ogun('s4a', Math.round(hedef * 0.3))], ara: [] };
    g.tamam = true;
    g.su = 4000;
    g.adim = 15000;
    g.sayac = { cay: 2, seker: 0 };
    if (!s.tarti.some((x) => x.t === a)) { s.tarti.push({ t: a, kg: Math.round((s.profil.kilo - 0.2) * 10) / 10 }); s.profil.kilo = s.tarti.at(-1).kg; }
    s.program.isaret ??= {};
    s.program.isaret[a] = gg.gorevler.map((x) => x.id);
    s.program.kutlanan = { ...(s.program.kutlanan || {}), [a]: true };
    for (const x of gg.gorevler) {
      const k = x.kontrol || '';
      if (k.startsWith('kart:')) { const id = k.slice(5); if (!s.gorulenKart.includes(id)) s.gorulenKart.push(id); s.gorulenKartTarih = { ...(s.gorulenKartTarih || {}), [id]: a }; }
      if (k === 'olcu4') s.olcum.push({ t: a, boyun: 44, bel: 118, karin: 120, kalca: 122 });
    }
  });
  (await import('/js/rozet.js')).rozetKontrol();
  const kalan = P.gununGorevleri(a).gorevler.filter((x) => !P.gorevTamam(x, a)).map((x) => x.kontrol || x.id);
  return kalan.length ? 'tamamlanamadı: ' + kalan.join(', ') : 'tamam';`;
const KAPAT = `const { store } = await import('/js/store.js');
  store.guncelle((s) => { s.program.aktif = false; s.program.kapatan = 'kullanici'; }); return 'kapalı';`;

export const SAHNELER = [
  { id: 'ilk' },
  { id: 'tamam', hazirla: TAMAMLA, bekle: 2500, ortala: true },
  { id: 'gorevsiz', hazirla: KAPAT },
];
const PROFILLER = ['yeni', 'demo'].filter((x) => !sProfil || x === sProfil);
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 640, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
let n = 0, sayi = 0;
const dosya = (id, g, tema, profil) => join(CIKTI, `${id}-${evre}-${g}-${tema}-${profil}.png`);
const raporlar = [], olcumler = [];
const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: tarihBetigi(bugun, SAAT) });
for (const profil of PROFILLER) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of sahneler) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    const hazir = e.hazirla ? await js(e.hazirla) : '';
    await git(`/?c=${++n}#/bugun`); await bekle(900 + (e.bekle || 0));
    await js('window.scrollTo(0, 0)'); await bekle(150);
    // Görev kartının sayfa üstüne göre y konumu (kaydırma 0) ve gösterge / Adım-Su ile sırası
    const o = await js(`const q = (s) => document.querySelector(s), y = (el) => el ? Math.round(el.getBoundingClientRect().top + scrollY) : null;
      const gk = q('.gorev-satir'), ks = q('.kalori-gosterge'), ad = q('.kutu-ikili'), mn = q('.alt-menu');
      return { menu: mn && getComputedStyle(mn).display !== 'none' ? Math.round(mn.getBoundingClientRect().top) : null, gorev: y(gk), gorevAlt: gk ? Math.round(gk.getBoundingClientRect().bottom + scrollY) : null, gosterge: y(ks), adimSu: y(ad), pencere: innerHeight,
        sinif: gk ? gk.className : '(yok)', yazi: gk ? gk.innerText.replace(/\\s+/g, ' ').slice(0, 120) : '(yok)' };`);
    if (e.ortala && o.gorevAlt != null && o.gorevAlt > o.pencere) {
      await js(`document.querySelector('.gorev-satir').scrollIntoView({ block: 'center' })`); await bekle(400);
    }
    olcumler.push({ sahne: e.id, profil, tema, g, ...o });
    raporlar.push(`${e.id} ${profil} ${tema} ${g}${hazir ? ` [${hazir}]` : ''}: y=${o.gorev ?? '-'} (pencere ${o.pencere}) · ${o.sinif} · ${o.yazi}`);
    await writeFile(dosya(e.id, g, tema, profil), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
console.log(`${sayi} görüntü → docs/tasarim/onay/sira4/ · saat ${SAAT}:15 · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + raporlar.join('\n  '));
// Kıvrım ölçümü: ilk sahnede kartın üstü pencere yüksekliğinden küçük mü (y < innerHeight)
const kivrim = olcumler.filter((x) => x.sahne === 'ilk');
if (kivrim.length) {
  console.log('Kıvrım (ilk ekran, görev kartının üstü / altı · pencere · alt menünün üstü):');
  for (const x of kivrim) console.log(`  ${x.profil} ${x.tema} ${x.g}×${x.pencere}: üst ${x.gorev ?? '-'} · alt ${x.gorevAlt ?? '-'} · menü ${x.menu ?? '-'} → ${x.gorev != null && x.gorev < x.pencere ? (x.gorevAlt <= (x.menu ?? x.pencere) ? 'tamamı görünüyor (menünün üstünde)' : 'üstü görünüyor') : 'KIVRIM ALTINDA'} · gösterge ${x.gosterge} · Adım/Su ${x.adimSu}`);
}
await kapat();
