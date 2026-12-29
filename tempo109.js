'use strict';
// 1.0.9: a persistent, automatic route cadence independent of combat playback speed.
// Each elapsed travel timer opens exactly one encounter: no automatic offline reward batch.
const tempoGym109=[60,95,135,165,195,230,260,290],tempoLeague109=[310,325,340,355,370];
function battleDelay109(ms){return Math.round(ms/Math.max(1,Math.min(3,Number(state?.speed)||1)));}
function travelSeconds109(j,node=j?.nodes?.[j.progress],peak=0){
 if(!j)return 2;
 if(j.progress>=j.total)return 12;
 if(j.progress<peak)return 8; // A familiar route retraces quickly after defeat to the leader.
 const i=Math.max(0,j.stageIndex||0);
 if(j.stageType==='gym'&&i===0&&j.progress<3)return [3,12,25][j.progress];
 const base=(j.stageType==='gym'?tempoGym109[i]:j.stageType==='league'?tempoLeague109[i]:60)||60;
 const weights={rest:.65,supply:.8,coins:.8,cache:.9,mystery:.9,treasure:.9,trainer:1.12,boss:1.2,rare:1.08,wild:1};
 return Math.round(base*(weights[node?.event]||1));
}
function travelKey109(j){
 return [j.stageKey,j.startedAt,j.progress,j.nodes?.[j.progress]?.event||'leader'].join(':');
}
function travelJourneyKey109(j){return [j.stageKey,j.startedAt].join(':');
}
function travelPeak109(j){
 const stamp=state?.tempo109;return stamp?.journey===travelJourneyKey109(j)&&Number.isInteger(stamp.peak)?Math.min(j.total,Math.max(j.progress,stamp.peak)):j.progress;
}
function travelClock109(j,create=false){
 if(!j||!state?.team?.length)return null;
 const stamp=state.tempo109,key=travelKey109(j),now=Date.now(),peak=travelPeak109(j),duration=travelSeconds109(j,undefined,peak)*1000;
 if(stamp&&stamp.key===key&&Number.isFinite(stamp.started)&&Number.isFinite(stamp.due)&&stamp.due-stamp.started===duration&&stamp.due-now<=duration+1000)return stamp;
 if(!create)return null;
 const next={key,journey:travelJourneyKey109(j),peak,started:now,due:now+duration};
 state.tempo109=next;
 // Save only on a new travel boundary. Repeated schedule()/tab changes reuse this due date.
 save();
 return next;
}
function journeyWait109(j){
 const stamp=travelClock109(j,true);
 return Math.max(80,stamp?stamp.due-Date.now():250);
}
function travelVisible109(){
 return !!(state?.team?.length&&!state.battle&&!busy&&state.journey&&!state.journey.paused&&state.settings.chain&&!centerVisit&&!state.captureRules16?.awaitingStock&&!(typeof investigation91==='function'&&investigation91())&&!(typeof expSelected106==='function'&&expSelected106())&&!(typeof towerRun100==='function'&&towerRun100())&&!(typeof rematchRun103==='function'&&rematchRun103())&&!state.finalQueue108);
}
function travelFormat109(ms){
 const sec=Math.max(0,Math.ceil(ms/1000));
 return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
}
function travelModel109(){
 const j=state.journey;if(!travelVisible109())return null;
 const stamp=travelClock109(j),full=travelSeconds109(j,undefined,travelPeak109(j))*1000,left=stamp?Math.max(0,stamp.due-Date.now()):full;
 return {left,percent:Math.min(100,100*(1-left/full)),title:j.progress>=j.total?'Desafio final':'Etapa '+(j.progress+1)+' · '+(typeof journeyEvent68==='function'?journeyEvent68(j.nodes[j.progress]).label:'Próximo encontro')};
}
function travelPanel109(){
 const m=travelModel109();if(!m)return '';
 return '<section class="tempo109" aria-label="Travessia automática">'+icon65('adventure',40)+'<div class="tempo-copy109"><small>TRAVESSIA AUTOMÁTICA</small><strong data-tempo-title109>'+esc(m.title)+'</strong><span>Enquanto a equipe avança, você pode consultar missões, coleção, laboratório e outras atividades.</span><div class="tempo-bar109"><i data-tempo-fill109 style="width:'+m.percent+'%"></i></div></div><div class="tempo-clock109"><small>CHEGADA PREVISTA</small><b data-tempo-left109>'+travelFormat109(m.left)+'</b><small>Ritmo de exploração fixo</small></div></section>';
}
const tempoTrackBase109=journeyTrack13;
journeyTrack13=function(...args){return tempoTrackBase109(...args)+travelPanel109();};
const tempoProgressBase109=progression;
progression=function(...args){
 const h=tempoProgressBase109(...args);
 return '<section class="card tempo-explain109"><h2>Uma viagem no seu ritmo</h2><p>Os capítulos avançam automaticamente: explorações mais longas se abrem à medida que sua equipe amadurece. A velocidade 1×, 2× ou 3× altera a apresentação dos combates, não o deslocamento entre encontros. Não é necessário esperar o fim do dia. Trechos já percorridos depois de uma derrota ao líder são atravessados mais rapidamente. Durante o caminho, as outras atividades continuam disponíveis.</p></section>'+h;
};
function refreshTravel109(){
 const el=document.querySelector('[data-tempo-left109]');if(!el)return;
 const m=travelModel109();if(!m)return;
 el.textContent=travelFormat109(m.left);
 const fill=document.querySelector('[data-tempo-fill109]');if(fill)fill.style.width=m.percent+'%';
}
setInterval(refreshTravel109,1000);
window.PokemonLacosTempo109={readingDelay:battleDelay109,travelSeconds:travelSeconds109,clock:travelClock109,wait:journeyWait109,model:travelModel109};
