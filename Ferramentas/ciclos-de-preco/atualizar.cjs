// Coletor offline do Atlas. Não usa credenciais ou dados de usuários.
const fs = require('node:fs'), C = require('./motor.js'), pares = require('./pares.json')
const dia = C.dia, fim = Math.floor(Date.now()/dia)-1
const pausa = ms=>new Promise(r=>setTimeout(r,ms))
const bloqueadas = new Set()
async function obter(url){
  const host = new URL(url).hostname
  if(bloqueadas.has(host)) throw Error('Fonte em pausa')
  const r = await fetch(url,{signal:AbortSignal.timeout(20000)})
  if(r.status===429 || r.status===418) bloqueadas.add(host)
  if(!r.ok) throw Error(host+' HTTP '+r.status)
  return r.json()
}
async function binance(path){
  for(const host of ['data-api.binance.vision','api.binance.com']){
    try { return await obter('https://'+host+'/api/v3/'+path) }
    catch(e){ if(host==='api.binance.com') throw e }
  }
}
function catalogar(itens){
  if(itens.length!==500 || new Set(itens.map(a=>a.id)).size!==500) throw Error('Catálogo incompleto')
  // As posições informadas podem estar defasadas em relação à capitalização.
  // Ordenar a mesma coleta em USD e manter a posição da fonte para auditoria.
  return [...itens].sort((a,b)=>b.market_cap-a.market_cap||a.id.localeCompare(b.id)).map((a,i)=>{
    if(!Number.isFinite(a.market_cap)||a.market_cap<=0||!a.name||!a.symbol||!a.id)throw Error('Dados de mercado inválidos')
    const s=a.symbol.toUpperCase()
    return {id:a.id,nome:a.name,s,rank:i+1,rankFonte:a.market_cap_rank,cap:a.market_cap,par:Object.hasOwn(pares,a.id)&&pares[a.id]===s?s:null}
  })
}
async function historico(s,antigo){
  const c=antigo?.c.slice()||[], l=antigo?.l.slice()||[]
  let ini=antigo?.ini, de=c.length?ini+c.length:0
  while(de<=fim){
    await pausa(120)
    const lote=await binance('klines?symbol='+s+'USDT&interval=1d&startTime='+de*dia+'&limit=1000')
    if(!Array.isArray(lote)) throw Error('Resposta inválida')
    for(const v of lote){
      const t=v[0]/dia
      if(t>fim) break
      if(!Number.isInteger(t)||+v[3]<=0||!(+v[3]<=+v[4]&&+v[4]<=+v[2])||!Number.isFinite(+v[4]))throw Error('Candle inválido')
      if(ini===undefined)ini=t
      if(t!==ini+c.length)throw Error('Lacuna na série')
      c.push(+v[4]);l.push(+v[3])
    }
    if(lote.length<1000)break
    de=ini+c.length
  }
  if(!c.length||ini+c.length-1!==fim)throw Error('Sem fechamento recente')
  return {ini,c,l}
}
async function gerar(){
  const antigo=fs.existsSync('mercado.json')?JSON.parse(fs.readFileSync('mercado.json')):null
  let lista,coleta
  for(let tentativa=0;tentativa<2;tentativa++)try{
    if(tentativa)await pausa(30000)
    const itens=[]
    for(const p of [1,2]){
      if(p===2)await pausa(7000)
      itens.push(...await obter('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page='+p+'&sparkline=false'))
    }
    lista=catalogar(itens);coleta=new Date().toISOString()
    console.log('Catálogo renovado',coleta)
    break
  }catch(e){
    console.warn(e.message)
    if(!tentativa&&!bloqueadas.has('api.coingecko.com'))continue
    if(!antigo)throw e
    console.warn('::warning::Mantido o catálogo de '+antigo.coleta)
    lista=antigo.lista.map(a=>({...a,par:Object.hasOwn(pares,a.id)&&pares[a.id]===a.s?a.s:null}));coleta=antigo.coleta
    break
  }
  const ativos=lista.filter(a=>a.par)
  const series={},fila=ativos.slice()
  async function worker(){
    while(fila.length){
      const {s}=fila.shift()
      try{series[s]=await historico(s,antigo?.series[s])}
      catch(e){console.warn(s,e.message)}
    }
  }
  await Promise.all([worker(),worker(),worker()])
  const n=Object.keys(series).length
  if(n<ativos.length*.8||!series.BTC||!series.AAVE||!series.UNI||!series.PENDLE)throw Error('Cobertura insuficiente, preservar última base')
  const base={versao:1,coleta,fim,lista,series:Object.fromEntries(Object.entries(series).sort())}
  const M=require('./mercado.js'),btc=M.regimes(base,C)
  base.padrao=Object.fromEntries(Object.entries(series).map(([s,v])=>{
    const {casos,...resumo}=M.analisar(v,btc,{fim,h:365,m:2})
    return [s,resumo]
  }))
  fs.writeFileSync('mercado.json',JSON.stringify(base))
  console.log('Fechamento UTC',fim,'Pares',n,'de',ativos.length)
}
module.exports={catalogar}
if(require.main===module) gerar().catch(e=>{console.error(e);process.exitCode=1})
