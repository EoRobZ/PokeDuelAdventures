'use strict';
// Centro Pokémon: a single recovery session is independent from navigation.
function recoveryValid90(r){return !!r&&['travel','healed'].includes(r.phase)&&Number.isFinite(r.started90)&&Number.isFinite(r.healAt90)&&Number.isFinite(r.returnAt90)&&r.healAt90>=r.started90&&r.returnAt90>=r.healAt90&&r.returnAt90-r.started90<=15000;}
function recoveryActive90(){return recoveryValid90(state?.recovery90)&&centerVisit===state.recovery90;}
function recoveryTravel90(){return recoveryActive90()&&centerVisit.phase==='travel';}
function recoveryEditBlocked90(){return recoveryTravel90();}
function restoreRecovery90(){
 if(!state?.team?.length)return false;
 const r=state.recovery90;
 if(!recoveryValid90(r)){if(r)delete state.recovery90;if(centerVisit?.started90!=null){centerVisit=null;if(tab==='center')tab='adventure';}return false;}
 if(state.battle){delete state.recovery90;centerVisit=null;return false;}
 if(centerVisit!==r){centerVisit=r;if(tab==='adventure')tab='center';}
 return true;
}
const normalizeRecoveryBase90=normalize;
normalize=function(s){const out=normalizeRecoveryBase90(s);if(!recoveryValid90(out.recovery90)||out.battle)delete out.recovery90;return out;};
const visitCenterBase90=visitCenter;
visitCenter=function(resume=false){
 if(state.battle||busy||!state.team.length)return;
 if(restoreRecovery90()){schedule();return;}
 clearTimeout(timer);timer=null;
 const started=Date.now(),time=Math.max(2800,Math.round(3600/state.speed)),after=Math.max(1400,Math.round(1800/state.speed));
 const origin=tab==='center'?'adventure':tab;
 const r={phase:'travel',resume:true,returnTab66:origin,postgame90:postgameStop66(),started90:started,healAt90:started+time,returnAt90:started+time+after};
 centerVisit=state.recovery90=r;
 if(origin==='adventure')tab='center';
 addLog('A equipe está a caminho do Centro Pokémon.');
 save();render();schedule();
};
function completeRecovery90(r){
 if(!recoveryActive90()||centerVisit!==r||r.phase!=='travel')return;
 const cured=state.team.filter(p=>p.status).length;
 state.team.forEach(p=>{p.hp=maxhp(p);p.status=null;});
 if(!current()||current().hp<=0)state.active=state.team.find(p=>p.hp>0)?.uid||state.team[0]?.uid;
 ensureProfile();state.profile.metrics.heals++;state.profile.metrics.statusCured+=cured;
 r.phase='healed';r.returnAt90=Math.max(Date.now()+Math.max(1400,Math.round(1800/state.speed)),r.healAt90+Math.max(1400,Math.round(1800/state.speed)));
 // On a long-offline reload, the recovery phase is still valid and the celebration is short.
 r.started90=Math.max(r.started90,r.returnAt90-10000);
 r.healAt90=Math.max(r.healAt90,r.started90);
 addLog('Enfermeira: PV restaurados e condições de status curadas!');
 save();render();schedule();
}
function finishRecovery90(r){
 if(!recoveryActive90()||centerVisit!==r||r.phase!=='healed')return;
 if(tab==='center')tab='adventure';
 centerVisit=null;delete state.recovery90;
 const editing=!!r.postgame90||tab==='team'||teamReturn46||(tab==='powers'&&typeof safePowers79!=='undefined'&&safePowers79);
 if(state.journey)state.journey.paused=editing;
 state.settings.chain=!editing;
 addLog('Equipe recuperada. Retomando o percurso automaticamente.');
 save();render();schedule();
}
const scheduleRecoveryBase90=schedule;
schedule=function(){
 if(!restoreRecovery90())return scheduleRecoveryBase90();
 const r=centerVisit;
 clearTimeout(timer);timer=null;++scheduleToken14;
 if(state.battle||busy)return;
 const next=r.phase==='travel'?r.healAt90:r.returnAt90;
 timer=setTimeout(()=>{timer=null;if(!recoveryActive90()||centerVisit!==r)return;if(r.phase==='travel')completeRecovery90(r);else finishRecovery90(r);},Math.max(20,next-Date.now()));
};
const centerVisualBase90=centerPage;
centerPage=function(){
 const r=centerVisit,elapsed=recoveryActive90()?Math.max(0,Date.now()-r.started90):0;
 let h=centerVisualBase90();
 if(!recoveryActive90())return h;
 // Same approved art and calibrated six socket coordinates, in a camera layer. The viewport is 3:2.
 h=h.replace('<img class="center-background66"','<div class="center-camera90" style="--elapsed90:'+Math.min(12000,elapsed)+'ms"><img class="center-background66"');
 h=h.replace('<div class="center-phase66">','</div><div class="center-phase66">');
 h=h.replace('class="center-machine66"','class="center-machine66 center-close90"');
 h=h.replace(/--recovery-time:(\d+)ms/g,(_,d)=>'--recovery-time:'+d+'ms;--elapsed90:'+Math.min(12000,elapsed)+'ms');
 h=h.replace(/--delay:(\d+)ms/g,(_,d)=>'--delay:'+(Number(d)+420-elapsed)+'ms');
 h=h.replace(/--glow-delay:(\d+)ms/g,(_,d)=>'--glow-delay:'+(Number(d)+420-elapsed)+'ms');
 h=h.replace('class="center-card center61 center66 ','class="center-card center61 center66 center-card90 ');
 return h;
};
const renderRecoveryBase90=render;
render=function(){
 const out=renderRecoveryBase90();
 if(recoveryActive90()){
  const live=$('liveText66'),r=centerVisit;
  if(live)live.textContent=(r.phase==='travel'?'Centro Pokémon · recuperação em andamento':'Centro Pokémon · equipe recuperada')+(tab==='center'?'':' · você pode continuar navegando');
 }
 return out;
};
const teamNoticeBase90=teamNotice63;teamNotice63=function(){if(!recoveryTravel90())return teamNoticeBase90();return '<section class="team-notice46 team-guard63"><div><b>Recuperação em andamento</b><p>Você pode consultar a equipe e a reserva normalmente. As alterações de integrantes ficam disponíveis automaticamente assim que terminar a cura.</p></div></section>';};
window.PokemonLacosRecovery90={active:recoveryActive90,healing:recoveryTravel90};
restoreRecovery90();
