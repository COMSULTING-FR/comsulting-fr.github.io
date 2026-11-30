// Mobile accordion; desktop keeps its existing CSS hover/focus behavior.
(() => {
 const gallery=document.querySelector('#photos .culinary-accordion');
 if(!gallery)return;
 const photos=[...gallery.querySelectorAll('.culinary-photo')];
 const mobile=matchMedia('(max-width:600px)');
 let selected=-1,opened=false,gesture=null,suppressClick=false;
 function select(index){
  selected=index;
  photos.forEach((photo,i)=>{
   photo.classList.toggle('is-selected',mobile.matches&&i===index);
   if(mobile.matches)photo.setAttribute('aria-pressed',String(i===index));
  });
 }
 function configure(){
  photos.forEach(photo=>{
   if(mobile.matches){photo.setAttribute('role','button');photo.setAttribute('aria-pressed','false');}
   else {photo.removeAttribute('role');photo.removeAttribute('aria-pressed');}
  });
  select(-1);
  observer.unobserve(gallery);
  if(!opened&&mobile.matches)observer.observe(gallery);
 }
 const observer=new IntersectionObserver(entries=>{
  if(!opened&&mobile.matches&&entries.some(entry=>entry.isIntersecting)){
   opened=true;select(0);observer.disconnect();
  }
 },{threshold:.2});
 gallery.addEventListener('pointerdown',event=>{
  if(!mobile.matches||!event.isPrimary)return;
  suppressClick=false;
  gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
 });
 gallery.addEventListener('pointermove',event=>{
  if(gesture?.id===event.pointerId&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>12)suppressClick=true;
 });
 gallery.addEventListener('pointerup',event=>{
  if(!gesture||gesture.id!==event.pointerId)return;
  const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
  gesture=null;
  if(Math.hypot(dx,dy)>12)suppressClick=true;
  if(mobile.matches&&Math.abs(dx)>=35&&Math.abs(dx)>Math.abs(dy)*1.3){
   opened=true;observer.disconnect();
   const origin=selected<0?Math.max(0,photos.indexOf(event.target.closest('.culinary-photo'))):selected;
   select((origin+(dx<0?1:-1)+photos.length)%photos.length);
  }
 });
 gallery.addEventListener('pointercancel',()=>{gesture=null;suppressClick=true;});
 gallery.addEventListener('click',event=>{
  if(!mobile.matches||suppressClick&&event.detail!==0)return;
  const index=photos.indexOf(event.target.closest('.culinary-photo'));
  if(index<0)return;
  opened=true;observer.disconnect();select(selected===index?-1:index);
 });
 gallery.addEventListener('keydown',event=>{
  if(!mobile.matches)return;
  const index=photos.indexOf(event.target.closest('.culinary-photo'));
  if(index<0)return;
  if(event.key==='Enter'||event.key===' '){event.preventDefault();opened=true;observer.disconnect();select(selected===index?-1:index);}
  else if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
   event.preventDefault();opened=true;observer.disconnect();
   const next=(index+(event.key==='ArrowRight'?1:-1)+photos.length)%photos.length;
   select(next);photos[next].focus({preventScroll:true});
  }
 });
 mobile.addEventListener('change',configure);
 configure();
})();
