const Ciclos = (() => {
  const dia = 86400000;
  class HistoricoInvalido extends Error {}
  const dataUTC = (t) => new Date(t).toISOString().slice(0, 10).split("-").reverse().join("/");
  function fechadas(velas, agora = Date.now()) {
    const serie = [];
    for (const v of velas) {
      if (!Number.isSafeInteger(v?.t) || v.t < 0 || v.t % dia || v.t > agora)
        throw new HistoricoInvalido("Data de candle diário inválida.");
      if (v.t + dia > agora) continue;
      const anterior = serie.at(-1);
      if (anterior && v.t <= anterior.t)
        throw new HistoricoInvalido("Data repetida ou fora de ordem em " + dataUTC(v.t) + ".");
      if (anterior && v.t > anterior.t + dia) {
        const dias = (v.t - anterior.t) / dia - 1;
        const inicio = dataUTC(anterior.t + dia);
        throw new HistoricoInvalido(dias === 1
          ? "Falta o candle de " + inicio + "."
          : "Faltam " + dias + " candles de " + inicio + " a " + dataUTC(v.t - dia) + ".");
      }
      if (![v.o, v.h, v.l, v.c].every(Number.isFinite) ||
          !(v.l > 0 && v.l <= v.c && v.h >= v.c && v.o >= v.l && v.o <= v.h))
        throw new HistoricoInvalido("Preço inválido em " + dataUTC(v.t) + ".");
      serie.push(v);
    }
    if (!serie.length) throw new HistoricoInvalido("Sem candles diários fechados.");
    return serie;
  }
  function regimes(btc) {
    const mapa = new Map(),
      medias = [];
    let soma = 0;
    btc.forEach(({ t, c }, i) => {
      soma += c;
      if (i >= 200) soma -= btc[i - 200].c;
      if (i < 199) return;
      const m = (medias[i] = soma / 200);
      if (i >= 229)
        mapa.set(
          t,
          c > m && m > medias[i - 30]
            ? "Alta"
            : c < m && m < medias[i - 30]
              ? "Baixa"
              : "Transição",
        );
    });
    return mapa;
  }
  // Janela móvel inclusiva. Empates conservam a primeira concentração.
  function concentracao(visitas) {
    const dias = visitas.filter(v => v.j != null).map(v => v.j).sort((a,b) => a-b);
    if (dias.length < 2) return null;
    let inicio = 0, maior = 0, fim = 0;
    for (let i = 0; i < dias.length; i++) {
      while (dias[i] - dias[inicio] >= 90) inicio++;
      if (i - inicio + 1 > maior) {
        maior = i - inicio + 1;
        fim = i;
      }
    }
    return { n: maior, de: dias[fim-maior+1], ate: dias[fim], datas: new Set(dias).size };
  }
  function estudar(d, { min, max, gap, mult, lado, regime }) {
    if (!(
      min > 0 &&
      max > min &&
      Number.isFinite(max) &&
      mult > 1 &&
      Number.isFinite(max * mult) &&
      Number.isInteger(gap) &&
      gap > 0
    ))
      throw Error("Parâmetros inválidos");
    let toques = 0,
      dias = 0,
      ultimo = -Infinity;
    const todas = [];
    d.forEach(({ c, h, l, btc }, i) => {
      if (h >= min && l <= max) toques++;
      if (c < min || c > max) return;
      dias++;
      if (i - ultimo > gap) {
        const origem = !i ? "Inicial" : d[i - 1].c > max ? "Cima" : "Baixo";
        todas.push({ i, origem, btc, preco: c, alvo: c * mult, dias: 0,
          seguidos: 0, recorde: 0, inicioRecorde: i });
      }
      const visita = todas.at(-1);
      visita.dias++;
      visita.seguidos = i === ultimo + 1 ? visita.seguidos + 1 : 1;
      if (visita.seguidos > visita.recorde) {
        visita.recorde = visita.seguidos;
        visita.inicioRecorde = i + 1 - visita.recorde;
      }
      visita.fim = i;
      ultimo = i;
    });
    const visitas = todas.filter(
      (v) => (!lado || v.origem === lado) && (!regime || v.btc === regime),
    );
    for (const v of visitas) {
      let fundo = v.preco;
      v.diaQueda = null;
      v.retomada = null;
      v.j = null;
      for (let k = v.i + 1; k < d.length; k++) {
        if (d[k].l < fundo) {
          fundo = d[k].l;
          v.diaQueda = k;
          v.retomada = null;
        }
        if (v.diaQueda !== null && v.retomada === null && d[k].c >= v.preco)
          v.retomada = k;
        if (d[k].c >= v.alvo - Number.EPSILON * v.alvo) {
          v.j = k;
          break;
        }
      }
      v.espera = (v.j ?? d.length - 1) - v.i;
      v.queda = fundo / v.preco - 1;
    }
    const prazos = [180, 365, 730, 1095].map((h) => {
      const validas = visitas.filter((v) => v.i + h < d.length);
      return {
        h,
        n: validas.length,
        acertos: validas.filter((v) => v.j !== null && v.espera <= h).length,
      };
    });
    const tempos = visitas
      .filter((v) => v.j !== null)
      .map((v) => v.espera)
      .sort((a, b) => a - b);
    const n = tempos.length;
    return {
      toques,
      atual: todas.at(-1)?.fim === d.length - 1 ? todas.at(-1) : null,
      media: n ? tempos.reduce((s, t) => s + t, 0) / n : null,
      menor: tempos[0],
      maior: tempos.at(-1),
      dias,
      total: todas.length,
      visitas,
      prazos,
      atingiram: n,
      concentracao: concentracao(visitas),
      mediana: n
        ? (tempos[Math.floor((n - 1) / 2)] + tempos[Math.floor(n / 2)]) / 2
        : null,
    };
  }
  return { dia, fechadas, regimes, estudar, concentracao, HistoricoInvalido };
})();
if (typeof module !== "undefined") module.exports = Ciclos;
