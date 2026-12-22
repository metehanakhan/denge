#!/usr/bin/env node
// İlk açılış ve kayıt akışının görüntüleri ve ölçümü (22 Aralık 2026): karşılama, sorular, plan, ilk gün, özel durumlar.
//   node tools/ilk-acilis-cekim.mjs once|sonra|tanisma   (tanisma: yalnız sorular, seçili hâller ve klavye açıkken)
// Dört görünüm yan yana koşar (koyu 390, açık 390, koyu 360×640, açık 360×640). Çıktı: docs/tasarim/onay/ilk-acilis/<evre>/
// Aynı betik eski ve yeni akışta çalışır; hangi ekranların çıktığı ve ana ekrana kaç dokunuşta gelindiği akis-*.json'a yazılır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const evre = process.argv[2] || 'sonra';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'ilk-acilis', evre);
await mkdir(CIKTI, { recursive: true });
const UZUN_AD = 'Abdurrahmancan Muhammed Alp';

async function gorunum(tema, G, Y) {
  const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
  const { js, git } = t;
  const birak = await saatSabitle(t, 13);
  const kim = `${G}-${tema}`;
  const rapor = { gorunum: kim, ekranlar: [], sonrasi: [], ozel: {}, uyari: [] };
  let n = 0;
  const cek = async (ad) => {
    await writeFile(join(CIKTI, `${ad}-${kim}.png`), await t.goruntu());
    const u = await js(`const l = []; if (document.documentElement.scrollWidth > innerWidth) l.push('yatay taşma ' + document.documentElement.scrollWidth);
      const kok = [...document.querySelectorAll('.hikaye, .sayfa-arka:not(.kapaniyor) .sayfa, .kurulum')].at(-1);
      for (const e of kok?.querySelectorAll('h1, h2, h3, p, b, span, button, li') || []) { if (!e.getClientRects().length || e.closest('.ct-pencere, .sr-only, .sayfa-bas, .hk-kart, .k-sahne')) continue; const r = e.getBoundingClientRect(); if (r.width > 1 && (r.right > innerWidth + 1 || r.left < -1)) l.push('kenardan taşıyor: ' + e.textContent.trim().slice(0, 40)); }
      for (const b of kok?.querySelectorAll('button') || []) { const r = b.getBoundingClientRect(); if (r.width > 1 && r.height > 1 && r.height < 40 && !b.closest('.sr-only')) l.push('küçük dokunma alanı: ' + (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 30) + ' ' + Math.round(r.height)); }
      return [...new Set(l)];`);
    if (u.length) rapor.uyari.push({ ad, u });
  };
  const sifirla = async () => {
    await git(`/?s=${++n}`);
    await js(`const { store } = await import('/js/store.js'); store.sifirla(); localStorage.removeItem('denge.kurulum'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); await new Promise((r) => setTimeout(r, 200));`);
    await git(`/?k=${++n}#/`); await bekle(500);
  };
  const ekran = () => js(`return [...(document.querySelector('.kurulum')?.classList || [])].find((c) => c.startsWith('k-') && !c.startsWith('k-gir'))?.slice(2) || null`);
  const dokun = async (s, sure = 600) => { const v = await js(`const e = [...document.querySelectorAll(${JSON.stringify(s)})].filter((x) => x.getClientRects().length).at(-1); if (!e) return false; e.click(); return true;`); await bekle(sure); return v; };
  const gec = (d) => kurulumuGec({ js, bekle }, d);

  // 1) Baştan sona olağan yol
  await sifirla();
  let i = 0;
  const once = Object.fromEntries(['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'saglik', 'hedef', 'gun', 'hiz', 'hesap', 'plan'].map((e) => [e, async () => {
    await bekle(e === 'hesap' ? 900 : e === 'plan' ? 1900 : 700); rapor.ekranlar.push(e); await cek(`${String(i++).padStart(2, '0')}-${e}`);
  }]));
  if (evre === 'tanisma') { // seçilmiş hâller ve klavye açıkken ad ekranı
    Object.assign(once, {
      ad: async () => {
        await bekle(1100); await cek('01-ad');
        const yaz = (v) => js(`const g = document.querySelector('#k-ad'); g.focus(); g.value = ${JSON.stringify(v)}; g.dispatchEvent(new Event('input', { bubbles: true }));`);
        await yaz('Deniz'); await js('document.activeElement.blur()'); await bekle(500); await cek('01-ad-yazili');
        await t.boyut(G, Y > 700 ? 510 : 340, 2, true); await yaz('Deniz'); await bekle(500); await cek('01-ad-klavye');
        rapor.ozel.klavye = await js(`const q = (s) => document.querySelector(s).getBoundingClientRect(), k = q('.k-adkart'), d = q('[data-ileri]'), h = q('.k-soru'); return { soru: Math.round(h.top), kart: Math.round(k.bottom), devam: Math.round(d.top), dip: Math.round(d.bottom), boy: innerHeight };`);
        await yaz(UZUN_AD); await bekle(400); await cek('01-ad-uzun'); await t.boyut(G, Y, 2, true); await bekle(300);
      },
      cinsiyet: async () => { await bekle(1500); await cek('02-cinsiyet'); await dokun('[data-cins="k"]', 1300); await cek('02-cinsiyet-secili'); },
      // Örnek kişinin sayıları görüntüden önce yazılır: ekranlar birbirini tutar
      ...Object.fromEntries([['yas', 34], ['boy', 168], ['kilo', 78], ['hedef', 66]].map(([e, v]) => [e, async () => {
        await bekle(600); await js(`const g = document.querySelector('#k-${e}'); g.value = '${v}'; g.dispatchEvent(new Event('input', { bubbles: true }));`); await bekle(500); await cek({ yas: '03', boy: '04', kilo: '05', hedef: '07' }[e] + '-' + e);
        if (e === 'hedef') rapor.ozel.hedef = await js("return document.querySelector('[data-hedef-fark]').textContent + ' | en çok ' + document.querySelector('[data-cetvel]').dataset.max");
      }])),
      saglik: async () => { await bekle(700); await cek('06-saglik'); rapor.ozel.saglik = await js("const h = document.querySelector('[data-saglik-yok]').getBoundingClientRect(), d = document.querySelector('.k-alt-dugmeler [data-ileri]'); return { bosluk: Math.round(d.getBoundingClientRect().top - h.bottom), dugme: d.textContent }"); },
      hesap: async () => { await bekle(900); await cek('10-hesap'); }, plan: async () => { await bekle(2600); await cek('11-plan'); rapor.taslak = await js("return localStorage.getItem('denge.kurulum')"); rapor.ozel.planSigar = await js("return document.documentElement.scrollHeight - innerHeight"); },
      gun: async () => { await bekle(1300); await cek('08-gun-bos'); await dokun('[data-akt="1.375"]', 1100); await cek('08-gun'); },
      hiz: async () => { await bekle(1300); await dokun('[data-hiz="0.5"]', 1000); await cek('09-hiz'); },
    });
    await gec({ once, cins: 'k', ad: 'Deniz', kilo: 78, boy: 168, yas: 34, hedef: 66, hiz: '0.5' }).catch((e) => rapor.uyari.push({ ad: 'akis', u: [e.message] }));
    // Plan ekranının öteki hâlleri: küçük hedef, büyük hedef, adsız, kiloyu koruma, sağlık notu
    const asil = JSON.parse(rapor.taslak || '{}'); delete rapor.taslak;
    for (const [ad, f] of [['kucuk-hedef', { kilo: 72, hedefKilo: 69 }], ['buyuk-hedef', { kilo: 142.5, hedefKilo: 82, ad: '' }], ['koruma', { kilo: 52.4, hedefKilo: 52.4, boy: 168 }], ['saglik', { saglik: { insulin: true, tansiyon: true }, saglikSoruldu: true }]]) {
      if (!asil.t) break;
      await sifirla(); await js(`localStorage.setItem('denge.kurulum', ${JSON.stringify(JSON.stringify({ ekran: 'hiz', t: { ...asil.t, hiz: 0.75, ...f } }))})`);
      await git(`/?v=${++n}#/`); await bekle(1300); if (ad === 'buyuk-hedef') await cek('09-hiz-uc');
      await dokun('[data-ileri]', 800); for (let k = 0; k < 40 && (await ekran()) !== 'plan'; k++) await dokun('.k-gun [data-ileri], .k-hiz [data-ileri]', 250);
      await bekle(2600); await cek(`12-plan-${ad}`);
    }
    rapor.hatalar = [...new Set(t.hatalar)].slice(0, 12);
    await birak(); await t.kapat(); console.log(JSON.stringify(rapor)); return;
  }
  await gec({ once });
  // 2) Kurulumdan sonra, ana ekran serbest kalana dek çıkan her şey
  await bekle(1600);
  for (let k = 0; k < 14; k++) {
    const ne = await js(`const g = (s) => [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (g('.hikaye:not(.kapaniyor)')) return 'hikaye'; if (g('.sayfa-arka:not(.kapaniyor) .ilkgun-sayfa')) return 'ilkgun'; if (g('.sayfa-arka:not(.kapaniyor) .sayfa')) return 'sayfa'; if (g('.tur-kok:not(.kapaniyor)')) return 'tur'; return null;`);
    if (!ne) break;
    rapor.sonrasi.push(ne); await cek(`${12 + k}-sonra-${ne}`);
    if (ne === 'hikaye') { const son = await js("const l = [...document.querySelectorAll('.hikaye:not(.kapaniyor) .hk-kart')]; return l.findIndex((x) => !x.classList.contains('once') && !x.classList.contains('sonra')) === l.length - 1"); await js(`document.querySelector('.hikaye:not(.kapaniyor) ${son ? '.hk-kapat' : '.sr-only[data-hk-ileri]'}').click()`); }
    else if (ne === 'ilkgun') await dokun('[data-ilkgun-sonra]');
    else if (ne === 'tur') await dokun('[data-tur-ileri]');
    else await dokun('.sayfa-arka:not(.kapaniyor) [data-kapat]');
    await bekle(1300);
  }
  await bekle(3500); await cek('30-ana-ekran');

  // 3) Özel durumlar
  await sifirla(); await gec({ dur: 'cinsiyet', ad: UZUN_AD }); await bekle(700);
  rapor.ozel.yasOncesi = await ekran();
  await dokun('[data-ct-elle]'); await js("const g = document.querySelector('#k-yas'); g.value = '17'; g.dispatchEvent(new Event('input', { bubbles: true }));"); await bekle(200);
  await dokun('[data-ileri]', 900); await cek('40-yas-17'); rapor.ozel.yas17Sonrasi = await ekran();
  await js("const g = document.querySelector('#k-yas'); if (g) { g.value = '35'; g.dispatchEvent(new Event('input', { bubbles: true })); }");
  // Telefonun geri tuşu
  { const a = await ekran(); await js('history.back()'); await bekle(900); rapor.ozel.geriTusu = { once: a, sonra: await ekran() }; }
  // Yarıda bırakıp yeniden açma
  await gec({ dur: 'kilo' }); await bekle(300); await git(`/?y=${++n}#/`); await bekle(900); await cek('41-yarida-donus'); rapor.ozel.donus = await ekran();
  await gec({ dur: 'hesap', saglik: ['diyabet', 'insulin', 'tansiyon'], ad: UZUN_AD }); await bekle(1900); await cek('42-plan-saglik');
  await js('window.scrollTo(0, document.documentElement.scrollHeight)'); await bekle(400); await cek('43-plan-saglik-alt');
  await dokun('[data-ileri]', 2200); await cek('44-uzun-ad-ilk');
  // Hamilelik: kilo hedefi yok
  await sifirla(); await gec({ dur: 'kilo', cins: 'k', kilo: 72, boy: 165 }); await bekle(700); await dokun('[data-saglik="hamile"]'); await cek('45-saglik-hamile');
  await dokun('[data-ileri]', 900); await gec({ dur: 'hesap', cins: 'k' }); await bekle(1900); await cek('46-plan-hamile');
  await dokun('[data-ileri]', 2200); await cek('47-hamile-ilk');
  // Zayıf kişi: hedef kilosunu korumak
  await sifirla(); await gec({ dur: 'saglik', cins: 'k', kilo: 48, boy: 165, yas: 25 }); await bekle(700); await cek('48-hedef-zayif');
  // İnternet yokken baştan sona (dosyalar telefonda: ilk ekran geldikten sonra ağ kesilir)
  await sifirla(); await bekle(2500); await t.cdp('Network.enable'); await t.cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await gec({ once: { plan: async () => { await bekle(1200); await cek('49-internetsiz-plan'); } } }).catch((e) => { rapor.ozel.internetsizHata = e.message; });
  await bekle(1200); rapor.ozel.internetsizBitti = await js("return (JSON.parse(localStorage.getItem('denge.v1') || localStorage.getItem(Object.keys(localStorage).find((k) => /^denge/.test(k)) || '') || '{}').profil || {}).kurulum === true").catch(() => null);
  await t.cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  // Yeni akış: ilk günden doğrudan ilk öğüne
  await sifirla(); await gec({}); await bekle(1800);
  if (await js("return !!document.querySelector('[data-ilkgun-yaz]')")) { await dokun('[data-ilkgun-yaz]', 2200); await cek('50-ilk-ogun'); rapor.ozel.ilkOgun = await js("return { rota: location.hash, sayfa: document.querySelector('.sayfa-arka:not(.kapaniyor) .sayfa')?.getAttribute('aria-label') || null }"); }
  rapor.hatalar = [...new Set(t.hatalar)].slice(0, 12);
  await birak(); await t.kapat();
  await writeFile(join(CIKTI, `akis-${kim}.json`), JSON.stringify(rapor, null, 1));
  console.log(JSON.stringify(rapor));
}
const sonuc = await Promise.allSettled([gorunum('koyu', 390, 844), gorunum('acik', 390, 844), gorunum('koyu', 360, 640), gorunum('acik', 360, 640)]);
for (const s of sonuc) if (s.status === 'rejected') { console.log('::warning::' + (s.reason?.stack || s.reason)); process.exitCode = 1; }
process.exit();
