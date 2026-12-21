'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const words={
 gallery:['Gallery','Galerie'],progress:['Progress','Avancement'],print:['Print / PDF','Imprimer / PDF'],
 location:['Los Santos   /   Interior review','Los Santos   /   Revue des intérieurs'],contents:['Contents','Sommaire'],
 galleryTitle:['Selected interiors','Sélection des espaces'],galleryIntro:['A closer look at the rooms that have completed their design review. These renders use the current models with presentation lighting.','Aperçu des espaces dont la conception a été revue. Ces rendus utilisent les modèles actuels avec un éclairage de présentation.'],
 progressTitle:['Interior progress','Avancement des intérieurs'],scope:['52 areas','52 espaces'],
 progressIntro:['We’ve finished the design and detailing pass for 28 areas. Six more are in review. The remaining 18 are modelled and awaiting their detail pass. All areas still need a final walkthrough in FiveM.','La conception et les finitions sont terminées dans 28 espaces. Six autres sont en cours de vérification. Les 18 derniers sont modélisés et attendent leurs finitions. Une visite finale dans FiveM reste à effectuer pour tous les espaces.'],
 delivery:['Before handover','Avant livraison'],disclaimer:['Architectural renders · Final in-game review pending','Rendus architecturaux · Vérification finale en jeu à venir'],
 back:['Back to top ↑','Retour en haut ↑'],share:['Copy link','Copier le lien'],copied:['Link copied','Lien copié'],closer:['View full render','Agrandir le rendu'],previous:['Previous image','Image précédente'],next:['Next image','Image suivante'],close:['Close viewer','Fermer'],views:['renders','rendus'],building:['Building','Bâtiment'],
 all:['All','Tout'],done:['Design complete','Conception terminée'],revising:['In review','En revue'],queued:['To polish','Finitions à venir'],
 test:['In-game walkthrough','Visite en jeu'],exterior:['Exterior and connections','Extérieurs et liaisons'],
 testText:['Check door movement, sound, visibility between rooms, lighting and performance across the three buildings.','Vérifier les portes, le son, la visibilité entre les pièces, l’éclairage et les performances dans les trois bâtiments.'],
 extText:['Review the courtyard, façade transitions, both bridges and the vehicle approach together. These checks are separate from the interior count.','Contrôler ensemble la cour, les raccords de façade, les deux passerelles et l’accès des véhicules. Ces contrôles sont distincts du décompte intérieur.']
};
const pictures=[
 ['atrium','A0','Main reception','Accueil principal'],
 ['security','A0','Security control room','Poste de surveillance'],
 ['office','A2','Executive office','Bureau de direction'],
 ['welcome','B0','Operations reception','Accueil des opérations'],
 ['council','A1','Executive boardroom','Salle du conseil'],
 ['meeting','A0','Shift briefing room','Salle de relève'],
 ['suite','A2','Executive lounge','Salon de direction'],
 ['tools','B0','Equipment workshop','Atelier de maintenance'],
 ['records','B0','Equipment returns','Retour du matériel'],
 ['chair','A1','Chairperson’s station','Poste de présidence'],
 ['reception','A0','Visitor check-in','Comptoir des visiteurs']
];
const buildings=[
 ['A','Administration','Administration',
 'The public entrance, security desks and executive rooms have been reviewed. The latest pass covered sightlines, seating clearance and the reception queue.',
 'L’entrée publique, les postes de sécurité et les espaces de direction ont été vérifiés. La dernière passe a porté sur les lignes de vue, le dégagement des sièges et la file d’accueil.',[
 ['A0',0,11,'Public access and security','Accès public et sécurité','Main entrance, lobby, reception, screening, visitor desk, waiting area, duty room, surveillance room, document counter, shift briefing room and security corridor.','Entrée principale, hall, accueil, contrôle, guichet visiteurs, attente, salle de garde, surveillance, dépôt de dossiers, salle de relève et couloir de sécurité.'],
 ['A1',0,5,'Administration and meetings','Administration et réunions','Administrative corridor, boardroom, staff café, file intake and the K1 junction.','Couloir administratif, salle du conseil, café du personnel, réception des dossiers et accès K1.'],
 ['A2',0,6,'Executive floor','Étage de direction','Secretariat, executive hall, Hawkings and Moana offices, briefing room and executive lounge.','Secrétariat, hall de direction, bureaux de Hawkings et Moana, salle de briefing et salon de direction.']]],
 ['B','Operations and training','Opérations et formation',
 'The ground floor is through review. The focus upstairs is the view from the back of the auditorium, lighting at the crisis table and the layout of the three offices.',
 'Le rez-de-chaussée a été vérifié. À l’étage, nous travaillons sur la vue depuis le fond de l’amphithéâtre, l’éclairage de la table de crise et les trois bureaux.',[
 ['B0',0,6,'Operations and equipment','Opérations et matériel','Courtyard entrance, reception, workshop, locker room, showers and secure equipment store.','Entrée sur cour, accueil, atelier, vestiaires, douches et réserve sécurisée.'],
 ['B1',1,6,'Training and field teams','Formation et équipes terrain','West bridge landing, auditorium, crisis room, analysis office, field coordination office and case tracking office.','Palier ouest, amphithéâtre, salle de crise, bureaux d’analyse, de coordination terrain et de suivi des dossiers.'],
 ['B1',2,5,'Staff facilities','Espaces du personnel','Dining room, gym, dormitory, staff washrooms and east bridge landing. Next up are the furniture layout, everyday details and lighting.','Réfectoire, salle de sport, dortoir, sanitaires du personnel et palier est. Les finitions porteront sur le mobilier, les objets du quotidien et l’éclairage.']]],
 ['C','Custody and medical services','Garde à vue et soins',
 'The next pass follows the route from vehicle arrival through intake and interview rooms, then checks privacy, equipment placement and circulation in the medical spaces.',
 'La prochaine passe suivra le parcours des véhicules jusqu’à l’admission et aux salles d’entretien, puis portera sur l’intimité, le matériel et la circulation dans les espaces de soins.',[
 ['C0',2,7,'Garage and custody','Garage et garde à vue','Garage entrance, parking area, visitor intake, photography and biometrics, formal interview room, family and witness room, and cell corridor.','Entrée du garage, stationnement, accueil visiteurs, photo et biométrie, salle d’interrogatoire, salle familles et témoins et couloir des cellules.'],
 ['C1',2,6,'Medical and K9','Soins et unité canine','K2 medical entrance, recovery ward, laboratory, treatment room, sterile preparation area and K9 area.','Accès médical K2, salle de réveil, laboratoire, salle de soins, préparation stérile et espace canin.']]]
];
const stages=['done','revising','queued'], viewer=$('#viewer'),num=x=>String(x).padStart(2,'0');
let lang=new URL(location).searchParams.get('lang')==='fr'?1:0;
let cover=0,active=0,filter=-1,slideIds=[0,1,6,3,4],savedHash='',shareTimer;
const t=k=>words[k][lang],url=i=>'views/'+pictures[i][0]+'.webp', label=i=>pictures[i][2+lang];
function showHero(){
 const i=slideIds[cover],img=$('#mainPhoto');img.src=url(i);img.alt=label(i);
 $('#caption').innerHTML=pictures[i][1]+' <i></i> '+label(i);
 $('.slider .number').innerHTML=num(cover+1)+' <span>/ '+num(slideIds.length)+'</span>';
 $('#line').style.width=(cover+1)/slideIds.length*100+'%';
}
function progress(){
 const sums=stages.map((s,j)=>buildings.flatMap(b=>b[5]).filter(r=>r[1]===j).reduce((a,b)=>a+b[2],0));
 $('#total').innerHTML='<div class="stats">'+sums.map((n,j)=>'<div><b>'+n+'</b>'+t(stages[j])+'</div>').join('')+'</div><div class="track">'+sums.map((n,j)=>'<span class="s'+j+'" style="flex:'+n+'"></span>').join('')+'</div>';
 $('#filters').innerHTML=['all',...stages].map((s,j)=>'<button data-filter="'+(j-1)+'" aria-pressed="'+(filter===j-1)+'">'+t(s)+'</button>').join('');
 $('#buildings').innerHTML=buildings.map(b=>{
  const rows=b[5].filter(r=>filter===-1||r[1]===filter);
  return !rows.length?'':'<article><h3><span>'+b[0]+'</span>'+b[1+lang]+'</h3><p>'+b[3+lang]+'</p>'+rows.map(r=>'<details open><summary><span class="loc">'+r[0]+'</span>'+r[3+lang]+'<small class="s'+r[1]+'">'+t(stages[r[1]])+' · '+r[2]+'</small><svg><use href="#down"/></svg></summary><p>'+r[5+lang]+'</p></details>').join('')+'</article>';
 }).join('');
}
function draw(){
 document.documentElement.lang=lang?'fr':'en';
 all('[data-t]').forEach(n=>n.textContent=t(n.dataset.t));
 all('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.lang===document.documentElement.lang));
 all('[data-step]').forEach(n=>n.setAttribute('aria-label',t(n.dataset.step==='1'?'next':'previous')));
 for(const [id,key] of [['#printBtn','print'],['#enlarge','closer'],['#dismiss','close']])$(id).setAttribute('aria-label',t(key));
 $('#links').innerHTML=['gallery','progress','delivery'].map((k,i)=>'<a href="#'+k+'"><span>'+num(i+1)+'</span>'+t(k)+'</a>').join('');
 $('#count').textContent=pictures.length+' '+t('views');
 $('#photos').innerHTML=pictures.slice(1).map((p,i)=>'<figure><button data-photo="'+(i+1)+'" aria-label="'+t('closer')+' · '+label(i+1)+'"><img src="'+url(i+1)+'" alt="'+label(i+1)+'" loading="lazy" width="1920" height="1080" style="height:auto"><span><svg><use href="#zoom"/></svg></span></button><figcaption><span class="loc">'+p[1]+'</span>'+label(i+1)+'</figcaption></figure>').join('');
 $('#checks').innerHTML=[['test','testText'],['exterior','extText']].map(([h,p])=>'<div><b>'+t(h)+'</b><p>'+t(p)+'</p></div>').join('');
 progress();showHero();mark();
}
function mark(){
 const links=all('#links a');let i=0;links.forEach((a,j)=>{if($(a.hash).getBoundingClientRect().top<120)i=j});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)i=2;
 links.forEach((a,j)=>a.classList.toggle('on',i===j));
}
function openPhoto(i){
 active=i;
 if(!viewer.open){savedHash=location.hash.startsWith('#view-')?'':location.hash;viewer.showModal()}
 $('#full').src=url(i);$('#full').alt=label(i);$('#description').innerHTML='<span>'+pictures[i][1]+'</span>'+label(i);
 $('#viewer .number').textContent=num(i+1)+' / '+num(pictures.length);$('#share span').textContent=t('share');
 viewer.setAttribute('aria-label',label(i));history.replaceState(null,'','#view-'+pictures[i][0]);
}
function change(delta){
 if(viewer.open)openPhoto((active+delta+pictures.length)%pictures.length);
 else{cover=(cover+delta+slideIds.length)%slideIds.length;showHero()}
}
function hashPhoto(){let i=pictures.findIndex(p=>'#view-'+p[0]===location.hash);if(i>=0)openPhoto(i)}
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('hashchange',hashPhoto);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-lang')){lang=+(b.dataset.lang==='fr');let u=new URL(location);u.searchParams.set('lang',b.dataset.lang);history.replaceState(null,'',u);draw()}
 if(b.hasAttribute('data-filter')){filter=+b.dataset.filter;progress();$('#filters [aria-pressed=true]').focus({preventScroll:true})}
 if(b.hasAttribute('data-step'))change(+b.dataset.step);
 if(b.hasAttribute('data-photo'))openPhoto(+b.dataset.photo);
});
$('#enlarge').onclick=()=>openPhoto(slideIds[cover]);
$('#dismiss').onclick=()=>viewer.close();
viewer.onclose=()=>history.replaceState(null,'',location.pathname+location.search+savedHash);
$('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('#share span').textContent=t('copied');clearTimeout(shareTimer);shareTimer=setTimeout(()=>$('#share span').textContent=t('share'),1700)}catch{window.prompt(t('share'),location.href)}};
document.addEventListener('keydown',e=>{if(!viewer.open&&scrollY>$('#cover').offsetHeight)return;if(e.key==='ArrowLeft')change(-1);if(e.key==='ArrowRight')change(1)});
for(let el of [$('#cover'),$('#frame')]){
 let start;el.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
 el.ontouchend=e=>{if(!start)return;let x=start.clientX-e.changedTouches[0].clientX,y=start.clientY-e.changedTouches[0].clientY;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5)change(Math.sign(x));start=null};
}
$('#printBtn').onclick=async()=>{await Promise.all(all('#photos img').map(img=>{img.loading='eager';return img.decode()}));window.print()};
let state;
window.onbeforeprint=()=>{state=[filter,all('details').map(d=>d.open)];filter=-1;progress()};
window.onafterprint=()=>{if(!state)return;filter=state[0];progress();all('details').forEach((d,i)=>d.open=state[1][i])};
draw();hashPhoto();
