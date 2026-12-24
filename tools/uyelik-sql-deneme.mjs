#!/usr/bin/env node
// sunucu/supabase/uyelik.sql'i gerçek Postgres'te dener (canlıya dokunmaz): satır güvenliği, onay, silme, defter, yönetici ve
// eşitleme senaryoları. Postgres bellekte çalışır: PGLITE=/yol/node_modules/@electric-sql/pglite/dist/index.js node tools/uyelik-sql-deneme.mjs
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { senaryolar, rastgeleDeneme, telefon } from './uyelik-senaryo.mjs';
const { PGlite } = await import(process.env.PGLITE || '@electric-sql/pglite');
const db = new PGlite();
// Supabase'in kurduğu parçaların eşi: roller, auth.users, auth.uid() ve public'e varsayılan geniş yetkiler
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz, last_sign_in_at timestamptz, raw_app_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to public;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
const sql = await readFile(new URL('../sunucu/supabase/uyelik.sql', import.meta.url), 'utf8');
await db.exec(sql); await db.exec(sql); // iki kez çalıştırmak zarar vermez
let n = 0;
const uyeAc = async (saglayici = 'google') => (await db.query(`insert into auth.users (email, email_confirmed_at, last_sign_in_at, raw_app_meta_data) values ($1, now(), now(), $2) returning id`, [`u${++n}@ornek.com`, { provider: saglayici }])).rows[0].id;
// Her çağrı, PostgREST'teki gibi kendi işleminde ve kişinin rolüyle
const kisi = (uid, rol = 'authenticated') => (q, p = []) => db.transaction(async (t) => { await t.query(`select set_config('request.uid', $1, true)`, [uid || '']); await t.exec(`set local role ${rol}`); return (await t.query(q, p)).rows; });
const esitleyen = (q) => async ({ p_degisen, p_son }) => (await q('select public.esitle($1::jsonb, $2::bigint) c', [JSON.stringify(p_degisen), p_son]))[0].c;
const onayli = async () => { const q = kisi(await uyeAc()); await q(`select public.onay_yaz(true, '2026-12')`); return q; };
let say = 0; const tamam = (ad) => { say++; console.log('✓', ad); };
const red = (soz, kod) => assert.rejects(soz, (e) => { assert.match(String(e.message), kod); return true; });

for (const [ad, fn] of Object.entries(senaryolar)) { await fn(async () => esitleyen(await onayli())); tamam(ad); }
for (let i = 1; i <= 6; i++) await rastgeleDeneme(i, esitleyen(await onayli())); tamam('rastgele üç telefon');

{ // Onay
  const u = await uyeAc(), q = kisi(u);
  await red(q(`select public.esitle('[]', 0)`), /onay-yok/); await q(`select public.onay_yaz(true, '2026-12')`);
  await q(`select public.esitle('[{"t":"alan","a":"profil","v":{"kilo":90}}]', 0)`);
  assert.equal((await q('select * from public.kayit')).length, 1); await q(`select public.onay_yaz(false, '2026-12')`);
  assert.equal((await q('select * from public.kayit')).length, 0); await red(q(`select public.esitle('[]', 0)`), /onay-yok/);
  assert.deepEqual((await q('select verildi from public.onay order by id')).map((x) => x.verildi), [true, false]); tamam('onaysız yazılmaz, geri alınca silinir, kanıtı kalır');
}
{ // Satır güvenliği
  const a = await uyeAc(), b = await uyeAc(), A = kisi(a), B = kisi(b), Y = kisi(null, 'anon');
  for (const q of [A, B]) await q(`select public.onay_yaz(true, '2026-12')`);
  await A(`select public.esitle('[{"t":"alan","a":"profil","v":{"kilo":90}}]', 0)`);
  assert.equal((await B('select * from public.kayit')).length, 0); assert.equal((await B('select uid from public.uye')).length, 1); assert.equal((await B('select * from public.onay')).length, 1);
  assert.equal((await B(`select public.esitle('[]', 0) c`))[0].c.gelen.length, 0);
  for (const q of [`insert into public.kayit (uid, tur, anahtar, veri, surum) values ('${a}', 'alan', 'x', '1', 9)`, `update public.kayit set veri = '0'`, 'delete from public.kayit', `update public.uye set saklama = true`, 'select * from public.olay', 'select * from public.yonetici', `insert into public.yonetici values ('${b}')`, 'select * from auth.users']) await red(B(q), /permission denied/);
  for (const q of ['select * from public.kayit', 'select * from public.uye', `select public.esitle('[]', 0)`, 'select public.uyeligim()', 'select public.hesabimi_sil()', 'select public.yonetici_ozet()']) await red(Y(q), /permission denied/);
  await red(kisi(null)('select public.uyeligim()'), /giris-yok/); await red(B('select public.yonetici_ozet()'), /yetki-yok/); await red(B(`select public.uyelik_defteri()`), /permission denied|trigger/);
  tamam('başkasının kaydı okunmaz, yazılmaz; girişsiz hiçbir şey açık değil');
}
{ // Sınırlar
  const q = await onayli();
  await red(q('select public.esitle($1::jsonb, 0)', [JSON.stringify([{ t: 'alan', a: 'x', v: 'a'.repeat(1000001) }])]), /buyuk/);
  await red(q('select public.esitle($1::jsonb, 0)', [JSON.stringify(Array(401).fill({ t: 'alan', a: 'x', v: 1 }))]), /cok/);
  await red(q(`select public.esitle('[{"t":"baska","a":"x","v":1}]', 0)`), /check/); await red(q(`select public.esitle('[{"t":"alan","a":"x"}]', 0)`), /bos/);
  assert.equal((await q('select * from public.kayit')).length, 0);
  for (let i = 0; i < 30; i++) await q('select public.esitle($1::jsonb, 0)', [JSON.stringify([{ t: 'alan', a: `d${i}`, v: 'a'.repeat(999000) }])]);
  await red(q('select public.esitle($1::jsonb, 0)', [JSON.stringify([{ t: 'alan', a: 'son', v: 'a'.repeat(999000) }])]), /dolu/); tamam('boyut ve biçim sınırları');
}
{ // Kayıt defteri, silme, yönetici
  await db.exec('truncate public.olay');
  const kod = (await db.query(`insert into auth.users (email) values ('kod@ornek.com') returning id`)).rows[0].id;
  assert.equal((await db.query('select * from public.uye where uid = $1', [kod])).rows.length, 0, 'kod girilmeden üye olmaz');
  await db.query('update auth.users set email_confirmed_at = now(), last_sign_in_at = now() where id = $1', [kod]);
  await db.query(`update auth.users set last_sign_in_at = now() + interval '2 hours' where id = $1`, [kod]);
  const y = await uyeAc(), Q = kisi(y), K = kisi(kod);
  await K(`select public.onay_yaz(true, '2026-12')`); const t = telefon(esitleyen(K)); t.yaz((s) => { s.tarti = [{ t: '2026-12-24', kg: 77.7 }]; }); await t.esitle();
  await db.query('insert into public.yonetici values ($1)', [y]);
  let o = (await Q('select public.yonetici_ozet() c'))[0].c;
  assert.deepEqual(o.olaylar.map((x) => x.tur).sort(), ['giris', 'kayit', 'kayit']); assert.equal(o.gunler.length, 14); assert.equal(o.gunler.at(-1), o.toplam); assert.ok(o.uyeler.some((x) => x.yol === 'eposta')); assert.ok(o.uyeler.some((x) => x.yol === 'google'));
  assert.ok(!JSON.stringify(o).includes('77.7')); assert.deepEqual(Object.keys(o.uyeler[0]).sort(), ['eposta', 'kayit', 'no', 'son', 'yol']); assert.equal((await Q('select public.uyeligim() c'))[0].c.yonetici, true);
  await K('select public.hesabimi_sil()');
  for (const tb of ['uye', 'kayit', 'onay']) assert.equal((await db.query(`select * from public.${tb} where uid = $1`, [kod])).rows.length, 0, tb);
  assert.equal((await db.query('select * from auth.users where id = $1', [kod])).rows.length, 0);
  o = (await Q('select public.yonetici_ozet() c'))[0].c; assert.equal(o.olaylar.filter((x) => x.tur === 'silme').length, 1); assert.ok(!JSON.stringify(o).includes('kod@ornek.com')); tamam('defter, hesap silme, yönetici özeti');
}
console.log(`${say} deneme geçti`);
process.exit(0);
