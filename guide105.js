'use strict';
// Library of actual game mechanics + read-only laboratory. Navigation never pauses the journey.
const GUIDES105=[
 ['adventure','A jornada automática','Primeiros passos','ecos64_planicie.webp',
  ['A equipe percorre automaticamente os trechos de exploração e enfrenta treinadores sem comandos por turno. As etapas avançam sem espera artificial; você pode usar outros menus e atividades. A velocidade 1×, 2× ou 3× altera sobretudo a leitura dos golpes, e a próxima etapa começa logo após o encontro. Escolha até seis companheiros e organize o PC quando necessário. Novos capítulos têm trechos de exploração, preparação e ascensão.',
   'Antes da primeira insígnia, o Professor fornece apoio de campo após etapas de combate concluídas; a recuperação diminui progressivamente. Os primeiros adversários têm níveis e golpes mais acessíveis. Derrotas nas etapas comuns não apagam os pontos concluídos. Um posto de apoio recupera 45% dos PV máximos de cada companheiro vivo, reanima os desmaiados com 30% dos PV e remove condições.'],
  'Ver aventura','adventure'],
 ['progression','Progressão e experiência','Níveis e insígnias','ecos64_brock.webp',
  ['O nível tem um limite por capítulo. O XP necessário cresce de forma não linear; adversários muito abaixo do seu nível fornecem menos experiência. O nível 100 só é liberado após vencer a Liga; níveis já conquistados são mantidos.',
   'As insígnias liberam novas regiões. Após Brock, a EXP de rota é mais moderada e o nível dos encontros aumenta por trecho. O painel de preparação mostra a cobertura contra o líder e sugestões do PC sem trocar seus Pokémon. Nos novos capítulos, separe exploração, preparação e ascensão. Derrota para o líder retorna ao trecho final; uma rota antiga em andamento preserva as regras históricas.'], 'Ver progresso','progression'],
 ['duel','Estratégia e tipos','Entenda o confronto','ecos64_cristais.webp',
  ['Golpe do mesmo tipo do Pokémon recebe STAB de 1,5×. Uma vantagem de tipo dobra o dano, uma resistência reduz pela metade e imunidades anulam o golpe. Tipos duplos multiplicam a efetividade.',
   'O ataque físico usa Ataque e Defesa; o especial usa Ataque Especial e Defesa Especial. A IA estima dano, precisão e risco de nocaute; o CP não determina sozinho o vencedor.'], 'Atlas dos 18 tipos','act:guide76'],
 ['tm','Golpes e TMs','Personalize sua equipe','ecos66_treino.webp',
  ['Equipe quatro golpes diferentes, com pelo menos um ofensivo. Seu Pokémon só pode equipar movimentos já aprendidos. Novos golpes surgem por evolução, nível e TMs compatíveis.',
   'Use golpes fortes e diversificados, não apenas os de maior potência. Por exemplo, um Pokémon de fogo pode precisar de golpe voador contra um lutador. Altere os golpes fora de combate.'], 'Abrir Poderes / TMs','powers'],
 ['dex','Genética e atributos','IV, EV, CP e natureza','ecos64_laboratorio.webp',
  ['Cada Pokémon tem ID de treinador original registrado, Laços e EXP acumulados durante toda a vida. Os bônus de lealdade continuam limitados a +10% de EXP; o nível e seus limites não mudam. Cada um dos seis IVs vai de 0 a 31. EVs são pontos de esforço de combate, até 252 por atributo e 510 no total. A natureza modifica alguns atributos em 10%.',
   'O CP resume atributos, mas não substitui a avaliação de tipos, velocidade, golpes e funções da equipe. O laboratório permite projetar nível e um IV sem alterar seu Pokémon real.'], 'Abrir Laboratório','lab'],
 ['ball','Captura inteligente','Bolas, limites e prioridades','ecos64_bosque.webp',
  ['Novas jornadas começam com captura automática ativa. Na Aventura, o cartão de captura informa se ela foi desligada ou se espécies inéditas estão bloqueadas. O jogo considera a taxa da espécie, PV, status, tipo de bola e suas preferências. Poké Bola, Great e Ultra têm multiplicadores distintos. O limite de tentativas evita gastar indefinidamente; o alvo pode fugir.',
   'Configure prioridades para espécies inéditas, Shiny e potencial. Master Ball é recompensa rara de marcos, não produto de mercado. A proteção de captura pode aguardar estoque em encontros prioritários.'], 'Configurar captura','settings'],
 ['medicine','Cura e preparação','Sobreviva às expedições','ecos66_centro_maquina.webp',
  ['Poção cura o maior valor entre 25 PV e 10% dos PV máximos; Super entre 60 e 30%; Hiper entre 120 e 45%. Cura Total remove condições de status, mas não devolve PV.',
   'A IA seleciona itens pelo risco e utilidade, descontando o estoque e consumindo um turno. Reposição automática compra apenas entre combates, se ativada e respeitando a reserva. Após vencer um treinador há atendimento de campo. Golpes de cura direta, como Ovo Curativo e Recuperação, podem restaurar PV até duas vezes por Pokémon no mesmo combate. Adversários também têm estoque finito de itens. Após 80 rodadas contra um mesmo adversário comum, a equipe se retira sem recompensa; encontros prioritários de captura e raids seguem regras próprias.'], 'Ver suprimentos','bag'],
 ['daycare','Creche e linhagem','Ovos e descendência','ecos103_creche.webp',
  ['A creche usa dois residentes compatíveis da mesma família e gênero oposto, ou um Ditto com outro Pokémon apto. Não consome os pais. Lendários e dois Ditto não reproduzem no sistema atual.',
   'Ovo: três IVs distintos herdados, outros três sorteados conforme o grau. Comum (85%) sorteia de 0–31, Raro (13%) de 12–31 e Excepcional (2%) de 22–31. Shiny: no comum 1 em 512, 1 em 256 ou 1 em 128 conforme o número de pais Shiny; Raro multiplica por 1,5 e Excepcional por 2, até 1/64. A espécie depende dos pais. O grau não garante IV perfeito, Shiny ou lendário.'], 'Visitar creche','daycare'],
 ['training','Treinamento','Desenvolva a reserva','ecos66_treino.webp',
  ['Escolha um Pokémon livre do PC e um atributo. Cada sessão individual aumenta um IV em um ponto até 31. O custo e o tempo sobem conforme o valor atual; o laboratório reduz esses custos e prazos.',
   'Treinos tradicionais concedem experiência e amizade conforme o plano. Nenhum treino muda seus Pokémon automaticamente sem sua escolha.'], 'Central de treinamento','training'],
 ['quests','Missões e conquistas','Objetivos de longo prazo','ecos66_guilda.webp',
  ['Conclua metas permanentes, contratos semanais e pesquisas. As recompensas são concedidas apenas uma vez; resgate individualmente ou em lote na tela de missões.',
   'Conquistas também liberam retratos, cenários e molduras. Algumas são secretas e aparecem somente quando conquistadas. Visite o cartão e a Loja de Estilo.'], 'Abrir missões','quests'],
 ['legend','Shiny e lendários','Encontros extraordinários','ecos64_planicie_noite.webp',
  ['Notícias de avistamento podem liberar investigações temporárias sem perder o percurso principal. Uma chance aumentada não garante encontrar a espécie ou sua forma Shiny.',
   'Lendários contam com investigações especiais e condições de desbloqueio. Preserve seu estoque e ajuste as regras de captura para não gastar bolas desnecessariamente.'], 'Abrir Pokédex','dex'],
 ['coins','Economia e projetos','Invista com propósito','ecos104_campus.webp',
  ['Preços acompanham o progresso de insígnias e Liga, nunca o tamanho de sua carteira. O extrato mostra movimentos líquidos registrados, não uma história inventada do saldo antigo.',
   'Os Projetos do Vale oferecem nove melhorias permanentes no treinamento, criação e suprimentos. Você decide quando investir. A Loja de Estilo é cosmética; não vende vantagem de batalha.'], 'Projetos do Vale','projects'],
 ['trophy','Desafios avançados','Depois das insígnias','ecos100_torre.webp',
  ['A Liga é o marco principal; depois o Circuito do Campeão continua automaticamente, alternando seis habitats por travessia, com Pokémon Nv. 95–100 e treinadores variados. Investigação lendária ativa mantém sua chance em todos os encontros selvagens e raros. A primeira conclusão de percurso pós-Liga concede o prêmio fixo uma única vez. Revanches liberadas por insígnias testam formações diferentes; seus Selos de Honra são únicos. A Torre dos Ecos abre no pós-Liga e tem desafios de resistência.',
   'O laboratório de duplas é experimental e não interfere no save da campanha. As expedições opcionais já estão disponíveis mediante requisitos. Multiplayer real e exploração caminhável continuam futuros.'], 'Ver aventura','adventure'],
 ['wild','Expedições e habitats','Caminhos alternativos','ecos106_safari.webp',
  ['Entre no Safari da Aurora, Caverna Âmbar, Usina dos Ecos ou Arquipélago das Brumas após atender às insígnias e aos registros exigidos. Cada visita tem um número finito de encontros; sua campanha fica guardada. As regras de batalha, captura e estoque continuam reais.',
   'Registre novas espécies observadas e capturadas no diário de cada habitat. Complete as metas e resgate os prêmios únicos para ganhar cenários de retrato e uma relíquia secreta. Alguns Pokémon também aparecem em outros lugares; as oportunidades e os registros são próprios da expedição.'], 'Abrir expedições','expeditions'],
 ['save','Proteção de progresso','Atualize e faça backup','ecos102_arquivo.webp',
  ['O jogo guarda seu progresso no navegador. Antes de atualizar ou trocar de computador, exporte o JSON nas Configurações e preserve a pasta e os sprites. Não limpe os dados do navegador sem backup.',
   'A importação restaura o arquivo escolhido. O checkpoint local é uma proteção adicional, não uma cópia fora do dispositivo. Uma atualização de curva não remove níveis, IVs ou EVs conquistados.'], 'Configurações e backup','settings']
];
function tutorialIcon105(k){return k==='tm'?'<img src="assets/ui/skills159/tm.webp" width="32" height="32" alt="">':icon65(k,35);}
function guideActionButton105(text,to){return to.startsWith('act:')?'<button data-act="'+to.slice(4)+'" class="mini primary">'+esc(text)+' ›</button>':'<button data-tab="'+to+'" class="mini primary">'+esc(text)+' ›</button>';}
function guidesPage105(){
 return title('Guias do treinador','Caderno de campo • explicações dos sistemas reais do Vale.','CENTRAL DE AJUDA')+'<div class="manual105"><header class="manual-hero105"><div><span class="eyebrow">ARQUIVO DE CONHECIMENTO · VALE DOS ECOS</span><h2>Aprenda. Planeje.<br>Fortaleça seus laços.</h2><p>Quinze guias com as regras do jogo, atalhos para ferramentas e informações que mudam com sua jornada.</p><button data-tab="lab" class="primary">Visitar o Laboratório ›</button></div></header><div class="manual-index105"><label for="guideFilter105">Pesquisar assunto <input id="guideFilter105" type="search" placeholder="Ex.: cura, IV, experiência, captura"></label><span>'+GUIDES105.length+' guias disponíveis</span></div><div class="manual-grid105">'+GUIDES105.map((g,i)=>'<article class="manual-card105" data-guide-search="'+esc(g.slice(1,3).join(' ')+' '+g[4].join(' '))+'"><div class="manual-card-art105" style="--guide-art:url(assets/scenery/'+g[3]+')"><div>'+tutorialIcon105(g[0])+'<span class="eyebrow">'+String(i+1).padStart(2,'0')+' · '+esc(g[2])+'</span></div><h3>'+esc(g[1])+'</h3></div><details><summary>Consultar guia <span>+</span></summary>'+g[4].map(p=>'<p>'+esc(p)+'</p>').join('')+guideActionButton105(g[5],g[6])+'</details></article>').join('')+'</div><p id="guideEmpty105" hidden>Nenhum guia corresponde à sua pesquisa.</p></div>';
}
let labUid105='',labLevel105=0,labStat105='atk',labIV105=null;
function labOwned105(){return [...state.team,...state.box].filter(p=>p&&DB[p.n]);}
function labProjection105(p,level,key,value){
 if(!p||!DB[p.n]||!STAT_KEYS73.includes(key))return null;
 const actual=ivsFor73(p),target=Number.isInteger(value)?Math.max(0,Math.min(31,value)):actual[key];
 const projected={...p,lv:Math.max(1,Math.min(100,Math.floor(Number(level)||p.lv))),ivs:{...actual,[key]:target},evs:{...evsFor73(p)}};
 return {projected,rows:STAT_KEYS73.map(k=>({k,now:combatStat73(p,k),next:combatStat73(projected,k)})),cpNow:cpValue73(p),cpNext:cpValue73(projected),ivNow:actual[key],ivNext:target};
}
function labPage105(){
 const owned=labOwned105(),p=owned.find(p=>p.uid===labUid105)||state.team[0];if(!p)return title('Laboratório','Escolha seu primeiro companheiro.','PESQUISA');
 if(labUid105!==p.uid){labUid105=p.uid;labLevel105=p.lv;labIV105=ivsFor73(p)[labStat105];}
 const r=labProjection105(p,labLevel105||p.lv,labStat105,labIV105),result=r.projected;
 const links=[['dex','Pesquisa de Campo','Aprofunde os registros da Pokédex.','act:researchLab105'],['compare','Sinergia da equipe','Analise fraquezas e a cobertura dos golpes.','act:synergyOpen102'],['duel','Atlas de tipos','Calcule fraquezas simples e duplas.','act:guide76'],['training','Treino individual','Aperfeiçoe IVs e amizade de um membro do PC.','training'],['daycare','Genética e linhagens','Consulte os pais e as regras de criação.','daycare'],['progression','Projetos de pesquisa','Desbloqueie melhorias reais do laboratório.','projects']];
 return title('Laboratório do Professor','Pesquisa, genética e estratégia em um só lugar.','CIÊNCIA DO VALE')+'<div class="manual105 lab105"><header class="manual-hero105 lab-hero105"><div><span class="eyebrow">CENTRO DE PESQUISAS DOS ECOS</span><h2>Conheça o potencial<br>de cada companheiro.</h2><p>Estude antes de investir. As projeções usam os mesmos cálculos de atributos do jogo e não modificam seu save.</p></div></header><section class="lab-work105"><header><div><span class="eyebrow">SIMULADOR DE ATRIBUTOS · SOMENTE LEITURA</span><h2>Projeção individual</h2></div><button class="mini" data-act="labReset105">Restaurar valores atuais</button></header><div class="lab-form105"><label for="labMon105">Companheiro da equipe ou PC<select id="labMon105">'+owned.map(q=>'<option value="'+esc(q.uid)+'" '+(q.uid===p.uid?'selected':'')+'>'+esc(DB[q.n].name)+(q.shiny?' ✧':'')+' · Nv. '+q.lv+' · IV '+ivPercent13(q)+'%</option>').join('')+'</select></label><label for="labLevel105">Nível simulado (1–100)<input id="labLevel105" type="number" min="1" max="100" value="'+result.lv+'"></label><label for="labStat105">Atributo escolhido<select id="labStat105">'+STAT_KEYS73.map(k=>'<option value="'+k+'" '+(k===labStat105?'selected':'')+'>'+esc(STAT_LABELS73[k])+'</option>').join('')+'</select></label><label for="labIV105">IV simulado (0–31)<input id="labIV105" type="number" min="0" max="31" value="'+r.ivNext+'"></label></div><div class="lab-summary105"><div class="lab-sprite105">'+spr(p,1.65)+'<div><b>'+esc(DB[p.n].name)+'</b><small>Real Nv. '+p.lv+' → projeção Nv. '+result.lv+'</small></div></div><article><small>CP REAL → PROJETADO</small><b>'+fmt(r.cpNow)+' → '+fmt(r.cpNext)+'</b></article><article><small>'+esc(STAT_LABELS73[labStat105])+' · IV</small><b>'+r.ivNow+' → '+r.ivNext+' / 31</b></article></div><div class="lab-rows105">'+r.rows.map(x=>{const delta=x.next-x.now,scale=Math.max(1,x.now,x.next);return '<article><b>'+esc(STAT_LABELS73[x.k])+'</b><div class="lab-bars105"><span><i style="width:'+100*x.now/scale+'%"></i></span><span><i style="width:'+100*x.next/scale+'%"></i></span></div><span>'+x.now+' → '+x.next+'</span><strong class="'+(delta<0?'negative105':'positive105')+'">'+(delta>0?'+':'')+delta+'</strong></article>';}).join('')+'</div><p class="muted small">Projeção da mesma espécie, natureza e EVs, sem evolução automática, sem efeito de clima ou status. O nível teórico pode exceder o limite atual, mas isso não libera níveis nem dá XP. Nenhuma alteração é aplicada ao Pokémon.</p></section><div class="lab-links105">'+links.map(x=>'<article>'+icon65(x[0],36)+'<div><h3>'+esc(x[1])+'</h3><p>'+esc(x[2])+'</p></div>'+guideActionButton105('Abrir',x[3])+'</article>').join('')+'</div></div>';
}
function labSelect105(k,value){
 const p=labOwned105().find(p=>p.uid===labUid105)||state.team[0];
 if(k==='labMon105'){const q=labOwned105().find(p=>p.uid===value);if(!q)return false;labUid105=q.uid;labLevel105=q.lv;labIV105=ivsFor73(q)[labStat105];}
 else if(k==='labLevel105'){if(!Number.isFinite(Number(value)))return false;labLevel105=Math.max(1,Math.min(100,Math.floor(Number(value))));}
 else if(k==='labStat105'){if(!STAT_KEYS73.includes(value))return false;labStat105=value;labIV105=ivsFor73(p)[value];}
 else if(k==='labIV105'){if(!Number.isFinite(Number(value)))return false;labIV105=Math.max(0,Math.min(31,Math.floor(Number(value))));}
 else return false;
 return true;
}
document.addEventListener('change',e=>{const id=e.target?.id;if(tab==='lab'&&labSelect105(id,e.target.value))render();});
let guideSearch105='';
document.addEventListener('input',e=>{
 if(e.target?.id!=='guideFilter105')return;
 const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 guideSearch105=e.target.value;const query=normal(guideSearch105);let n=0;
 for(const card of document.querySelectorAll('[data-guide-search]')){card.hidden=!normal(card.dataset.guideSearch).includes(query);if(!card.hidden)n++;}
 const empty=$('guideEmpty105');if(empty)empty.hidden=n!==0;
});
const manualAction105=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='labReset105'){const p=labOwned105().find(p=>p.uid===labUid105)||state.team[0];if(p){labUid105=p.uid;labLevel105=p.lv;labIV105=ivsFor73(p)[labStat105];}render();return;}
 if(a==='researchLab105'){researchOpen102=true;return navigate77('dex');}
 return manualAction105(el);
};
window.PokemonLacosLab105={project:labProjection105,select:labSelect105};
