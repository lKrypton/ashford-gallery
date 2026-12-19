'use strict';
const byId=id=>document.getElementById(id);
const dialog=document.querySelector('dialog'), grid=byId('photos'), nav=document.querySelector('nav');
const url=([slug])=>'images/'+slug+'.webp';
const num=i=>String(i).padStart(2,'0');
const wrap=(i,n)=>(i+n)%n;
let filtered=collection, focusIndex=0, heroIndex=0,origin=null,shareTimeout;
const featured=['executive-office','dispatch-center','operations-reception','recovery-ward','briefing-hall'].map(k=>collection.find(v=>v[0]===k));
function feature(step){
 heroIndex=wrap(heroIndex+step,featured.length);
 const record=featured[heroIndex];
 byId('heroImage').src=url(record);byId('heroImage').alt=record[1];
 byId('hname').textContent=record[1];byId('hlevel').textContent=record[2];
 byId('hcount').textContent=num(heroIndex+1)+' / '+num(featured.length);
}
byId('hprev').onclick=()=>feature(-1);
byId('hnext').onclick=()=>feature(1);
byId('expand').onclick=document.querySelector('.cover').onclick=e=>show(featured[heroIndex],e.currentTarget);
feature(0);
function group(code){return collection.filter(v=>code==='all'||v[2].startsWith(code))}
const floorSelect=byId('floor'),roomSelect=byId('room');
let building='all';
function options(select,label,items){
 select.replaceChildren(new Option(label,''),...items.map(([text,value])=>new Option(text,value)));
}
function paint(code,move,keep=''){
 building=code;
 const available=group(code);
 if(!keep){
  const floors=[...new Set(available.map(v=>v[2]))].sort();
  options(floorSelect,'All floors',floors.map(v=>[v+' · '+({'0':'Ground','1':'Level 1','2':'Level 2',R:'Roof'})[v[1]],v]));
 }
 const onFloor=available.filter(v=>!floorSelect.value||floorSelect.value===v[2]);
 if(keep!=='room'){
  const groups=new Map(onFloor.map(v=>[v[3],v[2]]));
  options(roomSelect,'All spaces',[...groups.keys()].sort().map(n=>[n+' · '+groups.get(n),n]));
 }
 filtered=onFloor.filter(v=>!roomSelect.value||roomSelect.value===v[3]);
 if(code!=='all'||floorSelect.value)filtered.sort((a,b)=>a[2].localeCompare(b[2])||collection.findIndex(x=>x[3]===a[3])-collection.findIndex(x=>x[3]===b[3]));
 byId('result').textContent=filtered.length+(filtered.length===1?' view':' views');
 for(const b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',b.dataset.filter===code);
 const cards=filtered.map(record=>{
  const [slug,title,level]=record,button=document.createElement('button');
  button.className='card';button.id='card-'+slug;
  button.innerHTML='<span class="frame"><img width="1280" height="720" loading="lazy" alt=""><span class="zoom"><svg aria-hidden="true"><use href="#open"/></svg></span></span><span class="meta"><span class="tag"></span><span class="room"></span></span>';
  const img=button.querySelector('img');img.removeAttribute('height');img.decoding='async';img.src='thumbs/'+slug+'.webp';
  button.querySelector('.tag').textContent=level;button.querySelector('.room').textContent=title;
  button.onclick=()=>show(record,button);return button;
 });
 grid.replaceChildren(...cards);
 if(move)nav.scrollIntoView({block:'start'});
}
for(const b of document.querySelectorAll('[data-filter]')){
 b.querySelector('small').textContent=num(group(b.dataset.filter).length);
 b.onclick=()=>paint(b.dataset.filter,true);
}
byId('density').onclick=e=>e.currentTarget.setAttribute('aria-pressed',grid.classList.toggle('compact'));
floorSelect.onchange=()=>paint(building,true,'floor');
roomSelect.onchange=()=>paint(building,true,'room');
paint('all',false);
let set=collection;
function slide(i){
 focusIndex=wrap(i,set.length);
 const record=set[focusIndex];
 byId('photo').src=url(record);
 for(const k of ['next','prev'])byId(k).hidden=set.length===1;byId('photo').alt=record[1];
 byId('photoName').textContent=record[1];byId('level').textContent=record[2];
 byId('number').textContent=num(focusIndex+1)+' / '+num(set.length);
 byId('copied').textContent='';
 history.replaceState(null,'','#'+record[0]);
 const preload=new Image();preload.src=url(set[(focusIndex+1)%set.length]);
}
function show(record,from){
 origin=from;set=from?.classList.contains('card')?filtered:collection;
 if(!dialog.open)dialog.showModal();
 slide(set.indexOf(record));byId('quit').focus({preventScroll:true});
}
byId('prev').onclick=()=>slide(focusIndex-1);
byId('next').onclick=()=>slide(focusIndex+1);
byId('quit').onclick=()=>dialog.close();
dialog.onclose=()=>{
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 history.replaceState(null,'',location.pathname+location.search);
 origin?.focus({preventScroll:true});
};
dialog.addEventListener('keydown',e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();slide(focusIndex+(e.key==='ArrowRight'?1:-1))}
});
byId('full').hidden=!document.fullscreenEnabled;
byId('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await dialog.querySelector('.viewer').requestFullscreen()}
 catch{byId('full').hidden=true}
};
byId('share').hidden=location.protocol==='file:';
byId('share').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(location.href);byId('copied').textContent='Link copied';
  clearTimeout(shareTimeout);shareTimeout=setTimeout(()=>byId('copied').textContent='',1800);
 }catch{window.prompt('Copy this link',location.href)}
};
const stage=document.querySelector('.stage');
let start;
stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
 if(!start)return;
 const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.6)slide(focusIndex+(x<0?1:-1));start=null;
},{passive:true});
function deep(){
 const record=collection.find(r=>r[0]===location.hash.slice(1));
 if(record)show(record,null);else if(dialog.open)dialog.close();
}
window.addEventListener('hashchange',deep);deep();
