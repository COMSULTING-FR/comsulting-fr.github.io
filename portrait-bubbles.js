(() => {
 const module=document.querySelector('.cs-portrait-bubbles');
 // Remove the hidden attribute from the module markup to restore the bubbles.
 if(!module||module.hidden)return;
 const portrait=module.parentElement.querySelector('.hero-real-photo');
 const hero=module.closest('.hero');
 const bubbles=[...module.querySelectorAll('.cs-portrait-bubble')];
 const profession=module.querySelector('.cs-portrait-bubble__profession');
 const interests=module.querySelector('.cs-portrait-bubble__interests');
 const phrases=['J’aime créer des choses','J’aime les plantes','J’aime le design','J’aime les fast-foods','J’aime les films d’horreur'];
 const rotations=[{element:profession,values:['graphiste','webdesigner','vidéaste','photographe'],period:1200,index:0,timer:0},{element:interests,values:phrases,period:1500,index:0,timer:0}];
 const sizes=new Map();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let inView=true,frame=0;
 // Conservative bounds of the opaque portrait, normalized to the original PNG.
 // They keep all bubble layers outside the face and body at every viewport.
 const silhouette=[[.443,0,.646,.16],[.322,.16,.824,.3],[.302,.3,.824,.46],[.348,.46,.781,.62],[.339,.62,.740,.8],[.180,.8,.737,1]];
 const rect=r=>({x:r.x,y:r.y,w:r.width,h:r.height});
 const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 function place(){
  frame=0;
  // Reserve the largest text envelope so the floating bubbles never jump or collide.
  bubbles.forEach((bubble,index)=>{
   const body=bubble.querySelector('.cs-portrait-bubble__body');
   const rotation=rotations.find(r=>bubble.contains(r.element));
   const cap=innerWidth<=360?[92,96,96,90][index]:innerWidth<=600?[106,114,114,102][index]:250;
   const clone=body.cloneNode(true);Object.assign(clone.style,{position:'absolute',visibility:'hidden',width:'max-content',maxWidth:cap+'px',height:'auto',transition:'none'});module.append(clone);
   const variants=rotation?rotation.values:[null],dimensions=[];
   variants.forEach(value=>{if(rotation)clone.querySelector(rotation.element===profession?'.cs-portrait-bubble__profession':'.cs-portrait-bubble__interests').textContent=value;const r=clone.getBoundingClientRect();dimensions.push({width:Math.ceil(r.width),height:Math.ceil(r.height)});});
   clone.remove();sizes.set(body,dimensions);
   bubble.style.width=Math.max(...dimensions.map(d=>d.width))+'px';bubble.style.height=Math.max(...dimensions.map(d=>d.height))+'px';
   const size=dimensions[rotation?rotation.index:0];body.style.width=size.width+'px';body.style.height=size.height+'px';
  });
  const base=module.getBoundingClientRect(),image=portrait.getBoundingClientRect(),area=hero.getBoundingClientRect();
  const scale=Math.min(image.width/(portrait.naturalWidth||942),image.height/(portrait.naturalHeight||1670));
  const iw=(portrait.naturalWidth||942)*scale,ih=(portrait.naturalHeight||1670)*scale;
  const ix=image.x+(image.width-iw)/2,iy=image.bottom-ih;
  const protectedRects=silhouette.map(([l,t,r,b])=>({x:ix+iw*l-5,y:iy+ih*t-5,w:iw*(r-l)+10,h:ih*(b-t)+10}));
  const walker=document.createTreeWalker(hero.querySelector('.hero-copy'),NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   if(!walker.currentNode.textContent.trim())continue;
   const range=document.createRange();range.selectNodeContents(walker.currentNode);
   for(const r of range.getClientRects())protectedRects.push(rect(r));
  }
  hero.querySelectorAll('.hero-copy a').forEach(a=>protectedRects.push(rect(a.getBoundingClientRect())));
  const mobile=innerWidth<=600;
  const minX=mobile?area.left+8:Math.max(area.left+12,base.left-250),maxX=area.right-(mobile?8:12);
  const minY=Math.max(base.top+6,area.top+12),maxY=Math.min(base.bottom,area.bottom)-12;
  const head=protectedRects[0],body=protectedRects[2],legs=protectedRects[4];
  bubbles.forEach((bubble,index)=>{
   const w=bubble.offsetWidth,h=bubble.offsetHeight;
   const targets=[{x:head.x-w-18,y:head.y+head.h*.2},{x:head.x+head.w+16,y:head.y+head.h*.55},{x:body.x-w-18,y:body.y+body.h*.55},{x:legs.x+legs.w+16,y:legs.y+legs.h*.55}];
   const target=targets[index];let best=null,bestScore=Infinity;
   const paddingX=mobile?3:8;
   for(let y=minY+8;y<=maxY-h-8;y+=6){
    for(let x=minX+(mobile?4:8);x<=maxX-w-(mobile?4:8);x+=6){
     const padded={x:x-paddingX,y:y-14,w:w+paddingX*2,h:h+28};
     if(protectedRects.some(r=>intersects(padded,r)))continue;
     const score=(x-target.x)**2+(y-target.y)**2;
     if(score<bestScore){best={x,y};bestScore=score;}
    }
   }
   if(!best)return;
   bubble.style.left=`${best.x-base.x}px`;bubble.style.top=`${best.y-base.y}px`;
   protectedRects.push({x:best.x-paddingX,y:best.y-14,w:w+paddingX*2,h:h+28});
  });
  module.classList.add('cs-portrait-bubbles--ready');
 }
 function requestPlace(){if(!frame)frame=requestAnimationFrame(place);}
 function configure(){
  const paused=document.hidden||!inView;
  module.classList.toggle('cs-portrait-bubbles--paused',paused);
  rotations.forEach(rotation=>{
   clearInterval(rotation.timer);rotation.element.getAnimations().forEach(a=>a.cancel());
   if(reduce.matches){rotation.index=0;rotation.element.textContent=rotation.values[0];requestPlace();return;}
   if(paused)return;
   rotation.timer=setInterval(async()=>{
    const element=rotation.element;
    const exit=element.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-4px)'}],{duration:120,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'});
    try{await exit.finished;}catch{return;}
    rotation.index=(rotation.index+1)%rotation.values.length;element.textContent=rotation.values[rotation.index];
    const body=element.closest('.cs-portrait-bubble__body'),size=sizes.get(body)?.[rotation.index];
    if(size){body.style.width=`${size.width}px`;body.style.height=`${size.height}px`;}
    exit.cancel();element.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'cubic-bezier(.23,1,.32,1)'});
   },rotation.period);
  });
 }
 new ResizeObserver(requestPlace).observe(module.parentElement);
 portrait.addEventListener('load',requestPlace);
 document.fonts.ready.then(requestPlace);
 document.addEventListener('visibilitychange',configure);
 reduce.addEventListener('change',configure);
 new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;configure();},{threshold:.05}).observe(hero);
 requestPlace();configure();
})();
