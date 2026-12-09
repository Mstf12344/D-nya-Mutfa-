-- Dünya Mutfağı: yorum/puan, üye tarifleri, fotoğraf deposu ve yönetici onayı
-- Yalnız giriş yapmış üyeler gönderebilir; her şey yönetici onayından sonra herkese görünür.

-- Yöneticiler (doğrudan okunamaz; yalnız yonetici_mi() ile sorulur)
create table if not exists public.yoneticiler(
  kullanici_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.yoneticiler enable row level security;
revoke all on public.yoneticiler from anon, authenticated;

create or replace function public.yonetici_mi() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.yoneticiler where kullanici_id = auth.uid())
$$;
revoke all on function public.yonetici_mi() from public;
grant execute on function public.yonetici_mi() to anon, authenticated;

-- Yorumlar ve puanlar
create table if not exists public.yorumlar(
  id uuid primary key default gen_random_uuid(),
  tarif text not null check (tarif ~ '^[a-z]{2,4}-[A-Za-z0-9-]{1,40}$'),
  kullanici_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ad text not null check (char_length(btrim(ad)) between 1 and 40),
  puan smallint not null check (puan between 1 and 5),
  metin text not null default '' check (char_length(metin) <= 1000),
  durum text not null default 'bekliyor' check (durum in ('bekliyor','onayli','red')),
  olusturma timestamptz not null default now(),
  guncelleme timestamptz not null default now(),
  unique (kullanici_id, tarif)
);
create index if not exists yorumlar_tarif_onayli on public.yorumlar(tarif) where durum = 'onayli';
create index if not exists yorumlar_bekleyen on public.yorumlar(olusturma) where durum = 'bekliyor';
alter table public.yorumlar enable row level security;

-- Üye tarifleri
create table if not exists public.uye_tarifleri(
  id uuid primary key default gen_random_uuid(),
  kullanici_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ad text not null check (char_length(btrim(ad)) between 1 and 40),
  baslik text not null check (char_length(btrim(baslik)) between 3 and 80),
  aciklama text not null default '' check (char_length(aciklama) <= 300),
  ulke text not null check (ulke ~ '^[a-z]{2}$|^x-[a-z-]{1,20}$'),
  tur text check (tur in ('Soup','Main course','Salad','Bread','Dessert','Beverage')),
  sure_dk integer not null check (sure_dk between 1 and 1440),
  porsiyon integer not null check (porsiyon between 1 and 50),
  zorluk text not null check (zorluk in ('Kolay','Orta','Zor')),
  malzemeler text[] not null check (cardinality(malzemeler) between 2 and 40 and char_length(array_to_string(malzemeler, '|')) <= 4000),
  adimlar text[] not null check (cardinality(adimlar) between 1 and 30 and char_length(array_to_string(adimlar, '|')) <= 8000),
  ipucu text not null default '' check (char_length(ipucu) <= 300),
  foto text not null check (foto ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'),
  durum text not null default 'bekliyor' check (durum in ('bekliyor','onayli','red')),
  red_nedeni text check (char_length(red_nedeni) <= 300),
  olusturma timestamptz not null default now(),
  guncelleme timestamptz not null default now()
);
create index if not exists uye_tarifleri_onayli on public.uye_tarifleri(olusturma) where durum = 'onayli';
create index if not exists uye_tarifleri_kullanici on public.uye_tarifleri(kullanici_id);
alter table public.uye_tarifleri enable row level security;

-- Üyeler durumu değiştiremez, başkası adına gönderemez; düzenlenen içerik yeniden onaya düşer; günlük sınır
create or replace function public.uye_icerik_kurali() returns trigger
language plpgsql security definer set search_path = '' as $$
declare yon boolean := public.yonetici_mi(); n int; lim int;
begin
  if tg_op = 'INSERT' then
    if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
    new.kullanici_id := auth.uid();
    new.olusturma := now();
    if not yon then
      new.durum := 'bekliyor';
      if tg_table_name = 'uye_tarifleri' then new.red_nedeni := null; end if;
    end if;
    lim := case tg_table_name when 'yorumlar' then 20 else 5 end;
    if tg_table_name = 'yorumlar' then
      select count(*) into n from public.yorumlar where kullanici_id = auth.uid() and olusturma > now() - interval '1 day';
    else
      select count(*) into n from public.uye_tarifleri where kullanici_id = auth.uid() and olusturma > now() - interval '1 day';
    end if;
    if n >= lim then raise exception 'Günlük gönderme sınırına ulaştın, yarın tekrar dene'; end if;
  else
    new.kullanici_id := old.kullanici_id;
    new.olusturma := old.olusturma;
    if not yon then
      new.durum := 'bekliyor';
      if tg_table_name = 'uye_tarifleri' then new.red_nedeni := null; end if;
    end if;
  end if;
  if tg_table_name = 'uye_tarifleri' then
    if split_part(new.foto, '/', 1) <> new.kullanici_id::text then raise exception 'Fotoğraf yolu geçersiz'; end if;
  end if;
  new.guncelleme := now();
  return new;
end $$;
revoke all on function public.uye_icerik_kurali() from public, anon, authenticated;

drop trigger if exists yorumlar_kural on public.yorumlar;
create trigger yorumlar_kural before insert or update on public.yorumlar for each row execute function public.uye_icerik_kurali();
drop trigger if exists uye_tarifleri_kural on public.uye_tarifleri;
create trigger uye_tarifleri_kural before insert or update on public.uye_tarifleri for each row execute function public.uye_icerik_kurali();

-- Okuma: onaylı içerik herkese; kendi içeriğin ve yönetici her şeyi görür
create policy yorumlar_oku on public.yorumlar for select to anon, authenticated
  using (durum = 'onayli' or kullanici_id = (select auth.uid()) or (select public.yonetici_mi()));
create policy yorumlar_ekle on public.yorumlar for insert to authenticated
  with check (kullanici_id = (select auth.uid()));
create policy yorumlar_guncelle on public.yorumlar for update to authenticated
  using (kullanici_id = (select auth.uid()) or (select public.yonetici_mi()))
  with check (kullanici_id = (select auth.uid()) or (select public.yonetici_mi()));
create policy yorumlar_sil on public.yorumlar for delete to authenticated
  using (kullanici_id = (select auth.uid()) or (select public.yonetici_mi()));

create policy uye_tarifleri_oku on public.uye_tarifleri for select to anon, authenticated
  using (durum = 'onayli' or kullanici_id = (select auth.uid()) or (select public.yonetici_mi()));
create policy uye_tarifleri_ekle on public.uye_tarifleri for insert to authenticated
  with check (kullanici_id = (select auth.uid()));
create policy uye_tarifleri_guncelle on public.uye_tarifleri for update to authenticated
  using (kullanici_id = (select auth.uid()) or (select public.yonetici_mi()))
  with check (kullanici_id = (select auth.uid()) or (select public.yonetici_mi()));
create policy uye_tarifleri_sil on public.uye_tarifleri for delete to authenticated
  using (kullanici_id = (select auth.uid()) or (select public.yonetici_mi()));

grant select on public.yorumlar, public.uye_tarifleri to anon;
grant select, insert, update, delete on public.yorumlar, public.uye_tarifleri to authenticated;

-- Tarif başına puan özeti (yalnız onaylı yorumlar)
create or replace view public.tarif_puanlari with (security_invoker = on) as
  select tarif, round(avg(puan)::numeric, 1) as ortalama, count(*)::int as sayi
  from public.yorumlar where durum = 'onayli' group by tarif;
grant select on public.tarif_puanlari to anon, authenticated;

-- Fotoğraf deposu: herkes onaylı tariflerin fotoğrafını görür; üye yalnız kendi klasörüne yükler
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tarif-fotolari', 'tarif-fotolari', true, 3145728, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg'];

create policy tarif_foto_yukle on storage.objects for insert to authenticated
  with check (bucket_id = 'tarif-fotolari' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy tarif_foto_sil on storage.objects for delete to authenticated
  using (bucket_id = 'tarif-fotolari' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.yonetici_mi())));
create policy tarif_foto_oku on storage.objects for select to authenticated
  using (bucket_id = 'tarif-fotolari' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.yonetici_mi())));

-- Yönetici eklemek için (Supabase SQL ekranında, kendi kullanıcı kimliğinle):
-- insert into public.yoneticiler(kullanici_id) values ('<auth.users id>');
