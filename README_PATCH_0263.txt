POKÉMON LAÇOS — PATCH 0.26.3
Piso natural sob cercas

O QUE CORRIGE
A arte da cerca desenhava o piso chamando RomArt14.draw(...), que colocava o
tile de chão legado FireRed por baixo de cada segmento. No modo HeartGold isso
criava a mancha/retângulo verde visível na captura.

AGORA
- Quando HeartGold está ativo e grassBase está disponível, a cerca usa o mesmo
  piso HeartGold usado na composição da grama.
- Quando HeartGold não está ativo, mantém exatamente o desenho FireRed anterior.
- A arte de madeira da cerca permanece inalterada.
- Não altera mapa, colisões, movimento, encontros ou progressão.
- Não altera a grama alta aprovada.

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia da pasta atual 0.26.2.
3. Extraia index.html, geography-art24.js e version.json na raiz do jogo.
4. Substitua os arquivos.
5. Abra index.html. Se necessário, Ctrl+F5.

REVERSÃO
A pasta rollback contém index.html e geography-art24.js da base 0.26.2.

VALIDAÇÃO
- node --check geography-art24.js: aprovado.
- Verificada a chamada HeartGold251.grassBase com proteção/fallback.
- Cache atualizado para geography-art24.js?v=0264.
- ZIP testado. Resultado visual precisa ser confirmado no navegador.
