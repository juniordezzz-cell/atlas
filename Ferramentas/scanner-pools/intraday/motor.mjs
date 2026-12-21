// Simulação virtual de liquidez concentrada. Preço relativo em cotação/base.
import {ganho} from './v3.mjs';
import {selecionar} from './ranking.mjs';
import {FIRMEZA} from './forca.mjs';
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

// Regra "protecao". Virar 100% o lado mais firme encerra na hora. Com token fraco, encerra na perda
// máxima, antes de virar 100% o token. Dois lados firmes e queda: espera o prazo, porque fechar ali
// piorou o resultado no teste de 21/12/2026 (docs/radar-intraday.md).
export const PERDA_MAXIMA = 0.03;
export function motivoSaida(s) {
  if (s.regra !== 'protecao' || !s.forca) return null;
  const x = s.p/s.p0, [fb,fc] = s.forca;
  if (x > s.b*s.b && fc > fb && fc >= FIRMEZA) return 'firme';
  if (x < s.a*s.a && fb > fc && fb >= FIRMEZA) return 'firme';
  if (Math.min(fb,fc) < FIRMEZA && resultado(s) <= -PERDA_MAXIMA*s.capital) return 'perda';
  return null;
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
    r.p = m.p;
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
    r.variacao = dt<=H/2 ? 100*(resultado(r)-resultado(s))/s.capital : null;
    r.intervalo = dt;
    const motivo = motivoSaida(r);
    if (motivo) return {...r, saida:m.t, status:'encerrada', motivo};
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
  for(const {m,p} of selecionar(lista.filter(s=>!s.regra),mercado.filter(m=>fresca(m.t,agora)),agora)){
    const s={...abrir(m,50,p.horas,p.faixa,0),agente:p.nome,notaEntrada:m.nota,dex:m.dex,forca:m.forca};
    // A gêmea protegida só mede a outra saída. Não ocupa vaga nem muda as entradas.
    lista.unshift(s,...(m.forca?[{...s,regra:'protecao'}]:[]));
  }
  return lista;
}
