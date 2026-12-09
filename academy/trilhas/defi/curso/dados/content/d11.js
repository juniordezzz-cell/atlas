/* Curso 3 · Módulo 11: Derivativos (08/12/2026). Formato do Curso 1, três
   camadas, escrita destacada. Hyperliquid: Castle Labs (30/11/2026). Deribit
   e Coinbase: CryptoTimes (07/10/2026) e Invezz (20/11/2026). Queda de
   10/10/2025: Cointelegraph. Interativo "perp-liquidacao" em
   dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Funding: quem paga quem. */
const figFunding='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(20,30,220,80,C.verde)+tx(130,62,'Comprados (long)',15,C.texto,700)+tx(130,86,'apostam na alta',12,C.mudo)
 +ret(400,30,220,80,C.verm)+tx(510,62,'Vendidos (short)',15,C.texto,700)+tx(510,86,'apostam na queda',12,C.mudo)
 +'<line x1="244" y1="60" x2="388" y2="60" stroke="'+C.ambar+'" stroke-width="2"/><polygon points="386,54 396,60 386,66" fill="'+C.ambar+'"/>'+tx(320,50,'perpétuo acima do à vista',12,C.ambar,700)
 +'<line x1="396" y1="84" x2="252" y2="84" stroke="'+C.ciano+'" stroke-width="2"/><polygon points="254,78 244,84 254,90" fill="'+C.ciano+'"/>'+tx(320,104,'perpétuo abaixo do à vista',12,C.ciano,700)
 +tx(320,146,'Funding positivo: comprados pagam os vendidos. Negativo: vendidos pagam os comprados.',13,C.texto,600)
 +tx(320,172,'É isso que puxa o preço do perpétuo de volta para perto do preço à vista.',12,C.mudo)
 +tx(320,196,'Na Hyperliquid, o funding é pago de hora em hora.',12,C.mudo)+'</svg>';

/* Proteger uma pool com um perpétuo vendido. */
const figHedge='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(20,20,180,110,C.ciano)+tx(110,48,'Pool ETH/USDC',14,C.texto,700)+tx(110,72,'US$ 10.000',13,C.mudo)+tx(110,96,'metade em ETH',12,C.mudo)+tx(110,116,'(US$ 5.000)',12,C.mudo)
 +tx(230,80,'+',28,C.mudo,700)
 +ret(260,20,180,110,C.verm)+tx(350,48,'Perpétuo vendido',14,C.texto,700)+tx(350,72,'US$ 5.000 de ETH',13,C.mudo)+tx(350,96,'garantia de',12,C.mudo)+tx(350,116,'US$ 1.000',12,C.mudo)
 +tx(470,80,'=',28,C.mudo,700)
 +ret(500,20,120,110,C.verde)+tx(560,56,'Taxas da',13,C.texto,700)+tx(560,76,'pool, sem',13,C.texto,700)+tx(560,96,'apostar no ETH',12,C.mudo)
 +tx(320,160,'Se o ETH cai, a pool perde e o vendido ganha. Se sobe, o contrário. Sobram as taxas, menos o funding.',12,C.mudo)
 +tx(320,182,'A proteção é aproximada: a pool muda a quantidade de ETH conforme o preço anda, e o vendido precisa de ajuste.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d11',
 title:'Derivativos',
 icon:'activity',
 summary:'Perpétuos em DEX, funding, liquidação, opções na Deribit e on-chain, e como proteger uma pool.',
 minutes:70,
 goals:[
  'Explicar como funciona um perpétuo e o funding',
  'Calcular onde fica a liquidação de um perpétuo alavancado',
  'Entender o que uma opção de venda protege e quanto custa',
  'Montar a ideia de uma pool protegida com perpétuo vendido'
 ],
 history:{
  intro:'Derivativos são contratos que acompanham o preço de um ativo sem você ter o ativo. No cripto, o mais usado é o perpétuo, um contrato sem data de vencimento. Ele foi das corretoras para as DEX.',
  timeline:[
   {when:'2016',title:'Perpétuo',text:'A BitMEX populariza o contrato sem vencimento, com funding para acompanhar o preço à vista.'},
   {when:'2016',title:'Deribit',text:'Nasce a corretora que vira a maior de opções de bitcoin.'},
   {when:'2023',title:'Hyperliquid',text:'Uma rede própria só para perpétuos, com livro de ofertas registrado na própria blockchain (on-chain).'},
   {when:'10 out 2025',title:'Maior liquidação',text:'Cerca de US$ 19 bilhões em posições são liquidados num dia.'},
   {when:'out 2026',title:'Coinbase e Deribit',text:'A Coinbase conclui a integração da Deribit e, em novembro, abre opções para clientes fora dos EUA.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'perpetuo',camada:'entender',title:'O que é um perpétuo',sources:[],blocks:[
   {t:'p',text:'Um **perpétuo** é um contrato que **acompanha o preço** de um ativo, como o ETH, **sem vencimento**. Você não compra ETH: aposta na alta (**comprado**, ou long) ou na queda (**vendido**, ou short), deixando uma **margem** como garantia.'},
   {t:'base',text:'O que é um derivativo, alavancagem e por que ela multiplica ganhos e perdas estão no Curso 1.',href:L+'#m9/content',rotulo:'Curso 1 · Módulo 9 · Investimentos e risco'},
   {t:'list',title:'As quatro peças',items:[
    ['Margem.','O dinheiro que você deixa como garantia, como US$ 1.000.'],
    ['Alavancagem.','Quantas vezes a posição é maior que a margem. Com 5×, US$ 1.000 controlam US$ 5.000 em ETH.'],
    ['Funding.','Pagamento periódico entre comprados e vendidos (aula 02).'],
    ['Liquidação.','Se a perda chega perto da margem, a posição é fechada à força.']]},
   {t:'example',text:'Ana deixa US$ 1.000 e abre um comprado de 5× em ETH: US$ 5.000 de posição. Se o ETH sobe 10%, ela ganha US$ 500, ou 50% da margem. Se cai 10%, perde US$ 500. Se cai perto de 20%, perde a margem inteira e é liquidada.'},
   {t:'summary',text:'Perpétuo é aposta na alta ou na queda sem vencimento; a margem é a garantia e a alavancagem multiplica tudo.'},
   {t:'terms',terms:['Margem','Comprado e vendido']}
  ]},
  {id:'funding',camada:'entender',title:'Funding: o preço de ficar posicionado',sources:[],blocks:[
   {t:'p',text:'Como o perpétuo não vence, ele precisa de um jeito de ficar perto do preço à vista. Esse jeito é o **funding**:'},
   {t:'figure',svg:figFunding,caption:'Quando o perpétuo está acima do à vista, os comprados pagam os vendidos; quando está abaixo, o contrário.',alt:'Comprados e vendidos trocando pagamentos: funding positivo vai dos comprados para os vendidos; negativo, o inverso.'},
   {t:'list',items:[
    ['Funding positivo.','Muita gente comprada: os comprados pagam. Comum em mercado animado.'],
    ['Funding negativo.','Muita gente vendida: os vendidos pagam. Comum em pânico.'],
    ['Custa todo dia.','Mesmo com o preço parado, quem está do lado que paga perde um pouco a cada hora.']]},
   {t:'example',text:'Bruno está comprado em US$ 10.000 de ETH com funding de 30% ao ano (mercado animado). Mesmo com o ETH parado, paga cerca de US$ 250 por mês. É esse funding que a Ethena recebe para pagar o rendimento do USDe (módulo 6).'},
   {t:'summary',text:'Funding é o aluguel de ficar posicionado; quem está do lado da maioria paga.'},
   {t:'terms',terms:['Funding','Perpétuo']}
  ]},
  {id:'onde',camada:'entender',title:'Onde se negocia: DEX e corretoras',sources:['d11.castle','d11.cryptotimes','d11.invezz'],blocks:[
   {t:'p',text:'Perpétuos e opções existem **nas corretoras** e **nas DEX**. A diferença é quem guarda a sua margem:'},
   {t:'table',caption:'Onde negociar derivativos, fim de 2026',headers:['Lugar','Tipo','Produto','Quem guarda a margem'],rows:[['Hyperliquid','DEX (rede própria)','perpétuos','um contrato na rede Hyperliquid'],['Aster, Lighter e outras','DEX','perpétuos','contratos de cada uma'],['Deribit (da Coinbase)','corretora','opções e futuros','a corretora'],['Derive (antiga Lyra)','DEX','opções','contratos on-chain']]},
   {t:'data',text:'Em 30/11/2026, as DEX de perpétuos tinham cerca de US$ 9,84 bilhões em posições abertas, 53,9% delas na Hyperliquid.',source:'d11.castle',date:'2026-12-08'},
   {t:'p',text:'**A Deribit agora é da Coinbase.** A integração terminou em 1º de outubro de 2026, e em novembro a Coinbase abriu opções da Deribit para clientes de varejo fora dos EUA.'},
   {t:'example',text:'Carla quer um perpétuo sem deixar o dinheiro numa corretora: usa a Hyperliquid, com a margem num contrato. O irmão dela quer comprar uma opção de venda de bitcoin: vai à Deribit, onde está quase todo o volume de opções.'},
   {t:'summary',text:'Perpétuos migraram para DEX como a Hyperliquid; opções ainda se concentram na Deribit.'},
   {t:'terms',terms:['Posições abertas','Perpétuo']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'liquidacao',camada:'fazer',title:'Simule: onde fica a liquidação',sources:[],blocks:[
   {t:'p',text:'No perpétuo, a liquidação chega **muito mais rápido** que num empréstimo. Escolha a alavancagem e o funding e veja:'},
   {t:'interactive',kind:'perp-liquidacao',caption:'Escolha a alavancagem e o funding. Veja a queda até a liquidação e quanto o funding custa por mês.',alt:'Simulador de perpétuo: alavancagem de 2 a 20 vezes; funding normal, eufórico ou negativo; queda até liquidar e custo mensal.'},
   {t:'list',title:'Regras de bolso',items:[
    ['2× a 3×.','Aguenta quedas de 30% a 50%. Ainda é arriscado, mas sobrevive a dias ruins.'],
    ['10×.','Liquida com menos de 10% de queda: um dia comum de cripto.'],
    ['20× ou mais.','Liquida com cerca de 4,5%. É quase uma moeda jogada para o alto.']]},
   {t:'example',text:'Daniel abre um comprado de 20× com US$ 500. O ETH cai 5% numa madrugada e volta a subir pela manhã. Quando Daniel acorda, a posição já foi liquidada: perdeu os US$ 500, mesmo o preço tendo voltado.'},
   {t:'summary',text:'Quanto maior a alavancagem, menor a queda que liquida; acima de 10×, um dia comum basta.'},
   {t:'terms',terms:['Margem','Alavancagem']}
  ]},
  {id:'opcoes',camada:'fazer',title:'Opções: pagar para se proteger',sources:[],blocks:[
   {t:'p',text:'Uma **opção** dá o **direito**, sem obrigação, de comprar ou vender a um preço combinado até uma data. Você paga um **prêmio** por esse direito:'},
   {t:'list',items:[
    ['Opção de compra (call).','Direito de comprar a um preço. Ganha se o preço passar dele; se não passar, você perde só o prêmio.'],
    ['Opção de venda (put).','Direito de vender a um preço. Funciona como seguro: se o preço cair abaixo dele, a opção compensa a queda.']]},
   {t:'p',text:'**A grande diferença do perpétuo:** quem compra uma opção **não é liquidado**. O máximo que perde é o prêmio que pagou.'},
   {t:'example',text:'Elisa tem 2 BTC e teme uma queda no próximo mês. Ela compra uma opção de venda que garante vender a 90% do preço atual, pagando um prêmio de cerca de 2% do valor (número de exemplo; o prêmio muda com a volatilidade). Se o BTC cair 30%, a opção cobre a queda abaixo de 10%. Se subir, ela perde só o prêmio.'},
   {t:'summary',text:'Opção é um direito pago com prêmio; a de venda funciona como seguro, e quem compra não é liquidado.'},
   {t:'terms',terms:['Opção','Prêmio']}
  ]},
  {id:'proteger-pool',camada:'fazer',title:'Proteger uma pool com um perpétuo vendido',sources:[],blocks:[
   {t:'p',text:'Quem faz LP em ETH/USDC fica com metade em ETH e sofre quando ele cai. Dá para **neutralizar** essa parte com um **perpétuo vendido**:'},
   {t:'figure',svg:figHedge,caption:'Pool de US$ 10.000 mais um vendido de US$ 5.000 em ETH: o que a pool perde na queda, o vendido ganha.',alt:'Pool ETH/USDC de 10 mil, mais perpétuo vendido de 5 mil em ETH, resulta em taxas sem apostar no ETH.'},
   {t:'list',title:'O que não te contam',items:[
    ['A proteção desajusta.','A pool troca ETH por USDC conforme o preço anda; o vendido precisa ser ajustado de tempos em tempos.'],
    ['Funding pode custar.','Em mercado de pânico, o funding fica negativo e quem está vendido paga.'],
    ['Liquidação do vendido.','Se o ETH sobe muito, o vendido pode ser liquidado. Use pouca alavancagem.']]},
   {t:'example',text:'Fábio põe US$ 10.000 numa pool ETH/USDC e abre um vendido de US$ 5.000 em ETH com US$ 1.500 de margem (cerca de 3,3×). Num mês, o ETH cai 15%: a pool perde cerca de US$ 780 contra o valor de entrada, o vendido ganha US$ 750, e as taxas da pool rendem US$ 200. Terminou cerca de US$ 170 positivo; sem a proteção, teria perdido cerca de US$ 580.'},
   {t:'summary',text:'Um vendido do tamanho da parte em ETH neutraliza a pool; ajuste, funding e liquidação do vendido são o custo.'},
   {t:'terms',terms:['Proteção','Comprado e vendido']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'dez-outubro',camada:'aprofundar',title:'Estudo de caso: o dia de US$ 19 bilhões',sources:['d11.cointelegraph'],blocks:[
   {t:'p',text:'Em **10 de outubro de 2025**, uma queda rápida liquidou cerca de **US$ 19 bilhões** em posições num dia, o maior volume da história cripto. A maior parte era de comprados alavancados.'},
   {t:'list',title:'Como a cascata acontece',items:[
    ['A queda liquida os mais alavancados.','As posições de 20× e 50× caem primeiro.'],
    ['Cada liquidação vende mais.','A corretora vende a posição liquidada no mercado, empurrando o preço para baixo.'],
    ['A queda liquida os próximos.','Posições de 10×, depois de 5×, entram na faixa. O efeito se alimenta.']]},
   {t:'p',text:'**Quando o fundo de seguro (a reserva da plataforma para cobrir liquidações que deram prejuízo) não basta,** algumas plataformas fecham à força parte das posições vencedoras para cobrir as perdas. É a **desalavancagem automática** (ADL), e ela atingiu até quem estava do lado certo naquele dia.'},
   {t:'example',text:'Gabriela estava vendida em ETH com 3× e ganhando muito na queda. De repente, a plataforma fechou parte da posição dela por ADL, para cobrir comprados que tinham sido liquidados sem margem suficiente. Ela não perdeu, mas deixou de ganhar o resto da queda.'},
   {t:'summary',text:'Liquidação puxa liquidação; num dia extremo, até quem acerta pode ter a posição fechada por ADL.'},
   {t:'terms',terms:['Cascata de liquidações','Desalavancagem automática']}
  ]},
  {id:'riscos-dex',camada:'aprofundar',title:'Riscos próprios das DEX de perpétuos',sources:['d11.castle'],blocks:[
   {t:'p',text:'Negociar perpétuos numa DEX tira a corretora do meio, mas traz **riscos próprios**:'},
   {t:'list',items:[
    ['Contrato e ponte.','A margem fica num contrato ou numa rede própria, e para chegar lá você atravessa uma ponte (módulo 4).'],
    ['Oráculo.','O preço de liquidação vem de um oráculo (módulo 7). Token pequeno tem preço fácil de manipular.'],
    ['Pool que banca as perdas.','Em várias DEX, um cofre de depositantes fica do outro lado e absorve as perdas e ganhos dos operadores.'],
    ['Concentração.','A Hyperliquid tem mais da metade das posições abertas em DEX. Um problema nela atinge boa parte do mercado.']]},
   {t:'example',text:'Henrique deposita USDC no cofre da DEX para render com as taxas e as perdas dos operadores. Num mês em que muitos operadores acertam uma alta forte, o cofre perde. Ele achava que era renda fixa; era ficar do outro lado das apostas de todo mundo.'},
   {t:'summary',text:'DEX de perpétuos somam ponte, oráculo, cofre que banca perdas e concentração ao risco da alavancagem.'},
   {t:'terms',terms:['Fundo de seguro','Posições abertas']}
  ]},
  {id:'quando-usar',camada:'aprofundar',title:'Derivativo como ferramenta, não como cassino',sources:[],blocks:[
   {t:'p',text:'Derivativos servem para **três coisas**, e só uma delas é aposta:'},
   {t:'list',tom:'bom',items:[
    ['Proteger.','Comprar opção de venda ou abrir vendido para reduzir o risco do que você já tem.'],
    ['Neutralizar.','Ficar com as taxas de uma pool ou com o funding, sem apostar na direção.']]},
   {t:'list',tom:'ruim',items:[
    ['Apostar alto.','Alavancagem de 10× ou mais é aposta; a maioria das contas assim termina liquidada.']]},
   {t:'example',text:'Igor usa derivativos só para proteger: compra uma opção de venda antes de viajar e abre um vendido pequeno para neutralizar a pool. O amigo dele abre 25× toda semana e já foi liquidado quatro vezes no ano. Os dois "usam derivativos"; só um tem uma ferramenta.'},
   {t:'summary',text:'Use derivativos para proteger e neutralizar; alavancagem alta é aposta, não estratégia.'},
   {t:'terms',terms:['Proteção','Alavancagem']}
  ]}
 ],
 quiz:[
  ['Com US$ 1.000 de margem e 5×, qual o tamanho da posição?',['US$ 1.000','US$ 200','US$ 5.000','US$ 6.000'],2,'Margem × alavancagem.'],
  ['Funding positivo significa que:',['Os vendidos pagam os comprados','Os comprados pagam os vendidos','Ninguém paga','A corretora paga todos'],1,'Muita gente comprada empurra o perpétuo acima do à vista.'],
  ['Com 20× de alavancagem, a liquidação chega com uma queda de cerca de:',['50%','25%','10%','4%'],3,'1 ÷ 20 = 5%, menos a margem de manutenção (o mínimo que precisa sobrar na posição).'],
  ['Qual a principal vantagem de comprar uma opção em vez de abrir um perpétuo?',['Não é liquidado; perde no máximo o prêmio','Não paga nada','Rende juros','Não tem data'],0,'O risco de quem compra a opção é o prêmio.'],
  ['Para proteger uma pool ETH/USDC de US$ 10.000, o vendido em ETH deve ser de cerca de:',['US$ 20.000','US$ 5.000, a parte em ETH','US$ 500','US$ 10.000'],1,'Só a metade em ETH está exposta ao preço.'],
  ['O que é desalavancagem automática (ADL)?',['Fechar à força parte das posições vencedoras quando o fundo de seguro não basta','Reduzir o funding','Um tipo de opção','Aumentar a margem'],0,'Atingiu até quem acertava a direção em 10/10/2025.']
 ],
 sources:{
  'd11.castle':['Castle Labs · Perp DEX Report: Hyperliquid vs Lighter vs Variational','https://castlelabs.io/research/reports/mapping-the-perpetual-trading-ecosystem','Cerca de US$ 9,84 bi em posições abertas nas DEX de perpétuos em 30/11/2026, 53,9% na Hyperliquid.'],
  'd11.cryptotimes':['CryptoTimes · Coinbase completes Deribit integration','https://www.cryptotimes.io/2026/10/07/coinbase-completes-deribit-integration-connects-u-s-and-global-derivatives/','Integração concluída em 01/10/2026; mais de US$ 30 bi em opções de bitcoin abertas.'],
  'd11.invezz':['Invezz · Coinbase opens Deribit-powered crypto options to non-US retail','https://invezz.com/nz/news/2026/11/20/coinbase-opens-deribit-powered-crypto-options-to-non-us-retail-traders/','Opções da Deribit para o varejo fora dos EUA, novembro de 2026.'],
  'd11.cointelegraph':['Cointelegraph · Ethena USDe market cap drops after October crash','https://cointelegraph.com/news/ethena-usde-market-cap-drops-october-crash-deleveraging','A queda de 10/10/2025 e os cerca de US$ 19 bilhões liquidados.']
 },
 glossary:[
  ['Margem','O dinheiro deixado como garantia numa posição alavancada.'],
  ['Comprado e vendido','Comprado (long) ganha na alta; vendido (short) ganha na queda.'],
  ['Posições abertas','O valor total dos contratos ainda não fechados; em inglês, open interest.'],
  ['Opção','Contrato que dá o direito, sem obrigação, de comprar ou vender a um preço até uma data.'],
  ['Prêmio','O preço pago por uma opção.'],
  ['Proteção','Posição montada para reduzir o risco de outra; em inglês, hedge.'],
  ['Cascata de liquidações','Quando liquidações empurram o preço e causam novas liquidações.'],
  ['Desalavancagem automática','Fechamento forçado de posições vencedoras para cobrir perdas que o fundo de seguro não cobriu; ADL.'],
  ['Fundo de seguro','Reserva de uma plataforma de derivativos para cobrir liquidações sem margem suficiente.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d11={html(){return roteiro(1,'O que as baleias estão fazendo','../../../../Ferramentas/radar-de-baleias/index.html','o Radar de Baleias',
  ['Abra o Panorama do Radar de Baleias.','Veja se as maiores carteiras da Hyperliquid estão mais compradas ou vendidas.','Abra a ficha de uma baleia e veja a alavancagem e o preço de liquidação.','Compare a alavancagem dela com as regras de bolso da aula 04.'],
  'se a maioria das baleias está comprada com alavancagem, o que uma queda rápida pode causar?')
 +roteiro(2,'Simular a proteção de uma pool','../../../../Ferramentas/simulador-de-pool/index.html','o Simulador de Pools',
  ['Escolha uma pool ETH/USDC ou SOL/USDC no Simulador.','Anote quanto da posição fica no token volátil.','Calcule o tamanho do vendido que neutralizaria essa parte.','Estime o funding de um mês com a conta do exemplo da aula 02.'],
  'as taxas da pool pagam o funding e o trabalho de ajustar o vendido?');}};
})();
