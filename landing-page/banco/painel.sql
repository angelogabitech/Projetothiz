-- Banco do painel da Thiz. Cole tudo no SQL Editor do Supabase e execute uma vez.
-- Regra central: só grava quem está em "admins" E entrou com o código do autenticador (aal2).
begin;

create table public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

-- Uma linha só: o conteúdo em edição. "revisao" impede que uma pessoa apague a edição da outra.
create table public.rascunho (
  id boolean primary key default true check (id),
  conteudo jsonb check (jsonb_typeof(conteudo) = 'object'),
  revisao integer not null default 0,
  atualizado_em timestamptz not null default now()
);
insert into public.rascunho default values;

create table public.publicacoes (
  id bigint generated always as identity primary key,
  conteudo jsonb not null check (jsonb_typeof(conteudo) = 'object'),
  atual boolean not null default true,
  publicada_em timestamptz not null default now(),
  publicada_por uuid references auth.users on delete set null
);
create unique index publicacoes_uma_atual on public.publicacoes (atual) where atual;

create function public.admin_com_2fa() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid());
$$;

create function public.rascunho_nova_revisao() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.revisao := old.revisao + 1;
  new.atualizado_em := now();
  return new;
end;
$$;
create trigger rascunho_revisao before update on public.rascunho
  for each row execute function public.rascunho_nova_revisao();

-- Copia o rascunho para o ar de uma vez só. Recebe a revisão que a pessoa viu na prévia.
create function public.publicar(revisao_vista integer) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  r public.rascunho;
  nova bigint;
begin
  if not public.admin_com_2fa() then
    raise exception 'sem permissão' using errcode = '42501';
  end if;
  select * into r from public.rascunho for update;
  if r.conteudo is null then
    raise exception 'rascunho vazio';
  end if;
  if r.revisao <> revisao_vista then
    raise exception 'o rascunho mudou depois da prévia';
  end if;
  update public.publicacoes set atual = false where atual;
  insert into public.publicacoes (conteudo, publicada_por)
    values (r.conteudo, auth.uid()) returning id into nova;
  return nova;
end;
$$;

alter table public.admins enable row level security;
alter table public.rascunho enable row level security;
alter table public.publicacoes enable row level security;

revoke all on public.admins, public.rascunho, public.publicacoes from anon, authenticated;
grant select on public.admins to authenticated;
grant select, update (conteudo) on public.rascunho to authenticated;
grant select (id, conteudo, atual, publicada_em) on public.publicacoes to anon;
grant select on public.publicacoes to authenticated;

revoke execute on function public.admin_com_2fa(), public.publicar(integer), public.rascunho_nova_revisao() from public, anon;
grant execute on function public.admin_com_2fa(), public.publicar(integer) to authenticated;

create policy "cada conta vê se é admin" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));
create policy "admin lê o rascunho" on public.rascunho
  for select to authenticated using ((select public.admin_com_2fa()));
create policy "admin edita o rascunho" on public.rascunho
  for update to authenticated using ((select public.admin_com_2fa())) with check ((select public.admin_com_2fa()));
create policy "todos leem a versão no ar" on public.publicacoes
  for select to anon, authenticated using (atual);
create policy "admin lê o histórico" on public.publicacoes
  for select to authenticated using ((select public.admin_com_2fa()));

-- Fotos: leitura pública, envio só por admin. Sem trocar nem apagar, para o histórico não perder imagens.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('fotos', 'fotos', true, 3145728, array['image/webp', 'image/jpeg']);
create policy "admin envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'fotos' and (select public.admin_com_2fa()));
create policy "admin lista fotos" on storage.objects
  for select to authenticated using (bucket_id = 'fotos' and (select public.admin_com_2fa()));

commit;

-- Depois de criar as duas contas em Authentication > Users, rode separado, com os e-mails certos:
-- insert into public.admins select id from auth.users where email in ('email-da-dona', 'seu-email');
