'use strict';
let content;
const isPreview=location.search==='?previa'&&parent!==window;
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const whatsapp=message=>`https://wa.me/${content.contato.whatsapp}?text=`+encodeURIComponent(message);
const element=(tag,className,...children)=>{const node=document.createElement(tag);if(className)node.className=className;node.append(...children);return node;};
const products=document.getElementById('products'),newProducts=document.getElementById('sunthiz-products'),dialog=document.getElementById('product-dialog'),seeAll=document.getElementById('see-all');
const statusLabels={encomenda:'Sob encomenda',esgotada:'Esgotada'};
let activeProduct=null,returnFocus=null,currentFilter='destaques';

const cost=option=>option.promo??option.preco;
function priceNodes(option,prefix=''){
 if(cost(option)==null)return [];
 const now=prefix+money.format(cost(option));
 return option.promo==null?[now]:[element('s','',element('span','sr-only','Antes: '),money.format(option.preco)),now];
}
function showPhoto(img,photo,alt){img.src=photo?.foto||'';img.alt=alt;img.style.objectPosition=photo?.posicao||'';}
// Uma peça tem uma categoria e pode estar em uma coleção; o filtro aceita as duas.
const groups=()=>[...content.colecoes,...content.categorias];
const groupLabel=p=>{const collection=content.colecoes.find(c=>c.id===p.colecao);return collection?'Coleção '+collection.nome:content.categorias.find(c=>c.id===p.categoria)?.nome||'';};

function createCard(p){
 const article=element('article','product');article.dataset.peca=p.id;
 const img=element('img');img.width=600;img.height=800;img.loading='lazy';showPhoto(img,p.fotos[0],p.nome+' — fotografia da peça artesanal Thiz');
 const tag=element('span','product-tag',element('span','product-tag-label','Ver peça'),element('span','bag'));tag.setAttribute('aria-hidden','true');
 const photo=element('div','product-image',img,tag);
 if(statusLabels[p.situacao])photo.append(element('span','product-status',statusLabels[p.situacao]));
 // O botão do nome cobre o cartão inteiro (::after): foto, nome e preço abrem a peça.
 const trigger=element('button','product-open',p.nome);trigger.type='button';trigger.setAttribute('aria-haspopup','dialog');trigger.addEventListener('click',()=>openProduct(p,trigger));
 const cheapest=p.opcoes.reduce((a,b)=>cost(b)<cost(a)?b:a),manyPrices=new Set(p.opcoes.map(cost)).size>1;
 article.append(photo,element('div','product-title',element('h3','',trigger),element('p','',...priceNodes(cheapest,manyPrices?'A partir de ':''))),element('p','product-category',groupLabel(p)));
 return article;
}
function render(filter=currentFilter){
 currentFilter=filter;
 const selected=content.pecas.filter(p=>filter==='todas'||(filter==='destaques'?p.destaque:p.categoria===filter||p.colecao===filter));
 products.replaceChildren(...selected.map(createCard));
 seeAll.hidden=filter==='todas';
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 document.getElementById('selection-status').textContent=`${selected.length} peças em ${filter==='destaques'?'nossos favoritos':filter==='todas'?'todas as coleções':groups().find(g=>g.id===filter)?.nome}.`;
 if(window.gsap&&!isPreview&&!matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.from(products.children,{opacity:0,y:12,duration:.35,stagger:{amount:.3},clearProps:'transform,opacity'});
 if(window.ScrollTrigger)ScrollTrigger.refresh();
}
function updateOrder(){
 if(!activeProduct)return;
 const p=activeProduct,option=p.opcoes[document.getElementById('variant').selectedIndex]||p.opcoes[0];
 const color=document.getElementById('preferred-color').value.trim();
 document.getElementById('dialog-price').replaceChildren(...priceNodes(option));
 const details=`${p.nome}${p.opcoes.length>1?', '+(p.rotulo||'Tamanho').toLowerCase()+' '+option.nome:''}${color?', na cor '+color:''}`;
 document.getElementById('dialog-order').href=whatsapp(p.situacao==='esgotada'?`Olá, Thiz! Gostei da ${details}, mas vi que está esgotada. Tem previsão de voltar?`:`Olá, Thiz! Gostei da ${details}. Vocês podem confirmar medidas, disponibilidade, valor final, prazo e entrega?`);
}
function openProduct(p,trigger){
 activeProduct=p;returnFocus=trigger;
 document.getElementById('dialog-title').textContent=p.nome;document.getElementById('dialog-category').textContent=[groupLabel(p),statusLabels[p.situacao]].filter(Boolean).join(' · ');document.getElementById('dialog-description').textContent=p.descricao;
 document.getElementById('dialog-order-text').textContent=p.situacao==='esgotada'?'Quero saber quando volta':'Quero garantir essa peça';
 const main=document.getElementById('dialog-image'),thumbs=document.querySelector('.dialog-thumbs');
 const select=i=>{showPhoto(main,p.fotos[i],p.nome+' — detalhe da peça');[...thumbs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));};
 thumbs.replaceChildren(...(p.fotos.length>1?p.fotos.map((photo,i)=>{const img=element('img');showPhoto(img,photo,'');const b=element('button','',img);b.type='button';b.setAttribute('aria-label',`Foto ${i+1} de ${p.fotos.length}`);b.addEventListener('click',()=>select(i));return b;}):[]));
 select(0);
 document.querySelector('label[for="variant"]').textContent=p.rotulo||'Tamanho';
 document.getElementById('variant').replaceChildren(...p.opcoes.map(o=>new Option(o.nome,o.nome)));document.querySelector('.variant-field').hidden=p.opcoes.length===1;
 document.getElementById('preferred-color').value='';updateOrder();dialog.showModal();document.querySelector('.dialog-close').focus();
}

// Texto sempre entra como texto, nunca como HTML: *asteriscos* viram itálico e \n quebra a linha.
function richText(text,lineClass){
 return text.split('\n').flatMap((line,i)=>{
  const parts=line.split('*').map((part,j)=>j%2?element('em','',part):part);
  return lineClass?[element('span',lineClass,...parts)]:i?[' ',element('br'),...parts]:parts;
 });
}
function groupCard(group,index){
 const img=element('img');img.loading='lazy';img.width=600;img.height=800;showPhoto(img,group,group.alt||'');
 const card=element('a','collection reveal',element('div','collection-image',img,element('span','collection-index',String(index+1).padStart(2,'0'))),element('div','collection-title',element('h3','',group.nome),document.querySelector('.nav-cta .icon').cloneNode(true)),element('p','',group.frase||''));
 card.href='#favoritos';card.dataset.category=group.id;return card;
}
function question(q){
 const plus=element('span','','+');plus.setAttribute('aria-hidden','true');
 return element('details','',element('summary','',q.pergunta,plus),element('p','',q.resposta));
}
// Esconder ou agendar uma coleção (ou categoria) tira também as peças dela. O banco faz o mesmo corte antes de entregar.
function onlyVisible(next,showScheduled){
 const hidden=new Set([...next.colecoes,...next.categorias].filter(g=>g.oculta||(!showScheduled&&Date.parse(g.lancamento)>Date.now())).map(g=>g.id));
 const visible=g=>!hidden.has(g.id);
 return {...next,colecoes:next.colecoes.filter(visible),categorias:next.categorias.filter(visible),pecas:next.pecas.filter(p=>p.situacao!=='oculta'&&!hidden.has(p.colecao)&&!hidden.has(p.categoria))};
}
// A coleção em destaque é a lançada por último que já tenha peças.
const newestCollection=()=>content.colecoes.filter(c=>c.destaque&&content.pecas.some(p=>p.colecao===c.id)).sort((a,b)=>(Date.parse(b.lancamento)||0)-(Date.parse(a.lancamento)||0))[0];
function applyContent(next,showScheduled=false){
 content=onlyVisible(next,showScheduled);
 document.querySelectorAll('[data-t]').forEach(node=>{const text=content.textos[node.dataset.t];if(text!==undefined)node.replaceChildren(...richText(text,node.dataset.linha));});
 document.querySelectorAll('[data-foto]').forEach(img=>{const photo=content.fotos[img.dataset.foto];if(photo)showPhoto(img,photo,photo.alt||'');});
 document.querySelectorAll('[data-contact]').forEach(a=>a.href=whatsapp(content.contato.mensagem));
 const instagram=document.querySelector('[data-instagram]');instagram.href=`https://www.instagram.com/${encodeURIComponent(content.contato.instagram)}/`;instagram.textContent='@'+content.contato.instagram;
 // Só entra em "Qual é a sua vibe?" quem tem foto de capa.
 document.querySelector('.collection-grid').replaceChildren(...[...content.categorias,...content.colecoes].filter(g=>g.foto).map(groupCard));
 document.querySelector('.faqs').replaceChildren(...content.perguntas.map(question));
 document.querySelector('.filters').replaceChildren(...[{id:'destaques',nome:'Nossos favoritos'},...groups(),{id:'todas',nome:'Todas'}].map(g=>{const button=element('button','',g.nome);button.type='button';button.dataset.filter=g.id;return button;}));
 document.querySelector('.work-section').hidden=!content.colecoes.some(c=>c.id==='work');
 const newest=newestCollection(),pieces=content.pecas.filter(p=>p.colecao===newest?.id);
 document.getElementById('sunthiz-pecas').hidden=!newest;
 if(newest)document.querySelectorAll('[data-novidade]').forEach(node=>node.replaceChildren(...richText(newest[node.dataset.novidade]||'')));
 newProducts.replaceChildren(...pieces.map(createCard));
 render(['destaques','todas'].includes(currentFilter)||groups().some(g=>g.id===currentFilter)?currentFilter:'destaques');
}

document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
dialog.addEventListener('close',()=>returnFocus?.focus());document.getElementById('variant').addEventListener('change',updateOrder);document.getElementById('preferred-color').addEventListener('input',updateOrder);
document.addEventListener('click',event=>{const trigger=event.target.closest('[data-filter],[data-category]');if(trigger)render(trigger.dataset.filter||trigger.dataset.category);});
document.querySelectorAll('.mobile-menu a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.mobile-menu').open=false));
seeAll.addEventListener('click',()=>{render('todas');products.querySelector('.product-open').focus({preventScroll:true});});
// O atalho do WhatsApp aparece depois do hero, para não disputar com o botão da coleção.
new IntersectionObserver(([entry])=>{document.querySelector('.whatsapp').hidden=entry.isIntersecting;}).observe(document.querySelector('.sunthiz'));

applyContent(window.conteudoThiz);
if(isPreview){
 // Mostra o rascunho que o painel manda e leva até o ponto que está sendo editado.
 const findTarget=target=>{
  if(target.peca){
   const inside=list=>list.querySelector(`[data-peca="${CSS.escape(target.peca)}"]`),piece=content.pecas.find(p=>p.id===target.peca);
   if(!piece)return null;
   if(!inside(newProducts)&&!inside(products))render(piece.categoria);
   return inside(newProducts)||inside(products);
  }
  if(target.grupo)return newestCollection()?.id===target.grupo?document.getElementById('sunthiz-pecas'):document.querySelector(`.collection[data-category="${CSS.escape(target.grupo)}"],[data-filter="${CSS.escape(target.grupo)}"]`);
  return document.querySelector(target.seletor);
 };
 addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==parent)return;
  const {conteudo,agendadas,alvo}=event.data;
  applyContent(conteudo,agendadas);
  document.querySelector('.previa-alvo')?.classList.remove('previa-alvo');
  const node=alvo&&findTarget(alvo);
  node?.classList.add('previa-alvo');
  const box=node?.getBoundingClientRect();
  if(node&&(box.top<0||box.bottom>innerHeight))node.scrollIntoView({block:'center',behavior:'instant'});
 });
 parent.postMessage('previa-pronta',location.origin);
}else{
 // O que foi publicado no painel. Se o banco falhar, fica a cópia de conteudo.js.
 const {url,chave}=window.thizSupabase;
 fetch(url+'/rest/v1/rpc/conteudo_no_ar',{headers:{apikey:chave}}).then(r=>r.ok?r.json():null).then(live=>{
  if(!live)return;
  try{applyContent(live);}catch(error){applyContent(window.conteudoThiz);throw error;}
 }).catch(error=>console.warn('Conteúdo publicado indisponível; usando a cópia do site.',error));
}
