(() => {
 'use strict';
 const opening=window.thizIntro;
 if(!window.gsap||!window.ScrollTrigger){opening?.finish();return;}
 gsap.registerPlugin(ScrollTrigger);
 const mm=gsap.matchMedia();
 const ready=opening?.ready||Promise.resolve();

 if(opening?.active){
  const state={value:8};
  const timelines=[];
  const update=()=>opening.progress(state.value);
  const pending=gsap.to(state,{value:82,duration:2.1,ease:'power1.out',onUpdate:update});
  timelines.push(pending);
  gsap.set('.intro-signature,.intro-message',{opacity:0,y:8});
  // Draw the original Mistrully lettering; do not replace the brand with a new font.
  const lettering=document.fonts.load('150px Mistrully').catch(()=>{}).then(()=>new Promise(resolve=>{
   if(!opening.active){resolve();return;}
   const trace=gsap.timeline({onComplete:resolve});timelines.push(trace);
   trace.set('.intro-outline',{opacity:1})
    .fromTo('.intro-outline',{strokeDashoffset:900},{strokeDashoffset:0,duration:1.65,ease:'power1.inOut'})
    .to('.intro-fill',{opacity:1,duration:.45},1.2)
    .to('.intro-outline',{opacity:0,duration:.35},1.5)
    .to('.intro-signature,.intro-message',{opacity:1,y:0,duration:.45,stagger:.1},1.2);
  }));
  const hero=document.querySelector('.hero-photo>img');
  const resources=Promise.allSettled([document.fonts.ready,hero?.decode()]);
  Promise.all([lettering,resources]).then(()=>{
   if(!opening.active)return;
   pending.kill();
   const exit=gsap.timeline({onComplete:opening.finish});timelines.push(exit);
   exit.to(state,{value:100,duration:.3,onUpdate:update,ease:'power1.out'})
    .to('.intro-center',{y:-18,opacity:0,duration:.35,ease:'power2.in'},'+=.12')
    .to('.site-intro',{opacity:0,duration:.4,ease:'power2.inOut'},'<.08');
  });
  ready.then(()=>{timelines.forEach(t=>t.kill());gsap.set('.site-intro,.intro-center',{clearProps:'all'});});
 }

 mm.add('(prefers-reduced-motion: no-preference)',context=>{
  let disposed=false;
  ready.then(()=>{
   if(disposed)return;
   context.add(()=>{
    gsap.timeline({defaults:{duration:.85,ease:'power3.out',clearProps:'transform,opacity'}})
     .from('.header .brand,.desktop-nav,.header>.nav-cta,.mobile-menu',{y:-12,opacity:0,stagger:.07},0)
     .from('.hero-line',{y:42,opacity:0,stagger:.14},.1)
     .from('.hero .intro',{y:18,opacity:0,stagger:.075},.25)
     .from('.hero-photo',{y:36,scale:.97,opacity:0,duration:1.1},.2)
     .from('.seal',{scale:.7,rotation:-8,opacity:0,duration:.8},.65)
     .from('.hero-star,.art-caption',{opacity:0,duration:.65},.8);
    // Stagger each row together; independent story blocks retain their own trigger.
    document.querySelectorAll('.collection-grid,.steps').forEach(group=>{
     gsap.from(group.querySelectorAll('.reveal'),{y:36,opacity:0,duration:.8,stagger:.12,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:group,start:'top 88%',once:true}});
    });
    document.querySelectorAll('.reveal').forEach(element=>{
     if(element.closest('.collection-grid,.steps'))return;
     gsap.from(element,{y:32,opacity:0,duration:.85,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:element,start:'top 91%',once:true}});
    });
    gsap.from('.faqs details',{y:18,opacity:0,stagger:.08,duration:.6,clearProps:'transform,opacity',scrollTrigger:{trigger:'.faqs',start:'top 90%',once:true}});
    gsap.from('.manifesto-band p',{y:15,opacity:0,duration:.75,clearProps:'transform,opacity',scrollTrigger:{trigger:'.manifesto-band',start:'top 95%',once:true}});
    gsap.to('.hero-star',{rotation:65,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
    // A small scroll-linked movement adds depth without changing document flow.
    gsap.fromTo('.story-photo>img',{yPercent:-3,scale:1.08},{yPercent:3,scale:1.08,ease:'none',scrollTrigger:{trigger:'.story-image',start:'top bottom',end:'bottom top',scrub:1}});
    ScrollTrigger.refresh();
   });
  });
  return()=>{disposed=true;};
 });

 mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',()=>{
  const removers=[];
  const on=(element,event,handler)=>{element.addEventListener(event,handler);removers.push(()=>element.removeEventListener(event,handler));};
  const art=document.querySelector('.hero-art');
  const tiltX=gsap.quickTo(art,'rotationX',{duration:.7,ease:'power3.out'});
  const tiltY=gsap.quickTo(art,'rotationY',{duration:.7,ease:'power3.out'});
  gsap.set(art,{transformPerspective:1000});
  on(art,'pointermove',event=>{
   if(event.pointerType!=='mouse')return;
   const rect=art.getBoundingClientRect();
   tiltX((.5-(event.clientY-rect.top)/rect.height)*5);
   tiltY(((event.clientX-rect.left)/rect.width-.5)*7);
  });
  on(art,'pointerleave',()=>{tiltX(0);tiltY(0);});
  on(art,'focusin',()=>{tiltX(0);tiltY(0);});
  document.querySelectorAll('.hero-actions .button,.nav-cta,.contact-copy .button').forEach(button=>{
   const x=gsap.quickTo(button,'x',{duration:.4,ease:'power3.out'});
   const y=gsap.quickTo(button,'y',{duration:.4,ease:'power3.out'});
   on(button,'pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    const rect=button.getBoundingClientRect();
    x(((event.clientX-rect.left)/rect.width-.5)*10);
    y(((event.clientY-rect.top)/rect.height-.5)*8);
   });
   const reset=()=>{x(0);y(0);};on(button,'pointerleave',reset);on(button,'focus',reset);
  });
  // Delegation also covers products created after a category filter changes.
  const targets='.collection,.product-image';
  const tweens=new Set();
  const animate=(target,vars)=>{
   let tween;
   const done=()=>tweens.delete(tween);
   tween=gsap.to(target,{...vars,duration:.45,ease:'power3.out',overwrite:'auto',onComplete:done,onInterrupt:done});
   tweens.add(tween);
  };
  const hover=enter=>event=>{
   if(event.type.startsWith('pointer')&&event.pointerType!=='mouse')return;
   const card=event.target.closest(targets);
   if(!card||card.contains(event.relatedTarget))return;
   const image=card.querySelector('.collection-image>img')||card.querySelector('img');
   const arrow=card.querySelector('.collection-title>span,.product-plus');
   if(image)animate(image,{scale:enter?1.045:1});
   if(arrow)animate(arrow,{rotation:enter?45:0});
  };
  on(document,'pointerover',hover(true));on(document,'pointerout',hover(false));
  on(document,'focusin',hover(true));on(document,'focusout',hover(false));
  return()=>{
   removers.forEach(remove=>remove());tweens.forEach(t=>t.kill());
   gsap.set('.collection-image>img,.product-image img,.collection-title>span,.product-plus',{clearProps:'transform'});
  };
 });
 document.fonts.ready.then(()=>ScrollTrigger.refresh());
 window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
 window.addEventListener('pagehide',()=>mm.revert(),{once:true});
})();
