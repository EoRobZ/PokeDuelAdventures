POKÉMON LAÇOS — Alpha 0.23.4 | Atlas dos Ecos
Base necessária: Alpha 0.23.3

INSTALAÇÃO
1. Faça backup da pasta atual, se possível.
2. Extraia este ZIP sobre a pasta do jogo, aceitando substituir os arquivos.
3. Abra index.html normalmente. No GitHub Pages, publique os arquivos e a pasta assets/atlas234/ mantendo a estrutura; atualize a página para evitar cache antigo.
4. Abra Exploração > Mapa regional.
Não substitui firered-library.js, sprites, save, motor de batalha ou os dados de encontro.

NOVO ATLAS
- Ilustração regional original em PNG, 1774 x 887, sem rotas, legendas ou estados gravados nela. A interface segue o conceito verde/dourado aprovado; a paisagem foi recriada em versão limpa para permitir interatividade real.
- 18 marcadores independentes: 11 áreas existentes, sete destinos futuros (seis cidades e a Liga).
- O local atual pulsa em dourado; áreas visitadas são reconhecidas pelo histórico S.visited23 já usado pelo jogo. Traços dourados ligam áreas adjacentes registradas como visitadas; caminhos disponíveis são tracejados, e bloqueados/futuros ficam neutros.
- Insígnias de Brock e Misty são indicadas conforme o save; regiões futuras continuam não jogáveis.
- Seleção por marcador ou lista, painel de níveis e espécies por horário, serviços das cidades e requisitos de acesso. Selecionar não teletransporta nem modifica a campanha.
- Zoom +/-, Ajustar para visão completa e Atual para voltar à posição real. Deslize horizontalmente no mapa ampliado no celular. Animação reduzida conforme preferência do sistema.
- Faixas ilustradas na lista derivadas do conceito aprovado, sem textos de estado fixos.
- Remove o rótulo técnico FireRed do cabeçalho dos menus comuns.

TESTES
Chromium, carregamento dos scripts reais em página de teste com armazenamento simulado e PNGs locais embutidos apenas no teste: 18 pontos e linhas, seleção de área atual/visitada/bloqueada/futura, preservação do estado após seleção, atualização do progresso e das duas insígnias, fechamento e reabertura, mochila, zoom e layout sem transbordamento horizontal externo em 390x844, 844x390, 1200x800 e 1440x1000. Sem erros JavaScript registrados.
Limites: o histórico de visitas anteriores à versão que começou a registrá-las não é inferido. O desenho regional é conceitual para as áreas ainda não construídas. Não testado em aparelho físico ou na publicação real do GitHub Pages.
