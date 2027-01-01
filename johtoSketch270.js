'use strict';
// Private Johto owned-SMEARGLE trial. No enemy repertoire deployment, no
// copying in raids/duplas, no TM conversion, no synthetic damage, no release.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const scoped=(a,e,b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token&&a===current()&&e===b.enemy&&sketchSpecies270(a)&&ownsMon79(a);
 const waitMove={id:'wait-sketch270',name:'Aguardar Esboço',category:'status',t:'N',basePower:0,power:0,accuracy:1};
 const canWait=(a,e,b)=>scoped(a,e,b);
 function opportunity(a,e,b=state.battle){
  if(!scoped(a,e,b)||a.hp<=0||e.hp<=0||SAVE99.blocked)return null;
  const r=ensureMonMoves79(a),q=sketchState270(a);
  if(!q.pending||!q.armed||!r.equipped.includes('sketch')||window.PokemonLacosControl250?.taunted(a,b))return null;
  const v=b.volatile254,x=v?.last?.enemy,id=x?.id;
  if(v?.entrants?.enemy!==e.uid||x?.uid!==e.uid||!Number.isInteger(x.turn)||x.turn<0||x.turn>b.turn||!sketchCopyable270(id)||r.learned.includes(id)||!naturalAllowed158(a,id))return null;
  // A true prior attack was recorded only by the actual performed actor
  // / missed accuracy path. It must still belong to the enemy's repertoire.
  if(!getMoves(e).some(m=>m.id===id))return null;
  return {id,milestone:q.pending,sourceSpecies:e.n,sourceUid:e.uid,sourceTurn:x.turn,route:String(state.route||''),encounter:String(b.johtoField233?.token||[e.uid,b.journeyIndex??'wild',b.kind].join(':'))};
 }
 function execute(a,e,b=state.battle){
  const source=opportunity(a,e,b);
  if(!source){addLog('Esboço aguardou uma técnica válida; a oportunidade foi preservada.');return false;}
  const old=copy(a.moves79),oldQ=copy(a.sketch270),raw=readRaw99(KEY),r=a.moves79,q=a.sketch270,slot=r.equipped.indexOf('sketch');
  // The same opportunity is committed with its exact active slot, consumed
  // record, and provenance. A save failure restores the prior pair.
  const ids=r.equipped.slice();ids[slot]=source.id;
  q.past.push({milestone:source.milestone,id:source.id,sourceSpecies:source.sourceSpecies,sourceUid:source.sourceUid,sourceTurn:source.sourceTurn,route:source.route,encounter:source.encounter});
  q.pending=null;q.armed=false;r.learned=r.learned.filter(id=>id!=='sketch').concat(source.id);r.equipped=ids;r.manualSlots264=true;
  try{
   save();const check=parseSave99(readRaw99(KEY)),mon=[...(check?.team||[]),...(check?.box||[])].find(p=>p.uid===a.uid);
   if(SAVE99.detail||!mon||JSON.stringify(mon.sketch270)!==JSON.stringify(q)||JSON.stringify(mon.moves79?.equipped)!==JSON.stringify(ids)||!mon.moves79?.learned.includes(source.id)||mon.moves79?.learned.includes('sketch'))throw Error('Esboço não confirmado');
  }catch(_){
   a.moves79=old;a.sketch270=oldQ;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);
   addLog('Esboço não pôde ser salvo. A oportunidade foi preservada.');return false;
  }
  addLog(DB[a.n].name+' copiou permanentemente '+MOVE_DB_12[source.id].name+' de '+DB[e.n].name+'.');
  return true;
 }
 const canBase=canUseMove11;
 canUseMove11=function(a,e,m){
  if(!scoped(a,e))return canBase(a,e,m);
  if(m?.id==='sketch')return !!opportunity(a,e);
  // Waiting is re-evaluated at action time so a faster rival may have
  // revealed a perfectly valid attack during the current round.
  if(m?.id===waitMove.id)return false;
  return canBase(a,e,m);
 };
 const chooseBase=chooseAutoMove;
 chooseAutoMove=function(a,e,side='ally'){
  if(!scoped(a,e))return chooseBase(a,e,side);
  const forced=window.PokemonLacosVolatile254?.forced(a,state.battle,busy?state.battle.turn:state.battle.turn+1);
  if(forced)return forced;
  if(opportunity(a,e))return {...MOVE_DB_12.sketch};
  const m=chooseBase(a,e,side);
  if(m&&m.id!=='emergency-bite'&&m.id!=='sketch')return m;
  return {...waitMove};
 };
 const hitBase=hit;
 hit=function(a,e,t,power,name,m,...rest){
  if(!scoped(a,e)||m?.id!=='sketch'||!m.johtoOnly234)return hitBase(a,e,t,power,name,m,...rest);
  execute(a,e);
  return {d:0,m:1,critical:false};
 };
 function toggle(uid){
  const p=allMons().find(p=>p.uid===uid);
  if(!sketchSpecies270(p)||!canEditMoves79(p)||SAVE99.blocked)return false;
  const r=ensureMonMoves79(p),q=sketchState270(p);if(!q.pending||!r.equipped.includes('sketch'))return false;
  const old=q.armed,raw=readRaw99(KEY);q.armed=!old;
  try{
   save();const check=parseSave99(readRaw99(KEY)),mon=[...(check?.team||[]),...(check?.box||[])].find(x=>x.uid===p.uid);
   if(SAVE99.detail||mon?.sketch270?.armed!==!old||mon.sketch270.pending!==q.pending)throw Error('Esboço não salvo');
  }catch(_){q.armed=old;p.sketch270=q;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível salvar a preparação.');return false;}
  notify(q.armed?'Próxima cópia preparada.':'Próxima cópia cancelada.');render();return true;
 }
 const actionBase=action;
 action=function(el){
  if(el?.dataset?.act==='sketchPrepare270'){return toggle(el.dataset.uid);}
  return actionBase(el);
 };
 const pageBase=powers79;
 powers79=function(){
  const p=selectedPowerMon79(),h=pageBase();
  if(!sketchSpecies270(p))return h;
  const q=sketchState270(p),r=ensureMonMoves79(p),can=canEditMoves79(p)&&q.pending&&r.equipped.includes('sketch');
  const label=q.pending?'Marco Nv. '+q.pending+(q.armed?' · preparada':' · não preparada'):'Sem oportunidade atual';
  const next=SKETCH_MILESTONES270.find(n=>n>q.seen);
  const history=q.past.length?'<details><summary>Cópias permanentes · '+q.past.length+'</summary>'+q.past.map(x=>'<p>'+esc(MOVE_DB_12[x.id].name)+' · '+esc(DB[x.sourceSpecies].name)+' · Nv. '+x.milestone+'</p>').join('')+'</details>':'';
  const card='<aside class="power-note79"><div><b>Esboço · cópia permanente</b><p>'+label+(next?' · próximo marco Nv. '+next:'')+'</p><p>Prepare uma única cópia. Smeargle substituirá o slot Esboço pelo último golpe elegível realmente utilizado pelo adversário. Golpes já conhecidos ou acima do nível não gastam a oportunidade. Não funciona em raids nem duplas.</p>'+history+'</div>'+(q.pending?'<button data-act="sketchPrepare270" data-uid="'+esc(p.uid)+'" '+(!can?'disabled':'')+'>'+(q.armed?'Cancelar preparação':'Preparar próxima cópia')+'</button>':'')+'</aside>';
  return h.replace('</header><section class="power-guide92','</header>'+card+'<section class="power-guide92');
 };
 const duoBase=duoAct98;
 duoAct98=function(order){
  if(sketchSpecies270(order?.a)&&(!order.m||order.m.id==='sketch'||order.m.johtoOnly234&&order.m.basePower===0)){if(order.a.hp>0)duoLog98(duoName98(order.a)+' · sem técnica compatível com o ensaio de duplas. Esboço não é consumido.');return;}
  return duoBase(order);
 };
 window.PokemonLacosSketch270=Object.freeze({canWait,opportunity});
})();
