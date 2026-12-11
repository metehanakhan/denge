// 119/mebran-plan: yapay "Planım" (s.plan) örneği. Gerçek kişi, ölçü ya da tahlil değeri YOKTUR; örnek kişi js/demo.js'teki
// yapay "Deniz" profiline (114 kg'dan başlayan yapay tartı) uyacak biçimde uydurulmuştur. Biçim Planım sözleşmesidir
// (surum 1): hedefler, saatlik akış, antrenman, takviyeler, öğün havuzu, kurallar, alışveriş, aşamalar, takip, klinik, günlük.
export function ornekPlan({ gunluk = {} } = {}) {
  const m = (metin, gram) => ({ metin, ...(gram ? { gram } : {}) });
  return {
    surum: 1, kaynak: 'deneme', ad: 'Deniz için yaşam ve beslenme planı',
    hedefler: { kcal: [1800, 1950], protein: [130, 150], yag: [55, 65], karb: [150, 180], lif: [28, 35], suL: [2.5, 3], pencere: { bas: '10:00', bit: '18:00' } },
    akis: [
      { id: 'a1', saat: '07:00', baslik: 'Uyanış ve su', tur: 'su', aciklama: 'Bir büyük bardak oda sıcaklığında su.' },
      { id: 'a2', saat: '07:15', bitis: '07:40', baslik: 'Sabah yürüyüşü', tur: 'hareket', aciklama: 'Rahat tempoda 20 dakika yürüyüş.' },
      { id: 'a3', saat: '07:45', baslik: 'B12', tur: 'takviye', aciklama: 'Doktorunun önerdiği B12.' },
      { id: 'a4', saat: '08:30', baslik: 'Şekersiz kahve', tur: 'icecek', aciklama: 'Bir fincan şekersiz kahve ve bir bardak su.' },
      { id: 'a5', saat: '10:00', bitis: '10:30', baslik: '1. ana öğün', tur: 'ogun', aciklama: 'Havuzdan bir seçenek; önce sebze, sonra protein.', ogunGrubu: 'ana1' },
      { id: 'a6', saat: '12:30', baslik: 'Su molası', tur: 'su', aciklama: 'İki bardak su.' },
      { id: 'a7', saat: '14:30', baslik: 'Ara öğün', tur: 'ogun', aciklama: 'Proteinli küçük bir ara öğün.', ogunGrubu: 'ara' },
      { id: 'a8', saat: '16:00', bitis: '16:45', baslik: 'Antrenman', tur: 'hareket', aciklama: 'Günün antrenmanı.' },
      { id: 'a9', saat: '17:15', bitis: '17:45', baslik: '2. ana öğün', tur: 'ogun', aciklama: 'Havuzdan bir seçenek ve omega-3.', ogunGrubu: 'ana2' },
      { id: 'a10', saat: '18:00', baslik: 'Mutfak kapanışı', tur: 'oruc', aciklama: 'Ertesi sabaha kadar su ve şekersiz bitki çayı.' },
      { id: 'a11', saat: '19:30', bitis: '19:50', baslik: 'Akşam yürüyüşü', tur: 'hareket', aciklama: 'Yavaş tempoda kısa yürüyüş.' },
      { id: 'a12', saat: '22:30', baslik: 'Ekran kapanışı', tur: 'diger', aciklama: 'Telefon ve televizyon kapanır.' },
      { id: 'a13', saat: '23:00', baslik: 'Uyku', tur: 'uyku', aciklama: 'Yedi saatten fazla uyku.' },
    ],
    antrenman: {
      pzt: { baslik: 'Tüm vücut direnç', tur: 'direnc', dakika: 45 }, sal: { baslik: 'Tempolu yürüyüş', tur: 'kardiyo', dakika: 45 },
      car: { baslik: 'Tüm vücut direnç', tur: 'direnc', dakika: 45 }, per: { baslik: 'Tempolu yürüyüş', tur: 'kardiyo', dakika: 45 },
      cum: { baslik: 'Tüm vücut direnç', tur: 'direnc', dakika: 45 }, cmt: { baslik: 'Bisiklet', tur: 'kardiyo', dakika: 50 },
      paz: { baslik: 'Aktif dinlenme', tur: 'dinlenme', dakika: 30 },
    },
    takviyeler: [
      { id: 't1', ad: 'B12 (metilkobalamin)', doz: '1 tablet', saatler: ['07:45'], not: 'Doktorunun önerisiyle; dil altında eritilir.' },
      { id: 't2', ad: 'Omega-3', doz: '1 kapsül', saatler: ['17:15'], not: 'Yemekle birlikte.' },
    ],
    ogunHavuzu: {
      ana1: [
        { id: 'o1', ad: 'Sebzeli omlet ve tam buğday ekmeği', malzemeler: [m('3 yumurta'), m('Ispanak ve domates', 150), m('Tam buğday ekmeği', 50)], makro: { kcal: 560, p: 38, k: 40, y: 26 } },
        { id: 'o2', ad: 'Yulaf, yoğurt ve ceviz', malzemeler: [m('Yulaf', 60), m('Süzme yoğurt', 200), m('Ceviz', 15)], makro: { kcal: 520, p: 32, k: 55, y: 18 } },
        { id: 'o3', ad: 'Lor peynirli menemen', malzemeler: [m('2 yumurta'), m('Lor peyniri', 100), m('Biber ve domates', 200)], makro: { kcal: 480, p: 40, k: 22, y: 24 } },
        { id: 'o4', ad: 'Tavuklu salata ve bulgur', malzemeler: [m('Tavuk göğsü', 150), m('Bulgur pilavı', 120), m('Yeşillik', 150)], makro: { kcal: 600, p: 45, k: 55, y: 18 } },
      ],
      ara: [
        { id: 'r1', ad: 'Yoğurt ve tarçınlı elma', malzemeler: [m('Yoğurt', 200), m('Elma', 120)], makro: { kcal: 220, p: 15, k: 25, y: 6 } },
        { id: 'r2', ad: 'Kefir ve badem', malzemeler: [m('Kefir', 250), m('Badem', 15)], makro: { kcal: 240, p: 14, k: 14, y: 14 } },
        { id: 'r3', ad: 'Haşlanmış yumurta ve salatalık', malzemeler: [m('2 yumurta'), m('Salatalık', 150)], makro: { kcal: 170, p: 13, k: 5, y: 11 } },
      ],
      ana2: [
        { id: 'k1', ad: 'Izgara tavuk, salata ve bulgur', malzemeler: [m('Tavuk göğsü', 200), m('Bulgur pilavı', 150), m('Mevsim salata', 200)], makro: { kcal: 720, p: 58, k: 62, y: 22 } },
        { id: 'k2', ad: 'Fırında somon ve sebze', malzemeler: [m('Somon', 180), m('Fırın sebze', 250)], makro: { kcal: 690, p: 46, k: 28, y: 40 } },
        { id: 'k3', ad: 'Kuru fasulye, yoğurt ve salata', malzemeler: [m('Kuru fasulye yemeği', 300), m('Yoğurt', 150), m('Salata', 150)], makro: { kcal: 650, p: 36, k: 88, y: 16 } },
        { id: 'k4', ad: 'Köfte, közlenmiş sebze ve ayran', malzemeler: [m('Izgara köfte', 180), m('Közlenmiş sebze', 200), m('Ayran', 250)], makro: { kcal: 740, p: 52, k: 34, y: 40 } },
      ],
    },
    kurallar: [
      'Ana öğünlerde önce sebze, sonra protein, en son karbonhidrat.',
      'Eklenen yağ günde en çok iki yemek kaşığı zeytinyağı.',
      'Şekerli içecek yerine su, ayran ya da şekersiz çay.',
    ],
    uzakDur: ['Şekerli içecekler', 'Paketli atıştırmalıklar', 'Meyve suyu'],
    alisveris: [
      { grup: 'Protein', ogeler: [{ id: 's1', metin: 'Yumurta (30 adet)', alindi: true }, { id: 's2', metin: 'Tavuk göğsü (1 kg)', alindi: false }, { id: 's3', metin: 'Süzme yoğurt (1 kg)', alindi: false }, { id: 's4', metin: 'Lor peyniri', alindi: true }] },
      { grup: 'Sebze ve meyve', ogeler: [{ id: 's5', metin: 'Ispanak', alindi: false }, { id: 's6', metin: 'Domates', alindi: true }, { id: 's7', metin: 'Salatalık', alindi: false }, { id: 's8', metin: 'Elma', alindi: true }] },
      { grup: 'Tahıl ve baklagil', ogeler: [{ id: 's9', metin: 'Yulaf', alindi: false }, { id: 's10', metin: 'Bulgur', alindi: true }, { id: 's11', metin: 'Kuru fasulye', alindi: false }] },
    ],
    asamalar: [
      { ad: 'Başlangıç', hedefKg: 114, hafta: [0, 0], eylem: 'Ölçüler alındı, rutin başladı.' },
      { ad: '1. aşama: alışma', hedefKg: 108, hafta: [5, 7], eylem: 'Açlık dengelenir, rutin oturur.' },
      { ad: '2. aşama: istikrar', hedefKg: 102, hafta: [12, 14], eylem: 'Ara tahlil ve ölçü kontrolü.' },
      { ad: '3. aşama: ilerleme', hedefKg: 95, hafta: [20, 24], eylem: 'Kalori ihtiyacı yeniden hesaplanır.' },
      { ad: 'Hedef', hedefKg: 88, hafta: [30, 36], eylem: 'Bakım kalorisine geçiş.' },
    ],
    takip: { tartiGun: 'cum', tartiSaat: '07:05', mezuraHaftada: 2, mezuraGun: 'cum', mezuraBolgeler: ['bel', 'kalca', 'gogus'], sapma: 'Plan dışı bir öğünde aç kalma; sonraki öğünü planına göre ye ve 15 dakika yürü.' },
    klinik: [
      { ad: 'HDL', deger: 38, birim: 'mg/dL', tarih: '2026-11-20', not: '' },
      { ad: 'Açlık glukozu', deger: 98, birim: 'mg/dL', tarih: '2026-11-20', not: '' },
      { ad: 'Açlık insülini', deger: 14, birim: 'µIU/mL', tarih: '2026-11-20', not: '' },
      { ad: 'B12', deger: 210, birim: 'pg/mL', tarih: '2026-11-20', not: '' },
      { ad: 'Ferritin', deger: 60, birim: 'ng/mL', tarih: '2026-11-20', not: '' },
      { ad: 'HbA1c', deger: 5.6, birim: '%', tarih: '2026-11-20', not: '' },
    ],
    gunluk,
  };
}
