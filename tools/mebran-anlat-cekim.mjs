#!/usr/bin/env node
// "Mebran anlatsın" (js/mebraAnlat.js) tarayıcı denemesi ve ekran görüntüleri. Düğme ekranlara başka işte konur; burada
// yalnız deneme için kartların başlığına eklenir.
//   CHROME=/yol node tools/mebran-anlat-cekim.mjs [çıktı klasörü] [gorsel | davranis] [koyu,acik] [360,412]
// İki tema, 360 ve 412 px, üç kart (Bugün su ve kalori, İlerleme kilo): balon ekranda ve kartın sayısını örtmüyor, top
// dönüyor. Sonra kapanış yolları, art arda basma, klavye, hareket azaltma, topsuz hâl, "Devamını sor", yeniden çizim.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIK = process.argv[2] || '/tmp/mebran-anlat', YALNIZ = process.argv[3] || '', TEMALAR = (process.argv[4] || 'koyu,acik').split(',');
await mkdir(CIK, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, cdp, boyut, goruntu, hatalar } = t;
let hata = 0;
const say = (ad, kosul, ek = '') => { if (!kosul) hata++; console.log(`  ${kosul ? '✓' : '✗'} ${ad}${kosul ? '' : ` ${typeof ek === 'string' ? ek : JSON.stringify(ek)}`}`); };
const medya = (tema, az = false) => cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: az ? 'reduce' : 'no-preference' }, { name: 'prefers-color-scheme', value: tema === 'acik' ? 'light' : 'dark' }] });
export const KARTLAR = {
  su: { rota: 'bugun', kart: '.su-kart', yer: '.kutu-bas > span', sayi: '.kutu-deger' },
  'kalan-kalori': { rota: 'bugun', kart: '.bolum-kalori', yer: null, sayi: '.kg-orta' },
  kilo: { rota: 'ilerleme?sekme=ozet', kart: '.ozet-kilo', yer: '.pk-bas h2', sayi: '.kutu-deger' },
  tabak: { rota: 'ilerleme?sekme=beslenme', kart: '.tabak-kart', yer: '.kart-bas h2', sayi: '.tbk-etiketler' },
};
const ekle = (id) => js(`const M = await import('/js/mebraAnlat.js'); const k = document.querySelector(${JSON.stringify(KARTLAR[id].kart)}); if (!k) return false;
  if (!k.querySelector('[data-anlat]')) { const y = ${KARTLAR[id].yer ? `k.querySelector(${JSON.stringify(KARTLAR[id].yer)})` : 'null'}; if (y) y.insertAdjacentHTML('afterend', M.anlatDugmesi('${id}')); else { k.style.position = 'relative'; k.insertAdjacentHTML('beforeend', M.anlatDugmesi('${id}')); k.lastElementChild.style.cssText = 'position:absolute;right:8px;top:8px;z-index:3'; } } return true`);
let sayac = 0;
async function ac(id, { profil = 'demo', tema = 'koyu', yukle = true } = {}) {
  if (yukle) { await git(`/?p=${++sayac}#/daha`); await profilYukle(js, profil, tema); }
  await git(`/?p=${++sayac}#/${KARTLAR[id].rota}`);
  await js(`const M = await import('/js/mebraTop.js'); window.MT = M; M.T.turBitti = true; for (let i = 0; i < 120 && (M.T.durum !== 'kose' || M.T.mesgul) && M.T.durum !== 'gizli'; i++) await new Promise((r) => setTimeout(r, 100)); document.querySelector('.hk-kapat')?.click(); return 1`);
  if (!(await ekle(id))) throw new Error('kart yok: ' + id);
}
// Gerçek dokunuş (CDP): pointerdown/up ve click birlikte
async function dokun(x, y) {
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function dokunSec(sec) {
  const p = await js(`const e = document.querySelector(${JSON.stringify(sec)}); if (!e) return null; let r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) { e.scrollIntoView({ block: 'center' }); await new Promise((q) => setTimeout(q, 420)); r = e.getBoundingClientRect(); } return [r.left + r.width / 2, r.top + r.height / 2]`);
  if (!p) throw new Error('öğe yok: ' + sec);
  await dokun(...p);
}
const olc = (id) => js(`const q = (s, k = document) => { const e = k.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const k = document.querySelector(${JSON.stringify(KARTLAR[id].kart)}), b = document.querySelector('.mb-anlat.gor');
  return { W: innerWidth, H: innerHeight, sayi: k && q(${JSON.stringify(KARTLAR[id].sayi)}, k), kart: k && (() => { const r = k.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; })(), kok: b && q('.mb-anlat.gor'), balon: b && q('.mb-anlat-balon', b), top: q('.mb-kure'), durum: MT.T.durum, konum: MT.konumu(), kose: MT.kose(), metin: b?.querySelector('.mb-anlat-metin').textContent, tasma: document.documentElement.scrollWidth > innerWidth, sayi_balon: document.querySelectorAll('.mb-anlat').length, menu: q('.alt-menu')?.t, yuzlu: !!b?.classList.contains('yuzlu'), hist: history.state, y: scrollY }`);
const kesisir = (a, b) => a && b && a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
const evde = async (ms = 1500) => { await bekle(ms); const o = await js(`return { d: MT.T.durum, k: MT.konumu(), e: MT.kose(), b: document.querySelectorAll('.mb-anlat').length, g: MT.ogeler().dugme.hidden }`); return { ok: o.d === 'kose' && Math.hypot(o.k.x - o.e.x, o.k.y - o.e.y) < 1.5 && o.k.s === 1 && !o.b && !o.g, o }; };

try {
  if (!YALNIZ || YALNIZ === 'gorsel') {
    for (const tema of TEMALAR) for (const g of (process.argv[5] || '360,412').split(',').map(Number)) {
      await medya(tema); await boyut(g, g === 360 ? 740 : 915);
      for (const id of Object.keys(KARTLAR)) {
        await ac(id, { tema });
        await dokunSec(`${KARTLAR[id].kart} [data-anlat]`);
        await bekle(1900);
        const o = await olc(id), ad = `${id} ${tema} ${g}`;
        await writeFile(join(CIK, `${id}-${tema}-${g}.png`), await goruntu());
        say(`${ad}: balon ekranda, kenar payı 12 px`, o.balon && o.kok.l >= 11.5 && o.kok.r <= o.W - 11.5 && o.balon.t >= 8 && o.balon.b <= (o.menu ?? o.H) && !o.tasma, o);
        say(`${ad}: sayı açık`, !kesisir(o.sayi, o.balon) && !kesisir(o.sayi, o.top), o);
        say(`${ad}: top kartın yanında`, o.durum === 'anlat' && Math.min(Math.abs(o.top.t - o.kart.b), Math.abs(o.top.b - o.kart.t)) < 40 || id === 'tabak', o);
        await dokunSec('[data-anlat-tamam]');
        await bekle(60);
        say(`${ad}: dokunuşla kapanınca odak düğmede, halka çizilmez`, await js(`const a = document.activeElement; return a?.dataset.anlat === '${id}' && !a.matches(':focus-visible')`));
        const e = await evde();
        say(`${ad}: Tamam, top köşede`, e.ok, e.o);
      }
    }
  }
  if (!YALNIZ || YALNIZ === 'davranis') {
    await medya('koyu'); await boyut(412, 915);
    await ac('su');
    const acD = async (bek = 1700) => { await dokunSec('.su-kart [data-anlat]'); await bekle(bek); };
    const kart0 = await js(`return document.querySelector('.su-kart').getBoundingClientRect().top + scrollY`);
    await acD();
    say('kart kaymıyor', Math.abs(kart0 - await js(`return document.querySelector('.su-kart').getBoundingClientRect().top + scrollY`)) < 1);
    // dışarı dokunma
    await dokun(206, 60); say('dışına dokunma', (await evde()).ok);
    say('geçmiş düzgün (nöbet kaydı)', await js(`return history.state?.denge === 'nobet'`), await js('return JSON.stringify(history.state)'));
    // geri tuşu
    await acD(); await js('history.back(); return 1'); { const e = await evde(); say('geri tuşu', e.ok && await js(`return location.hash.startsWith('#/bugun') && history.state?.denge === 'nobet'`), e.o); }
    // Esc ve odak
    await js(`document.querySelector('.su-kart [data-anlat]').focus(); return 1`);
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await bekle(1700);
    say('odak kendiliğinden gitmedi', await js(`return document.activeElement?.dataset.anlat === 'su'`));
    const sekme = async (shift = false) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: shift ? 8 : 0 }); await bekle(60); };
    await sekme(); say('Tab: Devamını sor', await js(`return document.activeElement?.hasAttribute('data-anlat-sor')`));
    await sekme(); say('Tab: Tamam', await js(`return document.activeElement?.hasAttribute('data-anlat-tamam')`));
    for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await bekle(80); say('Esc: odak düğmeye döndü', await js(`return document.activeElement?.dataset.anlat === 'su'`));
    say('Esc: top köşede', (await evde()).ok);
    // kaydırma: az kayınca durur, uzaklaşınca kapanır
    await acD(); await js('scrollBy(0, 24); return 1'); await bekle(500); say('24 px kayınca açık', await js(`return !!document.querySelector('.mb-anlat.gor')`));
    await js('scrollBy(0, 160); return 1'); say('uzaklaşınca kapandı', (await evde()).ok);
    await js('scrollTo(0, 0); return 1');
    // ekran değişimi
    await acD(); await dokunSec('.alt-menu a[href="#/ogunler"]'); { const e = await evde(1900); say('ekran değişimi', e.ok && await js(`return location.hash.startsWith('#/ogunler')`), [e.o, await js('return location.hash')]); }
    await git(`/?p=${++sayac}#/bugun`); await js(`window.MT = await import('/js/mebraTop.js'); for (let i = 0; i < 120 && (MT.T.durum !== 'kose' || MT.T.mesgul); i++) await new Promise((r) => setTimeout(r, 100)); return 1`); await ekle('su'); await ekle('kalan-kalori');
    // art arda: iki kart arasında ve aynı düğmeye hızla
    for (let i = 0; i < 6; i++) { await js(`document.querySelector('${i % 2 ? '.su-kart' : '.bolum-kalori'} [data-anlat]').click(); return 1`); await bekle([40, 150, 420, 90, 700, 30][i]); }
    await bekle(1900); { const o = await olc('su'); say('art arda basma: tek balon, son konu', o.sayi_balon === 1 && /içtin|su yaz/.test(o.metin) && o.durum === 'anlat', o); }
    await js('history.back(); return 1'); { const e = await evde(1700); say('art arda basma sonrası tek geri yeter', e.ok && await js(`return history.state?.denge === 'nobet'`), [e.o, await js('return JSON.stringify(history.state)')]); }
    // Yeniden çizim: su eklenince kart yeniden çizilir (deneme düğmesi gider): balon kapanır, top köşeye
    await acD(); await js(`const { store, anahtar, gun } = await import('/js/store.js'); store.guncelle((s) => { s.gunler[anahtar()].su += 250; }); return 1`); say('kart yeniden çizildi, düğmesi yok: kapandı', (await evde(2600)).ok);
    // üstüne alt sayfa
    await ekle('su'); await acD(); await js(`const U = await import('/js/ui.js'); window.__k = U.sayfaAc({ baslik: 'Deneme', icerik: '<div style="height:200px"></div><div class="kart"><b>Kart</b></div>' }).kapat; return 1`); await bekle(1500);
    say('alt sayfa açılınca kapandı', await js(`return !document.querySelector('.mb-anlat') && MT.T.durum === 'kose'`));
    // alt sayfanın içinde: topsuz, sayfanın üstünde
    await js(`const M = await import('/js/mebraAnlat.js'); const k = document.querySelector('.sayfa .kart'); k.insertAdjacentHTML('beforeend', M.anlatDugmesi('tansiyon')); return 1`);
    await js(`document.querySelector('.sayfa [data-anlat]').click(); return 1`); await bekle(700);
    say('alt sayfada topsuz açılır', await js(`const b = document.querySelector('.mb-anlat.gor.yuzlu.ustte'); if (!b) return false; const r = b.querySelector('.mb-anlat-balon').getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + 20, r.top + 20)) && MT.T.durum === 'kose'`));
    await writeFile(join(CIK, 'alt-sayfa.png'), await goruntu());
    await js('history.back(); return 1'); await bekle(500); say('geri: önce balon', await js(`return !document.querySelector('.mb-anlat') && !!document.querySelector('.sayfa-arka:not(.kapaniyor)')`));
    await js('__k(); return 1'); await bekle(500);
    // Devamını sor: sohbet açılır, soru sorulur, kapanınca top köşede
    await acD(); await dokunSec('[data-anlat-sor]'); await bekle(3200);
    say('Devamını sor: sohbet ve soru', await js(`const s = document.querySelector('.mb-sohbet'); return !!s && s.textContent.includes('Suyum ne durumda?') && !document.querySelector('.mb-anlat')`));
    await writeFile(join(CIK, 'devam.png'), await goruntu());
    await bekle(2500); await js(`document.querySelector('.mb-sohbet [data-kapat]').click(); return 1`); { const e = await evde(2200); say('sohbet kapanınca top köşede', e.ok, e.o); }
    // Top uçarken sohbet
    await js(`document.querySelector('.su-kart [data-anlat]').click(); return 1`); await bekle(300); await js(`(await import('/js/mebraEkran.js')).mebraAc({}); return 1`); await bekle(2500);
    say('uçarken sohbet açılırsa top sohbette', await js(`return !document.querySelector('.mb-anlat') && ['kahraman', 'baslik'].includes(MT.T.durum)`), await js('return MT.T.durum'));
    await js(`document.querySelector('.mb-sohbet [data-kapat]').click(); return 1`); say('sonra köşede', (await evde(2200)).ok);
    // hareket azaltma: top uçmaz
    await medya('koyu', true); await bekle(300);
    await js(`document.querySelector('.su-kart [data-anlat]').click(); return 1`); await bekle(500);
    { const o = await olc('su'); say('hareket azaltma: top köşede, yüzlü balon', o.yuzlu && o.durum === 'kose' && !kesisir(o.sayi, o.balon), o); }
    await writeFile(join(CIK, 'azaltilmis.png'), await goruntu());
    await dokunSec('[data-anlat-tamam]'); await bekle(300); say('hareket azaltma: kapandı, köşedeki topa basılmadı', await js(`return !document.querySelector('.mb-anlat, .mb-sohbet')`));
    await medya('koyu');
    // top yok (kurulum ya da kapalı)
    await js(`MT.mebraTopuKur(false); document.querySelector('.su-kart [data-anlat]').click(); return 1`); await bekle(900);
    say('top gizliyken balon topsuz', await js(`return !!document.querySelector('.mb-anlat.gor.yuzlu') && document.querySelector('.mb-top').classList.contains('gizli')`), await js(`return [document.querySelector('.mb-anlat')?.className, document.querySelector('.mb-top').className, MT.T.gorunur, MT.T.durum, location.hash]`));
    await js(`(await import('/js/mebraAnlat.js')).anlatKapat(); MT.mebraTopuKur(true); return 1`);
    say('kendiliğinden balon yok', await js(`return !document.querySelector('.mb-ipucu')`));
  }
  const cid = hatalar.filter((x) => !/404|favicon/.test(x)); say('konsol temiz', !cid.length, cid.slice(0, 3));
} finally { await t.kapat(); }
console.log(hata ? `${hata} sorun` : 'Tamam'); process.exit(hata ? 1 : 0);
