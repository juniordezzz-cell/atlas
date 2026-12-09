/* Curso 3 · Módulo 7: Oráculos (08/12/2026). Formato do Curso 1, três
   camadas, escrita destacada. Caso CAPO da Aave (10/03/2026): Cointelegraph
   e Chaos Labs. Mango Markets (out/2022) e anulação da condenação (mai/2025):
   The Block. Contagem de manipulações em 2026: TRM Labs via CoinAlertNews.
   Interativo "oraculo-desvio" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';
const seta=(x1,y,x2,cor)=>'<line x1="'+x1+'" y1="'+y+'" x2="'+(x2-8)+'" y2="'+y+'" stroke="'+cor+'" stroke-width="2"/><polygon points="'+(x2-10)+','+(y-6)+' '+x2+','+y+' '+(x2-10)+','+(y+6)+'" fill="'+cor+'"/>';

/* Push e pull. */
const figPushPull='<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +tx(320,22,'PUSH: o oráculo grava o preço na rede sozinho',14,C.ciano,700)
 +ret(20,34,170,60,C.ciano)+tx(105,60,'Rede do oráculo',13,C.texto,700)+tx(105,80,'muitas fontes',12,C.mudo)
 +seta(194,64,284,C.ciano)+tx(239,54,'grava',11,C.mudo)
 +ret(288,34,150,60,C.ciano)+tx(363,60,'Contrato do preço',13,C.texto,700)+tx(363,80,'na blockchain',12,C.mudo)
 +seta(442,64,500,C.ciano)+ret(504,34,116,60,C.ciano)+tx(562,68,'Aave lê',13,C.texto,700)
 +tx(320,120,'Atualiza quando o preço anda X% ou passa o tempo máximo. Ex.: Chainlink.',12,C.mudo)
 +tx(320,148,'PULL: quem usa busca o preço assinado e leva junto na transação',14,C.violeta,700)
 +ret(20,160,170,50,C.violeta)+tx(105,190,'Preço assinado',13,C.texto,700)
 +seta(194,185,284,C.violeta)+tx(239,175,'busca',11,C.mudo)
 +ret(288,160,150,50,C.violeta)+tx(363,190,'Sua transação',13,C.texto,700)
 +seta(442,185,500,C.violeta)+ret(504,160,116,50,C.violeta)+tx(562,190,'Protocolo confere',12,C.texto,700)
 +tx(320,226,'Preço mais fresco e barato, mas alguém precisa trazê-lo. Ex.: Pyth, RedStone.',12,C.mudo)+'</svg>';

/* Mango Markets: inflar o preço da garantia. */
const passo=(x,cor,t1,t2,t3)=>ret(x,20,146,116,cor)+tx(x+73,48,t1,13,cor,700)+tx(x+73,76,t2,12,C.texto)+tx(x+73,96,t3,12,C.texto);
const figMango='<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +passo(8,C.ambar,'1. Duas contas','US$ 5 mi em USDC,','compra e venda de MNGO')
 +passo(166,C.verm,'2. Preço inflado','compras empurram','o MNGO para cima')
 +passo(324,C.verm,'3. Oráculo segue','a garantia passa','a "valer" muito mais')
 +passo(482,C.verm,'4. Saque','toma emprestado','e leva ~US$ 110 mi')
 +tx(320,164,'Outubro de 2022. O oráculo não errou: reportou um preço real, mas manipulado num mercado raso.',12,C.mudo)
 +tx(320,182,'Fontes: The Block e TRM Labs.',12,C.mudo)+'</svg>';

/* Aave, 10/03/2026: o teto de preço do wstETH. */
const figCapo='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +tx(160,30,'Preço de mercado',13,C.mudo)+'<rect x="60" y="40" width="200" height="40" rx="6" fill="'+C.verde+'" opacity="0.8"/>'+tx(160,66,'1 wstETH ≈ 1,23 ETH',14,C.fundo,700)
 +tx(480,30,'Preço que a Aave usou',13,C.mudo)+'<rect x="380" y="40" width="194" height="40" rx="6" fill="'+C.verm+'" opacity="0.8"/>'+tx(477,66,'≈ 1,195 ETH (teto)',14,C.fundo,700)
 +tx(320,112,'2,85% abaixo do mercado, por um parâmetro desatualizado no limitador de preço (CAPO).',13,C.texto,600)
 +tx(320,138,'Cerca de US$ 27 milhões liquidados em 34 contas, quase todas em loop de wstETH.',13,C.texto)
 +tx(320,164,'A Aave não ficou com dívida ruim e reembolsou os afetados.',12,C.verde,700)
 +tx(320,190,'Fontes: Cointelegraph e Chaos Labs, março de 2026.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d7',
 title:'Oráculos',
 icon:'radio-tower',
 summary:'Chainlink, Pyth, RedStone e Chronicle: push e pull, e como um preço errado vira liquidação.',
 minutes:45,
 goals:[
  'Explicar o que é um oráculo e por que o DeFi depende dele',
  'Separar push de pull e ler um feed de preço',
  'Saber qual oráculo um protocolo usa e o que isso muda para você',
  'Reconhecer manipulação e erro de configuração pelos casos reais'
 ],
 history:{
  intro:'Um contrato inteligente não enxerga nada fora da própria rede. Para saber quanto vale o ETH, ele precisa de alguém que traga esse número: o oráculo. Quando esse número erra, alguém é liquidado.',
  timeline:[
   {when:'2019',title:'Chainlink',text:'Entra em operação a rede de oráculos que hoje alimenta a maior parte dos empréstimos do DeFi.'},
   {when:'2021',title:'Pyth',text:'Começa na Solana o oráculo que busca preços direto de corretoras e formadores de mercado.'},
   {when:'out 2022',title:'Mango Markets',text:'Um operador infla o preço do MNGO num mercado raso e saca cerca de US$ 110 milhões.'},
   {when:'mai 2025',title:'Condenação anulada',text:'Um juiz dos EUA anula as condenações por fraude do caso Mango: o sistema era aberto e automático.'},
   {when:'10 mar 2026',title:'Teto do wstETH',text:'Um parâmetro desatualizado faz a Aave avaliar o wstETH 2,85% abaixo e liquida cerca de US$ 27 milhões.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'o-que-e',camada:'entender',title:'O que é um oráculo',sources:[],blocks:[
   {t:'p',text:'Um **oráculo** é o serviço que leva um dado de fora para dentro da blockchain. O mais usado é o **preço**: quanto vale o ETH, o BTC ou o wstETH agora.'},
   {t:'base',text:'Por que um contrato inteligente não acessa a internet sozinho, e o que é um protocolo de empréstimo, está no Curso 1.',href:L+'#m6/content',rotulo:'Curso 1 · Módulo 6 · DeFi'},
   {t:'list',title:'Onde o preço do oráculo manda',items:[
    ['Empréstimos.','A Aave usa o preço para saber quanto vale a sua garantia e quando liquidar.'],
    ['Perpétuos.','O preço de referência define quem ganha, quem perde e quem é liquidado.'],
    ['Stablecoins com garantia.','O USDS e o crvUSD dependem do preço para saber se a garantia ainda cobre a dívida.']]},
   {t:'p',text:'**O oráculo é o olho do contrato.** Se ele vê um preço errado, o contrato age errado, e não há gerente para desfazer.'},
   {t:'example',text:'Ana tem US$ 10.000 em ETH como garantia na Aave e US$ 6.000 emprestados. Se o oráculo, por erro, disser que o ETH caiu 30%, a garantia "vale" US$ 7.000, e a Aave liquida a posição dela, mesmo que no mercado o ETH nem tenha se mexido.'},
   {t:'summary',text:'Oráculo é quem diz ao contrato quanto as coisas valem; preço errado vira liquidação real.'},
   {t:'terms',terms:['Oráculo','Feed de preço']}
  ]},
  {id:'push-pull',camada:'entender',title:'Push e pull: dois jeitos de entregar o preço',sources:[],blocks:[
   {t:'p',text:'Há **dois modelos** de oráculo, e cada um erra de um jeito:'},
   {t:'figure',svg:figPushPull,caption:'No push, o oráculo grava o preço na rede; no pull, quem usa traz o preço assinado na própria transação.',alt:'Diagrama: push grava o preço num contrato que a Aave lê; pull leva o preço assinado dentro da transação.'},
   {t:'list',items:[
    ['Push (Chainlink, Chronicle).','A rede do oráculo grava o preço sozinha, quando ele anda mais que um limite (por exemplo, 0,5%) ou quando passa o tempo máximo (por exemplo, 1 hora). Simples para quem usa, mas o preço pode estar alguns minutos atrasado.'],
    ['Pull (Pyth, RedStone).','O preço fica assinado fora da rede, atualizado várias vezes por segundo. Quem faz a transação busca o preço e leva junto. Mais fresco e barato, mas depende de alguém trazê-lo na hora certa.']]},
   {t:'example',text:'Bruno opera um perpétuo numa DEX que usa Pyth. Cada vez que ele abre ou fecha a posição, a própria transação leva o preço de menos de um segundo atrás. Na Aave, que usa Chainlink, o preço só muda quando anda mais que o limite ou quando passa o tempo máximo.'},
   {t:'summary',text:'Push grava o preço por limite e tempo; pull leva o preço fresco dentro da transação.'},
   {t:'terms',terms:['Push','Pull']}
  ]},
  {id:'quem-e-quem',camada:'entender',title:'Chainlink, Pyth, RedStone e Chronicle',sources:[],blocks:[
   {t:'p',text:'Quatro redes de oráculos atendem a maior parte do DeFi. Cada uma tem **fontes** e **clientes** diferentes:'},
   {t:'table',caption:'Principais oráculos, fim de 2026',headers:['Oráculo','Modelo','De onde vem o preço','Quem usa (exemplos)'],rows:[['Chainlink','push (e pull no Data Streams)','vários operadores juntando dados de agregadores','Aave, Compound, Spark'],['Pyth','pull','corretoras e formadores de mercado que publicam direto','perpétuos e DEX na Solana e em outras redes'],['RedStone','push e pull','vários agregadores e corretoras','Morpho, Euler, tokens de restaking'],['Chronicle','push','operadores ligados à Sky','Sky (USDS)']]},
   {t:'list',title:'Por que isso importa para você',items:[
    ['Mesmo ativo, preços diferentes.','Dois protocolos podem ver preços um pouco diferentes para o mesmo token, por usarem oráculos diferentes.'],
    ['Tokens pequenos têm oráculo pior.','Para tokens com pouco volume, o preço vem de poucos lugares, mais fáceis de manipular.']]},
   {t:'example',text:'Carla tem wstETH na Aave (Chainlink) e no Morpho (pode ser RedStone, conforme o mercado). Num dia agitado, a liquidação pode chegar num e não no outro, por alguns segundos de diferença entre os preços.'},
   {t:'summary',text:'Saber qual oráculo o protocolo usa diz de onde vem o preço que pode te liquidar.'},
   {t:'terms',terms:['Feed de preço','Oráculo']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'ler-feed',camada:'fazer',title:'Simule: o preço do oráculo e a sua liquidação',sources:[],blocks:[
   {t:'p',text:'Um feed push tem **duas regras de atualização**: o **desvio** (atualiza se o preço andar mais que, por exemplo, 0,5%) e o **tempo máximo** (atualiza pelo menos a cada 1 hora). Entre uma atualização e outra, o contrato usa o último preço gravado.'},
   {t:'interactive',kind:'oraculo-desvio',caption:'Mexa no preço de mercado do ETH e veja quando o oráculo atualiza e quando o empréstimo é liquidado.',alt:'Simulador: o preço de mercado muda, o oráculo só atualiza além de 0,5% de desvio, e o empréstimo é liquidado quando o preço do oráculo passa do limite.'},
   {t:'list',title:'Onde ver isso de verdade',items:[
    ['No site do oráculo.','Em data.chain.link, cada feed mostra o desvio, o tempo máximo e a hora da última atualização.'],
    ['No protocolo.','A Aave e o Morpho mostram, na página de cada ativo, qual oráculo usam.']]},
   {t:'example',text:'Daniel vê que o feed ETH/USD no Ethereum atualiza a cada 0,5% de desvio ou 1 hora. Ele conclui que o preço na Aave nunca fica mais de 0,5% longe do mercado por muito tempo, e que não adianta tentar "fugir" da liquidação esperando o oráculo atrasar.'},
   {t:'summary',text:'O contrato usa o último preço gravado; desvio e tempo máximo dizem quão longe ele pode ficar do mercado.'},
   {t:'terms',terms:['Desvio','Tempo máximo']}
  ]},
  {id:'folga',camada:'fazer',title:'Deixe folga para o oráculo',sources:[],blocks:[
   {t:'p',text:'Como o oráculo pode **atrasar, errar ou ser limitado**, o seu empréstimo precisa de folga além da queda que você espera do mercado.'},
   {t:'list',items:[
    ['Folga para o mercado.','Quanto o ativo costuma cair num dia ruim. ETH já caiu mais de 20% num dia.'],
    ['Folga para o oráculo.','Alguns por cento a mais, para atraso, erro de configuração ou teto de preço, como no caso CAPO (aula 08).'],
    ['Folga para você agir.','Tempo para acordar, ver o alerta e trazer mais garantia.']]},
   {t:'p',text:'**Regra prática:** se a sua posição só é liquidada com uma queda de 40% ou mais, um erro de 3% no oráculo não te alcança. Se ela está a 5% da liquidação, qualquer erro te alcança.'},
   {t:'example',text:'Elisa estava em loop de wstETH na Aave (tomar emprestado para comprar mais do mesmo ativo; módulo 9), a 2% da liquidação, porque "wstETH e ETH andam juntos". Em 10 de março de 2026, o oráculo avaliou o wstETH 2,85% abaixo do mercado, e ela foi liquidada sem o mercado ter caído. Com 10% de folga, nada teria acontecido.'},
   {t:'summary',text:'Deixe folga para o mercado, para o oráculo e para você; quem fica colado no limite é liquidado por qualquer erro.'},
   {t:'terms',terms:['Preço de liquidação','Garantia']}
  ]},
  {id:'conferir',camada:'fazer',title:'Conferir o oráculo antes de depositar',sources:[],blocks:[
   {t:'p',text:'Antes de usar um ativo como garantia, **descubra de onde vem o preço dele**:'},
   {t:'list',items:[
    ['Qual oráculo?','Na página do ativo no protocolo. Chainlink, Pyth, RedStone e Chronicle são os mais testados.'],
    ['Preço direto ou calculado?','O wstETH costuma ter preço calculado: preço do ETH × taxa de troca. Se a taxa tiver teto, como no caso CAPO, o teto pode errar.'],
    ['De onde vêm os dados?','Token pequeno, negociado em poucas pools, tem preço fácil de empurrar.']]},
   {t:'list',tom:'ruim',title:'Sinais de alerta',items:[
    ['Oráculo próprio do protocolo.','Sem rede independente, quem controla o protocolo controla o preço.'],
    ['Preço vindo de uma pool só.','Uma compra grande muda o preço e a garantia de todo mundo.'],
    ['Garantia aceita para token com pouco volume.','Foi assim no Mango em 2022 e em vários casos de 2026.']]},
   {t:'example',text:'Fábio quer usar um token novo como garantia num protocolo pequeno e descobre que o preço vem de uma única pool com US$ 300 mil. Alguém com US$ 1 milhão poderia inflar o preço, tomar emprestado e sumir. Ele desiste.'},
   {t:'summary',text:'Veja qual oráculo, se o preço é calculado e de onde vêm os dados; preço de pool rasa é convite à manipulação.'},
   {t:'terms',terms:['Oráculo','Manipulação de preço']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'manipulacao',camada:'aprofundar',title:'Manipulação: o oráculo diz a verdade de um mercado falso',sources:['d7.theblock','d7.trm'],blocks:[
   {t:'p',text:'Na maioria dos ataques, o oráculo **não erra**: ele reporta fielmente o preço de um mercado que alguém **empurrou de propósito**. O caso clássico é o **Mango Markets**, em outubro de 2022.'},
   {t:'figure',svg:figMango,caption:'O caso Mango em quatro passos: inflar o preço da garantia num mercado raso e tomar emprestado contra ele.',alt:'Quatro passos: duas contas com 5 milhões; compras inflam o MNGO; oráculo segue o preço; saque de cerca de 110 milhões.'},
   {t:'list',title:'O que o caso ensina',items:[
    ['Mercado raso é a porta.','Com pouca liquidez, poucos milhões movem o preço muito.'],
    ['A lei ainda não decidiu.','Em maio de 2025, um juiz dos EUA anulou as condenações por fraude: o sistema era aberto e automático, e ninguém foi enganado no sentido da lei.'],
    ['Continua acontecendo.','Em 2026, os ataques de manipulação de preço passaram de 30, segundo a TRM Labs, quase o triplo de 2025. O maior, na Tectonic, levou cerca de US$ 75 milhões.']]},
   {t:'example',text:'Gabriela tinha USDC depositado no Mango para render. Ela não fez nada errado, mas o atacante esvaziou o protocolo tomando emprestado o dinheiro dela contra uma garantia que só "valia" no papel. Quem deposita para render empresta para quem usa a garantia, boa ou ruim.'},
   {t:'summary',text:'Manipular é empurrar o preço de um mercado raso; o oráculo segue e o protocolo empresta contra garantia inflada.'},
   {t:'terms',terms:['Manipulação de preço','Mercado raso']}
  ]},
  {id:'capo',camada:'aprofundar',title:'Estudo de caso: o teto do wstETH na Aave',sources:['d7.cointelegraph'],blocks:[
   {t:'p',text:'Em **10 de março de 2026**, a Aave liquidou cerca de **US$ 27 milhões** sem ataque nenhum. O preço principal estava certo; o problema estava num **limitador** que impede o preço do wstETH de subir rápido demais (o CAPO).'},
   {t:'figure',svg:figCapo,caption:'O mercado dizia 1,23 ETH por wstETH; o teto desatualizado dizia cerca de 1,195. Quem estava colado no limite foi liquidado.',alt:'Barra verde: mercado a 1,23 ETH; barra vermelha: teto da Aave a cerca de 1,195 ETH; 27 milhões liquidados em 34 contas.'},
   {t:'data',text:'Um parâmetro desatualizado limitou a taxa do wstETH a cerca de 2,85% abaixo do mercado. Cerca de US$ 27 milhões foram liquidados em 34 contas, quase todas em eMode (modo da Aave que empresta mais contra ativos parecidos; módulo 8). A Aave não ficou com dívida ruim e anunciou reembolso.',source:'d7.cointelegraph',date:'2026-12-08'},
   {t:'list',title:'O que o caso ensina',items:[
    ['Proteção também falha.','O limitador existe para evitar manipulação; mal configurado, ele mesmo virou o erro.'],
    ['Loop colado no limite é frágil.','Quem estava a menos de 3% da liquidação foi pego; quem tinha folga, não.'],
    ['Reembolso não é regra.','Desta vez a Aave pagou. Nada obriga outro protocolo a fazer o mesmo.']]},
   {t:'example',text:'Henrique tinha 100 wstETH em loop, a 2% da liquidação, e perdeu parte da posição para os liquidantes. Recebeu o reembolso semanas depois. Sua amiga, com 15% de folga, nem soube do caso até ler a notícia.'},
   {t:'summary',text:'Um limitador de preço mal configurado liquidou US$ 27 milhões sem ataque; folga é a única proteção que depende só de você.'},
   {t:'terms',terms:['Teto de preço','Preço de liquidação']}
  ]},
  {id:'defesas',camada:'aprofundar',title:'Como os protocolos se defendem',sources:[],blocks:[
   {t:'p',text:'Os protocolos combinam **várias defesas**, e cada uma tem um custo:'},
   {t:'list',items:[
    ['Muitas fontes.','O preço é a mediana de vários operadores e corretoras. Difícil manipular todos; mas se todos usam o mesmo mercado raso, não adianta.'],
    ['Média no tempo (TWAP).','Usa a média dos últimos minutos, e não o preço do instante. Resiste a picos, mas atrasa nas quedas reais.'],
    ['Tetos e limites.','Impedem saltos grandes demais, como o CAPO. Protegem de manipulação, mas podem errar, como em março de 2026.'],
    ['Limite de exposição.','O protocolo só aceita um valor máximo de cada garantia arriscada. Limita o estrago se der errado.']]},
   {t:'example',text:'Igor compara dois protocolos que aceitam o mesmo token pequeno. Um usa a média de 30 minutos e aceita no máximo US$ 2 milhões dele como garantia. O outro usa o preço instantâneo de uma pool e não tem limite. Ele deposita só no primeiro.'},
   {t:'summary',text:'Muitas fontes, média no tempo, tetos e limites de exposição protegem, e cada um tem um jeito de falhar.'},
   {t:'terms',terms:['TWAP','Limite de exposição']}
  ]}
 ],
 quiz:[
  ['O que faz um oráculo?',['Guarda as chaves da carteira','Leva dados de fora, como preços, para a blockchain','Cria tokens novos','Valida os blocos'],1,'Contratos não enxergam fora da rede; o oráculo traz o dado.'],
  ['Num oráculo push com desvio de 0,5% e tempo máximo de 1 hora, o ETH sobe 0,3% em 10 minutos. O que acontece?',['Atualiza na hora','O protocolo para','O preço gravado fica igual até passar de 0,5% ou de 1 hora','O empréstimo é liquidado'],2,'Abaixo do desvio e antes do tempo máximo, o contrato usa o último preço.'],
  ['Qual a principal diferença do modelo pull?',['Quem faz a transação leva junto o preço assinado e fresco','É mais lento','Não usa assinatura','Só funciona no Bitcoin'],0,'Pyth e RedStone deixam o preço fora da rede e ele entra na transação.'],
  ['No caso Mango, o oráculo:',['Foi hackeado','Ficou fora do ar','Reportou fielmente um preço manipulado num mercado raso','Usava dados de um banco'],2,'O atacante empurrou o preço do MNGO e o oráculo seguiu.'],
  ['Por que a Aave liquidou cerca de US$ 27 milhões em março de 2026?',['Um ataque hacker','Um teto de preço desatualizado avaliou o wstETH 2,85% abaixo','O ETH caiu 50%','A Lido parou'],1,'O limitador CAPO tinha um parâmetro desatualizado.'],
  ['Qual proteção depende só de você?',['Deixar folga grande até a liquidação','O TWAP','O teto de preço','A escolha do oráculo pelo protocolo'],0,'Com folga, atraso ou erro de alguns por cento não te alcança.']
 ],
 sources:{
  'd7.cointelegraph':['Cointelegraph · How a 2.85% price error triggered $27M in liquidations on Aave','https://cointelegraph.com/news/how-a-2-85-price-error-triggered-27m-in-liquidations-on-aave','Caso CAPO de 10/03/2026, com a análise da Chaos Labs.'],
  'd7.theblock':['The Block · Judge overturns fraud convictions of Mango Markets exploiter','https://www.theblock.co/post/355666/u-s-judge-overturns-fraud-convictions-of-mango-markets-exploiter-eisenberg-determining-improper-venue','Caso Mango (out/2022) e anulação das condenações (mai/2025).'],
  'd7.trm':['CoinAlertNews · DeFi oracle manipulation hit a record in 2026','https://coinalertnews.com/news/2026/09/02/defi-oracle-manipulation-record-2026','Mais de 30 ataques de manipulação de preço em 2026, segundo a TRM Labs; Tectonic com cerca de US$ 75 mi.']
 },
 glossary:[
  ['Oráculo','Serviço que leva dados de fora, como preços, para dentro da blockchain.'],
  ['Feed de preço','O preço de um par (como ETH/USD) publicado por um oráculo.'],
  ['Push','Modelo em que o oráculo grava o preço na rede sozinho, por desvio ou tempo.'],
  ['Pull','Modelo em que quem faz a transação leva junto o preço assinado pelo oráculo.'],
  ['Desvio','Quanto o preço precisa andar para o oráculo push atualizar, como 0,5%.'],
  ['Tempo máximo','Intervalo máximo entre atualizações de um feed push, mesmo sem desvio.'],
  ['Preço de liquidação','O preço da garantia em que o empréstimo passa do limite e é liquidado.'],
  ['Manipulação de preço','Empurrar de propósito o preço de um mercado para enganar quem o usa como referência.'],
  ['Mercado raso','Mercado com pouca liquidez, em que pouco dinheiro move muito o preço.'],
  ['Teto de preço','Limite que impede um preço de subir rápido demais no oráculo.'],
  ['TWAP','Preço médio dos últimos minutos, usado para resistir a picos.'],
  ['Limite de exposição','Valor máximo de uma garantia que um protocolo aceita.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d7={html(){return roteiro(1,'Ler um feed da Chainlink','https://data.chain.link/feeds/ethereum/mainnet/eth-usd','o feed ETH/USD da Chainlink',
  ['Abra o feed ETH/USD no Ethereum.','Anote o desvio (deviation threshold) e o tempo máximo (heartbeat).','Veja a hora da última atualização.','Compare o preço com o de uma corretora no mesmo momento.'],
  'quanto o preço do feed pode ficar longe do mercado antes de atualizar?')
 +roteiro(2,'Qual oráculo o protocolo usa','https://app.aave.com/','a Aave',
  ['Abra a Aave e escolha o mercado Ethereum Core.','Clique em wstETH e procure a seção do oráculo.','Anote se o preço é direto ou calculado (ETH × taxa).','Faça o mesmo com um ativo menor e compare.'],
  'em qual dos dois ativos você deixaria mais folga até a liquidação, e por quê?');}};
})();
