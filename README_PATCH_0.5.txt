POKÉMON — VALE DOS ECOS | ALPHA 0.5

INSTALAÇÃO: extraia este patch sobre a versão 0.4 e substitua os quatro arquivos indicados. Não apague a pasta sprites. O manifesto gerado pelo INDEXAR_SPRITES.bat e as imagens não são incluídos nem sobrescritos. Abra index.html. Use Reiniciar para testar um novo inicial no nível 1; partidas existentes conservam o progresso.

PROGRESSÃO: quatro iniciais no nível 1, máximo nível 100. XP por vitória = nível adversário x 12; requisito = nível atual x 20. Somente o Pokémon ativo que derrota o adversário ganha XP; captura não concede XP. A barra azul aparece na equipe e no lado do jogador na arena. O HP mantém sua barra verde.

ENCONTROS: 151 espécies de Kanto, cada uma associada a um dos cinco habitats. As probabilidades são 70% comum, 24% incomum, 5,5% raro, 0,5% lendário/mítico por encontro, com sorteio uniforme dentro da faixa. Níveis selvagens variam com a raridade e acompanham parcialmente o nível do Pokémon ativo. A margem do Lago Sereno ganhou grama alta. Nenhum mapa adicional.

EQUIPE: máximo de seis; capturas excedentes ficam na reserva. Abra Reserva Pokémon e selecione um integrante para trocar pelo ativo fora da batalha. Esta é uma implementação inicial da reserva, sem PC dedicado.

ASSETS: a lógica de sprite da v0.4 permanece intacta. Os 151 estão disponíveis no catálogo de encontros independentemente de haver um sprite reconhecido; os GIFs são usados quando encontrados, e imagens ausentes usam o indicador provisório. Não tivemos acesso ao acervo completo do usuário.

TESTES: sintaxe JS; cobertura das 151 espécies sem duplicação; limite de nível 100; teste de interface e lógica com HTML/scripts injetados no Chromium (inicial nível 1, duas vitórias, XP, subida de nível, reserva, troca e acesso às cinco áreas). A abertura direta via file:// foi bloqueada no ambiente de teste, portanto não foi possível validar o carregamento real do acervo local nem o salvamento entre sessões nesse teste.
