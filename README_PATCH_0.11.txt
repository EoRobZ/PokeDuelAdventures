VALE DOS ECOS — ALPHA 0.11 | BIBLIOTECA DE ARTE
Patch cumulativo para Alpha 0.8, 0.9, 0.9.1 e 0.10.

INSTALAÇÃO NO WINDOWS
1. Faça backup da pasta do jogo. Extraia o ZIP sobre a pasta atual, aceitando substituir os arquivos. Não mova a pasta se deseja preservar o armazenamento local do navegador.
2. Dê dois cliques em BAIXAR_ASSETS_MAPA.bat. O script usa PowerShell do Windows, sem exigir instalação do Godot, Python ou Git e sem permissão de administrador. Ele baixa somente imagens PNG e o texto da licença, não executa código do GitHub. A configuração de execução do PowerShell vale somente para esse processo.
3. Confira o total de arquivos validados e o RELATORIO_ASSETS_MAPA.txt. Abra novamente index.html. Com imagens disponíveis, o jogo ativa a arte importada automaticamente, exceto se você já escolheu a arte original.
4. Clique em Arte importada/Arte original para alternar sem afetar a campanha. Clique em Assets para abrir a biblioteca e conferir as imagens disponíveis.

O BAT valida formato e dimensões e reaproveita arquivos já baixados. Se o GitHub estiver indisponível, você pode repetir o BAT; a arte original continua funcionando. Caso tenha baixado o ZIP do repositório manualmente, copie as pastas environments e buildings para assets/external/rpg-pixel-pack e execute o BAT para indexar as imagens compatíveis. Não substitua sua pasta de Pokémon.

43 PNGs selecionados: 11 atlas de terrenos (32x32 por tile), 20 objetos e 12 construções. Os mapas atuais usam parte da biblioteca: atlas de vila e floresta, árvores e construções selecionadas, com elementos decorativos. Os outros recursos são reservas para expansão futura. Água, grama de encontros, personagens e mecânicas da Alpha 0.10 continuam disponíveis. A grade de colisão e o save não foram alterados.

FONTE: RPG Pixel Pack, JaiGod/Jaineil Rana (JaKing), https://github.com/JaiGod/rpg-pixel-pack — arte CC0 1.0, código MIT, conforme README original. Este importador utiliza apenas PNGs e a licença; o código do jogo permanece próprio. Catálogo: asset-sources.json. O arquivo external-art-data.js incorpora as imagens em base64 para funcionar localmente. PNGs originais ficam separados em assets/external. Não distribui os PNGs externos no ZIP inicial porque o ambiente não permite baixar arquivos brutos do GitHub.

TESTES: JavaScript verificado por node --check; Chromium, com HTML incorporado, verificou fallback sem imagens externas e carregamento com 43 PNGs sintéticos nas dimensões documentadas, alternância de arte, troca entre os mapas, posição da ponte, manutenção da equipe e modo. Os PNGs sintéticos não são entregues. O download real, a execução do BAT/PowerShell no Windows e a qualidade estética dos PNGs reais no mapa ainda precisam de validação. Não é necessário reiniciar a campanha.
