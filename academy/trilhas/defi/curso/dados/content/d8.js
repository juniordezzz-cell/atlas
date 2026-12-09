/* Curso 3 · Módulo 8: Empréstimo a fundo (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. Aave: DefiLlama (08/12/2026). Caso Stream
   Finance (nov/2025): Decrypt, Cointelegraph, The Block e Chorus One.
   Interativo "fator-saude" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Pool compartilhada × mercados isolados. */
const bola=(x,y,t,cor)=>'<circle cx="'+x+'" cy="'+y+'" r="20" fill="'+cor+'" opacity="0.8"/>'+tx(x,y+4,t,11,C.fundo,700);
const figModelos='<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(10,10,300,170,C.ciano)+tx(160,36,'Pool compartilhada (Aave)',14,C.texto,700)
 +bola(70,80,'ETH',C.azul)+bola(130,80,'BTC',C.ambar)+bola(190,80,'wstETH',C.violeta)+bola(250,80,'USDC',C.verde)
 +tx(160,128,'todas as garantias e dívidas no mesmo lugar',12,C.mudo)+tx(160,150,'uma garantia ruim afeta todos',12,C.verm,700)
 +ret(330,10,300,170,C.violeta)+tx(480,36,'Mercados isolados (Morpho)',14,C.texto,700)
 +'<rect x="350" y="56" width="80" height="56" rx="8" fill="none" stroke="'+C.linha+'"/>'+bola(390,84,'wstETH',C.violeta)
 +'<rect x="440" y="56" width="80" height="56" rx="8" fill="none" stroke="'+C.linha+'"/>'+bola(480,84,'cbBTC',C.ambar)
 +'<rect x="530" y="56" width="80" height="56" rx="8" fill="none" stroke="'+C.linha+'"/>'+bola(570,84,'xUSD',C.verm)
 +tx(480,128,'cada par garantia/empréstimo separado',12,C.mudo)+tx(480,150,'o problema fica no seu mercado',12,C.verde,700)
 +tx(320,208,'Na pool compartilhada, quem deposita USDC empresta para todos. No isolado, só para quem usa aquela garantia.',12,C.mudo)+'</svg>';

/* Utilização e juros: a curva dobra no ponto ótimo. */
const figJuros='<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +'<line x1="60" y1="180" x2="600" y2="180" stroke="'+C.linha+'" stroke-width="2"/><line x1="60" y1="20" x2="60" y2="180" stroke="'+C.linha+'" stroke-width="2"/>'
 +'<polyline points="60,170 492,140 600,30" fill="none" stroke="'+C.ambar+'" stroke-width="3"/>'
 +'<line x1="492" y1="140" x2="492" y2="180" stroke="'+C.mudo+'" stroke-dasharray="4 4"/>'+tx(492,198,'ponto ótimo (ex.: 90%)',12,C.mudo)
 +tx(60,198,'0%',12,C.mudo)+tx(600,198,'100%',12,C.mudo)+tx(330,214,'Utilização: quanto do dinheiro depositado está emprestado',12,C.mudo)
 +tx(270,130,'juros sobem devagar',12,C.texto)+tx(520,60,'juros disparam',12,C.verm,700,'end')
 +tx(30,100,'juros',12,C.mudo)+'</svg>';

/* Stream Finance: o efeito em cadeia (nov/2025). */
const elo=(x,cor,t1,t2,t3)=>ret(x,20,146,110,cor)+tx(x+73,46,t1,13,cor,700)+tx(x+73,74,t2,12,C.texto)+tx(x+73,94,t3,12,C.texto);
const figStream='<svg viewBox="0 0 640 186" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +elo(8,C.verm,'Stream Finance','gestor externo','perde US$ 93 mi')
 +elo(166,C.verm,'xUSD','cai de US$ 1','para ~US$ 0,17')
 +elo(324,C.ambar,'Credores','~US$ 285 mi','emprestados à Stream')
 +elo(482,C.ambar,'Cofres','um cofre do Morpho','com corte de 3,5% a 12%')
 +tx(320,158,'Novembro de 2025. Quem tinha USDC em cofres que aceitavam xUSD como garantia perdeu parte do depósito.',12,C.mudo)
 +tx(320,178,'Fontes: Decrypt, Cointelegraph e Chorus One.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d8',
 title:'Empréstimo a fundo',
 icon:'landmark',
 summary:'Aave, Morpho, Kamino, Spark, Euler e Fluid: a mesma operação em protocolos diferentes, o fator de saúde e os cofres com curador.',
 minutes:75,
 goals:[
  'Calcular o fator de saúde e o preço de liquidação de um empréstimo',
  'Separar pool compartilhada de mercado isolado',
  'Entender por que os juros disparam e o saque pode travar',
  'Escolher um cofre com curador lendo o que ele aceita como garantia'
 ],
 history:{
  intro:'Emprestar e tomar emprestado sem banco é o coração do DeFi. Os primeiros protocolos juntavam tudo numa pool só; os novos separam cada risco e deixam curadores escolherem por você.',
  timeline:[
   {when:'2020',title:'Aave e Compound',text:'As pools de empréstimo crescem com o "verão do DeFi".'},
   {when:'2024',title:'Morpho Blue',text:'Mercados isolados, um para cada par de garantia e empréstimo, e cofres com curador por cima.'},
   {when:'nov 2025',title:'Stream Finance',text:'Um gestor externo perde US$ 93 milhões, o xUSD derrete e cofres que o aceitavam têm perdas.'},
   {when:'abr 2026',title:'Caso rsETH',text:'A garantia sem lastro deixa dívida ruim na Aave e provoca uma corrida de saques (módulo 5).'},
   {when:'dez 2026',title:'Aave segue a maior',text:'Com US$ 13,7 bilhões, segundo a DefiLlama, mesmo depois de cair 18,5% em 30 dias.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'como-funciona',camada:'entender',title:'Os três números de todo empréstimo',sources:[],blocks:[
   {t:'p',text:'Todo empréstimo no DeFi funciona com **garantia maior que a dívida**. Três números dizem até onde você pode ir:'},
   {t:'base',text:'O básico do empréstimo com garantia, e por que ele existe sem banco, está no Curso 1.',href:L+'#m6/content',rotulo:'Curso 1 · Módulo 6 · DeFi'},
   {t:'list',items:[
    ['LTV máximo.','Quanto você pode pegar, em relação à garantia, na hora de tomar. Ex.: 80% para ETH: com US$ 10.000 em ETH, toma até US$ 8.000.'],
    ['Limite de liquidação.','A partir de quanto a dívida é grande demais. Ex.: 83%: se a dívida passar de 83% do valor da garantia, ela é liquidada.'],
    ['Fator de saúde.','Garantia × limite de liquidação ÷ dívida. Acima de 1, você está em dia; abaixo de 1, é liquidado.']]},
   {t:'example',text:'Ana deposita US$ 10.000 em ETH e toma US$ 5.000 em USDC. Fator de saúde = 10.000 × 0,83 ÷ 5.000 = 1,66. Para chegar a 1, o ETH precisa cair cerca de 40%. Se ela tivesse tomado US$ 8.000, o fator seria 1,04, e uma queda de 4% bastaria.'},
   {t:'summary',text:'LTV diz quanto você pode pegar; o limite de liquidação, quando perde; o fator de saúde, quão longe está.'},
   {t:'terms',terms:['LTV','Fator de saúde']}
  ]},
  {id:'modelos',camada:'entender',title:'Pool compartilhada ou mercado isolado',sources:['d8.chorus'],blocks:[
   {t:'p',text:'Os protocolos de empréstimo seguem **dois desenhos**, e isso muda quem paga quando uma garantia dá errado:'},
   {t:'figure',svg:figModelos,caption:'Na pool compartilhada, todas as garantias dividem o mesmo risco. No mercado isolado, cada par fica separado.',alt:'Esquerda: pool da Aave com ETH, BTC, wstETH e USDC juntos. Direita: mercados isolados do Morpho com wstETH, cbBTC e xUSD separados.'},
   {t:'list',items:[
    ['Pool compartilhada (Aave, Spark, Kamino).','Quem deposita USDC empresta para qualquer um que deu qualquer garantia aceita. Simples e com muita liquidez, mas uma garantia ruim, como o rsETH em 2026, atinge todos.'],
    ['Mercado isolado (Morpho, Euler).','Cada mercado tem uma garantia e um ativo emprestado. Quem deposita escolhe para quem empresta. O risco fica contido, mas a liquidez é dividida.']]},
   {t:'example',text:'Bruno deposita USDC. Na Aave, o dinheiro dele pode ser emprestado para quem deu ETH, wstETH ou qualquer outra garantia aceita. No Morpho, ele escolhe só o mercado wstETH/USDC. Se outra garantia quebrar, o mercado dele não é afetado.'},
   {t:'summary',text:'Pool compartilhada divide o risco entre todos; mercado isolado deixa você escolher o risco que aceita.'},
   {t:'terms',terms:['Pool compartilhada','Mercado isolado']}
  ]},
  {id:'quem-e-quem',camada:'entender',title:'Aave, Morpho, Kamino, Spark, Euler e Fluid',sources:['d8.llama'],blocks:[
   {t:'p',text:'Seis protocolos concentram boa parte dos empréstimos do DeFi. Cada um tem **um diferencial**:'},
   {t:'table',caption:'Protocolos de empréstimo, fim de 2026',headers:['Protocolo','Rede principal','Desenho','Diferencial'],rows:[['Aave','Ethereum e L2','pool compartilhada','o maior, com eMode para pares correlacionados'],['Morpho','Ethereum e Base','mercados isolados e cofres','curadores escolhem os mercados por você'],['Kamino','Solana','pool e cofres','o principal da Solana, com Multiply (módulo 9)'],['Spark','Ethereum','pool compartilhada','ligado à Sky, empresta USDS'],['Euler','Ethereum e outras','mercados isolados','qualquer um cria um mercado'],['Fluid','Ethereum e outras','empréstimo e DEX juntos','a garantia também trabalha como liquidez']]},
   {t:'data',text:'A Aave (somando todas as versões) tinha cerca de US$ 13,73 bilhões depositados em 08/12/2026, 18,5% a menos que 30 dias antes, e seguia a maior do setor.',source:'d8.llama',date:'2026-12-08'},
   {t:'example',text:'Carla tem SOL e quer tomar USDC: usa a Kamino, na Solana. Seu irmão tem wstETH no Ethereum e quer o menor juro: compara Aave, Spark e os mercados do Morpho. A operação é a mesma; o lugar depende da rede e do custo.'},
   {t:'summary',text:'A operação é a mesma em todos; mudam a rede, o desenho e quem decide o risco.'},
   {t:'terms',terms:['Pool compartilhada','eMode']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'simular',camada:'fazer',title:'Simule: fator de saúde e preço de liquidação',sources:[],blocks:[
   {t:'p',text:'Antes de tomar emprestado, **simule a queda**. Escolha quanto pegar contra US$ 10.000 em ETH e quanto o ETH cai:'},
   {t:'interactive',kind:'fator-saude',caption:'Escolha o valor emprestado e a queda do ETH. O fator de saúde e a queda até a liquidação mudam na hora.',alt:'Simulador: dívida de 2 mil a 8 mil dólares contra 10 mil em ETH; queda de 0 a 40%; fator de saúde e status.'},
   {t:'list',title:'Regras de bolso',items:[
    ['Fator de saúde acima de 1,5.','Aguenta uma queda de cerca de um terço.'],
    ['Entre 1,1 e 1,5.','Exige acompanhar e ter garantia extra à mão.'],
    ['Abaixo de 1,1.','Qualquer dia ruim, ou um erro de oráculo (módulo 7), liquida.']]},
   {t:'example',text:'Daniel quer tomar US$ 6.000 contra US$ 10.000 em ETH. O simulador mostra fator de saúde 1,38 e liquidação com queda de cerca de 28%. Ele decide pegar US$ 4.000: fator 2,08, liquidação só com queda de cerca de 52%.'},
   {t:'summary',text:'Simule a queda antes de tomar; fator de saúde acima de 1,5 dá margem para dormir.'},
   {t:'terms',terms:['Fator de saúde','Preço de liquidação']}
  ]},
  {id:'juros',camada:'fazer',title:'Juros que mudam e saque que trava',sources:[],blocks:[
   {t:'p',text:'Os juros do DeFi **não são fixos**. Eles seguem a **utilização**: quanto do dinheiro depositado está emprestado.'},
   {t:'figure',svg:figJuros,caption:'Até o ponto ótimo, os juros sobem devagar; depois dele, disparam para atrair depósitos e expulsar devedores.',alt:'Curva de juros: sobe devagar até 90% de utilização e dispara até 100%.'},
   {t:'list',items:[
    ['Para quem toma.','Os juros de hoje podem dobrar amanhã, se muita gente tomar emprestado. Confira toda semana.'],
    ['Para quem deposita.','Com utilização perto de 100%, não há dinheiro livre para sacar. Você espera alguém pagar a dívida ou depositar mais.']]},
   {t:'example',text:'Elisa tem 50.000 USDC depositados a 4% ao ano. Num dia de pânico, todos tomam USDC e a utilização chega a 100%. Os juros vão a 40% ao ano, ótimo no papel, mas ela não consegue sacar até a utilização baixar. Foi o que muitos viveram na Aave depois do caso rsETH, em abril de 2026.'},
   {t:'summary',text:'Juros seguem a utilização; perto de 100%, quem toma paga caro e quem deposita pode não conseguir sair.'},
   {t:'terms',terms:['Utilização','Juros variáveis']}
  ]},
  {id:'cofres',camada:'fazer',title:'Cofres com curador: escolher quem escolhe',sources:['d8.chorus'],blocks:[
   {t:'p',text:'No Morpho, na Kamino e em outros, você pode depositar num **cofre**: um **curador** distribui o dinheiro entre vários mercados isolados. Você não escolhe cada mercado; escolhe **em quem confia** para escolher.'},
   {t:'list',title:'O que conferir num cofre',items:[
    ['Garantias aceitas.','A lista de mercados do cofre. Só wstETH, cbBTC e ETH é uma coisa; tokens novos e sintéticos é outra.'],
    ['Quem é o curador.','Gauntlet, Steakhouse e Block Analitica são conhecidos; cofre de curador desconhecido pede mais cuidado.'],
    ['Rendimento.','Muito acima dos outros cofres de USDC quase sempre significa garantia mais arriscada.'],
    ['Taxa do curador.','Uma parte do rendimento fica com ele, em geral de 5% a 15%.']]},
   {t:'example',text:'Fábio compara dois cofres de USDC no Morpho: um a 4,5% com wstETH e cbBTC como garantia, outro a 11% aceitando tokens sintéticos que ele nunca ouviu falar. Em novembro de 2025, cofres que aceitavam o xUSD tiveram perdas (aula 07). Ele fica com o primeiro.'},
   {t:'summary',text:'Num cofre, você empresta para as garantias que o curador aceitou; leia a lista antes do rendimento.'},
   {t:'terms',terms:['Cofre','Curador']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'stream',camada:'aprofundar',title:'Estudo de caso: Stream Finance e os cofres',sources:['d8.decrypt','d8.cointelegraph','d8.theblock','d8.chorus'],blocks:[
   {t:'p',text:'Em **novembro de 2025**, a Stream Finance anunciou que um gestor externo tinha perdido **US$ 93 milhões** e travou depósitos e saques. O xUSD, seu dólar sintético, caiu de US$ 1 para cerca de **US$ 0,17**.'},
   {t:'figure',svg:figStream,caption:'O efeito em cadeia: a perda da Stream derrubou o xUSD, atingiu quem tinha emprestado a ela e chegou nos cofres que aceitavam xUSD.',alt:'Quatro elos: Stream perde 93 milhões; xUSD cai para 0,17; credores com 285 milhões; cofre do Morpho com corte.'},
   {t:'list',title:'O que aconteceu com quem estava perto',items:[
    ['Credores diretos.','Cerca de US$ 285 milhões tinham sido emprestados à Stream por vários protocolos e curadores. A Elixir tinha US$ 68 milhões lá e encerrou sua stablecoin deUSD.'],
    ['Cofres no Morpho.','Só um dos cerca de 320 cofres tinha exposição direta. Quem tinha USDC nele perdeu cerca de 3,5% no Ethereum e 12% no Arbitrum.'],
    ['O resto do Morpho.','Os mercados isolados seguraram o problema; os outros cofres não sentiram.']]},
   {t:'example',text:'Gabriela tinha US$ 20.000 no cofre atingido no Arbitrum e perdeu cerca de US$ 2.400. Ela nunca comprou xUSD: o curador tinha aceitado xUSD como garantia para render mais. Seu amigo, num cofre que só aceitava wstETH, não perdeu nada.'},
   {t:'summary',text:'Num cofre, a garantia que o curador aceita vira o seu risco; o isolamento conteve o estrago num cofre só.'},
   {t:'terms',terms:['Curador','Corte']}
  ]},
  {id:'liquidacao',camada:'aprofundar',title:'Como a liquidação acontece por dentro',sources:[],blocks:[
   {t:'p',text:'Quando o fator de saúde cai abaixo de 1, **qualquer pessoa** pode liquidar a posição. Quem faz isso, o **liquidante**, ganha um bônus:'},
   {t:'list',items:[
    ['O liquidante paga parte da dívida.','Ele traz USDC e quita, por exemplo, metade do que você deve.'],
    ['Leva a garantia com desconto.','Recebe o equivalente em ETH mais um bônus, em geral de 5% a 10%.'],
    ['Você perde o bônus.','A dívida diminui, mas a garantia diminui mais. A diferença é o prêmio do liquidante.']]},
   {t:'p',text:'**Liquidantes são robôs** que vigiam todos os empréstimos o tempo todo. Não espere que alguém "deixe passar" uma posição no limite.'},
   {t:'example',text:'Henrique tinha US$ 8.300 em ETH e US$ 7.000 de dívida quando o fator caiu abaixo de 1. Um robô pagou US$ 3.500 da dívida e levou US$ 3.675 em ETH (bônus de 5%). Henrique ficou com US$ 4.625 em ETH e US$ 3.500 de dívida: perdeu US$ 175 só no bônus, fora a queda do ETH.'},
   {t:'summary',text:'Na liquidação, um robô paga parte da sua dívida e leva a garantia com bônus; o bônus sai do seu bolso.'},
   {t:'terms',terms:['Liquidante','Bônus de liquidação']}
  ]},
  {id:'mesma-operacao',camada:'aprofundar',title:'A mesma operação em três protocolos',sources:[],blocks:[
   {t:'p',text:'Tomar USDC contra ETH parece igual em todo lugar, mas **quatro diferenças** mudam o resultado:'},
   {t:'list',items:[
    ['Limite de liquidação.','Cada protocolo define o seu. Um ponto a mais ou a menos muda o preço de liquidação.'],
    ['Juros.','Variam com a utilização de cada pool ou mercado; podem ser bem diferentes no mesmo dia.'],
    ['Oráculo.','Chainlink, RedStone ou Pyth, cada um com seu atraso (módulo 7).'],
    ['Quem divide o risco com você.','Pool compartilhada ou mercado isolado.']]},
   {t:'example',text:'Igor compara: Aave com limite de 83% e juros de 5,2%; um mercado wstETH/USDC no Morpho com limite de 86% e juros de 4,8%; Kamino na Solana, com SOL, juros de 6%. Ele escolhe o Morpho pelo custo, mas toma 10% a menos, porque o limite maior também deixa ele mais perto do risco se exagerar.'},
   {t:'summary',text:'Compare limite, juros, oráculo e desenho; a mesma operação tem riscos diferentes em cada protocolo.'},
   {t:'terms',terms:['Limite de liquidação','Juros variáveis']}
  ]}
 ],
 quiz:[
  ['Com US$ 10.000 de garantia, limite de liquidação de 83% e US$ 5.000 de dívida, qual o fator de saúde?',['0,83','1,66','2,00','5,00'],1,'10.000 × 0,83 ÷ 5.000 = 1,66.'],
  ['Qual a principal vantagem do mercado isolado?',['Juros sempre menores','Não ter liquidação','O problema de uma garantia fica no mercado dela','Não precisar de oráculo'],2,'Cada par fica separado; quem deposita escolhe o risco.'],
  ['Com utilização em 100%, quem depositou USDC:',['Ganha juros altos, mas pode não conseguir sacar na hora','Perde tudo','Saca normalmente','Recebe ETH'],0,'Não há dinheiro livre até alguém pagar ou depositar.'],
  ['Num cofre com curador, o que você deve ler antes do rendimento?',['O nome do cofre','A cor do site','O número de seguidores','A lista de garantias aceitas'],3,'A garantia que o curador aceita vira o seu risco.'],
  ['No caso Stream Finance, por que quem só tinha USDC num cofre perdeu dinheiro?',['Porque o USDC perdeu a paridade','Porque o curador aceitou xUSD como garantia','Porque o Morpho foi hackeado','Porque o ETH caiu'],1,'O xUSD caiu para cerca de US$ 0,17 e a garantia não cobria mais a dívida.'],
  ['Na liquidação, quem fica com o bônus?',['O protocolo, sempre','Você','O liquidante, pago com a sua garantia','Ninguém'],2,'O robô leva a garantia com desconto; a diferença sai da sua posição.']
 ],
 sources:{
  'd8.llama':['DefiLlama · Aave','https://defillama.com/protocol/aave','Cerca de US$ 13,73 bilhões depositados em 08/12/2026, queda de 18,5% em 30 dias.'],
  'd8.decrypt':['Decrypt · Stream Finance stablecoin plunges 77% after $93M loss','https://decrypt.co/347285/stream-finance-stablecoin-plunges-77-after-protocols-fund-manager-loses-93-million','Perda de US$ 93 milhões e queda do xUSD, novembro de 2025.'],
  'd8.cointelegraph':['Cointelegraph · DeFi sleuths trace $284M Stream Finance exposure','https://cointelegraph.com/news/defi-sleuths-trace-284m-stream-finance-exposure','Exposição de credores e protocolos à Stream.'],
  'd8.theblock':['The Block · Elixir sunsets deUSD after Stream Finance unwinding','https://www.theblock.co/post/377961/elixir-sunsets-deusd-synthetic-stablecoin-following-stream-finance-unwinding-aims-full-redemptions','US$ 68 milhões emprestados pela Elixir; fim da deUSD.'],
  'd8.chorus':['Chorus One · DeFi curators in 2025','https://chorus.one/reports-research/defi-curators-in-2025-navigating-chaos-building-resilience','Um cofre do Morpho exposto; cortes de 3,5% e 12%.']
 },
 glossary:[
  ['LTV','Quanto você pode tomar em relação à garantia (loan-to-value), como 80%.'],
  ['Limite de liquidação','Proporção dívida/garantia a partir da qual a posição é liquidada.'],
  ['Fator de saúde','Garantia × limite de liquidação ÷ dívida; abaixo de 1, a posição é liquidada.'],
  ['Pool compartilhada','Desenho em que todas as garantias e dívidas ficam juntas, como na Aave.'],
  ['Mercado isolado','Mercado com uma garantia e um ativo emprestado, separado dos outros, como no Morpho.'],
  ['eMode','Modo da Aave que permite tomar mais entre ativos que andam juntos, como wstETH e ETH.'],
  ['Utilização','Quanto do dinheiro depositado numa pool está emprestado.'],
  ['Juros variáveis','Juros que mudam conforme a utilização da pool.'],
  ['Cofre','Produto em que um curador distribui depósitos entre vários mercados.'],
  ['Curador','Quem escolhe os mercados e as garantias de um cofre.'],
  ['Corte','Perda aplicada a todos os depositantes de um cofre para cobrir uma dívida ruim.'],
  ['Liquidante','Quem paga parte da dívida de uma posição liquidada e leva a garantia com bônus.'],
  ['Bônus de liquidação','Desconto que o liquidante recebe sobre a garantia, como 5%.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d8={html(){return roteiro(1,'O mesmo empréstimo em dois protocolos','https://app.aave.com/','a Aave',
  ['Na Aave (Ethereum Core), anote o LTV, o limite de liquidação e o juro de tomar USDC contra ETH.','No Morpho, encontre um mercado ETH ou wstETH/USDC e anote os mesmos números.','Simule US$ 10.000 de garantia e US$ 5.000 de dívida em cada um.','Calcule o fator de saúde e a queda até a liquidação em cada um.'],
  'o protocolo mais barato também é o que te deixa com mais folga?')
 +roteiro(2,'Ler um cofre com curador','https://app.morpho.org/','o Morpho',
  ['Abra a lista de cofres de USDC.','Escolha o de maior rendimento e o de maior depósito.','Abra a lista de mercados (garantias) de cada um.','Anote quais garantias você conhece e quais não.'],
  'o rendimento extra do primeiro paga o risco das garantias que você não conhece?');}};
})();
