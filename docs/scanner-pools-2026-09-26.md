# Scanner Pools — registro para Codex e Claude Code

## Pedido e diagnóstico

Em 26/09/2026 o usuário mostrou várias pools de UNI na Uniswap/Base, enquanto
o Scanner exibia somente WETH/UNI 1%. APIs confirmaram duas causas: DefiLlama
retornou duas pools UNI/Base nessa consulta e o coletor descartava TVL < US$100 mil
ou volume < US$50 mil antes dos filtros da tela. GeckoTerminal por contrato de UNI
retornou pools v3/v4 e taxas distintas. Usuário autorizou implementar e subir.

Referência atual, acima dos documentos de 23/09:
[spec vigente](superpowers/specs/2026-09-26-scanner-regras-design.md).

## Comportamento implementado

1. Razão = volume real de 24h / TVL. <=0,50 exclui de Descobrir e Radar
   (menos de 0,40 nos degraus 1 a 4 da pirâmide, desde 24/12).
2. Pools sem meme detectada entram em Sólidas por padrão. Falta de idade, holders,
   market cap ou confirmação não significa meme. Sólidas não garante segurança.
3. Memecoin detectada vai para Pendentes de análise; <=2,00 exclui mesmo se aprovada.
4. ✓ verde aprova somente aquela pool; ✕ vermelho rejeita somente aquela pool.
   Sem decisão permanece pendente. Decisões são reaplicadas após novas coletas.
5. Bloqueios de segurança anteriores continuam prioritários. Fórmula e nota mínima
   não mudaram (não há corte por nota mínima).
6. **Pedido posterior vigente: TVL >= US$100 mil obrigatório** na coleta e na tela,
   incluindo pools manuais, aprovadas e cache. Seletor permite apenas mínimos maiores.
   A remoção anterior do piso foi substituída pelo usuário após observar pools rasas
   com razão inflada. UNI/WETH com TVL ~US$750 sai mesmo com razão ~1,54.
   O piso absoluto independente de volume continua removido.

## Arquivos e identidade

- `pools/classificacao.py`: cortes inclusivos e trilho padrão.
- `pools/memes.py` e `fontes.py`: categoria oficial CoinGecko `meme-token`, até
  20 páginas de 250 IDs. Associação pelo `coingecko_coin_id` obtido a partir do
  contrato. Reserva conservadora de IDs conhecidos para falhas; nunca inferir pelo nome.
- `pools/descoberta.py`: complementa DefiLlama consultando pools por contrato de
  token na GeckoTerminal: até 24 contratos/coleta e uma página/contrato, com rotação.
  UNI/Base é prioridade para a regressão relatada. Demais sementes vêm das fontes
  configuradas. Fusão exige os dois contratos, rede, DEX, versão, fee e TVL próximo,
  com correspondência única. Não funde endereços Gecko distintos por semelhança.
- `conferencia.py`: conserva identidade descoberta quando conhecida; corrige números
  sem usar falta de confirmação como motivo para Pendentes.
- `servidor.js` e `index.html`: decisões por rede + endereço da pool; ID da fonte
  como alternativa. Alias do ID preserva decisão quando endereço aparece depois.
  Entre fontes distintas, decisão só compartilha identidade com endereço conhecido.
- `core/atlas-storage.js`: `estudo_pools_liquidez_decisoes_v1` no backup central.
  Exportar/Importar do Scanner inclui `decisoes`. Backups antigos são aceitos sem
  apagar decisões que não constavam nesses arquivos.
- Aprovações antigas por token ficam guardadas mas inativas; bloqueios por token
  seguem válidos. Decisões ficam no navegador; não sincronizam entre dispositivos.
- `scanner-pools.yml`: coleta também dispara em push na main que muda o coletor.
- `central-rwa-tests.yml`: regressões JS em Node 24, além da suíte Python.

Schema Supabase não mudou: `caca` é o valor interno legado para Pendentes de análise.
Não renomear isoladamente enum/check do banco. Ocultar não apaga histórico/posições.

## Limitações

- Categoria CoinGecko não detecta toda meme. Sem ID, tokens ainda não consultados
  (limite de 100 consultas/coleta) e falhas da categoria podem deixar memes passar.
  “Não detectada” nunca equivale a “comprovadamente não é meme”.
- Descoberta é limitada, não enumera todo o universo on-chain. Rotação amplia
  cobertura entre coletas; falhas/orçamento são sinalizados no status.
- Linhas antigas sem sinais de meme usam o novo padrão até a próxima coleta.
- Limpar armazenamento/trocar navegador exige restaurar backup para reter decisões.
- Autenticação de produção não foi alterada. Teste visual usou cópia local com
  dados sintéticos, sem dados do usuário; cópias de teste não são publicadas.

## Validação e revisão

Regressões escritas antes da implementação reproduziram falhas antigas.
Suíte Python: 151 testes passaram localmente; duas suítes Postgres dependem de pgserver e são
puladas no Windows. CI Linux mantém essas integrações. Node: 7 testes de cortes,
refresh, identidade entre fontes e backup. Bateria HTML: 22 passaram, 0 falharam.
No navegador: razão 0,50 e meme 2,00 ocultadas; meme 3,20 pendente; ✓ levou a
Sólidas e persistiu após reload; ✕ rejeitou e continuou fora após reload.

Revisão independente corrigiu aprovações legadas por símbolo, casamento por
contratos e falhas de descoberta que poderiam aparecer como status ok.

## Próximo passo

Conferir a primeira coleta em Actions e comparar UNI/Base/Uniswap com as regras.
Depois ampliar detecção de memes sem CoinGecko ID, sem alterar critérios sem pedido.

## Correção posterior: TVL mínimo obrigatório

Motivo: denominador minúsculo produz razões gigantes e resultados sem liquidez.
Corte TVL < US$100.000 no `passa_pre_corte` e no `trilhoEfetivo`, antes de aprovação
ou classificação; `fTvlMin` não permite baixar o piso. Histórico não é apagado.
Regressões cobrem TVL 0; 0,22; 1; 22; 41; 800; 1.000; 99.999,99 e fronteira 100.000,
inclusive dados em cache, manuais e aprovadas. 152 Python passaram (2 suites
Postgres puladas no Windows); 8 Node passaram. Regras de razão e decisões preservadas.


## Assistente local do Scanner (27/09/2026)

Metodologia e contexto para Codex/Claude: [scanner-pools-metodologia-ia.md](scanner-pools-metodologia-ia.md). Primeira etapa autorizada: aba ampla e botão flutuante nas outras abas, com a mesma conversa em memória. Independente do Oráculo principal (`core/ui/atlas-shell.js`). Ainda não há integração OpenRouter, gateway, chave, pesquisa externa ou simulador de posição.

`assistente-dados.js` consulta todo `state.pools`, não só a página visível, preservando `trilhoDe`, decisões, TVL, razão e exclusões de migração/arquivo. Atende lista/favoritas, perguntas com capital/meta/prazo e evolução diária de TVL das favoritas. Interpretação de linguagem ainda é restrita; pergunta não suportada recebe ajuda explícita. Em meta, capital × fee%/100 × vol24h/TVL × dias é apenas referência agregada. Exclui ve(3,3) dessa fórmula e não promete taxa da faixa nem lucro líquido. A classificação real conservadora/mediana/agressiva exige montagem, objetivo e prazo.

`assistente-ui.js` renderiza conteúdo via `textContent`, compartilha conversa entre aba e painel, não envia espontaneamente. `assistente-regras.json` resume regras vigentes, editadas a partir do MD. `servidor.js` expõe `historicoDiario(sid)` com `dia` original; o histórico é buscado pela consulta mesmo sem abrir Radar, com cache de cinco minutos e até quatro requisições concorrentes. Comparação de “últimos dois dias” requer registro no dia atual e outro exatamente dois dias antes; se não houver, marca histórico insuficiente. Registros diários não são horários exatos de coleta. Favoritos/decisões continuam locais ao navegador.

Validação: 18 testes Node (10 do assistente, 8 anteriores) e 152 Python, 2 suítes Postgres puladas no Windows. Prévia local sem autenticação de produção confirmou aba, regras e conversa compartilhada no painel. Essa cópia de teste não é publicada. Revisão independente identificou e corrigiu comparação de histórico antigo como atual, filtro Sui ignorado e roteamento de diferença de TVL para regras genéricas.

Próximo incremento: gateway autenticado de OpenRouter gratuito e análise de consultas mais livres. Chave somente no servidor; verificar cotas atuais e privacidade antes de enviar qualquer contexto a provedor.


## Ação tokenizada confirmada pelo emissor (10/10/2026)

Pedido do dono: ação tokenizada da Robinhood confirmada vai para Sólidas. Diagnóstico: FMRGN, OTLGR e RROVR (Uniswap, Robinhood Chain) são FalconMargin, OtterLedger e RenderRover, tokens lançados em 09/10, sem cadastro na CoinGecko; ficam em Pendentes. As ações reais ("Apple • Robinhood Token", 87 mil holders) têm ID `*-robinhood-tokenized-stock`; a cópia "Apple (Robinhood)" usa o símbolo AAPL, tem 11 holders e $1,3 mi de TVL.

Decisões do dono: (1) ação com emissor confirmado é Sólida mesmo abaixo do mínimo de rendimento; (2) ticker de ação sem emissor confirmado vai para Pendentes.

`classificacao.rwa_confirmado(info)`: ID CoinGecko com `tokenized-stock|xstock|backpack-securities|bstock`, ou RWA_EXTRA/COMMODITIES com cadastro, ou ticker de ação com emissor não provável. `fraqueza_token` deixou de isentar pelo ticker; `categoria_token` aceita ticker novo confirmado; `trilho` pula o mínimo de rendimento quando um token é confirmado. Barradas (honeypot, wash, APR impossível) e volume suspeito continuam valendo. Efeito esperado na próxima coleta: NVDA/WETH, NVDA/USDG, SPCX/WETH e SPY/WETH da Robinhood e xStocks/bStocks em Pendentes por rendimento sobem; NFLX/USDC (Solana, sem cadastro) e wTCENTx/USDT (BNB, emissor provável) descem para Pendentes. 183 Python passaram (2 Postgres puladas).

Complemento (10/10/2026): stables e blue chips também deixaram de valer só pelo símbolo. `coleta._dispensa_consulta` agora só dispensa a moeda nativa (endereço zero); majors são consultados como qualquer token (cache de 7 dias, prioridade por TVL). `classificacao.major_falso`: símbolo de MAJORS com consulta feita e sem cadastro na CoinGecko (e fora de CONTRATOS_RECONHECIDOS) vira altcoin e token fraco. Sem consulta ainda, vale o símbolo, para a primeira coleta não derrubar as Sólidas. Conferido na GeckoTerminal: USDG Robinhood (global-dollar, 418 mil holders), WETH Robinhood/Base, USDC Base, USDT BNB/Ethereum, USD1 BNB, SOL bridged em Base/Arbitrum/BNB, WHYPE e SUI têm cadastro; o "PYUSD" DuXfm3… da Solana (110 holders, sem cadastro) estava nas pools como stable. 185 Python passaram.

Complemento 2 (10/10/2026): token consultado sem cadastro na CoinGecko deixa de ir para Pendentes e é **removido** (`classificacao.sem_cadastro`, chamado em `trilho` logo após o pré-corte), inclusive cópia de token grande e ticker de ação sem emissor; bridged conferida e CONTRATOS_RECONHECIDOS passam; sem consulta ainda (info None) continua Pendentes. Mínimo de par com altcoin baixou de 0,5 para 0,3%/dia: NEAR/WBNB, AERO/CBBTC, VELO/WETH e SOL/RAY (0,32–0,42%/dia, tokens sólidos) sobem. Guia atualizado. 185 Python passaram.

Complemento 3 (10/10/2026): `config.ALTCOINS_PREFERIDAS` = PYTH, RAY, ONDO, NEAR, AAVE, JUP. Par de preferida com MAJORS ou outra preferida é Sólida sem mínimo de rendimento (`classificacao.preferida` + bloco em `trilho` depois do RWA confirmado). Exige contrato confirmado (passa em `sem_cadastro` com consulta feita); token fraco, volume suspeito e barradas continuam valendo. Sobem: SOL/PYTH (0,252 e 0,113%/dia), WETH/AAVE, AAVE/WETH, AAVE/WBNB, USDC/AAVE, USDT/AAVE, WETH/ONDO, NEAR/USDC, SOL/NEAR, JUP/SOL e SOL/RAY. Para mudar a lista, editar o conjunto no config.py. 186 Python passaram.

## Nota por classe do par; ve(3,3) sem emissão (11/10/2026)

Pedido: a emissão da Aerodrome inflava a nota; PancakeSwap e Ethereum tinham notas baixas com ativos sólidos. Diagnóstico: a régua única de taxa (ponto bom 0,25–0,8%) e de rendimento (0,01–1%/dia) punia pares sólidos de taxa baixa — USDT/WBNB (PancakeSwap, 0,01%, US$ 15,6 mi, giro 2,3×) tirava 41; o TVL pesa 5%. Na Aerodrome, as pools do topo já eram boas pela taxa; dependiam da emissão pools como SOL/CBBTC e WETH/CBBTC 0,0085%.

Decisões do dono: nota das ve(3,3) conta só taxa × giro (`nota.eficiencia_nota`); a régua de entrada nas Sólidas continua vendo a emissão (`eficiencia`). Taxa e rendimento medidos pela classe do par (`nota.classe_nota`, `TAXA_CLASSE`, `RENDIMENTO_CLASSE`); para a nota, majors que são altcoin (BNB, AVAX, SUI, HYPE, POL) contam como blue chip. A coleta calcula a nota depois da categoria. Simulação com os dados de 11/10: USDT/WBNB 47→73, USDC/WETH Ethereum 51→78, USDC/USDT Velodrome 57→88; SOL/CBBTC Aerodrome 73→90 pela taxa (APR de taxa 111% a.a.), não pela emissão. Pares de cauda não mudam. Pendente: pools de taxa 0 da Curve e Uniswap v4 na Ethereum (USDT/USDS, US$ 49,5 mi) ficam com rendimento zero porque a fonte não informa taxa. 188 Python passaram.

Taxa zero (11/10/2026): 43 pools, todas da DefiLlama, que não traz o fee tier (Curve, Orca, Kamino, LFJ, Camelot, Ramses, QuickSwap; Uniswap v4 com "0.00%" — taxa abaixo de 0,005% — ou "Dynamic fee (hook)") mas traz `apyBase`. A coleta já usava o APR (`nota.eficiencia`, `taxa_inferida`); a tela fazia taxa × razão = 0 e mostrava "taxa ?". `index.html`: `aprTaxaFonte`, `feeEfetiva`, `feeHTML` (mostra "~taxa efetiva" = APR ÷ 365 ÷ razão) e `efic`/`temTaxa` usam o APR. Diagnóstico das maiores: USDT/USDS v4 (US$ 49,5 mi) tem taxa efetiva ~0,0006% e paga 0,45% a.a. — a nota baixa é real; USDG/USDC Curve ~0,005%; SOL/PUMP Orca ~0,22%; JUP/SOL Kamino ~0,38%.

Pool madura (11/10/2026): `config.IDADE_SOLIDA_DIAS = 30`. Pool com 30 dias ou mais é Sólida sem mínimo de rendimento (bloco em `trilho` depois do RWA confirmado); segurança, sem cadastro, memecoin e token fraco continuam valendo. Exemplo: CAKE/WBNB, 333 dias, 0,085%/dia. Das 213 pools em Pendentes por rendimento, 81 tinham idade ≥ 30 dias e 130 não tinham data (DefiLlama não informa). A conferência passou a guardar `pool_created_at` da busca da GeckoTerminal (`PoolGecko.criada_em`, `sinais.conferencia.criada_em`), e a memória do endereço devolve a data nas coletas seguintes; a fila da conferência cobre o acervo em ~2 dias. 190 Python passaram.

## Battle Pools (11/10/2026)

Aba nova entre Radar e Minhas pools: duas pools lado a lado para decidir onde pôr o mesmo ativo (ex.: SPCX/SOL na Raydium × USDT/SPCXB na BNB Chain). Arquivos próprios: `Ferramentas/scanner-pools/battle-pools.js` e `battle-pools.css`; no `index.html`, só o botão da aba, a `<section id="tab-battle">`, o `switchTab` e o botão ⚔ na tabela do Descobrir e nos cards do Radar (`BattlePools.adicionar`). Gráfico com as fotos de 4 em 4 h (`ScannerServidor.snapshots`, cai para `historico` diário), seletor 24 h / 3 dias / 7 dias, métricas TVL / Volume 24h / Rendimento por dia, e modo Valor ou Variação % (para pools de tamanhos diferentes). Placar com o vencedor de cada linha (rendimento por dia, APR, US$ 1.000 por dia e mês, razão, nota, TVL, volume, variação no período; taxa sem vencedor) usando as mesmas funções da tabela (`efic`, `aprOf`, `feeHTML`), e veredito em fatos, sem recomendação. Escolha guardada em `localStorage` (`scanner_battle_v1`). Fora do escopo: mais de duas pools e perda impermanente.

## Par de majors com liquidez; EURC é stable (12/10/2026)

Pedido: ETH/USDC, WBTC/WETH, ETH/CBBTC, USDC/CBBTC, USDT/WBNB, BNB/USDT e EURC/USDC caíam em Pendentes por rendimento (0,02–0,06%/dia), sem baixar a régua de 0,3%/dia das altcoins. Regra nova: par com os dois tokens em `config.MAJORS` (stable, blue chip, BNB, AVAX, SUI, HYPE, POL), fora stable/stable, com TVL e volume 24h ≥ US$ 250 mil (`MAJORS_TVL_MIN`, `MAJORS_VOL_MIN`) é Sólida sem mínimo (bloco em `classificacao.trilho` depois das altcoins preferidas). Stable/stable segue com o piso de 0,01%/dia; cópia com símbolo de major já sai antes (sem cadastro/token fraco). EURC entrou em MAJORS e STABLES (EURC/USDC passa a stable/stable, 0,017–0,025%/dia). Tela: `servidor.js` ganhou EURC nas listas e `majorsComLiquidez` + `soPorRendimento` em `trilhoEfetivo`, que soltam na hora as pools com motivo só de rendimento gravado antes da regra. Nos dados de 12/10, 35 pools saíram de Pendentes; as 9 do print viraram Sólidas; WETH/USDC com US$ 135–156 mil de TVL ficam. 192 Python e 19 JS passaram.

Complemento (12/10/2026): `config.ALTCOINS_PREFERIDAS` ganhou ENA, ZRO, SKY, AERO, UNI, ETHFI, ARB e LDO (rendiam 0,16–0,24%/dia: ENA/WETH, ZRO/WETH, SKY/USDC, AERO/CBBTC, USDC/UNI, WETH/ETHFI, WETH/ARB, LDO/WETH). A tela espelha a lista em `servidor.js` (`PREFERIDAS`, `parDePreferida`) e solta na hora as pools com motivo só de rendimento; cadastro e token fraco continuam valendo. USDC/USDC (Polygon, 0,005%/dia) segue no piso de stable/stable. 193 Python e 20 JS passaram.

## Stable oficial com mint/freeze; ve(3,3) que paga em emissão perde nota (12/10/2026)

PLTRx/USDC da Orca (US$ 126 mil, giro 1,5×, `palantir-xstock`) não aparecia: chegava da Orca e era barrada por "mint ativo, freeze ativo" — do **USDC**, não da ação. Na Solana a Circle (e a Tether) mantém mint e freeze por desenho. Atingia 67 das 117 pools diretas da Orca/Raydium no pré-corte (SOL/USDC, cbBTC/USDC, NVDAx/SPYx/METAx/MSFTx/GOOGLx/MSTRx/AVGOx/CRCLx/USDC…). `classificacao.motivos_barrada` agora pula mint/freeze/dev de token em `config.MAJORS` com cadastro na CoinGecko ou contrato reconhecido; cópia segue travada e honeypot vale para todos. As outras pools de PLTRx na Solana têm menos de US$ 100 mil de TVL (corte obrigatório).

Nota (pedido do dono: renda nos tokens do par, não em AERO): `nota.parte_emissao` = reward ÷ (reward + APR de taxa), só nas ve(3,3) (nas outras DEXs o reward é extra). Nota final = nota × (1 − 0,5 × parte), `PERDA_EMISSAO = 0.5`; componente novo `emissao`. Pool da Aerodrome sem emissão não muda. Dados de 12/10: SOL/CBBTC 91,8→54,6, WETH/CBBTC 89,3→45,5, USDC/MSTRC 90,5→46,5, WETH/ZRO 85,2→70,6. Tela: `servidor.js` (`notaComEmissao`) aplica a perda em linha gravada sem `emissao`; a dica da nota diz quanto da renda vem em AERO; Guia 16 atualizado. Depois da fusão Aero (21/10) as emissões param e a perda some sozinha. 195 Python e 21 JS passaram.

Complemento (12/10/2026): THENA e parte da Velodrome só vêm da GeckoTerminal, sem APR nem reward (a DefiLlama não lista a THENA Fusion), e escapavam da perda. Pedido do dono: baixar a da THENA também. `nota.PARTE_EMISSAO_PRESUMIDA = 0.6` (mediana medida em 67 pools da Aerodrome: 55%) para ve(3,3) com APR e reward ausentes — nota × 0,7 e componente `emissao_presumida`; APR de taxa informado sem reward continua sem perda. Tela igual (`semDadoEmissao` em `servidor.js`), dica diz "presumido". THENA ETH/USDT 62,4→43,7; Velodrome USDC/USDT 87,8→61,5. Revisar tudo depois da fusão Aero (21/10). 196 Python e 22 JS passaram.

## Pool duplicada DefiLlama × Orca/Raydium (12/10/2026)

Depois que o USDC deixou de barrar, PLTRx/USDC, SPCXx, NVDAx, GMEx, BABA, DJT, HIMS e outras apareciam duas vezes: a DefiLlama manda taxa 0 (não informada) e a Orca/Raydium a taxa real, e `coleta.reconciliar_diretas` exigia taxa igual. Regra nova (pedido do dono: conferir endereço, TVL e taxa): mesma rede e DEX, os mesmos dois contratos, TVL até 15% diferente e taxa igual ou não informada por um dos lados; taxas informadas e diferentes (0,08% × 0,25%) ficam separadas; só junta casamento único nos dois sentidos. Fica o ID da DefiLlama, com a taxa da direta. SOL/USDC da Orca (0,01/0,02/0,04%, DefiLlama sem taxa) casa cada tier pelo TVL. Tela: `semDuplicataDireta` em `servidor.js` com a mesma regra, e a remoção antiga por endereço da conferência passou a levar a taxa da cópia. Solana na tela: 131 → 89 pools. 200 Python e 23 JS passaram.

Complemento (12/10/2026, depois da coleta das 23:10): SOL/USDC 0,01% da Orca seguiu duplicada — a DefiLlama tem três SOL/USDC da Orca sem taxa (US$ 203, 211 e 223 mil), o TVL não decide e `reconciliar_diretas` corretamente não junta. A conferência já sabia o endereço (83v8…), mas `unir_mesma_pool` só casava pelo endereço com fonte `geckoterminal`; passou a incluir `orca` e `raydium` (mesmo formato de ID `gecko:solana:<endereço>`). 201 Python passaram.

## Fusão Aero (22/10/2026)

A Aero (Aerodrome + Velodrome) entrou no ar em 21/10 às 20:00 de Nova York (22/10 00:00 UTC). As emissões antigas pararam, mas a DefiLlama seguiu com `apyReward` velho (137 das 139 aerodrome-v1, 67 das 71 velodrome-v2). A pool de referência WETH/cbBTC CL1 0,0085% (0x7c74…efa9) caiu de 4.515,8% de emissão e US$ 3,21 mi de TVL para 0 e US$ 1,75 mi. Em 22/10 a DefiLlama ainda não tinha project "aero"; a GeckoTerminal tinha `aero-slipstream-base`, `aero-volatile-base`, `aero-slipstream-optimism` e `aero-slipstream-ink` (contratos novos).

- `coleta.encerrar_emissao_legado`: depois de `config.FUSAO_AERO`, pool com slug `aerodrome*`/`velodrome*` fica com `apr_reward = 0` (não None, para a nota não presumir 60%) e `sinais.emissao_encerrada`. Roda depois da descoberta.
- `config`: `"Aero"` em `LLAMA_PROJECTS`, nomes previstos em `_PROJETOS` (`aero`, `aero-slipstream`, `aero-v1`, `aero-volatile`, `aero-cl`; conferir quando a DefiLlama listar) e `GECKO_SOURCES["Aero"]` (Base e Optimism). Ink fica de fora: não está em `GECKO_NET`.
- `nota.VE33`, `servidor.js`, `assistente-dados.js` e `index.html` (`VE33`) ganharam "Aero".
- `descoberta.FAMILIAS`: `'aero-'` com hífen, para não pegar `aerodrome-*`.
- `conferencia._mesma_dex`: família inteira (`aero` não casa com `aerodrome-*`) e `_DEX_GECKO` — a aerodrome-v1 é `aerodrome-base` na GeckoTerminal e nunca era conferida; a Slipstream fica presa às suas.
- Teste: `tests/test_pools_fusao_aero.py`. 208 Python passaram.

Pendente: `PARTE_EMISSAO_PRESUMIDA` (0,6) vale para as pools da Aero vindas da GeckoTerminal; com o teto de recompensa ligado à receita, deve ser menor. Medir uma semana depois de a DefiLlama listar a Aero.

## Aero direto da rede, pelo Sugar (22/10/2026)

Pedido do dono (usa a Aerodrome para LP): dados da Aero sem erro, de fonte própria. A Aero não tem API HTTP nem chave; o app `app.aero.xyz` lê tudo on-chain pelo **LpSugar** novo (um por rede, endereços tirados da config do app e conferidos com `count()`: Base 652 pools, Optimism 85, Ethereum 58, Arbitrum 30). Erros da GeckoTerminal que isso resolve: a taxa no nome da pool não é a do contrato (WETH/cbBTC CL1 "0,02%" × 0,0085% no contrato e no app) e não há emissão (a nota presumia 60%).

- `pools/aero.py`: `decodificar_lps` (ABI do `struct Lp` decodificada à mão, sem dependência nova) e `parse_aero`. Contas iguais às do app: AERO APR = emissão/s × preço × ano ÷ valor em stake; APR de taxa = taxas da janela de 48 h anualizadas, menos a `unstakedFee`, ÷ TVL; volume = metade de cada lado, como no app. A taxa da Aero é dinâmica (WETH/cbBTC CL10: 0,05% de manhã, 0,15% à tarde) — `fee` = taxas ÷ volume da janela, a do momento fica em `sinais.taxa_atual`. Gauge parado ou emissão 0 → `apr_reward = 0`. Token sem preço: a pool fica de fora. ID `gecko:<rede>:<endereço>`, `fonte = "aero"`, `projeto` `aero-slipstream`/`aero-volatile`/`aero-stable`.
- `fontes.ClienteFontes`: `_rpc` (eth_call em lote, repete em 429), `aero_pools` (all() de 300 em 300) e `aero_tokens` (preço e casas pela DefiLlama coins; o que faltar — o AERO novo `0x3f5bf3…` em 22/10 — pela GeckoTerminal, até `AERO_PRECO_GECKO_MAX`, com símbolo e casas lidos do contrato).
- `config`: `AERO_SUGAR`, `RPC_PUBLICA`, `LLAMA_COINS_CHAIN`, `rpc_url(rede)` — secret `ATLAS_RPC_BASE`/`_OPTIMISM`/`_ETHEREUM`/`_ARBITRUM` troca a RPC pública por uma com chave (Alchemy, QuickNode, Coinbase); vazio = pública. O workflow já passa os quatro.
- `coleta._candidatas`: Sugar antes da GeckoTerminal; rede lida pelo Sugar não pede as `GECKO_SOURCES["Aero"]` (ficam de reserva; ganharam Ethereum e Arbitrum). `reconciliar_diretas` inclui `aero`, leva o `apr_reward` da direta e, na Aero, não exige taxa igual (dinâmica).
- `conferencia.conferir`: pool com `sinais.fonte_direta = "Aero"` não vai para a segunda fonte — o contrato já é a primária.
- Conferido em 22/10 contra o app: AERO/USDC 0,3% US$ 12 mi, 6,7% de taxa e 88% de AERO (app 6,7% e 91,1%); AERO/fBOMB 6,1% (app 6,1%). Coleta das quatro redes: ~45 s.
- Teste: `tests/test_pools_aero_sugar.py` com a resposta real do Sugar (`fixtures/aero_sugar_all_base_20261022.hex`). 220 Python passaram.

Limites: a emissão muda em tempo real (Predictive Allocation, sem epoch) e no lançamento passa de 1.000% em várias pools — o valor é o do instante da coleta; acima de 10.000% a regra "APR impossível" de sempre vale. Ink e Robinhood/Arc ficam de fora (Ink não está em `GECKO_NET`; Robinhood sem RPC conferida).


## Links das pools — 29/10/2026

Por pedido do proprietário, nomes de pools só têm link e seta ↗ quando o destino
é a própria plataforma (formatos já conhecidos de PancakeSwap, Uniswap, Orca
e Raydium). Sem endereço ou formato direto conhecido, o nome fica como texto,
sem seta. Removidas alternativas GeckoTerminal e DefiLlama e excluídos os
agregadores da lista de domínios permitidos. Vale para tabela e cartões do
Oráculo, que usam `ScannerServidor.linkPool`. A origem dos dados não define o
destino: uma pool coletada via GeckoTerminal pode continuar com link direto
para sua corretora. Validar com `node --test Ferramentas/scanner-pools/regras.test.cjs`.

## Retirada da Central RWA (11/11/2026)

Pedido do dono: o Supabase fica só com o Scanner Pools e o Estúdio de Agentes de Pools, para sobrar espaço no plano grátis (banco em 161 MB de 500 MB antes da retirada).

- Banco: `20261111000001_remover_central_rwa.sql` apaga as visões `public.crwa_*` e o schema `central_rwa`. As migrações `20260919000001` a `04` saíram da pasta — `apply_migrations` roda todos os `.sql` antes de cada coleta e as recriaria vazias. `scanner`, `atlas_mcp`, `scanner.chat_*` e o agendamento ficam intactos. Backup antes do merge: workflow `central-rwa-backup.yml` (artefato `central-rwa-backup-20261111`, 90 dias), removido depois.
- Python: ficaram `pools/`, `db/connect.py`, `db/migracoes.py` (era `apply_migrations` em `repository.py`), `gha.py` e `ambiente.py` (era `load_env_file` em `config/`). `python -m central_rwa` aceita só `pools` e `migrate`. Dependências: `httpx` e `psycopg`. O nome do pacote ficou para não mexer no workflow.
- Workflows: saíram `central-rwa-daily`, `-backfill` e `-tier-a`. `central-rwa-tests` virou `scanner-testes`, sem o job `deploy` (as migrações continuam aplicadas pelo `scanner-pools.yml`).
- Site: a página RWA perdeu Central RWA, Eventos e Agentes e abre no Dashboard; `RWA/js/central.js` saiu; `sw.js` v99.
- Documentação da Central RWA (`docs/central-rwa/`) saiu; o último estado está na tag `central-rwa-final`.


## Simulador de Pool (17/11/2026)

> **Atualização do mesmo dia:** o Simulador saiu do Scanner e virou ferramenta própria em
> `Ferramentas/simulador-de-pool/` (registro: [simulador-de-pool-2026-11-17.md](simulador-de-pool-2026-11-17.md)).
> O Scanner ficou só com o link de simular em cada linha. O texto abaixo descreve a versão em aba.

Pedido do dono: um simulador "no nível da Metrix Finance", para saber em qual
plataforma montar a pool. As Estratégias de Pools ensinam o conceito, e o
Simulador usa a pool real. Proposta aprovada: Layout A (aba no Scanner, três
colunas) mais o botão de simular em cada linha da lista.

- **Aba "Simulador"** (`simulador.js`, `simulador.css`, `#tab-sim`): à
  esquerda as pools para simular (busca por token ou par); no meio as velas
  diárias da pool com a faixa arrastável e o início do teste marcado; à
  direita depósito, faixa, atalhos (±5/10/20%, "1 semana" e "1 mês" pela
  volatilidade real, cheia), taxa estimada de hoje e APR, teste de 7/30/90
  dias (taxas, tempo na faixa, posição sem taxa, só segurar, resultado) com
  mini gráfico, "Acompanhar no Radar" (★, usa `toggleFav`) e link para as
  Estratégias.
- **Regras vigentes intactas:** só lê `state.pools` e `trilhoDe()`. Aparece
  só pool que não é `oculta`, com TVL de no mínimo US$ 100 mil e endereço
  conhecido. Pendentes aparecem marcadas, com aviso.
- **Dados:** `GET /networks/{rede}/pools/{endereço}/ohlcv/day` da
  GeckoTerminal, em `currency=usd` (preço do token base em dólar e volume) e
  em `currency=token` (preço do token base no token de cotação). Rede pelo
  mesmo mapa do coletor (`config.GECKO_NET`). Endereço por
  `ScannerServidor.enderecoPool` (agora exportado). Cache de 10 min.
- **Conta:** a mesma das Estratégias (`clAmt`). Taxa do dia = fee ×
  volume do dia × min(1, valor da posição × concentração ÷ TVL) × fração da
  vela dentro da faixa (pela máxima e mínima). **Limite escrito na tela:**
  sem a liquidez preço a preço (ticks), a fatia sai do TVL total, que é o de
  hoje, então pode superestimar em pools muito concentradas.
- **Em qual plataforma montar:** botão que roda a mesma faixa, depósito e
  período em até 6 outras pools do mesmo par (`chavePar`: tokens sem o W,
  em ordem), uma de cada vez por causa do limite da GeckoTerminal. Pools com
  a ordem dos tokens trocada são invertidas (`inverter`). O ranking é pelo
  resultado com taxas.
- **Ponte:** o botão "Simulador de pool" das Estratégias abre
  `scanner-pools/index.html?simular=TOKEN[/PAR]`, que espera as pools do
  servidor e abre a aba filtrada.
- **"Salvar em Minhas pools"** da proposta virou "Acompanhar no Radar":
  Minhas pools lê as posições reais do módulo DeFi, e uma simulação não deve
  virar posição da carteira.
- Testes: `simulador.test.cjs` (5): preço parado sem perda e taxa exata,
  fora da faixa sem taxa, fatia limitada a 100%, inversão e tokens do par.

## Aba Eficiência (28/11/2026)

Pedido do dono depois de perguntar se a PancakeSwap (US$ 1,8 bi de TVL)
rende mais que Raydium, Orca e Meteora juntas. Primeiro entrou como painel
no Descobrir; no mesmo dia ele pediu aba própria, nome novo e metade do
tamanho, focada só em volume 24h ÷ TVL.

- **Onde:** aba "Eficiência", entre Oráculo e Guia (`#tab-giro`). Só busca
  na DefiLlama quando a aba abre; guarda 1 h (`atlas.scanner.eficiencia.v2`).
- **Arquivo:** `Ferramentas/scanner-pools/eficiencia.js` (conta pura em
  `agrega()` e `ranking()`, tela em `montar()`), teste `eficiencia.test.cjs`.
- **Tela:** dois destaques (plataforma e rede que mais giram) e duas listas
  de 8 linhas, por plataforma (redes somadas) e por rede (DEX somadas), com
  TVL, volume 24h e razão. Só entra TVL ≥ US$ 50 mi: com 10 mi o topo era de
  DEX pequenas com giro inflado (Metric, BisonFi, Elysium).
- **Fontes:** TVL do `lite/protocols2` (versões somadas pelo protocolo-pai:
  Uniswap V3 + V4 = Uniswap; TVL de staking fora), volume do `overview/dexs`
  (`breakdown24h`). Nomes de rede diferentes entre as duas ("BSC"/"bsc",
  "OP Mainnet"/"optimism", "Avalanche"/"avax") passam por `chaveRede`.
- **Fora:** THORChain (plataforma e rede), a pedido do dono: troca entre redes
  com pool pareada em RUNE, fora da ideia do projeto (`FORA`).
- **Clique:** linha com pools no Scanner ("N pools") leva ao Descobrir com
  a plataforma ou a rede no filtro. Nomes do Scanner: BSC = "BNB Chain",
  Hyperliquid L1 = "HyperEVM", Curve Finance = "Curve" (`REDE_SCANNER`,
  `DEX_SCANNER`).

## Degrau na pirâmide de ativos (22/12/2026)

Cada pool mostra o degrau dela na pirâmide do dono (Laboratório de Agentes,
no PC): 1 ações e ouro, 2 criptos mais fortes, 3 tokens de confiança, 4 mais
duvidosos, 5 lixo e memecoin. Também existem "Dólar" (os dois lados são moeda)
e "Sem degrau" (um lado ainda não foi classificado).

- **Não muda** nota, ordem nem o Radar Intraday. Desde 24/12 os degraus 1 a 4
  entram com razão a partir de 0,40 (seção abaixo). As regras
  de sair ou esperar por degrau continuam em teste no Laboratório.
- **Regra:** vale o lado mais fraco do par. O ativo é reconhecido pelo contrato
  ou pelo id da CoinGecko, nunca pelo símbolo. Memecoin confirmada pelo coletor
  e fora da pirâmide vai para o 5.
- **Onde aparece:** Descobrir (selo e filtro), Radar, Radar Intraday, Comparar
  pools e Minhas pools (quando há uma só versão da pool). Clicar no selo mostra
  o degrau de cada lado.
- **Arquivos:** `degraus.js` (regra e tela), `degraus-dados.js` (gerado),
  `gerar-degraus.mjs` (gera), `degraus.test.cjs`.
- **Mudou a pirâmide? Gere de novo**, porque o site não lê o PC do dono:
  `node Ferramentas/scanner-pools/gerar-degraus.mjs "<pasta do Laboratório>"`,
  e suba o `?v=` dos dois scripts no `index.html`.
- **Outras redes:** o Laboratório só conhece Solana e Base. O mesmo ativo nas
  outras redes está na lista `OUTRAS` do gerador, conferida à mão.
- **Cobertura em 22/12:** 300 de 401 Sólidas com degrau.

## Corte de 0,40 nos degraus 1 a 4 (23 e 24/12/2026)

ONDO/ETH v3 (Uniswap, Ethereum) tinha US$ 805 mil de TVL e girava 0,45: ficava
fora pelo corte geral de 0,50. Em 23/12 o corte baixou para 0,40 nas altcoins
preferidas; em 24/12 o dono estendeu para **os degraus 1 a 4 da pirâmide de
ativos**, com 0,40 incluído. Vale o lado mais fraco do par.

- **Seguem acima de 0,50:** degrau 5, ativo sem degrau e dólar com dólar.
  Memecoin detectada continua precisando de razão acima de 2.
- **Rendimento mínimo por dia:** não se aplica aos degraus 1 a 4; basta a razão.
- **Não mudou:** TVL de US$ 100 mil, segurança dos tokens,
  Radar Intraday e Estúdio.
- **Coletor:** o pré-corte deixa passar a partir de 0,40 e `trilho()` decide
  depois de consultar os tokens. O degrau (`degrau_par`) vem de `degraus.json`,
  por contrato ou ID da CoinGecko, e é gravado em `sinais.degrau`.
- **Site:** `passaRazao(p)` em `servidor.js`, usada também pelo Oráculo.
- **Mudou a pirâmide?** `gerar-degraus.mjs` agora escreve os dois arquivos, o do
  site e o do coletor. Vale na coleta seguinte à publicação.
- As preferidas continuam na regra porque ZRO e ETHFI não estão na pirâmide.
