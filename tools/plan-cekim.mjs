#!/usr/bin/env node
// 119/plan "Planım" onay görüntüleri, iki temada (gece, gün), 412 px: Bugün kartı, plan yokken, günün akışı, öğünler,
// takviye, alışveriş, aşamalar, kurallar, tahlil, yoğun mod onayı ve açık hâli, içe aktarma önizlemesi, oluşturma
// önizlemesi, hatırlatmalar, hamilelikte günün akışı. Profil yalnız tools/profiller.mjs'teki yapay "demo" (ve "hamile");
// plan yalnız yapay örnek (tests/veri/ornek-plan.md, "Deniz"). Animasyonlar durdurulur.
//   node tools/plan-cekim.mjs [ekran...] [--tema gece|gun] [--genislik 412|360]
//   → docs/tasarim/onay/119-plan/<ekran>-<genişlik>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGenislik] = ['tema', 'genislik'].map(bayrak);
const secili = argv;
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '119-plan');
await mkdir(CIKTI, { recursive: true });

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
// Örnek planı yükler; günün ilk birkaç adımı işaretli (ilerleme halkası ve "şimdi" görünsün)
const planYukle = `{ const P = await import('/js/plan.js'); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); P.planKaydet(P.planCoz(md));
  const st = await import('/js/store.js'); const a = st.anahtar(); const sa = P.simdikiAdim(a); const l = P.gunAdimlari(a);
  for (const x of l.slice(0, Math.max(0, (sa?.index ?? 3) - 1))) P.adimIsaretle(a, x.id, true); }`;
const ac = (bolum) => `${planYukle} { const v = await import('/js/views/plan.js'); v.planimAc({ bolum: '${bolum}' }); } ${ms(700)}`;
const kaydir = (sec) => `{ const e = document.querySelector('${sec}'); e?.scrollIntoView({ block: 'start' }); } ${ms(300)}`;

export const EKRANLAR = [
  { id: 'bugun-karti', hazirla: `${planYukle} ${ms(600)} { const k = document.querySelector('.pl-bugun'); k?.scrollIntoView({ block: 'center' }); } ${ms(300)}` },
  { id: 'bos', hazirla: `{ const P = await import('/js/plan.js'); P.planSil(); const v = await import('/js/views/plan.js'); v.planimAc(); } ${ms(700)}` },
  { id: 'bugun', hazirla: ac('bugun') },
  { id: 'bugun-akis', hazirla: `${ac('bugun')} ${kaydir('.pl-adim.simdi')}` },
  { id: 'ogunler', hazirla: ac('ogunler') },
  { id: 'ogunler-ara', hazirla: `${ac('ogunler')} ${kaydir('[data-pl-grup-ic="ara"]')}` },
  { id: 'takviye', hazirla: ac('takviye') },
  { id: 'alisveris', hazirla: `${ac('alisveris')} { const l = document.querySelectorAll('[data-pl-alis]'); l[0]?.click(); ${ms(150)} document.querySelectorAll('[data-pl-alis]')[2]?.click(); } ${ms(400)}` },
  { id: 'asamalar', hazirla: ac('asamalar') },
  { id: 'kurallar', hazirla: ac('kurallar') },
  { id: 'tahlil', hazirla: ac('tahlil') },
  { id: 'yogun-onay', hazirla: ac('yogun-mod') },
  { id: 'yogun-onay-alt', hazirla: `${ac('yogun-mod')} ${kaydir('.pl-yogun-onay .pl-dugmeler')}` },
  { id: 'yogun-acik', hazirla: `${planYukle} { const P = await import('/js/plan.js'); P.yogunAc(); const v = await import('/js/views/plan.js'); v.planimAc({ bolum: 'yogun-mod' }); } ${ms(700)}` },
  { id: 'ice-aktar', hazirla: `{ const v = await import('/js/views/plan.js'); v.iceAktarAc(); ${ms(500)} const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); document.querySelector('[data-pl-yapistir]').value = md; document.querySelector('[data-pl-onizle]').click(); } ${ms(500)} ${kaydir('.pl-onizleme')}` },
  { id: 'olustur', hazirla: `{ const v = await import('/js/views/plan.js'); v.olusturOnizle({ kalkis: '07:00', yatis: '23:00', ogunSayisi: 3, hareket: { gunSayisi: 3, turler: ['yuruyus', 'agirlik'] } }); } ${ms(700)}` },
  { id: 'hatirlatmalar', hazirla: `${ac('bugun')} document.querySelector('[data-pl-hatirlatma]')?.click(); ${ms(400)} { const l = document.querySelectorAll('[data-pl-hat]'); l[0]?.click(); ${ms(100)} document.querySelectorAll('[data-pl-hat]')[3]?.click(); } ${ms(400)}` },
  { id: 'hamile-bugun', profil: 'hamile', hazirla: `${ac('bugun')} ${kaydir('.pl-akis-kutu')}` },
];
const GENISLIK = [412, 360].filter((x) => (sGenislik ? x === Number(sGenislik) : x === 412));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const tema of TEMA) for (const g of GENISLIK) {
  for (const e of ekranlar) {
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, e.profil || 'demo', tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/bugun`); await bekle(1200);
    await js(`document.querySelector('.hk-kapat')?.click(); const T = await import('/js/mebraTop.js').catch(() => null); T?.ipucuGizle?.(); return true;`); await bekle(200);
    try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: hazırlık ${x.message}`); }
    await js(`document.getAnimations().forEach((a) => a.finish?.()); return true;`).catch(() => {});
    await bekle(300);
    const tasma = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1) || document.querySelector('#icerik');
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s.parentElement; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.getClientRects().length && !kayan(x));
      const kucuk = [...s.querySelectorAll('button, [role="switch"], label.dugme')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.height && (r.height < 43.5 || r.width < 43.5) && !x.closest('.cip-sira') && x.closest('[class*="pl-"]'); });
      return [l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className)).slice(0, 3).join(' | ') : '',
        kucuk.length ? kucuk.length + ' dokunma alanı 44 px altında: ' + kucuk.map((x) => x.className + ' ' + Math.round(x.getBoundingClientRect().height)).slice(0, 3).join(' | ') : ''].filter(Boolean).join('; ')`);
    if (tasma) denetim.push(`${e.id} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${g}-${tema}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${tema}, ${g} tamam\n`);
}
console.log(`${sayi} görüntü, docs/tasarim/onay/119-plan/; konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
