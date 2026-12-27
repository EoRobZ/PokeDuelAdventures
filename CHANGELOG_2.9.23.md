# Changelog — Pokémon World Creator 2.9.23

## Interiores: pontos de ação

- Seleção automática da televisão ao ativar Ponto de ação (E), quando a seleção anterior é uma escada, fundo ou piso.
- Clique no próprio móvel seleciona o objeto; clique em um tile livre adjacente cria o ponto A.
- Associação automática de `tv_news` a objetos reconhecidos como TV/televisão/monitor.
- Seleção de alvo com preferência semântica para evitar atribuir o ponto à escada que estava selecionada anteriormente.
- Sincronização do seletor de objeto e do seletor de evento.
- Eventos sem ponto A permanecem inativos como interação de jogo.

## Biblioteca e navegação

- Rolagem vertical única no painel direito.
- Lista de assets recolhível/expansível.
- Ferramentas do interior recolhíveis/expansíveis.
- Cabeçalho e abas do painel permanecem visíveis durante a rolagem.

## Preservação

- Mantida a integração desacoplada 2.9.22.
- Edições continuam em sidecars próprios; nenhum save é alterado.
