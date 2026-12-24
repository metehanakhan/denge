// Ölçü rehberinin saf içeriği: adım cümleleri ve kliplerin yolu. Tarayıcıya bağlı değil (testler).

export const SAHIP = { boyun: 'Boynun', omuz: 'Omuzların', gogus: 'Göğsün', kol: 'Kolun', onkol: 'Ön kolun', bilek: 'Bileğin', bel: 'Belin', karin: 'Karnın', kalca: 'Kalçan', uyluk: 'Uyluğun', baldir: 'Baldırın', pantolonBel: 'Pantolon belin', icBacak: 'İç bacağın' };

// Her adımda tek büyük cümle ve tek küçük cümle; hata adımı neyin yanlış olduğunu ve nasıl düzeleceğini söyler.
// Kadında ayrı olan adımlar k altında. Ölçü yerleri content.js BOLGELER ile aynıdır.
export const OGREN = {
  boyun: {
    bul: ['Âdem elmasının hemen altını bul.', 'Başın dik olsun, karşıya bak.'],
    sar: ['Mezurayı boynuna dola.', 'Önde biraz aşağı inebilir. Omuzlarını kaldırma.'],
    oku: ['Uçların buluştuğu sayıyı oku.', 'Mezura tene değsin ama boynunu sıkmasın.'],
    hata: ['Mezura omuzlara kaymış.', 'Burada ölçü büyük çıkar. Âdem elmasının hemen altına kaldır.'],
    k: { bul: ['Boynunun en ince yerini bul.', 'Başın dik olsun, karşıya bak.'], hata: ['Mezura omuzlara kaymış.', 'Burada ölçü büyük çıkar. Boynunun en ince yerine kaldır.'] },
  },
  omuz: {
    bul: ['Omuzlarının en geniş yerini bul.', 'Kolların yanda, omuzların gevşek dursun.'],
    sar: ['Mezurayı iki kolunun üstünden dola.', 'Sırtta da aynı yükseklikte olsun. Yanında biri varsa o tutsun.'],
    oku: ['Omuzlarını düşür, sayıyı oku.', 'Mezura kollarını sıkmasın.'],
    hata: ['Mezura sırtta aşağı kaymış.', 'Eğik mezura ölçüyü bozar. Arkayı aynadan bakıp düzelt.'],
  },
  gogus: {
    bul: ['Meme ucu hizanı bul.', 'Kolların yanda, nefesin normal olsun.'],
    sar: ['Mezurayı kollarının altından sırtına dola.', 'Sırtta kürek kemiklerinin altından geçsin.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Göğsünü şişirme.'],
    hata: ['Mezura sırtta yukarı kaymış.', 'Eğik mezura ölçüyü bozar. Arkayı aynadan bakıp indir.'],
    k: { bul: ['Göğsünün en dolgun yerini bul.', 'Dolgusuz bir sutyenle, kolların yanda dur.'] },
  },
  kol: {
    bul: ['Omzunla dirseğinin tam ortasını bul.', 'Kolun yanda, gevşek dursun.'],
    sar: ['Mezurayı koluna dola.', 'Pazunu sıkma, mezura yere paralel kalsın.'],
    oku: ['Kolun gevşekken sayıyı oku.', 'Her seferinde aynı kolu ölç.'],
    hata: ['Mezura kolda eğik duruyor.', 'Eğik mezura ölçüyü büyütür. Yere paralel çevir.'],
  },
  onkol: {
    bul: ['Dirseğinin üç parmak altını bul.', 'Ön kolunun en kalın yeri burası.'],
    sar: ['Mezurayı ön koluna dola.', 'Kolun düz, avucun öne baksın.'],
    oku: ['Yumruğunu sıkmadan sayıyı oku.', 'Her seferinde aynı kolu ölç.'],
    hata: ['Mezura bileğe doğru kaymış.', 'Orası ince, ölçü küçük çıkar. Dirseğine yaklaştır.'],
  },
  bilek: {
    bul: ['Bilek kemiğinin el tarafını bul.', 'Dıştaki çıkıntının hemen altı.'],
    sar: ['Mezurayı bileğine dola.', 'Elin gevşek, bileğin düz olsun.'],
    oku: ['Sıkmadan sayıyı oku.', 'Bileğin değişmez, bir kez ölçmen yeter.'],
    hata: ['Mezura kola doğru kaymış.', 'Orası daha kalın. Çıkıntının el tarafına indir.'],
  },
  bel: {
    bul: ['Son kaburganla kalça kemiğinin ortasını bul.', 'Çoğu kişide göbeğin iki üç parmak üstüdür.'],
    sar: ['Mezurayı beline dola.', 'Arkada da aynı yükseklikte olsun, aynadan bak.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Karnını içeri çekme.'],
    hata: ['Mezura arkada aşağı kaymış.', 'Önden düz görünse de eğik. Aynadan bakıp kaldır.'],
  },
  karin: {
    bul: ['Göbek deliğini bul.', 'Mezura tam üstünden geçecek.'],
    sar: ['Mezurayı göbek hizandan dola.', 'Yere paralel olsun, arkada aşağı kaymasın.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Karnını içeri çekme, sıkma.'],
    hata: ['Mezura arkada aşağı kaymış.', 'Önden düz görünse de eğik. Aynadan bakıp kaldır.'],
  },
  kalca: {
    bul: ['Kalçanın en çıkıntılı yerini bul.', 'Ayaklarını bitiştir, aynada yandan bak.'],
    sar: ['Mezurayı o hizadan dola.', 'Önde de arkada da yere paralel olsun.'],
    oku: ['Sıkmadan sayıyı oku.', 'İnce bir taytın üstünden de ölçebilirsin.'],
    hata: ['Mezura kalça kemiğinde kalmış.', 'Burada ölçü küçük çıkar. En çıkıntılı yere indir.'],
  },
  uyluk: {
    bul: ['Kasığının iki parmak altını bul.', 'Uyluğunun en kalın yeri burası.'],
    sar: ['Mezurayı uyluğuna dola.', 'Ağırlığın iki bacağında eşit olsun.'],
    oku: ['Bacağını sıkmadan sayıyı oku.', 'Her seferinde aynı bacağı ölç.'],
    hata: ['Mezura dize doğru kaymış.', 'Orası ince, ölçü küçük çıkar. Kasığına yaklaştır.'],
  },
  baldir: {
    bul: ['Baldırının en kalın yerini bul.', 'Dizinle ayak bileğinin arasında.'],
    sar: ['Mezurayı baldırına dola.', 'Ayakta dur, ağırlığın iki bacağında olsun.'],
    oku: ['Sıkmadan sayıyı oku.', 'Her seferinde aynı bacağı ölç.'],
    hata: ['Mezura dizin dibinde kalmış.', 'Orası ince, ölçü küçük çıkar. En kalın yere indir.'],
  },
  // Giyim ölçüleri: pantolon bedeni (W) ve boyu (L)
  pantolonBel: {
    bul: ['Kemerinin oturduğu yeri bul.', 'En sık giydiğin pantolonla, karnın serbest dur.'],
    sar: ['Mezurayı kemer hizandan dola.', 'Önde hafif aşağı inebilir.'],
    oku: ['Nefesini ver, sayıyı oku.', 'Mezuranın altına bir parmak sığsın.'],
    hata: ['Mezura doğal belde kalmış.', 'Orası daha ince. Kemerinin oturduğu yere indir.'],
  },
  icBacak: {
    bul: ['Bacak arana bir kitap yasla.', 'Çıplak ayakla, sırtın duvarda dur.'],
    sar: ['Mezurayı kitabın üstünden yere indir.', 'Dümdüz insin. Yanında biri varsa o tutsun.'],
    oku: ['Yere değdiği sayıyı oku.', 'Eğilme, eğilince ölçü kısalır.'],
    hata: ['Ayakkabı ölçüyü şaşırtır.', 'Ayakkabını çıkar, kitabı en yukarı yasla.'],
  },
};
export const ADIMLAR = [['bul', 'Bul'], ['sar', 'Sar'], ['oku', 'Oku']];
export function ogrenMetni(r, cins = 'e') {
  const { k, ...o } = OGREN[r.id];
  return cins === 'k' ? { ...o, ...k } : o;
}

// ---------- Rehber klipleri (24 Aralık; tools/giyim/rehber.py): yeni kadın ve erkek model mavi sahnede sağa sola döner.
// Her adımın kendi klibi: bul, sar, oku, hata. Zemin iki temada da aynı mavi.
export const rehberYolu = (cins, id, adim, uz) => `./medya/rehber/${cins}-${id}-${adim}.${uz}`;
