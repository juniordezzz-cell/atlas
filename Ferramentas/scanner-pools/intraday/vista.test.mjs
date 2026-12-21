import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {paraAbrir,linkDaPool,placar} from './vista.mjs';
globalThis.window=globalThis;
createRequire(import.meta.url)('../servidor.js');
const S=globalThis.ScannerServidor;
test('Para abrir exige sinal, sem alerta e sem pendência',()=>{
  const m=(key,sinais=[24],alertas=[])=>({key,sinais,alertas});
  const ativos=new Map([['a',{}],['b',{pendente:true}],['c',{}],['d',{}]]);
  const r=paraAbrir([m('a'),m('b'),m('c',[]),m('d',[24],[['x',10]]),m('fora')],ativos);
  assert.deepEqual(r.map(x=>x.key),['a']);
});
test('link direto pela chave, com o tipo da Raydium',()=>{
  const L=(k,d,t)=>linkDaPool(S,k,d,t)?.url;
  assert.equal(L('bsc:0xab','PancakeSwap'),'https://pancakeswap.finance/liquidity/pool/bsc/0xab');
  assert.equal(L('base:0xab','Uniswap'),'https://app.uniswap.org/explore/pools/base/0xab');
  assert.equal(L('solana:9n3d','Orca'),'https://www.orca.so/pools/9n3d');
  assert.equal(L('solana:9n3d','Raydium','Concentrated'),'https://raydium.io/clmm/create-position/?pool_id=9n3d');
  assert.equal(L('solana:9n3d','Raydium','Standard'),'https://raydium.io/liquidity/increase/?mode=add&pool_id=9n3d');
  assert.equal(L('solana:9n3d','Raydium'),'https://raydium.io/liquidity-pools/?token=9n3d');
  assert.equal(L('lua:0xab','Uniswap'),undefined);
  assert.equal(L('base:0xab',undefined),undefined);
});
test('placar soma abertas e encerradas e separa sem cotação e teste inicial',()=>{
  const s=(agente,status,valor)=>({agente,status,valor,taxas:1,capital:50,custo:0,hold:49});
  const [impulso,giro]=placar([s('Impulso','aberta',48),s('Impulso','encerrada',51),
    s('Impulso','sem cotação',10),s(undefined,'aberta',10)]);
  assert.deepEqual([impulso.abertas,impulso.encerradas,impulso.positivas,impulso.semCotacao],[1,1,1,1]);
  assert.deepEqual([impulso.resultado,impulso.taxas,impulso.guardar,impulso.capital],[1,2,-2,100]);
  assert.equal(giro.resultado,0);
});
