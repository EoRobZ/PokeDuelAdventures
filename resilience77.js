'use strict';
// 0.77 — Rendering must never stop the game simulation; navigation has one guarded entry point.
const runtime77={errors:[],recoveries:0,lastPaint:'',idleBusy:0};
function recordRuntime77(area,err){
 const message=String(err?.message||err||'Falha inesperada').slice(0,180);
 const last=runtime77.errors.at(-1);
 if(last?.area!==area||last?.message!==message){runtime77.errors.push({area,message,time:Date.now()});if(runtime77.errors.length>12)runtime77.errors.shift();console.warn('[Laços 0.77]',area,message);}
}
function renderSection77(name,fn,fallback=''){
 try{const h=fn();if(typeof h!=='string')throw Error('Conteúdo indisponível');return h;}catch(err){recordRuntime77(name,err);return typeof fallback==='function'?fallback():fallback;}
}
function missingActivity101(){return typeof syncDay37!=='function'||typeof ensure37!=='function'||typeof TRAIN37==='undefined';}
function fallbackPage77(page){
 const missing=(window.LacosBoot101?.failed||[]).filter(x=>typeof x==='string');
 if(['training','quests'].includes(page)&&missingActivity101()&&!missing.includes('progression37.js'))missing.push('progression37.js');
 const latest=runtime77.errors.filter(e=>e.area==='tela '+page||e.area==='renderização '+page).at(-1);
 const detail=missing.length?'Arquivos de código ausentes ou não carregados: '+missing.join(', ')+'. Extraia o pacote completo na mesma pasta e recarregue a página.':latest?'Detalhe técnico: '+latest.message:'Nenhum detalhe adicional disponível.';
 return '<section class="card recovery-page77"><div>'+icon65('guardCharm',44)+'</div><div><span class="eyebrow">PROTEÇÃO DA JORNADA</span><h2>Esta tela não carregou por completo</h2><p>Seu progresso está preservado. A jornada continua quando houver um confronto válido.</p><p class="muted small">'+esc(detail)+'</p><div class="controls"><button class="primary" data-act="retryView77">Tentar novamente</button><button data-tab="adventure">Voltar à aventura</button>'+(page!=='team'?'<button data-tab="team">Equipe / PC</button>':'')+'</div></div></section>';
}
function renderPage77(page){
 const pages={adventure,progression,team,dex,bag,training,quests,settings,center:centerPage,profile:profilePage,daycare:daycarePage};
 if(typeof stylePage96==='function')pages.style=stylePage96;
 if(typeof projectsPage104==='function')pages.projects=projectsPage104;
 if(typeof guidesPage105==='function')pages.guides=guidesPage105;
 if(typeof labPage105==='function')pages.lab=labPage105;
 if(typeof expeditionPage106==='function')pages.expeditions=expeditionPage106;
 if(typeof patrolPage129==='function')pages.patrols=patrolPage129;
 if(typeof minigamesPage130==='function')pages.minigames=minigamesPage130;
 if(typeof powers79==='function')pages.powers=powers79;
 if(['training','quests'].includes(page)&&!missingActivity101()&&!state.progress37)ensure37(state);
 return renderSection77('tela '+page,pages[page]||adventure,()=>fallbackPage77(page));
}
function resumeAllowed77(){
 if(!state?.team?.length||(typeof recoveryActive90==='function'&&recoveryActive90())||tab==='center'||tab==='team'||(tab==='powers'&&typeof safePowers79!=='undefined'&&safePowers79)||teamReturn46||postgameStop66())return false;
 if(state.captureRules16?.awaitingStock&&!readyStock66())return false;
 return true;
}
function navigate77(next){
 if(!state?.team?.length)return false;
 if(!['adventure','progression','team','dex','bag','training','quests','settings','profile','daycare','powers','style','projects','guides','lab','expeditions','patrols','minigames'].includes(next))return false;
 if(teamReturn46){teamReturn46=false;clearTimeout(teamReturnTimer46);teamReturnTimer46=null;}
 if(next==='team')return openTeam63();
 tab=(next==='adventure'&&typeof recoveryActive90==='function'&&recoveryActive90())?'center':next;
 if($('main'))panelCache30.delete($('main'));
 if(resumeAllowed77())resumeJourney66();
 clearTimeout(timer);timer=null;
 try{save();}catch(err){recordRuntime77('salvamento ao navegar',err);}
 try{render();}finally{schedule();}
 return true;
}
const resilientUpdateBase77=updatePanel30;
updatePanel30=function(el,html,cache=true){
 if(!el)return;
 // Native drag is canceled when a timed render removes the source node. Keep the team DOM stable during the gesture.
 if(el.id==='main'&&tab==='team'&&typeof dragMove78!=='undefined'&&dragMove78)return;
 try{
  // A different view must replace the previous DOM; never reuse stale keyed arena nodes.
  if(el.id==='main'&&runtime77.lastPaint!==tab){
   el.innerHTML=html;panelCache30.set(el,html);runtime77.lastPaint=tab;
   if(typeof window.scrollTo==='function')window.scrollTo({top:0,left:0,behavior:'instant'});
   return;
  }
  return resilientUpdateBase77(el,html,cache);
 }catch(err){
  recordRuntime77('atualização visual '+(el.id||''),err);
  try{el.innerHTML=html;panelCache30.set(el,html);if(el.id==='main')runtime77.lastPaint=tab;}catch(failed){recordRuntime77('reconstrução visual',failed);}
 }
};
const renderBefore77=render;
render=function(){
 try{const r=renderBefore77();if(tab==='powers'&&typeof safePowers79!=='undefined'&&safePowers79&&!state.battle&&$('liveText66'))$('liveText66').textContent='Edição segura dos poderes · jornada retomada ao sair';return r;}
 catch(err){
  recordRuntime77('renderização '+tab,err);
  // Do not propagate a presentation exception into battle, capture, recovery or timer code.
  try{
   if(!state?.team?.length)return;
   const main=$('main'),right=$('right'),nav=$('navProgress');
   if(main){main.innerHTML=renderPage77(tab);panelCache30.set(main,main.innerHTML);runtime77.lastPaint=tab;}
   if(right)right.innerHTML=renderSection77('painel lateral',rightPanel);
   if(nav)nav.innerHTML=renderSection77('progresso lateral',navSummary);
   document.body.dataset.view=tab;
   for(const btn of document.querySelectorAll('.navbtn[data-tab]')){btn.classList.toggle('active',btn.dataset.tab===tab);if(btn.dataset.tab===tab)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');}
  }catch(fallbackErr){recordRuntime77('renderização alternativa',fallbackErr);try{if($('main'))$('main').innerHTML=fallbackPage77(tab);}catch(_){}}
 }
};
const scheduleBefore77=schedule;
schedule=function(){
 if(window.PokemonLacosEntry111?.pending())return;
 try{
  if(resumeAllowed77())resumeJourney66();
  return scheduleBefore77();
 }catch(err){
  recordRuntime77('agendamento',err);
  // Keep the current encounter and save intact. The liveness check will retry when safe.
  clearTimeout(timer);timer=null;
 }
};
function watchRuntime77(){
 if(window.PokemonLacosEntry111?.pending())return;
 if(!state?.team?.length||document.hidden)return;
 if(state.captureRules16?.awaitingStock&&!readyStock66())return;
 if(postgameStop66())return;
 if(busy){
  // A legitimate split turn/capture has its own scheduled callback; never interrupt it.
  if(battleActionTimer12!=null||captureTimer15!=null){runtime77.idleBusy=0;return;}
  if(++runtime77.idleBusy<2)return;
  if(captureFx15){runtime77.recoveries++;runtime77.idleBusy=0;recordRuntime77('captura','Animação sem callback retomada');abortCapture15('Animação de captura recuperada.');return;}
  if(state.battle&&state.battle.enemy.hp<=0||state.battle&&current()?.hp<=0){recordRuntime77('combate','Estado de turno requer reconciliação');return;}
  busy=false;attackFlash=false;allyHit=false;enemyFlash=false;runtime77.recoveries++;runtime77.idleBusy=0;
  recordRuntime77('combate','Turno sem callback retomado com segurança');
  try{save();render();}finally{schedule();}
  return;
 }
 runtime77.idleBusy=0;
 if(timer!=null)return;
 if((typeof recoveryActive90==='function'&&recoveryActive90())||tab==='center'&&centerVisit||state.battle&&canRunJourney66()||resumeAllowed77()){
  runtime77.recoveries++;
  schedule();
 }
}
setInterval(watchRuntime77,1800);
const actionBefore77=action;action=function(el){if(el.dataset.act==='retryView77'){const m=$('main');if(m)panelCache30.delete(m);runtime77.lastPaint='';render();schedule();return;}return actionBefore77(el);};
const settingsBefore77=settings;settings=function(){return settingsBefore77().replace(/Gameplay Híbrido 0\.76\.0[^<]*/,'Gameplay Híbrido 1.0.58 · Central de Minigames: ingressos manuais e confirmação no checkpoint.');};
window.PokemonLacosRuntime77={status:()=>({tab,busy,turn:state?.battle?.turn,protectedCapture:!!state.captureRules16?.awaitingStock,pending:timer!=null||battleActionTimer12!=null||captureTimer15!=null,recoveries:runtime77.recoveries,errors:runtime77.errors.slice()}),check:watchRuntime77};
bootComplete77=true;
render();if(state.team.length)schedule();
