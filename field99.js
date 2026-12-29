'use strict';
// Dossiê records actual completed encounters only; no telemetry leaves this browser.
const FIELD99_LIMIT=180;
function ensureField99(s=state){
 const old=s.field99;
 if(!old||old.version!==1||!Array.isArray(old.rows))s.field99={version:1,since:Date.now(),rows:[]};
 const f=s.field99;
 if(!Number.isFinite(f.since))f.since=Date.now();
 return f;
}
function normalizeField99(s){
 const f=ensureField99(s),count=x=>Math.min(100000,Math.max(0,Math.floor(Number(x)||0)));
 f.rows=f.rows.filter(x=>x&&DB[x.n]&&ROUTES.some(r=>r.id===x.route)&&['win','loss','capture','flee'].includes(x.outcome)&&Number.isFinite(x.at)).slice(-FIELD99_LIMIT).map(x=>({
  n:x.n,...(typeof x.stageKey==='string'&&/^(gym:[0-7]|league:[0-4]|postgame)$/.test(x.stageKey)?{stageKey:x.stageKey,step:count(x.step)}:{}),lv:Math.max(1,Math.min(100,count(x.lv))),route:x.route,outcome:x.outcome,kind:['wild','trainer','gym','league','story','investigation'].includes(x.kind)?x.kind:'wild',at:x.at,turns:count(x.turns),items:count(x.items),balls:count(x.balls),healthy:Math.min(6,count(x.healthy)),party:Math.min(6,count(x.party))
 }));
 return s;
}
const fieldBlank99=blank;blank=function(){return normalizeField99(fieldBlank99());};
const fieldNormalize99=normalize;normalize=function(s){return normalizeField99(fieldNormalize99(s));};
normalizeField99(state);
function sampleField99(b){
 if(!b?.enemy||!DB[b.enemy.n])return null;
 const kind=b.storyFinal97?'story':b.investigation91?'investigation':b.kind==='gym'||b.kind==='league'?b.kind:b.journeyTrainer||b.kind==='trainer'?'trainer':'wild';
 return {n:b.enemy.n,lv:b.enemy.lv,route:state.route,...(!b.investigation91&&!b.storyFinal97&&!b.events85&&typeof expeditionActive106==='function'&&!expeditionActive106()&&typeof rematchRun103==='function'&&!rematchRun103()&&typeof towerRun100==='function'&&!towerRun100()?{stageKey:state.journey?.stageKey,step:state.journey?.progress}:{}),kind,at:Date.now(),turns:Math.max(0,b.turn||0),items:Math.max(0,b.aiItemLedger95?.allyUsed||0),balls:Math.max(0,b.captureAttempts24||0),healthy:state.team.filter(p=>p.hp>0).length,party:state.team.length};
}
function appendField99(sample,outcome){
 if(!sample||!ROUTES.some(r=>r.id===sample.route))return;
 const f=ensureField99();f.rows.push({...sample,outcome});if(f.rows.length>FIELD99_LIMIT)f.rows.shift();
}
const endField99=endBattle;
endBattle=function(win){
 const b=state.battle,sample=sampleField99(b),wins=state.stats.wins,losses=state.stats.defeats;
 const out=endField99(win);
 // Trainer and finale phase transitions reuse the same battle object: do not count them.
 if(b&&state.battle!==b&&(state.stats.wins>wins||state.stats.defeats>losses)){
  appendField99(sample,state.stats.wins>wins?'win':'loss');save();if(tab==='progression')render();
 }
 return out;
};
const captureField99=recordCapture24;
recordCapture24=function(p,e,ball,chance){
 const sample=sampleField99(state.battle);const out=captureField99(p,e,ball,chance);
 // Capture is logged only when a Pokémon was really added to the collection.
 if([...state.team,...state.box].some(m=>m.uid===p.uid))appendField99(sample,'capture');
 return out;
};
const fleeField99=finishFlee84;
finishFlee84=function(b,item,chance,risk){
 const before=state.battle,sample=sampleField99(b),out=fleeField99(b,item,chance,risk);
 if(b&&before===b&&state.battle!==b){appendField99(sample,'flee');save();if(tab==='progression')render();}
 return out;
};
let fieldOpen99=false;
function fieldSummary99(rows){
 const result={count:rows.length,win:0,loss:0,capture:0,flee:0,turns:0,items:0,balls:0};
 for(const x of rows){result[x.outcome]++;result.turns+=x.turns;result.items+=x.items;result.balls+=x.balls;}
 return result;
}
function fieldReport99(){
 const f=ensureField99(),s=fieldSummary99(f.rows),rate=(a,b)=>b?Math.round(100*a/b):0,fmtAvg=x=>s.count?(x/s.count).toFixed(1).replace('.',','):'—';
 const routes=ROUTES.map(r=>({route:r,...fieldSummary99(f.rows.filter(x=>x.route===r.id))})).filter(x=>x.count).sort((a,b)=>b.loss-a.loss||b.count-a.count);
 const note=s.count<5?'A amostra ainda é pequena. Continue jogando para identificar tendências.':s.loss/s.count>=.25?'Muitas derrotas recentes. Revise níveis, vantagem de tipos, cobertura de golpes e a política de cura automática.':s.flee>=3&&s.flee/(s.capture+s.flee)>.4?'Fugas frequentes após tentativas de captura. Confira alcance de PV, status, bolas disponíveis e limites escolhidos.':s.items/s.count>=1?'O uso de itens é frequente. Acompanhe a reserva e prefira Pokémon que resistem aos tipos comuns da região.':'A amostra recente não mostra uma taxa elevada de derrotas ou fugas. Continue variando a cobertura de tipos.';
 const metric=(icon,label,value,detail)=>'<article class="field-stat99">'+icon65(icon,34)+'<div><small>'+label+'</small><b>'+value+'</b><span>'+detail+'</span></div></article>';
 return '<section class="card field-report99"><header><div><span class="eyebrow">DIÁRIO DE CAMPO · ANÁLISE AUTOMÁTICA</span><h2>Dossiê da jornada</h2><p>Resultados registrados desde esta atualização, até '+FIELD99_LIMIT+' encontros recentes. Nenhum dado é enviado para fora do navegador.</p></div>'+icon65('progression',48)+'</header><div class="field-grid99">'+metric('duel','Vencidas',s.win,'combates completos')+metric('ball','Capturas',s.capture,'encontros concluídos')+metric('hp','Derrotas',s.loss,'equipe derrotada')+metric('wild','Fugas',s.flee,'após tentativas')+'</div><div class="field-chart99" role="img" aria-label="'+s.win+' vitórias, '+s.capture+' capturas, '+s.loss+' derrotas e '+s.flee+' fugas">'+['win','capture','loss','flee'].map(k=>'<i class="'+k+'99" style="width:'+rate(s[k],s.count)+'%"></i>').join('')+'</div><div class="field-insight99">'+icon65('compare',34)+'<div><b>'+s.count+' encontro'+(s.count===1?'':'s')+' registrado'+(s.count===1?'':'s')+'</b><p>'+note+'</p></div></div><div class="field-minis99"><span>Turnos médios <b>'+fmtAvg(s.turns)+'</b></span><span>Itens de combate <b>'+s.items+'</b></span><span>Bolas lançadas <b>'+s.balls+'</b></span></div><div class="controls"><button class="mini" data-act="fieldToggle99" aria-expanded="'+fieldOpen99+'">'+(fieldOpen99?'Recolher detalhes':'Ver detalhes por região')+'</button><button class="mini" data-act="fieldExport99" '+(!s.count?'disabled':'')+'>Exportar relatório JSON</button></div>'+(fieldOpen99?'<div class="field-detail99"><h3>Resultados por região</h3>'+(!routes.length?'<p>Nenhum encontro registrado ainda.</p>':routes.map(r=>'<article><b>'+esc(routeTitle85(r.route.id))+'</b><span>'+r.count+' encontros</span><span>'+r.loss+' derrotas</span><span>'+r.capture+' capturas</span><span>'+r.flee+' fugas</span></article>').join(''))+'<h3>Últimos dez resultados</h3>'+f.rows.slice(-10).reverse().map(x=>'<article><b>'+esc(DB[x.n].name)+' · Nv. '+x.lv+'</b><span>'+({win:'Vitória',loss:'Derrota',capture:'Captura',flee:'Fuga'})[x.outcome]+'</span><span>'+x.turns+' turnos</span><span>'+x.items+' itens</span><span>'+x.balls+' bolas</span></article>').join('')+'</div>':'')+'</section>';
}
const fieldProgress99=progression;progression=function(){return fieldReport99()+fieldProgress99();};
const fieldAction99=action;action=function(el){
 if(el?.dataset?.act==='fieldToggle99'){fieldOpen99=!fieldOpen99;render();return;}
 if(el?.dataset?.act==='fieldExport99'){const f=ensureField99();downloadRaw99(JSON.stringify({since:f.since,summary:fieldSummary99(f.rows),rows:f.rows},null,2),'Pokemon_Lacos_dossie_local.json');return;}
 return fieldAction99(el);
};
