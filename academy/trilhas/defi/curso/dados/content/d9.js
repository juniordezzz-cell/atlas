/* Curso 3 · Módulo 9: Alavancagem e loops (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. Juros do WETH × rendimento do wstETH:
   fórum da Aave (ago/2026). Picos de utilização: Steakhouse (fev/2026).
   Kamino Multiply: documentação da Kamino. Concentração da dívida: CryptoSlate.
   Interativo "loop-rendimento" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* O ciclo do loop. */
const figCiclo='<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(230,10,180,50,C.violeta)+tx(320,32,'1. Deposita wstETH',13,C.texto,700)+tx(320,50,'como garantia',12,C.mudo)
 +ret(450,90,180,50,C.ambar)+tx(540,112,'2. Toma ETH',13,C.texto,700)+tx(540,130,'emprestado',12,C.mudo)
 +ret(230,170,180,50,C.ciano)+tx(320,192,'3. Troca ETH',13,C.texto,700)+tx(320,210,'por wstETH',12,C.mudo)
 +ret(10,90,180,50,C.verde)+tx(100,112,'4. Deposita de novo',13,C.texto,700)+tx(100,130,'e repete',12,C.mudo)
 +'<path d="M410 40 Q520 45 535 86" fill="none" stroke="'+C.mudo+'" stroke-width="2" marker-end="url(#a9)"/>'
 +'<path d="M535 144 Q520 190 414 195" fill="none" stroke="'+C.mudo+'" stroke-width="2" marker-end="url(#a9)"/>'
 +'<path d="M226 195 Q110 190 102 144" fill="none" stroke="'+C.mudo+'" stroke-width="2" marker-end="url(#a9)"/>'
 +'<path d="M102 86 Q110 45 226 38" fill="none" stroke="'+C.mudo+'" stroke-width="2" marker-end="url(#a9)"/>'
 +'<defs><marker id="a9" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="'+C.mudo+'"/></marker></defs>'
 +tx(320,118,'Cada volta aumenta',13,C.texto,700)+tx(320,138,'a garantia e a dívida',13,C.texto,700)+'</svg>';

/* Spread positivo ou negativo. */
const barra=(y,rot,v,cor)=>tx(170,y+18,rot,13,C.texto,600,'end')+'<rect x="180" y="'+(y+3)+'" width="'+Math.round(Math.abs(v)*60)+'" height="22" rx="5" fill="'+cor+'" opacity="0.8"/>'+tx(188+Math.round(Math.abs(v)*60),y+19,(v>0?'+':'−')+String(Math.abs(v).toFixed(1)).replace('.',',')+'% ao ano',13,C.mudo,0,'start');
const figSpread='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +tx(320,20,'Loop de 5× em wstETH, rendendo 2,2% no staking',14,C.texto,700)
 +barra(36,'Sem loop',2.2,C.mudo)
 +barra(72,'Juro do ETH a 1,8%',3.8,C.verde)
 +barra(108,'Juro do ETH a 2,35%',1.6,C.ambar)
 +barra(144,'Juro do ETH a 4%',-5.0,C.verm)
 +tx(320,200,'Rendimento líquido = 5 × 2,2% − 4 × juro do ETH. Com juro acima do staking, cada volta piora.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d9',
 title:'Alavancagem e loops',
 icon:'trending-up',
 summary:'Kamino Multiply, eMode e loops: quanto rende de verdade, onde fica a liquidação e por que o juro do empréstimo decide tudo.',
 minutes:60,
 goals:[
  'Calcular o rendimento líquido de um loop',
  'Saber onde fica a liquidação num loop de ativos que andam juntos',
  'Montar e desmontar um loop com eMode ou Multiply',
  'Reconhecer quando o loop passa a perder dinheiro'
 ],
 history:{
  intro:'Se um token rende 2% e o empréstimo custa 1%, repetir a operação várias vezes multiplica o ganho. É o loop. O problema é que o empréstimo muda de preço, e a multiplicação vale também para a perda.',
  timeline:[
   {when:'2022',title:'eMode da Aave',text:'A Aave V3 permite tomar até cerca de 93% entre ativos que andam juntos, abrindo espaço para loops altos.'},
   {when:'2023',title:'Multiply',text:'A Kamino lança na Solana o loop com um clique, para tokens de staking como JitoSOL.'},
   {when:'fev 2026',title:'Picos de utilização',text:'Duas vezes, a utilização do ETH na Aave passa de 99%, e o loop de wstETH paga mais do que ganha.'},
   {when:'mar 2026',title:'Teto do wstETH',text:'Um erro no limitador de preço liquida cerca de US$ 27 milhões em loops (módulo 7).'},
   {when:'ago 2026',title:'Spread negativo',text:'Na Aave, o juro do ETH passa do rendimento do wstETH perto do ponto ótimo: o loop simples deixa de compensar.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'o-que-e',camada:'entender',title:'O que é um loop',sources:[],blocks:[
   {t:'p',text:'Um **loop** é repetir a mesma operação para **multiplicar a exposição**: deposita um token como garantia, toma emprestado, compra mais do mesmo token e deposita de novo.'},
   {t:'base',text:'O que é alavancagem, por que ela multiplica ganhos e perdas, e como medir risco estão no Curso 1.',href:L+'#m9/content',rotulo:'Curso 1 · Módulo 9 · Investimentos e risco'},
   {t:'figure',svg:figCiclo,caption:'O ciclo do loop: depositar, tomar, trocar e depositar de novo. Cada volta aumenta garantia e dívida.',alt:'Ciclo em quatro passos: deposita wstETH, toma ETH, troca por wstETH, deposita de novo.'},
   {t:'list',title:'Os dois tipos de loop',items:[
    ['Loop de ativos que andam juntos.','wstETH contra ETH, JitoSOL contra SOL. O preço quase não muda entre os dois; o ganho vem da diferença entre o staking e o juro.'],
    ['Loop direcional.','ETH contra USDC. Você aposta na alta do ETH com alavancagem. Se o ETH cair, a liquidação chega rápido.']]},
   {t:'example',text:'Ana tem 10 wstETH. Deposita, toma o equivalente a 8 ETH, troca por wstETH e deposita de novo, repetindo até ter cerca de 50 wstETH de garantia e o equivalente a 40 de dívida. Agora o staking rende sobre 50, e ela paga juro sobre 40.'},
   {t:'summary',text:'Loop multiplica a exposição repetindo depositar, tomar e comprar; o ganho é a diferença entre o que rende e o que custa.'},
   {t:'terms',terms:['Alavancagem','Loop']}
  ]},
  {id:'conta',camada:'entender',title:'Simule: quanto um loop rende de verdade',sources:['d9.aave'],blocks:[
   {t:'p',text:'O rendimento líquido de um loop é uma conta simples: **alavancagem × rendimento − (alavancagem − 1) × juro do empréstimo**.'},
   {t:'interactive',kind:'loop-rendimento',caption:'Escolha a alavancagem e o juro do ETH. Veja o rendimento líquido e quanto o wstETH precisa cair contra o ETH para liquidar.',alt:'Simulador de loop: alavancagem de 1 a 8 vezes, juro do ETH de 1,8% a 4%; rendimento líquido e distância até a liquidação.'},
   {t:'p',text:'**O detalhe que muda tudo:** se o juro do empréstimo for maior que o rendimento do staking, cada volta do loop **diminui** o ganho, e com alavancagem alta ele fica negativo.'},
   {t:'example',text:'Bruno faz um loop de 5× com o staking a 2,2%. Com o juro do ETH a 1,8%, ganha 5 × 2,2 − 4 × 1,8 = 3,8% ao ano, quase o dobro de não fazer nada. Com o juro a 2,35%, ganha só 1,6%, menos do que sem loop. Com o juro a 4%, perde 5% ao ano.'},
   {t:'summary',text:'Loop rende alavancagem × staking menos o juro sobre a dívida; juro acima do staking transforma ganho em perda.'},
   {t:'terms',terms:['Spread','Alavancagem']}
  ]},
  {id:'spread',camada:'entender',title:'Spread: a diferença que paga o loop',sources:['d9.aave','d9.steakhouse'],blocks:[
   {t:'p',text:'O **spread** é o rendimento menos o juro. Ele é **pequeno** e **muda todo dia**:'},
   {t:'figure',svg:figSpread,caption:'O mesmo loop de 5× com três juros diferentes. Juro acima do staking faz cada volta piorar.',alt:'Barras: sem loop 2,2%; juro 1,8% dá 3,8%; juro 2,35% dá 1,6%; juro 4% dá menos 5%.'},
   {t:'data',text:'Em agosto de 2026, a Aave registrou que o juro do WETH perto do ponto ótimo (2,35%) já passava do rendimento realizado do wstETH (cerca de 2,19%): o loop simples tinha spread negativo.',source:'d9.aave',date:'2026-12-08'},
   {t:'list',title:'Por que o spread muda',items:[
    ['O juro segue a utilização.','Se muita gente toma ETH, o juro sobe (módulo 8).'],
    ['O staking também varia.','Caiu à metade desde 2021 (módulo 5).'],
    ['Picos acontecem.','Em fevereiro de 2026, a utilização do ETH passou de 99% duas vezes, e o spread ficou muito negativo.']]},
   {t:'example',text:'Carla montou um loop quando o spread era de +0,4 ponto. Três meses depois, sem mexer em nada, o juro subiu e o spread virou −0,2. O loop dela continuou funcionando, mas passou a render menos do que segurar wstETH parado.'},
   {t:'summary',text:'O spread é pequeno e muda sozinho; confira toda semana se o loop ainda paga.'},
   {t:'terms',terms:['Spread','Utilização']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'emode',camada:'fazer',title:'Loop na Aave com eMode',sources:[],blocks:[
   {t:'p',text:'O **eMode** da Aave libera um limite muito maior entre ativos que andam juntos: em vez de cerca de 80%, até cerca de **93% de LTV** entre wstETH e ETH.'},
   {t:'list',title:'Como montar, passo a passo',items:[
    ['Ative o eMode da categoria ETH.','Na página da conta, escolha a categoria; só ativos dela podem ser usados.'],
    ['Deposite wstETH.','É a garantia que rende.'],
    ['Tome ETH e troque por wstETH.','Num agregador (módulo 3); deposite de novo.'],
    ['Pare antes do máximo.','Com 93% de LTV, a alavancagem máxima é cerca de 14×, mas a folga some. Fique bem abaixo.']]},
   {t:'p',text:'**Atalho:** a própria Aave e outras interfaces oferecem montar o loop numa transação só, usando um empréstimo relâmpago (flash loan). Sai mais barato que dar as voltas à mão.'},
   {t:'example',text:'Daniel ativa o eMode, deposita 10 wstETH e usa a função de loop até 4×. Fica com cerca de 40 wstETH de garantia e o equivalente a 30 de dívida. Para ser liquidado, o wstETH teria de cair cerca de 21% contra o ETH, algo que só acontece com erro de oráculo ou desastre na Lido.'},
   {t:'summary',text:'eMode permite loops altos entre ativos correlacionados; use o atalho de uma transação e fique bem abaixo do máximo.'},
   {t:'terms',terms:['eMode','Empréstimo relâmpago']}
  ]},
  {id:'multiply',camada:'fazer',title:'Kamino Multiply na Solana',sources:['d9.kamino'],blocks:[
   {t:'p',text:'Na Solana, a Kamino faz o loop **com um clique**: o **Multiply**. Você escolhe o par (como JitoSOL/SOL) e a alavancagem, e a Kamino monta tudo numa transação.'},
   {t:'list',items:[
    ['Mesma conta.','O rendimento é alavancagem × staking do JitoSOL menos (alavancagem − 1) × juro do SOL.'],
    ['Mesmo risco de spread.','Se o juro do SOL passar do staking do JitoSOL, o Multiply rende menos que segurar JitoSOL.'],
    ['Histórico.','Segundo a Kamino, até março de 2026 não houve liquidação em Multiply de tokens de staking de SOL; as liquidações vieram de outros pares.']]},
   {t:'example',text:'Elisa abre um Multiply JitoSOL/SOL de 3×. Com o staking a 5% e o juro do SOL a 4%, ganha 3 × 5 − 2 × 4 = 7% ao ano. Uma fonte de 2026 citava o juro do SOL perto de 6,16% na Kamino: nesse cenário, o mesmo loop renderia 3 × 5 − 2 × 6,16 = 2,7%, menos que os 5% do JitoSOL sozinho.'},
   {t:'summary',text:'Multiply é o loop com um clique; a conta e o risco de spread são os mesmos da Aave.'},
   {t:'terms',terms:['Loop','Spread']}
  ]},
  {id:'sair',camada:'fazer',title:'Desmontar um loop',sources:[],blocks:[
   {t:'p',text:'Sair de um loop é **o caminho inverso**, e tem custos que pouca gente calcula antes de entrar:'},
   {t:'list',items:[
    ['Saída de uma vez.','A interface usa um empréstimo relâmpago para pagar a dívida, saca a garantia e devolve o resto. Uma transação só.'],
    ['Custo da troca.','Você vende wstETH por ETH para pagar a dívida. Se o wstETH estiver com desconto, você perde nessa troca.'],
    ['Custo da rede.','No Ethereum, montar e desmontar pode custar mais do que meses de spread num loop pequeno.']]},
   {t:'example',text:'Fábio tem um loop de 5× com 50 wstETH de garantia. Para sair, precisa vender o equivalente a 40 ETH em wstETH. Com 0,3% de desconto, perde cerca de 0,12 ETH só na troca, uns três meses de ganho do loop. Num dia de pânico, com 3% de desconto, perderia mais que um ano de ganho.'},
   {t:'summary',text:'Desmontar custa troca, desconto e rede; um loop pequeno pode não pagar nem a própria saída.'},
   {t:'terms',terms:['Empréstimo relâmpago','Desconto']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'liquidacao-correlata',camada:'aprofundar',title:'Onde fica a liquidação num loop correlacionado',sources:['d9.cointelegraph'],blocks:[
   {t:'p',text:'Num loop wstETH/ETH, a queda do ETH **não te liquida**: garantia e dívida caem juntas. O que liquida é o **wstETH cair contra o ETH**, por três motivos:'},
   {t:'list',items:[
    ['Desconto no mercado.','Muita gente vendendo wstETH ao mesmo tempo, como numa crise da Lido.'],
    ['Erro de oráculo.','Como em 10/03/2026, quando um teto de preço avaliou o wstETH 2,85% abaixo e liquidou cerca de US$ 27 milhões (módulo 7).'],
    ['Juro acumulado.','Se o juro passa do staking por meses, a dívida cresce mais que a garantia e o fator de saúde cai devagar.']]},
   {t:'table',caption:'Queda do wstETH contra o ETH até a liquidação, com limite de liquidação de 95%',headers:['Alavancagem','Dívida ÷ garantia','Queda até liquidar'],rows:[['3×','67%','cerca de 30%'],['5×','80%','cerca de 16%'],['8×','88%','cerca de 8%'],['10×','90%','cerca de 5%'],['14×','93%','cerca de 2%']]},
   {t:'example',text:'Gabriela fez 10× porque "wstETH e ETH andam juntos". Em março de 2026, o teto de preço errou 2,85% e ela ficou a menos de 3 pontos da liquidação. Quem estava em 14× foi liquidado. Em 5×, a mesma notícia passou sem susto.'},
   {t:'summary',text:'Em loop correlacionado, o risco é o desconto, o oráculo e o juro; alavancagem alta deixa poucos por cento de folga.'},
   {t:'terms',terms:['Desconto','Alavancagem']}
  ]},
  {id:'utilizacao',camada:'aprofundar',title:'Quando todos fazem o mesmo loop',sources:['d9.steakhouse','d9.cryptoslate'],blocks:[
   {t:'p',text:'O loop de wstETH é tão popular que **move o próprio mercado**. Quando muita gente toma ETH para fazer loop, a utilização sobe, o juro sobe, e o loop de todo mundo piora.'},
   {t:'list',title:'O efeito em cadeia',items:[
    ['Utilização no limite.','Em fevereiro de 2026, a utilização do ETH na Aave chegou a 99,85%. O juro disparou e o spread do loop ficou muito negativo.'],
    ['Saída em massa.','Para fugir do juro, muitos desmontam ao mesmo tempo, vendendo wstETH e aumentando o desconto.'],
    ['Concentração.','Segundo análise da CryptoSlate, metade da dívida da Aave estava em só 9% das posições, quase todas nesse loop.']]},
   {t:'p',text:'**A Aave mexeu nos juros para proteger os loops**, reduzindo o juro máximo do WETH em uso total. Mas isso é uma decisão de governança, que pode mudar.'},
   {t:'example',text:'Henrique deixava o loop correr sem olhar. Num pico de utilização, o juro do ETH foi a mais de 10% ao ano por alguns dias. Em 5×, isso significou pagar cerca de 40% ao ano sobre o próprio dinheiro enquanto o pico durou. Ele só viu depois, no saldo.'},
   {t:'summary',text:'Quando todos fazem o mesmo loop, o juro sobe para todos; acompanhe a utilização e tenha um ponto de saída.'},
   {t:'terms',terms:['Utilização','Spread']}
  ]},
  {id:'direcional',camada:'aprofundar',title:'Loop direcional: aposta com alavancagem',sources:[],blocks:[
   {t:'p',text:'Depositar ETH, tomar USDC e comprar mais ETH é um **loop direcional**. Aqui, a **queda do ETH liquida**, e rápido:'},
   {t:'list',items:[
    ['2× (dívida de metade da garantia).','Liquida com queda de cerca de 40%, com limite de 83%.'],
    ['3×.','Liquida com queda de cerca de 20%.'],
    ['4×.','Liquida com queda de cerca de 10%.']]},
   {t:'list',tom:'ruim',title:'Erros comuns',items:[
    ['Achar que é staking.','Não é: o ganho vem da alta do preço, não da diferença de juro.'],
    ['Esquecer o juro do USDC.','A dívida em dólar cresce todo dia, mesmo com o ETH parado.'],
    ['Não ter garantia extra.','Num dia de queda de 20%, quem não tem como adicionar garantia perde a posição.']]},
   {t:'example',text:'Igor tem US$ 10.000 em ETH e faz um loop até 3×: US$ 30.000 em ETH e US$ 20.000 de dívida. Se o ETH sobe 20%, ele ganha US$ 6.000 (60% sobre o que era dele). Se cai 20%, é liquidado e perde a maior parte do que era dele. É uma aposta, não uma renda.'},
   {t:'summary',text:'Loop direcional é aposta alavancada na alta; a queda liquida rápido e o juro corre todo dia.'},
   {t:'terms',terms:['Alavancagem','Fator de saúde']}
  ]}
 ],
 quiz:[
  ['Loop de 5× com staking a 2,2% e juro do ETH a 1,8%. Qual o rendimento líquido?',['2,2%','3,8%','11%','0,4%'],1,'5 × 2,2 − 4 × 1,8 = 3,8%.'],
  ['O que acontece se o juro do empréstimo passar do rendimento do staking?',['Nada muda','O loop é fechado','Cada volta do loop diminui o ganho, até ficar negativo','O protocolo paga a diferença'],2,'Spread negativo multiplicado pela alavancagem.'],
  ['Num loop wstETH/ETH, o que te liquida?',['O ETH cair contra o dólar','O wstETH cair contra o ETH, por desconto, oráculo ou juro acumulado','O BTC subir','A rede ficar lenta'],1,'Garantia e dívida andam juntas em dólar; o risco é a relação entre elas.'],
  ['Com limite de 95%, até que queda do wstETH contra o ETH um loop de 10× aguenta?',['Cerca de 50%','Cerca de 20%','Cerca de 5%','Nenhuma'],2,'Dívida de 90% da garantia: 1 − 0,90 ÷ 0,95 ≈ 5%.'],
  ['Por que um loop pequeno no Ethereum pode não compensar?',['Porque a rede e a troca para sair podem custar mais que meses de spread','Porque é proibido','Porque não rende nada','Porque o eMode é pago'],0,'Montar e desmontar têm custos fixos.'],
  ['Num loop direcional de 3× em ETH, o que acontece com uma queda de 20%?',['Ganha 60%','Nada','Perde 20%','Chega perto da liquidação e perde a maior parte do que era seu'],3,'Com dívida de dois terços, cerca de 20% de queda liquida.']
 ],
 sources:{
  'd9.aave':['Aave Governance · Risk Stewards, August 2026: WETH interest rate adjustment','https://governance.aave.com/t/risk-stewards-august-2026-weth-interest-rate-adjustment/25535','Juro do WETH a 2,35% perto do ponto ótimo, acima dos cerca de 2,19% do wstETH.'],
  'd9.steakhouse':['Steakhouse Financial · DeFi Markets Update, 25/02/2026','https://kitchen.steakhouse.financial/p/defi-markets-update-2026-02-25','Picos de utilização do ETH na Aave, até 99,85%, com spread do loop muito negativo.'],
  'd9.kamino':['Kamino · Multiply strategies','https://kamino.com/docs/products/multiply/strategies','Como o Multiply funciona e o histórico de liquidações.'],
  'd9.cointelegraph':['Cointelegraph · How a 2.85% price error triggered $27M in liquidations on Aave','https://cointelegraph.com/news/how-a-2-85-price-error-triggered-27m-in-liquidations-on-aave','Loops de wstETH liquidados em 10/03/2026.'],
  'd9.cryptoslate':['CryptoSlate · Half of Aave’s debt sits in just 9% of positions','https://cryptoslate.com/?p=555822','Concentração da dívida da Aave no loop de ETH.']
 },
 glossary:[
  ['Alavancagem','Quantas vezes a sua exposição é maior que o seu dinheiro, como 5×.'],
  ['Spread','A diferença entre o que a posição rende e o que custa o empréstimo.'],
  ['Empréstimo relâmpago','Empréstimo tomado e pago na mesma transação, usado para montar ou desmontar loops; em inglês, flash loan.'],
  ['Loop direcional','Loop que aposta na alta de um ativo, como ETH contra USDC.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d9={html(){return roteiro(1,'O loop de hoje paga?','https://app.aave.com/','a Aave',
  ['Na Aave (Ethereum Core), anote o juro de tomar WETH.','Anote o rendimento do wstETH (na Lido ou no Mercado · Rendimentos).','Calcule o spread: rendimento menos juro.','Calcule o rendimento líquido de 3× e de 5× com a fórmula da aula 02.'],
  'o spread de hoje é positivo? Se não, por que tanta gente ainda mantém o loop?')
 +roteiro(2,'O Multiply na Kamino','https://kamino.com/','a Kamino',
  ['Abra o Multiply JitoSOL/SOL.','Anote o rendimento do JitoSOL e o juro do SOL.','Veja o rendimento líquido em 2×, 3× e 5×.','Confira a queda até a liquidação mostrada pela Kamino.'],
  'em que alavancagem o ganho extra deixa de compensar a folga perdida?');}};
})();
