/* V21: progressively enhanced, no wheel interception or animation dependency. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px)');
  const roomy = matchMedia('(min-width:1101px) and (min-height:650px) and (hover:hover) and (pointer:fine), (min-width:1000px) and (min-height:650px) and (orientation:landscape) and (hover:hover) and (pointer:fine)');
  const root = document.documentElement;
  const sidebar = document.querySelector('.sidebar');
  const toggle = document.getElementById('toggle');
  const main = document.querySelector('main');
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'sidebar-close'; close.textContent = '×'; close.setAttribute('aria-label','Fermer le menu');
  sidebar.prepend(close);
  function setMenu(open, restore = false) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    sidebar.inert = mobile.matches && !open;
    main.inert = mobile.matches && open;
    if (open) close.focus();
    else if (restore) toggle.focus();
  }
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  close.addEventListener('click', () => setMenu(false,true));
  document.getElementById('veil').addEventListener('click', () => setMenu(false,true));
  sidebar.addEventListener('click', event => { if(event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (!mobile.matches || !document.body.classList.contains('menu-open')) return;
    if(event.key === 'Escape') { event.preventDefault(); setMenu(false,true); }
    if(event.key === 'Tab') {
      const items = [...sidebar.querySelectorAll('button,a[href]')].filter(item=>!item.closest('[inert]') && item.getClientRects().length);
      const first = items[0], last = items.at(-1);
      if(event.shiftKey && document.activeElement === first) {event.preventDefault();last.focus();}
      else if(!event.shiftKey && document.activeElement === last) {event.preventDefault();first.focus();}
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  setMenu(false);

  function setupScrollGallery(gallery, ids) {
  const pin = gallery.querySelector('.showcase-pin');
  const track = gallery.querySelector('.showcase-track');
  const slides = [...track.children].filter(slide=>!slide.hidden);
  slides.forEach((slide,index)=>{
    slide.setAttribute('aria-label',`Projet ${index+1} sur ${slides.length}`);
    slide.querySelector('.slide-num').textContent=`${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
  });
  const prev = document.getElementById(ids[0]);
  const next = document.getElementById(ids[1]);
  const counter = document.getElementById(ids[2]);
  const bar = gallery.querySelector('.showcase-progress span');
  const clamp = value => Math.max(0,Math.min(1,value));
  let enhanced = false, frame = 0, active = -1;
  let geometry = {top:0,distance:1,width:0};

  function measure() {
    if(enhanced) gallery.style.height = `${innerHeight + (slides.length-1)*innerHeight*1.6}px`;
    else gallery.style.removeProperty('height');
    geometry = {top:gallery.getBoundingClientRect().top + scrollY,distance:Math.max(1,gallery.offsetHeight-pin.offsetHeight),width:pin.clientWidth};
  }
  function setActive(index) {
    if(index===active) return;
    const focused = slides.findIndex(slide=>slide.contains(document.activeElement));
    if(enhanced && focused>=0 && focused!==index) gallery.focus({preventScroll:true});
    active=index;
    slides.forEach((slide,i)=>{
      slide.classList.toggle('is-active',i===index);
      slide.inert = enhanced && i!==index;
      if(enhanced && i!==index) slide.setAttribute('aria-hidden','true');
      else slide.removeAttribute('aria-hidden');
    });
    counter.textContent = `${String(index+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    prev.disabled=index===0; next.disabled=index===slides.length-1;
  }
  function render() {
    frame=0;
    if(enhanced) {
      // Same resting/transition timeline as the reference, tied to native scroll.
      const progress=clamp((scrollY-geometry.top)/geometry.distance);
      const time=progress*(slides.length*2-1);
      const outgoing=Math.min(slides.length-1,Math.floor(time/2));
      const t=outgoing===slides.length-1?0:clamp(time-outgoing*2-1);
      const eased=t*t*(3-2*t);
      track.style.transform=`translate3d(${-(outgoing+eased)*geometry.width}px,0,0)`;
      if(bar) bar.style.transform=`scaleX(${progress})`;
      setActive(Math.min(slides.length-1,outgoing+(eased>=.5?1:0)));
    }

  }
  function requestRender(){if(!frame) frame=requestAnimationFrame(render);}
  function canEnhance(){
    return roomy.matches&&!reduced.matches&&getComputedStyle(pin).getPropertyValue('--compact-projects').trim()!=='1';
  }
  function configure(){
    enhanced=canEnhance();
    root.classList.toggle('scroll-projects',enhanced);
    track.style.removeProperty('transform');
    slides.forEach(slide=>{slide.inert=false;slide.removeAttribute('aria-hidden');});
    active=-1;measure();setActive(0);render();
  }
  function goTo(index){
    if(!enhanced) return;
    index=Math.max(0,Math.min(slides.length-1,index));
    const position=(index*2+.5)/(slides.length*2-1);
    scrollTo({top:geometry.top+position*geometry.distance,behavior:reduced.matches?'instant':'smooth'});
  }
  prev.addEventListener('click',()=>goTo(active-1));
  next.addEventListener('click',()=>goTo(active+1));
  gallery.addEventListener('keydown',event=>{
    if(enhanced && (event.key==='ArrowRight'||event.key==='ArrowLeft')){event.preventDefault();goTo(active+(event.key==='ArrowRight'?1:-1));}
  });
  window.addEventListener('scroll',requestRender,{passive:true});
  window.addEventListener('resize',()=>{measure();requestRender();},{passive:true});
  new ResizeObserver(()=>{
    if(enhanced!==canEnhance()) configure();
    else {measure();requestRender();}
  }).observe(gallery);
  roomy.addEventListener('change',configure);
  reduced.addEventListener('change',()=>{configure();configureReveals();});
  window.addEventListener('load',()=>{measure();requestRender();});
  window.addEventListener('pageshow',()=>{measure();requestRender();});
  document.fonts.ready.then(()=>{measure();requestRender();});
  configure();

  }
  setupScrollGallery(document.getElementById("selection"),["showcasePrev","showcaseNext","showcaseCounter"]);

  let observer;
  function configureReveals(){
    observer?.disconnect();
    root.classList.toggle('motion-ready',!reduced.matches && 'IntersectionObserver' in window);
    if(reduced.matches || !('IntersectionObserver' in window)) return;
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});
    document.querySelectorAll('.reveal:not(.visible)').forEach(element=>observer.observe(element));
  }
  configureReveals();

})();

// Dedicated HD loupe. Passive pointer/scroll listeners leave the gallery timeline intact.
document.querySelectorAll('.showcase-art.reliques,.showcase-art.gospel-danse,.showcase-art.moscou,.showcase-art.miga').forEach(poster => {
  const art=poster?.querySelector('img');
  if(!art) return;
  const mouse=matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)');
  const lens=document.createElement('div');
  lens.className='reliques-lens';lens.setAttribute('aria-hidden','true');poster.append(lens);
  const zoom=1.8, source=poster.classList.contains('reliques') ? '/media/v21/reliques-loupe-hd.jpg' : art.getAttribute('src');
  let ready=false, loading=false, inside=false, frame=0, point=null;
  function hide(){inside=false;poster.classList.remove('loupe-active');if(frame){cancelAnimationFrame(frame);frame=0;}}
  function render(){
    frame=0;
    if(!inside||!ready||!mouse.matches||!point) return;
    const r=poster.getBoundingClientRect(), iw=art.naturalWidth, ih=art.naturalHeight;
    if(!iw||!ih) return;
    const cover=poster.classList.contains('miga');
    const scale=cover?Math.max(r.width/iw,r.height/ih):Math.min(r.width/iw,r.height/ih), width=iw*scale,height=ih*scale;
    const offsetX=cover?(r.width-width)/2:0,offsetY=(r.height-height)/2;
    const x=point.x-r.left,y=point.y-r.top;
    if(x<offsetX||x>offsetX+width||y<offsetY||y>offsetY+height){poster.classList.remove('loupe-active');return;}
    const size=lens.offsetWidth;
    lens.style.transform=`translate3d(${x-size/2}px,${y-size/2}px,0)`;
    lens.style.backgroundSize=`${width*zoom}px ${height*zoom}px`;
    lens.style.backgroundPosition=`${size/2-(x-offsetX)*zoom}px ${size/2-(y-offsetY)*zoom}px`;
    poster.classList.add('loupe-active');
  }
  function requestRender(){if(!frame)frame=requestAnimationFrame(render);}
  function load(){
    if(loading||ready)return;loading=true;
    const hd=new Image();hd.decoding='async';
    hd.onload=async()=>{try{await hd.decode();}catch{}lens.style.backgroundImage=`url("${source}")`;ready=true;requestRender();};
    hd.onerror=()=>{lens.style.backgroundImage=`url("${art.currentSrc||art.src}")`;ready=true;requestRender();};
    hd.src=source;
  }
  function move(event){
    if(!mouse.matches||event.pointerType!=='mouse'){hide();return;}
    inside=true;point={x:event.clientX,y:event.clientY};load();requestRender();
  }
  poster.addEventListener('pointerenter',move,{passive:true});
  poster.addEventListener('pointermove',move,{passive:true});
  poster.addEventListener('pointerleave',hide,{passive:true});
  poster.addEventListener('pointercancel',hide,{passive:true});
  poster.addEventListener('pointerdown',event=>{if(event.pointerType!=='mouse')hide();},{passive:true});
  window.addEventListener('scroll',hide,{passive:true});
  window.addEventListener('resize',hide,{passive:true});
  window.addEventListener('blur',hide);
  mouse.addEventListener('change',()=>{hide();poster.classList.toggle('loupe-ready',mouse.matches);});
  poster.classList.toggle('loupe-ready',mouse.matches);
});
