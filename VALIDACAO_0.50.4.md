# Validação técnica — Pokémon Laços 0.50.4

Validação automatizada realizada sobre a cópia de trabalho completa da versão 0.50.3, com os arquivos do patch aplicados.

## Resultados

- `node --check` nos oito arquivos JavaScript alterados: aprovado.
- Carregamento dos scripts do `index.html` em Chromium headless: aprovado, sem exceções de página.
- Movimento externo fracionário: aprovado; a posição muda continuamente sem arredondamento por tile.
- Movimento diagonal: aprovado; vetor normalizado e deslocamento contínuo em X/Y.
- Teclado mantido pressionado: aprovado; deslocamento contínuo por frames.
- Analógico por pointer: aprovado; direção e intensidade variáveis, sem snap para oito direções.
- Colisão com parede: aprovado; jogador para no limite da área de colisão sem atravessar o tile sólido.
- Interior narrativo: aprovado; movimento contínuo e posição lógica sincronizada.
- Interior comum: aprovado; movimento contínuo e colisão do cenário preservada.
- Companheiro: aprovado; posição visual acompanha suavemente o protagonista.
- Ponto A da televisão: aprovado em teste de entrada real por teclado; o botão de interação habilita ao chegar ao alcance e `E` abre o diálogo do jornal.
- Transição de mapa personalizado: aprovada; a conexão existente para o mapa personalizado foi preservada.
- Bloqueio de rota por insígnia: aprovado; sem a Insígnia Cascata, a passagem para Porto dos Ecos permanece bloqueada.
- Console/page errors nos testes finais de movimento e interação: nenhum.

## Escopo não coberto

Os testes foram executados em navegador automatizado com os arquivos locais da base. Ainda é necessário conferir na instalação do usuário a sensação de velocidade no teclado/controle físico, o comportamento do companheiro em trajetos longos com obstáculos e a apresentação visual em diferentes resoluções.
