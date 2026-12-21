// Regras de exibição do Radar Intraday, sem DOM. A tela só desenha o que sai daqui.
import {resultado} from './motor.mjs';
import {perfis} from './ranking.mjs';
import {firme} from './forca.mjs';

export const nomesRede={solana:'Solana',base:'Base',bsc:'BNB Chain',arbitrum:'Arbitrum',ethereum:'Ethereum',polygon:'Polygon',optimism:'Optimism'};

// Pools que passaram em tudo agora: sinal de entrada, sem alerta e sem pendência no Scanner.
export function paraAbrir(lista,ativos){
  return lista.filter(m=>m.sinais.length && !m.alertas.length && ativos.has(m.key) && !ativos.get(m.key).pendente);
}

// Separa as de dois lados firmes das que têm token fraco, memecoin ou desconhecido.
export function separar(ps,forcaDe){
  const firmes=[], especulativas=[];
  for(const m of ps) (firme(forcaDe(m))?firmes:especulativas).push(m);
  return {firmes,especulativas};
}

// Mesmas entradas, duas saídas. Só pares em que as duas têm resultado.
export function comparar(agentes){
  const id=s=>[s.key,s.agente,s.inicio].join('|');
  const normais=new Map(agentes.filter(s=>s.agente && !s.regra).map(s=>[id(s),s]));
  const pares=agentes.filter(s=>s.regra==='protecao').map(p=>[normais.get(id(p)),p])
    .filter(([n,p])=>n && n.status!=='sem cotação' && p.status!=='sem cotação');
  const soma=i=>pares.reduce((v,par)=>v+resultado(par[i]),0);
  return {pares:pares.length,capital:pares.reduce((v,[n])=>v+n.capital,0),prazo:soma(0),protecao:soma(1),
    firme:pares.filter(([,p])=>p.motivo==='firme').length,perda:pares.filter(([,p])=>p.motivo==='perda').length};
}

// Link da pool a partir da chave rede:endereço. Vale mesmo quando a pool já saiu do Scanner.
// tipo vem da Raydium. Sem ele, fica a busca pelo endereço que o Scanner já usa.
export function linkDaPool(S,key,dex,tipo){
  const corte=key.indexOf(':'), rede=key.slice(0,corte), addr=key.slice(corte+1);
  if(!nomesRede[rede] || !addr || !dex) return null;
  if(dex==='Raydium' && tipo){
    const e=encodeURIComponent(addr);
    if(tipo==='Concentrated') return S.linkSeguro({url:'https://raydium.io/clmm/create-position/?pool_id='+e,onde:'Raydium'});
    if(tipo==='Standard') return S.linkSeguro({url:'https://raydium.io/liquidity/increase/?mode=add&pool_id='+e,onde:'Raydium'});
  }
  return S.linkPool({platform:dex,network:nomesRede[rede],sinais:{endereco_pool:addr}});
}

// Placar por agente. Conta toda posição, inclusive a de pool que saiu do Scanner:
// tirar essas da soma esconderia justamente as que pioraram.
export function placar(agentes){
  return perfis.map(p=>{
    const ps=agentes.filter(s=>s.agente===p.nome && !s.regra);
    const validas=ps.filter(s=>s.status==='aberta'||s.status==='encerrada');
    const soma=f=>validas.reduce((v,s)=>v+f(s),0);
    const fim=ps.filter(s=>s.status==='encerrada');
    return {nome:p.nome,horas:p.horas,abertas:ps.filter(s=>s.status==='aberta').length,
      encerradas:fim.length,positivas:fim.filter(s=>resultado(s)>0).length,
      semCotacao:ps.filter(s=>s.status==='sem cotação').length,
      capital:soma(s=>s.capital),resultado:soma(resultado),taxas:soma(s=>s.taxas),
      guardar:soma(s=>s.hold-s.capital)};
  });
}
