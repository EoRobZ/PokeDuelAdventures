POKÉMON LAÇOS — PATCH 0.25.10
Correção do erro de inicialização identificado no Console.

ERRO CONFIRMADO
ReferenceError: m is not defined
  at drawGrassWithoutFloor (world-art.js?v=0258:35:74)

CAUSA
A função drawGrassWithoutFloor consultava a variável m (modo HeartGold),
mas m não era recebido como argumento. Isso interrompia o desenho do mapa
durante a inicialização e impedia a tela de recursos de concluir a preparação.

CORREÇÃO
- A função agora recebe o parâmetro m.
- A chamada no renderizador ground() encaminha o modo m.
- Mantém a composição FireRed + HeartGold da versão 0.25.8.
- Atualiza o cache-busting do world-art.js para 0260.
- Não altera progresso, mapas, encontros, colisões, sprites ou biblioteca FireRed.
- Não requer ROM, JSON ou seleção manual de recursos.

INSTALAÇÃO (abrindo pelo index.html no PC)
1. Feche a aba/janela do jogo.
2. Extraia os três arquivos da raiz deste ZIP para a pasta principal do jogo,
   substituindo index.html, world-art.js e version.json.
3. Abra novamente o index.html.
4. Se o navegador mantiver a página antiga, pressione Ctrl+F5.

REVERSÃO
A pasta rollback contém index.html e world-art.js exatos do patch 0.25.8.
Copie os dois de volta para a raiz se precisar desfazer esta correção.

VALIDAÇÃO
- node --check world-art.js: aprovado.
- Conferência da assinatura e da chamada da função: aprovado.
- ZIP testado após geração.
- O jogo ainda precisa ser aberto localmente para validar a inicialização real.
