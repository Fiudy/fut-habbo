# Montagem da quadra e zoom

## Estado em 15/12/2026

A partida 1×1 usa um servidor autoritativo por WebSocket e um proxy Nginx. O servidor decide caminho, contato, trajetória da bola, gol e reinício. O frontend projeta as 23 × 17 casas e usa a inversa da mesma transformação para selecionar o destino. A [primeira revisão](evidencias/revisao.md) conserva as medidas do replay, os ensaios de movimento e as capturas anteriores ao gramado de sprites.

### Como o gramado foi montado

Inspecionamos os ZIPs locais e compusemos as camadas de piso dos SWFs com os deslocamentos e espelhamentos declarados nos próprios arquivos. Cada peça da série ptch0–ptch9 representa 3 × 3 casas. O campo usa 63 posições em nove colunas por sete fileiras. Recortamos faixas intermediárias para preencher 23 × 17 casas mantendo o tamanho original dos escanteios e do círculo central. O frontend monta o piso uma vez e desenha por cima as emendas da grade, a seleção e os objetos móveis.

| Peça em uso | Função na montagem |
| --- | --- |
| fball_ptch1 | Quatro escanteios em orientações distintas |
| fball_ptch2 | Linhas das laterais e de fundo |
| fball_ptch3 e fball_ptch4 | Extremidades e continuidade da linha do meio |
| fball_ptch5 | Círculo central |
| fball_ptch7 | Marcação das duas áreas |
| fball_ptch8 | Grama entre as marcações |

O checkout privado fornece tiles.json e a página com data-pitch por volumes de leitura no Compose de revisão. O PR contém o montador. O build padrão usa o piso desenhado quando não há pacote configurado. As traves coloridas e bolas dos ZIPs são variantes candidatas. Falta identificar a Bola (normal) da referência, validar a oclusão da rede e integrar o avatar com oito direções e poses de caminhada e chute. Os jogadores ainda aparecem como marcadores.

### Enquadramento

O canvas passou de 752 × 414 para 584 × 324. A origem passou de (110,226) para (26,190) e a largura máxima da página passou de 63 para 82 rem. A unidade de desenho continua com 28 × 14 px, preservando a relação entre grade, bola e trave. A faixa preta menor e o uso de mais largura ampliam toda a cena, incluindo o gramado montado em memória.

| Janela no Edge | Tile anterior em CSS px | Tile atual medido em CSS px |
| --- | ---: | ---: |
| 1168 px | 37,5 × 18,7 | 54,4 × 27,2 |
| 768 px | 27,3 × 13,7 | 35,2 × 17,6 |

Os valores anteriores foram calculados pelas dimensões do layout anterior, com fonte raiz de 16 px. Os atuais foram medidos pelo retângulo do canvas no Edge. Nas duas janelas, os cliques nos quatro cantos e no centro produziram os cinco destinos esperados. O ensaio de clique usou snapshots controlados do Game no frontend servido pelo Docker. As capturas locais estão em .git/revisao/zoom-1168.png e zoom-768.png.

### Catálogo HabboAssets

A base documentada é https://www.habboassets.com/api/v2. Para procurar mobis, GET /furniture aceita search por nome, classname ou descrição, com paginação page e per_page. GET /furniture/{classname} reúne metadados, prévias e histórico. Essas consultas usam autenticação Bearer. X-Hotel-ID igual a 2 seleciona o catálogo brasileiro. O catálogo pode ajudar a comparar variantes com o replay do Habblet.

Para avatar, GET /swfs/libraries aceita kind=clothing e search pelo nome da biblioteca. GET /swfs/libraries/clothing/{name} lista revisões. A consulta pública por hh_human_body retornou HTTP 200, uma biblioteca, revisão 38955 e wearable=false. É uma peça de base para investigar a composição do corpo. A busca consultou metadados; a versão jogável continua usando apenas os recursos locais. [Documentação da API](https://www.habboassets.com/api)

### Reproduzir neste checkout

~~~powershell
$env:FUT_PORT = '8081'
docker compose -p fut-habbo-fidelidade -f compose.yaml -f .git/revisao/compose.yaml up -d --build
npm test
~~~

O arquivo Compose complementar e o pacote em .git/revisao pertencem à instalação local. Em um clone novo, docker compose up --build inicia a versão de piso desenhado. A suíte de 15 testes cobre regras de partida, gol e reinício por WebSocket, geometria, interpolação e a fixture do compositor de avatar.

### Zoom de perto e verificação mais recente

A partida abre com a quadra centralizada e casas de aproximadamente 80 × 40 px. Escolhemos essa escala para a revisão visual. Na janela de 1168 px, cada casa ficou 47% mais larga que na revisão anterior. A área visível tem rolagem horizontal e vertical para alcançar as bordas. O seletor **Zoom da quadra**, abaixo do campo, permite voltar à **Quadra inteira**. O cabeçalho mostra o título e o estado da conexão; o rótulo decorativo anterior foi removido.

| Largura da janela | De perto | Quadra inteira |
| --- | --- | --- |
| 1168 px | 80 × 40 px | 54,4 × 27,2 px |
| 768 px | 80 × 40 px | 35,2 × 17,6 px |
| 390 px | 80 × 40 px | 17,8 × 8,9 px |

No Edge, verificamos 30 seleções com snapshots controlados: o centro e as quatro casas de canto, nas três larguras e nos dois modos. Todos os cliques enviaram o destino esperado, inclusive depois de rolar a quadra. A captura local está em .git/revisao/zoom-perto.png.

A consulta de detalhes da biblioteca hh_human_body também respondeu HTTP 200 e listou uma revisão, 38955, com o campo sets vazio. A busca pública por fball_ball em gamedata de textos retornou zero registros. Essa consulta pesquisa textos externos; a identificação da Bola (normal) continua em aberto. O catálogo específico de mobis aceita pesquisa por classname em GET /furniture. [Documentação da API v2](https://www.habboassets.com/api)

### Correção da bola, traves e zoom

A instalação local da porta 8081 carrega as peças do gramado por tiles.json e as camadas originais de fball_ball5, fball_goal_g e fball_goal_y por equipment.json. Foi escolhida a bola alaranjada entre as duas variantes enviadas. O desenho usa a sombra, os pivôs e os três quadros de rolamento por direção. A trave verde fica na linha de fundo mais próxima e a amarela na oposta. Ambas cobrem a abertura de cinco casas usada pelo servidor. O avatar continua como marcador.

O modo inicial voltou a ser **Quadra inteira**. Em uma janela de 1168 px a casa mede 54,4 × 27,2 px, ante 80 × 40 px na revisão anterior. O modo De perto continua disponível com ampliação mais moderada. O canvas recebeu margem superior para acomodar a altura das traves. Captura local em .git/revisao/quadra-bola-traves.png. Os dois JSON de arte ficam nos volumes privados do Compose da revisão.

### Composição a partir dos arquivos versionados

O Docker agora prepara a arte no build com `scripts/prepare-art.py`. São lidos apenas bitmaps e metadados dos arquivos SWF/Nitro locais; o Build.zip não é usado. O resultado fica em `frontend/assets/generated/` (ignorado), e não é necessário copiar manifestos da pasta .git ou fazer chamadas ao catálogo.

- A grade continua com 23 × 17 casas. A composição principal agora tem tiles nativos de 64 × 32, sem suavização no piso intermediário. O modo **De perto** mostra o canvas em tamanho lógico nativo em escala de navegador padrão; **Quadra inteira** ajusta a apresentação ao espaço disponível.
- Traves preservam as camadas nativas e são centralizadas na abertura do servidor, sem deformação. A arte disponível cobre três casas, enquanto a abertura lógica continua com cinco. A versão não altera gols nem colisões para esconder a diferença.
- Mureta, passagem e paredes dão contexto à sala. O atlas dos jogadores é montado em oito direções, com quatro quadros de caminhada nativos por lado e paletas distintas. Usa a cabeça base disponível; não acrescenta cabelo ou gesto de chute que não vieram no pacote. A bola usa a variante fball_ball5.
- No modo Node sem Docker: instale Pillow no seu ambiente Python, execute `python scripts/prepare-art.py`, depois `npm ci` e `npm run dev`. Para o Docker, só é necessário reconstruir a imagem.

### Apoio, passo e zoom calibrados pelo replay

- Nas amostras do replay gravado a 30 fps, a passada horizontal de aproximadamente uma casa começa perto de 26,53 s e termina perto de 27,00 s. Outro passo, em torno de 30,93–31,47 s, se projeta num eixo do piso. A orientação do sprite e a oclusão limitam a precisão. São estimativas visuais (aprox. 0,47–0,54 s por casa), não a frequência do servidor Habblet. A calibração inicial usa 500 ms por casa; não alterei velocidade da bola, potência, abertura do gol ou regra de contato.
- Removi a aceleração/desaceleração a cada casa do avatar. Os quatro quadros de caminhada seguem a fase da passada. O ponto de apoio vertical é calculado no atlas por quadro a partir da sola, com sombra no mesmo centro lógico; o deslocamento horizontal não depende de cada pé que avança.
- A apresentação usa escalas discretas calculadas pelo DPR do dispositivo. **Quadra inteira** escolhe 1×, ½× ou ¼× conforme espaço disponível; em telas estreitas demais para ¼×, preserva a escala e permite rolar. **De perto** usa escala física inteira; o canvas base tem 1456×840. A projeção e a inversa do clique continuam usando as mesmas coordenadas.
- [HabboAssets API v2](https://www.habboassets.com/api): mobis por `/furniture` e `/furniture/{classname}` usam Bearer e `X-Hotel-ID: 2` para catálogo BR; bibliotecas de avatar em `/swfs/libraries` são públicas. O imager de avatar retorna pose parada, não substitui o atlas de caminhada. A consulta não é feita pelo jogo e não requer guardar credenciais para rodar.

A comparação visual dos seis classnames de bola do catálogo BR apontou `fball_ball` (preta/branca) como a mais próxima do replay; o nome da bola no Habblet, por si só, não confirma o ID. Se o arquivo autorizado `assets/football/source/fball_ball-swf.zip` estiver presente localmente, o build o prefere e gera seus 24 quadros de rolamento e 8 direções de sombra; caso contrário, usa a variante já presente. O ZIP opcional está fora do Git.
