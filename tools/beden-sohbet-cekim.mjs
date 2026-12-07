#!/usr/bin/env node
// Beden asistanı sohbeti (docs/tasarim/BEDEN_SOHBET.md) onay görüntüleri: girişler (asistan üstü, Bedenim kartı),
// karşılama, marka cevabı ve mini kart, arada kaldım, dar geldi, standart farkı, anlaşılmayan soru, klavye açıkken
// dolu yazma alanı, takip sorulu çok turlu konuşma ve "yapay zekâ mısın?". Profiller yalnız tools/profiller.mjs'tekiler
// ("yeni" ve yapay "beden-yapay"); kimsenin ölçüsü değil. Önceki turlar motorla geçmişe yazılır, son soru gerçek
// arayüzden (yazma alanı + Gönder) sorulur; görüntü akış bittikten sonra alınır.
//   node tools/beden-sohbet-cekim.mjs [ekran...] [--genislik 360|390|412] [--tema gece|gun] [--profil yeni|beden-yapay] [--kok <klasör>]
//   → docs/tasarim/onay/beden-sohbet/<ekran>-<genişlik>-<gece|gun>-<profil>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sGenislik, sTema, sProfil, sKok] = ['genislik', 'tema', 'profil', 'kok'].map(bayrak);
const secili = argv;
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden-sohbet');
await mkdir(CIKTI, { recursive: true });

const bekleMs = (ms) => `await new Promise((r) => setTimeout(r, ${ms}));`;
// Önceki turlar: motor aynı sırayla cevaplar, geçmiş s.beden.sohbet'e yazılır (arayüzün yaptığı gibi)
const gecmis = (sorular) => `{ const S = await import('/js/bedenSohbet.js'); const { store } = await import('/js/store.js');
  let so = S.mesajEkle({ mesajlar: [], baglam: {} }, S.asistanMesaji(S.acilis(store.get(), {})));
  for (const q of ${JSON.stringify(sorular)}) {
    const c = S.cevapla(q, store.get(), so.baglam);
    store.guncelle((s) => { if (c.kayit) S.kayitUygula(s, c.kayit); });
    so = S.mesajEkle(S.mesajEkle(so, S.kullaniciMesaji(q)), S.asistanMesaji(c)); so.baglam = c.baglam;
  }
  store.guncelle((s) => { s.beden = { ...(s.beden || {}), sohbet: { mesajlar: so.mesajlar, baglam: so.baglam } }; }); }`;
const ac = `const m = await import('/js/bedenEkran.js'); await m.bedenSohbetiAc(); ${bekleMs(500)}`;
const yaz = (v) => `{ const g = document.querySelector('[data-girdi]'); g.focus(); g.value = ${JSON.stringify(v)}; g.dispatchEvent(new Event('input', { bubbles: true })); }`;
const sor = (v) => `${yaz(v)} document.querySelector('[data-gonder]').click(); ${bekleMs(2200)}`;
const sohbet = (onceki, son) => `${onceki.length ? gecmis(onceki) : ''} ${ac} ${son ? sor(son) : ''}`;
const asistan = `const m = await import('/js/bedenEkran.js'); m.bedenAsistaniAc(); ${bekleMs(500)}`;
const bedenim = `location.hash = '#/vucut'; ${bekleMs(700)} document.querySelector('[data-olcum-bolum="beden"]')?.click(); for (let i = 0; i < 30 && document.querySelector('[data-beden-ozet] .iskelet-satir'); i++) ${bekleMs(100)} ${bekleMs(300)}`;

export const EKRANLAR = [
  { id: 'giris-asistan', hazirla: asistan, kaydir: `document.querySelector('.sayfa-arka:last-of-type .sayfa-govde')?.scrollTo(0, 0);` },
  { id: 'giris-bedenim', hazirla: bedenim, kaydir: `document.querySelector('[data-beden-ozet]')?.closest('.kart')?.scrollIntoView({ block: 'center' });` },
  { id: 'karsilama', hazirla: sohbet([], null) },
  { id: 'marka-kart', hazirla: sohbet([], "H&M'de bedenim ne?") },
  { id: 'arada', hazirla: sohbet(["LC Waikiki'de bedenim ne?"], 'İki beden arasında kaldım, hangisini alayım?') },
  { id: 'dar-geldi', hazirla: sohbet([], "Nike'tan aldığım XL dar geldi") },
  { id: 'standart-fark', hazirla: sohbet([], 'Neden standart bedenim büyük çıkıyor?') },
  { id: 'anlasilmadi', hazirla: sohbet([], 'flörp blap zort') },
  // Klavye: görünüm yüksekliği klavye kadar (≈ 300 px) kısaltılır; yazma alanı dolu ve odakta
  { id: 'klavye', klavye: 300, hazirla: `${sohbet(["H&M'de bedenim ne?"], null)} ${yaz("Mavi'de jean bedenim ne, W kaç L kaç?")} ${bekleMs(300)}` },
  { id: 'takip', hazirla: sohbet(["Zara'da bedenim ne?", 'peki pantolonda?', "ya Nike'ta?"], 'bir büyüğü?') },
  { id: 'yapay-zeka', hazirla: sohbet(["H&M'de bedenim ne?"], 'yapay zekâ mısın?') },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'beden-yapay'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  for (const e of ekranlar) {
    await boyut(g, YUKSEKLIK[g] - (e.klavye || 0), 2, true);
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/vucut`); await bekle(900);
    await js(`document.querySelector('.hk-kapat')?.click(); return true;`); await bekle(200);
    try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${profil} ${tema} ${g}: hazırlık ${x.message}`); }
    await bekle(400);
    if (e.kaydir) { await js(e.kaydir); await bekle(400); }
    const tasma = await js(`const s = document.querySelector('.sayfa-arka:last-of-type .sayfa') || document.querySelector('#icerik') || document.body;
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x));
      const y = document.querySelector('.bs-yaz'); const alt = y && y.getBoundingClientRect().bottom > innerHeight + 1 ? ' · yazma alanı ekran dışında' : '';
      return (l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.className.baseVal ?? x.className).slice(0, 3).join(' | ') : '') + alt`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/beden-sohbet/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
