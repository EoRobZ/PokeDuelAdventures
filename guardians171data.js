'use strict';
// Segredos do Vale · narrative-only facts, attached to real saved milestones.
const GUARDIAN_LORE171=Object.freeze({
 144:{theme:'Gelo · Santuário da Geada',accent:'#a6ebff',art:'articuno.webp',intro:['Lia','O inverno chegou a uma única nascente da costa, em pleno calor. Famílias de Pokémon estão fugindo da água congelada. Vamos descobrir quem protege essa nascente e por quê.'],clue1:['Bruno','A geada cobre só as pedras marcadas por ferramentas. O gelo está preservando a nascente; talvez o guardião esteja impedindo que a água desapareça.'],clue2:['Lia','Um canto atravessa as fendas de cristal. As pegadas seguem para a caverna, onde a correnteza ainda corre debaixo do gelo.'],trace:['Bruno','Cristais brilhantes formaram um rastro na margem. Encontramos a passagem para o santuário. Prepare seus seis companheiros antes de entrar.'],path:[
 ['Lia','Um Dewgong bloqueia a passagem glacial. O caminho não é uma armadilha: ele está protegendo as criaturas mais jovens que se abrigaram no gelo.'],
 ['Bruno','O Cloyster se fecha diante da ponte congelada. Suas marcas indicam que ninguém passou por aqui desde que a nascente começou a mudar.'],
 ['Bruno','Neste refúgio, o vento diminui. Aproveite para recuperar os companheiros conscientes. A água protegida sob o gelo segue em direção ao santuário.'],
 ['Lia','Lapras é a última sentinela. Seu canto ressoa na gruta e os cristais respondem. O guardião sabe que a equipe chegou.'],
 ['Narrador','Articuno desce entre a aurora e os cristais. Não é um invasor: é aquele que manteve a nascente viva. Ele testa os seis companheiros sob uma tempestade glacial.']
 ],victory:['Lia','A tempestade cessa e a nascente respira novamente. Articuno pousa por um instante. Esta é sua única oportunidade de criar um vínculo com o guardião.']},
 145:{theme:'Elétrico · Observatório da Tempestade',accent:'#ffe28a',art:'zapdos.webp',intro:['Caio','Bússolas perderam o norte no porto e as antigas torres voltaram a funcionar sem fonte de energia. Alguém está reorganizando as descargas no céu.'],clue1:['Pertile','Os registros mostram correntes retornando à terra, não atacando os moradores. A energia parece desviar de um equipamento antigo e instável.'],clue2:['Caio','A chuva desenhou caminhos luminosos entre as ruínas. O centro da tempestade não se move, como se guardasse algo.'],trace:['Caio','Uma descarga revelou a entrada do observatório. O rastro é real: reúna os seis companheiros, pois o guardião está no coração da tempestade.'],path:[
 ['Pertile','Magneton mantém as ruínas condutoras alinhadas. Os arcos elétricos pulsam ao ritmo de uma força muito maior.'],
 ['Caio','Electrode guarda o corredor da tempestade. As ruínas foram feitas para estudar a eletricidade, mas alguém tentou armazenar mais energia do que podiam suportar.'],
 ['Bruno','O antigo posto de inspeção está isolado da tempestade. Respirem, recuperem os companheiros conscientes e não percam o caminho marcado.'],
 ['Pertile','Electabuzz protege o último circuito. Quando o obtemos acesso, as descargas retornam ao céu. A fonte está logo adiante.'],
 ['Narrador','Um clarão abre as nuvens. Zapdos domina o céu do porto como uma tempestade viva. Os seis companheiros precisarão suportar arcos de energia juntos.']
 ],victory:['Pertile','O circuito voltou ao equilíbrio. Zapdos observa a equipe e interrompe a descarga. Há uma única oportunidade de aproximação.']},
 146:{theme:'Fogo · Caldeira do Amanhecer',accent:'#ffb179',art:'moltres.webp',intro:['Bruno','As cinzas da montanha estão caindo longe da cratera, mas as sementes sob elas começam a brotar. O fogo parece estar renovando o Vale, não apenas destruindo.'],clue1:['Lia','Encontramos flores novas em uma área queimada. Um calor incomum protege os brotos na madrugada.'],clue2:['Bruno','Uma pluma incandescente repousa sobre a rocha. A trilha leva ao terraço vulcânico que os mapas ainda não registram.'],trace:['Lia','A fumaça abriu uma passagem no sopé da cratera. A equipe precisa chegar ao terraço sem perder de vista os demais Pokémon.'],path:[
 ['Bruno','Ninetales guarda a encosta em brasa, afastando criaturas que se aproximam da cratera. O calor exige cuidado de todos.'],
 ['Lia','Rapidash atravessa o rio de cinzas. As marcas indicam que o caminho seguro foi aberto para proteger a floresta abaixo.'],
 ['Bruno','Encontramos uma plataforma de pedra fresca. O refúgio permite recuperar os companheiros conscientes antes de continuar.'],
 ['Lia','Magmar permanece junto ao terraço vulcânico. A montanha treme, mas as pequenas plantas resistem ao calor atrás dele.'],
 ['Narrador','Moltres emerge entre cinzas e luz do amanhecer. Cada batida de asas forma um anel de fogo. O guardião testa se os seis companheiros podem atravessar suas chamas.']
 ],victory:['Bruno','A lava esfria na margem e os primeiros brotos recebem luz. Moltres repousa. Há uma única chance de estabelecer um novo laço.']},
 149:{theme:'Dragão · Alturas do Vale',accent:'#a9dfae',art:'dragonite.webp',intro:['Bruno','Os mapas antigos contam que um dragão guiava embarcações de volta à costa durante tempestades. Novas marcas nas alturas parecem indicar que ele ainda visita o Vale.'],clue1:['Caio','Há marcas de garras nas pedras e escamas claras presas entre as raízes. O antigo mirante é um ponto de passagem, não um ninho.'],clue2:['Bruno','As nuvens se abrem acima do desfiladeiro. O vento traz um chamado grave, como os relatos dos viajantes desaparecidos e resgatados pelo dragão.'],trace:['Narrador','Uma grande sombra cruza o horizonte e Dragonite pousa diante da equipe. Esta é a rara oportunidade de enfrentá-lo em um encontro selvagem de chefia, sem uma raid 6 × 1.'],path:[],victory:['Bruno','O dragão mostrou sua força. O Vale guarda a história deste encontro; quando a busca puder ser retomada, o vento voltará a revelar seus rastros.']},
 150:{theme:'Psíquico · Santuário do Silêncio',accent:'#d4b0ff',art:'mewtwo.webp',intro:['Pertile','Um sinal psíquico ressurge além da costa. Os dados apontam para um santuário isolado, mas ainda não sabemos por que a força está respondendo à presença de treinadores.'],clue1:['Caio','Os ecos repetem a mesma frequência mesmo quando desligamos todos os equipamentos. O sinal não vem das máquinas.'],clue2:['Lia','Os Pokémon próximos ao santuário parecem atentos, sem marcas de coerção física. Precisamos compreender a mensagem, não forçar uma resposta.'],trace:['Pertile','O pulso abriu a passagem para o santuário. O guardião psíquico está presente. Prepare seis companheiros capazes de agir juntos, não apenas de obedecer.'],path:[
 ['Lia','Hypno observa a equipe à entrada. Os ecos parecem reproduzir memórias de antigas decisões, como se a travessia pedisse uma resposta.'],
 ['Caio','Gengar guarda as ruínas do chamado. Entre as sombras surgem lembranças de Pokémon que foram tratados como objetos.'],
 ['Pertile','As interferências cessam neste refúgio. Recuperem os companheiros conscientes. Um vínculo não pode existir sem que ambos tenham escolha.'],
 ['Lia','Alakazam é a última sentinela na entrada do santuário. A força psíquica se concentra em um único ponto.'],
 ['Narrador','Mewtwo ergue-se diante dos seis. Ele não pede obediência: exige que o treinador mostre o que sustenta um laço quando todos estão sob pressão. A barreira mental se ergue.']
 ],victory:['Narrador','Mewtwo reduz a barreira e permanece em silêncio. O confronto terminou. Pela primeira vez, a aproximação depende de uma única oportunidade, e não de uma ordem.']},
 151:{theme:'Psíquico · Jardim do Primeiro Elo',accent:'#ffd0e9',art:'mew.webp',intro:['Professor Carvalho','Os relatos mais antigos do Vale falam de um pequeno eco que aparecia quando um treinador e um Pokémon se escolhiam. Talvez seja uma pista sobre a origem dos laços.'],clue1:['Lia','Pétalas sobem contra o vento e luzes pequenas se acendem em sequência. A natureza parece responder a algo brincalhão, que não deseja ser seguido à força.'],clue2:['Professor Carvalho','Os sinais não indicam uma máquina nem um chamado coercivo. Há um padrão ancestral na trilha: aproximação, curiosidade e confiança.'],trace:['Lia','As luzes formaram uma passagem dentro do jardim oculto. O pequeno guardião deixou que encontrássemos seu caminho. Reúna seis companheiros.'],path:[
 ['Lia','Clefable dança junto às flores do jardim escondido. Ao perceber a equipe, começa a proteger a passagem para as raízes antigas.'],
 ['Professor Carvalho','Wigglytuff canta no bosque dos sussurros, e as pequenas luzes imitam sua melodia. O caminho parece responder aos vínculos de quem passa.'],
 ['Lia','As raízes formam um abrigo silencioso. Os companheiros conscientes podem recuperar parte da energia antes de seguir.'],
 ['Professor Carvalho','Hypno guarda o último arco de raízes, onde a luz parece mudar de forma. O eco ancestral está próximo.'],
 ['Narrador','Mew surge entre luzes rosadas e mergulha no ar como se brincasse com a própria gravidade. O guardião antigo testa a força e a união dos seis companheiros.']
 ],victory:['Professor Carvalho','As luzes voltam ao jardim, e Mew para por um instante diante da equipe. Quem conhece a origem dos laços sabe que esta oportunidade é preciosa e única.']}
});
const GUARDIAN_IDS171=[144,145,146,149,150,151];
const GUARDIAN_KEYS171=['intro','clue1','clue2','trace','path0','path1','path2','path3','path4','victory','captured','escaped','defeat','retreat'];
function guardianLedger171(s=state){
 if(s.guardians171?.schema===1&&s.guardians171.records&&typeof s.guardians171.records==='object')return s.guardians171;
 return s.guardians171={schema:1,records:{}};
}
function guardianRecord171(n,s=state){
 if(!GUARDIAN_IDS171.includes(Number(n)))return null;
 const d=guardianLedger171(s);
 return d.records[n]||(d.records[n]={searched:0,beats:[]});
}
function guardianMark171(n,key,s=state){
 const r=guardianRecord171(n,s);if(!r||!GUARDIAN_KEYS171.includes(key)||n===149&&key.startsWith('path'))return false;
 if(r.beats.includes(key))return false;r.beats.push(key);return true;
}
function guardianPath171(x,s=state){
 if(!x||!GUARDIAN_LORE171[x.enemy?.n]||!x.run?.trail123)return;
 const n=x.enemy.n,t=x.run.trail123;
 guardianMark171(n,'intro',s);guardianMark171(n,'trace',s);
 for(let i=0;i<=Math.min(4,t.index);i++)guardianMark171(n,'path'+i,s);
 if(x.phase==='capture'||x.run.result==='Vitória')guardianMark171(n,'victory',s);
}
function guardianOutcome171(n,outcome,s=state){guardianMark171(n,'trace',s);if(['captured','escaped','defeat','retreat'].includes(outcome))guardianMark171(n,outcome,s);}
function guardianSearch171(q,node,found){
 if(!q||!GUARDIAN_LORE171[q.n]||!['wild','rare'].includes(node?.event))return;
 const r=guardianRecord171(q.n);r.searched=Math.min(1e8,(r.searched||0)+1);guardianMark171(q.n,'intro');
 if(r.searched>=3)guardianMark171(q.n,'clue1');
 if(r.searched>=7)guardianMark171(q.n,'clue2');
 if(found)guardianMark171(q.n,'trace');
}
function normalizeGuardians171(s){
 const old=s.guardians171?.records||{},d={schema:1,records:{}};
 s.guardians171=d;
 for(const n of GUARDIAN_IDS171){
  const r=old[n];if(r&&typeof r==='object')d.records[n]={searched:Math.max(0,Math.min(1e8,Math.floor(Number(r.searched)||0))),beats:[...new Set((Array.isArray(r.beats)?r.beats:[]).filter(k=>GUARDIAN_KEYS171.includes(k)&&!(n===149&&k.startsWith('path'))))]};
  // The prior ledger can prove a trace, but not an unobserved passage.
  if((s.events85?.records?.[n]?.found||0)>0)guardianMark171(n,'trace',s);
  if(s.events85?.active===n&&eligible85(EVENT_QUEST_MAP85.get(n),s))guardianMark171(n,'intro',s);
  if((s.quests94?.questSpecies||[]).includes(n))guardianOutcome171(n,'captured',s);
 }
 const current=s.raid124?.current,last=s.raid124?.last;
 if(current&&GUARDIAN_LORE171[current.enemy?.n]){guardianMark171(current.enemy.n,'trace',s);if(['active','capture'].includes(current.phase))guardianPath171(current,s);}
 if(last&&GUARDIAN_LORE171[last.n]){
  if(['captured','escaped'].includes(last.outcome)){for(let i=0;i<5;i++)guardianMark171(last.n,'path'+i,s);guardianMark171(last.n,'victory',s);}
  if(last.outcome==='retreat'&&last.ball)guardianMark171(last.n,'victory',s);
  guardianOutcome171(last.n,last.outcome,s);
 }
 return s;
}
const guardianNorm171=normalize;normalize=function(s){return normalizeGuardians171(guardianNorm171(s));};
const guardianBlank171=blank;blank=function(){return normalizeGuardians171(guardianBlank171());};
normalizeGuardians171(state);
const guardianActivateBase171=questActivate85;
questActivate85=function(n,s=state){
 const x=s.raid124?.current;
 if(x&&x.enemy?.n!==n){if(s===state)notify('Conclua ou dispense o rastro pendente antes de iniciar outra investigação.');return false;}
 const did=guardianActivateBase171(n,s);
 if(did&&s.events85?.active===n)guardianMark171(n,'intro',s);
 return did;
};
const guardianRecordBase171=recordCapture24;
recordCapture24=function(p,e,ball,chance){
 const result=guardianRecordBase171(p,e,ball,chance);
 if(e?.n===149&&state.battle?.events85?.kind==='dragon'&&state.battle.enemy===e&&[...state.team,...state.box].some(m=>m.uid===p?.uid))guardianOutcome171(149,'captured');
 return result;
};
const guardianEndBase171=endBattle;
endBattle=function(win){
 const b=state.battle,dragon=b?.enemy?.n===149&&b.events85?.kind==='dragon';
 const out=guardianEndBase171(win);
 if(dragon&&state.battle!==b){if(win)guardianMark171(149,'victory');else guardianOutcome171(149,'defeat');save();}
 return out;
};
function guardianIdentity171(n,s=state){
 if(n!==150)return true;
 return (s.story97?.read||[]).includes('island')||s.story97?.finalWon===true||s.raid124?.current?.enemy?.n===150||(s.events85?.records?.[150]?.found||0)>0||(s.caught||[]).includes(150)||(s.guardians171?.records?.[150]?.beats||[]).some(k=>k==='trace'||k.startsWith('path'));
}
function guardianName171(n,s=state){return guardianIdentity171(n,s)?DB[n].name:'Guardião desconhecido';}
function guardianBeat171(n,k,s=state){
 const data=GUARDIAN_LORE171[n];if(!data)return null;
 const val=Object.hasOwn(data,k)&&Array.isArray(data[k])&&k!=='path'?data[k]:k.startsWith('path')?data.path[Number(k.slice(4))]:null;
 if(val)return val;
 const name=guardianName171(n,s),texts={captured:['Narrador',name+' aceitou o vínculo. O registro do encontro permanece no Caderno dos Ecos.'],escaped:['Narrador',name+' resistiu à captura e retornou ao refúgio. O rastro se dissipou; novos sinais poderão surgir após o descanso da investigação.'],defeat:['Bruno','A equipe precisou recuar. O guardião permanece em seu refúgio. Cuidem dos companheiros antes de tentar uma nova travessia.'],retreat:['Narrador','O encontro foi encerrado sem um novo vínculo. O mundo segue em movimento, e o guardião permanece livre.']};
 return texts[k]||null;
}
function guardianMemoryBeats171(n,s=state){
 const r=s.guardians171?.records?.[n];if(!r)return [];
 const endings=['captured','escaped','defeat','retreat'];return [...GUARDIAN_KEYS171.filter(k=>!endings.includes(k)&&r.beats.includes(k)),...r.beats.filter(k=>endings.includes(k))].map(k=>guardianBeat171(n,k,s)).filter(Boolean);
}
function guardianMemories171(s=state){return GUARDIAN_IDS171.filter(n=>guardianMemoryBeats171(n,s).length>0);}
