'use strict';
// Arena de raid experimental. Este motor opera SOMENTE em cópias da equipe.
// Um teste não concede XP, capturas ou recursos e não toca nos timers da jornada.
const RAID122_PRESETS=Object.freeze({
 144:{title:'Guardião da Geada',art:'assets/scenery/ecos72_lorelei.webp',accent:'#83e7ff',weather:'Nublado',pulse:'Tempestade glacial',hp:5.6,area:.63,focus:'Gelo'},
 145:{title:'Coração da Tempestade',art:'assets/scenery/ecos64_surge.webp',accent:'#ffe36a',weather:'Chuva',pulse:'Descarga do céu',hp:5.8,area:.69,focus:'Elétrico'},
 146:{title:'Chama do Amanhecer',art:'assets/scenery/ecos64_blaine.webp',accent:'#ff8c62',weather:'Sol',pulse:'Anel de cinzas',hp:5.6,area:.66,focus:'Fogo'},
 150:{title:'O Núcleo do Silêncio',art:'assets/story72/santuario99.webp',accent:'#d7a7ff',weather:'Nublado',pulse:'Onda psíquica',hp:7.2,area:.72,focus:'Psíquico'},
 151:{title:'O Primeiro Elo',art:'assets/scenery/ecos64_bosque.webp',accent:'#ffb5e8',weather:'Nublado',pulse:'Eco ancestral',hp:6.1,area:.61,focus:'Psíquico'}
});
let raid122=null,raidTimer122=null,raidChoice122=144;
const raidRoster122=()=>state.team.filter(p=>DB[p.n]).slice(0,6);
const raidAlive122=(r)=>r.party.filter(p=>p.hp>0);
function raidOpts122(r,a,e){return {attackerStages:{},defenderStages:{},ignoreCampaign:true,ignoreStages:true,weather:r.config.weather};}
function raidPhase122(r){return r.boss.hp/r.totalHP<=.3?3:r.boss.hp/r.totalHP<=.66?2:1;}
function raidLog122(r,line){r.logs.push(line);if(r.logs.length>50)r.logs.shift();}
function raidMoves122(p){return getMoves(p).filter(m=>m.category!=='status'&&movePower74(m)>0);}
function raidPickMove122(r,a,targets,area=false){
 let best=null;
 // Limit multi-hit, recoil and self-destruction exploitation; strike all enemies only for boss's exclusive pulse.
 for(const m of raidMoves122(a)){
   if(['explosion','self-destruct'].includes(m.id))continue;
   if(area){
     const score=targets.reduce((sum,t)=>sum+Math.min(t.hp,damagePreview74(a,t,m,raidOpts122(r,a,t)).expected*r.config.area),0);
     if(!best||score>best.score)best={m,targets:[...targets],score};
   }else for(const t of targets){
     const p=damagePreview74(a,t,m,raidOpts122(r,a,t)),score=Math.min(t.hp,p.expected)+(p.expected>=t.hp*.95?t.hp*.14:0);
     if(!best||score>best.score)best={m,targets:[t],score};
   }
 }
 return best?.score>0?best:null;
}
function raidStrike122(r,a,t,m,scale=1,rng=Math.random){
 if(!m||a.hp<=0||t.hp<=0)return 0;
 const opts=raidOpts122(r,a,t);
 if(rng()>=moveAccuracyD74(a,t,m,opts))return 0;
 const hits=Array.isArray(m.hits)?Math.floor(m.hits[0]+rng()*(m.hits[1]-m.hits[0]+1)):Math.min(5,Math.max(1,Number(m.hits)||1));
 let dealt=0;
 for(let i=0;i<hits&&t.hp>0;i++){
  const hit=damageCore74(a,t,m,{...opts,roll:85+Math.floor(rng()*16),critical:rng()<critChance74(a,m,opts)});
  const phaseFloor=t===r.boss?(r.phase===1?Math.floor(r.totalHP*.66):r.phase===2?Math.floor(r.totalHP*.3):0):0;
  const d=Math.min(Math.max(0,t.hp-phaseFloor),hit.d>0?Math.max(1,Math.floor(hit.d*scale)):0);t.hp-=d;dealt+=d;
 }
 return dealt;
}
function raidCreate122(id,party){
 const config=RAID122_PRESETS[id];if(!config||party.length!==6||new Set(party.map(p=>p.uid)).size!==6||party.some(p=>!DB[p.n]))return null;
 const clones=party.map((p,i)=>{const q=JSON.parse(JSON.stringify(p));q.uid='raid122-ally-'+i;q.status=null;q.hp=maxhp(q);return q;});
 const lv=Math.min(100,Math.max(15,Math.round(clones.reduce((sum,p)=>sum+p.lv,0)/6)+5+(id===150?3:0)));
 const boss=make(id,lv,false);boss.uid='raid122-boss';boss.status=null;boss.nature27='neutral';boss.ivs=Object.fromEntries(['hp','atk','def','spa','spd','spe'].map(k=>[k,24]));boss.evs=evsFor73({});
 const totalHP=Math.max(1,Math.round(maxhp(boss)*config.hp));boss.hp=totalHP;
 return {id:Number(id),config,party:clones,boss,totalHP,round:0,phase:1,result:null,logs:['O guardião está desperto. Seis companheiros assumem suas posições.'],flash:null};
}
function raidStep122(r=raid122,rng=Math.random){
 if(!r||r.result)return false;
 r.round++;r.flash=null;
 const queue=raidAlive122(r).slice().sort((a,b)=>statsDamage74(b,'spe')-statsDamage74(a,'spe'));
 let phase=r.phase,lastActor=-1,damage=0;
 for(const p of queue){
   if(!r.boss.hp)break;
   if((r.phase===1&&r.boss.hp<=Math.floor(r.totalHP*.66))||(r.phase===2&&r.boss.hp<=Math.floor(r.totalHP*.3))){raidLog122(r,DB[p.n].name+' · A energia do guardião mudou de fase; aguarda a abertura.');continue;}
   const plan=raidPickMove122(r,p,[r.boss]),m=plan?.m;
   if(!m){raidLog122(r,DB[p.n].name+' não tem um golpe efetivo.');continue;}
   const dealt=raidStrike122(r,p,r.boss,m,phase===3?.83:1,rng);
   if(dealt){damage+=dealt;lastActor=r.party.indexOf(p);if(m.drain>0)p.hp=Math.min(maxhp(p),p.hp+Math.floor(dealt*m.drain));if(m.recoil>0)p.hp=Math.max(0,p.hp-Math.max(1,Math.floor(dealt*m.recoil)));}
   raidLog122(r,DB[p.n].name+' · '+m.name+' → '+(dealt?'−'+dealt+' PV':'Sem dano'));
 }
 if(r.boss.hp>0){
  const next=raidPhase122(r);
  if(next!==r.phase){r.phase=next;raidLog122(r,'FASE '+next+' · '+(next===2?'A energia do guardião se intensifica.':'O guardião entra em seu estado máximo!'));}
  const alive=raidAlive122(r);
  // Ameaça em área previsível; fase 3 aumenta a frequência, não elimina toda a equipe arbitrariamente.
  const area=r.phase===3?r.round%2===0:r.round%3===0;
  const power=r.phase===1?1:r.phase===2?1.13:1.28;
  const plan=raidPickMove122(r,r.boss,alive,area);
  if(plan){let sum=0,count=0;for(const t of plan.targets){const d=raidStrike122(r,r.boss,t,plan.m,power*(area?r.config.area:1),rng);sum+=d;if(d)count++;}
   raidLog122(r,DB[r.id].name+' · '+(area?r.config.pulse+' ('+plan.m.name+')':plan.m.name)+' → '+sum+' PV em '+count+' companheiro(s).');
   r.flash={kind:area?'pulse':'focus',message:area?r.config.pulse:plan.m.name,index:plan.targets.length===1?r.party.indexOf(plan.targets[0]):-1};
  }else if(lastActor>=0)r.flash={kind:'ally',index:lastActor,message:damage+' PV causados'};
 }
 if(!r.boss.hp)r.result='Vitória';
 else if(!raidAlive122(r).length)r.result='Derrota';
 else if(r.round>=36)r.result='Tempo esgotado';
 if(r.result)raidLog122(r,r.result+' · simulação concluída. O progresso real permanece intacto.');
 return true;
}
function raidTick122(){
 raidTimer122=null;
 if(!raid122||raid122.result)return;
 try{raidStep122();if(tab==='training')render();if(!raid122.result)raidTimer122=setTimeout(raidTick122,1500);}
 catch(error){raid122.result='Sessão interrompida';console.warn('Raid experimental:',error);if(tab==='training')render();}
}
function raidStart122(){
 if(raid122&&!raid122.result)return false;
 const r=raidCreate122(raidChoice122,raidRoster122());if(!r)return false;
 clearTimeout(raidTimer122);raid122=r;raidTimer122=setTimeout(raidTick122,1000);render();return true;
}
function raidClose122(){clearTimeout(raidTimer122);raidTimer122=null;raid122=null;render();return true;}
function raidActor122(p,i,r){
 const progress=Math.round(100*p.hp/maxhp(p)),hit=r.flash?.kind==='pulse'||r.flash?.kind==='focus'&&r.flash.index===i;
 return '<article class="raid-actor122 '+(p.hp?'':'defeated122')+(hit&&p.hp?' struck122':'')+'"><div class="raid-small-hp122"><b>'+esc(DB[p.n].name)+'</b><small>'+p.hp+'/'+maxhp(p)+'</small><i style="--pv:'+progress+'%"></i></div><div class="raid-sprite122">'+spr(p,1.6)+'</div><small>Nv. '+p.lv+'</small></article>';
}
function raidPanel122(){
 const roster=raidRoster122(),config=RAID122_PRESETS[raidChoice122],full=roster.length===6;
 const header='<header class="raid-head122">'+icon65('boss',38)+'<div><span class="eyebrow">LABORATÓRIO TÁTICO · RAID 6 × 1</span><h2>Arena dos Guardiões</h2><p>Seis companheiros enfrentam um único adversário colossal.</p></div><span class="raid-label122">SIMULAÇÃO</span></header>';
 if(!raid122)return '<section class="card raid-panel122" aria-label="Arena dos Guardiões">'+header+'<div class="raid-preset122">'+Object.entries(RAID122_PRESETS).map(([id,c])=>'<button type="button" data-act="raidPick122" data-id="'+id+'" aria-pressed="'+(Number(id)===raidChoice122)+'" style="--raid-accent:'+c.accent+'">'+spr({n:Number(id),shiny:false},.9)+'<b>'+esc(DB[id].name)+'</b><small>'+c.focus+'</small></button>').join('')+'</div><div class="raid-intro122" style="--raid-bg:url(\''+config.art+'\');--raid-accent:'+config.accent+'"><div><span class="eyebrow">DESAFIO SELECIONADO</span><h3>'+config.title+'</h3><p>Três fases · ataque em área · nível ajustado à equipe.</p><small>O guardião terá '+config.hp.toFixed(1).replace('.',',')+'× os PV normais.</small></div>'+spr({n:raidChoice122,shiny:false},2.7)+'</div><div class="raid-previewteam122"><b>Formação ativa · '+roster.length+'/6</b><div>'+roster.map(p=>'<span>'+spr(p,.9)+'<small>'+esc(DB[p.n].name)+'</small></span>').join('')+'</div></div><button class="primary raid-start122" data-act="raidStart122" '+(full?'':'disabled')+'>'+ (full?'Simular batalha 6 × 1':'Complete os seis espaços da equipe')+'</button><p class="raid-note122">Treino opcional usando cópias dos Pokémon ativos, com seus níveis, IVs, EVs, equipamentos e golpes. Não consome recursos nem concede Pokémon, XP ou recompensas. A integração às investigações lendárias será feita depois do balanceamento.</p></section>';
 const r=raid122,b=r.boss,pct=Math.round(100*b.hp/r.totalHP),scene='raid-scene122 '+(r.flash?.kind==='pulse'?'pulse122':'');
 return '<section class="card raid-panel122" aria-label="Arena dos Guardiões" style="--raid-accent:'+r.config.accent+'">'+header+
 '<div class="'+scene+'" style="--raid-bg:url(\''+r.config.art+'\')"><div class="raid-boss-hud122"><span>'+esc(r.config.title)+' · Nv. '+b.lv+'</span><h3>'+esc(DB[b.n].name)+'</h3><div class="raid-boss-bar122" role="progressbar" aria-valuemin="0" aria-valuemax="'+r.totalHP+'" aria-valuenow="'+b.hp+'" aria-label="Vida do guardião"><i style="width:'+pct+'%"></i></div><small>'+b.hp+' / '+r.totalHP+' PV · FASE '+r.phase+'/3</small></div><div class="raid-field122"><div class="raid-party122">'+r.party.slice(0,3).map((p,i)=>raidActor122(p,i,r)).join('')+'</div><div class="raid-boss122 '+(!b.hp?'defeated122':'')+'"><div class="raid-aura122"></div>'+spr(b,3.6)+'<span>GUARDIÃO</span></div><div class="raid-party122">'+r.party.slice(3).map((p,i)=>raidActor122(p,i+3,r)).join('')+'</div></div><div class="raid-phasebar122"><span>Turno '+r.round+'/36 · '+raidAlive122(r).length+'/6 de pé</span><b>'+(r.result||esc(r.flash?.message||'Confronto automático'))+'</b></div></div><div class="raid-combatlog122">'+r.logs.slice(-8).map(l=>'<p>'+esc(l)+'</p>').join('')+'</div><button data-act="raidClose122">'+(r.result?'Voltar à seleção':'Encerrar treino')+'</button></section>';
}
const prevRaidTraining122=training;
training=function(...args){const h=prevRaidTraining122.apply(this,args);try{return raidPanel122()+h;}catch(err){console.warn('Arena dos Guardiões:',err);return h;}};
const prevRaidAction122=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='raidPick122'){const id=Number(el.dataset.id);if(!raid122&&RAID122_PRESETS[id]){raidChoice122=id;render();return true;}return false;}
 if(a==='raidStart122')return raidStart122();
 if(a==='raidClose122')return raidClose122();
 return prevRaidAction122(el);
};
window.PokemonLacosRaid122={create:raidCreate122,step:raidStep122,snapshot:()=>raid122&&JSON.parse(JSON.stringify(raid122))};
