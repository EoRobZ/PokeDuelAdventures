'use strict';
// A compact contextual guide shown only after a qualified leader loss.
// Preserve automatic play; do not change enemy stats, rewards or mastery.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 function panel(){
  if(!sandboxRegion221(state))return '';
  const j=state.journey,r=j?.retryBoss201;
  if(!r||r.stage!==j.stageKey||!Number.isInteger(r.count)||r.count<1||!qualificationMet184())return '';
  const d=stageDescriptor13(),cat=regionCatalog188(state),g=(d.type==='gym'?cat.gyms:d.type==='league'?cat.league:[])[d.index];
  if(!g)return '';
  return '<section class="card retry227" aria-label="Preparação para o desafio"><div class="cardhead"><div><small class="eyebrow">A equipe pode melhorar</small><h3>'+esc(g.leader)+' · '+r.count+' tentativa'+(r.count===1?'':'s')+'</h3></div><span class="pill">Mérito preservado</span></div><p>Seu percurso foi concluído. Consulte a equipe e os golpes recomendados para enfrentar este adversário; você não precisa perder o progresso.</p><div class="controls"><button data-tab="team" class="mini">Preparar equipe e golpes</button><button data-tab="training" class="mini">Treinar outro companheiro</button></div></section>';
 }
 const oldAdventure=adventure;adventure=function(...a){const h=oldAdventure(...a),p=panel();return p?p+h:h;};
 const oldProgress=progression;progression=function(...a){const h=oldProgress(...a),p=panel();return p?p+h:h;};
 window.PokemonLacosRetry227=Object.freeze({panel});
})();
