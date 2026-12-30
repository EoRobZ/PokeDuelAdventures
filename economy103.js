'use strict';
// 1.0.3 — Economy of the Vale. One price source, protected starter prices, optional permanent cosmetics.
const ECONOMY_TIERS103=[
 {badges:0,label:'Aprendiz',subtitle:'Tarifa inicial protegida',supplies:1,stones:1,gear:1},
 {badges:1,label:'Explorador',subtitle:'Rotas em expansão',supplies:1.5,stones:2,gear:2.5},
 {badges:3,label:'Veterano',subtitle:'Expedições avançadas',supplies:2.5,stones:4,gear:5},
 {badges:5,label:'Mestre',subtitle:'Rotas de alto risco',supplies:3.75,stones:7,gear:8},
 {badges:7,label:'Desafiante da Liga',subtitle:'Suprimentos de elite',supplies:5,stones:10,gear:12},
 {badges:8,league:5,label:'Campeão do Vale',subtitle:'Entreposto de pós-jogo',supplies:6,stones:13,gear:15}
];
const ECONOMY_GROUP103={fireStone:'stones',waterStone:'stones',thunderStone:'stones',leafStone:'stones',moonStone:'stones',linkCable:'stones',powerCharm:'gear',guardCharm:'gear',speedCharm:'gear'};
const ECONOMY_BASE103=Object.freeze(Object.fromEntries(Object.entries(ITEMS).map(([id,entry])=>[id,entry.cost])));
function economyTier103(s=state){
 const badges=Number(s?.campaign?.badges)||0, league=Number(s?.campaign?.league)||0;
 for(let i=ECONOMY_TIERS103.length-1;i>=0;i--){const t=ECONOMY_TIERS103[i];if(badges>=t.badges&&league>=(t.league||0))return t;}return ECONOMY_TIERS103[0];
}
function economyPrice103(id,s=state){
 const base=ECONOMY_BASE103[id];if(!Number.isFinite(base)||base<=0)return 0;
 const tier=economyTier103(s),factor=tier[ECONOMY_GROUP103[id]||'supplies'];
 const tariff=factor===1?base:Math.round(base*factor/10)*10;
 return typeof projectSupplyPrice104==="function"?projectSupplyPrice104(id,tariff,s):tariff;
}
// The public legacy cost is read by every existing debit/quote: marketplace, quick buy, auto stock.
// Master Ball remains reward-only and retains zero as its informational cost.
for(const [key,entry] of Object.entries(ITEMS))if(ECONOMY_BASE103[key]>0)Object.defineProperty(entry,'cost',{configurable:true,enumerable:true,get:()=>economyPrice103(key)});
const ECONOMY_PREMIUM103=[
 {id:'chronicle103',kind:'frame',art:'chronicle103',name:'Brasão dos Cronistas',rarity:'Oficina de prestígio',color:'#a3ddcb',scene:'ecos102_arquivo.webp',price:35000,desc:'Prata envelhecida, bússola e jade lapidado; uma assinatura dos grandes viajantes.'},
 {id:'astral103',kind:'frame',art:'astral103',name:'Astrolábio Celestial',rarity:'Oficina de prestígio',color:'#aaa7fb',scene:'ecos64_planicie_noite.webp',price:150000,desc:'Órbitas de ametista, constelações e cristais azuis em filigrana lunar.'},
 {id:'sovereign103',kind:'frame',art:'sovereign103',name:'Trono do Vale',rarity:'Oficina de prestígio',color:'#f9d68c',scene:'ecos100_torre.webp',price:500000,desc:'Uma peça de alta joalheria com asas solares, rubis e o brasão da região.'}
];
// Register before any later boot/profile hook can normalize the owned cosmetic list.
for(const opt of ECONOMY_PREMIUM103)if(!style96ById.has(opt.id)){
 style96Items.push(opt);style96ById.set(opt.id,opt);
 if(!COSMETIC_SETS88[opt.kind].some(o=>o.id===opt.id))COSMETIC_SETS88[opt.kind].push({...opt,req:'style96-'+opt.id});
}
function economyTarget103(){
 const r=state.captureRules16||{};
 return [['ball','Ball'],['great','Great'],['ultra','Ultra']].reduce((sum,[id,cap])=>
  sum+Math.max(0,(Number(r['restock'+cap+'Target'])||0)-(Number(state.items[id])||0))*economyPrice103(id),0);
}
function healingBudget173(){
 const c=state.aiItems95||{};if(!c.enabled||!c.autoRestock)return 0;
 const keys=[];if(c.potions)keys.push([restockChoice105(),c.potionReserve+c.restockTarget]);
 if(c.medicines&&state.campaign?.badges>=3)keys.push(['fullHeal',c.medicineReserve+1]);
 return keys.reduce((n,[k,target])=>n+Math.max(0,target-(Number(state.items[k])||0))*(ITEMS[k]?.cost||0),0);
}
function economyPanel103(){
 const tier=economyTier103(),next=ECONOMY_TIERS103[ECONOMY_TIERS103.indexOf(tier)+1];
 const reserve=Math.max(0,Number(state.captureRules16?.restockReserve)||0);
 const basket=10*economyPrice103('ball')+5*economyPrice103('potion'),baseBasket=10*ECONOMY_BASE103.ball+5*ECONOMY_BASE103.potion;
 return '<section class="economy103" aria-label="Economia da jornada"><div class="economy-intro103"><span class="economy-mark103">'+icon65('coins',36)+'</span><div><span class="eyebrow">ENTREPOSTO DO VALE · FAIXA DE PREÇOS</span><h2>'+esc(tier.label)+'</h2><p>'+esc(tier.subtitle)+'. Os preços acompanham suas insígnias e a Liga, não o seu saldo. Nenhum item ou moeda já adquirida é retirado.</p><small>'+(next?'Próxima faixa: '+esc(next.label)+' · '+(next.league?'concluir a Liga':next.badges+' '+(next.badges===1?'insígnia':'insígnias'))+'.':'Faixa máxima alcançada.')+'</small></div><div class="economy-quote103"><small>POKÉ BOLA</small><b>₽ '+fmt(economyPrice103('ball'))+'</b><small>ULTRA BALL</small><b>₽ '+fmt(economyPrice103('ultra'))+'</b></div></div><div class="economy-basket103"><span>Cesta de campo · 10 Poké Bolas + 5 Poções</span><strong>₽ '+fmt(basket)+'</strong><small>Tarifa inicial: ₽ '+fmt(baseBasket)+'</small></div><div class="economy-foot103"><div><span class="eyebrow">REPOSIÇÃO AUTOMÁTICA</span><b>Reserva: ₽ '+fmt(reserve)+'</b><small>Na próxima reposição, se a jornada estiver ativa, faltam até <b>₽ '+fmt(captureBudget105())+'</b> em bolas e <b>₽ '+fmt(healingBudget173())+'</b> em cura, pelos preços atuais, antes de aplicar a reserva. Compras manuais continuam livres. A recuperação no Centro Pokémon é gratuita.</small><button class="mini" data-tab="settings">Ajustar compra automática ›</button></div><div><span class="eyebrow">LOJA DE ESTILO</span><b>Oficina de prestígio</b><small>Três molduras exclusivas com preços fixos. Compra voluntária, apenas visual, sem bônus de combate.</small><button data-tab="style" class="mini">Ver peças do ateliê ›</button></div></div></section>';
}
const economyBagBase103=bag;
bag=function(){const h=economyBagBase103();return h.includes('<div class="market-nav46"')?h.replace('<div class="market-nav46"',economyPanel103()+'<div class="market-nav46"'):h+economyPanel103();};
const economyStyleBase103=stylePage96;
stylePage96=function(){return economyStyleBase103();};
window.PokemonLacosEconomy103={price:economyPrice103,tier:economyTier103,target:economyTarget103,premium:()=>ECONOMY_PREMIUM103.map(x=>({id:x.id,price:x.price}))};
