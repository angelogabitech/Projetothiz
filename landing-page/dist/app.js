'use strict';
const source=[
 {id:'love',name:'Bolsa Love',category:'bolsas',image:'MAHLDg4_k0k.png',variants:[['Padrão',100]],description:'O encontro do crochê claro com um laço cheio de personalidade. Converse com a gente sobre as cores.'},
 {id:'basic',name:'Bolsa Basic',category:'bolsas',image:'MAHGByJAc48.jpg',variants:[['P',70],['M',80],['G',90]],description:'Uma forma simples de levar textura para o dia a dia. Disponível no catálogo em três tamanhos; confirme as medidas no atendimento.'},
 {id:'sunset',name:'Bolsa Sunset',category:'bolsas',image:'MAHGCP12bXo.jpg',variants:[['Padrão',90]],description:'Trama artesanal e um desenho que acompanha diferentes momentos. Consulte as opções de cor.'},
 {id:'gota',name:'Bolsa Gota do mar',category:'bolsas',image:'MAHGCE8KFYQ.png',variants:[['Padrão',100]],description:'Uma silhueta de presença, com a textura do crochê em destaque. Escolha suas cores com a gente.'},
 {id:'bucket',name:'Bucket Hat',category:'acessorios',image:'MAHGLzIJsz8.jpg',variants:[['Padrão',70]],description:'Um toque artesanal para completar o seu jeito de se vestir. Confirme medidas e cores pelo WhatsApp.'},
 {id:'oculos',name:'Porta-óculos',category:'acessorios',image:'MAHGB1R0rdU.jpg',variants:[['Padrão',45]],description:'Um pequeno detalhe em crochê para acompanhar seus óculos. Consulte medidas e possibilidades de cor.'},
 {id:'laco',name:'Charm Laço',category:'charms',image:'MAHKHfNgU9s.jpg',variants:[['Padrão',16]],description:'Um laço de crochê para deixar chaves ou bolsas com um toque seu.'},
 {id:'no',name:'Nó chinês',category:'charms',image:'MAHGNYNx-D4.png',variants:[['Padrão',12]],description:'Fios e formas em um chaveiro cheio de personalidade. Converse sobre as cores disponíveis.'},
 {id:'office',name:'Bolsa Office',category:'work',image:'MAHRPkkmXjo.png',variants:[['Kindle',80],['Tablet',100],['Notebook',120]],description:'A coleção Work acompanha seus compromissos. Escolha a versão e confirme as dimensões do seu dispositivo no atendimento.'},
 {id:'case',name:'Case',category:'work',image:'MAHRPoX8VsU.jpg',variants:[['Kindle',60],['Tablet',70],['Notebook',80]],description:'Cor e textura para levar sua rotina. Os tamanhos do catálogo precisam ser confirmados de acordo com seu aparelho.'},
 {"id": "necessaria", "name": "Bolsa Necessária", "category": "bolsas", "image": "MAHRQC0IarQ.png", "variants": [["Padrão", 80]], "description": "Crochê e textura em uma peça para acompanhar o dia a dia. Converse sobre as cores e medidas disponíveis."},
 {"id": "coqueiral", "name": "Bolsa Coqueiral", "category": "bolsas", "image": "MAHQxgagNjs.jpg", "variants": [["Padrão", 110]], "description": "Uma bolsa de trama artesanal para levar seu jeito por aí. Consulte as possibilidades de cor e tamanho."},
 {"id": "carteira", "name": "Bolsa Carteira", "category": "bolsas", "image": "MAHLDcGqXX8.png", "variants": [["Padrão", 90]], "description": "Uma peça em crochê com formato de carteira. Confirme as medidas e escolha suas cores no atendimento."},
 {"id": "colar", "name": "Colar Gravatinha", "category": "acessorios", "image": "MAHK-lgPi0I.png", "variants": [["Corino", 25], ["Miçanga", 25], ["Crochê", 25]], "description": "Um detalhe para completar o seu visual, com opções em corino, miçanga ou crochê.", "variantLabel": "Material"},
 {"id": "taca", "name": "Porta-taças", "category": "acessorios", "image": "MAHRO8byt8I.jpg", "variants": [["Padrão", 25]], "description": "Um acessório de trama artesanal para acompanhar a sua taça. Confirme medidas, cores e compatibilidade antes de pedir."},
 {"id": "garrafa", "name": "Porta-garrafa", "category": "acessorios", "image": "MAHROyHR9do.jpg", "variants": [["Padrão", 55]], "description": "Crochê para levar sua garrafa com um toque de cor. Informe o tamanho da garrafa para confirmar as medidas."},
 {"id": "lenco-sem", "name": "Lenço sem franja", "category": "acessorios", "image": "MAHGL7Er2is.jpg", "variants": [["Padrão", 60]], "description": "Um lenço artesanal sem franja para compor o seu visual. Consulte as cores e medidas disponíveis."},
 {"id": "lenco-com", "name": "Lenço com franja", "category": "acessorios", "image": "MAHGL3hiBS8.jpg", "variants": [["Padrão", 70]], "description": "Textura artesanal e franjas no acabamento. Converse com a gente sobre cores e medidas."},
 {"id": "fofos", "name": "Chaveiros fofos", "category": "charms", "image": "MAHGNUmIB_E.png", "variants": [["Padrão", 10]], "description": "Pequenos detalhes de crochê para suas chaves ou bolsa. Consulte os desenhos e cores disponíveis."},
 {"id": "celta", "name": "Nó celta", "category": "charms", "image": "MAHGNXVcUVg.png", "variants": [["Padrão", 12]], "description": "Um chaveiro com nó celta para dar um toque pessoal às suas chaves ou bolsa. Consulte as opções de cor."},
 {"id": "franja", "name": "Franja", "category": "charms", "image": "MAHGNUOiMxY.png", "variants": [["Padrão", 10]], "description": "Um chaveiro de franja para complementar seu estilo. Escolha a cor no atendimento."},
 {"id": "triangulo", "name": "Triângulo bag", "category": "work", "image": "MAHRPjwIPIU.png", "variants": [["Padrão", 100]], "description": "Uma bolsa de crochê com silhueta triangular. Consulte cores, dimensões e disponibilidade."},
 {"id": "bagzinha", "name": "Bagzinha", "category": "work", "image": "MAHRQLBfnYs.png", "variants": [["Padrão", 80]], "description": "Uma bolsa artesanal para acompanhar diferentes momentos da rotina. Converse sobre cores e medidas."},
 {"id": "copo", "name": "Porta-copo", "category": "work", "image": "MAHRQLZoPEA.png", "variants": [["Padrão", 10]], "description": "Um toque de crochê para a sua mesa. Consulte as cores e medidas disponíveis."},
 {"id": "fone", "name": "Fone case", "category": "work", "image": "MAHRQM0rqjM.png", "variants": [["Padrão", 25]], "description": "Uma pequena case artesanal para seus fones. Informe o modelo para confirmar tamanho e compatibilidade."},
 {"id": "mini-carteira", "name": "Mini carteira", "category": "work", "image": "MAHRQAWondk.png", "variants": [["Padrão", 30]], "description": "Uma carteira pequena em crochê para os detalhes do dia a dia. Consulte cores e medidas."}
];
const categoryNames={bolsas:'Bolsas',acessorios:'Acessórios',charms:'Charms',work:'Coleção Work'};
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const whatsapp=message=>'https://wa.me/5581989292772?text='+encodeURIComponent(message);
document.querySelectorAll('[data-contact]').forEach(a=>a.href=whatsapp('Olá, Thiz! Conheci as peças pelo site e gostaria de conversar sobre uma peça do meu jeito.'));
const products=document.getElementById('products'),dialog=document.getElementById('product-dialog');
let activeProduct=null,returnFocus=null;
function render(category='destaques'){
 const selected=category==='destaques'?source.filter(p=>['love','basic','laco','office'].includes(p.id)):source.filter(p=>p.category===category);
 products.replaceChildren();
 for(const p of selected){
  const article=document.createElement('article');article.className='product';
  const trigger=document.createElement('button');trigger.type='button';trigger.className='product-image';trigger.setAttribute('aria-label','Ver detalhes de '+p.name);
  const img=document.createElement('img');img.src='assets/'+p.image;img.alt=p.name+' — fotografia da peça artesanal Thiz';img.width=600;img.height=800;img.loading='lazy';
  const plus=document.createElement('span');plus.className='product-plus';plus.setAttribute('aria-hidden','true');plus.textContent='↗';trigger.append(img,plus);
  trigger.addEventListener('click',()=>openProduct(p,trigger));
  const title=document.createElement('div');title.className='product-title';const h=document.createElement('h3');h.textContent=p.name;
  const price=document.createElement('p');price.textContent=(new Set(p.variants.map(v=>v[1])).size>1?'A partir de ':'')+money.format(p.variants[0][1]);title.append(h,price);
  const categoryLabel=document.createElement('p');categoryLabel.className='product-category';categoryLabel.textContent=categoryNames[p.category];article.append(trigger,title,categoryLabel);products.append(article);
 }
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
 document.getElementById('selection-status').textContent=`${selected.length} peças em ${category==='destaques'?'nossos favoritos':categoryNames[category]}.`;
 if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.from(products.children,{opacity:0,y:12,duration:.35,stagger:.06,clearProps:'transform,opacity'});
 if(window.ScrollTrigger)ScrollTrigger.refresh();
}
function updateOrder(){
 if(!activeProduct)return;
 const variation=activeProduct.variants[document.getElementById('variant').selectedIndex]||activeProduct.variants[0];
 const color=document.getElementById('preferred-color').value.trim();
 document.getElementById('dialog-price').textContent=money.format(variation[1]);
 document.getElementById('dialog-order').href=whatsapp(`Olá, Thiz! Gostei da ${activeProduct.name}${activeProduct.variants.length>1?', '+(activeProduct.variantLabel||'Tamanho').toLowerCase()+' '+variation[0]:''}${color?', na cor '+color:''}. Vocês podem confirmar medidas, disponibilidade, valor final, prazo e entrega?`);
}
function openProduct(p,trigger){
 activeProduct=p;returnFocus=trigger;
 document.getElementById('dialog-title').textContent=p.name;document.getElementById('dialog-category').textContent=categoryNames[p.category];document.getElementById('dialog-description').textContent=p.description;
 const img=document.getElementById('dialog-image');img.src='assets/'+p.image;img.alt=p.name+' — detalhe da peça';
 document.querySelector('label[for="variant"]').textContent=p.variantLabel||'Tamanho';
 const select=document.getElementById('variant');select.replaceChildren(...p.variants.map(([s])=>new Option(s,s)));document.querySelector('.variant-field').hidden=p.variants.length===1;
 document.getElementById('preferred-color').value='';updateOrder();dialog.showModal();document.querySelector('.dialog-close').focus();
}
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
dialog.addEventListener('close',()=>returnFocus?.focus());document.getElementById('variant').addEventListener('change',updateOrder);document.getElementById('preferred-color').addEventListener('input',updateOrder);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.filter)));
document.querySelectorAll('[data-category]').forEach(a=>a.addEventListener('click',()=>render(a.dataset.category)));
document.querySelectorAll('.mobile-menu a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.mobile-menu').open=false));
render();
if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 const mm=gsap.matchMedia();
 mm.add('(prefers-reduced-motion: no-preference)',()=>{
  const intro=gsap.timeline({defaults:{ease:'power2.out',duration:.65}});
  intro.from('.hero-line',{y:26,opacity:0,stagger:.12},0).from('.hero .intro',{y:14,opacity:0,stagger:.08},.15).from('.hero-photo',{y:24,opacity:0},.15).from('.seal',{scale:.85,opacity:0},.55);
  document.querySelectorAll('.reveal').forEach(el=>gsap.from(el,{y:22,opacity:0,duration:.65,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 92%',once:true},clearProps:'transform,opacity'}));
  gsap.to('.hero-star',{rotation:32,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  const hoverImages=document.querySelectorAll('.collection-image img,.product-image img');
  const enter=e=>gsap.to(e.currentTarget,{scale:1.035,duration:.18,ease:'power2.out',overwrite:'auto'});
  const leave=e=>gsap.to(e.currentTarget,{scale:1,duration:.18,ease:'power2.out',overwrite:'auto'});
  if(matchMedia('(hover: hover)').matches)hoverImages.forEach(img=>{img.addEventListener('pointerenter',enter);img.addEventListener('pointerleave',leave);});
  return()=>hoverImages.forEach(img=>{img.removeEventListener('pointerenter',enter);img.removeEventListener('pointerleave',leave);});
 });
 document.fonts.ready.then(()=>ScrollTrigger.refresh());
 window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
 window.addEventListener('pagehide',()=>mm.revert(),{once:true});
}
