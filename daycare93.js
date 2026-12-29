'use strict';
// Creche: assistência local opcional, sem usar equipe, perder pais ou alterar campanha.
function daycareLineage93(l){
 if(!l||!Array.isArray(l.parents)||l.parents.length!==2||!l.inherited||Object.keys(l.inherited).length!==3)return null;
 const parents=l.parents.map(p=>p&&DB[p.n]&&typeof p.uid==='string'&&allIV73(p.ivs)?{n:p.n,uid:p.uid,shiny:!!p.shiny,ivs:{...p.ivs}}:null);
 if(parents.some(p=>!p))return null;
 const inherited={};for(const [k,v] of Object.entries(l.inherited)){if(!STAT_KEYS73.includes(k)||![0,1].includes(v))return null;inherited[k]=v;}
 return {parents,inherited,birthIVs:allIV73(l.birthIVs)?{...l.birthIVs}:null};
}
function ensureDaycare93(s=state){
 const old=s.daycare93&&typeof s.daycare93==='object'?s.daycare93:{};
 s.daycare93={autoCare:old.autoCare===true,reserve:Number.isFinite(old.reserve)?Math.max(500,Math.min(100000,Math.round(old.reserve))):1000,lastChild:typeof old.lastChild==='string'?old.lastChild:''};
 for(const p of [...(s.team||[]),...(s.box||[]),...(s.nursery?.pairs||[]).map(x=>x.job),...(s.nursery?.incubators||[])])if(p&&Object.hasOwn(p,'lineage93')){const lineage=daycareLineage93(p.lineage93);if(lineage)p.lineage93=lineage;else delete p.lineage93;}
 return s;
}
const nurseryNormBefore93=normalize;normalize=function(s){return ensureDaycare93(nurseryNormBefore93(s));};
const nurseryBlankBefore93=blank;blank=function(){return ensureDaycare93(nurseryBlankBefore93());};
function shinyEggChance93(a,b){return a.shiny&&b.shiny?1/128:a.shiny||b.shiny?1/256:1/512;}
function rollEggIV93(a,b){
 const ivs=randomIVs73(false),keys=STAT_KEYS73.slice(),inherited={};
 for(let i=0;i<3;i++){
  const k=keys.splice(rand(0,keys.length-1),1)[0],parent=rand(0,1);
  inherited[k]=parent;ivs[k]=(parent?b:a).ivs[k];
 }
 return {ivs,inherited,total:ivTotal73({ivs})};
}
geneticEgg27=function(a,b,n,now){
 ensureStats73(a);ensureStats73(b);
 const shiny=Math.random()<shinyEggChance93(a,b);
 let best=rollEggIV93(a,b);
 // Keep rare shiny premium when possible, but never discard actual inherited loci.
 if(shiny)for(let i=0;i<255&&best.total<140;i++){const candidate=rollEggIV93(a,b);if(candidate.total>best.total)best=candidate;}
 const parents=[a,b].map(p=>({uid:p.uid,n:p.n,shiny:!!p.shiny,ivs:{...p.ivs}}));
 return {n,shiny,bond:Math.min(25,Math.floor((a.bond+b.bond)/20)),start:now,end:now+(typeof projectNurseryTime104==='function'?projectNurseryTime104(NURSERY_BREED_MS):NURSERY_BREED_MS),ivs:best.ivs,evs:evsFor73({}),genetic27:true,nature27:Math.random()<.5?choice([a,b]).nature27:choice(Object.keys(NATURES27)),lineage93:{parents,inherited:best.inherited,birthIVs:{...best.ivs}}};
};
function isReservedAuto93(p){
 return !p||state.team.some(q=>q.uid===p.uid)||nurseryHas(p.uid)||state.training?.uid===p.uid||state.progress37?.trade?.includes(p.uid)||state.locked24?.includes(p.uid)||state.favorites?.includes(p.uid)||!!p.held27||!!p.shiny||NURSERY_BANNED.has(p.n)||state.tactics39?.presets?.some(group=>group.includes(p.uid));
}
const nurseryAvailableBefore93=nurseryAvailable;
nurseryAvailable=function(){return nurseryAvailableBefore93().filter(p=>!state.progress37?.trade?.includes(p.uid));};
function pairRank93(a,b){return ivTotal73(a)+ivTotal73(b);}
function bestNurseryPair93(index){
 const q=state.nursery.pairs[index];if(!q||q.job||q.parents.length>=2)return null;
 const pool=nurseryAvailable().filter(p=>!isReservedAuto93(p));if(!pool.length)return null;
 pool.forEach(p=>ensureMon27(p));
 const rank=(a,b)=>ivTotal73(b)-ivTotal73(a)||a.uid.localeCompare(b.uid);
 pool.sort(rank);let best=null,score=-1;
 function consider(a,b){if(!a||!b||a.uid===b.uid)return;const n=nurseryChild(a,b);if(!n)return;const value=pairRank93(a,b);if(value>score){score=value;best={parents:[a,b],n};}}
 if(q.parents.length===1){const a=nurseryMon(q.parents[0]);for(const b of pool)consider(a,b);return best;}
 // Compatibility is by family + gender, or one Ditto. Only the highest-IV member
 // of each category is necessary for the additive score, keeping even a large PC inexpensive.
 const groups=new Map(),ditto=pool.find(p=>p.n===132);
 for(const p of pool){
  if(p.n===132)continue;
  if(ditto)consider(p,ditto);
  const family=baseSpecies(p.n);if(!groups.has(family))groups.set(family,{});
  const group=groups.get(family),g=p.gender27;
  if(g==='male'||g==='female')if(!group[g])group[g]=p;
 }
 for(const group of groups.values())consider(group.male,group.female);
 return best;
}
function hostSuggested93(index,expected=''){
 const q=state.nursery.pairs[index],best=bestNurseryPair93(index);
 if(!q||!best){notify('Não há par compatível livre no PC.');return false;}
 const fresh=best.parents.filter(p=>!q.parents.includes(p.uid));
 if(expected&&fresh.map(p=>p.uid).join(',')!==expected){notify('O PC mudou. Confira a nova sugestão de par.');render();return false;}
 if(fresh.some(isReservedAuto93)||q.parents.length+fresh.length!==2)return false;
 q.parents.push(...fresh.map(p=>p.uid));notify('Par compatível hospedado. Confira os pais antes de iniciar reprodução.');save();render();return true;
}
function careReserve93(){return Math.max(state.daycare93?.reserve||1000,state.captureRules16?.restockReserve||0);}
function autoCare93(){
 if(!bootComplete77||document.hidden||busy||!state.team.length||!state.daycare93?.autoCare)return 0;
 const now=Date.now(),d=state.nursery,reserve=careReserve93();let count=0;
 for(const q of d.pairs){
  for(const uid of q.parents){const p=nurseryMon(uid);if(!p||p.bond>=255||now-(d.fed[uid]||0)<60000||state.money-75<reserve)continue;
   state.money-=75;p.bond=Math.min(255,p.bond+5);d.fed[uid]=now;count++;
  }
 }
 if(count){ensureProfile();state.profile.metrics.nurseryMeals+=count;addLog('Creche: '+count+' cuidado(s) automático(s) · ₽ '+(75*count)+'.');save();if(tab==='daycare')render();}
 return count;
}
function lineageHTML93(l,ivs=null,reveal=true){
 l=daycareLineage93(l);if(!l)return '<small>Sem registro detalhado de linhagem neste ovo antigo.</small>';
 ivs=l.birthIVs||ivs;
 return '<div class="lineage93">'+(reveal?'<small>IVs registrados ao nascer (o treinamento posterior não altera esta linhagem).</small>':'')+'<div class="lineage-parents93">'+l.parents.map((p,i)=>'<div>'+spr({n:p.n,shiny:p.shiny},.8)+'<b>Progenitor '+(i+1)+' · '+esc(DB[p.n].name)+(p.shiny?' ✧':'')+'</b><small>IV '+Math.round(ivTotal73(p)/186*100)+'%</small></div>').join('')+'</div>'+(reveal?'<div class="lineage-loci93">'+STAT_KEYS73.map(k=>{
  const source=l.inherited[k],inherited=Number.isInteger(source);
  return '<div class="'+(inherited?'inherited93':'random93')+'"><small>'+STAT_LABELS73[k]+'</small><b>'+(ivs?ivs[k]+'/31':inherited?l.parents[source].ivs[k]+'/31':'Sorteado')+'</b><span>'+(inherited?'Herdado do progenitor '+(source+1):'Sorteio genético')+'</span></div>';
 }).join('')+'</div>':'<small>A distribuição de IVs será revelada ao chocar o ovo.</small>')+'</div>';
}
const nurseryActionBefore93=nurseryAction;
nurseryAction=function(a,el){
 // Retain old manually operated behavior and metrics; add lineage to the actual newborn.
 const index=Number(el?.dataset?.id),egg=a==='nurseryHatch'?state.nursery.incubators[index]:null,l=egg&&daycareLineage93(egg.lineage93),before=l?new Set(state.box.map(p=>p.uid)):null;
 const result=nurseryActionBefore93(a,el);
 if(l&&before&&!state.nursery.incubators[index]){
  const child=state.box.find(p=>!before.has(p.uid)&&p.n===egg.n);
  if(child){child.lineage93=l;state.daycare93.lastChild=child.uid;save();render();}
 }
 return result;
};
function daycareAssist93(){
 const d=state.nursery,auto=state.daycare93.autoCare;
 return '<section class="card daycare-assist93"><div class="daycare-assist-head93"><div>'+icon65('daycare',46)+'</div><div><small>RECANTO DOS LAÇOS · ASSISTÊNCIA OPCIONAL</small><h2>Encontre um par e cuide dele</h2><p>A sugestão usa somente Pokémon livres do PC, priorizando os melhores IVs. Seus favoritos, protegidos, Shinies, equipamento, equipe ativa e equipes salvas ficam de fora. Nada é vendido ou deslocado.</p></div></div><div class="daycare-pairs93">'+d.pairs.map((q,i)=>{
  const pair=bestNurseryPair93(i);if(q.parents.length===2||q.job)return '<div class="daycare-suggestion93"><b>Jardim '+(i+1)+'</b><small>Já possui um par ou reprodução ativa.</small></div>';
  if(!pair)return '<div class="daycare-suggestion93"><b>Jardim '+(i+1)+'</b><small>Não há par compatível livre no PC.</small></div>';
  return '<div class="daycare-suggestion93"><b>Jardim '+(i+1)+' · melhor par disponível</b><div class="suggested-parents93">'+pair.parents.map(p=>'<div>'+spr(p,.9)+'<b>'+esc(DB[p.n].name)+'</b><small>IV '+ivPercent13(p)+'%</small></div>').join('<span>+</span>')+'</div><small>Filhote possível: '+esc(DB[pair.n].name)+'</small><button data-act="daycareHost93" data-id="'+i+'" data-pair="'+esc(pair.parents.filter(p=>!q.parents.includes(p.uid)).map(p=>p.uid).join(','))+'">Hospedar par sugerido</button></div>';
 }).join('')+'</div><div class="daycare-care93"><div><b>Cuidado automático</b><small>Opcional: +5 amizade por ₽ 75, no máximo uma vez por minuto por residente. Apenas enquanto o jogo estiver aberto. Respeita também a reserva de reposição de Pokébolas.</small></div><label>Saldo a preservar <input id="daycareReserve93" type="number" min="500" max="100000" step="100" value="'+state.daycare93.reserve+'"></label><button data-act="daycareCare93" class="'+(auto?'primary':'')+'" aria-pressed="'+auto+'">'+(auto?'Ativado':'Desativado')+'</button></div><p class="daycare-care-note93">Reserva efetiva: ₽ '+fmt(careReserve93())+'. Ovos e incubação continuam com os controles manuais habituais.</p></section>';
}
let selectedLineage93='';
function daycareGenetics93(){
 const d=state.nursery,children=[...state.team,...state.box].filter(p=>p.lineage93),last=children.find(p=>p.uid===selectedLineage93)||children.find(p=>p.uid===state.daycare93.lastChild)||children.at(-1);
 const selector=children.length?'<label for="daycareLineageSelect93">Consultar linhagem dos filhotes<select id="daycareLineageSelect93">'+children.map(p=>'<option value="'+esc(p.uid)+'" '+(p.uid===last?.uid?'selected':'')+'>'+esc(DB[p.n].name)+(p.shiny?' ✧':'')+' · Nv. '+p.lv+' · '+ivPercent13(p)+'% IV atual</option>').join('')+'</select></label>':'';
 return '<section class="card daycare-genetics93"><div class="cardhead"><h2>Genética e linhagem</h2>'+icon65('egg',40)+'</div><p>Três atributos diferentes são herdados de um dos progenitores; os outros três são sorteados. EVs começam em zero. O Shiny mantém chances de 1/512 (pais comuns), 1/256 (um Shiny), 1/128 (dois). Ovos Shiny priorizam bons IVs quando a genética permite.</p>'+d.pairs.map((q,i)=>{
  const parents=q.parents.map(nurseryMon);if(parents.length!==2||parents.some(p=>!p))return '';
  const n=nurseryChild(...parents);if(!n)return '';
  const chance=shinyEggChance93(...parents),av=pairRank93(...parents)/4+3*15.5;
  return '<article class="genetic-pair93"><h3>Jardim '+(i+1)+' · '+esc(DB[n].name)+'</h3><div class="genetic-projection93"><div><small>IV médio estimado*</small><b>'+Math.round(av/186*100)+'%</b></div><div><small>Chance Shiny</small><b>1/'+Math.round(1/chance)+'</b></div></div><small>* Média esperada dos ovos comuns, não garantia individual.</small>'+(q.job?'<p>Ovo em preparação</p>'+lineageHTML93(q.job.lineage93,null,false):'')+'</article>';
 }).join('')+d.incubators.map((e,i)=>e?'<article class="genetic-pair93"><h3>Incubadora '+(i+1)+' · '+esc(DB[e.n].name)+'</h3>'+lineageHTML93(e.lineage93,null,false)+'</article>':'').join('')+(last?.lineage93?'<article class="genetic-pair93"><h3>Filhotes registrados · '+children.length+'</h3>'+selector+'<h3>'+esc(DB[last.n].name)+'</h3>'+lineageHTML93(last.lineage93,last.ivs)+'</article>':'')+'</section>';
}
const daycareBefore93=daycarePage;
daycarePage=function(){
 ensureDaycare93();let h=daycareBefore93();
 h=h.replace('Shinies podem receber uma nova combinação para garantir o piso de IV.','Ovos Shiny priorizam combinações de IV altas quando possível; a herança real sempre é preservada.');
 const i=h.indexOf('</section>');return i>=0?h.slice(0,i+10)+daycareAssist93()+h.slice(i+10)+daycareGenetics93():h+daycareAssist93()+daycareGenetics93();
};
const daycareActionBefore93=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='daycareHost93')return hostSuggested93(Number(el.dataset.id),el.dataset.pair);
 if(a==='daycareCare93'){ensureDaycare93().daycare93.autoCare=!state.daycare93.autoCare;notify(state.daycare93.autoCare?'Cuidado automático ativado.':'Cuidado automático desativado.');save();render();return;}
 return daycareActionBefore93(el);
};
document.addEventListener('change',e=>{
 if(e.target?.id==='daycareLineageSelect93'){selectedLineage93=e.target.value;render();return;}
 if(e.target?.id==='daycareReserve93'){
  ensureDaycare93().daycare93.reserve=Math.max(500,Math.min(100000,Math.round(Number(e.target.value)||1000)));save();render();
 }
});
ensureDaycare93(state);
setInterval(()=>autoCare93(),15000);
