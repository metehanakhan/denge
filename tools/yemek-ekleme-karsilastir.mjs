#!/usr/bin/env node
// 1202/program: yemek ekleme süresini aynı makinede iki sürümde ölçer (önce / sonra, dönüşümlü; makineler arası fark karışmaz).
//   node tools/yemek-ekleme-karsilastir.mjs <önceki commit, tam SHA> [tur]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KOK } from './tarayici.mjs';

const [once, tur = '2'] = process.argv.slice(2);
const git = (...a) => execFileSync('git', a, { cwd: KOK, stdio: 'inherit' });
const yer = mkdtempSync(join(tmpdir(), 'kiloa-olcum-'));
const kopya = join(yer, 'once');
try { execFileSync('git', ['cat-file', '-e', once + '^{commit}'], { cwd: KOK, stdio: 'ignore' }); } catch { git('fetch', '--depth', '1', 'origin', once); }
git('worktree', 'add', '--detach', kopya, once);
const sonuc = { once: [], sonra: [] };
const olc = (ad, i) => {
  console.log(`== ${ad} ${i + 1}`);
  const j = join(yer, `${ad}-${i}.json`);
  execFileSync('node', ['tools/akicilik-olcum.mjs', '--sahne', 'ekleme', '--iz', '--tekrar', '7', '--json', j, ...(ad === 'once' ? ['--kok', kopya] : [])], { cwd: KOK, stdio: 'inherit' });
  sonuc[ad].push(JSON.parse(readFileSync(j, 'utf8')).sahneler);
};
for (let i = 0; i < +tur; i++) { olc('once', i); olc('sonra', i); }
git('worktree', 'remove', '--force', kopya);
const ort = (l) => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
console.log(`\nÖZET (${tur} turun ortalaması, her tur 7 tekrarın ortancası, CPU ×4; ms)`);
sonuc.sonra[0].forEach((s, i) => {
  const al = (ad, f) => ort(sonuc[ad].map((x) => f(x[i]) || 0));
  const yaz = (ad) => `ilk kare ${al(ad, (x) => x.ilk)} · uzun görev ${al(ad, (x) => x.ltTop)} (en uzun ${al(ad, (x) => x.ltEn)}) · JS ${al(ad, (x) => x.iz.js)} · HTML ${al(ad, (x) => x.iz.html)} · stil ${al(ad, (x) => x.iz.stil)} · yerleşim ${al(ad, (x) => x.iz.yerlesim)} · boyama ${al(ad, (x) => x.iz.boyama)}`;
  console.log(`  ${s.ad}\n    önce : ${yaz('once')}\n    sonra: ${yaz('sonra')}`);
});
