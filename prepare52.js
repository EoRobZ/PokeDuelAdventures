'use strict';
// Read-only readiness summary. No new route, battle loop, random roll, currency or save data.
function overview52(){
 const total=state.team.length,ready=state.team.filter(p=>p.hp>0).length,wounded=state.team.filter(p=>p.hp<maxhp(p)*.65||p.status).length;
 const balls=['ball','great','ultra'].reduce((n,k)=>n+(state.items[k]||0),0);
 const d=stageDescriptor13(),j=ensureJourney13();
 const g=d.type==='gym'?GYMS[d.index]:d.type==='league'?LEAGUE[d.index]:null;
 const routeProgress=d.routes.map((id,i)=>({id,have:state.routeWins[id]||0,goal:d.goals[i]}));
 return {total,ready,wounded,balls,d,j,g,routeProgress,needsCare:wounded>0,needsStock:balls===0};
}
function briefing52(){
 const a=overview52(),locked=!!state.battle||busy;
 return '<section class="card briefing52"><div class="cardhead"><div><div class="eyebrow">ANTES DE SEGUIR</div><h2>Preparação da expedição</h2><p class="muted">'+esc(a.d.label)+'</p></div><span class="pill">'+(locked?'Em confronto':'Planejamento')+'</span></div><div class="briefing-grid52">'+
 '<article class="'+(a.needsCare?'warning52':'')+'"><small>VITALIDADE</small><b>'+a.ready+'/'+a.total+' aptos</b><p>'+a.wounded+' com PV baixo ou status</p><button data-tab="team">Revisar equipe</button></article>'+
 '<article class="'+(a.needsStock?'warning52':'')+'"><small>CAPTURA</small><b>'+a.balls+' bolas</b><p>Comum, Great e Ultra · Master reservada</p><button data-tab="bag">Ver suprimentos</button></article>'+
 '<article><small>PERCURSO</small><b>'+a.j.progress+'/'+a.j.total+'</b><p>Etapas da expedição</p><button data-tab="adventure">Ver jornada</button></article></div>'+
 (a.routeProgress.length?'<div class="briefing-routes52"><h3>Requisitos do próximo desafio</h3>'+a.routeProgress.map(r=>'<div><span>'+esc(ROUTES.find(x=>x.id===r.id)?.name||r.id)+'</span><div class="progress"><i style="width:'+Math.min(100,100*r.have/Math.max(1,r.goal))+'%"></i></div><b>'+Math.min(r.have,r.goal)+'/'+r.goal+'</b></div>').join('')+'</div>':'')+
 '<p class="muted small">'+(locked?'Conclua o confronto para reorganizar a equipe com segurança.':'O resumo é informativo; nenhuma alteração é aplicada automaticamente.')+'</p></section>';
}
const prog52Base=progression;progression=function(){return briefing52()+prog52Base();};
const settings52Base=settings;settings=function(){return settings52Base().replace(/Gameplay Híbrido 0\.51\.0[^<]*/,'Gameplay Híbrido 0.52.0 · preparação da jornada.');};
if(state.team.length)render();
