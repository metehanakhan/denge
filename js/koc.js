// Koçluk katmanı (KOORDINASYON §13): "neden yedim?" ve açlık ölçeği, haftalık içgörü, eğer–o zaman planları,
// gerçekçi beklenti (hedef tarihi aralığı) ve plato yardımcısı. Saf hesaplar burada; ekranlar görünümlerde.
import { store, anahtar, gunEkle, gunFarki, gunOku, gun, uid, tarihten } from './store.js';
import { trend, uyarlanabilirTdee, plan, hallYolu, KCAL_KG, kayitModu } from './calc.js';

export const NEDENLER = [
  { id: 'aclik', ad: 'Açlık', oneri: 'Gerçekten acıkıyorsan öğünlerine protein ve lif ekle; ara öğünü önceden planla.' },
  { id: 'stres', ad: 'Stres', oneri: 'Stresli anlar için bir eğer–o zaman planı yaz: "Eğer gerilirsem 5 dakika yürür, sonra karar veririm."' },
  { id: 'sikilma', ad: 'Sıkılma', oneri: 'Sıkıldığında 10 dakikalık yürüyüş, bir bardak çay ya da birini aramak çoğu zaman isteği geçirir.' },
  { id: 'sosyal', ad: 'Sosyal', oneri: 'Davet ve ofis ikramları için önceden plan yap: "Eğer pasta gelirse yarım dilim alırım."' },
  { id: 'aliskanlik', ad: 'Alışkanlık', oneri: 'Alışkanlık atıştırmalıkları için ortamı değiştir: kuruyemişi göz önünden kaldır, yerine meyve koy.' },
];
export const nedenAd = (id) => NEDENLER.find((n) => n.id === id)?.ad || id;
export const ICGORU_GUN = 7;
// Açlık 1–10; bu değer ve üstü "çok acıktın" (içgörü, uyarı ve kaydırıcının "Çok aç" adı; Denetim 8 K3 / C17)
export const ACLIK_YUKSEK = 8;

const DILIMLER = [
  { id: 'sabah', ad: 'öğleden önce', bas: 0, bit: 12 },
  { id: 'oglen', ad: 'öğleden sonra', bas: 12, bit: 17 },
  { id: 'aksam', ad: '17:00–21:00 arası', bas: 17, bit: 21 },
  { id: 'gece', ad: '21:00 sonrası', bas: 21, bit: 24 },
];

// ---------- Neden yedim? ----------
// Bugün eklenen, henüz etiketlenmemiş en son ara öğün kalemi
export function nedenBekleyen(tarih = anahtar()) {
  if (tarih !== anahtar()) return null;
  const l = gunOku(tarih)?.ogun?.ara || [];
  for (let i = l.length - 1; i >= 0; i--) {
    const k = l[i];
    if (k.neden || k.nedenGec) continue;
    return k;
  }
  return null;
}
export function nedenKaydet(tarih, ogun, id, deger) {
  store.guncelle(() => {
    const k = gun(tarih).ogun[ogun].find((x) => x.id === id);
    if (!k) return;
    Object.assign(k, deger);
    if (k.saat == null && tarih === anahtar()) k.saat = new Date().getHours();
  });
}

// Uygulamanın kaç gündür kullanıldığı (ilk öğün ya da tartı kaydından)
export function veriGunu(a = anahtar(), s = store.get()) {
  const ilk = [Object.keys(s.gunler || {}).filter((x) => Object.values(s.gunler[x]?.ogun || {}).some((l) => l.length)).sort()[0], s.tarti[0]?.t].filter(Boolean).sort()[0];
  return ilk ? gunFarki(ilk, a) + 1 : 0;
}

// Haftalık içgörü: en az 7 günlük veriyle görünür, öncesinde null.
export function haftalikIcgoru(a = anahtar()) {
  // Diyetisyen denetimi P1-1: hamilelik ve emzirmede ara öğün gereklidir; "Neden yedin?" ve "plan yaz" daveti yapılmaz
  if (kayitModu(store.get().profil)) return null;
  if (veriGunu(a) < ICGORU_GUN) return null;
  const kalemler = [];
  for (let i = 0; i < 7; i++) {
    const t = gunEkle(a, -i);
    for (const k of gunOku(t)?.ogun?.ara || []) kalemler.push(k);
  }
  const kcal = kalemler.reduce((x, k) => x + (k.k || 0), 0);
  const etiketli = kalemler.filter((k) => k.neden);
  const say = {};
  for (const k of etiketli) say[k.neden] = (say[k.neden] || 0) + 1;
  const enSik = Object.entries(say).sort((x, y) => y[1] - x[1])[0];
  const dilimK = {};
  for (const k of kalemler.filter((x) => x.saat != null)) {
    const d = DILIMLER.find((x) => k.saat >= x.bas && k.saat < x.bit);
    dilimK[d.id] = (dilimK[d.id] || 0) + (k.k || 0);
  }
  const enDilim = Object.entries(dilimK).sort((x, y) => y[1] - x[1])[0];
  const aclikYuksek = kalemler.filter((k) => k.aclik >= ACLIK_YUKSEK).length;
  const cumleler = [];
  if (!kalemler.length) cumleler.push('Bu hafta ara öğün yazmadın. Ara öğün yemiyorsan sorun yok; yediysen yazmayı unutma.');
  else {
    let c = `Son 7 günde ara öğünlerden ${kcal.toLocaleString('tr-TR')} kcal aldın (${kalemler.length} kayıt)`;
    if (enSik && etiketli.length >= 3) c += `; en sık neden “${nedenAd(enSik[0]).toLocaleLowerCase('tr')}” (${enSik[1]} kez)`;
    if (enDilim && enDilim[1] >= kcal * 0.4) c += `; çoğu ${DILIMLER.find((d) => d.id === enDilim[0]).ad} (${Math.round(enDilim[1]).toLocaleString('tr-TR')} kcal)`;
    cumleler.push(c + '.');
    if (enSik && etiketli.length >= 3) cumleler.push(NEDENLER.find((n) => n.id === enSik[0]).oneri);
    else if (kalemler.length >= 3) cumleler.push('Ara öğün eklerken “neden yedin?” sorusuna dokunursan bir sonraki hafta sana neyin tetiklediğini söyleyebilirim.');
  }
  if (aclikYuksek >= 2) cumleler.push(`${aclikYuksek} kez açlığın 8 ve üstündeydi. Çok acıkmadan bir ara öğün planla; aşırı açlık porsiyonu büyütür.`);
  return { kcal, adet: kalemler.length, etiketli: etiketli.length, enSik: enSik ? { id: enSik[0], adet: enSik[1] } : null, enDilim: enDilim ? { id: enDilim[0], kcal: enDilim[1] } : null, aclikYuksek, cumleler };
}

// Son 3 günde açlık 8+ girildiyse öneri
export function aclikUyarisi(a = anahtar()) {
  for (let i = 0; i < 3; i++) {
    const g = gunOku(gunEkle(a, -i));
    for (const l of Object.values(g?.ogun || {})) if (l.some((k) => k.aclik >= ACLIK_YUKSEK)) return true;
  }
  return false;
}

// ---------- Eğer–o zaman planları ----------
// { id, eger, o, gunler: [0..6] (boş = her gün), saat: 'HH:MM' | '', neden: id | '' }
export const egerPlanlari = () => store.get().egerPlanlari || [];
export function egerKaydet(p) {
  const yeni = { id: p.id || uid(), eger: p.eger.trim(), o: p.o.trim(), gunler: p.gunler || [], saat: p.saat || '', neden: p.neden || '' };
  store.guncelle((s) => { s.egerPlanlari = [...(s.egerPlanlari || []).filter((x) => x.id !== yeni.id), yeni]; });
  return yeni;
}
export function egerSil(id) {
  store.guncelle((s) => { s.egerPlanlari = (s.egerPlanlari || []).filter((x) => x.id !== id); });
}
const dakika = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + (m || 0); };
// Bugün (ve şu saatte) hatırlatılacak planlar: saat varsa 1 saat öncesinden 3 saat sonrasına kadar.
export function bugunkuPlanlar(a = anahtar(), simdi = new Date()) {
  const gizli = store.get().egerGizli?.[a] || [];
  const gunNo = tarihten(a).getDay();
  const dk = simdi.getHours() * 60 + simdi.getMinutes();
  return egerPlanlari().filter((p) => !gizli.includes(p.id) && !p.neden
    && (!p.gunler.length || p.gunler.includes(gunNo))
    && (!p.saat || (dk >= dakika(p.saat) - 60 && dk <= dakika(p.saat) + 180)));
}
export const nedenPlanlari = (neden) => egerPlanlari().filter((p) => p.neden === neden);
export function egerGizle(a, id) {
  store.guncelle((s) => {
    const g = { ...(s.egerGizli || {}) };
    for (const k of Object.keys(g)) if (k < gunEkle(a, -7)) delete g[k];
    g[a] = [...(g[a] || []), id];
    s.egerGizli = g;
  });
}

// ---------- Gerçekçi beklenti ----------
function trendDegeri(tr, t) {
  let v = null;
  for (const x of tr) { if (x.t <= t) v = x.trend; else break; }
  return v;
}
// Son 4 haftanın haftalık hızlarından iyimser–kötümser hedef tarihi aralığı.
export function beklentiAraligi(bugun = anahtar(), s = store.get()) {
  const p = s.profil;
  const tr = trend(s.tarti);
  if (!tr.length || !p.hedefKilo || kayitModu(p)) return null; // Sıra 0: kayıt modunda hedef tarihi yok
  const son = tr[tr.length - 1];
  const kalan = son.trend - p.hedefKilo;
  if (kalan <= 0) return { ulasti: true };
  const hizlar = [];
  for (let i = 0; i < 4; i++) {
    const bit = gunEkle(son.t, -7 * i);
    const bas = gunEkle(bit, -7);
    if (tr[0].t > bas) break;
    if (!s.tarti.some((x) => x.t > bas && x.t <= bit)) break; // o hafta tartı yoksa hız bilinmez
    hizlar.push(trendDegeri(tr, bit) - trendDegeri(tr, bas));
  }
  const ilkHafta = gunFarki(s.tarti[0].t, bugun) < 14;
  if (hizlar.length < 2) return { kalan, yetersiz: true, ilkHafta };
  const kayiplar = hizlar.map((h) => -h);
  const ort = kayiplar.reduce((a, b) => a + b, 0) / kayiplar.length;
  // Kilo verdikçe hız yavaşlar: kötümser uçta en yavaş hafta, iyimser uçta en hızlı hafta (ortalamanın 1,5 katını aşmaz).
  const iyimser = Math.min(Math.max(...kayiplar), ort * 1.5);
  const kotumser = Math.min(...kayiplar);
  const tarih = (hiz) => (hiz > 0.05 ? gunEkle(bugun, Math.round((kalan / hiz) * 7)) : null);
  return { kalan, ortHiz: ort, iyimser: { hiz: iyimser, tarih: tarih(iyimser) }, kotumser: { hiz: kotumser, tarih: tarih(kotumser) }, hafta: hizlar.length, ilkHafta };
}
// İlk 2 hafta: hızlı düşüşün çoğu su ve glikojen
export function suAciklamasi(bugun = anahtar(), s = store.get()) {
  if (!s.tarti.length || kayitModu(s.profil)) return null;
  const gunSay = gunFarki(s.tarti[0].t, bugun);
  if (gunSay > 14) return null;
  const kayip = s.tarti[0].kg - s.tarti[s.tarti.length - 1].kg;
  return { gun: gunSay, kayip, metin: kayip > 1 ? `İlk ${gunSay || 1} günde ${kayip.toFixed(1).replace('.', ',')} kg düştün. Bunun büyük kısmı su ve glikojen (karbonhidrat deposu); yağ kaybı haftada ~0,5–1 kg hızla sürer. Hız düşünce moralini bozma, bu beklenen bir şey.` : 'İlk iki haftada tartı su ve glikojen yüzünden dalgalı gider. Tek tartıya değil, trend çizgisine bak.' };
}

// ---------- Plato: aşağıda (PLATO, plato) ----------
// ---------- Koçluk kuralları (BILIM_PLANI §2.6) ----------
// Erken yanıt (Unick 2014/2015; Look AHEAD): 28. günde trend kaybı planın beklediğinin yarısından azsa suçlamadan
// "kayıt doğruluğu haftası", en az yarısıysa kutlama. 28–42. günler arasında bir kez gösterilir.
// Sıra 3 / P0-5 (30 günlük yolculuk denetimi): eşik eskiden sabit %2'ydi. Açığı güvenlik için yumuşatılmış kullanıcı (şeker
// ilacı: açık ≤ %20 ve ≤ 500 kcal, ör. 379 kcal) planın önündeyken (%1,9) "ilk ay düşük" kartı alıyordu. Artık eşik
// beklenen kaybın oranı (erkenOran = 0,5); beklenen kayıp plandan: beklenenKayip().
export const KURAL = { erkenGun: 28, erkenSon: 42, erkenOran: 0.5, erkenEnAzTarti: 8, uykuGece: 14, uykuEnAzGece: 7, uykuEsik: 6.5, uykuErteleGun: 14 };
export function baslangicGunu(s = store.get()) {
  return s.program?.baslangic || s.profil.baslangicTarih || s.tarti[0]?.t || null;
}
// Planın gun günde beklediği kayıp (kg), ilkKg'den başlayarak. Kurulumdaki tarih ve kilo koridoruyla aynı model
// (calc.hallYolu: aynı hız, aynı güvenlik sınırları; insülinde açık ≤ %20 ve ≤ 500 kcal); haftalık noktalar arası
// doğrusal. Hedef kilo yoksa ya da ilk kilonun altında değilse plan açığı / kg enerjisi (plan().acik × gün / kgEnerji).
// Kayıp beklenmiyorsa 0.
export function beklenenKayip(p, ilkKg, gun) {
  if (!(gun > 0) || !Number.isFinite(ilkKg)) return 0;
  if (p.hedefKilo && p.hedefKilo < ilkKg - 0.5) {
    const { yol, varis } = hallYolu(p, ilkKg, 1, { gun: gun + 7 });
    let kg = varis != null && varis <= gun ? p.hedefKilo : yol.at(-1).kg;
    for (let i = 1; i < yol.length; i++) {
      if (yol[i].g >= gun) { const a = yol[i - 1], b = yol[i]; kg = a.kg + ((b.kg - a.kg) * (gun - a.g)) / (b.g - a.g); break; }
    }
    return Math.max(0, ilkKg - kg);
  }
  // Hedef 10 kcal'e yuvarlandığı için kayıp beklenmeyen planda da açık birkaç kcal çıkabilir; 50 kcal altı açık sayılmaz
  const pl = plan(p);
  return pl.acik >= 50 ? (pl.acik * gun) / (pl.kgEnerji || KCAL_KG) : 0;
}
export function erkenYanit(a = anahtar(), s = store.get()) {
  const p = s.profil;
  if (p.erkenGoruldu || (p.mod || 'kayip') !== 'kayip' || kayitModu(p)) return null; // Sıra 0: kilo kaybı değerlendirilmez
  const bas = baslangicGunu(s);
  if (!bas) return null;
  const gun = gunFarki(bas, a);
  if (gun < KURAL.erkenGun || gun > KURAL.erkenSon) return null;
  const tarti = s.tarti.filter((x) => x.t >= bas && x.t <= a);
  if (tarti.length < KURAL.erkenEnAzTarti) return null;
  const tr = trend(tarti);
  const ilk = s.profil.baslangicKilo && Math.abs(s.profil.baslangicKilo - tr[0].trend) < 3 ? s.profil.baslangicKilo : tr[0].trend;
  const son = tr[tr.length - 1].trend;
  const yuzde = ((ilk - son) / ilk) * 100;
  // Plan kayıp beklemiyorsa (hedef yok, açık yok) erken yanıt kartı da yok: kıyas yapılacak bir hız yok
  const beklenen = beklenenKayip(p, ilk, gun);
  if (!(beklenen > 0)) return null;
  const beklenenYuzde = (beklenen / ilk) * 100;
  return { gun, yuzde, kg: ilk - son, beklenen, beklenenYuzde, esikYuzde: beklenenYuzde * KURAL.erkenOran, iyi: ilk - son >= beklenen * KURAL.erkenOran };
}
// Sıra 9 / P1-10: şeker ya da tansiyon ilacı (ya da düzenli ilaç) kullanan, başlangıç kilosunun %5'ini (trend) verince bir
// kez "ilaç dozunu doktorunla konuş" kartı. Kilo verdikçe bu ilaçların dozu fazla gelebilir (hipoglisemi, düşük tansiyon;
// ADA Standards of Care 2024 §8, ESH 2023). Kayıt modunda (hamilelik / emzirme) kilo kaybı değerlendirilmez.
export const ILAC_DOZ_YUZDE = 5;
export function ilacDozuUyarisi(a = anahtar(), s = store.get()) {
  const p = s.profil, sg = p.saglik || {};
  if (kayitModu(p) || p.ilacDozGoruldu || !(sg.insulin || sg.diyabet || sg.tansiyon || sg.ilac)) return null;
  const tr = trend(s.tarti.filter((x) => x.t <= a));
  if (tr.length < 2) return null;
  const ilk = p.baslangicKilo && Math.abs(p.baslangicKilo - tr[0].trend) < 3 ? p.baslangicKilo : tr[0].trend;
  const yuzde = ((ilk - tr.at(-1).trend) / ilk) * 100;
  if (yuzde < ILAC_DOZ_YUZDE) return null;
  return { yuzde, seker: !!(sg.insulin || sg.diyabet), tansiyon: !!sg.tansiyon };
}
// Uyku (Tasali 2022 JAMA Intern Med): son 14 gecenin ortalaması < 6,5 saatse kart
export function uykuUyarisi(a = anahtar(), s = store.get()) {
  const p = s.profil;
  if (p.uykuErtele && a < p.uykuErtele) return null;
  const sinir = gunEkle(a, -KURAL.uykuGece);
  const geceler = (s.saglikVeri?.uyku || []).filter((u) => u.t > sinir && u.t <= a && u.saat > 0);
  if (geceler.length < KURAL.uykuEnAzGece) return null;
  const ort = geceler.reduce((t, u) => t + u.saat, 0) / geceler.length;
  if (ort >= KURAL.uykuEsik) return null;
  // Hedef yatış: ortalama kalkış saatinden 7,5 saat önce (15 dk'ya yuvarlı)
  const kalkis = geceler.filter((u) => /^\d\d:\d\d$/.test(u.kalkis || '')).map((u) => { const [h, m] = u.kalkis.split(':').map(Number); return h * 60 + m; });
  let yatis = null;
  if (kalkis.length) {
    const ortK = kalkis.reduce((t, x) => t + x, 0) / kalkis.length;
    const y = ((Math.round((ortK - 7.5 * 60) / 15) * 15) % 1440 + 1440) % 1440;
    yatis = `${String(Math.floor(y / 60) % 24).padStart(2, '0')}:${String(y % 60).padStart(2, '0')}`;
  }
  return { ort, gece: geceler.length, yatis };
}

// Sıra 9 / P1-4 (30 günlük yolculuk denetimi): plato tartıların doğrusal eğimiyle ölçülür. Eskiden EMA trendinin 14 günlük
// değişimine bakıyordu (en az 28 gün): trend ilk haftaların hızlı düşüşünü geç bıraktığı için 30 günde plato çıkmıyordu.
// Şimdi: son 14 günün tartılarına en küçük kareler doğrusu; ilk 2 hafta (glikojen ve su kaybı, calc TDEE_AYAR.suDonemi)
// pencereye girmez. En az 21 gün veri, pencerede en az 6 tartı ve 7 gün; eğimin 14 güne karşılığı |Δ| < 0,25 kg.
// Bakım, mola ve kayıt modunda (hamilelik / emzirme) yok.
export const PLATO = { gun: 14, esik: 0.25, enAzGun: 21, enAzTarti: 6, enAzPencere: 7, suDonemi: 14 };
// En küçük kareler eğimi (kg/gün): noktalar [{ x: gün, y: kg }]
export function dogrusalEgim(l) {
  const n = l.length;
  if (n < 2) return null;
  const mx = l.reduce((t, p) => t + p.x, 0) / n, my = l.reduce((t, p) => t + p.y, 0) / n;
  const pay = l.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0), payda = l.reduce((t, p) => t + (p.x - mx) ** 2, 0);
  return payda > 0 ? pay / payda : null;
}
export function plato(bugun = anahtar(), s = store.get()) {
  if (s.profil.mod === 'bakim' || s.profil.mod === 'mola' || kayitModu(s.profil)) return null;
  const tarti = s.tarti.filter((x) => x.t <= bugun);
  if (tarti.length < 2) return null;
  const ilk = tarti[0].t, son = tarti.at(-1);
  if (gunFarki(ilk, bugun) < PLATO.enAzGun - 1) return null;
  if (gunFarki(son.t, bugun) > 3) return null;
  const basP = [gunEkle(son.t, -(PLATO.gun - 1)), gunEkle(ilk, PLATO.suDonemi)].sort().at(-1); // son 14 gün, ilk 2 hafta hariç
  const pencere = tarti.filter((x) => x.t >= basP);
  if (pencere.length < PLATO.enAzTarti) return null;
  const gun = gunFarki(pencere[0].t, son.t) + 1;
  if (gun < PLATO.enAzPencere) return null;
  const egim = dogrusalEgim(pencere.map((x) => ({ x: gunFarki(basP, x.t), y: x.kg })));
  if (egim == null) return null;
  const tr = trend(s.tarti);
  if (s.profil.hedefKilo && tr.at(-1).trend <= s.profil.hedefKilo) return null;
  const degisim = egim * PLATO.gun;
  if (Math.abs(degisim) >= PLATO.esik) return null;
  if (s.platoGizli && gunFarki(s.platoGizli, bugun) < 7) return null;
  return { degisim, gun, egim };
}
// Diyetisyen denetimi P2-1: önce suçlamayan iki kontrol (mezura, kadında adet dönemi), sonra kayıt alışkanlıkları
export const PLATO_LISTESI = [
  { id: 'olcu', ad: 'Mezura', metin: 'Bel ölçün inceliyorsa yağ gidiyor demektir; tartı bir süre su yüzünden durabilir. Son ölçünle karşılaştır.' },
  { id: 'regl', ad: 'Adet dönemi', kadin: true, metin: 'Adetten önceki günlerde vücut su tutar; tartı 1–2 kg oynayabilir ve birkaç günde geri gelir.' },
  { id: 'kayit', ad: 'Kayıt doğruluğu', metin: 'Yediklerinin hepsini yazıyor musun? Tadımlar, çay şekeri, ikramlar sayılır. Porsiyonları birkaç gün tartıyla kontrol et.' },
  { id: 'yag', ad: 'Yağ ve sos', metin: 'Tencereye, salataya, kahvaltıya giren yağ ve soslar en sık atlanan kalorilerdir. 1 yemek kaşığı yağ ≈ 120 kcal.' },
  { id: 'haftasonu', ad: 'Hafta sonu', metin: 'Hafta içi açık verip hafta sonu kapatmak kolaydır. Haftalık bütçeye bak.' },
  { id: 'adim', ad: 'Adım', metin: 'Kilo verdikçe gün içi hareket fark etmeden azalır. Günlük adımın düştü mü?' },
  { id: 'uyku', ad: 'Uyku', metin: '6 saatin altında uyku iştahı artırır, su tutulmasını ve tartıyı etkiler.' },
];
// Tahmini harcamayı yeniden hesapla (önbelleği yenile). Güvenlik sınırları ve haftalık ±150 kcal yumuşatma korunur.
export function harcamayiYenidenHesapla(bugun = anahtar()) {
  const onceHedef = plan().hedef;
  store.sessiz((d) => { if (d.profil.sonTdee?.t === bugun) d.profil.sonTdee = { ...d.profil.sonTdee, t: gunEkle(bugun, -1) }; });
  const u = uyarlanabilirTdee(bugun);
  store.guncelle((d) => { d.platoGizli = bugun; });
  return { u, onceHedef, sonraHedef: plan().hedef };
}

// ---------- Bugün'ün tek koç kartı (Sıra 16 / K8, tarti-30 Bugün ≤ 120 kelime) ----------
// Aynı gün birden çok "bir kez" koç kartı (haftalık kontrol, program bitişi, ilk ay, hafta başlangıcı, yedek, uyku) çıkarsa
// yalnız biri görünür; diğerleri sonraki günlere kalır, bilgi kaybolmaz. Seçim: hiç gösterilmemiş ya da en uzun süredir
// gösterilmemiş aday; eşitlikte KOC_SIRASI'ndaki önem (süreli kartlar önce: geçince kaybolurlar; yedek ve uyku her gün
// geri geldiği için sonra). Günün seçimi o gün sabit kalır; seçilen kart kapatılırsa ya da işi yapılırsa o gün başka
// koç kartı çıkmaz, sıradaki ertesi gün gelir. Sağlık ve güvenlik uyarıları bu sıraya girmez, her zaman görünür.
export const KOC_SIRASI = ['kontrol', 'programBitis', 'erken', 'haftaBaslangic', 'yedek', 'uyku'];
/** adaylar: o an gösterilebilecek kart kimlikleri; kayit: s.kocSira ({ t, id, son: { kimlik: tarih } }).
 * Dönen: { id (gösterilecek kart ya da null), kayit (yeni durum; değişmediyse aynı nesne) }. Saf işlev. */
export function kocSirasiSec(adaylar, kayit, bugun) {
  const l = KOC_SIRASI.filter((id) => adaylar.includes(id));
  if (kayit?.t === bugun) return { id: l.includes(kayit.id) ? kayit.id : null, kayit };
  if (!l.length) return { id: null, kayit };
  const son = kayit?.son || {};
  const id = l.reduce((en, x) => ((son[x] || '') < (son[en] || '') ? x : en), l[0]);
  // Yalnız hâlâ geçerli olabilecek son gösterim tarihleri saklanır (eski kimlikler birikmez)
  return { id, kayit: { t: bugun, id, son: { ...Object.fromEntries(KOC_SIRASI.filter((x) => son[x]).map((x) => [x, son[x]])), [id]: bugun } } };
}