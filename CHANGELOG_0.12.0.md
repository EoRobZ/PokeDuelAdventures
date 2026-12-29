# Pokémon Laços — Gameplay Híbrido 0.12.0

## Foco
Aprofundar o combate 100% automático, sem exploração, cidades, NPCs, mapas ou World Creator.

## Iniciativa e velocidade
- Ordem de ação calculada automaticamente a cada rodada.
- Prioridade do golpe é considerada antes da Velocidade.
- Velocidade é derivada de Ataque e Defesa disponíveis no protótipo, nível, estágio temporário e paralisia; não é estatística oficial.
- Empates de iniciativa são resolvidos aleatoriamente.
- Trocas automáticas por nocaute continuam válidas: o Pokémon substituto pode agir quando chega a vez da equipe.

## Golpes táticos
- Agilidade aumenta Velocidade.
- Cara assustadora reduz Velocidade adversária.
- Foco de energia aumenta a chance de crítico.
- Golpes prioritários: Ataque rápido, Jato d’água, Soco rápido, Soco bala e Velocidade extrema.
- Conjuntos de golpes atualizados para famílias que usam essas opções.

## Clima de batalha
- O clima é registrado no início de cada encontro e permanece estável até o fim daquela batalha.
- Sol fortalece golpes de Fogo e reduz golpes de Água.
- Chuva fortalece golpes de Água e reduz golpes de Fogo.
- A IA considera os mesmos modificadores de clima ao avaliar golpes.
- A arena mostra o clima real da batalha, mesmo que o relógio/clima do mundo mude durante o combate.

## Compatibilidade
- Patch incremental construído sobre 0.11.0.
- Mantém save schema v1 e a chave de armazenamento existente.
- Clima e estágios de batalha são normalizados como dados temporários; saves anteriores são aceitos.
- Nenhum asset é adicionado, substituído ou duplicado.
- Sem PP, sem escolha manual de golpes e sem novas interações de cenário.
