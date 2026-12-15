# Rodada 03: ensaio prático na quadra do Habblet

15/12/2026. Testado no quarto indicado pelo colaborador do projeto, no cliente web do Habblet, sem sair da quadra, mexer em mobis, entrar em competição ou usar ferramentas de modificação do jogo. A bola aparece na interface como **Bola (normal)**. Não classificar essa configuração como Rebug, Arcturus ou Habbo oficial sem outro teste comparativo.

## Direção aprovada após o ensaio

- **Campo final maior que o da referência.** As 19 × 15 casas são uma estimativa do campo visitado, não uma medida de projeto. Manter o tamanho configurável; largura e comprimento definitivos ficam para o teste de cobertura, travessia e visibilidade.
- **Jogador e bola usam a mesma grade.** Cada um tem sua própria posição lógica em casas inteiras. A animação pode interpolar na tela, mas não muda a casa ocupada nem decide contato. As emendas pintadas e o tamanho dos sprites não definem o piso clicável.
- **Ignorar a cadeira.** É decoração específica do quarto visitado. Não incluir na bancada e não usar o lance ocluído para inferir colisão ou a regra de gol.
- **Estudar o lance inteiro.** Registrar clique, percurso do jogador, mudanças de direção, momento em que a bola reage e todas as casas intermediárias até parar. Os resultados desta rodada são estados antes/depois; não revelam a trajetória inteira.

## Evidência e convenções

Os dados são leituras aproximadas de capturas **antes/depois**, com a câmera parada. As coordenadas abaixo são pixels da tela, não coordenadas internas do servidor. Foram lidos o centro visual da bola e a célula destacada pelo cursor. O centro do sprite está ligeiramente acima do ponto de contato com o gramado; ao subtrair dois centros da mesma bola, esse deslocamento visual se cancela. A origem (900,612) é apenas a primeira posição vista da bola, não a origem do mapa. Margem de leitura de aproximadamente 2 a 3 px.

## Câmera, grade e enquadramento

- **Projeção dimétrica 2:1**, popularmente chamada de isométrica: o losango sob o cursor mede aproximadamente **64 × 32 px** na captura. As arestas fazem **±26,6°** com a horizontal, não 30°. O deslocamento entre células vizinhas de um eixo é aproximadamente **(32, −16)**; o outro eixo usa **(32, +16)**.
- As emendas grossas do tapete não representam a grade lógica. O indicador do cursor evidencia células menores. Use a unidade do cursor para contar distâncias.
- O retângulo útil aparece com cantos perto de (900,354), (1380,594), (772,898) e (292,658). Isso sugere **19 × 15 células pintadas** na quadra observada; barreira e decoração escondem parte da borda, e a área caminhável completa não foi enumerada.
- A câmera é fixa durante o lance; planos do gramado e da parede não convergem. O eixo longo do campo, na captura, sobe da esquerda para a direita. A porta de entrada, a cerca baixa, os dois placares, bancos e refletores ficam fora da faixa principal de jogo.
- O jogador, a bola, a rede e a cadeira se encobrem conforme a profundidade. Para a nossa versão, ordenar por **posição dos pés/base no piso**, com camadas específicas para frente/fundo da rede; não ordenar pelo topo do sprite. A câmera não precisa imitar a resolução ou o zoom do navegador: preservar os vetores 2:1 e escalar tudo junto.

Representação em coordenadas lógicas, escolhendo eixo longo +X para nordeste na tela:

```text
telaX = origemX + 32 × (x + y)
telaY = origemY + 16 × (y - x)
```

Usar o inverso da mesma projeção para escolher a célula clicada. Animação visual pode interpolar entre células, mas clique, colisão e contagem de distância devem ler a mesma grade.

## Lances executados

| Lance | Entrada | Bola antes → depois | O que ficou demonstrado |
| --- | --- | --- | --- |
| H01 | A um quadrado da bola, cliquei nela. O avatar caminhou até sua célula. | (900, 612) → (1060, 532); **+5 células** no eixo longo. | Chute longo em campo aberto. Não é a mesma distância final de 6 células que a leitura estática do Arcturus sugeria para o caso ideal. |
| H02 | Cliquei em (1092, 521), uma célula além da bola no sentido do movimento; o avatar atravessou o ponto original. | (1060, 532) → (1124, 500); **+2 células** no total; avatar terminou próximo de (1092, 521). | Condução observavelmente diferente do chute; a bola terminou uma célula na frente do avatar. A captura de passagem não basta para contar todos os eventos internos. |
| H03 | Cliquei na bola junto à trave decorada e, depois, afastei o jogador para tirar a oclusão. | (1124, 500) → aproximadamente (1156, 484); avanço final de cerca de **1 célula**. | A bola entrou visualmente na região da rede. Ambos os placares permaneceram em 00. A cadeira e a trave ocultam parte do movimento; não dá para afirmar por que não marcou nem se a colisão foi com a cadeira. |
| H04 | Aproximei pelo outro lado da trave e cliquei na célula da bola. Depois desocupei a área. | Aproximadamente (1156, 483) → (1316, 563); **5 células líquidas** no eixo transversal +Y. | Mudança de trajetória no entorno da trave. Cadeira, rede e parede coexistem; este lance não isola a causa do desvio. |
| H05 | Depois que a bola chegou à quina, fiquei uma célula a sudoeste e cliquei na célula da bola em direção à borda nordeste. | (1348, 579) → (1188, 659); **−5 células** no eixo longo, de volta ao campo. | Rebote/inversão isolado por posição inicial e final. O alcance final é cinco células, mas a captura não prova a sequência exata de cada passo na parede. |

## Implicações para o nosso protótipo

1. **Separar clique na bola de clique além dela.** A diferença foi observada neste quarto. O clique mira uma célula, não o ângulo contínuo do ponteiro.
2. **Prototipar uma bancada configurável com grade 2:1 e campo maior.** Recriar H01, H02 e H05 com a mesma posição inicial e verificar a célula final. O código a escrever pode usar arte original e ainda permitir comparação lado a lado. Os registros visuais do hotel são referência, não assets licenciados.
3. **Deixar 5 e 2 como alvos de replay, não constantes universais.** Primeiro repetir H01/H02 pelo menos cinco vezes por orientação, com e sem prévio redirecionamento da caminhada. Separar configuração por variante em vez de substituir números do Arcturus como se todo caso fosse igual.
4. **Modelar trave e placar separadamente, sem a cadeira.** H03 fica inconclusivo para a regra de gol. Em uma quadra limpa, comparar frente, diagonal e lado; registrar aumento de placar e eventual reposição.
5. **Próximo ensaio:** capturar vídeo com cursor e FPS conhecidos para medir cadência e latência, testar segundo toque durante o rebote, chute de costas em área livre e disputa com dois jogadores autorizados em treino. Nada disso foi confirmado nesta rodada.

## Ficha da demonstração

Filmar a quadra inteira com cursor ou indicador de clique visível e deixar a jogada terminar. Anotar por quadro: tempo, casa clicada, casa e orientação do jogador, casa anterior e nova da bola, estado aparente (parada, conduzida, chutada ou em rebote) e resultado. Marcar interpolação ou oclusão como tal, sem inventar casas intermediárias. Medir separadamente o tempo por casa do jogador e o da bola.

Prioridades: clique na bola × clique além; mudança de direção antes e depois do contato; chute reto, diagonal e ao sair de cima; rebote sem segundo toque × com segundo toque; gol frontal na trave livre. Comparar as duas trajetórias, não só a distância final.

Complementa a [Rodada 02 e sua matriz de testes](mecanica-rodada-02.md). O estado desta rodada é **observação prática de uma sessão e uma bola**, não auditoria do código do Habblet, nem validação de todas as regras do jogo.
