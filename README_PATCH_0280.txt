POKÉMON LAÇOS — PATCH 0.28.0
Grande atualização ambiental — Vale dos Ecos

BASE
Construído diretamente sobre o patch 0.27.0 (Refino Ambiental Abrangente).
Esta atualização consolida um passe visual maior e integrado.

O QUE MUDA
1. CLAREIRAS E TERRENO
   - Agrupamentos de vegetação baixa em vez de detalhes isolados.
   - Composição em pequenos conjuntos com variação de altura e posição.
   - Flores e pedras discretas distribuídas de forma determinística.
   - Evita pintar o piso inteiro de verde; mantém o terreno base.

2. FLORESTA
   - Sombras de solo mais amplas sob as bordas da mata.
   - Vegetação baixa de transição para dar sensação de profundidade.
   - Preserva os sprites/tiles de árvores existentes.

3. TRILHAS
   - Textura mais rica de terra batida, marcas e pequenas irregularidades.
   - Vegetação muito baixa apenas em alguns pontos de borda.
   - Não muda largura, percurso nem colisão das trilhas.

4. ÁGUA
   - Correntes/reflexos animados adicionais e lentos.
   - Combinam com brilhos e espuma introduzidos nas versões anteriores.
   - Não substituem a textura de água nem modificam tiles.

PRESERVADO
- Grama alta FireRed aprovada e compositor de piso.
- Piso HeartGold sob cercas.
- Árvores, edifícios, pontes e assets importados.
- Mapa lógico, colisões, movimento, encontros, eventos e progressão.
- Não exige escolher ou carregar JSON/arquivos externos.

ARQUIVOS DO PATCH
- index.html
- world-art.js
- version.json

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia completa da pasta atual 0.27.0.
3. Extraia os três arquivos deste ZIP na raiz do jogo, junto ao index.html.
4. Substitua os arquivos existentes.
5. Abra index.html. Se necessário, use Ctrl+F5.

REVERSÃO
A pasta rollback contém os arquivos exatos da base 0.27.0.
Para reverter, copie os três arquivos da pasta rollback para a raiz, substituindo os atuais.

VALIDAÇÃO REALIZADA
- node --check world-art.js: aprovado.
- Confirmadas as funções de composição e o novo efeito waterCurrent.
- Cache-busting atualizado para 0280.
- ZIP testado.
- Não foi possível executar o jogo num navegador real nesta etapa; aparência e desempenho precisam ser confirmados no PC.
