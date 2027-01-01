'use strict';
// 0.80 — Permanent objectives, one-time reward ledger, illustrated achievement hall.
// Existing daily/special/original missions and Caderno de Ecos remain available.
const QUEST_GROUP80={
 journey:['Jornada e combate','adventure','ecos64_bosque.webp'],
 collect:['Coleção e Pokédex','dex','ecos70_colecao.webp'],
 bonds:['Laços e evolução','favorite','ecos66_creche.webp'],
 train:['Treinamento e estratégia','training','ecos66_treino.webp'],
 elite:['Grandes conquistas','trophy','ecos72_rival.webp']
};
function q80(id,group,name,key,goal,icon,money=0,items={},note=''){return {id,group,name,key,goal,icon,money,items,note};}
const QUEST80=[
 q80('win25','journey','Primeiros passos no Vale','wins',25,'duel',125),
 q80('win100','journey','Pelo caminho das vitórias','wins',100,'duel',300),
 q80('win250','journey','Coração de campeão','wins',250,'trophy',550),
 q80('win1000','journey','Lenda das arenas','wins',1000,'trophy',1000),
 q80('knockouts50','journey','Força em campo','knockouts',50,'attack',90),
 q80('boss10','journey','Domador de desafios','boss',10,'boss',300),
 q80('boss25','journey','Guardião de rotas','boss',25,'boss',600),
 q80('streak10','journey','Ritmo de vitória','streak',10,'progression',100),
 q80('streak20','journey','Imparável','streak',12,'progression',250),
 q80('badge2','journey','O segundo emblema','badges',2,'badge-cascade',200),
 q80('badge6','journey','Entre os melhores','badges',6,'badge-marsh',500),
 q80('badge8','journey','Oito emblemas, uma jornada','badges',8,'badge-earth',600,{ultra:2}),
 q80('league1','journey','À elite do Vale','league',1,'badge-league',350),
 q80('league4','journey','Às portas do trono','league',4,'badge-league',500),
 q80('catch10','collect','Uma nova família','captures',10,'ball',80,{ball:2}),
 q80('catch50','collect','Especialista em captura','captures',50,'great',150,{great:2}),
 q80('catch150','collect','Olhar de colecionador','captures',150,'ultra',350,{ultra:2}),
 q80('dex25','collect','Olhos curiosos','dex',25,'dex',125),
 q80('dex50','collect','Inventário da natureza','dex',50,'dex',250),
 q80('dex75','collect','Metade do catálogo','dex',75,'dex',375),
 q80('dex100','collect','Cem descobertas','dex',100,'dex',500),
 q80('seen100','collect','Cartógrafo da fauna','seen',100,'search',150),
 q80('shiny1','collect','Um brilho inesperado','shinySpecies',1,'shiny',200,{great:2}),
 q80('shiny5','collect','Coleção de estrelas','shinySpecies',5,'shiny',500,{ultra:2}),
 q80('legend1','collect','Encontro com o impossível','legendSpecies',1,'legend',350),
 q80('iv85','collect','Potencial extraordinário','iv85',1,'shiny',150),
 q80('iv90','collect','Talento raríssimo','iv90',1,'shiny',350),
 q80('alltypes','collect','Afinidade multicolorida','typesOwned',17,'type-Y',300),
 q80('evo10','bonds','Caminho de crescimento','evolutions',10,'xp',200),
 q80('evo25','bonds','Transformações do Vale','evolutions',25,'xp',400),
 q80('stone3','bonds','Força das pedras','stoneEvolutions',3,'moonStone',125),
 q80('bond150','bonds','Confiança conquistada','bond',150,'favorite',60),
 q80('bond255','bonds','Companheiro para sempre','bond',255,'favorite',250),
 q80('bestfriends3','bonds','Laços que se multiplicam','maxBondOwned',3,'team',350),
 q80('egg1','bonds','O começo de uma vida','eggsHatched',1,'egg',80,{ball:2}),
 q80('egg10','bonds','Família em expansão','eggsHatched',10,'daycare',250),
 q80('egg30','bonds','Guardião do berçário','eggsHatched',30,'daycare',500),
 q80('train3','train','Disciplina da reserva','training',3,'training',100),
 q80('train10','train','Rotina de campeão','training',10,'training',300),
 q80('train30','train','Mestre do treinamento','training',30,'training',500),
 q80('effective25','train','Conhecedor de tipos','superEffective',25,'type-E',100),
 q80('effective100','train','Tática refinada','superEffective',100,'compare',300),
 q80('crit25','train','Momento perfeito','criticalHits',25,'attack',100),
 q80('switch10','train','Olhar estratégico','autoSwitches',10,'team',100),
 q80('status30','train','Controle do confronto','statusApplied',30,'medicine',120),
 q80('level50','train','Rumo ao auge','level',50,'xp',250),
 q80('level100','train','Poder em plenitude','level',100,'powerCharm',500),
 q80('ev510','train','Especialização verdadeira','evTotal',510,'powerCharm',400),
 q80('masterchampion','elite','Campeão do Vale dos Ecos','league',5,'master',0,{master:1},'Premiação única: derrote todos os cinco desafios da Liga.'),
 q80('masterdex','elite','Enciclopédia viva','dex',120,'master',0,{master:1},'Premiação única: registre 120 espécies distintas. Não exige capturar todos os lendários.'),
 q80('completeDex','elite','Conhecimento sem fronteiras','dex',115,'dex',650,{ultra:3}),
 q80('legend5','elite','Guardiões lendários','legendSpecies',5,'legend',500,{ultra:2}),
 q80('shiny15','elite','Céu de constelações','shinySpecies',15,'shiny',500,{ultra:2})
];
const LABEL80={wins:'vitórias acumuladas',knockouts:'adversários derrotados',boss:'chefes intermediários vencidos',streak:'vitórias seguidas (recorde)',badges:'insígnias',league:'desafios da Liga vencidos',captures:'capturas concluídas',dex:'espécies diferentes registradas',seen:'espécies diferentes vistas',shinySpecies:'espécies shiny registradas',legendSpecies:'lendários diferentes registrados',iv85:'Pokémon possuído com IV ≥ 85%',iv90:'Pokémon possuído com IV ≥ 90%',typesOwned:'tipos diferentes na coleção',evolutions:'evoluções registradas',stoneEvolutions:'evoluções com pedra',bond:'pontos de Laços do melhor companheiro',maxBondOwned:'companheiros com pelo menos 255 pontos de Laços',eggsHatched:'ovos chocados',training:'sessões concluídas',superEffective:'golpes super efetivos',criticalHits:'golpes críticos',autoSwitches:'trocas automáticas',statusApplied:'condições de status aplicadas',level:'maior nível da coleção',evTotal:'EVs do Pokémon mais treinado'};
const OLD_MEDAL80={first:'ball',collector:'dex',shiny:'shiny',evo:'xp',veteran:'duel',trainer:'boss',rockbadge:'badge-boulder',leaguechampion:'badge-league',bond:'favorite'};
const ACH80=QUEST80.map(q=>({id:'ach80-'+q.id,name:q.name,desc:q.note||'Alcance '+q.goal+' '+LABEL80[q.key]+'.',goal:q.goal,value:()=>value80(q.key),reward:q.items.master?'Desbloqueia missão de Master Ball':'Medalha ilustrada no registro da jornada',icon:q.icon}));
const originalAchIds80=new Set(ACH.map(a=>a.id)),customAchIds80=new Set(ACH80.map(a=>a.id)),questIds80=new Set(QUEST80.map(q=>q.id));
ACH.push(...ACH80);
function unique80(a,set){return [...new Set(Array.isArray(a)?a.filter(x=>set.has(x)||!bootComplete77&&typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x)):[])];}
function questState80(s=state){
 const old=s.quests80||{};
 s.quests80={claimed:unique80(old.claimed,questIds80),earned:unique80(old.earned,customAchIds80)};
 return s.quests80;
}
const blankBase80=blank;blank=function(){const s=blankBase80();questState80(s);return s;};
const normalizeBase80=normalize;normalize=function(s){const v=normalizeBase80(s);questState80(v);return v;};
function metric80(n){return Math.max(0,Math.floor(Number(n)||0));}
function values80(s=state){
 const m=s.profile?.metrics||{},owned=[...(s.team||[]),...(s.box||[])].filter(p=>p&&DB[p.n]),caught=new Set(regionIds181(s.caught).filter(n=>DB[n])),seen=new Set(regionIds181(s.seen).filter(n=>DB[n]));
 const values={};for(const k of ['evolutions','stoneEvolutions','eggsHatched','knockouts','superEffective','criticalHits','autoSwitches','statusApplied'])values[k]=metric80(m[k]);
 const types=new Set(owned.flatMap(p=>[...DB[p.n].code]));
 return {...values,wins:metric80(s.stats?.wins),captures:metric80(s.stats?.captures),boss:metric80(s.depth27?.bossWins),streak:Math.max(metric80(s.journey?.streak),metric80(s.journey?.bestStreak)),badges:metric80(s.campaign?.badges),league:metric80(s.campaign?.league),dex:caught.size,seen:seen.size,shinySpecies:regionIds181([...(s.shinyCaught||[]).filter(n=>DB[n]),...owned.filter(p=>p.shiny).map(p=>p.n)]).length,legendSpecies:[144,145,146,150,151].filter(n=>caught.has(n)).length,iv85:owned.filter(p=>ivPercent13(p)>=85).length,iv90:owned.filter(p=>ivPercent13(p)>=90).length,typesOwned:types.size,bond:Math.max(0,...owned.map(p=>metric80(p.bond))),maxBondOwned:owned.filter(p=>p.bond>=255).length,training:metric80(s.progress37?.trainingCount),level:Math.max(0,...owned.map(p=>metric80(p.lv))),evTotal:Math.max(0,...owned.map(p=>typeof evTotal73==='function'?evTotal73(p):0))};
}
let snapshot80=null;
function value80(key){return metric80((snapshot80||values80())[key]);}
const syncBase80=syncAchievements;
syncAchievements=function(){
 if(!state?.team?.length)return syncBase80();
 const data=questState80(),p=ensureProfile();
 // Base bootstrap filters unknown achievement ids before this file loads, so persist the new ledger independently.
 for(const id of data.earned)if(!p.unlocked.includes(id))p.unlocked.push(id);
 snapshot80=values80();try{syncBase80();}finally{snapshot80=null;}
 data.earned=unique80([...data.earned,...p.unlocked],customAchIds80);
};
const medalBase80=medal58;
medal58=function(id,earned){const icon=OLD_MEDAL80[id]||ACH80.find(a=>a.id===id)?.icon;return icon?'<span class="medal-frame80 '+(earned?'earned80':'locked80')+'">'+icon65(icon,47)+'</span>':medalBase80(id,earned);};
function reward80(q){const pieces=[];if(q.money)pieces.push(icon65('coins',20)+' ₽ '+fmt(q.money));for(const [item,count] of Object.entries(q.items||{}))if(count>0&&ITEMS[item])pieces.push(icon65(item,21)+' '+count+'× '+esc(ITEMS[item].name));return pieces.map(p=>'<span>'+p+'</span>').join('');}
function ready80(q,values,data=questState80()){return metric80(values[q.key])>=q.goal||data.earned.includes("ach80-"+q.id);}
function row80(q,values){
 const data=questState80(),actual=metric80(values[q.key]),done=data.claimed.includes(q.id),ready=ready80(q,values,data);
 const pct=done||ready?100:Math.min(100,actual/q.goal*100),status=done?'Recebida':ready?'Disponível':'Em andamento';
 return '<article class="quest-card80 '+(done?'claimed80':ready?'ready80':'')+(q.items.master?' elite80':'')+'"><div class="quest-icon80">'+icon65(q.icon,43)+'</div><div class="quest-copy80"><div class="quest-name80"><h3>'+esc(q.name)+'</h3><span class="quest-status80">'+status+'</span></div><p>'+esc(q.note||'Alcance '+q.goal+' '+LABEL80[q.key]+'.')+'</p><div class="quest-progress80" role="progressbar" aria-label="'+esc(q.name)+'" aria-valuemin="0" aria-valuemax="'+q.goal+'" aria-valuenow="'+(done||ready?q.goal:Math.min(actual,q.goal))+'"><i style="width:'+pct+'%"></i></div><div class="quest-prizes80"><small>'+fmt(done||ready?q.goal:Math.min(actual,q.goal))+' / '+fmt(q.goal)+'</small><div>'+reward80(q)+'</div><button class="mini '+(ready&&!done?'primary':'')+'" data-act="claim80" data-id="'+q.id+'" '+(done||!ready?'disabled':'')+'>'+(done?icon65('check',18)+' Recebida':ready?'Resgatar':'Pendente')+'</button></div></div></article>';
}
function missionGroup80(key,values,filter='all'){
 const [label,icon,art]=QUEST_GROUP80[key],list=QUEST80.filter(q=>q.group===key),data=questState80();
 const filtered=filter==='ready'?list.filter(q=>ready80(q,values,data)&&!data.claimed.includes(q.id)):filter==='claimed'?list.filter(q=>data.claimed.includes(q.id)):list;
 if(!filtered.length)return '';
 return '<section class="quest-section80"><header class="quest-heading80" style="--quest-art80:url(\'assets/scenery/'+art+'\')">'+icon65(icon,36)+'<div><h2>'+label+'</h2><small>'+list.filter(q=>data.claimed.includes(q.id)).length+'/'+list.length+' recompensas recebidas</small></div></header><div class="quest-grid80">'+filtered.sort((a,b)=>Number(ready80(b,values,data)&&!data.claimed.includes(b.id))-Number(ready80(a,values,data)&&!data.claimed.includes(a.id))).map(q=>row80(q,values)).join('')+'</div></section>';
}
const LEGACY_ICONS80={wins:"duel",captures:"ball",training:"training",boss:"boss",eggs:"egg",badges:"badge-boulder",league:"badge-league",post:"adventure"};
function legacyMissionRow80(q,kind){return missionRow37(q,kind).replace("<b>","<b class=\"legacy-icon80\">"+icon65(LEGACY_ICONS80[q[0]]||"quests",25)+" ");}
function daily80(){
 const d=state.progress37?.daily;if(!d||!d.base||!Array.isArray(d.claimed))ensure37(state);
 const day=syncDay37();
 return '<section class="quest-section80"><header class="quest-heading80" style="--quest-art80:url(\'assets/scenery/ecos66_guilda.webp\')">'+icon65('hourglass',36)+'<div><h2>Missões diárias</h2><small>'+day.day.split('-').reverse().join('/')+' · renovação à meia-noite local</small></div></header><div class="quest-grid80">'+DAILY37.map(q=>legacyMissionRow80(q,'daily')).join('')+'</div><footer class="daily-bonus80"><span>'+icon65('great',30)+' Complete as três metas: 2 Great Balls</span><button class="mini primary" data-act="dailyBonus37" '+(!dailyReady37()||day.claimed.includes('all')?'disabled':'')+'>'+(day.claimed.includes('all')?'Bônus recebido':'Resgatar bônus')+'</button></footer></section>';
}
function legacy80(){
 if(!state.progress37?.special)ensure37(state);
 return '<section class="quest-section80"><header class="quest-heading80">'+icon65('trophy',35)+'<div><h2>Desafios originais</h2><small>As recompensas anteriores continuam disponíveis</small></div></header><div class="quest-grid80">'+SPECIAL37.map(q=>legacyMissionRow80(q,'special')).join('')+QUESTS.map(q=>'<article class="itemcard mission37"><div class="row between"><b class="legacy-icon80">'+icon65(LEGACY_ICONS80[q.key]||'quests',25)+' '+esc(q.name)+'</b><span class="gold">₽ '+fmt(q.reward)+'</span></div><p>'+esc(q.desc)+'</p><div class="progress"><i style="width:'+Math.min(100,metric80(state.stats[q.key])/q.goal*100)+'%"></i></div><div class="row between"><small>'+Math.min(metric80(state.stats[q.key]),q.goal)+'/'+q.goal+'</small><button class="mini" data-act="claimQuest" data-id="'+q.id+'" '+(state.claimed.includes(q.id)||state.stats[q.key]<q.goal?'disabled':'')+'>'+(state.claimed.includes(q.id)?'Recebido':'Resgatar')+'</button></div></article>').join('')+'</div></section>';
}
function achievementHall80(){
 syncAchievements();const earned=new Set(state.profile.unlocked),data=questState80();
 return '<section class="quest-section80 achievement-hall80"><header class="quest-heading80" style="--quest-art80:url(\'assets/scenery/ecos72_rival.webp\')">'+icon65('trophy',42)+'<div><h2>Galeria de conquistas</h2><small>'+earned.size+'/'+ACH.length+' medalhas conquistadas · registros permanentes</small></div></header><div class="achievement-grid80">'+ACH.map(a=>'<article class="achievement-card80 '+(earned.has(a.id)?'earned80':'locked80')+'">'+medal58(a.id,earned.has(a.id))+'<div><h3>'+esc(a.name)+'</h3><p>'+esc(a.desc)+'</p><small>'+esc(earned.has(a.id)?'Conquistada':'Em andamento')+' · '+esc(a.reward)+'</small></div></article>').join('')+'</div></section>';
}
let questPage80='missions',questFilter80='all';
function safeSection80(fn,label){try{return fn();}catch(e){console.warn('Missões: '+label,e);return '<section class="quest-section80"><div class="quest-retry80">'+icon65('warning',26)+'<div><h3>'+esc(label)+'</h3><p>Esta seção não pôde ser exibida. As demais continuam disponíveis.</p></div><button class="mini" data-act="retry80">Tentar novamente</button></div></section>';}}
quests=function(){
 ensureProfile();const v=values80(),d=questState80(),ready=QUEST80.filter(q=>ready80(q,v,d)&&!d.claimed.includes(q.id)).length;
 const nav=[['missions','quests','Missões'],['achievements','trophy','Conquistas'],['story','adventure','Caderno de Ecos']];if(typeof legendPanel85==='function')nav.push(['events','shiny','Segredos do Vale']);
 const hero='<header class="guild-hero80"><div><span class="eyebrow">GUILDA DO VALE DOS ECOS</span><h1>Diário de expedição</h1><p>Trilhe objetivos, descubra histórias e celebre cada laço conquistado.</p></div><div class="guild-stats80"><span>'+icon65('check',28)+'<b>'+d.claimed.length+'/'+QUEST80.length+'</b><small>novas missões recebidas</small></span><span>'+icon65('treasure',28)+'<b>'+ready+'</b><small>novas recompensas prontas</small></span><span>'+icon65('trophy',28)+'<b>'+state.profile.unlocked.length+'/'+ACH.length+'</b><small>conquistas</small></span></div></header>';
 let body='';
 if(questPage80==='story')body=safeSection80(storyPanel72,'Caderno de Ecos');
 else if(questPage80==='achievements')body=safeSection80(achievementHall80,'Conquistas');
 else if(questPage80==='events'&&typeof legendPanel85==='function')body=safeSection80(legendPanel85,'Investigações especiais');
 else {
 const filters=[['all','Todas'],['ready','Para resgatar'],['claimed','Recebidas'],...Object.entries(QUEST_GROUP80).map(([k,[label]])=>[k,label])];
 body='<div class="quest-filters80" aria-label="Filtrar missões">'+filters.map(([k,label])=>'<button class="mini '+(questFilter80===k?'selected':'')+'" data-act="filter80" data-id="'+k+'" aria-pressed="'+(questFilter80===k)+'">'+esc(label)+'</button>').join('')+'</div>';
 if(questFilter80==='all')body+=safeSection80(daily80,'Missões diárias');
 let groups='';for(const key of Object.keys(QUEST_GROUP80))if(['all','ready','claimed',key].includes(questFilter80))groups+=safeSection80(()=>missionGroup80(key,v,questFilter80),QUEST_GROUP80[key][0]);
 body+=groups||'<div class="quest-empty80">Nenhuma nova missão nesta seleção.</div>';
 if(questFilter80==='all')body+=safeSection80(legacy80,'Desafios originais');
 }
 return '<div class="guild80">'+hero+'<nav class="quest-nav80" aria-label="Seções da guilda">'+nav.map(([k,icon,label])=>'<button data-act="questPage80" data-id="'+k+'" aria-pressed="'+(questPage80===k)+'" class="'+(questPage80===k?'selected':'')+'">'+icon65(icon,25)+' '+label+'</button>').join('')+'</nav>'+body+'</div>';
};
const actionBase80=action;action=function(el){
 const a=el?.dataset?.act,id=el?.dataset?.id;
 if(a==='questPage80'){if(['missions','achievements','story','events'].includes(id)){questPage80=id;render();}return;}
 if(a==='filter80'){if(['all','ready','claimed',...Object.keys(QUEST_GROUP80)].includes(id)){questFilter80=id;render();}return;}
 if(a==='retry80'){render();return;}
 if(a==='claim80'){
   const q=QUEST80.find(x=>x.id===id),d=questState80();if(!q||d.claimed.includes(id)||!ready80(q,values80(),d))return;
   d.claimed.push(id);state.money+=q.money;
   for(const [item,n] of Object.entries(q.items))if(ITEMS[item]&&Number.isInteger(n)&&n>0)state.items[item]=(state.items[item]||0)+n;
   addLog('Missão concluída: '+q.name+'. Recompensa recebida.');notify('Recompensa recebida: '+q.name);commit();return;
 }
 return actionBase80(el);
};
const profileBase80=profilePage;profilePage=function(){if(profileSide==='ach'){return title('Credencial do treinador','Conquistas e marcos da sua jornada.','IDENTIDADE')+'<div class="profile-tabs"><button data-act="profileFront">Frente</button><button data-act="profileBack">Verso · Estatísticas</button><button class="selected" data-act="profileAchievements">Conquistas</button></div>'+achievementHall80();}return profileBase80();};
window.PokemonLacosQuests80={list:QUEST80,values:values80,state:questState80};
questState80();if(state.team.length){syncAchievements();render();}
