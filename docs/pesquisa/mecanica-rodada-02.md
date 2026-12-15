# Rodada 02: do clique ao gol

15/12/2026 · Investigação de mecânica, sem implementação no Fut-Habbo. Método: *Systematic Debugging*, aplicado como rastreamento de causa e efeito: entrada → decisão → estado da bola → placar. Confira também o [mapa inicial](mecanicas.md) e o [catálogo de fontes](fontes.md).

## Resultado principal

A sensação clássica não se resume a uma bola que sai voando ao tocar no avatar. **O destino do clique e a ordem dos passos selecionam ações diferentes.** A mesma aproximação visual pode terminar em condução, chute curto, chute longo, saída de costas ou bloqueio. Medir só a distância do chute não distingue essas situações.

### O que cada fonte permite afirmar

| Fonte | Evidência | Limite |
| --- | --- | --- |
| [Suporte oficial BR](https://help.habbo.com.br/hc/pt-br/articles/40216699639314-Diretrizes-sobre-jogos-criados-por-usu%C3%A1rios-no-Habbo) e [lançamento de 2010 arquivado](https://www.habbohistory.com/article/1674/habbo/habbo-football) | O contato permite chutar; gols decidem a partida. O anúncio cita passe, controle, rebote e roubo de bola. | Não há especificação pública completa de tempo, distância, colisão ou concorrência. |
| [BOBBA: guia com GIFs de Origins, julho de 2026](https://www.bobba.me/guide?guideId=14) | O guia demonstra condução ao ir além da bola, chute ao mirar seu quadrado, chute diagonal e saída de costas ao sair do quadrado ocupado pela bola. | Guia comunitário de **Origins**, não medição do Habbo BR atual nem do Rebug. |
| [Arcturus Morningstar fixado em 41a7112](https://github.com/NextGenHabbo/Arcturus-Morningstar/tree/41a7112f96a2a8f12b8f799c6377228470b9063d) | Implementação comunitária legível, com condições, cadência, bloqueio e evento de gol. | Leitura estática; não é código da Sulake, nem prova de equivalência jogável. |
| [Habb.biz: tutorial Rebug, 2016](https://www.youtube.com/watch?v=MXRXAnMfbvs) e [autor da demonstração no RaGEZONE](https://forum.ragezone.com/threads/release-plugin-rebug-soccer-ball-clickthrought.1260842/) | Há relato de tabela com toque na bola ainda em movimento, alterando o rumo até o gol. | Não há fórmula ou janela de tempo confirmada. A referência a um quadrado específico no relato não demonstra um limiar geral. |

O [guia do evento Hotel Kickabout de Origins](https://bobba.me/guide?guideId=13) também separa chute de longe, gol de tabela, embaixadinha e gol com mais de um jogador. Embaixadinha é descrita como interação por clique duplo no mesmo quadrado e é um caso à parte. Não confundir critérios desse evento temporário com regras do placar normal.

## Cadeia causal no Arcturus

1. **O clique no chão informa um destino, não força ou ângulo.** [RoomUserWalkEvent](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/messages/incoming/rooms/users/RoomUserWalkEvent.java#L67-L105) valida e define o destino; [RoomUnit](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/rooms/RoomUnit.java#L478-L539) calcula o caminho. Ao trocar o destino em movimento, o contador de passos pode ser preservado. Um clique novo não equivale a iniciar do repouso.
2. **A ordem dos eventos faz diferença.** [RoomUnit](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/rooms/RoomUnit.java#L259-L290) chama a saída do item atual antes de incrementar os passos; atualiza a orientação do corpo com a direção do passo antes de chamar a entrada no item seguinte. Para reproduzir o chute de costas, não basta pegar a orientação do sprite depois da animação.
3. **Entrada, saída e clique direto são eventos distintos.** [InteractionPushable](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/items/interactions/InteractionPushable.java#L35-L95) usa a posição pretendida para distinguir chute de condução. Clicar diretamente no item de um quadrado adjacente tem outro caminho, usando a direção atual do corpo. Não conclua que todo clique sobre o sprite produz o mesmo input: testar separadamente clique no chão e clique no objeto.
4. **A bola tem um orçamento de quadrados, não um vetor com atrito contínuo.** [InteractionFootball](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/items/interactions/games/football/InteractionFootball.java#L27-L88) escolhe 0, 1, 4 ou 6 passos conforme evento e estado. [KickBallAction](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/threading/runnables/KickBallAction.java#L30-L66) consome o orçamento um vizinho por vez. O primeiro passo é enfileirado sem atraso explícito, e os seguintes usam os atrasos do código. [FloorItemOnRollerComposer](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/messages/outgoing/rooms/items/FloorItemOnRollerComposer.java#L40-L67) comunica origem/destino e também atualiza a posição usada pelo servidor. A duração da aparência no cliente não é necessariamente a cadência lógica.
5. **Parede e jogador são verificações diferentes.** Um piso inválido pode provocar inversão no chute reto, ou escolha ordenada de vizinhos no diagonal. Na condução, o bloqueio não aciona rebote. Já um avatar no próximo quadrado pode interromper a sequência: a condição do emulador bloqueia 7 entre 10 resultados do sorteio naquele passo, se a célula estiver ocupada. Isso não é uma taxa de defesa observada numa partida real; não adotar 70% como regra oficial. Ver [validação e rebote](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/items/interactions/games/football/InteractionFootball.java#L93-L173) e [ocupação](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/items/interactions/games/football/InteractionFootball.java#L224-L228).
6. **Um novo toque pode substituir o movimento anterior.** Entrada ou clique direto com impulso positivo pode invalidar a sequência ativa; sair de cima da bola não inicia outro movimento enquanto a sequência atual estiver ativa. Isso explica por que a ordem pode mudar um lance, mas não prova prioridade justa para dois comandos simultâneos. Não foi identificada nessa cadeia uma regra explícita de desempate por jogador ou por latência.
7. **Gol é entrada válida na trave, não a bola tocando qualquer linha.** A validação usa a orientação do gol para aceitar entrada pela frente. Ao mudar para o quadrado cujo item superior é outra trave, o código credita a cor configurada no mobi. [Detecção](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/items/interactions/games/football/InteractionFootball.java#L192-L210) → [FootballGame.onScore](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/games/football/FootballGame.java#L31-L46) → [placar](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/items/interactions/games/football/scoreboards/InteractionFootballScoreboard.java#L46-L65). O caminho lido não manda a bola automaticamente ao centro; verificar reposição na sala-alvo e separar o que for efeito Wired.

### Valores do emulador, não especificação do nosso jogo

| Gesto / situação isolada | Resultado previsto pelo código |
| --- | --- |
| Avatar parado, um passo até a bola, destino no quadrado dela, fila vazia ao chegar | Até 6 quadrados pela orientação do passo. |
| Chegada mirando a bola sem satisfazer a condição acima | Em geral 1. Há um caso com 2 passos, fila vazia e estado específico da bola que não inicia o chute. |
| Caminhar por cima mirando além | Em geral 1 quadrado de condução. Há um caso com 2 passos e fila vazia que não inicia o movimento. |
| Sair de cima da bola parada, um passo, contador ainda em 0 | Até 6 quadrados no sentido oposto ao passo. Nas demais condições do caminho de saída, o impulso é 1. |
| Interagir diretamente com a bola a partir de célula adjacente | Até 4 quadrados pela orientação atual do corpo. |
| Sequência longa, com 6 passos e nenhuma interferência | Depois de cada um dos primeiros 4 passos, o código agenda 125 ms; depois, 500 ms. Em tempo nominal, os deslocamentos ocorrem em 0, 125, 250, 375, 500 e 1.000 ms, com encerramento agendado em 1.500 ms. Não inclui atraso real do servidor nem interpolação visual do cliente. |

## Matriz da próxima captura

Filmar a grade, placar e cursor. Repetir na mesma quadra, sem Wired se possível; marcar versão, sala, FPS e lag percebido. Para comparação, usar um eixo do piso como referência, não pixels na tela. Fazer primeiro 5 repetições de cada gesto simples; usar pelo menos 30 amostras exploratórias para ocupação/disputa, com lados invertidos, sem tratar o resultado como probabilidade definitiva.

| ID | Variável isolada | O que comparar |
| --- | --- | --- |
| M01 | Destino na bola × um quadrado além | Primeiro quadrado da bola, alcance e se acompanha o avatar. |
| M02 | Aproximação de 1, 2 e 3 passos | Ver se a mudança de alcance acompanha a fila de passos. |
| M03 | Chute e condução reto × diagonal | Direção em coordenadas da grade; separar orientação do corpo e direção de tela. |
| M04 | Começar sobre a bola: sair reto × diagonal | Sinal da direção, ou seja, frente ou costas em relação ao primeiro passo. |
| M05 | Clique no chão × clique no item × clique duplo | Distinguir andar, interagir e embaixadinha. |
| M06 | Redirecionar caminhada antes de tocar | Observar se o novo destino troca o gesto sem zerar a contagem. |
| M07 | Chute longo livre | Gravar a cadência de cada quadrado e a parada, em frames. |
| M08 | Parede reta × canto diagonal × condução bloqueada | Mudança de direção, alternativa escolhida e alcance que sobrou. |
| M09 | Quadrado vazio × ocupado pelo goleiro | Distinguir parada por bloqueio, rebote e contato do goleiro. |
| M10 | Dois jogadores chegam pelo lado oposto | Alternar ordem e lado; registrar o último toque observável e a trajetória resultante. |
| M11 | Trave pela frente × diagonal frontal × lateral/traseira | Registrar entrada física, evento de gol, cor do placar e reposição separadamente. |
| M12 | Rebug: tabela com e sem segundo toque | Variar quadrado e instante do toque sem alterar a posição inicial; distinguir simples substituição da trajetória de efeito exclusivo do Rebug. |

### Critério para iniciar o protótipo

Escolher a variante-alvo e obter replays repetíveis de M01, M03, M04, M07, M08 e M11. Se a escolha for Rebug, M12 também é obrigatório. Para cada replay, salvar variante, posição inicial, clique, caminho do avatar, sequência da bola e resultado do placar. Depois, avaliar concorrência e ocupação antes de partir para partidas online. **A primeira implementação deve ser uma bancada de bola em grade, não um clone inteiro do hotel.**

**Status:** fontes e código revisados; valores deduzidos por leitura estática; nenhum teste ao vivo no Habbo/Origins ou retro foi executado nesta rodada. Não reutilizar arquivos ou sprites terceiros por causa deste levantamento.
