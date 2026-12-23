# Pokémon — Vale dos Ecos | Alpha 0.1.1

Protótipo independente de RPG de fã, sem cartas. Extraia o ZIP e abra `index.html` no Chrome, Edge ou Firefox. Não necessita de instalação ou internet. Também pode ser publicado em um repositório separado no GitHub Pages, com `index.html` na raiz.

## Controles
- WASD ou setas para caminhar; E para falar com NPCs adjacentes.
- Botões direcionais e Interagir para telas de toque.
- Escolha um parceiro, explore a grama alta, capture Pokémon, enfrente Lia e depois Brock.
- A Prof. Íris cura a equipe; o mercador vende 3 Pokébolas e uma poção por 30 moedas.
- Clique em um membro saudável da equipe fora das batalhas para torná-lo ativo.
- O jogo salva automaticamente fora de batalhas no armazenamento local. Durante uma batalha, recarregar volta ao último progresso salvo. O armazenamento local em arquivos abertos diretamente depende do navegador.

## Estrutura
- index.html: interface
- style.css: identidade visual e responsividade
- game.js: mapa, movimentação, colisões, encontros, combate, captura, XP e salvamento
- sprites/: imagens dos Pokémon. Os quatro PNG originais de 96×96 foram movidos sem reamostragem.
- assets/: arena SVG e arte de Brock (esta última ainda não utilizada).

## Adicionar sprites
Copie as imagens de todos os Pokémon para a pasta `sprites/`, na raiz do projeto. Para os quatro Pokémon já cadastrados, o jogo utiliza `sandshrew.png`, `meowth.png`, `rhyhorn.png` e `caterpie.png`. Para os demais, mantenha os nomes originais se já tiver um acervo pronto; o cadastro e a associação de arquivos serão feitos na próxima etapa. Adicionar uma imagem à pasta não adiciona automaticamente uma espécie ao jogo. O salvamento continua usando a mesma chave da versão 0.1.

## Limites conhecidos
O ZIP consolidado mais recente do Duel não estava disponível; o protótipo reaproveita assets do HTML anterior e recria o código de RPG. Apenas quatro espécies nesta versão, um golpe por espécie, IA simples, multiplicadores elementais preliminares, sem evolução, multiplayer, áudio ou animações de sprites direcionais completas. Mapa desenhado em Canvas, com 30 × 18 células. Números e nome provisórios. A sintaxe JS foi verificada com Node; o navegador de teste bloqueou navegação por política do ambiente, portanto não houve validação visual ou funcional completa em navegador.

Projeto de fã não oficial; Pokémon e seus personagens pertencem aos respectivos titulares. A publicação pública deve considerar direitos de propriedade intelectual.
