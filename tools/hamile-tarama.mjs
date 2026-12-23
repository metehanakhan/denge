#!/usr/bin/env node
// Sıra 0 (P0-1, güvenlik) metin taraması: "hamile" profiliyle (tools/profiller.mjs) bütün sekmeler, alt sayfalar, günün
// görevleri, rehberli programın bütün günleri, bütün hikâyeler ve bildirim metinleri taranır. Hamilelik ya da emzirme
// seçili kullanıcıya şunlar görünmemeli: kalori açığı, kcal için "kaldı", "aşma", kilo hedefi, haftalık kayıp tahmini, hız.
//   node tools/hamile-tarama.mjs            → bulgu varsa listeler, çıkış kodu 1
//   node tools/hamile-tarama.mjs --hepsi    → bulguları bağlamıyla (eşleşen satır) yazar
//   --kok <klasör>: başka bir kod ağacını sun (ör. değişiklikten önceki ağaç; karşılaştırma için)
// Program günleri: 3 (1. hafta), 8 ve 9 (2. hafta), 30 (5. hafta, rutin).
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { tara, ulasilir } from './hamile-yasak.mjs';

const argv = process.argv.slice(2);
const kokI = argv.indexOf('--kok');
const kok = kokI >= 0 ? argv.splice(kokI, 2)[1] : null;
const HEPSI = argv.includes('--hepsi');


const ac = (m, f) => `const m = await import('${m}'); const st = await import('/js/store.js'); const a = st.anahtar(); ${f};`;
const tikla = (e) => `document.querySelector('[data-e="${e}"]')?.click()`;
// tools/tasma-denetimi.mjs YERLER ile aynı yerler (orada dışa açık değil, modül yüklenince koşuyor)
const YERLER = [
  ['bugun', 'bugun'], ['ogunler', 'ogunler'], ['vucut', 'vucut'], ['daha', 'daha'],
  // Z2: İlerleme'nin dört sekmesi ayrı ayrı (kayıt modunda yolculuk, enerji dengesi, kas koruma ve bel ölçütleri gizli)
  ...['ozet', 'kilo', 'beslenme', 'vucut'].map((x) => [`ilerleme-${x}`, `ilerleme?sekme=${x}`]),
  ['yemek-ekle', 'ogunler', ac('/js/yemekSec.js', "m.yemekEkleAc({ tarih: a, ogun: 'ogle' })")],
  ['porsiyon', 'ogunler', ac('/js/yemekSec.js', "m.porsiyonAc(m.besinBul('mercimek-corbasi'), { tarih: a, ogun: 'ogle' })")],
  ['haftalik-ozet', 'bugun', ac('/js/program.js', 'm.haftaOzetiAc(a, { isaretle: false })')],
  ['program', 'daha', ac('/js/program.js', 'm.programAc()')],
  ...['hesap', 'profil', 'modlar', 'hatirlatma', 'hc', 'su', 'kartlar', 'hakkinda', 'gorunum', 'yardim'].map((e) => [e, 'daha', tikla(e)]),
  ['tarif', 'ogunler', ac('/js/tarifEkran.js', 'm.tarifAc()')],
  ['haftalik-menu', 'daha', ac('/js/haftalikEkran.js', 'm.haftalikMenuAc()')],
  ['adim', 'bugun', ac('/js/adimEkran.js', 'm.adimDetayAc(a)')],
  ['antrenman', 'vucut', ac('/js/antrenmanEkran.js', 'm.antrenmanAc(a)')],
  ['rapor', 'daha', ac('/js/raporEkran.js', 'm.raporAc()')],
  ['oneri-aksam', 'ogunler?oneri=aksam'],
  // Sıra 6: Planım (30 gün takvimi ve bugünün gün sayfası)
  ['planim-30gun', 'daha', ac('/js/planEkran.js', 'm.planAc()')],
  ['planim-gun', 'daha', ac('/js/planEkran.js', 'await m.gunSayfasiAc(a)')],
  // 119/plan: yeni Planım (yapay örnek plan, tests/veri/ornek-plan.md): plan yokken, bölümler, içe aktarma ve oluşturma önizlemesi
  ['planim-bos', 'bugun', ac('/js/plan.js', "m.planSil(); const v = await import('/js/views/plan.js'); v.planimAc()")],
  ...['bugun', 'ogunler', 'takviye', 'alisveris', 'asamalar', 'kurallar', 'tahlil', 'yogun-mod'].map((b) => [`planim-${b}`, 'bugun', ac('/js/plan.js', `const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); m.planKaydet(m.planCoz(md)); const v = await import('/js/views/plan.js'); v.planimAc({ bolum: '${b}' })`)]),
  ['planim-ice-aktar', 'bugun', ac('/js/views/plan.js', "m.iceAktarAc(); const md = await (await fetch('/tests/veri/ornek-plan.md')).text(); document.querySelector('[data-pl-yapistir]').value = md; document.querySelector('[data-pl-onizle]').click()")],
  ['planim-olustur', 'bugun', ac('/js/views/plan.js', 'm.olusturOnizle({})')],
  // Sıra 18 (Z6-F4): beden asistanı hamilelikte açık kalır; "Bu ürüne bak" ve sonucunda kilo dili olmamalı
  ['beden', 'daha', ac('/js/bedenEkran.js', 'm.bedenAsistaniAc()')],
  ['beden-urune-bak', 'daha', ac('/js/bedenEkran.js', `m.bedenAsistaniAc(); await new Promise((r) => setTimeout(r, 400));
    document.querySelector('[data-urune-bak]').click(); for (let i = 0; i < 40 && !document.querySelector('[data-ub-a]'); i++) await new Promise((r) => setTimeout(r, 100));
    for (const [sec, v] of [['[data-ub-a]', '53'], ['[data-ub-b]', '72']]) { const e = document.querySelector(sec); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }`)],
  // Beden asistanı sohbeti: hamilelikte karşılama ve kiloya/takvime dönük sorular sabit kural metnine döner
  ['beden-sohbet', 'daha', ac('/js/bedenEkran.js', `const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
    await m.bedenSohbetiAc(); await bekle(1800);
    for (const q of ['Ne zaman küçülürüm?', '10 kilo verince bedenim ne olur?', "Zara'da bedenim ne?", 'Mezuram yok, bedenimi bul', 'Mağazadayım', 'Hedefim M beden gömlek', 'Ruh hâlimi kaydet']) { if (!document.querySelector('[data-mb-soru]')) { await m.bedenSohbetiAc(); await bekle(1800); } const g = document.querySelector('[data-mb-soru]'); // "Mağazadayım" kendi ekranını açar, sohbet kapanır: yeniden aç
       g.value = q; g.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-mb-gonder]').click(); await bekle(4500); }`)],
  ['magaza', 'daha', ac('/js/bedenEkran.js', 'm.magazaAc()')],
  // "Bedenimi bul": hamilelikte giriş yok, tahmin yapılmaz; akış doğrudan açılsa da sonuç adımı yalnız "mezurayla" der
  ['beden-bul-sonuc', 'daha', ac('/js/bedenEkran.js', `await m.bedenimiBulAc(); await new Promise((r) => setTimeout(r, 400));
    for (let i = 1; i < 3; i++) { document.querySelector('.sayfa-arka:last-of-type [data-bb-ileri]').click(); await new Promise((r) => setTimeout(r, 200)); }`)],
];
const GUNLER = [3, 8, 9, 30];

const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 1, ...(kok ? { kok } : {}) });
const { js, git, kapat } = t;
const sonuc = [];
let n = 0;
const ekle = (yer, gun, metin) => { for (const b of tara(metin || '')) sonuc.push({ yer, gun, ...b }); };
const programGunu = (g) => `const st = await import('/js/store.js'); st.store.guncelle((s) => { s.program.baslangic = st.gunEkle(st.anahtar(), -${g - 1}); s.program.aktif = true; });`;
const gorunurMetin = `const gor = (e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden'; };
  const sayfa = [...document.querySelectorAll('.sayfa')].filter(gor).at(-1);
  const kok = sayfa || document.querySelector('#icerik');
  // aria-label metinleri de okunur (ekran okuyucu kullanıcısı da görür)
  const aria = [...kok.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join('\\n');
  return (kok.innerText || '') + '\\n' + aria;`;

for (const gun of GUNLER) {
  await git(`/?hazirla=${++n}#/daha`); await bekle(400);
  await profilYukle(js, 'hamile');
  await js(programGunu(gun));
  for (const [ad, rota, hazirla] of YERLER) {
    await git(`/?c=${++n}#/${rota}`); await bekle(600);
    if (hazirla) { try { await js(hazirla); } catch (e) { sonuc.push({ yer: ad, gun, ad: 'açılmadı', satir: String(e.message).slice(0, 80) }); continue; } await bekle(700); }
    ekle(ad, gun, await js(gorunurMetin));
  }
  // Günün bütün görevleri (Bugün yalnız sıradakini gösterir), görev "Nasıl?" metinleri, haftanın adı ve amacı
  ekle('gorevler', gun, await js(`const pr = await import('/js/program.js'); const st = await import('/js/store.js');
    const l = []; for (let i = 0; i < 7; i++) { const gg = pr.gununGorevleri(st.gunEkle(st.anahtar(), i)); if (!gg) continue;
      l.push(gg.baslik, gg.not || '', gg.hafta?.ad || '', gg.hafta?.amac || '', ...gg.gorevler.flatMap((g) => [pr.gorevMetni(g, st.anahtar()), g.nasil || ''])); }
    return l.join('\\n');`));
  // Bütün hikâyeler (başlık, metin, küçük not, düğme; çizimdeki yazılar dahil)
  for (const [id, metin] of Object.entries(await js(`const H = await import('/js/hikayeler.js'); const ks = H.konular(); const o = {};
    const duz = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; d.querySelectorAll('text, tspan').forEach((x) => x.after('\\n')); return d.textContent; };
    for (const [id, k] of Object.entries(ks)) o[id] = (k.kartlar || []).flatMap((c) => [c.baslik, c.metin, c.kucuk || '', c.eylem?.ad || '', duz(typeof c.gorsel === 'string' ? c.gorsel : '')]).join('\\n');
    return o;`))) if (ulasilir(id)) ekle('hikaye:' + id, gun, metin);
  // Kurulumdaki "Nasıl hesapladık?" ve plan özeti, kurulum taslağıyla (aynı profil)
  for (const [id, metin] of Object.entries(await js(`const H = await import('/js/hikayeler.js'); const c = await import('/js/calc.js'); const st = await import('/js/store.js');
    const p = { ...st.store.get().profil }; const ks = H.konular({ p, pl: c.plan({ ...p, uyarlanabilir: false }) }); const o = {};
    for (const id of ['kurulum-hesap', 'plan-ozet', 'sozluk-kcal']) o[id] = (ks[id]?.kartlar || []).flatMap((k) => [k.baslik, k.metin, k.kucuk || '']).join('\\n');
    return o;`))) ekle('kurulum-hikaye:' + id, gun, metin);
}
// Rehberli programın bütün günleri (Başlangıç programı sayfası her günü listeler; burada ayrıca 1–35. gün)
ekle('program-tum', 0, await js(`const pr = await import('/js/program.js'); const st = await import('/js/store.js'); const b = st.store.get().program.baslangic;
  const l = []; for (let i = 0; i < 35; i++) { const gg = pr.gununGorevleri(st.gunEkle(b, i)); if (!gg) continue; l.push(gg.baslik, gg.not || '', gg.hafta?.amac || '', ...gg.gorevler.flatMap((g) => [g.metin, g.nasil || ''])); }
  return l.join('\\n');`));
// Bildirim metinleri (planlanacak hatırlatmalar; web'de eklenti yoksa yalnız metinleri üretilir)
ekle('bildirim', 0, await js(`const b = await import('/js/bildirim.js'); return b.bildirimPlani(new Date(), 14).flatMap((x) => [x.baslik, x.metin]).join('\n');`).catch((e) => 'bildirim açılmadı: ' + e.message));
// Rapor (yazdırılabilir HTML)
for (const ay of [1, 3]) ekle('rapor-html-' + ay, 0, await js(`const r = await import('/js/rapor.js'); const d = document.createElement('div');
  d.innerHTML = r.raporHtml(r.raporVerisi(${ay})); return d.textContent.replace(/\s{2,}/g, '\n');`).catch((e) => 'rapor açılmadı: ' + e.message));
// 118/saglik: asistanın sağlık bilgisi cevapları (kart metinleri ve çipler dahil), hamile profiliyle
ekle('mebra-saglik', 0, await js(`const M = await import('/js/mebra.js'); const st = await import('/js/store.js'); const l = [];
  for (const q of ${JSON.stringify(['Hangi tahlilleri yaptırmalıyım?', 'Kontrollerim', 'HbA1c nedir?', 'Açlık şekeri kaç olmalı?', 'Kolesterol testi nedir?', 'Tansiyon kaç olmalı?', 'Tansiyon nasıl doğru ölçülür?', 'TSH nedir?', 'Yağlı karaciğer nedir?', 'Böbrek testleri neler?', 'D vitamini testi gerekli mi?', 'B12 eksikliği nedir?', 'Ferritin nedir?', 'Ürik asit nedir?', 'Uyku apnesi belirtileri neler?', 'Bel çevresi neden önemli?', 'Bel boy oranı nedir?', 'Klinik obezite nedir?', 'Ozempic kullansam mı?', 'Detoks çayı işe yarar mı?', 'Takviye almalı mıyım?', 'Kilo verince ilacım değişir mi?', 'Şeker hastasıyım, diyete başlayabilir miyim?', 'Ne zaman doktora gitmeliyim?', 'Sebepsiz kilo kaybediyorum', 'Ayaklarım şişiyor', 'Sürekli susuyorum', 'Göğsüm ağrıyor', 'Sağlık dersi', 'Sıradaki sağlık dersi'])}) {
    const c = M.cevapla(q, st.store.get(), {}); const w = c.w || {};
    l.push(c.metin, w.baslik || '', w.etiket || '', w.neden || '', w.devam || '', w.dene || '', ...(w.satirlar || []).flat(), ...c.ciplar);
  }
  return l.join('\\n');`).catch((e) => 'mebra sağlık açılmadı: ' + e.message));

// Aynı satırı günler arasında birleştir
const grup = new Map();
for (const s of sonuc) { const k = `${s.yer} | ${s.ad} | ${s.satir}`; if (!grup.has(k)) grup.set(k, { ...s, gunler: [] }); grup.get(k).gunler.push(s.gun); }
if (grup.size) {
  console.log(`Hamile taraması: ${grup.size} bulgu`);
  for (const [, s] of grup) console.log(`  ✗ ${s.yer} [${s.ad}] ${HEPSI ? s.satir : s.satir.slice(0, 90)}  (gün ${[...new Set(s.gunler)].join(', ')})`);
} else console.log(`Hamile taraması temiz (${YERLER.length} yer + görevler + hikâyeler × ${GUNLER.length} program günü, program, bildirim, rapor)`);
if (t.hatalar.length) console.log('Konsol hatası:', [...new Set(t.hatalar)].slice(0, 5).join(' | '));
await kapat();
process.exit(grup.size ? 1 : 0);
