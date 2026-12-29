# Pokémon Laços — Gameplay Híbrido 0.10.0

## Foco
Evoluir o combate automático e a progressão de espécies sem incluir exploração caminhável, cidades, NPCs ou interações com cenários.

## Golpes e IA
- Conjuntos de golpes temáticos por família evolutiva, com fallback por tipagem para todas as 151 espécies do catálogo inicial.
- Golpes de dano, cobertura, drenagem, recuo e efeitos secundários.
- IA considera STAB, efetividade, precisão, repetição recente, possibilidade de finalizar e utilidade de status.
- Nenhuma seleção manual de ataques e nenhum PP.

## Condições de status
- Veneno, queimadura, paralisia, sono, congelamento e confusão.
- Imunidades básicas por tipo; condições não se acumulam.
- Veneno e queimadura causam dano ao final da ação do Pokémon afetado; queimadura também reduz o dano causado.
- Sono, paralisia, congelamento e confusão podem impedir ou alterar a ação automática.
- Antídoto, Antiqueimadura, Antiparalisia, Despertador, Anticongelante e Cura total.
- O Centro Pokémon restaura PV e remove condições de status.

## Evoluções especiais
- Pedras de Fogo, Água, Trovão, Folha e Lua disponíveis na loja.
- Evoluções especiais para as espécies compatíveis do catálogo inicial, incluindo as três ramificações de Eevee.
- Evolução preserva a proporção de PV e registra a nova espécie como vista.
- Poliwhirl → Poliwrath corrigido para Pedra da Água, em vez de evolução por nível.

## Equipe e balanceamento
- Troca automática escolhe o melhor Pokémon saudável com base em vantagem ofensiva, resistência prevista, nível e PV restantes.
- O mesmo critério é usado para escolher o líder fora de combate quando necessário.
- Dano reduzido para Pokémon queimados; golpes com drenagem e recuo aplicam seus efeitos.
- Estatísticas de status, curas e evoluções por pedra adicionadas ao Trainer Card.

## Compatibilidade
- Patch construído exclusivamente sobre a versão 0.9.0.
- Mantém a chave e o formato principal do save.
- Saves 0.9.0 sem campos novos são aceitos; itens e status são inicializados sem apagar equipe, caixa, coleção, campanha ou conquistas.
- World Creator, mapas e exploração continuam em uma frente separada.

## Limites desta etapa
- Os conjuntos de golpes são conjuntos temáticos de gameplay por família, não a reprodução integral de todos os learnsets oficiais.
- Não foram implementadas trocas online, raids ou multiplayer.
