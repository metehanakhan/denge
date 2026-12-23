#!/usr/bin/env node
// Asistana komut satırından soru sorar (demo profili, gerçek tarayıcı gerekmez; hızlı deneme için).
//   node tools/asistan-egitim/sor.mjs "Süzme peynir kaç kalori?" "Mercimek çorbası nasıl yapılır? > sıradaki > bir önceki"
//   node tools/asistan-egitim/sor.mjs --dosya sorular.txt      (her satır bir konuşma, " > " ile turlar)
import { readFileSync } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const Z = await import('../../js/mebraZeka.js'); const G = await import('../../js/mebraDiyalog.js'); const M = await import('../../js/mebra.js');
const { store } = await import('../../js/store.js'); const D = await import('../../js/demo.js'); const F = await import('../../js/foods.js'); const IC = await import('../../js/mebraIcerik.js');
await F.paketliYukle(); await IC.icerikYukle();
const kok = new URL('../../', import.meta.url);
Z.modelKur(readFileSync(new URL(Z.MODEL_YOL, kok))); G.bilgiKur(readFileSync(new URL(Z.BILGI_YOL, kok), 'utf8'));

const KA = await import('node:fs'); const out = {}; const hepsi = []; const K='/mnt/project-files/kiloa-asistan/';
let L = []; if (process.argv[2]) L = readFileSync(process.argv[2],'utf8').split('\n').filter(Boolean).map((x)=>x.split(' > ')); else for (const f of ['bilgi','gelistirme','gelistirme2-a','gelistirme2-b','komut']) L.push(...readFileSync(K+f+'.jsonl','utf8').split('\n').filter(Boolean).map((x)=>JSON.parse(x).konusma));
for (const kon of L) { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (globalThis.HAZIR) globalThis.HAZIR(s); }); let b = {};
  for (const q of kon) { let c; try { c = M.cevapla(q, store.get(), b, { simdi: new Date(2026, 11, 22, 18, 30) }); } catch (e) { console.log('HATA', q, e.message); break; } b = c.baglam; const kart = c.w ? 'w:' + c.w.tip : (c.kartlar||[]).length ? 'k:' + c.kartlar.map((x) => x.tip).join(',') : (c.adaylar||[]).length ? 'aday' : ''; hepsi.push({ q, n: c.niyet, kart, m: c.metin.replace(/\u00a0/g,' '), alan: Object.keys(c).filter((z)=>c[z]!=null&&c[z]!==''&&!(Array.isArray(c[z])&&!c[z].length)).join(','), konu: c.baglam?.konu ?? c.baglam?.dan ?? '' }); } }
KA.writeFileSync(process.argv[3]||'/tmp/tarama.json', JSON.stringify(hepsi)); process.exit(0);
