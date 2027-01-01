'use strict';
// Regional field trips. Revisit any unlocked habitat, without resetting or
// awarding main-campaign progress. Real ordinary/rare wild battle engine.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const RARE=1/24,SHINY=1/128,BATCH=10;
 function context(s=state,hour=new Date(Date.now()+s.clockOffset).getHours()){
  return {rehearsal:true,region:'johto',badges:s.campaign.badges,league:s.campaign.league,hour,initialId:s.sandbox221?.initialId,completedQuests:JOHTO_COMPANION223.filter(a=>s.companion136?.claimed?.[a.id]?.n===a.n).map(a=>a.id)};
 }
 function routes(s=state){return sandboxRegion221(s)?regionCatalog188(s).routes.filter(r=>s.campaign.badges>=(r.badge||0)&&s.campaign.league>=(r.league||0)):[];}
 function field(s=state){return s.sandbox221?.field233||null;}
 function pool(route,method,s=state,hour=context(s).hour,w=weather()){
  if(!sandboxRegion221(s)||!routes(s).some(r=>r.id===route))return [];
  const q=johtoHabitat214(route,context(s,hour),w,method,s);
  return method==='rare'?(q?.rare||[]):(q?.ordinary||[]);
 }
 const safe=()=>sandboxRegion221(state)&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked&&!state.sandbox221.special224&&!state.field192?.job&&!state.idle177?.queued&&!expSelected106()&&!expConflict106()&&!raidCurrent124()&&!modalOpen128();
 let restored=null;
 function restoreFlags(){if(restored?.owner!==state||state.battle){restored=null;return;}const x=restored.session;state.route=x.snapshot.route;state.settings.chain=x.snapshot.chain;state.journey.paused=x.snapshot.paused;state.routeWins[x.route]=x.snapshot.routeWins;}
 function restore(x){
  // Keep all actual battle outcomes, captures, XP and inventory. Only the
  // campaign's route, flags and route-qualification counter are restored.
  restored={owner:state,session:x};restoreFlags();
  state.sandbox221.field233=null;
  addLog('Pesquisa de habitat concluída em '+(routes().find(r=>r.id===x.route)?.title||'Johto')+'.');
 }
 function begin(route){
  if(!safe()||field()||!pool(route,'wild').length)return false;
  const old=copy(state),raw=readRaw99(KEY);
  state.sandbox221.field233={version:1,route,remaining:BATCH,total:BATCH,encounterToken:null,stop:false,snapshot:{route:state.route,chain:state.settings.chain,paused:state.journey.paused,routeWins:state.routeWins[route]||0}};
  state.route=route;state.settings.chain=false;state.journey.paused=true;tab='adventure';
  save();
  const check=parseSave99(readRaw99(KEY));if(check?.sandbox221?.field233?.route!==route){state=old;log=state.history.slice();if(raw&&readRaw99(KEY)!==raw)preserve99(KEY,raw);return false;}
  render();schedule();return true;
 }
 function spawn(){
  const x=field();if(!x||x.encounterToken||x.stop||x.remaining<1||!safe()||tab!=='adventure')return false;
  const lead=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
  if(!lead){restore(x);save();render();schedule();return false;}
  const r=routes().find(r=>r.id===x.route),hour=context().hour,w=weather(),rare=pool(x.route,'rare',state,hour,w),ordinary=pool(x.route,'wild',state,hour,w);
  if(!r||!ordinary.length){restore(x);save();render();schedule();return false;}
  const method=rare.length&&Math.random()<RARE?'rare':'wild',n=choice(method==='rare'?rare:ordinary);
  const lv=rand(Math.min(levelCap(),r.level[0]),Math.min(levelCap(),r.level[1])),e=make(n,lv,Math.random()<SHINY),token=id();
  state.route=x.route;state.active=lead.uid;x.encounterToken=token;
  state.battle={enemy:e,kind:'wild',region188:'johto',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:!!e.shiny,weather:w,stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,autoSwitchCount:0,johtoField233:{token,route:x.route,method,hour,weather:w}};
  window.PokemonLacosEnemy284?.init(state.battle,'field');
  seen(n);if(e.shiny){ensureProfile();state.profile.metrics.shinySeen++;}
  addLog('Pesquisa de habitat · '+DB[n].name+' apareceu em '+r.title+'.');
  save();render();schedule();return true;
 }
 function verified(b,s=state){
  const x=field(s),t=b?.johtoField233;
  return !!(sandboxRegion221(s)&&x&&t&&x.encounterToken===t.token&&x.route===t.route&&s.route===x.route&&b.region188==='johto'&&b.kind==='wild'&&!b.journeyTrainer&&!b.journeyNode&&['wild','rare'].includes(t.method)&&pool(t.route,t.method,s,t.hour,t.weather).includes(b.enemy.n));
 }
 const oldCapture=captureEncounter168;
 captureEncounter168=function(b,s=state){return b?.johtoField233?verified(b,s):oldCapture(b,s);};
 const oldRecord=recordCapture24;recordCapture24=function(p,e,...v){
  const b=state.battle,t=b?.johtoField233;if(t&&verified(b))p.originSource233={route:t.route,method:t.method,region:'johto'};
  return oldRecord(p,e,...v);
 };
 // Settlement is committed by the original engine after its turn animation.
 // Its bare wild battle can increment routeWins; that field is explicitly
 // restored before the actual save so a revisit cannot skip a gym requirement.
 const oldSave=save;
 save=function(...a){
  const x=field();
  if(sandboxRegion221(state)&&x&&!state.battle&&x.encounterToken){
   state.routeWins[x.route]=x.snapshot.routeWins;x.encounterToken=null;x.remaining--;
   if(x.stop||x.remaining<=0||!state.team.some(p=>p.hp>0))restore(x);
  }
  if(restored)restoreFlags();
  return oldSave(...a);
 };
 const oldSchedule=schedule;
 schedule=function(...args){
  if(restored)restoreFlags();
  const x=field();
  if(sandboxRegion221(state)&&x&&!state.battle){
   // An edit queued during this habitat encounter must settle at its safe
   // boundary. Keep the field session paused, then resume from adventure.
   if(tab==='powers'&&safePowers79&&!busy&&pendingPower92)return oldSchedule(...args);
   clearTimeout(timer);timer=null;
   if(tab==='adventure'&&safe())timer=setTimeout(()=>{timer=null;if(field()===x)spawn();},Math.max(300,700/state.speed));
   return;
  }
  return oldSchedule(...args);
 };
 function stop(){
  const x=field();if(!x||!sandboxRegion221(state))return false;
  if(state.battle){x.stop=true;save();render();return true;}
  restore(x);save();render();schedule();return true;
 }
 function card(){
  if(!sandboxRegion221(state))return '';
  const x=field();if(x){const r=routes().find(r=>r.id===x.route);return '<section class="card"><div class="cardhead"><h3>Pesquisa de habitat · '+esc(r?.title||'Johto')+'</h3><span class="pill">'+(x.total-x.remaining)+'/'+x.total+' encontros</span></div><button class="mini" data-act="johtoFieldStop233">'+(x.stop?'Retorno agendado':'Encerrar após o encontro')+'</button></section>';}
  return '<section class="card"><h2>Revisitar habitats</h2><p>Escolha um lugar que já visitou. Até dez encontros reais, incluindo raros e Shiny, sem reiniciar a campanha.</p><details><summary>Habitat e espécies disponíveis</summary>'+routes().filter(r=>pool(r.id,'wild').length).map(r=>'<article class="row between"><div><b>'+esc(r.title)+'</b><small> · '+pool(r.id,'wild').length+' espécies neste horário'+(pool(r.id,'rare').length?' · encontro raro possível':'')+'</small></div><button class="mini" data-act="johtoFieldStart233" data-id="'+esc(r.id)+'" '+(!safe()?'disabled':'')+'>Explorar</button></article>').join('')+'</details></section>';
 }
 const oldProgress=progression;progression=function(...a){return oldProgress(...a)+card();};
 const oldAdventure=adventure;adventure=function(...a){return (field()?card():'')+oldAdventure(...a);};
 const oldAction=action;action=function(el){const d=el?.dataset||{};if(restored)restored=null;
  if(d.act==='johtoFieldStart233')return begin(d.id);
  if(d.act==='johtoFieldStop233')return stop();
  if(field()&&['expStart106','johtoSpecial224','johtoLegendStart231','johtoLegendReveal231','raidQueue124','fieldStart192','johtoEvolve225','johtoCraft225'].includes(d.act))return false;
  return oldAction(el);
 };
 if(sandboxRegion221(state)&&field()&&state.battle?.johtoField233){resetTransient30();tab='adventure';render();schedule();}
 window.PokemonLacosField233=Object.freeze({routes:()=>routes().map(r=>r.id),pool,begin,stop,verified});
})();
