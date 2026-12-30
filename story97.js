'use strict';
// Season 01. Narrative is additive; existing saves enter the non-destructive journal mode.
const STORY97_IDS=['prologue','lab','trail','separation','rocket','interference','giovanni','island','reunion','finale','epilogue'];
function initStory97(s=state){
 let x=s.story97;
 if(!x||typeof x!=='object'||x.version!==1)x=s.story97={version:1,mode:s.team?.length?'journal':'cinematic',canonical128:!s.team?.length,starterUid:null,read:[],introDone:false,separated:false,absent:null,returned:false,finalWon:false,finalAttempts:0};
 if(!['undecided','cinematic','journal'].includes(x.mode))x.mode='journal';
 if(!s.team?.length&&x.mode==='undecided'){x.mode='cinematic';x.canonical128=true;}
 x.canonical128=x.mode==='cinematic'&&x.canonical128===true;
 if(!Array.isArray(x.read))x.read=[];x.read=[...new Set(x.read.filter(k=>STORY97_IDS.includes(k)))];
 if(s.team?.length&&x.mode==='undecided')x.mode='journal';
 if(s.team?.length&&x.mode==='cinematic'&&!x.starterUid&&!x.absent&&!x.pendingStarter){x.mode='journal';x.canonical128=false;} // Old or incomplete import cannot remove a Pokémon.
 return x;
}
const blankBefore97=blank;blank=function(){const s=blankBefore97();initStory97(s);return s;};
const normalizeBefore97=normalize;normalize=function(s){const v=normalizeBefore97(s);initStory97(v);return v;};
function starterMon97(s=state){const st=initStory97(s);return st.absent?.mon||[...(s.team||[]),...(s.box||[])].find(p=>p.uid===st.starterUid)||null;}
function starterName97(s=state){const p=starterMon97(s);return p?(typeof monName88==='function'?monName88(p):DB[p.n].name):'seu companheiro';}
function safeBoundary97(){return !state.battle&&!busy&&tab!=='center'&&!centerVisit&&!captureFx15&&!(typeof recoveryActive90==='function'&&recoveryActive90());}
function candidateSeparation97(){
 const x=initStory97(),p=state.team.find(m=>m.uid===x.starterUid);
 if(x.canonical128&&typeof preparedSeparation128==='function')return x.separationReady128===true&&preparedSeparation128()&&safeBoundary97()&&typeof storyBoundary128==='function'&&storyBoundary128(true)?p:null;
 return x.mode==='cinematic'&&!x.separated&&!x.absent&&state.campaign.badges>=1&&p&&p.lv>=20&&p.hp>0&&state.team.some(m=>m.uid!==p.uid&&m.hp>0)&&safeBoundary97()?p:null;
}
function separate97(){
 const p=candidateSeparation97();if(!p)return false;
 const x=initStory97(),slot=state.team.indexOf(p);
 const presets=(state.tactics39?.presets||[]).map(ids=>Array.isArray(ids)?ids.indexOf(p.uid):-1);
 x.absent={mon:p,slot,wasActive:state.active===p.uid,refs:{favorite:state.favorites.includes(p.uid),locked:state.locked24?.includes(p.uid)||false,profileFavorite:state.profile?.favorite===p.uid,presets},atBadges:state.campaign.badges,atWins:state.stats.wins};
 if(typeof snapshotSeparation128==='function')snapshotSeparation128(p,x);
 x.separated=true;x.separationReady128=false;state.team.splice(slot,1);
 if(state.active===p.uid)state.active=state.team.find(m=>m.hp>0).uid;
 // Remove only references to this temporarily absent companion; escrow retains their original positions.
 if(state.tactics39?.presets)state.tactics39.presets=state.tactics39.presets.map(ids=>ids.filter(uid=>uid!==p.uid));
 state.favorites=state.favorites.filter(uid=>uid!==p.uid);
 if(Array.isArray(state.locked24))state.locked24=state.locked24.filter(uid=>uid!==p.uid);
 addLog('Caderno de Ecos: '+starterName97()+' ouviu um chamado e se afastou. Seu vínculo e seus dados estão preservados.');
 notify('Nova cena: Laços interrompidos. Seu companheiro está protegido.');
 save();render();schedule();return true;
}
function return97(assisted=false){
 const x=initStory97(),a=x.absent,p=a?.mon;
 if(!a||!p||!DB[p.n]||typeof p.uid!=='string'||!safeBoundary97()||(x.canonical128&&(!league97()||typeof storyBoundary128==='function'&&!storyBoundary128(false))))return false;
 if([...state.team,...state.box].some(q=>q.uid===p.uid)){notify('O companheiro já está na coleção; o registro de proteção permanece para revisão.');return false;}
 if(state.team.length<6){state.team.splice(Math.max(0,Math.min(state.team.length,Math.floor(a.slot)||0)),0,p);x.returnPlace='team';if(a.wasActive&&p.hp>0)state.active=p.uid;}
 else if(state.box.length<1000){state.box.push(p);x.returnPlace='box';}
 else{notify('Equipe e PC cheios. Libere um espaço para o reencontro. Seu companheiro continua protegido.');return false;}
 const r=a.refs||{};
 if(r.favorite&&!state.favorites.includes(p.uid))state.favorites.push(p.uid);
 if(r.locked&&!state.locked24.includes(p.uid))state.locked24.push(p.uid);
 if(r.profileFavorite&&!state.profile.favorite)state.profile.favorite=p.uid;
 for(let i=0;i<(r.presets||[]).length;i++){const ids=state.tactics39?.presets?.[i],at=r.presets[i];if(Array.isArray(ids)&&at>=0&&ids.length<6&&!ids.includes(p.uid))ids.splice(Math.min(at,ids.length),0,p.uid);}
 x.returnRecord={slot:a.slot,refs:r,wasActive:a.wasActive};x.absent=null;x.returnPending=null;x.returned=true;x.assisted=!!assisted;
 addLog(starterName97()+' reencontrou a equipe. '+(x.returnPlace==='box'?'Está protegido no PC.':'Voltou à equipe.'));
 notify('Seu companheiro voltou!');save();render();schedule();return true;
}
const sellBefore97=sellable13;sellable13=function(p){const x=initStory97();return !(x.mode==='cinematic'&&!x.returned&&p?.uid===x.starterUid)&&sellBefore97(p);};
function badge97(n,s=state){return (s.campaign?.badges||0)>=n;}
function league97(s=state){return (s.campaign?.league||0)>=5;}
function personal97(s=state){return initStory97(s).mode==='cinematic'&&initStory97(s).separated;}
const CHAPTER97=[
 {id:'prologue',title:'A final que o mundo jamais esqueceu',subtitle:'Prólogo · transmissão mundial',art:'assets/story72/final_mundial98.webp',req:'Começar uma jornada',open:s=>true,beats:[
  ['Narrador','A Final Mundial está ao vivo. Milhões de espectadores acompanham o confronto decisivo. Nas arquibancadas, ninguém consegue se manter sentado.','tv'],
  ['Locutor','Charizard e Blastoise frente a frente! Os treinadores preparam o último comando... Será agora!','tv'],
  ['Locutor','Espere... nenhum dos dois está respondendo aos comandos. O que aconteceu?','halt'],
  ['Locutor','Eles estão deixando o campo! Os treinadores pedem que voltem, mas os dois seguem em direções opostas. Estamos perdendo a imagem...','flight'],
  ['Transmissão','SINAL INTERROMPIDO. Não ajuste seu aparelho.','cut'],
  ['Professor Carvalho','Não pode ser coincidência. Recebi relatos semelhantes em outras regiões. Precisamos descobrir o que fez esses Pokémon abandonarem seus treinadores.','lab']
 ]},
 {id:'lab',title:'O seu primeiro laço',subtitle:'Capítulo 01 · laboratório',art:'assets/scenery/ecos64_laboratorio.webp',req:'Escolher seu companheiro',open:s=>s.team.length>0,beats:[
  ['Professor Carvalho','Você chegou na hora certa. A final que passou na TV levantou muitas perguntas, mas não quero que o medo tire de você a alegria de iniciar uma jornada.'],
  ['Professor Carvalho','Escolha um Pokémon com quem possa construir confiança. Não é uma ferramenta de batalha. É um companheiro. Escute-o, cuide dele e aprenda a lutar ao lado dele.'],
  ['Lia','Quando visitar o Vale, anote os relatos estranhos. A pesquisa começa com pequenos passos e com esse primeiro laço.']
 ]},
 {id:'trail',title:'Ecos na trilha',subtitle:'Capítulo 02 · rastros',art:'assets/story72/rastros.webp',req:'Vencer 8 batalhas',open:s=>(s.stats?.wins||0)>=8,beats:[
  ['Lia','Os Pokémon que deixaram suas casas não pareciam feridos nem assustados. Encontramos pegadas, mas nenhuma marca de luta.'],
  ['Caio','Percebi um padrão. Todos os rastros apontam para uma direção e depois desaparecem. É como se algo os chamasse de longe.'],
  ['Professor Carvalho','Não interrompa sua jornada. Observe como seu companheiro responde ao seu lado. A confiança que vocês constroem talvez seja a chave desse mistério.']
 ]},
 {id:'separation',title:'Laços interrompidos',subtitle:'Capítulo 03 · o silêncio',art:'assets/story72/chamado.webp',req:'Primeira insígnia, companheiro Nv. 20 e confronto importante',open:s=>personal97(s)||initStory97(s).mode==='journal'&&badge97(1,s),beats:s=>personal97(s)?[
  ['Narrador','O último ataque ecoa no campo. Mas '+starterName97(s)+' não comemora a vitória. O Pokémon fica imóvel, olhando para um ponto que ninguém mais consegue ver.','halt'],
  ['Treinador','Ei... você está bem? Volta para cá. Eu estou aqui.','quiet'],
  ['Narrador','O companheiro não responde. Um brilho passa por seus olhos. Ele dá alguns passos, hesita por um instante e segue para longe, como se ouvisse um chamado irresistível.','departure'],
  ['Professor Carvalho','Não foi abandono por falta de carinho. O mesmo aconteceu na Final Mundial. Seu companheiro pode estar sob uma influência que ainda não compreendemos.'],
  ['Lia','Mantenha sua equipe unida. Vamos seguir os rastros e encontrar seu amigo. O vínculo de vocês não acabou.']
 ]:[
  ['Lia','Um jovem treinador relatou que o companheiro parou durante uma batalha e partiu, sem responder aos comandos. É a mesma estranheza registrada na final.'],
  ['Professor Carvalho','A ligação entre os casos parece real. Seu próprio progresso e seus Pokémon estão seguros. Este relato foi acrescentado ao Caderno de Ecos.']
 ]},
 {id:'rocket',title:'Marcas nas ruínas',subtitle:'Capítulo 04 · recompensa ou armadilha?',art:'assets/story72/ruinas.webp',req:'Conquistar 3 insígnias',open:s=>badge97(3,s),beats:[
  ['Caio','Encontramos caixas de equipamento, cabos rachados e uma marca vermelha nas ruínas. Alguém passou por aqui recentemente.'],
  ['Lia','É a marca da Equipe Rocket. Será que os desaparecimentos são parte de algum experimento?'],
  ['Professor Carvalho','É uma hipótese, não uma conclusão. Procurem o que os aparelhos realmente fazem. Se eles estão captando o sinal, talvez a fonte esteja em outro lugar.']
 ]},
 {id:'interference',title:'O que o sinal esconde',subtitle:'Capítulo 05 · interferência',art:'assets/story72/sinais.webp',req:'Conquistar 5 insígnias',open:s=>badge97(5,s),beats:[
  ['Caio','Analisei os registros: o pulso começou antes da instalação dos equipamentos. Os aparelhos não parecem criá-lo.'],
  ['Lia','Então a Rocket também pode estar tentando rastrear os Pokémon. Talvez queira se aproveitar de algo que já começou.'],
  ['Professor Carvalho','Há uma força psíquica muito incomum nesse padrão. Se conseguirmos identificar a origem, talvez possamos quebrar o controle sem ferir os Pokémon.']
 ]},
 {id:'giovanni',title:'A pista de Giovanni',subtitle:'Capítulo 06 · uma verdade incômoda',art:'assets/scenery/ecos64_giovanni.webp',req:'Conquistar 8 insígnias',open:s=>badge97(8,s),beats:[
  ['Giovanni','Vocês realmente acham que fui eu quem deu esse chamado? A Rocket encontrou os sinais e tentou capturá-los. Não criamos essa força.'],
  ['Giovanni','O que despertou além da costa já nos escapou uma vez. Acreditem: vocês não são os primeiros a perder algo por causa dele.'],
  ['Professor Carvalho','Agora sabemos que a suspeita inicial era incompleta. O sinal conduz à ilha distante. Conclua a Liga e reúna aliados; precisamos estar preparados para encontrá-la.']
 ]},
 {id:'island',title:'O coração do silêncio',subtitle:'Capítulo 07 · origem revelada',art:'assets/story72/ilha.webp',req:'Concluir a Liga',open:s=>league97(s),beats:[
  ['Caio','A ilha está cheia de Pokémon que deixaram suas casas. Nenhum está numa jaula. Eles parecem esperar por algo.'],
  ['Mewtwo','Vocês os chamam de companheiros, mas exigem que obedeçam a cada ordem. Eu ofereci a eles a liberdade de que fui privado.'],
  ['Professor Carvalho','Mewtwo! Liberdade não nasce de controle. Se um Pokémon não pode escolher ficar ou partir por vontade própria, ele não está livre.'],
  ['Mewtwo','Então provem que esses vínculos são reais. Não tentem dominar minha vontade. Mostrem que podem lutar sem arrancar a escolha de quem está ao seu lado.']
 ]},
 {id:'reunion',title:'A escolha de voltar',subtitle:'Capítulo 08 · o laço resiste',art:'assets/story72/ilha.webp',req:'Concluir a Liga',open:s=>league97(s),beats:s=>personal97(s)?[
  ['Mewtwo','Mostre a ele o que os humanos realmente significam. Ataque seu antigo treinador.'],
  ['Narrador',starterName97(s)+' ergue a cabeça. Por um segundo, a energia psíquica pulsa, mas nenhum ataque acontece.','choice'],
  ['Treinador','Eu senti sua falta. Não vou obrigar você a voltar. Se quiser caminhar comigo, vamos juntos.'],
  ['Narrador',starterName97(s)+' escuta a voz conhecida. O brilho estranho vacila. Por um instante, as memórias da jornada vencem o chamado psíquico.','return'],
  ['Professor Carvalho','O vínculo que vocês construíram sobreviveu ao silêncio. Agora é hora de enfrentar a origem do chamado e libertar os demais.']
 ]:[
  ['Narrador','Ao ouvir as vozes conhecidas, alguns Pokémon se aproximam dos antigos companheiros. Lentamente, os laços voltam a vencer o impulso psíquico.'],
  ['Professor Carvalho','A liberdade que buscamos precisa funcionar para os dois lados. Prepare sua equipe para confrontar Mewtwo.']
 ]},
 {id:'finale',title:'O último chamado',subtitle:'Capítulo 09 · confronto automático',art:'assets/story72/santuario99.webp',req:'Concluir a Liga e preparar a equipe',open:s=>league97(s),beats:[
  ['Mewtwo','Se a confiança de vocês é capaz de atravessar o medo, mostrem-me. Primeiro, enfrentem aqueles que vieram até mim.'],
  ['Professor Carvalho','Este não é um duelo de captura. Mewtwo deve poder decidir seu próprio caminho. A equipe lutará automaticamente, como fez durante toda a jornada.'],
  ['Narrador','Quando estiver pronto, inicie o confronto no Caderno. A aventura não exige comandos manuais.']
 ]},
 {id:'epilogue',title:'O Vale volta a ouvir',subtitle:'Epílogo · laços livres',art:'assets/scenery/ecos64_planicie.webp',req:'Vencer o confronto final',open:s=>!!initStory97(s).finalWon,beats:[
  ['Mewtwo','A força de vocês não nasce apenas de vencer batalhas. Há algo que eu não compreendia: a vontade de voltar por escolha própria.'],
  ['Lia','Os avisos de retorno chegam de todas as cidades. O sinal desapareceu. Muitos Pokémon encontraram seus treinadores novamente; outros preferiram seguir por conta própria.'],
  ['Professor Carvalho','A jornada não termina aqui. Cada vínculo nasce do respeito, não da posse. Obrigado por nos ajudar a lembrar disso.'],
  ['Narrador','O Vale dos Ecos volta a respirar. O mundo tem muitas histórias por descobrir.']
 ]}
];
function chapter97(id){return CHAPTER97.find(c=>c.id===id);}
function beats97(c){return typeof c.beats==='function'?c.beats(state):c.beats;}
let opened97=null,beat97=0;
// Scene assets are fixed first-frame sprites, independent of the optional asset hydrator.
// Both native front sprites face left; only the left combatant is mirrored before departure.
function fixedStoryMon106(n,face){
 return '<span class="story-fixed-mon106 face-'+face+'106" aria-hidden="true" style="--story-mon106:url(\'assets/pokemon/'+n+'.png\')"></span>';
}
function portrait106(speaker,scene=''){
 const map={
  'Professor Carvalho':{src:'assets/story72/carvalho106.webp',role:scene==='lab'?'PESQUISADOR · LABORATÓRIO':'PESQUISADOR · CONTATO'},
  'Lia':{src:'assets/story72/lia.webp',role:'PESQUISA DE CAMPO'},
  'Caio':{src:'assets/story72/caio.webp',role:'ANÁLISE DE SINAIS'},
  'Giovanni':{src:null,role:'EQUIPE ROCKET'},
  'Mewtwo':{src:null,role:'ORIGEM DO CHAMADO'}
 };
 const p=map[speaker];if(!p)return '';
 const fallback=speaker==='Mewtwo'?fixedStoryMon106(150,'left'):speaker==='Giovanni'?leaderArt57('Giovanni','R'):icon65('profile',58);
 const visual=p.src?'<img src="'+p.src+'" alt="" decoding="async" onerror="this.hidden=true">':'';
 return '<aside class="story-portrait106 '+(speaker==='Mewtwo'?'psychic106':speaker==='Professor Carvalho'?'professor106':'')+'" aria-label="'+esc(speaker)+'"><div class="portrait-art106"><span class="portrait-fallback106" aria-hidden="true">'+fallback+'</span>'+visual+'</div><div class="portrait-id106"><small>'+esc(p.role)+'</small><strong>'+esc(speaker)+'</strong></div></aside>';
}
function broadcast97(phase){
 if(phase==='cut')return '<div class="tv97 cut97"><div class="tv-noise97"></div><div class="tv-caption97">TRANSMISSÃO INTERROMPIDA</div></div>';
 if(!['tv','halt','flight'].includes(phase))return '';
 const outward=phase==='flight',picture='';
 return '<div class="tv97 '+phase+'97"><div class="tv-banner97"><span>FINAL MUNDIAL</span><b>● AO VIVO</b></div><div class="tv-stage97"><div class="tv-mon97 left97" aria-label="Charizard">'+fixedStoryMon106(6,outward?'left':'right')+'</div><div class="tv-mon97 right97" aria-label="Blastoise">'+fixedStoryMon106(9,outward?'right':'left')+'</div>'+picture+'</div><div class="tv-lower97">'+(outward?'OS POKÉMON DEIXAM A ARENA':phase==='halt'?'COMANDOS NÃO RESPONDIDOS':'A ÚLTIMA RODADA')+'</div></div>';
}
function showStory97(){
 const c=chapter97(opened97);if(!c||!c.open(state))return;
 const beats=beats97(c),i=Math.max(0,Math.min(beat97,beats.length-1)),[speaker,copy,phase]=beats[i],last=i===beats.length-1;
 const isLab=phase==='lab'||c.id==='lab',image=isLab?'assets/scenery/ecos64_laboratorio.webp':c.art;
 const companionPhase=['departure','return','choice'].includes(phase)||c.id==='separation'&&['halt','quiet'].includes(phase);
 const visual=c.id==='prologue'&&broadcast97(phase)|| (companionPhase?'<div class="companion97 '+phase+'97">'+(starterMon97()?spr(starterMon97(),2):icon65('favorite',70))+'</div>':'');
 const portrait=portrait106(speaker,isLab?'lab':c.id);
 showModal('<section class="cinema97 story106" aria-label="'+esc(c.title)+'"><header><div><span class="eyebrow">TEMPORADA 01 · O CHAMADO DO SILÊNCIO</span><h2>'+esc(c.title)+'</h2></div><button class="mini" data-act="story97Skip" aria-label="Pular ou fechar cena">'+icon65('close',25)+'</button></header><div class="cinema-art97 '+(portrait?'has-portrait106':'')+'" style="--scene97:url(\''+image+'\')">'+visual+portrait+'<span class="cinema-sub97">'+esc(c.subtitle)+'</span></div><div class="cinema-text97" aria-live="polite"><span class="eyebrow">'+esc(speaker)+'</span><p>'+esc(copy)+'</p></div><footer><button class="mini" data-act="story97Prev" '+(!i?'disabled':'')+'>Anterior</button><span class="cinema-progress97" aria-label="'+(i+1)+' de '+beats.length+'">'+beats.map((_,j)=>'<i class="'+(j<=i?'lit97':'')+'"></i>').join('')+' <small>'+(i+1)+'/'+beats.length+'</small></span><button class="primary" data-act="'+(last?'story97Finish':'story97Next')+'">'+(last?'Concluir':'Continuar')+' '+icon65(last?'check':'play',20)+'</button></footer></section>');
}
function openStory97(id){const c=chapter97(id);if(!c||!c.open(state))return false;opened97=id;beat97=0;showStory97();return true;}
const closeBefore97=closeModal;closeModal=function(){const old=opened97;opened97=null;beat97=0;const out=closeBefore97();if(old==='prologue'&&!state.team.length){initStory97().introDone=true;starter();}return out;};
const starterBefore97=starter;
starter=function(){
 if(state.team.length)return starterBefore97();
 const x=initStory97();if(opened97)return;
 if(x.mode==='undecided'){x.mode='cinematic';x.canonical128=true;x.introDone=false;}
 if(x.mode==='cinematic'&&!x.introDone){openStory97('prologue');return;}
 showModal('<section class="starter97"><div class="starter-hero97 lab97 has-portrait106">'+portrait106('Professor Carvalho','lab')+'<span class="eyebrow">LABORATÓRIO · PROFESSOR CARVALHO</span><h1>Seu primeiro laço</h1><p>Escolha um companheiro. A verdadeira aventura começa agora.</p></div><div class="starter-grid97">'+START.map(n=>'<button class="itemcard" data-act="starter" data-n="'+n+'">'+spr({n,shiny:false},1.6)+'<h3>'+esc(DB[n].name)+'</h3><div class="starter-types114">'+type({n})+'</div><small class="starter-level114">Nv. 5</small></button>').join('')+'</div><div class="starter-footer97"><button class="mini" data-act="story97Open" data-id="prologue">Ver prólogo</button></div></section>');
};
function finalReady97(){
 const x=initStory97();return league97()&&!x.finalWon&&!x.absent&&safeBoundary97()&&state.team.some(p=>p.hp>0)&&!(typeof investigation91==='function'&&investigation91());
}
function startFinal97(){
 if(!finalReady97()){notify('Conclua o encontro ou a investigação atual e prepare sua equipe.');return false;}
 const x=initStory97(),p=state.team.find(q=>q.uid===state.active&&q.hp>0)||state.team.find(q=>q.hp>0);
 state.active=p.uid;
 const snapshot={route:state.route,paused:!!state.journey.paused,chain:!!state.settings.chain,phase99:0};
 const enemy=make(FINAL_ROSTER99[0][0],FINAL_ROSTER99[0][1],false);
 state.battle={enemy,kind:'wild',turn:0,paused:false,weather:'Nublado',stages:freshBattleStages12(),journeyTrainer:true,journeyNode:false,investigation91:{story97:true},storyFinal97:snapshot,autoSwitchCount:0,lastAllyMove:null,lastEnemyMove:null};
 state.route='hidden';state.settings.chain=true;x.finalAttempts=(x.finalAttempts||0)+1;seen(enemy.n);
 addLog('O último chamado: a guarda psíquica protege o santuário. Quatro adversários, sem captura nem cura entre fases.');save();render();schedule();return true;
}
const endBefore97=endBattle;endBattle=function(win){
 const before=state.battle,priorBadge=state.campaign.badges;
 if(win&&before?.storyFinal97&&Number.isInteger(before.storyFinal97.phase99)&&before.storyFinal97.phase99<FINAL_ROSTER99.length-1){
  if(!state.team.some(p=>p.hp>0))win=false;
  else{
   const f=before.storyFinal97;f.phase99++;
   const [n,lv]=FINAL_ROSTER99[f.phase99];before.enemy=make(n,lv,false);
   before.stages=freshBattleStages12();before.autoSwitchCount=0;before.lastAutoSwitchTurn=-1;before.lastAllyMove=null;before.lastEnemyMove=null;
   before.paused=false;busy=false;attackFlash=false;enemyFlash=false;allyHit=false;
   clearTimeout(battleActionTimer12);battleActionTimer12=null;
   if(!current()||current().hp<=0)state.active=chooseBestSwitch(before.enemy)?.uid||state.team.find(p=>p.hp>0).uid;
   seen(n);ensureProfile();state.profile.metrics.knockouts++;
   // One victory/reward for the entire expedition. The potion ledger stays attached to this battle.
   addLog('Santuário · fase '+(f.phase99+1)+'/'+FINAL_ROSTER99.length+' — '+DB[n].name+' entra em campo.');
   if(n===150)notify('O último chamado: Mewtwo entrou na arena!');else notify('Guardião superado! Próximo confronto.');
   save();render();schedule();return;
  }
 }
 const out=endBefore97(win);
 if(before?.storyFinal97&&!state.battle){
  const x=initStory97(),snap=before.storyFinal97;
  state.route=ROUTES.some(r=>r.id===snap.route)?snap.route:'hidden';state.journey.paused=!!snap.paused;state.settings.chain=!!snap.chain;
  if(win){x.finalWon=true;addLog('O Vale volta a ouvir. Nova cena: epílogo da temporada.');notify('Temporada 01 concluída! Leia o epílogo no Caderno de Ecos.');}
  else{addLog('O confronto do silêncio terminou. Recupere a equipe e tente novamente quando quiser.');}
  save();render();if(!state.team.some(p=>p.hp>0))visitCenter(false);else schedule();return out;
 }
 if(win&&before&&!state.battle&&priorBadge>=1&&(before.journeyTrainer||before.journeyEvent==='boss'||before.kind==='gym')){
  const x=initStory97();
  if(x.canonical128&&typeof preparedSeparation128==='function'){if(!before.storyFinal97&&!before.investigation91&&!before.events85&&!before.raid124Token&&preparedSeparation128()){x.separationReady128=true;save();schedule();}}
  else if(candidateSeparation97())separate97();
 }
 return out;
};
function queueReturn97(assisted){
 const x=initStory97();if(!x.absent||x.canonical128&&!league97())return false;
 x.returnPending={assisted:!!assisted,requestedAt:Date.now()};
 if(safeBoundary97()&&(!x.canonical128||typeof storyBoundary128==='function'&&storyBoundary128(false))&&(state.team.length<6||state.box.length<1000))return return97(assisted);
 addLog('Reencontro solicitado. O companheiro retornará automaticamente quando houver uma pausa segura e espaço.');
 save();render();schedule();return true;
}
const scheduleReturnBefore97=schedule;
schedule=function(){
 const x=initStory97();
 if(bootComplete77&&x.absent&&x.returnPending&&safeBoundary97()&&(!x.canonical128||league97()&&typeof storyBoundary128==='function'&&storyBoundary128(false))&&(state.team.length<6||state.box.length<1000)&&![...state.team,...state.box].some(q=>q.uid===x.absent.mon?.uid)){
  const pending=x.returnPending;x.returnPending=null;
  if(return97(pending.assisted))return;
  x.returnPending=pending;
 }
 return scheduleReturnBefore97();
};
function protection97(){
 const x=initStory97(),p=x.absent?.mon;
 if(!p)return '';
 const late=league97(),pending=!!x.returnPending,place=state.team.length<6?'à equipe, no espaço original quando possível':state.box.length<1000?'ao PC (a equipe está cheia)':'à coleção assim que um espaço for liberado';
 if(x.canonical128&&!late)return '<aside class="bond-alert97"><span class="bond-icon97">'+spr(p,1.25)+'</span><div><span class="eyebrow">LAÇO SOB PROTEÇÃO</span><h3>'+esc(starterName97())+' está temporariamente ausente</h3><p>Seu companheiro permanece protegido: seus atributos, apelido, itens e identidade estão intactos. Siga a investigação e prepare a equipe para o reencontro.</p></div></aside>';
 return '<aside class="bond-alert97"><span class="bond-icon97">'+spr(p,1.25)+'</span><div><span class="eyebrow">LAÇO SOB PROTEÇÃO</span><h3>'+esc(DB[p.n]?.name?starterName97():'Companheiro')+' está temporariamente ausente</h3><p>Seus atributos, apelido, itens e identidade permanecem intactos. '+(late?'O chamado foi enfraquecido; o reencontro está disponível.':'Continue a investigação ou use o reencontro assistido, sem perder o Pokémon.')+'</p><small>Retorno '+place+'.'+(pending?' · Pedido registrado: aguardando fim do confronto, recuperação ou espaço.':'')+'</small></div><button class="mini" data-act="'+(pending?'story97CancelReturn':'story97Return')+'">'+ (pending?'Cancelar pedido':late?'Reunir companheiro':'Reencontro assistido')+'</button></aside>';
}
function storyTeaser97(c,i){
 const x=initStory97(),open=c.open(state),read=x.read.includes(c.id),req=x.canonical128&&c.id==='separation'&&!open?'Continue a jornada':c.req;
 const icon=icon65(open?(read?'check':'quests'):'lock',21);
 const body=open?'<span class="episode-art97" style="--episode97:url(\''+c.art+'\')">'+''+'</span>':'<span class="episode-locked97">'+icon65('lock',37)+'</span>';
 return '<button class="episode97 '+(open?(read?'read97':'new97'):'locked97')+'" data-act="story97Open" data-id="'+c.id+'" '+(!open?'disabled':'')+' aria-label="'+esc(open?c.title:'Capítulo '+String(i+1).padStart(2,'0')+' · requisito: '+req)+'">'+body+'<div class="episode-copy97"><span class="eyebrow">'+String(i+1).padStart(2,'0')+' · '+(open?(read?'LIDA':'DISPONÍVEL'):'BLOQUEADO')+'</span><strong>'+esc(open?c.title:'Capítulo '+String(i+1).padStart(2,'0'))+'</strong><small>'+esc(open?c.subtitle:req)+'</small></div>'+icon+'</button>';
}
function finalePanel97(){
 const x=initStory97();if(!league97())return '';
 if(x.finalWon)return '<div class="finale-ready97 completed97">'+icon65('trophy',44)+'<div><h3>Temporada concluída</h3><p>O epílogo está disponível para releitura.</p></div><button class="mini" data-act="story97Open" data-id="epilogue">Ler epílogo</button></div>';
 const inBattle=!!state.battle?.storyFinal97;
 return '<div class="finale-ready97">'+icon65('boss',44)+'<div><span class="eyebrow">CONFRONTO NARRATIVO · SEM CAPTURA</span><h3>O último chamado</h3><p>'+(x.absent?'Reúna o companheiro antes do confronto.':inBattle?'O combate automático está em andamento. Veja a fase atual na aventura.':'Prepare a equipe para enfrentar a origem do sinal. Quatro fases automáticas, sem cura entre adversários ou captura. A campanha ficará guardada.')+'</p></div>'+(inBattle?'<button class="mini" data-tab="adventure">Acompanhar batalha</button>':'<button class="primary" data-act="story97Final" '+(!finalReady97()?'disabled':'')+'>Iniciar confronto</button>')+'</div>';
}
const storyPanelBefore97=storyPanel72;
storyPanel72=function(){
 const x=initStory97(),available=CHAPTER97.filter(c=>c.open(state)),next=available.find(c=>!x.read.includes(c.id))||available.at(-1)||CHAPTER97[0];
 const mode=x.mode==='cinematic'?'Campanha cinematográfica':'Diário narrativo · equipe preservada';
 const personalHint=!x.canonical128&&x.mode==='cinematic'&&!x.separated&&badge97(1)&&!league97()?'<p class="story-note97">Próximo momento: mantenha o inicial em sua equipe ao alcançar Nv. 20, com outro companheiro saudável. A cena ocorre após vencer um treinador ou chefe importante.</p>':'';
 return '<section class="season97"><div class="season-head97"><div><span class="eyebrow">TEMPORADA 01 · '+esc(mode)+'</span><h2>O Chamado do Silêncio</h2><p>O mundo viu dois Pokémon abandonarem a Final Mundial. Ajude o Professor Carvalho a compreender o chamado que atravessa o Vale.</p><button class="primary" data-act="story97Open" data-id="'+next.id+'">'+icon65('quests',24)+' '+(x.read.includes(next.id)?'Rever capítulo':'Ler próxima cena')+'</button></div><div class="season-count97"><b>'+available.length+'/'+CHAPTER97.length+'</b><small>CENAS LIBERADAS</small></div></div>'+personalHint+protection97()+finalePanel97()+'<div class="episodes97">'+CHAPTER97.map(storyTeaser97).join('')+'</div><p class="story-note97">As cenas podem ser puladas e revistas. Os vínculos e o progresso ficam protegidos; a jornada continua automaticamente.</p><details class="archive97"><summary>Caderno de Ecos original · relatórios de campo</summary>'+storyPanelBefore97()+'</details></section>';
};
const adventureBefore97=adventure;adventure=function(){
 const h=adventureBefore97(),x=initStory97(),n=CHAPTER97.find(c=>c.open(state)&&!x.read.includes(c.id)),b=state.battle;
 const p=protection97();
 if(b?.storyFinal97)return '<div class="story-strip97 final97">'+icon65('boss',30)+'<div><b>O último chamado · confronto narrativo</b><small>Combate automático · captura indisponível</small></div><button class="mini" data-act="openStoryBoard97">Caderno</button></div>'+h;
 const story=p||n?'<div class="story-strip97">'+icon65('quests',29)+'<div><b>'+(p?'Laços interrompidos':esc(n.title))+'</b><small>'+(p?'Companheiro protegido · Caderno de Ecos':'Nova cena opcional · O Chamado do Silêncio')+'</small></div><button class="mini" data-act="openStoryBoard97">Caderno</button></div>':'';
 return (story&&!p&&typeof notice142==='function'?notice142(story,'História'):story)+h;
};
const teamBefore97=team;team=function(){return protection97()+teamBefore97();};
const arenaBefore97=arena;arena=function(...args){const h=arenaBefore97(...args);return state.battle?.storyFinal97?h.replace('POKÉMON ADVERSÁRIO','O ÚLTIMO CHAMADO').replace('POKÉMON DO TREINADOR','O ÚLTIMO CHAMADO'):h;};
const actionBefore97=action;action=function(el){
 const a=el?.dataset?.act,id=el?.dataset?.id,x=initStory97();
 if(a==='investigate91'&&state.battle?.storyFinal97){notify('Conclua o confronto narrativo antes de iniciar uma investigação.');return;}
 if(a==='storyMode97'&&!state.team.length){
  if(['cinematic','journal','undecided'].includes(id)){x.mode=id;x.canonical128=false;x.introDone=id==='journal';opened97=null;beat97=0;starter();}
  return;
 }
 if(a==='starter'&&!state.team.length){
  const n=Number(el.dataset.n);if(!START.includes(n))return;
  if(x.mode==='undecided'){x.mode='cinematic';x.canonical128=true;}
  x.pendingStarter=true;const result=actionBefore97(el);
  if(state.team.length){const y=initStory97();y.starterUid=state.team[0].uid;y.pendingStarter=false;y.introDone=true;save();render();schedule();}
  else x.pendingStarter=false;return result;
 }
 if(a==='openStoryBoard97'){questPage80='story';if(typeof navigate77==='function')return navigate77('quests');tab='quests';render();schedule();return;}
 if(a==='story97Open')return openStory97(id);
 if(a==='story97Prev'||a==='story97Next'||a==='story97Finish'||a==='story97Skip'){
  const c=chapter97(opened97);if(!c)return;
  if(a==='story97Prev'){beat97=Math.max(0,beat97-1);showStory97();return;}
  if(a==='story97Next'){beat97=Math.min(beats97(c).length-1,beat97+1);showStory97();return;}
  if(!x.read.includes(c.id))x.read.push(c.id);
  if(c.id==='prologue')x.introDone=true;
  closeModal();if(state.team.length){save();render();}return;
 }
 if(a==='story97Return'){
  const assisted=!league97();if(x.canonical128&&assisted){notify('Continue a campanha para reencontrar seu companheiro.');return;}if(assisted&&!confirm('Reencontrar seu companheiro agora? A história continuará em modo assistido e seus dados serão mantidos.'))return;
  queueReturn97(assisted);return;
 }
 if(a==='story97CancelReturn'){if(x.returnPending){x.returnPending=null;save();render();}return;}
 if(a==='story97Final')return startFinal97();
 return actionBefore97(el);
};
window.PokemonLacosStory97={state:initStory97,chapters:CHAPTER97,available:()=>CHAPTER97.filter(c=>c.open(state)),separate:separate97,return:return97,finalReady:finalReady97,final:startFinal97};
initStory97();
