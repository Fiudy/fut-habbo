# Revisão da quadra, 15/12/2026

O checkout limpo em 79e5352 inclui a partida de 7620301. Os oito testes do baseline passaram após npm ci. A comparação privada fica no checkout da revisão em .git/revisao/comparar.html. Os arquivos desta pasta de evidências no Git contêm apenas o Fut-Habbo.

| Ação | Referência e escala | Resultado na revisão |
| --- | --- | --- |
| Quadra parada | Quadro 927 a 30,90 s, 676 × 464. Cantos estimados do tapete em (126,293), (392,160), (600,264) e (334,397). Dividindo as arestas por aproximadamente 19 e 15 casas, as bases são (+14,−7) e (+14,+7) px. Primeiro centro estimado em (140,293). | Bases de mesmo tamanho no canvas nativo, origem de enquadramento (110,226), campo 23 × 17. As 391 casas têm contorno permanente. Em [1024 px](quadra-1024.png) e [768 px](quadra-768.png), esquerda sem hover e direita com hover. Escalas CSS 100% e 125%. O gramado e a rede ainda têm textura diferente. |
| Caminhada e troca | 4,50–5,57 s, aproximação com bola inicialmente parada. O cursor no vídeo não dá o instante exato de mouse-down. | [Clipe de bancada](lances.webm), início. Um clique no eixo e outro durante o passo mudam o percurso para a diagonal. O teste com dois jogadores conserva a célula em andamento daquele jogador. A curva de pouso e os 220 ms são escolhas da bancada. |
| Recuo | Quadros próximos de 795–820, 26,50–27,33 s. Entre as amostras a 26,70 e 26,97 s, deslocamento horizontal de cerca de 42 px. A bola emerge de trás dos pés. | Clipe, a partir de aproximadamente 2 s. As direções opostas aparecem na projeção. O orçamento de seis da fixture continua provisório. |
| Chute e rolamento | Quadros próximos de 927–967. De (405,267) a (475,233), cerca de cinco casas num eixo e desaceleração ao final. | A partida de teste reproduz cinco casas com os dois últimos intervalos maiores. A cadência exata e o gesto aguardam validação. |
| Lateral e quina | H05 na Rodada 03, tile de 64 × 32. O retorno observado mede cinco casas entre extremos. | Clipe, a partir de aproximadamente 4 s. A bola chega à lateral e retorna. A inversão dupla em quina simultânea e a regra de segundo toque permanecem hipóteses da bancada. |

## Avatar

O marcador no piso identifica o jogador durante a revisão. Nenhum pacote com permissão comprovada de uso e redistribuição foi incorporado. Para ensaio privado, servir o manifesto JSON e seu PNG e indicar o URL em data-atlas no canvas. O manifesto declara image, kickMs, appearances por lado, poses por ação e direção, e parts. Cada quadro declara ms, key e layers em ordem de desenho. Cada peça contém por key o recorte [x,y,largura,altura,pivôX,pivôY]. Fornecer todas as direções de idle, walk e kick. O compositor mantém cabeça e braço independentes e usa as imagens direcionais sem espelhamento automático. A fixture neutra em test/visual.test.js verifica pivôs e sobreposição. Silhueta, apoio dos pés, separação do uniforme e gesto continuam sem aceite.

A documentação de avatar e relógios do Nitro fundamenta a escolha de quadros por tempo e camadas por direção. A separação cliente/servidor existente continua como na referência Bobba. Os commits ca274ab e a4198dc do Open Hotel tratam do término do passo e das diagonais. A leitura de RoomUnit e das interações do Arcturus serviu para distinguir destino, saída, contato e orçamento. Links e revisões estão na [pesquisa](../pesquisa/mecanica-rodada-02.md) e na [ficha do avatar](../pesquisa/ficha-tecnica-boneco.md). As variantes Origins e Rebug não forneceram medidas para este ajuste. Os vídeos externos continuam sem timestamps validados.

## Reprodução no PowerShell

~~~powershell
npm ci
npm test
$env:FUT_PORT = '8081'
docker compose -p fut-habbo-fidelidade config --quiet
docker compose -p fut-habbo-fidelidade up --build -d
$env:FUT_URL = 'http://SEU-IP-LAN:8081'
$env:FUT_TEST_WS = $env:FUT_URL.Replace('http:', 'ws:') + '/ws'
npm test
~~~

Para gerar as capturas, disponibilizar playwright-core e Edge, definir PLAYWRIGHT_CORE com o caminho do módulo caso esteja fora do projeto e executar node scripts/capturar.mjs. O script usa o render real com estados gerados pelo Game, em cenários reiniciados aos 2 e 4 s. O teste de gol usa WebSockets reais e requer as duas vagas livres.

Verificado no Windows em um computador, com Nginx e backend em projeto Compose separado. HTTP, health, dois clientes recebendo gol e reinício, seleção, disputa, redirecionamento, recorte neutro, amostragem de movimento a 30/60/144 FPS e sintaxe JS foram testados. O serviço também foi aberto em duas páginas do Edge. A verificação pelo endereço LAN alcançou o proxy; o loopback da porta 8081 apresentou reset neste host. A rede entre dois computadores físicos e o atlas final ainda aguardam validação.
