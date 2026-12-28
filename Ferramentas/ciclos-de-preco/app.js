(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    L = LightweightCharts;
  const fmt = new Intl.NumberFormat("pt-BR", {
    maximumSignificantDigits: 8,
    useGrouping: false,
  }).format;
  const iso = (v) => new Date(v.t).toISOString().slice(0, 10),
    dt = (v) => iso(v).split("-").reverse().join("/");
  const pct = (n) => (100 * n).toFixed(1).replace(".", ",") + "%";
  const num = (id) => Number($(id).value.trim().replace(",", "."));
  const pressed = (id, on) => $(id).setAttribute("aria-pressed", String(on));
  const toggle = (id) => {
    const on = $(id).getAttribute("aria-pressed") !== "true";
    pressed(id, on);
    return on;
  };
  const color = (r) => (r === "Alta" ? "up" : r === "Baixa" ? "down" : "");
  const buttons = (id, fn) =>
    ($(id).onclick = (e) => {
      if (e.target.tagName === "BUTTON") fn(e.target);
    });
  const hint = $("hint").textContent;
  let original = [];
  const painel = PainelCiclos({
    $,
    fmt,
    pct,
    dt,
    iso,
    num,
    metric,
    visitaAtual,
    update,
    recortar,
  });
  let data = [],
    sym = "",
    study,
    opts,
    request = 0,
    series,
    lines = [],
    candles = true,
    backgroundMode = "btc",
    picking = false,
    first,
    segments = {btc: [], fng: []},
    frame,
    warning = "";
  const chart = L.createChart($("chart"), {
    layout: {
      background: { color: "transparent" },
      textColor: "#a3b2c9",
      fontSize: 11,
    },
    grid: { vertLines: { color: "#1b2535" }, horzLines: { color: "#1b2535" } },
    rightPriceScale: {
      mode: L.PriceScaleMode.Logarithmic,
      borderVisible: false,
      scaleMargins: { top: 0.12, bottom: 0.1 },
    },
    timeScale: {
      minBarSpacing: 0.02,
      borderVisible: false,
      fixLeftEdge: false,
      fixRightEdge: false,
      lockVisibleTimeRangeOnResize: true,
    },
    localization: {
      locale: "pt-BR",
      dateFormat: "dd/MM/yyyy",
      priceFormatter: fmt,
    },
    crosshair: { mode: L.CrosshairMode.Normal },
  });
  const axis = chart.timeScale();
  function paint() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const canvas = $("shade"),
        w = axis.width(),
        h = $("plot").clientHeight - axis.height();
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = Math.max(0, h);
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      if (!series || !w || !data.length) return;
      const visible = axis.getVisibleLogicalRange();
      if (backgroundMode && visible)
        for (const [i, j, r] of segments[backgroundMode]) {
          if (j < visible.from-1 || i > visible.to+1) continue;
          const step = w / (visible.to - visible.from + 1);
          const x = (i - visible.from) * step,
            end = (j + 1 - visible.from) * step;
          ctx.fillStyle =
            { Alta: "#2ec78519", Baixa: "#f0556a19", Transição: "#95a9ce10",
              "Medo extremo": "#f0556a35", Medo: "#f0556a1c", Neutro: "#95a9ce10",
              Ganância: "#2ec7851c", "Ganância extrema": "#2ec78535" }[
              r
            ] || "transparent";
          ctx.fillRect(x, 0, end - x, h);
        }
      if (study) {
        const y = series.priceToCoordinate(opts.max);
        ctx.fillStyle = "#f5b94226";
        ctx.fillRect(0, y, w, series.priceToCoordinate(opts.min) - y);
      }
      if (first) {
        ctx.fillStyle = "#ffd572";
        ctx.fillRect(0, series.priceToCoordinate(first), w, 2);
      }
    });
  }
  new ResizeObserver(() => {
    if (!$("plot").clientWidth || !$("plot").clientHeight) return;
    chart.resize($("plot").clientWidth, $("plot").clientHeight);
    paint();
  }).observe($("plot"));
  for (const ev of [
    "pointermove",
    "wheel",
    "pointerup",
    "touchmove",
    "dblclick",
  ])
    $("plot").addEventListener(ev, paint, { passive: true });
  axis.subscribeVisibleLogicalRangeChange((range) => {
    paint();
    if (!range || !data.length) return;
    // Durante a troca do corte, a escala pode ainda apontar para a série antiga.
    const inicio = Math.max(0,Math.floor(range.from + 1e-7));
    const fim = Math.min(data.length - 1,Math.ceil(range.to - 1e-7));
    if (inicio > fim) return;
    exibirPeriodo(inicio, fim);
  });
  let periodoVisivel = null;
  function mostrarExtremos() {
    if (!$("visibleStats").open || !periodoVisivel) return;
    const { inicio, fim } = periodoVisivel;
    const { baixa, alta, variacao, toques, dentro } = Ciclos.extremos(data, inicio, fim, study && opts);
    const total = fim - inicio + 1;
    $("visiblePrices").innerHTML =
      metric("Mínima · " + dt(baixa), fmt(baixa.l) + " USDT") +
      metric("Máxima · " + dt(alta), fmt(alta.h) + " USDT") +
      metric("Variação entre fechamentos", inicio === fim ? "—" : pct(variacao)) +
      (study ? metric("Candles que tocaram a faixa", toques + " de " + total) +
        metric("Fecharam dentro", dentro + " de " + total) +
        "<small>Cada candle conta uma vez. Os toques incluem os fechamentos dentro da faixa e independem dos filtros de entrada.</small>" : "");
  }
  $("visibleStats").ontoggle = mostrarExtremos;
  function exibirPeriodo(inicio, fim) {
    periodoVisivel = { inicio, fim };
    mostrarExtremos();
    const de = iso(data[inicio]), ate = iso(data[fim]);
    const quantidade = fim - inicio + 1;
    const periodo = fim !== data.length - 1 ? -1 : inicio === 0 ? 0 : quantidade;
    for (const b of $("periods").children) {
      const ativo = String(Number(b.dataset.n) === periodo);
      if (b.getAttribute("aria-pressed") !== ativo) b.setAttribute("aria-pressed", ativo);
    }
    if ($("from").value !== de) $("from").value = de;
    if ($("to").value !== ate) $("to").value = ate;
    const texto = "Na tela · " + quantidade + " de " + data.length + " candles";
    if ($("visibleCount").textContent !== texto) $("visibleCount").textContent = texto;
  }
  function sentiment(v) {
    return v == null ? "Sem leitura" : v <= 25 ? "Medo extremo" : v <= 45 ? "Medo" :
      v <= 54 ? "Neutro" : v <= 74 ? "Ganância" : "Ganância extrema";
  }
  function read(v) {
    $("readout").textContent = v
      ? dt(v) +
        "   A " +
        fmt(v.o) +
        "   M " +
        fmt(v.h) +
        "   mín " +
        fmt(v.l) +
        "   F " +
        fmt(v.c) +
        "   · BTC " +
        v.btc + "   · Medo e Ganância " + (v.index == null ? "—" : v.index + "/100 · " + sentiment(v.index))
      : "";
  }
  chart.subscribeCrosshairMove((p) => read(data[p.logical] || data.at(-1)));
  let studio;
  function drawSeries() {
    studio?.destroy();
    if (series) chart.removeSeries(series);
    lines = [];
    series = candles
      ? chart.addCandlestickSeries({
          upColor: "#2ec785",
          downColor: "#f0556a",
          wickUpColor: "#2ec785",
          wickDownColor: "#f0556a",
          borderVisible: false,
        })
      : chart.addLineSeries({ color: "#77a7ff", lineWidth: 2 });
    series.setData(
      data.map((v) =>
        candles
          ? { time: v.t / 1000, open: v.o, high: v.h, low: v.l, close: v.c }
          : { time: v.t / 1000, value: v.c },
      ),
    );
    studio = EstudioCiclos.mount({
      host: $("plot"), chart, ref: () => series, key: sym + ".historico",
      start: data[0].t / Ciclos.dia, n: data.length, bars: data,
      data: [data.map(v => v.c)], onDraw: () => pick(false)
    });
    studio.root.hidden = !$("future").hidden;
    const controls = document.createElement("div");
    controls.className = "cp-backgrounds";
    controls.innerHTML = '<span>Fundo*</span><button type="button" id="btcBackground" aria-controls="shade">Tendência BTC</button><button type="button" id="fngBackground" aria-controls="shade">Medo e Ganância</button><small id="backgroundNote"></small>';
    studio.root.querySelector(".cp-actions").after(controls);
    $("btcBackground").onclick = () => toggleBackground("btc");
    $("fngBackground").onclick = () => toggleBackground("fng");
    syncBackground();
    read(data.at(-1));
  }
  function mark(selected) {
    lines.forEach((l) => series.removePriceLine(l));
    lines = [];
    if (!study) {
      series.setMarkers([]);
      paint();
      return;
    }
    function line(price, color, title = "") {
      lines.push(
        series.createPriceLine({
          price,
          color,
          title,
          lineWidth: 1,
          lineStyle: L.LineStyle.Dashed,
          axisLabelVisible: !!title,
        }),
      );
    }
    line(opts.min, "#e7ad44");
    line(opts.max, "#e7ad44");
    if (selected) line(selected.alvo, "#2ec785", "Alvo");
    const marks = new Map();
    for (const v of selected ? [selected] : study.visitas) {
      marks.set("i" + v.i, {
        time: data[v.i].t / 1000,
        position: "belowBar",
        color: "#74a4ff",
        shape: "arrowUp",
        text: selected ? "Entrada" : "",
      });
      if (selected && v.diaQueda != null) {
        marks.set("minima", {
          time: data[v.diaQueda].t / 1000,
          position: "belowBar",
          color: "#ff8291",
          shape: "circle",
          text: pct(v.queda),
        });
      }
      if (selected && v.retomada != null && v.retomada !== v.j) {
        marks.set("retomada", {
          time: data[v.retomada].t / 1000,
          position: "aboveBar",
          color: "#82ddd3",
          shape: "circle",
          text: "Retomada",
        });
      }
      if (v.j !== null)
        marks.set("j" + v.j, {
          time: data[v.j].t / 1000,
          position: "aboveBar",
          color: "#2ec785",
          shape: "circle",
          text: selected ? "Alvo" : "",
        });
    }
    series.setMarkers([...marks.values()].sort((a, b) => a.time - b.time));
    paint();
  }
  function range(a, b) {
    if (!data.length) return;
    axis.setVisibleLogicalRange({
      from: Math.max(0, a),
      to: Math.min(data.length - 1, b),
    });
    chart.priceScale("right").applyOptions({ autoScale: true });
    paint();
  }
  function focus(v) {
    document
      .querySelectorAll("#rows tr")
      .forEach((tr) =>
        tr.classList.toggle("active", !!v && tr.dataset.id === String(v.i)),
      );
    mark(v);
    if (v) {
      const pad = Math.max(10, Math.round(v.espera * 0.08));
      range(v.i - pad, (v.j ?? data.length - 1) + pad);
      $("plot").scrollIntoView({ block: "center", behavior: "smooth" });
      $("hint").textContent =
        "Visita de " +
        dt(data[v.i]) +
        " · " +
        v.espera +
        " dias · " +
        (v.j === null ? "Alvo em aberto" : "Alvo atingido") +
        (v.diaQueda == null
          ? " · Sem queda abaixo da entrada"
          : " · Pior queda " + pct(v.queda) + " em " + dt(data[v.diaQueda]) +
            " · Mínima de " + fmt(data[v.diaQueda].l) + " USDT após " +
            (v.diaQueda - v.i) + " d") +
        (v.diaQueda == null ? "" : v.retomada == null
          ? " · Ainda abaixo da entrada no corte"
          : " · Voltou à entrada no fechamento de " + dt(data[v.retomada]) +
            (v.retomada === v.diaQueda ? " (mesmo dia)" : " após " +
              (v.retomada - v.diaQueda) + " d da mínima")) +
        ". Use Ajustar para voltar.";
    } else $("hint").textContent = hint;
  }
  buttons("periods", (b) => {
    if (data.length) {
      focus();
      range(
        +b.dataset.n ? data.length - Number(b.dataset.n) : 0,
        data.length - 1,
      );
    }
  });
  $("fit").onclick = () => {
    if (data.length) {
      focus();
      range(0, data.length - 1);
    }
  };
  for (const id of ["from", "to"])
    $(id).onchange = () => {
      if (!data.length) return;
      let a = ($("from").valueAsNumber - data[0].t) / Ciclos.dia,
        b = ($("to").valueAsNumber - data[0].t) / Ciclos.dia;
      if (!(a >= 0 && b >= a && b < data.length)) {
        $("hint").textContent =
          "Escolha duas datas válidas dentro do histórico, em ordem.";
        return;
      }
      range(a, b);
      $("hint").textContent = hint;
    };
  for (const [id, f] of [
    ["plus", 0.65],
    ["minus", 1.6],
  ])
    $(id).onclick = () => {
      const r = axis.getVisibleLogicalRange();
      if (!r) return;
      const n = Math.min(data.length, Math.max(4, (r.to - r.from) * f)),
        start = Math.max(0, Math.min(data.length - n, (r.from + r.to - n) / 2));
      range(start, start + n - 1);
    };
  $("log").onclick = () => {
    chart
      .priceScale("right")
      .applyOptions({ mode: toggle("log") ? 1 : 0, autoScale: true });
    paint();
  };
  function syncBackground() {
    const btc = backgroundMode === "btc", fng = backgroundMode === "fng";
    pressed("btcBackground", btc);
    pressed("fngBackground", fng);
    const legend = btc
      ? '<span class="up">● Alta</span>　<span class="down">● Baixa</span>　● Transição'
      : '<span class="down">● Medo (0–45)</span>　● Neutro (46–54)　<span class="up">● Ganância (55–100)</span>';
    const available = backgroundMode && segments[backgroundMode].some(v=>v[2]!=="Sem leitura");
    $("backgroundNote").innerHTML = !backgroundMode ? "* Sem fundo. Escolha um indicador para ativar." :
      !available ? "* Sem dados para este indicador no período. Fundo sem cor." :
      "* " + legend + (btc ? " · Média do BTC de 200 dias e sua direção em 30 dias." :
        " · Alternative.me · Tons fortes indicam extremos.") + " Clique de novo para desligar.";
    $("backgroundLegend").textContent = btc ? "Fundo · Tendência BTC" : fng ? "Fundo · Medo e Ganância" : "Fundo desligado";
  }
  function toggleBackground(mode) {
    backgroundMode = backgroundMode === mode ? null : mode;
    syncBackground();
    paint();
  }
  $("mode").onclick = () => {
    if (!data.length) return;
    const before = axis.getVisibleLogicalRange();
    candles = !candles;
    $("mode").textContent = candles ? "Linha" : "Velas";
    drawSeries();
    focus();
    if (before) axis.setVisibleLogicalRange(before);
  };
  $("expand").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $("plot").closest(".central").requestFullscreen();
    } catch {
      $("hint").textContent =
        "Tela cheia indisponível. Recolha os painéis laterais para ampliar.";
    }
  };
  for (const id of ["left", "right"])
    $(id).onclick = () => {
      const panel = $($(id).getAttribute("aria-controls"));
      panel.hidden = !panel.hidden;
      $(id).setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden && innerWidth <= 800)
        panel.scrollIntoView({ block: "center" });
    };
  function pick(active) {
    if (active) studio?.choose("move");
    first = null;
    paint();
    picking = active;
    pressed("pick", active === true);
    pressed("pickCut", active === "date");
    $("hint").textContent = active === "date"
      ? "Clique em um candle para escolher o corte. Esc cancela."
      : active
      ? "Clique nos dois limites da faixa no gráfico. Esc cancela."
      : hint;
    $("plot").style.cursor = active ? "crosshair" : "";
  }
  $("pick").onclick = () => {
    if (data.length) {
      pick(picking !== true);
      if (picking) $("plot").scrollIntoView({ block: "center" });
    }
  };
  $("pickCut").onclick = () => {
    if (!data.length) return;
    if (picking === "date") return pick(false);
    document.querySelector('[data-view="hist"]').click();
    pick("date");
    $("plot").scrollIntoView({block:"center"});
  };
  $("machine").addEventListener("click", () => {
    if ($("clockbox").hidden && picking === "date") pick(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") pick(false);
  });
  $("plot").addEventListener(
    "click",
    (p) => {
      if (!picking || !series) return;
      const rect = $("plot").getBoundingClientRect();
      const y = p.clientY - rect.top;
      if (
        p.clientX - rect.left > axis.width() ||
        y > rect.height - axis.height()
      )
        return;
      if (picking === "date") {
        const logico = axis.coordinateToLogical(p.clientX - rect.left);
        if (logico === null) return;
        const candle = data[Math.round(logico)];
        if (!candle || iso(candle) > $("cut").max) {
          $("hint").textContent = "Escolha um candle anterior ao último fechamento.";
          return;
        }
        $("cut").value = iso(candle);
        $("cut").dispatchEvent(new Event("input"));
        pick(false);
        $("hint").textContent = "Data selecionada · " + dt(candle) + ". Clique em Simular para aplicar.";
        $("clockbox").scrollIntoView({block:"center"});
        $("applyCut").focus({preventScroll:true});
        return;
      }
      const price = series.coordinateToPrice(y);
      if (!(price > 0)) return;
      if (!first) {
        first = price;
        paint();
        $("hint").textContent =
          "Primeiro limite " + fmt(price) + " · Clique no outro limite.";
        return;
      }
      $("min").value = fmt(Math.min(first, price));
      $("max").value = fmt(Math.max(first, price));
      pick(false);
      update();
    },
    true,
  );
  function metric(title, value) {
    return '<div class="metric">' + title + "<b>" + value + "</b></div>";
  }
  const sensibilidade = document.createElement("details");
  sensibilidade.innerHTML =
    "<summary>Comparar reentradas e regimes do BTC</summary>" +
    '<div class="bar"><button id="compareGap" aria-pressed="true">Dias fora</button><button id="compareBTC" aria-pressed="false">BTC na entrada</button></div>' +
    "<p id='criteria'></p>" +
    '<div class="scroll"><table><thead><tr><th>Dias fora</th><th>Visitas filtradas</th><th>Mediana dos acertos</th><th>180 d</th><th>365 d</th><th>730 d</th><th>1095 d</th></tr></thead><tbody></tbody></table></div>';
  document.querySelector(".cp .history").append(sensibilidade);
  const anual = document.createElement("details");
  anual.id = "annual";
  anual.hidden = true;
  anual.innerHTML = "<summary>Acertos por ano de entrada</summary><div></div>";
  sensibilidade.after(anual);
  function mostrarAnos() {
    anual.hidden = !study?.visitas.length;
    if (anual.hidden || !anual.open) {
      anual.lastElementChild.replaceChildren();
      return;
    }
    const linhas = Ciclos.porAno(data, study.visitas).map(({ano,n,prazos}) =>
      '<tr><td><button data-year="' + ano + '" aria-label="Mostrar ' + ano +
      ' no gráfico">' + ano + " ↗</button></td><td>" + n + "</td>" +
      prazos.map(p => "<td>" + (p.n ? p.acertos + "/" + p.n : "—") + "</td>").join("") + "</tr>"
    );
    anual.lastElementChild.innerHTML =
      "<p>Selecione um ano para vê-lo no gráfico. Os acertos usam visitas com prazo completo, agrupadas pelo ano de entrada em UTC. O alvo pode vir depois. Traço indica que nenhuma visita completou o prazo.</p>" +
      '<div class="scroll"><table><thead><tr><th>Ano</th><th>Visitas</th>' +
      study.prazos.map(p => "<th>" + p.h + " d</th>").join("") +
      "</tr></thead><tbody>" + linhas.join("") + "</tbody></table></div>";
  }
  anual.ontoggle = mostrarAnos;
  anual.onclick = e => {
    const botao = e.target.closest("button[data-year]");
    if (!botao || !data.length) return;
    const ano = Number(botao.dataset.year);
    const inicio = (Date.UTC(ano, 0, 1) - data[0].t) / Ciclos.dia;
    const fim = (Date.UTC(ano + 1, 0, 1) - data[0].t) / Ciclos.dia - 1;
    focus();
    range(inicio, fim);
    $("plot").scrollIntoView({block:"center"});
    $("fit").focus({preventScroll:true});
  };
  const restante = document.createElement("details");
  restante.id = "remaining";
  document.querySelector(".cp .history").prepend(restante);
  function renderRestante() {
    const r = Ciclos.restante(data, study, opts);
    restante.hidden = !r || r.atingiu;
    restante.innerHTML = "";
    if (restante.hidden) return;
    const prazos = r.prazos.map(p =>
      '<td>' + (p.n ? p.k + "/" + p.n : "—") + '</td>',
    ).join("");
    const linhas = r.casos.map(c =>
      "<tr><td>" + dt(data[c.i]) + "</td><td>" + dt(data[c.corte]) +
      "</td><td>" + fmt(data[c.corte].c) + "</td><td>" + fmt(c.alvo) +
      "</td><td>" + (c.restante === null ? "Em aberto · " + c.observado + " d" :
        c.restante + " d") + "</td></tr>",
    ).join("");
    restante.innerHTML = "<summary>Quanto ainda demorou para atingir a meta? · " +
      r.casos.length + " casos após " + r.idade + " dias</summary>" +
      "<p>Visita de " + dt(data[study.atual.i]) + " · Alvo original de " +
      fmt(study.atual.alvo) + " USDT. A comparação usa apenas visitas que fecharam na faixa no mesmo dia de acompanhamento, sem ter atingido a própria meta. Cada alvo parte da respectiva entrada.</p>" +
      (linhas ? '<div class="scroll"><table><thead><tr><th>Prazo adicional</th><th>90 d</th><th>180 d</th><th>365 d</th><th>730 d</th></tr></thead><tbody><tr><td>Acertos / casos completos</td>' +
        prazos + '</tr></tbody></table></div><div class="scroll"><table><thead><tr><th>Entrada</th><th>Dia comparado</th><th>Fechamento</th><th>Alvo</th><th>Espera adicional</th></tr></thead><tbody>' +
        linhas + "</tbody></table></div><small>Casos em aberto mostram só o tempo observado. Uma mesma alta pode explicar vários resultados.</small>" :
        "<small>Não há visitas anteriores comparáveis com os filtros atuais.</small>");
  }
  const linhasIntervalos = sensibilidade.querySelector("tbody");
  let compararBTC = false;
  function compararIntervalos() {
    linhasIntervalos.innerHTML = "";
    if (!study || !sensibilidade.open) return;
    const campo = compararBTC ? "regime" : "gap";
    sensibilidade.querySelector("th").textContent = compararBTC ? "BTC na entrada" : "Dias fora";
    $("criteria").textContent = (compararBTC
      ? "O regime é o do dia da entrada. Todos inclui também os casos sem leitura. "
      : "Cada linha altera apenas os dias fora exigidos para contar outra visita. ") +
      "Cada prazo mostra acertos sobre visitas com acompanhamento completo. Clique na primeira coluna para aplicar a regra.";
    const regras = compararBTC
      ? ["", "Alta", "Baixa", "Transição", "Sem leitura"]
      : [...new Set([7, 15, 30, 60, 90, opts.gap])].sort((a,b) => a-b);
    linhasIntervalos.innerHTML = regras.map((regra) => {
      const ativo = regra === opts[campo];
      const r = ativo ? study : Ciclos.estudar(data, {...opts, [campo]:regra});
      const tempos = r.prazos.map(({n, acertos}) =>
        "<td>" + (n ? acertos + "/" + n : "—") + "</td>",
      ).join("");
      const nome = compararBTC ? (regra || "Todos") : regra + " d";
      return '<tr><td><button data-' + campo + '="' + regra + '" aria-pressed="' + ativo + '">' +
        nome + '</button></td><td>' + r.visitas.length + '</td><td>' +
        (r.mediana == null ? "—" : fmt(r.mediana) + " d") + "</td>" + tempos + "</tr>";
    }).join("");
  }
  sensibilidade.ontoggle = compararIntervalos;
  for (const id of ["compareGap", "compareBTC"]) {
    $(id).onclick = () => {
      compararBTC = id === "compareBTC";
      pressed("compareGap", !compararBTC);
      pressed("compareBTC", compararBTC);
      compararIntervalos();
    };
  }
  linhasIntervalos.onclick = (e) => {
    const valor = e.target.dataset[compararBTC ? "regime" : "gap"];
    if (valor === undefined) return;
    $(compararBTC ? "reg" : "gap").value = valor;
    update();
    linhasIntervalos.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  };
  function visitaAtual(d, estudo) {
    const v = estudo.atual;
    if (!v) {
      const r = estudo.reentrada;
      return metric("Visita atual", "Fora da faixa") +
        (!r ? "<small>Ainda sem fechamento na faixa até o corte.</small>" :
          '<details class="reentry"><summary>' + r.fora + ' d fora da faixa</summary>' +
          metric("Último fechamento dentro", dt(d[r.ultimo])) +
          "<small>" + (r.faltam
            ? "Uma volta no próximo fechamento prolonga a visita anterior. Para separar uma nova visita, " +
              (r.faltam === 1 ? "falta 1 fechamento fora." : "faltam " + r.faltam + " fechamentos seguidos fora.")
            : "O próximo fechamento na faixa inicia uma nova visita.") +
          " A contagem antecede os filtros de entrada.</small></details>");
    }
    const candles = d.length - v.i;
    return '<details class="currentVisit"><summary>Visita atual · ' + (candles - 1) +
      ' d desde a entrada</summary>' +
      metric("Entrada", dt(d[v.i])) +
      metric("Fecharam na faixa", v.dias + " de " + candles) +
      metric("Fecharam fora", candles - v.dias) +
      metric("Sequência atual", v.seguidos + " d") +
      "<small>A entrada conta como primeiro fechamento e dia zero da espera." +
      (estudo.visitas.includes(v) ? "" : " Esta visita está fora dos filtros de entrada.") +
      "</small></details>";
  }
  function render() {
    mostrarAnos();
    compararIntervalos();
    renderRestante();
    const r = study;
    const grupo = r.concentracao;
    const concentrados = grupo && grupo.n >= 2
      ? '<p id="cluster"><span class="gold">' + grupo.n + " de " + r.atingiram +
        " acertos em até 90 dias</span><br>" +
        (grupo.de === grupo.ate ? dt(data[grupo.de]) : dt(data[grupo.de]) + " a " + dt(data[grupo.ate])) +
        ". Várias visitas podem refletir a mesma alta.</p>"
      : "";
    const quedas = r.visitas.filter((v) => v.j !== null).map((v) => v.queda);
    const dias = (n) => (n == null ? "—" : fmt(Math.round(n * 10) / 10) + " d");
    $("summary").innerHTML =
      "<div><strong>" +
      r.atingiram +
      " / " +
      r.visitas.length +
      "</strong><small>visitas atingiram " +
      fmt(opts.mult) +
      "× até o corte</small>" +
      metric("Em aberto", r.visitas.length - r.atingiram) +
      visitaAtual(data, r) +
      "<h3>Alvos atingidos</h3>" +
      metric("Espera média", dias(r.media)) +
      metric(
        "Espera mediana",
        r.mediana === null ? "—" : fmt(r.mediana) + " d",
      ) +
      metric("Mín. / máx.", dias(r.menor) + " / " + dias(r.maior)) +
      metric("Queda média", quedas.length ? pct(Projecao.media(quedas)) : "—") +
      metric(
        "Queda mediana",
        quedas.length ? pct(Projecao.quantil(quedas, 0.5)) : "—",
      ) +
      metric(
        "Pior · inclui abertos",
        r.visitas.length
          ? '<span class="down">' +
              pct(Math.min(...r.visitas.map((v) => v.queda))) +
              "</span>"
          : "—",
      ) +
      "<hr><h3>Faixa completa</h3>" +
      metric("Toques diários", r.toques) +
      metric("Dias na faixa", r.dias) +
      metric("Sequência atual", (r.atual?.seguidos ?? 0) + " d") +
      metric("Visitas totais", r.total) +
      "</div><div><h3>Alvo por prazo</h3>" +
      r.prazos
        .map(
          ({ n, acertos, h }) =>
            metric(
              h + " dias",
              n ? acertos + "/" + n + " · " + pct(acertos / n) : "—",
            ) +
            '<div class="track"><i style="width:' +
            (n ? (100 * acertos) / n : 0) +
            '%"></i></div>',
        )
        .join("") +
      "<p>A tabela de prazos usa apenas períodos completos.</p>" +
      (grupo ? metric("Datas distintas de acerto", grupo.datas) : "") +
      concentrados +
      (r.visitas.length < 10
        ? '<small class="gold">Amostra pequena</small>'
        : "") +
      "</div>";
    $("rows").innerHTML =
      r.visitas
        .slice()
        .reverse()
        .map(
          (v) =>
            '<tr data-id="' +
            v.i +
            '"><td><button>' +
            dt(data[v.i]) +
            " ↗</button></td><td>" +
            v.origem +
            '</td><td class="' +
            color(v.btc) +
            '">' +
            v.btc +
            "</td><td>" +
            fmt(v.preco) +
            "</td><td>" +
            v.dias +
            ' d</td><td><details style="padding:4px;margin:0"><summary>' +
            v.recorde + " d</summary>" + dt(data[v.inicioRecorde]) +
            " a " + dt(data[v.inicioRecorde + v.recorde - 1]) + "</details></td><td>" +
            fmt(v.alvo) +
            "</td><td>" +
            (v.j === null ? "Em aberto" : dt(data[v.j])) +
            "</td><td>" +
            v.espera +
            (v.j === null ? "+" : "") +
            ' d</td><td class="down">' +
            pct(v.queda) +
            "</td></tr>",
        )
        .join("") ||
      '<tr><td colspan="10">Nenhuma visita com esses parâmetros. Experimente outra faixa ou remova os filtros.</td></tr>';
    $("export").disabled = !r.visitas.length;
  }
  $("rows").onclick = (e) => {
    if (e.target.closest("details")) return;
    const tr = e.target.closest("tr[data-id]");
    if (tr) focus(study.visitas.find((v) => v.i === +tr.dataset.id));
  };
  function clear() {
    study = null;
    mostrarAnos();
    mostrarExtremos();
    restante.hidden = true;
    linhasIntervalos.innerHTML = "";
    painel.limpar();
    $("summary").textContent = "—";
    $("rows").innerHTML = "";
    $("export").disabled = true;
  }
  function update() {
    if (!data.length) return;
    pick(false);
    opts = {
      min: num("min"),
      max: num("max"),
      mult: $("targetPriceField")?.hidden === false ? 2 : 1 + num("gain") / 100,
      gap: num("gap"),
      lado: $("side").value,
      regime: $("reg").value,
    };
    for (const b of $("goals").children)
      b.setAttribute("aria-pressed", +b.dataset.g === num("gain"));
    if (!(
      ($("targetPriceField")?.hidden === false || $("gain").checkValidity()) &&
      $("gap").checkValidity() &&
      opts.min > 0 &&
      opts.max > opts.min &&
      Number.isFinite(opts.max * opts.mult) &&
      opts.mult > 1 &&
      opts.gap >= 1
    )) {
      clear();
      mark();
      $("status").textContent =
        "Confira os limites positivos em ordem crescente, a valorização e os dias fora.";
      return;
    }
    $("status").textContent = warning;
    study = Ciclos.estudar(data, opts);
    mostrarExtremos();
    render();
    mark();
    painel.render(data, study, opts, original);
  }
  for (const id of ["min", "max", "gap", "gain", "side", "reg"])
    $(id).oninput = update;
  buttons("goals", (b) => {
    $("gain").value = b.dataset.g;
    update();
  });
  function near() {
    if (!data.length) return;
    const p = data.at(-1).c;
    $("min").value = fmt(p * 0.9);
    $("max").value = fmt(p * 1.1);
  }
  $("near").onclick = () => {
    near();
    update();
  };
  function defaults() {
    if (sym === "AAVE" && data.length === original.length) {
      $("min").value = 80;
      $("max").value = 100;
    } else near();
    $("gap").value = 30;
    $("gain").value = 100;
    $("reg").value = "";
    $("side").value = "";
    update();
  }
  $("reset").onclick = () => {
    painel.reset();
    defaults();
  };
  buttons("quick", (b) => load(b.textContent));
  painel.iniciar([]);
  if (!$("assetStatus")) {
    const el = document.createElement("small");
    el.id = "assetStatus";
    el.setAttribute("role", "status");
    $("search").append(el);
  }
  $("pair").textContent = "Histórico diário";
  async function load(raw, estudoLab) {
    const s = raw
      .trim()
      .toUpperCase()
      .replace(/\/?USDT$/, "");
    const token = ++request;
    const aviso = $("assetStatus");
    const mantido = sym ? " Estudo mantido em " + sym + "/USDT." : "";
    aviso.classList.remove("gold");
    if (!/^[A-Z0-9]{2,15}$/.test(s)) {
      aviso.classList.add("gold");
      aviso.textContent = "Informe um símbolo, por exemplo LINK." + mantido;
      return;
    }
    $("asset").value = s;
    aviso.textContent = "Carregando " + s + "/USDT…" + mantido;
    let proxima;
    try {
      const fetchDaily = async (name) =>
        Ciclos.fechadas((await AtlasDados.velasLongas(name, "1d", 0)).velas);
      const indicePendente = AtlasDados.medoGanancia().catch(() => null);
      // A Binance compartilha a pausa por falha entre pares. Priorize o
      // ativo e só então carregue BTC, sem aguardar a fonte de sentimento.
      const prices = await fetchDaily(s);
      if (token !== request) return;
      const [indice, btc] = await Promise.all([
        indicePendente,
        s === "BTC" ? prices : fetchDaily("BTC").catch(() => []),
      ]);
      if (token !== request) return;
      const map = Ciclos.regimes(btc);
      const sentimentos = new Map(
        (indice?.serie || []).map((p) => [
          Math.floor(p.t / Ciclos.dia) + 1,
          p.v,
        ]),
      );
      proxima = prices.map((v) => ({
        ...v,
        btc: map.get(v.t) || "Sem leitura",
        fng: sentimentos.get(v.t / Ciclos.dia),
        index: sentimentos.get(v.t / Ciclos.dia + 1),
      }));
    } catch (err) {
      if (token !== request) return;
      aviso.classList.add("gold");
      const motivo = err instanceof Ciclos.HistoricoInvalido ? " " + err.message : "";
      aviso.textContent = "Histórico indisponível para " + s + "/USDT." +
        motivo + mantido + " Confira o par e tente novamente.";
      return;
    }
    // Troca o estudo apenas depois de validar todos os candles do novo par.
    aviso.textContent = "";
    original = proxima;
    sym = s;
    $("pair").textContent = s + "/USDT";
    painel.iniciar(original);
    recortar(original.length);
    if (estudoLab) {
      const {m,h,regime,fim} = estudoLab;
      if (fim * Ciclos.dia < original.at(-1).t && fim * Ciclos.dia >= original[0].t) {
        $("machine").click();
        $("cut").value = iso({t:fim*Ciclos.dia});
        $("applyCut").click();
      }
      document.querySelector('[data-view="hist"]').click();
      near();
      $("gain").value = +((m-1)*100).toFixed(8);
      $("reg").value = regime;
      painel.configurar(h);
      update();
    }
  }
  function recortar(n, modo) {
    data = original.slice(0, n);
    segments = {btc: [], fng: []};
    data.forEach((v, i) => {
      for (const [group, value] of [[segments.btc, v.btc], [segments.fng, sentiment(v.index)]]) {
        if (group.at(-1)?.[2] !== value) group.push([i, i, value]);
        else group.at(-1)[1] = i;
      }
    });
    const v = data.at(-1),
      s = sym;
    warning = [
      v.btc === "Sem leitura" ? "BTC sem leitura no corte." : "",
      n === original.length && Date.now() - v.t >= 2 * Ciclos.dia
        ? "Último fechamento disponível em " + dt(v) + ". Série desatualizada."
        : "",
      s === "LUNA"
        ? "LUNA atual. O histórico da antiga LUNA não está incluído."
        : "",
    ]
      .filter(Boolean)
      .join(" ");
    $("quote").innerHTML =
      fmt(v.c) +
      "<small>" +
      dt(v) +
      ' · BTC <span class="' +
      color(v.btc) +
      '">' +
      v.btc +
      "</span></small>";
    $("coverage").textContent =
      s +
      "/USDT · " +
      dt(data[0]) +
      " a " +
      dt(v) +
      " · " +
      data.length +
      " candles fechados";
    for (const b of $("quick").children)
      b.setAttribute("aria-pressed", b.textContent === s);
    for (const id of ["from", "to"]) {
      $(id).min = iso(data[0]);
      $(id).max = iso(v);
    }
    exibirPeriodo(0, data.length - 1);
    drawSeries();
    if (modo === "corte") near();
    if (modo) update();
    else defaults();
    range(0, data.length - 1);
  }
  $("export").onclick = () => {
    if (!study) return;
    const csv = [
      [
        "Par",
        "De",
        "Até",
        "Dias fora",
        "Multiplicador",
        "Data UTC",
        "Origem",
        "BTC",
        "Preço",
        "Dias na faixa",
        "Alvo",
        "Data alvo",
        "Espera (dias)",
        "Queda (%)",
        "Fim da série",
        "Data da pior queda UTC",
        "Mínima abaixo da entrada",
        "Dias até a pior queda",
        "Retomada da entrada após a mínima UTC",
        "Dias da mínima à retomada",
        "Maior sequência (dias)",
        "Início da sequência UTC",
        "Fim da sequência UTC",
        "Filtro de chegada",
        "Filtro BTC na entrada",
        "Início da série UTC",
        "Fonte das velas",
      ],
      ...study.visitas.map((v) => [
        sym + "/USDT",
        opts.min,
        opts.max,
        opts.gap,
        opts.mult,
        iso(data[v.i]),
        v.origem,
        v.btc,
        v.preco,
        v.dias,
        v.alvo,
        v.j === null ? "Em aberto" : iso(data[v.j]),
        v.espera,
        100 * v.queda,
        iso(data.at(-1)),
        v.diaQueda == null ? "" : iso(data[v.diaQueda]),
        v.diaQueda == null ? "" : data[v.diaQueda].l,
        v.diaQueda == null ? "" : v.diaQueda - v.i,
        v.diaQueda == null ? "" : v.retomada == null ? "Em aberto" : iso(data[v.retomada]),
        v.retomada == null ? "" : v.retomada - v.diaQueda,
        v.recorde,
        iso(data[v.inicioRecorde]),
        iso(data[v.inicioRecorde + v.recorde - 1]),
        opts.lado || "Ambas",
        opts.regime || "Todos",
        iso(data[0]),
        "Binance · 1d",
      ]),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "\ufeff" +
            csv
              .map((row) =>
                row.map((x) => (typeof x === "number" ? fmt(x) : x)).join(";"),
              )
              .join("\r\n"),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    a.download = "Atlas-Ciclos-" + sym + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  load("AAVE");
  EstudosAtlas({$,fmt,pct,load});
})();
