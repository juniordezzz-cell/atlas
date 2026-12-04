# Radar de Baleias — desenho (03/12/2026)

Ferramenta nova em `Ferramentas/radar-de-baleias/`. Pedido do dono em 03/12/2026.

## Por que existe

O dono quer acompanhar o que as grandes carteiras da Hyperliquid fazem (abrem
long/short, aumentam, realizam lucro ou tomam prejuízo) para tentar antecipar
movimentos de mercado. Uma tentativa anterior não funcionou; o motivo mais
provável é que a API não lista baleias, só responde sobre carteiras já conhecidas.
Referência visual: o Whale Tracker do Yield Lab (lista por mercado, ficha da
carteira com gráfico, posições, ordens e histórico).

## Objetivos

1. Descobrir as maiores posições abertas por mercado, com filtros.
2. Ficha de qualquer carteira: gráfico com marcas de compra e venda, posições,
   ordens abertas e histórico com lucro realizado.
3. Dizer se a carteira parece bot, com o motivo.
4. Acompanhar carteiras escolhidas pelo dono ("Minhas") e carteiras escolhidas
   pelo Claude, com o motivo de cada uma ("Do Claude").
5. Um feed do que mudou nas carteiras grandes ("Movimentos").
6. Tudo grátis: só API pública da Hyperliquid e GitHub Actions.

## Não-objetivos (agora)

- Alertas com o site fechado (push). Com o site aberto, sim.
- Histórico completo de todas as carteiras da corretora.
- Spot e outras corretoras. Só perpétuos da Hyperliquid (nativos e `xyz`).
- Lista "Do Claude" gravada pelo conector MCP: por ora é um arquivo que o
  Claude edita quando o dono pede no chat.
- Sincronizar "Minhas" entre aparelhos (fica no `localStorage`; nuvem depois).

## Anti-objetivos

- Recomendar comprar ou vender. A ferramenta mostra o que as carteiras fazem,
  nunca o que o dono deve fazer.
- Afirmar que uma carteira é bot ou de alguém como fato: sempre "parece", com o
  motivo.
- Baixar os 39 MB do leaderboard no navegador.

## Caminhos considerados

- **A. Coletor no GitHub Actions + navegador ao vivo (escolhido pelo dono).**
  O coletor filtra as baleias e tira uma foto das posições a cada ~30 min; o
  navegador busca ao vivo só a carteira aberta. Rápido, grátis, aguenta celular.
- B. Só navegador, descobrindo baleias pelos trades ao vivo: lista começa vazia,
  depende da página ficar aberta.
- C. Supabase (como o Scanner): funcionaria, mas cria tabelas e custo de cota
  para um dado que cabe num arquivo estático.

## Como funciona

### 1. Coletor (`.github/workflows/radar-baleias.yml` + script Node)

- Roda a cada 30 min (cron do GitHub, que atrasa; aceitável porque a ficha da
  carteira é sempre ao vivo) e no botão "Run workflow".
- Baixa o leaderboard (`stats-data.hyperliquid.xyz/Mainnet/leaderboard`) e
  escolhe ~2.000 carteiras: maior saldo com volume no mês > 0 (corta vaults e
  endereços do sistema, como o de US$ 13 bi sem trades visto no teste).
- Para cada uma, `clearinghouseState` na dex principal e na `xyz`, respeitando
  o limite de 1.200 de peso por minuto (pausas e nova tentativa no 429).
- Compara com a foto anterior e gera os eventos: abriu, aumentou, reduziu,
  fechou, virou de lado, liquidada (some com prejuízo perto do preço de liquidação).
- Grava 3 arquivos pequenos numa branch própria `radar-dados` (não suja o
  histórico da `main`): `baleias.json` (carteiras + PnL do leaderboard),
  `posicoes.json` (foto atual, por mercado) e `movimentos.json` (últimos 7 dias).
  O site lê por `raw.githubusercontent.com` (CORS aberto).
- Lógica pura (filtro, diferença entre fotos, nota de bot) em módulo com testes
  `node --test`, rodando no CI como as outras ferramentas.

### 2. Página (`Ferramentas/radar-de-baleias/`)

Mesma moldura das ferramentas (auth, cenário, `_comum/ferramenta.css`,
Lightweight Charts 4.2.0 local). Chamadas de rede pelo provedor
`core/providers/hyperliquid.js`, ampliado com: posições, ordens abertas,
fills por período (paginando além dos 2.000) e velas (`candleSnapshot`).

Abas:

- **Panorama** — escolhe o mercado (BTC, ETH, SOL, HYPE, ações `xyz`…). No
  topo: quantas baleias e % long × short do total, com o valor em dólar. Tabela
  como no print: carteira, lado, tamanho, alavancagem, entrada, liquidação, PnL
  aberto, funding, ROE, selo de bot, estrela. Filtros: lado e tamanho mínimo
  (US$ 10 mil / 100 mil / 1 mi). Ordenação por coluna.
- **Movimentos** — feed do coletor, mais recente primeiro: "0x45d2 abriu short
  de US$ 23 mi em BTC a 77.001". Filtros: mercado, tipo de evento, tamanho,
  só minhas/do Claude.
- **Minhas** — carteiras com estrela, ou coladas pelo endereço, com apelido.
  Com a aba aberta, confere a cada 60 s e avisa (toast e, se o dono permitir,
  notificação do navegador) quando uma abre, fecha ou muda posição.
- **Do Claude** — lista de `claude.json` no repositório: endereço, apelido,
  motivo e data. Mesmos avisos da aba Minhas.
- **Ficha** (abre ao clicar numa carteira; link próprio `?w=0x…`) — gráfico de
  velas da moeda escolhida (15m/1h/4h/D) com setas de compra (verde) e venda
  (vermelha) nos fills, linhas de entrada, liquidação e ordens abertas; cartões
  das posições abertas; abas Ordens abertas, Histórico (por dia ou individual,
  com PnL e taxas, como no segundo print) e Resumo (PnL do leaderboard em
  dia/semana/mês/sempre, taxa de acerto e selo de bot com os motivos).

### 3. Selo de bot

Nota de 0 a 100 com motivos visíveis, calculada sobre os fills: trades por dia,
horas do dia com atividade (24 h sem pausa = suspeito), tamanho de ordem muito
repetido, tempo médio entre ordens, proporção de ordens que só criam liquidez.
Faixas: "parece humano", "misto", "parece bot". Análise mais funda: o dono
pergunta ao Claude no chat.

### 4. Integração no site

Card no hub (`pages/ferramentas.html`), entrada em `core/ui/atlas-listas.js`,
versão nova no `sw.js`, registro em `docs/` e linha no `CLAUDE.md`, endpoint
novo em `docs/apis/inventario.md`.

## Deixado para quem constrói

Nomes de funções e arquivos internos, visual fino dentro do padrão do site,
número exato de carteiras (limitado pelo tempo do coletor), lista de mercados
padrão do Panorama.
