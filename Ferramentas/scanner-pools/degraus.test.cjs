const test=require('node:test'), assert=require('node:assert/strict');
globalThis.self=globalThis;
require('./degraus-dados.js'); require('./degraus.js');
const G=globalThis.ScannerDegraus, D=globalThis.ScannerDegrausDados;
const pool=(rede,a,b,cats=['altcoin','altcoin'])=>{ globalThis.ScannerServidor={categoriasDaPool:()=>cats}; return {id:1,pool:'A/B',network:rede,tokens:[a,b]}; };
const t=(simbolo,cg,endereco='0xabc')=>({simbolo,cg,endereco});
const usdc=t('USDC','usd-coin'), nvda=t('NVDA','nvidia-xstock'), sol=t('SOL','solana');

test('a pool fica no degrau do lado mais fraco',()=>{
  assert.equal(G.daPool(pool('Base',usdc,nvda)).n,1);
  assert.equal(G.daPool(pool('Base',sol,nvda)).n,2);
  assert.equal(G.daPool(pool('Base',usdc,t('USDT','tether'))).n,0);
});
test('símbolo copiado não ganha degrau',()=>{
  assert.equal(G.daPool(pool('Base',usdc,t('NVDA',null,'0xfalso'))).n,9);
  assert.equal(G.daPool(pool('Base',usdc,t('NVDA','constructor'))).n,9);
});
test('memecoin confirmada vai para o último degrau; pool sem contratos não tem degrau',()=>{
  assert.equal(G.daPool(pool('Base',usdc,t('MOO','moolah'),['stable','meme'])).n,5);
  assert.equal(G.daPool({id:1,pool:'A/B',network:'Base'}),null);
  assert.equal(G.selo({id:1,pool:'A/B',network:'Base'}),'');
});
test('o mesmo ativo vale nas outras redes, e a moeda nativa também',()=>{
  assert.equal(G.daPool(pool('BNB Chain',t('USDT','binance-bridged-usdt-bnb-smart-chain'),t('BNB',null,'0x'+'0'.repeat(40)))).n,2);
  assert.equal(G.daPool(pool('Ethereum',usdc,t('XAUT','tether-gold'))).n,1);
});
test('ativo da pirâmide traz a imagem do catálogo',()=>{
  assert.match(G.daPool(pool('Base',usdc,nvda)).lados[1].img,/^https:\/\/coin-images\.coingecko\.com\//);
});
test('filtro separa por degrau e texto do par é escapado',()=>{
  const p=pool('Base',usdc,nvda); p.pool='<img src=x>';
  assert.equal(G.filtrar([p],'').length,1); assert.equal(G.filtrar([p],'1').length,1); assert.equal(G.filtrar([p],'9').length,0);
  assert.ok(!G.selo(p).includes('<img'));
  assert.ok([...Object.values(D.cg),...Object.values(D.contrato)].every(n=>[0,1,2,3,4,5,9].includes(n)));
});
