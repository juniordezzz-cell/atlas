# Mercado · aba Rendimentos vira vitrine de pools (29/11/2026)

Pedido do dono: a aba Rendimentos tem que ser objetiva sobre pool de
liquidez, sem precisar abrir o Scanner Pools.

## O que mudou

- **"Dólar parado" → "Dólar rendendo"** (stablecoin emprestada ou em
  poupança). Mesmos dados (`AcademyData.rendimentos()`).
- **Centro: "Melhores pools de liquidez"** no lugar do gráfico
  "Rendimento × risco". Top 10 das Sólidas (botão "Ver top 20"), com
  filtro no cabeçalho: Melhor nota · Maior razão · Maior rendimento.
  Cada linha: ícones do par, rede · DEX · taxa · TVL, a **razão**
  (volume do dia ÷ TVL, cores do Scanner: verde ≥ 3×, amarelo ≥ 1×,
  vermelho abaixo), rendimento e nota. Clique abre o Simulador de Pools.
- **Busca por ativo** no centro: procura nas Sólidas e Pendentes (a
  pendente vem marcada) pelo símbolo de cada lado, pelo id CoinGecko do
  token e por apelido de empresa (`APELIDO` em `dashboard.js`: "nvidia"
  → NVDA, "tesla" → TSLA…). Até 20 resultados.
- **Baixo: "Pools do Scanner"** com filtros no cabeçalho — Sólidas ·
  Pendentes · Todas, Rede (com contagem), Par (classe do coletor:
  dólar com dólar, grande com dólar, grande com grande, com altcoin) e
  TVL mínimo. Colunas: Pool, Rede · DEX, Par, Taxa, Nota, Razão,
  Rendimento, Taxas 24h, TVL, Volume 24h, TVL 7d, Idade. A ordem
  escolhida sobrevive à troca de filtro (`opts.estado` em `tabela`).
- Ícones dos tokens: `core/atlas-token-icons.js` passou a ser carregado
  no Mercado (regra "ícone do token sempre").

## Dados

`AcademyData.scannerTodas()` (`mercado/js/market-data.js`): todas as
pools que o Scanner mostra (mesma `trilhoEfetivo`; ocultas ficam de
fora), maior nota primeiro, com `grupo`, `razao`, `classe`, `taxas24h`
e `idadeDias`. Cache **só em memória** por 5 min — as pools completas
são pesadas demais para o localStorage do `guardado()`.
`scannerPools(n)` passou a derivar dela.

Taxas 24h = volume do dia × fee tier; sem fee tier, APR da fonte ÷ 365
× TVL (mesma estimativa do Scanner).

## Limitações

- A busca não acha pool que o Scanner não coletou ou que esconde
  (razão ≤ 0,50, TVL < $100 mil, bloqueada).
- Pools sem APR aparecem com "—" no rendimento (só na busca e na tabela;
  o top 10 exige APR).

## Ajuste no mesmo dia: busca e frase do topo

- A busca de ativo saiu do topo e fica **embaixo da esteira, à
  esquerda**, em todas as abas do Mercado. É a mesma caixa (mesmos
  ouvintes): `renderDashboard` a move para `.mk-busca-topo` e a devolve
  ao topo no `__academyOnLeave` (página do ativo). Com ela fora, o topo
  some (`body.mk-sem-topbar`).
- A **frase do dia** ("Dólar rende 3,04% na Aave…") saiu das quatro
  abas (DeFi, Tokens, RWA, Rendimentos), pela regra "mudança vale para
  as telas irmãs". `topo()` agora só monta os 5 números.
