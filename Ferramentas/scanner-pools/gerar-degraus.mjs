/* Copia a pirâmide de ativos do Laboratório de Agentes (PC do dono) para o Scanner.
   Uso, sempre que o dono mudar a pirâmide:
     node Ferramentas/scanner-pools/gerar-degraus.mjs "C:/caminho/Laboratorio de Agentes"
   Escreve degraus-dados.js (site) e central_rwa/pools/degraus.json (coletor). Nada do banco do Laboratório vem junto. */
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const lab=process.argv[2];
if(!lab) throw Error('Diga a pasta do Laboratório de Agentes.');
const ler=f=>import(pathToFileURL(join(lab,'laboratorio',f)).href);
const [{ATIVOS},{ler:lerPiramide}]=await Promise.all([ler('ativos.mjs'),ler('piramide.mjs')]);
const estante=lerPiramide(join(lab,'laboratorio','dados','piramide.json'));

/* O Laboratório só conhece Solana e Base. Aqui, o mesmo ativo nas outras redes do Scanner,
   pelo id da CoinGecko que o coletor confere por contrato. Conferido à mão em 22/12/2026. */
const OUTRAS={
  usdt:['binance-bridged-usdt-bnb-smart-chain','usdt0','bridged-usdt'],
  usdc:['binance-bridged-usdc-bnb-smart-chain','bridged-usdc-polygon-pos-bridge'],
  dolares:['dai','polygon-pos-bridged-dai-polygon-pos','susds','ethena-staked-usde','binance-peg-busd','frax-usd','united-stables','dola-usd'],
  btc:['wrapped-bitcoin','binance-bitcoin','arbitrum-bridged-wbtc-arbitrum-one','polygon-bridged-wbtc-polygon-pos','unit-bitcoin','bitcoin-avalanche-bridged-btc-b','circle-wrapped-btc','tbtc'],
  eth:['weth','robinhood-wrapped-eth-robinhood-chain','arbitrum-bridged-weth-arbitrum-one','binance-peg-weth','l2-standard-bridged-weth-optimism','polygon-pos-bridged-weth-polygon-pos','avalanche-bridged-weth-avalanche','unit-ethereum','wrapped-steth','rocket-pool-eth'],
  sol:['binance-peg-sol','unit-solana','jupiter-staked-sol'], bnb:['wbnb'], hype:['wrapped-hype'], xrp:['binance-peg-xrp'],
  zec:['binance-peg-zcash-token'], pump:['unit-pump'], ouro:['tether-gold','tether-gold-tokens'],
  spy:['spdr-s-p-500-etf-trust-robinhood-tokenized-stock','spy-bstocks-tokenized-stock'],
  qqq:['invesco-qqq-trust-bstocks-tokenized-stock','invesco-qqq-robinhood-tokenized-stock'],
  meta:['meta-platforms-robinhood-tokenized-stock'], nvda:['nvidia-robinhood-tokenized-stock','nvidia-bstocks'],
  spacex:['spacex-robinhood-tokenized-stock','spacex-bstocks-tokenized-stock'], aapl:['apple-robinhood-tokenized-stock'],
  mu:['micron-technology-robinhood-tokenized-stock'], googl:['alphabet-class-a-robinhood-tokenized-stock'],
  tsla:['tesla-robinhood-tokenized-stock'], msft:['microsoft-robinhood-tokenized-stock'], coin:['coinbase-robinhood-tokenized-stock'],
  intc:['intel-robinhood-tokenized-stock'], mstr:['strategy-inc-robinhood-tokenized-stock'], anthropic:['anthropic-bstocks-tokenized-stock'],
};
// moeda nativa da rede: o coletor grava o endereço zero e nenhum id
const ZERO='0x'+'0'.repeat(40), NATIVAS={Ethereum:'eth',Base:'eth',Arbitrum:'eth',Optimism:'eth',Robinhood:'eth','BNB Chain':'bnb'};

const degrau=new Map(ATIVOS.map(a=>[a.id,estante.onde[a.id]??a.prateleira]));
degrau.set('dolares',0);
const cg={}, contrato={};
for(const a of ATIVOS){
  for(const id of a.cgs) cg[id]=degrau.get(a.id);
  for(const [rede,,end] of a.versoes) contrato[rede+':'+(rede==='Solana'?end:end.toLowerCase())]=degrau.get(a.id);
}
for(const e of estante.extras) if(e.cg && estante.onde[e.id]!=null) cg[e.cg]=estante.onde[e.id];
// token que só apareceu numa pool e o dono arrastou para um degrau: a chave já é rede:contrato
for(const [id,n] of Object.entries(estante.onde)) if(/^(Solana|Base):/.test(id)) contrato[id]=n;
for(const [id,ids] of Object.entries(OUTRAS)){
  if(!degrau.has(id)) throw Error('Ativo fora do catálogo: '+id);
  for(const x of ids) cg[x]??=degrau.get(id);
}
for(const [rede,id] of Object.entries(NATIVAS)) contrato[rede+':'+ZERO]=degrau.get(id);

// imagem do catálogo: a da Dexscreener falta em várias redes. Fica o número dela em `imagens`.
const imagens=[], img={};
for(const a of ATIVOS){
  if(!a.img) continue;
  const i=imagens.push(a.img)-1;
  for(const x of [...a.cgs,...(OUTRAS[a.id]||[])]) img[x]=i;
}

const nomes={0:'Dólar e outras moedas',...Object.fromEntries(estante.prateleiras.map(p=>[p.id,p.nome])),9:'Fora da pirâmide'};
const ordenar=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a<b?-1:1));
writeFileSync(new URL('degraus-dados.js',import.meta.url),
  '/* Gerado por gerar-degraus.mjs a partir da pirâmide do dono. Não editar à mão. */\nself.ScannerDegrausDados='+
  JSON.stringify({nomes,cg:ordenar(cg),contrato:ordenar(contrato),imagens,img:ordenar(img)},null,1)+';\n');
// o coletor usa o degrau no corte de volume/TVL (classificacao.py)
writeFileSync(new URL('../../central-rwa/backend/central_rwa/pools/degraus.json',import.meta.url),
  JSON.stringify({cg:ordenar(cg),contrato:ordenar(contrato)},null,1)+'\n');
console.log(Object.keys(cg).length+' ids e '+Object.keys(contrato).length+' contratos');
