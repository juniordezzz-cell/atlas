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
   nomes:'Aave, Morpho, Kamino, Uniswap, Raydium, Aerodrome, Lido, Hyperliquid; oráculos Chainlink e Pyth',mod:'Módulos 5 e 7 a 11'},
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
  {id:'eth',nome:'Ethereum',tipo:'L1',taxa:0.117,taxaTxt:'US$ 0,12',cor:C.azul,bloco:'12 s',final:'cerca de 13 min',valida:'cerca de 900 mil validadores, com ETH em staking',tvl:'US$ 31,77 bi',nota:'A mais cara das cinco e a mais difícil de parar; tem mais da metade do DeFi.'},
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
})();
