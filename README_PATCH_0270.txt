POKÉMON LAÇOS — PATCH 0.27.0
Refino ambiental abrangente

OBJETIVO
Esta atualização é um passe visual mais amplo, não apenas um pequeno detalhe isolado.
Ela reúne melhorias de ambiente em terreno, trilhas, floresta e água, mantendo a
identidade visual FireRed + HeartGold que estamos construindo.

O QUE MUDA
1. TERRENO / CLAREIRAS
   - Pequenos tufos de vegetação distribuídos de forma irregular em áreas abertas.
   - Flores e pedras discretas em pontos selecionados.
   - A distribuição é determinística por coordenada para não piscar entre redesenhos.

2. TRILHAS
   - Textura de terra mais rica, com pequenas marcas e variações de superfície.
   - Detalhes discretos nas laterais para reduzir a aparência chapada.
   - Não muda a largura nem o percurso das trilhas.

3. FLORESTA
   - Mantém sombras suaves nas bordas da mata.
   - Vegetação baixa complementa as transições entre árvores e áreas abertas.

4. ÁGUA
   - Reflexos mais frequentes, mas ainda suaves.
   - Novos brilhos alongados e lentos.
   - Espuma/ondulação mais presente em trechos selecionados das margens.

O QUE NÃO MUDA
- Grama alta FireRed aprovada e sua composição de piso.
- Piso HeartGold sob cercas.
- Tiles/células do mapa, colisões, movimento, encontros, eventos e progressão.
- Biblioteca FireRed e API HeartGold251.
- Recursos externos e necessidade de seleção/importação manual.

ARQUIVOS DO PATCH
- index.html
- world-art.js
- version.json

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia da pasta atual 0.26.6.
3. Extraia os três arquivos na raiz do projeto, ao lado do index.html.
4. Substitua os arquivos.
5. Abra index.html. Se necessário, use Ctrl+F5.

REVERSÃO
A pasta rollback contém os arquivos exatos da base 0.26.6.
Para reverter, copie os três arquivos da pasta rollback para a raiz.

VALIDAÇÃO
- node --check world-art.js: aprovado.
- Verificada a existência das rotinas meadowDetail, pathWear e waterGlint.
- Cache-busting atualizado para 0270.
- ZIP testado.
- O resultado visual e o desempenho ainda precisam ser confirmados no navegador local.
