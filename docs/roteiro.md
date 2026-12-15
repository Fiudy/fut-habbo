# Fut-Habbo · Roteiro do projeto

## Entrega 01 — primeira partida 1×1 na rede local

Dois navegadores entram em uma única quadra de 23 × 17, sem conta, banco, convite nem internet durante a partida. O primeiro fica no Coral e o segundo no Azul; o terceiro vê “Sala cheia”. A partida começa com os dois conectados. Após um gol, o placar fica e a quadra volta à posição inicial. Se alguém desconectar, o jogo volta a aguardar adversário e zera o placar para a próxima partida. Não há tempo de jogo ou vencedor automático nesta versão.

- **Frontend:** HTML, CSS, Canvas 2D e WebSocket nativo. Renderiza uma quadra dimétrica 2:1, dois avatares procedurais provisórios e o HUD. Não calcula gol, colisão ou posse.
- **Backend:** Node.js 24 + [ws](https://github.com/websockets/ws). Uma partida em memória; valida coordenadas e calcula caminhos, ocupação, contatos e placar. Recebe objetivos de caminhada, nunca posições ou pontos fornecidos pelo cliente.
- **Fronteira:** o navegador abre /ws no mesmo host que serviu a página. Nginx serve os arquivos e encaminha o WebSocket. Só o frontend publica porta no host. [Publicação de portas no Docker](https://docs.docker.com/engine/network/port-publishing/).
- **Cadência:** a simulação usa um agendamento de 25 ms e envia estado completo a cada dois ticks; o Canvas interpola movimento pelo intervalo de cada passo. O protocolo inicial tem os tipos welcome, state, full e walk. O servidor aceita apenas walk do cliente, limita o tamanho de cada mensagem e desconsidera excesso de comandos. Ping/pong detecta conexões perdidas.
- **Mecânica provisória:** apontar na bola parada para chutar, apontar além dela para conduzir se o caminho cruzar sua casa, sair da casa da bola parada para soltá-la no sentido contrário. Lateral inverte o eixo da grade que sairia do campo; quina simultânea inverte os dois. O restante do orçamento do chute é preservado. Somente a abertura na linha de fundo vale gol. Estes parâmetros são escolhas testáveis de bancada, não confirmação de fidelidade ao Habblet. Ver [recuo e quina](pesquisa/recuo-colisao-e-quina.md).
- **Concorrência inicial:** o movimento reserva a casa de destino. Em conflito, a ordem de iteração do servidor desempata; não é um sistema para partidas ranqueadas. Não há reconexão de sessão nem persistência.

## Rodar entre dois computadores

No PC que hospeda, com Git e Docker Desktop em modo Linux containers:

    git clone https://github.com/Fiudy/fut-habbo.git
    cd fut-habbo
    docker compose up --build -d

1. No PC anfitrião, abra http://localhost:8080.
2. No Windows do anfitrião, use ipconfig e procure o IPv4 da interface Wi‑Fi ou Ethernet em uso, não o IP do Docker/VPN. Exemplo: 192.168.1.23.
3. O colega, na mesma rede Wi‑Fi/Ethernet, abre http://192.168.1.23:8080 (troque pelo seu IP). **localhost no PC dele aponta para o PC dele.**
4. Se a página não abrir, verifique docker compose ps; depois confira se a rede privada permite TCP 8080 pela política do Firewall do Windows e se o Wi‑Fi não isola os dispositivos. Não desative o firewall e não abra porta no roteador. Se só houver um PC, duas janelas do navegador em localhost testam a sala.
5. Encerre com docker compose down. Placar e jogadores ficam apenas em memória. Se 8080 estiver ocupada, configure FUT_PORT no .env e use a nova porta nos dois PCs. Pode definir FUT_BIND_IP para limitar à interface local escolhida. Com 127.0.0.1 só o PC anfitrião acessa. Use apenas numa rede confiável; não é uma implantação pública.

**Testes e alternativa sem Docker:** com Node.js 22+, use npm ci, npm test e npm run dev. O modo dev usa o mesmo backend e serve o frontend diretamente na porta 8080, sem Nginx. GET /health responde com o estado do servidor e o número de jogadores. Os testes de rede usam dois clientes WebSocket reais e cobrem chegada, movimento, sala cheia e reconexão de um substituto.

## Sequência depois do 1×1

| Etapa | Trabalho | Condição para seguir |
| --- | --- | --- |
| 02 · Afinar futebol | Capturar saídas de costas em eixo/diagonal; fixar alcance, cadência, lateral, quina e gol limpo pelos replays; confirmar o segundo toque. | Cada regra confirmada tem captura e teste reproduzível. Regra incerta fica configurável. |
| 03 · Bonecos próprios | Produzir dois atlases com oito direções, roupa modular, pivô, ciclos e detalhes assimétricos; melhorar trave e oclusão conforme a [ficha do boneco](pesquisa/ficha-tecnica-boneco.md). | Caminhada e uniformes legíveis em zoom de jogo; mesma posição lógica e mesma resposta a cliques. |
| 04 · Partida completa | Temporizador, reinício manual, salas privadas, reconexão com sessão, regra de desempate e testes com quatro jogadores. | A perda de conexão e a disputa de célula não quebram o placar nem deixam o jogo travado. |
| 05 · Acesso pela internet | TLS/WSS, proteção de salas, monitoramento e testes de latência e capacidade. Avaliar persistência só se precisar de histórico/contas. | Testado fora da LAN; só então publicar. |

PixiJS e TypeScript continuam opções para a etapa visual e expansão. O primeiro 1×1 não precisa deles: Canvas e JavaScript deixam simples rodar a bancada e testar a resposta real. A simulação está separada do desenho para trocar o renderizador sem refazer as regras.
