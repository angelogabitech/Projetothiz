/* Kept independent of GSAP: the page must always become available. */
(() => {
 'use strict';
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // O painel abre o site em /?previa: sem abertura e sem animações.
 const preview=location.search==='?previa';root.classList.toggle('previa',preview);
 let active=!preview&&!reduced.matches&&!location.hash, resolveReady, timer;
 const ready=new Promise(resolve=>{resolveReady=resolve;});
 const locked=new Map();
 const progress=value=>{
  const amount=Math.round(Math.max(0,Math.min(100,value)));
  const meter=document.querySelector('.intro-meter');
  if(!meter)return;
  meter.setAttribute('aria-valuenow',amount);
  meter.firstElementChild.style.transform=`scaleX(${amount/100})`;
  document.querySelector('.intro-percent').textContent=amount+'%';
 };
 const finish=()=>{
  if(!active)return;
  active=false;clearTimeout(timer);
  const hadFocus=document.querySelector('.site-intro')?.contains(document.activeElement);
  progress(100);root.classList.remove('is-loading');
  for(const [element,wasInert] of locked)element.inert=wasInert;
  locked.clear();
  if(hadFocus){
   const heading=document.getElementById('sunthiz-title');
   heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});
  }
  resolveReady();
 };
 window.thizIntro={ready,finish,progress,get active(){return active;}};
 if(active){root.classList.add('is-loading');timer=setTimeout(finish,6500);}else resolveReady();
 // No documento, para o botão já funcionar antes de a página terminar de carregar.
 document.addEventListener('click',event=>{if(event.target.closest('.intro-skip'))finish();});
 document.addEventListener('DOMContentLoaded',()=>{
  if(!active)return;
  for(const element of document.body.children){
   if(element.matches('script,.site-intro'))continue;
   locked.set(element,element.inert);element.inert=true;
  }
  progress(8);
 },{once:true});
 reduced.addEventListener('change',event=>{if(event.matches)finish();});
 window.addEventListener('pagehide',finish,{once:true});
})();
