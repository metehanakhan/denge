// Ayın ve yılın hikâyesi: tam ekran sayfalar (dokun, kaydır, basılı tut), kapanışta paylaşım görseli. Hesap hikayem.js, çizim hikayemCizim.js.
import { store, anahtar } from './store.js';
import { esc, sayi, ondalik, ikon, azHareket, AYLAR, titret, bildir } from './ui.js';
import { kat, stilEkle, ustteMi } from './katman.js';
import { IL } from './turkiyeIller.js';
import { sahne, damga } from './turkiyeCizim.js';
import { durak } from './turkiyeRota.js';
import { kucukBahce, resimleriDoldur } from './bahceKatman.js';
import { aySahnesi, uykuSahnesi } from './hikayemCizim.js';
import { ozetle, donemler, varsayilanDonem, kiloFarki } from './hikayem.js';

const SURE = 6500;
const GUNLER = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
const KISA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const gunAdi = (t) => `${+t.slice(8)} ${AYLAR[+t.slice(5, 7) - 1]}`;
export const donemAdi = (o) => (o.ay ? AYLAR[o.ay - 1] : String(o.yil));
const alti = (o) => (o.tam ? (o.ay ? String(o.yil) : 'Senin yılın') : o.ay ? `${o.yil}, şimdiye kadar` : 'Şimdiye kadar');
export const sureYaz = (dk) => { const s = Math.floor(dk / 60), d = Math.round(dk % 60); return s ? `${sayi(s)} sa${d ? ` ${d} dk` : ''}` : `${d} dk`; };
const buyuk = (n, birim, alt = '', on = 0) => `<h1><b class="karsilama" data-say="${n}" data-on="${on}">${on ? ondalik(n) : sayi(n)}</b><span>${esc(birim)}</span></h1>${alt ? `<p>${esc(alt)}</p>` : ''}`;
const DALGA = (y) => `<svg class="hy-dalga d${y}" viewBox="0 0 760 420" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40Q95 0 190 40T380 40T570 40T760 40V420H0Z"/></svg>`;

const SAYFA = {
  kapak: (o, x) => [`${aySahnesi(o.ay ? o.ay - 1 : null)}`, `<h1 class="karsilama hy-ay">${donemAdi(o)}</h1><p class="hy-yil">${alti(o)}</p>`, x.secim],
  kayit: (o) => [o.ay ? `<div class="hy-takvim" style="--ilk:${((new Date(`${o.bas}T12:00:00Z`).getUTCDay() + 6) % 7) + 1}">${Array.from({ length: o.gunSay }, (_, i) => { const t = `${o.id}-${String(i + 1).padStart(2, '0')}`; return `<i class="${o.kayitli.has(t) ? 'var' : ''}" style="--g:${i * 0.025}s">${i + 1}</i>`; }).join('')}</div>`
    : `<div class="hy-aylar">${o.aylik.map((n, i) => `<span><i style="--h:${n ? Math.max(0.1, n / 31) : 0.03};--g:${i * 0.06}s"></i>${AYLAR[i].slice(0, 1)}</span>`).join('')}</div>`,
  buyuk(o.kayit, 'gün kayıt tuttun', o.seri < 3 ? '' : o.seri === o.kayit ? 'Hepsi arka arkaya' : `${o.seri} günü arka arkaya`)],
  adim: (o) => { const y = o.yol, a = y && IL[y.a], b = y && IL[y.b]; return [`<div class="hy-yol">${y ? `<span class="s1">${sahne(durak(y.a), 'yuvarlak')}</span><span class="s2">${sahne(durak(y.b), 'yuvarlak')}</span><em class="s1">${esc(a.ad)}</em><em class="s2">${esc(b.ad)}</em>` : ''}<svg viewBox="0 0 380 420" aria-hidden="true"><path class="yol0" d="M84 338C250 380 330 300 220 240S70 160 296 92"/><path class="yol1" pathLength="100" d="M84 338C250 380 330 300 220 240S70 160 296 92"/></svg></div>`,
    buyuk(o.adim, 'adım attın', y ? (y.kez > 1 ? `${a.ad} ile ${b.ad} arasını ${y.kez} kez yürümek kadar` : `${a.ad} ile ${b.ad} arası kadar`) : `${ondalik(Math.round(o.km * 10) / 10)} km yol`), o.enAdim && o.adimGun > 2 ? `<p class="hy-dip">En uzun yolun ${esc(gunAdi(o.enAdim.t))}, ${sayi(o.enAdim.n)} adım</p>` : '']; },
  yemek: (o, x) => { const [b, ...d] = x.yemek; return [`<div class="hy-tabak"><span class="ana">${b.src ? `<img src="${esc(b.src)}" alt="">` : ikon('ogun')}</span>${d.slice(0, 2).map((q, i) => `<span class="yan y${i}">${q.src ? `<img src="${esc(q.src)}" alt="">` : ikon('ogun')}</span>`).join('')}</div>`,
    `<p class="hy-on">Sofranın yıldızı</p><h1 class="hy-ad">${esc(b.ad)}</h1><p>${b.n} gün yedin</p>`, d.length ? `<p class="hy-dip">Sonra ${esc(d.slice(0, 2).map((q) => q.ad.replace(/ \(.*\)/, '').toLocaleLowerCase('tr')).join(' ve '))}</p>` : '']; },
  su: (o) => [`<div class="hy-su">${DALGA(1)}${DALGA(2)}${Array.from({ length: 9 }, (_, i) => `<i style="left:${8 + ((i * 41) % 84)}%;--b:${8 + (i % 4) * 6}px;--g:${-i * 0.9}s"></i>`).join('')}</div>`, buyuk(Math.round(o.su * 10) / 10, 'litre su içtin', `${sayi(Math.round(o.su * 4))} bardak eder`, o.su < 100 && Math.round(o.su * 10) % 10 ? 1 : 0)],
  hareket: (o) => { const en = Math.max(...o.hareket), i = o.hareket.indexOf(en); return [`<div class="hy-hafta">${o.hareket.map((n, j) => `<span class="${j === i ? 'en' : ''}"><i style="--h:${Math.max(0.05, n / en).toFixed(3)};--g:${j * 0.07}s"></i>${KISA[j]}</span>`).join('')}</div>`, `<h1><b class="karsilama hy-sure">${sureYaz(o.dk)}</b><span>hareket ettin</span></h1><p>En çok ${GUNLER[i]} günleri</p>`]; },
  uyku: (o) => [uykuSahnesi(o.uykuGece), `<h1><b class="karsilama hy-sure">${sureYaz(o.uyku * 60)}</b><span>gecelik uykun</span></h1><p>${o.uykuGece} gecenin ortalaması</p>`],
  tur: (o) => [`<div class="hy-damgalar n${Math.min(6, o.iller.length)}">${o.iller.slice(-6).map((q, i) => `<svg viewBox="-64 -50 128 100" style="--g:${0.3 + i * 0.22}s" aria-hidden="true">${damga(q.k, durak(q.k), { tarih: `${q.t.slice(8)}.${q.t.slice(5, 7)}.${q.t.slice(0, 4)}` })}</svg>`).join('')}</div>`, buyuk(o.iller.length, 'ilden geçtin', o.iller.length <= 3 ? o.iller.map((q) => IL[q.k].ad).join(', ') : `Son durağın ${IL[o.iller.at(-1).k].ad}`)],
  bahce: (o) => [kucukBahce({ bitkiler: o.acan.slice(-12).map((tur, i) => ({ i, tur })), konuklar: ['kelebek', 'kus', 'kedi'] }), buyuk(o.acan.length, 'bitkin büyüdü')],
  kapanis: (o, x) => ['<div class="hy-poster" data-poster></div>', '', `${x.kilo != null ? '<button type="button" class="hy-anahtar" role="switch" aria-checked="false" data-kilo><span>Kilomu da göster</span><i></i></button>' : ''}<button type="button" class="tt-dugme" data-paylas>${ikon('paylas')}<span>Paylaş</span></button>${x.secim}`],
};

async function yemekHazir(o) {
  const g = await import('./yemekGorsel.js').catch(() => null);
  return Promise.all(o.yemek.slice(0, 3).map(async (y) => ({ ...y, src: (y.tarif ? g?.tarifGorseli(y.tarif) : g?.yemekGorseli(y.fid))?.kapak || null })));
}
const secimHtml = (l, id) => (l.length > 1 ? `<div class="hy-secim" role="group" aria-label="Dönem">${l.map((d) => `<button type="button" data-donem="${d}" aria-pressed="${d === id}">${d.length === 4 ? d : AYLAR[+d.slice(5) - 1] + (d.startsWith(anahtar().slice(0, 4)) ? '' : ` ${d.slice(0, 4)}`)}</button>`).join('')}</div>` : '');

export async function hikayemAc(id = null) {
  await Promise.all([stilEkle('turkiye'), stilEkle('hikayem'), stilEkle('bahce')]);
  const s = store.get(), b = anahtar(), ds = donemler(s, b);
  id ??= varsayilanDonem(s, b);
  if (!id) { bildir('İlk kaydınla hikâyen başlar'); return null; }
  const secenek = [...ds.yillar, ...ds.aylar.slice(0, 12)];
  let o, l, x, n = 0, gecen = 0, son = 0, dur = false, cerceve = 0, kilo = false, bitti = false, poster = null;
  const k = kat({ ad: 'Hikâyen', baslik: '', sinif: 'hy-kat', ic: '<div class="hy-serit" aria-hidden="true"></div><div class="hy-sayfalar" tabindex="0" role="group" aria-label="Hikâyen"></div><p class="sr-only" aria-live="polite" data-duyuru></p>', onKapat: () => { bitti = true; cancelAnimationFrame(cerceve); if (poster) URL.revokeObjectURL(poster.url); } });
  const kutu = k.el.querySelector('.hy-sayfalar'), serit = k.el.querySelector('.hy-serit');
  async function kur(yeni) {
    id = yeni; o = ozetle(store.get(), id, b); kilo = false; poster = null;
    x = { yemek: await yemekHazir(o), kilo: kiloFarki(store.get(), o), secim: secimHtml(secenek, id) }; l = o.sayfalar;
    if (bitti) return;
    kutu.innerHTML = l.map((ad) => { const [resim, yazi, alt = ''] = SAYFA[ad](o, x); return `<article class="hy-s hy-${ad}" inert><div class="hy-resim">${resim}</div><div class="hy-yazi">${yazi}</div><div class="hy-alt">${alt}</div></article>`; }).join('');
    resimleriDoldur(kutu, 260);
    serit.innerHTML = l.map(() => '<i><b></b></i>').join('');
    git(0);
  }
  function git(m) {
    if (m < 0 || m >= l.length) return;
    n = m; gecen = 0;
    [...kutu.children].forEach((e, i) => { e.classList.toggle('acik', i === n); e.toggleAttribute('inert', i !== n); });
    [...serit.children].forEach((e, i) => e.style.setProperty('--d', i < n ? 1 : 0));
    const e = kutu.children[n]; say(e);
    k.el.querySelector('[data-duyuru]').textContent = e.querySelector('.hy-yazi').innerText || donemAdi(o);
    e.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (l[n] === 'kapanis') posterCiz();
  }
  function say(e) {
    const el = e.querySelector('[data-say]'); if (!el || azHareket()) return;
    const h = +el.dataset.say, on = +el.dataset.on, t0 = performance.now(), yaz = (v) => { el.textContent = on ? ondalik(Math.round(v * 10) / 10) : sayi(Math.round(v)); };
    const f = (t) => { const q = Math.min(1, (t - t0) / 1100); yaz(h * (1 - (1 - q) ** 3)); if (q < 1 && e.classList.contains('acik')) requestAnimationFrame(f); else yaz(h); }; f(t0);
  }
  // Kendiliğinden ilerleme: basılı tutunca, arkada kalınca ve hareket azaltılınca durur; kapakta ve kapanışta beklemez
  const akis = (t) => {
    if (bitti) return; cerceve = requestAnimationFrame(akis);
    const d = Math.min(64, t - (son || t)); son = t;
    if (!l || dur || azHareket() || document.hidden || !ustteMi(k) || l[n] === 'kapanis') return;
    gecen += d; serit.children[n]?.style.setProperty('--d', Math.min(1, gecen / SURE).toFixed(3));
    if (gecen >= SURE) git(n + 1);
  };
  cerceve = requestAnimationFrame(akis);
  async function posterCiz() {
    const no = `${id}${kilo}`, yer = kutu.querySelector('[data-poster]');
    if (poster?.no === no) return;
    const blob = await posterGorseli(o, { yemek: x.yemek[0], kilo: kilo ? x.kilo : null });
    if (bitti || !blob || !yer.isConnected) return;
    if (poster) URL.revokeObjectURL(poster.url);
    poster = { no, blob, url: URL.createObjectURL(blob) }; yer.innerHTML = `<img src="${poster.url}" alt="${esc(`${donemAdi(o)} özeti`)}">`;
  }
  // Dokun: sağ ileri, sol geri; yana kaydır; basılı tut: bekler
  let x0 = null, t0 = 0;
  kutu.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x0 = e.clientX; t0 = performance.now(); dur = true; });
  const birak = (e) => { dur = false; if (x0 == null) return; const dx = e.clientX - x0, sure = performance.now() - t0, w = kutu.clientWidth; x0 = null; if (e.type === 'pointercancel') return; if (Math.abs(dx) > 44) git(n + (dx < 0 ? 1 : -1)); else if (sure < 420) { titret(5); git(n + (e.clientX - kutu.getBoundingClientRect().left < w * 0.32 ? -1 : 1)); } };
  kutu.addEventListener('pointerup', birak); kutu.addEventListener('pointercancel', birak);
  k.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') git(n + 1); else if (e.key === 'ArrowLeft') git(n - 1); else if (e.key === ' ' && e.target === kutu) { e.preventDefault(); dur = !dur; } });
  k.el.addEventListener('click', async (e) => {
    const d = e.target.closest('[data-donem]'); if (d) { kur(d.dataset.donem); return; }
    const a = e.target.closest('[data-kilo]'); if (a) { kilo = !kilo; a.setAttribute('aria-checked', String(kilo)); posterCiz(); return; }
    if (e.target.closest('[data-paylas]')) { await posterCiz(); if (poster) (await import('./paylas.js')).gorselPaylas(poster.blob, `kiloa-${id}.png`, `${donemAdi(o)} özetim`); }
  });
  await kur(id);
  kutu.focus({ preventScroll: true });
  return { ...k, git, sayfalar: () => l, sayfa: () => n };
}

// ---------- Paylaşım görseli: 1080 × 1920, ayın manzarası üstünde en çok altı kutu. Kilo yalnız kullanıcı açtıysa.
const resimAl = (src) => new Promise((ok) => { if (!src) { ok(null); return; } const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
export const kutular = (o, kilo = null) => [[sayi(o.kayit), 'gün kayıt'], o.adim >= 1000 && [o.adim >= 1e6 ? `${ondalik(Math.round(o.adim / 1e5) / 10)} mn` : sayi(o.adim), 'adım'], o.su >= 1 && [sayi(Math.round(o.su)), 'litre su'], o.dk >= 10 && [sureYaz(o.dk), 'hareket'], o.uykuGece >= 3 && [sureYaz(o.uyku * 60), 'gecelik uyku'], o.iller.length && [sayi(o.iller.length), 'ilden geçtim'], o.acan.length && [sayi(o.acan.length), 'bitki büyüttüm']].filter(Boolean).slice(0, kilo == null ? 6 : 5).concat(kilo == null ? [] : [[`${kilo > 0 ? '+' : kilo < 0 ? '−' : ''}${ondalik(Math.abs(kilo))} kg`, 'kilo']]);
export async function posterGorseli(o, { yemek = null, kilo = null } = {}) {
  try { await Promise.all(['700 80px Onest', '600 140px Unbounded'].map((f) => document.fonts?.load(f))); } catch { /* sistem yazısı */ }
  const W = 1080, H = 1920, tuval = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = tuval.getContext('2d');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 380 675.6" preserveAspectRatio="xMidYMax slice">${aySahnesi(o.ay ? o.ay - 1 : null, { ic: true })}</svg>`;
  const [zemin, foto] = await Promise.all([resimAl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`), resimAl(yemek?.src)]);
  if (zemin) c.drawImage(zemin, 0, 0, W, H); else { c.fillStyle = '#1C3F6E'; c.fillRect(0, 0, W, H); }
  const golge = c.createLinearGradient(0, 0, 0, H); for (const [y, a] of [[0, 0.42], [0.3, 0.04], [0.42, 0.04], [0.62, 0.55], [1, 0.8]]) golge.addColorStop(y, `rgba(10,16,38,${a})`); c.fillStyle = golge; c.fillRect(0, 0, W, H);
  const yaz = (t, x, y, boy, { ag = 700, aile = 'Onest, system-ui, sans-serif', renk = '#fff', hiza = 'left', en = 1e4 } = {}) => { let b = boy; do { c.font = `${ag} ${b}px ${aile}`; b -= 2; } while (c.measureText(t).width > en && b > 20); c.fillStyle = renk; c.textAlign = hiza; c.fillText(t, x, y); };
  yaz('Kiloa', 84, 150, 46, { ag: 700 });
  yaz(donemAdi(o), 78, 330, 150, { ag: 600, aile: 'Unbounded, Onest, sans-serif', en: W - 160 });
  yaz(alti(o), 86, 404, 48, { ag: 600, renk: 'rgba(255,255,255,.92)' });
  const l = kutular(o, kilo), sutun = l.length === 1 ? 1 : 2, satir = Math.ceil(l.length / sutun), bh = 210, ar = 28, bw = (W - 168 - ar * (sutun - 1)) / sutun;
  let y = H - 110 - satir * bh - (satir - 1) * ar;
  const kutu = (x, yy, w, h, r) => { c.beginPath(); c.moveTo(x + r, yy); c.arcTo(x + w, yy, x + w, yy + h, r); c.arcTo(x + w, yy + h, x, yy + h, r); c.arcTo(x, yy + h, x, yy, r); c.arcTo(x, yy, x + w, yy, r); c.closePath(); };
  l.forEach(([deger, ad], i) => { const son = i === l.length - 1 && l.length % sutun, w = son ? W - 168 : bw, x = 84 + (i % sutun) * (bw + ar), yy = y + Math.floor(i / sutun) * (bh + ar); c.fillStyle = 'rgba(12,18,46,.5)'; kutu(x, yy, w, bh, 44); c.fill(); yaz(deger, x + 40, yy + 112, 82, { ag: 700, en: w - 76 }); yaz(ad, x + 42, yy + 168, 38, { ag: 600, renk: 'rgba(255,255,255,.88)', en: w - 76 }); });
  if (yemek) {
    const r = 92, cx = 84 + r, cy = y - 60 - r; if (foto) { c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(cx, cy, r - 8, 0, 7); c.clip(); const q = Math.max((2 * r) / foto.width, (2 * r) / foto.height); c.drawImage(foto, cx - (foto.width * q) / 2, cy - (foto.height * q) / 2, foto.width * q, foto.height * q); c.restore(); }
    const tx = foto ? cx + r + 34 : 90; yaz('Soframın yıldızı', tx, cy - 14, 38, { ag: 600, renk: 'rgba(255,255,255,.88)' }); yaz(yemek.ad, tx, cy + 44, 56, { ag: 700, en: W - tx - 84 });
  }
  return new Promise((ok) => tuval.toBlob((q) => ok(q), 'image/png'));
}
