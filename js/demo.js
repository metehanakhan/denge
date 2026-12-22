// Demo veri: tasarım incelemesi ve ekran görüntüleri için 45 günlük gerçekçi kullanıcı verisi.
// Saf işlev (tarayıcıda ve Node'da çalışır): yalnızca besin tablosunu okur, store'a dokunmaz.
// Uygulamada Daha > Hakkında içinde, yalnızca adres ?demo=1 ile açıldığında görünür.
// Komut satırı: node tools/demo-veri.mjs → denge-demo.json (Daha > Yedekten yükle ile de içe alınabilir).
import { FOODS } from './foods.js';

// Tohumlu rastgele (her üretim aynı veriyi verir; ekran görüntüleri karşılaştırılabilir kalır).
function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const iki = (n) => String(n).padStart(2, '0');
const anahtarYap = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
const gunKaydir = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
const yuvarla = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;

// Öğün kalıpları: [besin id, porsiyon sırası, miktar]. Türk mutfağından sıradan bir hafta.
// Uygulamanın kendi önerileriyle tutarlı (Tur 2): günlük kalori hedefin ±%10'u, sodyum 2.000 mg hedefin ~%90–120'si.
// Bu yüzden zeytin/peynir/çorba ölçülü, pilav yerine arada haşlanmış pirinç ya da tam buğday makarna, yağ zeytinyağı.
const KALIPLAR = {
  kahvalti: [
    [['haslanmis-yumurta', 0, 2], ['beyaz-peynir-light', 0, 1], ['domates', 0, 1], ['salatalik', 0, 1], ['tam-bugday-ekmek', 0, 1], ['zeytinyagi', 0, 1]],
    [['yulaf-lapasi', 0, 1], ['muz', 0, 1], ['ceviz', 1, 0.5]],
    [['menemen', 0, 0.5], ['tam-bugday-ekmek', 0, 1], ['salatalik', 0, 1], ['portakal', 0, 1]],
    [['lor-yagsiz', 1, 1], ['haslanmis-yumurta', 0, 1], ['domates', 0, 1], ['tam-bugday-ekmek', 0, 1], ['bal', 0, 1], ['ceviz', 1, 0.5]],
    [['suzme-yogurt-yagsiz', 0, 1], ['granola', 1, 1], ['muz', 0, 1]],
  ],
  ogle: [
    [['mercimek-corbasi', 0, 0.75], ['tavuk-gogsu-haslama', 0, 1], ['coban-salata', 0, 0.5]],
    [['kuru-fasulye', 0, 0.6], ['pirinc-haslanmis', 0, 0.75], ['yogurt-light', 0, 1], ['salatalik', 0, 1]],
    [['izgara-kofte', 1, 0.5], ['bulgur-pilavi', 0, 0.75], ['coban-salata', 0, 0.5]],
    [['nohut-yemegi', 0, 0.75], ['pirinc-haslanmis', 0, 0.75], ['yogurt-light', 0, 1]],
    [['tavuk-gogsu-haslama', 0, 1], ['makarna-tam-bugday', 1, 0.75], ['domates', 0, 1], ['salatalik', 0, 1], ['zeytinyagi', 0, 1]],
  ],
  aksam: [
    [['tavuk-gogsu-izgara', 0, 1], ['bulgur-pilavi', 0, 0.5], ['yogurt-light', 0, 1], ['coban-salata', 0, 0.5], ['zeytinyagi', 1, 1]],
    [['zeytinyagli-taze-fasulye', 0, 0.75], ['bulgur-pilavi', 0, 0.5], ['yogurt-light', 0, 1], ['tam-bugday-ekmek', 0, 1]],
    [['somon-izgara', 0, 1], ['patates-haslanmis', 0, 1], ['coban-salata', 0, 0.5]],
    [['karniyarik', 0, 0.75], ['pirinc-haslanmis', 0, 0.75], ['yogurt-light', 0, 1]],
    [['etli-nohut', 0, 0.6], ['pirinc-haslanmis', 0, 0.5], ['yogurt-light', 0, 1]],
  ],
  ara: [
    [['elma', 0, 1]],
    [['muz', 0, 1], ['ceviz', 1, 0.5]],
    [['ceviz', 1, 0.5]],
    [['yogurt-light', 0, 1], ['elma', 0, 1]],
    [['portakal', 0, 1], ['badem', 0, 1]],
  ],
};

// Demo günün kapanış hedefi: 45. gündeki plan hedefi ve sodyum hedefinin ~%105'i (calc.plan, SAYAC.sodyumHedef)
const GUN_HEDEF = { k: 1880, s: 2100 };

// Besin id'si tabloda yoksa (tablo değişirse) adına göre en yakınını bul; yine yoksa atla.
function besinBul(id) {
  const tam = FOODS.find((f) => f.id === id);
  if (tam) return tam;
  const parca = id.split('-')[0];
  return FOODS.find((f) => f.id.startsWith(parca)) || null;
}

function kalem(id, porNo, mik, r, saat) {
  const b = besinBul(id);
  if (!b) return null;
  const por = b.por?.[Math.min(porNo, (b.por?.length || 1) - 1)] || ['100 g', 100];
  const gram = Math.round(por[1] * mik);
  const o = gram / 100;
  const y = (x) => yuvarla((x || 0) * o);
  return {
    id: Math.floor(r() * 2 ** 32).toString(36) + Math.floor(r() * 2 ** 20).toString(36),
    fid: b.id, ad: b.ad, g: Math.round(gram), por: por[0], mik,
    k: Math.round(b.k * o), p: y(b.p), c: y(b.c), f: y(b.f), l: y(b.l), s: Math.round((b.s || 0) * o),
    ...(saat != null ? { saat } : {}),
  };
}

/**
 * 45 günlük demo verisi üretir. Dönen nesne doğrudan store.iceAktar'a verilebilir.
 * @param {{ bugun?: Date, gun?: number, tohum?: number, ad?: string }} secenek
 */
export function demoVeri({ bugun = new Date(), gun = 45, tohum = 20261130, ad = 'Deniz' } = {}) {
  const r = rastgele(tohum);
  const sec = (l) => l[Math.floor(r() * l.length)];
  const bas = gunKaydir(bugun, -(gun - 1));
  const basA = anahtarYap(bas);
  const bugunA = anahtarYap(bugun);
  const gunler = {};
  const tarti = [];
  const olcum = [];
  const kutlanan = {};
  const isaret = {};

  // Kilo: ilk iki hafta su ve glikojenle hızlı düşüş, sonra haftada ~0,85 kg (planın %0,75/hafta açığıyla uyumlu:
  // uyarlanabilir TDEE − alınan ≈ plan açığı, böylece günlük hedef alınan kaloriye yakın çıkar). 114 → ~106,7.
  const kiloGun = (n) => 114 - 2.1 * (1 - Math.exp(-n / 6)) - 0.12 * n;

  for (let n = 0; n < gun; n++) {
    const d = gunKaydir(bas, n);
    const a = anahtarYap(d);
    const bugunMu = a === bugunA;
    const hafta = d.getDay() === 0 || d.getDay() === 6;
    const ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] };
    for (const o of ['kahvalti', 'ogle', 'aksam', 'ara']) {
      if (bugunMu && (o === 'aksam' || o === 'ara')) continue; // bugün: akşam henüz yenmedi
      if (o === 'ara' && r() < 0.2) continue;
      if (o === 'kahvalti' && !hafta && r() < 0.08 && n !== gun - 2) continue; // arada bir atlanan kahvaltı (dün hep dolu: "dünküyü kopyala" denenebilsin)
      const saat = bugunMu ? { kahvalti: 8, ogle: 13 }[o] : null;
      // Yetişkin erkek porsiyonu: ana öğünlerde tabak biraz daha dolu
      const carpan = { kahvalti: 1, ogle: 1.25, aksam: 1.25, ara: 1 }[o];
      // Akşam yemeği günün kalanına göre seçilir (gerçek kullanıcı da Bugün ekranındaki kalan kaloriye ve tuza bakar):
      // en uygun iki kalıptan biri, böylece gün hedefe yakın kapanır (kalori ±%10, sodyum ~%90–120).
      let kalip = sec(KALIPLAR[o]);
      if (o === 'aksam') {
        const top = (l) => l.reduce((t, [id, pn, mik]) => { const x = kalem(id, pn, Math.round(mik * carpan * 2) / 2, () => 0); return x ? [t[0] + x.k, t[1] + x.s] : t; }, [0, 0]);
        const simdi = Object.values(ogun).flat().reduce((t, x) => [t[0] + x.k, t[1] + x.s], [0, 0]);
        const puan = (l) => { const [k, sd] = top(l); return Math.abs(simdi[0] + k + 150 - GUN_HEDEF.k) / GUN_HEDEF.k + Math.abs(simdi[1] + sd + 60 - GUN_HEDEF.s) / GUN_HEDEF.s; };
        const sirali = [...KALIPLAR.aksam].sort((x, y) => puan(x) - puan(y));
        kalip = sirali[r() < 0.6 ? 0 : 1];
      }
      for (const [id, pn, mik] of kalip) {
        const k = kalem(id, pn, Math.round(mik * carpan * 2) / 2, r, saat);
        if (k) ogun[o].push(k);
      }
    }
    // Hafta sonu bir tatlı ya da ilk haftalarda arada bir kola
    if (hafta && r() < 0.6) { const k = kalem('sutlac', 0, 1, r); if (k) ogun.ara.push(k); }
    if (n < 14 && r() < 0.25) { const k = kalem('kola', 0, 1, r); if (k) ogun.ogle.push(k); }

    const adim = Math.round((4200 + n * 95 + (r() - 0.5) * 2400) / 10) * 10;
    const su = bugunMu ? 1500 : Math.round((2000 + n * 18 + (r() - 0.3) * 900) / 250) * 250;
    const hareket = [];
    if (!bugunMu && (d.getDay() === 2 || d.getDay() === 6) && n > 3) {
      const dk = n < 20 ? 30 : 40;
      hareket.push({ id: 'h' + n, tip: 'yuruyus', ad: 'Yürüyüş (tempolu)', dk, kcal: Math.round(3.3 * kiloGun(n) * dk / 60) });
    }
    const cay = 2 + Math.floor(r() * 3);
    const seker = n < 14 ? Math.floor(r() * 3) : Math.floor(r() * 1.4);
    const ekmek = {};
    gunler[a] = {
      ogun, su, hareket, adim,
      sayac: { cay, seker, ...(Object.keys(ekmek).length ? { ekmek } : {}) },
      ...(bugunMu ? {} : { tamam: r() > 0.12 }),
    };
    kutlanan[a] = true;

    // Tartı: çoğu sabah; arada atlanır. Tuzlu akşamın ertesi günü küçük sıçrama.
    if (n === 0 || bugunMu || r() < 0.82) {
      const sicrama = n > 8 && r() < 0.08 ? 0.9 : 0;
      tarti.push({ t: a, kg: yuvarla(kiloGun(n) + (r() - 0.5) * 0.9 + sicrama) });
    }
  }
  tarti[0].kg = 114;

  // 3 ölçü günü: 1., 22. ve 43. gün
  const olcuGunleri = [0, 21, Math.min(42, gun - 1)];
  const olculer = [
    { boyun: 44.5, omuz: 132, gogus: 128, kol: 39.5, bel: 124, karin: 128, kalca: 126, uyluk: 72, baldir: 44 },
    { boyun: 43.8, omuz: 131, gogus: 126, kol: 39, bel: 121.5, karin: 125, kalca: 124.5, uyluk: 71, baldir: 43.5 },
    { boyun: 43, omuz: 130, gogus: 124.5, kol: 38.5, bel: 118.5, karin: 122, kalca: 123, uyluk: 70, baldir: 43 },
  ];
  olcuGunleri.forEach((n, i) => olcum.push({ t: anahtarYap(gunKaydir(bas, n)), ...olculer[i] }));

  // Sağlık: haftalık sabah tansiyonu (yüksek normalden normale), birkaç nabız ve uyku kaydı, bir tahlil, bir form testi.
  const tansiyon = [];
  const nabiz = [];
  const uyku = [];
  for (let n = 1; n < gun; n += 7) {
    const t = anahtarYap(gunKaydir(bas, n));
    const k = n / gun;
    tansiyon.push({ t, zaman: '08:15', buyuk: Math.round(142 - 14 * k + (r() - 0.5) * 4), kucuk: Math.round(92 - 9 * k + (r() - 0.5) * 3), nabiz: Math.round(84 - 8 * k) });
    nabiz.push({ t, deger: Math.round(82 - 9 * k + (r() - 0.5) * 3) });
    uyku.push({ t, yatis: '23:40', kalkis: '07:00', saat: 7.3, kalite: n % 3 === 0 ? 2 : 3 });
  }
  // Diyetisyen denetimi (uyku ve tartı kartı): son 14 gece her gün uyku. Sabit desen (r() çağrılmaz, diğer demo verisi
  // kaymaz); kalkış hep 07:00 (planUyku kalkış ortalaması aynı kalır), son üç gece 6 saatin altında değil (kısa uyku uyarısı yok).
  const UYKU_DESEN = [7.4, 6.3, 7.8, 7.1, 6.0, 8.0, 7.3];
  const gunlukBas = Math.max(1, gun - 14);
  for (let i = uyku.length - 1; i >= 0; i--) if (uyku[i].t >= anahtarYap(gunKaydir(bas, gunlukBas))) uyku.splice(i, 1);
  for (let n = gunlukBas; n < gun; n++) {
    const saat = UYKU_DESEN[n % UYKU_DESEN.length], dk = (7 * 60 - Math.round(saat * 60) + 24 * 60) % (24 * 60);
    uyku.push({ t: anahtarYap(gunKaydir(bas, n)), yatis: `${String(Math.floor(dk / 60)).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`, kalkis: '07:00', saat, kalite: saat < 7 ? 2 : 3 });
  }
  const tahlil = [{ t: basA, aclikSeker: 108, hba1c: 5.9, ldl: 152, hdl: 38, trigliserit: 210, alt: 46 }];
  const form = [
    { t: anahtarYap(gunKaydir(bas, 2)), oturKalk: 9, yuruyusDk: 13.5, kat: 2, beden: 48, kemer: 1 },
    { t: anahtarYap(gunKaydir(bas, 32)), oturKalk: 12, yuruyusDk: 12, kat: 3, beden: 46, kemer: 2 },
  ];

  // Ev antrenmanı: 11. günden itibaren haftada iki
  const antBas = anahtarYap(gunKaydir(bas, 10));
  const gecmis = [];
  for (let n = 10; n < gun - 1; n++) {
    const d = gunKaydir(bas, n);
    if (d.getDay() !== 1 && d.getDay() !== 4) continue;
    const hafta = Math.floor((n - 10) / 7) + 1;
    const tk = 8 + hafta;
    gecmis.push({ t: anahtarYap(d), hafta, sure: 22 + hafta, hareketler: [
      { id: 'otur-kalk', setler: [tk, tk] }, { id: 'duvar-sinav', setler: [tk, tk - 1] },
      { id: 'kalca-kopru', setler: [tk + 2, tk + 2] }, { id: 'duvar-plank', setler: [15 + hafta * 5, 15 + hafta * 5] },
    ] });
  }

  // Kazanılmış rozetler önceden işaretlenir (demo yüklenince kutlama penceresi açılmasın).
  const rozetTarih = (n) => anahtarYap(gunKaydir(bas, n));
  const rozetler = { 'ilk-tam-gun': rozetTarih(0), 'seri-7': rozetTarih(6), 'ilk-kg': rozetTarih(4), 'yuzde-5': rozetTarih(gun - 2), 'kg-5': rozetTarih(gun - 12),
    'bel-5': rozetTarih(42), 'antrenman-1': gecmis[0]?.t || rozetTarih(10), 'gun-30': rozetTarih(29),
    'denge-hafta': rozetTarih(13), 'protein-7': rozetTarih(20), 'adim-yuzbin': rozetTarih(24), 'seri-30': rozetTarih(29) };

  const kahvaltiSablon = KALIPLAR.kahvalti[0].map(([id, pn, mik]) => kalem(id, pn, mik, r)).filter(Boolean).map(({ id, ...x }) => x);

  // Giysi ölçülerim (Z6-F1): omuz genişliği ve kol boyu son ölçü gününde; dış bacak boş (ekranda "Ölç" görünsün)
  const giysiGun = anahtarYap(gunKaydir(bas, olcuGunleri.at(-1)));
  const giysiOlcu = { omuzGenisligi: [{ t: giysiGun, deger: 51 }], kolBoyu: [{ t: giysiGun, deger: 66 }] };

  return {
    v: 3,
    profil: {
      kurulum: true, ad, cinsiyet: 'e', yas: 35, boy: 181, kilo: tarti[tarti.length - 1].kg, hedefKilo: 88,
      aktivite: 1.375, hiz: 0.75, suHedef: null, uyarlanabilir: true, bardak: 250, deneyim: 'yok', saglik: {},
      baslangicKilo: 114, baslangicTarih: basA, kurulumZaman: bas.getTime() + 9 * 3600e3, mod: 'kayip', ekmekTur: 'tam-bugday-ekmek',
      neden: 'Merdiven çıkarken nefes nefese kalmamak',
    },
    gunler, tarti, olcum, giysiOlcu,
    ozel: [],
    favori: ['haslanmis-yumurta', 'mercimek-corbasi', 'tavuk-gogsu-izgara', 'coban-salata'].filter((x) => besinBul(x)?.id === x),
    son: ['haslanmis-yumurta', 'beyaz-peynir-light', 'domates', 'tam-bugday-ekmek', 'mercimek-corbasi', 'tavuk-sis', 'coban-salata'].filter((x) => besinBul(x)?.id === x),
    sonYedek: anahtarYap(gunKaydir(bugun, -2)),
    program: { aktif: true, baslangic: basA, isaret, kutlanan },
    oruc: { plan: 16, baslangic: null, gecmis: [] },
    gorulenKart: [],
    gorulenKartTarih: {},
    saglikVeri: { tansiyon, nabiz, uyku, tahlil, form },
    antrenman: { baslangic: antBas, gecmis },
    rozetler,
    sablonlar: kahvaltiSablon.length ? [{ id: 'demo-sablon', ad: 'Her zamanki kahvaltım', ogun: 'kahvalti', kalemler: kahvaltiSablon }] : [],
    tur: { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true },
    demo: true,
  };
}

// Tarayıcıda: 2 ilerleme fotoğrafı yer tutucusu (manken silueti, gerçek fotoğraf değil). foto.js ile IndexedDB'ye yazılır.
export async function demoFotolar(fotoKaydet, gunler) {
  const ciz = (genis, uzun, egim) => {
    const c = document.createElement('canvas');
    c.width = genis; c.height = uzun;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, uzun);
    g.addColorStop(0, '#2A3A6B'); g.addColorStop(1, '#16204A');
    x.fillStyle = g; x.fillRect(0, 0, genis, uzun);
    x.fillStyle = 'rgba(255,122,89,.85)';
    const o = genis / 240;
    x.beginPath(); x.arc(120 * o, 52 * o, 22 * o, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(120 * o, 160 * o, (58 + egim) * o, 86 * o, 0, 0, Math.PI * 2); x.fill();
    x.fillRect((92 - egim / 2) * o, 220 * o, 22 * o, 90 * o); x.fillRect((126 + egim / 2) * o, 220 * o, 22 * o, 90 * o);
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `${12 * o}px system-ui`; x.textAlign = 'center';
    x.fillText('Demo', 120 * o, 300 * o);
    return new Promise((coz) => c.toBlob(coz, 'image/jpeg', 0.8));
  };
  for (const [i, t] of gunler.entries()) {
    const egim = i === 0 ? 10 : 0;
    const buyuk = await ciz(480, 640, egim);
    const kucuk = await ciz(180, 240, egim);
    await fotoKaydet({ t, aci: 'on', buyuk, kucuk, w: 480, h: 640 });
  }
}

// "Boş" inceleme durumu: kurulumu yeni bitmiş, yalnızca ilk tartısı olan kullanıcı (ilk gün).
export function ilkGunVeri({ bugun = new Date(), ad = 'Deniz' } = {}) {
  const v = demoVeri({ bugun, gun: 1, ad });
  const a = anahtarYap(bugun);
  return {
    ...v,
    profil: { ...v.profil, kilo: 114, baslangicTarih: a },
    gunler: {}, tarti: [{ t: a, kg: 114 }], olcum: [], favori: [], son: [], sonYedek: null,
    program: { aktif: true, baslangic: a, isaret: {}, kutlanan: {} },
    saglikVeri: {}, antrenman: { baslangic: null, gecmis: [] }, rozetler: {}, sablonlar: [],
  };
}
