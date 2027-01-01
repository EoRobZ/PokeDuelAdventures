'use strict';
// Laboratório experimental de duplas: simulação paralela, isolada do save, da aventura e dos timers de batalha.
const DUO_SPREAD98=Object.freeze({'earthquake':'all','surf':'all','rock-slide':'foes','razor-leaf':'foes','swift':'foes','blizzard':'foes','disarming-voice':'foes','dazzling-gleam':'foes','heat-wave':'foes','hyper-voice':'foes','explosion':'all','self-destruct':'all'});
const DUO_PAIRS98=Object.freeze([[74,66,'Rocha e força'],[25,54,'Centelha e correnteza'],[92,63,'Sombras e mente'],[58,43,'Brasas e folhagem'],[81,27,'Metal e terra']]);
let duo98=null,duoTimer98=null,duoPick98=[],duoPickInit98=false,duoPair98=0;
function duoCopy98(p,side,i){const q=JSON.parse(JSON.stringify(p));q.uid='duo98-'+side+'-'+i;q.status=null;q.hp=maxhp(q);q.duoStages98={};q.duoSide98=side;return q;}
function duoRoster98(){return state.team.filter(p=>DB[p.n]);}
function duoSelection98(){const roster=duoRoster98(),uids=roster.map(p=>p.uid);duoPick98=[...new Set(duoPick98.filter(x=>uids.includes(x)))].slice(0,2);if(!duoPickInit98&&uids.length){duoPickInit98=true;for(const uid of uids)if(duoPick98.length<2&&!duoPick98.includes(uid))duoPick98.push(uid);}return duoPick98;}
function duoAlive98(side){return duo98?.[side]?.filter(p=>p.hp>0)||[];}
function duoOther98(side){return side==='ally'?'enemy':'ally';}
function duoName98(p){return typeof monName88==='function'?monName88(p):DB[p.n].name;}
function duoOpts98(a,e){return {attackerStages:a.duoStages98,defenderStages:e.duoStages98,ignoreCampaign:true,ignoreStages:true,weather:'Nublado'};}
function duoSpeed98(p){return statsDamage74(p,'spe')*stageD74(p.duoStages98.spe)*(p.status?.kind==='paralysis'?.5:1);}
function duoTargets98(a,m,primary){const foes=duoAlive98(duoOther98(a.duoSide98)),mode=DUO_SPREAD98[m.id];return mode==='all'?[...foes,...duoAlive98(a.duoSide98).filter(p=>p!==a)]:mode==='foes'?foes:[primary?.hp>0?primary:foes[0]].filter(Boolean);}
function duoLog98(msg){duo98.log.push(msg);if(duo98.log.length>32)duo98.log.shift();}
function duoMoves98(a){
 const foes=duoAlive98(duoOther98(a.duoSide98));if(!foes.length)return null;
 const moves=getMoves(a).filter(m=>!(m.johtoOnly234===true&&(m.charge282===true||m.revenge297===true||m.pain297===true)));let best=null;
 for(const m of moves)for(const e of foes){
  let score=0;
  if(m.category!=='status'){
   const targets=duoTargets98(a,m,e),spread=targets.length>1&&DUO_SPREAD98[m.id]?.length;
   for(const t of targets){
    const p=damagePreview74(a,t,m,duoOpts98(a,t)),d=Math.min(t.hp,p.expected*(spread?.75:1));
    score+=(t.duoSide98===a.duoSide98?-1.7:1)*d;
    if(t.duoSide98!==a.duoSide98&&d>=t.hp*.95)score+=t.hp*.16;
   }
   if(m.recoil>0)score-=Math.min(a.hp,Math.max(1,score*m.recoil))*.35;if(['explosion','self-destruct'].includes(m.id))score-=a.hp*.8;
  }else if(m.drain<0&&a.hp/maxhp(a)<.55){score=Math.min(maxhp(a)-a.hp,-m.drain*maxhp(a))*.82;}
  else if(m.stages){const p=m.stages.target==='foe'?e:a;for(const [k,d] of Object.entries(m.stages))if(k!=='target'&&Math.abs(p.duoStages98[k]||0)<5)score+=Math.abs(d)*maxhp(a)*.035;if(duo98.round>5)score*=.35;}
  else if(m.effect&&!moveStatusBlocked11(m,e)&&duo98.round<5)score=maxhp(e)*.14*(m.accuracy??1);
  if(score>0&&(!best||score>best.score))best={a,m,e,score,priority:movePriority12(m),speed:duoSpeed98(a)};
 }
 return best||{a,m:null,e:foes.slice().sort((x,y)=>x.hp-y.hp)[0],score:1,priority:0,speed:duoSpeed98(a)};
}
function duoApplyStatus98(a,e,m){
 const effect=m.effect==='random'?['burn','freeze','paralysis'][Math.floor(Math.random()*3)]:m.effect;if(effect&&!moveStatusBlocked11({...m,effect},e)&&Math.random()<(m.chance??1)){
  e.status={kind:effect,turns:['sleep','freeze'].includes(effect)?2:effect==='confusion'?3:4};duoLog98(duoName98(e)+' recebeu '+({sleep:'sono',freeze:'congelamento',burn:'queimadura',poison:'veneno',paralysis:'paralisia',confusion:'confusão'}[effect]||'uma condição')+'.');
 }
}
function duoAct98(order){
 const {a,m}=order;if(a.hp<=0)return;
 const foes=duoAlive98(duoOther98(a.duoSide98));if(!foes.length)return;
 const e=order.e.hp>0?order.e:foes[0];
 if(['sleep','freeze'].includes(a.status?.kind)){a.status.turns--;if(a.status.turns>0){duoLog98(duoName98(a)+' não conseguiu agir.');return;}a.status=null;duoLog98(duoName98(a)+' voltou a agir.');}
 if(a.status?.kind==='confusion'){a.status.turns--;if(a.status.turns<=0)a.status=null;else if(Math.random()<1/3){const loss=Math.max(1,Math.floor(maxhp(a)/10));a.hp=Math.max(0,a.hp-loss);duoLog98(duoName98(a)+' se feriu na confusão ('+loss+' PV).');return;}}
 if(a.status?.kind==='paralysis'&&Math.random()<.25){duoLog98(duoName98(a)+' ficou paralisado neste turno.');return;}
 if(m?.johtoOnly234===true&&(m.charge282===true||m.revenge297===true||m.pain297===true)||!m&&getMoves(a).some(x=>x.johtoOnly234===true&&(x.charge282===true||x.multi282===true||x.noFaint282===true||x.reversal290===true||x.octa290===true||x.revenge297===true||x.pain297===true||x.egg297===true))){duoLog98(duoName98(a)+' · sem técnica compatível neste ensaio de duplas.');return;}
 if(!m){const loss=shedinjaRule320(e)?0:Math.max(1,Math.floor(maxhp(e)/20));e.hp=Math.max(0,e.hp-loss);a.hp=Math.max(0,a.hp-Math.max(1,Math.floor(maxhp(a)/25)));duoLog98(duoName98(a)+' usou Esforço de treino ('+loss+' PV).');return;}
 if(m.category==='status'){
  if(Math.random()>moveAccuracyD74(a,e,m,duoOpts98(a,e))){duoLog98(duoName98(a)+' errou '+m.name+'.');return;}
  if(m.drain<0){const v=Math.min(maxhp(a)-a.hp,Math.max(1,Math.round(-m.drain*maxhp(a))));a.hp+=v;duoLog98(duoName98(a)+' recuperou '+v+' PV com '+m.name+'.');return;}
  if(m.stages){const p=m.stages.target==='foe'?e:a;for(const [k,d] of Object.entries(m.stages))if(k!=='target')p.duoStages98[k]=Math.max(-6,Math.min(6,(p.duoStages98[k]||0)+d));duoLog98(duoName98(a)+' usou '+m.name+' e alterou atributos de '+duoName98(p)+'.');return;}
  duoLog98(duoName98(a)+' usou '+m.name+'.');duoApplyStatus98(a,e,m);return;
 }
 const targets=duoTargets98(a,m,e),spread=targets.length>1&&DUO_SPREAD98[m.id]?.length;let dealt=0;
 for(const t of targets){
  if(t.hp<=0)continue;
  const opts=duoOpts98(a,t);
  if(Math.random()>moveAccuracyD74(a,t,m,opts)){duoLog98(duoName98(a)+' errou '+m.name+' em '+duoName98(t)+'.');continue;}
  const exact=window.PokemonLacosMoves282?.multi(m)===true;const n=exact?(mult(m.t,t)>0?window.PokemonLacosMoves282.rollHits(Math.random):0):(Array.isArray(m.hits)?Math.floor(m.hits[0]+Math.random()*(m.hits[1]-m.hits[0]+1)):Math.max(1,m.hits||1));
  let sum=0;for(let i=0;i<n&&t.hp>0;i++){const hit=damageCore74(a,t,m,{...opts,critical:Math.random()<critChance74(a,m,opts),roll:85+Math.floor(Math.random()*16)});const cap=window.PokemonLacosMoves282?.noFaint(m)===true?Math.max(0,t.hp-1):t.hp;const d=Math.min(cap,hit.d>0?Math.max(1,Math.floor(hit.d*(spread?.75:1))):0);t.hp-=d;sum+=d;}
  dealt+=sum;duoLog98(duoName98(a)+' · '+m.name+' → '+duoName98(t)+(sum?' −'+sum+' PV':' · imune')+(t.hp===0?' • derrotado':'')+(t.duoSide98===a.duoSide98?' • aliado atingido':'')+'.');
  if(sum&&t.hp>0){if(m.johtoOnly234===true&&m.octa290===true&&Math.random()<.5){t.duoStages98.acc=Math.max(-6,(t.duoStages98.acc||0)-1);duoLog98(duoName98(t)+' perdeu um estágio de precisão.');}duoApplyStatus98(a,t,m);}
 }
 if(m.drain>0&&dealt)a.hp=Math.min(maxhp(a),a.hp+Math.max(1,Math.floor(dealt*m.drain)));if(m.recoil>0&&dealt&&!['explosion','self-destruct'].includes(m.id)){const d=Math.min(a.hp,Math.max(1,Math.floor(dealt*m.recoil)));a.hp-=d;duoLog98(duoName98(a)+' sofreu '+d+' PV de recuo.');}
 if(['explosion','self-destruct'].includes(m.id))a.hp=0;
}
function duoEnd98(){
 const a=duoAlive98('ally').length,b=duoAlive98('enemy').length;
 if(a&&b&&duo98.round<60)return false;
 duo98.result=a&&!b?'Vitória experimental':b&&!a?'Derrota experimental':'Empate experimental';
 clearTimeout(duoTimer98);duoTimer98=null;duoLog98(duo98.result+'. Nenhuma alteração na campanha ou inventário.');return true;
}
function duoStep98(){
 if(!duo98||duo98.result)return false;
 duo98.round++;const order=[...duoAlive98('ally'),...duoAlive98('enemy')].map(duoMoves98).filter(Boolean).map(x=>({...x,tie:Math.random()})).sort((a,b)=>b.priority-a.priority||b.speed-a.speed||b.tie-a.tie);
 for(const o of order){duoAct98(o);if(!duoAlive98('ally').length||!duoAlive98('enemy').length)break;}
 for(const p of [...duoAlive98('ally'),...duoAlive98('enemy')])if(['burn','poison'].includes(p.status?.kind)){const d=Math.min(p.hp,Math.max(1,Math.floor(maxhp(p)/12)));p.hp-=d;duoLog98(duoName98(p)+' perdeu '+d+' PV pela condição.');}
 duoEnd98();return true;
}
function duoTick98(){
 duoTimer98=null;if(!duo98||duo98.result)return;
 try{duoStep98();if(tab==='training')render();if(!duo98.result)duoTimer98=setTimeout(duoTick98,1250);}catch(err){duo98.result='Sessão interrompida';console.warn('Duplas experimentais:',err);if(tab==='training')render();}
}
function duoStart98(){
 const roster=duoRoster98(),pick=duoSelection98().map(uid=>roster.find(p=>p.uid===uid)).filter(Boolean);if(pick.length!==2)return false;
 clearTimeout(duoTimer98);const [n1,n2,label]=DUO_PAIRS98[duoPair98],lv=Math.max(5,Math.round((pick[0].lv+pick[1].lv)/2));
 duo98={round:0,result:null,label,ally:pick.map((p,i)=>duoCopy98(p,'ally',i)),enemy:[n1,n2].map((n,i)=>duoCopy98(make(n,lv),'enemy',i)),log:['Simulação iniciada. A campanha real continua em paralelo.']};
 duoTimer98=setTimeout(duoTick98,900);render();return true;
}
function duoClose98(){clearTimeout(duoTimer98);duoTimer98=null;duo98=null;render();}
function duoActor98(p){return '<article class="duo-actor98 '+(p.hp<=0?'fainted98':'')+'"><div class="duo-sprite98">'+spr(p,1.8)+'</div><b>'+esc(duoName98(p))+'</b><small>Nv. '+p.lv+' · '+p.hp+'/'+maxhp(p)+' PV</small><div class="duo-hp98"><i style="width:'+Math.round(p.hp/maxhp(p)*100)+'%"></i></div></article>';}
function duoPanel98(){
 const roster=duoRoster98(),pick=duoSelection98();
 return '<section class="duo-panel98 card"><div class="duo-header98"><div>'+icon65('duel',44)+'<div><span class="eyebrow">LABORATÓRIO TÁTICO · MODO EXPERIMENTAL</span><h2>Arena de Duplas</h2><p>2 × 2 automático. Treino independente, sem perder PV, moedas, itens ou progresso real.</p></div></div><span class="duo-tag98">SIMULAÇÃO</span></div>'+
 (duo98?'<div class="duo-scene98"><div class="duo-faction98"><header>SEU TIME</header>'+duo98.ally.map(duoActor98).join('')+'</div><div class="duo-vs98"><b>VS</b><small>Turno '+duo98.round+'</small></div><div class="duo-faction98 rival98"><header>'+esc(duo98.label)+'</header>'+duo98.enemy.map(duoActor98).join('')+'</div></div><div class="duo-log98"><b>'+(duo98.result||'Duelo automático em curso')+'</b>'+duo98.log.slice(-6).map(l=>'<p>'+esc(l)+'</p>').join('')+'</div><button data-act="duoClose98">'+(duo98.result?'Preparar nova dupla':'Encerrar simulação')+'</button>':
 '<div class="duo-config98"><div><h3>Escolha dois Pokémon da equipe</h3><small>Clique para selecionar ou remover. Se já escolheu dois, o novo substitui o primeiro.</small><div class="duo-select98">'+roster.map(p=>'<button type="button" data-act="duoPick98" data-uid="'+esc(p.uid)+'" aria-pressed="'+pick.includes(p.uid)+'">'+spr(p,.9)+'<b>'+esc(duoName98(p))+'</b><small>Nv. '+p.lv+'</small></button>').join('')+'</div></div><div><h3>Adversários de treino</h3><div class="duo-opps98">'+DUO_PAIRS98.map(([a,b,l],i)=>'<button data-act="duoPreset98" data-n="'+i+'" aria-pressed="'+(i===duoPair98)+'">'+icon65('duel',18)+' '+esc(l)+'</button>').join('')+'</div></div></div><button class="primary" data-act="duoStart98" '+(pick.length===2?'':'disabled')+'>'+(pick.length===2?'Iniciar simulação 2 × 2':'É necessário ter dois Pokémon na equipe')+'</button>')+
 '<p class="duo-foot98">Protótipo jogável de duplas: usa atributos, golpes equipados, prioridade, velocidade, precisão, dano, vantagens e alguns efeitos; golpes em área podem acertar um aliado. Sem XP, captura, itens, recompensas ou integração à expedição nesta fase.</p></section>';
}
const trainingBeforeDuo98=training;
training=function(){const h=trainingBeforeDuo98();try{return h+duoPanel98();}catch(error){console.warn("Arena de Duplas: visual indisponível",error?.message);return h;}};
const actionBeforeDuo98=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='duoPick98'){if(duo98)return;const uid=el.dataset.uid;if(!duoRoster98().some(p=>p.uid===uid))return;duoSelection98();if(duoPick98.includes(uid))duoPick98=duoPick98.filter(x=>x!==uid);else{if(duoPick98.length>=2)duoPick98.shift();duoPick98.push(uid);}render();return;}
 if(a==='duoPreset98'){const i=Number(el.dataset.n);if(Number.isInteger(i)&&DUO_PAIRS98[i]){duoPair98=i;render();}return;}
 if(a==='duoStart98')return duoStart98();
 if(a==='duoClose98')return duoClose98();
 return actionBeforeDuo98(el);
};
window.PokemonLacosDuplas98={snapshot:()=>duo98&&JSON.parse(JSON.stringify(duo98)),step:duoStep98};
