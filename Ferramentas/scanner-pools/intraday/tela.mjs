import {visiveis,cuidado,opcoes as opcoesGiro,salvarOpcoes} from './giro.mjs';
import {classificar} from './ranking.mjs';
import '../../../core/atlas-dados.js';
import {H,abrir,atualizar,resultado,fresca} from './motor.mjs';
import {nomesRede,paraAbrir,separar,comparar,linkDaPool,placar} from './vista.mjs';
import {lados,restoNaQueda} from './forca.mjs';

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(n,d=2)=>{
  if(n==null) return '—';
  const v=+n.toFixed(d)||0; // evita "-0,00"
  return (v<0?'−':'')+Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
};
const usd=(n,d=2)=>{const t=fmt(n,d);return t[0]==='−'?'−$'+t.slice(1):'$'+t;};
const ganhoUsd=n=>(+n.toFixed(2)>0?'+':'')+usd(n);
const vol=n=>'$'+n.toLocaleString('pt-BR',{notation:'compact',maximumFractionDigits:1});
const data=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const cor=n=>n==null||!+n.toFixed(4)?'':n<0?'queda':'alta';
const prazos={24:'Impulso · 1 dia',48:'Giro · 2 dias',72:'Persistência · 3 dias'};
const rotuloCat={meme:'Meme',rwa:'RWA',stable:'Stable',bluechip:'Blue chip',altcoin:'Altcoin'};
const redes={Solana:'solana',Base:'base','BNB Chain':'bsc',Arbitrum:'arbitrum',Ethereum:'ethereum',Polygon:'polygon',Optimism:'optimism'};
const chave=p=>redes[p.network]+':'+ScannerServidor.chaveDecisao(p).split(':').slice(1).join(':');
const cfg=window.ATLAS_SUPABASE;
const api=AtlasDados.criar({intervalos:{intraday:150},http:{getJSON:(url,op)=>
  AtlasHttp.getJSON(url,{...op,ttl:0,headers:{apikey:cfg.publishableKey}})}});
// Tipo da pool na Raydium: decide o link direto e avisa quando ela não tem faixa de preço.
const publicas=AtlasDados.criar({intervalos:{raydium:300,coingecko:6000}});
const tipos=new Map();
async function lerTipos(ids){
  const novos=[...new Set(ids)].filter(id=>!tipos.has(id)).slice(0,100);
  if(!novos.length) return false;
  const r=await publicas.pedir('raydium','https://api-v3.raydium.io/pools/info/ids?ids='+novos.map(encodeURIComponent).join(','),{ttl:86400000});
  for(const p of r?.data||[]) if(p?.id) tipos.set(p.id,p.type);
  return novos.some(id=>tipos.has(id));
}
// Ícones pelo id da CoinGecko que o Scanner confere por contrato. Uma chamada em lote, guardada no navegador.
const GUARDA='atlas.intraday.icones.v1', DIA=24*H;
let imagens={};
try{imagens=JSON.parse(localStorage.getItem(GUARDA)||'{}');}catch{ /* Recomeça vazio. */ }
async function lerIcones(ids){
  const agora=Date.now();
  const novos=[...new Set(ids)].filter(id=>id && !(imagens[id] && agora-imagens[id].t<(imagens[id].u?30:3)*DIA)).slice(0,100);
  if(!novos.length) return false;
  const r=await publicas.pedir('coingecko','https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=250&ids='+encodeURIComponent(novos.join(',')));
  const achou=new Map(r.map(c=>[c.id,c.image]));
  for(const id of novos){
    const u=achou.get(id);
    imagens[id]={t:agora,u:/^https:\/\/[a-z0-9.-]*coingecko\.com\//.test(u||'')?u:null};
  }
  try{localStorage.setItem(GUARDA,JSON.stringify(imagens));}catch{ /* Sem espaço: vale só nesta visita. */ }
  return true;
}
async function ler(k){
  const rows=await api.pedir('intraday',cfg.url+'/rest/v1/radar_intraday?select=corpo&chave=eq.'+encodeURIComponent(k),{ttl:15000});
  if(!rows[0]?.corpo) throw Error('Leitura ausente');
  return rows[0].corpo;
}
let recarregar;
export function montar(root,pools){
  if(recarregar) return recarregar();
  const css=document.createElement('link');
  css.rel='stylesheet'; css.href=new URL('painel.css',import.meta.url); document.head.append(css);
  const user=window.AtlasAuth?.current?.();
  const id='atlas.intraday.v1.'+(user?.uid||user?.email||'local');
  const cache='atlas.intraday.mercado.v1';
  let pessoal=JSON.parse(localStorage.getItem(id)||'[]'), painel, ocupado=false, lista=[], ativos=new Map(), limite=50, vista='abrir';
  const salvar=()=>localStorage.setItem(id,JSON.stringify(pessoal));
  root.innerHTML=`
    <div class="ri-head"><div><h2>Radar Intraday</h2>
    <div id="ri-hora" role="status"></div></div>
    <button id="ri-atualiza">Atualizar</button></div>
    <div id="ri-aviso" role="alert"></div>
    <div class="ri-abas" role="tablist" aria-label="Radar Intraday">
      <button role="tab" id="ri-aba-abrir" data-vista="abrir" aria-controls="ri-v-abrir">Para abrir <b></b></button>
      <button role="tab" id="ri-aba-agentes" data-vista="agentes" aria-controls="ri-v-agentes">Agentes <b></b></button>
      <button role="tab" id="ri-aba-minhas" data-vista="minhas" aria-controls="ri-v-minhas">Minhas<span class="ri-longo">simulações</span> <b></b></button>
    </div>
    <div id="ri-v-abrir" role="tabpanel" aria-labelledby="ri-aba-abrir">
    <div class="ri-head">
      <label>Perfil <select id="ri-perfil"><option value="padrao">Tradicional</option><option value="alto">Alto giro</option><option value="todos">Todos</option></select></label>
      <details><summary>Avisos do Oráculo</summary>
        <label><input type="checkbox" id="ri-notificar"> Receber no sino do Atlas</label>
        <p>Prioridade para pools acompanhadas por endereço, depois Hold e símbolos abaixo. Até três destaques por vez. Preferências neste navegador.</p>
        <label>Acompanhar <input id="ri-seguir" maxlength="160" placeholder="ONDO, AAVE, LINK"></label>
        <button id="ri-gravar">Salvar</button> <small id="ri-salvo" role="status"></small>
      </details>
    </div>
    <div id="ri-alto" hidden>
      <p>Solana · Raydium e Orca · TVL de US$ 10 mil a menos de 100 mil · volume diário ≥ US$ 50 mil · giro ≥ 2× · pelo menos 7 dias.</p>
      <p>Em observação. A nota mede atividade. Confira os contratos, pois símbolos podem se repetir. Essas pools ficam fora das Sólidas e dos agentes.</p>
      <input id="ri-filtro-alto" type="search" placeholder="ONDO, plataforma ou endereço" aria-label="Buscar em Alto giro">
      <p id="ri-total-alto" role="status"></p>
      <div id="ri-itens-alto"></div>
    </div>
    <div id="ri-padrao">
    <p>Pools reais de ativos firmes (dólar, BTC, ETH, SOL, BNB, ações e tokens grandes) que passaram em todas as regras. O botão abre a pool na corretora. É um filtro, sem garantia de lucro.</p>
    <div id="ri-abrir"></div>
    <details id="ri-especulativas"><summary></summary>
    <p>Têm memecoin, token pequeno ou ativo que o Scanner não conhece bem. Se o token despencar, a posição vira 100% dele e o prejuízo fica com você. Entre só com o que aceita perder.</p>
    <div></div></details>
    <details id="ri-ranking"><summary></summary>
    <button id="ri-filtrar" aria-expanded="false">Filtros e ordenação</button>
    <div class="ri-filtros">
      <input id="ri-busca" type="search" placeholder="Par ou endereço" aria-label="Filtrar pools">
      <select id="ri-rede" aria-label="Rede"><option value="">Todas as redes</option></select>
      <select id="ri-dex" aria-label="Plataforma"><option value="">Todas as DEXs</option></select>
      <select id="ri-cat" aria-label="Categoria"><option value="">Toda categoria</option><option value="meme">Com meme</option><option value="altcoin">Com altcoin</option><option value="bluechip">Com blue chip</option><option value="rwa">Com RWA</option><option value="stable">Com stable</option></select>
      <select id="ri-prazo" aria-label="Perfil de entrada"><option value="">Todos os prazos</option><option value="24">Impulso · 1 dia</option><option value="48">Giro · 2 dias</option><option value="72">Persistência · 3 dias</option></select>
      <select id="ri-corte" aria-label="Nota mínima"><option value="0">Todas as notas</option><option value="55">Nota ≥ 55</option><option value="70">Nota ≥ 70</option><option value="85">Nota ≥ 85</option></select>
      <select id="ri-ordem" aria-label="Ordenação"><option value="nota">Nota Intraday</option><option value="taxaHora">Taxas / TVL · 1 h</option><option value="acel">Aceleração</option><option value="mov">Movimento · 1 h</option><option value="h1">Volume · 1 h</option><option value="tvl">TVL</option></select>
      <button id="ri-limpar">Limpar</button>
    </div>
    <div class="ri-head"><p id="ri-contagem"></p><small>Toque na nota para ver todos os números.</small></div>
    <div id="ri-mercado"></div></details>
    <details><summary>Como funciona a nota Intraday?</summary>
    <p>A nota de 0 a 100 mede atividade recente. Não prevê lucro. Taxas nominais em relação ao TVL valem até 30 pontos, aceleração do volume de 5 min até 20, continuidade de 1 h e 6 h até 20, quantidade e equilíbrio dos negócios até 15 e movimento absoluto de preço em 1 h até 15.</p>
    <p>Uma variação acima de 10% em 1 h ou uma queda de TVL superior a 10% entre coletas desconta 15 pontos por evento. Negócios em um só sentido descontam 10 e ausência de atividade desconta 20. Qualquer alerta impede novas entradas automáticas. Uma pool pendente continua pendente no Scanner.</p></details></div>
    </div>
    <div id="ri-v-agentes" role="tabpanel" aria-labelledby="ri-aba-agentes">
    <p><span class="ri-selo">Simulado</span> Três agentes testam o ranking com US$ 50 virtuais por posição, sem custo de rede. Nenhum dinheiro real.</p>
    <div id="ri-placar"></div>
    <div id="ri-duelo"></div>
    <div class="ri-head"><h3>Posições abertas</h3>
    <select id="ri-comparar" aria-label="Ordenar posições"><option value="total">Maior resultado</option><option value="recente">Maior variação na última coleta</option><option value="taxas">Mais taxas</option></select></div>
    <div id="ri-agentes"></div>
    <details id="ri-antigas"><summary></summary><div></div></details>
    <details id="ri-passado"><summary></summary><div></div></details>
    <details><summary>Regras dos agentes e limites da simulação</summary>
    <p>Impulso procura aceleração de pelo menos 1,6× em 5 min. Giro pede volume de 1 h ≥ 5% do TVL e aceleração ≥ 0,6×. Persistência pede volume de 6 h ≥ 30% do TVL, última hora ≥ 65% da média horária de 6 h e aceleração ≥ 0,4×.</p>
    <p>Todos exigem nota ≥ 55 e ao menos cinco negócios em 5 min, nos dois sentidos. Cada agente pode manter até quatro posições e abrir até duas por rodada. Eles evitam repetir o par e aguardam seis horas após a saída. Usam o mercado público. Seus filtros pessoais afetam só a tela.</p>
    <p>Cada entrada nova ganha uma cópia com proteção. Se a posição vira 100% o lado mais firme (dólar, SOL, ETH), a cópia encerra na hora. Se há token fraco no par, ela encerra ao perder 3%, sem esperar virar 100% o token. Com dois ativos firmes, uma queda não encerra. A coleta é a cada 15 min, então uma queda brusca pode passar dos 3%.</p>
    <p>O modelo usa uma faixa fixa de liquidez concentrada, sem reinvestimento. Em pools V3 compatíveis, usa o crescimento dos contadores de taxas e a liquidez ativa no tick atual. Em Detalhes, a leitura V3 informa o percentual do tempo observado na faixa com essa leitura. Para os demais intervalos, usa volume móvel de 1 h, taxa nominal e participação no TVL, sem descontar a parcela do protocolo. Só conta intervalos de até 30 min com as duas pontas dentro da faixa. Oscilações entre coletas podem passar despercebidas.</p>
    <p>Resultado = valor dos tokens + taxas estimadas − aporte − custos. Só guardar compara os tokens iniciais sem fornecer liquidez. A diferença de composição já está no valor da posição. Cobertura indica o tempo observado sem lacunas. Saída pela última leitura até o prazo, com menos de 30 min de defasagem. Sem preço recente, o resultado fica indisponível.</p>
    <p>Dados do Scanner e DexScreener. Apenas simulação, sem acesso à carteira. Suas simulações ficam neste navegador. Abra o painel em até 10 dias para recuperar as leituras de uma posição manual.</p></details>
    </div>
    <div id="ri-v-minhas" role="tabpanel" aria-labelledby="ri-aba-minhas">
    <p><span class="ri-selo">Simulado</span> Só as simulações que você criou. Ficam neste navegador e não mexem na sua carteira.</p>
    <div id="ri-local"></div></div>
    <dialog id="ri-form"></dialog>`;
  const el=k=>root.querySelector('#ri-'+k);
  const aviso=s=>el('aviso').textContent=s;
  function tabela(cols,linhas){
    return '<div class="ri-scroll"><table><thead><tr>'+cols.split('|').map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div>';
  }
  function mostrar(v){
    vista=v;
    for(const b of root.querySelectorAll('[data-vista]')){
      const on=b.dataset.vista===v;
      b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
      el('v-'+b.dataset.vista).hidden=!on;
    }
  }
  const ladosDe=m=>lados(ScannerServidor,ativos.get(m.key).p,m);
  const motivos={firme:'Saiu no ativo firme',perda:'Saiu na perda de 3%'};
  const dexDe=s=>s.dex||painel.mercado.find(m=>m.key===s.key)?.dex;
  const tipoDe=key=>tipos.get(key.slice(key.indexOf(':')+1));
  function botaoLink(key,dex,classe,texto){
    const link=linkDaPool(ScannerServidor,key,dex,tipoDe(key));
    return link?`<a class="ri-link ${classe}" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${texto||'Abrir na '+esc(link.onde)} ↗</a>`:'';
  }
  // Imagem pelo endereço do contrato, nunca pelo símbolo: há tokens com o mesmo nome.
  function icones(m){
    const rede=m.key.split(':')[0];
    let toks=[...(ativos.get(m.key)?.p.tokens||[])];
    if(toks.length!==2) toks=(m.base||'').split('/').map(endereco=>({simbolo:'',endereco}));
    else if(m.par.split('/')[0].trim().toUpperCase()===String(toks[1].simbolo).toUpperCase()) toks.reverse();
    return '<span class="ri-icones" aria-hidden="true">'+toks.filter(t=>t.endereco).map(t=>
      '<span>'+esc(String(t.simbolo||'').slice(0,3))+'<img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+esc(imagens[t.cg]?.u||'https://dd.dexscreener.com/ds-data/tokens/'+rede+'/'+encodeURIComponent(t.endereco)+'.png?size=lg')+'"></span>').join('')+'</span>';
  }
  const dados=pares=>'<dl>'+pares.map(([k,v,c=''])=>'<div><dt>'+k+'</dt><dd class="'+c+'">'+v+'</dd></div>').join('')+'</dl>';
  function estado(s){
    if(s.status!=='aberta') return [motivos[s.motivo]||s.status,''];
    if(Date.now()>=s.fim) return ['Prazo atingido',''];
    if(!fresca(s.t,Date.now())) return ['Sem leitura recente','alerta'];
    return s.fora?['Fora da faixa','queda']:['Na faixa','alta'];
  }
  // Antes de a lista do Scanner carregar, ninguém "saiu" dela.
  const saiu=s=>ativos.size>0 && !ativos.has(s.key);
  const ref=(s,manual)=>(manual?'p:'+pessoal.indexOf(s):'a:'+painel.agentes.indexOf(s));
  // No celular cada linha vira bloco: o título da coluna acompanha o valor.
  function rotular(caixa){
    const nomes=[...caixa.querySelectorAll('th')].map(t=>t.textContent);
    for(const tr of caixa.querySelectorAll('tbody tr')) [...tr.cells].forEach((td,i)=>{
      if(i && i<nomes.length-1 && nomes[i]!=='Pool') td.dataset.t=nomes[i];
    });
  }
  // O que a cópia protegida desta mesma entrada está dando.
  function gemea(s){
    const g=!s.regra && s.agente && painel.agentes.find(x=>x.regra==='protecao' && x.key===s.key && x.inicio===s.inicio && x.agente===s.agente);
    if(!g || g.status==='sem cotação') return '';
    return '<p class="ri-nota-linha">Com proteção: <b class="'+cor(resultado(g))+'">'+ganhoUsd(resultado(g))+'</b>'+(g.motivo?' · '+motivos[g.motivo].toLowerCase()+' em '+data(g.saida):' · ainda aberta')+'</p>';
  }
  function posicoes(ps,manual=false){
    return '<div class="ri-cards">'+ps.map(s=>{
      const ok=s.status!=='sem cotação', pnl=resultado(s), [txt,classe]=estado(s), dex=dexDe(s);
      return `<article class="ri-card"><header>${icones(s)}<div><h4>${esc(s.par)}</h4>
      <small>${esc(nomesRede[s.key.split(':')[0]]||'')}${dex?' · '+esc(dex):''} · faixa ±${s.faixa}%</small></div>
      <div class="ri-pnl ${ok?cor(pnl):''}">${ok?ganhoUsd(pnl):'—'}<small>${ok?fmt(100*pnl/s.capital)+'%':''}</small></div></header>
      <div class="ri-chips"><span class="${classe}">${esc(txt)}</span>${ativos.has(s.key)?ScannerDegraus.chip(ativos.get(s.key).p):''}<span>${manual?'Manual · '+s.horas/24+(s.horas===24?' dia':' dias'):s.agente?esc(s.agente)+' · '+s.horas/24+(s.horas===24?' dia':' dias'):'Teste inicial · '+s.horas+'h'}</span>${saiu(s)?'<span class="alerta">Saiu da lista do Scanner</span>':''}${tipoDe(s.key)==='Standard'?'<span class="alerta">Pool sem faixa</span>':''}</div>
      ${gemea(s)}
      ${dados([['Taxas est.',ok?usd(s.taxas):'—'],['Só guardar',ok?ganhoUsd(s.hold-s.capital):'—'],[s.status==='aberta'?'Sai em':'Saiu em',data(s.saida||s.fim)]])}
      <div class="ri-pe">${botaoLink(s.key,dex,'','Ver pool')}<button data-pos="${ref(s,manual)}">Detalhes</button>
      ${manual && s.status==='aberta'?'<button data-sair="'+pessoal.indexOf(s)+'">Encerrar</button>':''}</div></article>`;
    }).join('')+'</div>';
  }
  function detalhar(s){
    const dur=s.t-s.inicio, ok=s.status!=='sem cotação', pct=n=>dur?fmt(100*n/dur,0)+'%':'—';
    const modal=el('form');
    modal.innerHTML=`<span class="ri-selo">Simulado</span><h2>${esc(s.par)}</h2><p>${esc(dexDe(s)||'')} · ${esc(s.key)}</p>
      ${dados([['Resultado est.',ok?ganhoUsd(resultado(s)):'—',ok?cor(resultado(s)):''],['Aporte',usd(s.capital)],['Tokens hoje',ok?usd(s.valor):'—'],
        ['Taxas est.',ok?usd(s.taxas,4):'—'],['Custos',usd(s.custo)],['Só guardar os tokens',ok?ganhoUsd(s.hold-s.capital):'—'],
        ['Última coleta',ok && s.variacao!=null?fmt(s.variacao,3)+'% em '+Math.round(s.intervalo/60000)+' min':'—'],
        ['Pior momento',ganhoUsd(s.pior)],['Tempo na faixa',pct(s.dentro)],['Tempo observado',pct(s.coberto)],
        ['Taxas lidas do contrato (V3)',s.dentro?fmt(100*(s.medido||0)/s.dentro,0)+'%':'—'],...(s.agente?[['Nota na entrada',s.notaEntrada]]:[]),
        ['Entrada',data(s.inicio)],[s.status==='aberta'?'Saída prevista':'Saída',data(s.saida||s.fim)]])}
      ${tipoDe(s.key)==='Standard'?'<p class="alerta">Esta pool é comum, sem faixa de preço. A simulação supõe uma faixa, então o resultado real seria diferente.</p>':''}
      <div class="ri-acoes">${botaoLink(s.key,dexDe(s),'','Ver pool')}<button type="button">Fechar</button></div>`;
    modal.querySelector('button').onclick=()=>modal.close();
    modal.showModal();
  }
  function oportunidades(){
    const {firmes,especulativas}=separar(paraAbrir(lista,ativos),m=>ladosDe(m).map(l=>l.forca)), testes=new Set(painel.agentes.filter(s=>s.status==='aberta').map(s=>s.key));
    el('aba-abrir').querySelector('b').textContent=firmes.length;
    const cards=ps=>'<div class="ri-cards">'+ps.map(m=>{
      const {p}=ativos.get(m.key), i=lista.indexOf(m);
      const l=ladosDe(m), f=l.map(x=>x.forca), fraco=l[f[0]<=f[1]?0:1], faixa=m.sinais.includes(72)?10:5;
      return `<article class="ri-card"><header>${icones(m)}<div><h4>${esc(m.par)}</h4>
      <small>${esc(p.network)} · ${esc(m.dex)} · taxa ${fmt(m.fee,3)}%</small></div>
      <button class="ri-nota ${m.nota>=70?'alta':''}" data-nota="${i}" aria-label="Nota ${m.nota} de ${esc(m.par)}. Ver critérios">${m.nota}<small>nota</small></button></header>
      <div class="ri-chips">${ScannerDegraus.chip(p)}${m.sinais.map(h=>'<span class="alta">'+prazos[h]+'</span>').join('')}${testes.has(m.key)?'<span>Agente testando</span>':''}${tipoDe(m.key)==='Standard'?'<span class="alerta">Pool sem faixa</span>':''}</div>
      ${dados([['Taxas / TVL · 1 h',fmt(m.taxaHora,4)+'%'],['Volume · 1 h',vol(m.h1)],['TVL',vol(m.tvl)],['Aceleração',fmt(m.acel,1)+'×'],['Preço · 1 h',m.delta==null?'—':fmt(m.delta)+'%',cor(m.delta)],['Volume · 24 h',vol(m.h24)]])}
      ${Math.min(...f)<3?`<p class="ri-nota-linha">Se ${esc(fraco.simbolo)} cair, seus $20 viram: <b>−30% → ${usd(restoNaQueda(20,faixa,f,.3))}</b> · <b>−50% → ${usd(restoNaQueda(20,faixa,f,.5))}</b></p>`:''}
      <div class="ri-pe">${botaoLink(m.key,m.dex,'ri-principal')}<button data-sim="${i}" ${fresca(m.t,Date.now())?'':'disabled'}>Simular</button><button data-nota="${i}">Detalhes</button></div></article>`;
    }).join('')+'</div>';
    el('abrir').innerHTML=firmes.length?cards(firmes):'<div class="ri-vazio"><b>Nenhuma pool de ativos firmes passou em todas as regras nesta coleta.</b><p>Isso é normal em horas paradas. A próxima coleta sai em até 15 minutos'+(especulativas.length?'. As que passaram agora têm token fraco e estão em Especulativas':'')+'.</p></div>';
    el('especulativas').hidden=!especulativas.length;
    el('especulativas').querySelector('summary').textContent='Especulativas · '+especulativas.length+' · risco de perder a maior parte';
    el('especulativas').querySelector('div').innerHTML=cards(especulativas);
    el('ranking').querySelector('summary').textContent='Ranking completo · '+lista.length+' pools, com filtros';
  }
  function mercado(){
    const q=el('busca').value.toLowerCase().trim(), k=el('ordem').value;
    const rede=el('rede').value, dex=el('dex').value, cat=el('cat').value, prazo=+el('prazo').value;
    const a=lista.filter(m=>(!rede||m.rede===rede) && (!dex||m.dex===dex)
      && (!cat||m.cats.includes(cat)) && (!prazo||m.sinais.includes(prazo)) && m.nota>=+el('corte').value).filter(m=>[m.par,m.key,m.dex,ativos.get(m.key).p.network].join(' ').toLowerCase().includes(q));
    el('contagem').textContent='Exibindo '+Math.min(limite,a.length)+' de '+a.length+' pools · '+lista.length+' avaliadas';
    if(k!=='nota') a.sort((x,y)=>y[k]-x[k]);
    el('mercado').innerHTML=a.length?tabela('Nota|Pool|Taxas / TVL · 1 h|Aceleração|Preço · 1 h|Volume · 1 h|Volume · 24 h|TVL|Ação',a.slice(0,limite).map(m=>{
      const {p,pendente}=ativos.get(m.key), i=lista.indexOf(m);
      const cats=[...new Set(m.cats)].map(c=>rotuloCat[c]||c).join(' / ');
      const marca=m.alertas.length?'Alerta':pendente?'Pendente no Scanner':m.sinais.length?'Sinal de '+m.sinais.map(h=>h/24+'d').join(', '):'';
      return `<tr><td><button class="ri-nota ${m.nota>=70?'alta':''}" data-nota="${i}" aria-label="Nota ${m.nota} de ${esc(m.par)}. Ver critérios">${m.nota}</button></td>
      <td><b>${esc(m.par)}</b><small>${esc(p.network)} · ${esc(m.dex)} · ${fmt(m.fee,3)}%</small>
      <small>${ScannerDegraus.chip(p)}</small>
      <small>${esc(cats)}${marca?' · <span class="'+(m.alertas.length||pendente?'alerta':'alta')+'">'+marca+'</span>':''}</small></td>
      <td>${fmt(m.taxaHora,4)}%</td><td>${fmt(m.acel)}×</td>
      <td class="${cor(m.delta)}">${m.delta==null?'—':fmt(m.delta)+'%'}</td>
      <td>${vol(m.h1)}</td><td>${vol(m.h24)}</td><td>${vol(m.tvl)}</td>
      <td><div class="ri-acoes">${botaoLink(m.key,m.dex,'','Abrir')}<button data-sim="${i}" ${fresca(m.t,Date.now())?'':'disabled'}>Simular</button></div></td></tr>`;
    }))+(a.length>limite?'<button id="ri-mais">Mostrar mais · '+(a.length-limite)+'</button>':''):'<p>Nenhuma pool disponível com esses filtros.</p>';
    rotular(el('mercado'));
  }
  function opcoes(id,pares){
    const select=el(id), valor=select.value;
    const unicas=new Map(pares);
    if(valor && !unicas.has(valor)) unicas.set(valor,select.selectedOptions[0].text);
    select.length=1;
    for(const [v,t] of [...unicas].sort()) select.add(new Option(t,v));
    select.value=valor;
  }
  function explicar(m){
    const modal=el('form');
    const max={Taxas:30,Aceleração:20,Continuidade:20,Negócios:15,Movimento:15};
    modal.innerHTML=`<strong>NOTA INTRADAY · ${m.nota}/100</strong><h2>${esc(m.par)}</h2>
      <p>${esc(m.dex)} · ${esc(m.key)}</p>
      ${Object.entries(m.partes).map(([k,v])=>'<div class="ri-head"><b>'+k+'</b><span>'+v+' / '+max[k]+'</span></div><progress max="'+max[k]+'" value="'+v+'"></progress>').join('')}
      ${m.alertas.map(([t,v])=>'<p class="queda">−'+v+' · '+t+'</p>').join('')}
      <p>${m.sinais.length?'Perfis compatíveis · '+m.sinais.map(h=>prazos[h]).join(', '):'Sem sinal automático nesta leitura.'}</p>
      ${dados([['Taxas / TVL · 1 h',fmt(m.taxaHora,4)+'%'],['Taxa da pool',fmt(m.fee,3)+'%'],['TVL',vol(m.tvl)],['TVL desde a última coleta',m.fluxo==null?'—':fmt(m.fluxo)+'%'],
        ['Volume · 5 min',vol(m.m5)],['Volume · 1 h',vol(m.h1)],['Volume · 6 h',vol(m.h6)],['Volume · 24 h',vol(m.h24)],
        ['Compras / vendas · 5 min',m.buys+' / '+m.sells],['Preço · 1 h',m.delta==null?'—':fmt(m.delta)+'%',cor(m.delta)]])}
      <p>Taxas / TVL é uma referência bruta da pool, não o rendimento da sua posição.</p>
      <div class="ri-acoes">${botaoLink(m.key,m.dex,'ri-principal')}<button type="button">Fechar</button></div>`;
    modal.querySelector('button').onclick=()=>modal.close();
    modal.showModal();
  }
  const destino=new URLSearchParams(location.search).get('giro');
  if(destino){el('perfil').value='alto';el('filtro-alto').value=destino;}
  el('notificar').checked=opcoesGiro().ativo;
  el('seguir').value=opcoesGiro().tokens;
  function perfil(){
    const valor=el('perfil').value;
    el('padrao').hidden=valor==='alto';
    el('alto').hidden=valor==='padrao';
    const g=painel?.giro, busca=el('filtro-alto').value.trim().toUpperCase();
    const itens=visiveis(g).filter(m=>[m.par,m.dex,m.addr,m.mints].some(x=>x.toUpperCase().includes(busca)));
    if(valor==='alto')el('aba-abrir').querySelector('b').textContent=itens.length;
    if(valor==='padrao')return;
    el('total-alto').textContent=!g?.t?'Aguardando a primeira coleta de alto giro.':
      (g.atrasado||Date.now()-g.t>2100000?'Dados atrasados. Avisos suspensos. ':itens.length+' pools em observação · ')+data(g.t)+
      (g.falhas?.length?' · Cobertura parcial: '+g.falhas.join(', '):'');
    el('itens-alto').innerHTML='<div class="ri-cards">'+itens.map(m=>
      `<article class="ri-card"><h4>${esc(m.par)} · ${esc(m.dex)} ${m.preferida?'★':''}</h4>
      <small>Nota ${fmt(m.nota,0)} · taxa ${fmt(m.fee,3)}%</small>
      ${dados([['TVL',vol(m.tvl)],['Volume · 24 h',vol(m.h24)],['Giro',fmt(m.h24/m.tvl)+'×'],['Volume · 1 h',vol(m.h1)],['Aceleração',fmt(m.acel,1)+'×'],['Variação do TVL',m.fluxo==null?'—':fmt(m.fluxo)+'%']])}
      <p class="alerta">${esc(cuidado(m))}</p>
      ${m.riscos.some(x=>x.includes('divergente'))?'<small>Volume 24 h · '+esc(m.dex)+' '+vol(m.volumeDex)+' · DexScreener '+vol(m.h24)+'</small>':''}
      <button data-acompanhar="${esc(m.addr)}" aria-pressed="${m.fixa}">${m.fixa?'Deixar de acompanhar':'Acompanhar esta pool'}</button>
      <details style="overflow-wrap:anywhere"><summary>Endereços na Solana</summary>Pool · ${esc(m.addr)}<br>Tokens · ${esc(m.mints)}</details>
      <div class="ri-pe"><a class="ri-link" href="https://dexscreener.com/solana/${esc(m.addr)}" target="_blank" rel="noopener noreferrer">Ver gráfico ↗</a>
      ${botaoLink(m.key,m.dex,'','Ver na '+esc(m.dex))}</div></article>`).join('')+'</div>';
  }
  el('itens-alto').addEventListener('click',e=>{
    const addr=e.target.closest('[data-acompanhar]')?.dataset.acompanhar;
    if(!addr)return;
    const cfg=opcoesGiro(), enderecos=new Set(cfg.enderecos);
    if(enderecos.has(addr))enderecos.delete(addr);else enderecos.add(addr);
    try{
      salvarOpcoes({enderecos:[...enderecos]});
      perfil();
      el('total-alto').textContent+=!enderecos.has(addr)?' · Prioridade removida.':
        cfg.ativo?' · Prioridade salva no Oráculo.':' · Prioridade salva. Avisos do Oráculo desativados.';
    }catch{el('total-alto').textContent='Não foi possível salvar neste navegador.';}
  });
  el('perfil').onchange=()=>{if(painel)oportunidades();perfil();};
  el('filtro-alto').oninput=perfil;
  el('gravar').onclick=()=>{
    try{
      salvarOpcoes({ativo:el('notificar').checked,tokens:el('seguir').value.trim().toUpperCase()});
      el('salvo').textContent='Salvo';perfil();
    }catch{el('salvo').textContent='Não foi possível salvar neste navegador.';}
  };
  function render(){
    ativos=new Map(pools().map(v=>[chave(v.p),v]));
    lista=classificar(painel.mercado.filter(m=>ativos.has(m.key))).map(m=>({...m,
      cats:ScannerServidor.categoriasDaPool(ativos.get(m.key).p),mov:Math.abs(m.delta||0)}));
    opcoes('rede',lista.map(m=>[m.rede,ativos.get(m.key).p.network]));
    opcoes('dex',lista.map(m=>[m.dex,m.dex]));
    el('hora').textContent='Última coleta em '+data(painel.t)+' · nova leitura a cada 15 min';
    oportunidades();perfil();
    const ordem=el('comparar').value;
    const valor=s=>ordem==='taxas'?s.taxas:ordem==='recente'?(fresca(s.t,Date.now())?s.variacao??-Infinity:-Infinity):resultado(s);
    const principais=painel.agentes.filter(s=>!s.regra);
    const abertas=principais.filter(s=>s.status==='aberta').sort((a,b)=>valor(b)-valor(a));
    const fim=principais.filter(s=>s.status!=='aberta').sort((a,b)=>(b.saida||b.fim)-(a.saida||a.fim));
    const atuais=abertas.filter(s=>s.agente), antigas=abertas.filter(s=>!s.agente);
    const placares=placar(painel.agentes), soma=k=>placares.reduce((v,p)=>v+p[k],0);
    el('aba-agentes').querySelector('b').textContent=atuais.length;
    el('placar').innerHTML=[{nome:'Total',capital:soma('capital'),resultado:soma('resultado'),taxas:soma('taxas'),guardar:soma('guardar'),abertas:soma('abertas'),encerradas:soma('encerradas'),positivas:soma('positivas'),semCotacao:soma('semCotacao')},...placares].map(p=>
      `<div><span>${p.nome}${p.horas?' · '+p.horas/24+(p.horas===24?' dia':' dias'):''}</span><b class="${cor(p.resultado)}">${ganhoUsd(p.resultado)}</b>
      <small>${p.capital?fmt(100*p.resultado/p.capital)+'% sobre '+usd(p.capital,0):'Sem posições'}</small>
      <small>Taxas ${usd(p.taxas)} · só guardar ${ganhoUsd(p.guardar)}</small>
      <small>${p.abertas} abertas · ${p.encerradas} encerradas${p.encerradas?' ('+p.positivas+' no lucro)':''}${p.semCotacao?' · '+p.semCotacao+' sem cotação, fora da soma':''}</small></div>`).join('');
    const d=comparar(painel.agentes);
    el('duelo').innerHTML='<b>Regra de saída em teste</b>'+(d.pares?dados([['Só no prazo',ganhoUsd(d.prazo),cor(d.prazo)],['Com proteção',ganhoUsd(d.protecao),cor(d.protecao)],['Diferença',ganhoUsd(d.protecao-d.prazo),cor(d.protecao-d.prazo)]])
      +'<small>'+d.pares+' entradas iguais nas duas · '+d.firme+' saíram no ativo firme · '+d.perda+' na perda de 3%'+(d.pares<30?' · amostra pequena, ainda não decide':'')+'</small>'
      :'<small>Começa nas próximas entradas dos agentes. As posições de agora seguem só com o prazo.</small>');
    el('agentes').innerHTML=atuais.length?posicoes(atuais):'<div class="ri-vazio"><b>Nenhuma posição aberta agora.</b><p>Os agentes entram quando uma pool dá sinal.</p></div>';
    el('antigas').hidden=!antigas.length;
    el('antigas').querySelector('summary').textContent='Teste inicial, fora do placar · '+antigas.length;
    el('antigas').querySelector('div').innerHTML=posicoes(antigas);
    el('passado').querySelector('summary').textContent='Histórico de 30 dias · '+fim.length+' encerradas';
    el('passado').querySelector('div').innerHTML=fim.length?tabela('Pool|Resultado est.|Taxas est.|Só guardar|Saída|Pool',fim.map(s=>{
      const ok=s.status==='encerrada', r=resultado(s);
      return `<tr><td><b>${esc(s.par)}</b><small>${s.agente?esc(s.agente):'Teste inicial'} · ${s.horas}h · ±${s.faixa}%</small></td>
      <td class="${ok?cor(r):''}">${ok?ganhoUsd(r)+'<small>'+fmt(100*r/s.capital)+'%</small>':'Sem cotação'}</td><td>${ok?usd(s.taxas):'—'}</td><td>${ok?ganhoUsd(s.hold-s.capital):'—'}</td>
      <td>${data(s.saida||s.fim)}</td><td><div class="ri-acoes">${botaoLink(s.key,dexDe(s),'','Ver pool')}<button data-pos="${ref(s,false)}">Detalhes</button></div></td></tr>`;
    })):'<p>Nenhuma posição encerrada ainda.</p>';
    rotular(el('passado'));
    el('aba-minhas').querySelector('b').textContent=pessoal.filter(s=>s.status==='aberta').length;
    el('local').innerHTML=pessoal.length?posicoes(pessoal,true):'<div class="ri-vazio"><b>Você ainda não criou simulações.</b><p>Em Para abrir, toque em Simular numa pool para acompanhar como ela renderia.</p><button data-vista-ir="abrir">Ver pools para abrir</button></div>';
    mercado();
  }
  recarregar=async()=>{
    if(ocupado) return;
    ocupado=true; el('atualiza').disabled=true; aviso('');
    try{
      try{ painel=await ler('painel');localStorage.setItem(cache,JSON.stringify(painel)); }
      catch(e) { console.error(e); painel ||= JSON.parse(localStorage.getItem(cache)||'null'); aviso('Sem atualização. Mostrando a última leitura salva.'); }
      if(!painel){el('hora').textContent='Dados indisponíveis. Tente atualizar em instantes.';return;}
      if(!fresca(painel.t,Date.now())) aviso('Coleta atrasada. Novas entradas suspensas até chegar uma leitura recente.');
      render();
      lerTipos([...visiveis(painel.giro),...lista,...painel.agentes,...pessoal].filter(m=>m.key.startsWith('solana:') && dexDe(m)==='Raydium').map(m=>m.key.slice(7)))
        .then(novo=>{if(novo && painel) render();}).catch(e=>console.warn('Tipo das pools Raydium indisponível',e));
      lerIcones([...paraAbrir(lista,ativos),...painel.agentes.filter(s=>s.status==='aberta'),...pessoal].flatMap(m=>(ativos.get(m.key)?.p.tokens||[]).map(t=>t.cg)))
        .then(novo=>{if(novo && painel) render();}).catch(e=>console.warn('Ícones indisponíveis',e));
      const original=localStorage.getItem(id);
      pessoal=JSON.parse(original||'[]');
      const series=new Map();
      for(const s of pessoal.filter(s=>s.status==='aberta')){
        if(!series.has(s.key)){
          try{series.set(s.key,await ler(s.key));}
          catch{aviso('Histórico parcial. Algumas posições aguardam leituras.');continue;}
        }
        let r=s;
        for(const m of series.get(s.key)) if(m.t>r.t) r=atualizar(r,m,m.t);
        Object.assign(s,atualizar(r,null,Date.now()));
      }
      if(pessoal.length && localStorage.getItem(id)!==original) pessoal=JSON.parse(localStorage.getItem(id)||'[]');
      else if(pessoal.length) salvar();
      render();
    }catch(e){aviso('Atualização incompleta. Confira o horário dos dados e tente novamente.');console.error(e);}
    finally{ocupado=false;el('atualiza').disabled=false;}
  };
  function simular(m){
    const modal=el('form');
    modal.innerHTML=`<form><strong>POSIÇÃO VIRTUAL</strong><h2>${esc(m.par)}</h2>
    <p>${esc(m.dex)} · ${esc(m.key)}</p>
    <p>${m.v3?'V3 · Tick '+m.v3.tick+' · Liquidez virtual ativa por lado ≈ '+usd(m.v3.ativa):'Taxas estimadas pela participação no TVL.'}</p>
    <p>${m.idade?'Pool criada em '+new Date(m.idade).toLocaleDateString('pt-BR')+' · ':''}Taxas brutas da pool em 5 min ≈ ${usd(m.m5*m.fee/100)}</p>
    <label>Aporte em US$<select name="capital"><option>20</option><option>30</option><option selected>50</option></select></label>
    <label>Faixa de preço<select name="faixa">${[1,2,5,10].map(v=>'<option value="'+v+'" '+(v===5?'selected':'')+'>±'+v+'%</option>').join('')}</select></label>
    <label>Prazo<select name="horas"><option value="24">1 dia</option><option value="48">2 dias</option><option value="72">3 dias</option><option value="168" disabled>7 dias</option></select></label>
    <label><input type="checkbox" name="conhecida"> Conheço os ativos desta pool e quero liberar 7 dias</label>
    <label>Quando sair<select name="regra"><option value="protecao">Com proteção: no ativo firme ou ao perder 3% com token fraco</option><option value="">Só no fim do prazo</option></select></label>
    <label>Custos totais de entrada e saída (US$)<input name="custo" type="number" min="0" step="0.01" value="0" required></label>
    <p>Entrada pela leitura de ${data(m.t)}. Não movimenta sua carteira.</p>
    <p role="alert"></p><div class="ri-head"><button type="button">Cancelar</button><button type="submit">Iniciar simulação</button></div></form>`;
    const f=modal.querySelector('form'), c=f.elements;
    c.conhecida.onchange=()=>{c.horas.options[3].disabled=!c.conhecida.checked;if(!c.conhecida.checked)c.horas.value='24';};
    f.querySelector('button').onclick=()=>modal.close();
    f.onsubmit=e=>{
      e.preventDefault();
      if(!fresca(m.t,Date.now())||!lista.some(v=>v.key===m.key && v.t===m.t)){modal.close();aviso('Atualize a cotação e selecione a pool novamente.');return;}
      try{
        const s={...abrir(m,+c.capital.value,+c.horas.value,+c.faixa.value,+c.custo.value,c.conhecida.checked),dex:m.dex,forca:ladosDe(m).map(l=>l.forca),...(c.regra.value?{regra:c.regra.value}:{})};
        localStorage.setItem(id,JSON.stringify([s,...pessoal]));pessoal.unshift(s);
        modal.close();render();mostrar('minhas');
      }catch{f.querySelector('[role=alert]').textContent='Verifique se o custo é menor que o aporte e se o armazenamento está disponível.';}
    };
    modal.showModal();
  }
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='ri-atualiza') recarregar();
    if(b.id==='ri-mais'){limite+=50;mercado();}
    if(b.dataset.vista) mostrar(b.dataset.vista);
    if(b.dataset.vistaIr){mostrar(b.dataset.vistaIr);el('aba-'+vista).focus();}
    if(b.dataset.pos){const [g,i]=b.dataset.pos.split(':');detalhar((g==='p'?pessoal:painel.agentes)[+i]);}
    if(b.id==='ri-filtrar') b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));
    if(b.id==='ri-limpar'){
      for(const x of root.querySelectorAll('.ri-filtros select')) x.selectedIndex=0;
      el('busca').value='';limite=50;mercado();
    }
    if(b.dataset.nota!=null) explicar(lista[+b.dataset.nota]);
    if(b.dataset.sim!=null) simular(lista[+b.dataset.sim]);
    if(b.dataset.sair!=null){
      const i=+b.dataset.sair, s=pessoal[i];
      if(ocupado){aviso('Aguarde a atualização.');return;}
      if(!fresca(s.t,Date.now())){aviso('Atualize a posição antes de encerrar.');return;}
      if(confirm('Encerrar a simulação pela cotação de '+data(s.t)+'?')){
        pessoal[i]=s.t===s.inicio?{...s,status:'cancelada',saida:s.t}:atualizar(s,null,Date.now(),true);
        salvar();render();
      }
    }
  };
  root.querySelector('.ri-abas').onkeydown=e=>{
    const passo={ArrowRight:1,ArrowLeft:-1}[e.key];if(!passo) return;
    const abas=['abrir','agentes','minhas'];
    mostrar(abas[(abas.indexOf(vista)+passo+3)%3]);el('aba-'+vista).focus();e.preventDefault();
  };
  // Imagem que não existe some e ficam as iniciais.
  root.addEventListener('error',e=>{if(e.target.matches?.('.ri-icones img')) e.target.remove();},true);
  mostrar(vista);
  window.addEventListener('storage',e=>{if(e.key===id && painel){pessoal=JSON.parse(e.newValue||'[]');render();}});
  root.addEventListener('scanner-pronto',()=>{if(painel) render();});
  el('comparar').onchange=()=>{if(painel)render();};
  el('busca').oninput=root.querySelector('.ri-filtros').onchange=()=>{limite=50;mercado();};
  setInterval(()=>{if(root.style.display!=='none'&&!document.hidden&&!el('form').open) recarregar();},60000);
  return recarregar();
}
