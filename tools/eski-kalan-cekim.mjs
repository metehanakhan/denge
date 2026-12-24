#!/usr/bin/env node
// Eski görünümlü kalan ekranların önce ve sonra görüntüleri (22 Aralık 2026). Yalnız yapay profiller.
//   node tools/eski-kalan-cekim.mjs <once|sonra> [--sadece ad,ad*] [--tema gece|gun] [--en 360] [--cins k] [--yazi 130]
//   → docs/tasarim/onay/1202-eski-kalan/<ad>-<once|sonra>-<gece|gun>.jpg (sayfanın tamamı, en çok 2.400 px)
// Üç tarayıcı yan yana çalışır. Konsol hatası, yatay taşma ve 44 px'ten küçük yeni düğme de yazılır.
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sSadece, sTema, sEn, sCins, sYaz, sKok, sBoy] = ['sadece', 'tema', 'en', 'cins', 'yazi', 'kok', 'boy'].map(bayrak); // --cins k: aynı profil kadın; --yazi 130: büyük yazı; --kok: başka bir kod ağacı (önceki sürüm)
const evre = argv[0] || 'sonra';
const EN = +(sEn || 412), BOY = +(sBoy || 915);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-eski-kalan');
await mkdir(CIKTI, { recursive: true });
const uyar = (ad) => !sSadece || sSadece.split(',').some((x) => (x.endsWith('*') ? ad.startsWith(x.slice(0, -1)) : x === ad));

const ms = (n) => `await new Promise((r) => setTimeout(r, ${n}));`;
const ac = (dosya, cagri) => `const m = await import('/js/${dosya}.js'); await m.${cagri};`;
const PL = `const v = await import('/js/views/plan.js');`;
const bolum = (b, ek = '') => ({ plan: true, ac: `${PL} v.planimAc({ bolum: '${b}' }); ${ek}` });
const tikla = (q) => `${ms(500)} document.querySelector('${q}')?.click();`;
export const SAHNELER = [
  { ad: 'sekme-ogunler', profil: 'demo', ac: `location.hash = '#/ogunler'; ${ms(900)}` },
  { ad: 'sekme-ilerleme', profil: 'demo', ac: `location.hash = '#/ilerleme'; ${ms(1100)}` },
  { ad: 'sekme-olcum', profil: 'demo', ac: `location.hash = '#/vucut'; ${ms(1100)}` },
  { ad: 'sekme-daha', profil: 'demo', ac: `location.hash = '#/daha'; ${ms(900)}` },
  { ad: 'sekme-bugun', profil: 'demo', ac: `location.hash = '#/bugun'; ${ms(900)}` },
  { ad: 'kp-ogun-menu', profil: 'demo', ac: `location.hash = '#/ogunler'; ${ms(900)} document.querySelector('[data-menu="kahvalti"]').click();` },
  { ad: 'kp-sablon-kaydet', profil: 'demo', ac: `location.hash = '#/ogunler'; ${ms(900)} document.querySelector('[data-menu="kahvalti"]').click(); ${tikla('[data-k="sablon"]')}` },
  { ad: 'kp-sablonlar', profil: 'demo', ac: `location.hash = '#/ogunler'; ${ms(900)} document.querySelector('[data-menu="kahvalti"]').click(); ${tikla('[data-k="sablonlar"]')}` },
  { ad: 'kp-dunu-hatirla', profil: 'demo', ac: `const { store, anahtar, gunEkle } = await import('/js/store.js'); const a = anahtar(); store.guncelle((s) => { delete s.gunler[gunEkle(a, -1)]; }); location.hash = '#/daha'; ${ms(400)} location.hash = '#/bugun'; ${ms(900)} document.querySelector('.unutulan-kart')?.scrollIntoView({ block: 'center' });` },
  { ad: 'kp-dun-sablon', profil: 'demo', ac: `const { store, anahtar, gunEkle } = await import('/js/store.js'); const a = anahtar(); store.guncelle((s) => { delete s.gunler[gunEkle(a, -1)]; }); location.hash = '#/daha'; ${ms(400)} location.hash = '#/bugun'; ${ms(500)} ${tikla('[data-dun="sablon"]')}` },
  { ad: 'kp-kayit', profil: 'demo', ac: `const { store, anahtar, gunEkle } = await import('/js/store.js'); const a = anahtar(); store.guncelle((s) => { (s.gunler[a] ??= {}).ogun ??= {}; (s.gunler[a].ogun.ara ??= []).push({ id: 'kp1', fid: null, ad: 'Düğün yemeği', g: 0, por: 'hızlı', mik: 1, k: 640, p: 28, c: 62, f: 30 }); }); location.hash = '#/ogunler'; ${ms(900)} (document.querySelector('[data-kayit="kp1"]') || document.querySelector('[data-kalem="kp1"]'))?.click();` },
  { ad: 'kp-olcu-gecmis', profil: 'demo', ac: `const { store, anahtar, gunEkle } = await import('/js/store.js'); const a = anahtar(); store.guncelle((s) => { for (const [i, y] of [[56, 118], [42, 116.5], [28, 115], [14, 113.5], [0, 112]]) { const t = gunEkle(a, -i); const x = s.olcum.find((o) => o.t === t); if (x) x.bel = y; else s.olcum.push({ t, bel: y }); } s.olcum.sort((p, q) => p.t < q.t ? -1 : 1); }); const m = await import('/js/olcumModu.js'); m.olcumAc('bel'); ${ms(900)} for (let i = 0; i < 4 && !document.querySelector("[data-om-kaydet]"); i++) { document.querySelector("[data-om-ileri]")?.click(); ${ms(500)} } document.querySelector("[data-om-kaydet]")?.click(); ${ms(1600)} document.querySelector('[data-om-gecmis]')?.click();` },
  { ad: 'kp-degerler', profil: 'demo', ac: `(await import('/js/saglikEkran.js')).saglikAc('nabiz'); ${tikla('.sayfa [data-g-tablo]')}` },
  { ad: 'kp-son-foto', profil: 'yeni', ac: `await (await import('/js/fotoEkran.js')).olcuGunuFotoOner();` },
  { ad: 'planim-bugun', ...bolum('bugun') },
  { ad: 'planim-bugun-isaretli', ...bolum('bugun', `const P = await import('/js/plan.js'); const { anahtar } = await import('/js/store.js'); for (const a of P.gunAdimlari(anahtar()).slice(0, 4)) P.adimIsaretle(anahtar(), a.id, true);`) },
  ...['ogunler', 'takviye', 'alisveris', 'asamalar', 'kurallar', 'tahlil', 'yogun-mod'].map((x) => ({ ad: `planim-${x}`, ...bolum(x) })),
  { ad: 'planim-alisveris-alindi', ...bolum('alisveris', `document.querySelectorAll('[data-pl-alis]').length; for (let i = 0; i < 4; i++) document.querySelectorAll('[data-pl-alis]')[i]?.click();`) },
  { ad: 'planim-yogun-onay', ac: `${PL} const P = await import('/js/plan.js'); const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saglik = {}; }); const md = (await (await fetch('/tests/veri/ornek-plan.md')).text()).replace('1.700 – 1.850', '1.500 – 1.600'); P.planKaydet(P.planCoz(md)); v.planimAc({ bolum: 'yogun-mod' });` },
  { ad: 'planim-yogun-acik', ac: `${PL} const P = await import('/js/plan.js'); const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saglik = {}; }); const md = (await (await fetch('/tests/veri/ornek-plan.md')).text()).replace('1.700 – 1.850', '1.500 – 1.600'); P.planKaydet(P.planCoz(md)); P.yogunAc(); v.planimAc({ bolum: 'yogun-mod' });` },
  { ad: 'planim-hatirlatma', ...bolum('bugun', tikla('[data-pl-hatirlatma]')) },
  { ad: 'planim-degistir', ...bolum('bugun', tikla('[data-pl-degistir]')) },
  { ad: 'planim-sil-onay', ...bolum('bugun', tikla('[data-pl-degistir]') + tikla('[data-pl-sil]')) },
  { ad: 'planim-ice-aktar', ac: `${PL} v.iceAktarAc();` },
  { ad: 'planim-ice-onizleme', ac: `${PL} const { sayfa } = v.iceAktarAc(); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); sayfa.querySelector('[data-pl-yapistir]').value = md; sayfa.querySelector('[data-pl-onizle]').click();` },
  { ad: 'planim-hazir', ac: `${PL} v.olusturOnizle({});` },
  { ad: 'plan30', ac: ac('planEkran', 'planAc()') },
  { ad: 'plan30-gun', ac: ac('planEkran', 'gunSayfasiAc()') },
  { ad: 'plan30-doktor', profil: 'erken-seker', ac: ac('planEkran', 'planAc()') },
  { ad: 'plan30-tamam', ac: ac('planEkran', 'planTamamAc()') },
  { ad: 'ek-porsiyon', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.porsiyonAc(Y.besinBul('pirinc-pilavi') || Y.ara('pilav')[0], o);" },
  { ad: 'ek-kendi', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.ozelYemekAc({ onKaydet() {} });" },
  { ad: 'ek-hizli', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.hizliEkleAc(o);" },
  { ad: 'ek-el', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.elRehberiAc([{ el: 'avuc', g: 120 }].filter(() => false));" },
  { ad: 'ek-barkod', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.barkodAc(o);" },
  { ad: 'ek-besin', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; const m = await import('/js/besinAyrinti.js'); m.besinAyrintiAc(Y.besinBul('mercimek-corbasi'), { ...o, porsiyonAc: Y.porsiyonAc });" },
  { ad: 'ek-adim-adim', profil: 'demo', ac: "const H = await import('/js/haftalikEkran.js'); H.tarifDetayAc('hindi-sote'); await new Promise((r) => setTimeout(r, 900)); document.querySelector('[data-adim-adim]').click();" },
  { ad: 'ek-suzgec', profil: 'demo', ac: "const K = await import('/js/katalogEkran.js'); await K.agacYukle(); K.suzgecBilgiAc();" },
  { ad: 'ek-kategori', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.yemekEkleAc(o); await new Promise((r) => setTimeout(r, 900)); document.querySelector('[data-kat-ac]').click();" },
  { ad: 'ek-menu-set', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); const o = { tarih: anahtar(), ogun: 'aksam' }; Y.yemekEkleAc(o); await new Promise((r) => setTimeout(r, 900)); document.querySelector('.mn-kart').click();" },
  { ad: 'ek-yag', profil: 'demo', ac: "location.hash = '#/vucut'; await new Promise((r) => setTimeout(r, 1200)); (await import('/js/views/vucut.js')).yagAyrintisiAc();" },
  { ad: 'ek-foto-kaynak', profil: 'demo', ac: "const m = await import('/js/yemekGorsel.js'); await m.fotoKaynaklariAc();" },
  { ad: 'ek-hafta-paylas', profil: 'demo', ac: "const m = await import('/js/ilerlemeSekme.js'); const { plan } = await import('/js/calc.js'); const { store, anahtar } = await import('/js/store.js'); m.haftaPaylasAc(m.haftaPaylasVerisi(store.get(), anahtar(), plan(store.get().profil)));" },
  { ad: 'ek-baslangic', profil: 'demo', ac: "const m = await import('/js/program.js'); m.programAc();" },
  { ad: 'ek-bolge', profil: 'demo', ac: "location.hash = '#/vucut'; await new Promise((r) => setTimeout(r, 900)); const m = await import('/js/views/vucut.js'); m.bolgeAc('boyun');" },
  { ad: 'beden', profil: 'demo', ac: ac('bedenEkran', "bedenAsistaniAc({ tur: 'ust' })") },
  { ad: 'beden-pantolon', profil: 'beden-yapay', ac: ac('bedenEkran', "bedenAsistaniAc({ tur: 'pantolon' })") },
  { ad: 'beden-yeni', profil: 'yeni', ac: ac('bedenEkran', "bedenAsistaniAc({ tur: 'gomlek' })") },
  { ad: 'beden-tablo-ekle', profil: 'demo', ac: `const m = await import('/js/bedenEkran.js'); m.tabloEkleAc({ marka: 'Deneme', tur: 'ust' });` },
  { ad: 'beden-giysi-olcu', profil: 'demo', ac: ac('bedenEkran', "giysiOlcuAc('omuzGenisligi')") },
  ...['kolBoyu', 'disBacak'].map((g) => ({ ad: `beden-giysi-${g}`, profil: 'demo', ac: ac('bedenEkran', `giysiOlcuAc('${g}')`) })),
  { ad: 'beden-kalip-baggy', profil: 'demo', ac: ac('bedenUrunEkran', "kalipKartiAc('baggy', { uyluk: 62, kalca: 108 })") },
  { ad: 'beden-kiyafet-pantolon', profil: 'demo', ac: ac('bedenUrunEkran', "referansEkleAc({ grup: 'pantolon' })") },
  { ad: 'profil', profil: 'demo', ac: `location.hash = '#/daha'; ${ms(900)} document.querySelector('[data-e="profil"]').click();` },
  { ad: 'profil-kayit', profil: 'hamile', ac: `location.hash = '#/daha'; ${ms(900)} document.querySelector('[data-e="profil"]').click();` },
  // Hız: sınıra takılan kişi, üç hızı da ayrı olan kişi (hareketli), 4 haftalık kilit; kurulumda aynı bölüm
  { ad: 'hiz-profil-rahat', profil: 'demo', ac: `location.hash = '#/daha'; ${ms(900)} document.querySelector('[data-e="profil"]').click(); ${ms(700)} document.querySelector('[data-hiz="0.5"]').click(); ${ms(900)}` },
  { ad: 'hiz-profil-uc', profil: 'demo', ac: `const { store } = await import('/js/store.js'); store.guncelle((s) => { Object.assign(s.profil, { aktivite: 1.725, kilo: 98.4, baslangicKilo: 104, hedefKilo: 80, hiz: 1 }); }); location.hash = '#/daha'; ${ms(900)} document.querySelector('[data-e="profil"]').click(); ${ms(900)}` },
  { ad: 'hiz-profil-kilit', profil: 'demo', ac: `const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { Object.assign(s.profil, { aktivite: 1.725, hiz: 0.5, hizYavasla: { once: 0.75, yeni: 0.5, tarih: anahtar(), yuzde: 1.7, kg: 1.9, hedefOnce: 2010, hedefSonra: 2260 } }); }); location.hash = '#/daha'; ${ms(900)} document.querySelector('[data-e="profil"]').click(); ${ms(900)}` },
  ...[['iki', { cinsiyet: 'k', yas: 34, boy: 168, kilo: 78, hedefKilo: 66, aktivite: 1.375, hiz: 0.75 }], ['uc', { cinsiyet: 'e', yas: 30, boy: 184, kilo: 104, hedefKilo: 84, aktivite: 1.725, hiz: 1 }], ['ilac', { cinsiyet: 'e', yas: 52, boy: 176, kilo: 98, hedefKilo: 80, aktivite: 1.375, hiz: 0.75, saglik: { insulin: true } }]].map(([x, k]) => ({ ad: `hiz-kurulum-${x}`, profil: 'demo',
    ac: `const { store } = await import('/js/store.js'); localStorage.setItem('denge.kurulum', ${JSON.stringify(JSON.stringify({ ekran: 'hiz', t: { ad: 'Deniz', saglik: {}, saglikSoruldu: true, ...k } }))}); store.guncelle((s) => { s.profil.kurulum = false; }); location.hash = '#/bugun'; ${ms(1600)}` })),
  ...['olcu-bel', 'olcu-pantolonBel', 'olcu-icBacak', 'olcum-genel'].flatMap((h) => [0, 3].map((n) => ({ ad: `anlatim-${h}-${n + 1}`, profil: 'demo', ac: `(await import('/js/hikaye.js')).hikayeAcId('${h}'); ${ms(900)} for (let i = 0; i < ${n}; i++) { document.querySelector('.hikaye [data-hk-ileri], .hikaye [data-ileri]')?.click(); ${ms(500)} } ${ms(500)}` }))),
  { ad: 'hakkinda', profil: 'demo', ac: `location.hash = '#/daha'; ${ms(900)} document.querySelector('[data-e="hakkinda"]').click();` },
  { ad: 'beden-takvim', profil: 'demo', ac: ac('bedenEkran', "bedenTakvimiAc({ tur: 'ust' })") },
  { ad: 'beden-urun', profil: 'demo', ac: ac('bedenEkran', "urunBakAc('ust')") },
  { ad: 'beden-kalip', profil: 'demo', ac: ac('bedenUrunEkran', "kalipKartiAc('slim')") },
  { ad: 'beden-kiyafet', profil: 'demo', ac: ac('bedenUrunEkran', "referansEkleAc({ grup: 'ust' })") },
  { ad: 'beden-bul', profil: 'yeni', ac: ac('bedenBulEkran', "bedenBulAc({ tur: 'ust' })") },
  { ad: 'hafta-ozeti', ac: ac('program', 'haftaOzetiAc(undefined, { isaretle: false })') },
  { ad: 'bu-hafta', ac: `const m = await import('/js/program.js'); const { anahtar } = await import('/js/store.js'); m.haftaPlaniAc(anahtar(), {});` },
  { ad: 'gun-ozeti', ac: ac('program', 'gunuTamamlaAc()') },
  { ad: 'program-bitis', profil: 'y9-29', ac: "const { store, anahtar } = await import('/js/store.js');  await new Promise((r) => setTimeout(r, 900)); document.querySelector('[data-program-bitis]')?.scrollIntoView({ block: 'center' });" },
  { ad: 'ek-yemek-ekle', profil: 'demo', ac: "const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); Y.yemekEkleAc({ tarih: anahtar(), ogun: 'aksam' });" },
  { ad: 'ek-yemek-buyuk', profil: 'demo', ac: "document.documentElement.style.fontSize = '130%'; const Y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); Y.yemekEkleAc({ tarih: anahtar(), ogun: 'aksam' });" },
  { ad: 'ek-yedek', profil: 'demo', ac: "(await import('/js/sayfalar.js')).yedekAl(); await new Promise((r) => setTimeout(r, 700)); const d = document.querySelector('.ps-kutu'); if (d) d.open = true;" },
  { ad: 'adim', profil: 'demo', ac: ac('adimEkran', 'adimDetayAc()') },
  { ad: 'adim-30', profil: 'demo', ac: `const m = await import('/js/adimEkran.js'); m.adimDetayAc(); ${tikla('[data-adim-donem="30"]')}` },
  ...['tansiyon', 'nabiz', 'uyku', 'tahlil', 'form', 'yag'].map((x) => ({ ad: `saglik-${x}`, profil: 'demo', ac: ac('saglikEkran', `saglikAc('${x}')`) })),
  { ad: 'saglik-yag-dolu', profil: 'demo', ac: `const { store, anahtar, gunEkle } = await import('/js/store.js'); store.guncelle((s) => { s.saglikVeri.yagTarti = [33.9, 33.4, 33.1, 32.6, 32.4, 31.8].map((y, i) => ({ t: gunEkle(anahtar(), (i - 5) * 6), yuzde: y })); }); (await import('/js/saglikEkran.js')).saglikAc('yag');` },
  { ad: 'saglik-tahlil-cok', profil: 'demo', ac: `const { store, anahtar, gunEkle } = await import('/js/store.js'); store.guncelle((s) => { const x = s.saglikVeri.tahlil.at(-1); s.saglikVeri.tahlil.push({ t: gunEkle(anahtar(), -2), aclikSeker: 96, hba1c: 5.5, ldl: 118, hdl: 41, trigliserit: 164, alt: 33 }); }); (await import('/js/saglikEkran.js')).saglikAc('tahlil');` },
  { ad: 'saglik-sec', profil: 'yeni', ac: ac('saglikEkran', 'saglikSecAc()') },
  { ad: 'saglik-bos', profil: 'yeni', ac: ac('saglikEkran', "saglikAc('tansiyon')") },
  { ad: 'rozetler', profil: 'demo', ac: ac('rozet', 'rozetlerAc()') },
  { ad: 'rozet', profil: 'demo', ac: `const m = await import('/js/rozet.js'); m.rozetAc(m.ROZETLER[0].id);` },
  { ad: 'alisveris', profil: 'demo', ac: "const h = await import('/js/haftalikEkran.js'); h.alisveriseEkle([{ t: 'ton-konserve', m: 160 }, { t: 'yumurta', m: 180 }, { t: 'yulaf', m: 120 }, { t: 'domates', m: 400 }, { t: 'muz', m: 240 }, { t: 'yogurt', m: 600 }], 'Deneme'); await h.alisverisAc();" },
  { ad: 'tarif-ayrinti', profil: 'demo', ac: ac('haftalikEkran', "tarifDetayAc('hindi-sote')") },
  { ad: 'tarif-fotografli', profil: 'demo', ac: ac('haftalikEkran', "tarifDetayAc('firin-kofte')") },
  { ad: 'menu-ayrinti', profil: 'demo', ac: `const M = await import('/js/menuEkran.js'); const { MENULER } = await import('/js/menuler.js'); const { anahtar } = await import('/js/store.js'); M.menuDetayAc(MENULER[0].id, anahtar());` },
  { ad: 'menu-gun', profil: 'demo', ac: `const M = await import('/js/menuEkran.js'); const { MENULER } = await import('/js/menuler.js'); const { anahtar } = await import('/js/store.js'); M.menuDetayAc(MENULER[0].id, anahtar()); await new Promise((r) => setTimeout(r, 500)); document.querySelector('[data-haftaya]').click();` },
  { ad: 'menu-tercih', profil: 'demo', ac: ac('menuEkran', 'tercihSayfasiAc()') },
  { ad: 'rapor', profil: 'demo', ac: ac('raporEkran', 'raporAc()') },
  { ad: 'csv', profil: 'demo', ac: ac('raporEkran', 'csvAc()') },
  { ad: 'kayit-takvimi', profil: 'demo', ac: ac('kayitTakvim', 'takvimAc()') },
  { ad: 'tarih-secici', profil: 'demo', ac: `(await import('/js/ui.js')).takvimAc({});` },
  { ad: 'onay', profil: 'demo', ac: `(await import('/js/ui.js')).onayla('Kayıt silinir; geri alınamaz.', { baslik: 'Kaydı sil', evet: 'Sil', tehlike: true });` },
  { ad: 'tarif-olustur', profil: 'demo', ac: ac('tarifEkran', 'tarifAc()') },
  { ad: 'tarif-adim1', profil: 'demo', ac: `const m = await import('/js/tarifEkran.js'); m.tarifAc({ id: 'x', ad: 'Annemin güveci', malzemeler: [['patlican-cig', 500], ['dana-kiyma-cig', 250], ['domates', 300], ['sogan', 110]].map(([fid, g]) => ({ fid, por: 'gram', mik: g, g })), yag: { zeytinyagi: 2, 'domates-salcasi': 1 }, porsiyon: 4, pismisG: null, tuz: 0.5 }); for (let i = 0; i < 0; i++) { await new Promise((r) => setTimeout(r, 200)); document.querySelector('[data-ileri]').click(); }` },
  { ad: 'tarif-adim2', profil: 'demo', ac: `const m = await import('/js/tarifEkran.js'); m.tarifAc({ id: 'x', ad: 'Annemin güveci', malzemeler: [['patlican-cig', 500], ['dana-kiyma-cig', 250], ['domates', 300], ['sogan', 110]].map(([fid, g]) => ({ fid, por: 'gram', mik: g, g })), yag: { zeytinyagi: 2, 'domates-salcasi': 1 }, porsiyon: 4, pismisG: null, tuz: 0.5 }); for (let i = 0; i < 1; i++) { await new Promise((r) => setTimeout(r, 200)); document.querySelector('[data-ileri]').click(); }` },
  { ad: 'tarif-adim3', profil: 'demo', ac: `const m = await import('/js/tarifEkran.js'); m.tarifAc({ id: 'x', ad: 'Annemin güveci', malzemeler: [['patlican-cig', 500], ['dana-kiyma-cig', 250], ['domates', 300], ['sogan', 110]].map(([fid, g]) => ({ fid, por: 'gram', mik: g, g })), yag: { zeytinyagi: 2, 'domates-salcasi': 1 }, porsiyon: 4, pismisG: null, tuz: 0.5 }); for (let i = 0; i < 2; i++) { await new Promise((r) => setTimeout(r, 200)); document.querySelector('[data-ileri]').click(); }` },
  { ad: 'tarif-adim4', profil: 'demo', ac: `const m = await import('/js/tarifEkran.js'); m.tarifAc({ id: 'x', ad: 'Annemin güveci', malzemeler: [['patlican-cig', 500], ['dana-kiyma-cig', 250], ['domates', 300], ['sogan', 110]].map(([fid, g]) => ({ fid, por: 'gram', mik: g, g })), yag: { zeytinyagi: 2, 'domates-salcasi': 1 }, porsiyon: 4, pismisG: null, tuz: 0.5 }); for (let i = 0; i < 3; i++) { await new Promise((r) => setTimeout(r, 200)); document.querySelector('[data-ileri]').click(); }` },
  { ad: 'tanis-deneyim', profil: 'yeni', ac: ac('tanis', "tanisAc('deneyim')") },
  { ad: 'tanis-neden', profil: 'yeni', ac: ac('tanis', "tanisAc('neden')") },
  { ad: 'tanis-saat', profil: 'yeni', ac: ac('tanis', "tanisAc('saat')") },
  { ad: 'tanis-bildirim', profil: 'yeni', ac: ac('tanis', "tanisAc('bildirim')") },
  { ad: 'plato', profil: 'y9-plato', ac: ac('kocEkran', 'platoHesapla()') },
  { ad: 'foto', profil: 'demo', ac: ac('fotoEkran', 'kameraAc({})') },
  { ad: 'ft-surgu', profil: 'demo', ac: `const F = await import('/js/foto.js'); const { anahtar, gunEkle } = await import('/js/store.js'); for (const [i, k] of [[84, 1.3], [70, 1.24], [56, 1.18], [42, 1.12], [28, 1.06], [0, 1]].entries()) for (const aci of ['on', 'yan']) { const c = document.createElement('canvas'); c.width = 720; c.height = 960; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#C9D3DC'); g.addColorStop(1, '#8E9BA8'); x.fillStyle = g; x.fillRect(0, 0, 720, 960); const w = k[1] * (aci === 'yan' ? 0.62 : 1); x.fillStyle = '#D8A98A'; x.beginPath(); x.ellipse(360, 150, 62, 80, 0, 0, 7); x.fill(); x.fillRect(332, 210, 56, 60); x.fillStyle = '#3F6EA8'; x.beginPath(); x.moveTo(360 - 150 * w, 290); x.quadraticCurveTo(360, 240, 360 + 150 * w, 290); x.quadraticCurveTo(360 + 128 * w, 450, 360 + 138 * w, 620); x.lineTo(360 - 138 * w, 620); x.quadraticCurveTo(360 - 128 * w, 450, 360 - 150 * w, 290); x.fill(); x.fillStyle = '#28323E'; x.fillRect(360 - 134 * w, 618, 268 * w, 342); const o = await F.isle(c, 720, 960); await F.fotoKaydet({ t: gunEkle(anahtar(), -k[0]), aci, ...o }); } const m = await import('/js/fotoEkran.js'); await m.karsilastirAc(); ${ms(700)} ` },
  { ad: 'ft-yan', profil: 'demo', ac: `const F = await import('/js/foto.js'); const { anahtar, gunEkle } = await import('/js/store.js'); for (const [i, k] of [[84, 1.3], [70, 1.24], [56, 1.18], [42, 1.12], [28, 1.06], [0, 1]].entries()) for (const aci of ['on', 'yan']) { const c = document.createElement('canvas'); c.width = 720; c.height = 960; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#C9D3DC'); g.addColorStop(1, '#8E9BA8'); x.fillStyle = g; x.fillRect(0, 0, 720, 960); const w = k[1] * (aci === 'yan' ? 0.62 : 1); x.fillStyle = '#D8A98A'; x.beginPath(); x.ellipse(360, 150, 62, 80, 0, 0, 7); x.fill(); x.fillRect(332, 210, 56, 60); x.fillStyle = '#3F6EA8'; x.beginPath(); x.moveTo(360 - 150 * w, 290); x.quadraticCurveTo(360, 240, 360 + 150 * w, 290); x.quadraticCurveTo(360 + 128 * w, 450, 360 + 138 * w, 620); x.lineTo(360 - 138 * w, 620); x.quadraticCurveTo(360 - 128 * w, 450, 360 - 150 * w, 290); x.fill(); x.fillStyle = '#28323E'; x.fillRect(360 - 134 * w, 618, 268 * w, 342); const o = await F.isle(c, 720, 960); await F.fotoKaydet({ t: gunEkle(anahtar(), -k[0]), aci, ...o }); } const m = await import('/js/fotoEkran.js'); await m.karsilastirAc(); ${ms(700)} document.querySelector('[data-mod="yan"]').click();` },
  { ad: 'ft-kolaj', profil: 'demo', ac: `const F = await import('/js/foto.js'); const { anahtar, gunEkle } = await import('/js/store.js'); for (const [i, k] of [[84, 1.3], [70, 1.24], [56, 1.18], [42, 1.12], [28, 1.06], [0, 1]].entries()) for (const aci of ['on', 'yan']) { const c = document.createElement('canvas'); c.width = 720; c.height = 960; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#C9D3DC'); g.addColorStop(1, '#8E9BA8'); x.fillStyle = g; x.fillRect(0, 0, 720, 960); const w = k[1] * (aci === 'yan' ? 0.62 : 1); x.fillStyle = '#D8A98A'; x.beginPath(); x.ellipse(360, 150, 62, 80, 0, 0, 7); x.fill(); x.fillRect(332, 210, 56, 60); x.fillStyle = '#3F6EA8'; x.beginPath(); x.moveTo(360 - 150 * w, 290); x.quadraticCurveTo(360, 240, 360 + 150 * w, 290); x.quadraticCurveTo(360 + 128 * w, 450, 360 + 138 * w, 620); x.lineTo(360 - 138 * w, 620); x.quadraticCurveTo(360 - 128 * w, 450, 360 - 150 * w, 290); x.fill(); x.fillStyle = '#28323E'; x.fillRect(360 - 134 * w, 618, 268 * w, 342); const o = await F.isle(c, 720, 960); await F.fotoKaydet({ t: gunEkle(anahtar(), -k[0]), aci, ...o }); } const m = await import('/js/fotoEkran.js'); await m.karsilastirAc(); ${ms(700)} document.querySelector('[data-mod="kolaj"]').click();` },
  { ad: 'olcum', profil: 'demo', ac: ac('olcumModu', "olcumAc('bel')") },
];
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema).filter((x) => evre !== 'once' || x === 'gece' || sTema);
const isler = SAHNELER.filter((s) => uyar(s.ad)).flatMap((s) => TEMA.map((tema) => ({ ...s, tema })));
const sakin = (hikaye) => `${hikaye ? '' : "document.querySelector('.hk-kapat')?.click();"} try { const T = await import('/js/mebraTop.js'); T.ipucuGizle?.(); } catch {}
  ${ms(200)} document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return 1`;
const notlar = [];
let sayi = 0, no = 0;
async function isci() {
  const t = await tarayiciAc({ kok: sKok || undefined, genislik: EN, yukseklik: BOY, olcek: 1.5 });
  const { js, git, boyut, cdp } = t;
  for (let is; (is = isler.shift());) {
    const SAKIN = sakin(is.ad.startsWith('anlatim-'));
    const ad = `${is.ad}-${evre}-${is.tema}${EN !== 412 ? '-' + EN : ''}${sBoy ? 'x' + sBoy : ''}${sCins ? '-' + sCins : ''}${sYaz ? '-y' + sYaz : ''}`;
    const once = t.hatalar.length;
    try {
      await boyut(EN, BOY, 1.5, true);
      await git(`/?h=${++no}#/daha`);
      await profilYukle(js, is.profil || 'yolculuk-15', is.tema === 'gece' ? 'koyu' : 'acik');
      if (sCins) await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = '${sCins}'; if ('${sCins}' === 'k' && s.profil.ad) s.profil.ad = 'Elif'; }); return 1`);
      if (is.plan) await js(`const P = await import('/js/plan.js'); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); P.planKaydet(P.planCoz(md)); return 1`);
      await git(`/?c=${++no}#/bugun`); await bekle(700);
      await js(SAKIN).catch(() => {});
      if (sYaz) await js(`document.documentElement.style.fontSize = '${sYaz}%'; return 1`);
      if (is.ac) { await js(`${is.ac} return 1`); await bekle(1000); await js(SAKIN).catch(() => {}); }
      const h = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1); if (!s) return ${BOY};
        const g = s.querySelector('.sayfa-govde'); return Math.ceil(g.scrollHeight + (s.offsetHeight - g.clientHeight) + 70)`);
      if (h > BOY) { await boyut(EN, Math.min(h, 2400), 1.5, true); await bekle(450); await js(SAKIN).catch(() => {}); }
      const kusur = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1); if (!s) return [];
        const l = [], g = s.querySelector('.sayfa-govde'), R = g.getBoundingClientRect();
        if (g.scrollWidth > g.clientWidth + 1) l.push('yatay taşma ' + (g.scrollWidth - g.clientWidth));
        for (const e of g.querySelectorAll('button, a, [role=button], summary')) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) l.push('küçük ' + (e.className || e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
        for (const e of g.querySelectorAll('b, span, p, h3, small, button')) { if (e.children.length || !e.textContent.trim() || e.closest('.cip-sira, .pl-secenekler, svg, [hidden]')) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > R.right + 1 || r.left < R.left - 1)) l.push('kenar dışı: ' + e.textContent.trim().slice(0, 30)); else if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') l.push('kesik: ' + e.textContent.trim().slice(0, 30)); }
        return [...new Set(l)].slice(0, 8)`).catch((x) => [String(x.message).slice(0, 80)]);
      if (kusur.length) notlar.push(`${ad}: ${kusur.join(' | ')}`);
      await writeFile(join(CIKTI, `${ad}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64')); sayi++;
    } catch (x) { notlar.push(`${ad}: ÇEKİLEMEDİ ${x.message.slice(0, 200)}`); }
    for (const x of new Set(t.hatalar.slice(once))) notlar.push(`${ad}: konsol ${String(x).slice(0, 200)}`);
  }
  await t.kapat();
}
await Promise.all([isci(), isci(), isci()]);
const ozet = `${sayi} görüntü, ${notlar.length} not\n${notlar.sort().join('\n')}\n`;
await writeFile(join(CIKTI, `notlar-${evre}${EN !== 412 ? '-' + EN : ''}${sCins ? '-' + sCins : ''}${sYaz ? '-y' + sYaz : ''}.txt`), ozet);
console.log(ozet);
process.exit(0);
