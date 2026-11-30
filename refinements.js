(() => {
 const dialog=document.querySelector('.concept-dialog');
 const title=dialog.querySelector('#concept-title');
 const description=dialog.querySelector('.concept-description');
 title.textContent='PROJET CONCEPT';
 description.textContent="Une création imaginée librement, pour explorer une idée, un univers ou une direction artistique. Ce projet est une proposition créative et n'a pas fait l'objet d'une publication officielle.";
 const mouse=matchMedia('(hover:hover) and (pointer:fine)');
 let previousOverflow='',locked=false,timer;
 function open(modal){
  clearTimeout(timer);
  if(dialog.open){if(!modal||dialog.matches(':modal'))return;dialog.close();}
  if(modal){previousOverflow=document.body.style.overflow;locked=true;dialog.showModal();document.body.style.overflow='hidden';}
  else dialog.show();
 }
 function scheduleClose(){clearTimeout(timer);if(!dialog.matches(':modal'))timer=setTimeout(()=>dialog.close(),250);}
 document.querySelectorAll('#selection .concept-button').forEach(button=>{
  button.addEventListener('click',()=>open(true));
  button.addEventListener('pointerenter',()=>{if(mouse.matches)open(false);});
  button.addEventListener('pointerleave',scheduleClose);
 });
 dialog.addEventListener('pointerenter',()=>clearTimeout(timer));
 dialog.addEventListener('pointerleave',scheduleClose);
 dialog.querySelector('.concept-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{if(!dialog.open&&locked){document.body.style.overflow=previousOverflow;locked=false;}});
})();

// Full original posters, available only in the smartphone layout.
(() => {
 const mobile=matchMedia('(max-width:600px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const dialog=document.createElement('dialog');
 dialog.className='poster-lightbox';dialog.setAttribute('aria-label','Affiche en entier');
 dialog.innerHTML='<button class="poster-lightbox-close" type="button" aria-label="Fermer l’affiche">×</button><img alt="">';
 document.body.append(dialog);
 const image=dialog.querySelector('img');
 let previousOverflow='',closing=false,timer;
 function close(){
  if(!dialog.open||closing)return;
  closing=true;dialog.classList.add('is-closing');
  if(reduced.matches)dialog.close();else timer=setTimeout(()=>dialog.close(),180);
 }
 document.querySelectorAll('#selection .showcase-art:is(.miga,.reliques)').forEach(poster=>{
  const original=poster.querySelector('img'),button=document.createElement('button');
  button.className='poster-mobile-open';button.type='button';
  button.setAttribute('aria-label',`Afficher l’affiche en entier : ${original.alt}`);button.setAttribute('aria-haspopup','dialog');
  poster.append(button);
  button.addEventListener('click',()=>{
   if(!mobile.matches||dialog.open)return;
   image.src=poster.classList.contains('reliques')?'/media/v21/reliques-loupe-hd.jpg':original.getAttribute('src');image.alt=original.alt;
   previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();
  });
 });
 dialog.querySelector('button').addEventListener('click',close);
 dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',()=>{clearTimeout(timer);closing=false;dialog.classList.remove('is-closing');document.body.style.overflow=previousOverflow;image.removeAttribute('src');});
 mobile.addEventListener('change',()=>{if(!mobile.matches&&dialog.open)dialog.close();});
})();
