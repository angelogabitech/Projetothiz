-- Agendar coleção. Cole no SQL Editor e execute uma vez, depois de painel.sql.
-- O público deixa de ler a tabela e passa a receber só o que já pode aparecer: nada agendado ou oculto sai do banco.
begin;

create function public.conteudo_no_ar() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with v as (
    select conteudo as c from public.publicacoes where atual
  ), escondidos as (
    select g ->> 'id' as id
    from v, jsonb_array_elements((c -> 'colecoes') || (c -> 'categorias')) as g
    where g ->> 'oculta' = 'true' or nullif(g ->> 'lancamento', '')::timestamptz > now()
  )
  select c || jsonb_build_object(
    'colecoes', (select coalesce(jsonb_agg(g order by n), '[]') from jsonb_array_elements(c -> 'colecoes') with ordinality as t(g, n)
      where not exists (select 1 from escondidos where id = g ->> 'id')),
    'categorias', (select coalesce(jsonb_agg(g order by n), '[]') from jsonb_array_elements(c -> 'categorias') with ordinality as t(g, n)
      where not exists (select 1 from escondidos where id = g ->> 'id')),
    'pecas', (select coalesce(jsonb_agg(p order by n), '[]') from jsonb_array_elements(c -> 'pecas') with ordinality as t(p, n)
      where p ->> 'situacao' is distinct from 'oculta'
        and not exists (select 1 from escondidos where id in (p ->> 'colecao', p ->> 'categoria')))
  )
  from v;
$$;
revoke execute on function public.conteudo_no_ar() from public;
grant execute on function public.conteudo_no_ar() to anon, authenticated;

drop policy "todos leem a versão no ar" on public.publicacoes;
revoke all on public.publicacoes from anon;

commit;
