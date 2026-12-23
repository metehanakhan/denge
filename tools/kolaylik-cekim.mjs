#!/usr/bin/env node
// Kolaylık turu (22 Aralık 2026): uygulamayı telefon boyutunda gerçek kullanım akışlarıyla gezer, her adımın görüntüsünü ve
// ölçümünü (küçük dokunma alanı, küçük yazı, düşük kontrast, kesilen metin, kelime sayısı) kaydeder.
//   node tools/kolaylik-cekim.mjs <once|sonra> [akis...] [--tema koyu|acik] [--genislik 390]
//   → docs/tasarim/onay/kolaylik/<evre>/<akis>-<sahne>-<genislik>-<tema>.png ve olcum-<genislik>-<tema>.json
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGenislik] = ['tema', 'genislik'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'kolaylik', evre);
await mkdir(CIKTI, { recursive: true });
const G = Number(sGenislik) || 390, Y = G <= 360 ? 640 : G >= 412 ? 915 : 844;

// Sayfada çalışır: en üstteki katmanda (alt sayfa, anlatım, yoksa ekran) ölçüm
function olc() {
  const gor = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05 && !e.closest('[hidden], [aria-hidden="true"]'); };
  const kok = [...document.querySelectorAll('.hikaye, .sayfa-arka:not(.kapaniyor) .sayfa, .kurulum')].at(-1) || document.body;
  const ad = (e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 46) + ' <' + e.tagName.toLowerCase() + (e.className && e.className.baseVal === undefined ? '.' + String(e.className).split(/\s+/).slice(0, 3).join('.') : '') + '>';
  // Dokunma alanı: ::after / ::before ile büyütülmüş olabilir; merkezden 21 px ötesi hâlâ aynı öğe mi diye bakılır
  const kucuk = [...kok.querySelectorAll('button, a[href], input, select, [role="button"], summary')].filter(gor).map((e) => {
    const r = e.getBoundingClientRect(); let w = r.width, h = r.height;
    for (const y of ['::before', '::after']) { const c = getComputedStyle(e, y); if (c.content !== 'none' && c.position === 'absolute') { w = Math.max(w, parseFloat(c.width) || 0); h = Math.max(h, parseFloat(c.height) || 0); } }
    return { ad: ad(e), w: Math.round(w), h: Math.round(h) };
  }).filter((x) => x.h < 40 || x.w < 40);
  const renk = (s) => { const m = s.match(/[\d.]+/g); if (!m) return null; if (/color\(srgb/.test(s)) return [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1].map(Number); return [+m[0], +m[1], +m[2], m[3] == null ? 1 : +m[3]]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const zemin = (e) => { let st = []; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.backgroundImage !== 'none') return null; const z = renk(c.backgroundColor); if (z && z[3] > 0) { st.push(z); if (z[3] >= 1) break; } } let r = st.length && st.at(-1)[3] >= 1 ? st.pop() : renk(getComputedStyle(document.body).backgroundColor) || [255, 255, 255, 1]; for (const z of st.reverse()) r = [0, 1, 2].map((i) => z[i] * z[3] + r[i] * (1 - z[3])); return r; };
  const yazi = [], kontrast = [], kesik = [];
  const y = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
  let kelime = 0;
  for (let n = y.nextNode(); n; n = y.nextNode()) {
    const t = n.nodeValue.trim(), e = n.parentElement;
    if (!t || !e || !gor(e) || e.closest('script, style')) continue;
    const r = e.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1) continue;
    kelime += (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu) || []).length;
    const c = getComputedStyle(e), px = parseFloat(c.fontSize);
    if (px < 12 && !e.closest('svg')) yazi.push({ t: t.slice(0, 40), px: +px.toFixed(1) });
    const f = renk(c.color), z = zemin(e);
    if (f && z && !e.closest('svg')) { const o = f[3] < 1 ? [0, 1, 2].map((i) => f[i] * f[3] + z[i] * (1 - f[3])) : f; const [a, b] = [lum(o), lum(z)].sort((p, q) => q - p); const k = (a + 0.05) / (b + 0.05); if (k < 4.5 && !(px >= 24 && k >= 3)) kontrast.push({ t: t.slice(0, 40), k: +k.toFixed(2), px }); }
    if (c.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) kesik.push(t.slice(0, 60));
  }
  const tekil = (l) => [...new Map(l.map((x) => [JSON.stringify(x), x])).values()].slice(0, 40);
  const g = kok === document.body ? document.documentElement : kok.querySelector('.sayfa-govde') || kok;
  return { kelime, boy: Math.round(g.scrollHeight), gorunen: Math.round(g.clientHeight), tasma: document.documentElement.scrollWidth > innerWidth, dugme: kok.querySelectorAll('button, a[href]').length, kucuk: tekil(kucuk), yazi: tekil(yazi), kontrast: tekil(kontrast), kesik: tekil(kesik) };
}

// Sayfada çalışır: görünen grafiklerde yazı taşması, yazı çakışması, NaN ve boş grafik
function grafikOlc() {
  const l = [], gor = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  for (const s of document.querySelectorAll('svg.g-svg, svg.g-mini, .beden-gecmis svg, .bu-hafta .deger')) {
    if (!gor(s)) continue;
    const kap = s.closest('.sayfa') || s.closest('.kart, .g-kart, .uclu-ist > div') || document.body, k = (s.closest('.uclu-ist > div') || kap).getBoundingClientRect(), b = s.getBoundingClientRect();
    const ad = (s.closest('[class*="data-"], [data-tur]')?.dataset.tur || s.closest('.sayfa')?.querySelector('h2')?.textContent || '') + '/' + (s.getAttribute('aria-label') || s.textContent || '').slice(0, 30);
    if (/NaN|undefined|Infinity/.test(s.outerHTML)) l.push(ad + ' NaN');
    if (b.right > k.right + 0.5 || b.left < k.left - 0.5) l.push(`${ad} çizim kutudan taşıyor ${Math.round(b.right - k.right)}`);
    if (s.tagName === 'DIV') { if (s.scrollWidth > s.clientWidth + 1) l.push(`${ad} yazı sığmıyor +${s.scrollWidth - s.clientWidth}`); continue; }
    const T = [...s.querySelectorAll('text')].filter((t) => { for (let e = t; e && e !== s; e = e.parentElement) if (+getComputedStyle(e).opacity < 0.05) return false; return t.textContent.trim(); }).map((t) => ({ t: t.textContent, r: (t.closest('.g-balon, .ilg-hap') || t).getBoundingClientRect() }));
    for (const x of T) if (x.r.right > k.right - 4 || x.r.left < k.left + 4) l.push(`${ad} yazı kenarda: "${x.t}" sağ ${Math.round(k.right - x.r.right)} sol ${Math.round(x.r.left - k.left)}`);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i].r, c = T[j].r; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 3 && c.top < a.bottom - 3) l.push(`${ad} çakışma: "${T[i].t}" × "${T[j].t}"`); }
  }
  return [...new Set(l)];
}

const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
const { js, git, boyut } = t;
const st = "const S = await import('/js/store.js'); const a = S.anahtar();";
let n = 0;

for (const tema of ['koyu', 'acik'].filter((x) => !sTema || x === sTema)) {
  const rapor = {};
  const cek = async (ad, { tam = false } = {}) => {
    for (let i = 0; i < 30 && !(await js("return [...document.querySelectorAll('img')].filter((i) => i.offsetParent && i.loading !== 'lazy').every((i) => i.complete) && !document.querySelector('.iskelet')")); i++) await bekle(100);
    if (tam) {
      const h = Math.min(await js("const s = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa-govde')].at(-1); return Math.ceil(s ? s.scrollHeight + 150 : document.documentElement.scrollHeight)"), 5000);
      await boyut(G, Math.max(h, Y), 2, true); await bekle(500);
    }
    await writeFile(join(CIKTI, `${ad}-${G}-${tema}.png`), await t.goruntu());
    if (tam) { await boyut(G, Y, 2, true); await bekle(200); }
    rapor[ad] = await js(`return (${olc})()`);
  };
  // Gerçek dokunuş gibi: öğe görünür olmalı; bulunamazsa uyarı
  const dokun = async (s, sure = 650) => { const v = await js(`const e = [...document.querySelectorAll(${JSON.stringify(s)})].filter((x) => x.getClientRects().length).at(-1); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true;`); if (!v) console.log(`  ! ${tema}: bulunamadı ${s}`); await bekle(sure); return v; };
  const yaz = (s, v) => js(`const e = [...document.querySelectorAll(${JSON.stringify(s)})].at(-1); if (!e) return; e.focus(); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true }));`).then(() => bekle(500));
  const kapat = async () => { await js("for (let i = 0; i < 6; i++) { const h = document.querySelector('.hikaye:not(.kapaniyor) .hk-kapat'); const k = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa [data-kapat]')].at(-1); if (h) h.click(); else if (k) k.click(); else break; await new Promise((r) => setTimeout(r, 300)); }"); await bekle(200); };
  const profil = async (ad) => { await git('/?hazirla#/daha'); await profilYukle(js, ad, tema); };
  const ac = async (rota) => { await git(`/?c=${++n}#/${rota}`); await bekle(900); };
  const asagi = async (s) => { await js(`document.querySelector(${JSON.stringify(s)})?.scrollIntoView({ block: 'center' })`); await bekle(300); };

  const AKIS = {
    async ekranlar() {
      for (const p of ['yeni', 'demo']) { await profil(p); for (const r of ['bugun', 'ogunler', 'ilerleme', 'vucut', 'daha']) { await ac(r); await cek(`ekran-${r}-${p}`); await cek(`ekran-${r}-${p}-tam`, { tam: true }); } }
      for (const s of ['kilo', 'beslenme', 'vucut']) { await ac(`ilerleme?sekme=${s}`); await cek(`ekran-ilerleme-${s}-demo-tam`, { tam: true }); }
    },
    async yemek() {
      await profil('demo'); await ac('bugun');
      await dokun('.menu-arti'); await cek('yemek-1-arti');
      await dokun('[data-hizli="ogun"]', 1500); await cek('yemek-2-secici'); await cek('yemek-2-secici-tam', { tam: true });
      await yaz('[data-ara]', 'mercimek'); await cek('yemek-3-arama');
      await yaz('[data-ara]', '2 yumurta, 1 simit, 2 çay'); await cek('yemek-3b-miktarli-arama');
      if (await js("return !!document.querySelector('[data-anla-ekle]')")) { await dokun('[data-anla-ekle]', 600); await cek('yemek-3c-miktarli-eklendi'); }
      await yaz('[data-ara]', 'mercimek');
      await dokun('.sayfa [data-besin]', 1200); await cek('yemek-4-ayrinti');
      await kapat(); await ac('ogunler'); await dokun('[data-ekle="aksam"]', 1200);
      await yaz('[data-ara]', 'zzqx'); await cek('yemek-5-bulunamadi');
      await dokun('[data-temizle]'); await dokun('[data-tek-ac]'); await yaz('[data-tek]', '2 yumurta, 1 simit, 2 çay, xyz'); await dokun('[data-ayir]'); await cek('yemek-6-tek-satir');
      await kapat(); await ac('ogunler');
      await js(`${st} const m = await import('/js/yemekSec.js'); m.porsiyonAc(m.besinBul('pilav') || m.besinBul('kuru-fasulye'), { tarih: a, ogun: 'ogle' });`); await bekle(900); await cek('yemek-7-porsiyon', { tam: true });
      await kapat(); await js(`${st} const m = await import('/js/yemekSec.js'); m.hizliEkleAc({ tarih: a, ogun: 'ogle' });`); await bekle(700); await cek('yemek-8-hizli-kalori');
      await kapat(); await dokun('[data-kayit]', 900); await cek('yemek-9-duzenle');
      await kapat(); await dokun('[data-menu]', 700); await cek('yemek-10-ogun-menusu');
      await kapat(); await dokun('.mt-kapak[data-menuler]', 900); await cek('yemek-11-menuler');
    },
    async kayit() {
      await profil('demo'); await ac('bugun');
      const say = (f) => js(`${st} const s = await import('/js/sayfalar.js'); s.${f};`).then(() => bekle(700));
      await say('tartiAc(a)'); await cek('kayit-tarti');
      await yaz('.sayfa [data-kg]', '9'); await dokun('.sayfa [data-kaydet]', 400); await cek('kayit-tarti-hatali');
      await yaz('.sayfa [data-kg]', '105,2'); await dokun('.sayfa [data-kaydet]', 500); await cek('kayit-tarti-sonra');
      await say('tartiAc(a)'); await yaz('.sayfa [data-kg]', '65'); await dokun('.sayfa [data-kaydet]', 400); await cek('kayit-tarti-uzak'); await kapat();
      await say('hareketAc(a)'); await cek('kayit-hareket'); await kapat();
      await say('adimAc(a)'); await cek('kayit-adim'); await kapat();
      await say('suAyarAc()'); await cek('kayit-su-ayar'); await kapat();
      await ac('bugun'); await dokun('.menu-arti'); await dokun('[data-hizli="su"]', 500); await cek('kayit-su-sonra');
      await js(`const u = await import('/js/ui.js'); u.takvimAc({ max: '2099-01-01', baslik: 'Hangi gün?' });`); await bekle(500); await cek('kayit-takvim'); await kapat();
      await js(`${st} const v = await import('/js/views/vucut.js'); v.bolgeAc(v.TEMEL_BOLGELER[0], { sirali: true, liste: v.TEMEL_BOLGELER });`); await bekle(1000); await cek('kayit-olcu');
      await kapat();
      for (const x of ['tansiyon', 'uyku', 'nabiz']) { await js(`const m = await import('/js/saglikEkran.js'); m.saglikAc('${x}');`); await bekle(800); await cek('kayit-' + x); await kapat(); }
    },
    async ayarlar() {
      await profil('demo');
      await ac('daha');
      const l = await js("return [...document.querySelectorAll('#icerik [data-e]')].map((x) => x.dataset.e)");
      for (const e of [...new Set(l)]) { await ac('daha'); await dokun(`#icerik [data-e="${e}"]`, 900); await cek('ayar-' + e); if (await js("const g = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa-govde')].at(-1); return !!g && g.scrollHeight > g.clientHeight + 40")) await cek('ayar-' + e + '-tam', { tam: true }); await kapat(); }
    },
    // İkinci tur: menülerden açılan öteki iç sayfalar (yalnız açılış görüntüsü)
    async icsayfa() {
      await profil('demo'); await ac('bugun');
      const L = [['saglik-sec', 'saglikEkran.js', 'saglikSecAc()'], ['tansiyon', 'saglikEkran.js', "saglikAc('tansiyon')"], ['uyku', 'saglikEkran.js', "saglikAc('uyku')"], ['nabiz', 'saglikEkran.js', "saglikAc('nabiz')"], ['tahlil', 'saglikEkran.js', "saglikAc('tahlil')"], ['form', 'saglikEkran.js', "saglikAc('form')"], ['yagtarti', 'saglikEkran.js', "saglikAc('yag')"],
        ['yagayrinti', 'views/vucut.js', 'yagAyrintisiAc()'], ['hafta', 'program.js', 'haftaOzetiAc()'], ['gunsonu', 'program.js', 'gunuTamamlaAc()'], ['rozetler', 'rozet.js', 'rozetlerAc()'], ['plan30', 'planEkran.js', 'planAc()'], ['gunsayfasi', 'planEkran.js', 'gunSayfasiAc()'], ['iceaktar', 'views/plan.js', 'iceAktarAc()'],
        ['karsilastir', 'fotoEkran.js', 'karsilastirAc()'], ['soru', 'tur.js', "soruAc('trend')"], ['urunbak', 'bedenEkran.js', "urunBakAc('ust')"], ['takvimbeden', 'bedenEkran.js', 'bedenTakvimiAc()'], ['tarifyeni', 'tarifEkran.js', 'tarifAc()'], ['alisveris', 'haftalikEkran.js', 'alisverisAc()'], ['yedek', 'sayfalar.js', 'yedekAl()'], ['hcbilgi', 'hcEkran.js', 'hcAc()']];
      for (const [ad, dosya, f] of L) { try { await js(`const m = await import('/js/${dosya}'); m.${f};`); await bekle(900); if (ad === 'hcbilgi') await dokun('[data-hc-bilgi="oncelik"]', 700); await cek('ic-' + ad); } catch (e) { console.log(`  ! ic-${ad}: ${e.message}`); } await kapat(); }
      await js("const P = await import('/js/plan.js'); const v = await import('/js/views/plan.js'); v.planimAc();"); await bekle(700); await dokun('[data-pl-olustur]', 1500); await cek('ic-planonizle');
      await dokun('.sayfa .dugme:not(.hayalet):not(.ikincil-d)', 1500); await cek('ic-planim'); await kapat();
      await ac('ilerleme'); await js("document.querySelector('[data-duzenle], [data-ayrinti]')?.click()"); await bekle(900); await cek('ic-ilerleme');
    },
    // Grafik turu (22 Aralık 2026): her grafik boş / tek / seyrek / çok veriyle, dönem değişince ve dokununca. Her sahnede
    // yazı taşması ve çakışması gerçek tarayıcı ölçüsüyle denetlenir (konsola "grafik!" satırı).
    async grafik() {
      const M = (dosya, f) => js(`${st} const m = await import('/js/${dosya}'); m.${f};`);
      const dok = async (sec, oran = 0.5) => { const v = await js(`const s = [...document.querySelectorAll(${JSON.stringify(sec)})].filter((x) => x.getClientRects().length).at(-1); if (!s) return false; s.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 300)); const b = s.getBoundingClientRect(); const o = { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: b.left + b.width * ${oran}, clientY: b.top + b.height / 2 }; s.dispatchEvent(new PointerEvent('pointerdown', o)); return true;`); if (!v) console.log('  ! grafik yok: ' + sec); await bekle(250); };
      const birak = () => js("document.querySelectorAll('svg[data-g-etkilesim]').forEach((s) => s.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })));");
      const sahne = async (ad, tam) => {
        await cek('grafik-' + ad, { tam });
        for (const x of await js(`return (${grafikOlc})()`)) console.log(`  grafik! ${G} ${ad}: ${x}`);
      };
      const veri = (kod) => js(`const S = await import('/js/store.js'); S.store.guncelle((s) => { ${kod} });`);
      for (const p of ['yeni', 'tarti-1', 'demo']) { await profil(p); for (const s of ['ozet', 'kilo', 'beslenme', 'vucut']) { await ac('ilerleme?sekme=' + s); await sahne(`${p}-${s}`, true); } }
      await ac('bugun'); await sahne('demo-bugun');
      // Kilo: dönemler ve dokunma
      await ac('ilerleme?sekme=kilo'); await dok('[data-kilo-grafik] svg', 0.4); await sahne('kilo-dokun'); await birak(); await bekle(300); await sahne('kilo-birak');
      for (const d of ['1A', '1Y']) { await js(`document.querySelector('[data-g-donem="${d}"]')?.click()`); await bekle(900); await sahne('kilo-' + d.toLowerCase()); }
      await js(`document.querySelector('[data-g-donem="1A"]')?.click()`); await bekle(500); await js(`document.querySelector('[data-g-kaydir="-1"]')?.click()`); await bekle(900); await sahne('kilo-onceki');
      await ac('ilerleme?sekme=beslenme'); await dok('[data-kalori-grafik] svg', 0.3); await sahne('kalori-dokun');
      await js("document.querySelectorAll('[data-ayrinti]').forEach((d) => { d.open = true; })"); await bekle(700); await asagi('[data-ekmek-grafik]'); await dok('[data-seker-grafik] svg', 0.2); await sahne('cay');
      await ac('ilerleme?sekme=vucut'); await js("document.querySelectorAll('[data-ayrinti]').forEach((d) => { d.open = true; })"); await bekle(700); await dok('[data-olcu-grafik] svg', 0.5); await sahne('olcu-dokun');
      await dok('[data-hareket-grafik] svg', 0.2); await sahne('hareket-dokun');
      await veri("s.hcGosterge = { ...(s.hcGosterge || {}), spo2: Array.from({ length: 12 }, (_, i) => ({ t: S.gunEkle(S.anahtar(), i - 11), deger: 96 - (i % 4) * 0.7 })) }; s.saglikVeri = s.saglikVeri || {}; s.saglikVeri.yagTarti = Array.from({ length: 9 }, (_, i) => ({ t: S.gunEkle(S.anahtar(), i * 4 - 32), yuzde: 34 - i * 0.3 })); const g = s.gunler[S.anahtar()]; if (g) g.adimSaatlik = Array.from({ length: 24 }, (_, i) => (i > 6 && i < 14 ? 400 + i * 90 : 0));");
      await ac('bugun');
      for (const x of ['uyku', 'nabiz', 'tansiyon', 'yag']) { await M('saglikEkran.js', `saglikAc('${x}')`); await bekle(900); await sahne(x); await dok('.sayfa svg[data-g-etkilesim]', 0.45); await sahne(x + '-dokun');
        if (x === 'tansiyon') for (const d of ['1H', '3A']) { await js(`document.querySelector('[data-tn-donem="${d}"]')?.click()`); await bekle(700); await sahne('tansiyon-' + d.toLowerCase()); } await kapat(); }
      await M('adimEkran.js', 'adimDetayAc()'); await bekle(900); await sahne('adim', true); await dok('[data-adim-donem-g] svg', 0.2); await sahne('adim-dokun');
      await js("document.querySelector('[data-adim-donem=\"30\"]')?.click()"); await bekle(800); await dok('[data-adim-donem-g] svg', 0.6); await sahne('adim30'); await kapat();
      await M('program.js', 'haftaOzetiAc()'); await bekle(900); await dok('[data-hafta-kalori] svg', 0.2); await sahne('hafta-dokun'); await kapat();
      await js("const v = await import('/js/views/vucut.js'); v.bolgeAc('bel');").catch(() => {}); await bekle(1000); await asagi('.sayfa [data-grafik]'); await sahne('bolge'); await kapat();
      // Seyrek veri: tartılar aralıklı, uyku ve nabız az
      await veri("const T = s.tarti; s.tarti = T.filter((_, i) => i < 3 || i % 9 === 0 || i === T.length - 1); const v = s.saglikVeri; v.uyku = (v.uyku || []).filter((_, i, l) => i === l.length - 3 || i === l.length - 1); v.nabiz = (v.nabiz || []).slice(-1); v.tansiyon = (v.tansiyon || []).slice(-1);");
      for (const s of ['ozet', 'kilo']) { await ac('ilerleme?sekme=' + s); await sahne('seyrek-' + s, true); }
      await ac('bugun'); for (const x of ['uyku', 'nabiz', 'tansiyon']) { await M('saglikEkran.js', `saglikAc('${x}')`); await bekle(900); await sahne('seyrek-' + x); await kapat(); }
    },
    // Neler yeni karşılaması: bugünkü maddeler, bekleyen işler de girince dolu hâli, Hakkında'daki satırı
    async yenilik() {
      await profil('demo'); await ac('bugun');
      const N = "const N = await import('/js/surumNotlari.js');";
      await js(`${N} N.nelerYeniAc({ surum: '1.20.4' });`); await bekle(2200); await cek('yenilik-simdi'); await dokun('.ny-eylem .dugme', 600);
      await js(`${N} N.nelerYeniAc({ surum: '1.20.4', notlar: { '1.20.4': N.SURUM_NOTLARI['1.20.4'].map(({ bekliyor, ...m }) => m) } });`); await bekle(2200); await cek('yenilik-dolu'); await dokun('.ny-eylem .dugme', 600);
      await ac('daha'); await dokun('#icerik [data-e="hakkinda"]', 900); await cek('yenilik-hakkinda');
    },
    async kurulum() {
      await ac('bugun'); await js(`const { store } = await import('/js/store.js'); store.sifirla(); store.guncelle((s) => { s.profil.tema = '${tema}'; });`);
      await git(`/?c=${++n}#/`); await bekle(600);
      const once = Object.fromEntries(['hosgeldin', 'ad', 'cinsiyet', 'yas', 'boy', 'kilo', 'hedef', 'gun', 'saglik', 'hiz', 'plan'].map((e, i) => [e, async () => { await bekle(500); await cek(`kurulum-${String(i).padStart(2, '0')}-${e}`); }]));
      await kurulumuGec({ js, bekle }, { once });
      await bekle(1500); await cek('kurulum-12-ilk-bugun');
      await kapat(); await bekle(900); await cek('kurulum-13-sonraki');
    },
  };
  const birak = await saatSabitle(t, 13);
  for (const [ad, f] of Object.entries(AKIS)) if (!secili.length || secili.includes(ad)) { try { await f(); } catch (e) { console.log(`  ! ${ad}: ${e.message}`); } console.log(`  ${tema} ${ad} ✓`); }
  await birak();
  await writeFile(join(CIKTI, `olcum-${G}-${tema}${secili.length ? '-' + secili[0] : ''}.json`), JSON.stringify(rapor, null, 1));
}
console.log('konsol hatası:', t.hatalar.length, [...new Set(t.hatalar)].slice(0, 8).join('\n'));
await t.kapat();
