function PainelCiclos({ $, fmt, pct, dt, iso, num, metric, visitaAtual, update, recortar }) {
  const P = Projecao,
    dia = Ciclos.dia;
  let aba = "hist",
    h = 180,
    total = 0,
    corte = 0,
    revelado = false,
    destaque = null,
    zoom = 1,
    ultima = null;
  const valor = (x) => (x == null ? "—" : fmt(+x.toPrecision(5)));
  const dtN = (v, k) => dt({ t: v.t + k * dia });
  const espera = (n) => (n == null ? "—" : valor(n) + " d");
  const classe = (t, c) => '<span class="' + c + '">' + t + "</span>";
  const tabela = (titulos, linhas) =>
    '<div class="scroll"><table><thead><tr>' +
    titulos.map((t) => "<th>" + t + "</th>").join("") +
    "</tr></thead><tbody>" +
    linhas
      .map(
        (l) => "<tr>" + l.map((c) => "<td>" + c + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>";
  const titulos = {
    proj: "Projeção de preço",
    sim: "Trajetórias semelhantes",
    risk: "Probabilidade e risco",
  };
  const hist = document.querySelector(".cp .history");
  // O estudo do presente fica só em memória e nunca entra no cálculo passado.
  let presente = null;
  const campos = [
    "gain", "gap", "side", "reg", "pool", "threshold", "minWeight", "loss", "count",
    "basis", "cost", "targetMode", "targetPrice", "min", "max",
  ];
  function guardarPresente() {
    return { h, valores: campos.map(id => $(id).value) };
  }
  const prazo = $("deadline");
  let inicio = null;
  if (prazo) prazo.onchange = () => {
    if (inicio === null) return;
    const dias = (prazo.valueAsNumber - inicio) / dia;
    if (!Number.isInteger(dias) || dias < 1 || dias > 1825) {
      prazo.value = iso({ t: inicio + h * dia });
      $("duration").textContent = "Escolha de 1 a 1.825 dias após o corte. Prazo mantido em " + h + " d.";
      return;
    }
    h = dias;
    destaque = null;
    layout();
    update();
  };
  function layout() {
    const basico = aba === "hist";
    const porPreco = !basico && $("targetMode").value === "price";
    $("targetModeField").hidden = basico;
    $("targetPriceField").hidden = !porPreco;
    $("gainField").hidden = porPreco;
    $("goals").hidden = porPreco;
    document
      .querySelectorAll("#views [data-view]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === aba));
    document
      .querySelectorAll(
        ".cp .central > :is(.controls,#readout,#plot,.dates,#visibleStats,.legend,#hint),#pick",
      )
      .forEach((el) => (el.hidden = !basico));
    hist.hidden = !basico;
    for (const id of ["future", "config", "analysis", "method"])
      $(id).hidden = basico;
    $("heading").textContent = titulos[aba] || "";
    $("costField").hidden = $("basis").value !== "user";
    $("loss").closest("label").hidden = aba !== "risk";
    $("similarField").hidden = $("pool").value !== "sim";
    $("weightField").hidden = $("similarField").hidden;
    $("thresholdLabel").textContent = $("threshold").value + "%";
    $("pool").disabled = aba === "sim";
    for (const b of $("horizons").children)
      b.setAttribute("aria-pressed", +b.dataset.days === h);
  }
  function mudar(nome) {
    aba = nome;
    destaque = null;
    if (aba === "sim") $("pool").value = "sim";
    layout();
    update();
  }
  $("views").onclick = (e) => {
    if (e.target.dataset.view) mudar(e.target.dataset.view);
  };
  $("horizons").innerHTML = [30, 90, 180, 365, 730, 1095, 1825]
    .map(
      (n, i) =>
        '<button data-days="' +
        n +
        '">' +
        ["30D", "90D", "6M", "1A", "2A", "3A", "5A"][i] +
        "</button>",
    )
    .join("");
  $("horizons").onclick = (e) => {
    if (e.target.dataset.days) {
      h = +e.target.dataset.days;
      destaque = null;
      layout();
      update();
    }
  };
  for (const id of ["loss", "pool", "basis", "threshold", "minWeight", "cost", "count", "targetMode", "targetPrice"])
    $(id).oninput = () => {
      destaque = null;
      layout();
      update();
    };
  function reset() {
    $("targetMode").value = "gain";
    $("targetPrice").value = "";
    $("basis").value = "last";
    $("cost").value = "";
    $("threshold").value = 60;
    $("minWeight").value = "0";
    $("pool").value = aba === "sim" ? "sim" : "all";
    $("count").value = "all";
    $("loss").value = "30%";
    zoom = 1;
    destaque = null;
    h = 180;
    layout();
  }
  function limpar() {
    $("weightNote").textContent = "";
    inicio = null;
    if (prazo) {
      prazo.disabled = true;
      $("duration").textContent = "";
    }
    ultima = null;
    for (const id of ["visual", "extra", "result", "analysis"])
      $(id).innerHTML = "";
  }
  function iniciar(d) {
    presente = null;
    total = corte = d.length;
    revelado = false;
    $("machine").disabled = total < 2;
    $("clockbox").hidden = true;
    $("machine").setAttribute("aria-expanded", false);
    if (total > 1) {
      $("cut").min = iso(d[0]);
      $("cut").max = iso(d.at(-2));
      $("cut").value = iso(d[Math.max(0, total - 366)]);
    }
    atualizarRelogio();
    reset();
  }
  function atualizarRelogio() {
    const ativo = corte < total;
    const data = Date.parse($("cut").min) + (corte - 1) * dia;
    const pendente = ativo && $("cut").valueAsNumber !== data;
    $("reveal").disabled = !ativo || (pendente && !revelado);
    $("reveal").textContent = revelado ? "Ocultar resultado" : "Revelar resultado";
    const estado = ativo
      ? "Corte em " + dt({ t: data }) + (revelado ? " · Resultado visível" : " · Futuro oculto")
      : "Estudo no presente";
    const aviso = !$("cut").validity.valid
      ? "Escolha uma data válida."
      : pendente || !ativo ? "Simular aplica a data e redefine a faixa para ±10%." : "";
    $("clockNote").textContent = estado + (aviso ? " · " + aviso : "");
  }
  $("cut").oninput = atualizarRelogio;
  $("machine").onclick = () => {
    if (corte < total) {
      $("cut").focus();
      return;
    }
    $("clockbox").hidden = !$("clockbox").hidden;
    $("machine").setAttribute("aria-expanded", !$("clockbox").hidden);
  };
  $("applyCut").onclick = () => {
    if (!$("cut").value || !$("cut").checkValidity()) {
      $("cut").reportValidity();
      return;
    }
    const n =
      1 + Math.round(($("cut").valueAsNumber - Date.parse($("cut").min)) / dia);
    if (n < 1 || n >= total) return;
    if (corte === total) presente = guardarPresente();
    corte = n;
    revelado = false;
    atualizarRelogio();
    aba = "proj";
    // Descartar preços específicos do presente, mantendo o prazo em dias.
    if ($("targetMode").value === "price" || !$("gain").checkValidity() || !num("gain"))
      $("gain").value = 100;
    if (!$("gap").checkValidity() || !num("gap")) $("gap").value = 30;
    $("basis").value = "last";
    $("cost").value = "";
    $("targetMode").value = "gain";
    $("targetPrice").value = "";
    destaque = null;
    layout();
    recortar(n, "corte");
  };
  $("today").onclick = () => {
    corte = total;
    revelado = false;
    $("clockbox").hidden = true;
    $("machine").setAttribute("aria-expanded", false);
    atualizarRelogio();
    if (!presente) return;
    h = presente.h;
    campos.forEach((id, i) => { $(id).value = presente.valores[i]; });
    presente = null;
    destaque = null;
    if (aba === "sim" && $("pool").value !== "sim") aba = "proj";
    layout();
    recortar(total, "presente");
  };
  $("reveal").onclick = () => {
    revelado = !revelado;
    atualizarRelogio();
    mudar("proj");
  };
  function render(d, estudo, o, original) {
    if (aba === "hist") {
      limpar();
      return;
    }
    limpar();
    if (prazo) {
      inicio = d.at(-1).t;
      prazo.disabled = false;
      prazo.min = iso({t: inicio + dia});
      prazo.max = iso({t: inicio + 1825 * dia});
      prazo.value = iso({t: inicio + h * dia});
      $("duration").textContent = "De " + dt(d.at(-1)) + " · " + h + (h === 1 ? " dia" : " dias");
    }
    const hoje = d.at(-1),
      base =
        $("basis").value === "user"
          ? num("cost")
          : $("basis").value === "entry"
            ? estudo.atual?.preco
            : hoje.c;
    function erro(txt) {
      $("summary").textContent = "—";
      $("visual").textContent = txt;
    }
    if (!(base > 0 && Number.isFinite(base * o.mult)))
      return erro(
        $("basis").value === "entry"
          ? "Sem visita ativa. Use o último fechamento ou informe sua compra."
          : "Informe um preço de compra positivo.",
      );
    const alvoFixo = $("targetMode").value === "price" ? num("targetPrice") : null;
    if (alvoFixo !== null) {
      const preco = alvoFixo;
      if (!Number.isFinite(preco) || preco <= Math.max(hoje.c,base) ||
          !Number.isFinite(preco / base)) {
        return erro("Informe um alvo em USDT acima do fechamento e da referência (" +
          fmt(Math.max(hoje.c,base)) + " USDT).");
      }
      o = { ...o, mult: preco / base };
      // Os casos de entrada exigem o primeiro acerto para o múltiplo escolhido.
      if ($("basis").value === "entry") estudo = Ciclos.estudar(d,o);
    }
    if (base * o.mult <= hoje.c)
      return erro(
        "O fechamento já alcançou esse alvo. Aumente a meta ou troque a referência.",
      );
    if (
      $("basis").value === "entry" &&
      d.slice(estudo.atual.i).some((v) => v.c >= (alvoFixo ?? base * o.mult))
    )
      return erro(
        "Esta visita já atingiu a meta. Use o último fechamento para estudar um novo alvo.",
      );
    const cfg = {
      matriz: aba === "risk",
      h,
      base,
      alvoFixo,
      entrada: $("basis").value === "entry",
      perda: parseInt($("loss").value) / 100,
      modo: $("pool").value,
      limiar: num("threshold") / 100,
      cobertura: num("minWeight"),
      unicos: $("count").value === "distinct",
    };
    const r = P.analisar(d, estudo, o, cfg);
    if (cfg.modo === "sim") {
      const teto = P.comparar(r.ref, r.ref).peso;
      $("weightNote").textContent = "Peso disponível no corte · " + teto + "%" +
        (cfg.cobertura > teto ? ". Reduza a cobertura para incluir casos." : "");
    }
    if (!r.lista.some(a => a.i === destaque)) destaque = null;
    const real = revelado ? original.slice(corte - 1, corte + h) : [];
    ultima = { d, r, real };
    const n = r.completos.length;
    const tempos = P.tempoAteAlvo(r.completos);
    const proporcao = (k) =>
      n ? k + "/" + n + (n >= 5 ? " · " + pct(k / n) : "") : "—";
    const metricas =
      metric("Referência", valor(base)) +
      metric("Alta necessária", pct(r.m - 1)) +
      metric("Horizonte", h + " d") +
      visitaAtual(d, estudo);
    $("summary").innerHTML =
      '<div><strong class="gold">' +
      fmt(r.alvo) +
      "</strong><small>Alvo em USDT · " +
      valor(o.mult) +
      "×</small>" +
      metricas +
      "<hr><h3>Amostra no corte</h3>" +
      metric("Visitas elegíveis", r.todos.length) +
      metric("Sem sobreposição", r.separados.length) +
      metric("Janelas completas", n) +
      "<hr><h3>Fechamento no alvo ou acima</h3>" +
      metric("Até " + h + " d", proporcao(r.atingiram)) +
      metric("No dia " + h, proporcao(r.noFim)) +
      (r.atingiram > r.noFim
        ? "<small>Casos que atingiram a meta e terminaram abaixo dela · " +
          (r.atingiram - r.noFim) + "</small>"
        : "") +
      '<hr><h3>Efeito da sobreposição</h3><small>Acertos até ' + h + ' d · prazos completos</small>' +
      r.amostras.map(({k,n,lo,hi},i) =>
        metric(i ? "Separadas" : "Todas", n ? k+"/"+n+(n>=5?" · "+pct(k/n):"") : "—") +
        (n>=5 ? "<small>Wilson 95% · "+pct(lo)+" a "+pct(hi)+"</small>" : "")
      ).join("") +
      '<p>Períodos separados ainda podem compartilhar o mesmo ciclo de mercado. Os intervalos são aproximados.</p>' +
      "</div><div><h3>Tempo até o primeiro acerto</h3>" +
      (tempos.n
        ? metric("Média", espera(tempos.media)) +
          metric("Mediana", espera(tempos.mediana)) +
          "<small>Só os acertos em janelas completas · " + tempos.n + " de " + n +
          ". O tempo começa na data de comparação.</small>"
        : "<small>" + (n ? "Nenhum acerto no prazo." : "Sem janelas completas.") + "</small>") +
      "<h3>Datas estimadas até o alvo</h3>" +
      r.datas
        .map((t, i) =>
          metric(["25%", "50%", "75%"][i], t === null ? "—" : dtN(hoje, t)),
        )
        .join("") +
      "<small>Kaplan–Meier · datas indicativas</small><h3>Até o alvo ou o prazo</h3>" +
      metric(
        "Queda média",
        n ? pct(P.media(r.completos.map((a) => a.queda))) : "—",
      ) +
      metric(
        "Dias abaixo da base",
        n ? espera(P.media(r.completos.map((a) => a.neg))) : "—",
      ) +
      '<p class="gold">' +
      (r.separados.length < 10 ? "Poucas janelas sem sobreposição. " : "") +
      "Uma mesma alta pode explicar várias visitas.</p></div>";
    if (aba === "risk") risco(r, cfg, d);
    else {
      grafico();
      $("extra").innerHTML =
        "<p>" +
        n +
        " trajetórias completas até " +
        dtN(hoje, h) +
        " · " +
        (n < 5
          ? "Amostra insuficiente para percentis. Tente um prazo menor ou amplie a faixa."
          : "Faixas históricas por dia. O preço final pode ficar abaixo do alvo mesmo após atingi-lo.") +
        "</p>";
      if (aba === "sim") semelhantes(r, d);
      else projecao(r, d, real, cfg, o);
    }
    if (real.length > 1) {
      const fim = real.length - 1,
        a = P.evento(real, 0, r.m, fim);
      const med = r.faixas[fim]?.[2], parcial = fim < h;
      const faixa = P.avaliarFaixa(r.faixas, real);
      $("result").innerHTML =
        (parcial
          ? '<h3 class="gold">Resultado parcial · ' + fim + " de " + h + " dias</h3>" +
            "<small>Dados até " + dt(real.at(-1)) + " · Prazo até " + dtN(hoje, h) + "</small>"
          : "<h3>Resultado observado · " + dt(real.at(-1)) + "</h3>") +
        metric(
          "Realizado em " + fim + " d",
          valor(real.at(-1).c) + " USDT · " + pct(real.at(-1).c / hoje.c - 1),
        ) +
        metric(
          "Primeiro fechamento no alvo",
          a.hit ? dtN(hoje, a.tempo) : parcial ? "Em aberto" : "Não atingido no prazo",
        ) +
        metric("Queda até o alvo ou fim", pct(a.queda)) +
        (med
          ? metric(
              parcial ? "Erro da mediana no dia " + fim : "Erro absoluto da mediana",
              pct(Math.abs(med / real.at(-1).c - 1)),
            )
          : "");
      if (faixa) {
        $("result").insertAdjacentHTML("beforeend",
          '<details id="observedBand"><summary>Faixa P25–P75 · ' + faixa.dentro +
          " de " + faixa.dias + " fechamentos dentro</summary>" +
          metric("Abaixo de P25", faixa.abaixo) +
          metric("Entre P25 e P75", faixa.dentro) +
          metric("Acima de P75", faixa.acima) +
          "<small>Cada fechamento após o corte é comparado com a faixa daquele dia, incluindo os limites. A contagem descreve uma única trajetória.</small></details>");
      }
      $("result").insertAdjacentHTML(
        "beforeend",
        '<button id="walk">Validar em outros cortes anteriores</button><div id="validation"></div>',
      );
      $("walk").onclick = () => {
        const linhas = P.validar(d, o, h, Ciclos);
        const comuns = P.cortesComuns(linhas);
        const confronto = comuns.n
          ? metric("Cortes em comum", comuns.n + " de " + linhas.length) +
            metric("Erro médio · geral", pct(comuns.erroGeral)) +
            metric("Erro médio · semelhantes", pct(comuns.erroSim)) +
            "<small>Menor erro por corte · geral " + comuns.geral + " · semelhantes " +
            comuns.sim + " · empates " + comuns.empates + ". Comparação antes do arredondamento.</small>"
          : "<small>Nenhum corte com estimativa dos dois métodos neste prazo.</small>";
        const erro = (x) => (x === null ? "—" : pct(x));
        const resumo = ["geral", "sim"].map((metodo) => {
          const a = P.compararErros(linhas, metodo);
          return [
            metodo === "geral" ? "Mediana geral" : "Semelhantes",
            a.n + " de " + linhas.length,
            erro(a.modelo),
            erro(a.constante),
            a.n ? a.melhor + " de " + a.n : "—",
            a.n ? a.igual : "—",
          ];
        });
        $("validation").innerHTML =
          (linhas.length
            ? "<h3>Erro médio nos mesmos cortes</h3>" +
              tabela(
                ["Método", "Cobertura", "Método · erro", "Preço constante · erro", "Errou menos", "Empates"],
                resumo,
              ) +
              "<small>Cada linha compara o método com manter o preço inicial apenas nas datas em que ambos têm resultado. As datas podem variar entre as linhas.</small>" +
              "<h3>Geral e semelhantes nas mesmas datas</h3>" + confronto
            : "") +
          "<p>Erro absoluto percentual do preço final em até 12 cortes anteriores, separados por " +
          h +
          " dias. Menor é melhor. Faixa de ±10% em cada corte, todas as visitas, similaridade mínima de 60%. Traço indica menos de cinco casos completos.</p>" +
          (linhas.length
            ? tabela(
                ["Corte", "Preço constante", "Mediana geral", "Semelhantes"],
                linhas.map((a) => [
                  dt(a),
                  erro(a.estavel),
                  erro(a.geral),
                  erro(a.sim),
                ]),
              )
            : "Histórico curto para este prazo.");
      };
    }
  }
  function exportarCaminhos(r, d, real, cfg, o) {
    const par = $("pair").textContent;
    const amostra = $("pool").selectedOptions[0].textContent;
    const colunas = [
      "Par", "Corte UTC", "Dia", "Data UTC", "USDT no corte", "Alvo USDT",
      "Faixa mínima", "Faixa máxima", "Dias fora", "Direção", "BTC na entrada",
      "Amostra", "Similaridade mínima (%)", "Sem sobreposição", "Janelas completas",
      "P10", "P25", "Mediana", "P75", "P90", "Cobertura mínima (%)",
      ...r.caminhos.map((a) => "Trajetória de " + iso(d[a.i])),
      "Primeiros acertos no dia", "Acertos até o dia", "Fechamentos no alvo ou acima no dia",
    ];
    if (real.length) colunas.push("Realizado USDT");
    const linhas = [colunas.join(";")];
    let anteriores = 0;
    for (let k = 0; k <= r.h; k++) {
      const faixa = r.faixas[k] ? [...r.faixas[k]] : Array(5).fill("");
      if (r.completos.length < 10) faixa[0] = faixa[4] = "";
      const linha = [
        par, iso(r.hoje), k, iso({t:r.hoje.t + k * dia}), r.hoje.c, r.alvo,
        o.min, o.max, o.gap, o.lado || "Ambas", o.regime || "Todos",
        amostra, cfg.modo === "sim" ? cfg.limiar * 100 : "",
        cfg.unicos ? "Sim" : "Não", r.completos.length,
        ...faixa, cfg.modo === "sim" ? cfg.cobertura : "", ...r.caminhos.map((a) => a.valores[k]),
      ];
      if (k > 0 && r.completos.length) {
        const { atingiram, noDia } = P.alvoNoDia(d, r.completos, r.m, k);
        linha.push(atingiram - anteriores, atingiram, noDia);
        anteriores = atingiram;
      } else {
        linha.push("", "", "");
      }
      if (real.length) linha.push(real[k]?.c ?? "");
      linhas.push(linha.map((v) => typeof v === "number" ? fmt(v) : v).join(";"));
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff", linhas.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }));
    link.download = "Atlas-Projecao-" + par.split("/")[0] + "-" + iso(r.hoje) + "-" + r.h + "d.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  function projecao(r, d, real, cfg, o) {
    const prazos = [
      ...new Set([30, 90, 180, 365, 730, 1095, h].filter((n) => n <= h)),
    ];
    $("analysis").innerHTML =
      '<div class="spread"><h2>Preço no fim de cada prazo · USDT</h2><button id="exportPaths">Baixar trajetórias diárias ↓ CSV</button></div><p>O CSV inclui cada trajetória em USDT, primeiros acertos, acertos acumulados e fechamentos no alvo ou acima. As contagens usam as mesmas janelas completas em todos os dias.</p>' +
      (r.faixas.length
        ? tabela(
            ["Data", "Dias", "P10", "P25", "Mediana", "P75", "P90"],
            prazos.map((k) => [
              dtN(r.hoje, k),
              k,
              ...r.faixas[k].map((x, i) =>
                r.completos.length < 10 && (i === 0 || i === 4)
                  ? "—"
                  : valor(x),
              ),
            ]),
          )
        : "<small>São necessárias cinco janelas completas. Veja os casos disponíveis na aba Semelhantes.</small>");
    $("exportPaths").disabled = !r.caminhos.length;
    $("exportPaths").onclick = () => exportarCaminhos(r, d, real, cfg, o);
    const linhas = r.lista.map(a => {
      const prazo = Math.min(h,d.length-1-a.i);
      const retorno = d[a.i+prazo].c / d[a.i].c - 1;
      return [
        '<button data-case="' + a.i + '" aria-pressed="' + (destaque===a.i) + '">' + dt(d[a.i]) + ' ↗</button>',
        dt(d[a.i+prazo]), prazo === h ? "Completa" : "Parcial · " + prazo + " d",
        pct(retorno), valor(r.hoje.c * (1 + retorno)), pct(a.queda),
        a.hit ? espera(a.tempo) : prazo < h ? "Em aberto" : "Não atingiu",
      ];
    });
    if (linhas.length) $("analysis").insertAdjacentHTML("beforeend",
      '<details id="paths"><summary>Ver as ' + linhas.length + ' trajetórias do estudo</summary>' +
      '<p>Selecione uma data para sobrepor o caminho ao gráfico. Cada retorno parte do fechamento no corte. Casos parciais terminam no último dado disponível e ficam fora dos percentis. A queda vai até o alvo ou o fim da observação.</p>' +
      '<button data-case="-1">Remover destaque</button>' +
      tabela(["Início","Fim","Janela","Retorno","Final · USDT","Queda","Até o alvo"],linhas) + '</details>');
  }
  function semelhantes(r, d) {
    const t = r.triagem;
    const etapas = [
      ["Visitas anteriores após filtros de entrada", t.anteriores],
      ["Na faixa no dia equivalente e com seguimento", t.naFaixa],
      ["Com a cobertura exigida", t.cobertura],
      ["Com a similaridade exigida", t.similares],
      ["Elegíveis para a meta escolhida", r.todos.length],
      ["Após a regra de sobreposição", r.lista.length],
      ["Com " + h + " dias completos", r.completos.length],
    ];
    const funil = etapas.map(([nome, n], i) => [
      nome, n, i ? etapas[i - 1][1] - n : "—",
    ]);
    const linhas = r.lista
      .slice()
      .sort((a, b) => b.score - a.score)
      .map((a) => [
        '<button data-case="' + a.i + '">' + dt(d[a.i]) + " ↗</button>",
        pct(a.score),
        a.peso + "%",
        valor(d[a.i].c),
        d[a.i].btc,
        a.perfil[4],
        pct(a.perfil[1]),
        a.perfil[5] ?? "—",
        a.i + h < d.length ? pct(d[a.i + h].c / d[a.i].c - 1) : "Parcial",
        a.hit ? espera(a.tempo) : "—",
      ]);
    $("analysis").innerHTML =
      '<div class="spread"><h2>Casos ordenados por similaridade</h2><button data-case="-1">Mostrar todos</button></div><p>Comparação após ' +
      r.idade +
      " dias. Similaridade mede proximidade, não chance de lucro. Cobertura indica o peso dos dados disponíveis. Clique em uma data para destacar o caminho.</p>" +
      '<details id="selection"' + (r.lista.length ? "" : " open") + '><summary>Como a amostra foi selecionada · ' +
      r.completos.length + " de " + t.anteriores + " visitas anteriores com prazo completo</summary>" +
      tabela(["Etapa", "Restam", "Excluídas nesta etapa"], funil) +
      "<small>Cada visita sai na primeira condição que falha. As parciais aparecem nos caminhos e ficam fora dos percentis.</small></details>" +
      tabela(
        [
          "Data",
          "Similaridade",
          "Cobertura",
          "Preço",
          "BTC",
          "Dias na faixa",
          "Do topo",
          "Medo",
          "Retorno",
          "Até o alvo",
        ],
        linhas,
      );
    $("extra").innerHTML +=
      "<small>No corte · " +
      r.hoje.btc +
      " no BTC · " +
      pct(r.ref[1]) +
      " da máxima · Medo e Ganância " +
      (r.ref[5] ?? "indisponível") +
      '</small><div id="fatores"></div>';
    detalharCaso(r, d);
  }
  function detalharCaso(r, d) {
    const caso = r.lista.find(a => a.i === destaque);
    const destino = $("fatores");
    if (!caso) {
      destino.textContent = r.lista.length
        ? "Escolha uma data na tabela para conferir os oito fatores."
        : "Nenhum caso com estes filtros. Reduza a cobertura ou a similaridade mínima, ou amplie a faixa.";
      return;
    }
    const nomes = ["Preço · USDT", "Distância do topo", "Regime BTC", "Retorno em 30 dias",
      "Dias na faixa", "Medo e Ganância", "Volatilidade diária", "Volume relativo"];
    function exibir(x, i) {
      if (x == null) return "—";
      if (i === 3) return pct(Math.expm1(x));
      if (i === 1 || i === 6) return pct(x);
      if (i === 7) return valor(x) + "×";
      return i === 0 ? valor(x) : x;
    }
    const linhas = P.fatores(r.ref, caso.perfil).map((f,i) => [
      nomes[i], exibir(r.ref[i], i), exibir(caso.perfil[i], i),
      f.proximidade === null ? "—" : pct(f.peso / caso.peso),
      f.proximidade === null ? "—" : pct(f.proximidade),
      f.proximidade === null ? "—" : pct(f.proximidade * f.peso / caso.peso),
    ]);
    destino.innerHTML = "<h3>Como chegamos a " + pct(caso.score) + " de similaridade</h3>" +
      tabela(["Fator", dt(r.hoje), dt(d[caso.i]), "Peso efetivo", "Proximidade", "Contribuição"], linhas) +
      "<small>Fatores sem dados ficam fora da conta. A soma das contribuições dá a nota, sujeita a arredondamento. Volume relativo compara o dia à média de até 31 dias.</small>";
  }
  $("analysis").onclick = (e) => {
    if (e.target.dataset.case === undefined || !ultima) return;
    destaque = +e.target.dataset.case < 0 ? null : +e.target.dataset.case;
    grafico();
    if (aba === "sim") detalharCaso(ultima.r, ultima.d);
    else {
      $("analysis").querySelectorAll("tbody [data-case]").forEach(b=>
        b.setAttribute("aria-pressed", +b.dataset.case === destaque));
    }
    $("visual").scrollIntoView({ block: "center" });
  };
  function risco(r, cfg, d) {
    const n = r.completos.length;
    const volta = P.retornoAposQueda(d, r.completos, cfg.perda);
    const total = volta.casos.length;
    const recuperacao = total
      ? metric("Voltaram à base", volta.voltaram + " / " + total) +
        metric("Voltaram sem atingir o alvo", volta.voltaram - r.contagem.recuperou) +
        metric("Sem retorno no prazo", total - volta.voltaram) +
        metric("Mediana entre retornos", espera(volta.mediana)) +
        "<small>Da primeira mínima no limite até o primeiro fechamento no preço inicial da trajetória ou acima. Zero dias indica volta no mesmo candle. O prazo continua a contar do início da trajetória.</small>" +
        '<details id="recoveries"><summary>Conferir datas das recuperações</summary>' +
        tabela(["Início", "Queda", "Volta à base", "Espera", "Alvo"], volta.casos.map(a => [
          dt(d[a.i]), dt(d[a.queda]), a.volta === null ? "Sem retorno" : dt(d[a.volta]),
          a.volta === null ? "—" : espera(a.volta - a.queda),
          a.alvo === null ? "—" : dt(d[a.alvo]),
        ])) + "</details>"
      : "<small>" + (n ? "Nenhuma janela completa caiu até esse nível antes do alvo ou do prazo." : "Sem janelas completas.") + "</small>";
    const riscos = [10, 20, 30, 40, 50].map((nivel) => {
      const perda = nivel / 100;
      const a = P.porQueda(r.completos, perda);
      return [
        '<button data-loss="' + nivel + '" aria-pressed="' + (perda === cfg.perda) + '">−' + nivel + '%</button>',
        valor(r.hoje.c * (1 - perda)),
        n ? a.perda : "—",
        n ? a.alvo : "—",
        n ? a.nenhum : "—",
        a.perda ? a.recuperou + " / " + a.perda : "—",
      ];
    });
    $("visual").innerHTML =
      "<h3>O que veio primeiro em " +
      h +
      " dias?</h3>" +
      ["alvo", "perda", "nenhum"]
        .map(
          (k, i) =>
            metric(
              [
                "Fechamento no alvo",
                "Queda de " + pct(cfg.perda),
                "Nenhum dos dois",
              ][i],
              n ? r.contagem[k] + " / " + n : "—",
            ) +
            '<div class="track"><i style="width:' +
            (n ? (100 * r.contagem[k]) / n : 0) +
            "%;background:" +
            ["#2ec785", "#f0556a", "#8795b3"][i] +
            '"></i></div>',
        )
        .join("") +
      "<h3>Quanto caiu antes de atingir o alvo?</h3>" +
      tabela(["Queda", "USDT", "Queda antes", "Alvo antes", "Nenhum", "Depois no alvo"], riscos) +
      "<small>A última coluna mostra quantas das visitas que caíram primeiro ainda fecharam no alvo dentro do prazo. A mínima do dia conta antes do fechamento. Selecione uma queda para atualizar o gráfico acima.</small>" +
      "<h3>Recuperação após queda de " + pct(cfg.perda) + "</h3>" + recuperacao +
      "<h3>Incidência acumulada · Kaplan–Meier</h3>" +
      curva(r);
    $("visual").querySelectorAll("[data-loss]").forEach((b) => {
      b.onclick = () => {
        $("loss").value = b.dataset.loss + "%";
        update();
      };
    });
    $("extra").innerHTML =
      "<small>Em observação conta as visitas no início do dia. Sem alvo conta os acompanhamentos encerrados naquele dia por fim do prazo ou do histórico. A curva exige cinco visitas iniciais e pelo menos três em observação.</small>";
    $("analysis").innerHTML =
      "<h2>Frequência de valorização desde o corte</h2><p>Base de todas as metas · " + valor(r.hoje.c) + " USDT. A matriz inclui visitas que já tinham atingido uma meta anterior. Selecione uma célula para usar o fechamento do corte como referência.</p><small>Acertos / janelas completas · intervalo de Wilson de 95% a partir de cinco casos.</small>" +
      tabela(
        ["Meta", ...r.matriz[0].celulas.map(c => c.h === h
          ? '<span class="gold" aria-current="true">' + h + " d</span>"
          : c.h + " d")],
        r.matriz.map(({ m, celulas, fixo }) => [
          fixo ? '<span class="gold">' + fmt(r.alvo) + " USDT</span><br>+" + pct(m - 1)
            : "+" + Math.round((m - 1) * 100) + "%",
          ...celulas.map((c) =>
            !c.n
              ? "—"
              : '<button aria-pressed="' + (c.h === h && $("basis").value === "last" &&
                  Math.abs(m - r.m) <= Number.EPSILON * m) +
                '" title="' + fmt(fixo ? r.alvo : r.hoje.c * m) + ' USDT em até ' + c.h +
                ' dias" ' + (fixo ? 'data-fixed="true" ' : '') + 'data-m="' +
                m +
                '" data-h="' +
                c.h +
                '" style="background:rgba(63,121,232,' +
                (0.09 + (0.38 * c.k) / c.n) +
                ')">' +
                c.k +
                "/" +
                c.n +
                (c.n >= 5
                  ? " · " +
                    pct(c.k / c.n) +
                    "<br><small>" +
                    pct(c.lo) +
                    " – " +
                    pct(c.hi) +
                    "</small>"
                  : "") +
                "</button>",
          ),
        ]),
      );
    $("analysis")
      .querySelectorAll("[data-m]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const scroll = b.closest(".scroll");
            const esquerda = scroll.scrollLeft;
            h = +b.dataset.h;
            $("targetMode").value = b.dataset.fixed ? "price" : "gain";
            $("basis").value = "last";
            if (!b.dataset.fixed) $("gain").value = (+b.dataset.m - 1) * 100;
            layout();
            update();
            const ativa = $("analysis").querySelector('[data-m][aria-pressed="true"]');
            if (ativa) {
              ativa.closest(".scroll").scrollLeft = esquerda;
              ativa.focus({ preventScroll: true });
              ativa.scrollIntoView({ block: "nearest", inline: "nearest" });
            }
          }),
      );
  }
  function curva(r) {
    if (!r.curva.length) return "<p>Nenhum caso elegível.</p>";
    const pontos = r.curva.filter((a) => a.exibir);
    const ultimo = pontos.at(-1);
    const aviso = !ultimo
      ? "Menos de cinco visitas. Veja as contagens por dia."
      : pontos.length < r.curva.length
        ? "Curva até o dia " + ultimo.t + ". Restaram menos de três visitas em observação."
        : "";
    let path = "M45 170";
    for (const a of pontos)
      path += "H" + (45 + (505 * a.t) / h) + "V" + (170 - 145 * a.p);
    const svg =
      ultimo
        ? '<svg viewBox="0 0 590 200"><path stroke="#334158" d="M45 25H550M45 97H550M45 170H550"/><path fill="none" stroke="#79a7ff" stroke-width="3" d="' +
          path +
          '"/><text x="0" y="30">100%</text><text x="6" y="101">50%</text><text x="15" y="173">0%</text><text x="45" y="192">0 d</text><text x="510" y="192">' +
          h +
          " d</text></svg>"
        : "";
    return (
      svg +
      (aviso ? '<p class="gold">' + aviso + '</p>' : '') +
      tabela(
        ["Dia", "Em observação", "Alvos", "Sem alvo", "Acumulada"],
        r.curva.map((a) => [
          a.t,
          a.risco,
          a.eventos,
          a.encerrados,
          a.exibir ? pct(a.p) : "—",
        ]),
      )
    );
  }
  function grafico() {
    if (!ultima || aba === "risk") return;
    const { d, r, real } = ultima;
    const box = $("visual"),
      w = Math.max(300, box.clientWidth),
      height = Math.min(530, Math.max(330, w * 0.57)),
      bottom = height - 34,
      right = w - 64;
    const back = Math.min(
      d.length - 1,
      Math.round(Math.min(365, h * 0.72) * zoom),
    );
    const hist = d.slice(-back - 1).map((v) => v.c),
      realizado = real.map((v) => v.c);
    const x = (k) => 8 + ((k + back) * (right - 8)) / (back + h);
    const show = r.faixas.length > 0 && aba === "proj",
      outer = r.completos.length >= 10;
    const exemplos = r.lista
      .filter((a) => destaque == null || a.i === destaque)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((a) => ({
        i: a.i,
        path: d.slice(a.i, a.i + h + 1).map((v) => (r.hoje.c * v.c) / d[a.i].c),
      }));
    const valores = show
      ? r.faixas.flatMap((v) => (outer ? v : v.slice(1, 4)))
      : exemplos.flatMap((a) => a.path);
    const sobreposto = show && destaque != null ? exemplos[0] : null;
    if (sobreposto) valores.push(...sobreposto.path);
    const ext = [...hist, ...realizado, ...valores, r.alvo].map(Math.log);
    const hi = Math.max(...ext),
      lo = Math.min(...ext),
      y = (v) =>
        40 + ((hi - Math.log(v)) * (bottom - 54)) / Math.max(hi - lo, 0.00001);
    const label = (xx, yy, t, color = "#9caac0", anchor = "start") =>
      '<text x="' +
      xx +
      '" y="' +
      yy +
      '" text-anchor="' +
      anchor +
      '" fill="' +
      color +
      '">' +
      t +
      "</text>";
    const pts = (a, start = 0) =>
      a.map((v, i) => x(i + start).toFixed(2) + "," + y(v).toFixed(2));
    const line = (a, start, c, stroke, dash = "") =>
      '<polyline fill="none" stroke="' +
      c +
      '" stroke-width="' +
      stroke +
      '" stroke-dasharray="' +
      dash +
      '" points="' +
      pts(a, start).join(" ") +
      '"/>';
    let s =
      '<rect x="' +
      x(0) +
      '" y="26" width="' +
      (right - x(0)) +
      '" height="' +
      (bottom - 26) +
      '" fill="#4e83ec0c"/>';
    for (let i = 0; i <= 5; i++) {
      const v = Math.exp(lo + ((hi - lo) * i) / 5);
      s +=
        '<path d="M8 ' +
        y(v) +
        "H" +
        right +
        '" stroke="#253145"/>' +
        label(right + 5, y(v) + 4, valor(v));
    }
    if (show) {
      const q = (i) => r.faixas.map((v) => v[i]);
      const area = (a, b, fill) =>
        '<polygon fill="' +
        fill +
        '" points="' +
        pts(q(a))
          .concat(pts(q(b)).reverse())
          .join(" ") +
        '"/>';
      if (outer) s += area(0, 4, "#6399ff18");
      s +=
        area(1, 3, "#629bff32") +
        line(q(1), 0, "#fa8495", 1.4, "5 4") +
        line(q(3), 0, "#3ed69c", 1.4, "5 4") +
        line(q(2), 0, "#79afff", 2.4);
      if (sobreposto) s += line(sobreposto.path, 0, "#d7a5ff", 2);
    } else
      exemplos.forEach(
        (a, i) =>
          (s += line(
            a.path,
            0,
            ["#73a9ff", "#54d2b4", "#bb93ff", "#f68d9d", "#b8c5e3", "#baba72"][
              i % 6
            ],
            destaque == null ? 1.4 : 2.5,
          )),
      );
    s += line(hist, -back, "#e3edf8", 1.8) + line(realizado, 0, "#ffb053", 2.4);
    s +=
      '<path stroke="#f5b942" stroke-dasharray="5 5" d="M8 ' +
      y(r.alvo) +
      "H" +
      right +
      '"/>' +
      label(
        right - 3,
        y(r.alvo) - 5,
        "Alvo " + valor(r.alvo),
        "#ffcf68",
        "end",
      );
    s +=
      '<path d="M' +
      x(0) +
      " 24V" +
      bottom +
      '" stroke="#92a2bf" stroke-dasharray="3 4"/>' +
      label(x(0), 16, "CORTE", "#cedafa", x(0) < 38 ? "start" : "middle") +
      '<circle cx="' +
      x(0) +
      '" cy="' +
      y(r.hoje.c) +
      '" r="4" fill="#fff"/>';
    if (show)
      r.datas.forEach((t, i) => {
        if (t != null)
          s +=
            '<path stroke="#8fbcff" opacity=".6" stroke-dasharray="2 4" d="M' +
            x(t) +
            " 25V" +
            bottom +
            '"/>' +
            label(
              x(t),
              12 + i * 11,
              ["25%", "50%", "75%"][i],
              "#9ec4ff",
              "middle",
            );
      });
    // Datas em fonte monoespaçada ocupam cerca de 66 px. Reserve espaço
    // para as duas pontas antes de incluir datas auxiliares.
    const curto = right - x(0) < 115;
    const ancora = curto ? "end" : x(0) < 46 ? "start" : "middle";
    s += label(x(0), height - 9, dt(r.hoje), "#c3cfe6", ancora) +
      label(curto ? w - 5 : right, height - 9, dtN(r.hoje, h), "#c3cfe6", "end");
    if (x(0) > (curto ? 160 : 125)) s += label(8, height - 9, dtN(r.hoje, -back));
    const meio = Math.floor(h / 2);
    if (x(meio) - x(0) > (ancora === "start" ? 115 : 80) && right - x(meio) > 115)
      s += label(
        x(meio),
        height - 9,
        dtN(r.hoje, meio),
        "#9caac0",
        "middle",
      );
    box.innerHTML =
      '<div class="spread"><small>USDT · Escala logarítmica</small><div class="bar">' +
      '<button id="less" aria-label="Reduzir zoom" title="Mostrar mais histórico">−</button>' +
      '<button id="more" aria-label="Aumentar zoom" title="Mostrar menos histórico">+</button>' +
      '<button id="resetZoom">Restaurar zoom</button>' +
      '<button id="full" aria-label="Alternar tela cheia" title="Alternar tela cheia">⛶</button></div></div>' +
      '<svg role="img" aria-label="Histórico e trajetórias a partir do corte" viewBox="0 0 ' +
      w +
      " " +
      height +
      '">' +
      s +
      '<path id="guide" stroke="#a1acc4" stroke-dasharray="2 4"/><circle id="dot" r="4" fill="#9ac4ff" stroke="#07101f"/></svg>' +
      '<input type="range" id="dayCursor" step="1" aria-label="Dia no gráfico" aria-describedby="cursor">' +
      '<div id="cursor"></div><small id="dayHits"></small><div class="bar keys">━ Histórico ' +
      (show
        ? '<span class="down">┄ P25</span><span class="blue">━ Mediana</span><span class="up">┄ P75</span>' +
          (outer ? " · P10–90" : "")
        : " · " + exemplos.length + " caminhos, inclusive parciais") +
      (real.length ? ' <span class="gold">━ Realizado</span>' : "") +
      "</div>";
    if (show)
      box.insertAdjacentHTML(
        "beforeend",
        '<div class="scenarios">' +
          [1, 2, 3]
            .map(
              (i) =>
                "<div><small>" +
                ["Adverso · P25", "Central · P50", "Otimista · P75"][i - 1] +
                '</small><b class="' +
                ["down", "blue", "up"][i - 1] +
                '">' +
                valor(r.faixas[h][i]) +
                "</b><small>" +
                pct(r.faixas[h][i] / r.hoje.c - 1) +
                "</small></div>",
            )
            .join("") +
          "</div>",
      );
    if (destaque != null && exemplos.length)
      box.insertAdjacentHTML(
        "beforeend",
        "<p>" + (show ? '<span style="color:#d7a5ff">━ </span>' : "") + "Trajetória a partir de " +
          dt(d[destaque]) +
          " · " +
          (exemplos[0].path.length - 1) +
          " dias observados</p>",
      );
    const controle = $("dayCursor");
    controle.min = -back;
    controle.max = h;
    const individual = !show && exemplos.length === 1 ? exemplos[0] : null;
    const hover = (k) => {
      controle.value = k;
      controle.setAttribute("aria-valuetext",dtN(r.hoje,k));
      ultima.dia = k;
      const mostrarAcertos = k > 0 && aba === "proj" && r.completos.length > 0;
      $("dayHits").hidden = !mostrarAcertos;
      if (mostrarAcertos) {
        const { atingiram, noDia, n } = P.alvoNoDia(d, r.completos, r.m, k);
        const razao = x => x + "/" + n + (n >= 5 ? " (" + pct(x / n) + ")" : "");
        $("dayHits").textContent = "Alvo até o dia " + k + " · " + razao(atingiram) +
          " · No alvo ou acima nesse dia · " + razao(noDia) +
          " · Janelas completas de " + h + " d";
      }
      const preco = k <= 0 ? hist[back+k] : show ? r.faixas[k][2] : individual?.path[k];
      $("dot").setAttribute("visibility", preco == null ? "hidden" : "visible");
      if (preco != null) {
        $("dot").setAttribute("cx",x(k));
        $("dot").setAttribute("cy",y(preco));
      }
      $("guide").setAttribute("d", "M" + x(k) + " 26V" + bottom);
      $("cursor").textContent =
        dtN(r.hoje, k) +
        (k === 0 ? " · Corte" : " · " + (k>0 ? "+" : "") + k + " d") +
        " · " +
        (k <= 0
          ? valor(preco) + " USDT"
          : show
            ? "P25 " +
              valor(r.faixas[k][1]) +
              " · P50 " +
              valor(r.faixas[k][2]) +
              " · P75 " +
              valor(r.faixas[k][3])
            : individual
              ? preco == null ? "Além do histórico disponível"
                : valor(preco) + " USDT · " + pct(preco/r.hoje.c - 1) +
                  " · Caso de " + dt(d[individual.i+k])
              : exemplos.filter((a) => a.path[k]).length + " caminhos") +
        (k > 0 && sobreposto ? (sobreposto.path[k] == null
          ? " · Caso sem dados nesta data"
          : " · Caso " + dt(d[sobreposto.i+k]) + " · " + valor(sobreposto.path[k]) + " USDT") : "") +
        (k > 0 && realizado.length
          ? k < realizado.length ? " · Real " + valor(realizado[k]) : " · Sem fechamento observado"
          : "");
    };
    controle.oninput = () => hover(controle.valueAsNumber);
    hover(Math.max(-back,ultima.dia ?? h));
    const svg = box.querySelector("svg");
    svg.onpointermove = (e) =>
      hover(
        Math.min(
          h,
          Math.max(
            -back,
            Math.round(
              (((e.clientX - svg.getBoundingClientRect().left) * w / svg.getBoundingClientRect().width - 8) *
                (h + back)) /
                (right - 8) -
                back,
            ),
          ),
        ),
      );
    function ajustarZoom(novo) {
      const foco = box.contains(document.activeElement) ? document.activeElement.id : "";
      zoom = Math.min(5, Math.max(0.12, novo));
      grafico();
      if (foco) $(foco)?.focus({ preventScroll: true });
    }
    $("less").onclick = () => ajustarZoom(zoom * 1.45);
    $("more").onclick = () => ajustarZoom(zoom * 0.7);
    $("resetZoom").onclick = () => ajustarZoom(1);
    svg.onwheel = (e) => {
      if (e.ctrlKey || e.metaKey || !e.deltaY) return;
      e.preventDefault();
      ajustarZoom(zoom * (e.deltaY > 0 ? 1.2 : 0.83));
    };
    $("full").onclick = () =>
      document.fullscreenElement
        ? document.exitFullscreen()
        : box.parentElement.requestFullscreen();
  }
  let largura = 0;
  new ResizeObserver(() => {
    const w = $("visual").clientWidth;
    if (w && w !== largura) {
      largura = w;
      grafico();
    }
  }).observe($("visual"));
  return { iniciar, limpar, render, reset, configurar(dias) {
    h=dias;
    layout();
  } };
}
