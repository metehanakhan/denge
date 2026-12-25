#!/usr/bin/env node
// Üyelik uçtan uca: gerçek ekranlar gerçek tarayıcıda, sunucu yanı bellekte (PGlite + sunucu/supabase/uyelik.sql + Supabase giriş
// adreslerinin eşi). Canlıya ve internete dokunmaz; Google ve e-posta taklit edilir. Kişiler uydurmadır.
//   CHROME=/yol PGLITE=/yol/index.js [CIKTI=/tmp/akis] node tools/uyelik-akis.mjs [senaryo…]
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { parcalar, dokun } from './gercek-dokunus.mjs';
const { PGlite } = await import(process.env.PGLITE || '@electric-sql/pglite');
const CIKTI = process.env.CIKTI; if (CIKTI) await mkdir(CIKTI, { recursive: true });
const TEMA = process.env.TEMA || 'koyu', EN = +process.env.EN || 393, BOY = +process.env.BOY || 852;

// ---------- Sunucunun eşi ----------
async function sunucuAc() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, email_confirmed_at timestamptz, last_sign_in_at timestamptz, raw_app_meta_data jsonb default '{}', sifre text, ad text);
    create table auth.audit_log_entries (id uuid primary key default gen_random_uuid(), payload json);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to public;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  await db.exec(await readFile(join(KOK, 'sunucu', 'supabase', 'uyelik.sql'), 'utf8'));
  const X = { db, posta: [], oturumlar: new Map(), kodlar: new Map(), kapali: false, istekler: [], google: { eposta: 'deniz@ornek.com', ad: 'Deniz Yılmaz' } };
  const tek = async (q, p) => (await db.query(q, p)).rows[0];
  const hata = (s, k) => ({ s, d: { error_code: k } });
  const oturumAc = async (id) => { await db.query('update auth.users set last_sign_in_at = now() where id = $1', [id]); const k = await tek('select * from auth.users where id = $1', [id]), a = randomUUID(), r = randomUUID(); X.oturumlar.set(a, { id, r }); return { s: 200, d: { access_token: a, refresh_token: r, expires_in: 3600, user: { id, email: k.email, user_metadata: k.ad ? { full_name: k.ad, given_name: k.ad.split(' ')[0] } : {} } } }; };
  const yolla = (tur, email) => { const kod = String(Math.floor(1e5 + Math.random() * 9e5)), anahtar = randomUUID().replaceAll('-', ''); X.kodlar.set(`${tur}|${email}`, { kod, anahtar }); X.posta.push({ tur, email, kod, anahtar }); };
  X.cagir = async (yontem, yol, g, jeton) => {
    X.istekler.push({ yol, g });
    const kim = X.oturumlar.get(jeton)?.id;
    if (yol.endsWith('/signup')) {
      const v = await tek('select * from auth.users where email = $1', [g.email]);
      if (g.password.length < 8) return hata(422, 'weak_password');
      if (v?.email_confirmed_at) return { s: 200, d: { id: randomUUID(), identities: [] } };
      const id = v?.id || (await tek(`insert into auth.users (email, raw_app_meta_data) values ($1, '{"provider":"email"}') returning id`, [g.email])).id;
      await db.query('update auth.users set sifre = $1 where id = $2', [g.password, id]); yolla('signup', g.email); return { s: 200, d: { id, identities: [{}] } };
    }
    if (yol.endsWith('/resend')) { yolla('signup', g.email); return { s: 200, d: {} }; }
    if (yol.endsWith('/recover')) { if (await tek('select 1 from auth.users where email = $1', [g.email])) yolla('recovery', g.email); return { s: 200, d: {} }; }
    if (yol.endsWith('/verify')) {
      const e = [...X.kodlar].find(([k, v]) => (g.token_hash ? v.anahtar === g.token_hash : k === `${g.type}|${g.email}` && v.kod === g.token)); if (!e) return hata(403, 'otp_expired');
      X.kodlar.delete(e[0]); const email = e[0].split('|')[1]; await db.query('update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where email = $1', [email]);
      return oturumAc((await tek('select id from auth.users where email = $1', [email])).id);
    }
    if (yol.includes('grant_type=password')) { const v = await tek('select * from auth.users where email = $1', [g.email]); if (!v || v.sifre !== g.password) return hata(400, 'invalid_credentials'); return v.email_confirmed_at ? oturumAc(v.id) : hata(400, 'email_not_confirmed'); }
    if (yol.includes('grant_type=id_token')) {
      const [email, ad] = Buffer.from(g.id_token, 'base64url').toString().split('|');
      const id = (await tek('select id from auth.users where email = $1', [email]))?.id || (await tek(`insert into auth.users (email, email_confirmed_at, last_sign_in_at, ad, raw_app_meta_data) values ($1, now(), now(), $2, '{"provider":"google"}') returning id`, [email, ad])).id;
      return oturumAc(id);
    }
    if (yol.endsWith('/auth/v1/user')) { await db.query('update auth.users set sifre = $1 where id = $2', [g.password, kim]); return { s: 200, d: {} }; }
    if (yol.includes('/logout')) { for (const [a, o] of X.oturumlar) if (yol.endsWith('others') ? o.id === kim && a !== jeton : a === jeton) X.oturumlar.delete(a); return { s: 204, d: '' }; }
    const ad = /\/rpc\/(\w+)$/.exec(yol)?.[1]; if (!ad) return hata(404, 'yol');
    const p = Object.entries(g || {});
    try {
      const c = await db.transaction(async (t) => { await t.query(`select set_config('request.uid', $1, true)`, [kim || '']); await t.exec(`set local role ${kim ? 'authenticated' : 'anon'}`);
        return (await t.query(`select public.${ad}(${p.map(([k, v], i) => `${k} => $${i + 1}${v && typeof v === 'object' ? '::jsonb' : ''}`).join(', ')}) c`, p.map(([, v]) => (v && typeof v === 'object' ? JSON.stringify(v) : v)))).rows[0].c; });
      return { s: 200, d: typeof c === 'bigint' ? Number(c) : c };
    } catch (e) { return { s: /denied|yetki/.test(e.message) ? 403 : 400, d: { message: e.message } }; }
  };
  return X;
}

// ---------- Telefon ----------
const kusur = [];
async function telefonAc(X, ad) {
  const t = await tarayiciAc({ genislik: EN, yukseklik: BOY, olcek: CIKTI ? 2 : 1 });
  const yanit = (id, s, govde, tur = 'application/json', bas = []) => t.cdp('Fetch.fulfillRequest', { requestId: id, responseCode: s, responseHeaders: [{ name: 'content-type', value: tur }, { name: 'cache-control', value: 'no-store' }, ...bas], body: Buffer.from(govde).toString('base64') }).catch(() => {});
  t.olaylarDinle('Fetch.requestPaused', async ({ requestId, request }) => {
    const u = new URL(request.url);
    if (u.pathname.endsWith('/js/uyelikAyar.js')) { const m = await readFile(join(KOK, 'js', 'uyelikAyar.js'), 'utf8'); return yanit(requestId, 200, m.replace('EPOSTA_ACIK = false', `EPOSTA_ACIK = ${!!X.epostaAcik}`).replace(/GIRIS_ACIK = \w+/, `GIRIS_ACIK = ${!X.girisKapali}`).replace(/SUNUCU = \{[^}]*\}/, "SUNUCU = { adres: location.origin + '/__sb', anahtar: 'deneme', google: 'deneme-istemci' }"), 'text/javascript'); }
    if (u.host === 'accounts.google.com') {
      const q = u.searchParams; assert.equal(q.get('response_type'), 'id_token'); assert.match(q.get('nonce'), /^[0-9a-f]{64}$/);
      const son = X.google ? `id_token=${Buffer.from(`${X.google.eposta}|${X.google.ad}`).toString('base64url')}` : 'error=access_denied';
      return yanit(requestId, 302, '', 'text/plain', [{ name: 'location', value: `${q.get('redirect_uri')}#${son}&state=${q.get('state')}` }]);
    }
    if (u.pathname.startsWith('/__sb')) {
      if (X.kapali) return t.cdp('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' }).catch(() => {});
      const bas = Object.fromEntries(Object.entries(request.headers).map(([k, v]) => [k.toLowerCase(), v]));
      const r = await X.cagir(request.method, u.pathname.slice(5) + u.search, request.postData ? JSON.parse(request.postData) : null, bas.authorization?.slice(7));
      return yanit(requestId, r.s, r.d === '' ? '' : JSON.stringify(r.d ?? null));
    }
    return t.cdp('Fetch.continueRequest', { requestId }).catch(() => {});
  });
  await t.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/js/uyelikAyar.js' }, { urlPattern: '*accounts.google.com*' }, { urlPattern: '*/__sb/*' }] });
  await t.cdp('Network.enable'); await t.cdp('Network.setBypassServiceWorker', { bypass: true });
  const T = { t, ad, js: t.js };
  T.bekle = async (sec, ms = 9000) => { for (let i = 0; i < ms / 60; i++) { if (await t.js(`return !!document.querySelector(${JSON.stringify(sec)})`).catch(() => false)) return; await bekle(60); } throw new Error(`${ad}: ${sec} gelmedi; ekranda: ${await t.js("return (document.querySelector('.uy-kat') || document.body).innerText.slice(0, 300)").catch(() => '?')}`); };
  T.yazi = () => t.js("return (document.querySelector('.sayfa-arka:last-of-type .sayfa') || document.querySelector('.uy-kat') || document.querySelector('#icerik')).innerText.replace(/\\s+/g, ' ')");
  T.var = async (soz, ms = 9000) => { let y = ''; for (let i = 0; i < ms / 60; i++) { y = await T.yazi().catch(() => ''); if (soz instanceof RegExp ? soz.test(y) : y.includes(soz)) return y; await bekle(60); } throw new Error(`${ad}: "${soz}" görünmedi; ekranda: ${y.slice(0, 400)}`); };
  T.bas = async (sec) => { await T.bekle(sec); await t.js(`const l = [...document.querySelectorAll(${JSON.stringify(sec)})].filter((x) => x.getClientRects().length); const e = l.at(-1); if (!e) throw new Error('görünmüyor: ${sec.replace(/'/g, '')}'); if (e.disabled) throw new Error('kapalı: ${sec.replace(/'/g, '')}'); e.click();`); await bekle(60); };
  T.riza = async () => { await T.bekle('.uy-onay'); await t.js(`const l = [...document.querySelectorAll('[data-uy-riza]')]; if (l.length !== 2) throw new Error('kutu sayısı'); l[0].click(); if (!document.querySelector('[data-uy="onayla"]').disabled && !('kaydir' in document.querySelector('[data-uy="onayla"]').dataset)) throw new Error('tek kutuyla açıldı'); l[1].click();`); };
  // Yazıya gerçekten basar (telefonda dokunuş, FARE=1 ile fare): örtülü ya da karşılanmayan bağlantı burada düşer
  T.oku = async (alt) => { const sec = `${alt} [data-uy="aydinlatma"]`; await T.bekle(sec); await bekle(500); const n = (await parcalar(t.js, sec)).length; assert.ok(n, `${ad}: bağlantı ekranda yok`);
    for (let i = 0; i < n; i++) { const p = (await parcalar(t.js, sec))[i]; assert.ok(p.ustte, `${ad}: ${sec} örtülü`); await dokun(t, p, !!process.env.FARE); await T.var('Bilgilerin nerede, kimde?', 4000); await bekle(350); await T.bas('.uy-metin-sayfa .sayfa-kapat'); await bekle(400); await T.bekle(sec); } };
  T.uy = (x) => T.bas(`[data-uy="${x}"]`);
  T.yaz = async (sec, v) => { await T.bekle(sec); await t.js(`const e = [...document.querySelectorAll(${JSON.stringify(sec)})].at(-1); e.focus(); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true }));`); };
  T.cek = async (dosya) => {
    await bekle(CIKTI ? 900 : 60);
    const l = await t.js(`const k = document.querySelector('.uy-kat') || document.documentElement, l = []; if (k.scrollWidth > k.clientWidth + 1) l.push('yatay taşma'); const d = document.querySelector('.uy-kat .k-alt-dugmeler'); if (d) { const b = d.getBoundingClientRect(); if (b.bottom > innerHeight + 1) l.push('düğme ekran dışında'); }
      for (const e of document.querySelectorAll('.uy-kat :is(.dugme, .uy-google span, .k-soru, .uy-kart b)')) if (e.scrollWidth > e.clientWidth + 2) l.push('sığmıyor: ' + e.textContent.slice(0, 40)); return l;`);
    for (const x of l) kusur.push(`${dosya}: ${x}`);
    if (CIKTI) await writeFile(join(CIKTI, `${dosya}.png`), await t.goruntu());
  };
  T.ac = async (yol = '/') => { await t.git(yol); await bekle(250); };
  T.durum = (ifade) => t.js(`const { store } = await import('/js/store.js'); const s = store.get(); return ${ifade};`);
  T.kur = async (kg, n = 3, adi = 'Deniz') => { await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { Object.assign(s.profil, { kurulum: true, ad: '${adi}', cinsiyet: 'k', boy: 168, kilo: ${kg}, hedefKilo: 60, yas: 30, tema: '${TEMA}', baslangicKilo: ${kg}, baslangicTarih: '2026-12-20' }); for (let i = 0; i < ${n}; i++) { const g = '2026-12-' + (20 - i); s.gunler[g] = { ...(s.gunler[g] || {}), su: 500 + i, ogun: { ogle: [{ id: '${adi}' + i, ad: 'Çorba', kcal: 180 }] } }; s.tarti.push({ t: g, kg: ${kg} + i / 10 }); } s.tarti.sort((a, b) => a.t.localeCompare(b.t)); s.gorulenSurum = '9.9.9'; });`); await bekle(260); };
  T.temaKoy = () => t.js(`document.documentElement.dataset.tema = '${TEMA}'; const { store } = await import('/js/store.js'); store.sessiz((s) => { s.profil.tema = '${TEMA}'; });`);
  T.kapat = async () => { for (const h of t.hatalar) if (!/Üyelik:|net::ERR/.test(h)) kusur.push(`${ad} hata: ${h.slice(0, 300)}`); await t.kapat(); };
  await T.ac(); await T.temaKoy(); if (TEMA !== 'koyu') await T.ac();
  return T;
}
const hesapKaydi = async (X, eposta) => { const r = (await X.db.query('select k.tur, k.anahtar, k.veri from public.kayit k join auth.users a on a.id = k.uid where a.email = $1 and not k.silindi', [eposta])).rows; return { say: r.length, gun: r.filter((x) => x.tur === 'gun').length, yazi: JSON.stringify(r) }; };
const eslesene = async (f, ne, ms = 12000) => { for (let i = 0; i < ms / 150; i++) { if (await f()) return; await bekle(150); } throw new Error(ne); };

const senaryo = {
  async 'google-yeni'(X, ac) {
    const T = await ac('telefon1'); await T.bekle('.uy-ilk'); await T.cek('01-karsilama');
    await T.uy('google'); await T.bekle('.uy-onay'); await T.cek('02-onay');
    assert.equal(await T.js('return location.hash'), '#/bugun'); assert.ok(!(await T.js('return JSON.stringify(history.state) + location.href')).includes('id_token'));
    assert.equal(await T.js(`const d = document.querySelector('[data-uy="onayla"]'); return d.disabled || 'kaydir' in d.dataset`), true, 'kutu boşken onaylanmaz'); assert.equal(await T.js(`return document.querySelector('[data-uy-riza]').checked`), false);
    await T.uy('aydinlatma'); await T.var('Bilgilerin nerede, kimde?'); await T.var('Kiloaresmi@gmail.com'); await T.cek('03-aydinlatma'); await T.bas('.sayfa-kapat'); await bekle(350);
    await T.riza(); await T.uy('onayla'); await T.var('Kaydın tamam'); await T.cek('04-hazir');
    assert.equal((await hesapKaydi(X, 'deniz@ornek.com')).say, 0, 'kurulum bitmeden varsayılanlar gitmez');
    await T.uy('basla'); await T.bekle('#k-ad'); assert.equal(await T.js("return document.querySelector('#k-ad').value"), 'Deniz'); assert.ok(!(await T.js("return document.querySelector('.uy-kat')")));
    await T.kur(82.5); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 3, 'kurulumdan sonra kayıt gitmedi');
    await T.ac('/#/daha'); await T.bekle('.uy-serit'); await T.cek('05-araclar'); await T.bas('.uy-serit'); await T.var('Son eşitleme'); const y = await T.var('82,5'); assert.match(y, /Kadın/); await T.cek('06-hesabim');
    // İkinci telefon: aynı hesap, kayıtlar geri gelir, sorular sorulmaz
    const I = await ac('telefon2'); await I.uy('google'); await I.var('Tekrar hoş geldin'); await I.cek('07-geldi'); assert.equal(await I.durum('s.tarti.length'), 3); await I.uy('basla'); await I.bekle('.bugun-bas, .bb-sol');
    // Bir telefonda yazılan ötekine gelir
    await I.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.tarti.push({ t: '2026-12-24', kg: 81.9 }); s.profil.kilo = 81.9; });`); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).yazi.includes('81.9'), 'ikinci telefonun kaydı gitmedi');
    await T.ac('/?r=2#/daha'); await eslesene(() => T.durum('s.tarti.length === 4'), 'birinci telefona gelmedi');
  },
  // Aydınlatma metni: karşılama, giriş, onay ve Hesabım; hepsinde gerçek dokunuşla
  async 'aydinlatma'(X, ac) {
    const T = await ac('telefon1'); await T.oku('.uy-ilk'); await T.uy('google'); await T.oku('.uy-onay'); assert.equal(await T.js("return [...document.querySelectorAll('[data-uy-riza]')].some((x) => x.checked)"), false, 'metni okumak kutu işaretlemez');
    await T.riza(); await T.oku('.uy-onay'); assert.equal(await T.js("return [...document.querySelectorAll('[data-uy-riza]')].every((x) => x.checked)"), true, 'metin kapanınca kutular durur');
    await T.uy('onayla'); await T.uy('basla'); await T.bekle('#k-ad'); await T.kur(80); await T.ac('/?o=2#/daha'); await T.bas('.uy-serit'); await T.oku('.sayfa');
  },
  async 'google-vazgec'(X, ac) { X.google = null; const T = await ac('vazgeçen'); await T.uy('google'); await bekle(1500); await T.bekle('.uy-ilk'); assert.ok(!(await T.js("return !!document.querySelector('.uy-kat')"))); assert.equal(await T.js('return location.hash'), '#/bugun'); },
  async 'eposta-yeni'(X, ac) {
    X.epostaAcik = true;
    const T = await ac('telefon1'); await T.uy('eposta'); await T.var('E-postanla kaydol'); await T.cek('10-kayit');
    await T.yaz('[data-uy-adres]', 'ece@ornek'); await T.yaz('[data-uy-sifre]', 'kisa'); assert.equal(await T.js(`return document.querySelector('[data-uy="kaydol"]').disabled`), true);
    await T.yaz('[data-uy-adres]', 'Ece@Ornek.com'); await T.yaz('[data-uy-sifre]', 'sakin limon 42'); await T.uy('kaydol'); await T.var('Kodu yaz'); await T.cek('11-kod'); await T.var('ece@ornek.com');
    await T.yaz('[data-uy-kod]', '000000'); await T.var('Bu kod tutmadı'); await T.cek('12-yanlis');
    // Uygulama kapanıp açılır: kod ekranından sürer, şifre yeniden sorulur
    await T.ac(); await T.var('Kodu yaz'); await T.yaz('[data-uy-kod]', X.posta.at(-1).kod); await T.var('Yeni şifreni belirle'); await T.cek('13-yarim'); await T.yaz('[data-uy-sifre]', 'sakin limon 42'); await T.uy('sifre-yaz');
    await T.bekle('.uy-onay'); await T.uy('telefonda'); await T.var('yalnız bu telefonda duracak'); await T.uy('basla'); await T.bekle('#k-ad');
    await T.kur(70); await bekle(4600); assert.equal((await hesapKaydi(X, 'ece@ornek.com')).say, 0, 'onay yokken hiçbir şey gitmez');
    assert.ok(!X.istekler.some((x) => /rpc/.test(x.yol) && JSON.stringify(x.g).includes('limon'))); assert.ok(!(await T.js('return JSON.stringify({ ...localStorage })')).includes('limon'), 'şifre telefonda durmaz');
    await T.ac('/#/daha'); await T.var('Kayıtların yalnız bu telefonda'); await T.bas('.uy-serit'); await T.bas('[data-uy-sakla]'); await T.bekle('.uy-onay .k-geri'); await T.riza(); await T.uy('onayla'); await eslesene(async () => (await hesapKaydi(X, 'ece@ornek.com')).gun === 3, 'Hesabım anahtarıyla gitmedi');
    // Kapatınca sunucudaki kopya silinir, telefondaki kalır
    await bekle(400); await T.bas('.uy-serit'); await T.bas('[data-uy-sakla]'); await T.bas('[data-onay="1"]'); await eslesene(async () => (await hesapKaydi(X, 'ece@ornek.com')).say === 0, 'kopya silinmedi'); assert.equal(await T.durum('s.tarti.length'), 3);
    // Sonraki girişte kod yok; yanlış şifre yerinde söylenir
    const I = await ac('telefon2'), n = X.posta.length; await I.uy('girise'); await I.var('Tekrar hoş geldin'); await I.cek('14-giris'); await I.yaz('[data-uy-adres]', 'ece@ornek.com'); await I.yaz('[data-uy-sifre]', 'yanlis sifre'); await I.uy('gir'); await I.var('E-posta ya da şifre tutmadı'); await I.cek('15-giris-hata');
    await I.yaz('[data-uy-sifre]', 'sakin limon 42'); await I.uy('gir'); await I.bekle('.uy-onay'); assert.equal(X.posta.length, n, 'girişte kod gelmez');
  },
  async 'sifre-unuttum'(X, ac) {
    X.epostaAcik = true;
    await X.db.query(`insert into auth.users (email, email_confirmed_at, sifre, raw_app_meta_data) values ('can@ornek.com', now(), 'eski sifre 1', '{"provider":"email"}')`);
    const T = await ac('telefon1'); await T.uy('girise'); await T.yaz('[data-uy-adres]', 'can@ornek.com'); await T.uy('unuttum'); await T.var('Şifreni yenileyelim'); await T.cek('20-unut'); await T.uy('sifre-iste'); await T.var('bizde kayıtlıysa'); await T.cek('21-sifir');
    await T.yaz('[data-uy-kod]', X.posta.at(-1).kod); await T.var('Yeni şifreni belirle'); await T.cek('22-yeni'); await T.yaz('[data-uy-sifre]', 'yepyeni sifre'); await T.uy('sifre-yaz'); await T.var('Şifren yenilendi'); await T.cek('23-yenilendi'); await T.uy('basla'); await T.bekle('.uy-onay');
    // Bağlantıyla: anahtar adreste kalmaz, ancak kaydedince harcanır; ikinci kez açılınca nedeni söylenir
    await X.cagir('POST', '/auth/v1/recover', { email: 'can@ornek.com' }); const { anahtar } = X.posta.at(-1), I = await ac('telefon2'); await I.ac(`/?b=1#sifre=${anahtar}`); await I.var('Yeni şifreni belirle'); assert.ok(!(await I.js('return location.href')).includes(anahtar)); assert.equal(X.kodlar.size, 1);
    await I.yaz('[data-uy-sifre]', 'baglanti sifresi'); await I.uy('sifre-yaz'); await I.var('Telefonundaki Kiloa'); await I.cek('24-baglanti'); assert.equal(X.oturumlar.size, 1, 'öteki telefonun oturumu kapandı');
    const U = await ac('telefon3'); await U.ac(`/?b=2#sifre=${anahtar}`); await U.yaz('[data-uy-sifre]', 'ucuncu sifre'); await U.uy('sifre-yaz'); await U.var('Bu bağlantı kullanılmış'); await U.cek('25-baglanti-bitti');
  },
  async 'kayitli-adres'(X, ac) {
    X.epostaAcik = true;
    const T = await ac('telefon1'); await T.uy('google'); await T.bekle('.uy-onay'); await T.riza(); await T.uy('onayla'); await T.uy('basla'); await T.kur(77.7); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 3, 'gitmedi');
    await X.db.query(`update public.uye set kayit = now() - interval '9 days'`);
    const I = await ac('telefon2'); await I.uy('eposta'); await I.yaz('[data-uy-adres]', 'deniz@ornek.com'); await I.yaz('[data-uy-sifre]', 'sakin limon 42'); await I.uy('kaydol'); await I.var('Kodu yaz'); await I.yaz('[data-uy-kod]', X.posta.at(-1).kod); await I.var('Seni tanıyoruz'); await I.cek('30-kayitli');
    assert.equal((await X.db.query('select * from auth.users')).rows.length, 1, 'ikinci hesap açılmaz'); assert.equal(await I.durum('s.tarti.length'), 3);
  },
  async 'hesapsizdan'(X, ac) {
    const T = await ac('telefon1'); await T.uy('hesapsiz'); await T.bekle('#k-ad'); await T.kur(90, 5); await T.ac('/#/daha'); await T.var('Hesap aç, kaybolmasınlar'); await T.bas('.uy-serit'); await T.var('5 günlük kaydın'); await T.cek('40-hesap-ac'); await T.uy('google'); await T.bekle('.uy-onay'); await T.riza(); await T.uy('onayla'); await T.var('Kartın da doldu'); await T.cek('41-eklendi'); assert.equal((await hesapKaydi(X, 'deniz@ornek.com')).gun, 5);
    // İkinci telefonda da hesapsız kayıt var: sorulur, "benim" deyince birleşir
    await X.db.query(`update public.uye set kayit = now() - interval '9 days'`);
    const I = await ac('telefon2'); await I.kur(88, 2, 'Baska'); await I.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.gunler['2026-11-01'] = { su: 900 }; });`); await bekle(300); await I.ac('/#/daha'); await I.bas('.uy-serit'); await I.uy('google'); await I.var('Bu telefondaki kayıtlar senin mi?'); await I.cek('42-sahipsiz'); await I.uy('benim'); await I.var('Kayıtların birleşti'); await I.cek('43-birlesti'); assert.equal(await I.durum("Object.keys(s.gunler).filter((g) => g < '2026-12-21').length"), 6);
    // Üçüncü telefonda "benim değil": karışmaz, silinmez, çıkınca geri gelir
    const U = await ac('telefon3'); await U.kur(123.4, 2, 'Abla'); await U.ac('/#/daha'); await U.bas('.uy-serit'); await U.uy('google'); await U.uy('degil'); await U.var('Tekrar hoş geldin'); assert.ok(!(await hesapKaydi(X, 'deniz@ornek.com')).yazi.includes('123.4')); assert.ok(!JSON.stringify(await U.durum('s.tarti')).includes('123.4')); await U.uy('basla');
    await U.ac('/#/daha'); await U.bas('.uy-serit'); await U.uy('cik'); await U.var('Çık ve bu telefondan kaldır'); await U.cek('44-cikis'); await U.uy('cik-kal'); await bekle(1200); await U.bekle('#icerik'); await eslesene(async () => JSON.stringify(await U.durum('s.tarti').catch(() => '')).includes('123.4'), 'hesapsız kayıt geri gelmedi');
  },
  async 'baskasinin'(X, ac) {
    const T = await ac('telefon1'); await T.uy('google'); await T.bekle('.uy-onay'); await T.riza(); await T.uy('onayla'); await T.uy('basla'); await T.kur(111.1); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 3, 'gitmedi');
    await T.ac('/#/daha'); await T.bas('.uy-serit'); await T.uy('cik'); await T.var('Çık ve bu telefondan kaldır'); await T.uy('cik-kal'); await bekle(900); assert.equal(await T.durum('s.tarti.length'), 3, 'çıkınca kayıt telefonda kalır');
    X.google = { eposta: 'ayse@ornek.com', ad: 'Ayşe Kaya' }; await T.ac('/#/daha'); await T.bas('.uy-serit'); await T.uy('google'); await T.var('başka bir hesabın kayıtları var'); await T.cek('50-baskasinin'); assert.ok(!JSON.stringify(await T.durum('s')).includes('111.1')); await T.uy('basla'); await T.bekle('.uy-onay'); await T.riza(); await T.uy('onayla'); await T.var('Kaydın tamam'); await T.uy('basla'); await T.kur(66.6, 2, 'Ayse');
    await eslesene(async () => (await hesapKaydi(X, 'ayse@ornek.com')).gun === 2, 'ayşe gitmedi'); assert.ok(!(await hesapKaydi(X, 'ayse@ornek.com')).yazi.includes('111.1')); assert.ok(!(await hesapKaydi(X, 'deniz@ornek.com')).yazi.includes('66.6'));
    await T.ac('/#/daha'); await T.bas('.uy-serit'); await T.uy('cik'); await T.uy('cik-kal'); await bekle(900); X.google = { eposta: 'deniz@ornek.com', ad: 'Deniz Yılmaz' }; await T.ac('/#/daha'); await T.bas('.uy-serit'); await T.uy('google'); await eslesene(async () => JSON.stringify(await T.durum('s.tarti').catch(() => '')).includes('111.1'), 'sahibi girince gelmedi'); assert.ok(!JSON.stringify(await T.durum('s')).includes('66.6'));
  },
  async 'silme-kaldirma'(X, ac) {
    const T = await ac('telefon1'); await T.uy('google'); await T.bekle('.uy-onay'); await T.riza(); await T.uy('onayla'); await T.uy('basla'); await T.kur(95); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 3, 'gitmedi');
    await T.ac('/#/daha'); await T.bas('.uy-serit'); await T.uy('cik'); await T.var('Çık ve bu telefondan kaldır'); await T.uy('cik-kaldir'); await T.bekle('.uy-ilk'); assert.equal((await hesapKaydi(X, 'deniz@ornek.com')).gun, 3); assert.ok(!(await T.js('return JSON.stringify({ ...localStorage })')).includes('Çorba'), 'telefonda kayıt kalmaz');
    await T.uy('google'); await T.var('Tekrar hoş geldin'); assert.equal(await T.durum('s.tarti.length'), 3); await T.uy('basla');
    // "Tüm verileri sil": telefondakiler gider, hesaptakiler durur, kendiliğinden geri gelmez
    await T.ac('/#/daha'); await T.bas('[data-e="sil"]'); await T.var('Hesabındaki kayıtlar durur'); await T.bas('[data-onay="1"]'); await bekle(500); await T.bas('[data-onay="1"]'); await T.bekle('.uy-ilk'); await bekle(4500); assert.equal(await T.durum('s.tarti.length'), 0); assert.equal((await hesapKaydi(X, 'deniz@ornek.com')).gun, 3);
    await T.uy('google'); await T.var('Tekrar hoş geldin'); await T.uy('basla');
    // Hesap silme: sunucuda hiçbir şey kalmaz, telefondaki durur
    await T.ac('/#/daha'); await T.bas('.uy-serit'); await T.uy('sil'); await T.var('en geç 7 gün'); await T.cek('60-sil'); await T.uy('sil-kesin'); await T.var('Hesabın silindi'); await T.cek('61-silindi'); for (const tb of ['auth.users', 'public.uye', 'public.kayit', 'public.onay']) assert.equal((await X.db.query(`select * from ${tb}`)).rows.length, 0, tb); assert.equal(await T.durum('s.tarti.length'), 3); await T.uy('basla'); await T.var('Hesap aç, kaybolmasınlar');
  },
  async 'yonetici'(X, ac) {
    const T = await ac('telefon1'); await T.uy('google'); await T.bekle('.uy-onay'); await T.riza(); await T.uy('onayla'); await T.uy('basla'); await T.kur(82.5); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 3, 'gitmedi');
    await T.ac('/?y=1#/daha'); await T.bas('.uy-serit'); await T.var('Hesabımda sakla'); assert.ok(!(await T.yazi()).includes('Yönetici'), 'yetkisiz üye düğmeyi görmez'); await T.js(`const m = await import('/js/uyelik.js'); let k = ''; try { await m.yoneticiOzet(); } catch (e) { k = e.kod; } if (k !== 'yetki-yok') throw new Error('sunucu geçirdi: ' + k);`);
    await X.db.exec(`insert into public.yonetici select uid from public.uye; insert into auth.users (email, email_confirmed_at, last_sign_in_at) select 'kisi' || i || '@ornek.com', now(), now() from generate_series(1, 60) i; update public.uye set ad = case when no % 7 = 0 then null else 'Kişi ' || no end, cinsiyet = case when no % 7 = 0 then null when no % 2 = 0 then 'k' else 'e' end, kayit = now() - no * interval '9 hours', son = now() - no * interval '15 hours' where no > 1`);
    await T.ac('/?y=2#/daha'); await T.bas('.uy-serit'); await T.uy('yonetici'); await T.bekle('.uy-uye'); assert.equal(await T.js("return document.querySelectorAll('.uy-uye').length"), 25); const y = await T.var('61'); assert.ok(!/82,5/.test(y)); await T.cek('80-yonetici');
    await T.bas('[data-uy-cins="k"]'); await T.var('kişi bulundu'); assert.ok(await T.js("return [...document.querySelectorAll('.uy-uye .cins')].every((x) => x.textContent === 'Kadın')")); await T.bas('[data-uy-esit="aktif"]'); await bekle(400); await T.cek('81-kadin-aktif'); await T.uy('temizle'); await bekle(400);
    await T.uy('sonraki'); await eslesene(() => T.js("return document.querySelector('.uy-sayfa span').textContent.startsWith('26')"), 'sayfa'); await T.uy('onceki'); await bekle(300);
    await T.yaz('[data-uy-ara]', 'kisi 12'); await T.var('1 kişi bulundu'); assert.equal(await T.js("return document.activeElement.dataset.uyAra !== undefined"), true, 'yazarken odak kaçmaz'); await T.bas('[data-uye]'); await T.var('Kaydoldu'); await T.cek('82-kisi'); await T.bas('.sayfa-kapat'); await bekle(350);
    await T.uy('temizle'); await T.bas('[data-uy-sekme="gecmis"]'); await T.var('Kim ne zaman geldi'); await T.cek('83-gecmis'); await T.js('history.back()'); await bekle(300); assert.equal(await T.js("return !!document.querySelector('.uy-kat')"), false, 'geri tuşu kapatır');
  },
  async 'internetsiz'(X, ac) {
    X.epostaAcik = true;
    const T = await ac('telefon1'); await T.uy('google'); await T.bekle('.uy-onay'); await T.riza(); X.kapali = true; await T.uy('onayla'); await T.var('İnternete ulaşılamadı'); await T.cek('70-onay-ag'); X.kapali = false; await T.uy('onayla'); await T.var('Kaydın tamam'); await T.uy('basla'); await T.kur(84);
    await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 3, 'gitmedi');
    X.kapali = true; await T.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.gunler['2026-12-01'] = { su: 750 }; });`); await bekle(4600); await T.ac('/#/daha'); await T.var('Gönderilmeyi bekliyor').catch(() => {}); assert.equal(await T.durum("s.gunler['2026-12-01'].su"), 750); await T.bas('.uy-serit'); await T.cek('71-bekliyor'); assert.ok(await T.js("return !!localStorage.getItem('kiloa.oturum')")); X.kapali = false; await T.js("dispatchEvent(new Event('online'))"); await eslesene(async () => (await hesapKaydi(X, 'deniz@ornek.com')).gun === 4, 'internet gelince gitmedi');
    // Yeni telefon, kayıtlar inerken internet kesilir
    const I = await ac('telefon2'); await I.uy('girise'); X.kapali = true; await I.yaz('[data-uy-adres]', 'deniz@ornek.com'); await I.yaz('[data-uy-sifre]', 'herhangi'); await I.uy('gir'); await I.var('İnternete ulaşılamadı'); await I.cek('72-giris-ag'); X.kapali = false;
  },
  // E-posta kapalıyken hiçbir ekranda e-posta kaydı, şifre ya da kod sözü kalmaz
  async 'yalniz-google'(X, ac) {
    const T = await ac('telefon1'), temiz = async () => assert.doesNotMatch(await T.yazi(), /şifre(?!li)|kod yolla|E-posta ile/i);
    await T.bekle('.uy-ilk'); await temiz(); assert.ok(!(await T.js(`return !!document.querySelector('[data-uy="eposta"]')`)));
    await T.uy('girise'); await T.var('Tekrar hoş geldin'); await temiz(); await T.cek('90-google-giris'); await T.js('history.back()'); await bekle(350); await T.bekle('.uy-ilk'); assert.ok(!(await T.js("return !!document.querySelector('.uy-kat')")));
    X.google = null; await T.uy('girise'); await T.uy('google'); await bekle(1500); await T.bekle('.uy-ilk'); X.google = { eposta: 'deniz@ornek.com', ad: 'Deniz Yılmaz' };
    await T.uy('girise'); await T.uy('google'); await T.bekle('.uy-onay'); await temiz(); await T.uy('aydinlatma'); await T.var('Bilgilerin nerede, kimde?'); await temiz();
    const U = await ac('telefon2'); await U.kur(80); await U.ac('/#/daha'); await U.bas('.uy-serit'); await U.var('günlük kaydın'); await U.cek('91-hesap-ac'); assert.doesNotMatch(await U.yazi(), /E-posta ile|şifre/i);
  },
  async 'giris-kapali'(X, ac) { // acil kapatma (js/uyelikAyar.js GIRIS_ACIK): yeni giriş yok, girmiş üye sürer
    const T = await ac('telefon1'); await T.uy('google'); await T.riza(); await T.uy('onayla'); await T.uy('basla'); await T.bekle('#k-ad'); await T.kur(80);
    X.girisKapali = true;
    await T.ac('/?g=2#/daha'); await T.bekle('.uy-serit'); await T.var('Hesabım'); await T.cek('92-kapali-uye');
    const U = await ac('telefon2'); await U.bekle('.kurulum [data-ileri]'); assert.ok(!(await U.js("return !!document.querySelector('[data-uy]')")), 'kayıt ve giriş düğmesi kalkar'); await U.cek('93-kapali-karsilama');
    await U.kur(80); await U.ac('/?g=3#/daha'); assert.ok(!(await U.js("return !!document.querySelector('.uy-serit')")), 'üye olmayanda hesap şeridi yok');
  },
  async 'geri-tusu'(X, ac) {
    X.epostaAcik = true;
    const T = await ac('telefon1'), geri = async () => { await T.js('history.back()'); await bekle(350); };
    await T.uy('girise'); await T.uy('unuttum'); await T.var('Şifreni yenileyelim'); await geri(); await T.var('E-postan ve şifrenle gir'); await geri(); await T.bekle('.uy-ilk'); assert.ok(!(await T.js("return !!document.querySelector('.uy-kat')")));
    await T.uy('google'); await T.bekle('.uy-onay'); await geri(); await geri(); await T.bekle('.uy-kat .uy-onay'); await T.uy('telefonda'); await geri(); await T.var('Kaydın tamam'); await T.uy('basla'); await T.bekle('#k-ad'); await geri(); await T.bekle('#k-ad');
  },
};
const istenen = process.argv.slice(2), isler = Object.keys(senaryo).filter((x) => !istenen.length || istenen.includes(x)); let bozuk = 0;
const kosu = async (ad) => {
  const X = await sunucuAc(), telefonlar = [], z = Date.now();
  try { await senaryo[ad](X, async (t) => { const T = await telefonAc(X, `${ad}/${t}`); telefonlar.push(T); return T; }); console.log(`✓ ${ad} ${((Date.now() - z) / 1000).toFixed(1)} sn`); } catch (e) { bozuk++; console.log(`✗ ${ad}: ${e.message}\n${(e.stack.match(/uyelik-akis\.mjs:\d+:\d+/g) || []).join(' ')}`); if (CIKTI) await writeFile(join(CIKTI, `HATA-${ad}.png`), await telefonlar.at(-1)?.t.goruntu() || '').catch(() => {}); }
  await Promise.all(telefonlar.map((T) => T.kapat().catch(() => {}))); await X.db.close();
};
const calisan = Array.from({ length: +process.env.ES || 3 }, async () => { while (isler.length) await kosu(isler.shift()); }); await Promise.all(calisan);
console.log(kusur.join('\n') || 'kusur yok'); process.exit(bozuk || kusur.length ? 1 : 0);
