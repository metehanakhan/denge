#!/usr/bin/env node
// Denetim 8 Paket 2a (D1–D8 kurulum ve Y4, C21–C29 Ölçüm) önce/sonra görüntüleri ve D1 ölçümü.
//   node tools/denetim8-cekim.mjs <once|sonra> [madde...]        (ör. node tools/denetim8-cekim.mjs sonra C21 D1)
//   KOK=<klasör> : "önce" görüntüleri için eski kodun açıldığı klasör (ör. git archive be7d760 ile çıkarılmış kopya)
// Çıktı: docs/tasarim/onay/denetim8/<madde>-<once|sonra>-<genişlik>-<gece|gun>-<profil>[-<yer>].png
// Profiller yalnız tools/profiller.mjs'ten (kurulumda girilen değerler de profilin kendisinden okunur).
// D1: her kurulum ekranında "Devam" düğmesinin üst kenarı (y, css px) ölçülür ve d1-olcum-<once|sonra>.json'a yazılır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const hal = process.argv[2];
if (!['once', 'sonra'].includes(hal)) { console.error('Kullanım: node tools/denetim8-cekim.mjs <once|sonra> [madde...]'); process.exit(2); }
const istenen = process.argv.slice(3).map((x) => x.toUpperCase());
const iste = (m) => !istenen.length || istenen.includes(m);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'denetim8');
await mkdir(CIKTI, { recursive: true });
const GENISLIK = [360, 390, 412];
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const TEMALAR = [['koyu', 'gece'], ['acik', 'gun']];
const kok = process.env.KOK ? resolve(process.env.KOK) : KOK;

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok });
const { js, git, boyut, cdp } = t;
let n = 0;
const ad = (madde, g, tema, profil, yer = '') => join(CIKTI, `${madde}-${hal}-${g}-${tema}-${profil}${yer ? '-' + yer : ''}.png`);
const yaz = async (dosya, png) => { await writeFile(dosya, png); console.log('✓', dosya.split(/[\\/]/).pop()); };

// Görünür alanın görüntüsü
async function ekran() { return t.goruntu(); }
// Bir öğenin görüntüsü (sayfa koordinatlarıyla, görünür alanın dışına taşsa da)
async function oge(secici, pay = 8) {
  const r = await js(`const e = document.querySelector(${JSON.stringify(secici)}); if (!e) return null; window.scrollTo(0, 0);
    // Alt menü (sabit) kırpılan kartın üstüne binmesin (K3)
    if (!document.querySelector('#d8-cekim')) document.head.insertAdjacentHTML('beforeend', '<style id="d8-cekim">.alt-menu { display: none !important; }</style>'); await new Promise((r) => setTimeout(r, 250));
    const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, sw: document.documentElement.clientWidth };`);
  if (!r) return null;
  const x = Math.max(0, r.x - pay), y = Math.max(0, r.y - pay);
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width: Math.min(r.sw - x, r.w + 2 * pay), height: r.h + 2 * pay, scale: 1 } });
  return Buffer.from(data, 'base64');
}
// Birkaç görüntüyü yan yana tek görüntüde birleştirir (etiketli); cizgi: her görüntüde işaretlenecek y (css px, ölçekli)
async function birlestir(parcalar, { olcek = 0.5, cizgi = null, baslik = '' } = {}) {
  const veri = parcalar.map((p) => ({ src: 'data:image/png;base64,' + p.png.toString('base64'), ad: p.ad, y: p.y }));
  await cdp('Page.navigate', { url: 'about:blank' }); await bekle(200);
  const boy = await js(`document.documentElement.innerHTML = '<body style="margin:0;background:#888;font:600 13px system-ui;color:#111"></body>';
    const v = ${JSON.stringify(veri)};
    const kap = document.createElement('div'); kap.style.cssText = 'display:inline-flex;gap:8px;padding:8px;align-items:flex-start;background:#bbb';
    ${JSON.stringify(baslik)} && (document.body.insertAdjacentHTML('afterbegin', '<div style="padding:6px 8px;background:#bbb">' + ${JSON.stringify(baslik)} + '</div>'));
    await Promise.all(v.map((p) => new Promise((coz) => { const f = document.createElement('figure'); f.style.cssText = 'margin:0;position:relative';
      const i = new Image(); i.onload = () => { i.style.width = (i.naturalWidth * ${olcek}) + 'px'; coz(); }; i.src = p.src; i.style.display = 'block';
      f.append(i); const c = document.createElement('figcaption'); c.textContent = p.ad + (p.y != null ? ' · y=' + Math.round(p.y) : ''); c.style.cssText = 'padding:3px 2px';
      f.append(c); if (p.y != null && ${JSON.stringify(cizgi)}) { const l = document.createElement('i'); l.style.cssText = 'position:absolute;left:0;right:0;height:0;border-top:2px dashed #e0245e;top:' + (p.y * ${cizgi || 1} * ${olcek}) + 'px'; f.append(l); }
      kap.append(f); })));
    document.body.append(kap); document.body.style.cssText += ";display:inline-block;height:auto;min-height:0"; const r = document.body.getBoundingClientRect(); return { w: Math.ceil(r.width), h: Math.ceil(r.height) };`);
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: boy.w, height: boy.h, scale: 1 } });
  return Buffer.from(data, 'base64');
}

// ---------- Profil hazırlığı ----------
const YENI_KURULUM = `const { store, anahtar, gunEkle } = await import('/js/store.js');
  store.guncelle((s) => { const b = gunEkle(anahtar(), -2); s.program = { ...s.program, aktif: true, baslangic: b };
    s.profil.baslangicTarih = b; s.profil.tanis = { deneyim: b, neden: gunEkle(b, 1) }; s.profil.deneyim = 'yok'; s.profil.proteinKademe = true; s.profil.proteinTam = false; });`;
async function profilAc(profil, tema, g, rota, { olcek = 2, y4 = false } = {}) {
  await boyut(g, YUKSEKLIK[g], olcek, true);
  await git(`/?h=${++n}#/daha`); await bekle(300);
  await profilYukle(js, profil, tema);
  if (y4) await js(YENI_KURULUM);
  await git(`/?c=${++n}#/${rota}`); await bekle(900);
}
// Kurulumda girilecek değerler profilin kendisinden (cinsiyet, yaş, boy, ilk tartı, hedef, gün tipi)
const kurulumDegeri = {};
async function profilDegeri(profil) {
  if (kurulumDegeri[profil]) return kurulumDegeri[profil];
  await git(`/?p=${++n}#/daha`); await bekle(300);
  await profilYukle(js, profil, null);
  const p = await js(`const { store } = await import('/js/store.js'); const s = store.get(); return { cins: s.profil.cinsiyet, yas: s.profil.yas, boy: s.profil.boy, kilo: s.tarti[0].kg, hedef: s.profil.hedefKilo, akt: String(s.profil.aktivite) };`);
  return (kurulumDegeri[profil] = { ad: 'Deniz', hiz: '0.75', ...p });
}
// Kurulumu baştan açar ve "dur" ekranına kadar geçer (dur dahil değil: o ekran açık kalır)
const SIRA = ['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'saglik', 'hiz', 'hesap', 'plan'];
async function kurulumAc(profil, tema, g, ekranAdi, { olcek = 1.5 } = {}) {
  const d = await profilDegeri(profil);
  await boyut(g, YUKSEKLIK[g], olcek, true);
  await git(`/?s=${++n}`); await bekle(200);
  // Önceki profil silinir (pagehide anında durum yeniden yazılmasın diye önce store sıfırlanır; ayna da silinir)
  await js(`const { store } = await import('/js/store.js'); store.sifirla(); localStorage.clear(); await new Promise((r) => setTimeout(r, 300));`);
  await git(`/?k=${++n}`); await bekle(400);
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); (await import('/js/ui.js')).temaUygula('${tema}');`);
  const i = SIRA.indexOf(ekranAdi);
  if (i > 0) await kurulumuGec({ js, bekle }, { ...d, dur: SIRA[i - 1] });
  await bekle(ekranAdi === 'plan' ? 2600 : 700);
  return d;
}
// Seçimli ekranlarda seçimi yapar (kurulum-gec ile aynı değerler); "önce" kodunda seçim kendiliğinden ilerletir, yapılmaz
const SECIM = { cinsiyet: (d) => `[data-cins="${d.cins}"]`, gun: (d) => `[data-akt="${d.akt}"]`, hiz: (d) => `[data-hiz="${d.hiz}"]` };
const devamY = () => js(`const b = document.querySelector('.kurulum .k-alt-dugmeler .dugme'); if (!b) return null; const r = b.getBoundingClientRect(); return { ust: Math.round(r.top * 10) / 10, alt: Math.round(r.bottom * 10) / 10, yazi: b.textContent.trim(), vh: innerHeight };`);

const PROF_K = ['yeni', 'demo'];
const PROF_C = ['yeni', 'demo', 'beden-yapay'];

// ---------- D1: Devam düğmesinin konumu (bütün ekranlar) ----------
if (iste('D1')) {
  const olcum = {};
  for (const [tema, tad] of TEMALAR) for (const g of GENISLIK) for (const profil of PROF_K) {
    const parca = [];
    const d = await kurulumAc(profil, tema, g, 'hosgeldin', { olcek: 1 });
    // Tek geçiş: her ekran işlenmeden önce (seçimli ekranda "sonra" kodunda seçim yapılmış hâlde) görüntü ve ölçüm
    const once = Object.fromEntries(SIRA.filter((x) => x !== 'hesap').map((e) => [e, async () => {
      if (SECIM[e] && hal === 'sonra') { await js(`document.querySelector(${JSON.stringify(SECIM[e](d))})?.click()`); await bekle(450); }
      else await bekle(e === 'plan' ? 2200 : 450);
      if (e === 'plan') await js('window.scrollTo(0, 0)');
      const y = await devamY();
      if (tema === 'koyu') ((olcum[profil] ||= {})[g] ||= {})[e] = y;
      parca.push({ png: await ekran(), ad: e, y: y?.ust ?? null });
    }]));
    await kurulumuGec({ js, bekle }, { ...d, once });
    await yaz(ad('D1', g, tad, profil), await birlestir(parca, { olcek: 0.5, cizgi: 1, baslik: `D1 ${hal}: Devam düğmesinin üst kenarı (${g} px, ${tad}, ${profil})` }));
  }
  await writeFile(join(CIKTI, `d1-olcum-${hal}.json`), JSON.stringify(olcum, null, 1));
  for (const [p, gg] of Object.entries(olcum)) for (const [g, e] of Object.entries(gg)) console.log(p, g, Object.entries(e).map(([k, v]) => `${k}:${v ? v.ust : '-'}`).join(' '));
}

// ---------- D2: Cinsiyet, Gün, Hız (seçili hâl + Devam) ----------
if (iste('D2')) for (const [tema, tad] of TEMALAR) for (const g of GENISLIK) for (const profil of PROF_K) {
  const parca = [];
  for (const e of ['cinsiyet', 'gun', 'hiz']) {
    const d = await kurulumAc(profil, tema, g, e);
    // K3: sonra kodunda cinsiyet ve gün seçimsiz açılır (Devam kapalı); önce açılış, sonra seçili hâl
    if (hal === 'sonra' && e !== 'hiz') parca.push({ png: await ekran(), ad: `${e} (açılış)` });
    if (hal === 'sonra') { await js(`document.querySelector(${JSON.stringify(SECIM[e](d))})?.click()`); await bekle(500); }
    parca.push({ png: await ekran(), ad: hal === 'sonra' && e !== 'hiz' ? `${e} (seçili)` : e });
  }
  await yaz(ad('D2', g, tad, profil), await birlestir(parca, { olcek: 1 / 1.5 * 0.75 }));
}

// ---------- D3, D4, D8: tek kurulum ekranı ----------
for (const [madde, e] of [['D3', 'hosgeldin'], ['D4', 'hedef'], ['D8', 'plan']]) {
  if (!iste(madde)) continue;
  for (const [tema, tad] of TEMALAR) for (const g of GENISLIK) for (const profil of PROF_K) {
    await kurulumAc(profil, tema, g, e);
    if (e === 'plan') await js(`window.scrollTo(0, 0)`);
    await yaz(ad(madde, g, tad, profil), await ekran());
  }
}

// ---------- D5–D7: "Koçun seni tanısın" alt sayfaları (Bugün) ----------
const TANIS = { D5: ['saat'], D6: ['neden'], D7: ['neden', `document.querySelector('#tanis-neden')?.focus(); document.querySelector('#tanis-neden').value = 'Merdiveni nefes nefese kalmadan çıkmak'; document.querySelector('#tanis-neden').dispatchEvent(new Event('input', { bubbles: true }));`] };
for (const [madde, [soru, sonra = '']] of Object.entries(TANIS)) {
  if (!iste(madde)) continue;
  for (const [tema, tad] of TEMALAR) for (const g of GENISLIK) for (const profil of PROF_K) {
    await profilAc(profil, tema, g, 'bugun', { olcek: 1.5, y4: true });
    await js(`(await import('/js/tanis.js')).tanisAc('${soru}'); await new Promise((r) => setTimeout(r, 600)); ${sonra}`);
    await bekle(500);
    await yaz(ad(madde, g, tad, profil), await ekran());
  }
}

// ---------- C21–C29: Ölçüm sekmesi ----------
const OLCUM = {
  C21: '.manken-kart', C22: '.manken-kart', C23: '[data-olculer]', C24: '[data-tur="kompozisyon"]', C25: '[data-tur="kompozisyon"]',
  C26: '[data-tur="kompozisyon"]', C27: '[data-tur="saglik"]', C29: '[data-tur="saglik"]',
};
const mankenBekle = async () => { for (let i = 0; i < 60 && !(await js(`return !!document.querySelector('.m3-svg .m3-etiket') && !document.querySelector('[data-m3-sahne].m3-bekle')`)); i++) await bekle(100); await bekle(1600); await js(`document.querySelectorAll('.m3-ucan').forEach((x) => x.remove())`); };
const olcumMaddeleri = Object.keys(OLCUM).filter(iste);
if (olcumMaddeleri.length || iste('C28')) {
  for (const [tema, tad] of TEMALAR) for (const g of GENISLIK) for (const profil of PROF_C) {
    await profilAc(profil, tema, g, 'vucut');
    await mankenBekle();
    for (const m of olcumMaddeleri) {
      const png = await oge(OLCUM[m]);
      if (png) await yaz(ad(m, g, tad, profil), png);
    }
    // C21 (K3): kadın + Tümü görünümü (aynı profil, cinsiyet kadın, Tümü seçili). C28 birleştirmesinden önce: o sayfadan çıkar
    if (iste('C21')) {
      await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = 'k'; }); localStorage.setItem('denge.manken.tum', '1');`);
      await git(`/?t=${++n}#/vucut`); await bekle(900);
      await mankenBekle();
      const png = await oge('.manken-kart');
      if (png) await yaz(ad('C21', g, tad, profil, 'kadin-tumu'), png);
      await js(`localStorage.setItem('denge.manken.tum', '0');`);
      // Kadın profili geri alınır (C28 erkek profiliyle çekilir)
      if (iste('C28')) { await profilAc(profil, tema, g, 'vucut'); await mankenBekle(); }
    }
    if (iste('C28')) {
      // Kart altı ikili kalıp: Bedenim, Ev kuvvet programı, İlerleme fotoğrafları yan yana
      await bekle(600);
      const parca = [];
      for (const [s, a] of [['[data-beden-kart]', 'Bedenim'], ['[data-tur="kuvvet"]', 'Ev kuvvet'], ['[data-tur="foto"]', 'Fotoğraflar']]) {
        const png = await oge(s);
        if (png) parca.push({ png, ad: a });
      }
      await yaz(ad('C28', g, tad, profil), await birlestir(parca, { olcek: 0.5 }));
    }
  }
}
// C28: kalıbın uygulamadaki diğer yerleri (412 px, iki tema, demo)
if (iste('C28')) {
  const YERLER = [['program', 'daha', `(await import('/js/program.js')).programAc();`, '.sayfa']];
  for (const [tema, tad] of TEMALAR) for (const [yer, rota, ac, sec] of YERLER) {
    await profilAc('demo', tema, 412, rota, { olcek: 1.5 });
    await js(ac).catch(() => {});
    await bekle(900);
    await js(`const s = document.querySelector('.sayfa .sayfa-govde, .sayfa'); s?.querySelector('.satir:last-of-type')?.scrollIntoView({ block: 'center' });`).catch(() => {});
    await bekle(300);
    await yaz(ad('C28', 412, tad, 'demo', yer), await ekran());
  }
}

if (t.hatalar.length) console.log('Konsol hataları:\n' + [...new Set(t.hatalar)].join('\n'));
await t.kapat();
