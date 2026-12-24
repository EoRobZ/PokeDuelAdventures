POKÉMON LAÇOS — ALPHA 0.30.0
Grande revisão visual — Vale dos Ecos

ESTA É UMA ATUALIZAÇÃO VISUAL MAIS ABRANGENTE.
Ela aumenta de forma perceptível a presença dos detalhes de ambiente, sem trocar
o motor do mapa ou os recursos-base já aprovados.

MUDANÇAS
1. CLAREIRAS E GRAMADOS BAIXOS
   - Vegetação em agrupamentos maiores e mais legíveis.
   - Conjuntos de tufos com variação de tamanho e posição.
   - Flores e pequenas pedras integradas aos agrupamentos.
   - Sombra de contato para assentar a vegetação no chão.

2. FLORESTAS
   - Sombras de solo mais amplas e visíveis nas bordas.
   - Vegetação baixa complementar para transições mais naturais.
   - Preserva as árvores e seus sprites existentes.

3. TRILHAS
   - Mais grãos e marcas de terra batida por tile.
   - Variação de cor e pequenas marcas de desgaste.
   - Detalhes de borda pontuais, sem mudar largura ou caminho.

4. ÁGUA
   - Mantém reflexos, correntes e espuma das etapas anteriores.
   - Mantém as texturas originais e não muda a geometria da água.

COMPATIBILIDADE / PRESERVAÇÃO
- Mantém a grama alta FireRed e o piso natural HeartGold sob cercas.
- Não altera mapa lógico, colisões, movimento, encontros, eventos ou progressão.
- Não altera biblioteca FireRed, dados de campanha ou sprites de personagens.
- Atualiza os indicadores para ALPHA 0.30.0 (cabeçalho e central).
- Não exige selecionar ou carregar JSON externo.

ARQUIVOS
- index.html
- world-art.js
- version245.js
- version.json

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia completa da pasta atual 0.28.1.
3. Extraia os arquivos deste ZIP na raiz, junto ao index.html.
4. Substitua os arquivos existentes.
5. Abra index.html e pressione Ctrl+F5.

REVERSÃO
A pasta rollback contém os arquivos da combinação 0.28.1.
Para reverter, copie os arquivos de rollback para a raiz substituindo os atuais.

VALIDAÇÃO
- node --check world-art.js: aprovado.
- node --check version245.js: aprovado.
- Verificada atualização dos números e cache-busting para 0300.
- ZIP testado.
- Não houve execução em navegador real nesta etapa; aparência e desempenho devem
  ser conferidos no PC antes de considerar a versão estável.
