# Fut-Habbo

Projeto independente de futebol isométrico em navegador. A primeira etapa é estudar o futebol do Habbo e suas variantes comunitárias antes de escolher o comportamento que será reproduzido. O protótipo em rede local tem uma quadra 1×1.

## Jogar em rede local

No PC anfitrião, execute `docker compose up --build -d`. Abra `http://localhost:8080`. No outro PC da mesma rede, abra `http://IP-DO-ANFITRIÃO:8080`.

[Configuração, regras do protótipo e próximos passos](docs/roteiro.md).

## Revisão de fidelidade ao Habblet

A versão LAN atual é a base de rede; a quadra, o boneco e o movimento ainda não passaram na revisão de fidelidade.

- [Roadmap e critérios de aceite](docs/roadmap-fidelidade-habblet.md)

## Pesquisa

- [Fontes, vídeos e referências visuais](docs/pesquisa/fontes.md)
- [Mecânicas por variante e leitura do Arcturus](docs/pesquisa/mecanicas.md)
- [Roteiro de capturas e testes de fidelidade](docs/pesquisa/validacao.md)

- [Rodada 02: do clique ao gol](docs/pesquisa/mecanica-rodada-02.md)

- [Rodada 03: ensaio na quadra do Habblet](docs/pesquisa/habblet-ensaio-na-quadra.md)
- [Rodada 04: replay do Habblet, com tempos e trajetórias](docs/pesquisa/habblet-replay-demonstracao.md)
- [Rodada 05: chute de costas, lateral e quina](docs/pesquisa/recuo-colisao-e-quina.md)
- [Rodada 06: código aberto de avatar, sprites e caminhada](docs/pesquisa/avatar-sprites-e-caminhada.md)
- [Rodada 07: ficha técnica do boneco](docs/pesquisa/ficha-tecnica-boneco.md)

## Como registrar novas descobertas

Identifique a variante, a data ou versão, a fonte e o que se pode verificar. Separe observação direta, regra publicada, leitura de emulador e relato comunitário. Uma imagem comprova composição visual, não a física da bola. Um emulador comprova o que ele implementa, não o que o servidor oficial executa.

Imagens, vídeos e código de terceiros são referenciados na origem. Não publique sprites, áudios, clientes, binários nem pacotes de emuladores aqui sem verificar a permissão de redistribuição. O projeto não é afiliado nem endossado pela Sulake.

[Montagem do gramado, zoom e catálogo de assets](docs/montagem-da-quadra.md)
