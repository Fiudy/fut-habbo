# Mecânicas por variante

| Variante | O que se sabe | O que não está demonstrado |
| --- | --- | --- |
| Habbo oficial, Football Furni | A regra pública descreve chutar ao esbarrar na bola e vencer por gols. A linha de mobis aparece no lançamento de 2010. | Distância, cadência, critérios de desarme, rebote e mudanças entre versões. |
| Arcturus Morningstar | O código comunitário separa chute, condução e interação de perto, com decisão baseada no destino da caminhada e no estado da sala. | Que os números e casos-limite correspondam ao servidor oficial, ou ao Rebug. |
| Rebug dos retros | Há tutorial no Habb.biz e demonstrações de tabela e segundo toque relatadas por jogadores. | Gatilho exato do segundo toque, relação com a trajetória e paridade entre retros. |
| Futblokeio BR | Há registros de partidas e organização competitiva. | Que um quarto ou torneio represente todo o Habbo BR; separar regras de organização, mobis e Wired. |

## Mapa do Arcturus

- [InteractionPushable.java](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/main/src/main/java/com/eu/habbo/habbohotel/items/interactions/InteractionPushable.java): caminhar para a posição da bola e passar sobre ela rumo a outro destino seguem caminhos diferentes. Há também um caminho de clique adjacente e outro ao sair do quadrado.
- [InteractionFootball.java](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/main/src/main/java/com/eu/habbo/habbohotel/items/interactions/games/football/InteractionFootball.java): parâmetros de movimento, orientação, cadência do rolamento, rebote e validação de piso.
- [FootballGame.java](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/main/src/main/java/com/eu/habbo/habbohotel/games/football/FootballGame.java): atualização do placar da equipe quando o gol já foi identificado; esse arquivo não é, sozinho, a detecção do gol.
- [Licença do emulador](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/main/LICENSE): GPL-3.0. Decidir sobre eventual incorporação ou implementação independente antes de transportar código para o jogo.

## Decisão em aberto

Escolher uma única variante-alvo para a primeira reprodução: a bola do Habbo oficial ou a Rebug de uma época/servidor identificado. Comparar os tutoriais lado a lado e documentar a decisão com as gravações correspondentes. Não importar automaticamente os parâmetros de um emulador para a outra variante.
