POKÉMON LAÇOS — PATCH 0.26.5
Água viva — fase 4

O QUE MUDA
- Adiciona reflexos pequenos e animados sobre alguns tiles de água.
- O movimento é lento e discreto para não competir com a leitura do mapa.
- Usa a água já existente: não substitui tiles, paleta, margens ou cachoeiras.
- Só ativa quando o modo visual HeartGold está ligado.

O QUE NÃO MUDA
- Não altera mapas, células, colisões, encontros, movimento ou progressão.
- Não altera a grama FireRed aprovada.
- Não altera o piso natural sob cercas.
- Não altera a biblioteca FireRed nem a API HeartGold251.grassBase.

INSTALAÇÃO
1. Feche o jogo.
2. Faça uma cópia da pasta atual 0.26.4.
3. Extraia index.html, world-art.js e version.json na raiz do projeto.
4. Substitua os arquivos.
5. Abra index.html. Se necessário, pressione Ctrl+F5.

REVERSÃO
A pasta rollback contém os arquivos exatos da base 0.26.4 para restaurar.

VALIDAÇÃO
- node --check world-art.js: aprovado.
- Verificada a existência do efeito hgRipple e sua rotina de animação.
- Cache-busting world-art.js atualizado para 0266.
- ZIP testado.
- A aparência e o desempenho precisam ser confirmados no navegador local.
