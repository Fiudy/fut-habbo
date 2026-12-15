# Rodada 05: chute de costas, lateral e quina

15/12/2026 · Alvo: **Bola (normal)** na quadra do Habblet estudada, não a implementação de outro hotel. Esta rodada é documental. O replay privado não foi republicado.

## Resposta curta: são seis quadrados?

**Seis é um candidato, não uma distância já medida no Habblet.** No [emulador Arcturus fixado na rodada 02](mecanica-rodada-02.md#valores-do-emulador-não-especificação-do-nosso-jogo), sair de cima da bola parada com o contador de passos em zero pode disparar um orçamento de seis células no sentido oposto ao passo. As demais condições do caminho de saída podem produzir impulso de uma célula. Esse código não comprova o que o Habblet roda.

Rechecagem do [replay do Habblet](habblet-replay-demonstracao.md):

| Instante | O que dá para medir |
| --- | --- |
| 26,50 s (quadro 795) | Avatar ainda no ponto de saída. Bola encoberta. Centro no chão inferido pelo pé em x≈322 px; não é localização independente da bola. |
| 26,70 s (801) | Centro visível da bola em (363, 267), avançando à direita, enquanto o avatar sai para a esquerda. |
| 26,97–27,33 s (809–820) | Bola estabiliza em x≈405–406 px e y≈267 px. Diferença de ≈84 px em relação à origem **inferida**. |
| 6,37–7,70 s | Segundo exemplo de avatar e bola em sentidos opostos. Oclusão na trave impede contar o percurso inteiro com confiança. |
| 30,90–32,23 s | Aproximação e chute de cerca de cinco casas em um eixo da grade. **Outro gesto**: não é contraexemplo ao seis no chute de costas. |

Na imagem do replay, cada losango tem ≈28×14 px. Com a convenção de projeção `ΔX = 14(Δi + Δj)`, `ΔY = 7(Δj − Δi)` e correção do ponto de apoio dos sprites, **≈84 px na horizontal equivalem a aproximadamente (+3,+3) de deslocamento líquido na grade**. Isso são três passos diagonais se ambos os eixos avançarem juntos, ou seis componentes de eixo se somarmos |Δi|+|Δj|. Nenhuma dessas contagens revela quantas mudanças de célula o servidor executou. Não confundir alcance líquido, número de casas visitadas e orçamento fornecido ao chute. Também não contar a casa inicial como deslocamento.

## Lateral e quina não são a mesma coisa

- **Lateral, na sala testada:** no [ensaio H05](habblet-ensaio-na-quadra.md), o resultado inverteu o sentido esperado de um chute reto em direção à borda. Isso sustenta colisão com retorno, mas o ensaio não isolou a casa exata do contato nem o estado intermediário. No [Rebug](https://rebug.com.br/conta/), o rebote na parede é descrito como recurso de jogo; isso é evidência para o Rebug, não para a regra exata do Habblet.
- **Quina, no Habblet:** relato do jogador: mirando a quina de uma distância específica, a bola reflete. Tratar como observação de jogo a reproduzir, não assumir que é física especular. Alternativas: um eixo invertido ao tocar a lateral primeiro, ambos invertidos em contato simultâneo, ou escolha de outro vizinho válido. O código do [Arcturus](mecanica-rodada-02.md#cadeia-causal-no-arcturus) mostra um exemplo dessa última família.
- **O que a distância pode mudar:** o chute pode acabar antes da quina, chegar sem passos restantes ou chegar com passos suficientes para produzir retorno visível. Outra hipótese é que a posição de partida faça a trajetória discreta tocar a lateral uma casa antes do canto. Não se sabe se a tentativa de entrar no quadrado bloqueado consome um passo, se o rebote conserva os restantes ou se existe uma regra especial de quina.
- **Limite pela quadra, não pela arte:** parede, entrada do gol e célula ocupada são casos separados. A cadeira fica fora da análise. A quadra do projeto pode ser maior sem mudar alcance e cadência do mesmo gesto em campo aberto.

## Referências recentes encontradas no YouTube

| Publicação | Variante e utilidade | Limite nesta rodada |
| --- | --- | --- |
| [Futebol Desbug: como jogar (Hubbe.biz)](https://www.youtube.com/watch?v=BRvNKdSRGL8), 26/01/2026, 2:32 | Tutorial Desbug. O autor associa a bola à usada em Habbinfo/Habblet em 2013–14. Melhor candidato para comparar gestos antigos; não trata da bola atual por definição. | Página, descrição e duração conferidas. A reprodução não saiu de 0:00; sem medição de quadros. |
| [Rebug QUEUE Futebol Habbo!!!](https://www.youtube.com/watch?v=p3At-yRFvbM), 03/06/2025, 30:01 | Sessão longa de Rebug. Candidato a observar uso competitivo de tabelas e segundo toque. | Página e duração conferidas. O player não avançou; sem minutagem de lances. |
| [Habbo: 1v1 Soccer Game](https://www.youtube.com/watch?v=Umpynh5Kd7E), 17/06/2026 | Tutorial de conquista do emblema do evento Football Game 1 do Habbo. Útil como comparação de variante, não como teste-controlado do Habblet. | Título e descrição indexados; sem análise quadro a quadro. |
| [Futblokeio de 2009](https://www.youtube.com/watch?v=DS7Q0VWo-8M), vídeo publicado em 09/01/2026 | Referência histórica. Upload recente não torna o campeonato nem a mecânica recentes. | Fora da comparação quantitativa. |

Como evidência visual complementar, o [guia ilustrado de Origins](https://www.bobba.me/guide?guideId=14) distingue saída de costas, chute e condução. Não transferir magnitudes do Origins nem do Desbug/Rebug para a bola do Habblet sem captura comparável.

## Protocolo para fechar a regra

1. **R1 — recuo sem borda:** usar marcações na grade; começar parado em cima da bola no centro, clicar exatamente uma casa para trás num eixo do piso e soltar. Gravar origem pelas coordenadas do quadrado, chegada da bola e cada casa observável. Repetir cinco vezes por eixo e espelhar. Um segundo conjunto usa a diagonal que aparece horizontal na tela. Fazer outra série começando em movimento, sem misturar com o recuo em repouso.
2. **L1 — parede reta:** usar o mesmo gesto e variar a distância à borda pelo número de passos legais antes da primeira célula inválida, de 1 a 7. Se o chute livre medir 6, a comparação decisiva é 5, 6 e 7 passos de folga: colisão com orçamento sobrando, chegada ao limite e chute que termina antes. Registrar direção antes/depois, casa do último passo e distância restante. Repetir nas duas laterais e nos dois fundos fora da entrada do gol.
3. **Q1 — quina:** começar numa diagonal que chegue às duas bordas simultaneamente; repetir deslocando a origem uma casa em cada eixo para forçar que apenas uma borda seja alcançada primeiro. Repetir na quina espelhada. Comparar se a partida espelhada gera a trajetória espelhada ou revela uma preferência de eixo.
4. **Q2 — controles:** filmar condução em direção à mesma quina e chute sem obstáculo, com altura da câmera e tipo de bola inalterados. Repetir na mesma montagem sem segundo toque; testar um novo toque separadamente. Não inferir colisão de quina se o avatar, a trave, itens decorativos ou Wired puderem ter causado a mudança.
5. **Grade de captura:** 30 fps ou mais, grade inteira visível e indicador de clique. Por lance: variante, origem da bola, origem do avatar, destino do clique, tipo de contato, sequência de casas, momento e célula de colisão, direção de saída, posição final e placar. Marcar células ocluídas como desconhecidas em vez de interpolar como se fossem observadas.

### Decisão registrada para o Fut-Habbo

Separar no modelo o chute de costas, o orçamento de células, a colisão de borda e a seleção de direção na quina. **Usar 6 apenas como valor inicial ajustável de bancada** até confirmar R1. Após confirmar R1/L1/Q1, converter as sequências observadas em casos de regressão, em vez de escolher um ângulo de reflexão arbitrário.
