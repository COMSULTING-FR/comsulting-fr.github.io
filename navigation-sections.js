(() => {
 const nav=document.querySelector('.sidebar nav[aria-label="Navigation principale"]');
 const group=nav.querySelector('.cs-work-nav'),toggle=group.querySelector('button'),submenu=group.querySelector('.cs-work-submenu');
 const sublinks=[...submenu.querySelectorAll('a')];
 const topLinks=[...nav.querySelectorAll(':scope > a')];
 const sections=sublinks.map(link=>document.querySelector(link.hash));
 let wasInWork=false,frame=0;
 function setOpen(open){group.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));submenu.inert=!open;}
 toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
 function setActive(link,active){link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
 function render(){
  frame=0;
  const probe=Math.min(innerHeight*.3,220);
  const inWork=sections[0].getBoundingClientRect().top<=probe&&document.querySelector('#expertises').getBoundingClientRect().top>probe;
  if(inWork!==wasInWork){setOpen(inWork);wasInWork=inWork;}
  let current=0;
  sections.forEach((section,index)=>{if(section.getBoundingClientRect().top<=probe)current=index;});
  sublinks.forEach((link,index)=>setActive(link,inWork&&index===current));
  toggle.classList.toggle('active',inWork);
  let selected=topLinks[0];
  topLinks.forEach(link=>{if(document.querySelector(link.hash).getBoundingClientRect().top<=probe)selected=link;});
  topLinks.forEach(link=>setActive(link,!inWork&&link===selected));
 }
 function requestRender(){if(!frame)frame=requestAnimationFrame(render);}
 addEventListener('scroll',requestRender,{passive:true});
 addEventListener('resize',requestRender,{passive:true});
 addEventListener('load',requestRender);
 addEventListener('pageshow',requestRender);
 document.fonts.ready.then(requestRender);
 render();
})();
