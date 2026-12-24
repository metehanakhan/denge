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

test('sunucu ayarlı değilken üyelik kapalıdır', () => { assert.equal(U.uyelikVar(), false); assert.equal(U.oturum(), null); U.uyelikBaslat(); });
test('Google: tek dokunuş, dönüşte nonce denetlenir, kimlik adresten silinir', async () => {
  sifirla(); U.sunucuAyarla(S, ag);
  const q = await googleDon();
  assert.equal(q.get('response_type'), 'id_token'); assert.equal(q.get('redirect_uri'), 'https://x.github.io/denge/'); assert.ok(U.donusMu(yer.hash)); assert.ok(!U.donusMu('#/bugun')); assert.ok(!U.donusMu('#/ogunler?id_token=x'));
  const r = await U.girisDonusu();
  assert.equal(yer.hash, '#/bugun'); assert.equal(r.onayGerek, true); assert.equal(r.baska, false); assert.equal(U.oturum().ad, 'Deniz Yılmaz');
  assert.equal(q.get('nonce'), createHash('sha256').update(istekler[0].g.nonce).digest('hex'));
});
test('başka yerden gelen dönüş ve vazgeçme oturum açmaz', async () => {
  sifirla(); await googleDon(); yer.hash = '#state=sahte&id_token=kimlik'; await assert.rejects(U.girisDonusu(), { kod: 'eslesmedi' });
  await googleDon(); const st = JSON.parse(kutu.get('kiloa.giris')).state; yer.hash = `#state=${st}&error=access_denied`; await assert.rejects(U.girisDonusu(), { kod: 'vazgecti' });
  assert.equal(U.oturum(), null); assert.equal(istekler.length, 0);
});
test('onay verilmeden hiçbir kayıt gitmez; verince gider, kapatınca telefondaki kalır', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; s.tarti = [{ t: '2026-12-24', kg: 88 }]; });
  await googleDon(); await U.girisDonusu(); await U.simdiEsitle();
  assert.ok(!istekler.some((x) => x.yol.endsWith('/esitle'))); assert.ok(!JSON.stringify(istekler).includes('88'));
  await U.onayVer(); assert.ok(istekler.some((x) => x.yol.endsWith('/esitle') && x.g.p_degisen.some((y) => y.a === 'tarti'))); assert.equal(U.esitDurumu().is, 'tamam');
  await U.onayGeriAl(); assert.equal(U.uye().saklama, false); assert.deepEqual(store.get().tarti, [{ t: '2026-12-24', kg: 88 }]); assert.equal(taban, null);
});
test('e-posta kodu: boşluklar atılır', async () => {
  sifirla(); assert.ok(U.epostaGecerli(' Ali@Ornek.com ')); assert.ok(!U.epostaGecerli('ali@ornek'));
  await U.kodYolla(' Ali@Ornek.com '); await U.kodGir('Ali@Ornek.com', '12 34 56'); assert.deepEqual(istekler[1].g, { type: 'email', email: 'ali@ornek.com', token: '123456' }); assert.ok(U.oturum());
});
test('internet yokken oturum da kayıt da kalır; sunucu oturumu bitirirse çıkılır, kayıt kalır', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; s.profil.ad = 'Deniz'; }); await googleDon(); await U.girisDonusu(); await U.onayVer();
  const bitir = () => { const o = JSON.parse(kutu.get('kiloa.oturum')); kutu.set('kiloa.oturum', JSON.stringify({ ...o, bitis: 0 })); };
  bitir(); cevap = { refresh_token: new TypeError('ağ yok') }; await assert.rejects(U.simdiEsitle(), { kod: 'ag' }); assert.ok(U.oturum()); assert.equal(U.esitDurumu().is, 'bekliyor');
  cevap = { refresh_token: { s: 503 } }; await assert.rejects(U.jeton()); assert.ok(U.oturum());
  cevap = { refresh_token: { d: { error_code: 'refresh_token_not_found' }, s: 400 } }; await assert.rejects(U.jeton(), { kod: 'giris-yok' }); assert.equal(U.oturum(), null); assert.equal(store.get().profil.ad, 'Deniz');
});
test('telefonda başka hesabın kayıtları varsa sorulur', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; }); await googleDon(); await U.girisDonusu(); await U.onayVer(); await U.cikis(); assert.equal(U.oturum(), null); assert.equal(store.get().profil.kurulum, true);
  await googleDon('u2'); assert.equal((await U.girisDonusu()).baska, true);
  istekler.length = 0; await U.simdiEsitle(); await U.cikis(); assert.ok(!istekler.some((x) => x.yol.endsWith('/esitle')), 'cevap verilmeden katılmaz');
  await googleDon('u1'); assert.equal((await U.girisDonusu()).baska, false); await U.cikis();
  await googleDon('u2'); await U.girisDonusu(); U.sahiplen(); istekler.length = 0; await U.simdiEsitle(); assert.ok(istekler.some((x) => x.yol.endsWith('/esitle')));
});
test('hesap silinince oturum kapanır, telefondaki kayıt kalır', async () => {
  sifirla(); store.guncelle((s) => { s.profil.kurulum = true; }); await googleDon(); await U.girisDonusu(); await U.hesabiSil(); assert.equal(U.oturum(), null); assert.equal(store.get().profil.kurulum, true); assert.ok(istekler.some((x) => x.yol.endsWith('/hesabimi_sil')));
});
test.after(() => setTimeout(() => process.exit(0), 50));
