# Radar de Baleias — registro (04/12/2026)

Ferramenta nova em `Ferramentas/radar-de-baleias/`, seção "Estudar o mercado" do hub.
Desenho: [spec de 03/12](superpowers/specs/2026-12-03-radar-de-baleias-design.md) ·
plano: [04/12](superpowers/plans/2026-12-04-radar-de-baleias.md).

## O que faz

- **Panorama**: por mercado (BTC, ETH, HYPE, ações XYZ…), quanto as baleias estão long × short
  em dólar e a tabela das posições (lado, tamanho, alavancagem, entrada, PnL, funding, ROE,
  liquidação e distância, saldo, PnL 30 dias, estrela). Filtros de lado e tamanho; ordena por coluna.
- **Movimentos**: o que mudou entre uma coleta e a anterior (abriu, aumentou, reduziu, fechou,
  virou, liquidada), só eventos ≥ US$ 50 mil, últimos 7 dias.
- **Minhas**: carteiras com estrela ou coladas, em `localStorage` `atlas.radar.minhas.v1`
  (`[{end, apelido, desde, t}]`) e, com login, na nuvem (ver "Minhas na nuvem"). Com a aba aberta, confere a cada 60 s e avisa (balão e, se
  permitido, notificação do navegador). Mais de 3 mudanças de uma carteira viram um aviso só.
- **Do Claude**: `Ferramentas/radar-de-baleias/claude.json`, editado pelo Claude quando o dono
  pede no chat. Cada carteira com apelido, motivo (números do dia) e data.
- **Ficha** (`?w=0x…`): ao vivo, em todas as dex de perpétuos (principal + HIP-3: xyz, io, km…).
  Gráfico Lightweight Charts com setas de compra/venda (uma por vela e lado, com "N×"), linhas
  de entrada, liquidação e ordens abertas; cartões das posições; Histórico (por dia/individual),
  Ordens abertas e "Bot ou humano". Botão para buscar 7 dias mais antigos.

## Dados

- **Coletor**: `coletor/coletar.mjs`, rodado por `.github/workflows/radar-baleias.yml` a cada
  30 min (cron do GitHub, que atrasa), no "Run workflow" e em push nos arquivos do radar.
  Leaderboard público (39 MB, só no servidor) → `escolherBaleias` (2.000 maiores contas com
  volume no mês; corta vaults e endereços do sistema) → `clearinghouseState` na dex principal e
  na `xyz` → foto. 6 trabalhadores, um pedido a cada 130 ms (~920 de peso/min, teto 1.200).
  Medido em 04/12: 9 min por coleta.
- **Saída**: branch `radar-dados` (commit órfão único, `--force`): `baleias.json` (~390 KB),
  `posicoes.json` (foto compacta, só posições ≥ US$ 10 mil, ~660 KB, ~290 KB com gzip),
  `movimentos.json`. O site lê por `raw.githubusercontent.com` (CORS aberto, cache de ~5 min).
  Coleta com mais de 30% de falhas não publica.
- **Página**: `core/providers/hyperliquid.js` ganhou `posicoes`, `ordens`, `fills` (2.000 mais
  recentes, `userFills`), `fillsAntes` (pagina `userFillsByTime` para frente dentro da janela),
  `velas` e `marcas`. Lista de dex vem de `perpDexs`, uma vez por sessão.
- Fatos medidos: `userFills` vem do mais novo ao mais velho; `userFillsByTime` anda para frente a
  partir de `startTime`, 2.000 por vez; a API só guarda os 10.000 fills mais recentes.

## Selo de bot (`radar.js` → `notaBot`)

+30 se > 200 trades/dia; +25 se ativa em ≥ 22 das 24 h (UTC); +20 se ≥ 40% das ordens têm o
mesmo tamanho (com ≥ 20 trades); +25 se a mediana entre trades < 5 s. < 35 "parece humano",
< 65 "misto", senão "parece bot". Sempre com os motivos escritos.

## Testes

`node --test Ferramentas/radar-de-baleias/radar.test.cjs` (também no workflow, antes da coleta).

## Limitações

- Panorama e Movimentos só veem a dex principal e a `xyz`; a ficha vê todas.
- Movimento é o saldo entre duas fotos: vários trades no meio viram um só.
- "Liquidada" é inferência: posição sumiu com o preço a ≤ 2% da liquidação.
- Avisos só com a página aberta (sem push).
- Arte do card provisória (`assets/ferramentas/card-radar-provisoria.svg`).

## Largura (04/12/2026, noite)

A página usa a largura inteira da tela (`.wrap--larga` sem teto, só no `estilo.css` do radar),
porque a tabela do Panorama aparecia cortada. Fonte igual; a carteira (nome comprido) e a
posição (alavancagem @ entrada) quebram em duas linhas. Medido: cabe inteira a partir de
~1380 px de janela; abaixo disso a tabela rola para o lado.

## Estrela em todo lugar e Minhas na nuvem (04/12/2026, noite)

- A ☆ (`botaoEstrela` em `app.js`) aparece no Panorama, em Movimentos, nos cartões Do Claude e na
  ficha. Em Minhas o cartão tem "Tirar".
- **Nuvem**: `atlas_users/{uid}/radar/minhas`, campo `json` = `{itens, removidos}` (regra já existente
  de `atlas_users/{uid}/**`). Igual ao Finanças, **junção** e nunca "o mais novo vence":
  `Radar.juntarMinhas` une os dois lados; cada item tem `t` (ms) e cada remoção fica em
  `removidos[end]` (localStorage `atlas.radar.minhas.removidas.v1`); por carteira vale o que
  aconteceu por último. Celular vazio não apaga o PC. `onSnapshot`: o outro aparelho atualiza
  sozinho com a página aberta. Sem login (modo dev) fica só local. Linha `#mi-nuvem` diz a situação.

## Palpites do Claude com placar (13/12/2026)

- `claude.json` trocou as 7 carteiras de 04/12 por **10 escolhidas em 13/12**, cada uma com
  `palpite` `{mercado, contra?, direcao: "sobe"|"cai", ref, cenario}`. Também `cenarioGeral` (mostrado
  no topo da aba) e `conferirEm` (23/12, 02/01 e 12/01: dias 10, 20 e 30).
- `Radar.placarPalpite(palpite, marcas)` (puro, testado): preço de agora (ou razão `mercado ÷ contra`,
  ex.: ETH em BTC), variação desde `ref` e se está acertando. O cartão mostra "acertando",
  "errando" ou "no ponto de partida" (|variação| < 0,05%) e "dia N de 30". Preço vem das marcas da
  última coleta (~30 min).
- Para conferir: abrir a aba Do Claude nas datas de `conferirEm` e anotar o placar aqui.
- **Placar do Claude** (mesmo dia, pedido do dono: "não dá pra entender"): tabela no topo da aba Do
  Claude (`placarClaude` em `app.js`, `#cl-placar`). Colunas: carteira · posição dela no mercado do
  palpite (ao vivo, com entrada, alavancagem e PnL) · palpite em frase (`palpite.frase`, "Acho que
  o ETH vai estar abaixo de US$ 1.482 em 12/01") com selo "junto com/contra a baleia"
  (`palpite.comBaleia`) · preço do dia da escolha · agora · Dia 10/20/30. As colunas dos dias se
  preenchem sozinhas com o fechamento diário UTC (`Radar.fechamentoNoDia` + `H.velas(…, "1d")`,
  só depois que o dia acaba) e o topo soma "N de M conferências certas". Os cartões continuam abaixo.
