// Só leituras eth_call. Um bloco comum por rede, sem carteira.
const fontes = {
  base:['https://mainnet.base.org','https://base-rpc.publicnode.com'],
  arbitrum:['https://arb1.arbitrum.io/rpc','https://arbitrum-one-rpc.publicnode.com'],
  ethereum:['https://ethereum-rpc.publicnode.com','https://eth.drpc.org'],
  bsc:['https://bsc-rpc.publicnode.com','https://bsc-dataseed.binance.org']
};
async function rpc(url, chamadas){
  const req=chamadas.map(([method,params],id)=>({method,params,id,jsonrpc:'2.0'}));
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(req),signal:AbortSignal.timeout(6000)});
  if(!res.ok) throw Error('RPC indisponível');
  const mapa=new Map((await res.json()).map(x=>[x.id,x.result]));
  return req.map(x=>mapa.get(x.id));
}
const num=x=>Number(BigInt(x));
export async function enriquecer(mercado){
  await Promise.all(Object.entries(fontes).map(async ([rede,urls])=>{
    const pools=mercado.filter(m=>m.rede===rede && ['Uniswap','PancakeSwap'].includes(m.dex)
      && /^0x[0-9a-f]{40}$/i.test(m.addr)).slice(0,40);
    if(!pools.length) return;
    for(const url of urls) try{
      const [bloco]=await rpc(url,[['eth_blockNumber',[]]]);
      if(!bloco) continue;
      const call=(to,data)=>['eth_call',[{to,data},bloco]];
      for(let i=0;i<pools.length;i+=8){
        const grupo=pools.slice(i,i+8);
        // slot0, liquidity, feeGrowthGlobal0X128, feeGrowthGlobal1X128, token0, token1
        const dados=await rpc(url,grupo.flatMap(m=>['0x3850c7bd','0x1a686502','0xf3058399',
          '0x46141319','0x0dfe1681','0xd21220a7'].map(d=>call(m.addr,d))));
        const tokens=[...new Set(grupo.flatMap(m=>m.base.toLowerCase().split('/')))];
        const dec=await rpc(url,tokens.map(t=>call(t,'0x313ce567')));
        for(const [j,m] of grupo.entries()) try{
          const [slot,l,g0,g1,t0,t1]=dados.slice(j*6,j*6+6);
          const a='0x'+t0.slice(-40), b='0x'+t1.slice(-40);
          if(![a+'/'+b,b+'/'+a].includes(m.base.toLowerCase()) || !g0 || !g1) continue;
          const d0=num(dec[tokens.indexOf(a)]), d1=num(dec[tokens.indexOf(b)]);
          const raiz=num(slot.slice(0,66))/2**96;
          const invertido=m.base.toLowerCase().startsWith(b+'/');
          const preco=raiz**2*10**(d0-d1), ref=invertido?1/m.p:m.p;
          if(!(Math.abs(preco/ref-1)<0.03 && num(l)>0)) continue;
          const usd0=invertido?m.usd/m.p:m.usd;
          const ativa=num(l)/raiz/10**d0*usd0;
          const tick=Number(BigInt.asIntN(24,BigInt('0x'+slot.slice(66,130))));
          if(ativa>0 && Number.isFinite(ativa)) m.v3={raiz,g0,g1,ativa,tick,bloco:num(bloco)};
        }catch{ /* Pool incompatível, mantém o modelo por TVL. */ }
      }
      if(pools.some(m=>m.v3)) return;
    }catch{ /* Tenta a outra RPC. */ }
  }));
}

// Valor em USD da liquidez virtual de um lado × crescimento em unidades de L.
// Supõe que a posição ficou ativa no intervalo. Corrige diluição pelo aporte.
export function ganho(anterior,atual,liquidez){
  if(!anterior || !atual || atual.bloco<=anterior.bloco) return null;
  const delta=k=>Number(BigInt(atual[k])-BigInt(anterior[k]))/2**128;
  const x=delta('g0'),y=delta('g1');
  if(x<0||y<0) return null;
  return liquidez*(x*atual.raiz+y/atual.raiz)*atual.ativa/(atual.ativa+liquidez);
}
