-- Testa as regras do painel sem deixar nada gravado: cada tentativa é desfeita na hora.
-- Cole no SQL Editor e execute. A coluna "certo" deve vir true em todas as linhas.
create or replace function pg_temp.tenta(papel text, conta uuid, nivel text, comando text) returns text
language plpgsql as $$
declare
  linhas integer;
begin
  -- Conteúdo só para o teste de publicar; também é desfeito.
  update public.rascunho set conteudo = '{}' where conteudo is null;
  perform set_config('request.jwt.claims', json_build_object('sub', conta, 'role', papel, 'aal', nivel)::text, true);
  execute format('set local role %I', papel);
  execute comando;
  get diagnostics linhas = row_count;
  raise exception '%', linhas using errcode = 'TESTE';
exception
  when sqlstate 'TESTE' then
    return case when sqlerrm::integer > 0 then 'permitido' else 'recusado' end;
  when insufficient_privilege then
    return 'recusado';
  when others then
    return 'erro: ' || sqlerrm;
end;
$$;

with quem(situacao, papel, conta, nivel, esperado) as (
  values
    ('sem login', 'anon', null::uuid, null, 'recusado'),
    ('admin só com a senha', 'authenticated', (select user_id from public.admins limit 1), 'aal1', 'recusado'),
    ('conta fora da lista, com 2FA', 'authenticated', gen_random_uuid(), 'aal2', 'recusado'),
    ('admin com 2FA', 'authenticated', (select user_id from public.admins limit 1), 'aal2', 'permitido')
), acao(tentativa, comando) as (
  values
    ('editar rascunho', $c$update public.rascunho set conteudo = '{"a":1}'$c$),
    ('publicar', $c$select public.publicar(coalesce((select revisao from public.rascunho), 0))$c$),
    ('enviar foto', $c$insert into storage.objects (bucket_id, name) values ('fotos', 'teste.webp')$c$)
), feito as (
  select situacao, tentativa, esperado, pg_temp.tenta(papel, conta, nivel, comando) as resultado from quem, acao
)
select situacao, tentativa, resultado, resultado = esperado as certo from feito;
