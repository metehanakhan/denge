import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1.5 }), { js, git, cdp } = t;
await git('/?k=1#/daha'); await profilYukle(js, 'demo', 'acik');
await js("const { store, anahtar } = await import('/js/store.js'); const r = await import('/js/turkiyeRota.js'); store.guncelle((s) => { delete s.turkiye; s.gunler[anahtar()].adim = 1369; r.yolaCik(s, 'agri', anahtar()); s.turkiye.bekleyen = []; }); return 1;");
await git(`/?k=2#/daha`); await bekle(500); await js("await (await import('/js/turkiyeEkran.js')).turkiyeAc(); await (await import('/js/turkiyeHikaye.js')).hikayeAc(4); return 1;"); await bekle(1500);
const dok = (type, l = []) => cdp('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
await js("window.__iz = []; const a = document.querySelector('.tt-hk-alan'); for (const q of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) a.addEventListener(q, (e) => __iz.push(q.slice(7) + Math.round(e.clientY) + '#' + e.pointerId)); return 1;");
for (const cekim of [false, true]) {
  await dok('touchStart', [[206, 380]]); if (cekim) await bekle(700);
  for (let i = 1; i <= 24; i++) {
    await dok('touchMove', [[206, 380 + i * 8]]); if (cekim) await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 40 }); else await bekle(30);
    console.log(i, await js("const e = document.querySelector('.tt-hk'); return [e?.className, e?.style.transform, getComputedStyle(e).transform, getComputedStyle(e).transitionProperty, e.getAnimations().map((a) => a.transitionProperty || a.constructor.name).join('+'), __iz.splice(0).join(' ')].join(' | ')"));
  }
  if (!cekim) { await dok('touchMove', [[206, 385]]); await bekle(100); } await dok('touchEnd'); await bekle(600); console.log('son', await js("return !!document.querySelector('.tt-hk') + ' ' + __iz.splice(0).join(' ')"));
}
await t.kapat();
