import {server} from './serve.mjs';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const base=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const cwd=decodeURIComponent(base), out=path.join(cwd,'qa');await mkdir(out,{recursive:true});
const web=server();await new Promise(r=>web.listen(4189,'127.0.0.1',r));
const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=9229','--user-data-dir='+path.join(cwd,'.qa-profile'),'about:blank'],{windowsHide:true,stdio:'ignore'});
let socket;const errors=[],results=[];
try{
 let info;for(let i=0;i<80;i++){try{info=await fetch('http://127.0.0.1:9229/json/version').then(r=>r.json());break;}catch{await delay(200);}}assert(info,'CDP não iniciou');
 const page=await fetch('http://127.0.0.1:9229/json/new?http://127.0.0.1:4189',{method:'PUT'}).then(r=>r.json());
 socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});let id=0;const pending=new Map();
 socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');
 // O teste usa sempre a cópia de conteudo.js, nunca o que estiver publicado no banco.
 const block=(...urls)=>send('Network.setBlockedURLs',{urls:['*supabase.co*',...urls]});await send('Network.enable');await block();
 for(const [name,width,height,mobile] of [['desktop',1440,1000,false],['mobile',390,844,true],['small',320,800,true],['tablet',768,1024,false]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await send('Page.navigate',{url:'http://127.0.0.1:4189/'});
  await delay(400);await evaluate(`(async()=>{for(let i=0;i<100;i++){if(document.readyState==='complete'&&document.getElementById('products')?.children.length&&window.ScrollTrigger){await document.fonts.ready;return true;}await new Promise(r=>setTimeout(r,100));}throw Error('Carregamento incompleto')})()`);
  if(name==='desktop'){
   const opening=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,'abertura.png'),Buffer.from(opening.data,'base64'));
   await delay(1300);
   const lettering=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,'abertura-marca.png'),Buffer.from(lettering.data,'base64'));
  }
  await evaluate(`(async()=>{for(let i=0;i<85;i++){if(!window.thizIntro.active)return;await new Promise(r=>setTimeout(r,100));}throw Error('A abertura bloqueou a página')})()`);await delay(1400);
  assert.equal(await evaluate(`document.documentElement.classList.contains('is-loading')||document.querySelector('main').inert`),false);
  assert.equal(await evaluate(`document.querySelector('.intro-meter').getAttribute('aria-valuenow')`),'100');
  const layout=await evaluate(`({width:innerWidth,scroll:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),gsap:!!window.gsap,fonts:document.fonts.check('20px Arsenica')})`);
  assert(layout.scroll<=width+1,`${name}: overflow ${layout.scroll} > ${width}`);assert.equal(layout.broken.length,0,JSON.stringify(layout.broken));assert(layout.gsap&&layout.fonts);
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));
  if(name==='desktop'){
   assert(await evaluate(`matchMedia('(hover:hover) and (pointer:fine)').matches`));
   await evaluate(`document.querySelector('.hero-art').scrollIntoView({block:'center',behavior:'instant'})`);await delay(1800);
   const art=await evaluate(`(()=>{const r=document.querySelector('.hero-art').getBoundingClientRect();return {x:r.x+r.width*.8,y:r.y+r.height*.3}})()`);
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...art});await delay(500);
   assert(await evaluate(`Math.abs(gsap.getProperty('.hero-art','rotationY'))>.2`),'A foto deve responder ao mouse');
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});await delay(800);
   assert(await evaluate(`Math.abs(gsap.getProperty('.hero-art','rotationY'))<.1`),'A foto deve retornar à posição inicial');
   await evaluate(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,130));}await new Promise(r=>setTimeout(r,800));window.scrollTo({top:0,behavior:'instant'});})()`);
   const full=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1440,height:await evaluate('document.documentElement.scrollHeight'),scale:1}});await writeFile(path.join(out,'pagina-completa.png'),Buffer.from(full.data,'base64'));
   const missing=await evaluate(`[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)`);assert.equal(missing.length,0,JSON.stringify(missing));
  }
  await evaluate(`document.querySelector('[data-filter="work"]').click();document.querySelector('#products .product-open').click();`);
  assert.equal(await evaluate(`document.querySelector('dialog').open`),true);
  await evaluate(`const sel=document.getElementById('variant');sel.selectedIndex=2;sel.dispatchEvent(new Event('change'));const input=document.getElementById('preferred-color');input.value='vinho & cru';input.dispatchEvent(new Event('input'));`);
  const order=await evaluate(`({price:document.getElementById('dialog-price').textContent,href:document.getElementById('dialog-order').href})`);
  assert.match(order.price,/120/);assert.match(decodeURIComponent(order.href),/Notebook/);assert.match(decodeURIComponent(order.href),/vinho & cru/);assert.match(order.href,/wa\.me\/5581989292772/);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert.equal(await evaluate(`document.querySelector('dialog').open`),false);
  const categoryCounts={};
  for(const [category,count] of Object.entries({sunthiz:6,bolsas:15,acessorios:12,charms:5,work:7,todas:32})){
   const current=await evaluate(`document.querySelector('[data-filter="${category}"]').click();document.querySelectorAll('#products .product').length`);
   assert.equal(current,count,category);categoryCounts[category]=current;
   const entries=await evaluate(`(async()=>{document.querySelectorAll('#products img').forEach(i=>i.loading='eager');await Promise.all([...document.querySelectorAll('#products img')].map(i=>i.decode()));return [...document.querySelectorAll('#products .product')].map(p=>({name:p.querySelector('h3').textContent,image:p.querySelector('img').naturalWidth}));})()`);
   assert.equal(new Set(entries.map(e=>e.name)).size,count);assert(entries.every(e=>e.image>0));
   assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),category+' overflow');
   const labels=await evaluate(`[...document.querySelectorAll('#products .product-open')].map(b=>b.textContent)`);
   for(const label of labels){
    const current=await evaluate(`document.querySelectorAll('#products .product-open')[[...document.querySelectorAll('#products .product-open')].findIndex(b=>b.textContent===${JSON.stringify(label)})].click();({title:document.getElementById('dialog-title').textContent,href:document.getElementById('dialog-order').href})`);
    assert(decodeURIComponent(current.href).includes(current.title));await evaluate(`document.querySelector('dialog').close()`);
   }
  }
  await evaluate(`document.querySelector('[data-filter="acessorios"]').click();[...document.querySelectorAll('#products .product-open')].find(b=>b.textContent==='Colar Gravatinha').click()`);
  assert.equal(await evaluate(`document.querySelector('label[for="variant"]').textContent`),'Material');
  for(const [index,material] of ['Corino','Miçanga','Crochê'].entries()){
   const order=await evaluate(`document.getElementById('variant').selectedIndex=${index};document.getElementById('variant').dispatchEvent(new Event('change'));({price:document.getElementById('dialog-price').textContent,href:document.getElementById('dialog-order').href})`);
   assert.match(order.price,/25/);assert(decodeURIComponent(order.href).includes('material '+material));assert(!decodeURIComponent(order.href).includes('tamanho '+material));
  }
  await evaluate(`document.querySelector('dialog').close()`);
  if(name==='desktop'){
   await evaluate(`document.querySelector('[data-filter="charms"]').click();document.querySelector('#products .product-image').scrollIntoView({block:'center',behavior:'instant'});document.activeElement.blur()`);await delay(600);
   const card=await evaluate(`(()=>{const r=document.querySelector('#products .product-image').getBoundingClientRect();return {x:r.x+r.width*.4,y:r.y+r.height*.4}})()`);
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...card});await delay(500);
   assert(await evaluate(`gsap.getProperty(document.querySelector('#products .product-image img'),'scaleX')>1.03`),'Hover deve funcionar após a troca de categoria');
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});await delay(600);
   assert(await evaluate(`Math.abs(gsap.getProperty(document.querySelector('#products .product-image img'),'scaleX')-1)<.001`),'Hover deve retornar à escala original');
  }
  // Hero preso à rolagem: começa no início, solta no fim.
  await delay(900); // fechar o diálogo devolve o foco com rolagem suave
  const hero=await evaluate(`(async()=>{const s=document.querySelector('.sunthiz'),g=s.querySelector('.sunthiz-stage'),out=[];for(const p of [0,.5,1]){scrollTo({top:(s.offsetHeight-g.offsetHeight)*p,behavior:'instant'});await new Promise(r=>setTimeout(r,1100));out.push([s.dataset.phase,Math.round(g.getBoundingClientRect().top),document.querySelector('.whatsapp').hidden]);}document.querySelector('.hero').scrollIntoView({behavior:'instant'});await new Promise(r=>setTimeout(r,400));out.push([document.querySelector('.whatsapp').hidden,Math.round(document.querySelector('.header').getBoundingClientRect().top)]);return out})()`);
  const top=width<=760?64:76;assert.deepEqual(hero,[['start',top,true],['middle',top,true],['end',top,true],[false,0]],name+' '+JSON.stringify(hero));
  await evaluate(`document.querySelector('#sunthiz-products .product-open').click()`);assert.deepEqual(await evaluate(`[...document.querySelectorAll('#sunthiz-products .product-title')].map(t=>t.textContent.replace(/\\s/g,' '))`),['Bolsa PraiaR$ 110,00','Bolsa MarR$ 90,00','Bolsa Ano NovoR$ 110,00','Bolsa RáfiaR$ 90,00','Mini BagR$ 90,00','HeadpieceR$ 45,00']);await evaluate(`document.querySelector('dialog').close()`);
  assert.equal(await evaluate(`document.querySelector('[data-filter="bolsas"]').click();document.getElementById('see-all').click();document.querySelectorAll('#products .product').length+' '+document.getElementById('see-all').hidden`),'32 true');
  results.push({name,layout,categoryCounts,checkedProductLinks:32,necklaceMaterials:3,order:'Notebook e materiais codificados corretamente',escape:true});
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(1200);
 const reduced=await evaluate(`({reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,visible:[...document.querySelectorAll('.hero-line,.reveal')].every(e=>getComputedStyle(e).opacity==='1'),unlocked:!thizIntro.active&&!document.querySelector('main').inert})`);assert(reduced.reduce&&reduced.visible&&reduced.unlocked);results.push({reduced});
 // O HTML de quem está sem JavaScript precisa dizer o mesmo que conteudo.js.
 assert.deepEqual(await evaluate(`(async()=>{const raw=new DOMParser().parseFromString(await (await fetch('/')).text(),'text/html');const clean=n=>{n=n.cloneNode(true);n.querySelectorAll('br,.hero-line').forEach(b=>b.after(' '));return n.textContent.replace(/\\s+/g,' ').trim()};return [...document.querySelectorAll('[data-t],[data-novidade],.collection,.faqs details')].map((n,i)=>[clean(n),clean([...raw.querySelectorAll('[data-t],[data-novidade],.collection,.faqs details')][i])]).filter(([a,b])=>a!==b)})()`),[]);
 // Conteúdo novo entra sem recarregar, e texto com código continua sendo só texto.
 assert.deepEqual(await evaluate(`(()=>{const c=structuredClone(conteudoThiz);c.pecas[0].nome='<img src=x onerror=window.invadiu=1>';c.textos['inicio.titulo']='Um\\n*dois* <b>x</b>';c.colecoes[0].nome='Verão';c.contato.whatsapp='5511999999999';applyContent(c);return [document.querySelector('#sunthiz-products .product-open').textContent===c.pecas[0].nome,document.querySelectorAll('#hero-title .hero-line').length,document.querySelector('#hero-title em').textContent,!!document.querySelector('#hero-title b'),document.querySelector('[data-filter=sunthiz]').textContent,document.querySelector('#sunthiz-products .product-category').textContent,document.querySelector('.whatsapp').href.includes('5511999999999'),window.invadiu===undefined]})()`),[true,2,'dois',false,'Verão','Coleção Verão',true,true]);
 // Promoção, situação, várias fotos, peça oculta e coleção agendada.
 assert.deepEqual(await evaluate(`(()=>{const c=structuredClone(conteudoThiz),[a,b,d,e]=c.pecas;a.opcoes[0].promo=95;a.situacao='esgotada';a.fotos.push({foto:'assets/MAHLDg4_k0k.webp',posicao:'50% 20%'});b.situacao='oculta';delete d.opcoes[0].preco;
  const future=new Date(Date.now()+864e5).toISOString();c.colecoes.push({id:'nova',nome:'Nova',destaque:true,lancamento:future,titulo:'Em breve'});c.pecas.push({...structuredClone(e),id:'surpresa',nome:'Surpresa',colecao:'nova'});
  const t=s=>document.querySelector(s)?.textContent.replace(/\\s/g,' '),out=[];applyContent(c);render('todas');
  out.push(t('#sunthiz-products .product-title p'),t('#sunthiz-products .product-status'),document.querySelectorAll('#sunthiz-products .product').length,document.querySelectorAll('#products .product').length,!!document.querySelector('[data-filter=nova]'),t('[data-peca=sun-ano-novo] .product-title p'));
  document.querySelector('#sunthiz-products .product-open').click();document.querySelectorAll('.dialog-thumbs button')[1].click();
  out.push(document.getElementById('dialog-image').getAttribute('src'),decodeURIComponent(document.getElementById('dialog-order').href).includes('esgotada'));document.querySelector('dialog').close();
  applyContent(c,true);out.push(t('#sunthiz-pecas-title'),!!document.querySelector('[data-filter=nova]'));return out})()`),['Antes: R$ 110,00R$ 95,00','Esgotada',5,31,false,'','assets/MAHLDg4_k0k.webp',true,'Em breve',true]);
 await send('Emulation.setEmulatedMedia',{features:[]});
 await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(250);
 assert(await evaluate(`thizIntro.active`));
 await evaluate(`document.querySelector('.intro-skip').focus();document.querySelector('.intro-skip').click()`);
 assert(await evaluate(`!thizIntro.active&&!document.querySelector('main').inert&&document.activeElement.id==='sunthiz-title'`),'Pular deve liberar a página e mover o foco');
 // Clique dado antes de a página terminar de carregar também vale.
 const early=await send('Page.addScriptToEvaluateOnNewDocument',{source:`new MutationObserver((_,o)=>{const b=document.querySelector('.intro-skip');if(b){o.disconnect();window.earlyState=document.readyState;b.click();window.earlyDone=!thizIntro.active;}}).observe(document,{childList:true,subtree:true})`});
 await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(900);
 assert.deepEqual(await evaluate(`[earlyState,earlyDone,document.querySelector('main').inert]`),['loading',true,false],'Pular deve funcionar durante o carregamento');
 await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:early.identifier});
 await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(250);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await delay(200);
 assert(await evaluate(`!thizIntro.active&&!document.querySelector('main').inert`),'Alterar a preferência durante a abertura deve liberar o conteúdo');
 await send('Emulation.setEmulatedMedia',{features:[]});
 await block('*motion.js');
 await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(7000);
 assert(await evaluate(`!thizIntro.active&&!document.querySelector('main').inert&&getComputedStyle(document.querySelector('.site-intro')).display==='none'`),'Falha no módulo de animação deve liberar o site pelo limite de espera');
 await block('*gsap.min.js','*ScrollTrigger.min.js');
 await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(800);
 assert(await evaluate(`!thizIntro.active&&!document.querySelector('main').inert&&document.querySelectorAll('#products .product').length===4&&document.querySelectorAll('#sunthiz-products .product').length===6`),'Catálogo deve funcionar sem GSAP');
 await block();await send('Emulation.setScriptExecutionDisabled',{value:true});
 await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(800);
 assert(await evaluate(`getComputedStyle(document.querySelector('.site-intro')).display==='none'&&!document.querySelector('main').inert&&getComputedStyle(document.querySelector('.hero-line')).opacity==='1'`),'Conteúdo principal deve estar visível sem JavaScript');
 await send('Emulation.setScriptExecutionDisabled',{value:false});
 results.push({opening:{complete:true,skip:true,preferenceChange:true,timeoutFallback:true,withoutGSAP:true,withoutJavaScript:true},pointer:{tilt:true,reset:true,filteredCards:true}});
 assert.equal(errors.length,0,errors.join('\n'));
 await writeFile(path.join(out,'resultado.json'),JSON.stringify({passed:true,results,errors},null,2));console.log(JSON.stringify({passed:true,viewports:4,reducedMotion:true,consoleErrors:errors.length}));
 await Promise.race([send('Browser.close').catch(()=>{}),delay(1000)]);
}finally{socket?.close();browser.kill();web.close();}
