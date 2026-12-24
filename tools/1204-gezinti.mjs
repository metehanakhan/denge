#!/usr/bin/env node
// 1.20.4 yayın öncesi gezinti: bütün ekranlar küçük telefonda (360×780, yazı %100) iki temada tek tek çekilir; konsol hatası ve açılmayan ekran yazılır.
//   node tools/1204-gezinti.mjs [--tema koyu] [--sadece bugun,adim] [--profil yeni] [--cins k]  → docs/tasarim/onay/1204-gezinti/<tema>-<yer>.jpg
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { YERLER } from './tasma-denetimi.mjs';
import { EK_YERLER, buyukGun } from './kucuk-ekran-tarama.mjs';
const arg = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? v : process.argv[i + 1]; };
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1204-gezinti'); await mkdir(CIKTI, { recursive: true });
const sadece = arg('sadece', '').split(',').filter(Boolean), TEMA = arg('tema', 'koyu,acik').split(','), P = 3, PROFIL = arg('profil', 'demo'), CINS = arg('cins', ''), EK = [PROFIL !== 'demo' && PROFIL, CINS].filter(Boolean).map((x) => `-${x}`).join(''); let kotu = 0;
const yerler = [...YERLER, ...EK_YERLER].filter(([ad]) => !sadece.length || sadece.includes(ad));
for (const tema of TEMA) await Promise.all(Array.from({ length: P }, async (_, p) => {
  const t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 2 }), { js, git, cdp } = t; let n = 0, h = 0;
  await t.boyut(360, 780, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, PROFIL, tema); if (PROFIL === 'demo') await js(buyukGun(9240));
  if (CINS) await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { Object.assign(s.profil, ${CINS === 'k' ? "{ cinsiyet: 'k', ad: 'Elif', boy: 166 }" : "{ cinsiyet: 'e' }"}); }); return 1`);
  for (const [ad, rota, hazirla] of yerler.filter((_, i) => i % P === p)) {
    try { await git(`/?c=${++n}#/${rota}`); await bekle(600); if (hazirla) { await js(hazirla); await bekle(700); } } catch (e) { kotu++; console.log('✗ açılmadı', tema, ad, String(e.message).slice(0, 200)); }
    const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 74 }).catch(() => null); if (r) await writeFile(join(CIKTI, `${tema}${EK}-${ad}.jpg`), Buffer.from(r.data, 'base64'));
    if (t.hatalar.length > h) { kotu++; console.log('✗ konsol', tema, ad, [...new Set(t.hatalar.slice(h))].slice(0, 3).join(' | ').slice(0, 400)); h = t.hatalar.length; }
  }
  await t.kapat();
}));
console.log(kotu ? `GEZİNTİ ${kotu} sorun` : `GEZİNTİ temiz (${yerler.length} yer × ${TEMA.length} tema)`);
