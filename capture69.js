'use strict';
// 0.69 — visual presentation only; capture and evolution remain authoritative in the existing game.
const ballNames69={ball:'Poké Bola',great:'Great Ball',ultra:'Ultra Ball',master:'Master Ball'};
const targetCache69=new WeakMap();
function captureTarget69(fx){
 if(targetCache69.has(fx))return targetCache69.get(fx);
 let point={x:73,y:69};
 const arenaNode=document.querySelector?.('.arena');
 const sprite=arenaNode?.querySelector?.('.stage-actor.enemy .sprite');
 const a=arenaNode?.getBoundingClientRect?.(),s=sprite?.getBoundingClientRect?.();
 if(a?.width>0&&a?.height>0&&s?.width>0&&s?.height>0){
  const x=(s.left+s.width/2-a.left)/a.width*100,y=(s.top+s.height/2-a.top)/a.height*100;
  if(Number.isFinite(x)&&Number.isFinite(y))point={x:Math.min(90,Math.max(58,x)),y:Math.min(87,Math.max(35,y))};
 }
 targetCache69.set(fx,point);return point;
}
captureMarkup15=function(){
 const fx=captureFx15;if(!fx)return '';
 const item=Object.hasOwn(ballNames69,fx.item)?fx.item:'ball',ball=ballNames69[item],point=captureTarget69(fx);
 const phases={
  throw:['Lançamento',ball+' em voo'],
  impact:['Contato',fx.name+' foi envolvido pela energia'],
  shake:['Captura em progresso','Aguarde o resultado'],
  success:['Captura confirmada',fx.name+' entrou para a sua coleção!'],
  escape:['Não foi desta vez',fx.name+' escapou da Poké Bola']
 };
 const [title,sub]=phases[fx.phase]||phases.throw;
 const duration={throw:560,impact:170,shake:690,success:650,escape:500}[fx.phase]||560;
 const theme=fx.shiny?'rare-shiny69':item==='master'?'rare-master69':'';
 const sparks=Array.from({length:8},(_,i)=>'<i style="--ray:'+i+'"></i>').join('');
 return '<div class="capture-fx capture69 '+esc(fx.phase)+' '+theme+'" style="--cap-x:'+point.x+'%;--cap-y:'+point.y+'%;--cap-time:'+captureDelay15(duration)+'ms" role="status" aria-live="polite">'+
 '<div class="cap-aura69" aria-hidden="true"><span class="cap-ring69"></span><span class="cap-ring69 inner69"></span><span class="cap-rays69">'+sparks+'</span></div>'+
 '<div class="capture-ball-art cap-ball69 '+item+'-ball" aria-hidden="true">'+icon65(item,80)+'</div>'+
 '<div class="cap-label69">'+icon65(fx.phase==='success'?'check':fx.shiny?'shiny':item,36)+'<div><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></div>'+
 (fx.phase==='shake'?'<div class="cap-steps69" aria-hidden="true"><i></i><i></i><i></i></div>':'')+'</div></div>';
};
const encounterSeen69=new WeakMap();let encounterSerial69=0;
const arenaBefore69=arena;
arena=function(){
 let html=arenaBefore69();
 const b=state?.battle,e=b?.enemy;
 if(!e||b.kind!=='wild'||b.journeyTrainer||captureFx15)return html;
 const legend=LEGENDARY_IDS_13.has(e.n),shiny=!!e.shiny;
 if(!legend&&!shiny)return html;
 const type=shiny?'shiny':'legend',label=shiny?(legend?'Lendário Shiny':'Pokémon Shiny'):'Pokémon lendário';
 html=html.replace(/<div class="arena ([^"]*)"/,(m,c)=>'<div class="arena '+c+' encounter69 encounter69-'+type+'"');
 html=html.replace(/>POKÉMON ADVERSÁRIO</,'>'+label.toUpperCase()+'<');
 let seen69=encounterSeen69.get(b);
 if(!seen69){seen69={serial:++encounterSerial69,at:Date.now()};encounterSeen69.set(b,seen69);}
 if(Date.now()-seen69.at>2600)return html;
 const end=html.lastIndexOf('</div>');if(end<0)return html;
 const banner='<div id="rare-arrival69-'+seen69.serial+'" class="rare-arrival69" role="status" aria-live="polite"><div class="arrival-emblem69">'+icon65(type,58)+'</div><div class="arrival-copy69"><small>ENCONTRO EXTRAORDINÁRIO</small><strong>'+esc(DB[e.n]?.name||'Pokémon')+'</strong><span>'+esc(label)+' · Uma descoberta rara</span></div></div>';
 return html.slice(0,end)+banner+html.slice(end);
};
const evolutionQueue69=[];
const evolveBefore69=applyEvolution;
applyEvolution=function(p,to,method='nível'){
 const from=p?.n,oldName=DB[from]?.name;
 const result=evolveBefore69(p,to,method);
 if(result&&p?.n!==from&&oldName&&DB[p.n]){
  evolutionQueue69.push({from,to:p.n,shiny:!!p.shiny,method:String(method),lv:p.lv});
  if(evolutionQueue69.length>8)evolutionQueue69.shift();
 }
 return result;
};
function evolutionMarkup69(ev){
 const method=ev.method==='pedra'?'Pedra evolutiva':ev.method==='cabo de ligação'?'Cabo de ligação':'Nível '+esc(ev.lv);
 return '<div class="evo-title69">'+icon65(ev.shiny?'shiny':'xp',42)+'<div><small>O LAÇO FICOU MAIS FORTE</small><strong>Uma nova evolução!</strong></div></div>'+
 '<div class="evo-journey69"><div class="evo-stage69"><span class="evo-sprite69">'+spr({n:ev.from,shiny:ev.shiny},1)+'</span><b>'+esc(DB[ev.from].name)+'</b></div>'+
 '<div class="evo-arrow69" aria-hidden="true">➜</div><div class="evo-stage69 evo-after69"><span class="evo-sprite69">'+spr({n:ev.to,shiny:ev.shiny},1)+'</span><b>'+esc(DB[ev.to].name)+'</b></div></div>'+
 '<div class="evo-method69">'+icon65(ev.method==='cabo de ligação'?'linkCable':'xp',22)+'<span>'+method+'</span>'+(ev.shiny?'<span class="evo-shiny69">Shiny</span>':'')+'</div>';
}
function flushEvolution69(){
 if(!evolutionQueue69.length||!document.body?.appendChild||!document.createElement)return;
 // Separate DOM rail preserves existing game panels and never waits for artwork.
 let rail=document.getElementById('evolutionRail69');
 if(!rail){rail=document.createElement('section');rail.id='evolutionRail69';rail.className='evo-rail69';rail.setAttribute('aria-live','polite');document.body.appendChild(rail);}
 for(const ev of evolutionQueue69.splice(0)){
  while(rail.children.length>=3)rail.firstElementChild.remove();
  const card=document.createElement('article');card.className='evo-card69 '+(ev.shiny?'evo-shiny-card69':'');
  card.innerHTML=evolutionMarkup69(ev);
  card.addEventListener('animationend',event=>{if(event.target===card){card.remove();if(!rail.children.length)rail.remove();}},{once:false});
  rail.appendChild(card);
  if(typeof hydratePokemonSprite16==='function')card.querySelectorAll('.sprite[data-pokemon-asset]').forEach(hydratePokemonSprite16);
 }
}
const renderBefore69=render;
render=function(){
 const result=renderBefore69();
 try{flushEvolution69();}catch(err){console.warn('Apresentação de evolução não disponível',err);evolutionQueue69.length=0;}
 return result;
};
