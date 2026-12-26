// Üyelik (js/uyelik.js): giriş, dönüş, oturum yenileme, onay, çıkış. Ağ sahte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const kutu = new Map();
const git = []; const yer = { href: 'https://x.github.io/denge/#/daha', hash: '#/daha', pathname: '/denge/', assign: (u) => git.push(u) };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
Object.assign(globalThis, { location: yer, history: { state: null, replaceState: (s, b, u) => { yer.hash = '#' + u.split('#')[1]; } },
  localStorage: { getItem: (k) => kutu.get(k) ?? null, setItem: (k, v) => kutu.set(k, String(v)), removeItem: (k) => kutu.delete(k) },
  window: { addEventListener() {}, dispatchEvent() {} }, document: { addEventListener() {}, visibilityState: 'visible' } });
const U = await import('../js/uyelik.js');
const { store } = await import('../js/store.js');
const { sahteSunucu } = await import('../tools/uyelik-senaryo.mjs');
let taban = null; U.depoAyarla({ oku: async () => taban && structuredClone(taban), yaz: async (t) => { taban = structuredClone(t); }, sil: async () => { taban = null; } });
// nonce rastgele harf ve rakamdır, içinde şans eseri 88 geçebilir: kilo aranırken sayılmaz
const gidenYazi = () => JSON.stringify(istekler, (k, v) => (k === 'nonce' ? undefined : v));
const istekler = []; let cevap = {}; let uye, esit = sahteSunucu();
const sifirla = () => { kutu.clear(); taban = null; istekler.length = 0; git.length = 0; cevap = {}; esit = sahteSunucu(); uye = { no: 1, kayit: '2026-12-24', saklama: false, metin: null }; store.sifirla(); };
const oturumCevabi = (id = 'u1', omur = 3600) => ({ access_token: 'a-' + id, refresh_token: 'r', expires_in: omur, user: { id, email: id + '@ornek.com', user_metadata: { full_name: 'Deniz Yılmaz', given_name: 'Deniz' } } });
const ag = async (u, o) => {
  const yol = u.replace('https://s.co', ''), g = o.body ? JSON.parse(o.body) : null; istekler.push({ yol, g, j: o.headers.Authorization });
  const y = (d, s = 200) => ({ ok: s < 400, status: s, text: async () => JSON.stringify(d) });
  for (const [k, v] of Object.entries(cevap)) if (yol.includes(k)) { const c = typeof v === 'function' ? v(g) : v; if (c instanceof Error) throw c; return y(c.d ?? {}, c.s || 200); }
  if (yol.includes('/token') || yol.includes('/verify')) return y(oturumCevabi());
  if (yol.endsWith('/uyeligim')) return y(uye);
  if (yol.endsWith('/onay_yaz')) { uye = { ...uye, saklama: g.p_verildi, metin: g.p_metin }; return y(null); }
  if (yol.endsWith('/esitle')) return uye.saklama ? y(await esit(g)) : y({ message: 'onay-yok' }, 403);
  return y({});
};
const S = { adres: 'https://s.co', anahtar: 'acik', google: 'g.apps' };
const googleDon = async (id) => { await U.googleIleGir(); const q = new URL(git.at(-1)).searchParams; if (id) cevap['grant_type=id_token'] = { d: oturumCevabi(id) }; yer.hash = `#state=${encodeURIComponent(q.get('state'))}&id_token=kimlik`; return q; };

test('sunucu ayarlı değilken üyelik kapalıdır', () => { U.sunucuAyarla(null); assert.equal(U.uyelikVar(), false); assert.equal(U.oturum(), null); U.uyelikBaslat(); });
test('Google: tek dokunuş, dönüşte nonce denetlenir, kimlik adresten silinir', async () => {
  sifirla(); U.sunucuAyarla(S, ag);
  const q = await googleDon();
  assert.equal(q.get('response_type'), 'id_token'); assert.equal(q.get('redirect_uri'), 'https://x.github.io/denge/'); assert.ok(U.donusMu(yer.hash)); assert.ok(!U.donusMu('#/bugun')); assert.ok(!U.donusMu('#/ogunler?id_token=x'));
  const r = await U.girisDonusu();
  assert.equal(yer.hash, '#/bugun'); assert.equal(r.onayGerek, true); assert.equal(U.oturum().ad, 'Deniz Yılmaz');
  assert.equal(q.get('nonce'), createHash('sha256').update(istekler[0].g.nonce).digest('hex'));
});
test('başka yerden gelen dönüş ve vazgeçme oturum açmaz', async () => {
  sifirla(); await googleDon(); yer.hash = '#state=sahte&id_token=kimlik'; await assert.rejects(U.girisDonusu(), { kod: 'eslesmedi' });
  await googleDon(); const st = JSON.parse(kutu.get('kiloa.giris')).state; yer.hash = `#state=${st}&error=access_denied`; await assert.rejects(U.girisDonusu(), { kod: 'vazgecti' });
  assert.equal(U.oturum(), null); assert.equal(istekler.length, 0);
});
test('Android: telefonun hesap seçicisi açılır, sayfa Google\'a gitmez; vazgeçme ve hata ayrılır', async () => {
  sifirla(); let gelen; const kur = (gir) => { window.Capacitor = { isNativePlatform: () => true, Plugins: { GoogleGiris: { gir } } }; };
  try {
    kur(async (x) => { gelen = x; return { kimlik: 'imzali' }; }); const r = await U.googleIleGir();
    assert.equal(git.length, 0); assert.equal(gelen.istemci, 'g.apps'); assert.equal(istekler[0].g.id_token, 'imzali'); assert.equal(gelen.nonce, createHash('sha256').update(istekler[0].g.nonce).digest('hex')); assert.equal(r.onayGerek, true);
    sifirla(); kur(async () => { throw Object.assign(new Error('vazgecildi'), { code: 'vazgecti' }); }); await assert.rejects(U.googleIleGir(), { kod: 'vazgecti' });
    kur(async () => { throw Object.assign(new Error('x'), { code: 'google' }); }); await assert.rejects(U.googleIleGir(), { kod: 'google' });
    kur(undefined); await assert.rejects(U.googleIleGir(), { kod: 'google' }); assert.equal(git.length, 0); assert.equal(U.oturum(), null);
  } finally { delete window.Capacitor; }
});
test('onay verilmeden hiçbir kayıt gitmez; verince gider, kapatınca telefondaki kalır', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; s.tarti = [{ t: '2026-12-24', kg: 88 }]; });
  await googleDon(); await U.girisDonusu(); U.sahiplen(); await U.simdiEsitle();
  assert.ok(!istekler.some((x) => x.yol.endsWith('/esitle'))); assert.ok(!gidenYazi().includes('88'));
  await U.onayVer(); assert.ok(istekler.some((x) => x.yol.endsWith('/esitle') && x.g.p_degisen.some((y) => y.a === 'tarti'))); assert.equal(U.esitDurumu().is, 'tamam');
  await U.onayGeriAl(); assert.equal(U.uye().saklama, false); assert.deepEqual(store.get().tarti, [{ t: '2026-12-24', kg: 88 }]); assert.equal(taban, null);
});
const kod = (kodAdi, s = 403) => ({ s, d: { error_code: kodAdi } });
test('e-postayla kayıt: kod yalnız ilk kayıtta, şifre bizde durmaz, kodu girenin şifresi yazılır', async () => {
  sifirla(); U.sunucuAyarla(S, ag); assert.ok(U.epostaGecerli(' Ali@Ornek.com ')); assert.ok(!U.epostaGecerli('ali@ornek'));
  cevap = { '/signup': { d: { id: 'u1', identities: [{ id: '1' }] } } };
  await U.kaydol(' Ali@Ornek.com ', 'sakin limon 42');
  assert.deepEqual(istekler[0].g, { email: 'ali@ornek.com', password: 'sakin limon 42' }); assert.equal(U.oturum(), null); assert.equal(U.bekleyenKod().tur, 'signup');
  assert.ok(![...kutu.values()].join().includes('limon'), 'şifre telefonda saklanmaz'); assert.ok(U.kodaKalan() > 50);
  const r = await U.kodGir('12 34 56', 'sakin limon 42'), v = istekler.find((x) => x.yol.endsWith('/verify')).g;
  assert.deepEqual(v, { type: 'signup', email: 'ali@ornek.com', token: '123456' });
  assert.deepEqual(istekler.find((x) => x.yol.endsWith('/auth/v1/user')).g, { password: 'sakin limon 42' }); assert.ok(istekler.some((x) => x.yol.endsWith('scope=others')));
  assert.equal(r.yeni, true); assert.equal(r.yer, 'ayni'); assert.equal(U.bekleyenKod(), null); assert.ok(![...kutu.values()].join().includes('limon'));
  await U.cikis(); istekler.length = 0; await U.epostaGir('ali@ornek.com', 'sakin limon 42'); assert.ok(!istekler.some((x) => /otp|verify|recover/.test(x.yol)), 'sonraki girişte kod yok'); assert.ok(U.oturum());
});
test('kayıtlı adresle yeniden kayıt: belli edilmez, ikinci hesap açılmaz, kodu giren kendi hesabına döner', async () => {
  sifirla(); cevap = { '/signup': { d: { id: 'sahte', identities: [] } } };
  const a = await U.kaydol('ali@ornek.com', 'yeni sifre 1'); assert.ok(istekler.some((x) => x.yol.endsWith('/recover'))); assert.equal(a.tur, 'recovery');
  sifirla(); cevap = { '/signup': { d: { id: 'u9', identities: [{}] } } }; const b = await U.kaydol('veli@ornek.com', 'yeni sifre 1'); assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort());
  sifirla(); cevap = { '/signup': { d: { identities: [] } } }; await U.kaydol('ali@ornek.com', 'yeni sifre 1'); uye.kayit = '2026-01-01'; const r = await U.kodGir('111111', 'yeni sifre 1'); assert.equal(r.yeni, false); assert.equal(istekler.find((x) => x.yol.endsWith('/verify')).g.type, 'recovery');
});
test('hatalar: yanlış kod, süresi dolan kod, yanlış şifre, çok deneme, internet yok', async () => {
  sifirla(); cevap = { '/signup': { d: { identities: [{}] } } }; await U.kaydol('ali@ornek.com', 'sakin limon 42');
  const ne = async (p) => { try { await p; } catch (e) { return U.hataAdi(e); } return null; };
  cevap = { '/verify': kod('otp_expired') }; assert.equal(await ne(U.kodGir('000000', 'x')), 'kod'); assert.equal(U.oturum(), null);
  kutu.set('kiloa.bekleyen', JSON.stringify({ ...U.bekleyenKod(), z: Date.now() - 11 * 60000 })); assert.equal(await ne(U.kodGir('000000', 'x')), 'bitti'); assert.equal(U.kodaKalan(), 0);
  cevap = { 'grant_type=password': kod('invalid_credentials', 400) }; assert.equal(await ne(U.epostaGir('a@b.co', 'x')), 'giris');
  cevap = { 'grant_type=password': kod('over_request_rate_limit', 429) }; assert.equal(await ne(U.epostaGir('a@b.co', 'x')), 'cok');
  cevap = { '/signup': kod('weak_password', 422) }; assert.equal(await ne(U.kaydol('a@b.co', '12345678')), 'kolay');
  cevap = { '/signup': new TypeError('ağ') }; assert.equal(await ne(U.kaydol('a@b.co', 'x')), 'ag');
});
test('kod ekranında kapanan uygulama kod ekranından sürer; doğrulanmamış adresle giriş koda götürür', async () => {
  sifirla(); cevap = { '/signup': { d: { identities: [{}] } } }; await U.kaydol('ali@ornek.com', 'sakin limon 42');
  assert.equal(U.bekleyenKod().eposta, 'ali@ornek.com'); // uygulama yeniden açıldı, şifre bilinmiyor
  const r = await U.kodGir('123456'); assert.deepEqual(r, { sifreGerek: true, kip: 'kayit' }); assert.equal(U.sifreBekliyor(), 'kayit'); assert.equal(U.yerlesmeli(), false);
  istekler.length = 0; await U.kodGir('123456'); assert.ok(!istekler.length, 'kod ikinci kez yollanmaz'); await U.sifreyiBitir('yeni sifre 1'); assert.equal(U.sifreBekliyor(), null);
  sifirla(); cevap = { 'grant_type=password': kod('email_not_confirmed', 400) }; assert.deepEqual(await U.epostaGir('ali@ornek.com', 'x'), { kodGerek: true }); assert.ok(istekler.some((x) => x.yol.endsWith('/resend'))); assert.equal(U.bekleyenKod().tur, 'signup');
});
test('şifremi unuttum: kod ya da bağlantı; bağlantı ancak şifre kaydedilince harcanır, öteki cihazlar kapanır', async () => {
  sifirla(); await U.sifreIste('ali@ornek.com'); assert.deepEqual(await U.kodGir('123456', 'yok sayilir'), { sifreGerek: true, kip: 'sifir' });
  await U.sifreyiBitir('yeni sifre 1'); assert.ok(istekler.some((x) => x.yol.endsWith('scope=others')));
  sifirla(); const anahtar = 'pkce_0123456789abcdef'; assert.equal(U.baglantiAnahtari('#sifre=' + anahtar), anahtar); assert.equal(U.baglantiAnahtari('#/bugun'), null); assert.equal(U.baglantiAnahtari('#sifre=<b>'), null); assert.equal(istekler.length, 0);
  const r = await U.baglantiylaSifreYaz(anahtar, 'yeni sifre 1'); assert.deepEqual(istekler[0].g, { type: 'recovery', token_hash: anahtar }); assert.ok(istekler.some((x) => x.yol.endsWith('scope=others'))); assert.equal(r.yer, 'ayni');
  sifirla(); cevap = { '/verify': kod('otp_expired') }; await assert.rejects(U.baglantiylaSifreYaz(anahtar, 'yeni sifre 1'), { kod: 'baglanti' });
});
test('internet yokken oturum da kayıt da kalır; sunucu oturumu bitirirse çıkılır, kayıt kalır', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; s.profil.ad = 'Deniz'; }); await googleDon(); await U.girisDonusu(); U.sahiplen(); await U.onayVer();
  const bitir = () => { const o = JSON.parse(kutu.get('kiloa.oturum')); kutu.set('kiloa.oturum', JSON.stringify({ ...o, bitis: 0 })); };
  bitir(); cevap = { refresh_token: new TypeError('ağ yok') }; await assert.rejects(U.simdiEsitle(), { kod: 'ag' }); assert.ok(U.oturum()); assert.equal(U.esitDurumu().is, 'bekliyor');
  cevap = { refresh_token: { s: 503 } }; await assert.rejects(U.jeton()); assert.ok(U.oturum());
  cevap = { refresh_token: { d: { error_code: 'refresh_token_not_found' }, s: 400 } }; await assert.rejects(U.jeton(), { kod: 'giris-yok' }); assert.equal(U.oturum(), null); assert.equal(store.get().profil.ad, 'Deniz');
});
const B = await import('../js/bolme.js');
const kur = (kg = 88) => store.guncelle((s) => { s.profil.kurulum = true; s.tarti = [{ t: '2026-12-24', kg }]; });
const gir = async (id) => { await googleDon(id); return U.girisDonusu(); };
test('başka hesaba bağlı kayıt: sorulmaz, birleşmez, gitmez; sahibi girince bölmesine dönülür', async () => {
  sifirla(); kur(); await gir('u1'); U.sahiplen(); await U.onayVer(); assert.equal(B.bolmeSahibi(), 'u1'); assert.equal(await U.cikis(), false); assert.equal(U.oturum(), null); assert.equal(store.get().profil.kurulum, true, 'çıkınca telefonda kalır');
  uye = { ...uye, no: 2, saklama: false, metin: null }; istekler.length = 0;
  const r = await gir('u2'); assert.equal(r.yer, 'baskasinin'); assert.equal(r.yenile, true); assert.equal(U.bilgiAl(), 'baskasinin'); assert.equal(U.bilgiAl(), null);
  assert.notEqual(B.etkinBolme(), ''); assert.equal(B.bolmeSahibi(''), 'u1'); assert.equal(B.bolmeSahibi(), 'u2'); assert.ok(!gidenYazi().includes('88'), 'u1 kaydı hiçbir isteğe girmez');
  const u2 = B.etkinBolme(); assert.equal(await U.cikis(), false, 'hesapsız kayıt yoksa u1 bölmesi açılmaz'); assert.equal(B.etkinBolme(), u2);
  const d = await gir('u1'); assert.equal(d.yenile, true); assert.equal(B.etkinBolme(), ''); // sahibi girdi
});
test('hiçbir hesaba bağlı olmayan kayıt: yeni üyede sorulmadan bağlanır, eski üyede sorulur; "benim değil" silmez', async () => {
  sifirla(); kur(); uye.kayit = new Date().toISOString(); assert.equal((await gir('u1')).yer, 'ayni'); assert.equal(B.bolmeSahibi(), 'u1');
  sifirla(); kur(); assert.equal((await gir('u1')).yer, 'sahipsiz'); assert.equal(U.sahipsizMi(), true); uye.saklama = true; await U.uyeligim(); istekler.length = 0; await U.simdiEsitle(); assert.ok(!istekler.length, 'cevap verilmeden gitmez'); U.sahiplen(); assert.equal(B.bolmeSahibi(), 'u1');
  sifirla(); kur(); await new Promise((r) => setTimeout(r, 200)); await gir('u1'); U.sahiplenme(); assert.notEqual(B.etkinBolme(), ''); assert.equal(B.bolmeSahibi(''), null); assert.ok(kutu.get('denge.v1').includes('88')); assert.equal(await U.cikis(), true); assert.equal(B.etkinBolme(), '', 'çıkınca hesapsız kayda dönülür');
});
test('çıkarken telefondan kaldırma: yalnız her şey hesaba gittiyse', async () => {
  sifirla(); kur(); await gir('u1'); U.sahiplen(); assert.equal(await U.bekleyenVar(), true, 'onay yok'); await assert.rejects(U.cikis({ kaldir: true }), { kod: 'esitlenmedi' }); assert.ok(U.oturum()); assert.equal(store.get().tarti.length, 1);
  await U.onayVer(); assert.equal(await U.bekleyenVar(), false); cevap = { '/esitle': new TypeError('ağ') }; await assert.rejects(U.cikis({ kaldir: true }), { kod: 'esitlenmedi' }); cevap = {};
  assert.equal(await U.cikis({ kaldir: true }), true); assert.equal(store.get().profil.kurulum, false); assert.equal(B.bolmeSahibi(''), 'u1'); assert.equal(B.bolmeSahibi(), null);
});
test('"telefonumda kalsın" bir cevaptır, onay yeniden sorulmaz', async () => { sifirla(); assert.equal((await gir('u1')).onayGerek, true); U.telefondaKalsin(); assert.equal(U.onayGerek(), false); await U.onayVer(); await U.onayGeriAl(); assert.equal(U.onayGerek(), false); });
test('hesap silinince oturum kapanır, telefondaki kayıt kalır', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; }); await googleDon(); await U.girisDonusu(); await U.hesabiSil(); assert.equal(U.oturum(), null); assert.equal(store.get().profil.kurulum, true); assert.ok(istekler.some((x) => x.yol.endsWith('/hesabimi_sil')));
});
test.after(() => setTimeout(() => process.exit(0), 50));
