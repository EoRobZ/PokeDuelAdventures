# Pokémon World Creator 2.9.23 — interação e navegação de interiores

A versão 2.9.23 é cumulativa sobre a 2.9.22. Ela corrige o fluxo de pontos de ação em interiores e torna a Biblioteca de Assets mais fácil de navegar.

## O que mudou

- O painel direito do Editor Visual agora tem uma única rolagem vertical principal; a lista de assets não cria uma segunda área de rolagem que prende os controles.
- A lista de assets e as ferramentas do interior podem ser recolhidas e expandidas para liberar espaço.
- Ao ativar **Ponto de ação (E)**, o Creator identifica e seleciona automaticamente uma televisão no cômodo quando a seleção anterior era uma escada, fundo ou piso.
- Ao clicar diretamente sobre um móvel, o Creator o seleciona e orienta a marcar o tile livre adjacente.
- Ao marcar uma célula ao lado da televisão, o Creator associa automaticamente o evento **Jornal da TV** (`tv_news`). Outros objetos podem continuar usando os eventos configuráveis.
- A seleção do objeto e do evento fica sincronizada com os controles; a lista também indica quando um objeto já tem ponto A e qual evento está associado.
- Um evento configurado sem ponto A não transforma um asset decorativo em alvo de diálogo genérico.
- O salvamento continua usando o sidecar `mapas-interiores45.js`; não reescreve `chapter20.js`, `geography24.js` ou `interiors.js`.

## Instalação

1. Feche o Pokémon World Creator e o Pokémon Laços.
2. Faça uma cópia da pasta principal do World Creator.
3. Extraia este ZIP sobre a pasta principal do **Pokémon World Creator**, substituindo os arquivos solicitados.
4. Abra o Creator e selecione a pasta do Pokémon Laços que você usa normalmente.
5. Abra a casa de Vila Aurora na lista de interiores. A TV deverá aparecer selecionada automaticamente quando você ativar **Ponto de ação (E)**, caso a seleção anterior seja uma escada.

Este ZIP atualiza o programa Creator. O ajuste dos dados da TV no jogo está no pacote separado `Pokemon_Lacos_PATCH_0.50.1_TV_ACTION_POINT.zip`.

## Compatibilidade e preservação

- Base do Creator: 2.9.22.
- Pokémon Laços reconhecido: 0.50.0 e 0.50.1, campanha 2.3.
- Não altera saves, mapas, geografia, sprites, ROMs ou o Asset Vault.
- Não substitui o baseline oficial 0.50.1 usado pela migração segura.
