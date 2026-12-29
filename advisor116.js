'use strict';
// Coach de campo: lê resultados reais do capítulo e recomenda escolhas.
// Não move Pokémon, não escolhe golpes, não altera PV e não cria timers.
(function(){
 const campaign=()=>state?.journey&&/^(gym:[0-7]|league:[0-4])$/.test(state.journey.stageKey)&&!expeditionActive106()&&!(investigation91()?.phase==="active")&&!rematchRun103()&&!towerRun100()&&!state.battle?.storyFinal97;
 function recent(){if(!campaign())return [];return (state.field99?.rows||[]).filter(r=>r.stageKey===state.journey.stageKey&&r.route===state.route).slice(-12);}
 function data(){
  const rows=recent(),losses=rows.filter(r=>r.outcome==='loss');if(losses.length<2)return null;
  const last=losses.at(-1),def=DB[last.n];if(!def)return null;
  const freq={};for(const l of losses)for(const t of DB[l.n]?.code||'')freq[t]=(freq[t]||0)+1;
  const risks=Object.entries(freq).map(([t,count])=>({t,count,weak:state.team.filter(p=>mult(t,p)>1).length,resist:state.team.filter(p=>mult(t,p)<1).length})).sort((a,b)=>b.weak-a.weak||b.count-a.count);
  const risk=risks[0];if(!risk)return null;
  const offense=p=>getMoves({...p}).filter(m=>m?.category!=='status'&&!m.fixedDamage74&&m.t&&movePower74(m)>0).map(m=>({m,factor:typeMultiplier74(m.t,def.code)})).sort((a,b)=>b.factor-a.factor)[0]||{factor:0};
  const topLevel=Math.max(1,...state.team.map(p=>p.lv)),levelFloor=Math.max(1,last.lv-8);
  const suggest=state.box.filter(p=>p.hp>0&&p.lv>=levelFloor&&state.training?.uid!==p.uid&&!nurseryHas(p.uid)&&!state.progress37?.trade?.includes(p.uid)).map(p=>{
    const resist=mult(risk.t,p),best=offense(p);return {p,resist,move:best.m,factor:best.factor,score:(resist===0?5:resist<1?3:resist===1?1:-3)+(best.factor>1?2:0)+Math.min(1.5,p.lv/Math.max(1,topLevel))};
  }).filter(s=>(s.resist<1||s.factor>1)&&s.score>1).sort((a,b)=>b.score-a.score||b.p.lv-a.p.lv||ivPercent13(b.p)-ivPercent13(a.p));
  const seen=new Set();return {last,losses:losses.length,count:rows.length,risk,suggest:suggest.filter(s=>!seen.has(s.p.n)&&seen.add(s.p.n)).slice(0,3)};
 }
 let cached=null,key='',cachedState=null;
 function info(){
  if(!campaign())return null;
  const last=state.field99?.rows?.at(-1);
  const next=[state.journey.stageKey,state.route,last?.at,last?.outcome,last?.n,state.field99?.rows?.length,state.team.map(p=>p.uid+':'+p.n+':'+p.lv+':'+(p.moves79?.equipped||[]).join(',')).join('|'),state.box.length,state.training?.uid,state.nursery?.pairs?.length].join('/');
  if(next!==key||cachedState!==state){key=next;cachedState=state;cached=data()}return cached;
 }
 function panel(){
  const d=info();if(!d)return '';
  const risk=d.risk,t=types[risk.t]||risk.t,foe=DB[d.last.n],route=ROUTES.find(r=>r.id===state.route);
  const weak=risk.weak,party=state.team.length;
  const recommendation=weak>=Math.ceil(party/2)&&!risk.resist?'Seu grupo está concentrado em tipos vulneráveis. Um companheiro resistente ou imune pode reduzir o desgaste.':weak?'Troque a cobertura de tipos e confira os golpes equipados antes dos próximos encontros.':'Confira níveis, PV, golpes e estoque de recuperação; nem toda derrota é causada por fraqueza de tipo.';
  const recs=d.suggest.map(s=>'<article>'+spr(s.p,1.05)+'<div><b>'+esc(monName88(s.p))+' · Nv. '+s.p.lv+'</b><small>'+ (s.resist===0?'Imune a '+esc(t):s.resist<1?'Resiste a '+esc(t):'Opção de cobertura')+(s.factor>1&&s.move?' · '+esc(s.move.name)+' '+s.factor+'× contra '+esc(foe.name):'')+'</small></div><button class="mini" data-act="advisorPick116" data-uid="'+esc(s.p.uid)+'">Preparar troca</button></article>').join('');
  return '<section class="advisor116" aria-label="Conselho tático"><header>'+icon65('compare',40)+'<div><span class="eyebrow">CONSELHO DE CAMPO · RESULTADOS REAIS</span><h3>Vamos superar '+esc(routeTitle85(route?.id||state.route))+'</h3></div><span class="pill">'+d.losses+'/'+d.count+' derrotas recentes</span></header><div class="advisor116-main"><div class="advisor116-target">'+spr({n:d.last.n},1.35)+'<div><small>Último adversário da derrota</small><b>'+esc(foe.name)+' · Nv. '+d.last.lv+'</b><span>'+chip76(risk.t,18)+' '+weak+'/'+party+' aliados vulneráveis a esse tipo de golpe</span></div></div><p>'+recommendation+'</p></div>'+(recs?'<h4>Opções do seu PC</h4><div class="advisor116-recs">'+recs+'</div>':'<p class="muted small">Nenhum Pokémon livre no PC, em nível próximo, mostrou vantagem de tipo nesta análise. Procure novas espécies ou treine sua reserva.</p>')+'<small class="muted">Análise por tipos e golpes equipados; não prevê todos os golpes do adversário nem garante vitória. A aventura continua automaticamente.</small><div class="controls"><button data-tab="team" class="primary mini">Reorganizar equipe</button><button data-act="synergyOpen102" class="mini">Analisar sinergia</button><button data-act="guide76" class="mini">Atlas de tipos</button></div></section>';
 }
 const base=adventure;adventure=function(...args){const h=base(...args),p=panel();if(!p)return h;const at=h.indexOf('<section class="support105"');return at<0?h+p:h.slice(0,at)+p+h.slice(at)};
 const before=action;
 action=function(el){
  if(el?.dataset?.act!=='advisorPick116')return before(el);
  const uid=el.dataset.uid,d=data();
  if(!d?.suggest.some(s=>s.p.uid===uid)||!movable78(state.box.find(p=>p.uid===uid))){notify('Essa opção mudou. Confira sua equipe e reserva.');render();return;}
  navigate77('team');
  // Selection only: player still chooses the destination slot and uses existing safe transfer.
  if(tab==='team'&&location78(uid)?.zone==='box'){selectedMove78={uid,zone:'box'};render();}
 };
 window.PokemonLacosAdvisor116={data,panel};
})();
