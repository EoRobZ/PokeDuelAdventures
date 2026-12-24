POKÉMON LAÇOS — PATCH ALPHA 0.35.0
Vale dos Ecos — identidade visual dos biomas

BASE
Projeto completo recebido em PokeDuelAdventures.rar, identificado como Alpha 0.30.0.
Este patch foi construído sobre essa base real, não sobre arquivos parciais de patches antigos.

O QUE MUDA
- Floresta (mapa 02): pequenos troncos cobertos de musgo e grupos de cogumelos nas bordas da mata.
- Lagos/rios (mapas 03, 08 e 10): juncos e pedras nas margens.
- Cânions e montanhas (mapas 04, 05 e 07): afloramentos minerais em camadas.
- Costa (mapa 09): conchas e fragmentos de madeira clara na areia.
- Vilas/cidades (mapas 00, 06 e 10): pequenos canteiros floridos em áreas de transição.
- Cada detalhe é desenhado proceduralmente, com posição determinística para não piscar.

PRESERVADO
- Layout lógico dos mapas e seus arrays de terreno.
- Colisões, passagens, portas, NPCs, encontros e progressão.
- Grama FireRed e compositor de piso sem alterações.
- HeartGold, cercas, água animada e demais sistemas anteriores.
- Nenhum JSON externo para selecionar ou importar.

ARQUIVOS DO PATCH
- index.html (indicadores e cache-busting)
- world-art.js (composição decorativa por bioma)
- version245.js (versão interna do verificador)
- version.json (manifesto Alpha 0.35.0)

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia da pasta atual.
3. Extraia os quatro arquivos do ZIP na raiz do jogo, ao lado de index.html.
4. Substitua os arquivos existentes.
5. Abra index.html; se necessário, pressione Ctrl+F5.

REVERSÃO
A pasta rollback contém os quatro arquivos originais da base 0.30.0.
Para reverter, copie-os para a raiz e substitua os arquivos atuais.

VALIDAÇÃO REALIZADA
- node --check world-art.js: aprovado.
- node --check version245.js: aprovado.
- Conferência de versão no cabeçalho, central e verificador: 0.35.0.
- Cache-busting atualizado para 0350.
- ZIP testado.

LIMITAÇÃO
A sintaxe e a integridade foram verificadas. O jogo não foi executado num navegador gráfico nesta sessão; a aparência e o desempenho devem ser confirmados no PC.
