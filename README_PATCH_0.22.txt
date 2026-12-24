POKÉMON LAÇOS — ALPHA 0.22 — ARENAS E EFEITOS
Base necessária: Alpha 0.21.1 (correção do mercado).

INSTALAÇÃO
Faça uma cópia da pasta do jogo. Extraia este ZIP sobre a pasta atual e aceite substituir os arquivos. Preserve a biblioteca FireRed, a pasta de sprites e os demais arquivos existentes. Não é necessário reimportar a ROM ou reiniciar a campanha. No GitHub Pages, publique os arquivos modificados mantendo os mesmos caminhos e atualize a página.

NOVIDADES
- Oito fundos ilustrados em pixel art, cada um em WebP sem perda, 768 x 512 pixels: campo, floresta, lago, região rochosa, laboratório, ginásio, caverna e noite.
- Campo (Rota 01), floresta (Rota 02), lago (Rota 03), rochas (Rotas 04 e 05), laboratório (duelo inicial), ginásio (Brock). Caverna e noite estão incluídos e preparados no CSS; ainda não há um ambiente interno de caverna ou ciclo noturno jogável que os acione.
- Novo layout da batalha, com barra de vida por faixa de HP, ações agrupadas, efeitos de golpe dos 18 tipos, indicadores de dano, erro, imunidade e crítico. Preserva a lógica existente, PP, chances de captura e GIFs animados.
- Animação de captura preservada, com suporte ao ícone da Pokébola da biblioteca local.
- Layout responsivo, opção de movimento reduzido do sistema respeitada nos novos efeitos dos golpes.

ARTE E LICENÇAS
Os oito fundos foram gerados especialmente para o projeto e não foram extraídos de ROMs ou baixados de repositórios. O patch não contém ROMs nem biblioteca de gráficos extraídos. Nenhum asset externo foi incorporado nesta atualização; os efeitos são implementados no próprio código. Referências para pesquisa posterior: https://pixel-boy.itch.io/ninja-adventure-asset-pack e https://github.com/sparklinlabs/superpowers-asset-packs (CC0 conforme seus autores).

VALIDAÇÃO
Sintaxe dos três scripts alterados/novos verificada com Node. Testes Chromium em página com scripts e CSS incorporados e armazenamento simulado: turnos, consumo de PP, 18 tipos de efeito, captura bem-sucedida e falha, responsividade vertical/horizontal, seleção de fundos por rota, Brock e rival, retorno ao mapa. Sem exceções de JavaScript nos testes. Não testado em aparelho físico, GitHub Pages ou com a coleção completa de GIFs do usuário.
