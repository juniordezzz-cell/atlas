"""Onde o coletor procura e com que régua. Espelha as listas do Scanner no site
(Ferramentas/scanner-pools/index.html: LLAMA_CHAINS, MY_DEXES, GECKO_SOURCES),
conferidas nas APIs em 22–23/09/2026."""

from __future__ import annotations

import os
import re
from datetime import datetime, timezone

# Pedido posterior: TVL >= US$ 100 mil obrigatório; razão > 0,50 (0,40 ou mais
# nos degraus 1 a 4 da pirâmide e nas preferidas: RAZAO_MIN_DEGRAU, 24/12/2026).
# Volume absoluto não tem piso independente.
# A GeckoTerminal libera ~6 pedidos/min por IP (medido em 23/09/2026; a
# documentação fala em 30, mas acima de 6/min cada 429 custa 15 s). Com 10 s
# entre pedidos a coleta inteira fica em ~30 min, dentro dos 55 do workflow.
GECKO_INTERVALO_S = 10.0
GECKO_PAGINAS = 2                  # 20 pools por página, as mais movimentadas primeiro
GECKO_PAGINAS_GRANDES = {          # DEXs com muitas pools boas que só a GeckoTerminal cobre
    "pancakeswap-v3-bsc": 8,
    "pancakeswap_v2": 6,
    "pancakeswap-infinity-clmm": 5,
    "meteora": 4,
    "meteora-damm-v2": 3,
}
CACHE_TOKEN_DIAS = 7
LEITURAS_DIAS = 30
FALHAS_PARA_SUMIR = 3
# Consultas de segurança de token por coleta (~17 min). Com 6 coletas por dia e
# cache de 7 dias, o acervo cresce ~600 tokens/dia; até ser consultado, conta como Caça.
MAX_TOKENS_POR_COLETA = 100

# chain na DefiLlama -> rótulo da rede no ATLAS
LLAMA_CHAINS: dict[str, str] = {
    "Solana": "Solana", "Base": "Base", "Arbitrum": "Arbitrum", "BSC": "BNB Chain",
    "Ethereum": "Ethereum", "OP Mainnet": "Optimism", "Polygon": "Polygon",
    "Avalanche": "Avalanche", "Sui": "Sui", "Hyperliquid L1": "HyperEVM",
    "Robinhood Chain": "Robinhood",
}

# rótulo da rede -> slug da rede na GeckoTerminal (conferido em /networks em 23/09/2026)
GECKO_NET: dict[str, str] = {
    "Solana": "solana", "Base": "base", "Arbitrum": "arbitrum", "BNB Chain": "bsc",
    "Ethereum": "eth", "Optimism": "optimism", "Polygon": "polygon_pos",
    "Avalanche": "avax", "Sui": "sui-network", "HyperEVM": "hyperevm", "Robinhood": "robinhood",
}

_PROJETOS: dict[str, str] = {
    "uniswap-v4": "Uniswap", "uniswap-v3": "Uniswap", "uniswap-v2": "Uniswap", "uniswap": "Uniswap",
    "raydium-clmm": "Raydium", "raydium-amm": "Raydium", "raydium": "Raydium",
    "orca-dex": "Orca", "orca": "Orca", "orca-whirlpool": "Orca", "orca-whirlpools": "Orca",
    "pancakeswap-amm-v3": "PancakeSwap", "pancakeswap-amm": "PancakeSwap", "pancakeswap-amm-v2": "PancakeSwap",
    "meteora-dlmm": "Meteora", "meteora-amm": "Meteora", "meteora-dammv2": "Meteora",
    "aerodrome-slipstream": "Aerodrome", "aerodrome-v1": "Aerodrome", "aerodrome": "Aerodrome",
    "velodrome-v2": "Velodrome", "velodrome-v3": "Velodrome", "velodrome-slipstream": "Velodrome",
    # Aero (fusão de 21/10/2026): a DefiLlama ainda não listava em 22/10; nomes previstos
    "aero": "Aero", "aero-slipstream": "Aero", "aero-v1": "Aero", "aero-volatile": "Aero", "aero-cl": "Aero",
    "camelot-v2": "Camelot", "camelot-v3": "Camelot",
    "thena-v1": "THENA", "thena-fusion": "THENA", "thena": "THENA",
    "kamino-liquidity": "Kamino", "sushiswap": "SushiSwap", "sushiswap-v3": "SushiSwap",
    "curve-dex": "Curve", "quickswap-dex": "QuickSwap", "quickswap-v3": "QuickSwap",
    "joe-v2.2": "LFJ", "joe-v2.1": "LFJ", "joe-v2": "LFJ", "joe-dex": "LFJ",
    "pharaoh-v3": "Pharaoh", "pharaoh-exchange": "Pharaoh", "cetus-clmm": "Cetus", "cetus-amm": "Cetus",
    "hyperswap-v3": "HyperSwap", "hyperswap-v2": "HyperSwap", "project-x": "Project X",
    "ramses-cl-v2": "Ramses", "ramses-v2": "Ramses",
}

# DEXes que a DefiLlama cobre com volume + APR de taxa
LLAMA_PROJECTS: set[str] = {
    "Uniswap", "Raydium", "Orca", "Aerodrome", "Camelot", "Kamino", "SushiSwap", "Curve",
    "QuickSwap", "LFJ", "Pharaoh", "Cetus", "HyperSwap", "Project X", "Ramses", "Aero",
}

# Fusão Aero (21/10/2026 20:00 em Nova York = 22/10 00:00 UTC): Aerodrome e
# Velodrome viraram Aero e as emissões antigas pararam. A DefiLlama seguiu
# publicando apyReward velho (137 das 139 aerodrome-v1 em 22/10), e a pool
# WETH/cbBTC CL1 subia no ranking por 4.515% de emissão que não existia mais.
# Pool de slug antigo rende só a taxa daqui em diante.
FUSAO_AERO = datetime(2026, 10, 22, tzinfo=timezone.utc)
FAMILIAS_LEGADO_AERO = ("aerodrome", "velodrome")

# Aero direto da rede (pools/aero.py): LpSugar de cada rede, tirado da config
# do app app.aero.xyz e conferido com count() em 22/10/2026 (Base 652 pools,
# Optimism 85, Ethereum 58, Arbitrum 30). Ink (0xd87aE3…) fica de fora com a rede.
AERO_SUGAR: dict[str, str] = {
    "Base": "0xb2A7bDB79FbE254DdAeB151c9ff7649bddad48E5",
    "Optimism": "0x25eC650f0b213300D9576923f1cd2C06428D322E",
    "Ethereum": "0xa916A76b052AcD3b0FF6Cc76b55602fba456a85C",
    "Arbitrum": "0xee717411f6E44F9feE011835C8E6FAaC5dEfF166",
}
# RPC pública, sem chave. Para usar uma com chave (Alchemy, QuickNode, a da
# Coinbase), basta o secret ATLAS_RPC_BASE / _OPTIMISM / _ETHEREUM / _ARBITRUM.
RPC_PUBLICA: dict[str, str] = {
    "Base": "https://mainnet.base.org",
    "Optimism": "https://mainnet.optimism.io",
    "Ethereum": "https://ethereum-rpc.publicnode.com",
    "Arbitrum": "https://arb1.arbitrum.io/rpc",
}
# chain da DefiLlama coins (preço atual) por rede do ATLAS
LLAMA_COINS_CHAIN: dict[str, str] = {"Base": "base", "Optimism": "optimism",
                                     "Ethereum": "ethereum", "Arbitrum": "arbitrum"}
# token sem preço na DefiLlama (o AERO novo, 0x3f5bf3…, em 22/10) vai à GeckoTerminal;
# o teto limita a espera (30 por pedido, ~10 s cada)
AERO_PRECO_GECKO_MAX = 90


def rpc_url(rede: str) -> str | None:
    chave = os.environ.get("ATLAS_RPC_" + rede.upper().replace(" ", "_"), "").strip()
    return chave or RPC_PUBLICA.get(rede)

# DEXes puxadas da GeckoTerminal (a DefiLlama não traz volume delas)
GECKO_SOURCES: dict[str, list[dict]] = {
    "PancakeSwap": [
        {"rede": "BNB Chain", "dexes": ["pancakeswap-v3-bsc", "pancakeswap_v2", "pancakeswap-infinity-clmm"]},
        {"rede": "Base", "dexes": ["pancakeswap-v3-base", "pancakeswap-v2-base", "pancakeswap-infinity-clmm-base"]},
        {"rede": "Arbitrum", "dexes": ["pancakeswap-v3-arbitrum", "pancakeswap-v2-arbitrum", "pancakeswap-stableswap-arbitrum"]},
        {"rede": "Robinhood", "dexes": ["pancakeswap-v3-robinhood", "pancakeswap-v2-robinhood"]},
        # Ethereum e Solana: a PancakeSwap está nas duas e o coletor não lia
        # (slugs conferidos em /networks/{rede}/dexes, 08/10/2026)
        {"rede": "Ethereum", "dexes": ["pancakeswap-v3-ethereum", "pancakeswap_ethereum"]},
        {"rede": "Solana", "dexes": ["pancakeswap-v3-solana"]},
    ],
    "Uniswap": [{"rede": "Robinhood", "dexes": ["uniswap-v3-robinhood", "uniswap-v2-robinhood", "uniswap-v4-robinhood"]}],
    "Meteora": [{"rede": "Solana", "dexes": ["meteora", "meteora-damm-v2"]}],
    "Velodrome": [{"rede": "Optimism", "dexes": ["velodrome-finance-slipstream", "velodrome-slipstream-v2-optimism", "velodrome-finance-v2"]}],
    # Aero: contratos novos, ids conferidos em /networks/{rede}/dexes em 22/10/2026.
    # Ink (aero-slipstream-ink) fica de fora: a rede não está em GECKO_NET.
    # É a reserva: a coleta só pede estas quando o Sugar da rede falha (AERO_SUGAR).
    "Aero": [
        {"rede": "Base", "dexes": ["aero-slipstream-base", "aero-volatile-base"]},
        {"rede": "Optimism", "dexes": ["aero-slipstream-optimism"]},
        {"rede": "Ethereum", "dexes": ["aero-slipstream-ethereum"]},
        {"rede": "Arbitrum", "dexes": ["aero-slipstream-arbitrum"]},
    ],
    "THENA": [{"rede": "BNB Chain", "dexes": ["thena-fusion", "thena-v3", "thena"]}],
}

# Tokens que contam como sólidos sem consulta (stables, majors e embrulhados).
MAJORS: set[str] = {
    "USDC", "USDT", "USDG", "USD1", "DAI", "FDUSD", "PYUSD", "USDE", "USDS", "USDC.E", "USDBC", "EURC",
    "BTC", "WBTC", "CBBTC", "BTCB", "TBTC",
    "ETH", "WETH", "WSTETH", "STETH", "CBETH", "RETH", "WEETH",
    "SOL", "WSOL", "JITOSOL", "MSOL", "BSOL", "JUPSOL", "INF",
    "BNB", "WBNB", "AVAX", "WAVAX", "POL", "MATIC", "WPOL", "SUI", "HYPE", "WHYPE",
}
# EURC (euro da Circle) é stable desde 12/10/2026: EURC/USDC ia para a régua de altcoin.
STABLES: set[str] = {"USDC", "USDT", "USDG", "USD1", "DAI", "FDUSD", "PYUSD", "USDE", "USDS", "USDC.E", "USDBC", "EURC"}

# Rendimento mínimo por dia (fee × razão, em %) para a pool ficar nas Sólidas,
# pela classe do par: quanto mais arriscados os ativos, mais a pool tem de
# pagar. Abaixo disso vai para Pendentes. Régua do dono, 07/10/2026; cauda
# baixou de 0,5 para 0,3 em 10/10 (NEAR/WBNB, AERO/CBBTC, VELO/WETH e SOL/RAY
# rendiam 0,32–0,42%/dia com tokens sólidos).
MIN_EFIC_DIA: dict[str, float] = {"stable": 0.01, "grande_stable": 0.05, "grande": 0.10, "cauda": 0.30}
# Altcoins que o dono usa: par delas com major/stable (ou entre si) é Sólida
# rendendo quanto for (10/10/2026). Vale só com o contrato confirmado
# (cadastro na CoinGecko, bridged conferida ou contrato reconhecido).
# ENA, ZRO, SKY, AERO, UNI, ETHFI, ARB e LDO entraram em 12/10/2026 (rendiam
# 0,16–0,24%/dia com US$ 115 mil a 3,1 mi de TVL). Mesma lista em servidor.js.
ALTCOINS_PREFERIDAS: set[str] = {"PYTH", "RAY", "ONDO", "NEAR", "AAVE", "JUP",
                                 "ENA", "ZRO", "SKY", "AERO", "UNI", "ETHFI", "ARB", "LDO"}
# Corte da razão volume 24h ÷ TVL: mais de 0,50 no geral. Pool nos degraus 1 a
# 4 da pirâmide do dono (degraus.json, vale o lado mais fraco) ou de altcoin
# preferida entra com 0,40 ou mais (24/12/2026): ONDO/ETH v3 da Uniswap,
# US$ 805 mil de TVL, girava 0,45 e ficava de fora. O TVL mínimo é o mesmo.
# Mesmos números em servidor.js (passaRazao).
RAZAO_MIN = 0.50
RAZAO_MIN_DEGRAU = 0.40
# Pool com 30 dias ou mais não precisa do rendimento mínimo (11/10/2026):
# CAKE/WBNB, 333 dias, a 0,085%/dia ficava em Pendentes. Sem data de criação
# (a DefiLlama não informa), a régua continua valendo.
IDADE_SOLIDA_DIAS = 30
# Par só de tokens grandes (stable, blue chip, BNB, AVAX… — a lista MAJORS)
# com liquidez funda não precisa do rendimento mínimo (12/10/2026): ETH/USDC,
# WBTC/WETH e BNB/USDT rendem 0,02–0,06%/dia e são pools de primeira linha.
# A régua de 0,3%/dia de quem tem altcoin continua igual, e stable/stable
# segue com o piso de 0,01%/dia.
MAJORS_TVL_MIN = 250_000.0
MAJORS_VOL_MIN = 250_000.0
CLASSE_ROTULO: dict[str, str] = {"stable": "stable/stable", "grande_stable": "blue chip ou RWA com stable",
                                 "grande": "blue chip ou RWA com blue chip ou RWA", "cauda": "par com altcoin ou meme"}
# Volume suspeito: pool nova girando demais vai para Pendentes antes dos 3 dias
# seguidos de 50× que a barram.
SUSPEITO_IDADE_DIAS = 30
SUSPEITO_RAZAO = 20.0

_TAXA_FIXA_V2 = {"uniswap-v2": 0.3, "sushiswap": 0.3}
_TAXA_EM_BP = {"cetus-clmm", "cetus-amm"}
RWA_EXTRA: set[str] = {"XAUT", "PAXG", "BUIDL", "USTB", "USYC", "OUSG", "SP500"}

# ---------- categoria de cada token (decisão do dono, 07/10/2026) ----------
# Blue chip = Bitcoin, Ethereum e Solana (com embrulhados e staking). Stable.
# RWA = ação/ETF tokenizada e commodity. Meme = memecoin detectada. O resto,
# inclusive BNB, AVAX e SUI, é altcoin.
BLUECHIPS: set[str] = {
    "BTC", "WBTC", "CBBTC", "BTCB", "TBTC",
    "ETH", "WETH", "WSTETH", "STETH", "CBETH", "RETH", "WEETH",
    "SOL", "WSOL", "JITOSOL", "MSOL", "BSOL", "JUPSOL", "INF",
}
# Tickers de ações e ETFs tokenizados. Com "x" no fim (xStocks: NVDAx,
# GOOGLX) valem em qualquer rede; sem o "x", também — salvo os AMBIGUOS, que
# têm cripto homônima (META, GME…) e só contam como ação na rede Robinhood.
# A regra antiga ("qualquer símbolo terminado em X") pegava GMX, LCX, MYX e
# SAVAX como ação, e deixava NFLX, RBLX e SPY de fora (07/10/2026).
ACOES: set[str] = {
    "AAPL", "AMZN", "GOOGL", "GOOG", "MSFT", "NVDA", "TSLA", "META", "NFLX", "AMD", "INTC", "AVGO",
    "PLTR", "MSTR", "CRCL", "COIN", "HOOD", "RBLX", "GME", "MCD", "KO", "PEP", "JPM", "V", "MA",
    "STRC", "SPCX", "TCENT", "BABA", "ORCL", "CRM", "UBER", "ABNB", "DIS", "NKE", "WMT", "COST",
    "SPY", "QQQ", "IWM", "DIA", "VTI", "VOO", "TBLL",
}
ACOES_AMBIGUAS: set[str] = {"META", "GME", "COIN", "AMD", "V", "MA", "KO", "DIS", "DIA"}
COMMODITIES: set[str] = {"GLD", "SLV", "IAU", "USO", "PAXG", "XAUT", "SP500"}


# ---------- contratos reconhecidos sem cadastro na CoinGecko ----------
# Versões embrulhadas (bridged) de tokens consolidados que a CoinGecko não
# ligou ao cadastro do token original. Sempre pelo CONTRATO, nunca pelo
# símbolo: uma cópia chamada "NEAR" com outro endereço continua barrada.
# Entrada nova: conferir nome, holders e nota na GeckoTerminal.
CONTRATOS_RECONHECIDOS: dict[tuple[str, str], str] = {
    # "Wrapped NEAR fungible token": 17.409 holders, nota 75 na GeckoTerminal (08/10/2026)
    ("Solana", "3ZLekZYq2qkZiSpnSvabjit34tUkjSwD1JFuW9as9wBG"): "NEAR (wNEAR, bridged)",
}


def contrato_reconhecido(rede: str | None, endereco: str | None) -> str | None:
    if not rede or not endereco:
        return None
    e = endereco if rede in ("Solana", "Sui") else endereco.lower()
    return CONTRATOS_RECONHECIDOS.get((rede, e)) or CONTRATOS_RECONHECIDOS.get((rede, endereco))


# ---------- emissor do RWA (08/10/2026) ----------
# O ID oficial na CoinGecko carrega o emissor: spacex-xstocks,
# spacex-backpack-securities, spacex-bstocks-tokenized-stock,
# spacex-ondo-tokenized-stock, spacex-coinbase-tokenized-stock,
# spacex-robinhood-tokenized-stock. Conferido nos 6 SpaceX em 08/10.
EMISSORES: list[tuple[str, str]] = [
    ("xstock", "xStocks"), ("backpack", "Backpack"), ("bstock", "Binance bStocks"),
    ("ondo", "Ondo"), ("coinbase", "Coinbase"), ("robinhood", "Robinhood"),
    ("backed", "Backed"), ("dinari", "Dinari"), ("remora", "Remora"), ("prestock", "PreStocks"),
    ("pax-gold", "Paxos"), ("tether-gold", "Tether"),
]
# Sem cadastro na CoinGecko, o sufixo do símbolo indica o provável emissor.
_SUFIXO_EMISSOR = [("ON", "Ondo"), ("X", "xStocks"), ("B", "Binance bStocks"), ("C", "Coinbase")]


def emissor(simbolo: str, coingecko_id: str | None, rede: str | None = None) -> dict | None:
    """{"nome": ..., "provavel": bool} para um token RWA; None se não identificado."""
    cg = (coingecko_id or "").lower()
    for chave, nome in EMISSORES:
        if chave in cg:
            return {"nome": nome, "provavel": False}
    if rede == "Robinhood":
        return {"nome": "Robinhood", "provavel": True}
    s = (simbolo or "").upper()
    for suf, nome in _SUFIXO_EMISSOR:
        base = s[: -len(suf)]
        if suf != "X" and base in ACOES_AMBIGUAS:
            continue
        if s.endswith(suf) and (base in ACOES or base in COMMODITIES or (base.startswith("W") and base[1:] in ACOES)):
            return {"nome": nome, "provavel": True}
    return None


def eh_rwa(simbolo: str, rede: str | None = None) -> bool:
    s = (simbolo or "").upper()
    if s in RWA_EXTRA or s in COMMODITIES:
        return True
    for suf in ("ON", "X", "B", "C"):                     # Ondo, xStocks, bStocks, Coinbase
        if s.endswith(suf) and len(s) > len(suf) + 1:
            base = s[: -len(suf)]
            if base.startswith("W") and base[1:] in ACOES:   # wTCENTx: ação embrulhada
                base = base[1:]
            if suf != "X" and base in ACOES_AMBIGUAS:        # MAC, VB, KOB: não são ação
                continue
            if base in ACOES or (suf == "X" and base in COMMODITIES):
                return True
    if s in ACOES and (s not in ACOES_AMBIGUAS or rede == "Robinhood"):
        return True
    return False


def pretty_project(slug: str) -> str:
    s = (slug or "").lower()
    if s in _PROJETOS:
        return _PROJETOS[s]
    return " ".join(w.capitalize() for w in s.split("-") if w) or "—"


def parse_llama_fee(meta, projeto: str) -> float:
    m = re.search(r"([\d.]+)\s*%", "" if meta is None else str(meta))
    p = (projeto or "").lower()
    if m:
        v = float(m.group(1))
        return v / 100 if p in _TAXA_EM_BP else v
    return _TAXA_FIXA_V2.get(p, 0.0)
