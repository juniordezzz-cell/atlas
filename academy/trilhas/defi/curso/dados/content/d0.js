/* Curso 3 · Módulo 0: Mapa do DeFi (06/12/2026). Formato do Curso 1, aulas
   em três camadas (Entender, Fazer, Aprofundar). Números da DefiLlama
   consultados em 06/12/2026. O interativo "mapa-defi" mora em
   dados/interativos-defi.js; os quadros das aulas sem figura, em dados/quadros.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* O caminho do curso em quatro trechos. */
const trecho=(y,nome,cor,mods)=>tx(20,y+26,nome,14,cor,700,'start')+mods.map((m,i)=>ret(150+i*118,y+4,110,34,cor,8)+tx(205+i*118,y+26,m,13,C.texto,600)).join('');
const figCaminho='<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +trecho(6,'1 · A base',C.ambar,['1 Redes','2 Carteiras','3 Corretoras','4 Embrulhados'])
 +trecho(56,'2 · Os ativos',C.azul,['5 Staking','6 Stablecoins','7 Oráculos'])
 +trecho(106,'3 · Crédito e pools',C.ciano,['8 Empréstimo','9 Alavancagem','10 Pools'])
 +trecho(156,'4 · Avançado',C.violeta,['11 Derivativos','12 Ações e RWA','13 Segurança'])
 +tx(320,222,'Cada trecho usa o anterior. Quem já opera pode ir direto ao trecho 3 e voltar quando precisar.',12,C.mudo)+'</svg>';

/* TVL por rede em 06/12/2026 (DefiLlama, bilhões de US$). */
const redes=[['Ethereum',31.8,54.9,C.azul],['Solana',4.1,7.1,C.violeta],['Tron',3.7,6.4,C.verm],['Base',3.6,6.2,C.ciano],['BNB Chain',3.6,6.1,C.ambar],['Hyperliquid',2.2,3.7,C.verde],['Arbitrum',1.0,1.8,C.azul],['Outras',8.0,13.8,C.linha]];
const figRedes='<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +redes.map(([n,v,p,cor],i)=>{const y=12+i*34,w=Math.max(4,Math.round(p*6));return tx(110,y+19,n,14,C.texto,600,'end')+'<rect x="120" y="'+(y+4)+'" width="'+w+'" height="22" rx="5" fill="'+cor+'" opacity="0.75"/>'+tx(128+w,y+20,'US$ '+String(v).replace('.',',')+' bi · '+String(p).replace('.',',')+'%',13,C.mudo,0,'start');}).join('')
 +tx(320,292,'Total: US$ 57,9 bilhões. Fonte: DefiLlama, 06/12/2026.',12,C.mudo)+'</svg>';

/* TVL total do DeFi de 2020 a 2026 (DefiLlama, bilhões de US$). */
const serie=[[2020.0,0.6],[2020.99,15.1],[2021.86,177.3],[2022.99,38.2],[2023.99,52.6],[2024.99,115.3],[2025.77,166.8],[2025.99,109.8],[2026.42,76.4],[2026.93,57.9]];
const px=a=>Math.round(56+(a-2020)*80),py=v=>Math.round(196-v*0.9);
const figSerie='<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +[0,50,100,150].map(v=>'<line x1="56" y1="'+py(v)+'" x2="620" y2="'+py(v)+'" stroke="'+C.linha+'" stroke-width="1"/>'+tx(48,py(v)+4,String(v),12,C.mudo,0,'end')).join('')
 +[2020,2021,2022,2023,2024,2025,2026].map(a=>tx(px(a)+40,220,String(a),12,C.mudo)).join('')
 +'<polyline fill="none" stroke="'+C.ciano+'" stroke-width="3" points="'+serie.map(([a,v])=>px(a)+','+py(v)).join(' ')+'"/>'
 +serie.map(([a,v])=>'<circle cx="'+px(a)+'" cy="'+py(v)+'" r="4" fill="'+C.ciano+'"/>').join('')
 +tx(px(2021.86),py(177.3)-10,'nov/2021: 177,3',13,C.texto,700)
 +tx(px(2022.99),py(38.2)+22,'fim de 2022: 38,2',13,C.verm,700)
 +tx(px(2025.77),py(166.8)-10,'out/2025: 166,8',13,C.texto,700)
 +tx(px(2026.93)-6,py(57.9)-12,'hoje: 57,9',13,C.ambar,700,'end')
 +tx(320,244,'TVL total do DeFi em bilhões de US$. Fonte: DefiLlama, consultada em 06/12/2026.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/', C2='../../tokenizacao/', FER='../../../../Ferramentas/';

AcademyContent.register({
 id:'d0',
 title:'Mapa do DeFi',
 icon:'map',
 summary:'O que o DeFi resolve, as cinco camadas com nomes de verdade, o caminho do curso e os números de hoje.',
 minutes:45,
 goals:[
  'Separar o que o DeFi resolve do que ele não resolve',
  'Reconhecer as cinco camadas do DeFi e um nome real em cada uma',
  'Saber em que módulo do curso cada assunto é aprofundado',
  'Ler o tamanho do DeFi hoje sem cair na armadilha da contagem dupla'
 ],
 history:{
  intro:'Em seis anos o DeFi foi de quase nada a quase US$ 180 bilhões, caiu, subiu de novo e caiu outra vez. O valor depositado sobe e desce junto com o preço das criptomoedas, e também com a confiança.',
  timeline:[
   {when:'jan 2020',title:'Quase nada',text:'Todo o DeFi somava cerca de US$ 0,6 bilhão depositado, segundo a DefiLlama.'},
   {when:'9 nov 2021',title:'O pico',text:'O valor depositado chega a US$ 177,3 bilhões, o maior da história até hoje.'},
   {when:'2022',title:'Terra e FTX',text:'A stablecoin UST, da Terra, quebra em maio. A corretora FTX vai à falência em novembro. O DeFi termina o ano com US$ 38,2 bilhões.'},
   {when:'7 out 2025',title:'A volta',text:'Com a alta do mercado, o valor depositado volta a US$ 166,8 bilhões.'},
   {when:'dez 2026',title:'Hoje',text:'Depois de mais uma queda, o DeFi soma US$ 57,9 bilhões em 6 de dezembro de 2026.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'o-que-resolve',camada:'entender',title:'O que o DeFi resolve, e o que ele não resolve',sources:['d0.llama'],blocks:[
   {t:'p',text:'**DeFi** quer dizer finanças descentralizadas (do inglês decentralized finance). Ele faz o que bancos e corretoras fazem (emprestar, trocar, render e proteger), mas quem executa são **contratos inteligentes**, os **smart contracts**: programas guardados na blockchain que seguem sozinhos a regra escrita neles. Ninguém consegue mudar a regra no meio do caminho, e não há gerente, horário nem cadastro.'},
   {t:'base',text:'Ainda não sabe bem o que é um smart contract, ou como ele roda na blockchain? O Curso 1 explica do zero, com exemplos.',href:L+'#m5/content',rotulo:'Curso 1 · Módulo 5 · Smart contracts e Web3'},
   {t:'list',tom:'bom',title:'O que o DeFi resolve',items:[
    ['Acesso.','Qualquer pessoa com uma [carteira](../../../nivel-1/#m3/content) usa, de qualquer país, às 3 da manhã de um domingo, sem enviar documento nem pedir aprovação.'],
    ['Transparência.','Todo saldo e toda regra ficam na blockchain. Qualquer um pode conferir quanto um protocolo tem depositado e o que o contrato faz.'],
    ['Encaixe.','Um protocolo usa o outro como peça. O recibo de um depósito pode virar garantia em outro protocolo, e uma operação junta três serviços de uma vez.']]},
   {t:'list',tom:'ruim',title:'O que o DeFi não resolve',items:[
    ['Não protege de erro seu.','Se você assina uma transação errada, ou manda dinheiro para o endereço de carteira errado, ninguém desfaz. Não existe "estornar".'],
    ['Não devolve dinheiro de golpe.','Se você cai num site falso ou aprova um contrato de golpista, o dinheiro vai embora. Não há banco nem central de atendimento para recorrer.'],
    ['Não impede que um contrato inteligente falhe.','Um contrato pode ter um erro de programação. Se alguém achar e explorar essa falha, os depósitos podem ser roubados, mesmo que você não tenha feito nada de errado.']]},
   {t:'p',text:'O risco não some, ele **muda de lugar**: sai do banco e vai para o código do contrato, para o preço dos ativos e para você, que passa a ser o único responsável pelas suas assinaturas.'},
   {t:'analogy',text:'O banco é um restaurante: você pede e alguém cozinha, com garantia de quem responde se der errado. O DeFi é uma cozinha aberta com todos os ingredientes à mão. Dá para fazer pratos que nenhum restaurante serve, mas quem cozinha é você.'},
   {t:'example',text:'Ana deposita 1.000 USDC num protocolo de empréstimo às 3 da manhã de um domingo, sem enviar documento. Dez minutos depois usa o recibo desse depósito como garantia em outro protocolo. Nenhum banco faria as duas coisas nesse horário, mas se o primeiro contrato tiver uma falha, os dois depósitos ficam em risco.'},
   {t:'summary',text:'O DeFi troca a confiança no banco pela confiança no código: ganha acesso, transparência e encaixe, e passa a responsabilidade para quem usa.'},
   {t:'terms',terms:['Sem permissão','Composabilidade']}
  ]},
  {id:'camadas',camada:'entender',title:'As cinco camadas, com nomes de verdade',sources:['d0.llama'],blocks:[
   {t:'p',text:'Todo uso de DeFi passa por **cinco camadas**, uma em cima da outra, de baixo para cima:'},
   {t:'list',items:[
    ['Rede.','A [blockchain](../../../nivel-1/#m2/content) que registra tudo: Ethereum, Solana, Base.'],
    ['Ativos.','As moedas e tokens que você deposita, empresta e troca: ETH, SOL, USDC.'],
    ['Protocolos.','Os contratos inteligentes que fazem o serviço: emprestar, trocar, fazer staking (travar moedas para ajudar a validar a rede e ganhar por isso).'],
    ['Agregadores.','Serviços que escolhem, entre vários protocolos, o melhor caminho para você.'],
    ['Interface.','O site e a carteira que você vê e clica. Ela só monta a transação; quem executa é o contrato.']]},
   {t:'interactive',kind:'mapa-defi',caption:'Clique numa camada para ver o que ela faz, nomes reais e o módulo do curso que a aprofunda.',alt:'Cinco faixas empilhadas: interface, agregadores, protocolos, ativos e rede. Ao escolher uma, aparecem a explicação, exemplos e o módulo do curso.'},
   {t:'p',text:'**Cada camada depende das de baixo.** Se a rede para, nada funciona em cima dela. Se uma [stablecoin](../../../nivel-1/#m7/content) perde o US$ 1, todo protocolo que a aceita como garantia sente. Por isso o curso começa pela base e sobe.'},
   {t:'example',text:'Você troca 500 USDC por SOL pelo site do Jupiter. Interface: o site e a carteira Phantom. Agregador: o Jupiter, que divide a troca entre duas pools (cofres com dois tokens, de onde sai o preço da troca) para pagar menos. Protocolos: as duas pools, uma na Orca e outra na Raydium. Ativos: USDC e SOL. Rede: Solana. Cinco camadas numa troca de poucos segundos.'},
   {t:'summary',text:'Interface, agregador, protocolo, ativo e rede: saber em que camada está um problema diz quem ele atinge.'},
   {t:'terms',terms:['Interface','Agregador','Protocolo']}
  ]},
  {id:'ja-sabe',camada:'entender',title:'O que você já sabe do Curso 1, e o que vem agora',sources:[],blocks:[
   {t:'p',text:'**Este curso não repete o Curso 1.** Aqui você usa o que está lá para comparar protocolos reais, montar operações e medir riscos. O que o Curso 1 já explica:'},
   {t:'list',items:[['Carteira e blockchain.','Chave privada, endereço, blocos e taxas (módulos 2 e 3).'],['Smart contracts.','Programas que rodam sozinhos na blockchain (módulo 5).'],['Empréstimo e fator de saúde.','Garantia, dívida e liquidação (módulo 6).'],['Pool x·y=k.','Como a pool calcula o preço e a perda impermanente (módulo 6).'],['Stablecoins.','Como um token segura o US$ 1 (módulo 7).']]},
   {t:'p',text:'**Se algum assunto abaixo ainda parece estranho, abra a aula do Curso 1 antes de seguir.** Pular a base é o jeito mais comum de perder dinheiro no DeFi: quem não entende health factor não vê a liquidação chegando. Cada link abre a aula na tela inteira.'},
   {t:'links',items:[
    ['Curso 1 · Módulo 2 · Blockchain',L+'#m2/content','blocos, consenso, rollups e pontes'],
    ['Curso 1 · Módulo 3 · Criptomoedas e carteiras',L+'#m3/content','chave privada, autocustódia e permissões'],
    ['Curso 1 · Módulo 5 · Smart contracts e Web3',L+'#m5/content','o que é um contrato inteligente e como ele roda'],
    ['Curso 1 · Módulo 6 · DeFi',L+'#m6/content','juros por utilização, health factor, AMM e impermanent loss'],
    ['Curso 1 · Módulo 7 · Stablecoins',L+'#m7/content','paridade, reservas e depeg'],
    ['Curso 2 · Módulo 5 · Stablecoins por dentro',C2+'stablecoins-por-dentro.html','USDT, USDC, USDe e a lei GENIUS']
   ]},
   {t:'table',caption:'O mesmo assunto, dois ângulos',headers:['Curso 1 ensinou','Curso 3 aprofunda'],rows:[['O que é um pool de empréstimo e o health factor','Aave, Morpho e Kamino lado a lado, cofres com curador e loops'],['A fórmula x·y=k e o impermanent loss','Faixa concentrada, pools estáveis e qual DEX usar em cada rede'],['O que é uma stablecoin','USDS, USDe, GHO e crvUSD: onde render e onde usar como garantia'],['O que é uma ponte e um token embrulhado','WBTC, cbBTC e tBTC: quem guarda o bitcoin original']]},
   {t:'example',text:'No Curso 1 você calculou que uma garantia de US$ 10.000 com limiar de 80% e dívida de US$ 4.000 tem health factor 2. No módulo 8 deste curso, a mesma garantia vai para três protocolos e você vê que o limite de empréstimo e os juros mudam em cada um.'},
   {t:'summary',text:'O Curso 1 explica como as peças funcionam; o Curso 3 mostra como escolher entre elas e montá-las.'},
   {t:'terms',terms:['Protocolo','Composabilidade']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'caminho',camada:'fazer',title:'O caminho do curso, em quatro trechos',sources:[],blocks:[
   {t:'p',text:'Os 13 módulos seguintes formam **quatro trechos**, e cada um usa o anterior:'},
   {t:'list',items:[
    ['A base (módulos 1 a 4).','Redes, carteiras, corretoras e tokens embrulhados: onde e com o que você opera. Comece por aqui se o DeFi é novo para você.'],
    ['Os ativos (5 a 7).','Staking, stablecoins e os oráculos que dão preço a eles: o que você deposita e o risco de cada um.'],
    ['Crédito e pools (8 a 10).','Empréstimo, alavancagem e pools de liquidez: onde o rendimento é gerado.'],
    ['Avançado (11 a 13).','Derivativos, ações na blockchain e segurança: proteger posições e avaliar um protocolo antes de depositar.']]},
   {t:'figure',svg:figCaminho,caption:'Os quatro trechos do curso. O último módulo, Segurança, junta o que você viu para avaliar um protocolo antes de depositar.',alt:'Quatro linhas: a base com os módulos 1 a 4, os ativos com 5 a 7, crédito e pools com 8 a 10, e avançado com 11 a 13.'},
   {t:'p',text:'Dentro de cada módulo, as aulas seguem a mesma ordem deste: **Entender**, **Fazer** e **Aprofundar**. Use os atalhos no topo do módulo para pular direto à parte que você precisa.'},
   {t:'example',text:'O curso inteiro soma cerca de 825 minutos de estudo, perto de 14 horas. Com 30 minutos por dia, são umas quatro semanas. Quem já usa Aave e Uniswap pode começar no trecho 3 e economizar mais ou menos 6 horas.'},
   {t:'summary',text:'Comece pela base se o DeFi é novo para você; vá ao trecho 3 se já opera, e volte quando um termo travar.'},
   {t:'terms',terms:['Perpétuo','Loop']}
  ]},
  {id:'laboratorios',camada:'fazer',title:'Os laboratórios: praticar nas ferramentas do ATLAS',sources:[],blocks:[
   {t:'p',text:'Na aba **Laboratórios** de cada módulo há um roteiro para praticar com números reais numa ferramenta do ATLAS. Nada conecta sua carteira nem envia transação: você só observa e calcula.'},
   {t:'links',items:[
    ['Scanner de Pools',FER+'scanner-pools/index.html','pools reais com nota, taxa e volume; módulo 10'],
    ['Simulador de Pools',FER+'simulador-de-pool/index.html','escolher uma faixa e ver quanto tempo o preço fica nela; módulo 10'],
    ['Fundamentos de Protocolo',FER+'fundamentos/index.html','volume, taxas e receita de cada protocolo; módulos 8 e 13'],
    ['Radar de Baleias',FER+'radar-de-baleias/index.html','posições grandes em perpétuos na Hyperliquid; módulo 11'],
    ['Mercado · DeFi','../../../../mercado/index.html?aba=defi','redes e protocolos com o valor depositado; módulo 1']
   ]},
   {t:'table',caption:'Que ferramenta usar em cada pergunta',headers:['Pergunta','Ferramenta'],rows:[['Esta pool paga bem para o risco?','Scanner de Pools'],['Minha faixa vai ficar fora do preço?','Simulador de Pools'],['Este protocolo ganha dinheiro de verdade?','Fundamentos de Protocolo'],['Os grandes estão comprados ou vendidos?','Radar de Baleias'],['Em que rede está o dinheiro?','Mercado · DeFi']]},
   {t:'example',text:'Um exercício típico do módulo 8: abrir o Fundamentos de Protocolo, comparar as taxas dos últimos 30 dias da Aave e do Morpho e dividir pelo valor depositado em cada um. O resultado mostra quanto cada dólar depositado gerou de taxa no mês.'},
   {t:'summary',text:'Cada módulo termina com prática em dado real, sem risco: você aprende lendo os números que um investidor de DeFi lê.'},
   {t:'terms',terms:['Taxas geradas','Receita do protocolo']}
  ]},
  {id:'ler-protocolo',camada:'fazer',title:'Primeira leitura de um protocolo, em cinco minutos',sources:['d0.llama','d0.llama-protocolos'],blocks:[
   {t:'p',text:'Antes de depositar em qualquer lugar, responda **cinco perguntas**:'},
   {t:'list',items:[
    ['O que ele faz?','A categoria: empréstimo, troca, staking. Diz que tipo de risco você corre.'],
    ['Onde roda?','As redes em que o protocolo existe. O mesmo nome pode ter contratos diferentes em cada rede.'],
    ['Quanto tem depositado?','O tamanho. Protocolo com pouco dinheiro costuma ter menos gente conferindo o código.'],
    ['De onde vem o rendimento?','Juros de quem toma emprestado, taxas de troca ou emissão do próprio token. Se ninguém paga, o rendimento não se sustenta.'],
    ['Há quanto tempo existe, e já foi atacado?','Busque o nome com a palavra exploit, que é um ataque que usa uma falha do contrato para tirar dinheiro.']]},
   {t:'p',text:'As quatro primeiras respostas estão na DefiLlama e no Fundamentos de Protocolo do ATLAS. A quinta pede uma busca pelo nome do protocolo com a palavra "exploit". O módulo 13 transforma essas perguntas num checklist completo.'},
   {t:'data',text:'A Aave V3 tinha US$ 12,72 bilhões depositados, o maior protocolo de empréstimo do DeFi. O Morpho Blue vinha em seguida, com US$ 7,89 bilhões.',source:'d0.llama-protocolos',date:'2026-12-06'},
   {t:'example',text:'Leitura da Aave V3 em cinco minutos: categoria empréstimo; roda no Ethereum e em várias L2 (redes de segunda camada, mais baratas); US$ 12,72 bilhões depositados; o rendimento vem dos juros de quem toma emprestado; a V3 existe desde 2022, e a Aave começou em 2017, ainda com o nome ETHLend. Agora compare com um protocolo de três meses que promete 80% ao ano em token próprio.'},
   {t:'summary',text:'Categoria, redes, tamanho, origem do rendimento e histórico: cinco respostas antes de qualquer depósito.'},
   {t:'terms',terms:['Categoria','Exploit']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'numeros-hoje',camada:'aprofundar',title:'O DeFi em números, em dezembro de 2026',sources:['d0.llama-redes'],blocks:[
   {t:'p',text:'O tamanho do DeFi costuma ser medido pelo **valor depositado** nos contratos inteligentes, o **TVL** (do inglês total value locked, valor total travado). Em 6 de dezembro de 2026, a DefiLlama somava **US$ 57,9 bilhões**. Mais da metade está numa rede só.'},
   {t:'figure',svg:figRedes,caption:'Valor depositado por rede. O Ethereum concentra mais da metade; Solana, Tron, Base e BNB Chain vêm depois, quase empatadas.',alt:'Barras horizontais: Ethereum 31,8 bilhões (54,9%), Solana 4,1, Tron 3,7, Base 3,6, BNB Chain 3,6, Hyperliquid 2,2, Arbitrum 1,0 e outras 8,0.'},
   {t:'data',text:'O Ethereum tinha US$ 31,77 bilhões depositados, 54,9% do total. A Solana tinha US$ 4,12 bilhões (7,1%) e a Base US$ 3,57 bilhões (6,2%).',source:'d0.llama-redes',date:'2026-12-06'},
   {t:'p',text:'Concentração tem dois lados. O Ethereum é a rede mais testada e com mais protocolos grandes. Mas taxas mais baixas puxam o uso para L2 como Base e Arbitrum e para redes como a Solana. O [módulo 1, Redes](../#d1/content), compara essas redes na prática.'},
   {t:'example',text:'De cada US$ 100 depositados no DeFi, cerca de US$ 55 estão no Ethereum, US$ 7 na Solana, US$ 6 na Tron, US$ 6 na Base e US$ 6 na BNB Chain. Os US$ 20 restantes se espalham por dezenas de outras redes.'},
   {t:'summary',text:'O DeFi tinha US$ 57,9 bilhões em dezembro de 2026, e mais da metade no Ethereum.'},
   {t:'terms',terms:['Participação de mercado','Contagem dupla']}
  ]},
  {id:'sobe-e-desce',camada:'aprofundar',title:'De US$ 0,6 bilhão a US$ 177 bilhões, e as quedas',sources:['d0.llama','d0.terra','d0.ftx'],blocks:[
   {t:'p',text:'**O TVL não mede só confiança.** Ele mistura duas coisas: **quanto as pessoas depositam** e **quanto vale o que foi depositado**. Quando o preço do ETH cai pela metade, o TVL de um protocolo cheio de ETH cai quase pela metade, mesmo que ninguém tenha sacado.'},
   {t:'figure',svg:figSerie,caption:'O valor depositado no DeFi desde 2020. Os picos e vales acompanham o preço das criptomoedas e as crises de confiança.',alt:'Linha que sobe de 0,6 bilhão em 2020 para 177,3 bilhões em novembro de 2021, cai para 38,2 no fim de 2022, sobe para 166,8 em outubro de 2025 e cai para 57,9 em dezembro de 2026.'},
   {t:'data',text:'O pico foi de US$ 177,3 bilhões em 9 de novembro de 2021. No fim de 2022 eram US$ 38,2 bilhões; em 7 de outubro de 2025, US$ 166,8 bilhões; em 6 de dezembro de 2026, US$ 57,9 bilhões.',source:'d0.llama',date:'2026-12-06'},
   {t:'p',text:'**Em 2022 a queda veio também de confiança.** A stablecoin UST, da Terra, quebrou em maio, e a corretora FTX faliu em novembro. Muita gente sacou com medo, além da queda dos preços. O Curso 1 conta a quebra da UST no [módulo 7, Stablecoins](../../../nivel-1/#m7/content).'},
   {t:'example',text:'Um protocolo tem 10.000 ETH depositados com o ETH a US$ 4.000: TVL de US$ 40 milhões. O ETH cai para US$ 2.000 e ninguém saca. O TVL vira US$ 20 milhões. Para saber se as pessoas saíram, olhe a quantidade de ETH, não o valor em dólar.'},
   {t:'summary',text:'TVL em dólar sobe e cai com o preço; para medir confiança, compare a quantidade depositada, não só o valor.'},
   {t:'terms',terms:['Efeito preço','Depósito líquido']}
  ]},
  {id:'onde-mora',camada:'aprofundar',title:'Onde o dinheiro está, e a armadilha da contagem dupla',sources:['d0.llama-categorias','d0.llama-protocolos'],blocks:[
   {t:'p',text:'Somando por categoria, o maior pedaço está em **empréstimo**, seguido de **pontes** e **staking líquido**. As corretoras descentralizadas (DEX), que muita gente pensa ser o centro do DeFi, têm bem menos dinheiro parado.'},
   {t:'table',caption:'Valor depositado por categoria, em 06/12/2026 (DefiLlama)',headers:['Categoria','US$ bilhões','Exemplo'],rows:[['Empréstimo','37,7','Aave, Morpho, Kamino'],['Pontes','36,4','LayerZero, WBTC, Coinbase Bridge'],['Staking líquido','32,3','Lido, ether.fi'],['DEX','9,4','Uniswap, Raydium, Aero']]},
   {t:'p',text:'Repare: só essas quatro categorias somam mais de US$ 115 bilhões, o dobro dos US$ 57,9 bilhões do total. **Não é erro: é contagem dupla.** O mesmo dinheiro aparece em mais de um lugar. Quem deposita ETH na Lido recebe stETH; se depositar o stETH na Aave, o mesmo ETH conta na Lido e na Aave.'},
   {t:'data',text:'Os maiores protocolos eram a Lido (staking líquido, US$ 13,61 bilhões), a Aave V3 (US$ 12,72 bilhões) e o Morpho Blue (US$ 7,89 bilhões).',source:'d0.llama-protocolos',date:'2026-12-06'},
   {t:'example',text:'Você deposita 10 ETH na Lido e recebe cerca de 10 stETH. Deposita os 10 stETH na Aave como garantia e toma 10.000 USDC (com o ETH a US$ 3.000, um terço da garantia, longe da liquidação). Esses mesmos 10 ETH aparecem no TVL da Lido e no da Aave. Somar os dois daria 20 ETH, mas só existem 10. Por isso a DefiLlama tira, no número principal, o que é contado duas vezes.'},
   {t:'summary',text:'Empréstimo, pontes e staking líquido concentram o dinheiro; somar categorias conta duas vezes o mesmo depósito.'},
   {t:'terms',terms:['Contagem dupla','Categoria']}
  ]}
 ],
 quiz:[
  ['Qual destas coisas o DeFi NÃO resolve?',['Acesso sem cadastro','Ver as regras e os saldos','Devolver dinheiro perdido num golpe','Usar um protocolo dentro de outro'],2,'Ninguém devolve dinheiro de golpe ou erro: o risco passa do banco para o código e para você.'],
  ['Você troca USDC por SOL pelo Jupiter. Em que camada está o Jupiter?',['Rede','Ativo','Agregador','Interface'],2,'O Jupiter procura a melhor rota entre várias pools: é um agregador.'],
  ['Uma stablecoin muito usada como garantia perde o US$ 1. Quem sente primeiro?',['Só quem tem a stablecoin','Os protocolos que a aceitam e quem usa esses protocolos','Ninguém, as camadas são isoladas','Só a rede'],1,'Cada camada depende das de baixo: um problema num ativo atinge todo protocolo que o usa.'],
  ['Em 06/12/2026, qual rede tinha mais da metade do valor depositado no DeFi?',['Solana','Base','Ethereum','BNB Chain'],2,'O Ethereum tinha US$ 31,77 bilhões, 54,9% do total, segundo a DefiLlama.'],
  ['O ETH cai pela metade e ninguém saca de um protocolo cheio de ETH. O que acontece com o TVL dele?',['Fica igual','Cai quase pela metade','Dobra','Vai a zero'],1,'O TVL é medido em dólar: o mesmo ETH vale metade.'],
  ['Por que somar o TVL da Lido e o da Aave pode dar mais do que existe?',['Porque a DefiLlama erra','Porque o stETH depositado na Aave é o mesmo ETH depositado na Lido','Porque a Aave cria ETH','Porque a Lido conta juros futuros'],1,'É a contagem dupla: o mesmo depósito aparece nos dois protocolos.']
 ],
 sources:{
  'd0.llama':['DefiLlama · TVL total do DeFi','https://defillama.com/','Série histórica do valor depositado em todo o DeFi; consultada em 06/12/2026.'],
  'd0.llama-redes':['DefiLlama · Chains','https://defillama.com/chains','Valor depositado por rede; consultado em 06/12/2026.'],
  'd0.llama-protocolos':['DefiLlama · Protocol rankings','https://defillama.com/top-protocols','Valor depositado por protocolo; consultado em 06/12/2026.'],
  'd0.llama-categorias':['DefiLlama · Categories','https://defillama.com/categories','Valor depositado por categoria; consultado em 06/12/2026.'],
  'd0.terra':['Wikipedia · Terra (blockchain)','https://en.wikipedia.org/wiki/Terra_(blockchain)','Quebra da stablecoin UST em maio de 2022.'],
  'd0.ftx':['Wikipedia · Bankruptcy of FTX','https://en.wikipedia.org/wiki/Bankruptcy_of_FTX','Falência da corretora FTX em novembro de 2022.']
 },
 glossary:[
  ['Sem permissão','Qualquer carteira pode usar, sem cadastro nem aprovação de alguém.'],
  ['Composabilidade','Capacidade de um protocolo usar outro como peça, como blocos de montar.'],
  ['Interface','O site ou aplicativo que mostra o protocolo e monta a transação para a carteira assinar.'],
  ['Agregador','Serviço que procura, entre vários protocolos, a melhor rota ou o melhor rendimento.'],
  ['Protocolo','Conjunto de contratos que presta um serviço: emprestar, trocar, fazer staking.'],
  ['Perpétuo','Contrato que aposta na alta ou na queda de um preço, sem data de vencimento.'],
  ['Loop','Depositar, tomar emprestado e depositar de novo, várias vezes, para aumentar a exposição.'],
  ['Taxas geradas','Tudo o que os usuários pagam a um protocolo: juros, taxas de troca e outras.'],
  ['Receita do protocolo','A parte das taxas que fica com o protocolo ou com quem tem o token dele.'],
  ['Categoria','O tipo de serviço de um protocolo: empréstimo, DEX, staking líquido, ponte e outros.'],
  ['Exploit','Ataque que usa uma falha do contrato ou da lógica do protocolo para tirar dinheiro.'],
  ['Participação de mercado','Fatia do total que fica com uma rede ou protocolo.'],
  ['Contagem dupla','Quando o mesmo depósito aparece no valor de dois protocolos ao mesmo tempo.'],
  ['Efeito preço','Mudança no valor depositado causada só pela variação do preço dos ativos.'],
  ['Depósito líquido','Quanto entrou menos quanto saiu, medido em quantidade de tokens.']
 ]
});

/* Aba Laboratórios: roteiros com dado real nas ferramentas do ATLAS. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d0={html(){return roteiro(1,'Onde está o dinheiro do DeFi hoje','../../../../mercado/index.html?aba=defi','o Mercado · DeFi',
  ['Abra a aba DeFi do Mercado.','Anote as três redes com mais valor depositado e quanto cada uma tem.','Compare com o gráfico da aula 07 (dados de 06/12/2026): a ordem mudou?','Escolha um protocolo grande da lista e identifique a categoria dele: empréstimo, DEX, staking líquido ou ponte.'],
  'se o ETH subir 20% amanhã e ninguém depositar nada, o que acontece com a fatia do Ethereum no total?')
 +roteiro(2,'Leitura de um protocolo em cinco minutos',FER+'fundamentos/index.html','o Fundamentos de Protocolo',
  ['Abra o Fundamentos de Protocolo e escolha a Aave.','Responda as cinco perguntas da aula 06: categoria, redes, valor depositado, origem do rendimento e histórico.','Veja as taxas geradas nos últimos 30 dias e divida pelo valor depositado: quanto cada dólar gerou no mês?','Repita com outro protocolo de empréstimo e compare os dois números.'],
  'um protocolo que gera muita taxa para pouco dinheiro depositado está melhor ou mais arriscado?');}};
})();
