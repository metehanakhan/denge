#!/usr/bin/env node
// Mebra (docs/tasarim/MEBRA.md) onay görüntüleri, iki temada: ana sayfadaki top ve ipucu balonu, karşılama, düşünme,
// cevap, su bardakları, tarif eklendi, tartı dokunuşu, bugünün adımları, tarif kartı (malzemeler ve hazırlanış),
// çalışan zamanlayıcı, pişirme adımı. Profil yalnız tools/profiller.mjs'teki yapay "demo". Sorular gerçek arayüzden
// (yazma alanı + Gönder) sorulur; görüntü akış bittikten sonra alınır. Donmuş kareler için animasyonlar durdurulur.
//   node tools/mebra-cekim.mjs [ekran...] [--tema gece|gun] [--genislik 360|412] [--cikti <docs/tasarim/onay altındaki klasör>]
//   → docs/tasarim/onay/mebra/<ekran>-<genişlik>-<gece|gun>.png (119/mebran-plan: --cikti 119-mebran-plan)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGenislik, sCikti] = ['tema', 'genislik', 'cikti'].map(bayrak);
const secili = argv;
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', sCikti || 'mebra');
await mkdir(CIKTI, { recursive: true });

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const dondur = (n) => `${ms(n)} document.getAnimations().forEach((a) => a.pause());`;
const ac = `{ const T = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (T.T.durum !== 'kose' || T.T.mesgul); i++) ${ms(100)} await T.sohbetiAc(); ${ms(1300)} }`;
const yaz = (v) => `{ const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(v)}; g.dispatchEvent(new Event('input', { bubbles: true })); }`;
const sor = (v, bekleMs = 4500) => `${yaz(v)} document.querySelector('[data-mb-gonder]').click(); ${ms(bekleMs)}`;
const enAlt = `{ const a = document.querySelector('.mb-akis'); a.scrollTop = a.scrollHeight; } ${ms(300)}`;
const sonKart = (sec) => `document.querySelectorAll('.mb-akis ${sec}')`;
// Tur: hareket azaltılmış gibi atlanır (köşeye hemen), yoksa ilk açılış turu biter
const kose = `{ const T = await import('/js/mebraTop.js'); for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) ${ms(100)} }`;
// 118/hareket: köşedeki topu boşta oyunlardan alıkoy (mesgul), oynayanı bitir, ipucu balonunu gizle; blok açık kalır
// 119/mebran-plan: yapay "Deniz" planı (tests/veri/plan-ornek.mjs); gerçek kişi yok
const planKoy = `{ const P = await import('/tests/veri/plan-ornek.mjs'); const { store } = await import('/js/store.js'); store.guncelle((s) => { s.plan = P.ornekPlan(); }); }`;
const topSabit = `{ const T = await import('/js/mebraTop.js'); T.T.mesgul = true; for (let i = 0; i < 60 && T.oynuyor(); i++) ${ms(100)} T.ipucuGizle(); T.suzmeDur();`;

export const EKRANLAR = [
  { id: 'top-bugun', hazirla: `${kose} ${ms(400)} document.querySelector('.mb-ipucu')?.setAttribute('hidden', ''); document.querySelector('.mb-ipucu')?.classList.remove('gor');` },
  { id: 'ipucu', hazirla: `${kose} { const T = await import('/js/mebraTop.js'); const { store } = await import('/js/store.js'); store.sessiz((s) => { if (s.mebra) delete s.mebra.ipucu; }); await T.ipucuGoster(); } ${ms(900)}` },
  { id: 'karsilama', hazirla: `${ac} ${ms(600)}` },
  { id: 'dusunuyor', hazirla: `${ac} ${yaz('Bugün ne yapayım?')} document.querySelector('[data-mb-gonder]').click(); ${dondur(1500)}` },
  { id: 'cevap', hazirla: `${ac} ${sor('Kilom neden durdu?')} ${enAlt}` },
  { id: 'su', hazirla: `${ac} ${sor('Suyum ne durumda?')} { const b = ${sonKart('.mb-bardak:not(.dolu)')}[0]; b?.click(); } ${ms(900)} ${enAlt}` },
  { id: 'tarif-eklendi', hazirla: `${ac} ${sor('Akşama ne yesem?')} { const b = ${sonKart('.mb-tarif-ekle')}[0]; b?.click(); } ${ms(1300)} ${enAlt}` },
  { id: 'tarti-dokunus', hazirla: `${ac} ${sor('Kilom nasıl gidiyor?')} ${ms(1500)} { const k = document.querySelector('.mb-w-tarti'); k?._goster?.(9); } ${ms(300)} ${enAlt}` },
  { id: 'bugun-adimlar', hazirla: `${ac} ${sor('Bugün ne yapayım?')} { const m = ${sonKart('.mb-madde')}; m[0]?.click(); } ${ms(900)} ${enAlt}` },
  { id: 'tarif-malzeme', hazirla: `${ac} ${sor('Mercimek çorbası tarifi', 8000)} { const m = ${sonKart('.mb-td-m')}; m[0]?.click(); m[2]?.click(); } ${ms(700)} ${enAlt}` },
  { id: 'tarif-hazirlanis', hazirla: `${ac} ${sor('Mercimek çorbası tarifi', 8000)} { const k = document.querySelector('.mb-w-td'); k?._sekme?.(1); } ${ms(700)} ${enAlt}` },
  { id: 'zamanlayici', hazirla: `${ac} ${sor('Kısır nasıl yapılır?', 8000)} { const k = document.querySelector('.mb-w-td'); k?._sekme?.(1); ${ms(500)} const z = k?.querySelector('.mb-zaman'); z?._baslat?.(161); } ${ms(1200)} { const z = document.querySelector('.mb-w-td .mb-zaman'); z?.scrollIntoView({ block: 'center' }); } ${ms(300)}` },
  { id: 'salata', hazirla: `${ac} ${sor('Salata öner')} ${ms(1500)} ${enAlt}` },
  { id: 'tarif-yok', hazirla: `${ac} ${sor('Lazanya tarifi')} ${ms(1500)} ${sor('Bunları beğenmedim')} ${enAlt}` },
  { id: 'yazarak-kayit', hazirla: `${ac} ${sor('2 yumurta 1 simit yedim')} ${enAlt}` },
  { id: 'yazarak-kaydedildi', hazirla: `${ac} ${sor('2 yumurta 1 simit yedim')} document.querySelector('.mb-yk-kaydet')?.click(); ${ms(1200)} ${enAlt}` },
  { id: 'ozet-hafta', hazirla: `${ac} ${sor('Haftam nasıl geçti?')} ${enAlt}` },
  { id: 'menu', hazirla: `${ac} ${sor('Yarının menüsü', 6000)} ${enAlt}` },
  { id: 'alisveris', hazirla: `${ac} ${sor('Yarının menüsü', 6000)} ${sor('Alışveriş listesi')} ${enAlt}` },
  { id: 'aliskanlik', hazirla: `${ac} ${sor('Alışkanlıklarım neler?')} ${enAlt}` },
  // 1.17 (117/beden): mağaza modu, hedef kıyafet, kutlama, ruh hâli
  { id: 'magaza', hazirla: `${ac} ${sor("Şu an LCW'deyim")} ${enAlt}` },
  { id: 'hedef-kiyafet', hazirla: `${ac} ${sor('Hedefim L beden gömlek')} ${ms(900)} ${enAlt}` },
  { id: 'kutlama', hazirla: `${ac} ${ms(900)}` },
  { id: 'ruh-hali', hazirla: `${ac} ${sor('Ruh hâlimi kaydet')} ${ms(900)} ${enAlt}` },
  { id: 'ruh-kaydi', hazirla: `${ac} ${sor('Ruh hâlimi kaydet')} ${ms(900)} { const c = [...document.querySelectorAll('.mb-cip')].find((x) => x.textContent === 'Keyifsiz'); c?.click(); } ${ms(4500)} ${enAlt}` },
  { id: 'ipucu-kutlama', hazirla: `${kose} { const T = await import('/js/mebraTop.js'); const { store } = await import('/js/store.js'); store.sessiz((s) => { if (s.mebra) delete s.mebra.ipucu; }); await T.ipucuGoster(); } ${ms(900)}` },
  // 1.17 (ONAY BEKLİYOR): dışarıda yemek; mekân sorusu, seçimler, seçime dokununca onay kartı
  { id: 'disarida-sor', hazirla: `${ac} ${sor('Dışarıdayım')} ${enAlt}` },
  { id: 'disarida', hazirla: `${ac} ${sor('Kebapçıdayım, ne yesem?', 5500)} ${enAlt}` },
  { id: 'disarida-secim', hazirla: `${ac} ${sor('Kebapçıdayım, ne yesem?', 5500)} ${ms(1500)} { const b = ${sonKart('.mb-dis-secim')}[1]; b?.click(); } ${ms(5000)} ${enAlt}` },
  // 1.17 (ONAY BEKLİYOR): öneri cevabının altındaki "Neden?" çipi ve dokununca gelen gerekçe
  { id: 'neden-cip', hazirla: `${ac} ${sor('Kaç kalorim kaldı?', 5000)} ${enAlt}` },
  { id: 'neden', hazirla: `${ac} ${sor('Kaç kalorim kaldı?', 5000)} { const b = ${sonKart('.mb-neden')}; b[b.length - 1]?.click(); } ${ms(5500)} ${enAlt}` },
  // 1.17 (ONAY BEKLİYOR): mini ders; kısa özet ve kart, "Devamı" ile kalan cümleler ve "Bugün dene"
  { id: 'ders', hazirla: `${ac} ${sor('Bana bir şey öğret')} ${enAlt}` },
  { id: 'ders-devam', hazirla: `${ac} ${sor('Tuz dersi')} { const b = document.querySelector('.mb-w-ders .mb-w-ikinci'); b?.click(); } ${ms(3500)} ${enAlt}` },
  // 1.18 (118/oyun, ONAY BEKLİYOR): oyun sorusu, cevap geri bildirimi, tur sonu skoru, meydan okuma, kutu nefesi, yürüyüş molası
  { id: 'oyun-soru', hazirla: `${ac} ${sor('Kalori oyunu oynayalım', 8000)} ${enAlt}` },
  { id: 'oyun-geri-bildirim', hazirla: `${ac} ${sor('Kalori oyunu oynayalım', 8000)} { const b = ${sonKart('.mb-oy-secenek:not(:disabled)')}; b[0]?.click(); } ${ms(8000)} ${enAlt}` },
  { id: 'oyun-sonu', hazirla: `${ac} ${sor('Mit testi', 8000)} for (let i = 0; i < 5; i++) { const b = ${sonKart('.mb-oy-secenek:not(:disabled)')}; b[i % 2]?.click(); ${ms(8000)} } ${ms(800)} ${enAlt}` },
  { id: 'meydan', hazirla: `${ac} ${sor('Meydan okuma', 8000)} { const b = ${sonKart('.mb-w-meydan .mb-w-ana')}; b[b.length - 1]?.click(); } ${ms(8000)} ${enAlt}` },
  { id: 'nefes', hazirla: `${ac} ${sor('Stresliyim, nefes', 8000)} ${enAlt} ${ms(3000)} { const b = ${sonKart('.mb-w-nefes .mb-w-ana')}; b[b.length - 1]?.click(); } ${dondur(2300)}` },
  { id: 'mola', hazirla: `${ac} ${sor('5 dakikalık yürüyüş molası', 8000)} ${enAlt}` },
  // 118/diyetisyen (ONAY BEKLİYOR): tanışma sorusu, tanışma özeti, haftalık değerlendirme. Özet için ilk 10 cevap yapay
  // olarak hazırlanır (11 soruyu tek tek sormak çekimi uzatır); son soru arayüzden cevaplanır.
  { id: 'tanisma-soru', hazirla: `${ac} ${sor('Beni tanı', 12000)} ${enAlt}` },
  { id: 'tanisma-ozet', hazirla: `{ const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), tanisma: { bas: anahtar(), c: { ogun: 'uc-degisken', kahvalti: 'atla', sevmeme: 'liste', kisit: 'yok', su: 'az', cay: 'sekerli-cok', atistirma: 'aksam', uyku: 'az', hareket: 'az', zorluk: 'aksam' }, y: {}, gec: [], sevmeme: [{ k: 'g:balik', ad: 'balık' }, { k: 'patlican', ad: 'patlıcan' }], kacin: ['g:balik', 'patlican'] }, sohbet: { mesajlar: [], baglam: { gorusme: { tur: 'tanisma', id: 'motivasyon' } } } }; }); } ${ac} ${sor('Sağlığım', 7000)} ${enAlt}` },
  { id: 'haftalik', hazirla: `${ac} ${sor('Haftamı değerlendir', 7000)} ${enAlt}` },
  // 118/ekran (ONAY BEKLİYOR): düşünme işaretleri, mikrofon, sesli okuma menüsü, uzun basma menüsü, beğeni, "Nasıl daha iyi
  // olurdu?", "En alta in", sohbette ara. Türkçe ses başsız Chrome'da yok: çekimde yerel bir Türkçe ses taklit edilir.
  { id: 'karsilama-kartlar', hazirla: `${ac} ${ms(900)} ${enAlt}` },
  { id: 'dusunme-isaretler', hazirla: `${ac} ${yaz('Bugün ne yapayım?')} document.querySelector('[data-mb-gonder]').click(); ${ms(1400)} { const E = await import('/js/mebraEkran.js'); const sira = document.createElement('div'); sira.className = 'mb-eylemler'; for (const t of E.ISARETLER) sira.append(E.isaret(t)); const d = document.querySelector('.mb-dusun'); d.after(sira); } ${ms(500)} document.getAnimations().forEach((a, i) => { try { a.currentTime = 300 + (i % 5) * 140; a.pause(); } catch {} });` },
  { id: 'mikrofon', hazirla: `${ac} ${sor('Kaç kalorim kaldı?', 5000)} { const m = document.querySelector('[data-mb-mik]'); m.hidden = false; m.classList.add('dinliyor'); m.setAttribute('aria-pressed', 'true'); } ${dondur(500)}` },
  { id: 'sesli-menu', hazirla: `speechSynthesis.getVoices = () => [{ lang: 'tr-TR', localService: true, name: 'Türkçe' }]; ${ac} ${sor('Kaç kalorim kaldı?', 5000)} document.querySelector('[data-diger]').click(); ${ms(500)}` },
  { id: 'uzun-basma', hazirla: `speechSynthesis.getVoices = () => [{ lang: 'tr-TR', localService: true, name: 'Türkçe' }]; ${ac} ${sor('Kilom neden durdu?')} ${enAlt} { const p = [...document.querySelectorAll('.mb-o-govde > .mb-metin')].at(-1); const r = p.getBoundingClientRect(); p.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 60, clientY: r.top + 20 })); } ${ms(500)}` },
  { id: 'begeni', hazirla: `${ac} ${sor('Şaka yap')} ${enAlt} { const b = [...document.querySelectorAll('.mb-ey-iyi')].at(-1); b.click(); } ${dondur(260)}` },
  { id: 'begenmedi', hazirla: `${ac} ${sor('Kilom neden durdu?', 6000)} ${enAlt} { const b = [...document.querySelectorAll('.mb-ey-kotu')].at(-1); b.click(); } ${ms(800)} ${enAlt}` },
  { id: 'en-alta-in', hazirla: `${ac} ${sor('Kilom neden durdu?', 6500)} ${sor('Kaç kalorim kaldı?', 6500)} ${sor('Suyum ne durumda?', 6500)} { const a = document.querySelector('.mb-akis'); a.dispatchEvent(new WheelEvent('wheel')); a.scrollTop = 200; } ${ms(800)}` },
  { id: 'sohbette-ara', hazirla: `${ac} ${sor('Kilom neden durdu?', 6500)} ${sor('Kaç kalorim kaldı?', 6500)} document.querySelector('[data-diger]').click(); ${ms(400)} [...document.querySelectorAll('.mb-menu-oge')].find((x) => x.textContent.includes('ara'))?.click(); ${ms(400)} { const g = document.querySelector('[data-ara-girdi]'); g.value = 'gün'; g.dispatchEvent(new Event('input', { bubbles: true })); } ${ms(1200)}` },
  // 118/eylem (ONAY BEKLİYOR): uygulama asistanı eylemleri; onay kartı, uygulandı + Geri al, tema değişimi, uyarılı silme
  { id: 'eylem-su-onay', hazirla: `${ac} ${sor('2 bardak su ekle')} ${enAlt}` },
  { id: 'eylem-uygulandi', hazirla: `${ac} ${sor('2 bardak su ekle')} document.querySelector('.mb-w-ey .mb-w-ana')?.click(); ${ms(1200)} ${enAlt}` },
  { id: 'eylem-tema', hazirla: `${ac} { const g = document.querySelector('[data-mb-soru]'); g.value = document.documentElement.dataset.tema === 'acik' ? 'Koyu temaya geç' : 'Açık temaya geç'; g.dispatchEvent(new Event('input', { bubbles: true })); } document.querySelector('[data-mb-gonder]').click(); ${ms(4500)} ${enAlt}` },
  { id: 'eylem-sil', hazirla: `${ac} ${sor('Dünkü tartıyı sil')} ${enAlt}` },
  { id: 'eylem-git', hazirla: `${ac} ${sor('Hedefimi değiştir')} ${enAlt}` },
  // 118/sorular (ONAY BEKLİYOR): hazır soru rehberi; konu kartları (son sorduklarımla), konu içi liste, takip çipleri
  { id: 'sorular-kategoriler', hazirla: `${ac} ${sor('Şaka yap', 7000)} ${sor('Bugün ne yapayım?', 7000)} document.querySelector('[data-mb-sorular]')?.click(); ${ms(900)}` },
  { id: 'sorular-liste', hazirla: `${ac} document.querySelector('[data-mb-sorular]')?.click(); ${ms(700)} document.querySelector('[data-rh-kat="yemek"]')?.click(); ${ms(1200)}` },
  { id: 'sorular-takip', hazirla: `${ac} document.querySelector('[data-rh-giris]')?.click(); ${ms(700)} document.querySelector('[data-rh-kat="hesap"]')?.click(); ${ms(800)} document.querySelector('.mb-rh-soru')?.click(); ${ms(6000)} ${enAlt}` },
  // 118/hareket (ONAY BEKLİYOR): topun ifadeleri, ruh hâli, sürükleme anı; başlıktaki topun yeni ifadeleri;
  // hareketlerden kare dizileri (aynı hareketin 4 anı: %20, %45, %65, %85)
  ...[['uyuklama', 'uyku'], ['gidiklama', 'gulen'], ['yudum', 'yudum'], ['sersem', 'sersem']].map(([id, y]) => ({ id: `top-${id}`, hazirla: `${kose} ${topSabit} T.ifade('${y}', 60000); } ${ms(500)}` })),
  ...['uykulu', 'neseli', 'merakli'].map((r) => ({ id: `top-ruh-${r}`, hazirla: `${kose} ${topSabit} const o = T.ogeler().top; o.dataset.ruh = '${r}'; new MutationObserver(() => { if (o.dataset.ruh !== '${r}') o.dataset.ruh = '${r}'; }).observe(o, { attributes: true, attributeFilter: ['data-ruh'] }); } ${ms(500)}` })),
  { id: 'top-surukle', hazirla: `${kose} ${topSabit} T.T.durum = 'surukle'; T.ogeler().top.classList.add('tutuldu'); T.ifade('sasirdi', 60000); T.yerlestir(180, 430, 1.1); T.bak(-5, -4); } ${ms(500)}` },
  ...['utangac', 'sasirdi', 'yumusak', 'gulen'].map((y) => ({ id: `baslik-${y}`, hazirla: `${ac} { const T = await import('/js/mebraTop.js'); T.T.mesgul = true; T.ifade('${y}', 60000); } ${ms(600)}` })),
  ...['yaprak', 'hapsir', 'isinlan', 'heyecan'].flatMap((m) => [0.2, 0.45, 0.65, 0.85].map((f, i) => ({ id: `kare-${m}-${i + 1}`, hazirla: `${kose} ${topSabit} T.antik('${m}'); document.getAnimations().forEach((a) => { a.pause(); const d = a.effect.getComputedTiming().duration; if (Number.isFinite(d)) a.currentTime = d * ${f}; }); } ${ms(300)}` }))),
  // 118/saglik (ONAY BEKLİYOR): sağlık bilgisi kartı, "Neden önemli?" ve "Tarih yaz", acil işaret, kişiye göre kontroller,
  // Kontrollerim (yaptırdım cümlesi o satırın formunu açar), sağlık dersi ve "Devamı"
  { id: 'saglik-bilgi', hazirla: `${ac} ${sor('HbA1c nedir?', 6000)} ${enAlt}` },
  { id: 'saglik-neden', hazirla: `${ac} ${sor('HbA1c nedir?', 6000)} { const k = document.querySelector('.mb-w-sg'); [...k.querySelectorAll('.mb-w-ikinci')].forEach((b) => b.click()); } ${ms(900)} ${enAlt}` },
  { id: 'saglik-acil', hazirla: `${ac} ${sor('Göğsüm ağrıyor', 6000)} ${enAlt}` },
  { id: 'saglik-liste', hazirla: `${ac} ${sor('Hangi tahlilleri yaptırmalıyım?', 6000)} ${enAlt}` },
  { id: 'saglik-kontrollerim', hazirla: `${ac} ${sor('Bugün HbA1c yaptırdım', 6000)} { document.querySelector('.mb-w-kl .mb-sg-form')?.scrollIntoView({ block: 'center' }); } ${ms(400)}` },
  { id: 'saglik-ders', hazirla: `${ac} ${sor('Sağlık dersi', 5500)} { const b = document.querySelector('.mb-w-sg .mb-w-ikinci'); b?.click(); } ${ms(4000)} ${enAlt}` },
  { id: 'pisirme', hazirla: `${ac} ${sor('Mercimek çorbası tarifi', 8000)} document.querySelector('.mb-td-pisir')?.click(); ${ms(6000)} document.querySelector('.mb-td-k .mb-w-ana')?.click(); ${ms(4200)} ${enAlt}` },
  // 118/bilgi (ONAY BEKLİYOR): bilgi bankası cevabı (alan + kaynak), formül cevabı (yöntem satırları), karşılaştırma kartı (100 g / porsiyon)
  // 119/mebran-plan (ONAY BEKLİYOR): plan yokken nazik cevap, saatlik akış, öğün seçenekleri, antrenman haftası, aşamalar,
  // alışveriş listesi, "Yaptım" onay kartı, rutin sorusu, "Günün böyle kurulacak", yoğun mod (ısrarda), haftalık yumuşatma
  { id: 'plan-yok', hazirla: `${ac} ${sor('Planım ne?')} ${enAlt}` },
  { id: 'plan-akis', hazirla: `${planKoy} ${ac} ${sor('Rutinimde sıradaki ne?', 7000)} ${enAlt}` },
  { id: 'plan-ogun', hazirla: `${planKoy} ${ac} ${sor('Ara öğün seçeneklerim', 9000)} ${enAlt}` },
  { id: 'plan-hafta', hazirla: `${planKoy} ${ac} ${sor('Bugün antrenmanım ne?', 7000)} ${enAlt}` },
  { id: 'plan-asama', hazirla: `${planKoy} ${ac} ${sor('Hangi aşamadayım?', 7000)} ${enAlt}` },
  { id: 'plan-alisveris', hazirla: `${planKoy} ${ac} ${sor('Alışveriş listem', 7000)} ${enAlt}` },
  { id: 'plan-yaptim', hazirla: `${planKoy} ${ac} ${sor('Sabah yürüyüşünü yaptım')} ${enAlt}` },
  { id: 'rutin-soru', hazirla: `${ac} ${sor('Planımı oluştur')} ${sor('1')} ${enAlt}` },
  { id: 'rutin-ozet', hazirla: `${ac} ${sor('Planımı oluştur', 7000)} ${Array.from({ length: 19 }, () => `if (document.querySelectorAll('.mb-akis .mb-w-ro').length === 0) { ${sor('1', 6000)} }`).join(' ')} for (let i = 0; i < 150 && !document.querySelector('.mb-akis .mb-w-ro'); i++) ${ms(100)} ${ms(1500)} ${yaz('')} ${enAlt}` },
  { id: 'yogun-mod', hazirla: `${planKoy} ${ac} ${sor('Sert diyet istiyorum', 9000)} ${sor('Yine de istiyorum', 9000)} ${enAlt}` },
  { id: 'haftalik-plan', hazirla: `${planKoy} { const { store } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), tanisma: { c: {}, bitti: '2026-11-01' } }; }); } ${ac} ${sor('Haftamı değerlendir', 9000)} ${sor('Zorlanmadım', 7000)} ${sor('Sabah yürüyüşü', 9000)} ${enAlt}` },
  { id: 'bilgi-cevap', hazirla: `${ac} ${sor('Gece yemek kilo aldırır mı?', 9000)} ${ms(800)} ${enAlt}` },
  { id: 'bilgi-formul', hazirla: `${ac} ${sor('BMR nasıl hesaplanıyor?', 16000)} ${ms(800)} ${enAlt}` },
  { id: 'bilgi-karsilastir', hazirla: `${ac} ${sor('Bulgur mu pirinç mi daha sağlıklı?', 10000)} ${ms(1200)} ${enAlt}` },
  { id: 'bilgi-karsilastir-porsiyon', hazirla: `${ac} ${sor('Ayran mı kola mı?', 10000)} { const b = ${sonKart('.mb-kars-sec button')}; b[1]?.click(); } ${ms(700)} ${enAlt}` },
];
const GENISLIK = [412, 360].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 412: 915 };
const ekranlar = EKRANLAR.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const denetim = [];
for (const tema of TEMA) for (const g of GENISLIK) {
  for (const e of ekranlar) {
    if (g !== 412 && !sGenislik && !['karsilama', 'cevap', 'tarif-malzeme', 'top-bugun', 'sorular-kategoriler', 'sorular-liste', 'sorular-takip'].includes(e.id)) continue; // dar ekranda varsayılan birkaçı; --genislik 360 hepsini çeker
    await boyut(g, YUKSEKLIK[g], 2, true);
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, 'demo', tema === 'gece' ? 'koyu' : 'acik');
    await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; }); return true;`);
    await git(`/?c=${++n}#/bugun`); await bekle(1200);
    await js(`document.querySelector('.hk-kapat')?.click(); return true;`); await bekle(200);
    try { await js(e.hazirla); } catch (x) { denetim.push(`${e.id} ${tema} ${g}: hazırlık ${x.message}`); }
    await bekle(400);
    const tasma = await js(`const s = document.querySelector('.mb-sohbet') || document.querySelector('#icerik');
      const kayan = (x) => { for (let e = x.parentElement; e && e !== s.parentElement; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; return false; };
      const l = [...s.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1 && x.getClientRects().length && !kayan(x));
      return l.length ? l.length + ' öğe yatay taşıyor: ' + l.map((x) => x.tagName.toLowerCase() + '.' + (x.className.baseVal ?? x.className)).slice(0, 3).join(' | ') : ''`);
    if (tasma) denetim.push(`${e.id} ${tema} ${g}: ${tasma}`);
    await writeFile(join(CIKTI, `${e.id}-${g}-${tema}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/${sCikti || 'mebra'}/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
