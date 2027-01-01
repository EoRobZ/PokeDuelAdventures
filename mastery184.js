'use strict';
// DEVELOPMENT ONLY. No automatic migration or rollout. Enable before boot
// only in the isolated QA profile (window.PokemonLacosDev184Enabled).
const QUALIFICATION_MIN184=Object.freeze({'gym:0':15,'gym:1':35,'gym:2':80,'gym:3':140,'gym:4':210,'gym:5':300,'gym:6':390,'gym:7':500,'league:0':120,'league:1':150,'league:2':180,'league:3':210,'league:4':240});
const QUALIFICATION_KEYS184=Object.keys(QUALIFICATION_MIN184);
function qualificationIndex184(s){return QUALIFICATION_KEYS184.indexOf(s?.journey?.stageKey);}
function qualificationCounters185(s){
 const count=x=>Number.isSafeInteger(x)&&x>=0?Math.min(x,100000):0;
 const field={};
 for(const id of ['materials','dome','amber','forest','mine','crystal'])field[id]=count(s.patrol129?.mastery?.[id]);
 const expeditions=Object.values(s.expedition106?.records||{}).filter(x=>count(x?.completions)>0).length;
 const technology=new Set((Array.isArray(s.lab117?.done)?s.lab117.done:[]).filter(x=>typeof x==='string')).size+(s.lab117?.bench===true?1:0);
 const levels=Object.values(s.fossil129?.levels||{}).reduce((n,x)=>n+count(x),0);
 const projects=[...Object.values(s.projects104?.levels||{}),...Object.values(s.campus166?.levels||{})].reduce((n,x)=>n+count(x),0);
 return {collection:new Set((Array.isArray(s.caught)?s.caught:[]).filter(x=>Number.isInteger(x)&&DB[x])).size,field,expeditions,technology,levels,projects,training:count(s.progress37?.trainingCount),eggs:count(s.profile?.metrics?.eggsHatched)};
}
function qualificationBaseline185(old,s){
 const x=old?.baseline;
 if(!x||old.version!==1||old.enabled!==true)return qualificationCounters185(s);
 const clean=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,100000):0;
 const safe={...Object.fromEntries(['collection','expeditions','technology','levels','projects','training','eggs'].map(k=>[k,clean(x[k])])),field:Object.fromEntries(['materials','dome','amber','forest','mine','crystal'].map(k=>[k,clean(x.field?.[k])]))};
 // Match fresh Johto arrival serialization; values are still normalized above.
 if(window.PokemonLacosJohtoBoot332===true&&sandboxRegion221(s)&&s.campaign?.badges===0&&s.campaign?.league===0&&s.journey?.stageKey==='gym:0'&&s.journey.progress===0&&!s.battle){const {collection,field,...rest}=safe;return {collection,field,...rest};}
 return safe;
}
function qualificationFlag335(s){return publicKanto335(s)?window.PokemonLacosMeritEnabled210===true:window.PokemonLacosDev184Enabled===true;}
function qualificationNormalize184(s,newProfile=false){
 const old=s.mastery184;
 if(!qualificationFlag335(s)){s.mastery184={version:1,enabled:false,first:13,practices:{}};return s;}
 const i=qualificationIndex184(s),first=old?.version===1&&old.enabled===true&&Number.isInteger(old.first)?Math.max(0,Math.min(13,old.first)):newProfile||!s.team?.length?0:i<0?13:i+1;
 const practices={};
 for(const k of QUALIFICATION_KEYS184){const x=old?.practices?.[k];if(x&&Number.isSafeInteger(x.wins)&&x.wins>=0)practices[k]={wins:Math.min(1e7,x.wins),losses:Number.isSafeInteger(x.losses)&&x.losses>=0?Math.min(1e7,x.losses):0};}
 s.mastery184={version:1,enabled:true,first,practices,baseline:qualificationBaseline185(old,s)};
 return s;
}
const qualificationBlank184=blank,qualificationNorm184=normalize;
blank=function(){return qualificationNormalize184(qualificationBlank184(),true);};
normalize=function(s){return qualificationNormalize184(qualificationNorm184(s));};
qualificationNormalize184(state,!state.team.length);
function qualificationEnabled184(s=state){const i=qualificationIndex184(s);return qualificationFlag335(s)&&s?.mastery184?.enabled===true&&i>=0&&i>=s.mastery184.first;}
function qualificationTarget184(s=state){
 if(!qualificationEnabled184(s))return 0;
 // A short integration-test curve is only available in explicitly isolated QA.
 const scale=publicKanto335(s)?null:window.PokemonLacosDev184TestScale;
 const minutes=QUALIFICATION_KEYS184.slice(s.mastery184.first,qualificationIndex184(s)+1).reduce((n,k)=>n+QUALIFICATION_MIN184[k],0);
 return Math.max(60000,Math.round(minutes*60000*(Number.isFinite(scale)&&scale>0&&scale<=1?scale:1)));
}
function qualificationPractice185(s=state){
 if(!qualificationEnabled184(s))return 0;
 return QUALIFICATION_KEYS184.slice(s.mastery184.first,qualificationIndex184(s)+1).reduce((total,key)=>{
 const x=s.trainer183?.stages?.[key];return total+Math.max(0,Math.floor(Number(x?.active)||0))+Math.max(0,Math.floor(Number(x?.offline)||0));},0)+(typeof window.fieldMerit192==='function'?window.fieldMerit192(s):0);
}
function qualificationBonus185(s=state){
 if(!qualificationEnabled184(s))return {collection:0,exploration:0,science:0,care:0,total:0,cap:0};
 const target=qualificationTarget184(s),cap=Math.floor(target*.05),now=qualificationCounters185(s),old=s.mastery184.baseline||now,diff=k=>Math.max(0,now[k]-(old[k]||0));
 const deltas=Object.keys(now.field).map(k=>Math.max(0,now.field[k]-(old.field?.[k]||0)));
 const scale=publicKanto335(s)?null:window.PokemonLacosDev184TestScale;
 const minute=60000*(Number.isFinite(scale)&&scale>0&&scale<=1?scale:1),limit=n=>Math.min(cap,Math.floor(n*minute));
 const collection=limit(diff('collection')*8),exploration=limit(deltas.filter(x=>x>0).length*12+deltas.reduce((a,b)=>a+b,0)*2+diff('expeditions')*15),
 science=limit(diff('technology')*10+diff('levels')*15+diff('projects')*8),care=limit(diff('training')*3+diff('eggs')*8);
 return {collection,exploration,science,care,total:collection+exploration+science+care,cap};
}
function qualificationEarned184(s=state){return qualificationPractice185(s)+qualificationBonus185(s).total;}

function qualificationMet184(s=state){return !qualificationEnabled184(s)||qualificationEarned184(s)>=qualificationTarget184(s);}
function qualificationPending184(s=state){return !!(qualificationEnabled184(s)&&s.journey.progress>=s.journey.total&&!qualificationMet184(s));}
function verifiedPractice184(b,s=state){
 const x=b?.prep184;
 return !!(x&&qualificationEnabled184(s)&&s.journey.progress>=s.journey.total&&x.stage===s.journey.stageKey&&x.route===s.route&&stageDescriptor13(s).routes.includes(x.route)&&b.kind==='wild'&&b.journeyTrainer===true&&!b.journeyNode&&!b.enemy?.shiny&&!b.events85&&!b.investigation91&&!b.storyFinal97&&!b.raid124Token&&!b.rematch103&&!b.tower100&&DB[b.enemy?.n]&&Number.isInteger(x.speed)&&x.speed>=1&&x.speed<=3);
}
function recordPractice184(b,s=state,win=true){if(!verifiedPractice184(b,s))return false;const x=s.mastery184.practices[b.prep184.stage]||(s.mastery184.practices[b.prep184.stage]={wins:0,losses:0});const key=win?'wins':'losses';x[key]=Math.min(1e7,(x[key]||0)+1);return true;}
function practiceReward184(b,kind){
 // Dev: conservative coin and EXP rate. Slower and faster animations both
 // earn identical mastery per real productive time. Use speed at encounter
 // start for payout, not a last-frame speed switch.
 const speed=Math.max(1,b.prep184.speed,state.speed);
 return Math.max(1,Math.floor((kind==='coins'?(35+b.enemy.lv*8)*.06:(18+b.enemy.lv*10)*.24)/speed));
}
function practiceRoster184(s=state){
 const d=stageDescriptor13(s),routes=d.routes,stage=s.mastery184.practices[s.journey.stageKey],wins=stage?.wins||0;
 // Alternate normal habitats, without summoning special, story-locked or
 // fossil exclusives. Local practice sparring is not an acquisition source.
 const cat=regionCatalog188(s),r=cat.routes.find(x=>x.id===routes[wins%routes.length])||cat.routes[0],
     provenance=window.PokemonLacosEnemySnapshots284===true&&sandboxRegion221(s)&&!!window.PokemonLacosEnemySource291,
     hour=provenance?new Date(Date.now()+s.clockOffset).getHours():null,w=provenance?weather():null,
     nativePool=provenance?(johtoHabitat214(r.id,window.PokemonLacosEnemySource291.nativeCtx(s,hour),w,'wild',s)?.species||[]):null,
     pool=(provenance?nativePool:(sandboxRegion221(s)?window.PokemonLacosJohtoSandboxApi221.pool(r,s):normalPool85(r))).filter(n=>s.caught.includes(n)&&!LEGENDARY_IDS_13.has(n)&&![138,139,140,141,142,149].includes(n)),
     alternatives=(provenance?nativePool:(sandboxRegion221(s)?window.PokemonLacosJohtoSandboxApi221.pool(r,s):normalPool85(r))).filter(n=>!LEGENDARY_IDS_13.has(n)&&![138,139,140,141,142,149].includes(n)),
     n=choice(pool.length?pool:alternatives.length?alternatives:[16]),
     range=journeyRange105(r,d),lv=rand(Math.max(1,range[0]-2),Math.max(1,range[1]-2));
 return {r,n,lv,sourceProof:provenance?{hour,weather:w,known:pool.slice(),range:range.map(v=>Math.max(1,v-2))}:null};
}
function startPractice184(){
 if(!qualificationPending184()||state.battle||busy||centerVisit||!state.settings.chain||state.journey.paused)return false;
 const lead=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
 if(!lead){visitCenter(true);return true;}
 const {r,n,lv,sourceProof}=practiceRoster184(),enemy=make(n,lv,false);
 state.active=lead.uid;state.route=r.id;
 state.battle={enemy,kind:'wild',region188:regionId188(state),turn:0,lastAllyMove:null,lastEnemyMove:null,paused:false,weather:sourceProof?.weather||weather(),stages:freshBattleStages12(),journeyNode:false,journeyTrainer:true,autoSwitchCount:0,prep184:{stage:state.journey.stageKey,route:r.id,speed:state.speed}};
 window.PokemonLacosEnemy284?.init(state.battle,'practice',sourceProof);
 // This is a non-capturable practice encounter; does not register a new
 // species sighting, advance nodes, mint quest wins or spawn a rare event.
 state.journey.lastEvent='Preparação do treinador · treino supervisionado no habitat.';
 addLog('Treino de campo: '+DB[enemy.n].name+' · duelo de preparação, sem captura.');save();render();schedule();return true;
}
const qualifiedStart184=startCampaignChallenge13;
startCampaignChallenge13=function(...a){
 if(qualificationPending184())return startPractice184();
 return qualifiedStart184(...a);
};
const qualifiedGym184=gymReady,qualifiedLeague184=leagueReady;
gymReady=function(...a){return qualificationMet184()&&qualifiedGym184(...a);};
leagueReady=function(...a){return qualificationMet184()&&qualifiedLeague184(...a);};
const qualifiedAction184=campaignAction;
campaignAction=function(a,el){if(['campaignGym','campaignLeague'].includes(a)&&!qualificationMet184()){notify('Conclua o domínio deste trecho. A equipe continua com a preparação automática.');return true;}return qualifiedAction184(a,el);};
const prepAction185=action;action=function(el){
 if(el?.dataset?.act==='speed'&&verifiedPractice184(state.battle,state)){
 const n=Number(el.dataset.n);if([1,2,3].includes(n))state.battle.prep184.speed=Math.max(state.battle.prep184.speed,n);
 }
 return prepAction185(el);
};
const qualifiedJourney185=journeyTrack13;
journeyTrack13=function(...a){
 const h=qualifiedJourney185(...a);
 if(!qualificationEnabled184())return h;
 const target=qualificationTarget184(),value=Math.min(target,qualificationEarned184()),remaining=Math.max(0,target-value),active=qualificationPending184(),wins=state.mastery184.practices[state.journey.stageKey]?.wins||0;
 const label=active?'Treino de campo · qualificação':remaining?'Domínio do trecho':'Qualificação conquistada';
 const pct=Math.min(100,Math.floor(value/target*100));
 const inline='<div class="mastery185-inline" aria-label="Qualificação '+pct+'%"><div><b>'+label+'</b><small>'+pct+'% · '+(active?'Treinando em campo':'Domínio acumulado')+'</small></div><div class="trainer183-bar"><i style="width:'+pct+'%"></i></div><button class="mini" data-tab="progression">Ver formação</button></div>';
 return h.includes('<div class="journey-footer68">')?h.replace('<div class="journey-footer68">',()=>inline+'<div class="journey-footer68">'):h;
};
// READ ONLY diagnostics. The flag cannot be enabled through an ordinary
// player action. A disabled development build behaves like shadow 183.
function publicMasteryPanel335(h){
 const bonus=qualificationBonus185(),target=qualificationTarget184(),value=qualificationEarned184(),p=state.mastery184.practices[state.journey.stageKey]||{},format=v=>{const m=Math.floor(v/60000);return m>=60?Math.floor(m/60)+'h '+m%60+'min':m+' min'};
 const goals=[['Colecionador','Novas espécies registradas',bonus.collection,'dex'],['Explorador','Patrulhas recebidas e destinos de expedição concluídos',bonus.exploration,'patrols'],['Pesquisador','Tecnologias, instalações e projetos concluídos',bonus.science,'lab'],['Cuidador','Treinos concluídos e ovos chocados',bonus.care,'training']];
 return '<section class="card trainer183-panel"><header><div><span class="eyebrow">FORMAÇÃO DO TREINADOR</span><h2>Domínio do treinador</h2></div><b>'+format(Math.min(value,target))+' / '+format(target)+'</b></header><p>A jornada, o treino e as atividades acumulam mérito para o próximo desafio. Insígnias já conquistadas continuam suas.</p><div class="trainer183-bar"><i style="width:'+Math.min(100,100*value/target)+'%"></i></div><p>Prática em campo e offline '+format(qualificationPractice185())+' · bônus de especialidades '+format(bonus.total)+'</p><details class="mastery185-details"><summary>Especialidades e bônus · até 20%</summary><div class="mastery185-goals">'+goals.map(([name,desc,amount,tab])=>'<article><h3>'+name+'</h3><small>'+desc+'</small><b>'+format(amount)+' / '+format(bonus.cap)+'</b><button class="mini" data-tab="'+tab+'">Abrir</button></article>').join('')+'</div></details><small>Treino de campo deste trecho: '+(p.wins||0)+' vitórias · '+(p.losses||0)+' derrotas. Os duelos de treino não contam como vitórias da campanha, não geram novas capturas e têm recompensas reduzidas.</small></section>'+h;
};

const qualifiedProgress185=progression;
progression=function(...a){
 const h=qualifiedProgress185(...a);if(!qualificationEnabled184())return h;if(publicKanto335(state))return publicMasteryPanel335(h);
 const bonus=qualificationBonus185(),target=qualificationTarget184(),value=qualificationEarned184(),p=state.mastery184.practices[state.journey.stageKey]||{},format=v=>Math.floor(v/60000)+' min';
 const goals=[['Colecionador','Novas espécies registradas',bonus.collection,'dex'],['Explorador','Patrulhas recebidas e destinos de expedição concluídos',bonus.exploration,'patrols'],['Pesquisador','Tecnologias, instalações e projetos concluídos',bonus.science,'lab'],['Cuidador','Treinos concluídos e ovos chocados',bonus.care,'training']];
 return '<section class="card trainer183-panel"><header><div><span class="eyebrow">FORMAÇÃO DO TREINADOR · PRÉVIA</span><h2>Seu domínio cresce com a jornada</h2></div><b>'+format(Math.min(value,target))+' / '+format(target)+'</b></header><p>O mérito é acumulado entre trechos; não se perde ao ganhar novas insígnias. Atividades variadas aceleram a formação em até 20%. Nenhuma profissão ou atividade é obrigatória.</p><div class="trainer183-bar"><i style="width:'+Math.min(100,100*value/target)+'%"></i></div><p>Prática em campo e offline '+format(qualificationPractice185())+' · bônus de especialidades '+format(bonus.total)+'</p><div class="mastery185-goals">'+goals.map(([name,desc,amount,tab])=>'<article><h3>'+name+'</h3><small>'+desc+'</small><b>'+format(amount)+' / '+format(bonus.cap)+'</b><button class="mini" data-tab="'+tab+'">Abrir</button></article>').join('')+'</div><small>Treino de campo deste trecho: '+(p.wins||0)+' vitórias · '+(p.losses||0)+' derrotas. Os duelos de treino não contam como vitórias da campanha, não geram novas capturas e têm recompensas reduzidas.</small></section>'+h;
};
window.PokemonLacosMastery184=Object.freeze({inspect:()=>({enabled:qualificationEnabled184(),target:qualificationTarget184(),earned:qualificationEarned184(),pending:qualificationPending184(),bonus:qualificationBonus185(),practice:qualificationPractice185(),practices:copy(state.mastery184?.practices||{}),first:state.mastery184?.first})});
