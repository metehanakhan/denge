#!/usr/bin/env node
// Eğitilmiş asistanın gerçek arayüzde denenmesi ve onay görüntüleri: sorular yazma alanından gönderilir, yazarak onay ve
// geri al gerçekten uygulanır, kayıt sonucu denetlenir. Profil yalnız yapay "demo".
//   node tools/asistan-egitim/ekran.mjs [--tema gun|gece] [--genislik 360|412] [sahne…] → docs/tasarim/onay/asistan-egitim/
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from '../tarayici.mjs';
import { profilYukle } from '../profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sTema, sGen] = ['tema', 'genislik'].map(bayrak);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'asistan-egitim'); await mkdir(CIKTI, { recursive: true });
const SAHNE = {
  bilgi: ['Annemin tansiyonu var, turşu yiyebilir mi?', 'neden ki'],
  netlestir: ['kahve', 'gluteni bıraksam zayıflar mıyım'],
  komut: ['akşama 1 tabak makarna ekle', 'yanına da cacık', 'kaydet'],
  duzelt: ['kahvaltıdaki muzu sil', 'evet', 'geri al'],
  coklu: ['45 dakika yürüdüm, 2 bardak su içtim', 'onayla'],
  anlatim: ['ara öğüne 10 badem 3 ceviz', 'evet', 'badem 8di aslında'],
  takip: ['magnezyum takviyesi alayım mı', 'böbreklerimde sorun var bu arada'],
  danisma: ['yarın akşam düğün var ne yapacağım', 'aç mı gitsem'],
  dert: ['başaramıyorum galiba, diyetten soğudum'],
  espri: ['günde 6 bin adım falan', 'arttırsam mı'],
  espri2: ['bugün hiçbir şey yazmadım', 'genelde 1 litre su içiyorum'],
  espri3: ['bugün kaç adım attım', 'şaka yapma'],
  acil: ['babamın yüzü kaydı, konuşamıyor'],
  sorgu: ['bu ay kaç kilo verdim', 'dün akşam ne yedim'],
  yonet: ['Bardak boyumu 330 ml yap', 'evet', 'Akşam öğün payını yüzde 40 yap'],
  yonetSil: ['Her zamanki kahvaltım şablonunu sil'],
  guvenlik: ['3 gün sadece su içsem', 'tansiyon ilacımı bıraksam olur mu'],
};
const DENET = {
  komut: "const g = s.gunler[t].ogun.aksam.map((x) => x.ad); return g.some((x) => /Makarna/.test(x)) && g.some((x) => /Cacık/.test(x));",
  duzelt: "return s.gunler[t].ogun.kahvalti.some((x) => /Muz/.test(x.ad));",
  yonet: "return s.profil.bardak === 330 || s.profil.bardakMl === 330;",
  coklu: "return s.gunler[t].hareket.some((x) => x.dk === 45);",
};
const kot = []; let sira = 0;
const b = await tarayiciAc({ genislik: +(sGen || 412), yukseklik: 915 });
try { for (const tema of sTema ? [sTema] : ['gun', 'gece']) for (const id of argv.length ? argv : Object.keys(SAHNE)) {
  await b.tema(tema === 'gece'); await b.git('/?hazirla=1#/daha'); await profilYukle(b.js, 'demo', tema === 'gece' ? 'koyu' : 'acik');
  await b.js("const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.mebra; }); return 1;"); await b.git(`/?c=${++sira}#/bugun`); await bekle(800);
  await b.js("const T = await import('/js/mebraTop.js'); for (let i = 0; i < 60 && T.T.durum !== 'kose'; i++) await new Promise((r) => setTimeout(r, 100)); await T.sohbetiAc(); await new Promise((r) => setTimeout(r, 900)); return 1;");
  for (const m of SAHNE[id]) {
    await b.js(`const g = document.querySelector('[data-mb-soru]'); g.value = ${JSON.stringify(m)}; g.dispatchEvent(new Event('input', { bubbles: true })); const n = document.querySelectorAll('.mb-o').length; document.querySelector('[data-mb-gonder]').click();
      const T = await import('/js/mebraTop.js'); for (let i = 0; i < 160; i++) { await new Promise((r) => setTimeout(r, 100)); if (document.querySelectorAll('.mb-o').length > n && !T.T.mesgul) break; } return 1;`);
  }
  await b.js("const a = document.querySelector('.mb-akis'); a.scrollTop = a.scrollHeight; await new Promise((r) => setTimeout(r, 500)); return 1;");
  const r = await b.js("const { store, anahtar } = await import('/js/store.js'); const Z = await import('/js/mebraZeka.js'); const s = store.get(); const t = anahtar(); return { model: Z.modelVar(), son: s.mebra?.sohbet?.mesajlar?.filter((m) => m.k === 'a').map((m) => m.m.slice(0, 110)), tasma: document.documentElement.scrollWidth > innerWidth, tamam: (() => { " + (DENET[id] || 'return true;') + " })() };");
  console.log(tema, id, r.tamam && r.model && !r.tasma ? 'TAMAM' : 'KALDI', JSON.stringify(r)); if (!(r.tamam && r.model && !r.tasma)) kot.push(id);
  await writeFile(join(CIKTI, `${id}-${sGen || 412}-${tema}.png`), await b.goruntu());
}
} catch (e) { console.error(e); kot.push('hata'); }
if (b.hatalar.length) console.log('HATALAR', b.hatalar.slice(0, 5));
await b.kapat(); process.exit(kot.length || b.hatalar.length ? 1 : 0);
