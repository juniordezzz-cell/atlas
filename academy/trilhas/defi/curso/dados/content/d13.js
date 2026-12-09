/* Curso 3 · Módulo 13: Segurança e risco (08/12/2026). Formato do Curso 1,
   três camadas, escrita destacada. Perdas de 2026: DefiLlama (08/12/2026) e
   crypto.news. Binance (29/10/2026): Al Jazeera. Beanstalk (abr/2022):
   CoinDesk. Interativo "nota-risco" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Cinco portas por onde o dinheiro sai. */
const porta=(x,cor,t1,t2,t3)=>ret(x,14,116,124,cor)+tx(x+58,42,t1,13,cor,700)+tx(x+58,70,t2,11,C.texto)+tx(x+58,88,t3,11,C.texto);
const figPortas='<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +porta(6,C.verm,'Chaves','roubo de quem','controla o contrato')
 +porta(132,C.ambar,'Contrato','erro de','programação')
 +porta(258,C.violeta,'Oráculo','preço errado','ou manipulado')
 +porta(384,C.ciano,'Governança','votação','comprada')
 +porta(510,C.azul,'Site','interface falsa','ou invadida')
 +tx(320,164,'Em 2026, de novo, chaves roubadas foram a causa número 1 das perdas, à frente do erro de contrato.',12,C.texto,600)
 +tx(320,184,'Fontes: crypto.news e Shattered, com dados de 2026.',12,C.mudo)+'</svg>';

/* Os maiores casos de 2026 (US$ milhões). */
const casos=[['Binance (corretora) · out',6360,C.verm],['KelpDAO (rsETH) · abr',290,C.ambar],['Drift · 1º sem.',285,C.ambar],['Step Finance · jan',27,C.violeta]];
const figCasos='<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +casos.map(([n,v,cor],i)=>{const y=8+i*42,w=Math.max(4,Math.round(Math.sqrt(v)/Math.sqrt(6360)*380));return tx(210,y+22,n,13,C.texto,600,'end')+'<rect x="220" y="'+(y+6)+'" width="'+w+'" height="24" rx="5" fill="'+cor+'" opacity="0.75"/>'+tx(228+w,y+23,'US$ '+v.toLocaleString('pt-BR')+' mi',13,C.mudo,0,'start');}).join('')
 +tx(320,186,'Escala em raiz quadrada para caberem juntos. Total de 2026 até 08/12: US$ 8,87 bilhões em 392 casos (DefiLlama).',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';
const FER='../../../../Ferramentas/';

AcademyContent.register({
 id:'d13',
 title:'Segurança e risco',
 icon:'shield-check',
 summary:'Como avaliar um protocolo antes de depositar: chaves, auditoria, poderes de administrador, governança, histórico e quanto colocar em cada um.',
 minutes:60,
 goals:[
  'Reconhecer as cinco portas por onde o dinheiro sai de um protocolo',
  'Avaliar um protocolo com um checklist antes de depositar',
  'Ler o que uma auditoria cobre e o que não cobre',
  'Dividir o dinheiro para que um ataque não leve tudo'
 ],
 history:{
  intro:'Todo módulo deste curso terminou num caso de perda. Este junta tudo: onde os protocolos quebram, como avaliar um antes de depositar e quanto arriscar em cada um.',
  timeline:[
   {when:'abr 2022',title:'Beanstalk',text:'Um atacante compra votos com um empréstimo relâmpago, aprova uma proposta e o protocolo perde cerca de US$ 182 milhões.'},
   {when:'fev 2025',title:'Bybit',text:'Cerca de US$ 1,5 bilhão roubado de uma corretora pela assinatura às cegas de uma carteira multisig (módulo 2).'},
   {when:'abr 2026',title:'KelpDAO',text:'Cerca de US$ 290 milhões tirados da ponte do rsETH (módulo 5).'},
   {when:'29 out 2026',title:'Binance',text:'Cerca de US$ 6,3 bilhões roubados das carteiras quentes, o maior roubo cripto da história.'},
   {when:'dez 2026',title:'Ano recorde',text:'As perdas de 2026 passam de US$ 8,8 bilhões, segundo a DefiLlama.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'portas',camada:'entender',title:'Cinco portas por onde o dinheiro sai',sources:['d13.cryptonews'],blocks:[
   {t:'p',text:'Um protocolo pode perder o dinheiro dos depositantes por **cinco caminhos**. Cada um pede uma defesa diferente:'},
   {t:'base',text:'O que é um contrato inteligente, por que ele não pode ser desfeito e o que é uma auditoria estão no Curso 1.',href:L+'#m5/content',rotulo:'Curso 1 · Módulo 5 · Smart contracts e Web3'},
   {t:'figure',svg:figPortas,caption:'As cinco portas: chaves, contrato, oráculo, governança e site.',alt:'Cinco caixas: chaves roubadas, erro no contrato, oráculo errado, governança comprada e site falso.'},
   {t:'list',items:[
    ['Chaves.','Quem controla o contrato tem as chaves roubadas. Foi a causa número 1 em 2026.'],
    ['Contrato.','Um erro de programação deixa alguém sacar o que não é seu.'],
    ['Oráculo.','Preço errado ou manipulado (módulo 7).'],
    ['Governança.','Alguém compra votos suficientes para aprovar uma proposta que tira o dinheiro (aula 08).'],
    ['Site.','A interface é falsificada ou invadida e pede uma assinatura maliciosa (módulo 2).']]},
   {t:'example',text:'Ana deposita num protocolo auditado e acha que está segura. A auditoria cobre a porta do contrato, mas não diz nada sobre quem guarda as chaves de administrador, que oráculo é usado nem se o site pode ser invadido. Ela estava protegida de uma porta em cinco.'},
   {t:'summary',text:'Chaves, contrato, oráculo, governança e site: um protocolo seguro precisa fechar as cinco portas.'},
   {t:'terms',terms:['Vetor de ataque','Exploit']}
  ]},
  {id:'numeros',camada:'entender',title:'2026 em números',sources:['d13.llama','d13.aljazeera'],blocks:[
   {t:'p',text:'2026 foi o **pior ano da história** em perdas por ataques no cripto, puxado por um caso numa corretora:'},
   {t:'figure',svg:figCasos,caption:'Os maiores casos de 2026. A Binance, sozinha, somou mais que todos os outros juntos.',alt:'Barras em escala de raiz: Binance 6.360 milhões, KelpDAO 290, Drift 285, Step Finance 27.'},
   {t:'data',text:'Até 08/12/2026, a DefiLlama somava cerca de US$ 8,87 bilhões perdidos em 392 casos no ano. O maior foi o da Binance, em outubro, com cerca de US$ 6,36 bilhões.',source:'d13.llama',date:'2026-12-08'},
   {t:'list',title:'O que os números dizem',items:[
    ['Corretora também é alvo.','O maior roubo não foi no DeFi: foi nas carteiras quentes de uma corretora (módulo 3).'],
    ['No DeFi, as pontes e as garantias.','KelpDAO e Drift, os maiores do DeFi no primeiro semestre, somaram cerca de US$ 575 milhões.'],
    ['Chaves acima de código.','A maior parte das perdas veio de chaves e credenciais roubadas, não de erros de programação.']]},
   {t:'example',text:'Bruno achava que deixar tudo numa corretora grande era o mais seguro. Em 29/10/2026, os saques da Binance foram suspensos no mesmo dia do roubo. A empresa prometeu cobrir as perdas, mas ninguém sacou por dias. Segurança é dividir, não escolher um único lugar "seguro".'},
   {t:'summary',text:'2026 passou de US$ 8,8 bilhões em perdas; corretoras e protocolos caíram, quase sempre por chaves.'},
   {t:'terms',terms:['Vetor de ataque','Carteira quente']}
  ]},
  {id:'poderes',camada:'entender',title:'Quem manda no contrato',sources:[],blocks:[
   {t:'p',text:'Muitos protocolos têm alguém com **poderes especiais** sobre o contrato. Saber quem é e o que pode fazer é parte da avaliação:'},
   {t:'list',items:[
    ['Contrato atualizável.','O código pode ser trocado por outro. Permite corrigir erros, mas também trocar por um código malicioso.'],
    ['Chave de administrador.','Pode pausar, mudar parâmetros ou, nos piores casos, mover fundos.'],
    ['Multisig.','O poder é dividido: várias pessoas precisam assinar, como 4 de 7.'],
    ['Timelock.','Toda mudança espera, por exemplo, 48 horas antes de valer. Dá tempo para os usuários saírem se não gostarem.']]},
   {t:'p',text:'**A combinação boa:** multisig com assinantes conhecidos **e** timelock. **A ruim:** uma chave só, sem espera, com poder de mover fundos.'},
   {t:'example',text:'Carla compara dois protocolos. No primeiro, mudanças passam por um multisig de 5 de 9 e esperam 48 horas. No segundo, uma única carteira pode atualizar o contrato na hora. Os dois são auditados, mas no segundo uma chave roubada leva tudo em minutos.'},
   {t:'summary',text:'Veja quem pode mudar o contrato, quantos precisam assinar e quanto tempo a mudança espera.'},
   {t:'terms',terms:['Contrato atualizável','Timelock']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'checklist',camada:'fazer',title:'Simule: avaliar um protocolo',sources:[],blocks:[
   {t:'p',text:'Antes de depositar, passe o protocolo por **sete perguntas**. Marque o que ele tem e veja a nota de risco:'},
   {t:'interactive',kind:'nota-risco',caption:'Marque o que o protocolo tem. A nota sobe ou desce e diz quanto do seu dinheiro faria sentido colocar nele.',alt:'Checklist com sete itens: tempo no ar, auditorias, multisig com timelock, oráculo conhecido, recompensa por falhas, valor depositado e histórico; resultado em risco baixo, médio ou alto.'},
   {t:'list',title:'Onde achar cada resposta',items:[
    ['Tempo no ar e valor depositado.','Na DefiLlama, na página do protocolo.'],
    ['Auditorias e recompensa por falhas.','Na documentação do protocolo, seção de segurança.'],
    ['Histórico de ataques.','Na página de ataques da DefiLlama ou na Rekt News.'],
    ['Multisig, timelock e oráculo.','Na documentação, ou nos painéis de risco como o DeFiSafety.']]},
   {t:'example',text:'Daniel avalia um protocolo novo que paga 30% ao ano: três meses no ar, uma auditoria, uma chave de administrador sem timelock, oráculo próprio. O checklist dá risco alto. Ele coloca no máximo 2% do que tem, só para aprender, ou nada.'},
   {t:'summary',text:'Sete perguntas antes de depositar; risco alto pede pouco dinheiro ou nenhum.'},
   {t:'terms',terms:['Auditoria','Recompensa por falhas']}
  ]},
  {id:'auditoria',camada:'fazer',title:'Ler uma auditoria sem ser programador',sources:[],blocks:[
   {t:'p',text:'Uma **auditoria** é uma revisão do código por uma empresa especializada. Ela ajuda, mas **não é garantia**. Ao abrir o relatório, procure **quatro coisas**:'},
   {t:'list',items:[
    ['Quem auditou.','Empresas conhecidas, como OpenZeppelin, Trail of Bits, Spearbit e Certora, têm histórico público.'],
    ['Quando.','Auditoria de dois anos atrás pode não cobrir o código de hoje.'],
    ['O escopo.','Quais contratos foram revisados. Muitas vezes a ponte ou o oráculo ficam de fora.'],
    ['Os achados.','Problemas graves devem aparecer como "corrigido". "Reconhecido" quer dizer que ficou como estava.']]},
   {t:'list',tom:'ruim',title:'O que a auditoria não cobre',items:[
    ['Chaves.','Quem guarda as chaves de administrador e como.'],
    ['Configuração.','Parâmetros mal ajustados depois da auditoria, como o teto do wstETH (módulo 7).'],
    ['Mudanças futuras.','Código atualizado depois do relatório.']]},
   {t:'example',text:'Elisa abre a auditoria de um cofre: feita por uma empresa conhecida, há oito meses, cobrindo o contrato do cofre mas não a ponte que ele usa. Um achado grave está como "reconhecido". Ela conclui que a auditoria cobre só parte do risco e reduz o valor que pretendia depositar.'},
   {t:'summary',text:'Veja quem auditou, quando, o que ficou de fora e se os achados graves foram corrigidos.'},
   {t:'terms',terms:['Auditoria','Contrato atualizável']}
  ]},
  {id:'dividir',camada:'fazer',title:'Quanto colocar em cada lugar',sources:[],blocks:[
   {t:'p',text:'Nenhum checklist zera o risco. A última defesa é **não colocar tudo no mesmo lugar**:'},
   {t:'list',items:[
    ['Limite por protocolo.','Uma regra comum: no máximo 10% a 20% em cada protocolo grande, e 1% a 5% em cada protocolo novo.'],
    ['Limite por tipo de risco.','Dois cofres que aceitam a mesma garantia são um risco só (módulo 8).'],
    ['Carteiras separadas.','Uma carteira de hardware para guardar e outra para testar protocolos novos (módulo 2).'],
    ['Seguro DeFi.','Alguns serviços vendem cobertura contra falha de contrato. Custam alguns por cento ao ano e têm regras de pagamento; leia antes.']]},
   {t:'example',text:'Fábio tem US$ 50.000 no DeFi: US$ 10.000 na Aave, US$ 10.000 num cofre do Morpho, US$ 8.000 em sUSDS, US$ 7.000 em pool no Scanner, US$ 2.000 em dois protocolos novos e o resto parado na carteira de hardware. Se um deles quebrar amanhã, ele perde no máximo 20%.'},
   {t:'summary',text:'Limite por protocolo, por tipo de risco e por carteira; o ataque que acontecer não leva tudo.'},
   {t:'terms',terms:['Seguro DeFi','Carteira fria']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'chaves',camada:'aprofundar',title:'Estudo de caso: chaves, a porta número 1',sources:['d13.cryptonews','d13.aljazeera'],blocks:[
   {t:'p',text:'Em 2026, a **maior parte das perdas** veio de **chaves e credenciais roubadas**, não de erros de programação. Três casos mostram como:'},
   {t:'list',items:[
    ['Step Finance, janeiro de 2026.','Cerca de US$ 27 milhões tirados do caixa do protocolo depois que uma chave foi comprometida.'],
    ['Bybit, fevereiro de 2025.','Cerca de US$ 1,5 bilhão: os assinantes da multisig aprovaram uma transação que a interface mostrava como normal (módulo 2).'],
    ['Binance, outubro de 2026.','Cerca de US$ 6,3 bilhões das carteiras quentes; a TRM Labs atribuiu ao grupo norte-coreano TraderTraitor.']]},
   {t:'p',text:'**O código pode ser perfeito e o protocolo cair mesmo assim.** Por isso o checklist pergunta quem guarda as chaves, quantos assinam e quanto tempo a mudança espera.'},
   {t:'example',text:'Gabriela lê que um protocolo foi "auditado cinco vezes" e deposita. Meses depois, a chave de um desenvolvedor é roubada por um e-mail falso e o atacante atualiza o contrato. Nenhuma das cinco auditorias olhava para isso. Um timelock de 48 horas teria dado tempo para todos saírem.'},
   {t:'summary',text:'Chaves roubadas são a causa número 1; multisig e timelock protegem onde a auditoria não alcança.'},
   {t:'terms',terms:['Multisig','Timelock']}
  ]},
  {id:'governanca',camada:'aprofundar',title:'Ataque de governança: comprar os votos',sources:['d13.coindesk'],blocks:[
   {t:'p',text:'Em protocolos governados por votação, quem tem mais tokens decide. Se os votos podem ser **comprados ou emprestados** de uma vez, alguém pode aprovar uma proposta que **tira o dinheiro**.'},
   {t:'list',title:'O caso Beanstalk, abril de 2022',items:[
    ['Empréstimo relâmpago.','O atacante tomou emprestado o suficiente para ter a maioria dos votos.'],
    ['Proposta maliciosa.','Aprovou na hora uma proposta que mandava os fundos para ele.'],
    ['Resultado.','O protocolo perdeu cerca de US$ 182 milhões; o atacante devolveu o empréstimo na mesma transação e ficou com cerca de US$ 76 a 80 milhões.']]},
   {t:'list',tom:'bom',title:'As defesas',items:[
    ['Timelock nas propostas.','Entre aprovar e executar, há dias para reagir.'],
    ['Voto com tokens travados.','Só vota quem travou tokens antes, o que impede o voto emprestado.'],
    ['Quórum e guardiões.','Mínimo de participação e um grupo que pode vetar propostas claramente maliciosas.']]},
   {t:'example',text:'Henrique tinha depósitos no Beanstalk e acordou com o protocolo vazio. A proposta tinha sido aprovada e executada na mesma transação, sem tempo para ninguém reagir. Hoje, antes de depositar, ele confere se as propostas do protocolo têm timelock.'},
   {t:'summary',text:'Se os votos podem ser emprestados e executados na hora, a governança é uma porta aberta; timelock e voto travado fecham.'},
   {t:'terms',terms:['Ataque de governança','Empréstimo relâmpago']}
  ]},
  {id:'sinais',camada:'aprofundar',title:'Sinais de golpe e de saída combinada',sources:[],blocks:[
   {t:'p',text:'Nem toda perda é ataque de fora. Às vezes, **quem criou o protocolo** leva o dinheiro: é a **saída combinada** (rug pull). Os sinais costumam aparecer antes:'},
   {t:'list',tom:'ruim',items:[
    ['Rendimento absurdo.','Centenas de por cento ao ano sem explicar de onde vem.'],
    ['Equipe anônima e sem auditoria.','Ninguém responde se algo der errado.'],
    ['Emissão sem limite.','O contrato permite criar tokens à vontade.'],
    ['Administrador pode sacar.','Uma chave consegue mover os depósitos.'],
    ['Pressa.','"Só hoje", "vagas limitadas", "entra antes que acabe".']]},
   {t:'p',text:'Para tokens, o **Scanner de Pools** do ATLAS já manda tokens fracos para os Pendentes, antes de mostrar pools com eles. Use como primeiro filtro, não como garantia.'},
   {t:'example',text:'Igor vê um protocolo pagando 900% ao ano, equipe anônima, sem auditoria, e o contrato deixa o criador sacar. Três sinais de cinco. Ele não deposita. Duas semanas depois, o site sai do ar e os depósitos somem da carteira do protocolo.'},
   {t:'summary',text:'Rendimento absurdo, anonimato, emissão sem limite, administrador que saca e pressa: três sinais juntos, fique fora.'},
   {t:'terms',terms:['Saída combinada','Emissão']}
  ]}
 ],
 quiz:[
  ['Qual foi a causa número 1 das perdas em 2026?',['Erros de programação','Oráculos','Chaves e credenciais roubadas','Governança'],2,'Em 2026, de novo, chaves e credenciais foram a causa número 1.'],
  ['O que uma auditoria NÃO cobre?',['Erros no código revisado','Quem guarda as chaves de administrador','Os contratos do escopo','Os achados do relatório'],1,'Chaves, configuração e mudanças futuras ficam de fora.'],
  ['Para que serve um timelock?',['Dar tempo para os usuários saírem antes de uma mudança valer','Acelerar transações','Travar o seu saque para sempre','Reduzir taxas'],0,'Mudanças esperam, por exemplo, 48 horas.'],
  ['Como o Beanstalk perdeu cerca de US$ 182 milhões?',['Erro no oráculo','Ponte hackeada','Site falso','Votos comprados com empréstimo relâmpago aprovaram uma proposta maliciosa'],3,'A proposta foi aprovada e executada na mesma transação.'],
  ['Um protocolo novo, sem timelock e com oráculo próprio, paga 30% ao ano. Quanto colocar?',['Tudo','Pouco ou nada: risco alto','Metade','O dobro'],1,'Risco alto pede pouco dinheiro ou nenhum.'],
  ['Qual destes é sinal de saída combinada (rug pull)?',['Multisig de 5 de 9','Auditoria recente','Timelock de 48 horas','Administrador que pode sacar os depósitos'],3,'Uma chave que move os depósitos é a porta da saída combinada.']
 ],
 sources:{
  'd13.llama':['DefiLlama · Hacks','https://defillama.com/hacks','Cerca de US$ 8,87 bilhões em 392 casos em 2026, até 08/12/2026; Binance como o maior.'],
  'd13.aljazeera':['Al Jazeera · Binance says $6.3bn stolen in biggest crypto heist in history','https://aljazeera.com/news/2026/10/30/binance-says-6-3bn-stolen-in-biggest-crypto-heist-in-history-what-we-know','Roubo de 29/10/2026 e suspensão dos saques.'],
  'd13.cryptonews':['crypto.news · DeFi has lost $1.3 billion to hacks in 2026','https://crypto.news/defi-hacks-2026-billion-lost-same-attack-keeps-working/','Chaves acima de código; KelpDAO e Drift como os maiores do DeFi no 1º semestre; Step Finance em janeiro.'],
  'd13.coindesk':['CoinDesk · Attacker drains $182M from Beanstalk','https://www.coindesk.com/tech/2022/04/17/attacker-drains-182m-from-beanstalk-stablecoin-protocol','Ataque de governança com empréstimo relâmpago, abril de 2022.']
 },
 glossary:[
  ['Vetor de ataque','O caminho usado por um atacante, como chaves roubadas ou erro de contrato.'],
  ['Contrato atualizável','Contrato cujo código pode ser trocado por quem tem o poder de administrador.'],
  ['Timelock','Espera obrigatória entre aprovar uma mudança e ela valer.'],
  ['Auditoria','Revisão do código de um protocolo por uma empresa especializada.'],
  ['Recompensa por falhas','Prêmio pago a quem encontra e avisa uma falha antes de ela ser explorada; bug bounty.'],
  ['Seguro DeFi','Cobertura paga contra falhas de contrato, com regras próprias de pagamento.'],
  ['Ataque de governança','Aprovar uma proposta maliciosa com votos comprados ou emprestados.'],
  ['Saída combinada','Quando os próprios criadores levam o dinheiro dos depositantes; rug pull.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d13={html(){return roteiro(1,'Avaliar um protocolo de verdade',FER+'fundamentos/index.html','os Fundamentos de Protocolo',
  ['Escolha um protocolo onde você tem ou teria dinheiro.','Nos Fundamentos, veja volume, taxas e receita: o protocolo ganha dinheiro de verdade?','Na DefiLlama, confira tempo no ar, valor depositado e histórico de ataques.','Na documentação, procure auditorias, multisig, timelock e oráculo, e passe pelo checklist da aula 04.'],
  'qual porcentagem do seu dinheiro faria sentido colocar nele?')
 +roteiro(2,'O histórico de ataques','https://defillama.com/hacks','a página de ataques da DefiLlama',
  ['Abra a página de ataques da DefiLlama.','Filtre por 2026 e anote os cinco maiores.','Classifique cada um numa das cinco portas da aula 01.','Veja quantos protocolos que você usa já aparecem na lista.'],
  'que porta aparece mais? Ela é coberta pelas auditorias?');}};
})();
