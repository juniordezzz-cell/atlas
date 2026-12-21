import test from 'node:test';
import assert from 'node:assert/strict';
import {H,abrir,atualizar,rodada,resultado} from './motor.mjs';
import {forcaToken,lados,firme,restoNaQueda} from './forca.mjs';
import {separar,comparar,placar} from './vista.mjs';
const m={key:'base:a',par:'A/B',base:'0xA/0xB',p:2,usd:2,t:0,apta:true,buys:10,sells:9,acel:2,tvl:1e5,m5:2e4,h1:1e5,h6:3e5,fee:.3,delta:4};
const s=(forca,regra='protecao')=>({...abrir(m,50,24,5,0),forca,...(regra?{regra}:{})});
const passo=(x,p,t=H/4)=>atualizar(x,{...m,p,usd:p,t},t);
test('vira 100% o lado firme: encerra na hora, nos dois sentidos',()=>{
  const alta=passo(s([1,3]),2.2); // token subiu, posição toda em dólar
  assert.deepEqual([alta.status,alta.motivo,alta.saida],['encerrada','firme',H/4]);
  assert.ok(resultado(alta)>0);
  const inv=atualizar(s([2,1]),{...m,p:1.8,usd:2,t:H/4},H/4); // base SOL, token cotado subiu
  assert.equal(inv.motivo,'firme');
});
test('token fraco caindo: encerra na perda máxima e não acompanha a queda',()=>{
  assert.equal(passo(s([1,3]),1.96).status,'aberta');
  const r=passo(s([1,3]),1.88);
  assert.equal(r.motivo,'perda');
  assert.equal(atualizar(r,{...m,p:.5,usd:.5,t:H/2},H/2).valor,r.valor);
});
test('dois lados firmes em queda esperam o prazo; sem regra nada muda',()=>{
  assert.equal(passo(s([2,3]),1.5).status,'aberta');
  assert.equal(passo(s([1,3],null),1.5).status,'aberta');
  assert.equal(passo(s([1,3],null),2.5).status,'aberta');
});
test('gêmea não ocupa vaga, não entra no placar e entra na comparação',()=>{
  const muitas=Array.from({length:30},(_,i)=>({...m,key:'base:'+i,base:i+'/b',par:i+'/B',forca:[1,3]}));
  let a=rodada([],muitas,0);
  const sem=rodada([],muitas.map(({forca,...x})=>x),0);
  assert.deepEqual(a.filter(x=>!x.regra).map(x=>x.key),sem.map(x=>x.key));
  assert.equal(a.length,2*sem.length);
  a=rodada(a,muitas.map(x=>({...x,p:1.6,usd:1.6,t:H/4})),H/4);
  const velhas=a.filter(x=>x.inicio===0), d=comparar(velhas);
  assert.equal(d.pares,sem.length); assert.equal(d.perda,sem.length);
  assert.equal(placar(velhas).reduce((v,p)=>v+p.abertas,0),sem.length);
});
test('força pelo id conferido, nunca pelo símbolo',()=>{
  assert.equal(forcaToken('altcoin','wbnb'),2);
  assert.equal(forcaToken('altcoin','bnb-falso'),1);
  assert.equal(forcaToken('meme','chainlink'),0);
  const p={tokens:[{simbolo:'USDC',endereco:'0xb',cg:'usd-coin'},{simbolo:'A',endereco:'0xa',cg:'x'}]};
  const S={categoriasDaPool:()=>['stable','altcoin']};
  assert.deepEqual(lados(S,p,m).map(l=>l.forca),[1,3]);
  assert.deepEqual(lados(S,{tokens:[]},m).map(l=>l.forca),[1,1]);
  assert.equal(firme([2,3]),true); assert.equal(firme([1,3]),false);
  assert.deepEqual(separar([1,3],x=>[x,3]),{firmes:[3],especulativas:[1]});
});
test('perda possível é igual com o token de qualquer lado',()=>{
  const a=restoNaQueda(20,10,[1,3],.5), b=restoNaQueda(20,10,[3,1],.5);
  assert.ok(a>10 && a<10.6 && b>9.4 && b<10.6);
  assert.ok(restoNaQueda(20,10,[1,3],.3)>a);
  assert.ok(Math.abs(restoNaQueda(20,5,[1,3],0)-20)<1e-9);
});
