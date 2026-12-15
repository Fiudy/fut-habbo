# Fut-Habbo: roadmap de fidelidade ao Habblet

> **Para quem for implementar:** execute em etapas verificáveis, numa branch própria. Não altere a partida em execução nem declare equivalência sem apresentar a comparação.

**Objetivo:** chegar a um 1×1 LAN cuja quadra, boneco, caminhada e comportamento da bola correspondam à sala do Habblet usada na demonstração, e não a um futebol isométrico abstrato.

**Base preservada:** o commit [7620301](https://github.com/Fiudy/fut-habbo/commit/7620301b4759fe10aeb1d181cb1ae3498fb12904) é uma bancada de rede funcional, não uma referência visual. Preservar Docker Compose, frontend/backend, Nginx, WebSocket, dois jogadores, placar e estado autoritativo. Não usar os retângulos do boneco, a aparência da quadra nem os números do protótipo como gabarito. Não trocar a stack para encobrir problemas de fidelidade.

**Hierarquia:** a sala jogada com a **Bola (normal)** e o replay do Guilherme mandam na aparência e no comportamento observável. Nitro/Bobba/Open Hotel ajudam a entender como construir; Arcturus é hipótese de implementação para comparar. Origins, Desbug e Rebug são controles de outras variantes, não fontes para preencher lacunas do Habblet. O replay original é privado; versionar apenas anotações, medidas e material autorizado.

## Fase 0 · Baseline e gabarito

- [ ] Criar branch a partir da main e rodar os testes existentes; verificar os dois serviços, a página, o WebSocket e a entrada de dois clientes. Preservar a bancada que já funciona.
- [ ] Extrair do replay os quadros de repouso, aproximação, contato, saída de costas, bola rolando e trave. Registrar fonte, tempo, quadro, escala, o que está ocluído e confiança. Se o arquivo não estiver no ambiente, usar os registros existentes, continuar o que for possível e pedir só a gravação ou o quadro necessário.
- [ ] Marcar pelo menos quatro centros de casas reconhecíveis, uma linha do campo, uma trave e a base do avatar. Entregar um gabarito anotado com registro de zoom/origem e separar medidas observadas de números adotados para teste. Começar checando proporção 2:1, não assumir 64×32 px como medida universal.
- **Aceite:** referência, versão atual e diferença visível apresentadas no mesmo tamanho. Sem aprovar arte ou timing por descrição verbal.

## Fase 1 · Chão, grade, câmera e traves

- [ ] Extrair projeção e inversa para um módulo puro, com origem/zoom configuráveis e teste de ida e volta para centros e bordas nas quatro quinas. Usar a mesma transformação no desenho, hit-test, marca da casa e depuração.
- [ ] Refazer o piso pelo gabarito: direção e contraste das emendas, grama, bordas e marcações. **Cada quadrado lógico aparece como losango na vista normal**, mesmo sem mouse e sem modo debug. Hover e destino são realces adicionais, não a única forma de localizar uma casa.
- [ ] Calibrar primeiro no tamanho de referência (~19×15, estimado), depois mostrar o campo maior (23×17 é a primeira configuração). Aumentar a quantidade de casas, não deformar ou esticar textura e bonecos. Manter comparação com câmera fixa; não usar perspectiva livre ou inclinar para 30° por convenção.
- [ ] Separar postes, barra e rede em partes de frente/fundo e ordenar com avatar e bola. Remover a cadeira apenas da composição do projeto.
- **Aceite:** captura lado a lado com a projeção alinhada. Testar centro, quatro bordas e diagonal em dois níveis de zoom; quadrados visíveis e selecionáveis coincidem. Comparar a geometria pela largura de uma casa, não por resolução bruta.

## Fase 2 · Boneco fiel, sem substituto procedural

- [ ] Auditar licença **por arquivo/pacote** antes de incorporar sprites de Habbo/Habblet ou de terceiros. Código aberto de compositor não licencia arte. Se os sprites exatos estiverem autorizados, usá-los e registrar origem/permissão. Se não estiverem, preparar o compositor com encaixes e medir as proporções pela referência; pedir os arquivos autorizados para a versão exata. Arte original fiel é uma alternativa apenas se aprovada, nunca apresentada como sprite idêntico. Nada de boneco de retângulos, mascote genérico ou screenshot transformado em atlas.
- [ ] Reproduzir o pipeline de composição estudado no Nitro: camadas, ordem por direção, paleta, cabeça/corpo, pivô dos pés e atlas de quadros. Usar o Bobba como comparação em caminhada/pose. Testar um avatar de referência primeiro e só então duas variações de uniforme e aparência. Oclusão e espelhamento não podem trocar número ou braçadeira de lado.
- [ ] Validar pose parada e caminhada nas oito orientações, na quadra em escala normal. Usar filtragem por vizinho mais próximo; comparar âncora no piso e proporção do boneco em relação à casa. O número de quadros é resultado de medição ou hipótese identificada, não requisito “seis poses” por padrão.
- **Aceite:** prancha das oito direções e clipe de caminhada comparável. Nenhuma aprovação visual final com sprite improvisado. Se faltar permissão, registrar essa fase como pendente, sem travar as fases independentes.

## Fase 3 · Movimento do jogador, depois bola

- [ ] Instrumentar eventos próprios: comando, casa inicial, destino, célula reservada, início/fim do passo, direção e contato. Guardar trilha de eventos sem depender da pose desenhada. Rodar a mesma entrada duas vezes e comparar a sequência.
- [ ] Reconstruir a caminhada do replay: saída do repouso, andar reto/diagonal, mudar o destino no meio de um passo, cruzar perto da bola e parar. Sem deslizamento, pulo de casa ou giro contínuo; diferença de render/FPS não muda a sequência lógica. Comparar cliques em centro de casa, sobre o sprite da bola e além dela como entradas distintas. Não assumir que toda diagonal tem a mesma duração.
- [ ] Reproduzir aproximação sem contato, condução, chute direto, recuo e rolagem independente. Usar 26,50–27,33 s para o recuo e 30,90–32,23 s para aproximação/chute com desaceleração. Calibrar em grade, não em pixels brutos. Até confirmar em campo aberto, manter seis no recuo como configuração de teste e não como verdade do Habblet.
- [ ] Isolar rebote lateral, toque simultâneo na quina, trave frontal/traseira e eventual segundo toque; aplicar o protocolo R1/L1/Q1/Q2. Não trocar por física contínua, nem usar arbitrariedade ou sorteio do Arcturus como regra. Se o replay não resolve, registrar hipótese, experimento e resultado em aberto.
- **Aceite:** clipes sincronizados e sequência de casas com timestamps. Como meta inicial, para início/fim de passo claramente visível, diferença de até dois quadros numa captura de 30 fps depois de calibrada a escala. Se houver oclusão, medir só trecho visível, sem preencher o que não apareceu. Fixar tolerâncias no gabarito antes de ajustar o código.

## Fase 4 · Integração LAN e entrega de evidências

- [ ] Rodar os testes existentes e testes adicionais de projeção, seleção, passo, gol, rebote e repetição de entradas. Subir pelo Docker e validar frontend, health e WebSocket por Nginx.
- [ ] Testar primeiro em duas abas: cada cliente deve ver mesma sequência de células relevante, gol e placar. Depois testar em dois computadores com o IP do anfitrião. Se não houver dois PCs disponíveis, dizer “duas abas” ou “dois clientes WebSocket”, nunca “LAN física validada”.
- [ ] Entregar capturas lado a lado, vídeo curto, comandos para rodar e lista do que é medido, aproximado ou pendente (inclusive arte). Não reiniciar a bancada do Guilherme durante teste de outra branch; usar porta separada com FUT_PORT. Não mexer em firewall, serviços ou projetos alheios.
- **Aceite final:** nenhuma das três reclamações iniciais (boneco, movimento e grade) pode ser dada como resolvida sem evidência própria. Integrar à main só depois de validação visual do Guilherme. Lobby, ranking, novas telas, chips modernos e multiplayer pela internet ficam fora desta etapa.

## Arquivos de trabalho sugeridos

- Frontend: manter entrada atual e extrair projeção/hit-test, quadra e render/atlas do avatar de `frontend/main.js` quando isso facilitar testes; atualizar a cópia de arquivos do Docker e o servidor estático de desenvolvimento para as novas rotas.
- Backend: `backend/game.js` para fila de passos, contatos e regras; `backend/server.js` para transporte, não para física.
- Testes: preservar `test/game.test.js` e `test/lan.test.js`; adicionar fixtures com células e tempos relativos, incluindo o caso que motivou cada correção.
- Documentação: guardar o gabarito e o relatório de diferenças em `docs/pesquisa/`; capturas comparativas versionadas só quando autorizadas e sem dados da sessão.

