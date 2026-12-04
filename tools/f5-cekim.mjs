#!/usr/bin/env node
// Tasarım onayı görüntüleri: Z6-F5 beden takvimi ekranı (ANA_PLAN §2.5). Profiller tools/profiller.mjs'ten:
//   yapay : "beden-yapay" + üç eski ölçüm günü ve 60 günlük tartı (kişisel oranlı takvim; yapay ölçüler, kimsenin değil)
//   yeni  : "yeni" (beden ölçüsü yok, takvim gizli)
//   artis : "beden-yapay" + son 30 günde artan tartı (takvim gizli, tür kartında "…; ölçtükçe takvim belirir")
//   sabit : "beden-yapay" + 50 gün sabit tartı (takvim gizli, "…; kilo verdikçe takvim belirir")
// 360×780 ve 412×915 px, Gece ve Gün. Alt sayfanın görünür kelime sayısı da yazılır (K8a ≤ 150).
//   node tools/f5-cekim.mjs          → docs/tasarim/onay/1.15.0/f5/f5-<yer>-<profil>-<360|412>-<gece|gun>.png
//   node tools/f5-cekim.mjs sayfa    → yalnız adı verilen önekle başlayan yerler
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const secili = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1.15.0', 'f5');
await mkdir(CIKTI, { recursive: true });

// Kişisel oran: son ölçümden (BEDEN_YAPAY) 56, 35 ve 14 gün önce, kilo farkıyla orantılı büyük ölçüler
const KISISEL = `
  const ilk = s.olcum[0].t, Y = s.olcum[0];
  const ekTarti = [];
  for (let g = 60; g >= 1; g--) ekTarti.push({ t: st.gunEkle(ilk, -g), kg: Math.round((120 + g * 0.075) * 10) / 10 });
  s.tarti = [...ekTarti, ...s.tarti];
  const oran = { gogus: 0.8, karin: 1.1, pantolonBel: 0.9, kalca: 0.7, bel: 0.9 };
  s.olcum = [[-56, 4.2], [-35, 2.6], [-14, 1.1]].map(([g, kg]) => {
    const o = { t: st.gunEkle(ilk, g) };
    for (const [k, v] of Object.entries(Y)) if (k !== 't') o[k] = oran[k] ? Math.round((v + kg * oran[k]) * 10) / 10 : v;
    return o;
  }).concat(s.olcum);`;
// Kilo artıyor: son 30 gün 117,0 → 120,0 kg
const ARTIS = `
  const bugun = st.anahtar();
  s.tarti = Array.from({ length: 30 }, (_, i) => ({ t: st.gunEkle(bugun, -29 + i), kg: Math.round((117 + i * 0.1) * 10) / 10 }));`;
// Sabit kilo: 50 gün 119,0 kg (kalan cm satırı "kilo verdikçe takvim belirir")
const SABIT = `
  const bugun = st.anahtar();
  s.tarti = Array.from({ length: 50 }, (_, i) => ({ t: st.gunEkle(bugun, -49 + i), kg: 119 }));`;
const PROFIL = { yapay: ['beden-yapay', KISISEL], yeni: ['yeni', ''], artis: ['beden-yapay', ARTIS], sabit: ['beden-yapay', SABIT] };
const GENISLIK = [[360, 780], [412, 915]];
const bekleAc = (f) => `${f}; await new Promise((r) => setTimeout(r, 500));`;
const YERLER = [
  // Tür kartı satırı: üst (H&M), jean (H&M); yeni kullanıcıda kart ölçü ister, takvim satırı yok
  { id: 'kart-ust', profiller: ['yapay', 'yeni', 'artis', 'sabit'], ac: `m.bedenAsistaniAc({ tur: 'ust' })`, hedef: '.beden-sayfa .beden-takvim-satir, .beden-sayfa .beden-k' },
  { id: 'kart-jean', profiller: ['yapay', 'yeni'], ac: `m.bedenAsistaniAc({ tur: 'jean' })`, hedef: '.beden-sayfa .beden-takvim-satir, .beden-sayfa [data-pantolon-cagri], .beden-sayfa .beden-k' },
  // Alt sayfa: dokunarak açılır (yeni profilde doğrudan; satır yok)
  { id: 'sayfa', profiller: ['yapay'], ac: bekleAc(`m.bedenAsistaniAc({ tur: 'ust' })`) + ` document.querySelector('[data-takvim-ac]').click();`, hedef: '.beden-takvim-sayfa .sayfa-govde', blok: 'start', kelime: true },
  { id: 'sayfa-alt', profiller: ['yapay'], ac: `m.bedenTakvimiAc({ tur: 'ust' })`, hedef: '.beden-takvim-sayfa .g-lejant', blok: 'end' },
  { id: 'sayfa', profiller: ['yeni'], ac: `m.bedenTakvimiAc()`, hedef: '.beden-takvim-sayfa .sayfa-govde', blok: 'start', kelime: true },
  // Kutlama köprüsü: H&M üst bir beden indi (kayıtlı geçiş bir büyük beden), "Bir beden küçüldün!" + sonraki bedene kalan
  { id: 'kutlama', profiller: ['yapay'], ac: `const t = m.tumTablolar().find((x) => x.id === 'hm-e-ust'); const r = m.oner(t);
      st.store.guncelle((s) => { s.beden = { ...(s.beden || {}), gecis: { 'hm-e-ust': r.i + 1 }, gecisSurum: 2 }; }); m.gecisKontrol();`, hedef: '.rozet-kutlama' },
].filter((y) => !secili.length || secili.some((s) => y.id.startsWith(s)));

const KELIME = `return (() => { const k = document.querySelector('.beden-takvim-sayfa .sayfa-govde'); if (!k) return null;
  const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n = 0;
  for (let d = w.nextNode(); d; d = w.nextNode()) { const e = d.parentElement; if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue; n += (d.nodeValue.match(/[\\p{L}\\p{N}][\\p{L}\\p{N}'’.,%-]*/gu) || []).length; }
  return n; })()`;

const t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 2 });
const { js, git, boyut } = t;
let n = 0, hata = 0;
const kelimeler = {};
for (const [g, h] of GENISLIK) {
  await boyut(g, h, 2, true);
  for (const tema of ['koyu', 'acik']) {
    const temaAd = tema === 'koyu' ? 'gece' : 'gun';
    for (const [pAd, [profil, ek]] of Object.entries(PROFIL)) {
      for (const y of YERLER) {
        if (!y.profiller.includes(pAd)) continue;
        await git(`/?hazirla=${++n}#/daha`);
        await bekle(300);
        await profilYukle(js, profil, tema);
        if (ek) await js(`const st = await import('/js/store.js'); st.store.guncelle((s) => { ${ek} });`);
        await git(`/?c=${++n}#/vucut`);
        await bekle(900);
        await js(`const m = await import('/js/bedenEkran.js'); const st = await import('/js/store.js'); ${y.ac}`);
        await bekle(900);
        for (let i = 0; i < 40 && !(await js(`return !!document.querySelector(${JSON.stringify(y.hedef)})`)); i++) await bekle(100);
        const ok = await js(`const e = document.querySelector(${JSON.stringify(y.hedef)}); if (e) e.scrollIntoView({ block: '${y.blok || 'center'}' }); return !!e`);
        await bekle(600);
        const ad = `f5-${y.id}-${pAd}-${g}-${temaAd}`;
        await writeFile(join(CIKTI, `${ad}.png`), await t.goruntu());
        if (y.kelime) kelimeler[`${pAd} ${g}`] = await js(KELIME);
        if (!ok) hata++;
        console.log(`  ${ok ? '✓' : '✗ (hedef yok)'} ${ad}`);
      }
    }
  }
}
console.log('Alt sayfa görünür kelime (≤ 150):', JSON.stringify(kelimeler));
if (Object.values(kelimeler).some((k) => k == null || k > 150)) hata++;
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
process.exit(hata || t.hatalar.length ? 1 : 0);
