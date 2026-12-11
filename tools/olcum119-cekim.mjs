#!/usr/bin/env node
// 119/olcum onay görüntüleri (CLAUDE.md "Tasarım onayı"): Ölçüm sekmesi ve ondan açılanlar; ÖNCE ve SONRA, iki temada
// (gece = koyu, gün = açık), 412 ve 360 px. Profiller yalnız tools/profiller.mjs'teki yapay olanlar.
//   node tools/olcum119-cekim.mjs <once|sonra> [sahne...] [--tema gece|gun] [--genislik 412|360] [--profil demo,yeni]
//   → docs/tasarim/onay/119-olcum/<sahne>-<profil>-<once|sonra>-<genişlik>-<gece|gun>.png
// Sahneler: olculer (Ölçüler bölümü, sayfanın tamamı), ilk (ilk ekran), liste (Ölçülerim ve Ayrıntı açık), beden, saglik,
//   giris (bel için ölçüm modu, "ölç" aşaması), sonuc (bel kaydedildikten sonra), giyim (pantolon beli alt sayfası),
//   bolge (mankende bel etiketine dokunulmuş hâl), tansiyon (tansiyon alt sayfası)
// Saat 13:00'e sabitlenir; Mebran'ın topu köşeye oturduktan sonra çekilir. Yatay taşma ve konsol hatası denetlenir.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGenislik, sProfil, sKok] = ['tema', 'genislik', 'profil', 'kok'].map(bayrak); // --kok: başka bir kod ağacını sun (ÖNCE için git archive)
const [evre, ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/olcum119-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '119-olcum');
await mkdir(CIKTI, { recursive: true });

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
// Sahne: rota, profiller, tam (sayfanın tamamı), hazirla (ek adım; sayfa açıldıktan sonra)
const SAHNELER = {
  olculer: { rota: 'vucut', profil: ['demo', 'yeni', 'beden-yapay', 'hamile'], tam: true },
  ilk: { rota: 'vucut', profil: ['demo', 'yeni'] },
  beden: { rota: 'vucut?bolum=beden', profil: ['demo', 'beden-yapay'], tam: true },
  saglik: { rota: 'vucut?bolum=saglik', profil: ['demo', 'tansiyon-yuksek', 'tansiyon-acil', 'hamile'], tam: true },
  giris: { rota: 'vucut', profil: ['demo', 'yeni'], hazirla: `(await import('/js/olcumModu.js')).olcumAc('bel'); ${ms(1200)}` },
  sonuc: { rota: 'vucut', profil: ['demo'], hazirla: `(await import('/js/olcumModu.js')).olcumAc('bel'); ${ms(1000)} document.querySelector('[data-om-kaydet]')?.click(); ${ms(1200)}` },
  giyim: { rota: 'vucut?bolum=beden', profil: ['beden-yapay'], hazirla: `(await import('/js/views/vucut.js')).bolgeAc('pantolonBel'); ${ms(900)}` },
  bolge: { rota: 'vucut', profil: ['demo'], tam: true, hazirla: `for (let i = 0; i < 40 && !document.querySelector('.m3-svg .m3-etiket'); i++) ${ms(100)}
    document.querySelector('.m3-svg .m3-etiket[data-bolge="karin"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); ${ms(900)}` },
  tansiyon: { rota: 'vucut?bolum=saglik', profil: ['tansiyon-yuksek'], hazirla: `document.querySelector('[data-saglik-ac="tansiyon"]')?.click(); ${ms(1000)}` },
  // Ölçülerim ve Ayrıntı açık (sayfanın tamamı)
  liste: { rota: 'vucut', profil: ['demo'], tam: true, hazirla: `for (const d of document.querySelectorAll('[data-olculer], .vk-ayrinti')) d.open = true; ${ms(500)}` },
};
const GENISLIK = sGenislik ? [Number(sGenislik)] : [412];
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 412: 915 };
const adlar = secili.length ? secili : Object.keys(SAHNELER);

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
const kaldir = await saatSabitle(t, 13);
let n = 0, sayi = 0;
const denetim = [];
const SAKIN = `document.querySelector('.hk-kapat')?.click(); document.querySelector('.tur-kok')?.remove();
  { const T = await import('/js/mebraTop.js'); for (let i = 0; i < 80 && T.T.durum !== 'kose' && T.T.durum !== 'gizli'; i++) ${ms(100)} T.ipucuGizle?.(); }
  ${ms(400)} return true;`;
const DONDUR = `document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return true;`;
for (const ad of adlar) {
  const e = SAHNELER[ad];
  if (!e) { console.error('Bilinmeyen sahne: ' + ad); continue; }
  const profiller = sProfil ? e.profil.filter((p) => sProfil.split(',').includes(p)) : e.profil;
  for (const profil of profiller) for (const tema of TEMA) for (const g of GENISLIK) {
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    await js(`const { store, anahtar } = await import('/js/store.js'); const a = anahtar(); store.sessiz((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: false, ipucu: { gun: a, n: 99, son: Date.now() } }; }); return true;`);
    await git(`/?c=${++n}#/${e.rota}`); await bekle(1400);
    try { await js(SAKIN); } catch (x) { denetim.push(`${ad} ${profil} ${tema} ${g}: sakin ${x.message}`); }
    if (e.hazirla) { try { await js(e.hazirla + '; return true;'); } catch (x) { denetim.push(`${ad} ${profil} ${tema} ${g}: hazırlık ${x.message}`); } }
    await bekle(500);
    await js(DONDUR).catch(() => {});
    const tasma = await js(`const s = document.querySelector('.sayfa:last-of-type') || document.querySelector('#icerik');
      const kayan = (x) => { for (let e = x.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...document.querySelectorAll('#icerik *, .sayfa *')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.getClientRects().length && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className)).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${ad} ${profil} ${tema} ${g}: ${tasma}`);
    const dosya = `${ad}-${profil}-${evre}-${g}-${tema}`;
    if (e.tam) {
      const h = Math.min(await js('return Math.ceil(document.documentElement.scrollHeight)'), 7000);
      await boyut(g, Math.max(h, YUKSEKLIK[g]), 1, true); await bekle(700);
      await js(DONDUR).catch(() => {});
    }
    await writeFile(join(CIKTI, dosya + '.png'), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${ad} ✓\n`);
}
await kaldir();
console.log(`${sayi} görüntü → docs/tasarim/onay/119-olcum/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length ? 1 : 0);
