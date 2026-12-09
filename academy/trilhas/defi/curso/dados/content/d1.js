/* Curso 3 · Módulo 1: Redes (06/12/2026). Formato do Curso 1, aulas em três
   camadas. Taxas lidas nos rastreadores de cada rede em 06/12/2026, 15h26 UTC
   (Etherscan, Basescan, Arbiscan, BscScan); segurança das L2 na L2BEAT
   (ethbeat.org); valor depositado na DefiLlama. O interativo "cinco-redes"
   mora em dados/interativos-defi.js; os quadros, em dados/quadros.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';
const seta=(x1,y1,x2,y2,cor)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+cor+'" stroke-width="2" marker-end="url(#d1-seta)"/>';
const defs='<defs><marker id="d1-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="'+C.mudo+'"/></marker></defs>';

/* Como uma L2 funciona: muitas transações viram um lote publicado no Ethereum. */
const figL2='<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" '+F+'>'+defs
 +[0,1,2,3,4].map(i=>ret(16,14+i*36,120,28,C.ciano,7)+tx(76,33+i*36,'troca '+(i+1),13,C.texto,600)).join('')
 +[0,1,2,3,4].map(i=>seta(138,28+i*36,222,104,C.linha)).join('')
 +ret(226,74,170,60,C.ciano)+tx(311,99,'Sequenciador da L2',14,C.texto,700)+tx(311,119,'ordena e junta tudo',12,C.mudo)
 +seta(398,104,452,104,C.mudo)
 +ret(456,64,168,80,C.azul)+tx(540,92,'Ethereum (L1)',14,C.texto,700)+tx(540,112,'recebe um lote só',12,C.mudo)+tx(540,130,'e guarda os dados',12,C.mudo)
 +tx(320,214,'Cada troca custa uma fração de centavo porque o lote divide a taxa do Ethereum entre todos.',12,C.mudo)
 +tx(320,234,'Se o sequenciador mentir, qualquer pessoa pode contestar no Ethereum durante a janela de contestação.',12,C.mudo)+'</svg>';

/* Quanto tempo leva para sair de uma L2 até o Ethereum (L2BEAT, 06/12/2026). */
const saidas=[['Ponte oficial · Base','cerca de 5 dias',5,C.ciano],['Ponte oficial · Arbitrum','6 dias e 8 horas',6.33,C.azul],['Ponte rápida (ex.: Across)','minutos, pagando taxa',0.05,C.verde],['Corretora que aceita a L2','o tempo do saque dela',0.2,C.ambar]];
const figSaida='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +saidas.map(([n,t,d,cor],i)=>{const y=12+i*42,w=Math.max(6,Math.round(d*56));return tx(196,y+21,n,13,C.texto,600,'end')+'<rect x="206" y="'+(y+6)+'" width="'+w+'" height="22" rx="5" fill="'+cor+'" opacity="0.75"/>'+tx(214+w,y+22,t,13,C.mudo,0,'start');}).join('')
 +tx(320,196,'Entrar numa L2 pela ponte oficial leva poucos minutos; sair por ela é que demora. Fonte: L2BEAT, 06/12/2026.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/', FER='../../../../Ferramentas/';

AcademyContent.register({
 id:'d1',
 title:'Redes',
 icon:'network',
 summary:'Ethereum, Base, Arbitrum, Solana e BNB Chain: quanto custa, quanto demora, quem valida e como sair de uma L2.',
 minutes:60,
 goals:[
  'Dizer o que uma rede faz por você: registrar, cobrar a taxa e confirmar',
  'Separar L1 de L2 e explicar por que a L2 é mais barata',
  'Comparar Ethereum, Base, Arbitrum, Solana e BNB Chain pela taxa, tempo e quem valida',
  'Escolher a rede de uma operação e saber como sair dela'
 ],
 history:{
  intro:'Cada rede nasceu para resolver um problema da anterior. O Ethereum trouxe os contratos; as L2 e as redes rápidas vieram baratear o uso. Em 2026, quase todas mudaram o motor.',
  timeline:[
   {when:'jul 2015',title:'Ethereum',text:'Começa a rede que roda contratos. Quase todo o DeFi nasce nela.'},
   {when:'2020',title:'Solana e BNB Chain',text:'A Solana entra no ar em março e a Binance Smart Chain, hoje BNB Chain, em setembro: blocos rápidos e taxas de centavos.'},
   {when:'2021–2023',title:'As L2',text:'A Arbitrum One abre em 2021 e a Base, da Coinbase, em 2023. Elas registram as transações no Ethereum, mas cobram muito menos.'},
   {when:'14 jan 2026',title:'BNB Chain mais rápida',text:'A atualização Fermi reduz o bloco da BNB Chain para 0,45 segundo.'},
   {when:'21 out 2026',title:'Alpenglow na Solana',text:'A Solana troca o sistema de votação dos validadores. A meta é confirmar uma transação em cerca de 0,15 segundo.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'o-que-e-rede',camada:'entender',title:'O que a rede faz por você',sources:['d1.eth-pos','d1.llama-redes'],blocks:[
   {t:'p',text:'Toda operação de DeFi acontece numa **rede**: a [blockchain](../../../nivel-1/#m2/content) onde está o contrato inteligente que você usa. Ela faz **três coisas** por você:'},
   {t:'list',items:[
    ['Registra.','Grava a operação num livro público que ninguém apaga nem altera.'],
    ['Cobra uma taxa.','Para registrar, cobra uma taxa paga na moeda da própria rede: ETH, SOL ou BNB.'],
    ['Confirma.','Depois de um tempo, a operação fica definitiva e não volta mais atrás. Esse momento se chama finalidade.']]},
   {t:'p',text:'Quem faz esse trabalho são os **validadores**: computadores que conferem as transações, montam os blocos e votam se eles valem. **Quanto mais validadores independentes, mais difícil alguém travar ou mudar a rede.**'},
   {t:'base',text:'Blocos, validadores e consenso são explicados do zero no Curso 1, com uma cadeia de blocos que você mesmo pode quebrar.',href:'../../../nivel-1/#m2/content',rotulo:'Curso 1 · Módulo 2 · Blockchain'},
   {t:'list',title:'As redes diferem em quatro pontos',items:[
    ['Quanto custa.','A taxa de cada operação.'],
    ['Quanto demora.','O tempo até a operação ficar definitiva.'],
    ['Quem valida.','Quantos validadores existem e quem são.'],
    ['Quanto DeFi já existe lá.','Quanto dinheiro está depositado e quantos protocolos rodam na rede.']]},
   {t:'p',text:'**Não existe rede melhor em tudo.** Este módulo mostra o que cada uma troca pelo quê.'},
   {t:'analogy',text:'A rede é o cartório. Ela registra o contrato, cobra o selo e, depois de carimbado, ninguém desfaz. Há cartórios caros e muito conferidos, e cartórios baratos e rápidos com menos gente conferindo.'},
   {t:'example',text:'Você deposita 500 USDC na Aave pela rede Base. A Base registra o depósito, cobra uma fração de centavo em ETH e confirma em segundos. Se você fizesse o mesmo depósito pela rede Ethereum, o contrato da Aave seria outro, a taxa seria maior e a confirmação final levaria uns 13 minutos.'},
   {t:'summary',text:'A rede registra, cobra e confirma; as redes diferem em custo, tempo, quem valida e quanto DeFi já existe nelas.'},
   {t:'terms',terms:['Validador','Finalidade']}
  ]},
  {id:'l1-l2',camada:'entender',title:'L1 e L2: a rede e o anexo dela',sources:['d1.l2beat-base','d1.l2beat-arb'],blocks:[
   {t:'p',text:'Uma **L1** (camada 1) é uma rede independente, com os próprios validadores: Ethereum, Solana e BNB Chain são L1. Uma **L2** (camada 2) roda por cima de uma L1 e usa a segurança dela: Base e Arbitrum são L2 do Ethereum.'},
   {t:'p',text:'A L2 recebe as transações, coloca em ordem e manda para o Ethereum **um lote só**, com os dados de todas elas. A taxa do Ethereum é dividida entre milhares de pessoas, e por isso cada uma paga uma fração de centavo. Esse tipo de L2 se chama **rollup**.'},
   {t:'figure',svg:figL2,caption:'Muitas trocas na L2 viram um lote publicado no Ethereum. O Ethereum guarda os dados e serve de juiz se alguém contestar.',alt:'Cinco trocas entram no sequenciador da L2, que as junta e envia um único lote para o Ethereum.'},
   {t:'base',text:'Rollups, sidechains e pontes aparecem pela primeira vez no Curso 1, com um desenho das camadas.',href:'../../../nivel-1/#m2/content',rotulo:'Curso 1 · Módulo 2 · Blockchain'},
   {t:'p',text:'**O preço disso é confiar em quem ordena as transações**, o **sequenciador**. Na Base e na Arbitrum há um sequenciador só. Se ele mentir sobre um saldo, qualquer pessoa pode provar o erro no Ethereum durante a **janela de contestação**, que dura dias. Por isso sair de uma L2 pela ponte oficial demora.'},
   {t:'example',text:'Mil pessoas fazem uma troca na Base no mesmo minuto. Em vez de mil registros no Ethereum, a Base publica um lote com as mil. Se publicar esse lote custa US$ 1 no Ethereum, cada pessoa paga perto de US$ 0,001, que é exatamente o custo de uma troca na Base em 06/12/2026.'},
   {t:'summary',text:'A L1 tem segurança própria; a L2 empresta a do Ethereum e divide a taxa dele entre muita gente, em troca de confiar no sequenciador.'},
   {t:'terms',terms:['L1','L2','Rollup']}
  ]},
  {id:'cinco-redes',camada:'entender',title:'A mesma troca em cinco redes',sources:['d1.etherscan','d1.basescan','d1.arbiscan','d1.bscscan','d1.solana-taxas','d1.coingecko-sol'],blocks:[
   {t:'p',text:'Imagine a mesma troca, de USDC por outra moeda, feita em cinco redes no mesmo instante. Os números abaixo são **a taxa da rede** lida nos rastreadores de cada uma em 6 de dezembro de 2026, às 15h26 (UTC). A taxa da pool, que vai para quem forneceu liquidez, é cobrada à parte e é igual em qualquer rede.'},
   {t:'interactive',kind:'cinco-redes',caption:'Escolha o tamanho da troca para ver quanto a taxa da rede pesa em cada uma. Clique numa rede para ver o tempo, quem valida e quanto DeFi ela tem.',alt:'Barras com o custo da taxa da rede em Ethereum, Base, Arbitrum, Solana e BNB Chain, como porcentagem de uma troca de 20, 200 ou 2.000 dólares, e um quadro com os dados da rede escolhida.'},
   {t:'data',text:'Custo de uma troca: Ethereum US$ 0,12 (gás a 0,23 gwei, a fração mínima do ETH usada para medir o gás; ETH a US$ 1.432,50); Arbitrum US$ 0,006; BNB Chain US$ 0,005; Base US$ 0,001. Na Solana, a taxa base é 0,000005 SOL por assinatura, cerca de US$ 0,0003 com o SOL a US$ 61,65.',source:'d1.etherscan',date:'2026-12-06'},
   {t:'p',text:'Essas taxas mudam a cada minuto. No Ethereum, um dia de muita procura pode multiplicar o custo, e já houve épocas em que uma troca custava dezenas de dólares. Antes de uma operação grande, confira o rastreador da rede.'},
   {t:'example',text:'Uma troca de US$ 20 no Ethereum paga US$ 0,12 de taxa da rede: 0,6% do valor, só para registrar. A mesma troca na Base paga US$ 0,001, ou 0,005%. Em US$ 2.000 a diferença some: 0,006% no Ethereum. Taxa fixa pesa nas operações pequenas.'},
   {t:'summary',text:'Em dezembro de 2026 as cinco redes cobram menos de 15 centavos por troca; a diferença importa nas operações pequenas e nos dias cheios.'},
   {t:'terms',terms:['Tempo de bloco','Finalidade']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'escolher-rede',camada:'fazer',title:'Escolher a rede de uma operação',sources:['d1.llama-redes','d1.etherscan'],blocks:[
   {t:'p',text:'Antes de escolher a rede, responda **quatro perguntas, nesta ordem**:'},
   {t:'list',items:[
    ['1. O protocolo que eu quero existe nessa rede?','A Kamino só existe na Solana; a Aave existe no Ethereum, na Base, na Arbitrum e em outras.'],
    ['2. Tem liquidez?','Liquidez é quanto dinheiro há na pool. Pool rasa cobra caro no preço da troca, não na taxa.'],
    ['3. Quanto a taxa pesa?','Divida a taxa pelo valor da operação. US$ 0,12 em US$ 20 é 0,6%; em US$ 2.000, quase nada.'],
    ['4. Como eu saio?','A corretora que você usa precisa aceitar saques e depósitos nessa rede. Sem isso, sair fica caro e lento.']]},
   {t:'p',text:'**A taxa costuma ser a última pergunta, não a primeira.** Uma rede barata sem o protocolo certo, ou com pouco dinheiro na pool, sai mais cara no fim.'},
   {t:'example',text:'Bruno tem US$ 300 e quer render em USDC na Aave. Pelo Ethereum, depósito e aprovação custariam uns US$ 0,20 de taxa hoje (0,07%), mas num dia cheio poderiam custar vários dólares. Pela Base, menos de 1 centavo, e a corretora dele saca USDC direto na Base. Ele escolhe a Base. Com US$ 50.000, a taxa deixaria de pesar, e o Ethereum, onde a Aave tem mais dinheiro, voltaria a ser opção.'},
   {t:'summary',text:'Primeiro o protocolo e a liquidez, depois a taxa em relação ao valor, e sempre o caminho de saída.'},
   {t:'terms',terms:['Liquidez','Gás']}
  ]},
  {id:'gas-na-pratica',camada:'fazer',title:'Pagar a taxa: a moeda de cada rede',sources:['d1.solana-taxas','d1.etherscan'],blocks:[
   {t:'p',text:'**Toda rede cobra a taxa na moeda dela**, não no token que você está movendo. Essa taxa se chama **gás**:'},
   {t:'list',items:[
    ['Ethereum, Base e Arbitrum:','a taxa é paga em ETH.'],
    ['Solana:','a taxa é paga em SOL.'],
    ['BNB Chain:','a taxa é paga em BNB.']]},
   {t:'p',text:'**Sem um pouco dessa moeda na carteira, nada sai do lugar**, nem os seus USDC.'},
   {t:'p',text:'A taxa tem duas partes. A **taxa base** é o preço mínimo do momento. A **taxa de prioridade** é uma gorjeta para passar na frente quando a rede está cheia; a carteira sugere um valor, e você raramente precisa mexer.'},
   {t:'p',text:'**Regra prática:** ao mandar tokens para uma rede nova, mande junto uma pequena quantia da moeda da rede. Na Solana, guarde também um pouco de SOL a mais, porque cada token novo na carteira pede uma pequena reserva.'},
   {t:'example',text:'Carla saca 1.000 USDC da corretora para a Base e tenta depositar na Aave. A carteira avisa: "saldo de ETH insuficiente". Os USDC estão lá, mas ela não tem como pagar a taxa. Ela volta à corretora, saca US$ 5 em ETH na Base e faz o depósito. Esses US$ 5 pagam centenas de operações na Base.'},
   {t:'summary',text:'Leve sempre um pouco da moeda da rede: ETH no Ethereum, na Base e na Arbitrum, SOL na Solana, BNB na BNB Chain.'},
   {t:'terms',terms:['Gás','Taxa de prioridade']}
  ]},
  {id:'sair-da-l2',camada:'fazer',title:'Como sair de uma L2',sources:['d1.l2beat-base','d1.l2beat-arb'],blocks:[
   {t:'p',text:'Para tirar dinheiro de uma L2 há **três caminhos**:'},
   {t:'list',items:[
    ['Ponte oficial.','A própria L2 devolve seus fundos no Ethereum, mas só depois da janela de contestação: cerca de 5 dias na Base e 6 dias e 8 horas na Arbitrum. É o caminho mais seguro e o mais lento.'],
    ['Ponte rápida.','Um serviço como o Across paga você no Ethereum em minutos e fica com seus fundos na L2, cobrando uma taxa. Você passa a confiar também nesse serviço.'],
    ['Corretora.','Se a sua corretora aceita depósitos na L2, você manda direto para lá e saca em reais no mesmo dia.']]},
   {t:'figure',svg:figSaida,caption:'Tempo para tirar o dinheiro de uma L2. A ponte oficial é a mais segura e a mais lenta; as outras duas trocam tempo por confiança em mais alguém.',alt:'Barras: ponte oficial da Base, cerca de 5 dias; ponte oficial da Arbitrum, 6 dias e 8 horas; ponte rápida, minutos; corretora, o tempo do saque dela.'},
   {t:'data',text:'A Base tem janela de contestação de 5 dias; a Arbitrum One, de 6 dias e 8 horas. As duas são rollups otimistas (aceitam o lote de transações e só conferem se alguém contestar), no Estágio 1 da L2BEAT.',source:'d1.l2beat-base',date:'2026-12-06'},
   {t:'example',text:'Daniel tem 2.000 USDC na Arbitrum e quer reais até amanhã. Pela ponte oficial, o dinheiro só chega ao Ethereum em mais de 6 dias. Ele confere que a corretora dele aceita USDC na Arbitrum, manda direto para ela e saca no mesmo dia. A ponte oficial fica para quando não houver outro caminho.'},
   {t:'summary',text:'Entrar numa L2 é rápido; sair pela ponte oficial leva dias. Para pressa, corretora que aceita a rede ou ponte rápida, com taxa.'},
   {t:'terms',terms:['Ponte oficial','Ponte rápida','Janela de contestação']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'quem-valida',camada:'aprofundar',title:'Quem valida cada rede',sources:['d1.glassnode','d1.blockworks-sol','d1.bnb-fermi','d1.l2beat-base','d1.l2beat-arb'],blocks:[
   {t:'p',text:'**"Descentralizado" não é sim ou não:** depende de quantos validam, de quem são e de quanto custa entrar. Nas L1, quem valida deixa moeda travada como garantia, o **staking**, e pode perdê-la se trapacear. Nas L2, um **sequenciador** ordena tudo, e o Ethereum é o juiz.'},
   {t:'table',caption:'Quem valida, em 2026',headers:['Rede','Quem produz os blocos','Quantos'],rows:[['Ethereum','validadores com ETH em staking (mínimo de 32 ETH)','cerca de 950 mil'],['Solana','validadores com SOL em staking','menos de 800'],['BNB Chain','validadores eleitos por quem faz staking de BNB','poucas dezenas'],['Base','sequenciador da Base (Coinbase)','1'],['Arbitrum One','sequenciador da Offchain Labs','1']]},
   {t:'p',text:'**Menos validadores deixam a rede mais rápida**, porque menos computadores precisam combinar cada bloco. É por isso que a BNB Chain fecha um bloco a cada 0,45 segundo. O custo é que poucos participantes conseguem, juntos, travar ou censurar a rede com mais facilidade.'},
   {t:'example',text:'Para travar a confirmação final do Ethereum, seria preciso controlar um terço do ETH em staking, distribuído em centenas de milhares de validadores. Na BNB Chain, bastaria um acordo entre poucas dezenas de validadores conhecidos. Na Base, o sequenciador pode parar sozinho; o que ele não consegue é roubar, porque o Ethereum permite contestar e forçar a saída.'},
   {t:'summary',text:'Mais validadores trazem mais resistência e menos velocidade; numa L2, o sequenciador único é o ponto fraco, e o Ethereum é a rede de proteção.'},
   {t:'terms',terms:['Validador','Sequenciador']}
  ]},
  {id:'seguranca-l2',camada:'aprofundar',title:'Quanto confiar numa L2: os estágios',sources:['d1.l2beat-base','d1.l2beat-arb'],blocks:[
   {t:'p',text:'A L2BEAT, um site independente que audita as L2, classifica cada uma em **três estágios**:'},
   {t:'list',items:[
    ['Estágio 0.','A equipe ainda controla tudo e pode mudar as regras, inclusive o contrato onde está o seu dinheiro.'],
    ['Estágio 1.','As provas funcionam e qualquer um pode contestar um erro, mas um conselho de segurança ainda pode intervir em emergências.'],
    ['Estágio 2.','Só o código manda. Nem a equipe nem um conselho conseguem mudar as regras sem aviso.']]},
   {t:'p',text:'**Base e Arbitrum One estão no Estágio 1.** Nas duas, se o sequenciador ignorar sua transação, você pode enviá-la direto pelo Ethereum, a **transação forçada**: a L2 é obrigada a incluí-la em até 12 horas na Base e em até 1 dia na Arbitrum.'},
   {t:'data',text:'Base: Estágio 1, janela de 5 dias, transação forçada em até 12 h, US$ 12,18 bilhões protegidos. Arbitrum One: Estágio 1, janela de 6 dias e 8 horas, transação forçada em até 1 dia, US$ 7,53 bilhões protegidos.',source:'d1.l2beat-base',date:'2026-12-06'},
   {t:'example',text:'Elisa tem 3 ETH na Arbitrum e o sequenciador para por um dia inteiro. Ela não perde nada: pode enviar a saída pelo contrato da Arbitrum no Ethereum, pagando a taxa do Ethereum, e a rede é obrigada a processar. Numa L2 no Estágio 0, a equipe poderia simplesmente mudar o contrato.'},
   {t:'summary',text:'Antes de deixar dinheiro numa L2, veja o estágio dela na L2BEAT: Estágio 1 já garante contestar e forçar a saída.'},
   {t:'terms',terms:['Estágio de uma L2','Transação forçada']}
  ]},
  {id:'dinheiro-por-rede',camada:'aprofundar',title:'Taxa baixa não basta: onde o DeFi está',sources:['d1.llama-redes','d1.etherscan','d1.basescan','d1.arbiscan','d1.bscscan'],blocks:[
   {t:'p',text:'**Se só a taxa importasse, todo o DeFi estaria nas redes mais baratas.** Não está: o Ethereum, a mais cara das cinco, tem mais da metade do dinheiro. Quem deposita muito quer **três coisas**:'},
   {t:'list',items:[['Liquidez.','Dinheiro suficiente nas pools para entrar e sair sem mexer no preço.'],['Histórico.','Protocolos com anos no ar sem perder o dinheiro dos usuários.'],['Rede difícil de parar.','Muitos validadores independentes, como no Ethereum.']]},
   {t:'table',caption:'Valor depositado e custo de uma troca, em 06/12/2026',headers:['Rede','Valor depositado','Uma troca'],rows:[['Ethereum','US$ 31,77 bi','US$ 0,12'],['Solana','US$ 4,12 bi','a partir de US$ 0,0003'],['Base','US$ 3,57 bi','US$ 0,001'],['BNB Chain','US$ 3,55 bi','US$ 0,005'],['Arbitrum One','US$ 1,03 bi','US$ 0,006']]},
   {t:'list',title:'Cada rede tem seu público',items:[
    ['Solana:','trocas rápidas e memecoins (tokens de piada, sem uso além da aposta).'],
    ['Base:','cresceu com os usuários da Coinbase.'],
    ['BNB Chain:','cresceu com os usuários da Binance.'],
    ['Tron:','fora da tabela, tem US$ 3,69 bilhões, quase todos ligados a transferências de USDT.'],
    ['Hyperliquid:','US$ 2,17 bilhões, uma rede feita para perpétuos, tema do módulo 11.']]},
   {t:'example',text:'Um fundo quer depositar US$ 20 milhões em USDC. Na Arbitrum, uma pool com US$ 5 milhões não aguenta a entrada sem mexer o preço. No Ethereum, a taxa de US$ 0,12 é irrelevante para esse valor, e as pools e cofres de empréstimo têm bilhões. A rede mais cara é a mais barata para ele.'},
   {t:'summary',text:'Liquidez, histórico e segurança atraem o dinheiro grande para o Ethereum; as outras redes ganham no custo e no público próprio.'},
   {t:'terms',terms:['Liquidez','L2']}
  ]}
 ],
 quiz:[
  ['Por que uma troca na Base custa uma fração de centavo?',['Porque a Base divide a taxa de publicar um lote no Ethereum entre milhares de transações','Porque a Base não cobra taxa','Porque a Coinbase paga a taxa','Porque a Base não registra nada no Ethereum'],0,'A L2 junta muitas transações num lote só e divide o custo do Ethereum entre todas.'],
  ['Carla tem USDC na Base e não consegue depositar na Aave. O que falta?',['Mais USDC','Aprovação da corretora','Um cadastro na Aave','ETH para pagar a taxa da rede'],3,'Na Base a taxa é paga em ETH. Sem um pouco de ETH, nenhum token sai do lugar.'],
  ['Você precisa de reais amanhã e tem USDC na Arbitrum. Qual caminho é o mais indicado?',['Ponte oficial, que leva 6 dias e 8 horas','Mandar para uma corretora que aceite USDC na Arbitrum','Esperar a janela de contestação','Trocar de carteira'],1,'A ponte oficial demora por causa da janela de contestação. Se a corretora aceita a rede, o saque sai no mesmo dia.'],
  ['Uma troca de US$ 20 custa US$ 0,12 de taxa no Ethereum. Quanto isso pesa?',['0,006%','0,06%','0,6%','6%'],2,'0,12 ÷ 20 = 0,006, ou seja, 0,6% do valor só de taxa da rede.'],
  ['O que a transação forçada garante numa L2 no Estágio 1?',['Que você pode enviar sua transação pelo Ethereum se o sequenciador a ignorar','Que a taxa nunca sobe','Que o saque leva minutos','Que o sequenciador nunca para'],0,'Se o sequenciador censurar, você manda pelo Ethereum e a L2 é obrigada a incluir: até 12 h na Base e 1 dia na Arbitrum.'],
  ['Por que o Ethereum tem mais da metade do DeFi, mesmo sendo a rede mais cara das cinco?',['Porque é a única com contratos','Porque a taxa dele é a menor','Porque é obrigatório usar o Ethereum','Porque tem mais liquidez, mais histórico e é a mais difícil de parar'],3,'Para quem deposita muito, a taxa pesa pouco; liquidez e segurança pesam mais.']
 ],
 sources:{
  'd1.etherscan':['Etherscan · Gas Tracker','https://etherscan.io/gastracker','Gás e custo de uma troca no Ethereum; lido em 06/12/2026, 15h26 UTC.'],
  'd1.basescan':['Basescan · Gas Tracker','https://basescan.org/gastracker','Gás e custo de uma troca na Base; lido em 06/12/2026, 15h26 UTC.'],
  'd1.arbiscan':['Arbiscan · Gas Tracker','https://arbiscan.io/gastracker','Gás e custo de uma troca na Arbitrum One; lido em 06/12/2026, 15h26 UTC.'],
  'd1.bscscan':['BscScan · Gas Tracker','https://bscscan.com/gastracker','Gás e custo de uma troca na BNB Chain; lido em 06/12/2026, 15h26 UTC.'],
  'd1.solana-taxas':['Solana · Transaction Fees','https://solana.com/docs/core/fees','Taxa base de 5.000 lamports por assinatura e taxa de prioridade.'],
  'd1.coingecko-sol':['CoinGecko · Solana','https://www.coingecko.com/en/coins/solana','Preço do SOL em 06/12/2026.'],
  'd1.l2beat-base':['L2BEAT · Base','https://l2beat.com/scaling/projects/base','Estágio, sequenciador, janela de contestação e transação forçada da Base; consultado em 06/12/2026.'],
  'd1.l2beat-arb':['L2BEAT · Arbitrum One','https://l2beat.com/scaling/projects/arbitrum','Estágio, sequenciador, janela de contestação e transação forçada da Arbitrum One; consultado em 06/12/2026.'],
  'd1.eth-pos':['ethereum.org · Proof-of-stake','https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/','Blocos de 12 segundos e finalidade depois de duas épocas, cerca de 13 minutos.'],
  'd1.bnb-fermi':['BNB Chain · Fermi Hard Fork','https://www.bnbchain.org/en/blog/fermi-hard-fork-accelerates-bsc-to-0-45-second-block-times','Blocos de 0,45 segundo e finalidade perto de 1 segundo, desde janeiro de 2026.'],
  'd1.alpenglow':['Solana · Alpenglow','https://solana.com/upgrades/alpenglow','Novo sistema de votação, ativo desde 21/10/2026; meta de confirmação em cerca de 150 ms.'],
  'd1.glassnode':['Glassnode · Ethereum active validators','https://studio.glassnode.com/charts/eth2.ActiveValidatorsCount?a=ETH','Cerca de 950 mil validadores ativos em março de 2026.'],
  'd1.blockworks-sol':['Blockworks · Solana validator count','https://blockworks.com/analytics/solana/solana-supply-staking-and-validators/solana-validator-count','Validadores da Solana abaixo de 800 no início de 2026.'],
  'd1.llama-redes':['DefiLlama · Chains','https://defillama.com/chains','Valor depositado por rede; consultado em 06/12/2026.']
 },
 glossary:[
  ['Validador','Computador que confere transações, monta blocos e vota se eles valem, com moeda em staking como garantia.'],
  ['Finalidade','O momento em que uma transação não pode mais ser desfeita.'],
  ['Tempo de bloco','Intervalo entre um bloco e o seguinte; diz quanto demora a primeira confirmação.'],
  ['L1','Camada 1: rede independente, com validadores próprios. Ex.: Ethereum, Solana, BNB Chain.'],
  ['L2','Camada 2: rede que roda sobre uma L1 e usa a segurança dela. Ex.: Base, Arbitrum.'],
  ['Rollup','L2 que junta muitas transações num lote e publica os dados na L1.'],
  ['Sequenciador','Quem recebe e ordena as transações numa L2.'],
  ['Gás','A taxa paga à rede por uma transação, cobrada na moeda da rede.'],
  ['Taxa de prioridade','Gorjeta somada à taxa base para passar na frente quando a rede está cheia.'],
  ['Liquidez','Quanto dinheiro há numa pool ou mercado; muita liquidez deixa entrar e sair sem mexer o preço.'],
  ['Ponte oficial','Caminho da própria L2 para levar fundos de volta à L1; seguro, mas espera a janela de contestação.'],
  ['Ponte rápida','Serviço que paga você na outra rede em minutos e fica com seus fundos, cobrando taxa.'],
  ['Janela de contestação','Prazo em que qualquer um pode provar, na L1, que a L2 publicou algo errado.'],
  ['Estágio de uma L2','Classificação da L2BEAT (0, 1 ou 2) de quanto a L2 depende da equipe que a criou.'],
  ['Transação forçada','Transação enviada direto pela L1 que a L2 é obrigada a incluir, mesmo contra o sequenciador.']
 ]
});

/* Aba Laboratórios: roteiros com dado real. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d1={html(){return roteiro(1,'As cinco redes no Mercado','../../../../mercado/index.html?aba=defi','o Mercado · DeFi',
  ['Abra a aba DeFi do Mercado e encontre Ethereum, Solana, Base, BNB Chain e Arbitrum.','Anote o valor depositado de cada uma.','Compare com a tabela da aula 09 (dados de 06/12/2026): alguma rede subiu ou caiu de posição?','Some as quatro menores e compare com o Ethereum.'],
  'se a taxa do Ethereum subir dez vezes amanhã, quem sai primeiro: quem tem US$ 100 ou quem tem US$ 1 milhão?')
 +roteiro(2,'Quanto a taxa pesa na sua operação','https://etherscan.io/gastracker','o rastreador do Ethereum',
  ['Abra o rastreador de taxas do Ethereum e anote o custo de uma troca ("Swap").','Faça o mesmo no rastreador da Base (basescan.org/gastracker).','Divida cada custo por US$ 100 e por US$ 5.000: quanto a taxa pesa em cada caso?','Compare com os números da aula 03, de 06/12/2026.'],
  'a partir de que valor a diferença de taxa entre Ethereum e Base deixa de importar para você?');}};
})();
