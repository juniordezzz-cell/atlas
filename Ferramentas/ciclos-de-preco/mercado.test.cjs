const test=require('node:test'),assert=require('node:assert/strict')
const M=require('./mercado.js')
const serie=c=>({ini:0,c,l:c.map(x=>x*.9)})
const o={fim:6,h:2,m:2,separar:true}
test('só janelas completas, primeiro fechamento, mínima antes da meta e censura',()=>{
  const v=serie([2,10,8,20,10,11,12,100])
  const r=M.analisar(v,new Map(),o)
  assert.deepEqual([r.n,r.k,r.media,r.mediana,r.taxa],[2,1,2,2,0.5])
  assert.ok(Math.abs(r.pior+.28)<1e-9)
  assert.deepEqual(r,M.analisar(serie(v.c.slice(0,7)),new Map(),o))
  assert.equal(M.analisar(v,new Map(),{...o,inicio:2}).media,null)
})
test('regime considera só o dia da entrada e semelhantes precisam de histórico',()=>{
  const v=serie([2,10,8,20,10,11,12]),btc=new Map([[1,'Alta']])
  assert.equal(M.analisar(v,btc,{...o,regime:'Alta'}).taxa,1)
  assert.equal(M.analisar(v,btc,{...o,modo:'sim'}).n,0)
  assert.equal(M.analisar(v,btc,{...o,fim:7}),null)
})
test('score exige cinco casos, penaliza falhas e respeita o corte',()=>{
  const opt={...o,fim:17}
  const v=serie(Array.from({length:6},()=>[10,20,21]).flat())
  const r=M.analisar(v,new Map(),opt)
  assert.equal(r.consistencia,1)
  assert.ok(r.score>70&&r.score<=100)
  assert.equal(M.analisar(v,new Map(),o).score,null)
  assert.ok(r.score>M.analisar(v,new Map(),{...opt,m:3}).score)
})
test('volta desde a pior mínima só inclui recuperações observadas',()=>{
  const v=serie([100,60,110,100,80,90])
  assert.deepEqual(M.recuperacao(v,[{t:0},{t:3}],2),{n:1,quedas:2,media:1})
})
test('revelação distingue atraso, acerto parcial e ausência de acompanhamento',()=>{
  const v=serie([50,100,80,200,90])
  assert.equal(M.revelar(v,{...o,fim:4}),null)
  assert.equal(M.revelar(v,{...o,fim:1}).tempo,2)
  const r=M.revelar(v,{...o,fim:2,h:4})
  assert.equal(r.completo,false)
  assert.equal(r.tempo,1)
  assert.equal(r.dias,2)
})
test('médias ausentes ficam por último nos dois sentidos',()=>{
  for(const asc of [true,false])assert.equal(M.ordenar([{x:null},{x:1}],'x',asc)[0].x,1)
})
