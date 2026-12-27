function EstudosAtlas({$,fmt,pct,load}){
  const M=Mercado, root=document.querySelector('.cp'), target=$('labContent')
  const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
  const date=t=>new Date(t*M.dia).toISOString().slice(0,10)
  const br=t=>date(t).split('-').reverse().join('/')
  const option=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
  const rate=x=>x==null?'—':pct(x)
  const days=x=>x==null?'—':fmt(+x.toFixed(1))+' d'
  const tiles=items=>'<div class="tiles">'+items.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')+'</div>'
  const notice=t=>$('labMessage').textContent=t
  let base,btc,tab='',pending,key='taxa',asc=false,rows=[]
  let plot,selected=[]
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
  function menus(value='100'){
    $('listChoice').innerHTML=lists.map((l,i)=>option(i,l.nome)).join('')
    $('listChoice').value=active
    $('universe').innerHTML=[25,50,100,250,500].map(n=>option(n,'Top '+n)).join('')+lists.map((l,i)=>option('l'+i,'★ '+l.nome)).join('')
    $('universe').value=value
  }
  menus()
  $('term').innerHTML=[30,90,180,365,730,1095,1825].map(n=>option(n,n+' dias')).join('')
  $('term').value='365'
  for(const op of $('multiple').options)if(op.value!=='custom'){op.value=op.text;op.text+='×'}
  function settings(){
    return {fim:base.fim,m:$('multiple').value==='custom'?+$('customM').value:+$('multiple').value,h:+$('term').value,
      modo:$('sampling').value,regime:$('trend').value,separar:$('distinctLab').checked}
  }
  async function catalog(){
    const b=await AtlasDados.pedir('atlas','mercado.json?v=1',{timeout:20000})
    if(b?.versao!==1||b.lista.length!==500||!b.series.BTC)throw Error('Catálogo inválido')
    base=b;btc=M.regimes(base,Ciclos)
    const options=b.lista.filter(a=>a.par&&b.series[a.par]).sort((a,b)=>a.s.localeCompare(b.s)).map(a=>option(a.s,a.s+' · '+a.nome)).join('')
    for(const id of ['coinA','coinB'])$(id).innerHTML=options
    $('coinA').value='PENDLE';$('coinB').value='UNI'
  }
  function screen(){
    const o=settings(),u=$('universe').value,q=$('query').value.trim().toLowerCase()
    const pool=base.lista.filter(a=>u.startsWith('l')?current().ids.includes(a.id):a.rank<=+u)
    const found=pool.filter(a=>[a.nome,a.s,a.id].some(x=>x.toLowerCase().includes(q)))
    rows=found.map(a=>{
      const v=base.series[a.par]
      const result=M.analisar(v,btc,o)
      const status=!a.par?'Sem par validado':!result?'Sem série no corte':!result.n?'Sem janelas elegíveis':result.n<5?'Amostra pequena':''
      return {...a,...result,status}
    })
    const valid=rows.filter(a=>a.n)
    const shown=M.ordenar(rows.filter(a=>a.n||$('showMissing').checked||q||u.startsWith('l')),key,asc)
    const cols={rank:'Top',s:'Ativo',taxa:'Frequência',media:'Média',mediana:'Mediana',queda:'Queda média',pior:'Pior queda',n:'Janelas'}
    const head=Object.entries(cols).map(([id,t])=>`<th><button data-sort="${id}" aria-pressed="${key===id}">${t} ${key===id?(asc?'↑':'↓'):'↕'}</button></th>`).join('')
    const body=shown.map(a=>`<tr>
      <td>${a.par&&base.series[a.par]?`<input type="checkbox" aria-label="Comparar ${a.s}" data-pair="${a.s}" ${selected.includes(a.s)?'checked':''}>`:''} ${a.rank}</td><td class="asset"><button data-star="${esc(a.id)}" class="fav" aria-label="Favoritar ${esc(a.s)}" aria-pressed="${current().ids.includes(a.id)}">${current().ids.includes(a.id)?'★':'☆'}</button>
      ${a.par&&base.series[a.par]?`<button class="link" data-open="${a.s}">${a.s} ↗</button>`:esc(a.s)}
      <small>${esc(a.nome)}${a.status?' · '+a.status:''}</small></td>
      <td>${a.n?`<b>${a.k}/${a.n}</b>${a.n>=5?' · '+rate(a.taxa):''}`:'—'}</td>
      <td>${days(a.media)}</td><td>${days(a.mediana)}</td><td>${rate(a.queda)}</td><td>${rate(a.pior)}</td><td>${a.n??'—'}</td></tr>`).join('')
    target.innerHTML=tiles([['Universo',pool.length],['Com janelas',valid.length],['Com 5 ou mais',valid.filter(a=>a.n>=5).length],['Objetivo',fmt(o.m)+'× · '+o.h+' d']])+
      `<div class="spread"><small>★ ${esc(current().nome)} · ${current().ids.length} ativos</small><small>Selecione o ativo para estudar sua faixa de ±10% no Histórico.</small></div>`+
      (body?`<div class="scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`:'<p>Sem resultados. Verifique os filtros, inclua ativos sem histórico ou adicione símbolos em Minhas listas.</p>')+
      '<small>Tempo apenas entre acertos. Queda até o alvo ou fim. Menos de cinco janelas mostram só a contagem. As entradas do ranking seguem calendário, não visitas à faixa.</small>'
  }
  function selection(){
    $('comparePicked').textContent='Comparar · '+(selected.join(' × ')||'marque dois ativos')
    $('comparePicked').disabled=selected.length!==2
  }
  function compare(o){
    if(plot){plot.remove();plot=null}
    const symbols=[$('coinA').value,$('coinB').value],series=symbols.map(s=>base.series[s])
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
      ['Queda média até meta ou prazo',r=>rate(r.queda)],['Pior queda',r=>rate(r.pior)]]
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
    plot=L.createChart($('pairPlot'),{autoSize:true,layout:{background:{color:'transparent'},textColor:'#a3b2c9'},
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
    legend();plot.subscribeCrosshairMove(legend)
    $('pairFit').onclick=()=>plot.timeScale().fitContent()
    $('pairFit').click()
    $('pairFull').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('pairStage').requestFullscreen()}catch{notice('Tela cheia indisponível neste navegador.')}}
  }
  function render(){
    if(!tab||!base)return
    const o=settings()
    $('customBox').hidden=$('multiple').value!=='custom'
    $('labDate').textContent='Fechamento UTC · '+br(o.fim)
    $('labSource').textContent='Top 500 por capitalização · CoinGecko '+base.coleta.slice(0,10)+' · Binance spot USDT · '+Object.keys(base.series).length+' séries. Frequências históricas não garantem resultados futuros.'
    $('samplingNote').textContent=(o.separar?'Janelas separadas, sem dias em comum.':'A cada 30 dias. Os períodos podem se sobrepor.')+(o.modo==='sim'?' Mesmo regime BTC e proximidade no retorno e na distância do topo.':'')
    if(!(o.m>=1.01&&o.m<=100)){target.textContent='Escolha um multiplicador entre 1,01 e 100.';return}
    if(tab==='compare')compare(o)
    else {
      screen()
      target.insertAdjacentHTML('afterbegin','<button id="comparePicked"></button>')
      selection()
    }
  }
  function selectList(i){
    active=i;menus('l'+i);$('query').value='';save();render()
  }
  function add(l){
    if(!validList(l)||lists.some(a=>a.nome.toLowerCase()===l.nome.toLowerCase()))return notice('Use um nome único de até 32 caracteres e até 500 IDs.')
    lists.push({nome:l.nome,ids:[...new Set(l.ids)]});selectList(lists.length-1)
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
    if(e.target.dataset.pair){
      const s=e.target.dataset.pair
      if(e.target.checked&&selected.length===2){e.target.checked=false;notice('Desmarque um dos dois ativos antes de escolher outro.');return}
      selected=e.target.checked?[...selected,s]:selected.filter(x=>x!==s)
      selection();return
    }
    if(e.target.id==='comparePicked'){
      $('coinA').value=selected[0];$('coinB').value=selected[1]
      document.querySelector('[data-extra=compare]').click();return
    }
    const b=e.target.closest('button');if(!b)return
    const {sort,star,open}=b.dataset
    if(sort){asc=key===sort?!asc:['rank','s','media','mediana'].includes(sort);key=sort;render()}
    if(star){
      const ids=current().ids
      if(ids.includes(star))ids.splice(ids.indexOf(star),1)
      else if(ids.length<500)ids.push(star)
      const sc=target.querySelector('.scroll'),pos=sc?.scrollTop
      save();render();if(target.querySelector('.scroll'))target.querySelector('.scroll').scrollTop=pos
    }
    if(open){const o=settings();document.querySelector('[data-view=hist]').click();load(open,o);$('navigation').scrollIntoView()}
  }
  $('labConfig').addEventListener('input',e=>{
    if(['universe','listChoice','listName','symbolsList','importList'].includes(e.target.id))return
    notice('');render()
  })
  $('views').addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return
    tab=b.dataset.extra||''
    root.classList.toggle('labOpen',!!tab);$('lab').hidden=!tab
    $('rankFilters').hidden=tab!=='rank'
    $('pairFilters').hidden=tab!=='compare'
    $('labTitle').textContent=tab==='compare'?'Comparar ativos':'Ranking histórico'
    for(const el of $('views').children)el.setAttribute('aria-pressed',el===b)
    if(plot){plot.remove();plot=null}
    if(!tab)return
    notice('')
    if(!base){
      target.textContent='Abrindo base de fechamentos…'
      try{await(pending??=catalog())}catch{pending=null;target.textContent='Base indisponível. Selecione a aba novamente para tentar.';return}
    }
    render()
  },true)
}
