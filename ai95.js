/* Pokémon Laços 0.95 — strategic items. Adds no combat scheduler or PP.
   Item use replaces exactly one existing action. Trainers use their own finite allowance. */
'use strict';
const HEAL_KEYS105=Object.keys(HEALING_POTIONS105);
const AI_ITEM_KEYS95=[...HEAL_KEYS105,...Object.keys(STATUS_MEDICINES_10)];
for(const key of HEAL_KEYS105)ITEMS65.add(key);
const AI_ITEM_DEFAULT95=Object.freeze({enabled:true,potions:true,medicines:true,maxPerFight:2,potionReserve:0,medicineReserve:0,threshold:45,autoRestock:false,restockTarget:2,earlyStrong:false});
function intItem95(v,lo,hi,def){const n=Number(v);return Number.isInteger(n)?Math.max(lo,Math.min(hi,n)):def;}
function ensureAiItems95(s){
 const p=s.aiItems95||{};return s.aiItems95={enabled:p.enabled!==false,potions:p.potions!==false,medicines:p.medicines!==false,maxPerFight:intItem95(p.maxPerFight,1,5,2),potionReserve:intItem95(p.potionReserve,0,20,0),medicineReserve:intItem95(p.medicineReserve,0,10,0),threshold:intItem95(p.threshold,25,65,45),autoRestock:typeof p.autoRestock==='boolean'?p.autoRestock:!!s.team?.length,restockTarget:intItem95(p.restockTarget,1,3,2),earlyStrong:p.earlyStrong===true};
}
function npcSupplies95(b){
 if(!b||b.kind==='wild'&&!b.journeyTrainer)return {};
 const st=intItem95(b.stage,0,7,0),old=b.aiItemLedger95;
 // A battle already underway when upgrading retains its original finite allowance.
 const legacy=old?.enemyLeft&&old.schema105!==1;
 if(!legacy){
  if(b.kind==='league')return {superPotion:1,hyperPotion:1,fullHeal:st>=3?2:1};
  if(b.kind==='gym'){
   const med=['antidote','paralyzeHeal','burnHeal','awakening','fullHeal','fullHeal','paralyzeHeal','fullHeal'][st];
   return {potion:1,...(st>=3&&st<6?{superPotion:1}:st>=6?{hyperPotion:1}:{}),...(st>=1?{[med]:1}:{})};
  }
  if(b.kind==='trainer'||b.journeyTrainer)return b.enemy?.lv>=70?{hyperPotion:1}:b.enemy?.lv>=30?{superPotion:1}:{potion:1};
 }
 if(b.kind==='league')return {potion:3+(st>=3?1:0),fullHeal:st>=3?2:1};
 if(b.kind==='gym'){
  const medicine=['antidote','paralyzeHeal','burnHeal','awakening','fullHeal','fullHeal','paralyzeHeal','fullHeal'][st];
  return {potion:1+Math.floor(st/3),...(st>=1?{[medicine]:1}:{})};
 }
 if(b.kind==='trainer'||b.journeyTrainer)return {potion:1};
 return {};
}
function ledgerItems95(b,persist=true){
 if(!b)return null;
 const old=b.aiItemLedger95||{},generated=npcSupplies95(b),allowance=Object.keys(generated).length&&old.schema105===1&&old.allowance105&&Object.keys(old.allowance105).every(k=>AI_ITEM_KEYS95.includes(k)&&Number.isInteger(old.allowance105[k])&&old.allowance105[k]>=0&&old.allowance105[k]<=3)&&Object.values(old.allowance105).reduce((a,n)=>a+n,0)<=4?old.allowance105:generated,maxEnemy=Object.values(allowance).reduce((s,n)=>s+n,0);
 const left={};for(const [k,cap] of Object.entries(allowance))left[k]=intItem95(old.enemyLeft?.[k],0,cap,cap);
 const l={schema105:old.enemyLeft&&old.schema105!==1?0:1,allowance105:{...allowance},allyUsed:intItem95(old.allyUsed,0,99,0),enemyUsed:intItem95(old.enemyUsed,0,maxEnemy,0),enemyLeft:left,lastAllyTurn:intItem95(old.lastAllyTurn,-1,Math.max(0,b.turn||0),-1),lastEnemyTurn:intItem95(old.lastEnemyTurn,-1,Math.max(0,b.turn||0),-1)};
 // Imported ledgers cannot refill used stock by omitting individual counts.
 const spent=Object.keys(allowance).reduce((s,k)=>s+allowance[k]-left[k],0);
 l.enemyUsed=Math.max(l.enemyUsed,spent);let excess=Object.values(left).reduce((s,n)=>s+n,0)-(maxEnemy-l.enemyUsed);
 for(const k of Object.keys(left)){if(excess<=0)break;const n=Math.min(excess,left[k]);left[k]-=n;excess-=n;}
 if(persist)b.aiItemLedger95=l;return l;
}
function itemStock95(side,b,key,settings=state.aiItems95||AI_ITEM_DEFAULT95){
 if(!AI_ITEM_KEYS95.includes(key)||!b)return 0;
 if(side==='enemy')return ledgerItems95(b).enemyLeft[key]||0;
 return Math.max(0,(Number(state.items?.[key])||0)-(HEAL_KEYS105.includes(key)?settings.potionReserve:settings.medicineReserve));
}
function captureFirst95(side,b,target){
 return side==='ally'&&b?.kind==='wild'&&!b.journeyTrainer&&state.settings.autoCapture&&
  (state.captureRules16?.awaitingStock||typeof masterBallEligible18==='function'&&masterBallEligible18(target)||typeof captureHpReady18==='function'&&typeof CAPTURE_ELIGIBLE_BASE18==='function'&&CAPTURE_ELIGIBLE_BASE18(target)&&captureHpReady18(target));
}
function moveEstimateItem95(a,e,hint){
 const m=hint&&hint.category!=='status'?hint:null;
 if(m){const p=damagePreview74(a,e,m);return {m,d:p.expected,hit:p.average,min:p.min,max:p.max,acc:p.accuracy,effect:p.multiplier};}
 const best=aiBest75(a,e);if(!best.m)return {...best,min:0,max:0,hit:0};
 const p=damagePreview74(a,e,best.m);return {...best,min:p.min,max:p.max,hit:p.average,acc:p.accuracy};
}
function guaranteedFirst95(a,e,atk,threat){
 const aP=movePriority12(atk.m),eP=movePriority12(threat.m);
 return aP>eP||aP===eP&&battleSpeed12(a)>battleSpeed12(e);
}
function chooseAiItem95(side,b,p,e,moveHint=null,targetHint=null,turn=null){
 if(!b||state.battle!==b||!p||p.hp<=0||!e||e.hp<=0||captureFirst95(side,b,e))return null;
 const cfg=state.aiItems95||AI_ITEM_DEFAULT95,l=ledgerItems95(b),plannedTurn=turn??b.turn??0;
 if(side==='ally'&&(!cfg.enabled||l.allyUsed>=cfg.maxPerFight||l.lastAllyTurn===plannedTurn))return null;
 if(side==='enemy'&&(!Object.values(l.enemyLeft).some(n=>n>0)||l.lastEnemyTurn===plannedTurn))return null;
 const stock=k=>itemStock95(side,b,k,cfg),hpMax=maxhp(p),hp=p.hp,ratio=hp/hpMax,missing=hpMax-hp;
 const atk=moveEstimateItem95(p,e,moveHint),threat=moveEstimateItem95(e,p,targetHint),status=p.status?.kind;
 let incoming=threat.d;if(e.status?.kind==='sleep')incoming*=.18;if(e.status?.kind==='freeze')incoming*=.25;if(e.status?.kind==='paralysis')incoming*=.75;
 const tick=status==='poison'?Math.max(1,Math.ceil(hpMax*.085)):status==='burn'?Math.max(1,Math.ceil(hpMax*.0625)):0;
 const mode=side==='ally'?state.tactics39?.mode:'balanced',threshold=side==='ally'?(cfg.threshold+(mode==='safe'?5:mode==='offense'?-7:0))/100:.35;
 const fastest=guaranteedFirst95(p,e,atk,threat),canAttack=!['sleep','freeze'].includes(status);
 const reliableKO=canAttack&&atk.min>=e.hp&&atk.acc>=.87&&fastest;
 const likelyKO=canAttack&&atk.hit>=e.hp*1.1&&atk.acc>=.85&&fastest;
 const remainingTurns=Math.max(1,e.hp/Math.max(1,atk.d)),danger=incoming+tick>=hp*.85;
 let potionScore=0,potionKey=null,healSaves=false,cureScore=0,cureKey=null;
 if((side==='enemy'||cfg.potions)&&ratio<=threshold&&!reliableKO){
  // Compare every stocked tier. Prefer the least expensive option when it can
  // already keep the fighter alive, otherwise favor the strongest useful heal.
  for(const key of HEAL_KEYS105){
   if(stock(key)<=0)continue;
   const heal=Math.min(healAmount105(p,key),missing);
   const saves=incoming+tick>=hp*.82&&hp+heal>incoming+tick+Math.max(1,hpMax*.025);
   const threatened=incoming*.92+tick>=hp+heal;
   if(heal<Math.min(15,Math.ceil(hpMax*.30))||threatened)continue;
   let score=0;
   if(saves)score=4.6;
   else if(!likelyKO&&remainingTurns>=1.2&&(danger||heal>=Math.max(10,incoming*1.1)))score=2.6+(threshold-ratio)*2+Math.min(.55,heal/hpMax);
   else if(!likelyKO&&ratio<=threshold*.65&&incoming<hp*.65&&heal>=hpMax*.30)score=2.25+Math.min(.35,heal/hpMax);
   if(atk.effect<1&&threat.effect>1&&!saves)score*=.65;
   if(score>potionScore+.08){potionScore=score;potionKey=key;healSaves=saves;}
  }
 }
 if(status&&(side==='enemy'||cfg.medicines)){
  cureKey=Object.keys(STATUS_MEDICINES_10).find(k=>k!=='fullHeal'&&STATUS_MEDICINES_10[k].cures.includes(status)&&stock(k)>0)|| (stock('fullHeal')>0?'fullHeal':null);
  if(cureKey){
   const survive=hp>incoming*.85;
   if(status==='freeze'&&survive)cureScore=4.2;
   if(status==='sleep'&&survive&&(p.status?.turns??2)>=2)cureScore=3.8;
   if(status==='paralysis'&&survive&&!reliableKO&&remainingTurns>=1.6)cureScore=2.75+(fastest?0:.35);
   if(status==='confusion'&&survive&&!reliableKO&&(p.status?.turns??2)>=2&&remainingTurns>1.3)cureScore=2.1;
   if(status==='burn'&&survive&&!reliableKO&&(remainingTurns>=2||hp<=tick*2))cureScore=atk.m?.category==='physical'?3.5:2.1;
   if(status==='poison'&&survive&&!reliableKO&&(remainingTurns>=2.2||hp<=tick*2))cureScore=2.8;
   if(tick>=hp&&hp>incoming)cureScore=Math.max(cureScore,4.5);
   if(cureKey==='fullHeal')cureScore*=.97;
  }
 }
 if(cureScore>potionScore&&cureScore>=2)return {key:cureKey,reason:'Condição limita a atuação',score:cureScore,uid:p.uid,turn:plannedTurn};
 if(potionScore>=2)return {key:potionKey,reason:healSaves?'Evitar nocaute':'Recuperação eficiente',score:potionScore,healSaves,uid:p.uid,turn:plannedTurn};
 return null;
}
const blankAiBase95=blank,normalizeAiBase95=normalize;
blank=function(){const s=blankAiBase95();ensureAiItems95(s);return s;};
normalize=function(s){const out=normalizeAiBase95(s);ensureAiItems95(out);if(out.battle)ledgerItems95(out.battle);return out;};
ensureAiItems95(state);if(state.battle)ledgerItems95(state.battle);
// Turn preview is not stored or persisted; the ledger is, so retries or reloads cannot double-spend.
const itemPlans95=new WeakMap();
const orderAiBase95=actionOrder12;
actionOrder12=function(p,e,allyMove,enemyMove){
 const b=state.battle;
 if(!b||b.enemy!==e)return orderAiBase95(p,e,allyMove,enemyMove);
 const turn=(b.turn||0)+1,ally=chooseAiItem95('ally',b,p,e,allyMove,enemyMove,turn),enemy=chooseAiItem95('enemy',b,e,p,enemyMove,allyMove,turn);
 itemPlans95.set(b,{turn,ally,enemy});
 if(ally&&!enemy)return 'ally';if(enemy&&!ally)return 'enemy';
 if(ally&&enemy){const as=battleSpeed12(p),es=battleSpeed12(e);return as===es?(Math.random()<.5?'ally':'enemy'):as>es?'ally':'enemy';}
 return orderAiBase95(p,e,allyMove,enemyMove);
};
let itemVisual95={ally:null,enemy:null},itemSequence95=0;
function executeAiItem95(side,b,p,e,plan){
 if(!plan||plan.uid!==p.uid||state.battle!==b||p.hp<=0||e.hp<=0||captureFirst95(side,b,e))return null;
 const cfg=state.aiItems95||AI_ITEM_DEFAULT95,l=ledgerItems95(b),turn=b.turn||0,isAlly=side==='ally',last=isAlly?'lastAllyTurn':'lastEnemyTurn';
 if(l[last]===turn||isAlly&&(!cfg.enabled||l.allyUsed>=cfg.maxPerFight)||itemStock95(side,b,plan.key,cfg)<=0)return null;
 const item=plan.key,oldHp=p.hp,oldStatus=p.status?.kind;
 if(HEAL_KEYS105.includes(item)){if(isAlly&&!cfg.potions||p.hp>=maxhp(p))return null;p.hp=Math.min(maxhp(p),p.hp+healAmount105(p,item));}
 else{if(isAlly&&!cfg.medicines||!oldStatus||!STATUS_MEDICINES_10[item]?.cures.includes(oldStatus))return null;p.status=null;}
 // Re-read current ledger after stock normalization before debiting.
 const record=ledgerItems95(b);record[last]=turn;
 if(isAlly){state.items[item]--;record.allyUsed++;b.lastAllyMove=null;}
 else{record.enemyLeft[item]--;record.enemyUsed++;b.lastEnemyMove=null;}
 const rem=isAlly?state.items[item]:record.enemyLeft[item],actorName=isAlly?'Sua equipe':campaignBattle(b)?.leader||'Treinador adversário',amount=p.hp-oldHp;
 if(isAlly&&oldStatus&&!HEAL_KEYS105.includes(item)){ensureProfile();state.profile.metrics.statusCured++;}
 const detail=HEAL_KEYS105.includes(item)?'+'+amount+' PV':'Condição removida: '+(STATUS_NAMES_10[oldStatus]||oldStatus);
 addLog(actorName+' usou '+ITEMS[item].name+' em '+DB[p.n].name+' · '+detail+' · '+rem+' em estoque.');
 itemVisual95[side]={b,uid:p.uid,key:item,detail,reason:plan.reason,actor:actorName,remaining:rem,seq:++itemSequence95,until:Date.now()+Math.max(550,1600/(state.speed||1))};
 const enemyRef=b.enemy;tickStatus(p);
 if(p.hp<=0){if(isAlly){if(!autoSwitchFainted(b.enemy)){endBattle(false);return {stop:true};}}else{endBattle(true);return {stop:true};}}
 if(state.battle!==b||b.enemy!==enemyRef)return {stop:true};
 // Immediate persistence covers a browser close between the split turn's two actions.
 save();return {stop:false,actorUid:p.uid,item};
}
const performAiBase95=performActor12;
performActor12=function(side,b,moveHint=null,expectedUid=null){
 if(state.battle!==b)return performAiBase95(side,b,moveHint,expectedUid);
 const p=side==='ally'?current():b.enemy,e=side==='ally'?b.enemy:current();
 const cached=itemPlans95.get(b);
 let plan=null;
 if(p&&e){if(cached?.turn===(b.turn||0)){plan=cached[side];if(plan?.uid!==p.uid)plan=null;}
  else plan=chooseAiItem95(side,b,p,e,moveHint,null,b.turn||0);}
 const used=p&&e&&executeAiItem95(side,b,p,e,plan);
 if(used)return used;
 return performAiBase95(side,b,moveHint,expectedUid);
};
// Keep a viable front-line battler when healing safely beats a small switch benefit.
// Existing capture and trainer/roster switching remains the default in all other cases.
const switchAiBase95=tacticalSwitch11;
tacticalSwitch11=function(p,e){const next=switchAiBase95(p,e),b=state.battle;if(!next||!b||b.turn===0)return next;const plan=chooseAiItem95('ally',b,p,e,null,null,(b.turn||0)+1);if(HEAL_KEYS105.includes(plan?.key)&&plan.healSaves&&aiMatch75(next,e)-aiMatch75(p,e)<1.25)return null;return next;};
function aiItemOverlay95(){
 const b=state.battle;if(!b||typeof captureFx15!=='undefined'&&captureFx15)return '';
 let h='';
 for(const side of ['ally','enemy']){const f=itemVisual95[side],actor=side==='ally'?current():b.enemy;if(!f||f.b!==b||f.uid!==actor?.uid||Date.now()>f.until)continue;
  h+='<div class="ai-item-event95 '+side+'" data-fx45="item95-'+f.seq+'"><div class="ai-item-glow95"></div><div class="ai-item-badge95"><img src="assets/ui/icons65/'+f.key+'.webp" alt=""><div><small>'+esc(f.actor)+' · '+esc(f.reason)+'</small><b>'+esc(ITEMS[f.key].name)+' · '+esc(f.detail)+'</b><span>'+f.remaining+' restantes</span></div></div></div>';
 }
 return h?'<div class="ai-item-layer95" aria-hidden="true">'+h+'</div>':'';
}
const arenaAiItemsBase95=arena;
arena=function(){const h=arenaAiItemsBase95(),overlay=aiItemOverlay95();return overlay?h.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1'+overlay):h;};
function restockChoice105(){
 const badges=state.campaign?.badges||0,high=Math.max(0,...state.team.map(p=>maxhp(p)));
 // Prioritize capture reserve and the standard tariff. Upgrade earlier only
 // when recent defeats show real need and the player has a financial cushion.
 const ordinary=badges>=6&&high>=180?'hyperPotion':badges>=3&&high>=95?'superPotion':'potion';
 if(ordinary!=='potion'||badges<1||high<85||state.aiItems95?.earlyStrong!==true)return ordinary;
 const stage=state.journey?.stageKey,rows=(state.field99?.rows||[]).slice(-8).filter(r=>r.stageKey===stage&&r.route===state.route);
 const price=ITEMS.superPotion?.cost||Infinity,cfg=state.aiItems95||AI_ITEM_DEFAULT95;
 const cushion=restockReserve105()+captureBudget105()+price*(cfg.restockTarget+4);
 return rows.filter(r=>r.outcome==='loss').length>=2&&state.money>=cushion?'superPotion':ordinary;
}
function restockReserve105(){return Math.max(0,Number(state.captureRules16?.restockReserve)||0,typeof careReserve93==='function'?careReserve93():0);}
function captureBudget105(){
 const r=state.captureRules16;if(!state.settings.autoCapture||!r?.autoRestock)return 0;
 return [['ball','Ball'],['great','Great'],['ultra','Ultra']].reduce((sum,[key,cap])=>{
  const have=Math.max(0,Number(state.items[key])||0),target=Number(r['restock'+cap+'Target'])||0,trigger=Number(r['restock'+cap+'Trigger'])||0;
  return sum+(target>0&&have<=trigger?Math.max(0,target-have)*ITEMS[key].cost:0);
 },0);
}
function healingRestock105(){
 if(!bootComplete77||!state?.team?.length||state.battle||busy||SAVE99.blocked||!state.settings.chain||state.journey?.paused||!canRunJourney66()||typeof recoveryActive90==='function'&&recoveryActive90())return 0;
 const c=state.aiItems95||AI_ITEM_DEFAULT95;if(!c.enabled||!c.autoRestock)return 0;
 const keys=[];
 if(c.potions)keys.push([restockChoice105(),c.potionReserve+c.restockTarget]);
 if(c.medicines&&state.campaign?.badges>=3)keys.push(['fullHeal',c.medicineReserve+1]);
 let spent=0,count=0;const detail=[],reserve=restockReserve105(),captureBudget=captureBudget105();
 for(const [key,target] of keys){
  const price=ITEMS[key]?.cost;
  if(!Number.isFinite(price)||price<=0)continue;
  const have=Math.max(0,Number(state.items[key])||0),need=Math.max(0,target-have),affordable=Math.floor(Math.max(0,state.money-reserve-captureBudget)/price);
  // Top up to the chosen target once, never buy an unneeded extra unit.
  const qty=Math.min(need,affordable);
  if(qty<=0)continue;
  if(!count&&typeof ledgerBeforeAutoDebit173==='function')ledgerBeforeAutoDebit173();
  state.items[key]=have+qty;state.money-=qty*price;count+=qty;spent+=qty*price;detail.push(qty+' × '+ITEMS[key].name);
 }
 if(count){addLog('Reposição de cura: '+detail.join(' · ')+' · ₽ '+fmt(spent)+'. Saldo reservado: ₽ '+fmt(reserve)+'.');if(typeof ledgerWith103==='function')ledgerWith103('Reposição automática',()=>save(),'healing',detail.join(' · '));else save();}
 return count;
}
const healingScheduleBase105=schedule;
schedule=function(){healingRestock105();return healingScheduleBase105();};
function aiItemPanel95(){
 const c=state.aiItems95||AI_ITEM_DEFAULT95,choose=(act,vals,sel,fmt=x=>x)=>vals.map(v=>'<button data-act="'+act+'" data-n="'+v+'" class="'+(v===sel?'selected':'')+'" aria-pressed="'+(v===sel)+'">'+fmt(v)+'</button>').join('');
 return '<section class="card ai-item-settings95"><header><img src="assets/ui/icons65/potion.webp" alt=""><div><span class="eyebrow">MATERIAIS DE CAMPO</span><h2>Suprimentos automáticos</h2><p>A IA decide quando vale gastar um item, em vez de desperdiçar estoque ou perder a oportunidade de ataque.</p></div><button data-act="aiItemEnable95" aria-pressed="'+c.enabled+'" class="'+(c.enabled?'selected':'')+'">'+(c.enabled?'Ativado':'Desativado')+'</button></header><div class="ai-item-setting-grid95"><div><b>Recuperação de PV</b><small>Poção: 25 PV ou 10%; Super: 60 PV ou 30%; Hiper: 120 PV ou 45%. Sempre o maior valor, limitado aos PV perdidos.</small><button data-act="aiItemPotion95" aria-pressed="'+c.potions+'">'+(c.potions?'Permitidas':'Bloqueadas')+'</button></div><div><b>Remédios de status</b><small>Prefere o remédio específico. Cura Total remove status (sono, queimadura, etc.), NÃO restaura PV.</small><button data-act="aiItemMedicine95" aria-pressed="'+c.medicines+'">'+(c.medicines?'Permitidos':'Bloqueados')+'</button></div><div><b>PV para considerar poção</b><div class="controls">'+choose('aiItemThreshold95',[30,45,60],c.threshold,x=>x+'%')+'</div></div><div><b>Máximo automático por combate</b><div class="controls">'+choose('aiItemLimit95',[1,2,3,5],c.maxPerFight)+'</div></div><div><b>Reserva por tipo de poção</b><div class="controls">'+choose('aiItemReserve95',[0,1,3,5],c.potionReserve)+'</div></div><div><b>Reserva por tipo de remédio</b><div class="controls">'+choose('aiItemMedReserve95',[0,1,2],c.medicineReserve)+'</div></div><div><b>Reposição automática de cura</b><small>Compra voluntária entre batalhas (desativada nas novas jornadas). Mantém a poção adequada para a sua etapa e 1 Cura Total a partir de 3 insígnias. A IA usa o estoque adquirido normalmente; o Centro Pokémon é gratuito. Saldo protegido: ₽ '+fmt(restockReserve105())+'. A reposição de Pokébolas tem prioridade.</small><button data-act="aiHealRestock105" aria-pressed="'+c.autoRestock+'" class="'+(c.autoRestock?'selected':'')+'">'+(c.autoRestock?'Ativada':'Desativada')+'</button></div><div><b>Reforço tático de cura</b><small>Opcional: adianta Super Poções após duas derrotas recentes, com margem de dinheiro além das reservas. Pode elevar o gasto; não garante vitória.</small><button data-act="aiEarlyStrong116" aria-pressed="'+c.earlyStrong+'" class="'+(c.earlyStrong?'selected':'')+'">'+(c.earlyStrong?'Ativado':'Desativado')+'</button></div><div><b>Alvo de poções utilizáveis</b><small>Além da reserva de cada item. A compra usa os preços e descontos reais.</small><div class="controls">'+choose('aiHealTarget105',[1,2,3],c.restockTarget)+'</div></div></div><p class="muted small">Cada item ocupa uma ação. A IA evita cura inútil, respeita seus limites e não compra durante a batalha. Treinadores têm estoques finitos e selvagens não usam itens. A prioridade de captura continua igual.</p></section>';
}
const settingsAiItemsBase95=settings;
settings=function(){return aiItemPanel95()+settingsAiItemsBase95();};
const tacticsItemsBase95=tacticsPanel39;
tacticsPanel39=function(){return tacticsItemsBase95().replace('sem recuperar PV durante a batalha.','e podem usar suprimentos próprios limitados durante a batalha.');};
const actionAiItemsBase95=action;
action=function(el){
 const a=el.dataset.act;if(!['aiItemEnable95','aiItemPotion95','aiItemMedicine95','aiItemThreshold95','aiItemLimit95','aiItemReserve95','aiItemMedReserve95','aiHealRestock105','aiHealTarget105','aiEarlyStrong116'].includes(a))return actionAiItemsBase95(el);
 if(busy){notify('Aguarde a próxima ação antes de alterar os suprimentos.');return;}
 const c=state.aiItems95||ensureAiItems95(state),v=Number(el.dataset.n);
 if(a==='aiItemEnable95')c.enabled=!c.enabled;
 if(a==='aiItemPotion95')c.potions=!c.potions;
 if(a==='aiItemMedicine95')c.medicines=!c.medicines;
 if(a==='aiHealRestock105')c.autoRestock=!c.autoRestock;
 if(a==='aiEarlyStrong116')c.earlyStrong=!c.earlyStrong;
 if(a==='aiHealTarget105'&&[1,2,3].includes(v))c.restockTarget=v;
 if(a==='aiItemThreshold95'&&[30,45,60].includes(v))c.threshold=v;
 if(a==='aiItemLimit95'&&[1,2,3,5].includes(v))c.maxPerFight=v;
 if(a==='aiItemReserve95'&&[0,1,3,5].includes(v))c.potionReserve=v;
 if(a==='aiItemMedReserve95'&&[0,1,2].includes(v))c.medicineReserve=v;
 save();render();schedule();
};
const rightAiItemsBase95=rightPanel;
rightPanel=function(){const h=rightAiItemsBase95();if(tab!=='adventure'||!state.battle)return h;const c=state.aiItems95||AI_ITEM_DEFAULT95,l=ledgerItems95(state.battle,false),total=Object.values(l.enemyLeft).reduce((s,n)=>s+n,0);return h+'<section class="card compact ai-stock95"><div class="cardhead"><h2>Suprimentos táticos</h2><img src="assets/ui/icons65/potion.webp" alt=""></div>'+HEAL_KEYS105.map(k=>'<div><span>'+esc(ITEMS[k].name)+' utilizável</span><b>'+itemStock95('ally',state.battle,k)+'</b></div>').join('')+'<div><span>Cura Total (status)</span><b>'+itemStock95('ally',state.battle,'fullHeal')+'</b></div><div><span>Uso automático</span><b>'+(c.enabled?l.allyUsed+'/'+c.maxPerFight:'Desativado')+'</b></div>'+(total||l.enemyUsed?'<div><span>Suprimentos inimigos</span><b>'+total+'</b></div>':'')+'<div class="controls"><button data-tab="settings">Configurar suprimentos</button><button data-tab="bag">Mercado</button></div><small class="muted">Reposição automática somente entre batalhas.</small></section>';};
window.PokemonLacosItems95={plan:chooseAiItem95,ledger:ledgerItems95,stock:itemStock95};
