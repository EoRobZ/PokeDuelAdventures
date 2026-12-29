'use strict';
// Weekly guild contracts. Local calendar, no real-time service, no external data.
const WEEKLY100=[
 {key:'wins',label:'Vitórias do Vale',desc:'Vença batalhas da jornada.',icon:'duel',goals:[22,30,38],money:700,items:{ball:3}},
 {key:'captures',label:'Novos encontros',desc:'Capture Pokémon durante suas expedições.',icon:'ball',goals:[4,6,8],money:500,items:{great:2}},
 {key:'superEffective',label:'Precisão estratégica',desc:'Acerte golpes superefetivos.',icon:'attack',goals:[18,28,38],money:650,items:{great:1}},
 {key:'heals',label:'Cuidado com os laços',desc:'Complete recuperações no Centro Pokémon.',icon:'center',goals:[2,3,4],money:400,items:{potion:2}},
 {key:'training',label:'Disciplina do treinador',desc:'Conclua sessões de treinamento.',icon:'training',goals:[1,2,3],money:450,items:{potion:2}},
 {key:'evolutions',label:'Crescimento dos laços',desc:'Evolua Pokémon.',icon:'xp',goals:[1,2,3],money:500,items:{great:1}},
 {key:'statusApplied',label:'Tática e controle',desc:'Aplique condições de status em combate.',icon:'medicine',goals:[6,10,14],money:550,items:{potion:2}},
 {key:'knockouts',label:'Treino no campo',desc:'Derrote Pokémon em combate.',icon:'boss',goals:[30,45,60],money:650,items:{ball:3}}
];
const WEEK_MAP100=new Map(WEEKLY100.map(x=>[x.key,x]));
function weekKey100(date=new Date()){
 const d=new Date(date.getTime());d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function weekLabel100(key){return String(key).split('-').reverse().join('/');}
function weekCounts100(s=state){
 const m=s.profile?.metrics||{};const clean=v=>Math.max(0,Math.min(1e9,Math.floor(Number(v)||0)));
 return {wins:clean(s.stats?.wins),captures:clean(s.stats?.captures),superEffective:clean(m.superEffective),heals:clean(m.heals),training:clean(s.progress37?.trainingCount),evolutions:clean(m.evolutions),statusApplied:clean(m.statusApplied),knockouts:clean(m.knockouts)};
}
function weekBuild100(s,key){
 const seed=Number(key.replace(/-/g,'')),band=Math.min(2,Math.floor((s.campaign?.badges||0)/3)),keys=['wins','captures',seed%2?'superEffective':'statusApplied',['heals','training','evolutions','knockouts'][Math.floor(seed/3)%4]];
 const counts=weekCounts100(s);
 return {key,band,keys,base:counts,progress:Object.fromEntries(keys.map(k=>[k,0])),claimed:[],bonus:false};
}
function weekGoal100(w,k){return WEEK_MAP100.get(k)?.goals[w.band]||1;}
function weekValid100(w){return !!w&&/^\d{4}-\d{2}-\d{2}$/.test(w.key)&&Number.isInteger(w.band)&&w.band>=0&&w.band<=2&&Array.isArray(w.keys)&&w.keys.length===4&&new Set(w.keys).size===4&&w.keys.every(k=>WEEK_MAP100.has(k));}
function weekClean100(w){
 const n=v=>Math.max(0,Math.min(1e9,Math.floor(Number(v)||0)));
 w.base=Object.fromEntries(w.keys.map(k=>[k,n(w.base?.[k])]));
 w.progress=Object.fromEntries(w.keys.map(k=>[k,Math.min(weekGoal100(w,k),n(w.progress?.[k]))]));
 w.claimed=[...new Set((Array.isArray(w.claimed)?w.claimed:[]).filter(k=>w.keys.includes(k)))];
 w.bonus=w.bonus===true;return w;
}
function weeklyState100(s=state,key=weekKey100()){
 let d=s.weekly100;
 if(!d||d.version!==1||!weekValid100(d.current))d=s.weekly100={version:1,current:weekBuild100(s,key),archive:[]};
 d.current=weekClean100(d.current);
 d.archive=(Array.isArray(d.archive)?d.archive:[]).filter(w=>weekValid100(w)&&w.key<d.current.key).filter((w,i,a)=>a.findIndex(x=>x.key===w.key)===i).sort((a,b)=>b.key.localeCompare(a.key)).slice(0,4).map(weekClean100);
 if(key>d.current.key){d.archive.unshift(d.current);d.archive=d.archive.slice(0,4);d.current=weekBuild100(s,key);}
 // On backwards clock movement retain current week and progress; do not regenerate old contracts.
 if(key===d.current.key){const counts=weekCounts100(s),w=d.current;for(const k of w.keys)w.progress[k]=Math.min(weekGoal100(w,k),Math.max(w.progress[k],counts[k]-w.base[k]));}
 return d;
}
const weekBlank100=blank;blank=function(){const s=weekBlank100();weeklyState100(s);return s;};
const weekNorm100=normalize;normalize=function(s){const out=weekNorm100(s);weeklyState100(out);return out;};
weeklyState100(state);
const weekSave100=save;save=function(...args){if(state?.team?.length)weeklyState100();return weekSave100(...args);};
function fullWeek100(w){return w.keys.every(k=>w.progress[k]>=weekGoal100(w,k)||w.claimed.includes(k));}
function weeklyAvailable100(){if(!state.team.length)return [];const d=weeklyState100();return [d.current,...d.archive].flatMap(w=>[...w.keys.filter(k=>!w.claimed.includes(k)&&w.progress[k]>=weekGoal100(w,k)).map(k=>({w,k})),...(fullWeek100(w)&&!w.bonus?[{w,k:'bonus'}]:[])]);}
function takeWeekly100(){
 const list=weeklyAvailable100(),prizes=[];
 for(const {w,k} of list){
  if(k==='bonus'){if(w.bonus)continue;w.bonus=true;prizes.push({money:500,items:{ultra:1}});}
  else{if(w.claimed.includes(k))continue;w.claimed.push(k);prizes.push(WEEK_MAP100.get(k));}
 }
 return prizes;
}
function claimWeekly100(week,k){
 const match=weeklyAvailable100().find(x=>x.w.key===week&&x.k===k);if(!match)return false;
 const w=match.w;const q=k==='bonus'?{money:500,items:{ultra:1}}:WEEK_MAP100.get(k);
 if(k==='bonus')w.bonus=true;else w.claimed.push(k);
 state.money+=q.money;for(const [item,n] of Object.entries(q.items))state.items[item]=(state.items[item]||0)+n;
 addLog('Contrato semanal recebido · '+(k==='bonus'?'bônus de conclusão':q.label)+'.');save();render();notify('Recompensa semanal recebida.');return true;
}
function weekRow100(w,k){
 const q=WEEK_MAP100.get(k),goal=weekGoal100(w,k),received=w.claimed.includes(k),actual=received?goal:w.progress[k],ready=actual>=goal;
 return '<article class="week-card100 '+(received?'done':ready?'ready':'')+'"><div class="week-icon100">'+icon65(q.icon,42)+'</div><div><h3>'+q.label+'</h3><small>'+q.desc+'</small><div class="week-progress100" role="progressbar" aria-label="'+q.label+'" aria-valuemin="0" aria-valuemax="'+goal+'" aria-valuenow="'+actual+'"><i style="width:'+Math.round(actual/goal*100)+'%"></i></div><div class="week-prize100"><span>'+actual+'/'+goal+'</span><span>₽ '+fmt(q.money)+Object.entries(q.items).map(([id,n])=>' · '+n+'× '+esc(ITEMS[id].name)).join('')+'</span></div></div><button class="mini '+(ready&&!received?'primary':'')+'" data-act="weeklyClaim100" data-week="'+w.key+'" data-id="'+k+'" '+(!ready||received?'disabled':'')+'>'+(received?'Recebida':ready?'Resgatar':'Pendente')+'</button></article>';
}
function weeklyPanel100(){
 const d=weeklyState100(),w=d.current,done=w.keys.filter(k=>w.progress[k]>=weekGoal100(w,k)||w.claimed.includes(k)).length;
 const archive=d.archive.flatMap(a=>weeklyAvailable100().filter(x=>x.w.key===a.key));
 return '<section class="week-panel100"><header><div><span class="eyebrow">GUILDA DO VALE · CONTRATOS SEMANAIS</span><h2>Expedições da semana</h2><p>Semana de '+weekLabel100(w.key)+' · renovação à segunda-feira, horário local. Metas ajustadas à progressão no início da semana.</p></div><div class="week-count100"><b>'+done+'/4</b><small>CONTRATOS</small></div></header><div class="week-grid100">'+w.keys.map(k=>weekRow100(w,k)).join('')+'</div><footer><div>'+icon65('ultra',31)+' <b>Bônus da semana</b><small>₽ 500 · 1 Ultra Ball</small></div><button class="mini primary" data-act="weeklyClaim100" data-week="'+w.key+'" data-id="bonus" '+(!fullWeek100(w)||w.bonus?'disabled':'')+'>'+(w.bonus?'Recebido':'Resgatar bônus')+'</button></footer>'+(archive.length?'<aside class="week-archive100"><b>Contratos anteriores prontos para resgate</b><p>Os últimos quatro períodos ficam guardados, sem contar atividade retroativa.</p>'+archive.map(({w:a,k})=>'<button class="mini" data-act="weeklyClaim100" data-week="'+a.key+'" data-id="'+k+'">'+weekLabel100(a.key)+' · '+(k==='bonus'?'Bônus':WEEK_MAP100.get(k).label)+' · Resgatar</button>').join(' ')+'</aside>':'')+'</section>';
}
const weekQuests100=quests;quests=function(){const h=weekQuests100();return questPage80==='missions'&&questFilter80==='all'?h.replace(/(<\/nav>)/,'$1'+weeklyPanel100()):h;};
const weekActions100=action;action=function(el){if(el?.dataset?.act==='weeklyClaim100')return claimWeekly100(el.dataset.week,el.dataset.id);return weekActions100(el);};
window.PokemonLacosWeekly100={current:()=>JSON.parse(JSON.stringify(weeklyState100())),available:()=>weeklyAvailable100().length};
