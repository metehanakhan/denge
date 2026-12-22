// Yönetme komutlarını denemek için dolu bir yapay kullanım: kendi yemeği, tarifi, planı, haftalık menüsü, kontrolleri olan
// demo. Testler (node) ve ekran denemesi (tarayıcı, js/ modülleriyle) aynı işlevi kullanır; kimsenin gerçek verisi değildir.
export function zenginKur({ store, S, P, E, T, B, G }) {
  const bg = S.anahtar(); const dun = S.gunEkle(bg, -1); const K = (id, ad, g, k, ek = {}) => ({ id, fid: null, ad, g, por: 'porsiyon', mik: 1, k, p: 5, c: 10, f: 3, l: 1, s: 90, ...ek });
  store.guncelle((d) => {
    d.ozel = [{ id: 'ozel-1', ad: 'Ev granolası', kat: null, k: 420, p: 10, c: 60, f: 14, l: 7, s: 50, por: [['1 porsiyon', 50]] }, { id: 'ozel-2', ad: 'Anne köftesi', kat: null, k: 250, p: 18, c: 6, f: 17, l: 1, s: 400, por: [['1 porsiyon', 120]] }];
    const g = S.gun(bg);
    g.ogun = { kahvalti: [K('y1', 'Haşlanmış yumurta', 150, 232, { fid: 'haslanmis-yumurta', mik: 3, por: 'adet (orta)' })], ogle: [K('p1', 'Pirinç pilavı', 180, 263, { fid: 'pirinc-pilavi' }), K('yo', 'Yoğurt', 200, 120, { por: 'kase' }), K('el', 'Elma', 180, 94, { fid: 'elma', por: 'adet (orta)' }), K('ay', 'Ayran', 200, 70, { fid: 'ayran', por: 'su bardağı' })], aksam: [K('ma', 'Mercimek çorbası', 250, 175, { fid: 'mercimek-corbasi', por: 'kase' })], ara: [K('ck', 'Sütlü çikolata', 30, 160)] };
    g.hareket = [{ id: 'h1', tip: 'yuruyus', ad: 'Yürüyüş (tempolu)', dk: 40, kcal: 200 }]; g.adim = 5000; g.adimHc = 7200; g.sayac = { ekmek: { 'tam-bugday-ekmek': 2 }, seker: 3, cay: 2 }; g.disarida = true;
    d.favori = ['haslanmis-yumurta', 'menemen', 'yulaf-lapasi', 'yogurt-light'];
    d.olcum = [...(d.olcum || []).filter((o) => o.t !== dun), { t: dun, bel: 100, kalca: 110 }].sort((a, b) => (a.t < b.t ? -1 : 1));
    d.giysiOlcu = { kolBoyu: [{ t: dun, deger: 65 }], omuzGenisligi: [{ t: dun, deger: 50 }] };
    d.mebra = { ...(d.mebra || {}), kontrol: { b12: { t: '2026-11-10' }, lipid: { t: '2026-10-02' } } };
    d.oruc = { ...(d.oruc || {}), plan: 16, gecmis: d.oruc?.gecmis || [], baslangic: Date.now() - 5 * 36e5 };
    d.egerPlanlari = [{ id: 'e1', eger: 'gece acıkırsam', o: 'yoğurt yiyeceğim', gunler: [], saat: '', neden: '' }];
    d.beden = { ...(d.beden || {}), ozel: [{ ...structuredClone(B.TABLOLAR.find((x) => x.tur === 'ust' && x.cins === 'e')), id: 'oz1', marka: 'Deneme Marka', ozel: true }] };
    d.profil.hizYavasla = { tarih: S.gunEkle(bg, -3), once: 1, yeni: 0.75, yuzde: 1.2, kg: 1.3, kapandi: true }; d.profil.hiz = 0.75;
  });
  T.tarifKaydet({ id: 't1', ad: 'Fasulye yemeğim', porsiyon: 4, malzemeler: [{ fid: 'kuru-fasulye', g: 500 }], yag: { zeytinyagi: 2 }, pismisG: 1200 });
  store.guncelle((d) => { G.referansEkle(d, { ad: 'Mavi gömlek', tur: 'ust', degerler: { gogus: 56, boy: 74 } }, 'r1'); });
  P.planKaydet(P.planOlustur(store.get().profil, {}));
  store.guncelle((d) => {
    d.plan.klinik = [{ ad: 'LDL kolesterol', deger: 130, birim: 'mg/dL' }, { ad: 'HbA1c', deger: 5.6, birim: '%' }];
    const y = d.plan.akis.find((x) => x.tur === 'hareket'); (d.plan.gunluk ??= {})[bg] = y ? { [y.id]: true } : {};
  });
  E.eylemUygula({ tur: 'yonet', is: 'haftalikDoldur' }, { id: 'zengin' }); E.geriBellegiBosalt?.();
}

// "Zaten böyle" ya da "yok" diyecek işler için karşıt başlangıç durumu (d: kayıt, t: bugün)
const KAPLA = (f, l) => Object.fromEntries(l.map((n) => [n, f]));
const TAKAS = "d.gunler[t].ogun.ogle = [{ id: 'pk', fid: 'pilav', ad: 'Pirinç pilavı', g: 200, por: 'porsiyon', mik: 1, k: 300, p: 5, c: 50, f: 8, l: 1, s: 400 }, { id: 'kz', fid: 'patates-kizartmasi', ad: 'Patates kızartması', g: 150, por: 'porsiyon', mik: 1, k: 470, p: 5, c: 60, f: 22, l: 5, s: 300 }];";
export const ONKOSUL = {
  ...KAPLA(TAKAS, [17, 18]), 21: 'delete d.gunler[t].disarida;', 26: "d.favori = ['elma'];", 34: 'd.gunler[t].tamam = true;', 42: 'd.profil.suHedef = 2000;', 46: "d.profil.ekmekTur = 'beyaz-ekmek';", 84: "d.profil.ad = 'Ada';", 91: 'd.profil.aktivite = 1.2;', 85: "d.profil.cinsiyet = 'e';", 92: 'd.profil.uyarlanabilir = false;',
  96: 'd.profil.saglik = { ...(d.profil.saglik || {}), bobrek: true };', 97: 'd.profil.proteinKademe = true; d.profil.proteinTam = false; d.profil.deneyim = "yok"; if (d.profil.saglik) delete d.profil.saglik.bobrek; d.profil.baslangicTarih = t;', 104: "d.profil.mod = 'mola'; d.profil.modBaslangic = t; d.profil.modBitis = t;", 105: "d.profil.mod = 'bakim'; d.profil.modBaslangic = '2026-06-01'; d.profil.bakimKilo = d.profil.kilo - 3;", 106: "d.profil.ramazan = { ...(d.profil.ramazan || {}), acik: false };", 109: 'd.oruc.baslangic = null;',
  113: "d.program.aktif = true;", 115: "for (let i = 1; i < 4; i++) { const x = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); if (d.gunler[x]) d.gunler[x].ogun = { kahvalti: [], ogle: [], aksam: [], ara: [] }; }", 127: 'd.plan.alisveris[0].ogeler[0].alindi = true;', ...KAPLA("d.plan.yogunMod = { acik: true, onayTarihi: t, bitis: '2099-01-01', sinirKcal: 1500, kontrol: {}, sikayet: null };", [130, 131]), 128: 'd.plan.hatirlatma = Object.fromEntries(d.plan.akis.map((x) => [x.id, true]));',
  146: "d.hatirlatma = { ...(d.hatirlatma || {}), su: { acik: true, bas: '10:00', bit: '20:00', aralik: 2 } };", 147: "d.hatirlatma = { ...(d.hatirlatma || {}), aksam: { acik: true, saat: '21:30' } };", 150: "d.ayarlar = { ...(d.ayarlar || {}), tema: 'koyu' }; d.tema = 'koyu';", 153: 'd.widget = { kiloGoster: true };', 156: "d.beden = { ...(d.beden || {}), bul: { kalip: 'normal', tarih: t } };", 107: "d.profil.ramazan = { ...(d.profil.ramazan || {}), acik: true, bas: '2027-02-10', bit: '2027-03-11', iftar: '18:40', sahur: '06:00' };", 180: "d.profil.ortak = { acik: true, ad: 'Deniz' };",
};
