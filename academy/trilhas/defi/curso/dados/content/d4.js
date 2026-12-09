/* Curso 3 · Módulo 4: Embrulhados e pontes (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. Oferta dos BTC embrulhados: CoinGecko,
   09/12/2026. Pausa do tBTC: post-mortem da Threshold (18/11/2026) e fórum da
   Aave (31/10/2026). Ataques a pontes de 2022: The Block e Fortune.
   Interativo "custodia-btc" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';
const seta=(x1,y,x2,cor)=>'<line x1="'+x1+'" y1="'+y+'" x2="'+(x2-8)+'" y2="'+y+'" stroke="'+cor+'" stroke-width="2"/><polygon points="'+(x2-10)+','+(y-6)+' '+x2+','+y+' '+(x2-10)+','+(y+6)+'" fill="'+cor+'"/>';

/* Embrulhar: o BTC fica guardado e nasce um recibo no Ethereum. */
const figEmbrulho='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(10,40,170,90,C.ambar)+tx(95,72,'1 BTC',18,C.texto,700)+tx(95,96,'na rede Bitcoin',12,C.mudo)+tx(95,116,'fica guardado',12,C.ambar,700)
 +seta(184,85,244,C.mudo)
 +ret(248,40,150,90,C.violeta)+tx(323,72,'Quem guarda',14,C.texto,700)+tx(323,96,'empresa ou grupo',12,C.mudo)+tx(323,116,'de assinantes',12,C.mudo)
 +seta(402,85,462,C.mudo)
 +ret(466,40,164,90,C.ciano)+tx(548,72,'1 WBTC',18,C.texto,700)+tx(548,96,'no Ethereum',12,C.mudo)+tx(548,116,'usa no DeFi',12,C.ciano,700)
 +tx(320,166,'O token vale 1 BTC enquanto quem guarda devolver o bitcoin original quando pedirem.',13,C.texto,600)
 +tx(320,190,'Para voltar, o caminho é o inverso: queima o token e o bitcoin é liberado.',12,C.mudo)+'</svg>';

/* Os maiores ataques a pontes, 2022 (milhões de US$ na data). */
const ataques=[['Ronin · mar 2022',625,'chaves dos validadores roubadas'],['Wormhole · fev 2022',320,'falha no contrato: 120 mil wETH sem lastro'],['Nomad · ago 2022',190,'falha que qualquer um podia copiar']];
const figPontes='<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ataques.map(([n,v,c],i)=>{const y=10+i*50,w=Math.round(v*0.55);return tx(160,y+20,n,13,C.texto,600,'end')+'<rect x="170" y="'+(y+4)+'" width="'+w+'" height="24" rx="5" fill="'+C.verm+'" opacity="0.7"/>'+tx(178+w,y+21,'US$ '+v+' mi',13,C.texto,700,'start')+tx(170,y+44,c,12,C.mudo,0,'start');}).join('')
 +tx(320,182,'Valores aproximados na data do ataque. Fontes: The Block e Fortune, dezembro de 2022.',12,C.mudo)+'</svg>';

/* Oferta dos BTC embrulhados em 09/12/2026 (CoinGecko). */
const ofertas=[['WBTC',117481,C.ambar],['cbBTC',106881,C.azul],['tBTC',2910,C.verde]];
const figOferta='<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ofertas.map(([n,v,cor],i)=>{const y=10+i*44,w=Math.max(4,Math.round(v/117481*380));return tx(80,y+22,n,14,C.texto,700,'end')+'<rect x="90" y="'+(y+6)+'" width="'+w+'" height="24" rx="5" fill="'+cor+'" opacity="0.75"/>'+tx(98+w,y+23,v.toLocaleString('pt-BR')+' BTC',13,C.mudo,0,'start');}).join('')
 +tx(320,160,'Em circulação, segundo a CoinGecko, em 09/12/2026. No tBTC, é a oferta negociável.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d4',
 title:'Embrulhados e pontes',
 icon:'package',
 summary:'BTC, WBTC, cbBTC e tBTC; ETH e WETH; USDC nativo e USDC.e: quem guarda o original e como as pontes falham.',
 minutes:50,
 goals:[
  'Explicar o que é um token embrulhado e por que ele existe',
  'Dizer quem guarda o bitcoin original no WBTC, no cbBTC e no tBTC',
  'Conferir se um token é o verdadeiro e atravessar uma ponte com segurança',
  'Reconhecer os riscos das pontes pelos ataques reais'
 ],
 history:{
  intro:'O bitcoin não roda contratos inteligentes como o Ethereum. Para usá-lo no DeFi, alguém precisa guardá-lo e emitir um recibo. Quem guarda, e como, mudou bastante.',
  timeline:[
   {when:'jan 2019',title:'WBTC',text:'Nasce o Wrapped Bitcoin, com a BitGo guardando os bitcoins.'},
   {when:'2022',title:'O ano das pontes',text:'Ronin, Wormhole e Nomad perdem mais de US$ 1 bilhão somados.'},
   {when:'ago 2024',title:'WBTC muda de mãos',text:'A guarda do WBTC passa a ser dividida entre a BitGo e a BiT Global, ligada a Justin Sun, e parte do mercado reage.'},
   {when:'set 2024',title:'cbBTC',text:'A Coinbase lança o cbBTC, com ela mesma guardando os bitcoins. Em dois anos ele chega perto do WBTC.'},
   {when:'out–nov 2026',title:'Pausa do tBTC',text:'A Threshold pausa depósitos e resgates do tBTC por 11 dias, e a Aave congela o tBTC como garantia.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'por-que',camada:'entender',title:'Por que embrulhar um bitcoin',sources:[],blocks:[
   {t:'p',text:'Cada rede só entende os próprios tokens. O **bitcoin** vive na rede Bitcoin, que não roda os contratos inteligentes do DeFi. Para usar BTC na Aave ou numa pool do Ethereum, alguém **guarda o bitcoin original** e **emite um token** no Ethereum que vale um BTC. Esse token é um **embrulhado** (wrapped).'},
   {t:'figure',svg:figEmbrulho,caption:'Embrulhar é trocar o bitcoin por um recibo em outra rede. O recibo só vale enquanto o original estiver guardado.',alt:'Um bitcoin na rede Bitcoin fica com quem guarda, que emite um WBTC no Ethereum para uso no DeFi.'},
   {t:'base',text:'O que é uma ponte e por que redes diferentes não conversam sozinhas está no Curso 1, junto com rollups e sidechains.',href:L+'#m2/content',rotulo:'Curso 1 · Módulo 2 · Blockchain'},
   {t:'p',text:'**A pergunta que importa é sempre a mesma: quem guarda o original, e o que acontece se ele falhar?** Se quem guarda perder, roubar ou travar o bitcoin, o token embrulhado perde o lastro, mesmo que continue existindo no Ethereum.'},
   {t:'example',text:'Ana tem 0,5 BTC (cerca de US$ 23.700, com o BTC a US$ 47.400) e quer usar como garantia na Aave, no Ethereum. Ela troca por 0,5 cbBTC na Coinbase e saca para a carteira. O bitcoin dela agora está guardado pela Coinbase; o que ela tem é um recibo. Se um dia a Coinbase não devolvesse, o cbBTC dela deixaria de valer 0,5 BTC.'},
   {t:'summary',text:'Embrulhado é recibo: vale o original enquanto quem guarda devolver quando pedirem.'},
   {t:'terms',terms:['Token embrulhado','Lastro']}
  ]},
  {id:'tres-btc',camada:'entender',title:'WBTC, cbBTC e tBTC: quem guarda cada um',sources:['d4.coingecko'],blocks:[
   {t:'p',text:'Os três principais bitcoins embrulhados valem 1 BTC cada. O que muda é **quem guarda** e **quantos precisam concordar** para mover o bitcoin original:'},
   {t:'interactive',kind:'custodia-btc',caption:'Compare os três: quem guarda, quantos precisam concordar para mover o bitcoin, como resgatar e o risco principal.',alt:'Comparador de custódia: WBTC guardado por duas empresas, cbBTC guardado pela Coinbase e tBTC guardado por 51 de 100 assinantes.'},
   {t:'list',items:[
    ['WBTC.','Guardado pela BitGo e pela BiT Global. É o mais antigo e ainda o maior. A entrada da BiT Global, em 2024, fez parte do mercado desconfiar.'],
    ['cbBTC.','Guardado pela Coinbase, uma empresa de capital aberto nos EUA. Resgate simples para quem tem conta lá. A Coinbase pode bloquear endereços.'],
    ['tBTC.','Guardado por um grupo de assinantes independentes: 51 de 100 precisam concordar. Não depende de uma empresa só, mas é bem menor e já foi pausado.']]},
   {t:'example',text:'Em 09/12/2026 havia cerca de 117 mil WBTC, 107 mil cbBTC e 2,9 mil tBTC negociáveis. Com o BTC a US$ 47.400, o WBTC somava US$ 5,57 bilhões e o cbBTC US$ 5,06 bilhões. Quem empresta BTC na Aave está, na prática, escolhendo em quem confia.'},
   {t:'summary',text:'Todo BTC embrulhado é uma aposta em quem guarda: duas empresas, uma empresa ou um grupo de assinantes.'},
   {t:'terms',terms:['Custodiante','Resgate']}
  ]},
  {id:'weth-usdc',camada:'entender',title:'ETH e WETH; USDC nativo e USDC.e',sources:['d4.circle'],blocks:[
   {t:'p',text:'Nem todo embrulho depende de alguém guardando. Há **dois casos** que aparecem o tempo todo:'},
   {t:'list',items:[
    ['WETH: embrulho sem terceiro.','O ETH é a moeda da rede e não segue o padrão dos outros tokens. O WETH é o mesmo ETH dentro de um contrato que segue o padrão. O contrato guarda o ETH e devolve 1 por 1, a qualquer hora, sem empresa no meio.'],
    ['USDC nativo e USDC.e: o original e a cópia da ponte.','O USDC nativo é emitido pela própria Circle em cada rede. O USDC.e (o "e" vem de bridged) é uma cópia criada por uma ponte, com o USDC verdadeiro guardado nela. Se a ponte falhar, o USDC.e perde o lastro; o nativo, não.']]},
   {t:'p',text:'**Prefira sempre o USDC nativo.** A Circle tem um sistema próprio, o CCTP, que move USDC entre redes queimando numa e emitindo na outra, sem cópia de ponte no meio.'},
   {t:'example',text:'Bruno vê duas pools na Arbitrum: USDC/ETH e USDC.e/ETH. A segunda paga um pouco mais. O que ele precisa saber é que o USDC.e depende da ponte da Arbitrum; se ela falhar, o USDC.e pode valer menos que US$ 1. Para ganhar um pouco a mais, ele estaria aceitando mais um risco.'},
   {t:'summary',text:'WETH é embrulho sem empresa; USDC.e é cópia de ponte. Prefira o USDC nativo, emitido pela Circle.'},
   {t:'terms',terms:['WETH','USDC.e']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'conferir',camada:'fazer',title:'Conferir se o token é o verdadeiro',sources:['d4.coingecko'],blocks:[
   {t:'p',text:'Qualquer um pode criar um token chamado "WBTC" ou "USDC". **O nome e o símbolo não provam nada.** O que identifica um token é o **endereço do contrato**.'},
   {t:'list',title:'Como conferir',items:[
    ['Pegue o endereço numa fonte confiável.','No site oficial do emissor ou na página do token na CoinGecko, na rede certa.'],
    ['Compare com o da carteira ou da pool.','Os primeiros e os últimos caracteres precisam bater. Endereço diferente é outro token, mesmo com o mesmo nome.'],
    ['Desconfie de preço bom demais.','Uma pool de "WBTC" com preço muito abaixo do BTC quase sempre é token falso.']]},
   {t:'example',text:'Carla encontra numa DEX um "cbBTC" vendido a US$ 39.000, quando o BTC está a US$ 47.400. Ela abre a página do cbBTC na CoinGecko, copia o endereço do contrato na Base e compara: não bate. Era um token falso com o mesmo nome. Quem comprasse ficaria com um token sem valor.'},
   {t:'summary',text:'Token se identifica pelo endereço do contrato, nunca pelo nome; confira na fonte oficial, na rede certa.'},
   {t:'terms',terms:['Endereço do contrato','Token embrulhado']}
  ]},
  {id:'ponte',camada:'fazer',title:'Atravessar uma ponte com segurança',sources:['d4.circle'],blocks:[
   {t:'p',text:'Atravessar uma ponte é **confiar no contrato dela** enquanto o dinheiro está no caminho. Siga esta ordem:'},
   {t:'list',items:[
    ['1. Veja se precisa mesmo de ponte.','Muitas corretoras sacam direto na rede de destino (módulo 3). É o caminho mais simples.'],
    ['2. Para USDC, use o caminho nativo.','Pontes e carteiras que usam o CCTP da Circle entregam USDC nativo do outro lado, sem cópia.'],
    ['3. Prefira a ponte oficial ou as grandes.','A ponte oficial da L2 é a mais segura (lenta só na saída, como no módulo 1). Pontes rápidas conhecidas cobram taxa e são práticas.'],
    ['4. Teste com pouco.','Mande US$ 10, confira a chegada e o token recebido (nativo ou cópia), e só então o resto.']]},
   {t:'example',text:'Daniel quer levar 3.000 USDC do Ethereum para a Base. Ele primeiro testa com 10 USDC numa ponte que usa o CCTP e confere na Base: chegou USDC nativo, com o endereço da Circle. Depois manda o resto. Gastou duas taxas, mas não arriscou receber uma cópia ou mandar para o lugar errado.'},
   {t:'summary',text:'Evite a ponte quando der, use o caminho nativo para USDC e teste sempre com pouco.'},
   {t:'terms',terms:['Ponte','CCTP']}
  ]},
  {id:'desembrulhar',camada:'fazer',title:'Desembrulhar: voltar ao original',sources:['d4.threshold'],blocks:[
   {t:'p',text:'Um embrulhado só é bom se **dá para voltar**. Cada um tem o seu caminho:'},
   {t:'list',items:[
    ['WETH para ETH.','Direto no contrato ou em qualquer DEX, a qualquer hora, sem custo além da taxa da rede.'],
    ['cbBTC para BTC.','Deposite o cbBTC na sua conta da Coinbase e saque em bitcoin. Precisa de conta e cadastro.'],
    ['WBTC para BTC.','O resgate direto é feito por empresas credenciadas. Para a maioria das pessoas, o caminho é trocar WBTC por BTC numa corretora ou por outro embrulhado numa DEX.'],
    ['tBTC para BTC.','Pelo aplicativo da Threshold, que libera o bitcoin na sua carteira Bitcoin. Pode ser pausado, como em 2026.']]},
   {t:'example',text:'Elisa quer tirar 0,2 BTC do DeFi. Ela tem cbBTC e conta na Coinbase: deposita, saca em bitcoin e pronto. Se tivesse tBTC entre 30 de outubro e 10 de novembro de 2026, o resgate estaria pausado, e a saída seria vender o tBTC numa pool, talvez com desconto.'},
   {t:'summary',text:'Antes de comprar um embrulhado, saiba como voltar ao original e quem pode travar essa volta.'},
   {t:'terms',terms:['Resgate','Desconto']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'pontes-atacadas',camada:'aprofundar',title:'Pontes: o lugar mais atacado do DeFi',sources:['d4.theblock','d4.fortune'],blocks:[
   {t:'p',text:'Uma ponte junta muito dinheiro num contrato só, o que atrai atacantes. Em 2022, **três ataques a pontes** somaram mais de US$ 1 bilhão:'},
   {t:'figure',svg:figPontes,caption:'Os maiores ataques a pontes de 2022 e a causa de cada um.',alt:'Barras: Ronin 625 milhões de dólares, chaves roubadas; Wormhole 320 milhões, falha no contrato; Nomad 190 milhões, falha copiável.'},
   {t:'list',title:'Três jeitos de uma ponte quebrar',items:[
    ['Chaves roubadas (Ronin).','Poucas chaves controlavam a ponte. O grupo Lazarus conseguiu a maioria delas e sacou cerca de US$ 625 milhões.'],
    ['Falha no contrato (Wormhole).','O atacante emitiu 120 mil wETH na Solana sem depositar ETH nenhum. A Jump Trading repôs o rombo de cerca de US$ 320 milhões.'],
    ['Falha copiável (Nomad).','Um erro deixou qualquer um sacar; centenas de endereços copiaram a transação do primeiro atacante. Saíram cerca de US$ 190 milhões.']]},
   {t:'example',text:'Quem tinha wETH da Wormhole na Solana em fevereiro de 2022 ficou, por algumas horas, com um token sem lastro: 120 mil wETH a mais existiam sem ETH guardado. Só não perdeu porque uma empresa decidiu cobrir o rombo. Isso não é regra.'},
   {t:'summary',text:'Ponte concentra dinheiro e é atacada por chaves, por falha de contrato ou por erro copiável; use o mínimo necessário.'},
   {t:'terms',terms:['Ponte','Lastro']}
  ]},
  {id:'tbtc-pausa',camada:'aprofundar',title:'Estudo de caso: a pausa do tBTC em 2026',sources:['d4.threshold','d4.aave'],blocks:[
   {t:'p',text:'O tBTC é o bitcoin embrulhado **mais descentralizado** dos três, e mesmo assim parou. Entre **30 de outubro e 10 de novembro de 2026**, a Threshold não aceitou depósitos nem resgates, depois de desligar o envio de provas do Bitcoin por segurança.'},
   {t:'data',text:'A Threshold não recebeu depósitos nem resgates de 30/10 a 10/11/2026. A Aave congelou o tBTC na V3 Ethereum Core em 31/10/2026, às 10h01 UTC.',source:'d4.threshold',date:'2026-12-08'},
   {t:'list',title:'O que isso causou',items:[
    ['Sem saída direta.','Quem queria voltar ao bitcoin teve de esperar ou vender o tBTC numa pool.'],
    ['Garantia congelada.','Com o tBTC congelado na Aave, ninguém podia depositar mais nem tomar novos empréstimos com ele; quem já tinha posição seguiu exposto.'],
    ['Lição.','Até um sistema de 51 de 100 assinantes tem um conselho que pode pausar. Descentralizado não é o mesmo que impossível de parar.']]},
   {t:'example',text:'Fábio tinha 1 tBTC como garantia na Aave e queria aumentar a posição em 1º de novembro. Não conseguiu: o tBTC estava congelado. Se o BTC caísse forte naqueles dias, ele também não teria como trazer mais tBTC para se proteger de uma liquidação; teria de usar outra garantia.'},
   {t:'summary',text:'Pausa é risco real até no embrulhado mais descentralizado: trava a saída e pode congelar a garantia no empréstimo.'},
   {t:'terms',terms:['Pausa','Garantia congelada']}
  ]},
  {id:'mercado-btc',camada:'aprofundar',title:'WBTC × cbBTC: a confiança muda de mãos',sources:['d4.coingecko'],blocks:[
   {t:'p',text:'Até 2024, o WBTC era praticamente o único bitcoin embrulhado relevante. Em agosto daquele ano, a guarda passou a ser dividida entre a BitGo e a **BiT Global**, ligada a Justin Sun. Parte do mercado não gostou, e a Coinbase lançou o **cbBTC** em seguida.'},
   {t:'figure',svg:figOferta,caption:'Bitcoins embrulhados em circulação em 09/12/2026. Em dois anos, o cbBTC chegou perto do WBTC.',alt:'Barras: WBTC 117.481, cbBTC 106.881 e tBTC 2.910 em circulação.'},
   {t:'data',text:'Em circulação: 117.481 WBTC (US$ 5,57 bilhões), 106.881 cbBTC (US$ 5,06 bilhões) e 2.910 tBTC negociáveis (US$ 138 milhões), com o BTC perto de US$ 47.400.',source:'d4.coingecko',date:'2026-12-09'},
   {t:'p',text:'**A lição é que a confiança se move rápido.** Protocolos de empréstimo e pools trocaram WBTC por cbBTC em meses. Para quem usa, o que importa é ler quem guarda cada embrulhado e acompanhar se isso muda.'},
   {t:'example',text:'Gabriela tinha 2 WBTC numa pool em 2024. Quando a guarda mudou, ela trocou 1 por cbBTC para não depender de um custodiante só. Não sabia qual dos dois seria mais seguro no futuro; dividir foi o jeito de não apostar tudo numa só empresa.'},
   {t:'summary',text:'A guarda de um embrulhado pode mudar; quem usa precisa acompanhar e, se preciso, dividir entre emissores.'},
   {t:'terms',terms:['Custodiante','Token embrulhado']}
  ]}
 ],
 quiz:[
  ['O que garante que 1 WBTC vale 1 BTC?',['A rede Ethereum','Um bitcoin guardado por quem emitiu, devolvido quando pedirem','O preço da pool','Nada, é só um nome'],1,'Embrulhado é recibo: vale enquanto o bitcoin original estiver guardado e for devolvido.'],
  ['Quem guarda o bitcoin do cbBTC?',['A Coinbase','51 de 100 assinantes','A BitGo e a BiT Global','A rede Ethereum'],0,'O cbBTC é guardado pela própria Coinbase.'],
  ['Por que preferir o USDC nativo ao USDC.e?',['Porque rende mais','Porque é mais barato','Porque é obrigatório','Porque o USDC.e depende da ponte que o criou e pode perder o lastro'],3,'O USDC.e é uma cópia guardada numa ponte; o nativo é emitido pela Circle.'],
  ['Você acha um "WBTC" a US$ 30.000 com o BTC a US$ 47.400. O que fazer primeiro?',['Comprar rápido','Conferir o endereço do contrato na fonte oficial','Avisar os amigos','Vender BTC'],1,'O nome não prova nada; endereço diferente é outro token, quase sempre falso.'],
  ['O que derrubou a ponte Ronin em 2022?',['Uma falha copiável','Um erro de preço','Chaves dos validadores roubadas','Uma pausa do conselho'],2,'O grupo Lazarus conseguiu a maioria das chaves que controlavam a ponte.'],
  ['O que a pausa do tBTC em 2026 ensina?',['Que o tBTC acabou','Que só empresas pausam','Que pausa não afeta o DeFi','Que até o embrulhado mais descentralizado pode parar e congelar a garantia'],3,'Depósitos e resgates pararam por 11 dias, e a Aave congelou o tBTC.']
 ],
 sources:{
  'd4.coingecko':['CoinGecko · Wrapped Bitcoin, cbBTC e tBTC','https://www.coingecko.com/en/coins/wrapped-bitcoin','Oferta em circulação e valor de mercado dos três; consultado em 09/12/2026.'],
  'd4.circle':['Circle · Cross-Chain Transfer Protocol (CCTP)','https://www.circle.com/cross-chain-transfer-protocol','Como o USDC nativo é movido entre redes, queimando numa e emitindo na outra.'],
  'd4.threshold':['Threshold · Post-mortem: the tBTC bridge pause','https://www.threshold.network/blog/post-mortem-the-tbtc-bridge-pause','Depósitos e resgates parados de 30/10 a 10/11/2026; publicado em 18/11/2026.'],
  'd4.aave':['Aave Governance · tBTC Mint & Redeem Pause: Aave’s Response','https://governance.aave.com/t/tbtc-mint-redeem-pause-aaves-response/25965','Congelamento do tBTC na V3 Ethereum Core em 31/10/2026.'],
  'd4.theblock':['The Block · The biggest crypto hacks of 2022','https://www.theblock.co/post/196941/the-biggest-crypto-hacks-of-2022','Ronin, Wormhole e Nomad.'],
  'd4.fortune':['Fortune · 5 biggest crypto hacks of 2022','https://fortune.com/crypto/2022/12/30/5-biggest-crypto-hacks-2022','Valores e causas dos ataques às pontes.']
 },
 glossary:[
  ['Token embrulhado','Token que representa, em outra rede, um ativo guardado por alguém, como o WBTC para o BTC.'],
  ['Lastro','O ativo real guardado que garante o valor de um token.'],
  ['Custodiante','Quem guarda o ativo original de um token embrulhado ou de um cliente.'],
  ['Resgate','Devolver o token embrulhado e receber o ativo original.'],
  ['WETH','ETH dentro de um contrato que segue o padrão dos tokens; troca 1 por 1, sem empresa no meio.'],
  ['USDC.e','Cópia do USDC criada por uma ponte; depende da ponte para valer US$ 1.'],
  ['Endereço do contrato','O identificador único de um token numa rede; nome e símbolo podem ser copiados.'],
  ['Ponte','Sistema que leva ativos de uma rede para outra, guardando de um lado e emitindo do outro.'],
  ['CCTP','Sistema da Circle que move USDC nativo entre redes, queimando numa e emitindo na outra.'],
  ['Desconto','Quando um token embrulhado é negociado abaixo do valor do original, por medo ou falta de saída.'],
  ['Pausa','Parada temporária de um contrato ou serviço, decidida por quem tem esse poder.'],
  ['Garantia congelada','Ativo que o protocolo de empréstimo deixou de aceitar para novos depósitos e empréstimos.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d4={html(){return roteiro(1,'Quem guarda o seu bitcoin','https://www.coingecko.com/en/coins/coinbase-wrapped-btc','a página do cbBTC na CoinGecko',
  ['Abra as páginas do WBTC, do cbBTC e do tBTC na CoinGecko.','Anote a oferta em circulação de cada um e compare com a figura da aula 09 (09/12/2026).','Na seção de contratos, copie o endereço do cbBTC na Base.','Procure "cbBTC" numa DEX da Base e confira se o endereço do token na pool bate.'],
  'se você fosse depositar 1 BTC como garantia, dividiria entre dois embrulhados? Quais e por quê?')
 +roteiro(2,'Pools com BTC embrulhado no Scanner','../../../../Ferramentas/scanner-pools/index.html','o Scanner de Pools',
  ['Abra o Scanner de Pools e busque por "BTC".','Separe as pools com WBTC, cbBTC e tBTC.','Compare o volume e a nota de cada uma.','Veja se há pools de dois embrulhados entre si (como WBTC/cbBTC) e pense no que elas apostam.'],
  'uma pool WBTC/cbBTC é quase sem risco de preço. Qual risco sobra?');}};
})();
