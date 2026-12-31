'use strict';
// DEV-only: once a trainer has actually walked the full route and earned
// qualification, a boss defeat cannot erase completed qualification.
(function(){
 const priorRetry=leaderRetry105;
 leaderRetry105=function(...a){
  const j=state.journey,b=state.battle,d=stageDescriptor13();
  if(!qualificationEnabled184()||!qualificationMet184()||!j||j.progress!==j.total||!campaignBattle(b)||b.kind!==d.type)return priorRetry(...a);
  const count=j.retryBoss201?.stage===j.stageKey?j.retryBoss201.count||0:0;
  j.retryBoss201={stage:j.stageKey,count:Math.min(1000,Math.max(0,Math.floor(count))+1)};
  j.attempts=(j.attempts||0)+1;j.streak=0;delete j.retry105;j.paused=false;state.settings.chain=true;
  // Keep all actual route completion and merit. The engine's existing
  // endBattle path still records the defeat, recovers via Center and retries
  // the actual full leader roster; no gold, badge, XP or win is granted here.
  j.lastEvent='Desafio não concluído · percurso e mérito preservados. Recupere a equipe e tente uma nova estratégia.';
  return j;
 };
 const priorProgress=progression;
 progression=function(...a){
  const h=priorProgress(...a),r=state.journey?.retryBoss201;
  if(!qualificationEnabled184()||!r||r.stage!==state.journey?.stageKey||r.count<1)return h;
  return '<section class="card"><span class="eyebrow">DESAFIO · QUALIFICAÇÃO</span><h2>Seu progresso permanece</h2><p>'+r.count+' tentativa(s) de líder não concluída(s). Você não precisa repetir a travessia já vencida. Revise tipos, golpes individuais, itens e saúde antes de tentar novamente.</p><div class="row"><button data-tab="team" class="mini">Revisar equipe</button><button data-tab="powers" class="mini">Comparar golpes</button><button data-tab="training" class="mini">Treinamento</button></div></section>'+h;
 };
})();
