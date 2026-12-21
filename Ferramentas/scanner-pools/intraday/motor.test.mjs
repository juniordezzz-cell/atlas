import test from 'node:test';
import assert from 'node:assert/strict';
import {H,abrir,atualizar,rodada,resultado} from './motor.mjs';
const m={key:'a',base:'a/b',p:2,usd:4,t:0,apta:true,acel:2,buys:10,sells:1,tvl:1e5,h1:1e5,fee:0.3};
const a=abrir(m,50,24,5,0);
test('V3 usa crescimento de taxas sem somar a aproximação por TVL',()=>{
  const v3={g0:'0',g1:'0',raiz:2,ativa:10000,bloco:1};
  const s=abrir({...m,v3},50,24,5,0);
  const b=atualizar(s,{...m,t:H/4,v3:{...v3,bloco:2,g0:String(2n**118n)}},H/4);
  assert.ok(Math.abs(b.taxas-s.L*2/1024*10000/(10000+s.L))<1e-9);
  assert.equal(b.medido,H/4);
});
test('prazos e capital',()=>{
  for(const h of [0,96,168,169]) assert.throws(()=>abrir(m,50,h,5,0));
  assert.equal(abrir(m,20,168,2,1,true).fim,168*H);
  assert.throws(()=>abrir(m,100,24,5,0));
  assert.throws(()=>abrir({...m,apta:false},30,24,5,0));
});
import {avaliar,classificar} from './ranking.mjs';
const candidatas=Array.from({length:18},(_,i)=>({...m,key:'base:'+i,base:i+'/b',par:i+'/B',m5:2e4,h6:3e5,delta:4}));
test('múltiplas posições distintas, sem obrigar os três a entrar',()=>{
  const r=rodada([],candidatas,0);
  assert.equal(new Set(r.map(s=>s.key)).size,6);
  assert.equal(new Set(r.map(s=>s.agente)).size,3);
  assert.ok(r.every(x=>x.capital===50));
  assert.equal(rodada([],candidatas.slice(0,1),0).length,1);
  const depois=rodada(r,candidatas.map(x=>({...x,t:H/4})),H/4);
  assert.equal(depois.length,12);
  assert.equal(rodada(depois,candidatas,H/4).length,12);
  assert.deepEqual(rodada([],candidatas,H),[]);
});
test('preserva teste inicial e bloqueia o mesmo par invertido em outra DEX',()=>{
  const x=candidatas[0], y={...x,key:'base:outra',par:'B/0',base:'b/0'};
  const antigas=[24,48,72].map(h=>abrir(x,50,h,5,0));
  assert.deepEqual(rodada(antigas,[x,y],0),antigas);
  assert.equal(rodada([],[x,y],0).length,1);
});
test('nota independente, cortes, alertas e períodos sem sinal',()=>{
  const x=candidatas[0],fraca={...x,acel:0,m5:0,buys:0,sells:0};
  assert.ok(avaliar(x).nota>avaliar(fraca).nota);
  assert.deepEqual(rodada([],[fraca,{...x,apta:false}],0),[]);
  assert.equal(classificar([x,{...x,apta:false}]).length,1);
  assert.deepEqual(avaliar({...x,fluxo:-11}).sinais,[]);
  assert.ok(avaliar(x).nota<=100);
  assert.deepEqual(avaliar({...x,acel:0.5}).sinais,[72]);
});
test('sem duplicar receita ou inventar taxas nos buracos',()=>{
  const b=atualizar(a,{...m,t:H/4},H/4);
  assert.ok(Math.abs(b.valor-50)<1e-9 && b.taxas>0);
  assert.ok(Math.abs(b.variacao-100*b.taxas/50)<1e-9);
  assert.equal(atualizar(b,{...m,t:2*H},2*H).variacao,null);
  assert.deepEqual(atualizar(b,{...m,t:H/4},H/4),b);
  assert.equal(atualizar(b,{...m,t:2*H},2*H).taxas,b.taxas);
  assert.equal(atualizar(a,{...m,t:H/4,key:'b'},H/4).t,0);
});
test('fora da faixa, queda em USD e custo',()=>{
  const b=atualizar(a,{...m,t:H/4,p:1,usd:2},H/4);
  assert.ok(b.fora && b.valor<b.hold && b.taxas===0);
  const c=atualizar({...a,custo:1},{...m,t:H/4,usd:2,h1:0},H/4,true);
  assert.ok(Math.abs(resultado(c)+26)<1e-8);
  assert.equal(c.status,'encerrada');
});
test('vence sem prorrogar nem usar preço futuro',()=>{
  assert.equal(atualizar(a,{...m,t:25*H},25*H).status,'sem cotação');
  const b=atualizar(a,{...m,t:24*H},24*H);
  assert.equal(b.status,'encerrada');
  assert.deepEqual(atualizar(b,{...m,t:25*H,p:3},25*H),b);
});
