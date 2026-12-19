-- O casal escolhe quantos quadrinhos tem o desafio (10 a 500). Quadrinho N vale R$ N.
alter table public.desafio_couples
  add column size smallint not null default 200 check (size between 10 and 500);

alter table public.desafio_marks drop constraint desafio_marks_number_check;
alter table public.desafio_marks add constraint desafio_marks_number_check
  check (number between 1 and 500);

-- não deixa marcar número maior que o tamanho do desafio
create function public.desafio_check_mark_number()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.number > (select c.size from public.desafio_couples c where c.id = new.couple_id) then
    raise exception 'Esse quadrinho não existe neste desafio.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger desafio_marks_number before insert or update on public.desafio_marks
  for each row execute function public.desafio_check_mark_number();

-- tamanho só diminui se nenhum quadrinho marcado ficar de fora
create function public.desafio_check_size()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.size < old.size and exists (
    select 1 from public.desafio_marks k where k.couple_id = new.id and k.number > new.size
  ) then
    raise exception 'Há quadrinhos marcados acima de %. Desmarque antes de diminuir.', new.size
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger desafio_couples_size before update of size on public.desafio_couples
  for each row execute function public.desafio_check_size();

revoke execute on function public.desafio_check_mark_number(), public.desafio_check_size()
  from public, anon, authenticated;

drop function public.desafio_create(text, text);
create function public.desafio_create(p_name text, p_display_name text, p_size integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta primeiro.' using errcode = '28000';
  end if;
  if p_size is null or p_size < 10 or p_size > 500 then
    raise exception 'Escolha de 10 a 500 quadrinhos.' using errcode = '22023';
  end if;
  if exists (select 1 from public.desafio_members m where m.user_id = v_uid) then
    raise exception 'Você já participa de um desafio.' using errcode = 'P0001';
  end if;
  insert into public.desafio_couples (name, invite_code, created_by, size)
  values (coalesce(nullif(btrim(p_name), ''), 'Nosso desafio'), public.desafio_new_code(), v_uid, p_size)
  returning id into v_id;
  insert into public.desafio_members (couple_id, user_id, display_name, position)
  values (v_id, v_uid, btrim(p_display_name), 1);
  return v_id;
end;
$$;

drop function public.desafio_update(text, text);
-- muda o próprio nome e, se vier, o nome e o tamanho do desafio
create function public.desafio_update(p_display_name text, p_couple_name text, p_size integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_couple uuid := public.desafio_my_couple_id();
begin
  if v_couple is null then
    raise exception 'Você não participa de nenhum desafio.' using errcode = 'P0002';
  end if;
  if p_size is not null and (p_size < 10 or p_size > 500) then
    raise exception 'Escolha de 10 a 500 quadrinhos.' using errcode = '22023';
  end if;
  update public.desafio_members set display_name = btrim(p_display_name)
  where user_id = auth.uid();
  update public.desafio_couples
  set name = coalesce(nullif(btrim(p_couple_name), ''), name),
      size = coalesce(p_size, size)
  where id = v_couple;
end;
$$;

drop function public.desafio_preview(text);
create function public.desafio_preview(p_code text)
returns table (couple_name text, owner_name text, is_full boolean, size smallint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.name,
    (select m.display_name from public.desafio_members m
      where m.couple_id = c.id order by m.position limit 1),
    (select count(*) from public.desafio_members m where m.couple_id = c.id) >= 2,
    c.size
  from public.desafio_couples c
  where c.invite_code = upper(btrim(p_code))
$$;

revoke execute on function public.desafio_create(text, text, integer),
  public.desafio_update(text, text, integer), public.desafio_preview(text) from public, anon;
grant execute on function public.desafio_create(text, text, integer),
  public.desafio_update(text, text, integer) to authenticated;
grant execute on function public.desafio_preview(text) to anon, authenticated;

-- quem já está na tela vê quando o nome ou o tamanho do desafio muda
alter publication supabase_realtime add table public.desafio_couples;
