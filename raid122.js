'use strict';
// Arena de raid experimental. Este motor opera SOMENTE em cópias da equipe.
// Um teste não concede XP, capturas ou recursos e não toca nos timers da jornada.
const RAID122_PRESETS=Object.freeze({
 144:{title:'Guardião da Geada',art:'assets/scenery/ecos72_lorelei.webp',accent:'#83e7ff',weather:'Nublado',pulse:'Tempestade glacial',hp:7.5,area:.63,focus:'Gelo',trait:'Escudo glacial',guard:.88,route:[[87,'Passagem glacial'],[91,'Ponte congelada'],[131,'Sentinela do gelo']]},
 145:{title:'Coração da Tempestade',art:'assets/scenery/ecos64_surge.webp',accent:'#ffe36a',weather:'Chuva',pulse:'Descarga do céu',hp:7.7,area:.64,focus:'Elétrico',trait:'Arcos de energia',guard:.94,route:[[82,'Ruínas condutoras'],[101,'Corredor da tempestade'],[125,'Sentinela elétrica']]},
 146:{title:'Chama do Amanhecer',art:'assets/scenery/ecos64_blaine.webp',accent:'#ff8c62',weather:'Sol',pulse:'Anel de cinzas',hp:7.4,area:.62,focus:'Fogo',trait:'Cinzas ardentes',guard:.94,route:[[38,'Encosta em brasa'],[78,'Rio de cinzas'],[126,'Sentinela vulcânica']]},
 150:{title:'O Núcleo do Silêncio',art:'assets/story72/santuario99.webp',accent:'#d7a7ff',weather:'Nublado',pulse:'Onda psíquica',hp:8.8,area:.67,focus:'Psíquico',trait:'Barreira mental',guard:.83,route:[[97,'Eco psíquico'],[94,'Ruínas do chamado'],[65,'Sentinela do santuário']]},
 151:{title:'O Primeiro Elo',art:'assets/scenery/ecos64_bosque.webp',accent:'#ffb5e8',weather:'Nublado',pulse:'Eco ancestral',hp:11.4,area:.68,focus:'Psíquico',trait:'Eco mutável',guard:.86,route:[[36,'Jardim escondido'],[40,'Bosque dos sussurros'],[97,'Sentinela ancestral']]},
 ...(window.PokemonLacosJohtoSandbox221===true?{
  243:{title:'O trovão que procura',art:'assets/scenery/johto/guardian-raikou.webp',accent:'#ffe282',weather:'Chuva',pulse:'Círculo de relâmpagos',hp:7.8,area:.64,focus:'Elétrico',trait:'Descargas em cadeia',guard:.92,route:[[180,'Campo carregado'],[82,'Pilares magnéticos'],[181,'Altares do trovão']]},
  244:{title:'As cinzas da memória',art:'assets/scenery/johto/guardian-entei.webp',accent:'#ff9d6e',weather:'Sol',pulse:'Muralha de fogo',hp:7.9,area:.63,focus:'Fogo',trait:'Calor ancestral',guard:.94,route:[[219,'Rocha incandescente'],[126,'Cinzas da torre'],[229,'Sentinela das brasas']]},
  245:{title:'A nascente que não esquece',art:'assets/scenery/johto/guardian-suicune.webp',accent:'#8ce5f8',weather:'Chuva',pulse:'Onda cristalina',hp:8.2,area:.64,focus:'Água',trait:'Véu de água pura',guard:.90,route:[[195,'Margem da nascente'],[171,'Travessia de água'],[230,'Coração do lago']]},
  249:{title:'O abismo das marés',art:'assets/scenery/johto/guardian-lugia.webp',accent:'#cad8ff',weather:'Chuva',pulse:'Vórtice oceânico',hp:9,area:.66,focus:'Psíquico',trait:'Barreira das profundezas',guard:.86,route:[[224,'Ilhas Redemoinho'],[73,'Passagem submersa'],[130,'Guardião das correntes']]},
  250:{title:'O arco-íris da promessa',art:'assets/scenery/johto/guardian-ho-oh.webp',accent:'#ffba7e',weather:'Sol',pulse:'Círculo do renascimento',hp:9,area:.66,focus:'Fogo',trait:'Chama que renova',guard:.86,route:[[78,'Degraus do templo'],[197,'Sombra das lanternas'],[229,'Porta da torre']]},
  251:{title:'O bosque fora do tempo',art:'assets/scenery/johto/guardian-celebi.webp',accent:'#b2ef9b',weather:'Nublado',pulse:'Espiral de memórias',hp:9.8,area:.64,focus:'Psíquico',trait:'Eco temporal',guard:.85,route:[[182,'Primeira estação'],[196,'Portal das lembranças'],[189,'Bosque antigo']]}
 }:{})
});
let raid122=null,raidTimer122=null,raidChoice122=144;
const raidRoster122=()=>state.team.filter(p=>DB[p.n]).slice(0,6);
const raidAlive122=(r)=>r.party.filter(p=>p.hp>0);
function raidOpts122(r,a,e){return {attackerStages:{},defenderStages:{},ignoreCampaign:true,ignoreStages:true,weather:r.config.weather};}
function raidPhase122(r){return r.boss.hp/r.totalHP<=.3?3:r.boss.hp/r.totalHP<=.66?2:1;}
function raidLog122(r,line){r.logs.push(line);if(r.logs.length>50)r.logs.shift();}
function raidMoves122(p){return getMoves(p).filter(m=>m.category!=='status'&&movePower74(m)>0&&!(m.johtoOnly234===true&&(m.octa290===true||m.revenge297===true)));}
function raidPickMove122(r,a,targets,area=false,exclude=null){
 let best=null;
 // Limit multi-hit, recoil and self-destruction exploitation; strike all enemies only for boss's exclusive pulse.
 for(const m of raidMoves122(a)){
   if(['explosion','self-destruct'].includes(m.id)||m.id===exclude)continue;
   if(area){
     const score=targets.reduce((sum,t)=>sum+Math.min(t.hp,damagePreview74(a,t,m,raidOpts122(r,a,t)).expected*r.config.area),0);
     if(!best||score>best.score)best={m,targets:[...targets],score};
   }else for(const t of targets){
     const p=damagePreview74(a,t,m,raidOpts122(r,a,t)),score=Math.min(t.hp,p.expected)+(p.expected>=t.hp*.95?t.hp*.14:0);
     if(!best||score>best.score)best={m,targets:[t],score};
   }
 }
 return best?.score>0?best:null;
}
function raidStrike122(r,a,t,m,scale=1,rng=Math.random){
 if(!m||a.hp<=0||t.hp<=0||m.johtoOnly234===true&&(m.octa290===true||m.revenge297===true))return 0;
 const opts=raidOpts122(r,a,t);
 if(rng()>=moveAccuracyD74(a,t,m,opts))return 0;
 const exact=window.PokemonLacosMoves282?.multi(m)===true;const hits=exact?(mult(m.t,t)>0?window.PokemonLacosMoves282.rollHits(rng):0):(Array.isArray(m.hits)?Math.floor(m.hits[0]+rng()*(m.hits[1]-m.hits[0]+1)):Math.min(5,Math.max(1,Number(m.hits)||1)));
 let dealt=0;
 for(let i=0;i<hits&&t.hp>0;i++){
  const hit=damageCore74(a,t,m,{...opts,roll:85+Math.floor(rng()*16),critical:rng()<critChance74(a,m,opts)});
  const phaseFloor=t===r.boss?(r.phase===1?Math.floor(r.totalHP*.66):r.phase===2?Math.floor(r.totalHP*.3):0):0;
  const floor=window.PokemonLacosMoves282?.noFaint(m)===true?Math.max(1,phaseFloor):phaseFloor;const d=Math.min(Math.max(0,t.hp-floor),hit.d>0?Math.max(1,Math.floor(hit.d*scale)):0);t.hp-=d;dealt+=d;
 }
 return dealt;
}
function raidCreate122(id,party,withRoute=false){
 const config=RAID122_PRESETS[id];if(!config||party.length!==6||new Set(party.map(p=>p.uid)).size!==6||party.some(p=>!DB[p.n]))return null;
 const clones=party.map((p,i)=>{const q=JSON.parse(JSON.stringify(p));q.uid='raid122-ally-'+i;q.status=null;q.hp=maxhp(q);return q;});
 const lv=Math.min(100,Math.max(15,Math.round(clones.reduce((sum,p)=>sum+p.lv,0)/6)+5+(id===150?3:0)));
 const boss=make(id,lv,false);boss.uid='raid122-boss';boss.status=null;boss.nature27='neutral';boss.ivs=Object.fromEntries(['hp','atk','def','spa','spd','spe'].map(k=>[k,24]));boss.evs=evsFor73({});
 const totalHP=Math.max(1,Math.round(maxhp(boss)*config.hp));boss.hp=totalHP;
 const r={id:Number(id),config,party:clones,boss,totalHP,round:0,phase:1,result:null,logs:[withRoute?'A investigação revela uma trilha até o guardião. Os companheiros se preparam para a travessia.':'O guardião está desperto. Seis companheiros assumem suas posições.'],flash:null};
 if(withRoute){r.trail123={index:0,round:0,enemy:null,active:-1,progress:[],done:false};raidRouteEnter123(r);}
 return r;
}
// A cada duelo do caminho, apenas um companheiro luta. A vida restante
// acompanha o grupo até a raid; o posto devolve parte do PV, sem reviver.
function raidStages123(r){
 const [a,b,c]=r.config.route;
 return [{kind:'battle',n:a[0],name:a[1],delta:-12},{kind:'battle',n:b[0],name:b[1],delta:-8},{kind:'rest',name:'Refúgio dos exploradores'},{kind:'battle',n:c[0],name:c[1],delta:-4},{kind:'boss',name:r.config.title}];
}
function raidRouteEnter123(r){
 const t=r.trail123,node=raidStages123(r)[t.index];t.round=0;t.enemy=null;t.active=-1;
 if(!node||node.kind==='boss'){t.done=true;t.entryHP=r.party.map(p=>p.hp);raidLog122(r,'A travessia terminou. '+raidAlive122(r).length+' companheiros de pé: o guardião desperta!');return;}
 raidLog122(r,'TRAVESSIA '+(t.index+1)+'/4 · '+node.name);
 if(node.kind==='battle'){
  const lv=Math.max(5,Math.min(100,Math.round(r.party.reduce((a,p)=>a+p.lv,0)/6)+node.delta));
  const e=make(node.n,lv,false);e.uid='raid123-route-'+t.index;e.nature27='neutral';e.ivs=Object.fromEntries(['hp','atk','def','spa','spd','spe'].map(k=>[k,20]));e.evs=evsFor73({});e.hp=maxhp(e);t.enemy=e;
 }
}
function raidRouteStep123(r,rng=Math.random){
 const t=r.trail123,node=raidStages123(r)[t.index];if(t.done||r.result||!node)return false;
 r.flash=null;
 if(node.kind==='rest'){
  let healed=0;
  for(const p of raidAlive122(r)){const value=Math.min(maxhp(p)-p.hp,Math.ceil(maxhp(p)*.22));p.hp+=value;healed+=value;}
  raidLog122(r,'Refúgio seguro · '+healed+' PV restaurados entre os companheiros conscientes. Nenhum desmaio é revertido.');
  t.progress.push(node.name);t.index++;raidRouteEnter123(r);return true;
 }
 const e=t.enemy;if(!e||!raidAlive122(r).length){r.result='Expedição interrompida';return true;}
 t.round++;
 // Escolha que considera dano esperado, resistência e saúde restante. Um único combatente por duelo.
 const choices=raidAlive122(r).map(p=>{const plan=raidPickMove122(r,p,[e]),threat=raidPickMove122(r,e,[p]);
  return {p,plan,score:(plan?.score||0)*(.65+.35*p.hp/maxhp(p))/(1+(threat?.score||0)/Math.max(1,p.hp))};
 }).sort((a,b)=>b.score-a.score);
 const current=r.party[t.active],pick=current?.hp>0&&choices.find(x=>x.p===current)?.plan?choices.find(x=>x.p===current):choices[0];
 if(!pick){r.result='Derrota na travessia';return true;}
 const a=pick.p;t.active=r.party.indexOf(a);
 const attack=(att,def,plan)=>{
  if(att.hp<=0||def.hp<=0)return;
  const m=plan?.m,d=raidStrike122(r,att,def,m,1,rng);raidLog122(r,DB[att.n].name+(m?' · '+m.name:' · sem golpe efetivo')+' → '+(d?'−'+d+' PV':'Sem dano'));
  if(d&&m?.drain>0)att.hp=Math.min(maxhp(att),att.hp+Math.floor(d*m.drain));if(d&&m?.recoil>0)att.hp=Math.max(0,att.hp-Math.max(1,Math.floor(d*m.recoil)));
 };
 const enemyPlan=raidPickMove122(r,e,[a]);
 if(statsDamage74(a,'spe')>=statsDamage74(e,'spe')){attack(a,e,pick.plan);attack(e,a,enemyPlan);}
 else{attack(e,a,enemyPlan);attack(a,e,pick.plan);}
 if(!raidAlive122(r).length){r.result='Derrota na travessia';raidLog122(r,'Todos os companheiros desmaiaram antes do guardião.');return true;}
 if(!e.hp){t.progress.push(node.name);t.index++;raidRouteEnter123(r);return true;}
 if(t.round>=16){r.result='Travessia incompleta';raidLog122(r,'O confronto da travessia atingiu seu limite de 16 turnos.');}
 return true;
}
function raidStep122(r=raid122,rng=Math.random){
 if(!r||r.result)return false;
 if(r.trail123&&!r.trail123.done)return raidRouteStep123(r,rng);
 r.round++;r.flash=null;
 for(const p of raidAlive122(r)){if(p.raidAsh123){delete p.raidAsh123;const d=Math.min(p.hp,Math.max(1,Math.floor(maxhp(p)*.045)));p.hp-=d;raidLog122(r,DB[p.n].name+' · cinzas −'+d+' PV.');}}
 if(!raidAlive122(r).length){r.result='Derrota';raidLog122(r,'A equipe não resistiu às cinzas.');return true;}
 const queue=raidAlive122(r).slice().sort((a,b)=>statsDamage74(b,'spe')-statsDamage74(a,'spe'));
 let phase=r.phase,lastActor=-1,damage=0;
 for(const p of queue){
   if(!r.boss.hp)break;
   if((r.phase===1&&r.boss.hp<=Math.floor(r.totalHP*.66))||(r.phase===2&&r.boss.hp<=Math.floor(r.totalHP*.3))){raidLog122(r,DB[p.n].name+' · A energia do guardião mudou de fase; aguarda a abertura.');continue;}
   const plan=raidPickMove122(r,p,[r.boss]),m=plan?.m;
   if(!m){raidLog122(r,DB[p.n].name+' não tem um golpe efetivo.');continue;}
   const dealt=raidStrike122(r,p,r.boss,m,phase===3?r.config.guard:phase===2&&r.id===144?.94:1,rng);
   if(dealt){damage+=dealt;lastActor=r.party.indexOf(p);if(m.drain>0)p.hp=Math.min(maxhp(p),p.hp+Math.floor(dealt*m.drain));if(m.recoil>0)p.hp=Math.max(0,p.hp-Math.max(1,Math.floor(dealt*m.recoil)));}
   raidLog122(r,DB[p.n].name+' · '+m.name+' → '+(dealt?'−'+dealt+' PV':'Sem dano'));
 }
 if(r.boss.hp>0){
  const next=raidPhase122(r);
  if(next!==r.phase){r.phase=next;raidLog122(r,'FASE '+next+' · '+(next===2?'A energia do guardião se intensifica.':'O guardião entra em seu estado máximo!'));}
  const alive=raidAlive122(r);
  // Ameaça em área previsível; fase 3 aumenta a frequência, não elimina toda a equipe arbitrariamente.
  const area=r.phase>=2?r.round%2===0:r.round%3===0;
  const power=r.phase===1?1:r.phase===2?1.16:1.32;
  let plan=raidPickMove122(r,r.boss,alive,area);
  if(r.id===151&&plan?.m.id===r.lastBossMove123){const alternate=raidPickMove122(r,r.boss,alive,area,plan.m.id);if(alternate&&alternate.score>=plan.score*.85)plan=alternate;}
  if(plan)r.lastBossMove123=plan.m.id;
  if(plan){let sum=0,count=0;for(const t of plan.targets){const d=raidStrike122(r,r.boss,t,plan.m,power*(area?r.config.area:1),rng);sum+=d;if(d)count++;}
   raidLog122(r,DB[r.id].name+' · '+(area?r.config.pulse+' ('+plan.m.name+')':plan.m.name)+' → '+sum+' PV em '+count+' companheiro(s).');
   if(r.id===145&&!area&&r.phase>=2){const other=raidAlive122(r).filter(p=>!plan.targets.includes(p));const chain=raidPickMove122(r,r.boss,other,false);if(chain){const t=chain.targets[0],d=raidStrike122(r,r.boss,t,plan.m,.32,rng);if(d)raidLog122(r,'Arco secundário · '+DB[t.n].name+' −'+d+' PV.');}}
   if(r.id===146&&area&&r.phase>=2){const scorched=raidAlive122(r).filter(p=>!DB[p.n].code.includes('F')).sort((a,b)=>b.hp-a.hp)[0];if(scorched){scorched.raidAsh123=true;raidLog122(r,DB[scorched.n].name+' está coberto por cinzas; sofrerá dano residual no próximo turno.');}}
   r.flash={kind:area?'pulse':'focus',message:area?r.config.pulse:plan.m.name,index:plan.targets.length===1?r.party.indexOf(plan.targets[0]):-1};
  }else if(lastActor>=0)r.flash={kind:'ally',index:lastActor,message:damage+' PV causados'};
 }
 if(!r.boss.hp)r.result='Vitória';
 else if(!raidAlive122(r).length)r.result='Derrota';
 else if(r.round>=36)r.result='Tempo esgotado';
 if(r.result)raidLog122(r,r.result+' · simulação concluída. O progresso real permanece intacto.');
 return true;
}
function raidTick122(){
 raidTimer122=null;
 if(!raid122||raid122.result)return;
 try{raidStep122();if(tab==='training')render();if(!raid122.result)raidTimer122=setTimeout(raidTick122,1500);}
 catch(error){raid122.result='Sessão interrompida';console.warn('Raid experimental:',error);if(tab==='training')render();}
}
function raidStart122(withRoute=false){
 if(raid122&&!raid122.result)return false;
 const r=raidCreate122(raidChoice122,raidRoster122(),withRoute);if(!r)return false;
 clearTimeout(raidTimer122);raid122=r;raidTimer122=setTimeout(raidTick122,1000);render();return true;
}
function raidClose122(){clearTimeout(raidTimer122);raidTimer122=null;raid122=null;render();return true;}
function raidActor122(p,i,r){
 const progress=Math.round(100*p.hp/maxhp(p)),hit=r.flash?.kind==='pulse'||r.flash?.kind==='focus'&&r.flash.index===i;
 return '<article class="raid-actor122 '+(p.hp?'':'defeated122')+(hit&&p.hp?' struck122':'')+'"><div class="raid-small-hp122"><b>'+esc(DB[p.n].name)+'</b><small>'+p.hp+'/'+maxhp(p)+'</small><i style="--pv:'+progress+'%"></i></div><div class="raid-sprite122">'+spr(p,1.6)+'</div><small>Nv. '+p.lv+'</small></article>';
}
function raidTrailMap123(r,config=RAID122_PRESETS[raidChoice122]){
 const route=r?.trail123,steps=raidStages123(r||{config});
 return '<div class="raid-trail123" aria-label="Percurso do guardião">'+steps.map((node,i)=>'<div class="raid-node123 '+(route?(route.index>i?'done':route.index===i?'active':''):'')+'"><span>'+(node.kind==='boss'?icon65('boss',27):node.kind==='rest'?icon65('hp',27):spr({n:node.n,shiny:false},.65))+'</span><small>'+(i+1)+'</small><b>'+esc(node.name)+'</b></div>').join('')+'</div>';
}
function raidTrailScene123(r,header){
 const t=r.trail123,node=raidStages123(r)[t.index],e=t.enemy,a=r.party[t.active];
 return '<section class="card raid-panel122" aria-label="Travessia dos Guardiões" style="--raid-accent:'+r.config.accent+'">'+header+raidTrailMap123(r)+'<div class="raid-scene122 raid-traverse123" style="--raid-bg:url(\''+r.config.art+'\')"><div class="raid-boss-hud122"><span>SEGREDOS DO VALE · ETAPA '+(t.index+1)+'/5</span><h3>'+esc(node?.name||'Travessia')+'</h3><small>'+(e?DB[e.n].name+' · Nv. '+e.lv:'Refúgio · recuperação parcial')+'</small></div><div class="raid-traverse-field123">'+(a?raidActor122(a,t.active,r):'<span>Equipe se prepara</span>')+'<b>VS</b>'+(e?raidActor122(e,-1,r):'<span>Posto de descanso</span>')+'</div><div class="raid-phasebar122"><span>'+raidAlive122(r).length+'/6 de pé · '+t.round+' turno(s)</span><b>'+(r.result||'Combate automático')+'</b></div></div><div class="raid-previewteam122"><b>Condição da equipe para o guardião</b><div>'+r.party.map((p,i)=>raidActor122(p,i,r)).join('')+'</div></div><div class="raid-combatlog122">'+r.logs.slice(-7).map(l=>'<p>'+esc(l)+'</p>').join('')+'</div><button data-act="raidClose122">'+(r.result?'Voltar à seleção':'Encerrar treino')+'</button></section>';
}
function raidPanel122(){
 if(window.PokemonLacosJohtoSandbox221===true&&!raid122&&((raidChoice122>151)!==sandboxRegion221(state)))raidChoice122=sandboxRegion221(state)?243:144;
 const roster=raidRoster122(),config=RAID122_PRESETS[raidChoice122],full=roster.length===6;
 const header='<header class="raid-head122">'+icon65('boss',38)+'<div><span class="eyebrow">LABORATÓRIO TÁTICO · RAID 6 × 1</span><h2>Arena dos Guardiões</h2><p>Seis companheiros enfrentam um único adversário colossal.</p></div><span class="raid-label122">SIMULAÇÃO</span></header>';
 if(!raid122)return '<section class="card raid-panel122" aria-label="Arena dos Guardiões">'+header+'<div class="raid-preset122">'+Object.entries(RAID122_PRESETS).filter(([id])=>window.PokemonLacosJohtoSandbox221!==true||((Number(id)>151)===sandboxRegion221(state))).map(([id,c])=>'<button type="button" data-act="raidPick122" data-id="'+id+'" aria-pressed="'+(Number(id)===raidChoice122)+'" style="--raid-accent:'+c.accent+'">'+spr({n:Number(id),shiny:false},.9)+'<b>'+esc(DB[id].name)+'</b><small>'+c.focus+'</small></button>').join('')+'</div><div class="raid-intro122" style="--raid-bg:url(\''+config.art+'\');--raid-accent:'+config.accent+'"><div><span class="eyebrow">DESAFIO SELECIONADO</span><h3>'+config.title+'</h3><p>Três fases · ataque em área · '+config.trait+'.</p><small>O guardião terá '+config.hp.toFixed(1).replace('.',',')+'× os PV normais.</small></div>'+spr({n:raidChoice122,shiny:false},2.7)+'</div>'+raidTrailMap123(null,config)+'<div class="raid-previewteam122"><b>Formação ativa · '+roster.length+'/6</b><div>'+roster.map(p=>'<span>'+spr(p,.9)+'<small>'+esc(DB[p.n].name)+'</small></span>').join('')+'</div></div><div class="raid-buttons123"><button class="primary raid-start122" data-act="raidTrail123" '+(full?'':'disabled')+'>'+ (full?'Simular percurso e raid':'Complete os seis espaços da equipe')+'</button><button class="raid-start122" data-act="raidStart122" '+(full?'':'disabled')+'>Testar somente o chefe</button></div><p class="raid-note122">Treino opcional usando cópias dos Pokémon ativos, com seus níveis, IVs, EVs, equipamentos e golpes. Não consome recursos nem concede Pokémon, XP ou recompensas. A integração às investigações lendárias será feita depois do balanceamento.</p></section>';
 const r=raid122;if(r.trail123&&!r.trail123.done)return raidTrailScene123(r,header);const b=r.boss,pct=Math.round(100*b.hp/r.totalHP),scene='raid-scene122 '+(r.flash?.kind==='pulse'?'pulse122':'');
 return '<section class="card raid-panel122" aria-label="Arena dos Guardiões" style="--raid-accent:'+r.config.accent+'">'+header+(r.trail123?raidTrailMap123(r):'')+
 '<div class="'+scene+'" data-raid-phase123="'+r.phase+'" style="--raid-bg:url(\''+r.config.art+'\')"><div class="raid-boss-hud122"><span>'+esc(r.config.title)+' · Nv. '+b.lv+'</span><h3>'+esc(DB[b.n].name)+'</h3><div class="raid-boss-bar122" role="progressbar" aria-valuemin="0" aria-valuemax="'+r.totalHP+'" aria-valuenow="'+b.hp+'" aria-label="Vida do guardião"><i style="width:'+pct+'%"></i></div><small>'+b.hp+' / '+r.totalHP+' PV · FASE '+r.phase+'/3</small><div class="raid-pips123" aria-label="Fases do guardião">'+[1,2,3].map(i=>'<span class="'+(i===r.phase?'live':i<r.phase?'past':'')+'">'+(i<r.phase?'✓':i)+'</span>').join('')+'</div></div><div class="raid-warning123">'+(!r.result&&((r.round+1)%(r.phase>=2?2:3)===0)?'<b>⚠ Energia acumulando · ataque em área no próximo turno</b>':'<span>'+esc(r.config.trait)+' · fase '+r.phase+'</span>')+'</div><div class="raid-field122"><div class="raid-party122">'+r.party.slice(0,3).map((p,i)=>raidActor122(p,i,r)).join('')+'</div><div class="raid-boss122 '+(!b.hp?'defeated122':'')+'"><div class="raid-aura122"></div>'+spr(b,3.6)+'<span>GUARDIÃO</span></div><div class="raid-party122">'+r.party.slice(3).map((p,i)=>raidActor122(p,i+3,r)).join('')+'</div></div><div class="raid-phasebar122"><span>Turno '+r.round+'/36 · '+raidAlive122(r).length+'/6 de pé</span><b>'+(r.result||esc(r.flash?.message||'Confronto automático'))+'</b></div></div><div class="raid-combatlog122">'+r.logs.slice(-8).map(l=>'<p>'+esc(l)+'</p>').join('')+'</div><button data-act="raidClose122">'+(r.result?'Voltar à seleção':'Encerrar treino')+'</button></section>';
}
const resetRaidBefore123=resetTransient30;
resetTransient30=function(...args){clearTimeout(raidTimer122);raidTimer122=null;raid122=null;return resetRaidBefore123.apply(this,args);};
const RAID_CASES123=Object.freeze({
 144:'Um guarda costeiro relata marcas de gelo em pleno verão. Lia suspeita de um santuário sob a camada congelada, mas a passagem exige atravessar três regiões protegidas.',
 145:'Equipamentos desligaram ao mesmo tempo, e bússolas giram sozinhas. Caio mapeou a origem dos pulsos elétricos; a trilha passa por ruínas que conduzem a descarga.',
 146:'Uma chuva de cinzas traz penas intactas que brilham por dentro. A equipe de pesquisa acredita que a trilha termina num terraço vulcânico nunca catalogado.',
 150:'Registros de pulsos psíquicos apontam além da ilha. O caderno reúne sinais do chamado, mas ainda será preciso transpor as sentinelas do santuário.',
 151:'Uma sequência de pequenos ecos parece responder às palavras da equipe. Carvalho acredita que um Pokémon antigo percorre um jardim oculto, desaparecendo sempre que alguém se aproxima.'
});
const legendRaidBefore123=legendPanel85;
legendPanel85=function(...args){
 const html=legendRaidBefore123.apply(this,args);
 let out=html.replace('<div class="events-grid85">','<div class="raid-invite123"><div><b>Preparação para os Segredos do Vale</b><small>Treine as travessias temáticas e o confronto 6 × 1. A investigação real permanece preservada durante o ensaio.</small></div><button data-act="raidGo123">Treinar as raids</button></div><div class="events-grid85">');
 // Only show each dossier once discovery prerequisites are met; no mandatory spoiler for locked cases.
 out=out.replace(/(<button[^>]*data-act="eventsQuest85" data-id="(\d+)"[^>]*>[\s\S]*?<\/button>)(<\/article>)/g,(all,button,id,end)=>{
  const q=EVENT_QUEST_MAP85.get(Number(id));if(!RAID_CASES123[id]||!eligible85(q))return all;
  return '<div class="raid-dossier123"><small>DOSSIÊ DE CAMPO</small><p>'+esc(RAID_CASES123[id])+'</p><button data-act="raidGo123" data-id="'+id+'">Ensaiar travessia e raid</button></div>'+button+end;
 });
 return out;
};
const prevRaidTraining122=training;
training=function(...args){const h=prevRaidTraining122.apply(this,args);try{return raidPanel122()+h;}catch(err){console.warn('Arena dos Guardiões:',err);return h;}};
const prevRaidAction122=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='raidPick122'){const id=Number(el.dataset.id);if(!raid122&&RAID122_PRESETS[id]){raidChoice122=id;render();return true;}return false;}
 if(a==='raidStart122')return raidStart122(false);
 if(a==='raidTrail123')return raidStart122(true);
 if(a==='raidGo123'){const id=Number(el.dataset.id);if(!raid122&&RAID122_PRESETS[id])raidChoice122=id;else if(raid122&&id&&raid122.id!==id)notify('Termine ou encerre o treino atual antes de selecionar outro guardião.');navigate77('training');return true;}
 if(a==='raidClose122')return raidClose122();
 return prevRaidAction122(el);
};
window.PokemonLacosRaid122={create:raidCreate122,step:raidStep122,snapshot:()=>raid122&&JSON.parse(JSON.stringify(raid122))};
