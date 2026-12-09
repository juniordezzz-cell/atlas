/* Curso 3 · DeFi — lista de módulos, fontes e glossário (06/12/2026).
   Mesmo formato do Curso 1 (academy/nivel-1/curso/assets/js/course.js).
   Ids d0…d13: nunca casam com os painéis do Curso 1 presos a m1…m10.
   Módulo sem "lessons" aparece como "Em breve" (ATLAS_CURSO.emBreve). Cada
   módulo pronto chama AcademyContent.register em dados/content/dN.js. */
const SOURCES = {};
const GLOSSARY = [];
const COURSE = [
 {id:'d0',title:'Mapa do DeFi',icon:'map',summary:'O que o DeFi resolve, as cinco camadas, o caminho do curso e os números de hoje.',minutes:45,goals:['Separar o que o DeFi resolve do que ele não resolve','Reconhecer as cinco camadas e um nome real em cada uma','Saber onde cada assunto é aprofundado no curso'],sections:[]},
 {id:'d1',title:'Redes',icon:'network',summary:'Ethereum, Base, Arbitrum, Solana e BNB Chain: taxa, tempo, quem valida e como sair de uma L2.',minutes:60,goals:['Separar L1 de L2 e explicar por que a L2 é mais barata','Comparar as cinco redes pela taxa, tempo e quem valida','Escolher a rede de uma operação e saber como sair dela'],sections:[]},
 {id:'d2',title:'Carteiras a fundo',icon:'wallet',summary:'Extensão, celular, Ledger e Trezor, carteira inteligente, multisig e como ler uma assinatura.',minutes:60,goals:['Escolher entre extensão, celular e hardware','Ler uma assinatura e reconhecer as perigosas','Revogar permissões e separar carteiras'],sections:[]},
 {id:'d3',title:'Corretoras e agregadores',icon:'repeat',summary:'CEX, DEX e agregadores (Jupiter, 1inch, CoW): rota, ordem a mercado e limite, entrar e sair em reais.',minutes:60,goals:['Saber quando usar CEX, DEX ou agregador','Usar ordem limitada e deslizamento sem cair em ataque sanduíche','Entrar e sair em reais dentro das regras do Banco Central'],sections:[]},
 {id:'d4',title:'Embrulhados e pontes',icon:'package',summary:'BTC, WBTC, cbBTC e tBTC; ETH e WETH; USDC nativo e USDC.e: quem guarda o original.',minutes:50,goals:['Dizer quem guarda o bitcoin no WBTC, no cbBTC e no tBTC','Conferir um token e atravessar uma ponte com segurança','Reconhecer os riscos das pontes pelos ataques reais'],sections:[]},
 {id:'d5',title:'Staking e restaking',icon:'layers',summary:'stETH, wstETH, jitoSOL e mSOL, a taxa de troca que cresce e os riscos do restaking.',minutes:55,goals:['Entender por que um token de staking vale cada vez mais ETH','Entrar, sair e usar um token de staking como garantia','Reconhecer o risco do restaking pelo caso rsETH'],sections:[]},
 {id:'d6',title:'Stablecoins no DeFi',icon:'circle-dollar-sign',summary:'USDS, sUSDS, DAI, USDe, GHO e crvUSD: como cada uma segura o US$ 1 e onde usar.',minutes:60,goals:['Comparar os mecanismos das stablecoins do DeFi','Dizer de onde vem o rendimento do sUSDS e do sUSDe','Entender o caso do USDe em outubro de 2025'],sections:[]},
 {id:'d7',title:'Oráculos',icon:'radio-tower',summary:'Chainlink, Pyth, RedStone e Chronicle: push e pull, e como um preço errado vira liquidação.',minutes:45,goals:['Explicar push e pull e o risco de manipulação'],sections:[]},
 {id:'d8',title:'Empréstimo a fundo',icon:'landmark',summary:'Aave, Morpho, Kamino, Spark, Euler e Fluid: a mesma operação em protocolos diferentes, e os cofres com curador.',minutes:75,goals:['Comparar Aave, Morpho e Kamino numa mesma operação'],sections:[]},
 {id:'d9',title:'Alavancagem e loops',icon:'trending-up',summary:'Kamino Multiply, eMode e loops: quanto rende de verdade e onde fica o preço de liquidação.',minutes:60,goals:['Calcular o rendimento líquido e a liquidação de um loop'],sections:[]},
 {id:'d10',title:'Pools a fundo',icon:'droplets',summary:'Faixa concentrada, pools estáveis, Uniswap v4, Raydium, Orca, Meteora e Aerodrome.',minutes:70,goals:['Escolher a faixa de uma pool e medir o risco'],sections:[]},
 {id:'d11',title:'Derivativos',icon:'activity',summary:'Perpétuos em DEX, funding, opções, Deribit e opções on-chain, e como proteger uma pool.',minutes:70,goals:['Entender funding, liquidação de perpétuo e o ganho de uma opção'],sections:[]},
 {id:'d12',title:'Ações e RWA no DeFi',icon:'building-2',summary:'xStocks como garantia e em pool, os tokens da SpaceX e os riscos do fim de semana.',minutes:55,goals:['Avaliar os riscos de usar ações tokenizadas no DeFi'],sections:[]},
 {id:'d13',title:'Segurança e risco',icon:'shield-check',summary:'Como avaliar um protocolo: auditoria, poderes de administrador, governança e histórico de ataques.',minutes:60,goals:['Avaliar o risco de um protocolo antes de depositar'],sections:[]}
];
