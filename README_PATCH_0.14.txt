VALE DOS ECOS — Alpha 0.14 / ROM Engine experimental
Base: Alpha 0.13 (patch Prados e Assets instalado).

INSTALAÇÃO
1. Faça uma cópia de segurança da pasta atual do jogo.
2. Extraia este ZIP por cima da Alpha 0.13, aceitando substituir os arquivos.
3. Abra index.html ou execute IMPORTAR_ROM_FIRERED.bat.
4. Clique em ROM FireRed no cabeçalho (ou Importar gráficos FireRed na seleção inicial).
5. Selecione sua própria ROM .gba de FireRed em inglês, versão 1.0.
6. Se a importação for bem-sucedida, feche o painel para voltar ao jogo.

COMPATIBILIDADE
- FireRed original USA/Europe v1.0, BPRE revisão 0, 16 MiB, CRC32 DD88761C.
- SHA-1 de referência: 41cb23d8dccc8ebd7c649cd8fbb58eeace6e2fdc.
- Não aceita ZIP, ROM modificada, tradução, LeafGreen ou revisão 1.1.
- O BAT apenas abre o jogo. Não instala programas, não baixa ROMs.
- A leitura é local, somente leitura. A ROM original não é alterada nem enviada.

ESCOPO
- Decodificação GBA 4bpp, paletas BGR555, LZ77, metatiles de 16x16 e dois layouts (Pallet Town e Route 1).
- Biblioteca de tiles observados nessas duas localidades. Prévia estática dos mapas originais.
- Aplicação experimental de piso, grama alta, caminhos e água ao mapa atual, usando tiles nativos a 2x sem suavização. Se o algoritmo não identifica caminho/água, o visual anterior permanece naquela categoria. Ajustes manuais por categoria no painel.
- A árvore nativa é opcional e depende da identificação de uma amostra adequada de 2x3 metatiles. Caso não seja possível, permanece a floresta anterior.
- Os layouts jogáveis, colisões, NPCs, batalhas, sprites de Pokémon e saves permanecem os do Vale dos Ecos. Os mapas de Kanto são prévias, não novas áreas jogáveis. Construções, personagens, interiores e animações originais da ROM ainda não são importados.
- Botões Alternar visual e Remover biblioteca permitem voltar à arte anterior sem apagar a campanha.
- O cache dos gráficos fica separado do save, no armazenamento local do navegador. Se o navegador não permitir persistência, será necessário selecionar a ROM novamente.
- Não distribui ROM nem recursos extraídos dela. Use apenas arquivos que tenha direito de utilizar e não redistribua recursos proprietários sem autorização.

TESTES E LIMITES
- Node: sintaxe dos cinco scripts alterados/novos.
- Chromium: fixture sintética (sem pixels ou dados de jogos comerciais), decodificação dos quatro tipos de terreno, CRC32 conhecido, rejeição de ROM incompatível, cache em armazenamento simulado, ativação/desativação, remoção, troca de mapas e preservação da equipe.
- O ambiente bloqueou acesso file://; a interface foi testada com HTML e scripts incorporados e armazenamento simulado.
- A extração de uma ROM FireRed real, a composição visual final e a execução do BAT no Windows ainda não foram verificadas. Esta versão é experimental.

REFERÊNCIAS TÉCNICAS (leitor próprio; sem copiar bibliotecas)
https://github.com/pret/pokefirered/blob/master/include/global.fieldmap.h
https://github.com/pret/pokefirered/blob/master/include/fieldmap.h
https://github.com/pret/pokefirered/blob/master/src/fieldmap.c
https://github.com/pret/pokefirered/blob/master/include/constants/metatile_labels.h
https://github.com/pret/pokefirered/blob/master/data/maps/map_groups.json
https://github.com/Gamer2020/PokemonGameEditor/blob/master/roms.ini
https://github.com/jmynes/HexManiacAdvance-CE/blob/mcp-integration/docs/SUPPORTED-ROMS.md
