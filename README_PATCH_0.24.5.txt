POKÉMON LAÇOS — Alpha 0.24.5 · Central de Atualizações
Base necessária: Alpha 0.24.4.

Instale na raiz do projeto, substituindo index.html e preservando as pastas. Publique os quatro arquivos de código/manifesto junto com o restante do jogo (GitHub Pages ou outro servidor HTTP/HTTPS). O version.json deve ficar ao lado do index.html.

A abertura consulta version.json automaticamente, sem cache, e permite nova consulta manual. Ao retornar à aba após 60 segundos, tenta consultar de novo. Com versão mais recente, oferece recarregar a página, mantendo o endereço, os parâmetros de campanha e o localStorage. Não baixa patches ZIP nem força atualização. Sem rede ou em file://, a partida segue normalmente. Não altera save, regras, sprites ou mapas.

Em cada lançamento futuro: atualize a constante CURRENT em version245.js, o texto de versão de index.html e o manifesto version.json; altere os parâmetros v dos scripts/CSS modificados. Publique todos os arquivos da versão e, idealmente, o manifesto por último. O verificador informa a versão do manifesto; não certifica a integridade de todos os assets nem contorna um service worker que sirva uma versão antiga. Instalações em outra URL não consultam o repositório remoto automaticamente.
