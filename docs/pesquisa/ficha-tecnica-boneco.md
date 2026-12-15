# Rodada 07: ficha técnica do boneco

15/12/2026 · Especificação para a primeira bancada visual. Complementa o [inventário de referências](avatar-sprites-e-caminhada.md). As decisões abaixo são propostas do Fut-Habbo, não uma especificação oficial dos avatares ou do servidor do Habblet. Nenhuma arte, código ou pacote de hotel foi importado.

## 1. O que aprendemos com o código

| Fonte consultada | Achado | Decisão para o Fut-Habbo |
| --- | --- | --- |
| [Nitro: composição do avatar](https://github.com/pixelados-net/nitro-renderer/blob/main/docs/wiki/AVATAR-RENDERING.md) | A aparência resolve partes, cor e ordem por direção. A cabeça pode apontar para uma direção diferente da do corpo. | A aparência é uma receita de peças. A direção do corpo é derivada do passo; a cabeça pode acompanhar o corpo por padrão e ter variações visuais sem comandar o movimento. |
| [Nitro: ações](https://github.com/pixelados-net/nitro-renderer/blob/main/docs/wiki/AVATAR-ANIMATIONS.md) | Pose de base e gestos são tratados separadamente. Partes com números diferentes de quadros leem o mesmo contador. | Usar uma fase por avatar, com canal de corpo e pequenos gestos complementares. Não iniciar timers independentes em blusa, pernas e chuteira. |
| [Nitro: relógios](https://github.com/pixelados-net/nitro-renderer/blob/main/docs/wiki/TIMING-AND-ANIMATION.md) | A cadência do desenho é independente da atualização da sala; a documentação do fork dá aproximadamente 12 avanços visuais de quadro por segundo para o avatar nas configurações padrão. | Fazer a primeira avaliação visual com cerca de 12 quadros/s, como ponto de partida configurável. Isso não é tick da partida, velocidade da caminhada ou medida do Habblet. |
| [Open Hotel legado: troca de alvo](https://github.com/open-hotel/open-hotel-client/commit/ca274ab) e [passos diagonais](https://github.com/open-hotel/open-hotel-client/commit/a4198dc) | Há commits concretos para interromper a fila de caminhada entre células e adicionar as diagonais. | Guardar o clique mais recente por jogador e recalcular no próximo limite de célula. Não copiar o sinal de cancelamento estático do exemplo como estado compartilhado de uma partida. |
| [Bobba Client](https://github.com/Josedn/bobba_client#readme) | O mesmo avatar tem caminhada e ações sociais; os assets não vêm no cliente. | Primeira versão só com gestos úteis ao futebol. Mostrar um avatar completo no jogo sem depender de imager ou arquivos externos do Habbo. |
| [Arcturus: ordem de saída e entrada](https://github.com/NextGenHabbo/Arcturus-Morningstar/blob/41a7112f96a2a8f12b8f799c6377228470b9063d/src/main/java/com/eu/habbo/habbohotel/rooms/RoomUnit.java#L259-L290) | A saída do item da célula atual e a entrada na próxima são etapas distintas. | Registrar de qual célula saiu, em qual entrou e a direção do passo. O simulador decide o contato; o frame da chuteira só o representa. |

## 2. Direções e posicionamento

Coordenadas lógicas `(i,j)` inteiras. Origem e zoom da câmera são parâmetros; adotar a projeção `X = (i+j) × larguraDaCasa/2`, `Y = (j-i) × alturaDaCasa/2`, com `larguraDaCasa = 2 × alturaDaCasa`. Os nomes abaixo são **da tela**, não índices copiados do Nitro:

| Δi | Δj | Direção que se vê |
| ---: | ---: | --- |
| +1 | −1 | Cima |
| +1 | 0 | Cima e direita |
| +1 | +1 | Direita |
| 0 | +1 | Baixo e direita |
| −1 | +1 | Baixo |
| −1 | 0 | Baixo e esquerda |
| −1 | −1 | Esquerda |
| 0 | −1 | Cima e esquerda |

A âncora é a projeção da base do boneco no piso, entre os pés quando parado. A base é o ponto de referência de todos os quadros, mesmo quando o desenho de um pé avança durante o passo. Caixa de seleção, sombra e ordenação usam essa base, não o centro do PNG. Para empate de profundidade, usar um desempate estável entre entidades. A trave não é um único recorte que sempre fica na frente: separar partes traseiras e dianteiras para permitir que o avatar e a bola sejam encobertos só onde faz sentido. Animação pode interpolar a base, mas a **célula lógica só muda no evento de passo**.

Não fixar ainda se a diagonal leva o mesmo tempo de uma aresta nem se pode passar pelo canto de duas células bloqueadas. Medir na mesma sala; dar a essas políticas testes separados. O corte de canto da caminhada não estabelece a regra de rebote da bola.

## 3. Guia para desenhar e exportar

**Primeiros dois avatares, originais.** A: silhueta compacta, cabelo curto e braçadeira esquerda. B: silhueta alongada, cabelo preso e faixa assimétrica na camisa. Começar com duas receitas de uniforme, sem usar cor como única distinção. Manter a célula ocupada idêntica, independentemente do cabelo, altura desenhada ou acessório. Usar captura da própria quadra para aprovar proporção cabeça/tronco e compará-las à largura de um quadrado; não converter os pixels do vídeo redimensionado em dimensão obrigatória do atlas.

**Camadas:** sombra separada; braço/perna afastados; corpo e rosto; perna/braço próximos; cabelo traseiro/frontal; uniforme/calção/chuteiras; acessórios presos a pontos identificados. Essa lista é de peças, **não uma ordem fixa de desenho**. Cada direção tem sua lista de ordem e suas peças ocultas. Por exemplo, na vista de costas a face some, mas franja e trança podem aparecer em posições distintas. Desenhar primeiro as oito silhuetas estáticas lado a lado numa linha de chão. Espelhar só o que for simétrico: braçadeira continua no braço esquerdo do personagem, letras e números não podem aparecer invertidos.

**Ciclo inicial:** repouso com uma pose por direção; caminhada com seis poses de referência por direção, sendo três fases por lado (contato, passagem, preparação do outro contato). Se quatro poses ficarem melhores em teste, reduzir; seis é orçamento de arte, não uma medição. Priorizar peso na perna de apoio, balanço curto de braço, corpo estável na vertical e pé plantado legível a 1×. A virada começa no passo seguinte; não girar a textura como se fosse um cartão. Para parar, voltar à pose de repouso quando termina o passo. Condução mantém a caminhada; chute/saída de costas, quando representados, são reação breve sem antecipar nem bloquear o evento da bola.

**Contrato de exportação** (neutro em relação ao motor):

| Unidade | Campos mínimos |
| --- | --- |
| Aparência | ID, peças por categoria, variantes de paleta, ancoragens previstas e autoria/licença. |
| Quadro | Ação, direção, índice, retângulo no atlas, pivô da base, deslocamento do recorte e duração/quantidade de quadros. |
| Composição | Ordem de desenho, pontos de encaixe por peça e se o espelhamento é permitido. |
| Prévia | PNG em 1× e 2× sem suavização; sequência sobre losangos; ficha mostrando lado esquerdo/direito dos acessórios. |

Proposta de fluxo: manter o arquivo de arte editável e exportar atlas com transparência. Fora do jogo, prévias animadas são úteis; dentro dele, animar pelo atlas, não por GIF, para que direção, ritmo e contato sejam controláveis. Se recortar PNG para empacotar, preservar o deslocamento original e o pivô. Reprovar atlas com frame obrigatório ausente, peça sem origem ou acessório normativo espelhado indevidamente.

## 4. Contrato de movimento e contato

- **Clique em célula:** resolver destino e manter por avatar apenas o pedido mais recente. Não aceitar destino inválido silenciosamente como outra célula; a bancada deve mostrar o erro.
- **Passo:** guardar origem, destino adjacente, direção e intervalo. O avatar pode já apontar para o destino enquanto a imagem ainda interpola; não recalcular a origem do passo pelo X/Y do sprite.
- **Enquanto anda:** um novo clique substitui apenas os passos futuros. Se o avatar já cruzava uma célula, o caminho novo parte da célula alcançada, sem salto nem duplicação da saída/entrada. Pressão contínua de cliques não reinicia a fase do ciclo a cada quadro.
- **Contato com bola:** distinguir saída da célula compartilhada, entrada com destino na bola e passagem mirando além dela. Gerar eventos uma vez por transição. Chute de costas pode ter bola e boneco em direções opostas. A animação do boneco não empurra, arrasta nem para a imagem da bola.
- **Transição sem dados de rede:** na bancada local, priorizar repetibilidade. Antes de multiplayer, medir caminho, ocupação e disputa com dois avatares; não inferir prioridade justa com base apenas na imagem ou no ping.

## 5. Bancada e critérios de aceite

1. **A01:** oito poses estáticas e oito caminhadas, em fila no mesmo tipo de quadrado. Verificar proporção, ordem de braço/perna, distinção entre frente e costas e leitura à resolução nativa.
2. **A02:** dos dois lados do campo, caminhar ao longo de um eixo e cortar na diagonal. O marcador do piso e a base do avatar devem terminar juntos. Sombra não muda o tamanho da célula.
3. **A03:** trocar destino por cliques rápidos em direções opostas. A trajetória retoma da próxima célula, sem teleporte de um sprite nem mudança de caminho no outro jogador.
4. **A04:** vestir duas combinações diferentes com as mesmas poses: cabelo acompanha a cabeça, braçadeira não muda de braço, número da camisa não se inverte.
5. **A05:** caminhar atrás e na frente da trave e cruzar com outro avatar. A profundidade não muda quando só o cabelo, a pose ou o recorte do PNG mudam.
6. **A06:** repetir em dois ritmos de renderização (por exemplo 30 e 60 quadros/s). Destino, ordem de eventos e contato continuam iguais; só a interpolação muda. Reexecutar depois de voltar de uma aba em segundo plano; não disparar contatos atrasados em duplicidade.
7. **A07:** aproximação, condução e recuo com bola em campo livre. Seu alcance é parâmetro, não condição para julgar se a caminhada está boa. Revisar [R1/L1/Q1](recuo-colisao-e-quina.md#protocolo-para-fechar-a-regra) antes de congelar defaults.

**Saída desta fase:** há material suficiente para propor a aplicação e comparar stacks sem esperar a arte final. A bancada seguinte precisa mostrar dois avatares originais completos, e não apenas fichas isoladas de rosto ou roupa. A lista inicial de aceitação deve orientar a escolha do renderizador, formato do atlas e separação entre simulação e apresentação, não o contrário.
