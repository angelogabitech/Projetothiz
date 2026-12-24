import {api,sendPhoto} from './banco.js';
import {focus,instagramImage,photoUrl,shrink} from './fotos.js';
import {canonical,changes,parsePrice,problems} from './regras.js';
import {explain} from './painel.js';
import {TEXTS} from './textos.js';
const $=id=>document.getElementById(id);
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const when=date=>new Date(date).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const newId=()=>crypto.randomUUID().slice(0,8);
let content,published,revision,target=null,search='';

/* Cria um elemento; texto entra sempre como texto. */
function h(tag,props={},...children){
 const {data,aria,...rest}=props,node=Object.assign(document.createElement(tag),rest);
 for(const [k,v] of Object.entries(data||{}))node.dataset[k]=v;
 for(const [k,v] of Object.entries(aria||{}))node.setAttribute('aria-'+k,v);
 node.append(...children.flat().filter(x=>x!=null&&x!==false));return node;
}
const button=(text,onclick,className='simples',props={})=>h('button',{type:'button',className,onclick,...props},text);

/* ---------- Salvar ---------- */
let pending=false,conflict=false,timer,queue=Promise.resolve();
export const hasPending=()=>pending;
export function flush(){clearTimeout(timer);return queue=queue.then(save);}
async function save(){
 if(!pending||conflict)return;
 pending=false;const sent=canonical(content);
 try{
  let [row]=await api(`/rest/v1/rascunho?id=is.true&revisao=eq.${revision}&select=revisao`,{method:'PATCH',body:{conteudo:content},headers:{Prefer:'return=representation'}});
  if(!row){
   // Ou outra pessoa salvou antes, ou foi esta mesma gravação que chegou e a resposta se perdeu.
   const [current]=await api('/rest/v1/rascunho?select=conteudo,revisao');
   if(canonical(current.conteudo)!==sent){conflict=true;throw Object.assign(new Error('conflito'),{code:'conflito'});}
   row=current;
  }
  revision=row.revisao;showStatus();
 }catch(error){
  pending=true;
  if(error.code==='sem_sessao')dispatchEvent(new Event('sessao-encerrada'));
  $('situacao').textContent=conflict?'Outra pessoa mudou o rascunho enquanto você editava. Recarregue para ver a versão dela; a sua última mudança não foi salva.':'A última mudança não foi salva. '+explain(error);
  $('tentar').textContent=conflict?'Recarregar':'Tentar de novo';$('tentar').hidden=false;
 }
}
function changed(){
 pending=true;clearTimeout(timer);timer=setTimeout(flush,800);
 if(!conflict){$('situacao').textContent='Salvando…';$('tentar').hidden=true;}
 preview();
}
const base=()=>published||window.conteudoThiz;
function showStatus(){
 if(pending)return;
 const n=changes(base(),content).length;
 $('tentar').hidden=true;
 $('situacao').textContent=!published?'Salvo. O painel ainda não publicou nada.':n?`Salvo. ${n===1?'1 mudança não publicada':n+' mudanças não publicadas'}.`:'Tudo publicado.';
}
$('tentar').addEventListener('click',async()=>{
 if(conflict){conflict=false;pending=false;await guard(open);await guard(render);}else flush();
});
addEventListener('beforeunload',event=>{if(pending)event.preventDefault();});

/* Erro de qualquer botão aparece no alto do editor. */
async function guard(action){
 const alert=document.querySelector('.aviso-topo');alert.textContent='';
 try{return await action();}
 catch(error){
  if(error.code==='sem_sessao')dispatchEvent(new Event('sessao-encerrada'));
  else{alert.textContent=error.code==='foto'?'Não consegui abrir essa foto. Tente uma imagem JPG ou PNG.':explain(error);alert.scrollIntoView({block:'center'});}
 }
}

/* ---------- Prévia: o próprio site, recebendo o rascunho ---------- */
const frame=$('previa');
let ready=false,previewTimer,previewWidth=390;
function preview(now){
 clearTimeout(previewTimer);
 previewTimer=setTimeout(()=>{if(ready)frame.contentWindow.postMessage({conteudo:content,agendadas:true,alvo:target},location.origin);},now===true?0:150);
}
addEventListener('message',event=>{if(event.origin===location.origin&&event.source===frame.contentWindow&&event.data==='previa-pronta'){ready=true;preview(true);}});
function sizePreview(){
 const box=frame.parentElement,scale=Math.min(1,box.clientWidth/previewWidth);
 if(!scale)return;
 Object.assign(frame.style,{width:previewWidth+'px',height:box.clientHeight/scale+'px',transform:`scale(${scale})`,left:Math.max(0,(box.clientWidth-previewWidth*scale)/2)+'px'});
}
new ResizeObserver(()=>{sizePreview();preview();}).observe(frame.parentElement);
document.querySelectorAll('[data-largura]').forEach(b=>b.addEventListener('click',()=>{
 previewWidth=Number(b.dataset.largura);document.querySelectorAll('[data-largura]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sizePreview();preview(true);
}));
function togglePreview(on){document.body.classList.toggle('vendo-previa',on);(on?$('fechar-previa'):$('ver-previa')).focus();if(on)preview(true);}
$('ver-previa').addEventListener('click',()=>togglePreview(true));$('fechar-previa').addEventListener('click',()=>togglePreview(false));

/* ---------- Campos ---------- */
let uid=0;
function field(label,control,hint){
 control.id='campo-'+(++uid);
 const help=hint&&h('p',{className:'dica',id:control.id+'-dica'},hint);
 if(help)control.setAttribute('aria-describedby',help.id);
 return h('div',{className:'campo'},h('label',{htmlFor:control.id},label),control,help);
}
function text(object,key,label,{hint,long,aim,...props}={}){
 const control=h(long?'textarea':'input',{value:object[key]??'',...(long?{rows:Math.min(6,Math.max(2,Math.ceil((object[key]||'').length/45)+(object[key]||'').split('\n').length-1))}:{type:'text'}),...props});
 control.addEventListener('input',()=>{object[key]=control.value;changed();});
 if(aim)control.addEventListener('focus',()=>{target=aim;preview(true);});
 return field(label,control,hint);
}
function select(object,key,label,options,hint,after){
 const control=h('select',{},options.map(([value,name])=>new Option(name,value,false,(object[key]??'')===value)));
 control.addEventListener('change',()=>{object[key]=control.value||undefined;changed();after?.();});
 return field(label,control,hint);
}
function check(object,key,label,hint,after){
 const control=h('input',{type:'checkbox',checked:!!object[key]});control.id='campo-'+(++uid);
 control.addEventListener('change',()=>{object[key]=control.checked||undefined;changed();after?.();});
 return h('div',{className:'campo marcar'},control,h('label',{htmlFor:control.id},label),hint&&h('p',{className:'dica'},hint));
}
function price(option,key,label,optional){
 const control=h('input',{type:'text',inputMode:'decimal',value:option[key]!=null?option[key].toFixed(2).replace('.',','):'',placeholder:optional?'Sem promoção':'0,00'}),alert=h('p',{className:'erro'});
 const box=field(label,control);box.append(alert);alert.id=control.id+'-erro';control.setAttribute('aria-describedby',alert.id);
 control.addEventListener('input',()=>{
  const value=parsePrice(control.value),empty=!control.value.trim();
  option[key]=value??undefined;changed();
  alert.textContent=!empty&&value==null?'Escreva só o valor, como 89,90.':'';control.setAttribute('aria-invalid',String(!!alert.textContent));
 });
 return box;
}
function moveButtons(list,item,name,after=render,among=list){
 const i=among.indexOf(item);
 const go=step=>{const a=list.indexOf(item),b=list.indexOf(among[i+step]);[list[a],list[b]]=[list[b],list[a]];changed();after();document.querySelector(`[data-mover="${CSS.escape(name)}${step}"]`)?.focus();};
 return [button('↑',()=>go(-1),'mover',{disabled:i===0,data:{mover:name+-1},aria:{label:'Subir '+name}}),button('↓',()=>go(1),'mover',{disabled:i===among.length-1,data:{mover:name+1},aria:{label:'Descer '+name}})];
}

/* ---------- Fotos ---------- */
function picker(label,onPhotos,multiple){
 const input=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp',multiple,className:'sr-only'}),note=h('span',{role:'status'});
 const box=h('label',{className:'simples enviar'},input,h('span',{},label),note);
 input.addEventListener('change',async()=>{
  const files=[...input.files];input.value='';if(!files.length)return;
  input.disabled=true;
  await guard(async()=>{
   for(const [i,file] of files.entries()){
    note.textContent=files.length>1?` Enviando ${i+1} de ${files.length}…`:' Enviando…';
    const {blob,small}=await shrink(file);
    onPhotos({foto:await sendPhoto(blob)});changed();
    if(small)document.querySelector('.aviso-topo').textContent='Essa foto é pequena e pode aparecer borrada. Se tiver uma maior, prefira.';
   }
  });
  // A pessoa pode ter mudado de tela durante o envio.
  if(box.isConnected)render();
 });
 return box;
}
function framing(photo,alt=''){
 const img=h('img',{src:photoUrl(photo.foto),alt});img.style.objectPosition=photo.posicao||'';
 const range=h('input',{type:'range',min:0,max:100,value:focus(photo.posicao)[1]});
 range.addEventListener('input',()=>{photo.posicao=`${range.value}% ${range.value}%`;img.style.objectPosition=photo.posicao;changed();});
 return h('div',{className:'foto'},img,field('Enquadramento',range));
}
/* Uma foto só: capa de coleção ou foto de seção. */
function onePhoto(holder,{optional,aim}={}){
 const box=h('div',{className:'bloco'},holder.foto&&framing(holder),h('div',{className:'linha'},picker(holder.foto?'Trocar foto':'Escolher foto',photo=>{Object.assign(holder,photo,{posicao:undefined});if(aim)target=aim;}),
  optional&&holder.foto&&button('Tirar foto',()=>{holder.foto=holder.posicao=undefined;changed();render();})),
  holder.foto&&text(holder,'alt','O que aparece na foto',{hint:'Lido em voz alta para quem não enxerga.'}));
 if(aim)box.addEventListener('focusin',()=>{target=aim;preview(true);});
 return box;
}

/* ---------- Telas ---------- */
const groupName=(key,id)=>content[key].find(g=>g.id===id)?.nome;
const isScheduled=g=>Date.parse(g.lancamento)>Date.now();
const badge=t=>h('span',{className:'selo'},t);
const back=(href,label)=>h('a',{className:'voltar',href},'← '+label);
const statuses=[['','Disponível'],['encomenda','Sob encomenda'],['esgotada','Esgotada'],['oculta','Oculta (não aparece no site)']];

function piecesScreen(){
 target=null;
 const list=h('ul',{className:'lista'}),count=h('p',{className:'dica',role:'status'});
 const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const fill=()=>{
  const found=content.pecas.filter(p=>normal([p.nome,groupName('categorias',p.categoria),groupName('colecoes',p.colecao)].join(' ')).includes(normal(search)));
  count.textContent=found.length===1?'1 peça':found.length+' peças';
  list.replaceChildren(...found.map(p=>{
   const values=p.opcoes.map(o=>o.promo??o.preco).filter(v=>v!=null);
   return h('li',{},h('a',{href:'#peca/'+p.id},p.fotos[0]?h('img',{src:photoUrl(p.fotos[0].foto),alt:'',loading:'lazy'}):h('span',{className:'sem-foto'},'Sem foto'),
     h('span',{className:'lista-texto'},h('strong',{},p.nome||'Sem nome'),h('span',{},[groupName('categorias',p.categoria),groupName('colecoes',p.colecao),values.length&&money.format(Math.min(...values))].filter(Boolean).join(' · ')),
      h('span',{},p.situacao&&badge({encomenda:'Sob encomenda',esgotada:'Esgotada',oculta:'Oculta'}[p.situacao]),p.destaque&&badge('Favorita'),p.opcoes.some(o=>o.promo!=null)&&badge('Promoção')))),
    ...moveButtons(content.pecas,p,p.nome,fill,found));
  }));
 };
 const input=h('input',{type:'search',value:search});input.addEventListener('input',()=>{search=input.value;fill();});
 fill();
 return [h('h1',{tabIndex:-1},'Peças'),button('Nova peça',()=>{
   const p={id:newId(),nome:'',categoria:content.categorias[0].id,opcoes:[{nome:'Padrão'}],descricao:'',fotos:[]};
   content.pecas.unshift(p);changed();location.hash='#peca/'+p.id;
  },'button'),field('Buscar',input,'Pelo nome, categoria ou coleção. As setas mudam a ordem em que as peças aparecem no site.'),count,list];
}
function pieceScreen(id){
 const p=content.pecas.find(x=>x.id===id);
 if(!p)return [back('#pecas','Peças'),h('h1',{tabIndex:-1},'Peça não encontrada')];
 target={peca:id};
 const several=p.opcoes.length>1;
 return [back('#pecas','Peças'),h('h1',{tabIndex:-1},p.nome||'Nova peça'),
  text(p,'nome','Nome'),
  h('fieldset',{},h('legend',{},'Fotos'),h('p',{className:'dica'},p.fotos.length?'A primeira foto é a que aparece no site; as outras aparecem quando a pessoa abre a peça.':'Escolha uma ou mais fotos, de preferência em pé.'),
   p.fotos.map((photo,i)=>h('div',{className:'bloco'},framing(photo,`Foto ${i+1}`),h('div',{className:'linha'},p.fotos.length>1&&moveButtons(p.fotos,photo,`foto ${i+1}`),button('Tirar foto',()=>{p.fotos.splice(i,1);changed();render();},'simples',{aria:{label:`Tirar foto ${i+1}`}})))),
   picker(p.fotos.length?'Adicionar fotos':'Escolher fotos',photo=>p.fotos.push(photo),true)),
  h('fieldset',{},h('legend',{},several?'Opções e preços':'Preço'),
   several&&text(p,'rotulo','O que muda entre as opções',{placeholder:'Tamanho',hint:'Exemplo: Tamanho, Material.'}),
   p.opcoes.map((o,i)=>h('div',{className:'opcao'},several&&text(o,'nome','Opção '+(i+1)),price(o,'preco','Preço (R$)'),price(o,'promo','Preço promocional (R$)',true),
    several&&button('Tirar',()=>{p.opcoes.splice(i,1);if(p.opcoes.length===1)p.opcoes[0].nome='Padrão';changed();render();},'simples',{aria:{label:'Tirar opção '+(o.nome||i+1)}}))),
   button(several?'Adicionar opção':'Adicionar tamanhos ou materiais',()=>{if(!several)p.opcoes[0].nome='';p.opcoes.push({nome:''});changed();render();})),
  text(p,'descricao','Descrição',{long:true}),
  select(p,'categoria','Categoria',content.categorias.map(c=>[c.id,c.nome])),
  select(p,'colecao','Coleção',[['','Nenhuma'],...content.colecoes.map(c=>[c.id,c.nome])]),
  select(p,'situacao','Situação',statuses),
  check(p,'destaque','Mostrar em "Nossos favoritos"'),
  h('div',{className:'linha acoes'},
   p.fotos.length&&button('Imagem para o Instagram',()=>instagramWindow(p)),
   button('Duplicar',()=>{const copy=structuredClone(p);Object.assign(copy,{id:newId(),nome:p.nome+' (cópia)',destaque:undefined});content.pecas.splice(content.pecas.indexOf(p)+1,0,copy);changed();location.hash='#peca/'+copy.id;}),
   button('Excluir',()=>{if(!confirm(`Excluir "${p.nome||'esta peça'}"? Para só tirar do site por um tempo, use a situação Oculta.`))return;content.pecas.splice(content.pecas.indexOf(p),1);changed();location.hash='#pecas';}))];
}
function groupsScreen(key){
 const collection=key==='colecoes';target={seletor:'#colecoes'};
 return [h('h1',{tabIndex:-1},collection?'Coleções':'Categorias'),h('p',{},collection?'Um conjunto de peças com o mesmo tema. Uma peça pode ficar sem coleção.':'O tipo da peça. Toda peça tem uma categoria.'),
  button(collection?'Nova coleção':'Nova categoria',()=>{const g={id:newId(),nome:'',frase:'',...(collection&&{lancamento:new Date().toISOString()})};content[key].push(g);changed();location.hash='#grupo/'+g.id;},'button'),
  h('ul',{className:'lista'},content[key].map(g=>{
   const n=content.pecas.filter(p=>p.colecao===g.id||p.categoria===g.id).length;
   return h('li',{},h('a',{href:'#grupo/'+g.id},h('span',{className:'lista-texto'},h('strong',{},g.nome||'Sem nome'),h('span',{},n===1?'1 peça':n+' peças'),h('span',{},g.oculta&&badge('Oculta'),isScheduled(g)&&badge('Agendada para '+when(g.lancamento)),g.destaque&&badge('No alto do site')))),...moveButtons(content[key],g,g.nome));
  }))];
}
function groupScreen(id){
 const key=['colecoes','categorias'].find(k=>content[k].some(g=>g.id===id)),g=content[key]?.find(x=>x.id===id);
 if(!g)return [back('#colecoes','Coleções'),h('h1',{tabIndex:-1},'Não encontrada')];
 const collection=key==='colecoes',label=collection?'Coleções':'Categorias',used=content.pecas.filter(p=>p.colecao===id||p.categoria===id);
 target={grupo:id};
 const parts=[back('#'+key,label),h('h1',{tabIndex:-1},g.nome||(collection?'Nova coleção':'Nova categoria')),text(g,'nome','Nome'),text(g,'frase','Frase curta'),
  h('fieldset',{},h('legend',{},'Foto de capa'),h('p',{className:'dica'},'Com capa, aparece em "Qual é a sua vibe?". Sem capa, só nos botões de filtro.'),onePhoto(g,{optional:true}))];
 if(collection){
  const date=new Date(g.lancamento||Date.now()),local=new Date(date-date.getTimezoneOffset()*60000).toISOString().slice(0,16),input=h('input',{type:'datetime-local',value:local});
  const note=h('p',{className:'dica',role:'status'}),explainDate=()=>{note.textContent=isScheduled(g)?`Depois de publicar, aparece sozinha em ${when(g.lancamento)}, com as peças dela. Antes disso ninguém vê.`:'Já lançada: aparece assim que você publicar.';};
  input.addEventListener('change',()=>{g.lancamento=(input.value?new Date(input.value):new Date()).toISOString();changed();explainDate();});explainDate();
  parts.push(field('Lançamento',input),note,check(g,'destaque','Mostrar com destaque no alto do site','Se houver mais de uma, vale a lançada por último. A animação de abertura não muda por aqui.',render));
  if(g.destaque)parts.push(text(g,'chamada','Chamada pequena'),text(g,'titulo','Título',{long:true,hint:'Texto entre *asteriscos* fica em itálico.'}),text(g,'texto','Texto de apoio',{long:true}));
 }
 parts.push(check(g,'oculta',collection?'Esconder a coleção e as peças dela':'Esconder a categoria e as peças dela'),
  h('div',{className:'linha acoes'},button('Excluir',()=>{
   if(!collection&&(used.length||content.categorias.length===1))return void alert(used.length?`Mova antes ${used.length===1?'a peça':`as ${used.length} peças`} desta categoria para outra.`:'O site precisa de pelo menos uma categoria.');
   if(!confirm(`Excluir "${g.nome||'sem nome'}"?${used.length?' As peças continuam no site, sem coleção.':''}`))return;
   used.forEach(p=>{p.colecao=undefined;});content[key].splice(content[key].indexOf(g),1);changed();location.hash='#'+key;
  })));
 return parts;
}
function textsScreen(){
 target=null;
 return [h('h1',{tabIndex:-1},'Textos e fotos'),h('p',{},'Toque em um campo e a prévia vai até ele. Texto entre *asteriscos* fica em itálico, e Enter quebra a linha.'),
  ...TEXTS.map(({titulo,textos,fotos=[],perguntas})=>h('details',{className:'grupo'},h('summary',{},titulo),
   textos.map(([key,label])=>text(content.textos,key,label,{long:content.textos[key].length>45||/\n|\*/.test(content.textos[key]),aim:{seletor:`[data-t="${key}"]`}})),
   fotos.map(([key,label])=>h('fieldset',{},h('legend',{},label),onePhoto(content.fotos[key],{aim:{seletor:`[data-foto="${key}"]`}}))),
   perguntas&&questions()))];
}
function questions(){
 const box=h('div'),aim={seletor:'.faqs'};
 const fill=()=>box.replaceChildren(...content.perguntas.map((q,i)=>h('div',{className:'bloco'},text(q,'pergunta','Pergunta '+(i+1),{aim}),text(q,'resposta','Resposta',{long:true,aim}),h('div',{className:'linha'},moveButtons(content.perguntas,q,'pergunta '+(i+1),fill),button('Tirar',()=>{content.perguntas.splice(i,1);changed();fill();},'simples',{aria:{label:'Tirar pergunta '+(i+1)}})))),
  button('Adicionar pergunta',()=>{content.perguntas.push({pergunta:'',resposta:''});changed();fill();}));
 fill();return box;
}
function contactScreen(){
 target={seletor:'#contato'};
 const c=content.contato,phone=h('input',{type:'tel',value:c.whatsapp.replace(/^55/,'')}),insta=h('input',{type:'text',value:c.instagram,autocapitalize:'none',spellcheck:false});
 phone.addEventListener('input',()=>{const digits=phone.value.replace(/\D/g,'');c.whatsapp=digits.length>11&&digits.startsWith('55')?digits:'55'+digits;changed();});
 insta.addEventListener('input',()=>{c.instagram=insta.value.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//,'').replace(/^@/,'').replace(/[/?].*$/,'');changed();});
 return [h('h1',{tabIndex:-1},'Contato'),field('WhatsApp',phone,'Com DDD, sem o 55. Todos os botões do site usam este número.'),text(c,'mensagem','Mensagem que já vem escrita no WhatsApp',{long:true}),field('Instagram',insta,'Só o nome do perfil.')];
}
async function historyScreen(){
 target=null;
 const versions=await api('/rest/v1/publicacoes?select=id,atual,publicada_em&order=id.desc&limit=50');
 return [h('h1',{tabIndex:-1},'Histórico'),h('p',{},'Cada publicação fica guardada. Voltar a uma versão muda só o rascunho; o site muda quando você publicar.'),
  h('div',{className:'linha'},button('Baixar cópia de segurança',()=>download(new Blob([JSON.stringify(content,null,1)],{type:'application/json'}),`thiz-${new Date().toISOString().slice(0,10)}.json`))),
  versions.length?h('ul',{className:'lista'},versions.map(v=>h('li',{},h('span',{className:'lista-texto'},h('strong',{},when(v.publicada_em)),h('span',{},v.atual&&badge('No ar agora'))),button('Usar esta versão',()=>guard(async()=>{
   if(!confirm(`Trocar o rascunho pela versão de ${when(v.publicada_em)}? As mudanças não publicadas serão perdidas.`))return;
   const [old]=await api('/rest/v1/publicacoes?select=conteudo&id=eq.'+v.id);
   content=old.conteudo;changed();location.hash='#pecas';
  }),'simples',{aria:{label:'Usar a versão de '+when(v.publicada_em)}})))):h('p',{},'Nenhuma publicação ainda.')];
}
const screens={pecas:piecesScreen,peca:pieceScreen,colecoes:()=>groupsScreen('colecoes'),categorias:()=>groupsScreen('categorias'),grupo:groupScreen,textos:textsScreen,contato:contactScreen,historico:historyScreen};
let turn=0;
async function render(){
 const [name,id]=location.hash.slice(1).split('/'),current=++turn,nodes=await (screens[name]||piecesScreen)(id);
 // Se a pessoa já foi para outra tela, esta resposta não vale mais.
 if(current!==turn)return;
 $('edicao').replaceChildren(...nodes.flat().filter(Boolean));preview(true);
 const tab=name==='peca'?'pecas':name==='grupo'?(content.categorias.some(g=>g.id===id)?'categorias':'colecoes'):screens[name]?name:'pecas';
 document.querySelectorAll('.abas a').forEach(a=>{if(a.hash==='#'+tab){a.setAttribute('aria-current','page');a.parentElement.scrollLeft=a.offsetLeft-20;}else a.removeAttribute('aria-current');});
}
export async function screenChanged(){
 document.body.classList.remove('vendo-previa');
 await guard(render);scrollTo(0,0);$('edicao').querySelector('h1')?.focus({preventScroll:true});
}
export async function open(){
 // Voltou a entrar com uma mudança que não tinha sido salva: ela continua valendo.
 if(!pending){
  const [[draft],[live]]=await Promise.all([api('/rest/v1/rascunho?select=conteudo,revisao'),api('/rest/v1/publicacoes?select=conteudo&atual=is.true')]);
  content=draft.conteudo||structuredClone(window.conteudoThiz);published=live?.conteudo||null;revision=draft.revisao;
 }else await flush();
 showStatus();
 if(!frame.src)frame.src='/?previa';
}

/* ---------- Janelas ---------- */
const dialog=$('janela');
function openWindow(title,...children){dialog.replaceChildren(h('h2',{id:'janela-titulo',tabIndex:-1},title),...children.flat().filter(Boolean));if(!dialog.open)dialog.showModal();dialog.querySelector('h2').focus();}
const close=()=>dialog.close();

$('publicar').addEventListener('click',event=>guard(async()=>{
 event.target.disabled=true;
 try{await flush();}finally{event.target.disabled=false;}
 if(pending)return;
 const list=changes(base(),content),found=problems(content),blocking=found.some(p=>p.grave),scheduled=content.colecoes.filter(c=>isScheduled(c)&&!c.oculta);
 const problemList=items=>h('ul',{},items.map(p=>h('li',{},h('a',{href:p.hash,onclick:close},p.texto))));
 if(!list.length&&published)return openWindow('Nada para publicar',h('p',{},'O site já está igual ao rascunho.'),h('div',{className:'linha'},button('Fechar',close,'button')));
 const alert=h('p',{className:'aviso',role:'alert'}),go=button('Publicar agora',async()=>{
  go.disabled=true;alert.textContent='';
  try{
   await api('/rest/v1/rpc/publicar',{method:'POST',body:{revisao_vista:revision}});
   published=structuredClone(content);showStatus();
   openWindow('Está no ar',h('p',{},'Quem abrir o site agora já vê as mudanças.'),h('div',{className:'linha'},h('a',{className:'button',href:'/',target:'_blank',rel:'noopener'},'Abrir o site'),button('Fechar',close)));
  }catch(error){
   go.disabled=false;
   if(error.code==='sem_sessao')return dispatchEvent(new Event('sessao-encerrada'));
   alert.textContent=/mudou depois/.test(error.message)?'Outra pessoa mudou o rascunho agora há pouco. Feche, recarregue a página e confira antes de publicar.':'Não publiquei. '+explain(error);
  }
 },'button',{disabled:blocking});
 openWindow('Publicar no site',
  blocking&&[h('p',{},h('strong',{},'Corrija antes de publicar:')),problemList(found.filter(p=>p.grave))],
  found.some(p=>!p.grave)&&[h('p',{},h('strong',{},'Vale conferir:')),problemList(found.filter(p=>!p.grave))],
  list.length>0&&[h('p',{},h('strong',{},'O que muda:')),h('ul',{},list.map(t=>h('li',{},t)))],
  scheduled.map(c=>h('p',{},`A coleção ${c.nome} fica guardada e aparece em ${when(c.lancamento)}.`)),alert,
  h('div',{className:'linha'},go,button('Cancelar',close),list.length>0&&button('Descartar mudanças',()=>{
   if(!confirm('Descartar todas as mudanças e voltar ao que está no site?'))return;
   content=structuredClone(base());changed();close();location.hash==='#pecas'?guard(render):location.hash='#pecas';
  })));
}));

function download(blob,name){const url=URL.createObjectURL(blob);h('a',{href:url,download:name}).click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function instagramWindow(p){
 const image=h('img',{className:'instagram',alt:'Imagem pronta de '+p.nome}),alert=h('p',{className:'aviso',role:'alert'}),settings={formato:'feed',preco:true},values=p.opcoes.map(o=>o.promo??o.preco).filter(v=>v!=null),cheapest=Math.min(...values);
 const label=!values.length?'':(new Set(values).size>1?'A partir de ':'')+money.format(cheapest);
 let blob,file,last=0;
 const share=button('Compartilhar',()=>navigator.share({files:[file]}).catch(()=>{})),save=button('Baixar',()=>download(blob,file.name),'button');
 const draw=async()=>{
  const mine=++last;save.disabled=share.disabled=true;alert.textContent='';
  try{
   const next=await instagramImage({photo:p.fotos[0],name:p.nome,price:settings.preco&&label,story:settings.formato==='stories'});
   if(mine!==last)return;
   blob=next;file=new File([blob],`thiz-${(p.nome||'peca').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${settings.formato}.png`,{type:'image/png'});
   URL.revokeObjectURL(image.src);image.src=URL.createObjectURL(blob);save.disabled=share.disabled=false;share.hidden=!navigator.canShare?.({files:[file]});
  }catch{alert.textContent='Não consegui montar a imagem. Confira a internet e tente de novo.';}
 };
 const formats=h('select',{},new Option('Feed (retrato)','feed'),new Option('Stories','stories')),withPrice=h('input',{type:'checkbox',checked:true,id:'instagram-preco'});
 formats.addEventListener('change',()=>{settings.formato=formats.value;draw();});withPrice.addEventListener('change',()=>{settings.preco=withPrice.checked;draw();});
 openWindow('Imagem para o Instagram',field('Formato',formats),h('div',{className:'campo marcar'},withPrice,h('label',{htmlFor:'instagram-preco'},'Mostrar o preço')),image,alert,h('div',{className:'linha'},save,share,button('Fechar',close)));
 draw();
}
