'use strict';
// Treino IV: conclusão automática opcional e recibo persistente; nenhuma dependência do timer de combate.
function ensureTraining93(s=state){
 const old=s.training93&&typeof s.training93==='object'?s.training93:{};
 const r=old.last,valid=r&&DB[r.n]&&typeof r.uid==='string'&&TRAIN_KEYS81.includes(r.stat)&&Number.isInteger(r.from)&&r.from>=0&&r.from<31&&r.to===r.from+1&&Number.isFinite(r.at);
 s.training93={auto:old.auto!==false,last:valid?{n:r.n,uid:r.uid,stat:r.stat,from:r.from,to:r.to,at:r.at,shiny:!!r.shiny}:null};
 return s;
}
const trainNormBefore93=normalize;normalize=function(s){return ensureTraining93(trainNormBefore93(s));};
const trainBlankBefore93=blank;blank=function(){return ensureTraining93(trainBlankBefore93());};
const oldTrainingClaim93=claimIVTraining81;
claimIVTraining81=function(){
 const t=state.training;
 if(!ivSession81(t))return false;
 if(remainingTraining81(t)){notify('O treinamento ainda não terminou. Restam '+durationTraining81(remainingTraining81(t))+'.');return false;}
 const p=state.box.find(q=>q.uid===t.uid),plan=ivPlan81(t);
 if(!plan||!safeTraining81(p,true)||ivsFor73(p)[plan.stat]!==plan.from){notify('O Pokémon ou a sessão mudou. Nenhum IV foi alterado.');return false;}
 ensureStats73(p);const oldMax=maxhp(p),uid=p.uid;
 if(!trainingTransaction162(()=>{state.training=null;p.ivs[plan.stat]=plan.from+1;
 if(p.hp>0)p.hp=Math.min(maxhp(p),p.hp+Math.max(0,maxhp(p)-oldMax));
 ensureTraining93().training93.last={n:p.n,uid:p.uid,stat:plan.stat,from:plan.from,to:p.ivs[plan.stat],at:Date.now(),shiny:!!p.shiny};
 state.progress37.trainingCount++;addLog(DB[p.n].name+' aperfeiçoou '+STAT_LABELS73[plan.stat]+': IV '+plan.from+' → '+p.ivs[plan.stat]+'/31.');},s=>!s.training&&s.box.some(q=>q.uid===uid&&q.ivs[plan.stat]===plan.from+1)&&s.training93?.last?.uid===uid))return false;
 notify(DB[p.n].name+' · '+STAT_LABELS73[plan.stat]+' '+plan.from+' → '+p.ivs[plan.stat]+'/31.');
 selectedTraining81=p.uid;selectedStat81=plan.stat;render();return true;
};
function settleTraining93(){
 if(!bootComplete77||!state.team.length||!state.training93?.auto||!state.training||remainingTraining81()||busy)return false;
 if(levelSession162())return claimLevel162();
 if(!ivSession81())return false;
 const t=state.training,p=state.box.find(q=>q.uid===t.uid),x=ivPlan81(t);
 if(!x||!safeTraining81(p,true)||ivsFor73(p)[x.stat]!==x.from)return false;
 return claimIVTraining81();
}
function trainReceipt93(){
 const level=state.training162?.last,r=state.training93?.last;if(level&&(!r||level.at>=r.at))return '<div class="training-receipt93" role="status"><div>'+icon65('xp',42)+'</div><div><small>ÚLTIMO TREINAMENTO DE NÍVEL</small><b>'+esc(DB[level.n].name)+(level.shiny?' · Shiny':'')+' · Nv. '+level.from+' → '+level.to+'</b><span>Nível conquistado no PC. '+new Date(level.at).toLocaleString('pt-BR')+'</span></div></div>';if(!r)return '';
 return '<div class="training-receipt93" role="status"><div>'+icon65('check',42)+'</div><div><small>ÚLTIMO APERFEIÇOAMENTO CONCLUÍDO</small><b>'+esc(DB[r.n].name)+(r.shiny?' · Shiny':'')+' · '+STAT_LABELS73[r.stat]+' '+r.from+' → '+r.to+'/31</b><span>O IV real já foi atualizado no Pokémon. '+new Date(r.at).toLocaleString('pt-BR')+'</span></div></div>';
}
function trainingPolicy93(){
 const automatic=state.training93?.auto!==false;
 return '<div class="training-policy93"><div><b>Conclusão automática do treinamento</b><small>'+(automatic?'Ao terminar, o nível ou +1 IV é aplicado automaticamente. Você pode voltar à aventura.':'Ao terminar, volte aqui e resgate o resultado.')+' A sessão não reinicia sozinha.</small></div><button data-act="trainingAuto93" aria-pressed="'+automatic+'" class="'+(automatic?'primary':'')+'">'+(automatic?'Ativada':'Desativada')+'</button></div>';
}
const trainingBefore93=training;
training=function(){
 let h=trainingBefore93(),t=state.training,iv=t&&ivSession81(t);
 const auto=state.training93?.auto!==false;
 if(iv){
  const plan=ivPlan81(t);
  if(plan)h=h.replace('<p class="muted">Completar a sessão não interrompe a sua expedição.</p>','<p class="muted">O custo de ₽ '+fmt(plan.cost)+' já foi pago. '+(auto?'O IV será aplicado ao término, ou você pode resgatar quando estiver pronto.':'Resgate para aplicar o +1 ao terminar.')+' O jogo usa minutos reais, inclusive com a janela fechada.</p>');
 }
 if(!t&&state.box.length&&!eligibleTraining81().length)h=h.replace('Deixe pelo menos um Pokémon livre no PC, sem estar na creche ou separado para troca.','Todos os Pokémon da reserva estão ocupados ou separados para troca. Libere um deles no PC, ou retire-o da creche.');
 const insert=trainReceipt93()+trainingPolicy93();
 const idx=h.indexOf('</header>');
 return idx>=0?h.slice(0,idx+9)+insert+h.slice(idx+9):h+insert;
};
const trainActionBefore93=action;
action=function(el){
 if(el?.dataset?.act==='trainingAuto93'){
  ensureTraining93().training93.auto=!state.training93.auto;
  notify(state.training93.auto?'Conclusão automática ativada.':'Conclusão automática desativada.');save();render();if(state.training93.auto)settleTraining93();return;
 }
 // Resolve the selected companion at click time, not from an older re-rendered card.
 if(el?.dataset?.act==='startIV81'){
  const select=document.getElementById('trainMon37'),uid=select?.value||el.dataset.uid;
  if(uid!==el.dataset.uid){selectedTraining81=uid;notify('Pokémon selecionado; confirme o atributo e o custo abaixo.');render();return;}
  return startIVTraining81(uid,el.dataset.id);
 }
 return trainActionBefore93(el);
};
ensureTraining93(state);
setInterval(settleTraining93,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)settleTraining93();});
