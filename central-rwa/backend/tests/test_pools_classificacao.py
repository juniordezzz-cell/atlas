from datetime import date, datetime, timedelta, timezone

from central_rwa.pools.classificacao import motivos_barrada, passa_pre_corte, token_solido, trilho
from central_rwa.pools.modelos import Candidata, Leitura, TokenInfo, TokenRef

AGORA = datetime(2026, 9, 23, 22, tzinfo=timezone.utc)


def cand(par="FOO/USDT", fee=0.25, tvl=500_000, vol=600_000, apr=None, reward=None):
    a, b = par.split("/")
    return Candidata(id="gecko:bsc:0x1", fonte="geckoterminal", rede="BNB Chain", dex="PancakeSwap", par=par,
                     token_a=TokenRef("0xa", a), token_b=TokenRef("0xb", b), fee=fee, tvl=tvl, vol_24h=vol,
                     vol_7d=None, apr=apr, apr_reward=reward)


def info(simbolo="FOO", honeypot=False, mint=False, freeze=False, dev=None, holders=5000, cg="foo", mcap=50e6, dias=90):
    return TokenInfo(rede="BNB Chain", endereco="0xa", simbolo=simbolo, honeypot=honeypot, mint_ativo=mint,
                     freeze_ativo=freeze, dev_pct=dev, holders=holders, coingecko_id=cg, mcap=mcap,
                     primeira_pool_em=AGORA - timedelta(days=dias) if dias is not None else None, consultado_em=AGORA)


def test_pre_corte():
    assert passa_pre_corte(cand())
    assert not passa_pre_corte(cand(tvl=99_999))
    assert not passa_pre_corte(cand(vol=199_999))


def test_barrada_por_seguranca():
    assert "honeypot" in motivos_barrada(cand(), [info(honeypot=True), None], [])
    assert "mint ativo" in motivos_barrada(cand(), [info(mint=True), None], [])
    assert "freeze ativo" in motivos_barrada(cand(), [info(freeze=True), None], [])
    assert "dev com mais de 20%" in motivos_barrada(cand(), [info(dev=35.0), None], [])
    assert motivos_barrada(cand(), [info(), None], []) == []


def test_barrada_por_fonte_sem_sentido():
    assert "sem taxa e sem APR" in motivos_barrada(cand(fee=0), [None, None], [])
    assert motivos_barrada(cand(fee=0, apr=12.0), [None, None], []) == []      # Curve: taxa ? mas com APR
    assert "APR impossível" in motivos_barrada(cand(apr=20_000), [None, None], [])


def test_barrada_por_wash_trading_em_3_dias():
    ruins = [Leitura("x", date(2026, 9, d), 100_000, 6_000_000, None, None, 0.25) for d in (21, 22, 23)]
    assert "volume/TVL acima de 50× por 3 dias" in motivos_barrada(cand(), [None, None], ruins)
    assert motivos_barrada(cand(), [None, None], ruins[:2]) == []


def test_token_solido():
    assert token_solido("WBNB", None, AGORA)                     # major dispensa consulta
    assert token_solido("NVDAx", info(simbolo="NVDAx", cg="nvidia-xstock", mcap=None), AGORA)   # RWA confirmado
    assert not token_solido("NVDAx", None, AGORA)                # só o ticker não prova (10/10)
    assert token_solido("FOO", info(), AGORA)
    assert not token_solido("FOO", None, AGORA)                  # sem informação = não sólido
    assert not token_solido("FOO", info(dias=10), AGORA)         # novo
    assert token_solido("FOO", info(dias=None), AGORA)           # idade desconhecida: vale CoinGecko + mcap (07/10)
    assert not token_solido("FOO", info(mcap=5e6), AGORA)
    assert not token_solido("FOO", info(holders=500), AGORA)
    assert not token_solido("FOO", info(cg=None), AGORA)


def test_trilho():
    assert trilho(cand("WETH/USDT"), [None, None], [], AGORA) == ("solida", [])
    t, m = trilho(cand("FOO/USDT"), [info(dias=5), None], [], AGORA)
    assert t == "caca" and "token fraco" in m[0] and "menos de 30 dias" in m[0]   # token novo vai para Pendentes
    assert trilho(cand("FOO/USDT", vol=1_500_000), [info(), None], [], AGORA) == ("solida", [])   # 0,75%/dia
    assert trilho(cand("FOO/USDT"), [info(honeypot=True), None], [], AGORA)[0] == "barrada"


def test_token_fraco_vai_para_pendentes_com_motivo():
    t, m = trilho(cand("FOO/USDT"), [None, None], [], AGORA)
    assert t == "caca" and "FOO ainda sem dados" in m[0]
    t, m = trilho(cand("FOO/USDT"), [info(cg=None), None], [], AGORA)
    assert t == "barrada" and "sem cadastro na CoinGecko" in m[0]          # removida desde 10/10
    assert trilho(cand("FOO/USDT", vol=1_500_000), [info(holders=None), None], [], AGORA)[0] == "solida"   # holders não informado não reprova


def test_rendimento_minimo_pela_classe_do_par():
    from central_rwa.pools.classificacao import classe_par
    assert classe_par(cand("USDC/USDT")) == "stable"
    assert classe_par(cand("WETH/USDT")) == "grande_stable"
    assert classe_par(cand("NVDAx/USDC")) == "grande_stable"     # RWA com stable
    assert classe_par(cand("WBTC/WETH")) == "grande"
    assert classe_par(cand("WBNB/USDT")) == "cauda"              # BNB é altcoin (07/10)
    assert classe_par(cand("FOO/USDT")) == "cauda"
    # cauda longa precisa de 0,3%/dia (era 0,5 até 10/10)
    baixa = cand("FOO/USDT", fee=0.25, tvl=500_000, vol=500_000)          # 0,25 × 1,0 = 0,25%/dia
    t, m = trilho(baixa, [info(), None], [], AGORA)
    assert t == "caca" and "abaixo do mínimo de 0.3%/dia para par com altcoin ou meme" in m[0]
    # NEAR/WBNB do print: 0,25 × 1,67 ≈ 0,42%/dia agora é Sólida
    assert trilho(cand("NEAR/WBNB", fee=0.25, tvl=600_000, vol=1_000_000), [info(simbolo="NEAR"), None], [], AGORA)[0] == "solida"
    # a mesma eficiência basta para grande/stable (mínimo 0,05%/dia)
    assert trilho(cand("WETH/USDT", fee=0.25, vol=600_000), [None, None], [], AGORA) == ("solida", [])
    # stable/stable com 0,01% × 1,2 = 0,012%/dia passa; 0,005% × 1,2 não
    assert trilho(cand("USDC/USDT", fee=0.01, vol=600_000), [None, None], [], AGORA)[0] == "solida"
    assert trilho(cand("USDC/USDT", fee=0.005, vol=600_000), [None, None], [], AGORA)[0] == "caca"


def test_volume_suspeito_em_pool_nova():
    c = cand("WBNB/USDT", vol=12_000_000)                    # razão 24
    c.criada_em = AGORA - timedelta(days=5)
    t, m = trilho(c, [None, None], [], AGORA)
    assert t == "caca" and "volume suspeito" in m[0]
    c.criada_em = AGORA - timedelta(days=60)                 # pool antiga com giro alto: segue
    assert trilho(c, [None, None], [], AGORA)[0] == "solida"


def test_categoria_de_cada_token():
    from central_rwa.pools.classificacao import categoria_token, categorias
    assert categoria_token("USDC") == "stable"
    for t in ("WBTC", "cbBTC", "WETH", "SOL", "JitoSOL"):
        assert categoria_token(t) == "bluechip", t
    for t in ("WBNB", "AVAX", "SUI", "NEAR", "AERO", "GMX", "LCX", "MYX", "SAVAX", "wXIAOx"):
        assert categoria_token(t) == "altcoin", t
    for t in ("NVDAx", "GOOGLX", "SPCXx", "SPCX", "wTCENTx", "GLDx", "XAUt", "PAXG", "SP500", "NFLX", "RBLX"):
        assert categoria_token(t) == "rwa", t
    assert categoria_token("META") == "altcoin"                    # cripto homônima fora da Robinhood
    assert categoria_token("META", "Robinhood") == "rwa"
    assert categoria_token("SPY", "Robinhood") == "rwa"
    c = cand("FOO/USDT"); c.sinais["memecoin"] = {"detectada": True, "ids": ["foo"]}
    assert categorias(c, [info(cg="foo"), None]) == ["meme", "stable"]


def test_taxa_nao_informada_e_estimada_pelo_apr():
    from central_rwa.pools.nota import calcular_notas, taxa_inferida
    c = cand("WETH/USDT", fee=0, vol=1_000_000, apr=182.5)        # razão 2 → fee ≈ 182,5/365/2 = 0,25%
    assert taxa_inferida(c) == 0.25
    sem = cand("WETH/USDT", fee=0, vol=1_000_000)
    assert calcular_notas([c], {})[c.id][1]["taxa"] == 1.0           # 0,25% é o ponto bom
    assert calcular_notas([sem], {})[sem.id][1]["taxa"] == 0.3       # sem APR: neutro, como antes


def test_emissor_do_rwa_pelo_id_coingecko():
    from central_rwa.pools import config
    # os 6 SpaceX conferidos em 08/10/2026
    casos = {"spacex-xstocks": "xStocks", "spacex-backpack-securities": "Backpack",
             "spacex-bstocks-tokenized-stock": "Binance bStocks", "spacex-ondo-tokenized-stock": "Ondo",
             "spacex-coinbase-tokenized-stock": "Coinbase", "spacex-robinhood-tokenized-stock": "Robinhood"}
    for cg, nome in casos.items():
        assert config.emissor("SPCX", cg) == {"nome": nome, "provavel": False}, cg
    # sem cadastro: o sufixo dá o provável
    assert config.emissor("TSLAON", None) == {"nome": "Ondo", "provavel": True}
    assert config.emissor("NVDAx", None) == {"nome": "xStocks", "provavel": True}
    assert config.emissor("SPCX", None, "Robinhood") == {"nome": "Robinhood", "provavel": True}
    assert config.emissor("FOO", None) is None
    # sufixos novos também contam como RWA, sem pegar ticker ambíguo
    assert config.eh_rwa("SPCXON") and config.eh_rwa("SPCXB") and config.eh_rwa("SPCXC")
    assert not config.eh_rwa("MAC") and not config.eh_rwa("VB")


def test_rwa_controlado_pelo_emissor_nao_e_barrado():
    # 08/10/2026: xStocks na Solana têm mint/freeze do emissor — não é golpe
    x = info(simbolo="SPCXx", mint=True, freeze=True, dev=60.0, cg="spacex-xstocks")
    assert motivos_barrada(cand("SPCXx/USDC"), [x, None], []) == []
    assert "honeypot" in motivos_barrada(cand("SPCXx/USDC"), [info(simbolo="SPCXx", honeypot=True), None], [])
    # token comum com mint ativo continua barrado
    assert "mint ativo" in motivos_barrada(cand(), [info(mint=True), None], [])


def test_contrato_reconhecido_vale_pelo_endereco_nao_pelo_nome():
    from central_rwa.pools.classificacao import fraqueza_token
    wnear = TokenInfo(rede="Solana", endereco="3ZLekZYq2qkZiSpnSvabjit34tUkjSwD1JFuW9as9wBG", simbolo="NEAR",
                      honeypot=False, mint_ativo=False, freeze_ativo=False, dev_pct=None, holders=17409,
                      coingecko_id=None, mcap=None, primeira_pool_em=None, consultado_em=AGORA)
    assert fraqueza_token("NEAR", wnear, AGORA, "Solana") is None
    copia = TokenInfo(rede="Solana", endereco="FaKeNEAR111", simbolo="NEAR",
                      honeypot=False, mint_ativo=False, freeze_ativo=False, dev_pct=None, holders=50,
                      coingecko_id=None, mcap=None, primeira_pool_em=None, consultado_em=AGORA)
    assert "sem cadastro na CoinGecko" in fraqueza_token("NEAR", copia, AGORA, "Solana")


def test_versao_embrulhada_legitima_sem_coingecko_e_aceita():
    from central_rwa.pools.classificacao import fraqueza_token
    def tk(nome, score, holders, end="NoNe1"):
        return TokenInfo(rede="Solana", endereco=end, simbolo="FOO", honeypot=False, mint_ativo=False,
                         freeze_ativo=False, dev_pct=None, holders=holders, coingecko_id=None, mcap=None,
                         primeira_pool_em=None, consultado_em=AGORA, nome=nome, gt_score=score)
    assert fraqueza_token("FOO", tk("Wrapped FOO (Wormhole)", 75.0, 17_000), AGORA, "Solana") is None
    # falta qualquer um dos três: continua fraco
    assert "CoinGecko" in fraqueza_token("FOO", tk("FOO Token", 90.0, 50_000), AGORA, "Solana")       # nome não diz que é embrulhada
    assert "CoinGecko" in fraqueza_token("FOO", tk("Wrapped FOO", 40.0, 50_000), AGORA, "Solana")      # nota baixa
    assert "CoinGecko" in fraqueza_token("FOO", tk("Wrapped FOO", 80.0, 300), AGORA, "Solana")         # poucos holders


def test_token_info_le_nome_e_nota():
    from central_rwa.pools.fontes import parse_token_info
    t = parse_token_info({"data": {"attributes": {"address": "3ZLek", "symbol": "wNEAR",
        "name": "Wrapped NEAR fungible token", "gt_score": 75.32, "holders": {"count": 17409}}}}, "Solana", AGORA)
    assert t.nome == "Wrapped NEAR fungible token" and t.gt_score == 75.32


def test_motivo_de_rendimento_nunca_mostra_o_proprio_minimo():
    c = cand("FOO/USDT", fee=0.25, tvl=1_000_000, vol=1_198_400)   # 0,25 × 1,1984 = 0,2996%/dia
    t, m = trilho(c, [info(), None], [], AGORA)
    assert t == "caca" and m[0].startswith("rende 0.299%/dia")


def _rh(simbolo, cg, holders=80_000, mcap=3e6):
    i = info(simbolo=simbolo, cg=cg, holders=holders, mcap=mcap, dias=None)
    i.rede = "Robinhood"
    return i


def rh_cand(par, fee=0.05, tvl=1_000_000, vol=600_000):
    c = cand(par, fee=fee, tvl=tvl, vol=vol)
    c.rede = "Robinhood"
    return c


def test_acao_confirmada_e_solida_mesmo_rendendo_abaixo_da_regua():
    # 10/10/2026: NVDA/WETH da Robinhood rendia 0,032%/dia (mínimo 0,10%) e ficava em Pendentes
    from central_rwa.pools.classificacao import rwa_confirmado
    nvda = _rh("NVDA", "nvidia-robinhood-tokenized-stock")
    assert rwa_confirmado(nvda)
    assert trilho(rh_cand("NVDA/WETH", fee=0.05, vol=640_000), [nvda, None], [], AGORA) == ("solida", [])
    # segurança e manipulação continuam valendo
    golpe = info(simbolo="NVDA", cg="nvidia-robinhood-tokenized-stock", honeypot=True)
    assert trilho(rh_cand("NVDA/WETH"), [golpe, None], [], AGORA)[0] == "barrada"
    nova = rh_cand("NVDA/USDG", vol=25_000_000)
    nova.criada_em = AGORA - timedelta(days=3)
    assert "volume suspeito" in trilho(nova, [nvda, None], [], AGORA)[1][0]


def test_copia_com_ticker_de_acao_e_removida():
    # "Apple (Robinhood)": símbolo AAPL, 11 holders, sem cadastro na CoinGecko
    copia = _rh("AAPL", None, holders=11)
    t, m = trilho(rh_cand("AAPL/USDG", vol=5_000_000), [copia, None], [], AGORA)
    assert t == "barrada" and "emissor não está confirmado" in m[0]


def test_acao_nova_fora_da_lista_vale_pelo_cadastro():
    from central_rwa.pools.classificacao import categoria_token, rwa_confirmado
    crwv = _rh("CRWV", "coreweave-robinhood-tokenized-stock", mcap=2e6)
    assert rwa_confirmado(crwv) and categoria_token("CRWV", "Robinhood", crwv) == "rwa"
    assert trilho(rh_cand("CRWV/USDG", vol=600_000), [crwv, None], [], AGORA) == ("solida", [])
    # o ID de uma cripto que só menciona o emissor não confirma ação
    assert not rwa_confirmado(info(simbolo="ONDO", cg="ondo-finance"))
    assert not rwa_confirmado(_rh("FMRGN", None, holders=900))


def test_simbolo_de_major_sem_cadastro_e_copia():
    # 10/10/2026: "PYUSD" DuXfm3… na Solana, 110 holders, sem cadastro; o real é 2b1kV6…
    from central_rwa.pools.classificacao import categoria_token, major_falso
    falso = info(simbolo="PYUSD", cg=None, holders=110, mcap=None)
    assert major_falso("PYUSD", falso) and categoria_token("PYUSD", "Solana", falso) == "altcoin"
    t, m = trilho(cand("PYUSD/USDC", fee=0.05, vol=2_000_000), [falso, None], [], AGORA)
    assert t == "barrada" and "símbolo de um token grande" in m[0]
    # o verdadeiro tem cadastro; sem consulta ainda, vale o símbolo
    real = info(simbolo="USDG", cg="global-dollar", holders=418_893, mcap=None, dias=None)
    assert not major_falso("USDG", real) and categoria_token("USDG", "Robinhood", real) == "stable"
    assert not major_falso("WETH", None)
    assert trilho(cand("WETH/USDT"), [None, None], [], AGORA) == ("solida", [])


def test_moeda_nativa_nao_e_consultada():
    from central_rwa.pools.coleta import _dispensa_consulta
    assert _dispensa_consulta("ETH", "0x0000000000000000000000000000000000000000")
    assert not _dispensa_consulta("WETH", "0x4200000000000000000000000000000000000006")
    assert not _dispensa_consulta("USDC", "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v")
    assert not _dispensa_consulta("USDC", None)


def test_altcoin_preferida_e_solida_rendendo_pouco():
    # 10/10/2026: SOL/PYTH a 0,252%/dia ficava em Pendentes (mínimo 0,3%)
    pyth = info(simbolo="PYTH", cg="pyth-network")
    assert trilho(cand("SOL/PYTH", fee=0.25, tvl=1_000_000, vol=600_000), [None, pyth], [], AGORA) == ("solida", [])
    aave = info(simbolo="AAVE", cg="aave")
    assert trilho(cand("WETH/AAVE", fee=0.05, tvl=1_000_000, vol=600_000), [None, aave], [], AGORA) == ("solida", [])
    # com altcoin fora da lista, a régua vale
    t, m = trilho(cand("PYTH/FOO", fee=0.05, vol=600_000), [pyth, info()], [], AGORA)
    assert t == "caca" and "abaixo do mínimo" in m[0]
    # cópia com o símbolo não passa: sem cadastro é removida
    assert trilho(cand("SOL/PYTH", vol=600_000), [None, info(simbolo="PYTH", cg=None)], [], AGORA)[0] == "barrada"
    # token fraco continua fraco (valor de mercado baixo)
    assert trilho(cand("SOL/PYTH", vol=600_000), [None, info(simbolo="PYTH", cg="pyth-network", mcap=1e6)], [], AGORA)[0] == "caca"


def test_pool_com_30_dias_e_solida_rendendo_pouco():
    # 11/10/2026: CAKE/WBNB, 333 dias, 0,05% × 1,7 = 0,085%/dia (mínimo 0,3%)
    cake = info(simbolo="CAKE", cg="pancakeswap-token")
    c = cand("CAKE/WBNB", fee=0.05, tvl=1_000_000, vol=1_700_000)
    c.criada_em = AGORA - timedelta(days=333)
    assert trilho(c, [cake, None], [], AGORA) == ("solida", [])
    c.criada_em = AGORA - timedelta(days=29)                     # nova: a régua vale
    assert trilho(c, [cake, None], [], AGORA)[0] == "caca"
    c.criada_em = None                                           # sem data: a régua vale
    assert trilho(c, [cake, None], [], AGORA)[0] == "caca"
    # a idade não passa por cima de token fraco nem de memecoin
    velha = cand("CAKE/WBNB", fee=0.05, vol=1_700_000); velha.criada_em = AGORA - timedelta(days=333)
    assert trilho(velha, [info(simbolo="CAKE", cg="pancakeswap-token", mcap=1e6), None], [], AGORA)[0] == "caca"
    velha.sinais["memecoin"] = {"detectada": True, "ids": ["pancakeswap-token"]}
    assert trilho(velha, [cake, None], [], AGORA)[0] == "caca"


def test_par_de_tokens_grandes_com_liquidez_e_solido_rendendo_pouco():
    # 12/10/2026, print do dono: todas iam para Pendentes pela régua de rendimento
    print_do_dono = [
        ("EURC/USDC", 0.0073, 1_610_000, 3_720_000),    # Aerodrome, 0,063%/dia
        ("ETH/CBBTC", 0.06, 2_150_000, 1_550_000),      # 0,043%/dia
        ("WETH/USDC", 0.05, 359_400, 310_900),          # 0,043%/dia
        ("USDC/CBBTC", 0.06, 4_150_000, 2_830_000),     # 0,040%/dia
        ("EURC/USDC", 0.03, 3_190_000, 2_640_000),      # 0,024%/dia
        ("ETH/USDC", 0.06, 979_600, 490_300),           # 0,030%/dia
        ("USDT/WBNB", 0.05, 4_350_000, 4_810_000),      # 0,055%/dia
        ("WBTC/WETH", 0.05, 34_460_000, 21_100_000),    # 0,030%/dia
        ("BNB/USDT", 0.04, 1_260_000, 713_300),         # 0,022%/dia
    ]
    for par, fee, tvl, vol in print_do_dono:
        assert trilho(cand(par, fee=fee, tvl=tvl, vol=vol), [None, None], [], AGORA) == ("solida", []), par
    # liquidez rasa: a régua vale
    t, m = trilho(cand("WETH/USDC", fee=0.05, tvl=200_000, vol=150_000), [None, None], [], AGORA)
    assert t == "caca" and "abaixo do mínimo" in m[0]
    # com altcoin a régua de 0,3%/dia continua, por maior que seja a pool
    t, m = trilho(cand("CAKE/WBNB", fee=0.05, tvl=5_000_000, vol=5_000_000),
                  [info(simbolo="CAKE", cg="pancakeswap-token"), None], [], AGORA)
    assert t == "caca" and "abaixo do mínimo de 0.3%/dia" in m[0]
    # stable/stable mantém o piso de 0,01%/dia mesmo com liquidez
    assert trilho(cand("USDC/USDT", fee=0.005, tvl=5_000_000, vol=6_000_000), [None, None], [], AGORA)[0] == "caca"
    # cópia com símbolo de major não ganha a isenção
    assert trilho(cand("WETH/USDC", fee=0.05, tvl=5_000_000, vol=5_000_000),
                  [info(simbolo="WETH", cg=None), None], [], AGORA)[0] != "solida"


def test_eurc_e_stable():
    from central_rwa.pools.classificacao import categoria_token, classe_par
    assert categoria_token("EURC") == "stable"
    assert classe_par(cand("EURC/USDC")) == "stable"


def test_altcoins_boas_do_print_de_12_10_sao_solidas():
    # 12/10/2026: rendiam 0,16–0,24%/dia e ficavam em Pendentes (mínimo 0,3%)
    for par, tok, cg in [("ENA/WETH", "ENA", "ethena"), ("ZRO/WETH", "ZRO", "layerzero"), ("SKY/USDC", "SKY", "sky"),
                         ("AERO/CBBTC", "AERO", "aerodrome-finance"), ("USDC/UNI", "UNI", "uniswap"),
                         ("WETH/ETHFI", "ETHFI", "ether-fi"), ("WETH/ARB", "ARB", "arbitrum"), ("LDO/WETH", "LDO", "lido-dao")]:
        i = info(simbolo=tok, cg=cg)
        infos = [i, None] if par.startswith(tok) else [None, i]
        assert trilho(cand(par, fee=0.3, tvl=500_000, vol=300_000), infos, [], AGORA) == ("solida", []), par


def test_stable_oficial_com_mint_e_freeze_nao_barra_a_pool():
    # 12/10/2026: na Solana o USDC (Circle) tem mint e freeze ativos por desenho;
    # isso barrava 67 de 117 pools da Orca/Raydium, PLTRx/USDC inclusive
    pltr = info(simbolo="PLTRx", cg="palantir-xstock", mcap=None)
    usdc = info(simbolo="USDC", cg="usd-coin", mint=True, freeze=True)
    assert motivos_barrada(cand("PLTRx/USDC"), [pltr, usdc], []) == []
    assert trilho(cand("PLTRx/USDC", fee=0.65, tvl=126_000, vol=191_000), [pltr, usdc], [], AGORA) == ("solida", [])
    assert motivos_barrada(cand("SOL/USDT"), [None, info(simbolo="USDT", cg="tether", mint=True, freeze=True)], []) == []
    # cópia com o símbolo, sem cadastro na CoinGecko: a trava continua
    assert "mint ativo" in motivos_barrada(cand("FOO/USDC"), [info(), info(simbolo="USDC", cg=None, mint=True)], [])
    # honeypot vale para qualquer um
    assert "honeypot" in motivos_barrada(cand("FOO/USDC"), [None, info(simbolo="USDC", cg="usd-coin", honeypot=True)], [])
