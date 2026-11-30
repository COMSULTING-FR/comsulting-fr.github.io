/* V21: progressively enhanced, no wheel interception or animation dependency. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px)');
  const roomy = matchMedia('(min-width:1000px) and (min-height:650px) and (hover:hover) and (pointer:fine)');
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
      const items = [...sidebar.querySelectorAll('button,a[href]')];
      const first = items[0], last = items.at(-1);
      if(event.shiftKey && document.activeElement === first) {event.preventDefault();last.focus();}
      else if(!event.shiftKey && document.activeElement === last) {event.preventDefault();first.focus();}
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  setMenu(false);

  const gallery = document.getElementById('selection');
  const pin = gallery.querySelector('.showcase-pin');
  const track = document.getElementById('showcaseTrack');
  const slides = [...track.children];
  const prev = document.getElementById('showcasePrev');
  const next = document.getElementById('showcaseNext');
  const counter = document.getElementById('showcaseCounter');
  const bar = document.getElementById('showcaseBar');
  const links = [...document.querySelectorAll('.sidebar .nav[aria-label] a[href^="#"]')];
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
      bar.style.transform=`scaleX(${progress})`;
      setActive(Math.min(slides.length-1,outgoing+(eased>=.5?1:0)));
    }
    const offset=mobile.matches?100:40;
    let selected=links[0], nearest=-Infinity;
    links.forEach(link=>{const section=document.querySelector(link.hash);const top=section.getBoundingClientRect().top;if(top<=offset && top>nearest){selected=link;nearest=top;}});
    links.forEach(link=>{link.classList.toggle('active',link===selected);if(link===selected) link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  function requestRender(){if(!frame) frame=requestAnimationFrame(render);}
  function configure(){
    enhanced=roomy.matches&&!reduced.matches;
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
  roomy.addEventListener('change',configure);
  reduced.addEventListener('change',()=>{configure();configureReveals();});
  window.addEventListener('load',()=>{measure();requestRender();});
  window.addEventListener('pageshow',()=>{measure();requestRender();});
  document.fonts.ready.then(()=>{measure();requestRender();});
  configure();

  let observer;
  function configureReveals(){
    observer?.disconnect();
    root.classList.toggle('motion-ready',!reduced.matches && 'IntersectionObserver' in window);
    if(reduced.matches || !('IntersectionObserver' in window)) return;
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});
    document.querySelectorAll('.reveal:not(.visible)').forEach(element=>observer.observe(element));
  }
  configureReveals();

  const form=document.getElementById('contact-form');
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity()) return;
    const data=new FormData(form);
    const subject=encodeURIComponent(`Portfolio Comsulting — ${data.get('sujet')}`);
    const body=encodeURIComponent(`Nom : ${data.get('nom')}\nE-mail : ${data.get('email')}\nMotif : ${data.get('sujet')}\n\n${data.get('message')}`);
    document.getElementById('formNotice').textContent='Votre brouillon est prêt dans votre messagerie. Vérifiez-le puis envoyez-le ; le site ne transmet aucun message directement.';
    window.location.href=`mailto:valentin.givord@gmail.com?subject=${subject}&body=${body}`;
  });
})();
