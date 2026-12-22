#!/usr/bin/env node
// Ekran kalitesi turu (22 Aralık): uygulamanın bütün ana ekranları ve alt sayfaları, iki temada, tam boy.
//   node tools/ekran-kalite-cekim.mjs <çıktı klasörü> [--tema koyu|acik|ikisi] [--gen 412] [--is 3] [ekran...]
// Ekranlar işçilere bölünür (her işçi kendi tarayıcısı). Veri yapay (tools/profiller.mjs demo ve yeni profilleri).
import { writeFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = process.argv.slice(2), sec = [], ayar = { tema: 'ikisi', gen: '412', is: '3', parca: '' };
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith('--')) ayar[arg[i].slice(2)] = arg[++i]; else sec.push(arg[i]);
const CIKTI = sec.shift() || 'cekim-ekran-kalite';
const DAHA = ['planim', 'haftalik', 'kutuphane', 'tarifler', 'yemeklerim', 'kartlar', 'beden', 'magaza', 'eger', 'tercih', 'profil', 'hesap', 'modlar', 'program', 'su', 'hatirlatma', 'ortak', 'hc', 'adim', 'gorunum', 'widget', 'geri', 'rapor', 'yardim', 'hakkinda', 'sorun'];
// tam: sayfa boyunca; tikla: sırayla dokunulan öğeler (alt sayfa görünür alanla çekilir)
export const EKRANLAR = [
  ['bugun', 'bugun'], ['bugun-yeni', 'bugun', null, 'yeni'], ['ogunler', 'ogunler'], ['ogunler-yeni', 'ogunler', null, 'yeni'],
  ...['ozet', 'kilo', 'beslenme', 'vucut'].flatMap((s) => [[`ilerleme-${s}`, `ilerleme?sekme=${s}`], [`ilerleme-${s}-yeni`, `ilerleme?sekme=${s}`, null, 'yeni']]),
  ['olcum', 'vucut'], ['olcum-yeni', 'vucut', null, 'yeni'], ['daha', 'daha'],
  ['hizli-ekle', 'bugun', ['[data-hizli-ekle]']], ['takvim', 'ilerleme?sekme=ozet', ['[data-takvim-ac]']], ['tarih-sec', 'bugun', ['[data-gun-sec]']],
  ...DAHA.map((d) => [`daha-${d}`, 'daha', [`#icerik [data-e="${d}"]`]]),
].map(([id, rota, tikla, profil = 'demo']) => ({ id, rota, tikla, profil }));

if (!ayar.parca && process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(CIKTI, { recursive: true });
  const k = await Promise.all(Array.from({ length: +ayar.is }, (_, i) => new Promise((c) => spawn(process.execPath, [process.argv[1], ...arg, '--parca', `${i}/${ayar.is}`], { stdio: 'inherit' }).on('exit', c))));
  process.exit(k.some(Boolean) ? 1 : 0);
}
if (ayar.parca) {
  const { tarayiciAc, bekle } = await import('./tarayici.mjs');
  const { profilYukle } = await import('./profiller.mjs');
  const [no, kac] = ayar.parca.split('/').map(Number), G = +ayar.gen, Y = G < 400 ? 780 : 915;
  const isler = EKRANLAR.filter((e) => !sec.length || sec.some((s) => e.id === s || (s.endsWith('*') && e.id.startsWith(s.slice(0, -1)))))
    .flatMap((e) => (ayar.tema === 'ikisi' ? ['koyu', 'acik'] : [ayar.tema]).map((tema) => ({ ...e, tema }))).filter((_, i) => i % kac === no)
    .sort((a, b) => (a.profil + a.tema).localeCompare(b.profil + b.tema));
  const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
  const { js, git, boyut } = t;
  let onceki = '', n = 0;
  for (const e of isler) {
    await boyut(G, Y, 2, true);
    if (onceki !== e.profil + e.tema) { await git('/?hazirla#/daha'); await profilYukle(js, e.profil, e.tema); onceki = e.profil + e.tema; await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.mebra = { ...(s.mebra || {}), ipucuKapali: true }; }); return 1`); }
    await git(`/?c=${++n}#/${e.rota}`);
    // Asistan topunun açılış turu bitsin, balon kapansın (karta binmesin)
    await js(`const M = await import('/js/mebraTop.js'); for (let i = 0; i < 80 && (M.T.durum !== 'kose' || M.T.mesgul); i++) await new Promise((r) => setTimeout(r, 60)); return 1`).catch(() => 0); await bekle(300);
    await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return 1`); await bekle(250);
    let bulundu = true;
    for (const s of e.tikla || []) { bulundu = await js(`const x = document.querySelector(${JSON.stringify(s)}); x?.click(); return !!x`); await bekle(900); }
    if (!bulundu) { console.log(`  BULUNAMADI ${e.id}`); continue; }
    const boy = await js(e.tikla ? `const s = document.querySelector('.sayfa'); return s ? 0 : document.documentElement.scrollHeight` : 'return document.documentElement.scrollHeight');
    if (boy > Y) { await boyut(G, Math.min(boy, 5200), 2, true); await bekle(500); }
    await writeFile(join(CIKTI, `${e.id}-${e.tema}.png`), await t.goruntu());
  }
  if (t.hatalar.length) console.log('konsol:', [...new Set(t.hatalar)].slice(0, 5));
  await t.kapat(); process.exit(0);
}
