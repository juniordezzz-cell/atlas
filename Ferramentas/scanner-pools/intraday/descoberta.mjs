import {setTimeout as pausa} from 'node:timers/promises';
import {avaliar} from './ranking.mjs';

const mint=s=>typeof s==='string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
export const piso=(t,v)=>Number.isFinite(t)&&Number.isFinite(v)&&t>=10000&&t<100000&&v>=50000&&v/t>=2;
export function conferir(p,d,t,prev){
  if(d.chainId!=='solana'||d.dexId!==p.dex.toLowerCase()||d.pairAddress!==p.addr) return;
  const tokens=[d.baseToken,d.quoteToken];
  if(!tokens.every(x=>mint(x?.address)&&/^[a-z0-9.$_-]{1,22}$/i.test(x.symbol))||
     tokens.map(x=>x.address).sort().join('/')!==p.mints) return;
  // DexScreener omite janelas sem negócios. Ausência só vale zero
  // quando o contador daquela mesma janela comprova a inatividade.
  const volume=k=>{
    const v=d.volume?.[k], n=d.txns?.[k];
    return v==null&&n?.buys===0&&n?.sells===0?0:v;
  };
  const h24=volume('h24'),h6=volume('h6'),h1=volume('h1'),m5=volume('m5');
  const tvl=d.liquidity?.usd,idade=d.pairCreatedAt;
  if(!piso(tvl,h24)||!(idade>0&&idade<=t-7*86400000)||![h6,h1,m5].every(x=>Number.isFinite(x)&&x>=0))return;
  const {buys=0,sells=0}=d.txns?.m5||{};
  const recente=prev && t-prev.t<=1800000;
  const m={...p,t,tvl,h24,h6,h1,m5,buys,sells,idade,acel:h1?12*m5/h1:0,delta:d.priceChange?.h1??null,
    fluxo:recente?100*(tvl/prev.tvl-1):null,par:tokens.map(x=>x.symbol.toUpperCase()).join('/'),
    salto:!!(recente&&prev.h1>0&&h1>=2*prev.h1)};
  const {nota,alertas}=avaliar(m);
  const riscos=alertas.map(a=>a[0]);
  if(Math.abs(h24/p.volumeDex-1)>.5) riscos.push('Volume de 24 h divergente entre fontes');
  if(h24/tvl>=20) riscos.push('Giro extremo, verificar volume');
  if(Math.abs(tvl/p.tvlDex-1)>.25) riscos.push('TVL divergente entre fontes');
  return {...m,nota,riscos};
}

// Fluxo paralelo de observação. Não alimenta a classificação Sólidas nem rodada().
export async function descobrir(antes={},bloqueios=new Set(),http=fetch){
  const fim=AbortSignal.timeout(65000), falhas=new Set(), candidatos=new Map(), lista=[];
  const ler=async url=>{
    const r=await http(url,{signal:AbortSignal.any([fim,AbortSignal.timeout(8000)])});
    if(!r.ok)throw Error('HTTP '+r.status);
    return r.json();
  };
  async function buscar(dex){
    const ray=dex==='Raydium';
    let cursor='';
    try{
      for(let page=1;page<=(ray?12:5);page++){
        const j=await ler(ray?
          'https://api-v3.raydium.io/pools/info/list?poolType=all&poolSortField=volume24h&sortType=desc&pageSize=100&page='+page:
          'https://api.orca.so/v2/solana/pools?minTvl=10000&sortBy=volume24h&sortDirection=desc&size=100&stats=24h'+cursor);
        const rows=ray?j.data?.data:j.data;
        if(!Array.isArray(rows)||!rows.length)throw Error('lista ausente');
        const volume=r=>Number(ray?r.day?.volume:r.stats?.['24h']?.volume);
        for(const r of rows){
          const addr=ray?r.id:r.address,tvlDex=Number(ray?r.tvl:r.tvlUsdc),fee=ray?r.feeRate*100:r.feeRate/10000;
          const ids=ray?[r.mintA?.address,r.mintB?.address]:[r.tokenA?.address,r.tokenB?.address];
          if(!mint(addr)||!ids.every(mint)||bloqueios.has(addr)||!(fee>0&&fee<=10)||!piso(tvlDex,volume(r)))continue;
          candidatos.set(addr,{addr,dex,key:'solana:'+addr,tvlDex,volumeDex:volume(r),fee,mints:ids.sort().join('/')});
        }
        if(volume(rows.at(-1))<50000)break;
        if(ray&&!j.data.hasNextPage)break;
        if(!ray){
          const next=j.meta?.cursor?.next||j.meta?.next;
          if(!next)break;
          cursor='&next='+encodeURIComponent(next);
        }
        await pausa(350);
      }
    }catch{falhas.add(dex);}
  }
  await Promise.all(['Raydium','Orca'].map(buscar));
  const prev=new Map((antes?.lista||[]).map(m=>[m.addr,m]));
  const ids=[...candidatos.keys()];
  for(let i=0;i<ids.length;i+=25){
    try{
      const lote=ids.slice(i,i+25);
      const j=await ler('https://api.dexscreener.com/latest/dex/pairs/solana/'+lote.join(','));
      if(!Array.isArray(j.pairs))throw Error('sem pares');
      for(const d of j.pairs){
        if(!lote.includes(d.pairAddress))continue;
        const m=conferir(candidatos.get(d.pairAddress),d,Date.now(),prev.get(d.pairAddress));
        if(m)lista.push(m);
      }
      await pausa(300);
    }catch{falhas.add('DexScreener');break;}
  }
  if(falhas.size&&!lista.length&&antes?.t)return {...antes,falhas:[...falhas],atrasado:true};
  return {t:Date.now(),lista,falhas:[...falhas]};
}
