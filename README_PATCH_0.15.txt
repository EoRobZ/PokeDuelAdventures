VALE DOS ECOS — ALPHA 0.15 | FIRERED NATIVE
Base: Alpha 0.14.1. Faça backup da pasta e dos saves antes de atualizar.

1. Extraia este ZIP por cima da pasta da Alpha 0.14.1, aceitando substituir os arquivos.
2. Abra index.html no mesmo navegador e na mesma pasta que usava antes.
3. Clique em Biblioteca FireRed (ou Importar FireRed) e selecione novamente sua ROM .gba original BPRE, revisão 1.1, CRC32 84EE4776. Isso amplia a biblioteca anterior.
4. Use Salvar biblioteca em arquivo para guardar um backup JSON privado. A biblioteca normalmente é carregada automaticamente pelo IndexedDB/localStorage; se o navegador limpar seus dados, restaure o JSON ou importe a ROM novamente. O JSON não inclui saves da campanha. Não o redistribua.

NOVIDADES
- FireRed como identidade principal: retirada da alternância entre arte original e importada. Há fallback técnico quando a biblioteca está ausente ou incompleta.
- 80 conjuntos de sprites de personagens/objetos na revisão 1.1, incluindo Red, Leaf, NPCs e objetos. Escolha de treinador/treinadora no painel da biblioteca.
- 151 espécies de Kanto: frente e costas, normal e shiny (604 imagens locais). A biblioteca anterior de GIFs não é apagada; os sprites nativos têm prioridade quando disponíveis.
- 9 mapas e interiores extraídos para galeria. Centro, loja e ginásio nativos são jogáveis; abrigo reutiliza o Centro. Colisões internas baseadas nos dados da ROM. Os dois mapas externos do Vale continuam com seus layouts e mecânicas; a galeria não é uma nova campanha Kanto.
- Construções nativas amostradas de Viridian, terreno/grama original e sinalização nativa.
- Modo de campanha, equipe, inventário, evoluções e motor de batalha mantidos.

COMPATIBILIDADE E TESTES
ROM BPRE 1.1 real testada: 80 conjuntos, 151 espécies e 9 mapas/interiores extraídos; transições, equipe, centro, loja, ginásio, sprites de costas e shiny em batalha verificados em Chromium com arquivos incorporados e armazenamento simulado. A navegação HTTP/file convencional foi bloqueada no ambiente de teste, logo persistência IndexedDB no navegador do usuário ainda deve ser validada. A revisão 1.0 mantém suporte inicial a terrenos e leitura de sprites de batalha via cabeçalho, mas a expansão de personagens e interiores foi validada somente na revisão 1.1. Não inclui ROM, imagens extraídas, músicas, sons ou código do jogo original. Use cópia que tenha direito de utilizar.

REFERÊNCIAS DE FORMATO
https://github.com/pret/pokefirered (estrutura de mapas e ObjectEventGraphicsInfo)
https://www.pokecommunity.com/threads/the-offset-reference-please-contribute.369324/ (tabelas de sprites)
https://voliol.neocities.org/articles/genIIIpalettes (paletas da geração III)
