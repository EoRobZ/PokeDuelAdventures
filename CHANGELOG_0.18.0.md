# Pokémon Laços — Gameplay Híbrido 0.18.0

Patch incremental sobre 0.17.0.

## Batalha
- O Pokémon do jogador permanece no lado esquerdo e o adversário no lado direito.
- Os painéis de status passam para o topo, alinhados ao lado do Pokémon correspondente.
- Rótulo do painel adversário padronizado como “Pokémon adversário”.

## Captura
- Poké Bola e Great Ball aguardam HP baixo: 25% por padrão, configurável.
- Sono/congelamento permitem tentar um pouco antes; paralisia, veneno e queimadura usam limite intermediário.
- Alvos selvagens elegíveis que seriam nocauteados por excesso de dano ficam com 1 PV para permitir a tentativa automática.
- Master Ball adicionada como item de captura garantida, automática somente em lendários elegíveis e sem restrição de HP.
- Uma Master Ball é concedida como recompensa única ao conquistar a primeira insígnia (ou retroativamente em saves que já tenham essa insígnia).
- Master Ball não é vendida no mercado nem entra na reposição automática.
- O item Master Ball está no catálogo-base antes do carregamento do save, evitando perda do estoque ao reabrir o jogo.

## Arenas
- Estrutura de perfil reutilizável para floresta, lago e caverna, com seleção por rota/desafio e suporte aos caminhos da biblioteca local.
- Reutiliza as artes já existentes em `assets/scenery/arena_*.png`; não duplica imagens.

## Compatibilidade
- Save v1 preservado; campos novos são opcionais e migrados sem apagar dados anteriores.
- Multiplayer e exploração de cidades continuam fora desta frente.
