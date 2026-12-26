const Ciclos = (() => {
  const dia = 86400000;
  function fechadas(velas, agora = Date.now()) {
    const serie = velas.filter((v) => v.t + dia <= agora);
    if (
      !serie.length ||
      serie.some(
        (v, i) =>
          !(v.l > 0 && v.l <= v.c && v.h >= v.c && v.o >= v.l && v.o <= v.h) ||
          (i && v.t !== serie[i - 1].t + dia),
      )
    )
      throw Error("Histórico diário incompleto ou inválido");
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
        todas.push({ i, origem, btc, preco: c, alvo: c * mult, dias: 0 });
      }
      todas.at(-1).dias++;
      todas.at(-1).fim = i;
      ultimo = i;
    });
    const visitas = todas.filter(
      (v) => (!lado || v.origem === lado) && (!regime || v.btc === regime),
    );
    for (const v of visitas) {
      let fundo = v.preco;
      v.j = null;
      for (let k = v.i + 1; k < d.length; k++) {
        fundo = Math.min(fundo, d[k].l);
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
      mediana: n
        ? (tempos[Math.floor((n - 1) / 2)] + tempos[Math.floor(n / 2)]) / 2
        : null,
    };
  }
  return { dia, fechadas, regimes, estudar };
})();
if (typeof module !== "undefined") module.exports = Ciclos;
