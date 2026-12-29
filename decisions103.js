'use strict';
// Observatory of actual actions; bounded runtime-only records. No change to AI rules, damage, or inventory.
const decisions103={rows:[],battle:null,seq:0};
function decisionsAdd103(b,event){
 if(!b||!event)return;
 if(decisions103.battle!==b){decisions103.battle=b;decisions103.rows=[];}
 decisions103.rows.push({...event,turn:Number(b.turn)||0,seq:++decisions103.seq});
 if(decisions103.rows.length>16)decisions103.rows.shift();
}
function decisionsName103(p){return DB[p?.n]?((typeof monName88==='function'?monName88(p):DB[p.n].name)||DB[p.n].name):'Pokémon';}
function decisionsSide103(p,b){return p===b.enemy?'enemy':'ally';}
function decisionsFactor103(x){return x===0?'Imunidade':x>1?'Vantagem de tipo '+String(x).replace('.',',')+'×':x<1?'Resistência '+String(x).replace('.',',')+'×':'Tipo neutro';}
const decisionsHit103=hit;
hit=function(a,e,t,power,name,m,...rest){
 const b=state.battle,before=Number(e?.hp)||0,hpBefore=Number(a?.hp)||0,oldStatus=e?.status?.kind;let preview=null,side=null;
 if(b&&a&&e&&m&&DB[a.n]&&DB[e.n]){
  try{side=decisionsSide103(a,b);preview=damagePreview74(a,e,m,{captureGuard:side==='ally'});}catch(_){}
 }
 const out=decisionsHit103(a,e,t,power,name,m,...rest);
 if(b&&side&&preview&&out){
  try{
   const tactical=m.category==='status',actual=Math.max(0,before-(Number(e.hp)||0)),healed=Math.max(0,(Number(a.hp)||0)-hpBefore);
   const factors=[tactical?'Movimento tático':decisionsFactor103(preview.multiplier)];
   if(!tactical&&DB[a.n].code.includes(m.t))factors.push('STAB');
   if(preview.protectedTarget)factors.push('Proteção de captura');
   if(out.critical)factors.push('Crítico');
   if(e.status?.kind&&e.status.kind!==oldStatus)factors.push('Status aplicado');
   if(healed)factors.push('Recuperou '+healed+' PV');
   decisionsAdd103(b,{side,kind:'move',actor:decisionsName103(a),target:decisionsName103(e),name:String(name||m.name||'Golpe'),icon:'type-'+m.t,detail:factors.join(' · '),actual,range:tactical?'':Math.round(preview.effectiveMin)+'–'+Math.round(preview.effectiveMax)+' PV previstos',acc:Math.round(preview.accuracy*100)});
  }catch(_){}
 }
 return out;
};
const decisionsPerform103=performActor12;
performActor12=function(side,b,...args){
 const actor=side==='ally'?current():b?.enemy,target=side==='ally'?b?.enemy:current(),beforeSeq=decisions103.seq,moves=state.profile?.metrics?.movesUsed||0;
 const result=decisionsPerform103(side,b,...args);
 try{
  if(!b||!actor||!target)return result;
  const f=itemVisual95[side];
  if(result?.item&&f?.b===b&&f.uid===actor.uid)decisionsAdd103(b,{side,kind:'item',actor:decisionsName103(actor),target:'',name:ITEMS[result.item]?.name||'Suprimento',icon:result.item,detail:f.reason+' · '+f.detail+' · '+f.remaining+' restantes'});
  else if(decisions103.seq===beforeSeq&&result?.skipped)decisionsAdd103(b,{side,kind:'skip',actor:decisionsName103(actor),target:'',name:'Ação impedida',icon:'medicine',detail:'A condição de status impediu o movimento neste turno.'});
  else if(decisions103.seq===beforeSeq&&(state.profile?.metrics?.movesUsed||0)>moves){
   const id=side==='ally'?b.lastAllyMove:b.lastEnemyMove,move=MOVE_DB_12[id];
   if(move)decisionsAdd103(b,{side,kind:'miss',actor:decisionsName103(actor),target:decisionsName103(target),name:move.name,icon:'type-'+move.t,detail:'O golpe errou; a precisão não é garantia.'});
  }
 }catch(_){}
 return result;
};
const decisionsLead103=aiLead75;aiLead75=function(b){
 const p=current(),out=decisionsLead103(b),next=current();
 if(b&&p&&next&&p.uid!==next.uid)decisionsAdd103(b,{side:'ally',kind:'switch',actor:decisionsName103(p),target:decisionsName103(next),name:'Líder selecionado',icon:'team',detail:'A IA comparou cobertura ofensiva, risco e PV para escolher a linha de frente.'});
 return out;
};
const decisionsSwitch103=tacticalSwitch11;tacticalSwitch11=function(p,e){
 const b=state.battle,next=decisionsSwitch103(p,e);
 if(b&&p&&next&&next.uid!==p.uid)decisionsAdd103(b,{side:'ally',kind:'switch',actor:decisionsName103(p),target:decisionsName103(next),name:'Substituição tática',icon:'team',detail:'A IA encontrou uma alternativa mais favorável em dano esperado e sobrevivência.'});
 return next;
};
const decisionsEnemySwitch103=aiEnemySwitch75;aiEnemySwitch75=function(b,i){
 const old=b?.enemy,result=decisionsEnemySwitch103(b,i);
 if(result&&old&&b?.enemy)decisionsAdd103(b,{side:'enemy',kind:'switch',actor:decisionsName103(old),target:decisionsName103(b.enemy),name:'Troca adversária',icon:'duel',detail:'O treinador adversário comparou os reservas disponíveis.'});
 return result;
};
function decisionsRow103(r){
 return '<article class="decision-row103 '+(r.side==='ally'?'ally':'enemy')+'"><div>'+icon65(r.icon,30)+'</div><div><small>Turno '+r.turn+' · '+(r.side==='ally'?'Sua equipe':'Adversário')+'</small><b>'+esc(r.actor)+' · '+esc(r.name)+'</b><span>'+esc(r.detail)+'</span>'+(r.target?'<small>Alvo / próximo: '+esc(r.target)+'</small>':'')+'</div>'+(r.kind==='move'?'<div class="decision-result103"><b>'+r.actual+' PV</b><small>'+esc(r.range||'Tático')+'</small><small>'+r.acc+'% precisão</small></div>':'')+'</article>';
}
function decisionsPanel103(){
 const rows=decisions103.rows.slice().reverse();
 return '<section class="decisions-modal103"><header><div><span class="eyebrow">OBSERVATÓRIO TÁTICO · EM TEMPO REAL</span><h2>Decisões da IA</h2><p>Últimas ações registradas no combate, com fatores reais do confronto. A IA continua lutando enquanto você consulta.</p></div><button class="mini" data-act="cancel">Fechar</button></header><div class="decisions-list103">'+(rows.length?rows.map(decisionsRow103).join(''):'<p>Nenhuma ação registrada desde que o jogo foi aberto. Acompanhe os próximos combates.</p>')+'</div><p class="muted small">Os intervalos de PV são estimativas sem crítico, calculadas antes da ação e limitadas à vida restante. A decisão também considera risco, velocidade e efeitos; estes rótulos não substituem a avaliação completa da IA. O observatório não altera o combate nem precisa salvar dados adicionais.</p><div class="controls"><button class="mini" data-act="decisionsOpen103">Atualizar observatório</button><button data-act="snapshot76" class="mini">Análise de golpes</button><button class="primary" data-act="cancel">Fechar</button></div></section>';
}
const decisionsAdventure103=adventure;adventure=function(){const h=decisionsAdventure103(),latest=decisions103.rows.at(-1),label=latest?esc(latest.actor+' · '+latest.name):'Acompanhe os próximos movimentos';const panel='<section class="decisions-entry103"><div>'+icon65('compare',31)+'<div><span class="eyebrow">OBSERVATÓRIO TÁTICO</span><b>'+label+'</b><small>Entenda os fatores considerados no confronto.</small></div></div><button class="mini primary" data-act="decisionsOpen103">Decisões da IA</button></section>';return h+panel;};
const decisionsAction103=action;action=function(el){if(el?.dataset?.act==='decisionsOpen103'){showModal(decisionsPanel103());return;}return decisionsAction103(el);};
window.PokemonLacosDecisions103={latest:()=>JSON.parse(JSON.stringify(decisions103.rows))};
