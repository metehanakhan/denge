#!/usr/bin/env node
// 119/apk-hareket: Mebra topunun "kaybolma" denetimi. Android benzeri ortam (412×915, dokunma, Android UA, isteğe göre
// hareket azaltma ve CPU yavaşlatma) kurulur; topun her hareketi ve dokunuş tepkisi tek tek oynatılır, ardından kayıp
// koşulları (arka plan, dondurulmuş animasyon, sürükleyip kenara bırakma, döndürme, klavye, sekme değişimi, şeritten
// sohbet açma, uzun boşta bekleme) sınanır. Her adımdan sonra topun DOM'da, görünür alanın içinde, opak ve köşede
// olduğu ölçülür.
//   node tools/top-denetimi.mjs                 → hepsi (normal + hareket azaltılmış)
//   node tools/top-denetimi.mjs --hizli         → yalnız hareketler ve kısa senaryolar (boşta bekleme 20 sn)
//   node tools/top-denetimi.mjs --kok <klasör>  → başka bir kopyayı dene (ör. düzeltme öncesi)
//   node tools/top-denetimi.mjs --yalniz hareket,dokunus,senaryo,bosta --azalt hayir,evet
//   node tools/top-denetimi.mjs --json <dosya>  → sonuçları JSON olarak da yaz
//   node tools/top-denetimi.mjs --goruntu       → docs/tasarim/onay/119-apk-hareket/ altına iki temada görüntü
// Çıkış kodu: kayıp bulunursa 1.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const var_ = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return false; argv.splice(i, 1); return true; };
const kok = bayrak('kok');
const jsonYol = bayrak('json');
const etiket = bayrak('etiket') || '';
const HIZLI = var_('hizli');
const GORUNTU = var_('goruntu');
const BOSTA_SN = HIZLI ? 20 : 60;
const SENARYO = bayrak('senaryo');
const YALNIZ = (bayrak('yalniz') || 'hareket,dokunus,senaryo,bosta').split(',');
const AZALT = (bayrak('azalt') || 'hayir,evet').split(',').map((x) => x === 'evet');
const W = 412, H = 915;
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.004; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.6367.82 Mobile Safari/537.36';

const t = await tarayiciAc({ genislik: W, yukseklik: H, olcek: 2, kok: kok ? resolve(kok) : KOK });
const { js, git, cdp, boyut, kapat, hatalar } = t;
await cdp('Emulation.setUserAgentOverride', { userAgent: ANDROID_UA, platform: 'Linux armv8l' });
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await cdp('Animation.enable').catch(() => {});

const sonuclar = [];
const kayit = (bolum, ad, d, not = '') => { sonuclar.push({ bolum, ad, ...d, not }); console.log(`  ${d.tamam ? '✓' : '✗'} ${bolum} · ${ad}${d.tamam ? '' : ': ' + (d.neden || '')}${not ? ' (' + not + ')' : ''}`); };

// ---------- Sayfa içi ölçüm ----------
// Topun "görünür" sayılması için: DOM'da; küre kutusu görünür alanın içinde (en az %60'ı); top ve kapsayıcısı opak
// (≥ 0,9; kaydırma anındaki yarı saydamlık hariç); visibility görünür; köşede (durum 'kose', konum köşeye 2 px yakın);
// dokunma düğmesi açık; sonlu animasyon kalmamış.
const OLC = `
  const M = await import('/js/mebraTop.js');
  const o = M.ogeler();
  const top = o.top;
  if (!top || !top.isConnected) return { var: false, tamam: false, neden: 'top DOM\\'da yok' };
  const Wv = document.documentElement.clientWidth, Hv = innerHeight;
  const kure = top.querySelector('.mb-kure');
  const r = kure.getBoundingClientRect();
  const kesX = Math.max(0, Math.min(r.right, Wv) - Math.max(r.left, 0)), kesY = Math.max(0, Math.min(r.bottom, Hv) - Math.max(r.top, 0));
  const oran = r.width && r.height ? (kesX * kesY) / (r.width * r.height) : 0;
  let opak = 1;
  for (let e = kure; e && e !== document.body; e = e.parentElement) opak *= +getComputedStyle(e).opacity;
  const gor = getComputedStyle(top).visibility;
  const k = M.kose(), kn = M.konumu();
  const fark = Math.round(Math.hypot(kn.x - k.x, kn.y - k.y));
  const sonluL = top.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming?.().endTime));
  const sonlu = sonluL.length;
  const sonluBilgi = sonluL.map((a) => ({ h: (a.effect.target?.className || '').toString().slice(0, 20), ct: Math.round(a.currentTime), st: Math.round(a.startTime), son: a.effect.getComputedTiming().endTime, hiz: a.playbackRate, tl: Math.round(document.timeline.currentTime) }));
  const asili = top.getAnimations().filter((a) => a.playState !== 'idle').length; // topun kendi konum animasyonu (fill: forwards) kalmış mı
  const d = { var: true, durum: M.T.durum, mesgul: M.T.mesgul, sohbet: M.T.sohbet, oynuyor: M.oynuyor(), oran: +oran.toFixed(2), opak: +opak.toFixed(2), gor, fark,
    x: Math.round(r.left), y: Math.round(r.top), dugme: !o.dugme.hidden, sonlu, sonluBilgi, asili, ifade: top.dataset.ifade || '', kilitli: document.body.classList.contains('kilitli') };
  const n = [];
  if (oran < 0.6) n.push('ekran dışında (' + d.x + ',' + d.y + ')');
  if (opak < 0.9) n.push('saydam ' + d.opak);
  if (gor !== 'visible') n.push('gizli');
  if (d.durum !== 'kose') n.push('durum ' + d.durum);
  if (fark > 2) n.push('köşeden ' + fark + ' px uzak');
  if (!d.dugme) n.push('dokunma düğmesi kapalı');
  d.tamam = !n.length; d.neden = n.join(', ');
  return d;`;
const olc = () => js(OLC);
// Top köşeye dönüp boşta kalana dek bekle (en çok ms); sonra ölç
async function yerlesince(ms = 9000) {
  const t0 = Date.now();
  let d;
  while (Date.now() - t0 < ms) {
    d = await olc();
    if (d.tamam && !d.oynuyor && !d.sonlu && !d.mesgul) return { ...d, ms: Date.now() - t0 };
    await bekle(150);
  }
  return { ...d, ms: Date.now() - t0, tamam: false, neden: (d.neden || '') + (d.oynuyor ? ' oynuyor' : '') + (d.sonlu ? ` ${d.sonlu} animasyon bitmedi ${JSON.stringify(d.sonluBilgi)}` : '') + (d.mesgul ? ' meşgul' : '') + ` (${ms} ms'de yerleşmedi)` };
}
// Açık sohbeti kapat: açılış bitene dek bekler, kapatır, sohbet gidene dek bekler
const sohbetKapat = () => js(`const M = await import('/js/mebraTop.js'); const b = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 40 && (!document.querySelector('.mb-sohbet [data-kapat]') || M.T.mesgul); i++) await b(100);
  document.querySelector('.mb-sohbet [data-kapat]')?.click();
  for (let i = 0; i < 40 && document.querySelector('.mb-sohbet'); i++) await b(100); return true;`);
// Sohbet açıkken top yerinde mi: karşılamada .mb-yer'in, sohbette başlıktaki .mb-bas-yer'in ortasında (4 px)
async function sohbetIcinde() {
  const r = await js(`const M = await import('/js/mebraTop.js'); const b = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < 60 && !(M.T.sohbet && document.querySelector('.mb-sohbet')); i++) await b(100); // sohbet tembel yüklenir
    for (let i = 0; i < 40 && M.T.mesgul; i++) await b(100);
    await b(1200); // geride kalan uçuşlar bitsin
    // Topun kendi kutusu (boşta hareketin iç dönüşümü sayılmaz; karşılamada top zıplayabilir)
    const kure = M.ogeler().top.getBoundingClientRect();
    const ref = document.querySelector(M.T.durum === 'kahraman' ? '.mb-sohbet .mb-yer' : '.mb-sohbet .mb-bas-yer');
    if (!ref) return { tamam: false, neden: 'yer bulunamadı (' + M.T.durum + ')' };
    const r = ref.getBoundingClientRect();
    const fark = Math.round(Math.hypot(kure.left + kure.width / 2 - (r.left + r.width / 2), kure.top + kure.height / 2 - (r.top + r.height / 2)));
    const Wv = document.documentElement.clientWidth, Hv = innerHeight;
    const ekranda = kure.right > 0 && kure.left < Wv && kure.bottom > 0 && kure.top < Hv;
    return { tamam: fark <= 4, fark, durum: M.T.durum, x: Math.round(kure.left), y: Math.round(kure.top), ekranda };`);
  if (!r.tamam) throw new Error(`sohbette top yerinde değil: ${r.neden || `${r.durum} yerinden ${r.fark} px uzak, top (${r.x}, ${r.y})${r.ekranda ? '' : ' EKRAN DIŞINDA'}`}`);
}
// Hareket azaltılmışsa sürükleme yok: düğmenin üstünde kayıp kalkan parmak tek dokunuş sayılır ve sohbeti açar
// (tasarım gereği). Açıldıysa kapatılır; ölçülen şey topun sonra köşede olmasıdır.
async function azaltSohbet(azalt) {
  if (!azalt) return;
  await bekle(1500);
  if (await js(`return !!document.querySelector('.mb-sohbet');`)) await sohbetKapat();
}
// Boşta döngüyü sustur / aç: sınamalar arasında rastgele hareket araya girmesin. Boşta döngü yalnız yüz 'bos' iken
// oynar; susturmak için yüze CSS karşılığı olmayan bir değer verilir (sohbet ve olay tepkileri etkilenmez).
const sustur = (v) => js(`const M = await import('/js/mebraTop.js'); const o = M.ogeler().top; if (o) { if (${v} && o.dataset.durum === 'bos') o.dataset.durum = 'td'; if (!${v} && o.dataset.durum === 'td') o.dataset.durum = 'bos'; } return true;`);
const azaltAyarla = (v) => cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: v ? 'reduce' : 'no-preference' }, { name: 'prefers-color-scheme', value: 'dark' }] });

async function hazirla({ tema = 'koyu', azalt = false } = {}) {
  await boyut(W, H, 2, true);
  await azaltAyarla(azalt);
  await git('/?td=' + Date.now() + '#/daha'); await bekle(300);
  await profilYukle(js, 'demo', tema);
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: true }; }); return true;`);
  await git('/?td=' + Date.now() + '#/bugun');
  // Açılış turu biter (hareket azaltılmışsa top hemen köşede)
  await js(`const M = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (M.T.durum !== 'kose' || M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); return M.T.durum;`);
}

// ---------- 1) Hareketler tek tek ----------
async function hareketler(azalt) {
  const bolum = azalt ? 'hareket (azaltılmış)' : 'hareket';
  await hazirla({ azalt });
  await sustur(true);
  const adlar = await js(`return (await import('/js/mebraTop.js')).ANTIKLER;`);
  for (const ad of adlar) {
    await yerlesince(6000);
    const r = await js(`const M = await import('/js/mebraTop.js'); const t0 = performance.now(); let basladi = false;
      const p = M.antik(${JSON.stringify(ad)}); basladi = M.oynuyor() || M.T.durum === 'gezinti';
      const bitti = await Promise.race([p.then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]);
      return { basladi, bitti, ms: Math.round(performance.now() - t0) };`);
    const d = await yerlesince(4000);
    const not = `${r.basladi ? 'başladı' : 'başlamadı'}, ${r.bitti ? `bitti ${r.ms} ms` : 'BİTMEDİ'}${d.tamam ? '' : ''}`;
    const tamam = d.tamam && r.bitti && (azalt ? true : r.basladi);
    kayit(bolum, ad, { ...d, tamam, neden: d.neden || (!r.bitti ? 'hareket bitmedi' : !r.basladi ? 'hareket başlamadı' : ''), basladi: r.basladi, bitti: r.bitti, sure: r.ms }, not);
  }
  // Dokunuş ve olay tepkileri (boşta havuzunda değil): TEPKI içten çağrılır; olaylar store değişikliğiyle
  for (const [ad, kod] of [
    ['olay: su (yudum)', `const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { const g = (s.gunler[anahtar()] ??= {}); g.su = (g.su || 0) + 250; });`],
    ['olay: öğün (tat)', `const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { const g = (s.gunler[anahtar()] ??= {}); g.ogun ??= { kahvalti: [], ogle: [], aksam: [], ara: [] }; g.ogun.ara.push({ id: 'td' + Date.now(), ad: 'Elma', k: 80, p: 0, c: 20, f: 0 }); });`],
    ['olay: tartı (onay)', `const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.tarti = s.tarti.filter((x) => x.t !== anahtar()); s.tarti.push({ t: anahtar(), kg: 99.1 }); });`],
  ]) {
    await sustur(false); await yerlesince(6000);
    await js(kod + ' return true;');
    await bekle(azalt ? 600 : 2600);
    await sustur(true);
    const d = await yerlesince(5000);
    kayit(bolum, ad, d);
  }
  await sustur(false);
}

// ---------- 2) Dokunuş: uzun basış, hızlı dokunuşlar, sürükleyip kenara bırakma ----------
const dokun = (type, x, y) => cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] });
async function dokunuslar(azalt) {
  const bolum = azalt ? 'dokunuş (azaltılmış)' : 'dokunuş';
  await hazirla({ azalt });
  await sustur(true);
  const merkez = async () => { const k = await js(`const M = await import('/js/mebraTop.js'); const k = M.kose(); return { x: k.x + 28, y: k.y + 28 };`); return k; };
  // Uzun basış (gıdıklanma) — sohbet açılmamalı
  let m = await merkez();
  await dokun('touchStart', m.x, m.y); await bekle(700); await dokun('touchEnd'); await bekle(300);
  await bekle(azalt ? 1500 : 300); // hareket azaltılmışsa uzun basış da sohbeti açar (tembel yüklenir)
  const sohbet = await js(`return !!document.querySelector('.mb-sohbet');`);
  if (sohbet) await sohbetKapat();
  let d = await yerlesince(5000);
  kayit(bolum, 'uzun basış', { ...d, tamam: d.tamam && (azalt || !sohbet), neden: d.neden || (sohbet && !azalt ? 'sohbet açıldı' : '') });
  // Sürükleyip ekranın dört kenarına ve köşelerine bırak (Android: parmak ekran kenarından taşar)
  const hedefler = [[W - 1, 4, 'sağ üst köşe'], [1, H - 2, 'sol alt köşe'], [W / 2, -40, 'ekranın üstü (dışarı)'], [W + 60, H / 2, 'sağ dışarı'], [200, 300, 'orta, hızlı fırlatma']];
  for (const [x, y, ad] of hedefler) {
    await yerlesince(6000);
    m = await merkez();
    await dokun('touchStart', m.x, m.y);
    const adim = 12;
    for (let i = 1; i <= adim; i++) { await dokun('touchMove', m.x + ((x - m.x) * i) / adim, m.y + ((y - m.y) * i) / adim); await bekle(ad.includes('hızlı') ? 4 : 16); }
    const orta = await js(`return (await import('/js/mebraTop.js')).T.durum;`);
    await dokun('touchEnd'); await bekle(200); await azaltSohbet(azalt);
    d = await yerlesince(6000);
    const surukledi = azalt || orta === 'surukle';
    kayit(bolum, 'sürükle: ' + ad, { ...d, tamam: d.tamam && surukledi, neden: d.neden || (surukledi ? '' : 'sürükleme başlamadı') }, azalt ? '' : 'parmakta: ' + orta);
  }
  // Sürüklerken parmak kalkmadan uygulama arka plana gider (pointercancel) — top köşeye dönmeli
  await yerlesince(6000);
  m = await merkez();
  await dokun('touchStart', m.x, m.y); for (let i = 1; i <= 6; i++) { await dokun('touchMove', m.x - i * 30, m.y - i * 40); await bekle(16); }
  await dokun('touchCancel'); await bekle(200); await azaltSohbet(azalt);
  d = await yerlesince(6000);
  kayit(bolum, 'sürüklerken iptal (touchcancel)', d);
  // Sürüklerken parmak kalkar ama olay hiç gelmez (uygulama arka plana gitti, dönüşte görünürlük değişir)
  await yerlesince(6000);
  m = await merkez();
  await dokun('touchStart', m.x, m.y); for (let i = 1; i <= 6; i++) { await dokun('touchMove', m.x - i * 30, m.y - i * 50); await bekle(16); }
  await gizleGoster(800); await azaltSohbet(azalt);
  d = await yerlesince(6000);
  kayit(bolum, 'sürüklerken arka plan (pointerup gelmedi)', d);
  await dokun('touchEnd').catch(() => {}); await bekle(300);
  // Üç hızlı dokunuş (başı döner)
  await yerlesince(6000);
  m = await merkez();
  await dokun('touchStart', m.x, m.y); await bekle(600); await dokun('touchEnd'); await bekle(150);
  for (let i = 0; i < 3; i++) { await dokun('touchStart', m.x, m.y); await bekle(40); await dokun('touchEnd'); await bekle(120); }
  // Hareket azaltılmışsa her dokunuş sohbeti açar (oyun anı yok): açıldıysa kapat
  if (azalt) { await bekle(1500); if (await js(`return !!document.querySelector('.mb-sohbet');`)) await sohbetKapat(); }
  d = await yerlesince(6000);
  kayit(bolum, 'üç hızlı dokunuş', d);
  await sustur(false);
}

// Uygulama arka plana gider ve döner: document.hidden + visibilitychange; arka planda animasyonlar ilerlemez
// (Android WebView kare üretmez): belge zaman çizelgesi durdurulur.
async function gizleGoster(ms) {
  await js(`Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); return true;`);
  await cdp('Animation.setPlaybackRate', { playbackRate: 0 }).catch(() => {});
  await bekle(ms);
  await cdp('Animation.setPlaybackRate', { playbackRate: 1 }).catch(() => {});
  await js(`delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); return true;`);
}

// ---------- 3) Kayıp senaryoları ----------
async function senaryolar(azalt) {
  const bolum = azalt ? 'senaryo (azaltılmış)' : 'senaryo';
  const S = [
    ['gezinti ortasında arka plan ve dönüş', async () => { await baslat('saklan'); await bekle(500); await gizleGoster(1500); }],
    ['hareket ortasında animasyonlar donar (uzun arka plan, 4 sn)', async () => { await baslat('kartSek'); await bekle(300); await cdp('Animation.setPlaybackRate', { playbackRate: 0 }); await bekle(4000); await cdp('Animation.setPlaybackRate', { playbackRate: 1 }); }],
    ['ışınlanma ortasında sekme değişimi', async () => { await baslat('isinlan'); await bekle(450); await js(`location.hash = '#/ogunler'; return true;`); await bekle(400); await js(`location.hash = '#/bugun'; return true;`); }],
    ['saklanırken ekran döner (yatay) ve geri', async () => { await baslat('saklan'); await bekle(600); await boyut(H, W, 2, true); await bekle(1500); await boyut(W, H, 2, true); }],
    ['bırakınca yay dönüşü sürerken ekran döner (yatay)', async () => {
      const m = await js(`const M = await import('/js/mebraTop.js'); const k = M.kose(); return { x: k.x + 28, y: k.y + 28 };`);
      await dokun('touchStart', m.x, m.y); for (let i = 1; i <= 8; i++) { await dokun('touchMove', m.x - i * 30, m.y - i * 60); await bekle(8); }
      await dokun('touchEnd'); await bekle(60); await boyut(H, W, 2, true); await bekle(2500); }, { dondur: true }],
    ['köşedeyken ekran döner (yatay)', async () => { await boyut(H, W, 2, true); await bekle(1200); }, { dondur: true }],
    ['gezinirken klavye açılır (görünür alan küçülür) ve kapanır', async () => { await baslat('gezin'); await bekle(500); await boyut(W, 520, 2, true); await bekle(900); await boyut(W, H, 2, true); }],
    ['köşedeyken şeritteki küreden sohbet açılır (karşılaştırma)', async () => { await js(`document.querySelector('.mbr-serit-kure')?.click(); return true;`); await bekle(400); await sohbetIcinde(); await sohbetKapat(); }],
    ['gezinirken şeritteki küreden sohbet açılır, sonra kapanır', async () => { await baslat('saklan'); await bekle(500); await js(`document.querySelector('.mbr-serit-kure')?.click(); return true;`); await bekle(2200); await sohbetIcinde(); await sohbetKapat(); }],
    ['kartlara sekerken şeritten sohbet açılır (top karşılamada yerinde)', async () => { await baslat('kartSek'); await bekle(700); await js(`document.querySelector('.mbr-serit-kure')?.click(); return true;`); await bekle(400); await sohbetIcinde(); await sohbetKapat(); }],
    ['sürükleyip bırakınca, yay dönüşü sürerken şeritten sohbet açılır', async () => {
      const m = await js(`const M = await import('/js/mebraTop.js'); const k = M.kose(); return { x: k.x + 28, y: k.y + 28 };`);
      await dokun('touchStart', m.x, m.y); for (let i = 1; i <= 8; i++) { await dokun('touchMove', m.x - i * 30, m.y - i * 60); await bekle(8); }
      await dokun('touchEnd'); await bekle(60);
      await js(`document.querySelector('.mbr-serit-kure')?.click(); return true;`); await bekle(400); await sohbetIcinde(); await sohbetKapat(); }],
    ['kartlara sekerken alt sayfa açılır ve kapanır', async () => { await baslat('kartSek'); await bekle(400); await js(`const u = await import('/js/ui.js'); window.__tdS = u.sayfaAc({ baslik: 'Deneme', icerik: '<p>Deneme</p>' }); return true;`); await bekle(1500); await js(`window.__tdS.kapat(); return true;`); }],
    ['uyuklarken su eklenir (olay tepkisi uzun hareketi keser)', async () => { await baslat('uyukla'); await bekle(600); await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { const g = (s.gunler[anahtar()] ??= {}); g.su = (g.su || 0) + 250; }); return true;`); }],
    ['sohbet açıkken uygulama arka plana gider, dönüşte geri tuşu', async () => { await js(`(await import('/js/mebraTop.js')).sohbetiAc(); return true;`); await bekle(1500); await gizleGoster(1000); await js(`history.back(); return true;`); await bekle(1500); }],
    ['kaydırma sırasında hareket (kayıyor sınıfı)', async () => { await baslat('dans'); for (let i = 0; i < 6; i++) { await js(`scrollBy(0, ${i % 2 ? -120 : 120}); return true;`); await bekle(80); } }],
  ];
  await hazirla({ azalt });
  for (const [ad, fn, o = {}] of S) {
    if (SENARYO && !ad.includes(SENARYO)) continue;
    await sustur(true); await yerlesince(6000);
    let hata = '';
    try { await fn(); } catch (e) { hata = e.message; }
    if (hata && await js(`return !!document.querySelector('.mb-sohbet');`)) await sohbetKapat();
    await sustur(false);
    let d = await yerlesince(9000);
    if (hata) d = { ...d, tamam: false, neden: hata + (d.tamam ? ' (sohbet kapanınca köşeye döndü)' : '; kapanınca da: ' + d.neden) };
    if (o.dondur) { await boyut(W, H, 2, true); await bekle(400); d = d.tamam ? await yerlesince(4000) : d; }
    kayit(bolum, ad, d);
    if (await js(`return !!document.querySelector('.mb-sohbet');`)) await sohbetKapat();
    await boyut(W, H, 2, true);
  }
}
// Hareketi kendi döngüsünü beklemeden başlat (zinciri beklemez)
const baslat = (ad) => js(`(await import('/js/mebraTop.js')).antik(${JSON.stringify(ad)}); return true;`);

// ---------- 4) Uzun boşta bekleme: doğal döngü, 250 ms'de bir örnek ----------
async function bosta(azalt) {
  const bolum = azalt ? 'boşta (azaltılmış)' : 'boşta';
  await hazirla({ azalt });
  await cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  const t0 = Date.now();
  let kayip = 0, enUzun = 0, kosedisi = 0, n = 0, ilk = null;
  while (Date.now() - t0 < BOSTA_SN * 1000) {
    const d = await olc();
    n++;
    // Gezinti sırasında köşede olmaması normaldir; görünür alanın dışında kalması değildir (saklan bilerek yarı çıkar)
    // Işınlanma bilerek bir an saydamlaşır: hareket sürerken saydamlık kayıp sayılmaz (bittikten sonra sayılır)
    const disarida = !d.var || d.gor !== 'visible' || (d.oran < 0.3 && d.durum !== 'gezinti') || (d.opak < 0.05 && !d.oynuyor);
    if (d.durum !== 'kose') { kosedisi += 250; enUzun = Math.max(enUzun, kosedisi); } else kosedisi = 0;
    if (disarida) { kayip++; ilk ??= d; }
    await bekle(250);
  }
  await cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  const son = await yerlesince(9000);
  const tamam = !kayip && enUzun < 15000 && son.tamam;
  kayit(bolum, `${BOSTA_SN} sn doğal döngü (CPU ×4)`, { ...son, tamam, neden: [kayip ? `${kayip}/${n} örnekte kayıp: ${JSON.stringify(ilk)}` : '', enUzun >= 15000 ? `köşe dışında ${enUzun} ms` : '', son.tamam ? '' : son.neden].filter(Boolean).join('; ') }, `${n} örnek, köşe dışında en uzun ${enUzun} ms`);
}

// ---------- 5) Görüntüler ----------
async function goruntuler() {
  const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '119-apk-hareket');
  await mkdir(CIKTI, { recursive: true });
  for (const tema of ['koyu', 'acik']) {
    await hazirla({ tema });
    await sustur(true); await yerlesince(6000);
    // Sürükleyip sağ üst köşeye bırak, yerleşince çek
    const m = await js(`const M = await import('/js/mebraTop.js'); const k = M.kose(); return { x: k.x + 28, y: k.y + 28 };`);
    await dokun('touchStart', m.x, m.y);
    for (let i = 1; i <= 10; i++) { await dokun('touchMove', m.x + ((W - 1 - m.x) * i) / 10, m.y + ((4 - m.y) * i) / 10); await bekle(16); }
    await dokun('touchEnd'); await yerlesince(6000);
    await js(`document.getAnimations().forEach((a) => { if (!Number.isFinite(a.effect?.getComputedTiming?.().endTime)) a.pause(); }); return true;`);
    await writeFile(join(CIKTI, `${etiket || 'sonra'}-surukle-kenar-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
    await js(`document.getAnimations().forEach((a) => a.play()); return true;`);
    // Saklanma ortasında dönüş (yatay) ve geri
    await baslat('saklan'); await bekle(600); await boyut(H, W, 2, true); await bekle(1500); await boyut(W, H, 2, true);
    await sustur(false); await yerlesince(9000); await sustur(true);
    await js(`document.getAnimations().forEach((a) => { if (!Number.isFinite(a.effect?.getComputedTiming?.().endTime)) a.pause(); }); return true;`);
    await writeFile(join(CIKTI, `${etiket || 'sonra'}-donus-sonrasi-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
    await js(`document.getAnimations().forEach((a) => a.play()); return true;`);
    // Kök neden 1: top kartlara sekerken Bugün şeridinden sohbet açılır; top karşılamada mı?
    await sustur(true); await yerlesince(6000);
    await baslat('kartSek'); await bekle(700);
    await js(`document.querySelector('.mbr-serit-kure')?.click(); const M = await import('/js/mebraTop.js'); const b = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 60 && !(M.T.sohbet && document.querySelector('.mb-sohbet')); i++) await b(100);
      for (let i = 0; i < 40 && M.T.mesgul; i++) await b(100); await b(1600); M.ogeler().top.dataset.durum = 'td'; await b(1200); return true;`);
    await js(`document.getAnimations().forEach((a) => { if (!Number.isFinite(a.effect?.getComputedTiming?.().endTime)) a.pause(); }); return true;`);
    await writeFile(join(CIKTI, `${etiket || 'sonra'}-sohbet-gezinirken-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
    await js(`document.getAnimations().forEach((a) => a.play()); return true;`);
    await sohbetKapat();
    await sustur(false);
  }
}

console.log(`Mebra topu denetimi · ${t.ADRES} · ${kok || 'bu kopya'}`);
try {
  if (GORUNTU) await goruntuler();
  else {
    for (const azalt of AZALT) {
      if (YALNIZ.includes('hareket')) await hareketler(azalt);
      if (YALNIZ.includes('dokunus')) await dokunuslar(azalt);
      if (YALNIZ.includes('senaryo')) await senaryolar(azalt);
      if (YALNIZ.includes('bosta')) await bosta(azalt);
    }
  }
} finally {
  await kapat();
}
const kayiplar = sonuclar.filter((x) => !x.tamam);
console.log(`\n${sonuclar.length} denetim, ${kayiplar.length} sorun. Sayfa hataları: ${hatalar.length}`);
for (const h of [...new Set(hatalar)].slice(0, 10)) console.log('  hata: ' + String(h).split('\n')[0]);
if (jsonYol) await writeFile(jsonYol, JSON.stringify({ kok: kok || '.', sonuclar, hatalar: [...new Set(hatalar)] }, null, 1));
process.exit(kayiplar.length || (GORUNTU ? 0 : hatalar.length) ? 1 : 0);
