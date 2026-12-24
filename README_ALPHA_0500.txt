POKÉMON LAÇOS — PATCH ALPHA 0.50.0
Transformação ambiental dos biomas

BASE
Construído sobre a Alpha 0.38.0, com a identidade dos biomas já aprovada.

ESCOPO
O projeto contém 11 mapas geográficos autorais, com biomas definidos em Geography24.
Este patch aplica uma nova camada de composição visual a esses biomas sem alterar
a geometria lógica dos mapas.

MELHORIAS POR AMBIENTE
- Aurora / vilarejos: canteiros baixos, flores agrupadas e pequenas variações de piso.
- Pradarias: agrupamentos de vegetação e flores com distribuição irregular.
- Floresta: troncos caídos maiores, musgo e pequenos fungos.
- Lagos e rios: juncos em grupos, pedras em camadas e detalhes de margem.
- Cânions e montanhas: afloramentos rochosos em camadas, faces minerais e cascalho.
- Litoral: madeira à deriva, conchas e pedras claras.
- Porto: canteiros e detalhes de margem em áreas seguras.

IMPLEMENTAÇÃO
- Nova passagem de arte determinística, executada sobre os mapas reais.
- A decoração é desenhada somente em células 'plain'.
- Evita locais imediatamente adjacentes a obstáculos quando a composição exige espaço.
- Não modifica os arrays do mapa nem seus tipos de célula.
- Não altera rotas, portais, NPCs, eventos, encontros, colisões ou progressão.
- Mantém grama FireRed, piso HeartGold sob cercas e módulos de compatibilidade.

ARQUIVOS
- index.html
- world-art.js
- version245.js
- version.json

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia completa da pasta atual Alpha 0.38.0.
3. Extraia os quatro arquivos do patch na raiz, junto ao index.html.
4. Substitua os arquivos existentes.
5. Abra index.html e pressione Ctrl+F5.

REVERSÃO
A pasta rollback contém os quatro arquivos exatos da base Alpha 0.38.0.
Copie-os para a raiz para retornar à versão anterior.

VALIDAÇÃO REALIZADA
- node --check world-art.js: aprovado.
- node --check version245.js: aprovado.
- Indicadores de versão, verificador interno e cache atualizados para 0.50.0.
- ZIP testado.
- Não houve execução em navegador real nesta etapa; aparência, colisões percebidas e
  desempenho precisam ser conferidos no jogo local.
