const test=require('node:test'),assert=require('node:assert/strict')
const {catalogar}=require('./atualizar.cjs')
test('catálogo não associa siglas homônimas e rejeita páginas repetidas',()=>{
  const itens=Array.from({length:500},(_,i)=>({market_cap:500-i,market_cap_rank:i+1,name:'Token',symbol:'uni',id:'item-'+i}))
  itens[0].id='uniswap'
  const a=catalogar(itens)
  assert.equal(a[0].par,'UNI')
  assert.equal(a[1].par,null)
  assert.throws(()=>catalogar(itens.slice(1)))
  assert.throws(()=>catalogar([...itens.slice(0,499),itens[0]]))
  itens[1].market_cap_rank=1
  assert.equal(catalogar(itens)[1].rank,2)
  itens[1].market_cap=null
  assert.throws(()=>catalogar(itens))
})
test('base publicada tem 500 posições e fechamentos diários válidos até o corte',()=>{
  const b=require('./mercado.json')
  assert.deepEqual(b.lista.map(x=>x.rank),Array.from({length:500},(_,i)=>i+1))
  assert.equal(new Set(b.lista.map(x=>x.id)).size,500)
  for(const s of ['BTC','ETH','UNI','PENDLE','AAVE','SOL'])assert.ok(b.series[s])
  for(const [s,v] of Object.entries(b.series)){
    assert.equal(b.lista.filter(a=>a.par===s).length,1)
    assert.equal(v.ini+v.c.length-1,b.fim)
    assert.equal(v.l.length,v.c.length)
    assert.ok(v.c.every((x,i)=>Number.isFinite(x)&&x>=v.l[i]&&v.l[i]>0))
  }
})
