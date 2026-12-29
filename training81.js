'use strict';
// 0.81 — one safe individual session in the PC, real +1 of the chosen IV; no battle timers touched.
const TRAIN_KEYS81=Object.freeze(['hp','atk','def','spa','spd','spe']);
const TRAIN_ICONS81={hp:'hp',atk:'attack',def:'defense',spa:'powerCharm',spd:'guardCharm',spe:'speed'};
let selectedTraining81='',selectedStat81='atk';
function ivPrice81(value,tier=typeof projectLevel104==="function"?projectLevel104("lab"):0){const base=250+4*value*value;return typeof projectIVPrice104==="function"?projectIVPrice104(base,tier):base;}
function ivMinutes81(value){return 2+Math.floor(value/3)+Math.floor(value*value/18);}
function ivDuration81(value,tier=typeof projectLevel104==='function'?projectLevel104('lab'):0){const base=ivMinutes81(value)*60000;return typeof projectIVTime104==='function'?projectIVTime104(base,tier):base;}
function ivSession81(t=state.training){return !!t&&Object.hasOwn(t,'iv81');}
function safeTraining81(p,own=false){
 return !!state.team.length&&!!p&&!!DB[p.n]&&state.box.some(q=>q.uid===p.uid)&&!state.team.some(q=>q.uid===p.uid)&&
 !nurseryHas(p.uid)&&!state.progress37?.trade?.includes(p.uid)&&(own?state.training?.uid===p.uid:!state.training);
}
function ivPlan81(t){
 const x=t?.iv81;
 if(!x||!TRAIN_KEYS81.includes(x.stat)||!Number.isInteger(x.from)||x.from<0||x.from>=31)return null;
 const tier=x.projectTier104===undefined?0:x.projectTier104;
 if(!Number.isInteger(tier)||tier<0||tier>3||tier>(typeof projectLevel104==='function'?projectLevel104('lab'):0))return null;
 if(!Number.isFinite(t.start37)||t.end!==t.start37+ivDuration81(x.from,tier)||x.cost!==ivPrice81(x.from,tier))return null;
 return x;
}
function remainingTraining81(t=state.training){return t?Math.max(0,Math.ceil((t.end-Date.now())/1000)):0;}
function durationTraining81(s){s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+' h ':'')+(m?m+' min ':'')+(s%60||(!m&&!h)?s%60+' s':'');}
function pctTraining81(t){return !t?0:Math.max(0,Math.min(100,100*(Date.now()-t.start37)/Math.max(1,t.end-t.start37)));}
function trainLabel81(p){return esc(DB[p.n]?.name||'Pokémon')+(p.shiny?' ✨':'')+' · Nv. '+p.lv;}
function eligibleTraining81(){return state.box.filter(p=>safeTraining81(p));}
function selectedMon81(){
 const available=eligibleTraining81(),p=available.find(q=>q.uid===selectedTraining81);
 if(p)return p;
 selectedTraining81=available[0]?.uid||'';
 return available[0]||null;
}
function trainingStatCard81(p,k){
 const v=ivsFor73(p)[k],selected=k===selectedStat81;
 return '<button type="button" class="training-stat81 '+(selected?'selected81':'')+'" aria-pressed="'+selected+'" data-act="trainStat81" data-id="'+k+'" '+(v===31?'disabled':'')+'>'+icon65(TRAIN_ICONS81[k],32)+'<span><b>'+STAT_LABELS73[k]+'</b><small>'+(v===31?'IV perfeito':'Potencial individual')+'</small><span class="training-meter81"><i style="width:'+Math.round(v/31*100)+'%"></i></span></span><strong>'+v+'<small>/31</small></strong></button>';
}
function trainingActive81(t){
 const p=state.box.find(q=>q.uid===t.uid),iv=ivSession81(t),plan=ivPlan81(t),mode=TRAIN37[t.mode37]||TRAIN37.basic,remaining=remainingTraining81(t);
 if(!safeTraining81(p,true)||iv&&(!plan||ivsFor73(p)[plan.stat]!==plan.from))return '<section class="card training-card81"><h2>Sessão indisponível</h2><p>O Pokémon ou os dados da sessão mudaram. Libere a sessão sem alterar os atributos nem o progresso da campanha.</p><button data-act="clearTraining81">Liberar sessão</button></section>';
 return '<section class="card training-card81 training-active81"><div class="training-active-art81">'+spr(p,2)+'</div><div class="training-active-content81"><small>OFICINA EM FUNCIONAMENTO</small><h2>'+trainLabel81(p)+'</h2><div class="training-active-detail81">'+(iv?icon65(TRAIN_ICONS81[plan.stat],40)+'<div><b>'+STAT_LABELS73[plan.stat]+'</b><strong>'+plan.from+' <span>→</span> '+(plan.from+1)+' <small>IV / 31</small></strong></div>':icon65('xp',40)+'<div><b>'+mode.name+'</b><strong>+'+mode.xp+' EXP · +'+mode.bond+' amizade</strong></div>')+'</div><div class="training-timing81"><span id="trainingRemaining81">'+(remaining?durationTraining81(remaining)+' restantes':'Sessão concluída!')+'</span><span id="trainingPct81">'+Math.floor(pctTraining81(t))+'%</span></div><div class="training-meter81"><i id="trainingBar81" style="width:'+pctTraining81(t)+'%"></i></div><button class="primary training-start81" id="trainingClaim81" data-act="'+(iv?'claimIV81':'claimTraining')+'" '+(remaining?'disabled':'')+'>'+(iv?'Resgatar +1 IV':'Receber EXP e amizade')+'</button><p class="muted">Completar a sessão não interrompe a sua expedição.</p></div></section>';
}
function trainingPage81(){
 const p=selectedMon81(),t=state.training;
 const eligible=eligibleTraining81();
 const hero='<header class="training-hero81 activity-hero49"><div><small>RECANTO DOS LAÇOS • ATIVIDADES</small><h1>Central de Treinamento</h1><p>Seu time aventura-se enquanto a reserva alcança novos limites.</p></div><span>'+icon65('training',70)+'</span></header>';
 if(t)return '<div class="training-page81">'+hero+trainingActive81(t)+'</div>';
 if(!p)return '<div class="training-page81">'+hero+'<section class="card training-card81"><h2>Nenhum companheiro disponível</h2><p>Deixe pelo menos um Pokémon livre no PC, sem estar na creche ou separado para troca.</p><button data-tab="team">Abrir Equipe / PC</button></section></div>';
 const ivs=ivsFor73(p);if(ivs[selectedStat81]===31)selectedStat81=TRAIN_KEYS81.find(k=>ivs[k]<31)||'atk';const v=ivs[selectedStat81],full=v===31;
 const options=eligible.map(q=>'<option value="'+esc(q.uid)+'" '+(q.uid===p.uid?'selected':'')+'>'+trainLabel81(q)+' · IV '+ivPercent13(q)+'%</option>').join('');
 return '<div class="training-page81">'+hero+'<div class="training-layout81"><section class="card training-card81 training-mon81"><div class="training-panel-eyebrow81">01 / ESCOLHA O COMPANHEIRO</div><label for="trainMon37">Pokémon livre do PC</label><select id="trainMon37">'+options+'</select><div class="training-mon-art81">'+spr(p,2.8)+'</div><h2>'+trainLabel81(p)+'</h2><div class="training-iv-overview81"><strong>'+ivPercent13(p)+'%</strong><span>Potencial total (IV)</span></div><small>Selecione o atributo que deseja desenvolver.</small></section><section class="card training-card81"><div class="training-panel-eyebrow81">02 / APERFEIÇOAMENTO INDIVIDUAL</div><h2>Treino de IV</h2><p>Um único IV por sessão, em até 31 pontos. O custo e o tempo crescem conforme o potencial.</p><div class="training-stats81">'+TRAIN_KEYS81.map(k=>trainingStatCard81(p,k)).join('')+'</div><div class="training-quote81"><div><small>RESULTADO DA SESSÃO</small><b>'+(full?'Potencial máximo':STAT_LABELS73[selectedStat81]+' · '+v+' → '+(v+1))+'</b></div><div><small>TEMPO</small><b>'+(full?'—':durationTraining81(ivDuration81(v)/1000))+'</b></div><div><small>CUSTO</small><b>'+(full?'—':'₽ '+fmt(ivPrice81(v)))+'</b></div></div><button class="primary training-start81" data-act="startIV81" data-uid="'+esc(p.uid)+'" data-id="'+selectedStat81+'" '+(full||state.money<ivPrice81(v)?'disabled':'')+'>'+(full?'Todos os IVs no máximo':state.money<ivPrice81(v)?'Saldo insuficiente':'Iniciar aperfeiçoamento · +1 IV')+'</button></section></div><section class="card training-card81"><div class="training-panel-eyebrow81">MODALIDADES TRADICIONAIS</div><h2>Experiência e amizade</h2><p>As sessões anteriores continuam disponíveis, sem mudar os IVs.</p><div class="training-old81">'+Object.entries(TRAIN37).map(([k,m])=>'<article>'+icon65(k==='bond'?'favorite':'xp',42)+'<div><b>'+m.name+'</b><small>'+m.minutes+' min · '+m.xp+' EXP · +'+m.bond+' amizade</small></div><button data-act="train37" data-id="'+k+'" '+(state.money<m.cost?'disabled':'')+'>'+(m.cost?'₽ '+m.cost:'Gratuito')+'</button></article>').join('')+'</div></section><p class="training-foot81">Uma sessão por vez. O cronômetro continua com o jogo fechado. Recolha a recompensa quando terminar; não há progresso de batalha offline.</p></div>';
}
function fallbackTraining81(error){
 const t=state.training,p=t&&state.box.find(q=>q.uid===t.uid),plan=ivPlan81(t),invalid=t&&(!safeTraining81(p,true)||ivSession81(t)&&(!plan||ivsFor73(p)[plan.stat]!==plan.from)),remaining=remainingTraining81(t);
 const status=t?(invalid?'<p>Sessão indisponível.</p><button data-act="clearTraining81">Liberar sessão</button>':'<p>'+trainLabel81(p)+' · '+(ivSession81(t)?STAT_LABELS73[plan.stat]+' +1 IV':'Treino de EXP e amizade')+'</p><span id="trainingRemaining81">'+durationTraining81(remaining)+'</span><span id="trainingPct81">'+Math.round(pctTraining81(t))+'%</span><div class="training-meter81"><i id="trainingBar81" style="width:'+pctTraining81(t)+'%"></i></div><button id="trainingClaim81" data-act="'+(ivSession81(t)?'claimIV81':'claimTraining')+'" '+(remaining?'disabled':'')+'>Resgatar conclusão</button>'):'';
 return '<section class="card training-card81"><h1>Central de Treinamento</h1><p>Modo compatível. Seu save e a campanha continuam intactos.</p>'+(t?status:'<p>Selecione um Pokémon livre no PC:</p><select id="trainMon37">'+eligibleTraining81().map(p=>'<option value="'+esc(p.uid)+'">'+trainLabel81(p)+'</option>').join('')+'</select><div class="controls">'+TRAIN_KEYS81.map(k=>'<button data-act="safeIV81" data-id="'+k+'">'+STAT_LABELS73[k]+'</button>').join('')+'</div><p>Treinos tradicionais:</p><div class="controls">'+Object.entries(TRAIN37).map(([key,m])=>'<button data-act="train37" data-id="'+key+'">'+m.name+'</button>').join('')+'</div>')+'<small>'+esc(String(error?.message||error).slice(0,120))+'</small></section>';
}
training=function(){try{return trainingPage81();}catch(error){console.warn('Treinamento 0.81: modo compatível',error);return fallbackTraining81(error);}};
function commitTraining81(){save();render();}
function startIVTraining81(uid,k){
 const p=state.box.find(q=>q.uid===uid);
 if(!TRAIN_KEYS81.includes(k)||!safeTraining81(p)){notify('Escolha um Pokémon livre do PC.');return false;}
 ensureStats73(p);const from=p.ivs[k];if(from>=31){notify('Este IV já chegou a 31.');return false;}
 const tier=typeof projectLevel104==="function"?projectLevel104("lab"):0,cost=ivPrice81(from,tier),duration=ivDuration81(from,tier);if(state.money<cost){notify('Saldo insuficiente.');return false;}
 state.money-=cost;const now=Date.now();state.training={uid,start37:now,end:now+duration,mode37:'basic',iv81:{stat:k,from,cost,...(tier?{projectTier104:tier}:{})}};
 notify('Aperfeiçoamento iniciado. A jornada continua.');commitTraining81();return true;
}
function claimIVTraining81(){
 const t=state.training;if(!ivSession81(t)||remainingTraining81(t))return false;
 const p=state.box.find(q=>q.uid===t.uid),plan=ivPlan81(t);
 if(!plan||!safeTraining81(p,true)||ivsFor73(p)[plan.stat]!==plan.from){notify('Sessão inválida: nenhum IV alterado.');return false;}
 ensureStats73(p);const oldHp=maxhp(p);
 state.training=null;p.ivs[plan.stat]=plan.from+1;
 if(p.hp>0)p.hp=Math.min(maxhp(p),p.hp+Math.max(0,maxhp(p)-oldHp));
 state.progress37.trainingCount++;addLog(DB[p.n].name+' aperfeiçoou '+STAT_LABELS73[plan.stat]+': IV '+plan.from+' → '+p.ivs[plan.stat]+'.');
 notify('Aperfeiçoamento concluído! +1 IV.');commitTraining81();return true;
}
const trainingActionBase81=action;
action=function(el){
 const a=el.dataset.act,t=state.training;
 if(a==='trainStat81'){if(TRAIN_KEYS81.includes(el.dataset.id)){selectedStat81=el.dataset.id;render();}return;}
 if(a==='startIV81'||a==='safeIV81'){const uid=a==='safeIV81'?document.getElementById('trainMon37')?.value:el.dataset.uid;return startIVTraining81(uid,el.dataset.id);}
 if(a==='claimIV81')return claimIVTraining81();
 if(a==='clearTraining81'){const p=state.box.find(q=>q.uid===t?.uid),plan=ivPlan81(t);if(t&&(!safeTraining81(p,true)||ivSession81(t)&&(!plan||ivsFor73(p)[plan.stat]!==plan.from))){state.training=null;commitTraining81();}return;}
 if(a==='train37'||a==='train'){
  const modeKey=a==='train'?'basic':el.dataset.id,mode=Object.hasOwn(TRAIN37,modeKey)?TRAIN37[modeKey]:null,uid=a==='train'?el.dataset.uid:document.getElementById('trainMon37')?.value||selectedTraining81,p=state.box.find(q=>q.uid===uid);
  if(!mode||!safeTraining81(p)||state.money<mode.cost){notify('Selecione um Pokémon disponível e confira o saldo.');return;}
  const now=Date.now();state.money-=mode.cost;state.training={uid,start37:now,end:now+mode.minutes*60000,mode37:a==='train'?'basic':el.dataset.id};notify('Treinamento iniciado.');return commitTraining81();
 }
 if(a==='claimTraining'){
  if(ivSession81(t))return claimIVTraining81();
  const p=state.box.find(q=>q.uid===t?.uid);
  if(!safeTraining81(p,true)||remainingTraining81(t))return;
  const mode=TRAIN37[t.mode37]||TRAIN37.basic;state.training=null;gain(p,mode.xp);p.bond=Math.min(255,p.bond+mode.bond);state.progress37.trainingCount++;notify('Treinamento concluído!');return commitTraining81();
 }
 return trainingActionBase81(el);
};
document.addEventListener('change',e=>{if(tab==='training'&&e.target?.id==='trainMon37'){selectedTraining81=e.target.value;render();}});
function refreshTraining81(){
 if(tab!=='training'||!state.training)return;
 const rem=document.getElementById('trainingRemaining81'),pct=document.getElementById('trainingPct81'),bar=document.getElementById('trainingBar81'),btn=document.getElementById('trainingClaim81');
 if(!rem||!pct||!bar||!btn)return;const remaining=remainingTraining81(),percent=pctTraining81(state.training);
 rem.textContent=remaining?durationTraining81(remaining)+' restantes':'Sessão concluída!';pct.textContent=Math.floor(percent)+'%';bar.style.width=percent+'%';btn.disabled=!!remaining;
}
setInterval(refreshTraining81,1000);
// If a surrounding dashboard renderer fails, the activity still opens in compatible form.
const renderTrainingBase81=render;
render=function(){
 try{return renderTrainingBase81();}
 catch(error){
  if(tab!=='training'||!state.team.length)throw error;
  console.warn('Painel de treinamento: recuperação compatível',error);
  const main=document.getElementById('main');
  if(!main)throw error;
  document.body.dataset.view='training';
  main.innerHTML=fallbackTraining81(error);
  const right=document.getElementById('right');if(right)right.innerHTML='';
  document.querySelectorAll('.navbtn').forEach(b=>b.classList.toggle('active',b.dataset.tab==='training'));
 }
};
