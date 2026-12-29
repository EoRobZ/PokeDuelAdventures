'use strict';
// Recanto dos Laços — presentation and safe selection only; the nursery engine stays authoritative.
const creche103Choice=new Map();
const creche103Protected=new Set();
const creche103Goals=new Map();
const crecheGoalLabels103={iv:'Maior IV geral',dex:'Espécies inéditas',hp:'IV de PV',atk:'IV de Ataque',def:'IV de Defesa',spa:'IV de Ataque Especial',spd:'IV de Defesa Especial',spe:'IV de Velocidade',bond:'Amizade dos pais'};
const crecheBestBefore103=bestNurseryPair93;
bestNurseryPair93=function(index){
 const goal=creche103Goals.get(index)||'iv';
 if(goal==='iv')return crecheBestBefore103(index);
 const q=state.nursery.pairs[index];if(!q||q.job||q.parents.length>=2)return null;
 const pool=nurseryAvailable().filter(p=>!isReservedAuto93(p));if(!pool.length)return null;
 const weight=p=>goal==='bond'?BigInt(bondValue108(p))*1000n+BigInt(ivTotal73(p)):goal==='dex'?ivTotal73(p):Number(ivsFor73(p)[goal]||0)*1000+ivTotal73(p);
 pool.sort((a,b)=>{const x=weight(a),y=weight(b);return x===y?a.uid.localeCompare(b.uid):x>y?-1:1;});
 let best=null,score=null;
 function consider(a,b){
  if(!a||!b||a.uid===b.uid)return;const n=nurseryChild(a,b);if(!n)return;
  const value=goal==='bond'?weight(a)+weight(b):weight(a)+weight(b)+(goal==='dex'&&!state.caught.includes(n)?1000000:0);
  if(score===null||value>score){score=value;best={parents:[a,b],n};}
 }
 if(q.parents.length===1){const a=nurseryMon(q.parents[0]);for(const b of pool)consider(a,b);return best;}
 const groups=new Map(),ditto=pool.find(p=>p.n===132);
 for(const p of pool){
  if(p.n===132)continue;if(ditto)consider(p,ditto);
  const family=baseSpecies(p.n);if(!groups.has(family))groups.set(family,{});
  const g=groups.get(family);if((p.gender27==='male'||p.gender27==='female')&&!g[p.gender27])g[p.gender27]=p;
 }
 for(const g of groups.values())consider(g.male,g.female);
 return best;
};

function creche103Key(p){return p.uid;}
function creche103Gender(p){return p.gender27==='female'?'♀':p.gender27==='male'?'♂':'Sem gênero';}
function creche103Name(p){return esc(DB[p.n].name)+(p.shiny?' ✧':'');}
function creche103Pool(i,includeProtected=false){
 const q=state.nursery.pairs[i];if(!q||q.job||q.parents.length>=2)return [];
 const parent=q.parents.length?nurseryMon(q.parents[0]):null;
 return nurseryAvailable().filter(p=>!state.team.some(x=>x.uid===p.uid)&&(includeProtected||!isReservedAuto93(p))&&(!parent||nurseryChild(parent,p))).sort((a,b)=>ivTotal73(b)-ivTotal73(a)||DB[a.n].name.localeCompare(DB[b.n].name));
}
function creche103Host(i,uid){
 const q=state.nursery.pairs[i],p=creche103Pool(i,creche103Protected.has(i)).find(x=>x.uid===uid);
 if(!p||!q){notify('Este Pokémon não está mais disponível ou compatível.');render();return false;}
 if(isReservedAuto93(p)&&!confirm('Este Pokémon está protegido (favorito, Shiny, equipamento ou equipe salva). Hospedar mesmo assim? Ele continuará no PC, mas ficará reservado à creche.'))return false;
 q.parents.push(p.uid);creche103Choice.delete(i);creche103Protected.delete(i);
 notify('Pokémon hospedado no jardim.');commit();return true;
}
function creche103Parent(p,i,q){
 return '<article class="creche103-parent">'+spr(p,1.1)+'<div><b>'+creche103Name(p)+'</b><small>Nv. '+p.lv+' · '+creche103Gender(p)+' · IV '+ivPercent13(p)+'%</small></div><div class="creche103-bond"><small>Laços <b>'+bondText108(p)+'</b></small><span><i style="width:'+bondProgress108(p)+'%"></i></span></div><div class="creche103-actions"><button data-act="nurseryFeed" data-uid="'+esc(p.uid)+'" '+(state.money<75||Date.now()-(state.nursery.fed[p.uid]||0)<60000?'disabled':'')+' title="Aumentar amizade em 5">'+icon65('berry',22)+' Cuidar · ₽ 75</button><button data-act="nurseryRemove" '+(q.job?'disabled':'')+' data-id="'+i+'" data-uid="'+esc(p.uid)+'">Retirar</button></div></article>';
}
function creche103Picker(i,q){
 const protectedOn=creche103Protected.has(i),pool=creche103Pool(i,protectedOn),choice=pool.find(p=>p.uid===creche103Choice.get(i)),best=bestNurseryPair93(i),goal=creche103Goals.get(i)||'iv';
 return '<section class="creche103-picker"><h4>'+(q.parents.length?'2. Escolha um parceiro compatível':'1. Escolha os progenitores')+'</h4><p>'+(q.parents.length?'Mostramos apenas parceiros aptos para este residente.':'Escolha no PC ou ajuste a finalidade da sugestão.')+'</p><label for="crecheGoal103'+i+'">Objetivo da sugestão</label><select id="crecheGoal103'+i+'" data-creche-goal="'+i+'">'+Object.entries(crecheGoalLabels103).map(([k,label])=>'<option value="'+k+'" '+(goal===k?'selected':'')+'>'+label+'</option>').join('')+'</select><small>O objetivo orienta a sugestão; os atributos herdados continuam sorteados, sem garantia.</small>'+
 (best?'<div class="creche103-suggestion"><div class="creche103-suggestion-copy"><small>RECOMENDAÇÃO · '+esc(crecheGoalLabels103[goal])+'</small><strong>'+best.parents.map(creche103Name).join(' + ')+'</strong><small>Possível filhote: '+esc(DB[best.n].name)+(goal==='dex'?(state.caught.includes(best.n)?' · Nenhuma espécie inédita compatível nesta seleção':' · Novo registro possível'):'')+'</small></div><div class="creche103-suggestion-sprites">'+best.parents.map(p=>spr(p,.77)).join('')+'</div><button class="primary" data-act="daycareHost93" data-id="'+i+'" data-pair="'+esc(best.parents.filter(p=>!q.parents.includes(p.uid)).map(p=>p.uid).join(','))+'">Hospedar par sugerido</button></div>':'<p class="creche103-empty-note">Nenhum par compatível livre para sugerir. Capture parceiros da mesma família ou um Ditto.</p>')+
 '<label for="creche103Select'+i+'">Selecionar manualmente ('+pool.length+')</label><div class="creche103-pickrow"><select id="creche103Select'+i+'" data-creche-select="'+i+'"><option value="">Escolha um Pokémon…</option>'+pool.map(p=>'<option '+(choice?.uid===p.uid?'selected ':'')+'value="'+esc(p.uid)+'">'+creche103Name(p)+' · '+creche103Gender(p)+' · IV '+ivPercent13(p)+'%'+(isReservedAuto93(p)?' · Protegido':'')+'</option>').join('')+'</select><button data-act="crecheHost103" data-id="'+i+'" '+(choice?'':'disabled')+'>Hospedar</button></div>'+
 (choice?'<div class="creche103-preview">'+spr(choice,.78)+'<span><b>'+creche103Name(choice)+'</b><small>Nv. '+choice.lv+' · '+creche103Gender(choice)+' · IV '+ivPercent13(choice)+'%</small></span></div>':'')+
 '<button class="creche103-link" data-act="crecheProtected103" data-id="'+i+'">'+icon65('lock',20)+(protectedOn?' Ocultar protegidos':' Mostrar protegidos (com confirmação)')+'</button></section>';
}
function creche103Garden(q,i,d){
 const parents=q.parents.map(nurseryMon).filter(Boolean),n=nurseryChild(...parents),free=d.incubators.includes(null);
 const label=q.job?(Date.now()>=q.job.end?'Ovo pronto':'Em reprodução'):parents.length===2?(n?'Par compatível':'Par incompatível'):'Aguardando residentes';
 return '<article class="creche103-garden"><header><div><small>JARDIM 0'+(i+1)+'</small><h3>'+label+'</h3></div><span class="creche103-count">'+parents.length+'/2</span></header><div class="creche103-parents">'+parents.map(p=>creche103Parent(p,i,q)).join('')+Array.from({length:2-parents.length},()=>'<div class="creche103-parent creche103-vacant">'+icon65('daycare',48)+'<b>Espaço livre</b><small>Escolha um residente abaixo</small></div>').join('')+'</div>'+
 (q.job?'<div class="creche103-stage"><b>'+icon65('egg',28)+' Ovo a caminho</b>'+nurseryTimer(q.job,'Ovo pronto')+'<button class="primary nursery-ready" data-act="nurseryCollect" data-id="'+i+'" data-ready-end="'+q.job.end+'" data-available="'+free+'" '+(Date.now()>=q.job.end&&free?'':'disabled')+'>Transferir ovo à incubadora</button>'+(!free?'<small>As incubadoras estão ocupadas. Receba um filhote para liberar uma vaga.</small>':'')+'<button class="creche103-link" data-act="nurseryCancel" data-id="'+i+'">Cancelar reprodução</button></div>':
 parents.length<2?creche103Picker(i,q):n?'<div class="creche103-stage"><div class="creche103-result">'+spr({n,shiny:false},.9)+'<div><small>FILHOTE POSSÍVEL</small><h4>'+esc(DB[n].name)+'</h4></div></div><div class="creche103-stats"><div><small>IV médio estimado*</small><b>'+Math.round((pairRank93(...parents)/4+3*15.5)/186*100)+'%</b></div><div><small>Chance Shiny</small><b>1/'+Math.round(1/shinyEggChance93(...parents))+'</b></div></div><small>* Para ovos comuns; não é uma garantia.</small><button class="primary" data-act="nurseryBreed" data-id="'+i+'">Iniciar reprodução · '+Math.round((typeof projectNurseryTime104==="function"?projectNurseryTime104(NURSERY_BREED_MS):NURSERY_BREED_MS)/1000)+'s</button></div>':'<div class="creche103-stage"><b>Par incompatível</b><p>Retire um residente. Para produzir ovos, use a mesma família e gêneros opostos, ou um Ditto com um Pokémon apto.</p></div>')+'</article>';
}
function creche103Inc(e,i){
 const ready=e&&Date.now()>=e.end,space=state.box.length<1000;
 return '<article class="creche103-inc"><header><small>INCUBADORA 0'+(i+1)+'</small><span class="creche103-count">'+(e?(ready?'Pronto':'Incubando'):'Livre')+'</span></header><div class="creche103-egg '+(e?'creche103-egg-live':'')+'">'+icon65('egg',92)+'</div>'+
 (e?'<h3>'+(ready?'Um novo laço nasceu!':'Um novo laço está crescendo')+'</h3>'+nurseryTimer(e,'Pronto para chocar')+'<button class="primary nursery-ready" data-act="nurseryHatch" data-id="'+i+'" data-ready-end="'+e.end+'" data-available="'+space+'" '+(ready&&space?'':'disabled')+'>Receber filhote no PC</button>'+(!space?'<small>PC cheio. Libere uma vaga para receber o filhote.</small>':''):'<h3>Aguardando ovo</h3><small>Quando o ovo estiver pronto, transfira-o de um jardim. A incubação leva '+Math.round((typeof projectNurseryTime104==="function"?projectNurseryTime104(NURSERY_HATCH_MS):NURSERY_HATCH_MS)/1000)+' segundos.</small>')+'</article>';
}
// Legacy eggs may lack optional lineage93; celebrate the proven newborn without inventing parents.
const crecheHatchBefore103=nurseryAction;
nurseryAction=function(a,el){
 const i=Number(el?.dataset?.id),egg=a==='nurseryHatch'?state.nursery.incubators[i]:null;
 const before=egg?new Set(state.box.map(p=>p.uid)):null;
 const out=crecheHatchBefore103(a,el);
 if(egg&&before&&!state.nursery.incubators[i]){
  const child=state.box.find(p=>!before.has(p.uid)&&p.n===egg.n);
  if(child&&state.daycare93.lastChild!==child.uid){ensureDaycare93().daycare93.lastChild=child.uid;save();render();}
 }
 return out;
};
let crecheArrivalDismiss103='',crecheArrivalSeen103='';
function crecheArrival103(){
 const uid=state.daycare93?.lastChild,p=state.box.find(x=>x.uid===uid)||state.team.find(x=>x.uid===uid);
 if(!p||uid===crecheArrivalDismiss103)return '';
 const fresh=crecheArrivalSeen103!==uid;crecheArrivalSeen103=uid;
 return '<section class="creche-arrival103 '+(p.shiny?'shiny103 ':'')+(fresh?'fresh103':'')+'"><div class="arrival-art103">'+spr(p,2)+'</div><div><span class="eyebrow">'+(p.shiny?'✦ NASCIMENTO SHINY · MOMENTO RARO':'NOVA GERAÇÃO · LAÇO DESPERTADO')+'</span><h2>'+creche103Name(p)+'</h2><p>Seu filhote está disponível na coleção. IV '+ivPercent13(p)+'% · '+creche103Gender(p)+' · Nv. '+p.lv+'</p><small>'+(p.lineage93?'Os pais e a genética de nascimento ficam registrados na linhagem.':'Este ovo não possuía registro de linhagem; o filhote foi recebido normalmente.')+'</small><div class="controls"><button class="primary" data-act="details" data-uid="'+esc(p.uid)+'">Ver ficha do filhote</button><button class="mini" data-act="crecheDismiss103" data-uid="'+esc(p.uid)+'">Recolher aviso</button></div></div></section>';
}
daycarePage=function(){
 ensureDaycare93();ensureProfile();
 const d=state.nursery,parents=d.pairs.reduce((a,q)=>a+q.parents.length,0),eggs=d.incubators.filter(Boolean).length,ready=d.incubators.filter(e=>e&&Date.now()>=e.end).length,auto=state.daycare93.autoCare;
 return title('Creche Pokémon','Recanto dos Laços · um novo companheiro começa aqui.','ATIVIDADES')+'<div class="creche103"><section class="creche103-hero"><div><span class="eyebrow">RECANTO DOS LAÇOS</span><h2>Onde novos laços nascem</h2><p>Hospede Pokémon compatíveis, fortaleça a amizade e descubra uma nova geração.</p><div class="creche103-hero-metrics"><div><b>'+parents+'</b><small>Residentes</small></div><div><b>'+eggs+'</b><small>Ovos incubando</small></div><div><b>'+ready+'</b><small>Prontos</small></div><div><b>'+state.profile.metrics.eggsHatched+'</b><small>Filhotes nascidos</small></div></div></div></section>'+crecheArrival103()+'<div class="creche103-steps"><div>'+icon65('daycare',40)+'<span><b>1 · Hospede</b><small>Escolha os pais no PC</small></span></div><div>'+icon65('egg',40)+'<span><b>2 · Reproduza</b><small>Inicie e recolha o ovo</small></span></div><div>'+icon65('hourglass',40)+'<span><b>3 · Incube</b><small>Aguarde o nascimento</small></span></div><div>'+icon65('pc',40)+'<span><b>4 · Receba</b><small>Seu filhote chega ao PC</small></span></div></div><div class="creche103-content"><section class="creche103-panel"><div class="creche103-panelhead"><h2>'+icon65('daycare',36)+' Jardins de reprodução</h2><small>'+d.pairs.length+'/2</small></div><p class="creche103-intro">Os residentes ficam no PC, reservados à creche; nenhum Pokémon é consumido. Sugestões nunca usam Pokémon protegidos.</p>'+d.pairs.map((q,i)=>creche103Garden(q,i,d)).join('')+(d.pairs.length<2?'<button class="creche103-unlock" data-act="nurseryUnlockPair" '+(state.money<NURSERY_COST?'disabled':'')+'>'+icon65('unlock',26)+' Desbloquear jardim · ₽ '+fmt(NURSERY_COST)+'</button>':'')+'</section><section class="creche103-panel"><div class="creche103-panelhead"><h2>'+icon65('egg',36)+' Incubadoras</h2><small>'+d.incubators.length+'/2</small></div><p class="creche103-intro">Cronômetros avançam em tempo real, mesmo com o jogo fechado.</p>'+d.incubators.map(creche103Inc).join('')+(d.incubators.length<2?'<button class="creche103-unlock" data-act="nurseryUnlockInc" '+(state.money<NURSERY_COST?'disabled':'')+'>'+icon65('unlock',26)+' Desbloquear incubadora · ₽ '+fmt(NURSERY_COST)+'</button>':'')+'<div class="creche103-care"><h3>'+icon65('berry',28)+' Cuidado automático</h3><small>+5 Laços por ₽ 75, até uma vez por minuto por residente, mesmo após o bônus máximo. Funciona enquanto o jogo está aberto; desative quando quiser. A reserva de moedas permanece protegida.</small><label for="daycareReserve93">Saldo a preservar (₽)</label><input id="daycareReserve93" type="number" min="500" max="100000" value="'+state.daycare93.reserve+'"><button data-act="daycareCare93" aria-pressed="'+auto+'" class="'+(auto?'primary':'')+'">'+(auto?'Ativado · desativar':'Ativar cuidado automático')+'</button><small>Reserva efetiva: ₽ '+fmt(careReserve93())+'</small></div></section></div><details class="creche103-details" open><summary>'+icon65('egg',32)+' Genética e linhagem</summary>'+daycareGenetics93()+'</details></div>';
};
const creche103Action=action;
action=function(el){
 const a=el?.dataset?.act,i=Number(el?.dataset?.id);
 if(a==='crecheDismiss103'){crecheArrivalDismiss103=el.dataset.uid||'';render();return;}
 if(a==='crecheProtected103'){if(creche103Protected.has(i))creche103Protected.delete(i);else creche103Protected.add(i);creche103Choice.delete(i);render();return;}
 if(a==='crecheHost103')return creche103Host(i,creche103Choice.get(i));
 return creche103Action(el);
};
document.addEventListener('change',e=>{
 if(e.target?.dataset?.crecheGoal!==undefined){const i=Number(e.target.dataset.crecheGoal),v=e.target.value;if(Object.hasOwn(crecheGoalLabels103,v)){creche103Goals.set(i,v);render();}return;}
 if(e.target?.dataset?.crecheSelect===undefined)return;
 const i=Number(e.target.dataset.crecheSelect);creche103Choice.set(i,e.target.value);render();
});
// Native selection / money entry should not be interrupted by a background battle
// replacing the main panel. Other views and timer updates remain unchanged.
const creche103PanelBefore=updatePanel30;
updatePanel30=function(el,html,cache=true){
 const focus=document.activeElement;
 if(el?.id==='main'&&tab==='daycare'&&focus&&(
   focus.dataset?.crecheSelect!==undefined||focus.dataset?.crecheGoal!==undefined||focus.id==='daycareReserve93'||focus.id==='daycareLineageSelect93'
 ))return;
 return creche103PanelBefore(el,html,cache);
};
document.addEventListener('change',e=>{
 const t=e.target;
 if(t&&(t.dataset?.crecheSelect!==undefined||t.dataset?.crecheGoal!==undefined||t.id==='daycareReserve93'||t.id==='daycareLineageSelect93')){
   t.blur?.();if(tab==='daycare')render();
 }
});
