'use strict';
// Private feature: optional revisit of already-cleared habitats. Isolated save.
(function(){
 if(!hoennRevisitEnabled286())return;
 if(KEY!==HOENN_STORAGE260)throw Error('Revisit 286 requires isolated save');
 const active=()=>state?.activeRegion188==='hoenn',revisiting=()=>active()&&hoennRevisitState286(state);
 const safe=()=>active()&&!hoennFieldActive290(state)&&!state.field192?.job&&valid(state)&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked&&!modalOpen128()&&state.settings.chain===false&&state.journey.paused===true;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function preservedCampaign(a,b){return ['journey','campaign','routeWins','regionRecords196','regionPractice215','trainer183','mastery184','expedition106','field192','research189','claimed'].every(k=>eq(a[k],b[k]))&&['chapter265','chapter271','chapter276','chapter283','chapter293','chapter296','chapter299','chapter301','chapter303','johtoArchive'].every(k=>eq(a.hoenn260?.[k],b.hoenn260?.[k]));}
 function commit(draft,verify=()=>true,category=null){
  const prior=state,raw=readRaw99(KEY),oldLog=log.slice();
  if(!raw||!parseSave99(raw)||!valid(draft))return false;
  if(!beforeReplace99()){notify('Não foi possível reservar espaço para o backup da revisita. Exporte seu progresso e abra o jogo em um perfil separado do navegador. Nenhum progresso foi alterado.');return false;}
  clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();
  // Let the existing ledger observe the explicit debit across the draft swap.
  ledgerObject103=state;
  if(category)ledgerWith103(category,()=>save());else save();
  const after=parseSave99(readRaw99(KEY));
  if(!after||!preservedCampaign(after,prior)||!verify(after)){state=prior;ledgerObject103=prior;log=oldLog;if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();return false;}
  render();return true;
 }
 function open(id){
  if(!safe()||revisiting()||!hoennVisitedRoutes286(state).includes(id))return false;
  const d=copy(state);d.hoenn260.revisit286={version:1,route:id,returnRoute:d.route,openedAt:Date.now(),captureAll:true,returnAutoCapture:d.settings.autoCapture!==false};d.route=id;d.settings.autoCapture=true;
  return commit(d,a=>eq(a.hoenn260.revisit286,d.hoenn260.revisit286)&&eq(a.journey,d.journey));
 }
 function back(){
  if(!safe()||!revisiting())return false;
  const d=copy(state);d.route=d.hoenn260.revisit286.returnRoute;d.settings.autoCapture=d.hoenn260.revisit286.returnAutoCapture;delete d.hoenn260.revisit286;
  return commit(d,a=>!a.hoenn260.revisit286&&a.route===d.route&&eq(a.journey,d.journey));
 }
 function find(){
  if(!safe()||!revisiting()||!state.team.some(p=>p.hp>0))return false;
  const d=copy(state),r=hoennRoute255(d.route),pool=hoennPool260(d.route,d);
  const levels=hoennOrdinaryRange295(r,d,0);if(!pool.length||!levels)return false;
  const n=hoennTateChooseWild299(r,pool),lv=rand(...levels),shiny=Math.random()<1/128,e=make(n,lv,shiny);
  if([...d.team,...d.box].some(p=>p.uid===e.uid))return false;
  d.active=d.team.find(p=>p.uid===d.active&&p.hp>0)?.uid||d.team.find(p=>p.hp>0).uid;
  d.battle={enemy:e,kind:'wild',region188:'hoenn',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:shiny,weather:weather(),stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,autoSwitchCount:0,hoennSource260:{method:'wild',route:r.id,...hoennSourceRange295(r,d,0)},hoennRevisit286:true};
  if(!d.seen.includes(n))d.seen.push(n);if(shiny){d.profile.metrics.shinySeen++;if(!d.shinySeen24.includes(n))d.shinySeen24.push(n);}d.history=[...d.history,DB[n].name+(shiny?' Shiny':'')+' apareceu na revisita a '+r.title+'.'].slice(-80);
  if(!commit(d,a=>a.battle?.enemy.uid===e.uid&&hoennRevisitBattle286(a.battle,a)&&eq(a.journey,d.journey)))return false;
  schedule();return true;
 }
 function mode(){
  if(!safe()||!revisiting())return false;const d=copy(state);d.hoenn260.revisit286.captureAll=!d.hoenn260.revisit286.captureAll;d.settings.autoCapture=d.hoenn260.revisit286.captureAll;return commit(d,a=>a.settings.autoCapture===d.settings.autoCapture);
 }
 function leave(){
  if(!revisiting()||!state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||!valid(state))return false;
  const d=copy(state),name=DB[d.battle.enemy.n].name;
  if(d.battle.enemy.shiny)d.profile.metrics.shinyMissed++;
  d.battle=null;d.captureRules16.awaitingStock=false;
  d.history=[...d.history,name+' · encontro encerrado sem recompensa.'].slice(-80);
  return commit(d,a=>!a.battle&&eq(a.journey,d.journey)&&eq(a.items,d.items)&&a.money===d.money);
 }
 function stock(item){
  if(!revisiting()||busy||SAVE99.blocked||!['ball','great','ultra'].includes(item))return false;
  const price=ITEMS[item]?.cost,qty=Math.min(5,Math.floor(state.money/price));
  if(!price||qty!==5)return false;
  const d=copy(state);d.items[item]+=qty;d.money-=qty*price;
  return commit(d,a=>a.items[item]===d.items[item]&&a.money===d.money&&a.ledger103.rows.at(-1)?.delta===-qty*price&&a.ledger103.rows.at(-1)?.category==='Mercado manual','Mercado manual');
 }
 const oldCaught=caught;caught=function(n){if(revisiting()&&!state.caught.includes(n)&&(HOENN_PREVIEW_IDS260.includes(n)||hoennLegacyNormanSpecies293(n,state)||hoennLegacyTateSpecies299(n,state)||hoennLegacyWallaceSpecies301(n,state)||hoennLeagueOwned303(state)&&HOENN_LEAGUE_OLDER303.includes(n))){const a=state.hoenn260.revisitExcluded286||(state.hoenn260.revisitExcluded286=[]);if(!a.includes(n))a.push(n);}return oldCaught(n)};
 const oldCounters=qualificationCounters185;qualificationCounters185=function(s){const x=oldCounters(s);if(s?.activeRegion188==='hoenn')x.collection=Math.max(0,x.collection-(s.hoenn260?.revisitExcluded286||[]).length);return x};
 const priorAdventure=adventure;adventure=function(...args){
  if(!active())return priorAdventure(...args);
  if(!revisiting()){
   const ids=hoennVisitedRoutes286(state);
   return priorAdventure(...args)+(ids.length?'<section class="card"><h2>Revisitar habitats</h2><p>Pause o percurso fora de combate para revisitar áreas concluídas. Capturas normais e Shiny sem repetir etapas nem prêmios de campanha.</p>'+ids.map(id=>'<button '+(safe()?'':'disabled')+' data-act="hoennRevisitOpen286" data-id="'+id+'">'+esc(hoennRoute255(id).title)+'</button>').join(' ')+'</section>':'');
  }
  const b=state.battle,r=hoennRoute255(state.route),can=!b&&!busy&&state.team.some(p=>p.hp>0);
  return title(r.title,'DEV290 · Revisita de habitat')+'<section class="card"><b>Excursão livre · campanha pausada</b><p>Capturas e recompensas do combate selvagem são reais. Sem insígnias, missões ou mérito de campanha.</p>'+(!b?'<button class="primary" '+(can?'':'disabled')+' data-act="hoennRevisitFind286">Buscar Pokémon selvagem</button> <button data-act="hoennRevisitBack286">Voltar ao percurso</button> <button data-act="hoennRevisitMode286">'+(state.hoenn260.revisit286.captureAll?'Modo caça: ativo':'Modo treino: ativo')+'</button>':'<button data-act="hoennRevisitPause286">'+(b.paused?'Retomar combate':'Pausar combate')+'</button> <button data-act="hoennRevisitLeave286" '+(busy?'disabled':'')+'>Encerrar encontro (sem prêmio)</button>')+'<p>Reposição opcional (saldo único): '+['ball','great','ultra'].map(k=>'<button data-act="hoennRevisitStock286" data-item="'+k+'" '+(state.money<5*ITEMS[k].cost||busy?'disabled':'')+'>5 × '+esc(ITEMS[k].name)+' · ₽ '+(ITEMS[k].cost*5)+'</button>').join(' ')+'</p>'+(!can&&!b?'<p>Equipe sem PV: retorne ao percurso e use a recuperação normal.</p>':'')+'</section>'+arena()+(b?'<section class="card"><h3>Capturar</h3>'+['ball','great','ultra'].map(k=>'<button data-act="capture" data-item="'+k+'" '+(!state.items[k]||!captureHpReady18(b.enemy)||busy?'disabled':'')+'>'+esc(ITEMS[k].name)+' × '+state.items[k]+'</button>').join(' ')+'</section>':'');
 };
 const priorAction=action;action=function(el){
  const a=el?.dataset?.act;
  if(a==='hoennRevisitOpen286')return open(el.dataset.id);
  if(!revisiting())return active()&&state.hoenn260?.revisit286?false:priorAction(el);
  if(a==='hoennRevisitBack286')return back();
  if(a==='hoennRevisitFind286')return find();
  if(a==='hoennRevisitMode286')return mode();
  if(a==='hoennRevisitStock286')return stock(el.dataset.item);
  if(a==='hoennRevisitLeave286')return leave();
  if(['hoennRevisitPause286','resumeBattle','toggleBattlePause'].includes(a)&&state.battle&&!busy&&!SAVE99.blocked){
   state.battle.paused=a==='resumeBattle'?false:!state.battle.paused;
   if(!state.battle.paused&&state.captureRules16)state.captureRules16.awaitingStock=false;
   save();render();schedule();return true;
  }
  if(['capture','useBall'].includes(a)&&['ball','great','ultra'].includes(el.dataset.item||el.dataset.id)&&state.battle&&captureHpReady18(state.battle.enemy))return priorAction(el);
  if(['save','export','exportSave','import','downloadBackup99','downloadReplaced99','speed','close','closeModal','retryView77'].includes(a))return priorAction(el);
  return false;
 };
 const oldNav=navigate77;navigate77=function(next){if(revisiting()&&!['adventure','progression','settings'].includes(next))return false;return oldNav(next)};
 const oldCampaign=campaignAction;campaignAction=function(...args){return revisiting()?false:oldCampaign(...args)};
 render();
})();
