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
filtram Para abrir e o ranking, nunca o placar dos agentes. Não influenciam os agentes comuns. As simulações
manuais são locais por navegador e conta. Não há ordens ou transações.

DexScreener fornece volume móvel de 5 min, 1 h, 6 h e 24 h, preço e TVL.
O universo cobre Orca, Raydium, PancakeSwap e Uniswap em redes mapeadas,
com endereço, taxa e leitura válida. Aceleração = 12 × volume 5 min / volume 1 h.
O ranking completo, recolhido em Para abrir, pontua todas as elegíveis e mostra 50 por vez. As funções em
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
participação no TVL. O campo V3 em Detalhes mostra a fração do tempo em faixa que
usou a primeira metodologia. Os resultados não são extratos de uma carteira.

Testes com Node 24 em `node --test Ferramentas/scanner-pools/intraday/motor.test.mjs`.

## Layout em três abas (21/12/2026)

Pedido do dono: separar as pools que dá para abrir das posições simuladas e ter
link direto em tudo. Aprovado antes de construir. Descartados: manter uma página
única com âncoras (a mistura continuava) e criar outra ferramenta (duplicaria a coleta).

- **Para abrir**: `paraAbrir` em `vista.mjs`. Só pool com sinal, sem alerta e sem
  pendência no Scanner. Botão principal abre a pool na corretora. O ranking
  completo com filtros fica recolhido abaixo.
- **Agentes**: placar por agente e total (abertas + encerradas, com a comparação
  de só guardar os tokens), posições em cards e histórico. O teste inicial fica fora do placar.
- **Minhas simulações**: só as manuais, deste navegador.

Regras que não podem regredir:

- Posição de agente nunca some quando a pool sai da lista do Scanner. Ela segue no
  placar com o aviso "Saiu da lista do Scanner". Antes sumia da tela e da soma.
- "Sem cotação" fica fora da soma e é contada à parte.
- O link sai de `linkDaPool` (chave rede:endereço) e passa pela trava de domínios de `servidor.js`.
  Na Raydium o tipo da pool vem de `api-v3.raydium.io`: concentrada abre a criação da
  posição, comum abre o depósito. Sem resposta, volta a busca por endereço.
- Pool comum da Raydium não tem faixa. A tela avisa "Pool sem faixa", porque a simulação supõe uma.
- Ícones pelo id da CoinGecko que o Scanner confere por contrato (lote, 30 dias em
  `atlas.intraday.icones.v1`), com o DexScreener por endereço de reserva. Nunca pelo símbolo.

Pendente de decisão do dono: custos reais nos agentes, rede Robinhood no Radar e
peso das taxas na nota. Mudam o teste em andamento, por isso ficaram separados.

Testes da tela: `node --test Ferramentas/scanner-pools/intraday/vista.test.mjs`.

## Proteção de queda (21/12/2026)

Observação do dono que mudou a regra: sair da faixa 100% em SOL é bom, sair 100% numa
memecoin é prejuízo. As duas saídas não podem ter o mesmo tratamento.

**Firmeza de cada lado** (`forca.mjs`): 3 dólar, 2 ativo firme, 1 fraco ou desconhecido,
0 memecoin. Usa a categoria do Scanner e uma lista de ids da CoinGecko conferidos por
contrato, nunca o símbolo. A lista é revisada à mão.

- **Para abrir** mostra só pares com os dois lados firmes. O resto que passou nas regras
  fica recolhido em **Especulativas**. Cada card mostra quanto US$ 20 viram se o lado mais
  fraco cair 30% ou 50%, sem contar taxas.
- **Regra "protecao"** (`motivoSaida` em `motor.mjs`): 100% no lado mais firme encerra na hora;
  com token fraco no par, encerra ao perder 3%; dois lados firmes em queda esperam o prazo.
- **Teste lado a lado**: cada entrada nova dos agentes nasce com uma gêmea protegida. Ela não
  ocupa vaga, não muda as entradas e fica fora do placar. `comparar` só soma pares em que as
  duas têm resultado. Menos de 30 pares aparece como amostra pequena. Posições anteriores não têm gêmea.
- Simulações manuais nascem com a proteção; dá para escolher só o prazo.

### De onde saíram os números

`docs/estudos/saida-de-pool.py`, sobre cópia do banco do Laboratório de Agentes: velas de 1 h de
30/09 a 25/11/2026, Solana e Base, entradas simuladas a cada 12 h, prazos de 24 h (±5%) e 72 h (±10%).

| Token fraco | Média 24 h | Média dos 5% piores 24 h | Média 72 h | Média dos 5% piores 72 h |
|---|---|---|---|---|
| Só no prazo | −1,72% | −15,5% | −1,93% | −20,9% |
| Sai ao virar 100% o ativo firme | −1,39% | −13,2% | −1,56% | −17,9% |
| Sai ao perder 3% | −1,67% | −8,9% | −1,82% | −9,3% |

- Sair no lado firme ajudou em 7 de 8 semanas (24 h) e em 8 de 8 (72 h).
- A perda de 3% não melhorou a média de forma clara. Ela corta o prejuízo grande.
- Em ativo firme, sair por baixo piorou a média (24 h: −0,11 ponto; 72 h: −0,43). Por isso espera.
- Limites: entradas sobrepostas, só oito semanas, taxas estimadas pela parte no TVL (não contam
  o ganho extra da faixa estreita, então a média absoluta é pessimista), volume fixo por pool. O 3% foi o
  melhor de três cortes testados nos mesmos dados. O teste lado a lado é que confirma ou derruba.
- As entradas do estudo não passaram pelo filtro do Radar.

## Alto giro no Intraday (22/12/2026)

Exceção solicitada pelo proprietário ao piso de US$ 100 mil, apenas para observação no Intraday e na busca do Oráculo. Sólidas, Pendentes, manuais, aprovadas, perfil Tradicional e agentes mantêm regras e universo. A coleta grava `giro` no mesmo JSON do painel e não altera as séries de simulação. O filtro Perfil em Para abrir alterna Tradicional, Alto giro e Todos, sem nova aba. Link direto com `?giro=ENDEREÇO`.

Na Solana, TVL de US$ 10 mil a menos de 100 mil, volume de 24 h ≥ US$ 50 mil, giro ≥ 2 e idade ≥ 7 dias. DEX e DexScreener precisam concordar sobre endereço e mints. A nota não certifica contratos. Exibimos avisos para volume extremo, TVL divergente, fluxo unilateral e a versão de ONDO via ponte. Sem inclusão nos agentes. Teste com node --test Ferramentas/scanner-pools/intraday/*.test.mjs.
