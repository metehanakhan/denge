#!/usr/bin/env node
// Üyelik ekranlarının görüntüleri, iki temada. Kişiler ve sayılar uydurmadır. node tools/uyelik-cekim.mjs [grup…]: kayit eposta metin yonetici posta
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
const istenen = process.argv.slice(2), G = +process.env.EN || 393, Y = +process.env.BOY || 852;
const CIKTI = process.env.CIKTI || join(KOK, 'docs', 'tasarim', 'onay', 'uyelik'); await mkdir(CIKTI, { recursive: true });
const HAZIR = `const u = { ad: 'Deniz Yılmaz', eposta: 'deniz.yilmaz@ornek.com', tarih: Date.parse('2026-12-24'), no: 1 }, beden = { cinsiyet: 'e', boy: 181, kilo: 88.4, hedef: 80 }, E = 'deniz.yilmaz@ornek.com', S = 'mavi deniz 1907';
  const T = Date.parse('2026-12-24T20:30:00+03:00'), g = (n, s = 0) => new Date(T - n * 864e5 - s * 36e5).toISOString();
  const adlar = ['deniz.yilmaz', 'ece', 'mert.kaya', 'selin', 'burak.demir', 'zeynep.arslan', 'kerem', 'elif.sahin', 'can.ozturk', 'melis', 'onur.celik', 'gizem', 'tolga.aydin', 'sude', 'arda.koc', 'irem.polat', 'baris', 'nehir.gunes'];
  const uyeler = (n) => Array.from({ length: n }, (_, i) => { const k = i < 3 ? 0 : i < 5 ? 1 : i < 9 ? 2 + (i - 5) : 8 + Math.floor((i - 9) * 2.3); return { no: n - i, eposta: adlar[i % adlar.length] + (i >= adlar.length ? i : '') + '@ornek.com', yol: i % 3 === 1 ? 'eposta' : 'google', kayit: g(k, 1 + i % 7), son: g([0, 0, 0, 1, 0, 3, 2, 0, 5, 1, 21, 0, 40, 3][i % 14] > k ? k : [0, 0, 0, 1, 0, 3, 2, 0, 5, 1, 21, 0, 40, 3][i % 14], i % 5 / 4), saklama: i % 5 !== 3, onay: g(k, 1), olaylar: [...(i % 2 ? [] : [{ tur: 'giris', z: g(Math.max(0, k - 1), 0.5) }]), { tur: 'kayit', z: g(k, 1 + i % 7) }] }; });
  const oz = (n, k) => ({ toplam: n, yeni7: 9 * k, onceki7: 7 * k, aktif7: 18 * k, depo: 14 * 1048576 * Math.min(k, 30), gunler: [0, 0, 1, 2, 0, 2, 0, 1, 0, 0, 1, 1, 0, 2, 0, 1, 0, 3, 1, 0, 2, 1, 0, 0, 1, 1, 1, 1, 2, 3].map((x) => x * k), olaylar: [{ tur: 'kayit', eposta: E, z: g(0, 1) }, { tur: 'giris', eposta: 'ece@ornek.com', z: g(0, 2.4) }, { tur: 'silme', eposta: null, z: g(0, 6) }, { tur: 'kayit', eposta: 'mert.kaya@ornek.com', z: g(1, 2) }, { tur: 'kayit', eposta: 'selin@ornek.com', z: g(1, 4) }] });`;
const GRUP = {
  kayit: { 'karsilama': 'm.karsilamaCiz()', 'onay': 'm.onayCiz()', 'kart-yeni': 'm.hazirCiz(u)', 'kart-dolu': "m.hazirCiz({ ...u, beden }, 'geldi', [[128, 'gün'], [34, 'tartı'], [19, 'şehir']])", 'kart-adsiz': "m.hazirCiz({ ...u, ad: '' })", 'kayitli': "m.hazirCiz({ ...u, beden }, 'kayitli', [[128, 'gün'], [34, 'tartı'], [19, 'şehir']])", 'eklendi': "m.hazirCiz({ ...u, beden }, 'eklendi')", 'telefonda': "m.hazirCiz(u, 'telefonda')", 'onayli': 'm.onayCiz({ onayli: true })', 'karsilama-ag': "m.karsilamaCiz('ag')", 'birlesti': 'm.birlestiCiz({ bu: 12, hesap: 128, son: 134 })', 'baska': 'm.baskaCiz({ eposta: E, gun: 46 })', 'yenilendi': 'm.yenilendiCiz({ baglanti: true })', 'silindi': 'm.silindiCiz()' },
  eposta: { 'e1-kayit': "m.epostaCiz({ eposta: E, sifre: S })", 'e2-kod': "m.epostaCiz({ asama: 'kod', eposta: E, kod: '482', kalan: 42 })", 'e3-yanlis': "m.epostaCiz({ asama: 'kod', eposta: E, kod: '482913', durum: 'kod', kalan: 18 })", 'e4-bitti': "m.epostaCiz({ asama: 'kod', eposta: E, kod: '482913', durum: 'bitti' })", 'e5-giris': "m.epostaCiz({ asama: 'giris', eposta: E, sifre: S })", 'e6-tutmadi': "m.epostaCiz({ asama: 'giris', eposta: E, sifre: S, durum: 'giris' })", 'e7-unut': "m.epostaCiz({ asama: 'unut', eposta: E })", 'e8-yeni': "m.epostaCiz({ asama: 'yeni', sifre: S, acik: true })", 'e9-sifir': "m.epostaCiz({ asama: 'sifir', eposta: E, kod: '4829', kalan: 51 })", 'e10-ag': "m.epostaCiz({ asama: 'giris', eposta: E, sifre: S, durum: 'ag' })", 'e0-bos': 'm.epostaCiz()' },
  metin: { 'aydinlatma': "'<div style=\"padding:28px 22px;background:var(--sayfa-1)\">' + m.aydinlatmaCiz() + '</div>'" },
  yonetici: { 'yon-telefon': 'm.yoneticiCiz({ o: oz(27, 1), uyeler: uyeler(27), simdi: T })', 'yon-daha': 'm.yoneticiCiz({ o: oz(27, 1), uyeler: uyeler(27), simdi: T })', 'yon-bos': "m.yoneticiCiz({ o: { toplam: 0, yeni7: 0, onceki7: 0, aktif7: 0, depo: 9e6, gunler: Array(30).fill(0), olaylar: [] }, uyeler: [], simdi: T })", 'yon-ara': "m.yoneticiCiz({ o: oz(27, 1), uyeler: uyeler(27).filter((x) => /elif/.test(x.eposta)), ara: 'elif', simdi: T })", 'yon-yok': "m.yoneticiCiz({ o: oz(27, 1), uyeler: [], ara: 'ahmet', simdi: T })", 'yon-kalabalik': "m.yoneticiCiz({ o: oz(12480, 140), uyeler: uyeler(40), simdi: T, dahaVar: true })", 'yon-genis': 'm.yoneticiCiz({ o: oz(27, 1), uyeler: uyeler(27), simdi: T, secili: 27 })' },
};
const SAYFA = { kayit: { 'hesap-ac': ['Hesap aç', 'm.hesapAcCiz({ gun: 46 })', ''], 'cikis': ['Çıkış yapılsın mı?', 'm.cikCiz()', ''], 'silme': ['Hesabını sil', 'm.silCiz()', ''], 'hesabim-kapali': ['Hesabım', "m.hesabimCiz({ u: { ...u, beden }, saklama: false })", 'tam-boy'], 'hesabim': ['Hesabım', "m.hesabimCiz({ u: { ...u, beden }, saklama: true, son: 'Az önce eşitlendi' })", 'tam-boy'] }, yonetici: { 'yon-uye': ['Üye', 'm.uyeAyrinti(uyeler(27)[0], T)', ''] } };
const kusur = [];
const isler = ['koyu', 'acik'].flatMap((tema) => Object.keys(GRUP).filter((x) => !istenen.length || istenen.includes(x)).map((grup) => [tema, grup]));
const calis = async ([tema, grup]) => {
  const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
  const BAK = `const l = []; if (document.documentElement.scrollWidth > innerWidth) l.push('yatay taşma ' + document.documentElement.scrollWidth); for (const e of document.querySelectorAll('.uy-google span,.dugme,.uy-kart b,.uy-suz button,.uy-kart-beden,.uy-ozet-yan b')) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') l.push('sığmıyor: ' + e.textContent.slice(0, 30)); const d = document.querySelector('.kurulum'); if (d && d.scrollHeight > innerHeight + 1) l.push('kayıyor ' + d.scrollHeight + '/' + innerHeight); return l;`;
  const cek = async (ad, tam) => { for (const x of await t.js(BAK)) kusur.push(`${ad}-${tema}: ${x}`); if (tam) { const b = await t.js('return Math.min(9000, document.documentElement.scrollHeight)'); await t.boyut(tam, b); await bekle(300); } await writeFile(join(CIKTI, `${ad}-${tema}.png`), await t.goruntu()); };
  await t.git('/');
  const bas = `if (!document.querySelector('[data-uy-css]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/uyelik.css'; l.dataset.uyCss = ''; document.head.append(l); await new Promise((r) => { l.onload = r; }); } (await import('/js/ui.js')).temaUygula('${tema}'); const m = await import('/js/uyelikCizim.js'); ${HAZIR}`;
  const koy = (kod) => t.js(`${bas} document.querySelectorAll('.sayfa-arka').forEach((x) => x.remove()); document.body.classList.remove('kilitli'); const y = document.querySelector('.uy-dene') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'uy-dene' })); document.querySelector('.uygulama').style.display = 'none'; const kr = /uy-metin|uy-yon/; y.innerHTML = ${kod}; y.style.cssText = kr.test(y.innerHTML) ? '' : 'padding:0 20px;min-height:100vh'; scrollTo(0, 0);`);
  for (const [ad, kod] of Object.entries(GRUP[grup])) {
    const genis = ad === 'yon-genis', uzun = grup === 'metin' || ad === 'yon-telefon';
    await t.boyut(genis ? 1440 : G, genis ? 960 : Y, 2, !genis); await koy(kod); await bekle(/^karsilama/.test(ad) ? 4200 : grup === 'kayit' ? 1500 : 900); await cek(ad, uzun ? G : 0); await t.boyut(G, Y);
    if (grup === 'eposta' && /e1|e3|e5/.test(ad)) { await t.boyut(G, Math.round(Y * 0.6)); await bekle(300); await cek(`${ad}-klavye`); await t.boyut(G, Y); }
  }
  if (SAYFA[grup] && grup === 'kayit') { // arkada gerçek Araçlar ekranı dursun
    await t.js(`const { demoVeri } = await import('/js/demo.js'); localStorage.setItem('denge.v1', JSON.stringify(demoVeri({ gun: 45 })));`); await t.git('/?r=1#/daha'); await bekle(5000); await cek('araclar');
  }
  for (const [ad, [b, kod, sinif]] of Object.entries(SAYFA[grup] || {})) { await t.js(`${bas} document.querySelectorAll('.sayfa-arka').forEach((x) => x.remove()); document.body.classList.remove('kilitli'); document.querySelector('.uy-dene')?.remove(); document.querySelector('.uygulama').style.display = ''; (await import('/js/ui.js')).sayfaAc({ baslik: '${b}', sinif: '${sinif}', icerik: ${kod} });`); await bekle(900); await cek(ad); }
  if (grup === 'metin' && tema === 'acik') for (const ad of ['kayit', 'sifre']) {
    const h = (await readFile(join(KOK, 'sunucu', 'supabase', `eposta-${ad}.html`), 'utf8')).replaceAll('{{ .Token }}', '482913').replace('https://metehanakhan.github.io/denge/', '/');
    await t.js(`document.body.className = ''; document.body.style.cssText = 'margin:0;background:#EFF3F1'; document.body.innerHTML = ${JSON.stringify(h)};`); await bekle(500); await t.boyut(G, 700); await cek(`posta-${ad}`);
  }
  for (const h of t.hatalar) kusur.push(`${tema}/${grup} hata: ${h}`);
  await t.kapat();
};
while (isler.length) await Promise.all(isler.splice(0, 4).map(calis));
console.log(kusur.join('\n') || 'kusur yok');
