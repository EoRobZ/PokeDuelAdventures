'use strict';
// Transparent route policy: show the next support opportunity and exact retry rules.
function supportPanel105(){
 const j=ensureJourney13(),d=stageDescriptor13();
 if(d.type==='postgame'||typeof investigation91==='function'&&investigation91()?.phase==='active'||typeof rematchRun103==='function'&&rematchRun103()||typeof towerRun100==='function'&&towerRun100())return '';
 const upcoming=j.nodes.slice(j.progress).find(n=>n.event==='rest'||n.event==='trainer'||n.event==='boss');
 const after=upcoming?(upcoming.event==='rest'?'Etapa '+(upcoming.index+1)+' · posto de apoio':'Após o duelo da etapa '+(upcoming.index+1)):'Antes do desafio final';
 const retry=retryDepth105(),rule=d.type==='league'?'Derrotas comuns preservam as etapas; perder para o líder retorna ao trecho final.':'Derrotas comuns preservam as etapas; somente a derrota para o líder reinicia o percurso.';
 const range=d.type==='league'?journeyRange105(ROUTES.find(r=>r.id==='victory'),d):null;
 return '<section class="support105" aria-label="Plano de recuperação"><span class="support-icon105">'+icon65('rest',38)+'</span><div><span class="eyebrow">TRAVESSIA SEGURA · ETAPAS PRESERVADAS</span><h3>'+esc(after)+'</h3><p>Os postos e as vitórias contra treinadores recuperam a equipe fora de combate. '+esc(rule)+'</p>'+(retry?'<div class="support-retry105">'+retry+' tentativa(s) nesta etapa'+(retry>=2?' · ajuste de dificuldade: até '+retryOffset105()+' níveis a menos nos encontros de rota':'')+'</div>':'')+'</div><div class="support-progress105"><small>NÓS PRESERVADOS</small><b>'+j.progress+'/'+j.total+'</b>'+(range?'<small>Rota Nv. '+range[0]+'–'+range[1]+'</small>':'')+'</div></section>';
}
const supportAdventure105=adventure;
adventure=function(...args){
 const h=supportAdventure105(...args),panel=supportPanel105();
 if(!panel)return h;
 const marker='<div class="card stage-card';
 return h.includes(marker)?h.replace(marker,panel+marker):h+panel;
};
