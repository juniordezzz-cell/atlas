// Simulação virtual de liquidez concentrada. Preço relativo em cotação/base.
import {ganho} from './v3.mjs';
export const H = 3600000;
export const fresca = (t, agora) => t <= agora && agora - t < H / 2;
export function abrir(m, capital, horas, faixa, custo, conhecida = false) {
  if (![20,30,50].includes(capital) || ![24,48,72].includes(horas) && !(horas === 168 && conhecida)
    || ![1,2,5,10].includes(faixa) || !Number.isFinite(custo) || custo < 0 || custo >= capital
    || !m.apta || !(m.p > 0 && m.usd > 0)) throw Error('Parâmetros inválidos');
  const a = Math.sqrt(1 - faixa / 100), b = Math.sqrt(1 + faixa / 100);
  const L = capital / (2 - a - 1/b);
  return {key:m.key, par:m.par, base:m.base, inicio:m.t, fim:m.t+horas*H,
    capital, horas, faixa, custo, a,b,L, p0:m.p, usd0:m.usd, t:m.t,
    v3:m.v3, medido:0, valor:capital, hold:capital, taxas:0, dentro:0, coberto:0, pior:0, status:'aberta'};
}

export function atualizar(s, m, agora, sair = false) {
  if (s.status !== 'aberta') return s;
  const r = {...s};
  // Nunca atribuir a um dia anterior uma cotação posterior ao vencimento.
  if (m && m.key === s.key && m.base === s.base && m.t > s.t && m.t <= Math.min(s.fim,agora)
      && m.p > 0 && m.usd > 0) {
    const x = m.p/s.p0, q = m.usd/s.usd0/x;
    const z = Math.min(s.b, Math.max(s.a, Math.sqrt(x)));
    r.valor = q*s.L*((1/z-1/s.b)*x + z-s.a);
    r.hold = q*s.L*((1-1/s.b)*x + 1-s.a);
    r.t = m.t;
    r.v3 = m.v3;
    r.fora = x < s.a*s.a || x > s.b*s.b;
    const dt = m.t-s.t;
    if (dt <= H/2 && m.tvl > 0 && m.h1 >= 0 && m.fee > 0) {
      r.coberto += dt;
      if (!r.fora && !s.fora) {
        r.dentro += dt;
        const fees=ganho(s.v3,m.v3,s.L*q*Math.sqrt(x));
        if(fees!==null) r.medido=(s.medido||0)+dt;
        r.taxas += fees ?? m.h1 * dt/H * m.fee/100 * r.valor/(m.tvl+r.valor);
      }
    }
    r.pior = Math.min(s.pior, resultado(r));
  }
  if (agora >= s.fim || sair) {
    r.saida = Math.min(agora,s.fim);
    r.status = fresca(r.t,r.saida) && r.t > s.inicio ? 'encerrada' : 'sem cotação';
  }
  return r;
}
export const resultado = s => s.valor + s.taxas - s.capital - s.custo;
export function rodada(anteriores, mercado, agora) {
  const mapa = new Map(mercado.map(m=>[m.key,m]));
  const lista = anteriores.filter(s=>s.fim > agora-30*24*H)
    .map(s=>atualizar(s,mapa.get(s.key),agora));
  // Uma coorte por dia, mesma entrada e faixa para isolar o efeito do prazo.
  if (!lista.some(s=>agora-s.inicio < 24*H)) {
    const alvo = mercado.find(m=>m.apta && m.acel >= 1 && m.buys+m.sells >= 5
      && fresca(m.t,agora) && !lista.some(s=>s.key===m.key && s.status==='aberta'));
    if (alvo) for(const h of [24,48,72]) lista.unshift(abrir(alvo,50,h,5,0));
  }
  return lista;
}
