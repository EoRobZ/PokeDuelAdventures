POKÉMON LAÇOS — PATCH 0.25.8
Grama FireRed sem piso verde duplicado + base HeartGold consistente

INSTALAÇÃO
1. Faça uma cópia da pasta atual do projeto.
2. Extraia o conteúdo deste ZIP diretamente na raiz da pasta PokeDuelAdventures
   (a mesma pasta onde está o index.html).
3. Substitua os arquivos quando o sistema perguntar.
4. Publique/sincronize os quatro arquivos da raiz: index.html, world-art.js,
   heartgold251.js e version.json.
5. No navegador, faça recarga forçada (Ctrl+F5).

O QUE FOI CORRIGIDO
- A causa estava na ordem do renderizador: WorldArt desenhava o metatile FireRed
  de grama antes de o HeartGold assumir a camada de terreno.
- Agora, quando o HeartGold está ativo, a folhagem FireRed é extraída como camada
  transparente e é composta sobre o mesmo tile de chão HeartGold usado nas células
  comuns do mapa.
- Isso elimina a base verde duplicada/retangular sem remover a grama alta aprovada.
- A mudança é aplicada ao renderizador comum, portanto vale para todos os mapas
  que usam WorldArt; não altera matriz de colisão, encontros, movimento ou eventos.
- A biblioteca HeartGold existente continua incorporada em heartgold251-data.js;
  não é necessário importar JSON nem selecionar arquivos externos.

REVERSÃO
A pasta rollback contém as quatro versões originais correspondentes ao projeto
enviado pelo usuário. Para reverter, copie os quatro arquivos de rollback para a
raiz do projeto, substituindo os atuais.

VALIDAÇÃO REALIZADA
- node --check em world-art.js e heartgold251.js: aprovado.
- Conferência dos caminhos e versões dos scripts no index.html: aprovado.
- ZIP testado após geração.
- Não foi possível executar o jogo em navegador real neste ambiente; validar
  visualmente no mapa após publicar.
