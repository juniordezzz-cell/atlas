# Simulador de Pools de Liquidez — registro (17/11/2026)

Ferramenta própria em `Ferramentas/simulador-de-pool/`. Ela começou como aba
do Scanner, e no mesmo dia o dono pediu que virasse **ferramenta separada e
maior**. As **Estratégias de Pools** ensinam o conceito. O **Simulador** usa
pools reais, como um simulador no estilo da Metrix Finance.

## O que faz

- **Pools** (coluna da esquerda, fixa ao rolar): as pools do Scanner que não
  são `oculta`, com TVL de no mínimo US$ 100 mil e endereço conhecido. Busca
  por token ou par (WETH = ETH, USDC.e = USDC). Pendentes aparecem marcadas.
- **Gráfico grande** com velas **diárias (180) ou por hora (168)** da pool, a
  faixa roxa arrastável, a linha do preço de agora e o início do teste.
- **Simulação** (direita): depósito, faixa e atalhos (±5/10/20/50%,
  "1 semana" e "1 mês" pela oscilação real, cheia). Mostra a taxa estimada
  de hoje e o APR, e o **teste** de 7/30/90/180 dias (diário) ou 1/3/7 dias
  (por hora): taxas, tempo na faixa, posição sem taxa, só segurar, resultado
  e mini gráfico. Tem "Acompanhar no Radar" (grava a mesma marca ★ que o
  Scanner lê) e um link para as Estratégias.
- **Outras larguras de faixa:** a tabela roda todos os atalhos no mesmo
  período e com o mesmo dinheiro e marca a melhor. Mostra que faixa estreita
  rende mais taxa, mas sai da faixa e troca mais tokens.
- **Em qual plataforma montar?:** botão que roda a mesma faixa em até 6
  outras pools do par (uma de cada vez, por causa do limite da
  GeckoTerminal). Inverte as pools com tokens em ordem trocada e não mostra
  ranking de uma faixa antiga.
- **Se montar hoje e o preço terminar em −50%…+50%:** composição, valor da
  pool sem taxa, só segurar e a diferença que as taxas precisam cobrir.

## Dados e regras

- Pools: `../scanner-pools/servidor.js` (`ScannerServidor.carregar`,
  `paraPool`, `semDuplicatas`, `trilhoEfetivo`, `enderecoPool`) com
  `core/atlas-supabase-config.js`. **As regras do Scanner (spec de 26/09) não
  mudam**: o Simulador só lê.
- Velas: `api.geckoterminal.com/api/v2/networks/{rede}/pools/{end}/ohlcv/{day|hour}`
  em `currency=usd` e `currency=token`, com cache de 10 min. Rede pelo mapa
  do coletor (`config.GECKO_NET`).
- Conta: `clAmt` (a mesma das Estratégias). Taxa por vela = fee × volume da
  vela × min(1, valor × concentração ÷ TVL) × fração da vela dentro da faixa.
  **Limite escrito na tela:** sem a liquidez preço a preço (ticks), a fatia
  sai do TVL total, que é o de hoje, então pode superestimar em pools muito
  concentradas.

## Ligações

- Card na bancada (DeFi e renda), com arte **provisória**
  `assets/ferramentas/card-simpool-provisoria.svg`. O dono vai gerar a capa
  definitiva; quando chegar, trocar o `src` para `card-simpool.webp`.
- Menu lateral: "Simulador de Pools" no grupo Ferramentas.
- Scanner: a aba saiu. Cada linha de pool do servidor tem um link para
  `simulador-de-pool/index.html?pool=<sid>`.
- Estratégias: o botão "Simulador de pool" abre `?simular=TOKEN[/PAR]`.

## Testes

`Ferramentas/simulador-de-pool/simulador.test.cjs` (9), no CI
`scanner-testes.yml`: preço parado sem perda e taxa exata, fora da faixa sem
taxa, fatia limitada a 100%, inversão, tokens do par e (desde 29/11) tempo
na faixa e faixa guardada. A página foi conferida com pools e velas simuladas
(sem acesso à rede neste ambiente). Em 29/11 foi conferida com dados reais da
GeckoTerminal (SOL/USDC na Orca), no desktop e no celular.

## Tempo na faixa (29/11/2026)

Pedido do dono: saber quantos dias o preço ficou dentro e fora da faixa da
pool (ex.: SPCX, 160 dias entre 120 e 180 com ~20 abaixo = 140 dentro), com a
faixa escolhida por ele e adaptada a cada ativo.

- **Painel "Tempo na faixa"** na coluna da direita, logo abaixo dos atalhos de
  faixa: frase pronta ("Nos últimos 180 dias, o preço fechou X dias dentro…
  e Y fora: A abaixo e B acima"), linha do tempo com uma barrinha por vela
  (verde dentro, amarelo acima, vermelho abaixo), números (dentro, abaixo,
  acima, saídas), maior trecho seguido dentro e há quanto tempo está como
  está agora. Atualiza ao digitar a faixa, ao usar um atalho e ao arrastar.
- **Conta:** `tempoNaFaixa(linhas, a, b, porDia)` em `simulador.js`, pelo
  **fechamento** de cada vela, sobre **todas** as velas carregadas (diário =
  180 dias; por hora = 7 dias, convertidos em dias). Não depende do período
  do teste (7/30/90/180). Saída = vela dentro seguida de vela fora.
- **Faixa guardada por par:** toda faixa que a pessoa digita, escolhe por
  atalho ou arrasta fica em `localStorage` `atlas.simpool.faixas.v1`, chave
  `BASE/COTACAO` (ex.: `SOL/USDC`). Ao abrir qualquer pool do mesmo par, a
  faixa volta; numa pool com os tokens trocados (USDC/SOL) volta invertida.
  A faixa automática (±10%) **não** é guardada. Link "Esquecer" no painel.
- **Indicador do TradingView com a mesma conta:**
  `Ferramentas/simulador-de-pool/pool_range_time.pine` (Pine v6). Lá a faixa
  de cada ativo fica numa lista nas configurações (`UNI=5-15`, uma por linha),
  porque o TradingView não guarda configuração por ativo.
