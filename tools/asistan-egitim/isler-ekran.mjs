#!/usr/bin/env node
// Uygulamada elle yapılan 203 işin her birini gerçek arayüzde asistana söyler ve sonucu denetler:
//   kayıt ya da ayar → onay kartı çıkar, "Onayla"ya basılır, kayıt değişti mi, "Geri al" birebir geri getirdi mi;
//   ekran isteyen iş → doğru sayfa kendiliğinden açıldı mı (başlığı yazılır).
//   node tools/asistan-egitim/isler-ekran.mjs [pay/payda] [--cumle 0|1] [--no 12,13] → satır satır döküm
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from '../tarayici.mjs';
import { profilYukle } from '../profiller.mjs';
import { zenginKur } from './zengin.mjs';

const argv = process.argv.slice(2); const bayrak = (ad) => { const i = argv.indexOf('--' + ad); return i < 0 ? null : argv.splice(i, 2)[1]; };
const cu = +(bayrak('cumle') || 0); const no = bayrak('no')?.split(',').map(Number); const [pay, payda] = (argv[0] || '0/1').split('/').map(Number);
const isler = JSON.parse(await readFile(join(KOK, 'tests/veri/asistan-isler.json'), 'utf8')).filter((x, i) => (no ? no.includes(x.no) : i % payda === pay));
// "Zaten böyle" ya da "yok" diyecek işler için karşıt başlangıç durumu (d: kayıt, t: bugün)
const KAPLA = (f, l) => Object.fromEntries(l.map((n) => [n, f]));
const TAKAS = "d.gunler[t].ogun.ogle = [{ id: 'pk', fid: 'pilav', ad: 'Pirinç pilavı', g: 200, por: 'porsiyon', mik: 1, k: 300, p: 5, c: 50, f: 8, l: 1, s: 400 }, { id: 'kz', fid: 'patates-kizartmasi', ad: 'Patates kızartması', g: 150, por: 'porsiyon', mik: 1, k: 470, p: 5, c: 60, f: 22, l: 5, s: 300 }];";
const ONKOSUL = {
  ...KAPLA(TAKAS, [17, 18]), 21: 'delete d.gunler[t].disarida;', 26: "d.favori = ['elma'];", 34: 'd.gunler[t].tamam = true;', 42: 'd.profil.suHedef = 2000;', 46: "d.profil.ekmekTur = 'beyaz-ekmek';", 84: "d.profil.ad = 'Ada';", 91: 'd.profil.aktivite = 1.2;', 85: "d.profil.cinsiyet = 'e';", 92: 'd.profil.uyarlanabilir = false;',
  96: 'd.profil.saglik = { ...(d.profil.saglik || {}), bobrek: true };', 97: 'd.profil.proteinTam = false; d.profil.deneyim = "yok"; d.profil.baslangicTarih = t;', 104: "d.profil.mod = 'mola'; d.profil.modBaslangic = t; d.profil.modBitis = t;", 105: "d.profil.mod = 'bakim'; d.profil.modBaslangic = '2026-06-01'; d.profil.bakimKilo = d.profil.kilo - 3;", 106: "d.profil.ramazan = { ...(d.profil.ramazan || {}), acik: false };", 109: 'd.oruc.baslangic = null;',
  113: "d.program.aktif = true;", 115: "for (let i = 1; i < 4; i++) { const x = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); if (d.gunler[x]) d.gunler[x].ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; }", 127: 'd.plan.alisveris[0].ogeler[0].alindi = true;', ...KAPLA("d.plan.yogunMod = { acik: true, onayTarihi: t, bitis: '2099-01-01', sinirKcal: 1500, kontrol: {}, sikayet: null };", [130, 131]), 128: 'd.plan.hatirlatma = Object.fromEntries(d.plan.akis.map((x) => [x.id, true]));',
  146: "d.hatirlatma = { ...(d.hatirlatma || {}), su: { acik: true, bas: '10:00', bit: '20:00', aralik: 2 } };", 147: "d.hatirlatma = { ...(d.hatirlatma || {}), aksam: { acik: true, saat: '21:30' } };", 150: "d.ayarlar = { ...(d.ayarlar || {}), tema: 'koyu' }; d.tema = 'koyu';", 153: 'd.widget = { kiloGoster: true };', 156: "d.beden = { ...(d.beden || {}), bul: { kalip: 'normal', tarih: t } };", 107: "d.profil.ramazan = { ...(d.profil.ramazan || {}), acik: true, bas: '2027-02-10', bit: '2027-03-11', iftar: '18:40', sahur: '06:00' };", 180: "d.profil.ortak = { acik: true, ad: 'Deniz' };",
};
const b = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 }); let sira = 0;
await b.git('/?hazirla=1#/daha'); await profilYukle(b.js, 'demo', 'acik');
const ilk = await b.js(`const [St, S, P, E, T, B, G] = await Promise.all(['store', 'store', 'plan', 'mebraEylem', 'tarif', 'beden-tablolari', 'giysiOlcu'].map((x) => import('/js/' + x + '.js')));
  await import('/js/mebraYonet.js'); const store = St.store; store.guncelle((d) => { delete d.mebra; }); (${zenginKur})({ store, S, P, E, T, B, G }); return JSON.stringify(store.get());`);
for (const x of isler) {
  const q = x.cumle[cu]; const h0 = b.hatalar.length;
  try {
    await b.js(`const { store } = await import('/js/store.js'); const y = ${ilk}; y.oruc.baslangic = Date.now() - 5 * 36e5; { const d = y; const t = (await import('/js/store.js')).anahtar(); ${ONKOSUL[x.no] || ''} } store.guncelle((d) => { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, y); }); store.hemenYaz?.(); await new Promise((r) => setTimeout(r, 350)); return 1;`);
    await b.git(`/?c=${++sira}#/bugun`); await bekle(500);
    const r = await b.js(`const W = (ms) => new Promise((r) => setTimeout(r, ms)); const { store } = await import('/js/store.js'); const T = await import('/js/mebraTop.js');
      for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) await W(100); await T.sohbetiAc(); await W(500);
      const duz = () => JSON.stringify(store.get(), (k, v) => (['mebra', 'sohbet', 'tdeeGecmis', 'sonTdee'].includes(k) && k !== 'x' ? (k === 'mebra' && v ? { kontrol: v.kontrol || {}, ip: !!v.ipucuKapali, oz: !!v.ozetKapali, uz: v.uzunluk, tr: v.tercih } : undefined) : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, z]) => z !== undefined && !(z && typeof z === 'object' && !Object.keys(z).length)).sort(([a], [c]) => (a < c ? -1 : 1))) : v));
      const once = duz(); const sheet = () => [...document.querySelectorAll('.sayfa')].at(-1);
      const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(q)}; g.dispatchEvent(new Event('input', { bubbles: true })); const n = document.querySelectorAll('.mb-o').length; document.querySelector('[data-mb-gonder]').click();
      for (let i = 0; i < 80; i++) { await W(80); if (document.querySelectorAll('.mb-o').length > n && !T.T.mesgul) break; } await W(150);
      const son = [...document.querySelectorAll('.mb-o')].at(-1); const metin = (son?.querySelector('.mb-metin, p')?.textContent || son?.textContent || '').trim().slice(0, 130);
      const kart = son?.querySelector('.mb-w-ey') || [...document.querySelectorAll('.mb-w-ey[data-durum="bekliyor"]')].at(-1); const o = { metin, kart: kart?.querySelector('.mb-w-bas b')?.textContent || null };
      if (kart && kart.dataset.durum === 'bekliyor') { kart.querySelector('.mb-w-ana').click(); await W(350); const u = [...document.querySelectorAll('button')].filter((z) => z.offsetParent && /^Sil$/.test(z.textContent.trim()) && !kart.contains(z)).at(-1); if (u && kart.dataset.durum === 'bekliyor') { o.uyari = true; u.click(); await W(450); } o.durum = kart.dataset.durum; o.degisti = duz() !== once; const gb = [...kart.querySelectorAll('button')].find((z) => /Geri al/.test(z.textContent)); if (gb) { gb.click(); await W(250); o.geri = duz() === once; } else o.geri = 'yok'; return o; }
      await W(1500); const s2 = sheet(); o.sohbet = T.T.durum !== 'kose'; o.ekran = s2 ? (s2.getAttribute('aria-label') || s2.querySelector('h2')?.textContent || 'sayfa') : null; o.yol = location.hash; o.baslik = document.querySelector('#icerik h1, #icerik h2')?.textContent?.trim().slice(0, 40); o.degisti = duz() !== once; o.dugme = [...(son?.querySelectorAll('button') || [])].map((z) => z.textContent.trim()).filter(Boolean).slice(0, 4).join(' / '); return o;`);
    console.log([x.no, q, r.kart ? `KART ${r.kart}: ${r.durum}${r.uyari ? ' (ikinci onay soruldu)' : ''}, değişti ${r.degisti}, geri ${r.geri}` : r.sohbet && !r.ekran ? `SOHBET değişti ${r.degisti} [${r.dugme}]` : `EKRAN ${r.ekran || r.yol + ' ' + r.baslik}`, r.metin, b.hatalar.slice(h0).map((z) => String(z).slice(0, 160)).join(' ;; ')].join(' | '));
  } catch (e) { console.log([x.no, q, 'HATA ' + String(e.message).slice(0, 200)].join(' | ')); }
}
await b.kapat(); process.exit(0);
