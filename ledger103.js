'use strict';
// Local currency statement: record actual net changes between save checkpoints; never alter balance.
const LEDGER_CATEGORIES103=['Jornada e eventos','Mercado manual','Reposição automática','Ateliê','Treinamento','Creche','Creche automática','Recompensas','Vendas','Combate','Projetos do Vale','Minigames'];
const LEDGER_LIMIT103=120;
let ledgerContext103='Jornada e eventos',ledgerSource173='',ledgerDetail173='',ledgerObject103=null,ledgerOpen103=false,healDismiss178=null;
const LEDGER_SOURCES173=['capture','healing'];
function ledgerExtra173(source,detail){return LEDGER_SOURCES173.includes(source)?{source,detail:typeof detail==='string'?detail.slice(0,240):''}:{};}
function ledgerLabel173(row){return row.category==='Reposição automática'&&row.source==='capture'?'Reposição de captura':row.category==='Reposição automática'&&row.source==='healing'?'Reposição de cura':row.category;}
function ledgerSpend173(rows){const out={capture:0,healing:0,care:0,unknown:0};for(const row of rows){if(row.delta>=0)continue;if(row.category==='Creche automática')out.care-=row.delta;else if(row.category==='Reposição automática')out[LEDGER_SOURCES173.includes(row.source)?row.source:'unknown']-=row.delta;}return out;}
function ledgerState103(s=state){
 let d=s.ledger103;
 if(!d||d.version!==1||!Array.isArray(d.rows))d=s.ledger103={version:1,started:Date.now(),lastBalance:Number(s.money)||0,rows:[]};
 if(!Number.isFinite(d.started))d.started=Date.now();
 if(!Number.isFinite(d.lastBalance))d.lastBalance=Number(s.money)||0;
 return d;
}
function normalizeLedger103(s){
 const d=ledgerState103(s);d.rows=d.rows.filter(x=>x&&Number.isFinite(x.at)&&Number.isFinite(x.delta)&&Math.abs(x.delta)>0&&Math.abs(x.delta)<=1e12&&Number.isFinite(x.balance)&&x.balance>=0&&LEDGER_CATEGORIES103.includes(x.category)).slice(-LEDGER_LIMIT103).map(x=>({at:x.at,delta:x.delta,balance:x.balance,category:x.category,...(x.category==='Reposição automática'?ledgerExtra173(x.source,x.detail):{})}));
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
 d.rows.push({at:Date.now(),delta,balance:state.money,category:LEDGER_CATEGORIES103.includes(ledgerContext103)?ledgerContext103:'Jornada e eventos',...(ledgerContext103==='Reposição automática'&&delta<0?ledgerExtra173(ledgerSource173,ledgerDetail173):{})});
 if(d.rows.length>LEDGER_LIMIT103)d.rows.shift();
 d.lastBalance=state.money;return true;
}
const ledgerSave103=save;save=function(...args){
 if(!(busy&&battleActionTimer12!=null))observeLedger103();
 return ledgerSave103(...args);
};
function ledgerWith103(category,fn,source='',detail=''){
 const before=ledgerContext103,oldSource=ledgerSource173,oldDetail=ledgerDetail173;ledgerContext103=category;ledgerSource173=source;ledgerDetail173=detail;
 try{return fn();}finally{ledgerContext103=before;ledgerSource173=oldSource;ledgerDetail173=oldDetail;}
}
// Before an automatic debit, separate any preceding unsettled income from the purchase.
function ledgerBeforeAutoDebit173(){if(!(busy&&battleActionTimer12!=null))observeLedger103();}
function ledgerAutoSpendHTML173(rows){const d=ledgerSpend173(rows);return '<div class="ledger-spend173"><b>Para onde foi o dinheiro?</b><div><span>Bolas automáticas <strong>₽ '+fmt(d.capture)+'</strong></span><span>Cura automática <strong>₽ '+fmt(d.healing)+'</strong></span><span>Creche automática <strong>₽ '+fmt(d.care)+'</strong></span></div>'+(d.unknown?'<small>Reposições antigas não discriminadas: ₽ '+fmt(d.unknown)+'. Não é possível separar retroativamente esses gastos.</small>':'')+'<small>Valores dos movimentos recentes já registrados; não são tarifas futuras.</small></div>';}
const ledgerCare103=autoCare93;autoCare93=function(...args){return ledgerWith103('Creche automática',()=>ledgerCare103(...args));};
const ledgerEnd103=endBattle;endBattle=function(...args){return ledgerWith103('Combate',()=>ledgerEnd103(...args));};
const ledgerAction103=action;action=function(el){
 const a=el?.dataset?.act;
 // The initial state is created at game.js boot before later blank wrappers.
 // Apply starter profile only to untouched, never-saved first selection.
 if(publicKanto335(state)&&a==='starter'&&START.includes(Number(el.dataset.n))&&!state.team.length&&!state.box.length&&!state.battle&&!SAVE99.blocked&&!readRaw99(KEY)&&state.campaign.badges===0&&state.campaign.league===0){
  const r=state.captureRules16||normalizeCaptureRules16();
  const defaults=normalizeCaptureRules16();
  const keys=['restockReserve','restockBallTrigger','restockBallTarget','restockGreatTrigger','restockGreatTarget'];
  if(keys.every(k=>r[k]===defaults[k])&&r.autoRestock===defaults.autoRestock)state.captureRules16=gentleCaptureProfile268(r);
 }

 if(a==='healPurchaseStop178'){
  if(!state.aiItems95?.autoRestock)return;
  return ledgerAction103({dataset:{act:'aiHealRestock105'}});
 }
 if(a==='healWarningDismiss178'){
  healDismiss178={owner:state,until:Date.now()+30*60*1000};render();return;
 }
 if(a==='ledgerToggle103'){ledgerOpen103=!ledgerOpen103;render();return;}
 if(a==='ledgerGentle268'){
  if(!publicKanto335(state))return false;
  if(busy||SAVE99.blocked||state.battle||!state.team?.length){notify('Aguarde o próximo ponto seguro para ajustar a reposição.');return;}
  const old=state.captureRules16, next=gentleCaptureProfile268(old);
  const keys=['restockReserve','restockBallTrigger','restockBallTarget','restockGreatTrigger','restockGreatTarget'];
  if(keys.every(k=>old[k]===next[k])){notify('A reposição leve já está configurada.');return;}
  state.captureRules16=next;
  save();
  const saved=parseSave99(readRaw99(KEY));
  if(!saved||!keys.every(k=>saved.captureRules16?.[k]===next[k])){
   state.captureRules16=old;notify('Não foi possível confirmar o salvamento. Configuração anterior preservada.');render();return;
  }
  notify('Reposição leve aplicada. Seus filtros de captura continuam iguais.');render();schedule();return;
 }
 if(a==='ledgerEco173'){
  if(busy){notify('Aguarde a próxima ação antes de alterar os suprimentos.');return;}
  applyEco173();save();render();schedule();notify('Modo econômico aplicado. Revise seus alvos em Configurações quando desejar.');return;
 }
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
function ecoPlan173(s=state){
 const r=s.captureRules16,c=s.aiItems95;
 const ball=Math.min(r.restockBallTarget,6),great=Math.min(r.restockGreatTarget,2),ultra=Math.min(r.restockUltraTarget,2);
 return {reserve:Math.max(r.restockReserve,1000),ball,great,ultra,ballTrigger:Math.min(r.restockBallTrigger,1,Math.max(0,ball-1)),greatTrigger:0,ultraTrigger:0,maxHeal:Math.min(c.maxPerFight,1)};
}
function applyEco173(){
 const p=ecoPlan173(),r=state.captureRules16,c=state.aiItems95;
 r.restockReserve=p.reserve;r.restockBallTarget=p.ball;r.restockBallTrigger=p.ballTrigger;r.restockGreatTarget=p.great;r.restockGreatTrigger=p.greatTrigger;r.restockUltraTarget=p.ultra;r.restockUltraTrigger=p.ultraTrigger;
 c.maxPerFight=p.maxHeal;c.restockTarget=1;c.autoRestock=false;
}
function gentleCaptureNotice268(){
 if(!publicKanto335(state))return "";
 const r=state.captureRules16;
 if(!r?.autoRestock||Number(state.campaign?.badges)>=2)return '';
 const next=gentleCaptureProfile268(r);
 if(['restockReserve','restockBallTrigger','restockBallTarget','restockGreatTrigger','restockGreatTarget'].every(k=>r[k]===next[k]))return '';
 return '<div class="ledger-eco173"><b>Reposição leve para iniciantes</b><small>Limita a reposição a '+next.restockBallTarget+' Poké / '+next.restockGreatTarget+' Great, reserva ₽ '+fmt(next.restockReserve)+'. Filtros e ajustes de cura/creche preservados. A reserva compartilhada pode alterar quando as compras automáticas acontecem.</small><button class="mini" data-act="ledgerGentle268">Usar reposição leve</button></div>';
}
function ledgerReservePanel103(){
 const reserve=Math.max(0,Number(state.captureRules16?.restockReserve)||0),eco=ecoPlan173();
 return '<div class="ledger-reserve103"><div><b>Meta de economia</b><small>Reserva atual: ₽ '+fmt(reserve)+'. Protege o saldo somente da reposição e do cuidado automático; compras manuais continuam disponíveis.</small></div><div class="controls">'+[1000,35000,150000,500000].map(n=>'<button class="mini '+(reserve===n?'primary':'')+'" data-act="ledgerReserve103" data-n="'+n+'" aria-pressed="'+(reserve===n)+'">₽ '+fmt(n)+'</button>').join('')+'</div><small>Se o saldo estiver abaixo da meta, a reposição pode aguardar. Altere em Configurações quando desejar.</small><div class="ledger-eco173"><b>Modo econômico (opcional)</b><small>Reserva de ₽ '+fmt(eco.reserve)+'; reposição de bolas até '+eco.ball+' Poké / '+eco.great+' Great / '+eco.ultra+' Ultra (quando restarem '+eco.ballTrigger+' Poké, ou nenhuma Great/Ultra). Usa até '+eco.maxHeal+' item de cura por combate; compra automática de cura desligada. Capturas prioritárias e regras de captura não mudam.</small><button class="mini" data-act="ledgerEco173">Aplicar modo econômico</button><small>Não é automático. Se faltar estoque e saldo acima da reserva, uma captura prioritária pode aguardar; use o Centro Pokémon gratuitamente. Alterável em Configurações.</small></div>'+gentleCaptureNotice268()+'</div>';
}
function healingSpendAlert178(){
 if(!state.team?.length||!state.aiItems95?.enabled||!state.aiItems95.autoRestock)return 0;
 const amount=ledgerSpend173(state.ledger103?.rows||[]).healing;
 // Do not infer spending from legacy unidentified rows. Show only when
 // purchases materially depleted a low wallet; clear on recovery/disable.
 return amount>=1000&&state.money<=Math.max(3000,amount/2)?amount:0;
}
function healingSpendNotice178(){
 const amount=healingSpendAlert178();
 if(!amount||healDismiss178?.owner===state&&Date.now()<healDismiss178.until)return '';
 return '<aside class="heal-notice178"><div><b>Ouro usado em cura automática: ₽ '+fmt(amount)+'</b><small>Nos movimentos recentes. Você pode parar estas compras; a IA continua usando os itens do estoque e o Centro Pokémon é gratuito.</small></div><div><button class="mini" data-act="healPurchaseStop178">Parar compras automáticas de cura</button><button class="mini" data-act="healWarningDismiss178" aria-label="Dispensar aviso por 30 minutos">Agora não</button></div></aside>';
}
function healingEconomy178(){
 const c=state.aiItems95||{},amount=ledgerSpend173(state.ledger103?.rows||[]).healing;
 return '<div class="heal-economy178"><b>Compras automáticas de cura: '+(c.autoRestock?'ativadas':'desativadas')+'</b><small>'+ (amount?'Gasto de cura automática nos movimentos recentes: ₽ '+fmt(amount)+'. ':'')+'A IA usa os itens que você já possui; a recuperação no Centro Pokémon é gratuita. As compras de Pokébolas têm controle separado.</small><button class="mini" data-act="'+(c.autoRestock?'healPurchaseStop178':'aiHealRestock105')+'">'+(c.autoRestock?'Parar compras automáticas de cura':'Ativar compras automáticas de cura')+'</button></div>';
}
const healNoticeAdventure178=adventure;
adventure=function(...args){
 const h=healNoticeAdventure178(...args),hint=healingSpendNotice178();
 if(!hint)return h;
 const at=h.indexOf('<section class="card journey-dock33"');
 return at>=0?h.slice(0,at)+hint+h.slice(at):hint+h;
};
function ledgerPanel103(){
 const d=ledgerState103(),rows=d.rows,positive=rows.reduce((n,x)=>n+Math.max(0,x.delta),0),negative=rows.reduce((n,x)=>n+Math.max(0,-x.delta),0),net=positive-negative;
 return '<section class="ledger103"><header><div>'+icon65('coins',32)+'<div><span class="eyebrow">CONTABILIDADE DA JORNADA · LOCAL</span><h2>Extrato de moedas</h2><small>Últimos '+rows.length+' movimentos líquidos registrados (até '+LEDGER_LIMIT103+'). Não inventa gastos anteriores.</small></div></div><button class="mini" data-act="ledgerToggle103" aria-expanded="'+ledgerOpen103+'">'+(ledgerOpen103?'Recolher':'Ver extrato')+'</button></header><div class="ledger-stats103"><article><small>Entradas registradas</small><b class="positive">+₽ '+fmt(positive)+'</b></article><article><small>Saídas registradas</small><b class="negative">−₽ '+fmt(negative)+'</b></article><article><small>Variação líquida</small><b class="'+(net<0?'negative':'positive')+'">'+(net<0?'−':'+')+'₽ '+fmt(Math.abs(net))+'</b></article></div>'+healingEconomy178()+ledgerReservePanel103()+(ledgerOpen103?ledgerAutoSpendHTML173(rows)+'<div class="ledger-list103">'+(rows.length?rows.slice(-12).reverse().map(x=>'<article><div><b>'+esc(ledgerLabel173(x))+'</b>'+(x.detail?'<small>'+esc(x.detail)+'</small>':'')+'<small>'+new Date(x.at).toLocaleString('pt-BR')+'</small></div><strong class="'+(x.delta<0?'negative':'positive')+'">'+(x.delta<0?'−':'+')+'₽ '+fmt(Math.abs(x.delta))+'</strong><small>Saldo ₽ '+fmt(x.balance)+'</small></article>').join(''):'<p>Nenhum movimento registrado ainda.</p>')+'</div><p class="muted small">Registra a diferença entre checkpoints válidos; uma compra e uma recompensa na mesma gravação podem aparecer juntas. Importações e mudanças de arquivo não contam como renda.</p><button class="mini" data-act="ledgerExport103" '+(!rows.length?'disabled':'')+'>Baixar extrato JSON</button>':'')+'</section>';
}
const ledgerEconomy103=economyPanel103;economyPanel103=function(){return ledgerEconomy103()+ledgerPanel103();};
window.PokemonLacosLedger103={snapshot:()=>JSON.parse(JSON.stringify(ledgerState103()))};
