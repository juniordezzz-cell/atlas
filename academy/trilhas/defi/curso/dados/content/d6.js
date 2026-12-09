/* Curso 3 · Módulo 6: Stablecoins no DeFi (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. Mercado: DefiLlama (09/12/2026). sUSDS e
   sUSDe: DefiLlama via stablecoininsider (10/11/2026). USDe em 10/10/2025:
   Bloomberg, The Block e Cointelegraph. GHO: The Defiant (fev/2026).
   Interativo "estresse-stable" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Três jeitos de segurar o US$ 1. */
const tipo=(x,cor,t,a,b,c)=>ret(x,10,196,150,cor)+tx(x+98,40,t,15,C.texto,700)+tx(x+98,70,a,12,C.mudo)+tx(x+98,92,b,12,C.mudo)+tx(x+98,128,c,12,cor,700);
const figTipos='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +tipo(8,C.verde,'Reserva em dólar','dólar e títulos do','governo guardados','USDT, USDC')
 +tipo(222,C.ciano,'Cripto como garantia','mais garantia do que','dívida, em contrato','USDS, DAI, GHO, crvUSD')
 +tipo(436,C.violeta,'Posição protegida','cripto comprada e','vendida no perpétuo','USDe')
 +tx(320,186,'Cada tipo depende de uma coisa diferente: de quem guarda, do contrato, ou do mercado de perpétuos.',12,C.mudo)+'</svg>';

/* 10/10/2025: o mesmo USDe com dois preços. */
const figOutubro='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +'<line x1="60" y1="40" x2="600" y2="40" stroke="'+C.linha+'" stroke-dasharray="4 4"/>'+tx(54,44,'US$ 1',12,C.mudo,0,'end')
 +ret(90,30,200,30,C.verde,6)+tx(190,50,'Curve e Uniswap: ~US$ 0,997',13,C.texto,600)
 +'<rect x="350" y="30" width="200" height="120" rx="6" fill="'+C.verm+'" opacity="0.25" stroke="'+C.verm+'" stroke-width="2"/>'+tx(450,140,'Binance: US$ 0,65',14,C.texto,700)
 +tx(190,90,'resgate na Ethena funcionando:',12,C.mudo)+tx(190,110,'US$ 2 bilhões resgatados em 24 h',12,C.verde,700)
 +tx(320,180,'10/10/2025, à noite (UTC). Fontes: Bloomberg, Cointelegraph e The Block (Binance pagou US$ 283 milhões).',12,C.mudo)+'</svg>';

/* Mercado de stablecoins em 09/12/2026 (DefiLlama). */
const mercado=[['USDT',171.7,C.verde],['USDC',69.3,C.azul],['USDe',4.6,C.violeta],['Outras',31.7,C.mudo]];
const figMercado='<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +mercado.map(([n,v,cor],i)=>{const y=8+i*40,w=Math.max(4,Math.round(v/171.7*400));return tx(80,y+21,n,14,C.texto,700,'end')+'<rect x="90" y="'+(y+5)+'" width="'+w+'" height="24" rx="5" fill="'+cor+'" opacity="0.75"/>'+tx(98+w,y+22,'US$ '+String(v).replace('.',',')+' bi',13,C.mudo,0,'start');}).join('')
 +tx(320,182,'Total de cerca de US$ 277,3 bilhões em 09/12/2026, segundo a DefiLlama. O USDT tem 61,9%.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d6',
 title:'Stablecoins no DeFi',
 icon:'circle-dollar-sign',
 summary:'USDS, sUSDS, DAI, USDe, GHO e crvUSD: como cada uma segura o US$ 1, de onde vem o rendimento e onde usar.',
 minutes:60,
 goals:[
  'Separar os três jeitos de segurar o US$ 1',
  'Dizer de onde vem o rendimento do sUSDS e do sUSDe',
  'Escolher uma stablecoin pelo risco, não só pelo rendimento',
  'Entender o que aconteceu com o USDe em outubro de 2025'
 ],
 history:{
  intro:'As primeiras stablecoins eram dólares guardados num banco. O DeFi criou outras, garantidas por cripto ou por operações no mercado, cada uma com um ponto fraco diferente.',
  timeline:[
   {when:'dez 2017',title:'DAI',text:'A MakerDAO lança uma stablecoin garantida por ETH num contrato, sem banco.'},
   {when:'2023',title:'GHO e crvUSD',text:'Aave e Curve lançam stablecoins próprias, emitidas contra a garantia dos seus usuários.'},
   {when:'fev 2024',title:'USDe',text:'A Ethena lança um dólar sintético: compra cripto e vende o mesmo valor no perpétuo (contrato que aposta no preço, sem data de vencimento).'},
   {when:'set 2024',title:'Sky e USDS',text:'A MakerDAO vira Sky e lança o USDS, sucessor do DAI, com a poupança sUSDS.'},
   {when:'10 out 2025',title:'Queda de mercado',text:'Na maior onda de liquidações da história cripto, o USDe chega a US$ 0,65 na Binance.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'tres-tipos',camada:'entender',title:'Três jeitos de segurar o US$ 1',sources:['d6.llama'],blocks:[
   {t:'p',text:'Uma **stablecoin** é um token que tenta valer sempre US$ 1. O que muda de uma para outra é **o que está guardado por trás** para garantir esse dólar:'},
   {t:'base',text:'O que é uma stablecoin, como USDT e USDC guardam reservas e por que elas já perderam a paridade estão no Curso 1.',href:L+'#m7/content',rotulo:'Curso 1 · Módulo 7 · Stablecoins'},
   {t:'figure',svg:figTipos,caption:'Os três modelos: reserva em dólar, cripto como garantia e posição protegida.',alt:'Três caixas: reserva em dólar (USDT, USDC), cripto como garantia (USDS, DAI, GHO, crvUSD) e posição protegida (USDe).'},
   {t:'list',items:[
    ['Reserva em dólar (USDT, USDC).','Uma empresa guarda dólares e títulos do governo dos EUA. Simples e grande, mas depende da empresa e do banco, e ela pode congelar endereços.'],
    ['Cripto como garantia (USDS, DAI, GHO, crvUSD).','Alguém deposita, por exemplo, US$ 150 em ETH e emite no máximo US$ 100 em stablecoin. Se o ETH cair demais, a garantia é vendida para pagar a dívida.'],
    ['Posição protegida (USDe).','A Ethena compra ETH e vende o mesmo valor no perpétuo. Se o ETH sobe ou cai, um lado compensa o outro. Depende das corretoras onde fica a venda e do funding (pagamento periódico entre quem aposta na alta e quem aposta na queda; módulo 11).']]},
   {t:'example',text:'Paula guarda US$ 1.000 em stablecoin e quer saber o que a protege. Em USDC, depende da Circle e dos títulos guardados. Em DAI, depende dos ETH e outras garantias no contrato. Em USDe, depende de a Ethena manter a operação nas corretoras. Mesmo valor, três riscos diferentes.'},
   {t:'summary',text:'Toda stablecoin vale US$ 1 por um motivo; saber o motivo é saber o risco.'},
   {t:'terms',terms:['Paridade','Sobrecolateralização']}
  ]},
  {id:'estresse',camada:'entender',title:'Simule: o que cada uma sofre numa queda',sources:[],blocks:[
   {t:'p',text:'O melhor jeito de entender uma stablecoin é imaginar o **pior dia**. Escolha o tipo de choque e veja o que acontece com cada modelo:'},
   {t:'interactive',kind:'estresse-stable',caption:'Escolha um choque (queda do ETH, problema no banco, funding negativo, corrida numa corretora) e veja como cada modelo reage.',alt:'Simulador de estresse: quatro choques e o efeito em USDC, DAI/USDS e USDe.'},
   {t:'p',text:'**Nenhum modelo resiste a tudo.** Cada um tem o seu ponto fraco:'},
   {t:'list',tom:'ruim',items:[['USDC: o banco.','Sofre com problema no banco onde fica a reserva, como em março de 2023, quando foi a US$ 0,88.'],['DAI: a garantia.','Sofre numa queda brusca do preço da garantia em cripto.'],['USDe: o funding e as corretoras.','Sofre com funding negativo por muito tempo ou com problema numa corretora.']]},
   {t:'example',text:'Em março de 2023, a Circle tinha US$ 3,3 bilhões presos no Silicon Valley Bank, que quebrou. O USDC caiu para cerca de US$ 0,88 num fim de semana. O DAI, que tinha muito USDC como garantia, caiu junto. Quem achava que as duas eram independentes descobriu que não eram.'},
   {t:'summary',text:'Cada stablecoin tem um choque que a derruba; dividir entre modelos diferentes reduz o risco de um dia só.'},
   {t:'terms',terms:['Perda da paridade','Funding']}
  ]},
  {id:'quem-e-quem',camada:'entender',title:'USDS, DAI, USDe, GHO e crvUSD',sources:['d6.llama','d6.gho'],blocks:[
   {t:'p',text:'As stablecoins nascidas no DeFi são **menores que USDT e USDC**, mas é com elas que boa parte dos protocolos funciona. Cada uma tem um **dono** e um **jeito de emitir**:'},
   {t:'table',caption:'Stablecoins do DeFi, fim de 2026',headers:['Stablecoin','Quem emite','Como segura o US$ 1','Versão que rende'],rows:[['USDS (e DAI)','Sky, antiga MakerDAO','garantia em cripto e títulos do governo','sUSDS'],['USDe','Ethena','ETH comprado e vendido no perpétuo','sUSDe'],['GHO','Aave','emprestado contra garantia na Aave','sGHO'],['crvUSD','Curve','emprestado contra garantia, com venda gradual','não tem versão oficial']]},
   {t:'list',title:'O que observar em cada uma',items:[
    ['Tamanho.','Em 09/12/2026, o USDe tinha US$ 4,6 bilhões; o GHO passou de US$ 500 milhões em fevereiro de 2026. Menor significa menos liquidez para sair.'],
    ['Quem decide.','A governança de cada protocolo muda as regras, as garantias aceitas e o rendimento.'],
    ['De onde vem o rendimento.','Ver aula 08.']]},
   {t:'example',text:'Rafael vê na Aave que tomar GHO emprestado sai mais barato que tomar USDC. A diferença existe porque a própria Aave controla a taxa do GHO. Para ele, tanto faz qual dólar recebe, desde que consiga trocar por USDC com facilidade na hora de pagar.'},
   {t:'summary',text:'As stablecoins do DeFi são menores e governadas por protocolos; veja tamanho, quem decide e de onde vem o rendimento.'},
   {t:'terms',terms:['Governança','Stablecoin com rendimento']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'poupanca',camada:'fazer',title:'Poupança em dólar: sUSDS e sUSDe',sources:['d6.rendimento'],blocks:[
   {t:'p',text:'As versões **"s"** (de staked) recebem a stablecoin e devolvem um token que **vale cada vez mais**, como o wstETH do módulo 5. É a poupança em dólar do DeFi.'},
   {t:'data',text:'Em 10/11/2026, o sUSDS pagava cerca de 3,8% ao ano, com US$ 3,77 bilhões depositados; o sUSDe pagava cerca de 5,0%, com US$ 1,21 bilhão.',source:'d6.rendimento',date:'2026-12-08'},
   {t:'list',title:'Como entrar',items:[
    ['sUSDS.','No site da Sky ou da Spark, deposite USDS (ou troque USDC por USDS) e receba sUSDS. Sai na hora.'],
    ['sUSDe.','No site da Ethena, deposite USDe e receba sUSDe. A saída direta tem espera de 7 dias; para sair na hora, venda numa pool.']]},
   {t:'example',text:'Sara deixa US$ 5.000 em sUSDS a 3,8% ao ano. Em um ano, teria cerca de US$ 5.190, se a taxa ficasse igual (ela muda por decisão da Sky). Em reais, o resultado também depende do dólar: se o real se valorizar, parte do ganho some.'},
   {t:'summary',text:'sUSDS e sUSDe são poupanças em dólar que valorizam; a taxa muda e a saída do sUSDe pode demorar.'},
   {t:'terms',terms:['Stablecoin com rendimento','Período de espera']}
  ]},
  {id:'escolher',camada:'fazer',title:'Escolher a stablecoin certa para cada uso',sources:[],blocks:[
   {t:'p',text:'Não existe stablecoin melhor em tudo. **Escolha pelo uso**:'},
   {t:'list',items:[
    ['Para guardar e sair rápido.','USDC ou USDT nativos: mais liquidez em toda rede e em toda corretora.'],
    ['Para render sem operar.','sUSDS (risco da Sky) ou sUSDe (risco da Ethena e das corretoras). Rendimento maior quase sempre é risco maior.'],
    ['Para tomar emprestado.','A que tiver juros menores no protocolo, desde que dê para trocar por USDC na hora de pagar.'],
    ['Para pools.','Pares de stablecoins (USDC/USDT, USDS/USDC) têm pouco risco de preço; o risco que sobra é uma delas perder a paridade.']]},
   {t:'list',tom:'ruim',title:'Sinais de alerta',items:[
    ['Rendimento muito acima do sUSDS.','Alguém está pagando esse extra, quase sempre com risco escondido ou com token de incentivo.'],
    ['Stablecoin nova e pequena.','Pouca liquidez: numa crise, ninguém compra a US$ 1.'],
    ['Preço fora de US$ 0,99–1,01 por dias.','A paridade está sendo testada.']]},
   {t:'example',text:'Tiago divide US$ 10.000: US$ 4.000 em USDC para usar a qualquer hora, US$ 4.000 em sUSDS para render e US$ 2.000 em sUSDe, aceitando mais risco por mais rendimento. Se uma das três tiver um dia ruim, não perde tudo.'},
   {t:'summary',text:'Escolha pelo uso e divida entre modelos; rendimento acima do normal sempre tem alguém pagando.'},
   {t:'terms',terms:['Paridade','Stablecoin com rendimento']}
  ]},
  {id:'trocar',camada:'fazer',title:'Trocar entre stablecoins sem perder centavos',sources:[],blocks:[
   {t:'p',text:'Trocar uma stablecoin por outra deveria sair 1 por 1, mas há **três custos** escondidos:'},
   {t:'list',items:[
    ['Taxa da pool.','Pools de stablecoins cobram pouco, como 0,01% ou 0,05%.'],
    ['Impacto no preço.','Em pools rasas, uma troca grande sai pior. Use um agregador (módulo 3).'],
    ['Taxa da rede.','No Ethereum, pode custar mais do que a própria taxa da pool em trocas pequenas.']]},
   {t:'p',text:'**Algumas trocas são diretas, sem pool:** USDC → USDS pelo conversor da Sky, e USDe ↔ USDC pela Ethena (para quem tem cadastro). São 1 por 1, pagando só a rede.'},
   {t:'example',text:'Úrsula quer trocar 20.000 USDC por USDS. Num agregador, recebe 19.996 USDS (taxa e impacto de 0,02%). Pelo conversor da Sky, recebe exatamente 20.000 USDS, pagando só a taxa da rede. Os US$ 4 de diferença pagam o almoço.'},
   {t:'summary',text:'Use pools de stablecoins com taxa baixa, agregador para valores grandes e conversores oficiais quando existirem.'},
   {t:'terms',terms:['Impacto no preço','Paridade']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'usde-outubro',camada:'aprofundar',title:'Estudo de caso: o USDe a US$ 0,65',sources:['d6.bloomberg','d6.theblock','d6.cointelegraph'],blocks:[
   {t:'p',text:'Na noite de **10 de outubro de 2025**, o mercado cripto teve a maior onda de liquidações da sua história. O USDe chegou a **US$ 0,65 na Binance**, enquanto nas pools do DeFi ficou perto de US$ 1.'},
   {t:'figure',svg:figOutubro,caption:'O mesmo USDe com dois preços na mesma noite: perto de US$ 1 nas pools, US$ 0,65 numa corretora.',alt:'Barra verde: Curve e Uniswap perto de 1 dólar; barra vermelha: Binance a 0,65 dólar; resgate de 2 bilhões funcionando.'},
   {t:'list',title:'O que explica a diferença',items:[
    ['Livro de ofertas raso.','Na Binance, quem vendia USDe em pânico não encontrava compradores perto de US$ 1.'],
    ['Preço da própria corretora.','A Binance avaliava o USDe dado como garantia pelo preço do seu livro, e isso liquidou posições de quem usava USDe lá.'],
    ['Resgate funcionando.','Na Ethena, quem tinha cadastro trocava USDe por US$ 1 em garantia; cerca de US$ 2 bilhões foram resgatados em 24 horas.']]},
   {t:'data',text:'A Binance pagou US$ 283 milhões em compensações por USDe, BNSOL e WBETH. O USDe caiu de US$ 14,8 bilhões em 10/10 para US$ 12,6 bilhões em 12/10/2025.',source:'d6.theblock',date:'2026-12-08'},
   {t:'example',text:'Vítor tinha USDe como garantia na Binance e foi liquidado quando o preço do livro chegou a US$ 0,65. Seu amigo, com USDe numa pool da Curve, não sentiu nada. A stablecoin era a mesma; o lugar onde estava fez toda a diferença.'},
   {t:'summary',text:'Paridade depende do lugar: numa corretora rasa, uma stablecoin boa pode valer US$ 0,65 por minutos e liquidar quem a usa como garantia.'},
   {t:'terms',terms:['Perda da paridade','Livro de ofertas']}
  ]},
  {id:'de-onde-vem',camada:'aprofundar',title:'De onde vem o rendimento em dólar',sources:['d6.rendimento'],blocks:[
   {t:'p',text:'Se uma stablecoin paga juros, **alguém está pagando**. Há **três fontes** principais:'},
   {t:'list',items:[
    ['Títulos do governo dos EUA.','A Sky e outros emissores aplicam parte das reservas em títulos de curto prazo. É a fonte mais estável, e acompanha os juros americanos.'],
    ['Juros de quem toma emprestado.','Quem emite USDS, GHO ou crvUSD contra garantia paga juros; parte vai para quem poupa.'],
    ['Funding dos perpétuos.','A Ethena recebe o funding pago por quem aposta na alta com alavancagem. Em mercado animado, rende muito; em mercado triste, pode ficar perto de zero ou negativo.']]},
   {t:'p',text:'**É por isso que o sUSDe já pagou mais de 60% ao ano no lançamento e caiu para cerca de 4–5% em 2026:** o funding acompanha o apetite do mercado por alavancagem.'},
   {t:'example',text:'Wagner compara: sUSDS a 3,8% e sUSDe a 5,0%. A diferença de 1,2 ponto paga o risco de depender do funding e das corretoras. Se o mercado ficar meses em queda, o sUSDe pode render menos que o sUSDS, e a Ethena usa um fundo de reserva para cobrir os meses negativos.'},
   {t:'summary',text:'Rendimento em dólar vem de títulos, de juros de empréstimo ou de funding; quanto mais depende do mercado, mais oscila.'},
   {t:'terms',terms:['Funding','Fundo de reserva']}
  ]},
  {id:'concentracao',camada:'aprofundar',title:'Duas empresas, quase todo o dólar',sources:['d6.llama'],blocks:[
   {t:'p',text:'Apesar de todas as alternativas do DeFi, **USDT e USDC somam quase 87%** de todas as stablecoins. As nascidas no DeFi ainda são uma fatia pequena.'},
   {t:'figure',svg:figMercado,caption:'Stablecoins em circulação em 09/12/2026. USDT e USDC dominam; as do DeFi somam pouco.',alt:'Barras: USDT 171,7 bilhões, USDC 69,3, USDe 4,6 e outras 31,7.'},
   {t:'data',text:'Em 09/12/2026, havia cerca de US$ 277,3 bilhões em stablecoins: US$ 171,7 bilhões em USDT, US$ 69,3 bilhões em USDC e US$ 4,6 bilhões em USDe. O pico de 2026 foi de US$ 313,8 bilhões, em 17 de maio.',source:'d6.llama',date:'2026-12-09'},
   {t:'list',title:'O que isso significa',items:[
    ['Dependência.','Mesmo as stablecoins do DeFi guardam USDC como garantia. Um problema na Circle chega nelas.'],
    ['Liquidez.','Para sair rápido de uma posição grande, quase sempre se passa por USDT ou USDC.'],
    ['Encolhimento.','O mercado caiu cerca de 12% desde o pico de maio, junto com a queda dos preços.']]},
   {t:'example',text:'Ximena acha que, usando só DAI e USDS, está longe dos bancos. Mas parte da garantia da Sky é USDC e títulos do governo dos EUA guardados por empresas. O DeFi reduz a dependência de bancos, mas não a elimina.'},
   {t:'summary',text:'USDT e USDC são a base de quase tudo, inclusive das stablecoins do DeFi; o risco delas chega em todas.'},
   {t:'terms',terms:['Paridade','Governança']}
  ]}
 ],
 quiz:[
  ['O que garante o USDe?',['Dólares num banco','ETH comprado e vendido no perpétuo','Ouro','Títulos brasileiros'],1,'A Ethena compra cripto e vende o mesmo valor no perpétuo, e um lado compensa o outro.'],
  ['Por que o DAI caiu junto com o USDC em março de 2023?',['Porque usavam o mesmo nome','Porque o ETH caiu','Porque muito da garantia do DAI era USDC','Porque a Sky quebrou'],2,'Garantia em USDC fez o problema da Circle chegar no DAI.'],
  ['De onde vem a maior parte do rendimento do sUSDe?',['Do funding pago por quem aposta na alta com alavancagem','De títulos do governo','De doações','De taxas de rede'],0,'Por isso ele oscila com o apetite do mercado.'],
  ['Em 10/10/2025, o USDe chegou a US$ 0,65 na Binance. Nas pools do DeFi, ficou:',['A US$ 0,50','Perto de US$ 1','A zero','Sem preço'],1,'O problema foi o livro raso da corretora; nas pools e no resgate, ficou perto de US$ 1.'],
  ['Uma stablecoin nova paga 25% ao ano, quando o sUSDS paga 3,8%. O que pensar?',['É uma oportunidade sem risco','Que ela é melhor','Que alguém paga esse extra, quase sempre com risco escondido ou incentivo','Que o sUSDS está errado'],2,'Rendimento acima do normal sempre tem um pagador e um risco.'],
  ['Qual a fatia de USDT e USDC no mercado de stablecoins no fim de 2026?',['Cerca de 20%','Cerca de 50%','Cerca de 30%','Quase 87%'],3,'US$ 241 bilhões de US$ 277,3 bilhões.']
 ],
 sources:{
  'd6.llama':['DefiLlama · Stablecoins','https://defillama.com/stablecoins','Total de US$ 277,3 bi, USDT US$ 171,7 bi, USDC US$ 69,3 bi e USDe US$ 4,6 bi em 09/12/2026.'],
  'd6.rendimento':['Stablecoin Insider · Yield-bearing stablecoins 2026','https://stablecoininsider.org/yield-bearing-stablecoins-2026/','sUSDS a cerca de 3,8% e sUSDe a cerca de 5,0% em 10/11/2026, com dados da DefiLlama.'],
  'd6.gho':['The Defiant · Aave’s GHO supply hits $500M','https://thedefiant.io/news/defi/aave-gho-stablecoin-market-cap-breaks-usd500-million','GHO acima de US$ 500 milhões em fevereiro de 2026.'],
  'd6.bloomberg':['Bloomberg · Third-largest stablecoin briefly loses dollar peg','https://news.bloomberglaw.com/financial-accounting/third-largest-stablecoin-briefly-loses-dollar-peg-in-crypto-rout','USDe a US$ 0,65 na Binance em 10/10/2025.'],
  'd6.theblock':['The Block · Binance pays $283 million in compensation','https://theblock.co/post/374295/binance-pays-283-million-in-compensation-following-fridays-depegs-covering-user-losses','Compensação por USDe, BNSOL e WBETH.'],
  'd6.cointelegraph':['Cointelegraph · USDe depeg: oracle issues, says Ethena founder','https://cointelegraph.com/news/usde-depeg-oracle-issues-ethena-founder','Resgates funcionando e preço on-chain perto de US$ 1.']
 },
 glossary:[
  ['Paridade','Quando a stablecoin vale exatamente o que promete, como US$ 1.'],
  ['Sobrecolateralização','Deixar mais garantia do que o valor emprestado, como US$ 150 em ETH para US$ 100 em stablecoin.'],
  ['Perda da paridade','Quando a stablecoin passa a valer menos (ou mais) do que promete; em inglês, depeg.'],
  ['Funding','Pagamento periódico entre quem está comprado e vendido num perpétuo, para manter o preço perto do à vista.'],
  ['Governança','Quem decide as regras de um protocolo, em geral por votação dos donos do token.'],
  ['Stablecoin com rendimento','Versão de uma stablecoin que valoriza com juros, como sUSDS e sUSDe.'],
  ['Período de espera','Tempo entre pedir a saída e receber, como os 7 dias do sUSDe.'],
  ['Livro de ofertas','A lista de ordens de compra e venda de uma corretora; raso quando há poucas ordens perto do preço.'],
  ['Fundo de reserva','Dinheiro guardado por um protocolo para cobrir perdas ou meses de rendimento negativo.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d6={html(){return roteiro(1,'Quanto paga o dólar no DeFi hoje','../../../../mercado/index.html?aba=rendimentos','o Mercado · Rendimentos',
  ['Abra a aba Rendimentos e busque por sUSDS, sUSDe e sGHO.','Anote o rendimento de cada um e compare com 3,8% e 5,0% (10/11/2026).','Busque uma stablecoin com rendimento muito maior.','Descubra de onde vem esse extra: títulos, juros ou funding?'],
  'quanto a mais você exigiria para trocar sUSDS por sUSDe?')
 +roteiro(2,'A paridade na fonte','https://defillama.com/stablecoins','o painel de stablecoins da DefiLlama',
  ['Abra o painel de stablecoins da DefiLlama.','Ordene pelo preço e encontre as que estão fora de US$ 0,99–1,01.','Compare o total de hoje com US$ 277,3 bilhões (09/12/2026).','Veja a fatia do USDT e do USDC.'],
  'por que uma stablecoin pequena perde a paridade com mais facilidade?');}};
})();
