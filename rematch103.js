'use strict';
// Circuito de Revanches — optional real trainer battles. No campaign/XP/currency rewards.
const REMATCH_SPECIES103=[
 [75,95,112,76],[55,121,130,131],[26,101,82,125],[114,71,45,103],
 [89,110,49,24],[64,122,97,65],[38,78,126,59],[51,31,34,112]
];
const REMATCH_TARGETS103=8;
function rematchState103(s=state){
 let d=s.rematch103;
 if(!d||d.version!==1||!Array.isArray(d.records))d=s.rematch103={version:1,records:[],queued:null,last:null};
 d.records=Array.from({length:8},(_,i)=>{
  const r=d.records[i]||{},bounded=v=>Math.max(0,Math.min(100000,Math.floor(Number(v)||0)));
  return {wins:bounded(r.wins),attempts:Math.max(bounded(r.wins),bounded(r.attempts)),bestLevel:Math.min(100,bounded(r.bestLevel))};
 });
 if(!Number.isInteger(d.queued)||d.queued<0||d.queued>=8)d.queued=null;
 return d;
}
function rematchPlan103(index,s=state){
 const g=GYMS[index],pool=REMATCH_SPECIES103[index];if(!g||!pool)return null;
 const strongest=Math.max(1,...s.team.filter(p=>DB[p.n]).map(p=>p.lv)),original=g.team.at(-1)[1],cap=Math.min(100,20+10*(s.campaign?.badges||0));
 const lv=Math.min(100,Math.max(Math.min(cap,original+4),strongest-1)),count=index<3?3:4;
 return {lv,roster:pool.slice(0,count).map((n,i)=>{const level=Math.max(1,lv-(count-1-i));return[naturalStage86(n,level),level]})};
}
function rematchRun103(s=state){
 const b=s.battle,x=b?.rematch103;
 if(!x||!GYMS[x.index]||!Number.isInteger(x.phase)||!Array.isArray(x.roster)||x.roster.length!==(x.index<3?3:4)||x.phase<0||x.phase>=x.roster.length||!x.roster.every(p=>Array.isArray(p)&&DB[p[0]]&&Number.isInteger(p[1])&&p[1]>0&&p[1]<=100)||!x.snapshot||!ROUTES.some(r=>r.id===x.snapshot.route)||typeof x.snapshot.paused!=='boolean'||typeof x.snapshot.chain!=='boolean'||b.kind!=='wild'||!b.journeyTrainer||b.enemy?.n!==x.roster[x.phase][0]||b.enemy?.lv!==x.roster[x.phase][1])return null;
 return x;
}
function normalizeRematch103(s){
 rematchState103(s);
 if(s.battle?.rematch103&&!rematchRun103(s)){
  const back=s.battle.rematch103.snapshot;
  if(ROUTES.some(r=>r.id===back?.route))s.route=back.route;
  if(typeof back?.paused==='boolean'&&s.journey)s.journey.paused=back.paused;
  if(typeof back?.chain==='boolean')s.settings.chain=back.chain;
  s.battle=null;s.rematch103.queued=null;
 }
 return s;
}
const rematchBlank103=blank;blank=function(){return normalizeRematch103(rematchBlank103());};
const rematchNorm103=normalize;normalize=function(s){return normalizeRematch103(rematchNorm103(s));};
normalizeRematch103(state);
function rematchUnlocked103(i){return Number.isInteger(i)&&i>=0&&i<8&&state.campaign.badges>i;}
function canRematch103(i){return rematchUnlocked103(i)&&state.team.length>0&&!state.battle?.storyFinal97&&!towerRun100()&&!towerState100().queued&&!investigation91()&&!rematchRun103()&&!state.captureRules16?.awaitingStock;}
const rematchTowerGuard103=canQueueTower100;canQueueTower100=function(t){return !rematchRun103()&&rematchState103().queued===null&&rematchTowerGuard103(t);};
const rematchStoryGuard103=finalReady97;finalReady97=function(){return !rematchRun103()&&rematchState103().queued===null&&rematchStoryGuard103();};
const rematchHuntGuard103=requestInvestigation91;requestInvestigation91=function(...args){if(rematchRun103()||rematchState103().queued!==null){notify('Conclua ou cancele a revanche antes de investigar um avistamento.');return false;}return rematchHuntGuard103(...args);};
function beginRematch103(){
 const d=rematchState103(),i=d.queued;
 if(!canRematch103(i)||!safeBoundary97()||editing91())return false;
 const p=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
 if(!p){visitCenter(true);return true;}
 clearTimeout(timer);timer=null;++scheduleToken14;
 const g=GYMS[i],plan=rematchPlan103(i),snapshot={route:state.route,paused:!!state.journey.paused,chain:!!state.settings.chain};
 state.route=g.routes.at(-1);state.active=p.uid;state.settings.chain=true;state.journey.paused=false;
 const [n,lv]=plan.roster[0];
 state.battle={enemy:make(n,lv,false),kind:'wild',turn:0,paused:false,weather:'Nublado',stages:freshBattleStages12(),journeyTrainer:true,journeyNode:false,investigation91:{rematch103:true},autoSwitchCount:0,lastAllyMove:null,lastEnemyMove:null,rematch103:{index:i,roster:plan.roster,phase:0,waveStartTurn:0,snapshot}};
 d.queued=null;d.records[i].attempts++;seen(n);addLog('Circuito de Revanches · '+g.leader+' aceitou o desafio.');save();render();schedule();return true;
}
function queueRematch103(i){
 if(!canRematch103(i)||rematchState103().queued!==null){notify('A revanche não está disponível ou há outra expedição selecionada.');return false;}
 rematchState103().queued=i;save();render();if(!beginRematch103())schedule();return true;
}
const rematchSupply103=npcSupplies95;npcSupplies95=function(b){if(Number.isInteger(b?.rematch103?.index))return {potion:b.rematch103.index<4?1:2,...(b.rematch103.index>=5?{fullHeal:1}:{})};return rematchSupply103(b);};
function finishRematch103(success,reason=''){
 const b=state.battle,x=rematchRun103();if(!x)return false;
 const d=rematchState103(),record=d.records[x.index],g=GYMS[x.index],cleared=success?x.roster.length:x.phase+(b.enemy.hp<=0?1:0),lastLevel=x.roster.at(-1)[1];const first=success&&record.wins===0;
 if(success){record.wins++;record.bestLevel=Math.max(record.bestLevel,lastLevel);}
 d.last={index:x.index,success,cleared,total:x.roster.length,reason,turns:b.turn,level:lastLevel,at:Date.now()};d.queued=null;
 state.battle=null;busy=false;attackFlash=false;enemyFlash=false;allyHit=false;clearTimeout(battleActionTimer12);battleActionTimer12=null;
 state.route=x.snapshot.route;state.journey.paused=x.snapshot.paused;state.settings.chain=x.snapshot.chain;
 addLog(success?'Revanche vencida contra '+g.leader+(first?' · Selo de Honra conquistado!':' · recorde atualizado.'):'Revanche encerrada contra '+g.leader+' · '+cleared+'/'+x.roster.length+' · '+reason);
 save();render();notify(success?first?'Selo de Honra conquistado!':'Revanche concluída!':'Revanche encerrada.');if(!state.team.some(p=>p.hp>0))visitCenter(true);else schedule();return true;
}
let rematchEnding103=0;
const rematchEnd103=endBattle;endBattle=function(win){
 const b=state.battle,x=rematchRun103();if(!x){rematchEnding103++;try{return rematchEnd103(win);}finally{rematchEnding103--;}}
 if(!win)return finishRematch103(false,'Equipe derrotada');
 if(x.phase===x.roster.length-1)return finishRematch103(true);
 if(!state.team.some(p=>p.hp>0))return finishRematch103(false,'Equipe sem condições de continuar');
 x.phase++;x.waveStartTurn=b.turn||0;const [n,lv]=x.roster[x.phase];b.enemy=make(n,lv,false);b.stages=freshBattleStages12();b.autoSwitchCount=0;b.lastAutoSwitchTurn=-1;b.lastAllyMove=null;b.lastEnemyMove=null;b.paused=false;busy=false;attackFlash=false;enemyFlash=false;allyHit=false;
 clearTimeout(battleActionTimer12);battleActionTimer12=null;if(!current()||current().hp<=0)state.active=chooseBestSwitch(b.enemy)?.uid||state.team.find(p=>p.hp>0).uid;
 seen(n);addLog(GYMS[x.index].leader+' · '+(x.phase+1)+'/'+x.roster.length+' · '+DB[n].name+' entrou em campo.');save();render();schedule();return true;
};
const rematchSchedule103=schedule;schedule=function(){
 const x=rematchRun103(),q=rematchState103().queued;
 if(x&&!busy&&state.battle.turn-(x.waveStartTurn||0)>=120)return finishRematch103(false,'Limite de 120 turnos');
 if(!bootComplete77)return rematchSchedule103();
 if(q!==null&&safeBoundary97()&&!editing91()&&canRematch103(q)){
  clearTimeout(timer);timer=null;const token=++scheduleToken14;timer=setTimeout(()=>{timer=null;if(token===scheduleToken14&&!beginRematch103())schedule();},Math.max(100,Math.round((rematchEnding103?250:350)/state.speed)));return;
 }
 return rematchSchedule103();
};
const rematchScene103=arenaScene20;arenaScene20=function(){const x=rematchRun103();if(!x)return rematchScene103();const g=GYMS[x.index];return {key:'rematch-'+x.index,path:stageArt42({leader:g.leader}),label:'Revanche · '+g.leader,indoor:true};};
const rematchTrack103=journeyTrack13;journeyTrack13=function(){const x=rematchRun103();if(!x)return rematchTrack103();const g=GYMS[x.index];
 return '<section class="rematch-live103" style="--rematch-art:url(\''+stageArt42({leader:g.leader})+'\')"><header><div>'+badgeArt57(x.index,g.symbol)+'<div><span class="eyebrow">CIRCUITO DE REVANCHES</span><h2>'+esc(g.leader)+'</h2><small>Fase '+(x.phase+1)+'/'+x.roster.length+' · campanha preservada</small></div></div><button class="mini" data-act="rematchLeave103" '+(busy?'disabled':'')+'>Encerrar tentativa</button></header><div class="rematch-waves103">'+x.roster.map(([n,lv],i)=>'<span class="'+(i<x.phase?'won':i===x.phase?'active':'pending')+'">'+(i<=x.phase?spr({n,shiny:false},.9):icon65('lock',25))+'<b>'+(i<=x.phase?esc(DB[n].name):'Reserva')+'</b><small>Nv. '+lv+'</small></span>').join('')+'</div><p>Equipe e itens reais · Sem captura, XP ou avanço da campanha. Selo de Honra na primeira vitória.</p></section>';
};
const rematchArena103=arena;arena=function(...args){const h=rematchArena103(...args),x=rematchRun103();return x?h.replace(/(<span class="arena-title">)[^<]*/,'$1Revanche · '+esc(GYMS[x.index].leader)).replace('POKÉMON DO TREINADOR','EQUIPE DO LÍDER').replace('POKÉMON ADVERSÁRIO','EQUIPE DO LÍDER'):h;};
let rematchOpen103=false;
function rematchPanel103(){
 const d=rematchState103(),x=rematchRun103(),wins=d.records.filter(r=>r.wins>0).length;
 return '<section class="rematch-panel103"><header><div>'+icon65('duel',43)+'<div><span class="eyebrow">DESAFIOS OPCIONAIS · LÍDERES</span><h2>Circuito de Revanches</h2><p>'+wins+'/8 Selos de Honra · desafie líderes das insígnias já conquistadas; nível adaptado ao seu time.</p></div></div><button class="mini primary" data-act="rematchToggle103" aria-expanded="'+rematchOpen103+'">'+(rematchOpen103?'Recolher':'Ver líderes')+'</button></header>'+(rematchOpen103?'<div class="rematch-grid103">'+GYMS.map((g,i)=>{const record=d.records[i],open=rematchUnlocked103(i),plan=rematchPlan103(i),queued=d.queued===i;return '<article class="rematch-card103 '+(record.wins?'honored':'')+'" style="--rematch-art:url(\''+stageArt42({leader:g.leader})+'\');--rematch-color:'+colors[g.type]+'"><div class="rematch-leader103">'+badgeArt57(i,g.symbol)+'<div><b>'+esc(g.leader)+'</b><small>'+esc(types[g.type])+' · '+(open?'Nv. '+plan.lv:'Insígnia necessária')+'</small></div></div><div class="rematch-record103">'+(record.wins?icon65('check',22)+' Selo de Honra conquistado':open?icon65('trophy',22)+' Selo pela primeira vitória':icon65('lock',22)+' Bloqueado')+'<span>'+record.wins+' vitórias</span></div><button class="mini '+(open?'primary':'')+'" data-act="'+(queued?'rematchCancel103':'rematchQueue103')+'" data-id="'+i+'" '+(!queued&&(!canRematch103(i)||d.queued!==null)?'disabled':'')+'>'+(queued?'Cancelar pedido':x?'Em andamento':!open?'Bloqueado':state.battle?'Após este encontro':'Desafiar')+'</button></article>';}).join('')+'</div><small>Os líderes usam 3–4 companheiros. Novas tentativas não concedem moedas, XP ou itens; o recorde de nível melhora. Oito Selos liberam a moldura Coroa dos Oito.</small>':'')+(x?'<button class="primary" data-tab="adventure">Acompanhar revanche</button>':'')+(d.queued!==null?'<div class="rematch-queued103">Pedido registrado: '+esc(GYMS[d.queued].leader)+' · aguarda o fim do encontro atual.<button data-act="rematchCancel103" class="mini">Cancelar</button></div>':'')+'</section>';
}
const rematchProgress103=progression;progression=function(){return rematchPanel103()+rematchProgress103();};
const rematchAdventure103=adventure;adventure=function(){const h=rematchAdventure103(),x=rematchRun103(),d=rematchState103();if(x)return h.replace(/<section class="card capture-summary24">[\s\S]*?<\/section>/,'').replace('<small>DESAFIO FINAL</small>','<small>CAMPANHA GUARDADA</small>').replace('<small>ETAPA ATUAL</small>','<small>ETAPA PRESERVADA</small>');return d.queued!==null?'<div class="card rematch-queued103"><b>Próxima revanche: '+esc(GYMS[d.queued].leader)+'</b><button data-act="rematchCancel103" class="mini">Cancelar</button></div>'+h:h;};
const rematchRight103=rightPanel;rightPanel=function(){const h=rematchRight103(),x=rematchRun103();if(!x||tab!=='adventure')return h;const marker=h.indexOf(' Encontros da região</h2>'),start=h.lastIndexOf('<div class="card compact">',marker),end=h.indexOf('<div class="card compact"><h2>',marker);if(start<0||end<0||end<=start)return h;return h.slice(0,start)+'<div class="card compact"><h2>'+icon65('duel',25)+' Revanche · '+esc(GYMS[x.index].leader)+'</h2>'+x.roster.map(([n,lv],i)=>'<div class="tower-right-row100">'+(i<=x.phase?spr({n,shiny:false},.7):icon65('lock',25))+'<div><b>'+(i<=x.phase?esc(DB[n].name):'Reserva')+'</b><small>Nv. '+lv+' · '+(i<x.phase?'Superado':i===x.phase?'Em campo':'A seguir')+'</small></div></div>').join('')+'</div>'+h.slice(end);};
const rematchRender103=render;render=function(){const out=rematchRender103(),x=rematchRun103(),label=$('liveText66');if(x&&label)label.textContent='Revanche · '+GYMS[x.index].leader+' · Fase '+(x.phase+1)+'/'+x.roster.length;return out;};
const rematchAction103=action;action=function(el){const a=el?.dataset?.act;if(a==='rematchToggle103'){rematchOpen103=!rematchOpen103;render();return;}if(a==='rematchQueue103')return queueRematch103(Number(el.dataset.id));if(a==='rematchCancel103'){rematchState103().queued=null;save();render();schedule();return;}if(a==='rematchLeave103'&&rematchRun103()&&!busy){if(confirm('Encerrar a revanche? PV e itens usados serão mantidos.'))finishRematch103(false,'Saída voluntária');return;}return rematchAction103(el);};
window.PokemonLacosRematch103={status:()=>JSON.parse(JSON.stringify(rematchState103())),run:rematchRun103};
