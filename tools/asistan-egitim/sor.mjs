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
let l = process.argv.slice(2); if (l[0] === '--dosya') l = readFileSync(l[1], 'utf8').split('\n').filter((x) => x.trim() && !x.startsWith('#'));
for (const k of l) {
  store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); }); let b = {};
  for (const q of k.split(' > ')) {
    const c = M.cevapla(q, store.get(), b, { simdi: new Date(2026, 11, 22, 18, 30) }); b = c.baglam;
    console.log(`S: ${q}\nM: [${c.niyet}] ${c.metin.replace(/\u00a0/g, ' ')}${c.w ? `\n   KART ${c.w.tip} ${JSON.stringify(c.w).slice(0, 220)}` : ''}\n   ÇİP ${c.ciplar.map((x) => x?.metin ?? x).join(' | ')}`);
  }
  console.log('');
}
process.exit(0);
