import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {setTimeout as pausa} from 'node:timers/promises';
import {rodada,H} from './motor.mjs';
import {enriquecer} from './v3.mjs';
import {lados} from './forca.mjs';
globalThis.window = globalThis;
const carregar = createRequire(import.meta.url);
carregar('../../../core/atlas-supabase-config.js');
carregar('../servidor.js');
const S = globalThis.ScannerServidor;
const redes = {Solana:'solana',Base:'base','BNB Chain':'bsc',Arbitrum:'arbitrum',Ethereum:'ethereum',Polygon:'polygon',Optimism:'optimism'};
const normal = (rede,addr)=>rede==='solana'?addr:addr.toLowerCase();
const antes = JSON.parse(readFileSync(0,'utf8'));
const dados = await S.carregar((url,op)=>fetch(url,{...op,signal:AbortSignal.timeout(30000)}));
// Os agentes só recebem o mercado tradicional. A descoberta roda em paralelo.
const barradas=new Set(dados.pools.filter(r=>r.rede==='Solana'&&r.trilho==='barrada')
  .map(r=>S.enderecoPool(S.paraPool(r))));
const descoberta=import('./descoberta.mjs').then(mod=>mod.descobrir(antes.giro,barradas))
  .catch(e=>{console.error('Alto giro indisponível',e.message);return {atrasado:true,falhas:['coleta'],lista:[]};});
const alvos = new Map();
for (const p of S.semDuplicatas(dados.pools.map(x=>S.paraPool(x)))) {
  const rede=redes[p.network], addr=S.enderecoPool(p);
  if (!rede || !addr || !/^[a-zA-Z0-9]{30,70}$/.test(addr) || !['Orca','Raydium','Uniswap','PancakeSwap'].includes(p.platform)
    || S.trilhoEfetivo(p,{}, {})==='oculta' || !(p.fee>0 && p.fee<=10)) continue;
  const key = rede+':'+normal(rede,addr);
  alvos.set(key,{key,rede,addr,pool:p,fee:p.fee,par:p.pool,dex:p.platform,
    limite:p.sinais?.memecoin?.detectada?2:0.5,atual:p.updatedAt});
}
// Continua marcando o preço de posições antigas sem liberar novas entradas.
for(const m of antes.mercado||[]) if(!alvos.has(m.key) && m.atual>Date.now()-8*24*H)
  alvos.set(m.key,{...m,retirada:true});
const mercado=[];
for(const [rede,ps] of Object.entries(Object.groupBy([...alvos.values()],p=>p.rede))) {
  for(let i=0;i<ps.length;i+=25) {
    const lote=ps.slice(i,i+25);
    const url='https://api.dexscreener.com/latest/dex/pairs/'+rede+'/'+lote.map(p=>p.addr).join(',');
    await pausa(300);
    try {
      const res=await fetch(url,{signal:AbortSignal.timeout(12000)});
      if(res.status===429) throw Error('limite');
      if(!res.ok) continue;
      for(const d of (await res.json()).pairs||[]) {
        const p=lote.find(p=>normal(rede,p.addr)===normal(rede,d.pairAddress));
        if(!p || d.chainId!==rede || !d.baseToken?.address || !d.quoteToken?.address) continue;
        const {m5,h1,h6,h24}=d.volume||{}, tvl=d.liquidity?.usd;
        if(![m5,h1,h6,h24,tvl].every(v=>Number.isFinite(v)&&v>=0) || !(+d.priceNative>0 && +d.priceUsd>0)) continue;
        const t=Date.now(), {buys=0,sells=0}=d.txns?.m5||{};
        const base=d.baseToken.address+'/'+d.quoteToken.address, {pool,...resto}=p;
        mercado.push({...resto,...(pool?{forca:lados(S,pool,{key:p.key,base}).map(l=>l.forca)}:{}),t,p:+d.priceNative,usd:+d.priceUsd,base,
          m5,h1,h6,h24,tvl,buys,sells,delta:d.priceChange?.h1??null,idade:d.pairCreatedAt||null,
          acel:h1?12*m5/h1:0,apta:!p.retirada && t-p.atual<12*H && tvl>=100000 && h24/tvl>p.limite});
      }
    } catch(e) {
      if(e.message==='limite') throw e;
      console.error('Lote indisponível',rede);
    }
  }
}
if (!mercado.length) throw Error('Sem leituras. Preservando o radar anterior.');
mercado.sort((a,b)=>b.m5*b.fee/b.tvl-a.m5*a.fee/a.tvl);
for(const m of mercado){
  delete m.v3;
  const prev=antes.mercado?.find(x=>x.key===m.key);
  m.fluxo=prev?.tvl && m.t-prev.t<=H/2 ? (m.tvl/prev.tvl-1)*100 : null;
}
await enriquecer(mercado);
const t=Date.now();
const agentes=rodada(antes.agentes||[],mercado,t);
const giro=await descoberta;
console.error('Alto giro:',giro.lista.length,'fontes incompletas:',giro.falhas);
console.log(JSON.stringify({t,mercado,agentes,giro}));
