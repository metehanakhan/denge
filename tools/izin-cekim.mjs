#!/usr/bin/env node
// İzin ekranlarının görüntüleri (js/izin.js, js/izinEkran.js ve izin isteyen yerler), iki temada.
//   node tools/izin-cekim.mjs <klasör> [--kok <başka kopya>] [--gen 412] [hâl...]     (--kok: önceki sürümün "önce" görüntüsü)
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const arg = process.argv.slice(2), sec = [], ayar = { gen: '412' };
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith('--')) ayar[arg[i].slice(2)] = arg[++i]; else sec.push(arg[i]);
const CIKTI = sec.shift() || 'cekim-izin', G = +ayar.gen, Y = G < 360 ? 640 : G < 400 ? 780 : 915;
// Sahte Android: izin: bildirimin durumu; istek sayılır
export const APK = (izin = 'prompt', o = {}) => `window.__istek = []; const say = (x) => (window.__istek.push(x), x);
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {
    LocalNotifications: { checkPermissions: async () => ({ display: window.__bildirim ?? '${izin}' }), requestPermissions: async () => { say('bildirim'); window.__bildirim = '${o.cevap || 'granted'}'; return { display: window.__bildirim }; }, checkExactNotificationSetting: async () => ({ exact_alarm: 'denied' }), getPending: async () => ({ notifications: [] }), schedule: async () => ({}), cancel: async () => ({}), addListener: async () => ({ remove() {} }) },
    SpeechRecognition: { checkPermissions: async () => ({ speechRecognition: '${o.mik || 'prompt'}' }), requestPermissions: async () => { say('mikrofon'); return { speechRecognition: 'denied' }; }, available: async () => ({ available: true }), stop: async () => {} },
    TelefonAdim: { durum: async () => ({ destek: true, izin: 'prompt', sdk: ${o.sdk || 34} }), baslat: async () => ({ ok: true }), oku: async () => ({ saatler: [] }), durdur: async () => {} },
    Health: { getPluginVersion: async () => ({ version: '8.14.1' }), isAvailable: async () => ({ available: true }), checkAuthorization: async () => ({ readAuthorized: [], writeAuthorized: [] }), requestAuthorization: async () => ({}) },
    Filesystem: { checkPermissions: async () => ({ publicStorage: '${o.dosya || 'granted'}' }), requestPermissions: async () => { say('dosya'); return { publicStorage: 'denied' }; }, writeFile: async () => { say('yaz'); }, readdir: async () => ({ files: [] }) },
    AyarAc: { bilgi: async () => ({ sdk: ${o.sdk || 34} }), ac: async () => say('ayar'), yuklu: async () => ({ yuklu: true }) } } };`;
const KAMERASIZ = `navigator.mediaDevices.getUserMedia = async () => { (window.__istek ??= []).push('kamera'); throw Object.assign(new Error('x'), { name: 'NotAllowedError' }); }; navigator.permissions.query = async () => ({ state: 'prompt' });`;
const KAYIT = (x) => `const { store } = await import('/js/store.js'); store.sessiz((s) => { ${x} });`;
const HALLER = [
  ['izinler-android', APK('granted', { mik: 'granted' }), `(await import('/js/izinEkran.js')).izinlerAc();`],
  ['izinler-android-kapali', APK('denied'), `(await import('/js/izinEkran.js')).izinlerAc();`],
  ['izinler-web', '', `(await import('/js/izinEkran.js')).izinlerAc();`],
  ['hatirlatma-android', APK(), `(await import('/js/views/daha.js')).hatirlatmaAc();`],
  ['hatirlatma-android-kapali', APK('denied'), `${KAYIT(`s.izin = { bildirim: { cevap: 'hayir' } };`)} (await import('/js/views/daha.js')).hatirlatmaAc();`],
  ['hatirlatma-web', '', `(await import('/js/views/daha.js')).hatirlatmaAc();`],
  ['zamanlayici', APK(), `(await import('/js/bildirim.js')).zamanlayiciBildirimi(300, 'Çay');`],
  ['mikrofon', APK(), `const S = await import('/js/ses.js'); S.sesleYaz(document.createElement('button'), document.createElement('input'), () => {});`],
  ['barkod-ilk', KAMERASIZ, `(await import('/js/yemekSec.js')).barkodAc({ tarih: '2026-12-24', ogun: 'ogle' });`],
  ['barkod-kapali', KAMERASIZ, `${KAYIT(`s.izin = { kamera: { cevap: 'hayir' } };`)} (await import('/js/yemekSec.js')).barkodAc({ tarih: '2026-12-24', ogun: 'ogle' });`],
  ['foto-ilk', KAMERASIZ, `(await import('/js/fotoEkran.js')).kameraAc({ sirali: true });`],
  ['foto-kapali', KAMERASIZ, `${KAYIT(`s.izin = { kamera: { cevap: 'hayir' } };`)} (await import('/js/fotoEkran.js')).kameraAc({ sirali: true });`],
  ['ayarlar', APK('granted'), `document.querySelector('[data-e="izinler"], [data-e="kalici"]')?.scrollIntoView({ block: 'center' });`],
];
await mkdir(CIKTI, { recursive: true });
const uyari = [];
await Promise.all(['koyu', 'acik'].map(async (tema) => {
  const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2, kok: ayar.kok });
  await t.git('/?s=1#/daha'); await profilYukle(t.js, 'demo', tema);
  let n = 0;
  for (const [id, once, is] of HALLER.filter(([i]) => !sec.length || sec.includes(i))) {
    await t.git(`/?s=${++n + 1}#/daha`);
    try { await t.js(`${KAYIT('delete s.izin;')} ${once} ${is.replaceAll('const { store } = await import(\'/js/store.js\');', '')} return 1`); } catch (e) { uyari.push(`HATA ${id}: ${e.message.split('\n')[0]}`); continue; }
    await bekle(1500);
    const tas = await t.js(`const s = [...document.querySelectorAll('.sayfa')].at(-1); if (!s) return []; return [...s.querySelectorAll('button, b, p, h3, span, small')].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 1 && !x.closest('.gizli-metin, .cip-sira, svg') && (r.right > innerWidth + 1 || r.left < -1 || (x.matches('.dugme') && x.scrollWidth > x.clientWidth + 2)); }).slice(0, 4).map((x) => x.className + ':' + x.textContent.trim().slice(0, 24))`);
    if (tas.length) uyari.push(`TAŞMA ${id}-${tema}-${G}: ${tas.join(' | ')}`);
    await writeFile(join(CIKTI, `${id}-${tema}.png`), await t.goruntu());
  }
  for (const h of new Set(t.hatalar)) uyari.push(`${tema} konsol: ${h.slice(0, 200)}`);
  await t.kapat();
}));
console.log(uyari.join('\n') || 'uyarı yok');
