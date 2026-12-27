const Mercado = (() => {
  const dia = 86400000
  function regimes(b, motor) {
    const {ini,c}=b.series.BTC
    return motor.regimes(c.map((c,i)=>({c,t:ini+i})))
  }
  function perfil(v,i) {
    if(i<89)return null
    return [v.c[i]/v.c[i-30]-1, v.c[i]/Math.max(...v.c.slice(i-89,i+1))-1]
  }
  function evento(v,i,h,m){
    const base=v.c[i],alvo=base*m*(1-Number.EPSILON)
    let queda=0
    for(let k=1;k<=h;k++){
      queda=Math.min(queda,v.l[i+k]/base-1)
      if(v.c[i+k]>=alvo)return {tempo:k,queda}
    }
    return {tempo:null,queda}
  }
  function analisar(v,btc,o){
    const {fim,h,m,modo,regime,separar,inicio=0}=o
    if(!v || fim<v.ini || fim>=v.ini+v.c.length)return null
    const ref=perfil(v,fim-v.ini),casos=[]
    const passo=separar?h+1:30
    for(let t=fim-h;t>=Math.max(inicio,v.ini);t-=passo){
      const i=t-v.ini
      if(regime && btc.get(t)!==regime)continue
      if(modo==='sim'){
        const p=perfil(v,i)
        if(!ref||!p||!btc.has(fim)||btc.get(fim)!==btc.get(t)||
          Math.abs(ref[0]-p[0])>0.15||Math.abs(ref[1]-p[1])>0.15)continue
      }
      casos.push({t,...evento(v,i,h,m)})
    }
    const dias=casos.filter(x=>x.tempo!==null).map(x=>x.tempo).sort((a,b)=>a-b)
    const n=casos.length,k=dias.length
    const metade=Math.floor(n/2)
    const recentes=casos.slice(0,metade).filter(x=>x.tempo!==null).length
    const consistencia=n>=5?1-Math.abs(recentes/metade-(k-recentes)/(n-metade)):null
    const media=k?dias.reduce((s,x)=>s+x,0)/k:null
    const queda=n?casos.reduce((s,x)=>s+x.queda,0)/n:null
    const qualidade=Math.min(1,n*(separar?1:Math.min(1,30/(h+1)))/10)
    const score=n>=5?35*k/n+25*(k?1-media/h:0)+20*(1+queda)+10*consistencia*k/n+10*qualidade:null
    return {n,k,taxa:n?k/n:null,media,score,consistencia,
      mediana:k?(dias[Math.floor((k-1)/2)]+dias[Math.floor(k/2)])/2:null,
      queda,
      pior:n?Math.min(...casos.map(x=>x.queda)):null,casos}
  }
  function ordenar(rows,key,asc){
    return [...rows].sort((a,b)=>{
      const x=a[key],y=b[key]
      if(x==null||y==null)return Number(x==null)-Number(y==null)||a.rank-b.rank
      return (asc?1:-1)*(typeof x==='string'?x.localeCompare(y):x-y)||a.rank-b.rank
    })
  }
  function revelar(v,o){
    const i=o.fim-v.ini
    if(i<0||i>=v.c.length-1)return null
    const h=Math.min(o.h,v.c.length-1-i)
    const r=evento(v,i,h,o.m)
    return {...r,dias:h,completo:h===o.h,retorno:v.c[i+h]/v.c[i]-1}
  }
  function recuperacao(v,casos,h){
    let total=0,n=0,quedas=0
    for(const caso of casos){
      const inicio=caso.t-v.ini
      const limite=inicio+(caso.tempo??h)
      let fundo=inicio
      for(let j=inicio+1;j<=limite;j++)
        if(v.l[j]<(fundo===inicio?v.c[inicio]:v.l[fundo]))fundo=j
      if(fundo===inicio)continue
      quedas++
      for(let j=fundo;j<=limite;j++){
        if(v.c[j]>=v.c[inicio]){total+=j-fundo;n++;break}
      }
    }
    return {n,quedas,media:n?total/n:null}
  }
  return {dia,regimes,analisar,ordenar,evento,revelar,recuperacao}
})()
if(typeof module!=='undefined')module.exports=Mercado
