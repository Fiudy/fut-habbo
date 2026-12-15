# Rodada 04: leitura do replay do Habblet

15/12/2026 · Gravação fornecida pelo colaborador: 40,53 s, 30 quadros/s, 676 × 464 px. O arquivo original fica fora do repositório. Este registro contém análise e coordenadas, não a gravação nem a identidade da conta.

## O que o vídeo acrescenta

| Trecho do vídeo | Avatar e bola | Evidência útil |
| --- | --- | --- |
| 4,50–5,57 s | O avatar se aproxima pelo centro. A bola inicialmente permanece no lugar, depois avança perto dos pés e some atrás do sprite. | A bola não acompanha o jogador desde o clique. Comparar primeiro a aproximação, depois o contato. Oclusão não prova que sumiu nem que houve posse. |
| 6,37–7,70 s | Depois de uma pausa com os sprites sobrepostos, o avatar sai em direção ao centro enquanto a bola sai no sentido contrário, em direção à trave esquerda. | Primeiro exemplo claro de direções opostas. O trecho não mostra a bola o tempo todo junto dos pés. |
| 18,83–20,33 s | O jogador sai da região da trave esquerda; a bola emerge da região ocluída e corre para dentro da quadra enquanto ele já está parado ou concluindo o passo. | O rolamento continua independente do avatar; o primeiro contato não está visível atrás da rede. |
| 26,50–27,33 s | O jogador anda para a esquerda na tela e a bola dispara para a direita. A bola passa por cerca de (363,267) a 26,70 s e (405,267) a 26,97 s, chegando perto de (406,267) já praticamente parada. | Melhor referência de chute ao sair de cima. Y praticamente constante nesse trecho: testar também trajetórias horizontais na projeção, não limitar tudo às duas arestas do losango. |
| 30,90–32,23 s | Bola parada perto de (405,267), ao lado do avatar. Após a aproximação, percorre a diagonal para cima e à direita, em direção à outra área. O avatar para bem antes da bola. | Bola chega perto de (475,233), cerca de cinco casas ao longo de um eixo. Movimento detectável entre as amostras de 30,90–31,07 s; posição final já estável em 32,07–32,23 s. Duração visual aproximada de um segundo, não duração fixa de animação nem atraso de servidor. A saída visivelmente desacelera. |
| 37,47–39,80 s | O avatar se afasta da trave e para. A bola rola para a esquerda com o mesmo Y aproximado: (480,217) a 37,97 s; (468,217) a 38,17 s; (442,217) a 38,63 s; (420,217) a 39,10 s. | Segundo exemplo de movimento horizontal independente do avatar. O contato inicial fica parcialmente oculto. Ignorar a cadeira e não usar o trecho para deduzir colisão com ela. |

Coordenadas são centros visuais aproximados no vídeo, com margem de cerca de 2 px nas amostras nítidas. O tempo é relativo ao início do clipe. Amostras foram checadas em recortes de quadros e pontos nítidos da bola; não constituem um log de todas as mudanças de célula do servidor. Um losango mede aproximadamente 28 × 14 px neste arquivo reduzido, coerente com a proporção 2:1 observada no ensaio ao vivo.

## Conclusões para a bancada

1. **Separar aproximação, contato e saída.** Não disparar a bola no instante em que o clique de caminhada é recebido. A evidência de clique no alvo versus clique além vem também do [ensaio ao vivo](habblet-ensaio-na-quadra.md), em que os cliques foram controlados.
2. **A bola tem sua própria trajetória depois do contato.** A posição, a direção e a cadência não devem seguir o passo do avatar. Preservar o deslocamento por casas e a interpolação visual; testar deslocamentos diagonais na grade que apareçam horizontais na tela.
3. **Criar dois replays de regressão prioritários:** aproximação de uma casa e chute longo de aproximadamente cinco casas com desaceleração visual; avatar em cima da bola, saída para um lado e bola no sentido oposto. A duração aproximada é referência de teste, não uma constante confirmada.
4. **Ainda não documentar “segundo toque confirmado”.** O cursor e o contorno da casa indicam o alvo visual, mas não há marca de mouse-down. No vídeo, o cursor pode ir para outra casa com a bola rolando; isso não prova que houve clique, nova colisão, nem que a trajetória mudou por um toque. Para fechar: repetir em área livre com indicador de clique, comparar tabela sem toque e tabela com toque, e registrar a direção logo antes/depois do contato.
5. **Campo maior, sem a cadeira.** Preservar a câmera 2:1, a escala entre avatar/bola e os efeitos de oclusão da trave, mas a decoração não faz parte do teste de regra. Ainda falta validar gol na trave livre e disputa simultânea de dois jogadores.
