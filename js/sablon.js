// Öğün şablonları ("Her zamanki kahvaltım") ve son günlerde aynı öğünde yenenleri tek dokunuşla tekrar ekleme.
import { store, gun, gunEkle, gunOku, uid } from './store.js';

const kopya = (x) => ({ ...x, id: uid() });
const ozetle = (kalemler) => kalemler.map((x) => x.ad.replace(/\s*\(.*?\)/g, '')).join(', ');
const toplam = (kalemler) => kalemler.reduce((a, x) => a + (x.k || 0), 0);

export const VARSAYILAN_AD = { kahvalti: 'Her zamanki kahvaltım', ogle: 'Her zamanki öğle yemeğim', aksam: 'Her zamanki akşam yemeğim', ara: 'Her zamanki ara öğünüm' };

export function sablonlar(ogun = null) {
  const l = store.get().sablonlar || [];
  return ogun ? l.filter((x) => x.ogun === ogun) : l;
}

export function sablonKaydet(tarih, ogun, ad) {
  const kalemler = (gunOku(tarih)?.ogun?.[ogun] || []).map(({ id, ...x }) => x);
  if (!kalemler.length) return null;
  const s = { id: uid(), ad: (ad || '').trim() || VARSAYILAN_AD[ogun], ogun, kalemler };
  store.guncelle((d) => { d.sablonlar = [...(d.sablonlar || []), s]; });
  return s;
}

export function sablonSil(id) {
  store.guncelle((d) => { d.sablonlar = (d.sablonlar || []).filter((x) => x.id !== id); });
}

// Kalemleri bir öğüne ekler (şablon ya da geçmiş gün). Hedef öğün verilmezse kendi öğününe.
export function kalemleriEkle(kalemler, tarih, ogun) {
  store.guncelle((d) => {
    const g = gun(tarih);
    g.ogun[ogun].push(...kalemler.map(kopya));
    for (const x of kalemler) if (x.fid) d.son = [x.fid, ...d.son.filter((y) => y !== x.fid)].slice(0, 40);
  });
}

// Son n günde aynı öğünde yenen farklı kombinasyonlar (en yeni önce). Şablonla aynı olanlar atlanır.
export function sonOgunler(tarih, ogun, n = 3) {
  const goruldu = new Set(sablonlar(ogun).map((s) => s.kalemler.map((x) => x.fid || x.ad).sort().join('|')));
  const sonuc = [];
  for (let i = 1; i <= n; i++) {
    const a = gunEkle(tarih, -i);
    const kalemler = gunOku(a)?.ogun?.[ogun] || [];
    if (!kalemler.length) continue;
    const imza = kalemler.map((x) => x.fid || x.ad).sort().join('|');
    if (goruldu.has(imza)) continue;
    goruldu.add(imza);
    sonuc.push({ tarih: a, gunOnce: i, kalemler, ozet: ozetle(kalemler), k: toplam(kalemler) });
  }
  return sonuc;
}

export { ozetle, toplam };
