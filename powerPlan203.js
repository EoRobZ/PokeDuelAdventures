'use strict';
// Team move preparation. Existing learned moves only, explicit
// preview and atomic apply, never consumes TMs or changes manual slots silently.
(function(){
 let pending=null;
 const options={ignoreStages:true,ignoreCampaign:true,weather:'Nublado',roll:92};
 function target203(){
  if(!publicKanto335(state)&&window.PokemonLacosDev184Enabled===true&&window.PokemonLacosAdvisor202?.target){const t=window.PokemonLacosAdvisor202.target();if(t)return t;}
  const d=stageDescriptor13();
  if(d.type==='gym'||d.type==='league'){
   const g=(d.type==='gym'?GYMS:LEAGUE)[d.index];
   return g?.team?.length?{id:d.key,name:g.leader,kind:d.type,index:d.index,team:g.team}:null;
  }
  if(state.campaign.badges===8&&state.campaign.league===5&&state.story97?.returned&&!state.story97.finalWon&&typeof FINAL_ROSTER99!=='undefined')return {id:'final',name:'O último chamado',kind:'final',index:0,team:FINAL_ROSTER99};
  // Endgame (or completed story): use a stable union of the current habitat's
  // known ordinary adversaries, not weather-dependent selection or luck.
  const r=route();if(!r)return null;
  const pool=[...new Set([...(r.day||[]),...(r.night||[]),...(r.rain||[])])].filter(n=>DB[n]&&!LEGENDARY_IDS_13.has(n)&&n!==149&&!isPatrolFossil129(n)&&storyWildUnlocked143(n,state));
  const lv=Math.max(1,Math.min(100,Math.round(((r.level?.[0]||10)+(r.level?.[1]||10))/2)));
  return pool.length?{id:'habitat:'+r.id,name:'Habitat atual · '+(r.name||r.id),kind:'habitat',index:0,team:pool.map(n=>[n,lv])}:null;
 }
 function foe203(n,lv,i,target){
  const iv=target.kind==='final'?21:Math.min(31,12+target.index*2+(target.kind==='league'?8:0));
  const m={uid:'moveplan203'+i,n,lv,hp:1,xp:0,shiny:false,bond:0,status:null,ivs:{hp:iv,atk:iv,def:iv,spa:21,spd:21,spe:21},evs:Object.fromEntries(STAT_KEYS73.map(k=>[k,0])),nature27:target.kind==='final'?'neutral':challengeMeta30(target.kind,target.index)[1]};
  m.hp=maxhp(m);return m;
 }
 function evaluate203(p,m,foes){
  if(!m||m.category==='status'||!isDamageMove79(m.id))return null;
  const multihit=Array.isArray(m.hits)?(m.hits[0]+m.hits[1])/2:(Number(m.hits)||1);
  const atk=copy(p);atk.hp=maxhp(atk);atk.status=null;
  const scores=foes.map(e=>Math.min(1.5,damageCore74(atk,e,m,options).d*Math.max(1,multihit)*moveAccuracyD74(atk,e,m,options)/maxhp(e)));
  const avg=scores.reduce((x,y)=>x+y,0)/Math.max(1,scores.length),penalty=m.recoil?.85:1;
  return {id:m.id,t:m.t,scores,avg:avg*penalty,penalty};
 }
 function proposal203(p,foes){
  const record=p.moves79;
  if(!record||!Array.isArray(record.learned)||!Array.isArray(record.equipped)||!validSlotSet264(p,record,record.equipped))return null;
  const valid=moveIds79(record.learned),goal=shortSlots264(p)?record.equipped.length:4;if(valid.length<goal||!record.equipped.every(x=>valid.includes(x)))return null;
  const all=valid.map(id=>evaluate203(p,MOVE_DB_12[id],foes)).filter(Boolean),existing=all.filter(x=>record.equipped.includes(x.id));
  if(!all.length)return null;
  // Keep one existing useful recovery or tactical status slot; don't replace
  // the player's chosen control with damage if it may be strategically useful.
  const useful=goal>1&&record.equipped.find(id=>{const m=MOVE_DB_12[id];return m?.category==='status'&&(m.drain<0||m.stages||m.effect);});
  const wanted=useful?Math.max(0,goal-1):goal,selected=[],covered=foes.map(()=>0);
  while(selected.length<Math.min(wanted,all.length)){
   let best=null,score=-Infinity;
   for(const c of all){
    if(selected.includes(c))continue;
    const gain=c.scores.reduce((s,v,i)=>s+Math.max(0,v*c.penalty-covered[i]),0);
    const value=gain*2.5+c.avg+(selected.some(x=>x.t===c.t)?0:.08)+(record.equipped.includes(c.id)?.035:0);
    if(value>score){best=c;score=value;}
   }
   if(!best)break;selected.push(best);best.scores.forEach((v,i)=>covered[i]=Math.max(covered[i],v*best.penalty));
  }
  const ids=selected.map(x=>x.id);if(useful&&!ids.includes(useful))ids.push(useful);
  for(const id of [...record.equipped,...valid])if(ids.length<goal&&!ids.includes(id))ids.push(id);
  if(ids.length!==goal||!validSlotSet264(p,record,ids))return null;
  const calc=arr=>foes.map((_,i)=>Math.max(0,...arr.map(x=>x.scores[i]*x.penalty)));
  const old=calc(existing),next=calc(all.filter(x=>ids.includes(x.id)));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  if(sum(next)<=sum(old)*1.02||ids.every(id=>record.equipped.includes(id)))return null;
  return {uid:p.uid,name:DB[p.n].name,before:record.equipped.slice(),after:ids,oldScore:old,newScore:next};
 }
 function safe203(){return tab==='team'&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked&&!window.fieldActive192?.()&&!window.PokemonLacosIdle177?.pending?.()&&!storyActivity128();}
 function inspect203(){
  if(!safe203())return null;const target=target203();if(!target?.team?.length)return null;
  const foes=target.team.map(([n,lv],i)=>foe203(n,lv,i,target));
  const plans=state.team.filter(p=>canEditMoves79(p)&&eligible39(p)).map(p=>proposal203(p,foes)).filter(Boolean);
  return {target:target.name,stage:target.id,plans};
 }
 const names203=ids=>ids.map(id=>esc(MOVE_DB_12[id]?.name||id)).join(' · ');
 const tiles203=ids=>ids.map(id=>'<span class="power-plan-tile203">'+skillIcon159(id,'power-plan-icon203')+'<span>'+esc(MOVE_DB_12[id]?.name||id)+'</span></span>').join('');
 function preview203(){
  const p=inspect203();if(!p?.plans.length){notify('Os golpes atuais já oferecem boa cobertura ou a equipe não está disponível.');return false;}
  pending={owner:state,source:JSON.stringify(state),plan:copy(p)};
  showModal('<section class="power-plan-dialog203"><span class="eyebrow">PREPARAÇÃO DA EQUIPE</span><h2>Golpes para '+esc(p.target)+'</h2><p>Apenas poderes já aprendidos. Não usa TMs, moedas nem itens; você pode manter seus golpes atuais.</p>'+p.plans.map(x=>'<article class="power-plan-mon203"><b>'+esc(x.name)+'</b><small>Atuais: '+names203(x.before)+'</small><div class="power-plan-grid203" aria-label="Golpes recomendados">'+tiles203(x.after)+'</div></article>').join('')+'<div class="row"><button class="primary" data-act="powerApply203">Aplicar golpes recomendados</button><button data-act="cancel">Cancelar</button></div></section>');return true;
 }
 function apply203(){
  const q=pending;pending=null;const p=inspect203();
  if(!q||q.owner!==state||q.source!==JSON.stringify(state)||!p||JSON.stringify(q.plan)!==JSON.stringify(p)||!p.plans.length){notify('A equipe ou o desafio mudou. Gere uma nova prévia.');closeModal();return false;}
  const before=copy(state),raw=readRaw99(KEY);
  try{
   for(const x of p.plans){
    const mon=state.team.find(z=>z.uid===x.uid),r=mon?.moves79;
    if(!canEditMoves79(mon)||!eligible39(mon)||JSON.stringify(r.equipped)!==JSON.stringify(x.before)||!validSlotSet264(mon,r,x.after)||x.after.length!==x.before.length)throw Error('Prévia vencida');
    r.equipped=x.after.slice();if(shortSlots264(mon))r.manualSlots264=true;
   }
   save();const check=parseSave99(readRaw99(KEY));
   if(!check||SAVE99.detail||!p.plans.every(x=>JSON.stringify(check.team.find(z=>z.uid===x.uid)?.moves79?.equipped)===JSON.stringify(x.after))||JSON.stringify(check.items)!==JSON.stringify(before.items)||check.money!==before.money||JSON.stringify(check.moves79?.tm)!==JSON.stringify(before.moves79?.tm))throw Error('Falha de armazenamento');
  }catch(_){
   state=before;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);
   notify('Não foi possível salvar os golpes. A equipe anterior foi preservada.');closeModal();render();return false;
  }
  addLog('Equipe preparada: '+p.plans.length+' companheiro(s) com golpes já conhecidos.');closeModal();notify('Golpes recomendados salvos. Nenhuma TM foi consumida.');render();return true;
 }
 const actionPrior=action;
 action=function(el){
  if(el?.dataset?.act==='powerPlan203')return preview203();
  if(el?.dataset?.act==='powerApply203')return apply203();
  if(el?.dataset?.act==='cancel')pending=null;
  return actionPrior(el);
 };
 const beforeTeam=team;
 team=function(){
  const h=beforeTeam();if(teamSafe63||h.includes('safe-team63'))return h;
  const hero=block154(h,'team-hero47','div').part;
  if(!hero)return h;
  const entry='<div class="power-plan-entry203"><div><b>Preparação dos golpes</b><small>Apenas poderes já aprendidos, sem gastar TMs.</small></div><button data-act="powerPlan203" '+(!safe203()?'disabled':'')+'>Ver sugestões</button></div>';
  return h.replace(hero,()=>hero+entry);
 };
 window.PokemonLacosPower203=Object.freeze({inspect:()=>{const p=inspect203();return p?copy(p):null;}});
})();
