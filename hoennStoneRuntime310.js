'use strict';
(function(){
 if(!hoennStoneFlag310())return;
 if(KEY!=='pokemon-lacos-hoenn-unified-314-private-v1'&&!(window.PokemonLacosUnified315===true&&KEY==='pokemon-lacos-hoenn-unified-315-private-v1')&&!(window.PokemonLacosRare317===true&&KEY==='pokemon-lacos-hoenn-rare-317-private-v1')&&!(window.PokemonLacosRare322===true&&KEY==='pokemon-lacos-hoenn-rare-322-private-v1')&&!(window.PokemonLacosShedShell322===true&&KEY==='pokemon-lacos-hoenn-shed-shell-322-private-v1')&&!(window.PokemonLacosComposed322===true&&KEY==='pokemon-lacos-hoenn-composed-322-private-v1')&&!(window.PokemonLacosUnified326===true&&KEY==='pokemon-lacos-hoenn-integrated-326-private-v1')&&!(window.PokemonLacosUnified331===true&&KEY==='pokemon-lacos-hoenn-own-entry-331-private-v1')&&!(window.PokemonLacosUnified334===true&&KEY==='pokemon-lacos-hoenn-johto-rehearsal-334-private-v1')&&!(window.PokemonLacosUnified348===true&&KEY==='pokemon-lacos-previa-johto-robson-352-v1'))throw Error('DEV310 isolated save required');
 const baseStone=useStoneEvolution;
 const active=()=>state.activeRegion188==='hoenn';
 const quiet=()=>active()&&hoennWattson276(state)&&window.PokemonLacosDuelReady298===true&&(!hoennLeague303(state)||window.PokemonLacosLeagueReady303===true)&&valid(state)&&!SAVE99.blocked&&!busy&&!state.battle&&!centerVisit&&!state.field192?.job&&!hoennFieldActive290(state)&&!hoennRevisitState286(state)&&!state.idle177?.queued&&state.settings.chain===false&&state.journey.paused===true;
 const safe=p=>quiet()&&!evolutionBlocked172(p);
 for(const [from,r] of Object.entries(HOENN_STONE310))STONE_EVOS_10[from]={item:r.item,to:r.to};
 function perform(uid,item){
  const p=allMons().find(x=>x.uid===uid);
  const r=HOENN_STONE310[p?.n];if(!r||item!==r.item||!safe(p)||!Number.isSafeInteger(state.items[item])||state.items[item]<=0)return false;
  const source=hoennStoneRecord310(p,state);
  if(!source||(state.hoenn260.stone310||[]).some(q=>q.uid===uid))return false;
  const raw=readRaw99(KEY),before=copy(state),oldLog=log.slice(),stock=state.items[item];
  if(!raw||!parseSave99(raw))return false;
  const q={version:1,seq:(state.hoenn260.stone310||[]).length+1,owner:state.profile.id,uid,from:p.n,to:r.to,item,at:Date.now(),level:p.lv,stockBefore:stock,stockAfter:stock-1,source};
  try{
   (state.hoenn260.stone310??=[]).push(q);
   if(!baseStone(uid,item)||p.n!==r.to||state.items[item]!==stock-1||!valid(state))throw Error('invalid evolution');
   save();
   const persisted=parseSave99(readRaw99(KEY)),same=hoennStoneEq310;
   if(!persisted||!same(persisted.hoenn260.stone310.at(-1),q)||persisted.items[item]!==stock-1||![...persisted.team,...persisted.box].some(m=>m.uid===uid&&m.n===r.to)||!['money','stats','campaign','journey','routeWins','regionRecords196','regionPractice215','captureHistory24'].every(k=>same(before[k],persisted[k])))throw Error('checkpoint');
   render();return true;
  }catch(_){
   state=before;ledgerObject103=state;log=oldLog;
   if(readRaw99(KEY)!==raw)preserve99(KEY,raw);
   render();notify('Evolução não confirmada. A pedra e o companheiro foram preservados.');return false;
  }
 }
 useStoneEvolution=function(uid,item){
  const p=allMons().find(x=>x.uid===uid);
  if(hoennStoneRule310(p))return perform(uid,item);
  return baseStone(uid,item);
 };
 const oldBlocked=evolutionBlocked172;
 evolutionBlocked172=function(p){
  const out=oldBlocked(p);if(out)return out;
  if(HOENN_STONE310[p?.n]&&(!active()||!hoennWattson276(state)||state.settings.chain!==false||!state.journey.paused||state.field192?.job||hoennRevisitState286(state)))return 'Pause a campanha e conclua a atividade atual.';
  if(HOENN_STONE310[p?.n]&&!hoennStoneRecord310(p,state))return 'Origem da captura não conferida.';
  return '';
 };
 // The earlier Hoenn sandbox deliberately blocks generic team/training tabs.
 // Expose only this scoped private pilot on its already permitted progression page.
 function eligibleBase(p){return [270,273].includes(p?.n)&&p.originRegion187==='hoenn'&&!!hoennStoneRecord310(p,state,p.n);}
 function familyTraining(p){return p&&[270,271,273,274].includes(p.n)&&p.originRegion187==='hoenn';}
 const priorProgression=progression;
 progression=function(...args){
  const out=priorProgression(...args);
  if(!active()||!hoennWattson276(state))return out;
  const rows=allMons().filter(p=>HOENN_STONE310[p.n]||eligibleBase(p)).map(p=>{
   const r=HOENN_STONE310[p.n];
   if(r)return '<article><b>'+esc(DB[p.n].name)+' · Nv. '+p.lv+'</b><small> → '+esc(DB[r.to].name)+' · '+(state.items[r.item]||0)+' '+esc(ITEMS[r.item].name)+'</small> <button data-act="hoennStoneOpen310" data-uid="'+esc(p.uid)+'" '+(!state.items[r.item]||evolutionBlocked172(p)?'disabled':'')+'>Evoluir</button></article>';
   const job=state.training?.uid===p.uid&&levelSession162(state.training);
   if(job)return '<article><b>'+esc(DB[p.n].name)+'</b><small> · Treino real de nível · '+durationTraining81(remainingTraining81(state.training))+'</small> <button data-act="hoennStoneClaim310" data-uid="'+esc(p.uid)+'" '+(remainingTraining81(state.training)?'disabled':'')+'>Receber experiência</button></article>';
   return '<article><b>'+esc(DB[p.n].name)+' · Nv. '+p.lv+'</b><small> · próximo nível · ₽'+fmt(levelCost162(p.lv))+' · '+durationTraining81(levelDuration162(p.lv)/1000)+'</small> <button data-act="hoennStoneTrain310" data-uid="'+esc(p.uid)+'" '+(!safeTraining81(p)||state.money<levelCost162(p.lv)||p.lv>=levelCap()||evolutionBlocked172(p)?'disabled':'')+'>Treinar nível</button></article>';
  }).join('');
  return out+'<section class="card"><h2>Evolução regional · piloto privado</h2><p>Pedras consumidas somente ao evoluir. A forma inicial alcança a evolução por experiência e treino real. Outras fontes ainda não habilitadas.</p>'+rows+'</section>';
 };
 const oldAction=action;
 action=function(el){
  const d=el?.dataset||{},p=allMons().find(m=>m.uid===d.uid);
  if(d.act==='hoennStoneOpen310'||d.act==='evoOpen172'&&HOENN_STONE310[p?.n])return !!p&&!!HOENN_STONE310[p.n]&&safe(p)&&openItemEvolution172(p);
  if(d.act==='hoennStoneTrain310'){
   if(!p||!eligibleBase(p)||!safe(p)||!safeTraining81(p))return false;
   return startLevel162(p.uid);
  }
  if(d.act==='hoennStoneClaim310'){
   if(!quiet()||!familyTraining(p)||state.training?.uid!==p.uid||!levelSession162(state.training))return false;
   return claimLevel162();
  }
  if(d.act==='stoneEvolve'&&(hoennStoneRule310(p))){
   const done=perform(d.uid,d.item);
   if(done){closeModal();render();notify('Evolução por pedra concluída!');}
   return done;
  }
  return oldAction(el);
 };
 window.PokemonLacosAcqApi310=Object.freeze({ready:true,stone:perform});
 render();
})();
