from datetime import datetime, timezone

from central_rwa.pools.classificacao import degrau_par, passa_pre_corte, trilho
from central_rwa.pools.modelos import Candidata, TokenInfo, TokenRef

NOW = datetime(2026, 9, 26, tzinfo=timezone.utc)


def pool(r=1, meme=False, par='UNI/WETH'):
    a, b = par.split('/')
    return Candidata('gecko:base:0xpool', 'geckoterminal', 'Base', 'Uniswap', par,
                     TokenRef('0xuni', a), TokenRef('0xeth', b),
                     0.05, 100_000, 100_000*r, None, None, None,
                     sinais={'memecoin': {'detectada': meme, 'fonte': 'coingecko:meme-token'}})


def info(simbolo, cg):
    return TokenInfo(rede='Base', endereco='0x1', simbolo=simbolo, honeypot=False, mint_ativo=False,
                     freeze_ativo=False, dev_pct=None, holders=150_000, coingecko_id=cg, mcap=1e9,
                     primeira_pool_em=None, consultado_em=NOW)


ETH = info('WETH', 'weth')


def test_pre_corte_a_partir_de_040():
    # o degrau só se conhece depois da consulta: o pré-corte deixa passar e trilho() decide
    assert passa_pre_corte(pool(0.40))
    assert not passa_pre_corte(pool(0.399))


def test_fora_da_piramide_segue_acima_de_050():
    foo = info('FOO', 'foo')
    assert trilho(pool(0.50, par='FOO/WETH'), [foo, ETH], [], NOW)[0] == 'barrada'
    assert trilho(pool(0.51, par='FOO/WETH'), [foo, ETH], [], NOW)[0] != 'barrada'


def test_degraus_1_a_4_entram_com_040():
    # 24/12/2026, pedido do dono: vale o lado mais fraco, pelo cadastro e não pelo símbolo
    for simbolo, cg, n in (('UNI', 'uniswap', 2), ('ONDO', 'ondo-finance', 3), ('LDO', 'lido-dao', 3),
                           ('XRP', 'binance-peg-xrp', 2), ('PUMP', 'unit-pump', 4)):
        p, i = pool(0.40, par=simbolo+'/WETH'), [info(simbolo, cg), ETH]
        assert degrau_par(p, i) == n, simbolo
        assert trilho(p, i, [], NOW)[0] != 'barrada', simbolo
    assert trilho(pool(0.45, par='UNI/FOO'), [info('UNI', 'uniswap'), info('FOO', 'foo')], [], NOW)[0] == 'barrada'
    for falso in (info('UNI', None), None):
        assert trilho(pool(0.45), [falso, ETH], [], NOW)[0] == 'barrada'


def test_degraus_1_a_4_nao_tem_rendimento_minimo():
    p = pool(0.40, par='PUMP/WETH')   # 0,05% x 0,40 = 0,02%/dia
    assert trilho(p, [info('PUMP', 'unit-pump'), ETH], [], NOW) == ('solida', [])
    fora = pool(0.60, par='FOO/WETH')
    t, m = trilho(fora, [info('FOO', 'foo'), ETH], [], NOW)
    assert t == 'caca' and 'abaixo do mínimo' in m[0]


def test_dolar_com_dolar_segue_acima_de_050():
    p = pool(0.45, par='USDC/USDT')
    assert trilho(p, [info('USDC', 'usd-coin'), info('USDT', 'tether')], [], NOW)[0] == 'barrada'


def test_memecoin_nao_ganha_o_corte_menor():
    p = pool(0.45, meme=True, par='PUMP/WETH')
    p.sinais['memecoin']['ids'] = ['unit-pump']
    assert trilho(p, [info('PUMP', 'unit-pump'), ETH], [], NOW)[0] == 'barrada'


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
