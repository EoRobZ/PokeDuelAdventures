'use strict';
// Local currency statement: record actual net changes between save checkpoints; never alter balance.
const LEDGER_CATEGORIES103=['Jornada e eventos','Mercado manual','Reposição automática','Ateliê','Treinamento','Creche','Creche automática','Recompensas','Vendas','Combate','Projetos do Vale','Minigames'];
const LEDGER_LIMIT103=120;
let ledgerContext103='Jornada e eventos',ledgerObject103=null,ledgerOpen103=false;
function ledgerState103(s=state){
 let d=s.ledger103;
 if(!d||d.version!==1||!Array.isArray(d.rows))d=s.ledger103={version:1,started:Date.now(),lastBalance:Number(s.money)||0,rows:[]};
 if(!Number.isFinite(d.started))d.started=Date.now();
 if(!Number.isFinite(d.lastBalance))d.lastBalance=Number(s.money)||0;
 return d;
}
function normalizeLedger103(s){
 const d=ledgerState103(s);d.rows=d.rows.filter(x=>x&&Number.isFinite(x.at)&&Number.isFinite(x.delta)&&Math.abs(x.delta)>0&&Math.abs(x.delta)<=1e12&&Number.isFinite(x.balance)&&x.balance>=0&&LEDGER_CATEGORIES103.includes(x.category)).slice(-LEDGER_LIMIT103).map(x=>({at:x.at,delta:x.delta,balance:x.balance,category:x.category}));
 // Import/reload establishes the saved balance as baseline, not a fictitious income/expense.
 d.lastBalance=Number(s.money)||0;return s;
}
const ledgerBlank103=blank;blank=function(){return normalizeLedger103(ledgerBlank103());};
const ledgerNorm103=normalize;normalize=function(s){return normalizeLedger103(ledgerNorm103(s));};
normalizeLedger103(state);ledgerObject103=state;
function observeLedger103(){
 if(!state?.team?.length||SAVE99.blocked||!Number.isFinite(state.money)||state.money<0)return false;
 if(state!==ledgerObject103){normalizeLedger103(state);ledgerObject103=state;return false;}
 const d=ledgerState103(),delta=state.money-d.lastBalance;
 if(!delta)return false;
 if(!Number.isFinite(delta)||Math.abs(delta)>1e12){d.lastBalance=state.money;return false;}
 d.rows.push({at:Date.now(),delta,balance:state.money,category:LEDGER_CATEGORIES103.includes(ledgerContext103)?ledgerContext103:'Jornada e eventos'});
 if(d.rows.length>LEDGER_LIMIT103)d.rows.shift();
 d.lastBalance=state.money;return true;
}
const ledgerSave103=save;save=function(...args){
 if(!(busy&&battleActionTimer12!=null))observeLedger103();
 return ledgerSave103(...args);
};
function ledgerWith103(category,fn){
 const before=ledgerContext103;ledgerContext103=category;
 try{return fn();}finally{ledgerContext103=before;}
}
const ledgerRestock103=restockItems24;restockItems24=function(...args){return ledgerWith103('Reposição automática',()=>ledgerRestock103(...args));};
const ledgerCare103=autoCare93;autoCare93=function(...args){return ledgerWith103('Creche automática',()=>ledgerCare103(...args));};
const ledgerEnd103=endBattle;endBattle=function(...args){return ledgerWith103('Combate',()=>ledgerEnd103(...args));};
const ledgerAction103=action;action=function(el){
 const a=el?.dataset?.act;
 if(a==='ledgerToggle103'){ledgerOpen103=!ledgerOpen103;render();return;}
 if(a==='ledgerReserve103'){
  const value=Number(el.dataset.n);
  if(!Number.isInteger(value)||value<0||value>1000000)return;
  state.captureRules16.restockReserve=value;save();render();schedule();
  notify('Reserva de compras automáticas: ₽ '+fmt(value)+'.');return;
 }
 if(a==='ledgerExport103'){const d=ledgerState103();downloadRaw99(JSON.stringify({started:d.started,rows:d.rows},null,2),'Pokemon_Lacos_Extrato_Local.json');return;}
 const category=a==='buy'?'Mercado manual':a==='styleBuy96'?'Ateliê':/^(startIV81|train37|train)$/.test(a||'')?'Treinamento':/^nursery(Feed|Unlock)/.test(a||'')?'Creche':/^(claimAll94|claim80|claimQuest|mission37|dailyBonus37|weeklyClaim100|researchClaim)/.test(a||'')?'Recompensas':/^sell/.test(a||'')?'Vendas':null;
 return category?ledgerWith103(category,()=>ledgerAction103(el)):ledgerAction103(el);
};
function ledgerReservePanel103(){
 const reserve=Math.max(0,Number(state.captureRules16?.restockReserve)||0);
 return '<div class="ledger-reserve103"><div><b>Meta de economia</b><small>Reserva atual: ₽ '+fmt(reserve)+'. Protege o saldo somente da reposição e do cuidado automático; compras manuais continuam disponíveis.</small></div><div class="controls">'+[1000,35000,150000,500000].map(n=>'<button class="mini '+(reserve===n?'primary':'')+'" data-act="ledgerReserve103" data-n="'+n+'" aria-pressed="'+(reserve===n)+'">₽ '+fmt(n)+'</button>').join('')+'</div><small>Se o saldo estiver abaixo da meta, a reposição pode aguardar. Altere em Configurações quando desejar.</small></div>';
}
function ledgerPanel103(){
 const d=ledgerState103(),rows=d.rows,positive=rows.reduce((n,x)=>n+Math.max(0,x.delta),0),negative=rows.reduce((n,x)=>n+Math.max(0,-x.delta),0),net=positive-negative;
 return '<section class="ledger103"><header><div>'+icon65('coins',32)+'<div><span class="eyebrow">CONTABILIDADE DA JORNADA · LOCAL</span><h2>Extrato de moedas</h2><small>Últimos '+rows.length+' movimentos líquidos registrados (até '+LEDGER_LIMIT103+'). Não inventa gastos anteriores.</small></div></div><button class="mini" data-act="ledgerToggle103" aria-expanded="'+ledgerOpen103+'">'+(ledgerOpen103?'Recolher':'Ver extrato')+'</button></header><div class="ledger-stats103"><article><small>Entradas registradas</small><b class="positive">+₽ '+fmt(positive)+'</b></article><article><small>Saídas registradas</small><b class="negative">−₽ '+fmt(negative)+'</b></article><article><small>Variação líquida</small><b class="'+(net<0?'negative':'positive')+'">'+(net<0?'−':'+')+'₽ '+fmt(Math.abs(net))+'</b></article></div>'+ledgerReservePanel103()+(ledgerOpen103?'<div class="ledger-list103">'+(rows.length?rows.slice(-12).reverse().map(x=>'<article><div><b>'+esc(x.category)+'</b><small>'+new Date(x.at).toLocaleString('pt-BR')+'</small></div><strong class="'+(x.delta<0?'negative':'positive')+'">'+(x.delta<0?'−':'+')+'₽ '+fmt(Math.abs(x.delta))+'</strong><small>Saldo ₽ '+fmt(x.balance)+'</small></article>').join(''):'<p>Nenhum movimento registrado ainda.</p>')+'</div><p class="muted small">Registra a diferença entre checkpoints válidos; uma compra e uma recompensa na mesma gravação podem aparecer juntas. Importações e mudanças de arquivo não contam como renda.</p><button class="mini" data-act="ledgerExport103" '+(!rows.length?'disabled':'')+'>Baixar extrato JSON</button>':'')+'</section>';
}
const ledgerEconomy103=economyPanel103;economyPanel103=function(){return ledgerEconomy103()+ledgerPanel103();};
window.PokemonLacosLedger103={snapshot:()=>JSON.parse(JSON.stringify(ledgerState103()))};
