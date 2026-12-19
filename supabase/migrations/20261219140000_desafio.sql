-- Desafio dos 200 quadrinhos para casal.
-- Fica no mesmo banco do app de caixinhas, com tabelas próprias (prefixo desafio_).

create table public.desafio_couples (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Nosso desafio'
    check (char_length(btrim(name)) between 1 and 60),
  invite_code text not null unique,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.desafio_members (
  couple_id uuid not null references public.desafio_couples (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  position smallint not null check (position in (1, 2)),
  joined_at timestamptz not null default now(),
  primary key (couple_id, user_id),
  unique (couple_id, position),
  -- cada pessoa participa de um desafio por vez
  unique (user_id)
);

create table public.desafio_marks (
  couple_id uuid not null,
  user_id uuid not null,
  number smallint not null check (number between 1 and 200),
  marked_at timestamptz not null default now(),
  primary key (couple_id, user_id, number),
  foreign key (couple_id, user_id)
    references public.desafio_members (couple_id, user_id) on delete cascade
);

create index desafio_marks_recent on public.desafio_marks (couple_id, marked_at desc);

-- desafio de quem está logado (ou null)
create function public.desafio_my_couple_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.couple_id from public.desafio_members m where m.user_id = auth.uid()
$$;

create function public.desafio_new_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea;
  code text;
begin
  loop
    bytes := extensions.gen_random_bytes(6);
    code := '';
    for i in 0..5 loop
      code := code || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.desafio_couples c where c.invite_code = code);
  end loop;
  return code;
end;
$$;

-- começa um desafio novo; quem cria é a pessoa 1
create function public.desafio_create(p_name text, p_display_name text)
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
  if exists (select 1 from public.desafio_members m where m.user_id = v_uid) then
    raise exception 'Você já participa de um desafio.' using errcode = 'P0001';
  end if;
  insert into public.desafio_couples (name, invite_code, created_by)
  values (coalesce(nullif(btrim(p_name), ''), 'Nosso desafio'), public.desafio_new_code(), v_uid)
  returning id into v_id;
  insert into public.desafio_members (couple_id, user_id, display_name, position)
  values (v_id, v_uid, btrim(p_display_name), 1);
  return v_id;
end;
$$;

-- o que a tela de convite mostra antes de entrar
create function public.desafio_preview(p_code text)
returns table (couple_name text, owner_name text, is_full boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.name,
    (select m.display_name from public.desafio_members m
      where m.couple_id = c.id order by m.position limit 1),
    (select count(*) from public.desafio_members m where m.couple_id = c.id) >= 2
  from public.desafio_couples c
  where c.invite_code = upper(btrim(p_code))
$$;

-- entra no desafio do outro pelo código; vira a pessoa 2
create function public.desafio_join(p_code text, p_display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_couple public.desafio_couples;
  v_mine uuid;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta primeiro.' using errcode = '28000';
  end if;

  select * into v_couple from public.desafio_couples c
  where c.invite_code = upper(btrim(p_code))
  for update;
  if not found then
    raise exception 'Código de convite não encontrado.' using errcode = 'P0002';
  end if;

  select m.couple_id into v_mine from public.desafio_members m where m.user_id = v_uid;
  if v_mine = v_couple.id then
    return v_couple.id;
  end if;
  if v_mine is not null then
    -- desafio criado sem querer, ainda sozinho e sem nada marcado: troca pelo do convite
    if (select count(*) from public.desafio_members m where m.couple_id = v_mine) = 1
       and not exists (select 1 from public.desafio_marks k where k.couple_id = v_mine) then
      delete from public.desafio_couples c where c.id = v_mine;
    else
      raise exception 'Você já participa de outro desafio. Saia dele no seu perfil antes de entrar neste.'
        using errcode = 'P0001';
    end if;
  end if;

  if (select count(*) from public.desafio_members m where m.couple_id = v_couple.id) >= 2 then
    raise exception 'Esse desafio já tem duas pessoas.' using errcode = 'P0001';
  end if;

  insert into public.desafio_members (couple_id, user_id, display_name, position)
  values (
    v_couple.id, v_uid, btrim(p_display_name),
    case when exists (select 1 from public.desafio_members m
                      where m.couple_id = v_couple.id and m.position = 1) then 2 else 1 end
  );
  return v_couple.id;
end;
$$;

-- muda o próprio nome e, se quiser, o nome do desafio
create function public.desafio_update(p_display_name text, p_couple_name text)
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
  update public.desafio_members set display_name = btrim(p_display_name)
  where user_id = auth.uid();
  if p_couple_name is not null then
    update public.desafio_couples set name = btrim(p_couple_name) where id = v_couple;
  end if;
end;
$$;

-- sai do desafio (apaga os quadrinhos marcados por quem sai); desafio vazio some
create function public.desafio_leave()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_couple uuid := public.desafio_my_couple_id();
begin
  if v_couple is null then
    return;
  end if;
  delete from public.desafio_members where user_id = auth.uid();
  if not exists (select 1 from public.desafio_members m where m.couple_id = v_couple) then
    delete from public.desafio_couples where id = v_couple;
  end if;
end;
$$;

-- segurança
alter table public.desafio_couples enable row level security;
alter table public.desafio_members enable row level security;
alter table public.desafio_marks enable row level security;

create policy "desafio: ver o próprio" on public.desafio_couples
  for select to authenticated using (id = public.desafio_my_couple_id());

create policy "desafio: ver o casal" on public.desafio_members
  for select to authenticated using (couple_id = public.desafio_my_couple_id());

create policy "desafio: ver quadrinhos do casal" on public.desafio_marks
  for select to authenticated using (couple_id = public.desafio_my_couple_id());

create policy "desafio: marcar só os seus" on public.desafio_marks
  for insert to authenticated
  with check (user_id = auth.uid() and couple_id = public.desafio_my_couple_id());

create policy "desafio: desmarcar só os seus" on public.desafio_marks
  for delete to authenticated using (user_id = auth.uid());

revoke all on public.desafio_couples, public.desafio_members, public.desafio_marks from anon, public;
revoke all on public.desafio_couples, public.desafio_members, public.desafio_marks from authenticated;
grant select on public.desafio_couples, public.desafio_members to authenticated;
grant select, insert, delete on public.desafio_marks to authenticated;

revoke execute on function public.desafio_my_couple_id(), public.desafio_new_code(),
  public.desafio_create(text, text), public.desafio_preview(text), public.desafio_join(text, text),
  public.desafio_update(text, text), public.desafio_leave() from public, anon;
grant execute on function public.desafio_my_couple_id(), public.desafio_create(text, text),
  public.desafio_join(text, text), public.desafio_update(text, text), public.desafio_leave()
  to authenticated;
-- o convite pode ser visto antes de entrar na conta
grant execute on function public.desafio_preview(text) to anon, authenticated;

-- o outro vê na hora quando um quadrinho é marcado ou quando o par entra
alter publication supabase_realtime add table public.desafio_marks, public.desafio_members;
