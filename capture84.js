'use strict';
// Capture balance for Laços: inspired by HP, ball and status relationships in Pokémon
// FireRed/LeafGreen, not a reproduction of cartridge odds. Rates/retries tuned for short auto loops.
// Official guide: https://diamondpearl.pokemon.com/en-gb/trainersguide/fundamentals/battling/
// Species reference: https://bulbapedia.bulbagarden.net/wiki/List_of_Pokemon_by_catch_rate
const captureRateBase84=speciesRate24;
const LEGEND_RATE84={144:.065,145:.065,146:.065,150:.04,151:.04};
// Factual species catch_rate, PokeAPI pokemon_species.csv, Kanto default species 1–151.
const REFERENCE_CATCH_RATE84=Object.freeze([0,45,45,45,45,45,45,45,45,45,255,120,45,255,120,45,255,120,45,255,127,255,90,255,90,190,75,255,90,235,120,45,235,120,45,150,25,190,75,170,50,255,90,255,120,45,190,75,190,75,255,50,255,90,190,75,190,75,190,75,255,120,45,200,100,50,180,90,45,255,120,45,190,60,255,120,45,190,60,190,75,190,60,45,190,45,190,75,190,75,190,60,190,90,45,45,190,75,225,60,190,60,90,45,190,75,45,45,45,190,60,120,60,30,45,45,225,75,225,60,225,60,45,45,45,45,45,45,45,255,45,45,35,45,45,45,45,45,45,45,45,45,45,25,3,3,3,45,45,45,3,45]);
speciesRate24=function(n){
 if(!DB[n])return 0;if(Object.hasOwn(LEGEND_RATE84,n))return LEGEND_RATE84[n];if(n===149)return .14;
 const base=captureRateBase84(n),ref=REFERENCE_CATCH_RATE84[n]??(window.PokemonLacosJohtoSandbox221===true?johtoRow199(n)?.captureRate:undefined);
 // Blend the already-tested Laços balance with the factual relative species rating; this is not cartridge odds.
 return Math.max(.055,Math.min(.92,.75*base+.25*(.10+.72*Math.sqrt(ref/255))));
};
captureChance24=function(e,item){
 if(!e||!DB[e.n]||e.hp<=0||!Object.hasOwn(BALL_MULT24,item))return 0;
 if(item==='master')return LEGENDARY_IDS_13.has(e.n)?1:0;
 const hp=Math.min(1,Math.max(0,e.hp/Math.max(1,maxhp(e))));
 const status=['sleep','freeze'].includes(e.status?.kind)?2:['paralysis','poison','burn'].includes(e.status?.kind)?1.5:1;
 return Math.min(.95,Math.max(.01,speciesRate24(e.n)*(1-2*hp/3)*BALL_MULT24[item]*status));
};
const clampBefore84=clampCaptureRule16;
clampCaptureRule16=function(k,v){
 if(k==='attemptLimit')return Math.max(1,Math.min(5,Math.round(Number(v)||3)));
 if(k==='priorityAttempts')return Math.max(3,Math.min(8,Math.round(Number(v)||6)));
 return clampBefore84(k,v);
};
const normalizeRulesBefore84=normalizeCaptureRules16;
normalizeCaptureRules16=function(raw){
 const out=normalizeRulesBefore84(raw);out.attemptLimit=clampCaptureRule16('attemptLimit',out.attemptLimit);out.priorityAttempts=Math.max(out.attemptLimit,clampCaptureRule16('priorityAttempts',out.priorityAttempts));return out;
};
function ensureCapture84(s=state){
 const old=s.capture84||{};
 s.capture84={mode:old.mode==='gentle'?'gentle':'balanced',fled:Math.max(0,Math.min(1e9,Math.floor(Number(old.fled)||0))),
 history:(Array.isArray(old.history)?old.history:[]).filter(x=>x&&DB[x.n]&&Number.isFinite(x.at)&&Number.isFinite(x.attempts)&&Object.hasOwn(BALL_MULT24,x.ball)).map(x=>({n:x.n,shiny:!!x.shiny,lv:Math.max(1,Math.min(100,Math.floor(Number(x.lv)||1))),at:x.at,attempts:Math.max(1,Math.min(20,Math.floor(x.attempts))),ball:x.ball,chance:Math.max(0,Math.min(1,Number(x.chance)||0)),reason:x.reason==='limit'?'limit':'risk'})).slice(-80)};
 s.captureRules16=normalizeCaptureRules16(s.captureRules16);return s;
}
const blankBefore84=blank;blank=function(){return ensureCapture84(blankBefore84());};
const normalizeBefore84=normalize;normalize=function(s){return ensureCapture84(normalizeBefore84(s));};
function captureRare84(e,b=state.battle){return !!e&&(!!e.shiny||LEGENDARY_IDS_13.has(e.n)||b?.events85?.kind==='dragon');}
function captureCap84(e,b=state.battle){
 const r=state.captureRules16||CAPTURE_RULES_DEFAULT16;
 return captureRare84(e,b)||priorityCapture24(e)?r.priorityAttempts:r.attemptLimit;
}
function captureFleeChance84(e,failedCount,b=state.battle){
 const count=Math.max(0,Math.floor(Number(failedCount)||0));
 if(count>=captureCap84(e,b))return 1;
 const rare=captureRare84(e,b),priority=priorityCapture24(e);
 const grace=rare?2:1;if(count<=grace)return 0;
 const rate=(rare?.07:priority?.105:.16)*(count-grace);
 const status=e.status?.kind,delay=['sleep','freeze'].includes(status)?.5:['paralysis','burn','poison'].includes(status)?.75:1;
 return Math.min(.78,rate*delay*(state.capture84?.mode==='gentle'?.55:1));
}
// Existing CAPTURE_ELIGIBLE_BASE18 captures its original function by reference. Treat
// special Dragonite events as priority with an existing species-specific filter,
// without allowing Master Ball outside the actual legendary IDs.
const priorityBefore84=priorityCapture24;
priorityCapture24=function(e){return priorityBefore84(e)||!!e&&state.battle?.enemy===e&&state.battle.events85?.kind==='dragon';};
const captureBefore84=capture;
capture=function(item){
 const b=state.battle,e=b?.enemy;
 if(b?.kind==='wild'&&!b.journeyTrainer&&e&&((b.captureAttempts24||0)>=captureCap84(e,b))){
  if(!busy)notify('As tentativas desse encontro terminaram.');return;
 }
 return captureBefore84(item);
};
function finishFlee84(b,item,chance,risk){
 if(!b||state.battle!==b)return;
 const e=b.enemy,attempts=b.captureAttempts24,cap=captureCap84(e,b),record={n:e.n,shiny:!!e.shiny,lv:e.lv,at:Date.now(),attempts,ball:item,chance,reason:risk>=1?'limit':'risk'};
 if(!state.capture84)ensureCapture84();
 state.capture84.fled++;if(e.shiny){ensureProfile();state.profile.metrics.shinyMissed++;}state.capture84.history.push(record);state.capture84.history=state.capture84.history.slice(-80);
 const text=DB[e.n].name+(e.shiny?' Shiny':'')+' fugiu após '+attempts+' tentativa'+(attempts===1?'':'s')+'.';
 if(b.journeyNode&&state.journey&&state.journey.progress<state.journey.total){
  const j=state.journey,node=j.nodes?.[j.progress];
  if(node&&b.journeyIndex===j.progress){node.done=true;j.progress=Math.min(j.total,j.progress+1);j.lastEvent=text+' A jornada continuou.';}
 }
 // Retreat is not a win or defeat. No XP, EV, money, capture, loot or streak award.
 // Do not reset the campaign, HP, battle turn counters or other encounters.
 if(state.captureRules16)state.captureRules16.awaitingStock=false;
 if(e.n===149&&b.events85?.kind==='dragon'&&typeof guardianOutcome171==='function')guardianOutcome171(149,'escaped');
 state.battle=null;queuedCaptureCounter15=false;
 if(captureFx15){captureFx15.fled84=true;captureFx15.fleeReason84=record.reason;captureFx15.fleeAttempts84=attempts;captureFx15.fleeCap84=cap;}
 addLog(text+(risk>=1?' Limite de tentativas atingido.':' O Pokémon abandonou o encontro.'));
 notify(text+' O percurso continua.');save();
}
const resolveBefore84=resolveCaptureWithBall15;
resolveCaptureWithBall15=function(item){
 const b=state.battle,e=b?.enemy,attempts=b?.captureAttempts24||0,stock=state.items?.[item],chance=e?captureChance24(e,item):0;
 const result=resolveBefore84(item);
 // Only a completed, charged and unsuccessful capture may trigger escape.
 if(!b||b!==state.battle||b.kind!=='wild'||b.journeyTrainer||!e||b.captureAttempts24!==attempts+1||state.items[item]!==stock-1)return result;
 const risk=captureFleeChance84(e,b.captureAttempts24,b);
 if(risk>=1||risk>0&&Math.random()<risk)finishFlee84(b,item,chance,risk);
 else if(captureFx15){captureFx15.fleeRisk84=risk;captureFx15.fleeAttempts84=b.captureAttempts24;captureFx15.fleeCap84=captureCap84(e,b);}
 return result;
};
const captureArtBefore84=captureMarkup15;
captureMarkup15=function(){
 let h=captureArtBefore84(),f=captureFx15;
 if(!f||f.phase!=='escape')return h;
 if(f.fled84)return h.replace('cap-label69','cap-label69 flee-label84').replace('Não foi desta vez','O Pokémon fugiu!').replace(esc(f.name+' escapou da Poké Bola'),esc(f.name+' abandonou o encontro · '+f.fleeAttempts84+'/'+f.fleeCap84+' tentativas'));
 if(Number.isFinite(f.fleeAttempts84))h=h.replace(esc(f.name+' escapou da Poké Bola'),esc('Resistiu à bola · '+f.fleeAttempts84+'/'+f.fleeCap84+' tentativas usadas'));
 return h;
};
function capturePercent84(p){return p>0&&p<.01?(p*100).toFixed(2)+'%':(p*100).toFixed(1).replace(/\.0$/,'')+'%';}
function captureRadar84(){
 const b=state.battle,e=b?.enemy;
 if(!e||b.kind!=='wild'||b.journeyTrainer||e.hp<=0)return '';
 const attempts=b.captureAttempts24||0,cap=captureCap84(e,b),ball=chooseCaptureBall16(e),allowed=new Set(allowedBalls24(e)),ready=captureHpReady18(e),risk=captureFleeChance84(e,attempts+1,b);
 return '<div class="capture-insight84"><div class="capture-insight-head84"><div><small>ESTRATÉGIA DE CAPTURA</small><h3>'+esc(DB[e.n].name)+(e.shiny?' · Shiny':'')+'</h3></div><span class="pill">'+Math.min(attempts,cap)+'/'+cap+' tentativas</span></div><div class="capture-attempt84" aria-hidden="true">'+Array.from({length:cap},(_,i)=>'<i class="'+(i<attempts?'used':'')+'"></i>').join('')+'</div><p class="muted small">Taxa-base de referência da espécie: '+(REFERENCE_CATCH_RATE84[e.n]??johtoRow199(e.n)?.captureRate??0)+'/255 · chance adaptada ao Laços.</p><p>'+(ready?'PV adequados para a tentativa.':'Aguardando PV reduzidos.')+' '+(captureRare84(e,b)?'Encontro raro protegido nas duas primeiras falhas.':'A fuga pode ocorrer após falhas sucessivas.')+'</p><div class="capture-odds84">'+['ball','great','ultra','master'].map(k=>{
  const permitted=k==='master'?masterBallEligible18(e):allowed.has(k),available=state.items[k]>0;
  const status=!permitted?'Reservada':!available?'Sem estoque':!ready&&k!=='master'?'Aguardando PV':k===ball?'Selecionada':'Disponível';
  return '<div class="'+(permitted&&available&&k===ball?'selected84':'')+'">'+icon65(k,34)+'<b>'+ITEMS[k].name+'</b><strong>'+(k==='master'&&!LEGENDARY_IDS_13.has(e.n)?'—':capturePercent84(captureChance24(e,k)))+'</strong><small>'+status+'</small></div>';
 }).join('')+'</div><p class="capture-risk84"><b>Se a próxima bola falhar:</b> '+(risk===1?'fuga certa pelo limite de tentativas.':capturePercent84(risk)+' de chance de abandonar o encontro.')+'</p></div>';
}
const adventureBefore84=adventure;
adventure=function(){
 const h=adventureBefore84(),extra=captureRadar84();return extra?(h.includes('class="card capture-summary24">')?h.replace('class="card capture-summary24">','class="card capture-summary24">'+extra):h+'<section class="card">'+extra+'</section>'):h;
};
const captureSettingsBefore84=captureRulesCard16;
captureRulesCard16=function(){
 const h=captureSettingsBefore84().replace(/data-capture-rule="attemptLimit" min="1" max="10"/,'data-capture-rule="attemptLimit" min="1" max="5"').replace(/data-capture-rule="priorityAttempts" min="1" max="20"/,'data-capture-rule="priorityAttempts" min="3" max="8"');
 const mode=state.capture84?.mode||'balanced';
 return h+'<section class="card capture-policy84"><h2>Risco e proteção de captura</h2><p>O limite escolhido vale para cada encontro, incluindo tentativas manuais. Após a última falha, o Pokémon foge e o percurso segue sem vitória ou recompensa.</p><p>O risco só começa após a primeira falha comum e após as duas primeiras de Shiny/lendário. Sono e congelamento também reduzem o risco de fuga. O radar mostra a probabilidade real por tentativa.</p><div class="controls"><button data-act="captureMode84" data-id="balanced" aria-pressed="'+(mode==='balanced')+'" class="'+(mode==='balanced'?'primary':'')+'">Equilibrado</button><button data-act="captureMode84" data-id="gentle" aria-pressed="'+(mode==='gentle')+'" class="'+(mode==='gentle'?'primary':'')+'">Fuga reduzida</button></div><small>Ambos respeitam o limite; fuga reduzida diminui o risco intermediário, sem garantir captura.</small></section>';
};
function captureFleeHistory84(){
 const rows=state.capture84?.history||[];
 return '<section class="card capture-history84"><div class="cardhead"><h2>Encontros que escaparam</h2><span class="pill">'+(state.capture84?.fled||0)+' fugas</span></div><small>Histórico dos últimos 80 encontros encerrados após tentativas de captura.</small>'+(!rows.length?'<p>Nenhuma fuga registrada.</p>':rows.slice().reverse().slice(0,20).map(x=>'<article>'+icon65(x.ball,30)+'<div><b>'+esc(DB[x.n].name)+(x.shiny?' · Shiny':'')+'</b><small>'+x.attempts+' tentativa(s) · '+(x.reason==='limit'?'Limite atingido':'Fuga antecipada')+' · '+new Date(x.at).toLocaleDateString('pt-BR')+'</small></div></article>').join(''))+'</section>';
}
const dexBefore84=dex;dex=function(){return dexBefore84()+captureFleeHistory84();};
const captureActionBefore84=action;
action=function(el){
 if(el?.dataset?.act==='captureMode84'){if(['balanced','gentle'].includes(el.dataset.id)){ensureCapture84();state.capture84.mode=el.dataset.id;save();render();}return;}
 return captureActionBefore84(el);
};
ensureCapture84(state);
if(typeof window!=='undefined'&&window.PokemonLacosCollection24){window.PokemonLacosCollection24.chance=captureChance24;window.PokemonLacosCollection24.rate=speciesRate24;}
