/* Curso 3 · Módulo 3: Corretoras e agregadores (08/12/2026). Formato do
   Curso 1, três camadas, escrita destacada. Volume DEX × CEX: CoinGecko e
   The Block (2026). Regras do Banco Central: Resoluções BCB 519, 520, 521
   e 561, resumidas por Machado Meyer e BBL Advogados. Interativo
   "rota-agregador" em dados/interativos-defi.js (números ilustrativos). */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Fatia das DEX no volume à vista (CoinGecko, janeiro). */
const fatias=[['jan 2024',6.9],['jan 2026',13.6]];
const figFatia='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +fatias.map(([d,p],i)=>{const y=20+i*60,w=Math.round(p*30);return tx(100,y+26,d,14,C.texto,600,'end')+'<rect x="110" y="'+(y+8)+'" width="'+w+'" height="28" rx="6" fill="'+C.ciano+'" opacity="0.75"/>'+tx(118+w,y+28,String(p).replace('.',',')+'% do volume à vista',13,C.mudo,0,'start');}).join('')
 +tx(320,160,'Em dois anos, a fatia das corretoras descentralizadas quase dobrou.',13,C.texto,600)
 +tx(320,184,'Fonte: CoinGecko, relatório CEX × DEX de 2026.',12,C.mudo)+'</svg>';

/* O ataque sanduíche em três passos. */
const caixa=(x,cor,n,t1,t2)=>ret(x,30,190,96,cor)+tx(x+95,56,n,14,cor,700)+tx(x+95,82,t1,12,C.texto)+tx(x+95,102,t2,12,C.texto);
const figSanduiche='<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +caixa(10,C.verm,'1 · O robô compra antes','vê sua troca na fila','e compra na frente')
 +caixa(225,C.ambar,'2 · Você compra mais caro','o preço já subiu;','você recebe menos')
 +caixa(440,C.verm,'3 · O robô vende depois','vende para o preço','que você empurrou')
 +tx(320,156,'Sua troca vira o recheio: o robô lucra com a diferença, até o limite do deslizamento que você aceitou.',12,C.mudo)
 +tx(320,176,'Proteção: deslizamento baixo, leilão em lote (CoW Swap) ou envio privado da transação.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d3',
 title:'Corretoras e agregadores',
 icon:'repeat',
 summary:'CEX, DEX e agregadores (Jupiter, 1inch, CoW): como a troca acontece, a ordem certa, o deslizamento e como entrar e sair em reais.',
 minutes:60,
 goals:[
  'Separar corretora centralizada, descentralizada e agregador, e quando usar cada uma',
  'Entender por que um agregador divide a troca e paga menos',
  'Usar ordem a mercado, ordem limitada e deslizamento sem cair num ataque sanduíche',
  'Entrar e sair do DeFi em reais dentro das regras do Banco Central'
 ],
 history:{
  intro:'Primeiro havia só corretoras centralizadas. Depois vieram as pools automáticas, os agregadores que juntam todas elas e, no Brasil, regras próprias para quem compra e vende cripto.',
  timeline:[
   {when:'2018',title:'Uniswap',text:'A primeira grande corretora descentralizada com pool automática, no Ethereum.'},
   {when:'2019–2021',title:'Agregadores',text:'1inch (2019), Jupiter na Solana (2021) e CoW Swap (2021) passam a procurar a melhor rota entre várias pools.'},
   {when:'nov 2022',title:'FTX',text:'A corretora centralizada FTX quebra com o dinheiro dos clientes. "Não são suas chaves, não são suas moedas" vira regra.'},
   {when:'2 fev 2026',title:'Regras do Banco Central',text:'Entram em vigor as Resoluções BCB 519, 520 e 521: autorização das corretoras e stablecoins tratadas como câmbio.'},
   {when:'jul 2026',title:'Recorde das DEX',text:'O volume das corretoras descentralizadas chega a 24% do volume das centralizadas, segundo The Block.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'cex-dex',camada:'entender',title:'CEX, DEX e agregador: três jeitos de trocar',sources:[],blocks:[
   {t:'p',text:'Existem **três lugares** para trocar uma moeda por outra. A diferença está em **quem guarda o dinheiro** e em **quem acha o preço**.'},
   {t:'list',items:[
    ['Corretora centralizada (CEX).','Mercado Bitcoin, Binance, Coinbase, Bitso. A empresa guarda o seu dinheiro, pede cadastro e junta compradores e vendedores num livro de ofertas. Aceita Pix e é a porta de entrada em reais.'],
    ['Corretora descentralizada (DEX).','Uniswap, Raydium, Orca, Aero (antiga Aerodrome). Você troca direto da sua carteira contra uma pool de liquidez, um contrato inteligente que calcula o preço pela fórmula x·y=k. Ninguém guarda seu dinheiro e não há cadastro.'],
    ['Agregador.','Jupiter, 1inch, CoW Swap. Não tem pool própria: procura, entre várias DEX, a combinação que entrega mais pelo seu dinheiro, e pode dividir a troca entre elas.']]},
   {t:'base',text:'Como uma pool calcula o preço com x·y=k, e por que uma troca grande mexe no preço, está no Curso 1.',href:L+'#m6/content',rotulo:'Curso 1 · Módulo 6 · DeFi'},
   {t:'example',text:'Marcos tem R$ 5.000 e quer SOL na Phantom. Manda Pix para a corretora (CEX), compra USDC e saca na rede Solana. Na Phantom, troca os USDC por SOL pelo Jupiter (agregador), que divide a troca entre uma pool da Orca e outra da Raydium (DEX). Três tipos de corretora numa operação só.'},
   {t:'summary',text:'CEX guarda e pede cadastro, DEX troca direto da carteira, agregador escolhe a melhor DEX por você.'},
   {t:'terms',terms:['CEX','DEX','Agregador']}
  ]},
  {id:'rota',camada:'entender',title:'Por que o agregador divide a troca',sources:[],blocks:[
   {t:'p',text:'Numa pool, **quanto maior a troca, pior o preço**: cada SOL que você tira deixa o próximo mais caro. Essa perda se chama **impacto no preço**. O agregador resolve isso dividindo a troca entre várias pools, para que nenhuma delas se mexa muito.'},
   {t:'interactive',kind:'rota-agregador',caption:'Duas pools de SOL/USDC, uma com o dobro da outra. Escolha o tamanho da troca e compare: tudo na pool maior ou dividido pelo agregador. Números ilustrativos.',alt:'Comparação entre trocar tudo numa pool e dividir entre duas pools, para trocas de 1 mil, 20 mil e 100 mil dólares, com o SOL recebido e o impacto no preço.'},
   {t:'p',text:'**Em troca pequena, quase não há diferença.** Em troca grande, dividir economiza bastante. O agregador também considera a taxa de rede de cada pedaço: se dividir custa mais taxa do que economiza, ele não divide.'},
   {t:'example',text:'Com SOL a US$ 60, trocar US$ 100.000 só na pool maior entrega uns 1.538 SOL, 7,7% abaixo dos 1.667 SOL do preço da tela. Dividindo dois terços para ela e um terço para a menor, o agregador entrega uns 1.579 SOL. São cerca de 40 SOL, uns US$ 2.400, a mais pelo mesmo dinheiro.'},
   {t:'summary',text:'Troca grande numa pool só paga caro no preço; o agregador divide para que cada pool se mexa pouco.'},
   {t:'terms',terms:['Impacto no preço','Rota']}
  ]},
  {id:'quem-negocia',camada:'entender',title:'Onde o volume está hoje',sources:['d3.coingecko','d3.theblock'],blocks:[
   {t:'p',text:'A maior parte das trocas ainda acontece nas **corretoras centralizadas**. Mas a fatia das **DEX** cresce rápido, puxada por redes baratas e por quem prefere não deixar o dinheiro com uma empresa.'},
   {t:'figure',svg:figFatia,caption:'Fatia das corretoras descentralizadas no volume de trocas à vista, em janeiro de cada ano.',alt:'Barras: janeiro de 2024, 6,9%; janeiro de 2026, 13,6% do volume à vista nas DEX.'},
   {t:'data',text:'As DEX tinham 13,6% do volume à vista em janeiro de 2026, contra 6,9% em janeiro de 2024. Em julho de 2026, o volume das DEX equivalia a 24% do volume das CEX, um recorde.',source:'d3.coingecko',date:'2026-12-08'},
   {t:'p',text:'**Cuidado ao ler esse recorde.** Parte da alta veio da queda do volume nas centralizadas, não só do crescimento das descentralizadas. Em julho de 2026, o volume das DEX caiu cerca de 26% no mês, mas o das CEX caiu mais.'},
   {t:'example',text:'De cada US$ 100 trocados à vista em janeiro de 2026, cerca de US$ 14 passaram por DEX como Uniswap e Raydium, e US$ 86 por corretoras como Binance e Coinbase. Dois anos antes, eram US$ 7 e US$ 93.'},
   {t:'summary',text:'As CEX ainda dominam, mas as DEX dobraram de fatia em dois anos.'},
   {t:'terms',terms:['Volume à vista','DEX']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'ordens',camada:'fazer',title:'Ordem a mercado, ordem limitada e deslizamento',sources:[],blocks:[
   {t:'p',text:'Há **dois jeitos de pedir uma troca**, nas CEX e nas DEX:'},
   {t:'list',items:[
    ['Ordem a mercado.','Troca agora, pelo melhor preço disponível. Rápida, mas numa troca grande ou num mercado raso o preço final pode ser pior que o da tela.'],
    ['Ordem limitada.','Você diz o preço: "compro SOL só a US$ 58 ou menos". Se o preço não chegar lá, a ordem fica esperando. Nas DEX, Jupiter, 1inch e CoW Swap oferecem esse tipo de ordem.']]},
   {t:'p',text:'Numa DEX, toda ordem a mercado tem um **deslizamento máximo** (slippage): quanto o preço pode piorar entre você assinar e a troca acontecer. Se piorar mais que isso, a troca é cancelada e você só perde a taxa da rede.'},
   {t:'list',title:'Que deslizamento usar',items:[
    ['Stablecoin por stablecoin (USDC por USDT):','0,1% ou menos.'],
    ['Moedas grandes (ETH, SOL, BTC):','de 0,3% a 0,5%.'],
    ['Tokens pequenos e novos:','pode precisar de 1% ou mais, e é aí que mora o risco do ataque sanduíche (aula 05).']]},
   {t:'example',text:'Nina troca 2.000 USDC por ETH com deslizamento de 0,5%. A tela mostra 1,396 ETH; o mínimo garantido é 1,389 ETH. Se o preço andar contra ela e a troca entregaria só 1,385 ETH, a carteira cancela e ela paga apenas a taxa da rede.'},
   {t:'summary',text:'A mercado para agora, limitada para esperar o preço; o deslizamento é o pior preço que você aceita.'},
   {t:'terms',terms:['Ordem limitada','Deslizamento']}
  ]},
  {id:'sanduiche',camada:'fazer',title:'Ataque sanduíche: o robô na sua frente',sources:[],blocks:[
   {t:'p',text:'Antes de entrar num bloco, sua troca fica numa fila que **todos podem ver**. Robôs leem essa fila. Se a sua troca vai empurrar o preço e você aceitou um deslizamento alto, o robô faz um **ataque sanduíche**: compra antes de você e vende logo depois.'},
   {t:'figure',svg:figSanduiche,caption:'O ataque sanduíche: o robô compra antes, você paga mais caro e ele vende depois, ficando com a diferença.',alt:'Três passos: o robô compra antes, você compra mais caro, o robô vende depois.'},
   {t:'list',title:'Como se proteger',items:[
    ['Deslizamento baixo.','O robô só lucra até o limite que você aceitou. Com 0,3%, sobra pouco para ele.'],
    ['Agregador com proteção.','O CoW Swap junta as ordens num leilão em lote e executa todas pelo mesmo preço, o que tira a vantagem de passar na frente.'],
    ['Envio privado.','Algumas carteiras e serviços mandam a transação direto para quem monta o bloco, sem passar pela fila pública.']]},
   {t:'example',text:'Otávio compra US$ 3.000 de um token pequeno com deslizamento de 5%. Um robô compra antes, o preço sobe 4,8% e a troca de Otávio ainda passa, só que ele recebe uns US$ 140 a menos em token. O robô vende em seguida e fica com quase toda essa diferença. Com 0,5% de deslizamento, a troca seria cancelada e o ataque não compensaria.'},
   {t:'summary',text:'Deslizamento alto é convite para robô: use o mínimo que a troca aguenta, ou um agregador com proteção.'},
   {t:'terms',terms:['Ataque sanduíche','MEV']}
  ]},
  {id:'reais',camada:'fazer',title:'Entrar e sair do DeFi em reais',sources:['d3.machado'],blocks:[
   {t:'p',text:'O caminho mais comum passa por uma **corretora autorizada pelo Banco Central** nas duas pontas:'},
   {t:'list',title:'Para entrar',items:[
    ['1. Pix para a corretora.','Mande reais da sua conta para a corretora, sempre de conta no seu nome.'],
    ['2. Compre a moeda.','USDC ou USDT para operar com dólar; ETH ou SOL se for usar essas redes.'],
    ['3. Saque para a sua carteira na rede certa.','Escolha a rede no saque (Base, Solana, Arbitrum) igual à da sua carteira. Rede errada pode fazer o dinheiro sumir.'],
    ['4. Leve a moeda da taxa.','Um pouco de ETH ou SOL junto, como no módulo 1.']]},
   {t:'list',title:'Para sair',items:[
    ['1. Deposite na corretora pela rede que ela aceita.','Confira na tela de depósito da corretora a rede e o endereço; copie e cole, nunca digite.'],
    ['2. Venda por reais e saque por Pix.','Para conta no seu nome. Guarde os comprovantes para o imposto de renda.']]},
   {t:'example',text:'Paula quer pôr R$ 3.000 na Aave pela Base. Manda Pix, compra o que der em USDC (uns US$ 500, conforme o dólar do dia) e uns US$ 5 em ETH, e saca os dois escolhendo a rede Base. Para sair, deposita os USDC na corretora pela rede Base, vende e saca o Pix. Antes de mandar o valor todo, ela testou o endereço com US$ 10.'},
   {t:'summary',text:'Pix para corretora autorizada, saque na rede certa com a moeda da taxa, e o mesmo caminho na volta; teste com pouco antes.'},
   {t:'terms',terms:['Rede de saque','Corretora autorizada']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'regras-bc',camada:'aprofundar',title:'As regras do Banco Central para cripto',sources:['d3.machado','d3.bbl'],blocks:[
   {t:'p',text:'Desde **2 de fevereiro de 2026**, as empresas que compram, vendem ou guardam cripto para clientes no Brasil seguem as **Resoluções BCB 519, 520 e 521**, e desde outubro também a **561**. Elas não proíbem você de usar DeFi na sua própria carteira; elas regulam as corretoras.'},
   {t:'list',items:[
    ['Resolução 519: autorização.','Corretoras, custodiantes e intermediários precisam de autorização do Banco Central para funcionar.'],
    ['Resolução 520: funcionamento.','Regras de governança, segurança e separação do dinheiro dos clientes. Houve prazo de adaptação até 30 de outubro de 2026; desde então, quem é autorizado não pode operar com contraparte brasileira não autorizada.'],
    ['Resolução 521: câmbio.','Comprar, vender e trocar stablecoins passou a fazer parte do mercado de câmbio. Desde 4 de maio de 2026, essas operações são informadas ao Banco Central.'],
    ['Resolução 561: pagamentos ao exterior.','Desde 1º de outubro de 2026, fica vedado usar cripto para liquidar pagamentos e transferências internacionais feitos por empresas de câmbio digital (eFX, as empresas de remessa internacional pela internet).']]},
   {t:'data',text:'As Resoluções BCB 519, 520 e 521 foram publicadas em 10/11/2025 e vigoram desde 02/02/2026; a 521 trata stablecoins como câmbio, com informação ao Banco Central desde 04/05/2026.',source:'d3.machado',date:'2026-12-08'},
   {t:'example',text:'Rafael compra US$ 1.000 em USDC numa corretora autorizada. Para o Banco Central, isso é uma operação de câmbio, informada pela corretora. Depois ele saca os USDC para a própria carteira e deposita na Aave. O depósito na Aave não passa pelo Banco Central, mas a compra e a venda dos USDC na corretora passam.'},
   {t:'summary',text:'As regras de 2026 valem para as corretoras: autorização, separação do dinheiro dos clientes e stablecoin tratada como câmbio.'},
   {t:'terms',terms:['Corretora autorizada','Câmbio']}
  ]},
  {id:'custodia',camada:'aprofundar',title:'Deixar na corretora: o risco da custódia',sources:['d0.ftx','d3.binance'],blocks:[
   {t:'p',text:'Na CEX, o saldo que aparece é **uma promessa da empresa**, não moeda na sua carteira. Se a empresa quebra, desvia ou é hackeada, você vira credor numa fila. Foi o que aconteceu com os clientes da FTX em novembro de 2022.'},
   {t:'data',text:'Em 29/10/2026, a Binance teve cerca de US$ 6,3 bilhões roubados das carteiras quentes, o maior roubo cripto da história, e suspendeu os saques no mesmo dia. A empresa disse que cobriria as perdas com recursos próprios; a TRM Labs atribuiu o ataque ao grupo norte-coreano TraderTraitor.',source:'d3.binance',date:'2026-12-08'},
   {t:'list',items:[
    ['Prova de reservas.','Algumas corretoras publicam quanto têm em carteira. Ajuda, mas não mostra as dívidas da empresa.'],
    ['Separação do dinheiro.','As regras do Banco Central de 2026 exigem que a corretora autorizada separe o dinheiro dos clientes do dela.'],
    ['O que fazer.','Use a corretora como porta de entrada e saída, não como cofre. O que vai ficar parado vai para a sua carteira de hardware.']]},
   {t:'example',text:'Sílvia deixou R$ 40.000 em cripto numa corretora estrangeira por dois anos, "porque era prático". A corretora congelou os saques por problemas com reguladores e, meses depois, ela ainda não sabia quando teria o dinheiro. Na carteira dela, só ela decidiria.'},
   {t:'summary',text:'Saldo na corretora é promessa; corretora é porta, não cofre.'},
   {t:'terms',terms:['Custódia','Prova de reservas']}
  ]},
  {id:'quando-usar',camada:'aprofundar',title:'Quando usar cada uma',sources:[],blocks:[
   {t:'p',text:'**Não existe a melhor corretora**, existe a melhor para cada operação. Use esta tabela como guia rápido.'},
   {t:'table',caption:'Que corretora usar em cada situação',headers:['Situação','Melhor caminho','Por quê'],rows:[['Entrar ou sair em reais','CEX autorizada','aceita Pix e segue as regras do Banco Central'],['Trocar moedas grandes na sua carteira','Agregador (Jupiter, 1inch, CoW)','procura a melhor rota entre as DEX'],['Troca grande de um token pequeno','Agregador com ordem limitada','evita impacto alto e ataque sanduíche'],['Token que só existe numa DEX','DEX direto, com deslizamento baixo','o agregador às vezes não acha a pool'],['Guardar por meses','Nenhuma: carteira de hardware','corretora é porta, não cofre']]},
   {t:'example',text:'Tiago faz assim: Pix na corretora para comprar USDC, saque na Solana, trocas pelo Jupiter com deslizamento de 0,5% e ordens limitadas quando compra token pequeno. O que vai ficar mais de um mês parado vai para a Ledger.'},
   {t:'summary',text:'CEX para reais, agregador para trocar, ordem limitada para token pequeno, hardware para guardar.'},
   {t:'terms',terms:['Agregador','Ordem limitada']}
  ]}
 ],
 quiz:[
  ['Qual destas guarda o seu dinheiro e pede cadastro?',['Uma DEX como a Uniswap','Uma corretora centralizada como a Coinbase','Um agregador como o Jupiter','A sua carteira de hardware'],1,'Na CEX, a empresa guarda o saldo e exige cadastro; DEX e agregador trocam direto da sua carteira.'],
  ['Por que o agregador divide uma troca grande entre duas pools?',['Para cobrar duas taxas','Porque é obrigatório','Para que nenhuma pool se mexa muito e o preço final seja melhor','Para esconder a troca'],2,'Cada pool sofre menos impacto no preço quando recebe só uma parte da troca.'],
  ['Você troca USDC por USDT. Que deslizamento faz mais sentido?',['5%','1%','0,5%','0,1% ou menos'],3,'Entre duas stablecoins o preço quase não muda; deslizamento alto só serviria a robôs.'],
  ['O que torna possível o ataque sanduíche?',['Sua troca visível na fila com deslizamento alto','A carteira de hardware','A ordem limitada','A taxa baixa da rede'],0,'O robô vê a troca na fila e lucra até o limite de deslizamento que você aceitou.'],
  ['Desde 2026, como o Banco Central trata a compra de USDC numa corretora?',['Como investimento em ações','Não trata, é proibido','Como operação de câmbio','Como depósito bancário'],2,'A Resolução BCB 521 colocou a compra, venda e troca de stablecoins no mercado de câmbio.'],
  ['Qual o melhor uso para uma corretora centralizada?',['Guardar tudo por anos','Porta de entrada e saída em reais','Fazer ataque sanduíche','Substituir a carteira de hardware'],1,'Saldo na corretora é promessa da empresa; o que fica parado vai para a sua carteira.']
 ],
 sources:{
  'd3.coingecko':['CoinGecko · CEX vs DEX trading activity report 2026','https://coingecko.com/research/publications/cex-dex-trading-activity-report-2026','Fatia das DEX no volume à vista: 6,9% (jan 2024) e 13,6% (jan 2026).'],
  'd3.theblock':['The Block · DEXs capture record 24% of spot crypto trading','https://www.theblock.co/post/410476','Volume das DEX igual a 24% do das CEX em julho de 2026.'],
  'd3.binance':['Al Jazeera · Binance says $6.3bn stolen in biggest crypto heist in history','https://aljazeera.com/news/2026/10/30/binance-says-6-3bn-stolen-in-biggest-crypto-heist-in-history-what-we-know','Roubo de cerca de US$ 6,3 bilhões em 29/10/2026 e suspensão dos saques.'],
  'd3.machado':['Machado Meyer · BCB regulamenta o mercado de ativos virtuais','https://www.machadomeyer.com.br/pt/inteligencia-juridica/publicacoes-ij/bancario-seguros-e-financeiro-ij/bcb-regulamenta-o-mercado-de-ativos-virtuais-no-brasil','Resumo das Resoluções BCB 519, 520 e 521 e dos prazos de 2026.'],
  'd3.bbl':['BBL Advogados · Início de vigência das regras sobre ativos virtuais','https://bbladv.com.br/conteudo/ativos-virtuais-inicio-de-vigencia-das-regras-sobre-autorizacao-governanca-e-cambio/','Vigência em 02/02/2026: autorização, governança e câmbio.']
 },
 glossary:[
  ['CEX','Corretora centralizada: a empresa guarda o dinheiro, pede cadastro e usa livro de ofertas.'],
  ['DEX','Corretora descentralizada: troca direto da carteira contra uma pool de liquidez.'],
  ['Impacto no preço','Quanto o preço piora por causa do tamanho da sua própria troca.'],
  ['Rota','O caminho que a troca faz pelas pools, inteiro numa só ou dividido entre várias.'],
  ['Volume à vista','Valor trocado na hora, sem alavancagem nem contratos futuros.'],
  ['Ordem limitada','Ordem que só executa no preço que você escolheu, ou melhor.'],
  ['Deslizamento','O quanto o preço pode piorar entre assinar e a troca acontecer; acima disso, cancela.'],
  ['Ataque sanduíche','Robô que compra antes e vende depois da sua troca, lucrando com o preço que você empurrou.'],
  ['MEV','Lucro de quem escolhe a ordem das transações num bloco, como no ataque sanduíche.'],
  ['Rede de saque','A rede escolhida ao sacar de uma corretora; precisa ser a mesma da carteira de destino.'],
  ['Corretora autorizada','Empresa com autorização do Banco Central para prestar serviços de cripto no Brasil.'],
  ['Câmbio','Troca de moeda nacional por estrangeira; desde 2026 inclui comprar e vender stablecoins.'],
  ['Custódia','Guardar o ativo de outra pessoa. Na CEX, a empresa tem a custódia do seu saldo.'],
  ['Prova de reservas','Demonstração pública de quanto uma corretora tem em carteira.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d3={html(){return roteiro(1,'Liquidez dos tokens no Mercado','../../../../mercado/index.html?aba=tokens','o Mercado · Tokens',
  ['Abra a aba Tokens do Mercado.','Escolha um token grande (ETH ou SOL) e um pequeno, fora do top 100.','Compare o volume de 24 horas de cada um.','Para cada token, estime: uma troca de US$ 10.000 seria quanto do volume diário?'],
  'em qual dos dois você usaria ordem limitada e deslizamento baixo? Por quê?')
 +roteiro(2,'Ver a rota de uma troca, sem trocar nada','https://jup.ag/','o Jupiter',
  ['Abra o Jupiter sem conectar a carteira.','Monte uma troca de USDC por SOL de US$ 100 e veja a rota (o caminho pelas pools).','Mude para US$ 100.000 e veja se a rota passa a dividir a troca e quanto muda o impacto no preço.','Compare com o interativo da aula 02.'],
  'a partir de que valor a divisão começa a aparecer?');}};
})();
