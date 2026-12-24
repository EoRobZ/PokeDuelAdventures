POKÉMON LAÇOS — Alpha 0.23.1 — Proporções das espécies

Instalação: extraia este ZIP por cima da Alpha 0.23, substituindo os arquivos indicados. Preserve a pasta sprites e firered-library.js. Não precisa reiniciar a campanha. Se publicar o código no GitHub Pages, atualize os arquivos e recarregue a página.

- Escala de batalha e mapa a partir das medidas das 151 espécies (em decímetros), incluindo exceções visuais para corpos longos.
- A escala não é literalmente 1:1: compressão gradual nos grandes e limite mínimo nos pequenos preservam legibilidade.
- Pequeno/Normal/Grande: fatores 0,92/1/1,08, sujeitos aos limites de exibição. Dados antigos sem tamanho usam escala normal.
- O tamanho sorteado para o encontro visível permanece na batalha e na captura. Companheiro e evolução usam a escala da espécie atual. Não alteramos os arquivos GIF.
- A ficha informa a medida de referência da espécie; não confundir comprimento com altura em pé.
- HP, IVs, XP, CP, chances shiny, colisão e save não foram alterados por esta mudança.

Referências das medidas: https://pokesizeup.com/pt/pokemon-heights ; formato dos dados: https://pokeapi.co/docs/v2

Validação: Chromium com a biblioteca FireRed local e scripts carregados diretamente. 151 medidas positivas, Caterpie/Charmeleon em três tamanhos de viewport, escala do companheiro e conservação do tamanho do encontro visível. Sem erros JS nesses testes. A coleção completa de GIFs do usuário e o GitHub Pages não foram testados; margens transparentes diferentes nos GIFs podem exigir calibração específica. A escala dos sprites na ficha e nos menus continua adequada aos respectivos cards.
