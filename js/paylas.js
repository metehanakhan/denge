// Paylaşılabilir görsel (Prompt D, BILIM_PLANI §3.5): haftanın özeti 1080×1350 PNG, kimlik "Mezura" diliyle.
// Paylaşım: Web Share (dosya destekleniyorsa Android paylaşım sayfası), yoksa indirme. Veri cihazdan çıkmaz; kullanıcı seçer.
import { sayi, ondalik, bildir } from './ui.js';

const W = 1080, H = 1350;
const R = { zemin: '#152238', yuzey: '#1D2D47', ince: '#34476A', metin: '#ECEFF4', soluk: '#9AA6BF', mezura: '#F2C230', cizgi: '#152238', hedef: '#FF6B4A' };

async function yaziHazir() {
  try { await document.fonts?.load('820 120px Archivo'); await document.fonts?.load('500 40px Archivo'); } catch { /* sistem yazısı */ }
}

// Mezura şeridi (js/ui.js mezura ile aynı dil): dolu sarı, lacivert çentik, mercan hedef
function serit(c, x, y, w, h, deger, hedef, adim) {
  const uc = hedef * 1.08, o = w / uc, d = Math.max(0, Math.min(deger, uc));
  c.fillStyle = R.mezura; c.fillRect(x, y, d * o, h);
  for (let v = 0; v <= uc; v += adim / 2) {
    const uzun = Math.abs(v / (adim * 5) - Math.round(v / (adim * 5))) < 1e-6, orta = Math.abs(v / adim - Math.round(v / adim)) < 1e-6;
    c.strokeStyle = v <= d ? R.cizgi : R.ince; c.lineWidth = uzun ? 4 : 3;
    c.beginPath(); c.moveTo(x + v * o, y); c.lineTo(x + v * o, y + h * (uzun ? 0.6 : orta ? 0.4 : 0.22)); c.stroke();
  }
  c.strokeStyle = R.hedef; c.lineWidth = 7; c.beginPath(); c.moveTo(x + hedef * o, y - 14); c.lineTo(x + hedef * o, y + h + 14); c.stroke();
}

// ozet: { aralik, trend (kg, işaretli), kayit, protein, proteinHedef, hedef, onceki }
export async function ozetGorseli(ozet) {
  await yaziHazir();
  const tuval = document.createElement('canvas');
  tuval.width = W; tuval.height = H;
  const c = tuval.getContext('2d');
  c.fillStyle = R.zemin; c.fillRect(0, 0, W, H);
  const yaz = (t, x, y, { boy = 40, agirlik = 500, renk = R.metin, gen = '100%', hiza = 'left' } = {}) => {
    c.font = `${agirlik} ${boy}px Archivo, system-ui, sans-serif`; c.fontStretch = gen === '66%' ? 'condensed' : 'normal';
    c.fillStyle = renk; c.textAlign = hiza; c.fillText(t, x, y);
  };
  yaz('Denge', 90, 140, { boy: 44, agirlik: 700, renk: R.soluk });
  yaz('Haftanın özeti', 90, 230, { boy: 76, agirlik: 720 });
  yaz(ozet.aralik, 90, 290, { boy: 38, renk: R.soluk });
  const t = ozet.trend;
  yaz(t == null ? '—' : `${t > 0 ? '+' : t < 0 ? '−' : ''}${ondalik(Math.abs(t))} kg`, 90, 520, { boy: 200, agirlik: 820, gen: '66%' });
  yaz('trend bu hafta', 90, 590, { boy: 40, renk: R.soluk });
  serit(c, 90, 680, W - 180, 90, ozet.protein, ozet.proteinHedef, 10);
  yaz(`protein ortalaması ${sayi(ozet.protein)} / ${sayi(ozet.proteinHedef)} g`, 90, 830, { boy: 38, renk: R.soluk });
  // Birim kuralı: sayı büyük, birimi aynı satırda küçük ve soluk; açıklama altta
  const kutu = (x, ust, birim, alt) => {
    yaz(ust, x, 1010, { boy: 84, agirlik: 780, gen: '66%' });
    c.font = '780 84px Archivo, system-ui, sans-serif'; const w = c.measureText(ust).width;
    yaz(birim, x + w + 12, 1010, { boy: 36, agirlik: 600, renk: R.soluk });
    yaz(alt, x, 1065, { boy: 36, renk: R.soluk });
  };
  kutu(90, `${ozet.kayit}/7`, 'gün', 'kayıt tuttun');
  kutu(560, sayi(ozet.hedef), 'kcal', 'yeni günlük hedef');
  c.fillStyle = R.ince; c.fillRect(90, 1180, W - 180, 2);
  yaz(ozet.bel != null ? `Belim başlangıçtan ${ozet.bel > 0 ? '+' : ozet.bel < 0 ? '−' : ''}${ondalik(Math.abs(ozet.bel))} cm.` : 'Yavaş ama düzenli. Gelecek hafta da birlikte.', 90, 1250, { boy: 36, renk: R.soluk });
  return new Promise((ok) => tuval.toBlob((b) => ok(b), 'image/png'));
}

export async function ozetPaylas(ozet) {
  return gorselPaylas(await ozetGorseli(ozet), 'denge-haftanin-ozeti.png', 'Haftanın özeti');
}

// Görseli paylaş (Android paylaşım sayfası) ya da indir
export async function gorselPaylas(blob, ad, baslik) {
  if (!blob) { bildir('Görsel hazırlanamadı'); return 'yok'; }
  const dosya = new File([blob], ad, { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [dosya] })) { await navigator.share({ files: [dosya], title: baslik }); return 'paylasildi'; }
  } catch (e) { if (e?.name === 'AbortError') return 'vazgecildi'; }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: dosya.name });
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
  c.fillStyle = R.zemin; c.fillRect(0, 0, tuval.width, tuval.height);
  c.font = '720 56px Archivo, system-ui, sans-serif'; c.fillStyle = R.metin; c.fillText('Aylar içinde', bos * 2, 90);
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
    c.font = '600 30px Archivo, system-ui, sans-serif'; c.fillStyle = R.soluk; c.fillText(h.ad, x, y + hh + 40);
  }
  return new Promise((ok) => tuval.toBlob((b) => ok(b), 'image/png'));
}

// Hesap verme ortağı (SIRADA 1): yalnızca kilo trendi, kayıt günü ve bel değişimi; yemek ayrıntısı yok.
export function ortakMetni(o) {
  const t = o.trend == null ? 'trend henüz yok' : `trend ${o.trend > 0 ? '+' : o.trend < 0 ? '−' : ''}${ondalik(Math.abs(o.trend))} kg`;
  const bel = o.bel != null ? `, belim başlangıçtan ${o.bel > 0 ? '+' : o.bel < 0 ? '−' : ''}${ondalik(Math.abs(o.bel))} cm` : '';
  return `Denge haftalık özetim (${o.aralik}): ${t}, kayıt tuttuğum gün ${o.kayit}/7${bel}. Desteğin için teşekkürler!`;
}
export async function ortakPaylas(o) {
  const metin = ortakMetni(o);
  try {
    const blob = await ozetGorseli(o);
    const dosya = blob && new File([blob], 'denge-haftanin-ozeti.png', { type: 'image/png' });
    if (dosya && navigator.canShare?.({ files: [dosya], text: metin })) { await navigator.share({ files: [dosya], text: metin }); return 'paylasildi'; }
    if (navigator.share) { await navigator.share({ text: metin }); return 'paylasildi'; }
  } catch (e) { if (e?.name === 'AbortError') return 'vazgecildi'; }
  window.open('https://wa.me/?text=' + encodeURIComponent(metin), '_blank', 'noopener');
  return 'whatsapp';
}
