'use strict';
// First equipment collection of the Vale. Registered before the save is loaded.
const ELEMENTS156=[
 ['N','normal','Selo de Marfim'],['F','fire','Rubi da Brasa'],['W','water','Gota de Safira'],['G','grass','Folha Esmeralda'],['E','electric','Âmbar Voltaico'],['I','ice','Cristal da Geada'],
 ['L','fighting','Punho de Bronze'],['P','poison','Frasco Venenoso'],['T','ground','Relíquia de Argila'],['V','flying','Asa Celeste'],['S','psychic','Espiral Mental'],['B','bug','Âmbar da Carapaça'],
 ['R','rock','Fragmento de Ardósia'],['H','ghost','Chama Espectral'],['D','dragon','Escama Dracônica'],['M','steel','Medalhão de Aço'],['Y','fairy','Estrela Rosada'],['K','dark','Lua de Obsidiana']
];
const TYPE_NAMES156={N:'Normal',F:'Fogo',W:'Água',G:'Planta',E:'Elétrico',I:'Gelo',L:'Lutador',P:'Veneno',T:'Terra',V:'Voador',S:'Psíquico',B:'Inseto',R:'Pedra',H:'Fantasma',D:'Dragão',M:'Aço',Y:'Fada',K:'Sombrio'};
const STRATEGIC156=[
 ['focusArcane','Foco Arcano','+8% de dano de golpes especiais.',{spa:1.08},7500,15,3,1,{alloy:1,core:2}],
 ['plateGranite','Couraça de Granito','−13% de dano físico recebido; +6% de dano especial recebido.',{physGuard:.87,specialGuard:1.06},10500,20,4,1,{alloy:3,resin:1}],
 ['wardMystic','Escudo Místico','−13% de dano especial recebido; +6% de dano físico recebido.',{physGuard:1.06,specialGuard:.87},10500,20,4,1,{alloy:1,resin:2,core:1}],
 ['prismTactic','Prisma Tático','+12% de dano em ataques supereficazes.',{expert:1.12},18000,35,5,2,{alloy:2,core:3}],
 ['lensPrecision','Lente de Precisão','+10% de precisão relativa em golpes de dano variável (máximo 100%).',{accuracy:1.10},13500,25,5,2,{alloy:2,resin:1,core:2}],
 ['lensCritical','Mirante Crítico','+5 pontos percentuais de chance de crítico em golpes de dano variável.',{critAdd:.05},15500,30,5,2,{alloy:2,core:2,resin:1}]
];
const GEAR156=Object.freeze(Object.fromEntries([
 ...ELEMENTS156.map(([type,key,name])=>['gear156_'+key,{name,cost:0,desc:'+12% de dano de golpes do tipo '+TYPE_NAMES156[type]+'.',craftOnly:true,family:'elemental',typeBoost:type,typeFactor:1.12,recipeCost:12000,minutes:24,badges:4,labLevel:2,uses:{alloy:1,resin:1,core:2}}]),
 ...STRATEGIC156.map(([key,name,desc,effect,recipeCost,minutes,badges,labLevel,uses])=>['gear156_'+key,{name,cost:0,desc,craftOnly:true,family:'strategic',...effect,recipeCost,minutes,badges,labLevel,uses}])
]));
const GEAR_KEYS156=Object.freeze(Object.keys(GEAR156));
let labGear156='basic',marketGear156='all',labFocusGear156='';
function gearFamily156(item){return GEAR156[item]?.family||'basic';}
function gearAllowed156(item,filter){return filter==='all'||gearFamily156(item)===filter;}
function gearPicker156(id,value){return '<label class="gear-filter156">Categoria de equipamento <select id="'+id+'">'+[['basic','Amuletos clássicos'],['strategic','Equipamentos táticos'],['elemental','Afinidades elementais'],['all','Todos']].map(([k,label])=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';}
function recipesGear156(){
 return GEAR_KEYS156.map(item=>{const v=GEAR156[item];return {id:'craft_'+item,kind:'craft',name:v.name,desc:v.desc+' · Uma unidade permanente e equipável.',cost:v.recipeCost,mins:v.minutes,badges:v.badges,level:v.labLevel,requires:[v.family==='elemental'?'affinityResearch156':'gearResearch156'],uses:{...v.uses},item,repeat:true,qty:1,art:v.labLevel>=2?'resonance':'scope'};});
}
