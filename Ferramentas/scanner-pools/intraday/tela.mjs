import {classificar} from './ranking.mjs';
import '../../../core/atlas-dados.js';
import {H,abrir,atualizar,resultado,fresca} from './motor.mjs';

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(n,d=2)=>n==null?'—':n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=n=>'$'+fmt(n), vol=n=>'$'+n.toLocaleString('pt-BR',{notation:'compact',maximumFractionDigits:1});
const data=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const cor=n=>n<0?'queda':'alta';
const redes={Solana:'solana',Base:'base','BNB Chain':'bsc',Arbitrum:'arbitrum',Ethereum:'ethereum',Polygon:'polygon',Optimism:'optimism'};
const chave=p=>redes[p.network]+':'+ScannerServidor.chaveDecisao(p).split(':').slice(1).join(':');
const cfg=window.ATLAS_SUPABASE;
const api=AtlasDados.criar({intervalos:{intraday:150},http:{getJSON:(url,op)=>
  AtlasHttp.getJSON(url,{...op,ttl:0,headers:{apikey:cfg.publishableKey}})}});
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
  let pessoal=JSON.parse(localStorage.getItem(id)||'[]'), painel, ocupado=false, lista=[], ativos=new Map(), limite=50;
  const salvar=()=>localStorage.setItem(id,JSON.stringify(pessoal));
  root.innerHTML=`
    <div class="ri-head"><div><strong>SIMULAÇÃO  /  ALTO RISCO</strong>
    <h2>Radar Intraday</h2><div id="ri-hora" role="status"></div></div>
    <button id="ri-atualiza">Atualizar</button></div>
    <div id="ri-aviso" role="alert"></div>
    <div id="ri-resumo"></div>
    <div class="ri-head"><h3>Ranking de curto prazo</h3><button id="ri-ver">Ver simulações ↓</button></div>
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
    <div class="ri-head"><p id="ri-contagem"></p><small>Toque na nota para ver os critérios.</small></div>
    <div id="ri-mercado"></div>
    <details><summary>Como funciona a nota Intraday?</summary>
    <p>A nota de 0 a 100 mede atividade recente. Não prevê lucro. Taxas nominais em relação ao TVL valem até 30 pontos, aceleração do volume de 5 min até 20, continuidade de 1 h e 6 h até 20, quantidade e equilíbrio dos negócios até 15 e movimento absoluto de preço em 1 h até 15.</p>
    <p>Uma variação acima de 10% em 1 h ou uma queda de TVL superior a 10% entre coletas desconta 15 pontos por evento. Negócios em um só sentido descontam 10 e ausência de atividade desconta 20. Qualquer alerta impede novas entradas automáticas. Uma pool pendente continua pendente no Scanner.</p></details>
    <div id="ri-local"></div>
    <h3 id="ri-titulo">Simulações dos agentes · US$ 50 por posição</h3>
    <select id="ri-comparar" aria-label="Ordenar simulações"><option value="total">Resultado desde a entrada</option><option value="recente">Variação na última coleta</option><option value="taxas">Taxas estimadas</option></select>
    <p>Custos simulados de US$ 0. A variação recente é a mudança do resultado sobre o aporte. Os intervalos podem diferir.</p>
    <div id="ri-agentes"></div>
    <details id="ri-passado"><summary>Histórico e desempenho dos agentes · 30 dias</summary><div></div></details>
    <details><summary>Regras dos agentes e limites da simulação</summary>
    <p>Impulso procura aceleração de pelo menos 1,6× em 5 min. Giro pede volume de 1 h ≥ 5% do TVL e aceleração ≥ 0,6×. Persistência pede volume de 6 h ≥ 30% do TVL, última hora ≥ 65% da média horária de 6 h e aceleração ≥ 0,4×.</p>
    <p>Todos exigem nota ≥ 55 e ao menos cinco negócios em 5 min, nos dois sentidos. Cada agente pode manter até quatro posições e abrir até duas por rodada. Eles evitam repetir o par e aguardam seis horas após a saída. Usam o mercado público. Seus filtros pessoais afetam só a tela.</p>
    <p>O modelo usa uma faixa fixa de liquidez concentrada, sem reinvestimento. Em pools V3 compatíveis, usa o crescimento dos contadores de taxas e a liquidez ativa no tick atual. A coluna V3 informa o percentual do tempo observado na faixa com essa leitura. Para os demais intervalos, usa volume móvel de 1 h, taxa nominal e participação no TVL, sem descontar a parcela do protocolo. Só conta intervalos de até 30 min com as duas pontas dentro da faixa. Oscilações entre coletas podem passar despercebidas.</p>
    <p>Resultado = valor dos tokens + taxas estimadas − aporte − custos. Manter compara os tokens iniciais sem fornecer liquidez. A diferença de composição já está no valor da posição. Cobertura indica o tempo observado sem lacunas. Saída pela última leitura até o prazo, com menos de 30 min de defasagem. Sem preço recente, o resultado fica indisponível.</p>
    <p>Dados do Scanner e DexScreener. Apenas simulação, sem acesso à carteira. Suas simulações ficam neste navegador. Abra o painel em até 10 dias para recuperar as leituras de uma posição manual.</p></details>
    <dialog id="ri-form"></dialog>`;
  const el=k=>root.querySelector('#ri-'+k);
  const aviso=s=>el('aviso').textContent=s;
  function tabela(cols,linhas){
    return '<div class="ri-scroll"><table><thead><tr>'+cols.split('|').map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div>';
  }
  function posicoes(ps,manual=false){
    if(!ps.length) return '<p>Sem posições neste grupo.</p>';
    return tabela('Pool / prazo|Resultado est.|Última coleta|Taxas est.|Aporte|Tokens|V3|Custos|Manter¹|Na faixa / cobertura|Saída prevista|Estado',ps.map(s=>{
      const dur=s.t-s.inicio, ok=s.status!=='sem cotação', pnl=resultado(s);
      const pct=n=>dur?fmt(100*n/dur,0)+'%':'—';
      const aberta=s.status==='aberta';
      return `<tr><td><b>${esc(s.par)} · ${s.horas}h</b><small>${manual?"Manual":s.agente?esc(s.agente)+" · nota inicial "+s.notaEntrada:"Teste inicial"}</small><small>${esc(s.key.split(':')[0])} · ±${s.faixa}% · ${data(s.inicio)}</small></td>
      <td class="${ok?cor(pnl):''}">${ok?usd(pnl)+'<small>'+fmt(100*pnl/s.capital)+'%</small>':'—'}</td>
      <td class="${cor(s.variacao)}">${ok && s.variacao!=null && (!aberta||fresca(s.t,Date.now()))?fmt(s.variacao,3)+'%<small>'+Math.round(s.intervalo/60000)+' min</small>':'—'}</td>
      <td>${ok?'$'+fmt(s.taxas,4):'—'}</td><td>${usd(s.capital)}</td><td>${ok?usd(s.valor):'—'}</td><td>${s.dentro?fmt(100*(s.medido||0)/s.dentro,0)+'%':'—'}</td><td>${usd(s.custo)}</td>
      <td>${ok?usd(s.hold-s.capital):'—'}</td><td>${pct(s.dentro)} / ${pct(s.coberto)}</td>
      <td>${data(s.saida||s.fim)}</td><td>${aberta?(Date.now()>=s.fim?'Prazo atingido':!fresca(s.t,Date.now())?'Desatualizada':s.fora?'Fora da faixa':'Na faixa'):s.status}
      ${manual && aberta?'<button data-sair="'+pessoal.indexOf(s)+'">Encerrar</button>':''}</td></tr>`;
    }))+'<small>¹ Resultado se mantivesse os tokens iniciais, em US$.</small>';
  }
  function mercado(){
    const q=el('busca').value.toLowerCase().trim(), k=el('ordem').value;
    const rede=el('rede').value, dex=el('dex').value, cat=el('cat').value, prazo=+el('prazo').value;
    const a=lista.filter(m=>(!rede||m.rede===rede) && (!dex||m.dex===dex)
      && (!cat||m.cats.includes(cat)) && (!prazo||m.sinais.includes(prazo)) && m.nota>=+el('corte').value).filter(m=>[m.par,m.key,m.dex,ativos.get(m.key).p.network].join(' ').toLowerCase().includes(q));
    el('contagem').textContent='Exibindo '+Math.min(limite,a.length)+' de '+a.length+' pools · '+lista.length+' avaliadas';
    if(k!=='nota') a.sort((x,y)=>y[k]-x[k]);
    el('mercado').innerHTML=a.length?tabela('Nota|Pool|Sinais|Taxas / TVL · 1 h|Acel.|Δ 1 h|TVL / Δ coleta|Vol. 5 min|Vol. 1 h|Vol. 6 h|Vol. 24 h|Compras / vendas · 5 min|Taxa|Ação',a.slice(0,limite).map(m=>{
      const {p,pendente}=ativos.get(m.key), link=ScannerServidor.linkPool(p);
      const rotulo={meme:'Meme',rwa:'RWA',stable:'Stable',bluechip:'Blue chip',altcoin:'Altcoin'};
      const cats=[...new Set(m.cats)].map(c=>rotulo[c]||c).join(' / ');
      return `<tr><td><button class="ri-nota ${m.nota>=70?'alta':''}" data-nota="${lista.indexOf(m)}" aria-label="Nota ${m.nota} de ${esc(m.par)}">${m.nota}</button></td>
      <td><b>${esc(m.par)}</b><small>${esc(p.network)} · ${esc(m.dex)}${pendente?' · Pendente':''}</small>
      <small>${esc(cats)}</small></td>
      <td>${m.sinais.map(h=>h/24+'d').join(' · ')||'—'}<small>${m.alertas.length?'Alerta':painel.agentes.some(s=>s.status==='aberta'&&s.key===m.key)?'Em teste':''}</small></td>
      <td>${fmt(m.taxaHora,4)}%</td><td class="${m.acel>=1?'alta':''}">${fmt(m.acel)}×</td>
      <td class="${cor(m.delta)}">${m.delta==null?'—':fmt(m.delta)+'%'}</td>
      <td>${vol(m.tvl)}<small>${m.fluxo==null?"—":fmt(m.fluxo)+"%"}</small></td><td>${vol(m.m5)}</td><td>${vol(m.h1)}</td><td>${vol(m.h6)}</td><td>${vol(m.h24)}</td>
      <td>${m.buys} / ${m.sells}</td><td>${fmt(m.fee,3)}%<small>${m.v3?'Tick '+m.v3.tick:'TVL'}</small></td>
      <td><button data-sim="${lista.indexOf(m)}" ${fresca(m.t,Date.now())?'':'disabled'}>Simular</button>
      ${link?'<small><a href="'+esc(link.url)+'" target="_blank" rel="noopener noreferrer">Ver na DEX ↗</a></small>':''}</td></tr>`;
    }))+(a.length>limite?'<button id="ri-mais">Mostrar mais · '+(a.length-limite)+'</button>':''):'<p>Nenhuma pool disponível com esses filtros.</p>';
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
      <p>${m.sinais.length?'Perfis compatíveis · '+m.sinais.join('h, ')+'h':'Sem sinal automático nesta leitura.'}</p>
      <p>Taxas / TVL é uma referência bruta da pool, não o rendimento da sua posição.</p>
      <button type="button">Fechar</button>`;
    modal.querySelector('button').onclick=()=>modal.close();
    modal.showModal();
  }
  function render(){
    ativos=new Map(pools().map(v=>[chave(v.p),v]));
    lista=classificar(painel.mercado.filter(m=>ativos.has(m.key))).map(m=>({...m,
      cats:ScannerServidor.categoriasDaPool(ativos.get(m.key).p),mov:Math.abs(m.delta||0)}));
    opcoes('rede',lista.map(m=>[m.rede,ativos.get(m.key).p.network]));
    opcoes('dex',lista.map(m=>[m.dex,m.dex]));
    const abertas=painel.agentes.filter(s=>s.status==='aberta' && ativos.has(s.key));
    const fim=painel.agentes.filter(s=>s.status!=='aberta' && ativos.has(s.key));
    el('hora').textContent='Última coleta em '+data(painel.t)+' · intervalo previsto de 15 min';
    el('resumo').innerHTML=[['Pools elegíveis',lista.length],['Acelerando ≥ 2×',lista.filter(m=>m.acel>=2).length],['Posições automáticas',abertas.length],['Com sinal de 1 a 3 dias',lista.filter(m=>m.sinais.length).length]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
    const ordem=el('comparar').value;
    const valor=s=>ordem==='taxas'?s.taxas:ordem==='recente'?(fresca(s.t,Date.now())?s.variacao??-Infinity:-Infinity):resultado(s);
    abertas.sort((a,b)=>valor(b)-valor(a));
    const antigas=abertas.filter(s=>!s.agente);
    el('agentes').innerHTML=posicoes(abertas.filter(s=>s.agente))+(antigas.length?
      '<details><summary>Teste inicial · mesmo par em três prazos ('+antigas.length+')</summary>'+posicoes(antigas)+'</details>':'');
    el('passado').querySelector('div').innerHTML=[24,48,72].map(h=>{
      const ps=fim.filter(s=>s.agente && s.horas===h && s.status==='encerrada');
      return '<p>'+h+'h · '+ps.length+' encerradas · '+ps.filter(s=>resultado(s)>0).length+' positivas · resultado '+usd(ps.reduce((v,s)=>v+resultado(s),0))+'</p>';
    }).join('')+posicoes(fim);
    el('local').innerHTML=pessoal.length?'<h3>Minhas simulações · neste navegador</h3>'+posicoes(pessoal,true):'';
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
        const s=abrir(m,+c.capital.value,+c.horas.value,+c.faixa.value,+c.custo.value,c.conhecida.checked);
        localStorage.setItem(id,JSON.stringify([s,...pessoal]));pessoal.unshift(s);
        modal.close();render();el('local').scrollIntoView({block:'center'});
      }catch{f.querySelector('[role=alert]').textContent='Verifique se o custo é menor que o aporte e se o armazenamento está disponível.';}
    };
    modal.showModal();
  }
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='ri-atualiza') recarregar();
    if(b.id==='ri-mais'){limite+=50;mercado();}
    if(b.id==='ri-ver') el('titulo').scrollIntoView({block:'center'});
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
  window.addEventListener('storage',e=>{if(e.key===id && painel){pessoal=JSON.parse(e.newValue||'[]');render();}});
  root.addEventListener('scanner-pronto',()=>{if(painel) render();});
  el('comparar').onchange=()=>{if(painel)render();};
  el('busca').oninput=root.querySelector('.ri-filtros').onchange=()=>{limite=50;mercado();};
  setInterval(()=>{if(root.style.display!=='none'&&!document.hidden&&!el('form').open) recarregar();},60000);
  return recarregar();
}
