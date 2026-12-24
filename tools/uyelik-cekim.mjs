#!/usr/bin/env node
// Üyelik ekranlarının örnek görüntüleri, iki temada. Kişiler uydurmadır. node tools/uyelik-cekim.mjs [genişlik] [yükseklik]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
const [G, Y] = [+process.argv[2] || 393, +process.argv[3] || 852];
const CIKTI = process.env.CIKTI || join(KOK, 'docs', 'tasarim', 'onay', 'uyelik');
await mkdir(CIKTI, { recursive: true });
const U = `const u = { ad: 'Deniz Yılmaz', eposta: 'deniz.yilmaz@ornek.com', tarih: Date.parse('2026-12-24'), no: 1 };`;
const TAM = {
  '1-karsilama': 'm.karsilamaCiz()', '2-onay': 'm.onayCiz()', '2b-onayli': 'm.onayCiz({ onayli: true })', '3-hazir': 'm.hazirCiz(u)',
  '4-geri-geldi': "m.hazirCiz(u, [[128, 'gün'], [34, 'tartı'], [19, 'şehir']])", '5-eposta': "m.epostaCiz({ eposta: 'deniz.yilmaz@ornek.com' })", '6-kod': "m.epostaCiz({ asama: 'kod', eposta: 'deniz.yilmaz@ornek.com', kod: '482' })",
};
const SAYFA = {
  '7-hesabim': ['Hesabım', "m.hesabimCiz({ u, saklama: true, son: 'Az önce eşitlendi' })", 'tam-boy'], '8-sil': ['Hesabını sil', 'm.silCiz()', ''],
  '9-yonetici': ['Kaydolanlar', `m.yoneticiCiz({ toplam: 27, yeni7: 9, aktif7: 18, gunler: [0,1,2,0,3,1,4,2,0,1,3,2,1,2], uyeler: [
    { eposta: 'deniz.yilmaz@ornek.com', yol: 'google', kayit: '24 Aralık', son: 'şimdi', ton: '#C2412A' }, { eposta: 'ece@ornek.com', yol: 'google', kayit: '24 Aralık', son: '2 saat önce', ton: '#6A43C9' },
    { eposta: 'mert.kaya@ornek.com', yol: 'eposta', kayit: '23 Aralık', son: 'dün', ton: '#0F766A' }, { eposta: 'selin@ornek.com', yol: 'google', kayit: '21 Aralık', son: '3 gün önce', ton: '#2A6DD8' }],
    olaylar: [{ tur: 'kayit', saat: '21.40', kim: 'deniz.yilmaz@ornek.com' }, { tur: 'giris', saat: '19.12', kim: 'ece@ornek.com' }, { tur: 'silme', saat: '14.05', kim: 'eski üye' }] })`, 'tam-boy'],
};
const kusur = [];
await Promise.all(['koyu', 'acik'].map(async (tema) => {
  const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
  const BAK = `const l = []; if (document.documentElement.scrollWidth > innerWidth) l.push('yatay taşma'); const k = document.querySelector('.uy-tam') || document; for (const e of k.querySelectorAll('.uy-google,.dugme,.uy-kart b,.k-soru,.uy-son')) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis' && getComputedStyle(e).display !== 'inline') l.push('sığmıyor: ' + e.textContent.slice(0, 30)); const d = k.querySelector('.kurulum'); if (d && d.scrollHeight > innerHeight + 1) l.push('kayıyor ' + d.scrollHeight); return l;`;
  const cek = async (ad) => { await writeFile(join(CIKTI, `${ad}-${G}-${tema}.png`), await t.goruntu()); for (const x of await t.js(BAK)) kusur.push(`${ad}-${G}-${tema}: ${x}`); };
  await t.git('/');
  const css = `if (!document.querySelector('[data-uy-css]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/uyelik.css'; l.dataset.uyCss = ''; document.head.append(l); await new Promise((r) => { l.onload = r; }); } (await import('/js/ui.js')).temaUygula('${tema}'); const m = await import('/js/uyelikCizim.js'); ${U}`;
  for (const [ad, kod] of Object.entries(TAM)) { await t.js(`${css} document.querySelector('#icerik').innerHTML = '<div class="uy-tam">' + ${kod} + '</div>'; scrollTo(0, 0);`); await bekle(2000); await cek(ad); }
  for (const [ad, [b, kod, sinif]] of Object.entries(SAYFA)) { await t.js(`${css} document.querySelector('#icerik').innerHTML = ''; document.querySelectorAll('.sayfa-arka').forEach((x) => x.remove()); (await import('/js/ui.js')).sayfaAc({ baslik: '${b}', sinif: '${sinif}', icerik: ${kod} });`); await bekle(900); await cek(ad); }
  for (const h of t.hatalar) kusur.push(`${tema} hata: ${h}`);
  await t.kapat();
}));
console.log(kusur.join('\n') || 'kusur yok');
