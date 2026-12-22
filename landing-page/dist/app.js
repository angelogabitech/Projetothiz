'use strict';
const source=[
 {id:'sun-praia',name:'Bolsa Praia',category:'sunthiz',image:'sunthiz-praia.webp',variants:[['Padrão',110]],description:'Listras em vinho e azul, com alça de mão em crochê. Fale com a gente para confirmar medidas e cores.'},
 {id:'sun-mar',name:'Bolsa Mar',category:'sunthiz',image:'sunthiz-mar.webp',variants:[['Padrão',90]],description:'Crochê em rosa, com alça de corrente e pingentes do fundo do mar. Fale com a gente para confirmar medidas e cores.'},
 {id:'sun-ano-novo',name:'Bolsa Ano Novo',category:'sunthiz',image:'sunthiz-ano-novo.webp',variants:[['Padrão',110]],description:'Discos metalizados sobre crochê e alça de corrente, em prateado ou dourado. Fale com a gente para confirmar medidas e cores.'},
 {id:'sun-rafia',name:'Bolsa Ráfia',category:'sunthiz',image:'sunthiz-rafia.webp',position:'50% 72%',variants:[['Padrão',90]],description:'Franjas longas em verde e alça trançada. Fale com a gente para confirmar medidas e cores.'},
 {id:'sun-mini-bag',name:'Mini Bag',category:'sunthiz',image:'sunthiz-mini-bag.webp',position:'50% 6%',variants:[['Padrão',90]],description:'Fios em azul e branco, com alça de mão e alça longa trançada. Fale com a gente para confirmar medidas e cores.'},
 {id:'sun-headpiece',name:'Headpiece',category:'sunthiz',image:'sunthiz-headpiece.webp',position:'50% 4%',variants:[['Padrão',45]],description:'Crochê vazado em azul para usar na cabeça, com pérolas na borda. Fale com a gente para confirmar medidas e cores.'},
 {id:'love',name:'Bolsa Love',category:'bolsas',image:'MAHLDg4_k0k.webp',variants:[['Padrão',100]],description:'O encontro do crochê claro com um laço cheio de personalidade. Converse com a gente sobre as cores.'},
 {id:'basic',name:'Bolsa Basic',category:'bolsas',image:'MAHGByJAc48.webp',variants:[['P',70],['M',80],['G',90]],description:'Uma forma simples de levar textura para o dia a dia. Disponível no catálogo em três tamanhos; confirme as medidas no atendimento.'},
 {id:'sunset',name:'Bolsa Sunset',category:'bolsas',image:'MAHGCP12bXo.webp',variants:[['Padrão',90]],description:'Trama artesanal e um desenho que acompanha diferentes momentos. Consulte as opções de cor.'},
 {id:'gota',name:'Bolsa Gota do mar',category:'bolsas',image:'MAHGCE8KFYQ.webp',variants:[['Padrão',100]],description:'Uma silhueta de presença, com a textura do crochê em destaque. Escolha suas cores com a gente.'},
 {id:'bucket',name:'Bucket Hat',category:'acessorios',image:'MAHGLzIJsz8.webp',variants:[['Padrão',70]],description:'Um toque artesanal para completar o seu jeito de se vestir. Confirme medidas e cores pelo WhatsApp.'},
 {id:'oculos',name:'Porta-óculos',category:'acessorios',image:'MAHGB1R0rdU.webp',variants:[['Padrão',45]],description:'Um pequeno detalhe em crochê para acompanhar seus óculos. Consulte medidas e possibilidades de cor.'},
 {id:'laco',name:'Charm Laço',category:'charms',image:'MAHKHfNgU9s.webp',variants:[['Padrão',16]],description:'Um laço de crochê para deixar chaves ou bolsas com um toque seu.'},
 {id:'no',name:'Nó chinês',category:'charms',image:'MAHGNYNx-D4.webp',variants:[['Padrão',12]],description:'Fios e formas em um chaveiro cheio de personalidade. Converse sobre as cores disponíveis.'},
 {id:'office',name:'Bolsa Office',category:'work',image:'MAHRPkkmXjo.webp',variants:[['Kindle',80],['Tablet',100],['Notebook',120]],description:'A coleção Work acompanha seus compromissos. Escolha a versão e confirme as dimensões do seu dispositivo no atendimento.'},
 {id:'case',name:'Case',category:'work',image:'MAHRPoX8VsU.webp',variants:[['Kindle',60],['Tablet',70],['Notebook',80]],description:'Cor e textura para levar sua rotina. Os tamanhos do catálogo precisam ser confirmados de acordo com seu aparelho.'},
 {"id": "necessaria", "name": "Bolsa Necessária", "category": "bolsas", "image": "MAHRQC0IarQ.webp", "variants": [["Padrão", 80]], "description": "Crochê e textura em uma peça para acompanhar o dia a dia. Converse sobre as cores e medidas disponíveis."},
 {"id": "coqueiral", "name": "Bolsa Coqueiral", "category": "bolsas", "image": "MAHQxgagNjs.webp", "variants": [["Padrão", 110]], "description": "Uma bolsa de trama artesanal para levar seu jeito por aí. Consulte as possibilidades de cor e tamanho."},
 {"id": "carteira", "name": "Bolsa Carteira", "category": "bolsas", "image": "MAHLDcGqXX8.webp", "variants": [["Padrão", 90]], "description": "Uma peça em crochê com formato de carteira. Confirme as medidas e escolha suas cores no atendimento."},
 {"id": "colar", "name": "Colar Gravatinha", "category": "acessorios", "image": "MAHK-lgPi0I.webp", "variants": [["Corino", 25], ["Miçanga", 25], ["Crochê", 25]], "description": "Um detalhe para completar o seu visual, com opções em corino, miçanga ou crochê.", "variantLabel": "Material"},
 {"id": "taca", "name": "Porta-taças", "category": "acessorios", "image": "MAHRO8byt8I.webp", "variants": [["Padrão", 25]], "description": "Um acessório de trama artesanal para acompanhar a sua taça. Confirme medidas, cores e compatibilidade antes de pedir."},
 {"id": "garrafa", "name": "Porta-garrafa", "category": "acessorios", "image": "MAHROyHR9do.webp", "variants": [["Padrão", 55]], "description": "Crochê para levar sua garrafa com um toque de cor. Informe o tamanho da garrafa para confirmar as medidas."},
 {"id": "lenco-sem", "name": "Lenço sem franja", "category": "acessorios", "image": "MAHGL7Er2is.webp", "variants": [["Padrão", 60]], "description": "Um lenço artesanal sem franja para compor o seu visual. Consulte as cores e medidas disponíveis."},
 {"id": "lenco-com", "name": "Lenço com franja", "category": "acessorios", "image": "MAHGL3hiBS8.webp", "variants": [["Padrão", 70]], "description": "Textura artesanal e franjas no acabamento. Converse com a gente sobre cores e medidas."},
 {"id": "fofos", "name": "Chaveiros fofos", "category": "charms", "image": "MAHGNUmIB_E.webp", "variants": [["Padrão", 10]], "description": "Pequenos detalhes de crochê para suas chaves ou bolsa. Consulte os desenhos e cores disponíveis."},
 {"id": "celta", "name": "Nó celta", "category": "charms", "image": "MAHGNXVcUVg.webp", "variants": [["Padrão", 12]], "description": "Um chaveiro com nó celta para dar um toque pessoal às suas chaves ou bolsa. Consulte as opções de cor."},
 {"id": "franja", "name": "Franja", "category": "charms", "image": "MAHGNUOiMxY.webp", "variants": [["Padrão", 10]], "description": "Um chaveiro de franja para complementar seu estilo. Escolha a cor no atendimento."},
 {"id": "triangulo", "name": "Triângulo bag", "category": "work", "image": "MAHRPjwIPIU.webp", "variants": [["Padrão", 100]], "description": "Uma bolsa de crochê com silhueta triangular. Consulte cores, dimensões e disponibilidade."},
 {"id": "bagzinha", "name": "Bagzinha", "category": "work", "image": "MAHRQLBfnYs.webp", "variants": [["Padrão", 80]], "description": "Uma bolsa artesanal para acompanhar diferentes momentos da rotina. Converse sobre cores e medidas."},
 {"id": "copo", "name": "Porta-copo", "category": "work", "image": "MAHRQLZoPEA.webp", "variants": [["Padrão", 10]], "description": "Um toque de crochê para a sua mesa. Consulte as cores e medidas disponíveis."},
 {"id": "fone", "name": "Fone case", "category": "work", "image": "MAHRQM0rqjM.webp", "variants": [["Padrão", 25]], "description": "Uma pequena case artesanal para seus fones. Informe o modelo para confirmar tamanho e compatibilidade."},
 {"id": "mini-carteira", "name": "Mini carteira", "category": "work", "image": "MAHRQAWondk.webp", "variants": [["Padrão", 30]], "description": "Uma carteira pequena em crochê para os detalhes do dia a dia. Consulte cores e medidas."}
];
const categoryNames={sunthiz:'Coleção SunThiz',bolsas:'Bolsas',acessorios:'Acessórios',charms:'Charms',work:'Coleção Work'};
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const whatsapp=message=>'https://wa.me/5581989292772?text='+encodeURIComponent(message);
document.querySelectorAll('[data-contact]').forEach(a=>a.href=whatsapp('Olá, Thiz! Conheci as peças pelo site e gostaria de conversar sobre uma peça do meu jeito.'));
const products=document.getElementById('products'),dialog=document.getElementById('product-dialog');
let activeProduct=null,returnFocus=null;
function createCard(p){
 const article=document.createElement('article');article.className='product';
 const photo=document.createElement('div');photo.className='product-image';
 const img=document.createElement('img');img.src='assets/'+p.image;img.alt=p.name+' — fotografia da peça artesanal Thiz';img.width=600;img.height=800;img.loading='lazy';img.style.objectPosition=p.position||'';
 const tag=document.createElement('span');tag.className='product-tag';tag.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.className='product-tag-label';label.textContent='Ver peça';const bag=document.createElement('span');bag.className='bag';tag.append(label,bag);photo.append(img,tag);
 // O botão do nome cobre o cartão inteiro (::after): foto, nome e preço abrem a peça.
 const title=document.createElement('div');title.className='product-title';const h=document.createElement('h3');
 const trigger=document.createElement('button');trigger.type='button';trigger.className='product-open';trigger.textContent=p.name;trigger.setAttribute('aria-haspopup','dialog');trigger.addEventListener('click',()=>openProduct(p,trigger));h.append(trigger);
 const price=document.createElement('p');price.textContent=(new Set(p.variants.map(v=>v[1])).size>1?'A partir de ':'')+money.format(p.variants[0][1]);title.append(h,price);
 const categoryLabel=document.createElement('p');categoryLabel.className='product-category';categoryLabel.textContent=categoryNames[p.category];article.append(photo,title,categoryLabel);
 return article;
}
const seeAll=document.getElementById('see-all');
function render(category='destaques'){
 const selected=category==='todas'?source:category==='destaques'?source.filter(p=>['love','basic','laco','office'].includes(p.id)):source.filter(p=>p.category===category);
 products.replaceChildren(...selected.map(createCard));
 seeAll.hidden=category==='todas';
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
 document.getElementById('selection-status').textContent=`${selected.length} peças em ${category==='destaques'?'nossos favoritos':category==='todas'?'todas as coleções':categoryNames[category]}.`;
 if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.from(products.children,{opacity:0,y:12,duration:.35,stagger:{amount:.3},clearProps:'transform,opacity'});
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
 const img=document.getElementById('dialog-image');img.src='assets/'+p.image;img.alt=p.name+' — detalhe da peça';img.style.objectPosition=p.position||'';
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
document.getElementById('sunthiz-products').append(...source.filter(p=>p.category==='sunthiz').map(createCard));
seeAll.addEventListener('click',()=>{render('todas');products.querySelector('.product-open').focus({preventScroll:true});});
// O atalho do WhatsApp aparece depois do hero, para não disputar com o botão da coleção.
new IntersectionObserver(([entry])=>{document.querySelector('.whatsapp').hidden=entry.isIntersecting;}).observe(document.querySelector('.sunthiz'));
