/* Curso 3 · DeFi — quadros das aulas sem figura, cena ou interativo
   (mesma regra do Curso 1: nenhuma aula deixa a coluna da direita vazia, e
   todo quadro fecha com um mini glossário). Chave: "<módulo>:<id da aula>".
   Fatos: só o que está no texto da própria aula. */
window.AcademyQuadros = {
  /* ---------- Módulo 0 · Mapa do DeFi ---------- */
  "d0:o-que-resolve": {
    rotulo: "Comparação", titulo: "O que muda quando sai o banco",
    fatos: [["Acesso", "Qualquer carteira, a qualquer hora, sem cadastro"],
            ["Transparência", "Saldos e regras podem ser conferidos por todos"],
            ["Encaixe", "Um protocolo usa o outro como peça"],
            ["Erro seu", "Ninguém desfaz"],
            ["Golpe ou falha", "Ninguém devolve"]],
    caixa: "**O risco muda de lugar:** sai do banco e vai para o código, para o preço e para quem usa.",
    mini: [["Sem permissão", "ninguém precisa aprovar seu uso."], ["Composabilidade", "protocolos que se encaixam como blocos."]]
  },
  "d0:ja-sabe": {
    rotulo: "Antes de seguir", titulo: "Você está pronto se sabe dizer",
    check: [["O que é fator de saúde (health factor)?", "Curso 1, módulo 6"], ["Por que a pool x·y=k dá perda impermanente?", "Curso 1, módulo 6"],
            ["O que acontece quando a stablecoin perde a paridade?", "Curso 1, módulo 7"], ["O que uma permissão de gasto autoriza?", "Curso 1, módulo 3"]],
    caixa: "**Travou em alguma?** Abra a aula indicada antes de seguir. O resto do curso parte dali.",
    mini: [["Protocolo", "contratos que prestam um serviço."], ["Composabilidade", "protocolos que se encaixam como blocos."]]
  },
  "d0:laboratorios": {
    rotulo: "Na prática", titulo: "Um laboratório por módulo",
    fatos: [["Scanner de Pools", "Módulo 10"], ["Simulador de Pools", "Módulo 10"],
            ["Fundamentos de Protocolo", "Módulos 8 e 13"], ["Radar de Baleias", "Módulo 11"], ["Mercado · DeFi", "Módulo 1"]],
    caixa: "**Sem risco:** nenhum laboratório conecta sua carteira nem envia transação. Você observa e calcula com números reais.",
    mini: [["Taxas geradas", "tudo o que os usuários pagam ao protocolo."], ["Receita do protocolo", "a parte das taxas que fica com o protocolo."]]
  },
  "d0:ler-protocolo": {
    rotulo: "Antes de depositar", titulo: "Cinco perguntas, cinco minutos",
    check: [["O que ele faz?", "a categoria"], ["Onde roda?", "as redes"], ["Quanto tem depositado?", "o tamanho"],
            ["De onde vem o rendimento?", "juros, taxas ou emissão de token"], ["Já foi atacado?", "busque o nome + exploit"]],
    caixa: "**Sinal de alerta:** rendimento alto pago no token do próprio protocolo, com pouco tempo de vida e sem histórico.",
    mini: [["Categoria", "o tipo de serviço do protocolo."], ["Exploit", "ataque que usa uma falha para tirar dinheiro."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  },
  "d0:onde-mora": {
    rotulo: "Em números", titulo: "Os maiores, em 06/12/2026",
    fatos: [["Lido", "US$ 13,61 bi · staking líquido"], ["Aave V3", "US$ 12,72 bi · empréstimo"], ["Morpho Blue", "US$ 7,89 bi · empréstimo"],
            ["Total do DeFi", "US$ 57,9 bi, sem contagem dupla"]],
    caixa: "**Por que as categorias somam mais que o total:** o stETH depositado na Aave é o mesmo ETH que está na Lido.",
    mini: [["Contagem dupla", "o mesmo depósito em dois protocolos."], ["Categoria", "o tipo de serviço do protocolo."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  },

  /* ---------- Módulo 1 · Redes ---------- */
  "d1:o-que-e-rede": {
    rotulo: "Em resumo", titulo: "Três serviços, quatro diferenças",
    fatos: [["Registra", "num livro que ninguém apaga"], ["Cobra", "a taxa, na moeda da rede"], ["Confirma", "depois disso, não volta atrás"],
            ["Compare por", "custo, tempo, quem valida e quanto DeFi tem"]],
    caixa: "**Nenhuma rede ganha em tudo:** a mais barata e rápida costuma ter menos gente validando.",
    mini: [["Validador", "quem confere e monta os blocos."], ["Finalidade", "quando a operação não volta mais."]]
  },
  "d1:escolher-rede": {
    rotulo: "Antes de operar", titulo: "Quatro perguntas, nesta ordem",
    check: [["O protocolo existe nessa rede?", "Kamino só na Solana; Aave em várias"], ["Tem liquidez?", "pool rasa cobra no preço"],
            ["Quanto a taxa pesa?", "taxa ÷ valor da operação"], ["Como eu saio?", "a corretora aceita essa rede?"]],
    caixa: "**A taxa é a última pergunta:** rede barata sem o protocolo certo sai mais cara no fim.",
    mini: [["Liquidez", "quanto dinheiro há na pool."], ["Gás", "a taxa paga à rede."]]
  },
  "d1:gas-na-pratica": {
    rotulo: "Na carteira", titulo: "Com que moeda se paga a taxa",
    fatos: [["Ethereum", "ETH"], ["Base", "ETH"], ["Arbitrum One", "ETH"], ["Solana", "SOL"], ["BNB Chain", "BNB"]],
    caixa: "**Regra prática:** ao mandar tokens para uma rede nova, mande junto uns poucos dólares da moeda dela.",
    mini: [["Gás", "a taxa paga à rede."], ["Taxa de prioridade", "gorjeta para passar na frente."]]
  },
  "d1:quem-valida": {
    rotulo: "Comparação", titulo: "Rápida ou resistente",
    fatos: [["Mais validadores", "mais difícil travar ou censurar"], ["Menos validadores", "blocos mais rápidos"],
            ["BNB Chain", "um bloco a cada 0,45 s"], ["Ethereum", "um bloco a cada 12 s"]],
    caixa: "**Numa L2:** o sequenciador único pode parar a rede, mas não roubar; o Ethereum permite contestar e forçar a saída.",
    mini: [["Validador", "quem confere e monta os blocos."], ["Sequenciador", "quem ordena as transações na L2."]],
    fonte: "BNB Chain e ethereum.org, 2026"
  },
  "d1:seguranca-l2": {
    rotulo: "Estágios da L2BEAT", titulo: "Quem ainda pode mexer na L2",
    fatos: [["Estágio 0", "a equipe controla e pode mudar as regras"], ["Estágio 1", "provas funcionam; conselho ainda pode intervir"],
            ["Estágio 2", "só o código manda"], ["Base e Arbitrum One", "Estágio 1"]],
    caixa: "**Transação forçada:** se o sequenciador ignorar você, envie pelo Ethereum. A Base inclui em até 12 h; a Arbitrum, em até 1 dia.",
    mini: [["Estágio de uma L2", "nota de 0 a 2 da L2BEAT."], ["Transação forçada", "enviada pela L1, a L2 é obrigada a incluir."]],
    fonte: "L2BEAT, consultada em 06/12/2026"
  },
  "d1:dinheiro-por-rede": {
    rotulo: "Em números", titulo: "Cada rede, um público",
    fatos: [["Ethereum", "dinheiro grande, liquidez e histórico"], ["Solana", "trocas rápidas e memecoins"], ["Base", "usuários da Coinbase"],
            ["BNB Chain", "usuários da Binance"], ["Tron", "US$ 3,69 bi, quase tudo USDT"]],
    caixa: "**Para quem deposita muito,** a taxa pesa pouco; liquidez e segurança pesam mais.",
    mini: [["Liquidez", "quanto dinheiro há na pool."], ["L2", "rede sobre o Ethereum, como Base e Arbitrum."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  },
  /* ---------- Módulo 2 · Carteiras a fundo ---------- */
  "d2:tipos": {
    rotulo: "Comparação", titulo: "Onde a chave mora",
    fatos: [["Extensão", "computador · prática e mais exposta"], ["Celular", "aparelho mais fechado · dia a dia"], ["Hardware", "fora da internet · para guardar"]],
    caixa: "**Nenhuma carteira protege de assinar errado.** A de hardware só garante que ninguém assina sem você apertar o botão.",
    mini: [["Carteira quente", "chave em aparelho conectado."], ["Carteira fria", "chave fora da internet."]]
  },
  "d2:hardware": {
    rotulo: "Na hora de comprar", titulo: "Três regras antes de pagar",
    check: [["Só no site oficial ou revendedor autorizado", "nada de marketplace"], ["Nunca use frase que veio na caixa", "você cria a sua"], ["Prefira tela legível", "é onde você confere o que assina"]],
    caixa: "**Aparelho de verdade nunca vem com as 24 palavras prontas.** Se vier, é golpe.",
    mini: [["Frase de recuperação", "as palavras que recriam a chave."], ["Chip de segurança", "guarda o segredo sem deixá-lo sair."]],
    fonte: "Preços de lista de 2026; variam por loja"
  },
  "d2:conectar": {
    rotulo: "Checklist", titulo: "Antes de clicar em Conectar",
    check: [["Endereço oficial nos favoritos", "app.aave.com, app.uniswap.org"], ["Nada de anúncio ou link de rede social", "entre pelos favoritos"], ["Carteira de dia a dia", "nunca o cofre num site novo"], ["Desconecte ao terminar", "nas configurações da carteira"]],
    caixa: "**Conectar é seguro. Assinar é que pede atenção.**",
    mini: [["Assinatura", "confirmação com a sua chave."], ["Phishing", "site falso que imita o verdadeiro."]]
  },
  "d2:revogar": {
    rotulo: "Na prática", titulo: "O que revogar primeiro",
    check: [["Aprovações ilimitadas", "valem para todo o saldo"], ["Sites que você não reconhece", "podem ser de golpe"], ["Protocolos que você parou de usar", "uma falha futura ainda alcança você"]],
    caixa: "**Para só olhar, não conecte:** cole o endereço público no verificador.",
    mini: [["Revogar", "cancelar uma aprovação."], ["Aprovação", "permissão para gastar seus tokens."]]
  },
  "d2:esquema": {
    rotulo: "Exemplo", titulo: "US$ 30.000 em três carteiras",
    fatos: [["Cofre · Trezor", "US$ 27.000"], ["Dia a dia · Rabby", "US$ 2.800"], ["Teste · descartável", "US$ 200"]],
    caixa: "**A frase do cofre fica em papel ou metal**, nunca em foto, e-mail, nuvem ou bloco de notas.",
    mini: [["Carteira fria", "chave fora da internet."], ["Frase de recuperação", "as palavras que recriam a chave."]]
  },
  "d2:delegacao": {
    rotulo: "Sinal de alerta", titulo: "Pedido de delegação",
    fatos: [["Vem de um site", "quase sempre golpe"], ["Vem da própria carteira", "pode ser legítimo"], ["Destino sem nome conhecido", "recuse"], ["Efeito", "a conta obedece ao contrato, até nos depósitos futuros"]],
    caixa: "**Mais de 80% das delegações** foram para um mesmo contrato ladrão, segundo a Wintermute.",
    mini: [["Delegação de conta", "o endereço passa a obedecer a um contrato."], ["Phishing", "site falso que imita o verdadeiro."]],
    fonte: "Wintermute, via The Block, 2025"
  },
  /* ---------- Módulo 3 · Corretoras e agregadores ---------- */
  "d3:cex-dex": {
    rotulo: "Comparação", titulo: "Quem guarda e quem acha o preço",
    fatos: [["CEX", "a empresa guarda · livro de ofertas · Pix"], ["DEX", "sua carteira · pool x·y=k · sem cadastro"], ["Agregador", "sua carteira · escolhe a melhor DEX"]],
    caixa: "**Os três se completam:** a CEX é a porta dos reais; DEX e agregador são onde você troca no DeFi.",
    mini: [["CEX", "corretora centralizada."], ["DEX", "corretora descentralizada."]]
  },
  "d3:ordens": {
    rotulo: "Na hora de trocar", titulo: "Deslizamento por tipo de troca",
    fatos: [["USDC por USDT", "0,1% ou menos"], ["ETH, SOL, BTC", "0,3% a 0,5%"], ["Token pequeno", "1% ou mais, com cuidado"]],
    caixa: "**Se o preço piorar além do deslizamento, a troca cancela** e você perde só a taxa da rede.",
    mini: [["Ordem limitada", "só executa no seu preço."], ["Deslizamento", "o pior preço que você aceita."]]
  },
  "d3:reais": {
    rotulo: "Checklist", titulo: "Antes de mandar o valor todo",
    check: [["Corretora autorizada pelo Banco Central", "confira antes"], ["Conta no seu nome nas duas pontas", "Pix de ida e de volta"], ["Mesma rede no saque e na carteira", "Base com Base, Solana com Solana"], ["Teste com US$ 10", "depois o resto"]],
    caixa: "**Copie e cole o endereço, nunca digite.** Um caractere errado manda o dinheiro para outra pessoa.",
    mini: [["Rede de saque", "a rede escolhida ao sacar."], ["Corretora autorizada", "aprovada pelo Banco Central."]]
  },
  "d3:regras-bc": {
    rotulo: "Datas", titulo: "As regras de 2026",
    fatos: [["10/11/2025", "publicação das Resoluções 519, 520 e 521"], ["02/02/2026", "entram em vigor"], ["04/05/2026", "stablecoins informadas ao Banco Central"], ["01/10/2026", "Resolução 561: sem cripto em pagamentos eFX"], ["30/10/2026", "fim do prazo de adaptação"]],
    caixa: "**As regras valem para as corretoras.** Usar o DeFi na sua própria carteira continua permitido.",
    mini: [["Corretora autorizada", "aprovada pelo Banco Central."], ["Câmbio", "inclui comprar e vender stablecoins."]],
    fonte: "Machado Meyer e BBL Advogados, 2026"
  },
  "d3:custodia": {
    rotulo: "Lembrete", titulo: "Corretora é porta, não cofre",
    fatos: [["Saldo na CEX", "promessa da empresa"], ["Prova de reservas", "mostra o que tem, não o que deve"], ["FTX, nov 2022", "clientes viraram credores"]],
    caixa: "**O que vai ficar parado vai para a sua carteira**, de preferência de hardware.",
    mini: [["Custódia", "guardar o ativo de outra pessoa."], ["Prova de reservas", "quanto a corretora tem em carteira."]]
  },
  "d3:quando-usar": {
    rotulo: "Resumo", titulo: "Uma regra por situação",
    check: [["Reais", "CEX autorizada"], ["Trocar na carteira", "agregador"], ["Token pequeno", "ordem limitada"], ["Guardar", "carteira de hardware"]],
    caixa: "**Combine:** a maioria das operações usa os três tipos, cada um no seu papel.",
    mini: [["Agregador", "escolhe a melhor DEX."], ["Ordem limitada", "só executa no seu preço."]]
  },
  /* ---------- Módulo 4 · Embrulhados e pontes ---------- */
  "d4:weth-usdc": {
    rotulo: "Comparação", titulo: "Original ou cópia",
    fatos: [["WETH", "contrato guarda o ETH · sem empresa"], ["USDC nativo", "emitido pela Circle em cada rede"], ["USDC.e", "cópia guardada numa ponte"]],
    caixa: "**Prefira o USDC nativo.** O USDC.e soma o risco da ponte ao risco da Circle.",
    mini: [["WETH", "ETH no padrão dos tokens."], ["USDC.e", "cópia do USDC criada por uma ponte."]]
  },
  "d4:conferir": {
    rotulo: "Checklist", titulo: "Antes de comprar um embrulhado",
    check: [["Endereço do site oficial ou da CoinGecko", "na rede certa"], ["Início e fim do endereço batem", "com o da carteira ou da pool"], ["Preço igual ao do original", "muito abaixo é falso"]],
    caixa: "**Nome e símbolo podem ser copiados por qualquer um.** Só o endereço do contrato identifica o token.",
    mini: [["Endereço do contrato", "o RG do token."], ["Token embrulhado", "recibo de um ativo guardado."]]
  },
  "d4:ponte": {
    rotulo: "Ordem certa", titulo: "Quatro passos para atravessar",
    check: [["Precisa mesmo de ponte?", "corretora pode sacar direto"], ["USDC pelo caminho nativo", "CCTP da Circle"], ["Ponte oficial ou grande", "rápidas cobram taxa"], ["Teste com US$ 10", "confira o token que chegou"]],
    caixa: "**Enquanto atravessa, seu dinheiro está no contrato da ponte.** Menos pontes, menos risco.",
    mini: [["Ponte", "leva ativos de uma rede para outra."], ["CCTP", "o caminho nativo do USDC."]]
  },
  "d4:desembrulhar": {
    rotulo: "Saída", titulo: "Como voltar ao original",
    fatos: [["WETH", "qualquer hora, no contrato ou numa DEX"], ["cbBTC", "conta na Coinbase"], ["WBTC", "empresas credenciadas ou vender"], ["tBTC", "app da Threshold, se não estiver pausado"]],
    caixa: "**Antes de comprar, saiba sair.** Sem resgate, a saída é vender, às vezes com desconto.",
    mini: [["Resgate", "trocar o embrulhado pelo original."], ["Desconto", "embrulhado abaixo do original."]]
  },
  "d4:tbtc-pausa": {
    rotulo: "Linha do tempo", titulo: "Onze dias sem resgate",
    fatos: [["30/10/2026", "provas do Bitcoin desligadas; depósitos e resgates param"], ["31/10, 10h01 UTC", "Aave congela o tBTC na V3 Ethereum Core"], ["10/11", "aplicativo reabre"]],
    caixa: "**Descentralizado não é impossível de parar:** o conselho da Threshold pausou por segurança.",
    mini: [["Pausa", "parada decidida por quem tem o poder."], ["Garantia congelada", "o protocolo para de aceitar o ativo."]],
    fonte: "Threshold (18/11/2026) e fórum da Aave (31/10/2026)"
  },
  /* ---------- Módulo 5 · Staking e restaking ---------- */
  "d5:o-que-e": {
    rotulo: "Em números", titulo: "Quanto rende, de onde vem",
    fatos: [["stETH (Lido)", "cerca de 2,4% ao ano em 2026"], ["JitoSOL (Jito)", "perto de 5% ao ano"], ["Origem", "recompensas por validar a rede"], ["Validador próprio no Ethereum", "32 ETH e um computador ligado"]],
    caixa: "**Esse rendimento não depende de alguém tomando emprestado:** vem do trabalho de proteger a rede.",
    mini: [["Staking", "travar moeda para validar a rede."], ["Staking líquido", "staking que devolve um token usável."]],
    fonte: "Bitquery e Blockworks, 2026"
  },
  "d5:entrar": {
    rotulo: "Na prática", titulo: "Depositar ou comprar",
    fatos: [["Lido", "ETH → stETH · taxa de 10% das recompensas"], ["Jito", "SOL → JitoSOL · taxa de 4%"], ["DEX ou agregador", "troca direta, às vezes com desconto"]],
    caixa: "**Para usar no DeFi, prefira o token que valoriza** (wstETH, JitoSOL): a maioria dos protocolos lida melhor com ele.",
    mini: [["Taxa do protocolo", "a parte das recompensas que o protocolo fica."], ["Staking líquido", "staking que devolve um token usável."]]
  },
  "d5:sair": {
    rotulo: "Comparação", titulo: "Tempo ou preço",
    fatos: [["Fila no Ethereum", "dias a semanas · valor cheio"], ["Fim da época na Solana", "cerca de 2 dias · valor cheio"], ["Pool numa DEX", "na hora · com desconto"]],
    caixa: "**O desconto mede o medo:** perto de zero em dias calmos, acima de 5% em crises.",
    mini: [["Fila de saída", "espera para receber a moeda travada."], ["Desconto", "token vendido abaixo do valor real."]]
  },
  "d5:garantia": {
    rotulo: "Checklist", titulo: "Antes de usar como garantia",
    check: [["Empréstimo longe do limite", "um terço da garantia, por exemplo"], ["Juros abaixo do rendimento do staking", "senão a conta fecha no negativo"], ["Plano se o token for congelado", "outra garantia à mão"]],
    caixa: "**Desconto de 5% num dia de pânico** já aproxima da liquidação quem emprestou demais.",
    mini: [["Garantia", "o que você pode perder no empréstimo."], ["Desconto", "token vendido abaixo do valor real."]]
  },
  "d5:comparar": {
    rotulo: "Regra prática", titulo: "Menos camadas, menos riscos",
    check: [["Uma camada", "stETH, wstETH, JitoSOL, mSOL"], ["Duas ou mais camadas", "rsETH, ezETH, weETH"], ["Mais liquidez", "sair sem desconto grande"]],
    caixa: "**Cada camada a mais precisa pagar o seu risco.** Se o rendimento extra é pequeno, não vale.",
    mini: [["Staking líquido", "uma camada sobre a rede."], ["Token de restaking líquido", "camadas sobre o staking."]]
  },
  /* ---------- Módulo 6 · Stablecoins no DeFi ---------- */
  "d6:poupanca": {
    rotulo: "Comparação", titulo: "As duas poupanças em dólar",
    fatos: [["sUSDS (Sky)", "cerca de 3,8% ao ano · sai na hora"], ["sUSDe (Ethena)", "cerca de 5,0% ao ano · 7 dias para sair direto"], ["Taxa", "muda por decisão de cada protocolo"]],
    caixa: "**Em reais, o dólar também conta:** se o real se valorizar, parte do rendimento some.",
    mini: [["Stablecoin com rendimento", "versão que valoriza com juros."], ["Período de espera", "tempo até receber na saída."]],
    fonte: "DefiLlama, 10/11/2026"
  },
  "d6:escolher": {
    rotulo: "Regra prática", titulo: "Uma stablecoin para cada uso",
    fatos: [["Guardar e sair rápido", "USDC ou USDT nativos"], ["Render sem operar", "sUSDS ou sUSDe"], ["Tomar emprestado", "a de juros menores, com saída fácil"], ["Pool", "par de stablecoins"]],
    caixa: "**Divida entre modelos diferentes:** cada um cai num tipo de choque.",
    mini: [["Paridade", "valer exatamente US$ 1."], ["Stablecoin com rendimento", "versão que valoriza com juros."]]
  },
  "d6:trocar": {
    rotulo: "Checklist", titulo: "Antes de trocar stablecoins",
    check: [["Existe conversor oficial?", "USDC → USDS pela Sky, 1 por 1"], ["Pool com taxa de 0,01% ou 0,05%", "evite pools rasas"], ["Valor grande?", "use agregador"], ["Taxa da rede compensa?", "no Ethereum, troca pequena pode não valer"]],
    caixa: "**Troca entre stablecoins deve sair perto de 1 por 1.** Se a cotação estiver longe, desconfie da pool.",
    mini: [["Impacto no preço", "quanto a sua troca piora o preço."], ["Paridade", "valer exatamente US$ 1."]]
  },
  "d6:de-onde-vem": {
    rotulo: "Origem", titulo: "Quem paga o rendimento",
    fatos: [["Títulos do governo dos EUA", "mais estável · segue os juros americanos"], ["Juros de empréstimo", "quem emite USDS, GHO e crvUSD paga"], ["Funding dos perpétuos", "oscila com o apetite por alavancagem"]],
    caixa: "**O sUSDe já pagou mais de 60% ao ano no lançamento e caiu para 4–5% em 2026.** Funding sobe e desce.",
    mini: [["Funding", "pagamento entre comprados e vendidos no perpétuo."], ["Fundo de reserva", "dinheiro guardado para meses ruins."]]
  },
  "d6:quem-e-quem": {
    rotulo: "Em números", titulo: "Tamanho das stablecoins do DeFi",
    fatos: [["USDe", "US$ 4,6 bilhões (09/12/2026)"], ["GHO", "acima de US$ 500 milhões (fev/2026)"], ["sUSDS depositado", "US$ 3,77 bilhões (10/11/2026)"]],
    caixa: "**Menor significa menos liquidez para sair.** Numa crise, a stablecoin pequena sofre primeiro.",
    mini: [["Governança", "quem decide as regras do protocolo."], ["Stablecoin com rendimento", "versão que valoriza com juros."]],
    fonte: "DefiLlama e The Defiant"
  },
  /* ---------- Módulo 7 · Oráculos ---------- */
  "d7:o-que-e": {
    rotulo: "Onde manda", titulo: "O preço do oráculo decide",
    fatos: [["Empréstimos", "quanto vale a garantia e quando liquidar"], ["Perpétuos", "quem ganha e quem é liquidado"], ["Stablecoins com garantia", "se a garantia ainda cobre a dívida"]],
    caixa: "**Preço errado vira liquidação real.** No contrato, não há gerente para desfazer.",
    mini: [["Oráculo", "leva o preço para a blockchain."], ["Feed de preço", "o preço de um par publicado."]]
  },
  "d7:quem-e-quem": {
    rotulo: "Comparação", titulo: "Quatro redes de oráculos",
    fatos: [["Chainlink", "push · Aave, Compound, Spark"], ["Pyth", "pull · perpétuos e Solana"], ["RedStone", "push e pull · Morpho, Euler"], ["Chronicle", "push · Sky"]],
    caixa: "**Token pequeno tem preço de poucos lugares**, mais fácil de empurrar.",
    mini: [["Push", "o oráculo grava sozinho."], ["Pull", "a transação leva o preço."]]
  },
  "d7:folga": {
    rotulo: "Regra prática", titulo: "Três folgas",
    check: [["Mercado", "ETH já caiu mais de 20% num dia"], ["Oráculo", "alguns por cento para atraso, erro ou teto"], ["Você", "tempo para ver o alerta e agir"]],
    caixa: "**A 40% da liquidação, um erro de 3% não te alcança.** A 5%, qualquer erro alcança.",
    mini: [["Preço de liquidação", "onde o empréstimo é liquidado."], ["Garantia", "o que você pode perder."]]
  },
  "d7:conferir": {
    rotulo: "Checklist", titulo: "Antes de usar como garantia",
    check: [["Qual oráculo?", "na página do ativo no protocolo"], ["Preço direto ou calculado?", "calculado pode ter teto"], ["De onde vêm os dados?", "pool rasa é perigo"], ["Há limite de exposição?", "limita o estrago"]],
    caixa: "**Oráculo próprio ou preço de uma pool só:** quem controla o preço controla a sua garantia.",
    mini: [["Oráculo", "leva o preço para a blockchain."], ["Manipulação de preço", "empurrar o preço de propósito."]]
  },
  "d7:defesas": {
    rotulo: "Defesas", titulo: "Cada proteção tem um custo",
    fatos: [["Muitas fontes", "não adianta se todas usam o mesmo mercado raso"], ["TWAP", "resiste a picos, atrasa nas quedas reais"], ["Tetos", "barram saltos, podem errar"], ["Limite de exposição", "limita o estrago"]],
    caixa: "**Nenhuma defesa é perfeita:** por isso os protocolos combinam várias.",
    mini: [["TWAP", "preço médio dos últimos minutos."], ["Limite de exposição", "máximo aceito de uma garantia."]]
  },
  /* ---------- Módulo 8 · Empréstimo a fundo ---------- */
  "d8:como-funciona": {
    rotulo: "A conta", titulo: "Fator de saúde em uma linha",
    fatos: [["Fórmula", "garantia × limite de liquidação ÷ dívida"], ["US$ 10.000 em ETH, US$ 5.000 de dívida", "10.000 × 0,83 ÷ 5.000 = 1,66"], ["Abaixo de 1", "liquidado"]],
    caixa: "**LTV diz quanto você pode pegar; o limite, quando perde.** Os dois são diferentes.",
    mini: [["LTV", "quanto pode tomar."], ["Fator de saúde", "distância até a liquidação."]]
  },
  "d8:quem-e-quem": {
    rotulo: "Em números", titulo: "A maior continua sendo a Aave",
    fatos: [["Aave", "US$ 13,73 bilhões (08/12/2026)"], ["Variação em 30 dias", "−18,5%"], ["Na Solana", "Kamino é o principal"]],
    caixa: "**O tamanho dá liquidez para sair**, mas não elimina o risco da pool compartilhada.",
    mini: [["Pool compartilhada", "todos dividem o risco."], ["eMode", "mais limite entre ativos que andam juntos."]],
    fonte: "DefiLlama, 08/12/2026"
  },
  "d8:cofres": {
    rotulo: "Checklist", titulo: "Antes de depositar num cofre",
    check: [["Garantias aceitas", "conhece todas?"], ["Curador", "conhecido e com histórico?"], ["Rendimento", "muito acima dos outros?"], ["Taxa do curador", "em geral 5% a 15% do rendimento"]],
    caixa: "**Você empresta para as garantias que o curador aceitou.** Leia a lista antes do rendimento.",
    mini: [["Cofre", "curador distribui por você."], ["Curador", "quem escolhe os mercados."]]
  },
  "d8:liquidacao": {
    rotulo: "Passo a passo", titulo: "O que o robô faz",
    fatos: [["1", "vê o fator de saúde abaixo de 1"], ["2", "paga parte da dívida, em geral metade"], ["3", "leva a garantia com bônus de 5% a 10%"]],
    caixa: "**O bônus sai do seu bolso.** Robôs vigiam o tempo todo: ninguém deixa passar.",
    mini: [["Liquidante", "quem executa a liquidação."], ["Bônus de liquidação", "desconto sobre a garantia."]]
  },
  "d8:mesma-operacao": {
    rotulo: "Comparação", titulo: "Quatro coisas que mudam",
    check: [["Limite de liquidação", "um ponto muda o preço de liquidação"], ["Juros", "seguem a utilização de cada pool"], ["Oráculo", "cada um com seu atraso"], ["Desenho", "pool compartilhada ou isolada"]],
    caixa: "**Limite maior não é folga maior**: é permissão para chegar mais perto do risco.",
    mini: [["Limite de liquidação", "onde a posição é liquidada."], ["Juros variáveis", "mudam com a utilização."]]
  },
  /* ---------- Módulo 9 · Alavancagem e loops ---------- */
  "d9:emode": {
    rotulo: "Passo a passo", titulo: "Loop com eMode",
    check: [["Ative o eMode da categoria ETH", "só ativos dela entram"], ["Deposite wstETH", "a garantia que rende"], ["Use o loop de uma transação", "empréstimo relâmpago"], ["Fique bem abaixo do máximo", "14× deixa 2% de folga"]],
    caixa: "**LTV de até cerca de 93%** entre wstETH e ETH: o espaço é grande, a folga é sua escolha.",
    mini: [["eMode", "mais limite entre ativos que andam juntos."], ["Empréstimo relâmpago", "tomado e pago na mesma transação."]]
  },
  "d9:multiply": {
    rotulo: "A conta", titulo: "Multiply de 3× em JitoSOL",
    fatos: [["Staking 5%, juro do SOL 4%", "3 × 5 − 2 × 4 = 7%"], ["Staking 5%, juro do SOL 6,16%", "3 × 5 − 2 × 6,16 = 2,7%"], ["JitoSOL sozinho", "5%"]],
    caixa: "**Se o juro passa do staking, o loop rende menos que não fazer nada.**",
    mini: [["Loop", "repetir depositar, tomar e comprar."], ["Spread", "rendimento menos juro."]]
  },
  "d9:sair": {
    rotulo: "Custos", titulo: "O preço de sair",
    fatos: [["Troca", "vender wstETH para pagar a dívida"], ["Desconto", "0,3% num dia calmo, 3% num pânico"], ["Rede", "no Ethereum, pode passar de meses de spread"]],
    caixa: "**Calcule a saída antes de entrar.** Loop pequeno pode não pagar nem a própria saída.",
    mini: [["Empréstimo relâmpago", "monta e desmonta numa transação."], ["Desconto", "token abaixo do valor real."]]
  },
  "d9:utilizacao": {
    rotulo: "Em números", titulo: "Quando todos fazem o mesmo",
    fatos: [["Utilização do ETH na Aave", "até 99,85% em fev/2026"], ["Juro do WETH × wstETH", "2,35% × 2,19% em ago/2026"], ["Concentração", "metade da dívida em 9% das posições"]],
    caixa: "**O loop popular move o próprio juro.** Tenha um ponto de saída definido.",
    mini: [["Utilização", "quanto da pool está emprestado."], ["Spread", "rendimento menos juro."]],
    fonte: "Steakhouse, fórum da Aave e CryptoSlate"
  },
  "d9:direcional": {
    rotulo: "Comparação", titulo: "Queda até liquidar (limite de 83%)",
    fatos: [["2×", "cerca de 40%"], ["3×", "cerca de 20%"], ["4×", "cerca de 10%"]],
    caixa: "**Loop direcional é aposta, não renda.** O juro em dólar corre todo dia.",
    mini: [["Loop direcional", "aposta alavancada na alta."], ["Alavancagem", "exposição ÷ seu dinheiro."]]
  },
  "d9:liquidacao-correlata": {
    rotulo: "Os três gatilhos", titulo: "O que liquida um loop wstETH/ETH",
    fatos: [["Desconto no mercado", "muita gente vendendo wstETH"], ["Erro de oráculo", "teto errou 2,85% em 10/03/2026"], ["Juro acumulado", "dívida cresce mais que a garantia"]],
    caixa: "**A queda do ETH não te liquida aqui:** garantia e dívida caem juntas.",
    mini: [["Desconto", "token abaixo do valor real."], ["Alavancagem", "exposição ÷ seu dinheiro."]]
  },
  /* ---------- Módulo 10 · Pools a fundo ---------- */
  "d10:escolher-pool": {
    rotulo: "Checklist", titulo: "Três números do Scanner",
    check: [["Razão volume ÷ liquidez estável", "não só o pico de hoje"], ["Faixa de taxa certa para o par", "0,25–0,8% em voláteis; 0,01% em estáveis"], ["Nota", "filtro de qualidade, não rendimento"]],
    caixa: "**Rendimento anual gigante quase sempre é pico de volume ou emissão.**",
    mini: [["Razão volume/liquidez", "força das taxas."], ["Faixa de taxa", "taxa cobrada por troca."]]
  },
  "d10:escolher-faixa": {
    rotulo: "Passo a passo", titulo: "Testar a faixa no Simulador",
    check: [["Escolha a pool no Scanner", "o Simulador lê de lá"], ["Teste três larguras", "±5%, ±10%, ±20%"], ["Olhe o tempo na faixa", "40% = rende menos da metade do tempo"], ["Confira o gráfico", "1 h, 4 h e diário"]],
    caixa: "**Prefira a faixa que fica dentro na maior parte dos dias**, mesmo rendendo menos por dia.",
    mini: [["Tempo na faixa", "dias com o preço dentro."], ["Faixa de preço", "onde a posição rende."]]
  },
  "d10:acompanhar": {
    rotulo: "Decisão", titulo: "Saiu da faixa",
    fatos: [["Esperar", "sem custo, sem render"], ["Reposicionar", "paga rede e troca; a perda vira real"], ["Sair", "quando o cenário do par mudou"]],
    caixa: "**Reposicionar demais numa tendência compra cada vez mais do token que cai.**",
    mini: [["Faixa de preço", "onde a posição rende."], ["Perda impermanente", "diferença contra só segurar."]]
  },
  "d10:estaveis": {
    rotulo: "Comparação", titulo: "Pool estável",
    fatos: [["Taxa", "muito baixa, como 0,01%"], ["Perda impermanente", "quase nenhuma, se a paridade segura"], ["Risco", "ficar com o lado que perder a paridade"]],
    caixa: "**Em março de 2023, pools com USDC encheram de USDC** enquanto ele valia US$ 0,88.",
    mini: [["Pool estável", "ativos que deveriam valer o mesmo."], ["Paridade", "valer exatamente o prometido."]]
  },
  "d10:emissoes": {
    rotulo: "Origem", titulo: "Taxas × emissão",
    fatos: [["Taxas", "uso real · se repetem com o volume"], ["Emissão", "token novo · tende a cair de preço"], ["Lançamento da Aero", "1.000% a 9.000% ao ano em emissão"]],
    caixa: "**Pergunte quanto do rendimento é taxa.** É a parte que sobra quando a emissão acaba.",
    mini: [["Emissão", "tokens novos distribuídos."], ["Taxas geradas", "pagas por quem troca."]]
  },
  "d10:plataformas": {
    rotulo: "Em números", titulo: "Meteora DLMM em dezembro",
    fatos: [["Depositado", "US$ 101,92 milhões (05/12/2026)"], ["Variação em 30 dias", "−30,7%"], ["Volume em 30 dias", "US$ 4,32 bilhões"]],
    caixa: "**Muito volume para pouco depositado** é o que faz uma pool pagar bem em taxas.",
    mini: [["Liquidez concentrada", "LP escolhe a faixa."], ["Taxa dinâmica", "sobe com a volatilidade."]],
    fonte: "DefiLlama, 05/12/2026"
  },
  /* ---------- Módulo 11 · Derivativos ---------- */
  "d11:perpetuo": {
    rotulo: "A conta", titulo: "Comprado de 5× em ETH",
    fatos: [["Margem", "US$ 1.000"], ["Posição", "US$ 5.000"], ["ETH +10%", "+US$ 500 (50% da margem)"], ["ETH −20%", "liquidado"]],
    caixa: "**A alavancagem multiplica nos dois sentidos.** Ganho e perda andam juntos.",
    mini: [["Margem", "a garantia da posição."], ["Comprado e vendido", "aposta na alta ou na queda."]]
  },
  "d11:onde": {
    rotulo: "Em números", titulo: "Derivativos no fim de 2026",
    fatos: [["Posições abertas nas DEX de perpétuos", "US$ 9,84 bilhões (30/11/2026)"], ["Fatia da Hyperliquid", "53,9%"], ["Deribit", "da Coinbase desde 01/10/2026"]],
    caixa: "**Na DEX, a margem fica num contrato; na corretora, com a corretora.**",
    mini: [["Posições abertas", "contratos ainda não fechados."], ["Perpétuo", "contrato sem vencimento."]],
    fonte: "Castle Labs e CryptoTimes"
  },
  "d11:opcoes": {
    rotulo: "Comparação", titulo: "Opção × perpétuo",
    fatos: [["Perda máxima na opção", "o prêmio pago"], ["Perda máxima no perpétuo", "a margem inteira"], ["Liquidação", "só no perpétuo"]],
    caixa: "**A opção de venda é um seguro:** custa o prêmio e cobre a queda abaixo do preço combinado.",
    mini: [["Opção", "direito sem obrigação."], ["Prêmio", "o preço da opção."]]
  },
  "d11:dez-outubro": {
    rotulo: "Cascata", titulo: "Como um dia vira US$ 19 bilhões",
    fatos: [["1", "queda liquida as posições de 20× e 50×"], ["2", "a venda forçada empurra o preço"], ["3", "posições de 10× e 5× entram na faixa"], ["4", "fundo de seguro esgota; ADL fecha vencedores"]],
    caixa: "**Liquidação puxa liquidação.** Alavancagem alta é o combustível da cascata.",
    mini: [["Cascata de liquidações", "liquidações que geram outras."], ["Desalavancagem automática", "fecha vencedores à força."]]
  },
  "d11:riscos-dex": {
    rotulo: "Checklist", titulo: "Antes de usar uma DEX de perpétuos",
    check: [["Como a margem chega lá?", "ponte é risco"], ["Qual oráculo?", "token pequeno, preço frágil"], ["Quem banca as perdas?", "cofre de depositantes?"], ["Quanto depende de uma só?", "Hyperliquid tem mais da metade"]],
    caixa: "**Depositar no cofre que banca os operadores não é renda fixa:** é ficar do outro lado das apostas.",
    mini: [["Fundo de seguro", "cobre liquidações sem margem."], ["Posições abertas", "contratos não fechados."]]
  },
  "d11:quando-usar": {
    rotulo: "Regra prática", titulo: "Ferramenta ou cassino",
    fatos: [["Proteger", "opção de venda, vendido pequeno"], ["Neutralizar", "pool com vendido, funding"], ["Apostar", "10× ou mais"]],
    caixa: "**A maioria das contas com alavancagem alta termina liquidada.**",
    mini: [["Proteção", "reduz o risco de outra posição."], ["Alavancagem", "exposição ÷ seu dinheiro."]]
  },
  /* ---------- Módulo 12 · Ações e RWA no DeFi ---------- */
  "d12:emissores": {
    rotulo: "Checklist", titulo: "Três perguntas ao emissor",
    check: [["Aceita residentes no Brasil?", "está nos termos de cada um"], ["Tem resgate pela ação real?", "corretora parceira"], ["Quem guarda a ação?", "nome do custodiante nos documentos"]],
    caixa: "**A maioria dos produtos não aceita residentes dos EUA**, e cada emissor tem a sua lista de países.",
    mini: [["Emissor", "compra, guarda e emite."], ["Custodiante", "quem guarda o ativo real."]]
  },
  "d12:garantia": {
    rotulo: "Proteções", titulo: "Como o protocolo se protege",
    fatos: [["LTV", "menor que o do ETH"], ["Fora do horário", "preço só dentro de uma faixa em volta do fechamento"], ["Teto", "limite de exposição por ação"]],
    caixa: "**Folga maior que um salto ruim de segunda-feira** é a sua proteção.",
    mini: [["Garantia", "o que você pode perder."], ["Limite de exposição", "máximo aceito de uma garantia."]]
  },
  "d12:pool": {
    rotulo: "Cuidados", titulo: "Pool de ação tokenizada",
    fatos: [["Bolsa fechada", "ninguém arbitra com a ação real"], ["Abertura com salto", "o LP absorve tudo de uma vez"], ["Quem sabe da notícia", "vende para a pool antes"]],
    caixa: "**O LP compra o lado que caiu, no preço de sexta.**",
    mini: [["Perda impermanente", "diferença contra só segurar."], ["Salto de abertura", "preço novo de uma vez."]]
  },
  "d12:conferir": {
    rotulo: "Regra prática", titulo: "Nome famoso não basta",
    fatos: [["Depois do IPO da SpaceX", "19 tokens com o nome"], ["Só alguns", "com ação guardada por trás"], ["Volume baixo", "deposite pouco"]],
    caixa: "**Nome famoso com emissor desconhecido** é o maior sinal de alerta.",
    mini: [["Emissor", "compra, guarda e emite."], ["Endereço do contrato", "o RG do token."]]
  },
  "d12:direitos": {
    rotulo: "Comparação", titulo: "Token × ação na corretora",
    fatos: [["Preço", "o token acompanha"], ["Voto", "fica com o emissor"], ["Dividendos", "conforme as regras do emissor"], ["Proteção", "depende do custodiante e da lei do país dele"]],
    caixa: "**O token dá exposição ao preço, não todos os direitos de acionista.**",
    mini: [["Ação tokenizada", "recibo de uma ação guardada."], ["Custodiante", "quem guarda o ativo real."]]
  },
  "d12:outros-rwa": {
    rotulo: "Onde aparece", titulo: "Títulos tokenizados no DeFi",
    fatos: [["Garantia", "LTV alto, preço estável"], ["Reserva de stablecoins", "parte do lastro da Sky e outros"], ["Risco real", "emissor, resgate em dias, lista de quem pode ter"]],
    caixa: "**Preço estável não é risco zero:** a pergunta é se dá para sair rápido numa crise.",
    mini: [["Emissor", "compra, guarda e emite."], ["Resgate", "trocar o token pelo ativo."]]
  },
  /* ---------- Módulo 13 · Segurança e risco ---------- */
  "d13:poderes": {
    rotulo: "Comparação", titulo: "Quem manda no contrato",
    fatos: [["Boa combinação", "multisig com assinantes conhecidos + timelock"], ["Ruim", "chave única, sem espera, que move fundos"], ["Contrato atualizável", "corrige erros e também abre a porta"]],
    caixa: "**Timelock de 48 horas** dá tempo para todos saírem antes de uma mudança ruim.",
    mini: [["Contrato atualizável", "código pode ser trocado."], ["Timelock", "espera antes de valer."]]
  },
  "d13:auditoria": {
    rotulo: "Checklist", titulo: "Ao abrir um relatório",
    check: [["Quem auditou", "empresa com histórico público"], ["Quando", "cobre o código de hoje?"], ["Escopo", "a ponte e o oráculo entraram?"], ["Achados graves", "\"corrigido\", não \"reconhecido\""]],
    caixa: "**Auditoria não cobre chaves, configuração nem código mudado depois.**",
    mini: [["Auditoria", "revisão do código."], ["Contrato atualizável", "código pode ser trocado."]]
  },
  "d13:dividir": {
    rotulo: "Regra prática", titulo: "Quanto em cada lugar",
    fatos: [["Protocolo grande", "10% a 20% no máximo"], ["Protocolo novo", "1% a 5%"], ["Mesma garantia em dois cofres", "conta como um risco só"], ["Guardar", "carteira de hardware"]],
    caixa: "**O ataque que acontecer não deve levar tudo.** É a última defesa, e a que depende só de você.",
    mini: [["Seguro DeFi", "cobertura contra falha de contrato."], ["Carteira fria", "chave fora da internet."]]
  },
  "d13:chaves": {
    rotulo: "Linha do tempo", titulo: "Três casos de chave",
    fatos: [["fev 2025 · Bybit", "cerca de US$ 1,5 bilhão"], ["jan 2026 · Step Finance", "cerca de US$ 27 milhões"], ["out 2026 · Binance", "cerca de US$ 6,3 bilhões"]],
    caixa: "**O código pode ser perfeito e o protocolo cair mesmo assim.**",
    mini: [["Multisig", "várias assinaturas para mover."], ["Timelock", "espera antes de valer."]]
  },
  "d13:governanca": {
    rotulo: "Defesas", titulo: "Fechar a porta da governança",
    check: [["Timelock nas propostas", "dias entre aprovar e executar"], ["Voto com tokens travados", "impede voto emprestado"], ["Quórum e guardiões", "veto a proposta maliciosa"]],
    caixa: "**No Beanstalk, a proposta foi aprovada e executada na mesma transação.**",
    mini: [["Ataque de governança", "votos comprados aprovam o roubo."], ["Empréstimo relâmpago", "tomado e pago na mesma transação."]]
  },
  "d13:sinais": {
    rotulo: "Sinais de alerta", titulo: "Três juntos, fique fora",
    fatos: [["Rendimento absurdo", "sem dizer de onde vem"], ["Equipe anônima, sem auditoria", "ninguém responde"], ["Emissão sem limite", "tokens à vontade"], ["Administrador saca", "e pressa para entrar"]],
    caixa: "**O Scanner de Pools manda tokens fracos para os Pendentes:** use como primeiro filtro.",
    mini: [["Saída combinada", "criadores levam o dinheiro."], ["Emissão", "tokens novos distribuídos."]]
  }
};
