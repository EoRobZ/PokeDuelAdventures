POKÉMON LAÇOS — ALPHA 0.24 | A GEOGRAFIA DOS ECOS
Patch incremental para Alpha 0.23.7 (não é jogo completo).

INSTALAÇÃO
1. Faça uma cópia de segurança da pasta do jogo e do progresso, se possível.
2. Extraia este ZIP na mesma pasta da Alpha 0.23.7 e aceite substituir.
3. Abra index.html. No GitHub Pages, envie todos os arquivos do patch e recarregue a página.
4. Preserve firered-library.js e a pasta sprites. Não é necessário importar a ROM novamente.

O QUE MUDOU
- Onze mapas reconstruídos individualmente: três cidades seguras e oito rotas.
- 11.690 células de mapa (antes 7.200), com dimensões, conexões e percursos específicos.
- Acesso bidirecional com saídas norte, sul, leste e oeste; placas próximas das passagens e indicação no minimapa.
- Clareiras, cercas, caminhos alternativos, travessias, litoral, terreno rochoso, praças e áreas de pesca.
- Novos terrenos e decoração em pixel art, combinados com a biblioteca FireRed já instalada.
- Mercado de Granito, mercado e ginásio de Celeste em posições novas; serviços e diálogos preservados.
- O atlas continua com a arte aprovada e mostra a descrição geográfica e a direção das saídas.
- As localizações das poções escondidas foram adaptadas; segredos já coletados continuam coletados.
- Mantidos os IDs de mapa, as tabelas de encontros, os níveis, as regras de horários e shiny, a fórmula de XP da 0.23.6, a trava após Brock e os saves.
- Se um save antigo estiver em terreno que ficou bloqueado, o jogo reposiciona o personagem para a célula transitável mais próxima.

VALIDAÇÃO
Node: sintaxe dos scripts, busca de caminhos para todas as portas, NPCs, passagens e segredos; todas as células transitáveis conectadas.
Chromium: inicialização com biblioteca real existente, 10 conexões de ida e 10 de volta, conservação da equipe (espécie, nível, XP, IV, EV, HP, shiny, identificador, golpes/PP) e moedas, bloqueio da saída de Granito antes da insígnia, renderização dos 11 mapas, áreas de spawn e pesca, layout mobile simulado. Armazenamento simulado e scripts carregados diretamente.
Não testado: campanha completa, toque físico, GitHub Pages publicado.

LIMITES DESTA ETAPA
Ainda não são elevações de navegação real ou cavernas com novos interiores: penhascos são obstáculos visuais e de colisão. Nenhuma nova espécie, ginásio ou missão foi adicionada. Os novos mapas são uma base revisada para avaliação em jogo. A biblioteca e os edifícios da ROM não são incluídos no ZIP.
