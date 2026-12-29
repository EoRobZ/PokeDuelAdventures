'use strict';
// 0.68 — Expedition display only. The same saved route, nodes and expedition scheduler are used.
const EVENT68=Object.freeze({
 wild:{label:'Encontro selvagem',short:'Selvagem',icon:'wild',kind:'battle'},
 trainer:{label:'Duelo de treinador',short:'Treinador',icon:'duel',kind:'battle'},
 boss:{label:'Chefe intermediário',short:'Chefe',icon:'boss',kind:'boss'},
 rare:{label:'Encontro raro',short:'Raro',icon:'shiny',kind:'rare'},
 legend:{label:'Encontro lendário',short:'Lendário',icon:'legend',kind:'rare'},
 coins:{label:'Recompensa em moedas',short:'Moedas',icon:'coins',kind:'gift'},
 supply:{label:'Suprimentos',short:'Suprimentos',icon:'supply',kind:'gift'},
 rest:{label:'Ponto de descanso',short:'Descanso',icon:'rest',kind:'rest'},
 cache:{label:'Baú de viagem',short:'Baú',icon:'treasure',kind:'gift'},
 mystery:{label:'Evento surpresa',short:'Surpresa',icon:'mystery',kind:'mystery'},
 treasure:{label:'Tesouro',short:'Tesouro',icon:'treasure',kind:'gift'},
 destination:{label:'Desafio final',short:'Destino',icon:'trophy',kind:'boss'}
});
function journeyEvent68(node){return EVENT68[node?.event]||{label:'Evento',short:'Evento',icon:'mystery',kind:'mystery'};}
function journeyScene68(node,d){
 if(node.event==='destination')return {path:stageArt42(d),label:d.label};
 const key=worldKey42(node,node.routeId),entry=WORLD_ART42[key]||WORLD_ART42.forest;
 const path='assets/scenery/'+entry[0];
 return {path:scenePath64(path,!entry[2]&&isNight()),label:entry[1]};
}
function journeyRead68(){
 const j=ensureJourney13(),d=stageDescriptor13(),p=Math.max(0,Math.min(j.total,j.progress));
 const dest={index:j.total,event:'destination',routeId:d.routes.at(-1)||'forest'};
 return {j,d,p,nodes:[...j.nodes,dest],dest,percent:Math.round(100*p/j.total),g:d.type==='gym'?GYMS[d.index]:d.type==='league'?LEAGUE[d.index]:null};
}
function journeyStatus68(n,s){
 if(n.index<s.p)return 'done';
 if(n.index===s.p)return 'current';
 return 'upcoming';
}
function journeyStateLabel68(status){return status==='done'?'Concluída':status==='current'?'Agora':'A seguir';}
function journeyTitle68(d){return d.type==='postgame'?'Expedição especial':d.type==='league'?'Liga Pokémon · '+d.leader:'Caminho até '+d.leader;}
function journeyActivity68(s){
 if(state.captureRules16?.awaitingStock)return {kind:'protect',label:'Captura protegida'};
 if(postgameStop66())return {kind:'stop',label:'Campanha concluída'};
 if(s.j.paused)return {kind:'protect',label:'Aguardando organização'};
 return {kind:'auto',label:'Avanço automático'};
}
function journeyEventKey92(n){return Object.prototype.hasOwnProperty.call(EVENT68,n?.event)?n.event:"mystery";}
function journeyChip68(n,s,large=false){
 const status=journeyStatus68(n,s),ev=journeyEvent68(n),scene=journeyScene68(n,s.d),dest=n.event==='destination',number=dest?'FINAL':String(n.index+1).padStart(2,'0');
 const semantic=(dest?'Destino: ':'Etapa '+(n.index+1)+': ')+ev.label+' · '+scene.label+' · '+journeyStateLabel68(status);
 return '<li class="route-chip68 '+status+' event-'+ev.kind+(dest?' destination':'')+(large?' detailed':'')+'" data-event92="'+journeyEventKey92(n)+'" data-stage68="'+n.index+'" data-near68="'+(n.index===s.p+1?'1':'0')+'"'+(status==='current'?' aria-current="step"':'')+' title="'+esc(semantic)+'" aria-label="'+esc(semantic)+'" style="--scene68:url(\''+scene.path+'\')">'+
 '<div class="chip-top68"><span>'+number+'</span>'+(status==='done'?icon65('check',17,'chip-check68'):status==='current'?'<span class="chip-now68">AGORA</span>':'')+'</div>'+
 '<div class="chip-body68">'+icon65(ev.icon,40,'chip-icon68')+'<div><strong>'+esc(large?ev.label:ev.short)+'</strong><small>'+esc(scene.label)+'</small></div></div>'+(large?'<span class="chip-status68">'+journeyStateLabel68(status)+'</span>':'')+'</li>';
}
function journeyProgress68(s){
 const points=s.j.nodes.map(n=>{const status=journeyStatus68(n,s),ev=journeyEvent68(n);return '<span class="'+status+' event-'+ev.kind+'" data-event92="'+journeyEventKey92(n)+'" title="Etapa '+(n.index+1)+' · '+esc(ev.label)+'"></span>';}).join('');
 return '<div class="route-line68" style="--route-count68:'+s.j.total+'" role="progressbar" aria-label="Etapas concluídas" aria-valuemin="0" aria-valuemax="'+s.j.total+'" aria-valuenow="'+s.p+'" aria-valuetext="'+s.p+' de '+s.j.total+' concluídas">'+points+'</div>';
}
function journey68(){
 const s=journeyRead68(),active=s.nodes[s.p]||s.dest,scene=journeyScene68(active,s.d),activity=journeyActivity68(s);
 const start=Math.max(0,Math.min(s.p-1,s.nodes.length-5)),preview=s.nodes.slice(start,start+5);
 const crest=s.d.type==='gym'?badgeArt57(s.d.index):icon65(s.d.type==='postgame'?'adventure':'badge-league',42);
 const activeName=s.p===s.j.total?'Desafio final · '+s.d.leader:'Etapa '+(s.p+1)+' · '+journeyEvent68(active).label;
 return '<section class="journey68" aria-label="Trilha da jornada" style="--journey-scene68:url(\''+scene.path+'\')">'+
 '<div class="journey-hero68"><div class="journey-emblem68">'+crest+'</div><div class="journey-title68"><span class="eyebrow">VALE DOS ECOS · '+(s.d.type==='gym'?'JORNADA '+String(s.d.index+1).padStart(2,'0'):s.d.type==='league'?'LIGA':'PÓS-LIGA')+'</span><h2>'+esc(journeyTitle68(s.d))+'</h2><div class="journey-active68"><b>'+esc(activeName)+'</b><small>'+esc(scene.label)+'</small></div></div><div class="journey-meter68"><b>'+s.percent+'<span>%</span></b><small>'+s.p+' / '+s.j.total+' etapas</small></div></div>'+
 journeyProgress68(s)+'<ol class="route-preview68" aria-label="Etapas próximas">'+preview.map(n=>journeyChip68(n,s)).join('')+'</ol>'+
 '<div class="journey-footer68"><span class="journey-mode68 '+activity.kind+'"><i></i>'+activity.label+'</span><div class="journey-actions68"><button data-act="journeyDetails42" class="journey-mapbtn68" aria-haspopup="dialog">'+icon65('progression',19)+' Mapa da jornada</button><button class="mini" data-act="focus33" aria-pressed="'+state.presentation33.focus+'">'+(state.presentation33.focus?'Sair do foco':'Foco')+'</button><button class="mini" data-tab="dex">Pokédex'+(state.dexNew.length?' <span class="dex-alert33">'+state.dexNew.length+'</span>':'')+'</button><button class="mini" data-tab="settings" title="Regras de captura">Opções</button></div></div></section>';
}
function routeGroups68(nodes){
 const groups=[];
 for(const n of nodes){const last=groups.at(-1);if(last?.id===n.routeId)last.nodes.push(n);else groups.push({id:n.routeId,nodes:[n]});}
 return groups;
}
function journeyMap68(){
 const s=journeyRead68(),art=stageArt42(s.d),badge=s.d.type==='gym'?badgeArt57(s.d.index):icon65('badge-league',49);
 const groups=routeGroups68(s.j.nodes);
 const stats=[['progression','Progresso',s.p+' / '+s.j.total],['adventure','Tentativa',s.j.attempts+1],['trophy','Sequência',s.j.streak||0],['trophy','Recorde',s.j.bestStreak||0],['coins','Moedas','₽ '+fmt(state.money)]];
 return '<section class="journey-atlas68" aria-label="Mapa completo da jornada"><div class="map-head68" style="--map-dest68:url(\''+art+'\')"><div class="map-head-copy68"><span class="eyebrow">VALE DOS ECOS · MAPA DA EXPEDIÇÃO</span><h2>'+esc(journeyTitle68(s.d))+'</h2><p>Planejamento da rota atual. As etapas são cumpridas automaticamente.</p><div class="map-destination68">'+badge+'<div><strong>'+esc(s.d.label)+'</strong><small>'+(s.g?'Recompensa de vitória: ₽ '+fmt(s.g.reward||0):'Desafios especiais')+'</small></div></div></div><button class="map-close68 mini" data-act="cancel">Fechar</button></div>'+
 '<div class="map-stats68">'+stats.map(([i,k,v])=>'<div>'+icon65(i,27)+'<span><small>'+k+'</small><b>'+esc(v)+'</b></span></div>').join('')+'</div>'+
 '<div class="map-legend68">'+[['done','Concluída'],['current','Agora'],['upcoming','A seguir']].map(([k,v])=>'<span class="'+k+'"><i></i>'+v+'</span>').join('')+'<button class="mini" data-act="journeyRefresh68">Atualizar mapa</button></div>'+
 '<div class="map-body68">'+groups.map((group,i)=>{
  const r=ROUTES.find(r=>r.id===group.id),from=group.nodes[0].index+1,to=group.nodes.at(-1).index+1,done=group.nodes.filter(n=>n.index<s.p).length;
  return '<section class="map-segment68"><div class="segment-title68"><div><span class="eyebrow">TRECHO '+String(i+1).padStart(2,'0')+'</span><h3>'+esc(r?.name||'Rota')+' · '+esc(journeyScene68(group.nodes[0],s.d).label)+'</h3></div><small>Etapas '+from+'–'+to+' · '+done+'/'+group.nodes.length+'</small></div><ol class="map-route68">'+group.nodes.map(n=>journeyChip68(n,s,true)).join('')+'</ol></section>';
 }).join('')+'<section class="map-final68"><div><span class="eyebrow">DESTINO</span><h3>'+esc(s.d.label)+'</h3><small>'+(s.p===s.j.total?'Trilha concluída · desafio preparado':'Complete o percurso antes do desafio')+'</small></div><ol class="map-route68">'+journeyChip68(s.dest,s,true)+'</ol></section></div>'+
 '<p class="map-note68">O mapa mostra o estado no momento da abertura. As próximas etapas e os cenários correspondem ao percurso atual; o clima pode mudar.</p></section>';
}
journeyTrack13=journey68;
const actionBase68=action;
action=function(el){
 if(el?.dataset?.act==='journeyDetails42'||el?.dataset?.act==='journeyRefresh68'){showModal(journeyMap68());return;}
 return actionBase68(el);
};
window.PokemonLacosJourney68={read:journeyRead68,scene:journeyScene68,panel:journey68,map:journeyMap68};
if(state.team.length)render();
