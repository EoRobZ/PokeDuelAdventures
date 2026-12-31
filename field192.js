'use strict';
// DEV ONLY. Existing conservative practice engine evaluates real-time training
// assignments. Distinct from combat and offline receipts, never credits
// badges, steps, captures, items, EVs, or lifetime battle statistics.
(function(){
 const STEP=180000,OPTIONS=[15,60,240,480],CLOCK=KEY+'-field192-clock';
 let evaluator=null,pending=null,claiming=false,forecast=null,fieldSelection=null;
 const validMinutes208=n=>Number.isInteger(n)&&n>=15&&n<=480&&n%3===0;
 const num=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,1e12):0,time=v=>Number.isSafeInteger(v)&&v>0?v:0;
 const identity=s=>s.profile?.id||'';
 function cleanJob(j,s){
  if(!j||!qualificationEnabled184(s)||j.owner!==identity(s)||j.region!==regionId188(s)||j.stage!==s.journey?.stageKey||!Number.isSafeInteger(j.start)||j.start<=0||!validMinutes208(j.minutes)||j.end!==j.start+j.minutes*60000||!researchRouteOpen189(regionCatalog188(s)?.routes.find(r=>r.id===j.route),s)||!Array.isArray(j.team)||j.team.length<1||j.team.length>6||j.team.some(p=>!p||!DB[p.n]||typeof p.uid!=='string'||!Number.isFinite(p.hp)||p.hp<=0)||!Array.isArray(j.seen)||j.seen.length>1025||j.seen.some(n=>!DB[n])||typeof j.chain!=='boolean'||typeof j.paused!=='boolean')return null;
  return copy(j);
 }
 function normalizeField(s){
  const d=s.field192||{},stages={};
  for(const k of QUALIFICATION_KEYS184){const x=d.stages?.[k];if(x)stages[k]={merit:num(x.merit),sessions:num(x.sessions),attempts:num(x.attempts),wins:num(x.wins),xp:num(x.xp),coins:num(x.coins)};}
  const job=cleanJob(d.job,s);
  s.field192={version:1,stages,job,last:d.last&&typeof d.last.stage==='string'?{stage:d.last.stage,at:time(d.last.at),attempts:num(d.last.attempts),wins:num(d.last.wins),xp:num(d.last.xp),coins:num(d.last.coins),merit:num(d.last.merit)}:null};return s;
 }
 const baseBlank=blank,baseNormalize=normalize;blank=function(){return normalizeField(baseBlank());};normalize=function(s){return normalizeField(baseNormalize(s));};normalizeField(state);
 const data=(s=state)=>s.field192||normalizeField(s).field192;
 function stage(s=state,key=s.journey.stageKey){return data(s).stages[key]||(data(s).stages[key]={merit:0,sessions:0,attempts:0,wins:0,xp:0,coins:0});}
 window.fieldActive192=function(s=state){return !!data(s).job;};
 window.fieldMerit192=function(s=state){if(!qualificationEnabled184(s))return 0;return QUALIFICATION_KEYS184.slice(s.mastery184.first,qualificationIndex184(s)+1).reduce((a,k)=>a+num(data(s).stages[k]?.merit),0);};
 window.registerFieldEvaluator192=function(fn){if(!evaluator&&typeof fn==='function')evaluator=fn;};
 function clockRead(){try{const raw=localStorage.getItem(CLOCK);if(raw==null)return {};const x=JSON.parse(raw);return x&&typeof x==='object'&&!Array.isArray(x)?x:null;}catch(_){return null;}}
 function clockWrite(d){try{const raw=JSON.stringify(d);localStorage.setItem(CLOCK,raw);return localStorage.getItem(CLOCK)===raw;}catch(_){return false;}}
 function stable(){return !busy&&!state.battle&&!centerVisit&&battleActionTimer12==null&&captureTimer15==null&&!SAVE99.blocked&&valid(state);}
 function sameParty(j,s=state){const ids=new Set(s.team.map(p=>p.uid));return j.team.every(p=>ids.has(p.uid))&&s.team.filter(p=>p.hp>0).map(p=>p.uid).sort().join(':')===j.team.map(p=>p.uid).sort().join(':');}
 function special(){return !!(state.captureRules16?.awaitingStock||state.investigation91||state.raid124?.current||state.tower100?.queued||state.rematch103?.queued!=null||state.finalQueue108||typeof storyActivity128==='function'&&storyActivity128());}
 function fieldRoutes195(){const d=stageDescriptor13(state);return regionCatalog188(state).routes.filter(r=>d.routes.includes(r.id)&&researchRouteOpen189(r));}
 function fieldRoute195(){const routes=fieldRoutes195(),id=fieldSelection?.owner===state&&fieldSelection.stage===state.journey.stageKey?fieldSelection.route:researchSelected189()?.id;return routes.find(r=>r.id===id)||routes[0]||null;}
 function forecastKey195(route){return JSON.stringify([state.profile?.id,state.journey.stageKey,route,state.team,state.seen,qualificationTarget184(),qualificationEarned184()]);}
 function forecast195(route,minutes){if(!evaluator||!route||!validMinutes208(minutes))return null;const team=state.team.filter(p=>p.hp>0).map(copy),seen=[...new Set(state.seen.filter(n=>DB[n]))];
  if(!team.length)return null;
  const result=evaluator({id:'forecast195',region:regionId188(state),stage:state.journey.stageKey,route:route.id,from:0,until:minutes*60000,elapsed:minutes*60000,used:minutes*60000,team,seen,eligible:true,reason:'',field192:true,preview195:true});
  if(!result||result.attempts!==minutes/3)return null;
  return {route:route.id,minutes,wins:result.wins,attempts:result.attempts,merit:result.wins*STEP*.6,coins:result.coins};
 }
 function forecastReady197(route=fieldRoute195()){return !!(forecast&&forecast.owner===state&&route&&forecast.signature===forecastKey195(route.id));}
 function recommend197(route=fieldRoute195()){
  if(!forecastReady197(route))return null;
  const remain=Math.max(0,qualificationTarget184()-qualificationEarned184()),options=forecast.values.filter(v=>v&&v.wins>0).sort((a,b)=>a.minutes-b.minutes);
  if(!options.length)return null;
  return options.find(v=>v.merit>=remain)||options.sort((a,b)=>b.merit-a.merit||a.minutes-b.minutes)[0];
 }
 function mayStart(minutes){return validMinutes208(minutes)&&qualificationPending184()&&!(typeof window.PokemonLacosIdle177?.pending==='function'&&window.PokemonLacosIdle177.pending())&&!special()&&!window.fieldActive192()&&!SAVE99.blocked&&!!identity(state)&&!!fieldRoute195()&&state.team.some(p=>p.hp>0);}
 function verifySaved(test){const raw=parseSave99(readRaw99(KEY));return raw&&!SAVE99.detail&&test(raw);}
 function applyStart(minutes){
  if(!mayStart(minutes)||!stable())return false;
  const before=copy(state),logBefore=log.slice(),rawBefore=readRaw99(KEY),now=Date.now(),clock=clockRead(),key=identity(state);
  if(!clock||time(clock[key])>=now||!Number.isSafeInteger(now)){notify('Relógio da formação indisponível. Nada foi iniciado.');return false;}
  const selected=fieldRoute195(),prediction=forecast195(selected,minutes);
  if(!prediction||prediction.wins===0){notify('Nenhum exercício seguro previsto. Recupere ou ajuste a equipe e tente outra rota deste trecho.');return false;}
  const route=selected.id,job={owner:key,region:regionId188(state),stage:state.journey.stageKey,route,minutes,start:now,end:now+minutes*60000,team:state.team.filter(p=>p.hp>0).map(copy),seen:[...new Set(state.seen.filter(n=>researchSpecies189(n)))],chain:state.settings.chain,paused:state.journey.paused};
  if(!job.seen.some(n=>[...regionCatalog188(state).routes.find(r=>r.id===route).day,...regionCatalog188(state).routes.find(r=>r.id===route).night,...regionCatalog188(state).routes.find(r=>r.id===route).rain].includes(n))){notify('Explore primeiro o habitat para conhecer espécies de treino.');return false;}
  data().job=job;state.settings.chain=false;state.journey.paused=true;
  addLog('Formação de campo iniciada · '+minutes+' min · '+routeTitle85(route)+'.');
  save();
  if(!verifySaved(s=>s.field192?.job?.start===job.start&&s.field192.job.end===job.end&&!s.settings.chain&&s.journey.paused)){
   state=before;log=logBefore;if(rawBefore&&readRaw99(KEY)!==rawBefore&&parseSave99(rawBefore))preserve99(KEY,rawBefore);
   notify('Não foi possível salvar o início da formação.');return false;
  }
  notify('Equipe em formação. Você pode usar as outras atividades.');render();return true;
 }
 function endField(resume,reason){
  const j=data().job;if(!j)return false;const before=copy(state),raw=readRaw99(KEY);data().job=null;
  if(resume&&!state.battle){state.settings.chain=j.chain;state.journey.paused=j.paused;}
  save();if(!verifySaved(s=>!s.field192?.job)){state=before;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível liberar a formação.');return false;}
  if(reason)notify(reason);render();return true;
 }
 function claim(){
  const j=data().job;if(claiming||!evaluator||!j||Date.now()<j.end||!stable()||special()||!cleanJob(j,state)||!sameParty(j))return false;
  const clock=clockRead(),key=identity(state);
  if(!clock){notify('Não foi possível confirmar a sessão no relógio local.');return false;}
  if(time(clock[key])>=j.end){endField(true,'Sessão já processada em outro checkpoint. Nenhuma recompensa repetida.');return false;}
  const before=copy(state),oldLog=log.slice(),raw=readRaw99(KEY),priorClock=copy(clock);
  // Reserve before any evaluation. If primary write fails and the prior raw
  // save is demonstrably intact, release this reservation for a safe retry.
  clock[key]=j.end;const keys=Object.keys(clock).sort((a,b)=>time(clock[b])-time(clock[a]));for(const k of keys.slice(128))delete clock[k];
  if(!clockWrite(clock)){notify('Não foi possível confirmar a sessão.');return false;}
  claiming=true;
  try{
   const result=evaluator({id:'field192@'+key,region:j.region,stage:j.stage,route:j.route,from:j.start,until:j.end,elapsed:j.end-j.start,used:j.end-j.start,team:copy(j.team),seen:j.seen.slice(),eligible:true,reason:'',field192:true});
   if(!result||result.stage!==j.stage||result.region!==j.region||result.attempts!==(j.end-j.start)/STEP||!Number.isInteger(result.wins)||result.wins<0||result.wins>result.attempts)throw Error('Resultado inválido');
   const merit=result.wins*STEP*.6,rec=stage(state,j.stage);rec.merit+=merit;rec.sessions++;rec.attempts+=result.attempts;rec.wins+=result.wins;rec.xp+=result.xp;rec.coins+=result.coins;
   data().last={stage:j.stage,at:j.end,attempts:result.attempts,wins:result.wins,xp:result.xp,coins:result.coins,merit};data().job=null;state.settings.chain=j.chain;state.journey.paused=j.paused;
   const money=state.money;addLog('Formação concluída · '+result.wins+'/'+result.attempts+' práticas seguras · +'+Math.floor(merit/60000)+'min de mérito.');ledgerWith103('Treinamento',()=>save());
   if(!verifySaved(s=>!s.field192?.job&&s.field192.last?.at===j.end&&s.field192.last.merit===merit&&s.money===money))throw Error('Falha de confirmação');
   notify('Formação concluída: '+result.wins+' práticas seguras. Nenhuma insígnia concedida automaticamente.');render();return true;
  }catch(_){
   state=before;log=oldLog;
   if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);
   if(readRaw99(KEY)===raw)clockWrite(priorClock);
   notify('Não foi possível confirmar a formação. O checkpoint anterior foi preservado.');render();return false;
  }finally{claiming=false;}
 }
 const beforeAction=action;
 action=function(el){const a=el?.dataset?.act;
  if(a==='fieldRoute195'){
   const route=fieldRoutes195().find(r=>r.id===el.dataset.id);
   if(!route||!qualificationPending184()||data().job||pending)return false;
   fieldSelection={owner:state,stage:state.journey.stageKey,route:route.id};forecast=null;render();return true;
  }
  if(a==='fieldForecast195'){
   if(!qualificationPending184()||data().job||pending||!stable())return false;
   const route=fieldRoute195();if(!route)return false;
   const values=OPTIONS.map(min=>forecast195(route,min));const remaining=Math.max(0,qualificationTarget184()-qualificationEarned184());
   // Every deterministic three-minute drill is a prefix of longer sessions.
   // Use binary search for the shortest sufficient session, not a jump
   // from 15 minutes to a full hour for one missed minute of merit.
   const first=values.find(v=>v&&v.merit>=remaining);
   if(first&&first.minutes>15){
    let lo=5,hi=first.minutes/3;
    while(lo<hi){const mid=Math.floor((lo+hi)/2),v=forecast195(route,mid*3);if(v&&v.merit>=remaining)hi=mid;else lo=mid+1;}
    const exact=forecast195(route,lo*3);
    if(exact&&exact.merit>=remaining&&!values.some(v=>v?.minutes===exact.minutes))values.push(exact);
   }
   values.sort((a,b)=>(a?.minutes||999)-(b?.minutes||999));forecast={owner:state,signature:forecastKey195(route.id),values};render();return true;
  }
  if(a==='fieldRecommended197'){const choice=recommend197();if(!choice){notify('Avalie a equipe novamente; a previsão mudou.');return false;}return action({dataset:{act:'fieldStart192',id:String(choice.minutes)}});}
  if(a==='fieldStart192'){
   const minutes=Number(el.dataset.id);if(!mayStart(minutes)){notify('Conclua a travessia ou a atividade atual antes de formar a equipe.');return false;}
   if(pending){notify('Já há uma formação aguardando.');return false;}
   if(!stable()){pending={owner:state,minutes,at:Date.now(),stage:state.journey.stageKey};notify('Formação programada ao término do encontro atual.');render();return true;}
   return applyStart(minutes);
  }
  if(a==='fieldCancel192'){if(pending){pending=null;render();return true;}const ok=endField(true,'Formação cancelada. Nenhum prêmio parcial foi pago.');if(ok)schedule();return ok;}
  if(a==='fieldClaim192'){const ok=claim();if(ok)schedule();return ok;}
  return beforeAction(el);
 };
 const beforeSchedule=schedule;
 schedule=function(...a){
  if(claiming)return;
  if(pending&&(pending.owner!==state||pending.stage!==state.journey?.stageKey||Date.now()-pending.at>120000||!mayStart(pending.minutes)))pending=null;
  if(pending&&stable()){const q=pending;pending=null;applyStart(q.minutes);}
  const j=data().job;
  if(j){
   if(!cleanJob(j,state)||!sameParty(j)||state.battle||special()){
    endField(!state.battle,'Formação interrompida por mudança da equipe ou outra atividade. Nenhum prêmio foi pago.');
    return beforeSchedule(...a);
   }
   if(Date.now()>=j.end&&stable()&&tab!=='minigames'&&!(typeof modalOpen128==='function'&&modalOpen128())){if(claim())return beforeSchedule(...a);}
   // Ordinary scheduler is suspended, but later wrappers (patrol queue,
   // offline receipt) remain independent.
   if(timer!=null){clearTimeout(timer);timer=null;}
   return;
  }
  return beforeSchedule(...a);
 };
 function markup(){const j=data().job,r=data().last;
  if(!qualificationEnabled184()&&!j)return '';
  if(j)return '<section class="card trainer183-panel"><span class="eyebrow">EQUIPE EM FORMAÇÃO</span><h2>'+esc(routeTitle85(j.route))+' · estudo de campo</h2><p>A equipe realiza exercícios virtuais avaliados pela força do grupo. Nenhuma captura, etapa ou insígnia será concedida.</p><div class="trainer183-bar"><i id="fieldBar192" style="width:'+Math.min(100,(Date.now()-j.start)/(j.end-j.start)*100)+'%"></i></div><small id="fieldClock192">'+Math.max(0,Math.ceil((j.end-Date.now())/60000))+' min restantes</small><div class="row"><button data-act="fieldClaim192" class="primary" '+(Date.now()<j.end?'disabled':'')+'>Resgatar resultado</button><button class="mini" data-act="fieldCancel192">Cancelar sem prêmio</button></div></section>';
  if(!qualificationPending184())return '';
  const route=fieldRoute195(),ready=forecastReady197(route),recommendation=ready?recommend197(route):null;
  const options='<div class="row" style="flex-wrap:wrap;gap:5px">'+fieldRoutes195().map(r=>'<button class="'+(route?.id===r.id?'primary':'mini')+'" data-act="fieldRoute195" data-id="'+esc(r.id)+'">'+esc(routeTitle85(r.id))+'</button>').join('')+'</div>';
  const estimate=ready?'<div class="trainer183-panel"><b>Previsão pela equipe atual</b>'+forecast.values.filter(Boolean).map(v=>'<div class="trainer183-rate"><span>'+v.minutes+' min</span><b>'+v.wins+'/'+v.attempts+' exercícios</b><b>'+Math.floor(v.merit/60000)+' min de mérito</b></div>').join('')+'</div>'+(recommendation?'<div class="row between"><b>Recomendado: '+recommendation.minutes+' min · '+Math.floor(recommendation.merit/60000)+' min de mérito</b><button class="primary" data-act="fieldRecommended197">Iniciar treino recomendado</button></div>':'<p>Nenhum treino seguro com a equipe atual.</p>')+(!recommendation||recommendation.wins/recommendation.attempts<.65?'<p class="muted">Uma equipe recuperada ou com melhor cobertura de tipos aproveita mais a formação.</p><button class="mini" data-act="center">Recuperar equipe gratuitamente</button>':''):'<button class="mini" data-act="fieldForecast195">Avaliar equipe antes de enviar</button>';
  return '<section class="card trainer183-panel"><span class="eyebrow">FORMAÇÃO DE CAMPO</span><h2>Enviar equipe para treino</h2><p>A equipe treina mesmo com o jogo fechado. Exercícios bem-sucedidos rendem experiência, moedas reduzidas e até 60% do tempo como mérito. Não concedem capturas ou insígnias.</p>'+options+estimate+'<div class="row">'+(pending?'<b>Programado após o encontro.</b><button data-act="fieldCancel192" class="mini">Cancelar</button>':OPTIONS.map((x,i)=>'<button class="mini" data-act="fieldStart192" data-id="'+x+'">'+['15 min','1 hora','4 horas','8 horas'][i]+'</button>').join(''))+'</div>'+ (r?'<small>Última formação: '+r.wins+'/'+r.attempts+' exercícios · +'+Math.floor(r.merit/60000)+' min de mérito · ₽ '+fmt(r.coins)+'</small>':'')+'</section>';
 }
 const beforeProgress=progression;progression=function(...a){return markup()+beforeProgress(...a);};
 const beforeAdventure=adventure;adventure=function(...a){return (data().job?markup():'')+beforeAdventure(...a);};
 setInterval(()=>{const j=data().job;if(!j||document.hidden)return;const clock=$('fieldClock192'),bar=$('fieldBar192');if(clock)clock.textContent=Date.now()>=j.end?'Pronto para resgatar':Math.ceil((j.end-Date.now())/60000)+' min restantes';if(bar)bar.style.width=Math.min(100,Math.max(0,(Date.now()-j.start)/(j.end-j.start)*100))+'%';if(Date.now()>=j.end&&!claiming&&tab!=='minigames'&&!(typeof modalOpen128==='function'&&modalOpen128()))schedule();},1000);
 window.PokemonLacosField192=Object.freeze({inspect:()=>copy(data()),forecast:()=>forecastReady197()?copy(forecast.values):null,recommend:()=>recommend197()?copy(recommend197()):null,merit:()=>window.fieldMerit192(state)});
})();
