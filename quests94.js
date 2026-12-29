'use strict';
// 0.94 — additive permanent achievements, independent historic counters, one-transaction reward collection.
const QUEST94=[
 q80('road500','journey','Guardião de mil caminhos','wins',500,'duel',350),
 q80('road2500','journey','O Vale conhece seu nome','wins',2500,'duel',1000),
 q80('streak25global','journey','Sem olhar para trás','streakGlobal94',25,'progression',350),
 q80('streak50global','journey','Uma força da natureza','streakGlobal94',50,'progression',600),
 q80('streak100global','elite','Centelha invencível','streakGlobal94',100,'trophy',1200),
 q80('recover10','journey','Sempre de pé','heals94',10,'medicine',120),
 q80('turn500','journey','Entre mil decisões','turns94',500,'duel',200),
 q80('turn2000','journey','Veterano do campo','turns94',2000,'trophy',450),
 q80('catch1','collect','O primeiro vínculo','captures',1,'ball',60),
 q80('catch300','collect','Uma reserva de histórias','captures',300,'ultra',500),
 q80('masterfirst','collect','A esfera do destino','masterUsed94',1,'master',0,{},'Use sua primeira Master Ball (uma captura efetivamente realizada).'),
 q80('master2','elite','Dois destinos unidos','masterUsed94',2,'master',300),
 q80('ultra1','collect','Escolha de especialista','ultraCaught94',1,'ultra',80),
 q80('ultra25','collect','Precisão de captura','ultraCaught94',25,'ultra',250),
 q80('great10','collect','Mãos firmes','greatCaught94',10,'great',120),
 q80('dex151','elite','Atlas completo de Kanto','dex',151,'dex',1500),
 q80('seen151','collect','Olhos de toda a região','seen',151,'search',500),
 q80('shiny2','collect','Duas estrelas no céu','shinySpecies',2,'shiny',200),
 q80('shiny10','collect','O mapa das estrelas','shinySpecies',10,'shiny',400),
 q80('shiny25','elite','Constelação viva','shinySpecies',25,'shiny',1000),
 q80('shiny50','elite','Universo particular','shinySpecies',50,'shiny',1800),
 q80('legendShiny','elite','Um milagre entre milagres','legendShiny94',1,'legend',1000),
 q80('legend3','elite','Três guardiões','legendSpecies',3,'legend',500),
 q80('reportFirst','collect','Boletim confirmado','newsConfirmed94',1,'search',150),
 q80('reportThree','elite','Pesquisador dos ecos','newsConfirmed94',3,'dex',450),
 q80('rareTrace','collect','Pegadas do impossível','rareTraces94',1,'quests',150),
 q80('rareTrace5','elite','O arquivo dos guardiões','rareTraces94',5,'trophy',500),
 q80('rareComplete','elite','Segredo revelado','questCapture94',1,'legend',350),
 q80('rareComplete3','elite','Mestre das investigações','questCapture94',3,'legend',700),
 q80('dragonMission','elite','O último voo','dragonQuest94',1,'legend',400),
 q80('stories2','bonds','Fragmentos do silêncio','storyRead94',2,'quests',100),
 q80('stories5','bonds','O Caderno dos Ecos','storyRead94',5,'quests',200),
 q80('iv95','collect','Talento excepcional','iv95Count94',1,'shiny',450),
 q80('iv95five','elite','Uma equipe de prodígios','iv95Count94',5,'shiny',750),
 q80('eggs50','bonds','Berçário do Vale','eggsHatched',50,'egg',750),
 q80('evo50','bonds','As muitas formas da vida','evolutions',50,'xp',750),
 q80('train50','train','Rotina de mestre','training',50,'training',800),
 q80('critical100','train','Instinto preciso','criticalHits',100,'attack',300),
 q80('statusCure25','train','Mãos que cuidam','statusCured94',25,'medicine',180),
 q80('post1','elite','Além da Liga','postRuns94',1,'adventure',500),
 q80('post10','elite','Horizontes sem fim','postRuns94',10,'adventure',1000),
 q80('allMission20','bonds','Compromisso com a Guilda','missionsClaimed94',20,'quests',160),
 q80('allMission50','elite','Pilar da Guilda','missionsClaimed94',50,'trophy',600)
];
Object.assign(LABEL80,{streakGlobal94:'vitórias consecutivas entre expedições (recorde)',heals94:'recuperações concluídas',turns94:'turnos de combate',masterUsed94:'Master Balls usadas',ultraCaught94:'capturas feitas com Ultra Ball',greatCaught94:'capturas feitas com Great Ball',legendShiny94:'espécies lendárias Shiny registradas',newsConfirmed94:'boletins Shiny confirmados por captura',rareTraces94:'encontros reportados em investigações especiais',questCapture94:'espécies capturadas em investigações desde esta atualização',dragonQuest94:'Dragonite capturado em investigação desde esta atualização',storyRead94:'cenas concluídas no Caderno de Ecos',iv95Count94:'Pokémon na coleção com IV ≥ 95%',statusCured94:'condições de status curadas',postRuns94:'expedições pós-Liga concluídas',missionsClaimed94:'missões permanentes resgatadas'});
// Register directly into the existing dynamic hall/quest data; no replacement of old IDs/rewards.
for(const q of QUEST94){
 if(questIds80.has(q.id))continue;
 QUEST80.push(q);questIds80.add(q.id);
 const a={id:'ach80-'+q.id,name:q.name,desc:q.note||'Alcance '+q.goal+' '+LABEL80[q.key]+'.',goal:q.goal,value:()=>value80(q.key),reward:'Medalha ilustrada no registro da jornada',icon:q.icon};
 ACH80.push(a);ACH.push(a);customAchIds80.add(a.id);
}
const sanitize94=n=>Math.max(0,Math.min(1e9,Math.floor(Number(n)||0)));
function historyBall94(s,k){return (s.captureHistory24||[]).filter(x=>x.ball===k).length;}
function historySeed94(s){
 const h=s.quests94;
 if(h?.version===1)return h;
 return s.quests94={version:1,master:historyBall94(s,'master'),great:historyBall94(s,'great'),ultra:historyBall94(s,'ultra'),streak:sanitize94(s.journey?.streak),bestStreak:Math.max(sanitize94(s.journey?.streak),sanitize94(s.journey?.bestStreak)),questSpecies:[],newsPeriods:s.newsResult91?.found?[sanitize94(s.newsResult91.period)]:[]};
}
function normalize94(s){
 const h=historySeed94(s);s.quests94={version:1,master:Math.max(sanitize94(h.master),historyBall94(s,'master')),great:Math.max(sanitize94(h.great),historyBall94(s,'great')),ultra:Math.max(sanitize94(h.ultra),historyBall94(s,'ultra')),streak:sanitize94(h.streak),bestStreak:Math.max(sanitize94(h.streak),sanitize94(h.bestStreak),sanitize94(s.journey?.bestStreak)),questSpecies:[...new Set((Array.isArray(h.questSpecies)?h.questSpecies:[]).filter(n=>[144,145,146,149,150,151].includes(n)))],newsPeriods:[...new Set([...(Array.isArray(h.newsPeriods)?h.newsPeriods:[]),...(s.newsResult91?.found?[s.newsResult91.period]:[])].filter(n=>Number.isInteger(n)&&n>=0))].slice(-1000)};return s;
}
const loaded94=new WeakSet();
const blankBase94=blank;blank=function(){return normalize94(blankBase94());};
const normalizeBase94=normalize;normalize=function(s){const result=normalize94(normalizeBase94(s));loaded94.add(result);return result;};
normalize94(state);loaded94.add(state);
const valuesBase94=values80;
values80=function(s=state){
 const v=valuesBase94(s),h=historySeed94(s),m=s.profile?.metrics||{},owned=[...(s.team||[]),...(s.box||[])],shiny=new Set([...(s.shinyCaught||[]),...owned.filter(x=>x.shiny).map(x=>x.n)]),records=s.events85?.records||{};
 return {...v,masterUsed94:h.master,greatCaught94:h.great,ultraCaught94:h.ultra,streakGlobal94:Math.max(h.bestStreak,h.streak,v.streak),heals94:sanitize94(m.heals),turns94:sanitize94(m.battleTurns),legendShiny94:[144,145,146,150,151].filter(n=>shiny.has(n)).length,newsConfirmed94:h.newsPeriods?.length||0,rareTraces94:Object.values(records).reduce((sum,r)=>sum+sanitize94(r?.found),0),questCapture94:h.questSpecies.length,dragonQuest94:Number(h.questSpecies.includes(149)),storyRead94:new Set(Array.isArray(s.story72?.read)?s.story72.read:[]).size,iv95Count94:owned.filter(p=>DB[p?.n]&&ivPercent13(p)>=95).length,statusCured94:sanitize94(m.statusCured),postRuns94:sanitize94(s.polish30?.postRuns),missionsClaimed94:(s.quests80?.claimed||[]).length};
};
// Capture ledger hooked at the actual successful capture and the actual charged attempt.
const recordBase94=recordCapture24;recordCapture24=function(p,e,ball,chance){
 const h=historySeed94(state),b=state.battle;
 const result=recordBase94(p,e,ball,chance);
 if(['master','great','ultra'].includes(ball))h[ball]++;
 if(e.shiny&&b?.investigation91?.target===e.n&&Number.isInteger(b.investigation91.period)){h.newsPeriods??=[];if(!h.newsPeriods.includes(b.investigation91.period))h.newsPeriods.push(b.investigation91.period);}
 if(b?.events85?.id===e.n)if([144,145,146,149,150,151].includes(e.n)&&!h.questSpecies.includes(e.n))h.questSpecies.push(e.n);
 return result;
};
const resolveBase94=resolveCaptureWithBall15;resolveCaptureWithBall15=function(item){
 const h=historySeed94(state),stock=state.items?.master,master=h.master;
 const result=resolveBase94(item);
 if(item==='master'&&state.items.master===stock-1&&h.master===master){h.master++;save();}
 return result;
};
// Cross-expedition win streak counts only actual credited victories, not intermediate
// opponents, failed captures or retreats. Preserve old route record as historical evidence.
const endBase94=endBattle;endBattle=function(win){
 const b=state.battle,h=historySeed94(state),w=sanitize94(state.stats.wins),d=sanitize94(state.stats.defeats);
 const result=endBase94(win);
 const diff=sanitize94(state.stats.wins)-w,loss=sanitize94(state.stats.defeats)>d;
 if(b&&(diff>0||loss)){if(loss)h.streak=0;else h.streak+=diff;h.bestStreak=Math.max(h.bestStreak,h.streak,sanitize94(state.journey?.bestStreak));save();}
 return result;
};
// Code-native enamel emblems: detailed geometric relief, a category motif, unique
// serial and palette for each achievement. No externally fetched images.
const motifs94={
 journey:'<path d="M26 18 48 41l-4 4L21 23ZM48 18 26 41l4 4 23-22ZM17 15l10 3-6 6ZM57 15l-10 3 6 6Z" fill="#f7e8be" stroke="#282036" stroke-width="1.5"/><path d="m21 45 6 6m20-6 6 6" stroke="#f4cd71" stroke-width="4" stroke-linecap="round"/>',
 collect:'<circle cx="37" cy="33" r="17" fill="#d58a71" stroke="#fff0cb" stroke-width="2"/><path d="M20 33h34a17 17 0 0 1-34 0Z" fill="#e9e1da"/><path d="M20 33h34" stroke="#29334a" stroke-width="4"/><circle cx="37" cy="33" r="6" fill="#f6e5b9" stroke="#29334a" stroke-width="3"/>',
 bonds:'<path d="M37 49 21 34c-11-12 4-24 16-12 12-12 27 0 16 12Z" fill="#e69a91" stroke="#f8e5c3" stroke-width="2"/><path d="M26 28c2-4 5-5 8-2" stroke="#fff1ce" stroke-width="2.5" stroke-linecap="round" fill="none"/>',
 train:'<path d="m37 16 14 24-14 10-14-10Z" fill="#90c9b8" stroke="#efe8c4" stroke-width="2"/><path d="M37 16v34M23 40l14-9 14 9" fill="none" stroke="#376775" stroke-width="2"/><path d="M17 28h8M49 28h8" stroke="#fff3d1" stroke-width="2.5" stroke-linecap="round"/>',
 elite:'<path d="m18 25 11 7 8-15 8 15 11-7-4 20H22Z" fill="#edc66f" stroke="#fff2c8" stroke-width="2"/><path d="M23 41h28M27 47h20" stroke="#805536" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="36" r="4" fill="#ab849d"/>',
 shiny:'<path d="m37 13 6 15 16 6-16 6-6 15-6-15-16-6 16-6Z" fill="#ffe9a9" stroke="#fff4cf" stroke-width="1.5"/><path d="m53 15 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm-32 31 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#c5eafe"/>',
 legend:'<path d="m37 16 15 10 4 15-19 12-19-12 4-15Z" fill="#a7bfdc" stroke="#fff0cc" stroke-width="2"/><path d="M37 16 27 38l10 15 10-15ZM18 41l19-3 19 3" fill="none" stroke="#53678e" stroke-width="2"/><path d="M37 26v24m-9-12h18" stroke="#fff1d1" stroke-width="2"/>',
 master:'<circle cx="37" cy="33" r="17" fill="#a58acd" stroke="#f5ddba" stroke-width="2"/><path d="M20 33h34a17 17 0 0 1-34 0Z" fill="#efe8e7"/><path d="M20 33h34" stroke="#332d48" stroke-width="4"/><circle cx="37" cy="33" r="6" fill="#efe5e0" stroke="#332d48" stroke-width="3"/><path d="m28 22 4 5 5-5 5 5 4-5" fill="none" stroke="#f5dfcc" stroke-width="2"/>',
 egg:'<path d="M37 15c10 0 19 16 19 24a19 19 0 1 1-38 0c0-8 9-24 19-24Z" fill="#efdfbd" stroke="#fff0ca" stroke-width="2"/><path d="m23 35 8-5 6 7 7-8 7 5" stroke="#8bbda4" stroke-width="5" fill="none" stroke-linejoin="round"/>',
 dex:'<rect x="23" y="16" width="28" height="37" rx="5" fill="#c77f72" stroke="#f6e3b8" stroke-width="2"/><rect x="28" y="22" width="18" height="12" rx="2" fill="#90bacc"/><path d="M29 40h16m-16 5h10" stroke="#f9e7c1" stroke-width="2.5" stroke-linecap="round"/>'
};
Object.assign(motifs94,{
 trophy:'<path d="M26 16h22v14c0 11-5 16-11 16s-11-5-11-16Z" fill="#edcb75" stroke="#f9e7bd" stroke-width="2"/><path d="M26 19H17v9c0 7 5 9 12 9m19-18h9v9c0 7-5 9-12 9M37 46v7m-10 0h20" stroke="#f6d997" stroke-width="3" fill="none" stroke-linecap="round"/>',
 attack:'<path d="M38 14 23 35h12l-2 20 18-26H39Z" fill="#f2c470" stroke="#fff0c0" stroke-width="2" stroke-linejoin="round"/>',
 progression:'<path d="M20 48V37h10v11m3 0V27h10v21m3 0V18h10v30" fill="#98bfbc" stroke="#efdfb5" stroke-width="1.6"/><path d="m19 29 12-10 9 3 13-11" fill="none" stroke="#f5d694" stroke-width="2.5" stroke-linecap="round"/>',
 medicine:'<path d="M37 51 20 36c-12-13 4-24 17-11 12-13 29-2 17 11Z" fill="#c37b80" stroke="#f9e3b6" stroke-width="2"/><path d="M37 27v15m-7-7h14" stroke="#fff0c6" stroke-width="4" stroke-linecap="round"/>',
 quests:'<path d="M20 21q9-7 17 0 8-7 17 0v27q-9-6-17 0-8-6-17 0Z" fill="#d6c297" stroke="#fff0ce" stroke-width="2"/><path d="M37 22v26m-12-19h7m-7 5h7m10-5h7m-7 5h7" stroke="#76593c" stroke-width="1.6" stroke-linecap="round"/>',
 adventure:'<path d="m20 43 12-20 8 13 5-10 10 17Z" fill="#8eb5b7" stroke="#f0e4be" stroke-width="2"/><path d="M32 23l-6 10 6-4 4 4" fill="#fff2da"/><circle cx="48" cy="19" r="5" fill="#f5c671"/>',
 favorite:'<path d="m37 15 7 12 14 2-10 10 2 15-13-7-13 7 2-15-10-10 14-2Z" fill="#e5a4a1" stroke="#f9e5bf" stroke-width="2"/>',
 search:'<circle cx="32" cy="30" r="12" fill="#8dbecc" stroke="#f5e1b9" stroke-width="3"/><path d="m41 39 12 12" stroke="#efd699" stroke-width="7" stroke-linecap="round"/><path d="m25 28 4-5" stroke="#fff2ce" stroke-width="2.5" stroke-linecap="round"/>',
 xp:'<path d="m37 15 17 17-17 20-17-20Z" fill="#7db9ab" stroke="#f4e3be" stroke-width="2"/><path d="m28 34 9-10 9 10m-9-10v20" stroke="#fff0bf" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
});motifs94.great=motifs94.collect.replace('#d58a71','#678abf').replace('#e9e1da','#e6e2d3');motifs94.ultra=motifs94.collect.replace('#d58a71','#33394e').replace('#e9e1da','#f0cc6d');
const palettes94=[['#b68b54','#20384b','#f4d68b'],['#a47a8d','#3d2947','#f6c6d6'],['#78a69d','#203e45','#bedfd2'],['#9b93be','#313650','#dfd6ef'],['#c79262','#513b32','#f5c995'],['#7d9ec4','#24354e','#c5dff9'],['#a3a97a','#363b34','#e3e9b5'],['#ad777c','#50303d','#f7c4ae']];
function emblem94(id,earned=true){
 const idx=Math.max(0,ACH.findIndex(a=>a.id===id)),q=QUEST80.find(x=>'ach80-'+x.id===id),a=ACH[idx]||{},key=q?.group||'elite',icon=q?.icon||a.icon||OLD_MEDAL80[id]||'trophy',motif=motifs94[icon]||motifs94[key]||motifs94.elite;
 const [rim,core,light]=palettes94[idx%palettes94.length],serial=String(idx+1).padStart(2,'0'),edges=['M37 3 65 17 70 43 54 65 37 73 20 65 4 43 9 17Z','M37 3 63 11 70 34 59 59 37 73 15 59 4 34 11 11Z','M37 3 61 8 70 28 65 53 50 68 37 73 24 68 9 53 4 28 13 8Z'][Math.floor(idx/palettes94.length)%3];
 const studs=Array.from({length:5},(_,i)=>{const angle=(i*55+idx*17)*Math.PI/180;const x=37+27*Math.sin(angle),y=34-27*Math.cos(angle);return '<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="1.45" fill="'+light+'"/>';}).join('');
 return '<svg class="emblem94 '+(earned?'':'emblem-locked94')+'" width="74" height="74" viewBox="0 0 74 76" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="'+edges+'" fill="'+rim+'" stroke="#191b2a" stroke-width="2"/><path d="M37 7 62 19 65 43 51 61 37 68 23 61 9 43 12 19Z" fill="'+core+'" stroke="'+light+'" stroke-width="1.3"/><path d="M14 22 37 10 60 22 50 17 37 14 24 17Z" fill="'+light+'" opacity=".45"/><circle cx="37" cy="34" r="24" fill="'+light+'" opacity=".09"/>'+studs+motif+'<path d="M24 57h26l-3 8H27Z" fill="'+rim+'" stroke="'+light+'" stroke-width="1"/><text x="37" y="63" font-family="system-ui,sans-serif" font-size="8" text-anchor="middle" font-weight="800" fill="#1c2637">'+serial+'</text></svg>';
}
const medalBase94=medal58;medal58=function(id,earned){return ACH.some(a=>a.id===id)?'<span class="medal-frame80 medal-custom94 '+(earned?'earned80':'locked80')+'">'+emblem94(id,earned)+'</span>':medalBase94(id,earned);};
const rowBase94=row80;row80=function(q,v){return rowBase94(q,v).replace(/<div class="quest-icon80">[\s\S]*?<\/div>/,'<div class="quest-icon80 quest-emblem94">'+emblem94('ach80-'+q.id,true)+'</div>');};
// Celebration lives outside game render/scheduler. One card per unlock, multiple
// simultaneous cards queued without replacing gameplay toast, no auto-pause.
let queue94=[],celebrating94=false,displayed94=[],celebrationToken94=0;
function celebrate94(ids){for(const id of ids){const a=ACH.find(x=>x.id===id);if(a)queue94.push(a);}pumpCelebration94();}
function pumpCelebration94(){
 if(celebrating94||!queue94.length)return;
 celebrating94=true;const group=queue94.splice(0,Math.min(queue94.length,3));displayed94.push(...group.map(a=>a.id));
 const token=++celebrationToken94;
 let lane=document.getElementById('achievementLane94');
 if(!lane&&typeof document.body?.appendChild==='function'){
  lane=document.createElement('div');lane.id='achievementLane94';lane.className='achievement-lane94';lane.setAttribute('aria-live','polite');lane.setAttribute('aria-atomic','false');document.body.appendChild(lane);
 }
 if(lane)lane.innerHTML=group.map(a=>'<article class="achievement-pop94">'+emblem94(a.id,true)+'<div><small>CONQUISTA DESBLOQUEADA</small><strong>'+esc(a.name)+'</strong></div></article>').join('');
 setTimeout(()=>{if(token!==celebrationToken94)return;if(lane)lane.innerHTML='';celebrating94=false;pumpCelebration94();},2800);
}
const syncBase94=syncAchievements;syncAchievements=function(){
 if(!state?.team?.length)return syncBase94();
 const p=ensureProfile(),prior=new Set([...p.unlocked,...(state.quests80?.earned||[])]),silent=loaded94.has(state);
 const oldLog=silent?log.slice():null,oldHistory=silent?state.history?.slice():null;
 const result=syncBase94();loaded94.delete(state);
 if(silent){log=oldLog;state.history=oldHistory||oldLog.slice();}
 const newly=state.profile.unlocked.filter(id=>!prior.has(id));
 if(!silent&&newly.length)celebrate94(newly);
 return result;
};
// Collect all completed independent ledgers in one transaction; no looping actions,
// no timers scheduled, no repeated toasts, no duplicate rewards.
function claimable94(){
 syncDay37();const d=questState80(),v=values80(),progress=state.progress37;
 return {permanent:QUEST80.filter(q=>!d.claimed.includes(q.id)&&ready80(q,v,d)),daily:DAILY37.filter(q=>!progress.daily.claimed.includes(q[0])&&dailyValue37(q[0])>=q[2]),special:SPECIAL37.filter(q=>!progress.special.includes(q[0])&&counters37(state)[q[0]]>=q[2]),original:QUESTS.filter(q=>!state.claimed.includes(q.id)&&state.stats[q.key]>=q.goal),bonus:dailyReady37()&&!progress.daily.claimed.includes('all')};
}
function tally94(p){return p.permanent.length+p.daily.length+p.special.length+p.original.length+Number(p.bonus);}
let lastClaim94=null;
function claimAll94(){
 const p=claimable94(),weekly=typeof takeWeekly100==='function'?takeWeekly100():[],count=tally94(p)+weekly.length;if(!count)return null;
 const d=questState80(),progress=state.progress37,sum={count,money:0,items:{}};
 function give(q){sum.money+=q.money||0;for(const [k,n] of Object.entries(q.items||{}))if(ITEMS[k]&&Number.isInteger(n)&&n>0)sum.items[k]=(sum.items[k]||0)+n;}
 for(const q of weekly)give(q);
 for(const q of p.permanent){d.claimed.push(q.id);give(q);}
 for(const q of p.daily){progress.daily.claimed.push(q[0]);give({money:q[3]});}
 for(const q of p.special){progress.special.push(q[0]);give({money:q[3]});}
 for(const q of p.original){state.claimed.push(q.id);give({money:q.reward});}
 if(p.bonus){progress.daily.claimed.push('all');give({items:{great:2}});}
 // Claims themselves may complete a further guild milestone. Collect it too, once.
 for(let guard=0;guard<QUEST94.length;guard++){const v=values80(),more=QUEST80.filter(q=>!d.claimed.includes(q.id)&&ready80(q,v,d));if(!more.length)break;for(const q of more){d.claimed.push(q.id);give(q);sum.count++;}}
 state.money+=sum.money;for(const [k,n] of Object.entries(sum.items))state.items[k]=(state.items[k]||0)+n;
 lastClaim94=sum;addLog('Resgate conjunto: '+sum.count+' missão(ões), '+fmt(sum.money)+' moedas.');save();render();notify(sum.count+' recompensas recebidas!');return sum;
}
function claimPanel94(){
 const count=tally94(claimable94())+(typeof weeklyAvailable100==='function'?weeklyAvailable100().length:0),s=lastClaim94;
 return '<section class="claim-batch94"><div><span class="eyebrow">RECOMPENSAS DA GUILDA</span><b>'+count+' '+(count===1?'recompensa disponível':'recompensas disponíveis')+'</b><small>Inclui missões permanentes, diárias, semanais, desafios originais e bônus.</small></div><button class="primary" data-act="claimAll94" '+(!count?'disabled':'')+'>'+icon65('treasure',24)+' Resgatar tudo</button>'+(s?'<aside class="claim-summary94" role="status"><b>Último resgate: '+s.count+' recompensas</b><span>₽ '+fmt(s.money)+Object.entries(s.items).map(([k,n])=>' · '+n+'× '+esc(ITEMS[k].name)).join('')+'</span></aside>':'')+'</section>';
}
const questsBase94=quests;quests=function(){const h=questsBase94();return questPage80==='missions'?h.replace(/(<\/nav>)/,'$1'+claimPanel94()):h;};
const actionBase94=action;action=function(el){if(el?.dataset?.act==='claimAll94'){if(state.team.length)claimAll94();return;}return actionBase94(el);};
if(state.team.length){syncAchievements();save();render();}
