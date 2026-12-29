# Pokémon Laços — Gameplay Híbrido 0.15.0

## Correção de identificação da batalha
- Corrigido o rótulo do painel do Pokémon de treinador: `TREINADOR ADVERSÁRIO` passa a `POKÉMON ADVERSÁRIO`.
- Encontros selvagens passam a usar `POKÉMON SELVAGEM`.
- O nome, CP e IV de cada cartão continuam vinculados ao objeto correto: Pokémon adversário no painel superior e Pokémon ativo da equipe no painel inferior.

## Captura automática e animação
- Captura automática ativada por padrão nos encontros selvagens comuns quando o alvo chega a pouca vida (gatilho atual já existente: até 36% dos PV).
- O jogo lança primeiro uma Poké Bola; usa Great Ball somente quando não há Poké Bolas comuns disponíveis.
- Reutilizado o fluxo visual aprovado em Pokémon Laços: lançamento em arco, impacto luminoso, recolhimento, três balanços e confirmação visual de sucesso.
- Em caso de falha, o Pokémon escapa e a resposta automática do adversário continua após a animação.
- Encontros contra treinadores continuam sem captura.
- Pokémon shiny continuam pausados para decisão do jogador; as opções manuais de Poké Bola/Great Ball permanecem disponíveis e usam a mesma animação.
- Removidos o controle de “Captura assistida” e os botões de captura manual dos encontros selvagens comuns; a captura ocorre automaticamente.

## Probabilidades, IVs e compatibilidade
- Fórmula e probabilidades atuais de captura não foram alteradas.
- Great Ball mantém o multiplicador existente; nenhum novo tipo de bola ou tabela de chances foi introduzido nesta etapa.
- A captura preserva os IVs sorteados no encontro, incluindo a distribuição superior já existente para shinies.
- Save schema v1 preservado; `autoCapture` é ativado por migração aditiva, sem apagar equipe, coleção, CP, IVs, jornada, campanha, itens ou histórico.
- Nenhum asset existente foi substituído ou duplicado.

## Base
- Patch incremental sobre Gameplay Híbrido 0.14.0.
- Arquivos alterados: `index.html`, `style.css`, `version.json` e novo `expedition15.js`, além desta documentação.
