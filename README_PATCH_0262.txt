POKÉMON LAÇOS — PATCH 0.26.2
Margens naturais — refinamento ambiental fase 2

BASE
Construído sobre a combinação estável 0.26.1:
- world-art.js da fase HeartGold 0.26.0
- heartgold251.js corrigido pelo hotfix 0.26.1 (grassBase definido e exportado)

MELHORIA
Adiciona pequenos detalhes decorativos nas células de chão comum imediatamente
adjacentes à água: tufos baixos, flores discretas e pedras pequenas. A decoração
é determinística por coordenada para não piscar nem mudar a cada redesenho.

SEGURANÇA
- Não altera células do mapa.
- Não altera colisões, movimento, encontros ou eventos.
- Não altera a grama alta FireRed aprovada nem a função de composição.
- Não altera a biblioteca FireRed nem dados de HeartGold.
- A decoração só é desenhada quando o visual HeartGold está ativo.
- Nenhum JSON externo ou seleção manual é necessário.

INSTALAÇÃO (Windows / index.html local)
1. Feche o jogo.
2. Faça uma cópia da pasta atual 0.26.1.
3. Extraia os arquivos do ZIP na raiz, junto ao index.html.
4. Substitua os arquivos quando solicitado.
5. Abra index.html. Se necessário, use Ctrl+F5.

ARQUIVOS DO PATCH
- index.html (cache-busting dos módulos)
- world-art.js (detalhes de margem)
- heartgold251.js (mantido junto para preservar a API grassBase compatível)
- version.json

REVERSÃO
A pasta rollback contém os quatro arquivos da combinação 0.26.1 conhecida como estável.
Para reverter, copie esses quatro arquivos para a raiz substituindo os atuais.

VALIDAÇÃO REALIZADA
- node --check em world-art.js e heartgold251.js: aprovado.
- Verificada a definição e exportação de HeartGold251.grassBase: aprovado.
- Verificada atualização de cache-busting: 0263.
- ZIP testado.
- Ainda é necessário validar a aparência e a inicialização no navegador local.
