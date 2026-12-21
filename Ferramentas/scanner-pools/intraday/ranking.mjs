// Pontos absolutos, independentes da lista visível e da nota do Scanner tradicional.
const pts=(max,x)=>Math.round(max*Math.max(0,Math.min(1,Number.isFinite(x)?x:0)));
export const perfis=[
  {nome:'Impulso',horas:24,faixa:5,aceita:m=>m.acel>=1.6 && m.m5>0,
    peso:r=>r.nota+r.partes.Aceleração},
  {nome:'Giro',horas:48,faixa:5,aceita:m=>m.h1/m.tvl>=0.05 && m.acel>=0.6,
    peso:r=>r.nota+r.partes.Taxas},
  {nome:'Persistência',horas:72,faixa:10,aceita:m=>m.h6/m.tvl>=0.3 && m.h1*6>=m.h6*0.65 && m.acel>=0.4,
    peso:r=>r.nota+r.partes.Continuidade}
];

export function avaliar(m){
  const n=m.buys+m.sells, mov=Math.abs(m.delta||0);
  const taxaHora=m.fee*m.h1/m.tvl; // percentual bruto, sem extrapolar para o dia
  const partes={
    Taxas:pts(20,Math.sqrt(taxaHora/0.02))+pts(10,Math.sqrt(m.fee*m.m5/m.tvl/0.002)),
    Aceleração:pts(20,m.acel/3),
    Continuidade:pts(10,m.h6/m.tvl)+pts(10,m.h6>0?6*m.h1/m.h6:0),
    Negócios:pts(10,Math.log1p(n)/Math.log(101))+pts(5,2*Math.min(m.buys,m.sells)/n),
    Movimento:pts(15,mov/3)
  };
  const alertas=[];
  if(mov>10) alertas.push(['Variação acima de 10% em 1 h',15]);
  if(m.fluxo!=null && m.fluxo < -10) alertas.push(['Queda de TVL acima de 10%',15]);
  if(!n || !m.m5) alertas.push(['Sem atividade recente',20]);
  else if(!m.buys || !m.sells) alertas.push(['Negócios em um só sentido',10]);
  const nota=Math.max(0,Object.values(partes).reduce((a,b)=>a+b,0)-alertas.reduce((a,b)=>a+b[1],0));
  const sinais=nota>=55 && n>=5 && m.buys>0 && m.sells>0 && !alertas.length
    ?perfis.filter(p=>p.aceita(m)).map(p=>p.horas):[];
  return {nota,partes,alertas,sinais,taxaHora};
}
export const comparar=(a,b)=>b.nota-a.nota || b.taxaHora-a.taxaHora || a.key.localeCompare(b.key);
export function classificar(mercado){
  return mercado.filter(m=>m.apta).map(m=>({...m,...avaliar(m)})).sort(comparar);
}

// Identidade por contratos na rede. O nome só restringe a repetição visual, nunca aprova uma pool.
function identidades(m){
  const rede=m.key.split(':')[0];
  const contratos=rede==='solana'?m.base:m.base.toLowerCase();
  const nome=(m.par||'').toUpperCase().split('/').map(t=>t.trim()).sort().join('/');
  return [m.key,rede+':'+contratos.split('/').sort().join('/'),...(nome?['par:'+nome]:[])];
}
export function selecionar(lista,mercado,agora){
  const bloqueios=new Set(lista.filter(s=>s.status==='aberta'||agora-s.fim<6*3600000).flatMap(identidades));
  const ranking=classificar(mercado);
  const entradas=[];
  for(const p of perfis){
    const vagas=4-lista.filter(s=>s.horas===p.horas && s.status==='aberta').length;
    const candidatas=ranking.filter(m=>m.sinais.includes(p.horas))
      .sort((a,b)=>p.peso(b)-p.peso(a)||comparar(a,b));
    let novas=0;
    for(const m of candidatas){
      if(novas>=Math.min(2,vagas)) break;
      const ids=identidades(m);
      if(ids.some(id=>bloqueios.has(id))) continue;
      ids.forEach(id=>bloqueios.add(id));
      entradas.push({m,p});
      novas++;
    }
  }
  return entradas;
}
