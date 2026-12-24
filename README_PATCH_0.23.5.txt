POKÉMON LAÇOS — Alpha 0.23.5 | Abertura, Atlas e Captura
Base necessária: Alpha 0.23.4 (Atlas dos Ecos)

INSTALAÇÃO
- Faça backup da pasta do jogo.
- Extraia este ZIP sobre a Alpha 0.23.4, substituindo os arquivos solicitados.
- Mantenha assets/atlas234/region.png e os demais arquivos da versão anterior.
- No GitHub Pages, publique todos os arquivos alterados e assets/atlas235/.
- Não substitui a biblioteca FireRed, GIFs ou o save.

NOVIDADES
- Atlas: hover preserva a imagem de cada rota; brilho leve, sem deslocamento. Marcadores crescem 10% pelo centro sem mudar a posição. Treze ícones SVG originais de locais, reutilizados conforme o bioma, inclusive no painel de detalhes. Progresso e seleção continuam independentes.
- Abertura: reutiliza a ilustração regional aprovada em tela cheia, com menu HTML funcional, composição responsiva, moldura, título dourado, partículas suaves, dados da campanha salva. Tema musical sintetizado opcional e controles de música na abertura, mantendo a preferência anterior. Não inclui uma nova ilustração do treinador.
- Captura: após a animação e confirmação da captura, grava o Pokémon e abre sua ficha individual real, com seis IVs, potencial, CP, nível, natureza, habilidades, golpes e destino (equipe ou reserva). O jogador pode continuar a jornada pelo botão de fechamento. Não refaz sorteio de IVs, shiny ou tamanho. Falhas mantêm a batalha e não abrem ficha. Chances de captura inalteradas.

VALIDAÇÃO
- Sintaxe JS verificada com Node.
- Chromium com scripts reais carregados diretamente, armazenamento simulado e recursos gráficos locais embutidos apenas para teste: layout da abertura em 1440x900, 390x844 e 844x390; preservação de background no hover; coordenadas do marcador antes/depois do hover idênticas; captura com vaga e com equipe cheia, shiny encaminhado à reserva, IV e CP preservados, save efetuado antes da ficha, falha sem abrir ficha, fechamento e abertura posterior de ficha normal. Sem erros JavaScript registrados nos cenários testados.
- Ainda não validado em celular físico, publicação GitHub Pages ou audição do tema musical em aparelho real. O tema é sintetizado, não uma gravação profissional.
