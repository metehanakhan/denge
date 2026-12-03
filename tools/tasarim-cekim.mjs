#!/usr/bin/env node
// Tasarım turu ekran görüntüleri (docs/TASARIM_RAPORU.md için).
// Her ekran: telefon 390×844 ve tablet 1280×800 · koyu ve açık · boş (ilk gün) ve dolu (45. gün, js/demo.js).
//   node tools/tasarim-cekim.mjs once              → docs/tasarim/tur2/<ekran>-once-<cihaz>-<tema>-<durum>.png (tüm ekranlar)
//   node tools/tasarim-cekim.mjs sonra bugun vucut → yalnızca verilen ekranlar
//   Süzgeçler: --cihaz telefon|tablet|tablet1180  --tema koyu|acik  --durum bos|dolu  --klasor tur2 (Tur 1 görüntüleri docs/tasarim/'da)
// Telefon dolu-koyu için ayrıca tam sayfa (-tam) görüntüsü alınır.
// Görüntüler 2x (deviceScaleFactor 2): ince çizgi, yazı ve ikon ayrıntısı değerlendirilebilsin (Tur 2).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sCihaz, sTema, sDurum, klasor] = ['cihaz', 'tema', 'durum', 'klasor'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/tasarim-cekim.mjs <once|sonra> [ekran...] [--cihaz x] [--tema x] [--durum x]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', klasor || 'tur2');
await mkdir(CIKTI, { recursive: true });

const CIHAZLAR = [
  { id: 'telefon', g: 390, y: 844, mobil: true },
  { id: 'tablet', g: 1280, y: 800, mobil: false },
  { id: 'tablet1180', g: 1180, y: 820, mobil: false, istekle: true },
].filter((c) => (sCihaz ? c.id === sCihaz : !c.istekle));
const TEMALAR = ['koyu', 'acik'].filter((x) => !sTema || x === sTema);
const DURUMLAR = ['bos', 'dolu'].filter((x) => !sDurum || x === sDurum);

// Sayfa (alt sayfa) açan yardımcı: modülü içe aktarıp işlevi çağırır.
const ac = (modul, ifade) => `const m = await import('${modul}'); const st = await import('/js/store.js'); const a = st.anahtar(); ${ifade};`;

// rota: açılacak sekme; hazirla: tarayıcıda çalışan ek adım; bekleme: animasyon ve tembel yükleme payı
export const EKRANLAR = [
  { id: 'kurulum', rota: 'bugun', kurulum: true },
  { id: 'bugun', rota: 'bugun', tam: true },
  { id: 'ogunler', rota: 'ogunler', tam: true },
  { id: 'yemek-ekle', rota: 'ogunler', hazirla: ac('/js/yemekSec.js', "m.yemekEkleAc({ tarih: a, ogun: 'ogle' })") },
  { id: 'tarif', rota: 'ogunler', hazirla: ac('/js/tarifEkran.js', 'm.tarifAc()') },
  { id: 'tarifler', rota: 'ogunler', hazirla: ac('/js/haftalikEkran.js', 'm.haftalikMenuAc()') },
  { id: 'vucut', rota: 'vucut', tam: true },
  { id: 'saglik', rota: 'vucut', hazirla: ac('/js/saglikEkran.js', "m.saglikAc('tansiyon')") },
  { id: 'ilerleme', rota: 'ilerleme', tam: true },
  { id: 'antrenman', rota: 'vucut', hazirla: ac('/js/antrenmanEkran.js', 'm.antrenmanAc(a)') },
  { id: 'koc', rota: 'bugun', hazirla: ac('/js/program.js', 'm.haftaOzetiAc(a, { isaretle: false })') },
  { id: 'daha', rota: 'daha', tam: true },
  { id: 'rapor', rota: 'daha', hazirla: ac('/js/raporEkran.js', 'm.raporAc()') },
  { id: 'tur', rota: 'vucut', tur: 'vucut', turAdim: 1 },
];
// Alt durumlar: yalnızca telefon · koyu · dolu
const EKLER = [
  { id: 'yemek-ekle-porsiyon', rota: 'ogunler', hazirla: `${ac('/js/yemekSec.js', "m.porsiyonAc(m.besinBul('mercimek-corbasi'), { tarih: a, ogun: 'ogle' })")}` },
  // R5: el ölçüsü kartları ve gramda cetvel
  { id: 'yemek-ekle-el', rota: 'ogunler', hazirla: ac('/js/yemekSec.js', "m.porsiyonAc(m.besinBul('tavuk-gogsu-izgara'), { tarih: a, ogun: 'aksam' })") },
  { id: 'yemek-ekle-gram', rota: 'ogunler', hazirla: `${ac('/js/yemekSec.js', "m.porsiyonAc(m.besinBul('kuru-fasulye'), { tarih: a, ogun: 'ogle' })")} await new Promise((r) => setTimeout(r, 500)); [...document.querySelectorAll('.sayfa [data-por]')].find((b) => b.textContent.trim() === 'Gram').click();` },
  { id: 'yemek-ekle-tek-satir', rota: 'ogunler', hazirla: ac('/js/yemekSec.js', "m.hizliEkleAc({ tarih: a, ogun: 'ogle' })") },
  { id: 'tarifler-alisveris', rota: 'ogunler', hazirla: ac('/js/haftalikEkran.js', 'm.alisverisAc()') },
  { id: 'vucut-olcu-gunu', rota: 'vucut', hazirla: ac('/js/views/vucut.js', "m.bolgeAc('boyun', { sirali: true, liste: m.TEMEL_BOLGELER })") },
  // R6 ölçüm modu (OLCUM.md): öğren → ölç → sonuç
  { id: 'olcum-ogren', rota: 'vucut', hazirla: `${ac('/js/olcumModu.js', "m.olcumAc('bel')")} await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-om-nasil]').click();` },
  { id: 'olcum-sar', rota: 'vucut', hazirla: `${ac('/js/olcumModu.js', "m.olcumAc('bel')")} await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-om-nasil]').click(); await new Promise((r) => setTimeout(r, 200)); document.querySelector('[data-om-adim="1"]').click();` },
  { id: 'olcum-olc', rota: 'vucut', hazirla: ac('/js/olcumModu.js', "m.olcumAc('bel', { liste: ['bel', 'karin', 'kalca', 'boyun'] })") },
  { id: 'olcum-sonuc', rota: 'vucut', hazirla: `${ac('/js/olcumModu.js', "m.olcumAc('bel', { liste: ['bel', 'karin', 'kalca', 'boyun'] })")} await new Promise((r) => setTimeout(r, 500)); const p = document.querySelector('[data-cet="1"] .ct-pencere'); p.scrollLeft -= 36; p.dispatchEvent(new Event('scroll')); await new Promise((r) => setTimeout(r, 400)); document.querySelector('[data-om-kaydet]').click();` },
  { id: 'takvim', rota: 'bugun', hazirla: ac('/js/ui.js', "m.takvimAc({ max: a })") },
  // R9: kart pencere (anlatım), haftalık özet ve paylaşılan görsel seçili temada
  // R9b simge paftası: bütün simgeler 42 ve 84 px, sekme simgeleri çizgi ve dolu
  { id: 'simgeler-pafta', rota: 'daha', hazirla: `const m = await import('/js/simgeler.js'); const d = document.createElement('div'); d.style = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--zemin);color:var(--metin);padding:16px;display:flex;flex-wrap:wrap;gap:10px;align-content:flex-start;font:12px Onest'; d.innerHTML = Object.keys(m.SIMGELER).map((a) => '<div style="display:grid;justify-items:center;gap:4px;width:84px">' + m.simgeKutusu(a, 42) + '<span>' + a + '</span></div>').join('') + '<div style="width:100%"></div>' + Object.keys(m.SIMGELER).slice(0, 12).map((a) => m.simgeKutusu(a, 84)).join('') + '<div style="width:100%;display:flex;gap:18px;padding:12px;background:var(--menu-zemin)">' + Object.keys(m.SEKMELER).map((a) => m.sekmeSimgesi(a, false) + m.sekmeSimgesi(a, true)).join('') + '</div>'; document.body.append(d);` },
  { id: 'simgeler-hizli', rota: 'bugun', hazirla: ac('/js/hizliEkle.js', 'm.hizliEkleAc()') },
  { id: 'kart-pencere', rota: 'bugun', hazirla: ac('/js/hikaye.js', "m.hikayeAcId('sozluk-trend')") },
  { id: 'kart-pencere-olcu', rota: 'vucut', hazirla: ac('/js/hikaye.js', "m.hikayeAcId('olcu-bel', { eylemsiz: true })") },
  { id: 'paylas-gorsel', rota: 'bugun', hazirla: `const m = await import('/js/paylas.js'); const b = await m.ozetGorseli({ aralik: '27 Kasım – 3 Aralık', trend: -0.9, kayit: 6, protein: 128, proteinHedef: 153, hedef: 1980, bel: -5.5 }); const i = document.createElement('img'); i.src = URL.createObjectURL(b); i.style = 'position:fixed;left:0;top:0;width:100%;height:auto;z-index:99999'; document.body.append(i); await new Promise((r) => { i.onload = r; });` },
  { id: 'koc-eger', rota: 'bugun', hazirla: ac('/js/kocEkran.js', 'm.egerPlanlariAc()') },
  { id: 'tur-bugun', rota: 'bugun', tur: 'bugun', turAdim: 0 },
  { id: 'soru', rota: 'bugun', hazirla: ac('/js/tur.js', "m.soruAc('kcal')") },
  { id: 'hareketler', rota: 'vucut', hazirla: ac('/js/antrenmanEkran.js', 'm.hareketKartlariAc(1)') },
  // Tur 2: incelenmeyen alt sayfalar
  ...['profil', 'hesap', 'hatirlatma', 'hc', 'gorunum', 'su', 'modlar', 'kartlar'].map((e) => ({ id: 'daha-' + e, rota: 'daha', hazirla: `document.querySelector('[data-e="${e}"]').click(); await new Promise((r) => setTimeout(r, 400));` })),
  { id: 'daha-oruc', rota: 'daha', hazirla: `const o = document.querySelector('[data-oruc]'); o?.scrollIntoView({ block: 'center' }); o?.click();` },
  ...['nabiz', 'uyku', 'tahlil', 'form', 'tansiyon'].map((t) => ({ id: 'saglik-' + t, rota: 'vucut', hazirla: ac('/js/saglikEkran.js', `m.saglikAc('${t}')`) })),
  ...[2, 3, 4].map((n) => ({ id: 'tarif-adim' + n, rota: 'ogunler', hazirla: `${ac('/js/tarifEkran.js', 'm.tarifAc()')}
    await new Promise((r) => setTimeout(r, 400));
    const s = [...document.querySelectorAll('.sayfa')].at(-1);
    const ad = s.querySelector('[data-ad]'); ad.value = 'Kıymalı kuru fasulye'; ad.dispatchEvent(new Event('input', { bubbles: true }));
    const h = s.querySelector('[data-hizli]'); h.value = '500 g kuru fasulye, 1 soğan, 250 g dana kıyma, 2 domates'; s.querySelector('[data-hizli-ekle]').click();
    await new Promise((r) => setTimeout(r, 300));
    for (let i = 1; i < ${n}; i++) { if (i === 1) { const y = s.querySelector('[data-yag$=":0.5"]'); y?.click(); y?.click(); s.querySelector('[data-tuz="0.5"]')?.click(); }
      s.querySelector('[data-ileri]')?.click(); await new Promise((r) => setTimeout(r, 300)); if (i === 1) { const y = s.querySelector('[data-yag$=":0.5"]'); y?.click(); y?.click(); s.querySelector('[data-tuz="0.5"]')?.click(); } }` })),
];

const OLCEK = 2;
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: OLCEK });
const { js, git, boyut, cdp, kapat } = t;
let n = 0;

async function veriYukle(durum, tema) {
  await git('/?hazirla#/daha');
  await js(`
    const { store } = await import('/js/store.js');
    const d = await import('/js/demo.js');
    const foto = await import('/js/foto.js');
    await foto.tumunuSil().catch(() => {});
    const v = ${durum === 'dolu' ? 'd.demoVeri()' : 'd.ilkGunVeri()'};
    v.profil.tema = '${tema}';
    store.iceAktar(JSON.stringify(v));
    ${durum === 'dolu' ? 'await d.demoFotolar(foto.fotoKaydet, [v.olcum[0].t, v.olcum[v.olcum.length - 1].t]);' : ''}
    await new Promise((r) => setTimeout(r, 300));`);
}

async function cek(e, cihaz, tema, durum, tam = false) {
  if (e.kurulum) {
    await js(`const { store } = await import('/js/store.js'); store.sifirla(); store.guncelle((s) => { s.profil.tema = '${tema}'; });`);
    await git(`/?c=${++n}#/`);
    for (let i = 0; i < 30 && !(await js('return !!document.querySelector(".kurulum")')); i++) await bekle(100);
    if (durum === 'dolu') {
      // Taslaktaki ekran: "Şu an kaç kilosun?" (R2)
      const { kurulumuGec } = await import('./kurulum-gec.mjs');
      await kurulumuGec({ js, bekle }, { dur: 'boy' });
      await bekle(300);
    }
  } else {
    if (e.tur) await js(`(await import('/js/tur.js')).turlariSifirla();`);
    await git(`/?c=${++n}#/${e.rota}`);
    if (e.hazirla) { await js(e.hazirla); await bekle(500); }
    if (e.tur) {
      for (let i = 0; i < 30 && !(await js('return !!document.querySelector(".tur-balon")')); i++) await bekle(100);
      for (let i = 0; i < (e.turAdim || 0); i++) { await js('document.querySelector("[data-tur-ileri]")?.click()'); await bekle(450); }
      await js(`(await import('/js/store.js')).store.sessiz((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true }; });`);
    }
  }
  await bekle(700); // açılış animasyonları ve fotoğraf önizlemeleri
  // İçerik hazır olana dek bekle (koordinatör, 3 Aralık: iskelet kutuları, boş manken, kırık görsel çekilmişti)
  const HAZIR = `const g = (x) => x.offsetParent || getComputedStyle(x).position === 'fixed';
    const img = [...document.querySelectorAll('img')].filter((i) => g(i) && !i.closest('[hidden]') && i.loading !== 'lazy');
    const iskelet = [...document.querySelectorAll('.iskelet, .iskelet-satir, .m3-bekle, .yukleniyor')].filter(g).length;
    return img.every((i) => i.complete) && !iskelet`;
  for (let i = 0; i < 80 && !(await js(`return (() => { ${HAZIR} })()`)); i++) await bekle(100);
  const kirik = await js(`return [...document.querySelectorAll('img')].filter((i) => i.offsetParent && i.complete && !i.naturalWidth).map((i) => i.getAttribute('src'))`);
  if (kirik.length) process.stdout.write(`  ! ${e.id}: kırık görsel ${kirik.join(', ')}
`);
  let goruntu;
  if (tam) {
    // Sabit alt menü ortada kalmasın: görünür alanı içerik boyuna büyüt, çek, geri al
    const h = Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 6000);
    await boyut(cihaz.g, h, OLCEK, cihaz.mobil); await bekle(400);
    goruntu = await t.goruntu();
    await boyut(cihaz.g, cihaz.y, OLCEK, cihaz.mobil);
  } else goruntu = await t.goruntu();
  const ad = `${e.id}-${evre}-${cihaz.id}-${tema}-${durum}${tam ? '-tam' : ''}.png`;
  await writeFile(join(CIKTI, ad), goruntu);
  return ad;
}

const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));
const ekler = EKLER.filter((e) => !secili.length || secili.some((s) => e.id.startsWith(s)));
let sayi = 0;
for (const durum of DURUMLAR) {
  for (const tema of TEMALAR) {
    for (const cihaz of CIHAZLAR) {
      await boyut(cihaz.g, cihaz.y, OLCEK, cihaz.mobil);
      await veriYukle(durum, tema);
      for (const e of ekranlar) {
        if (e.kurulum && ekranlar.length > 1) continue; // kurulum veriyi siler: en sona
        await cek(e, cihaz, tema, durum); sayi++;
        if (e.tam && cihaz.id === 'telefon' && tema === 'koyu' && durum === 'dolu') { await cek(e, cihaz, tema, durum, true); sayi++; }
      }
      if (durum === 'dolu' && (cihaz.id === 'telefon' || sCihaz) && (tema === 'koyu' || sTema)) for (const e of ekler) { await cek(e, cihaz, tema, durum); sayi++; }
      const kur = ekranlar.find((e) => e.kurulum);
      if (kur) { await cek(kur, cihaz, tema, durum); sayi++; }
      process.stdout.write(`  ${durum} · ${tema} · ${cihaz.id} ✓\n`);
    }
  }
}
console.log(`${sayi} görüntü → docs/tasarim/${klasor || 'tur2'}/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await kapat();
