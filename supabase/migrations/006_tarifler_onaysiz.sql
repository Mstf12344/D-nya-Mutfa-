-- Üye tarifleri de onay beklemeden yayınlanır; yönetici kaldırdığında (durum = 'red') üye düzenleyerek geri açamaz.
create or replace function public.uye_icerik_kurali() returns trigger
language plpgsql security definer set search_path = '' as $$
declare yon boolean := public.yonetici_mi(); n int; lim int;
begin
  if tg_op = 'INSERT' then
    if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
    new.kullanici_id := auth.uid();
    new.olusturma := now();
    if not yon then
      new.durum := 'onayli';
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
      new.durum := case when old.durum = 'red' then 'red' else 'onayli' end;
      if tg_table_name = 'uye_tarifleri' then new.red_nedeni := old.red_nedeni; end if;
    end if;
  end if;
  if tg_table_name = 'uye_tarifleri' then
    if split_part(new.foto, '/', 1) <> new.kullanici_id::text then raise exception 'Fotoğraf yolu geçersiz'; end if;
  end if;
  new.guncelleme := now();
  return new;
end $$;
revoke all on function public.uye_icerik_kurali() from public, anon, authenticated;
alter table public.uye_tarifleri alter column durum set default 'onayli';
update public.uye_tarifleri set durum = 'onayli' where durum = 'bekliyor';
