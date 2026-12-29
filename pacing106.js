'use strict';
// 1.0.6 — longer, varied chapters. Never regenerate a valid journey during migration.
const pacing106Gym=[48,56,64,70,76,82,88,94],pacing106League=[72,78,84,90,96];
const pacing106LengthBase=journeyLength86;
journeyLength86=function(d){return (d.type==='gym'?pacing106Gym[d.index]:d.type==='league'?pacing106League[d.index]:null)||pacing106LengthBase(d);};
const pacing106LegMeta=[
 ['Exploração','adventure','Explore os habitats e descubra espécies.'],
 ['Preparação','training','Reveja golpes, tipos e suprimentos da equipe.'],
 ['Ascensão','trophy','Enfrente duelos e prepare-se para o líder.'],
 ['Desafio final','badge-league','Aproveite os postos de apoio e refine a estratégia.']
];
function pacingLegs106(j){
 const count=j.stageType==='league'?4:3;
 return Array.from({length:count},(_,i)=>{
  const from=Math.floor(j.total*i/count),to=Math.floor(j.total*(i+1)/count),meta=pacing106LegMeta[i];
  return {from,to,title:meta[0],icon:meta[1],hint:meta[2],done:j.progress>=to,active:j.progress>=from&&j.progress<to};
 });
}
function pacingNodes106(d){
 const total=journeyLength86(d),sizes=allocate13(total,d.goals),nodes=[],count=d.type==='league'?4:3,restSpacing=d.type==='league'?5:6;
 for(let seg=0;seg<d.routes.length;seg++){
  const start=nodes.length,size=sizes[seg],routeId=d.routes[seg],goals=d.goals[seg]||1;
  const segment=Array.from({length:size},(_,i)=>{
   const index=start+i,leg=Math.min(count-1,Math.floor(index*count/total)),isRest=index%restSpacing===restSpacing-1;
   // Rest is guaranteed and interspersed with scouting, rewards and duels.
   if(isRest)return {event:'rest',type:'event',routeId,index,done:false};
   if(index%7===3||index%9===1){
    const event=['mystery','supply','cache','coins','treasure'][(Math.floor(index/3)+seg+leg)%5];
    return {event,type:'event',routeId,index,done:false};
   }
   return {event:'wild',type:'battle',routeId,index,done:false};
  });
  let candidates=segment.filter(n=>n.type==='battle');
  // Ensure route-win requirements can be met even if every wild encounter flees.
  const desired=Math.min(size,Math.max(goals,Math.round(candidates.length*(d.type==='league'?.55:.50))));
  if(candidates.length<desired){
   for(const n of segment.filter(n=>n.type==='event'&&n.event!=='rest').slice(0,desired-candidates.length)){n.type='battle';n.event='wild';candidates.push(n);}
   candidates.sort((a,b)=>a.index-b.index);
  }
  for(let i=0;i<Math.min(candidates.length,desired);i++)candidates[Math.min(candidates.length-1,Math.floor((i+.5)*candidates.length/desired))].event='trainer';
  nodes.push(...segment);
 }
 // One distinctive mid-route elite and one rare scouting encounter per chapter.
 const boss=nodes.filter(n=>n.event==='trainer').sort((a,b)=>Math.abs(a.index-total*.76)-Math.abs(b.index-total*.76))[0];
 if(boss)boss.event='boss';
 const rare=nodes.filter(n=>n.event==='wild').sort((a,b)=>Math.abs(a.index-total*.29)-Math.abs(b.index-total*.29))[0];
 if(rare)rare.event='rare';
 return nodes;
}
const pacing106FreshBase=freshJourney13;
freshJourney13=function(s=state){
 const j=pacing106FreshBase(s),d=stageDescriptor13(s);
 if(d.type!=='gym'&&d.type!=='league')return j;
 j.nodes=pacingNodes106(d);j.total=j.nodes.length;j.pacing106=1;j.balance105=1;j.depth27=true;
 j.lastEvent='Começa uma nova travessia. Explore, treine e avance automaticamente até o líder.';
 return j;
};
// Initial blank state is created before this late module loads. Upgrade it
// exactly when an actual starter is selected; never overwrite a protected save.
const pacing106ActionBase=action;
action=function(el){
 if(el?.dataset?.act==='starter'&&START.includes(Number(el.dataset.n))&&!state.team.length&&!state.box.length&&!state.battle&&!SAVE99.blocked&&!readRaw99(KEY)&&state.campaign.badges===0&&state.campaign.league===0&&state.journey?.pacing106!==1){
  state.journey=freshJourney13(state);
 }
 return pacing106ActionBase(el);
};
const pacing106RetryBase=leaderRetry105;
leaderRetry105=function(){
 const j=ensureJourney14(),d=stageDescriptor13();
 if(j.pacing106!==1||d.type==='postgame')return pacing106RetryBase();
 const checkpoint=Math.min(j.progress,pacingLegs106(j).at(-1).from);
 j.progress=checkpoint;j.nodes.forEach((n,i)=>n.done=i<checkpoint);
 j.attempts=(j.attempts||0)+1;j.streak=0;delete j.retry105;j.paused=false;state.settings.chain=true;
 // These route victories really happened, so do not erase them upon retreat.
 state.route=j.nodes[checkpoint]?.routeId||d.routes[0];
 j.lastEvent='O líder venceu. Após a recuperação, retome do trecho final (etapa '+(checkpoint+1)+').';
 return j;
};
const pacing106XPBase=awardTeamXP;
awardTeamXP=function(p,amount){
 const b=state?.battle,j=state?.journey;
 if(j?.pacing106===1&&j.stageType==='gym'&&b?.journeyNode===true&&!b.investigation91&&!b.story97&&b.journeyIndex>=0&&b.journeyIndex<j.total){
  const rookie=typeof beginnerCampaign107==='function'&&beginnerCampaign107();
  const factor=rookie?(p.lv<12?1.65:p.lv<16?1.30:1.0)*(b.enemy?.hp>0&&!b.journeyTrainer?1.45:1):b.journeyEvent==='boss'?.82:b.journeyTrainer?.58:.43;
  return pacing106XPBase(p,Math.max(1,Math.floor(amount*factor)));
 }
 return pacing106XPBase(p,amount);
};
const pacing106SupportBase=supportPanel105;
supportPanel105=function(){
 const html=pacing106SupportBase();
 return state.journey?.pacing106===1?html.replace('somente a derrota para o líder reinicia o percurso.','perder para o líder retorna ao trecho final.'):html;
};
function pacingPanel106(){
 const j=state.journey,d=stageDescriptor13();
 if(j?.pacing106!==1||j.stageKey!==d.key||d.type==='postgame'||typeof investigation91==='function'&&investigation91()?.phase==='active'||typeof rematchRun103==='function'&&rematchRun103()||typeof towerRun100==='function'&&towerRun100()||typeof expeditionActive106==='function'&&expeditionActive106())return '';
 const legs=pacingLegs106(j),leader=(d.type==='gym'?GYMS:LEAGUE)[d.index],highest=Math.max(...leader.team.map(p=>p[1]));
 return '<section class="pacing106" aria-label="Trechos da campanha"><header><div><span class="eyebrow">TRAVESSIA · '+esc(d.label)+'</span><h3>A estrada até o próximo desafio</h3></div><span class="pacing-cap106">Equipe sugerida Nv. '+Math.max(1,highest-4)+'–'+highest+' · limite '+levelCap()+'</span></header><div class="pacing-grid106">'+legs.map((l,i)=>{
  const progress=Math.min(l.to-l.from,Math.max(0,j.progress-l.from)),size=l.to-l.from;
  return '<article class="pacing-leg106 '+(l.active?'active':l.done?'done':'')+'"><div>'+icon65(l.icon,30)+'<span><small>TRECHO '+(i+1)+' · '+(l.from+1)+'–'+l.to+'</small><strong>'+l.title+'</strong></span></div><p>'+l.hint+'</p><div class="pacing-bar106"><i style="width:'+100*progress/size+'%"></i></div><small>'+progress+'/'+size+' · '+(l.done?'Concluído':l.active?'Em curso':'A seguir')+'</small></article>';
 }).join('')+'</div><p class="pacing-note106">Marcos automáticos, sem espera obrigatória. O mapa é a rota real de combate; a coleta e a preparação são opcionais.'+(d.type==='gym'?' A EXP de encontros comuns é moderada neste capítulo.':'')+'</p></section>';
}
const pacing106AdventureBase=adventure;
adventure=function(...args){return pacing106AdventureBase(...args)+pacingPanel106();};
const pacing106ProgressBase=progression;
progression=function(...args){return pacingPanel106()+pacing106ProgressBase(...args);};
if(window.PokemonLacosJourney86)window.PokemonLacosJourney86.length=journeyLength86;
window.PokemonLacosPacing106={length:journeyLength86,nodes:pacingNodes106,legs:pacingLegs106,panel:pacingPanel106};
