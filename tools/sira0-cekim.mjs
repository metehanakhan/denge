#!/usr/bin/env node
// Sıra 0 (P0-1, hamilelik ve emzirme) önce/sonra görüntüleri. Profil yalnız tools/profiller.mjs'teki yapay "hamile".
//   node tools/sira0-cekim.mjs <once|sonra> [ekran…] [--kok <kod ağacı>] [--klasor <alt>] [--genislik 360|390|412] [--tema gece|gun]
//   → docs/tasarim/onay/sira0/<ekran>-<evre>-<genişlik>-<gece|gun>-hamile.png
// Ekranlar: kurulum-saglik, kurulum-plan, bugun, ogunler, ilerleme, olcum (tam sayfa) ve kalori-hikaye (Kalori (?)
// hikâyesinin kişisel kartı), kalori-bilgi ("Kalori nedir?" bilgi kartının kişisel kartı).
// --kok: başka bir kod ağacını sun (ör. değişiklikten önceki commit'in git archive çıktısı; "önce" için).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle, HAMILE_PROFIL, HAMILE_TARTI } from './profiller.mjs';
import { kurulumuGec } from './kurulum-gec.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sGenislik, sTema, sKlasor] = ['kok', 'genislik', 'tema', 'klasor'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira0-cekim.mjs <once|sonra> [ekran…] [--kok <ağaç>]'); process.exit(2); }
// --klasor: alt klasör (ör. 115 → docs/tasarim/onay/sira0/115/, on/1.15.0 dalının görüntüleri)
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira0', ...(sKlasor ? [sKlasor] : []));
await mkdir(CIKTI, { recursive: true });

const EKRANLAR = ['kurulum-saglik', 'kurulum-plan', 'bugun', 'ogunler', 'ilerleme', 'olcum', 'kalori-hikaye', 'kalori-bilgi'].filter((e) => !secili.length || secili.includes(e));
const ROTA = { bugun: 'bugun', ogunler: 'ogunler', ilerleme: 'ilerleme', olcum: 'vucut' };
const HIKAYE = { 'kalori-hikaye': ['sozluk-kcal', 3], 'kalori-bilgi': ['kalori', 3] };
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
// Kurulum yanıtları: "hamile" profiliyle aynı yapay kişi
const KURULUM = { ad: 'Deniz', cins: 'k', yas: HAMILE_PROFIL.yas, boy: HAMILE_PROFIL.boy, kilo: HAMILE_TARTI[0], hedef: HAMILE_PROFIL.hedefKilo, akt: String(HAMILE_PROFIL.aktivite), saat: 'yok', deneyim: 'yok' };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const dosya = (e, g, tema) => join(CIKTI, `${e}-${evre}-${g}-${tema}-hamile.png`);
// Tam sayfa: görünüm yüksekliği sayfa yüksekliğine çekilir (en çok 4.000 px), görüntü alınır, eski boy geri gelir
async function tamSayfa(g) {
  await js(`document.documentElement.classList.add('hareketsiz'); window.scrollTo(0, 0)`);
  const h = Math.min(4000, await js('return Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight))'));
  await boyut(g, Math.max(YUKSEKLIK[g], h), 2, true); await bekle(700);
  const png = await t.goruntu();
  await boyut(g, YUKSEKLIK[g], 2, true);
  return png;
}
const temaKodu = (tema) => (tema === 'gece' ? 'koyu' : 'acik');

for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  // Kurulum: sağlık ekranında "Hamileyim ya da emziriyorum" seçili; planın hazır ekranı
  for (const e of EKRANLAR.filter((x) => x.startsWith('kurulum-'))) {
    await git(`/?c=${++n}#/`);
    await js(`const { store } = await import('/js/store.js'); store.sifirla(); store.guncelle((s) => { s.profil.tema = '${temaKodu(tema)}'; }); try { localStorage.removeItem('denge.kurulum'); } catch {}`);
    await git(`/?c=${++n}#/`);
    if (e === 'kurulum-saglik') {
      // Sağlık ekranına gelince "Hamileyim ya da emziriyorum" seçilir, görüntü alınır ve geçiş durdurulur (1.14 ve 1.15 akışı)
      const DUR = new Error('dur');
      await kurulumuGec({ js, bekle }, { ...KURULUM, once: { saglik: async () => {
        await js(`document.querySelector('[data-saglik="hamile"]')?.click()`); await bekle(500);
        await writeFile(dosya(e, g, tema), await tamSayfa(g)); sayi++;
        throw DUR;
      } } }).catch((x) => { if (x !== DUR) throw x; });
    } else {
      await kurulumuGec({ js, bekle }, { ...KURULUM, saglik: ['hamile'], hiz: '0.75', dur: 'plan', once: { plan: async () => { await bekle(2400); await writeFile(dosya(e, g, tema), await tamSayfa(g)); sayi++; } } });
    }
  }
  const digerleri = EKRANLAR.filter((x) => !x.startsWith('kurulum-'));
  if (!digerleri.length) continue;
  await git(`/?hazirla=${++n}#/daha`); await bekle(400);
  await profilYukle(js, 'hamile', temaKodu(tema));
  for (const e of digerleri) {
    if (ROTA[e]) {
      await git(`/?c=${++n}#/${ROTA[e]}`); await bekle(1400);
      await writeFile(dosya(e, g, tema), await tamSayfa(g)); sayi++;
      continue;
    }
    const [konu, kart] = HIKAYE[e];
    await git(`/?c=${++n}#/bugun`); await bekle(800);
    await js(`document.documentElement.classList.add('hareketsiz'); for (const s of document.querySelectorAll('.hikaye [data-kapat]')) s.click();`);
    await js(`(await import('/js/hikaye.js')).hikayeAcId(${JSON.stringify(konu)}, { baslangic: ${kart - 1} })`); await bekle(1300);
    await writeFile(dosya(e, g, tema), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira0/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
