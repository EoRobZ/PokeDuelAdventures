POKÉMON LAÇOS — PATCH 0.38.0
Composição avançada dos biomas — Vale dos Ecos

BASE
Construído sobre a Alpha 0.35.0 (Identidade dos Biomas).

EVOLUÇÃO VISUAL
Esta etapa amplia a composição ambiental com agrupamentos maiores e específicos por bioma:
- Floresta: galhos caídos, musgo e pequenos conjuntos de vegetação de sub-bosque.
- Lagos e rios: juncos mais variados e pedras de margem.
- Montanhas/cânions: formações rochosas em camadas e faces minerais.
- Litoral: madeira à deriva, conchas e marcas de areia.
- Vilarejos: canteiros baixos com flores agrupadas.

SEGURANÇA
- A decoração é desenhada somente em células de chão 'plain'.
- Evita células vizinhas a obstáculos, água, trilhas ou áreas congestionadas.
- Não altera mapas lógicos, tiles, colisões, movimento, encontros ou progressão.
- Mantém a grama FireRed e o piso HeartGold já aprovados.
- Não exige arquivos JSON externos nem seleção manual.

ARQUIVOS
- index.html
- world-art.js
- version245.js
- version.json

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia da pasta atual Alpha 0.35.0.
3. Extraia os quatro arquivos na raiz do jogo, substituindo os existentes.
4. Abra index.html e pressione Ctrl+F5.

REVERSÃO
A pasta rollback contém os quatro arquivos da Alpha 0.35.0 para restauração.

VALIDAÇÃO
- node --check world-art.js: aprovado.
- node --check version245.js: aprovado.
- Indicadores de versão e cache atualizados para 0.38.0.
- ZIP testado.
- A aparência final e a performance precisam ser confirmadas no navegador local.
