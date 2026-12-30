'use strict';
// Ateliê do Vale — pure cosmetics. No ITEMS entries, stats or combat effects.
const stylePath96='assets/ui/style96/';
const style96Items=[
 {id:'arcadeIA167',kind:'look',art:'ia167',name:'IA · Mestre dos jogos',rarity:'Central de Minigames',painted:true,path:'assets/ui/arcade132/ia.webp',color:'#f2bd67',scene:'ecos130_arcade.webp',goal:'Resgate na Central de Minigames por 75 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('ia'),desc:'O anfitrião inventor da Central de Jogos.'},
 {id:'arcadeJewel167',kind:'frame',art:'jewel167',name:'Jardim Lunar',rarity:'Central de Minigames',color:'#dbb9f4',scene:'ecos64_bosque_noite.webp',goal:'Resgate na Central de Minigames por 50 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('jewel'),desc:'Cristais lunares, ramos de prata e ametistas.'},
 {id:'arcadeFortress167',kind:'frame',art:'fortress167',name:'Escudo dos Ecos',rarity:'Central de Minigames',color:'#b7dfa5',scene:'ecos64_cristais.webp',goal:'Resgate na Central de Minigames por 55 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('fortress'),desc:'Escudos de jade sobre metal dourado e bronze.'},
 {id:'arcadeChampion167',kind:'background',name:'Pavilhão dos Campeões',rarity:'Central de Minigames',color:'#f9dcab',scene:'ecos167_pavilhao.webp',goal:'Resgate na Central de Minigames por 100 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('champion167'),desc:'Uma galeria iluminada com troféus e vistas das cascatas do Vale.'},
 {id:'arcadeNara132',kind:'look',art:'nara132',name:'Nara · anfitriã do Vale',rarity:'Central de Minigames',painted:true,path:'assets/ui/arcade132/nara.webp',color:'#d9b3f5',scene:'ecos130_arcade.webp',goal:'Resgate na Central de Minigames por 60 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('nara'),desc:'Traje alegre, estrelas e fichas do Vale.'},
 {id:'arcadeWing132',kind:'frame',art:'wing132',name:'Brisa Estelar',rarity:'Central de Minigames',color:'#a5dfd8',scene:'ecos106_arquipelago.webp',goal:'Resgate na Central de Minigames por 45 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('wing'),desc:'Asas de prata e turquesa gravadas na borda.'},
 {id:'arcadeFrame130',kind:'frame',art:'arcade130',name:'Constelação Dourada',rarity:'Salão dos Astros',color:'#f6d495',scene:'ecos130_arcade.webp',goal:'Resgate na Central de Minigames por 35 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('frame'),desc:'Filigranas de ouro, ametista e pequenos astros iluminados.'},
 {id:'arcadeRoom130',kind:'background',name:'Salão dos Astros',rarity:'Salão dos Astros',color:'#c7acee',scene:'ecos130_arcade.webp',goal:'Resgate na Central de Minigames por 20 fichas.',earned:s=>Array.isArray(s.arcade130?.redeemed)&&s.arcade130.redeemed.includes('scene'),desc:'Luzes de ametista e dourado numa noite de jogos.'},
 {id:'ember96',kind:'frame',art:'ember',name:'Brasa Imperial',rarity:'Ateliê',color:'#f9a16c',scene:'ecos64_blaine.webp',price:2800,desc:'Metal de cobre, chamas lapidadas e brasões de fogo.'},
 {id:'tide96',kind:'frame',art:'tide',name:'Maré de Safira',rarity:'Ateliê',color:'#80d5ec',scene:'ecos64_lago.webp',price:2800,desc:'Ondas de madrepérola entre trilhos de safira.'},
 {id:'grove96',kind:'frame',art:'grove',name:'Coroa Silvestre',rarity:'Ateliê',color:'#a9e69c',scene:'ecos64_bosque.webp',price:3500,desc:'Ramos de bronze e esmeralda protegem seu retrato.'},
 {id:'storm96',kind:'frame',art:'storm',name:'Trono da Tempestade',rarity:'Ateliê',color:'#f4d477',scene:'ecos64_surge.webp',price:5200,desc:'Raios gravados em ouro sobre um metal violeta.'},
 {id:'frost96',kind:'frame',art:'frost',name:'Geada Real',rarity:'Conquista',color:'#a5d9ff',scene:'ecos72_lorelei.webp',goal:'Obtenha duas insígnias.',earned:s=>s.campaign?.badges>=2,desc:'Flocos de prata e joias que lembram gelo eterno.'},
 {id:'moon96',kind:'frame',art:'moon',name:'Lua do Primeiro Brilho',rarity:'Conquista',color:'#cea7ff',scene:'ecos64_bosque_noite.webp',goal:'Registre uma espécie shiny.',earned:s=>shinySpecies96(s).size>=1,desc:'Lua crescente e estrelas de ametista em filigrana.'},
 {id:'dragon96',kind:'frame',art:'dragon',name:'Escamas do Dragão',rarity:'Relíquia de missão',color:'#eab78a',scene:'ecos72_lance.webp',goal:'Resgate a missão Oito emblemas, uma jornada.',earned:s=>s.quests80?.claimed?.includes('badge8'),desc:'Escamas de ouro vulcânico e escudos de rubi.'},
 {id:'wing96',kind:'frame',art:'wing',name:'Asas do Infinito',rarity:'Lendária',color:'#fff1a1',scene:'ecos64_planicie_noite.webp',goal:'Registre um Pokémon lendário.',earned:s=>[144,145,146,150,151].some(n=>s.caught?.includes(n)),desc:'Plumas celestes fundidas em ouro e luz.'},
 {id:'prism96',kind:'frame',art:'prism',name:'Aurora Prismática',rarity:'Lendária',color:'#c9b4ff',scene:'ecos64_cristais.webp',goal:'Registre cinco espécies shiny diferentes.',earned:s=>shinySpecies96(s).size>=5,desc:'Prismas iridescentes refletem as luzes do Vale.'},
 {id:'eclipse96',kind:'frame',art:'eclipse',name:'Eclipse Impossível',rarity:'Secreta',color:'#f6adf3',scene:'ecos64_lago_noite.webp',secret:true,goal:'Registre uma espécie lendária shiny.',earned:s=>[144,145,146,150,151].some(n=>shinySpecies96(s).has(n)),desc:'Um eclipse celeste, com pedra lapidada e luz impossível.'},
 {id:'bond99',kind:'frame',art:'bond99',name:'Laço Inquebrável',rarity:'Relíquia da temporada',color:'#dcc2ff',scene:'ecos64_cristais.webp',secret:true,goal:'Conclua O Chamado do Silêncio.',earned:s=>s.story97?.finalWon===true,desc:'Duas asas de ouro envolvem o cristal do vínculo, lembrança de uma escolha livre.'},
 {id:'towerGold100',kind:'frame',art:'tower100',name:'Coroa das Alturas',rarity:'Relíquia da Torre',color:'#f8dc92',scene:'ecos100_torre.webp',goal:'Conclua a Ascensão do Vale na Torre dos Ecos.',earned:s=>(s.tower100?.stats?.gold?.clears||0)>0,desc:'Safira celeste, ouro e asas de um campeão das alturas.'},
 {id:'rematchChampion103',kind:'frame',art:'rematch103',name:'Coroa dos Oito',rarity:'Relíquia de honra',color:'#f5d78f',scene:'ecos100_torre.webp',goal:'Conquiste os oito Selos de Honra do Circuito de Revanches.',earned:s=>Array.isArray(s.rematch103?.records)&&s.rematch103.records.length===8&&s.rematch103.records.every(r=>r.wins>0),desc:'Oito gemas e o brasão da aliança dos líderes. Uma marca de estratégia e persistência.'},
 {id:'cartographer106',kind:'frame',art:'cartographer106',name:'Cartógrafo dos Ecos',rarity:'Relíquia de exploração',color:'#f9da9a',scene:'ecos106_safari.webp',secret:true,goal:'Resgate os oito objetivos dos quatro habitats de expedição.',earned:s=>['safari','caverna','usina','arquipelago'].every(k=>s.expedition106?.records?.[k]?.surveyClaimed===true&&s.expedition106?.records?.[k]?.captureClaimed===true),desc:'Bússola de ouro e quatro gemas: um mapa vivo dos horizontes do Vale.'},
 {id:'astronomer96',kind:'look',art:'astronomer',name:'Astrônomo do Vale',rarity:'Ateliê',painted:true,path:stylePath96+'look-astronomer-pintura.webp',color:'#a0d5f4',scene:'ecos64_planicie_noite.webp',price:6500,desc:'Traje de viagem azul, dourado e um pequeno telescópio.'},
 {id:'ranger96',kind:'look',art:'ranger',name:'Patrulheiro dos Ecos',rarity:'Conquista',painted:true,path:stylePath96+'look-ranger-pintura.webp',color:'#a4dca9',scene:'ecos64_bosque.webp',goal:'Vença 100 batalhas.',earned:s=>s.stats?.wins>=100,desc:'Casaco de trilha, lenço e equipamento de campo.'},
 {id:'sunset96',kind:'background',name:'Miragem do Deserto',rarity:'Ateliê',color:'#f0c08d',scene:'ecos64_deserto.webp',price:2200,desc:'Dunas e rochas aquecidas pela última luz do dia.'},
 {id:'stars96',kind:'background',name:'Horizonte das Estrelas',rarity:'Ateliê',color:'#b6caff',scene:'ecos64_planicie_noite.webp',price:2200,desc:'Montanhas silenciosas e uma noite abundante em estrelas.'},
 {id:'research96',kind:'background',name:'Arquivo do Professor',rarity:'Relíquia de missão',color:'#96dedb',scene:'ecos64_laboratorio.webp',goal:'Resgate a missão Inventário da natureza.',earned:s=>s.quests80?.claimed?.includes('dex50'),desc:'O laboratório dos pesquisadores e seus registros da região.'},
 {id:'naturalist102',kind:'background',name:'Arquivo do Naturalista',rarity:'Relíquia de pesquisa',color:'#afdabc',scene:'ecos102_arquivo.webp',goal:'Resgate o marco de 60 pesquisas na Pokédex.',earned:s=>s.research102?.claimed?.includes(60),desc:'O arquivo da Guilda, cadernos de campo e a luz do Vale.'},
 {id:'towerView100',kind:'background',name:'Horizonte Celeste',rarity:'Conquista da Torre',color:'#f7d99f',scene:'ecos100_torre.webp',goal:'Conclua a Trilha de Bronze na Torre dos Ecos.',earned:s=>(s.tower100?.stats?.bronze?.clears||0)>0,desc:'O alto da torre ao amanhecer, acima das nuvens do Vale.'},
 {id:'patron104',kind:'background',name:'Campus dos Patronos',rarity:'Legado do Vale',color:'#f4d28c',scene:'ecos104_campus.webp',goal:'Conclua os nove investimentos dos Projetos do Vale.',earned:s=>['lab','nursery','workshop'].every(k=>s.projects104?.levels?.[k]===3),desc:'Vista do campus iluminado, construído pelos grandes patronos da região.'},
 {id:'safari106',kind:'background',name:'Aurora da Reserva',rarity:'Diário de campo',color:'#b9e779',scene:'ecos106_safari.webp',goal:'Resgate o levantamento do Safari da Aurora.',earned:s=>s.expedition106?.records?.safari?.surveyClaimed===true,desc:'Savanas douradas, pradarias e a primeira luz da reserva.'},
 {id:'caverna106',kind:'background',name:'Tesouros de Âmbar',rarity:'Diário de campo',color:'#dfad7e',scene:'ecos106_caverna.webp',goal:'Resgate o levantamento da Caverna Âmbar.',earned:s=>s.expedition106?.records?.caverna?.surveyClaimed===true,desc:'Cristais antigos refratam a luz no santuário mineral.'},
 {id:'usina106',kind:'background',name:'Corrente dos Ecos',rarity:'Diário de campo',color:'#e8d983',scene:'ecos106_usina.webp',goal:'Resgate o levantamento da Usina dos Ecos.',earned:s=>s.expedition106?.records?.usina?.surveyClaimed===true,desc:'Engrenagens, relâmpagos e energia ancestrais.'},
 {id:'arquipelago106',kind:'background',name:'Mar das Brumas',rarity:'Diário de campo',color:'#93dbf3',scene:'ecos106_arquipelago.webp',goal:'Resgate o levantamento do Arquipélago das Brumas.',earned:s=>s.expedition106?.records?.arquipelago?.surveyClaimed===true,desc:'Ilhas distantes e névoa sobre o mar iluminado.'},
 {id:'championHall96',kind:'background',name:'Salão da Vitória',rarity:'Lendária',color:'#f4d080',scene:'ecos72_rival.webp',goal:'Conclua os cinco desafios da Liga do Vale.',earned:s=>s.campaign?.league>=5,desc:'Um cenário digno dos maiores campeões.'},
];
const style96ById=new Map(style96Items.map(x=>[x.id,x]));
for(const x of style96Items){
 const a=COSMETIC_SETS88[x.kind]; if(!a.some(o=>o.id===x.id))a.push({...x,req:'style96-'+x.id});
}
function shinySpecies96(s){return new Set([...(Array.isArray(s.shinyCaught)?s.shinyCaught:[]),...[...(s.team||[]),...(s.box||[])].filter(p=>p.shiny).map(p=>p.n)].filter(n=>DB[n]));}
function styleInventory96(s=state){
 const record=s.style96?.schema===1?s.style96:{};
 const old=Array.isArray(record.owned)?record.owned:[];
 const owned=new Set(old.filter(id=>style96ById.has(id)));
 for(const opt of style96Items)if(opt.earned?.(s))owned.add(opt.id);
 // Independent equipped ledger protects the selection across early boot scripts.
 // Only owned IDs in the corresponding slot qualify; unknown IDs are discarded.
 const input=record.equipped&&typeof record.equipped==='object'?record.equipped:(s.profile88||{});
 const equipped={};
 for(const kind of ['frame','look','background']){
  const id=input[kind],opt=style96ById.get(id);
  if(opt?.kind===kind&&owned.has(id))equipped[kind]=id;
 }
 if(s.style96?.schema!==1||!Array.isArray(record.owned)||old.length!==owned.size||old.some(id=>!owned.has(id))||!record.equipped||JSON.stringify(record.equipped)!==JSON.stringify(equipped))s.style96={schema:1,owned:[...owned],equipped};
 return s.style96;
}
function ownsStyle96(opt,s=state){return !!opt&&styleInventory96(s).owned.includes(opt.id);}
function currentStyle96(opt){return state.profile88?.[opt.kind]===opt.id;}
function styleStatus96(opt){
 if(ownsStyle96(opt))return currentStyle96(opt)?'equipped':'owned';
 return opt.price?'buy':'locked';
}
const styleCosmetic88Base=cosmetic88;
cosmetic88=function(s=state){
 const d=styleCosmetic88Base(s);if(!d)return d;
 const inv=styleInventory96(s);
 for(const kind of ['frame','look','background']){
  if(inv.equipped[kind]){d[kind]=inv.equipped[kind];s.profile[kind]=d[kind];}
  const option=style96ById.get(d[kind]);if(option&&!inv.owned.includes(option.id)){
   d[kind]=COSMETIC_SETS88[kind][0].id;s.profile[kind]=d[kind];
  }
 }
 return d;
};
const styleCan88Base=canCosmetic88;
canCosmetic88=function(x){return style96ById.has(x?.id)?ownsStyle96(style96ById.get(x.id)):styleCan88Base(x);};
const styleChoose88Base=chooseCosmetic88;
chooseCosmetic88=function(kind,id){
 const opt=COSMETIC_SETS88[kind]?.find(o=>o.id===id);
 if(!opt||(!canCosmetic88(opt)&&state.profile88?.[kind]!==id))return styleChoose88Base(kind,id);
 const d=styleInventory96();
 if(style96ById.has(id))d.equipped[kind]=id;
 else delete d.equipped[kind];
 return styleChoose88Base(kind,id);
};
const styleReq88Base=cosmeticRequirement88;
cosmeticRequirement88=function(x){const opt=style96ById.get(x.id);return opt?(opt.price?'Loja de Estilo · ₽ '+fmt(opt.price):opt.goal):styleReq88Base(x);};
const blankStyle96Base=blank;
blank=function(){const s=blankStyle96Base();styleInventory96(s);return s;};
const normalizeStyle96Base=normalize;
normalize=function(s){styleInventory96(s);const out=normalizeStyle96Base(s);cosmetic88(out);return out;};

function frameOverlay96(id){const opt=style96ById.get(id);return opt?.kind==='frame'?'<img class="frame-art96" aria-hidden="true" alt="" src="'+stylePath96+'frame-'+opt.art+'.svg">':'';}
const portraitStyle96Base=portrait;
portrait=function(...args){
 const h=portraitStyle96Base(...args), opt=style96ById.get(state.profile88?.frame);
 return opt?.kind==='frame'?h.replace(/<\/div>$/,frameOverlay96(opt.id)+'</div>'):h;
};
// Don't advertise a secret before its permanent grant. Existing options stay available.
function withoutHidden96(fn){
 const suppressed=[];
 for(const x of style96Items)if(x.secret&&!ownsStyle96(x)){
  const a=COSMETIC_SETS88[x.kind],i=a.findIndex(o=>o.id===x.id);
  if(i>=0)suppressed.push([a,i,a.splice(i,1)[0]]);
 }
 try{return fn();}finally{for(const [a,i,opt] of suppressed.reverse())a.splice(i,0,opt);}
}
const paletteStyle96Base=portraitPalette62;
portraitPalette62=function(){
 let h=withoutHidden96(paletteStyle96Base);
 h=h.replace('Molduras de conquista','Molduras').replace('Paisagens desbloqueáveis','Cenários da coleção');
 for(const o of style96Items.filter(o=>o.kind==='frame')){
  h=h.replace('<span class="studio-art62 studio-frame62 frame-'+o.id+'"><i>✦</i></span>','<span class="studio-art62 studio-frame62 style-palette-frame96 frame-'+o.id+'" style="--scene96:url(assets/scenery/'+o.scene+')">'+frameOverlay96(o.id)+'</span>');
 }
 return h;
};
const editStyle96Base=profileEdit;
profileEdit=function(){return withoutHidden96(()=>{editStyle96Base();const m=$('modal');if(m)m.innerHTML=m.innerHTML.replace('<small>As escolhas válidas são salvas automaticamente. Conquistas reais liberam os estilos especiais.</small>','<small>As escolhas são salvas automaticamente. Novas peças podem ser conquistadas ou compradas na Loja de Estilo.</small><button data-act="styleOpen96">Visitar Loja de Estilo</button>');});};
const profileStyle96Base=profilePage;
profilePage=function(){return profileStyle96Base().replace('Personalizar retrato</button>','Personalizar retrato</button><button class="style-profile-link96" data-tab="style"><img src="'+stylePath96+'shop.webp" alt=""> Loja de Estilo</button>');};

let styleKind96='all',styleFilter96='all';
const styleKinds96={all:'Tudo',frame:'Molduras',look:'Retratos',background:'Cenários'};
const styleFilters96={all:'Todas as peças',owned:'Minha coleção',buy:'Disponível para compra',locked:'Por conquistar'};
const labelStyle96={owned:'Na coleção',equipped:'Em uso',buy:'À venda',locked:'Por conquistar'};
function styleCard96(opt){
 const status=styleStatus96(opt),cost=opt.price?'₽ '+fmt(opt.price):opt.goal;
 const own=status==='owned'||status==='equipped';
 const selectedLook=profileImagePath62(opt.kind==='look'?opt.id:state.profile88.look);
 const frame=opt.kind==='frame'?opt.id:state.profile88.frame;
 const art=opt.kind==='background'?'': '<img class="style-figure96" src="'+esc(selectedLook)+'" alt="" loading="lazy" data-profile-image62="1">'+frameOverlay96(frame);
 return '<article class="style-card96 style-kind-'+opt.kind+' '+status+'" style="--tone96:'+opt.color+';--scene96:url(assets/scenery/'+opt.scene+')"><button class="style-plate96" data-act="stylePreview96" data-id="'+opt.id+'" aria-label="Prévia de '+esc(opt.name)+'"><span class="style-scene96"></span>'+art+'<span class="style-rarity96">'+(opt.rarity==='Oficina de prestígio'?icon65('prestige160',18):'')+esc(opt.rarity)+'</span><span class="style-plate-hint96">Ver prévia</span></button><div class="style-copy96"><div class="style-type96">'+styleKinds96[opt.kind]+' <span class="style-status96">'+labelStyle96[status]+'</span></div><h3>'+esc(opt.name)+'</h3><p>'+esc(opt.desc)+'</p><div class="style-price96">'+(own?'Peça permanente · sem bônus':esc(cost))+'</div><div class="style-actions96"><button data-act="stylePreview96" data-id="'+opt.id+'">Prévia</button>'+(status==='equipped'?'<button disabled>Em uso</button>':status==='owned'?'<button class="primary" data-act="styleEquip96" data-id="'+opt.id+'">Equipar</button>':status==='buy'?'<button class="primary" data-act="stylePreview96" data-id="'+opt.id+'">'+(state.money>=opt.price?'Comprar':'Ver preço')+'</button>':'<button disabled>Bloqueado</button>')+'</div></div></article>';
}
function stylePage96(){
 ensureProfile();const inv=styleInventory96(),visible=style96Items.filter(o=>!o.secret||ownsStyle96(o));
 const list=visible.filter(o=>(styleKind96==='all'||styleKind96===o.kind)&&(styleFilter96==='all'||(styleFilter96==='owned'?['owned','equipped'].includes(styleStatus96(o)):styleFilter96===styleStatus96(o))));
 const nav=(items,on,act)=>Object.entries(items).map(([id,name])=>'<button class="'+(id===on?'selected':'')+'" data-act="'+act+'" data-id="'+id+'" aria-pressed="'+(id===on)+'">'+name+'</button>').join('');
 return '<section class="style-shop96"><header class="style-hero96"><div><span class="eyebrow">ATELIÊ DO VALE · APARÊNCIAS PERMANENTES</span><h1>Loja de Estilo</h1><p>Carregue suas conquistas no retrato. Cada peça conta uma história, sem alterar o poder de sua equipe.</p><div class="style-hero-meta96"><span><b>'+inv.owned.length+'/'+visible.length+'</b><small>Peças do ateliê</small></span></div><button data-tab="profile">Meu cartão</button></div><img class="style-hero-emblem96" src="'+stylePath96+'shop.webp" alt=""></header><nav class="style-kind-nav96" aria-label="Categoria">'+nav(styleKinds96,styleKind96,'styleKind96')+'</nav><nav class="style-filter96" aria-label="Estado da coleção">'+nav(styleFilters96,styleFilter96,'styleFilter96')+'</nav><div class="style-list96">'+(list.length?list.map(styleCard96).join(''):'<div class="card style-empty96"><h3>Nada nesta seleção</h3><p>Experimente outra categoria ou volte a descobrir peças.</p><button data-act="styleFilter96" data-id="all">Ver todas</button></div>')+'</div></section>';
}
function previewPortrait96(opt){
 let h=portrait();
 if(opt.kind==='frame')h=h.replace('frame-'+state.profile88.frame,'frame-'+opt.id).replace(/<img class="frame-art96"[^>]*>/g,'').replace(/<\/div>$/,frameOverlay96(opt.id)+'</div>');
 if(opt.kind==='background')h=h.replace('bg-'+state.profile88.background,'bg-'+opt.id);
 if(opt.kind==='look'){h=h.replace(/(<img class="trainer-art [^"]*" src=")[^"]+/,'$1'+esc(opt.path));h=h.replace(' portrait88 ',' portrait88 painted88 ');}
 return h;
}
function stylePreview96(id){
 const opt=style96ById.get(id);if(!opt||(opt.secret&&!ownsStyle96(opt)))return false;
 const status=styleStatus96(opt),afford=state.money>=opt.price;
 const details=status==='buy'?'₽ '+fmt(opt.price)+' · Saldo ₽ '+fmt(state.money):status==='locked'?opt.goal:'Peça sua, sem benefícios de atributos.';
 showModal('<section class="style-preview96" style="--tone96:'+opt.color+'"><header><div><span class="eyebrow">'+esc(opt.rarity)+' · PRÉVIA DO CARTÃO</span><h2>'+esc(opt.name)+'</h2></div><button data-act="styleClose96" aria-label="Fechar">✕</button></header><div class="style-preview-grid96"><div class="style-preview-art96">'+previewPortrait96(opt)+'</div><div><h3>'+styleKinds96[opt.kind]+' · '+labelStyle96[status]+'</h3><p>'+esc(opt.desc)+'</p><p class="style-preview-cost96">'+esc(details)+'</p><small>A prévia não muda seu retrato atual. A jornada continua automaticamente.</small><div class="controls">'+(status==='buy'?'<button class="primary" data-act="styleBuy96" data-id="'+id+'" '+(afford?'':'disabled')+'>'+(afford?'Comprar por ₽ '+fmt(opt.price):'Saldo insuficiente')+'</button>':status==='owned'?'<button class="primary" data-act="styleEquip96" data-id="'+id+'">Equipar agora</button>':'<button disabled>'+(status==='locked'?'Por conquistar':'Já equipada')+'</button>')+'<button data-act="styleClose96">Voltar</button></div></div></div></section>');
 return true;
}
let styleTransaction96=false;
function styleBuy96(id){
 const opt=style96ById.get(id);if(!state?.team?.length||!opt?.price||styleTransaction96||!Number.isFinite(state.money)||opt.price>state.money||ownsStyle96(opt)){notify('Compra não realizada. Verifique sua coleção e saldo.');return false;}
 styleTransaction96=true;
 try{
  const inv=styleInventory96();state.money-=opt.price;inv.owned.push(id);save();
  notify('Peça adquirida: '+opt.name+'.');render();stylePreview96(id);return true;
 }finally{styleTransaction96=false;}
}
function styleEquip96(id){
 const opt=style96ById.get(id);if(!ownsStyle96(opt)||!state?.team?.length){notify('Esta peça ainda não faz parte da sua coleção.');return false;}
 const ok=chooseCosmetic88(opt.kind,id);if(!ok)return false;
 notify('Estilo equipado: '+opt.name+'.');closeModal();render();return true;
}
const styleAction96Base=action;
action=function(el){
 const {act,id}=el.dataset;
 if(act==='styleKind96'){if(Object.hasOwn(styleKinds96,id)){styleKind96=id;render();}return;}
 if(act==='styleFilter96'){if(Object.hasOwn(styleFilters96,id)){styleFilter96=id;render();}return;}
 if(act==='stylePreview96')return stylePreview96(id);
 if(act==='styleBuy96')return styleBuy96(id);
 if(act==='styleEquip96')return styleEquip96(id);
 if(act==='styleClose96'){closeModal();return;}
 if(act==='styleOpen96'){if($('profileName')?.value)state.profile.name=$('profileName').value.trim().slice(0,24)||state.profile.name;closeModal();return navigate77('style');}
 return styleAction96Base(el);
};
window.PokemonLacosStyle96={list:()=>style96Items.filter(o=>!o.secret||ownsStyle96(o)).map(o=>({id:o.id,kind:o.kind,status:styleStatus96(o),name:o.name,price:o.price||0})),buy:styleBuy96,equip:styleEquip96,preview:stylePreview96};
