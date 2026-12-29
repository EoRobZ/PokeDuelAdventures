'use strict';
// 0.86 — Local route opponents with persistent teams, one victory per encounter.
const TRAINERS86={
 forest:[['Jovem explorador','youngster'],['Caçador de insetos','bugcatcher']],
 lake:[['Pescador','fisherman'],['Nadadora','swimmer-f']],
 cave:[['Montanhista','hiker'],['Escoteiro','camper']],
 grove:[['Piqueniqueira','picnicker'],['Especialista em insetos','bugcatcher']],
 granite:[['Montanhista','hiker'],['Lutador','blackbelt']],
 celeste:[['Nadador','swimmer-m'],['Pescador','fisherman']],
 port:[['Eletricista','engineer'],['Marinheiro','sailor']],
 petals:[['Jardineira','aromalady'],['Treinador de campo','camper']],
 marsh:[['Domador','tamer'],['Pesquisadora','scientist']],
 temple:[['Psíquico','psychic'],['Treinadora de elite','cooltrainer-f']],
 volcano:[['Pesquisador','scientist'],['Lutador','blackbelt']],
 earth:[['Montanhista veterano','hiker'],['Treinador de elite','cooltrainer-m']],
 victory:[['Treinador de elite','cooltrainer-m'],['Treinadora de elite','cooltrainer-f']],
 hidden:[['Veterano do Vale','cooltrainer-m'],['Exploradora do Vale','cooltrainer-f']]
};
const ROCKET86=[['Recruta Rocket','rocketgrunt-m'],['Recruta Rocket','rocketgrunt-f']];
const LEGENDSAFE86=new Set([144,145,146,150,151]);
function trainerLevel86(r,d,node,i,size){
 const progress=(node.index||0)/Math.max(1,state.journey.total-1);
 const range=journeyRange105(r,d),relief=retryOffset105();
 const lower=Math.max(1,range[0]-relief),upper=Math.max(lower,Math.min(range[1]+(d.type==='gym'?0:1)-relief,levelCap()));
 return Math.max(1,Math.min(upper,Math.round(lower+(upper-lower)*(progress*.65+(i+1)/size*.28)+rand(-1,1))));
}
function naturalStage86(n,lv){
 // Respect natural level requirements even when the location pool contains evolved species.
 for(let z=0;z<3;z++){const prev=Object.entries(EVOS).find(([from,[need,to]])=>to===n&&lv<need);if(!prev)break;n=Number(prev[0]);}
 return n;
}
function evolveTrainer86(n,lv,rank){
 n=naturalStage86(n,lv);
 const odds=Math.min(.92,.22+rank*.065);
 for(let z=0;z<3;z++){const ev=EVOS[n];if(!ev||lv<ev[0]||Math.random()>odds)break;n=ev[1];}
 if(rank>=3&&lv>=32&&Math.random()<Math.min(.65,.15+rank*.045)){const raw=STONE_EVOS_10[n],options=Array.isArray(raw)?raw:raw?[raw]:[];if(options.length){const v=choice(options);if(DB[v.to]&&!LEGENDSAFE86.has(v.to))n=v.to;}}
 return n;
}
function routeTrainerMeta86(node,r,d){
 const rank=d.type==='gym'?d.index:d.type==='league'?8+d.index:13;
 const rocket=rank>=2&&rank<=7&&Math.random()<.23;
 const [name,art]=choice(rocket?ROCKET86:TRAINERS86[r.id]||TRAINERS86.forest);
 let min=rank===0?1:rank<=2?2:rank<=5?2:rank<=7?3:4;
 let max=rank===0?2:rank<=2?3:rank<=5?4:rank<=7?5:6;
 // League corridor is preparation, not a repeated team of six every few steps.
 if(d.type==='league'){min=node.index/state.journey.total>=.75?4:3;max=node.index/state.journey.total>=.75?5:4;}
 if(retryDepth105()>=2){min=Math.max(1,min-1);max=Math.max(min,max-1);}
 const size=rand(min,max),pool=(rocket?[19,23,41,52,88,109,96,92]:[...new Set([...r.day,...r.night,...r.rain])]).filter(n=>DB[n]&&!LEGENDSAFE86.has(n));
 const team=[],used=new Set();for(let i=0;i<size;i++){const lv=trainerLevel86(r,d,node,i,size),remaining=pool.filter(n=>!used.has(n)),base=choice(remaining.length?remaining:pool.length?pool:[16,19]);used.add(base);team.push([evolveTrainer86(base,lv,rank),lv]);}
 return {name,art,rocket,team,rank};
}
function makeRouteTrainer86(p,rank){const [n,lv]=p,e=make(n,lv,false);e.hp=maxhp(e);return e;}
const addBattleBase86=addBattleNode13;
addBattleNode13=function(node){
 if(node?.event!=='trainer')return addBattleBase86(node);
 const d=stageDescriptor13(),r=routeForNode13(node),m=routeTrainerMeta86(node,r,d),mons=m.team.map(p=>makeRouteTrainer86(p,m.rank));
 state.route=r.id;
 state.battle={enemy:mons[0],kind:'wild',index:0,turn:0,lastAllyMove:null,lastEnemyMove:null,paused:false,weather:weather(),stages:freshBattleStages12(),journeyNode:true,journeyIndex:state.journey.progress,journeyEvent:'trainer',journeyTrainer:true,autoSwitchCount:0,routeTrainer86:m,aiRoster75:{reserve:[null,...mons.slice(1)],defeated:[],switches:0,lastSwitch:-99}};
 seen(mons[0].n);addLog(m.name+' desafiou você com uma equipe de '+mons.length+' Pokémon! Enviou '+DB[mons[0].n].name+'.');
 state.journey.lastEvent=m.name+' · '+mons.length+' Pokémon · batalha automática';save();render();schedule();
};
const aiRosterBase86=aiRoster75;
aiRoster75=function(b){
 const m=b?.routeTrainer86;if(!b?.journeyTrainer||!m)return aiRosterBase86(b);
 const r=b.aiRoster75;
 if(!Array.isArray(m.team)||!r||!Array.isArray(r.reserve)||r.reserve.length!==m.team.length||!Array.isArray(r.defeated))return null;
 r.defeated=[...new Set(r.defeated.filter(i=>Number.isInteger(i)&&i>=0&&i<m.team.length&&(i!==b.index||b.enemy.hp<=0)))];
 r.reserve=r.reserve.map((p,i)=>{
   if(i===b.index||r.defeated.includes(i))return null;
   const pair=m.team[i];
   if(!p||!Array.isArray(pair)||p.n!==pair[0]||p.lv!==pair[1]||typeof p.uid!=='string'||p.uid===b.enemy.uid||!Number.isFinite(p.hp)||p.hp<=0||p.shiny){if(!r.defeated.includes(i))r.defeated.push(i);return null;}
   p.hp=Math.min(p.hp,maxhp(p));return p;
 });
 r.switches=Math.max(0,Math.min(2,Number(r.switches)||0));r.lastSwitch=Number.isFinite(r.lastSwitch)?r.lastSwitch:-99;
 return r;
};
const aiEnemySwitchBase86=aiEnemySwitch75;
aiEnemySwitch75=function(b,i){
 if(!b?.routeTrainer86)return aiEnemySwitchBase86(b,i);
 const r=aiRoster75(b),old=b.enemy,slot=b.index;
 if(!r||!aiSendOut75(b,i))return false;
 r.reserve[slot]=old;r.switches++;r.lastSwitch=b.turn;addLog(b.routeTrainer86.name+' recolheu '+DB[old.n].name+' e enviou '+DB[b.enemy.n].name+'.');return true;
};
const endRouteBase86=endBattle;
endBattle=function(win){
 const b=state.battle,m=b?.routeTrainer86;
 if(!win||!b?.journeyTrainer||!m)return endRouteBase86(win);
 const r=aiRoster75(b);if(!r)return endRouteBase86(win);
 if(!r.defeated.includes(b.index))r.defeated.push(b.index);
 const live=r.reserve.map((e,i)=>({e,i})).filter(x=>x.e?.hp>0);
 if(!live.length)return endRouteBase86(win); // One journey victory, one route win, one monetary reward.
 const p=current();
 ensureProfile();state.profile.metrics.knockouts++;
 if(p){const prior=winningEnemy73;try{winningEnemy73=b.enemy;awardTeamXP(p,18+b.enemy.lv*10);}finally{winningEnemy73=prior;}p.bond=Math.min(255,p.bond+2);}
 const next=live.sort((a,c)=>aiMatch75(c.e,p)-aiMatch75(a.e,p))[0];
 aiSendOut75(b,next.i);b.autoSwitchCount=0;b.lastAutoSwitchTurn=-1;b.lastAllyMove=null;r.lastSwitch=b.turn;b.paused=false;busy=false;
 addLog(m.name+' enviou '+DB[b.enemy.n].name+'! ('+(r.defeated.length+1)+'/'+m.team.length+')');
 state.journey.lastEvent=m.name+' · '+r.defeated.length+'/'+m.team.length+' derrotados';save();render();schedule();
};
const trainerArtCache86=new Map(),trainerArtPending86=new Set();
function trainerArtPath86(art){return trainerArtCache86.get(art)||'assets/ui/icons65/duel.webp';}
function prepareTrainerArt86(art){
 if(trainerArtCache86.has(art)||trainerArtPending86.has(art))return;
 trainerArtPending86.add(art);
 const alt=art.replace(/-/g,'_'),compact=art.replace(/-/g,'');
 const aliases=art.startsWith('rocketgrunt')?['rocketgrunt','rocket-grunt','teamrocket','team-rocket','rocket','grunt',art.endsWith('-f')?'rocketgruntf':'rocketgruntm']:art.startsWith('cooltrainer')?['ace-trainer','cooltrainer','acetrainer']:art.startsWith('swimmer')?['swimmer','swimmerf','swimmerm']:[];
 const keys=[art,alt,compact,...aliases],paths=[...new Set(keys.flatMap(k=>['assets/trainers/kanto/'+k+'.png','assets/trainers/'+k+'.png',...assetCandidates16('trainer',k)]))];
 (async()=>{for(const path of paths){if(await probeAsset16(path)){trainerArtCache86.set(art,path);break;}}if(!trainerArtCache86.has(art))trainerArtCache86.set(art,'assets/ui/icons65/duel.webp');trainerArtPending86.delete(art);if(state.battle?.routeTrainer86?.art===art)render();})();
}
function routeTrainerMarkup86(b){
 const m=b.routeTrainer86,r=b.aiRoster75;if(!m||!r)return '';
 prepareTrainerArt86(m.art);
 return '<div class="route-trainer86 '+(m.rocket?'rocket86':'')+'" aria-label="'+esc(m.name)+' · '+r.defeated.length+' de '+m.team.length+' derrotados"><img class="route-portrait86" src="'+esc(trainerArtPath86(m.art))+'" alt="" onerror="this.onerror=null;this.src=\'assets/ui/icons65/duel.webp\'"><div class="route-roster86"><strong>'+esc(m.name)+'</strong><small>'+r.defeated.length+'/'+m.team.length+' derrotados</small><div class="route-slots86">'+m.team.map((_,i)=>{const active=i===b.index,defeated=r.defeated.includes(i),p=active?b.enemy:r.reserve[i];return '<span class="route-slot86 '+(active?'active86':defeated?'defeated86':'reserve86')+'" title="'+(active?esc(DB[p.n].name)+' · '+p.hp+'/'+maxhp(p)+' PV':defeated?'Derrotado':'Reserva')+'">'+icon65(defeated?'check':'ball',18)+'</span>';}).join('')+'</div></div></div>';
}
const arenaBase86=arena;arena=function(...args){
 let html=arenaBase86(...args),b=state.battle;
 if(b?.journeyTrainer&&b.routeTrainer86){html=html.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1'+routeTrainerMarkup86(b)).replace('POKÉMON ADVERSÁRIO','POKÉMON DO TREINADOR').replace('ADVERSÁRIO SELVAGEM','POKÉMON DO TREINADOR');}
 return html;
};
window.PokemonLacosJourney86={length:journeyLength86,trainer:routeTrainerMeta86,evolve:evolveTrainer86,naturalStage:naturalStage86};
