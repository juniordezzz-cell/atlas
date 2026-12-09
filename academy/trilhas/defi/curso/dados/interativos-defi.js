/* Curso 3 · DeFi — interativos próprios (06/12/2026). Mesmo padrão do
   motor (academy/nivel-1/curso/assets/js/academy-interativos.js):
   html[kind]() devolve o esqueleto; ligar[kind](fig) dá vida a ele.
   Carregado depois do motor; só acrescenta kinds, não muda os do Curso 1. */
(function(){
 if(typeof AcademyInterativos==='undefined')return;
 const C={azul:'#60a5fa',ciano:'#67e8f9',violeta:'#a78bfa',ambar:'#fcd34d',fundo:'#111c30',linha:'#2a3b55',mudo:'#a9b8cf',texto:'#e2e8f0'};
 const $=(fig,s)=>fig.querySelector(s),$$=(fig,s)=>[...fig.querySelectorAll(s)];

 /* As cinco camadas do DeFi, de cima para baixo. */
 const CAMADAS=[
  {id:'interface',nome:'Interface',sub:'sites e carteiras',cor:C.linha,
   texto:'O que você vê e clica: o site do protocolo e a carteira que assina. A interface só monta a transação; quem executa é o contrato. Um site falso pode montar uma transação que rouba você.',
   nomes:'MetaMask, Rabby, Phantom, o site app.aave.com',mod:'Módulo 2 · Carteiras a fundo'},
  {id:'agregador',nome:'Agregadores',sub:'a melhor rota',cor:C.violeta,
   texto:'Procuram, entre vários protocolos, a troca mais barata ou o rendimento maior, e dividem a operação se compensar.',
   nomes:'Jupiter, 1inch, CoW Swap, cofres do Morpho',mod:'Módulo 3 · Corretoras e agregadores, e módulo 8'},
  {id:'protocolo',nome:'Protocolos',sub:'o serviço',cor:C.ciano,
   texto:'Os contratos que fazem o serviço: emprestar, trocar, fazer staking, operar perpétuos. Dependem de oráculos para saber os preços.',
   nomes:'Aave, Morpho, Kamino, Uniswap, Raydium, Aero, Lido, Hyperliquid; oráculos Chainlink e Pyth',mod:'Módulos 5 e 7 a 11'},
  {id:'ativo',nome:'Ativos',sub:'moedas e tokens',cor:C.azul,
   texto:'O que se deposita, empresta e troca. Cada ativo traz o próprio risco: um token embrulhado depende de quem guarda o original; uma stablecoin, do que segura o US$ 1.',
   nomes:'ETH, SOL, USDC, USDS, WBTC, cbBTC, stETH, ações tokenizadas',mod:'Módulos 4, 5, 6 e 12'},
  {id:'rede',nome:'Rede',sub:'onde tudo fica registrado',cor:C.ambar,
   texto:'A blockchain que registra tudo. Define a taxa, o tempo de confirmação e quem valida. Se a rede para, nada em cima dela funciona.',
   nomes:'Ethereum, Base, Arbitrum, Solana, BNB Chain',mod:'Módulo 1 · Redes'}
 ];

 AcademyInterativos.html['mapa-defi']=()=>{
  const faixas=CAMADAS.map((c,i)=>{const y=8+i*48;return '<g class="md-'+c.id+'" data-camada="'+c.id+'" style="cursor:pointer"><rect x="20" y="'+y+'" width="600" height="40" rx="10" fill="'+C.fundo+'" stroke="'+c.cor+'" stroke-width="2"/><text x="40" y="'+(y+26)+'" font-size="16" font-weight="700" fill="'+C.texto+'">'+c.nome+'</text><text x="600" y="'+(y+26)+'" text-anchor="end" font-size="13" fill="'+C.mudo+'">'+c.sub+'</text></g>';}).join('');
  return '<svg viewBox="0 0 640 252" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true">'+faixas+'</svg>'
   +'<div class="cena-controles" role="group" aria-label="Escolha uma camada">'+CAMADAS.map(c=>'<button class="btn small" type="button" data-camada="'+c.id+'" aria-pressed="false">'+c.nome+'</button>').join('')+'</div>'
   +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado">Escolha uma camada.</p><p class="md-nomes"></p><p class="md-mod"></p></div>';
 };

 AcademyInterativos.ligar['mapa-defi']=fig=>{
  const mostrar=id=>{
   const c=CAMADAS.find(x=>x.id===id);if(!c)return;
   CAMADAS.forEach(x=>$$(fig,'.md-'+x.id).forEach(g=>g.classList.toggle('aceso',x.id===id)));
   $$(fig,'button[data-camada]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.camada===id)));
   $(fig,'.cena-estado').textContent=c.nome+': '+c.texto;
   $(fig,'.md-nomes').textContent='Exemplos: '+c.nomes+'.';
   $(fig,'.md-mod').textContent='No curso: '+c.mod+'.';
  };
  $$(fig,'[data-camada]').forEach(el=>el.addEventListener('click',()=>mostrar(el.dataset.camada)));
  mostrar('protocolo');
 };

 /* Módulo 1: a mesma troca em cinco redes. Taxa da rede lida nos rastreadores
    em 06/12/2026, 15h26 UTC; segurança na L2BEAT; valor depositado na DefiLlama.
    Na Solana, só a taxa base (5.000 lamports, SOL a US$ 61,65). */
 const REDES=[
  {id:'eth',nome:'Ethereum',tipo:'L1',taxa:0.117,taxaTxt:'US$ 0,12',cor:C.azul,bloco:'12 s',final:'cerca de 13 min',valida:'cerca de 950 mil validadores, com ETH em staking',tvl:'US$ 31,77 bi',nota:'A mais cara das cinco e a mais difícil de parar; tem mais da metade do DeFi.'},
  {id:'base',nome:'Base',tipo:'L2 do Ethereum',taxa:0.001,taxaTxt:'US$ 0,001',cor:C.ciano,bloco:'2 s',final:'segundos na Base; definitiva quando o lote fecha no Ethereum',valida:'1 sequenciador, da Base (Coinbase); o Ethereum é o juiz',tvl:'US$ 3,57 bi',nota:'Sair pela ponte oficial leva cerca de 5 dias.'},
  {id:'arb',nome:'Arbitrum',tipo:'L2 do Ethereum',taxa:0.006,taxaTxt:'US$ 0,006',cor:C.violeta,bloco:'0,25 s',final:'segundos na Arbitrum; definitiva quando o lote fecha no Ethereum',valida:'1 sequenciador, da Offchain Labs; o Ethereum é o juiz',tvl:'US$ 1,03 bi',nota:'Sair pela ponte oficial leva 6 dias e 8 horas.'},
  {id:'sol',nome:'Solana',tipo:'L1',taxa:0.0003,taxaTxt:'a partir de US$ 0,0003',cor:'#6ee7b7',bloco:'0,4 s',final:'meta de 0,15 s com o Alpenglow, ativo desde 21/10/2026',valida:'menos de 800 validadores, com SOL em staking',tvl:'US$ 4,12 bi',nota:'Só a taxa base; em horas cheias a taxa de prioridade soma.'},
  {id:'bnb',nome:'BNB Chain',tipo:'L1',taxa:0.005,taxaTxt:'US$ 0,005',cor:C.ambar,bloco:'0,45 s',final:'cerca de 1 s',valida:'poucas dezenas de validadores, eleitos por quem faz staking de BNB',tvl:'US$ 3,55 bi',nota:'Blocos de 0,45 s desde a atualização Fermi, em janeiro de 2026.'}
 ];
 const VALORES=[20,200,2000];
 const pct=v=>{const s=v>=0.1?v.toFixed(2):String(+v.toPrecision(2));return s.replace('.',',')+'%';};

 AcademyInterativos.html['cinco-redes']=()=>
  '<div class="cena-controles" role="group" aria-label="Tamanho da troca">'+VALORES.map(v=>'<button class="btn small" type="button" data-valor="'+v+'" aria-pressed="false">Troca de US$ '+v.toLocaleString('pt-BR')+'</button>').join('')+'</div>'
  +'<svg class="cr-barras" viewBox="0 0 640 206" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true">'
  +REDES.map((r,i)=>{const y=6+i*38;return '<g class="cr-'+r.id+'" data-rede="'+r.id+'" style="cursor:pointer"><text x="110" y="'+(y+21)+'" text-anchor="end" font-size="14" font-weight="600" fill="'+C.texto+'">'+r.nome+'</text><rect class="cr-barra" x="120" y="'+(y+5)+'" width="4" height="22" rx="5" fill="'+r.cor+'" opacity="0.75"/><text class="cr-rot" x="130" y="'+(y+21)+'" font-size="13" fill="'+C.mudo+'"></text></g>';}).join('')
  +'<text x="320" y="200" text-anchor="middle" font-size="12" fill="'+C.mudo+'">Taxa da rede como % da troca. A taxa da pool vem à parte. Rastreadores, 06/12/2026.</text></svg>'
  +'<div class="cena-controles" role="group" aria-label="Escolha uma rede">'+REDES.map(r=>'<button class="btn small" type="button" data-rede="'+r.id+'" aria-pressed="false">'+r.nome+'</button>').join('')+'</div>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p><p class="md-mod"></p></div>';

 AcademyInterativos.ligar['cinco-redes']=fig=>{
  const max=Math.max(...REDES.map(r=>r.taxa));
  const valor=v=>{
   $$(fig,'button[data-valor]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.valor===v)));
   REDES.forEach(r=>{
    const g=$(fig,'.cr-'+r.id),w=Math.max(4,Math.round(r.taxa/max*330));
    g.querySelector('.cr-barra').setAttribute('width',w);
    const t=g.querySelector('.cr-rot');t.setAttribute('x',128+w);t.textContent=r.taxaTxt+' · '+pct(r.taxa/v*100);
   });
  };
  const rede=id=>{
   const r=REDES.find(x=>x.id===id);if(!r)return;
   REDES.forEach(x=>$(fig,'.cr-'+x.id).classList.toggle('aceso',x.id===id));
   $$(fig,'button[data-rede]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rede===id)));
   $(fig,'.cena-estado').textContent=r.nome+' ('+r.tipo+'): uma troca custa '+r.taxaTxt+'. '+r.nota;
   $(fig,'.md-nomes').textContent='Bloco a cada '+r.bloco+'; confirmação final: '+r.final+'. Quem valida: '+r.valida+'.';
   $(fig,'.md-mod').textContent='Valor depositado no DeFi: '+r.tvl+' (DefiLlama, 06/12/2026).';
  };
  $$(fig,'button[data-valor]').forEach(b=>b.addEventListener('click',()=>valor(+b.dataset.valor)));
  $$(fig,'[data-rede]').forEach(el=>el.addEventListener('click',()=>rede(el.dataset.rede)));
  valor(20);rede('eth');
 };

 /* Módulo 2: simulador de assinatura. Cinco pedidos reais; o aluno decide
    assinar ou recusar e vê a explicação. Endereços abreviados e fictícios. */
 const PEDIDOS=[
  {id:'troca',nome:'Troca',site:'app.uniswap.org',tipo:'Transação · taxa da rede US$ 0,12',linhas:['Enviar: 100 USDC','Receber: ~0,069 ETH','Contrato: Uniswap Router (verificado)'],certo:'assinar',
   explica:'Site oficial, e a carteira mostra exatamente o que sai e o que entra. É uma troca comum.'},
  {id:'approve',nome:'Aprovação',site:'app.novo-farm.xyz',tipo:'Transação · taxa da rede US$ 0,05',linhas:['Permitir que 0x7a25…488d gaste:','ILIMITADO USDC','Contrato sem nome conhecido'],certo:'recusar',
   explica:'Permissão ilimitada para um contrato desconhecido vale para sempre e alcança todo o seu USDC. Num site confiável, edite o valor para só o da operação.'},
  {id:'permit',nome:'Permit',site:'claim-usdc-bonus.com',tipo:'Mensagem · sem taxa',linhas:['Permit','spender: 0x3f9b…c1e0','value: 115792089237316195423570985…','deadline: 2099'],certo:'recusar',
   explica:'Não custa taxa e parece só uma mensagem, mas é permissão para gastar todo o token. O valor gigante quer dizer ilimitado. É o golpe de assinatura mais comum.'},
  {id:'login',nome:'Login',site:'app.aave.com',tipo:'Mensagem · sem taxa',linhas:['"Bem-vindo ao Aave.','Assine para entrar.','Isto não move fundos nem custa taxa."','Nonce: 8f3a21'],certo:'assinar',
   explica:'Texto legível, site oficial, nenhuma palavra de permissão (Permit, spender, approve). Só prova que a carteira é sua.'},
  {id:'delega',nome:'Delegação',site:'eth-airdrop-claim.app',tipo:'Autorização EIP-7702',linhas:['Atualizar conta','Delegar para: 0x9e04…b7a2','Rede: Ethereum'],certo:'recusar',
   explica:'Entrega o controle da conta a um contrato, inclusive dos depósitos futuros. Pedido vindo de site de airdrop é golpe; delegação legítima vem da própria carteira.'}
 ];

 AcademyInterativos.html['simulador-assinatura']=()=>
  '<div class="cena-controles" role="group" aria-label="Escolha um pedido">'+PEDIDOS.map((p,i)=>'<button class="btn small" type="button" data-pedido="'+p.id+'" aria-pressed="false">'+(i+1)+'. '+p.nome+'</button>').join('')+'</div>'
  +'<div class="sa-carteira" aria-live="polite"><p class="sa-site"></p><p class="sa-tipo"></p><pre class="sa-linhas"></pre></div>'
  +'<div class="cena-controles" role="group" aria-label="Sua decisão"><button class="btn small" type="button" data-decide="assinar">Assinar</button><button class="btn small" type="button" data-decide="recusar">Recusar</button></div>'
  +'<p class="cena-estado sa-resultado" aria-live="polite">Leia o pedido e decida.</p><p class="md-mod sa-placar"></p>';

 AcademyInterativos.ligar['simulador-assinatura']=fig=>{
  let atual=PEDIDOS[0];const feitos={};
  const placar=()=>{const n=Object.keys(feitos).length,ok=Object.values(feitos).filter(Boolean).length;$(fig,'.sa-placar').textContent=n?('Acertos: '+ok+' de '+n+(n===PEDIDOS.length?(ok===n?'. Você leu todos certo.':'. Refaça os que errou.'):'')):'';};
  const abre=id=>{
   atual=PEDIDOS.find(p=>p.id===id)||PEDIDOS[0];
   $$(fig,'button[data-pedido]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pedido===atual.id)));
   $(fig,'.sa-site').textContent='Site: '+atual.site;
   $(fig,'.sa-tipo').textContent=atual.tipo;
   $(fig,'.sa-linhas').textContent=atual.linhas.join('\n');
   const r=$(fig,'.sa-resultado');r.textContent='Leia o pedido e decida.';r.classList.remove('sa-ok','sa-erro');
  };
  $$(fig,'button[data-pedido]').forEach(b=>b.addEventListener('click',()=>abre(b.dataset.pedido)));
  $$(fig,'button[data-decide]').forEach(b=>b.addEventListener('click',()=>{
   const ok=b.dataset.decide===atual.certo;feitos[atual.id]=ok;
   const r=$(fig,'.sa-resultado');r.classList.toggle('sa-ok',ok);r.classList.toggle('sa-erro',!ok);
   r.textContent=(ok?'Certo: ':'Cuidado: o certo era '+atual.certo+'. ')+atual.explica;placar();
  }));
  abre('troca');
 };

 /* Módulo 3: rota do agregador. Duas pools x·y=k de SOL/USDC (sem taxa),
    preço de 60; a maior tem o dobro da menor. Números ilustrativos. */
 const POOLS=[{nome:'Pool maior',sol:20000,usdc:1200000},{nome:'Pool menor',sol:10000,usdc:600000}];
 const recebe=(p,usd)=>p.sol*usd/(p.usdc+usd);
 const fmt=(v,d)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});

 AcademyInterativos.html['rota-agregador']=()=>
  '<div class="cena-controles" role="group" aria-label="Tamanho da troca">'+[1000,20000,100000].map(v=>'<button class="btn small" type="button" data-troca="'+v+'" aria-pressed="false">US$ '+v.toLocaleString('pt-BR')+'</button>').join('')+'</div>'
  +'<svg class="ra-barras" viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true">'
  +['tela','uma','dividido'].map((k,i)=>{const y=8+i*44,nome=['Preço da tela','Tudo na pool maior','Dividido (2/3 + 1/3)'][i],cor=[C.linha,C.ambar,C.ciano][i];return '<text x="168" y="'+(y+21)+'" text-anchor="end" font-size="13" font-weight="600" fill="'+C.texto+'">'+nome+'</text><rect class="ra-'+k+'" x="178" y="'+(y+5)+'" width="4" height="22" rx="5" fill="'+cor+'" opacity="0.8"/><text class="ra-rot-'+k+'" x="186" y="'+(y+21)+'" font-size="13" fill="'+C.mudo+'"></text>';}).join('')
  +'</svg><p class="cena-estado ra-estado" aria-live="polite"></p>';

 AcademyInterativos.ligar['rota-agregador']=fig=>{
  const mostra=usd=>{
   $$(fig,'button[data-troca]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.troca===usd)));
   const tela=usd/60,uma=recebe(POOLS[0],usd),div=recebe(POOLS[0],usd*2/3)+recebe(POOLS[1],usd/3);
   const vals={tela,uma,dividido:div};
   Object.entries(vals).forEach(([k,v])=>{const w=Math.max(4,Math.round(v/tela*300));$(fig,'.ra-'+k).setAttribute('width',w);const t=$(fig,'.ra-rot-'+k);t.setAttribute('x',184+w);t.textContent=fmt(v,1)+' SOL'+(k==='tela'?'':' · '+fmt((1-v/tela)*100,2)+'% abaixo');});
   const ganho=div-uma;
   $(fig,'.ra-estado').textContent='Troca de US$ '+usd.toLocaleString('pt-BR')+': dividir entrega '+fmt(ganho,ganho<0.1?3:2)+' SOL a mais, cerca de US$ '+fmt(ganho*60,ganho*60<10?2:0)+'. '+(ganho*60<5?'Em troca pequena, a diferença nem paga a taxa de rede do segundo pedaço.':'Quanto maior a troca, mais vale dividir.');
  };
  $$(fig,'button[data-troca]').forEach(b=>b.addEventListener('click',()=>mostra(+b.dataset.troca)));
  mostra(100000);
 };

 /* Módulo 4: comparador de custódia dos BTC embrulhados (CoinGecko e
    Threshold, dez/2026). Os pontos mostram quem precisa concordar. */
 const BTCS=[
  {id:'wbtc',nome:'WBTC',cor:C.ambar,pontos:2,precisa:2,guarda:'BitGo e BiT Global, duas empresas',move:'as custodiantes',resgate:'por empresas credenciadas; para a maioria, vender numa corretora ou DEX',bloqueia:'não',oferta:'117.481',risco:'Depende de duas empresas; a entrada da BiT Global, ligada a Justin Sun, em 2024, gerou desconfiança.'},
  {id:'cbbtc',nome:'cbBTC',cor:C.azul,pontos:1,precisa:1,guarda:'Coinbase, uma empresa de capital aberto nos EUA',move:'a Coinbase',resgate:'depositar na Coinbase e sacar em bitcoin',bloqueia:'sim, a Coinbase pode bloquear endereços',oferta:'106.881',risco:'Tudo depende de uma empresa só, regulada nos EUA, que pode congelar endereços por ordem legal.'},
  {id:'tbtc',nome:'tBTC',cor:C.verde,pontos:100,precisa:51,guarda:'um grupo de 100 assinantes independentes',move:'51 dos 100 assinantes',resgate:'pelo aplicativo da Threshold, direto para uma carteira Bitcoin',bloqueia:'não',oferta:'2.910 negociáveis',risco:'Não depende de uma empresa, mas é pequeno, tem conselho que pode pausar e ficou parado de 30/10 a 10/11/2026.'}
 ];
 AcademyInterativos.html['custodia-btc']=()=>
  '<div class="cena-controles" role="group" aria-label="Escolha o embrulhado">'+BTCS.map(b=>'<button class="btn small" type="button" data-btc="'+b.id+'" aria-pressed="false">'+b.nome+'</button>').join('')+'</div>'
  +'<svg class="cb-pontos" viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p><p class="md-mod"></p></div>';
 AcademyInterativos.ligar['custodia-btc']=fig=>{
  const mostra=id=>{
   const b=BTCS.find(x=>x.id===id)||BTCS[0];
   $$(fig,'button[data-btc]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.btc===b.id)));
   let s='';
   if(b.pontos===100){for(let i=0;i<100;i++){const x=150+(i%25)*14,y=12+Math.floor(i/25)*16;s+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+(i<b.precisa?b.cor:C.linha)+'"/>';}}
   else{for(let i=0;i<b.pontos;i++)s+='<circle cx="'+(300+i*60-(b.pontos-1)*30)+'" cy="40" r="22" fill="'+b.cor+'" opacity="0.85"/>';}
   s+='<text x="320" y="108" text-anchor="middle" font-size="14" font-weight="700" fill="'+C.texto+'">Para mover o bitcoin: '+b.precisa+(b.pontos===100?' de 100 assinantes':(b.precisa===1?' empresa':' empresas'))+'</text>';
   s+='<text x="320" y="132" text-anchor="middle" font-size="12" fill="'+C.mudo+'">Em circulação em 09/12/2026: '+b.oferta+' (CoinGecko)</text>';
   $(fig,'.cb-pontos').innerHTML=s;
   $(fig,'.cena-estado').textContent=b.nome+': guardado por '+b.guarda+'. '+b.risco;
   $(fig,'.md-nomes').textContent='Resgate: '+b.resgate+'. Pode bloquear endereços? '+b.bloqueia+'.';
   $(fig,'.md-mod').textContent='Quem decide se o bitcoin sai: '+b.move+'.';
  };
  $$(fig,'button[data-btc]').forEach(x=>x.addEventListener('click',()=>mostra(x.dataset.btc)));
  mostra('wbtc');
 };

 /* Módulo 5: o token de staking ao longo dos anos. 10 ETH; taxa inicial
    wstETH/stETH de 1,247 (Chainlink, 23/10/2026); rendimento escolhido. */
 const fmt2=(v,d)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
 AcademyInterativos.html['lst-valoriza']=()=>
  '<div class="cena-controles" role="group" aria-label="Anos">'+[0,1,3,5,10].map(a=>'<button class="btn small" type="button" data-anos="'+a+'" aria-pressed="false">'+(a===0?'Hoje':a+(a===1?' ano':' anos'))+'</button>').join('')+'</div>'
  +'<div class="cena-controles" role="group" aria-label="Rendimento ao ano">'+[2.4,5].map(r=>'<button class="btn small" type="button" data-taxa="'+r+'" aria-pressed="false">'+String(r).replace('.',',')+'% ao ano</button>').join('')+'</div>'
  +'<svg class="lv-barras" viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true">'
  +'<text x="150" y="30" text-anchor="end" font-size="14" font-weight="600" fill="'+C.texto+'">Depositado</text><rect x="160" y="14" width="200" height="22" rx="5" fill="'+C.linha+'"/><text x="368" y="30" font-size="13" fill="'+C.mudo+'">10,00 ETH</text>'
  +'<text x="150" y="74" text-anchor="end" font-size="14" font-weight="600" fill="'+C.texto+'">Vale agora</text><rect class="lv-valor" x="160" y="58" width="200" height="22" rx="5" fill="'+C.ciano+'" opacity="0.8"/><text class="lv-rot" x="368" y="74" font-size="13" fill="'+C.mudo+'"></text>'
  +'<text x="320" y="110" text-anchor="middle" font-size="12" fill="'+C.mudo+'">Valor em ETH. Em dólar, depende do preço do ETH no dia.</text></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['lst-valoriza']=fig=>{
  let anos=1,taxa=2.4;
  const mostra=()=>{
   $$(fig,'button[data-anos]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.anos===anos)));
   $$(fig,'button[data-taxa]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.taxa===taxa)));
   const f=Math.pow(1+taxa/100,anos),valor=10*f,qtd=10/1.247,tx=1.247*f;
   const w=Math.round(200*f);$(fig,'.lv-valor').setAttribute('width',w);const r=$(fig,'.lv-rot');r.setAttribute('x',168+w);r.textContent=fmt2(valor,2)+' ETH';
   $(fig,'.cena-estado').textContent='stETH: o saldo vira '+fmt2(valor,2)+' stETH, cada um valendo cerca de 1 ETH.';
   $(fig,'.md-nomes').textContent='wstETH: continua com '+fmt2(qtd,2)+' wstETH, cada um valendo '+fmt2(tx,3)+' ETH. Total: '+fmt2(qtd*tx,2)+' ETH, o mesmo valor.';
  };
  $$(fig,'button[data-anos]').forEach(b=>b.addEventListener('click',()=>{anos=+b.dataset.anos;mostra();}));
  $$(fig,'button[data-taxa]').forEach(b=>b.addEventListener('click',()=>{taxa=+b.dataset.taxa;mostra();}));
  mostra();
 };

 /* Módulo 6: o que cada modelo de stablecoin sofre em quatro choques.
    Nota 0 a 3: 0 = segura, 3 = perde a paridade. Qualitativo, para estudo. */
 const CHOQUES=[
  {id:'eth',nome:'ETH cai 40% num dia',n:[0,2,1],t:['A reserva é dólar e títulos; a queda do ETH não chega nela.','Muitas garantias são vendidas ao mesmo tempo; se o preço despencar rápido demais, pode faltar garantia.','A venda no perpétuo compensa a queda, mas o funding costuma ficar negativo depois.']},
  {id:'banco',nome:'Banco do emissor quebra',n:[3,2,0],t:['Parte da reserva fica presa. Foi o que levou o USDC a US$ 0,88 em março de 2023.','Se a garantia inclui USDC, o problema chega junto, como no DAI em 2023.','Não guarda dólar em banco; quase não sente.']},
  {id:'funding',nome:'Funding negativo por meses',n:[0,0,2],t:['Não depende de perpétuos.','Não depende de perpétuos.','A operação passa a pagar em vez de receber; o fundo de reserva cobre, enquanto durar.']},
  {id:'corretora',nome:'Corrida numa corretora',n:[1,1,3],t:['Pode ficar alguns centavos abaixo de US$ 1 lá, mas o resgate segura.','Pouca liquidez nas corretoras; pode ficar abaixo por um tempo.','A venda protegida fica nas corretoras, e o livro raso já levou o USDe a US$ 0,65 na Binance.']}
 ];
 const MODELOS=[['USDC','reserva em dólar',C.verde],['DAI / USDS','cripto como garantia',C.ciano],['USDe','posição protegida',C.violeta]];
 const ROT=['segura','balança','sofre','perde a paridade'],COR=[C.verde,C.ambar,'#fb923c',C.verm];
 AcademyInterativos.html['estresse-stable']=()=>
  '<div class="cena-controles" role="group" aria-label="Escolha o choque">'+CHOQUES.map(c=>'<button class="btn small" type="button" data-choque="'+c.id+'" aria-pressed="false">'+c.nome+'</button>').join('')+'</div>'
  +'<svg class="es-barras" viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p><p class="md-mod"></p></div>';
 AcademyInterativos.ligar['estresse-stable']=fig=>{
  const mostra=id=>{
   const c=CHOQUES.find(x=>x.id===id)||CHOQUES[0];
   $$(fig,'button[data-choque]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choque===c.id)));
   $(fig,'.es-barras').innerHTML=MODELOS.map(([n,s],i)=>{const y=8+i*46,v=c.n[i],w=60+v*100;
    return '<text x="150" y="'+(y+18)+'" text-anchor="end" font-size="14" font-weight="700" fill="'+C.texto+'">'+n+'</text><text x="150" y="'+(y+34)+'" text-anchor="end" font-size="11" fill="'+C.mudo+'">'+s+'</text>'
     +'<rect x="160" y="'+(y+6)+'" width="'+w+'" height="26" rx="5" fill="'+COR[v]+'" opacity="0.8"/><text x="'+(168+w)+'" y="'+(y+24)+'" font-size="13" fill="'+C.texto+'">'+ROT[v]+'</text>';}).join('');
   const p=['.cena-estado','.md-nomes','.md-mod'];
   MODELOS.forEach(([n],i)=>{$(fig,p[i]).textContent=n+': '+c.t[i];});
  };
  $$(fig,'button[data-choque]').forEach(b=>b.addEventListener('click',()=>mostra(b.dataset.choque)));
  mostra('eth');
 };

 /* Módulo 7: feed push com desvio de 0,5% e tempo máximo de 1 hora.
    ETH a US$ 2.000 no exemplo; liquidação quando o oráculo marca US$ 1.700. */
 const OR_MOV=[['-0,3%',-0.003],['-1%',-0.01],['-5%',-0.05],['+1%',0.01]];
 const usd=v=>'US$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
 AcademyInterativos.html['oraculo-desvio']=()=>
  '<div class="cena-controles" role="group" aria-label="Mexer no mercado">'+OR_MOV.map(([r,v])=>'<button class="btn small" type="button" data-mov="'+v+'">Mercado '+r+'</button>').join('')
  +'<button class="btn small" type="button" data-hora="1">Passar 1 hora</button><button class="btn small" type="button" data-zera="1">Recomeçar</button></div>'
  +'<svg class="od-barras" viewBox="0 0 640 130" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['oraculo-desvio']=fig=>{
  const LIQ=1700;let mercado=2000,oraculo=2000,minutos=0,msg='';
  const x=v=>Math.round(40+(v-1500)/(2200-1500)*560);
  const desenha=()=>{
   const liq=oraculo<=LIQ,dif=(mercado/oraculo-1)*100;
   $(fig,'.od-barras').innerHTML='<line x1="40" y1="70" x2="600" y2="70" stroke="'+C.linha+'" stroke-width="2"/>'
    +'<line x1="'+x(LIQ)+'" y1="20" x2="'+x(LIQ)+'" y2="110" stroke="'+C.verm+'" stroke-dasharray="4 4"/><text x="'+x(LIQ)+'" y="124" text-anchor="middle" font-size="12" fill="'+C.verm+'">liquidação US$ 1.700</text>'
    +'<circle cx="'+x(Math.max(1500,mercado))+'" cy="50" r="9" fill="'+C.verde+'"/><text x="'+x(Math.max(1500,mercado))+'" y="30" text-anchor="middle" font-size="12" fill="'+C.verde+'">mercado</text>'
    +'<circle cx="'+x(Math.max(1500,oraculo))+'" cy="90" r="9" fill="'+C.ciano+'"/><text x="'+x(Math.max(1500,oraculo))+'" y="112" text-anchor="middle" font-size="12" fill="'+C.ciano+'">oráculo</text>';
   $(fig,'.cena-estado').textContent='Mercado: '+usd(mercado)+' · Oráculo: '+usd(oraculo)+' (diferença de '+dif.toFixed(2).replace('.',',')+'%, '+minutos+' min desde a última gravação). '+msg;
   $(fig,'.md-nomes').textContent=liq?'Empréstimo LIQUIDADO: o contrato só enxerga o preço do oráculo.':'Empréstimo em dia: o oráculo ainda marca acima de US$ 1.700.';
  };
  const confere=forcado=>{
   const d=Math.abs(mercado/oraculo-1);
   if(forcado||d>=0.005){oraculo=mercado;minutos=0;msg=forcado?'Passou o tempo máximo: o oráculo gravou o preço.':'Passou de 0,5%: o oráculo gravou o preço.';}
   else msg='Abaixo de 0,5%: o oráculo não grava, o contrato segue com o preço antigo.';
  };
  $$(fig,'button[data-mov]').forEach(b=>b.addEventListener('click',()=>{mercado=Math.round(mercado*(1+(+b.dataset.mov))*100)/100;minutos+=5;confere(false);desenha();}));
  $(fig,'button[data-hora]').addEventListener('click',()=>{minutos=60;confere(true);desenha();});
  $(fig,'button[data-zera]').addEventListener('click',()=>{mercado=2000;oraculo=2000;minutos=0;msg='';desenha();});
  desenha();
 };

 /* Módulo 8: fator de saúde. US$ 10.000 em ETH, limite de liquidação de 83%. */
 const fmtR=v=>'US$ '+Math.round(v).toLocaleString('pt-BR');
 AcademyInterativos.html['fator-saude']=()=>
  '<div class="cena-controles" role="group" aria-label="Valor emprestado">'+[2000,4000,6000,8000].map(v=>'<button class="btn small" type="button" data-divida="'+v+'" aria-pressed="false">Tomar '+fmtR(v)+'</button>').join('')+'</div>'
  +'<div class="cena-controles" role="group" aria-label="Queda do ETH">'+[0,10,20,30,40].map(q=>'<button class="btn small" type="button" data-queda="'+q+'" aria-pressed="false">ETH '+(q?'−'+q+'%':'parado')+'</button>').join('')+'</div>'
  +'<svg class="fs-medidor" viewBox="0 0 640 110" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['fator-saude']=fig=>{
  let divida=4000,queda=0;const LIM=0.83;
  const mostra=()=>{
   $$(fig,'button[data-divida]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.divida===divida)));
   $$(fig,'button[data-queda]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.queda===queda)));
   const gar=10000*(1-queda/100),fs=gar*LIM/divida,ate=(1-divida/(10000*LIM))*100;
   const cor=fs<1?C.verm:fs<1.1?'#fb923c':fs<1.5?C.ambar:C.verde;
   const pos=Math.round(40+Math.min(fs,3)/3*560);
   $(fig,'.fs-medidor').innerHTML='<rect x="40" y="30" width="560" height="22" rx="11" fill="'+C.linha+'"/>'
    +'<rect x="40" y="30" width="'+(pos-40)+'" height="22" rx="11" fill="'+cor+'" opacity="0.85"/>'
    +'<line x1="'+(40+560/3)+'" y1="20" x2="'+(40+560/3)+'" y2="62" stroke="'+C.verm+'" stroke-width="2"/><text x="'+(40+560/3)+'" y="80" text-anchor="middle" font-size="12" fill="'+C.verm+'">1,0 = liquidação</text>'
    +'<line x1="'+(40+560/2)+'" y1="20" x2="'+(40+560/2)+'" y2="62" stroke="'+C.mudo+'" stroke-dasharray="4 4"/><text x="'+(40+560/2)+'" y="100" text-anchor="middle" font-size="12" fill="'+C.mudo+'">1,5 = folga confortável</text>'
    +'<text x="'+Math.min(pos+8,560)+'" y="20" font-size="13" font-weight="700" fill="'+cor+'">'+fs.toFixed(2).replace('.',',')+'</text>';
   $(fig,'.cena-estado').textContent='Garantia: '+fmtR(gar)+' em ETH · Dívida: '+fmtR(divida)+' · Fator de saúde: '+fs.toFixed(2).replace('.',',')+(fs<1?' — LIQUIDADO.':'.');
   $(fig,'.md-nomes').textContent='Com essa dívida, a liquidação chega se o ETH cair cerca de '+Math.round(ate)+'% a partir do preço inicial.';
  };
  $$(fig,'button[data-divida]').forEach(b=>b.addEventListener('click',()=>{divida=+b.dataset.divida;mostra();}));
  $$(fig,'button[data-queda]').forEach(b=>b.addEventListener('click',()=>{queda=+b.dataset.queda;mostra();}));
  mostra();
 };

 /* Módulo 9: rendimento líquido de um loop wstETH/ETH. Staking de 2,2%;
    limite de liquidação de 95% no eMode. */
 AcademyInterativos.html['loop-rendimento']=()=>
  '<div class="cena-controles" role="group" aria-label="Alavancagem">'+[1,3,5,8].map(a=>'<button class="btn small" type="button" data-alav="'+a+'" aria-pressed="false">'+a+'×'+(a===1?' (sem loop)':'')+'</button>').join('')+'</div>'
  +'<div class="cena-controles" role="group" aria-label="Juro do ETH">'+[1.8,2.35,4].map(j=>'<button class="btn small" type="button" data-juro="'+j+'" aria-pressed="false">Juro do ETH '+String(j).replace('.',',')+'%</button>').join('')+'</div>'
  +'<svg class="lr-barra" viewBox="0 0 640 90" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['loop-rendimento']=fig=>{
  let alav=5,juro=1.8;const ST=2.2;
  const pt=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1).replace('.',',')+'%';
  const mostra=()=>{
   $$(fig,'button[data-alav]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.alav===alav)));
   $$(fig,'button[data-juro]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.juro===juro)));
   const liq=alav*ST-(alav-1)*juro,razao=(alav-1)/alav,queda=alav===1?null:(1-razao/0.95)*100;
   const zero=320,w=Math.round(Math.abs(liq)*22),cor=liq>=ST?C.verde:liq>=0?C.ambar:C.verm;
   $(fig,'.lr-barra').innerHTML='<line x1="'+zero+'" y1="10" x2="'+zero+'" y2="62" stroke="'+C.mudo+'"/>'
    +'<rect x="'+(liq>=0?zero:zero-w)+'" y="20" width="'+w+'" height="30" rx="5" fill="'+cor+'" opacity="0.85"/>'
    +'<line x1="'+(zero+ST*22)+'" y1="14" x2="'+(zero+ST*22)+'" y2="56" stroke="'+C.ciano+'" stroke-dasharray="4 4"/><text x="'+(zero+ST*22)+'" y="76" text-anchor="middle" font-size="12" fill="'+C.ciano+'">sem loop: 2,2%</text>'
    +'<text x="'+(liq>=0?zero+w+8:zero-w-8)+'" y="40" text-anchor="'+(liq>=0?'start':'end')+'" font-size="14" font-weight="700" fill="'+C.texto+'">'+pt(liq)+' ao ano</text>';
   $(fig,'.cena-estado').textContent='Rendimento líquido: '+alav+' × 2,2% − '+(alav-1)+' × '+String(juro).replace('.',',')+'% = '+pt(liq)+' ao ano'+(liq<ST&&alav>1?' (pior que não fazer loop).':'.');
   $(fig,'.md-nomes').textContent=queda===null?'Sem loop, não há dívida nem liquidação.':'Liquidação se o wstETH cair cerca de '+queda.toFixed(1).replace('.',',')+'% contra o ETH (dívida de '+Math.round(razao*100)+'% da garantia, limite de 95%).';
  };
  $$(fig,'button[data-alav]').forEach(b=>b.addEventListener('click',()=>{alav=+b.dataset.alav;mostra();}));
  $$(fig,'button[data-juro]').forEach(b=>b.addEventListener('click',()=>{juro=+b.dataset.juro;mostra();}));
  mostra();
 };

 /* Módulo 10: faixa concentrada. Multiplicador de capital no centro da faixa
    simétrica: 1 ÷ (1 − (pa/pb)^(1/4)). Faixa inteira = 1×. */
 const FAIXAS=[[5,'±5%'],[10,'±10%'],[25,'±25%'],[0,'Inteira']];
 const MOVS=[0,3,8,-20];
 const mult=f=>f===0?1:1/(1-Math.pow((1-f/100)/(1+f/100),0.25));
 AcademyInterativos.html['faixa-pool']=()=>
  '<div class="cena-controles" role="group" aria-label="Largura da faixa">'+FAIXAS.map(([f,r])=>'<button class="btn small" type="button" data-faixa="'+f+'" aria-pressed="false">Faixa '+r+'</button>').join('')+'</div>'
  +'<div class="cena-controles" role="group" aria-label="Movimento do preço">'+MOVS.map(m=>'<button class="btn small" type="button" data-mov="'+m+'" aria-pressed="false">'+(m===0?'Preço parado':'Preço '+(m>0?'+':'−')+Math.abs(m)+'%')+'</button>').join('')+'</div>'
  +'<svg class="fp-faixa" viewBox="0 0 640 110" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['faixa-pool']=fig=>{
  let faixa=10,mov=0;
  const x=p=>Math.round(320+p*7);
  const mostra=()=>{
   $$(fig,'button[data-faixa]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.faixa===faixa)));
   $$(fig,'button[data-mov]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.mov===mov)));
   const dentro=faixa===0||Math.abs(mov)<faixa,m=mult(faixa);
   const ini=faixa===0?40:x(-faixa),fim=faixa===0?600:x(faixa);
   $(fig,'.fp-faixa').innerHTML='<line x1="40" y1="60" x2="600" y2="60" stroke="'+C.linha+'" stroke-width="2"/>'
    +'<rect x="'+ini+'" y="40" width="'+(fim-ini)+'" height="40" rx="6" fill="'+(dentro?C.verde:C.mudo)+'" opacity="0.3" stroke="'+(dentro?C.verde:C.mudo)+'"/>'
    +'<line x1="320" y1="32" x2="320" y2="88" stroke="'+C.mudo+'" stroke-dasharray="4 4"/><text x="320" y="104" text-anchor="middle" font-size="12" fill="'+C.mudo+'">preço de entrada</text>'
    +'<circle cx="'+x(mov)+'" cy="60" r="9" fill="'+(dentro?C.ciano:C.verm)+'"/><text x="'+x(mov)+'" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="'+(dentro?C.ciano:C.verm)+'">preço agora</text>';
   $(fig,'.cena-estado').textContent=dentro?'Dentro da faixa: cada dólar rende cerca de '+Math.round(m)+'× o que renderia numa faixa inteira.':'Fora da faixa: a posição parou de render.';
   $(fig,'.md-nomes').textContent=dentro?(faixa===0?'Faixa inteira: nunca sai, mas rende o mínimo.':'Se o preço andar mais que '+faixa+'%, a posição sai da faixa.'):'Você ficou todo em '+(mov>0?'USDC (vendeu o ETH na subida)':'ETH (comprou na queda)')+'. Espere voltar, reposicione ou saia.';
  };
  $$(fig,'button[data-faixa]').forEach(b=>b.addEventListener('click',()=>{faixa=+b.dataset.faixa;mostra();}));
  $$(fig,'button[data-mov]').forEach(b=>b.addEventListener('click',()=>{mov=+b.dataset.mov;mostra();}));
  mostra();
 };

 /* Módulo 11: perpétuo comprado com US$ 1.000 de margem. Liquidação
    aproximada: queda de 1/alavancagem menos 0,5% de margem de manutenção. */
 const fmtU=v=>'US$ '+Math.round(v).toLocaleString('pt-BR');
 const FUND=[[11,'Funding normal (11% ao ano)'],[50,'Euforia (50% ao ano)'],[-10,'Pânico (−10% ao ano)']];
 AcademyInterativos.html['perp-liquidacao']=()=>
  '<div class="cena-controles" role="group" aria-label="Alavancagem">'+[2,5,10,20].map(a=>'<button class="btn small" type="button" data-alav="'+a+'" aria-pressed="false">'+a+'×</button>').join('')+'</div>'
  +'<div class="cena-controles" role="group" aria-label="Funding">'+FUND.map(([f,r])=>'<button class="btn small" type="button" data-fund="'+f+'" aria-pressed="false">'+r+'</button>').join('')+'</div>'
  +'<svg class="pl-barra" viewBox="0 0 640 90" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['perp-liquidacao']=fig=>{
  let alav=5,fund=11;
  const mostra=()=>{
   $$(fig,'button[data-alav]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.alav===alav)));
   $$(fig,'button[data-fund]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.fund===fund)));
   const pos=1000*alav,queda=(1/alav-0.005)*100,mes=pos*fund/100/12;
   const w=Math.round(queda/50*540),cor=queda<10?C.verm:queda<25?C.ambar:C.verde;
   $(fig,'.pl-barra').innerHTML='<rect x="50" y="24" width="540" height="26" rx="6" fill="'+C.linha+'"/>'
    +'<rect x="50" y="24" width="'+w+'" height="26" rx="6" fill="'+cor+'" opacity="0.85"/>'
    +'<text x="'+(58+w)+'" y="42" font-size="13" font-weight="700" fill="'+C.texto+'">'+queda.toFixed(1).replace('.',',')+'%</text>'
    +'<text x="50" y="72" font-size="12" fill="'+C.mudo+'">queda do ETH até a liquidação (escala até 50%)</text>';
   $(fig,'.cena-estado').textContent='Posição: '+fmtU(pos)+' em ETH com '+fmtU(1000)+' de margem. Liquidação com queda de cerca de '+queda.toFixed(1).replace('.',',')+'%.';
   $(fig,'.md-nomes').textContent=fund>=0?'Funding: você paga cerca de '+fmtU(mes)+' por mês, mesmo com o preço parado ('+Math.round(mes/10)+'% da margem).':'Funding negativo: você recebe cerca de '+fmtU(-mes)+' por mês dos vendidos.';
  };
  $$(fig,'button[data-alav]').forEach(b=>b.addEventListener('click',()=>{alav=+b.dataset.alav;mostra();}));
  $$(fig,'button[data-fund]').forEach(b=>b.addEventListener('click',()=>{fund=+b.dataset.fund;mostra();}));
  mostra();
 };

 /* Módulo 12: salto de abertura. Garantia de US$ 10.000 em ação tokenizada,
    dívida de US$ 6.000, limite de liquidação de 75% (liquida abaixo de 8.000). */
 AcademyInterativos.html['gap-fim-de-semana']=()=>
  '<div class="cena-controles" role="group" aria-label="Salto de segunda">'+[0,-5,-15,-25].map(g=>'<button class="btn small" type="button" data-gap="'+g+'" aria-pressed="false">'+(g===0?'Abre igual':'Abre '+g+'%').replace('-','−')+'</button>').join('')+'</div>'
  +'<svg class="gf-linha" viewBox="0 0 640 140" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['gap-fim-de-semana']=fig=>{
  const y=v=>Math.round(20+(10000-v)/3500*90);
  const mostra=g=>{
   $$(fig,'button[data-gap]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.gap===g)));
   const seg=10000*(1+g/100),liq=seg*0.75<6000,cor=liq?C.verm:g<=-15?C.ambar:C.verde;
   $(fig,'.gf-linha').innerHTML='<line x1="40" y1="'+y(8000)+'" x2="600" y2="'+y(8000)+'" stroke="'+C.verm+'" stroke-dasharray="4 4"/><text x="600" y="'+(y(8000)-6)+'" text-anchor="end" font-size="12" fill="'+C.verm+'">liquidação (US$ 8.000)</text>'
    +'<polyline points="60,'+y(10000)+' 200,'+y(10000)+'" fill="none" stroke="'+C.ciano+'" stroke-width="3"/>'
    +'<polyline points="200,'+y(10000)+' 440,'+y(10000)+'" fill="none" stroke="'+C.mudo+'" stroke-width="2" stroke-dasharray="6 6"/>'
    +'<line x1="440" y1="'+y(10000)+'" x2="440" y2="'+y(seg)+'" stroke="'+cor+'" stroke-width="2"/>'
    +'<polyline points="440,'+y(seg)+' 580,'+y(seg)+'" fill="none" stroke="'+cor+'" stroke-width="3"/>'
    +'<text x="130" y="134" text-anchor="middle" font-size="12" fill="'+C.mudo+'">sexta</text><text x="320" y="134" text-anchor="middle" font-size="12" fill="'+C.mudo+'">fim de semana (bolsa fechada)</text><text x="510" y="134" text-anchor="middle" font-size="12" fill="'+C.mudo+'">segunda</text>';
   $(fig,'.cena-estado').textContent='Garantia na abertura: US$ '+Math.round(seg).toLocaleString('pt-BR')+' · Dívida: US$ 6.000.';
   $(fig,'.md-nomes').textContent=liq?'Liquidado na abertura: o salto passou do limite de uma vez, sem tempo para trazer mais garantia.':(g<=-15?'Sobreviveu, mas por pouco: mais um dia ruim e chega na liquidação.':'Em dia: a folga cobre esse salto.');
  };
  $$(fig,'button[data-gap]').forEach(b=>b.addEventListener('click',()=>mostra(+b.dataset.gap)));
  mostra(0);
 };

 /* Módulo 13: checklist de risco de um protocolo. Sete itens com pesos;
    o resultado sugere uma fatia máxima do dinheiro. Régua de estudo. */
 const ITENS=[
  ['tempo','No ar há mais de 1 ano, sem incidente grave',2],
  ['auditoria','Duas ou mais auditorias de empresas conhecidas',2],
  ['chaves','Multisig com timelock (sem chave única)',3],
  ['oraculo','Oráculo conhecido (Chainlink, Pyth, RedStone, Chronicle)',1],
  ['bounty','Recompensa por falhas ativa',1],
  ['tvl','Mais de US$ 100 milhões depositados',1],
  ['historico','Histórico limpo ou perdas cobertas',2]
 ];
 AcademyInterativos.html['nota-risco']=()=>
  '<div class="nr-lista" role="group" aria-label="Checklist do protocolo">'+ITENS.map(([id,t])=>'<label class="nr-item"><input type="checkbox" data-item="'+id+'"> '+t+'</label>').join('')+'</div>'
  +'<svg class="nr-barra" viewBox="0 0 640 70" xmlns="http://www.w3.org/2000/svg" font-family="inherit" aria-hidden="true"></svg>'
  +'<div class="md-detalhe" aria-live="polite"><p class="cena-estado"></p><p class="md-nomes"></p></div>';
 AcademyInterativos.ligar['nota-risco']=fig=>{
  const TOT=ITENS.reduce((a,i)=>a+i[2],0);
  const mostra=()=>{
   const marc=new Set($$(fig,'input[data-item]').filter(i=>i.checked).map(i=>i.dataset.item));
   const pts=ITENS.reduce((a,[id,,p])=>a+(marc.has(id)?p:0),0),semChave=!marc.has('chaves');
   let nivel=pts>=10&&!semChave?0:pts>=6?1:2;
   const ROT=['Risco baixo','Risco médio','Risco alto'],COR=[C.verde,C.ambar,C.verm],FAT=['até 10% a 20% do que você tem no DeFi','até 5%','de 0% a 2%, só para aprender'];
   const w=Math.round(pts/TOT*560);
   $(fig,'.nr-barra').innerHTML='<rect x="40" y="16" width="560" height="24" rx="12" fill="'+C.linha+'"/><rect x="40" y="16" width="'+Math.max(w,6)+'" height="24" rx="12" fill="'+COR[nivel]+'" opacity="0.85"/>'
    +'<text x="40" y="60" font-size="12" fill="'+C.mudo+'">'+pts+' de '+TOT+' pontos</text>';
   $(fig,'.cena-estado').textContent=ROT[nivel]+': uma régua comum sugere '+FAT[nivel]+'.';
   $(fig,'.md-nomes').textContent=(semChave&&pts>=6?'Sem multisig com timelock, a nota não passa de médio: chave roubada foi a causa número 1 em 2026. ':'')+'Régua de estudo, não recomendação: nenhum checklist zera o risco; divida sempre.';
  };
  $$(fig,'input[data-item]').forEach(i=>i.addEventListener('change',mostra));
  mostra();
 };
})();
