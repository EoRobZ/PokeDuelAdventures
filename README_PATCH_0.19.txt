VALE DOS ECOS — ALPHA 0.19 / CAPTURA E CONTROLES
Base necessária: Alpha 0.18 (Interface da Jornada).

INSTALAÇÃO
Extraia este ZIP sobre a pasta do jogo, aceitando substituir os arquivos.
Abra index.html. No GitHub Pages, envie os arquivos alterados para as mesmas pastas.
Não substitua a biblioteca FireRed ou a pasta sprites. Não reinicie a campanha.

CAPTURA
- Lançamento em arco, impacto luminoso, recolhimento do Pokémon, queda da bola.
- Três balanços e confirmação luminosa/sonora em caso de sucesso.
- A Pokébola pode se abrir antes dos três balanços em caso de falha. A batalha continua.
- Uma única tentativa aleatória com a fórmula existente, uma Pokébola consumida.
- Ações indisponíveis durante a sequência; captura e envio à reserva mantidos.
- Sons sintetizados locais após a interação do jogador. Sem arquivos de áudio externos.
- Respeita a preferência de redução de movimento.

CONTROLES
- Direcional à esquerda e interação à direita; no modo paisagem os controles ficam ao lado do mapa em dispositivos de toque.
- Pressione e mantenha uma direção para caminhar; deslize entre direções, solte para parar.
- Botão Entrar disponível ao chegar perto de uma construção. Interiores também possuem direcional e interação separados.
- Teclado original preservado (WASD, setas, E, R).

VALIDAÇÃO
Sintaxe JavaScript validada. Chromium com scripts incorporados, armazenamento simulado e emulação móvel 390x844 e 844x390: pressão contínua e parada, posições dos controles, captura garantida e falha garantida, consumo único, equipe, turno seguinte, sem erros JS.
Ainda não validado em aparelho físico nem no GitHub Pages. A animação não depende de ROM, de nova importação ou de downloads externos.
