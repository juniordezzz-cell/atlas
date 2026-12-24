"""Regras autorizadas em 26/09/2026; ver spec scanner-regras-design.
`caca` é o valor legado para Pendentes de análise, reservado a meme detectada.
Dados incompletos não são prova de meme nem garantia de segurança."""

from __future__ import annotations

import json
import re
from datetime import datetime
from math import isfinite
from pathlib import Path

from . import config
from .modelos import Candidata, Leitura, TokenInfo
from .nota import eficiencia

APR_MAX = 10_000.0
WASH_RAZAO = 50.0
DEV_MAX = 20.0
IDADE_MIN_DIAS = 30
MCAP_MIN = 10_000_000.0
HOLDERS_MIN = 1_000


def par_de_preferida(c: Candidata) -> bool:
    """Altcoin preferida com major/stable ou outra preferida, só pelo símbolo:
    o contrato é confirmado depois, em trilho()."""
    s = [(t.simbolo or "").upper() for t in (c.token_a, c.token_b)]
    return (any(x in config.ALTCOINS_PREFERIDAS for x in s)
            and all(x in config.ALTCOINS_PREFERIDAS or x in config.MAJORS for x in s))


# Pirâmide de ativos do dono, gerada por Ferramentas/scanner-pools/gerar-degraus.mjs.
_PIRAMIDE = json.loads(Path(__file__).with_name("degraus.json").read_text(encoding="utf-8"))
SEM_DEGRAU = 9


def degrau_par(c: Candidata, infos: list[TokenInfo | None]) -> int:
    """Degrau do lado mais fraco: 0 moeda · 1 a 4 · 5 lixo e memecoin · 9 sem
    degrau. Pelo contrato ou pelo ID da CoinGecko, nunca pelo símbolo (a mesma
    conta de degraus.js)."""
    memes = set((c.sinais.get("memecoin") or {}).get("ids") or [])
    lados = []
    for t, i in zip((c.token_a, c.token_b), list(infos) + [None, None]):
        e = t.endereco or ""
        n = _PIRAMIDE["contrato"].get(f"{c.rede}:{e if c.rede in ('Solana', 'Sui') else e.lower()}")
        cg = i.coingecko_id if i else None
        if n is None and cg:
            n = _PIRAMIDE["cg"].get(cg, 5 if cg in memes else None)
        lados.append(SEM_DEGRAU if n is None else n)
    return max(lados)


def passa_pre_corte(c: Candidata) -> bool:
    """TVL e a menor razão aceita. O degrau só se conhece depois da consulta
    dos tokens: entre 0,40 e 0,50 quem decide é trilho()."""
    return (isfinite(c.tvl) and isfinite(c.vol_24h) and c.tvl >= 100_000
            and c.vol_24h / c.tvl >= config.RAZAO_MIN_DEGRAU)


def motivos_barrada(c: Candidata, infos: list[TokenInfo | None], leituras: list[Leitura]) -> list[str]:
    m: list[str] = []
    for i in infos:
        if i is None:
            continue
        if i.honeypot:
            m.append("honeypot")
        # Ação tokenizada é controlada pelo emissor por desenho (emitir,
        # congelar, guardar a oferta). Desde 08/10 os RWA são consultados para
        # saber o emissor, e isso barrava as xStocks da Solana como golpe.
        emi = config.emissor(i.simbolo, i.coingecko_id) if i.coingecko_id else None
        if config.eh_rwa(i.simbolo, i.rede) or (emi and not emi["provavel"]):
            continue
        # Stable e major oficiais também: o USDC da Circle na Solana tem mint
        # e freeze ativos, e isso barrava 67 de 117 pools da Orca/Raydium
        # (12/10/2026). Só com o contrato confirmado — cópia segue travada.
        if (i.simbolo or "").upper() in config.MAJORS and (
                i.coingecko_id or config.contrato_reconhecido(i.rede, i.endereco)):
            continue
        if i.mint_ativo:
            m.append("mint ativo")
        if i.freeze_ativo:
            m.append("freeze ativo")
        if i.dev_pct is not None and i.dev_pct > DEV_MAX:
            m.append("dev com mais de 20%")
    tem_apr = (c.apr or 0) > 0 or (c.apr_reward or 0) > 0
    if c.fee <= 0 and not tem_apr:
        m.append("sem taxa e sem APR")
    if (c.apr or 0) > APR_MAX or (c.apr_reward or 0) > APR_MAX:
        m.append("APR impossível")
    ultimas = sorted(leituras, key=lambda x: x.dia)[-3:]
    if len(ultimas) == 3 and all(l.tvl > 0 and l.vol_24h / l.tvl > WASH_RAZAO for l in ultimas):
        m.append("volume/TVL acima de 50× por 3 dias")
    return list(dict.fromkeys(m))   # sem repetição, na ordem


# ID CoinGecko de ação tokenizada: apple-robinhood-tokenized-stock,
# nvidia-xstock, spacex-backpack-securities, nvidia-bstocks…
_CG_ACAO = re.compile(r"tokenized-stock|xstock|backpack-securities|bstock")


def rwa_confirmado(info: TokenInfo | None) -> bool:
    """Ação ou commodity tokenizada com o emissor provado pelo cadastro na
    CoinGecko, que é ligado ao CONTRATO (10/10/2026). O ticker sozinho não
    prova: na Robinhood Chain a "Apple (Robinhood)" usa o símbolo AAPL, tem
    11 holders e $1,3 mi de TVL; a verdadeira, "Apple • Robinhood Token",
    tem 87 mil holders e o ID apple-robinhood-tokenized-stock."""
    if info is None or not info.coingecko_id:
        return False
    cg, s = info.coingecko_id.lower(), (info.simbolo or "").upper()
    if _CG_ACAO.search(cg):
        return True
    if s in config.RWA_EXTRA or s in config.COMMODITIES:
        return True
    emi = config.emissor(s, cg) if config.eh_rwa(s, info.rede) else None
    return bool(emi and not emi["provavel"])


def major_falso(simbolo: str, info: TokenInfo | None) -> bool:
    """Símbolo de stable/blue chip num contrato sem cadastro na CoinGecko
    (10/10/2026). Todo major verdadeiro conferido tem cadastro — USDG da
    Robinhood (global-dollar, 418 mil holders), USDT da BNB, WETH da Base —;
    o "PYUSD" DuXfm3… da Solana tinha 110 holders e nenhum. Sem consulta
    ainda (info None), vale o símbolo até a próxima coleta."""
    if (simbolo or "").upper() not in config.MAJORS or info is None or info.coingecko_id:
        return False
    return not config.contrato_reconhecido(info.rede, info.endereco)


def sem_cadastro(simbolo: str, info: TokenInfo | None, rede: str | None = None) -> str | None:
    """Token consultado e sem cadastro na CoinGecko: a pool é removida, não
    fica em Pendentes (decisão do dono, 10/10/2026) — inclusive cópia de
    token grande e ticker de ação sem emissor. Sem consulta ainda (info
    None) não remove; bridged conferida e contrato reconhecido passam."""
    if info is None or info.coingecko_id:
        return None
    if config.contrato_reconhecido(info.rede, info.endereco) or bridged_confiavel(info):
        return None
    s = (simbolo or "").upper()
    if s in config.MAJORS:
        return f"{s} usa o símbolo de um token grande, mas este contrato não tem cadastro na CoinGecko"
    if config.eh_rwa(simbolo, rede):
        return f"{s} parece ação tokenizada, mas o emissor não está confirmado na CoinGecko"
    return f"{s} sem cadastro na CoinGecko"


def preferida(simbolo: str, info: TokenInfo | None, rede: str | None = None) -> bool:
    """Altcoin da lista do dono com o contrato confirmado — o símbolo sozinho
    não basta, como nos majors."""
    return ((simbolo or "").upper() in config.ALTCOINS_PREFERIDAS and info is not None
            and sem_cadastro(simbolo, info, rede) is None)


def fraqueza_token(simbolo: str, info: TokenInfo | None, agora: datetime, rede: str | None = None) -> str | None:
    """Por que o token não é sólido, ou None se é. Ligado em 07/10/2026: a
    regra existia desde 23/09 e nunca era chamada — 380 das 680 Sólidas
    tinham token sem cadastro na CoinGecko.

    Majors, stables e RWA conhecidos não precisam de consulta. Dado que a
    fonte não informa não reprova sozinho: sem idade (a DefiLlama não traz a
    data da pool), vale a combinação cadastro na CoinGecko + valor de
    mercado; sem contagem de holders, idem."""
    s = (simbolo or "").upper()
    if major_falso(simbolo, info):
        return f"{s} usa o símbolo de um token grande, mas este contrato não tem cadastro na CoinGecko"
    if s in config.MAJORS or rwa_confirmado(info):
        return None
    if info is not None and config.contrato_reconhecido(info.rede, info.endereco):
        return None   # versão bridged conferida à mão (lista em config.py)
    if info is None:
        return f"{s} ainda sem dados de segurança"
    if config.eh_rwa(simbolo, rede):
        # ticker de ação sem o emissor confirmado: pode ser cópia (10/10/2026)
        return f"{s} parece ação tokenizada, mas o emissor não está confirmado na CoinGecko"
    if not info.coingecko_id:
        if bridged_confiavel(info):
            return None
        return f"{s} sem cadastro na CoinGecko"
    if (info.mcap or 0) < MCAP_MIN:
        return f"{s} com valor de mercado abaixo de US$ 10 mi"
    if info.primeira_pool_em is not None and (agora - info.primeira_pool_em).days < IDADE_MIN_DIAS:
        return f"{s} com menos de {IDADE_MIN_DIAS} dias"
    if info.holders is not None and info.holders < HOLDERS_MIN:
        return f"{s} com menos de 1.000 holders"
    return None


_BRIDGED = re.compile(r"\b(wrapped|bridged|wormhole|portal|allbridge|pegged|binance-peg)\b", re.I)
BRIDGED_GT_SCORE_MIN = 70.0
BRIDGED_HOLDERS_MIN = 10_000


def bridged_confiavel(info: TokenInfo) -> bool:
    """Versão embrulhada legítima sem cadastro na CoinGecko (08/10/2026): a
    CoinGecko liga a NEAR da Ethereum e da BNB Chain, não a wNEAR da Solana.
    Aceita quando o nome na GeckoTerminal diz que é embrulhada E a nota de
    confiança dela é alta E há muitos holders — as três juntas. Uma cópia
    que só copia o nome não tem a nota nem os holders."""
    return bool(info.nome and _BRIDGED.search(info.nome)
                and (info.gt_score or 0) >= BRIDGED_GT_SCORE_MIN
                and (info.holders or 0) >= BRIDGED_HOLDERS_MIN)


def token_solido(simbolo: str, info: TokenInfo | None, agora: datetime, rede: str | None = None) -> bool:
    return fraqueza_token(simbolo, info, agora, rede) is None


def categoria_token(simbolo: str, rede: str | None = None, info: TokenInfo | None = None,
                    memes: set[str] | frozenset = frozenset()) -> str:
    """stable · bluechip · rwa · meme · altcoin (decisão do dono, 07/10/2026).
    Blue chip é só Bitcoin, Ethereum e Solana; BNB, AVAX, SUI… são altcoin.
    Meme = o ID CoinGecko do token está entre as memecoins detectadas."""
    s = (simbolo or "").upper()
    if major_falso(simbolo, info):
        return "altcoin"                # cópia com símbolo de stable/blue chip
    if s in config.STABLES:
        return "stable"
    if s in config.BLUECHIPS:
        return "bluechip"
    if config.eh_rwa(simbolo, rede) or rwa_confirmado(info):   # ticker novo com emissor confirmado também
        return "rwa"
    if info is not None and info.coingecko_id and info.coingecko_id in memes:
        return "meme"
    return "altcoin"


def categorias(c: Candidata, infos: list[TokenInfo | None] | None = None) -> list[str]:
    infos = list(infos or []) + [None, None]
    memes = set((c.sinais.get("memecoin") or {}).get("ids") or [])
    return [categoria_token(t.simbolo, c.rede, i, memes) for t, i in zip((c.token_a, c.token_b), infos)]


def classe_par(c: Candidata, infos: list[TokenInfo | None] | None = None) -> str:
    """A classe de risco que define o rendimento mínimo:
    stable/stable · (blue chip|RWA)/stable · (blue chip|RWA)/(blue chip|RWA) ·
    qualquer par com altcoin ou meme."""
    a, b = categorias(c, infos)
    if "altcoin" in (a, b) or "meme" in (a, b):
        return "cauda"
    if a == b == "stable":
        return "stable"
    if "stable" in (a, b):
        return "grande_stable"
    return "grande"


def trilho(c: Candidata, infos: list[TokenInfo | None], leituras: list[Leitura], agora: datetime) -> tuple[str, list[str]]:
    barr = motivos_barrada(c, infos, leituras)
    if barr:
        return "barrada", barr
    if not passa_pre_corte(c):
        return "barrada", ["TVL abaixo de US$ 100 mil ou razão de 24h abaixo do corte"]
    sem = [m for t, i in zip((c.token_a, c.token_b), list(infos) + [None, None])
           if (m := sem_cadastro(t.simbolo, i, c.rede))]
    if sem:
        return "barrada", sem
    # entre 0,40 e 0,50 só degraus 1 a 4 da pirâmide ou preferida com o contrato confirmado (24/12/2026)
    if c.vol_24h / c.tvl <= config.RAZAO_MIN and not 1 <= degrau_par(c, infos) <= 4 and not (
            par_de_preferida(c) and all(
                preferida(t.simbolo, i, c.rede) for t, i in zip((c.token_a, c.token_b), list(infos) + [None, None])
                if (t.simbolo or "").upper() in config.ALTCOINS_PREFERIDAS)):
        return "barrada", ["razão de 24h <= 0,50 fora dos degraus 1 a 4 da pirâmide"]
    meme = c.sinais.get("memecoin") or {}
    if meme.get("detectada"):
        if c.vol_24h / c.tvl <= 2.0:
            return "barrada", ["memecoin: razão de 24h <= 2,00"]
        return "caca", ["memecoin detectada: aguarda decisão por pool"]
    if meme.get("estado") == "nao_verificada":
        return "caca", ["memecoin não verificada: a lista da CoinGecko veio incompleta nesta coleta"]
    fracos = [m for t, i in zip((c.token_a, c.token_b), list(infos) + [None, None])
              if (m := fraqueza_token(t.simbolo, i, agora, c.rede))]
    if fracos:
        return "caca", ["token fraco: " + "; ".join(fracos)]
    r = c.vol_24h / c.tvl
    if c.criada_em is not None and (agora - c.criada_em).days < config.SUSPEITO_IDADE_DIAS and r > config.SUSPEITO_RAZAO:
        return "caca", [f"volume suspeito: pool com {(agora - c.criada_em).days} dias girando {r:.0f}× o TVL"]
    # Ação tokenizada confirmada é Sólida mesmo rendendo abaixo da régua
    # (decisão do dono, 10/10/2026): NVDA/WETH da Robinhood a 0,032%/dia.
    if any(rwa_confirmado(i) for i in infos):
        return "solida", []
    if c.criada_em is not None and (agora - c.criada_em).days >= config.IDADE_SOLIDA_DIAS:
        return "solida", []   # pool madura: sem mínimo de rendimento (11/10/2026)
    # degraus 1 a 4 da pirâmide: basta a razão de 0,40, sem mínimo de rendimento (24/12/2026)
    if 1 <= degrau_par(c, infos) <= 4:
        return "solida", []
    # altcoin preferida com major/stable ou outra preferida: sem mínimo (10/10/2026)
    pares = list(zip((c.token_a, c.token_b), list(infos) + [None, None]))
    pref = [preferida(t.simbolo, i, c.rede) for t, i in pares]
    if any(pref) and all(p or (t.simbolo or "").upper() in config.MAJORS for p, (t, _) in zip(pref, pares)):
        return "solida", []
    # par só de majors com TVL e volume de verdade: sem mínimo (12/10/2026).
    # Cópia com símbolo de major já saiu acima (sem cadastro ou token fraco).
    # Stable/stable fica de fora: o piso de 0,01%/dia já é mínimo.
    classe = classe_par(c, infos)
    if (classe != "stable" and all((t.simbolo or "").upper() in config.MAJORS for t, _ in pares)
            and c.tvl >= config.MAJORS_TVL_MIN and c.vol_24h >= config.MAJORS_VOL_MIN):
        return "solida", []
    minimo = config.MIN_EFIC_DIA[classe]
    efic = eficiencia(c)
    if efic < minimo:
        # arredonda PARA BAIXO: 0,4996 virava "0.500 … abaixo do mínimo de 0.5"
        mostra = int(efic * 1000) / 1000
        return "caca", [f"rende {mostra:.3f}%/dia, abaixo do mínimo de {minimo}%/dia para {config.CLASSE_ROTULO[classe]}"]
    return "solida", []
