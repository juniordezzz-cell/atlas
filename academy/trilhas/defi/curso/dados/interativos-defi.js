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
})();
