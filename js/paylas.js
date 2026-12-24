// Paylaşılabilir görsel (Prompt D, BILIM_PLANI §3.5; R9): haftanın özeti 1080×1350 PNG, seçili temada.
// Paylaşım: Web Share (dosya destekleniyorsa Android paylaşım sayfası), yoksa indirme. Veri cihazdan çıkmaz; kullanıcı seçer.
import { sayi, ondalik, bildir } from './ui.js';
import { eklenti } from './surum.js';

const W = 1080, H = 1350;
// R9: görsel seçili temada (Gece: koyu zemin, ışıltı, cam kutular, ince rakam; Gün: açık zemin, renkli kutular, kalın rakam)
const PALET = {
  gece: { zemin: '#0E1322', kart: 'rgba(255,255,255,0.05)', cizgi: 'rgba(255,255,255,0.08)', metin: '#F2F4F8', soluk: '#9AA3B8', iyi: '#5BE49B', protein: '#B48CFF', iz: 'rgba(255,255,255,0.09)', kutu1: 'rgba(255,255,255,0.05)', kutu2: 'rgba(255,255,255,0.05)', kutuYazi: '#F2F4F8', kutuSoluk: '#9AA3B8', sayi: 300, isilti: true },
  gun: { zemin: '#EFF3F1', kart: '#FFFFFF', cizgi: '#DDE5E1', metin: '#14201B', soluk: '#5E6B66', iyi: '#1A9E62', protein: '#7C4CE8', iz: '#E7ECEA', kutu1: '#14804F', kutu2: '#CC4125', kutuYazi: '#FFFFFF', kutuSoluk: 'rgba(255,255,255,0.88)', sayi: 800, isilti: false },
};
const temaPaleti = () => PALET[document.documentElement.dataset.tema === 'acik' ? 'gun' : 'gece'];
const GOVDE = 'Onest, system-ui, sans-serif', KARSILAMA = 'Unbounded, Onest, system-ui, sans-serif';

async function yaziHazir() {
  try { await Promise.all(['300 200px Onest', '800 200px Onest', '500 40px Onest', '600 64px Unbounded'].map((f) => document.fonts?.load(f))); } catch { /* sistem yazısı */ }
}

function yuvarlak(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// Zemin; Gece'de iki yumuşak ışıltı (mercan ve mor)
function zemin(c, w, h, R) {
  c.fillStyle = R.zemin; c.fillRect(0, 0, w, h);
  if (!R.isilti) return;
  for (const [x, y, r, renk] of [[w * 0.1, h * 0.08, w * 0.7, '255,94,98'], [w * 0.95, h * 0.75, w * 0.6, '180,140,255']]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${renk},0.28)`); g.addColorStop(1, `rgba(${renk},0)`);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
}

// İlerleme çubuğu (ui.js mezura ile aynı dil): yuvarlak iz, konu renginde dolgu, hedef çentiği
function cubuk(c, x, y, w, h, deger, hedef, R) {
  const uc = hedef * 1.15, d = Math.max(0, Math.min(deger, uc)) / uc;
  c.fillStyle = R.iz; yuvarlak(c, x, y, w, h, h / 2); c.fill();
  if (d > 0) { c.fillStyle = R.protein; yuvarlak(c, x, y, Math.max(h, w * d), h, h / 2); c.fill(); }
  const hx = x + (w * hedef) / uc;
  c.fillStyle = R.metin; yuvarlak(c, hx - 3, y - 10, 6, h + 20, 3); c.fill();
}

// ozet: { aralik, trend (kg, işaretli), kayit, protein, proteinHedef, hedef, bel, kiloGizli?, adim? }
// Ö-05 (Z2): kiloGizli ise büyük sayı kayıt günü olur, sol kutu günlük ortalama adım; kilo ve bel görselde yer almaz.
export async function ozetGorseli(ozet) {
  await yaziHazir();
  const R = temaPaleti();
  const tuval = document.createElement('canvas');
  tuval.width = W; tuval.height = H;
  const c = tuval.getContext('2d');
  zemin(c, W, H, R);
  const yaz = (t, x, y, { boy = 40, agirlik = 500, renk = R.metin, hiza = 'left', aile = GOVDE } = {}) => {
    c.font = `${agirlik} ${boy}px ${aile}`; c.fillStyle = renk; c.textAlign = hiza; c.fillText(t, x, y);
    return c.measureText(t).width;
  };
  yaz('Kiloa', 90, 140, { boy: 40, agirlik: 700, renk: R.soluk });
  yaz('Haftanın özeti', 90, 236, { boy: 70, agirlik: 600, aile: KARSILAMA });
  yaz(ozet.aralik, 90, 296, { boy: 36, renk: R.soluk });
  // Kilo trendi: büyük rakam, birim aynı satırda küçük ve soluk (kilo gizliyse kayıt günü)
  const gizli = !!ozet.kiloGizli;
  const t = gizli ? null : ozet.trend;
  const sayiYazi = gizli ? `${ozet.kayit}/7` : t == null ? '—' : `${t > 0 ? '+' : t < 0 ? '−' : ''}${ondalik(Math.abs(t))}`;
  const sw = yaz(sayiYazi, 84, 540, { boy: 210, agirlik: R.sayi, renk: t != null && t < 0 ? R.iyi : R.metin });
  if (gizli) yaz('gün', 84 + sw + 18, 540, { boy: 56, agirlik: 600, renk: R.soluk });
  else if (t != null) yaz('kg', 84 + sw + 18, 540, { boy: 56, agirlik: 600, renk: R.soluk });
  yaz(gizli ? 'bu hafta kayıt tuttun' : 'kilo trendin bu hafta', 90, 604, { boy: 38, renk: R.soluk });
  // Ortağa giden kart (yalin): söz verildiği gibi yalnız trend, kayıt günü ve bel; protein ve kalori hedefi yok
  if (!ozet.yalin) {
    yaz('Protein ortalaması', 90, 716, { boy: 36, agirlik: 600, renk: R.soluk });
    const hw = yaz(` / ${sayi(ozet.proteinHedef)} g`, W - 90, 716, { boy: 36, renk: R.soluk, hiza: 'right' });
    yaz(sayi(ozet.protein), W - 90 - hw, 716, { boy: 36, agirlik: 700, hiza: 'right' });
    cubuk(c, 90, 750, W - 180, 28, ozet.protein, ozet.proteinHedef, R);
  }
  // İki kutu: kayıt günü ve yeni günlük hedef (Gece cam, Gün dolu renkli)
  const kutu = (x, renk, ust, birim, alt) => {
    const kw = (W - 180 - 30) / 2;
    c.fillStyle = renk; yuvarlak(c, x, 860, kw, 250, 40); c.fill();
    if (R.isilti) { c.strokeStyle = R.cizgi; c.lineWidth = 2; yuvarlak(c, x, 860, kw, 250, 40); c.stroke(); }
    const w = yaz(ust, x + 40, 990, { boy: 96, agirlik: R.sayi, renk: R.kutuYazi });
    yaz(birim, x + 40 + w + 10, 990, { boy: 36, agirlik: 600, renk: R.kutuSoluk });
    yaz(alt, x + 40, 1060, { boy: 34, agirlik: 500, renk: R.kutuSoluk });
  };
  if (gizli) kutu(90, R.kutu1, ozet.adim != null ? sayi(ozet.adim) : '—', ozet.adim != null ? 'adım' : '', 'günlük ortalama');
  else kutu(90, R.kutu1, `${ozet.kayit}/7`, 'gün', 'kayıt tuttun');
  if (!ozet.yalin) kutu(90 + (W - 180 - 30) / 2 + 30, R.kutu2, sayi(ozet.hedef), 'kcal', 'yeni günlük hedef');
  else if (ozet.bel != null) kutu(90 + (W - 180 - 30) / 2 + 30, R.kutu1, `${ozet.bel > 0 ? '+' : ozet.bel < 0 ? '−' : ''}${ondalik(Math.abs(ozet.bel))}`, 'cm', 'bel, başlangıçtan');
  c.fillStyle = R.cizgi; c.fillRect(90, 1180, W - 180, 2);
  yaz(!gizli && !ozet.yalin && ozet.bel != null ? `Belim başlangıçtan ${ozet.bel > 0 ? '+' : ozet.bel < 0 ? '−' : ''}${ondalik(Math.abs(ozet.bel))} cm.` : 'Yavaş ama düzenli. Gelecek hafta da birlikte.', 90, 1250, { boy: 36, renk: R.soluk });
  return new Promise((ok) => tuval.toBlob((b) => ok(b), 'image/png'));
}

export async function ozetPaylas(ozet) {
  return gorselPaylas(await ozetGorseli(ozet), 'kiloa-haftanin-ozeti.png', 'Haftanın özeti');
}

// APK'da WebView paylaşamaz ve indiremez: telefonun paylaşma penceresi ve galeri native/android/paylas eklentisindendir
const taban64 = (blob) => new Promise((ok, hata) => { const o = new FileReader(); o.onload = () => ok(String(o.result).split(',')[1]); o.onerror = hata; o.readAsDataURL(blob); });
/** Görseli telefona kaydet: APK'da galeri (Resimler/Kiloa), tarayıcıda indirme */
export async function gorselKaydet(blob, ad) {
  if (!blob) { bildir('Görsel hazırlanamadı'); return 'yok'; }
  const p = eklenti('Paylas');
  if (p) try { await p.kaydet({ veri: await taban64(blob), ad }); bildir('Galeriye kaydedildi'); return 'kaydedildi'; } catch { bildir('Kaydedilemedi, Paylaş ile galeriye gönderebilirsin'); return 'yok'; }
  return indir(blob, ad);
}
// Görseli paylaş (telefonun paylaşma penceresi) ya da indir. hedef 'instagram': APK'da kuruluysa doğrudan ona, değilse pencereye
export async function gorselPaylas(blob, ad, baslik, hedef = '') {
  if (!blob) { bildir('Görsel hazırlanamadı'); return 'yok'; }
  const p = eklenti('Paylas');
  if (p) try { await p.paylas({ veri: await taban64(blob), ad, baslik, hedef }); return 'paylasildi'; } catch { return gorselKaydet(blob, ad); }
  const dosya = new File([blob], ad, { type: blob.type || 'image/png' });
  try {
    if (navigator.canShare?.({ files: [dosya] })) { await navigator.share({ files: [dosya], title: baslik }); return 'paylasildi'; }
  } catch (e) { if (e?.name === 'AbortError') return 'vazgecildi'; }
  return indir(blob, ad);
}
function indir(blob, ad) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: ad });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  bildir('Görsel indirildi');
  return 'indirildi';
}

// Ay kolajı (BILIM_PLANI §3.6): her ay bir fotoğraf; isteğe bağlı yüz bulanıklaştırma (üst %18 bulanık)
export async function kolajGorseli(hucreler, { bulanik = false } = {}) {
  await yaziHazir();
  const sutun = Math.min(3, hucreler.length), satir = Math.ceil(hucreler.length / sutun);
  const hw = 360, hh = 480, bos = 16, ust = 140;
  const tuval = document.createElement('canvas');
  tuval.width = sutun * hw + (sutun + 1) * bos; tuval.height = ust + satir * (hh + 56) + bos;
  const c = tuval.getContext('2d');
  const R = temaPaleti();
  zemin(c, tuval.width, tuval.height, R);
  c.font = `600 52px ${KARSILAMA}`; c.fillStyle = R.metin; c.fillText('Aylar içinde', bos * 2, 92);
  for (const [i, h] of hucreler.entries()) {
    const x = bos + (i % sutun) * (hw + bos), y = ust + Math.floor(i / sutun) * (hh + 56);
    const img = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = h.src; });
    if (img) {
      const o = Math.max(hw / img.width, hh / img.height), w = img.width * o, hgt = img.height * o;
      c.save(); c.beginPath(); c.rect(x, y, hw, hh); c.clip();
      c.drawImage(img, x + (hw - w) / 2, y + (hh - hgt) / 2, w, hgt);
      if (bulanik) { c.beginPath(); c.rect(x, y, hw, hh * 0.18); c.clip(); c.filter = 'blur(18px)'; c.drawImage(img, x + (hw - w) / 2, y + (hh - hgt) / 2, w, hgt); c.filter = 'none'; }
      c.restore();
    }
    c.font = `600 30px ${GOVDE}`; c.fillStyle = R.soluk; c.fillText(h.ad, x, y + hh + 40);
  }
  return new Promise((ok) => tuval.toBlob((b) => ok(b), 'image/png'));
}

// Hesap verme ortağı (SIRADA 1): yalnızca kilo trendi, kayıt günü ve bel değişimi; yemek ayrıntısı yok.
export function ortakMetni(o) {
  const t = o.trend == null ? 'trend henüz yok' : `trend ${o.trend > 0 ? '+' : o.trend < 0 ? '−' : ''}${ondalik(Math.abs(o.trend))} kg`;
  const bel = o.bel != null ? `, belim başlangıçtan ${o.bel > 0 ? '+' : o.bel < 0 ? '−' : ''}${ondalik(Math.abs(o.bel))} cm` : '';
  return `Kiloa haftalık özetim (${o.aralik}): ${t}, kayıt tuttuğum gün ${o.kayit}/7${bel}. Desteğin için teşekkürler!`;
}
export async function ortakPaylas(o) {
  const metin = ortakMetni(o);
  try {
    const blob = await ozetGorseli({ ...o, yalin: true });
    const dosya = blob && new File([blob], 'kiloa-haftanin-ozeti.png', { type: 'image/png' });
    if (dosya && navigator.canShare?.({ files: [dosya], text: metin })) { await navigator.share({ files: [dosya], text: metin }); return 'paylasildi'; }
    if (navigator.share) { await navigator.share({ text: metin }); return 'paylasildi'; }
  } catch (e) { if (e?.name === 'AbortError') return 'vazgecildi'; }
  window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener');
  return 'whatsapp';
}
