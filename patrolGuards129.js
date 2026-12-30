'use strict';
// Preserve historic records and encounters; only future field acquisition changes.
const PATROL_FOSSIL_SPECIES129=new Set([140,141,142]);
const isPatrolFossil129=n=>PATROL_FOSSIL_SPECIES129.has(Number(n));
const freePatrolMon129=p=>!!p&&!(typeof patrolBusy129==='function'&&patrolBusy129(p.uid,state));
const patrolMonBusy129=uid=>typeof patrolBusy129==='function'&&patrolBusy129(uid,state);
const filterFossils129=pool=>pool.filter(n=>!isPatrolFossil129(n));
(function installPatrolGuards129(){
 // Route tables are also the source of habitat UI and news. These are not trainer lineups.
 for(const r of ROUTES) for(const k of ['day','night','rain']) if(Array.isArray(r[k])) r[k]=filterFossils129(r[k]);
 const oldRandom=randomPool13;randomPool13=function(r){const pool=filterFossils129(oldRandom(r));return pool.length?pool:[16];};
 const oldNormal=normalPool85;normalPool85=function(r){const pool=filterFossils129(oldNormal(r));return pool.length?pool:[16];};
 const oldRare=rarePool85;rarePool85=function(r){const pool=filterFossils129(oldRare(r));return pool.length?pool:[16];};
 // Do not alter EXPEDITIONS106 or expSpecies106: normalization depends on these
 // to validate historical observations and already-open encounters.
 const oldExpPool=expPool106;expPool106=function(a){return filterFossils129(oldExpPool(a));};
 const oldPage=expeditionPage106;expeditionPage106=function(){
  let h=oldPage();
  for(const a of EXPEDITIONS106)for(const n of expSpecies106(a).filter(isPatrolFossil129)){
   const r=expRecord106(a),seen=r.observed.includes(n),caught=r.captured.includes(n);
   const tile='<span class="'+(seen?'observed':'')+'" title="'+esc(DB[n].name)+(caught?' · capturado':'')+'">'+spr({n},.8)+(caught?'<i>✓</i>':'')+'</span>';
   h=h.replace(tile,seen?tile.replace('title="','title="Registro histórico · '):'');
  }
  return h;
 };
 // A still-running investigation of an old Kabuto bulletin may finish its current
 // battle, but must return rather than generate another encounter.
 const oldSpawn=spawnInvestigation91;spawnInvestigation91=function(x){
  if(x&&isPatrolFossil129(x.n)&&x===investigation91()&&!state.battle&&!busy){x.returnRequested=true;return closeInvestigation91('return');}
  return oldSpawn(x);
 };
 const oldStart=startInvestigation91;startInvestigation91=function(x){return !isPatrolFossil129(x?.n)&&oldStart(x);};
 const oldNurseryChild=nurseryChild;nurseryChild=function(a,b){if((a&&!freePatrolMon129(a))||(b&&!freePatrolMon129(b))||isPatrolFossil129(a?.n)||isPatrolFossil129(b?.n))return 0;const n=oldNurseryChild(a,b);return isPatrolFossil129(n)?0:n;};
 // Existing eggs stay valid; no change to NURSERY_BANNED/validEgg/legacy
 // breeding compatibility used by saved gestation normalization.
 const oldNursery=nurseryAvailable;nurseryAvailable=function(){return oldNursery().filter(p=>freePatrolMon129(p)&&!isPatrolFossil129(p.n));};
 const oldCanReserve=canReserve63;canReserve63=function(p){return freePatrolMon129(p)&&oldCanReserve(p);};
 const oldMove=movable78;movable78=function(p){return freePatrolMon129(p)&&oldMove(p);};
 const oldSell=sellable13;sellable13=function(p){return freePatrolMon129(p)&&oldSell(p);};
 const oldTrade=tradeEligible37;tradeEligible37=function(p){return freePatrolMon129(p)&&oldTrade(p);};
 const oldTrain=safeTraining81;safeTraining81=function(p,...args){return freePatrolMon129(p)&&oldTrain(p,...args);};
 const oldReserve=isReservedAuto93;isReservedAuto93=function(p){return !freePatrolMon129(p)||isPatrolFossil129(p?.n)||oldReserve(p);};
 const oldEligible=eligible39;eligible39=function(p){return freePatrolMon129(p)&&oldEligible(p);};
 const oldPower=availablePower92;availablePower92=function(p){return freePatrolMon129(p)&&oldPower(p);};
 const oldCanPower=canEditMoves79;canEditMoves79=function(p){return freePatrolMon129(p)&&oldCanPower(p);};
 const oldTrainingEligible=trainingEligible49;trainingEligible49=function(){return oldTrainingEligible().filter(freePatrolMon129);};
 const oldStone=useStoneEvolution;useStoneEvolution=function(uid,...v){return !patrolMonBusy129(uid)&&oldStone(uid,...v);};
 const oldMed=useStatusMedicine;useStatusMedicine=function(uid,...v){return !patrolMonBusy129(uid)&&oldMed(uid,...v);};
 const blockedActions=new Set(['active','equip27','link27','stoneEvolve','medicine','trade37','train','deposit','withdraw','nurseryFeed','nurseryRemove']);
 const oldAction=action;action=function(el){
  const d=el?.dataset||{};
  if(blockedActions.has(d.act)&&patrolMonBusy129(d.uid)){notify('Este companheiro está em patrulha. Aguarde o retorno antes de realizar esta ação.');return false;}
  return oldAction(el);
 };
 // Specific in-project hints agree with actual acquisition, rather than implying wild.
 const hint=n=>Number(n)===141?'Evolua Kabuto (nível 40). Kabuto é restaurado com fóssil obtido em Patrulha.':Number(n)===140?'Patrulha: encontre o Fóssil Domo. Restaure Kabuto no laboratório genético.':'Patrulha: encontre o Âmbar Antigo. Restaure Aerodactyl no laboratório genético.';
 const oldHabitat=expHabitatHint106;expHabitatHint106=function(n){return isPatrolFossil129(n)?'':oldHabitat(n);};
 const oldDex=dexDetails50;dexDetails50=function(n){const out=oldDex(n);if(out!==false&&isPatrolFossil129(n)){const m=$('modal');m.innerHTML=m.innerHTML.replace('</section>','<p class="muted small"><b>Origem exclusiva:</b> '+hint(n)+'</p></section>');}return out;};
 const oldResearch=researchDetails102;researchDetails102=function(n){const out=oldResearch(n);if(out&&isPatrolFossil129(n)){const m=$('modal');m.innerHTML=m.innerHTML.replace('Não consta nas listas comuns das rotas desbloqueadas. Procure evoluções, ovos, eventos ou regiões futuras.',hint(n));}return out;};
 const oldGenetics=geneticsPage27;geneticsPage27=function(p){const out=oldGenetics(p);if(patrolMonBusy129(p?.uid)){const m=$('modal');m.innerHTML=m.innerHTML.replace(/<button(?=[^>]*data-act="(?:equip27|link27)")(?![^>]*disabled)/g,'<button disabled').replace(/<select(?=[^>]*id="heldSelect27")(?![^>]*disabled)/g,'<select disabled').replace('</div></div>','</div></div><p class="muted small">Em patrulha · alterações disponíveis após o retorno.</p>');}return out;};
 const oldMonCard=monCard;monCard=function(p,...args){const h=oldMonCard(p,...args);if(!patrolMonBusy129(p?.uid))return h;return h.replace(/draggable="true"/g,'draggable="false"').replace(/(<[^>]*data-mon="[^"]+"[^>]*>)/,'$1<span class="pill">Em patrulha</span>');};
 document.addEventListener('dragstart',e=>{const uid=e.target?.closest?.('[data-mon]')?.dataset?.mon;if(patrolMonBusy129(uid)){e.preventDefault?.();e.stopImmediatePropagation?.();}},true);
 document.addEventListener('drop',e=>{const uid=e.target?.closest?.('[data-mon]')?.dataset?.mon;if(patrolMonBusy129(uid)||patrolMonBusy129(dragUid)){dragUid=null;e.preventDefault?.();e.stopImmediatePropagation?.();}},true);
 const oldSafeCard=safeMon63;safeMon63=function(p,...args){const h=oldSafeCard(p,...args);return patrolMonBusy129(p?.uid)?h.replace('<div class="safe-mon-art63">','<span class="pill">Em patrulha</span><div class="safe-mon-art63">'):h;};
 const oldGarden=creche103Garden;creche103Garden=function(q,...args){let h=oldGarden(q,...args);if(!q.job&&q.parents.some(uid=>isPatrolFossil129(nurseryMon(uid)?.n)))h=h.replace('Retire um residente. Para produzir ovos, use a mesma família e gêneros opostos, ou um Ditto com um Pokémon apto.','Esta linhagem fóssil não produz novos ovos. A obtenção é exclusiva da Patrulha e do laboratório; ovos anteriores continuam válidos. Retire um residente.');return h;};
})();
