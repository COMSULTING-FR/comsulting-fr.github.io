// Local video sources are attached to their matching gallery cards.
// No video element or media request exists before the visitor clicks.
const modal=document.querySelector('#modal'),viewer=document.querySelector('#viewer'),title=document.querySelector('#modal-title');
function closeModal(){
 const video=viewer.querySelector('video');
 if(video){video.pause();video.removeAttribute('src');video.load();}
 modal.close();viewer.replaceChildren();document.body.style.overflow='';
}
document.querySelector('#close').addEventListener('click',closeModal);
modal.addEventListener('click',event=>{if(event.target===modal)closeModal();});
modal.addEventListener('cancel',event=>{event.preventDefault();closeModal();});
document.querySelectorAll('#videos [data-video]').forEach(card=>{
 const button=card.querySelector('.video-trigger'),status=card.querySelector('.video-availability'),source=card.dataset.videoSrc;
 const available=typeof source==='string'&&/^\/media\/video\/[\w.-]+\.(mp4|webm)$/i.test(source);
 button.disabled=!available;card.classList.toggle('video-ready',available);
 if(!available)return;
 status.textContent='Lire la vidéo';
 button.addEventListener('click',()=>{
  const video=document.createElement('video');
  video.controls=true;video.playsInline=true;video.preload='metadata';video.muted=false;video.volume=1;
  video.poster=card.querySelector('img').src;video.src=source;
  video.addEventListener('error',()=>{status.textContent='Vidéo indisponible pour le moment';if(viewer.contains(video))closeModal();},{once:true});
  viewer.replaceChildren(video);title.textContent=card.querySelector('strong').textContent;
  modal.showModal();document.body.style.overflow='hidden';
  video.play().catch(()=>{});
 });
});
