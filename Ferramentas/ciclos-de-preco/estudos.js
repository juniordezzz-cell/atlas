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
      <td>${a.rank}</td><td class="asset"><button data-star="${esc(a.id)}" class="fav" aria-label="Favoritar ${esc(a.s)}" aria-pressed="${current().ids.includes(a.id)}">${current().ids.includes(a.id)?'★':'☆'}</button>
      ${a.par&&base.series[a.par]?`<button class="link" data-open="${a.s}">${a.s} ↗</button>`:esc(a.s)}
      <small>${esc(a.nome)}${a.status?' · '+a.status:''}</small></td>
      <td>${a.n?`<b>${a.k}/${a.n}</b>${a.n>=5?' · '+rate(a.taxa):''}`:'—'}</td>
      <td>${days(a.media)}</td><td>${days(a.mediana)}</td><td>${rate(a.queda)}</td><td>${rate(a.pior)}</td><td>${a.n??'—'}</td></tr>`).join('')
    target.innerHTML=tiles([['Universo',pool.length],['Com janelas',valid.length],['Com 5 ou mais',valid.filter(a=>a.n>=5).length],['Objetivo',fmt(o.m)+'× · '+o.h+' d']])+
      `<div class="spread"><small>★ ${esc(current().nome)} · ${current().ids.length} ativos</small><small>Selecione o ativo para estudar sua faixa de ±10% no Histórico.</small></div>`+
      (body?`<div class="scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`:'<p>Sem resultados. Verifique os filtros, inclua ativos sem histórico ou adicione símbolos em Minhas listas.</p>')+
      '<small>Tempo apenas entre acertos. Queda até o alvo ou fim. Menos de cinco janelas mostram só a contagem. As entradas do ranking seguem calendário, não visitas à faixa.</small>'
  }
  function render(){
    if(!tab||!base)return
    const o=settings()
    $('customBox').hidden=$('multiple').value!=='custom'
    $('labDate').textContent='Fechamento UTC · '+br(o.fim)
    $('labSource').textContent='Top 500 por capitalização · CoinGecko '+base.coleta.slice(0,10)+' · Binance spot USDT · '+Object.keys(base.series).length+' séries. Frequências históricas não garantem resultados futuros.'
    $('samplingNote').textContent=(o.separar?'Janelas separadas, sem dias em comum.':'A cada 30 dias. Os períodos podem se sobrepor.')+(o.modo==='sim'?' Mesmo regime BTC e proximidade no retorno e na distância do topo.':'')
    if(!(o.m>=1.01&&o.m<=100)){target.textContent='Escolha um multiplicador entre 1,01 e 100.';return}
    screen()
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
    for(const el of $('views').children)el.setAttribute('aria-pressed',el===b)
    if(!tab)return
    notice('')
    if(!base){
      target.textContent='Abrindo base de fechamentos…'
      try{await(pending??=catalog())}catch{pending=null;target.textContent='Base indisponível. Selecione a aba novamente para tentar.';return}
    }
    render()
  },true)
}
