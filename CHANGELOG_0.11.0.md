# Pokémon Laços — Gameplay Híbrido 0.11.0

## Foco
Inteligência tática do combate automático. Sem exploração, cidades, NPCs ou World Creator.

## Melhorias de combate
- Golpes classificados em físicos, especiais e táticos.
- Cálculo de dano físico e especial separado, com atributos especiais derivados dos atributos-base do protótipo.
- Estágios temporários de Ataque, Defesa, Ataque Especial, Defesa Especial, Precisão e Esquiva, limitados de -6 a +6 e reiniciados a cada batalha.
- Golpes táticos de fortalecimento e enfraquecimento: Dança das espadas, Rosnado, Chicote de cauda, Estridente, Calma mental, Tela de luz, Refletir, Enrolar, Ataque de areia e Cortina de fumaça.
- Golpes de status e recuperação não causam dano direto.
- Precisão dinâmica considera alterações temporárias de precisão e esquiva.
- Golpes de múltiplos acertos executam e contabilizam cada impacto.
- Efeitos secundários respeitam imunidades e imunidade de tipo (por exemplo, golpes elétricos não paralisam Pokémon terrestres).
- IA avalia dano esperado, chance de acerto, efetividade, possibilidade de nocaute, status, cura, fortalecimento e custo de recuo.

## Equipe
- Troca preventiva automática quando o Pokémon ativo está sob risco alto de nocaute ou impedido de agir, desde que exista uma alternativa saudável e taticamente melhor.
- Limite de trocas preventivas por batalha para evitar alternância infinita.
- Escolha da substituição considera dano recebido esperado, capacidade ofensiva, PV, nível e condição de status.

## Compatibilidade
- Patch cumulativo construído exclusivamente sobre 0.10.0.
- Mantém o save schema v1 e a chave de armazenamento.
- Saves antigos continuam válidos; estágios são dados temporários da batalha e inicializados sob demanda.
- Sem novos assets e sem duplicação da pasta assets.
- Batalha 100% automática, sem PP e sem comandos manuais de ataque.

## Observação de balanceamento
Os atributos especiais são derivados de Ataque e Defesa já existentes no protótipo; não são estatísticas oficiais. Os conjuntos de golpes continuam sendo conjuntos de gameplay por família, não learnsets oficiais completos.
