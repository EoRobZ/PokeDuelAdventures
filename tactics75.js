'use strict';
// 0.75 — Decisions happen before the turn; damage estimates use the real combat model.
function aiDamage75(a,e,m){
 const q=damagePreview74(a,e,m);
 return {m,d:q.expected,acc:q.accuracy,hit:q.average,high:Math.max(q.max,q.critMax),effect:q.multiplier};
}
function aiMoves75(p,e){return getMoves(p).filter(m=>m.category!=='status'&&mult(m.t,e)>0).map(m=>aiDamage75(p,e,m));}
function aiBest75(p,e){return aiMoves75(p,e).sort((a,b)=>b.d-a.d||b.acc-a.acc)[0]||{d:0,hit:0,acc:1,effect:0,m:null};}
function aiStatusPenalty75(p){return ['sleep','freeze'].includes(p.status?.kind)?.65:p.status?.kind==='paralysis'?.24:p.status?.kind ? .13 : 0;}
function aiMatch75(p,e){
 if(!p||p.hp<=0)return -Infinity;
 if(!e)return p.hp/maxhp(p);
 const best=aiBest75(p,e),threat=aiBest75(e,p),out=best.d/Math.max(1,e.hp),inc=threat.d/Math.max(1,p.hp);
 const fast=movePriority12(best.m)>movePriority12(threat.m)||(movePriority12(best.m)===movePriority12(threat.m)&&battleSpeed12(p)>=battleSpeed12(e));
 return 1.7*Math.min(1.7,out)-1.35*Math.min(1.8,inc)+.26*p.hp/maxhp(p)+(best.effect>=2?.19:best.effect===0?-.45:best.effect<1?-.12:0)+(threat.effect>=2?-.18:threat.effect<1?.12:0)+(fast&&out>=.85?.32:0)-aiStatusPenalty75(p);
}
function aiProtected75(p,e,side){const b=state.battle;return side==='ally'&&b?.enemy===e&&b.kind==='wild'&&!b.journeyTrainer&&state.settings.autoCapture&&CAPTURE_ELIGIBLE_BASE18(e);}
function aiCaptureMove75(p,e,ranked){
 const limit=Math.max(1,Math.floor(maxhp(e)*captureHpLimit18(e)/100)),goal=Math.max(1,e.hp-limit);
 if(e.hp<=limit)return null;
 const candidates=ranked.filter(x=>x.m.category!=='status').map(x=>Object.assign(x,aiDamage75(p,e,x.m)));
 const reach=candidates.filter(x=>x.hit>=goal*.85&&x.high<e.hp);
 if(reach.length)return reach.sort((a,b)=>b.acc-a.acc||Math.abs(a.hit-goal)-Math.abs(b.hit-goal))[0].m;
 // If no attack can safely reach the threshold, chip down rather than stall. Legacy protection retains 1 PV.
 const chip=candidates.filter(x=>x.high<e.hp&&x.d>=goal*.32);
 if(chip.length&&aiBest75(e,p).d<p.hp*.55)return chip.sort((a,b)=>b.d-a.d)[0].m;
 return null;
}
chooseAutoMove=function(p,e,side='ally'){
 syncActive39();
 const mode=side==='ally'?state.tactics39.mode:'balanced',best=aiBest75(p,e),incoming=aiBest75(e,p);
 const context={incoming:incoming.d,best:best.d};
 const ranked=getMoves(p).map(m=>({m,score:score39(p,e,m,mode,context)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 if(aiProtected75(p,e,side)){const safe=aiCaptureMove75(p,e,ranked);if(safe)return safe;}
 return ranked[0]?.m||fallback39;
};
chooseBestSwitch=function(e=null,exclude=null){return state.team.filter(p=>p.hp>0&&p.uid!==exclude).map(p=>({p,s:aiMatch75(p,e)})).sort((a,b)=>b.s-a.s)[0]?.p||null;};
function aiSwitchWorth75(p,next,e,mode){
 if(!p||!next||!e||next.hp<=0)return false;
 const atk=aiBest75(p,e),threat=aiBest75(e,p),nextThreat=aiBest75(e,next);
 const speed=movePriority12(atk.m)>movePriority12(threat.m)||(movePriority12(atk.m)===movePriority12(threat.m)&&battleSpeed12(p)>=battleSpeed12(e));
 if(speed&&atk.hit>=e.hp*1.1&&atk.acc>=.8)return false;
 const safe=nextThreat.d<next.hp*.56;
 const urgent=threat.d>=p.hp*.65||p.hp/maxhp(p)<.25||aiStatusPenalty75(p)>=.65;
 const difference=aiMatch75(next,e)-aiMatch75(p,e);
 return safe&&difference>(urgent?.40:mode==='safe'?.72:1.02)&&(urgent||atk.effect<1||threat.effect>1||aiBest75(next,e).d>atk.d*1.7);
}
function aiLead75(b){
 if(!b||b.turn!==0||b.autoSwitchCount>0||!state.tactics39.autoLead)return;
 const next=chooseBestSwitch(b.enemy);
 if(next&&next.uid!==state.active){state.active=next.uid;syncActive39();addLog(DB[next.n].name+' escolhido para iniciar o confronto pela cobertura e PV.');}
}
// Scheduler runs this AFTER the existing capture/stock checks. Initial lead is chosen before both moves.
tacticalSwitch11=function(p,e){
 const b=state.battle;if(!b||!p||!e)return null;
 if(b.turn===0&&state.tactics39.autoLead){aiLead75(b);return null;}
 if(state.tactics39.mode==='offense'||(b.autoSwitchCount||0)>=2||(b.lastAutoSwitchTurn!=null&&b.turn-b.lastAutoSwitchTurn<3)||aiProtected75(p,e,'ally')&&captureHpReady18(e))return null;
 const next=chooseBestSwitch(e,p.uid);
 return aiSwitchWorth75(p,next,e,state.tactics39.mode)?next:null;
};
// Campaign reserves use the exact species/levels and one persistent instance each. b.index remains
// the real slot for the existing save validator; defeated slots are tracked independently.
function aiRoster75(b){
 const g=campaignBattle(b);if(!g)return null;
 let r=b.aiRoster75;
 if(r&&Array.isArray(r.reserve)&&r.reserve.length===g.team.length&&Array.isArray(r.defeated)){
   // Validate restored slots without touching legal reserve HP/status. Invalid slots cannot be resurrected.
   r.defeated=[...new Set(r.defeated.filter(i=>Number.isInteger(i)&&i>=0&&i<g.team.length&&(i!==b.index||b.enemy.hp<=0)))];
   r.reserve=r.reserve.map((p,i)=>{
     if(i===b.index||r.defeated.includes(i))return null;
     const pair=g.team[i];
     if(!p||p.n!==pair[0]||p.lv!==pair[1]||typeof p.uid!=='string'||p.uid===b.enemy.uid||!Number.isFinite(p.hp)||p.hp<=0||p.shiny){if(!r.defeated.includes(i))r.defeated.push(i);return null;}
     p.hp=Math.min(p.hp,maxhp(p));return p;
   });
   r.switches=Math.max(0,Math.min(2,Number(r.switches)||0));
   r.lastSwitch=Number.isFinite(r.lastSwitch)?r.lastSwitch:-99;
   return r;
 }
 r={reserve:g.team.map(([n,lv],i)=>i>b.index?makeCampaignOpponent30(n,lv,b.kind,b.stage):null),defeated:Array.from({length:b.index},(_,i)=>i),switches:0,lastSwitch:-99};
 b.aiRoster75=r;window.PokemonLacosEnemy284?.initReserve(b,r);return r;
}
function aiSendOut75(b,i){
 const r=aiRoster75(b),p=r?.reserve[i];if(!p||p.hp<=0)return false;
 b.enemy=p;b.index=i;r.reserve[i]=null;ensureBattle12State();
 b.stages.enemy=freshBattleStages12().enemy;b.lastEnemyMove=null;seen(p.n);return true;
}
const stagesBase75=battleStages11;
battleStages11=function(p){
 if(state.battle&&p&&p.uid!==state.battle.enemy.uid&&p.uid!==current()?.uid)return freshBattleStages12().ally;
 return stagesBase75(p);
};
function aiEnemyChoice75(b,p){
 const r=aiRoster75(b);if(!r||r.switches>=2||b.turn-r.lastSwitch<4)return -1;
 const opts=r.reserve.map((e,i)=>({e,i})).filter(x=>x.e?.hp>0).sort((a,c)=>aiMatch75(c.e,p)-aiMatch75(a.e,p));
 return opts.length&&aiSwitchWorth75(b.enemy,opts[0].e,p,'balanced')?opts[0].i:-1;
}
function aiEnemySwitch75(b,i){
 const r=aiRoster75(b),old=b.enemy,slot=b.index;
 if(!aiSendOut75(b,i))return false;
 r.reserve[slot]=old;r.switches++;r.lastSwitch=b.turn;
 addLog(campaignBattle(b).leader+' recolheu '+DB[old.n].name+' e enviou '+DB[b.enemy.n].name+' para melhorar o confronto.');
 return true;
}
// Swap consumes the opponent's action, so only the ally attacks on that round.
attack=function(){
 const b=state.battle;if(!b||busy||b.paused||!current()||current().hp<=0)return;
 ensureBattle12State();aiLead75(b);
 const swap=aiEnemyChoice75(b,current());
 if(swap<0||!aiEnemySwitch75(b,swap))return attack39();
 b.turn=(b.turn||0)+1;ensureProfile();state.profile.metrics.battleTurns++;
 busy=true;attackFlash=true;enemyFlash=false;allyHit=false;
 const e=b.enemy,p=current(),m=chooseAutoMove(p,e,'ally'),res=performActor12('ally',b,m,p.uid);
 if(res.stop)return;
 finishRound12(b,e);
};
// The normal campaign wrapper still handles defeat, final reward, badges, journey, and Master Ball.
const campaignFinishBase75=finishCampaignBattle;
finishCampaignBattle=function(win,b,p){
 const g=campaignBattle(b);if(!g||!win)return campaignFinishBase75(win,b,p);
 const r=aiRoster75(b);
 if(!r.defeated.includes(b.index))r.defeated.push(b.index);
 const live=r.reserve.map((e,i)=>({e,i})).filter(x=>x.e?.hp>0);
 if(!live.length){b.index=g.team.length-1;return campaignFinishBase75(true,b,p);}
 state.settings.chain=false;state.profile.metrics.knockouts++;awardTeamXP(p,18+b.enemy.lv*10);addBond108(p,2);
 const next=live.sort((a,c)=>aiMatch75(c.e,p)-aiMatch75(a.e,p))[0];
 aiSendOut75(b,next.i);b.autoSwitchCount=0;b.lastAutoSwitchTurn=-1;b.lastAllyMove=null;r.lastSwitch=b.turn;
 b.paused=false;busy=false;
 addLog(g.leader+' enviou '+DB[b.enemy.n].name+'! ('+(r.defeated.length+1)+'/'+g.team.length+')');
 save();render();schedule();
};
// Keep roster indicator based on defeated count, not index after strategic switches.
const arenaAiBase75=arena;
arena=function(){
 let html=arenaAiBase75();const b=state.battle,g=campaignBattle(b),r=b?.aiRoster75;
 if(g&&r){const prior=g.leader+' · '+(b.index+1)+'/'+g.team.length,fresh=g.leader+' · '+(r.defeated.length+1)+'/'+g.team.length;html=html.replace(prior,fresh).replace(/(\bPokémon\s+)\d+\s*\/\s*\d+/i,'$1'+(r.defeated.length+1)+'/'+g.team.length);}
 return html;
};
const tacticsPanelBase75=tacticsPanel39;
tacticsPanel39=function(){return tacticsPanelBase75().replace('Equilibrada: dano e sobrevivência. Ofensiva: sem trocas preventivas. Conservadora: prioriza precisão e recuperação.','Equilibrada: avalia tipos, golpes, velocidade e risco. Ofensiva: sem trocas preventivas. Conservadora: prioriza precisão, sobrevivência e recuperação. Líderes e Liga também escolhem golpes e podem trocar seus próprios Pokémon, sem recuperar PV durante a batalha.');};
window.PokemonLacosTactics75={match:aiMatch75,best:aiBest75,switchWorth:aiSwitchWorth75,roster:aiRoster75,enemySwitch:aiEnemySwitch75};
