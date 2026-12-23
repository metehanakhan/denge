#!/usr/bin/env node
// Bahçem'in akıcılığı (işlemci yavaşlatılır, zayıf telefon) ve kısa ekran videosunun kareleri.
//   node tools/bahce-akicilik.mjs [--hiz=4,6] [--tekrar=3] [--once=<commit>] [--video]  → docs/tasarim/onay/bahce/olcum.txt, video/*.jpg + sure.json
// takılan: 25 ms'den uzun kare arası; uzun: 50 ms'den uzun; kayıp: atlanan karelerin süresi. --once: eski uygulama aynı makinede ölçülür.
import { writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { readdirSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'bahce'); await mkdir(join(CIKTI, 'video'), { recursive: true });
const arg = (ad) => process.argv.find((x) => x.startsWith(`--${ad}=`))?.slice(ad.length + 3), hizlar = (arg('hiz') || '4,6').split(',').map(Number), tekrar = +(arg('tekrar') || 1), satir = [], yaz = (x) => { console.log(x); satir.push(x); };
const VERI = (gun, en, gorulen = en) => `const { store, anahtar, gunEkle } = await import('/js/store.js'); const b = anahtar(); store.guncelle((s) => { delete s.bahce; s.gunler = {}; s.saglikVeri ??= {}; s.saglikVeri.uyku = [];
  for (let i = 0; i < ${gun}; i++) s.gunler[gunEkle(b, -i)] = { ogun: { kahvalti: [], ogle: i ? [{ id: 'mercimek-corbasi', p: 0, m: 1 }] : [], aksam: [], ara: [] }, su: i ? 1250 : 0, adim: 0, hareket: [] };
  s.bahce = { enCok: ${en}, gorulen: ${gorulen} }; }); return true;`;
const AC = `(await import('/js/bahceEkran.js')).bahceAc(); return true;`, tik = (s) => `document.querySelector(${JSON.stringify(s)}).dispatchEvent(new MouseEvent('click', { bubbles: true })); return true;`;
const hazirla = async (t, veri, tema = 'koyu') => { await t.git(`/?hazirla${Math.random()}#/daha`); await profilYukle(t.js, 'demo', tema); await t.js(veri); await bekle(250); await t.git(`/?c=${Math.random()}#/daha`); await bekle(900); await t.js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`); };
const surumler = [['yeni', KOK]], once = arg('once');
if (once) { const d = await mkdtemp(join(tmpdir(), 'once-')), g = (...a) => execFileSync('git', a, { cwd: KOK, maxBuffer: 1 << 28 }); g('fetch', '-q', '--depth=1', 'origin', once); execFileSync('tar', ['x', '-C', d], { input: g('archive', once, 'js', 'css', 'index.html', 'sw.js') }); for (const x of readdirSync(KOK)) if (!existsSync(join(d, x)) && x !== '.git') symlinkSync(join(KOK, x), join(d, x)); surumler.unshift(['eski', d]); }
let hata = 0;
for (const hiz of hizlar) for (const [surum, kok] of surumler) {
  const ol = new Map();
  for (let n = 0; n < tekrar; n++) {
  const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok }), birak = await saatSabitle(t, 12);
  await hazirla(t, VERI(28, 191, 191));
  const basla = async () => { await t.js("await import('/js/kesif.js'); return 1;");   await t.js("window.__o = { l: [], on: false }; let s = 0; const f = (z) => { if (__o.on) __o.l.push(z - s); s = z; requestAnimationFrame(f); }; requestAnimationFrame(f); return 1;"); await t.cdp('Emulation.setCPUThrottlingRate', { rate: hiz }); await bekle(500); };
  await basla();
  const olc = async (ad, f, ms) => { await t.js('__o.l = []; __o.on = true; return 1;'); await f(); await bekle(ms); const r = await t.js('__o.on = false; const l = __o.l.slice(1); return [l.length, l.filter((x) => x > 25).length, l.filter((x) => x > 50).length, Math.round(Math.max(...l)), Math.round(l.reduce((a, x) => a + Math.max(0, x - 17), 0))];'); (ol.get(ad) || ol.set(ad, []).get(ad)).push(r); };
  await olc('Bahçem açılışı', () => t.js(AC), 1800);
  await olc('dururken salınma', async () => {}, 2000);
  await olc('su ekle, bitki büyür', () => t.js(tik('[data-bakim="su"]')), 2600); await t.js("for (const b of document.querySelectorAll('.sayfa-arka [data-kapat]')) b.click(); return 1;"); await bekle(500);
  if (surum === 'yeni') { await olc('evre sayfası açılır, büyür', () => t.js(tik('.bh-sirada')), 4600); await t.js(tik('.bh-evre-kat [data-tt-geri]')); await bekle(500); }
  await olc('Bitkilerim açılışı', () => t.js(tik('[data-bitkiler]')), 1800);
  await olc('Bitkilerim kaydırma', () => t.js("const k = document.querySelector('.bh-bitkiler .tt-kaydir'); let y = 0; const f = () => { y += 9; k.scrollTop = y; if (y < k.scrollHeight - k.clientHeight) requestAnimationFrame(f); }; f(); return 1;"), 2200);
  await t.cdp('Emulation.setCPUThrottlingRate', { rate: 1 }); await hazirla(t, VERI(28, 191, 191)); await basla(); await t.js(AC); await bekle(1100); // bahçe açılır açılmaz rafa geçen
  await olc('Bitkilerim, hemen açılırsa', () => t.js(tik('[data-bitkiler]')), 3000);
  hata += t.hatalar.length; if (t.hatalar.length) yaz('  konsol: ' + [...new Set(t.hatalar)].slice(0, 4).join(' | '));
  await t.cdp('Emulation.setCPUThrottlingRate', { rate: 1 }); await birak(); await t.kapat();
  }
  yaz(`\n${surum}, işlemci ${hiz} kat yavaş, ${tekrar} açılışın ortancası\n${'hareket'.padEnd(30)}${['kare', 'takılan', 'uzun', 'en uzun', 'kayıp ms'].map((x) => x.padStart(9)).join('')}   takılanlar`);
  for (const [ad, l] of ol) yaz(ad.padEnd(30) + l[0].map((_, i) => String(l.map((r) => r[i]).sort((x, y) => x - y)[l.length >> 1]).padStart(9)).join('') + `   ${l.map((r) => r[1]).join(' ')}`);
}
yaz(`\nkonsol hatası: ${hata}`);
await writeFile(join(CIKTI, 'olcum.txt'), satir.join('\n'));
if (process.argv.includes('--video')) {
  const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), birak = await saatSabitle(t, 12), kare = [], bekleyen = [];
  await hazirla(t, VERI(28, 190, 186), 'acik');
  t.olaylarDinle('Page.screencastFrame', (p) => { const n = kare.length; kare.push(p.metadata.timestamp); bekleyen.push(writeFile(join(CIKTI, 'video', `${String(n).padStart(4, '0')}.jpg`), Buffer.from(p.data, 'base64'))); t.cdp('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {}); });
  await t.cdp('Page.startScreencast', { format: 'jpeg', quality: 78, maxWidth: 824, maxHeight: 1830, everyNthFrame: 2 });
  const git = async (s, ms) => { await t.js(s); await bekle(ms); };
  await git(AC, 4300); await git(tik('[data-bakim="su"]'), 2600); await t.js("for (const b of document.querySelectorAll('.sayfa-arka [data-kapat]')) b.click(); return 1;");
  await git(tik('.bh-sirada'), 5000); await git(tik('.bh-evre-kat [data-tt-geri]'), 700);
  await git(tik('[data-bitkiler]'), 1500); await git(tik('[data-tur="gul"]'), 5200); await git(tik('.bh-evreler [data-b="3"]'), 2800); await git(tik('.bh-evreler [data-b="8"]'), 3200); await git(tik('.bh-evre-kat [data-tt-geri]'), 700);
  await git(tik('[data-tur="limon"]'), 5000);
  await t.cdp('Page.stopScreencast'); await Promise.all(bekleyen); await writeFile(join(CIKTI, 'video', 'sure.json'), JSON.stringify(kare)); console.log(`video: ${kare.length} kare`); await birak(); await t.kapat();
}
