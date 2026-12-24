'use strict';
/* Add cards to this array. Existing saves and battle rules are not modified. */
window.JourneyGuide237=(()=>{
 const assets='assets/guide237/';
 const cards=[
  {id:'companion',image:assets+'companheiro.png',title:'Companheiro de viagem',icon:'♥',text:'Caminhe com seu Pokémon para fortalecer amizade e lealdade. Laços mais fortes podem aprimorar IVs e desbloquear movimentos exclusivos.',detail:'Escolha o companheiro na ficha individual. O vínculo pertence a cada Pokémon e continua crescendo ao longo da jornada.'},
  {id:'memories',image:assets+'companheiro.png',title:'Laços e Memórias',icon:'✦',text:'Cada Pokémon guarda sua própria história: origem, evoluções, batalhas, amizade e treinamentos.',detail:'Abra a ficha individual para ver os marcos registrados. Histórias antigas sem dados não são inventadas.'},
  {id:'training',image:assets+'treinamento.png',title:'Central de treinamento',icon:'✦',text:'Deixe um Pokémon treinando para ganhar experiência ou aprimorar seu potencial com o tempo.',detail:'Uma vaga por campanha. O treino continua com o jogo fechado; retire seu Pokémon na Central. Modalidades avançadas são liberadas por insígnias.'},
  {id:'individual',image:assets+'capturas.png',title:'Capturas únicas',icon:'◇',text:'Cada Pokémon capturado possui IVs, natureza, CP e potencial próprios. Quase todo encontro é único.',detail:'Confira os seis IVs, os golpes e o poder de combate na ficha exibida após a captura. O CP acompanha seu desenvolvimento.'},
  {id:'shiny',image:assets+'shiny.png',title:'Variações shiny',icon:'✧',text:'Encontre versões shiny das espécies disponíveis, trazendo ainda mais raridade para a jornada.',detail:'Clássico: 1 em 512. Exploração Livre: 1 em 1.024. Cada sorteio é independente. Relatos dos Ecos do Vale podem quadruplicar temporariamente a chance em uma rota.'},
  {id:'atlas',image:assets+'atlas.png',title:'Atlas dos Ecos',icon:'⌖',text:'Acompanhe rotas, cidades, progresso da campanha e os próximos destinos da região.',detail:'Selecione os marcadores para conhecer as áreas. Os caminhos visitados e as insígnias mudam conforme seu progresso.'},
  {id:'clock',image:assets+'tempo.png',title:'Dia e noite',icon:'☀',text:'Algumas espécies aparecem apenas em horários específicos. Observe o relógio e o clima durante a exploração.',detail:'O relógio avança com a caminhada. Dia: 06h–17h59. Noite: 18h–05h59. Consulte a Pokédex e o guia das rotas.'},
  {id:'explore',image:'assets/interface18/free.webp',title:'Dois modos de exploração',icon:'➤',text:'Escolha encontros surpresa no Modo Clássico ou veja os Pokémon caminhando na Exploração Livre.',detail:'A escolha é permanente na campanha. As espécies e os níveis respeitam a progressão de cada rota.'},
  {id:'battle',image:'assets/battle22/forest.webp',title:'Batalhas e evolução',icon:'⚔',text:'Aprenda golpes, escolha seu combatente, explore vantagens elementais e fortaleça sua equipe.',detail:'A experiência é compartilhada entre participantes conscientes. Adversários muito mais fracos dão menos XP. Golpes e habilidades continuam sendo ampliados.'},
  {id:'dex',image:'assets/atlas234/route2.png',title:'Pokédex do Vale',icon:'★',text:'Registre espécies, descubra habitats e acompanhe a sua coleção.',detail:'Consulte a Pokédex, o catálogo de golpes e o progresso da jornada. Os desafios especiais serão ampliados conforme a história avança.'},
  {id:'hall',image:'assets/hall243/badge1.webp',title:'Insígnias e conquistas',icon:'✦',text:'Colecione insígnias e acompanhe os grandes feitos da campanha no Salão da Jornada.',detail:'A galeria tem oito espaços. Brock e Misty já podem ser desafiados; os outros seis estão reservados para futuras expansões. As conquistas mostram seu progresso real.'}
 ];
 let enter=null,active=0,returnFocus=null,raf=0;
 const by=id=>document.getElementById(id);
 const panel=()=>by('journey-guide237'), track=()=>by('guide-track237');
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
 function visible(){return !!panel()&&!panel().hidden;}
 function build(){
  const t=track(),dots=by('guide-dots237');t.replaceChildren();dots.replaceChildren();
  cards.forEach((card,i)=>{
   const b=el('button','guide-card237');b.type='button';b.dataset.index=i;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',card.title+' — '+card.text);
   const im=el('img','guide-art237');im.src=card.image;im.alt='';im.draggable=false;
   const h=el('h3','guide-cardtitle237',card.title),p=el('p','guide-description237',card.text),icon=el('span','guide-icon237',card.icon);icon.setAttribute('aria-hidden','true');
   b.append(im,h,p,icon);b.addEventListener('click',()=>select(i,true));t.append(b);
   const d=el('button','guide-dot237');d.type='button';d.setAttribute('aria-label','Ir para '+card.title);d.onclick=()=>select(i,true);dots.append(d);
  });
 }
 function select(i,scroll=false){active=Math.max(0,Math.min(cards.length-1,i));const t=track(),c=t.children[active];
  [...t.children].forEach((b,j)=>{b.classList.toggle('active237',j===active);b.setAttribute('aria-pressed',String(j===active));});
  [...by('guide-dots237').children].forEach((b,j)=>{b.classList.toggle('active237',j===active);if(j===active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
  by('guide-index237').textContent=`${active+1} de ${cards.length}`;by('guide-detail-title237').textContent=cards[active].title;by('guide-detail237').textContent=cards[active].detail;
  by('guide-prev237').disabled=active===0;by('guide-next237').disabled=active===cards.length-1;
  if(scroll&&c){const pos=c.offsetLeft-t.children[0].offsetLeft;const max=t.scrollWidth-t.clientWidth;t.scrollTo({left:Math.min(max,Math.max(0,pos-(t.clientWidth-c.offsetWidth)/2)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 }
 let gesture=false;
 function open(callback){if(!panel())return callback();gesture=false;enter=callback;returnFocus=document.activeElement;by('boot192').classList.add('guide-open237');panel().hidden=false;by('guide-enter237').textContent=S.mode?'Continuar jornada':'Começar jornada';build();track().scrollLeft=0;select(0);by('guide-enter237').focus({preventScroll:true});}
 function close(focus=true){panel().hidden=true;by('boot192').classList.remove('guide-open237');if(focus&&returnFocus)returnFocus.focus({preventScroll:true});}
 function init(){
  by('guide-prev237').onclick=()=>select(active-1,true);by('guide-next237').onclick=()=>select(active+1,true);by('guide-back237').onclick=()=>close();by('guide-enter237').onclick=()=>{const f=enter;close(false);if(f)f();};
  const t=track();t.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')gesture=true;},{passive:true});t.addEventListener('wheel',()=>{gesture=true;},{passive:true});
  // Native horizontal swipe and trackpad scrolling; select closest card to the viewport center.
  t.addEventListener('scroll',()=>{if(!gesture)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const tr=t.getBoundingClientRect(),center=(tr.left+tr.right)/2;let best=active,d=Infinity;[...t.children].forEach((c,i)=>{const r=c.getBoundingClientRect(),dist=Math.abs((r.left+r.right)/2-center);if(dist<d){best=i;d=dist;}});select(best,false);});},{passive:true});
  // Programmatic navigation must not be overwritten by scroll tracking.
  panel().addEventListener('click',()=>{gesture=false;},true);
  document.addEventListener('keydown',e=>{if(!visible())return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();gesture=false;select(active+(e.key==='ArrowLeft'?-1:1),true);}},true);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 return {open,close,visible,cards};
})();
