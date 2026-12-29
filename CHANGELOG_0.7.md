# Pokémon Laços — Gameplay Híbrido 0.7

## Mundo caminhável
- Adicionado módulo `world.js`, separado do motor de batalha e da campanha.
- Vila Aurora agora funciona como hub single-player com serviços e moradores interativos.
- Adicionados três modelos de habitat: bosque, lago e gruta; rotas posteriores selecionam o modelo por bioma.
- Movimento contínuo por teclado e controles touch, sem encaixe obrigatório em tiles.
- Colisões contínuas com edifícios, árvores, rochas e corpos d'água.
- Portais físicos entre a vila e a rota selecionada.

## Encontros e clima
- Pokémon selvagens passam a aparecer visualmente nos habitats.
- Aproximar-se ou tocar um Pokémon inicia o encontro com a espécie que estava visível.
- A seleção de espécies continua respeitando as listas de rota, horário e clima.
- Os habitats repõem encontros gradualmente após uma pausa, evitando que a rota fique sem Pokémon.
- Encontros shiny continuam pausando a batalha para decisão do jogador.

## Interações e autonomia
- Professor Carvalho, moradores, Centro Pokémon, Mercado, Central de Treinamento, Creche e quadro de missões têm pontos de interação.
- Exploração e interações permanecem sob controle do jogador.
- Combate continua automático, sem PP; captura manual é o padrão e a captura assistida é opcional.
- A expedição automática continua opcional e desligada por padrão; só gera encontros quando o jogador está em uma rota, nunca na cidade.

## Save e compatibilidade
- Save 0.6 preservado; a migração adiciona a área e a posição do jogador sem reiniciar equipe ou campanha.
- A posição do jogador é persistida; encontros visíveis são regenerados ao trocar de habitat ou mudar o contexto de clima/horário.
- Multiplayer continua reservado para a última etapa e não foi iniciado.
