'use strict';
const frames=[...document.querySelectorAll('main a')];
const modal=document.querySelector('dialog'), photo=modal.querySelector('.full');
const strip=document.querySelector('#strip');
let index=0, start, origin;
function select(n) {
  index=(n+frames.length)%frames.length;
  const chosen=frames[index];
  const source=chosen.querySelector('img');
  photo.alt=source.alt;
  photo.src=source.src;
  if (!modal.open) {
    origin=chosen;
    modal.showModal();
  }
  for (const [i,b] of [...strip.children].entries()) b.setAttribute('aria-current',String(i===index));
  const thumb=strip.children[index];
  strip.scrollLeft=thumb.offsetLeft-strip.offsetLeft-(strip.clientWidth-thumb.clientWidth)/2;
  history.replaceState(history.state,'','#'+chosen.id);
}
frames.forEach((link,i)=>{
  link.addEventListener('click',e=>{
    if (e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    history.pushState({photo:true},'','#'+link.id);
    select(i);
  });
  const btn=document.createElement('button');
  const img=link.firstElementChild.cloneNode();
  img.removeAttribute('fetchpriority');
  btn.appendChild(img);
  btn.onclick=()=>select(i);
  strip.appendChild(btn);
});
function navigate(){
  const i=frames.findIndex(link=>'#'+link.id===location.hash);
  if (i>=0) select(i);
  else if (modal.open) modal.close();
}
function exit(){
  if (history.state?.photo) history.back();
  else {history.replaceState(null,'',location.pathname+location.search);modal.close()}
}
modal.addEventListener('cancel',e=>{e.preventDefault();exit()});
modal.onclose=()=>origin?.focus({preventScroll:true});
window.addEventListener('popstate',navigate);
window.addEventListener('hashchange',navigate);
document.getElementById('exit').onclick=exit;
document.getElementById('back').onclick=()=>select(index-1);
document.getElementById('next').onclick=()=>select(index+1);
modal.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
};
photo.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
photo.ontouchend=e=>{
  if(!start)return;
  const x=start.clientX-e.changedTouches[0].clientX,y=start.clientY-e.changedTouches[0].clientY;
  if(Math.abs(x)>45 && Math.abs(x)>Math.abs(y)*1.35)select(index+Math.sign(x));
  start=null;
};
navigate();
