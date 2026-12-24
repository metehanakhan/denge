#!/usr/bin/env node
// Ölçüler sekmesi (Ölçülerim, Vücut kompozisyonu) ve "Nasıl ölçerim?" rehberi: iki tema, kadın ve erkek, dolu ve boş, 360 ve 412 px, büyük yazı.
//   node tools/olcum-rehber-cekim.mjs [--sadece sekme,rehber]  → docs/tasarim/onay/olcum-rehber/<sahne>.jpg
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { acKodu, adimKodu, OLCUM_KODU, KAPAT_KODU } from './olcum-tasma.mjs';
const arg = (ad, v) => { const i = process.argv.indexOf('--' + ad); return i < 0 ? v : process.argv[i + 1]; };
const sadece = arg('sadece', 'sekme,rehber').split(',');
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'olcum-rehber'); await mkdir(CIKTI, { recursive: true });
let sorun = 0;
const isler = [];
for (const cins of ['e', 'k']) for (const [tema, g, y] of [['koyu', 412, 915], ['acik', 360, 740]]) isler.push({ cins, tema, g, y });
async function kos({ cins, tema, g, y }) {
  const t = await tarayiciAc({ genislik: g, yukseklik: y, olcek: 2 }), { js, git, cdp } = t;
  const cek = async (ad) => { const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); await writeFile(join(CIKTI, `${ad}-${cins}-${tema}-${g}.jpg`), Buffer.from(r.data, 'base64')); };
  let n = 0;
  await t.boyut(g, y, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema);
  await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = '${cins}'; });`);
  if (sadece.includes('sekme')) for (const hal of ['dolu', 'bos']) {
    if (hal === 'bos') await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.olcum = []; });`);
    await git(`/?s=${++n}#/vucut`); await bekle(900);
    await cek(`sekme-${hal}-0`);
    if (hal === 'dolu') await js(`document.querySelector('[data-olculer-diger]').open = true`);
    for (const [i, s] of ['[data-olculer]', '[data-olculer-diger]', '[data-tur="kompozisyon"]'].entries()) {
      await js(`const e = document.querySelector('${s}'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 130); return true;`); await bekle(2200);
      await cek(`sekme-${hal}-${i + 1}`);
      const r = await js(`const top = document.querySelector('.mb-top')?.getBoundingClientRect(); const d = document.scrollingElement;
        const kesik = [...document.querySelectorAll('[data-olculer] :is(b, span, button), [data-tur="kompozisyon"] :is(b, span, button)')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && getComputedStyle(e).textOverflow !== 'ellipsis').map((e) => e.className + ':' + e.textContent.trim().slice(0, 24));
        const ust = top ? [...document.querySelectorAll('#icerik button, #icerik a, #icerik .ok-olc')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height <= 76 && r.width <= 220 && Math.min(r.right, top.right) - Math.max(r.left, top.left) > 4 && Math.min(r.bottom, top.bottom) - Math.max(r.top, top.top) > 4; }).map((e) => e.textContent.trim()) : [];
        return { yatay: d.scrollWidth > innerWidth, kesik, ust };`);
      if (r.yatay || r.kesik.length || r.ust.length) { sorun++; console.log('✗', hal, i + 1, cins, tema, g, JSON.stringify(r)); }
    }
  }
  if (sadece.includes('rehber')) {
    await git(`/?r=${++n}#/vucut`); await bekle(700);
    for (const b of ['boyun', 'kol']) {
      await js(acKodu(b)); await bekle(900);
      for (const a of ['bul', 'sar', 'oku', 'hata']) {
        if (b === 'kol' && a !== 'bul') continue;
        await js(adimKodu(a)); await bekle(a === 'sar' ? 2600 : 1100); await cek(`rehber-${b}-${a}`);
        const s = await js(OLCUM_KODU); if (s.length) { sorun++; console.log('✗', b, a, cins, tema, g, s.join('; ')); }
      }
      if (b === 'boyun') { // Parmakla: sola geçer, az kaydırınca geri döner, uçta kalır, kenardan başlayınca geçmez, Yanlış'ta kapalı
        await js(`document.querySelector('[data-om-hata="0"]').click(); document.querySelector('[data-om-adim="0"]').click(); return true;`); await bekle(700);
        const Y = await js(`const r = document.querySelector('[data-om-medya]').getBoundingClientRect(); return Math.round(r.top + r.height * 0.4);`);
        const adimi = () => js(`return +document.querySelector('[data-om-adim][aria-selected="true"]').dataset.omAdim`);
        const parmak = async (x0, x1, ara = null) => { const d = (type, x) => cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: Y }] });
          await d('touchStart', x0); for (let i = 1; i <= 8; i++) { await d('touchMove', x0 + ((x1 - x0) * i) / 8); await bekle(30); } if (ara) await cek(ara); else await bekle(200); await d('touchEnd'); await bekle(900); return adimi(); };
        const sonuc = [await parmak(g * 0.8, g * 0.4, 'kaydirma-ara'), await parmak(g * 0.6, g * 0.52), await parmak(g * 0.8, g * 0.2), await parmak(g * 0.8, g * 0.2), await parmak(g * 0.3, g * 0.8), await parmak(8, g * 0.7)];
        const dokun = async (x) => { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: Y }] }); await bekle(60); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await bekle(700); return adimi(); };
        for (const x of [0.8, 0.8, 0.2, 0.2, 0.2, 0.8]) sonuc.push(await dokun(g * x)); // sağ ileri, sol geri; uçlarda kalır
        await js(`document.querySelector('[data-om-hata="1"]').click(); return true;`); await bekle(500); sonuc.push(await parmak(g * 0.8, g * 0.2), await dokun(g * 0.8)); await js(`document.querySelector('[data-om-hata="0"]').click(); return true;`); await bekle(400);
        const katman = await js(`const l = [...document.querySelectorAll('.or-katman')]; return l.length + ' ' + (l.at(-1).style.transform || 'yerinde')`);
        console.log('kaydırma', cins, g, sonuc.join(' '), katman); if (sonuc.join() !== '1,1,2,2,1,1,2,2,1,0,0,1,1,1' || katman !== '1 yerinde') { sorun++; console.log('✗ kaydırma', cins, g, 'beklenen 1,1,2,2,1,1,2,2,1,0,0,1,1,1'); }
      }
      await js(`document.querySelector('[data-om-hata="0"]').click(); document.querySelector('[data-om-adim="2"]').click(); return true;`); await bekle(200);
      await js(`document.querySelector('[data-om-ileri]').click(); return true;`); await bekle(900); await cek(`rehber-${b}-olc`);
    }
    // Ölçü günü: iki ölçü üst üste kaydedilir → sonuç ve özet
    await js(`${KAPAT_KODU.replace('return true;', '')} const { store } = await import('/js/store.js'); const { gunEkle, anahtar } = await import('/js/store.js');
      store.guncelle((s) => { s.olcum = [{ t: gunEkle(anahtar(), -28), boyun: 41, bel: 104, karin: 107, kalca: 110 }, { t: gunEkle(anahtar(), -14), boyun: 40.5, bel: 102, karin: 105, kalca: 109 }]; });
      window.__omKapat = (await import('/js/olcumModu.js')).olcumAc('boyun', { sirali: true, liste: ['boyun', 'bel', 'karin', 'kalca'] }).kapat; return true;`);
    for (const [i, v] of [40, 100.5, 104, 108.5].entries()) {
      for (let q = 0; q < 30 && !(await js(`return !!document.querySelector('.olcum-modu .om-olc [data-cet="1"] .ct-pencere')`)); q++) await bekle(100);
      await js(`const p = document.querySelector('.olcum-modu [data-cet="1"] .ct-pencere'); p.scrollLeft = Math.round((${v} - 10) / 0.5) * 9; p.dispatchEvent(new Event('scroll')); return true;`); await bekle(600);
      await js(`document.querySelector('[data-om-kaydet]').click(); return true;`); await bekle(900);
      if (i === 1) await cek('sonuc-bel');
      await js(`document.querySelector('[data-om-sonraki]').click(); return true;`); await bekle(500);
    }
    await bekle(500); await cek('ozet-0'); await js(`document.querySelector('.olcum-modu .sayfa-govde').scrollTop = 9999; return true;`); await bekle(300); await cek('ozet-1');
  }
  if (t.hatalar.length) { sorun++; console.log('✗ konsol', cins, tema, [...new Set(t.hatalar)].slice(0, 4).join(' | ').slice(0, 600)); }
  await t.kapat();
}
await Promise.all(isler.map(kos));
console.log(sorun ? `ÖLÇÜM ${sorun} sorun` : 'ÖLÇÜM temiz');
