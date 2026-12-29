# Pokémon Laços — caderno de referências e oportunidades
**Vale dos Ecos | Pesquisa de design e engenharia | 29/12/2026**

Robson, a oportunidade principal é fazer a jornada automática continuar sendo fácil de acompanhar, mas tornar importantes as decisões **fora** da batalha: onde investigar, quem treinar, o que colecionar e em que investir. Não precisamos replicar a interface de outro jogo nem transformar Laços em um MMO antes da hora.

Este documento separa o que foi encontrado em fontes públicas do que proponho para Laços. É uma lista de possibilidades e prioridades, não uma promessa de recursos já implementados. A referência de partida é a evolução até a Alpha 1.0.2; sistemas que já existem (IV, TMs, dossiê, creche, loja de estilos, notícias, missões, investigação, Torre, batalha dupla experimental) devem ser aprofundados, não duplicados.

## 1. Referências pesquisadas

| Referência | O que as fontes do projeto documentam | O que aproveitar conceitualmente |
| --- | --- | --- |
| [PokéClicker — GitHub](https://github.com/pokeclicker/pokeclicker) e [wiki](https://wiki.pokeclicker.com/) | Jogo incremental de captura e ginásios, com atividades como masmorras, fazenda, incubação, ajudantes e moedas dedicadas a diferentes atividades. | Dividir o jogo em ciclos complementares; facilitar automação progressivamente. |
| [Pokémon Vortex — Sidequests](https://wiki.pokemon-vortex.com/wiki/Sidequests) e [eventos](https://wiki.pokemon-vortex.com/wiki/Christmas_Events) | Sequências de treinadores com prêmios por região, incluindo fósseis; eventos históricos com formas especiais e prêmios por tarefas distintas. | Expedições paralelas pós-campanha, recompensas exclusivas e eventos com mais de uma maneira de participar. |
| [PokéRogue — guia](https://wiki.pokerogue.net/guides:new_player_guide), [modos](https://wiki.pokerogue.net/gameplay:modes/) e [GitHub](https://github.com/pagefaultgames/pokerogue) | Desafios por tipo/geração, modo de ondas, percurso diário com uma equipe predefinida e semente compartilhada; golpes de ovo. | Desafios curtos, condições especiais de rota, progressão de companheiros e missões táticas. |
| [PokeMMO — changelog do projeto](https://forums.pokemmo.com/index.php?%2Ftopic%2F201356-changelog-30102026%2F=&comment=2248845&do=findComment) | Atualização documenta busca de Pokémon compatíveis para reprodução no mercado, busca de itens pelo contexto, seleção coletiva de cartas e proteção visual para Shiny. | Atalhos inteligentes nas telas, alertas de proteção e eventual comércio com filtros adequados. |
| [PokéFarm Q — página do jogo](https://pokefarm.com/) | Coleta e incubação de ovos; reprodução na creche, itens para aumentar chances de Shiny e troca progressiva de criaturas. | Fazer criação e cuidado uma coleção independente, com graus de transparência e de escolha. |
| [Melvor Idle — descrição do desenvolvedor](https://store.steampowered.com/app/1267910/Melvor_Idle/) e [atualização do sistema Township](https://store.steampowered.com/news/posts/?enddate=1681274224&feed=steam_community_announcements) | Habilidades interligadas, banco/inventário, progresso offline e um sistema de cidade baseado em ciclos passivos. | Projetos da base de expedições, coleta e fabricação que sustentam a jornada sem interrompê-la. |
| [Siralim Ultimate — descrição do desenvolvedor](https://store.steampowered.com/app/1289810/Siralim_Ultimate/) | Coleção de criaturas, passivas, especializações, masmorras aleatórias com objetivos, fabricação de acessórios, decoração e aprofundamento pós-história. | Identidade da equipe e sinergias, especializações, acessórios e expedições de alto nível. Não recomendo fundir espécies de Pokémon. |
| [Emberfall Idle — GitHub](https://github.com/braydenandrewson/emberfall-idle) | O README de um projeto independente descreve coleta/fabricação e combate simultâneos, chefes, gradação de ameaça e projetos financiados aos poucos. Não testei o jogo. | Foco em sistemas paralelos que alimentam o combate e investimentos úteis, sem precisar reiniciar a jornada. |
| [Pokémon Showdown — GitHub](https://github.com/smogon/pokemon-showdown) e [PokéAPI — documentação](https://pokeapi.co/v2) | Simulador de batalhas de várias gerações e formatos; dados estruturados de tipos, habilidades, golpes, grupos de ovos e evoluções. | Referência para revisar consistência das regras e construir testes; não importar o motor inteiro. |

[Poke'Catch Online](https://pokecatch-online.app/) continua sendo a referência visual/funcional apresentada pelo Robson. A página pública abriu sem texto legível para pesquisa; portanto, não atribuo funcionalidades novas a ela com base apenas no site. Das imagens fornecidas já é possível aprender com organização, diferenciação de telas e informação contextual.

**Limite da pesquisa:** README, páginas oficiais dos projetos e documentação mantida por suas comunidades. Não fiz uma partida completa de cada jogo. Os conceitos a seguir são criações para Laços. Nenhum recurso de terceiros precisa ser copiado: código, sprites, música e arte devem respeitar suas licenças; repositório público não torna todos os seus arquivos reutilizáveis. O próprio PokéRogue alerta sobre licenciamento individual de assets.

## 2. Lista priorizada para o Vale dos Ecos

**Prioridade A:** próximo ciclo de melhoria. **B:** depois de validar a base. **C:** projeto maior, com planejamento separado.
Esforço: P = pontual; M = médio; G = grande. As estimativas são ordem relativa, não prazo.

| # | Ideia para Pokémon Laços | Prioridade / esforço | Como funciona |
| --- | --- | --- | --- |
| 1 | Economia com visibilidade | A/P | Tela de receitas e gastos por período, indicando o que mais gera dinheiro e por onde ele sai. |
| 2 | Mercado com faixa de progresso | A/M | Itens básicos continuam acessíveis; itens fortes e serviços avançados custam mais, desbloqueados por insígnias. Preço estável e explicado antes de comprar. |
| 3 | Grandes investimentos no Vale | A/M | Gastar dinheiro em capacidade de armazenamento, incubadoras, bancada de itens ou projetos de laboratório, com limites claros. Não confiscar dinheiro acumulado. |
| 4 | Creche guiada por objetivo | A/M | Selecionar casal por espécie, IV desejado ou chance especial; oferecer a melhor dupla compatível e explicar incompatibilidades. |
| 5 | Linha do tempo do ovo | A/P | Etapas nítidas: preparação, incubação e eclosão; cronômetro, previsão de espécie, herança e chance shiny. Arte de incubadora e celebração. |
| 6 | Caderno de linhagens | A/M | Histórico de pais e filhos, evolução da qualidade da família e melhores exemplares. Enviar à equipe, PC ou preservar favorito. |
| 7 | Proteção e comparação inteligente | A/P | Comparar dois Pokémon antes de trocar a equipe, proteger favorito/shiny/lendário contra venda ou descarte, sugerir substituição por critérios configuráveis. |
| 8 | Relatório tático explicável | A/M | Mostrar por que a IA trocou o Pokémon, usou uma poção ou selecionou determinado golpe; incluir comparação dano previsto/dano realizado. |
| 9 | Registro de falhas e testes da jornada | A/M | Identificar transições, sobreposições e repetição de rota; prevenir reinício contínuo de evento e verificar se a cura em segundo plano não rouba a tela aberta. |
| 10 | Laboratório de habilidades | B/M | Evoluir o treinamento existente para planos curtos com EV, limites, custo e previsão de efeito no combate. Separar potencial genético (IV) de esforço treinável (EV). |
| 11 | Diário de expedição configurável | B/P | Objetivos locais avançados (derrotar tipos, descobrir espécie, enfrentar rival), progresso sem abandonar o ciclo automático; recompensas por domínio, não por repetição infinita. |
| 12 | Contrato de rematch | B/M | Revanche contra líderes e rivais com times diferentes e patamar de dificuldade escolhido. Primeira vitória premia mais; repetições não geram dinheiro ilimitado. |
| 13 | Circuito de exploração por ameaça | B/M | Rotas alternativas com eventos, condições e riscos distintos. Dificuldade maior melhora recompensas, mas a IA deve taticamente sobreviver. |
| 14 | Desafio das constelações | B/M | Ampliar a Torre com regras como equipe só de um tipo, limite de nível e sem itens de cura. Pontuação pela estratégia, sem impor restrições à campanha principal. |
| 15 | Expedição diária reprodutível | B/M | Estrutura curta com equipe temporária fornecida, mapa/dificuldade reproduzível por calendário e recompensa de uma vez por dia. Sem relação competitiva online até haver servidor. |
| 16 | Recompensas de primeira descoberta | B/P | Vincular selos do dossiê, encontros raros e coleções a receitas, itens utilitários e molduras; premiar variedade e pesquisa, não apenas quantidade. |
| 17 | Acessórios e fabricação | B/G | Itens de uso em batalha que mudam decisões da IA; fabricar consumíveis com materiais encontrados, impondo limites e custos. Adicionar apenas após testes da IA. |
| 18 | Missões de apoio do PC | B/M | Pokémon fora da equipe podem realizar pesquisa, coleta ou cuidado; não ficam inutilizados, mas também não geram moedas gratuitamente de forma infinita. |
| 19 | Campanhas de pesquisa temáticas | B/M | Notícias em rotação com várias tarefas para ampliar conhecimento e chance de encontros; nenhuma garantia automática de obter um raro. A rota especial continua temporária. |
| 20 | Dossiê de lendas expandido | B/G | Uma linha distinta para cada lendário, com pistas, arte exclusiva, clareza de condições e chance de captura; cuidado para não banalizar Mewtwo e o enredo existente. |
| 21 | Habitats e arte por contexto | B/G | Variações originais de arena: horário, chuva, floresta, caverna, confronto de treinador e chefe. Fundo contínuo e coerente, sem limitar legibilidade dos sprites. |
| 22 | Arquivo de memórias e laços | B/M | Galeria de cutscenes desbloqueadas, companheiro de retrato fixo, ficha afetiva de momentos e conquistas, com ornamentos e molduras temáticas raras. |
| 23 | Projetos de expedição | B/G | Contribuir moedas e materiais para melhorias graduais do centro de pesquisa; cada etapa reduz atrito específico sem aumentar demais a força. |
| 24 | Duplas ligadas à campanha | C/G | Desenvolver a modalidade experimental em batalhas especiais; pares sinérgicos, alvo inteligente e interface clara para quatro combatentes. |
| 25 | Progresso offline limitado | C/G | Simular período fechado com regras e limites explícitos, sem acumulação descontrolada, sem captura rara indevida. Mostrar relatório do que ocorreu, sem abrir cenas desnecessárias. |
| 26 | Troca por ofertas e pedidos | C/G | Troca real entre jogadores: duas partes aprovam a mesma transação e o servidor verifica inventário e entrega atomicamente. Antes do servidor, pode existir apenas catálogo de trocas com NPC, claramente identificado. |
| 27 | Cooperação e equipes de pesquisa | C/G | Objetivos cooperativos com prêmios não exclusivos de poder, contribuição assíncrona e limite por participante. Exige autenticação e persistência compartilhada. |
| 28 | Arena assíncrona | C/G | Disputas contra equipes registradas, com estratégia AI e ambiente padronizado. Ranking futuro depende de servidor autoritativo, regras antiabuso e replay. |

## 3. Economia: regras de desenho propostas

O relato de saldo muito elevado e compras baratas importa mais que escolher qualquer número arbitrário. Antes de alterar valores em definitivo, medir o dinheiro **líquido** de uma hora de jornada em capítulos iniciais, intermediários e finais, em 1x e 3x; premiar progressão sem multiplicação descontrolada pela velocidade.

- Definir itens essenciais em função de minutos de renda de uma rota, não de uma porcentagem da carteira do jogador. Quem chegou ao fim não deve ser punido de maneira personalizada.
- Metas iniciais de teste, não preços finais: itens comuns cabem no rendimento de poucos encontros; suprimento melhor vale um conjunto de vitórias; projeto utilitário avançado representa uma meta de várias sessões.
- Recompensas de primeira vitória são maiores que as de repetição. Recompensas de missões e conquista são concedidas uma única vez e validadas ao importar o progresso.
- Valer a pena gastar: facilitar criação, pesquisa e coleção com dinheiro; sem bônus exponenciais de renda. Master Ball permanece exclusiva de marcos raros, não uma compra cotidiana.
- Não apagar ou reduzir retroativamente o dinheiro do jogador. Não criar custos surpresa para cura necessária. Exibir preço por unidade, total de compra, estoque e saldo restante; opções fáceis de compra em lote.
- Usar métricas: entrada e saída por fonte, frequência de cura/poção, ganho líquido por rota, percentual de contas que conseguem comprar uma cesta essencial, tempo mediano até cada recompensa desejada.
- Testes: carteira zerada, saldo alto, compras simultâneas, quantidade zero/negativa, atualização de versão, repetição de missões, importação de progresso, compra insuficiente e limites superiores.

## 4. Creche: proposta de experiência visual

Quero que seja um lugar acolhedor no mundo de Laços, não apenas um formulário. Conceito de arte original: interior botânico do Vale, janelas iluminadas, plantas medicinais e incubadoras de vidro e cobre. Em vez de muitos textos concorrentes, três áreas:

1. **Escolha dos pais:** dois retratos grandes, sinais de compatibilidade, IV lado a lado, botão "Sugerir casal". Aviso se um Pokémon estiver em combate ou protegido.
2. **Objetivo e incubação:** escolher busca de IV, criação diversificada ou chance especial; prever espécie e atributos apenas com honestidade probabilística; mostrar custo e tempo. Fila acessível, não obrigatória, de ovos.
3. **Eclosão e genealogia:** ovo no centro, luz e pequenas partículas, chácaras/folhagens em segundo plano, destaque para os atributos herdados e opção de comparar o filhote com os pais; gratificação visual respeitando movimento reduzido.

O jogo deve continuar a campanha em segundo plano. Não bloquear a tela do usuário quando um ovo nasce; oferecer um aviso discreto e abrir celebração quando escolher. Preservar ambos os pais e impedir duplicação do filhote ao clicar duas vezes. Exibir probabilidades reais: chance shiny baixa e não garantida; condições explícitas de herança; espécies não elegíveis continuam não elegíveis. Não vender a promessa de um IV perfeito. A lógica de reprodução pode usar grupos de ovos e dados estruturados do [PokéAPI](https://pokeapi.co/v2), mas especificar as regras de Laços em sua própria documentação e não misturar indiscriminadamente regras de gerações diferentes.

## 5. Detalhes de combate e implementação

- A IA escolhe ação por valor esperado: chance de acertar × dano esperado × vantagem de tipo, ponderando sobrevivência, efeitos úteis, risco de perder o alvo que se pretende capturar, uso de poção e custos de troca. Não escolher automaticamente o golpe de maior poder bruto.
- Auditar STAB (vantagem por tipo próprio), imunidades, multiplicação de tipos, atributos físicos/especiais, status, crítico, velocidade, prioridade, requisitos e alterações de atributos. Usar uma geração como referência de regras; manter regras próprias do jogo automático, inclusive ausência de PP da versão atual. Documentar divergências.
- Evitar decisões circulares: troca tem custo/benefício, não pode ir e voltar indefinidamente; evento de notícia só inicia um desvio e o retorno precisa ser idempotente. A cura decorrente do combate não muda a tela de PC, mercado ou creche.
- Recompensa, captura, nascimento de ovo e desvio de rota devem ser transações que toleram clique duplo, atualização e reabertura do jogo sem duplicar a entrega.
- Testes regressivos da base: abrir todas as abas, editar equipe e golpes, capturar, evoluir, cura e retorno, shiny detour, missões, treinamento, exportar/importar, recarregar e confirmar continuidade. Simular jogos prolongados em velocidades diferentes. Conferir 1080p e telas estreitas.
- Não depender de API externa durante o combate. Se dados adicionais forem utilizados, empacotar dados factuais verificados e versionados, com atribuição pertinente e validação de consistência. Não usar código ou mídia alheia sem revisar permissões.

## 6. Minha sequência recomendada

1. **Estabilidade, economia e creche:** melhorar o que o jogador usa repetidamente; medir antes e depois; testar regressões e preservar saves.
2. **Profundidade de decisão:** comparação de Pokémon, explicação da IA, equipamentos e domínio local.
3. **Conteúdo de longa duração:** rematches, contratos especiais, desafios com modificadores, novas recompensas de coleção e arte.
4. **Expansão do mundo:** duplas completas, pós-história, novas arenas, projetos de expedição.
5. **Conectividade real:** somente depois de o solo estar estável, desenhar comércio, cooperação e ranking com servidor e proteção contra duplicação.

A identidade do jogo deve continuar sendo *Laços*: jornada automática, história sobre amizade e confiança, arte própria de fantasia/aventura cinematográfica, recursos que valorizem a coleção e a relação com cada Pokémon. Uma novidade só entra quando melhorar essa experiência, não quando apenas adiciona outra aba.

## 7. O que já entrou na Alpha 1.0.3 — Recanto e Honra

- **Economia (#1 e #2):** faixas de preço por insígnias e Liga, sem levar em conta o saldo individual; extrato local de até 120 movimentos líquidos após a instalação, metas de reserva para reposição automática. Três molduras premium por ₱35.000, ₱150.000 e ₱500.000, puramente cosméticas. A Master Ball continua exclusiva de conquistas especiais.
- **Creche (#4, #5 e parte do #6):** ilustração original, roteiro em quatro etapas, sugestões de pares compatíveis por objetivo, segurança de residentes protegidos, estimativa e tempo de incubação, genealogia, aviso de nascimento e acesso direto à ficha. O objetivo orienta o casal; não garante um IV específico. Três atributos diferentes são herdados; os demais são sorteados. Shiny: 1/512 normalmente, 1/256 com um dos pais Shiny, 1/128 com ambos.
- **Observatório Tático (#8):** acompanha as últimas 16 ações reais, com dano, resultado, precisão, fatores de tipo, itens e decisão da IA. Não altera a lógica de combate.
- **Circuito de Revanches (#12):** oito líderes, liberados por insígnia, equipes de 3–4 adversários com nível adaptativo, selos de honra por primeira vitória e moldura Coroa dos Oito por completar o circuito. Não gera XP, dinheiro nem captura em repetição; não altera a etapa da campanha.
- **Validação (#9):** 37 suítes de regressão simuladas, mais testes com uma cópia do progresso fornecido. A instalação em navegador real ainda deve ser conferida.

### Primeira calibração dos preços (valores em moedas do jogo)

| Momento | Poké Bola | Great Ball | Ultra Ball | Poção |
| --- | ---: | ---: | ---: | ---: |
| Início | 100 | 240 | 480 | 120 |
| 7–8 insígnias, antes da Liga | 500 | 1.200 | 2.400 | 600 |
| Após a Liga | 600 | 1.440 | 2.880 | 720 |

As pedras e equipamentos avançados também têm escala própria. O saldo e estoque existentes não são reduzidos. Em uma simulação de dez derrotas de adversários, sem eventos nem cronômetros, os ganhos de combate ficaram entre ₱1.370 no nível 5 e ₱9.000 no nível 95 pós-Liga; o saldo líquido depende bastante de quantas bolas e poções a IA consome. Essa simulação não é uma medida de renda por hora. A próxima calibração deve usar extrato e dossiê de partidas reais em 1x/3x (especialmente no fim da campanha), para garantir que os jogadores iniciantes tenham cobertura e que os ricos tenham objetivos úteis, sem tornar a captura inviável.

### Próximos passos, em ordem de valor

1. Projetos do Vale: laboratório, estufa, incubadoras e oficina de expedição, com benefícios úteis e limites.
2. Metas específicas de coleção e linhagem; EV treinável, especialização e missões para Pokémon de reserva.
3. Expedições temáticas com regras rotativas e recompensas próprias, incluindo duplas integradas à campanha real.
4. Fabricação e coleta de suprimentos; mais molduras secretas, cenários e recompensas de domínio.
5. Trade entre jogadores, amigos e cooperação somente após desenhar um servidor com inventário autoritativo e trocas atômicas.

Fonte complementar: o [site oficial Pokémon Brilliant Diamond e Shining Pearl](https://diamondpearl.pokemon.com/en-us/features/) apresenta desafios da Torre e revanches de líderes em formatos avançados; inspiração conceitual, não reprodução de conteúdo.

## 8. Atualização de implementação — Alpha 1.0.4
A proposta de grandes investimentos (#3) entrou como três projetos permanentes
de nove etapas no total, com restrições progressivas e sem consumo compulsório:
Laboratório dos Laços (treino IV), Estufa do Recanto (criação) e Oficina de
Expedições (suprimentos). Foram integrados descontos e durações reais, não apenas
telas; total de 923 mil moedas. A oficina de fabricação e novos materiais ainda
são projetos futuros. O cenário de retrato Campus dos Patronos premia a conclusão.
