# Radar de Baleias — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ferramenta `Ferramentas/radar-de-baleias/` que mostra as maiores posições da Hyperliquid, o que mudou nelas e a ficha de cada carteira com gráfico.

**Architecture:** um coletor Node no GitHub Actions (a cada 30 min) grava 3 JSON numa branch `radar-dados`; a página lê esses JSON por `raw.githubusercontent.com` e busca ao vivo só a carteira aberta pelo provedor `core/providers/hyperliquid.js`. As contas puras ficam num único `radar.js` (UMD), usado pelo coletor e pela página, com testes `node --test`.

**Tech Stack:** JS puro (sem build), Node 24 no CI, Lightweight Charts 4.2.0 local, API pública `api.hyperliquid.xyz/info` e `stats-data.hyperliquid.xyz/Mainnet/leaderboard`.

**Spec:** `docs/superpowers/specs/2026-12-03-radar-de-baleias-design.md`

## Global Constraints

- Interface em pt-BR; cor de ação `--atlas-acao`; cantos só da escala `--atlas-r-*`; sem animação de entrada (visual sereno).
- Página leva `atlas-auth.js` + `atlas-secure.js` (tudo exige login); dev local com `?atlas-dev=1`.
- Só API grátis, sem chave. Nunca baixar o leaderboard no navegador.
- Texto nunca recomenda comprar/vender; bot é sempre "parece", com motivo.
- Mercados: perpétuos nativos + dex `xyz` (coin com prefixo `xyz:`).
- Limite da API: 1.200 de peso/min por IP; `clearinghouseState` pesa 2.

## Review Focus

1. Carteira sem posição nenhuma ou endereço inválido colado → ficha mostra "sem posições abertas" / recusa o endereço, sem quebrar. (teste em `normalizarEndereco` e na ficha)
2. Branch `radar-dados` ainda vazia (primeira execução) ou JSON fora do ar → Panorama/Movimentos mostram estado vazio explicado e a ficha continua funcionando ao vivo. (teste de `lerFoto` com null)
3. Primeira foto sem anterior → nenhum evento falso de "abriu" para as 2.000 carteiras. (teste em `diferencas`)
4. Moeda `xyz:SP500` → gráfico usa velas da `xyz`, rótulo sem o prefixo. (teste em `rotuloMoeda`)
5. Fills além de 2.000 → paginação por tempo para no fim e não repete fill. (teste em `juntarFills`)

---

### Task 1: contas puras (`radar.js`)

**Files:** Create `Ferramentas/radar-de-baleias/radar.js`, Test `Ferramentas/radar-de-baleias/radar.test.cjs`

**Produces (`window.Radar` / `module.exports`):**
- `normalizarEndereco(s) -> string|null` (0x + 40 hex, minúsculo)
- `rotuloMoeda(coin) -> string` (`"xyz:SP500"` → `"SP500"`), `ehXyz(coin) -> bool`
- `escolherBaleias(linhasLeaderboard, n=2000) -> [{end, nome, saldo, pnl:{dia,semana,mes,sempre}, vlmMes}]` — só `vlm` do mês > 0, ordem por saldo.
- `posicoesDe(estado, end) -> [{end, coin, lado:"long"|"short", tam, valor, entrada, liq, pnl, roe, alav, funding}]` a partir de `clearinghouseState`.
- `resumoMercado(posicoes, coin) -> {coin, longUsd, shortUsd, nLong, nShort, pctLong}`
- `diferencas(antes|null, depois, agoraMs) -> [{t, end, coin, tipo, lado, valor, preco, delta}]` com `tipo` ∈ abriu/aumentou/reduziu/fechou/virou/liquidada; `antes` null → `[]`; mudança < 5% do tamanho ignorada; "liquidada" quando fechou e o último preço de marca estava a ≤ 2% da liquidação.
- `notaBot(fills) -> {nota:0..100, faixa:"parece humano"|"misto"|"parece bot", motivos:[string]}` — sinais: trades/dia > 200 (+30), atividade em ≥ 22 das 24 h (+25), tamanho mais repetido ≥ 40% dos fills (+20), mediana entre fills < 5 s (+25). Faixas: < 35 humano, < 65 misto.
- `juntarFills(paginas) -> fills` sem duplicar (`tid`), ordem por tempo.
- `marcadores(fills, coin) -> [{time (s), position, color, shape, text}]` para Lightweight Charts, um por fill agregado por vela não, por fill; compra embaixo verde, venda em cima vermelha.
- `porDia(fills) -> [{dia, coin, dir, lado, precoMedio, tam, pnl, taxas, n}]`

- [ ] Testes com os 5 casos do Review Focus + um caso feliz por função; rodar `node --test Ferramentas/radar-de-baleias/radar.test.cjs` (falha), implementar, rodar (passa), commit.

### Task 2: coletor + workflow

**Files:** Create `Ferramentas/radar-de-baleias/coletor/coletar.mjs`, `.github/workflows/radar-baleias.yml`

**Consumes:** Task 1.
**Produces (branch `radar-dados`, raiz):** `baleias.json` `{geradoEm, baleias:[…escolherBaleias]}`, `posicoes.json` `{geradoEm, posicoes:[…posicoesDe], resumo:[…resumoMercado], marcas:{coin:preco}}`, `movimentos.json` `{geradoEm, eventos:[…] (7 dias, máx 3.000)}`.

- [ ] `coletar.mjs <dirSaida> [dirAnterior]`: leaderboard → `escolherBaleias` → para cada carteira `clearinghouseState` principal + `dex:"xyz"` com ~18 pedidos/s no máximo do limite (pausa 3,5 s a cada 60 chamadas; 429 → espera 20 s e tenta de novo, 3 vezes) → `diferencas` com o `posicoes.json` anterior → grava os 3 arquivos.
- [ ] Workflow: `schedule "*/30 * * * *"` + `workflow_dispatch` + push nos arquivos do radar; job de testes (`node --test`) sempre; job de coleta só em schedule/dispatch, `permissions: contents: write`, baixa a branch anterior (se existir) e publica commit órfão único com `git push --force` na `radar-dados`. `concurrency: radar-baleias`.
- [ ] Rodar local com `node … coletar.mjs <tmp>` limitado (`RADAR_MAX=40`) e conferir os 3 arquivos; commit.

### Task 3: provedor Hyperliquid ampliado

**Files:** Modify `core/providers/hyperliquid.js`

**Produces:** `posicoes(end) -> Promise<[estadoPrincipal, estadoXyz]>`, `ordens(end) -> Promise<[]>` (`frontendOpenOrders` nas duas dex), `fills(end, desdeMs) -> Promise<[]>` (`userFillsByTime`, pagina até 10 páginas), `velas(coin, intervalo, inicioMs, fimMs) -> Promise<[{time,open,high,low,close}]>`, `marcas() -> Promise<{coin:preco}>` (`allMids` nas duas dex). Capabilities atualizadas; `volumePerps` inalterado.

- [ ] Implementar com o `postar` existente; conferir no navegador do Claude com uma carteira real; commit.

### Task 4: página, abas e ficha

**Files:** Create `Ferramentas/radar-de-baleias/index.html`, `estilo.css`, `app.js`, `ficha.js`, `claude.json`

**Consumes:** Tasks 1–3. Dados de `https://raw.githubusercontent.com/juniordezzz-cell/atlas/radar-dados/<arquivo>`.

- [ ] Abas Panorama, Movimentos, Minhas, Do Claude; ficha em painel com `?w=0x…` (também `?aba=`). Minhas em `localStorage` `atlas.radar.minhas.v1` `[{end, apelido, desde}]`; avisos a cada 60 s só nas abas Minhas/Do Claude abertas, comparando `posicoesDe` com a última leitura (`diferencas`).
- [ ] Ficha: seletor de moeda entre as posições/fills, tempos 15m/1h/4h/D, `marcadores` + linhas de entrada/liquidação/ordens; cartões de posição; abas Ordens, Histórico (Por dia / Individual), Resumo (PnL do `baleias.json` e `notaBot`).
- [ ] `claude.json`: `{atualizadoEm, carteiras:[{end, apelido, motivo, desde}]}` com carteiras reais escolhidas pelos dados.
- [ ] Conferir no navegador do Claude (localhost, `?atlas-dev=1`): cada aba, ficha de carteira com posição em BTC e com `xyz`, endereço inválido, celular; commit.

### Task 5: entrar no site e documentar

**Files:** Modify `pages/ferramentas.html` (card em "Estudar o mercado", contador), `core/ui/atlas-listas.js` (FERRAMENTAS + APRENDA m9), `sw.js` (v111), `docs/apis/inventario.md`, `CLAUDE.md`, `referencias` não; Create `assets/ferramentas/card-radar-provisoria.svg`, `docs/radar-de-baleias-2026-12-04.md`.

- [ ] Fazer, conferir o hub e o menu, rodar todos os testes da bancada, commit e push na `main` (regra do dono desde 30/11).
