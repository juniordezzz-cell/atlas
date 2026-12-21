# Radar Intraday

Em Scanner Pools → Radar Intraday. A aba importa o módulo sob demanda.
O fluxo intraday.yml é independente do Estúdio e da coleta de longo prazo.
Usa pg_cron aos minutos 07, 22, 37 e 52 UTC com o mesmo mecanismo de
disparo do Scanner. Há uma reserva pelo GitHub a cada três horas.
O push na main que altera o módulo instala o esquema radar_intraday e
a visão pública somente de leitura. Para pausar, desative o workflow e
execute no banco como dono do job `select cron.unschedule('atlas-radar-intraday')`.

O servidor usa os dados públicos do Scanner e o filtro de servidor de
servidor.js, inclusive TVL mínimo de US$ 100 mil. As decisões privadas
filtram o painel local. Não influenciam os agentes comuns. As simulações
manuais são locais por navegador e conta. Não há ordens ou transações.

DexScreener fornece volume móvel de 5 min, 1 h, 6 h e 24 h, preço e TVL.
O universo cobre Orca, Raydium, PancakeSwap e Uniswap em redes mapeadas,
com endereço, taxa e leitura válida. Aceleração = 12 × volume 5 min / volume 1 h.
Ordenação por taxa nominal × volume 5 min / TVL. Até uma nova entrada de
três posições por dia, mantendo o par e a faixa iguais para comparar prazos.
US$ 50 por posição, ±5%, custo zero. Histórico automático de 30 dias.
Séries por endereço duram 10 dias para reproduzir simulações privadas.

Em até 40 pools por rede compatível, v3.mjs consulta o mesmo bloco por
eth_call em Base, Ethereum, Arbitrum e BSC. Valida tokens e preço.
Lê a liquidez ativa e o crescimento global de taxas em Q128.
O cálculo supõe atividade entre duas amostras dentro da faixa. Não reconstrói
todos os ticks cruzados, swaps, slippage ou arredondamento dos limites.
Quando indisponível, estima taxas pelo volume móvel de uma hora e pela
participação no TVL. A coluna V3 mostra a fração do tempo em faixa que
usou a primeira metodologia. Os resultados não são extratos de uma carteira.

Testes com Node 24 em `node --test Ferramentas/scanner-pools/intraday/motor.test.mjs`.
