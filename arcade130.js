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
 {id:'ia',name:'IA · Mestre dos jogos',desc:'Retrato exclusivo de treinador',cost:75,style:'arcadeIA167',image:'assets/ui/arcade132/ia.webp',artKind:'portrait'},
 {id:'jewel',name:'Jardim Lunar',desc:'Moldura de ametista e cristais',cost:50,style:'arcadeJewel167',image:'assets/ui/style96/frame-jewel167.svg',artKind:'frame'},
 {id:'fortress',name:'Escudo dos Ecos',desc:'Moldura de bronze, esmeralda e dourado',cost:55,style:'arcadeFortress167',image:'assets/ui/style96/frame-fortress167.svg',artKind:'frame'},
 {id:'champion167',name:'Pavilhão dos Campeões',desc:'Cenário exclusivo do cartão do treinador',cost:100,style:'arcadeChampion167',image:'assets/scenery/ecos167_pavilhao.webp',artKind:'scene'},
 {id:'balls167',name:'20 Poké Bolas',desc:'Suprimentos de captura',cost:5,item:'ball',qty:20,image:'assets/ui/icons65/ball.webp'},
 {id:'potions167',name:'10 Poções',desc:'Recuperação durante a aventura',cost:4,item:'potion',qty:10,image:'assets/ui/icons65/potion.webp'},
 {id:'antidote167',name:'5 Antídotos',desc:'Suprimentos contra veneno',cost:3,item:'antidote',qty:5,image:'assets/ui/icons65/antidote.webp'},
 {id:'burn167',name:'5 Curas de queimadura',desc:'Suprimentos contra queimaduras',cost:4,item:'burnHeal',qty:5,image:'assets/ui/icons65/burnHeal.webp'},
 {id:'ice167',name:'5 Curas de gelo',desc:'Suprimentos contra congelamento',cost:4,item:'iceHeal',qty:5,image:'assets/ui/icons65/iceHeal.webp'},
 {id:'fire167',name:'Pedra de Fogo',desc:'Evolução de espécies compatíveis',cost:20,item:'fireStone',qty:1,image:'assets/ui/icons65/fireStone.webp'},
 {id:'water167',name:'Pedra da Água',desc:'Evolução de espécies compatíveis',cost:20,item:'waterStone',qty:1,image:'assets/ui/icons65/waterStone.webp'},
 {id:'leaf167',name:'Pedra da Folha',desc:'Evolução de espécies compatíveis',cost:20,item:'leafStone',qty:1,image:'assets/ui/icons65/leafStone.webp'},
 {id:'thunder167',name:'Pedra do Trovão',desc:'Evolução de espécies compatíveis',cost:20,item:'thunderStone',qty:1,image:'assets/ui/icons65/thunderStone.webp'},
 {id:'moon167',name:'Pedra da Lua',desc:'Evolução de espécies compatíveis',cost:25,item:'moonStone',qty:1,image:'assets/ui/icons65/moonStone.webp'},
 {id:'greats',name:'10 Great Balls',desc:'Suprimentos de captura',cost:6,item:'great',qty:10,image:'assets/ui/icons65/great.webp'},
 {id:'ultras',name:'5 Ultra Balls',desc:'Suprimentos de captura',cost:10,item:'ultra',qty:5,image:'assets/ui/icons65/ultra.webp'},
 {id:'healing',name:'5 Hiper Poções',desc:'Suprimentos de recuperação',cost:7,item:'hyperPotion',qty:5,image:'assets/ui/icons65/hyperPotion.webp'},
 {id:'super',name:'10 Super Poções',desc:'Recuperação durante a aventura',cost:5,item:'superPotion',qty:10,image:'assets/ui/icons65/superPotion.webp'},
 {id:'status',name:'5 Curas Totais',desc:'Remova condições de status',cost:8,item:'fullHeal',qty:5,image:'assets/ui/icons65/fullHeal.webp'},
 {id:'awakening',name:'10 Despertadores',desc:'Suprimentos contra sono',cost:4,item:'awakening',qty:10,image:'assets/ui/icons65/awakening.webp'}
].map(Object.freeze));
const ARCADE_ROLL_LIMIT167=12,ARCADE_ROLL_GAP167=20000,ARCADE_SKILL_GAP167=12000;
const ARCADE_SKILL167=Object.freeze({
 memory:{max:10,thresholds:[[70,2],[170,3],[300,5],[600,7],[1000,10]],unit:'pontos'},
 flight:{max:10,thresholds:[[2,2],[5,3],[9,4],[14,6],[22,8],[35,10]],unit:'portais'},
 snack:{max:8,thresholds:[[60,2],[120,3],[200,4],[320,6],[450,8]],unit:'pontos'},
 runner:{max:6,thresholds:[[5,2],[12,3],[20,4],[30,5],[40,6]],unit:'pontos'},
 defense:{max:7,thresholds:[[50,1],[100,2],[180,3],[270,4]],unit:'pontos'}
});
function arcadeMaxReward167(kind){return ARCADE_SKILL167[kind]?.max||1;}
function arcadeSkillReward167(kind,score,base=1){
 const q=ARCADE_SKILL167[kind];if(!q||!Number.isSafeInteger(score)||score<0||score>1000000||!Number.isSafeInteger(base)||base<1||base>(kind==='defense'?3:1))return 0;
 if(kind==='defense'&&(score>360||base===3&&score!==360))return 0;
 let reward=kind==='defense'?0:1;for(const [n,v] of q.thresholds)if(score>=n)reward=v;
 return kind==='defense'?Math.min(q.max,reward+base):reward;
}
function arcadeRewardRange167(kind){return '1–'+arcadeMaxReward167(kind)+' fichas';}
function arcadeRewardGuide167(kind){const q=ARCADE_SKILL167[kind];if(!q)return '';return '<details class="arcade-reward-guide167"><summary>Premiação por desempenho · '+arcadeRewardRange167(kind)+'</summary><div><b>Participação: +1 ficha ao concluir.</b> '+(kind==='defense'?'Vitória +1 · 12 defesas perfeitas +1; bônus adicionais pelos pontos:':'A recompensa total aumenta conforme a pontuação:')+'<div class="arcade-thresholds167">'+q.thresholds.map(([n,v])=>'<span>'+n+' '+q.unit+' <b>'+(kind==='defense'?'+':'')+v+' fichas</b></span>').join('')+'</div></div></details>';}
function arcadeRowAmount167(row){if(!row)return 0;const p=row.proof;return p?(p.v===167&&arcadeSkillReward167(row.kind,p.score,p.base)===row.amount?row.amount:0):arcadeRewardAmount134(row.kind,row.amount??1);}
function arcadeClock167(v){return Number.isSafeInteger(v)&&v>=0?v:0;}
function arcadeRoll167(s=state,now=Date.now()){
 const d=s.arcade130||{},today=day37(new Date(now)),date=typeof d.rollDay167==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.rollDay167)&&d.rollDay167>today?d.rollDay167:today;
 const count=d.rollDay167===date?arcadeInt130(d.rollCount167,ARCADE_ROLL_LIMIT167):0;
 return {day:date,count,left:ARCADE_ROLL_LIMIT167-count,wait:d.rollAt167?Math.max(0,Math.min(ARCADE_ROLL_GAP167,arcadeClock167(d.rollAt167)+ARCADE_ROLL_GAP167-now)):0};
}
function arcadeSkillWait167(s=state,now=Date.now()){const at=arcadeClock167(s.arcade130?.skillAt167);return at?Math.max(0,Math.min(ARCADE_SKILL_GAP167,at+ARCADE_SKILL_GAP167-now)):0;}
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
 s.arcade130={schema:1,tokens:arcadeInt130(r.tokens),spins:arcadeInt130(r.spins,Number.MAX_SAFE_INTEGER),spent:arcadeInt130(r.spent,Number.MAX_SAFE_INTEGER),earned:arcadeInt130(r.earned,Number.MAX_SAFE_INTEGER),redeemed,last,rollDay167:typeof r.rollDay167==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.rollDay167)?r.rollDay167:'',rollCount167:arcadeInt130(r.rollCount167,ARCADE_ROLL_LIMIT167),rollAt167:arcadeClock167(r.rollAt167),skillAt167:arcadeClock167(r.skillAt167),flightClaims:[...new Set((Array.isArray(r.flightClaims)?r.flightClaims:[]).filter(x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x)))].slice(-256),tickets:(Array.isArray(r.tickets)?r.tickets:[]).filter(x=>x&&typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x.id)&&['flight','memory','snack','fishing','runner','aim','defense'].includes(x.kind)).slice(-256).map(x=>({id:x.id,kind:x.kind,...(x.v===167?{v:167}:{})})),flights:arcadeInt130(r.flights,Number.MAX_SAFE_INTEGER),games:arcadeInt130(r.games,Number.MAX_SAFE_INTEGER)};return s;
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
 const wait=arcadeSkillWait167();if(wait)return 'Próxima partida em '+Math.ceil(wait/1000)+'s. Nenhum ingresso foi cobrado.';
 const reserved=arcadeReserved167(state);
 if(arcadeState130().tokens+reserved+arcadeMaxReward167(kind)>ARCADE_CAP130)return 'Limite de fichas atingido. Resgate um prêmio antes de jogar.';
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
  const ok=arcadeTransaction130(()=>{state.money=balance;d.spent=Math.min(Number.MAX_SAFE_INTEGER,d.spent+ARCADE_TICKET132);d.tickets.push({id,kind,v:167});d.tickets=d.tickets.slice(-256);d.skillAt167=Date.now();},s=>s.money===balance&&s.arcade130?.tickets?.some(x=>x.id===id&&x.kind===kind));
  arcadeCancelEntry132();if(ok)start();else denied('Não foi possível salvar. Nenhuma moeda gasta.');
 }
 q.attempt=attempt;attempt();return true;
}
function arcadePendingRewards132(){try{const r=JSON.parse(localStorage.getItem(ARCADE_REWARD_QUEUE132)||'[]');return Array.isArray(r)?r.filter(x=>x&&typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x.id)&&typeof x.owner==='string'&&arcadeRowAmount167(x)).slice(-128):[];}catch(_){return [];}}
function arcadeReserved167(s=state){return arcadePendingRewards132().filter(x=>x.owner===s?.profile?.id&&!arcadeState130(s).flightClaims.includes(x.id)).reduce((sum,x)=>sum+arcadeRowAmount167(x),0);}
function arcadeWriteRewards132(rows){try{const raw=JSON.stringify(rows);localStorage.setItem(ARCADE_REWARD_QUEUE132,raw);return localStorage.getItem(ARCADE_REWARD_QUEUE132)===raw;}catch(_){return false;}}
function arcadeCredit132(row){
 const amount=arcadeRowAmount167(row);if(!amount)return 'failed';
 const d=arcadeState130();if(d.flightClaims.includes(row.id))return 'duplicate';
 const ticket=d.tickets.find(x=>x.id===row.id&&x.kind===row.kind);if(!ticket||row.proof&&ticket.v!==167)return 'failed';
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
  if(result==='credited'){const amount=arcadeRowAmount167(row);notify('Partida concluída · +'+amount+' '+(amount===1?'ficha':'fichas')+'!');}
  if(typeof window.flightRewardStatus132==='function'&&row.kind==='flight')window.flightRewardStatus132(row.id,result);
  if(typeof window.arcadeMiniRewardStatus132==='function')window.arcadeMiniRewardStatus132(row.id,result,row.amount??1);
  rows=rows.filter(x=>x.id!==row.id||x.owner!==row.owner);arcadeWriteRewards132(rows);
 }
 if(retry&&arcadeRewardTimer132===null)arcadeRewardTimer132=setTimeout(arcadeFlush132,500);
}
function arcadeComplete132(kind,id,amount=1,proof=null){
 if(!arcadeRowAmount167({kind,amount,proof}))return 'failed';
 const owner=state?.profile?.id;if(!owner||!state.team?.length||SAVE99.blocked)return 'failed';
 const d=arcadeState130();if(d.flightClaims.includes(id))return 'duplicate';
 const rows=arcadePendingRewards132();if(rows.some(x=>x.owner===owner&&x.id===id))return 'pending';
 const row={id,kind,owner,amount,...(proof?{proof}:{})},result=arcadeCredit132(row);if(result!=='pending')return result;
 if(rows.length>=128||!arcadeWriteRewards132([...rows,row]))return 'failed';
 if(arcadeRewardTimer132===null)arcadeRewardTimer132=setTimeout(arcadeFlush132,500);return 'pending';
}
window.arcadeAwardFlight132=(id,score)=>{if(!Number.isSafeInteger(score)||score<0)return 'failed';const t=arcadeState130().tickets.find(x=>x.id===id&&x.kind==='flight');return t?.v===167?arcadeComplete132('flight',id,arcadeSkillReward167('flight',score),{v:167,score,base:1}):arcadeComplete132('flight',id);};
window.arcadeBuyTicket132=arcadeBuyTicket132;window.arcadeTicketId132=arcadeTicketId132;window.arcadeTicketCan132=arcadeTicketCan132;
setInterval(()=>{if(arcadeRewardTimer132===null&&arcadePendingRewards132().some(x=>x.owner===state?.profile?.id)&&!SAVE99.blocked&&arcadeState130().tokens<ARCADE_CAP130)arcadeFlush132();},3000);

function arcadeReserve130(){return Math.max(0,careReserve93());}
function arcadeSpinReason165(s=state){
 if(!s?.team?.length)return 'Inicie sua jornada antes de jogar.';
 if(SAVE99.blocked)return 'Seu save está protegido. Confira Configurações; nenhuma moeda foi gasta.';
 if((s.campaign?.badges||0)<1)return 'Disponível após a primeira insígnia.';
 if(s.money<ARCADE_COST130)return 'Saldo insuficiente: faltam ₽ '+fmt(ARCADE_COST130-s.money)+' para girar (rodada ₽ '+fmt(ARCADE_COST130)+').';
 const roll=arcadeRoll167(s);if(!roll.left)return 'Limite diário de '+ARCADE_ROLL_LIMIT167+' rodadas atingido. Os jogos de habilidade continuam disponíveis.';
 if(roll.wait)return 'Próxima rodada em '+Math.ceil(roll.wait/1000)+'s.';
 if(arcadeState130(s).tokens+arcadeReserved167(s)>ARCADE_CAP130-100)return 'Resgate fichas antes de jogar: limite de segurança.';
 return '';
}
function arcadeCanSpin130(s=state){return !arcadeSpinReason165(s);}
function arcadeSpin130(rng=Math.random){
 if(arcadeAnimating130||!arcadeCanSpin130()||!arcadeCanSave130())return false;
 const roll=arcadeRoll167(),now=Date.now(),draw=arcadeDraw130(rng),before=arcadeState130().tokens,spins=arcadeState130().spins;
 if(!arcadeTransaction130(()=>{
  const d=arcadeState130();state.money-=ARCADE_COST130;d.tokens+=draw.pay;d.spins=Math.min(Number.MAX_SAFE_INTEGER,d.spins+1);d.spent=Math.min(Number.MAX_SAFE_INTEGER,d.spent+ARCADE_COST130);d.earned=Math.min(Number.MAX_SAFE_INTEGER,d.earned+draw.pay);d.last=draw;d.rollDay167=roll.day;d.rollCount167=roll.count+1;d.rollAt167=now;
 },s=>s.arcade130?.tokens===before+draw.pay&&s.arcade130.spins===Math.min(Number.MAX_SAFE_INTEGER,spins+1)&&s.arcade130.rollDay167===roll.day&&s.arcade130.rollCount167===roll.count+1&&s.arcade130.rollAt167===now&&JSON.stringify(s.arcade130.last)===JSON.stringify(draw)))return false;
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
 const roll=arcadeRoll167(),blockedReason=arcadeSpinReason165(),reason=blockedReason||'Até 12 rodadas por dia, com intervalo de 20s. Fichas não podem ser trocadas por dinheiro.';
 const outcome=anim?'Sorteando os rolos…':waiting?'Aguardando checkpoint da aventura · nada foi debitado':!d.last?'Alinhe os símbolos na linha central':d.last.pay?'Resultado: +'+d.last.pay+' '+(d.last.pay===1?'ficha':'fichas')+(d.last.pay===1?' · participação':''):'Resultado anterior · sem combinação';
 return '<div class="arcade-floor130"><div class="arcade-machine130"><div class="arcade-lights130"></div><div class="arcade-marquee130"><span>✦ CENTRAL DE MINIGAMES ✦</span><h2>Rolos do Vale</h2><div class="arcade-dials130"><div><small>SALDO DA JORNADA</small><b>₽ '+fmt(state.money)+'</b></div><div><small>FICHAS</small><b>'+icon65('trophy',25)+' '+fmt(arcadeVisualTokens130())+'</b></div></div></div><div class="arcade-machine-guide133">'+arcadeTip132('Puxe a alavanca ao lado dos rolos. Confira os três símbolos da linha central; até sem combinação você ganha uma ficha.')+'</div><div class="arcade-machine-bay133"><div class="arcade-reels130 '+(anim?'rolling130':'')+'" aria-label="Três rolos, linha central válida">'+r.map((id,i)=>{const k=ARCADE_SYMBOLS130.findIndex(x=>x.id===id);return '<div class="arcade-reel130" style="--delay130:'+(i*100)+'ms"><div class="arcade-strip130">'+arcadeIcon130(ARCADE_SYMBOLS130[(k+5)%6].id,'arcade-side130')+arcadeIcon130(id,'arcade-center130')+arcadeIcon130(ARCADE_SYMBOLS130[(k+1)%6].id,'arcade-side130')+'</div></div>';}).join('')+'<div class="arcade-payline130" aria-hidden="true"></div></div>'+(window.arcadeLeverMarkup134?window.arcadeLeverMarkup134({disabled:!can||anim||waiting,anim,waiting,cost:ARCADE_COST130}):'<button type="button" class="arcade-lever133 '+(anim?'pulled133':'')+'" data-act="arcadeSpin130" aria-label="Puxar alavanca · ₽ '+fmt(ARCADE_COST130)+'" title="Puxar alavanca" '+(!can||anim||waiting?'disabled':'')+'><span class="arcade-lever-socket133"><span class="arcade-lever-arm133"><i></i></span></span><span class="arcade-lever-label133">PUXAR</span></button>')+'</div><div class="arcade-funds165 '+(blockedReason?'blocked165':'')+'" role="status">'+esc(blockedReason||arcadeFunds165(ARCADE_COST130))+' · '+roll.left+'/'+ARCADE_ROLL_LIMIT167+' rodadas hoje'+'</div><div class="arcade-result130 '+(!anim&&!waiting&&d.last?.pay?'success130':'')+'" role="status">'+esc(outcome)+'</div>'+(window.arcadeLeverMarkup134?'':'<div class="arcade-price133"><span>VALOR DA RODADA</span><strong>₽ '+fmt(ARCADE_COST130)+'</strong></div>')+'<p class="arcade-rule130">'+esc(reason)+'</p></div><aside class="arcade-payout130"><span class="eyebrow">GUIA DE COMBINAÇÕES</span><h3>Tabela de fichas</h3><p>Apenas a linha central conta. Cada combinação rende a quantidade indicada.</p>'+ARCADE_SYMBOLS130.slice().reverse().map(s=>'<div class="arcade-payrow130"><span class="arcade-payicons130">'+arcadeIcon130(s.id)+arcadeIcon130(s.id)+arcadeIcon130(s.id)+'</span><b>+'+s.triple+' <small>fichas</small></b></div>').join('')+'<div class="arcade-payrow130"><span>Dois símbolos iguais</span><b>+2 <small>fichas</small></b></div><p class="muted">Sem combinação: +1 ficha de participação. Somente moedas do jogo; não há dinheiro real, compra de fichas nem conversão em moedas.</p></aside></div>';
}
let arcadePrizeFilter167='cosmetic';
function arcadePrizes130(){
 const d=arcadeState130(),renderPrize=p=>{
  const owned=arcadeOwned130(p),enough=d.tokens>=p.cost,ready=!owned&&enough&&!arcadePending130;
  const kind=p.style?'Cosmético permanente':'Suprimento de aventura',status=owned?'Já conquistado':enough?'Disponível para resgate':'Faltam '+fmt(p.cost-d.tokens)+' fichas';
  return '<article class="arcade-prize-card132 '+(p.style?'cosmetic132':'supply132')+'"><div class="arcade-prize-art132 '+(p.artKind?p.artKind+'132':['frame','wing'].includes(p.id)?'frame132':p.id==='scene'?'scene132':p.id==='nara'?'portrait132':'item132')+'">'+((p.artKind==='frame'||['frame','wing'].includes(p.id))?'<div class="arcade-frame-preview132"><img src="'+p.image+'" alt="Prévia da moldura '+esc(p.name)+'"></div>':'<img src="'+p.image+'" alt="'+esc(p.name)+'">')+'</div><div class="arcade-prize-info132"><span class="arcade-prize-kind132">'+kind+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.desc)+'</p><div class="arcade-prize-price132"><span>'+icon65('trophy',25)+'<strong>'+p.cost+'</strong> fichas</span><small>'+status+'</small></div><button class="arcade-redeem132" data-act="arcadeRedeem130" data-id="'+p.id+'" '+(!ready?'disabled':'')+'>'+(owned?'Resgatado':arcadePending130?'Aguarde…':'Resgatar prêmio')+'</button></div></article>';
 };
 const groups=[['cosmetic','Personalização',ARCADE_PRIZES130.filter(p=>p.style)],['supplies','Captura e cura',ARCADE_PRIZES130.filter(p=>p.item&&!/Stone$/.test(p.item))],['evolution','Evolução',ARCADE_PRIZES130.filter(p=>p.item&&/Stone$/.test(p.item))]],group=groups.find(x=>x[0]===arcadePrizeFilter167)||groups[0];
 return '<section class="arcade-vault130"><div class="arcade-vault-title130"><div><span class="eyebrow">BALCÃO DE PRÊMIOS</span><h2>Resgate suas fichas</h2><p>Escolha uma recompensa e personalize sua jornada.</p></div><div class="arcade-wallet132">'+icon65('trophy',30)+'<span><small>Seu saldo</small><b>'+fmt(d.tokens)+' fichas</b></span></div></div><nav class="arcade-prize-tabs167" aria-label="Categorias de prêmios">'+groups.map(([id,name,list])=>'<button data-act="arcadePrizeFilter167" data-id="'+id+'" aria-pressed="'+(id===group[0])+'">'+name+' <small>'+list.length+'</small></button>').join('')+'</nav><div class="arcade-prizes130 '+(group[0]==='cosmetic'?'arcade-cosmetics132':'arcade-supplies132')+'">'+group[2].map(renderPrize).join('')+'</div><p class="arcade-prize-note132">Cosméticos são permanentes; suprimentos podem ser resgatados novamente. Nenhum prêmio exige dinheiro real ou impede o avanço da Pokédex.</p></section>';
}
function arcadeName132(){return esc(state.profile?.name||'treinador');}
function arcadeTip132(text){return '<div class="arcade-guide132"><img src="assets/ui/arcade132/ia.webp" alt="IA"><div class="arcade-speech132"><b>IA · Mestre dos jogos</b><p>Oi, '+arcadeName132()+'! '+esc(text)+'</p></div></div>';}
function arcadeHub132(){
 const d=arcadeState130(),cards=[
 ['slots','Rolos do Vale','COMBINAÇÕES · 3 ROLOS','Gire os rolos e descubra as combinações.','₽ 2.500 · 12 rodadas/dia','assets/ui/arcade130/crest.svg','slots132'],
 ['flight','Voo dos Ecos','VOO · REFLEXOS','Ajude Pidgeot a atravessar os arcos do Vale.','₽ 1.000 · 1–10 fichas','assets/ui/arcade134/pidgeot-card.webp','flight132'],
 ...([['memory','Memória da Clefairy','MEMÓRIA · SEQUÊNCIAS','Memorize os quatro símbolos e repita a sequência.','₽ 1.000 · 1–10 fichas','assets/ui/arcade132/clefairy.png','memory132'],['snack','Lanche do Snorlax','COLETA · REFLEXOS','Pegue frutas com a boca e evite os brócolis.','₽ 1.000 · 1–8 fichas','assets/ui/arcade134/snorlax-card.webp','snack132card'],['runner','Corrida dos Rattata','CORRIDA · REFLEXOS','Salte raízes e pedras enquanto a trilha acelera.','₽ 1.000 · 1–6 fichas','assets/ui/arcade134/rattata-card.webp','runner132card'],['defense','Duelo da Fortaleza','DUELO · ESTRATÉGIA','Endureça com Metapod e enfrente Kakuna.','₽ 1.000 · 1–7 fichas','assets/ui/arcade134/defense-card.webp','defense134card']].filter(c=>window.arcadeMiniGames132?.includes(c[0])))];
 return '<section class="arcade-hub132"><div class="arcade-host132"><img src="assets/ui/arcade132/ia.webp" alt="IA, mestre da Central"><div><span class="eyebrow">IA · MESTRE DOS MINIGAMES</span><h2>Bem-vindo à Central de Minigames!</h2><blockquote>“Oi, '+arcadeName132()+'! Sou IA, mestre dos jogos e fã de tecnologia. Sua equipe continua explorando o Vale enquanto você relaxa. Escolha um jogo e eu te ensino!”</blockquote><small>Jogos de habilidade rendem mais fichas conforme seu desempenho. Só usamos moedas fictícias da jornada.</small></div></div><div class="arcade-hub-title132"><h2>Escolha seu jogo</h2><span>'+icon65('trophy',25)+' <b>'+fmt(d.tokens)+'</b> fichas</span></div><div class="arcade-gamecards132">'+cards.map(([id,n,tag,desc,meta,img,cls])=>'<button class="arcade-gamecard132 '+cls+'" data-act="arcadeSection130" data-id="'+id+'"><div class="arcade-gamecard-art132"><img src="'+img+'" alt=""></div><div class="arcade-gamecard-copy132"><span class="eyebrow">'+tag+'</span><h3>'+n+'</h3><p>'+desc+'</p><span class="arcade-game-meta132">'+meta+' <b>Jogar ›</b></span></div></button>').join('')+'</div><button class="arcade-prize-link132" data-act="arcadeSection130" data-id="prizes"><div>'+icon65('treasure',48)+'</div><div><span class="eyebrow">BALCÃO DE PRÊMIOS</span><h3>Troque suas fichas</h3><p>Retratos, molduras, cenários e suprimentos.</p></div><b>Ver prêmios ›</b></button><p class="arcade-prize-note132">Nenhum prêmio bloqueia o progresso ou a Pokédex.</p></section>';
}
function minigamesPage130(){
 const d=arcadeState130(),hub=arcadeSection130==='hub',keys={slots:['Rolos do Vale','Puxe a alavanca ao lado dos rolos. Confira os três símbolos da linha central; até sem combinação você ganha uma ficha.'],flight:['Voo dos Ecos','Pidgeot é seu piloto. Toque ou pressione Espaço para subir e atravesse os arcos. Quanto mais portais, mais fichas você ganha.'],prizes:['Balcão de Prêmios','Escolha um prêmio e resgate com suas fichas.'],memory:['Memória da Clefairy','Observe os símbolos brilharem e toque neles na mesma ordem. Sem pressa para responder!'],snack:['Lanche do Snorlax','Mova Snorlax para apanhar as frutas diretamente com a boca. Evite os brócolis!'],runner:['Corrida dos Rattata','Toque ou pressione Espaço para saltar. A corrida acelera em quatro ritmos, então acompanhe os obstáculos!'],defense:['Duelo da Fortaleza','Segure Espaço ou o botão Endurecer antes da pedra cair. Solte para recuperar energia. Ganhe até sete fichas por desempenho.']},page=keys[arcadeSection130]||keys.memory;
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
 if(a==='arcadePrizeFilter167'&&tab==='minigames'&&arcadeSection130==='prizes'&&['cosmetic','supplies','evolution'].includes(id)){arcadePrizeFilter167=id;render();return true;}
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

let arcadeClockPaint167='';
setInterval(()=>{if(tab!=='minigames')return;window.arcadeMiniFunds165?.();if(arcadeSection130!=='slots'||arcadeAnimating130||arcadePending130||window.arcadeLeverDragging134?.())return;const key=arcadeSpinReason165()+'|'+arcadeRoll167().left;if(key!==arcadeClockPaint167){arcadeClockPaint167=key;render();}},500);
