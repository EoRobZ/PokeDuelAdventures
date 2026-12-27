# Pokémon Laços 0.50.4 — Movimentação livre

## Base e compatibilidade

- Patch incremental construído sobre **Pokémon Laços 0.50.3**.
- Mantém a estrutura de mapas em tiles e as colisões já editadas no World Creator.
- Inclui a ponte de interações **World Creator Bridge 2.9.26**. O World Creator 2.9.25 continua compatível; não é necessário reinstalar o Creator.
- Não substitui os assets, mapas, interiores, ROMs locais ou arquivos de save.

## O que mudou

### Movimento contínuo

- Movimento sem encaixe obrigatório em quadrados.
- Teclado: WASD e setas, com diagonais normalizadas.
- Controle de toque: o D-pad passa a funcionar como analógico, com 360° de direção e intensidade variável.
- Colisão contínua por área circular, com deslizamento junto a paredes e bloqueio de cantos.
- Movimento livre tanto nos mapas externos quanto nos interiores narrativos e comuns.
- Câmera e minimapa acompanham a posição fracionária do jogador.

### Companheiro

- Seguidor acompanha a posição contínua com suavização, sem saltar de tile em tile.
- Amizade avança pela distância realmente percorrida, não pela quantidade de frames.

### Interações e pontos A

- Pontos de ação continuam independentes dos móveis e de suas colisões.
- A detecção de proximidade agora considera a posição contínua do jogador.
- Interiores antigos que guardavam o ponto de interação em `service: [x, y]` continuam funcionando: a ponte 2.9.26 converte esse dado legado em ponto de ação para cômodos narrativos.
- O ponto A pode ficar sobre um móvel bloqueado; o jogador ativa a interação a partir de uma posição acessível dentro do alcance.

### Compatibilidade

- Saves antigos sem `wx`/`wy` são migrados a partir da célula atual (`x`/`y`).
- Os campos `x`/`y` continuam como célula lógica para encontros, portais, mapas e sistemas antigos.
- A posição contínua é persistida em `wx`/`wy`.
- Saves de interiores narrativos passam a guardar `freePos`; saves antigos continuam abrindo na posição lógica anterior.
- Corrigida também uma referência ausente no cálculo do objetivo da campanha, que podia gerar erro ao entrar em mapas personalizados após a transição.

## Instalação

1. Feche o Pokémon Laços e o World Creator.
2. Faça uma cópia de segurança da pasta inteira do jogo.
3. Extraia o conteúdo deste ZIP **sobre a pasta principal do Pokémon Laços**, preservando as pastas existentes e aceitando substituir os arquivos listados no patch.
4. Abra o jogo normalmente.
5. Se o navegador mantiver arquivos antigos em cache, use `Ctrl + F5`.

**Não reinstale o patch 0.50.3 depois deste.** O 0.50.4 já contém as correções anteriores necessárias para esta base.

## Controles

- WASD ou setas: movimento contínuo.
- Analógico na tela: movimento em qualquer ângulo; afastar o dedo do centro aumenta a velocidade.
- E / botão A: interagir.
- Esc: sair de um interior quando permitido.

## Limite visual conhecido

O deslocamento é livre em 360°, mas os sprites atuais do protagonista possuem orientação cardinal. Por isso, ao caminhar na diagonal, o movimento é diagonal e contínuo, enquanto a arte escolhe a direção cardinal dominante. Isso não restringe a trajetória; apenas reflete o conjunto de animações disponível.
