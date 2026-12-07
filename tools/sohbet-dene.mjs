#!/usr/bin/env node
// Beden sohbeti motorunu komut satırında dener (geliştirici aracı; tarayıcı yok). Yapay profil: tools/profiller.mjs.
//   node tools/sohbet-dene.mjs [--profil yeni|beden-yapay|hamile] "soru 1" "soru 2" ...
// Sorular sırayla aynı konuşmada sorulur (takip soruları bağlamı kullanır).
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gunEkle } = await import('../js/store.js');
const P = await import('./profiller.mjs');
const S = await import('../js/bedenSohbet.js');

const argv = process.argv.slice(2);
const i = argv.indexOf('--profil');
const profil = i >= 0 ? argv.splice(i, 2)[1] : 'beden-yapay';
export function sohbetProfili(ad) {
  store.sifirla();
  store.guncelle((s) => {
    if (ad === 'yeni') { Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 181, kilo: P.YENI_TARTI.at(-1), hedefKilo: 88 }); s.olcum = [{ t: anahtar(), ...P.YENI_OLCU }]; }
    else if (ad === 'hamile') { Object.assign(s.profil, { kurulum: true, kilo: P.HAMILE_TARTI.at(-1), ...P.HAMILE_PROFIL }); s.olcum = []; }
    else { Object.assign(s.profil, { kurulum: true, ...P.BEDEN_YAPAY_KISI }); s.olcum = [{ t: gunEkle(anahtar(), -20), ...P.BEDEN_YAPAY, gogus: P.BEDEN_YAPAY.gogus + 3 }, { t: anahtar(), ...P.BEDEN_YAPAY }]; }
  });
}
sohbetProfili(profil);
let b = {};
const a = S.acilis(store.get(), b);
console.log(`AÇILIŞ: ${a.metin}\n  çip: ${a.ciplar.join(' · ')}`);
const k = S.karsilamaVerisi(store.get());
console.log(`KARŞILAMA: ${k.selam}. ${k.alt}\n  öneri: ${k.oneriler.map((o) => `${o.baslik} (${o.alt}) → ${S.anla(o.soru, {}, S.TAKMA_AD ? [] : []).niyet}`).join(' | ')}`);
for (const q of argv) {
  const c = S.cevapla(q, store.get(), b);
  b = c.baglam;
  console.log(`\n> ${q}\n  [${c.niyet} ${c.puan}] ${c.metin}`);
  if (c.kartlar.length) console.log(`  kart: ${c.kartlar.map((k) => `${k.marka} ${k.beden} / ${k.neden}`).join(' | ')}`);
  console.log(`  çip: ${c.ciplar.join(' · ')}${c.eylemler.length ? `\n  eylem: ${c.eylemler.map((e) => e.ad).join(', ')}` : ''}${c.kayit ? `\n  kayıt: ${JSON.stringify(c.kayit)}` : ''}`);
}
