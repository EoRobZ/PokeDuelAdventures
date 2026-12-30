'use strict';
// Salão do Vale. Virtual in-game currency only; fixed single turn, transparent odds.
// Game result, cost and tokens commit in the same checkpoint. Animation is only presentation.
const ARCADE_COST130=2500,ARCADE_CAP130=1000000;
const ARCADE_SYMBOLS130=Object.freeze([
 {id:'berry',label:'Fruta',weight:30,triple:3},
 {id:'ball',label:'Poké Bola',weight:24,triple:5},
 {id:'moon',label:'Lua',weight:18,triple:8},
 {id:'storm',label:'Raio',weight:13,triple:15},
 {id:'shiny',label:'Estrela',weight:10,triple:35},
 {id:'trophy',label:'Troféu',weight:5,triple:100}].map(Object.freeze));
const ARCADE_PRIZES130=Object.freeze([
 {id:'frame',name:'Constelação Dourada',desc:'Moldura exclusiva do retrato · cosmético',cost:35,style:'arcadeFrame130',image:'assets/ui/style96/frame-arcade130.svg'},
 {id:'scene',name:'Salão dos Astros',desc:'Cenário exclusivo do cartão · cosmético',cost:20,style:'arcadeRoom130',image:'assets/scenery/ecos130_arcade.webp'},
 {id:'nara',name:'Nara · anfitriã do Vale',desc:'Retrato exclusivo de treinador',cost:60,style:'arcadeNara132',image:'assets/ui/arcade132/nara.webp'},
 {id:'wing',name:'Brisa Estelar',desc:'Moldura exclusiva de prata e turquesa',cost:45,style:'arcadeWing132',image:'assets/ui/style96/frame-wing132.svg'},
 {id:'greats',name:'10 Great Balls',desc:'Suprimentos de captura',cost:6,item:'great',qty:10,image:'assets/ui/icons65/great.webp'},
 {id:'ultras',name:'5 Ultra Balls',desc:'Suprimentos de captura',cost:10,item:'ultra',qty:5,image:'assets/ui/icons65/ultra.webp'},
 {id:'healing',name:'5 Hiper Poções',desc:'Suprimentos de recuperação',cost:7,item:'hyperPotion',qty:5,image:'assets/ui/icons65/hyperPotion.webp'},
 {id:'super',name:'10 Super Poções',desc:'Recuperação durante a aventura',cost:5,item:'superPotion',qty:10,image:'assets/ui/icons65/superPotion.webp'},
 {id:'status',name:'5 Curas Totais',desc:'Remova condições de status',cost:8,item:'fullHeal',qty:5,image:'assets/ui/icons65/fullHeal.webp'},
 {id:'awakening',name:'10 Despertadores',desc:'Suprimentos contra sono',cost:4,item:'awakening',qty:10,image:'assets/ui/icons65/awakening.webp'}
].map(Object.freeze));
const arcadeInt130=(v,max=ARCADE_CAP130)=>Number.isSafeInteger(v)?Math.min(max,Math.max(0,v)):0;
const arcadeSymbol130=id=>ARCADE_SYMBOLS130.find(x=>x.id===id);
function arcadePay130(row){
 if(!Array.isArray(row)||row.length!==3||!row.every(arcadeSymbol130))return 0;
 return row[0]===row[1]&&row[1]===row[2]?arcadeSymbol130(row[0]).triple:new Set(row).size===2?2:1;
}
function arcadeDraw130(rng=Math.random){
 const row=Array.from({length:3},()=>{let pick=Math.min(99.999999,Math.max(0,Number(rng())*100||0));for(const s of ARCADE_SYMBOLS130){pick-=s.weight;if(pick<0)return s.id}return 'trophy';});
 return {row,pay:arcadePay130(row)};
}
function normalizeArcade130(s){
 const r=s.arcade130&&typeof s.arcade130==='object'?s.arcade130:{};
 const redeemed=ARCADE_PRIZES130.filter(p=>p.style).map(p=>p.id).filter(id=>Array.isArray(r.redeemed)&&r.redeemed.includes(id));
 const last=Array.isArray(r.last?.row)&&r.last.row.length===3&&r.last.row.every(arcadeSymbol130)?{row:r.last.row.slice(),pay:(new Set(r.last.row).size>1&&r.last.pay===arcadePay130(r.last.row)-1)?r.last.pay:arcadePay130(r.last.row)}:null;
 s.arcade130={schema:1,tokens:arcadeInt130(r.tokens),spins:arcadeInt130(r.spins,Number.MAX_SAFE_INTEGER),spent:arcadeInt130(r.spent,Number.MAX_SAFE_INTEGER),earned:arcadeInt130(r.earned,Number.MAX_SAFE_INTEGER),redeemed,last,flightClaims:[...new Set((Array.isArray(r.flightClaims)?r.flightClaims:[]).filter(x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x)))].slice(-256),tickets:(Array.isArray(r.tickets)?r.tickets:[]).filter(x=>x&&typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x.id)&&['flight','memory','snack','fishing','runner','aim','defense'].includes(x.kind)).slice(-256),flights:arcadeInt130(r.flights,Number.MAX_SAFE_INTEGER),games:arcadeInt130(r.games,Number.MAX_SAFE_INTEGER)};return s;
}
const arcadeNormBase130=normalize,arcadeBlankBase130=blank;
normalize=function(s){return normalizeArcade130(arcadeNormBase130(s));};
blank=function(){return normalizeArcade130(arcadeBlankBase130());};normalizeArcade130(state);
const arcadeState130=(s=state)=>s.arcade130?.schema===1?s.arcade130:normalizeArcade130(s).arcade130;
let arcadeSection130='hub',arcadeAnimating130=false,arcadeAnimationTimer130=null,arcadePending130=null,arcadeQueue130=null;
const arcadeCanSave130=()=>!!state?.team?.length&&!SAVE99.blocked&&!(busy&&battleActionTimer12!=null)&&valid(state);
function arcadeTransaction130(mut,verify,quiet=false){
 if(!arcadeCanSave130())return false;
 observeLedger103();const old=readRaw99(KEY),before={money:state.money,arcade:copy(arcadeState130()),items:copy(state.items),style:state.style96?copy(state.style96):null,ledger:copy(state.ledger103)};
 try{
  mut();const expectedMoney=state.money;
  ledgerWith103('Minigames',()=>save());
  const after=parseSave99(readRaw99(KEY));
  if(!after||after.money!==expectedMoney||!verify(after))throw Error('Falha de checkpoint');
  return true;
 }catch(_){
  state.money=before.money;state.arcade130=before.arcade;state.items=before.items;state.style96=before.style;state.ledger103=before.ledger;
  if(old&&parseSave99(old)&&readRaw99(KEY)!==old)preserve99(KEY,old);
  if(!quiet)notify('Não foi possível salvar. Nenhum recurso foi gasto.');return false;
 }
}
const ARCADE_TICKET132=1000,ARCADE_REWARD_QUEUE132=KEY+'-arcade-reward-pending132';
let arcadeEntry132=null,arcadeEntryTimer132=null,arcadeRewardTimer132=null;
function arcadeTicketId132(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);}
function arcadeRewardAmount134(kind,amount=1){if(!['flight','memory','snack','fishing','runner','aim','defense'].includes(kind)||!Number.isSafeInteger(amount)||amount<1||amount>(kind==='defense'?3:1))return 0;return amount;}
// A meta de economia é exclusiva das compras automáticas (mesma regra do extrato).
// Um ingresso voluntário deve respeitar apenas o saldo real; a reserva permanece informativa.
function arcadeTicketReason165(kind=''){
 if(!state?.team?.length)return 'Inicie sua jornada antes de jogar.';
 if(SAVE99.blocked)return 'Seu save está protegido. Confira Configurações; nenhum ingresso foi cobrado.';
 if(state.money<ARCADE_TICKET132)return 'Saldo insuficiente: disponível ₽ '+fmt(state.money)+', ingresso ₽ '+fmt(ARCADE_TICKET132)+'. Faltam ₽ '+fmt(ARCADE_TICKET132-state.money)+'.';
 const reserved=arcadePendingRewards132().filter(x=>x.owner===state?.profile?.id&&!arcadeState130().flightClaims.includes(x.id)).reduce((sum,x)=>sum+arcadeRewardAmount134(x.kind,x.amount??1),0);
 if(arcadeState130().tokens+reserved+(kind==='defense'?3:1)>ARCADE_CAP130)return 'Limite de fichas atingido. Resgate um prêmio antes de jogar.';
 return '';
}
function arcadeTicketCan132(kind=''){return !arcadeTicketReason165(kind);}
function arcadeFunds165(cost){const available=Math.max(0,state.money),reserve=arcadeReserve130();return 'Saldo: ₽ '+fmt(available)+' · Ingresso: ₽ '+fmt(cost)+(available>=cost&&available-cost<reserve?' · Compra manual abaixo da meta de economia (₽ '+fmt(reserve)+').':'');}

function arcadeCancelEntry132(){if(arcadeEntryTimer132!==null)clearTimeout(arcadeEntryTimer132);arcadeEntryTimer132=null;arcadeEntry132=null;}
function arcadeBuyTicket132(kind,id,guard,start,denied=()=>{}){
 if(!['flight','memory','snack','fishing','runner','aim','defense'].includes(kind)||typeof id!=='string'||!guard()){denied('Partida não iniciada; nenhum recurso foi gasto.');return false;}
 if(arcadeEntry132){denied('Aguarde a confirmação do ingresso anterior; nenhum novo débito.');return false;}
 const reason=arcadeTicketReason165(kind);if(reason){denied(reason);return false;}
 const owner=state,q={kind,id,owner,guard,start,denied,until:Date.now()+20000};arcadeEntry132=q;
 function attempt(){
  if(arcadeEntry132!==q)return;
  if(state!==owner||!guard()||tab!=='minigames'||Date.now()>=q.until){arcadeCancelEntry132();if(guard())denied('O turno da aventura ainda não terminou. Tente novamente; nenhuma moeda gasta.');return;}
  const reason=arcadeTicketReason165(kind);if(reason){arcadeCancelEntry132();denied(reason);return;}
  if(!arcadeCanSave130()){arcadeEntryTimer132=setTimeout(attempt,100);return;}
  const d=arcadeState130(),balance=state.money-ARCADE_TICKET132;
  if(d.tickets.some(x=>x.id===id)){arcadeCancelEntry132();denied('Ingresso já utilizado.');return;}
  const ok=arcadeTransaction130(()=>{state.money=balance;d.spent=Math.min(Number.MAX_SAFE_INTEGER,d.spent+ARCADE_TICKET132);d.tickets.push({id,kind});d.tickets=d.tickets.slice(-256);},s=>s.money===balance&&s.arcade130?.tickets?.some(x=>x.id===id&&x.kind===kind));
  arcadeCancelEntry132();if(ok)start();else denied('Não foi possível salvar. Nenhuma moeda gasta.');
 }
 q.attempt=attempt;attempt();return true;
}
function arcadePendingRewards132(){try{const r=JSON.parse(localStorage.getItem(ARCADE_REWARD_QUEUE132)||'[]');return Array.isArray(r)?r.filter(x=>x&&typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x.id)&&typeof x.owner==='string'&&arcadeRewardAmount134(x.kind,x.amount??1)).slice(-128):[];}catch(_){return [];}}
function arcadeWriteRewards132(rows){try{const raw=JSON.stringify(rows);localStorage.setItem(ARCADE_REWARD_QUEUE132,raw);return localStorage.getItem(ARCADE_REWARD_QUEUE132)===raw;}catch(_){return false;}}
function arcadeCredit132(row){
 const amount=arcadeRewardAmount134(row.kind,row.amount??1);if(!amount)return 'failed';
 const d=arcadeState130();if(d.flightClaims.includes(row.id))return 'duplicate';
 if(!d.tickets.some(x=>x.id===row.id&&x.kind===row.kind))return 'failed';
 if(d.tokens+amount>ARCADE_CAP130)return 'full';
 if(!arcadeCanSave130())return 'pending';
 const expected=d.tokens+amount,games=Math.min(Number.MAX_SAFE_INTEGER,d.games+1);
 if(!arcadeTransaction130(()=>{d.tokens=expected;d.earned=Math.min(Number.MAX_SAFE_INTEGER,d.earned+amount);d.games=games;if(row.kind==='flight')d.flights=Math.min(Number.MAX_SAFE_INTEGER,d.flights+1);d.flightClaims.push(row.id);d.flightClaims=d.flightClaims.slice(-256);},s=>s.arcade130?.tokens===expected&&s.arcade130.games===games&&s.arcade130.flightClaims.includes(row.id),true))return 'pending';
 if(tab==='minigames')render();return 'credited';
}
function arcadeFlush132(){
 arcadeRewardTimer132=null;let rows=arcadePendingRewards132(),owner=state?.profile?.id;
 if(!owner||!state.team?.length||SAVE99.blocked)return;
 let retry=false;
 for(const row of rows.filter(x=>x.owner===owner)){
  const result=arcadeCredit132(row);if(result==='pending'){retry=true;break;}if(result==='full')break;
  if(result==='credited'){const amount=arcadeRewardAmount134(row.kind,row.amount??1);notify('Partida concluída · +'+amount+' '+(amount===1?'ficha':'fichas')+'!');}
  if(typeof window.flightRewardStatus132==='function'&&row.kind==='flight')window.flightRewardStatus132(row.id,result);
  if(typeof window.arcadeMiniRewardStatus132==='function')window.arcadeMiniRewardStatus132(row.id,result,row.amount??1);
  rows=rows.filter(x=>x.id!==row.id||x.owner!==row.owner);arcadeWriteRewards132(rows);
 }
 if(retry&&arcadeRewardTimer132===null)arcadeRewardTimer132=setTimeout(arcadeFlush132,500);
}
function arcadeComplete132(kind,id,amount=1){
 if(!arcadeRewardAmount134(kind,amount))return 'failed';
 const owner=state?.profile?.id;if(!owner||!state.team?.length||SAVE99.blocked)return 'failed';
 const d=arcadeState130();if(d.flightClaims.includes(id))return 'duplicate';
 const rows=arcadePendingRewards132();if(rows.some(x=>x.owner===owner&&x.id===id))return 'pending';
 const row={id,kind,owner,amount},result=arcadeCredit132(row);if(result!=='pending')return result;
 if(rows.length>=128||!arcadeWriteRewards132([...rows,row]))return 'failed';
 if(arcadeRewardTimer132===null)arcadeRewardTimer132=setTimeout(arcadeFlush132,500);return 'pending';
}
window.arcadeAwardFlight132=(id,score)=>Number.isInteger(score)&&score>=0?arcadeComplete132('flight',id):'failed';
window.arcadeBuyTicket132=arcadeBuyTicket132;window.arcadeTicketId132=arcadeTicketId132;window.arcadeTicketCan132=arcadeTicketCan132;
setInterval(()=>{if(arcadeRewardTimer132===null&&arcadePendingRewards132().some(x=>x.owner===state?.profile?.id)&&!SAVE99.blocked&&arcadeState130().tokens<ARCADE_CAP130)arcadeFlush132();},3000);

function arcadeReserve130(){return Math.max(0,careReserve93());}
function arcadeSpinReason165(s=state){
 if(!s?.team?.length)return 'Inicie sua jornada antes de jogar.';
 if(SAVE99.blocked)return 'Seu save está protegido. Confira Configurações; nenhuma moeda foi gasta.';
 if((s.campaign?.badges||0)<1)return 'Disponível após a primeira insígnia.';
 if(s.money<ARCADE_COST130)return 'Saldo insuficiente: faltam ₽ '+fmt(ARCADE_COST130-s.money)+' para girar (rodada ₽ '+fmt(ARCADE_COST130)+').';
 if(arcadeState130(s).tokens>ARCADE_CAP130-100)return 'Resgate fichas antes de jogar: limite de segurança.';
 return '';
}
function arcadeCanSpin130(s=state){return !arcadeSpinReason165(s);}
function arcadeSpin130(rng=Math.random){
 if(arcadeAnimating130||!arcadeCanSpin130()||!arcadeCanSave130())return false;
 const draw=arcadeDraw130(rng),before=arcadeState130().tokens,spins=arcadeState130().spins;
 if(!arcadeTransaction130(()=>{
  const d=arcadeState130();state.money-=ARCADE_COST130;d.tokens+=draw.pay;d.spins=Math.min(Number.MAX_SAFE_INTEGER,d.spins+1);d.spent=Math.min(Number.MAX_SAFE_INTEGER,d.spent+ARCADE_COST130);d.earned=Math.min(Number.MAX_SAFE_INTEGER,d.earned+draw.pay);d.last=draw;
 },s=>s.arcade130?.tokens===before+draw.pay&&s.arcade130.spins===Math.min(Number.MAX_SAFE_INTEGER,spins+1)&&JSON.stringify(s.arcade130.last)===JSON.stringify(draw)))return false;
 arcadeAnimating130=true;render();clearTimeout(arcadeAnimationTimer130);arcadeAnimationTimer130=setTimeout(()=>{arcadeAnimating130=false;arcadeAnimationTimer130=null;if(tab==='minigames')render();},1100);return true;
}
function arcadePrize130(id){return ARCADE_PRIZES130.find(p=>p.id===id);}
function arcadeOwned130(p){return !!p.style&&arcadeState130().redeemed.includes(p.id);}
function arcadeRedeem130(id){
 const p=arcadePrize130(id),d=arcadeState130();
 if(!p||d.tokens<p.cost||arcadeOwned130(p)||!arcadeCanSave130())return false;
 const tokens=d.tokens-p.cost,quantity=p.item?(Number(state.items[p.item])||0)+p.qty:null;
 if(p.item&&(!Number.isSafeInteger(quantity)||quantity<0))return false;
 if(!arcadeTransaction130(()=>{d.tokens=tokens;if(p.style){d.redeemed.push(id);styleInventory96(state);}else state.items[p.item]=quantity;},s=>s.arcade130?.tokens===tokens&&(p.style?s.arcade130.redeemed.includes(id)&&s.style96?.owned.includes(p.style):s.items[p.item]===quantity)))return false;
 notify('Prêmio resgatado: '+p.name+'!');render();return true;
}
function arcadeCancelQueue130(){if(arcadeQueue130!==null)clearTimeout(arcadeQueue130);arcadeQueue130=null;arcadePending130=null;}
function arcadeLeave130(){window.arcadeLeverLeave134?.();arcadeCancelQueue130();arcadeCancelEntry132();if(typeof window.flightLeave130==='function')window.flightLeave130(false);if(typeof window.arcadeMiniLeave132==='function')window.arcadeMiniLeave132(false);}
function arcadeRequest130(kind,id){
 if(arcadePending130||arcadeAnimating130)return false;
 if(kind==='spin'&&!arcadeCanSpin130()){notify(arcadeSpinReason165());return false;}
 if(kind==='prize'){const p=arcadePrize130(id);if(!p||arcadeOwned130(p)||arcadeState130().tokens<p.cost)return false;}
 if(arcadeCanSave130())return kind==='spin'?arcadeSpin130():arcadeRedeem130(id);
 // One explicit click buys one play, only at a complete combat checkpoint.
 if(SAVE99.blocked)return false;
 arcadePending130={kind,id,owner:state,until:Date.now()+20000};render();
 const check=()=>{const q=arcadePending130;if(!q)return;
  if(q.owner!==state||tab!=='minigames'||Date.now()>=q.until){arcadeCancelQueue130();if(tab==='minigames'){notify('Turno em andamento. Tente novamente; nenhum recurso foi gasto.');render();}return;}
  if(!arcadeCanSave130()){arcadeQueue130=setTimeout(check,100);return;}
  arcadeCancelQueue130();const ok=q.kind==='spin'?arcadeSpin130():arcadeRedeem130(q.id);if(!ok){notify('Ação não concluída; confira os recursos.');render();}
 };arcadePending130.check=check;arcadeQueue130=setTimeout(check,100);return true;
}
function arcadeIcon130(id,cls=''){const x=arcadeSymbol130(id);return '<img class="'+cls+'" src="assets/ui/icons65/'+x.id+'.webp" alt="'+x.label+'" draggable="false">';}
function arcadeVisualTokens130(){const d=arcadeState130();return arcadeAnimating130?Math.max(0,d.tokens-(d.last?.pay||0)):d.tokens;}
function arcadeSlots130(){
 const d=arcadeState130(),r=d.last?.row||['berry','ball','moon'],anim=arcadeAnimating130,can=arcadeCanSpin130(),waiting=!!arcadePending130;
 const blockedReason=arcadeSpinReason165(),reason=blockedReason||'Uma partida por toque. Fichas não podem ser trocadas por dinheiro.';
 const outcome=anim?'Sorteando os rolos…':waiting?'Aguardando checkpoint da aventura · nada foi debitado':!d.last?'Alinhe os símbolos na linha central':d.last.pay?'Resultado: +'+d.last.pay+' '+(d.last.pay===1?'ficha':'fichas')+(d.last.pay===1?' · participação':''):'Resultado anterior · sem combinação';
 return '<div class="arcade-floor130"><div class="arcade-machine130"><div class="arcade-lights130"></div><div class="arcade-marquee130"><span>✦ CENTRAL DE MINIGAMES ✦</span><h2>Rolos do Vale</h2><div class="arcade-dials130"><div><small>SALDO DA JORNADA</small><b>₽ '+fmt(state.money)+'</b></div><div><small>FICHAS</small><b>'+icon65('trophy',25)+' '+fmt(arcadeVisualTokens130())+'</b></div></div></div><div class="arcade-machine-guide133">'+arcadeTip132('Puxe a alavanca ao lado dos rolos. Confira os três símbolos da linha central; até sem combinação você ganha uma ficha.')+'</div><div class="arcade-machine-bay133"><div class="arcade-reels130 '+(anim?'rolling130':'')+'" aria-label="Três rolos, linha central válida">'+r.map((id,i)=>{const k=ARCADE_SYMBOLS130.findIndex(x=>x.id===id);return '<div class="arcade-reel130" style="--delay130:'+(i*100)+'ms"><div class="arcade-strip130">'+arcadeIcon130(ARCADE_SYMBOLS130[(k+5)%6].id,'arcade-side130')+arcadeIcon130(id,'arcade-center130')+arcadeIcon130(ARCADE_SYMBOLS130[(k+1)%6].id,'arcade-side130')+'</div></div>';}).join('')+'<div class="arcade-payline130" aria-hidden="true"></div></div>'+(window.arcadeLeverMarkup134?window.arcadeLeverMarkup134({disabled:!can||anim||waiting,anim,waiting,cost:ARCADE_COST130}):'<button type="button" class="arcade-lever133 '+(anim?'pulled133':'')+'" data-act="arcadeSpin130" aria-label="Puxar alavanca · ₽ '+fmt(ARCADE_COST130)+'" title="Puxar alavanca" '+(!can||anim||waiting?'disabled':'')+'><span class="arcade-lever-socket133"><span class="arcade-lever-arm133"><i></i></span></span><span class="arcade-lever-label133">PUXAR</span></button>')+'</div><div class="arcade-funds165 '+(blockedReason?'blocked165':'')+'" role="status">'+esc(blockedReason||arcadeFunds165(ARCADE_COST130))+'</div><div class="arcade-result130 '+(!anim&&!waiting&&d.last?.pay?'success130':'')+'" role="status">'+esc(outcome)+'</div>'+(window.arcadeLeverMarkup134?'':'<div class="arcade-price133"><span>VALOR DA RODADA</span><strong>₽ '+fmt(ARCADE_COST130)+'</strong></div>')+'<p class="arcade-rule130">'+esc(reason)+'</p></div><aside class="arcade-payout130"><span class="eyebrow">GUIA DE COMBINAÇÕES</span><h3>Tabela de fichas</h3><p>Apenas a linha central conta. Cada combinação rende a quantidade indicada.</p>'+ARCADE_SYMBOLS130.slice().reverse().map(s=>'<div class="arcade-payrow130"><span class="arcade-payicons130">'+arcadeIcon130(s.id)+arcadeIcon130(s.id)+arcadeIcon130(s.id)+'</span><b>+'+s.triple+' <small>fichas</small></b></div>').join('')+'<div class="arcade-payrow130"><span>Dois símbolos iguais</span><b>+2 <small>fichas</small></b></div><p class="muted">Sem combinação: +1 ficha de participação. Somente moedas do jogo; não há dinheiro real, compra de fichas nem conversão em moedas.</p></aside></div>';
}
function arcadePrizes130(){
 const d=arcadeState130(),renderPrize=p=>{
  const owned=arcadeOwned130(p),enough=d.tokens>=p.cost,ready=!owned&&enough&&!arcadePending130;
  const kind=p.style?'Cosmético permanente':'Suprimento de aventura',status=owned?'Já conquistado':enough?'Disponível para resgate':'Faltam '+fmt(p.cost-d.tokens)+' fichas';
  return '<article class="arcade-prize-card132 '+(p.style?'cosmetic132':'supply132')+'"><div class="arcade-prize-art132 '+(['frame','wing'].includes(p.id)?'frame132':p.id==='scene'?'scene132':p.id==='nara'?'portrait132':'item132')+'">'+(['frame','wing'].includes(p.id)?'<div class="arcade-frame-preview132"><img src="'+p.image+'" alt="Prévia da moldura '+esc(p.name)+'"></div>':'<img src="'+p.image+'" alt="'+esc(p.name)+'">')+'</div><div class="arcade-prize-info132"><span class="arcade-prize-kind132">'+kind+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.desc)+'</p><div class="arcade-prize-price132"><span>'+icon65('trophy',25)+'<strong>'+p.cost+'</strong> fichas</span><small>'+status+'</small></div><button class="arcade-redeem132" data-act="arcadeRedeem130" data-id="'+p.id+'" '+(!ready?'disabled':'')+'>'+(owned?'Resgatado':arcadePending130?'Aguarde…':'Resgatar prêmio')+'</button></div></article>';
 };
 return '<section class="arcade-vault130"><div class="arcade-vault-title130"><div><span class="eyebrow">BALCÃO DE PRÊMIOS</span><h2>Resgate suas fichas</h2><p>Escolha uma recompensa e personalize sua jornada.</p></div><div class="arcade-wallet132">'+icon65('trophy',30)+'<span><small>Seu saldo</small><b>'+fmt(d.tokens)+' fichas</b></span></div></div><div class="arcade-prize-heading132"><span>01</span><div><h3>Coleção exclusiva</h3><p>Retratos, molduras e cenário.</p></div></div><div class="arcade-prizes130 arcade-cosmetics132">'+ARCADE_PRIZES130.filter(p=>p.style).map(renderPrize).join('')+'</div><div class="arcade-prize-heading132"><span>02</span><div><h3>Suprimentos</h3><p>Prêmios que podem ser resgatados novamente.</p></div></div><div class="arcade-prizes130 arcade-supplies132">'+ARCADE_PRIZES130.filter(p=>p.item).map(renderPrize).join('')+'</div><p class="arcade-prize-note132">Cosméticos são permanentes. Nenhum prêmio é necessário para avançar ou completar a Pokédex.</p></section>';
}
function arcadeName132(){return esc(state.profile?.name||'treinador');}
function arcadeTip132(text){return '<div class="arcade-guide132"><img src="assets/ui/arcade132/ia.webp" alt="IA"><div class="arcade-speech132"><b>IA · Mestre dos jogos</b><p>Oi, '+arcadeName132()+'! '+esc(text)+'</p></div></div>';}
function arcadeHub132(){
 const d=arcadeState130(),cards=[
 ['slots','Rolos do Vale','COMBINAÇÕES · 3 ROLOS','Gire os rolos e descubra as combinações.','₽ 2.500 por rodada','assets/ui/arcade130/crest.svg','slots132'],
 ['flight','Voo dos Ecos','VOO · REFLEXOS','Ajude Pidgeot a atravessar os arcos do Vale.','₽ 1.000 · 1 ficha por voo','assets/ui/arcade134/pidgeot-card.webp','flight132'],
 ...([['memory','Memória da Clefairy','MEMÓRIA · SEQUÊNCIAS','Memorize os quatro símbolos e repita a sequência.','₽ 1.000 · 1 ficha por partida','assets/ui/arcade132/clefairy.png','memory132'],['snack','Lanche do Snorlax','COLETA · REFLEXOS','Pegue frutas com a boca e evite os brócolis.','₽ 1.000 · 1 ficha por partida','assets/ui/arcade134/snorlax-card.webp','snack132card'],['runner','Corrida dos Rattata','CORRIDA · REFLEXOS','Salte raízes e pedras enquanto a trilha acelera.','₽ 1.000 · 1 ficha por partida','assets/ui/arcade134/rattata-card.webp','runner132card'],['defense','Duelo da Fortaleza','DUELO · ESTRATÉGIA','Endureça com Metapod e enfrente Kakuna.','₽ 1.000 · 1–3 fichas','assets/ui/arcade134/defense-card.webp','defense134card']].filter(c=>window.arcadeMiniGames132?.includes(c[0])))];
 return '<section class="arcade-hub132"><div class="arcade-host132"><img src="assets/ui/arcade132/ia.webp" alt="IA, mestre da Central"><div><span class="eyebrow">IA · MESTRE DOS MINIGAMES</span><h2>Bem-vindo à Central de Minigames!</h2><blockquote>“Oi, '+arcadeName132()+'! Sou IA, mestre dos jogos e fã de tecnologia. Sua equipe continua explorando o Vale enquanto você relaxa. Escolha um jogo e eu te ensino!”</blockquote><small>Os jogos são opcionais e usam somente moedas fictícias da jornada.</small></div></div><div class="arcade-hub-title132"><h2>Escolha seu jogo</h2><span>'+icon65('trophy',25)+' <b>'+fmt(d.tokens)+'</b> fichas</span></div><div class="arcade-gamecards132">'+cards.map(([id,n,tag,desc,meta,img,cls])=>'<button class="arcade-gamecard132 '+cls+'" data-act="arcadeSection130" data-id="'+id+'"><div class="arcade-gamecard-art132"><img src="'+img+'" alt=""></div><div class="arcade-gamecard-copy132"><span class="eyebrow">'+tag+'</span><h3>'+n+'</h3><p>'+desc+'</p><span class="arcade-game-meta132">'+meta+' <b>Jogar ›</b></span></div></button>').join('')+'</div><button class="arcade-prize-link132" data-act="arcadeSection130" data-id="prizes"><div>'+icon65('treasure',48)+'</div><div><span class="eyebrow">BALCÃO DE PRÊMIOS</span><h3>Troque suas fichas</h3><p>Retratos, molduras, cenários e suprimentos.</p></div><b>Ver prêmios ›</b></button><p class="arcade-prize-note132">Nenhum prêmio bloqueia o progresso ou a Pokédex.</p></section>';
}
function minigamesPage130(){
 const d=arcadeState130(),hub=arcadeSection130==='hub',keys={slots:['Rolos do Vale','Puxe a alavanca ao lado dos rolos. Confira os três símbolos da linha central; até sem combinação você ganha uma ficha.'],flight:['Voo dos Ecos','Pidgeot é seu piloto. Toque ou pressione Espaço para subir e atravesse os arcos. Cada voo concluído vale uma ficha.'],prizes:['Balcão de Prêmios','Escolha um prêmio e resgate com suas fichas.'],memory:['Memória da Clefairy','Observe os símbolos brilharem e toque neles na mesma ordem. Sem pressa para responder!'],snack:['Lanche do Snorlax','Mova Snorlax para apanhar as frutas diretamente com a boca. Evite os brócolis!'],runner:['Corrida dos Rattata','Toque ou pressione Espaço para saltar. A corrida acelera em quatro ritmos, então acompanhe os obstáculos!'],defense:['Duelo da Fortaleza','Segure Espaço ou o botão Endurecer antes da pedra cair. Solte para recuperar energia. Ganhe até três fichas.']},page=keys[arcadeSection130]||keys.memory;
 return title(hub?'Central de Minigames':page[0],'Uma pausa para você. A sua equipe continua a jornada.','ATIVIDADES · VALE DOS ECOS')+'<section class="arcade130">'+(hub?arcadeHub132():'<div class="arcade-subhead132"><button data-act="arcadeSection130" data-id="hub">‹ Voltar à Central</button><span>'+icon65('trophy',25)+' <b>'+fmt(arcadeSection130==='slots'?arcadeVisualTokens130():d.tokens)+'</b> fichas</span></div>'+(arcadeSection130==='slots'?'':arcadeTip132(page[1]))+(arcadeSection130==='slots'?arcadeSlots130():arcadeSection130==='prizes'?arcadePrizes130():window.arcadeMiniGames132?.includes(arcadeSection130)&&typeof window.arcadeMiniPanel132==='function'?window.arcadeMiniPanel132(arcadeSection130):arcadeSection130==='flight'&&typeof window.flightPanel130==='function'?window.flightPanel130():''))+'<div class="arcade-foot130"><span>Jogadas nos rolos: <b>'+fmt(d.spins)+'</b></span><span>Partidas de habilidade: <b>'+fmt(d.games)+'</b></span><span>Moedas utilizadas: <b>₽ '+fmt(d.spent)+'</b></span><span>Fichas ganhas: <b>'+fmt(d.earned)+'</b></span></div></section>';
}
window.arcadeReturnHub132=function(){if(tab==='minigames'){arcadeCancelQueue130();arcadeSection130='hub';render();}};
const arcadePaintBase130=updatePanel30;
updatePanel30=function(el,html,cache=true){
 if(el?.id==='main'&&tab==='minigames'&&arcadeSection130==='slots'&&((arcadeAnimating130&&el.querySelector?.('.arcade-reels130.rolling130'))||window.arcadeLeverDragging134?.()))return;
 const result=arcadePaintBase130(el,html,cache);if(el?.id==='main'&&tab==='minigames'){if(arcadeSection130==='slots')window.arcadeLeverBind134?.();window.arcadeMiniFunds165?.();}return result;
};
window.arcadeLeverTrigger134=el=>tab==='minigames'&&arcadeSection130==='slots'&&arcadeRequest130('spin');
const arcadeActionBase130=action;
action=function(el){
 const a=el?.dataset?.act,id=el?.dataset?.id;
 if(a==='arcadeSection130'&&['hub','slots','flight','prizes','memory','snack','runner','defense'].includes(id)){if(arcadeSection130!==id){arcadeLeave130();arcadeSection130=id;render();if(window.arcadeMiniGames132?.includes(id)&&typeof window.arcadeMiniOpen132==='function')window.arcadeMiniOpen132(id);else if(id==='flight'&&typeof window.flightAction130==='function')window.flightAction130({dataset:{act:'flightOpen130'}});}return true;}
 if(a==='arcadeMiniOpen132')return tab==='minigames'&&window.arcadeMiniOpen132?.(id);
 if(a==='arcadeSpin130')return tab==='minigames'&&arcadeSection130==='slots'&&arcadeRequest130('spin');
 if(a==='arcadeRedeem130')return tab==='minigames'&&arcadeSection130==='prizes'&&arcadeRequest130('prize',id);
 if(tab==='minigames'&&arcadeSection130==='flight'&&a==='flightOpen130'&&window.arcadeMiniGames132?.includes('flight'))return window.arcadeMiniOpen132?.('flight');
 if(tab==='minigames'&&arcadeSection130==='flight'&&typeof window.flightAction130==='function'&&window.flightAction130(el))return true;
 return arcadeActionBase130(el);
};
const arcadeNavBase130=navigate77;
navigate77=function(next){if(next!=='minigames'){arcadeLeave130();arcadeSection130='hub';}return arcadeNavBase130(next);};
window.PokemonLacosArcade130={draw:arcadeDraw130,pay:arcadePay130,spin:arcadeSpin130,redeem:arcadeRedeem130,page:minigamesPage130,prizes:ARCADE_PRIZES130,symbols:ARCADE_SYMBOLS130};

// Wake requests immediately after a real safe checkpoint; polling remains a fallback.
const arcadeSave165=save;save=function(...args){const r=arcadeSave165(...args);if((arcadeEntry132||arcadePending130)&&arcadeCanSave130()){
 if(arcadeEntry132?.attempt){clearTimeout(arcadeEntryTimer132);arcadeEntryTimer132=setTimeout(arcadeEntry132.attempt,0);}
 if(arcadePending130?.check){clearTimeout(arcadeQueue130);arcadeQueue130=setTimeout(arcadePending130.check,0);}
 }return r;};
