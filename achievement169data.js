'use strict';
// 1.0.62 · permanent Season 01 achievements; only existing, durable game receipts count.
Object.assign(QUEST_GROUP80,{
 field:['Patrulhas e descobertas','adventure','ecos64_bosque.webp'],
 science:['Laboratório e projetos','training','ecos64_laboratorio.webp'],
 activity:['Desafios e lazer','trophy','ecos72_rival.webp']
});
const QUEST169=[
 q80('patrolFirst169','field','Primeiros rastros','patrolTotal169',1,'adventure',100),
 q80('patrolFive169','field','Caminhos de Bruno','patrolTotal169',5,'adventure',250),
 q80('patrol35_169','field','Mestre da patrulha','patrolTotal169',35,'adventure',750),
 q80('patrolSix169','field','De costa a costa','patrolRoutes169',6,'adventure',400),
 q80('fossilDome169','field','Memórias sob a terra','domeFound169',1,'quests',200),
 q80('fossilAmber169','field','O âmbar eterno','amberFound169',1,'quests',300),
 q80('fossilRestore169','science','Vida redescoberta','fossilKinds169',1,'egg',500),
 q80('fossilBoth169','science','Ecos pré-históricos','fossilKinds169',2,'egg',800),
 q80('surveySafari169','field','Explorador da Aurora','surveySafari169',1,'adventure',250),
 q80('surveyCave169','field','Luz sob as rochas','surveyCave169',1,'adventure',350),
 q80('surveyPower169','field','Ressonância elétrica','surveyPower169',1,'attack',450),
 q80('surveyIsles169','field','Além das Brumas','surveyIsles169',1,'adventure',600),
 q80('companionSeven169','bonds','Laços pelo Vale','companionCount169',7,'favorite',800),
 q80('labBench169','science','A primeira invenção','labBench169',1,'training',125),
 q80('genetics169','science','Ciência da vida','genetics169',3,'training',600),
 q80('blueprint169','science','O projeto do impossível','blueprint169',8,'master',1500,{},'Descubra os oito fragmentos do projeto Master Ball. A fabricação continua sendo independente.'),
 q80('gearCraft169','science','Forjador do Vale','gearCraft169',1,'powerCharm',180),
 q80('campus12_169','science','Cidade de possibilidades','campus169',12,'training',850),
 q80('towerAll169','activity','Três alturas, um campeão','tower169',3,'trophy',800),
 q80('rematchAll169','activity','Reencontro com a elite','rematch169',8,'duel',700),
 q80('raidFirst169','elite','A coragem de seis','raidWins169',1,'legend',600),
 q80('raidThree169','elite','Guardião dos guardiões','raidWins169',3,'legend',1000),
 q80('arcade20_169','activity','Uma pausa merecida','skillGames169',20,'trophy',300,{},'Conclua 20 partidas de habilidade na Central de Minigames (Rolos do Vale não contam).')
];
Object.assign(LABEL80,{patrolTotal169:'patrulhas concluídas e recebidas',patrolRoutes169:'rotas de patrulha diferentes concluídas',domeFound169:'Fóssil Domo obtido na patrulha',amberFound169:'Âmbar Antigo obtido na patrulha',fossilKinds169:'tipos de fóssil restaurados',surveySafari169:'levantamento do Safari resgatado',surveyCave169:'levantamento da Caverna Âmbar resgatado',surveyPower169:'levantamento da Usina dos Ecos resgatado',surveyIsles169:'levantamento do Arquipélago resgatado',companionCount169:'companheiros acolhidos nas expedições narrativas',labBench169:'bancada de laboratório instalada',genetics169:'instalações genéticas diferentes concluídas',blueprint169:'fragmentos encontrados',gearCraft169:'equipamento fabricado',campus169:'melhorias concluídas no Campus da Guilda',tower169:'graus da Torre dos Ecos superados',rematch169:'líderes diferentes derrotados em revanche',raidWins169:'raids lendárias vencidas',skillGames169:'partidas de habilidade concluídas'});
for(const q of QUEST169){
 if(questIds80.has(q.id))continue;
 QUEST80.push(q);questIds80.add(q.id);
 const a={id:'ach80-'+q.id,name:q.name,desc:q.note||'Alcance '+q.goal+' '+LABEL80[q.key]+'.',goal:q.goal,value:()=>value80(q.key),reward:'Medalha ilustrada no registro da jornada',icon:q.icon};
 ACH80.push(a);ACH.push(a);customAchIds80.add(a.id);
}
let achievementReady169=false;
const valuesBase169=values80;
values80=function(s=state){
 const v=valuesBase169(s);if(!achievementReady169)return v;const pat=s.patrol129||{},f=s.fossil129||{},records=s.expedition106?.records||{},lab=s.lab117||{},campus=s.campus166?.levels||{},projects=s.projects104?.levels||{},done=new Set(Array.isArray(lab.done)?lab.done:[]),mastery=['materials','dome','amber','forest','mine','crystal'].map(k=>metric80(pat.mastery?.[k]));
 const restored=k=>metric80(f.restored?.[k])>0;
 const found=k=>Number(restored(k)||metric80(pat.stock?.[k])>0||(Array.isArray(pat.history)?pat.history:[]).some(h=>h?.trail===k&&h.found===true));
 const survey=k=>Number(records[k]?.surveyClaimed===true);
 return {...v,patrolTotal169:mastery.reduce((a,b)=>a+b,0),patrolRoutes169:mastery.filter(n=>n>0).length,
 domeFound169:found('dome'),amberFound169:found('amber'),fossilKinds169:['dome','amber'].filter(restored).length,
 surveySafari169:survey('safari'),surveyCave169:survey('caverna'),surveyPower169:survey('usina'),surveyIsles169:survey('arquipelago'),
 companionCount169:Object.keys(s.companion136?.claimed||{}).filter(k=>['chama136','bosque136','aguas136','luz136','canto136','gigante136','observatorio136','dojoChute137','dojoPunho137'].includes(k)).length,
 labBench169:Number(lab.bench===true),genetics169:['scanner','reconstructor','incubator'].filter(k=>metric80(f.levels?.[k])>0).length,
 blueprint169:'ABCDEFGH'.split('').filter(k=>done.has('blue'+k)).length,
 gearCraft169:Number([...done].some(k=>['guard','power','speed'].includes(k)||typeof k==='string'&&k.startsWith('craft_'))),
 campus169:['lab','nursery','workshop'].reduce((a,k)=>a+Math.min(3,metric80(projects[k])),0)+['patrol','academy','fabrication'].reduce((a,k)=>a+Math.min(5,metric80(campus[k])),0),
 tower169:['bronze','silver','gold'].filter(k=>metric80(s.tower100?.stats?.[k]?.clears)>0).length,
 rematch169:(Array.isArray(s.rematch103?.records)?s.rematch103.records:[]).filter(r=>metric80(r?.wins)>0).length,raidWins169:metric80(s.raid124?.wins),skillGames169:metric80(s.arcade130?.games)};
};
const MILESTONES169=Object.freeze([{at:25,item:'great',qty:5},{at:50,item:'ultra',qty:5},{at:75,item:'hyperPotion',qty:5},{at:100,item:'master',qty:1},{at:125,item:'ultra',qty:10}]);
function guildState169(s=state){
 const a=s.guild169?.claimed;return s.guild169={version:1,claimed:[...new Set(Array.isArray(a)?a.filter(n=>MILESTONES169.some(x=>x.at===n)):[])]};
}
const guildNorm169=normalize;normalize=function(s){const r=guildNorm169(s);guildState169(r);return r;};
const guildBlank169=blank;blank=function(){const r=guildBlank169();guildState169(r);return r;};
guildState169();
function guildCount169(s=state){const earned=new Set([...(s.profile?.unlocked||[]),...(s.quests80?.earned||[])]);return ACH.filter(a=>earned.has(a.id)).length;}
function milestoneReady169(s=state){const count=guildCount169(s),old=s.guild169?.claimed||[];return MILESTONES169.filter(m=>m.at<=count&&!old.includes(m.at));}
function claimMilestones169(){
 if(!state.team.length||busy||SAVE99.blocked||!valid(state)){notify('Aguarde o final do turno atual.');return false;}
 syncAchievements();const pending=milestoneReady169();if(!pending.length)return false;
 const prev=readRaw99(KEY),items=copy(state.items),guild=copy(guildState169()),next={...items};
 for(const m of pending)next[m.item]=(next[m.item]||0)+m.qty;
 const expected=[...guild.claimed,...pending.map(m=>m.at)];
 try{
  state.items=next;state.guild169={version:1,claimed:expected};save();
  const saved=parseSave99(readRaw99(KEY));if(!saved||!expected.every(n=>saved.guild169?.claimed?.includes(n))||!pending.every(m=>saved.items[m.item]===next[m.item]))throw Error('checkpoint');
 }catch(_){state.items=items;state.guild169=guild;if(prev&&parseSave99(prev)&&readRaw99(KEY)!==prev)preserve99(KEY,prev);notify('O marco não pôde ser salvo. Tente novamente.');return false;}
 addLog('Marco de conquistas recebido: '+pending.map(m=>m.at).join(', ')+'.');
 if(pending.some(m=>m.at===100))notify('100 conquistas! Você recebeu uma Master Ball da Guilda.');
 else notify('Marcos de conquistas recebidos!');render();return true;
}
