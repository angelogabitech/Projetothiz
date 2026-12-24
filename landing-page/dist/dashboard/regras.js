/* Contas e conferências do painel, sem tela. Testadas em qa-painel.mjs. */
export function parsePrice(text){
 let value=text.replace(/[R$\s]/g,'');
 // "1.500" e "1.500,00" usam ponto de milhar; "89.90" usa ponto decimal.
 value=value.includes(',')||/^\d{1,3}(\.\d{3})+$/.test(value)?value.replace(/\./g,'').replace(',','.'):value;
 return /^\d+(\.\d{1,2})?$/.test(value)?Number(value):null;
}
// O banco devolve as chaves em outra ordem; a comparação não pode depender dela.
export const canonical=value=>JSON.stringify(value,(key,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
const same=(a,b)=>canonical(a)===canonical(b);

export function changes(before,after){
 const list=[];
 for(const [key,label,plural] of [['pecas','Peça','das peças'],['colecoes','Coleção','das coleções'],['categorias','Categoria','das categorias']]){
  const old=new Map(before[key].map(x=>[x.id,x])),now=new Map(after[key].map(x=>[x.id,x]));
  for(const [id,x] of now)if(!old.has(id))list.push(`${label} nova: ${x.nome||'sem nome'}`);else if(!same(old.get(id),x))list.push(`${label} alterada: ${x.nome||'sem nome'}`);
  for(const [id,x] of old)if(!now.has(id))list.push(`${label} excluída: ${x.nome||'sem nome'}`);
  if(!same([...old.keys()].filter(id=>now.has(id)),[...now.keys()].filter(id=>old.has(id))))list.push('Ordem '+plural);
 }
 const texts=Object.keys(after.textos).filter(k=>after.textos[k]!==before.textos[k]).length;
 if(texts)list.push(texts===1?'1 texto do site':texts+' textos do site');
 if(!same(before.fotos,after.fotos))list.push('Fotos das seções');
 if(!same(before.contato,after.contato))list.push('Contato');
 if(!same(before.perguntas,after.perguntas))list.push('Perguntas frequentes');
 return list;
}
/* grave = impede publicar. Peça oculta pode ficar incompleta. */
export function problems(content){
 const list=[],add=(grave,texto,hash)=>list.push({grave,texto,hash});
 for(const p of content.pecas){
  if(p.situacao==='oculta')continue;
  const name=p.nome.trim()||'Peça sem nome',hash='#peca/'+p.id;
  if(!p.nome.trim())add(true,'Há uma peça sem nome',hash);
  if(!p.fotos.length)add(true,name+': falta a foto',hash);
  if(p.opcoes.some(o=>o.promo!=null&&(o.preco==null||o.promo>=o.preco)))add(true,name+': o preço promocional precisa ser menor que o preço normal',hash);
  if(p.opcoes.length>1&&p.opcoes.some(o=>!o.nome.trim()))add(true,name+': há uma opção sem nome',hash);
  if(p.opcoes.some(o=>o.preco==null))add(false,name+': sem preço',hash);
  if(!p.descricao.trim())add(false,name+': sem descrição',hash);
 }
 for(const key of ['colecoes','categorias'])for(const g of content[key])if(!g.oculta&&!g.nome.trim())add(true,key==='colecoes'?'Há uma coleção sem nome':'Há uma categoria sem nome','#grupo/'+g.id);
 if(!/^55\d{10,11}$/.test(content.contato.whatsapp))add(true,'O número do WhatsApp está incompleto','#contato');
 if(!content.contato.instagram)add(true,'Falta o nome do Instagram','#contato');
 return list;
}
