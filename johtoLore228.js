'use strict';
// DEV-only chronicle: original dialogue tied to verified regional milestones.
// No promise that the separate scene-specific gameplay objectives exist yet.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const chapters=[
 ['g1','Falkner','O vento que não retorna',[['Falkner','Hoje você venceu meu ginásio. Mas há dias os Pidgey da torre voltam sem reconhecer seus ninhos. Isso não é normal.'],['Falkner','Encontrei fitas de sinalização rasgadas perto de violetas queimadas. Leve esse relato aos amigos do bosque.']]],
 ['g2','Bugsy','As sementes que lembram',[['Bugsy','Você ouviu o bosque antes de enfrentá-lo. Algumas sementes germinam quando o parceiro reconhece a voz de seu treinador.'],['Bugsy','Alguém procura amostras desse fenômeno. Nas caixas abandonadas, havia um símbolo partido em dois. Ainda não sei o que significa.']]],
 ['g3','Whitney','Uma promessa na estação',[['Whitney','Uma vitória não resolve tudo. Ovos desapareceram do entreposto, e os criadores estão esperando respostas.'],['Whitney','Um funcionário me mostrou uma encomenda assinada por Nikolai. A etiqueta dizia: material de estudo, sem valor afetivo. Isso me arrepiou.']]],
 ['g4','Morty','As lanternas de Ecruteak',[['Morty','As visões desta cidade não são todas recordações do passado. Há memórias de Pokémon que ainda estão vivos.'],['Morty','Uma figura de máscara veio procurar as mesmas inscrições. Quando perguntei seu nome, não quis olhar para as lanternas.'],['Li','Li.']]],
 ['g5','Chuck','O farol apagado',[['Chuck','Força não basta para manter uma promessa. Se alguém depende de nós, precisamos voltar.'],['Chuck','Descobri que um antigo mestre das águas atravessou esta costa. O nome que ouvi foi Drax. Há pessoas em Kanto que precisam saber que ele continua vivo.']]],
 ['g6','Jasmine','A luz que protege',[['Jasmine','Ampharos nunca precisou obedecer para iluminar o caminho. Ele escolhe ajudar. É isso que precisamos proteger.'],['Jasmine','Pertile enviou um relatório: o equipamento que encontramos não cria lembranças. Ele amplifica sinais de vínculo já existentes. Nas mãos erradas, isso pode ferir quem os sente.']]],
 ['g7','Pryce','O silêncio sob a neve',[['Pryce','Quando se vive tempo suficiente, aprende-se que lembrança nenhuma pode ser tratada como propriedade.'],['Telara','Meu passado não está em discussão. Entreguem a pesquisa e ninguém precisará perder mais nada.'],['Pryce','Aquela mulher carregava uma tristeza antiga. Mas sua lealdade a quem a enviou é enorme.']]],
 ['g8','Clair','A escolha dos dragões',[['Clair','Você chegou ao fim das insígnias. Um parceiro capaz de recusar sua ordem não é um parceiro fraco.'],['Kin','Você ainda procura uma resposta para o que aconteceu no Vale, não é? Talvez a pergunta certa seja quem lucrou com o silêncio.'],['Clair','Não o siga sem saber onde vai. Leve o que descobriu à Liga.']]],
 ['l1','Will','Prova da percepção',[['Will','Você superou o primeiro desafio. Atenção: uma ideia repetida muitas vezes pode parecer uma lembrança verdadeira.'],['Will','Os arquivos que chegaram de Violet descrevem um circuito de ressonância. Não confundam o circuito com o próprio vínculo.']]],
 ['l2','Koga','Prova da resistência',[['Koga','Venceu. A resistência de um treinador também é saber quando não avançar sozinho.'],['Koga','Mercadorias sem remetente circulam entre Johto e outros lugares. Vale a pena descobrir quem paga por elas.']]],
 ['l3','Bruno','Prova da disciplina',[['Bruno da Liga','Disciplina não significa fazer um companheiro lutar até não conseguir ficar em pé. É saber cuidar dele.'],['Bruno da Liga','Recebi uma carta de Brock. Ele menciona o nome Ronam. A história entre os dois é bem mais antiga do que imaginávamos.']]],
 ['l4','Karen','Prova da confiança',[['Karen','Sua equipe está aqui porque você aprendeu a respeitar suas diferenças. Não porque existe uma fórmula para dominar todos os Pokémon.'],['Karen','O nome do grupo aparece em vários relatórios: Danzetsu. A ruptura é o que eles prometem. Não deixe que essa ideia defina sua jornada.']]],
 ['l5','Lance','Prova da coragem',[['Lance','Você venceu a Liga de Johto. Isso não encerra a investigação: agora sabemos que os casos de Kanto fazem parte de um conflito maior.'],['Valcor','Pokémon são ferramentas. A humanidade desperdiça seu potencial quando os trata como amigos.'],['Lance','Não vamos vencer essa ideia apenas com insígnias. Vamos provar que um laço não é uma corrente. A próxima região espera por nós.']]]
 ];
 const rows=chapters.map(([id,leader,title,beats],i)=>({id,leader,title,beats,threshold:i<8?i+1:i-7,kind:i<8?'gym':'league',art:['Falkner','Bugsy','Whitney','Morty','Chuck','Jasmine','Pryce','Clair','Will','Koga','Bruno','Karen','Lance'].includes(leader)?'assets/scenery/johto/'+leader.toLowerCase()+'.webp':'assets/arenas/johto-'+leader.toLowerCase()+'.svg'}));
 function history(s=state){return sandboxRegion221(s)?s.campaign:sandboxKanto221(s)?s.sandbox221.johto.campaign:null;}
 function unlocked(row,s=state){const c=history(s);return !!c&&(row.kind==='gym'?c.badges>=row.threshold:c.badges===8&&c.league>=row.threshold);}
 const old=journalReplayData170;journalReplayData170=function(kind,id,phase){
  if(kind!=='johto228')return old(kind,id,phase);
  const row=rows.find(r=>r.id===id);if(!row||!unlocked(row))return null;
  return {kind,id,phase,title:row.title,subtitle:'A Sombra das Memórias · '+row.leader,art:row.art,beats:copy(row.beats)};
 };
 function block(){
  if(!history())return '';
  const known=rows.filter(r=>unlocked(r));
  return '<section class="card"><h2>Crônicas de Johto</h2><p>'+known.length+'/13 memórias da campanha e Liga.</p><details><summary>Rever os capítulos</summary>'+known.map(r=>'<article class="row between"><b>'+esc(r.title)+'</b><button class="mini" data-act="memoryOpen170" data-kind="johto228" data-id="'+esc(r.id)+'" data-phase="">Rever</button></article>').join('')+'</details></section>';
 }
 const original=storyPanel72;storyPanel72=function(...a){return original(...a)+block();};
 const oldProgress=progression;progression=function(...a){return oldProgress(...a)+(sandboxRegion221(state)?block():'');};
 window.PokemonLacosLore228=Object.freeze({rows:()=>rows.map(r=>copy(r)),unlocked:id=>{const r=rows.find(r=>r.id===id);return !!r&&unlocked(r);}});
})();
