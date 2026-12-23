#!/usr/bin/env node
// Antrenman ekranının hareketli örneği: kareler tek tek çekilir (gerçek zaman beklenmez). ffmpeg ile birleştirilir.
// node tools/spor-video.mjs <kare klasörü> <e|k> <koyu|acik> [tekrar=3] [fps=12] [parça=0/1]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const [cikti, cins = 'k', tema = 'koyu', tekrar = 3, fps = 12, parca = '0/1'] = process.argv.slice(2);
await mkdir(cikti, { recursive: true });
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1.5 });
const { js, git, boyut } = t;
const [gen, yuk] = (process.env.EKRAN || '390x844').split('x').map(Number);
await boyut(gen, yuk, 1.5, true);
await git('/?h=1#/daha'); await bekle(500);
await profilYukle(js, 'demo', tema);
await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = '${cins}'; s.profil.saglik = {}; });`);
await git('/?c=2#/plan'); await bekle(900);
await js(`(await import('/js/antrenmanEkran.js')).antrenmanAc();`); await bekle(1100);
await js(`document.querySelector('[data-basla]').click();`); await bekle(3400);
// Uygulamanın kendi saati durur (klip takılırsa sayaç kendi işler; burada kareleri biz sürüyoruz)
await js(`window.requestAnimationFrame = () => 0; for (let i = 1; i < 99999; i++) { clearInterval(i); clearTimeout(i); } const v = document.querySelector('.an-sahne video'); v.pause(); document.head.insertAdjacentHTML('beforeend', '<style>.an-halka .on, .an-harita { transition: none !important; }</style>');`);
const sure = 4.75, hedef = 12;
const [pi, pn] = parca.split('/').map(Number), N = Math.round(sure * tekrar * fps);
for (let i = Math.floor(N * pi / pn); i < Math.floor(N * (pi + 1) / pn); i++) {
  const T = i / fps, tur = Math.floor(T / sure), s = T % sure;
  await js(`const s = document.querySelector('[data-oynat]'), v = s.querySelector('video'); await new Promise((r) => { v.onseeked = r; v.currentTime = ${s.toFixed(3)}; setTimeout(r, 400); });
    s.kareCiz(${tur}, ${s.toFixed(3)}); document.querySelector('.an-halka [data-sayac]').textContent = ${tur}; document.querySelector('[data-halka]').style.setProperty('--o', ${tur / hedef});`);
  await writeFile(join(cikti, `${cins}-${String(i).padStart(3, '0')}.png`), await t.goruntu());
}
await t.kapat();
