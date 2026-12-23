// Saati bağlı uydurma veri: çekim ve tarama araçları sayfanın içinde çalıştırır (kişinin değeri değildir)
/** Saati bağlı gibi doldurur: 7 saatlik evreli geceler, gün gün nabız, oksijen, mesafe… (uydurma) */
export const SAAT_VERI = `const { store, anahtar, gunEkle } = await import('/js/store.js'); store.guncelle((s) => {
  const b = anahtar(), d = (l) => l.map((x, i) => [gunEkle(b, i - l.length + 1), x]), k = { kaynak: 'hc', kaynakAd: 'Huawei Health' };
  const ev = [['h20 d50 h40 r15 h45 d35 h40 r30 h35 u5 h30 r35 h20', '23:50'], ['h15 d60 h50 r20 h30 d40 u10 h45 r25 h50 r40 h15', '23:20'], ['h25 d35 h30 u8 h40 d25 h50 r25 h40 r20', '00:40'], ['h10 d65 h45 r20 h40 d45 h35 r35 h40 r45 h20', '23:05'], ['h20 d45 h50 r15 u12 h45 d30 h40 r30 h40 r25', '23:55'], ['h15 d55 h45 r25 h50 d30 h45 r40 u6 h40 r30 h25', '23:30'], ['h20 d55 h45 r20 h40 d40 u8 h45 r35 h40 r40 h20', '23:15']];
  const dk = (x) => { const [a, c] = x.split(':'); return a * 60 + +c; }, sa = (n) => String(Math.floor((n % 1440) / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  const g = d(ev).map(([t, [c, y]]) => { const e = { d: 0, r: 0, h: 0, u: 0 }; let n = 0; for (const p of c.split(' ')) { e[p[0]] += +p.slice(1); n += +p.slice(1); } const u = n - e.u; return { t, yatis: y, kalkis: sa(dk(y) + n), saat: Math.round((u / 60) * 100) / 100, derin: Math.round((e.d / u) * 100), rem: Math.round((e.r / u) * 100), evre: { ...e, c }, ...k }; });
  s.saglikVeri.uyku = [...s.saglikVeri.uyku.filter((x) => x.t < g[0].t), ...g];
  s.saglikVeri.nabiz = d([68, 67, 69, 66, 66, 65, 67, 64, 66, 65, 64, 63, 65, 64]).map(([t, deger]) => ({ t, deger, ...k }));
  s.hcGunluk = { kalp: d([[58, 131, 78], [56, 118, 74], [60, 142, 81], [55, 124, 75], [57, 109, 73], [54, 138, 77], [56, 121, 74]]).map(([t, [min, max, ort]]) => ({ t, min, max, ort })), mesafe: d([4200, 5100, 3600, 6400, 4800, 7200, 3900]).map(([t, deger]) => ({ t, deger })), aktifKalori: d([260, 310, 220, 390, 290, 440, 210]).map(([t, deger]) => ({ t, deger })), kat: d([4, 6, 3, 9, 5, 11, 4]).map(([t, deger]) => ({ t, deger })), kaynak: { kalp: 'Huawei Health', mesafe: 'Huawei Health', aktifKalori: 'Huawei Health', kat: 'Huawei Health' } };
  s.hcGosterge = { spo2: d([96.4, 97, 95.8, 96.6, 97.2, 96.1, 96.8]).map(([t, deger]) => ({ t, deger })), hrv: d([38, 42, 35, 44, 40, 47, 43]).map(([t, deger]) => ({ t, deger })) };
  const h = gunEkle(b, -1); if (s.gunler[h]) s.gunler[h].hareket = [{ id: 'hc-a', tip: 'yuruyus', ad: 'Yürüyüş (tempolu)', dk: 42, kcal: 190, ...k }];
  s.saatKur = { marka: 'huawei', dosya: { tur: 'huawei', t: b }, nasil: { huawei: true } };
}); await new Promise((r) => setTimeout(r, 60));`;
