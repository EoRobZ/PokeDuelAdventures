POKÉMON LAÇOS — HOTFIX 0.25.9
Recuperação da biblioteca FireRed necessária na inicialização.

CAUSA IDENTIFICADA
A tela “Configure os recursos necessários para começar sua aventura” é exibida
quando RomArt14.enabled() não encontra a biblioteca FireRed incorporada.
O patch 0.25.8 atualizou o index.html, mas não levou junto firered-library.js.
Se o arquivo não estava presente/publicado no destino, a inicialização entende
que os recursos FireRed estão ausentes.

INSTALAÇÃO
1. Extraia este ZIP na raiz do projeto, junto do index.html.
2. Substitua index.html.
3. Adicione/substitua firered-library.js.
4. Publique os dois arquivos no mesmo diretório do index.html no GitHub Pages.
5. Confirme que o arquivo publicado existe em /firered-library.js.
6. Faça Ctrl+F5.

IMPORTANTE
Este hotfix não pede ROM, JSON, pasta de sprites ou seleção manual.
A biblioteca FireRed vem incorporada no firered-library.js.
Mantenha também os arquivos de recursos originais do projeto; este ZIP é um
hotfix, não uma distribuição completa do jogo.
