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
O ranking local pontua todas as elegíveis e mostra 50 por vez. As funções em
ranking.mjs são compartilhadas com o coletor. A nota combina taxas/TVL
(30), aceleração (20), continuidade (20), negócios (15) e movimento (15).
Descontos por movimento extremo, queda de TVL e fluxo unilateral ou ausente.
Os pesos são heurísticos. A nota não estima retorno nem substitui a análise de risco.

Entradas com nota ≥ 55, sem alertas, pelo menos cinco negócios em 5 min
nos dois sentidos somados. Impulso (24 h, ±5%) prioriza aceleração,
Giro (48 h, ±5%) prioriza taxas e Persistência (72 h, ±10%) prioriza
continuidade. O componente prioritário tem peso dobrado na seleção do agente.
Até duas aberturas por rodada e quatro simultâneas por agente.
US$ 50 por posição, custo zero. Não repete endereço, par de contratos ou
nome do par invertido durante a posição e por seis horas depois.
O teste anterior continua até vencer em um grupo separado.
Histórico automático de 30 dias. A variação da última coleta divide a
mudança do resultado pelo aporte e omite lacunas acima de 30 minutos.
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
