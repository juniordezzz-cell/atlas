/* Curso 3 · Módulo 10: Pools a fundo (08/12/2026). Formato do Curso 1, três
   camadas, escrita destacada. Meteora DLMM: DefiLlama (05/12/2026). Raydium
   CLMM: relatório do 2º trimestre de 2026 (Blockworks). Fusão Aerodrome +
   Velodrome em Aero (22/10/2026): registro do Scanner do ATLAS. Contas de
   perda impermanente e de concentração: fórmulas padrão de AMM.
   Interativo "faixa-pool" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* A pool por dentro: dois lados que se trocam. */
const figPool='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +ret(200,20,240,120,C.ciano)+tx(320,48,'Pool ETH/USDC',15,C.texto,700)
 +'<rect x="220" y="62" width="95" height="60" rx="8" fill="'+C.azul+'" opacity="0.6"/>'+tx(267,97,'10 ETH',13,C.texto,700)
 +'<rect x="325" y="62" width="95" height="60" rx="8" fill="'+C.verde+'" opacity="0.6"/>'+tx(372,97,'20.000 USDC',13,C.texto,700)
 +tx(100,70,'Alguém compra ETH',13,C.texto,600)+tx(100,90,'põe USDC, tira ETH',12,C.mudo)
 +tx(540,70,'A pool cobra taxa',13,C.texto,600)+tx(540,90,'e ela vai para os LPs',12,C.mudo)
 +tx(320,170,'Quem compra ETH deixa USDC e leva ETH: a pool fica com menos ETH e mais USDC, e o preço do ETH sobe.',12,C.mudo)
 +tx(320,192,'Por isso o LP termina com mais do token que caiu e menos do que subiu.',12,C.ambar,700)+'</svg>';

/* Perda impermanente pela variação de preço. */
const pis=[['−75%',-20.0],['−50%',-5.7],['+25%',-0.6],['+50%',-2.0],['+100%',-5.7],['+200%',-13.4]];
const figPI='<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +pis.map(([r,v],i)=>{const x=50+i*96,h=Math.round(-v*7);return '<rect x="'+x+'" y="30" width="60" height="'+h+'" rx="5" fill="'+C.verm+'" opacity="0.7"/>'+tx(x+30,30+h+18,String(v).replace('.',',')+'%',13,C.texto,700)+tx(x+30,20,r,12,C.mudo);}).join('')
 +tx(320,212,'Perda contra só segurar os dois tokens, numa pool de faixa inteira, antes das taxas. A conta é a mesma para alta ou queda.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';
const FER='../../../../Ferramentas/';

AcademyContent.register({
 id:'d10',
 title:'Pools a fundo',
 icon:'droplets',
 summary:'Faixa concentrada, perda impermanente, pools estáveis, Uniswap v4, Raydium, Orca, Meteora e Aero: como escolher a pool e a faixa.',
 minutes:70,
 goals:[
  'Explicar como uma pool troca tokens e por que o LP fica com o que caiu',
  'Calcular a perda impermanente e o efeito da faixa concentrada',
  'Escolher a pool e a faixa com o Scanner e o Simulador do ATLAS',
  'Separar rendimento de taxas de rendimento de emissão'
 ],
 history:{
  intro:'As pools trocaram o livro de ofertas por uma fórmula. Primeiro com a liquidez espalhada em todos os preços; depois concentrada numa faixa, rendendo mais e exigindo mais atenção.',
  timeline:[
   {when:'2018',title:'Uniswap v1',text:'Nasce a pool automática: dois tokens e a fórmula x × y = k.'},
   {when:'2020',title:'Curve',text:'Pools estáveis, com pouca variação de preço entre stablecoins.'},
   {when:'mai 2021',title:'Uniswap v3',text:'A liquidez concentrada: cada LP escolhe a faixa de preço onde quer trabalhar.'},
   {when:'jan 2025',title:'Uniswap v4',text:'Os hooks (ganchos: pedaços de código que a pool chama em cada operação) permitem pools com regras próprias, como taxa que muda com a volatilidade.'},
   {when:'22 out 2026',title:'Aero',text:'Aerodrome (Base) e Velodrome (Optimism) se fundem na Aero, com emissões novas.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'amm',camada:'entender',title:'Como uma pool troca tokens',sources:[],blocks:[
   {t:'p',text:'Uma **pool de liquidez** guarda dois tokens e troca um pelo outro seguindo uma **fórmula**, sem livro de ofertas. Quem deposita os dois tokens é o **provedor de liquidez (LP)** e ganha as taxas das trocas.'},
   {t:'base',text:'O que é uma DEX, uma pool e um provedor de liquidez, explicado do zero, está no Curso 1.',href:L+'#m6/content',rotulo:'Curso 1 · Módulo 6 · DeFi'},
   {t:'figure',svg:figPool,caption:'Quem compra ETH deixa USDC e leva ETH. A pool fica com mais do token que está sendo vendido.',alt:'Pool com 10 ETH e 20.000 USDC: quem compra ETH põe USDC e tira ETH; a taxa vai para os LPs.'},
   {t:'list',title:'O que o LP ganha e o que sofre',items:[
    ['Ganha taxas.','Cada troca paga uma taxa, como 0,05% ou 0,3%, dividida entre os LPs.'],
    ['Sofre a troca de lado.','Quando o ETH sobe, a pool vende ETH; quando cai, compra. O LP termina com mais do que caiu.']]},
   {t:'example',text:'Ana deposita 1 ETH e 2.000 USDC (ETH a US$ 2.000, valor de exemplo). Se o ETH sobe para US$ 3.000, a pool vende parte do ETH dela: ela fica com cerca de 0,82 ETH e 2.449 USDC, uns US$ 4.899. Se tivesse só segurado, teria US$ 5.000. As taxas precisam cobrir essa diferença.'},
   {t:'summary',text:'A pool troca pela fórmula e paga taxas ao LP, que em troca fica com mais do token que caiu.'},
   {t:'terms',terms:['Pool de liquidez','Provedor de liquidez']}
  ]},
  {id:'perda-impermanente',camada:'entender',title:'Perda impermanente em números',sources:[],blocks:[
   {t:'p',text:'A diferença entre estar na pool e só segurar os dois tokens se chama **perda impermanente**. Ela depende **só de quanto o preço mudou**, não da direção:'},
   {t:'figure',svg:figPI,caption:'Perda impermanente numa pool de faixa inteira. Dobrar ou cair à metade dá a mesma perda: cerca de 5,7%.',alt:'Barras: queda de 75% dá menos 20%; queda de 50% e alta de 100% dão menos 5,7%; alta de 25% dá menos 0,6%; alta de 200% dá menos 13,4%.'},
   {t:'list',items:[
    ['Impermanente.','Se o preço voltar ao ponto de entrada, a perda some.'],
    ['Permanente quando você sai.','Se você retira com o preço longe da entrada, a perda vira real.'],
    ['Compensada pelas taxas.','Uma pool com muito volume pode pagar taxas maiores que a perda.']]},
   {t:'example',text:'Bruno entra numa pool SOL/USDC com US$ 10.000. O SOL dobra. Na pool, ele tem cerca de US$ 14.140; segurando, teria US$ 15.000. A perda de cerca de 5,7% (US$ 860) precisa ser paga pelas taxas. Se a pool rendeu US$ 1.200 em taxas no período, ele ganhou mais que segurando.'},
   {t:'summary',text:'Perda impermanente cresce com a variação do preço; só vale estar na pool se as taxas pagarem mais que ela.'},
   {t:'terms',terms:['Perda impermanente','Taxas geradas']}
  ]},
  {id:'faixa',camada:'entender',title:'Simule: a faixa concentrada',sources:[],blocks:[
   {t:'p',text:'Na **liquidez concentrada** (Uniswap v3 e v4, Raydium CLMM, a pool de faixa concentrada da Raydium, Orca e Aero), você escolhe uma **faixa de preço**. Dentro dela, o seu dinheiro trabalha muito mais; fora dela, **para de render**.'},
   {t:'interactive',kind:'faixa-pool',caption:'Escolha a largura da faixa e o movimento do preço. Veja quanto o dinheiro rende a mais e se a posição ainda está na faixa.',alt:'Simulador de faixa: faixa de 5%, 10%, 25% ou inteira; movimento do preço; multiplicador de taxas e status dentro ou fora da faixa.'},
   {t:'list',title:'A troca que a faixa faz',items:[
    ['Faixa estreita (±5%).','Rende cerca de 40 vezes mais que a faixa inteira enquanto o preço está dentro, mas sai da faixa num movimento comum.'],
    ['Faixa larga (±25%).','Rende cerca de 8 vezes mais e aguenta movimentos maiores.'],
    ['Perda impermanente também multiplica.','Dentro da faixa, a troca de lado é mais rápida: a perda cresce na mesma proporção das taxas.']]},
   {t:'example',text:'Carla põe US$ 5.000 numa faixa de ±5% em ETH/USDC. Numa semana calma, rende como US$ 200.000 numa faixa inteira. Mas o ETH sobe 8% e sai da faixa: ela fica toda em USDC, sem render, e perdeu a alta do ETH.'},
   {t:'summary',text:'Faixa estreita rende mais e sai mais rápido; fora da faixa, a posição para de render e fica toda num token só.'},
   {t:'terms',terms:['Liquidez concentrada','Faixa de preço']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'escolher-pool',camada:'fazer',title:'Escolher a pool com o Scanner',sources:[],blocks:[
   {t:'p',text:'O **Scanner de Pools** do ATLAS lê milhares de pools e mostra **três números** que separam pool boa de armadilha:'},
   {t:'list',items:[
    ['Razão volume ÷ liquidez.','Quanto a pool negocia por dólar depositado. Razão alta significa mais taxas para cada LP.'],
    ['Faixa de taxa (fee tier).','Entre 0,25% e 0,8% costuma ser bom para pares voláteis; 0,01% só faz sentido em pares estáveis; 1% é território de tokens arriscados.'],
    ['Nota.','Combina a razão, a taxa e a qualidade dos tokens. Não é o rendimento ao ano: é um filtro de qualidade.']]},
   {t:'p',text:'**Desconfie do rendimento anual gigante.** Ele quase sempre vem de um dia de volume fora do normal ou de emissão de token (aula 09), não de taxas que se repetem.'},
   {t:'example',text:'Daniel busca pools de ETH/USDC no Scanner. Uma mostra 300% ao ano, mas a razão de hoje é 10 vezes a média da semana: foi um pico. Outra mostra 25% ao ano, com razão estável há 30 dias e taxa de 0,3%. Ele fica com a segunda.'},
   {t:'summary',text:'Escolha pela razão estável, pela taxa certa para o par e pela nota; rendimento gigante quase sempre é pico.'},
   {t:'terms',terms:['Razão volume/liquidez','Faixa de taxa']}
  ]},
  {id:'escolher-faixa',camada:'fazer',title:'Escolher a faixa com o Simulador',sources:[],blocks:[
   {t:'p',text:'O **Simulador de Pools** do ATLAS mostra o **tempo na faixa**: quantos dos últimos dias o preço ficou dentro da faixa que você escolheu.'},
   {t:'list',title:'Como usar',items:[
    ['Escolha a pool no Scanner.','O Simulador lê a pool direto de lá.'],
    ['Teste três larguras.','Por exemplo, ±5%, ±10% e ±20%.'],
    ['Olhe o tempo na faixa.','Se a faixa ficou dentro só 40% dos dias, você renderia em menos da metade do tempo.'],
    ['Compare com o gráfico.','Veja nos períodos de 1 hora, 4 horas e diário onde o preço costuma andar.']]},
   {t:'example',text:'Elisa testa ETH/USDC: ±5% ficou na faixa 35% dos últimos 30 dias; ±15%, 90%. Ela escolhe ±15%: rende menos por dia, mas rende quase todos os dias e não precisa mexer toda semana.'},
   {t:'summary',text:'O tempo na faixa mostra se a largura escolhida teria trabalhado de verdade; prefira a faixa que fica dentro na maior parte dos dias.'},
   {t:'terms',terms:['Tempo na faixa','Faixa de preço']}
  ]},
  {id:'acompanhar',camada:'fazer',title:'Fora da faixa: o que fazer',sources:[],blocks:[
   {t:'p',text:'Quando o preço sai da faixa, você tem **três caminhos**, e cada um custa algo:'},
   {t:'list',items:[
    ['Esperar voltar.','Sem custo, mas sem render enquanto estiver fora. Pode não voltar.'],
    ['Reposicionar.','Retirar e abrir nova faixa em volta do preço atual. Paga taxas de rede e troca, e transforma a perda impermanente em real.'],
    ['Sair.','Retirar e ficar com o que restou. Útil se o par mudou de cenário.']]},
   {t:'list',tom:'ruim',title:'Erros comuns',items:[
    ['Reposicionar toda hora.','As taxas de rede e de troca comem o rendimento.'],
    ['Perseguir o preço numa tendência.','Numa queda forte, cada reposicionamento compra mais do token que está caindo.']]},
   {t:'example',text:'Fábio estava com ±5% em SOL/USDC e o SOL caiu 12%. Ele reposicionou três vezes na mesma semana. Cada vez, a pool o deixava com mais SOL, e o SOL seguia caindo. No fim, teria perdido menos se tivesse escolhido ±20% desde o início e esperado.'},
   {t:'summary',text:'Fora da faixa, espere, reposicione ou saia; reposicionar demais numa tendência piora a perda.'},
   {t:'terms',terms:['Faixa de preço','Perda impermanente']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'estaveis',camada:'aprofundar',title:'Pools estáveis e o risco da paridade',sources:[],blocks:[
   {t:'p',text:'Pools entre ativos que deveriam valer o mesmo, como **USDC/USDT** ou **wstETH/ETH**, quase não têm perda impermanente e cobram taxas muito baixas, como 0,01%.'},
   {t:'list',items:[
    ['Rendimento baixo e estável.','Muito volume, taxa pequena: rende pouco, mas quase todo dia.'],
    ['O risco é a paridade.','Se um dos lados perde a paridade, todo mundo vende esse lado para a pool. O LP termina com quase tudo no token que caiu.']]},
   {t:'example',text:'Gabriela tinha US$ 20.000 numa pool USDC/USDT em março de 2023. Quando o USDC caiu para cerca de US$ 0,88 (módulo 6), quem tinha USDC trocou por USDT na pool. Em horas, ela ficou com quase tudo em USDC. Quando o USDC voltou a US$ 1, ela recuperou; se não tivesse voltado, teria perdido cerca de 12%.'},
   {t:'summary',text:'Pool estável rende pouco e com pouca perda, mas te deixa com o lado que perder a paridade.'},
   {t:'terms',terms:['Pool estável','Paridade']}
  ]},
  {id:'plataformas',camada:'aprofundar',title:'Uniswap v4, Raydium, Orca, Meteora e Aero',sources:['d10.meteora','d10.raydium'],blocks:[
   {t:'p',text:'As principais plataformas de pools usam liquidez concentrada, cada uma com **um jeito próprio**:'},
   {t:'table',caption:'Plataformas de pools, fim de 2026',headers:['Plataforma','Rede','Modelo','Diferencial'],rows:[['Uniswap v4','Ethereum e L2','faixa concentrada com hooks','pools com regras próprias, como taxa dinâmica'],['Raydium CLMM','Solana','faixa concentrada','mais de 80% do volume à vista da Raydium no 2º trimestre de 2026'],['Orca Whirlpools','Solana','faixa concentrada','uma das maiores em volume na Solana'],['Meteora DLMM','Solana','pool em degraus: o preço é dividido em faixas (bins)','taxa que sobe com a volatilidade'],['Aero','Base e Optimism','faixa concentrada e emissões','fusão de Aerodrome e Velodrome em 22/10/2026']]},
   {t:'data',text:'A Meteora DLMM tinha cerca de US$ 101,92 milhões depositados em 05/12/2026, 30,7% a menos em 30 dias, e US$ 4,32 bilhões de volume em 30 dias.',source:'d10.meteora',date:'2026-12-08'},
   {t:'example',text:'Henrique faz LP de SOL/USDC na Meteora porque a taxa sobe nos dias agitados, justamente quando a perda impermanente cresce. O irmão dele usa a Aero na Base pelo token de emissão. Mesmo tipo de pool, motivos diferentes.'},
   {t:'summary',text:'Todas usam faixa concentrada; mudam a rede, o jeito de cobrar taxa e se há emissão de token.'},
   {t:'terms',terms:['Liquidez concentrada','Taxa dinâmica']}
  ]},
  {id:'emissoes',camada:'aprofundar',title:'Taxas ou emissão: de onde vem o rendimento',sources:[],blocks:[
   {t:'p',text:'O rendimento de uma pool tem **duas origens**, e só uma delas se sustenta sozinha:'},
   {t:'list',items:[
    ['Taxas.','Pagas por quem troca. Vêm de uso real e se repetem enquanto houver volume.'],
    ['Emissão.','Tokens novos que o protocolo distribui para atrair LPs, como o AERO. Pagam em token que pode cair de preço com a própria emissão.']]},
   {t:'p',text:'**Quando a emissão é muito alta, o rendimento anunciado engana.** No lançamento da Aero, várias pools mostraram de 1.000% a 9.000% ao ano em emissão; esse número cai rápido conforme mais LPs chegam e o token é vendido.'},
   {t:'example',text:'Igor entra numa pool que anuncia 400% ao ano, quase tudo em emissão. Em um mês, recebe tokens que valiam US$ 3.000 quando ele entrou, mas o preço do token caiu 60% porque todos os LPs vendiam. As taxas de verdade renderam US$ 150. O resultado foi bem menor que o anunciado.'},
   {t:'summary',text:'Taxas vêm de uso real; emissão é token novo que tende a cair. Olhe quanto do rendimento é cada um.'},
   {t:'terms',terms:['Emissão','Taxas geradas']}
  ]}
 ],
 quiz:[
  ['Numa pool ETH/USDC, o ETH sobe muito. Com o que o LP fica?',['Com mais ETH','Com menos ETH e mais USDC','Igual','Só com ETH'],1,'A pool vende ETH para quem compra; o LP fica com mais do lado que caiu (USDC).'],
  ['Qual a perda impermanente se o preço dobra, numa pool de faixa inteira?',['Cerca de 50%','Cerca de 25%','Cerca de 5,7%','Zero'],2,'Dobrar ou cair à metade dá cerca de 5,7%.'],
  ['O que acontece quando o preço sai da faixa concentrada?',['A posição para de render e fica toda num token só','Rende em dobro','A pool fecha','O preço volta sozinho'],0,'Fora da faixa, não há taxas e o LP fica com um lado só.'],
  ['Uma pool mostra 300% ao ano, mas a razão de hoje é 10 vezes a da semana. O que pensar?',['É a melhor pool','A pool está quebrada','Que o rendimento é garantido','Que foi um pico de volume, não um rendimento que se repete'],3,'Rendimento gigante quase sempre é pico ou emissão.'],
  ['Numa pool USDC/USDT, o USDC perde a paridade. O que acontece com o LP?',['Fica com mais USDT','Fica com quase tudo em USDC','Nada muda','Recebe ETH'],1,'Todos vendem o lado que caiu para a pool.'],
  ['Qual rendimento de pool se sustenta sozinho?',['As taxas pagas por quem troca','A emissão de token novo','O preço do token','O rendimento anunciado'],0,'Emissão é token novo, que tende a cair de preço.']
 ],
 sources:{
  'd10.meteora':['DefiLlama · Meteora DLMM','https://defillama.com/protocol/meteora-dlmm','Cerca de US$ 101,92 milhões depositados em 05/12/2026 e US$ 4,32 bilhões de volume em 30 dias.'],
  'd10.raydium':['Blockworks · Raydium Token Holder Report, Q2 2026','https://blockworks.com/api/investor-report/raydium-token-holder-report-q2-2026/pdf','CLMM com 82,6% do volume à vista da Raydium no 2º trimestre de 2026.']
 },
 glossary:[
  ['Pool de liquidez','Contrato que guarda dois tokens e troca um pelo outro por uma fórmula.'],
  ['Provedor de liquidez','Quem deposita os dois tokens numa pool e recebe parte das taxas; LP.'],
  ['Perda impermanente','Diferença entre estar na pool e só segurar os dois tokens, causada pela mudança de preço.'],
  ['Liquidez concentrada','Modelo em que o LP escolhe uma faixa de preço onde o dinheiro trabalha.'],
  ['Faixa de preço','Intervalo de preço escolhido numa pool concentrada; fora dele, a posição não rende.'],
  ['Razão volume/liquidez','Quanto uma pool negocia por dólar depositado; mede a força das taxas.'],
  ['Faixa de taxa','A taxa cobrada por troca numa pool, como 0,05% ou 0,3%; fee tier.'],
  ['Tempo na faixa','Parte dos dias em que o preço ficou dentro da faixa escolhida.'],
  ['Pool estável','Pool entre ativos que deveriam valer o mesmo, como USDC/USDT.'],
  ['Taxa dinâmica','Taxa de pool que muda conforme a volatilidade do mercado.'],
  ['Emissão','Tokens novos distribuídos por um protocolo para atrair usuários.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d10={html(){return roteiro(1,'Escolher uma pool de verdade',FER+'scanner-pools/index.html','o Scanner de Pools',
  ['Busque por ETH/USDC ou SOL/USDC.','Ordene pela nota e anote as três primeiras.','Compare a razão volume/liquidez e a faixa de taxa de cada uma.','Descarte a que tem rendimento muito acima da razão média.'],
  'qual das três você escolheria, e por quê?')
 +roteiro(2,'Testar a faixa antes de entrar',FER+'simulador-de-pool/index.html','o Simulador de Pools',
  ['Abra a pool escolhida no Simulador.','Teste faixas de ±5%, ±10% e ±20%.','Anote o tempo na faixa de cada uma nos últimos 30 dias.','Veja no gráfico onde o preço costuma andar.'],
  'a faixa estreita compensa ficar fora tantos dias?');}};
})();
