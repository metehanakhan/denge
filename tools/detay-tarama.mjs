#!/usr/bin/env node
// Detay cilası taraması (17 Aralık, koordinatör: "kalite detaylarda saklıdır"). Her ekranda, 360 ve 412 px, Gece ve Gün:
//   binme      iki farklı öğenin yazısı üst üste (binme-tarama.mjs BINME_JS)
//   tasma      sayfa yatayda taşıyor ya da öğe ekranın dışına çıkıyor
//   hedef      dokunulabilir öğe 44 × 44 px'ten küçük (WCAG 2.5.5 / Material 48 dp; satır içi metin bağlantıları hariç)
//   sayi       binlik ayıracı eksik sayı (1990 kcal gibi; yıl ve saat hariç)
//   kesik      metin "…" ile kesiliyor (text-overflow: ellipsis ve içerik sığmıyor)
//   kontrast   küçük yazıda kontrast 4,5'in altında (WCAG AA; düz zemin bulunabilen yazılar)
// Yalnız yapay profiller (tools/profiller.mjs). Çıktı: özet ve sorun listesi; --json dosya yazar.
//   node tools/detay-tarama.mjs [--sadece ad1,ad2] [--genislik 360] [--tema gece|gun] [--json cikti.json] [--tur binme,hedef]
import { writeFile } from 'node:fs/promises';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { BINME_JS } from './binme-tarama.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); return i < 0 ? null : argv[i + 1]; };
const sadece = bayrak('sadece') ? new Set(bayrak('sadece').split(',')) : null;
const GENISLIK = bayrak('genislik') ? [Number(bayrak('genislik'))] : [360, 412];
const TEMA = bayrak('tema') ? [bayrak('tema')] : ['gece', 'gun'];
const TUR = bayrak('tur') ? new Set(bayrak('tur').split(',')) : null;
const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;

const DAHA = ['profil', 'hesap', 'modlar', 'program', 'su', 'hatirlatma', 'tercih', 'ortak', 'hc', 'adim', 'gorunum', 'haftalik', 'kutuphane', 'tarifler',
  'yemeklerim', 'beden', 'magaza', 'eger', 'kartlar', 'rapor', 'csv', 'yardim', 'hakkinda'];
const PLANIM = ['bugun', 'ogunler', 'takviye', 'alisveris', 'asamalar', 'kurallar', 'tahlil', 'yogun-mod'];
export const SAHNELER = [
  { ad: 'bugun', rota: 'bugun' }, { ad: 'ogunler', rota: 'ogunler' },
  ...['ozet', 'kilo', 'beslenme', 'vucut'].map((x) => ({ ad: `ilerleme-${x}`, rota: `ilerleme?sekme=${x}` })),
  { ad: 'olcum', rota: 'vucut' }, { ad: 'daha', rota: 'daha' },
  // İlk gün ve tek veri noktası: grafiklerin boş ve tek nokta hâlleri
  ...['bugun', 'ilerleme?sekme=ozet', 'ilerleme?sekme=kilo', 'ilerleme?sekme=beslenme', 'ilerleme?sekme=vucut', 'vucut'].map((r) => ({ ad: `tarti1-${r.replace(/\W.*sekme=/, '-')}`, rota: r, profil: 'tarti-1' })),
  ...['bugun', 'ilerleme?sekme=kilo'].map((r) => ({ ad: `tarti7-${r.replace(/\W.*sekme=/, '-')}`, rota: r, profil: 'tarti-7' })),
  ...DAHA.map((x) => ({ ad: `daha-${x}`, rota: 'daha', ac: `document.querySelector('[data-e="${x}"]')?.click();` })),
  ...PLANIM.map((x) => ({ ad: `planim-${x}`, rota: 'daha', plan: true, ac: `const v = await import('/js/views/plan.js'); v.planimAc(); ${ms(700)} document.querySelector('[data-pl-bolum="${x}"]')?.click();` })),
  { ad: 'haftanin-ozeti', rota: 'bugun', ac: `const m = await import('/js/program.js'); m.haftaOzetiAc(undefined, { isaretle: false });` },
  { ad: 'program-gunleri', rota: 'bugun', ac: `const m = await import('/js/program.js'); m.programAc();` },
  { ad: 'planim-30-gun', rota: 'bugun', ac: `const m = await import('/js/planEkran.js'); m.planAc();` },
  { ad: 'saglik', rota: 'vucut', ac: `document.querySelector('[data-olcum-sekme="saglik"], [data-sekme="saglik"]')?.click();` },
];

// Sayfada çalışır: diğer denetimler
const DETAY_JS = `(() => {
  const W = innerWidth, sonuc = [];
  const ad = (e) => { const c = (typeof e.className === 'string' ? e.className : e.className?.baseVal || '').trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.'); return e.tagName.toLowerCase() + (c ? '.' + c : '') + (e.dataset && Object.keys(e.dataset)[0] ? '[data-' + Object.keys(e.dataset)[0].replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()) + ']' : ''); };
  const metin = (e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 36);
  const gorunur = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } const o = document.elementFromPoint(Math.min(W - 1, Math.max(0, r.left + r.width / 2)), r.top + r.height / 2); return !!o && (o === e || e.contains(o) || o.contains(e)); };
  // tasma
  if (document.documentElement.scrollWidth > W + 1) sonuc.push(['tasma', 'sayfa', 'scrollWidth ' + document.documentElement.scrollWidth + ' > ' + W]);
  // hedef
  const tik = document.querySelectorAll('button, a[href], [role="button"], [role="tab"], [role="switch"], input:not([type="hidden"]), select, summary, label.cip, [data-tum], [tabindex="0"]');
  const goruldu = new Set();
  for (const e of tik) {
    if (!gorunur(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.right > W + 1 && !e.closest('[class*="kaydir"], .cip-sira, .sekme-cubugu, [style*="overflow"]')) { const sc = e.closest('*'); let kay = false; for (let x = e.parentElement; x; x = x.parentElement) { const s = getComputedStyle(x); if (/(auto|scroll)/.test(s.overflowX)) { kay = true; break; } } if (!kay) sonuc.push(['tasma', ad(e), metin(e) + ' sağ kenar ' + Math.round(r.right)]); }
    const satirIci = e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p, li, span');
    if (satirIci) continue;
    // Görünür kutu küçük olsa da dokunma alanı genişletilmiş olabilir (::before/::after inset negatif). Yaklaşık: kutu + 8 px tolerans yok; yalnız ham kutu.
    // Etkin dokunma alanı: merkezden 22 px uzaktaki dört nokta öğeye (ya da ::before/::after genişletmesine) düşüyor mu
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const vurur = (x, y) => { if (x < 0 || x >= W) return true; const o = document.elementFromPoint(x, y); return !!o && (o === e || e.contains(o)); };
    const etkinG = r.width >= 44 || (vurur(cx - 21.5, cy) && vurur(cx + 21.5, cy));
    const etkinY = r.height >= 44 || (vurur(cx, cy - 21.5) && vurur(cx, cy + 21.5));
    if (!etkinG || !etkinY) {
      const k = ad(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height);
      if (!goruldu.has(k)) { goruldu.add(k); sonuc.push(['hedef', ad(e), metin(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)]); }
    }
  }
  // sayi, kesik, kontrast: yazı düğümleri
  const yuru = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
  const renk = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const zemin = (e) => { let ust = null; const katman = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage !== 'none' && !/url\\(/.test(s.backgroundImage) && x !== document.documentElement) return null; if (s.backgroundImage !== 'none' && /url\\(/.test(s.backgroundImage)) return null; if (s.backdropFilter && s.backdropFilter !== 'none') { /* buzlu cam: arkası bilinmez */ } const c = renk(s.backgroundColor); if (c && c.a > 0) { katman.push(c); if (c.a >= 0.99) break; } } if (!katman.length) return null; let z = katman.pop(); if (z.a < 0.99) z = { r: 255, g: 255, b: 255, a: 1 }; while (katman.length) { const c = katman.pop(); z = { r: c.r * c.a + z.r * (1 - c.a), g: c.g * c.a + z.g * (1 - c.a), b: c.b * c.a + z.b * (1 - c.a), a: 1 }; } return z; };
  const kontrastGoruldu = new Set();
  for (let n = yuru.nextNode(); n; n = yuru.nextNode()) {
    const e = n.parentElement;
    if (!e || e.closest('script, style, svg, .gizli-metin, [aria-hidden="true"], .tur-kok, input, textarea, details:not([open]) > :not(summary)')) continue;
    const t = n.textContent.trim();
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    // sayi: 4+ haneli sayı, ayıraçsız (yıl 1900–2099 ve saat/tarih değil, ondalık değil)
    for (const m of t.matchAll(/(?<![\\d.,:\\/-])(\\d{4,})(?![\\d.,:\\/])/g)) {
      const v = +m[1]; if (v >= 1900 && v <= 2099) continue;
      if (/\\b(EN|ISO|IEC)\\s*$/.test(t.slice(0, m.index)) || e.closest('.pl-takviye, [data-pl-icerik], .plan-icerik')) continue; // standart adı; kullanıcının kendi plan metni
      sonuc.push(['sayi', ad(e), t.slice(0, 60)]);
    }
    // kesik
    if (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1 && gorunur(e)) sonuc.push(['kesik', ad(e), t.slice(0, 50)]);
    // kontrast (opaklık atalarda 1 ise; küçük yazı < 18,66 px kalın değil ya da < 24 px)
    let op = 1; for (let x = e; x && x !== document.body; x = x.parentElement) op *= +getComputedStyle(x).opacity;
    const fs = parseFloat(s.fontSize), kalin = +s.fontWeight >= 600;
    const buyuk = fs >= 24 || (kalin && fs >= 18.66);
    const c = renk(s.color), z = zemin(e);
    if (c && z && op > 0.95) {
      const cc = { r: c.r * c.a + z.r * (1 - c.a), g: c.g * c.a + z.g * (1 - c.a), b: c.b * c.a + z.b * (1 - c.a) };
      const L1 = lum(cc), L2 = lum(z), oran = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const esik = buyuk ? 3 : 4.5;
      if (oran < esik && gorunur(e)) { const k = ad(e) + Math.round(oran * 10); if (!kontrastGoruldu.has(k)) { kontrastGoruldu.add(k); sonuc.push(['kontrast', ad(e), t.slice(0, 40) + ' oran ' + oran.toFixed(2) + ' (' + Math.round(fs) + ' px)']); } }
    }
  }
  return sonuc;
})()`;

if (process.argv[1]?.endsWith('detay-tarama.mjs')) {
  const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 });
  const tum = [];
  let n = 0;
  for (const sh of SAHNELER) {
    if (sadece && !sadece.has(sh.ad)) continue;
    for (const tema of TEMA) for (const g of GENISLIK) {
      try {
        await t.boyut(g, 915, 1, true);
        await t.git(`/?h=${++n}#/daha`); await bekle(250);
        await profilYukle(t.js, sh.profil || 'yolculuk-15', tema === 'gece' ? 'koyu' : 'acik');
        if (sh.plan) await t.js(`const P = await import('/js/plan.js'); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); P.planKaydet(P.planCoz(md)); return 1`);
        await t.git(`/?c=${++n}#/${sh.rota}`); await bekle(1100);
        await t.js(`document.querySelector('.hk-kapat')?.click(); try { const T = await import('/js/mebraTop.js'); T.ipucuGizle?.(); } catch {} return 1`).catch(() => {});
        if (sh.ac) { await t.js(`${sh.ac} return 1`); await bekle(900); }
        await t.js(`document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return 1`).catch(() => {});
        const h = await t.js(`const gv = [...document.querySelectorAll('.sayfa-govde')].pop(); return Math.max(document.documentElement.scrollHeight, gv ? gv.scrollHeight + 200 : 0)`);
        await t.boyut(g, Math.min(6000, Math.max(915, h)), 1, true); await bekle(450);
        const binme = (await t.js(`return ${BINME_JS}`)).map((x) => ['binme', '', x]);
        const diger = await t.js(`return ${DETAY_JS}`);
        for (const [tur, oge, ayr] of [...binme, ...diger]) if (!TUR || TUR.has(tur)) tum.push({ sahne: sh.ad, tema, g, tur, oge, ayr });
      } catch (x) { tum.push({ sahne: sh.ad, tema, g, tur: 'hata', oge: '', ayr: x.message.slice(0, 120) }); }
    }
    process.stdout.write(`  ${sh.ad}\n`);
  }
  await t.kapat();
  // Özet: tür başına sayı; aynı öğe + ayrıntı birden çok tema/genişlikte tek satır
  const grup = new Map();
  for (const x of tum) { const k = `${x.tur}|${x.sahne}|${x.oge}|${x.ayr.replace(/\d+(\.\d+)?×\d+/, '')}`; const v = grup.get(k) || { ...x, yer: [] }; v.yer.push(`${x.tema} ${x.g}`); grup.set(k, v); }
  const say = {}; for (const v of grup.values()) say[v.tur] = (say[v.tur] || 0) + 1;
  console.log('\nÖzet (benzersiz):', JSON.stringify(say));
  for (const tur of ['hata', 'binme', 'tasma', 'sayi', 'kesik', 'kontrast', 'hedef']) {
    const l = [...grup.values()].filter((v) => v.tur === tur);
    if (!l.length) continue;
    console.log(`\n## ${tur} (${l.length})`);
    for (const v of l.slice(0, tur === 'hedef' ? 400 : 200)) console.log(`  ${v.sahne}: ${v.oge} ${v.ayr} [${[...new Set(v.yer)].join(', ')}]`);
  }
  if (bayrak('json')) await writeFile(bayrak('json'), JSON.stringify([...grup.values()], null, 1));
  process.exit(0);
}
