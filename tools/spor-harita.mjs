#!/usr/bin/env node
// Kas haritasının yeri: her hareket gerçek oturum ekranında, harita açık. node tools/spor-harita.mjs <çıktı> <k|e> [koyu|acik] [hareketler] [ayna]
// EKRAN=360x640: küçük telefon. Yalnız sahnenin resmi yazılır; kart, YER'deki antrenör sınırına girerse çıkış kodu 1.
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const [cikti, c = 'k', tema = 'koyu', secim = '', ayna = ''] = process.argv.slice(2), [G, Y] = (process.env.EKRAN || '390x844').split('x').map(Number);
await mkdir(cikti, { recursive: true });
const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 1 }), { js, git, cdp } = t; await t.boyut(G, Y, 1, true);
await git('/?h=1#/daha'); await bekle(400); await profilYukle(js, 'demo', tema);
await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = '${c}'; s.profil.saglik = {}; });`); await git('/?c=2#/plan'); await bekle(700);
const idler = secim ? secim.split(',') : await js(`return Object.keys((await import('/js/hareketAnlatim.js')).ANLATIM);`); let kotu = 0;
// Tek oturumda bütün hareketler; "Hareketi atla" ile sıradakine geçilir
await js(`const { oturumAc } = await import('/js/antrenmanOturum.js'), { hareketBul } = await import('/js/antrenmanKutuphane.js');
  oturumAc({ baslik: 'x', nasil() {}, bitti: () => ({ html: '', bagla() {} }), adimlar: ${JSON.stringify(idler)}.map((id) => ({ h: { ...hareketBul(id), hedef: 12 }, set: 1, setler: 3, ara: 30 })) });`); await bekle(1100);
for (const [n, id] of idler.entries()) {
  const r = await js(`const { ANLATIM } = await import('/js/hareketAnlatim.js'), { YER } = await import('/js/hareketYer.js'); if (${n}) document.querySelector('[data-atla]').click(); await new Promise((r) => setTimeout(r, 150));
    const s = [...document.querySelectorAll('.an-sahne[data-oynat]')].at(-1), v = s.querySelector('video'), k = s.querySelector('.an-harita'), a = ANLATIM['${id}']; if (${!!ayna}) s.classList.add('ayna'); if (${!!ayna}) { const y0 = s.clientHeight; s.style.flex = 'none'; s.style.height = y0 - 1 + 'px'; await new Promise((r) => setTimeout(r, 120)); }
    v.pause(); await new Promise((r) => { v.onseeked = r; v.currentTime = a.sure * .42; setTimeout(r, 1200); }); s.kareCiz(2, a.sure * .42); await new Promise((r) => setTimeout(r, 330));
    const S = s.getBoundingClientRect(), K = k.getBoundingClientRect(), Q = s.querySelector('.an-kare').getBoundingClientRect(), t = YER['${c}-${id}']; let ic = 0;
    for (let i = 0; i < 20; i++) { const y0 = Q.top + Q.height * i / 20, y1 = y0 + Q.height / 20; if (y1 < K.top || y0 > K.bottom || !K.width) continue; let l = parseInt(t[i], 36) / 35, r = parseInt(t[20 + i], 36) / 35; if (s.classList.contains('ayna')) [l, r] = [r, l]; if (l + r >= .99) continue; const x0 = Q.left + l * Q.width, x1 = Q.right - r * Q.width; ic = Math.max(ic, Math.min(K.right, x1) - Math.max(K.left, x0)); }
    return { S: [S.x, S.y, S.width, S.height], kart: K.width ? [Math.round(K.width), Math.round(K.height)] : null, tur: [...k.classList].slice(1).join(), adsiz: k.querySelector('p').hidden, kay: s.style.getPropertyValue('--kay'), beden: Math.round(k.querySelector('.an-bedenler').getBoundingClientRect().width), ic: Math.round(ic) };`);
  if (r.ic > 0 || !r.kart) kotu++;
  console.log(c, id, JSON.stringify({ ...r, S: undefined }), r.ic > 0 ? 'ANTRENÖRE GİRİYOR' : r.kart ? '' : 'YER YOK');
  const b = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: r.S[0], y: r.S[1], width: r.S[2], height: r.S[3], scale: 1 } }); await writeFile(join(cikti, `${c}-${id}${ayna ? '-ayna' : ''}.png`), Buffer.from(b.data, 'base64'));
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + [...new Set(t.hatalar)].join('\n'));
await t.kapat(); process.exit(kotu ? 1 : 0);
