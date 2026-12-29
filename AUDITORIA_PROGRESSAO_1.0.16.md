# Auditoria de progressão — Laços 1.0.16
**Método.** Executamos os módulos reais na ordem do index.html, usando relógio virtual, sementes 101/102/103, sessão nova isolada por teste, escolha real dos quatro iniciais, clima controlado, estoque inicial normal (₽800, 12 Poké Bolas, 2 Great Balls, 5 Poções), captura e reabastecimento automáticos padrão. Após a tela inicial, suprimiu-se apenas a renderização HTML para medir gameplay. Não é avaliação de FPS, experiência visual ou tempo real; não foram usadas contas dos jogadores. A cadência de 3× foi mantida; segundos são a soma de esperas agendadas no relógio virtual.

## Linha de base 1.0.15
12/12 chegaram à terceira insígnia, formaram seis companheiros e capturaram a primeira espécie em 2–8 segundos virtuais; equipe completa em 23–54 segundos virtuais. Até Brock, 11/12 sem desmaio de equipe e uma com uma derrota. Até a terceira insígnia: 572–1491 segundos virtuais, 3–57 derrotas, 180 derrotas somadas.

Caso Squirtle, semente 101: 57 derrotas totais, 51 durante a terceira rota. Composição da equipe: Wartortle, Butterfree, Pidgeot, Fearow, Gyarados e Golduck. Cinco ou mais integrantes vulneráveis contra Elétrico, com destaque para Água/Voador. Repetição concentrada em patrulhas de treinadores do porto, não no líder. Pikachu, semente 101: 30 derrotas, 30 na terceira rota, equipe parcial Água/Voador.

## Temporada completa (linha de base, sem intervenção)
Limite: 24.000 callbacks por partida a 3×. Todas as quatro obtiveram oito insígnias, todas sem erros de execução.
| Inicial | Resultado | Derrotas | Minutos virtuais |
|---|---|---:|---:|
| Charmander | Campeão | 19 | 68,1 |
| Squirtle | Campeão | 80 | 123,3 |
| Bulbasaur | Liga 3/5; Lance ainda não vencido | 118 | 161,0 |
| Pikachu | Liga 4/5; campeão ainda não vencido | 104 | 159,6 |

O limite de callbacks não significa travamento: ambos continuavam lutando. Pokémon da equipe original chegaram aos caps 98–99; tipos, habilidades, evolução e composição seguem relevantes. A amostra é pequena e não sustenta duração garantida. A progressão até os ginásios ainda é rápida; não corrigiremos inserindo esperas artificiais ou inflação aleatória da dificuldade. Próximo ciclo: calibrar conteúdo, requisitos e variedade de encontros sem remover a agência na formação.

## Alternativas de reabastecimento
Comparação com as mesmas 12 sementes: antecipar Super Poções amplamente reduziu 180 para 157 derrotas, mas o saldo agregado final caiu de ₽280.645 para ₽199.525. A versão contextual (duas perdas nas últimas oito ocorrências da rota, PV máximo ≥85, ≥1 insígnia, margem de dinheiro) teve 173 derrotas e saldo agregado ₽229.960. Não foi universalmente superior. Por isso o reforço contextual é uma **opção desativada por padrão**, com reservas e orçamento de captura preservados. Manter a reposição e a curva existentes por padrão.

## Coach de campo e teste de decisões reais
Implementamos indicação por perdas reais do capítulo/rota, tipos da última derrota e sugestões do PC com nível próximo, resistência/imunidade e golpes equipados. Ao escolher Preparar troca, o Pokémon fica selecionado na equipe/PC, sem executar a troca. O jogador escolhe seu destino; o sistema faz a mutação segura no fim do combate, conforme regras existentes.

Simulamos um jogador aceitando até duas sugestões por capítulo, escolhendo trocar um membro vulnerável (sem tirar o primeiro companheiro), com a API existente de transferência em janela segura. Reforço de cura desligado.
| Inicial, semente 101 | Derrotas sem intervenção | Com trocas sugeridas |
|---|---:|---:|
| Squirtle | 57 | 23 |
| Pikachu | 30 | 11 |
| Charmander | 9 | 8 |
| Bulbasaur | 3 | 5 |

Não existe garantia de que toda recomendação melhore o resultado; o caso Bulbasaur demonstra a importância de oferecer a decisão ao jogador. A UI não altera a equipe automaticamente.

## Próxima fila de evolução
1. Confirmar o jogo publicado e receber relatos dos jogadores; calibrar o início e a progressão com métricas, aprofundar a variedade das atividades sem nova espera.
2. Trabalhar identidade visual, efeitos, retratos de adversários importantes e narrativa.
3. Ampliar conteúdo de missões, rotas alternativas, eventos, conquistas, recompensas e batalha dupla.
4. Trade Center: protótipo de ofertas, busca por espécie/nível/IV/Shiny/raridade, proposta, aceite/recusa, bloqueio de Pokémon destinados a troca, revisão em duas etapas, cancelamento e histórico de origem. MVP local deve ser claramente simulado; não inventar jogadores online ou transferências reais.
5. Multiplayer real: autenticação, backend autoritativo, banco com ID imutável dos Pokémon, transação atômica de troca (ownership/versão/lote), idempotência e prevenção de duplicação, proteção de saves, amigos e duelos. Trade Center real depende desta infraestrutura; GitHub Pages é hospedagem estática.
