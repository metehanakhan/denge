#!/usr/bin/env node
// Uygulamada elle yapılan 203 işin her birini gerçek arayüzde asistana söyler ve sonucu denetler:
//   kayıt ya da ayar → onay kartı çıkar, "Onayla"ya basılır, kayıt değişti mi, "Geri al" birebir geri getirdi mi;
//   ekran isteyen iş → doğru sayfa kendiliğinden açıldı mı (başlığı yazılır).
//   node tools/asistan-egitim/isler-ekran.mjs [pay/payda] [--cumle 0|1] [--no 12,13] → satır satır döküm
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from '../tarayici.mjs';
import { profilYukle } from '../profiller.mjs';
import { zenginKur, ONKOSUL } from './zengin.mjs';

const argv = process.argv.slice(2); const bayrak = (ad) => { const i = argv.indexOf('--' + ad); return i < 0 ? null : argv.splice(i, 2)[1]; };
const cu = +(bayrak('cumle') || 0); const no = bayrak('no')?.split(',').map(Number); const [pay, payda] = (argv[0] || '0/1').split('/').map(Number);
const isler = JSON.parse(await readFile(join(KOK, 'tests/veri/asistan-isler.json'), 'utf8')).filter((x, i) => (no ? no.includes(x.no) : i % payda === pay));
const b = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 }); let sira = 0;
await b.git('/?hazirla=1#/daha'); await profilYukle(b.js, 'demo', 'acik');
const ilk = await b.js(`const [St, S, P, E, T, B, G] = await Promise.all(['store', 'store', 'plan', 'mebraEylem', 'tarif', 'beden-tablolari', 'giysiOlcu'].map((x) => import('/js/' + x + '.js')));
  await import('/js/mebraYonet.js'); const store = St.store; store.guncelle((d) => { delete d.mebra; }); (${zenginKur})({ store, S, P, E, T, B, G }); return JSON.stringify(store.get());`);
for (const x of isler) {
  const q = x.cumle[cu]; const h0 = b.hatalar.length;
  try {
    await b.js(`const { store } = await import('/js/store.js'); const y = ${ilk}; y.oruc.baslangic = Date.now() - 5 * 36e5; { const d = y; const t = (await import('/js/store.js')).anahtar(); ${ONKOSUL[x.no] || ''} } store.guncelle((d) => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, y); }); store.hemenYaz?.(); await new Promise((r) => setTimeout(r, 350)); return 1;`);
    await b.git(`/?c=${++sira}#/bugun`); await bekle(500);
    if (x.no >= 79 && x.no <= 81) await b.js(`const F = await import('/js/foto.js'); const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').fillRect(0, 0, 64, 64); const bl = await new Promise((r) => c.toBlob(r, 'image/jpeg')); for (const t of ['2026-10-01', '2026-12-20']) await F.fotoKaydet({ t, aci: 'on', buyuk: bl, kucuk: bl, w: 64, h: 64 }); return 1;`); // boş kareler; fotoğraf değil
    const r = await b.js(`const W = (ms) => new Promise((r) => setTimeout(r, ms)); const { store } = await import('/js/store.js'); const T = await import('/js/mebraTop.js');
      for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) await W(100); await T.sohbetiAc(); await W(500);
      const duz = () => JSON.stringify(store.get(), (k, v) => (['mebra', 'sohbet', 'tdeeGecmis', 'sonTdee', 'kocSira'].includes(k) && k !== 'x' ? (k === 'mebra' && v ? { kontrol: v.kontrol || {}, ip: !!v.ipucuKapali, oz: !!v.ozetKapali, uz: v.uzunluk, tr: v.tercih } : undefined) : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, z]) => z !== undefined && !(z && typeof z === 'object' && !Object.keys(z).length)).sort(([a], [c]) => (a < c ? -1 : 1))) : v));
      const once = duz(); const sheet = () => [...document.querySelectorAll('.sayfa')].at(-1);
      const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); const n = document.querySelectorAll('.mb-o').length; document.querySelector('[data-mb-gonder]').click();
      for (let i = 0; i < 80; i++) { await W(80); if (document.querySelectorAll('.mb-o').length > n && !T.T.mesgul) break; } await W(150);
      const son = [...document.querySelectorAll('.mb-o')].at(-1); const metin = (son?.querySelector('.mb-metin, p')?.textContent || son?.textContent || '').trim().slice(0, 130);
      const kart = son?.querySelector('.mb-w-ey') || [...document.querySelectorAll('.mb-w-ey[data-durum="bekliyor"]')].at(-1); const o = { metin, kart: kart?.querySelector('.mb-w-bas b')?.textContent || null };
      if (kart && kart.dataset.durum === 'bekliyor') { kart.querySelector('.mb-w-ana').click(); await W(350); const u = [...document.querySelectorAll('button')].filter((z) => z.offsetParent && /^Sil$/.test(z.textContent.trim()) && !kart.contains(z)).at(-1); if (u && kart.dataset.durum === 'bekliyor') { o.uyari = true; u.click(); await W(450); } o.durum = kart.dataset.durum; o.degisti = duz() !== once; const gb = [...kart.querySelectorAll('button')].find((z) => /Geri al/.test(z.textContent)); if (gb) { gb.click(); await W(250); o.geri = duz() === once; if (!o.geri) { const a = JSON.parse(once); const c = JSON.parse(duz()); const f = (u, v, y) => (JSON.stringify(u) === JSON.stringify(v) ? [] : u && v && typeof u === 'object' && typeof v === 'object' && !Array.isArray(u) ? Object.keys({ ...u, ...v }).flatMap((k) => f(u[k], v[k], y + '.' + k)) : [y + ':' + JSON.stringify(u)?.slice(0, 40) + '>' + JSON.stringify(v)?.slice(0, 40)]); o.geri = 'false ' + f(a, c, '').join(' '); } } else o.geri = 'yok'; return o; }
      await W(1500); const s2 = sheet(); o.sohbet = T.T.durum !== 'kose'; o.ekran = s2 ? (s2.getAttribute('aria-label') || s2.querySelector('h2')?.textContent || 'sayfa') : null; o.yol = location.hash; o.baslik = document.querySelector('#icerik h1, #icerik h2')?.textContent?.trim().slice(0, 40); o.degisti = duz() !== once; o.dugme = [...(son?.querySelectorAll('button') || [])].map((z) => z.textContent.trim()).filter(Boolean).slice(0, 4).join(' / '); return o;`);
    console.log([x.no, q, r.kart ? `KART ${r.kart}: ${r.durum}${r.uyari ? ' (ikinci onay soruldu)' : ''}, değişti ${r.degisti}, geri ${r.geri}` : r.sohbet && !r.ekran ? `SOHBET değişti ${r.degisti} [${r.dugme}]` : `EKRAN ${r.ekran || r.yol + ' ' + r.baslik}`, r.metin, b.hatalar.slice(h0).map((z) => String(z).slice(0, 160)).join(' ;; ')].join(' | '));
  } catch (e) { console.log([x.no, q, 'HATA ' + String(e.message).slice(0, 200)].join(' | ')); }
}
await b.kapat(); process.exit(0);
