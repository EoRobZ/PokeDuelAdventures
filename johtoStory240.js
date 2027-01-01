'use strict';
// Private story experiment: 24 narrative actions anchored to REAL completed
// encounter/event nodes. Optional 8-sec choice; idle users proceed automatically.
// No extra prize, no skipped node, no changes to normal rewards or merit.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoStory240!==true)return;
 const WAIT=8000;
 const CHAPTERS=[
 {title:'O vento que não retorna',leader:'Falkner',steps:[
 ['Sinais no campo','No campo de New Bark, fitas azuis amarradas às árvores apontam direções diferentes. Um Pidgey pousa ao lado de uma delas.','Examinar a fita','Encontramos marcas recentes de mãos humanas na fita.','Observar o Pidgey','O Pidgey olha para a torre; ele está tentando voltar ao ninho.'],
 ['A torre perdida','O vento traz uma segunda fita rasgada, com um símbolo partido que você nunca viu.','Fotografar o símbolo','O registro ficou no caderno para comparação futura.','Pedir ajuda a Falkner','Falkner reconhece a fita, mas não o símbolo partido.'],
 ['Volta ao ninho','A pequena sinalização pode ser reconstruída. Os Pokémon da torre começam a encontrar o caminho.','Recolocar as fitas','Os ninhos estão novamente sinalizados. Falkner agradece a sua ajuda.','Deixar os sinais com Falkner','Falkner reorganiza o caminho e promete acompanhar os Pidgey.']
 ]},
 {title:'As sementes que lembram',leader:'Bugsy',steps:[
 ['Semente desaparecida','Bugsy encontra brotos arrancados ao lado de uma trilha de cascos. Nenhum Pokémon está ferido.','Examinar os brotos','As sementes removidas reagiam à presença dos companheiros.','Observar os guardiões do bosque','Os insetos acompanham o rastro até uma caixa vazia.'],
 ['O caixote partido','Uma caixa abandonada guarda serragem e o mesmo símbolo partido encontrado em Violet.','Registrar o símbolo','As duas marcas são praticamente idênticas.','Coletar uma amostra de terra','A terra revela que a caixa veio da região de Goldenrod.'],
 ['Plantar novamente','Bugsy entrega as últimas sementes recuperadas. O pequeno jardim volta a receber luz.','Replantar no bosque','Os novos brotos serão protegidos pelos Pokémon locais.','Entregar aos pesquisadores','Os pesquisadores vão cultivar as sementes sem separar seus guardiões.']
 ]},
 {title:'Uma promessa na estação',leader:'Whitney',steps:[
 ['Um entreposto silencioso','Criadores da estação procuram ovos que desapareceram durante o transporte.','Conversar com os criadores','Os ovos foram separados dos responsáveis antes da partida.','Conferir o manifesto','Uma descrição incomum aparece no registro: material de estudo.'],
 ['Caixas sem destino','Uma encomenda está assinada por Nikolai. Uma caixa vazia traz o mesmo símbolo partido.','Copiar a assinatura','Nikolai é a primeira pista concreta para a investigação.','Perguntar ao funcionário','O funcionário confirma que a encomenda não seguiu o caminho regular.'],
 ['Cuidado em primeiro lugar','O último ovo extraviado foi entregue de volta à creche. Whitney pede que o registro seja guardado.','Ajudar a creche','O ovo pode voltar aos cuidados de quem o trouxe.','Levar a pista ao laboratório','Pertile recebe o número da encomenda e começa a investigar.']
 ]},
 {title:'As lanternas de Ecruteak',leader:'Morty',steps:[
 ['A chama esquecida','Uma lanterna antiga se apaga quando alguém tenta forçá-la. Morty diz que as chamas respondem a lembranças.','Aproximar em silêncio','A chama azul volta sem que ninguém precise tocá-la.','Ouvir Morty','Morty ensina a reconhecer a memória que a chama representa.'],
 ['Quatro luzes','Há quatro lanternas em alturas diferentes, que parecem refletir a mesma sequência luminosa.','Observar a sequência','Uma a uma, as lanternas voltam a brilhar na ordem em que você as observou.','Pedir que Morty examine','Morty conduz a sequência e registra o fenômeno para estudo.'],
 ['A figura sem nome','Uma pessoa mascarada observa a última luz. Ela não responde ao seu primeiro chamado.','Perguntar seu nome','A figura se apresenta apenas como Li e desaparece.','Manter distância','Morty avista Li deixando o templo e registra a roupa da organização.']
 ]},
 {title:'O farol apagado',leader:'Chuck',steps:[
 ['Suprimentos no cais','As pessoas de Cianwood precisam de caixas de mantimentos. O caminho da costa está interrompido.','Ajudar a carregar','A primeira parte das caixas é entregue aos moradores.','Separar mantimentos','As caixas ficam organizadas para a travessia.'],
 ['A correnteza mudou','O mapa antigo do cais não corresponde mais às correntes de hoje. Uma embarcação avista sinais no horizonte.','Marcar a rota segura','A nova rota permite que o barco atravesse sem abandonar os suprimentos.','Consultar os moradores','Um marinheiro revela que um antigo mestre das águas passou por ali.'],
 ['A última entrega','A travessia terminou. Chuck encontra uma placa de barco que pertenceu a um homem chamado Drax.','Guardar a placa','O nome Drax foi registrado para os amigos de Kanto.','Entregar a Chuck','Chuck promete descobrir a história de Drax sem expor os moradores.']
 ]},
 {title:'A luz que protege',leader:'Jasmine',steps:[
 ['Farol sem luz','A antiga maquinaria do farol parou. Jasmine pede que ninguém obrigue Ampharos a produzir energia.','Examinar a máquina','O defeito está nos contatos metálicos, não no Pokémon.','Acompanhar Ampharos','Ampharos permanece ao lado da equipe mesmo sem receber ordens.'],
 ['Peça de reposição','Um componente recuperado no caminho se encaixa na base do controlador do farol.','Reconectar o circuito','O controlador se acende, sem precisar extrair energia de Ampharos.','Pedir apoio a Jasmine','Jasmine confere a peça e repara a conexão com segurança.'],
 ['Luz sobre o mar','Ampharos escolhe se aproximar quando a máquina volta a funcionar. Pertile recebe um relatório da peça antiga.','Registrar o momento','O relatório mostra que a máquina amplifica o sinal sem criar um vínculo.','Deixar Jasmine cuidar','Jasmine permite que Ampharos se recupere e envia os dados ao laboratório.']
 ]},
 {title:'O silêncio sob a neve',leader:'Pryce',steps:[
 ['Pegadas silenciosas','Pegadas cruzam os prados de Mahogany na direção de uma antiga trilha de inverno.','Seguir as pegadas','Os rastros não mostram luta. Os Pokémon parecem procurar abrigo.','Buscar abrigo primeiro','Os viajantes se preparam para o inverno e indicam o caminho seguro.'],
 ['Uma memória congelada','Uma placa congelada guarda o relato de um companheiro que se recusou a abandonar seu treinador.','Ler a placa','O relato reforça que lealdade não significa obediência.','Pedir o relato a Pryce','Pryce conta a história de alguém que viveu naquele abrigo.'],
 ['Uma exigência','Telara chega silenciosamente perto da trilha e exige que a pesquisa seja entregue.','Proteger os registros','Os registros são enviados para um local seguro. Telara se retira sem sorrir.','Ouvir sua proposta','Telara revela que obedece ao líder por uma promessa antiga; a pesquisa permanece protegida.']
 ]},
 {title:'A escolha dos dragões',leader:'Clair',steps:[
 ['O portal de Blackthorn','Clair pede que você espere diante do portal. Os companheiros observam a passagem sem avançar.','Respeitar o tempo deles','Um dos companheiros aproxima-se por escolha própria.','Examinar o caminho','Você encontra uma passagem segura e deixa que a equipe decida quando seguir.'],
 ['Uma recusa','Um companheiro se afasta por um instante. O caminho está livre, mas ele não quer continuar agora.','Aguardar o companheiro','Ele retorna quando percebe que não será forçado.','Oferecer descanso','A equipe faz uma breve pausa e o companheiro volta por vontade própria.'],
 ['O recado de Kin','Uma figura discreta deixa uma mensagem: alguém lucrou com o silêncio do Vale. Clair pede cautela.','Guardar o recado','O caderno guarda o nome Kin e a pista para a Liga.','Compartilhar com Clair','Clair promete encaminhar a pista aos responsáveis pela Liga.']
 ]}
 ];
 const eligible=s=>sandboxRegion221(s)&&s.campaign.badges<8&&s.journey?.stageKey==='gym:'+s.campaign.badges;
 function state240(s=state,create=true){
  if(!s.sandbox221)return null;
  const old=s.sandbox221.story240;
  if(old?.version===1)return old;
  if(!create)return null;
  return s.sandbox221.story240={version:1,records:{},pending:null};
 }
 function chapter(index){return CHAPTERS[index]||null;}
 function record(s=state,index=s.campaign.badges){
  const store=state240(s);if(!store||!chapter(index))return null;
  const key='g'+(index+1);return store.records[key]||(store.records[key]={complete:[],plan:null});
 }
 function ensurePlan(s=state){
  if(!eligible(s))return null;
  const j=s.journey,r=record(s),seen=new Set();if(!r)return null;
  if(r.plan?.startedAt===j.startedAt&&Array.isArray(r.plan.slots)&&r.plan.slots.length===3)return r.plan;
  // Plan only actual event nodes, in order. Completed or migrated steps are
  // never synthesized. If the player already passed an early threshold, find
  // the nearest remaining event or leave that scene archived as undiscovered.
  let lower=-1;
  const slots=[.18,.49,.78].map((fraction,k)=>{
   if(r.complete.some(x=>x.step===k))return null;
   const i=j.nodes.findIndex(n=>n.index>=Math.max(j.progress,Math.floor(j.total*fraction),lower+1)&&n.type==='event'&&!seen.has(n.index));
   if(i<0)return null;lower=i;seen.add(i);return {index:i,route:j.nodes[i].routeId,step:k};
  });
  r.plan={startedAt:j.startedAt,slots};return r.plan;
 }
 function validPending(s=state){
  if(!eligible(s))return null;
  const st=state240(s,false),p=st?.pending,j=s.journey,rec=record(s);
  if(!p||p.stage!==s.campaign.badges||p.startedAt!==j.startedAt||!Number.isInteger(p.step)||p.step<0||p.step>2||!Number.isInteger(p.index)||p.index<0||p.index>=j.total||!Number.isFinite(p.at)||!Number.isFinite(p.deadline)||p.deadline!==p.at+WAIT)return null;
  const n=j.nodes[p.index],plan=rec.plan;
  if(n?.type!=='event'||n.routeId!==p.route||!plan?.slots.some(x=>x&&x.index===p.index&&x.route===p.route&&x.step===p.step))return null;
  return p;
 }
 function settle(s=state){
  const st=state240(s,false),p=validPending(s);if(!st?.pending)return false;
  if(!p){if(eligible(s))st.pending=null;return false;}
  if(s.journey.progress<=p.index)return false;
  // A real native event checkpoint must have advanced. Only a persisted
  // chosen response is archived, even if a reload occurred during commit.
  if((p.choice===0||p.choice===1)&&s.journey.nodes[p.index]?.done){
   const r=record(s,p.stage);
   if(!r.complete.some(x=>x.step===p.step))r.complete.push({step:p.step,choice:p.choice,auto:!!p.auto,route:p.route,node:p.index,at:p.deadline});
   st.pending=null;return true;
  }
  st.pending=null;return false;
 }
 const oldSave=save;save=function(...args){if(eligible(state))settle();return oldSave(...args);};
 const oldEvent=eventNode13;
 eventNode13=function(node,...args){
  if(!eligible(state)||state.battle||!node||node.type!=='event')return oldEvent(node,...args);
  const j=state.journey;if(node.index!==j.progress||node.routeId!==j.nodes[j.progress]?.routeId)return false;
  const st=state240(),plan=ensurePlan(),r=record(),p=validPending();
  if(p&&p.index===node.index){if(p.choice===0||p.choice===1)return oldEvent(node,...args);schedule();return true;}
  const slot=plan?.slots.find(x=>x?.index===node.index&&x.route===node.routeId&&!r.complete.some(y=>y.step===x.step));
  if(!slot)return oldEvent(node,...args);
  const at=Date.now();st.pending={stage:state.campaign.badges,startedAt:j.startedAt,index:slot.index,step:slot.step,route:slot.route,at,deadline:at+WAIT,choice:null,auto:false};
  save();render();schedule();return true;
 };
 function safe(p){return !!p&&!state.battle&&!busy&&!centerVisit&&!state.idle177?.queued&&!state.field192?.job&&!state.sandbox221?.field233&&!state.sandbox221?.special224&&!expSelected106()&&!raidInCombat124()&&state.journey.progress===p.index&&state.journey.nodes[p.index]?.type==='event';}
 function resolve(choice,auto=false){
  if(!eligible(state)||!(choice===0||choice===1))return false;
  const p=validPending();if(!safe(p)||p.choice!==null&&p.choice!==undefined)return false;
  if(auto&&Date.now()<p.deadline)return false;
  const raw=readRaw99(KEY);p.choice=choice;p.auto=auto;save();
  const saved=parseSave99(readRaw99(KEY));
  if(saved?.sandbox221?.story240?.pending?.choice!==choice){p.choice=null;p.auto=false;if(raw&&readRaw99(KEY)!==raw)preserve99(KEY,raw);return false;}
  state.route=p.route;
  oldEvent(state.journey.nodes[p.index]); // native reward and transition
  settle();save();render();schedule();return true;
 }
 const oldSchedule=schedule;schedule=function(...args){
  const p=eligible(state)?validPending():null;
  if(!p||!safe(p))return oldSchedule(...args);
  clearTimeout(timer);timer=null;
  if(tab==='adventure'&&state.settings.chain&&!state.journey.paused){
   if(p.choice===0||p.choice===1)timer=setTimeout(()=>{timer=null;if(safe(validPending())){state.route=p.route;oldEvent(state.journey.nodes[p.index]);settle();save();render();schedule();}},50);
   else timer=setTimeout(()=>{timer=null;resolve(0,true);},Math.max(50,p.deadline-Date.now()));
  }
  return;
 };
 function card(){
  if(!eligible(state))return '';
  const p=validPending();if(!p)return '';
  const c=chapter(p.stage),row=c.steps[p.step],r=record();
  return '<section class="card johto-story240"><div class="cardhead"><div><small class="eyebrow">JOHTO · '+esc(c.title)+'</small><h2>'+esc(row[0])+'</h2></div><span class="pill">'+(r.complete.length+1)+'/3</span></div><p>'+esc(row[1])+'</p><div class="controls"><button class="primary" data-act="johtoStoryChoice240" data-n="0">'+esc(row[2])+'</button><button data-act="johtoStoryChoice240" data-n="1">'+esc(row[4])+'</button></div><small class="muted">A jornada continuará automaticamente em até 8 segundos se você não escolher.</small></section>';
 }
 const oldAdv=adventure;adventure=function(...a){return card()+oldAdv(...a);};
 const oldActions=action;action=function(el){if(el?.dataset?.act==='johtoStoryChoice240')return resolve(Number(el.dataset.n));return oldActions(el);};
 const oldReplay=journalReplayData170;journalReplayData170=function(kind,id,phase){
  if(kind!=='johtoStory240')return oldReplay(kind,id,phase);
  if(!sandboxRegion221(state)&&!sandboxKanto221(state))return null;
  const index=Number(id.slice(1))-1,c=chapter(index),r=state240(state,false)?.records[id],x=r?.complete.find(v=>String(v.step)===phase);if(!c||!x)return null;
  const row=c.steps[x.step];return {kind,id,phase,title:row[0],subtitle:'Johto · '+c.title,art:window.PokemonLacosArena237.art(c.leader),beats:[[c.leader,row[1]],['Narrador',x.choice===0?row[3]:row[5]]]};
 };
 const oldStory=storyPanel72;storyPanel72=function(...a){const h=oldStory(...a);if(!state.sandbox221)return h;const st=state240(state,false);if(!st)return h;const entries=[];
  for(const [id,r] of Object.entries(st.records)){const c=chapter(Number(id.slice(1))-1);if(!c)continue;for(const x of r.complete){const row=c.steps[x.step];entries.push('<article class="row between"><b>'+esc(row[0])+'</b><button class="mini" data-act="memoryOpen170" data-kind="johtoStory240" data-id="'+id+'" data-phase="'+x.step+'">Rever</button></article>');}}
  return entries.length?h+'<section class="card"><h2>Investigações da jornada de Johto</h2><details><summary>'+entries.length+'/24 momentos registrados</summary>'+entries.join('')+'</details></section>':h;
 };
 window.PokemonLacosStory240=Object.freeze({chapters:()=>copy(CHAPTERS),plan:()=>copy(ensurePlan()),pending:()=>copy(validPending()),resolve,records:()=>copy(state240(state,false)?.records||{})});
})();
