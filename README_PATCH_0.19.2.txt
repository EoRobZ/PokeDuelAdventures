VALE DOS ECOS — ALPHA 0.19.2 — INICIALIZAÇÃO FIRERED
Base: Alpha 0.19.1. Extraia sobre a pasta atual, substituindo os arquivos do patch.

O mapa antigo não é desenhado durante a inicialização. A tela de abertura fica visível apenas enquanto a biblioteca FireRed é carregada; a campanha é exibida quando o mapa nativo estiver pronto. A movimentação e os encontros são bloqueados durante esse processo. Se não houver biblioteca, a tela de abertura permite configurar ou restaurar uma cópia, sem exibir o mapa antigo.

Mantenha seu arquivo firered-library.js pessoal já instalado na raiz do projeto. Este patch NÃO contém nem substitui esse arquivo, a ROM, os sprites ou os saves. Se você ainda não instalou a biblioteca, use a exportação “Exportar biblioteca para instalação” no menu FireRed do jogo local; salve firered-library.js junto de index.html. O mesmo nome e caminho são usados online. Somente disponibilize publicamente recursos para os quais possua autorização. Para uso sem redistribuição pública, cada navegador pode importar sua própria ROM uma vez e guardar os recursos localmente.

GitHub Pages: publique os arquivos de código deste patch e atualize a página com Ctrl+F5. Se não houver biblioteca legalmente disponibilizada no endereço nem cache local, a tela de configuração será necessária. O navegador sempre precisa de algum tempo para ler e decodificar as imagens; o que foi removido é o mapa antigo durante a espera.

Testes: sintaxe JS e Chromium com scripts injetados, biblioteca real já instalada, biblioteca ausente e IndexedDB sem resposta. A primeira renderização do mapa ocorreu somente com FireRed ativo. Navegação HTTPS bloqueada no ambiente de teste; GitHub Pages não foi alterado nem validado diretamente.
