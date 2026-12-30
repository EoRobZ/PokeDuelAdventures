# Pokémon Laços — Plano diretor de evolução
## Região: Vale dos Ecos • Temporada 01: O Chamado do Silêncio
**Ponto de partida:** Gameplay Híbrido 0.91.0, a última entrega anterior a este ciclo.
**Direção:** aventura de RPG automática com estratégia, coleção, escolhas significativas e arte de fantasia ilustrada. Um jogo próprio, não uma cópia visual do Poke'Catch.
**Formato de trabalho:** marcos pequenos, cumulativos e validados entre si; um ZIP integrado para atualizar por cima do projeto, preservando os dados do jogador. Nenhum recurso futuro é apresentado como implementado antes dos testes.

## Princípios inegociáveis
1. A aventura e o combate são automáticos, inclusive enquanto o jogador visita menus. Sem PP e sem botão geral de pausa; só intervalos seguros, captura protegida, recuperação ou cenas breves.
2. A interface deve parecer um jogo, não um painel administrativo. Arte pintada de alta qualidade, profundidade, hierarquia, ornamentos significativos, ícones próprios, animações com intenção e leitura clara.
3. Pokémon existentes, IVs, EVs, apelidos, itens, conquistas, etapas, moedas, preferências e save jamais devem ser descartados em uma atualização.
4. O jogador controla objetivos, formação, regras de captura, gastos, treinamento e personalização; a IA executa as decisões rotineiras.
5. Cosméticos não alteram atributos de combate. Nada de monetização compulsória, compra de vantagem ou loja de itens ficticiamente online.
6. O ritmo de progressão deve recompensar coleção, estratégia e exploração de rotas, não obrigar clicar continuamente.
7. Não reduzir qualidade de imagem para economizar tamanho do ZIP. Separar os assets e manter formatos editáveis. Aproveitar a biblioteca local de sprites já fornecida.
8. Entregar dados de espécies e golpes com base verificável, distinguir comportamento oficial de adaptações de Laços; quando uma regra for customizada, explicá-la na interface.

## Fase A — Estabilidade e fluidez (prioridade máxima)
- [ ] Testar todas as abas em uma sessão longa de combate (Aventura, Progresso, Perfil, Equipe/PC, Pokédex, Poderes/TMs, Mochila, Treino, Creche, Missões, Configurações).
- [ ] Filtrar e ordenar equipe/PC por espécie, nível, IV, CP, Shiny, duplicados, favorito, HP, tipo e elegibilidade conforme suporte; manter seleção e rolagem úteis.
- [ ] Melhorar comparação de repetidos e destacar melhor potencial sem excluir automaticamente.
- [ ] Corrigir equipagem de golpes aprendidos; aceitar clique no slot e arrastar/soltar; trocar com segurança sem perder o golpe original ou aceitar golpe incompatível.
- [ ] Exibir claramente por que um botão fica bloqueado (em combate, em treino, em creche, TM ausente, slot inválido) e como proceder; se possível enfileirar para intervalo seguro.
- [ ] Treino de IV com seleção clara, tempo/preço, requisitos, progresso, conclusão e preservação do Pokémon.
- [ ] Resgatar tudo nas missões prontas, total e resumo de recompensas, sem pagamento dobrado.
- [ ] Revisar guarda de timers, eventos, modais, carregamento, atualização, captura protegida e restauração após fechar a página.
- [ ] Evitar troca de aba automática em cura, conquista, notícia, evolução ou progresso de missão; dar feedback sem bloquear.
- [ ] Revisar atalhos, teclado, foco, contraste, redução de movimento, controles de áudio e uso em 1080p e tela menor.

## Fase B — Identidade visual e descoberta
- [ ] Mapa da expedição: cada categoria (selvagem, treinador, chefe, raro, lendário, moedas, suprimentos, descanso, baú, surpresa, tesouro e destino) com fundo/acento distintivo e ícone; manter a arte da rota, marcar etapa atual e concluída sem depender apenas de cores.
- [ ] Ícone oficial do projeto no navegador, atalho e cabeçalho; emblema Laços com leitura em tamanho pequeno.
- [ ] Cartão do treinador: retrato de personagem ilustrado, companheiro fixo, posicionamento, molduras ornamentadas e cenários, incluindo raros e secretos.
- [ ] Loja de Estilo separada do mercado: catálogo, prévia, filtros, requisitos, compra com moedas de jogo, propriedade e equipagem persistentes; molduras recompensadas por feitos raros.
- [ ] Mais telas ilustradas, rotas com silhuetas e atmosferas distintas, melhor composição dos líderes, NPCs, Rocket, Centro, treino e creche. Preservar os cenários pintados e a câmera de cura aprovada.
- [ ] Galeria de arte e conquistas com estado de descoberta, progressão e legendas; proteger spoilers da história.
- [ ] Feitos: comemoração visual breve, emblemas únicos, efeitos e disponibilidade; nada de pop-ups repetitivos no carregamento de saves antigos.
- [ ] Evolução, captura, derrota, reencontros e batalhas de chefe com iluminação e movimentos distintos; efeito deve ajudar a entender o evento real.
- [ ] Revisar proporção dos sprites, sombra, altura de voo, enquadramento, clima e legibilidade das barras em todas as arenas.
- [ ] Melhorar tela inicial e onboarding: explicar o mínimo necessário com identidade e ação, não tutorial longo.

## Fase C — Profundidade estratégica e economia
- [ ] IA de cura: poção/status/reviver conforme disponibilidade e regras, PV, risco, imunidade, turno, reserva de itens e custo; mostrar motivo e consumo.
- [ ] Treinadores adversários com equipe persistente e inventário limitado conforme dificuldade/tema; não permitir cura infinita ou uso de item pelo selvagem.
- [ ] Perfis táticos configuráveis: agressivo, equilibrado, conservação e exploração; decisão de golpe/switch baseada em tipo, dano, status e sobrevivência.
- [ ] Análise de confronto compreensível: dano provável, vantagem, risco, uso de item e estratégia; não prometer vitória.
- [ ] Batalhas duplas: protótipo isolado com dois ativos por lado, quatro participantes e velocidade/prioridade, foco de alvo, golpe em área, efeitos aliados e substituições; somente integrar aos nós especiais após testes completos.
- [ ] Treinadores e líderes com roster temático, retratos, estratégias distintas e dificuldade gradual; rematches opcionais.
- [ ] Drops e recompensas de acordo com risco e região; itens raros só em marcos justos, Master Ball extremamente limitada.
- [ ] Ajustar progressão de experiência, CP, IV/EV e itens em simulações com equipes diferentes; evitar estagnação impossível e inflação de moedas.
- [ ] Introduzir objetivos voluntários e desafios semanais locais sem depender de conexão: vitórias, tipo específico, rota, clima, coleção, evoluções e recuperação.
- [ ] Explicar parâmetros de captura; evitar fuga frustrante infinita; respeitar filtros, Master Ball, prioridades e estoque.
- [ ] Telemetria local opcional (sem dados pessoais): contador de derrotas, causas, turnos, itens, progresso por etapa; útil para balancear campanhas.

## Fase D — Coleção, treino e creche
- [ ] Creche genética: compatibilidade, seleção de pais, herança parcial dos seis IVs, restantes variáveis; raridade Shiny explícita e baixa.
- [ ] Possibilidade de selecionar automaticamente pais elegíveis conforme objetivo (IV, espécie/linhagem); nunca transferir titular, favorito protegido ou Pokémon em treino sem escolha.
- [ ] Cuidados/alimentação automáticos opcionais, com limite de recursos, custos claros e botão de desativar.
- [ ] Ovos com progresso, tempo, possíveis resultados, origem e visual especial na eclosão.
- [ ] Catálogo de TMs: separar referências de golpes jogáveis, indicar compatibilidade e como desbloquear. Missões especiais para alguns TMs; sem equipar referência não implementada.
- [ ] Conquistas de coleção: espécies, por tipo, região, evoluções, Shiny, IVs, recordes, lendas, primeiro uso de Master Ball, sequências e desafios secretos.
- [ ] Álbum, ordenações, favoritos, rótulos personalizados e registro de proveniência (captura, ovo, missão e futuramente troca).
- [ ] Investigações de avistamento e lendários: notícia da Pokédex, cenas de descoberta, retorno à campanha, raridade justa e eventos que mudam oportunidades, não garantias.
- [ ] Desafios de coleção por região e recompensas cosméticas em vez de inflar estatísticas.

## Fase E — Temporada 1, campanha cinematográfica
### Ato 1: A transmissão interrompida
Final mundial televisionada. Dois Pokémon abandonam o combate sem explicação; transmissão cai. Carvalho convoca o iniciante pelo nome para investigar. Escolha do primeiro companheiro; um diário registra o primeiro laço.
### Ato 2: A Separação
Terminada a primeira insígnia, companheiro por volta do nível 20, um confronto significativo: hesita, não responde e se afasta. O treinador se pergunta se falhou e promete reencontrá-lo. Preservar exatamente sua identidade, IVs, evolução, apelido e histórico. Não retirar o único Pokémon sem continuidade segura. Saves avançados nunca perdem um Pokémon retroativamente.
### Ato 3: Pistas e suspeitas
Relatos, treinadores rivais, vestígios, operações da Rocket reais, laboratórios e desvios. Entre ginásios, cenas breves, pistas e missões integradas. Não revelar Mewtwo antes da hora.
### Ato 4: A falsa resposta
Confronto com Giovanni: a Rocket capturou e roubou Pokémon, mas não é responsável pelo chamado em massa. Revelação coerente com sinais das rotas e diálogos anteriores.
### Ato 5: O chamado e o retorno
Expedição final inédita, narrativa emocional e obstáculos crescentes. Mewtwo quer provar que Pokémon e humanos não possuem laço genuíno. Ordena ao companheiro que ataque seu treinador; ele hesita, quebra o controle e escolhe retornar. Batalha em fases contra os Pokémon reunidos, depois Mewtwo. Vitória conclui a temporada e não encerra a diversão.
### Design de implementação
- Motor de cenas e diálogos com estado versionado, avanço mínimo, replay pelo Caderno dos Ecos, opção de reduzir/rever cenas.
- Gatilhos explícitos, separados dos timers de combate, persistentes após recarregar, sem duplicar prêmios.
- Checkpoints e continuação; cenas antigas acessíveis ao jogador veterano, sem retroagir separação.
- Imagens originais e específicas, expressões, enquadramento, transições, partículas, som ambiente e música original (nenhum trecho reconhecível de obras existentes).
- Implementar atos por marcos, com testes reais de progressão. Não anunciar a luta final como jogável se houver apenas cena ou storyboard.

## Fase F — Endgame e novas temporadas
- [ ] Expedições de alto nível e regiões distintas, cadeias de rematches, Liga com condições especiais.
- [ ] Torre ou arena de desafios: encontros consecutivos, seleção de dificuldade, recorde e recompensas cosméticas.
- [ ] Investigações pós-temporada sobre lendários/eventos e grupos de expedição.
- [ ] Coleção de insígnias, troféus, títulos, retratos e molduras exclusivas por desempenho.
- [ ] Missões narrativas de personagens secundários; temporada seguinte construída sem apagar a primeira.
- [ ] Eventos sazonais locais determinísticos com recuperação de save e recompensas limitadas.
- [ ] Modos opcionais: torneio de IA, campanha de desafios por tipo, treino tático isolado e simulação de equipes.

## Fase G — Multiplayer e cidade (frente independente, não fingir que existe)
- [ ] Definir identidade de conta e IDs persistentes, servidor autoritativo, modelo de armazenamento, autenticação e políticas de privacidade.
- [ ] Planejar migração de save local sem duplicar Pokémon; regras de confiança e auditoria.
- [ ] Trade entre amigos: convite, oferta de ambos, prévia exata do Pokémon/IVs/nível/apelido/itens, confirmação dupla, bloqueio dos itens enquanto oferta pendente, transferência atômica uma única vez, cancelamento/reconexão e trilha de auditoria.
- [ ] Evitar fraude, duplicação de Pokémon, conflitos, manipulação de save e exposição de dados. Teste concorrente e rollback de transações.
- [ ] Perfil público configurável, amigos, pedidos e privacidade. Não publicar dados reais em perfis por padrão.
- [ ] PvP assíncrono com simulação do servidor, depois batalhas duplas/cooperativas conforme infraestrutura.
- [ ] Futuro World Creator: cidades caminham/convivem em outra etapa do projeto; mapas, colisão, ponto de ação e personagens independentes do loop atual.
- [ ] Se houver distribuição pública, revisar permissões e licenças das marcas, personagens, sprites, efeitos e demais assets. Não pressupor direito de publicar conteúdo de terceiros.

## Critérios de aceite por entrega
- Todos os scripts carregam na ordem real do index.html; nenhuma dependência ausente; todos os assets do pacote estão corretos.
- Teste de regressão da campanha completa (8 ginásios, 5 Liga), incluindo troca de abas durante batalha, captura, cura, jornada, detour e recarga.
- Teste de save anterior e novo; exportação/importação sem perda, dados adicionais normalizados e identificadores preservados; nenhuma recompensa ou compra duplicada.
- Para cada funcionalidade: teste do caminho de sucesso, bloqueio legítimo, falta de recurso, cancelamento, recarga e interação simultânea com o combate.
- Interface: ambas as paletas, 1080p, viewport menor, texto legível, foco, sem sobreposição e sem mudança involuntária de aba.
- Não confundir teste simulando DOM/timers com validação no navegador real. Revisar visualmente no ambiente disponível; informar exatamente o que ainda depende da instalação e dos sprites locais.
- ZIP único cumulativo, changelog claro, compatibilidade definida e instalação direta na pasta do jogo com backup prévio.

## Sequência prática
1. Corrigir o que Robson relatou enquanto testa a 0.91.
2. Integrar melhorias independentes de UI, treinos, creche, conquistas e IA após testes individuais.
3. Construir a loja de estilo, ornamentos e narrativa por marcos seguros.
4. Validar e consolidar tudo que estiver efetivamente pronto em ZIP completo cumulativo.
5. Adicionar batalhas duplas, final interativo da temporada e multiplayer em ciclos dedicados, depois de arquitetura e testes que protejam a campanha existente.

## Marco entregue: 0.98.0
Este marco realiza sete frentes do plano, sem apresentar os projetos futuros como concluídos:
- **0.92 — Navegação e organização:** mapa com 12 categorias visualmente distintas, ícone/favicon, ordenação e filtros da coleção, troca de golpes por clique/arraste e fila segura.
- **0.93 — Treino e genética:** aperfeiçoamento de IV com conclusão automática opcional, recibos; creche com sugestão de par protegido, cuidados opcionais, linhagem e herança real de três atributos; três IVs restantes são sorteados; chance de Shiny varia de 1/512 a 1/128 conforme os pais.
- **0.94 — Conquistas e missões:** 105 conquistas e 96 missões permanentes, emblemas individualizados, avisos não bloqueantes e resgate de recompensas em lote, sem pagamentos duplicados.
- **0.95 — Inteligência e itens:** poção/remédio consomem um turno e o estoque real; oponentes treinadores têm recursos finitos. Ajustes de política e regras de consumo em Configurações.
- **0.96 — Ateliê do Vale:** loja separada, dez molduras elaboradas, dois retratos e quatro cenários, compras únicas com moedas do jogo, peças de conquista e segredo.
- **0.97 — O Chamado do Silêncio:** onze cenas/episódios, transmissão ilustrada, Carvalho, suspeita e reviravolta, campanha cinematográfica opcional; para novo jogo optante, separação e retorno seguros; para save antigo, diário sem retirada de Pokémon. Confronto final real e automático contra Mewtwo após a Liga.
- **0.98 — Arena de Duplas (experimental):** duas equipes de dois, seleção de parceiros, prioridade, velocidade, cálculo de dano, status e alguns golpes em área na Central de Treinamento. É um simulador jogável sem alteração no save ou na campanha; a versão em etapas oficiais será uma evolução posterior.

**Ainda futuras:** integração das duplas às expedições competitivas, confronto narrativo em múltiplas fases antes de Mewtwo, novos mapas, mais personalização, eventos, torneios, trade/MultiPlayer online com servidor autoritativo. A loja local já funciona; o trade não foi simulado nem anunciado como disponível.


## Marco 0.99.0 — Santuário dos Laços
- Auditoria cumulativa: manutenção das suítes de campanha, captura, cura, navegação, IV, estilos, missão, duplas, história e saves anteriores.
- Proteção do save: checkpoints válidos, último turno completo, cópia anterior a importação/reinício, recuperação automática de checkpoint quando a leitura primária falhar, preservação dos bytes do arquivo inválido. Nenhum serviço remoto; exportação manual JSON continua recomendada.
- O Ato 5 tem agora quatro confrontos consecutivos reais em arena ilustrada própria, com os PV, status e estoque do mesmo combate. Ausência de cura automática entre fases, sem captura, uma vitória e recompensa ao final. Em save que já estava enfrentando a batalha de fase única 0.98, a fase única é preservada para não alterar uma tentativa em andamento.
- Cena do reencontro ampliada com a escolha do companheiro diante de Mewtwo. Relíquia visual exclusiva da temporada desbloqueada pelo encerramento real, sem benefício de combate.
- Dossiê da jornada: até 180 encontros resolvidos desde a atualização, separado por resultado e região. Não inventa histórico anterior, não coleta dados externos, não altera simulação. Exportação de relatório e pistas de balanceamento.
- Próximos marcos: validar 0.99 na instalação do jogador; integrar duplas a etapas especiais com economia própria, desafios pós-temporada, missões semanais e mais cenários. Multiplayer/trade exige infraestrutura própria e segue separado.


## Marco Alpha 1.0.0 — Torre dos Ecos
- Conteúdo pós-Liga: Torre com Trilha de Bronze, Juramento de Prata e Ascensão do Vale. Cinco adversários consecutivos por grau, cada grau desbloqueado pela conclusão do anterior. Arena pintada original, fases e painel de guardiões adaptados; histórico de tentativas, recorde e conclusões. São batalhas reais da mesma engine, com PV/status/suprimentos reais, sem captura, XP, alteração nos nós da campanha ou vitória normal. A primeira conclusão de cada grau concede prêmio único; repetir apenas melhora recordes. Tempo limite de 120 turnos por fase evita confrontos intermináveis. Derrota mantém campanha e inicia recuperação se necessário.
- Contratos semanais da Guilda: quatro metas, selecionadas entre oito tipos, com escala baseada na quantidade de insígnias ao início do período. Rotação às segundas no horário local, pelo relógio do dispositivo, não pelo offset do jogo. Resgate individual ou Resgatar tudo; bônus de conclusão; até quatro períodos anteriores registrados ficam acessíveis para recompensas já conquistadas. Sem contagem retroativa ou servidor externo.
- Dois cosméticos da Torre: cenário de retrato pelo bronze e moldura ornamental pelo ouro, sem bônus. Ateliê de Estilo tem agora 19 peças adicionais desde 0.96.
- Próximos marcos: validar em navegador com sprites locais; integrar duplas à campanha, repescagem de líderes e novos relatos de temporada. Trade, contas e multiplayer real continuam dependendo da infraestrutura autoritativa separada. O número 1.0.0 indica marco da evolução Alpha, não lançamento final.

## Hotfix Alpha 1.0.1 — integridade das atividades
Foram reproduzidas as telas de proteção de Missões e Treinamento com o módulo progression37 omitido e o save informado. O pacote agora é uma distribuição integral do código, estilos e assets disponíveis, em vez de uma união baseada só nos patches recentes. Na edição de teste, a coleção e campanha do save fornecido abriram intactas, ambas as abas funcionaram e os fluxos reais de treinamento e resgate foram exercitados sobre uma cópia. Verificar **a pasta extraída do ZIP**, não apenas o workspace de origem, passa a ser requisito obrigatório em toda entrega.


## Alpha 1.0.2 — Arquivo do Vale
- Correção do avistamento Shiny: foi reproduzida a alternância entre o cenário do percurso guardado (por exemplo, ginásio/fortaleza) e a rota de investigação entre batalhas. Arena e região ficam estáveis durante a busca, inclusive ao navegar, recarregar e após um encontro. Entrada da investigação aguarda o fechamento completo do combate anterior para não fotografar um checkpoint transitório. Campanha, raridade, probabilidade, regras de captura e opção de retorno não foram alteradas.
- Pesquisa de Campo da Pokédex: 151 espécies com registro de 8 pontos possíveis, concluídas com 6, sem obrigar todos os objetivos (especialmente em raros). Registro, avistamentos, encontros, amostras, turnos, genética e ambiente. Evidência antiga vem dos registros realmente existentes, sem inventar clima ou turnos. Seis marcos com prêmios únicos, busca, filtros, paginação e ficha. Cenário ilustrado exclusivo do Arquivo do Naturalista por marco de 60.
- Sinergia da equipe: cobertura dos golpes equipados contra 18 tipos puros, quantidade de companheiros frágeis/resistentes/imunes e candidatos livres do PC. É um relatório de tipos, não um cálculo garantido de vitória, e não modifica formação.
- Referências de pesquisa (inspiração conceitual, implementação e arte próprias): o site oficial de [Pokémon Legends: Arceus](https://legends.arceus.pokemon.com/en-us/gameplay/) descreve pesquisas que aprofundam entradas da Pokédex além da primeira captura; a [documentação PokéAPI](https://pokeapi.co/v2) organiza dados de espécies, evolução e afinidades. A referência oficial [Battle Tower](https://diamondpearl.pokemon.com/en-us/features/) oferece desafios de endurance e formatos individuais/duplas, direção futura da Torre do Laços.
- Para próximos ciclos: revanches adaptativas opcionais de líderes, duplas em desafios reais, mais acontecimentos ilustrados da jornada, revisão de economia e IA com dados de campo. Prioridade máxima: não regredir atividades, save, captura ou expedições paralelas; sempre validar o ZIP extraído, com todos os scripts e estilos presentes.

## Alpha 1.0.3 — Recanto e Honra
- Mercado com seis tarifas de progressão, preservando preço inicial, saldo e inventário; escala própria de pedras/equipamentos, preços unificados para compra e reposição. Extrato líquido local de até 120 movimentos, exportável, e metas opcionais de reserva; três molduras premium sem bônus de combate (35 mil/150 mil/500 mil).
- Creche original ilustrada, fluxo de quatro etapas, escolha de pares por objetivo, compatibilidade, proteção de residentes, linhagem e celebração não bloqueante de nascimento. Mantidas as regras genéticas e a campanha automática.
- Circuito de Revanches de oito líderes, opcional, patamar adaptado ao time, batalhas reais, selos únicos e moldura Coroa dos Oito; recordes sem recompensas infinitas.
- Observatório Tático com as 16 últimas decisões reais, previsão e dano realizado, precisão, tipos e consumo de itens, sem interferência na engine.
- Guia com 28 propostas derivadas de referências verificadas. Próximas prioridades: projetos utilitários permanentes, missões de reserva e linhagens, expedições e duplas na campanha, coleta e fabricação. Trade e multiplayer permanecem futuros, dependentes de servidor.

## Alpha 1.0.4 — Patronos do Vale
- Nova área visual de investimentos: três projetos e nove melhorias permanentes com desbloqueio por insígnias, confirmação, valor único, saldo projetado, aviso de reserva e recibo. Total 923 mil moedas, nenhuma redução automática da carteira.
- Laboratório: custo e tempo de novos aperfeiçoamentos de IV reduzidos em até 25% e 30%, respectivamente. Cada sessão persiste o nível contratado; uma melhoria posterior não invalida a sessão já paga.
- Estufa: reprodução e incubação futuras até 30% mais rápidas; ovos e ciclos já registrados preservam seu prazo, genética e probabilidade.
- Oficina: até 15% de desconto na tarifa vigente de Pokébolas e medicamentos, integrado ao mesmo preço de mercado e reposição. Não afeta evolução, equipamentos, Master Ball, XP, dano ou renda.
- Recompensa exclusivamente visual Campus dos Patronos (nove etapas). Ilustração original não pixel art, brasão, cards responsivos e atalhos nas atividades. 
- Próximos marcos: expedições temáticas, duplas integradas à campanha, missões de reserva, oficina de fabricação com materiais. Trade real permanece separado até desenho de servidor autoritativo.

## Alpha 1.0.5 — Travessia da Liga
- Corrigido o desgaste acumulado observado no Bruno: derrota em etapa comum preserva nós concluídos e repete apenas a etapa; ajuste de dificuldade moderado em reintentos; recuperação planejada nos postos e após duelo de treinador, sem cura gratuita entre os membros de um mesmo duelo. O líder da Liga, se vencer, faz o jogador retornar ao quarto final, sem apagar membros anteriores conquistados.
- Resultado de QA: save anterior com equipe nível 100 reproduzia o problema em 1.0.4; em 1.0.5, a mesma formação atravessou Bruno em três sementes e concluiu o restante da Liga nas três. Os resultados são simulações controladas, não garantia de vitória ou tempo real.
- Medicamentos proporcionais, novos ícones, IA de uso e reposição finita com reserva, tarifa e desconto de Projetos; Cura Total remove status.
- Curva de XP não linear, diferença de nível ponderada, cap da Liga 95–99 e 100 somente após Campeão para novas progressões. Saves mantêm níveis e percentual parcial de experiência.
- Guias: quatorze artigos internos com busca, explicações e links. Laboratório: projeção de nível e IV, CP e seis atributos, sem mutação; atalhos científicos.
- Pesquisa adicional PokeCatch: guias comunitários documentam capítulos com limites graduais (o print do Robson mostra o terceiro capítulo no Nv.30) e rotas opcionais com pré-requisitos. Fonte direta https://pokecatch-online.app/ abriu sem texto legível; guias de referência https://pokecatchonline.com/guide/ e https://eeeeeeeedison.github.io/pokecatch-online-guide/en/guide/progression-teams . Não verificamos uma fórmula exata de XP. Laços deve adotar a lógica geral de capítulos, não copiar números ou arte.
- Próximos ciclos: calibrar o ritmo completo da temporada com novas etapas e requisitos que gerem escolhas reais; expedições opcionais Safari, caverna, central elétrica, arquipélago, espécies/habitats exclusivos, missões e materiais; replay idempotente com prêmios bem definidos; sem tornar exploração caminhável um requisito agora.
- Direção de arte da história: revisar orientação dos Pokémon (exemplo Blastoise e Charizard de costas um para o outro), ilustrar Professor Carvalho de forma consistente, ampliar retratos de personagens e fundos, animações e transições cinematográficas suaves, mantendo identidade não pixel art. Não alterar indiscriminadamente cutscenes aprovadas; validar cada fase e preservar companheiro/estado narrativo.

## Alpha 1.0.6 — Horizontes do Vale
- Quatro destinos ilustrados próprios, com condições de desbloqueio e diário de observações/capturas, visitas finitas (10, 12, 14 e 16 encontros), combate e captura reais e retorno ao checkpoint guardado. Os depósitos de XP/itens/moedas são reais; recompensas especiais únicas, sem regenerar campanha ou duplicar parcelas. O Safari, cavernas, usina e arquipélago são atividades paralelas não obrigatórias.
- Integração de pesquisa, Pokédex e guias (15): habitats indicados por espécie, requisitos desbloqueáveis, registros verificados. Não atribuir exclusividade absoluta às espécies que também podem vir de evoluções, creche ou eventos.
- Quatro cenários de retrato exclusivos de levantamento e moldura Cartógrafo dos Ecos por cumprir oito metas. Cosméticos sem efeito de combate.
- Novos percursos principais: 48, 56, 64, 70, 76, 82, 88, 94 etapas nos ginásios; 72, 78, 84, 90, 96 na Liga. Trechos visuais de exploração/preparação/ascensão/desafio, descanso regular, encontros variados. EXP comum dos novos ginásios moderada, checkpoint no trecho final quando o líder vence; percurso já em andamento permanece com tamanho e regras históricas. Não impor espera obrigatória nem rebaixar Pokémon do usuário.
- Três simulações com seis Pokémon Lv5 em condições artificiais de estoque abundante e velocidade 3x até a terceira insígnia: média de callbacks 765 → 1141 (+49%), turnos 294 → 452 (+54%), minutos de relógio simulado 2,68 → 3,26 (+22%). Não representa tempo real, não promete dois dias; serve de comparação controlada, sem falhas de runtime.
- Revisão da narrativa: sprites Charizard/Blastoise com orientação correta e fuga inversa, Carvalho usa a apresentação existente do projeto, enquadrada em contato/retrato; Lia/Caio mantidos, Mewtwo usa sprite existente; Giovanni tenta a arte local com fallback. Corrigido o uso indevido da TV na separação. Transições, rolagem, estados e comportamento acessível. Novos retratos isolados daqueles personagens não puderam ser gerados nesta rodada.
- Próximos marcos possíveis: testar ritmo em partidas reais, aprofundar relato e recompensas específicas de cada habitat, melhorar ainda mais retratos/cenas dos antagonistas, duplas integradas e materiais para oficina, depois multiplayer real.

## Alpha 1.0.7 — Primeiro Laço
- Início acessível para os quatro iniciais, suporte de campo crescente em
  dificuldade, não há captura obrigatória, sem alteração de líderes.
- Curva intermediária calibrada por trecho; XP de rota moderada pós-Brock;
  painel contextual de preparação por cobertura/nível e PC.
- Próximo refinamento: medir duração real por insígnia, comparar
  composições fortes/fracas em partidas completas e evoluir a progressão
  sem criar espera artificial ou punir o jogador por escolher um inicial.

### Diagnóstico adicional da duração
Quatro jornadas novas, uma por inicial, no ritmo 3×, chegaram à oitava
insígnia com 322–342 vitórias e 7–31 derrotas, em 623–898 segundos de
atrasos programados acumulados em simulação. Tempo virtual não equivale
a jogo real, mas confirma que o agendador atual avança muito rápido.
Precisamos separar a velocidade visual dos combates do ritmo de travessia,
mantendo ações automáticas e atividades paralelas, sem repetir derrotas
artificialmente. Proposta: exploração automática entre encontros planejados
com durações crescentes, progresso visível e retomada persistente, em
novas jornadas (sem alterar as já iniciadas), calibrada para 24–48 horas
até a Liga; testar a experiência real e ajustar com jogadores.

## Alpha 1.0.9 — Ritmo da Jornada
- Bug de boot limpo: padrão de captura corrigido no game.js (sem alterar
  preferências de saves). Cartão contextual para ativação explícita.
- Combates no 1× com leitura de 1,8s entre turnos, 1,2s entre ações;
  2×/3× proporcionais. Travessia automática com previsão persistente, não
  dependente da velocidade visual. Jogador não precisa comandar avanços.
- Rotas novas de 8 insígnias somam aproximadamente 29,6 horas nominais
  de deslocamento; simulação completa 30h07. Ajustar a experiência
  conforme o tempo real e retorno dos jogadores, sem apagar etapas.
- Próxima prioridade: avaliar ritmo de busca, economia e estratégias em
  partidas reais, ampliar conteúdos paralelos e acessibilidade da arena.

## 1.0.10 — Correção do ritmo
Feedback dos jogadores: desacelerar golpes, não inserir travessias temporizadas. Contagem regressiva retirada; 250 ms entre etapas em 1×, mantendo as janelas de leitura dos ataques. O balanceamento futuro deve usar dificuldade/XP e não espera passiva.

## 1.0.11 — Portal do treinador e atmosferas vivas
- Entrada local com nome e senha fictícia, sem autenticação ou armazenamento de senha. Nome integrado ao cartão, nome editável, perfil/ID e save existente preservados.
- Cenários com movimento de luz, partículas contextuais e transições suaves, redução de movimento respeitada. Sem novos timers de simulação, sem travessia artificial.

## 1.0.12 — Identidade dos treinadores
- Nove retratos pixelados ou de outros estilos substituídos por pinturas originais de treinadores (equipamentos de travessia, insígnias, cápsulas, scanners). Lia e Caio preservam rosto e profissão, agora com equipamento de captura e pesquisa. IDs, títulos, escolhas e desbloqueios permanecem.
- Rivais reais dos encontros recebem painel VS temático, nome e estado da equipe. Ilustrações de classe não são retratos canônicos dos líderes.
- Correção de leitura: o golpe que nocauteia não encerra a renderização antes de ser exibido; segunda ação também é visível. Não reintroduzir esperas longas entre etapas. Pokémon animados continuam usando os sprites locais; arte pintada de espécies é frente própria futura.

## 1.0.13 — Linguagem visual oficial
Robson aprovou a prancha do jovem treinador, Lia e Caio em anime 2D. Direção oficial de personagens: jovial e expressiva, olhos estilizados, traço de contorno limpo, duas ou três cores de sombra, cores mais vibrantes, equipados como treinadores modernos. Não realismo adulto, render 3D, pixel art de retrato nem roupas medievais. Manter emblemas, teal/navy/dourado, Poké Bolas e especialidades do Vale; cenário e sprites animados permanecem. Treze retratos selecionáveis e seis arquétipos adversários substituídos sem mudar IDs, conquistas ou jogo.

## 1.0.14 — Primeira impressão (auditoria ao vivo)
A versão 1.0.13 publicada foi jogada em sessão nova, campanha cinematográfica, Charmander e 1×. Foram verificadas captura, formação do time, retomada, resgate de missões, telas de equipe, ficha, cartão, mercado, treinamento e creche. Veja AUDITORIA_1.0.13_GITHUB.md.
- Professor Carvalho retratado em anime próprio com o jaleco, camisa rubra e livros da referência do jogador; corrige recorte antigo.
- Tipos dos iniciais deixam de mostrar HTML escapado. Pré-carregamento das primeiras artes.
- Arena antes das orientações, boletim Shiny compacto com notícia completa acessível, alertas de falta de estoque mantidos.
- Rolagem da nova aba reinicia; diálogos acima do cabeçalho e fechamento fixo no cartão e ficha; atalhos nas informações da ficha.
- Nenhum balanceamento ou relógio de combate alterado. Próximo foco: tutorial contextual da primeira captura, baseado em mais partidas reais, sem garantir vitórias artificiais.

## Alpha 1.0.15 — Arte em combate
- [x] 32 famílias visuais de golpes; 18 tipos, 149 golpes ativos; novo laboratório de prévia sem persistência.
- [x] Preservação da cadência, captura, dano e controles de redução visual.
- [ ] Validar a apresentação em tempo real após publicação.
- [ ] Próximos ciclos: simular progressão e curva de aprendizado, consolidar identidade visual e ampliar conteúdo com qualidade.

## Alpha 1.0.16 — Conselho de campo
- [x] 12 simulações com todos os iniciais até a terceira insígnia; quatro temporadas longas, 2 campeões e 2 na Liga ao limite de callbacks, zero falhas de runtime.
- [x] Conselhos táticos a partir de perdas registradas e preparação de troca existente, sem alterar integrantes automaticamente.
- [x] Comparação de compras de cura: opção contextual desativada por padrão, manter reserva e orçamento.
- [ ] Revisar curva completa por mecânicas e conteúdo, não tempos artificiais.
- [ ] Trade Center: divulgar repetidos/Shiny/IV alto, propostas, filtro, aceite/recusa/cancelamento e histórico original. Protótipo offline identificado; trocas reais apenas em backend com autenticação e transações atômicas.

## Alpha 1.0.17 — Laboratório dos Laços (piloto priorizado pelo Robson)
- Quatro plataformas no cenário real: bancada (nova, acessível), equipamentos de precisão, ressonância e genética (os mesmos três níveis de Projetos do Vale). Tarefas pagas, cronômetro persistente real, uma fila, resgate seguro. Mantém upgrades e descontos antigos; sem dupla cobrança.
- Pesquisas de compostos e circuitos geram materiais, três receitas entregam amuletos existentes e projeto Master Ball (três fragmentos condicionados à pesquisa e levantamento de expedições; fabricação única após a Liga). Sem geração passiva de dinheiro, timers de combate ou mudança no balanceamento.
- Etapas posteriores: máquinas mais modulares, mais tipos de pesquisa e novos equipamentos com ícones próprios. As patrulhas independentes do PC trazem materiais, planos, fragmentos, ovos e pistas; usar tipo e habilidade de cada companheiro, bloquear os reservistas apenas enquanto na tarefa, preservar todos os UIDs e nunca perder Pokémon. Integrar obtenção de materiais sem duplicar sistemas.
- Expedições: desenvolver biomas por tipos e espécies com fontes realmente exclusivas (verificar evolução, creche e campanha), recompensas próprias e histórias. Não confundir expedições jogáveis com patrulhas autônomas de reserva.
- Segredos do Vale: abertura narrativa contextual na aventura, capítulos para cada lendário, investigação ilustrada e notícias; não esconder somente no menu. Remover spoiler da separação inicial e fazer narrativa canônica nas novas jornadas, com cena de fuga surpresa em momento organicamente marcante e save do companheiro preservado, enfrentamento e retorno no fim. Não forçar remoção de Pokémon em saves antigos sem migração cuidadosa. Revisar diálogos e retratos canônicos em anime.
- Lúmeco (Guardião dos Ecos), conceito e sprites animados normal/Shiny aprovados e guardados separadamente; não introduzir antes da definição do encontro, ID própria sem colisão, habilidades, stats e narrativa. Futuro ataque Eco do Laço com bônus limitado de lealdade.
- Trade Center: listagem de ofertas com espécie/IV/Shiny, propostas, confirmação/recusa, origem e transação segura; simulação local claramente identificada antes de backend real.
- Próxima otimização visual da arena mantida em separado: reduzir cabeçalho e VS para campo visível em 1080p, carregar fallback estático enquanto procura sprite animado, auditoria de assets somente por solicitação.

## Carreiras científicas — direção aprovada por Robson (1.0.18)
O laboratório será uma campanha paralela, não uma lista curta de bônus. Cada cientista pode se especializar em uma ou mais áreas; o jogo continua automático para ganhar moedas e coletar materiais. Cada setor começa vazio e cresce visualmente por módulos: móveis, computadores, tubos, máquinas, reatores, armazenagem e instrumentos. As instalações e upgrades alteram o cenário; mais adiante, cada máquina possui níveis próprios, receitas e aparência evolutiva. O investimento ocorre em moeda de jogo, materiais e tempo real, sem bloquear a jornada. A profissão jamais deve invalidar o início da campanha.

**Primeiro setor funcional (Alpha 1.0.18):** Central de Pokébolas — bancada → avaliação → análise digital → montagem → calibração. Produção repetível de três bolas, ganho pequeno de precisão real, sem bônus sobre lendários e sem flexibilizar Master Ball. As melhorias antigas permanecem válidas.

### Árvore longa proposta (próximas fases, não implementadas)
- Engenharia de captura: muitos níveis de bancada, avaliação de pressão/PV, materiais de cápsula, monitor de captura, automação, calibração de Great/Ultra, controle de qualidade, receitas especializadas e protótipo Master Ball limitado; evitar chance garantida fora das regras. Cada avanço importante adiciona componente visível.
- Genética e biotecnologia: microscópio, computador de análise, biblioteca de amostras, incubadora, análise de grupos de ovos, qualidade de incubação, preservação de fósseis, treinamento IV e identificação de linhagem. Limite 31 IV; nunca reescrever origem/identidade ou criar lendário indiscriminadamente.
- Oficina de equipamentos: bancada, ferramental, forno, prensa, lapidação, quatro categorias de materiais, acabamentos, receitas e melhorias de equipamentos; poder limitado e efeitos transparentes.
- Central de operações: arquivos, radar, mapa, rádio, rastreamento e patrulhas de Pokémon da reserva com recompensas reais e lock de equipe/PC, coleta de materiais por tipo, fragmentos e pistas, sem alterar a campanha.
- Estufa e química: vasos, irrigação, bancadas, compostagem, cultivo de berries, análise, destilação, poções e antídotos; crescimento visual de planta e fila de colheita.
- Reputação/experiência de cada especialização, títulos, marcos científicos e missões, árvore de várias dezenas de pesquisas por setor; não implantar níveis sem benefício real. Progressão escalonada por moedas, materiais, tempo, receitas, trabalho concluído e algum progresso necessário da campanha.
- Futuro comércio: produtos do jogador podem ser oferecidos por itens ou Pokémon no Trade Center. Exige backend, contas reais, inventário/ownership validado pelo servidor, aprovação bilateral, histórico, proteção contra duplicação e transações atômicas. Não apresentar trocas locais como multiplayer real. Não usar dinheiro real.
- Preservar os investimentos anteriores e os saves, não alterar o ritmo de auto-batalha. Evoluir uma especialização por release, com testes de todos os fluxos e revisão artística.

### Alpha 1.0.19 — carreira de captura aprofundada e Tecnologia da Pokédex
52 níveis independentes em cinco máquinas, investimentos progressivos, bônus pequenos e cumulativos por máquina (análise e calibração em degraus relativos de 0,5%, sem empilhar um com o outro); bancada e avaliação afetam custo e duração real dos lotes, montagem afeta quantidade real. Acessórios físicos no nível 4, iluminação aprimorada no 8 e marcadores por nível. Os próximos módulos precisam trazer mais receitas, materiais de patrulhas, reputação e missões de especialização, sem limitar o projeto a 52 níveis no futuro. Tecnologia da Pokédex é linha separada: Carvalho introduz o scanner de potencial genético, desbloqueado por uma pesquisa barata no início, com seis IVs reais de selvagens; jogadores antigos mantêm seu conhecimento. Não retirar conhecimento de saves existentes. Próximos níveis da Pokédex podem desbloquear instrumentos de localização, catálogo, identificação de pegadas e raridades, com objetivos e arte próprios.

### Alpha 1.0.20 — prioridade mobile
Navegação vertical e horizontal de toque, menu completo e apoio em painéis sobrepostos, arena em primeiro plano com acesso imediato, inputs e modais adaptativos, layout de telas principais, safe areas e compactação de informações. Arquitetura evita qualquer alteração do loop ou estado de jogo. Menos requisições repetidas e auditoria de sprites somente por pedido. Próximo ciclo deverá validar fisicamente Safari iOS, Chrome Android, dispositivos 320/390px e paisagem, ajustar pequenas sobreposições encontradas e retomar as expansões de carreiras.

### Alpha 1.0.21 — refinamento pelo print mobile de Robson
Priorizar sensação de jogo, não de painel administrativo em tela estreita. Barra compacta acima do Pokémon, nome, Pv, nível e status; CP, IV e EXP recolhidos atrás de Detalhes. Cabeçalho em duas linhas, trilha em uma linha de ações, arena em primeiro plano também na paisagem, feedback único sem sobreposição, toast curto fora dos controles. A barra de navegação aprovada permanece. A 1.0.20 publicada funcionou em três dimensões de quadro (320, 390, 844 px) e a batalha avançou com o apoio aberto. Ainda é necessário revisar visualmente a 1.0.21 publicada e dispositivos físicos; ajustes futuros devem privilegiar composição e legibilidade, sem pausar campanha.

## Alpha 1.0.22 · Arena dos Guardiões
Piloto de raid automática seis contra um: cinco lendários, três fases, ataques em área, utilização de equipe real em cópia isolada, sem custo ou recompensa. A captura lendária real permanece na investigação antiga até validar o balanceamento. Próximo marco: escalar por espécie/raridade, preparar reintrodução de forma transacional no evento, preservar UID e chance rara de captura após vitória, animar entrada individual e cenas narrativas. Nunca permitir duplicação do lendário, nem interromper a campanha por um treino opcional. Para a raid real, tratar vitória/derrota/abandono/reload à parte (checkpoint e liquidação idempotente).

## Alpha 1.0.23 · Travessias dos Guardiões e calibração
Cada lendário ganhou um percurso de cinco nós (três duelos individuais, refúgio, guardião final), com PV transportado à raid e cura parcial apenas no refúgio. O piloto mantém o modo chefe direto para aferição. O acesso de treinamento foi adicionado a Segredos do Vale. A captura real permanece no fluxo antigo para proteger os saves enquanto validamos o desafio e o visual. No passo seguinte, transformar as investigações em capítulos narrativos específicos e uma travessia real com gatilho raro e checkpoint persistido; liquidar uma tentativa rara de captura após vitória apenas, sem premiar uma simulação ou reusar o mesmo guardião após reload. O usuário enfatizou que lendários devem ser grandiosos e difíceis, com um caminho até cada um.

## Alpha 1.0.24 — Raid real dos Segredos do Vale
Os encontros lendários especiais de Articuno, Zapdos, Moltres, Mewtwo e Mew agora revelam rastros persistentes, em vez de iniciar uma batalha comum imediatamente. Uma descoberta rara permanece disponível até o jogador preparar seis companheiros e iniciar a expedição. O nó da campanha foi concluído como descoberta; o resto do percurso continua durante a preparação. Partida em checkpoint seguro, três duelos individuais, refúgio parcial e confronto em grupo. Após vencer há uma única oportunidade de captura, a chance original depende da espécie/bola, respeitando a preferência automática ou decisão manual. A Master Ball é garantida após vitória, nunca antes. O Shiny e os IVs são definidos no encontro raro original. Após perda/abandono/captura, retoma a campanha no nó preservado. No treinamento continua disponível a simulação isolada. Futuras melhorias: desenho de cada travessia como narrativa longa, arte dos santuários exclusiva, entrada cinematográfica, efeitos de status completos e medição de jogadores reais. Patrulhas ainda são próximo ciclo.

### 1.0.25 — correção de impasse (Chansey)
Recuperação direta com limite de 2 por exemplar, combate comum com limite de 80 rodadas por adversário e IA que evita repetir status após 16 rodadas. Potions permanecem com estoque finito. Migração de batalhas antigas prolongadas, sem perda de save. PP geral segue fora do escopo; avaliar em uma simulação própria antes de qualquer mudança.

### 1.0.26 — Circuito do Campeão (feedback de jogadores)
- [x] 14 habitats, seis por travessia de 48 etapas; rotação pós-Liga;
- [x] 95–100, formações locais e diversidade entre equipes; memória persistente de encontros;
- [x] investigações lendárias continuam possíveis em todo circuito, com odds, cooldown e raids preservados;
- [x] migração sem descartar batalha, progressão ou Pokémon; 68 suítes automatizadas.
- [ ] Observar relatos reais após publicação e ajustar frequência de espécies se necessário.

### 1.0.27 — seleção de Pokémon (pedido dos jogadores)
- [x] Busca e filtros combináveis, Shiny primeiro, ordenação nome/IV/nível/laços, seleção estável.
- [x] Treinamento, Creche, Laboratório, Retrato; sugestões explícitas e contextualizadas.
- [x] Assistente de formação para raids, sem mudar equipe automaticamente.
- [ ] Acompanhar feedback após publicação.
- Cena Laços interrompidos: ainda em avaliação, sem inclusão nesta versão.

### 1.0.28 — Laços interrompidos
- [x] Abertura canônica sem escolha antecipada que revele a história; saves antigos protegidos.
- [x] Missão Primeiro Laço acompanha inicial original até Nv. 20; pós-Brock e equipe segura, preservação de UID.
- [x] Cinco cenários aprovados; retrato clássico expressivo, sprite real, controles de reprodução e pulo; retomada e review.
- [x] Reencontro após Liga em fluxo seguro.
- [x] 71 suítes e quatro jornadas simuladas com separação e continuidade.
- [ ] Próxima frente: auditoria de Kanto já realizada, 11 espécies universalmente sem aquisição e 9 entradas condicionais às três famílias iniciais. Planejar missões dos iniciais, habitats Nidoran e Meowth, provas de artes marciais para ambos Hitmon, setor de paleontologia/genética e patrulhas para adquirir Helix/Dome/Âmbar. Não remover capturas fósseis existentes até validar restauração e patrulhas. Nenhuma compra direta de Pokémon.

### 1.0.29 — Patrulhas e restauração genética
- [x] Menu lateral recolhível em quatro áreas; Patrulhas em Sua Jornada; Genética e Fósseis em seção própria no Laboratório.
- [x] Patrulhas reais de PC, reservas cruzadas, coleta persistente, chance de fóssil com proteção na quarta tentativa.
- [x] Domo → Kabuto, Âmbar → Aerodactyl: 3 máquinas × 3 níveis, pesquisa e restauração por relógio real; IV e Shiny persistentes, nenhum Pokémon comprado.
- [x] Exclusividade de novas aquisições, preservando exemplares, ovos e encontros anteriores. Kabutops evolui; Omanyte permanece disponível como antes.
- [x] Oito fragmentos Master Ball sem apagar pesquisa anterior, protótipo único e cinco blueprints adicionais.
- [ ] Revisões por setor: aventura/batalha e balanceamento; coleção/100% Dex e histórias de espécies; atividades/Creche, Laboratório, Patrulhas e Expedições; sistema/interface e estabilidade. Priorizar polimento e testes sobre volume de novas funções.

### 1.0.30 — Salão de Minigames (recreação)
- [x] Atividades > Minigames, ambiente ilustrado original, brasão próprio e layout responsivo.
- [x] Rolos do Vale: rodada única por clique, custo fixo em gold fictício e fichas com chances explícitas; preservação da reserva de suprimentos e transação segura.
- [x] Prêmios: moldura Constelação Dourada, cenário Salão dos Astros, pequenos suprimentos; nenhum Pokémon bloqueado por sorte ou participação no salão.
- [x] Voo dos Ecos: escolha de Pokémon da coleção, input teclado/toque, física e recorde locais, sem alterar a campanha.
- [ ] Mais atividades simples e recreativas no futuro (memória de símbolos, pesca de precisão, desafios de ritmo visual), com foco em descanso, sem obrigação diária.
- [ ] Refinar visual e balanceamento de cada setor separadamente após feedback de jogadores.

### 1.0.31 — ajuste recreativo por feedback
- [x] Voo dos Ecos aceita apenas o tipo Voador oficial do banco do jogo, inclusive combinações de tipos e Shiny.
- [x] Seleção automática elegível, tentativa direta bloqueada e instrução quando não possuir voadores. Recorde de não voador não entra na classificação.

### 1.0.32 — Central de Minigames
- [x] Lobby de cards, Mestre IA anime e diálogos personalizados com o nome do jogador.
- [x] Rolos com tabela simplificada e ficha de participação, ingresso de ₽ 2.500; demais jogos ₽ 1.000/partida, sem cobrança ao navegar, uma ficha ao concluir e sem prêmio por abandono.
- [x] Acervo de dez recompensas facultativas organizado e alinhado.
- [x] Voo apenas para Pokémon Voador; Memória da Clefairy, Lanche do Snorlax e Corrida dos Rattata.
- [ ] Pesca em protótipo; Mira Magnética descartada por avaliação.
- [ ] Referências de Stadium: estudar visual/mecânicas, sem distribuir arquivos extraídos; próximos jogos originais possíveis Diglett, Ekans e Metapod.

### 1.0.33 — Minigames: refinamento de interação
- Alavanca lateral de Rolos do Vale, débito e fichas idênticos.
- Guia IA em primeiro plano nos desafios e integrado à máquina.
- Pesquisa Stadium 2 separada da game build.

### Alpha 1.0.34 — Central de Minigames
- Alavanca V6, Voo V2, Snorlax V4, Duelo V3 integrados após aprovação.
- Ingresso e fichas validados no mesmo checkpoint da campanha; Duelo 1–3 fichas.
- Preservar as artes aprovadas e a publicação manual.
