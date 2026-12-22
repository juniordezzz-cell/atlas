import test from 'node:test';
import assert from 'node:assert/strict';
import {conferir,piso,descobrir} from './descoberta.mjs';
import {visiveis,alertas,consultar} from './giro.mjs';

const t=Date.now(),dia=86400000;
const addr='DscQujJtYFBzJ15WitCrQPcJ3ezSqY7GiqHgWtt5Yt9';
const a='ondohH8Vssxiqcy5u6Efi4AYN17KZrzQtv2a91dnrgW',b='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const p={addr,dex:'Raydium',mints:[a,b].sort().join('/'),fee:1,tvlDex:45000};
const d={chainId:'solana',dexId:'raydium',pairAddress:addr,baseToken:{address:a,symbol:'ONDO'},
  quoteToken:{address:b,symbol:'USDC'},pairCreatedAt:t-7*dia,liquidity:{usd:45000},
  volume:{m5:0,h1:1000,h6:9000,h24:120000}};
const m=conferir(p,d,t),g={t,lista:[m]};
test('limites exclusivos da descoberta',()=>{
  assert(piso(10000,50000));assert(piso(99999,199998));
  for(const args of [[9999,90000],[100000,300000],[10000,49999],[35000,69999],[NaN,90000]])assert(!piso(...args));
});
test('contratos, rede, DEX e idade são obrigatórios',()=>{
  assert.equal(m.par,'ONDO/USDC');
  for(const x of [{pairCreatedAt:null},{pairCreatedAt:t-dia},{baseToken:{address:b,symbol:'ONDO'}},{dexId:'orca'},{chainId:'base'},{pairAddress:addr.toLowerCase()}])
    assert.equal(conferir(p,{...d,...x},t),undefined);
});
test('falha total preserva amostra mas suspende alertas',async()=>{
  const r=await descobrir(g,new Set(),async()=>{throw Error('offline');});
  assert.equal(r.lista.length,1);assert.deepEqual(alertas(r),[]);
  assert.deepEqual(visiveis(g,t+36*60000),[]);
});
test('Hold dá prioridade, ID diário ignora variação, desativação e bloqueios são respeitados',()=>{
  const store={};globalThis.localStorage={getItem:k=>JSON.stringify(store[k])};
  assert.equal(alertas(g,t).length,0);
  store['atlas.hold.state.v2']={ativos:[{id:1,ticker:'ONDO'}],carteira:[{ativo_id:1,quantidade:2}]};
  const x=alertas(g,t)[0];
  assert(x.href.endsWith(addr));
  assert.equal(x.idGiro,alertas({t,lista:[{...m,tvl:44000}]},t)[0].idGiro);
  store['atlas.intraday.alertas.local']={ativo:false};assert.deepEqual(alertas(g),[]);
  store.estudo_pools_liquidez_decisoes_v1={['Solana:'+addr]:'rejeitada'};assert.deepEqual(visiveis(g),[]);
  store.estudo_pools_liquidez_decisoes_v1={};store.estudo_pools_liquidez_tokens={bloqueadosEnd:[{rede:'Solana',endereco:a}]};
  assert.deepEqual(visiveis(g),[]);delete globalThis.localStorage;
});
test('Oráculo pesquisa antes do limite, separa alertas e respeita rede e exclusões',()=>{
  const c={pools:[{pool:'WETH/ONDO',network:'Ethereum',platform:'Uniswap',tvl:700000,vol24h:900000},{pool:'USDC/ONDO',network:'Base',oculta:true}],trilho:p=>p.oculta?'oculta':'solida'};
  assert.match(consultar('pools de ondo',g,c),/2 resultado/);
  assert.match(consultar('Quais pools de ONDO na Solana?',g,c),/1 resultado.*[\s\S]*lastro não verificado/);
  assert.match(consultar('pools de XYZ na Solana',g,c),/0 resultado/);
  assert.match(consultar('alto giro',g,c),/1 resultado/);
  assert.match(consultar('toda a base',g,c),/2 resultado/);
});
test('volume omitido só vale zero com confirmação de nenhuma negociação',()=>{
  const sem={...d,volume:{h24:120000,h6:9000,h1:1000}};
  assert.equal(conferir(p,sem,t),undefined);
  assert.equal(conferir(p,{...sem,txns:{m5:{buys:1,sells:0}}},t),undefined);
  const x=conferir({...p,volumeDex:60000},{...sem,txns:{m5:{buys:0,sells:0}}},t);
  assert.equal(x.m5,0);
  assert(x.riscos.includes('Sem atividade recente'));
  assert(x.riscos.some(s=>s.includes('divergente')));
});
test('acompanhar pelo endereço não prioriza uma cópia com o mesmo símbolo',()=>{
  const outra={...m,addr:a,nota:90};
  globalThis.localStorage={getItem:k=>k==='atlas.intraday.alertas.local'?JSON.stringify({enderecos:[addr]}):null};
  const r=alertas({t,lista:[outra,m]});
  assert.equal(r.length,1);assert(r[0].href.endsWith(addr));
  delete globalThis.localStorage;
});
