'use strict';
// Pokémon Laços • Capítulo I. The world graph, map ecology and story checkpoints are data-driven.
const Chapter20=(()=>{
 const names=['Vila Aurora','Rota 01 — Alvorada','Rota 02 — Bosque Verde','Rota 03 — Lago Sereno','Rota 04 — Vale Rochoso','Rota 05 — Pedra Alta','Cidade Granito','Rota 06 — Desfiladeiro','Rota 07 — Rio dos Ecos','Rota 08 — Costa Serena','Costa Celeste'];
 const buildings=[
 {map:0,x:7,y:10,id:'home',name:'Sua casa',service:'Entrar',art:'home',box:[6,5,5,5]},
 {map:0,x:21,y:10,id:'rivalHome',name:'Casa do rival',service:'Conversar',art:'home',box:[20,5,5,5]},
 {map:0,x:31,y:17,id:'lab',name:'Laboratório Carvalho',service:'Falar com Carvalho',art:'lab',box:[28,12,7,5]},
 {map:0,x:9,y:20,id:'shop',name:'Mercado da Vila',service:'Abrir loja',art:'shop',box:[7,16,4,4]},
 {map:0,x:17,y:20,id:'center',name:'Centro Pokémon',service:'Recuperar equipe',art:'heal',box:[15,15,5,5]},
 {map:0,x:23,y:20,id:'training',name:'Central de Treinamento',service:'Iniciar treinamento',art:'home',box:[21,15,5,5]},
 {map:6,x:22,y:18,id:'training',name:'Central de Treinamento',service:'Iniciar treinamento',art:'home',box:[20,14,5,4]},
 {map:6,x:7,y:10,id:'center',name:'Centro Pokémon de Granito',service:'Recuperar equipe',art:'heal',box:[5,5,5,5]},
 {map:6,x:15,y:10,id:'shop',name:'Mercado de Granito',service:'Abrir loja',art:'shop',box:[13,6,4,4]},
 {map:6,x:30,y:15,id:'gym',name:'Ginásio do Brock',service:'Desafiar Brock',art:'gym',box:[27,10,6,5]},
 {map:10,x:7,y:10,id:'center',name:'Centro Pokémon de Celeste',service:'Recuperar equipe',art:'heal',box:[5,5,5,5]},
 {map:10,x:15,y:10,id:'shop',name:'Mercado de Celeste',service:'Abrir loja',art:'shop',box:[13,6,4,4]},
 {map:10,x:22,y:18,id:'training',name:'Central de Treinamento',service:'Iniciar treinamento',art:'home',box:[20,14,5,4]},
 {map:10,x:30,y:15,id:'gym',name:'Ginásio da Misty',service:'Desafiar Misty',art:'gym',box:[27,10,6,5]}
 ];
 const n=(x,y,name,kind,actor,extra={})=>({x,y,name,kind,actor,color:'#e4c18d',...extra});
 const people=[
 [n(9,11,'Moradora','talk',25,{text:'Dizem que Pokémon estão desaparecendo. Você ouviu o jornal?' }),n(29,18,'Pesquisador','talk',56,{text:'O Professor Carvalho está no laboratório.'})],
 [n(12,7,'Lia','trainer',22,{key:'lia',id:'p019',lv:4}),n(23,10,'Caminhante','talk',25,{text:'Se tiver dificuldades, volte à vila para recuperar seus Pokémon.'})],
 [n(10,10,'Caio','trainer',23,{key:'caio',id:'p013',lv:6}),n(19,7,'Ravi','ranger',56,{key:'ravi',id:'p021',lv:6})],
 [n(11,7,'Marina','trainer',25,{key:'marina',id:'p060',lv:8}),n(22,9,'Pescador','talk',56,{text:'Os Pokémon de água podem ser uma grande ajuda contra Brock.'}),n(5,10,'Enfermeira','heal',64)],
 [n(11,8,'Davi','trainer',23,{key:'davi',id:'p074',lv:10}),n(23,10,'Viajante','talk',25,{text:'Vi sujeitos de uniforme preto perto das rochas. Tinham um R vermelho...'} )],
 [n(10,7,'Nina','trainer',22,{key:'nina',id:'p056',lv:11}),n(22,11,'Téo','trainer',23,{key:'teo',id:'sand',lv:12})],
 [n(11,10,'Morador','talk',25,{text:'Brock é especialista em Pedra. Água e Planta são ótimas opções!' })],
 [n(12,7,'Rocket','trainer',23,{key:'rocket23',id:'p023',lv:15}),n(21,10,'Viajante','talk',25,{text:'Encontrei Pokébolas vazias perto da passagem. Será que a Rocket sabe de algo?'})],
 [n(10,7,'Rival','trainer',72,{key:'rival23',id:'p019',lv:17}),n(21,10,'Pescador','talk',56,{text:'O rio leva até Costa Celeste. Tente pescar às margens!'})],
 [n(10,7,'Nádia','trainer',22,{key:'nadia23',id:'p098',lv:18}),n(13,10,'Enfermeira','heal',64)],
 [n(11,10,'Moradora','talk',25,{text:'Misty protege nossa cidade. Alguns Pokémon partiram em direção ao mar.'})]
 ];
 function dimensions(m){return m===0||m===6||m===10?[40,24]:[30,18]}
 function layout(m){const [w,h]=dimensions(m),a=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'tree':'plain'));
  const r=(x,y,ww,hh,t)=>{for(let j=y;j<y+hh;j++)for(let i=x;i<x+ww;i++)if(a[j]?.[i]!==undefined)a[j][i]=t;};
  if(m===0){r(1,1,38,2,'tree');r(1,3,3,18,'tree');r(36,3,3,6,'tree');r(1,22,38,1,'tree');r(25,3,9,6,'water');r(26,2,7,1,'water');r(4,11,35,2,'path');r(7,10,1,2,'path');r(21,10,1,2,'path');r(9,13,2,8,'path');r(17,13,2,8,'path');r(31,10,2,3,'path');r(31,17,2,3,'path');r(9,20,23,1,'path');r(35,10,5,3,'path');}
  else if(m===6||m===10){r(1,1,38,2,'tree');r(2,3,2,5,'tree');r(19,3,6,6,'water');r(35,4,4,15,'tree');r(3,20,32,3,'tree');r(0,8,5,2,'path');r(4,8,1,4,'path');r(4,11,30,2,'path');r(7,10,1,2,'path');r(15,10,1,2,'path');r(30,13,2,4,'path');if(m===6)r(32,11,8,2,'path');}
  else { // Five distinct route pilots with open, reversible east-west connections.
   if(m===1){r(2,1,8,3,'tree');r(19,1,10,3,'tree');r(2,13,8,4,'tree');r(23,13,6,4,'tree');r(4,4,7,3,'grass');r(17,4,9,3,'grass');r(10,11,9,5,'grass');}
   if(m===2){r(1,1,28,3,'tree');r(1,12,6,5,'tree');r(23,12,6,5,'tree');r(2,5,5,3,'tree');r(12,5,3,2,'tree');r(21,4,7,3,'grass');r(7,4,5,3,'grass');r(8,11,7,5,'grass');r(17,11,5,5,'grass');}
   if(m===3){r(1,1,9,3,'tree');r(15,2,12,5,'water');r(15,4,12,3,'water');r(15,10,12,5,'water');r(14,10,1,5,'grass');r(27,10,2,5,'grass');r(4,4,7,3,'grass');r(6,12,7,4,'grass');r(1,15,4,2,'tree');}
   if(m===4){r(1,1,28,3,'tree');r(1,12,9,5,'tree');r(19,13,10,4,'tree');r(8,4,5,3,'grass');r(19,4,8,3,'grass');r(12,11,6,5,'grass');r(2,5,3,2,'tree');r(25,10,3,2,'tree');}
   if(m===5){r(1,1,7,4,'tree');r(22,1,7,4,'tree');r(1,13,9,4,'tree');r(22,13,7,4,'tree');r(9,2,7,5,'grass');r(17,5,10,2,'grass');r(5,10,6,3,'grass');r(14,11,7,5,'grass');}
   if(m===7){r(1,1,28,3,'tree');r(1,13,28,4,'tree');r(4,4,6,4,'grass');r(15,4,11,3,'grass');r(12,11,8,2,'grass');}
   if(m===8){r(1,1,9,3,'tree');r(14,2,12,5,'water');r(14,10,12,6,'water');r(3,4,8,3,'grass');r(3,11,9,5,'grass');r(26,10,3,5,'grass');}
   if(m===9){r(1,1,28,2,'tree');r(17,3,12,4,'water');r(15,10,14,6,'water');r(4,4,10,3,'grass');r(3,11,10,5,'grass');}
   r(0,8,30,2,'path');r(10,7,2,5,'path');r(20,7,2,5,'path');
  }
  for(const b of buildings.filter(b=>b.map===m)){r(...b.box,'house');r(b.x,b.y,1,1,'path');}
  return a;
 }
 function paintBuildings(c,m){for(const b of buildings.filter(b=>b.map===m)){const [x,y,w,h]=b.box,im=RomArt14.buildings[b.art];if(im){const k=Math.min(w*32/im.width,h*32/im.height),ww=im.width*k,hh=im.height*k;c.drawImage(im,x*32+(w*32-ww)/2,(y+h)*32-hh,ww,hh);if(b.id==='training'){c.fillStyle='#173c35';c.fillRect(x*32+10,y*32+7,w*32-20,20);c.fillStyle='#f4d58b';c.font='bold 12px system-ui';c.textAlign='center';c.fillText('TREINAMENTO',x*32+w*16,y*32+21);}}else{c.fillStyle='#745f47';c.fillRect(x*32+3,y*32+3,w*32-6,h*32-6);c.fillStyle='#ead8aa';c.font='bold 14px system-ui';c.textAlign='center';c.fillText(b.name,x*32+w*16,y*32+h*16);}}}
 function transition(m,x,y){if(m===0&&x===39&&[10,11,12].includes(y))return {map:1,x:1,y:8};if(m>=1&&m<=5&&x===0&&[8,9].includes(y))return m===1?{map:0,x:38,y:11}:{map:m-1,x:28,y:8};if(m>=1&&m<=5&&x===29&&[8,9].includes(y))return m===5?{map:6,x:1,y:8}:{map:m+1,x:1,y:8};if(m===6&&x===0&&[8,9].includes(y))return {map:5,x:28,y:8};if(m===6&&x===39&&[11,12].includes(y))return {map:7,x:1,y:8};if(m>=7&&m<=9&&x===0&&[8,9].includes(y))return m===7?{map:6,x:38,y:11}:{map:m-1,x:28,y:8};if(m>=7&&m<=9&&x===29&&[8,9].includes(y))return {map:m+1,x:1,y:8};if(m===10&&x===0&&[8,9].includes(y))return {map:9,x:28,y:8};return null;}
 return {names,buildings,people,dimensions,layout,paintBuildings,transition};
})();
const Story20=(()=>{
 const introRooms=['bedroom','home','lab','rivalHome'];
 const roomDefs={bedroom:{name:'Seu quarto',start:[3,3],objects:[{x:2,y:2,type:'bed'},{x:9,y:2,type:'stairs'}],exit:[9,2]},home:{name:'Sua casa — Sala',start:[9,3],objects:[{x:3,y:2,type:'tv'},{x:7,y:3,type:'mother',actor:88},{x:9,y:2,type:'stairs'}],exit:[5,6]},lab:{name:'Laboratório do Professor Carvalho',start:[5,5],objects:[{x:5,y:2,type:'professor',actor:71},{x:8,y:3,type:'rival',actor:72},{x:3,y:2,type:'balls'}],exit:[5,6]},rivalHome:{name:'Casa do rival',start:[5,5],objects:[{x:6,y:3,type:'neighbor',actor:25}],exit:[5,6]}};
 const nativeDefs21={bedroom:{name:'Casa Aurora — quarto',start:[5,7],stairs:[10,2],objects:[]},home:{name:'Casa Aurora — térreo',start:[10,3],stairs:[10,2],exit:[[4,8],[5,8]],objects:[{x:6,y:1,type:'tv'},{x:8,y:4,type:'mother',actor:88}]},lab:{name:'Laboratório Carvalho',start:[6,11],exit:[[5,12],[6,12],[7,12]],objects:[{x:6,y:3,type:'professor',actor:71},{x:5,y:4,type:'rival',actor:72},{x:9,y:4,type:'balls'}]},rivalHome:{name:'Casa do rival',start:[4,7],exit:[[3,8],[4,8],[5,8]],objects:[{x:10,y:6,type:'neighbor',actor:25}]}};
 function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name];return r&&Array.isArray(r.collision)&&r.collision.length===r.w*r.h?{...d,room:r}:null;}
 function valid21(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.room.w&&y<d.room.h&&d.room.collision[y*d.room.w+x]===0&&!d.objects.some(o=>o.x===x&&o.y===y);}
 function stair21(id){if(id==='bedroom')room('home',native21('home')?[10,3]:[9,3]);else room('bedroom',native21('bedroom')?[10,3]:[9,3]);}
 let lines=[],after=null,line=0,typing=null,fullText='',typed=false;
 const portraitNames={'Mãe':'mother','Professor Carvalho':'professor','Rival':'rival','Enfermeira':'nurse','Mercador':'merchant'};
 function finishText(){clearInterval(typing);typing=null;$('story-text20').textContent=fullText;typed=true;}

 function blocked(){return !$('story-dialog20').hidden}
 function dialogue(items,done){lines=items;after=done;line=0;$('story-dialog20').hidden=false;showLine();}
 function showLine(){clearInterval(typing);const [who,text]=lines[line];$('story-who20').textContent=who;const pic=$('story-portrait21'),portrait=portraitNames[who];pic.parentElement.hidden=!portrait;if(portrait){const src='assets/portraits/'+portrait+'.png';if(pic.getAttribute('src')!==src)pic.src=src;pic.alt='Retrato de '+who;}else{pic.removeAttribute('src');pic.alt='';}fullText=text;typed=false;$('story-text20').textContent='';$('story-next20').textContent=line===lines.length-1?'Continuar':'Próximo';$('story-count20').textContent='';if(matchMedia('(prefers-reduced-motion: reduce)').matches){finishText();return;}let n=0;typing=setInterval(()=>{n+=3;$('story-text20').textContent=fullText.slice(0,n);if(n>=fullText.length)finishText();},24);}
 function next(){if(!blocked())return;Audio222.play('ui');if(!typed){finishText();return;}if(++line<lines.length){showLine();return}clearInterval(typing);$('story-dialog20').hidden=true;const cb=after;after=null;if(cb)cb();update();save();}
 function initial(){return {stage:'home',room:'bedroom',pos:[3,3],news:false,mother:false,trainers:{},rivalResult:null};}
 function normalize(v){if(!v||!['home','lab','choose','rival','depart','journey'].includes(v.stage))return null;return {...initial(),...v,trainers:v.trainers&&typeof v.trainers==='object'?v.trainers:{}};}
 function isRoom(id){return introRooms.includes(id)}
 function room(id,pos){const def=roomDefs[id];if(!def)return;Audio222.play('door');room10={id,name:def.name,service:'Interagir'};const native=native21(id);let q=pos||native?.start||def.start;if(native&&(!valid21(native,q[0],q[1])||(!S.story.nativeRooms21&&id===S.story.room)))q=native.start;S.story.nativeRooms21=!!native;roomPlayer10={x:q[0],y:q[1]};S.story.room=id;S.story.pos=[...q];$('interior-title').textContent=def.name;$('interior').hidden=false;$('interior-service').innerHTML='<span aria-hidden="true">A</span>Interagir';render();update();save();}
 function resume(){if(!S.mode)return;if(S.story.stage==='choose'&&!S.team.length){S.story.stage='lab';S.story.room='lab';}if(S.story.room&&isRoom(S.story.room)){room(S.story.room,S.story.pos);return;}if(S.story.stage==='home')room('bedroom');else if(S.story.stage==='rival')room('lab');}
 function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return d.objects.find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}
 function exit(){if(blocked())return;const id=room10.id;if(id==='bedroom'){stair21(id);return}if(id==='home'&&S.story.stage==='home'){dialogue([['Mãe','Antes de sair, veja o jornal na televisão e converse comigo.']]);return}if(id==='lab'&&['lab','choose','rival'].includes(S.story.stage)){dialogue([['Professor Carvalho','Espere um pouco! Ainda temos algo a fazer aqui.']]);return}Audio222.play('door');$('interior').hidden=true;room10=null;S.story.room=null;S.story.pos=null;update();save();}
 function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;const stairs=n?.stairs||(d.objects.find(o=>o.type==='stairs')?[d.objects.find(o=>o.type==='stairs').x,d.objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||d.objects.some(o=>o.x===x&&o.y===y))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}
 function service(){if(blocked())return;const o=nearObject();if(!o)return;if(o.type==='stairs'){room(room10.id==='bedroom'?'home':'bedroom',room10.id==='bedroom'?[9,3]:[9,3]);return}
 if(o.type==='tv'){dialogue([['Jornal Regional dos Ecos · AO VIVO','Autoridades investigam relatos de Pokémon que abandonaram seus treinadores sem motivo aparente.'],['Repórter','Testemunhas afirmam que alguns interromperam batalhas e fugiram. Pesquisadores ainda não encontraram uma explicação.'],['Repórter','A investigação continua. Voltaremos com novas informações.']],()=>{S.story.news=true;render()});return;}
 if(o.type==='mother'){if(!S.story.news){dialogue([['Mãe','Bom dia! Você viu o noticiário? A televisão está ligada ali.']]);return;}if(S.story.stage==='home'){dialogue([['Mãe','Que notícias estranhas... Espero que descubram logo o que está acontecendo.'],['Mãe','Ah, quase esqueci! O Professor Carvalho pediu para você passar no laboratório hoje.'],['Mãe','Chegou o grande dia. Você vai receber seu primeiro Pokémon! O laboratório fica a leste da vila.']],()=>{S.story.mother=true;S.story.stage='lab';render()});return;}if(S.story.stage==='depart'){dialogue([['Mãe','Cuide bem do seu novo companheiro. Volte sempre que precisar!'] ],()=>{S.story.stage='journey';render()});return;}dialogue([['Mãe','Boa sorte na jornada!']]);return;}
 if(o.type==='professor'||o.type==='balls'){if(S.story.stage==='lab'){dialogue([['Professor Carvalho','Ah, finalmente você chegou! Estávamos esperando por você.'],['Rival','Demorou! Quero ver qual Pokémon você vai escolher.'],['Professor Carvalho','O mundo dos Pokémon guarda maravilhas e mistérios. Um Pokémon não é apenas um companheiro de batalha: é um ser que sente, aprende e confia em você.'],['Professor Carvalho','Escolha aquele que caminhará ao seu lado.']],()=>{S.story.stage='choose';$('starter-select').hidden=false;$('mode-select').hidden=true;$('starter').hidden=false;save();});return;}if(S.story.stage==='rival'){beginRival();return;}dialogue([['Professor Carvalho','Investigue qualquer comportamento estranho e cuide do seu companheiro.']]);return;}
 if(o.type==='rival'){if(S.story.stage==='rival'){beginRival();return;}dialogue([['Rival','Vamos descobrir quem será o melhor treinador do Vale!']]);return;}
 dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.']]);
 }
 function choose(id){if(S.story.stage!=='choose'||S.team.length)return;S.team=[make(id,5)];S.caught=[id];S.active=0;delete S.companionUid;S.story.starter=id;S.story.rivalId=({p001:'p004',p004:'p007',p007:'p001'})[id]||'p001';S.story.stage='rival';$('starter').hidden=true;update();save();dialogue([['Professor Carvalho',`${species[id].name} será seu companheiro. Cuide bem dele!`],['Rival',`Eu escolho ${species[S.story.rivalId].name}! Vamos testar nossos Pokémon?`]],beginRival);}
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
 function objective(){return ({home:'Assista ao jornal e fale com sua mãe',lab:'Vá ao laboratório do Professor Carvalho',choose:'Escolha seu primeiro Pokémon',rival:'Enfrente seu rival',depart:'Despeça-se de sua mãe em casa ou siga à saída leste',journey:S.misty23?'Segunda insígnia conquistada!':S.leader?(S.map===10?'Desafie Misty no ginásio':'Siga para Costa Celeste pela saída leste de Granito'):S.map===6?'Desafie Brock no ginásio':'Explore as rotas até Cidade Granito'})[S.story.stage]||'Explore a região';}
 function renderNative21(){const d=native21();if(!d)return false;const c=$('interior-canvas').getContext('2d'),r=d.room,cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;c.fillStyle='#172726';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;c.drawImage(r.image,ox,oy,r.w*k,r.h*k);const actor=(id,x,y,dir,walk)=>RomArt14.actor(c,id,ox+(x+.5)*k,oy+(y+1)*k,dir,walk,k/16);const p=RoomMotion203.position(),actors=d.objects.filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:'down',walking:false}));actors.push({...p,id:S.avatar===7?7:0});actors.sort((a,b)=>a.y-b.y).forEach(o=>actor(o.id,o.x,o.y,o.dir,o.walking));const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?(o.type==='tv'?'Interagir · assistir ao jornal':'Interagir · conversar'):room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';return true;}
 function render(){if(!room10||!isRoom(room10.id))return;if(renderNative21())return;const d=roomDefs[room10.id],c=$('interior-canvas').getContext('2d'),t=48;const f=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};c.imageSmoothingEnabled=false;f(0,0,576,336,'#162b30');f(24,12,528,88,'#9ca9a1');f(24,12,528,7,'#e9d6ae');for(let y=2;y<=6;y++)for(let x=1;x<=10;x++){f(x*t,y*t,t,t,(x+y)%2?'#c6b58f':'#dac9a3');f(x*t,y*t+46,t,2,'#ad9879');}
 const lab=room10.id==='lab';if(lab){f(48,99,480,235,'#b9d4c8');for(let y=2;y<=6;y++)for(let x=1;x<=10;x++)f(x*t,y*t+46,t,2,'#a2b9ab');}
 function label(s,x,y){c.fillStyle='#18343a';c.fillRect(x-37,y-14,74,18);c.fillStyle='#fff0cc';c.textAlign='center';c.font='bold 11px system-ui';c.fillText(s,x,y-1)}
 for(const o of d.objects){let X=o.x*t,Y=o.y*t;if(o.actor!=null){RomArt14.actor(c,o.actor,X+24,Y+44,'down',false,2.4);label(({mother:'Mãe',professor:'Carvalho',rival:'Rival',neighbor:'Moradora'})[o.type],X+24,Y-3);continue;}if(o.type==='tv'){f(X+4,Y+3,40,32,'#34434a');f(X+8,Y+7,32,21,'#6697a7');f(X+10,Y+9,27,5,'#bedee1');f(X+12,Y+21,23,3,'#e0c272');f(X+13,Y+35,22,5,'#785d44');label('TV',X+24,Y-2);}else if(o.type==='stairs'){f(X+3,Y+1,42,45,'#715f49');for(let i=0;i<5;i++)f(X+5,Y+4+i*8,38,5,'#cfad7b');label('Escada',X+24,Y-2);}else if(o.type==='bed'){f(X+3,Y+2,40,46,'#6c5342');f(X+6,Y+5,34,13,'#fff1d4');f(X+6,Y+21,34,23,'#ba7371');}else{f(X,Y+6,48,32,'#7b8e83');f(X+2,Y+3,44,26,'#f0e6d2');for(let i=0;i<3;i++){c.fillStyle='#bd554d';c.beginPath();c.arc(X+10+14*i,Y+16,5,0,Math.PI*2);c.fill();}label('Iniciais',X+24,Y-2);}}
 if(room10.id!=='bedroom'){f(5*t,6*t,48,35,'#a25d58');f(5*t+4,6*t+4,40,25,'#cf8c75');label('Saída',5*t+24,6*t+18);}
 const p=RoomMotion203.position();RomArt14.actor(c,S.avatar===7?7:0,p.x*t+24,p.y*t+44,p.dir,p.walking,2.4);const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?'Pressione E ou Interagir.':room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';
 }
 function init(){ $('story-next20').onclick=next;window.addEventListener('keydown',e=>{if(blocked()){e.stopImmediatePropagation();if(['e','enter',' '].includes(e.key.toLowerCase())&&!e.repeat){e.preventDefault();next();}}},true);RomArt14.ready.then(()=>{if(S.mode&&!S.story.room&&S.story.stage==='choose')S.story.stage='lab';if(S.mode&&(S.story.room||S.story.stage==='home'||S.story.stage==='rival'))resume();}); }
 return {initial,normalize,isRoom,room,resume,exit,step,service,render,choose,finishRival,leaveTown,objective,dialogue,blocked,init};
})();
