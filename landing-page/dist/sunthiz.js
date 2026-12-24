/* Hero SunThiz: sequência de frames em canvas, presa à rolagem. */
(() => {
 'use strict';
 const FRAMES=60,PATH='assets/sunthiz/';
 // Cada formato de tela tem frames próprios, para o nome nunca sair cortado.
 const wide=matchMedia('(min-aspect-ratio: 16/10)'),tall=matchMedia('(max-aspect-ratio: 1/1)'),still=matchMedia('(prefers-reduced-motion: reduce)');
 const isStill=()=>still.matches||location.search==='?previa';
 const hero=document.querySelector('.sunthiz'),stage=hero.querySelector('.sunthiz-stage'),canvas=hero.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 const sets={};
 let set,current=0,target=0,raf=0,last=0,resolveReady;
 // A abertura do site espera o primeiro frame (motion.js).
 window.sunthizReady=new Promise(resolve=>{resolveReady=resolve;});
 const formatName=()=>tall.matches?'tall':wide.matches?'wide':'std';

 // Primeiro e último, depois 1 a cada 8, 4, 2...: a rolagem já funciona com poucos frames.
 function loadOrder(){
  const order=new Set([0,FRAMES-1]);
  for(const step of [8,4,2,1])for(let i=0;i<FRAMES;i+=step)order.add(i);
  return [...order];
 }
 function preload(name){
  const s=sets[name]||={name,images:[],queue:loadOrder(),done:0,active:0};
  const limit=isStill()?0:6;
  const start=i=>{
   const img=new Image();
   s.active++;
   const finish=ok=>{
    s.active--;s.done++;
    if(ok)s.images[i]=img;
    resolveReady();
    if(s===set){showLoading();requestDraw();next();}
   };
   img.onload=()=>img.decode().then(()=>finish(true),()=>finish(true));
   img.onerror=()=>finish(false);
   img.src=`${PATH}${name}/${String(i+1).padStart(3,'0')}.webp`;
  };
  const next=()=>{while(s.active<limit&&s.queue.length)start(s.queue.shift());};
  if(isStill()&&s.queue.includes(FRAMES-1)){s.queue.splice(s.queue.indexOf(FRAMES-1),1);start(FRAMES-1);}
  next();
  return s;
 }
 function showLoading(){
  hero.style.setProperty('--loaded',set.done/FRAMES);
  hero.classList.toggle('is-loaded',set.done>=FRAMES||isStill());
 }
 // Frame carregado mais próximo do pedido.
 function nearest(i){
  for(let d=0;d<FRAMES;d++){
   if(set.images[i-d])return set.images[i-d];
   if(set.images[i+d])return set.images[i+d];
  }
 }
 // Preenche a tela sem distorcer; o corte vertical poupa o topo, onde fica o nome.
 function drawCover(img,alpha){
  const scale=Math.max(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  ctx.globalAlpha=alpha;
  ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)*.3,w,h);
 }
 function draw(){
  const i=Math.floor(current),blend=current-i,a=nearest(i);
  if(!a)return;
  drawCover(a,1);
  const b=blend>.01&&nearest(Math.min(i+1,FRAMES-1));
  if(b&&b!==a)drawCover(b,blend);
  const p=current/(FRAMES-1);
  hero.dataset.phase=p<.1?'start':p>.9?'end':'middle';
 }
 function tick(now){
  const dt=Math.min(now-last,50);last=now;
  current+=(target-current)*(1-Math.exp(-dt/90));
  if(Math.abs(target-current)<.01)current=target;
  draw();
  raf=current===target?0:requestAnimationFrame(tick);
 }
 function requestDraw(){if(raf)return;last=performance.now();raf=requestAnimationFrame(tick);}
 function onScroll(){
  const distance=hero.offsetHeight-stage.offsetHeight,top=parseFloat(getComputedStyle(stage).top)||0;
  const p=isStill()||distance<=0?1:(top-hero.getBoundingClientRect().top)/distance;
  // Alvo sempre inteiro: a mistura só aparece em movimento, nunca com a página parada.
  const t=Math.round(Math.min(1,Math.max(0,p))*(FRAMES-1));
  if(t===target)return;
  target=t;requestDraw();
 }
 function layout(){
  const ratio=Math.min(devicePixelRatio||1,2),w=Math.round(stage.clientWidth*ratio),h=Math.round(stage.clientHeight*ratio);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.imageSmoothingQuality='high';
  set=preload(formatName());
  showLoading();onScroll();
  if(isStill())current=target;
  draw();requestDraw(); // mudar o tamanho limpa o canvas
 }
 addEventListener('scroll',onScroll,{passive:true});
 new ResizeObserver(layout).observe(stage);
 still.addEventListener('change',layout);
 layout();
 current=target;
})();
