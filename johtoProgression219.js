'use strict';
// DEV-only regional atlas. Receives a detached checkpoint, never changes it,
// never calls Kanto's global atlas and never includes a playable switch.
function johtoTrainerArt219(name){
 const known=new Set(['falkner','bugsy','whitney','morty','chuck','jasmine','pryce','clair','will','koga','bruno','karen','lance']);
 const key=String(name).toLowerCase();
 return known.has(key)?'assets/trainers/johto/'+key+'.png':null;
}
function johtoProgression219(s){
 if(regionId188(s)!=='johto'||!s.regionRecords196?.records?.kanto||!s.regionPractice215)return '';
 const c=JOHTO_CATALOG194,gym=s.campaign?.badges,league=s.campaign?.league;
 if(!Number.isInteger(gym)||gym<0||gym>8||!Number.isInteger(league)||league<0||league>5||league&&gym!==8)return '';
 const stage=gym<8?c.gyms[gym]:league<5?c.league[league]:null;
 const routeIds=gym<8?stage.routes:league<5?[c.leagueRoute]:[c.postgameRoute];
 const goals=gym<8?stage.goals:league<5?[c.leagueGoal]:[c.postgameGoal];
 const details=routeIds.map((id,i)=>{const r=c.routes.find(x=>x.id===id),count=Math.max(0,Math.min(goals[i],Number(s.routeWins?.[id])||0));return '<article class="johto-route219"><div><b>'+esc(r.title)+'</b><small>'+esc(r.desc)+'</small></div><div><strong>'+count+'/'+goals[i]+'</strong><div class="trainer183-bar"><i style="width:'+100*count/goals[i]+'%"></i></div></div></article>';}).join('');
 const badges=c.gyms.map((g,i)=>'<article class="johto-badge219 '+(i<gym?'earned':'')+'"><img src="'+esc(g.badgeAsset)+'" alt="" loading="lazy" width="56" height="56"><span>'+esc(g.badge)+'</span><small>'+(i<gym?'Conquistada':i===gym?'Em jornada':'Bloqueada')+'</small></article>').join('');
 const leaders=c.league.map((g,i)=>'<article class="johto-league219 '+(i<league?'earned':'')+'"><img src="'+esc(johtoTrainerArt219(g.leader))+'" alt="" loading="lazy" width="48" height="48"><b>'+esc(g.leader)+'</b><small>'+(i<league?'Vencido':gym===8&&i===league?'Próximo':'Bloqueado')+'</small></article>').join('');
 const team=stage?stage.team.map(([n,lv])=>'<span class="johto-opponent219">'+spr({n,shiny:false},.8)+'<b>'+esc(DB[n]?.name||johtoRow199(n)?.name||n)+'</b><small>Nv. '+lv+'</small></span>').join(''):'';
 const info=stage?'<div class="johto-stage219"><img src="'+esc(johtoTrainerArt219(stage.leader))+'" alt="" width="110" height="110"><div><small>'+esc(stage.episode)+'</small><h2>'+esc(stage.leader)+' · '+esc(stage.badge)+'</h2><p>'+esc(stage.task||'Enfrente o oponente após concluir a travessia.')+'</p></div></div>'+details+'<details class="mastery185-details"><summary>Equipe do próximo desafio</summary><div class="johto-opponents219">'+team+'</div></details>':'<h2>Johto · Liga concluída</h2>'+details;
 return '<section class="card johto-atlas219"><div class="eyebrow">TEMPORADA 02 · JOHTO · PRÉVIA</div><h1>'+esc(c.title)+'</h1><p>'+gym+'/8 insígnias · '+league+'/5 Liga · Kanto preservada</p><div class="johto-badges219">'+badges+'</div>'+info+'<details class="mastery185-details"><summary>Liga de Johto</summary><div class="johto-leagues219">'+leaders+'</div></details></section>';
}
