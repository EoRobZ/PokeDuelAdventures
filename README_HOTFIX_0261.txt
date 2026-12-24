POKÉMON LAÇOS — HOTFIX 0.26.1
Corrige o erro confirmado no Console:
TypeError: HeartGold251.grassBase is not a function

CAUSA
O world-art.js da versão 0.26.0 chama HeartGold251.grassBase(...) ao compor a grama,
mas heartgold251.js não expunha essa função no objeto público. A implementação
foi adicionada e exportada corretamente.

INSTALAÇÃO
1. Feche o jogo.
2. Extraia este ZIP na raiz da pasta do jogo, ao lado de index.html.
3. Substitua index.html, heartgold251.js e version.json.
4. Abra index.html novamente. Se necessário, pressione Ctrl+F5.

NÃO substitua world-art.js neste hotfix: ele permanece como está na 0.26.0.
Não apague assets, sprites, firered-library.js nem outros recursos.

VALIDAÇÃO
- node --check heartgold251.js aprovado.
- Confirmada definição e exportação de grassBase.
- index.html atualizado para cache-busting 0262.
- ZIP testado.
