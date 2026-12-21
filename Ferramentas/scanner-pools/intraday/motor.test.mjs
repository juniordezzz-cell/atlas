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
test('coorte única, sem entrada vencida',()=>{
  const r=rodada([],[m],0);
  assert.deepEqual(r.map(x=>x.horas),[72,48,24]);
  assert.ok(r.every(x=>x.capital===50));
  assert.equal(rodada(r,[m],0).length,3);
  assert.deepEqual(rodada([],[m],H),[]);
});
test('sem duplicar receita ou inventar taxas nos buracos',()=>{
  const b=atualizar(a,{...m,t:H/4},H/4);
  assert.ok(Math.abs(b.valor-50)<1e-9 && b.taxas>0);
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
