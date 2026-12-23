#!/usr/bin/env node
// Yeni kurgunun örnek ekranları (yalnız çizim; uygulama koduna girmez): başlangıç seçimi, yol ayrımı, damga haberi
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'turkiye-harita'); await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), { js, git, boyut, cdp } = t;
const cek = async (ad) => writeFile(join(CIKTI, `${ad}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64'));
const VERI = `const { store, anahtar, gunEkle } = await import('/js/store.js'); const r = await import('/js/turkiyeRota.js'); const G = await import('/js/turkiyeGeziHesap.js'); const b = anahtar();
  store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; const gun = (i) => (s.gunler[gunEkle(b, i)] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
    for (let i = -6; i < 0; i++) gun(i).adim = 7000; gun(0).adim = 5240; r.yolaCik(s, 'agri', gunEkle(b, -6)); s.turkiye.bas = gunEkle(b, -6); r.varislariIsle(s, b); s.turkiye.bekleyen = []; s.turkiye.gezi = { girlevik: gunEkle(b, -4), karanlikkanyon: b }; }); return true;`;
const ORTAK = `const { kat } = await import('/js/katman.js'); const E = await import('/js/turkiyeEkran.js'); await E.stilYukle(); const C = await import('/js/turkiyeCizim.js'); const H = await import('/js/turkiyeHarita.js'); const { IL } = await import('/js/turkiyeIller.js');
  const st = document.createElement('style'); st.textContent = \`
  .yk-harita { position: relative; margin-top: -8px; } .yk-harita .tt-h { height: 100%; }
  .yk-harita::after { content: ''; position: absolute; inset: auto 0 0; height: 40px; background: linear-gradient(180deg, transparent, var(--tt-alt)); }
  .yk h1 { margin: 0; font-size: 1.75rem; line-height: 1.15; letter-spacing: -.02em; color: var(--metin-guclu); }
  .yk .alt { margin: 6px 0 0; font-size: 1rem; font-weight: 550; color: var(--metin-2); }
  .yk .govde { display: grid; gap: 14px; padding: 4px 16px 24px; }
  .yk-sec { display: grid; gap: 10px; }
  .yk-il { position: relative; display: block; width: 100%; height: 104px; padding: 0; border: 0; border-radius: var(--r-4); overflow: hidden; text-align: left; color: #fff; background: #1A1440; font: inherit; } .yk-sec .yk-il { height: 96px; }
  .yk-il img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .yk-il::before { content: ''; position: absolute; z-index: 1; inset: 0; background: linear-gradient(90deg, rgb(16 12 40 / .82), rgb(16 12 40 / .42) 46%, transparent 72%); }
  .yk-il span { position: absolute; z-index: 2; left: 18px; top: 50%; transform: translateY(-50%); display: grid; gap: 1px; } .yk-il b { font-size: 1.3125rem; line-height: 1.2; font-weight: 750; } .yk-il small { font-size: .9375rem; font-weight: 600; } .yk-il em { margin-top: 5px; font-style: normal; font-size: .9375rem; font-weight: 700; color: #FFD9B0; }
  .yk-il.secili { box-shadow: 0 0 0 3px var(--tt-alt), 0 0 0 6px var(--nane); }
  .yk-il i.tik { position: absolute; z-index: 2; right: 12px; top: 12px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #1FA866; } .yk-il i.tik svg { width: 17px; height: 17px; }
  .yk-not { margin: 0; text-align: center; font-size: .9375rem; font-weight: 550; color: var(--metin-2); }
  .yk-ara { display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 18px; border-radius: 26px; background: var(--tt-kutu); color: var(--metin-2); font-weight: 600; } .yk-ara svg { width: 20px; height: 20px; }
  .yk-kucuk { display: flex; gap: 12px; } .yk-kucuk .yk-il { height: 132px; } .yk-kucuk .yk-il::before { background: linear-gradient(180deg, transparent 30%, rgb(16 12 40 / .86)); } .yk-kucuk .yk-il span { top: auto; transform: none; left: 12px; bottom: 11px; } .yk-kucuk .yk-il b { font-size: 1.0625rem; } .yk-kucuk .yk-il small { font-size: .8125rem; }
  .yk-damga { display: flex; align-items: center; gap: 14px; width: 100%; padding: 10px 18px 10px 10px; border: 0; border-radius: var(--r-4); background: var(--tt-kutu); color: var(--metin-guclu); font: inherit; text-align: left; } .yk-damga > svg { flex: none; width: 92px; height: 74px; border-radius: 14px; background: #F6EBD6; } .yk-damga b { display: block; font-size: 1.0625rem; font-weight: 700; } .yk-damga small { font-size: .9375rem; font-weight: 550; color: var(--metin-2); }
  .ks-tur .yk-puls { position: absolute; right: 14px; bottom: 40px; width: 104px; height: 84px; border-radius: 14px; background: #F6EBD6; box-shadow: 0 6px 18px rgb(0 0 0 / .35); transform: rotate(4deg); }\`; document.head.append(st);
  const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  const il = (p, em, s) => '<button class="yk-il' + (s ? ' secili' : '') + '"><img alt="" src="' + C.sahneAdresi(IL[p], 'kart') + '"><span><b>' + IL[p].ad + '</b><small>' + IL[p].yer + '</small>' + (em ? '<em>' + em + '</em>' : '') + '</span>' + (s ? '<i class="tik">' + TIK + '</i>' : '') + '</button>';
  const yuvar = (p, u, dx, dy, r, s) => { const i = IL[p], x = i.x + dx * u, y = i.y + dy * u, R = r * u; return '<clipPath id="yk' + p + '"><circle cx="' + x + '" cy="' + y + '" r="' + R + '"/></clipPath><circle cx="' + x + '" cy="' + y + '" r="' + (R + (s ? 4.5 : 2.6) * u) + '" fill="' + (s ? '#1FA866' : '#fff') + '"/><g clip-path="url(#yk' + p + ')">' + C.sahneKesit(i, x - R, y - R, R * 2, R * 2) + '</g><text class="tt-durak-ad" x="' + x + '" y="' + (y + R + 17 * u) + '" font-size="' + 13 * u + '" stroke-width="' + 3.6 * u + '">' + i.ad + '</text>'; };
  const damgaSvg = async () => { const D = await import('/js/turkiyeGeziDamga.js'), Y = (await import('/js/turkiyeGeziYer.js')).GEZI_YER.karanlikkanyon, S = await import('/js/turkiyeGeziSimge.js'); const sim = (S.GEZI_SIMGE || S.default || {}).karanlikkanyon || ''; return D.geziDamga(Y, sim, C.MUREKKEP, { tarih: '24.12.2026' }); };`;
const BASLA = `${ORTAK}
  const [px, py, pw, ph] = H.butunTurkiye, en = innerWidth - 12, u = pw / en;
  let m = H.haritaSvg({ pencere: H.butunTurkiye, en, gecilen: new Set([49]), adlar: '', kal: 4 }); m = m.replace('</svg>', yuvar(49, u, 0, -34, 22, true) + '</svg>'); const son = m.lastIndexOf('</svg>');
  kat({ ad: 'Türkiye turu', sinif: 'yk', ic: '<div class="tt-kaydir"><div class="tt-harita tt-turkiye" style="margin-top:26px">' + m + '</div><div class="govde" style="padding-top:26px"><div><h1 class="karsilama">Nereden başlayalım?</h1><p class="alt">Memleketin, yaşadığın yer ya da görmek istediğin bir il.</p></div><div class="yk-ara"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/></svg>81 ilde ara</div>' + il(49, '', true) + '<div class="yk-kucuk">' + il(34) + il(35) + il(6) + '</div><button class="tt-dugme" style="margin-top:6px">Muş\\'tan başla</button></div></div>' }); return true;`;
const AYRIM = `${ORTAK}
  const boy = 384, en = innerWidth, u = 1.62, m0 = IL[24], pen = [m0.x - 14 * u - (en * u) / 2, m0.y + 8 * u - (boy * u) / 2, en * u, boy * u];
  const yol = (p, dx, dy, r, s) => { const a = [m0.x, m0.y], b = [IL[p].x + dx * u, IL[p].y + dy * u], o = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * .14, (a[1] + b[1]) / 2 + (b[0] - a[0]) * .14]; return '<path d="M' + a + 'Q' + o + ' ' + b + '" fill="none" stroke="' + (s ? '#1FA866' : 'currentColor') + '" stroke-opacity="' + (s ? 1 : .62) + '" stroke-width="' + (s ? 5 : 3.4) * u + '" stroke-linecap="round" stroke-dasharray="' + .1 * u + ' ' + 9 * u + '"/>'; };
  const L = [[62, 26, 22, 27, true], [29, -34, 0, 25, false], [69, 34, 6, 25, false]];
  let m = H.haritaSvg({ pencere: pen, en, gecilen: new Set([24, 25]), adlar: '', kal: 5 }); const ek = '<g style="color:var(--metin-guclu)">' + L.map((l) => yol(...l)).join('') + '</g><g transform="translate(' + m0.x + ' ' + m0.y + ') scale(' + u * 1.15 + ')" class="tt-sen">' + H.SEN + '</g><text class="tt-durak-ad" x="' + m0.x + '" y="' + (m0.y + 36 * u) + '" font-size="' + 14 * u + '" stroke-width="' + 3.6 * u + '">Erzincan</text>' + L.map(([p, dx, dy, r, s]) => yuvar(p, u, dx, dy, r, s)).join('');
  m = m.slice(0, m.lastIndexOf('</svg>')) + ek + '</svg>';
  kat({ ad: 'Yol ayrımı', sinif: 'yk', ic: '<div class="tt-kaydir"><div class="yk-harita" style="height:' + boy + 'px">' + m + '</div><div class="govde"><h1 class="karsilama">Yolun nereye düşsün?</h1><div class="yk-sec">' + il(62, '~100 bin adım', true) + il(29, '~112 bin adım') + il(69, '~119 bin adım') + '</div><button class="tt-dugme">Tunceli\\'ye yürü</button><p class="yk-not">Seçmezsen yolun kendiliğinden Tunceli\\'ye gider</p></div></div>' }); return true;`;
const TUR = `${ORTAK} const m = await import('/js/turkiyeEkran.js'); await m.turkiyeAc(); for (let i = 0; i < 12; i++) { const v = document.querySelector('.tt-varis [data-tt-geri]'); if (v) v.click(); await new Promise((r) => setTimeout(r, 120)); }
  const ic = document.querySelector('[data-ic]'), d = document.createElement('button'); d.className = 'yk-damga'; d.innerHTML = '<svg viewBox="-70 -56 140 112">' + await damgaSvg() + '</svg><span><b>Karanlık Kanyon damgalandı</b><small>Erzincan, 3/4 yer</small></span>'; ic.querySelector('.tt-buyuk').after(d);
  const bas = ic.querySelector('.tt-etap-ust b'); if (bas) bas.textContent = "Gümüşhane'ye ~65 bin adım"; ic.querySelector('.tt-etap-ust span')?.remove(); ic.querySelector('.tt-gezi-kutu')?.remove(); return document.querySelectorAll('.tt-varis').length;`;
const BUGUN = `${ORTAK} let k; for (let i = 0; i < 40 && !(k = document.querySelector('.ks-tur')); i++) { scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 150)); } if (!k) return 'yok'; k.insertAdjacentHTML('beforeend', '<svg class="yk-puls" viewBox="-70 -58 140 116">' + await damgaSvg() + '</svg>'); k.querySelector('.ks-yazi span').textContent = "Karanlık Kanyon damgalandı"; k.scrollIntoView({ block: 'center' }); return 'var';`;
for (const [tema, en] of [['acik', 412], ['koyu', 412], ['acik', 360]]) for (const [ad, kod, yol] of [['baslangic', BASLA, 'daha'], ['ayrim', AYRIM, 'daha'], ['damga-tur', TUR, 'daha'], ['damga-bugun', BUGUN, 'bugun']]) {
  await boyut(en, en === 360 ? 740 : 915, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema); await js(VERI); await bekle(200); await git(`/?h=${Math.random()}#/${yol}`); await bekle(1800);
  await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); for (const b of document.querySelectorAll('.tt-varis [data-tt-geri]')) b.click(); return true;"); await bekle(400);
  try { console.log(ad, tema, en, await js(kod)); } catch (e) { console.log('HATA', ad, String(e).slice(0, 400)); }
  await bekle(1300); await cek(`ornek-${ad}-${en}-${tema}`);
}
console.log('hata', [...new Set(t.hatalar)].slice(0, 6).join('\n')); await t.kapat();
