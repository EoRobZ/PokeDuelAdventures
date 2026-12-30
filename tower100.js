'use strict';
// Post-League automatic solo endurance gauntlet. Real combat; no modification to campaign progress.
const TOWER100=[
 {id:'bronze',name:'Trilha de Bronze',color:'#e6bd83',level:74,roster:[[68,68],[121,70],[103,72],[130,73],[6,74]],prize:1800,balls:2},
 {id:'silver',name:'Juramento de Prata',color:'#c5e4f9',level:88,roster:[[91,82],[65,84],[112,85],[135,87],[149,88]],prize:3000,balls:3},
 {id:'gold',name:'Ascensão do Vale',color:'#f9db83',level:100,roster:[[94,94],[131,96],[59,97],[143,99],[149,100]],prize:4500,balls:4}
];
function tier100(id){return TOWER100.find(x=>x.id===id);}
function towerState100(s=state){
 const x=s.tower100;if(!x||x.version!==1||!x.stats||typeof x.stats!=='object')s.tower100={version:1,stats:{},queued:null,last:null};
 const d=s.tower100;
 for(const t of TOWER100){const r=d.stats[t.id]||{};const best=Math.max(0,Math.min(5,Math.floor(Number(r.best)||0)));d.stats[t.id]={best,clears:best===5?Math.max(0,Math.min(100000,Math.floor(Number(r.clears)||0))):0,attempts:Math.max(best===5?1:0,Math.min(100000,Math.floor(Number(r.attempts)||0))),prize:best===5&&r.prize===true};}
 if(!tier100(d.queued))d.queued=null;
 return d;
}
function towerRun100(s=state){
 const b=s.battle,r=b?.tower100,t=tier100(r?.tier);
 if(!r||!t||!Number.isInteger(r.phase)||r.phase<0||r.phase>=5||!r.snapshot||!ROUTES.some(x=>x.id===r.snapshot.route)||typeof r.snapshot.paused!=='boolean'||typeof r.snapshot.chain!=='boolean'||b.kind!=='wild'||!b.journeyTrainer||b.enemy?.n!==t.roster[r.phase][0]||b.enemy?.lv!==t.roster[r.phase][1])return null;
 return r;
}
function normalizeTower100(s){
 towerState100(s);
 if(s.battle?.tower100&&!towerRun100(s)){
  const raw=s.battle.tower100?.snapshot;
  if(ROUTES.some(r=>r.id===raw?.route))s.route=raw.route;
  if(typeof raw?.paused==='boolean'&&s.journey)s.journey.paused=raw.paused;
  if(typeof raw?.chain==='boolean')s.settings.chain=raw.chain;
  s.battle=null;s.tower100.queued=null;
 }
 return s;
}
const towerBlank100=blank;blank=function(){return normalizeTower100(towerBlank100());};
const towerNorm100=normalize;normalize=function(s){return normalizeTower100(towerNorm100(s));};
normalizeTower100(state);
function unlockedTower100(t){const i=TOWER100.indexOf(t),d=towerState100();return state.campaign.league>=5&&(i===0||d.stats[TOWER100[i-1].id].clears>0);}
function canQueueTower100(t){return !!t&&unlockedTower100(t)&&!state.battle?.storyFinal97&&!towerRun100()&&!state.investigation91&&state.team.length>0&&!state.captureRules16?.awaitingStock;}
function beginTower100(){
 const d=towerState100(),t=tier100(d.queued);
 if(!t||!canQueueTower100(t)||!safeBoundary97()||editing91())return false;
 const p=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
 if(!p){visitCenter(true);return true;}
 clearTimeout(timer);timer=null;++scheduleToken14;
 const snapshot={route:state.route,paused:!!state.journey.paused,chain:!!state.settings.chain};
 state.active=p.uid;state.route='hidden';state.settings.chain=true;state.journey.paused=false;
 const [n,lv]=t.roster[0];state.battle={enemy:make(n,lv,false),kind:'wild',turn:0,paused:false,weather:'Nublado',stages:freshBattleStages12(),journeyTrainer:true,journeyNode:false,investigation91:{tower100:true},autoSwitchCount:0,lastAllyMove:null,lastEnemyMove:null,tower100:{tier:t.id,phase:0,waveStartTurn:0,snapshot}};
 d.queued=null;d.stats[t.id].attempts++;seen(n);
 addLog('Torre dos Ecos · '+t.name+' · cinco adversários, sem cura entre fases.');
 save();render();schedule();return true;
}
function queueTower100(id){
 const t=tier100(id);if(!canQueueTower100(t)){notify('O desafio ainda não está disponível ou há outra expedição ativa.');return false;}
 towerState100().queued=id;save();render();if(!beginTower100())schedule();return true;
}
const towerSupplies100=npcSupplies95;
npcSupplies95=function(b){const t=tier100(b?.tower100?.tier);return t?{potion:TOWER100.indexOf(t)+1,...(t.id==='gold'?{fullHeal:1}:{})}:towerSupplies100(b);};
function finishTower100(success,reason=''){
 const b=state.battle,r=towerRun100();if(!r)return false;
 const t=tier100(r.tier),d=towerState100(),stats=d.stats[t.id],count=success?5:r.phase+(b.enemy.hp<=0?1:0);
 stats.best=Math.max(stats.best,count);let prize=false;
 if(success){stats.clears++;if(!stats.prize){stats.prize=true;prize=true;state.money+=t.prize;state.items.ultra=(state.items.ultra||0)+t.balls;}}
 d.last={tier:t.id,cleared:count,success,reason,prize,turns:b.turn,at:Date.now()};d.queued=null;
 state.battle=null;busy=false;clearTimeout(battleActionTimer12);battleActionTimer12=null;attackFlash=false;allyHit=false;enemyFlash=false;
 state.route=r.snapshot.route;state.journey.paused=r.snapshot.paused;state.settings.chain=r.snapshot.chain;
 // Do not touch campaign victory/XP counters or the current map node.
 addLog(success?'Torre: '+t.name+' concluída! '+(prize?'Primeira recompensa recebida.':'Recorde atualizado.'): 'Torre: tentativa encerrada, '+count+'/5 adversários vencidos'+(reason?' · '+reason:'')+'.');
 save();render();notify(success?'Torre concluída!':'Torre: registro salvo.');
 if(!state.team.some(p=>p.hp>0))visitCenter(true);else schedule();return true;
}
const towerEnd100=endBattle;
endBattle=function(win){
 const b=state.battle,r=towerRun100();if(!r)return towerEnd100(win);
 if(!win)return finishTower100(false,'Equipe derrotada');
 const t=tier100(r.tier),d=towerState100();d.stats[t.id].best=Math.max(d.stats[t.id].best,r.phase+1);
 if(r.phase===4)return finishTower100(true);
 if(!state.team.some(p=>p.hp>0))return finishTower100(false,'Equipe sem condições de continuar');
 r.phase++;r.waveStartTurn=b.turn||0;
 const [n,lv]=t.roster[r.phase];b.enemy=make(n,lv,false);b.stages=freshBattleStages12();b.autoSwitchCount=0;b.lastAutoSwitchTurn=-1;b.lastAllyMove=null;b.lastEnemyMove=null;b.paused=false;busy=false;attackFlash=false;enemyFlash=false;allyHit=false;
 clearTimeout(battleActionTimer12);battleActionTimer12=null;if(!current()||current().hp<=0)state.active=chooseBestSwitch(b.enemy)?.uid||state.team.find(p=>p.hp>0).uid;
 seen(n);addLog('Torre · '+(r.phase+1)+'/5 · '+DB[n].name+' entra em campo.');save();render();schedule();return true;
};
const towerSchedule100=schedule;
schedule=function(){
 const r=towerRun100();
 if(r&&!busy&&state.battle.turn-(r.waveStartTurn||0)>=120)return finishTower100(false,'Limite de 120 turnos nesta fase');
 if(!bootComplete77)return towerSchedule100();
 if(towerState100().queued&&safeBoundary97()&&!editing91()&&canQueueTower100(tier100(towerState100().queued))){
  // Defer automatic entry until every wrapper of the previous encounter has returned.
  clearTimeout(timer);timer=null;const ticket=++scheduleToken14;
  timer=setTimeout(()=>{timer=null;if(ticket!==scheduleToken14)return;if(!beginTower100())schedule();},Math.max(100,Math.round(300/state.speed)));
  return;
 }
 return towerSchedule100();
};
const towerArt100=arenaScene20;
arenaScene20=function(){return towerRun100()?{key:'tower100',path:'assets/scenery/ecos100_torre.webp',label:'Torre dos Ecos',indoor:true}:towerArt100();};
const towerTrack100=journeyTrack13;
journeyTrack13=function(){const r=towerRun100();if(!r)return towerTrack100();const t=tier100(r.tier);
 return '<section class="tower-live100"><div><span class="eyebrow">TORRE DOS ECOS · RESISTÊNCIA</span><h2>'+esc(t.name)+'</h2><p>Fase '+(r.phase+1)+'/5 · Sem captura · equipe e suprimentos reais.</p></div><div class="tower-progress100">'+t.roster.map(([n,lv],i)=>'<span class="'+(i<r.phase?'done':i===r.phase?'now':'next')+'">'+(i<=r.phase?spr({n,shiny:false},.85):icon65('lock',22))+'<b>'+(i<r.phase?'Superado':i===r.phase?DB[n].name:'???')+'</b><small>Nv. '+lv+'</small></span>').join('')+'</div><footer><span>Campanha preservada · 120 turnos máximos por fase.</span><button class="mini" data-act="towerLeave100" '+(busy?'disabled':'')+'>Encerrar tentativa</button></footer></section>';
};
const towerArena100=arena;arena=function(...args){const h=towerArena100(...args),r=towerRun100();return r?h.replace('POKÉMON ADVERSÁRIO','GUARDIÃO DA TORRE').replace('POKÉMON DO TREINADOR','GUARDIÃO DA TORRE').replace(/(<span class="arena-title">)[^<]*/,'$1Torre · Fase '+(r.phase+1)+'/5'):h;};
const towerRight100=rightPanel;rightPanel=function(){
 const h=towerRight100(),r=towerRun100();if(!r||tab!=='adventure')return h;
 const marker=h.indexOf(' Encontros da região</h2>'),start=h.lastIndexOf('<div class="card compact">',marker),end=h.indexOf('<div class="card compact"><h2>',marker);
 if(start<0||end<0||end<=start)return h;
 const t=tier100(r.tier),info='<div class="card compact"><div class="cardhead"><h2>'+icon65('trophy',25)+' Guardiões da Torre</h2></div><p class="muted small">O clima não altera a lista. Captura indisponível.</p>'+t.roster.map(([n,lv],i)=>'<div class="tower-right-row100">'+(i<=r.phase?spr({n,shiny:false},.7):icon65('lock',25))+'<div><b>'+(i<=r.phase?esc(DB[n].name):'Guardião '+(i+1))+'</b><small>Nv. '+lv+' · '+(i<r.phase?'Superado':i===r.phase?'Em campo':'A seguir')+'</small></div></div>').join('')+'</div>';
 return h.slice(0,start)+info+h.slice(end);
};
const towerNews100=newsHero91;newsHero91=function(fromDex=false){return towerRun100()&&!fromDex?'':towerNews100(fromDex);};
const towerRender100=render;render=function(){const out=towerRender100(),r=towerRun100(),label=$('liveText66');if(r&&label)label.textContent='Torre dos Ecos · Fase '+(r.phase+1)+'/5 · turno '+(state.battle.turn||1);return out;};
function towerPanel100(){
 const d=towerState100(),run=towerRun100(),available=state.campaign.league>=5,last=d.last;
 const result=last&&tier100(last.tier)?'<aside class="tower-last100"><b>Última tentativa · '+esc(tier100(last.tier).name)+'</b><span>'+Math.max(0,Math.min(5,Number(last.cleared)||0))+'/5 · '+(last.success?'Concluída':esc(last.reason||'Encerrada'))+'</span></aside>':'';
 return '<section class="tower-panel100"><header><div><span class="eyebrow">DESAFIO DE RESISTÊNCIA · PÓS-LIGA</span><h2>Torre dos Ecos</h2><p>Três jornadas de cinco oponentes. A equipe real luta automaticamente, mantendo PV, status e itens. Sem captura, XP ou recompensa repetível.</p>'+(available?'':'<div class="tower-lock100">'+icon65('lock',23)+' Conclua a Liga para desbloquear.</div>')+'</div>'+icon65('trophy',57)+'</header><div class="tower-tiers100">'+TOWER100.map((t,i)=>{const r=d.stats[t.id],open=unlockedTower100(t),queued=d.queued===t.id;return '<article style="--tier100:'+t.color+'"><div class="tower-medal100">'+icon65(['badge-boulder','badge-league','trophy'][i],47)+'</div><span class="eyebrow">GRAU '+(i+1)+'</span><h3>'+t.name+'</h3><p>Nv. '+t.roster[0][1]+'–'+t.level+' · 5 fases</p><div class="tower-record100"><b>'+r.best+'/5</b><span>Recorde</span><b>'+r.clears+'</b><span>Conclusões</span></div><small>'+(r.prize?'Primeira recompensa recebida':'Primeira vitória: ₽ '+fmt(t.prize)+' · '+t.balls+'× Ultra Ball')+'</small><button class="'+(open?'primary':'')+'" data-act="'+(queued?'towerCancel100':'towerQueue100')+'" data-id="'+t.id+'" '+((!queued&&(!canQueueTower100(t)||!!d.queued))?'disabled':'')+'>'+(queued?'Cancelar pedido':run?'Em andamento':!open?'Bloqueado':state.battle?'Entrar após o encontro':'Desafiar Torre')+'</button></article>';}).join('')+'</div>'+result+(run?'<button class="primary" data-tab="adventure">Acompanhar desafio</button>':'')+(d.queued?'<p class="tower-lock100">Pedido registrado. A Torre começará após o encontro atual e a recuperação, fora da edição da equipe.</p>':'')+'</section>';
}
const towerProgress100=progression;progression=function(){return towerPanel100()+towerProgress100();};
const towerAdventure100=adventure;adventure=function(){const h=towerAdventure100(),d=towerState100();if(towerRun100())return h.replace(/<section class="card capture-summary24">[\s\S]*?<\/section>/,'');if(d.queued)return '<section class="card tower-queued100"><b>Próximo destino: Torre dos Ecos</b><button data-act="towerCancel100">Cancelar</button></section>'+h;if(state.campaign.league<5)return h;const tower='<section class="card tower-queued100"><b>Torre dos Ecos · três graus de resistência</b><button data-tab="progression">Ver desafios</button></section>';return (typeof notice142==='function'?notice142(tower,'Torre'):tower)+h;};
const towerAction100=action;action=function(el){
 const a=el?.dataset?.act;
 if(a==='towerQueue100')return queueTower100(el.dataset.id);
 if(a==='towerCancel100'){towerState100().queued=null;save();render();schedule();return;}
 if(a==='towerLeave100'&&towerRun100()&&!busy){if(confirm('Encerrar a tentativa? PV e itens usados serão mantidos. A campanha permanecerá intacta.'))finishTower100(false,'Saída voluntária');return;}
 if((towerRun100()||towerState100().queued)&&['investigate91','story97Final'].includes(a)){notify('Conclua ou cancele a Torre antes desta expedição.');return;}
 return towerAction100(el);
};
window.PokemonLacosTower100={status:()=>JSON.parse(JSON.stringify(towerState100())),run:towerRun100};
