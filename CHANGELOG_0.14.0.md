# Pokémon Laços — Gameplay Híbrido 0.14.0

## Correções prioritárias a partir do relato visual
- Removido o painel central de etapa/descanso que permanecia sobre o cenário durante a espera entre eventos.
- A última mensagem de evento continua visível no registro inferior, sem bloquear a arena.
- Agendador unificado para batalhas selvagens, treinadores, ginásios e Liga, com invalidação de timers antigos para evitar callbacks duplicados ou atrasados.
- Intervalo entre eventos reduzido de 900 ms para aproximadamente 250 ms (ajustado pela velocidade).
- Intervalo de início de ações em todas as batalhas reduzido para aproximadamente 260 ms, mantendo a ordem de turnos do motor 0.12.
- Centro Pokémon automatizado para recuperação e retorno ao percurso após derrota; o botão de retorno deixa de aparecer nesse fluxo automático.
- Tempo interno entre as duas ações de cada turno reduzido de 340 ms para 220 ms.
- Resolução da segunda ação do turno usa um timer próprio: trocar de aba não cancela o meio do turno nem deixa o estado de batalha preso em `busy`.
- Ao voltar à aba do navegador, a progressão retoma de forma segura se o percurso não estiver pausado.
- Nenhum botão de iniciar batalha é apresentado; batalhas continuam automáticas.

## Coleção e raridade
- Classificação adicional: Comum, Incomum, Raro, Excepcional, Perfeito, Lendário e Shiny.
- Filtro por categoria de raridade e ordenação por raridade no PC.
- Identificação visual da raridade em cada cartão.
- Pokémon com IV total igual ou superior a 85% ficam protegidos contra venda acidental, além dos shinies, lendários, favoritos e Pokémon ocupados já protegidos.
- Não altera os IVs, CP, espécies ou odds de captura existentes.

## Progressão e recompensas
- Contador de vitórias consecutivas e recorde de sequência por jornada.
- Bônus únicos ao atingir 5, 10, 15 e 20 vitórias consecutivas.
- Recompensas pequenas em moedas e Poké Bolas/Great Balls.
- Derrota zera a sequência atual; o recorde é preservado.

## Compatibilidade
- Base obrigatória: 0.13.0.
- Mantém a chave de armazenamento e o save schema v1.
- Campos de sequência são migrados com defaults seguros; equipe, coleção, campanha, creche, itens, IVs, CP e percurso existente são preservados.
- Patch contém index.html, style.css, version.json, expedition14.js, battle12.js e documentação; nenhum asset é duplicado.
