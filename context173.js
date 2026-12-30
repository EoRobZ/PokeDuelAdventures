'use strict';
// Orientação no próprio ponto da decisão: troca textos genéricos, sem novas abas,
// modais obrigatórios, timers, recompensas, estado persistente ou autoações.
(function(){
 function copyInto(html,changes){for(const [old,next] of changes)html=html.replace(old,()=>next);return html;}
 const priorDex=dex;dex=function(){
  let h=priorDex();
  if(!h.includes('dex154-access-line'))return h;
  // Move the existing guide from the hidden drawer into its existing access row.
  // Explicitly flag that this optional guide reveals species not yet encountered.
  const original='<button data-act="dex137Open">Guia de obtenção</button>';
  if(!h.includes(original))return h;
  const start=h.match(/(<div class="dex154-access-line">)<span>[\s\S]*? Recursos da coleção<\/span>/);
  if(!start)return h;
  const link='<button type="button" class="mini context-guide173" data-act="dex137Open" title="Guia de obtenção: revela nomes de espécies ainda não avistadas" aria-label="Como conseguir cada Pokémon (contém revelações)">'+icon65('dex',20)+' <span>Como conseguir Pokémon</span></button>';
  return h.replace(original,'').replace(start[0],()=>start[1]+link);
 };
 // When a player repeats the last part of a challenge, provide guidance only there.
 // The stage counter includes ordinary losses; never call them all leader defeats.
 const priorTrack=journeyTrack13;journeyTrack13=function(){
  const h=priorTrack();const j=state.journey,d=stageDescriptor13();
  if(!j||!['gym','league'].includes(d.type)||j.attempts<3||j.progress<Math.floor(j.total*.75)||!h.includes('journey-footer68'))return h;
  if(typeof expeditionActive106==='function'&&expeditionActive106()||typeof towerRun100==='function'&&towerRun100()||typeof rematchRun103==='function'&&rematchRun103())return h;
  const evolvable=state.team.filter(p=>itemEvolutionOptions172(p).some(o=>state.items[o.item]>0));
  const names=evolvable.slice(0,2).map(p=>monName88(p));
  const hint=evolvable.length?'Você já tem o item para evoluir '+names.join(' e ')+(evolvable.length>2?' e outros companheiros':'')+'. Confira a equipe antes de tentar novamente.':'Se a jornada está difícil, revise tipos, golpes, equipamentos e composição da equipe. Use a sugestão para o próximo desafio no planejamento de equipe.';
  const note='<div class="context-advice173"><span>'+esc(hint)+'</span><button type="button" class="mini" '+(evolvable.length?'data-tab="team">Rever equipe':'data-act="reviewPlan174">Rever estratégia')+'</button></div>';
  return h.replace('<div class="journey-footer68">',()=>note+'<div class="journey-footer68">');
 };
 const priorAction=action;action=function(el){
  if(el?.dataset?.act==='reviewPlan174'){VIEW155.open.add('teamtools');VIEW155.closed.delete('teamtools');const out=navigate77('team');$('fold155-teamtools')?.scrollIntoView?.({block:'nearest'});return out;}
  return priorAction(el);
 };
 const priorBag=bag;bag=function(){return copyInto(priorBag(),[
  ['Prepare seus suprimentos para a próxima jornada.','Escolha a categoria: bolas para capturar, remédios para curar e pedras para evoluir.'],
  ['Suprimentos</b> · escolha uma categoria abaixo','Suprimentos</b> · veja estoque e preço']]);};
 const priorTeam=team;team=function(){return copyInto(priorTeam(),[
  ['Toque no retrato para abrir a ficha.','Toque no retrato para ver a ficha; use Mover para trocar equipe e PC.']]);};
 const priorTraining=training;training=function(){return copyInto(priorTraining(),[
  ['Seu time aventura-se enquanto a reserva alcança novos limites.','Escolha um Pokémon livre do PC: treine nível (EXP) ou aumente um atributo (IV).'],
  ['Escolha o objetivo do treinamento ao lado.','Confira o tempo, o custo e o resultado antes de iniciar.']]);};
 const priorExp=expeditionPage106;expeditionPage106=function(){return copyInto(priorExp(),[
  ['Histórias especiais, não capturas aleatórias. Proteja os habitats, percorra o caminho e permita que um novo amigo escolha viajar com você.','Conclua cada história para conquistar o parceiro. Depois, sua espécie pode surgir em habitats compatíveis, inclusive Shiny.'],
  ['Explore habitats especiais, amplie sua coleção e retorne à jornada no ponto em que saiu. Cada visita tem duração limitada.','Explore habitats por tempo limitado. A campanha fica guardada e pode continuar do mesmo ponto.']]);};
 const priorLab=labPage105;labPage105=function(){return copyInto(priorLab(),[
  ['Escolha uma área e acompanhe suas pesquisas.','Pesquise, instale máquinas ou fabrique itens. Em Genética, restaure fósseis encontrados nas patrulhas.']]);};
 const priorPatrol=patrolPage129;patrolPage129=function(){return copyInto(priorPatrol(),[
  ['Destinos, companheiros e descobertas de Bruno.','Envie até três espécies diferentes que estejam livres no PC. Bruno sugere a equipe.']]);};
 const priorPowers=powers79;powers79=function(){return copyInto(priorPowers(),[
  ['Personalize os quatro golpes usados nas batalhas automáticas.','Escolha quatro golpes aprendidos. Novas técnicas vêm por nível, evolução, laços ou TMs compatíveis.'],
  ['Escolha um Pokémon, veja seus golpes e personalize os quatro espaços.','Toque no Pokémon, escolha um golpe aprendido e depois o espaço que quer substituir.']]);};
 const priorProjects=projectsPage104;projectsPage104=function(){return copyInto(priorProjects(),[
  ['Construa o futuro da sua jornada.','Construa o futuro: cada bônus permanente passa a valer após a conclusão da obra.']]);};
 const priorDaycare=daycarePage;daycarePage=function(){return copyInto(priorDaycare(),[
  ['Recanto dos Laços · um novo companheiro começa aqui.','Brinque com um companheiro ou forme um par compatível no PC para receber um ovo.']]);};
 const priorQuest=quests;quests=function(){return copyInto(priorQuest(),[
  ['Inclui missões permanentes, diárias, semanais, desafios originais e bônus.','Resgata apenas as recompensas já conquistadas, sem custo.']]);};
})();
