POKÉMON LAÇOS — PATCH 0.26.0
Refino visual HeartGold — fase 1

OBJETIVO
Melhorar a leitura e a atmosfera do mapa sem mexer na grama alta aprovada, sem alterar inicialização, sem pedir ROM/JSON e sem mexer em progresso, encontros ou colisões.

MELHORIAS APLICADAS
- Árvores HeartGold com mais variação de porte e posicionamento, preservando o estilo já incorporado.
- Bordas de floresta menos secas e quadradas, com pequenas franjas visuais em áreas abertas adjacentes.
- Água com margens mais ricas e transições mais vivas junto ao terreno.
- Trilhas/caminhos com transição mais natural para plain/grass.
- Mantida a composição aprovada de grama FireRed sobre base HeartGold.

ARQUIVOS ALTERADOS
- index.html
- world-art.js
- heartgold251.js
- version.json

INSTALAÇÃO
1. Faça uma cópia da pasta atual do jogo (base estável 0.25.10).
2. Extraia este ZIP na raiz do projeto.
3. Substitua os arquivos quando solicitado.
4. Abra o index.html novamente. Se o navegador insistir na versão antiga, use Ctrl+F5.

O QUE NÃO MUDA
- inicialização e carregamento de recursos
- firered-library.js
- encontros, colisão, movimento e eventos
- mecânicas do jogo

REVERSÃO
A pasta rollback contém os arquivos da base 0.25.10 necessários para desfazer esta atualização.
