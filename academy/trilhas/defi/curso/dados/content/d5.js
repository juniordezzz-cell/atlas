/* Curso 3 · Módulo 5: Staking e restaking (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. Rendimento do stETH: Bitquery (jan–set
   2026). Taxa wstETH/stETH: Chainlink (23/10/2026). Jito: relatório do 2º
   trimestre de 2026 (Blockworks). Caso Kelp/rsETH: CoinDesk e OpenZeppelin
   (abril de 2026). Interativo "lst-valoriza" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Dois jeitos de entregar o rendimento: o saldo cresce ou o preço cresce. */
const figModelos='<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(10,10,300,160,C.ciano)+tx(160,38,'stETH: o saldo cresce',15,C.texto,700)
 +[['hoje','10,00 stETH'],['1 ano','10,24 stETH'],['5 anos','11,26 stETH']].map(([a,b],i)=>tx(40,72+i*28,a,13,C.mudo,0,'start')+tx(280,72+i*28,b,13,C.texto,600,'end')).join('')
 +tx(160,158,'1 stETH vale sempre cerca de 1 ETH',12,C.ciano,700)
 +ret(330,10,300,160,C.violeta)+tx(480,38,'wstETH: o preço cresce',15,C.texto,700)
 +[['hoje','8,02 wstETH × 1,247'],['1 ano','8,02 wstETH × 1,277'],['5 anos','8,02 wstETH × 1,404']].map(([a,b],i)=>tx(360,72+i*28,a,13,C.mudo,0,'start')+tx(600,72+i*28,b,13,C.texto,600,'end')).join('')
 +tx(480,158,'a quantidade não muda; cada um vale mais ETH',12,C.violeta,700)
 +tx(320,196,'Os dois valem o mesmo ETH no fim. Exemplo com 10 ETH a 2,4% ao ano e taxa wstETH/stETH de 1,247.',12,C.mudo)
 +tx(320,214,'Fontes: Bitquery (rendimento de 2026) e Chainlink (taxa de 23/10/2026).',12,C.mudo)+'</svg>';

/* Restaking: o mesmo ETH em três camadas. */
const camada=(y,cor,t1,t2)=>ret(80,y,480,44,cor,8)+tx(320,y+20,t1,14,C.texto,700)+tx(320,y+37,t2,12,C.mudo);
const figRestaking='<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +camada(8,C.verm,'rsETH, ezETH, weETH (token de restaking líquido)','pode ir para uma pool ou virar garantia na Aave')
 +camada(60,C.violeta,'EigenLayer (restaking)','o mesmo ETH garante outros serviços e pode ser punido de novo')
 +camada(112,C.ciano,'stETH (staking líquido)','o ETH valida o Ethereum e rende cerca de 2,4% ao ano')
 +camada(164,C.ambar,'ETH','a base de tudo')
 +tx(320,224,'Cada camada soma um rendimento e um risco. Se a de cima quebra, quem usou o token dela sente primeiro.',12,C.mudo)+'</svg>';

/* O caso Kelp/rsETH em quatro passos (abril de 2026). */
const passo=(x,cor,data,t1,t2)=>ret(x,24,146,112,cor)+tx(x+73,50,data,13,cor,700)+tx(x+73,78,t1,12,C.texto)+tx(x+73,98,t2,12,C.texto);
const figKelp='<svg viewBox="0 0 640 196" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +passo(8,C.verm,'18 abr 2026','116.500 rsETH tirados','da ponte da Kelp')
 +passo(166,C.verm,'mesmo dia','89.567 rsETH viram','garantia na Aave')
 +passo(324,C.ambar,'logo depois','cerca de US$ 190 mi','emprestados em ETH')
 +passo(482,C.ambar,'horas depois','Aave congela o rsETH','e fica com dívida ruim')
 +tx(320,166,'Nenhum contrato da Aave falhou: ela aceitou como garantia um token que perdeu o lastro.',12,C.mudo)
 +tx(320,186,'Fontes: CoinDesk (19 e 20/04/2026) e OpenZeppelin.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d5',
 title:'Staking e restaking',
 icon:'layers',
 summary:'stETH, wstETH, JitoSOL e mSOL, por que o token de staking vale cada vez mais, e os riscos do restaking com o caso rsETH.',
 minutes:55,
 goals:[
  'Explicar de onde vem o rendimento do staking e quanto ele paga',
  'Separar o token que aumenta o saldo (stETH) do que aumenta o preço (wstETH)',
  'Entrar, sair e usar um token de staking como garantia',
  'Reconhecer o risco extra do restaking pelo caso rsETH de 2026'
 ],
 history:{
  intro:'Desde que o Ethereum passou a ser protegido por quem trava ETH, travar virou rendimento. Os tokens de staking líquido deixaram esse ETH travado circular, e o restaking tentou fazer o mesmo ETH trabalhar duas vezes.',
  timeline:[
   {when:'dez 2020',title:'Lido',text:'Começa o staking líquido no Ethereum: você trava ETH e recebe stETH, que pode usar no DeFi.'},
   {when:'set 2022',title:'The Merge',text:'O Ethereum passa a ser validado só por quem faz staking. O rendimento passa a vir das taxas e das novas emissões.'},
   {when:'abr 2023',title:'Saques liberados',text:'A atualização Shapella permite sacar o ETH travado. Antes, quem entrava não tinha como sair direto.'},
   {when:'2024',title:'Febre do restaking',text:'A EigenLayer atrai bilhões com a promessa de rendimento extra para o mesmo ETH.'},
   {when:'18 abr 2026',title:'Caso rsETH',text:'A ponte da Kelp perde 116.500 rsETH, e a Aave fica com dívida ruim por aceitar o token como garantia.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'o-que-e',camada:'entender',title:'Staking: o rendimento de proteger a rede',sources:['d5.bitquery'],blocks:[
   {t:'p',text:'No Ethereum e na Solana, quem valida os blocos precisa **travar moeda como garantia**: é o **staking**. Se o validador trapacear, perde parte do que travou; se trabalhar direito, ganha **recompensas** em moeda nova e em taxas.'},
   {t:'base',text:'O que um validador faz e por que ele trava moeda como garantia está no Curso 1, e o módulo 1 deste curso compara quantos validadores cada rede tem.',href:L+'#m2/content',rotulo:'Curso 1 · Módulo 2 · Blockchain'},
   {t:'list',title:'Três jeitos de fazer staking',items:[
    ['Validador próprio.','No Ethereum, exige 32 ETH e um computador ligado o tempo todo. Máximo controle, máximo trabalho.'],
    ['Staking em corretora.','A corretora faz por você e fica com uma parte. Prático, mas o ETH fica com ela (módulo 3).'],
    ['Staking líquido.','Você deposita num protocolo (Lido, Jito) e recebe um token que representa o ETH ou SOL travado, rendendo, e que você pode usar no DeFi.']]},
   {t:'data',text:'O stETH rendeu cerca de 2,38% ao ano de janeiro a setembro de 2026, já descontada a taxa da Lido.',source:'d5.bitquery',date:'2026-12-08'},
   {t:'example',text:'Helena tem 10 ETH parados. Em staking líquido a cerca de 2,4% ao ano, em um ano ela teria uns 10,24 ETH, se o rendimento ficar nos 2,4%, sem fazer nada além do depósito. Os 0,24 ETH vêm do trabalho de validar a rede, não de alguém tomando emprestado.'},
   {t:'summary',text:'Staking paga para proteger a rede; o staking líquido entrega um token que rende e continua livre para usar.'},
   {t:'terms',terms:['Staking','Staking líquido']}
  ]},
  {id:'dois-modelos',camada:'entender',title:'stETH e wstETH: saldo que cresce ou preço que cresce',sources:['d5.bitquery','d5.chainlink'],blocks:[
   {t:'p',text:'O rendimento chega por **dois caminhos diferentes**, e confundir os dois é um erro comum:'},
   {t:'list',items:[
    ['Saldo que cresce (stETH).','Todo dia a quantidade de stETH na sua carteira aumenta um pouco. Cada stETH vale cerca de 1 ETH.'],
    ['Preço que cresce (wstETH, JitoSOL, mSOL).','A quantidade fica parada, mas cada token passa a valer mais ETH ou SOL. Em 23/10/2026, 1 wstETH valia 1,247 stETH.']]},
   {t:'figure',svg:figModelos,caption:'Os mesmos 10 ETH nos dois modelos. No fim, valem o mesmo; muda só o que aparece na carteira.',alt:'Dois quadros: no stETH o saldo vai de 10 para 11,26 em cinco anos; no wstETH a quantidade fica em 8,02 e o preço vai de 1,247 para 1,404.'},
   {t:'p',text:'**Por que existe o wstETH?** Muitos protocolos não lidam bem com saldo que muda sozinho. Por isso a Aave e as pools preferem o wstETH, e as L2 também usam a versão que valoriza.'},
   {t:'example',text:'Igor vê 8,02 wstETH na carteira e acha que perdeu ETH, porque depositou 10. Não perdeu: 8,02 × 1,247 = 10 stETH. Um ano depois, ainda terá 8,02 wstETH, mas valendo cerca de 10,24 ETH.'},
   {t:'summary',text:'stETH aumenta a quantidade; wstETH, JitoSOL e mSOL aumentam o preço. O valor final é o mesmo.'},
   {t:'terms',terms:['Rebase','Taxa de troca']}
  ]},
  {id:'valoriza',camada:'entender',title:'Simule: o token de staking ao longo dos anos',sources:['d5.chainlink','d5.jito'],blocks:[
   {t:'p',text:'O token que valoriza fica **cada vez mais caro em ETH**, sem nunca cair contra ele, enquanto o staking funcionar. É por isso que 1 JitoSOL já valia cerca de 1,31 SOL no fim de 2026.'},
   {t:'interactive',kind:'lst-valoriza',caption:'Escolha quantos anos e o rendimento, e veja quanto 10 ETH viram em stETH e em wstETH. Os dois chegam ao mesmo valor.',alt:'Simulador do token de staking: anos e rendimento escolhidos mudam o saldo de stETH, a taxa do wstETH e o valor final em ETH.'},
   {t:'p',text:'**Cuidado com a comparação em dólar.** O token de staking sobe em ETH, mas o ETH pode cair em dólar. Quem fez staking a 2,4% ao ano num ano em que o ETH caiu 50% perdeu dinheiro em dólar; só ganhou mais ETH.'},
   {t:'example',text:'Com 5% ao ano, um número redondo um pouco abaixo dos cerca de 5,7% do JitoSOL no 2º trimestre de 2026, 100 SOL viram cerca de 127,6 SOL em cinco anos. Se o SOL estiver a US$ 61,65, como em dezembro de 2026, isso daria uns US$ 7.870. Mas se o SOL cair à metade, os mesmos 127,6 SOL valeriam uns US$ 3.930.'},
   {t:'summary',text:'O token de staking ganha em ETH ou SOL, não em dólar; o preço da moeda continua mandando no resultado em reais.'},
   {t:'terms',terms:['Taxa de troca','Juros compostos']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'entrar',camada:'fazer',title:'Fazer staking líquido na prática',sources:['d5.jito'],blocks:[
   {t:'p',text:'Há **dois caminhos** para conseguir um token de staking:'},
   {t:'list',items:[
    ['Depositar no protocolo.','No site da Lido você manda ETH e recebe stETH; no da Jito, manda SOL e recebe JitoSOL. Você paga a taxa do protocolo sobre as recompensas: 10% na Lido e 4% na Jito.'],
    ['Comprar numa DEX.','Troque ETH por wstETH ou SOL por JitoSOL num agregador (módulo 3). Às vezes sai um pouco mais barato que depositar, quando o token está com desconto.']]},
   {t:'list',title:'Antes de entrar',items:[
    ['Confira o endereço do token.','Como no módulo 4: nome não prova nada.'],
    ['Escolha entre saldo que cresce e preço que cresce.','Para usar no DeFi, prefira o que valoriza (wstETH, JitoSOL).'],
    ['Pense em como vai sair.','Ver aula 05.']]},
   {t:'example',text:'Júlia tem 50 SOL. Ela abre o Jupiter, troca 50 SOL por JitoSOL e recebe uns 38,1 JitoSOL (com 1 JitoSOL a cerca de 1,313 SOL). Não precisou entrar no site da Jito. A partir dali, cada JitoSOL passa a valer um pouco mais de SOL a cada época (ciclo de cerca de 2 dias da Solana).'},
   {t:'summary',text:'Deposite no protocolo ou compre numa DEX; para usar no DeFi, prefira o token que valoriza.'},
   {t:'terms',terms:['Staking líquido','Taxa do protocolo']}
  ]},
  {id:'sair',camada:'fazer',title:'Sair do staking: fila ou desconto',sources:[],blocks:[
   {t:'p',text:'Para voltar ao ETH ou SOL, há **dois caminhos**, e eles trocam tempo por preço:'},
   {t:'list',items:[
    ['Resgate pelo protocolo.','Você pede a saída e espera a fila da rede: no Ethereum, de alguns dias a semanas, conforme quantos querem sair; na Solana, o fim da época, cerca de dois dias. Recebe o valor cheio.'],
    ['Venda numa pool.','Sai na hora, trocando por ETH ou SOL numa DEX. Se muita gente quer sair junto, o token é vendido com desconto.']]},
   {t:'p',text:'**O desconto é o termômetro do medo.** Em dias calmos, ele fica perto de zero. Em crises, quando todos querem sair e a fila cresce, a pool paga menos que o valor real do token.'},
   {t:'example',text:'Kátia tem 20 wstETH e precisa de ETH hoje. A pool paga 0,3% abaixo do valor: ela perde uns 0,075 ETH, mas recebe na hora. Se esperasse a fila, receberia o valor cheio em alguns dias. Numa crise, esse desconto já passou de 5%.'},
   {t:'summary',text:'Fila para receber cheio, pool para receber agora; o desconto mostra quanto o mercado está com pressa.'},
   {t:'terms',terms:['Fila de saída','Desconto']}
  ]},
  {id:'garantia',camada:'fazer',title:'Token de staking como garantia',sources:[],blocks:[
   {t:'p',text:'O uso mais comum de um token de staking é **garantia num empréstimo**: deposita wstETH na Aave e toma ETH ou USDC emprestado. Você continua ganhando o staking enquanto usa o dinheiro.'},
   {t:'list',title:'Os riscos que somam',items:[
    ['Desconto do token.','Se o wstETH for negociado abaixo do ETH, a garantia vale menos e o empréstimo chega mais perto da liquidação.'],
    ['Juros maiores que o staking.','Se você toma ETH a 3% para ganhar 2,4% no staking, perde dinheiro. O módulo 9 mostra a conta do loop.'],
    ['Garantia congelada.','Como no tBTC (módulo 4) e no rsETH (aula 08), o protocolo pode parar de aceitar o token de uma hora para outra.']]},
   {t:'example',text:'Lia deposita 10 wstETH (cerca de 12,47 ETH) na Aave e toma 4 ETH emprestados, um terço da garantia, longe da liquidação. Se o wstETH cair 5% contra o ETH num dia de pânico, a garantia vira cerca de 11,85 ETH; ela ainda está longe do limite. Com 9 ETH emprestados, estaria perto.'},
   {t:'summary',text:'Garantia de staking rende enquanto trabalha, mas soma desconto, juros e congelamento ao risco do empréstimo.'},
   {t:'terms',terms:['Garantia','Desconto']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'restaking',camada:'aprofundar',title:'Restaking: o mesmo ETH trabalhando duas vezes',sources:['d5.protofire'],blocks:[
   {t:'p',text:'**Restaking** é usar o ETH que já está em staking para garantir **outros serviços** além do Ethereum, em troca de mais rendimento. A EigenLayer é a maior plataforma. Por cima dela surgiram os **tokens de restaking líquido** (rsETH, ezETH, weETH), que representam esse ETH duplamente travado.'},
   {t:'figure',svg:figRestaking,caption:'O mesmo ETH empilhado em camadas: staking, restaking e token de restaking líquido. Cada camada soma rendimento e risco.',alt:'Quatro camadas de baixo para cima: ETH, stETH, EigenLayer e tokens rsETH, ezETH e weETH.'},
   {t:'list',title:'O que muda em relação ao staking',items:[
    ['Punição dobrada.','O ETH pode ser punido no Ethereum e também pelos serviços extras que garante.'],
    ['Mais contratos no caminho.','Cada camada é um contrato a mais que pode falhar, e às vezes uma ponte, como no caso rsETH.'],
    ['Rendimento incerto.','Boa parte do rendimento extra veio de pontos (promessa de tokens futuros) e tokens de incentivo, que perderam valor. O dinheiro na EigenLayer caiu de mais de US$ 20 bilhões em 2025 para cerca de US$ 5 bilhões no fim de 2026.']]},
   {t:'example',text:'Mário tem 5 ETH. Em stETH, ganha cerca de 2,4% ao ano com o risco da Lido. Trocando por rsETH, a promessa era ganhar mais com o restaking, mas passou a depender também da EigenLayer, da Kelp e da ponte que leva o rsETH para outras redes. Em abril de 2026, foi essa ponte que quebrou.'},
   {t:'summary',text:'Restaking promete mais rendimento pelo mesmo ETH, empilhando punições, contratos e pontes.'},
   {t:'terms',terms:['Restaking','Token de restaking líquido']}
  ]},
  {id:'kelp',camada:'aprofundar',title:'Estudo de caso: rsETH e a dívida da Aave',sources:['d5.coindesk','d5.coindesk-aave','d5.oz'],blocks:[
   {t:'p',text:'Em **18 de abril de 2026**, um atacante tirou **116.500 rsETH** da ponte da Kelp, cerca de **US$ 292 milhões**, o maior ataque do ano até ali. Não havia erro de programação: a ponte confiava numa única verificação mal configurada.'},
   {t:'figure',svg:figKelp,caption:'O caso rsETH em quatro passos: o token sem lastro virou garantia, o atacante tomou ETH emprestado e a Aave ficou com a dívida.',alt:'Linha do tempo: 116.500 rsETH tirados da ponte; 89.567 viram garantia na Aave; cerca de 190 milhões emprestados; Aave congela o rsETH.'},
   {t:'data',text:'O atacante depositou 89.567 rsETH na Aave e tomou cerca de US$ 190 milhões em ETH e wstETH. A Aave Labs e a LlamaRisk estimaram a dívida ruim entre US$ 123,7 milhões e US$ 230,1 milhões.',source:'d5.coindesk-aave',date:'2026-12-08'},
   {t:'list',title:'O que o caso ensina',items:[
    ['Garantia é tão boa quanto o pior elo.','O rsETH dependia de uma ponte; a ponte caiu e a garantia perdeu o lastro.'],
    ['Quem deposita também paga.','Dívida ruim é empréstimo que nunca volta. Quem tinha ETH depositado na Aave para render ficou exposto a ela.'],
    ['Corrida para a saída.','Nos dias seguintes, bilhões saíram da Aave por medo. Quem chegou tarde encontrou menos liquidez para sacar.']]},
   {t:'example',text:'Nora tinha 20 ETH depositados na Aave, só para render juros, sem nunca ter tocado em rsETH. Mesmo assim, o caso a atingiu: a dívida ruim ameaçava quem emprestava ETH, e por alguns dias sacar ficou difícil porque muita gente tentou sair ao mesmo tempo.'},
   {t:'summary',text:'Um token de restaking sem lastro virou dívida ruim num protocolo grande; o risco de uma garantia alcança todos os depositantes.'},
   {t:'terms',terms:['Dívida ruim','Garantia']}
  ]},
  {id:'comparar',camada:'aprofundar',title:'Comparar os tokens de staking',sources:['d5.jito','d5.chainlink'],blocks:[
   {t:'p',text:'Todo token de staking soma **camadas de risco**. Quanto mais camadas, mais o rendimento extra precisa compensar:'},
   {t:'list',tom:'ruim',items:[['Risco da rede.','A própria blockchain para ou é atacada.'],['Risco do protocolo.','Um erro no contrato de staking líquido ou de restaking.'],['Risco de ponte, às vezes.','Quando o token é levado para outra rede, a ponte vira mais um ponto de falha.']]},
   {t:'table',caption:'Tokens de staking mais usados, fim de 2026',headers:['Token','Rede','Modelo','Riscos que soma'],rows:[['stETH','Ethereum','saldo cresce','Lido, desconto na saída'],['wstETH','Ethereum e L2','preço cresce (1,247 stETH em 23/10/2026)','Lido, desconto, ponte nas L2'],['JitoSOL','Solana','preço cresce (cerca de 1,31 SOL)','Jito, desconto'],['mSOL','Solana','preço cresce','Marinade, desconto'],['rsETH, ezETH, weETH','Ethereum e outras','preço cresce','Lido ou similar, EigenLayer, protocolo, pontes']]},
   {t:'example',text:'Para usar como garantia, Olga escolhe wstETH no Ethereum: uma camada a menos que o rsETH e muito mais liquidez para sair. Para a parte em Solana, JitoSOL. O rendimento extra do restaking não compensava, para ela, as camadas a mais.'},
   {t:'summary',text:'Prefira o token com menos camadas e mais liquidez; rendimento extra precisa pagar cada risco somado.'},
   {t:'terms',terms:['Staking líquido','Token de restaking líquido']}
  ]}
 ],
 quiz:[
  ['De onde vem o rendimento do staking?',['De quem toma emprestado','Das recompensas por validar a rede','De uma empresa que paga juros','Da valorização do dólar'],1,'Quem trava moeda e valida os blocos ganha recompensas da própria rede.'],
  ['Igor depositou 10 ETH e vê 8,02 wstETH. O que aconteceu?',['Perdeu ETH na taxa','Recebeu o token errado','Nada errado: cada wstETH vale cerca de 1,247 ETH','A Lido cobrou 20%'],2,'O wstETH valoriza em vez de aumentar o saldo: 8,02 × 1,247 ≈ 10.'],
  ['O staking rendeu 2,4% num ano em que o ETH caiu 50% em dólar. Em dólar, quem fez staking:',['Perdeu dinheiro, apesar de ter mais ETH','Ganhou 2,4%','Ficou igual','Ganhou 52,4%'],0,'O token rende em ETH; o preço do ETH em dólar continua mandando.'],
  ['Kátia precisa de ETH hoje e tem wstETH. Qual a troca?',['Esperar a fila e receber cheio, ou vender na pool agora, talvez com desconto','Não há como sair','Só pela corretora','Pedir à Lido por e-mail'],0,'Fila troca tempo por preço cheio; pool troca preço por rapidez.'],
  ['O que torna o restaking mais arriscado que o staking?',['Ele não rende','Ele é proibido','Ele soma punições, contratos e às vezes pontes ao mesmo ETH','Ele usa outra moeda'],2,'Cada camada adiciona um ponto que pode falhar, como a ponte no caso rsETH.'],
  ['No caso rsETH, por que até quem só depositava ETH na Aave foi atingido?',['Porque a Aave foi hackeada','Porque a dívida ruim e a corrida para sair afetam todos os depositantes','Porque o ETH perdeu o lastro','Porque a Lido parou'],1,'Empréstimo que não volta pesa sobre quem emprestou, e o medo dificultou os saques.']
 ],
 sources:{
  'd5.bitquery':['Bitquery · Ethereum staking yield has halved since 2021','https://bitquery.io/investigations/ethereum-staking-yield-halved','Rendimento do stETH de cerca de 2,38% ao ano de janeiro a setembro de 2026.'],
  'd5.chainlink':['Chainlink · wstETH-stETH Exchange Rate','https://data.chain.link/feeds/base/base/wsteth-steth%20exchangerate','Taxa de troca wstETH/stETH de 1,247 em 23/10/2026.'],
  'd5.jito':['Blockworks · Jito Tokenholder Report, Q2 2026','https://blockworks.com/api/investor-report/jito-token-holder-report-q2-2026/pdf','Rendimento mediano do JitoSOL perto de 5,7% no 2º trimestre de 2026; taxa de 4%.'],
  'd5.protofire':['Protofire · Restaking: EigenLayer vs Symbiotic vs Babylon','https://protofire.io/guides/restaking-protocols/','Valor na EigenLayer perto de US$ 5 bilhões em novembro de 2026, segundo a DefiLlama.'],
  'd5.coindesk':['CoinDesk · Kelp DAO exploited for $292 million','https://www.coindesk.com/tech/2026/04/19/2026-s-biggest-crypto-exploit-kelp-dao-hit-for-usd292-million-with-wrapped-ether-stranded-across-20-chains','116.500 rsETH tirados da ponte da Kelp em 18/04/2026.'],
  'd5.coindesk-aave':['CoinDesk · Aave could face up to $230 million in losses','https://www.coindesk.com/tech/2026/04/20/aave-could-face-up-to-usd230-million-in-losses-after-kelp-dao-bridge-exploit-triggers-defi-chaos','89.567 rsETH como garantia, cerca de US$ 190 mi emprestados e estimativa de dívida ruim.'],
  'd5.oz':['OpenZeppelin · Lessons from the rsETH bridge exploit','https://www.openzeppelin.com/news/lessons-from-kelpdao-hack','Como uma verificação única mal configurada levou ao ataque.']
 },
 glossary:[
  ['Staking','Travar moeda para validar uma rede, ganhando recompensas e arriscando punição.'],
  ['Staking líquido','Staking feito por um protocolo que entrega um token negociável em troca do que foi travado.'],
  ['Rebase','Modelo em que o saldo do token aumenta sozinho para entregar o rendimento, como no stETH.'],
  ['Taxa de troca','Quanto de ETH ou SOL vale um token que valoriza, como o wstETH ou o JitoSOL.'],
  ['Juros compostos','Rendimento que também passa a render, porque é somado ao valor que trabalha.'],
  ['Taxa do protocolo','A parte das recompensas que o protocolo de staking fica: 10% na Lido, 4% na Jito.'],
  ['Fila de saída','Espera da rede para devolver a moeda travada a quem pediu para sair.'],
  ['Garantia','O que você deposita num empréstimo e pode perder se a dívida passar do limite.'],
  ['Restaking','Usar moeda já em staking para garantir também outros serviços, por mais rendimento.'],
  ['Token de restaking líquido','Token que representa ETH em restaking, como rsETH, ezETH e weETH.'],
  ['Dívida ruim','Empréstimo que não será pago porque a garantia perdeu o valor.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d5={html(){return roteiro(1,'Quanto rende o staking hoje','../../../../mercado/index.html?aba=rendimentos','o Mercado · Rendimentos',
  ['Abra a aba Rendimentos do Mercado e busque por stETH, wstETH e JitoSOL.','Anote o rendimento de cada um.','Compare com os 2,4% do stETH e os cerca de 5% do JitoSOL citados nas aulas.','Procure um token de restaking (rsETH, ezETH ou weETH) e compare o rendimento extra.'],
  'o rendimento extra do restaking compensa as camadas a mais de risco do caso rsETH?')
 +roteiro(2,'A taxa do wstETH na fonte','https://data.chain.link/feeds/base/base/wsteth-steth%20exchangerate','o feed da Chainlink',
  ['Abra o feed wstETH/stETH da Chainlink.','Anote a taxa de hoje e compare com 1,247 (23/10/2026).','Calcule quanto ela subiu e transforme em rendimento ao ano.','Confira se bate com os cerca de 2,4% da aula 01.'],
  'por que essa taxa nunca deveria cair, e o que significaria se caísse?');}};
})();
