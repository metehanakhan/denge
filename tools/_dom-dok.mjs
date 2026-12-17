import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const t = await tarayiciAc({});
await t.git('/#/daha'); await profilYukle(t.js, 'demo', 'koyu');
await t.git('/?x=' + Date.now() + '#/ilerleme'); await bekle(500);
for (const s of ['kilo', 'beslenme', 'vucut']) {
  await t.js(`document.querySelector('[data-ilerleme-sekme="${s}"]').click(); return 1`); await bekle(600);
  console.log('== ' + s, await t.js(`return location.hash + JSON.stringify([...document.querySelectorAll('#icerik section, #icerik .kart, #icerik details')].slice(0,40).map(e => e.tagName.toLowerCase()+'.'+[...e.classList].join('.')+(e.dataset&&Object.keys(e.dataset).length?JSON.stringify(e.dataset):'')+' | '+(e.querySelector('h2,h3,b')?.textContent||'').trim().slice(0,30)))`));
}
console.log(await t.js(`location.hash='#/bugun'; await new Promise(r=>setTimeout(r,800)); const k=document.querySelector('.bolum-kalori'); return k.innerHTML.slice(0,600)`));
await t.kapat();
