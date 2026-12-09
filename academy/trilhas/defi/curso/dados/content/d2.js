/* Curso 3 · Módulo 2: Carteiras a fundo (08/12/2026). Formato do Curso 1,
   aulas em três camadas, escrita destacada (listas, base no Curso 1, links).
   Preços de hardware: lojas e comparativos de 2026. Caso Bybit: análises da
   NCC Group, CertiK e Check Point. EIP-7702: Wintermute e arXiv 2512.12174.
   Interativo "simulador-assinatura" em dados/interativos-defi.js. */
(function(){
const F='font-family="inherit"';
const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',verm:'#f87171',ambar:'#fcd34d',verde:'#6ee7b7',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
const tx=(x,y,t,tam,cor,peso,ancora)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(ancora||'middle')+'" font-size="'+tam+'"'+(peso?' font-weight="'+peso+'"':'')+' fill="'+cor+'">'+t+'</text>';
const ret=(x,y,w,h,cor,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||10)+'" fill="'+C.fundo+'" stroke="'+cor+'" stroke-width="2"/>';

/* Três jeitos de mandar numa conta: uma chave, um contrato, várias chaves. */
const coluna=(x,cor,titulo,linhas,rodape)=>ret(x,10,196,190,cor)+tx(x+98,38,titulo,15,C.texto,700)+linhas.map((l,i)=>tx(x+98,70+i*24,l,12,C.mudo)).join('')+tx(x+98,186,rodape,12,cor,700);
const figContas='<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +coluna(10,C.azul,'Carteira comum',['uma chave privada','manda em tudo','perdeu a chave,','perdeu a conta'],'MetaMask, Phantom')
 +coluna(222,C.ciano,'Carteira inteligente',['um contrato manda','limite de gasto,','recuperação,','taxa paga em USDC'],'contas com EIP-7702')
 +coluna(434,C.violeta,'Multisig 2 de 3',['três chaves','qualquer duas','assinam juntas','uma perdida não basta'],'Safe')
 +tx(320,228,'Quanto mais regras no contrato, mais proteção, e mais coisas para conferir antes de assinar.',12,C.mudo)+'</svg>';

/* O caso Bybit em quatro passos (21/02/2025). */
const passo=(x,cor,data,t1,t2)=>ret(x,30,146,120,cor)+tx(x+73,56,data,13,cor,700)+tx(x+73,84,t1,12,C.texto)+tx(x+73,104,t2,12,C.texto);
const figBybit='<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" '+F+'>'
 +passo(8,C.ambar,'4 fev 2025','computador de um','desenvolvedor invadido')
 +passo(166,C.ambar,'19 fev','código malicioso no','site da carteira Safe')
 +passo(324,C.verm,'21 fev','3 pessoas assinam o que','parecia transferência')
 +passo(482,C.verm,'mesmo dia','US$ 1,5 bilhão','em ETH sai da Bybit')
 +tx(320,184,'O site mostrava uma transferência comum; o que foi assinado entregava o controle da carteira.',12,C.mudo)
 +tx(320,202,'Fontes: NCC Group, CertiK e Check Point, 2025.',12,C.mudo)+'</svg>';

const L='../../../nivel-1/';

AcademyContent.register({
 id:'d2',
 title:'Carteiras a fundo',
 icon:'wallet',
 summary:'Extensão, celular e hardware, carteira inteligente e multisig, e o mais importante: ler o que você assina.',
 minutes:60,
 goals:[
  'Escolher entre carteira de extensão, de celular e de hardware para cada uso',
  'Explicar o que muda numa carteira inteligente e num multisig',
  'Ler uma assinatura e reconhecer aprovação ilimitada, permit e delegação perigosa',
  'Revogar permissões antigas e montar um esquema de carteiras separadas'
 ],
 history:{
  intro:'A carteira começou como um arquivo no computador e virou um chaveiro de várias formas. Os ataques mudaram junto: em vez de roubar a chave, o golpista hoje convence você a assinar.',
  timeline:[
   {when:'2014–2016',title:'As primeiras de hardware',text:'Trezor (2014) e Ledger (2016) lançam aparelhos que guardam a chave fora do computador.'},
   {when:'2016',title:'MetaMask',text:'A extensão de navegador torna fácil conectar uma carteira a um site, e o DeFi nasce em cima disso.'},
   {when:'21 fev 2025',title:'Bybit',text:'Três pessoas assinam, num multisig, uma transação que parecia comum. Saem cerca de US$ 1,5 bilhão.'},
   {when:'7 mai 2025',title:'Pectra e EIP-7702',text:'A atualização do Ethereum deixa uma carteira comum ganhar regras de carteira inteligente, e abre um tipo novo de golpe.'},
   {when:'out 2025',title:'Telas maiores',text:'Ledger Nano Gen5 e Trezor Safe 7 chegam com tela sensível ao toque, para ler melhor o que se assina.'}
  ]
 },
 lessons:[
  /* ---------- ENTENDER ---------- */
  {id:'tipos',camada:'entender',title:'Extensão, celular ou hardware',sources:[],blocks:[
   {t:'p',text:'Toda carteira guarda a mesma coisa: a **chave privada**, o segredo que assina por você. O que muda é **onde essa chave mora**, e isso decide quanto ela fica exposta.'},
   {t:'base',text:'Chave privada, frase de recuperação e autocustódia são explicadas do zero no Curso 1.',href:L+'#m3/content',rotulo:'Curso 1 · Módulo 3 · Criptomoedas e carteiras'},
   {t:'list',items:[
    ['Extensão de navegador (MetaMask, Rabby, Phantom).','A chave fica no computador. É a mais prática para usar sites de DeFi, e a mais exposta: um vírus ou uma extensão falsa pode ler a chave.'],
    ['Aplicativo de celular (as mesmas, mais Trust Wallet e Base App).','A chave fica no celular, que costuma ser mais fechado que o computador. Bom para valores do dia a dia.'],
    ['Carteira de hardware (Ledger, Trezor).','A chave fica num aparelho que nunca a entrega ao computador. Para assinar, você confirma na tela e no botão do próprio aparelho. É a mais segura para guardar.']]},
   {t:'p',text:'As duas primeiras são **carteiras quentes**: a chave está num aparelho ligado à internet. A de hardware é uma **carteira fria**. Nenhuma delas protege de você assinar uma coisa errada; a de hardware só garante que ninguém assina sem você apertar o botão.'},
   {t:'example',text:'Fernanda tem US$ 300 para testar DeFi e US$ 20.000 guardados em ETH. Os US$ 300 ficam numa extensão (Rabby), pronta para usar sites. Os US$ 20.000 ficam numa Ledger, que só sai da gaveta para mover o dinheiro. Se o computador dela pegar vírus, o risco fica nos US$ 300.'},
   {t:'summary',text:'Quente para usar, fria para guardar: o lugar da chave decide o tamanho do risco.'},
   {t:'terms',terms:['Carteira quente','Carteira fria']}
  ]},
  {id:'hardware',camada:'entender',title:'Ledger ou Trezor: o que muda',sources:['d2.precos'],blocks:[
   {t:'p',text:'As duas marcas fazem a mesma coisa principal: guardar a chave fora do computador. As diferenças estão no **código**, no **chip** e na **tela**.'},
   {t:'list',items:[
    ['Ledger.','Usa um chip de segurança (o mesmo tipo de chip de cartão de banco) com software fechado: não dá para conferir todo o código. Tem o serviço pago Ledger Recover, que guarda cópias cifradas da chave com empresas parceiras.'],
    ['Trezor.','Software de código aberto, que qualquer um pode auditar. Os modelos novos também têm chip de segurança. Não oferece guarda da chave por terceiros.'],
    ['Tela.','Quanto maior e mais legível, mais fácil conferir o endereço e o valor antes de apertar o botão. É aqui que se evita a maioria dos golpes.']]},
   {t:'table',caption:'Modelos e preços de lista em 2026 (variam por loja e promoção)',headers:['Faixa','Ledger','Trezor'],rows:[['Entrada','Nano S Plus · cerca de US$ 59–69','Safe 3 · cerca de US$ 59–79'],['Intermediária','Nano Gen5 · US$ 179','Safe 5 · US$ 129'],['Tela grande','Flex · US$ 249','Safe 7 · US$ 249'],['Topo','Stax · US$ 399','—']]},
   {t:'p',text:'**Compre só no site oficial ou em revendedor autorizado.** Aparelho de segunda mão ou de marketplace pode vir com a frase de recuperação já definida por um golpista.'},
   {t:'example',text:'Gustavo compra uma "Ledger lacrada" num marketplace por R$ 200 a menos. Dentro vem um cartão com 24 palavras "de fábrica". Ele usa essas palavras e deposita 0,5 BTC. Dias depois o saldo some: quem vendeu já tinha a frase. Aparelho de verdade nunca vem com frase pronta; você cria a sua.'},
   {t:'summary',text:'Ledger aposta em chip fechado e recuperação paga; Trezor, em código aberto. Nas duas, a tela é onde você se protege.'},
   {t:'terms',terms:['Frase de recuperação','Chip de segurança']}
  ]},
  {id:'inteligente',camada:'entender',title:'Carteira inteligente e multisig',sources:['d2.7702-arxiv'],blocks:[
   {t:'p',text:'Numa carteira comum, **uma chave manda em tudo**: quem tem a chave tem o dinheiro. Numa **carteira inteligente**, quem manda é um **contrato inteligente** com regras, como limite diário de gasto, recuperação por amigos ou pagar a taxa em USDC.'},
   {t:'figure',svg:figContas,caption:'Três formas de controlar uma conta. A carteira inteligente e o multisig põem regras entre a chave e o dinheiro.',alt:'Três colunas: carteira comum com uma chave, carteira inteligente controlada por contrato e multisig dois de três com três chaves.'},
   {t:'list',items:[
    ['Multisig.','Pede várias assinaturas para mover o dinheiro, como "2 de 3": três chaves existem, duas precisam assinar. O mais usado é o Safe, adotado por fundos, protocolos e empresas.'],
    ['EIP-7702.','Desde a atualização Pectra do Ethereum (maio de 2025), uma carteira comum pode delegar seu controle a um contrato e ganhar regras de carteira inteligente sem trocar de endereço. Útil, e perigoso se o contrato for de golpista.']]},
   {t:'example',text:'Uma empresa guarda US$ 2 milhões num Safe 2 de 3. As chaves ficam com a sócia, o sócio e o contador, cada um com uma Ledger. Se o contador perder o aparelho, os dois sócios ainda movem o dinheiro. Se um ladrão roubar uma chave, sozinho ele não consegue nada.'},
   {t:'summary',text:'Carteira inteligente e multisig põem regras no caminho; protegem de uma chave perdida, mas não de todos assinarem a coisa errada.'},
   {t:'terms',terms:['Carteira inteligente','Multisig']}
  ]},

  /* ---------- FAZER ---------- */
  {id:'conectar',camada:'fazer',title:'Conectar a um site sem cair em golpe',sources:[],blocks:[
   {t:'p',text:'**Conectar não é assinar.** Quando você clica em "Conectar carteira", o site só fica sabendo o seu endereço e o saldo, que já são públicos. O risco começa depois, quando o site pede uma **assinatura**.'},
   {t:'list',title:'Antes de conectar',items:[
    ['Confira o endereço do site.','Golpes usam nomes parecidos, como app-uniswap.org ou aave-app.com. Guarde nos favoritos o endereço oficial e entre sempre por ele.'],
    ['Desconfie de anúncio e de link em rede social.','Anúncio pago no buscador já levou muita gente a sites falsos. Entre pelos favoritos.'],
    ['Use a carteira certa.','Para testar um site novo, conecte a carteira de dia a dia, nunca a que guarda o dinheiro grande.']]},
   {t:'p',text:'Depois de usar, **desconecte** o site nas configurações da carteira. Isso não apaga permissões já dadas (a aula 06 mostra como), mas impede que o site veja o endereço quando você voltar.'},
   {t:'example',text:'Hélio busca "Aave" no Google e clica no primeiro resultado, um anúncio. O site é idêntico, mas o endereço é aave-protocol.app. Ele conecta, o site pede uma assinatura para "verificar a carteira", ele assina e perde 4.000 USDC. O endereço oficial é app.aave.com.'},
   {t:'summary',text:'Conectar é seguro; assinar é que pede atenção. Entre sempre pelo endereço oficial salvo nos favoritos.'},
   {t:'terms',terms:['Assinatura','Phishing']}
  ]},
  {id:'ler-assinatura',camada:'fazer',title:'Ler o que você assina',sources:['d2.wintermute'],blocks:[
   {t:'p',text:'Toda assinatura cai em um de **dois tipos**. A **transação** muda algo na rede e paga taxa. A **mensagem** não paga taxa, e por isso parece inofensiva, mas algumas dão a alguém o direito de gastar seus tokens.'},
   {t:'interactive',kind:'simulador-assinatura',caption:'Cinco pedidos de assinatura que aparecem de verdade. Leia o que a carteira mostra e decida: assinar ou recusar.',alt:'Simulador com cinco pedidos de assinatura: troca, aprovação ilimitada, permit, login e delegação de conta. Para cada um, o aluno escolhe assinar ou recusar e vê a explicação.'},
   {t:'list',title:'Os três pedidos mais perigosos',items:[
    ['Aprovação ilimitada.','"Permitir que este contrato gaste ILIMITADO USDC." Vale para sempre. Prefira aprovar só o valor da operação.'],
    ['Permit.','Uma mensagem, sem taxa, que dá a mesma permissão de gastar. É o golpe de assinatura mais comum, justamente porque não parece transação.'],
    ['Delegação da conta (EIP-7702).','Entrega o controle da conta a um contrato. Fora da sua própria carteira, quase sempre é golpe.']]},
   {t:'example',text:'Íris recebe um link de "airdrop grátis" (distribuição de tokens de graça). O site pede uma mensagem com as palavras Permit, spender e um value de 78 dígitos. Ela lembra da aula: mensagem com Permit e valor gigante é permissão para gastar tudo. Recusa e fecha o site. Os 2.000 USDC dela continuam lá.'},
   {t:'summary',text:'Leia quem recebe a permissão, de qual token e quanto; se a carteira não mostrar isso com clareza, não assine.'},
   {t:'terms',terms:['Aprovação','Permit']}
  ]},
  {id:'revogar',camada:'fazer',title:'Revogar permissões antigas',sources:['d2.revoke'],blocks:[
   {t:'p',text:'Toda aprovação que você deu continua valendo até ser **revogada**, mesmo que você nunca mais use o site. Uma falha descoberta anos depois num contrato antigo pode levar os tokens que ele ainda tem permissão de gastar.'},
   {t:'list',title:'Como revisar, em cinco minutos',items:[
    ['Abra um verificador de permissões.','O revoke.cash e o verificador de aprovações do Etherscan mostram tudo o que o seu endereço autorizou, em cada rede.'],
    ['Cole o endereço, sem conectar.','Para só olhar, basta colar o endereço público. Conectar só é preciso na hora de revogar.'],
    ['Revogue o que não usa mais.','Cada revogação é uma transação e paga taxa da rede. Comece pelas ilimitadas e pelos sites que você não reconhece.']]},
   {t:'example',text:'João colou o endereço no revoke.cash e achou 14 aprovações, 6 delas ilimitadas, de sites que usou em 2021. Revogou as 6 na Arbitrum, pagando menos de US$ 0,05 no total. Se um daqueles contratos for atacado, os tokens dele não estão mais na mira.'},
   {t:'summary',text:'Permissão esquecida é porta aberta: revise de tempos em tempos e revogue o que não usa.'},
   {t:'terms',terms:['Revogar','Aprovação']}
  ]},
  {id:'esquema',camada:'fazer',title:'Montar seu esquema de carteiras',sources:[],blocks:[
   {t:'p',text:'Não guarde tudo num lugar só. Quem opera DeFi com segurança costuma ter **três carteiras**, cada uma com um papel:'},
   {t:'list',items:[
    ['Cofre (hardware).','Onde fica o dinheiro grande. Só assina para mover para as outras ou para depósitos longos em protocolos que você conhece bem.'],
    ['Dia a dia (extensão ou celular).','Para usar sites conhecidos, com valores que você aceitaria perder num erro.'],
    ['Teste (descartável).','Para sites novos, airdrops (tokens grátis) e mints (criar um NFT ou token novo). Quase sem saldo. Se for golpe, perde-se pouco.']]},
   {t:'p',text:'**A frase de recuperação do cofre fica fora de qualquer aparelho conectado**: em papel ou placa de metal, guardada em lugar seguro. Nunca em foto, e-mail, nuvem ou bloco de notas do celular.'},
   {t:'example',text:'Karina tem US$ 30.000. Deixa US$ 27.000 na Trezor (cofre), US$ 2.800 na Rabby (dia a dia, Aave e Uniswap) e US$ 200 numa terceira carteira para testar sites novos. Quando caiu num site falso de airdrop, perdeu os US$ 200, e só eles.'},
   {t:'summary',text:'Cofre, dia a dia e teste: separar as carteiras limita qualquer erro ao tamanho da carteira errada.'},
   {t:'terms',terms:['Carteira fria','Frase de recuperação']}
  ]},

  /* ---------- APROFUNDAR ---------- */
  {id:'bybit',camada:'aprofundar',title:'O caso Bybit: quando todos assinam errado',sources:['d2.ncc','d2.certik'],blocks:[
   {t:'p',text:'Em 21 de fevereiro de 2025, a corretora Bybit perdeu cerca de **US$ 1,5 bilhão** em ETH, o maior roubo da história das criptomoedas até então. O dinheiro estava num multisig Safe protegido por carteiras de hardware. Nenhuma chave foi roubada.'},
   {t:'figure',svg:figBybit,caption:'O ataque à Bybit em quatro passos: invadir quem faz o site, trocar o código e esperar que os donos assinem.',alt:'Linha do tempo: 4 de fevereiro, computador de desenvolvedor invadido; 19 de fevereiro, código malicioso no site da Safe; 21 de fevereiro, três pessoas assinam; mesmo dia, 1,5 bilhão sai.'},
   {t:'list',title:'O que deu errado',items:[
    ['O site foi trocado.','Os atacantes invadiram o computador de um desenvolvedor da Safe e puseram código no site que só agia nas carteiras da Bybit.'],
    ['A tela mostrava uma coisa, a assinatura fazia outra.','O site exibia uma transferência comum; o que ia para assinar trocava o contrato da carteira por um do atacante.'],
    ['Assinatura às cegas.','As carteiras de hardware não conseguiam mostrar o conteúdo real em linguagem clara, e os três responsáveis assinaram confiando no site.']]},
   {t:'data',text:'Foram cerca de US$ 1,5 bilhão, incluindo 401.347 ETH, em 21/02/2025. A autoria foi atribuída por pesquisadores ao grupo Lazarus, ligado à Coreia do Norte.',source:'d2.ncc',date:'2026-12-08'},
   {t:'example',text:'A lição vale para quem tem US$ 500. Se a tela do seu aparelho mostra um código que você não entende, ou algo diferente do que o site disse, pare. Assinar às cegas é confiar no site, e o site pode ter sido trocado.'},
   {t:'summary',text:'Multisig e hardware não protegem de assinar sem ler: a última defesa é conferir na tela do aparelho o que está sendo assinado.'},
   {t:'terms',terms:['Assinatura às cegas','Multisig']}
  ]},
  {id:'delegacao',camada:'aprofundar',title:'EIP-7702: a atualização útil que virou golpe',sources:['d2.wintermute','d2.7702-arxiv'],blocks:[
   {t:'p',text:'A **EIP-7702** deixa uma carteira comum assinar uma **autorização de delegação**: a partir dali, o endereço passa a obedecer ao código de um contrato. A ideia era boa, porque permite pagar taxa em USDC ou juntar várias ações num clique.'},
   {t:'p',text:'**O problema:** uma única assinatura entrega a conta inteira. Golpistas espalharam um contrato "varredor", que passa para eles tudo o que chega no endereço, inclusive depósitos futuros.'},
   {t:'data',text:'A Wintermute contou que mais de 80% das delegações EIP-7702 iam para um mesmo contrato varredor, apelidado de CrimeEnjoyor, copiado por vários golpistas.',source:'d2.wintermute',date:'2026-12-08'},
   {t:'list',title:'Como se proteger',items:[
    ['Delegação só pela própria carteira.','Carteiras como MetaMask oferecem a atualização dentro do aplicativo. Pedido de delegação vindo de um site é sinal de alerta.'],
    ['Leia o contrato de destino.','Se a carteira mostrar "delegar para 0x…" sem nome conhecido, recuse.'],
    ['Chave vazada não tem conserto.','Se a sua chave foi exposta, a delegação piora tudo: mova o que sobrou para uma carteira nova.']]},
   {t:'example',text:'Lucas assina, num site de "reivindicar ETH", um pedido de "atualizar conta". Na hora nada some. Uma semana depois, ele recebe 300 USDC de um amigo e o valor sai do endereço no mesmo bloco. A conta obedece ao varredor do golpista desde aquela assinatura.'},
   {t:'summary',text:'Delegação de conta é poder total; só aceite pela própria carteira, nunca por um site.'},
   {t:'terms',terms:['Delegação de conta','Phishing']}
  ]}
 ],
 quiz:[
  ['Fernanda tem US$ 20.000 guardados e US$ 300 para testar sites. Qual é a melhor divisão?',['Tudo numa extensão, para ser prático','Tudo no celular','Os US$ 20.000 numa carteira de hardware e os US$ 300 numa extensão','Tudo numa corretora'],2,'Quente para usar, fria para guardar: o erro no computador fica limitado aos US$ 300.'],
  ['Você clica em "Conectar carteira" num site. O que o site passa a saber?',['O seu endereço e o saldo, que já são públicos','A sua frase de recuperação','A sua chave privada','Nada, conectar não faz nada'],0,'Conectar só mostra o endereço. O risco vem nas assinaturas pedidas depois.'],
  ['Uma mensagem pede Permit, spender 0x3f…c1 e value com 78 dígitos, sem taxa. O que ela faz?',['Só confirma o login','Envia 78 tokens','Dá permissão para gastar todo o seu saldo desse token','Cancela aprovações antigas'],2,'Permit é uma permissão de gasto assinada fora da rede; o valor gigante significa ilimitado.'],
  ['Por que revogar aprovações de sites que você nem usa mais?',['Para ganhar juros','Porque um contrato antigo atacado pode gastar os tokens que ainda tem permissão de gastar','Porque elas cobram taxa todo mês','Para liberar espaço na carteira'],1,'A permissão vale até ser revogada; uma falha futura no contrato vira roubo.'],
  ['No caso Bybit, o que permitiu o roubo de US$ 1,5 bilhão?',['Uma chave privada vazada','Um erro no contrato da Ethereum','A Bybit não usava multisig','Os responsáveis assinaram às cegas uma transação diferente da que o site mostrava'],3,'O site foi trocado e as carteiras de hardware não mostraram claramente o conteúdo real.'],
  ['Um site de airdrop pede para "atualizar sua conta" com delegação EIP-7702. O que fazer?',['Recusar: delegação só pela própria carteira','Aceitar, é uma atualização oficial do Ethereum','Aceitar se a taxa for baixa','Aceitar e revogar depois'],0,'A delegação entrega a conta a um contrato; por site, quase sempre é golpe.']
 ],
 sources:{
  'd2.precos':['Cointelegraph · Crypto hardware wallets compared for 2026','https://cointelegraph.com/magazine/crypto-hardware-wallets-compared-for-2026','Modelos e preços de lista de Ledger e Trezor em 2026.'],
  'd2.ncc':['NCC Group · In-depth technical analysis of the Bybit hack','https://www.nccgroup.com/research/in-depth-technical-analysis-of-the-bybit-hack/','Como o site da Safe foi trocado e o que foi assinado em 21/02/2025.'],
  'd2.certik':['CertiK · Bybit incident technical analysis','https://www.certik.com/resources/blog/bybit-incident-technical-analysis','Contratos maliciosos criados dias antes e a troca do contrato do multisig.'],
  'd2.wintermute':['The Block · Wintermute warns Pectra upgrade leaves users at risk','https://www.theblock.co/amp/post/356481/wintermute-warns-pectra-upgrade-leaves-ethereum-users-at-risk-of-automated-attacks','Mais de 80% das delegações EIP-7702 para um mesmo contrato varredor.'],
  'd2.7702-arxiv':['arXiv · EIP-7702 Phishing Attack (2512.12174)','https://arxiv.org/abs/2512.12174','Análise acadêmica da delegação EIP-7702 como golpe, dezembro de 2025.'],
  'd2.revoke':['Revoke.cash','https://revoke.cash/','Verificador e revogador de permissões de tokens, por rede.']
 },
 glossary:[
  ['Carteira quente','Carteira cuja chave fica num aparelho ligado à internet: extensão ou celular.'],
  ['Carteira fria','Carteira cuja chave fica fora de aparelhos conectados, como uma carteira de hardware.'],
  ['Frase de recuperação','As 12 ou 24 palavras que recriam a chave privada. Quem tem a frase tem o dinheiro.'],
  ['Chip de segurança','Chip feito para guardar segredos sem deixá-los sair, o mesmo tipo usado em cartões de banco.'],
  ['Carteira inteligente','Conta controlada por um contrato com regras, como limite de gasto ou recuperação.'],
  ['Multisig','Carteira que exige várias assinaturas, como 2 de 3, para mover o dinheiro.'],
  ['Assinatura','Confirmação feita com a chave privada. Pode ser uma transação ou uma mensagem.'],
  ['Phishing','Golpe que imita um site, e-mail ou pessoa confiável para fazer você entregar dados ou assinar.'],
  ['Aprovação','Permissão para um contrato gastar seus tokens, até um limite ou sem limite.'],
  ['Permit','Mensagem assinada, sem taxa, que dá a mesma permissão de gastar que uma aprovação.'],
  ['Revogar','Cancelar uma aprovação dada antes, com uma transação.'],
  ['Assinatura às cegas','Assinar sem conseguir ler o conteúdo real da transação na tela da carteira.'],
  ['Delegação de conta','Autorização EIP-7702 que faz o endereço obedecer ao código de um contrato.']
 ]
});

/* Aba Laboratórios. */
const roteiro=(n,titulo,href,ferramenta,passos,pergunta)=>'<section class="panel"><p class="eyebrow">LABORATÓRIO '+n+'</p><h2>'+titulo+'</h2><ol class="lab-passos">'+passos.map(p=>'<li>'+p+'</li>').join('')+'</ol><p class="muted"><strong>Para pensar:</strong> '+pergunta+'</p><a class="btn primary" href="'+href+'" target="_top">Abrir '+ferramenta+' →</a></section>';
AcademyLabs.d2={html(){return roteiro(1,'Revisar as suas permissões, sem conectar nada','https://revoke.cash/','o Revoke.cash',
  ['Copie o endereço público da sua carteira de dia a dia.','Cole no Revoke.cash, sem clicar em conectar.','Troque a rede no topo (Ethereum, Base, Arbitrum) e conte quantas aprovações existem em cada uma.','Marque as ilimitadas e as de sites que você não reconhece: são as primeiras a revogar.'],
  'quanto custaria revogar tudo na Base e no Ethereum, com as taxas da aula 03 do módulo 1?')
 +roteiro(2,'Treino de assinatura','../#d2/content','o simulador da aula 05',
  ['Abra a aula 05 deste módulo e faça os cinco pedidos do simulador sem olhar as dicas.','Anote quais você errou e por quê.','Abra a sua carteira de dia a dia e veja como ela mostra uma aprovação: aparece o valor? Aparece quem recebe?','Se a sua carteira não mostra isso com clareza, compare com outra (Rabby, por exemplo, mostra o risco antes de assinar).'],
  'se um site legítimo pede aprovação ilimitada, vale a pena aprovar só o valor da operação e pagar a taxa de novo na próxima vez?');}};
})();
