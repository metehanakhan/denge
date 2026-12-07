#!/usr/bin/env node
// Beden asistanı sohbeti (docs/tasarim/BEDEN_SOHBET.md) onay görüntüleri: girişler (asistan üstü, Bedenim kartı),
// karşılama, marka cevabı ve mini kart, arada kaldım, dar geldi, standart farkı, anlaşılmayan soru, klavye açıkken
// dolu yazma alanı, takip sorulu çok turlu konuşma, "yapay zekâ mısın?", düşünüyor ve yazıyor anları (donmuş kare),
// ana sekmelerde sağ alttaki top ve topun büyük tek görüntüsü (logo-top-gece/gun.png). Profiller yalnız tools/profiller.mjs'tekiler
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
  let so = { mesajlar: [], baglam: {} };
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

// Donmuş kareler: kullanıcı balonu + "düşünüyor" ya da akmakta olan cevap elle eklenir (ekranın kendi HTML'iyle),
// istenen anda bütün animasyonlar durdurulur (görüntü bekleme sırasında kaymasın)
const dondur = (ms) => `${bekleMs(ms)} document.getAnimations().forEach((a) => a.pause());`;
const an = (soru, tur) => `${ac} { const E = await import('/js/bedenSohbetEkran.js'); const S = await import('/js/bedenSohbet.js'); const { store } = await import('/js/store.js');
  const akis = document.querySelector('[data-akis]'); akis.querySelector('[data-bos]')?.remove();
  akis.insertAdjacentHTML('beforeend', E.kullaniciHtml(S.kullaniciMesaji(${JSON.stringify(soru)}), true));
  document.querySelector('.bs-sayfa .sayfa-bas .kt')?.classList.add('${tur}');
  ${tur === 'dusunuyor' ? `akis.insertAdjacentHTML('beforeend', E.dusunuyorHtml()); ${dondur(560)}`
    : `const c = S.cevapla(${JSON.stringify(soru)}, store.get(), {}); akis.insertAdjacentHTML('beforeend', E.asistanHtml(S.asistanMesaji(c), { akis: true })); ${dondur(420)}`} }`;
// Top: büyük tek görüntü (iki tema); altında dört kullanım boyu (karşılama 84, sağ alt 52, mesaj 28, başlık 24) ve
// düşünüyor durumu
const TOP = `const T = await import('/js/asistanTop.js'); const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;align-content:center;gap:56px;background:var(--yuzey-dolu)';
  d.innerHTML = T.topHtml('buyuk', '', '--kt:200px') + '<div style="display:flex;align-items:center;gap:30px">' + T.topHtml('buyuk') + T.topHtml('', '', '--kt:52px') + T.topHtml() + T.topHtml('baslik') + T.topHtml('', 'dusunuyor', '--kt:52px') + '</div>';
  document.body.appendChild(d); ${dondur(1200)}`;
// Sağ alttaki top: ana sekmede (Bugün, Ölçüm); ilk açılışta "Bedenini sor" ipucu da görünür
const sekme = (r) => `location.hash = '#/${r}'; ${bekleMs(900)} window.scrollTo(0, 0); ${bekleMs(300)}`;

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
  { id: 'dusunuyor', hazirla: an("H&M'de bedenim ne?", 'dusunuyor') },
  { id: 'yaziyor', hazirla: an('Yapay zekâ mısın?', 'yaziyor') },
  { id: 'logo-top', tek: true, hazirla: TOP },
  { id: 'top-bugun', genislik: [360, 412], hazirla: sekme('bugun') },
  { id: 'top-olcum', genislik: [360, 412], hazirla: sekme('vucut') },
  // Dokunma: top karşılamadaki büyük topa uçarken (açılışın ortası, donmuş kare) ve varıştan sonra; kapanıp köşeye dönüş
  { id: 'top-ucus', genislik: [412], hazirla: `${sekme('bugun')} await import('/js/bedenEkran.js'); await import('/js/bedenSohbetEkran.js'); document.querySelector('.kt-fab').click(); ${dondur(230)}` },
  { id: 'top-varis', genislik: [412], hazirla: `${sekme('bugun')} document.querySelector('.kt-fab').click(); ${bekleMs(1400)}
    if (document.querySelector('.kt-fab.ucuyor, .kt-bekle')) throw new Error('uçuş bitmedi: ' + [...document.querySelectorAll('.kt-fab.ucuyor, .kt-bekle')].map((x) => x.className).join(' ; ') + ' anim ' + document.getAnimations().filter((a) => a.playState !== 'finished' && a.effect?.getKeyframes?.().some((k) => String(k.transform).includes('translate'))).map((a) => a.playState + '@' + a.currentTime).join(',')); if (!document.querySelector('.bs-bos .kt')) throw new Error('karşılama topu yok');` },
  { id: 'top-donus', genislik: [412], hazirla: `${sekme('bugun')} document.querySelector('.kt-fab').click(); ${bekleMs(1400)} document.querySelector('.bs-sayfa [data-kapat]').click(); ${bekleMs(900)}
    const f = document.querySelector('.kt-fab'); if (f.classList.contains('ucuyor') || getComputedStyle(f).opacity !== '1') throw new Error('top köşeye dönmedi');` },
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
    if (e.tek && (g !== GENISLIK.at(-1) || profil !== PROFIL[0])) continue; // top: tema başına tek görüntü
    if (e.genislik && !e.genislik.includes(g)) continue;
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
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.offsetParent && !kayan(x) && !x.closest('.m3-katman'));
      const y = document.querySelector('.bs-yaz'); const alt = y && y.getBoundingClientRect().bottom > innerHeight + 1 ? ' · yazma alanı ekran dışında' : '';
      return (l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className) + ' < ' + (x.parentElement?.className || x.parentElement?.tagName)).slice(0, 3).join(' | ') : '') + alt`);
    if (tasma) denetim.push(`${e.id} ${profil} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, e.tek ? `${e.id}-${tema}.png` : `${e.id}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/beden-sohbet/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
