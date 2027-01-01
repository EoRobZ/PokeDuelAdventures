'use strict';
// Alpha 1.0.7 — Primeiro Laço. Scoped to regular campaign before the first badge.
// No permanent stat bonuses, forced captures, inventory gifts, or changes to an active battle.
const BEGINNER_RANGES107={forest:[2,4],lake:[4,7],cave:[7,10],grove:[10,13],granite:[13,16]};
function beginnerCampaign107(s=state){
 return !!s&&s.campaign?.badges===0&&s.campaign?.league===0&&s.journey?.stageKey==='gym:0'&&
  !(typeof expeditionActive106==='function'&&expeditionActive106())&&
  !(typeof investigation91==='function'&&investigation91()?.phase==='active')&&
  !(typeof rematchRun103==='function'&&rematchRun103())&&
  !(typeof towerRun100==='function'&&towerRun100())&&
  !s.battle?.storyFinal97&&!s.battle?.story97&&!s.battle?.investigation91&&!s.battle?.events85;
}
function beginnerPhase107(s=state){
 const j=s.journey,p=j.progress/Math.max(1,j.total);
 return p<1/3?0:p<2/3?1:2;
}
function beginnerRange107(r,d){
 if(d?.key!=='gym:0'||!beginnerCampaign107()||!BEGINNER_RANGES107[r?.id])return null;
 const [lo,hi]=BEGINNER_RANGES107[r.id],party=state.team||[],highest=Math.max(5,...party.map(p=>p.lv));
 const cap=Math.max(2,highest+(party.length>=4?1:party.length>=2?0:-1));
 return [Math.min(lo,cap),Math.min(hi,cap)];
}
const beginnerRangeBase107=journeyRange105;
function chapterRange107(r,d){
 const base=beginnerRangeBase107(r,d),j=state?.journey;
 if(d?.type!=='gym'||d.index<1||j?.pacing106!==1||j.stageKey!==d.key||!Array.isArray(base))return null;
 const phase=j.progress/Math.max(1,j.total);
 // A new chapter starts close to the preceding gym, and builds to the published upper bound.
 return phase<1/3?[Math.max(1,base[0]-3),Math.max(1,base[0]+1)]:phase<2/3?[base[0],Math.max(base[0],base[1]-2)]:[base[0]+2,base[1]];
}
journeyRange105=function(r,d){return beginnerRange107(r,d)||chapterRange107(r,d)||beginnerRangeBase107(r,d);};
function beginnerPool107(r,pool){
 if(!beginnerRange107(r,stageDescriptor13())||r.id!=='forest'||beginnerPhase107()!==0)return pool;
 // Familiar low-stat encounters, available in daylight, night and rain.
 const easy=pool.filter(n=>[10,13,16,19,21,41,43].includes(n));
 return easy.length?easy:[10,16,19];
}
const beginnerTrainerBase107=routeTrainerMeta86;
routeTrainerMeta86=function(node,r,d){
 const m=beginnerTrainerBase107(node,r,d);
 if(!beginnerRange107(r,d))return m;
 const max=beginnerPhase107()===0||state.team.length<3?1:2;
 const [lo,hi]=beginnerRange107(r,d),relief=retryOffset105();
 m.team=m.team.slice(0,max).map(([n,lv])=>{const level=Math.max(1,Math.min(hi-relief,lv));return [naturalStage86(n,level),level];});
 return m;
};
// Rookie opponents use real lower-power moves from their normal move lists.
// Existing player moves/learnsets and all leader, event, and later opponents are untouched.
const beginnerMovesBase107=getMoves;
getMoves=function(p){
 const moves=beginnerMovesBase107(p),b=state?.battle;
 if(!beginnerCampaign107()||!b?.journeyNode||b.enemy!==p||b.journeyIndex>=state.journey.total||p.lv>16)return moves;
 const phase=beginnerPhase107(),powerCap=[50,65,80][phase],fixedCap=[0,10,15][phase];
 const allowed=m=>m?.category!=='status'&&Number(m?.basePower||0)>0&&movePower74(m)<=powerCap&&!m.fixedDamage74;
 const safe=moves.filter(m=>allowed(m)||m.category==='status'&&phase>0&& !m.effect||m.fixedDamage74==='level'&&p.lv<=fixedCap);
 if(safe.some(allowed))return safe;
 // Fallback to species-themed lower-power moves from its catalog, then ordinary attacks.
 const themed=Object.values(MOVE_DB_12).filter(m=>(!m.johtoOnly234||p.n>=152&&johtoRow199(p.n)?.levelUp.some(x=>x.id===m.id&&x.level<=p.lv))&&allowed(m)&&DB[p.n].code.includes(m.t)&&!m.hits&&!m.recoil&&!m.effect).sort((a,b)=>movePower74(a)-movePower74(b));
 return [...safe,...(themed.length?[themed[0]]:[MOVE_DB_12.tackle||MOVE_DB_12.scratch])].filter(Boolean);
};
// Support is tied to actual completed steps (not timers, repeated rendering or opening menus).
// A persistent checkpoint makes it impossible to farm healing by reopening the page.
function beginnerSupport107(){
 const j=state.journey;
 if(!beginnerCampaign107()||state.battle||busy||centerVisit||!state.team.some(p=>p.hp>0)||j.progress<=0||j.progress>=j.total)return false;
 const at=j.progress,prior=j.nodes[at-1],mark=Math.max(0,Number(j.beginnerSupport107)||0);
 if(at<=mark)return false;
 j.beginnerSupport107=at;
 if(prior?.type!=='battle')return false;
 const phase=beginnerPhase107(),support=fieldRest105([.75,.50,.30][phase],[.60,.38,.25][phase]);
 if(support.pv||support.cured){
  addLog('Apoio de campo do Professor: '+fieldRestText105(support));
  j.lastEvent='Apoio de campo · '+fieldRestText105(support);save();render();
 }
 return true;
}
const beginnerProcessBase107=processJourneyNode13;
processJourneyNode13=function(){beginnerSupport107();return beginnerProcessBase107();};
const beginnerRestBase107=eventNode13;
eventNode13=function(node){
 if(node?.event==='rest'&&beginnerCampaign107()){
  const phase=beginnerPhase107(),j=state.journey,support=fieldRest105([1,.80,.60][phase],[1,.60,.45][phase],phase===0);
  j.progress++;j.nodes[j.progress-1].done=true;
  j.lastEvent='Posto de apoio do Professor: '+fieldRestText105(support);addLog(j.lastEvent);save();render();schedule();return;
 }
 return beginnerRestBase107(node);
};
// Visible gentle guidance. Never blocks the journey, even at a new-player checkpoint.
function beginnerPanel107(){
 if(!beginnerCampaign107()||!state.team.length)return '';
 const j=state.journey,phase=beginnerPhase107(),team=state.team.length,range=beginnerRange107(routeForNode13(j.nodes[j.progress]),stageDescriptor13());
 const names=['Primeiras descobertas','Forme sua equipe','Prepare o desafio de Brock'];
 const tips=['Pokémon de nível baixo, golpes simples e apoio frequente. As capturas respeitam chance, PV e estoque; novos companheiros entram na equipe automaticamente até seis.','A dificuldade sobe por trecho; diversifique tipos e mantenha as poções em estoque.','O líder continua um desafio real. Tipos Água, Planta ou Lutador ajudam contra Rocha.'];
 return '<section class="beginner107" aria-label="Primeiros passos"><header>'+icon65('adventure',42)+'<div><small>PRIMEIRO LAÇO · APRENDIZADO</small><h3>'+names[phase]+'</h3></div><span class="pill">Equipe '+team+'/6</span></header><p>'+tips[phase]+'</p><div class="beginner-stages107">'+names.map((x,i)=>'<span class="'+(i===phase?'active':i<phase?'done':'')+'">'+(i+1)+' · '+esc(x)+'</span>').join('')+'</div><small>'+(range?'Adversários de rota Nv. '+range[0]+'–'+range[1]+' · ':'')+'Apoio após encontros concluídos: '+[75,50,30][phase]+'% dos PV máximos, limitado à vida perdida. Desmaios podem ocorrer, mas etapas concluídas ficam guardadas.</small><div class="controls"><button class="mini" data-tab="guides">Guias do treinador ›</button><button class="mini" data-tab="team">Organizar equipe ›</button></div></section>';
}
function leaderPrep107(){
 const d=stageDescriptor13(),j=state.journey;
 if(d.type!=='gym'||!state.team.length||j.progress<j.total*.67||state.battle?.investigation91||typeof expeditionActive106==='function'&&expeditionActive106()||typeof investigation91==='function'&&investigation91()?.phase==='active'||typeof rematchRun103==='function'&&rematchRun103())return '';
 const leader=GYMS[d.index],targets=leader.team.map(([n,lv])=>({n,lv})),highest=Math.max(...targets.map(t=>t.lv));
 const coverage=p=>targets.filter(t=>getMoves(p).some(m=>m.category!=='status'&&!m.fixedDamage74&&typeMultiplier74(m.t,DB[t.n].code)>1)).length;
 const covered=targets.filter(t=>state.team.some(p=>getMoves(p).some(m=>m.category!=='status'&&!m.fixedDamage74&&typeMultiplier74(m.t,DB[t.n].code)>1))).length;
 const ready=state.team.filter(p=>p.lv>=highest-4).length,bench=state.box.filter(p=>p.hp>0&&!nurseryHas(p.uid)&&state.training?.uid!==p.uid).map(p=>({p,c:coverage(p)})).filter(x=>x.c>0).sort((a,b)=>b.c-a.c||b.p.lv-a.p.lv).slice(0,3);
 return '<section class="beginner107 leader-prep107"><header>'+icon65('duel',38)+'<div><small>ESTRATÉGIA · '+esc(leader.badge.toUpperCase())+'</small><h3>Prepare o confronto com '+esc(leader.leader)+'</h3></div><span class="pill">'+covered+'/'+targets.length+' cobertos</span></header><p>A equipe tem '+ready+' Pokémon no nível sugerido (Nv. '+Math.max(1,highest-4)+'+). '+covered+' de '+targets.length+' adversários têm ao menos um golpe superefetivo equipado na equipe. Isso não garante vitória: níveis, resistência, status e estoque também importam.</p><small>'+(bench.length?'Opções na reserva com vantagem de tipos: '+bench.map(x=>esc(DB[x.p.n].name)+' Nv. '+x.p.lv).join(' · '):'Consulte os golpes equipados ou procure novas espécies para ampliar a cobertura.')+'</small><div class="controls"><button class="mini" data-tab="team">Rever formação ›</button><button class="mini" data-act="synergyOpen102">Analisar cobertura ›</button></div></section>';
}
const beginnerAdventureBase107=adventure;
adventure=function(...args){
 const h=beginnerAdventureBase107(...args),panel=beginnerPanel107()+leaderPrep107();if(!panel)return h;
 return h+panel;
};
window.PokemonLacosBeginner107={range:beginnerRange107,phase:beginnerPhase107,panel:beginnerPanel107,support:beginnerSupport107};
