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
 for(const [name,width,height,mobile] of [['desktop',1440,1000,false],['mobile',390,844,true],['small',320,800,true],['tablet',768,1024,false]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await send('Page.navigate',{url:'http://127.0.0.1:4189/'});
  await delay(400);await evaluate(`(async()=>{for(let i=0;i<100;i++){if(document.readyState==='complete'&&document.getElementById('products')?.children.length&&window.ScrollTrigger){await document.fonts.ready;return true;}await new Promise(r=>setTimeout(r,100));}throw Error('Carregamento incompleto')})()`);await delay(1300);
  const layout=await evaluate(`({width:innerWidth,scroll:document.documentElement.scrollWidth,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),gsap:!!window.gsap,fonts:document.fonts.check('20px Arsenica')})`);
  assert(layout.scroll<=width+1,`${name}: overflow ${layout.scroll} > ${width}`);assert.equal(layout.broken.length,0,JSON.stringify(layout.broken));assert(layout.gsap&&layout.fonts);
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));
  if(name==='desktop'){
   await evaluate(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,130));}await new Promise(r=>setTimeout(r,800));window.scrollTo({top:0,behavior:'instant'});})()`);
   const full=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1440,height:await evaluate('document.documentElement.scrollHeight'),scale:1}});await writeFile(path.join(out,'pagina-completa.png'),Buffer.from(full.data,'base64'));
   const missing=await evaluate(`[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)`);assert.equal(missing.length,0,JSON.stringify(missing));
  }
  await evaluate(`document.querySelector('[data-filter="work"]').click();document.querySelector('.product-image').click();`);
  assert.equal(await evaluate(`document.querySelector('dialog').open`),true);
  await evaluate(`const sel=document.getElementById('variant');sel.selectedIndex=2;sel.dispatchEvent(new Event('change'));const input=document.getElementById('preferred-color');input.value='vinho & cru';input.dispatchEvent(new Event('input'));`);
  const order=await evaluate(`({price:document.getElementById('dialog-price').textContent,href:document.getElementById('dialog-order').href})`);
  assert.match(order.price,/120/);assert.match(decodeURIComponent(order.href),/Notebook/);assert.match(decodeURIComponent(order.href),/vinho & cru/);assert.match(order.href,/wa\.me\/5581989292772/);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert.equal(await evaluate(`document.querySelector('dialog').open`),false);
  const categoryCounts={};
  for(const [category,count] of Object.entries({bolsas:7,acessorios:7,charms:5,work:7})){
   const current=await evaluate(`document.querySelector('[data-filter="${category}"]').click();document.querySelectorAll('#products .product').length`);
   assert.equal(current,count,category);categoryCounts[category]=current;
   const entries=await evaluate(`(async()=>{document.querySelectorAll('#products img').forEach(i=>i.loading='eager');await Promise.all([...document.querySelectorAll('#products img')].map(i=>i.decode()));return [...document.querySelectorAll('#products .product')].map(p=>({name:p.querySelector('h3').textContent,image:p.querySelector('img').naturalWidth}));})()`);
   assert.equal(new Set(entries.map(e=>e.name)).size,count);assert(entries.every(e=>e.image>0));
   assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),category+' overflow');
   const labels=await evaluate(`[...document.querySelectorAll('#products .product-image')].map(b=>b.getAttribute('aria-label'))`);
   for(const label of labels){
    const current=await evaluate(`document.querySelectorAll('#products .product-image')[[...document.querySelectorAll('#products .product-image')].findIndex(b=>b.getAttribute('aria-label')===${JSON.stringify(label)})].click();({title:document.getElementById('dialog-title').textContent,href:document.getElementById('dialog-order').href})`);
    assert(decodeURIComponent(current.href).includes(current.title));await evaluate(`document.querySelector('dialog').close()`);
   }
  }
  await evaluate(`document.querySelector('[data-filter="acessorios"]').click();[...document.querySelectorAll('.product-image')].find(b=>b.getAttribute('aria-label').includes('Colar Gravatinha')).click()`);
  assert.equal(await evaluate(`document.querySelector('label[for="variant"]').textContent`),'Material');
  for(const [index,material] of ['Corino','Miçanga','Crochê'].entries()){
   const order=await evaluate(`document.getElementById('variant').selectedIndex=${index};document.getElementById('variant').dispatchEvent(new Event('change'));({price:document.getElementById('dialog-price').textContent,href:document.getElementById('dialog-order').href})`);
   assert.match(order.price,/25/);assert(decodeURIComponent(order.href).includes('material '+material));assert(!decodeURIComponent(order.href).includes('tamanho '+material));
  }
  await evaluate(`document.querySelector('dialog').close()`);
  results.push({name,layout,categoryCounts,checkedProductLinks:26,necklaceMaterials:3,order:'Notebook e materiais codificados corretamente',escape:true});
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await send('Page.navigate',{url:'http://127.0.0.1:4189/'});await delay(1200);
 const reduced=await evaluate(`({reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,visible:[...document.querySelectorAll('.hero-line')].every(e=>getComputedStyle(e).opacity==='1')})`);assert(reduced.reduce&&reduced.visible);results.push({reduced});assert.equal(errors.length,0,errors.join('\n'));
 await writeFile(path.join(out,'resultado.json'),JSON.stringify({passed:true,results,errors},null,2));console.log(JSON.stringify({passed:true,viewports:4,reducedMotion:true,consoleErrors:errors.length}));
 await Promise.race([send('Browser.close').catch(()=>{}),delay(1000)]);
}finally{socket?.close();browser.kill();web.close();}
