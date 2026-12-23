ALPHA 0.4 - ajuste da estrutura do Duel
1. Extraia este patch por cima do projeto, mantendo todos os arquivos de sprites.
2. Abra index.html. O jogo busca primeiro GIFs em sprites/pokemon/ e caminhos convencionais.
3. Para indexar todos os arquivos, inclusive subpastas e nomes fora do padrao, execute INDEXAR_SPRITES.bat na raiz (Windows). Ele cria apenas sprite-manifest.js. Abra novamente o jogo. Se publicar no GitHub Pages, envie tambem esse indice atualizado.
Alternativa: clique em Selecionar pasta pokemon e escolha a pasta sprites/pokemon. O navegador guarda os caminhos relativos para a proxima abertura.
4. Para voltar aos quatro iniciais, use Reiniciar no cabecalho (apaga o progresso da partida, nao os sprites).
O banco atual possui 151 especies de Kanto. Variantes shiny/back e miniaturas identificadas pelo nome sao ignoradas. GIFs tem prioridade; a extensao GIF nao garante que o arquivo tenha multiplos quadros.
Se os arquivos tiverem nomes incomuns que nao correspondam a uma especie ou numero, envie uma captura do interior de sprites/pokemon ou o indice gerado para ajustar o reconhecimento.
