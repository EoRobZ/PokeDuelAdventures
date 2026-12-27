/* WORLD_CREATOR_INTERIORS_45 */
'use strict';
// Pokémon Laços • Capítulo I. The world graph, map ecology and story checkpoints are data-driven.
const Chapter20=(()=>{
 const names=['Vila Aurora','Rota 01 — Alvorada','Rota 02 — Bosque Verde','Rota 03 — Lago Sereno','Rota 04 — Vale Rochoso','Rota 05 — Pedra Alta','Cidade Granito','Rota 06 — Desfiladeiro','Rota 07 — Rio dos Ecos','Rota 08 — Costa Serena','Costa Celeste','Porto dos Ecos','Jardins de Celadon','Vila das Brumas','Cidade Âmbar','Ilha Vulcânica','Cidade Silenciosa','Planalto Índigo','Ilha do Silêncio'];
 const buildings=[
 {map:0,x:7,y:10,id:'home',name:'Sua casa',service:'Entrar',art:'home',box:[6,5,5,5]},
 {map:0,x:21,y:10,id:'rivalHome',name:'Casa do rival',service:'Conversar',art:'home',box:[20,5,5,5]},
 {map:0,x:31,y:17,id:'lab',name:'Laboratório Carvalho',service:'Falar com Carvalho',art:'lab',box:[28,12,7,5]},
 {map:0,x:9,y:20,id:'shop',name:'Mercado da Vila',service:'Abrir loja',art:'shop',box:[7,16,4,4]},
 {map:0,x:17,y:20,id:'center',name:'Centro Pokémon',service:'Recuperar equipe',art:'heal',box:[15,15,5,5]},
 {map:0,x:23,y:20,id:'training',name:'Central de Treinamento',service:'Iniciar treinamento',art:'home',box:[21,15,5,5]},
 {map:6,x:22,y:18,id:'training',name:'Central de Treinamento',service:'Iniciar treinamento',art:'home',box:[20,14,5,4]},
 {map:6,x:7,y:10,id:'center',name:'Centro Pokémon de Granito',service:'Recuperar equipe',art:'heal',box:[5,5,5,5]},
 {map:6,x:15,y:21,id:'shop',name:'Mercado de Granito',service:'Abrir loja',art:'shop',box:[13,17,4,4]},
 {map:6,x:30,y:15,id:'gym',name:'Ginásio do Brock',service:'Desafiar Brock',art:'gym',box:[27,10,6,5]},
 {map:10,x:7,y:10,id:'center',name:'Centro Pokémon de Celeste',service:'Recuperar equipe',art:'heal',box:[5,5,5,5]},
 {map:10,x:26,y:8,id:'shop',name:'Mercado de Celeste',service:'Abrir loja',art:'shop',box:[24,4,4,4]},
 {map:10,x:22,y:18,id:'training',name:'Central de Treinamento',service:'Iniciar treinamento',art:'home',box:[20,14,5,4]},
 {map:10,x:31,y:20,id:'gym',name:'Ginásio da Misty',service:'Desafiar Misty',art:'gym',box:[28,15,6,5]},
 {map:11,x:7,y:7,id:'center',name:'Centro Pokémon do Porto',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:11,x:16,y:23,id:'shop',name:'Mercado do Porto',service:'Abrir loja',art:'shop',box:[13,19,5,4]},
 {map:11,x:34,y:18,id:'gym',name:'Ginásio Elétrico',service:'Desafiar Lt. Surge',art:'gym',box:[31,12,7,6]},
 {map:11,x:39,y:5,id:'lighthouse',name:'Farol dos Ecos',service:'Investigar o farol',art:'home',box:[36,1,6,5]},
 {map:12,x:7,y:7,id:'center',name:'Centro Pokémon de Celadon',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:12,x:17,y:25,id:'shop',name:'Mercado de Celadon',service:'Abrir loja',art:'shop',box:[14,21,5,4]},
 {map:12,x:39,y:20,id:'gym',name:'Ginásio de Erika',service:'Desafiar Erika',art:'gym',box:[35,14,7,6]},
 {map:12,x:25,y:5,id:'greenhouse',name:'Estufa dos Jardins',service:'Investigar a estufa',art:'home',box:[21,1,8,5]},
 {map:13,x:7,y:7,id:'center',name:'Centro Pokémon das Brumas',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:13,x:16,y:25,id:'shop',name:'Armazém das Brumas',service:'Abrir loja',art:'shop',box:[13,21,5,4]},
 {map:13,x:25,y:5,id:'tower',name:'Torre dos Ecos',service:'Investigar a torre',art:'home',box:[21,1,8,5]},
 {map:13,x:39,y:20,id:'gym',name:'Ginásio de Koga',service:'Desafiar Koga',art:'gym',box:[35,14,7,6]},
 {map:14,x:7,y:7,id:'center',name:'Centro Pokémon Âmbar',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:14,x:16,y:27,id:'shop',name:'Mercado Âmbar',service:'Abrir loja',art:'shop',box:[13,23,5,4]},
 {map:14,x:25,y:5,id:'institute',name:'Instituto Psíquico',service:'Investigar o instituto',art:'lab',box:[21,1,8,5]},
 {map:14,x:40,y:20,id:'gym',name:'Ginásio de Sabrina',service:'Desafiar Sabrina',art:'gym',box:[36,14,7,6]},
 {map:15,x:7,y:7,id:'center',name:'Centro Pokémon da Ilha',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:15,x:16,y:25,id:'shop',name:'Mercado Vulcânico',service:'Abrir loja',art:'shop',box:[13,21,5,4]},
 {map:15,x:25,y:5,id:'mansion',name:'Mansão Vulcânica',service:'Investigar a mansão',art:'home',box:[21,1,8,5]},
 {map:15,x:40,y:20,id:'gym',name:'Ginásio de Blaine',service:'Desafiar Blaine',art:'gym',box:[36,14,7,6]},
 {map:16,x:7,y:7,id:'center',name:'Centro Pokémon Silencioso',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:16,x:16,y:27,id:'shop',name:'Mercado Central',service:'Abrir loja',art:'shop',box:[13,23,5,4]},
 {map:16,x:25,y:5,id:'home',name:'Entrada do Quartel Rocket',service:'Investigar o quartel',art:'home',box:[21,1,8,5]},
 {map:16,x:40,y:20,id:'gym',name:'Ginásio de Giovanni',service:'Desafiar Giovanni',art:'gym',box:[36,14,7,6]},
 {map:17,x:7,y:7,id:'center',name:'Centro Pokémon da Liga',service:'Recuperar equipe',art:'heal',box:[4,3,6,5]},
 {map:26,y:18,id:'leaguehall',name:'Salão da Liga Índigo',service:'Entrar no desafio da Elite Four',art:'home',box:[22,3,8,5]},
 {map:18,x:8,y:8,id:'center',name:'Posto de Apoio da Ilha',service:'Recuperar equipe',art:'heal',box:[5,4,6,5]},
 {map:18,x:39,y:8,id:'lab',name:'Laboratório Abandonado',service:'Investigar registros',art:'lab',box:[35,3,8,6]}
 ];
 const n=(x,y,name,kind,actor,extra={})=>({x,y,name,kind,actor,color:'#e4c18d',...extra});
 const people=[
 [n(9,11,'Moradora','talk',25,{text:'Dizem que Pokémon estão desaparecendo. Você ouviu o jornal?' }),n(29,18,'Pesquisador','talk',56,{text:'O Professor Carvalho está no laboratório.'})],
 [n(12,7,'Lia','trainer',22,{key:'lia',id:'p019',lv:4,team:[['p019',4],['p010',4]],gender:'female'}),n(23,10,'Caminhante','talk',25,{text:'Se tiver dificuldades, volte à vila para recuperar seus Pokémon.'}),n(30,17,'Bia','trainer',23,{key:'bia-route01',id:'p010',lv:5,team:[['p010',5],['p019',5]],gender:'female'})],
 [n(10,10,'Caio','trainer',25,{key:'caio',id:'p013',lv:6,team:[['p013',6],['p016',6]],gender:'male'}),n(19,7,'Ravi','ranger',56,{key:'ravi',id:'p021',lv:6,team:[['p021',6],['p019',7]],gender:'male'}),n(28,21,'Ivo','trainer',25,{key:'ivo-route02',id:'p016',lv:7,team:[['p016',7],['p021',7]],gender:'male'}),n(5,24,'Trilheira','ranger',22,{key:'trilheira-route02',id:'p027',lv:8,team:[['p027',8],['p013',8]],gender:'female'})],
 [n(11,7,'Marina','trainer',23,{key:'marina',id:'p060',lv:8,team:[['p060',8],['p054',8]],gender:'female'}),n(22,9,'Pescador','talk',56,{text:'Os Pokémon de água podem ser uma grande ajuda contra Brock.'}),n(5,10,'Enfermeira','heal',64),n(31,21,'Pescadora Luma','trainer',22,{key:'luma-route03',id:'p054',lv:9,team:[['p054',9],['p060',9]],gender:'female'})],
 [n(11,8,'Davi','trainer',25,{key:'davi',id:'p074',lv:10,team:[['p074',10],['p027',10]],gender:'male'}),n(23,10,'Viajante','talk',25,{text:'Vi sujeitos de uniforme preto perto das rochas. Tinham um R vermelho...'} ),n(31,8,'Escalador','trainer',56,{key:'escalador-route04',id:'p027',lv:11,team:[['p027',11],['p074',11]],gender:'male'})],
 [n(10,7,'Nina','trainer',22,{key:'nina',id:'p056',lv:11,team:[['p056',11],['p066',11]],gender:'female'}),n(22,11,'Téo','trainer',25,{key:'teo',id:'sand',lv:12,team:[['p027',12],['p074',12]],gender:'male'}),n(25,24,'Montanhista','trainer',56,{key:'montanhista-route05',id:'p056',lv:13,team:[['p074',13],['p027',13],['p027',14]],gender:'male'})],
 [n(11,10,'Morador','talk',25,{text:'Brock é especialista em Pedra. Água e Planta são ótimas opções!' })],
 [n(12,7,'Rocket','trainer',50,{key:'rocket23',id:'p023',lv:15,team:[['p023',15],['p088',15]],gender:'female'}),n(21,10,'Viajante','talk',25,{text:'Encontrei Pokébolas vazias perto da passagem. Será que a Rocket sabe de algo?'}),n(29,20,'Agente Rocket','trainer',50,{key:'rocket-route06-02',id:'p023',lv:16,team:[['p023',16],['p088',16]],gender:'female'})],
 [n(10,7,'Rival','trainer',72,{key:'rival23',id:'p019',lv:17,team:[['p019',17],['p026',18],['p021',17]],gender:'male'}),n(21,10,'Pescador','talk',56,{text:'O rio leva até Costa Celeste. Tente pescar às margens!'}),n(30,7,'Treinadora Íris','trainer',23,{key:'iris-route07',id:'p060',lv:18,team:[['p060',18],['p054',18],['p098',19]],gender:'female'})],
 [n(10,7,'Nádia','trainer',22,{key:'nadia23',id:'p098',lv:18,team:[['p098',18],['p060',18]],gender:'female'}),n(13,10,'Enfermeira','heal',64),n(28,22,'Surfista','trainer',56,{key:'surfista-route08',id:'p098',lv:20,team:[['p098',20],['p060',20],['p054',21]],gender:'male'})],
 [n(11,10,'Moradora','talk',25,{text:'Misty protege nossa cidade. Alguns Pokémon partiram em direção ao mar.'})],
 [n(12,16,'Marinheiro','talk',56,{text:'O farol apagou duas vezes esta semana. Desde então, os Pokémon elétricos estão inquietos.'}),n(25,8,'Técnica','talk',56,{text:'A energia do porto está sendo desviada. Alguém está levando baterias para o farol.'}),n(28,20,'Recruta Rocket','trainer',50,{key:'rocket-port-01',id:'p023',lv:20,team:[['p023',20],['p088',20]],gender:'female'}),n(36,19,'Lt. Surge','surge',80,{text:'Antes de enfrentar meu ginásio, prove que sabe proteger sua equipe.'})],
 [n(11,10,'Jardineira','talk',25,{text:'As flores da estufa começaram a se inclinar todas para o mesmo ponto, mesmo sem vento.'}),n(24,9,'Pesquisadora','talk',56,{text:'Encontramos resíduos de energia psíquica nas raízes. Alguém está coletando amostras durante a noite.'}),n(32,22,'Recruta Rocket','trainer',50,{key:'rocket-garden-01',id:'p023',lv:29,team:[['p023',29],['p088',29]],gender:'female'}),n(20,24,'Agente Rocket','trainer',50,{key:'rocket-garden-02',id:'p088',lv:30,team:[['p088',30],['p089',30]],gender:'female'}),n(39,13,'Erika','erika',72,{text:'Meu jardim está inquieto. Antes de uma batalha, quero saber se você respeita os Pokémon e a natureza.'})],
 [n(10,10,'Morador encapuzado','talk',25,{text:'A torre toca mesmo quando seus sinos estão imóveis. À noite, ouvimos vozes chamando Pokémon pelo nome.'}),n(18,18,'Pesquisadora','talk',56,{text:'A névoa contém partículas semelhantes às encontradas nas amostras de Celadon. A Rocket passou por aqui.'}),n(29,10,'Recruta Rocket','trainer',50,{key:'rocket-mist-01',id:'p109',lv:32,team:[['p109',32],['p088',32]],gender:'female'}),n(32,22,'Agente Rocket','trainer',50,{key:'rocket-mist-02',id:'p088',lv:33,team:[['p088',33],['p089',33]],gender:'female'}),n(39,13,'Koga','koga',72,{text:'A névoa revela aquilo que muitos preferem esconder. Mostre-me como você protege seus companheiros.'})],
 [n(10,10,'Astrônoma','talk',25,{text:'Todas as noites, as estrelas parecem se alinhar sobre o instituto. Alguns dizem ouvir Pokémon chamando por seus antigos treinadores.'}),n(18,20,'Pesquisador Âmbar','talk',56,{text:'Os registros mostram um padrão psíquico recorrente. A origem não está nesta cidade.'}),n(29,9,'Jessie','trainer',50,{key:'rocket-jessie-amber',id:'p109',lv:38,team:[['p109',38],['p023',38]],gender:'female'}),n(33,12,'James','trainer',49,{key:'rocket-james-amber',id:'p088',lv:38,team:[['p088',38],['p109',38]],gender:'male'}),n(19,25,'Comandante Rocket','trainer',49,{key:'rocket-commander-amber',id:'p089',lv:40,team:[['p089',40],['p088',40],['p126',41]],gender:'male'}),n(33,23,'Rival','trainer',72,{key:'rival-amber-01',id:'p026',lv:39,team:[['p026',39],['p060',39],['p066',40]],gender:'male'}),n(40,13,'Sabrina','sabrina',72,{text:'Você percebe o chamado, não percebe? Antes de lutar, quero saber se consegue escutar sem tentar controlar.'})],
 [n(10,10,'Guia da Ilha','talk',25,{text:'A Mansão Vulcânica foi fechada depois de um acidente. Luzes ainda aparecem nas janelas à noite.'}),n(18,20,'Pesquisador','talk',56,{text:'O calor subterrâneo está alimentando um transmissor escondido. A Rocket esteve aqui.'}),n(28,9,'Jessie','trainer',50,{key:'rocket-jessie-island',id:'p109',lv:43,team:[['p109',43],['p023',43]],gender:'female'}),n(33,12,'James','trainer',49,{key:'rocket-james-island',id:'p088',lv:43,team:[['p088',43],['p126',43]],gender:'male'}),n(19,25,'Cientista Rocket','trainer',50,{key:'rocket-scientist-island',id:'p126',lv:45,team:[['p126',45],['p089',45],['p109',46]],gender:'female'}),n(33,23,'Rival','trainer',72,{key:'rival-island-01',id:'p026',lv:44,team:[['p026',44],['p060',44],['p066',45]],gender:'male'}),n(40,13,'Blaine','blaine',72,{text:'O calor testa a resistência. Quero ver se seu vínculo com a equipe é forte o bastante para atravessar as chamas.'})],
 [n(10,10,'Moradora','talk',25,{text:'A cidade é silenciosa demais. À noite, caminhões entram no antigo centro administrativo.'}),n(18,20,'Ex-funcionário','talk',56,{text:'Giovanni financiava pesquisas sobre ondas psíquicas. O quartel fica sob o prédio central.'}),n(28,9,'Jessie','trainer',50,{key:'rocket-jessie-silent',id:'p109',lv:48,team:[['p109',48],['p023',48]],gender:'female'}),n(33,12,'James','trainer',49,{key:'rocket-james-silent',id:'p088',lv:48,team:[['p088',48],['p126',48]],gender:'male'}),n(19,25,'Comandante Rocket','trainer',49,{key:'rocket-commander-silent',id:'p034',lv:50,team:[['p034',50],['p089',50],['p126',51]],gender:'male'}),n(33,23,'Rival','trainer',72,{key:'rival-silent-01',id:'p026',lv:49,team:[['p026',49],['p060',49],['p066',50]],gender:'male'}),n(40,13,'Giovanni','giovanni',72,{text:'Você chegou longe demais. A Rocket não será detida por alguém que ainda acredita que laços são mais fortes que poder.'})],
 [n(15,18,'Guardiã da Liga','talk',25,{text:'O Planalto Índigo recebe apenas treinadores que conquistaram as oito insígnias. A Elite Four espera por você.'}),n(26,14,'Lorelei','elite',72,{elite:'lorelei',text:'A calma do gelo exige estratégia. Está preparado para o primeiro desafio?'}),n(38,18,'Bruno','elite',72,{elite:'bruno',text:'Força sem disciplina não basta. Mostre o que sua equipe aprendeu.'}),n(26,25,'Agatha','elite',72,{elite:'agatha',text:'Hehe... os laços também sobrevivem aos fantasmas? Vamos descobrir.'}),n(14,18,'Lance','elite',72,{elite:'lance',text:'Você chegou até aqui. Agora prove que merece enfrentar o campeão.'}),n(26,20,'Campeão','champion',72,{text:'Você venceu os quatro membros da Elite Four. Mas esta Liga ainda tem um último teste. Vamos descobrir quem merece o título.'})],
 [n(10,17,'Pesquisadora Helena','talk',25,{text:'Encontramos Pokémon vivendo livremente nesta ilha. Alguns chegaram depois de ouvir um chamado que ninguém mais consegue escutar.'}),n(18,11,'Rival','trainer',72,{key:'rival-silence-island',id:'p026',lv:70,team:[['p026',70],['p149',70],['p150',71]],gender:'male'}),n(31,27,'Recruta Rocket','trainer',49,{key:'rocket-refuge-01',id:'p109',lv:66,team:[['p109',66],['p088',66],['p089',67]],gender:'male'}),n(40,20,'Cientista Rocket','trainer',50,{key:'rocket-refuge-02',id:'p126',lv:68,team:[['p126',68],['p089',68],['p149',69]],gender:'female'}),n(35,13,'Pesquisador dissidente','trainer',56,{key:'rocket-refuge-researcher',id:'p094',lv:68,team:[['p094',68],['p109',68],['p126',69]],gender:'male'}),n(26,18,'Mewtwo','mewtwo',72,{text:'...Você ouviu o chamado. Mas veio até aqui para me capturar ou para compreender por que os Pokémon escolheram este lugar?'})]
 ];
 for(const [m,coords] of Object.entries(Geography24.npcs))people[m].forEach((n,i)=>{if(coords[i])[n.x,n.y]=coords[i];});
 function dimensions(m){return Geography24.sizes[m];}
 function layout(m){return Geography24.layout(m,buildings,people[m]);}
 function paintBuildings(c,m){for(const b of buildings.filter(b=>b.map===m)){const [x,y,w,h]=b.box,im=RomArt14.buildings[b.art];if(im){const k=Math.min(w*32/im.width,h*32/im.height),ww=im.width*k,hh=im.height*k;c.drawImage(im,x*32+(w*32-ww)/2,(y+h)*32-hh,ww,hh);if(b.id==='training'){c.fillStyle='#173c35';c.fillRect(x*32+10,y*32+7,w*32-20,20);c.fillStyle='#f4d58b';c.font='bold 12px system-ui';c.textAlign='center';c.fillText('TREINAMENTO',x*32+w*16,y*32+21);}}else{c.fillStyle='#745f47';c.fillRect(x*32+3,y*32+3,w*32-6,h*32-6);c.fillStyle='#ead8aa';c.font='bold 14px system-ui';c.textAlign='center';c.fillText(b.name,x*32+w*16,y*32+h*16);}}}
 function transition(m,x,y){return Geography24.transition(m,x,y);}
 return {names,buildings,people,dimensions,layout,paintBuildings,transition};
})();
const Story20=(()=>{
 const introRooms=['bedroom','home','lab','rivalHome'];
 const roomDefs={bedroom:{name:'Seu quarto',start:[3,3],objects:[{x:2,y:2,type:'bed'},{x:9,y:2,type:'stairs'}],exit:[9,2]},home:{name:'Sua casa — Sala',start:[9,3],objects:[{x:3,y:2,type:'tv'},{x:7,y:3,type:'mother',actor:88},{x:9,y:2,type:'stairs'}],exit:[5,6]},lab:{name:'Laboratório do Professor Carvalho',start:[5,5],objects:[{x:5,y:2,type:'professor',actor:71},{x:8,y:3,type:'rival',actor:72},{x:3,y:2,type:'balls'}],exit:[5,6]},rivalHome:{name:'Casa do rival',start:[5,5],objects:[{x:6,y:3,type:'neighbor',actor:25}],exit:[5,6]}};
 const nativeDefs21={bedroom:{name:'Casa Aurora — quarto',start:[5,7],stairs:[10,2],objects:[]},home:{name:'Casa Aurora — térreo',start:[10,3],stairs:[10,2],exit:[[4,8],[5,8]],objects:[{x:6,y:1,type:'tv'},{x:8,y:4,type:'mother',actor:88}]},lab:{name:'Laboratório Carvalho',start:[6,11],exit:[[5,12],[6,12],[7,12]],objects:[{x:6,y:3,type:'professor',actor:71},{x:5,y:4,type:'rival',actor:72},{x:9,y:4,type:'balls'}]},rivalHome:{name:'Casa do rival',start:[4,7],exit:[[3,8],[4,8],[5,8]],objects:[{x:10,y:6,type:'neighbor',actor:25}]}};
 const fallbackRoomImages21=new Map();
 function fallbackRoomImage21(id,w,h){
  const key=id+':'+w+'x'+h;if(fallbackRoomImages21.has(key))return fallbackRoomImages21.get(key);
  const tile=16,canvas=document.createElement('canvas');canvas.width=w*tile;canvas.height=h*tile;
  const c=canvas.getContext('2d'),wallH=Math.min(32,Math.max(24,canvas.height-48));
  c.imageSmoothingEnabled=false;
  c.fillStyle='#9aa79e';c.fillRect(0,0,canvas.width,canvas.height);
  c.fillStyle='#e9d6ae';c.fillRect(0,0,canvas.width,4);
  c.fillStyle='#87958c';c.fillRect(0,4,canvas.width,wallH-7);
  c.fillStyle='#59402f';c.fillRect(0,wallH-3,canvas.width,3);
  c.fillStyle='#80583f';c.fillRect(0,wallH,canvas.width,canvas.height-wallH);
  for(let y=wallH;y<canvas.height;y+=8){
   c.fillStyle=((y-wallH)/8)%2?'#765039':'#855d42';c.fillRect(0,y,canvas.width,7);
   c.fillStyle='#4f382b';c.fillRect(0,y+7,canvas.width,1);
   const offset=(((y-wallH)/8)%2)*16;
   for(let x=offset;x<canvas.width;x+=48){c.fillStyle='#573c2c';c.fillRect(x,y,1,7);}
  }
  c.fillStyle='#d2ad79';c.fillRect(0,wallH-2,canvas.width,2);
  fallbackRoomImages21.set(key,canvas);return canvas;
 }
 function native21(id=room10?.id){
  const d=nativeDefs21[id];if(!d)return null;
  const key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key]||null;
  const r=RomArt14.rooms?.[d.name]||null;
  const defaultSize=({bedroom:[12,7],home:[12,10],lab:[12,14],rivalHome:[12,10]})[id]||[12,10];
  const w=Math.max(1,Number(custom?.w)||Number(r?.w)||defaultSize[0]);
  const h=Math.max(1,Number(custom?.h)||Number(r?.h)||defaultSize[1]);
  const validGrid=a=>Array.isArray(a)&&a.length===w*h;
  const collision=validGrid(custom?.collision)?custom.collision.slice():validGrid(r?.collision)?r.collision.slice():Array.from({length:w*h},(_,i)=>{const x=i%w,y=Math.floor(i/w);return x===0||y===0||x===w-1||y===h-1?1:0;});
  const imageReady=!!(r?.image&&(r.image.complete===undefined||r.image.complete)&&(r.image.naturalWidth||r.image.width||0)>0);
  const image=(r&&r.w===w&&r.h===h&&imageReady)?r.image:fallbackRoomImage21(id,w,h);
  const room={...(r&&r.w===w&&r.h===h?r:{}),w,h,image,collision};
  const requested=Array.isArray(custom?.start)?custom.start:(d.start||[Math.floor(w/2),Math.floor(h/2)]);
  const clamp=(v,max)=>Math.max(1,Math.min(max-2,Number.isFinite(Number(v))?Math.trunc(Number(v)):1));
  let start=[clamp(requested[0],w),clamp(requested[1],h)];
  const isOpen=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&collision[y*w+x]===0&&!((custom?.manualBlocks||[]).includes(y*w+x));
  if(!isOpen(start[0],start[1])){let best=null;for(let radius=0;radius<Math.max(w,h)&&!best;radius++)for(let y=1;y<h-1&&!best;y++)for(let x=1;x<w-1;x++)if(isOpen(x,y)&&Math.abs(x-start[0])+Math.abs(y-start[1])<=radius){best=[x,y];break;}if(best)start=best;}
  return {...d,...(custom||{}),w,h,start,collision,room,custom:!!custom};
 }
 function valid21(d,x,y){
  const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7;
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)return false;
  const index=y*w+x,collision=r?.collision||d.collision;
  const hasIndex=(a)=>Array.isArray(a)&&a.some(v=>Number.isInteger(v)?v===index:Array.isArray(v)&&v[0]===x&&v[1]===y);
  let blocked=Array.isArray(collision)&&Number(collision[index])!==0;
  if(hasIndex(d.manualWalks))blocked=false;
  if(hasIndex(d.manualBlocks))blocked=true;
  if(blocked)return false;
  return !(d.objects||[]).some(o=>{
   if(o.x!==x||o.y!==y)return false;
   if(o.actor!=null)return true;
   const asset=o.type==='asset'||!!o.asset_id||!!o.asset_category||!!o.sprite_ref;
   if(asset){if(o.collision_mode==='none'||o.collision_mode==='passable')return false;if(o.collision_mode==='base'||o.collision_mode==='solid')return true;return false;}
   if(['tile','floor','background','rug','carpet','decoration'].includes(o.type))return false;
   if(o.passable===true||o.blocks_movement===false||o.collision_mode==='none')return false;
   return true;
  });
 }
 function stair21(id){if(id==='bedroom')room('home',native21('home')?.start||[9,3]);else room('bedroom',native21('bedroom')?.start||[3,3]);}
 let lines=[],after=null,line=0,typing=null,fullText='',typed=false;
 const portraitNames={'Mãe':'mother','Professor Carvalho':'professor','Rival':'rival','Enfermeira':'nurse','Mercador':'merchant','Pesquisador':'researcher','Lia':'lia','Caminhante':'walker','Caio':'caio','Ravi':'ravi','Marina':'marina','Davi':'davi','Nina':'nina','Téo':'teo','Morador':'granito-resident','Rocket':'rocket','Nádia':'nadia','Brock':'brock','Misty':'misty','Lt. Surge':'surge','Erika':'erika','Koga':'koga','Sabrina':'sabrina','Blaine':'blaine','Giovanni':'giovanni','Lorelei':'elite','Bruno':'elite','Agatha':'elite','Lance':'elite','Campeão':'champion','Mewtwo':'mewtwo','Pesquisadora Helena':'researcher','Pesquisador dissidente':'researcher','Recruta Rocket':'rocket','Cientista Rocket':'rocket','Guardiã da Liga':'old-woman','Ex-funcionário':'researcher','Moradora':'old-woman','Guia da Ilha':'fisher-river','Astrônoma':'astronomer','Pesquisador Âmbar':'researcher','Comandante Rocket':'rocket','Jessie':'jessie','James':'james','Morador encapuzado':'old-man','Morador':'old-man','Recruta Rocket':'rocket','Agente Rocket':'rocket','Jardineira':'aurora-resident','Agente Rocket':'rocket','Marinheiro':'fisher-river','Técnica':'researcher','Instrutor':'instructor','Repórter':'reporter'};
 function portraitFor(who,explicit){if(explicit)return explicit;if(who.startsWith('Jornal Regional'))return 'anchor';if(who==='Moradora')return room10?.id==='rivalHome'?'neighbor':S.map===10?'celeste-resident':'aurora-resident';if(who==='Pescador')return S.map===8?'fisher-river':'fisher-lake';if(who==='Viajante')return S.map===7?'traveler-canyon':'traveler-rock';return portraitNames[who]||null;}
 function dialogueActor38(who){
  const candidates=(Chapter20.people[S.map]||[]).filter(n=>n.name===who);
  return candidates.sort((a,b)=>(Math.abs(a.x-S.x)+Math.abs(a.y-S.y))-(Math.abs(b.x-S.x)+Math.abs(b.y-S.y)))[0];
 }
 function actorPortrait38(n){
  if(!n||n.actor==null)return null;
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
  try{return RomArt14.actor(canvas.getContext('2d'),n.actor,64,115,'down',false,3)?canvas.toDataURL('image/png'):null;}catch(error){return null;}
 }
 function setPortrait38(pic,who,explicit){
  const actor=dialogueActor38(who),portrait=portraitFor(who,explicit);
  // Generic names can represent different people; use the exact map actor.
  const generic=actor&&!explicit&&(/Rocket|Morador|Pesquisador|Cientista|Agente|Treinador|Treinadora|Jardineira/i.test(who));
  const fallback=()=>{const src=actorPortrait38(actor);pic.onerror=null;if(src){pic.src=src;pic.parentElement.hidden=false;}else{pic.removeAttribute('src');pic.parentElement.hidden=true;}};
  pic.onerror=null;pic.alt='Retrato de '+who;
  if(generic){fallback();return;}
  if(!portrait){fallback();return;}
  const src='assets/portraits/'+portrait+'.png';
  pic.parentElement.hidden=false;pic.onerror=fallback;
  if(pic.getAttribute('src')!==src||!pic.complete||!pic.naturalWidth)pic.src=src;
 }
 function finishText(){clearInterval(typing);typing=null;$('story-text20').textContent=fullText;typed=true;}

 function blocked(){return !$('story-dialog20').hidden}
 function dialogue(items,done){lines=items;after=done;line=0;$('story-dialog20').hidden=false;showLine();}
 function showLine(){clearInterval(typing);const [who,text,explicit]=lines[line];$('story-who20').textContent=who;const news=who.startsWith('Jornal Regional')||who==='Repórter';$('story-dialog20').classList.toggle('news21',news);$('story-dialog20').querySelector('.story-content21 small').textContent=news?'JORNAL REGIONAL DOS ECOS · AO VIVO':'POKÉMON LAÇOS · VALE DOS ECOS';const pic=$('story-portrait21');setPortrait38(pic,who,explicit);fullText=text;typed=false;$('story-text20').textContent='';$('story-next20').textContent=line===lines.length-1?'Continuar':'Próximo';$('story-count20').textContent='';if(matchMedia('(prefers-reduced-motion: reduce)').matches){finishText();return;}let n=0;typing=setInterval(()=>{n+=3;$('story-text20').textContent=fullText.slice(0,n);if(n>=fullText.length)finishText();},24);}
 function next(){if(!blocked())return;Audio222.play('ui');if(!typed){finishText();return;}if(++line<lines.length){showLine();return}clearInterval(typing);$('story-dialog20').hidden=true;const cb=after;after=null;if(cb)cb();update();save();}
 function initial(){return {stage:'home',room:'bedroom',pos:[3,3],news:false,mother:false,trainers:{},rivalResult:null};}
 function normalize(v){if(!v||!['home','lab','choose','rival','depart','journey'].includes(v.stage))return null;return {...initial(),...v,trainers:v.trainers&&typeof v.trainers==='object'?v.trainers:{}};}
 function isRoom(id){return introRooms.includes(id)}
 function room(id,pos){const def=roomDefs[id];if(!def)return;Audio222.play('door');room10={id,map:S.map,name:def.name,service:'Interagir'};const native=native21(id);let q=pos||native?.start||def.start;if(native&&(!valid21(native,q[0],q[1])||(!S.story.nativeRooms21&&id===S.story.room)))q=native.start;const saved=!pos&&S.story.freeRoomId===id&&Array.isArray(S.story.freePos)&&S.story.freePos.length===2&&Number.isFinite(Number(S.story.freePos[0]))&&Number.isFinite(Number(S.story.freePos[1]));const wx=saved?Number(S.story.freePos[0]):q[0]+.5,wy=saved?Number(S.story.freePos[1]):q[1]+.5;if(native&&!valid21(native,Math.floor(wx),Math.floor(wy))){S.story.freeRoomId=null;S.story.freePos=null;}S.story.nativeRooms21=!!native;roomPlayer10={x:Math.floor(wx),y:Math.floor(wy),wx:native&& !valid21(native,Math.floor(wx),Math.floor(wy))?q[0]+.5:wx,wy:native&&!valid21(native,Math.floor(wx),Math.floor(wy))?q[1]+.5:wy};S.story.room=id;S.story.freeRoomId=id;S.story.freePos=[roomPlayer10.wx,roomPlayer10.wy];S.story.pos=[roomPlayer10.x,roomPlayer10.y];$('interior-title').textContent=def.name;$('interior').hidden=false;$('interior-service').innerHTML='<span aria-hidden="true">A</span>Interagir';if(typeof RoomMotion203!=='undefined')RoomMotion203.face('down');render();update();save();}
 function resume(){if(!S.mode)return;if(S.story.stage==='choose'&&!S.team.length){S.story.stage='lab';S.story.room='lab';}if(S.story.room&&isRoom(S.story.room)){room(S.story.room,null);return;}if(S.story.stage==='home')room('bedroom');else if(S.story.stage==='rival')room('lab');}
 function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;const known=new Set(['tv','mother','professor','balls','rival','neighbor']),px=roomPlayer10.wx??roomPlayer10.x+.5,py=roomPlayer10.wy??roomPlayer10.y+.5;return (d.objects||[]).map(o=>({o,d:Math.hypot(px-(o.x+.5),py-(o.y+.5))})).filter(v=>(v.o.interactable===true||v.o.interaction_type||known.has(v.o.type))&&v.d<=1.18).sort((a,b)=>a.d-b.d)[0]?.o||null;}
 function exit(){if(blocked())return;const id=room10.id;if(id==='bedroom'){stair21(id);return}if(id==='home'&&S.story.stage==='home'){dialogue([['Mãe','Antes de sair, veja o jornal na televisão e converse comigo.']]);return}if(id==='lab'&&['lab','choose','rival'].includes(S.story.stage)){dialogue([['Professor Carvalho','Espere um pouco! Ainda temos algo a fazer aqui.']]);return}Audio222.play('door');$('interior').hidden=true;room10=null;S.story.room=null;S.story.pos=null;S.story.freeRoomId=null;S.story.freePos=null;update();save();}
 function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy,objects=d.objects||[];const stairs=n?.stairs||(objects.find(o=>o.type==='stairs')?[objects.find(o=>o.type==='stairs').x,objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>Array.isArray(q)&&x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||objects.some(o=>o.x===x&&o.y===y))return;roomPlayer10={x,y,wx:x+.5,wy:y+.5};Audio222.play('step');S.story.pos=[x,y];S.story.freeRoomId=room10.id;S.story.freePos=[x+.5,y+.5];render();save();}
 let storyRoomFootstep0504=0,storyRoomRender0504=0;
 function moveFree(dx,dy,dt){
  if(blocked()||!room10||!isRoom(room10.id))return false;
  let vx=Number(dx)||0,vy=Number(dy)||0,mag=Math.hypot(vx,vy);if(mag<.015){if(typeof RoomMotion203!=='undefined')RoomMotion203.drive(0,0,false);return false;}if(mag>1){vx/=mag;vy/=mag;mag=1;}
  const seconds=Math.max(0,Math.min(.25,Number(dt)||0)),distance=3.35*seconds*mag;if(!distance)return false;
  const native=native21(),d=native||roomDefs[room10.id],objects=d.objects||[],wx0=roomPlayer10.wx??roomPlayer10.x+.5,wy0=roomPlayer10.wy??roomPlayer10.y+.5,r=.21,parts=Math.max(1,Math.ceil(distance/.055)),sx=vx*distance/parts,sy=vy*distance/parts;let wx=wx0,wy=wy0,moved=false;
  const validCell=(x,y)=>native?valid21(d,x,y):x>=1&&x<=10&&y>=2&&y<=5&&!objects.some(o=>o.x===x&&o.y===y&&(o.actor!=null||!['tile','floor','background','rug','carpet','decoration'].includes(o.type)&&o.passable!==true&&o.blocks_movement!==false));
  const can=(x,y)=>{if(x<r||y<r||x>(d.w||12)-r||y>(d.h||7)-r)return false;for(let ty=Math.floor(y-r);ty<=Math.floor(y+r);ty++)for(let tx=Math.floor(x-r);tx<=Math.floor(x+r);tx++)if(!validCell(tx,ty)){const cx=Math.max(tx,Math.min(tx+1,x)),cy=Math.max(ty,Math.min(ty+1,y)),ox=x-cx,oy=y-cy;if(ox*ox+oy*oy<r*r-1e-8)return false;}return true;};
  const stairObject=objects.find(o=>o.type==='stairs'),stairs=native?.stairs||(stairObject?[stairObject.x,stairObject.y]:null),exits=native?(native.exit||[]):room10.id==='bedroom'?[]:[d.exit];
  const trigger=(x,y)=>{if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return true;}if(exits.some(q=>Array.isArray(q)&&x===q[0]&&y===q[1])){exit();return true;}return false;};
  for(let i=0;i<parts;i++){
   const tryAt=(nx,ny)=>{const cx=Math.floor(wx),cy=Math.floor(wy),tx=Math.floor(nx),ty=Math.floor(ny);if((tx!==cx||ty!==cy)&&trigger(tx,ty))return 'trigger';if(!can(nx,ny))return false;wx=nx;wy=ny;return true;};
   let result=tryAt(wx+sx,wy+sy);if(result==='trigger')return true;if(!result){result=tryAt(wx+sx,wy);if(result==='trigger')return true;if(!result){result=tryAt(wx,wy+sy);if(result==='trigger')return true;}}
   if(result)moved=true;
  }
  if(moved){roomPlayer10.wx=wx;roomPlayer10.wy=wy;roomPlayer10.x=Math.floor(wx);roomPlayer10.y=Math.floor(wy);S.story.pos=[roomPlayer10.x,roomPlayer10.y];S.story.freeRoomId=room10.id;S.story.freePos=[wx,wy];if(typeof RoomMotion203!=='undefined')RoomMotion203.drive(vx,vy,true);if(performance.now()-storyRoomFootstep0504>260){Audio222.play('step');storyRoomFootstep0504=performance.now();}if(performance.now()-storyRoomRender0504>25){storyRoomRender0504=performance.now();if(typeof Story20!=='undefined'&&typeof Story20.render==='function')Story20.render();else render();}if(typeof scheduleMovementSave34==='function')scheduleMovementSave34();}else if(typeof RoomMotion203!=='undefined')RoomMotion203.drive(0,0,false);
  return moved;
 }
 function service(){if(blocked())return;const o=nearObject();if(!o)return;if(o.type==='stairs'){room(room10.id==='bedroom'?'home':'bedroom',room10.id==='bedroom'?[9,3]:[9,3]);return}
 if(o.type==='tv'){dialogue([['Jornal Regional dos Ecos · AO VIVO','Autoridades investigam relatos de Pokémon que abandonaram seus treinadores sem motivo aparente.'],['Repórter','Testemunhas afirmam que alguns interromperam batalhas e fugiram. Pesquisadores ainda não encontraram uma explicação.'],['Repórter','A investigação continua. Voltaremos com novas informações.']],()=>{S.story.news=true;render()});return;}
 if(o.type==='mother'){if(!S.story.news){dialogue([['Mãe','Bom dia! Você viu o noticiário? A televisão está ligada ali.']]);return;}if(S.story.stage==='home'){dialogue([['Mãe','Que notícias estranhas... Espero que descubram logo o que está acontecendo.'],['Mãe','Ah, quase esqueci! O Professor Carvalho pediu para você passar no laboratório hoje.'],['Mãe','Chegou o grande dia. Você vai receber seu primeiro Pokémon! O laboratório fica a leste da vila.']],()=>{S.story.mother=true;S.story.stage='lab';render()});return;}if(S.story.stage==='depart'){dialogue([['Mãe','Cuide bem do seu novo companheiro. Volte sempre que precisar!'] ],()=>{S.story.stage='journey';render()});return;}dialogue([['Mãe','Boa sorte na jornada!']]);return;}
 if(o.type==='professor'||o.type==='balls'){if(S.story.stage==='lab'){dialogue([['Professor Carvalho','Ah, finalmente você chegou! Estávamos esperando por você.'],['Rival','Demorou! Quero ver qual Pokémon você vai escolher.'],['Professor Carvalho','O mundo dos Pokémon guarda maravilhas e mistérios. Um Pokémon não é apenas um companheiro de batalha: é um ser que sente, aprende e confia em você.'],['Professor Carvalho','Escolha aquele que caminhará ao seu lado.']],()=>{S.story.stage='choose';$('starter-select').hidden=false;$('mode-select').hidden=true;$('starter').hidden=false;save();});return;}if(S.story.stage==='rival'){beginRival();return;}dialogue([['Professor Carvalho','Investigue qualquer comportamento estranho e cuide do seu companheiro.']]);return;}
 if(o.type==='rival'){if(S.story.stage==='rival'){beginRival();return;}dialogue([['Rival','Vamos descobrir quem será o melhor treinador do Vale!']]);return;}
 if(o.type==='neighbor'||o.type==='npc'||o.interactable===true){const who=o.name||'Moradora',text=o.text||'Olá! Seja bem-vindo.';dialogue([[who,text,o.portrait||'neighbor']]);return;}
  // Decorative assets and unknown object types are never dialogue targets.
  return;
 }
 function choose(id){if(S.story.stage!=='choose'||S.team.length)return;S.team=[make(id,5)];Memories25.origin(S.team[0],true);S.team[0].companionMain=true;S.caught=[id];S.active=0;delete S.companionUid;S.story.starter=id;S.story.rivalId=({p001:'p004',p004:'p007',p007:'p001'})[id]||'p001';S.story.stage='rival';$('starter').hidden=true;update();save();dialogue([['Professor Carvalho',`${species[id].name} será seu companheiro. Cuide bem dele!`],['Rival',`Eu escolho ${species[S.story.rivalId].name}! Vamos testar nossos Pokémon?`]],beginRival);}
 function beginRival(){if(B||S.story.stage!=='rival'||!S.team.length)return;$('interior').hidden=true;room10=null;S.story.room='lab';S.story.pos=native21('lab')?[6,11]:[5,5];S.team.forEach(restore08);save();start(S.story.rivalId||'p001',5,'rival');}
 function finishRival(won,reward=""){Audio222.play(won?'victory':'faint');S.story.rivalResult=won?'win':'loss';S.story.stage='depart';S.team.forEach(restore08);S.balls+=5;S.potions+=2;S.story.room='lab';S.story.pos=[5,3];end(won?'Você venceu o primeiro duelo! '+reward:'Seu rival venceu o primeiro duelo.');room('lab',native21('lab')?[6,5]:[5,3]);dialogue([['Rival',won?'Nada mal! Mas na próxima eu vou vencer.':'Viu só? Na próxima, quero uma revanche!'],['Professor Carvalho','Muito bem! O importante é aprender com cada batalha. Aqui estão a Pokédex, cinco Pokébolas e duas poções.'],['Professor Carvalho','Talvez você tenha ouvido as notícias sobre os desaparecimentos. Se perceber algo estranho na sua jornada, venha falar comigo.'],['Professor Carvalho','Seu vínculo cresce quando vocês caminham juntos. Despeça-se de sua mãe e siga para a Rota 01. Boa sorte!']],()=>{render()});}
 // A despedida pode acontecer na saída, evitando um retorno obrigatório à casa.
 function leaveTown(dest){
  if(S.story.stage==='journey'&&S.team.length){changeMap(dest);return;}
  if(S.story.stage==='depart'&&S.team.length){
   dialogue([['Mãe','Espere! Vim me despedir antes de você partir.'],['Mãe','Cuide bem do seu companheiro. Volte sempre que precisar. Boa jornada!']],()=>{S.story.stage='journey';changeMap(dest);});return;
  }
  const hint=({home:'Assista ao jornal e converse com sua mãe antes de partir.',lab:'Visite o laboratório do Professor Carvalho, no lado direito da vila.',choose:'Escolha seu primeiro Pokémon no laboratório.',rival:'Conclua o primeiro duelo com seu rival no laboratório.'})[S.story.stage]||'Receba seu primeiro Pokémon com Carvalho antes de partir.';
  dialogue([['Vila Aurora',hint]]);
 }
 function objective(){return ({home:'Assista ao jornal e fale com sua mãe',lab:'Vá ao laboratório do Professor Carvalho',choose:'Escolha seu primeiro Pokémon',rival:'Enfrente seu rival',depart:'Despeça-se de sua mãe em casa ou siga à saída leste',journey:S.misty23?'Segunda insígnia conquistada!':S.leader?(S.map===10?'Desafie Misty no ginásio':'Siga as rotas até Costa Celeste'):S.map===6?'Desafie Brock no ginásio':'Explore as rotas até Cidade Granito'})[S.story.stage]||'Explore a região';}
 function renderNative21(){const d=native21();if(!d||!d.room)return false;const c=$('interior-canvas').getContext('2d'),r=d.room,cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;c.fillStyle='#172726';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;c.drawImage(r.image,ox,oy,r.w*k,r.h*k);const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?(o.type==='tv'?'Interagir · assistir ao jornal':'Interagir · conversar'):room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';return true;}

// WORLD_CREATOR_INTERIOR_ASSETS_295 — original furniture, painted tiles and full-room backgrounds.
const __wcInteriorImages295=new Map();
function __wcInteriorImage295(ref){if(!ref)return null;let im=__wcInteriorImages295.get(ref);if(im)return im;im=new Image();__wcInteriorImages295.set(ref,im);im.onload=()=>{if(room10&&Story20.isRoom(room10.id))render()};im.src=new URL(ref+'?v=2.9.5',document.baseURI).href;return im;}
function __wcDrawInteriorObjects295(c,objects,ox,oy,k,fullW,fullH){
 const list=objects||[];
 for(const o of list){if(o.type!=='background'||!o.sprite_ref)continue;const im=__wcInteriorImage295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,ox+(Number(o.x)||0)*k,oy+(Number(o.y)||0)*k,fullW,fullH)}}
 for(const o of list){if(o.type==='background')continue;if(o.sprite_ref){const im=__wcInteriorImage295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}}else if(o.actor==null&&o.type!=='tile'){const x=ox+o.x*k,y=oy+o.y*k,t=k;c.save();c.fillStyle='#725b43';c.strokeStyle='#332c24';c.lineWidth=Math.max(1,t/16);if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(x+t/2,y+t*.42,t*.31,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(x+t*.42,y+t*.62,t*.16,t*.28)}else if(o.type==='table'||o.type==='counter'){c.fillRect(x+t*.1,y+t*.3,t*.8,t*.45);c.fillStyle='#c79b62';c.fillRect(x+t*.06,y+t*.2,t*.88,t*.2)}else if(o.type==='chair'){c.fillRect(x+t*.25,y+t*.2,t*.5,t*.18);c.fillRect(x+t*.25,y+t*.38,t*.15,t*.5);c.fillRect(x+t*.6,y+t*.38,t*.15,t*.5)}else{c.fillRect(x+t*.18,y+t*.18,t*.64,t*.64)}c.restore()}}
}
function __wcDrawInteriorActors295(c,d,ox,oy,k){const p=RoomMotion203.position(),actors=(d.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:o.dir||'down',walking:!!o.walking}));if(d.npc)actors.push({x:d.npc[0],y:d.npc[1],id:d.npc[2],dir:'down',walking:false});actors.push({...p,id:S.avatar===7?7:0,dir:p.dir||'down',walking:!!p.walking});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,o.dir||'down',!!o.walking,k/16))}
const __wcRenderNative21Base295=renderNative21;
renderNative21=function(){const ok=__wcRenderNative21Base295();if(!ok)return ok;const d=native21(),r=d?.room;if(!d||!r)return ok;const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;__wcDrawInteriorObjects295(c,d.objects,ox,oy,k,r.w*k,r.h*k);__wcDrawInteriorActors295(c,d,ox,oy,k);return ok};
const __wcRenderStoryRoomBase295=render;
render=function(){__wcRenderStoryRoomBase295();if(!room10||!Story20.isRoom(room10.id))return;const d=native21(),r=d?.room;if(r)return;const q=d||roomDefs[room10.id];if(!q)return;const c=$('interior-canvas').getContext('2d'),tile=48;__wcDrawInteriorObjects295(c,q.objects,0,0,tile,c.canvas.width,c.canvas.height);__wcDrawInteriorActors295(c,q,0,0,tile)};
/* END_WORLD_CREATOR_INTERIOR_ASSETS_295 */



 function render(){if(!room10||!isRoom(room10.id))return;if(renderNative21())return;const d={...roomDefs[room10.id],...(native21()||{})},c=$('interior-canvas').getContext('2d'),t=48;const f=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};c.imageSmoothingEnabled=false;f(0,0,576,336,'#162b30');f(24,12,528,88,'#9ca9a1');f(24,12,528,7,'#e9d6ae');for(let y=2;y<=6;y++)for(let x=1;x<=10;x++){f(x*t,y*t,t,t,(x+y)%2?'#c6b58f':'#dac9a3');f(x*t,y*t+46,t,2,'#ad9879');}
 const lab=room10.id==='lab';if(lab){f(48,99,480,235,'#b9d4c8');for(let y=2;y<=6;y++)for(let x=1;x<=10;x++)f(x*t,y*t+46,t,2,'#a2b9ab');}
 function label(s,x,y){c.fillStyle='#18343a';c.fillRect(x-37,y-14,74,18);c.fillStyle='#fff0cc';c.textAlign='center';c.font='bold 11px system-ui';c.fillText(s,x,y-1)}
 for(const o of d.objects){let X=o.x*t,Y=o.y*t;if(o.actor!=null){RomArt14.actor(c,o.actor,X+24,Y+44,'down',false,2.4);label(({mother:'Mãe',professor:'Carvalho',rival:'Rival',neighbor:'Moradora'})[o.type],X+24,Y-3);continue;}if(o.type==='tv'){f(X+4,Y+3,40,32,'#34434a');f(X+8,Y+7,32,21,'#6697a7');f(X+10,Y+9,27,5,'#bedee1');f(X+12,Y+21,23,3,'#e0c272');f(X+13,Y+35,22,5,'#785d44');label('TV',X+24,Y-2);}else if(o.type==='stairs'){f(X+3,Y+1,42,45,'#715f49');for(let i=0;i<5;i++)f(X+5,Y+4+i*8,38,5,'#cfad7b');label('Escada',X+24,Y-2);}else if(o.type==='bed'){f(X+3,Y+2,40,46,'#6c5342');f(X+6,Y+5,34,13,'#fff1d4');f(X+6,Y+21,34,23,'#ba7371');}else{f(X,Y+6,48,32,'#7b8e83');f(X+2,Y+3,44,26,'#f0e6d2');for(let i=0;i<3;i++){c.fillStyle='#bd554d';c.beginPath();c.arc(X+10+14*i,Y+16,5,0,Math.PI*2);c.fill();}label('Iniciais',X+24,Y-2);}}
 if(room10.id!=='bedroom'){f(5*t,6*t,48,35,'#a25d58');f(5*t+4,6*t+4,40,25,'#cf8c75');label('Saída',5*t+24,6*t+18);}
 const p=RoomMotion203.position();RomArt14.actor(c,S.avatar===7?7:0,p.x*t+24,p.y*t+44,p.dir,p.walking,2.4);const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?'Pressione E ou Interagir.':room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';
 }
 function init(){ $('story-next20').onclick=next;window.addEventListener('keydown',e=>{if(blocked()){e.stopImmediatePropagation();if(['e','enter',' '].includes(e.key.toLowerCase())&&!e.repeat){e.preventDefault();next();}}},true);RomArt14.ready.then(()=>{if(S.mode&&!S.story.room&&S.story.stage==='choose')S.story.stage='lab';if(S.mode&&(S.story.room||S.story.stage==='home'||S.story.stage==='rival'))resume();}); }
 return {initial,normalize,isRoom,room,resume,exit,step,moveFree,service,render,choose,finishRival,leaveTown,objective,dialogue,blocked,init,portraitFor};
})();