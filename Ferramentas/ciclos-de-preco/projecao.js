const Projecao = (() => {
  const media = (a) =>
    a.length ? a.reduce((s, v) => s + v, 0) / a.length : null;
  // A amostra é fixa no horizonte escolhido, mesmo ao consultar um dia anterior.
  function alvoNoDia(d, completos, m, dia) {
    let atingiram = 0, noDia = 0;
    for (const a of completos) {
      if (a.hit && a.tempo <= dia) atingiram++;
      if (d[a.i + dia].c / d[a.i].c >= m * (1 - Number.EPSILON)) noDia++;
    }
    return { atingiram, noDia, n: completos.length };
  }
  // Avaliação posterior à revelação. O dia zero é a própria referência.
  function avaliarFaixa(faixas, real) {
    const dias = Math.min(faixas.length, real.length) - 1;
    if (dias < 1) return null;
    let abaixo = 0, acima = 0;
    for (let i = 1; i <= dias; i++) {
      const preco = real[i].c;
      if (preco < faixas[i][1]) abaixo++;
      else if (preco > faixas[i][3]) acima++;
    }
    return { dias, abaixo, dentro: dias - abaixo - acima, acima };
  }
  function tempoAteAlvo(completos) {
    const dias = completos.filter(a => a.hit).map(a => a.tempo);
    return { n: dias.length, media: media(dias), mediana: quantil(dias, 0.5) };
  }
  function quantil(a, p) {
    return interpolar([...a].sort((a, b) => a - b), p);
  }
  function interpolar(x, p) {
    if (!x.length) return null;
    const k = (x.length - 1) * p,
      i = Math.floor(k);
    return x[i] + (x[Math.ceil(k)] - x[i]) * (k - i);
  }
  function perfil(d, i, idade) {
    const v = d[i],
      m = d.slice(Math.max(0, i - 364), i + 1),
      s = m.slice(-31);
    const ret = s.slice(1).map((p, k) => Math.log(p.c / s[k].c)),
      mu = media(ret),
      vol = media(s.map((p) => p.v));
    return [
      v.c,
      v.c / Math.max(...m.map((p) => p.h)) - 1,
      v.btc === "Sem leitura" ? null : v.btc,
      s.length === 31 ? Math.log(v.c / s[0].c) : null,
      idade,
      v.fng,
      ret.length >= 10 ? Math.sqrt(media(ret.map((r) => (r - mu) ** 2))) : null,
      vol > 0 ? v.v / vol : null,
    ];
  }
  const pesos = [20, 15, 15, 15, 10, 10, 10, 5];
  function fatores(a, b) {
    const dist = [
      () => Math.abs(Math.log(a[0] / b[0])) / 0.4,
      () => Math.abs(a[1] - b[1]) / 0.5,
      () => (a[2] === b[2] ? 0 : 1),
      () => Math.abs(a[3] - b[3]) / 0.6,
      () => Math.abs(a[4] - b[4]) / Math.max(30, a[4]),
      () => Math.abs(a[5] - b[5]) / 60,
      () => Math.abs(a[6] - b[6]) / 0.06,
      () => Math.abs(a[7] - b[7]) / 2,
    ];
    return pesos.map((peso, i) => ({
      peso,
      proximidade: a[i] == null || b[i] == null ? null : Math.max(0, 1 - dist[i]()),
    }));
  }
  function comparar(a, b) {
    let soma = 0, peso = 0;
    for (const f of fatores(a, b)) {
      if (f.proximidade === null) continue;
      soma += f.peso * f.proximidade;
      peso += f.peso;
    }
    return { score: peso ? soma / peso : null, peso };
  }
  function km(casos) {
    let risco = casos.length,
      s = 1;
    const pontos = [];
    for (const t of [...new Set(casos.map((a) => a.tempo))].sort(
      (a, b) => a - b,
    )) {
      const grupo = casos.filter((a) => a.tempo === t),
        eventos = grupo.filter((a) => a.hit).length;
      s *= 1 - eventos / risco;
      // O gráfico, os marcos de data e a tabela usam a mesma regra de exibição.
      const exibir = casos.length >= 5 && risco >= 3;
      const encerrados = grupo.length - eventos;
      pontos.push({ t, p: 1 - s, risco, eventos, encerrados, exibir });
      risco -= grupo.length;
    }
    return pontos;
  }
  function evento(d, i, m, h) {
    let min = 1,
      neg = 0,
      hit = null;
    for (let k = 1; k <= Math.min(h, d.length - 1 - i); k++) {
      const v = d[i + k],
        r = v.c / d[i].c;
      if (hit === null) {
        min = Math.min(min, v.l / d[i].c);
        if (r < 1) neg++;
        if (r >= m * (1 - Number.EPSILON)) hit = k;
      }
    }
    return {
      tempo: hit ?? Math.min(h, d.length - 1 - i),
      hit: hit !== null,
      queda: min - 1,
      neg,
    };
  }
  function risco(d, i, m, h, perda) {
    for (let k = 1; k <= h; k++) {
      const v = d[i + k];
      if (v.l <= d[i].c * (1 - perda)) return "perda";
      if (v.c >= d[i].c * m * (1 - Number.EPSILON)) return "alvo";
    }
    return "nenhum";
  }
  function separar(lista, h) {
    let fim = -1;
    return lista.filter((a) => {
      if (a.i <= fim) return false;
      fim = a.i + h;
      return true;
    });
  }
  // A queda de cada caso já termina no fechamento no alvo ou no fim do prazo.
  function retornoAposQueda(d, completos, perda) {
    const casos = [];
    for (const { i, tempo, hit } of completos) {
      const base = d[i].c;
      let queda = null, volta = null;
      for (let j = i + 1; j <= i + tempo; j++) {
        if (queda === null && d[j].l / base - 1 <= -perda + Number.EPSILON)
          queda = j;
        if (queda !== null && d[j].c >= base) {
          volta = j;
          break;
        }
      }
      if (queda !== null) casos.push({ i, queda, volta, alvo: hit ? i + tempo : null });
    }
    const dias = casos.filter(a => a.volta !== null).map(a => a.volta - a.queda);
    return { casos, voltaram: dias.length, mediana: quantil(dias, 0.5) };
  }
  function porQueda(completos, perda) {
    const resumo = { perda: 0, alvo: 0, nenhum: 0, recuperou: 0 };
    for (const caso of completos) {
      if (caso.queda <= -perda + Number.EPSILON) {
        resumo.perda++;
        if (caso.hit) resumo.recuperou++;
      } else if (caso.hit) resumo.alvo++;
      else resumo.nenhum++;
    }
    return resumo;
  }
  function frequencia(k,n) {
    if (!n) return {n,k};
    const p = k / n,
      z = 1.96,
      b = 1 + (z * z) / n,
      c = (p + (z * z) / (2 * n)) / b,
      e = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / b;
    return {n,k,lo: k === 0 ? 0 : Math.max(0,c-e),hi:k === n ? 1 : Math.min(1,c+e)};
  }
  function matriz(d, lista, unicos, alvoFixo, prazo) {
    const hs = [...new Set([90, 180, 365, 730, 1095, prazo])].sort((a,b) => a-b);
    const linhas = [1.25, 1.5, 2, 2.5, 3, 4].map(m => ({ m, celulas: [] }));
    if (alvoFixo != null) {
      const m = alvoFixo / d.at(-1).c;
      const igual = linhas.find(l => Math.abs(l.m - m) <= m * Number.EPSILON);
      if (igual) igual.fixo = true;
      else linhas.unshift({ m, fixo: true, celulas: [] });
    }
    for (const h of hs) {
      const casos = unicos ? separar(lista, h) : lista;
      const maximos = [];
      for (const { i } of casos) {
        if (i + h >= d.length) continue;
        // Todas as metas usam o mesmo maior fechamento dentro do prazo.
        let max = d[i + 1].c;
        for (let j = i + 2; j <= i + h; j++) max = Math.max(max, d[j].c);
        maximos.push(max / d[i].c);
      }
      for (const { m, celulas } of linhas) {
        const k = maximos.filter(x => x >= m * (1 - Number.EPSILON)).length;
        celulas.push({ h, ...frequencia(k, maximos.length) });
      }
    }
    return linhas;
  }
  // Só recebe candles até o corte. A realização futura entra exclusivamente na camada visual.
  function selecionar(d, estudo, o, cfg) {
    const { h, modo, limiar, unicos, base } = cfg;
    const fim = d.length - 1,
      hoje = d[fim],
      atual = estudo.atual;
    const idade = atual ? fim - atual.i : 0;
    const alvo = cfg.alvoFixo ?? base * o.mult,
      m = alvo / hoje.c;
    const dentro = (v) => v.c >= o.min && v.c <= o.max;
    const ref = perfil(d, fim, atual?.dias || 0);
    // A matriz sempre parte do corte, inclusive quando a meta lateral
    // é relativa à entrada. Trocar a meta não deve mudar suas linhas.
    const candidatos = [];
    const triagem = { anteriores: 0, naFaixa: 0, cobertura: 0, similares: 0 };
    for (const visita of estudo.visitas) {
      if (visita.i === atual?.i) continue;
      triagem.anteriores++;
      const i = visita.i + (modo === "sim" ? idade : 0);
      if (i >= fim || i > visita.fim) continue;
      if (modo === "sim" && !dentro(d[i])) continue;
      triagem.naFaixa++;
      const dias = d.slice(visita.i, i + 1).filter(dentro).length;
      const a = perfil(d, i, dias);
      const c = comparar(ref, a);
      if (modo === "sim") {
        if (c.peso < (cfg.cobertura ?? 0)) continue;
        triagem.cobertura++;
        if (c.score < limiar) continue;
        triagem.similares++;
      }
      if (
        modo === "btc" &&
        (hoje.btc === "Sem leitura" || hoje.btc !== d[i].btc)
      )
        continue;
      const jaAtingiu = visita.j !== null && visita.j <= i;
      candidatos.push({ i, ...c, perfil: a, jaAtingiu, ...evento(d, i, m, h) });
    }
    const todos = modo === "sim" && cfg.entrada
      ? candidatos.filter(a => !a.jaAtingiu)
      : candidatos;
    const separados = separar(todos, h),
      lista = unicos ? separados : todos;
    const completos = lista.filter((a) => a.i + h <= fim);
    return { fim, alvo, m, hoje, idade, ref, triagem, candidatos, todos, lista, separados, completos };
  }
  function analisar(d, estudo, o, cfg) {
    const { h, modo, unicos, perda } = cfg;
    const { fim, alvo, m, hoje, idade, ref, triagem, candidatos, todos, lista, separados, completos } =
      selecionar(d, estudo, o, cfg);
    const compararAmostra = (visitas) => {
      const validas = visitas.filter(a => a.i + h <= fim);
      return frequencia(validas.filter(a => a.hit).length, validas.length);
    };
    const { atingiram, noDia: noFim } = alvoNoDia(d, completos, m, h);
    const caminhos = completos.map((a) => ({
      i: a.i,
      valores: d.slice(a.i, a.i + h + 1).map((v) => (hoje.c * v.c) / d[a.i].c),
    }));
    const faixas = [];
    if (caminhos.length >= 5) {
      for (let k = 0; k <= h; k++) {
        const x = caminhos.map((a) => a.valores[k]).sort((a, b) => a - b);
        faixas.push([0.1, 0.25, 0.5, 0.75, 0.9].map((p) => interpolar(x, p)));
      }
    }
    const curva = km(lista);
    const datas = [0.25, 0.5, 0.75].map(
      (p) =>
        curva.find(
          (a) => a.exibir && a.p >= p && a.eventos > 0,
        )?.t ?? null,
    );
    const contagem = porQueda(completos, perda);
    return {
      h,
      alvo,
      m,
      hoje,
      idade,
      ref,
      triagem: modo === "sim" ? triagem : null,
      todos,
      lista,
      separados,
      completos,
      amostras: [compararAmostra(todos),compararAmostra(separados)],
      atingiram,
      noFim,
      caminhos,
      faixas,
      curva,
      datas,
      contagem,
      matriz: cfg.validacao || cfg.matriz === false ? [] : matriz(d, candidatos, unicos, cfg.alvoFixo, h),
    };
  }
  // Cortes espaçados por horizonte. A seleção da faixa também usa apenas o passado.
  function validar(d, o, h, C) {
    const linhas = [];
    for (let i = d.length - 1 - h; i >= 365 && linhas.length < 12; i -= h) {
      const treino = d.slice(0, i + 1),
        v = treino.at(-1);
      const op = { ...o, min: v.c * 0.9, max: v.c * 1.1, lado: "", regime: "" };
      const estudo = C.estudar(treino, op);
      const realizado = d[i + h].c;
      // Mesma seleção do projetor, sem construir os caminhos intermediários.
      const erro = (modo) => {
        const { completos } = selecionar(treino, estudo, op, { h, modo, base: v.c, limiar: 0.6 });
        if (completos.length < 5) return null;
        const finais = completos.map(a => (v.c * treino[a.i + h].c) / treino[a.i].c);
        return Math.abs(quantil(finais, 0.5) / realizado - 1);
      };
      linhas.push({
        t: v.t,
        geral: erro("all"),
        sim: erro("sim"),
        estavel: Math.abs(v.c / realizado - 1),
      });
    }
    return linhas;
  }
  function cortesComuns(linhas) {
    const pares = linhas.filter(a => Number.isFinite(a.geral) && Number.isFinite(a.sim));
    const geral = pares.filter(a => a.geral < a.sim).length;
    const sim = pares.filter(a => a.sim < a.geral).length;
    return {
      n: pares.length, geral, sim, empates: pares.length - geral - sim,
      erroGeral: media(pares.map(a => a.geral)),
      erroSim: media(pares.map(a => a.sim)),
    };
  }
  function compararErros(linhas, metodo) {
    const pares = linhas.filter(
      (a) => Number.isFinite(a[metodo]) && Number.isFinite(a.estavel),
    );
    const n = pares.length;
    const melhor = pares.filter((a) => a[metodo] < a.estavel).length;
    const igual = pares.filter((a) => a[metodo] === a.estavel).length;
    return {
      n, melhor, igual,
      modelo: media(pares.map((a) => a[metodo])),
      constante: media(pares.map((a) => a.estavel)),
    };
  }
  return {
    cortesComuns,
    avaliarFaixa,
    retornoAposQueda,
    alvoNoDia,
    tempoAteAlvo,
    compararErros,
    porQueda,
    media,
    quantil,
    km,
    evento,
    risco,
    analisar,
    separar,
    comparar,
    fatores,
    validar,
  };
})();
if (typeof module !== "undefined") module.exports = Projecao;
