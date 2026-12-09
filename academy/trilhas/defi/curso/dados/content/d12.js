/* Curso 3 · Módulo 12: Ações e RWA no DeFi (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. IPO da SpaceX (12/06/2026) e tokens SPCX:
   CoinDesk, Allium e Solana Compass. Ações tokenizadas no DeFi e preço fora
   do horário: RedStone (2026). Interativo "gap-fim-de-semana" em
   dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';
const seta=(x1,y,x2,cor)=>'<line x1="'+x1+'" y1="'+y+'" x2="'+(x2-8)+'" y2="'+y+'" stroke="'+cor+'" stroke-width="2"/><polygon points="'+(x2-10)+','+(y-6)+' '+x2+','+y+' '+(x2-10)+','+(y+6)+'" fill="'+cor+'"/>';

/* Do pregão ao DeFi. */
const figCaminho='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(10,30,140,80,C.ambar)+tx(80,62,'Ação real',14,C.texto,700)+tx(80,84,'na bolsa dos EUA',12,C.mudo)
 +seta(154,70,190,C.mudo)
 +ret(194,30,140,80,C.violeta)+tx(264,62,'Emissor',14,C.texto,700)+tx(264,84,'compra e guarda',12,C.mudo)
 +seta(338,70,374,C.mudo)
 +ret(378,30,110,80,C.ciano)+tx(433,62,'Token',14,C.texto,700)+tx(433,84,'1 por ação',12,C.mudo)
 +seta(492,70,528,C.mudo)
 +ret(532,30,98,80,C.verde)+tx(581,58,'DeFi',14,C.texto,700)+tx(581,78,'garantia',12,C.mudo)+tx(581,96,'ou pool',12,C.mudo)
 +tx(320,146,'O token vale a ação enquanto o emissor guardar a ação e honrar o resgate.',13,C.texto,600)
 +tx(320,172,'Mesmo raciocínio do bitcoin embrulhado (módulo 4): é recibo, e a pergunta é quem guarda.',12,C.mudo)+'</svg>';

/* SpaceX: um IPO, muitos tokens. */
const figSpacex='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(230,10,180,56,C.ambar)+tx(320,34,'SpaceX na Nasdaq',14,C.texto,700)+tx(320,54,'12/06/2026 · US$ 135',12,C.mudo)
 +ret(20,110,180,64,C.ciano)+tx(110,136,'SPCX (Backpack)',13,C.texto,700)+tx(110,156,'1 token = 1 ação guardada',11,C.mudo)
 +ret(230,110,180,64,C.violeta)+tx(320,136,'SPCXx (xStocks)',13,C.texto,700)+tx(320,156,'outro emissor, outra regra',11,C.mudo)
 +ret(440,110,180,64,C.verm)+tx(530,136,'+ outros 17',13,C.texto,700)+tx(530,156,'nem todos com ação por trás',11,C.mudo)
 +'<line x1="320" y1="66" x2="110" y2="108" stroke="'+C.mudo+'"/><line x1="320" y1="66" x2="320" y2="108" stroke="'+C.mudo+'"/><line x1="320" y1="66" x2="530" y2="108" stroke="'+C.mudo+'"/>'
 +tx(320,198,'19 tokens com "SpaceX" no nome negociavam on-chain depois do IPO, segundo a Allium. Mesmo nome, coisas diferentes.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';
const T='../../tokenizacao/';

AcademyContent.register({
 id:'d12',
 title:'Ações e RWA no DeFi',
 icon:'building-2',
 summary:'Ações tokenizadas como garantia e em pool, os tokens da SpaceX, o problema do fim de semana e os direitos que o token não dá.',
 minutes:55,
 goals:[
  'Explicar como uma ação vira token e quem guarda a ação de verdade',
  'Separar os tokens da SpaceX e conferir qual tem ação por trás',
  'Usar ações tokenizadas como garantia sabendo do risco do fim de semana',
  'Saber quais direitos de acionista o token dá, e quais não dá'
 ],
 history:{
  intro:'Ações de empresas americanas chegaram à blockchain como tokens: negociam a qualquer hora e podem virar garantia no DeFi. Mas a bolsa continua fechando à noite e no fim de semana.',
  timeline:[
   {when:'jun 2025',title:'xStocks',text:'A Backed lança ações tokenizadas na Solana, negociadas na Kraken e em DEX.'},
   {when:'2025',title:'Ondo Global Markets',text:'A Ondo lança ações tokenizadas para investidores fora dos EUA.'},
   {when:'12 jun 2026',title:'IPO da SpaceX',text:'A SpaceX abre capital na Nasdaq (IPO, a primeira venda de ações na bolsa) a US$ 135. No mesmo dia, sai um token SPCX na Solana.'},
   {when:'jun 2026',title:'Recorde',text:'As ações tokenizadas negociam US$ 3,86 bilhões on-chain no mês, cerca de 31% em tokens da SpaceX.'},
   {when:'jul 2026',title:'Queda',text:'As ações da SpaceX chegam a cair cerca de 50% do pico.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'o-que-e',camada:'entender',title:'Como uma ação vira token',sources:[],blocks:[
   {t:'p',text:'Uma **ação tokenizada** é um token que representa uma ação de verdade. Um **emissor** compra a ação na bolsa, guarda com um custodiante e emite um token para cada ação.'},
   {t:'base',text:'O que é tokenização de ativos reais (RWA), e por que ela existe, está no Curso 1.',href:L+'#m8/content',rotulo:'Curso 1 · Módulo 8 · RWA e tokenização'},
   {t:'figure',svg:figCaminho,caption:'Da bolsa ao DeFi: a ação fica guardada com o emissor e o token circula na blockchain.',alt:'Fluxo: ação real na bolsa, emissor guarda, token 1 por ação, uso no DeFi como garantia ou pool.'},
   {t:'p',text:'Quem quiser o caminho completo das ações tokenizadas (emissores, regras e como comprar) encontra no [Curso 2 · Wall Street na blockchain]('+T+'wall-street-na-blockchain.html). Aqui o foco é **o que acontece quando elas entram no DeFi**.'},
   {t:'example',text:'Ana compra 2 tokens de Apple numa DEX da Solana. O emissor tem 2 ações da Apple guardadas para ela. Ela pode usar os tokens como garantia na Kamino num domingo, coisa impossível com a ação na corretora.'},
   {t:'summary',text:'Ação tokenizada é recibo de uma ação guardada pelo emissor; no DeFi, ela vira garantia e liquidez 24 horas.'},
   {t:'terms',terms:['Ação tokenizada','Emissor']}
  ]},
  {id:'emissores',camada:'entender',title:'Quem emite e quem pode comprar',sources:['d12.redstone'],blocks:[
   {t:'p',text:'Os emissores seguem modelos parecidos, mas com **regras de acesso diferentes**:'},
   {t:'table',caption:'Principais emissores de ações tokenizadas, fim de 2026',headers:['Emissor','Onde circula','Para quem'],rows:[['xStocks (Backed)','Solana e outras redes, Kraken','fora dos EUA'],['Ondo Global Markets','Ethereum, Solana e outras','fora dos EUA'],['Backpack (SPCX e outros)','Solana','conforme a plataforma'],['Coinbase','Base','conforme o país']]},
   {t:'list',title:'O que conferir antes de comprar',items:[
    ['Se o seu país é aceito.','A maioria dos produtos não aceita residentes dos EUA, e cada emissor tem a sua lista. Confira os termos para o Brasil antes de comprar.'],
    ['Se há resgate.','Alguns tokens podem ser trocados pela ação real numa corretora parceira; outros, não.'],
    ['Quem guarda a ação.','O nome do custodiante deve estar nos documentos do emissor.']]},
   {t:'example',text:'Bruno, no Brasil, quer tokens de Nvidia. Ele confere os termos de dois emissores: um aceita residentes no Brasil e mostra o custodiante; o outro não deixa claro. Ele fica com o primeiro, mesmo com uma diferença um pouco maior entre o preço de compra e o de venda.'},
   {t:'summary',text:'Cada emissor tem regras de país, resgate e custódia; confira as três antes de comprar.'},
   {t:'terms',terms:['Emissor','Custodiante']}
  ]},
  {id:'spacex',camada:'entender',title:'SpaceX: um IPO, dezenove tokens',sources:['d12.coindesk','d12.allium','d12.solana'],blocks:[
   {t:'p',text:'A SpaceX abriu capital na **Nasdaq em 12 de junho de 2026**, a **US$ 135** por ação. No mesmo dia, apareceu um token **SPCX** na Solana, e depois vieram muitos outros.'},
   {t:'figure',svg:figSpacex,caption:'Depois do IPO, 19 tokens com "SpaceX" no nome negociavam on-chain. Só alguns têm uma ação guardada por trás.',alt:'A ação da SpaceX na Nasdaq liga a três grupos de tokens: SPCX da Backpack, SPCXx da xStocks e outros 17.'},
   {t:'list',items:[
    ['SPCX da Backpack.','Cada token corresponde a uma ação comprada e guardada pela Backpack Securities. Foi o mais negociado dos tokens da SpaceX em junho.'],
    ['SPCXx da xStocks.','Outro emissor, com outras regras, e o segundo mais negociado.'],
    ['Os outros.','Alguns são derivativos ou tokens sem ação por trás, só com o nome.']]},
   {t:'data',text:'Em junho de 2026, as ações tokenizadas negociaram um recorde de US$ 3,86 bilhões registrados na blockchain (on-chain); cerca de US$ 1,19 bilhão, uns 31%, eram tokens da SpaceX.',source:'d12.coindesk',date:'2026-12-08'},
   {t:'example',text:'Carla procura "SpaceX" numa DEX e acha cinco tokens com preços diferentes. Ela confere o endereço do contrato no site do emissor (como no módulo 4) e compra só o SPCX da Backpack. Um amigo comprou o mais barato e descobriu que não tinha ação nenhuma por trás.'},
   {t:'summary',text:'O nome SpaceX num token não garante ação por trás; confira o emissor e o endereço do contrato.'},
   {t:'terms',terms:['Ação tokenizada','Endereço do contrato']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'garantia',camada:'fazer',title:'Ação tokenizada como garantia',sources:['d12.redstone'],blocks:[
   {t:'p',text:'A Kamino e o Morpho aceitam algumas ações tokenizadas, como as xStocks, como **garantia** para tomar USDC. É o uso mais comum delas no DeFi.'},
   {t:'list',title:'Como os protocolos se protegem',items:[
    ['LTV menor.','Ações caem mais que stablecoins; o limite é mais baixo que o do ETH.'],
    ['Faixa de preço fora do horário.','Com a bolsa fechada, a Kamino só aceita preços dentro de uma faixa em volta do último fechamento.'],
    ['Limite de exposição.','Cada ação tem um teto de quanto pode ser usado como garantia (módulo 7).']]},
   {t:'example',text:'Daniel deposita US$ 10.000 em tokens de Nvidia na Kamino e toma US$ 4.000 em USDC, bem abaixo do limite. Ele usa o USDC sem vender a ação. Se a Nvidia cair muito, pode ser liquidado, mas com 40% de dívida tem bastante folga.'},
   {t:'summary',text:'Ações tokenizadas viram garantia com LTV menor, faixa de preço fora do horário e teto de exposição.'},
   {t:'terms',terms:['Garantia','Limite de exposição']}
  ]},
  {id:'pool',camada:'fazer',title:'Ações tokenizadas em pool',sources:[],blocks:[
   {t:'p',text:'Também há pools de ações tokenizadas contra USDC. Elas funcionam como qualquer pool (módulo 10), com **dois cuidados extras**:'},
   {t:'list',items:[
    ['Arbitragem só com a bolsa aberta.','Quando a bolsa está fechada, ninguém consegue comprar a ação real para corrigir o preço da pool. Ele pode se afastar.'],
    ['Perda impermanente na abertura.','Se a ação abre segunda com um salto, quem compra na pool leva o lado barato, e o LP absorve o salto de uma vez.']]},
   {t:'example',text:'Elisa é LP de uma pool de tokens de Tesla com USDC. Na sexta, a ação fecha a US$ 400. No fim de semana, sai uma notícia ruim e a ação abre segunda a US$ 360. Logo cedo, quem sabia da notícia vende o token para a pool perto de US$ 400. Elisa fica com mais Tesla, comprada caro.'},
   {t:'summary',text:'Pools de ações têm o risco de pool somado ao salto de segunda-feira, quando o LP compra o lado que caiu.'},
   {t:'terms',terms:['Perda impermanente','Salto de abertura']}
  ]},
  {id:'conferir',camada:'fazer',title:'Checklist antes de usar uma ação tokenizada',sources:[],blocks:[
   {t:'p',text:'Antes de comprar ou depositar, confira:'},
   {t:'list',tom:'bom',items:[
    ['Emissor e custodiante conhecidos.','Nome, país e documentos públicos.'],
    ['Endereço do contrato oficial.','Do site do emissor, na rede certa.'],
    ['Seu país aceito.','Nos termos do emissor e da plataforma.'],
    ['Liquidez.','Volume suficiente para sair sem impacto grande.']]},
   {t:'list',tom:'ruim',title:'Sinais de alerta',items:[
    ['Token com nome famoso e emissor desconhecido.','Como vários "SpaceX" depois do IPO.'],
    ['Preço muito diferente da ação.','Ou o token é outro, ou a liquidez é rasa.'],
    ['Sem resgate nem documento.','Você não sabe o que há por trás.']]},
   {t:'example',text:'Fábio quer usar tokens de Microsoft como garantia. Confere emissor, endereço, termos para o Brasil e volume. Tudo certo, mas o volume é de US$ 50 mil por dia: ele deposita só US$ 5.000, para conseguir sair se precisar.'},
   {t:'summary',text:'Emissor, endereço, país e liquidez; nome famoso com emissor desconhecido é o maior alerta.'},
   {t:'terms',terms:['Emissor','Endereço do contrato']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'fim-de-semana',camada:'aprofundar',title:'Simule: o salto de segunda-feira',sources:['d12.redstone'],blocks:[
   {t:'p',text:'A blockchain não fecha, mas a **bolsa fecha**. Do fechamento de sexta à abertura de segunda, o preço real da ação fica parado, e notícias se acumulam. Na abertura, ele pode **saltar** de uma vez:'},
   {t:'interactive',kind:'gap-fim-de-semana',caption:'Escolha o salto da abertura de segunda e veja se o empréstimo com ação tokenizada como garantia sobrevive.',alt:'Simulador: garantia de 10 mil dólares em ação tokenizada, dívida de 6 mil, salto de abertura de menos 5 a menos 25%; status do empréstimo.'},
   {t:'list',title:'Por que é perigoso',items:[
    ['Sem tempo de reagir.','A queda chega toda de uma vez na abertura: 10h30 de Brasília de março a novembro, quando os EUA estão no horário de verão, e 11h30 no resto do ano.'],
    ['Liquidação em mercado raso.','Muitas liquidações ao mesmo tempo, vendendo tokens com pouca liquidez.'],
    ['Faixa de preço não protege do salto.','Ela segura o preço no fim de semana; na segunda, o preço real entra de uma vez.']]},
   {t:'example',text:'Gabriela tinha US$ 10.000 em tokens de uma ação como garantia e US$ 6.000 de dívida. A empresa anunciou um problema no sábado. Na segunda, a ação abriu 25% abaixo. A posição foi liquidada na abertura, antes de ela conseguir trazer mais garantia.'},
   {t:'summary',text:'O salto de segunda chega de uma vez e pode liquidar sem aviso; deixe folga maior que um salto ruim.'},
   {t:'terms',terms:['Salto de abertura','Garantia']}
  ]},
  {id:'direitos',camada:'aprofundar',title:'O que o token não te dá',sources:[],blocks:[
   {t:'p',text:'Ter o token **não é o mesmo** que ter a ação na corretora. Na maioria dos casos:'},
   {t:'list',tom:'ruim',items:[
    ['Sem voto.','Quem vota nas assembleias é o emissor, que guarda a ação.'],
    ['Dividendos conforme o emissor.','Alguns reinvestem, outros pagam em token, outros nem repassam. Leia as regras.'],
    ['Risco do emissor.','Se o emissor quebrar ou for impedido de operar, você depende do custodiante e da lei do país dele para reaver a ação.']]},
   {t:'p',text:'O [Curso 2]('+T+'wall-street-na-blockchain.html) compara os direitos de cada emissor com mais detalhe.'},
   {t:'example',text:'Henrique tinha tokens de Apple e esperava receber dividendos em dólar, como na corretora. O emissor reinvestia os dividendos no próprio token, aumentando um pouco o valor. Não era ruim, mas não era o que ele achava que tinha comprado.'},
   {t:'summary',text:'O token dá exposição ao preço, não todos os direitos de acionista; voto, dividendos e proteção dependem do emissor.'},
   {t:'terms',terms:['Ação tokenizada','Custodiante']}
  ]},
  {id:'outros-rwa',camada:'aprofundar',title:'Tesouro americano e outros ativos reais no DeFi',sources:[],blocks:[
   {t:'p',text:'Além de ações, **títulos do Tesouro americano tokenizados** circulam no DeFi como garantia e como reserva de stablecoins. Eles são o lastro de parte do rendimento em dólar (módulo 6).'},
   {t:'list',items:[
    ['Como garantia.','Alguns protocolos aceitam tokens de fundos de títulos, com LTV alto, porque o preço quase não oscila.'],
    ['Como reserva.','A Sky e outros emissores de stablecoins guardam parte das reservas nesses tokens.'],
    ['O risco que muda.','Não é o preço: é o emissor, o resgate (que pode levar dias) e a lista de quem pode ter o token.']]},
   {t:'p',text:'O [Curso 2 · Tesouro americano na blockchain]('+T+'tesouro-americano-na-blockchain.html) explica esses fundos por dentro.'},
   {t:'example',text:'Igor vê que um protocolo aceita um token de títulos do Tesouro como garantia com LTV de 90%. O preço quase não muda, então a liquidação por queda é improvável. O que ele confere é se conseguiria resgatar ou vender o token rápido numa crise.'},
   {t:'summary',text:'Títulos tokenizados quase não oscilam; o risco está no emissor, no resgate e em quem pode ter o token.'},
   {t:'terms',terms:['Emissor','Resgate']}
  ]}
 ],
 quiz:[
  ['O que garante o valor de uma ação tokenizada?',['A rede Solana','Uma ação real guardada pelo emissor','O volume da pool','Nada'],1,'É recibo, como o bitcoin embrulhado.'],
  ['Você acha cinco tokens "SpaceX" com preços diferentes. O que fazer?',['Comprar o mais barato','Comprar todos','Conferir o emissor e o endereço do contrato no site oficial','Esperar subir'],2,'Mesmo nome, coisas diferentes; só alguns têm ação por trás.'],
  ['Por que o fim de semana é perigoso para quem usa ação tokenizada como garantia?',['Porque a blockchain para','A bolsa fecha e o preço pode saltar de uma vez na abertura','Porque o juro dobra','Porque o token some'],1,'O salto de segunda chega sem tempo de reagir.'],
  ['Numa pool de ação tokenizada, o que acontece com o LP num salto de abertura para baixo?',['Ganha mais','Nada','Fica com mais da ação, comprada caro','Recebe a ação real'],2,'Quem sabe da notícia vende para a pool antes do preço ajustar.'],
  ['Qual direito o token de ação normalmente NÃO dá?',['Exposição ao preço','Negociar no domingo','Usar como garantia','Votar nas assembleias'],3,'Quem vota é o emissor, que guarda a ação.'],
  ['Num token de títulos do Tesouro como garantia, qual o principal risco?',['A volatilidade do preço','O emissor, o resgate e quem pode ter o token','O funding','A perda impermanente'],1,'O preço quase não oscila; o risco é de estrutura.']
 ],
 sources:{
  'd12.coindesk':['CoinDesk · SpaceX IPO powers record $3.86 billion in tokenized equities trading','https://www.coindesk.com/markets/2026/07/07/spacex-ipo-powers-record-usd3-86-billion-in-tokenized-equities-trading-in-june','Recorde de junho de 2026, cerca de 31% em tokens da SpaceX.'],
  'd12.allium':['Allium · SpaceX is public. Why 19 tokenized SpaceX tokens still trade','https://www.allium.so/blog/spacex-is-public-why-19-tokenized-spacex-tokens-still-trade/','Os 19 tokens "SpaceX" e o volume de SPCX e SPCXx.'],
  'd12.solana':['Solana Compass · SPCX tokenized SpaceX stock launches on Solana','https://solanacompass.com/news/backpack-and-sunrise-launch-spcx-a-tokenized-spacex-stock-on-solana-the-same-day-it-lists-on-nasdaq','SPCX lançado em 12/06/2026, 1 token por ação guardada.'],
  'd12.redstone':['RedStone · Tokenized stocks 2026: stats, trends and DeFi gap','https://www.redstone.finance/research/tokenized-stocks-2026/','Ações tokenizadas como garantia na Kamino e no Morpho; preço fora do horário.']
 },
 glossary:[
  ['Ação tokenizada','Token que representa uma ação real guardada por um emissor.'],
  ['Emissor','Quem compra o ativo real, guarda e emite o token correspondente.'],
  ['Salto de abertura','Diferença entre o fechamento de um dia e a abertura do seguinte, quando a bolsa reabre com outro preço; gap.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d12={html(){return roteiro(1,'Ações tokenizadas no Mercado','../../../../mercado/index.html?aba=rwa','o Mercado · RWA',
  ['Abra a aba RWA do Mercado.','Encontre as ações tokenizadas e compare o preço do token com o da ação na bolsa.','Anote a diferença numa sexta à noite e numa segunda de manhã.','Veja quais emissores aparecem.'],
  'a diferença de preço aumenta no fim de semana? Por quê?')
 +roteiro(2,'Ação tokenizada como garantia','https://kamino.com/','a Kamino',
  ['Abra os mercados de ações tokenizadas da Kamino.','Anote o LTV e o limite de liquidação de uma ação.','Simule US$ 10.000 de garantia e US$ 4.000 de dívida.','Calcule se um salto de 20% na abertura liquidaria.'],
  'que dívida máxima você aceitaria para sobreviver a um salto de 25%?');}};
})();
