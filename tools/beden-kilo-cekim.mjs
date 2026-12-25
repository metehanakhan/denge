#!/usr/bin/env node
// Ölçüler'deki dönen model uygulamanın içinde: kadın ve erkek, zayıf, orta ve kilolu, ayrıca Bugün'deki küçük hâli.
// Kişiler yapaydır: ölçüleri modelin kendi tablosundan (img/manken/manken.json) alınır, kimsenin ölçüsü değildir.
//   node tools/beden-kilo-cekim.mjs [--genislik 412|360] [--tema koyu|acik] [--kok <klasör>] → docs/tasarim/onay/beden-kilo/<k|e>-<hâl>-<açı>-<tema>-<genişlik>.jpg
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const bayrak = (ad, d) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? d : process.argv[i + 1]; };
const G = +bayrak('genislik', 412), TEMA = bayrak('tema', 'acik'), kok = bayrak('kok', KOK);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'beden-kilo');
await mkdir(CIKTI, { recursive: true });
const VERI = JSON.parse(await readFile(join(kok, 'img/manken/manken.json'), 'utf8')).varyantlar;
const HAL = { zayif: 21, orta: 26, kilolu: 34 }, BOY = { e: 178, k: 165 };
let sorun = 0;
async function kos(cins) {
  const t = await tarayiciAc({ genislik: G, yukseklik: G === 360 ? 740 : 915, olcek: 2, kok }), { js, git, cdp } = t;
  await git('/?hazirla#/daha');
  let n = 0;
  for (const [hal, bki] of Object.entries(HAL)) {
    await profilYukle(js, 'demo', TEMA);
    const kg = Math.round(bki * (BOY[cins] / 100) ** 2 * 10) / 10;
    const c = VERI[cins].reduce((a, b) => (Math.abs(b.bki - bki) < Math.abs(a.bki - bki) ? b : a)).cevre;
    const olcu = Object.fromEntries(['boyun', 'omuz', 'gogus', 'kol', 'bel', 'karin', 'kalca', 'uyluk', 'baldir'].map((k) => [k, Math.round(c[k] * 2) / 2]));
    await js(`const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { Object.assign(s.profil, { cinsiyet: '${cins}', boy: ${BOY[cins]}, kilo: ${kg}, hedefKilo: ${hal === 'kilolu' ? Math.round(kg * 0.85) : kg} });
      s.tarti = [{ t: anahtar(), kg: ${kg} }]; s.olcum = [{ t: anahtar(), ...${JSON.stringify(olcu)} }]; });`);
    await git(`/?h=${++n}#/vucut`); await bekle(1500);
    // Parmakla sağa üç kare (90°); sonda beklenir ki fırlatılmış sayılmasın
    const cevir = async () => {
      const k = await js(`const r = document.querySelector('.m3-sahne').getBoundingClientRect(); return { x: r.left + r.width / 2 - 40, y: r.top + r.height * 0.45 };`);
      const d = (type, x) => cdp('Input.dispatchMouseEvent', { type, x, y: k.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
      await d('mousePressed', k.x);
      for (let i = 1; i <= 12; i++) { await d('mouseMoved', k.x + (78 * i) / 12); await bekle(25); }
      for (let i = 0; i < 6; i++) { await bekle(60); await d('mouseMoved', k.x + 78 + (i % 2) * 0.4); }
      await d('mouseReleased', k.x + 78); await bekle(1300);
    };
    for (const [aci, no] of [['on', 0], ['yan', 3], ['arka', 6]]) {
      if (no) await cevir();
      const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
      await writeFile(join(CIKTI, `${cins}-${hal}-${aci}-${TEMA}-${G}.jpg`), Buffer.from(r.data, 'base64'));
    }
    if (await js('return document.scrollingElement.scrollWidth > innerWidth')) { sorun++; console.log('✗ yana taşma', cins, hal, G); }
  }
  if (t.hatalar.length) { sorun++; console.log('✗ hata', cins, t.hatalar.slice(0, 3)); }
  await t.kapat();
}
for (const c of ['k', 'e']) await kos(c);
console.log(sorun ? `✗ ${sorun} sorun` : '✓ 18 görüntü');
process.exit(sorun ? 1 : 0);
