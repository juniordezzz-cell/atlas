// Quão firme é cada lado do par: 3 dólar, 2 ativo firme, 1 token fraco ou desconhecido, 0 memecoin.
// Decide pelo id que o Scanner confere por contrato, nunca pelo símbolo, que qualquer um copia.
// Firmes fora das categorias do Scanner: valor de mercado acima de US$ 700 mi e mais de dois anos
// de mercado em 21/12/2026, e as versões embrulhadas de BTC, ETH, BNB, XRP, HYPE e AVAX. Revisar à mão.
const DOLAR=new Set(['usdt0','susds','ethena-staked-usde','binance-peg-busd','frax-usd','united-stables','dola-usd']);
const FIRME=new Set(['wbnb','binancecoin','ripple','binance-peg-xrp','coinbase-wrapped-xrp','hyperliquid','wrapped-hype',
  'wormhole-bridged-hype','avalanche-2','wrapped-avax','chainlink','uniswap','sui','aave','ethena','morpho','sky','arbitrum',
  'ondo-finance','internet-computer','tether-gold-tokens','circle-wrapped-btc','okx-wrapped-btc','bitcoin-avalanche-bridged-btc-b',
  'ethereum-wormhole','metronome-synth-eth']);
export const FIRMEZA=2;
export function forcaToken(categoria,cg){
  if(categoria==='meme') return 0;
  if(categoria==='stable' || DOLAR.has(cg)) return 3;
  if(categoria==='bluechip' || categoria==='rwa' || FIRME.has(cg)) return 2;
  return 1;
}
// [base, cotação] na ordem dos contratos da leitura. Sem correspondência conta como fraco.
export function lados(S,p,m){
  const igual=(a,b)=>m.key.startsWith('solana:')?a===b:String(a).toLowerCase()===String(b).toLowerCase();
  const cats=S.categoriasDaPool(p), toks=p.tokens||[];
  return m.base.split('/').map(end=>{
    const i=toks.findIndex(t=>igual(t.endereco,end));
    return i<0?{simbolo:'?',forca:1}:{simbolo:toks[i].simbolo,forca:forcaToken(cats[i],toks[i].cg)};
  });
}
export const firme=forca=>Math.min(...forca)>=FIRMEZA;

// Quanto viram os dólares se o lado mais fraco cair `queda` e o outro ficar parado. Sem taxas.
export function restoNaQueda(capital,faixa,forca,queda){
  const a=Math.sqrt(1-faixa/100), b=Math.sqrt(1+faixa/100), L=capital/(2-a-1/b);
  const caiBase=forca[0]<=forca[1], x=caiBase?1-queda:1/(1-queda);
  const z=Math.min(b,Math.max(a,Math.sqrt(x)));
  return L*((1/z-1/b)*x+z-a)*(caiBase?1:1-queda);
}
