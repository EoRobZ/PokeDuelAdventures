'use strict';
// SANDBOX ONLY: nine dedicated non-ordinary habitat species. The source
// must match an unlocked route and verified action. No direct ownership award.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const methods=Object.freeze({
  fishing:'Pescar no cais', 'tree-event':'Investigar a árvore', investigation:'Examinar inscrições', rock:'Levantar rochas costeiras', 'warm-zone':'Examinar a zona térmica', reef:'Explorar o recife'
 });
 function context(s=state,hour=new Date(Date.now()+s.clockOffset).getHours()){
  return {rehearsal:true,region:'johto',badges:s.campaign.badges,league:s.campaign.league,hour,initialId:s.sandbox221?.initialId,completedQuests:JOHTO_COMPANION223.filter(a=>s.companion136?.claimed?.[a.id]?.n===a.n).map(a=>a.id)};
 }
 function choices(route,method,s=state,hour=context(s).hour){
  if(!sandboxRegion221(s)||!Object.hasOwn(methods,method))return [];
  const r=regionCatalog188(s)?.routes.find(x=>x.id===route);
  if(!r||s.campaign.badges<(r.badge||0)||s.campaign.league<(r.league||0))return [];
  const c={...context(s,hour),method,habitat:route,verifiedSource:method};
  return JOHTO_ROWS199.filter(x=>r.specialSources?.some(y=>y.id===x.id&&y.method===method)&&johtoAcquire206(x.id,c).ok).map(x=>x.id);
 }
 function validSource(b,s=state){
  const x=s.sandbox221?.special224,t=b?.johtoSource221;
  return !!(x&&t&&b.region188==='johto'&&b.kind==='wild'&&!b.journeyTrainer&&!b.journeyNode&&x.token===t.token&&x.route===s.route&&x.route===t.route&&x.method===t.method&&x.hour===t.hour&&x.target===b.enemy.n&&choices(x.route,x.method,s,x.hour).includes(x.target));
 }
 const oldCapture=captureEncounter168;captureEncounter168=function(b,s=state){
  if(sandboxRegion221(s)&&b?.johtoSource221&&Object.hasOwn(methods,b.johtoSource221.method))return validSource(b,s);
  return oldCapture(b,s);
 };
 function restore(b){
  if(!validSource(b))return false;
  const x=state.sandbox221.special224;state.route=x.snapshot.route;state.settings.chain=x.snapshot.chain;state.journey.paused=x.snapshot.paused;
  state.sandbox221.special224=null;return true;
 }
 const oldRecord=recordCapture24;recordCapture24=function(...a){
  const b=state.battle,out=oldRecord(...a);
  if(validSource(b)){const p=a[0];p.originSource224={route:b.johtoSource221.route,method:b.johtoSource221.method};restore(b);}
  return out;
 };
 const oldEnd=endBattle;endBattle=function(...a){restore(state.battle);return oldEnd(...a);};
 const oldFlee=finishFlee84;finishFlee84=function(b,...a){restore(b);return oldFlee(b,...a);};
 function launch(routeId,method){
  if(!sandboxRegion221(state)||state.battle||busy||centerVisit||state.sandbox221.special224||state.sandbox221.field233||SAVE99.blocked||expSelected106()||expConflict106()||state.field192?.job||state.idle177?.queued||modalOpen128())return false;
  const hour=context().hour,pool=choices(routeId,method,state,hour);
  if(!pool.length)return false;
  const lead=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
  if(!lead)return false;
  const r=regionCatalog188(state).routes.find(x=>x.id===routeId),n=choice(pool),lv=rand(Math.min(levelCap(),r.level[0]),Math.min(levelCap(),r.level[1])),shiny=Math.random()<1/128,e=make(n,lv,shiny),token=id();
  const before=copy(state),raw=readRaw99(KEY);
  state.sandbox221.special224={token,target:n,route:routeId,method,hour,snapshot:{route:state.route,chain:state.settings.chain,paused:state.journey.paused}};
  state.route=routeId;state.active=lead.uid;state.settings.chain=false;state.journey.paused=true;
  state.battle={enemy:e,kind:'wild',region188:'johto',turn:0,paused:shiny,weather:weather(),stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,autoSwitchCount:0,lastAllyMove:null,lastEnemyMove:null,johtoSource221:{token,method,route:routeId,hour}};
  seen(n);if(shiny){ensureProfile();state.profile.metrics.shinySeen++;}
  addLog('Johto · '+methods[method]+' encontrou '+DB[n].name+'.');save();
  const persisted=parseSave99(readRaw99(KEY));if(persisted?.battle?.enemy?.uid!==e.uid){state=before;log=state.history.slice();if(raw&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível guardar o encontro.');return false;}
  tab='adventure';render();schedule();return true;
 }
 const prior=progression;progression=function(...a){
  const out=prior(...a);if(!sandboxRegion221(state))return out;
  const actions=regionCatalog188(state).routes.flatMap(r=>Object.keys(methods).filter(m=>choices(r.id,m).length).map(m=>'<button class="mini" data-act="johtoSpecial224" data-route="'+esc(r.id)+'" data-method="'+esc(m)+'">'+esc(methods[m])+' · '+esc(r.title)+'</button>'));
  return out+'<section class="card"><h2>Ações de habitat · Johto</h2><p>Procure espécies especiais no habitat correto. O percurso principal será preservado.</p><div class="controls">'+(actions.join('')||'Desbloqueie novas rotas e insígnias.')+'</div></section>';
 };
 const oldAction=action;action=function(el){if(el?.dataset?.act==='johtoSpecial224')return launch(el.dataset.route,el.dataset.method);return oldAction(el);};
 window.PokemonLacosSpecial224=Object.freeze({choices,launch});
})();
