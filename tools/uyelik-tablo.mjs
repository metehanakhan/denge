#!/usr/bin/env node
// Üyelik akışının gösterim resimleri: tek şema ve yol yol en çok dört ekranlı tablolar. Önce tools/uyelik-cekim.mjs (CIKTI) çalışır.
// CIKTI=/tmp/uy HEDEF=/tmp/tablo node tools/uyelik-tablo.mjs [sema|1|2…]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
const K = process.env.CIKTI || '/tmp/uy', H = process.env.HEDEF || '/tmp/tablo', istenen = process.argv.slice(2);
await mkdir(H, { recursive: true });
const GOOGLE = 'google';
export const YOLLAR = [
  ['1', 'Google ile ilk kayıt', [['karsilama', 'Google düğmesine dokunur'], [GOOGLE, 'Hesabını seçer'], ['onayli', 'Kutuyu işaretleyip onaylar'], ['kart-yeni', 'Üyelik kartı çıkar, sorular başlar']]],
  ['2', 'E-posta ile ilk kayıt', [['e1-kayit', 'Adresini yazar, şifre belirler'], ['e2-kod', 'Gelen kodu yazar, yalnız bu kez'], ['onayli', 'Kutuyu işaretleyip onaylar'], ['kart-adsiz', 'Kart çıkar, adı sorularla dolar']]],
  ['3 4', 'Sonraki giriş ve yeni telefon', [['e5-giris', 'E-posta ve şifre yeter, kod yok'], ['kart-dolu', 'Kayıtları geri gelir'], ['sahipsiz', 'Telefonda hesapsız kayıt varsa sorar'], ['birlesti', 'Evet derse ikisi birleşir']]],
  ['5', 'Şifremi unuttum', [['e7-unut', 'Adresini yazar'], ['e9-sifir', 'Kodu yazar ya da bağlantıya dokunur'], ['e8-yeni', 'Yeni şifresini belirler'], ['yenilendi', 'Biter, öteki cihazlar kapanır']]],
  ['!', 'Bir şey ters giderse', [['e6-tutmadi', 'Şifre yanlış'], ['e3-yanlis', 'Kod yanlış'], ['e4-bitti', 'Kodun 10 dakikası dolmuş'], ['karsilama-ag', 'İnternet yok']]],
  ['6', 'Hesapsız başlayıp sonra kaydolan', [['araclar', 'Araçlar’da karta dokunur'], ['hesap-ac', 'Google ya da e-posta seçer'], ['onayli', 'Kutuyu işaretleyip onaylar'], ['eklendi', 'Kart dolu gelir, soru sorulmaz']]],
  ['7', 'Zaten kayıtlı adres ve onay vermeyen', [['kayitli', 'Kayıtlı adresle yeniden kaydolursa'], ['onay', 'Kutu boş gelir, düğme kapalıdır'], ['telefonda', '“Telefonumda kalsın” derse'], ['hesabim-kapali', 'Sonra buradan açabilir']]],
  ['8 9', 'Çıkış ve hesap silme', [['hesabim', 'Hesabım ekranı'], ['cikis', 'Çıkışta kayıtlara o karar verir'], ['silme', 'Silmeden önce son kez sorulur'], ['silindi', 'Yedeklerden de 7 günde çıkar']]],
  ['B', 'Telefonda başka hesabın kaydı varsa', [['baskasinin', 'Sormaz, birleştirmez, göstermez'], ['kart-yeni', 'Kendi kartıyla başlar']]],
  ['K', 'Üyelik kartı', [['kart-yeni', 'Google ile: adı hazır, gerisi boş'], ['kart-adsiz', 'E-posta ile: adı da sorularda gelir'], ['hesabim', 'Sorular bitince dolar'], ['araclar-uye', 'Araçlar’dan açılır']]],
  ['P', 'Gelen e-postalar', [['posta-kayit', 'İlk kayıtta gelen kod'], ['posta-sifre', 'Şifre yenileme: düğme ya da kod']]],
  ['A', 'Aydınlatma metni', [['aydinlatma1', 'Kim sorumlu, ne saklanıyor'], ['aydinlatma2', 'Neden ve neye dayanarak'], ['aydinlatma3', 'Kime gidiyor, ne kadar kalıyor'], ['aydinlatma4', 'Üyenin hakları']]],
  ['Y', 'Yönetici ekranı', [['yon-telefon', 'Kaç kişi, kadın ve erkek sayısı'], ['yon-liste', 'Herkes tek düz listede'], ['yon-kadin', 'Kadınlar ve bu hafta aktif olanlar'], ['yon-uye', 'Kişiye dokununca']]],
  ['Z', 'Yönetici ekranı: öteki hâller', [['yon-gecmis', 'Kim ne zaman geldi'], ['yon-kalabalik', 'Binlerce üye olunca'], ['yon-yok', 'Aranan bulunamayınca'], ['yon-bos', 'Daha kimse yokken']]],
  ['W', 'Karşılama: iki düzen', [['karsilama-alt', 'Hesapsız devam üstte, giriş altta'], ['karsilama', 'Giriş üstte, hesapsız başla altta'], ['kucuk-alt', 'Birinci düzen, en küçük telefonda'], ['kucuk-ust', 'İkinci düzen, en küçük telefonda']]],
];
const veri = async (p) => `data:image/png;base64,${(await readFile(p)).toString('base64')}`;
const ORTAK = (koyu) => `*{box-sizing:border-box;margin:0}body{font-family:Onest,sans-serif;background:${koyu ? '#060912' : '#DDE5E1'};color:${koyu ? '#F2F4F8' : '#14201B'}}h1{font:600 30px/1.2 Unbounded,sans-serif;letter-spacing:-.02em}`;
const SERIT = 'background:repeating-linear-gradient(90deg,#FFF4EE 0 1.6px,transparent 1.6px 10px) 0 0/100% 10px no-repeat,linear-gradient(90deg,#FF9A72,#F4573A)';
async function tablo([no, ad, ekranlar], tema) {
  const koyu = tema === 'koyu', h = [];
  for (const [i, [d, y]] of ekranlar.entries()) {
    const ic = d === GOOGLE ? `<div class="g"><b>Google’ın kendi ekranı</b><p>Telefondaki Google hesapların listelenir, birine dokunursun.</p><p>Bu ekranı Google çizer. Google şifreni Kiloa hiç görmez.</p></div>` : `<img src="${await veri(join(K, `${d}-${tema}.png`))}" width="393">`;
    h.push(`<figure class="${/^ayd|^kucuk/.test(d) ? 'uzun' : ''}${/^kucuk/.test(d) ? ' kucuk' : ''}"><figcaption><i>${no === '!' ? '!' : i + 1}</i>${y}</figcaption>${ic}</figure>`);
  }
  return [860, `<style>${ORTAK(koyu)}main{padding:30px 24px 34px}header{display:flex;align-items:center;gap:16px;margin:0 4px 28px}header u{display:grid;place-items:center;flex:none;width:58px;height:66px;padding-top:12px;border-radius:16px;${SERIT} 0 0/100% 14px no-repeat,#FFF8F1;color:#1B1512;font:600 26px Unbounded;text-decoration:none}
  section{display:grid;grid-template-columns:393px 393px;gap:32px 26px}figure{margin:0}figcaption{display:flex;align-items:center;gap:12px;min-height:56px;margin-bottom:12px;padding-right:8px;font-size:21px;line-height:1.25;font-weight:640}figcaption i{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#F4573A;color:#fff;font-style:normal;font-weight:750;font-size:20px}
  img,.g{display:block;width:393px;height:852px;object-fit:cover;object-position:top;border-radius:40px;box-shadow:0 0 0 1px ${koyu ? '#2A3246' : '#C3CFC9'}}.uzun img{height:auto}.kucuk img{width:320px;margin:0 auto}.g{display:flex;flex-direction:column;justify-content:center;gap:16px;padding:44px;text-align:center;background:${koyu ? '#141A2A' : '#F6F9F7'};border:2px dashed ${koyu ? '#46506B' : '#A9B8B0'}}.g b{font-size:27px;line-height:1.25}.g p{font-size:20px;line-height:1.5;opacity:.82}</style><main><header>${/[A-Z]/.test(no) ? '' : no.split(' ').map((n) => `<u>${n}</u>`).join('')}<h1>${ad}</h1></header><section>${h.join('')}</section></main>`, koyu];
}
const SEMA = [
  ['1', 'Google ile ilk kayıt', ['Google düğmesi', 'Hesabını seç', 'Onay ver', 'Üyelik kartı'], 'Sonra kısa sorular. Bitince plan çıkar, kart dolar.'],
  ['2', 'E-posta ile ilk kayıt', ['Adres ve şifre', 'Gelen kod, bir kez', 'Onay ver', 'Üyelik kartı'], 'Adres zaten kayıtlıysa ikinci hesap açılmaz, eskisi geri gelir.'],
  ['3', 'Sonraki girişler', ['Giriş yap', 'E-posta, şifre ya da Google', 'Kaldığın yer'], 'Çıkış yapmadıysa hiç sorulmaz. Kod bir daha istenmez.'],
  ['4', 'Yeni telefon', ['Giriş yap', 'Kayıtlar iner', 'Kaldığın yer'], 'O telefonda da kayıt varsa ikisi birleşir, gün silinmez.'],
  ['5', 'Şifremi unuttum', ['Adresini yaz', 'Kod ya da bağlantı', 'Yeni şifre', 'İçeridesin'], 'Kod 10 dakika geçerli, bir kez kullanılır.'],
  ['6', 'Hesapsız başla, sonra kaydol', ['Kısa sorular', 'Hesapsız kullan', 'Hesap aç, onay ver', 'Kart dolu gelir'], 'Eski kayıtlar hesaba taşınır, sorular yeniden sorulmaz.'],
  ['7', 'Onay vermeyen', ['Telefonumda kalsın', 'Üyelik açık kalır', 'Kayıtlar telefonda'], 'Sunucuya kayıt gitmez. İstediği gün Hesabım’dan açar.'],
  ['8', 'Çıkış', ['Hesabım', 'Çıkış yap', 'Kalsın ya da kaldır'], 'Hesaptaki kayıtlar durur, girince geri gelir.'],
  ['9', 'Hesap silme', ['Hesabım', 'Hesabımı sil', 'Son kez sorulur', 'Sunucudan silinir'], 'Telefondaki kayıtlar kalır, hesapsız devam eder.'],
];
async function sema() {
  const kapi = [['Google ile kayıt ol', 1], ['E-posta ile kayıt ol', 2], ['Giriş yap', 3], ['Hesapsız başla', 6]];
  const im = await veri(join(K, 'karsilama-koyu.png'));
  return [540, `<style>${ORTAK(true)}body{background:radial-gradient(90% 700px at 80% 0,#1D2A4A,transparent),#0B101E}main{padding:30px 20px 30px}h1{font-size:27px;margin-bottom:20px}
  .bas{display:grid;grid-template-columns:190px 1fr;gap:18px;align-items:center;margin-bottom:22px}.bas img{width:190px;height:412px;border-radius:24px;box-shadow:0 0 0 1px #3A4562}.kap{display:grid;gap:12px}.kap div{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:650;line-height:1.25}.kap div::before{content:'';flex:none;width:34px;height:3px;border-radius:2px;background:#F4573A}.kap span{flex:1}
  .no{flex:none;display:grid;place-items:center;width:34px;height:38px;padding-top:7px;border-radius:10px;${SERIT} 0 0/100% 8px no-repeat,#FFF8F1;color:#1B1512;font-size:17px;font-weight:750;font-style:normal}
  section{margin-top:14px;padding:18px 14px 16px;border-radius:26px;background:rgb(255 255 255/.055)}h2{display:flex;align-items:center;gap:12px;font-size:21px;font-weight:700;letter-spacing:-.01em}
  .yol{position:relative;display:flex;gap:9px;margin:14px 0 12px}.yol::before{content:'';position:absolute;left:10px;right:10px;top:30px;height:20px;${SERIT}}.yol b{position:relative;flex:1;display:grid;place-items:center;min-height:80px;padding:8px 5px;border-radius:15px;background:#FFF8F1;color:#1B1512;font-size:16px;line-height:1.2;font-weight:680;text-align:center;text-wrap:balance}.yol b:last-child{background:#1F9D63;color:#fff}.s9 .yol b:last-child{background:#C22B2B}.yol svg{position:absolute;right:-13px;top:50%;margin-top:-9px;z-index:1;width:18px;height:18px;border-radius:50%;background:#1B1512}
  section p{font-size:16.5px;line-height:1.4;color:#B9C2D3}</style><main><h1>Üyelik nasıl işliyor?</h1><div class="bas"><img src="${im}"><div class="kap">${kapi.map(([a, n]) => `<div><span>${a}</span><i class="no">${n}</i></div>`).join('')}</div></div>
  ${SEMA.map(([n, a, y, s]) => `<section class="s${n}"><h2><i class="no">${n}</i>${a}</h2><div class="yol">${y.map((x, i) => `<b>${x}${i < y.length - 1 ? '<svg viewBox="0 0 18 18"><path d="M7 5l4 4-4 4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</b>`).join('')}</div><p>${s}</p></section>`).join('')}</main>`, true];
}
const isler = [...(!istenen.length || istenen.includes('sema') ? [['0-sema', sema]] : []), ...YOLLAR.filter((y) => !istenen.length || istenen.includes(y[0])).flatMap((y) => (y[0] === 'P' ? ['acik'] : ['koyu', 'acik']).map((t) => [`${{ '3 4': '3', '!': '4', 5: '5', 6: '6', 7: '7', '8 9': '8', B: '15-baskasinin', K: '9-kart', P: '10-eposta', A: '11-aydinlatma', Y: '12-yonetici', Z: '13-yonetici', W: '16-karsilama' }[y[0]] || y[0]}-${t}`, () => tablo(y, t)]))];
const calis = async ([ad, f]) => {
  const [en, html] = await f(), t = await tarayiciAc({ genislik: en, yukseklik: 900, olcek: 2, mobil: false });
  await t.git('/uyelik-tablo-yok.html');
  await t.js(`document.head.innerHTML = '<style>@font-face{font-family:Onest;src:url(/fonts/onest-latin-ext.woff2);font-weight:100 900}@font-face{font-family:Onest;src:url(/fonts/onest-latin.woff2);font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}@font-face{font-family:Unbounded;src:url(/fonts/unbounded-600-latin-ext.woff2)}@font-face{font-family:Unbounded;src:url(/fonts/unbounded-600-latin.woff2);unicode-range:U+0000-00FF,U+2000-206F}</style>'; document.body.innerHTML = ${JSON.stringify(html)}; await document.fonts.ready;`);
  await bekle(500); const b = await t.js('return document.documentElement.scrollHeight'); await t.boyut(en, b, 2, false); await bekle(300);
  await writeFile(join(H, `${ad}.png`), await t.goruntu()); await t.kapat();
};
while (isler.length) await Promise.all(isler.splice(0, 4).map(calis));
