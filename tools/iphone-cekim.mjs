#!/usr/bin/env node
// iPhone'da web sürümünün görüntüleri (js/iphone.js ve arkadaşları): iPhone boylarında, iki temada. Chrome'da iPhone kimliğiyle
// çekilir; gerçek Safari değildir (o iş: .github/workflows/iphone.yml). node tools/iphone-cekim.mjs [ekran…]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'iphone');
await mkdir(CIKTI, { recursive: true });
export const UA = { yeni: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5 Mobile/15E148 Safari/604.1', eski: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1', chrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/147.0.0.0 Mobile/15E148 Safari/604.1', ic: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 380.0' };
const istenen = process.argv.slice(2);
const hatalar = [];
await Promise.all([['koyu', 393, 852], ['acik', 393, 852], ['koyu', 375, 667], ['acik', 375, 667]].map(async ([tema, G, Y]) => {
  const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
  const kim = `${G}-${tema}`; let n = 0;
  const ua = (k) => t.cdp('Emulation.setUserAgentOverride', { userAgent: UA[k] });
  const cek = async (ad) => {
    await writeFile(join(CIKTI, `${ad}-${kim}.png`), await t.goruntu());
    const u = await t.js(`const s = document.querySelector('.sayfa-arka:not(.kapaniyor) .sayfa'), l = []; if (document.documentElement.scrollWidth > innerWidth) l.push('yatay taşma'); if (s) { const g = s.querySelector('.sayfa-govde'); if (g.scrollHeight > g.clientHeight + 1) l.push('kaydırma: ' + (g.scrollHeight - g.clientHeight)); for (const e of g.querySelectorAll('p, b, small, button, span')) { const r = e.getBoundingClientRect(); if (r.width > 1 && (r.right > innerWidth + 1 || r.left < -1)) l.push('taşıyor: ' + e.textContent.slice(0, 30)); } } return l;`);
    if (u.length) hatalar.push(`${ad}-${kim}: ${u.join('; ')}`);
  };
  const temizle = async (dolu) => {
    await t.git(`/?s=${++n}`);
    if (dolu) await profilYukle(t.js, 'demo');
    await t.js(`const { store } = await import('/js/store.js'); ${dolu ? '' : 'store.sifirla();'} localStorage.removeItem('denge.kurulum'); localStorage.setItem('kiloa.iphone', '{"n":3,"son":"2026-01-01"}'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); await new Promise((r) => setTimeout(r, 200));`);
    await t.git(`/?k=${++n}#/bugun`);
  };
  const ac = async (ad, kod, sure = 1700) => { if (istenen.length && !istenen.some((x) => ad.startsWith(x))) return; await t.js(kod); await bekle(sure); await cek(ad); await t.js(`document.querySelector('.sayfa-arka:not(.kapaniyor) [data-kapat]')?.click()`); await bekle(400); };
  const EKLE = (o = '') => `const m = await import('/js/iphone.js'); m.ekleAc(${o});`;
  await ua('yeni'); await temizle(false); await ac('1-ekle-ilk', EKLE('{ kendiliginden: true }'));
  await ac('2-kayit-getir', `const m = await import('/js/iphone.js'); m.kayitGetirAc(() => {});`);
  for (const k of ['eski', 'chrome', 'ic']) { if (G !== 393) break; await ua(k); await temizle(false); await ac(`3-ekle-${k}`, EKLE()); }
  await ua('yeni'); await temizle(true); await ac('4-ekle-kayitli', EKLE('{ kendiliginden: true }'));
  await ac('5-takvim', `const m = await import('/js/takvimHatirlat.js'); m.takvimHatirlatAc();`, 900);
  await ac('6-saglik', `const m = await import('/js/iphoneSaglik.js'); m.appleSaglikAc();`, 900);
  await ac('7-saglik-gelen', `const m = await import('/js/iphoneSaglik.js'); m.appleSaglikAc({ metin: m.ornekMetin() });`, 900);
  await ac('5-takvim-kurulu', `Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }); window.Notification = class { static permission = 'granted'; static requestPermission() { return Promise.resolve('granted'); } }; navigator.setAppBadge ??= async () => {}; navigator.clearAppBadge ??= async () => {}; const { store } = await import('/js/store.js'); store.sessiz((s) => { s.simgeSayi = true; }); const m = await import('/js/takvimHatirlat.js'); m.takvimHatirlatAc();`, 900);
  for (const h of t.hatalar) hatalar.push(`${kim} hata: ${h}`);
  await t.kapat();
}));
console.log(hatalar.join('\n') || 'uyarı yok');
