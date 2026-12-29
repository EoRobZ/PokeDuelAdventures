'use strict';
// 0.49: preserve the exact existing buttons, ids, timers and session rules.
function activityHero49(k,title,desc,stats){
 return '<section class="activity-hero49 '+k+'"><div><div class="eyebrow">VALE DOS ECOS · RECANTO DOS LAÇOS</div><h1>'+title+'</h1><p>'+desc+'</p></div><div class="activity-stats49">'+stats.map(([label,value])=>'<div><b>'+esc(String(value))+'</b><small>'+esc(label)+'</small></div>').join('')+'</div></section>';
}
function trainingEligible49(){return state.box.filter(p=>!nurseryHas(p.uid)&&!state.progress37.trade.includes(p.uid));}
const training49Base=training;
training=function(){
 const eligible=trainingEligible49(),t=state.training;const status=t?(trainingTime37()?'Em curso':'Pronto'):'Livre';
 return activityHero49('training49','Central de Treinamento','Fortaleça seus companheiros sem interromper a jornada.',[['Disponíveis',eligible.length],['Sessão',status]])+'<div class="activity-content49 training-content49">'+training49Base()+'</div>';
};
const daycare49Base=daycarePage;daycarePage=function(){
 const n=state.nursery,parents=n.pairs.reduce((s,p)=>s+p.parents.length,0),eggs=n.incubators.filter(Boolean).length;
 return activityHero49('daycare49','Creche Pokémon','Cultive amizade, cuide dos laços e descubra novas gerações.',[['Residentes',parents+'/'+(n.pairs.length*2)],['Incubadoras',eggs+'/'+n.incubators.length]])+'<div class="activity-content49 nursery-content49">'+daycare49Base()+'</div>';
};
const settings49Base=settings;settings=function(){return settings49Base().replace(/Gameplay Híbrido 0\.48\.0[^<]*/,'Gameplay Híbrido 0.49.0 · creche e treinamento.');};
if(state.team.length)render();
