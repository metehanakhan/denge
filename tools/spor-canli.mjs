#!/usr/bin/env node
// Spor oturumunun canlı denetimi: kareler elle sürülmez, gerçek zamanda oynatılır.
// node tools/spor-canli.mjs [tekrar,harita,sure,yan,dinlen,nasil,azalt,yok,izinsiz,cevrimdisi]   Bir denetim geçmezse çıkış kodu 1.
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const secim = (process.argv[2] || 'tekrar,harita,sure,yan,dinlen,nasil,azalt,yok,izinsiz,cevrimdisi').split(',');
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1 }), { js, git, cdp } = t;
let kaldi = 0, n = 0;
const bak = (ad, ok, ek = '') => { if (!ok) kaldi++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'}  ${ad}${ek ? `  (${ek})` : ''}`); };
await git('/?h=1#/daha'); await profilYukle(js, 'demo', 'koyu');
async function ac(adimlar, once = '') {
  await git(`/?c=${++n}#/plan`); await bekle(500);
  await js(`${once}; window.__sonuc = null; window.__tur = []; const { oturumAc } = await import('/js/antrenmanOturum.js'), { hareketBul } = await import('/js/antrenmanKutuphane.js');
    oturumAc({ baslik: 'Deneme', nasil() { window.__nasil = 1; }, bitti: ({ sonuc }) => { window.__sonuc = sonuc; return { html: 'bitti', bagla() {} }; },
      adimlar: ${JSON.stringify(adimlar)}.map(([id, hedef, ara], i, l) => ({ h: { ...hareketBul(id), hedef }, set: i + 1, setler: l.length, ara })) });`);
  await bekle(900);
}
const basla = () => js(`document.querySelector('.an [data-basla]').click();`);
const D = () => js(`const v = document.querySelector('.an-sahne video'), e = document.querySelector('.an-halka [data-sayac]'); return { sayac: e ? +e.textContent : null, v: v ? v.currentTime : null, durdu: v?.paused, uc: !!document.querySelector('.an-uc'), basla: !!document.querySelector('.an [data-basla]'), dinlen: !!document.querySelector('.an-dinlen'), ayna: !!document.querySelector('.an-sahne.ayna'), sonuc: window.__sonuc, set: document.querySelector('.sayfa-bas small')?.textContent };`);
const bekleKadar = async (f, sn = 8) => { for (let i = 0; i < sn * 10; i++) { const d = await D(); if (f(d)) return d; await bekle(100); } return D(); };
// Sayacın arttığı anlar ile klibin başa sardığı anlar sayfanın içinde ölçülür
const izle = (ms) => js(`const v = document.querySelector('.an-sahne video'), art = [], sar = []; let s = +document.querySelector('.an-halka [data-sayac]').textContent, son = v?.currentTime ?? 0; const b = performance.now();
  await new Promise((r) => { const k = () => { const z = performance.now() - b, e = document.querySelector('.an-halka [data-sayac]'), x = e ? +e.textContent : s; if (x !== s) { art.push([Math.round(z), x]); s = x; } if (v) { if (v.currentTime < son - 1) sar.push(Math.round(z)); son = v.currentTime; } z < ${ms} ? requestAnimationFrame(k) : r(); }; k(); }); return { art, sar };`);
const T = {
  async tekrar() {
    await ac([['otur-kalk', 9, 5]]); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc);
    const x = await izle(15500);
    bak('tekrar sayacı her klip turunda bir artar', x.art.length >= 2 && x.art.length === x.sar.length && x.art.every(([, a], i) => a === i + 1), JSON.stringify(x));
    await js(`document.querySelector('[data-duraklat]').click();`); const a = await D(); await bekle(5500); const b = await D();
    bak('duraklatınca klip ve sayaç durur', a.v === b.v && a.sayac === b.sayac && b.durdu, `${a.v} ${b.v}`);
    await js(`document.querySelector('[data-duraklat]').click();`); await bekle(1200); bak('sürdürünce kaldığı yerden gider', (await D()).v !== b.v);
  },
  // Harita: iki temiz tekrar, üçüncüde belirir, dördüncüde yok; dokununca açılır kapanır
  async harita() {
    await ac([['step-topuk', 30, 5]]); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc);
    const l = await js(`const l = []; const b = performance.now(); while (performance.now() - b < 15600) { l.push([+document.querySelector('.an-halka [data-sayac]').textContent, +document.querySelector('.an-harita').style.opacity]); await new Promise((r) => setTimeout(r, 60)); } return l;`);
    const en = (k) => Math.max(...l.filter(([a]) => a === k).map(([, o]) => o));
    bak('harita ilk iki tekrarda yok, üçüncüde belirir, sonra kaybolur', en(0) === 0 && en(1) === 0 && en(2) === 1 && en(3) < .1, [0, 1, 2, 3].map(en).join(' '));
    const g = await js(`return [...document.querySelectorAll('.an-harita img')].map((i) => i.naturalWidth);`); bak('harita görselleri yüklü', g.length === 2 && g.every(Boolean), g.join());
    await js(`document.querySelector('[data-duraklat]').click();`); await bekle(200); await js(`document.querySelector('.an-sahne').click();`); await bekle(400); const a = await js(`return +document.querySelector('.an-harita').style.opacity;`);
    await js(`document.querySelector('.an-sahne').click();`); await bekle(400); const c = await js(`return +document.querySelector('.an-harita').style.opacity;`); bak('dokununca açılır, yine dokununca kapanır (duraklatılmışken de)', a > .95 && c < .05, `${a} ${c}`);
  },
  async sure() {
    await ac([['duvar-plank', 9, 5]]); await basla(); await bekleKadar((d) => d.sayac && !d.uc);
    const x = await izle(3200); bak('süre saniyede bir azalır', x.art.length >= 2 && x.art.every(([, a], i) => !i || a === x.art[i - 1][1] - 1), JSON.stringify(x.art));
    await js(`document.querySelector('[data-duraklat]').click();`); const a = await D(); await bekle(2500); const b = await D(); bak('duraklatınca süre de durur', a.sayac === b.sayac && a.v === b.v, `${a.sayac} ${b.sayac}`);
    await js(`document.querySelector('[data-duraklat]').click();`); const s = await bekleKadar((d) => d.sonuc, 10); bak('süre bitince set yazılır', s.sonuc?.['duvar-plank']?.[0] === 9, JSON.stringify(s.sonuc));
  },
  async yan() {
    await ac([['step-yan', 1, 5]]); await basla(); const a = await bekleKadar((d) => d.sayac === 0 && !d.uc); bak('ilk taraf aynasız', !a.ayna);
    const b = await bekleKadar((d) => d.ayna, 9); bak('tekrar bitince öbür taraf aynalı ve kendi başlar', b.ayna && b.uc);
    const s = await bekleKadar((d) => d.sonuc, 14); bak('iki yan tek set', JSON.stringify(s.sonuc) === '{"step-yan":[1]}', JSON.stringify(s.sonuc));
  },
  async dinlen() {
    await ac([['otur-kalk', 5, 4], ['duvar-sinav', 5, 4]]); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc); await js(`document.querySelector('[data-bitir]').click();`);
    const x = await izle(3000); bak('dinlenme geri sayar', x.art.length >= 2 && x.art.every(([, a], i) => !i || a < x.art[i - 1][1]), JSON.stringify(x.art));
    const s = await bekleKadar((d) => !d.dinlen && d.uc, 5); bak('dinlenme bitince sıradaki hareket başlar', s.uc && s.set?.startsWith('Set 2/2'), s.set);
  },
  async nasil() {
    await ac([['otur-kalk', 5, 4]]); await basla(); await bekle(500); await js(`document.querySelector('[data-nasil]').click();`); await bekle(3500);
    const d = await D(); bak('3-2-1 sırasında "Doğru yapılışı": set kendi başlamaz', d.basla && !d.uc && d.sayac === null);
  },
  async azalt() {
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await ac([['otur-kalk', 5, 4]]); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc); const x = await izle(10500);
    const g = await js(`return { video: !!document.querySelector('.an-sahne video'), resim: [...document.querySelectorAll('.an-kare img, .an-harita img')].map((i) => i.naturalWidth), harita: +document.querySelector('.an-harita').style.opacity };`);
    bak('animasyonları azalt: video yok, durağan görüntü ve harita durur, sayaç işler', !g.video && g.resim.length === 3 && g.resim.every(Boolean) && g.harita === 1 && x.art.length === 2, JSON.stringify({ ...x, ...g }));
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  },
  async yok() {
    await cdp('Network.enable'); await cdp('Network.setBlockedURLs', { urls: ['*.webm*'] });
    await ac([['otur-kalk', 5, 4]]); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc); const x = await izle(15000), g = await js(`return [...document.querySelectorAll('.an-kare img, .an-harita img')].map((i) => i.naturalWidth);`);
    bak('klip yok: durağan görüntü, harita ve sayaç', x.art.length === 3 && g.length === 3 && g.every(Boolean), JSON.stringify({ ...x, g }));
    await cdp('Network.setBlockedURLs', { urls: [] });
  },
  // Servis çalışanı klibi ilk izlemede saklar; sunucu kapanınca aynı hareket yine oynar (en sonda koşar: sunucuyu kapatır)
  async cevrimdisi() {
    const kaydet = async () => { await js(`await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;`); await bekle(1500); }; // app.js yerel adreste kaydı siler: her açılıştan önce yeniden
    await kaydet();
    await ac([['otur-kalk', 5, 4]]); await bekle(2500);
    const l = await js(`return { yonetir: !!navigator.serviceWorker.controller, medya: (await (await caches.open('kiloa-medya-1')).keys()).map((r) => r.url.split('/').pop()), kabuk: (await (await caches.open((await caches.keys()).find((k) => k.startsWith('denge-')))).keys()).filter((r) => r.url.includes('/medya/')).length };`);
    bak('klip ilk izlemede saklanır, önceden inmez', l.yonetir && l.medya.some((x) => x.includes('otur-kalk.webm?v=')) && l.medya.length < 9 && !l.kabuk, JSON.stringify(l));
    await kaydet(); t.sunucu.close(); t.sunucu.closeAllConnections();
    await ac([['otur-kalk', 5, 4]]); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc); const x = await izle(5500), d = await D();
    bak('internetsiz: klip oynar, sayaç işler', x.art.length === 1 && x.sar.length === 1 && d.v > 0, JSON.stringify(x));
  },
  async izinsiz() {
    await ac([['otur-kalk', 5, 4]], `HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('izin yok', 'NotAllowedError'))`); await basla(); await bekleKadar((d) => d.sayac === 0 && !d.uc);
    const x = await izle(10500); bak('telefon oynatmaya izin vermezse sayaç işler', x.art.length === 2, JSON.stringify(x));
  },
};
for (const s of secim) await T[s]();
if (t.hatalar.length) { kaldi++; console.log('Konsol hataları:\n' + [...new Set(t.hatalar)].join('\n')); }
await t.kapat();
process.exit(kaldi ? 1 : 0);
