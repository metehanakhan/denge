-- Kiloa üyeliği (24 Aralık 2026). Supabase projesi: kiloa. SQL Editor'da baştan sona çalıştırılır; iki kez çalıştırmak zarar vermez.
-- Bildirim tablolarından (cihaz, saat, ayar; kurulum.sql) bağımsızdır, onlara dokunmaz. Gizli değer içermez.
--
-- Kural: tablolar istemciye kapalı ya da yalnız kendi satırını OKUMAYA açıktır; her yazma aşağıdaki işlevlerden geçer.
-- İşlevler kişiyi auth.uid()'den bilir, istekten uid almaz. Sağlık bilgisi (kayit.veri) açık onay olmadan yazılmaz.

create table if not exists public.uye (
  uid uuid primary key references auth.users (id) on delete cascade,
  no bigint generated always as identity,
  kayit timestamptz not null default now(),
  son timestamptz not null default now(),        -- son kullanım (eşitleme ya da açılış)
  saklama boolean not null default false,         -- açık onay sürüyor mu
  onay_metin text,                                -- onayladığı aydınlatma metninin sürümü
  onay_z timestamptz,
  surum bigint not null default 0,                -- kişinin değişiklik sayacı
  boyut bigint not null default 0                 -- kayıtların toplam büyüklüğü (bayt)
);
-- Yönetici ekranında görünen iki alan. Yalnız kayıtlarını hesabında saklamaya onay verende dolar (esitle, profil alanından);
-- onay geri alınınca boşalır. Başka hiçbir kayıt içeriği buraya kopyalanmaz.
alter table public.uye add column if not exists ad text;
alter table public.uye add column if not exists cinsiyet text check (cinsiyet in ('k', 'e'));
create index if not exists uye_kayit on public.uye (kayit desc);
create index if not exists uye_son on public.uye (son desc);
create table if not exists public.kayit (
  uid uuid not null references public.uye (uid) on delete cascade,
  tur text not null check (tur in ('alan', 'gun')),
  anahtar text not null check (char_length(anahtar) between 1 and 60),
  veri jsonb,                                     -- silinen kayıtta null
  silindi boolean not null default false,
  surum bigint not null,
  z timestamptz not null default now(),           -- telefonda değiştiği an (en çok şimdi)
  primary key (uid, tur, anahtar)
);
create index if not exists kayit_surum on public.kayit (uid, surum);
-- Onayın kanıtı: kim, hangi metne, ne zaman evet ya da hayır dedi. Hesapla birlikte silinir.
create table if not exists public.onay (
  id bigint generated always as identity primary key,
  uid uuid not null references public.uye (uid) on delete cascade,
  metin text not null,
  verildi boolean not null,
  z timestamptz not null default now()
);
create index if not exists onay_uid on public.onay (uid);
-- Kayıt defteri. Hesap silinince uid boşalır: kimin sildiği kalmaz, yalnız silindiği kalır.
create table if not exists public.olay (
  id bigint generated always as identity primary key,
  uid uuid references auth.users (id) on delete set null,
  tur text not null check (tur in ('kayit', 'giris', 'silme')),
  z timestamptz not null default now()
);
create index if not exists olay_z on public.olay (z desc);
create index if not exists olay_uid on public.olay (uid);
-- Onay ve silme kaydı: hangi numaralı üye, hangi metne ne zaman onay verdi, geri aldı, hesabını sildi. Hesap silinince de 3 yıl
-- durur (Silme Yönetmeliği md. 7/3, Aydınlatma Tebliği md. 5/1-e). Ad, e-posta, hesap kimliği içermez.
create table if not exists public.onay_kaydi (
  id bigint generated always as identity primary key,
  no bigint not null,
  tur text not null check (tur in ('onay', 'geri', 'silme')),
  metin text,
  z timestamptz not null default now()
);
create index if not exists onay_kaydi_z on public.onay_kaydi (z);
-- Yedek: bir kaydın o günkü ilk hâli, değişmeden ya da silinmeden önce buraya yazılır; 7 gün durur (js/uyelikAyar.js YEDEK_GUN).
-- Supabase'in ücretsiz planında yedek yoktur. Dışarıya kopya çıkmaz; hesap silinince ya da onay geri alınınca yedek de hemen silinir.
create schema if not exists yedek;
revoke all on schema yedek from public, anon, authenticated;
create table if not exists yedek.kayit (
  uid uuid not null references public.uye (uid) on delete cascade,
  tur text not null, anahtar text not null,
  gun date not null,                              -- değiştiği gün (Türkiye saati)
  veri jsonb, silindi boolean not null,
  yok boolean not null default false,             -- o gün ilk kez yazıldı: önceki hâli yok
  primary key (uid, tur, anahtar, gun)
);
create index if not exists yedek_gun on yedek.kayit (gun);
create table if not exists public.yonetici (uid uuid primary key references auth.users (id) on delete cascade);

alter table public.uye enable row level security;
alter table public.kayit enable row level security;
alter table public.onay enable row level security;
alter table public.olay enable row level security;
alter table public.yonetici enable row level security;
alter table public.onay_kaydi enable row level security;
revoke all on public.uye, public.kayit, public.onay, public.olay, public.yonetici, public.onay_kaydi, yedek.kayit from public, anon, authenticated;
grant select on public.uye, public.kayit, public.onay to authenticated;
drop policy if exists uye_kendi on public.uye;
create policy uye_kendi on public.uye for select to authenticated using (uid = (select auth.uid()));
drop policy if exists kayit_kendi on public.kayit;
create policy kayit_kendi on public.kayit for select to authenticated using (uid = (select auth.uid()));
drop policy if exists onay_kendi on public.onay;
create policy onay_kendi on public.onay for select to authenticated using (uid = (select auth.uid()));
alter table yedek.kayit enable row level security;
-- olay, yonetici, onay_kaydi ve yedek: politika yok, kimse doğrudan okuyamaz

-- Kayıt, giriş ve silme defteri. Buradaki bir hata girişi engellemesin diye yutulur.
create or replace function public.uyelik_defteri() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    insert into public.onay_kaydi (no, tur, metin) select no, 'silme', onay_metin from public.uye where uid = old.id;
    delete from public.olay where uid = old.id; -- giriş kayıtları hemen gider, geriye yalnız kimin olduğu yazmayan 'silme' kalır
    -- Supabase'in kendi giriş günlüğü e-posta tutabilir: silinen hesabınki de gitsin (tablo ya da yetki yoksa geçilir)
    begin execute 'delete from auth.audit_log_entries where payload ->> ''actor_id'' = $1' using old.id::text; exception when others then null; end;
    if old.email_confirmed_at is not null then insert into public.olay (uid, tur) values (null, 'silme'); end if;
    return old;
  end if;
  -- E-posta kodu istenince satır açılır ama kişi ancak kodu girince üyedir
  if new.email_confirmed_at is null then return new; end if;
  if tg_op = 'INSERT' or old.email_confirmed_at is null then
    insert into public.uye (uid) values (new.id) on conflict do nothing;
    insert into public.olay (uid, tur) values (new.id, 'kayit');
  elsif new.last_sign_in_at is distinct from old.last_sign_in_at and new.last_sign_in_at > new.email_confirmed_at + interval '1 minute' then
    insert into public.olay (uid, tur) values (new.id, 'giris');
  end if;
  return new;
exception when others then
  raise warning 'uyelik_defteri: %', sqlerrm;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function public.uyelik_defteri() from public, anon, authenticated;
drop trigger if exists kiloa_uyelik on auth.users;
create trigger kiloa_uyelik after insert or update of last_sign_in_at, email_confirmed_at on auth.users for each row execute function public.uyelik_defteri();
drop trigger if exists kiloa_uyelik_sil on auth.users;
create trigger kiloa_uyelik_sil before delete on auth.users for each row execute function public.uyelik_defteri();

-- Üyeliğim: açılışta ve girişten sonra. Son kullanım günde bir kez yazılır.
create or replace function public.uyeligim() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u public.uye; k uuid := auth.uid();
begin
  if k is null then raise exception 'giris-yok' using errcode = '28000'; end if;
  insert into public.uye (uid) values (k) on conflict do nothing;
  update public.uye set son = now() where uid = k and son < now() - interval '1 hour';
  select * into u from public.uye where uid = k;
  return jsonb_build_object('no', u.no, 'kayit', u.kayit, 'saklama', u.saklama, 'metin', u.onay_metin, 'onay', u.onay_z, 'surum', u.surum,
    'var', exists (select 1 from public.kayit where uid = k and not silindi), 'yonetici', exists (select 1 from public.yonetici where uid = k));
end $$;

-- Açık onay ver ya da geri al. Geri alınınca sunucudaki kayıtlar hemen silinir.
create or replace function public.onay_yaz(p_verildi boolean, p_metin text) returns void
language plpgsql security definer set search_path = '' as $$
declare k uuid := auth.uid();
begin
  if k is null then raise exception 'giris-yok' using errcode = '28000'; end if;
  if p_verildi is null or coalesce(char_length(p_metin), 0) not between 1 and 40 then raise exception 'eksik' using errcode = '22023'; end if;
  insert into public.uye (uid) values (k) on conflict do nothing;
  insert into public.onay (uid, metin, verildi) values (k, p_metin, p_verildi);
  insert into public.onay_kaydi (no, tur, metin) select no, case when p_verildi then 'onay' else 'geri' end, p_metin from public.uye where uid = k;
  update public.uye set saklama = p_verildi, onay_metin = p_metin, onay_z = now() where uid = k;
  if not p_verildi then
    delete from public.kayit where uid = k;
    delete from yedek.kayit where uid = k;
    -- Sayaç geri sarılmaz, ilerler: yeniden açılırsa öteki telefon "bende hepsi var" sanmasın
    update public.uye set boyut = 0, surum = surum + 1, ad = null, cinsiyet = null where uid = k;
  end if;
end $$;

-- Eşitleme: telefonun değişenlerini alır, onda olmayanları verir; hepsi tek işlemde ve kişi başına sırayla (uye satırı kilitlenir).
-- p_degisen: [{ t: tür, a: anahtar, v: veri | yok, d: silindi, s: telefonun bildiği sürüm (0 = yeni), z: değişme anı (ms) }]
-- Telefonun bildiği sürüm eskiyse kayıt YAZILMAZ; sunucudaki hâli "gelen"de döner, telefon birleştirip yeniden yollar.
create or replace function public.esitle(p_degisen jsonb, p_son bigint, p_en_cok int default 400) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  k uuid := auth.uid(); u public.uye; x jsonb; e public.kayit; n bigint; b bigint; fark bigint := 0;
  yazilan jsonb := '[]'; gelen jsonb; kac int; son_s bigint; ust bigint; kendi text[] := '{}'; v jsonb; sil boolean;
begin
  if k is null then raise exception 'giris-yok' using errcode = '28000'; end if;
  select * into u from public.uye where uid = k for update;
  if not found or not u.saklama then raise exception 'onay-yok' using errcode = '42501'; end if;
  if jsonb_typeof(coalesce(p_degisen, '[]')) <> 'array' or jsonb_array_length(coalesce(p_degisen, '[]')) > 400 then raise exception 'cok' using errcode = '22023'; end if;
  p_en_cok := least(greatest(coalesce(p_en_cok, 400), 1), 1000); p_son := greatest(coalesce(p_son, 0), 0);
  n := u.surum;
  for x in select * from jsonb_array_elements(coalesce(p_degisen, '[]')) loop
    sil := coalesce((x ->> 'd')::boolean, false); v := case when sil then null else x -> 'v' end;
    if not sil and (v is null or v = 'null'::jsonb) then raise exception 'bos' using errcode = '22023'; end if;
    b := coalesce(octet_length(v::text), 0);
    if b > 1000000 then raise exception 'buyuk' using errcode = '54000'; end if;
    select * into e from public.kayit where uid = k and tur = x ->> 't' and anahtar = x ->> 'a';
    if found and e.surum <> coalesce((x ->> 's')::bigint, 0) then continue; end if; -- başka telefon önce yazmış
    if not found and sil then continue; end if;
    n := n + 1;
    fark := fark + b - coalesce(octet_length(e.veri::text), 0);
    insert into public.kayit (uid, tur, anahtar, veri, silindi, surum, z)
      values (k, x ->> 't', x ->> 'a', v, sil, n, least(now(), coalesce(to_timestamp((x ->> 'z')::double precision / 1000), now())))
      on conflict (uid, tur, anahtar) do update set veri = excluded.veri, silindi = excluded.silindi, surum = excluded.surum, z = excluded.z;
    yazilan := yazilan || jsonb_build_object('t', x ->> 't', 'a', x ->> 'a', 's', n);
    kendi := kendi || ((x ->> 't') || '|' || (x ->> 'a'));
    if x ->> 't' = 'alan' and x ->> 'a' = 'profil' then
      update public.uye set ad = nullif(left(btrim(v ->> 'ad'), 60), ''), cinsiyet = case when v ->> 'cinsiyet' in ('k', 'e') then v ->> 'cinsiyet' end where uid = k;
    end if;
  end loop;
  if u.boyut + fark > 30000000 then raise exception 'dolu' using errcode = '54000'; end if;
  update public.uye set surum = n, boyut = greatest(0, boyut + fark), son = now() where uid = k;
  select coalesce(jsonb_agg(jsonb_build_object('t', tur, 'a', anahtar, 'v', veri, 'd', silindi, 's', surum, 'z', floor(extract(epoch from z) * 1000)) order by surum), '[]'), count(*), max(surum)
    into gelen, kac, ust
    from (select * from public.kayit where uid = k and surum > p_son and not ((tur || '|' || anahtar) = any (kendi)) order by surum limit p_en_cok) g;
  son_s := case when kac = p_en_cok then ust else n end;
  return jsonb_build_object('yazilan', yazilan, 'gelen', gelen, 'son', son_s, 'kaldi', kac = p_en_cok);
end $$;

-- Hesabı ve sunucudaki her şeyi hemen siler (uye, kayit, onay zincirleme gider; defterde uid boşalır)
create or replace function public.hesabimi_sil() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'giris-yok' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------- Yönetici ----------
-- Yetki burada denetlenir, telefonda değil. Kilo, ölçü, öğün, sağlık bilgisi hiçbir zaman dönmez: bu işlevler kayit tablosunu okumaz.
create or replace function public.yonetici_degilse_dur() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.yonetici where uid = auth.uid()) then raise exception 'yetki-yok' using errcode = '42501'; end if;
end $$;
-- Aramada büyük, küçük harf ve Türkçe harf fark etmez: "sahin" yazan "Şahin"i bulur
create or replace function public.uy_sade(x text) returns text language sql immutable set search_path = '' as $$ select lower(translate(coalesce(x, ''), 'İIıŞşĞğÜüÖöÇç', 'iiissgguuoocc')) $$;

create or replace function public.yonetici_ozet() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare bugun date := (now() at time zone 'Europe/Istanbul')::date;
begin
  perform public.yonetici_degilse_dur();
  return (select jsonb_build_object('toplam', count(*), 'yeni7', count(*) filter (where kayit > now() - interval '7 days'), 'aktif7', count(*) filter (where son > now() - interval '7 days'),
      'sessiz', count(*) filter (where son < now() - interval '30 days'), 'kadin', count(*) filter (where cinsiyet = 'k'), 'erkek', count(*) filter (where cinsiyet = 'e'), 'belirsiz', count(*) filter (where cinsiyet is null)) from public.uye)
    || jsonb_build_object('depo', pg_catalog.pg_database_size(pg_catalog.current_database()),
    'gunler', (select jsonb_agg(coalesce(n, 0) order by g) from generate_series(bugun - 29, bugun, interval '1 day') g
      left join (select (kayit at time zone 'Europe/Istanbul')::date t, count(*) n from public.uye where kayit > now() - interval '32 days' group by 1) s on s.t = g::date),
    'olaylar', (select coalesce(jsonb_agg(jsonb_build_object('tur', tur, 'z', z, 'eposta', email, 'ad', ad) order by z desc, id desc), '[]')
      from (select o.id, o.tur, o.z, a.email, u.ad from public.olay o left join auth.users a on a.id = o.uid left join public.uye u on u.uid = o.uid order by o.z desc, o.id desc limit 100) d));
end $$;

-- Süzülmüş, sıralı, sayfa sayfa liste. p_cins: hepsi | k | e | yok, p_durum: yeni | aktif | sessiz | null, p_sira: yeni | son | ad
create or replace function public.yonetici_uyeler(p_ara text default '', p_cins text default 'hepsi', p_durum text default null, p_sira text default 'yeni', p_bas int default 0, p_kac int default 25) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare ara text := public.uy_sade(btrim(left(coalesce(p_ara, ''), 100)));
begin
  perform public.yonetici_degilse_dur();
  return (with s as materialized (
    select u.no, u.ad, u.cinsiyet, u.kayit, u.son, u.saklama, u.onay_z, a.email, case when a.raw_app_meta_data ->> 'provider' = 'google' then 'google' else 'eposta' end yol
    from public.uye u join auth.users a on a.id = u.uid
    where (ara = '' or strpos(public.uy_sade(u.ad), ara) > 0 or strpos(public.uy_sade(a.email), ara) > 0 or (ara ~ '^[0-9]{1,9}$' and u.no = ara::bigint))
      and case p_cins when 'k' then u.cinsiyet = 'k' when 'e' then u.cinsiyet = 'e' when 'yok' then u.cinsiyet is null else true end
      and case p_durum when 'yeni' then u.kayit > now() - interval '7 days' when 'aktif' then u.son > now() - interval '7 days' when 'sessiz' then u.son < now() - interval '30 days' else true end
  ), p as (
    select row_number() over (order by case when p_sira = 'ad' then ad is null end, case when p_sira = 'ad' then public.uy_sade(coalesce(ad, email)) end, case when p_sira = 'son' then son end desc, kayit desc, no desc) i, s.* from s
  )
  select jsonb_build_object('eslesen', (select count(*) from s), 'uyeler', coalesce(jsonb_agg(jsonb_build_object('no', no, 'ad', ad, 'cinsiyet', cinsiyet, 'eposta', email, 'yol', yol, 'kayit', kayit, 'son', son, 'saklama', saklama, 'onay', onay_z) order by i), '[]'))
    from p where i > greatest(coalesce(p_bas, 0), 0) and i <= greatest(coalesce(p_bas, 0), 0) + least(greatest(coalesce(p_kac, 25), 1), 100));
end $$;
-- Bir üyenin kayıt geçmişi (ayrıntı açılınca)
create or replace function public.yonetici_uye(p_no bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.yonetici_degilse_dur();
  return (select coalesce(jsonb_agg(jsonb_build_object('tur', tur, 'z', z) order by z desc, id desc), '[]') from (select o.* from public.olay o join public.uye u on u.uid = o.uid where u.no = p_no order by o.z desc, o.id desc limit 50) d);
end $$;

-- ---------- Yedek ----------
create or replace function yedek.once_sakla() returns trigger
language plpgsql security definer set search_path = '' as $$
declare bugun date := (now() at time zone 'Europe/Istanbul')::date;
begin
  if tg_op = 'INSERT' then -- "varsa güncelle" yazımında bu adım da çalışır: satır zaten varsa önceki hâlini güncelleme adımı saklar
    if not exists (select 1 from public.kayit where uid = new.uid and tur = new.tur and anahtar = new.anahtar) then
      insert into yedek.kayit (uid, tur, anahtar, gun, silindi, yok) values (new.uid, new.tur, new.anahtar, bugun, false, true) on conflict do nothing;
    end if;
    return new;
  end if;
  -- Hesap siliniyorsa üye satırı çoktan gitmiştir: yedeğe de yazılmaz
  if exists (select 1 from public.uye where uid = old.uid) then
    insert into yedek.kayit (uid, tur, anahtar, gun, veri, silindi) values (old.uid, old.tur, old.anahtar, bugun, old.veri, old.silindi) on conflict do nothing;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function yedek.once_sakla() from public, anon, authenticated;
drop trigger if exists kiloa_yedek on public.kayit;
create trigger kiloa_yedek before insert or update or delete on public.kayit for each row execute function yedek.once_sakla();
-- Bir üyenin kayıtlarını p_gun gününün başındaki hâline döndür (SQL Editor'dan, yalnız sunucu yetkisiyle). Döner: dönen kayıt sayısı.
-- Yeni sürüm olarak yazılır, telefonlara da öyle iner.
create or replace function yedek.geri_al(p_uid uuid, p_gun date) returns bigint
language plpgsql security definer set search_path = '' as $$
declare r record; n bigint := 0; s bigint;
begin
  select surum into s from public.uye where uid = p_uid and saklama for update;
  if not found then raise exception 'uye-yok'; end if;
  for r in select distinct on (tur, anahtar) * from yedek.kayit where uid = p_uid and gun >= p_gun order by tur, anahtar, gun loop
    s := s + 1; n := n + 1;
    insert into public.kayit (uid, tur, anahtar, veri, silindi, surum, z) values (p_uid, r.tur, r.anahtar, case when r.yok or r.silindi then null else r.veri end, r.yok or r.silindi, s, now())
      on conflict (uid, tur, anahtar) do update set veri = excluded.veri, silindi = excluded.silindi, surum = excluded.surum, z = excluded.z;
  end loop;
  update public.uye set surum = s, boyut = (select coalesce(sum(octet_length(veri::text)), 0) from public.kayit where uid = p_uid) where uid = p_uid;
  return n;
end $$;
revoke all on function yedek.geri_al(uuid, date) from public, anon, authenticated;

-- Süresi dolanlar her gece silinir. Supabase'in kendi tablolarına yetki yoksa o adım geçilir.
create or replace function public.uyelik_temizlik() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.olay where z < now() - interval '1 year';
  delete from public.onay_kaydi k where z < now() - interval '3 years' and not exists (select 1 from public.uye u where u.no = k.no);
  delete from yedek.kayit where gun < (now() at time zone 'Europe/Istanbul')::date - 7;
  begin execute 'delete from auth.audit_log_entries where created_at < now() - interval ''1 year'''; exception when others then null; end;
  begin execute 'delete from auth.sessions where coalesce(refreshed_at, updated_at, created_at) < now() - interval ''1 year'''; exception when others then null; end;
end $$;

revoke all on function public.uyeligim(), public.onay_yaz(boolean, text), public.esitle(jsonb, bigint, int), public.hesabimi_sil(), public.yonetici_ozet(), public.yonetici_uyeler(text, text, text, text, int, int), public.yonetici_uye(bigint), public.uy_sade(text), public.yonetici_degilse_dur(), public.uyelik_temizlik() from public, anon, authenticated;
grant execute on function public.uyeligim(), public.onay_yaz(boolean, text), public.esitle(jsonb, bigint, int), public.hesabimi_sil(), public.yonetici_ozet(), public.yonetici_uyeler(text, text, text, text, int, int), public.yonetici_uye(bigint) to authenticated;

do $d$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('kiloa-uyelik-temizlik', '37 1 * * *', $c$select public.uyelik_temizlik()$c$);
  end if;
end $d$;
notify pgrst, 'reload schema';
