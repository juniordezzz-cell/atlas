function EstudosAtlas({$,fmt,pct,load}){
  const M=Mercado, root=document.querySelector('.cp'), target=$('labContent')
  const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
  const date=t=>new Date(t*M.dia).toISOString().slice(0,10)
  const br=t=>date(t).split('-').reverse().join('/')
  const option=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
  const rate=x=>x==null?'—':x>-1&&x<-.9995?'&gt; −100%':pct(x)
  const days=x=>x==null?'—':fmt(+x.toFixed(1))+' d'
  const tiles=items=>'<div class="tiles">'+items.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')+'</div>'
  const notice=t=>$('labMessage').textContent=t
  let base,btc,tab='',pending,key='taxa',asc=false,rows=[]
  let studio,plot,selected=[],cut=null,revealed=false
  const store='atlas.ciclos.listas.v1'
  let lists=[{nome:'Favoritos',ids:[]}]
  function validList(l){
    return typeof l?.nome==='string'&&l.nome.trim()&&l.nome.length<=32&&Array.isArray(l.ids)&&l.ids.length<=500&&l.ids.every(id=>typeof id==='string'&&id.length<=150)
  }
  try{
    const saved=JSON.parse(localStorage.getItem(store))
    if(Array.isArray(saved)&&saved.length&&saved.every(validList))lists=saved
  }catch{}
  let active=0
  const current=()=>lists[active]
  const save=()=>{try{localStorage.setItem(store,JSON.stringify(lists))}catch{notice('Não foi possível salvar. Exporte sua lista para mantê-la.')}}
  function setupGuide(){
    const topics=[
      ['busca','Buscar ativos e montar listas','Em Comparar, digite a sigla ou o nome nos campos A e B. A seta abre os pares com histórico. Selecione com o mouse ou use as setas e Enter. Esc cancela. No Ranking, abra Minhas listas, crie ou escolha uma lista e pesquise um ativo para adicioná-lo. O catálogo inclui ativos sem histórico, identificados nas sugestões. Para adicionar vários de uma vez, cole as siglas ou IDs no campo em lote.'],
      ['fundos','Fundos do Histórico','Tendência BTC começa ligada. Verde indica fechamento do Bitcoin acima da média de 200 dias com a média subindo em relação a 30 dias antes. Vermelho indica fechamento abaixo da média em queda. Cinza indica transição. Medo e Ganância usa o índice diário do mercado cripto da Alternative.me em UTC. Até 25 é medo extremo, de 26 a 45 medo, de 46 a 54 neutralidade, de 55 a 74 ganância e a partir de 75 ganância extrema. O gráfico exibe o índice da data. Os cálculos de semelhança usam o dia anterior para evitar antecipação. Dias sem leitura não recebem cor. Clique no fundo ativo para desligar. A faixa dourada e os filtros do estudo são independentes.'],
      ['studio','Navegação e desenhos','Use a roda para ampliar, Shift e roda para deslocar ou arraste a seleção inferior. Desenhos recolhe a barra. Para o canal ou a extensão, arraste a base e clique no terceiro ponto. Esc volta à navegação. Ctrl+Z desfaz e Ctrl+Y refaz. As marcações ficam no navegador, separadas por ativo e escala. A régua usa pontos percentuais nas curvas de retorno e risco. Compra e venda simulam preços sem custos. O replay percorre só velas disponíveis no corte.'],
      ['intro','Por onde começar','Escolha o prazo e a meta no Ranking. Confira o número de janelas antes de ordenar pelo tempo médio. Marque dois ativos, abra Comparar e clique na sigla para investigar a faixa no Histórico.'],
      ['score','Score experimental','De 0 a 100 pontos, disponível com cinco janelas. Soma 35 × frequência, 25 × fração do prazo poupada em média nos acertos (zero sem acertos), 20 × parcela preservada na queda média, 10 × consistência × frequência e 10 × qualidade. Consistência é um menos a diferença absoluta das taxas nas duas metades cronológicas. Qualidade chega ao máximo em dez janelas, descontando sobreposição pelo fator mínimo entre 1 e 30 / (prazo + 1). O score não é uma probabilidade. Os filtros do mapa usam a meta principal.'],
      ['hist','Histórico e faixa','Um toque ocorre quando o intervalo da mínima à máxima cruza a faixa. A visita começa no primeiro fechamento dentro dela. Se o intervalo for 30, uma nova visita exige pelo menos 30 fechamentos seguidos fora. A entrada é o dia zero. O zoom altera apenas a leitura do trecho visível.'],
      ['proj','Projeção e alvo','Escolha um percentual ou um preço em USDT. Cada trajetória histórica é reescalada ao fechamento do corte. A mediana diária é o centro das trajetórias. A faixa P25–P75 cobre a metade central dos preços históricos. Ela exige cinco janelas completas. P10–P90 exige dez.'],
      ['sim','Semelhantes','A aba compara visitas na mesma idade. A nota agrega preço, distância do topo, BTC, retorno, permanência, sentimento, volatilidade e volume. Cobertura mede o peso dos fatores disponíveis. Clique em uma data para conferir o cálculo. Uma nota alta não mede a chance de lucro.'],
      ['risk','Probabilidade e risco','Acertar em até 180 dias exige pelo menos um fechamento no alvo até o dia 180. Estar no alvo no dia 180 exige esse fechamento específico. A queda considera a mínima antes do fechamento, inclusive no dia do acerto. A matriz usa o fechamento do corte como referência.'],
      ['time','Máquina do Tempo','Escolha um corte, simule e só depois revele. Um teste parcial continua em aberto até o fim do prazo. A validação compara erros absolutos percentuais em cortes anteriores. No Ranking, use um corte passado e revele o resultado das janelas seguintes. O universo disponível é o do catálogo atual.'],
      ['compare','Comparar dois ativos','Selecione dois ativos ou marque duas linhas no Ranking. O período comum começa na listagem mais recente. Base 100 usa 100 × preço / preço inicial. Retorno começa em 0%. Queda compara cada fechamento ao maior fechamento anterior ou atual. A projeção mostra a mediana dos retornos em cada dia, com pelo menos cinco casos. O zoom não muda a amostra.'],
      ['rank','Ranking e listas','Top 100 refere-se à capitalização do catálogo. A tabela mostra por padrão os ativos com janelas completas. Inclua os demais para consultar a cobertura. Ordene pelos cabeçalhos. Em Minhas listas, use símbolos separados por vírgula ou IDs do CoinGecko. A estrela edita a lista ativa. Os dados ficam neste navegador. Exporte o JSON antes de limpar o armazenamento.'],
      ['method','Janelas e fórmulas','A última entrada ocorre um prazo antes do corte. Retrocedemos de 30 em 30 dias ou, sem sobreposição, de prazo + 1 em prazo + 1. Frequência = acertos / janelas completas. O alvo 2× exige fechar em pelo menos duas vezes o preço inicial. A queda é a menor variação intradiária desde a entrada até a meta ou o prazo. O Histórico usa visitas, por isso pode mostrar frequências diferentes.'],
      ['context','Cenário do ranking','O filtro simplificado exige o mesmo regime de BTC e diferenças de até 15 pontos percentuais no retorno de 30 dias e na distância do maior fechamento de 90 dias. No regime de alta, o BTC está acima da média de 200 dias e ela subiu em 30 dias. Na baixa ocorre o inverso. Os demais casos com dados são transição.'],
      ['limits','Limitações e fontes','Capitalização do CoinGecko e candles diários fechados da Binance spot em USDT. Cada série começa na listagem disponível, que pode ser posterior ao lançamento. Ativos sem par conferido ou com lacunas ficam fora das contas. O Top 500 atual exclui ativos que desapareceram e pode favorecer sobreviventes. Janelas sobrepostas podem compartilhar a mesma alta. Não há taxas, slippage ou garantia de desempenho futuro.'],
      ['terms','Glossário','Média soma os tempos de acerto e divide pelo número de acertos. Mediana é o valor central dos tempos ordenados. Janela completa dispõe de todos os dias do prazo. Censura indica que o acompanhamento terminou sem observar a meta. Kaplan–Meier estima o tempo até o evento incluindo essas observações. Wilson resume a incerteza de uma proporção e não corrige a dependência entre janelas.']
    ]
    const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    function show(){
      const list=topics.filter(row=>norm(row.join(' ')).includes(norm($('findGuide').value)))
      $('chapters').innerHTML=list.map(([id,title])=>`<button data-help="${id}">${title}</button>`).join('')
      $('articles').innerHTML=list.map(([id,title,body],i)=>`<details id="help-${id}" ${i===0?'open':''}><summary>${title}</summary><p>${body}</p></details>`).join('')||'<p>Nenhum tópico encontrado.</p>'
    }
    $('findGuide').oninput=show;show()
    root.addEventListener('click',e=>{
      let id=e.target.closest('[data-help]')?.dataset.help
      if(!id)return
      if(id==='auto')id=document.querySelector('[data-view][aria-pressed=true]')?.dataset.view||'intro'
      if(tab!=='guide'){document.querySelector('[data-extra=guide]').click();$('findGuide').value='';show()}
      const el=$('help-'+id)
      if(el){el.open=true;el.scrollIntoView({block:'start'});el.querySelector('summary').focus({preventScroll:true})}
    })
  }
  function menus(value='100'){
    $('listChoice').innerHTML=lists.map((l,i)=>option(i,l.nome)).join('')
    $('listChoice').value=active
    $('universe').innerHTML=[25,50,100,250,500].map(n=>option(n,'Top '+n)).join('')+lists.map((l,i)=>option('l'+i,'★ '+l.nome)).join('')
    $('universe').value=value
  }
  setupGuide()
  menus()
  $('term').innerHTML=[30,90,180,365,730,1095,1825].map(n=>option(n,n+' dias')).join('')
  $('term').value='365'
  for(const op of $('multiple').options)if(op.value!=='custom'){op.value=op.text;op.text+='×'}
  function settings(){
    return {fim:cut??base.fim,m:$('multiple').value==='custom'?+$('customM').value:+$('multiple').value,h:+$('term').value,
      modo:$('sampling').value,regime:$('trend').value,separar:$('distinctLab').checked}
  }
  const pair={coinA:'PENDLE',coinB:'UNI'}
  function setPair(id,s){
    pair[id]=s
    $(id).value=s
  }
  async function catalog(){
    let b
    const valido=x=>x?.versao===1&&x.lista?.length===500&&x.series?.BTC&&Number.isInteger(x.fim)&&
      x.lista.every(a=>!a.par||(a.s===a.par&&/^[A-Z0-9]{2,15}$/.test(a.par)))
    try{
      b=await AtlasDados.pedir('ciclos','https://raw.githubusercontent.com/juniordezzz-cell/atlas/ciclos-dados/mercado.json',{timeout:9000})
      if(!valido(b))throw Error('Base incompleta')
    }catch{
      b=await AtlasDados.pedir('atlas','mercado.json?v=1',{timeout:20000})
      if(!valido(b))throw Error('Catálogo inválido')
      b.reserva=true
    }
    base=b;btc=M.regimes(base,Ciclos)
    $('rankCut').max=date(b.fim-1);$('rankCut').min=date(b.series.BTC.ini)
    $('rankCut').value=date(b.fim-365)
    const available=b.lista.filter(a=>a.par&&b.series[a.par]).map(a=>a.s)
    if(!available.includes(pair.coinA))pair.coinA=available.find(s=>s!==pair.coinB)||''
    if(!available.includes(pair.coinB))pair.coinB=available.find(s=>s!==pair.coinA)||''
    for(const id of Object.keys(pair))if(document.activeElement!==$(id))setPair(id,pair[id])
  }
  async function assets(all=false) {
    try {
      await (pending ??= catalog())
      return all?base.lista:base.lista.filter(a=>a.par && base.series[a.par])
    } catch (error) {
      pending=null
      throw error
    }
  }
  AtivosCiclos($,load,assets)
  for(const id of Object.keys(pair)){
    AtivosCiclos($,a=>{
      setPair(id,a.s)
      revealed=false
      notice('')
      render()
    },assets,{id,restore:()=>pair[id]})
  }
  AtivosCiclos($,a=>{
    const ids=current().ids
    const feedback=$('listFeedback')
    if(ids.includes(a.id)){feedback.textContent=a.s+' já está em '+current().nome+'.';return}
    if(ids.length>=500){feedback.textContent='Limite de 500 ativos por lista.';return}
    ids.push(a.id)
    selectList(active)
    feedback.textContent=a.s+' adicionado a '+current().nome+'.'+
      (a.par&&base.series[a.par]?'':' Sem histórico. Marque “Incluir sem histórico” para exibir.')
  },()=>assets(true),{id:'listAsset',restore:()=>'',info:a=>
    (current().ids.includes(a.id)?' · Na lista':'')+(a.par&&base.series[a.par]?'':' · Sem histórico')})
  const grupos={
    DeFi:'AAVE UNI PENDLE CRV COMP MORPHO LDO JUP RAY GMX SNX SUSHI CAKE DYDX CVX YFI MKR SKY INJ ORCA COW KMNO',
    'Layer 1':'BTC ETH SOL BNB ADA AVAX NEAR DOT ATOM SUI APT LTC DOGE BCH TRX ICP ALGO XLM HBAR SEI TON FTM FIL XTZ ZEC DASH ETC',
    'Layer 2':'ARB OP STRK MNT ZK IMX LINEA',
    RWA:'ONDO PAXG XAUT SYRUP CFG'
  }
  function screen(){
    const o=settings(),u=$('universe').value,q=$('query').value.trim().toLowerCase()
    const pool=base.lista.filter(a=>u.startsWith('l')?current().ids.includes(a.id):a.rank<=+u)
    const grupo=grupos[$('groupLab').value]?.split(' ')
    const found=pool.filter(a=>(!grupo||grupo.includes(a.par))&&[a.nome,a.s,a.id].some(x=>x.toLowerCase().includes(q)))
    rows=found.map(a=>{
      const v=base.series[a.par]
      const padrao=o.fim===base.fim&&o.h===365&&o.m===2&&!o.separar&&!o.regime&&o.modo==='all'
      const pronto=padrao&&base.padrao?.[a.par]
      const result=pronto&&'score' in pronto?pronto:M.analisar(v,btc,o)
      const status=!a.par?'Sem par validado':!result?'Sem série no corte':!result.n?'Sem janelas elegíveis':result.n<5?'Amostra pequena':''
      return {...a,...result,status}
    })
    const heat=$('rankingMode').value==='heat',metas=[2,3,4,5,10]
    const filtro=a=>(o.fim-(base.series[a.par]?.ini??o.fim))>=365*+$('minYears').value&&
      (a.n||0)>=+$('minCases').value&&(a.taxa||0)*100>=+$('minRate').value&&
      -(a.queda||0)*100<=+$('maxFall').value
    rows=rows.filter(filtro)
    const valid=rows.filter(a=>a.n)
    if(heat)for(const a of valid){
      a.mapa=metas.map(m=>{
        const r=m===o.m?a:M.analisar(base.series[a.par],btc,{...o,m})
        a['x'+m]=r.taxa
        return '<td style="background:rgba(54,174,149,'+(0.03+r.taxa*.48)+')">'+r.k+'/'+r.n+(r.n>=5?' · '+rate(r.taxa):'')+'</td>'
      }).join('')
    }
    const cols=heat?{rank:'Top',s:'Ativo',x2:'2×',x3:'3×',x4:'4×',x5:'5×',x10:'10×'}:
      {rank:'Top',s:'Ativo',taxa:'Frequência',media:'Média',mediana:'Mediana',queda:'Queda média',pior:'Pior queda',n:'Janelas',consistencia:'Consistência',score:'Score'}
    if(!Object.hasOwn(cols,key)){key=heat?'x2':'taxa';asc=false}
    const shown=M.ordenar(rows.filter(a=>a.n||$('showMissing').checked||q||u.startsWith('l')),key,asc)
    const headers=Object.entries(cols).map(([id,t])=>`<th><button data-sort="${id}" aria-pressed="${key===id}">${t} ${key===id?(asc?'↑':'↓'):'↕'}</button></th>`)
    if(revealed)headers.splice(2,0,'<th>Realizado · '+fmt(o.m)+'×</th>')
    const head=headers.join('')
    const outcomes=new Map()
    if(revealed&&cut!=null)for(const a of shown)if(a.n)outcomes.set(a.s,M.revelar(base.series[a.par],o))
    const resultCell=a=>{
      const v=outcomes.get(a.s)
      if(!revealed)return ''
      if(!v)return '<td>—</td>'
      return '<td>'+ (v.tempo?'Atingiu em '+v.tempo+' d':v.completo?'Não atingiu':'Em aberto')+
        '<small> · '+rate(v.retorno)+' em '+v.dias+' d</small></td>'
    }
    const body=shown.map(a=>`<tr>
      <td>${a.par&&base.series[a.par]?`<input type="checkbox" aria-label="Comparar ${a.s}" data-pair="${a.s}" ${selected.includes(a.s)?'checked':''}>`:''} ${a.rank}</td><td class="asset"><button data-star="${esc(a.id)}" class="fav" aria-label="Favoritar ${esc(a.s)}" aria-pressed="${current().ids.includes(a.id)}">${current().ids.includes(a.id)?'★':'☆'}</button>
      ${a.par&&base.series[a.par]?`<button class="link" data-open="${a.s}">${a.s} ↗</button>`:esc(a.s)}
      <small>${esc(a.nome)}${a.status?' · '+a.status:''}</small></td>
      ${resultCell(a)}${heat?(a.mapa||'<td colspan="5">—</td>'):`<td>${a.n?`<b>${a.k}/${a.n}</b>${a.n>=5?' · '+rate(a.taxa):''}`:'—'}</td>
      <td>${days(a.media)}</td><td>${days(a.mediana)}</td><td>${rate(a.queda)}</td><td>${rate(a.pior)}</td><td>${a.n??'—'}</td>
      <td>${rate(a.consistencia)}</td><td>${a.score==null?'—':fmt(+a.score.toFixed(1))}</td>`}</tr>`).join('')
    target.innerHTML=tiles([['Universo',pool.length],['Com janelas',valid.length],['Com 5 ou mais',valid.filter(a=>a.n>=5).length],['Objetivo',fmt(o.m)+'× · '+o.h+' d']])+
      `<div class="spread"><small>★ ${esc(current().nome)} · ${current().ids.length} ativos</small><small>Selecione o ativo para estudar sua faixa de ±10% no Histórico.</small></div>`+
      (cut==null?'':replaySummary(valid,shown,outcomes,o))+
      (body?`<div class="scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`:'<p>Sem resultados. Verifique os filtros, inclua ativos sem histórico ou adicione símbolos em Minhas listas.</p>')+
      '<small>Tempo apenas entre acertos. Queda até o alvo ou fim. Menos de cinco janelas mostram só a contagem. As entradas do ranking seguem calendário, não visitas à faixa.</small> <button data-help="score">Score experimental · metodologia</button>'
  }
  function replaySummary(valid,shown,outcomes,o){
    const aviso=`<p class="gold">Corte em ${br(o.fim)} · Catálogo atual, com viés de sobrevivência. Só os preços até o corte entram na classificação.</p>`
    if(!revealed)return aviso+'<button id="rankReveal">Revelar resultado</button>'
    const contar=lista=>{
      const fim=lista.map(a=>outcomes.get(a.s)).filter(r=>r?.completo)
      return fim.length?fim.filter(r=>r.tempo).length+' / '+fim.length:'Em aberto'
    }
    const top=shown.filter(a=>a.n).slice(0,10)
    return aviso+'<button id="rankReveal">Ocultar resultado</button>'+
      tiles([['Acertos · primeiros '+top.length,contar(top)],['Acertos · todos os elegíveis',contar(valid)]])+
      '<small>Ordem atual da tabela. A comparação usa apenas prazos completos após o corte. O retorno da linha é o do último fechamento observado dentro do prazo.</small>'
  }
  function selection(){
    $('comparePicked').textContent='Comparar · '+(selected.join(' × ')||'marque dois ativos')
    $('comparePicked').disabled=selected.length!==2
  }
  function compare(o){
    if(plot){studio?.destroy();studio=null;plot.remove();plot=null}
    const symbols=[pair.coinA,pair.coinB],series=symbols.map(s=>base.series[s])
    if(series.some(v=>!v)){target.textContent='Escolha dois ativos com histórico disponível.';return}
    if(symbols[0]===symbols[1]){target.textContent='Escolha dois ativos diferentes.';return}
    const comum=$('shared').value==='common',mode=$('chartType').value,proj=mode==='projection'
    const inicio=comum?Math.max(...series.map(v=>v.ini)):0
    const results=series.map(v=>M.analisar(v,btc,{...o,inicio}))
    if(results.some(r=>!r)){target.textContent='Um dos ativos ainda não tinha histórico nessa data.';return}
    const colors=['#77b6ff','#42deb0']
    const unit=mode==='base'?'':'%'
    const path=series.map((v,j)=>{
      const a=results[j],first=Math.max(inicio,v.ini)-v.ini
      if(proj){
        if(a.n<5)return []
        return Array.from({length:o.h+1},(_,k)=>({time:(o.fim+k)*86400,
          value:100*(Projecao.quantil(a.casos.map(({t})=>v.c[t-v.ini+k]/v.c[t-v.ini]),.5)-1)}))
      }
      let top=0
      return v.c.slice(first,o.fim-v.ini+1).map((c,k)=>{
        top=Math.max(top,c)
        const value=mode==='loss'?100*(c/top-1):100*c/v.c[first]-(mode==='base'?0:100)
        return {time:(v.ini+first+k)*86400,value}
      })
    })
    const metrics=[['Primeiro fechamento',(_,j)=>br(Math.max(inicio,series[j].ini))],
      ['Janelas completas',r=>r.n],['Atingiram '+fmt(o.m)+'× em até '+o.h+' d',r=>r.n?r.k+'/'+r.n+(r.n>=5?' · '+rate(r.taxa):''):'—'],
      ['Tempo médio até a meta',r=>days(r.media)],['Mediana até a meta',r=>days(r.mediana)],
      ['Queda média até meta ou prazo',r=>rate(r.queda)],['Pior queda',r=>rate(r.pior)],
      ['Volta média da mínima à entrada',(r,j)=>{
        const a=M.recuperacao(series[j],r.casos,o.h)
        return a.quedas?days(a.media)+' · '+a.n+'/'+a.quedas+' recuperadas':'—'
      }]]
    target.innerHTML=`<div id="pairStage"><div class="spread"><h2>${symbols.join(' × ')}</h2>
      <div class="bar"><button id="pairFit">Ajustar</button><button id="pairFull">Tela cheia</button></div></div>
      <div id="pairPlot"></div><div id="pairLegend"></div></div>
      <small>${proj?'Retorno mediano por dia após a entrada. São necessárias cinco janelas por curva.':'Arraste ou use a roda para navegar. O zoom não altera os cálculos.'}
      ${comum?'Mesmo início de observação.':'Cada ativo começa na própria listagem.'} O filtro de BTC vale para as entradas estatísticas.</small>
      <div class="scroll"><table><thead><tr><th>Métrica</th>${symbols.map((s,i)=>`<th><button class="link" data-open="${s}" style="color:${colors[i]}">${s} ↗</button></th>`).join('')}</tr></thead>
      <tbody>${metrics.map(([label,fn])=>`<tr><td>${label}</td>${results.map((r,j)=>`<td>${fn(r,j)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <small>A média e a mediana incluem apenas acertos. Amostras com menos de cinco janelas mostram só contagens.</small>`
    if(!path.some(p=>p.length)){$('pairStage').textContent='Amostras insuficientes para as curvas. Reduza o prazo ou ajuste os filtros.';return}
    const L=LightweightCharts
    plot=L.createChart($('pairPlot'),{layout:{background:{color:'transparent'},textColor:'#a3b2c9'},
      grid:{vertLines:{color:'#1b2535'},horzLines:{color:'#1b2535'}},timeScale:{minBarSpacing:.02},
      localization:{locale:'pt-BR',dateFormat:'dd/MM/yyyy',priceFormatter:x=>fmt(+x.toFixed(2))+unit}})
    const lines=path.map((data,i)=>{
      const line=plot.addLineSeries({color:colors[i],lineWidth:2,priceLineVisible:false})
      line.setData(data);return line
    })
    const legend=e=>{
      const t=e?.time||Math.max(...path.map(p=>p.at(-1)?.time||0))
      $('pairLegend').innerHTML=br(t/86400)+' · '+lines.map((l,i)=>{
        const x=e?.time?e.seriesData.get(l)?.value:path[i].at(-1)?.value
        return `<span style="color:${colors[i]}">${symbols[i]} ${x==null?'—':fmt(+x.toFixed(2))+unit}</span>`
      }).join(' · ')
    }
    const firstDay=Math.min(...path.map(p=>p[0]?.time??Infinity))/86400
    const count=Math.max(...path.map(p=>p.at(-1)?.time??0))/86400-firstDay+1
    studio=EstudioCiclos.mount({host:$('pairPlot'),chart:plot,ref:()=>lines[path.findIndex(p=>p.length)],
      key:['par',...symbols,mode,firstDay].join('.'),start:firstDay,n:count,unit:unit?'p.p.':'pontos',
      data:path.map(p=>{const a=[];for(const v of p)a[v.time/86400-firstDay]=v.value;return a})})
    legend();plot.subscribeCrosshairMove(legend)
    $('pairFit').onclick=()=>plot.timeScale().fitContent()
    $('pairFit').click()
    $('pairFull').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('pairStage').requestFullscreen()}catch{notice('Tela cheia indisponível neste navegador.')}}
  }
  function render(){
    if(!tab||!base||tab==='guide')return
    const o=settings()
    $('customBox').hidden=$('multiple').value!=='custom'
    $('labDate').textContent=(cut!=null?'SIMULAÇÃO · ':'')+(base.reserva?'Cópia local · ':'')+'Fechamento UTC · '+br(o.fim)+
      (base.fim<Math.floor(Date.now()/M.dia)-1?' · Base desatualizada':'')
    $('labSource').textContent='Top 500 por capitalização · CoinGecko '+base.coleta.slice(0,10)+' · Binance spot USDT · '+Object.keys(base.series).length+' séries. Frequências históricas não garantem resultados futuros.'
    $('samplingNote').textContent=(o.separar?'Janelas separadas, sem dias em comum.':'A cada 30 dias. Os períodos podem se sobrepor.')+(o.modo==='sim'?' Mesmo regime BTC e proximidade no retorno e na distância do topo.':'')
    if(!(o.m>=1.01&&o.m<=100)||!(o.h>=1&&o.h<=1825)){
      if(plot){studio?.destroy();studio=null;plot.remove();plot=null}
      target.textContent='Escolha um prazo válido e um multiplicador entre 1,01 e 100.';return
    }
    if(tab==='compare')compare(o)
    else {
      screen()
      target.insertAdjacentHTML('afterbegin','<button id="comparePicked"></button>')
      selection()
    }
  }
  const rules=['term','multiple','customM','sampling','trend','distinctLab','minYears','minCases','minRate','maxFall','rankingMode','groupLab']
  $('rankApply').onclick=()=>{
    const t=$('rankCut').valueAsNumber/M.dia
    if(!base||!Number.isInteger(t)||!$('rankCut').checkValidity())return notice('Selecione uma data válida antes do último fechamento.')
    cut=t;revealed=false;notice('');render()
  }
  $('rankToday').onclick=()=>{cut=null;revealed=false;notice('');render()}
  $('saveRules').onclick=()=>{
    current().rules=rules.map(id=>$(id).type==='checkbox'?$(id).checked:$(id).value)
    save();notice('Critérios guardados em '+current().nome)
  }
  $('clearAdvanced').onclick=()=>{
    revealed=false
    $('groupLab').value=''
    for(const id of ['minYears','minCases','minRate','maxFall'])$(id).value=$(id).defaultValue
    render()
  }
  function selectList(i){
    $('listFeedback').textContent=''
    revealed=false
    active=i;menus('l'+i);$('query').value=''
    if(Array.isArray(current().rules))rules.forEach((id,k)=>{
      const el=$(id),v=current().rules[k]
      if(el.type==='checkbox')el.checked=v===true
      else if(typeof v==='string'&&(!el.options||[...el.options].some(x=>x.value===v)))el.value=v
    })
    save();render()
  }
  function add(l){
    if(!validList(l)||lists.some(a=>a.nome.toLowerCase()===l.nome.toLowerCase()))return notice('Use um nome único de até 32 caracteres e até 500 IDs.')
    lists.push({nome:l.nome,ids:[...new Set(l.ids)],rules:l.rules});selectList(lists.length-1)
  }
  $('createList').onclick=()=>{add({nome:$('listName').value.trim(),ids:[]});$('listName').value=''}
  $('dropList').onclick=()=>{
    if(lists.length===1)return notice('Mantenha ao menos uma lista.')
    if(confirm('Excluir a lista '+current().nome+' deste navegador?')){lists.splice(active,1);selectList(0)}
  }
  $('listChoice').onchange=()=>selectList(+$('listChoice').value)
  $('universe').onchange=()=>{const u=$('universe').value;if(u.startsWith('l'))selectList(+u.slice(1));else render()}
  $('addList').onclick=()=>{
    if(!base)return
    const fail=[],ids=new Set(current().ids)
    for(const token of $('symbolsList').value.trim().split(/[;,\s]+/)){
      if(!token)continue
      const matches=base.lista.filter(a=>a.s===token.toUpperCase())
      const a=matches.length===1?matches[0]:base.lista.find(a=>a.id===token)
      if(!a||ids.size>=500)fail.push(token);else ids.add(a.id)
    }
    current().ids=[...ids];$('symbolsList').value=fail.join(', ');selectList(active)
    notice(fail.length?'Revise os símbolos ou use o ID do CoinGecko.':'Lista atualizada.')
  }
  $('exportList').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(current())],{type:'application/json'}))
    a.download='Atlas-lista.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
  $('importList').onchange=async e=>{
    const f=e.target.files[0];if(!f)return
    try{if(f.size>150000)throw Error();add(JSON.parse(await f.text()))}
    catch{notice('Escolha um JSON de lista exportado pelo Atlas.')}
    e.target.value=''
  }
  target.onclick=e=>{
    if(e.target.id==='rankReveal'){revealed=!revealed;render();return}
    if(e.target.dataset.pair){
      const s=e.target.dataset.pair
      if(e.target.checked&&selected.length===2){e.target.checked=false;notice('Desmarque um dos dois ativos antes de escolher outro.');return}
      selected=e.target.checked?[...selected,s]:selected.filter(x=>x!==s)
      selection();return
    }
    if(e.target.id==='comparePicked'){
      setPair('coinA',selected[0]);setPair('coinB',selected[1])
      document.querySelector('[data-extra=compare]').click();return
    }
    const b=e.target.closest('button');if(!b)return
    const {sort,star,open}=b.dataset
    if(sort){revealed=false;asc=key===sort?!asc:['rank','s','media','mediana'].includes(sort);key=sort;render()}
    if(star){
      revealed=false
      const ids=current().ids
      if(ids.includes(star))ids.splice(ids.indexOf(star),1)
      else if(ids.length<500)ids.push(star)
      const sc=target.querySelector('.scroll'),pos=sc?.scrollTop
      save();render();if(target.querySelector('.scroll'))target.querySelector('.scroll').scrollTop=pos
    }
    if(open){const o=settings();document.querySelector('[data-view=hist]').click();load(open,o);$('navigation').scrollIntoView()}
  }
  $('labConfig').addEventListener('input',e=>{
    if(e.target.id==='rankCut'||e.target.closest('.assetPicker'))return
    revealed=false
    if(['universe','listChoice','listName','symbolsList','importList'].includes(e.target.id))return
    notice('');render()
  })
  $('views').addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return
    tab=b.dataset.extra||''
    revealed=false
    root.classList.toggle('labOpen',!!tab);$('lab').hidden=!tab
    $('guide').hidden=tab!=='guide'
    $('guide').nextElementSibling.hidden=tab==='guide'
    document.querySelector('#labBody [data-help]').dataset.help=tab
    $('rankFilters').hidden=tab!=='rank'
    $('pairFilters').hidden=tab!=='compare'
    $('labTitle').textContent=tab==='compare'?'Comparar ativos':'Ranking histórico'
    for(const el of $('views').children)el.setAttribute('aria-pressed',el===b)
    if(plot){studio?.destroy();studio=null;plot.remove();plot=null}
    if(!tab||tab==='guide')return
    notice('')
    if(!base){
      target.textContent='Abrindo base de fechamentos…'
      try{await(pending??=catalog())}catch{pending=null;target.textContent='Base indisponível. Selecione a aba novamente para tentar.';return}
    }
    render()
  },true)
}
