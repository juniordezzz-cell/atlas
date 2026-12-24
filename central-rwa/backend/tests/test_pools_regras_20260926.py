from datetime import datetime, timezone

from central_rwa.pools.classificacao import passa_pre_corte, trilho
from central_rwa.pools.modelos import Candidata, TokenInfo, TokenRef

NOW = datetime(2026, 9, 26, tzinfo=timezone.utc)


def pool(r=1, meme=False, par='UNI/WETH'):
    a, b = par.split('/')
    return Candidata('gecko:base:0xpool', 'geckoterminal', 'Base', 'Uniswap', par,
                     TokenRef('0xuni', a), TokenRef('0xeth', b),
                     0.05, 100_000, 100_000*r, None, None, None,
                     sinais={'memecoin': {'detectada': meme, 'fonte': 'coingecko:meme-token'}})


def test_corte_razao_inclusivo_com_tvl_minimo():
    assert not passa_pre_corte(pool(0.50, par='FOO/WETH'))
    assert passa_pre_corte(pool(0.500001, par='FOO/WETH'))
    assert passa_pre_corte(pool(1.54))  # razão elegível com TVL mínimo


def test_corte_menor_para_altcoin_preferida():
    # 23/12/2026: ONDO/ETH v3 girava 0,45 com US$ 805 mil de TVL
    for par in ('WETH/ONDO', 'ONDO/USDC', 'LDO/ONDO'):
        assert passa_pre_corte(pool(0.45, par=par))
        assert not passa_pre_corte(pool(0.40, par=par))
    for par in ('ONDO/FOO', 'FOO/WETH', 'WETH/USDC'):   # fora da lista ou só majors: 0,50
        assert not passa_pre_corte(pool(0.45, par=par))
    baixo = pool(0.45, par='WETH/ONDO')
    baixo.tvl, baixo.vol_24h = 99_999, 45_000
    assert not passa_pre_corte(baixo)


def test_preferida_abaixo_de_meio_exige_contrato_confirmado():
    def ondo(cg):
        return TokenInfo(rede='Base', endereco='0xeth', simbolo='ONDO', honeypot=False, mint_ativo=False,
                         freeze_ativo=False, dev_pct=None, holders=150_000, coingecko_id=cg, mcap=1e9,
                         primeira_pool_em=None, consultado_em=NOW)
    p = pool(0.45, par='WETH/ONDO')
    assert trilho(p, [None, ondo('ondo-finance')], [], NOW) == ('solida', [])
    assert trilho(p, [None, ondo(None)], [], NOW)[0] == 'barrada'
    assert trilho(p, [None, None], [], NOW)[0] == 'barrada'


def test_dados_incompletos_nao_significam_meme():
    # sem dados o token vai para Pendentes como "token fraco" (07/10) — nunca como meme
    t, m = trilho(pool(), [None, None], [], NOW)
    assert t == 'caca' and 'token fraco' in m[0] and 'meme' not in m[0]


def test_meme_so_pendente_acima_de_dois():
    assert trilho(pool(2, True), [None, None], [], NOW)[0] == 'barrada'
    assert trilho(pool(2.000001, True), [None, None], [], NOW)[0] == 'caca'


def test_segunda_fonte_incompleta_nao_muda_trilho():
    p = pool()
    p.sinais['conferencia'] = {'estado': 'nao_confirmada'}
    assert trilho(p, [None, None], [], NOW) == trilho(pool(), [None, None], [], NOW)


def test_tvl_minimo_obrigatorio_inclusive():
    p = pool(100)
    for tvl in (0, 0.22, 1, 22, 41, 800, 1000, 99999.99):
        p.tvl, p.vol_24h = tvl, 10_000_000
        assert not passa_pre_corte(p)
    p.tvl, p.vol_24h = 100_000, 100_000
    assert passa_pre_corte(p)
